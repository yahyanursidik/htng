import { Cue } from "./MethodPreview";
import { balanceMoves } from "./success-plan";
import type { ReasonScene } from "./reason-scene";
import {
  piece,
  seq,
  centered,
  ink,
  blue,
  gold,
  accent,
  pale,
  box,
  text,
  path,
  trace,
  arrow,
} from "./MethodArt";

export function diagram({ values: [a = 0, b = 0] }: ReasonScene, how: "difference" | "add" | "width") {
  const width = Math.min(29, 170 / b);
  return (
    <>
      {[a, b].map((n, row) => (
        <g key={row}>
          {seq(n).map((i) => (
            <Cue
              key={i}
              at={how === "difference" ? i + 1 : row + 1}
              kind={how === "difference" && i < a ? "fade" : "point"}
            >
              {box(15 + width * i, 9 + row * 39, width, 23, row ? gold : blue, 1)}
            </Cue>
          ))}
        </g>
      ))}
      {how === "difference" ? (
        <>
          {seq(a).map((i) => (
            <Cue key={i} at={i + 1}>
              {path(`M${15 + width * (i + 0.5)} 32v16`, ink, 2.5)}
            </Cue>
          ))}
          {trace(a + 1, `M${15 + width * a} 42v-7h${width * (b - a)}v7`, 3)}
        </>
      ) : how === "add" ? (
        <Cue at={2}>{text("+", 198, 49, 28)}</Cue>
      ) : (
        <Cue at={3}>
          {arrow(6, 10, 6, 31)}
          {arrow(6, 47, 6, 70)}
          {arrow(6, 70, 6, 47)}
          {arrow(6, 31, 6, 10)}
        </Cue>
      )}
    </>
  );
}
export function average(scene: ReasonScene, how: "level" | "big" | "add") {
  const values = scene.values,
    mean = values.reduce((a, b) => a + b, 0) / 3,
    max = Math.max(...values);
  const moves = how === "level" ? balanceMoves(values) : [];
  const tallest = values.indexOf(max);
  const cols = scene.object ? 2 : 1,
    gap = 69 / Math.ceil(max / cols);
  const x = (g: number, i = 0) => centered(g, 3, 70) + (cols === 2 ? ((i % 2) - 0.5) * 21 : 0);
  const y = (i: number) => 74 - (Math.floor(i / cols) + 0.5) * gap;
  return (
    <>
      {path("M15 76h186")}
      {values.map((n, g) => (
        <g key={g}>
          {seq(n).map((i) => {
            const moving = moves.find((move) => move.from === g && move.index === i);
            const dst = moving?.to ?? g;
            const level = moving?.slot ?? i;
            const thing = scene.object
              ? piece(scene, x(dst, level), y(level), Math.min(gap, 20))
              : box(x(dst) - 18, 74 - (level + 1) * gap, 36, gap, moving || g === tallest ? gold : blue, 1);
            return moving ? (
              <Cue key={i} at={moving.step} kind="move" dx={x(g, i) - x(dst, level)} dy={y(i) - y(level)}>
                {thing}
              </Cue>
            ) : (
              <Cue key={i} at={g + 1} kind={how === "big" && n < max ? "fade" : "point"}>
                {thing}
              </Cue>
            );
          })}
          {how === "add" && g < 2 && <Cue at={g + 1}>{text("+", centered(g, 3, 70) + 35, 57, 19)}</Cue>}
        </g>
      ))}
      {how === "level" && (
        <>
          {trace(3, `M15 ${71 - Math.ceil(mean / cols) * gap}H201`, 3)}
          {moves.map(({ from, to, step }) => {
            const dir = Math.sign(to - from);
            return (
              <Cue key={step} at={step - 1}>
                <Cue at={step} kind="until">
                  {arrow(centered(from, 3, 70) + dir * 23, 14, centered(to, 3, 70) - dir * 23)}
                </Cue>
              </Cue>
            );
          })}
        </>
      )}
      {how === "big" && trace(3, `M${centered(tallest, 3, 70) - 24} 3h48v72h-48z`, 3)}
    </>
  );
}
export function cups(n: number, x: number, width: number, y: number) {
  return seq(n).map((i) => (
    <g
      key={i}
      transform={`translate(${centered(i, n, Math.min(width / n, 20), x)} ${y}) scale(${Math.min(1, width / n / 18)})`}
    >
      <path d="M-7 -9H7L5 8H-5Z" fill={blue} stroke={ink} stroke-width="2" />
      {path("M-6 -3H6", ink, 1.5)}
    </g>
  ));
}
export function spoons(n: number, x: number, width: number, y: number) {
  return seq(n).map((i) => (
    <g
      key={i}
      transform={`translate(${centered(i, n, Math.min(width / n, 17), x)} ${y}) scale(${Math.min(1, width / n / 14)})`}
    >
      <path d="M-1.8 12V0C-10 -5-4-13 0-13S10-5 1.8 0V12Z" stroke={ink} stroke-width="1.8" fill={gold} />
    </g>
  ));
}
export function recipe(
  { values: [a = 0, b = 0, c = 0] }: ReasonScene,
  how: "scale" | "plus" | "same" | "one",
) {
  const groups = c / a,
    width = 207 / groups;
  if (how === "plus")
    return (
      <>
        {spoons(b, 48, 84, 39)}
        <Cue at={1}>{text("+", 104, 49, 25)}</Cue>
        {seq(groups).map((i) => (
          <Cue key={i} at={i + 2}>
            {cups(a, 161, 88, centered(i, groups, 24, 39))}
          </Cue>
        ))}
      </>
    );
  return (
    <>
      {seq(groups).map((i) => {
        const cx = centered(i, groups, width);
        const n = how === "scale" || !i ? b : how === "one" ? 1 : 0;
        return (
          <g key={i}>
            {box(cx - width / 2 + 2, 6, width - 4, 68, "white", 8)}
            <Cue at={i + 1}>{cups(a, cx, width - 9, 24)}</Cue>
            <Cue at={i + 2}>{n ? spoons(n, cx, width - 9, 55) : path(`M${cx - 9} 55h18`, ink, 3)}</Cue>
          </g>
        );
      })}
    </>
  );
}
export function middle({ values }: ReasonScene, how: "sort" | "big" | "sum") {
  const shown = how === "sort" ? [...values].sort((a, b) => a - b) : values;
  const x = (i: number) => centered(i, values.length, 43);
  const selected = how === "sort" ? 2 : shown.indexOf(Math.max(...values));
  if (how === "sum")
    return (
      <>
        {values.map((v, i) => (
          <Cue key={i} at={i + 1} kind="point">
            {text(v, x(i), 47, 21)}
            {i > 0 && text("+", x(i) - 21, 47, 17)}
          </Cue>
        ))}
        {trace(5, "M12 58v7h192v-7", 3)}
      </>
    );
  return (
    <>
      {values.map((n, i) => (
        <g key={n}>{text(n, x(i), 21, 18)}</g>
      ))}
      {shown.map((n, i) => (
        <g key={n}>
          <Cue at={1} kind="move" dx={x(values.indexOf(n)) - x(i)}>
            {box(x(i) - 16, 38, 32, 34, pale, 6)}
            {text(n, x(i), 62, 21)}
          </Cue>
        </g>
      ))}
      <Cue at={2}>
        {box(x(selected) - 16, 38, 32, 34, gold, 6)}
        {text(shown[selected]!, x(selected), 62, 21)}
        {path(`M${x(selected) - 5} 27l5 5 5-5`, accent, 3)}
      </Cue>
    </>
  );
}
