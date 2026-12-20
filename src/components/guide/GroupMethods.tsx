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
  box,
  dot,
  text,
  path,
  trace,
  arrow,
  strip,
} from "./MethodArt";

function rod(x: number, y: number, scene: ReasonScene) {
  return (
    <g>
      {scene.object && strip(x, y, 110, 19, 10, 0)}
      {seq(10).map((i) => (
        <g key={i}>
          {scene.object ? piece(scene, x + i * 11 + 5.5, y + 9.5, 11) : box(x + i * 11, y, 11, 19, blue, 0)}
        </g>
      ))}
    </g>
  );
}
export function places(scene: ReasonScene, how: "tens" | "trade" | "one" | "swap" | "extra") {
  const [a = 0, b = 0] = scene.values;
  if (how === "swap")
    return (
      <>
        {rod(17, 4, scene)}
        {scene.object ? piece(scene, 167, 14, 24) : box(158, 4, 19, 19, gold)}
        {arrow(98, 29, 147, 52)}
        {arrow(146, 29, 98, 52)}
        <Cue at={1} kind="move" dx={72}>
          {box(72, 53, 26, 25, gold)}
          {text(b, 85, 73, 21)}
        </Cue>
        <Cue at={2} kind="move" dx={-72}>
          {box(144, 53, 26, 25, blue)}
          {text(a, 157, 73, 21)}
        </Cue>
      </>
    );
  if (how === "trade" || how === "extra")
    return (
      <>
        {seq(10).map((i) => (
          <g key={i}>{box(6 + 21 * i, 3, 15, 15, blue, 1)}</g>
        ))}
        {arrow(62, 23, 62, 43)}
        <Cue at={1}>{rod(7, 50, scene)}</Cue>
        <Cue at={2}>
          {how === "trade" ? (
            text("= 10", 167, 67, 24)
          ) : (
            <>
              {text("+", 135, 67, 24)}
              {seq(10).map((i) => (
                <g key={i}>{box(153 + (i % 5) * 12, 48 + Math.floor(i / 5) * 13, 11, 11, blue, 1)}</g>
              ))}
            </>
          )}
        </Cue>
      </>
    );
  return (
    <>
      {rod(8, 8, scene)}
      <Cue at={1}>{text(how === "one" ? "= 1" : "= 10", 165, 25, 24)}</Cue>
      <Cue at={2}>
        {scene.object ? piece(scene, 63, 56, 28) : box(53, 47, 20, 20, gold)}
        {text("= 1", 165, 65, 24)}
      </Cue>
    </>
  );
}
function placeLine(n: number, x: number, y: number) {
  return (
    <g>
      {box(x - 25, y - 18, 25, 25, blue)}
      {text(Math.floor(n / 10), x - 12.5, y + 1, 19)}
      {box(x, y - 18, 25, 25, gold)}
      {text(n % 10, x + 12.5, y + 1, 19)}
    </g>
  );
}
export function adding({ values: [a = 0, b = 0] }: ReasonScene, how: "bundle" | "side" | "ignore") {
  if (how === "side")
    return (
      <>
        <Cue at={1} kind="move" dx={-43}>
          {placeLine(a, 83, 46)}
        </Cue>
        <Cue at={2} kind="move" dx={43}>
          {placeLine(b, 133, 46)}
        </Cue>
        {trace(3, "M58 60v6h100v-6", 3)}
      </>
    );
  const ones = (a % 10) + (b % 10);
  return (
    <>
      {placeLine(a, 47, 23)}
      {placeLine(b, 47, 57)}
      {text("+", 11, 57, 22)}
      {path("M20 71H75")}
      {how === "ignore" ? (
        <>
          <Cue at={1}>
            {cross(60, 18, 13)}
            {cross(60, 52, 13)}
          </Cue>
          <Cue at={2}>
            {arrow(84, 37, 104)}
            {text(`${a - (a % 10)} + ${b - (b % 10)}`, 158, 44, 21)}
          </Cue>
        </>
      ) : (
        <>
          {arrow(83, 36, 99)}
          {seq(Math.max(10, ones)).map((i) => (
            <g key={i}>
              {box(107 + (i % 5) * 19, 6 + Math.floor(i / 5) * 17, 18, 16, "white", 2)}
              {i < ones && (
                <Cue at={i < a % 10 ? 1 : 2}>
                  {dot(116 + (i % 5) * 19, 14 + Math.floor(i / 5) * 17, 12, i < a % 10 ? blue : gold)}
                </Cue>
              )}
            </g>
          ))}
          <Cue at={3}>
            {ones >= 10 ? (
              <>
                {path("M106 4h97v36h-97z", accent, 3)}
                {text("10", 154, ones > 10 ? 76 : 65, 20)}
              </>
            ) : (
              text(`${a % 10} + ${b % 10}`, 154, 65, 20)
            )}
          </Cue>
        </>
      )}
    </>
  );
}
export function taking({ values: [a = 0, b = 0] }: ReasonScene, how: "open" | "reverse" | "plus") {
  const x = a % 10,
    y = b % 10,
    borrow = x < y;
  return (
    <>
      {placeLine(a, 45, 23)}
      {placeLine(b, 45, 58)}
      {text(how === "plus" ? "+" : "−", 10, 57, 24)}
      {path("M19 73H72")}
      {how === "open" ? (
        <>
          <Cue at={1}>
            {borrow ? (
              <>
                {arrow(23, 35, 57)}
                {strip(91, 5, 112, 18, 10, 10)}
              </>
            ) : (
              path("M19 4v63M71 4v63", accent, 3)
            )}
          </Cue>
          <Cue at={2}>
            {text(`${borrow ? 10 + x : x} − ${y}`, 148, 46, 21)}
            {text(`${Math.floor(a / 10) - Number(borrow)} − ${Math.floor(b / 10)}`, 148, 71, 19, accent)}
          </Cue>
        </>
      ) : (
        <>
          <Cue at={1}>
            {how === "reverse" ? arrow(83, x < y ? 55 : 17, 83, x < y ? 17 : 55) : arrow(83, 38, 100)}
          </Cue>
          <Cue at={2}>
            {text(how === "plus" ? `${a} + ${b}` : `${Math.max(x, y)} − ${Math.min(x, y)}`, 155, 46, 22)}
          </Cue>
        </>
      )}
    </>
  );
}

