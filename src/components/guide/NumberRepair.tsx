import type { ComponentChildren } from "preact";
import { parseAnswer } from "../../learning/curriculum/engine";
import {
  accent,
  arrow,
  box,
  centered,
  cross,
  dot,
  gold,
  ink,
  pale,
  path,
  piece,
  seq,
  text,
} from "./MethodArt";
import { Cue, Replay } from "./MethodPreview";
import type { ReasonScene } from "./reason-scene";
import "../../styles/repair.css";

const honey = "#945000";
const green = "#18703f";

type Props = {
  value: string | number;
  expected: number;
  scene?: ReasonScene;
  mark?: (i: number) => ComponentChildren;
};

function frame(kind: string, content: ComponentChildren) {
  return (
    <svg viewBox="0 0 224 82" text-anchor="middle" font-weight="900" fill={ink} data-model={kind}>
      {content}
    </svg>
  );
}

// The objects are the quantity to find. Only the child's row of counters is changed.
function pairs(n: number, total: number, scene?: ReasonScene, mark?: Props["mark"]) {
  const count = Math.max(n, total);
  const step = Math.min(42, 180 / count);
  const d = Math.min(step * 0.9, 31);
  const difference = Math.abs(n - total),
    start = Math.min(n, total);
  return frame(
    "pairs",
    <>
      {text("?", 17, 29, 24, accent)}
      {box(1, 45, 34, 34, "#fff1c8", 9, honey)}
      {text(n, 18, 70, 24, honey)}
      {seq(count).map((i) => {
        const x = centered(i, count, step, 130);
        const matched = i < Math.min(total, n);
        const extra = i >= total;
        const second =
          scene?.topic === "membandingkan" ||
          ((scene?.topic === "menjumlah" || scene?.topic === "gabungkan") && i >= scene.values[0]!);
        return (
          <g key={i} data-pair={matched ? "match" : extra ? "extra" : "missing"}>
            {i === start && (
              <Cue at={i + 1}>
                <rect
                  x={x - step * 0.48}
                  y="3"
                  width={step * (difference - 0.04)}
                  height="76"
                  rx={step * 0.35}
                  fill="#ffedb9"
                  stroke={honey}
                  stroke-width="1.5"
                  stroke-dasharray="4 3"
                />
              </Cue>
            )}
            {!extra && (
              <Cue at={i + 1} kind="point">
                {mark ? (
                  <g transform={`translate(${x - d / 2} ${21 - d / 2}) scale(${d / 30})`}>{mark(i)}</g>
                ) : (
                  piece(
                    scene ?? { topic: "", values: [] },
                    x,
                    21,
                    d,
                    second,
                    scene?.topic === "perbandingan" && (scene.object === "mobil" || scene.object === "motor")
                      ? "wheel"
                      : undefined,
                  )
                )}
              </Cue>
            )}
            {matched && (
              <Cue at={i + 1} kind="trace">
                {path(`M${x} ${21 + d * 0.47}V${61 - d * 0.39}`, accent, 2.3)}
              </Cue>
            )}
            {i < n && dot(x, 61, d * 0.78, matched ? pale : gold)}
            {!matched && (
              <Cue at={i + 1}>
                <g data-gap={extra ? "extra" : "missing"}>
                  {extra ? (
                    cross(x, 61, d * 0.4)
                  ) : (
                    <>
                      {difference <= 3 || i === start
                        ? arrow(x, 21 + d * 0.5, x, 48)
                        : path(`M${x} ${21 + d * 0.5}V49`, accent, 1.8)}
                      <circle
                        cx={x}
                        cy={62}
                        r={d * 0.43}
                        fill="white"
                        stroke={honey}
                        stroke-width={1.7}
                        stroke-dasharray="3 2"
                      />
                      {(difference <= 3 || i === start) &&
                        path(`M${x - d * 0.21} 62h${d * 0.42}M${x} ${62 - d * 0.21}v${d * 0.42}`, honey, 2.4)}
                    </>
                  )}
                </g>
              </Cue>
            )}
          </g>
        );
      })}
    </>,
  );
}

