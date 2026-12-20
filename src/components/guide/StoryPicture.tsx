import type { ComponentChildren } from "preact";
import type { Question } from "../../learning/curriculum/engine";
import { dailyStory, type DailyStory } from "../../learning/daily-story";
import { lessonScene } from "./reason-scene";
import { storyDrawing } from "./StoryDrawings";
import { item, type Thing } from "./StoryArt";
import { ink } from "./MethodArt";
import Icon from "./Icon";
import "../../styles/daily-story.css";

// This badge belongs to the question, outside the illustration and its ink layer.
export const targets: Record<string, Thing> = {
  menghitung: "duck",
  menjumlah: "fish",
  mengurangi: "bird",
  membandingkan: "spoon",
  bangun: "ribbon",
  "nilai-tempat": "pencil",
  "tambah-puluhan": "book",
  "kurang-puluhan": "book",
  waktu: "clock",
  panjang: "ribbon",
  perkalian: "bread",
  pembagian: "orange",
  pecahan: "berry",
  keliling: "ribbon",
  diagram: "juice",
  "pecahan-senilai": "chocolate",
  luas: "sticker",
  faktor: "button",
  sudut: "cycle",
  satuan: "ribbon",
  desimal: "milk",
  volume: "block",
  persen: "carrot",
  "rata-rata": "marble",
  perbandingan: "orange",
  diskon: "bag",
  "bilangan-negatif": "cold",
  median: "clock",
};
export function Target({ topic }: { topic: string }) {
  const kind = targets[topic];
  if (topic === "tambah-pecahan" || topic === "urutan-operasi")
    return (
      <span class="tale-object" aria-hidden="true">
        <svg viewBox="0 0 60 40" width="43" height="31">
          {item(topic === "tambah-pecahan" ? "berry" : "apple", 15, 20, 33)}
          {item("orange", 45, 20, 32)}
        </svg>
        ?
      </span>
    );
  return kind ? (
    <span class="tale-object" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="31" height="31">
        {item(kind, 20, 20, 37)}
      </svg>
      ?
    </span>
  ) : (
    <Icon name="question" />
  );
}
interface Props {
  q: Question;
  compact?: boolean;
  overlay?: ComponentChildren;
  frame?: 0 | 1 | 2;
}
export function StoryPicture({ q, compact = false, overlay, frame = 2 }: Props) {
  const scene = { ...lessonScene(q), story: true };
  const info = dailyStory(q);
  const label = frame === 0 ? info.first : frame === 1 ? info.then : info.ask;
  return (
    <div
      class="pair-picture story-picture"
      data-topic={scene.topic}
      data-compact={compact}
      data-frame={frame}
    >
      {frame === 2 && !compact && (
        <div class="tale-question">
          <Target topic={scene.topic} />
          <span>{info.ask}</span>
        </div>
      )}
      <div class="pair-stage">
        <svg
          class="solo-art"
          role="img"
          aria-label={frame === 0 ? info.first : info.facts + " " + label}
          viewBox="0 0 288 144"
          text-anchor="middle"
          font-weight="900"
          fill={ink}
        >
          {storyDrawing(scene, q.seed, frame === 0)}
        </svg>
        {overlay}
      </div>
      {frame !== 2 && (
        <p class="tale-caption" aria-live="polite">
          {label}
        </p>
      )}
    </div>
  );
}

export function StoryPages({
  q,
  frame,
  replaying,
  turn,
}: {
  q: Question;
  frame: 0 | 1;
  replaying: boolean;
  turn: (next: 0 | 1 | 2) => void;
}) {
  return (
    <div class="tale-pages">
      <StoryPicture key={frame} q={q} frame={frame} />
      <div class="tale-steps" role="img" aria-label={frame === 0 ? "Awal cerita" : "Kejadian berikutnya"}>
        <Icon name="picture" />
        <span data-on={frame === 0} />
        <i />
        <span data-on={frame === 1} />
        <i />
        <Icon name="question" />
      </div>
      <div class="tale-turn">
        {(frame === 1 || replaying) && (
          <button
            type="button"
            aria-label={frame === 1 ? "Gambar sebelumnya" : "Kembali ke soal"}
            class="quiet tale-prev"
            onClick={() => turn(frame === 1 ? 0 : 2)}
          >
            <Icon name="back" />
          </button>
        )}
        <button type="button" class="tale-forward" onClick={() => turn(frame === 0 ? 1 : 2)}>
          {frame === 0 ? "Lanjut" : replaying ? "Soalku" : "Jawab"}{" "}
          <Icon name={frame === 0 ? "next" : "pencil"} />
        </button>
      </div>
    </div>
  );
}
export function StoryEnding({ story }: { story: DailyStory }) {
  return <p class="tale-ending">{story.label}</p>;
}
