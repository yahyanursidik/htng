import type { Question } from "../../learning/curriculum/engine";
import { secondEvent } from "../../learning/two-step-story";
import { detective, showAmounts, type DetectiveQuestion } from "../../learning/detective-story";
import { lessonScene } from "./reason-scene";
import { exampleStrokes, markedEvidence, seated, pondPoint, type Point, type Stroke } from "./marked-work";

// A price, gift or request may be above or below the main picture.
// Keep continuous scenes together where the arrows cross between objects.
const connected = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "pembagian",
  "pecahan",
  "desimal",
  "rata-rata",
]);
export const freeScene = (q: Question) => ({
  ...lessonScene(q),
  object: undefined,
  story: true,
  unprompted: detective(q)
    ? {
        height: 248,
        numberRow: showAmounts(q),
        facts: q.clues.above ? 104 : 0,
        change: q.clues.above ? -144 : 0,
      }
    : !connected.has(q.lessonId) && Math.floor(q.seed / 7) % 2
      ? { facts: 76, change: -144 }
      : { facts: 0, change: 0 },
});

const units = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "membandingkan",
  "bangun",
  "nilai-tempat",
  "pembagian",
  "perkalian",
  "diagram",
  "luas",
  "perbandingan",
  "urutan-operasi",
]);

// These positions belong to the objects, not visible drop zones. The
// quantity on a price tag, for instance, is one fact, not 2,000 targets.
export function eventMarks(q: Question): Point[] {
  const { kind, amount } = secondEvent(q);
  if (q.lessonId === "median") return [[85, 182]];
  if (q.lessonId === "rata-rata")
    return [51, 144, 237].flatMap((x) =>
      Array.from({ length: amount }, (_, i): Point => [x + (i - (amount - 1) / 2) * 34, 184]),
    );
  if (q.lessonId === "faktor")
    return [
      [144, 165],
      [144, 199],
    ];
  if (kind === "copies")
    return [
      [94, 182],
      [194, 182],
    ];
  if (kind === "split") return [[144, 182]];
  const n = units.has(q.lessonId) ? amount : 1;
  const center =
    q.lessonId === "menjumlah"
      ? 179
      : q.lessonId === "mengurangi"
        ? 203
        : q.lessonId === "menghitung"
          ? 186
          : 119;
  return Array.from({ length: n }, (_, i) => [center + 42 * (i - (n - 1) / 2), 182]);
}

export function eventStrokes(q: Question): Stroke[] {
  const { kind } = secondEvent(q);
  return eventMarks(q).map(([x, y]) =>
    kind === "out" || kind === "split"
      ? [
          [x - 13, y + 13],
          [x + 13, y - 13],
        ]
      : [[x, y]],
  );
}

function shift(line: Stroke, offset: number): Stroke {
  return offset ? line.map(([x, y]) => [x, y + offset]) : line;
}
export function localInk(strokes: Stroke[], layout: { facts: number; change: number }) {
  return strokes.map((line) => {
    const y = line[0]![1] - layout.facts;
    return shift(line, -(y >= 0 && y < 144 ? layout.facts : layout.change));
  });
}
export function sampleWork(q: Question) {
  const scene = freeScene(q);
  const { facts, change } = scene.unprompted;
  return [
    ...exampleStrokes(scene, q.seed).map((line) => shift(line, facts)),
    ...(detective(q) ? factStrokes(q) : eventStrokes(q)).map((line) => shift(line, change)),
  ];
}

function indicated(stroke: Stroke, [x, y]: Point, remove: boolean) {
  const [u, v] = stroke[0]!;
  const [a, b] = stroke.at(-1)!;
  if (!remove)
    return stroke.every(([cx, cy]) => Math.hypot(cx - x, cy - y) <= 21) && Math.hypot(a - u, b - v) <= 13;
  // A stroke crosses the object. A tap, a long sweep through the scene or
  // a mark that starts and ends on the same side is not a removal.
  const distance = Math.hypot(a - u, b - v);
  return (
    distance >= 15 &&
    distance <= 68 &&
    Math.hypot((a + u) / 2 - x, (b + v) / 2 - y) < 16 &&
    (a - x) * (u - x) + (b - y) * (v - y) < 0
  );
}

