import {it,expect} from "vitest";
import {narrationText} from "../../src/lib/spoken-math";
import {generateQuestion} from "../../src/learning/curriculum/engine";
import {lessons} from "../../src/learning/curriculum/catalog";

it.each([
  ["0","nol."],
  ["1001","seribu satu."],
  ["1.232.115","satu juta dua ratus tiga puluh dua ribu seratus lima belas."],
  ["3/4 = 0,75","tiga per empat sama dengan nol koma tujuh lima."],
  ["0,05","nol koma nol lima."],
  ["1 − 4 = −3","satu dikurangi empat sama dengan negatif tiga."],
  ["6 − … = 4","enam dikurangi berapa sama dengan empat."],
  ["6 × 2 ÷ 3","enam kali dua dibagi tiga."],
  ["Pukul 08.30","Pukul delapan lewat tiga puluh menit."],
  ["Rp30.000, diskon 25%.","tiga puluh ribu rupiah, diskon dua puluh lima persen."],
  ["48 cm² dan 9 cm³","empat puluh delapan sentimeter persegi dan sembilan sentimeter kubik."],
  ["3:2","tiga banding dua."],
])("speaks %s in Indonesian", (text,words)=>expect(narrationText(text)).toBe(words));

it("can prepare prompts, answers, reasoning and hints from every lesson",()=>{
  for(const lesson of lessons){
    const q=generateQuestion(lesson.id,17);
    for(const message of [q.prompt,q.explanation,...q.reasons,...q.hints]){
      expect(narrationText(message)).toMatch(/^[A-Za-zÀ-ÿ ,.?]+$/);
    }
  }
});
