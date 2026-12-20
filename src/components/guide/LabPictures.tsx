import SoloPractice from "./SoloPractice";
import { StepCoach, NumberSteps } from "./StepCoach";
import WhyCard from "./WhyCard";
import SuccessReview from "./SuccessReview";
import { successPlan } from "./success-plan";
import { Cue } from "./MethodPreview";
import { seq, centered, text, box, dot, blue, gold, ink, cross, trace } from "./MethodArt";
import { useLayoutEffect, useRef } from "preact/hooks";
import type { StrategyChoice } from "../../types/explain-strategy";
import type { TransferContext } from "../../types/transfer";
import { labActivities } from "../../learning/lab-catalog";
import Icon from "./Icon";
import "../../styles/lab-pictures.css";

export function ObjectMark({ item }: { item: TransferContext["item"] | "kancing" }) {
  return (
    <svg
      aria-hidden="true"
      class="story-item"
      width="30"
      height="30"
      viewBox="0 0 32 32"
      stroke="#143c5c"
      stroke-width="1.9"
      stroke-linejoin="round"
    >
      {item === "pensil" ? (
        <g transform="rotate(35 16 16)">
          <path d="M11 9H21V23L16 30L11 23Z" fill="#ffc039" />
          <rect x="11" y="3" height="6" width="10" rx="2" fill="#ff8d95" />
          <path d="M11 23H21L16 30Z" fill="#ffefd5" />
          <path d="M16 10V22M15 28h2" />
        </g>
      ) : item === "buku" ? (
        <>
          <rect x="5" y="3" width="22" height="26" rx="3" fill="#79caff" />
          <path d="M10 3V24M27 24H8Q3 27 8 29H27Z" fill="white" />
          <path d="M14 10h9M14 14h6" />
        </>
      ) : item === "kancing" ? (
        <>
          <circle cx="16" cy="16" r="13" fill="#ffcd54" />
          <circle cx="12" cy="16" r="2" fill="#fff" />
          <circle cx="20" cy="16" r="2" fill="#fff" />
        </>
      ) : (
        <path d="M4 11 16 4l12 7v13l-12 6-12-6zM4 11l12 6 12-6M16 17v13" fill="#6bc9f0" />
      )}
    </svg>
  );
}

export function ContextPicture({ item, initial, change, event, statedTotal }: TransferContext) {
  const group = (n: number, offset: number) => (
    <span class="story-set">
      {Array.from({ length: n }, (_, i) => (
        <Cue key={i} inline at={offset + i + 1} kind="point">
          <ObjectMark item={item} />
        </Cue>
      ))}
    </span>
  );
  return (
    <span class="story-match" aria-hidden="true">
      {group(initial, 0)}
      <Icon name={event === "add-to" ? "plus" : "minus"} size={20} />
      {group(change, initial)}
      <Icon name="next" size={20} />
      <Cue inline at={initial + change + 1}>
        <b>{statedTotal}</b>
      </Cue>
    </span>
  );
}

export function StrategyPicture({ method, a, b }: { method: StrategyChoice; a: number; b: number }) {
  const n = a + b,
    gap = Math.min(48, 174 / b);
  return (
    <svg
      class="method-picture"
      aria-hidden="true"
      viewBox="0 0 216 80"
      text-anchor="middle"
      font-weight="850"
      fill={ink}
    >
      {method === "count-on"
        ? seq(b + 1).map((i) => {
            const x = centered(i, b + 1, gap);
            return (
              <g key={i}>
                {i > 0 && trace(i, `M${x - gap} 37q${gap / 2} -49 ${gap - 1} 0l-9-4m9 4-1-10`, 3)}
                <Cue at={Math.max(i, 1)} kind="point">
                  {text(a + i, x, 65, 21)}
                </Cue>
              </g>
            );
          })
        : method === "make-ten"
          ? seq(10).map((i) => {
              const x = 23 + 34 * (i % 5),
                y = 6 + 34 * Math.floor(i / 5);
              return (
                <g key={i}>
                  {box(x, y, 34, 34, "white", 0)}
                  <Cue at={i + 1}>{dot(x + 17, y + 17, 24, i < a ? blue : gold)}</Cue>
                </g>
              );
            })
          : seq(n).map((i) => (
              <g key={i}>
                {dot(centered(i, n, 200 / n), 24, Math.min(25, 169 / n), i < a ? blue : gold)}
                <Cue at={i + 1}>{text(i + 1, centered(i, n, 200 / n), 65, 18)}</Cue>
              </g>
            ))}
    </svg>
  );
}

export function StoryAction({
  a,
  b,
  item,
  take,
}: {
  a: number;
  b: number;
  item: TransferContext["item"] | "kancing";
  take: boolean;
}) {
  const count = take ? a : a + b;
  const gap = Math.min(34, 206 / count);
  return (
    <svg
      class="method-picture"
      viewBox="0 0 216 80"
      aria-hidden="true"
      text-anchor="middle"
      font-weight="850"
    >
      {seq(count).map((i) => {
        const x = centered(i, count, gap),
          start = take ? a - b : a;
        return (
          <g key={i}>
            <Cue at={Math.max(1, i - start + 1)} kind={i < start ? "point" : take ? "fade" : "show"}>
              <g transform={`translate(${x - gap / 2} 4) scale(${gap / 30})`}>
                <ObjectMark item={item} />
              </g>
            </Cue>
            {take && i >= start && <Cue at={i - start + 1}>{cross(x, 4 + gap / 2, gap * 0.44)}</Cue>}
          </g>
        );
      })}
      {text(take ? `${a} − ${b}` : `${a} + ${b}`, 108, 68, 21)}
    </svg>
  );
}

