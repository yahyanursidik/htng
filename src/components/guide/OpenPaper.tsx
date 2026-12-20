import type { ComponentChildren, Ref } from "preact";
import type { Question } from "../../learning/curriculum/engine";
import { dotTopics } from "../../learning/open-practice";
import { lessonScene } from "./reason-scene";
import type { Stroke } from "./marked-work";
import SuccessReview from "./SuccessReview";
import Icon from "./Icon";

export function focusTitle(title: HTMLHeadingElement | null) {
  const sheet = title?.closest("dialog");
  if (sheet) sheet.scrollTop = 0;
  title?.focus({ preventScroll: true });
}
export function Board({ q }: { q: Question }) {
  return (
    <SuccessReview
      scene={{ ...lessonScene(q), object: undefined }}
      method={q.reasons[q.correctReason]!}
      expected={q.expected}
    />
  );
}

function DotAnswer({ count }: { count: number }) {
  return (
    <span class="open-dots" role="img" aria-label={`Jawabanmu, ${count} titik`}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

export function InkTools({
  strokes,
  draw,
  children,
}: {
  children?: ComponentChildren;
  strokes: Stroke[];
  draw: (s: Stroke[]) => void;
}) {
  return (
    <div class="open-tools">
      <span>
        <Icon name="pencil" size={21} />
        Tandai gambar
      </span>
      {children}
      <button
        type="button"
        class="quiet"
        aria-label="Batalkan coretan terakhir"
        disabled={!strokes.length}
        onClick={() => draw(strokes.slice(0, -1))}
      >
        <Icon name="undo" size={21} />
      </button>
      <button
        type="button"
        class="quiet"
        aria-label="Hapus semua coretan"
        disabled={!strokes.length}
        onClick={() => draw([])}
      >
        <Icon name="erase" size={21} />
      </button>
    </div>
  );
}

interface EntryProps {
  q: Question;
  answer: string;
  writeAnswer: (value: string) => void;
  count: number;
  stamp: (value: number) => void;
  unit: string;
  invalid: boolean;
  number: Ref<HTMLInputElement>;
  label?: string;
}
export function OpenEntry({
  q,
  answer,
  writeAnswer,
  count,
  stamp,
  unit,
  invalid,
  number,
  label = "Jawabanmu",
}: EntryProps) {
  const dots = dotTopics.has(q.lessonId);
  return (
    <>
      <div class="open-entry">
        <span class="open-equals" aria-hidden="true">
          =
        </span>
        {count ? (
          <DotAnswer count={count} />
        ) : (
          <label class="open-value">
            {q.lessonId === "diskon" && !/^rp/i.test(answer.trim()) && <span>Rp</span>}
            <input
              ref={number}
              type="text"
              inputMode={q.lessonId === "bilangan-negatif" ? "text" : "decimal"}
              enterKeyHint="done"
              aria-label={label}
              placeholder="?"
              maxLength={32}
              aria-invalid={invalid}
              aria-describedby={invalid ? "open-input-error" : undefined}
              autoComplete="off"
              spellcheck={false}
              autocorrect="off"
              value={answer}
              onInput={(e) => {
                writeAnswer(e.currentTarget.value);
              }}
            />
            {unit && !answer.toLowerCase().includes(unit[0]!.toLowerCase()) && <span>{unit}</span>}
          </label>
        )}
        {dots && !answer && (
          <div class="open-stamps">
            <button
              type="button"
              class="quiet"
              aria-label="Buat satu titik jawaban"
              disabled={count >= 30}
              onClick={() => stamp(count + 1)}
            >
              <Icon name="stamp" size={29} />
            </button>
            {count > 0 && (
              <button
                type="button"
                class="quiet"
                aria-label="Hapus titik jawaban terakhir"
                onClick={() => stamp(count - 1)}
              >
                <Icon name="undo" size={21} />
              </button>
            )}
          </div>
        )}
      </div>
      {invalid && (
        <p class="open-alert" id="open-input-error" role="alert">
          <Icon name="pencil" size={20} />
          {unit.startsWith("/") ? "Isi angka di depan " + unit : "Isi dengan angka"}
        </p>
      )}
    </>
  );
}
