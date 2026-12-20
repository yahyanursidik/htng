import type { ReasonScene } from "./reason-scene";
import { Cue } from "./MethodPreview";
import {
  piece,
  seq,
  centered,
  ink,
  blue,
  gold,
  accent,
  pale,
  cross,
  ring,
  box,
  dot,
  text,
  path,
  trace,
} from "./MethodArt";
import { methodSketch } from "./ReasonModels";

function counting(scene: ReasonScene, how: "once" | "twice" | "first", review: boolean) {
  const n = scene.values[0]!,
    gap = Math.min(43, 208 / (n + Number(how === "twice")));
  const attempts = how === "first" ? 1 : n + Number(how === "twice");
  const x = (i: number) => centered(i, n, gap) + (how === "twice" && i > 0 ? gap * 0.5 : 0);
  return (
    <>
      {review && how !== "once" && (
        <rect
          data-gap={how === "twice" ? "double" : "skipped"}
          x={(how === "twice" ? centered(0, attempts, gap) : x(1)) - gap * 0.48}
          y={3}
          width={gap * (how === "twice" ? 1.96 : n - 1.04)}
          height={how === "twice" ? 76 : 43}
          rx={8}
          fill="#ffedb9"
          stroke="#945000"
          stroke-width={2}
          stroke-dasharray="5 3"
        />
      )}
      {seq(n).map((i) => (
        <g key={i}>
          <Cue
            at={how === "first" ? 1 : i + 1 + (how === "twice" && i > 0 ? 1 : 0)}
            kind={how === "first" && i > 0 ? "fade" : "point"}
          >
            {piece(scene, x(i), 24, gap * 0.87)}
          </Cue>
          {how === "first" && i > 0 && (
            <Cue at={1}>
              <circle
                cx={x(i)}
                cy="24"
                r={gap * 0.45}
                stroke={ink}
                stroke-width="1.6"
                fill="none"
                stroke-dasharray="4 3"
              />
            </Cue>
          )}
        </g>
      ))}
      {seq(attempts).map((i) => {
        const source = how === "twice" ? Math.max(0, i - 1) : i;
        const dest = how === "twice" ? centered(i, attempts, gap) : x(source);
        return (
          <Cue key={i} at={i + 1}>
            {path(`M${x(source)} ${24 + gap * 0.44}L${dest} 53`, accent, 2)}
            {dot(dest, 63, Math.min(24, gap * 0.82), pale)}
            {text(
              i === attempts - 1 && attempts > 1 && scene.confirmedNumber === undefined ? "?" : i + 1,
              dest,
              69,
              Math.min(18, gap * 0.76),
            )}
          </Cue>
        );
      })}
    </>
  );
}

function combine(scene: ReasonScene, how: "join" | "take" | "all" | "last" | "both") {
  const [a = 0, b = 0] = scene.values;
  const subtract = scene.topic === "mengurangi" || scene.topic === "ambil";
  // For a removal story all of the removed pieces were originally in the first set.
  const initial = subtract && how !== "join" ? a - b : a;
  const n = initial + b,
    gap = Math.min(33, 204 / Math.max(n, initial, b));
  const size = gap * 0.88;
  const x = (i: number) => centered(i, n, gap);
  const upper = (i: number) => centered(i, initial, Math.min(36, 194 / initial));
  const lower = (i: number) => centered(i, b, Math.min(36, 194 / b));
  const drop = how === "take",
    only = how === "last";
  if (how === "both" || only) {
    return (
      <>
        {seq(initial).map((i) => (
          <Cue key={i} at={1} kind={only ? "fade" : "point"}>
            {piece(scene, upper(i), 20, 30)}
          </Cue>
        ))}
        {seq(b).map((i) => (
          <Cue key={i} at={2} kind="point">
            {piece(scene, lower(i), 59, 30, true)}
          </Cue>
        ))}
        {trace(2, how === "both" ? "M16 5H7V75H16M200 5H209V75H200" : "M16 42H7V76H16M200 42H209V76H200", 3)}
      </>
    );
  }
  if (drop && !subtract) {
    // Taking as many as arrived. Missing pieces have empty dashed places.
    const places = Math.max(a, b);
    return (
      <>
        {seq(places).map((i) => (
          <g key={i}>
            {i < a ? (
              piece(scene, centered(i, places, 36), 26, 32)
            ) : (
              <circle
                cx={centered(i, places, 36)}
                cy="26"
                r="14"
                fill="none"
                stroke={ink}
                stroke-width="2"
                stroke-dasharray="3 4"
              />
            )}
            {i < b && <Cue at={i + 1}>{cross(centered(i, places, 36), 26, 15)}</Cue>}
          </g>
        ))}
        <Cue at={1}>
          {text("−", centered(0, b, 28) - 26, 69, 25)}
          {seq(b).map((i) => (
            <g key={i}>{piece(scene, centered(i, b, 28), 61, 24, true)}</g>
          ))}
        </Cue>
      </>
    );
  }
  return (
    <>
      {how === "join" && (
        <Cue at={2} kind="until">
          {path("M27 39H204", "#89a5b5", 1.4)}
        </Cue>
      )}
      {seq(n).map((i) => {
        const extra = i >= initial;
        const at = how === "join" ? 2 : drop && extra ? i - initial + 1 : extra ? 2 : 1;
        return (
          <g key={i}>
            <Cue
              at={at}
              kind={how === "join" ? "move" : drop && extra ? "fade" : "point"}
              dx={(extra ? lower(i - initial) : upper(i)) - x(i)}
              dy={extra ? 19 : -19}
            >
              {piece(scene, x(i), 39, size, !subtract && extra)}
            </Cue>
            {drop && extra && <Cue at={i - initial + 1}>{cross(x(i), 39, gap * 0.4)}</Cue>}
          </g>
        );
      })}
      {trace(drop ? b + 1 : 3, `M${x(0) - gap * 0.4} 60v9H${x((drop ? initial : n) - 1) + gap * 0.4}v-9`, 3)}
      {how === "join" && (
        <Cue at={1}>
          <Cue at={2} kind="move" dx={14 - (x(initial - 1) + x(initial)) / 2} dy={28}>
            <g transform={`translate(${(x(initial - 1) + x(initial)) / 2} 11)`}>
              {path("M-7 0H7M0 -7V7", ink, 3.5)}
            </g>
          </Cue>
        </Cue>
      )}
    </>
  );
}

