import type { ReasonScene } from "./reason-scene";

// Coordinates are in PairPicture's 288 × 144 viewBox. The drawing and the
// recogniser share the placement rules. No target zones are shown to a child.
export type Point = [number, number];
export type Stroke = Point[];
export type Mark = { at: Point; radius: number };
const mark = (x: number, y: number, radius = 16): Mark => ({ at: [x, y], radius });
const times = <T>(n: number, fn: (i: number) => T) => Array.from({ length: n }, (_, i) => fn(i));
const mid = (i: number, n: number, gap: number, x = 144) => x + (i - (n - 1) / 2) * gap;
const seats = [4, 0, 7, 2, 6, 1, 8, 3, 5];
export const pondPoint = (i: number): Point => [mid(i % 3, 3, 76), 24 + Math.floor(i / 3) * 48];
export function seated(n: number, seed: number) {
  return seats.slice(0, n).map((i) => (i + (seed % 9)) % 9);
}
export function busPeople(count: number, outside = false) {
  return times(count, (i) =>
    outside
      ? mark(mid(i % 2, Math.min(2, count), 34, 249), 35 + Math.floor(i / 2) * 39, 19)
      : mark(mid(i, count, Math.min(144 / count, 44), 87), 47, Math.min(22, 75 / count)),
  );
}

function sectors(n: number, total: number, x: number) {
  const r = total === 8 ? 39 : 43;
  return times(n, (i) => {
    const angle = ((i + 0.5) * 2 * Math.PI) / total;
    return mark(x + r * Math.sin(angle), 72 - r * Math.cos(angle), total === 12 ? 12 : total === 8 ? 15 : 26);
  });
}

// Chocolate, toast and party cake are cut into equal rectangles.
export function cakePieces(total: number) {
  const columns = total / 2,
    dx = total === 4 ? 52 : total === 8 ? 46 : 39;
  return times(total, (i) =>
    mark(mid(i % columns, columns, dx), i < columns ? 47 : 97, Math.min(dx / 2, 25)),
  );
}

export function pictureMarks(scene: ReasonScene, seed: number): Mark[] {
  const {
    topic,
    values: [a = 0, b = 0, c = 0],
  } = scene;
  if (scene.story && (topic === "pecahan" || topic === "tambah-pecahan" || topic === "pecahan-senilai")) {
    const half = topic === "pecahan-senilai";
    return cakePieces(half ? 8 : b).slice(0, half ? 2 * a : a + c);
  }
  switch (topic) {
    case "menghitung":
      return seated(a, seed).map((i) => mark(...pondPoint(i), 23));
    case "menjumlah":
      return [...busPeople(a), ...busPeople(b, true)];
    case "mengurangi":
      return busPeople(a - b);
    case "membandingkan":
      return times(b - a, (i) => mark(17 + (a + i) * 30, 109, 16));
    case "diagram":
      return times(b - a, (i) => mark(22 + (a + i) * 31, 104, 16));
    case "bangun": {
      const corners: Point[] =
        a === 3
          ? [
              [144, 8],
              [205, 102],
              [83, 102],
            ]
          : a === 5
            ? [
                [144, 6],
                [207, 50],
                [182, 113],
                [106, 113],
                [81, 50],
              ]
            : [
                [87, 19],
                [201, 19],
                [201, 102],
                [87, 102],
              ];
      return corners.map(([x, y], i) => {
        const [u, v] = corners[(i + 1) % corners.length]!;
        return mark((x + u) / 2, (y + v) / 2, 28);
      });
    }
    case "nilai-tempat":
      return [
        ...times(a, (i) => mark(mid(i, a, 46), 37, 21)),
        ...times(b, (i) => mark(mid(i, b, 46), 108, 21)),
      ];
    case "panjang":
      return times(a, (i) => mark(67 + i * 22, 75, 12));
    case "perkalian":
      return times(a * b, (i) => mark(mid(Math.floor(i / b), a, 46), mid(i % b, b, 33, 72), 17));
    case "pecahan":
      return sectors(a, b, 144);
    case "tambah-pecahan":
      return sectors(a + c, b, 144);
    case "pecahan-senilai":
      return sectors(a * 2, 8, 222);
    case "keliling": {
      const x = 149 - a * 12.5,
        y = 64 - b * 12.5;
      return [0, 1].flatMap((edge) => [
        ...times(a, (i) => mark(x + 12.5 + 25 * i, y + b * 25 * edge, 13)),
        ...times(b, (i) => mark(x + a * 25 * edge, y + 12.5 + 25 * i, 13)),
      ]);
    }
    case "luas":
      return times(a * b, (i) => mark(mid(i % a, a, 25, 149), mid(Math.floor(i / a), b, 25, 64), 14));
    case "volume": {
      const u = Math.min(23, 108 / ((a + b) * 0.46 + c));
      const project = (i: number, j: number, k: number) =>
        mark(144 + (i - j - (a - b) / 2) * u, 11 + (0.46 * (i + j) + k) * u, Math.min(10, u * 0.56));
      // Count a whole top layer, then indicate one column of its layers.
      return [
        ...times(a * b, (i) => project((i % a) + 0.5, Math.floor(i / a) + 0.5, 0)),
        ...times(c, (i) => project(a, b - 0.5, i + 0.5)),
      ];
    }
    case "urutan-operasi":
      return times(c, (i) =>
        [a, b].flatMap((n, row) =>
          times(n, (j) =>
            mark(
              mid(j % 3, Math.min(3, n - 3 * Math.floor(j / 3)), 20, mid(i, c, 94)),
              (row ? 91 : 50) + Math.floor(j / 3) * 18,
              10,
            ),
          ),
        ),
      ).flat();
    case "desimal":
      return times(a, (i) => mark(144, 128 - i * 10, 5.5));
    case "perbandingan":
      // Mark the last bead of each complete repeat of the original pattern.
      return times(c / a, (i) => {
        const last = (i + 1) * a - 1;
        return mark(
          mid(last % 5, Math.min(5, c - 5 * Math.floor(last / 5)), 21, 68),
          (c > 10 ? 73 : c > 5 ? 83 : 96) + Math.floor(last / 5) * 22,
          11,
        );
      });
    case "sudut":
      return [mark(214, 32, 20), mark(214, 114, 20), mark(74, 114, 20)].slice(0, b);
    case "persen":
      return times(a, (i) => mark(54 + 56 * i, 72, 27));
    case "satuan":
      return times(a, (i) => mark(16 + ((i + 0.5) * 256) / a, 60, 23));
    case "diskon":
      return times(3, (i) => mark(52 + i * 61, 108, 22));
    case "bilangan-negatif":
      return times(a - b, (i) => mark(247, 11.5 + (5 - a + i) * 15, 9));
    case "median":
      return [...scene.values]
        .sort((x, y) => x - y)
        .map((n) => mark(mid(scene.values.indexOf(n), 5, 55), 40, 25));
    default:
      return [];
  }
}

