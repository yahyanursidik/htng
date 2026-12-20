import { numeral } from "../../learning/curriculum/story";
import type { ReasonScene } from "./reason-scene";
import type { Equation, Sequence } from "./WhyCard";

const line = (steps: number, equation: Sequence["equation"]): Sequence => ({ steps, equation });
const count = (n: number): Equation => ["", n];
const calc = (operation: string, total: number | string): Equation => [operation + " =", total];
const money = (n: number) => n.toLocaleString("id-ID");

// The exchange may change the number of rods, but never the value of the counters.
// Each pair is [tens, loose units]. Show the unbundled ten before carrying/borrowing.
export function placeSteps({ topic, values: [a = 0, b = 0] }: ReasonScene) {
  const split = (n: number) => [Math.floor(n / 10), n % 10] as const;
  if (topic === "nilai-tempat")
    return [...Array.from({ length: a }, (_, i) => [i + 1, 0] as const), [a, b] as const];
  if (topic === "tukar")
    return [
      [a - 1, b + 10],
      [a, b],
    ] as const;
  const [t, u] = split(a),
    [p, q] = split(b);
  if (topic === "tambah-puluhan")
    return [
      [t, u],
      ...(q ? [[t, u + q] as const] : []),
      ...(u + q >= 10 ? [[t + 1, u + q - 10] as const] : []),
      split(a + b),
    ] as const;
  return [
    [t, u],
    [t - p, u],
    ...(u < q ? [[t - p - 1, u + 10] as const] : []),
    ...(q ? [split(a - b)] : []),
  ] as const;
}

// One transfer per frame. The equation, numbers under each pile and the
// animated object all use the same origin and destination.
export function balanceMoves(values: number[]) {
  const total = values.reduce((a, b) => a + b, 0);
  const mean = total / values.length;
  const piles = [...values];
  const moves = [];
  if (Number.isInteger(mean)) {
    while (piles.some((n) => n > mean)) {
      const from = piles.indexOf(Math.max(...piles));
      const to = piles.indexOf(Math.min(...piles));
      const index = piles[from]! - 1;
      const slot = piles[to]!;
      piles[from] = index;
      piles[to] = slot + 1;
      moves.push({ from, to, index, slot, step: moves.length + 1, values: [...piles] });
    }
  }
  return moves;
}

