import { getLesson, lessons } from "./curriculum/catalog";
import type { Question } from "./curriculum/engine";
import { soloTask, type SoloTask } from "./independent-practice";

// Each trio describes actions, not three possible results. The contrasting
// lesson can be from an earlier year, e.g. surface vs boundary.
const routes = {
  menghitung: ["menjumlah", "count", "vacant", "seats"],
  menjumlah: ["mengurangi", "join", "take", "start"],
  mengurangi: ["menjumlah", "take", "join", "start"],
  membandingkan: ["menjumlah", "gap", "join", "tall"],
  bangun: ["menghitung", "edges", "area", "post"],
  "nilai-tempat": ["tambah-puluhan", "place", "coins", "swap"],
  "tambah-puluhan": ["kurang-puluhan", "join", "take", "start"],
  "kurang-puluhan": ["tambah-puluhan", "take", "join", "start"],
  waktu: ["panjang", "elapsed", "end", "join"],
  panjang: ["waktu", "span", "end", "join"],
  perkalian: ["pembagian", "groups", "share", "oneRow"],
  pembagian: ["perkalian", "share", "groups", "take"],
  pecahan: ["diagram", "shaded", "plain", "whole"],
  keliling: ["perkalian", "border", "area", "twoSides"],
  diagram: ["pecahan", "gap", "join", "tall"],
  "pecahan-senilai": ["pecahan", "split", "shaded", "whole"],
  luas: ["keliling", "area", "border", "twoSides"],
  sudut: ["luas", "turn", "fullTurn", "remainingTurn"],
  faktor: ["perkalian", "share", "groups", "take"],
  satuan: ["panjang", "hundred", "ten", "divideHundred"],
  desimal: ["persen", "tenths", "hundredths", "units"],
  "tambah-pecahan": ["pecahan-senilai", "both", "shaded", "plain"],
  volume: ["luas", "layers", "area", "addThree"],
  persen: ["desimal", "percent", "plainPercent", "tenths"],
  "rata-rata": ["diagram", "level", "join", "tall"],
  perbandingan: ["urutan-operasi", "scale", "start", "join"],
  diskon: ["persen", "pay", "save", "raise"],
  "bilangan-negatif": ["kurang-puluhan", "down", "up", "zero"],
  "urutan-operasi": ["perbandingan", "bags", "oneBag", "addThree"],
  median: ["rata-rata", "middle", "level", "tall"],
} as const;
type Topic = keyof typeof routes;
export type Strategy = (typeof routes)[Topic][1 | 2 | 3];
export interface MixedTask extends SoloTask {
  methods: Strategy[];
  correct: number;
}
export interface MixedResult {
  methodAlone: boolean;
  independent: boolean;
}
export interface MixedPack {
  seed: number;
  tasks: MixedTask[];
}

function shuffle<T>(source: readonly T[], random: (n: number) => number) {
  const items = [...source];
  for (let i = items.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

// Avoid coincidences where a distractor gives the right answer, e.g.
// reading the empty half of a half-full battery or swapping identical digits.
function clearContrast(q: Question) {
  const [a = 0, b = 0, c = 0] = q.model.values;
  switch (q.lessonId) {
    case "menghitung":
      return a < 9;
    case "menjumlah":
      return a >= b;
    case "nilai-tempat":
      return a !== b;
    case "membandingkan":
    case "diagram":
      return b !== 2 * a;
    case "pecahan":
    case "persen":
      return a !== 2;
    case "tambah-pecahan":
      return a + c !== b / 2;
    case "sudut":
      return b !== 2;
    case "pembagian":
    case "faktor":
      return a - a / q.expected !== q.expected;
    case "keliling":
    case "luas":
      return a * b !== 2 * (a + b) && a * b !== a + b;
    case "perbandingan":
      return a !== b && q.expected !== b + c;
    case "tambah-puluhan":
      return a > b;
    default:
      return true;
  }
}

export interface QuestionSet {
  seed: number;
  tasks: Pick<SoloTask, "question">[];
}

// Carry the three concepts across, never their answer cards. A new seed
// changes both the order and the expected result for every returning topic.
export function openSet(source: Question, previous: QuestionSet): QuestionSet {
  const { seed, tasks } = mixedPack(source, previous);
  return { seed, tasks: tasks.map(({ question }) => ({ question })) };
}

export function mixedPack(source: Question, previous?: QuestionSet, results: MixedResult[] = []): MixedPack {
  let state = ((previous?.seed ?? source.seed) + 0x9e3779b9) >>> 0;
  const seed = state;
  const random = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
  const id = source.lessonId;
  const grade = getLesson(id).grade;
  const again =
    previous?.tasks.filter((_, i) => !results[i]?.independent).map((t) => t.question.lessonId) ?? [];
  const partner = routes[id as Topic][0];
  const pool = lessons.filter((l) => l.grade === grade).map((l) => l.id);
  const nextContrast = routes[partner][0];
  // Avoid repeating the same decision under two names, e.g. finding
  // the size of a row and sharing among children both call for division.
  const ids: string[] = [];
  const strategies = new Set<Strategy>();
  for (const candidate of [...again, id, partner, nextContrast, ...shuffle(pool, random)]) {
    const action = routes[candidate as Topic][1];
    if (strategies.has(action)) continue;
    ids.push(candidate);
    strategies.add(action);
    if (ids.length === 3) break;
  }
  const order = shuffle(ids, random);
  if (previous && order.every((topic, i) => topic === previous.tasks[i]!.question.lessonId))
    order.push(order.shift()!);

  const tasks: MixedTask[] = [];
  for (const topic of order) {
    const old = previous?.tasks.find((t) => t.question.lessonId === topic);
    const avoid = old?.question.expected ?? source.expected;
    const last = tasks.at(-1)?.question.expected ?? source.expected;
    const start = random(2147483648);
    let best: SoloTask | undefined;
    let score = -1;
    for (let i = 0; i < 64; i++) {
      // The sign may be a triangle or rectangle here. The paired exercise
      // already introduced the pentagon.
      const next = soloTask(
        { lessonId: topic, seed: (start + i) % 2147483648, expected: avoid },
        undefined,
        topic !== "bangun",
      );
      const rank = Number(next.question.expected !== last) + 2 * Number(clearContrast(next.question));
      if (rank > score) {
        best = next;
        score = rank;
      }
      if (rank === 3) break;
    }
    const [, answer, ...others] = routes[topic as Topic];
    const methods = shuffle<Strategy>([answer, ...others], random);
    if (tasks.length === 2 && tasks.every((t) => t.correct === methods.indexOf(answer)))
      methods.push(methods.shift()!);
    tasks.push({ ...best!, methods, correct: methods.indexOf(answer) });
  }
  return { seed, tasks };
}
