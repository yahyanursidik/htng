import type { Calculation, Operation } from "./engine";
import { fact, type Fact } from "../tables/engine";
import { caption, counts, story } from "../tables/teaching";
import type { Story, Frame } from "../curriculum/story";
import { cues } from "../../lib/calculator-speech";

export type Scene =
  | { kind: "apples"; item: Fact }
  | { kind: "blocks"; tens: number; ones: number; other?: number; sign?: string }
  | { kind: "jump"; from: number; to: number; at: number }
  | { kind: "rows"; rows: number; each: number; lit: number }
  | { kind: "share"; total: number; groups: number; per: number; split: boolean }
  | { kind: "grid"; start: number; filled: number; size: number; scale: number }
  | { kind: "symbols"; label: string; math: string };
interface Beat extends Frame {
  scene: Scene;
  spoken: string;
}
interface CalcStory extends Story {
  first: Scene;
  frames: Beat[];
}
const asNumber = (s: string) => Number(s.replace("−", "-").replace(",", "."));
const digits = (n: number) => String(n).replace("-", "−");

export function calculationStory(
  first: string,
  op: Operation,
  second: string,
  result: Calculation,
): CalcStory {
  // The exact result always comes from the rational engine. Only small, bounded
  // counts are ever converted to collections of objects.
  const a = asNumber(first),
    b = asNumber(second),
    end = result.exact;
  const whole = Number.isInteger(a) && Number.isInteger(b);
  const positive = a >= 0 && b >= 0;
  const sum = op === "add",
    taking = op === "subtract";
  const frames: Beat[] = [];
  const equation = result.expression + " = " + end;
  function beat(scene: Scene, value: string | number, words: string, spoken = words, skipCount = false) {
    frames.push({ scene, value: String(value), words, spoken, skipCount });
  }
  const finish = (first: Scene, cue: string, action = "Satu langkah"): CalcStory => ({
    first,
    cue,
    action,
    equation,
    frames,
  });
  const row = taking ? a - b : op === "divide" ? a / b : a;
  if (whole && positive && b <= 10 && Number.isInteger(row) && row >= 0 && row <= 10) {
    const item = fact(
      ({ add: "tambah", subtract: "kurang", multiply: "kali", divide: "bagi" } as const)[op],
      b,
      row,
    );
    const scene = { kind: "apples" as const, item };
    const path = counts(item);
    path.forEach((n, i) => {
      const cue =
        i === 0 ? (op === "divide" ? cues.each : op === "multiply" ? cues.group : cues.start) : "";
      beat(
        scene,
        n,
        caption(item, i + 1),
        path.length === 1
          ? cues.result + " " + end
          : i === path.length - 1
            ? (op === "divide" ? cues.each : cues.result) + " " + end
            : cue + " " + n,
      );
    });
    return finish(scene, story(item));
  }
  if ((sum || taking) && whole && positive && a <= 99 && b <= 99 && (sum || a >= b)) {
    const tens = Math.floor(a / 10),
      ones = a % 10,
      bars = Math.floor(b / 10),
      units = b % 10;
    const blocks = (tens: number, ones: number): Scene => ({ kind: "blocks", tens, ones });
    const start: Scene = { kind: "blocks", tens, ones, other: b, sign: sum ? "+" : "−" };
    if (sum) {
      const t = tens + bars,
        u = ones + units;
      beat(
        blocks(t, u),
        "",
        `Gabungkan. Ada ${t} puluhan dan ${u} satuan.`,
        `${t} puluhan dan ${u} satuan`,
        true,
      );
      if (u >= 10) beat(blocks(t + 1, u - 10), "", cues.trade + ".", cues.trade, true);
    } else {
      const open = Number(ones < units);
      if (open) beat(blocks(tens - 1, ones + 10), a, `${cues.open}. Nilainya tetap ${a}.`, cues.open);
      if (units)
        beat(
          blocks(tens - open, ones + open * 10 - units),
          a - units,
          `Ambil ${units} satuan. Tinggal ${a - units}.`,
          `${a} − ${units} = ${a - units}`,
        );
      if (bars)
        beat(
          blocks(tens - open - bars, ones + open * 10 - units),
          "",
          `Ambil ${bars} puluhan.`,
          `${a - units} − ${bars * 10}`,
          true,
        );
    }
    const total = Number(end),
      t = Math.floor(total / 10),
      u = total % 10;
    beat(
      blocks(t, u),
      end,
      `${t} puluhan dan ${u} satuan jadi ${end}.`,
      `${t} puluhan dan ${u} satuan = ${end}`,
    );
    return finish(start, "Satu batang biru berisi sepuluh kotak.");
  }
  if ((sum || taking) && whole && Math.abs(a) <= 15 && Math.abs(b) <= 12) {
    const to = asNumber(end),
      dir = Math.sign(to - a);
    const jump = (at: number): Scene => ({ kind: "jump", from: a, to, at });
    beat(
      jump(a),
      digits(a),
      taking && b < 0 ? cues.reverse + "." : cues.start + " " + digits(a) + ".",
      taking && b < 0 ? cues.reverse : cues.start + " " + digits(a),
    );
    for (let i = 1; i <= Math.abs(b); i++) {
      const n = digits(a + i * dir),
        move = dir < 0 ? cues.left : cues.right;
      beat(jump(a + i * dir), n, move + ". " + n + ".", i === 1 ? move + ". " + n : n);
    }
    return finish(jump(a), "Lihat angka awal. Ikuti lompatan berikutnya.", "Lompat");
  }
  if (
    (sum || taking) &&
    positive &&
    (sum || a >= b) &&
    !whole &&
    a + b <= 3 &&
    [a, b].every((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-7)
  ) {
    const scale = [a, b].every((n) => Number.isInteger(n * 10)) ? 10 : 100;
    const start = Math.round(a * scale),
      amount = Math.round(b * scale),
      target = start + (sum ? amount : -amount);
    const grid = (filled: number): Scene => ({
      kind: "grid",
      start,
      filled,
      size: Math.max(start, target),
      scale,
    });
    beat(
      grid(start),
      "",
      `Satu papan berisi ${scale} kotak. Ada ${start} kotak berwarna.`,
      `${start} kotak`,
      true,
    );
    const gap = sum ? scale - (start % scale) : start % scale;
    if (gap && gap < amount)
      beat(
        grid(start + (sum ? gap : -gap)),
        "",
        `${sum ? "Tambah" : "Ambil"} ${gap} kotak dulu.`,
        `${start} ${sum ? "+" : "−"} ${gap}`,
        true,
      );
    beat(
      grid(target),
      "",
      `${target} kotak berwarna. Satu papan penuh berarti satu utuh.`,
      `${target} kotak`,
      true,
    );
    beat(grid(target), end, `${target}/${scale} = ${end}`, `${target} per ${scale} = ${end}`);
    return finish(grid(start), `Satu papan utuh dibagi menjadi ${scale} kotak.`);
  }
  if (op === "multiply" && positive && whole && a * b <= 120 && a <= 24 && b <= 12 && a && b) {
    const rows = Math.min(a, b),
      each = Math.max(a, b);
    const picture = (lit: number): Scene => ({ kind: "rows", rows, each, lit });
    for (let i = 1; i <= rows; i++)
      beat(
        picture(i),
        i * each,
        `${i} baris berisi ${each}. Ada ${i * each} kotak.`,
        i === 1 ? `${each} kotak` : i === rows ? `${rows} × ${each} = ${end}` : String(i * each),
      );
    return finish(picture(0), `Ada ${rows} baris. Tiap baris berisi ${each} kotak.`, "Satu baris");
  }
  if (op === "divide" && positive && whole && b <= 10 && a <= 60 && Math.floor(a / b) <= 12) {
    const full = Math.floor(a / b),
      left = a % b;
    const share = (per: number, split = false): Scene => ({
      kind: "share",
      total: a,
      groups: b,
      per,
      split,
    });
    for (let i = 1; i <= full; i++)
      beat(share(i), i, `Tiap kelompok mendapat ${i}.`, i === 1 ? cues.equal : String(i));
    if (left) {
      beat(
        share(full),
        "",
        `Tersisa ${left}. Bagi setiap sisa jadi ${b} bagian.`,
        `Sisa ${left}. ${cues.split}.`,
        true,
      );
      beat(
        share(full, true),
        end,
        `Tiap kelompok mendapat ${full} utuh dan ${left}/${b}.`,
        `${full} + ${left}/${b} = ${end}`,
      );
    }
    return finish(share(0), `Bagikan sama banyak ke ${b} kelompok.`, "Bagikan");
  }
  // For very large/fractional numbers use the same digit decomposition as the
  // written solution. Never round a repeating decimal to display an equality.
  const symbols = (label: string, math: string): Scene => ({ kind: "symbols", label, math });
  for (const step of result.steps.slice(0, -1)) {
    beat(symbols(step.title, step.equation), "", step.explanation, step.equation, true);
  }
  beat(symbols("Hasil tepat", end), end, "Kedua sisi sama nilainya.", cues.result + " " + end);
  return finish(
    symbols("Mulai", result.expression),
    "Ikuti perubahan angka satu langkah demi satu langkah.",
  );
}
