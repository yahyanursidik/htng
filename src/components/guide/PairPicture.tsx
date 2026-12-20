import type { ComponentChildren } from "preact";
import { busPeople, seated } from "./marked-work";
import { useState } from "preact/hooks";
import {
  accent,
  arrow,
  blue,
  box,
  centered,
  cross,
  dot,
  gold,
  ink,
  pale,
  path,
  seq,
  text,
} from "./MethodArt";
import type { ReasonScene } from "./reason-scene";

// The main picture is the question. Keep the mathematical model and the
// calculation out of it so the learner must interpret what happened.
const leaf = "#86df99",
  coral = "#ff876d",
  paper = "#fff",
  dark = "#184362";
const labels: Record<string, [string, string]> = {
  menghitung: ["Berapa anak yang duduk?", "?"],
  menjumlah: ["Sesudah naik, ada berapa penumpang?", "?"],
  mengurangi: ["Sesudah turun, tinggal berapa?", "?"],
  membandingkan: ["Berapa baju yang tak berpasangan?", "↕  ?"],
  bangun: ["Berapa sisi papan ini?", "↻  ?"],
  "nilai-tempat": ["Berapa nilai semua koin?", "?"],
  "tambah-puluhan": ["Berapa koin di celengan sekarang?", "?"],
  "kurang-puluhan": ["Berapa koin yang tersisa?", "?"],
  waktu: ["Berapa jam di sekolah?", "? jam"],
  panjang: ["Berapa panjang pensil?", "? cm"],
  perkalian: ["Berapa bunga di kebun?", "?"],
  pembagian: ["Bagi rata. Tiap anak dapat berapa?", "?"],
  faktor: ["Ada berapa kue di tiap baris?", "?"],
  pecahan: ["Berapa bagian kue yang biru?", "? / 4"],
  "pecahan-senilai": ["Jika diiris jadi delapan, berapa yang biru?", "? / 8"],
  keliling: ["Berapa panjang pagar keliling?", "? cm"],
  luas: ["Berapa luas lantai hijau?", "? cm²"],
  diagram: ["Berapa selisih buku dan pensil?", "↕  ?"],
  sudut: ["Berapa derajat belokan robot?", "?°"],
  satuan: ["Berapa panjang tali ini?", "? cm"],
  desimal: ["Seberapa penuh botolnya?", "0,?"],
  "tambah-pecahan": ["Berapa bagian yang berwarna?", "? / 12"],
  volume: ["Ada berapa kubus kecil?", "? cm³"],
  persen: ["Berapa persen baterai terisi?", "? %"],
  "rata-rata": ["Jika dibagi rata, tiap anak dapat berapa?", "?  |  ?  |  ?"],
  perbandingan: ["Berapa bunga untuk pola yang sama?", "?"],
  diskon: ["Berapa yang harus dibayar?", "Rp ?"],
  "bilangan-negatif": ["Lift turun. Berhenti di lantai berapa?", "?"],
  "urutan-operasi": ["Berapa bola dalam semua kantong?", "?"],
  median: ["Urutkan. Siapa di tengah?", ""],
};

