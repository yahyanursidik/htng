import { useState, useRef, useLayoutEffect } from "preact/hooks";
import { replyToWords, type Exchange, type WordNotice } from "../../learning/question-words";
import { WordInput, WordAnswer, WordDemo } from "./QuestionWords";
import { requestedSubject } from "../../learning/missing-question";
import { dailyResult, dailyStory } from "../../learning/daily-story";
import { lastValue } from "../../learning/two-step-story";
import { freeValue } from "../../learning/free-story";
import {
  comparison,
  demoStory,
  detail,
  inspect,
  unknowns,
  type InquirySet,
  type Needed,
  type Mystery,
} from "../../learning/missing-story";
import type { DetectiveQuestion } from "../../learning/detective-story";
import { freeScene } from "./free-marks";
import type { Point, Stroke } from "./marked-work";
import { Header, Solution } from "./FreeStory";
import FreePicture from "./FreePicture";
import { OpenEntry } from "./OpenPaper";
import { numberSuffix } from "./RetryTrail";
import { MethodGroup } from "./MethodPreview";
import NumberRepair from "./NumberRepair";
import WorkInk from "./WorkInk";
import Icon from "./Icon";
import { CountKey } from "./EverydayScene";
import MissingPicture, { AskGesture, subjectAt } from "./MissingPicture";
import "../../styles/missing-story.css";

export interface InquiryResult {
  information: boolean;
  calculation: boolean;
  rephrased?: boolean;
}
interface Props {
  set: InquirySet;
  mode: "guided" | "independent" | "words";
  transcribed: boolean;
  setTranscribed: (on: boolean) => void;
  next: () => void;
  results: InquiryResult[];
  save: (rows: InquiryResult[]) => void;
  open: boolean;
  close: () => void;
  done: () => void;
  again: () => void;
  back: () => void;
}
type Message = "unclear" | "unused" | "shown" | "early" | "enough" | "outside" | Needed;

function Receipt({ q, part }: { q: DetectiveQuestion; part: Needed }) {
  const info = detail(q, part);
  return (
    <span class="ask-receipt">
      <Icon name="question" size={21} />
      <span>{info.ask}</span>
      <strong>{info.reply}</strong>
    </span>
  );
}
// Only after a solution, let the child change one fact while keeping the
// rest fixed. The alternate number is never offered as a possible answer.
function Quantity({ value }: { value: number }) {
  return Number.isInteger(value) && value >= 1 && value <= 12 ? (
    <span class="ask-counters" aria-hidden="true">
      {Array.from({ length: value }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  ) : null;
}
function Difference({ q, part }: { q: DetectiveQuestion; part: Needed }) {
  const [alternate, flip] = useState(false);
  const comparisonPanel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Keep both rows and the return button above the footer before paint.
    const sheet = comparisonPanel.current?.closest("dialog");
    if (alternate && sheet) sheet.scrollTop = sheet.scrollHeight;
  }, [alternate]);
  const info = comparison(q, part);
  const small = [
    "menghitung",
    "menjumlah",
    "mengurangi",
    "membandingkan",
    "bangun",
    "perkalian",
    "pembagian",
    "perbandingan",
    "rata-rata",
  ].includes(q.lessonId);
  function row(changed: boolean) {
    const fact = changed ? info.alternate : info.reply;
    const total = changed ? info.changed : info.result;
    const ResultTag = changed === alternate ? "strong" : "span";
    return (
      <div
        key={String(changed)}
        class={changed ? "ask-alternate" : "ask-original"}
        aria-label={changed ? "Jika datanya berbeda" : "Cerita semula"}
      >
        {alternate && <Icon name={changed ? "shuffle" : "book"} size={20} />}
        <span>
          {fact}
          {small && <Quantity value={Number(fact)} />}
        </span>
        <Icon name="next" size={22} />
        <ResultTag class="ask-total">
          {dailyResult(q, total)}
          {small && <Quantity value={total} />}
        </ResultTag>
      </div>
    );
  }
  return (
    <div ref={comparisonPanel} class="ask-difference" aria-live="polite">
      <span>{info.ask}</span>
      {row(false)}
      {alternate && row(true)}
      <button type="button" class="quiet ask-swap" aria-expanded={alternate} onClick={() => flip(!alternate)}>
        <Icon name={alternate ? "back" : "shuffle"} />
        {alternate ? "Cerita semula" : "Kalau datanya berubah?"}
      </button>
    </div>
  );
}