export function successPlan(scene: ReasonScene, expected: number): Sequence {
  const {
    topic,
    values: [a = 0, b = 0, c = 0],
  } = scene;
  switch (topic) {
    case "menghitung":
    case "bangun":
      return line(a, count);
    case "menjumlah":
    case "gabungkan":
      return line(a + b, (s) => (s <= a ? count(s) : calc(`${a} + ${s - a}`, s)));
    case "mengurangi":
    case "ambil":
      return line(a, (s) => (s === 0 ? count(a) : calc(`${a} − ${Math.min(s, b)}`, a - Math.min(s, b))));
    case "membandingkan":
    case "diagram":
      return line(b, (s) => (s === 0 ? count(b) : calc(`${b} − ${Math.min(s, a)}`, b - Math.min(s, a))));
    case "nilai-tempat":
    case "tukar":
    case "tambah-puluhan":
    case "kurang-puluhan": {
      const frames = placeSteps(scene);
      const addition = topic === "tambah-puluhan";
      const operation = addition || topic === "kurang-puluhan";
      const end = frames.length - 1 + Number(operation);
      const sign = addition ? " + " : " − ";
      return line(end, (s) => {
        if (operation && s === end) return calc(a + sign + b, expected);
        const [t, u] = frames[s]!;
        const value = t * 10 + u;
        if (operation && s > 0) {
          const [prevT, prevU] = frames[s - 1]!;
          const before = prevT * 10 + prevU;
          if (value !== before) return calc(before + sign + Math.abs(value - before), value);
        }
        return calc(`${10 * t} + ${u}`, value);
      });
    }
    case "perkalian":
    case "kelompok":
      return line(a, (s) => calc(`${s} × ${b}`, s * b));
    case "pembagian":
    case "bagi":
      return line(expected, (s) => (s === 0 ? count(a) : calc(`${s * b} ÷ ${b}`, s)));
    case "faktor":
      return line(b + 1, (s) =>
        s <= b ? calc(`${s} × ${expected}`, s * expected) : calc(`${a} ÷ ${b}`, expected),
      );
    case "pecahan":
    case "bagian":
      return line(a + 1, (s) => ["", `${Math.min(a, s)}/${b}`]);
    case "pecahan-senilai":
    case "senilai":
      return line(2, (s) => (s < 2 ? ["", `${a}/${b}`] : calc(`${a}/${b}`, `${expected}/${b * 2}`)));
    case "desimal":
      return line(a, (s) => calc(`${s}/10`, s === 0 ? "0,0" : numeral(s / 10)));
    case "persen":
      return line(a, (s) => calc(`${s * 25}/100`, s * 25 + "%"));
    case "tambah-pecahan":
      return line(3, (s) =>
        s === 0
          ? ["", `${a}/${b} + ${c}/${b}`]
          : s === 1
            ? calc(`${a} + ${c}`, a + c)
            : calc(`${a}/${b} + ${c}/${b}`, `${expected}/${b}`),
      );
    case "keliling":
      return line(4, (s) => {
        const edges = [a, b, a, b].slice(0, s);
        const cm = edges.reduce((x, y) => x + y, 0) + " cm";
        return s < 2 ? ["", cm] : calc(edges.join(" + "), cm);
      });
    case "luas":
    case "ubin":
      return line(b, (s) => calc(`${s} × ${a}`, s * a + (topic === "luas" ? " cm²" : "")));
    case "volume":
    case "lapisan":
      return line(c, (s) => calc(`${a} × ${b} × ${s}`, a * b * s + (topic === "volume" ? " cm³" : "")));
    case "waktu":
      return line(b - a, (s) => calc(`${a + s} − ${a}`, s + " jam"));
    case "ukur":
    case "panjang":
      return line(a, (s) => ["", s + " cm"]);
    case "satuan":
      return line(a, (s) => calc(s + " m", s * 100 + " cm"));
    case "sudut":
      return line(b + 1, (s) => calc(`${Math.min(s, b)} × 90°`, Math.min(s, b) * 90 + "°"));
    case "rata-rata":
    case "ratakan": {
      const moves = balanceMoves(scene.values);
      return line(moves.length + 1, (s) =>
        s > moves.length
          ? calc(`${a + b + c} ÷ 3`, expected)
          : ["", (moves[s - 1]?.values ?? scene.values).join("  |  ")],
      );
    }
    case "median":
      return line(2, (s) =>
        s < 2
          ? ["", (s ? [...scene.values].sort((x, y) => x - y) : scene.values).join("  ")]
          : count(expected),
      );
    case "bilangan-negatif":
    case "lintasi-nol":
      return line(a - b, (s) => calc(`${a} − ${s}`, a - s));
    case "urutan-operasi":
      return line(c + 1, (s) =>
        s === 0
          ? ["", `(${a} + ${b}) × ${c}`]
          : s === 1
            ? calc(`${a} + ${b}`, a + b)
            : calc(`${a + b} × ${Math.min(s, c)}`, (a + b) * Math.min(s, c)),
      );
    case "rasio":
    case "perbandingan":
      if (!c) return line(a, (s) => calc(`${s} × ${b}`, s * b));
      return line(c / a + 1, (s) =>
        s < 2 ? ["", `${a} : ${b}`] : [`${a} : ${b} → ${a * (s - 1)} :`, (s - 1) * b],
      );
    case "diskon": {
      const price = scene.basePrice!;
      return line(2, (s) =>
        s === 0
          ? ["", "Rp" + money(price)]
          : s === 1
            ? calc(`${money(price)} ÷ 4`, money(price / 4))
            : calc(`${money(price)} − ${money(price / 4)}`, money(expected)),
      );
    }
    default:
      return line(1, () => count(expected));
  }
}