// Number line positions use equal intervals. A jump may cross zero in either direction.
function jump(n: number, target: number, start: number) {
  const lo = Math.min(0, n, target, start),
    hi = Math.max(0, n, target, start);
  const x = (i: number) => centered(i - lo, hi - lo + 1, Math.min(43, 184 / (hi - lo)), 112);
  const step = Math.sign(target - start),
    distance = Math.abs(target - start);
  return frame(
    "jump",
    <>
      {path("M5 43H219", ink)}
      {seq(hi - lo + 1).map((i) => {
        const v = i + lo;
        return (
          <g key={v}>
            {path(`M${x(v)} 38v10`, v === 0 ? ink : accent, v === 0 ? 4 : 2)}
            {v === 0 && v !== target && v !== n && v !== start && text(0, x(0), 71)}
            {v === start && v !== n && (
              <>
                {dot(x(v), 43, 12, "#7bd4ff")}
                {text(v, x(v), 72, 20)}
              </>
            )}
          </g>
        );
      })}
      {dot(x(n), 43, 13, gold)}
      {text(String(n).replace("-", "−"), x(n), 73, 20, honey)}
      {seq(distance).map((i) => {
        const a = x(start + i * step),
          b = x(start + (i + 1) * step);
        return (
          <Cue key={i} at={i + 1} kind="trace">
            {path(`M${a} 32Q${(a + b) / 2} -7 ${b} 32l${-step * 6} -4m${step * 6} 4v-8`, accent, 2.5)}
          </Cue>
        );
      })}
      <Cue at={distance}>
        <g data-gap="position">
          {dot(x(target), 43, 13, "white")}
          {text("?", x(target), 73, 22, accent)}
        </g>
      </Cue>
    </>,
  );
}

// Preserve the whole in fractions and the original row length in area and ten-frame tasks.
function gridSize(scene?: ReasonScene) {
  if (!scene) return;
  const [a = 1, b = 1] = scene.values;
  switch (scene.topic) {
    case "ten-frame":
      return [5, 2] as const;
    case "luas":
    case "ubin":
      return [a, b] as const;
    case "bagian":
    case "pecahan":
    case "tambah-pecahan":
      return [b, 1] as const;
    case "senilai":
    case "pecahan-senilai":
      return [8, 1] as const;
    case "panjang":
    case "ukur":
      return [a, 1] as const;
  }
}
function grid(n: number, expected: number, scene: ReasonScene, cols: number, rows: number) {
  const ten = scene.topic === "ten-frame",
    fruit = scene.object === "semangka";
  const step = Math.min(176 / cols, rows > 1 ? 74 / rows : 40);
  return frame(
    "grid",
    <>
      {box(1, 24, 37, 35, "#fff1c8", 8, honey)}
      {text(n, 19, 50, 23, honey)}
      {seq(cols * rows).map((i) => {
        const x = centered(i % cols, cols, step, 132),
          y = centered(Math.floor(i / cols), rows, step, 41);
        const match = i < Math.min(expected, n),
          extra = i >= expected && i < n,
          missing = i >= n && i < expected;
        const size = step * 0.5;
        const fill = ten && i >= scene.values[0]! ? gold : fruit ? "#ff96a0" : "#82d5ff";
        return (
          <g key={i} data-pair={match ? "match" : extra ? "extra" : missing ? "missing" : "empty"}>
            {box(x - size, y - size, step, step, i < expected && !ten ? fill : "white", 0)}
            {i < expected && ten && dot(x, y, step * 0.73, fill)}
            {i < expected &&
              !ten &&
              rows === 1 &&
              path(`M${x - step * 0.3} ${y + step * 0.34}l${step * 0.6} ${-step * 0.68}`, ink, 1.6)}
            {match && <Cue at={ten ? i + 1 : 1 + Math.floor(i / cols)}>{dot(x, y, step * 0.32, ink)}</Cue>}
            {(extra || missing) && (
              <Cue at={ten ? i + 1 : 2 + Math.floor(i / cols)}>
                <g data-gap={extra ? "extra" : "missing"}>
                  {extra ? (
                    cross(x, y, step * 0.32)
                  ) : (
                    <>
                      {!ten && dot(x, y, step * 0.72, "#fff1c8")}
                      {path(
                        `M${x - step * 0.19} ${y}h${step * 0.38}M${x} ${y - step * 0.19}v${step * 0.38}`,
                        ten ? ink : honey,
                        2.4,
                      )}
                    </>
                  )}
                </g>
              </Cue>
            )}
          </g>
        );
      })}
    </>,
  );
}

