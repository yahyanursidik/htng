import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import { parseAnswer, type Question } from "../../learning/curriculum/engine";
import { numeral } from "../../learning/curriculum/story";
import type { ReasonScene } from "./reason-scene";
import Icon from "./Icon";
import Dots from "./NumberDots";
import { NumberSteps, MethodSteps } from "./StepCoach";
import "../../styles/partial.css";

export type Verdict = { answerCorrect: boolean; reasonCorrect: boolean };
export type RetryMark = {
  field: "number" | "method";
  value: string;
  reason: number;
  correctReason: number;
  expected: number;
  scene: ReasonScene;
  level?: number;
  method?: string;
  both?: boolean;
};
const empty = { number: 0, method: 0 };
export function useRetryTrail(
  value: string,
  reason: number,
  { expected, correctReason, reasons }: Pick<Question, "expected" | "correctReason" | "reasons">,
  scene: ReasonScene,
) {
  const [misses, setMisses] = useState(empty);
  const [last, setLast] = useState<RetryMark>();

  // A checked attempt counts once per missed field. Editing, playing and opening
  // help never count. Trouble with a number does not reveal a new method.
  function record(result: Verdict) {
    setLast(undefined);
    setMisses((old) => ({
      number: result.answerCorrect ? old.number : Math.min(3, old.number + 1),
      method: result.reasonCorrect ? old.method : Math.min(3, old.method + 1),
    }));
  }

  function remember(result: Verdict) {
    const both = !result.answerCorrect && !result.reasonCorrect;
    setLast({
      field: result.answerCorrect ? "method" : "number",
      value,
      reason,
      expected,
      correctReason,
      scene,
      both,
      method: reasons[correctReason],
    });
  }

  let mark: RetryMark | undefined;
  if (last) {
    const field = last.both && parseAnswer(value) !== null ? "method" : last.field;
    const level = misses[field];
    const waiting =
      field === "method"
        ? reason < 0 && (last.both || last.value === value)
        : !value && (last.both || last.reason === reason);
    if (waiting && (!last.both || level >= 2)) mark = { ...last, field, level };
  }
  // The retry button can lead to two consecutive guides. Signal the most
  // detailed one that is relevant to this attempt.
  function helpLevel(result: Verdict) {
    return Math.max(result.answerCorrect ? 0 : misses.number, result.reasonCorrect ? 0 : misses.method);
  }

  return {
    mark,
    misses,
    helpLevel,
    record,
    remember,
    dismiss: () => setLast(undefined),
    clear: () => {
      setLast(undefined);
      setMisses(empty);
    },
  };
}

export function denominator(scene: ReasonScene) {
  switch (scene.topic) {
    case "pecahan":
    case "bagian":
    case "tambah-pecahan":
      return scene.values[1];
    case "pecahan-senilai":
    case "senilai":
      return 8;
  }
}

export function numberSuffix(scene: ReasonScene) {
  const part = denominator(scene);
  return part ? "/" + part : scene.topic === "sudut" ? "°" : scene.topic === "persen" ? "%" : "";
}

// Keep comparisons exact for typed decimals. For long entries the digit/column
// drawing already isolates the error without having to round it into an equation.
export function gapEquation(value: string, expected: number, scene: ReasonScene) {
  const n = parseAnswer(value);
  const places = Math.max(...[value, String(expected)].map((v) => v.split(/[.,]/)[1]?.length ?? 0));
  if (n === null || places > 4 || Math.abs(n) > 99999) return null;
  const scale = 10 ** places;
  const gap = Math.abs(Math.round(n * scale) - Math.round(expected * scale)) / scale;
  if (!gap) return null;
  const unit = numberSuffix(scene);
  const start = numeral(n).replace("-", "−") + unit;
  const delta = numeral(gap) + unit;
  return { start, delta, op: n < expected ? "+" : "−", result: "?" + unit };
}

export function ChangeNumber({
  value,
  expected,
  scene,
}: {
  value: string;
  expected: number;
  scene: ReasonScene;
}) {
  const change = gapEquation(value, expected, scene);
  if (!change)
    return (
      <span class="change-number">
        <Icon name="calculator" size={19} />
        <strong>?</strong>
      </span>
    );
  const { start, op, delta, result } = change;
  const dots =
    scene.topic !== "desimal" &&
    [Number(start), Number(delta), expected].every((n) => Number.isInteger(n) && n >= 0 && n <= 10);
  return (
    <span class="change-number" data-long={start.length + delta.length + result.length > 9}>
      <span>
        {start}
        {dots && <Dots n={Number(start)} />}
      </span>
      <b data-adjust={op}>
        {op} {delta}
        {dots && <Dots n={Number(delta)} />}
      </b>
      <span>=</span>
      <strong>{result}</strong>
    </span>
  );
}

export function RetryTrail({ mark, model }: { mark: RetryMark; model?: ComponentChildren }) {
  const method = mark.field === "method";
  if (mark.level && mark.level >= 2)
    return method ? (
      <MethodSteps
        mark={mark}
        model={model}
        kept={mark.both ? undefined : numeral(mark.expected).replace("-", "−") + numberSuffix(mark.scene)}
      />
    ) : (
      <NumberSteps
        scene={mark.scene}
        expected={mark.expected}
        level={mark.level}
        method={mark.method ?? "Hitung satu per satu."}
      />
    );
  return (
    <span class="retry-trail" data-field={mark.field} aria-hidden="true">
      <span class="trail-kept">
        <Icon name="check" size={20} />
        {method ? (
          numeral(mark.expected).replace("-", "−") + numberSuffix(mark.scene)
        ) : (
          <Icon name="touch" size={20} />
        )}
      </span>
      <Icon name="next" size={18} />
      {method ? (
        <span class="trail-choose method-still">
          {model}
          <Icon name="touch" size={22} />
        </span>
      ) : (
        <ChangeNumber {...mark} />
      )}
    </span>
  );
}
