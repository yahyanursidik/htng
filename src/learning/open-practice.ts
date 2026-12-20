import { parseAnswer, type Question } from "./curriculum/engine";
import { soloTask } from "./independent-practice";

export function practiceExample(q: Question) {
  return soloTask({ lessonId: q.lessonId, seed: q.seed, expected: q.expected }, undefined, true).question;
}

export function denominatorFor(id: string) {
  switch (id) {
    case "pecahan":
      return 4;
    case "pecahan-senilai":
      return 8;
    case "tambah-pecahan":
      return 12;
    default:
      return 0;
  }
}

// An open response has no answer bank, no implicit zero, and no tolerance
// for partial numeric strings. Accept Indonesian decimal and rupiah notation.
export function openAnswer(id: string, raw: string): number | null {
  if (raw.length > 32) return null;
  let text = raw.trim().replaceAll("−", "-");
  const d = denominatorFor(id);
  if (d && text.includes("/")) {
    const parts = /^(\d+)\s*\/\s*(\d+)$/.exec(text);
    if (!parts || Number(parts[2]) !== d) return null;
    text = parts[1]!;
  }
  if (id === "diskon") {
    text = text.replace(/^rp\.?\s*/i, "");
    if (/^\d{1,3}(?:\.\d{3})+(?:,00)?$/.test(text)) text = text.replaceAll(".", "");
  }
  if (id === "persen") text = text.replace(/\s*%$/, "");
  if (id === "sudut") text = text.replace(/\s*°$/, "");
  const unit = (
    { waktu: "jam", panjang: "cm", satuan: "cm", keliling: "cm", luas: "cm²", volume: "cm³" } as Record<
      string,
      string
    >
  )[id];
  if (unit && text.toLowerCase().endsWith(unit)) text = text.slice(0, -unit.length).trim();
  if (id === "desimal") text = text.replace(/^([.,])/, "0$1");
  if (!/^-?\d{1,6}(?:[.,]\d{1,3})?$/.test(text)) return null;
  return parseAnswer(text);
}

export const dotTopics = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "membandingkan",
  "bangun",
  "waktu",
  "panjang",
  "perkalian",
  "pembagian",
  "pecahan",
  "keliling",
  "diagram",
  "luas",
  "faktor",
  "pecahan-senilai",
  "tambah-pecahan",
  "rata-rata",
  "perbandingan",
]);

