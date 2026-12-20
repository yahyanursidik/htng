import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { numeral } from "../../learning/curriculum/story";
import { Frame, lastBeat, ReplayControl, usePreview } from "./MethodPreview";
import { numberFeedback } from "./NumberRepair";
import { ChangeNumber, numberSuffix } from "./RetryTrail";
import { successPlan } from "./success-plan";
import type { ReasonScene } from "./reason-scene";
import Icon from "./Icon";
import Dots from "./NumberDots";

interface Props {
  scene: ReasonScene;
  expected: number;
  value: string;
  answerCorrect: boolean;
  choice: ComponentChildren;
  model: ComponentChildren;
  method: string;
  mark?: (i: number) => ComponentChildren;
}

function Badge({ number, keep }: { number: boolean; keep: boolean }) {
  return (
    <span class="part-badge">
      <Icon name={keep ? "check" : "repeat"} size={24} />
      <span>{number ? "Angka" : "Cara"}</span>
    </span>
  );
}

function KeptNumber({ scene, expected }: Pick<Props, "scene" | "expected">) {
  const suffix = numberSuffix(scene);
  const countable =
    !suffix && expected >= 0 && expected <= 10 && Number.isInteger(expected) && scene.topic !== "desimal";
  return (
    <span class="kept-number repair-keep">
      <strong>{numeral(expected).replace("-", "−")}</strong>
      {suffix ? <span>{suffix}</span> : countable ? <Dots n={expected} /> : null}
    </span>
  );
}

// Reuse the final calculation for a known answer. Never display it if the child
// is still working out the number.
function KnownResult({ scene, expected }: Pick<Props, "scene" | "expected">) {
  const plan = successPlan(scene, expected);
  const [left, right] = plan.equation(plan.steps);
  return (
    <span class="known-result" data-long={left.length + String(right).length > 13}>
      {left && <span>{left}</span>}
      <strong>{right}</strong>
    </span>
  );
}

// One play button for two related pictures. When the number needs another try,
// run the retained method first, then match the child's number to the picture.
export default function PartialReview({
  scene,
  expected,
  value,
  answerCorrect,
  choice,
  model,
  method,
  mark,
}: Props) {
  const lead = useRef<HTMLSpanElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const [[first, steps], setBeats] = useState<[number, number]>([1, 2]);
  useLayoutEffect(() => {
    const count = answerCorrect ? 1 : lastBeat(lead.current!);
    setBeats([count, count + lastBeat(end.current!)]);
  }, [answerCorrect, method, value, expected]);
  const { active, action, preview } = usePreview(0, ".partial-review", steps);
  const frame = active?.frame;
  // Preview frames start at zero, but the drawings count from one. Include
  // the last object of each picture before advancing to the next one.
  const reading = frame !== undefined && frame < first;
  const before = reading ? frame + 1 : null;
  const after = frame === undefined || frame >= steps ? null : Math.max(0, frame - first + 1);
  const correction = answerCorrect ? null : numberFeedback({ scene, value, expected, mark });
  const explanation = answerCorrect
    ? "Angka " + numeral(expected) + " sudah tepat. Bandingkan kedua cara. " + method
    : "Caramu sudah tepat. " + method + " " + (correction?.label ?? "Coba lagi angkanya.");
  const top = (
    <span data-ok="true" class="part-kept" data-field={answerCorrect ? "number" : "method"}>
      <Badge keep number={answerCorrect} />
      {answerCorrect ? (
        <KeptNumber scene={scene} expected={expected} />
      ) : (
        <span ref={lead} class="method-still" aria-hidden="true">
          <Frame.Provider value={before}>{choice}</Frame.Provider>
        </span>
      )}
    </span>
  );
  const bottom = (
    <span
      data-ok="false"
      class={answerCorrect ? "part-change repair-method" : "part-change"}
      data-field={answerCorrect ? "method" : "number"}
    >
      <span class="part-attempt">
        <Badge keep={false} number={!answerCorrect} />
        {answerCorrect ? (
          <span class="method-still" aria-hidden="true">
            {choice}
          </span>
        ) : (
          <Icon name="calculator" size={24} />
        )}
      </span>
      <button
        class="repair-play quiet"
        type="button"
        data-preview={frame}
        data-steps={steps}
        aria-pressed={!!active}
        aria-label={action + ". " + explanation}
        onClick={(event) => preview(event.currentTarget)}
      >
        <span class="part-arrow" aria-hidden="true">
          <Icon name="next" size={19} />
        </span>
        <span ref={end} class="repair-art" aria-hidden="true">
          <Frame.Provider value={after}>{answerCorrect ? model : correction?.art}</Frame.Provider>
        </span>
        <ReplayControl active={active} />
        <span class="part-link" data-beat={steps} data-final={frame === steps - 1} aria-hidden="true">
          {answerCorrect ? (
            <KnownResult scene={scene} expected={expected} />
          ) : (
            <ChangeNumber value={value} scene={scene} expected={expected} />
          )}
        </span>
      </button>
    </span>
  );
  return (
    <div
      class="visual-review partial-review"
      data-retry="true"
      data-fix={answerCorrect ? "method" : "number"}
      data-phase={active ? (reading ? "look" : "compare") : undefined}
      role="group"
      aria-label={explanation}
    >
      {answerCorrect ? top : bottom}
      {answerCorrect ? bottom : top}
    </div>
  );
}
