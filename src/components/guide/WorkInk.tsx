import type { TargetedPointerEvent, SVGAttributes } from "preact";
import { useState, useRef } from "preact/hooks";
import { jerseyAt, transfers, visibleDot, type Point, type Stroke } from "./marked-work";
import { localInk } from "./free-marks";
import type { ReasonScene } from "./reason-scene";

interface Props {
  scene: ReasonScene;
  strokes: Stroke[];
  demo?: boolean;
  label?:string;
  onDraw?: (stroke: Stroke) => void;
}
function point(e: TargetedPointerEvent<SVGSVGElement>, height: number): Point {
  const rect = e.currentTarget.getBoundingClientRect();
  return [
    Math.round(((e.clientX - rect.left) * 288) / rect.width),
    Math.round(((e.clientY - rect.top) * height) / rect.height),
  ];
}
function Mark({ stroke, demo }: { stroke: Stroke; demo?: boolean }) {
  const [x, y] = stroke[0]!;
  if (stroke.length === 1)
    return (
      <g class="ink-dot">
        <circle cx={x} cy={y} r={8} fill="#ffda63" stroke="#fff" stroke-width={4} />
        <circle cx={x} cy={y} r={8} fill="#ffda63" stroke="#113d61" stroke-width={2} />
        <circle cx={x} cy={y} r={3} fill="#113d61" />
      </g>
    );
  const [u, v] = stroke.at(-1)!;
  const [prevX, prevY] = stroke.at(-2)!;
  const angle = (Math.atan2(v - prevY, u - prevX) * 180) / Math.PI;
  return (
    <g class="ink-line" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <polyline stroke="white" stroke-width="6" points={stroke.join(" ")} />
      <polyline stroke="#0d5287" stroke-width="3.5" pathLength="1" points={stroke.join(" ")} />
      {demo && (
        <g transform={`translate(${u},${v}) rotate(${angle})`}>
          <path d="M-8 -6L0 0L-8 6" stroke="white" stroke-width="6" />
          <path d="M-8 -6L0 0L-8 6" stroke="#0d5287" stroke-width="3.5" />
        </g>
      )}
    </g>
  );
}
// A line is a free stroke until its ends actually touch a cake and a
// recipient. Keep the allocation visible even after the line fades.
function DrawnWork({ scene, strokes, demo }: Props) {
  const row = scene.topic === "faktor";
  if (row || scene.topic === "pembagian") {
    const { moves, shares } = transfers(scene, strokes);
    return (
      <>
        {strokes.map((stroke, i) => {
          const move = moves[i];
          if (!move) return <Mark key={i} stroke={stroke} demo={demo} />;
          const {
            from: [x, y],
            center: [cx, cy],
            child,
            slot,
          } = move;
          const n = shares[child]!;
          const plate = scene.story && !row;
          const width = plate ? Math.ceil(Math.sqrt(n)) : 6;
          const band = Math.floor(slot / width);
          const size = row
            ? Math.min(16, 158 / n, 50 / scene.values[1]!)
            : plate
              ? Math.min(15, 26 / width)
              : Math.min(11, 44 / Math.min(6, n), 40 / Math.ceil(n / 6));
          const col = row ? slot : slot % width,
            cols = row ? n : Math.min(width, n - width * band);
          const u = cx + (col - (cols - 1) / 2) * size;
          const v = row
            ? cy
            : plate
              ? cy + (band - (Math.ceil(n / width) - 1) / 2) * size
              : 133 - band * size;
          return (
            <g key={i} class="ink-line ink-move">
              <circle
                cx={x}
                cy={y}
                r={11}
                stroke="#7594aa"
                stroke-width={1.5}
                stroke-dasharray="3 2"
                fill="#eef6fb"
              />
              {!scene.story && !row && slot === 0 && (
                <rect x={cx - 12} y={119} width={24} height={24} fill="#eaf6ff" rx={6} />
              )}
              <circle
                data-placement={scene.story ? child : undefined}
                cx={u}
                cy={v}
                r={size * 0.43}
                fill={scene.story && !row ? "#ffae3d" : "#ffce54"}
                stroke="#113d61"
                stroke-width={1.4}
              />
              {scene.story && !row ? (
                <ellipse
                  cx={u + size * 0.15}
                  cy={v - size * 0.33}
                  rx={size * 0.22}
                  ry={size * 0.13}
                  fill="#216c36"
                />
              ) : (
                <circle cx={u} cy={v} r={size * 0.15} fill="#855222" />
              )}
              {i === strokes.length - 1 && (
                <polyline
                  fill="none"
                  stroke="#105d94"
                  stroke-width={2.5}
                  stroke-dasharray="4 4"
                  points={stroke.join(" ")}
                />
              )}
            </g>
          );
        })}
      </>
    );
  }
  return (
    <>
      {strokes.map((stroke, i) => {
        if (scene.topic === "median" && i < 5) {
          const value = jerseyAt(stroke, scene.values);
          if (value !== undefined) {
            const x = 144 + (i - 2) * 53;
            return (
              <g class="ink-dot" key={i}>
                <circle
                  cx={34 + 55 * scene.values.indexOf(value)}
                  cy={40}
                  r={14}
                  stroke="#114974"
                  stroke-width={2}
                  fill="none"
                />
                <rect
                  x={x - 16}
                  y={104}
                  width={32}
                  height={31}
                  rx={4}
                  fill={!scene.unprompted && i === 2 ? "#ffda63" : "#fff"}
                />
                <text x={x} y={127} text-anchor="middle" font-size={21} font-weight={900} fill="#113d61">
                  {value}
                </text>
              </g>
            );
          }
        }
        const shown = stroke.length === 1 ? [visibleDot(scene, stroke[0]!)] : stroke;
        return <Mark key={i} stroke={shown} demo={demo} />;
      })}
    </>
  );
}

