import type { ReasonScene } from "./reason-scene";
import type { Strategy } from "../../learning/mixed-practice";
import { accent, arrow, blue, box, dot, gold, ink, path, seq, strip, text } from "./MethodArt";

export const names: Record<Strategy, string> = {
  count: "Satu-satu",
  vacant: "Kosong",
  seats: "Kursi",
  join: "Gabung",
  take: "Ambil",
  start: "Awal",
  gap: "Selisih",
  tall: "Terbanyak",
  edges: "Sisi",
  area: "Isi bidang",
  post: "Tiang",
  place: "Nilai koin",
  coins: "Banyak koin",
  swap: "Tukar",
  elapsed: "Lama",
  end: "Akhir",
  span: "Jarak",
  groups: "Kali",
  share: "Bagi rata",
  oneRow: "Satu baris",
  shaded: "Biru",
  plain: "Putih",
  whole: "Semua",
  border: "Keliling",
  twoSides: "Dua sisi",
  split: "Belah dua",
  turn: "Putaran",
  fullTurn: "Penuh",
  remainingTurn: "Sisa",
  hundred: "Kali 100",
  ten: "Kali 10",
  divideHundred: "Bagi 100",
  tenths: "Per sepuluh",
  hundredths: "Per seratus",
  units: "Satuan",
  both: "Dua warna",
  layers: "Lapisan",
  addThree: "Jumlah",
  percent: "Terisi",
  plainPercent: "Kosong",
  level: "Ratakan",
  scale: "Ulang pola",
  pay: "Bayar sisa",
  save: "Potongan",
  raise: "Naikkan",
  down: "Turun",
  up: "Naik",
  zero: "Berhenti",
  bags: "Tiap tas",
  oneBag: "Satu tas",
  middle: "Tengah",
};

const white = "#fff",
  muted = "#d8e5ee";
function stairs(values: number[], focus = -1) {
  return values.map((n, i) => (
    <g key={i}>
      {seq(n).map((j) => (
        <g key={j}>{box(15 + i * 25, 48 - j * 13, 20, 12, i === focus ? gold : blue, 2)}</g>
      ))}
    </g>
  ));
}

