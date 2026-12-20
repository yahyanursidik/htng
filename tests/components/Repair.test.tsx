import { describe, it, expect } from "vitest";
import { render } from "@testing-library/preact";
import { renderToString } from "preact-render-to-string";
import NumberRepair from "../../src/components/guide/NumberRepair";
import { StoryRepair } from "../../src/components/guide/LabRepair";
import BoardRepair from "../../src/components/learning/BoardRepair";
import { generateChallenge, transition } from "../../src/learning/cpa/engine";
import { generateExplainStrategyProblem } from "../../src/learning/addition/explain-strategy-generator";
import {
  createInitialExplainStrategyState,
  reduceExplainStrategyState,
} from "../../src/learning/addition/explain-strategy-evaluator";
import { ExplainStrategy } from "../../src/components/math/ExplainStrategy/ExplainStrategy";

describe("visual corrections after checking", () => {
  it("pairs the actual quantity, even for zero, never guesses that all items were counted twice", () => {
    for (let target = 0; target <= 10; target++)
      for (let entered = 0; entered <= 10; entered++) {
        const html = renderToString(
          <NumberRepair
            expected={target}
            value={entered}
            scene={{ topic: "menghitung", object: "apel", values: [target] }}
          />,
        );
        if (target === entered) {
          expect(html).toBe("");
          continue;
        }
        expect(html.match(/data-object="apel"/g) ?? []).toHaveLength(target);
        expect(html.match(/data-pair="match"/g) ?? []).toHaveLength(Math.min(target, entered));
        expect(html.match(/data-pair="extra"/g) ?? []).toHaveLength(Math.max(0, entered - target));
        expect(html.match(/data-pair="missing"/g) ?? []).toHaveLength(Math.max(0, target - entered));
      }
  });
  it("never sizes the drawing from an unbounded entry or rounds a long string into a different mistake", () => {
    const value = "99999999999999999999";
    const { container } = render(<NumberRepair expected={25000} value={value} />);
    expect(container).toHaveTextContent(value);
    expect(container.querySelectorAll("*").length).toBeLessThan(30);
    expect(container).not.toHaveTextContent("25000");
    for (const raw of ["", "-", "1e4", "3+2", "0,4", "00.4000"])
      expect(renderToString(<NumberRepair value={raw} expected={0.4} />)).toBe("");
  });
  it("marks only the incorrect places for a misplaced decimal and keeps a correct zero", () => {
    const { container } = render(
      <NumberRepair value="0,04" expected={0.4} scene={{ topic: "desimal", values: [4, 10] }} />,
    );
    expect(container.querySelector('[data-place="keep"]')).toHaveTextContent("0");
    expect(container.querySelector('[data-place="change"]')).toHaveTextContent("0?");
    expect(container.querySelector('[data-place="remove"]')).toHaveTextContent("4");
  });
  it("compares one ten, keeping the seven single units", () => {
    const { container } = render(<NumberRepair value="27" expected={37} />);
    expect(container.querySelector("[data-place=keep]")).toHaveTextContent("7");
    expect(container.querySelectorAll("[data-gap=missing]")).toHaveLength(1);
    expect(container.querySelectorAll("[data-gap=missing] path")).toHaveLength(9);
  });
  it("uses the start from the question, not the wrong answer, to walk through zero", () => {
    const { container } = render(
      <NumberRepair value="4" expected={-2} scene={{ topic: "bilangan-negatif", values: [3, -2] }} />,
    );
    expect(container.querySelectorAll("[data-effect=trace]")).toHaveLength(5);
    expect(container.querySelector("[data-gap=position]")).toHaveTextContent("?");
    expect(container).toHaveTextContent("0");
  });
  it.each([
    ["persen", 75, 50, 1],
    ["sudut", 90, 270, 2],
    ["desimal", 0.8, 0.5, 3],
    ["satuan", 200, 500, 3],
    ["pecahan-senilai", 2, 4, 2],
  ] as const)("measures the gap in units of the original %s", (topic, value, expected, gap) => {
    const { container } = render(
      <NumberRepair value={value} expected={expected} scene={{ topic, values: [] }} />,
    );
    expect(
      container.querySelectorAll(value < expected ? "[data-gap=missing]" : "[data-gap=extra]"),
    ).toHaveLength(gap);
  });
  it("marks a removable coloured cell on the real strip, wherever it was filled", () => {
    const q = generateChallenge("bagian", 0);
    const state = [0, 1, 0, 1];
    const { container } = render(<BoardRepair q={q} state={state} />);
    expect(container.querySelector("[data-cell='3'] [data-gap=take]")).toBeTruthy();
    expect(container.querySelectorAll("[data-gap]")).toHaveLength(1);
    expect(state).toEqual([0, 1, 0, 1]);
    expect(
      renderToString(
        <BoardRepair q={q} state={transition(q, state, { type: "change", index: 3, delta: -1 })} />,
      ),
    ).toBe("");
  });
  it("keeps a correct story total when the event is wrong", () => {
    const { container } = render(<StoryRepair a={6} b={3} value={9} take item="buku" />);
    expect(container.querySelector(".repair-keep")).toHaveTextContent("9");
    expect(container.querySelectorAll(".method-still .story-item")).toHaveLength(6);
    expect(container.querySelectorAll(".repair-art .story-item")).toHaveLength(9);
    expect(container.querySelector("[data-model=pairs]")).toBeNull();
  });
  it("shows a matching strategy in stages without changing the child's choice", () => {
    const problem = generateExplainStrategyProblem({ family: "count-all", seed: 4 });
    let state = reduceExplainStrategyState(problem, createInitialExplainStrategyState(), {
      type: "select-strategy",
      value: "count-on",
      input: "pointer",
    });
    for (const misses of [1, 2, 3, 4]) {
      state = reduceExplainStrategyState(problem, state, { type: "submit" });
      const { container, unmount } = render(
        <ExplainStrategy problem={problem} state={state} dispatch={() => {}} />,
      );
      const coach = container.querySelector(".step-coach");
      if (misses === 1) expect(coach).toBeNull();
      else {
        expect(coach).toHaveAttribute("data-end", String(misses >= 3));
        expect(coach?.querySelectorAll(".method-picture circle")).toHaveLength(problem.total);
        expect(container.querySelector("[data-coach-match=true] input")).not.toBeChecked();
        expect(container.querySelector(".repair-back")).toHaveAttribute(
          "data-help",
          String(Math.min(misses, 3)),
        );
      }
      expect(state.selectedStrategy).toBe("count-on");
      unmount();
    }
  });
  it("compares a nonmatching strategy with the given representation", () => {
    const problem = generateExplainStrategyProblem({ family: "count-all", seed: 4 });
    const picked = reduceExplainStrategyState(problem, createInitialExplainStrategyState(), {
      type: "select-strategy",
      value: "count-on",
      input: "pointer",
    });
    const state = reduceExplainStrategyState(problem, picked, { type: "submit" });
    const { container } = render(<ExplainStrategy problem={problem} state={state} dispatch={() => {}} />);
    expect(container.querySelector(".method-still path")).toBeTruthy();
    expect(container.querySelectorAll(".repair-art circle")).toHaveLength(problem.total);
    expect(state.outcome).toBe("not-yet");
  });
});
