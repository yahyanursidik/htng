import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Question } from "../../learning/curriculum/engine";
import type { QuestionSet } from "../../learning/mixed-practice";
import { dailyResult, dailyStory } from "../../learning/daily-story";
import { numeral } from "../../learning/curriculum/story";
import { lastValue, otherStory, secondEvent } from "../../learning/two-step-story";
import { diagnose, freeStory, freeValue, writtenPlan } from "../../learning/free-story";
import { detective, detectiveExample, possibleExtra } from "../../learning/detective-story";
import { DetectivePrompt, FactReview } from "./DetectivePicture";
import { detectiveEvidence, freeScene, picturedPlan, sampleWork } from "./free-marks";
import type { Stroke } from "./marked-work";
import { numberSuffix } from "./RetryTrail";
import { Board, focusTitle, InkTools, OpenEntry } from "./OpenPaper";
import { LinkMath } from "./TwoStepStory";
import FreePicture from "./FreePicture";
import Icon from "./Icon";
import WorkInk from "./WorkInk";
import { MethodGroup } from "./MethodPreview";
import NumberRepair from "./NumberRepair";
import "../../styles/free-story.css";

type Outcome = "alone" | "answer" | "together";
type Verdict = {
  mixed: boolean;
  pond: boolean;
  value: number;
  matched: boolean;
  diagnosis: ReturnType<typeof diagnose>;
  status: Outcome;
};
interface Props {
  set: QuestionSet;
  results: Outcome[];
  save: (results: Outcome[]) => void;
  inquire?: () => void;
  investigate?: () => void;
  investigating?: boolean;
  open: boolean;
  close: () => void;
  again: () => void;
  done: () => void;
  back: () => void;
}

export function Header({
  open,
  title,
  close,
  stage,
  finding,
}: {
  finding?: boolean;
  open: boolean;
  title: string;
  close: () => void;
  stage: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (open) focusTitle(heading.current);
  }, [open, stage]);
  return (
    <header class="solo-header">
      <h2 class="solo-heading" ref={heading} tabIndex={-1} aria-live="polite">
        <Icon
          name={
            stage === "example"
              ? "hint"
              : stage === "retry"
                ? "repeat"
                : stage === "work"
                  ? finding
                    ? "search"
                    : "book"
                  : "check"
          }
        />
        {title}
      </h2>
      <button class="quiet solo-close" type="button" aria-label="Kembali ke latihan" onClick={close}>
        <Icon name="back" />
      </button>
    </header>
  );
}

// Replay never checks, corrects, sorts or inserts any of the child's marks.
function Trace({
  q,
  lines,
  example,
  open,
}: {
  q: Question;
  lines: Stroke[];
  example: boolean;
  open: boolean;
}) {
  const [cursor, move] = useState(lines.length);
  const [running, play] = useState(false);
  useEffect(() => {
    if (!running || !open) return;
    if (cursor >= lines.length) {
      play(false);
      return;
    }
    const timer = setTimeout(() => move(cursor + 1), Math.min(620, Math.max(235, 4300 / lines.length)));
    return () => clearTimeout(timer);
  }, [open, running, cursor, lines.length]);
  function replay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      move(cursor === lines.length ? 1 : cursor + 1);
      return;
    }
    if (cursor === lines.length) move(0);
    play(!running);
  }
  return (
    <div class="free-replay">
      <FreePicture
        q={q}
        compact
        overlay={<WorkInk scene={freeScene(q)} strokes={lines.slice(0, cursor)} demo={example} />}
      />
      {!!lines.length && (
        <button type="button" class="quiet" onClick={replay}>
          <Icon name={running ? "pause" : "watch"} size={20} />
          {running ? "Jeda" : example ? "Contoh coretan" : "Coretanku"}
        </button>
      )}
    </div>
  );
}

