import { arrow, blue, box, centered, cross, dot, gold, ink, pale, seq, text } from "./MethodArt";
import { promptArt } from "./SoloPicture";
import type { ReasonScene } from "./reason-scene";

// All three diagrams have the same visual grammar and palette. Change the
// givens, never a correct option's colour or the presence of a label.
export function pairedModels(source: ReasonScene, slot: number, seed: number) {
  const { topic, values, basePrice } = source;
  const [a = 0, b = 0, c = 0] = values;
  const model: ReasonScene = { topic, values, basePrice };
  // Keep the task in range, varying the position within the three quantities.
  function other(n: number, lo: number, hi: number) {
    const first = Math.max(lo, Math.min(hi - 2, n - (Math.floor(seed / 3) % 3)));
    return [first, first + 1, first + 2].filter((v) => v !== n);
  }
  function changes(n: number, lo: number, hi: number, update: (v: number) => number[]) {
    return other(n, lo, hi).map((v) => ({ ...model, values: update(v) }));
  }
  function distractors(): ReasonScene[] {
    switch (topic) {
      case "menghitung":
      case "panjang":
        return changes(a, 2, 10, (v) => [v, ...values.slice(1)]);
      case "bangun":
        return changes(a, 3, 5, (v) => [v]);
      case "menjumlah":
      case "mengurangi":
        return [
          {
            ...model,
            topic: topic === "menjumlah" ? "mengurangi" : "menjumlah",
            values: topic === "menjumlah" ? [a + b, b] : [a - b, b],
          },
          { ...model, values: [a, b > 2 ? b - 1 : b + 1] },
        ];
      case "membandingkan":
      case "diagram":
        return changes(b, a + 1, topic === "diagram" ? 8 : 9, (v) => [a, v]);
      case "nilai-tempat":
        return [
          { ...model, values: [a === 5 ? 4 : a + 1, b] },
          { ...model, values: [a, b - 1] },
        ];
      case "tambah-puluhan":
      case "kurang-puluhan":
        return [
          { ...model, topic: topic === "tambah-puluhan" ? "kurang-puluhan" : "tambah-puluhan" },
          { ...model, values: [a, b - 1] },
        ];
      case "waktu":
        return changes(b - a, 1, 3, (v) => [a, a + v]);
      case "perkalian":
        return changes(b, 2, 4, (v) => [a, v]);
      case "pembagian":
      case "faktor":
        return changes(a / b, 2, 4, (v) => [v * b, b]);
      case "pecahan":
      case "pecahan-senilai":
      case "persen":
        return changes(a, 1, 3, (v) => [v, b]);
      case "luas":
      case "keliling":
        return changes(a, 2, 5, (v) => [v, b]);
      case "volume":
        return changes(c, 1, 3, (v) => [a, b, v]);
      case "sudut":
        return changes(b, 1, 3, (v) => [a, v, c]);
      case "satuan":
        return changes(a, 2, 5, (v) => [v, b]);
      case "desimal":
        return changes(a, 1, 9, (v) => [v, b]);
      case "tambah-pecahan":
        return changes(c, 2, 4, (v) => [a, b, v]);
      case "rata-rata":
        return changes(Math.min(...values), 2, 5, (v) => values.map((n) => n + v - Math.min(...values)));
      case "perbandingan":
        return changes(b, 2, 4, (v) => [a, v, c]);
      case "diskon":
        return other(basePrice! / 10000, 2, 8).map((v) => ({ ...model, basePrice: v * 10000 }));
      case "bilangan-negatif":
        return changes(-b, 1, 4, (v) => [a, -v]);
      case "urutan-operasi":
        return changes(b, 2, 4, (v) => [a, v, c]);
      case "median":
        return changes([...values].sort((x, y) => x - y)[2]!, 5, 9, (n) =>
          values.map((v) => v + n - Math.min(...values) - 4),
        );
      default:
        throw Error("Belum ada pasangan gambar untuk " + topic);
    }
  }
  const cards = distractors();
  if (seed % 2) cards.reverse();
  cards.splice(slot, 0, model);
  return cards;
}

