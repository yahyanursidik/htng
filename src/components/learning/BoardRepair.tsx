import { StepCoach } from "../guide/StepCoach";
import { type Action, type Challenge } from "../../learning/cpa/engine";
import { moveCue, nextMove } from "../../learning/cpa/coaching";
import { Repair } from "../guide/Repair";
import { Cue, Replay } from "../guide/MethodPreview";
import {
  arrow,
  blue,
  box,
  centered,
  cross,
  dot,
  gold,
  ink,
  pale,
  path,
  ring,
  seq,
  text,
} from "../guide/MethodArt";

function changeMark(x: number, y: number, d: number, add: boolean) {
  return (
    <g data-gap={add ? "add" : "take"}>
      {dot(x, y, d, gold)}
      {add
        ? path(`M${x - d * 0.24} ${y}h${d * 0.48}M${x} ${y - d * 0.24}v${d * 0.48}`, ink, 2.4)
        : cross(x, y, d * 0.4)}
    </g>
  );
}

// Mirror the actual board positions. A partly coloured strip need not start on the left.
function cells(q: Challenge, state: number[], index: number) {
  const cols =
    q.gameId === "ubin" ? q.columns : state.length > 5 && state.length <= 8 ? 4 : Math.min(5, state.length);
  const rows = Math.ceil(state.length / cols),
    step = Math.min(44, 202 / cols, 80 / rows);
  return state.map((value, i) => {
    const x = centered(i % cols, cols, step),
      y = centered(Math.floor(i / cols), rows, step, 42);
    return (
      <g key={i} data-cell={i}>
        {box(x - step * 0.46, y - step * 0.46, step * 0.92, step * 0.92, value ? blue : "white", 3)}
        {q.gameId !== "ubin" && text(i + 1, x, y + 6, 17)}
        {i === index && <Cue at={1}>{changeMark(x, y, step * 0.82, !value)}</Cue>}
      </g>
    );
  });
}

function exchange(split: boolean) {
  return (
    <>
      {seq(10).map((i) => {
        const x = 17 + (i % 5) * 18,
          y = 29 + Math.floor(i / 5) * 21;
        return (
          <g key={i}>
            {box(x - 7, y - 7, 14, 14, split ? "white" : gold, 2)}
            {box(154, 3 + 8 * i, 19, 8, split ? blue : "white", 0)}
            <Cue at={1} kind="move" dx={split ? 163 - x : x - 163} dy={split ? 7 + 8 * i - y : y - 7 - 8 * i}>
              {box(
                split ? x - 7 : 154,
                split ? y - 7 : 3 + 8 * i,
                split ? 14 : 19,
                split ? 14 : 8,
                split ? gold : blue,
                1,
              )}
            </Cue>
          </g>
        );
      })}
      <Cue at={1}>{arrow(split ? 141 : 105, 43, split ? 105 : 141)}</Cue>
    </>
  );
}

function line(n: number, dir: number) {
  const center = Math.max(-3, Math.min(3, n)),
    x = (v: number) => 108 + 42 * (v - center);
  return (
    <>
      {path("M6 42H210")}
      {seq(5).map((i) => {
        const v = center + i - 2;
        return (
          <g key={v}>
            {path(`M${x(v)} 37v10`)}
            {text(String(v).replace("-", "−"), x(v), 73, 19)}
          </g>
        );
      })}
      {ring(x(n), 42, 16)}
      <Cue at={1}>{arrow(x(n), 18, x(n + dir))}</Cue>
      <Cue at={2} kind="move" dx={-42 * dir}>
        {dot(x(n + dir), 42, 15, gold)}
      </Cue>
    </>
  );
}

