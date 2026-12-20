import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Question } from "../../learning/curriculum/engine";
import { numeral } from "../../learning/curriculum/story";
import { dailyStory, dailyResult } from "../../learning/daily-story";
import { compareSteps, lastValue, otherStory, readStep, secondEvent } from "../../learning/two-step-story";
import { dotTopics } from "../../learning/open-practice";
import { numberSuffix } from "./RetryTrail";
import { lessonScene } from "./reason-scene";
import type { Stroke } from "./marked-work";
import WorkInk from "./WorkInk";
import Icon from "./Icon";
import { Board, focusTitle, InkTools, OpenEntry } from "./OpenPaper";
import NumberRepair from "./NumberRepair";
import { MethodGroup } from "./MethodPreview";
import { StoryPicture } from "./StoryPicture";
import SecondPicture from "./SecondPicture";
import "../../styles/two-step-story.css";

type Frame = 0 | 1 | 2;
type Step = 0 | 1;
type Draft = { answer: string; count: number; strokes: Stroke[] };
type Review = ReturnType<typeof compareSteps> & { first: number; last: number };
interface Props {
  q: Question;
  open: boolean;
  last: boolean;
  advance: (status: "alone" | "together") => void;
}

function Pages({
  q,
  frame,
  turn,
  replaying,
}: {
  q: Question;
  frame: Frame;
  turn: (page: Frame | null) => void;
  replaying: boolean;
}) {
  return (
    <div class="tale-pages" data-scene={frame}>
      {frame === 2 ? <SecondPicture q={q} preview /> : <StoryPicture key={frame} q={q} frame={frame} />}
      <div
        class="tale-steps"
        role="img"
        aria-label={["Awal cerita", "Kejadian pertama", "Kejadian kedua"][frame]}
      >
        <Icon name="picture" />
        <span data-on={frame === 0} />
        <i />
        <span data-on={frame === 1} />
        <i />
        <span data-on={frame === 2} />
        <i />
        <Icon name="question" />
      </div>
      <div class="tale-turn">
        {(frame > 0 || replaying) && (
          <button
            type="button"
            aria-label={frame ? "Gambar sebelumnya" : "Kembali ke soal"}
            class="quiet tale-prev"
            onClick={() => turn(frame === 2 ? 1 : frame === 1 ? 0 : null)}
          >
            <Icon name="back" />
          </button>
        )}
        <button
          type="button"
          class="tale-forward"
          onClick={() => turn(frame === 0 ? 1 : frame === 1 ? 2 : null)}
        >
          {frame !== 2 ? "Lanjut" : replaying ? "Soalku" : "Jawab"}
          <Icon name={frame !== 2 ? "next" : "pencil"} />
        </button>
      </div>
    </div>
  );
}

// Show work only in an example or after the pair has been submitted.
export function LinkMath({ q, first, last }: { q: Question; first: number; last: number }) {
  const { kind, amount } = secondEvent(q);
  const sign = { in: "+", out: "−", copies: "×", split: "÷" }[kind];
  const grouped = kind === "copies" || kind === "split";
  const small =
    dotTopics.has(q.lessonId) &&
    !grouped &&
    Math.max(first, last) <= 20 &&
    Math.min(first, last) >= 0 &&
    Number.isInteger(first) &&
    Number.isInteger(last);
  return (
    <div class="link-math">
      {small && (
        <div class="link-beads" aria-hidden="true">
          {Array.from({ length: Math.max(first, last) }, (_, i) => (
            <i
              key={i}
              data-action={i >= last ? "leave" : i >= first ? "come" : "stay"}
              style={{ animationDelay: i * 0.06 + "s" }}
            />
          ))}
        </div>
      )}
      <div class="link-expression">
        <span>{dailyResult(q, first)}</span> {sign} <span>{grouped ? amount : dailyResult(q, amount)}</span> ={" "}
        <strong>{dailyResult(q, last)}</strong>
      </div>
    </div>
  );
}

