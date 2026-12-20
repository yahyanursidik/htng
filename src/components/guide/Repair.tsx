import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import Icon from "./Icon";
import { MethodGroup, Replay } from "./MethodPreview";
import "../../styles/repair.css";

// Two representations of the same problem. The upper one is the child's own choice.
export function MethodRepair({
  choice,
  model,
  label,
}: {
  choice: ComponentChildren;
  model: ComponentChildren;
  label: string;
}) {
  return (
    <span class="repair-method">
      <span class="method-still" aria-hidden="true">
        {choice}
        <Icon name="repeat" size={25} />
      </span>
      <span class="repair-arrow" aria-hidden="true">
        <Icon name="next" size={23} />
      </span>
      <Replay index={1} label={label}>
        {model}
      </Replay>
    </span>
  );
}

// Outside a two-part review (the labs, orchard, tables and the concrete board).
export function Repair({ children }: { children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight - 12) el.scrollIntoView?.({ block: "nearest" });
  }, []);
  return (
    <div class="repair" ref={ref}>
      <MethodGroup>{children}</MethodGroup>
    </div>
  );
}

// Keep the way back to the unfinished part in the same place across activities.
export function RetryButton({
  reason,
  level = 1,
  onRetry,
  disabled = false,
  next = false,
  label,
}: {
  reason: boolean;
  level?: number;
  onRetry: (button: HTMLButtonElement) => void;
  disabled?: boolean;
  next?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      class={next ? "repair-back feedback-next" : "repair-back"}
      data-help={level >= 2 ? Math.min(3, level) : undefined}
      disabled={disabled}
      onClick={(event) => onRetry(event.currentTarget)}
    >
      {level >= 2 ? (
        <span class="retry-steps" aria-hidden="true">
          <Icon name="touch" size={21} />
          <Icon name="next" size={17} />
        </span>
      ) : (
        <Icon name="repeat" size={21} />
      )}
      {label ?? (reason ? "Pilih cara" : "Ubah angka")}
      <Icon name={reason ? "touch" : "calculator"} size={23} />
    </button>
  );
}
