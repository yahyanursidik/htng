import { generateQuestion, type Question } from "./curriculum/engine";
import { numberOptions } from "./number-options";
import type { ThemeId } from "./visual-examples/engine";

// Only the concept and quantities of the last exercise cross into this activity.
// Neither its help, selected controls nor its mastery record is carried over.
export interface PracticeSource {
  lessonId: string;
  expected: number;
  seed?: number;
  correctReason?: number;
  theme?: ThemeId | "apel";
  representation?: "frame" | "jump" | "story" | "columns";
  family?: number;
  avoid?: number;
}
export interface SoloTask {
  pair?: boolean;
  question: Question;
  choices: number[];
  theme?: ThemeId;
  representation?: PracticeSource["representation"];
}

const wrap = (n: number) => n % 2147483648;

// The first five questions keep their original evidence format. Increasing seeds
// also keep the server's per-question first-attempt checks intact.
export function nextSeed(seed: number, expected: number, generate: (seed: number) => { expected: number }) {
  for (let i = 1; i <= 128; i++) {
    const candidate = wrap(seed + i);
    if (generate(candidate).expected !== expected) return candidate;
  }
  throw new Error("Variasi bilangan tidak tersedia.");
}

export function lessonSeeds(id: string, first: number) {
  const generate = (seed: number) => generateQuestion(id, seed);
  const seeds = [first];
  for (let i = 1; i < 5; i++) {
    const previous = seeds[i - 1]!;
    seeds.push(nextSeed(previous, generate(previous).expected, generate));
  }
  return seeds;
}

function sameFamily(q: Question, b: number) {
  const [first, second] = q.model.values;
  return (q.lessonId === "pembagian" ? first! / q.expected : second) === b;
}

const concrete = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "membandingkan",
  "nilai-tempat",
  "perkalian",
  "pembagian",
  "rata-rata",
]);
const objects: ThemeId[] = ["stroberi", "mobil", "mangga", "motor", "semangka"];

// Use the curriculum's actual questions and reasons. Select a different result
// first, then favour the same table and a number unseen on the next lesson page.
export function soloTask(source: PracticeSource, previous?: SoloTask, pair = false): SoloTask {
  const { lessonId, representation, family } = source;
  const last = previous?.question;
  const start = wrap((last?.seed ?? source.seed ?? 0) + 43);
  const prior = last?.expected ?? source.expected;
  const omit = last ? source.expected : source.avoid;
  let best: Question | undefined,
    score = -1;
  for (let i = 0; i < 128; i++) {
    const candidate = generateQuestion(lessonId, wrap(start + i));
    if (candidate.expected === prior) continue;
    const rank =
      Number(candidate.expected !== omit) + 2 * Number(family === undefined || sameFamily(candidate, family));
    if (rank > score) {
      best = candidate;
      score = rank;
    }
    if (score === 3) break;
  }
  if (!best) throw new Error("Latihan serupa belum tersedia.");
  const question = best;
  // A new sign lets the child count the edges of a third shape.
  if (pair && lessonId === "bangun" && prior !== 5) {
    question.expected = 5;
    question.model.values = [5];
    question.model.summary = "Papan dengan lima sisi lurus.";
    question.explanation = "Lima garis lurus membentuk tepi papan.";
  }
  // In the original data set the median is always listed first. Move it
  // away from that position and offer distractors that occur in the data.
  if (lessonId === "median") {
    const values = question.model.values;
    const offset = [1, 2, 4][question.seed % 3]!;
    question.model.values = values.slice(offset).concat(values.slice(0, offset));
    question.model.summary = question.model.values.join(", ");
  }
  if (lessonId === "rata-rata") {
    // The guided example already has one level pile. Here two piles need
    // an object each, and none of the starting piles show the mean.
    const n = question.expected;
    const values = [n - 1, n - 1, n - 1];
    values[question.seed % 3] = n + 2;
    question.model.values = values;
    question.model.summary = `Tiga kelompok berisi ${values.join(", ")} benda.`;
    question.explanation = `(${values.join(" + ")}) ÷ 3 = ${n}.`;
  }
  const priorReason = last?.correctReason ?? source.correctReason;
  // For some concepts different quantities still generate the very same
  // ordering. This display order is local and never sent as a curriculum index.
  if (question.correctReason === priorReason) {
    question.reasons.push(question.reasons.shift()!);
    question.correctReason = (question.correctReason + question.reasons.length - 1) % question.reasons.length;
  }
  const choices = numberOptions(question.expected, lessonId, question.seed);
  if (pair && lessonId === "bilangan-negatif") {
    // The lift only visits floors shown on its panel.
    const spill = Math.max(0, -4 - Math.min(...choices));
    for (let i = 0; i < choices.length; i++) choices[i] = choices[i]! + spill;
  }
  if (lessonId === "median") {
    const distractors = [question.expected - 2, question.expected + 1];
    choices.forEach((n, i) => {
      if (n !== question.expected) choices[i] = distractors.pop()!;
    });
  }
  const before =
    previous?.choices ??
    (source.seed !== undefined ? numberOptions(source.expected, lessonId, source.seed) : []);
  if (choices.indexOf(question.expected) === before.indexOf(prior)) choices.push(choices.shift()!);
  const current = previous?.theme ?? source.theme;
  const themes = objects.filter((item) => item !== current);
  const theme = concrete.has(lessonId) ? themes[question.seed % themes.length] : undefined;
  return { question, choices, theme, representation, pair };
}
