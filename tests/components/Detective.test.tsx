import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { dailyResult } from "../../src/learning/daily-story";
import { mixedPack, openSet, type QuestionSet } from "../../src/learning/mixed-practice";
import { twoStepSet, lastValue, followEvent } from "../../src/learning/two-step-story";
import { freeValue, writtenPlan } from "../../src/learning/free-story";
import {
  detectiveSet,
  detectiveExample,
  factsFor,
  possibleExtra,
  showAmounts,
  type DetectiveQuestion,
} from "../../src/learning/detective-story";
import {
  picturedPlan,
  sampleWork,
  detectiveEvidence,
  factPoints,
  frogPoints,
  freeScene,
} from "../../src/components/guide/free-marks";
import type { Stroke } from "../../src/components/guide/marked-work";
import FreePicture from "../../src/components/guide/FreePicture";
import { planFor } from "../open-work";

describe("Detektif cerita", () => {
  it.each(lessons.map((l) => l.id))("%s separates incidental facts from necessary evidence", (id) => {
    const errors: string[] = [];
    const slots = new Set<number>(),
      signs = new Set<string>(),
      positions = new Set<boolean>();
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const check = (ok: boolean, msg: string) => {
        if (!ok) errors.push(msg + " seed " + seed);
      };
      const source = generateQuestion(id, seed);
      const book = openSet(source, openSet(source, mixedPack(source)));
      const solo = twoStepSet(source, twoStepSet(source, book));
      const set = detectiveSet(source, solo),
        again = detectiveSet(source, set);
      const select = (s: QuestionSet) => s.tasks.find((t) => t.question.lessonId === id)!.question;
      const current = set.tasks.find((t) => t.question.lessonId === id)!.question;
      for (const alt of [select(solo), select(again), detectiveExample(current)]) {
        check(lastValue(current) !== lastValue(alt) && current.expected !== alt.expected, "new result");
      }
      const { side, badge, above, extra } = current.clues;
      slots.add(side);
      positions.add(above);
      signs.add(badge);
      const value = lastValue(current);
      check(
        Number.isFinite(extra) && extra !== value && extra !== current.event.amount,
        "distinct incidental quantity",
      );
      if (id === "mengurangi")
        check(!current.model.values.includes(value), "avoid copying the starting count");
      check(freeValue(current, dailyResult(current, value)) === value, "free answer");
      check(writtenPlan(current, planFor(current)), "written evidence");
      const reversed = { ...current, event: { ...current.event, amount: extra } };
      check(!writtenPlan(current, planFor(reversed)), "substitution");
      check(
        !possibleExtra(current, value) &&
          possibleExtra(current, extra) &&
          possibleExtra(current, lastValue(reversed)),
        "possible distraction",
      );
      check(
        possibleExtra(
          current,
          followEvent({ ...current.event, amount: extra + current.event.amount }, current.expected),
        ),
        "both quantities",
      );
      for (const mode of ["pictures", "numbers", "teams"] as const) {
        const q: DetectiveQuestion = { ...current, clues: { ...current.clues, mode } };
        const info = factsFor(q);
        check(
          info.ask.endsWith("?") &&
            !info.caption.includes("?") &&
            info.facts[side]!.amount === q.event.amount,
          "facts",
        );
        check(
          mode === "teams"
            ? info.facts[0]!.badge !== info.facts[1]!.badge
            : info.facts[0]!.name !== info.facts[1]!.name,
          "different subjects",
        );
        const swap: DetectiveQuestion = {
          ...q,
          clues: { ...q.clues, side: side === 0 ? 1 : 0, above: !above, extra: extra + 1 },
        };
        check(lastValue(swap) === value && writtenPlan(swap, planFor(q)), "extra must not change answer");
        const marks = sampleWork(q),
          points = factPoints(q);
        const unused = points.find((p) => p.side !== side)!;
        const off = freeScene(q).unprompted.change + 144;
        const x = unused.x,
          y = unused.y + off;
        const distractor: Stroke = [[x, y]];
        check(picturedPlan(q, marks), "counted " + mode);
        check(!picturedPlan(q, marks.slice(0, -1)) && !picturedPlan(q, marks.slice(1)), "incomplete " + mode);
        check(!picturedPlan(q, [...marks, marks.at(-1)!]), "duplicate");
        const incorrect = detectiveEvidence(q, [...marks, distractor]);
        check(incorrect.included && !incorrect.complete && incorrect.baseOK, "marked extra");
        check(
          picturedPlan(q, [
            ...marks,
            [
              [x - 9, y + 9],
              [x + 9, y - 9],
            ],
          ]),
          "discard extra",
        );
        for (const [fx, fy] of frogPoints(q)) {
          const cy = fy + freeScene(q).unprompted.facts;
          check(detectiveEvidence(q, [...marks, [[fx, cy]]]).included, "frog");
          check(
            picturedPlan(q, [
              ...marks,
              [
                [fx - 10, cy + 10],
                [fx + 10, cy - 10],
              ],
            ]),
            "crossed frog",
          );
        }
        if (showAmounts(q)) {
          const tag = points[side]!;
          const base = marks.filter((line) => line[0]![1] < off || line[0]![1] >= off + 104);
          check(picturedPlan(q, [[[tag.x, tag.y + off]], ...base]), "tag first");
          check(!picturedPlan(q, [...base, distractor]), "wrong tag");
        }
        if (seed < 4) {
          const html = renderToString(<FreePicture q={q} />);
          expect(html).toContain(info.ask);
          expect(html).toContain(info.caption);
          expect(html).not.toMatch(
            /NaN|Infinity|undefined|<audio|<button|<select|<input|data-(review|correct)|detect-keep|detect-skip|Langkah [12]|tale-steps|link-track/,
          );
          expect(html.split('class="pair-stage"')[1]!.split("</svg>")[0]!).not.toContain(">?</text>");
          expect(html.match(/class="detect-item"/g)).toHaveLength(points.length);
        }
      }
    }
    expect([slots.size, positions.size, signs.size]).toEqual([2, 2, 2]);
    expect(errors.slice(0, 4)).toEqual([]);
  });
});