function comparison(scene: ReasonScene) {
  const [a = 0, b = 0] = scene.values,
    gap = Math.min(36, 208 / b);
  return (
    <>
      {seq(b).map((i) => {
        const x = centered(i, b, gap);
        return (
          <g key={i}>
            {i < a && (
              <>
                <Cue at={i + 1}>{box(x - gap * 0.47, 3, gap * 0.94, 73, pale, 8, "#4984a5")}</Cue>
                <Cue at={i + 1} kind="fade">
                  {piece(scene, x, 22, gap * 0.77)}
                </Cue>
              </>
            )}
            <Cue at={i < a ? i + 1 : a + 1} kind={i < a ? "fade" : "point"}>
              {piece(scene, x, 57, gap * 0.78, true)}
            </Cue>
            {i >= a && <Cue at={a + 1}>{ring(x, 57, gap * 0.94)}</Cue>}
          </g>
        );
      })}
    </>
  );
}

function shape(n: number, how: "edges" | "inside" | "points") {
  const points =
    n === 4
      ? [
          [78, 10],
          [138, 10],
          [138, 70],
          [78, 70],
        ]
      : [
          [108, 7],
          [151, 71],
          [65, 71],
        ];
  const vertices = points.map((p) => p.join(" "));
  return (
    <>
      <polygon
        points={vertices.join(" ")}
        fill={pale}
        stroke={ink}
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      {how === "inside" ? (
        <>
          <Cue at={1}>
            <polygon points={vertices.join(" ")} fill={gold} stroke={ink} stroke-width="2.5" />
          </Cue>
          <Cue at={2}>{dot(108, 44, 13, "white")}</Cue>
        </>
      ) : (
        points.map(([x, y], i) => (
          <g key={i}>
            {how === "edges" ? (
              trace(i + 1, `M${vertices[i]}L${vertices[(i + 1) % n]}`, 6)
            ) : (
              <Cue at={i + 1}>{dot(x!, y!, 13, gold)}</Cue>
            )}
          </g>
        ))
      )}
      {how === "edges" && dot(points[0]![0]!, points[0]![1]!, 10, blue)}
    </>
  );
}

function sketch(reason: string, scene: ReasonScene, review: boolean) {
  switch (reason) {
    case "Setiap benda dihitung satu kali.":
      return counting(scene, "once", review);
    case "Benda yang sama dihitung dua kali.":
      return counting(scene, "twice", review);
    case "Hitung satu benda saja.":
      return counting(scene, "first", review);
    case "Kedua kelompok digabung dan setiap benda dihitung sekali.":
    case "Jumlahkan awal dengan benda diambil.":
    case "Hitung kedua kelompok bersama.":
    case "Tambahkan yang diambil.":
      return combine(scene, "join");
    case "Gabungkan kedua kelompok.":
      return combine(scene, "both");
    case "Yang diambil tidak dihitung sebagai sisa.":
    case "Benda yang datang justru diambil.":
    case "Hitung yang masih ada.":
    case "Ambil sebanyak yang datang.":
      return combine(scene, "take");
    case "Semua benda awal masih tersisa.":
    case "Hitung semua seperti semula.":
      return combine(scene, "all");
    case "Hanya satu kelompok dihitung.":
      return scene.topic === "perkalian" ? methodSketch(reason, scene) : combine(scene, "last");
    case "Hitung yang datang saja.":
    case "Hitung kelompok kedua saja.":
      return combine(scene, "last");
    case "Hitung yang tidak punya pasangan.":
      return comparison(scene);
    case "Hitung tiap sisi satu kali.":
      return shape(scene.values[0]!, "edges");
    case "Hitung bagian dalamnya.":
      return shape(scene.values[0]!, "inside");
    case "Hitung semua titik di kertas.":
      return shape(scene.values[0]!, "points");
    default:
      return methodSketch(reason, scene);
  }
}
export default function ReasonDrawing({
  text,
  scene,
  review = false,
}: {
  text: string;
  scene: ReasonScene;
  review?: boolean;
}) {
  const art = sketch(text, scene, review);
  return art ? (
    <svg
      aria-hidden="true"
      focusable="false"
      class="reason-drawing"
      viewBox="0 0 216 80"
      text-anchor="middle"
      fill={ink}
      font-weight="900"
    >
      {art}
    </svg>
  ) : null;
}