export function LabHint({ a, b, level }: { a: number; b: number; level: number }) {
  return (
    <span aria-hidden="true" class="lab-hint-art">
      <Icon name="eye" />
      <span>
        {Array.from({ length: a + b }, (_, i) => (
          <i key={i} data-extra={i >= a}>
            {level >= 4 && (i === a - 1 || i === a || level >= 5) ? i + 1 : ""}
          </i>
        ))}
      </span>
    </span>
  );
}

type CompletedLab = {
  activity: string;
  a: number;
  b: number;
  method: StrategyChoice | "frame" | "places" | "items";
  item?: TransferContext["item"] | "kancing";
  start?: number;
};

export function LabSteps(props: Omit<CompletedLab, "activity"> & { level: number }) {
  if (props.level < 2) return null;
  return <LabReplay key={props.level} {...props} />;
}

function LabReplay({
  a,
  b,
  method,
  start = a,
  item,
  level,
}: Omit<CompletedLab, "activity"> & { level?: number }) {
  const total = a + b;
  if (method === "places" && level)
    return (
      <NumberSteps
        level={level}
        expected={total}
        method="Gabungkan puluhan dan satuan."
        scene={{ topic: "tambah-puluhan", values: [a, b] }}
      />
    );
  if (method === "places")
    return (
      <SuccessReview
        expected={total}
        method="Gabungkan puluhan dan satuan."
        scene={{ topic: "tambah-puluhan", values: [a, b] }}
      />
    );
  const jumps = method === "count-on";
  const frames = method === "frame" || method === "make-ten";
  const sequence = successPlan(
    { topic: "menjumlah", values: jumps ? [start, total - start] : [a, b] },
    total,
  );
  const gap = Math.min(36, 200 / total);
  const picture = () =>
    frames || item ? (
      <svg class="method-picture" viewBox="0 0 216 80" text-anchor="middle" fill={ink} font-weight="900">
        {frames
          ? seq(10).map((i) => {
              const x = 23 + (i % 5) * 34,
                y = 6 + Math.floor(i / 5) * 34;
              return (
                <g key={i}>
                  {box(x, y, 34, 34, "white", 1)}
                  {i < total && (
                    <Cue at={i + 1}>
                      {dot(x + 17, y + 17, 27, i < a ? blue : gold)}
                      {text(i + 1, x + 17, y + 23, 16)}
                    </Cue>
                  )}
                </g>
              );
            })
          : item &&
            seq(total).map((i) => {
              const x = centered(i, total, gap);
              return (
                <g key={i}>
                  <Cue at={i + 1} kind="point">
                    <g transform={`translate(${x - gap / 2} 4) scale(${gap / 30})`}>
                      <ObjectMark item={item} />
                    </g>
                  </Cue>
                  <Cue at={i + 1}>
                    {dot(x, 59, Math.min(26, gap - 1), i < a ? blue : gold)}
                    {text(i + 1, x, 64, 15)}
                  </Cue>
                </g>
              );
            })}
      </svg>
    ) : (
      <StrategyPicture
        a={jumps ? start : a}
        b={jumps ? total - start : b}
        method={jumps ? "count-on" : "count-all"}
      />
    );
  const plan = {
    steps: jumps ? total - start : total,
    equation: (s: number) => sequence.equation(jumps ? s + start : s),
  };
  const label = jumps ? "Ikuti lompatan." : frames ? "Isi kotak satu per satu." : "Hitung kedua kelompok.";
  return level ? (
    <StepCoach field="number" label={label} level={level} sequence={plan}>
      {picture}
    </StepCoach>
  ) : (
    <WhyCard {...plan} label={label}>
      {picture}
    </WhyCard>
  );
}

export function LabEnd(props: CompletedLab) {
  const { activity } = props;
  const ref = useRef<HTMLDivElement>(null);
  const next = labActivities[labActivities.findIndex((item) => item.n === activity) + 1];
  useLayoutEffect(() => {
    ref.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  return (
    <div ref={ref} class="lab-complete">
      <LabReplay {...props} />
      <SoloPractice
        source={{
          lessonId: props.method === "places" ? "tambah-puluhan" : "menjumlah",
          expected: props.a + props.b,
          seed: props.a * 10 + props.b,
          representation:
            props.method === "places"
              ? "columns"
              : props.method === "count-on"
                ? "jump"
                : props.method === "frame" || props.method === "make-ten"
                  ? "frame"
                  : "story",
        }}
      />
      <div class="lab-finish">
        <a href="/lab">
          <Icon name="play" size={22} />
          Semua lab
        </a>
        <a href={next?.href ?? "/belajar"}>
          {next?.title ?? "Pilih kelas"}
          <Icon name="next" size={22} />
        </a>
      </div>
    </div>
  );
}
