import { narrationText } from "./spoken-math";
import { vocabulary } from "./calculator-speech";

type Pack = Record<string, string>;
let pack: Promise<Pack> | undefined;

function clean(text: string) {
  return narrationText(text.replace(/\s[−-]\s/g, " dikurangi "))
    .toLowerCase()
    .replace(/[.,?]/g, "");
}
const phrases = vocabulary.map(clean).sort((a, b) => b.length - a.length);

/** Split only calculated math and fixed prompts. Fail closed for unknown text. */
export function numberClips(text: string) {
  let line = clean(text);
  const keys: string[] = [];
  while (line) {
    const key = phrases.find((p) => line === p || line.startsWith(p + " "));
    if (!key) throw new Error("Ucapan di luar kamus kalkulator.");
    keys.push(key);
    line = line.slice(key.length).trimStart();
  }
  return keys;
}

export async function mathWav(text: string) {
  const keys = numberClips(text);
  if (!pack)
    pack = fetch("/audio/pemandu/kata-hitung.json", {
      credentials: "omit",
      signal: AbortSignal.timeout(12000),
    })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .catch((error) => {
        pack = undefined;
        throw error;
      });
  const sounds = await pack;
  const pcm = keys.map((key) => Uint8Array.from(atob(sounds[key]!), (c) => c.charCodeAt(0)));
  const silence = new Uint8Array(1440);
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const bytes = pcm.reduce((n, p) => n + p.length + silence.length, 0);
  const tag = (offset: number, value: string) =>
    new Uint8Array(header, offset, 4).set(new TextEncoder().encode(value));
  tag(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true);
  view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, bytes, true);
  return new Blob([header, ...pcm.flatMap((p) => [p, silence])], { type: "audio/wav" });
}
