import { RetryButton } from "../guide/Repair";
import type { ReasonScene } from "../guide/reason-scene";
import { lessonStory } from "../../learning/curriculum/story";
import type { Evaluation, Question } from "../../learning/curriculum/engine";
import { VisualReview } from "../guide/VisualCoach";
import Listen from "../guide/Listen";
import Icon from "../guide/Icon";

export function responseFor(q: Question, result: Evaluation) {
  if (result.answerCorrect && result.reasonCorrect) {
    if (q.lessonId === "menghitung")
      return `Ya. Angka terakhirnya ${q.expected}. Jadi ada ${q.expected} apel.`;
    if (q.lessonId === "membandingkan")
      return `Ya. Ada ${q.expected} apel kuning tanpa pasangan. ${q.explanation}`;
    return result.feedback;
  }
  if (result.answerCorrect) return result.feedback;
  const action =
    q.lessonId === "menghitung"
      ? "Ketuk setiap apel sekali. Lihat angka terakhir."
      : q.lessonId === "menjumlah"
        ? "Teruskan hitungan dari apel merah ke apel kuning."
        : q.lessonId === "mengurangi"
          ? "Hitung apel yang tidak dicoret."
          : q.lessonId === "membandingkan"
            ? "Pasangkan apel. Hitung yang tidak punya teman."
            : q.lessonId === "bangun"
              ? "Mulai dari titik biru. Ikuti sisi sampai kembali ke awal."
              : lessonStory(q).cue;
  return (result.reasonCorrect ? "Caramu sudah tepat. Coba lagi angkanya. " : "Coba lagi. ") + action;
}

export default function Coaching({
  level,
  scene,
  task,
  value,
  method,
  result,
  text,
  retry,
  disabled,
}: {
  level?: number;
  scene: ReasonScene;
  task: Question;
  value: string;
  method: string;
  result: Evaluation;
  text: string;
  retry: () => void;
  disabled: boolean;
}) {
  const success = result.answerCorrect && result.reasonCorrect;
  return (
    <div class={success ? "coaching done feedback--success" : "coaching retry"}>
      <div class="coach-head">
        <Icon name={success ? "check" : "repeat"} size={26} />
        <strong>
          {success
            ? "Angka dan caramu tepat!"
            : result.answerCorrect
              ? "Coba pilih caranya lagi"
              : result.reasonCorrect
                ? "Coba angkanya lagi"
                : "Ayo coba lagi"}
        </strong>
      </div>
      <VisualReview task={task} scene={scene} result={result} value={value} method={method} />
      <p role="status">{text}</p>
      <div class="coach-controls">
        {!success && <RetryButton level={level} reason={result.answerCorrect} disabled={disabled} onRetry={retry} />}
        <Listen guidedOnly text={text} label="Dengar hasil" compact={!success} />
      </div>
    </div>
  );
}