export function modelLabel({ topic, values, basePrice }: ReasonScene) {
  const [a, b, c] = values;
  switch (topic) {
    case "menjumlah":
    case "tambah-puluhan":
      return `${a} tambah ${b}`;
    case "mengurangi":
    case "kurang-puluhan":
      return `${a} kurang ${b}`;
    case "diskon":
      return `Rp${basePrice!.toLocaleString("id-ID")} dipotong 25 persen`;
    case "bilangan-negatif":
      return `Dari ${a} mundur ${a! - b!} langkah`;
    case "sudut":
      return `${b} bagian dari 4 bagian putaran`;
    case "nilai-tempat":
      return `${a} puluhan dan ${b} satuan`;
    case "median":
      return "Kartu " + [...values].sort((x, y) => x - y).join(", ");
    case "waktu":
      return `Dari jam ${a} sampai jam ${b}`;
    case "tambah-pecahan":
      return `${a} dan ${c} potongan dari dua belas bagian`;
    case "pecahan":
    case "pecahan-senilai":
    case "persen":
    case "desimal":
      return `${a} dari ${b} bagian`;
    case "bangun":
      return ["Segitiga", "Persegi", "Segi lima"][a! - 3]!;
    case "perkalian":
      return `${a} kelompok berisi ${b} benda`;
    case "pembagian":
    case "faktor":
      return `${a} benda dalam ${b} kelompok`;
    case "diagram":
      return `${a} pensil dan ${b} buku`;
    case "panjang":
      return `${a} ruas`;
    case "satuan":
      return `${a} meter`;
    case "perbandingan":
      return `${a} gelas dan ${b} sendok, lalu ${c} gelas`;
    default:
      return "Gambar dengan bilangan " + values.join(", ");
  }
}
function picture(scene: ReasonScene) {
  const [a = 0, b = 0] = scene.values;
  const row = (count: number, y: number, color: string) =>
    seq(count).map((i) => <g key={i}>{dot(centered(i, count, 21), y, 17, color)}</g>);
  switch (scene.topic) {
    case "menghitung":
      return seq(10).map((i) => {
        const x = 36 + (i % 5) * 36,
          y = 30 + Math.floor(i / 5) * 36;
        return (
          <g key={i}>
            {box(x - 18, y - 18, 36, 36, "white", 0)}
            {i < a && dot(x, y, 26, blue)}
          </g>
        );
      });
    case "menjumlah":
    case "mengurangi": {
      const take = scene.topic === "mengurangi";
      const total = take ? a : a + b;
      return (
        <>
          {seq(total).map((i) => {
            const x = centered(i, total, Math.min(32, 198 / total));
            return (
              <g key={i}>
                {dot(x, 30, Math.min(28, 186 / total), i < total - b ? blue : gold)}
                {take && i >= total - b && cross(x, 30, 11)}
              </g>
            );
          })}
          {text(`${a} ${take ? "−" : "+"} ${b}`, 108, 79, 26)}
        </>
      );
    }
    case "membandingkan":
      return (
        <>
          {row(a, 22, blue)}
          {row(b, 72, gold)}
          {arrow(108, 39, 108, 55)}
        </>
      );
    case "bangun":
      if (a === 5)
        return <polygon points="108,6 152,39 135,88 81,88 64,39" fill={gold} stroke={ink} stroke-width="3" />;
      break;
    case "median":
      return [...scene.values]
        .sort((x, y) => x - y)
        .map((v, i) => (
          <g key={i}>
            {box(6 + i * 42, 26, 36, 40, pale, 5)}
            {text(v, 24 + i * 42, 54, 20)}
          </g>
        ));
  }
  return promptArt(scene, undefined);
}

export function PairModel({ scene }: { scene: ReasonScene }) {
  return (
    <svg
      class="pair-model reason-drawing"
      viewBox="0 0 216 97"
      fill={ink}
      font-weight="900"
      text-anchor="middle"
      aria-hidden="true"
    >
      {picture(scene)}
    </svg>
  );
}
