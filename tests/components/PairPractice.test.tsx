import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { soloTask } from "../../src/learning/independent-practice";
import { lessonScene, type ReasonScene } from "../../src/components/guide/reason-scene";
import { pairedModels, modelLabel, PairModel } from "../../src/components/guide/PairModels";
import { PairPicture } from "../../src/components/guide/PairPicture";
import { SolvedPicture } from "../../src/components/guide/SuccessReview";

// Evaluate each of the pictures separately from where it was placed. This
// catches distractors that look different but also solve the same problem.
function fromModel({ topic, values, basePrice }: ReasonScene) {
  const [a = 0, b = 0, c = 0] = values;
  switch (topic) {
    case "menghitung":
    case "panjang":
    case "bangun":
    case "pecahan":
      return a;
    case "menjumlah":
    case "tambah-puluhan":
      return a + b;
    case "mengurangi":
    case "kurang-puluhan":
      return a - b;
    case "membandingkan":
    case "diagram":
    case "waktu":
      return b - a;
    case "nilai-tempat":
      return 10 * a + b;
    case "perkalian":
    case "luas":
      return a * b;
    case "pembagian":
    case "faktor":
      return a / b;
    case "keliling":
      return (a + b) * 2;
    case "pecahan-senilai":
      return (a * 8) / b;
    case "sudut":
      return (a * b) / c;
    case "satuan":
      return a * 100;
    case "desimal":
      return a / 10;
    case "tambah-pecahan":
      return a + c;
    case "volume":
      return a * b * c;
    case "persen":
      return (a * 100) / b;
    case "rata-rata":
      return (a + b + c) / 3;
    case "perbandingan":
      return (b * c) / a;
    case "diskon":
      return (basePrice! * 3) / 4;
    case "bilangan-negatif":
      return b;
    case "urutan-operasi":
      return (a + b) * c;
    case "median":
      return [...values].sort((x, y) => x - y)[2]!;
    default:
      throw Error(topic);
  }
}
function round(id: string, seed: number) {
  const start = generateQuestion(id, seed);
  const solo = soloTask(start);
  const pair = soloTask(start, solo, true);
  const q = pair.question;
  const scene = lessonScene(q);
  const models = pairedModels(scene, q.correctReason, q.seed);
  return { start, solo, pair, q, scene, models };
}

describe("applying a concept to a different picture", () => {
  it.each(lessons.map((l) => l.id))("one unambiguous pair and a fresh answer in %s", (id) => {
    const failures: number[] = [];
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const { start, solo, pair, q, models } = round(id, seed);
      const follow = soloTask(start, pair, true);
      const same = models.filter((m) => fromModel(m) === q.expected);
      if (
        !pair.pair ||
        q.lessonId !== id ||
        q.expected === solo.question.expected ||
        q.expected === follow.question.expected ||
        models.length !== 3 ||
        new Set(models.map(modelLabel)).size !== 3 ||
        same.length !== 1 ||
        models[q.correctReason] !== same[0] ||
        new Set(pair.choices).size !== 3 ||
        !pair.choices.includes(q.expected) ||
        (id === "bilangan-negatif" && pair.choices.some((n) => n < -4 || n > 4)) ||
        (id === "bangun" && q.expected !== 5)
      )
        failures.push(seed);
    }
    expect(failures).toEqual([]);
  });

  it("renders distinct scenes with no coach, tick, solution or preselection", () => {
    for (const { id } of lessons) {
      for (const seed of [0, 1, 7, 17, 61, 93, 2147483647]) {
        const { q, scene, models } = round(id, seed);
        const art = renderToString(<PairPicture scene={scene} seed={q.seed} interactive />);
        const modelsArt = models.map((card) => renderToString(<PairModel scene={card} />));
        expect(art, id).toContain("pair-stage");
        expect(art, id).not.toMatch(
          /data-match|step-coach|match-hand|aria-pressed="true"|pair-model|why-card/,
        );
        expect(new Set(modelsArt).size, id).toBe(3);
        expect([art, ...modelsArt].join(" "), id).not.toMatch(/NaN|undefined|Infinity/);
        expect(modelsArt.every((row) => row.includes("reason-drawing") && !row.includes("pair-stage"))).toBe(
          true,
        );
      }
    }
  });

  it("counts exactly as many individual people as the scene depicts", () => {
    for (const id of ["menghitung", "menjumlah", "mengurangi"]) {
      for (let seed = 0; seed < 24; seed++) {
        const { q, scene } = round(id, seed);
        const art = renderToString(<PairPicture scene={scene} seed={q.seed} interactive />);
        const people = (art.match(/\bdata-person\b/g) ?? []).length;
        const drawnLeaving = id === "mengurangi" ? scene.values[1]! : 0;
        expect(people - drawnLeaving, id).toBe(q.expected);
      }
    }
  });
  it("traces every edge of the new five-sided sign", () => {
    const { q, scene } = round("bangun", 17);
    const art = renderToString(
      <SolvedPicture scene={scene} step={5} method={q.reasons[q.correctReason]!} expected={q.expected} />,
    );
    expect(art.match(/class="trace-edge"/g)).toHaveLength(5);
  });
});
