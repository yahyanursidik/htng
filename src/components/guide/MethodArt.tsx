import { Cue } from "./MethodPreview";
import type { ReasonScene } from "./reason-scene";
import { ObjectArt } from "../learning/VisualObject";
import { AppleArt } from "../orchard/Apple";

// Shared 216 × 80 drawing space. Position, grouping and outlines also encode the distinctions.
export const ink = "#123e60",
  blue = "#7bd4ff",
  gold = "#ffcf59",
  pale = "#eaf6ff",
  red = "#af3026",
  accent = "#075e9e";
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export const centered = (i: number, n: number, gap: number, cx = 108) => cx + (i - (n - 1) / 2) * gap;
export function text(value: string | number, x: number, y: number, size = 20, color = ink) {
  return (
    <text x={x} y={y} font-size={size} fill={color}>
      {value}
    </text>
  );
}
export function path(d: string, color = ink, w = 2.4) {
  return (
    <path
      pathLength="1"
      d={d}
      fill="none"
      stroke={color}
      stroke-width={w}
      stroke-linejoin="round"
      stroke-linecap="round"
    />
  );
}
export function box(x: number, y: number, w: number, h: number, fill = pale, r = 4, stroke = ink) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} rx={r} stroke={stroke} stroke-width={1.7} />;
}
export function arrow(x: number, y: number, to: number, endY = y) {
  const angle = (Math.atan2(endY - y, to - x) * 180) / Math.PI;
  return (
    <g>
      {path(`M${x} ${y}L${to} ${endY}`, accent, 3)}
      <g transform={`translate(${to} ${endY}) rotate(${angle})`}>{path("M-7 -6 0 0 -7 6", accent, 3)}</g>
    </g>
  );
}
export function cross(x: number, y: number, size = 13) {
  return (
    <g>
      {path(`M${x - size} ${y + size}l${size * 2} ${-size * 2}`, "white", 6)}
      {path(`M${x - size} ${y + size}l${size * 2} ${-size * 2}`, red, 3.8)}
    </g>
  );
}
export function ring(x: number, y: number, size: number) {
  return <circle cx={x} cy={y} r={size / 2} fill="none" stroke={accent} stroke-width="2.6" />;
}
export function piece(
  scene: ReasonScene,
  x: number,
  y: number,
  d: number,
  second = false,
  icon?: "basket" | "wheel",
) {
  const { object } = scene;
  const size = object === "apel" ? 100 : 64;
  return object ? (
    <g
      data-object={icon ?? object}
      transform={`translate(${x - d / 2} ${y - d / 2}) scale(${d / size})`}
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      {object === "apel" ? <AppleArt gold={second} /> : <ObjectArt theme={object} icon={icon} />}
    </g>
  ) : (
    <circle
      data-object="counter"
      cx={x}
      cy={y}
      r={d * 0.41}
      fill={second ? gold : blue}
      stroke={ink}
      stroke-width="1.6"
    />
  );
}
export function dot(x: number, y: number, size = 10, fill = blue) {
  return <circle cx={x} cy={y} r={size / 2} fill={fill} stroke={ink} stroke-width="1.5" />;
}
export function trace(at: number, d: string, w = 4, color = accent) {
  return (
    <Cue at={at} kind="trace">
      {path(d, color, w)}
    </Cue>
  );
}
export function strip(
  x: number,
  y: number,
  width: number,
  height: number,
  n: number,
  count: number,
  second = 0,
) {
  const unit = width / n;
  return seq(n).map((i) => (
    <g key={i}>
      {box(x + i * unit, y, unit, height, i < count ? blue : i < count + second ? gold : "white", 0)}
      {i < count &&
        unit > 6 &&
        path(
          `M${x + i * unit + unit * 0.22} ${y + height * 0.74}l${unit * 0.56} ${-height * 0.48}`,
          accent,
          1.6,
        )}
    </g>
  ));
}
