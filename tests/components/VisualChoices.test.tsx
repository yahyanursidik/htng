import { describe, expect, it } from "vitest";
import { renderToString } from "preact-render-to-string";
import { render, cleanup } from "@testing-library/preact";
import ReasonDrawing from "../../src/components/guide/ReasonDrawing";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { examples, exercise } from "../../src/learning/visual-examples/engine";

import { gameScene, lessonScene, type ReasonScene } from "../../src/components/guide/reason-scene";
function illustration(id: string, seed: number) {
  const q = generateQuestion(id, seed);
  const scene = lessonScene(q);
  const { container } = render(
    <div>
      {q.reasons.map((reason) => (
        <ReasonDrawing key={reason} scene={scene} text={reason} />
      ))}
    </div>,
  );
  const drawings = [...container.querySelectorAll<SVGSVGElement>("svg.reason-drawing")];
  return { q, drawings, correct: drawings[q.correctReason]! };
}
function check(models: { reasons: string[]; scene: ReasonScene }[]) {
  for (const { reasons, scene } of models) {
    const drawings = reasons.map((text) => renderToString(<ReasonDrawing scene={scene} text={text} />));
    drawings.forEach((svg, i) => {
      expect(svg, reasons[i]).toContain("reason-drawing");
      expect(svg, reasons[i]).toContain("data-beat");
      expect(svg, reasons[i]).not.toMatch(/NaN|Infinity|undefined/);
    });
    expect(new Set(drawings).size, reasons.join(" / ")).toBe(3);
  }
}

describe("the learner can choose a pictured method with sound off", () => {
  it("uses the question shape in every choice and traces precisely its sides", () => {
    const polygons = new Set<number>();
    for (const seed of [0, 1, 2, 3]) {
      const { q, drawings, correct } = illustration("bangun", seed);
      polygons.add(q.expected);
      for (const drawing of drawings)
        expect(drawing.querySelector("polygon")!.getAttribute("points")!.split(" ")).toHaveLength(q.expected * 2);
      expect(correct.querySelectorAll("[data-effect=trace]")).toHaveLength(q.expected);
      cleanup();
    }
    expect(polygons.size).toBe(2);
  });
  it("uses the same number of real objects and assigns one stamp per object", () => {
    for (const seed of [2, 17, 45]) {
      const { q, drawings, correct } = illustration("menghitung", seed);
      for (const drawing of drawings)
        expect(drawing.querySelectorAll('[data-object="apel"]')).toHaveLength(q.expected);
      expect(correct.querySelectorAll("text")).toHaveLength(q.expected);
      expect(correct.querySelector("text")?.textContent).toBe("1");
      expect([...correct.querySelectorAll("text")].at(-1)?.textContent).toBe("?");
      cleanup();
    }
  });
  it("passes exactly the original supply into the correct number of containers", () => {
    for (const seed of [0, 1, 5, 9, 17, 71]) {
      const { correct, q } = illustration("pembagian", seed);
      const items = correct.querySelectorAll("[data-effect=move]");
      expect(items.length).toBe(q.model.values[0]);
      expect(correct.querySelectorAll("rect")).toHaveLength(items.length / q.expected);
      expect(new Set([...items].map((item) => item.getAttribute("data-beat"))).size).toBe(items.length);
      cleanup();
    }
  });
  it("keeps twelfths in the two starting strips and in the combined result", () => {
    const { q, drawings, correct } = illustration("tambah-pecahan", 17);
    for (const d of drawings) expect(d.querySelectorAll("rect[y='5'],rect[y='30']")).toHaveLength(24);
    const last = correct.querySelectorAll("rect[y='56']");
    expect(last).toHaveLength(12);
    expect([...last].filter((r) => r.getAttribute("fill") !== "white")).toHaveLength(q.expected);
    cleanup();
  });
  it("depicts all three choices on every lesson", () =>
    check(
      lessons.flatMap((l) =>
        [0, 1, 2, 3].map((seed) => {
          const q = generateQuestion(l.id, seed);
          return { reasons: q.reasons, scene: lessonScene(q) };
        }),
      ),
    ));
  it("depicts all three choices in every game", () =>
    check(
      games.flatMap((g) =>
        [0, 1, 2].map((seed) => {
          const q = generateChallenge(g.id, seed);
          return { reasons: q.reasons, scene: gameScene(q) };
        }),
      ),
    ));
  it("depicts all three choices in all 60 examples", () =>
    check(
      examples.map((e) => {
        const q = exercise(e, 0).question;
        return { reasons: q.reasons, scene: lessonScene(q, e.theme) };
      }),
    ));
});