function Explained({ q, example = false }: { q: Question; example?: boolean }) {
  const [next, go] = useState(false);
  const title = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (example) {
      const sheet = title.current?.closest("dialog");
      if (sheet) sheet.scrollTop = 0;
      title.current?.focus({ preventScroll: true });
    }
  }, [next, example]);
  return (
    <div class="link-explained" tabIndex={example ? -1 : undefined} ref={title}>
      {(!example || !next) && (
        <>
          <div class="link-part">
            <b>1</b>
            {dailyStory(q).label}
          </div>
          {example && <StoryPicture q={q} />}
          <Board q={q} />
        </>
      )}
      {(!example || next) && (
        <>
          <div class="link-part">
            <b>2</b>
            {example ? secondEvent(q).label : secondEvent(q).caption}
          </div>
          <SecondPicture q={q} first={q.expected} explained={!example} />
          <LinkMath q={q} first={q.expected} last={lastValue(q)} />
        </>
      )}
      {example && (
        <button class="quiet link-example-turn" type="button" onClick={() => go(!next)}>
          {next ? (
            <>
              <Icon name="back" />
              Langkah 1
            </>
          ) : (
            <>
              Langkah 2<Icon name="next" />
            </>
          )}
        </button>
      )}
    </div>
  );
}

function Feedback({ q, result }: { q: Question; result: Review }) {
  const { start, end, first, last, carried } = result;
  const value = start ? last : first;
  const expected = start ? lastValue(q) : q.expected;
  const scene = { ...lessonScene(q), object: undefined };
  const secondScene =
    q.lessonId === "satuan"
      ? undefined
      : q.lessonId === "bilangan-negatif"
        ? { ...scene, values: [first, expected] }
        : scene;
  return (
    <>
      <div class="link-trace" data-carried={carried}>
        {[first, last].map((n, i) => {
          const ok = i === 0 ? start : end;
          return (
            <div key={i} data-right={ok} data-pending={i === 1 && carried}>
              <b>{i + 1}</b>
              <span>{dailyResult(q, n)}</span>
              <span
                role="img"
                aria-label={ok ? "Tepat" : i === 1 && carried ? "Mengikuti angka pertama" : "Cek lagi"}
              >
                <Icon name={ok ? "check" : i === 1 && carried ? "next" : "repeat"} size={22} />
              </span>
            </div>
          );
        })}
      </div>
      {carried && (
        <div class="link-carried">
          <p>Ikuti angka pertama.</p>
          <LinkMath q={q} first={first} last={last} />
        </div>
      )}
      {start ? <SecondPicture q={q} first={first} /> : <StoryPicture q={q} />}
      <p class="open-message">
        <Icon name="eye" size={20} />
        {value < expected ? "Masih kurang" : "Terlalu banyak"}
        <b aria-hidden="true">{value < expected ? "↑" : "↓"}</b>
      </p>
      <div class="visual-review" data-retry="true">
        <MethodGroup>
          <span data-ok="false">
            <NumberRepair scene={start ? secondScene : scene} expected={expected} value={numeral(value)} />
          </span>
        </MethodGroup>
      </div>
    </>
  );
}

