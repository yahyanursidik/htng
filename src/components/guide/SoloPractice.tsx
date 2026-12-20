import { numeral } from "../../learning/curriculum/story";
import { createPortal } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { evaluateQuestion, type Evaluation } from "../../learning/curriculum/engine";
import { soloTask, type PracticeSource, type SoloTask } from "../../learning/independent-practice";
import { stopReading } from "../../lib/read-aloud";
import { lessonScene } from "./reason-scene";
import { useRetryTrail, numberSuffix } from "./RetryTrail";
import { MatchHand, NumberSteps, StepCoach } from "./StepCoach";
import { VisualReview } from "./VisualCoach";
import { RetryButton } from "./Repair";
import ReasonDrawing from "./ReasonDrawing";
import { SoloNumbers } from "./SoloNumbers";
import type { OpenPhase } from "./OpenPractice";
import MixedPractice from "./MixedPractice";
import Icon from "./Icon";
import SoloPicture from "./SoloPicture";
import { PairPicture } from "./PairPicture";
import { modelLabel, PairModel, pairedModels } from "./PairModels";
import PairReview, { PictureLink } from "./PairReview";
import "../../styles/solo.css";

type Outcome = "alone" | "together";
type Field = "number" | "method";
interface Props {
  source: PracticeSource;
  label?: string;
}