// Keep a ten as one rod of ten units, even when just one of the two digits needs attention.
function blocks(n: number, total: number) {
  return frame(
    "blocks",
    [10, 1].map((place, i) => {
      const x = 56 + i * 112,
        entered = Math.floor(n / place) % 10,
        goal = Math.floor(total / place) % 10;
      const same = entered === goal,
        rods = place === 10;
      return (
        <g key={place} data-place={same ? "keep" : "change"}>
          {box(x - 53, 2, 106, 78, same ? "#e8f8ec" : "#fff1cb", 8, same ? green : honey)}
          {text(rods && n < 10 ? "·" : entered, x, 27, 23)}
          <Cue at={i + 1}>
            {same ? path(`M${x + 18} 19l5 5 10 -12`, green, 3) : text("?", x + 24, 26, 21, honey)}
          </Cue>
          {seq(Math.max(entered, goal)).map((j) => {
            const cx = centered(j, Math.max(entered, goal), 11, x);
            const missing = j >= entered,
              extra = j >= goal;
            const cy = 55;
            return (
              <Cue key={j} at={i + 1}>
                <g data-gap={missing ? "missing" : extra ? "extra" : undefined}>
                  {rods ? (
                    <>
                      {box(cx - 4, 35, 8, 40, "#7bd4ff", 1)}
                      {seq(9).map((k) => (
                        <g key={k}>{path(`M${cx - 4} ${39 + k * 4}h8`, ink, 0.95)}</g>
                      ))}
                    </>
                  ) : (
                    box(cx - 4.5, cy - 4.5, 9, 9, gold, 1)
                  )}
                  {extra && cross(cx, cy, 5)}
                  {missing && (
                    <rect
                      x={cx - 5}
                      y={rods ? 31 : 47}
                      width="10"
                      height={rods ? 47 : 16}
                      rx="3"
                      stroke={honey}
                      fill="none"
                      stroke-width="2"
                      stroke-dasharray="3 2"
                    />
                  )}
                </g>
              </Cue>
            );
          })}
        </g>
      );
    }),
  );
}

// Work with the original digits, not a rounded Number or an array sized from a typed answer.
function columns(raw: string, expected: number) {
  const [whole = "", tail = ""] = raw.replace("-", "").split(/[.,]/);
  const [units = "", fraction = ""] = String(Math.abs(expected)).split(".");
  const integer = whole.replace(/^0+(?=\d)/, "");
  const decimals = tail.replace(/0+$/, "");
  const width = Math.max(integer.length, units.length);
  const places = Math.max(decimals.length, fraction.length);
  const sign = raw.startsWith("-") || expected < 0;
  const align = (minus: boolean, left: string, right: string) =>
    (sign ? (minus ? "−" : " ") : "") + left.padStart(width) + (places ? "," + right.padEnd(places) : "");
  const entered = align(raw.startsWith("-"), integer, decimals),
    goal = align(expected < 0, units, fraction);
  if (entered.length > 8)
    return (
      <span class="repair-long" data-model="columns">
        <span>{raw.replace(".", ",")}</span>
        <Cue inline at={1}>
          <span data-gap="length">{goal.trim().replace(/\d/g, "?")}</span>
        </Cue>
      </span>
    );
  const step = Math.min(44, 212 / entered.length);
  return frame(
    "columns",
    [...entered].map((v, i) => {
      const x = centered(i, entered.length, step, 112),
        wanted = goal[i];
      if (v === ",")
        return (
          <g key={i}>
            {text(",", x, 31, 28)}
            {text(",", x, 70, 28)}
          </g>
        );
      const same = v === wanted;
      return (
        <g key={i} data-place={same ? "keep" : wanted === " " ? "remove" : "change"}>
          {box(x - step * 0.46, 4, step * 0.92, 34, same ? "#e1f5e9" : "#fff1c8", 7, same ? green : honey)}
          {text(v === " " ? "·" : v, x, 30, 24)}
          <Cue at={i + 1}>
            {same ? (
              path(`M${x - 8} 60l6 6 11 -13`, green, 4)
            ) : (
              <g data-gap="digit">
                {wanted === " " ? (
                  cross(x, 22, 12)
                ) : (
                  <>
                    {path(`M${x} 38v8m-4-4 4 4 4-4`, accent)}
                    {text(wanted === "−" ? "−" : "?", x, 72, 25, accent)}
                  </>
                )}
              </g>
            )}
          </Cue>
        </g>
      );
    }),
  );
}

