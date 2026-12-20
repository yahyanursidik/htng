import { describe, expect, it } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion, type Question } from "../../src/learning/curriculum/engine";
import { dailyResult } from "../../src/learning/daily-story";
import { mixedPack, openSet } from "../../src/learning/mixed-practice";
import { dotTopics, denominatorFor } from "../../src/learning/open-practice";
import {
  compareSteps,
  followEvent,
  lastValue,
  otherStory,
  readStep,
  secondEvent,
  twoStepSet,
} from "../../src/learning/two-step-story";
import SecondPicture from "../../src/components/guide/SecondPicture";

function linked(id: string, seed: number) {
  const source = generateQuestion(id, seed);
  const stories = openSet(source, openSet(source, mixedPack(source)));
  const set = twoStepSet(source, stories);
  const task = (tasks: { question: Question }[]) => tasks.find((t) => t.question.lessonId === id)!.question;
  return { before: task(stories.tasks), q: task(set.tasks), repeat: task(twoStepSet(source, set).tasks) };
}

describe("Cerita dua langkah", () => {
  it.each(lessons.map((l) => l.id))("uses the first quantity in a new event for %s", (id) => {
    const faults: string[] = [];
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const { before, q, repeat } = linked(id, seed);
      const example = otherStory(q);
      const first = q.expected,
        last = lastValue(q);
      if (
        [before, repeat, example].some((x) => x.expected === first) ||
        [repeat, example].some((x) => lastValue(x) === last)
      )
        faults.push("same " + seed);
      for (const current of [q, example, repeat]) {
        const event = secondEvent(current),
          end = lastValue(current),
          d = denominatorFor(id);
        if (
          !event.ask.endsWith("?") ||
          !event.caption ||
          !event.label ||
          !Number.isFinite(end) ||
          current.expected === end ||
          event.amount <= 0 ||
          (d > 0 && end > d) ||
          (id !== "bilangan-negatif" && end <= 0) ||
          (dotTopics.has(id) && (!Number.isInteger(end) || end > 30))
        )
          faults.push("event " + seed);
        for (const value of [current.expected, end]) {
          if (readStep(current, dailyResult(current, value)) !== value) faults.push("type " + seed);
        }
      }
      if (seed < 5) {
        const change = secondEvent(q);
        const html = renderToString(<SecondPicture q={q} preview />);
        expect(html).not.toMatch(/NaN|Infinity|undefined|<audio|<input|<button|<select|data-correct/);
        expect(html).toContain(change.ask);
        expect(html).toContain(change.caption);
        const carried = followEvent(change, first + 2);
        expect(compareSteps(q, first, last)).toEqual({ start: true, end: true, carried: false });
        expect(compareSteps(q, first, last + 1)).toEqual({ start: true, end: false, carried: false });
        expect(compareSteps(q, first + 2, last)).toEqual({ start: false, end: true, carried: false });
        expect(compareSteps(q, first + 2, carried)).toEqual({ start: false, end: false, carried: true });
        expect(compareSteps(q, first + 2, carried + 2)).toEqual({ start: false, end: false, carried: false });
        const wrong = renderToString(<SecondPicture q={q} first={first + 2} />);
        expect(wrong).toContain(dailyResult(q, first + 2));
        expect(wrong).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
    expect(faults.slice(0, 5)).toEqual([]);
  });
  it("keeps the scene faithful to the child's count even if the first answer is incorrect", () => {
    for (const [topic, object] of [
      ["menghitung", "duck"],
      ["menjumlah", "fish"],
      ["mengurangi", "bird"],
      ["bangun", "ribbon"],
      ["pembagian", "orange"],
      ["perkalian", "bread"],
      ["luas", "sticker"],
      ["diagram", "juice"],
      ["rata-rata", "marble"],
      ["perbandingan", "orange"],
    ] as const) {
      const { q } = linked(topic, 0);
      for (const first of [1, 5, 8, 13, 20]) {
        const art = renderToString(<SecondPicture q={q} first={first} />).split("data-from-first")[1]!;
        const [start, event] = art.split("data-change");
        const count = (s: string) => s.split('data-thing="' + object + '"').length - 1;
        expect(count(start!), topic).toBe(first);
        expect(count(event!), topic).toBe(secondEvent(q).amount);
      }
    }
  });
  // Independently calculated from the quantities for seed 17, in lesson
  // units (including the displayed denominators). No oracle from the app.
  it("keeps the direction and scale of the second event for every lesson", () => {
    const pairs: Record<string, [number, number]> = {
      menghitung: [6, 8],
      menjumlah: [6, 4],
      mengurangi: [3, 5],
      membandingkan: [3, 5],
      bangun: [3, 5],
      "nilai-tempat": [33, 31],
      "tambah-puluhan": [52, 42],
      "kurang-puluhan": [23, 33],
      waktu: [2, 4],
      panjang: [6, 4],
      perkalian: [9, 6],
      pembagian: [3, 5],
      pecahan: [2, 3],
      keliling: [12, 17],
      diagram: [2, 4],
      "pecahan-senilai": [4, 3],
      luas: [9, 7],
      sudut: [180, 270],
      faktor: [3, 6],
      satuan: [300, 150],
      desimal: [0.8, 0.9],
      "tambah-pecahan": [6, 5],
      volume: [27, 54],
      persen: [50, 75],
      "rata-rata": [5, 7],
      perbandingan: [9, 7],
      diskon: [15000, 19000],
      "bilangan-negatif": [-2, 1],
      "urutan-operasi": [18, 16],
      median: [6, 8],
    };
    for (const { id } of lessons) {
      const q = generateQuestion(id, 17);
      expect([q.expected, lastValue(q)], id).toEqual(pairs[id]);
    }
  });
  it("paints each group of ten and crosses out just the objects that leave", () => {
    for (const id of [
      "nilai-tempat",
      "tambah-puluhan",
      "kurang-puluhan",
      "menjumlah",
      "perkalian",
      "luas",
      "urutan-operasi",
    ]) {
      for (let seed = 0; seed < 25; seed++) {
        const { q } = linked(id, seed);
        const event = secondEvent(q);
        const first = renderToString(<SecondPicture q={q} first={q.expected} />)
          .split("data-from-first")[1]!
          .split("data-change")[0]!;
        const tens = first.split("data-ten").length - 1,
          individual = first.split("data-thing=").length - 1;
        expect(10 * tens + individual, id).toBe(q.expected);
        const out = first.split("data-leaving").length - 1;
        expect(id === "tambah-puluhan" ? out * 10 : out, id).toBe(event.kind === "out" ? event.amount : 0);
      }
    }
  });
  it("preserves units, parses a typed zero and rejects incomplete numbers", () => {
    for (const [id, input] of [
      ["desimal", "0,1 L"],
      ["satuan", "250 cm"],
      ["diskon", "Rp17.500"],
      ["pecahan-senilai", "3/8"],
      ["bilangan-negatif", "0 °C"],
    ] as const) {
      const q = generateQuestion(id, 5);
      expect(readStep(q, input)).not.toBeNull();
      expect(readStep(q, " ")).toBeNull();
      expect(readStep(q, "12x")).toBeNull();
    }
    const q = generateQuestion("bilangan-negatif", 5);
    expect(readStep(q, "0 °C")).toBe(0);
    expect(readStep(generateQuestion("pecahan", 1), "2/3")).toBeNull();
  });
});