function Demo({ q, back, unmarked }: { q: DetectiveQuestion; back: () => void; unmarked?: boolean }) {
  const [example] = useState(() => ({ ...demoStory(q), unmarked }));
  const [opened, read] = useState(false);
  return (
    <div class="open-demo">
      {unmarked && <CountKey />}
      <MissingPicture
        story={example}
        asked={opened ? ["change"] : []}
        help={opened ? undefined : "change"}
        revealed={opened ? "change" : undefined}
      />
      {!opened ? (
        <button type="button" class="ask-demo" onClick={() => read(true)}>
          <Icon name="question" />
          Tanya
        </button>
      ) : (
        <>
          <Receipt q={example.q} part="change" />
          <Solution q={example.q} />
        </>
      )}
      <button type="button" class="quiet open-back" onClick={back}>
        <Icon name="back" />
        Soalku
      </button>
    </div>
  );
}

function Inquiry({
  story,
  open,
  close,
  advance,
  last,
  wordsOnly,
}: {
  wordsOnly: boolean;
  story: Mystery;
  open: boolean;
  close: () => void;
  advance: (result: InquiryResult) => void;
  last: boolean;
}) {
  const { q } = story;
  const [asked, record] = useState<Needed[]>([]);
  const [pin, point] = useState<Point>();
  const [pencil, sketch] = useState(false);
  const [lines, draw] = useState<Stroke[]>([]);
  const [answer, write] = useState("");
  const [count, stamp] = useState(0);
  const [invalid, warn] = useState(false);
  const [help, helped] = useState(false);
  const [dataHelp, guide] = useState(false);
  const [typing, toggle] = useState(false);
  const [words, type] = useState("");
  const [linesAsked, saveLines] = useState<Exchange[]>([]);
  const [notice, notify] = useState<WordNotice>();
  const [rewordings, revise] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const [misses, miss] = useState(0);
  const [tries, retry] = useState(0);
  const [provisional, remember] = useState<number>();
  const [mistake, repair] = useState<number>();
  const [message, tell] = useState<Message>();
  const [seen, repeatSeen] = useState<Needed>();
  const [example, show] = useState(false);
  const [done, finish] = useState(false);
  const number = useRef<HTMLInputElement>(null);
  const scene = freeScene(q);
  const left = unknowns(story, asked);
  const stage = example ? "example" : done ? "done" : mistake !== undefined ? "retry" : "work";
  const expected = lastValue(q);
  const result = {
    information: misses === 0 && !dataHelp && (!wordsOnly || !rewordings || linesAsked.length > 0),
    rephrased: wordsOnly && rewordings > 0 && linesAsked.length > 0,
    // A guess submitted before obtaining the facts cannot demonstrate a fresh calculation.
    calculation: tries === 0 && !help && provisional !== expected,
  };
  const ready = !!answer.trim() || count > 0;
  const title = example
    ? "Contoh lain"
    : done
      ? "Cerita terjawab!"
      : stage === "retry"
        ? "Cek hitunganmu"
        : wordsOnly
          ? "Kata-kataku"
          : story.unmarked
            ? "Tanya sendiri"
            : "Apa yang kurang?";
  const hint = !story.unmarked && misses >= 2 && left.length ? left[0] : undefined;
  const revisit = wordsOnly
    ? misses + rewordings >= 2 && !!notice && notice !== "enough"
    : story.unmarked &&
      misses >= 2 &&
      !pin &&
      left.length > 0 &&
      (message === "early" || message === "shown" || message === "unused");
  const reveal = message === "opening" || message === "change" ? message : undefined;
  function askInWords() {
    const response = replyToWords(story, asked, words);
    if ("notice" in response) {
      notify(response.notice);
      // Keep the child's draft editable. A phrasing the local vocabulary
      // does not recognise is not proof the child chose the wrong fact.
      if (["shown", "unused", "enough", "result", "number"].includes(response.notice)) miss(misses + 1);
      else revise(rewordings + 1);
      return;
    }
    saveLines([...linesAsked, ...response.lines]);
    record([...asked, ...response.lines.map((line) => line.part)]);
    tell(response.lines.at(-1)!.part);
    type("");
    notify(undefined);
  }
  function ask() {
    const mark = typing ? requestedSubject(q, words) : pin ? subjectAt(story, asked, pin) : undefined;
    toggle(false);
    if (!mark) {
      tell("unclear");
      return;
    }
    type("");
    const action = inspect(story, asked, mark);
    point(undefined);
    if (action === "outside") {
      tell("outside");
      return;
    }
    if (action === "reveal" && (mark === "opening" || mark === "change")) {
      record([...asked, mark]);
      tell(mark);
      return;
    }
    repeatSeen(action === "shown" && (mark === "opening" || mark === "change") ? mark : undefined);
    miss(misses + 1);
    tell(!left.length ? "enough" : action === "unused" ? "unused" : "shown");
  }
  function check() {
    if (!ready || done || example) return;
    const value = count || freeValue(q, answer);
    if (value === null) {
      warn(true);
      number.current?.focus();
      return;
    }
    // Never confirm (or refute) a lucky guess about a sealed quantity.
    if (left.length) {
      if (!wordsOnly || provisional !== expected) remember(value);
      if (wordsOnly) notify("early");
      point(undefined);
      sketch(false);
      toggle(false);
      miss(misses + 1);
      tell("early");
      return;
    }
    if (value === expected) {
      finish(true);
      return;
    }
    retry(tries + 1);
    repair(value);
  }
  function drawLine(line: Stroke) {
    if (!line.length) return;
    if (pencil) {
      if (lines.length < 100) draw([...lines, line]);
      return;
    }
    toggle(false);
    point(line.at(-1)!);
    tell(undefined);
  }
  const reply =
    message === "unclear"
      ? "Tunjukkan juga di gambar."
      : message === "early"
        ? story.unmarked
          ? "Tanya dulu, yuk!"
          : "Masih ada yang perlu ditanya."
        : message === "unused"
          ? "Yang ini bisa dilewati."
          : message === "shown"
            ? "Ini sudah terlihat."
            : message === "outside"
              ? "Geser tanda tanya ke gambar."
              : message === "enough"
                ? "Sudah cukup. Yuk, hitung!"
                : "";
  return (
    <>
      <Header open={open} close={close} stage={stage} title={title} finding />
      <div class="open-round ask-round" data-topic={q.lessonId} data-stage={stage}>
        {example ? (
          wordsOnly ? (
            <WordDemo avoid={expected} back={() => show(false)} />
          ) : (
            <Demo q={q} unmarked={story.unmarked} back={() => show(false)} />
          )
        ) : done ? (
          <div class="solo-review">
            <div class="free-right">
              <Icon name="check" />
              <strong>{dailyResult(q, expected)}</strong>
              {q.event.label}
            </div>
            {asked.length ? (
              wordsOnly ? (
                linesAsked.map((line) => <WordAnswer key={line.part} line={line} q={q} />)
              ) : (
                asked.map((part) => <Receipt key={part} part={part} q={q} />)
              )
            ) : (
              <div class="free-right">
                <Icon name="eye" />
                Data sudah cukup!
              </div>
            )}
            <Solution q={q} />
            {asked.length > 0 && <Difference q={q} part={asked[0]!} />}
            <button class="open-next" type="button" onClick={() => advance(result)}>
              {last ? "Lihat hasil" : "Cerita berikutnya"}
              <Icon name="next" />
            </button>
          </div>
        ) : mistake !== undefined ? (
          <div class="solo-review">
            <div class="free-right">
              <Icon name="check" />
              Informasinya sudah cukup
            </div>
            <MissingPicture story={story} asked={asked} />
            <div class="free-miss">
              <strong>{dailyResult(q, mistake)}</strong>
              <Icon name="repeat" />
              {mistake < expected ? "Masih kurang" : "Terlalu banyak"}
            </div>
            <div class="visual-review" data-retry="true">
              <MethodGroup>
                <span data-ok="false">
                  <NumberRepair
                    expected={expected}
                    value={String(mistake)}
                    scene={q.lessonId === "satuan" ? undefined : scene}
                  />
                </span>
              </MethodGroup>
            </div>
            <button type="button" class="open-fix" onClick={() => repair(undefined)}>
              <Icon name="repeat" />
              Coba lagi
            </button>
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
            {wordsOnly ? (
              <div class="open-picture word-picture">
                <MissingPicture story={story} asked={asked} revealed={reveal} />
                <WordInput
                  q={q}
                  lines={linesAsked}
                  draft={words}
                  notice={notice}
                  revisit={!!revisit}
                  send={askInWords}
                  write={(s) => {
                    type(s);
                    notify(undefined);
                  }}
                />
              </div>
            ) : (
              <>
                <div class="open-picture">
                  <MissingPicture
                    story={story}
                    asked={asked}
                    pin={pin}
                    help={pin || reveal ? undefined : hint}
                    revealed={reveal}
                    skip={message === "unused"}
                    overlay={
                      <WorkInk
                        scene={{
                          ...scene,
                          topic: "scratch",
                          values: [],
                          unprompted: { ...scene.unprompted, numberRow: false },
                        }}
                        label={
                          pencil
                            ? undefined
                            : "Letakkan tanda tanya pada gambar. Gunakan tombol panah dan spasi atau sentuh gambar. Lalu tekan Tanya."
                        }
                        strokes={lines}
                        onDraw={drawLine}
                      />
                    }
                  />
                  <div class="ask-tools">
                    {typing ? (
                      <div class="ask-write">
                        <button
                          type="button"
                          class="quiet"
                          aria-label="Tunjuk gambar"
                          onClick={() => toggle(false)}
                        >
                          <Icon name="touch" />
                        </button>
                        <textarea
                          ref={field}
                          rows={2}
                          maxLength={130}
                          aria-label="Pertanyaanmu"
                          placeholder="Pertanyaanmu"
                          autoComplete="off"
                          value={words}
                          onInput={(e) => type(e.currentTarget.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              e.stopPropagation();
                              if (words.trim()) ask();
                            }
                          }}
                        />
                        <button
                          type="button"
                          class="ask-send"
                          aria-label="Tanya"
                          disabled={!words.trim()}
                          onClick={ask}
                        >
                          <Icon name="question" />
                        </button>
                      </div>
                    ) : (
                      <>
                        {pencil ? (
                          <span>
                            <Icon name="pencil" />
                            Coret
                          </span>
                        ) : (
                          <AskGesture key={message} unmarked={story.unmarked} />
                        )}
                        <button
                          class="quiet ask-edit"
                          aria-label={pencil ? "Letakkan tanda tanya" : "Kertas coret"}
                          type="button"
                          onClick={() => {
                            sketch(!pencil);
                            point(undefined);
                            tell(undefined);
                          }}
                        >
                          <Icon name={pencil ? "question" : "pencil"} />
                        </button>
                        {!pencil && !pin ? (
                          <button
                            type="button"
                            class="quiet ask-type"
                            aria-label="Tulis pertanyaan"
                            onClick={() => {
                              toggle(true);
                              tell(undefined);
                              requestAnimationFrame(() => field.current?.focus());
                            }}
                          >
                            <Icon name="keyboard" />
                          </button>
                        ) : (
                          <button
                            class="quiet ask-undo"
                            type="button"
                            aria-label={pencil ? "Batalkan coretan terakhir" : "Hapus tanda tanya"}
                            disabled={pencil ? !lines.length : !pin}
                            onClick={() => (pencil ? draw(lines.slice(0, -1)) : point(undefined))}
                          >
                            <Icon name="undo" />
                          </button>
                        )}
                        {pencil ? (
                          <button
                            class="quiet ask-clear"
                            type="button"
                            onClick={() => draw([])}
                            disabled={!lines.length}
                          >
                            <Icon name="erase" />
                            Hapus
                          </button>
                        ) : (
                          <button type="button" class="ask-send" onClick={ask} disabled={!pin}>
                            <Icon name="question" />
                            Tanya
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div class="ask-message" role="status" data-message={message}>
                  {reveal ? (
                    <Receipt q={q} part={reveal} />
                  ) : reply ? (
                    <div class="free-miss" data-revisit={!!revisit}>
                      <Icon
                        name={
                          message === "enough"
                            ? "calculator"
                            : message === "early"
                              ? story.unmarked
                                ? "touch"
                                : "question"
                              : "eye"
                        }
                      />
                      {reply}
                      {story.unmarked && message === "shown" && seen && (
                        <strong>{detail(q, seen).reply}</strong>
                      )}
                      {revisit && <Icon name="hint" size={20} />}
                    </div>
                  ) : null}
                </div>
              </>
            )}
            <OpenEntry
              q={q}
              unit={dailyStory(q).unit || numberSuffix(scene)}
              answer={answer}
              writeAnswer={(v) => {
                warn(false);
                write(v);
              }}
              count={count}
              stamp={stamp}
              number={number}
              invalid={invalid}
            />
            <div class="solo-actions">
              <button class="open-check" disabled={!ready} type="submit">
                <Icon name="check" />
                Periksa
              </button>
              <button
                type="button"
                class="quiet open-hint"
                data-revisit={!!revisit}
                onClick={() => {
                  if (left.length || !story.missing.length) guide(true);
                  helped(true);
                  show(true);
                }}
              >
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
function RecordIcon({ ok, name }: { ok: boolean; name: string }) {
  return (
    <span data-ok={ok} role="img" aria-label={name + (ok ? " mandiri" : " dengan bantuan")}>
      <Icon name={ok ? "check" : "hint"} />
    </span>
  );
}
export default function MissingStory({
  set,
  open,
  close,
  done,
  again,
  back,
  mode,
  transcribed,
  setTranscribed,
  next,
  results,
  save,
}: Props) {
  const wordsOnly = mode === "words";
  const independent = mode === "independent";
  const story = set.stories[results.length];
  const last = results.length + 1 === set.stories.length;
  const alone = results.length === set.stories.length && results.every((v) => v.calculation && v.information);
  return (
    <div
      class="solo-page open-page free-page ask-page"
      data-format={wordsOnly ? "word-inquiry" : independent ? "independent-inquiry" : "inquiry"}
    >
      {story ? (
        <Inquiry
          wordsOnly={wordsOnly}
          key={results.length}
          story={story}
          open={open}
          close={close}
          last={last}
          advance={(r) => {
            save([...results, r]);
            if (last) done();
          }}
        />
      ) : (
        <>
          <Header
            stage="summary"
            title={
              alone
                ? wordsOnly
                  ? "Pertanyaanku tepat!"
                  : independent
                    ? "Aku bisa bertanya!"
                    : "Pandai bertanya!"
                : "Cerita selesai!"
            }
            open={open}
            close={close}
          />
          <div class="open-summary" data-outcome={alone ? "alone" : "complete"}>
            <div class="ask-labels">
              <span>Cerita</span>
              <span>
                <Icon name="question" />
                {wordsOnly ? "Tanya" : "Data"}
              </span>
              <span>
                <Icon name="calculator" />
                Hitung
              </span>
            </div>
            {set.stories.map(({ q }, i) => {
              const r = results[i]!;
              return (
                <div
                  class="open-record"
                  key={i}
                  data-status={r.information && r.calculation ? "alone" : "together"}
                >
                  <FreePicture q={q} compact />
                  {wordsOnly && r.information && r.rephrased ? (
                    <span
                      class="word-rephrased"
                      role="img"
                      aria-label="Pertanyaan dipahami setelah ditulis ulang"
                    >
                      <Icon name="repeat" />
                    </span>
                  ) : (
                    <RecordIcon name={wordsOnly ? "Pertanyaan" : "Data"} ok={r.information} />
                  )}
                  <RecordIcon name="Hitungan" ok={r.calculation} />
                </div>
              );
            })}
            <div class="open-key">
              <span>
                <Icon name="check" />
                Tepat sejak awal
              </span>
              {wordsOnly && results.some((r) => r.rephrased && r.information) && (
                <span>
                  <Icon name="repeat" />
                  Ditulis ulang
                </span>
              )}
              {wordsOnly && transcribed && (
                <span>
                  <Icon name="family" />
                  Diketik pendamping
                </span>
              )}
              {!alone && (
                <span>
                  <Icon name="hint" />
                  Dengan bantuan atau perbaikan
                </span>
              )}
            </div>
          </div>
          {alone && mode === "guided" && <CountKey />}
          <div class="solo-finish">
            {alone && independent && (
              <>
                <label class="word-helper">
                  <input
                    type="checkbox"
                    checked={transcribed}
                    onChange={(e) => setTranscribed(e.currentTarget.checked)}
                  />
                  <Icon name="family" size={21} />
                  Diketik pendamping
                </label>
                <button class="ask-start words-start" type="button" onClick={next}>
                  <Icon name="keyboard" />
                  Kata-kataku
                  <Icon name="next" />
                </button>
              </>
            )}
            {alone && mode === "guided" && (
              <button class="ask-start independent-start" type="button" onClick={next}>
                <Icon name="touch" />
                Tanya sendiri
                <Icon name="next" />
              </button>
            )}
            <button
              type="button"
              class={alone && !wordsOnly ? "quiet open-again" : "open-again"}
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
              {wordsOnly ? "Hasil Tanya sendiri" : independent ? "Hasil Apa yang kurang?" : "Hasil detektif"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