// Keep this exercise separate from the completed form. Closing the sheet and
// coming back must not clear assistance or turn a retry into a first attempt.
export default function SoloPractice({ source, label }: Props) {
  const [task, setTask] = useState<SoloTask>();
  const [outcome, setOutcome] = useState<Outcome>();
  const sheet = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mixed, setMixed] = useState(false);
  const [summary, setSummary] = useState(false);
  const [free, setFree] = useState<OpenPhase>();
  const wordMode = free === "word-ask" || free === "word-ask-done";
  const own = free === "independent-ask" || free === "independent-ask-done";
  const asking = own || free === "ask" || free === "ask-done";
  const investigating = free === "detective" || free === "detective-done";
  const independent = free === "free-story" || free === "free-story-done";
  const inTwo = free === "two-step" || free === "two-step-done";
  const inStory = free === "story" || free === "story-done";
  const unlocked = task?.pair && outcome === "alone";
  function another(pair = false) {
    setTask((previous) => soloTask(source, previous, pair));
    setOutcome(undefined);
  }
  function start() {
    stopReading();
    if (unlocked) setMixed(true);
    else if (!task || outcome) another(!!task && (outcome === "alone" || !!task.pair));
    setOpen(true);
  }
  useLayoutEffect(() => {
    if (open && sheet.current && !sheet.current.open) {
      sheet.current.showModal();
      // The round can mount while the closed native dialog is still inert.
      sheet.current.querySelector<HTMLElement>(".solo-heading")?.focus({ preventScroll: true });
    }
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        class="solo-start"
        data-outcome={mixed ? undefined : outcome}
        aria-haspopup="dialog"
        onClick={start}
      >
        <span class="solo-start-art" aria-hidden="true">
          <Icon
            name={
              wordMode
                ? "keyboard"
                : asking
                  ? "question"
                  : investigating
                    ? "search"
                    : independent
                      ? "pencil"
                      : inTwo
                        ? "pair"
                        : inStory
                          ? "book"
                          : free
                            ? "pencil"
                            : unlocked
                              ? "shuffle"
                              : outcome === "alone"
                                ? "check"
                                : outcome === "together"
                                  ? "hint"
                                  : "touch"
            }
            size={24}
          />
        </span>
        <span>
          {wordMode
            ? free === "word-ask-done"
              ? "Hasil Kata-kataku"
              : "Lanjut Kata-kataku"
            : own
              ? free === "independent-ask-done"
                ? "Hasil Tanya sendiri"
                : "Lanjut Tanya sendiri"
              : asking
                ? free === "ask-done"
                  ? "Hasil bertanya"
                  : "Teruskan bertanya"
                : investigating
                  ? free === "detective-done"
                    ? "Hasil detektif"
                    : "Teruskan detektif"
                  : independent
                    ? free === "free-story-done"
                      ? "Hasil cerita mandiri"
                      : "Teruskan cerita mandiri"
                    : inTwo
                      ? free === "two-step-done"
                        ? "Hasil dua langkah"
                        : "Teruskan dua langkah"
                      : inStory
                        ? free === "story-done"
                          ? "Hasil cerita"
                          : "Teruskan cerita"
                        : free
                          ? free === "done"
                            ? "Hasil hitungmu"
                            : "Teruskan hitungan"
                          : outcome === "alone"
                            ? task?.pair
                              ? summary
                                ? "Hasil campuran"
                                : mixed
                                  ? "Teruskan campuran"
                                  : "Soal campuran"
                              : "Gambar baru"
                            : task && !outcome
                              ? "Teruskan soal"
                              : outcome
                                ? task?.pair
                                  ? "Gambar baru lagi"
                                  : "Coba sendiri lagi"
                                : (label ?? "Coba sendiri")}
        </span>
        <Icon name={outcome === "alone" && !unlocked ? "pair" : "next"} size={23} />
      </button>
      {task &&
        createPortal(
          <dialog
            ref={sheet}
            class="solo-sheet"
            data-mixed={mixed}
            aria-label={
              wordMode
                ? "Kata-kataku"
                : own
                  ? "Tanya sendiri"
                  : asking
                    ? "Apa yang kurang?"
                    : investigating
                      ? "Detektif cerita"
                      : independent
                        ? "Cerita mandiri"
                        : inTwo
                          ? "Cerita dua langkah"
                          : inStory
                            ? "Cerita bergambar"
                            : free
                              ? "Hitung sendiri"
                              : mixed
                                ? "Soal campuran"
                                : task.pair
                                  ? "Gambar baru"
                                  : "Coba sendiri"
            }
            onClose={() => {
              setOpen(false);
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            {mixed ? (
              <MixedPractice
                free={free}
                changeFree={setFree}
                onSummary={setSummary}
                source={task.question}
                open={open}
                close={() => sheet.current?.close()}
              />
            ) : (
              <Exercise
                mix={() => setMixed(true)}
                key={task.question.seed}
                task={task}
                open={open}
                done={setOutcome}
                another={another}
                close={() => sheet.current?.close()}
              />
            )}
          </dialog>,
          document.body,
        )}
    </>
  );
}

function Exercise({
  task,
  open,
  done,
  another,
  mix,
  close,
}: {
  task: SoloTask;
  open: boolean;
  done: (outcome: Outcome) => void;
  another: (pair?: boolean) => void;
  mix: () => void;
  close: () => void;
}) {
  const q = task.question;
  const scene = lessonScene(q, task.theme);
  // The target is a conventional model, without a third set of story objects.
  if (task.pair) scene.object = undefined;
  const cards = task.pair ? pairedModels(scene, q.correctReason, q.seed) : undefined;
  const [value, setValue] = useState("");
  const [reason, setReason] = useState(-1);
  const [field, show] = useState<Field>("number");
  const [help, setHelp] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<Evaluation>();
  const retry = useRetryTrail(value, reason, q, scene);
  const [kept, keep] = useState<Field>();
  const heading = useRef<HTMLHeadingElement>(null);
  const check = useRef<HTMLButtonElement>(null);
  const number = field === "number";
  const solved = !!result?.answerCorrect && result.reasonCorrect;
  const level = retry.mark?.field === field ? (retry.mark.level ?? 0) : 0;
  const coach = help || level >= 2;
  const suffix = numberSuffix(scene);
  const method = q.reasons[q.correctReason]!;
  const display = (n: number) => (q.lessonId === "diskon" ? n.toLocaleString("id-ID") : numeral(n));
  const ready = !!value && reason >= 0;
  const title = solved
    ? result!.independent
      ? cards
        ? "Bisa dengan gambar baru!"
        : "Bisa sendiri!"
      : "Berhasil bersama!"
    : result
      ? result.answerCorrect
        ? cards
          ? "Ubah pasangan"
          : "Ubah cara"
        : result.reasonCorrect
          ? "Ubah angka"
          : "Coba lagi"
      : number
        ? "Pilih angka"
        : cards
          ? "Cari pasangan"
          : "Pilih cara";
  useLayoutEffect(() => {
    if (!open) return;
    const dialog = heading.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [open, field, result, task]);
  function changeField(next: Field) {
    show(next);
    setHelp(false);
  }
  function selectNumber(v: string) {
    setValue(v);
    if (kept === "number") keep(undefined);
    if (kept !== "method") changeField("method");
    else revealCheck();
  }
  function selectMethod(i: number) {
    setReason(i);
    if (kept === "method") keep(undefined);
    revealCheck();
  }
  function revealCheck() {
    requestAnimationFrame(() => check.current?.scrollIntoView({ block: "nearest" }));
  }
  function verify() {
    if (!ready || result) return;
    const verdict = evaluateQuestion(q, value, reason, Number(assisted), tries + 1);
    retry.record(verdict);
    setTries(tries + 1);
    setResult(verdict);
    setHelp(false);
    if (verdict.answerCorrect && verdict.reasonCorrect) done(verdict.independent ? "alone" : "together");
  }
  function fix() {
    if (!result) return;
    retry.remember(result);
    if (!result.answerCorrect) setValue("");
    if (!result.reasonCorrect) setReason(-1);
    keep(result.answerCorrect ? "number" : result.reasonCorrect ? "method" : undefined);
    changeField(result.answerCorrect ? "method" : "number");
    setResult(undefined);
  }
  return (
    <div
      class="solo-page"
      data-format={cards ? "pair" : "solo"}
      data-stage={result ? (solved ? "done" : "retry") : field}
      data-outcome={solved ? (result!.independent ? "alone" : "together") : undefined}
    >
      <header class="solo-header">
        <div class="solo-path" aria-hidden="true">
          <span data-on={!result && number}>
            <Icon name="calculator" size={21} />
          </span>
          <Icon name="next" size={17} />
          <span data-on={!result && !number}>
            <Icon name={cards ? "pair" : "picture"} size={21} />
          </span>
          <Icon name="next" size={17} />
          <span data-on={!!result}>
            <Icon name={result && !solved ? "repeat" : "check"} size={21} />
          </span>
        </div>
        <button type="button" class="quiet solo-close" onClick={close} aria-label="Kembali ke latihan">
          <Icon name="back" size={23} />
        </button>
      </header>
      <h2 class="solo-heading" tabIndex={-1} ref={heading} aria-live="polite">
        <Icon
          name={solved ? (result!.independent ? "check" : "hint") : result ? "repeat" : "touch"}
          size={25}
        />
        {title}
      </h2>
      {result ? (
        <div class="solo-review">
          {cards && (
            <PairReview
              scene={scene}
              seed={q.seed}
              result={result}
              chosen={cards[reason]!}
              expected={q.expected}
              answer={(q.lessonId === "diskon" ? display(Number(value)) : value) + suffix}
              value={value}
            />
          )}
          {(!cards || solved) && (
            <VisualReview scene={scene} result={result} value={value} task={q} method={q.reasons[reason]!} />
          )}
          {solved ? (
            <div class="solo-finish">
              <p>
                {result.independent
                  ? cards
                    ? "Dua gambar, satu jawaban."
                    : "Angka dan caramu tepat sejak awal."
                  : "Sekarang coba soal baru tanpa petunjuk."}
              </p>
              {result.independent && !cards && (
                <button class="pair-start" type="button" onClick={() => another(true)}>
                  <Icon name="picture" />
                  <Icon name="next" size={18} />
                  <Icon name="pair" />
                  Gambar baru
                </button>
              )}
              {result.independent && cards && (
                <button class="mixed-start" type="button" onClick={mix}>
                  <Icon name="shuffle" /> Soal campuran <Icon name="next" />
                </button>
              )}
              <button class="quiet" type="button" onClick={close}>
                <Icon name="check" />
                Selesai
              </button>
              <button
                class={result.independent ? "quiet" : ""}
                type="button"
                onClick={() => another(!!cards)}
              >
                <Icon name="repeat" />
                {result.independent ? "Soal lain" : cards ? "Gambar baru lagi" : "Coba sendiri lagi"}
              </button>
            </div>
          ) : (
            <RetryButton
              reason={result.answerCorrect}
              level={retry.helpLevel(result)}
              onRetry={fix}
              label={cards && result.answerCorrect ? "Cari pasangan" : undefined}
            />
          )}
        </div>
      ) : (
        <>
          <div class="solo-context" data-compact={!number}>
            {!coach &&
              (cards ? (
                <PairPicture scene={scene} seed={q.seed} compact={!number} interactive />
              ) : (
                <SoloPicture task={task} scene={scene} compact={!number} />
              ))}
            {cards && coach && number && <PictureLink scene={scene} seed={q.seed} />}
            {!number && !(cards && coach && kept === "number") && (
              <button
                class="quiet solo-chosen"
                type="button"
                aria-label={`Ubah angka ${value}${suffix}`}
                onClick={() => changeField("number")}
              >
                <Icon name={kept === "number" ? "check" : "back"} size={19} />
                {q.lessonId === "diskon" ? display(Number(value)) : value}
                {suffix}
              </button>
            )}
          </div>
          {number && kept === "method" && (
            <div class="solo-kept method-still">
              <Icon name="check" />
              {cards ? <PairModel scene={scene} /> : <ReasonDrawing scene={scene} text={method} />}
            </div>
          )}
          <div class="solo-choices" data-field={field} role="group" aria-label={title}>
            {coach &&
              (number ? (
                <NumberSteps level={Math.max(2, level)} scene={scene} expected={q.expected} method={method} />
              ) : (
                <StepCoach
                  field="method"
                  level={Math.max(2, level)}
                  label={cards ? modelLabel(scene) : method}
                  kept={kept === "number" ? value + suffix : undefined}
                >
                  {(step) =>
                    cards ? (
                      <PictureLink scene={scene} seed={q.seed} hidden={step === 0} />
                    ) : (
                      <ReasonDrawing
                        scene={kept === "number" ? { ...scene, confirmedNumber: q.expected } : scene}
                        text={method}
                      />
                    )
                  }
                </StepCoach>
              ))}
            {number ? (
              <SoloNumbers
                task={task}
                suffix={suffix}
                coach={coach}
                value={value}
                previous={retry.mark?.field === "number" ? retry.mark.value : undefined}
                selectNumber={selectNumber}
              />
            ) : (
              q.reasons.map((text, i) => {
                const match = coach && i === q.correctReason;
                return (
                  <button
                    type="button"
                    key={text}
                    class="quiet solo-method method-still"
                    aria-pressed={i === reason}
                    aria-label={cards ? modelLabel(cards[i]!) : text}
                    data-previous={(retry.mark?.field === "method" && retry.mark.reason === i) || undefined}
                    data-coach-match={match || undefined}
                    onClick={() => selectMethod(i)}
                  >
                    <span class="solo-radio" aria-hidden="true" />
                    {cards ? <PairModel scene={cards[i]!} /> : <ReasonDrawing text={text} scene={scene} />}
                    {match && <MatchHand />}
                  </button>
                );
              })
            )}
          </div>
          <div class="solo-actions">
            {ready && (
              <button ref={check} type="button" class="solo-check" onClick={verify}>
                <Icon name="check" />
                Periksa
              </button>
            )}
            {!coach && (
              <button
                type="button"
                class="quiet solo-hint"
                onClick={() => {
                  setAssisted(true);
                  setHelp(true);
                  requestAnimationFrame(() =>
                    heading.current
                      ?.closest("dialog")
                      ?.querySelector<HTMLButtonElement>(".step-next")
                      ?.focus(),
                  );
                }}
              >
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
