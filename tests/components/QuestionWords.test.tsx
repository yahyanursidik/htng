import { describe, it, expect } from "vitest";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { openSet, mixedPack } from "../../src/learning/mixed-practice";
import { twoStepSet, lastValue } from "../../src/learning/two-step-story";
import { detectiveSet, factsFor } from "../../src/learning/detective-story";
import { inquirySet, detail, type Mystery, type Needed } from "../../src/learning/missing-story";
import { independentInquirySet } from "../../src/learning/independent-inquiry";
import { replyToWords } from "../../src/learning/question-words";
import { childRequest } from "../question-phrases";

function pack(id: string, seed = 17) {
  const source = generateQuestion(id, seed);
  const book = openSet(source, openSet(source, mixedPack(source)));
  const cases = detectiveSet(source, twoStepSet(source, twoStepSet(source, book)));
  const plain = independentInquirySet(source, inquirySet(source, cases));
  return { plain, words: independentInquirySet(source, plain) };
}
function story(id: string, team = false): Mystery {
  const q = pack(id).words.tasks.find((t) => t.question.lessonId === id)!.question;
  return {
    q: { ...q, clues: { ...q.clues, mode: team ? "teams" : "numbers" } },
    missing: ["opening", "change"],
    sealedOther: true,
    unmarked: true,
  };
}
describe("Kata-kataku", () => {
  it.each(lessons.map((l) => l.id))(
    "%s accepts paraphrases for both facts but never infers one from a gap",
    (id) => {
      for (const teams of [false, true]) {
        const scene = story(id, teams),
          { q } = scene;
        for (const part of scene.missing) {
          const other: Needed = part === "opening" ? "change" : "opening";
          for (const line of [childRequest(q, part), childRequest(q, part, true), detail(q, part).ask]) {
            expect
              .soft(replyToWords(scene, [], line), id + " " + line)
              .toEqual({ lines: [{ part, question: line }] });
            expect
              .soft(replyToWords(scene, [part], line), id + " repeat " + line)
              .toEqual({ notice: "shown" });
            expect
              .soft(replyToWords({ ...scene, missing: [other] }, [], line), id + " visible " + line)
              .toEqual({ notice: "shown" });
          }
        }
        for (const x of [
          "berapa?",
          "apa jawabannya",
          "kasih tahu dong",
          "yang ini berapa?",
          "itu berapa",
          "semuanya brp",
          String(lastValue(q)),
          "tolong",
          "constructor",
          factsFor(q).ask,
        ]) {
          for (const missing of [scene.missing, ["opening" as const], ["change" as const], []]) {
            expect(replyToWords({ ...scene, missing }, [], x), x).toHaveProperty("notice");
          }
        }
        if (teams) {
          const ask = childRequest(q, "change");
          expect(replyToWords(scene, [], ask.replace("Yang " + q.clues.badge + ", ", ""))).toEqual({
            notice: "team",
          });
          expect(
            replyToWords(
              scene,
              [],
              ask.replace(q.clues.badge, q.clues.badge === "hati" ? "bintang" : "hati"),
            ),
          ).toEqual({ notice: "unused" });
        }
      }
    },
  );
  it.each(lessons.map((l) => l.id))("%s changes the missing fact and listens in either order", (id) => {
    for (const seed of [0, 5, 17, 91, 2147483647]) {
      const { words, plain } = pack(id, seed);
      expect(words.stories.map((s) => s.missing.length).sort()).toEqual([0, 1, 1, 2]);
      for (const scene of words.stories) {
        const { q, missing } = scene;
        if (missing.length) {
          const old = plain.stories.find((t) => t.q.lessonId === q.lessonId && t.missing.length)!;
          expect(missing).not.toEqual(old.missing);
          expect(lastValue(q)).not.toBe(lastValue(old.q));
        }
        for (const order of [missing, missing.slice().reverse()]) {
          const asked: Needed[] = [];
          for (const part of order) {
            const question = childRequest(q, part);
            expect(replyToWords(scene, asked, question), question).toEqual({ lines: [{ question, part }] });
            asked.push(part);
          }
        }
      }
    }
  });
  it("reads two clear requests together but never reveals part of a guess or a list", () => {
    const s = story("menghitung");
    const a = "Ada berapa bebek di kolam?",
      b = "Bebek yg datang brp?";
    expect(replyToWords(s, [], a + " " + b)).toEqual({
      lines: [
        { part: "opening", question: a },
        { part: "change", question: b },
      ],
    });
    expect(replyToWords(s, [], b + " " + a)).toEqual({
      lines: [
        { part: "change", question: b },
        { part: "opening", question: a },
      ],
    });
    for (const x of [
      a + " berapa semuanya?",
      a + " " + a,
      "5 bebek datang?",
      "Katak dan bebek berapa?",
      "bebek di kolam",
      "berapa bebek",
      "berapa bebek di kolam sekarang",
      "apa ada tiga bebek di kolam?",
      "bukan bebek yang datang berapa?",
      "bebek baru dan lama ada berapa?",
      "berapa bebek yang ada di kolam atau datang?",
    ]) {
      expect(replyToWords(s, [], x), x).toHaveProperty("notice");
    }
    expect(replyToWords(s, [], "Berapa kodoknya?")).toEqual({ notice: "unused" });
    expect(replyToWords({ ...s, missing: [] }, [], "Berapa kodoknya?")).toEqual({ notice: "enough" });
  });
});

