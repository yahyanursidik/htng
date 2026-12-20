import type { Question } from "../../learning/curriculum/engine";
import { TracedShape } from "./pictures/Measure";
import { lessonScene, type ReasonScene } from "../guide/reason-scene";
import { piece, seq } from "../guide/MethodArt";

export default function AnswerPicture({ q }: { q: Question }) {
  return <CountPicture scene={lessonScene(q)} expected={q.expected} />;
}

export function CountPicture({
  scene,
  expected,
  step,
  red,
}: {
  scene: ReasonScene;
  expected: number;
  step?: number;
  red?: number;
}) {
  const {
    topic,
    values: [a = 0, b = 0],
  } = scene;
  if (topic === "bangun")
    return (
      <span class="solution-shape trace-model" aria-hidden="true">
        <TracedShape sides={a} traced={step ?? a} />
      </span>
    );
  const compare = topic === "membandingkan";
  const subtract = topic === "mengurangi" || topic === "ambil";
  const join = topic === "menjumlah" || topic === "gabungkan";
  const length = compare ? b : subtract ? a : expected;
  const current = step ?? length;
  const object = (second = false) => <svg viewBox="0 0 36 36">{piece(scene, 18, 18, 35, second)}</svg>;
  return (
    <span
      class="solution-count"
      data-join={join}
      aria-hidden="true"
      style={{ gridTemplateColumns: `repeat(${length}, minmax(0,1fr))` }}
    >
      {seq(length).map((i) => {
        const label = compare ? i - a + 1 : i + 1;
        const paired = compare && i < a;
        const removed = subtract && i >= Math.max(expected, a - current);
        const when = subtract ? b + label : i + 1;
        const counted = !paired && !removed && when <= current;
        const second = red !== undefined ? i >= red : compare || (join && i >= a);
        return (
          <span
            key={i}
            class={removed ? "solution-taken" : paired && i < current ? "solution-pair" : ""}
            data-divide={join && i === a}
            data-lit={counted}
            data-current={when === current}
          >
            {compare && (paired ? object() : <i />)}
            {object(second)}
            {counted && <b class={label === expected ? "last-count" : ""}>{label}</b>}
          </span>
        );
      })}
    </span>
  );
}

export function SpoonActivity() {
  return (
    <svg class="spoon-activity" viewBox="0 0 196 82" aria-hidden="true">
      <rect x="2" y="3" width="192" height="76" rx="12" fill="#ffe6b9" stroke="#bd7530" stroke-width="2.5" />
      {[30, 75, 120, 165].map((x, i) => (
        <g key={x} transform={`translate(${x} 23) rotate(8)`}>
          <path
            d="M-2 11Q-17 6-10-7Q0-24 10-7Q17 6 2 11L5 42Q5 48 0 48Q-5 48-5 42Z"
            fill="#c7e7ff"
            stroke="#17486a"
            stroke-width="2.6"
          />
          <path d="M-6 2Q-8-3-3-8" stroke="#fff" stroke-linecap="round" fill="none" stroke-width="4" />
          <rect
            y="21"
            x="-5"
            width="10"
            height="28"
            rx="5"
            fill={i % 2 ? "#ff8552" : "#6dccfb"}
            stroke="#17486a"
            stroke-width="2.2"
          />
        </g>
      ))}
    </svg>
  );
}
