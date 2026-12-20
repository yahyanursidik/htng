import { useState } from "preact/hooks";
import type { DetectiveQuestion } from "../../learning/detective-story";
import { detail } from "../../learning/missing-story";
import { maxQuestionLength, type Exchange, type WordNotice } from "../../learning/question-words";
import Icon, { type SymbolName } from "./Icon";
import { badge } from "./DetectivePicture";
import { face } from "./PairPicture";
import { batch, white } from "./StoryArt";
import { ink, blue, gold, path, box, text } from "./MethodArt";
import "../../styles/question-words.css";

// A request for rewording should never identify either object on the live picture.
const responses: Record<WordNotice, [SymbolName, string]> = {
  request: ["question", "Coba jadikan pertanyaan."],
  subject: ["search", "Kamu bertanya tentang apa?"],
  detail: ["search", "Bagian mana yang kamu maksud?"],
  team: ["pair", "Kelompok yang mana?"],
  separate: ["question", "Coba tanya satu per satu."],
  number: ["pencil", "Tanyakan yang belum kamu tahu."],
  result: ["calculator", "Itu yang akan kamu hitung. Apa yang kamu perlukan?"],
  unknown: ["keyboard", "Aku belum paham. Coba kata lain, ya."],
  unused: ["skip", "Yang itu bisa dilewati."],
  shown: ["eye", "Itu sudah ada di cerita."],
  enough: ["calculator", "Sudah cukup. Yuk, hitung!"],
  early: ["question", "Masih ada yang perlu kamu tanyakan."],
};

export function WordAnswer({ q, line }: { q: DetectiveQuestion; line: Exchange }) {
  return (
    <div class="word-reply">
      <Icon name="question" size={20} />
      <span dir="auto">{line.question}</span>
      <strong>{detail(q, line.part).reply}</strong>
    </div>
  );
}

type Props = {
  q: DetectiveQuestion;
  lines: Exchange[];
  draft: string;
  write: (s: string) => void;
  send: () => void;
  notice?: WordNotice;
  revisit: boolean;
};

export function WordInput({ q, lines, draft, write, send, notice, revisit }: Props) {
  const ready = Boolean(draft.trim());
  return (
    <>
      <div class="ask-tools word-tools">
        <div class="ask-write">
          <label class="word-field">
            <Icon name="keyboard" size={23} />
            <textarea
              aria-label="Pertanyaanmu"
              placeholder="Tulis pertanyaanmu"
              enterkeyhint="send"
              rows={2}
              lang="id"
              autoComplete="off"
              spellcheck={false}
              autocorrect="off"
              maxLength={maxQuestionLength}
              value={draft}
              onInput={(e) => write(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.isComposing) return;
                e.preventDefault();
                e.stopPropagation();
                if (ready && !e.repeat) send();
              }}
            />
          </label>
          <button type="button" class="ask-send" onClick={send} disabled={!ready}>
            <svg
              viewBox="0 0 32 26"
              width={30}
              height={24}
              fill="none"
              aria-hidden="true"
              stroke="currentColor"
              stroke-width={2.3}
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m3 3 26 10-26 10 4-10z" fill="white" />
              <path d="M7 13h11" />
            </svg>
            Tanya
          </button>
        </div>
      </div>
      <div
        class="ask-message word-message"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-message={notice}
      >
        {notice ? (
          <div class="free-miss" data-revisit={revisit}>
            <Icon name={responses[notice][0]} />
            <span>{responses[notice][1]}</span>
            {revisit && <Icon name="hint" size={21} />}
          </div>
        ) : (
          lines.map((line) => <WordAnswer key={line.part} q={q} line={line} />)
        )}
      </div>
    </>
  );
}

// An unrelated example shows the difference a specific place makes.
// The two boxes are passive throughout, just like the actual story.
export function WordDemo({ back, avoid }: { back: () => void; avoid: number }) {
  const [asked, reveal] = useState(false);
  const added = avoid === 5 ? 4 : 3;
  const question = "Apel di kotak bintang ada berapa?";
  return (
    <div class="open-demo word-demo">
      <strong>Berapa apel di dua kotak?</strong>
      <svg
        viewBox="0 0 288 142"
        class="word-boxes"
        text-anchor="middle"
        font-weight={900}
        role="img"
        aria-label={
          "Kotak kuning bertanda hati berisi dua apel. " +
          (asked
            ? "Kotak biru bertanda bintang berisi " + added + " apel."
            : "Ada juga apel di kotak biru bertanda bintang.")
        }
      >
        {[gold, blue].map((color, i) => {
          const x = i ? 214 : 74,
            n = i ? added : 2;
          return (
            <g key={i}>
              {box(x - 62, 12, 124, 70, color, 12)}
              {i === 1 && !asked ? (
                <>
                  {box(x - 65, 9, 130, 26, color, 9)}
                  {path("M" + (x - 15) + " 53h30", ink, 4)}
                </>
              ) : (
                box(x - 55, 19, 110, 55, white, 8)
              )}
              {badge(i ? "bintang" : "hati", x, 83, 30)}
              {(!i || asked) && (
                <g class="word-appear">
                  {batch("apple", n, n, Math.min(39, 104 / n), x, 46)}
                  {text(n, x, 127, 25)}
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <div class="word-speech">
        <svg width="46" height="52" aria-hidden="true" viewBox="0 0 52 52">
          {face(26, 26, 46, 2)}
        </svg>
        <span>{question}</span>
      </div>
      {asked ? (
        <div class="word-demo-total">
          <div class="word-reply">
            <Icon name="check" />
            <span>Kotak bintang</span>
            <strong>{added}</strong>
          </div>
          <strong>
            2 + {added} = {2 + added}
          </strong>
        </div>
      ) : (
        <button type="button" class="ask-demo" onClick={() => reveal(true)}>
          <Icon name="question" />
          Tanya
        </button>
      )}
      <button type="button" class="quiet open-back" onClick={back}>
        <Icon name="back" />
        Soalku
      </button>
    </div>
  );
}