function layers(n: number, cols: number, add: boolean) {
  const last = add ? n : n - 1;
  return seq(last + 1).map((row) => {
    const y = 65 - row * 20;
    return (
      <g key={row}>
        {seq(cols * 2).map((i) => {
          const x = centered(i % cols, cols, 31) - 16;
          return <g key={i}>{box(x, y + Math.floor(i / cols) * 8, 31, 8, row === last ? gold : blue, 0)}</g>;
        })}
        {row === last && <Cue at={1}>{changeMark(20, y + 8, 22, add)}</Cue>}
      </g>
    );
  });
}

function bins(q: Challenge, state: number[], action: Exclude<Action, { type: "exchange" }>) {
  const step = 208 / state.length;
  const x = (i: number) => centered(i, state.length, step);
  const from = action.type === "move" ? action.from : -1;
  const to = action.type === "move" ? action.to : action.index;
  const stack = q.mode === "redistribute";
  const count = Math.max(...state, state[to]! + 1);
  const cols = stack ? 1 : Math.min(5, count);
  const unit = Math.min(12, (step - 6) / cols, 30 / Math.ceil(count / cols));
  const slot = (index: number, j: number) =>
    [centered(j % cols, cols, unit, x(index)), 78 - unit * (0.5 + Math.floor(j / cols))] as const;
  const [sx, sy] = from < 0 ? [0, 0] : slot(from, state[from]! - 1);
  const [tx, ty] = slot(to, state[to]!);
  const part = (px: number, py: number, moved: boolean) =>
    stack
      ? box(px - 13, py - unit * 0.45, 26, unit * 0.9, moved ? gold : blue, 1)
      : dot(px, py, unit * 0.8, moved ? gold : blue);
  return (
    <>
      {state.map((n, i) => {
        const delta = from < 0 ? 0 : i === from ? -1 : i === to ? 1 : 0;
        return (
          <g key={i}>
            {box(
              x(i) - step * 0.46,
              28,
              step * 0.92,
              54,
              i === to ? "#fff1c8" : pale,
              7,
              i === to ? "#945000" : ink,
            )}
            {seq(n).map((j) => {
              const [px, py] = slot(i, j);
              if (i === from && j === n - 1) return null;
              return <g key={j}>{part(px, py, false)}</g>;
            })}
            {delta ? (
              <>
                <Cue at={2} kind="until">
                  {text(n, x(i), 44, 16)}
                </Cue>
                <Cue at={2}>{text(n + delta, x(i), 44, 16)}</Cue>
              </>
            ) : (
              text(n, x(i), 44, 16)
            )}
          </g>
        );
      })}
      {action.type === "move" ? (
        <>
          <Cue at={1}>{arrow(x(action.from), 14, x(to))}</Cue>
          <Cue at={2} kind="move" dx={sx - tx} dy={sy - ty}>
            {part(tx, ty, true)}
          </Cue>
        </>
      ) : (
        <Cue at={1}>{changeMark(x(to), 14, 24, action.delta > 0)}</Cue>
      )}
    </>
  );
}

// One legal next move, never a replacement for the learner's state.
export default function BoardRepair({
  q,
  state,
  level = 1,
}: {
  q: Challenge;
  state: number[];
  level?: number;
}) {
  const move = nextMove(q, state);
  if (!move) return null;
  const art =
    move.type === "exchange"
      ? exchange(move.split)
      : move.type === "change" && q.mode === "line"
        ? line(state[0]!, move.delta)
        : move.type === "change" && q.mode === "select"
          ? cells(q, state, move.index)
          : move.type === "change" && q.mode === "layers"
            ? layers(state[0]!, q.columns, move.delta > 0)
            : bins(q, state, move);
  const picture = (
    <svg viewBox="0 0 216 86" data-model={q.mode} text-anchor="middle" font-weight="900" fill={ink}>
      {art}
    </svg>
  );
  return (
    <Repair>
      {level >= 2 ? (
        <StepCoach field="move" label={moveCue(q, move)} level={level}>
          {() => picture}
        </StepCoach>
      ) : (
        <Replay index={0} label={moveCue(q, move)}>
          {picture}
        </Replay>
      )}
    </Repair>
  );
}
