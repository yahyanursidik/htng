import type { ReasonScene } from "./reason-scene";
import type { Verdict } from "./RetryTrail";
import { modelLabel, PairModel } from "./PairModels";
import { PairPicture } from "./PairPicture";
import { MethodGroup } from "./MethodPreview";
import Icon from "./Icon";
import NumberRepair from "./NumberRepair";

type LinkProps = { scene: ReasonScene; seed: number; wrong?: ReasonScene; hidden?: boolean };

// On a mismatch name the quantities that have to agree. No labels are
// shown under the alternatives while the child is making a choice.
function compare({ topic, values, basePrice }: ReasonScene) {
  const [a = 0, b = 0, c = 0] = values;
  switch (topic) {
    case "menjumlah":
    case "tambah-puluhan":
      return `${a} + ${b}`;
    case "mengurangi":
    case "kurang-puluhan":
      return `${a} − ${b}`;
    case "waktu":
      return `${a}.00 → ${b}.00`;
    case "perkalian":
    case "luas":
      return `${a} × ${b}`;
    case "pembagian":
    case "faktor":
      return `${a} ÷ ${b}`;
    case "bangun":
    case "menghitung":
    case "panjang":
    case "satuan":
      return a;
    case "sudut":
      return `${b}/4`;
    case "nilai-tempat":
      return `${a} × 10 + ${b}`;
    case "tambah-pecahan":
      return `${a}/12 + ${c}/12`;
    case "urutan-operasi":
      return `(${a} + ${b}) × ${c}`;
    case "bilangan-negatif":
      return `${a} ↓ ${a - b}`;
    case "diagram":
    case "membandingkan":
      return `${b} − ${a}`;
    case "pecahan":
    case "pecahan-senilai":
    case "persen":
    case "desimal":
      return `${a}/${b}`;
    case "perbandingan":
      return `${a} : ${b}`;
    case "diskon":
      return basePrice!.toLocaleString("id-ID");
    case "median":
      return [...values].sort((x, y) => x - y).join(" ");
    case "rata-rata":
      return values.join(" | ");
    default:
      return values.join(" × ");
  }
}
// Both pictures stay visible on a small screen, even with motion disabled.
// The new scene is on the left. Only the proposed match changes on the right.
export function PictureLink({ scene, seed, wrong, hidden }: LinkProps) {
  return (
    <div
      class="pair-link"
      data-match={hidden ? "wait" : wrong ? "no" : "yes"}
      data-beat="1"
      role="img"
      aria-label={
        hidden ? "Cari gambar yang cocok" : (wrong ? "Belum cocok. " : "Cocok. ") + modelLabel(wrong ?? scene)
      }
    >
      <PairPicture scene={scene} seed={seed} compact />
      <strong aria-hidden="true">{hidden ? "→" : wrong ? "≠" : "="}</strong>
      {hidden ? <b>?</b> : <PairModel scene={wrong ?? scene} />}
      {wrong && (
        <>
          <span class="pair-quantity">{compare(scene)}</span>
          <span />
          <span class="pair-quantity">{compare(wrong)}</span>
        </>
      )}
    </div>
  );
}

export default function PairReview({
  scene,
  seed,
  result,
  value,
  chosen,
  answer,
  expected,
}: LinkProps & {
  result: Verdict;
  value: string;
  chosen: ReasonScene;
  answer: string;
  expected: number;
}) {
  return (
    <div class="pair-review">
      {!result.reasonCorrect && <PictureLink scene={scene} seed={seed} wrong={chosen} />}
      <PictureLink scene={scene} seed={seed} />
      {result.answerCorrect ? (
        !result.reasonCorrect && (
          <b class="pair-saved">
            <Icon name="check" size={21} />
            {answer}
          </b>
        )
      ) : (
        <div class="visual-review" data-retry="true">
          <MethodGroup>
            <span data-ok="false">
              <NumberRepair value={value} expected={expected} scene={scene} />
            </span>
          </MethodGroup>
        </div>
      )}
    </div>
  );
}
