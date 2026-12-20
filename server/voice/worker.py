"""Local Indonesian Pocket TTS worker, one private speaker per process.

The prompt is encoded once during setup. Only the 6-layer ONNX bundle and
a private embedding are needed at run time. No audio or text network calls.
"""
import base64
import io
from functools import lru_cache
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import wave

import numpy as np
import onnxruntime as ort
import sentencepiece as sp

ort.disable_telemetry_events()
BASE = Path(__file__).resolve().parents[2]
MODEL = BASE / ".cache/pemandu/model"
PROFILE = BASE / "data/pemandu/profile.npy"
RATE = 24000
EMPTY_AUDIO = np.empty((1, 0, 32), np.float32)
EMPTY_TEXT = np.empty((1, 0, 1024), np.float32)
TYPES = {"tensor(int64)": np.int64, "tensor(bool)": np.bool_,
         "tensor(float16)": np.float16, "tensor(float)": np.float32}


def session(name):
    config = ort.SessionOptions()
    config.intra_op_num_threads = 2
    config.inter_op_num_threads = 1
    config.enable_cpu_mem_arena = False
    config.add_session_config_entry("session.intra_op.allow_spinning", "0")
    return ort.InferenceSession(str(MODEL / (name + ".onnx")), sess_options=config,
                                providers=["CPUExecutionProvider"])


def state_for(net):
    # The decoder's streaming convolution flags start in first-frame mode.
    return {item.name: np.full(item.shape, item.type == "tensor(bool)", TYPES[item.type])
            for item in net.get_inputs() if item.name.startswith("state_")}


def prepare(path, start, duration):
    if start < 0 or not 3 <= duration <= 20:
        raise ValueError("Pilih potongan suara sepanjang 3 sampai 20 detik.")
    pcm = subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-i", str(Path(path).resolve(strict=True)),
        "-vn", "-ss", str(start), "-t", str(duration), "-af", "highpass=f=70,aresample=24000",
        "-ac", "1", "-f", "s16le", "-"
    ])
    audio = np.frombuffer(pcm, "<i2").astype(np.float32) / 32768
    if len(audio) < RATE * 3 or audio.std() < 0.001:
        raise ValueError("Sampel terlalu pendek atau terlalu pelan.")
    padded = np.pad(audio, (0, -len(audio) % 1920)).reshape(1, 1, -1)
    features = session("mimi_encoder").run(None, {"audio": padded})[0]
    if not np.isfinite(features).all():
        raise ValueError("Profil suara tidak valid.")
    PROFILE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    temp = PROFILE.with_suffix(".tmp")
    with temp.open("wb") as stream:
        os.chmod(temp, 0o600)
        np.save(stream, features, allow_pickle=False)
    temp.replace(PROFILE)
    print(f"Profil lokal siap. Durasi acuan {len(audio) / RATE:.3f} detik.")