// An expression is evidence only if the operands and their relationship match
// this story. A bare answer or an unrelated sum with the same result is not.
// Unrecognised work is left for comparison, never labelled a misconception.
export function writtenEvidence(q: Question, raw: string): boolean {
  if (!raw.trim() || raw.length > 96) return false;
  const { lessonId: id, expected: n, model } = q;
  const [a = 0, b = 0, c = 0] = model.values;
  const typed = raw
    .trim()
    .replaceAll("−", "-")
    .replace(/[xX×]/g, "*")
    .replace(/[÷:]/g, "/")
    .replaceAll("°", "");
  const list = typed.split(/[\s,;<→]+/).filter(Boolean);
  const sequence = (values: number[]) =>
    list.length === values.length && list.every((part, i) => part === String(values[i]));
  if (id === "median") {
    const ordered = [...model.values].sort((x, y) => x - y);
    return sequence(ordered) || (!typed.includes("<") && sequence(ordered.reverse()));
  }
  if ((id === "menghitung" || id === "bangun") && sequence(Array.from({ length: n }, (_, i) => i + 1)))
    return true;
  let math = typed.replace(/\s+/g, "").replaceAll(",", ".");
  if (id === "diskon") math = math.replace(/rp/gi, "").replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1");
  if (!/^[0-9+*/().%=-]+$/.test(math)) return false;
  const [left = "", result, ...more] = math.split("=");
  if (more.length || (result !== undefined && result !== "" && openAnswer(id, result) !== n)) return false;
  const is = (...forms: string[]) => forms.includes(left);
  const same = (symbol: string, ...values: number[]) =>
    left.split(symbol).sort().join("|") === values.map(String).sort().join("|");
  const repeat = (count: number, amount: number) => count > 1 && left === Array(count).fill(amount).join("+");
  const array = (x: number, y: number) => same("*", x, y) || repeat(x, y) || repeat(y, x);
  switch (id) {
    case "menghitung":
    case "bangun":
      return repeat(a, 1);
    case "menjumlah":
    case "tambah-puluhan":
      return (
        same("+", a, b) || (id === "tambah-puluhan" && same("+", a - (a % 10), a % 10, b - (b % 10), b % 10))
      );
    case "mengurangi":
    case "kurang-puluhan":
      return is(`${a}-${b}`, `${a}-${b - (b % 10)}-${b % 10}`);
    case "membandingkan":
    case "diagram":
    case "waktu":
      return is(`${b}-${a}`);
    case "nilai-tempat":
      return is(
        `${a * 10}+${b}`,
        `${b}+${a * 10}`,
        `${a}*10+${b}`,
        `10*${a}+${b}`,
        `${b}+${a}*10`,
        Array(a).fill(10).concat([b]).join("+"),
      );
    case "panjang":
      return is(`${a + 2}-2`) || repeat(a, 1);
    case "perkalian":
    case "luas":
      return array(a, b);
    case "pembagian":
    case "faktor":
      return is(`${a}/${a / n}`);
    case "pecahan":
      return is(`${b}-${b - a}`) || (a > 1 && left === Array(a).fill(`1/${b}`).join("+"));
    case "pecahan-senilai":
      return array(a, 2) || is(`${a}/4*8`, `8*${a}/4`, `${a}*8/4`);
    case "keliling":
      return (
        same("+", a, b, a, b) ||
        is(`2*(${a}+${b})`, `2*(${b}+${a})`, `(${a}+${b})*2`, `(${b}+${a})*2`, `2*${a}+2*${b}`)
      );
    case "sudut":
      return array(90, b) || is(`360/4*${b}`, `${b}/4*360`);
    case "satuan":
      return array(a, 100);
    case "tambah-pecahan":
      return same("+", a, c) || is(`${a}/12+${c}/12`, `${c}/12+${a}/12`, `(${a}+${c})/12`);
    case "desimal":
      return is(`${a}/10`, `${a}*0.1`, `0.1*${a}`);
    case "persen":
      return array(a, 25) || is(`${a}/4*100`, `100*${a}/4`, `100/4*${a}`);
    case "volume":
      return same("*", a, b, c) || repeat(c, a * b) || repeat(b, c * a) || repeat(a, b * c);
    case "rata-rata": {
      const inner = /^\(([\d+]+)\)\/3$/.exec(left)?.[1];
      return (
        is(`${a + b + c}/3`) ||
        (!!inner && inner.split("+").sort().join(",") === [a, b, c].map(String).sort().join(","))
      );
    }
    case "perbandingan":
      return array(b, c / a) || is(`${b}*${c}/${a}`, `${c}/${a}*${b}`, `${b}/${a}*${c}`, `${c}*${b}/${a}`);
    case "diskon": {
      const p = model.basePrice!;
      return is(
        `${p}-${p / 4}`,
        `${p}-${p}/4`,
        `${p}*0.75`,
        `0.75*${p}`,
        `${p}*75%`,
        `${p}*75/100`,
        `${p}*3/4`,
        `${p}/4*3`,
        `${p}-${p}*25%`,
        `${p}-${p}*25/100`,
      );
    }
    case "bilangan-negatif":
      return is(`${a}-${a - b}`, String(a) + "-1".repeat(a - b));
    case "urutan-operasi": {
      const x = model.firstAddend!,
        y = b - x;
      return (
        array(a, b) ||
        is(
          `(${x}+${y})*${a}`,
          `(${y}+${x})*${a}`,
          `${a}*(${x}+${y})`,
          `${a}*(${y}+${x})`,
          `${a}*${x}+${a}*${y}`,
          Array(a).fill(`${x}+${y}`).join("+"),
        )
      );
    }
    default:
      return false;
  }
}