export function Solution({ q }: { q: Question }) {
  return (
    <div class="free-solution">
      <Board q={q} />
      {detective(q) ? <FactReview q={q} /> : <p class="tale-caption">{freeStory(q).caption}</p>}
      <LinkMath q={q} first={q.expected} last={lastValue(q)} />
      <p class="tale-ending">{secondEvent(q).label}</p>
    </div>
  );
}

function Retry({ q, result, attempts }: { q: Question; result: Verdict; attempts: number }) {
  const { value, matched, diagnosis } = result;
  const separate = detective(q) && !matched && attempts >= 2;
  const focus = separate
    ? "separate"
    : result.pond
      ? "situation"
      : result.mixed
        ? "inspect"
        : matched || diagnosis === "other"
          ? undefined
          : diagnosis === "change-only"
            ? "situation"
            : "change";
  const expected = lastValue(q);
  const scene = freeScene(q);
  const label = separate
    ? "Coba hitung lagi"
    : result.mixed
      ? "Lihat yang ditanya"
      : diagnosis === "unchanged"
        ? "Masih ada yang berubah"
        : diagnosis === "change-only"
          ? "Lihat juga gambar lainnya"
          : diagnosis === "reverse"
            ? "Perhatikan yang berubah"
            : value < expected
              ? "Masih kurang"
              : "Terlalu banyak";
  return (
    <>
      <FreePicture q={q} focus={focus} />
      <div class="free-miss">
        <strong>
          <Icon name="repeat" size={20} />
          {dailyResult(q, value)}
        </strong>
        <span>
          <Icon name={matched ? "check" : "eye"} size={21} />
          {matched ? "Cara tepat, cek hasilnya" : label}
        </span>
      </div>
      {!focus && (
        <div class="visual-review" data-retry="true">
          <MethodGroup>
            <span data-ok="false">
              <NumberRepair
                expected={expected}
                value={numeral(value)}
                scene={q.lessonId === "satuan" ? undefined : scene}
              />
            </span>
          </MethodGroup>
        </div>
      )}
    </>
  );
}

