import { Cue } from "./MethodPreview";
import type { ReasonScene } from "./reason-scene";
import {
  path,
  box,
  text,
  ink,
  gold,
  blue,
  accent,
  pale,
  arrow,
  seq,
  trace,
  dot,
  centered,
  ring,
} from "./MethodArt";

function face(cx: number, hour: number) {
  return (
    <>
      <circle cx={cx} cy={30} r={26} fill="white" stroke={ink} stroke-width={2.6} />
      {seq(12).map((i) => (
        <g key={i} transform={`rotate(${i * 30} ${cx} 30)`}>
          {path(`M${cx} 6v${i % 3 === 0 ? 4 : 2}`, ink, 1.8)}
        </g>
      ))}
      {path(`M${cx} 30V13`, accent, 2.8)}
      <g transform={`rotate(${hour * 30} ${cx} 30)`}>{path(`M${cx} 30V17`, "#b62a24", 4.2)}</g>
      {dot(cx, 30, 5, ink)}
      {text(hour + ".00", cx, 75, 17)}
    </>
  );
}
export function clock({ values: [a = 0, b = 0] }: ReasonScene, how: "jump" | "end" | "sum") {
  const jumps = b - a,
    d = 82 / jumps;
  return (
    <>
      <Cue at={1} kind={how === "end" ? "fade" : "point"}>
        {face(34, a)}
      </Cue>
      {face(182, b)}
      {how === "jump" ? (
        seq(jumps).map((i) => (
          <Cue key={i} at={i + 1} kind="trace">
            {path(`M${67 + i * d} 41q${d / 2} -41 ${d - 3} 0m-7 -3 7 3 1 -8`, accent, 3)}
          </Cue>
        ))
      ) : how === "end" ? (
        <>
          <Cue at={1}>{arrow(86, 32, 145)}</Cue>
          {trace(2, "M158 77h47", 3)}
        </>
      ) : (
        <Cue at={2}>{text("+", 108, 45, 35)}</Cue>
      )}
    </>
  );
}
export function measure({ values: [n = 0] }: ReasonScene, how: "touch" | "lines" | "gaps" | "uneven") {
  const gaps = how === "gaps",
    uneven = how === "uneven",
    lines = how === "lines";
  const unit = 198 / n;
  const bound = (i: number) => 9 + i * unit + (uneven && i < n && i % 2 ? 0.42 * unit : 0);
  return (
    <>
      {box(9, 6, 198, 12, gold, 3)}
      {seq(n).map((i) => (
        <g key={i}>
          <Cue at={i + 1} kind={lines ? "point" : "show"}>
            {box(
              bound(i),
              27,
              bound(i + 1) - bound(i) - (gaps && i !== n - 1 ? 9 : 0),
              26,
              lines ? "white" : blue,
              1,
            )}
          </Cue>
          {gaps && i > 0 && <Cue at={i + 1}>{path(`M${bound(i) - 8} 60v6h7v-6`, "#a85600", 2.5)}</Cue>}
          {!lines && (
            <Cue at={i + 1}>{dot((bound(i) + bound(i + 1)) / 2 - (gaps ? 4 : 0), 65, 10, gold)}</Cue>
          )}
        </g>
      ))}
      {lines &&
        seq(n + 1).map((i) => (
          <Cue at={i + 1} key={i}>
            {path(`M${bound(i)} 22v36`, accent, 4)}
            {dot(bound(i), 68, 9, gold)}
          </Cue>
        ))}
    </>
  );
}
export function tiles(
  { values: [a = 0, b = 0] }: ReasonScene,
  how: "edge" | "area" | "two" | "row" | "inside",
) {
  const side = 68 / b,
    x = 108 - (a * side) / 2,
    y = 6,
    right = x + a * side;
  const corners = [`${x} 6`, `${right} 6`, `${right} 74`, `${x} 74`];
  return (
    <>
      {seq(a * b).map((i) => {
        const row = Math.floor(i / a),
          col = i % a,
          X = x + col * side,
          Y = y + row * side;
        return (
          <g key={i}>
            {box(X, Y, side, side, pale, 0)}
            {(how === "area" || (how === "row" && !row)) && (
              <Cue at={row + 1}>
                {box(X, Y, side, side, gold, 0)}
                {dot(X + side / 2, Y + side / 2, Math.min(side * 0.3, 7), ink)}
              </Cue>
            )}
          </g>
        );
      })}
      {(how === "edge" || how === "two") &&
        seq(how === "edge" ? 4 : 2).map((i) => (
          <g key={i}>{trace(i + 1, "M" + corners[i] + "L" + corners[(i + 1) % 4], 5)}</g>
        ))}
      {how === "inside" && (
        <>
          {trace(
            1,
            seq(a - 1)
              .map((i) => `M${x + (i + 1) * side} 6V74`)
              .join(""),
            4,
          )}
          {trace(
            2,
            seq(b - 1)
              .map((i) => `M${x} ${6 + (i + 1) * side}H${right}`)
              .join(""),
            4,
          )}
        </>
      )}
    </>
  );
}
export function angle({ values: [, count = 1] }: ReasonScene, how: "quarter" | "full" | "degree") {
  const angle = how === "quarter" ? 90 : how === "full" ? 360 : 1;
  return (
    <>
      <circle cx="44" cy="40" r="34" fill={pale} stroke={ink} stroke-width="2.5" />
      {seq(count).map((i) => (
        <Cue key={i} at={i + 1}>
          <path
            d="M44 40V6a34 34 0 0 1 34 34Z"
            transform={`rotate(${i * 90} 44 40)`}
            fill={gold}
            stroke={ink}
            stroke-width="2"
          />
        </Cue>
      ))}
      {path("M10 40H78M44 6V74", ink, 2)}
      {arrow(87, 40, 105)}
      <Cue at={count + 1}>
        <circle cx="136" cy="39" r="20" fill={pale} stroke={ink} stroke-width="2" />
        {how === "full" ? (
          <circle cx="136" cy="39" r="20" fill={gold} stroke={ink} stroke-width="2" />
        ) : (
          <path
            d={how === "degree" ? "M136 39V19l.35 0Z" : "M136 39V19a20 20 0 0 1 20 20Z"}
            fill={gold}
            stroke={ink}
            stroke-width="2"
          />
        )}
        {text(angle + "°", 185, 46, 20)}
      </Cue>
    </>
  );
}
export function ruler(_scene: ReasonScene, how: "hundred" | "ten" | "change") {
  const n = how === "ten" ? 10 : 100,
    w = how === "change" ? 69 : 138;
  return (
    <>
      {box(6, 8, 138, 17, blue, 1)}
      {text("1 m", 181, 24, 19)}
      <Cue at={1}>
        {box(6, 40, w, 29, gold, 1)}
        {path(
          seq(11)
            .map((i) => `M${6 + (i * w) / 10} 40v18`)
            .join(""),
          ink,
          1.8,
        )}
        {how === "hundred" &&
          path(
            seq(100)
              .map((i) => `M${6 + (i * w) / 100} 40v8`)
              .join(""),
            ink,
            0.65,
          )}
      </Cue>
      <Cue at={2}>
        {how === "change" ? arrow(144, 31, 80, 31) : path("M6 29v6M144 29v6", accent, 3)}
        {text(n + " cm", 181, 61, 16)}
      </Cue>
    </>
  );
}

