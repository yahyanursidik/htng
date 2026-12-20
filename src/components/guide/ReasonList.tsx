import { MatchHand } from "./StepCoach";
import { RetryTrail, type RetryMark } from "./RetryTrail";
import { MethodGroup, MethodRow } from "./MethodPreview";
import type { ReasonScene } from "./reason-scene";
import type { Ref } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import Listen from "./Listen";
import "../../styles/story.css";
import Dots from "./NumberDots";
import { numberOptions } from "../../learning/number-options";
import { numeral } from "../../learning/curriculum/story";
import ReasonDrawing from "./ReasonDrawing";
import Icon from "./Icon";
import { useGuide } from "./GuideButton";
import { stopReading } from "../../lib/read-aloud";
import { guide } from "../../lib/guide";

interface DigitProps {
  retry?: RetryMark;
  answer: string;
  disabled?: boolean;
  task?: { id: string; seed: number; expected: number };
  onChoose: (value: string, tapped: boolean) => void;
}
export function DigitChoices({ answer, disabled, onChoose, task, retry }: DigitProps) {
  const options = task ? numberOptions(task.expected, task.id, task.seed) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  return (
    <div class={task ? "number-options" : "digit-choices"} role="group" aria-label="Pilih angka">
      {retry?.field === "number" && <RetryTrail mark={retry} />}
      {options.map((n) => {
        const value = numeral(n);
        const match = retry?.field === "number" && (retry.level ?? 0) >= 2 && n === retry.expected;
        const number = (
          <button
            type="button"
            disabled={disabled}
            aria-label={value}
            class="quiet"
            data-previous={
              retry?.field === "number" && Number(retry.value.replace(",", ".")) === n ? true : undefined
            }
            data-coach-match={match || undefined}
            aria-pressed={answer.replace(".", ",") === value}
            onClick={(event) => {
              onChoose(value, event.detail > 0);
              guide(value);
            }}
          >
            {value}
            {match && <MatchHand />}
            {options.every((v) => v >= 0 && v <= 10 && Number.isInteger(v)) && <Dots n={n} />}
          </button>
        );
        return (
          <div key={n} class="number-option" data-long={options.some((v) => numeral(v).length >= 5)}>
            {number}
            {task && <Listen guidedOnly compact label={"Dengar angka " + value} text={value} />}
          </div>
        );
      })}
    </div>
  );
}

interface Props {
  retry?: RetryMark;
  scene: ReasonScene;
  choices: string[];
  selected: number;
  onChoose: (index: number) => void;
  name: string;
  first?: Ref<HTMLInputElement>;
  onPreview?: () => void;
}
export default function ReasonList({
  scene,
  choices,
  selected,
  onChoose,
  name,
  first,
  retry,
  onPreview,
}: Props) {
  const guided = useGuide();
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active >= 0)
      list.current?.querySelector("[data-speaking=true]")?.scrollIntoView?.({ block: "nearest" });
  }, [active]);
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stop.current?.(), []);
  function read(index = 0) {
    if (index === choices.length) {
      setActive(-1);
      return;
    }
    const text = choices[index]!;
    setActive(index);
    stop.current = guide("Cara " + (index + 1) + ". " + text, undefined, (completed) => {
      if (completed) read(index + 1);
      else setActive(-1);
    });
  }
  return (
    <div
      ref={list}
      class="reason-options"
      onClickCapture={(e) => {
        if ((e.target as Element).closest(".method-play")) onPreview?.();
      }}
      data-picked={selected >= 0}
    >
      {retry?.field === "method" && (
        <RetryTrail
          mark={retry}
          model={
            (retry.level ?? 0) < 2 ? (
              <ReasonDrawing
                scene={{ ...scene, confirmedNumber: retry.expected }}
                text={choices[retry.correctReason]!}
              />
            ) : undefined
          }
        />
      )}
      {guided && (
        <button
          type="button"
          class="quiet play-reasons"
          onClick={() => (active < 0 ? read() : stop.current?.())}
        >
          <Icon name={active < 0 ? "sound" : "stop"} size={20} />
          {active < 0 ? "Dengar semua cara" : "Berhenti mendengar"}
        </button>
      )}
      <MethodGroup key={JSON.stringify([scene, choices])}>
        {choices.map((text, index) => (
          <MethodRow
            key={text}
            index={index}
            speaking={index === active}
            listen={<Listen guidedOnly text={text} label={`Dengar alasan ${index + 1}`} compact />}
          >
            <label
              data-coach-match={
                (retry?.field === "method" && (retry.level ?? 0) >= 2 && retry.correctReason === index) ||
                undefined
              }
              data-previous={retry?.field === "method" && retry.reason === index ? true : undefined}
              class={name === "example-reason" ? "example-reason" : "reason-option"}
            >
              <input
                type="radio"
                aria-label={text}
                ref={index === 0 ? first : undefined}
                name={name}
                value={index}
                checked={selected === index}
                onChange={() => {
                  stopReading();
                  onChoose(index);
                }}
              />
              {retry?.field === "method" && (retry.level ?? 0) >= 2 && retry.correctReason === index && (
                <MatchHand />
              )}
              <ReasonDrawing text={text} scene={scene} />
              <span>{text}</span>
            </label>
          </MethodRow>
        ))}
      </MethodGroup>
    </div>
  );
}