export function face(x: number, y: number, d: number, i: number) {
  const tone = ["#ffce97", "#e99f66", "#ffdeb4", "#bb7654"][i % 4]!;
  return (
    <g
      data-person=""
      transform={`translate(${x} ${y}) scale(${d / 38})`}
      stroke={ink}
      stroke-width="1.7"
      stroke-linejoin="round"
    >
      <path d="M-16 18v-5q1-10 16-10t16 10v5Z" fill={i % 2 ? gold : blue} />
      <circle r="14.5" cy="-3" fill={tone} />
      <path d="M-14-4Q-17-20 0-19Q16-19 14-4L6-10Q-1-5-14-4Z" fill={i % 3 ? "#533b36" : "#28354b"} />
      <path d="M-5-2v1m10-1v1M-3 4q3 4 6 0" stroke-linecap="round" fill="none" stroke-width="2.3" />
    </g>
  );
}
function shirt(x: number, y: number, color: string, n?: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${n ? 1.24 : 0.7})`}>
      <path
        d="M-7-17q7 9 14 0l12 8-4 9-4-2v19h-22V-2l-4 2-4-9z"
        fill={color}
        stroke={ink}
        stroke-width="2"
        stroke-linejoin="round"
      />
      {n !== undefined ? text(n, 0, 9, 16) : path("M-10 7H10", paper, 4)}
    </g>
  );
}
function flower(x: number, y: number, d = 27) {
  return (
    <g data-flower="" transform={`translate(${x} ${y}) scale(${d / 28})`}>
      {seq(5).map((i) => (
        <g key={i} transform={`rotate(${i * 72})`}>
          {dot(0, -7, 12, coral)}
        </g>
      ))}
      {dot(0, 0, 12, gold)}
    </g>
  );
}
function coin(x: number, y: number, n?: number) {
  return (
    <g>
      {dot(x, y, 37, gold)}
      {dot(x, y, 29, "#ffe797")}
      {text(n ?? "?", x, y + 7, 18)}
    </g>
  );
}
const inRow = (i: number, n: number, gap: number) => centered(i, n, gap, 144);
function bus(a: number, b: number, off: boolean) {
  const onboard = off ? a - b : a;
  return (
    <g data-trip={off ? "off" : "on"}>
      {box(3, 7, 169, 99, gold, 18)}
      {box(10, 15, 154, 65, paper, 11)}
      {busPeople(onboard).map(({ at: [u, v] }, i) => (
        <g key={i}>{face(u, v, Math.min(144 / onboard, 44) * 0.93, i)}</g>
      ))}
      {[36, 135].map((x) => (
        <g key={x}>
          {dot(x, 104, 24, ink)}
          {dot(x, 104, 12, paper)}
        </g>
      ))}
      {text("?", 86, 101, 21)}
      <g class="pair-direction">{off ? arrow(175, 44, 210) : arrow(210, 44, 175)}</g>
      <g class="pair-travellers">
        {busPeople(b, true).map(({ at: [u, v] }, i) => (
          <g key={i}>{face(u, v, 33, i + onboard)}</g>
        ))}
      </g>
      {off && (
        <>
          {path("M10 118V130H122M166 130H278V118")}
          {text(a, 144, 138, 22)}
        </>
      )}
    </g>
  );
}
function cinema(n: number, seed: number, marked: number[]) {
  const people = seated(n, seed);
  return seq(9).map((i) => {
    const x = inRow(i % 3, 3, 76),
      y = 24 + Math.floor(i / 3) * 48;
    const here = people.includes(i),
      touched = marked.includes(i);
    return (
      <g key={i} data-seat={here ? "full" : "empty"}>
        {box(x - 27, y - 18, 54, 35, here ? "#acdfff" : "#deedf8", 9, here ? dark : "#5d8199")}
        {box(x - 29, y + 6, 58, 13, here ? blue : "#bdd8e8", 6)}
        {here && face(x, y - 1, 41, i)}
        {touched && (
          <g class="pair-mark">
            {dot(x + 22, y - 10, 21, "#15763d")}
            {path(`M${x + 17} ${y - 10}l4 4 7-8`, paper, 2.6)}
          </g>
        )}
      </g>
    );
  });
}
function clockTime(hour: number, x: number) {
  return (
    <g>
      {box(x - 55, 72, 110, 51, ink, 10)}
      {text(hour.toString().padStart(2, "0") + ":00", x, 107, 28, paper)}
    </g>
  );
}
function schoolTime(a: number, b: number) {
  return (
    <>
      {clockTime(a, 62)}
      {clockTime(b, 226)}
      {arrow(127, 97, 161)}
      {box(116, 26, 56, 37, "#ffdf7d", 3)}
      <path d="M109 27L144 5L179 27Z" fill={coral} stroke={ink} stroke-width="2" />
      {box(137, 43, 14, 20, blue, 1)}
      {[125, 163].map((x) => (
        <g key={x}>{box(x - 5, 34, 10, 10, paper, 1)}</g>
      ))}
      {face(30, 42, 37, 1)}
      {face(258, 42, 37, 1)}
      {arrow(57, 42, 96)}
      {arrow(192, 42, 231)}
    </>
  );
}
function coinBank(a: number, b: number, out: boolean) {
  return (
    <>
      <path
        d="M36 48Q44 25 74 24L99 8L101 28Q130 34 135 61H150V90H132L117 108V130H94V115H58V130H36L33 105Q4 89 20 59Q1 49 12 38"
        fill="#ffad9d"
        stroke={ink}
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      {path("M42 35H76", ink, 4)}
      {dot(111, 56, 7, ink)}
      {box(33, 52, 61, 44, paper, 10)}
      {text(a, 63, 83, 28)}
      {out ? arrow(160, 68, 205) : arrow(205, 68, 160)}
      {dot(248, 68, 67, gold)}
      {dot(248, 68, 53, "#ffe993")}
      {text(b, 248, 78, 27)}
    </>
  );
}
function pencil(x: number, y: number, length: number, h: number) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {box(0, -h / 2, length - h, h, gold, 2)}
      {path(`M2 0H${length - h}`, "#c18218", 2)}
      <path
        d={`M${length - h} ${-h / 2}L${length} 0L${length - h} ${h / 2}Z`}
        fill="#ffe6cb"
        stroke={ink}
        stroke-width="1.8"
      />
      {box(0, -h / 2, Math.min(h / 2, 14), h, coral, 2)}
    </g>
  );
}
function ruler(n: number) {
  const zero = 12,
    unit = 22;
  return (
    <>
      {box(3, 70, 282, 57, gold, 5)}
      {seq(13).map((i) => (
        <g key={i}>
          {path(`M${zero + i * unit} 71v17`)}
          {text(i, zero + i * unit, 109, 14)}
        </g>
      ))}
      {text("cm", 260, 124, 13)}
      <g stroke-dasharray="4 5">
        {path("M56 17v53")}
        {path(`M${56 + n * unit} 17v53`)}
      </g>
      {pencil(56, 40, n * unit, 24)}
    </>
  );
}
function kitchen(total: number, groups: number, rows: boolean) {
  const cols = Math.min(10, total);
  return (
    <>
      {box(3, 2, 282, 57, paper, 20)}
      {seq(total).map((i) => (
        <g key={i} data-share="">
          {dot(
            inRow(i % cols, Math.min(cols, total - Math.floor(i / cols) * cols), 25),
            total <= 10 ? 31 : 18 + Math.floor(i / cols) * 25,
            21,
            gold,
          )}
          {dot(
            inRow(i % cols, Math.min(cols, total - Math.floor(i / cols) * cols), 25),
            total <= 10 ? 31 : 18 + Math.floor(i / cols) * 25,
            7,
            "#855222",
          )}
        </g>
      ))}
      {arrow(144, 63, 144, 80)}
      {rows
        ? seq(groups).map((i) => (
            <g key={i}>
              {box(59, 84 + (i * 58) / groups, 170, 58 / groups - 3, paper, 3)}
              {i === 0 && text("?", 249, 87 + 29 / groups, 16)}
            </g>
          ))
        : seq(groups).map((i) => (
            <g key={i}>
              {face(inRow(i, groups, 55), 101, 34, i)}
              {text("?", inRow(i, groups, 55), 140, 20)}
            </g>
          ))}
    </>
  );
}
function pie(n: number, slices: number, x: number, r: number, other = 0) {
  const edge = (i: number) =>
    [x + r * Math.sin((2 * Math.PI * i) / slices), 72 - r * Math.cos((2 * Math.PI * i) / slices)].join(" ");
  return seq(slices).map((i) => (
    <path
      key={i}
      data-slice={i < n ? "blue" : i < n + other ? "gold" : "white"}
      d={`M${x} 72L${edge(i)}A${r} ${r} 0 0 1 ${edge(i + 1)}Z`}
      fill={i < n ? blue : i < n + other ? gold : paper}
      stroke={ink}
      stroke-width="2.2"
      stroke-linejoin="round"
    />
  ));
}
function ground(a: number, b: number, around: boolean) {
  const s = 25,
    w = a * s,
    h = b * s,
    x = 149 - w / 2,
    y = 64 - h / 2;
  return (
    <>
      {box(x, y, w, h, leaf, 1)}
      {around ? (
        <g>
          <rect x={x} y={y} width={w} height={h} stroke="#885321" stroke-width="6" fill="none" />
          {[
            [x, y],
            [x + w, y],
            [x, y + h],
            [x + w, y + h],
          ].map(([u, v], i) => (
            <g key={i}>{dot(u!, v!, 11, gold)}</g>
          ))}
          {text("↻", 149, 74, 29)}
        </g>
      ) : (
        <g>
          {box(x, y + h - s, s, s, "#d8ffda", 0)}
          {path(`M${x + 5} ${y + h - 5}l14-14`, "#29764a", 2)}
          {text("?", 150, 64, 24)}
        </g>
      )}
      {text(a + " cm", 149, y + h + 23, 18)}
      {text(b + " cm", x - 35, 70, 16)}
    </>
  );
}
export function cubes(a: number, b: number, c: number) {
  // Orthographic view. Adjacent unit faces share their vertices.
  const u = Math.min(23, 108 / ((a + b) * 0.46 + c));
  const p = (i: number, j: number, k: number) => [
    144 + (i - j - (a - b) / 2) * u,
    11 + (0.46 * (i + j) + k) * u,
  ];
  const face = (points: number[][], color: string) => (
    <polygon points={points.join(" ")} fill={color} stroke={ink} stroke-width="1.5" stroke-linejoin="round" />
  );
  return (
    <>
      {seq(a).map((i) => (
        <g key={i}>
          {seq(b).map((j) => (
            <g key={j}>{face([p(i, j, 0), p(i + 1, j, 0), p(i + 1, j + 1, 0), p(i, j + 1, 0)], "#bcf0ff")}</g>
          ))}
          {seq(c).map((k) => (
            <g key={k}>{face([p(i, b, k), p(i + 1, b, k), p(i + 1, b, k + 1), p(i, b, k + 1)], blue)}</g>
          ))}
        </g>
      ))}
      {seq(b).map((j) => (
        <g key={j}>
          {seq(c).map((k) => (
            <g key={k}>{face([p(a, j, k), p(a, j + 1, k), p(a, j + 1, k + 1), p(a, j, k + 1)], gold)}</g>
          ))}
        </g>
      ))}
      {text(a, 144 - (b * u) / 2, p(a / 2, b, c)[1]! + 21, 17)}
      {text(b, 144 + (a * u) / 2, p(a, b / 2, c)[1]! + 21, 17)}
      {text(c, 144 + ((a + b) * u) / 2 + 18, p(a, 0, c / 2)[1]! + 6, 18)}
    </>
  );
}
function route(turns: number) {
  const locations = [
    [74, 32],
    [214, 32],
    [214, 114],
    [74, 114],
    [74, 64],
  ];
  return (
    <>
      {seq(turns + 1).map((i) => {
        const [x, y] = locations[i]!,
          [u, v] = locations[i + 1]!;
        return (
          <g key={i}>
            {path(`M${x} ${y}L${u} ${v}`, ink, 24)}
            {path(`M${x} ${y}L${u} ${v}`, "#fff2ba", 19)}
            {arrow(x!, y!, (x! + u!) / 2, (y! + v!) / 2)}
          </g>
        );
      })}
      {box(51, 17, 41, 30, blue, 8)}
      {dot(62, 31, 6, ink)}
      {dot(80, 31, 6, ink)}
      {path("M71 17V9")}
      {dot(71, 7, 8, gold)}
      {dot(locations[turns + 1]![0]!, locations[turns + 1]![1]!, 18, coral)}
    </>
  );
}
function dataPicture(a: number, b: number) {
  return (
    <>
      {seq(a).map((i) => (
        <g key={i} transform={`translate(${22 + i * 31} 36) rotate(-60)`}>
          {pencil(-22, 0, 44, 13)}
        </g>
      ))}
      {seq(b).map((i) => (
        <g key={i} transform={`translate(${22 + i * 31} 104)`}>
          {box(-12, -18, 24, 36, blue, 3)}
          {path("M-6-17V18")}
          {path("M-2-6H7", paper, 4)}
        </g>
      ))}
      {arrow(270, 39, 270, 100)}
      {arrow(270, 100, 270, 39)}
    </>
  );
}
function flask(n: number) {
  return (
    <>
      <path
        d="M123 8H165V24L181 35V131Q181 137 175 137H113Q107 137 107 131V35L123 24Z"
        fill={paper}
        stroke={ink}
        stroke-width="3"
      />
      {box(120, 3, 48, 13, gold, 3)}
      <rect x="109" width="70" y={133 - n * 10} height={10 * n} fill={blue} />
      {seq(11).map((i) => (
        <g key={i}>
          {path(`M108 ${133 - i * 10}h${i % 5 === 0 ? 43 : 24}`, ink, 1.9)}
          {i % 10 === 0 && text(i / 10, 90, 139 - i * 10, 18)}
        </g>
      ))}
      {path(`M178 ${133 - n * 10}h34`, accent, 2.5)}
      {text("?", 226, 140 - n * 10, 22)}
    </>
  );
}
function stars(n: number, x: number) {
  const cols = 4;
  return seq(n).map((i) => (
    <g
      key={i}
      transform={`translate(${centered(i % cols, Math.min(n - cols * Math.floor(i / cols), cols), 20, x)} ${18 + Math.floor(i / 4) * 22})`}
    >
      <path
        d="M0-10L3-4L10-3L5 2L6 9L0 6L-6 9L-5 2L-10-3L-3-4Z"
        fill={gold}
        stroke={ink}
        stroke-width="1.4"
      />
    </g>
  ));
}
function stitch(a: number, b: number, c: number) {
  const beads = (n: number, y: number) =>
    seq(n).map((i) => (
      <g key={i}>
        {dot(
          centered(i % 5, Math.min(5, n - 5 * Math.floor(i / 5)), 21, 68),
          y + Math.floor(i / 5) * 22,
          17,
          blue,
        )}
      </g>
    ));
  return (
    <>
      {beads(a, 26)}
      {arrow(132, 26, 160)}
      {seq(b).map((i) => (
        <g key={i}>{flower(centered(i, b, 27, 220), 26, 26)}</g>
      ))}
      {path("M10 53H278", "#83adc4", 2)}
      {beads(c, c > 10 ? 73 : c > 5 ? 83 : 96)}
      {arrow(132, 96, 160)}
      {text("?", 220, 106, 32)}
    </>
  );
}
function lift(a: number, b: number) {
  const move = a - b;
  return (
    <>
      {box(26, 14, 125, 119, "#bed4e3", 6)}
      {box(35, 49, 106, 84, paper, 2)}
      {path("M88 50V132")}
      {box(53, 19, 70, 26, ink, 4)}
      {text(a, 88, 39, 21, paper)}
      {arrow(166, 17, 166, 122)}
      {text(move, 186, 78, 25)}
      {seq(9).map((i) => (
        <g key={i}>
          {box(225, i * 15 + 4, 44, 15, 4 - i === a ? gold : paper, 1)}
          {text(4 - i, 247, 16 + 15 * i, 13)}
        </g>
      ))}
    </>
  );
}
function bag(a: number, b: number, c: number) {
  return seq(c).map((i) => (
    <g transform={`translate(${inRow(i, c, 94)} 0)`} key={i}>
      <path
        d="M-25 9H25L16 30Q56 100 30 128H-30Q-56 100-16 30Z"
        stroke={ink}
        fill="#ffecbe"
        stroke-width="2.5"
      />
      {path("M-21 28H21", accent, 5)}
      {seq(a).map((j) => (
        <g key={j}>
          {dot(
            centered(j % 3, Math.min(3, a - Math.floor(j / 3) * 3), 20, 0),
            50 + Math.floor(j / 3) * 18,
            18,
            blue,
          )}
        </g>
      ))}
      {seq(b).map((j) => (
        <g key={j}>
          {dot(
            centered(j % 3, Math.min(3, b - Math.floor(j / 3) * 3), 20, 0),
            91 + Math.floor(j / 3) * 18,
            18,
            coral,
          )}
        </g>
      ))}
    </g>
  ));
}
function illustration(scene: ReasonScene, seed: number, marked: number[], mixed: boolean) {
  const {
    topic,
    values,
    values: [a = 0, b = 0, c = 0],
  } = scene;
  switch (topic) {
    case "menghitung":
      return cinema(a, seed, marked);
    case "menjumlah":
    case "mengurangi":
      return bus(a, b, topic === "mengurangi");
    case "membandingkan":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{shirt(17 + i * 30, 33, blue)}</g>
          ))}
          {seq(b).map((i) => (
            <g key={i}>{shirt(17 + i * 30, 109, gold)}</g>
          ))}
          {path("M8 71H279", "#7ca5c3", 2)}
        </>
      );
    case "bangun":
      return (
        <>
          {box(137, 81, 14, 58, "#cbdce7", 2)}
          <polygon
            points={
              a === 5
                ? "144,6 207,50 182,113 106,113 81,50"
                : a === 3
                  ? "144,8 205,102 83,102"
                  : "87,19 201,19 201,102 87,102"
            }
            stroke={ink}
            stroke-width="5"
            fill={gold}
            stroke-linejoin="round"
          />
          {text("!", 144, 86, 45)}
        </>
      );
    case "nilai-tempat":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{coin(inRow(i, a, 46), 37, 10)}</g>
          ))}
          {seq(b).map((i) => (
            <g key={i}>{coin(inRow(i, b, 46), 108, 1)}</g>
          ))}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return coinBank(a, b, topic === "kurang-puluhan");
    case "waktu":
      return schoolTime(a, b);
    case "panjang":
      return ruler(a);
    case "perkalian":
      return (
        <>
          {box(17, 3, 254, 138, "#d4f5d9", 18, "#348051")}
          {seq(a).map((i) => (
            <g key={i} data-row="">
              {seq(b).map((j) => (
                <g key={j}>{flower(inRow(i, a, 46), centered(j, b, 33, 72), 31)}</g>
              ))}
            </g>
          ))}
        </>
      );
    case "pembagian":
    case "faktor":
      return kitchen(a, b, topic === "faktor");
    case "pecahan":
      return pie(a, b, 144, 63);
    case "pecahan-senilai":
      return (
        <>
          {pie(a, b, 65, 55)}
          {arrow(129, 72, 157)}
          {pie(0, 8, 222, 55)}
          {dot(222, 72, 36, gold)}
          {text("?", 222, 81, 24)}
        </>
      );
    case "tambah-pecahan":
      return pie(a, b, 144, 65, c);
    case "luas":
    case "keliling":
      return ground(a, b, topic === "keliling");
    case "diagram":
      return dataPicture(a, b);
    case "sudut":
      return route(b);
    case "satuan":
      return (
        <>
          {path("M16 60H272", "#965a18", 8)}
          {seq(a).map((i) => {
            const length = 256 / a;
            return (
              <g key={i}>
                {dot(16 + i * length, 60, 16, gold)}
                {text("1 m", 16 + (i + 0.5) * length, 96, 16)}
              </g>
            );
          })}
          {dot(272, 60, 16, gold)}
          {path("M16 29V17H272V29")}
          {text("?", 144, 40, 20)}
        </>
      );
    case "desimal":
      return flask(a);
    case "volume":
      return cubes(a, b, c);
    case "persen":
      return (
        <>
          {box(258, 56, 15, 32, ink, 4)}
          {box(20, 28, 238, 88, paper, 10)}
          {seq(4).map((i) => (
            <g key={i} data-charge={i < a}>
              {box(28 + 56 * i, 37, 53, 70, i < a ? leaf : pale, 4)}
            </g>
          ))}
          {text("0%", 33, 138, 16)}
          {text("100%", 237, 138, 16)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {path("M51 50V56H237V50M144 50V56")}
          {values.map((n, i) => {
            const x = inRow(i, 3, 93);
            return (
              <g key={i}>
                {stars(n, x)}
                {arrow(x, 56, x, 72)}
                {face(x, 97, 37, i)}
                {text("?", x, 140, 21)}
              </g>
            );
          })}
        </>
      );
    case "perbandingan":
      return stitch(a, b, c);
    case "diskon":
      return (
        <>
          {pencil(37, 29, 128, 22)}
          {text("Rp" + scene.basePrice!.toLocaleString("id-ID"), 104, 67, 22)}
          {box(192, 20, 90, 44, gold, 10)}
          {text("−25%", 237, 50, 22)}
          {seq(4).map((i) => (
            <g key={i}>
              {box(23 + i * 61, 88, 58, 40, i === 3 ? paper : blue, 5)}
              {i === 3 && cross(235, 108, 18)}
            </g>
          ))}
        </>
      );
    case "bilangan-negatif":
      return lift(a, b);
    case "urutan-operasi":
      return bag(a, b, c);
    case "median":
      return (
        <>
          {values.map((n, i) => (
            <g key={i}>{shirt(inRow(i, 5, 55), 40, gold, n)}</g>
          ))}
          {arrow(144, 72, 144, 90)}
          {seq(5).map((i) => (
            <g key={i}>{box(inRow(i, 5, mixed ? 53 : 43) - 19, 101, 38, 37, i === 2 ? gold : paper, 5)}</g>
          ))}
          {text("?", 144, 128, 23)}
        </>
      );
    default:
      throw Error("Ilustrasi belum tersedia untuk " + topic);
  }
}
// Ask for the unknown without telling the child which action to take.
const mixedPrompts: Record<string, string> = {
  pembagian: "Tiap anak dapat berapa kue?",
  median: "Nomor di tengah dari kecil ke besar?",
  keliling: "Berapa panjang seluruh pagar?",
  luas: "Berapa cm² lantai hijau?",
  "rata-rata": "Jika sama banyak, tiap anak punya berapa?",
  diagram: "Berapa buku yang tak punya pensil?",
  "pecahan-senilai": "Kue yang sama. Berapa bagian biru sekarang?",
  "bilangan-negatif": "Lift berhenti di lantai berapa?",
};

type Props = {
  scene: ReasonScene;
  seed: number;
  compact?: boolean;
  interactive?: boolean;
  mixed?: boolean;
  overlay?: ComponentChildren;
};
export function PairPicture({
  scene,
  seed,
  compact = false,
  interactive = false,
  mixed = false,
  overlay,
}: Props) {
  const {
    topic,
    values: [n = 0],
  } = scene;
  const [marked, setMarked] = useState<number[]>([]);
  const [prompt, target] = labels[topic]!;
  const title = (mixed && mixedPrompts[topic]) || prompt;
  const [zoom, setZoom] = useState(false);
  const expandable = compact && interactive;
  return (
    <div
      class="solo-picture pair-picture"
      data-topic={topic}
      data-compact={compact}
      data-zoom={expandable ? zoom : undefined}
    >
      {!compact && <p class="solo-prompt">{title}</p>}
      <div class="pair-stage">
        <svg
          class="solo-art"
          viewBox="0 0 288 144"
          text-anchor="middle"
          fill={ink}
          font-weight="900"
          role="img"
          aria-label={title}
        >
          {illustration(scene, seed, marked, mixed)}
          {mixed && topic === "median" && (
            <>
              {seq(4).map((i) => (
                <g key={i}>{text("<", inRow(i, 4, 53), 126, 16)}</g>
              ))}
            </>
          )}
          {mixed && topic === "membandingkan" && (
            <>
              {arrow(202, 55, 202, 85)}
              {arrow(202, 85, 202, 55)}
              {text("?", 229, 79, 25)}
            </>
          )}
        </svg>
        {overlay}
        {interactive &&
          !compact &&
          topic === "menghitung" &&
          seated(n, seed).map((i) => (
            <button
              class="pair-seat"
              key={i}
              style={{
                left: (inRow(i % 3, 3, 76) / 288) * 100 + "%",
                top: ((24 + Math.floor(i / 3) * 48) / 144) * 100 + "%",
              }}
              type="button"
              aria-pressed={marked.includes(i)}
              aria-label={`Tandai penonton di baris ${Math.floor(i / 3) + 1}, kursi ${(i % 3) + 1}`}
              onClick={() => setMarked(marked.includes(i) ? marked.filter((j) => j !== i) : [...marked, i])}
            />
          ))}
      </div>
      {expandable && (
        <button
          class="pair-zoom"
          type="button"
          aria-expanded={zoom}
          aria-label={zoom ? "Kecilkan gambar" : "Perbesar gambar"}
          onClick={() => setZoom(!zoom)}
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7.5" />
            <path d="M16 16L22 22M6.5 10h7" />
            {!zoom && <path d="M10 6.5v7" />}
          </svg>
        </button>
      )}
      {!compact &&
        target &&
        !(mixed && topic === "menghitung") &&
        !(overlay && (topic === "menjumlah" || topic === "mengurangi")) && (
          <div class="solo-sign">
            {mixed && ["pecahan", "pecahan-senilai", "tambah-pecahan"].includes(topic) && (
              <svg aria-hidden="true" width="44" height="24" viewBox="0 0 48 24">
                {dot(13, 12, 19, blue)}
                {topic === "tambah-pecahan" && dot(35, 12, 19, gold)}
              </svg>
            )}
            {mixed && topic === "rata-rata" ? "? = ? = ?" : target}
          </div>
        )}
    </div>
  );
}