function Story({
  q,
  open,
  close,
  last,
  advance,
}: {
  q: Question;
  open: boolean;
  close: () => void;
  last: boolean;
  advance: (outcome: Outcome) => void;
}) {
  const [lines, draw] = useState<Stroke[]>([]);
  const [answer, write] = useState("");
  const [count, stamp] = useState(0);
  const [typing, toggle] = useState(false);
  const [method, record] = useState("");
  const [invalid, warn] = useState(false);
  const [assisted, help] = useState(false);
  const [attempts, attempt] = useState(0);
  const [example, show] = useState<Question>();
  const [result, check] = useState<Verdict>();
  const [kept, keep] = useState(false);
  const [compare, explain] = useState(false);
  const [viewTrace, view] = useState(false);
  const number = useRef<HTMLInputElement>(null);
  const notebook = useRef<HTMLInputElement>(null);
  const scene = freeScene(q);
  const expected = lastValue(q);
  const ready = count > 0 || !!answer.trim();
  const correct = result?.diagnosis === "right";
  const stage = example ? "example" : result ? (correct ? "done" : "retry") : "work";
  const title = example
    ? "Contoh lain"
    : result
      ? correct
        ? result.status === "alone"
          ? "Bisa sendiri!"
          : "Hasilmu tepat!"
        : result.matched
          ? "Cek angkamu"
          : "Coba lagi"
      : freeStory(q).title;
  function submit() {
    if (!ready || result || example) return;
    const value = count || freeValue(q, answer);
    if (value === null) {
      warn(true);
      number.current?.focus();
      return;
    }
    const diagnosis = diagnose(q, value);
    const marks = detective(q) ? detectiveEvidence(q, lines) : undefined;
    const matched =
      !marks?.included &&
      (method.trim() ? writtenPlan(q, method) : (marks?.complete ?? picturedPlan(q, lines)));
    const mixed = detective(q) && !matched && (!!marks?.included || possibleExtra(q, value));
    const status = assisted || attempts ? "together" : matched ? "alone" : "answer";
    check({ value, matched, status, diagnosis, mixed, pond: !!marks?.pond });
    attempt(attempts + 1);
    explain(matched || kept);
  }
  function hint() {
    help(true);
    show(detective(q) ? detectiveExample(q) : otherStory(q));
  }
  function fix() {
    keep(correct);
    check(undefined);
    view(false);
  }
  useLayoutEffect(() => {
    if (typing) notebook.current?.focus();
  }, [typing]);
  function editor() {
    if (typing && !method) {
      toggle(false);
      return;
    }
    if (typing) notebook.current?.focus();
    else toggle(true);
  }

  return (
    <>
      <Header open={open} stage={stage} title={title} close={close} finding={detective(q)} />
      <div
        class="open-round free-round"
        data-topic={q.lessonId}
        data-stage={stage}
        data-outcome={correct ? result.status : undefined}
      >
        {example ? (
          <div class="open-demo">
            {detective(example) ? (
              <DetectivePrompt q={example} />
            ) : (
              <p class="tale-caption">{freeStory(example).ask}</p>
            )}
            <Trace q={example} lines={sampleWork(example)} example open={open} />
            <Solution q={example} />
            <button class="open-back" type="button" onClick={() => show(undefined)}>
              <Icon name="back" />
              Soalku
            </button>
          </div>
        ) : result ? (
          <div class="solo-review">
            {correct ? (
              <>
                <div class="free-right">
                  <Icon name="check" />
                  <strong>{dailyResult(q, expected)}</strong>
                  {secondEvent(q).label}
                </div>
                {method.trim() && (
                  <div class="free-work">
                    <Icon name="keyboard" />
                    <span>{method}</span>
                  </div>
                )}
                {lines.length > 0 && (
                  <button
                    type="button"
                    class="quiet free-view"
                    aria-expanded={viewTrace}
                    onClick={() => view(!viewTrace)}
                  >
                    <Icon name="eye" />
                    Lihat coretanku
                  </button>
                )}
                {viewTrace && <Trace q={q} lines={lines} example={false} open={open} />}
                {!compare ? (
                  <>
                    {result.mixed && detective(q) && <FactReview q={q} />}
                    <p class="tale-caption">Mau tunjukkan caramu?</p>
                    <div class="solo-actions">
                      <button type="button" class="quiet open-fix" onClick={fix}>
                        <Icon name="pencil" />
                        Coret
                      </button>
                      <button type="button" class="quiet free-show" onClick={() => explain(true)}>
                        <Icon name="eye" />
                        Lihat cara
                      </button>
                    </div>
                  </>
                ) : (
                  <Solution q={q} />
                )}
                <button type="button" class="open-next" onClick={() => advance(result.status)}>
                  {last ? "Lihat hasil" : "Cerita berikutnya"}
                  <Icon name="next" />
                </button>
              </>
            ) : (
              <>
                <Retry q={q} result={result} attempts={attempts} />
                <div class="solo-actions">
                  <button type="button" class="open-fix" onClick={fix}>
                    <Icon name="repeat" />
                    Coba lagi
                  </button>
                  {attempts >= 2 && (
                    <button
                      type="button"
                      class="quiet open-hint"
                      onClick={() => {
                        fix();
                        hint();
                      }}
                    >
                      <Icon name="hint" />
                      Contoh lain
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <form
            class="open-form"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              submit();
            }}
          >
            <div class="open-picture">
              <FreePicture
                q={q}
                overlay={
                  <WorkInk
                    scene={scene}
                    strokes={lines}
                    onDraw={lines.length < 100 ? (line) => draw([...lines, line]) : undefined}
                  />
                }
              />
              <InkTools strokes={lines} draw={draw}>
                <button
                  type="button"
                  class="quiet free-type"
                  aria-label="Tulis caramu"
                  aria-expanded={typing}
                  onClick={editor}
                >
                  <Icon name="keyboard" size={25} />
                </button>
              </InkTools>
            </div>
            {typing && (
              <label class="open-method">
                <Icon name="keyboard" size={21} />
                <input
                  ref={notebook}
                  aria-label="Cara hitungmu"
                  type="text"
                  maxLength={128}
                  placeholder="Cara hitungmu"
                  autoComplete="off"
                  spellcheck={false}
                  value={method}
                  onInput={(e) => record(e.currentTarget.value)}
                />
              </label>
            )}
            {kept ? (
              <div class="free-right">
                <Icon name="check" />
                {dailyResult(q, expected)}
              </div>
            ) : (
              <OpenEntry
                q={q}
                unit={dailyStory(q).unit || numberSuffix(scene)}
                answer={answer}
                writeAnswer={(s) => {
                  warn(false);
                  write(s);
                }}
                count={count}
                stamp={stamp}
                number={number}
                invalid={invalid}
              />
            )}
            <div class="solo-actions">
              <button type="submit" class="open-check" disabled={!ready}>
                <Icon name="check" />
                Periksa
              </button>
              <button type="button" class="quiet open-hint" aria-label="Lihat contoh lain" onClick={hint}>
                <Icon name="hint" />
                Contoh
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

const symbols = { alone: "check", answer: "calculator", together: "hint" } as const;
const legend = {
  alone: "Hasil dan cara tepat sejak awal",
  answer: "Hasil tepat, cara belum terlihat",
  together: "Dengan contoh atau perbaikan",
};

export default function FreeStory({
  set,
  open,
  close,
  again,
  done,
  back,
  results,
  save,
  investigate,
  inquire,
  investigating,
}: Props) {
  const task = set.tasks[results.length];
  const last = results.length === set.tasks.length - 1;
  const alone = results.every((v) => v === "alone");
  return (
    <div
      class="solo-page open-page free-page"
      data-format={investigating ? "detective" : "free-story"}
      data-round={task ? results.length + 1 : "summary"}
    >
      {task ? (
        <Story
          key={results.length}
          q={task.question}
          open={open}
          close={close}
          last={last}
          advance={(status) => {
            save([...results, status]);
            if (last) done();
          }}
        />
      ) : (
        <>
          <Header
            stage="summary"
            title={
              investigating
                ? alone
                  ? "Teliti sekali!"
                  : "Kasus selesai!"
                : alone
                  ? "Bisa sendiri!"
                  : "Cerita selesai!"
            }
            open={open}
            close={close}
          />
          <div class="open-summary" data-outcome={alone ? "alone" : "complete"}>
            {set.tasks.map(({ question: q }, i) => (
              <div class="open-record" key={q.lessonId} data-status={results[i]}>
                <FreePicture compact q={q} />
                <span class="open-record-value">{dailyResult(q, lastValue(q))}</span>
                <Icon name={symbols[results[i]!]} />
              </div>
            ))}
            <div class="open-key">
              {Array.from(new Set(results)).map((status) => (
                <span key={status}>
                  <Icon name={symbols[status]} />
                  {legend[status]}
                </span>
              ))}
            </div>
          </div>
          <div class="solo-finish">
            {alone && inquire && (
              <button class="ask-start" type="button" onClick={inquire}>
                <Icon name="question" /> Apa yang kurang? <Icon name="next" />
              </button>
            )}
            {alone && investigate && (
              <button type="button" class="detect-start" onClick={investigate}>
                <Icon name="search" />
                Detektif cerita
                <Icon name="next" />
              </button>
            )}
            <button
              type="button"
              class={alone && (investigate || inquire) ? "quiet open-again" : "open-again"}
              onClick={again}
            >
              <Icon name="repeat" />
              Cerita lagi
            </button>
            <button type="button" class="quiet" onClick={close}>
              <Icon name="check" />
              Selesai
            </button>
            <button type="button" class="quiet" onClick={back}>
              <Icon name="back" />
              {investigating ? "Hasil cerita mandiri" : "Hasil dua langkah"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
