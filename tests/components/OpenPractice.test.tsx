import { describe, it, expect } from "vitest";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { mixedPack, openSet } from "../../src/learning/mixed-practice";
import { openAnswer, writtenEvidence, practiceExample } from "../../src/learning/open-practice";
import { lessonScene } from "../../src/components/guide/reason-scene";
import { markedEvidence, exampleStrokes, visibleDot } from "../../src/components/guide/marked-work";
import { workingFor } from "../open-work";

describe("open work without choices", () => {
  it.each(lessons.map((l) => l.id))(
    "offers a fresh problem, an independent answer and verifiable work for %s",
    (id) => {
      const failures: string[] = [];
      for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
        const source = generateQuestion(id, seed);
        const pack = mixedPack(source);
        const blank = openSet(source, pack);
        const again = openSet(source, blank);
        const first = blank.tasks.find((t) => t.question.lessonId === id)!.question;
        const example = practiceExample(first);
        if (
          again.tasks.every((t, i) => t.question.lessonId === blank.tasks[i]!.question.lessonId) ||
          blank.tasks.some(
            ({ question: q }) =>
              pack.tasks.find((t) => t.question.lessonId === q.lessonId)?.question.expected === q.expected ||
              again.tasks.find((t) => t.question.lessonId === q.lessonId)?.question.expected === q.expected,
          ) ||
          first.expected === example.expected
        )
          failures.push("repeat " + seed);
        for (const q of [first, example]) {
          const scene = lessonScene(q);
          const ink = exampleStrokes(scene, q.seed);
          if (
            !ink.length ||
            !markedEvidence(scene, q.seed, ink) ||
            markedEvidence(scene, q.seed, ink.slice(1)) ||
            markedEvidence(scene, q.seed, [...ink, ink[0]!]) ||
            ink.some((line) => line.some(([x, y]) => !(x >= 0 && x <= 288 && y >= 0 && y <= 144)))
          )
            failures.push("drawing " + seed);
          if (
            !writtenEvidence(q, workingFor(q)) ||
            writtenEvidence(q, String(q.expected)) ||
            writtenEvidence(q, "") ||
            writtenEvidence(q, "99+99") ||
            writtenEvidence(q, workingFor(q) + "=999999") ||
            openAnswer(id, String(q.expected)) !== q.expected
          )
            failures.push("writing " + seed + " " + workingFor(q));
        }
      }
      expect(failures.slice(0, 5)).toEqual([]);
    },
  );
  it("accepts a correct alternative, not any expression with the same result", () => {
    const q = generateQuestion("perkalian", 0);
    const [a, b] = q.model.values;
    expect(writtenEvidence(q, `${b} x ${a} = ${q.expected}`)).toBe(true);
    expect(writtenEvidence(q, Array(b).fill(a).join("+"))).toBe(true);
    expect(writtenEvidence(q, `${q.expected}+0`)).toBe(false);
    expect(writtenEvidence(q, "1+3")).toBe(false);
  });
  it("requires a meaningful relationship, including on fraction and ordering tasks", () => {
    const fraction = generateQuestion("pecahan", 29);
    expect(writtenEvidence(fraction, fraction.expected + "/4")).toBe(false);
    const median = generateQuestion("median", 17);
    const down = [...median.model.values].sort((x, y) => y - x);
    expect(writtenEvidence(median, down.join(" < "))).toBe(false);
    expect(writtenEvidence(median, down.join(" "))).toBe(true);
    const add = generateQuestion("menjumlah", 4);
    expect(writtenEvidence(add, [...add.model.values].sort().join("|"))).toBe(false);
  });
  it("marks people once, skips empty chairs and treats long strokes as unverified", () => {
    const q = generateQuestion("menghitung", 17);
    const scene = lessonScene(q);
    const strokes = exampleStrokes(scene, q.seed);
    expect(
      markedEvidence(
        scene,
        q.seed,
        strokes.map(() => strokes[0]!),
      ),
    ).toBe(false);
    expect(
      markedEvidence(
        scene,
        q.seed,
        strokes.map((s) => [s[0]!, [0, 0]]),
      ),
    ).toBe(false);
    expect(markedEvidence(scene, q.seed, [...strokes.slice(1), [[1, 1]]])).toBe(false);
  });
  it("keeps coin values and lift floors clear of the marks and accepts both sides of a floor", () => {
    for (const topic of ["nilai-tempat", "bilangan-negatif"]) {
      const scene = lessonScene(generateQuestion(topic, 4));
      const taps = exampleStrokes(scene, 4);
      for (const [[x, y] = [0, 0]] of taps) {
        const [u, v] = visibleDot(scene, [x, y]);
        expect(Math.hypot(u - x, v - y)).toBeGreaterThan(12);
      }
      if (topic === "bilangan-negatif")
        for (const edge of [226, 268]) {
          expect(
            markedEvidence(
              scene,
              4,
              taps.map((s) => [[edge, s[0]![1]]]),
            ),
          ).toBe(true);
        }
    }
  });
  it("accepts any fair distribution but rejects using the same cake twice or skipping a child", () => {
    const scene = lessonScene(generateQuestion("pembagian", 17));
    const lines = exampleStrokes(scene, 17);
    expect(
      markedEvidence(
        scene,
        17,
        lines.map((line, i) => [line[0]!, lines[(i + 1) % lines.length]![1]!]),
      ),
    ).toBe(true);
    expect(
      markedEvidence(
        scene,
        17,
        lines.map((line) => [line[0]!, lines[0]![1]!]),
      ),
    ).toBe(false);
    expect(
      markedEvidence(
        scene,
        17,
        lines.map((line) => [lines[0]![0]!, line[1]!]),
      ),
    ).toBe(false);
  });
  it("does not accept a reversed arrow or an unsorted jersey list", () => {
    for (const id of ["tambah-puluhan", "kurang-puluhan", "rata-rata", "waktu"]) {
      const q = mixedPack(generateQuestion(id, 17)).tasks.find((t) => t.question.lessonId === id)!.question;
      const scene = lessonScene(q);
      const lines = exampleStrokes(scene, q.seed);
      expect(
        markedEvidence(
          scene,
          q.seed,
          lines.map((s) => [...s].reverse()),
        ),
      ).toBe(false);
    }
    const q = generateQuestion("median", 17);
    expect(writtenEvidence(q, q.model.values.join(" "))).toBe(false);
  });
  it("parses a single local answer strictly and never reads invalid text as zero", () => {
    expect(openAnswer("diskon", "Rp 37.500,00")).toBe(37500);
    expect(openAnswer("bilangan-negatif", "−3")).toBe(-3);
    expect(openAnswer("desimal", ",3")).toBe(0.3);
    expect(openAnswer("desimal", "0.90")).toBe(0.9);
    expect(openAnswer("luas", "12 cm²")).toBe(12);
    expect(openAnswer("pecahan-senilai", "6 / 8")).toBe(6);
    expect(openAnswer("pecahan-senilai", "3/4")).toBeNull();
    expect(openAnswer("sudut", "90°")).toBe(90);
    expect(openAnswer("persen", "75%")).toBe(75);
    expect(openAnswer("menghitung", "0")).toBe(0);
    for (const raw of [
      "",
      " ",
      "−",
      "1,2,3",
      "1.2.3",
      "2+2",
      "5/0",
      "1e3",
      "Infinity",
      "12orang",
      "9".repeat(200),
    ])
      expect(openAnswer("menghitung", raw)).toBeNull();
  });
});
