import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { dailyResult } from "../../src/learning/daily-story";
import { mixedPack, openSet, type QuestionSet } from "../../src/learning/mixed-practice";
import { secondEvent, otherStory, twoStepSet, lastValue } from "../../src/learning/two-step-story";
import { freeStory, freeValue, diagnose, writtenPlan } from "../../src/learning/free-story";
import { picturedPlan, sampleWork, eventMarks } from "../../src/components/guide/free-marks";
import FreePicture from "../../src/components/guide/FreePicture";
import { planFor } from "../open-work";

describe("Cerita mandiri", () => {
  it.each(lessons.map((l) => l.id))(
    "%s offers a new unmarked scene and accepts drawn and written work",
    (id) => {
      const errors: string[] = [];
      for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
        const source = generateQuestion(id, seed);
        const book = openSet(source, openSet(source, mixedPack(source)));
        const linked = twoStepSet(source, book);
        const set = twoStepSet(source, linked);
        const pick = (s: QuestionSet) => s.tasks.find((t) => t.question.lessonId === id)!.question;
        const q = pick(set),
          n = lastValue(q);
        const info = freeStory(q);
        const lines = sampleWork(q);
        const check = (ok: boolean, name: string) => {
          if (!ok) errors.push(name + " " + seed);
        };
        for (const other of [pick(linked), pick(twoStepSet(source, set)), otherStory(q)])
          check(q.expected !== other.expected && n !== lastValue(other), "fresh");
        check(
          info.ask.endsWith("?") && !info.caption.includes("?") && !info.facts.includes("?"),
          "sole question",
        );
        check(freeValue(q, dailyResult(q, n)) === n, "read");
        check(diagnose(q, n) === "right" && diagnose(q, q.expected) === "unchanged", "feedback");
        check(writtenPlan(q, planFor(q)), "notes " + planFor(q));
        check(writtenPlan(q, planFor(q) + " = " + dailyResult(q, n)), "total " + dailyResult(q, n));
        check(!writtenPlan(q, planFor(q) + " = " + dailyResult(q)), "incorrect total");
        check(!writtenPlan(q, String(n)) && !writtenPlan(q, "0+" + n), "no final only");
        check(picturedPlan(q, lines), "drawing");
        check(
          !picturedPlan(q, []) && !picturedPlan(q, lines.slice(1)) && !picturedPlan(q, lines.slice(0, -1)),
          "incomplete",
        );
        check(!picturedPlan(q, [...lines, lines.at(-1)!]), "duplicate");
        if (seed < 4) {
          const html = renderToString(<FreePicture q={q} />);
          expect(html).toContain(info.ask);
          expect(html).toContain(info.caption);
          expect(html).not.toMatch(
            /NaN|Infinity|undefined|<audio|<input|<button|<select|data-correct|Langkah [12]|tale-steps|link-track/,
          );
          expect(html).toContain("data-happening");
          expect(html.split('class="pair-stage"')[1]!.split("</svg>")[0]!).not.toContain(">?</text>");
        }
      }
      expect(errors.slice(0, 5)).toEqual([]);
    },
  );
  it("accepts equivalent signed groupings and rejects a reversed event, skipped fact, false equality or injection", () => {
    const q = generateQuestion("menjumlah", 17);
    const [a = 0, b = 0] = q.model.values;
    const c = secondEvent(q).amount,
      n = lastValue(q);
    for (const formula of [
      a + "+" + b + "-" + c,
      a + "-" + c + "+" + b,
      b + "+(" + a + "-" + c + ")",
      a + "-(" + c + "-" + b + ")",
      a + "+" + b + "=" + q.expected + " → " + q.expected + "-" + c,
      a + "-" + c + "=" + (a - c) + "; " + (a - c) + "+" + b,
      b + "-" + c + "; " + a + "+" + (b - c),
    ])
      expect(writtenPlan(q, formula + "=" + n), formula).toBe(true);
    for (const formula of [
      n + "",
      a + "+" + b + "+" + c,
      q.expected + "-" + c,
      "1+" + (n - 1),
      "2+2;" + q.expected + "-" + c,
      a + "-" + c + "=" + (a - c + 1) + "; " + (a - c) + "+" + b,
      a + "-" + c + "; " + (a - c + 1) + "+" + b,
      planFor(q) + "=0",
      "0;alert()",
      "(1+2",
      "9".repeat(129),
    ])
      expect(writtenPlan(q, formula), formula).toBe(false);
    expect(diagnose(q, q.expected + c)).toBe("reverse");
    expect(diagnose(q, c)).toBe("change-only");
    const lines = sampleWork(q);
    expect(picturedPlan(q, [lines.at(-1)!, ...lines.slice(0, -1)])).toBe(false);
    expect(picturedPlan(q, [...lines.slice(0, a), ...lines.slice(-c), ...lines.slice(a, -c)])).toBe(true);
    expect(picturedPlan(q, [...lines.slice(0, -1), [eventMarks(q).at(-1)!]])).toBe(false);
  });
  it("accepts both directions of time order and a different set of quarters", () => {
    const race = generateQuestion("median", 17);
    const sorted = sampleWork(race);
    expect(picturedPlan(race, [...sorted.slice(0, 5).reverse(), sorted[5]!])).toBe(true);
    expect(picturedPlan(race, [sorted[1]!, sorted[0]!, ...sorted.slice(2)])).toBe(false);
    const bag = generateQuestion("diskon", 17);
    const [left, middle, , pencil] = sampleWork(bag);
    expect(picturedPlan(bag, [left!, middle!, [[235, left![0]![1]]], pencil!])).toBe(true);
    expect(picturedPlan(bag, [left!, middle!, middle!, pencil!])).toBe(false);
    const marbles = generateQuestion("rata-rata", 17);
    const html = renderToString(<FreePicture q={marbles} />);
    expect(html.match(/data-gift\b/g)).toHaveLength(3);
    expect(html.split("data-happening")[1]!.match(/data-thing="marble"/g)).toHaveLength(6);
    const gifts = sampleWork(marbles);
    expect(picturedPlan(marbles, [...gifts.slice(0, 2), ...gifts.slice(-2)])).toBe(true);
    expect(picturedPlan(marbles, [...gifts.slice(0, 2), gifts[2]!, gifts.at(-1)!])).toBe(false);
  });
  it("honours grouping for repeated sets and divisions, and keeps the other units consistent", () => {
    const volume = generateQuestion("volume", 17);
    expect(writtenPlan(volume, "(9+9+9)×2")).toBe(true);
    expect(writtenPlan(volume, "9+9+9×2")).toBe(false);
    expect(writtenPlan(volume, "(3×3×3)×2")).toBe(true);
    const length = generateQuestion("satuan", 17);
    expect(writtenPlan(length, "(3×100)÷2=150 cm")).toBe(true);
    expect(writtenPlan(length, "3×(100÷2)=150 cm")).toBe(true);
    expect(writtenPlan(length, "3÷(100×2)=150 cm")).toBe(false);
    const frac = generateQuestion("pecahan", 17);
    expect(freeValue(frac, "6/8")).toBe(3);
    expect(freeValue(frac, "1/0")).toBeNull();
    expect(writtenPlan(frac, "2/4 + 1/4 = 6/8")).toBe(true);
    expect(writtenPlan(frac, "2/4 + 1 = 3/4")).toBe(false);
    expect(writtenPlan(generateQuestion("diskon", 17), "20.000 × 75% + 4.000 = Rp19.000")).toBe(true);
    expect(writtenPlan(generateQuestion("desimal", 17), "8/10+0,1=0,9")).toBe(true);
  });
});