// The same whole and the same unit on both rows. Cross only the surplus on the chosen row.
function measurement(scene: ReasonScene, n: number, expected: number) {
  const topic = scene.topic;
  const unit =
    topic === "desimal"
      ? 0.1
      : topic === "persen"
        ? 25
        : topic === "satuan"
          ? 100
          : topic === "sudut"
            ? 90
            : 0;
  if (!unit || n < 0) return;
  const entered = unit === 0.1 ? n * 10 : n / unit,
    needed = Math.round(expected / unit);
  const count = topic === "satuan" ? Math.max(entered, needed) : topic === "desimal" ? 10 : 4;
  if (!Number.isInteger(entered) || entered > count || count > 10) return;
  const suffix = topic === "sudut" ? "°" : topic === "persen" ? "%" : topic === "satuan" ? " cm" : "";
  const value = String(n).replace(".", ",") + suffix;
  const target = (topic === "desimal" ? "0,?" : "?") + suffix;
  if (topic === "sudut") {
    return frame(
      "turn",
      <>
        {[entered, needed].map((parts, row) => {
          const x = 50 + row * 124;
          return (
            <g key={row}>
              {seq(4).map((i) => (
                <g key={i} transform={`rotate(${90 * i} ${x} 29)`}>
                  <path d={`M${x} 29v-26a26 26 0 0 1 26 26Z`} fill="white" stroke={ink} stroke-width="2" />
                  {i < parts && (
                    <Cue at={row ? i + 1 : 0} kind="point">
                      <path
                        d={`M${x} 29v-26a26 26 0 0 1 26 26Z`}
                        fill={row ? gold : "#ffdd89"}
                        stroke={ink}
                        stroke-width="2"
                      />
                    </Cue>
                  )}
                  {row === 0 && i >= needed && i < entered && (
                    <Cue at={i + 1}>
                      <g data-gap="extra">{cross(x + 11, 18, 6)}</g>
                    </Cue>
                  )}
                  {row === 1 && i >= entered && i < needed && (
                    <Cue at={i + 1}>
                      <g data-gap="missing">{dot(x + 11, 18, 8, ink)}</g>
                    </Cue>
                  )}
                </g>
              ))}
              {text(row ? target : value, x, 76, 20, row ? accent : honey)}
            </g>
          );
        })}
        {arrow(92, 30, 132)}
      </>,
    );
  }
  const step = Math.min(36, 144 / count);
  return frame(
    "units",
    <>
      {box(1, 3, 67, 30, "#fff1c8", 7, honey)}
      {text(value, 34, 25, suffix === " cm" ? 15 : 19, honey)}
      {text(target, 34, 70, 19, accent)}
      {seq(count).map((i) => {
        const x = centered(i, count, step, 146);
        const extra = i >= needed && i < entered,
          missing = i >= entered && i < needed;
        return (
          <g key={i}>
            {box(x - step / 2, 5, step, 26, i < entered ? gold : "white", 0)}
            {box(x - step / 2, 51, step, 26, "white", 0)}
            {i < needed && (
              <Cue at={i + 1}>
                {box(x - step / 2, 51, step, 26, "#82d5ff", 0)}
                {path(`M${x - step * 0.25} 71l${step * 0.5} -14`, accent, 1.8)}
              </Cue>
            )}
            {extra && (
              <Cue at={i + 1}>
                <g data-gap="extra">{cross(x, 18, Math.min(step * 0.36, 10))}</g>
              </Cue>
            )}
            {missing && (
              <Cue at={i + 1}>
                <g data-gap="missing">{arrow(x, 35, x, 48)}</g>
              </Cue>
            )}
          </g>
        );
      })}
    </>,
  );
}

function comparison(
  raw: string,
  n: number,
  expected: number,
  scene?: ReasonScene,
  mark?: Props["mark"],
): [string, ComponentChildren] {
  const units = scene && measurement(scene, n, expected);
  if (units) return ["Bandingkan bagian yang ditandai pada kedua gambar.", units];
  const shape = gridSize(scene);
  if (scene && shape && Number.isInteger(n) && n >= 0 && n <= shape[0] * shape[1])
    return ["Cocokkan jumlah petak.", grid(n, expected, scene, ...shape)];

  if (Number.isInteger(n) && Number.isInteger(expected)) {
    const start =
      scene && ["number-line", "bilangan-negatif", "lintasi-nol"].includes(scene.topic)
        ? (scene.values[0] ?? n)
        : n;
    if (
      (n < 0 || expected < 0 || scene?.topic === "number-line") &&
      Math.max(0, n, expected, start) - Math.min(0, n, expected, start) <= 12
    )
      return ["Ikuti lompatan.", jump(n, expected, start)];
    if (n >= 0 && expected >= 0 && Math.max(n, expected) <= 10)
      return ["Pasangkan titik dengan benda satu per satu.", pairs(n, expected, scene, mark)];
    if (n >= 0 && n <= 99 && expected >= 10 && expected <= 99)
      return ["Bandingkan batang puluhan dan kotak satuan.", blocks(n, expected)];
  }
  return ["Periksa tanda dan tempat angka yang ditandai.", columns(raw, expected)];
}

export function numberFeedback({ value, expected, scene, mark }: Props) {
  const raw = String(value).trim(),
    n = parseAnswer(raw);
  if (n === null || Math.abs(expected - n) < 1e-9) return null;
  const [action, art] = comparison(raw, n, expected, scene, mark);
  const label = n < expected ? "Angkamu masih kurang." : "Angkamu terlalu besar.";
  return { label: label + " " + action, art };
}

export default function NumberRepair(props: Props) {
  const feedback = numberFeedback(props);
  return (
    feedback && (
      <Replay index={0} label={feedback.label}>
        {feedback.art}
      </Replay>
    )
  );
}