type Route = { from: Mark; to: Mark };
const near = ([x, y]: Point, { at: [u, v], radius }: Mark) => Math.hypot(u - x, v - y) <= radius;

// One transfer for each item. The order and the choice of recipient are
// the child's. All recipients must end up with the same share.
export function distribution(scene: ReasonScene) {
  const [total = 0, groups = 1] = scene.values;
  const food = times(total, (i) =>
    mark(
      mid(i % 10, Math.min(10, total - 10 * Math.floor(i / 10)), 25),
      total <= 10 ? 31 : 18 + Math.floor(i / 10) * 25,
      12.4,
    ),
  );
  const recipients = times(groups, (i) =>
    scene.topic === "pembagian"
      ? mark(mid(i, groups, 55), 107, 27)
      : mark(144, 84 + ((i + 0.5) * 58) / groups - 1, 58 / (2 * groups)),
  );
  return { food, recipients };
}
export function transfers(scene: ReasonScene, strokes: Stroke[]) {
  const { food, recipients } = distribution(scene);
  const shares = recipients.map(() => 0);
  const row = scene.topic === "faktor";
  const moves = strokes.map((line) => {
    if (line.length < 2) return;
    const first = line[0]!,
      last = line.at(-1)!;
    const [from, to] = first[1] < last[1] ? [first, last] : [last, first];
    const item = food.findIndex((target) => near(from, target));
    const child = recipients.findIndex((target) => near(row ? [144, to[1]] : to, target));
    if (item < 0 || child < 0 || (row && (to[0] < 57 || to[0] > 231))) return;
    const [cake] = food.splice(item, 1);
    const slot = shares[child]!++;
    return { from: cake!.at, center: recipients[child]!.at, child, slot };
  });
  return { moves, shares };
}
function shared(scene: ReasonScene, strokes: Stroke[]) {
  if (strokes.length !== scene.values[0]) return false;
  const { moves, shares } = transfers(scene, strokes);
  return moves.every(Boolean) && shares.every((n) => n === shares[0]);
}

// Keep the original jersey numbers readable. The row mirrors the child's
// tap order, including any errors. It never sorts the data for them.
export function jerseyAt(stroke: Stroke, values: number[]) {
  const [x, y] = stroke[0]!;
  if (stroke.some(([u, v]) => Math.hypot(u - x, v - y) > 14)) return;
  const index = values.findIndex((_, i) => near([x, y], mark(mid(i, 5, 55), 40, 25)));
  return values[index];
}

