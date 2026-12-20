import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Question } from "../../learning/curriculum/engine";
import { numeral } from "../../learning/curriculum/story";
import { openSet, type QuestionSet } from "../../learning/mixed-practice";
import { openAnswer, writtenEvidence, practiceExample } from "../../learning/open-practice";
import { lastValue, twoStepSet } from "../../learning/two-step-story";
import { detectiveSet, type DetectiveSet } from "../../learning/detective-story";
import { inquirySet, type InquirySet } from "../../learning/missing-story";
import MissingStory, { type InquiryResult } from "./MissingStory";
import { independentInquirySet } from "../../learning/independent-inquiry";
import FreeStory from "./FreeStory";
import TwoStepStory from "./TwoStepStory";
import { numberSuffix } from "./RetryTrail";
import { lessonScene } from "./reason-scene";
import { exampleStrokes, markedEvidence, type Stroke } from "./marked-work";
import { PairPicture } from "./PairPicture";
import WorkInk from "./WorkInk";
import { MethodGroup } from "./MethodPreview";
import NumberRepair from "./NumberRepair";
import { Board, focusTitle, InkTools, OpenEntry } from "./OpenPaper";
import { StoryPages, StoryPicture, StoryEnding } from "./StoryPicture";
import { dailyStory, dailyResult, withoutUnit } from "../../learning/daily-story";
import Icon from "./Icon";
import "../../styles/open-practice.css";

type Status = "alone" | "answer" | "together";
export type OpenPhase =
  | "work"
  | "done"
  | "story"
  | "story-done"
  | "two-step"
  | "two-step-done"
  | "free-story"
  | "free-story-done"
  | "detective"
  | "detective-done"
  | "ask"
  | "ask-done"
  | "independent-ask"
  | "independent-ask-done"
  | "word-ask"
  | "word-ask-done";
interface Props {
  phase: OpenPhase;
  source: Question;
  previous: QuestionSet;
  open: boolean;
  close: () => void;
  onReturn: (set: QuestionSet) => void;
  onPhase: (phase: OpenPhase) => void;
}
function resultText(q: Question) {
  if (q.lessonId === "diskon") return "Rp" + q.expected.toLocaleString("id-ID");
  return numeral(q.expected).replace("-", "−") + numberSuffix(lessonScene(q));
}

