import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent } from "@testing-library/preact";
import { VisualReview } from "../../src/components/guide/VisualCoach";
import { gapEquation } from "../../src/components/guide/RetryTrail";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { lessonScene } from "../../src/components/guide/reason-scene";
import { generateStoryProblem } from "../../src/learning/addition/story-problem-generator";
import {
  createInitialStoryProblemState,
  reduceStoryProblemState,
} from "../../src/learning/addition/story-problem-evaluator";

afterEach(() => vi.unstubAllGlobals());

describe("when just one part is correct", () => {
  it.each(["menghitung", "desimal", "persen"])(
    "fills the confirmed number in %s but leaves the choices alone",
    (topic) => {
      const q = generateQuestion(topic, 17);
      const scene = lessonScene(q);
      for (const reason of q.reasons.filter((_, i) => i !== q.correctReason)) {
        const { container, unmount } = render(
          <VisualReview
            scene={scene}
            task={q}
            result={{ answerCorrect: true, reasonCorrect: false }}
            method={reason}
            value={String(q.expected)}
          />,
        );
        const top = container.querySelector(".part-kept")!;
        expect(top).toHaveAttribute("data-field", "number");
        expect(top.querySelector("strong")).toHaveTextContent(String(q.expected).replace(".", ","));
        expect(container.querySelector(".part-attempt .reason-drawing")).toBeTruthy();
        expect(container.querySelector(".known-result strong")).toHaveTextContent(
          String(q.expected).replace(".", ","),
        );
        expect(container.querySelector(".partial-review")).not.toHaveTextContent("?");
        expect(scene.confirmedNumber).toBeUndefined();
        unmount();
      }
    },
  );

  it.each([
    ["4", "+", 2, "missing"],
    ["8", "−", 2, "extra"],
    ["0", "+", 6, "missing"],
  ] as const)("keeps the one-to-one method while correcting %s", (value, op, delta, kind) => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const q = generateQuestion("menghitung", 17);
    const { container } = render(
      <VisualReview
        scene={lessonScene(q)}
        task={q}
        result={{ answerCorrect: false, reasonCorrect: true }}
        method={q.reasons[q.correctReason]!}
        value={value}
      />,
    );
    const clip = container.querySelector<HTMLButtonElement>(".repair-play")!;
    expect(container.querySelectorAll(".repair-play")).toHaveLength(1);
    expect(container.querySelector(".part-kept")).toHaveAttribute("data-field", "method");
    expect(container.querySelector(".part-kept")).toHaveTextContent("?");
    expect(clip.querySelectorAll("[data-gap=" + kind + "]")).toHaveLength(delta);
    expect(clip.querySelector("[data-adjust]")).toHaveAttribute("data-adjust", op);
    expect(clip.querySelectorAll("[data-adjust] circle")).toHaveLength(delta);
    expect(clip.querySelector(".change-number strong")).toHaveTextContent("?");
    const steps = Number(clip.dataset.steps);
    for (let i = 0; i < steps; i++) {
      fireEvent.click(clip);
      expect(clip).toHaveAttribute("data-preview", String(i));
      const art = container.querySelector(i < 6 ? ".part-kept" : ".repair-art")!;
      expect(art.querySelector("[data-state=now]")).toHaveAttribute(
        "data-beat",
        String(i < 6 ? i + 1 : i - 5),
      );
    }
    expect(clip.querySelector(".part-link")).toHaveAttribute("data-final", "true");
    fireEvent.click(clip);
    expect(clip).not.toHaveAttribute("data-preview");
    expect(container.querySelector("[data-state=now]")).toBeNull();
  });

  it.each([
    ["desimal", "0,08", 0.8, "0,08", "+", "0,72", "?"],
    ["desimal", "0.9", 0.8, "0,9", "−", "0,1", "?"],
    ["tambah-pecahan", "5", 6, "5/12", "+", "1/12", "?/12"],
    ["pecahan-senilai", "7", 6, "7/8", "−", "1/8", "?/8"],
    ["persen", "25", 75, "25%", "+", "50%", "?%"],
    ["sudut", "180", 90, "180°", "−", "90°", "?°"],
    ["lintasi-nol", "-5", -2, "−5", "+", "3", "?"],
    ["bilangan-negatif", "2", -1, "2", "−", "3", "?"],
  ] as const)(
    "keeps the gap exact and its units for %s %s",
    (topic, value, expected, start, op, delta, result) => {
      expect(gapEquation(value, expected, { topic, values: [3, 12, 3] })).toEqual({
        start,
        op,
        delta,
        result,
      });
    },
  );
  it.each([1, 2, 3])("distinguishes painted from empty quarters at %i out of four", (a) => {
    const q = generateQuestion("persen", 17);
    const expected = a * 25;
    const { container } = render(
      <VisualReview
        scene={{ topic: "persen", values: [a, 4] }}
        task={{ ...q, expected }}
        result={{ answerCorrect: true, reasonCorrect: false }}
        method={q.reasons.find((v) => v.includes("tidak dipilih"))!}
        value={String(expected)}
      />,
    );
    const chosen = container.querySelector(".part-attempt")!;
    const model = container.querySelector(".repair-art")!;
    for (const art of [chosen, model]) {
      expect(art.querySelectorAll("[data-painted]")).toHaveLength(4);
      expect(art.querySelectorAll("[data-painted=true]")).toHaveLength(a);
    }
    expect(chosen.querySelectorAll("[data-counted=true][data-painted=false]")).toHaveLength(4 - a);
    expect(chosen.querySelector("text")).toHaveTextContent(String(100 - expected));
    expect(model.querySelectorAll("[data-counted=true][data-painted=true]")).toHaveLength(a);
    expect(model.querySelector("text")).toHaveTextContent(String(expected));
  });

  it("does not guess how to round a long or invalid input", () => {
    for (const value of ["99999999999999999", "0,34567", "-", "10e3", "2,000"])
      expect(gapEquation(value, 2, { topic: "desimal", values: [] })).toBeNull();
  });
  it.each(["add-to", "take-away"] as const)("retries only the missed field on a story with %s", (event) => {
    const q = generateStoryProblem({ seed: 7, scaffold: "objects-visible" });
    const original = createInitialStoryProblemState();
    expect(reduceStoryProblemState(q, original, { type: "retry-part" })).toBe(original);
    let state = reduceStoryProblemState(q, original, {
      type: "select-event",
      value: event,
      input: "pointer",
    });
    state = reduceStoryProblemState(q, state, {
      type: "select-result",
      value: event === "add-to" ? 0 : q.total,
      input: "pointer",
    });
    state = reduceStoryProblemState(q, state, { type: "submit" });
    const retry = reduceStoryProblemState(q, state, { type: "retry-part" });
    expect(retry.attempts).toBe(1);
    expect(retry.observations).toEqual(state.observations);
    expect(retry.complete).toBe(false);
    expect(retry.selectedEvent).toBe(event === "add-to" ? event : undefined);
    expect(retry.selectedResult).toBe(event === "add-to" ? undefined : q.total);
    const fixed = reduceStoryProblemState(
      q,
      retry,
      event === "add-to"
        ? { type: "select-result", value: q.total, input: "pointer" }
        : { type: "select-event", value: "add-to", input: "pointer" },
    );
    expect(reduceStoryProblemState(q, fixed, { type: "submit" })).toMatchObject({
      complete: true,
      attempts: 2,
    });
  });
});