export function volume({ values: [a = 0, b = 0, c = 0] }: ReasonScene, how: "layers" | "base" | "add") {
  const s = Math.min(25, 70 / (c + b * 0.43), 130 / (a + b * 0.53));
  const start = how === "add" ? 14 : 108 - ((a + b * 0.53) * s) / 2;
  return (
    <>
      {seq(c).map((z) => (
        <Cue key={z} at={z + 1} kind={how === "base" && z ? "fade" : "show"}>
          <g
            transform={`translate(${start} ${74 - (z + 1) * s}) scale(${s})`}
            stroke={ink}
            stroke-width={1.4 / s}
            stroke-linejoin="round"
          >
            {seq(a).map((i) => (
              <rect key={i} x={i} y={0} width="1" height="1" fill={z % 2 ? gold : blue} />
            ))}
            {seq(b).map((i) => (
              <g key={i} transform={`translate(${i * 0.53} ${-i * 0.43})`}>
                <path d={`M${a} 0l.53 -.43v1l-.53 .43Z`} fill={z % 2 ? "#dd9c26" : "#44a8d3"} />
                {seq(a).map((j) => (
                  <path key={j} d={`M${j} 0l.53 -.43h1l-.53 .43Z`} fill={z % 2 ? "#ffe9a8" : "#c8eeff"} />
                ))}
              </g>
            ))}
          </g>
        </Cue>
      ))}
      {how === "add" && <Cue at={c + 1}>{text(`${a} + ${b} + ${c}`, 161, 47, 19)}</Cue>}
    </>
  );
}

export function walk(
  { values: [start = 0, end = 0] }: ReasonScene,
  how: "left" | "stop" | "right" | "start",
) {
  const right = how === "right",
    first = how === "start";
  const steps = start - end;
  const low = right ? start : end,
    hi = right ? start + steps : start;
  const count = hi - low + 1,
    gap = 194 / (count - 1),
    x = (v: number) => centered(v - low, count, gap);
  return (
    <>
      {path("M5 43h206", ink, 2)}
      {seq(count).map((i) => {
        const n = low + i;
        return (
          <g key={i}>
            {dot(x(n), 43, 9, n === start ? gold : blue)}
            {text(n, x(n), 70, count > 7 ? 15 : 18)}
          </g>
        );
      })}
      {first && <Cue at={1}>{ring(x(start), 43, 19)}</Cue>}
      {seq(how === "stop" ? start : steps - Number(first)).map((i) => {
        const from = x(start + (right ? i : -i)),
          d = right ? gap : -gap;
        return (
          <g key={i}>
            {trace(
              i + 1 + Number(first),
              `M${from} 36q${d / 2} -46 ${d} 0l${right ? -8 : 8} -4m${right ? 8 : -8} 4v-9`,
              3,
            )}
          </g>
        );
      })}
      {how === "stop" && <Cue at={start}>{path(`M${x(0) - 6} 10V50`, "#a74518", 4)}</Cue>}
    </>
  );
}
