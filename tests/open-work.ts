import { secondEvent } from "../src/learning/two-step-story";
import type { Question } from "../src/learning/curriculum/engine";
import { lessonScene } from "../src/components/guide/reason-scene";

// Sample work written from the quantities in the picture. Never use the
// expected answer as the expression.
export function workingFor(q: Question): string {
  const {
    topic,
    values,
    values: [a = 0, b = 0, c = 0],
    basePrice,
  } = lessonScene(q);
  switch (topic) {
    case "menghitung":
    case "bangun":
      return Array.from({ length: a }, (_, i) => i + 1).join(" ");
    case "menjumlah":
    case "tambah-puluhan":
      return b + " + " + a;
    case "mengurangi":
    case "kurang-puluhan":
      return a + " − " + b;
    case "diagram":
    case "waktu":
    case "membandingkan":
      return b + " − " + a;
    case "nilai-tempat":
      return a + " × 10 + " + b;
    case "panjang":
      return a + 2 + " − 2";
    case "perkalian":
      return Array(a).fill(b).join(" + ");
    case "luas":
      return a + " × " + b;
    case "pembagian":
    case "faktor":
      return a + " ÷ " + b;
    case "pecahan":
      return b + " − " + (b - a);
    case "pecahan-senilai":
      return a + " × 2";
    case "keliling":
      return [a, b, a, b].join(" + ");
    case "sudut":
      return b + " × 90°";
    case "satuan":
      return a + " × 100";
    case "desimal":
      return a + "/10";
    case "persen":
      return a + "/4 × 100";
    case "tambah-pecahan":
      return a + "/12 + " + c + "/12";
    case "volume":
      return [b, c, a].join(" × ");
    case "rata-rata":
      return "(" + values.join(" + ") + ") ÷ 3";
    case "diskon":
      return basePrice!.toLocaleString("id-ID") + " × 75%";
    case "perbandingan":
      return c + " ÷ " + a + " × " + b;
    case "bilangan-negatif":
      return a + " − " + (a - b);
    case "median":
      return [...values].sort((x, y) => x - y).join(" < ");
    case "urutan-operasi":
      return "(" + a + " + " + b + ") × " + c;
    default:
      throw new Error("Missing evidence " + topic);
  }
}

export function planFor(q: Question) {
  const { amount, kind } = secondEvent(q);
  const op = { in: "+", out: "-", copies: "×", split: "÷" }[kind];
  return workingFor(q) + "; " + q.expected + op + amount;
}