function routes({ topic, values, values: [a = 0, b = 0] }: ReasonScene): Route[] {
  if (topic === "tambah-puluhan" || topic === "kurang-puluhan") {
    const box = mark(72, 70, 53),
      coin = mark(248, 68, 37);
    return topic === "tambah-puluhan" ? [{ from: coin, to: box }] : [{ from: box, to: coin }];
  }
  if (topic === "rata-rata") {
    const source = values.indexOf(Math.max(...values));
    return values.flatMap((_, i) =>
      i === source ? [] : [{ from: mark(mid(source, 3, 93), 27, 42), to: mark(mid(i, 3, 93), 27, 42) }],
    );
  }
  if (topic === "waktu") {
    const n = b - a;
    return times(n, (i) => ({
      from: mark(62 + (i * 164) / n, 96, 25),
      to: mark(62 + ((i + 1) * 164) / n, 96, 25),
    }));
  }
  return [];
}

// Reuse the same picture coordinates when demonstrating a *different*
// question. The demonstration never appends to the learner's drawing.
export function exampleStrokes(scene: ReasonScene, seed: number): Stroke[] {
  if (scene.topic === "pembagian" || scene.topic === "faktor") {
    const { food, recipients } = distribution(scene);
    return food.map((item, i) => {
      const index = Math.floor((i * recipients.length) / food.length);
      const target = recipients[index]!;
      const slot = i % (food.length / recipients.length);
      return [item.at, scene.topic === "faktor" ? [85 + 32 * slot, target.at[1]] : target.at];
    });
  }
  const joins = routes(scene);
  if (joins.length)
    return joins.map(({ from, to }) =>
      scene.topic === "waktu" ? [from.at, [(from.at[0] + to.at[0]) / 2, 61], to.at] : [from.at, to.at],
    );
  return pictureMarks(scene, seed).map(({ at }) => [at]);
}

// A tap anywhere across a level belongs to the same horizontal band.
function rowPoint(topic: string, [x, y]: Point): Point {
  if (topic === "desimal" && x >= 108 && x <= 180) return [144, y];
  if (topic === "bilangan-negatif" && x >= 225 && x <= 269) return [247, y];
  return [x, y];
}

// Leave the printed value visible beneath a tap. Only move the ink on
// labelled objects. Evaluation still uses the actual contact point.
export function visibleDot(scene: ReasonScene, point: Point): Point {
  const [x, y] = point;
  if (scene.topic === "bilangan-negatif" && x >= 225 && x <= 269) return [262, y];
  if (scene.topic === "nilai-tempat") {
    const coin = pictureMarks(scene, 0).find((target) => near(point, target));
    if (coin) return [coin.at[0] + 13, coin.at[1] - 13];
  }
  return point;
}

// Only a one-to-one set of deliberate marks counts. A long line through
// several objects, a random scribble or a bare total is not a verified method.
export function markedEvidence(scene: ReasonScene, seed: number, strokes: Stroke[]) {
  if (scene.topic === "pembagian" || scene.topic === "faktor") return shared(scene, strokes);
  const lines = routes(scene);
  if (lines.length) {
    if (strokes.length !== lines.length) return false;
    return strokes.every((stroke) => {
      if (stroke.length < 2) return false;
      const index = lines.findIndex(({ from, to }) => near(stroke[0]!, from) && near(stroke.at(-1)!, to));
      if (index < 0) return false;
      lines.splice(index, 1);
      return true;
    });
  }
  const remaining = pictureMarks(scene, seed);
  if (!remaining.length || remaining.length !== strokes.length) return false;
  // In an unmarked diagram every quarter is interchangeable. A list
  // ordered from long times to short times also preserves the median.
  if (scene.unprompted && scene.topic === "diskon") remaining.push(mark(235, 108, 22));
  if (
    scene.unprompted &&
    scene.topic === "median" &&
    strokes[0]?.[0] &&
    near(strokes[0][0], remaining.at(-1)!)
  )
    remaining.reverse();
  const placed: Point[] = [];
  return strokes.every((stroke) => {
    if (!stroke.length) return false;
    const [x, y] = stroke[0]!;
    if (stroke.some(([u, v]) => Math.hypot(u - x, v - y) > 14)) return false;
    const candidates = scene.topic === "median" ? remaining.slice(0, 1) : remaining;
    const point = rowPoint(scene.topic, [x, y]);
    if (placed.some(([u, v]) => Math.hypot(u - point[0], v - point[1]) < 2)) return false;
    placed.push(point);
    let index = -1;
    let best = Infinity;
    candidates.forEach(({ at: [u, v], radius }, i) => {
      const distance = Math.hypot(point[0] - u, point[1] - v);
      if (distance <= radius && distance < best) {
        best = distance;
        index = i;
      }
    });
    if (index < 0) return false;
    remaining.splice(index, 1);
    return true;
  });
}