class Narrator:
    def __init__(self):
        self.main = session("flow_lm_main_int8")
        self.flow = session("flow_lm_flow_int8")
        self.text = session("text_conditioner")
        self.decoder = session("mimi_decoder_int8")
        self.tokenizer = sp.SentencePieceProcessor(model_file=str(MODEL / "tokenizer.model"))
        bos = np.load(MODEL / "bos_before_voice.npy", allow_pickle=False)
        features = np.load(PROFILE, allow_pickle=False)
        self.speaker = self.advance(EMPTY_AUDIO, np.concatenate([bos, features], axis=1),
                                    state_for(self.main))[2]

    def advance(self, sequence, text, state):
        output = self.main.run(None, {"sequence": sequence, "text_embeddings": text, **state})
        return output[0], output[1][0], dict(zip(state, output[2:]))

    def phrases(self, line):
        # Give each thought a pause instead of letting the model rush the next one.
        # Keep a short label such as "Soal satu." with the following sentence.
        if len(line.split()) <= 11 and len(self.tokenizer.encode(line)) <= 40:
            yield line
            return
        words = line.split()
        current = []
        for word in words:
            if current and len(self.tokenizer.encode(" ".join(current + [word]))) > 42:
                yield " ".join(current).rstrip(",") + "."
                current = []
            current.append(word)
            # A dangling comma can make the model repeat the last number or phrase.
            # Preserve complete lists, including commas between individual counts.
            if word.endswith("?") or (word.endswith(".") and len(current) >= 3):
                yield " ".join(current)
                current = []
        if current:
            yield " ".join(current)

    def chunks(self, line):
        # Avoid the model inferring "setengah" or another "koma" in multi-digit
        # decimals. Read each decimal place in the same voice as a button tap.
        digit = r"(?:nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)"
        decimal = r"\bkoma ((?:" + digit + r" )+" + digit + r")\b"
        cursor = 0
        for part in re.finditer(decimal, line):
            yield from self.phrases(line[cursor:part.start(1)].strip() + ".")
            for value in part[1].split():
                yield value + "."
            cursor = part.end()
        remaining = line[cursor:].strip(" .?,")
        if remaining:
            yield from self.phrases(remaining + ("?" if line.endswith("?") else "."))

    @lru_cache(maxsize=32)
    def generate(self, line, seed=113):
        # Stable sampling keeps a repeated instruction and its replay identical.
        rng = np.random.default_rng(seed)
        ids = np.array([self.tokenizer.encode(line)], dtype=np.int64)
        prompt = self.text.run(None, {"token_ids": ids})[0]
        _, _, state = self.advance(EMPTY_AUDIO, prompt, self.speaker)
        previous = np.full((1, 1, 32), np.nan, np.float32)
        decoder_state = state_for(self.decoder)
        samples = []
        end = None
        limit = min(220, 28 + 12 * len(line.split()))
        for i in range(limit):
            conditioning, eos, state = self.advance(previous, EMPTY_TEXT, state)
            if end is None and eos > -2:
                end = i + 7
            if i == end:
                break
            x = rng.standard_normal((1, 32), dtype=np.float32) * np.float32(0.17 ** 0.5)
            for step in range(2):
                delta = self.flow.run(None, {
                    "c": conditioning, "x": x,
                    "s": np.array([[step / 2]], np.float32),
                    "t": np.array([[(step + 1) / 2]], np.float32)
                })[0]
                x += delta / 2
            previous = x[None, :, :]
            # Decode in stream order. Decoding all frames in one batch produces a buzz.
            output = self.decoder.run(None, {"latent": previous, **decoder_state})
            decoder_state = dict(zip(decoder_state, output[1:]))
            samples.append(output[0].flatten())
        audio = np.concatenate(samples)
        peak = np.max(np.abs(audio))
        if not np.isfinite(peak) or peak < 0.002 or end is None or end > limit:
            if seed == 113:
                return self.generate(line, 42)
            # If a long utterance still runs away, read two complete shorter phrases.
            words = line.split()
            if len(words) >= 5:
                middle = len(words) // 2
                first = " ".join(words[:middle]).rstrip(".,?") + "."
                return np.concatenate([self.generate(first), np.zeros(2400, np.float32),
                                       self.generate(" ".join(words[middle:]))])
            raise ValueError("Belum ada ucapan yang jelas.")
        # Leave room for unvoiced consonants but remove dead air around short taps.
        voiced = np.flatnonzero(np.abs(audio) > peak * 0.02)
        begin, finish = max(0, voiced[0] - 1440), voiced[-1] + 2300
        audio = audio[begin:finish].copy()
        fade = np.linspace(0, 1, 100, dtype=np.float32)
        audio[:100] *= fade
        audio[-100:] *= fade[::-1]
        return audio * min(0.82 / peak, 0.105 / max(audio.std(), 0.0001))

    def render(self, text):
        output = io.BytesIO()
        with wave.open(output, "wb") as stream:
            stream.setparams((1, 2, RATE, 0, "NONE", "NONE"))
            for i, line in enumerate(self.chunks(text)):
                if len(self.tokenizer.encode(line)) > 50:
                    raise ValueError("Teks melebihi batas model.")
                if i:
                    stream.writeframes(bytes(2 * 1920))
                audio = self.generate(line)
                stream.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())
        return output.getvalue()


if __name__ == "__main__":
    if len(sys.argv) == 5 and sys.argv[1] == "--prepare":
        prepare(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]))
    else:
        voice = Narrator()
        for request in sys.stdin:
            try:
                speech = voice.render(json.loads(request))
                print(base64.b64encode(speech).decode("ascii"), flush=True)
            except Exception as error:
                print(type(error).__name__, file=sys.stderr, flush=True)
                print("ERROR", flush=True)