export default function WorkInk({ scene, strokes, onDraw, demo,label }: Props) {
  const height = scene.unprompted?.height ?? (scene.unprompted ? 220 : 144);
  // Extra objects share the same sheet, but they are not participants in
  // a distribution or an ordered list of race times.
  const layout = scene.unprompted;
  const local = layout ? localInk(strokes, layout) : strokes;
  const pointer = useRef<number | undefined>(undefined);
  const [pending, draw] = useState<Stroke>([]);
  const [cursor, move] = useState<Point>();
  const cancel = () => {
    pointer.current = undefined;
    draw([]);
  };
  const handlers: SVGAttributes<SVGSVGElement> = onDraw
    ? {
        tabIndex: 0,
        role: "application",
        "aria-label":label??
          "Kertas coret. Ketuk atau gambar. Dengan papan ketik gunakan panah, lalu spasi untuk menandai.",
        onPointerDown: (e) => {
          if (!e.isPrimary || e.button !== 0 || pointer.current !== undefined) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(undefined);
          draw([point(e, height)]);
        },
        onPointerMove: (e) => {
          if (pointer.current !== e.pointerId) return;
          const [x, y] = point(e, height);
          if (x < 0 || x > 288 || y < 0 || y > height) return;
          draw((prev) => {
            const last = prev.at(-1);
            if (!last || prev.length >= 240 || Math.hypot(x - last[0], y - last[1]) < 3) return prev;
            return [...prev, [x, y]];
          });
        },
        onPointerUp: (e) => {
          if (pointer.current !== e.pointerId) return;
          if (pending.length) onDraw(pending);
          cancel();
        },
        onLostPointerCapture: cancel,
        onPointerCancel: cancel,
        onBlur: () => move(undefined),
        onFocus: (e) => {
          if (e.currentTarget.matches(":focus-visible")) move([144, 72]);
        },
        onKeyDown: (e) => {
          const [x, y] = cursor ?? [144, 72];
          const step = e.shiftKey ? 2 : 10;
          if (e.key === " " || e.key === "Enter") onDraw([[x, y]]);
          else if (e.key === "ArrowRight") move([Math.min(286, x + step), y]);
          else if (e.key === "ArrowLeft") move([Math.max(2, x - step), y]);
          else if (e.key === "ArrowUp") move([x, Math.max(2, y - step)]);
          else if (e.key === "ArrowDown") move([x, Math.min(height - 2, y + step)]);
          else return;
          e.preventDefault();
        },
      }
    : { "aria-hidden": true };
  return (
    <svg viewBox={"0 0 288 " + height} preserveAspectRatio="none" class="work-ink" {...handlers}>
      {layout ? (
        <>
          <g transform={"translate(0 " + layout.facts + ")"}>
            <DrawnWork scene={scene} strokes={local.filter((s) => s[0]![1] < 144)} demo={demo} />
          </g>
          <g transform={"translate(0 " + layout.change + ")"}>
            {local.map((line, i) => {
              const [x, y] = line[0]!;
              if (y < 144) return null;
              // A dot would cover the very number the child just marked.
              // Give both quantity labels the same neutral underline.
              const cx = x < 144 ? 72 : 216;
              if (layout.numberRow && line.length === 1 && y >= 212 && y <= 246 && Math.abs(x - cx) <= 58)
                return (
                  <g key={i} class="ink-dot" stroke-linecap="round">
                    <path d={"M" + (cx - 33) + " 243h66"} stroke="#113d61" stroke-width="4.5" />
                    <path d={"M" + (cx - 33) + " 243h66"} stroke="#ffda63" stroke-width="2" />
                  </g>
                );
              return <Mark key={i} stroke={line} demo={demo} />;
            })}
          </g>
        </>
      ) : (
        <DrawnWork scene={scene} strokes={strokes} demo={demo} />
      )}

      {pending.length > 0 && <Mark stroke={pending} />}
      {cursor && (
        <g transform={`translate(${cursor[0]},${cursor[1]})`}>
          <circle r="10" fill="white" stroke="#123e60" stroke-width="2" />
          <path d="M-6 0H6M0-6V6" stroke="#123e60" stroke-width="2.5" />
        </g>
      )}
    </svg>
  );
}