function sectors(mode: Strategy, scene: ReasonScene) {
  const [a = 0, n = 4, c = 0] = scene.values;
  const whole = scene.topic === "pecahan-senilai" && mode === "whole";
  const slices = whole ? 8 : n;
  const width = 88 / slices;
  const first = mode === "plain" ? a + c : 0;
  const last = mode === "both" ? a + c : mode === "shaded" ? a : slices;
  const left = 6 + first * width,
    right = 6 + last * width;
  return (
    <>
      {strip(6, 6, 88, 27, slices, whole ? 0 : a, c)}
      {path(`M${left} 38v7H${right}v-7`, accent, 3)}
      {text("?", (left + right) / 2, 65, 21)}
    </>
  );
}
function given(n: number, x: number, color: string, symbol = false) {
  if (symbol || n > 9)
    return (
      <>
        {box(x - 18, 3, 36, 27, color, 7)}
        {text(n, x, 24, 21)}
      </>
    );
  const rows = n > 5 ? 3 : n > 3 ? 2 : 1,
    cols = Math.ceil(n / rows);
  const size = rows === 3 ? 8 : 11;
  return seq(n).map((i) => (
    <g key={i}>
      {dot(
        x + ((i % cols) - (Math.min(cols, n - Math.floor(i / cols) * cols) - 1) / 2) * (size + 1),
        17 + (Math.floor(i / cols) - (rows - 1) / 2) * (size + 1),
        size,
        color,
      )}
    </g>
  ));
}
function tileGrid(a: number, b: number, fill: string) {
  const s = Math.min(85 / a, 53 / b);
  return (
    <g transform={`translate(${50 - (a * s) / 2} ${35 - (b * s) / 2})`}>
      {seq(a * b).map((i) => (
        <g key={i}>{box((i % a) * s, Math.floor(i / a) * s, s, s, fill, 0)}</g>
      ))}
    </g>
  );
}
// Symbols show a repeatable action using a small model. They never contain
// the computed value of this question or mark one action as the right one.
function illustration(kind: Strategy, scene: ReasonScene) {
  const {
    topic,
    values: [a = 0, b = 0, c = 0],
  } = scene;
  switch (kind) {
    case "count":
    case "vacant":
    case "seats":
      return seq(3).map((i) => {
        const occupied = i !== 1,
          focus = kind === "seats" || (kind === "count") === occupied,
          x = 18 + 32 * i;
        return (
          <g key={i}>
            {box(x - 13, 16, 26, 25, focus ? gold : muted, 5)}
            {box(x - 14, 34, 28, 9, focus ? gold : muted, 3)}
            {occupied && (
              <>
                {dot(x, 19, 21, kind === "count" ? gold : white)}
                {path(`M${x - 4} 16v1m8 0v-1m-7 6q3 4 6 0`, ink, 1.9)}
              </>
            )}
            {focus && arrow(x, 64, x, 50)}
          </g>
        );
      });
    case "join":
    case "take":
    case "start": {
      const add = kind === "join";
      if (topic === "rata-rata")
        return (
          <>
            {text(`${a}+${b}+${c}`, 50, 29, 23)}
            {text("?", 50, 60, 26)}
          </>
        );
      const first = topic === "panjang" ? 2 : topic === "perbandingan" ? b : a;
      const second = topic === "panjang" ? a + 2 : topic === "perbandingan" ? c : b;
      const symbols = !["menjumlah", "mengurangi", "membandingkan", "diagram"].includes(topic);
      return (
        <>
          {given(first, 21, blue, symbols)}
          {given(second, 79, gold, symbols)}
          {kind !== "start" && text(add ? "+" : "−", 50, 27, 24)}
          {kind === "start" ? (
            <>
              {path("M4 33v7h36v-7", accent, 3)}
              {arrow(22, 61, 22, 46)}
            </>
          ) : (
            <>
              {add ? arrow(81, 34, 58, 49) : arrow(58, 49, 81, 34)}
              {box(6, 37, 41, 27, white, 7)}
              {text("?", 27, 58, 21)}
            </>
          )}
        </>
      );
    }
    case "gap": {
      const s = Math.min(18, 88 / b),
        x = 50 - (b * s) / 2,
        left = x + a * s;
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>
              {dot(x + (i + 0.5) * s, 18, s - 2, blue)}
              {path(`M${x + (i + 0.5) * s} 28V41`, accent, 2)}
              {dot(x + (i + 0.5) * s, 51, s - 2, gold)}
            </g>
          ))}
          {box(left, 40, b * s - a * s, 22, gold, 4, accent)}
          {text("?", left + ((b - a) * s) / 2, 58, 18)}
        </>
      );
    }
    case "tall":
      return (
        <>
          {stairs([2, 4, 1], 1)}
          {path("M12 63H88")}
        </>
      );
    case "edges":
    case "post":
      return (
        <>
          {box(45, 42, 10, 20, kind === "post" ? gold : muted, 1)}
          {a === 3 ? (
            <>
              {path("M50 5L82 44H18Z", kind === "edges" ? accent : ink, kind === "edges" ? 5 : 2)}
              {kind === "edges" && (
                <>
                  {dot(50, 5, 8, gold)}
                  {dot(82, 44, 8, gold)}
                  {dot(18, 44, 8, gold)}
                </>
              )}
            </>
          ) : (
            box(20, 8, 60, 35, white, 2)
          )}
          {kind === "edges" && a !== 3 && (
            <>
              {path("M26 8H74M20 14V37M80 14V37M26 43H74", accent, 5)}
              {[20, 80].map((x) => (
                <g key={x}>
                  {dot(x, 8, 8, gold)}
                  {dot(x, 43, 8, gold)}
                </g>
              ))}
            </>
          )}
          {kind === "post" && arrow(78, 54, 61)}
        </>
      );
    case "area":
    case "border":
    case "twoSides": {
      if (topic === "bangun")
        return (
          <>
            {a === 3 ? (
              <path d="M50 8 84 60H16Z" fill={blue} stroke={ink} stroke-width={2} />
            ) : (
              box(15, 12, 70, 46, blue, 1)
            )}
            {dot(50, 40, 13, gold)}
          </>
        );
      const s = Math.min(85 / a, 53 / b),
        w = a * s,
        h = b * s;
      return (
        <>
          {tileGrid(a, b, kind === "area" ? blue : white)}
          {kind !== "area" &&
            path(`M${50 - w / 2} ${35 + h / 2}v-${h}h${w}${kind === "border" ? `v${h}Z` : ""}`, accent, 5)}
        </>
      );
    }
    case "place":
    case "swap":
    case "coins":
      return (
        <>
          {dot(25, 20, 33, gold)}
          {dot(75, 20, 33, gold)}
          {text(10, 25, 26, 17)}
          {text(1, 75, 26, 17)}
          {kind === "swap" ? (
            <>
              {arrow(16, 46, 84)}
              {arrow(84, 61, 16)}
            </>
          ) : kind === "coins" ? (
            <>
              {arrow(25, 61, 25, 43)}
              {arrow(75, 61, 75, 43)}
            </>
          ) : (
            <>
              {strip(4, 46, 63, 15, 10, 10)}
              {box(72, 46, 15, 15, gold, 2)}
            </>
          )}
        </>
      );
    case "elapsed":
    case "span":
    case "end": {
      const marks = topic === "waktu" ? b - a : a;
      return (
        <>
          {path("M9 49H91")}
          {seq(marks + 1).map((i) => (
            <g key={i}>{path(`M${10 + (80 * i) / marks} 43v14`)}</g>
          ))}
          {kind === "end" ? (
            <>
              {dot(90, 49, 15, gold)}
              {arrow(90, 12, 90, 32)}
            </>
          ) : kind === "elapsed" ? (
            <>
              {path("M10 42" + `q${40 / marks}-35 ${80 / marks} 0`.repeat(marks), accent, 3)}
              {dot(10, 49, 11, gold)}
              {dot(90, 49, 11, gold)}
            </>
          ) : (
            <>
              {path("M10 32V20H90V32", accent, 3)}
              {text("?", 50, 16, 18)}
            </>
          )}
        </>
      );
    }
    case "groups":
    case "oneRow": {
      if (topic !== "perkalian") {
        return (
          <>
            {given(a, 21, blue, true)}
            {given(b, 79, gold, true)}
            {text("×", 50, 25, 23)}
            {box(15, 40, 70, 25, white, 5)}
            {text("?", 50, 60, 21)}
          </>
        );
      }
      const u = Math.min(57 / a, 61 / b),
        sx = 32 - (u * a) / 2,
        sy = 35 - (u * b) / 2;
      return (
        <>
          {seq(b).map((i) => (
            <g key={i}>
              {box(sx, sy + i * u, a * u, u, kind === "groups" || i === 0 ? "#fff3cc" : white, 4)}
              {seq(a).map((j) => (
                <g key={j}>
                  {dot(
                    sx + (j + 0.5) * u,
                    sy + (i + 0.5) * u,
                    u - 3,
                    kind === "groups" || i === 0 ? blue : muted,
                  )}
                </g>
              ))}
            </g>
          ))}
          {kind === "groups" ? text("×", 80, 47, 33) : arrow(91, sy + u / 2, 66)}
        </>
      );
    }
    case "share":
      return (
        <>
          {given(a, 21, blue, true)}
          {given(b, 79, gold, true)}
          {text("÷", 50, 25, 23)}
          {seq(b).map((i) => {
            const x = 50 + (i - (b - 1) / 2) * 19;
            return (
              <g key={i}>
                {path(`M${x} 35v7m-4-3 4 4 4-4`, accent, 2)}
                {box(x - 9, 46, 18, 20, white, 4)}
                {text("?", x, 62, 17)}
              </g>
            );
          })}
        </>
      );
    case "both":
    case "shaded":
    case "plain":
    case "whole":
      return sectors(kind, scene);
    case "split":
      return (
        <>
          {strip(7, 5, 86, 18, 4, a)}
          {arrow(50, 28, 50, 42)}
          {strip(7, 47, 86, 18, 8, 0)}
          {text("?", 50, 63, 18)}
        </>
      );

    case "turn":
    case "fullTurn":
    case "remainingTurn": {
      const long = kind === "turn" ? b === 3 : b === 1;
      return (
        <>
          {dot(50, 35, 55, white)}
          {path("M50 8V62M23 35H77", ink, 1.6)}
          {path(
            kind === "fullTurn"
              ? "M50 8A27 27 0 1 1 49 8"
              : kind === "turn"
                ? long
                  ? "M50 8A27 27 0 1 1 23 35"
                  : "M50 8A27 27 0 0 1 77 35"
                : long
                  ? "M77 35A27 27 0 1 1 50 8"
                  : "M23 35A27 27 0 0 1 50 8",
            accent,
            6,
          )}
          {dot(50, 8, 10, gold)}
          {dot(b === 3 ? 23 : 77, 35, 10, gold)}
        </>
      );
    }
    case "hundred":
    case "ten":
    case "divideHundred":
      return (
        <>
          {text("m", 16, 22, 20)}
          {arrow(33, 15, 58)}
          {text("cm", 80, 22, 18)}
          {text(kind === "hundred" ? "× 100" : kind === "ten" ? "× 10" : "÷ 100", 50, 58, 28)}
        </>
      );
    case "tenths":
    case "hundredths":
    case "units":
      return (
        <>
          {strip(5, 7, 90, 19, 10, 1)}
          {text(kind === "tenths" ? "0,1" : kind === "hundredths" ? "0,01" : "1", 50, 59, 28)}
        </>
      );
    case "layers":
      return (
        <>
          {seq(c).map((i) => (
            <g
              key={i}
              transform={`translate(${29 + i * 4} ${5 + (c - i - 1) * 14}) skewX(-23) scale(.74 .47)`}
            >
              {box(7, 8, 86, 54, white, 1)}
              {tileGrid(a, b, i === 0 ? gold : blue)}
            </g>
          ))}
        </>
      );
    case "addThree":
      return (
        <>
          {[14, 50, 86].map((x, i) => (
            <g key={x}>{box(x - 10, 38 - i * 9, 20, 22 + i * 9, i === 1 ? gold : blue, 2)}</g>
          ))}
          {text("+", 32, 34, 17)}
          {text("+", 68, 34, 17)}
        </>
      );
    case "percent":
    case "plainPercent": {
      const left = kind === "percent" ? 6 : 6 + a * 22,
        right = kind === "percent" ? 6 + a * 22 : 94;
      return (
        <>
          {seq(4).map((i) => (
            <g key={i}>{box(6 + 22 * i, 6, 22, 22, i < a ? "#86df99" : white, 0)}</g>
          ))}
          {path(`M${left} 33v7H${right}v-7`, accent, 3)}
          {text("%", (left + right) / 2, 64, 22)}
        </>
      );
    }
    case "level":
      return (
        <>
          {stairs([2, 2, 2])}
          {path("M10 30H90", accent, 3)}
          {arrow(50, 5, 50, 24)}
        </>
      );
    case "scale":
      return (
        <>
          {given(a, 21, blue, true)}
          {arrow(43, 16, 56)}
          {given(b, 79, gold, true)}
          {path("M21 33v8m-4-3 4 4 4-4M79 33v8m-4-3 4 4 4-4", accent, 2)}
          {text(c, 21, 64, 21)}
          {arrow(43, 55, 56)}
          {text("?", 79, 64, 21)}
          {text("×", 50, 42, 17)}
        </>
      );
    case "pay":
    case "save":
    case "raise":
      return (
        <>
          {text("Rp", 50, 21, 22)}
          {strip(
            5,
            31,
            kind === "raise" ? 72 : 90,
            23,
            4,
            kind === "pay" ? 3 : kind === "save" ? 0 : 4,
            kind === "save" ? 1 : 0,
          )}
          {kind === "raise" ? (
            <>
              {box(77, 31, 18, 23, gold, 0)}
              {text("+", 86, 49, 18)}
            </>
          ) : (
            path(kind === "pay" ? "M5 58v5h67v-5" : "M5 58v5h22v-5", accent, 2.6)
          )}
        </>
      );
    case "down":
    case "up":
    case "zero":
      return (
        <>
          {path("M50 6V64M45 8H55M45 35H55M45 62H55")}
          {text("0", 31, 42, 20)}
          {text("+", 31, 16, 17)}
          {text("−", 31, 67, 17)}
          {kind === "zero" ? (
            <>
              {arrow(71, 6, 71, 29)}
              {path("M62 35H80", accent, 4)}
            </>
          ) : kind === "down" ? (
            arrow(71, 6, 71, 64)
          ) : (
            arrow(71, 64, 71, 6)
          )}
        </>
      );
    case "bags":
    case "oneBag":
      return (
        <>
          {seq(c).map((i) => (
            <g
              key={i}
              transform={`translate(${((i + 0.5) * 100) / c},${c === 3 ? 11 : 0}) scale(${c === 3 ? 0.7 : 1})`}
            >
              <path
                d="M-7 6H7L4 15Q26 24 19 60H-19Q-26 24-4 15Z"
                stroke={ink}
                stroke-width="2"
                fill={kind === "bags" || i === 0 ? "#fff1cc" : white}
              />
              {path("M-8 15H8")}
              {dot(-9, 39, 18, i === 0 || kind === "bags" ? blue : muted)}
              {dot(9, 39, 18, i === 0 || kind === "bags" ? "#ff917e" : muted)}
              {text(a, -9, 45, 16)}
              {text(b, 9, 45, 16)}
            </g>
          ))}
        </>
      );
    case "middle":
      return (
        <>
          {stairs([1, 2, 3], 1)}
          {arrow(50, 6, 50, 27)}
          {path("M9 64H91")}
        </>
      );
  }
}
export default function MixedStrategy({ kind, scene }: { kind: Strategy; scene: ReasonScene }) {
  return (
    <span class="mixed-strategy">
      <svg viewBox="0 0 100 70" fill={ink} text-anchor="middle" font-weight="900" aria-hidden="true">
        {illustration(kind, scene)}
      </svg>
      <span>{names[kind]}</span>
    </span>
  );
}
