import type { Question } from "../../learning/curriculum/engine";
import { numeral } from "../../learning/curriculum/story";
import type { ReasonScene } from "./reason-scene";
import PartialReview from "./PartialReview";
import type { Verdict } from "./RetryTrail";
import SuccessReview from "./SuccessReview";
import ReasonDrawing from "./ReasonDrawing";
import Icon from "./Icon";
import { MethodGroup } from "./MethodPreview";
import { MethodRepair } from "./Repair";
import NumberRepair from "./NumberRepair";
import "../../styles/visual-coach.css";

// Unknowns stay unknown until a demonstration, a final hint or a successful attempt.
export function problemSign(q: Question) {
  const [a = 0, b = 0, c = 0] = q.model.values;
  switch (q.lessonId) {
    case "menjumlah":
    case "tambah-puluhan":
      return a + " + " + b + " = ?";
    case "mengurangi":
    case "kurang-puluhan":
      return a + " − " + b + " = ?";
    case "membandingkan":
    case "diagram":
      return b + " − " + a + " = ?";
    case "nilai-tempat":
      return a + " × 10 + " + b + " = ?";
    case "waktu":
      return a + ".00 → " + b + ".00";
    case "panjang":
      return "? cm";
    case "perkalian":
      return a + " × " + b + " = ?";
    case "pembagian":
      return a + " ÷ " + a / q.expected + " = ?";
    case "faktor":
      return a / q.expected + " × ? = " + a;
    case "pecahan":
      return "? / " + b;
    case "keliling":
      return a + " + " + b + " + " + a + " + " + b + " = ?";
    case "pecahan-senilai":
      return a + "/4 = ?/8";
    case "luas":
      return a + " × " + b + " = ? cm²";
    case "sudut":
      return b + "/4 ↻ = ?°";
    case "satuan":
      return a + " m = ? cm";
    case "desimal":
      return a + "/10 = 0,?";
    case "tambah-pecahan":
      return a + "/12 + " + c + "/12 = ?/12";
    case "volume":
      return a + " × " + b + " × " + c + " = ? cm³";
    case "persen":
      return a * 25 + "/100 = ?%";
    case "rata-rata":
      return q.model.values.join("  |  ") + " → ?  |  ?  |  ?";
    case "perbandingan":
      return q.model.kind === "groups" ? a + " × " + b + " = ?" : a + " : " + b + " → " + c + " : ?";
    case "diskon":
      return "Rp" + q.model.basePrice!.toLocaleString("id-ID") + "  −25%";
    case "bilangan-negatif":
      return a + " − " + (a - b) + " = ?";
    case "urutan-operasi":
      return "(" + q.model.firstAddend + " + " + (b - q.model.firstAddend!) + ") × " + a + " = ?";
    case "median":
      return "□  □  [?]  □  □";
    default:
      return "";
  }
}

export function QuestionSign({ question }: { question: Question }) {
  const sign = problemSign(question);
  return sign ? (
    <div class="question-sign" aria-hidden="true">
      {sign}
    </div>
  ) : null;
}

// Diagnose the two inputs independently. Keep every correct part in view.
export function VisualReview({
  scene,
  result,
  value,
  method,
  task,
}: {
  scene: ReasonScene;
  result: Verdict;
  value: string;
  method: string;
  task: Pick<Question, "expected" | "reasons" | "correctReason">;
}) {
  if (result.answerCorrect && result.reasonCorrect)
    return <SuccessReview scene={scene} expected={task.expected} method={method} />;
  const target = task.reasons[task.correctReason]!;
  const reviewScene = result.answerCorrect ? { ...scene, confirmedNumber: task.expected } : scene;
  const chosen = <ReasonDrawing scene={reviewScene} text={method} review={!result.reasonCorrect} />;
  const model = <ReasonDrawing scene={reviewScene} text={target} />;
  if (result.answerCorrect !== result.reasonCorrect)
    return (
      <MethodGroup key={JSON.stringify([scene, method, value])} pace={520}>
        <PartialReview
          scene={scene}
          value={value}
          expected={task.expected}
          answerCorrect={result.answerCorrect}
          choice={chosen}
          model={model}
          method={target}
        />
      </MethodGroup>
    );
  return (
    <div class="visual-review" data-retry="true">
      <MethodGroup>
        <span data-ok="false">
          <NumberRepair value={value} expected={task.expected} scene={scene} />
        </span>
        <span data-ok="false">
          <MethodRepair
            choice={chosen}
            label={"Bandingkan caramu dengan gambar ini. " + target}
            model={model}
          />
        </span>
      </MethodGroup>
    </div>
  );
}

export function PictureHint({
  scene,
  level,
  method,
  value,
  open,
}: {
  scene: ReasonScene;
  level: number;
  method: string;
  value: number;
  open: () => void;
}) {
  return (
    <button
      type="button"
      class="picture-hint quiet"
      onClick={open}
      aria-label={
        level === 1 ? "Lihat lagi gambarnya" : level === 2 ? "Cocokkan gambar cara" : "Kembali ke angka"
      }
    >
      <Icon name="hint" />
      {level === 1 ? (
        <>
          <Icon name="picture" />
          <Icon name="touch" />
        </>
      ) : (
        <ReasonDrawing scene={scene} text={method} />
      )}
      <Icon name="next" size={18} />
      <b>{level >= 3 ? numeral(value) : "?"}</b>
    </button>
  );
}

export function FinishTrack({ steps }: { steps: boolean[] }) {
  return (
    <div class="finish-track" aria-hidden="true">
      {steps.map((done, i) => (
        <span key={i} data-complete={done} style={{ animationDelay: i * 95 + "ms" }}>
          {done ? <Icon name="check" /> : <span>–</span>}
        </span>
      ))}
    </div>
  );
}

// On small screens keep the next action in reach without opening the keyboard.
export function revealNext(from: Element | null, selector: string) {
  requestAnimationFrame(() => {
    if (!from?.isConnected) return;
    const el = from.querySelector<HTMLElement>(selector);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight - 12)
      el.scrollIntoView?.({ block: rect.height > window.innerHeight * 0.7 ? "start" : "nearest" });
  });
}

// Focus a pictured choice without bringing up the phone keyboard.
export function returnToChoice(form: Element | null, reason: boolean) {
  requestAnimationFrame(() => {
    if (!form?.isConnected) return;
    const group = form.querySelector<HTMLElement>(reason ? "fieldset" : ".digit-choices,.number-options");
    if (!group) return;
    (
      group.querySelector<HTMLElement>(".step-next") ??
      group.querySelector<HTMLElement>(reason ? "input[type=radio]" : "button")
    )?.focus({ preventScroll: true });
    group.scrollIntoView?.({ block: group.offsetHeight > window.innerHeight * 0.75 ? "start" : "center" });
  });
}
