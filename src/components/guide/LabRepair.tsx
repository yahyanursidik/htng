import PartialReview from "./PartialReview";
import type { ComponentChildren } from "preact";
import type { TransferContext } from "../../types/transfer";
import { stopReading } from "../../lib/read-aloud";
import NumberRepair from "./NumberRepair";
import { ObjectMark, StoryAction } from "./LabPictures";
import { MethodRepair, Repair, RetryButton } from "./Repair";

// Go back to the submitted field, leaving the other choice and any built model untouched.
export function LabRepair({
  children,
  field,
  level,
  reason = false,
  resetPart,
}: {
  children: ComponentChildren;
  field: string;
  level: number;
  reason?: boolean;
  resetPart?: () => void;
}) {
  function retry(button: HTMLButtonElement) {
    const focusCoach = (target?: HTMLElement | null) => {
      const next = target?.querySelector<HTMLButtonElement>(".step-next");
      if (!next) return false;
      next.focus({ preventScroll: true });
      target?.scrollIntoView?.({
        block: target.offsetHeight > window.innerHeight * 0.8 ? "start" : "center",
      });
      return true;
    };
    stopReading();
    const target = button.closest("section")?.querySelector<HTMLElement>(field);
    if (resetPart) {
      resetPart();
      requestAnimationFrame(() => {
        if (focusCoach(target)) return;
        target?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: "center" });
      });
      return;
    }
    if (focusCoach(target)) return;
    target?.scrollIntoView?.({ block: "center" });
    target?.querySelector<HTMLInputElement>("input:checked")?.focus({ preventScroll: true });
  }
  return (
    <Repair>
      {children}
      <RetryButton
        level={level}
        reason={reason}
        onRetry={retry}
        label={field === ".transfer__choices" ? "Pilih cerita" : undefined}
      />
    </Repair>
  );
}

export function StoryRepair({
  a,
  b,
  take,
  value,
  item,
  resetPart,
  level = 1,
  repeated,
}: {
  level?: number;
  repeated?: boolean;
  a: number;
  b: number;
  take: boolean;
  resetPart?: () => void;
  value: number;
  item: TransferContext["item"] | "kancing";
}) {
  const expected = a + b;
  const answerCorrect = value === expected;
  const choice = <StoryAction a={a} b={b} item={item} take={take} />;
  const model = <StoryAction a={a} b={b} item={item} take={false} />;
  const mark = () => <ObjectMark item={item} />;
  const mixed = take === answerCorrect;
  return (
    <LabRepair
      field={take ? ".story-problem__event-grid" : ".story-problem__number-grid"}
      level={level}
      reason={take}
      resetPart={mixed || repeated ? resetPart : undefined}
    >
      {mixed ? (
        <PartialReview
          scene={{ topic: "menjumlah", values: [a, b] }}
          value={String(value)}
          answerCorrect={answerCorrect}
          expected={expected}
          choice={choice}
          model={model}
          mark={mark}
          method="Lihat benda yang datang."
        />
      ) : (
        <>
          <NumberRepair value={value} expected={expected} mark={mark} />
          <MethodRepair choice={choice} model={model} label="Lihat benda yang datang." />
        </>
      )}
    </LabRepair>
  );
}

export function TransferRepair({
  choice,
  a,
  b,
  level,
}: {
  choice: TransferContext;
  a: number;
  b: number;
  level: number;
}) {
  const { item, initial, change, statedTotal, event } = choice;
  return (
    <LabRepair field=".transfer__choices" reason level={level}>
      {choice.kind === "wrong-total" ? (
        <NumberRepair value={statedTotal} expected={a + b} mark={() => <ObjectMark item={item} />} />
      ) : (
        <MethodRepair
          choice={<StoryAction item={item} a={initial} b={change} take={event === "take-away"} />}
          model={<StoryAction item={item} a={a} b={b} take={false} />}
          label="Cocokkan dengan penjumlahan."
        />
      )}
    </LabRepair>
  );
}
