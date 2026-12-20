import type { ComponentChildren } from "preact";
import { CountPicture } from "../learning/AnswerPicture";
import { share } from "./GroupMethods";
import { average } from "./DataMethods";
import { measure, volume } from "./MeasureMethods";
import { slice } from "./FractionMethods";
import {
  accent,
  blue,
  box,
  centered,
  cross,
  dot,
  gold,
  ink,
  path,
  piece,
  seq,
  strip,
  text,
  trace,
  arrow,
} from "./MethodArt";
import { Cue } from "./MethodPreview";
import ReasonDrawing from "./ReasonDrawing";
import type { ReasonScene } from "./reason-scene";
import { balanceMoves, placeSteps, successPlan } from "./success-plan";
import WhyCard from "./WhyCard";

interface Props {
  scene: ReasonScene;
  expected: number;
  method: string;
  red?: number;
}

function Canvas({ height = 86, children }: { height?: number; children: ComponentChildren }) {
  return (
    <svg
      class="reason-drawing"
      viewBox={`0 0 216 ${height}`}
      text-anchor="middle"
      fill={ink}
      font-weight="900"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PlacePicture({ scene, step }: { scene: ReasonScene; step: number }) {
  const frames = placeSteps(scene);
  const [tens, units] = frames[Math.min(step, frames.length - 1)]!;
  const rows = Math.max(...frames.map(([t]) => t));
  const h = Math.max(rows * 12, Math.ceil(Math.max(...frames.map(([, u]) => u)) / 5) * 13);
  const y = 5 + (h - rows * 12) / 2,
    top = 5 + (h - Math.ceil(units / 5) * 13) / 2;
  return (
    <Canvas height={h + 33}>
      {seq(tens).map((i) => (
        <g key={i} data-rod="">
          {strip(4, y + i * 12, 102, 10, 10, scene.object ? 0 : 10)}
          {scene.object &&
            seq(10).map((j) => <g key={j}>{piece(scene, 9 + j * 10.2, y + 5 + i * 12, 10)}</g>)}
          {text(10, 117, y + 9 + i * 12, 11)}
        </g>
      ))}
      {text("+", 136, 12 + h / 2, 19)}
      {seq(units).map((i) => {
        const x = 149 + (i % 5) * 13,
          dy = top + Math.floor(i / 5) * 13;
        return (
          <g key={i} data-unit="">
            {scene.object ? piece(scene, x + 5, dy + 5, 13) : box(x, dy, 10, 10, gold, 2)}
          </g>
        );
      })}
      {units >= 10 && (
        <rect
          x="146"
          y={top - 3}
          width="68"
          height="29"
          fill="none"
          stroke={accent}
          stroke-width="2"
          stroke-dasharray="4 2"
          rx="4"
        />
      )}
      {text(tens * 10, 57, h + 27, 18, accent)}
      {text(units, 180, h + 27, 18, "#784500")}
    </Canvas>
  );
}

function Sharing({ scene, step, expected }: Props & { step: number }) {
  const [total = 0, groups = 1] = scene.values;
  const w = Math.min(95, 210 / groups);
  return (
    <Canvas height={101}>
      {share(scene, "fair", true)}
      <Cue at={expected}>
        {path(`M${108 - (w * groups) / 2 + 5} 25v-6h${w * groups - 10}v6`, accent, 2)}
        {text(total, 108, 15, 16)}
        {box(centered(0, groups, w) - w / 2 + 1, 31, w - 2, 47, "none", 8, "#08733f")}
      </Cue>
      {seq(groups).map((i) => (
        <g key={i} data-share={step}>
          {text(step, centered(i, groups, w), 96, 17, i ? ink : "#076433")}
        </g>
      ))}
    </Canvas>
  );
}

function CountParts({ scene, step }: { scene: ReasonScene; step: number }) {
  const fruit = scene.object === "semangka";
  const [a = 0, n = 10] = scene.values;
  const gap = (fruit ? 130 : 200) / n,
    start = 208 - gap * n,
    filled = Math.min(step, a),
    d = Math.min(21, gap);
  return (
    <Canvas>
      {fruit && slice(36, 41, 30, n, filled)}
      {strip(start, 10, gap * n, 34, n, filled)}
      {seq(filled).map((i) => {
        const x = start + (i + 0.5) * gap;
        return (
          <g key={i} data-part="">
            {i === filled - 1 && dot(x, 63, d * 0.98, gold)}
            {text(i + 1, x, 63 + d * 0.26, d * 0.76)}
          </g>
        );
      })}
      {n === 4 && trace(a + 1, `M${start} 72v8h${gap * a}v-8`, 2)}
    </Canvas>
  );
}

function Percent({ step }: { step: number }) {
  return (
    <Canvas height={104}>
      {strip(5, 31, 84, 41, 4, step)}
      {arrow(94, 52, 110)}
      {seq(4).map((k) => (
        <g key={k} data-painted={k < step}>
          {seq(25).map((i) => (
            <rect
              key={i}
              x={118 + (k % 2) * 49 + (i % 5) * 9.2}
              y={4 + Math.floor(k / 2) * 49 + Math.floor(i / 5) * 9.2}
              width="9"
              height="9"
              fill={k < step ? blue : "white"}
              stroke={ink}
              stroke-width=".8"
            />
          ))}
          {k < step && text("25", 15.5 + 21 * k, 88, 13)}
        </g>
      ))}
    </Canvas>
  );
}

function Discount({ price, step }: { price: number; step: number }) {
  const amount = (price / 4).toLocaleString("id-ID");
  return (
    <Canvas>
      {text("Rp" + price.toLocaleString("id-ID"), 108, 17, 17)}
      {seq(4).map((i) => (
        <g key={i}>
          {box(3 + i * 53, 24, 51, 28, i === 3 ? gold : blue, 4)}
          {text(step ? amount : "25%", 28 + i * 53, 43, step ? 13 : 15)}
        </g>
      ))}
      <Cue at={2}>
        {cross(188, 38, 17)}
        {path("M5 57v9h149v-9", accent, 3)}
        {text("−25%", 187, 78, 16)}
      </Cue>
    </Canvas>
  );
}

function RepeatedSet({ scene, step }: { scene: ReasonScene; step: number }) {
  const [n = 1, each = 1] = scene.values;
  const vehicle = scene.object === "motor" || scene.object === "mobil";
  const cols = Math.min(5, n),
    rows = Math.ceil(n / cols);
  return (
    <Canvas height={rows * 46 + 3}>
      {seq(n).map((i) => {
        const x = centered(i % cols, cols, 43),
          y = 24 + Math.floor(i / cols) * 46;
        return (
          <g key={i} opacity={i < step ? 1 : 0.18} data-set="">
            {box(x - 20, y - 21, 40, 42, i === step - 1 ? "#fff3c8" : "#eaf6ff", 6)}
            {piece(scene, x, y - 10, 21, false, vehicle ? undefined : "basket")}
            {seq(each).map((j) => (
              <g key={j}>
                {piece(
                  scene,
                  centered(j % 2, 2, 13, x),
                  y + (each === 2 ? 10 : 5 + 10 * Math.floor(j / 2)),
                  11,
                  false,
                  vehicle ? "wheel" : undefined,
                )}
              </g>
            ))}
          </g>
        );
      })}
    </Canvas>
  );
}

function Metres({ n, step }: { n: number; step: number }) {
  const width = 206 / n;
  return (
    <Canvas>
      {seq(n).map((i) => {
        const x = 5 + i * width;
        return (
          <g key={i}>
            {text("1 m", x + width / 2, 21, 15)}
            {box(x, 27, width, 23, i < step ? gold : "white", 0)}
            {seq(9).map((j) => (
              <g key={j}>{path(`M${x + (width * (j + 1)) / 10} 27v${j === 4 ? 14 : 7}`, ink, 1.3)}</g>
            ))}
            <Cue at={i + 1}>{text("100", x + width / 2, 71, 16)}</Cue>
          </g>
        );
      })}
    </Canvas>
  );
}

function TiledRectangle({ scene }: { scene: ReasonScene }) {
  const [a = 1, b = 1] = scene.values;
  const edge = scene.topic === "keliling";
  const unit = Math.min(31, 154 / a, 80 / b),
    x = 108 - (a * unit) / 2,
    y = edge ? 22 : 4;
  const right = x + a * unit,
    bottom = y + b * unit;
  const corners = [
    [x, y],
    [right, y],
    [right, bottom],
    [x, bottom],
  ];
  const marks = [
    [108, y - 6],
    [right + 13, y + (b * unit) / 2 + 5],
    [108, bottom + 17],
    [x - 13, y + (b * unit) / 2 + 5],
  ];
  return (
    <Canvas height={bottom + (edge ? 22 : 5)}>
      {seq(a * b).map((i) => {
        const row = Math.floor(i / a);
        const X = x + (i % a) * unit,
          Y = y + row * unit;
        return (
          <g key={i}>
            {box(X, Y, unit, unit, "#eaf6ff", 0)}
            {!edge && (
              <Cue at={row + 1}>
                {box(X, Y, unit, unit, gold, 0)}
                {text(i + 1, X + unit / 2, Y + unit * 0.72, Math.min(17, unit * 0.67))}
              </Cue>
            )}
          </g>
        );
      })}
      {edge &&
        marks.map(([X, Y], i) => (
          <g key={i}>
            {trace(i + 1, `M${corners[i]}L${corners[(i + 1) % 4]}`, 4)}
            <Cue at={i + 1}>{text(i % 2 ? b : a, X!, Y!, 16)}</Cue>
          </g>
        ))}
      {edge && dot(x, y, 8, gold)}
    </Canvas>
  );
}

function Layers({ scene }: { scene: ReasonScene }) {
  const [a = 1, b = 1] = scene.values;
  const d = Math.min(63 / a, 54 / b),
    x = 36 - (d * a) / 2,
    y = 30 - (d * b) / 2;
  return (
    <Canvas>
      {seq(a * b).map((i) => (
        <g key={i}>{box(x + (i % a) * d, y + Math.floor(i / a) * d, d, d, blue, 0)}</g>
      ))}
      {text(a * b, 36, 77, 17)}
      {arrow(58, 70, 77)}
      <g transform="translate(38 0)">{volume(scene, "layers")}</g>
    </Canvas>
  );
}

export function SolvedPicture(props: Props & { step: number }) {
  const { scene, step, method } = props;
  switch (scene.topic) {
    case "menghitung":
    case "menjumlah":
    case "gabungkan":
    case "mengurangi":
    case "ambil":
    case "membandingkan":
    case "bangun":
      return <CountPicture {...props} />;
    case "nilai-tempat":
    case "tukar":
    case "tambah-puluhan":
    case "kurang-puluhan":
      return <PlacePicture scene={scene} step={step} />;
    case "bagi":
    case "pembagian":
      return <Sharing {...props} />;
    case "desimal":
    case "pecahan":
    case "bagian":
      return <CountParts scene={scene} step={step} />;
    case "luas":
    case "keliling":
    case "ubin":
      return <TiledRectangle scene={scene} />;
    case "volume":
    case "lapisan":
      return <Layers scene={scene} />;
    case "panjang":
    case "ukur": {
      const n = scene.values[0]!;
      return (
        <Canvas height={80}>
          {measure(scene, "touch")}
          {seq(n).map((i) => (
            <Cue key={i} at={i + 1}>
              {text(i + 1, centered(i, n, 198 / n), 46, 17)}
            </Cue>
          ))}
        </Canvas>
      );
    }
    case "rata-rata":
    case "ratakan": {
      const moves = balanceMoves(scene.values);
      const piles = moves[Math.min(step, moves.length) - 1]?.values ?? scene.values;
      return (
        <Canvas height={101}>
          {average(scene, "level")}
          {scene.values.map((n, i) => {
            const current = piles[i]!;
            return <g key={i}>{text(current === n ? n : `${n} → ${current}`, centered(i, 3, 70), 95, 16)}</g>;
          })}
        </Canvas>
      );
    }
    case "persen":
      return <Percent step={step} />;
    case "satuan":
      return <Metres n={scene.values[0]!} step={step} />;
    case "diskon":
      return <Discount price={scene.basePrice!} step={step} />;
    case "perbandingan":
      if (scene.object) return <RepeatedSet scene={scene} step={step} />;
  }
  return <ReasonDrawing scene={scene} text={method} />;
}

export default function SuccessReview(props: Props) {
  const { scene, method, expected } = props;
  return (
    <WhyCard {...successPlan(scene, expected)} label={method}>
      {(step) => <SolvedPicture {...props} step={step} />}
    </WhyCard>
  );
}
