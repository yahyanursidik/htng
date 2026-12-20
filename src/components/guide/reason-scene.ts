import type { Question } from "../../learning/curriculum/engine";
import type { Challenge } from "../../learning/cpa/engine";
import type { ThemeId } from "../../learning/visual-examples/engine";

// The drawing receives the quantities and objects, never the selected or correct index.
export interface ReasonScene {
  topic: string;
  story?: boolean;
  // Vertical offsets in the shared writing surface, with no intermediate question.
  unprompted?: { facts: number; change: number; height?: number; numberRow?: boolean };
  values: number[];
  basePrice?: number;
  // Available only in feedback after the learner supplied the correct number.
  confirmedNumber?: number;
  object?: "apel" | ThemeId;
}

export function lessonScene(q: Question, theme?: ThemeId): ReasonScene {
  const { lessonId: topic, model } = q;
  const [a = 0, b = 0] = model.values;
  let values = model.values;
  if (topic === "pembagian" || topic === "faktor") values = [a, a / q.expected];
  if (topic === "urutan-operasi") values = [model.firstAddend!, b - model.firstAddend!, a];
  const object =
    theme ??
    (["menghitung", "menjumlah", "mengurangi", "membandingkan"].includes(topic) ? "apel" : undefined);
  return { topic, values, object, basePrice: model.basePrice };
}

export function gameScene({ gameId: topic, initial, target, columns }: Challenge): ReasonScene {
  const [a = 0, b = 0] = target;
  const colored = target.reduce((sum, v) => sum + v, 0);
  switch (topic) {
    case "ambil":
      return { topic, values: [a + b, b] };
    case "ukur":
      return { topic, values: [columns] };
    case "kelompok":
      return { topic, values: [target.length, a] };
    case "bagi":
      return { topic, values: [initial[0]!, target.length - 1] };
    case "bagian":
    case "desimal":
      return { topic, values: [colored, columns] };
    case "senilai":
      return { topic, values: [colored / 2, 4] };
    case "ubin":
      return { topic, values: [columns, target.length / columns] };
    case "lapisan":
      return { topic, values: [columns, 2, a] };
    case "ratakan":
      return { topic, values: initial };
    case "rasio":
      return { topic, values: [1, 2, a] };
    case "lintasi-nol":
      return { topic, values: [initial[0]!, a] };
    default:
      return { topic, values: target };
  }
}
