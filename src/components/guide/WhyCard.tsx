import type { ComponentChildren } from "preact";
import { Frame, MethodGroup, usePreview } from "./MethodPreview";
import Icon from "./Icon";
import "../../styles/why.css";

export type Equation = readonly [string, string | number];
export interface Sequence {
  steps: number;
  equation: (step: number) => Equation;
}
interface Props extends Sequence {
  label: string;
  children: (step: number) => ComponentChildren;
}

// A completed picture first. Playing changes only this local reconstruction,
// never the child's selection, progress, or the question's voice controls.
function Picture({ steps, equation, label, children }: Props) {
  const { active, action, preview } = usePreview(0, ".why-card", steps);
  const step = active?.frame ?? steps;
  const [operation, total] = equation(step);
  const complete = step === steps;
  return (
    <button
      type="button"
      class="visual-review why-card quiet"
      data-retry="false"
      data-preview={active?.frame}
      data-steps={steps}
      aria-pressed={!!active}
      aria-label={`${action}. ${operation} ${total}. ${label}`}
      onClick={(event) => preview(event.currentTarget)}
    >
      <span data-ok="true" class="why-picture method-still" aria-hidden="true">
        <Frame.Provider value={active?.frame ?? null}>{children(step)}</Frame.Provider>
      </span>
      <span data-ok="true" class="why-equation" aria-hidden="true">
        <span class="why-control">
          <Icon name={active ? (active.manual ? "next" : "stop") : "watch"} size={24} />
          {active && <i style={{ width: ((step + 1) * 66) / (steps + 1) + "%" }} />}
        </span>
        <span class="why-math" data-long={operation.length + String(total).length > 13}>
          {operation && <span>{operation}</span>}
          <strong data-complete={complete}>
            {total}
            {complete && <Icon name="check" size={19} />}
          </strong>
        </span>
      </span>
    </button>
  );
}

export default function WhyCard(props: Props) {
  return (
    <MethodGroup pace={props.steps <= 4 ? 900 : 600}>
      <Picture {...props} />
    </MethodGroup>
  );
}
