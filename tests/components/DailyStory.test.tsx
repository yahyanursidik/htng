import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { StoryPicture } from "../../src/components/guide/StoryPicture";
import { lessonScene } from "../../src/components/guide/reason-scene";
import { exampleStrokes, markedEvidence } from "../../src/components/guide/marked-work";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion, type Question } from "../../src/learning/curriculum/engine";
import { openSet, mixedPack } from "../../src/learning/mixed-practice";
import { practiceExample, writtenEvidence, openAnswer } from "../../src/learning/open-practice";
import { dailyStory, dailyResult, withoutUnit } from "../../src/learning/daily-story";
import { workingFor } from "../open-work";

function storyRound(id: string, seed: number) {
  const source = generateQuestion(id, seed);
  const practice = openSet(source, mixedPack(source));
  const story = openSet(source, practice);
  const find = (tasks: { question: Question }[]) => tasks.find((t) => t.question.lessonId === id)!.question;
  return { q: find(story.tasks), previous: find(practice.tasks), again: find(openSet(source, story).tasks) };
}

describe("daily stories", () => {
  it.each(lessons.map((l) => l.id))("can be solved from the pictures in %s", (id) => {
    const failures: string[] = [];
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const { q, previous, again } = storyRound(id, seed);
      const example = practiceExample(q);
      if ([previous, again, example].some((other) => other.expected === q.expected))
        failures.push("repeat " + seed);
      for (const current of [q, example]) {
        const scene = { ...lessonScene(current), story: true };
        const info = dailyStory(current);
        const marks = exampleStrokes(scene, current.seed);
        if (
          !marks.length ||
          !markedEvidence(scene, current.seed, marks) ||
          markedEvidence(scene, current.seed, marks.slice(1)) ||
          markedEvidence(scene, current.seed, [...marks, ...marks])
        )
          failures.push("ink " + seed);
        if (
          !writtenEvidence(current, workingFor(current)) ||
          writtenEvidence(current, String(current.expected))
        )
          failures.push("calculation " + seed);
        if (openAnswer(id, withoutUnit(dailyResult(current), info)) !== current.expected)
          failures.push("answer " + seed);
        if (
          !info.ask.endsWith("?") ||
          info.then === info.first ||
          /NaN|undefined|Infinity/.test(JSON.stringify(info))
        )
          failures.push("copy " + seed);
      }
      if (seed < 5) {
        for (const frame of [0, 1, 2] as const) {
          const html = renderToString(<StoryPicture q={q} frame={frame} />);
          expect(html).not.toMatch(
            /NaN|undefined|Infinity|<input|<button|<select|<audio|data-correct|role="radio"/,
          );
          expect(html).toContain("viewBox=");
          expect(html).toContain([dailyStory(q).first, dailyStory(q).then, dailyStory(q).ask][frame]!);
        }
      }
    }
    expect(failures.slice(0, 4)).toEqual([]);
  });
  it("keeps book, pencil and cake illustrations faithful to their quantities", () => {
    for (const id of [
      "nilai-tempat",
      "tambah-puluhan",
      "kurang-puluhan",
      "pecahan-senilai",
      "tambah-pecahan",
      "pembagian",
      "faktor",
      "menghitung",
      "menjumlah",
      "mengurangi",
    ]) {
      for (let seed = 0; seed < 12; seed++) {
        const { q } = storyRound(id, seed);
        const [a = 0, b = 0, c = 0] = lessonScene(q).values;
        const html = renderToString(<StoryPicture q={q} />);
        const board = html.slice(html.indexOf('class="pair-stage"'));
        const amount = (key: string) => board.split(key).length - 1;
        const count = (tag: string) => amount('data-thing="' + tag + '"');
        if (id === "nilai-tempat") expect(count("pencil")).toBe(a * 10 + b);
        if (id.endsWith("-puluhan")) {
          expect(amount('data-book="shelf"')).toBe(a);
          expect(amount('data-book="cart"')).toBe(b);
        }
        if (id === "pecahan-senilai") {
          const intro = renderToString(<StoryPicture q={q} frame={0} />);
          expect(intro.split('data-quarter="covered"').length - 1).toBe(a);
          expect(intro.split("data-quarter=").length - 1).toBe(4);
          expect(amount('data-topping="first"')).toBe(2 * a);
          expect(amount("data-topping=")).toBe(8);
        }
        if (id === "tambah-pecahan") {
          expect(amount('data-topping="first"')).toBe(a);
          expect(amount('data-topping="second"')).toBe(c);
          expect(amount("data-topping=")).toBe(b);
        }
        if (id === "pembagian" || id === "faktor") {
          expect(count(id === "pembagian" ? "orange" : "button")).toBe(a);
          expect(amount("data-recipient")).toBe(b);
        }
        if (id === "menghitung") expect(count("duck")).toBe(a);
        if (id === "menjumlah") expect(count("fish")).toBe(a + b);
        if (id === "mengurangi") expect(count("bird")).toBe(a);
      }
    }
  });
});
