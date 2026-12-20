import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { Frame, lastBeat } from "./MethodPreview";
import { stopReading } from "../../lib/read-aloud";
import type { Sequence } from "./WhyCard";
import { SolvedPicture } from "./SuccessReview";
import { successPlan } from "./success-plan";
import type { ReasonScene } from "./reason-scene";
import type { RetryMark } from "./RetryTrail";
import ReasonDrawing from "./ReasonDrawing";
import Icon from "./Icon";
import "../../styles/step-coach.css";

interface Props {
  field: "number" | "method" | "move";
  level: number;
  label: string;
  sequence?: Sequence;
  children: (step: number) => ComponentChildren;
  kept?: string;
}

// This is a demonstration, not an input. Only the child can select an option.
// First walk together. On subsequent misses start with the completed model,
// with the option to rebuild it one tap at a time.
export function StepCoach({ field, level, label, sequence, children, kept }: Props) {
  const art = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [beats, setBeats] = useState(1);
  useLayoutEffect(() => {
    if (!sequence && art.current) setBeats(lastBeat(art.current));
  }, [sequence, label]);
  const steps = Math.max(1, sequence?.steps ?? beats);
  const [cursor, setCursor] = useState<number>();
  const step = cursor ?? (level >= 3 ? steps : steps === 1 ? 0 : 1);
  const done = step === steps;
  const [left, right] = sequence?.equation(step) ?? ["", kept ?? ""];
  const target = () =>
    field === "move"
      ? root.current?.closest(".cpa-game")?.querySelector<HTMLElement>(".game-board [data-point=true]")
      : root.current?.parentElement?.querySelector<HTMLElement>("[data-coach-match=true]");
  const next = () => {
    stopReading();
    if (!done) {
      setCursor(step + 1);
      return;
    }
    const match = target();
    if (!match) return;
    match.scrollIntoView?.({ block: "center" });
    (match.querySelector<HTMLElement>("input,button") ?? match).focus({ preventScroll: true });
  };
  const action = done ? "Lihat pilihan yang cocok" : "Lihat langkah berikutnya";
  const explanation = `Langkah ${step} dari ${steps}. ${label} ${left} ${right}`;
  return (
    <div
      class="step-coach"
      data-field={field}
      data-level={Math.min(3, level)}
      data-end={done}
      data-preview={step}
      data-steps={steps}
      ref={root}
      role="group"
      aria-label="Coba langkah demi langkah"
    >
      <span class="step-meter" aria-hidden="true">
        {Array.from({ length: steps }, (_, i) => (
          <i key={i} data-lit={i < step} />
        ))}
      </span>
      <button
        ref={art}
        type="button"
        class="quiet step-sketch method-still"
        onClick={next}
        aria-label={action + ". " + explanation}
      >
        <Frame.Provider value={done ? null : step}>{children(step)}</Frame.Provider>
      </button>
      <div class="step-nav">
        <button
          class="quiet step-previous"
          type="button"
          aria-label={done ? "Ulangi dari awal" : "Lihat langkah sebelumnya"}
          disabled={!step}
          onClick={() => {
            stopReading();
            setCursor(done ? 0 : step - 1);
          }}
        >
          <Icon name={done ? "repeat" : "back"} size={23} />
        </button>
        <span class="step-equation" aria-hidden="true" data-long={left.length + String(right).length > 11}>
          {left && <span>{left}</span>}
          {right !== "" && (
            <b>
              {!sequence && <Icon name="check" size={18} />}
              {right}
            </b>
          )}
          {!sequence && (
            <>
              <Icon name="next" size={17} />
              <Icon name={done ? "touch" : "picture"} size={24} />
            </>
          )}
          {sequence && !done && (
            <>
              <Icon name="next" size={17} />
              <strong>?</strong>
            </>
          )}
        </span>
        <button class="step-next" type="button" aria-label={action} onClick={next}>
          <Icon name="touch" size={21} />
          <Icon name="next" size={19} />
        </button>
      </div>
      <span class="sr-only" aria-live="polite">
        {explanation}
      </span>
    </div>
  );
}

export function NumberSteps({
  scene,
  expected,
  method,
  level,
  red,
}: {
  scene: ReasonScene;
  expected: number;
  method: string;
  level: number;
  red?: number;
}) {
  return (
    <StepCoach field="number" label={method} level={level} sequence={successPlan(scene, expected)}>
      {(step) => <SolvedPicture scene={scene} step={step} expected={expected} method={method} red={red} />}
    </StepCoach>
  );
}

export function MethodSteps({
  mark,
  model,
  kept,
}: {
  mark: RetryMark;
  model?: ComponentChildren;
  kept?: string;
}) {
  const method = mark.method ?? "Cocokkan dengan gambar.";
  const scene = mark.both ? mark.scene : { ...mark.scene, confirmedNumber: mark.expected };
  return (
    <StepCoach field="method" label={method} level={mark.level ?? 2} kept={kept}>
      {() => model ?? <ReasonDrawing scene={scene} text={method} />}
    </StepCoach>
  );
}

export function MatchHand() {
  return (
    <span class="match-hand" aria-hidden="true">
      <Icon name="touch" size={21} />
    </span>
  );
}