function ratio(scene: ReasonScene, how: "one" | "repeat" | "both") {
  const [groups = 0, each = 0] = scene.values;
  const vehicle = scene.object === "motor" || scene.object === "mobil";
  const icon = vehicle ? "wheel" : undefined;
  return (
    <>
      {piece(scene, 43, 20, 37, false, vehicle ? undefined : "basket")}
      {arrow(69, 19, 100)}
      {seq(each).map((i) => (
        <g key={i}>{piece(scene, centered(i, each, 26, 157), 19, 24, false, icon)}</g>
      ))}
      <Cue at={1}>
        {how === "one" ? (
          <>
            {text(groups, 19, 67, 23)}
            {piece(scene, 44, 60, 31, false, vehicle ? undefined : "basket")}
            {cross(33, 59, 18)}
          </>
        ) : (
          <>
            {text(groups, 19, 67, 23)}
            {piece(scene, 44, 60, 31, false, vehicle ? undefined : "basket")}
          </>
        )}
        {how === "both" ? text("+", 82, 67, 25) : arrow(68, 59, 97)}
      </Cue>
      <Cue at={2}>
        {how === "repeat" && text(groups + " ×", 125, 67, 21)}
        {box(151, 43, 58, 32, pale, 6)}
        {text(each, 166, 66, 20)}
        {piece(scene, 190, 59, 26, false, icon)}
      </Cue>
    </>
  );
}
export function multiply(scene: ReasonScene, how: "one" | "repeat" | "both") {
  if (scene.topic === "perbandingan") return ratio(scene, how);
  const [groups = 0, each = 0] = scene.values;
  const width = 208 / groups,
    d = Math.min(23, (width - 10) / 2);
  if (how === "both")
    return (
      <>
        {seq(groups).map((i) => (
          <Cue at={i + 1} kind="point" key={i}>
            {box(19, 5 + (i * 70) / groups, 55, 70 / groups - 3, "white", 4)}
          </Cue>
        ))}
        <Cue at={groups + 1}>
          {text("+", 103, 49, 27)}
          {seq(each).map((i) => (
            <g key={i}>
              {piece(scene, 151 + (i % 2) * 28, each > 2 ? 25 + 29 * Math.floor(i / 2) : 40, 26, true)}
            </g>
          ))}
        </Cue>
      </>
    );
  return (
    <>
      {seq(groups).map((g) => {
        const cx = centered(g, groups, width);
        return (
          <g key={g}>
            <Cue at={how === "one" ? 1 : g + 1} kind={how === "one" && g ? "fade" : "point"}>
              {box(cx - width / 2 + 3, 5, width - 6, 50, pale, 8)}
              {seq(each).map((i) => (
                <g key={i}>
                  {piece(
                    scene,
                    cx + ((i % 2) - 0.5) * d,
                    each > 2 ? 19 + 22 * Math.floor(i / 2) : 30,
                    d,
                    !!(g % 2),
                  )}
                </g>
              ))}
            </Cue>
            {(!g || how === "repeat") && (
              <Cue at={g + 1}>
                {text(each, cx, 75, 18)}
                {g > 0 && text("+", cx - width / 2, 75, 19)}
              </Cue>
            )}
          </g>
        );
      })}
    </>
  );
}