export default function OpenPractice({ source, previous, open, close, onPhase, onReturn, phase }: Props) {
  const [practice, changeSet] = useState(() => openSet(source, previous));
  const [stories, changeStories] = useState<QuestionSet>();
  const [pairs, changePairs] = useState<QuestionSet>();
  const [independent, changeIndependent] = useState<QuestionSet>();
  const [inquiries, changeInquiries] = useState<InquirySet>();
  const [inquiryResults, saveInquiries] = useState<InquiryResult[]>([]);
  const [unmarked, setUnmarked] = useState<InquirySet>();
  const [unmarkedResults, saveUnmarked] = useState<InquiryResult[]>([]);
  const [wordSet, setWords] = useState<InquirySet>();
  const [wordResults, saveWords] = useState<InquiryResult[]>([]);
  const [transcribed, setTranscribed] = useState(false);
  const [cases, changeCases] = useState<DetectiveSet>();
  const [soloResults, saveSolo] = useState<Status[]>([]);
  const [caseResults, saveCases] = useState<Status[]>([]);
  const investigating = phase === "detective" || phase === "detective-done";
  const freeStory = investigating || phase === "free-story" || phase === "free-story-done";
  const two = phase === "two-step" || phase === "two-step-done";
  const story = two || phase === "story" || phase === "story-done";
  const set = two && pairs ? pairs : story && stories ? stories : practice;
  const [regular, saveRegular] = useState<Status[]>([]);
  const [daily, saveDaily] = useState<Status[]>([]);
  const [linked, saveLinked] = useState<Status[]>([]);
  const [results, save] = two
    ? ([linked, saveLinked] as const)
    : story
      ? ([daily, saveDaily] as const)
      : ([regular, saveRegular] as const);
  function startTwo() {
    changeIndependent(undefined);
    changePairs(twoStepSet(source, pairs ?? set));
    saveLinked([]);
    onPhase("two-step");
  }
  function startStories() {
    changePairs(undefined);
    changeStories(openSet(source, stories ?? practice));
    saveDaily([]);
    onPhase("story");
  }
  function startIndependent() {
    changeCases(undefined);
    saveSolo([]);
    changeIndependent(twoStepSet(source, independent ?? set));
    onPhase("free-story");
  }
  function startDetective() {
    if (
      !independent ||
      soloResults.length !== independent.tasks.length ||
      soloResults.some((r) => r !== "alone")
    )
      return;
    changeInquiries(undefined);
    saveCases([]);
    changeCases(detectiveSet(source, cases ?? independent));
    onPhase("detective");
  }
  function startInquiry() {
    if (!cases || caseResults.length !== cases.tasks.length || !caseResults.every((v) => v === "alone"))
      return;
    setUnmarked(undefined);
    saveInquiries([]);
    changeInquiries(inquirySet(source, inquiries ?? cases));
    onPhase("ask");
  }
  function startIndependentInquiry() {
    if (
      !inquiries ||
      inquiryResults.length !== inquiries.stories.length ||
      !inquiryResults.every((r) => r.information && r.calculation)
    )
      return;
    setWords(undefined);
    setTranscribed(false);
    setUnmarked(independentInquirySet(source, unmarked ?? inquiries));
    saveUnmarked([]);
    onPhase("independent-ask");
  }
  function startWords() {
    if (
      !unmarked ||
      unmarkedResults.length !== unmarked.stories.length ||
      !unmarkedResults.every((r) => r.information && r.calculation)
    )
      return;
    setWords(independentInquirySet(source, wordSet ?? unmarked));
    saveWords([]);
    onPhase("word-ask");
  }
  const wordMode = phase === "word-ask" || phase === "word-ask-done";
  const own = phase === "independent-ask" || phase === "independent-ask-done";
  const asking = wordMode || own || phase === "ask" || phase === "ask-done";
  const index = results.length;
  const task = set.tasks[index];
  const alone = results.every((r) => r === "alone");
  const summary = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (open && !task && !freeStory && !asking) focusTitle(summary.current);
  }, [open, task, phase]);
  function advance(status: Status) {
    save([...results, status]);
    if (index === set.tasks.length - 1) onPhase(two ? "two-step-done" : story ? "story-done" : "done");
  }
  function repeat() {
    if (two) return startTwo();
    if (story) return startStories();
    changeStories(undefined);
    changeSet(openSet(source, set));
    save([]);
    onPhase("work");
  }
  if (asking && inquiries) {
    const pack = wordMode && wordSet ? wordSet : own && unmarked ? unmarked : inquiries;
    return (
      <MissingStory
        key={(wordMode ? "words" : own ? "own" : "guided") + pack.seed}
        set={pack}
        results={wordMode ? wordResults : own ? unmarkedResults : inquiryResults}
        save={wordMode ? saveWords : own ? saveUnmarked : saveInquiries}
        mode={wordMode ? "words" : own ? "independent" : "guided"}
        transcribed={transcribed}
        setTranscribed={setTranscribed}
        next={own ? startWords : startIndependentInquiry}
        open={open}
        close={close}
        back={() => onPhase(wordMode ? "independent-ask-done" : own ? "ask-done" : "detective-done")}
        again={wordMode ? startWords : own ? startIndependentInquiry : startInquiry}
        done={() => onPhase(wordMode ? "word-ask-done" : own ? "independent-ask-done" : "ask-done")}
      />
    );
  }
  if (investigating && cases)
    return (
      <FreeStory
        key={cases.seed}
        set={cases}
        open={open}
        close={close}
        results={caseResults}
        save={saveCases}
        investigating
        inquire={startInquiry}
        again={startDetective}
        done={() => onPhase("detective-done")}
        back={() => onPhase("free-story-done")}
      />
    );
  if (freeStory && independent)
    return (
      <FreeStory
        key={independent.seed}
        results={soloResults}
        save={saveSolo}
        investigate={startDetective}
        set={independent}
        open={open}
        close={close}
        again={startIndependent}
        done={() => onPhase("free-story-done")}
        back={() => onPhase("two-step-done")}
      />
    );
  return (
    <div
      class="solo-page open-page"
      data-format={two ? "two-step" : story ? "story" : "open"}
      data-round={task ? index + 1 : "summary"}
    >
      <header class="solo-header">
        <div
          class="solo-path"
          role="img"
          aria-label={
            (two ? "Cerita dua langkah" : story ? "Cerita bergambar" : "Hitung sendiri") +
            (task ? `, soal ${index + 1} dari ${set.tasks.length}` : " selesai")
          }
        >
          {!two && <Icon name={story ? "book" : "pencil"} size={23} />}
          {set.tasks.map(({ question }, i) => (
            <span key={question.lessonId} data-on={i === index} data-status={results[i]}>
              {results[i] ? (
                <Icon
                  size={21}
                  name={results[i] === "alone" ? "check" : results[i] === "together" ? "hint" : "calculator"}
                />
              ) : two ? (
                <Icon name="book" size={22} />
              ) : (
                i + 1
              )}
            </span>
          ))}
        </div>
        <button class="quiet solo-close" type="button" aria-label="Kembali ke latihan" onClick={close}>
          <Icon name="back" />
        </button>
      </header>
      {task && two ? (
        <TwoStepStory
          key={set.seed + "-" + index}
          q={task.question}
          open={open}
          advance={advance}
          last={index === set.tasks.length - 1}
        />
      ) : task ? (
        <Work
          key={set.seed + "-" + index}
          q={task.question}
          story={story}
          advance={advance}
          open={open}
          last={index === set.tasks.length - 1}
        />
      ) : (
        <>
          <h2 class="solo-heading" ref={summary} tabIndex={-1}>
            <Icon name="check" />
            {two
              ? alone
                ? "Dua langkah, bisa sendiri!"
                : "Tiga cerita selesai!"
              : story
                ? alone
                  ? "Tiga cerita, bisa sendiri!"
                  : "Tiga cerita selesai!"
                : alone
                  ? "Bisa sendiri!"
                  : "Tiga soal selesai!"}
          </h2>
          <div class="open-summary" data-outcome={alone ? "alone" : "complete"}>
            {set.tasks.map(({ question: q }, i) => (
              <div class="open-record" key={q.lessonId} data-status={results[i]}>
                {story ? (
                  <StoryPicture compact q={q} />
                ) : (
                  <PairPicture mixed compact seed={q.seed} scene={lessonScene(q)} />
                )}
                <span class="open-record-value">
                  {two ? (
                    <>
                      {dailyResult(q)} <Icon name="next" size={18} /> {dailyResult(q, lastValue(q))}
                    </>
                  ) : story ? (
                    dailyResult(q)
                  ) : (
                    resultText(q)
                  )}
                </span>
                <Icon
                  name={results[i] === "alone" ? "check" : results[i] === "answer" ? "calculator" : "hint"}
                />
              </div>
            ))}
          </div>
          <div class="open-key">
            {results.includes("alone") && (
              <span>
                <Icon name="check" size={20} />
                {two ? "Dua hasil tepat sejak awal" : "Cara dan hasil tepat sejak awal"}
              </span>
            )}
            {results.includes("answer") && (
              <span>
                <Icon name="calculator" size={20} />
                Hasil tepat, cara belum diperiksa
              </span>
            )}
            {results.includes("together") && (
              <span>
                <Icon name="hint" size={20} />
                {two ? "Dengan contoh atau perbaikan" : "Berhasil setelah dibantu"}
              </span>
            )}
          </div>
          <div class="solo-finish">
            {two && alone && (
              <button type="button" class="free-start" onClick={startIndependent}>
                <Icon name="pencil" />
                Cerita mandiri
                <Icon name="next" />
              </button>
            )}
            {story && !two && alone && (
              <button type="button" class="two-start" onClick={startTwo}>
                <Icon name="pair" />
                Cerita dua langkah
                <Icon name="next" />
              </button>
            )}
            {!story && alone && (
              <button type="button" class="tale-start" onClick={startStories}>
                <Icon name="book" />
                Cerita bergambar
                <Icon name="next" />
              </button>
            )}
            <button class={(alone ? "quiet " : "") + "open-again"} type="button" onClick={repeat}>
              <Icon name="repeat" />
              {story ? "Cerita lagi" : "Hitung lagi"}
            </button>
            <button class="quiet" type="button" onClick={close}>
              <Icon name="check" />
              Selesai
            </button>
            <button
              class="quiet"
              type="button"
              onClick={() => (two ? onPhase("story-done") : story ? onPhase("done") : onReturn(set))}
            >
              <Icon name={two ? "book" : story ? "pencil" : "shuffle"} />
              {two ? "Hasil cerita" : story ? "Hasil hitungmu" : "Hasil campuran"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ExamplePaper({ q, story }: { q: Question; story: boolean }) {
  const scene = { ...lessonScene(q), story };
  const marks = exampleStrokes(scene, q.seed);
  const [step, setStep] = useState(1);
  const finished = step === marks.length;
  const overlay = <WorkInk scene={scene} strokes={marks.slice(0, step)} demo />;
  return (
    <div class="open-example-paper">
      {story ? (
        <StoryPicture q={q} overlay={overlay} />
      ) : (
        <PairPicture scene={scene} seed={q.seed} mixed overlay={overlay} />
      )}
      <button
        type="button"
        class="quiet open-demo-step"
        onClick={() => setStep(finished ? 0 : step + 1)}
        aria-label={finished ? "Ulangi coretan" : "Tunjukkan coretan berikutnya"}
      >
        <Icon name={finished ? "repeat" : "pencil"} size={21} />
        <span aria-live="polite">
          {step} / {marks.length}
        </span>
        <Icon name={finished ? "back" : "next"} size={22} />
      </button>
    </div>
  );
}

type Check = { value: number; correct: boolean; matched: boolean; status: Status };
function Work({
  q,
  story,
  open,
  last,
  advance,
}: {
  q: Question;
  story: boolean;
  open: boolean;
  last: boolean;
  advance: (status: Status) => void;
}) {
  const info = story ? dailyStory(q) : undefined;
  const [frame, turn] = useState<0 | 1 | 2>(story ? 0 : 2);
  const [replaying, replay] = useState(false);
  const [answer, writeAnswer] = useState("");
  const [expression, write] = useState("");
  const [strokes, draw] = useState<Stroke[]>([]);
  const [count, stamp] = useState(0);
  const [attempts, attempt] = useState(0);
  const [invalid, warn] = useState(false);
  const [helped, assist] = useState(false);
  const [result, check] = useState<Check>();
  const [example, showExample] = useState(false);
  const [kept, keep] = useState(false);
  const [savedNumber, saveNumber] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const number = useRef<HTMLInputElement>(null);
  const work = useRef<HTMLInputElement>(null);
  const scene = { ...lessonScene(q), object: undefined, story };
  const unit = info?.unit || numberSuffix(scene);
  const formatted = story ? dailyResult(q) : resultText(q);
  const ready = !!count || !!answer.trim();
  const stage =
    frame < 2 ? "page-" + frame : example ? "example" : result ? (result.correct ? "done" : "retry") : "work";
  const title =
    info && frame < 2
      ? info.title
      : example
        ? "Contoh lain"
        : result
          ? !result.correct
            ? result.matched
              ? "Cek angkamu"
              : "Coba lagi"
            : result.status === "alone"
              ? "Bisa sendiri!"
              : result.status === "answer"
                ? "Hasilmu tepat!"
                : "Berhasil bersama!"
          : info
            ? info.title
            : "Hitung sendiri";
  useLayoutEffect(() => {
    if (open) focusTitle(heading.current);
  }, [open, stage]);
  function submit() {
    if (!ready || result || example || frame < 2) return;
    const value = count || openAnswer(q.lessonId, withoutUnit(answer, info));
    if (value === null) {
      warn(true);
      number.current?.focus();
      return;
    }
    const matched = expression.trim()
      ? writtenEvidence(q, expression)
      : markedEvidence(scene, q.seed, strokes);
    const correct = value === q.expected;
    const status = assisted() ? "together" : matched ? "alone" : "answer";
    check({ value, matched, correct, status });
    attempt(attempts + 1);
  }
  function assisted() {
    return helped || attempts > 0;
  }
  function hint() {
    assist(true);
    showExample(true);
  }
  function fix() {
    if (!result) return;
    keep(result.matched);
    saveNumber(result.correct);
    check(undefined);
    if (!result.correct && attempts === 2) hint();
    else
      requestAnimationFrame(() => {
        if (result.correct) work.current?.focus();
        else if (!count) {
          number.current?.focus();
          number.current?.select();
        }
      });
  }
  const ink = (
    <WorkInk
      scene={scene}
      strokes={strokes}
      onDraw={result || kept || strokes.length >= 100 ? undefined : (line) => draw((s) => [...s, line])}
    />
  );
  const exampleQ = example ? practiceExample(q) : undefined;
  return (
    <div class="open-round" data-stage={stage} data-outcome={result?.correct ? result.status : undefined}>
      <h2 class="solo-heading" ref={heading} tabIndex={-1} aria-live="polite">
        <Icon
          name={
            exampleQ ? "hint" : result ? (result.correct ? "check" : "repeat") : story ? "book" : "pencil"
          }
        />
        {title}
        {info && stage === "work" && (
          <button
            type="button"
            class="quiet tale-replay"
            aria-label="Ulang cerita"
            onClick={() => {
              replay(true);
              turn(0);
            }}
          >
            <Icon name="repeat" size={22} />
          </button>
        )}
      </h2>
      {frame !== 2 ? (
        <StoryPages q={q} turn={turn} frame={frame} replaying={replaying} />
      ) : exampleQ ? (
        <div class="open-demo">
          <ExamplePaper q={exampleQ} story={story} />
          <Board q={exampleQ} />
          <button type="button" class="open-back" onClick={() => showExample(false)}>
            <Icon name="back" />
            Soalku
          </button>
        </div>
      ) : result ? (
        <div class="solo-review">
          <div class="open-paper" data-match={result.matched}>
            {story ? (
              <StoryPicture q={q} compact overlay={ink} />
            ) : (
              <PairPicture scene={scene} seed={q.seed} compact mixed overlay={ink} />
            )}
            <div class="open-trace">
              {expression || strokes.length > 0 ? (
                <span>
                  <Icon name={result.matched ? "check" : "pencil"} size={19} />
                  {expression || "Caramu"}
                </span>
              ) : null}
              <b data-correct={result.correct}>
                <Icon name={result.correct ? "check" : "repeat"} size={20} />
                {result.correct
                  ? formatted
                  : (q.lessonId === "diskon" ? "Rp" : "") + numeral(result.value) + unit}
              </b>
              {story && info && result.correct && <StoryEnding story={info} />}
            </div>
          </div>
          {result.correct ? (
            <>
              {!result.matched && (
                <p class="open-message">
                  <Icon name="eye" size={20} />
                  {expression || strokes.length ? "Bandingkan caramu" : "Lihat cara menghitung"}
                </p>
              )}
              <Board q={q} />
              <button class="open-next" type="button" onClick={() => advance(result.status)}>
                {last ? "Lihat hasil" : story ? "Cerita berikutnya" : "Soal berikutnya"}
                <Icon name="next" />
              </button>
              {!result.matched && !savedNumber && (
                <button type="button" class="quiet open-fix" onClick={fix}>
                  <Icon name="pencil" />
                  Tunjukkan caramu
                </button>
              )}
            </>
          ) : (
            <>
              <p class="open-message">
                <Icon name="eye" size={20} />
                {result.value < q.expected ? "Masih kurang" : "Terlalu banyak"}
                <b aria-hidden="true">{result.value < q.expected ? "↑" : "↓"}</b>
              </p>
              <div class="visual-review" data-retry="true">
                <MethodGroup>
                  <span data-ok="false">
                    <NumberRepair scene={scene} expected={q.expected} value={numeral(result.value)} />
                  </span>
                </MethodGroup>
              </div>
              <button class="open-fix" type="button" onClick={fix}>
                <Icon name="repeat" />
                Coba lagi
              </button>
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
            {story ? (
              <StoryPicture q={q} overlay={ink} />
            ) : (
              <PairPicture scene={scene} seed={q.seed} mixed overlay={ink} />
            )}
            {kept ? (
              <div class="open-method-kept">
                <Icon name="check" />
                Cara tepat
              </div>
            ) : (
              <InkTools strokes={strokes} draw={draw} />
            )}
          </div>
          {(!kept || expression) && (
            <label class="open-method">
              <Icon name={kept ? "check" : "keyboard"} />
              <input
                type="text"
                value={expression}
                aria-label="Cara hitungmu"
                placeholder="Atau tulis cara"
                ref={work}
                enterKeyHint="next"
                maxLength={96}
                readOnly={kept}
                spellcheck={false}
                autocorrect="off"
                autoComplete="off"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !ready) {
                    e.preventDefault();
                    number.current?.focus();
                  }
                }}
                onInput={(e) => write(e.currentTarget.value)}
              />
            </label>
          )}
          {savedNumber ? (
            <b class="pair-saved">
              <Icon name="check" />
              {formatted}
            </b>
          ) : (
            <OpenEntry
              q={q}
              answer={answer}
              writeAnswer={(v) => {
                warn(false);
                writeAnswer(v);
              }}
              count={count}
              stamp={stamp}
              unit={unit}
              invalid={invalid}
              number={number}
            />
          )}
          <div class="solo-actions">
            <button type="submit" class="open-check" disabled={!ready}>
              <Icon name="check" />
              Periksa
            </button>
            <button type="button" aria-label="Lihat contoh lain" class="quiet open-hint" onClick={hint}>
              <Icon name="hint" />
              Contoh
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
