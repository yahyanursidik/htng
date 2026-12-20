import { writeFileSync, mkdirSync, renameSync } from "node:fs";
import { vocabulary } from "../../src/lib/calculator-speech.ts";
import { narrationText } from "../../src/lib/spoken-math.ts";

// Keep the short spaces between words when joining PCM samples. Trim long
// leading and trailing pauses only. Never copy the profile or source recording.
function trim(wav) {
  let start = 44,
    end = wav.length;
  while (start < end && Math.abs(wav.readInt16LE(start)) < 180) start += 2;
  while (end > start && Math.abs(wav.readInt16LE(end - 2)) < 180) end -= 2;
  if (end === start) throw new Error("Potongan suara kosong.");
  return wav.subarray(Math.max(44, start - 1440), Math.min(wav.length, end + 2400));
}
export async function prepareNumbers(narrator) {
  const sounds = {};
  for (const text of vocabulary) {
    const key = narrationText(text).toLowerCase().replace(/[.,?]/g, "");
    const audio = await narrator.audio(text);
    if (audio.readUInt32LE(24) !== 24000 || audio.readUInt16LE(22) !== 1 || audio.readUInt16LE(34) !== 16)
      throw new Error("Format PCM tidak cocok.");
    sounds[key] = trim(audio).toString("base64");
  }
  mkdirSync("public/audio/pemandu", { recursive: true });
  const path = "public/audio/pemandu/kata-hitung.json";
  writeFileSync(path + ".tmp", JSON.stringify(sounds));
  renameSync(path + ".tmp", path);
  console.log(Object.keys(sounds).length, "potongan suara kalkulator siap.");
}
