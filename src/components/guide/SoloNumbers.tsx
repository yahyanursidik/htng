import type { SoloTask } from "../../learning/independent-practice";
import { numeral } from "../../learning/curriculum/story";
import { MatchHand } from "./StepCoach";
import Dots from "./NumberDots";

export function SoloNumbers({
  task,
  suffix,
  coach,
  value,
  previous,
  selectNumber,
}: {
  task: SoloTask;
  suffix: string;
  coach: boolean;
  value: string;
  previous?: string;
  selectNumber: (value: string) => void;
}) {
  const q = task.question;
  const display = (n: number) => (q.lessonId === "diskon" ? n.toLocaleString("id-ID") : numeral(n));
  const long = task.choices.some((n) => display(n).length + suffix.length >= 4);

  const showDots = task.choices.every((n) => n >= 0 && n <= 10 && Number.isInteger(n)) && !suffix;
  return (
    <>
      {task.choices.map((n) => {
        const label = numeral(n),
          match = coach && n === q.expected;
        return (
          <button
            key={label}
            type="button"
            class="quiet solo-number"
            data-long={long}
            aria-pressed={value === label}
            aria-label={label}
            data-previous={previous === label || undefined}
            data-coach-match={match || undefined}
            onClick={() => selectNumber(label)}
          >
            <b>
              {display(n)}
              {suffix}
            </b>
            {showDots && <Dots n={n} />}
            {match && <MatchHand />}
          </button>
        );
      })}
    </>
  );
}