export function share(scene: ReasonScene, how: "fair" | "copy" | "single" | "take", byRound = false) {
  const [total = 0, groups = 0] = scene.values;
  const each = total / groups,
    width = Math.min(95, 210 / groups),
    gap = Math.min(22, 202 / total);
  const x = (i: number) => centered(i, total, gap);
  if (how === "take")
    return (
      <>
        {seq(total).map((i) => (
          <g key={i}>
            {piece(scene, x(i), 19, gap * 0.96)}
            {i < groups && <Cue at={i + 1}>{cross(x(i), 19, gap * 0.45)}</Cue>}
          </g>
        ))}
        <Cue at={groups + 1}>{text(`${total} − ${groups}`, 108, 67, 25)}</Cue>
      </>
    );
  return (
    <>
      {seq(groups).map((g) => (
        <g key={g}>{box(centered(g, groups, width) - width / 2 + 2, 32, width - 4, 45, pale, 8)}</g>
      ))}
      {how === "copy" ? (
        <>
          {seq(total).map((i) => (
            <g key={i}>{piece(scene, x(i), 14, gap * 0.92)}</g>
          ))}
          {seq(groups).map((g) => (
            <Cue key={g} at={g + 1} kind="move" dx={108 - centered(g, groups, width)} dy={-35}>
              {text(total, centered(g, groups, width), 63, 23)}
            </Cue>
          ))}
          <Cue at={1} kind="until">
            {box(88, 2, 40, 25, "white")}
            {text(total, 108, 21, 20)}
          </Cue>
        </>
      ) : (
        seq(total).map((i) => {
          const g = i % groups,
            round = Math.floor(i / groups);
          if (how === "single" && round) return <g key={i}>{piece(scene, x(i), 14, gap * 0.94)}</g>;
          const targetX = centered(g, groups, width) + (how === "single" ? 0 : ((round % 2) - 0.5) * 18);
          const targetY = each > 2 && how === "fair" ? 45 + 19 * Math.floor(round / 2) : 54;
          const size = Math.min(gap, 19);
          return (
            <Cue key={i} at={byRound ? round + 1 : i + 1} kind="move" dx={x(i) - targetX} dy={14 - targetY}>
              {byRound ? (
                <g transform={`translate(${targetX} ${targetY})`}>
                  <g class="placed-counter" style={{ "--scale": size / 18 }}>
                    {piece(scene, 0, 0, 18, round % 2 === 1)}
                  </g>
                </g>
              ) : (
                piece(scene, targetX, targetY, size, round % 2 === 1)
              )}
            </Cue>
          );
        })
      )}
    </>
  );
}

export function factor(scene: ReasonScene, how: "rows" | "plus" | "left") {
  const [total = 0, rows = 0] = scene.values,
    each = total / rows - Number(how === "left");
  const gap = Math.min(22, 70 / rows);
  return (
    <>
      {seq(rows).map((i) => (
        <Cue at={i + 1} key={i} kind="point">
          {box(15, 5 + i * gap, 93, gap - 1, pale, 3)}
          {seq(each).map((j) => (
            <g key={j}>{dot(centered(j, each, 21, 62), 4.5 + (i + 0.5) * gap, gap * 0.66)}</g>
          ))}
        </Cue>
      ))}
      <Cue at={rows + 1}>
        {how === "left" ? (
          <>
            {path("M122 10V70", ink, 2)}
            {seq(rows).map((i) => (
              <g key={i}>{dot(152 + (i % 2) * 20, 20 + 20 * Math.floor(i / 2), 15, gold)}</g>
            ))}
          </>
        ) : (
          text(`${rows} ${how === "rows" ? "×" : "+"} ${each}`, 160, 47, 24)
        )}
      </Cue>
    </>
  );
}
export function order({ values: [a = 0, b = 0, c = 0] }: ReasonScene, how: "first" | "times" | "add") {
  const gap = Math.min(17, 185 / (a + b + c + 1)),
    rows = how === "add" ? 1 : c;
  const repeat = how === "first";
  return (
    <>
      {seq(rows).map((i) => (
        <g key={i}>
          {(!i || repeat) && (
            <Cue at={i + 1} kind="point">
              {seq(a).map((j) => (
                <g key={j}>{dot(20 + j * gap, 12 + i * 17, 13)}</g>
              ))}
              {text("+", 20 + a * gap, 18 + i * 17, 17)}
            </Cue>
          )}
          <Cue at={i + 1}>
            {seq(b).map((j) => (
              <g key={j}>{dot(20 + (a + 1 + j) * gap, 12 + i * 17, 13, gold)}</g>
            ))}
            {how !== "add" &&
              path(
                `M${repeat ? 9 : 10 + (a + 1) * gap} ${4 + i * 17}h${(repeat ? a + 1 + b : b) * gap + 4}v16H${repeat ? 9 : 10 + (a + 1) * gap}Z`,
                ink,
                1.4,
              )}
          </Cue>
        </g>
      ))}
      {how === "add" && (
        <Cue at={2}>
          {text("+", 20 + (a + b + 1) * gap, 18, 17)}
          {seq(c).map((j) => (
            <g key={j}>{dot(20 + (a + b + 2 + j) * gap, 12, 12, "white")}</g>
          ))}
        </Cue>
      )}
      <Cue at={rows + 1}>
        {text(
          how === "first" ? `(${a} + ${b}) × ${c}` : `${a} + ${b} ${how === "add" ? "+" : "×"} ${c}`,
          108,
          74,
          20,
        )}
      </Cue>
    </>
  );
}