export function picturedPlan(q: Question, strokes: Stroke[]) {
  if (!strokes.length || strokes.some((line) => !line.length)) return false;
  if (detective(q)) return detectiveEvidence(q, strokes).complete;
  const scene = freeScene(q);
  strokes = localInk(strokes, scene.unprompted);
  const base = strokes.filter((line) => line[0]![1] < 144);
  const extra = strokes.filter((line) => line[0]![1] >= 144);
  if (!markedEvidence(scene, q.seed, base)) return false;
  let marks = eventMarks(q);
  // The question asks for one child’s share. One complete gift or all
  // three matching gifts are equally good evidence.
  if (q.lessonId === "rata-rata" && extra.length === marks.length / 3) {
    const index = marks.findIndex((p) => indicated(extra[0]!, p, false));
    if (index < 0) return false;
    const start = index - (index % extra.length);
    marks = marks.slice(start, start + extra.length);
  }
  if (marks.length !== extra.length) return false;
  const { kind } = secondEvent(q);
  // A child can remove fish from the tank before counting the ones in
  // the bag. Each fish crossed out still needs a fish already counted.
  if (q.lessonId === "menjumlah") {
    let available = 0;
    for (const line of strokes) {
      available += line[0]![1] < 144 ? 1 : -1;
      if (available < 0) return false;
    }
  } else if (kind !== "in" && strokes.indexOf(extra[0]!) < strokes.lastIndexOf(base.at(-1)!)) return false;
  if (
    extra.some((line, i) =>
      extra
        .slice(0, i)
        .some((other) => Math.hypot(line[0]![0] - other[0]![0], line[0]![1] - other[0]![1]) < 3),
    )
  )
    return false;
  return extra.every((stroke) => {
    const i = marks.findIndex((at) => indicated(stroke, at, kind === "out" || kind === "split"));
    if (i < 0) return false;
    marks.splice(i, 1);
    return true;
  });
}

// Positions are shared with the illustration. There are no buttons on the
// quantities and no answer is entered as a side effect of a mark.
export interface FactPoint {
  side: 0 | 1;
  x: number;
  y: number;
  size: number;
}
const countable = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "membandingkan",
  "bangun",
  "pembagian",
  "perkalian",
  "nilai-tempat",
  "urutan-operasi",
  "rata-rata",
  "perbandingan",
  "luas",
]);
export const exchange = new Set([
  "nilai-tempat",
  "perkalian",
  "tambah-puluhan",
  "kurang-puluhan",
  "urutan-operasi",
  "pecahan-senilai",
  "tambah-pecahan",
]);

// The tag and the objects present the same fact. A child may mark the
// whole quantity or count the individual objects instead.
export function figurePoints(q: DetectiveQuestion, group: FactPoint): FactPoint[] {
  const { side, x } = group;
  const n = side === q.clues.side ? q.event.amount : q.clues.extra;
  if (!countable.has(q.lessonId)) return [{ ...group, y: 39, size: 44 }];
  const rows = n > 2 ? 2 : 1;
  const moves = exchange.has(q.lessonId);
  const size = rows === 2 ? 26 : n === 1 ? 39 : moves ? 29 : 35;
  const center = x + (moves ? -3 : q.clues.mode === "teams" ? 9 : 0);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / 2),
      cols = Math.min(2, n - 2 * row);
    return { side, x: center + ((i % 2) - (cols - 1) / 2) * size, y: 40 + (row - (rows - 1) / 2) * 27, size };
  });
}
export function factPoints(q: DetectiveQuestion): FactPoint[] {
  if (showAmounts(q))
    return [
      { side: 0, x: 72, y: 84, size: 48 },
      { side: 1, x: 216, y: 84, size: 48 },
    ];
  const { side, extra, seed } = q.clues;
  const groups: (0 | 1)[] = [];
  for (const i of [0, 1] as const) {
    for (let j = 0; j < (i === side ? q.event.amount : extra); j++) groups.push(i);
  }
  let state = (seed + q.seed) >>> 0;
  for (let i = groups.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = Math.floor((state / 4294967296) * (i + 1));
    [groups[i], groups[swap]] = [groups[swap]!, groups[i]!];
  }
  const moves = exchange.has(q.lessonId);
  const gap = Math.min(51, (moves ? 183 : 238) / groups.length);
  return groups.map((side, i) => ({
    side,
    x: (moves ? 98 : 144) + (i - (groups.length - 1) / 2) * gap,
    y: 57 + (i % 2 ? 6 : -6),
    size: Math.min(45, gap - 1),
  }));
}
function factStrokes(q: DetectiveQuestion): Stroke[] {
  return factPoints(q)
    .filter((p) => p.side === q.clues.side)
    .flatMap((p) => (showAmounts(q) ? figurePoints(q, p) : [p]))
    .map((p) => [[p.x, p.y + 144]]);
}