function blank(): Draft {
  return { answer: "", count: 0, strokes: [] };
}
export default function TwoStepStory({ q, open, last, advance }: Props) {
  const [frame, turn] = useState<Frame | null>(0);
  const [step, go] = useState<Step>(0);
  const [drafts, setDrafts] = useState<[Draft, Draft]>(() => [blank(), blank()]);
  const [replaying, replay] = useState(false);
  const [invalid, warn] = useState(false);
  const [result, review] = useState<Review>();
  const [saved, keep] = useState<Step>();
  const [attempts, attempt] = useState(0);
  const [example, show] = useState<Question>();
  const [assisted, help] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const number = useRef<HTMLInputElement>(null);
  const active = drafts[step];
  const ready = active.count > 0 || !!active.answer.trim();
  const info = dailyStory(q);
  const scene = { ...lessonScene(q), object: undefined, story: true };
  const correct = result?.start && result.end;
  const checking = step === 1 || saved === 1;
  const stage =
    frame !== null
      ? "page-" + frame
      : example
        ? "example"
        : result
          ? correct
            ? "done"
            : "retry"
          : step === 0
            ? "first"
            : "last";
  const title = example
    ? "Contoh lain"
    : result
      ? correct
        ? assisted
          ? "Berhasil!"
          : "Bisa sendiri!"
        : result.start
          ? "Cek langkah 2"
          : "Cek langkah 1"
      : info.title;
  const getValue = (i: Step) => drafts[i].count || readStep(q, drafts[i].answer);

  useLayoutEffect(() => {
    if (open) focusTitle(heading.current);
  }, [open, stage]);
  function edit(change: Partial<Draft>) {
    warn(false);
    setDrafts((prev) => {
      const next = { ...prev[step], ...change };
      return step === 0 ? [next, prev[1]] : [prev[0], next];
    });
  }
  function check() {
    if (!ready || result || example || frame !== null) return;
    if (getValue(step) === null) {
      warn(true);
      number.current?.focus();
      return;
    }
    // A transition is deliberately neutral. No answer key or correctness
    // signal is available on the way to the second question.
    if (!checking) {
      go(1);
      return;
    }
    const first = getValue(0),
      last = getValue(1);
    if (first === null || last === null) return;
    const verdict = compareSteps(q, first, last);
    if (!verdict.start || !verdict.end) help(true);
    review({ ...verdict, first, last });
    attempt(attempts + 1);
  }
  function hint() {
    help(true);
    show(otherStory(q));
  }
  function retry() {
    if (!result) return;
    keep(result.start ? 0 : result.end ? 1 : undefined);
    go(result.start ? 1 : 0);
    review(undefined);
    warn(false);
    if (attempts === 2) hint();
  }
  const ink = (
    <WorkInk
      key={step}
      scene={step === 0 ? scene : { topic: "", values: [] }}
      strokes={active.strokes}
      onDraw={
        active.strokes.length < 100 ? (stroke) => edit({ strokes: [...active.strokes, stroke] }) : undefined
      }
    />
  );
  const writing = frame === null && !result && !example;
  return (
    <div
      class="open-round link-round"
      data-topic={q.lessonId}
      data-stage={stage}
      data-outcome={correct ? (assisted ? "together" : "alone") : undefined}
    >
      <h2 class="solo-heading" ref={heading} tabIndex={-1} aria-live="polite">
        <Icon
          name={example ? "hint" : result ? (correct ? "check" : "repeat") : writing ? "pencil" : "pair"}
        />
        {title}
        {writing && (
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
      {frame !== null ? (
        <Pages q={q} turn={turn} frame={frame} replaying={replaying} />
      ) : example ? (
        <div class="open-demo">
          <Explained q={example} example />
          <button class="open-back" type="button" onClick={() => show(undefined)}>
            <Icon name="back" />
            Soalku
          </button>
        </div>
      ) : result ? (
        <div class="solo-review">
          {correct ? (
            <>
              <Explained q={q} />
              <button
                type="button"
                class="open-next"
                onClick={() => advance(assisted ? "together" : "alone")}
              >
                {last ? "Lihat hasil" : "Cerita berikutnya"}
                <Icon name="next" />
              </button>
            </>
          ) : (
            <>
              <Feedback q={q} result={result} />
              <button type="button" class="open-fix" onClick={retry}>
                <Icon name="repeat" />
                {attempts === 2 ? "Lihat contoh lain" : "Coba lagi"}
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
            check();
          }}
        >
          <div class="link-track" aria-label={"Langkah " + (step + 1) + " dari 2"}>
            {step === 1 && saved !== 0 ? (
              <button
                class="quiet"
                type="button"
                aria-label="Ubah langkah 1"
                onClick={() => {
                  warn(false);
                  go(0);
                }}
              >
                <Icon name="back" size={21} />1
              </button>
            ) : (
              <span data-on={step === 0} data-saved={saved === 0}>
                {saved === 0 && <Icon name="check" size={20} />}1
              </span>
            )}
            <Icon name="next" size={23} />
            <span data-on={step === 1} data-saved={saved === 1}>
              {saved === 1 && <Icon name="check" size={20} />}2
            </span>
          </div>
          <div class="open-picture">
            {step === 0 ? (
              <StoryPicture q={q} overlay={ink} />
            ) : (
              <SecondPicture q={q} first={getValue(0)!} overlay={ink} />
            )}
            <InkTools strokes={active.strokes} draw={(strokes) => edit({ strokes })} />
          </div>
          <OpenEntry
            key={step}
            q={q}
            label={"Jawaban langkah " + (step + 1)}
            unit={info.unit || numberSuffix(scene)}
            answer={active.answer}
            writeAnswer={(answer) => edit({ answer })}
            count={active.count}
            stamp={(count) => edit({ count })}
            number={number}
            invalid={invalid}
          />
          <div class="solo-actions">
            <button type="submit" class="open-check" disabled={!ready}>
              {checking ? (
                <>
                  <Icon name="check" />
                  Periksa
                </>
              ) : (
                <>
                  Lanjut
                  <Icon name="next" />
                </>
              )}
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
