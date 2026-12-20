import { describe, it, expect } from "vitest";
import { renderToString } from "preact-render-to-string";
import { lessons, getLesson } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { soloTask } from "../../src/learning/independent-practice";
import { mixedPack, type MixedTask } from "../../src/learning/mixed-practice";
import MixedStrategy, { names } from "../../src/components/guide/MixedStrategy";
import { PairPicture } from "../../src/components/guide/PairPicture";
import { lessonScene } from "../../src/components/guide/reason-scene";

const answerByTopic: Record<string, string> = {
  menghitung: "count",
  menjumlah: "join",
  mengurangi: "take",
  membandingkan: "gap",
  bangun: "edges",
  "nilai-tempat": "place",
  "tambah-puluhan": "join",
  "kurang-puluhan": "take",
  waktu: "elapsed",
  panjang: "span",
  perkalian: "groups",
  pembagian: "share",
  pecahan: "shaded",
  keliling: "border",
  diagram: "gap",
  "pecahan-senilai": "split",
  luas: "area",
  sudut: "turn",
  faktor: "share",
  satuan: "hundred",
  desimal: "tenths",
  "tambah-pecahan": "both",
  volume: "layers",
  persen: "percent",
  "rata-rata": "level",
  perbandingan: "scale",
  diskon: "pay",
  "bilangan-negatif": "down",
  "urutan-operasi": "bags",
  median: "middle",
};
function ambiguous({ question: q }: MixedTask) {
  const [a = 0, b = 0, c = 0] = lessonScene(q).values;
  switch (q.lessonId) {
    case "menghitung":
      return a === 9;
    case "nilai-tempat":
      return q.expected === b * 10 + a;
    case "pembagian":
    case "faktor":
      return q.expected === a - b;
    case "keliling":
      return q.expected === a * b;
    case "luas":
      return [2 * (a + b), a + b].includes(q.expected);
    case "sudut":
      return q.expected === 360 - q.expected;
    case "pecahan":
    case "persen":
      return a === b - a;
    case "tambah-pecahan":
      return b - a - c === q.expected;
    case "perbandingan":
      return q.expected === b + c;
    case "median":
      return q.model.values.reduce((x, y) => x + y, 0) / 5 === q.expected;
    default:
      return false;
  }
}
const topic = (t: MixedTask) => t.question.lessonId;
const seeds = [...Array.from({ length: 100 }, (_, i) => i), 2147483647];

describe("selecting strategies in a mixed set", () => {
  it.each(lessons.map((l) => l.id))("changes context and offers one suitable method for %s", (id) => {
    const wrong: string[] = [];
    const slots = new Set<number>();
    for (const seed of seeds) {
      const start = generateQuestion(id, seed);
      const pair = soloTask(start, soloTask(start), true).question;
      const pack = mixedPack(pair);
      const { tasks } = pack;
      const origin = tasks.find((t) => topic(t) === id)!;
      slots.add(origin.correct);
      if (
        tasks.length !== 3 ||
        new Set(tasks.map(topic)).size !== 3 ||
        new Set(tasks.map((t) => t.methods[t.correct])).size !== 3 ||
        origin.question.expected === pair.expected ||
        tasks.some(
          (t) =>
            getLesson(topic(t)).grade > getLesson(id).grade ||
            new Set(t.methods).size !== 3 ||
            t.methods[t.correct] !== answerByTopic[topic(t)] ||
            new Set(t.choices).size !== 3 ||
            !t.choices.includes(t.question.expected) ||
            ambiguous(t),
        )
      )
        wrong.push("first " + seed);
      const again = mixedPack(
        pair,
        pack,
        tasks.map((_, i) => ({ methodAlone: i !== 1, independent: i !== 1 })),
      ).tasks;
      if (
        !again.some((t) => topic(t) === topic(tasks[1]!)) ||
        again.every((t, i) => topic(t) === topic(tasks[i]!)) ||
        again.some(
          (t) =>
            t.question.expected === tasks.find((p) => topic(p) === topic(t))?.question.expected ||
            ambiguous(t),
        )
      )
        wrong.push("repeat " + seed);
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(slots.size).toBe(3);
  });

  it("has a distinct, illustrated and labelled action for every choice", () => {
    const used = new Set<string>();
    for (const { id } of lessons) {
      const t = mixedPack(generateQuestion(id, 17)).tasks.find((t) => topic(t) === id)!;
      const pictures = t.methods.map((kind) => {
        used.add(kind);
        const html = renderToString(<MixedStrategy scene={lessonScene(t.question)} kind={kind} />);
        expect(html).toContain(names[kind]);
        expect(html).not.toMatch(/NaN|undefined|Infinity/);
        return html.split("</svg>")[0];
      });
      expect(new Set(pictures).size).toBe(3);
      const question = renderToString(
        <PairPicture mixed scene={lessonScene(t.question)} seed={t.question.seed} />,
      );
      expect(question).not.toMatch(/Bagi rata|Urutkan|NaN|undefined|Infinity|data-coach-match/);
    }
    expect(used.size).toBe(Object.keys(names).length);
  });
  it("pairs operations with their contrasts and keeps all missed topics in a new pack", () => {
    for (const [id, partner] of [
      ["menghitung", "mengurangi"],
      ["menjumlah", "mengurangi"],
      ["tambah-puluhan", "kurang-puluhan"],
      ["perkalian", "pembagian"],
      ["luas", "keliling"],
      ["desimal", "persen"],
      ["median", "rata-rata"],
    ] as const) {
      const source = generateQuestion(id, 17);
      const pack = mixedPack(source);
      expect(pack.tasks.map(topic)).toContain(partner);
      const again = mixedPack(
        source,
        pack,
        pack.tasks.map(() => ({ independent: false, methodAlone: false })),
      );
      expect(again.tasks.map(topic).sort()).toEqual(pack.tasks.map(topic).sort());
      expect(again.tasks.map(topic)).not.toEqual(pack.tasks.map(topic));
    }
  });
});
