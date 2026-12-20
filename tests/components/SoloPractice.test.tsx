import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { lessonSeeds, nextSeed, soloTask } from "../../src/learning/independent-practice";
import { lessonScene } from "../../src/components/guide/reason-scene";
import { balanceMoves, successPlan } from "../../src/components/guide/success-plan";
import SoloPicture from "../../src/components/guide/SoloPicture";
import ReasonDrawing from "../../src/components/guide/ReasonDrawing";

describe("fresh, independent practice", () => {
  it("offers a different result over five ordinary rounds and keeps each seed verifiable", () => {
    const failures: string[] = [];
    for (const { id } of lessons) {
      for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
        const seeds = lessonSeeds(id, seed);
        const answers = seeds.map((key) => generateQuestion(id, key).expected);
        if (
          seeds[0] !== seed ||
          new Set(seeds).size !== 5 ||
          answers.some((v, i) => i > 0 && answers[i - 1] === v)
        )
          failures.push(id + " " + seed);
      }
    }
    expect(failures).toEqual([]);
  });

  it("changes amounts in all board games even if consecutive seeds repeat the quotient", () => {
    for (const game of games) {
      const make = (seed: number) => generateChallenge(game.id, seed);
      for (const index of [0, 1, 2, 8, 100, 2147483647]) {
        const q = make(index);
        const next = make(nextSeed(q.seed, q.expected, make));
        expect(next.expected).not.toBe(q.expected);
      }
    }
  });
  it("changes both correct buttons on subsequent tasks without reordering the original question", () => {
    for (const { id } of lessons) {
      for (const seed of [0, 1, 2, 17, 29, 92, 2147483647]) {
        const source = generateQuestion(id, seed);
        const first = soloTask(source);
        const second = soloTask(source, first);
        expect(source).toEqual(generateQuestion(id, seed));
        expect(first.question.expected).not.toBe(source.expected);
        expect(first.question.correctReason).not.toBe(source.correctReason);
        expect(second.question.expected).not.toBe(first.question.expected);
        expect(second.question.correctReason).not.toBe(first.question.correctReason);
        expect(second.choices.indexOf(second.question.expected)).not.toBe(
          first.choices.indexOf(first.question.expected),
        );
        if (first.theme) expect(first.theme).not.toBe(second.theme);
        for (const { question, choices } of [first, second]) {
          const original = generateQuestion(id, question.seed);
          expect(choices).toContain(question.expected);
          expect(new Set(choices).size).toBe(3);
          expect(question.reasons[question.correctReason]).toBe(original.reasons[original.correctReason]);
          if (id === "median") {
            const data = question.model.values;
            expect(data.toSorted((a, b) => a - b)[2]).toBe(question.expected);
            expect(data[0]).not.toBe(question.expected);
            expect(choices.every((n) => data.includes(n))).toBe(true);
          }
        }
      }
    }
  });
  it("levels each pile without putting the mean in the prompt or losing an object", () => {
    const origins = new Set<number>();
    for (let i = 0; i < 24; i++) {
      const { question } = soloTask(generateQuestion("rata-rata", i));
      const scene = lessonScene(question);
      const n = question.expected;
      expect(scene.values).not.toContain(n);
      const piles = [...scene.values];
      const plan = successPlan(scene, n);
      const moves = balanceMoves(scene.values);
      expect(moves).toHaveLength(2);
      for (const move of moves) {
        origins.add(move.from);
        expect(move.index).toBe(piles[move.from]! - 1);
        expect(move.slot).toBe(piles[move.to]);
        piles[move.from] = move.index;
        piles[move.to] = move.slot + 1;
        expect(move.values).toEqual(piles);
        expect(piles.reduce((sum, v) => sum + v)).toBe(3 * n);
        expect(plan.equation(move.step)[1]).toBe(piles.join("  |  "));
      }
      expect(piles).toEqual([n, n, n]);
      expect(plan.equation(plan.steps)[1]).toBe(n);
    }
    expect(origins.size).toBe(3);
  });

  it("provides a visible prompt and all three drawings, with no early pointers or answers", () => {
    for (const { id } of lessons) {
      const task = soloTask(generateQuestion(id, 17));
      const q = task.question,
        scene = lessonScene(q, task.theme);
      const prompt = renderToString(<SoloPicture task={task} scene={scene} compact={false} />);
      expect(prompt, id).toMatch(/<svg/);
      expect(prompt, id).not.toMatch(/match-hand|pick-hand|step-coach|last-count|NaN|undefined/);
      if (id === "persen") expect(prompt).not.toContain(q.expected + " dari 100");
      for (const reason of q.reasons) {
        const image = renderToString(<ReasonDrawing scene={scene} text={reason} />);
        expect(image, id).toContain("reason-drawing");
        expect(image, id).not.toMatch(/NaN|undefined/);
      }
    }
  });
});
