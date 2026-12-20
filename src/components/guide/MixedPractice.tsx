import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { evaluateQuestion, type Question, type Evaluation } from "../../learning/curriculum/engine";
import { mixedPack, type MixedTask, type MixedResult, type QuestionSet } from "../../learning/mixed-practice";
import { lessonScene } from "./reason-scene";
import { numberSuffix } from "./RetryTrail";
import { PairPicture } from "./PairPicture";
import { PictureLink } from "./PairReview";
import { MethodGroup } from "./MethodPreview";
import NumberRepair from "./NumberRepair";
import { RetryButton } from "./Repair";
import { MatchHand, NumberSteps, StepCoach } from "./StepCoach";
import { SoloNumbers } from "./SoloNumbers";
import SuccessReview from "./SuccessReview";
import OpenPractice, { type OpenPhase } from "./OpenPractice";
import MixedStrategy, { names } from "./MixedStrategy";
import Icon from "./Icon";
import "../../styles/mixed.css";

interface Props {
  source: Question;
  free?: OpenPhase;
  changeFree: (step?: OpenPhase) => void;
  open: boolean;
  close: () => void;
  onSummary: (value: boolean) => void;
}

function useHeading(open: boolean, stage: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const dialog = heading.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [open, stage]);
  return heading;
}

export default function MixedPractice({ source, open, close, onSummary, free, changeFree }: Props) {
  const [pack, setPack] = useState(() => mixedPack(source));
  const [results, setResults] = useState<MixedResult[]>([]);
  const [lastSet, setLastSet] = useState<QuestionSet>();
  const index = results.length;
  const current = pack.tasks[index];
  const summary = useHeading(open && !free, !current ? "summary" : "question");
  const alone = results.every((r) => r.independent);
  function advance(result: MixedResult) {
    setResults([...results, result]);
    if (index + 1 === pack.tasks.length) onSummary(true);
  }
  function repeat() {
    setPack(mixedPack(source, pack, results));
    setLastSet(undefined);
    setResults([]);
    onSummary(false);
  }
  if (free)
    return (
      <OpenPractice
        source={source}
        phase={free}
        previous={lastSet ?? pack}
        open={open}
        close={close}
        onPhase={changeFree}
        onReturn={(set) => {
          setLastSet(set);
          changeFree();
        }}
      />
    );
  return (
    <div class="solo-page mixed-page" data-format="mixed" data-round={current ? index + 1 : "summary"}>
      <header class="solo-header">
        <div
          class="solo-path"
          role="img"
          aria-label={
            current ? `Soal campuran ${index + 1} dari ${pack.tasks.length}` : "Soal campuran selesai"
          }
        >
          <Icon name="shuffle" size={25} />
          {pack.tasks.map(({ question }, i) => (
            <span
              key={question.lessonId}
              data-on={i === index}
              data-done={i < index}
              data-help={i < index && !results[i]?.independent}
            >
              {i < index ? <Icon name={results[i]?.independent ? "check" : "hint"} size={21} /> : i + 1}
            </span>
          ))}
        </div>
        <button type="button" class="quiet solo-close" onClick={close} aria-label="Kembali ke latihan">
          <Icon name="back" size={23} />
        </button>
      </header>
      {current ? (
        <Round
          key={pack.seed + "-" + index}
          task={current}
          open={open}
          advance={advance}
          last={index === pack.tasks.length - 1}
        />
      ) : (
        <>
          <h2 class="solo-heading" ref={summary} tabIndex={-1} aria-live="polite">
            <Icon name="check" />
            {alone ? "Bisa sendiri!" : "Tiga soal selesai!"}
          </h2>
          <div class="mixed-summary" data-outcome={alone ? "alone" : "together"}>
            {pack.tasks.map(({ question: q, methods, correct }, i) => {
              const record = results[i]!;
              const scene = lessonScene(q);
              return (
                <div
                  key={q.lessonId}
                  class="mixed-record"
                  data-method={record.methodAlone ? "alone" : "together"}
                  data-both={record.independent ? "alone" : "together"}
                >
                  <PairPicture scene={scene} seed={q.seed} mixed compact />
                  <Icon name="next" size={18} />
                  <MixedStrategy scene={scene} kind={methods[correct]!} />
                  <span
                    class="mixed-mark"
                    role="img"
                    aria-label={record.methodAlone ? "Cara tepat sejak awal" : "Cara dengan bantuan"}
                  >
                    <Icon name={record.methodAlone ? "check" : "hint"} size={22} />
                  </span>
                </div>
              );
            })}
            <p class="mixed-key">
              <Icon name="check" size={20} /> Cara tepat sejak awal
            </p>
            {results.some((r) => !r.methodAlone) && (
              <p class="mixed-key">
                <Icon name="hint" size={20} /> Cara setelah dibantu
              </p>
            )}
            {!alone && results.every((r) => r.methodAlone) && (
              <p class="mixed-key">
                <Icon name="calculator" size={20} /> Angka masih perlu latihan
              </p>
            )}
          </div>
          <div class="solo-finish">
            {alone && (
              <button class="open-start" type="button" onClick={() => changeFree("work")}>
                <Icon name="pencil" />
                Hitung sendiri
                <Icon name="next" />
              </button>
            )}
            <button type="button" class={alone ? "quiet" : ""} onClick={repeat}>
              <Icon name="shuffle" />
              Campuran lagi
            </button>
            <button type="button" class="quiet" onClick={close}>
              <Icon name="check" />
              Selesai
            </button>
          </div>
        </>
      )}
    </div>
  );
}

