import { Cue } from "./MethodPreview";
import type { ReasonScene } from "./reason-scene";
import { path, box, strip, text, ink, gold, blue, accent, arrow, seq, cross, trace, dot } from "./MethodArt";

export function slice(cx: number, cy: number, r: number, n: number, selected: number) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 2} stroke="#277338" stroke-width="4" fill="white" />
      {seq(n).map((i) => (
        <g key={i} transform={`rotate(${(i * 360) / n} ${cx} ${cy})`}>
          <path
            d={`M${cx} ${cy}v${-r}a${r} ${r} 0 0 1 ${r * Math.sin((Math.PI * 2) / n)} ${r * (1 - Math.cos((Math.PI * 2) / n))}Z`}
            fill={i < selected ? "#ff8086" : "white"}
            stroke="#733349"
            stroke-width="1.4"
          />
          {i < selected && (
            <g transform={`rotate(${180 / n} ${cx} ${cy})`}>{dot(cx, cy - r * 0.7, 3, ink)}</g>
          )}
        </g>
      ))}
    </g>
  );
}
export function fraction(scene: ReasonScene, how: "part" | "whole" | "other") {
  const [a = 0, b = 4] = scene.values;
  const n = scene.topic === "senilai" ? 8 : b;
  const painted = scene.topic === "senilai" ? a * 2 : a;
  const start = how === "other" ? painted : 0,
    end = how === "part" ? painted : n;
  const width = scene.object === "semangka" ? 127 : 196,
    unit = width / n,
    x = 206 - width;
  return (
    <>
      {scene.object === "semangka" && slice(37, 39, 31, n, painted)}
      {strip(x, 10, width, 27, n, painted)}
      {seq(end - start).map((i) => (
        <Cue at={i + 1} key={i}>
          {dot(x + (start + i + 0.5) * unit, 51, Math.min(14, unit * 0.65), gold)}
        </Cue>
      ))}
      {trace(end - start + 1, `M${x + start * unit} 60v8h${unit * (end - start)}v-8`, 3)}
    </>
  );
}
export function equivalent(scene: ReasonScene, how: "equal" | "denominator" | "plus") {
  const [a = 0, b = 4] = scene.values;
  const n = scene.topic === "desimal" ? 10 : b;
  const count = how === "equal" ? a * 2 : how === "plus" ? a + 4 : a;
  if (scene.object === "semangka")
    return (
      <>
        {slice(42, 39, 33, n, a)}
        <Cue at={1}>{arrow(88, 40, 127)}</Cue>
        <Cue at={2}>{slice(173, 39, 33, n * 2, count)}</Cue>
      </>
    );
  const edge = 12 + (a * 192) / n;
  return (
    <>
      {strip(12, 5, 192, 23, n, a)}
      <Cue at={1}>{strip(12, 51, 192, 23, n * 2, count)}</Cue>
      <Cue at={2}>
        {path(`M${edge} 4V75`, accent, 3.5)}
        {arrow(edge - 9, 31, edge - 9, 46)}
        {how === "plus" && text("+ 4", edge > 130 ? 49 : 165, 46, 18)}
      </Cue>
    </>
  );
}
export function decimal(scene: ReasonScene, how: "tenths" | "whole" | "hundredths") {
  const a = scene.values[0]!;
  const symbols = how === "whole" ? ["?"] : how === "tenths" ? ["0", ",", "?"] : ["0", ",", "0", "?"];
  return (
    <>
      {scene.object === "semangka" ? slice(39, 40, 33, 10, a) : strip(5, 22, 103, 36, 10, a)}
      <Cue at={1}>{arrow(114, 40, 136)}</Cue>
      {symbols.map((v, i) => (
        <Cue key={i} at={2 + i} kind="point">
          {v === "?" && box(146 + i * 16, 22, 18, 33, gold)}
          {text(v === "?" && scene.confirmedNumber !== undefined ? a : v, 155 + i * 16, 47, 22)}
        </Cue>
      ))}
    </>
  );
}
export function joinParts({ values: [a = 0, n = 12, b = 0] }: ReasonScene, how: "top" | "both" | "bottom") {
  const top = how !== "bottom",
    bottom = how !== "top";
  return (
    <>
      {strip(3, 5, 117, 17, n, a)}
      {strip(3, 30, 117, 17, n, 0, b)}
      {text("+", 132, 32, 20)}
      <Cue at={1}>
        {text(top ? `${a} + ${b}` : a, 177, 23, 18)}
        {path("M145 30H209")}
      </Cue>
      <Cue at={2}>{text(bottom ? `${n}+${n}` : n, 177, 52, 18)}</Cue>
      <Cue at={3}>
        {strip(3, 56, 117, 20, bottom ? n * 2 : n, a, top ? b : 0)}
        {top && path(`M${3 + (117 * a) / (bottom ? 2 * n : n)} 55v22`, accent, 3)}
      </Cue>
    </>
  );
}
// The lesson and the completed model use four blocks of 25 whole cells.
// At 50%, either half has the same size, so show which kind of cell was counted.
function hundred(painted: number, countPainted: boolean) {
  const cells = seq(5)
    .map((i) => `M0 ${7 * i}h35 M${7 * i} 0v35`)
    .join("");
  const marks = seq(25)
    .map((i) => `M${(i % 5) * 7 + 2} ${Math.floor(i / 5) * 7 + 5}l3 -3`)
    .join("");
  return seq(4).map((i) => {
    const filled = i < painted;
    const counted = filled === countPainted;
    return (
      <g
        key={i}
        transform={`translate(${5 + (i % 2) * 36} ${5 + Math.floor(i / 2) * 36})`}
        data-painted={filled}
        data-counted={counted}
      >
        {box(0, 0, 35, 35, filled ? blue : "white", 0)}
        {path(cells, ink, 0.9)}
        {filled && path(marks, accent, 1)}
        {counted && (
          <Cue at={1}>
            <rect x="0" y="0" width="35" height="35" stroke="#a55b09" fill="none" stroke-width="3" />
          </Cue>
        )}
      </g>
    );
  });
}
export function percent({ values: [a = 0], confirmedNumber }: ReasonScene, how: "hundred" | "ten" | "other") {
  const painted = how !== "other";
  const count = (painted ? a : 4 - a) * 25;
  return (
    <>
      {hundred(a, painted)}
      <Cue at={1}>
        {arrow(81, 39, 94)}
        {box(102, 9, 20, 20, painted ? blue : "white", 2)}
        {painted && path("M106 25l12 -12", accent, 2)}
      </Cue>
      <Cue at={2}>
        {text(confirmedNumber === undefined ? "?" : count, 143, 28, 22)}
        {path("M100 36h61")}
        {text(how === "ten" ? 10 : 100, 130, 60, 22)}
      </Cue>
      <Cue at={3}>
        {arrow(165, 39, 179)}
        {text("%", 199, 48, 26)}
      </Cue>
    </>
  );
}
export function price(_scene: ReasonScene, how: "pay" | "cut" | "add") {
  return (
    <>
      {seq(4).map((i) => (
        <g key={i}>
          <Cue at={1} kind={(i === 3 && how === "pay") || (i !== 3 && how === "cut") ? "fade" : "point"}>
            {box(5 + 42 * i, 18, 37, 35, i === 3 ? gold : blue, 6)}
            {text("Rp", 23 + 42 * i, 41, 18)}
          </Cue>
        </g>
      ))}
      {how === "pay" ? (
        <>
          <Cue at={1}>{cross(149, 35, 18)}</Cue>
          {trace(2, "M5 59v9h121v-9", 3)}
        </>
      ) : how === "cut" ? (
        trace(2, "M131 59v9h37v-9", 3)
      ) : (
        <>
          <Cue at={1}>{path("M184 9h14M191 3v12", ink, 3.2)}</Cue>
          <Cue at={2} kind="move" dx={-42}>
            {box(173, 18, 37, 35, gold, 6)}
            {text("Rp", 191, 41, 18)}
          </Cue>
        </>
      )}
    </>
  );
}
