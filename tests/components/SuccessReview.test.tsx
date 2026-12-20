import { describe, expect, it } from "vitest";
import { render } from "@testing-library/preact";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { examples, exercise } from "../../src/learning/visual-examples/engine";
import { gameScene, lessonScene, type ReasonScene } from "../../src/components/guide/reason-scene";
import { placeSteps, successPlan } from "../../src/components/guide/success-plan";
import SuccessReview from "../../src/components/guide/SuccessReview";
import { VisualReview } from "../../src/components/guide/VisualCoach";

function checkPlan(scene: ReasonScene, expected: number) {
  const { steps, equation } = successPlan(scene, expected);
  const last = String(equation(steps)[1])
    .split(/[ /%°]/)[0]!
    .replaceAll(".", "")
    .replace(",", ".");
  expect(Number(last), scene.topic).toBe(expected);
  const frames = Array.from({ length: steps + 1 }, (_, i) => equation(i).join(" "));
  expect(frames.join(" ")).not.toMatch(/[?…]|NaN|undefined|Infinity/);
  expect(new Set(frames).size, scene.topic).toBeGreaterThan(1);
}

describe("illustrated feedback after both choices are correct", () => {
  it("reaches the generated answer across grades, objects and game variants", () => {
    for (let seed = 0; seed < 30; seed++) {
      for (const { id } of lessons) {
        const q = generateQuestion(id, seed);
        checkPlan(lessonScene(q), q.expected);
      }
      for (const { id } of games) {
        const q = generateChallenge(id, seed);
        checkPlan(gameScene(q), q.expected);
      }
      for (const entry of examples) {
        const q = exercise(entry, seed).question;
        checkPlan(lessonScene(q, entry.theme), q.expected);
      }
    }
  });

  it("unbundles one ten without changing its value, then removes only the units still owed", () => {
    const scene = { topic: "kurang-puluhan", values: [52, 18] };
    expect(placeSteps(scene)).toEqual([
      [5, 2],
      [4, 2],
      [3, 12],
      [3, 4],
    ]);
    const { equation } = successPlan(scene, 34);
    expect(equation(1)).toEqual(["52 − 10 =", 42]);
    expect(equation(2)).toEqual(["30 + 12 =", 42]);
    expect(equation(3)).toEqual(["42 − 8 =", 34]);
    expect(equation(4)).toEqual(["52 − 18 =", 34]);
  });

  it("bundles the actual units and preserves the count of tens", () => {
    const scene = { topic: "tambah-puluhan", values: [35, 17] };
    expect(placeSteps(scene)).toEqual([
      [3, 5],
      [3, 12],
      [4, 2],
      [5, 2],
    ]);
    const { container } = render(<SuccessReview scene={scene} method="Gabungkan" expected={52} />);
    expect(container.querySelectorAll("[data-rod]")).toHaveLength(5);
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(2);
    expect(container.querySelector(".why-math")?.textContent).toContain("35 + 17 =52");
  });

  it("visibly distinguishes four edges from twelve cells", () => {
    const values = [4, 3];
    const { container, rerender } = render(
      <SuccessReview scene={{ topic: "keliling", values }} method="Keliling" expected={14} />,
    );
    expect(container.querySelectorAll("[data-effect=trace]")).toHaveLength(4);
    expect(container.querySelectorAll(".why-picture text")).toHaveLength(4);
    rerender(<SuccessReview scene={{ topic: "luas", values }} method="Luas" expected={12} />);
    expect(container.querySelectorAll(".why-picture text")).toHaveLength(12);
    expect(container.querySelector(".why-math strong")?.textContent).toBe("12 cm²");
  });

  it("deals equal shares by round using all the original objects", () => {
    const scene: ReasonScene = { topic: "pembagian", values: [20, 5], object: "mangga" };
    const { container } = render(<SuccessReview scene={scene} method="Bagi rata" expected={4} />);
    expect(container.querySelectorAll("[data-share='4']")).toHaveLength(5);
    for (let round = 1; round <= 4; round++)
      expect(container.querySelectorAll(`[data-beat='${round}'] [data-object=mangga]`)).toHaveLength(5);
  });

  it("keeps an incorrect reason in the repair flow", () => {
    const q = generateQuestion("desimal", 17);
    const view = (reasonCorrect: boolean) => (
      <VisualReview
        task={q}
        scene={lessonScene(q)}
        value="0,8"
        method={q.reasons[reasonCorrect ? q.correctReason : 0]!}
        result={{ answerCorrect: true, reasonCorrect }}
      />
    );
    const { container, rerender } = render(view(false));
    expect(container.querySelector(".why-card")).toBeNull();
    rerender(view(true));
    expect(container.querySelector(".repair-play")).toBeNull();
    expect(container.querySelectorAll("[data-part]")).toHaveLength(8);
    expect(container.querySelector(".why-math strong")?.textContent).toBe("0,8");
  });
});