type Part = "method" | "number";
function Round({
  task,
  open,
  advance,
  last,
}: {
  task: MixedTask;
  open: boolean;
  advance: (r: MixedResult) => void;
  last: boolean;
}) {
  const { question: q, correct, methods } = task;
  const scene = { ...lessonScene(q), object: undefined };
  const [field, setField] = useState<Part>("method");
  const [chosen, choose] = useState(-1);
  const [value, setValue] = useState("");
  const [help, setHelp] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [methodAlone, setMethodAlone] = useState(false);
  const [result, setResult] = useState<Evaluation>();
  const [locked, lock] = useState<Part>();
  const [misses, setMisses] = useState({ method: 0, number: 0 });
  const [previous, setPrevious] = useState<{ method: number; number: string }>();
  const check = useRef<HTMLButtonElement>(null);
  const number = field === "number";
  const coach = help || misses[field] >= 2;
  const level = Math.max(2, misses[field]);
  const solved = !!result?.answerCorrect && result.reasonCorrect;
  const stage = result ? (solved ? "done" : "retry") : field;
  const heading = useHeading(open, stage);
  const suffix = numberSuffix(scene);
  const saved = (q.lessonId === "diskon" ? Number(value).toLocaleString("id-ID") : value) + suffix;
  const method = q.reasons[q.correctReason]!;
  const strategy = methods[correct]!;
  const title = solved
    ? result.independent
      ? "Tepat!"
      : "Berhasil bersama!"
    : result
      ? result.answerCorrect
        ? "Ubah cara"
        : result.reasonCorrect
          ? "Ubah angka"
          : "Coba lagi"
      : number
        ? "Pilih angka"
        : "Pilih cara";
  function show(next: Part) {
    setField(next);
    setHelp(false);
  }
  function reveal() {
    requestAnimationFrame(() => check.current?.scrollIntoView({ block: "nearest" }));
  }
  function select(i: number) {
    choose(i);
    if (locked !== "number") show("number");
    else reveal();
  }
  function verify() {
    if (chosen < 0 || !value || result) return;
    // The strategy cards are independently shuffled. Keep the curriculum
    // question intact, using its numeric evaluator with this local order.
    const verdict = evaluateQuestion(
      { ...q, correctReason: correct },
      value,
      chosen,
      Number(assisted),
      previous ? 2 : 1,
    );
    if (!previous) setMethodAlone(verdict.reasonCorrect && !assisted);
    setMisses({
      number: misses.number + Number(!verdict.answerCorrect),
      method: misses.method + Number(!verdict.reasonCorrect),
    });
    setHelp(false);
    setResult(verdict);
  }
  function retry() {
    if (!result) return;
    setPrevious({ method: chosen, number: value });
    if (!result.reasonCorrect) choose(-1);
    if (!result.answerCorrect) setValue("");
    lock(result.reasonCorrect ? "method" : result.answerCorrect ? "number" : undefined);
    show(result.reasonCorrect ? "number" : "method");
    setResult(undefined);
  }
  function hint() {
    setHelp(true);
    setAssisted(true);
    requestAnimationFrame(() =>
      heading.current?.closest("dialog")?.querySelector<HTMLButtonElement>(".step-next")?.focus(),
    );
  }
  return (
    <div
      class="mixed-round"
      data-stage={stage}
      data-outcome={solved ? (result.independent ? "alone" : "together") : undefined}
    >
      <h2 class="solo-heading" ref={heading} tabIndex={-1} aria-live="polite">
        <Icon
          name={solved ? (result.independent ? "check" : "hint") : result ? "repeat" : "touch"}
          size={25}
        />
        {title}
      </h2>
      {result ? (
        <div class="solo-review">
          <div class="mixed-link" data-change={!result.reasonCorrect}>
            {!result.reasonCorrect && (
              <span class="mixed-wrong">
                <MixedStrategy scene={scene} kind={methods[chosen]!} />
                <Icon name="repeat" size={18} />
              </span>
            )}
            {result.reasonCorrect && <PairPicture scene={scene} seed={q.seed} mixed compact />}
            <Icon name="next" />
            <span class="mixed-right">
              <MixedStrategy scene={scene} kind={strategy} />
              <Icon name="check" size={19} />
            </span>
          </div>
          {solved ? (
            <SuccessReview scene={scene} expected={q.expected} method={method} />
          ) : (
            <>
              {!result.reasonCorrect && <PictureLink scene={scene} seed={q.seed} />}
              {result.answerCorrect ? (
                <b class="pair-saved">
                  <Icon name="check" size={20} />
                  {saved}
                </b>
              ) : (
                <div class="visual-review" data-retry="true">
                  <MethodGroup>
                    <span data-ok="false">
                      <NumberRepair scene={scene} expected={q.expected} value={value} />
                    </span>
                  </MethodGroup>
                </div>
              )}
            </>
          )}
          {solved ? (
            <button
              type="button"
              class="mixed-next"
              onClick={() => advance({ independent: result.independent, methodAlone })}
            >
              {last ? "Lihat hasil" : "Soal berikutnya"} <Icon name="next" />
            </button>
          ) : (
            <RetryButton
              reason={!result.reasonCorrect}
              level={result.reasonCorrect ? misses.number : misses.method}
              onRetry={retry}
            />
          )}
        </div>
      ) : (
        <>
          {!coach && <PairPicture scene={scene} seed={q.seed} mixed interactive />}
          {!number && locked === "number" && (
            <b class="pair-saved">
              <Icon name="check" size={20} />
              {saved}
            </b>
          )}
          {number &&
            (locked === "method" ? (
              <div class="mixed-chosen" data-kept="true">
                <Icon name="check" />
                <MixedStrategy scene={scene} kind={methods[chosen]!} />
              </div>
            ) : (
              <button
                type="button"
                class="quiet mixed-chosen"
                aria-label={"Ubah cara. " + names[methods[chosen]!]}
                onClick={() => show("method")}
              >
                <Icon name="back" size={19} />
                <MixedStrategy scene={scene} kind={methods[chosen]!} />
              </button>
            ))}
          <div class="solo-choices" data-field={field} role="group" aria-label={title}>
            {coach &&
              (number ? (
                <NumberSteps level={level} scene={scene} expected={q.expected} method={method} />
              ) : (
                <StepCoach
                  field="method"
                  level={level}
                  label={method}
                  kept={locked === "number" ? saved : undefined}
                >
                  {(step) => (
                    <div class="mixed-clue" data-beat="2">
                      <PictureLink scene={scene} seed={q.seed} hidden={!step} />
                      {step === 2 && <MixedStrategy scene={scene} kind={strategy} />}
                    </div>
                  )}
                </StepCoach>
              ))}
            {number ? (
              <SoloNumbers
                task={task}
                coach={coach}
                suffix={suffix}
                previous={previous?.number}
                value={value}
                selectNumber={(v) => {
                  setValue(v);
                  reveal();
                }}
              />
            ) : (
              methods.map((kind, i) => (
                <button
                  type="button"
                  class="quiet mixed-choice"
                  aria-pressed={chosen === i}
                  key={kind}
                  data-previous={previous?.method === i || undefined}
                  data-coach-match={(coach && correct === i) || undefined}
                  onClick={() => select(i)}
                >
                  <MixedStrategy scene={scene} kind={kind} />
                  {coach && correct === i && <MatchHand />}
                </button>
              ))
            )}
          </div>
          <div class="solo-actions">
            {chosen >= 0 && value && (
              <button type="button" ref={check} class="solo-check" onClick={verify}>
                <Icon name="check" />
                Periksa
              </button>
            )}
            {!coach && (
              <button type="button" class="quiet solo-hint" onClick={hint}>
                <Icon name="hint" size={22} />
                Petunjuk
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