describe("Pertanyaan yang mirip tetapi maksudnya berbeda", () => {
  it.each(lessons.map((l) => l.id))(
    "%s rejects the other object, unasked numbers and ambiguous pairs",
    (id) => {
      const s = story(id);
      const { q } = s;
      for (const part of s.missing) {
        const phrase = childRequest(q, part).replace(/\?$/, "");
        for (const text of [
          "jangan " + phrase,
          "warna " + phrase,
          phrase + " atau " + childRequest(q, part, true),
          phrase + " 987?",
          "berapa jawabannya " + phrase,
        ]) {
          expect(replyToWords(s, [], text), text).toHaveProperty("notice");
        }
      }
      const other = detail(q, "other").ask;
      expect(replyToWords(s, [], other), id + " " + other).toHaveProperty("notice");
      for (const reverse of [true, false]) {
        const order = reverse ? s.missing.slice().reverse() : s.missing;
        const lines = order.map((part) => ({
          part,
          question: childRequest(q, part).replace(/\?$/, "") + "?",
        }));
        const text = lines.map((l) => l.question).join(" ");
        expect(replyToWords(s, [], text), text).toEqual({ lines });
        expect(replyToWords(s, [order[0]!], text), text).toHaveProperty("notice");
      }
    },
  );
  it.each([
    ["menghitung", "Di kolam ada 4 bebek. Berapa itik yang datang?", "change"],
    ["menghitung", "Bu, ada brpa bebk yg dateng?", "change"],
    ["menghitung", "BEBEK DIKOLAM AWALNYA BRP", "opening"],
    ["panjang", "Sebelum Ayu memotong pita, panjangnya berapa?", "opening"],
    ["diskon", "Kalau tanpa diskon tas itu berapa rupiah?", "opening"],
    ["menjumlah", "Aku pengen tau jumlah ikan di kresek", "opening"],
    ["mengurangi", "Berapa burung yang hinggap di ranting?", "change"],
    ["waktu", "Rotinya matang jam berapa?", "opening"],
    ["bilangan-negatif", "Kulkasnya naik berapa derajat?", "change"],
    ["pecahan-senilai", "Kue coklat tadi ada berapa bagian?", "opening"],
  ])("understands %s, %s", (id, question, part) => {
    expect(replyToWords(story(id!), [], question!)).toEqual({ lines: [{ question, part }] });
  });
  it("reads the written group and the runner's position without using the side of a picture", () => {
    const s = story("menjumlah", true);
    const right = s.q.clues.badge === "hati" ? "♥" : "⭐";
    const q = "Ikan " + right + " yang pindah berapa?";
    expect(replyToWords(s, [], q)).toEqual({ lines: [{ part: "change", question: q }] });
    const race = story("median");
    const question =
      "Pelari ke-" + (5 - race.q.model.values.indexOf(race.q.expected)) + " dari kanan berapa detik?";
    expect(replyToWords(race, [], question)).toEqual({ lines: [{ part: "opening", question }] });
    expect(replyToWords(race, [], "Waktu pelari itu berapa?")).toEqual({ notice: "detail" });
  });
  it("does not answer for an object, an outcome, a price after discount or a wrong unit", () => {
    for (const [id, text] of [
      ["diskon", "Tas?"],
      ["diskon", "Tas sesudah diskon harganya berapa?"],
      ["menghitung", "Bebek yang datang harganya berapa?"],
      ["menjumlah", "Ikan di plastik warnanya apa?"],
      ["menjumlah", "Berapa ikan di stoples dan di kantong?"],
      ["perkalian", "Berapa baki roti?"],
      ["panjang", "Ada berapa liter pita yang dipotong?"],
      ["satuan", "Berapa cm tiap potong tali?"],
      ["waktu", "Roti dingin jam berapa setelah masuk oven?"],
      ["persen", "Berapa persen dari kebun yang sekarang ditanami wortel?"],
      ["bilangan-negatif", "Suhu kulkas sesudah naik berapa derajat?"],
      ["mengurangi", "Burung yang terbang pergi ada berapa?"],
    ])
      expect(replyToWords(story(id!), [], text!), text).toHaveProperty("notice");
  });
});
