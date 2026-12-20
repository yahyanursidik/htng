import SoloPractice from "../guide/SoloPractice";
import {useRetryTrail} from "../guide/RetryTrail";
import {RetryButton} from "../guide/Repair";
import { exampleStory } from "../../learning/visual-examples/story";
import { returnToChoice, VisualReview, QuestionSign, PictureHint, revealNext } from "../guide/VisualCoach";
import StoryPlayer from "./StoryPlayer";
import { stopReading } from "../../lib/read-aloud";
import GuideButton from "../guide/GuideButton";
import Icon from "../guide/Icon";
import { guide } from "../../lib/guide";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { evaluateQuestion, parseAnswer } from "../../learning/curriculum/engine";
import {
  allocate,
  exercise,
  getExample,
  workedExample,
  type ExampleAttempt,
  type Panel,
} from "../../learning/visual-examples/engine";
import ExamplePicture from "./ExamplePicture";
import Listen from "../guide/Listen";
import {lessonScene} from "../guide/reason-scene";
import ReasonList, { DigitChoices } from "../guide/ReasonList";
import "../../styles/visual-examples.css";

export default function VisualExample({ exampleId }: { exampleId: string }) {
  const entry = getExample(exampleId);
  const [ready, setReady] = useState(false),
    [mode, setMode] = useState<"worked" | "practice">("worked"),
    [round, setRound] = useState(0);
  const [answer, setAnswer] = useState(""),
    [reason, setReason] = useState(-1),
    [hint, setHint] = useState(0),
    [marked, setMarked] = useState<string[]>([]),
    [dealt, setDealt] = useState(0),
    [picture, setPicture] = useState(true);
  const [attempts, setAttempts] = useState<ExampleAttempt[]>([]),
    [feedback, setFeedback] = useState(""),
    [error, setError] = useState("");
  const [answerInvalid, setAnswerInvalid] = useState(false),
    [reasonInvalid, setReasonInvalid] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null),
    firstReason = useRef<HTMLInputElement>(null);
  const v = useMemo(
    () => (mode === "worked" ? workedExample(entry) : exercise(entry, round)),
    [exampleId, mode, round],
  );
  const [showSteps, reveal] = useState(false),
    [replay, play] = useState(0);
  const walk = useMemo(() => exampleStory(entry, v), [v]);
  const q = v.question,
    scene=lessonScene(q,entry.theme),
    total = q.model.values[0] ?? 0;
  useEffect(() => setReady(true), []);
  useLayoutEffect(() => {
    if (ready) heading.current?.focus();
  }, [mode, round]);
  const correction=useRetryTrail(answer,reason,q,scene);
  const reset = () => {
    correction.clear();
    stopReading();
    reveal(false);
    play(0);
    setAnswer("");
    setReason(-1);
    setHint(0);
    setMarked([]);
    setDealt(0);
    setPicture(true);
    setAttempts([]);
    setFeedback("");
    setError("");
    setAnswerInvalid(false);
    setReasonInvalid(false);
  };
  const changeMode = (next: "worked" | "practice") => {
    if (next !== mode) {
      reset();
      setMode(next);
    }
  };
  const clearFeedback = () => {
    setFeedback("");
    setError("");
    setAnswerInvalid(false);
    setReasonInvalid(false);
  };
  const isPractice = mode === "practice";
  const response = useRef<HTMLFormElement>(null);
  const latest = feedback ? attempts.at(-1) : undefined;
  const solved = !!latest?.answerCorrect && latest.reasonCorrect;
  useEffect(() => {
    if (feedback) revealNext(response.current?.parentElement ?? null, ".review-block");
  }, [feedback]);
  useEffect(() => {
    if (hint) revealNext(response.current?.parentElement ?? null, ".example-hint");
  }, [hint]);
  const canHide = !["menghitung", "pecahan", "pecahan-senilai", "desimal"].includes(entry.concept);
  const groups = v.divisionGroups;
  const allocation = groups ? allocate(total, groups, dealt) : [];
  const panels: Panel[] =
    isPractice && groups
      ? [
          { label: "Belum dibagikan", count: total - dealt },
          ...allocation.map((n, i) => ({ label: `Kelompok ${i + 1}`, count: n })),
        ]
      : v.panels;
  const instruction =
    entry.concept === "rata-rata" ? "Ratakan tiga kelompok. Berapa isi masing-masing?" : q.prompt;
  function mark(id: string) {
    const remove = marked.includes(id);
    const next = remove ? marked.filter((m) => m !== id) : [...marked, id];
    setMarked(next);
    if (entry.concept === "perbandingan" && id.startsWith("2-")) {
      const selected = next.filter((key) => key.startsWith("2-")).length;
      guide(selected + " kelompok, masing-masing " + panels[1]!.count + ".");
    } else guide((remove ? "Sekarang " : "") + next.length + ".");
  }
  function distribute(n: number) {
    setDealt(n);
    setMarked([]);
    guide(n === total ? "Semua kebagian. Bandingkan isinya." : total - n + " belum dibagikan.");
  }
  function check(event: Event) {
    event.preventDefault();
    const invalidAnswer = parseAnswer(answer) === null,
      invalidReason = reason < 0;
    setAnswerInvalid(invalidAnswer);
    setReasonInvalid(invalidReason);
    if (invalidAnswer || invalidReason) {
      guide(invalidAnswer ? "Ketuk angka dulu." : "Dengar dan pilih satu cara.");
      setError(invalidAnswer ? "Tulis jawaban berupa bilangan." : "Pilih alasan yang menjelaskan caramu.");
      if (invalidAnswer) {
        // Keep the touch choices visible. Focusing a text field opens the on-screen keyboard.
        if (window.matchMedia?.("(pointer: coarse)").matches) {
          revealNext(response.current, ".digit-choices,.number-options");
        } else response.current?.querySelector<HTMLInputElement>("#example-answer")?.focus();
      } else firstReason.current?.focus();
      return;
    }
    setError("");
    const result = evaluateQuestion(q, answer, reason, hint, attempts.length + 1);
    correction.record(result);
    // Worked examples are always available: do not claim this proves independent mastery.
    setAttempts([
      ...attempts,
      {
        exampleId,
        seed: q.seed,
        round,
        ordinal: attempts.length + 1,
        answer,
        reason,
        answerCorrect: result.answerCorrect,
        reasonCorrect: result.reasonCorrect,
        hintLevel: hint,
        workedViewed: true,
        pictureVisible: picture,
        marked: marked.length,
        dealt: groups ? dealt : null,
      },
    ]);
    const message =
      `${result.answerCorrect ? "Jawaban bilangan tepat." : "Jawaban bilangan belum tepat."} ${result.reasonCorrect ? "Alasan tepat." : "Periksa kembali alasan."}` +
      (result.answerCorrect && result.reasonCorrect
        ? " " + q.explanation
        : result.answerCorrect
          ? " Bandingkan gambar dan pilih lagi."
          : result.reasonCorrect
            ? " Coba hitung lagi dengan gambar."
            : " Lihat gambar atau buka petunjuk.");
    setFeedback(message);
    if (!result.answerCorrect) setPicture(true);
    guide(
      result.answerCorrect
        ? result.reasonCorrect
          ? "Tepat. " + walk.equation + "."
          : "Angkanya tepat. Pilih cara lain."
        : walk.cue,
    );
  }
  return (
    <div class="visual-example">
      <div class="example-modes" role="group" aria-label="Pilih kegiatan">
        <button type="button" disabled={!ready} aria-pressed={!isPractice} onClick={() => changeMode("worked")}>
          <Icon name="picture" />
          Penjelasan
        </button>
        <button
          type="button"
          disabled={!ready}
          aria-pressed={isPractice}
          onClick={() => changeMode("practice")}
        >
          <Icon name="touch" />
          Latihan
        </button>
        <GuideButton scene={mode + round} text={instruction} ready={ready} replay={false} />
      </div>
      {!ready && <p role="status">Menyiapkan latihan…</p>}
      <section aria-labelledby="example-task">
        <h2 class={isPractice ? "" : "sr-only"} id="example-task" ref={heading} tabIndex={-1}>
          {isPractice ? "Coba dengan bilangan berbeda" : "Lihat hubungan, lalu cara menghitung"}
        </h2>
        <div class="question-voice">
          <p class="example-prompt">{q.prompt}</p>
          <Listen guidedOnly compact text={q.prompt} label="Dengar soal" />
        </div>
        <div class="example-desk">
          <div class="example-stage">
            {!isPractice && (
              <section class="example-concrete">
                <h3>1. Benda nyata</h3>
                <p>{v.concrete}</p>
              </section>
            )}
            <h3 class="example-model-title">{isPractice ? "Model untuk dicoba" : "2. Amati gambar"}</h3>
            {isPractice && canHide && (
              <button
                type="button"
                class="quiet"
                onClick={() => {
                  stopReading();
                  play(0);
                  setPicture(!picture);
                }}
                aria-expanded={picture}
              >
                <Icon name="eye" />
                {picture ? "Sembunyikan gambar" : "Tampilkan gambar"}
              </button>
            )}
            {picture && <QuestionSign question={q} />}
            {picture && (
              <StoryPlayer
                key={mode + round + "-" + replay}
                story={walk}
                startTogether={replay > 0}
                onFinish={(done) => {
                  if (!isPractice) reveal(done);
                }}
                handoff={
                  isPractice
                    ? {
                        label: "Pilih angka",
                        go: () =>
                          document
                            .querySelector(".example-answer .number-options,.example-answer .digit-choices")
                            ?.scrollIntoView?.({ block: "center" }),
                      }
                    : { label: "Coba sendiri", go: () => changeMode("practice") }
                }
                draw={({ step }) => (
                  <>
                    {isPractice && groups && !step && (
                      <div class="example-distribution">
                        <p role="status">
                          {total - dealt} belum dibagikan. Isi kelompok: {allocation.join(", ")}.
                        </p>
                        <button
                          type="button"
                          disabled={!ready || dealt === total}
                          onClick={() => distribute(dealt + 1)}
                        >
                          <Icon name="next" />
                          Bagikan satu
                        </button>
                        <button
                          type="button"
                          disabled={!ready || dealt === 0}
                          onClick={() => distribute(dealt - 1)}
                        >
                          <Icon name="back" />
                          Kembalikan satu
                        </button>
                      </div>
                    )}
                    <ExamplePicture
                      preview={walk.frames[step - 1]?.picture}
                      concept={entry.concept}
                      practice={isPractice}
                      theme={entry.theme}
                      panels={panels}
                      bridge={v.bridge}
                      marked={marked}
                      onMark={ready ? mark : undefined}
                    />
                  </>
                )}
              />
            )}
          </div>
          <div class="example-next">
            {!isPractice ? (
              <>
                <section class="example-solution">
                  <h3>3. Simbol dan langkah</h3>
                  <details
                    open={!ready || showSteps}
                    onToggle={(e) => {
                      if (ready) reveal(e.currentTarget.open);
                    }}
                  >
                    <summary>
                      <Icon name="book" />
                      Lihat caranya
                    </summary>
                    <Listen
                      guidedOnly
                      text={v.steps.join(". ") + ". " + q.reasons[q.correctReason]}
                      label="Dengar langkah"
                    />
                    <ol>
                      {v.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    <p>
                      <strong>Mengapa?</strong> {q.reasons[q.correctReason]}
                    </p>
                  </details>
                  {showSteps&&<SoloPractice key={q.seed} source={{...q,theme:entry.theme}}/>}
                </section>
                <details>
                  <summary>
                    <Icon name="play" />
                    Coba di luar layar
                  </summary>
                  <p>{v.transfer}</p>
                </details>
                <button type="button" class="button" disabled={!ready} onClick={() => changeMode("practice")}>
                  Coba latihan <Icon name="next" />
                </button>
              </>
            ) : (
              <>
                <form
                  ref={response}
                  data-turn={feedback ? undefined : !answer || answerInvalid ? 1 : reason < 0 ? 2 : 3}
                  onSubmit={check}
                  class="example-answer"
                  noValidate
                >
                  <label for="example-answer">Jawaban bilangan</label>
                  <p id="example-answer-help">
                    {entry.grade === 1
                      ? "Ketuk angka atau ketik sendiri."
                      : entry.concept === "desimal"
                        ? "Pakai koma atau titik untuk desimal."
                        : "Tulis angkanya saja."}
                  </p>
                  <input
                    id="example-answer"
                    type="text"
                    inputMode={entry.concept === "desimal" ? "decimal" : "numeric"}
                    autoComplete="off"
                    maxLength={20}
                    value={answer}
                    aria-invalid={answerInvalid}
                    aria-describedby={`example-answer-help${answerInvalid ? " example-error" : ""}`}
                    onInput={(e) => {
                      setAnswer(e.currentTarget.value);
                      clearFeedback();
                    }}
                    disabled={!ready}
                  />
                  <DigitChoices retry={correction.mark}
                    task={
                      entry.grade === 1 ? undefined : { id: entry.concept, expected: q.expected, seed: q.seed }
                    }
                    answer={answer}
                    disabled={!ready}
                    onChoose={(value, tapped) => {
                      setAnswer(value);
                      if (tapped) revealNext(response.current, reason < 0 ? "fieldset" : "button[type=submit]");
                      clearFeedback();
                    }}
                  />
                  <fieldset
                    disabled={!ready}
                    aria-describedby={reasonInvalid ? "example-error" : undefined}
                    aria-invalid={reasonInvalid}
                  >
                    <legend>
                      <span class="visual-stage">
                        <Icon name="touch" size={21} />
                        Mengapa cara itu tepat?
                      </span>
                    </legend>
                    <ReasonList retry={correction.mark} scene={scene}
                      first={firstReason}
                      name="example-reason"
                      choices={q.reasons}
                      selected={reason}
                      onChoose={(i) => {
                        setReason(i);
                        if (answer) revealNext(response.current, "button[type=submit]");
                        clearFeedback();
                      }}
                    />
                  </fieldset>
                  <p id="example-error" role="alert">
                    {error}
                  </p>
                  <button type="submit" class="button" disabled={!ready}>
                    <Icon name="check" />
                    Periksa jawaban
                  </button>
                </form>
                <div class="review-block">
                  {latest && <VisualReview task={q} scene={scene} value={answer} method={q.reasons[reason]!} result={latest} />}
                  <p
                    class="example-feedback"
                    role="status"
                    data-testid="example-feedback"
                    data-solved={attempts.at(-1)?.answerCorrect && attempts.at(-1)?.reasonCorrect}
                  >
                    {feedback}
                  </p>
                  {latest && !solved && (
                    <RetryButton level={correction.helpLevel(latest)} reason={latest.answerCorrect} onRetry={() => {
                      stopReading();
                      correction.remember(latest);
                      if (!latest.reasonCorrect) setReason(-1);
                      if (!latest.answerCorrect) setAnswer("");
                      clearFeedback();
                      returnToChoice(response.current,latest.answerCorrect);
                    }}/>
                  )}
                  {solved&&<SoloPractice key={q.seed} source={{...q,theme:entry.theme}}/>}
                  <div class="example-actions">
                    {!solved && <button
                      type="button"
                      class="quiet"
                      disabled={!ready || hint === 3}
                      onClick={() => {
                        guide(q.hints[hint]!);
                        setHint(hint + 1);
                      }}
                    >
                      <Icon name="hint" />
                      Petunjuk{hint > 0 ? ` ${hint}/3` : ""}
                    </button>}
                    <button
                      type="button"
                      class={solved ? "" : "quiet"}
                      data-ready={solved}
                      disabled={!ready || round === 9999}
                      onClick={() => {
                        reset();
                        setRound(round + 1);
                      }}
                    >
                      <Icon name="next" />
                      Latihan lain
                    </button>
                  </div>
                </div>
                {feedback && !attempts.at(-1)?.answerCorrect && (
                  <button class="quiet"
                    type="button"
                    onClick={() => {
                      setPicture(true);
                      play((n) => n + 1);
                      setFeedback("");
                      requestAnimationFrame(() =>
                        document
                          .querySelector(".example-stage .story-player")
                          ?.scrollIntoView?.({ block: "center" }),
                      );
                    }}
                  >
                    <Icon name="watch" />
                    Hitung bersama
                  </button>
                )}
                {feedback && <Listen guidedOnly text={feedback} label="Dengar hasil" />}
                {!solved && hint > 0 && (
                  <aside class="example-hint" aria-label="Petunjuk" aria-live="polite">
                    <PictureHint scene={scene}
                      open={() => {
                        if (hint === 1) {
                          setPicture(true);
                          requestAnimationFrame(() =>
                            document
                              .querySelector(".example-stage .story-player")
                              ?.scrollIntoView?.({ block: "center" }),
                          );
                        } else
                          revealNext(
                            response.current,
                            hint === 2 ? "fieldset" : ".digit-choices,.number-options",
                          );
                      }}
                      level={hint}
                      method={q.reasons[q.correctReason]!}
                      value={q.expected}
                    />
                    <ol>
                      {q.hints.slice(0, hint).map((text, i) => (
                        <li key={i}>{text}</li>
                      ))}
                    </ol>
                    <Listen guidedOnly text={q.hints[hint - 1]!} label="Dengar petunjuk" />
                  </aside>
                )}
                {attempts.length > 0 && (
                  <details>
                    <summary>
                      <Icon name="notes" />
                      Catatan percobaan di halaman ini ({attempts.length})
                    </summary>
                    <ul>
                      {attempts.map((a) => (
                        <li key={a.ordinal}>
                          Percobaan {a.ordinal}: jawaban {a.answerCorrect ? "tepat" : "belum tepat"}, alasan{" "}
                          {a.reasonCorrect ? "tepat" : "belum tepat"}; petunjuk {a.hintLevel}/3; gambar{" "}
                          {a.pictureVisible ? "terlihat" : "disembunyikan"}; {a.marked} tanda hitung
                          {a.dealt !== null ? `; ${a.dealt} benda dibagikan` : ""}.
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                <p class="example-local-note">
                  Percobaan hanya ada selama latihan ini terbuka, tidak disimpan ke Catatan keluarga dan tidak
                  dihitung sebagai penguasaan materi.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
      <nav class="example-links" aria-label="Lanjut memahami konsep">
        <a href={`/belajar/${entry.concept}`}>
          <Icon name="book" />
          Buka materi konsep →
        </a>
        <a href="/contoh">
          <Icon name="picture" />
          Pilih contoh lain →
        </a>
      </nav>
    </div>
  );
}