function touched(q: DetectiveQuestion, line: Stroke, points: FactPoint[]) {
  const [x, y] = line[0]!,
    [u, v] = line.at(-1)!;
  const cx = (x + u) / 2,
    cy = (y + v) / 2 - 144;
  if (showAmounts(q) && cy >= 68 && cy <= 102)
    return points.find((p) => p.y === 84 && Math.abs(p.x - cx) <= 58);
  let nearest: FactPoint | undefined,
    best = Infinity;
  for (const p of points) {
    if (showAmounts(q) && p.y === 84) continue;
    const distance = Math.hypot(p.x - cx, p.y - cy);
    if (distance < best && distance <= Math.max(16, p.size / 2 + 3)) {
      nearest = p;
      best = distance;
    }
  }
  return nearest;
}

export const frogPoints = (q: DetectiveQuestion) =>
  q.lessonId === "menghitung" ? seated(9, q.seed).slice(q.model.values[0]!).map(pondPoint) : [];
// A deliberate strike through an unused object can mean “leave this
// out”. Never treat an ambiguous stroke as proof of a misconception.
export function detectiveEvidence(q: DetectiveQuestion, lines: Stroke[]) {
  const scene = freeScene(q);
  const strokes = localInk(lines, scene.unprompted);
  const frogs = frogPoints(q);
  const base = strokes.filter((s) => s[0]![1] < 144 && !frogs.some((p) => indicated(s, p, true)));
  const pond = base.some((s) => frogs.some((p) => indicated(s, p, false)));
  const changes = strokes.filter((s) => s[0]![1] >= 144);
  const tags = showAmounts(q) ? factPoints(q) : [];
  const figures = tags.length ? tags.flatMap((p) => figurePoints(q, p)) : factPoints(q);
  const points = [...tags, ...figures],
    seen = new Set<FactPoint>();
  const required = figures.filter((p) => p.side === q.clues.side);
  let included = pond,
    ambiguous = false;
  for (const line of changes) {
    const p = touched(q, line, points);
    const [x, y] = line[0]!,
      [u, v] = line.at(-1)!;
    const length = Math.hypot(u - x, v - y);
    const tap = length <= 13 && line.every(([a, b]) => Math.hypot(a - x, b - y) <= 15);
    const cut =
      length >= 15 &&
      length <= (showAmounts(q) ? 138 : 62) &&
      line.every(([a, b]) => Math.hypot(a - x, b - y) <= length + 10);
    if (!p) {
      ambiguous = true;
      continue;
    }
    if (p.side !== q.clues.side) {
      if (tap) included = true;
      else if (!cut) ambiguous = true;
    } else if (tap || (cut && length < 68 && (q.event.kind === "out" || q.event.kind === "split"))) {
      if (seen.has(p)) ambiguous = true;
      seen.add(p);
    } else ambiguous = true;
  }
  const baseOK = markedEvidence(scene, q.seed, base);
  const counted = required.every((p) => seen.has(p));
  const tagged = tags.some((p) => seen.has(p));
  const complete = baseOK && !included && !ambiguous && (counted || (tagged && seen.size === 1));
  return { included, complete, baseOK, pond };
}
