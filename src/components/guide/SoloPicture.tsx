import { useState } from "preact/hooks";
import type { SoloTask } from "../../learning/independent-practice";
import { type ReasonScene } from "./reason-scene";
import {
  accent,
  arrow,
  blue,
  box,
  centered,
  cross,
  dot,
  gold,
  ink,
  pale,
  path,
  piece,
  seq,
  strip,
  text,
} from "./MethodArt";
import { cups, spoons } from "./DataMethods";
import { problemSign } from "./VisualCoach";

// A child can keep a place while counting. No numbering, automatic pairing,
// pointer to the next object or declaration that counting is complete.
function Objects({ scene, compact }: { scene: ReasonScene; compact: boolean }) {
  const [marked, mark] = useState<number[]>([]);
  const [a = 0, b = 0] = scene.values;
  const subtract = scene.topic === "mengurangi";
  const group = (n: number, offset: number) => (
    <span class="solo-set">
      {seq(n).map((i) => {
        const index = i + offset;
        const removed = subtract && i >= a - b;
        const art = (
          <svg viewBox="0 0 44 44" aria-hidden="true">
            {piece(scene, 22, 22, 42)}
            {removed && cross(22, 22, 15)}
          </svg>
        );
        if (compact)
          return (
            <span key={index} class="solo-mini">
              {art}
            </span>
          );
        if (removed)
          return (
            <span class="solo-removed" key={index}>
              {art}
            </span>
          );
        const selected = marked.includes(index);
        return (
          <button
            class="solo-piece"
            key={index}
            type="button"
            aria-pressed={selected}
            aria-label={`Tandai benda ${index + 1}`}
            onClick={() => mark(selected ? marked.filter((id) => id !== index) : [...marked, index])}
          >
            {art}
          </button>
        );
      })}
    </span>
  );
  return (
    <div class="solo-objects">
      {group(a, 0)}
      {!subtract && b > 0 && (
        <>
          <span class="solo-join" aria-hidden="true">
            {scene.topic === "menjumlah" ? "+" : "↕"}
          </span>
          {group(b, a)}
        </>
      )}
    </div>
  );
}
function clock(x: number, h: number) {
  return (
    <g>
      {dot(x, 44, 65, "white")}
      {seq(12).map((i) => {
        const angle = (i * Math.PI) / 6;
        return <g key={i}>{dot(x + Math.sin(angle) * 27, 44 - Math.cos(angle) * 27, 3, ink)}</g>;
      })}
      {path(`M${x} 22V44`, ink, 3)}
      {path(`M${x} 44l${Math.sin((h * Math.PI) / 6) * 18} ${-Math.cos((h * Math.PI) / 6) * 18}`, accent, 5)}
      {dot(x, 44, 6, gold)}
    </g>
  );
}
function piles(scene: ReasonScene, values: number[], bars = false) {
  return values.map((n, i) => {
    const x = centered(i, values.length, 65);
    return (
      <g key={i}>
        {seq(n).map((j) => (
          <g key={j}>
            {bars
              ? box(x - 12, 68 - j * 9.5, 24, 9, i === 0 ? blue : gold, 1)
              : piece(scene, x + (j % 2 ? 9 : -9), 68 - Math.floor(j / 2) * 18, 19)}
          </g>
        ))}
        {!bars ? (
          text(String(n), x, 91, 14)
        ) : i === 0 ? (
          <g transform={`translate(${x} 86) rotate(38)`}>
            {box(-3, -10, 6, 14, gold, 1)}
            <path d="M-3 4L0 10L3 4" fill="white" stroke={ink} stroke-width="1.5" />
          </g>
        ) : (
          <g>
            {box(x - 9, 78, 18, 16, blue, 2)}
            {path(`M${x - 4} 79v14m4-10h5`, ink, 1.6)}
          </g>
        )}
      </g>
    );
  });
}
function groupPicture(scene: ReasonScene, count: number, each: number) {
  const space = 210 / count;
  return seq(count).map((i) => {
    const x = centered(i, count, space);
    return (
      <g key={i}>
        {box(x - space * 0.45, 14, space * 0.9, 62, "white", 8)}
        {seq(each).map((j) => (
          <g key={j}>
            {piece(
              scene,
              x + (j % 2 ? 1 : -1) * space * 0.2,
              each < 3 ? 44 : 32 + Math.floor(j / 2) * 25,
              Math.min(25, space * 0.42),
            )}
          </g>
        ))}
      </g>
    );
  });
}

// Draw the givens independently of the three methods. A copy of the correct
// method here would turn a reasoning task into a picture-matching task.
export function promptArt(scene: ReasonScene, representation: SoloTask["representation"]) {
  const {
    topic,
    values: [a = 0, b = 0, c = 0],
  } = scene;
  switch (topic) {
    case "menjumlah":
      if (representation === "jump")
        return (
          <>
            {path("M13 65H203")}
            {seq(11).map((i) => (
              <g key={i}>
                {path(`M${18 + i * 18} 60v10`)}
                {text(i, 18 + i * 18, 85, 13)}
              </g>
            ))}
            {dot(18 + 18 * a, 54, 10, blue)}
            {arrow(109, 21, 148)}
            {text(b, 91, 27, 19)}
          </>
        );
      if (representation === "frame")
        return seq(10).map((i) => {
          const x = 18 + (i % 5) * 36,
            y = 10 + Math.floor(i / 5) * 36;
          return (
            <g key={i}>
              {box(x, y, 36, 36, "white", 0)}
              {i < a + b && dot(x + 18, y + 18, 26, i < a ? blue : gold)}
            </g>
          );
        });
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{piece(scene, centered(i, a, 22, 55), 34, 22)}</g>
          ))}
          {seq(b).map((i) => (
            <g key={i}>{piece(scene, centered(i, b, 22, 161), 65, 22)}</g>
          ))}
          {arrow(133, 30, 97, 53)}
        </>
      );
    case "bangun":
      return (
        <polygon
          fill={gold}
          stroke={ink}
          stroke-width="3"
          points={a === 3 ? "63,76 103,8 155,76" : "65,18 136,6 148,77 77,89"}
        />
      );
    case "nilai-tempat":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{strip(10, 9 + i * 16, 123, 12, 10, 10)}</g>
          ))}
          {seq(b).map((i) => (
            <g key={i}>{box(155 + (i % 2) * 20, 25 + Math.floor(i / 2) * 21, 16, 16, gold, 2)}</g>
          ))}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return (
        <>
          {text(topic === "tambah-puluhan" ? "+" : "−", 62, 58, 26)}
          {[a, b].map((n, i) => (
            <g key={i}>
              {box(86, 4 + i * 32, 28, 30, blue)}
              {box(116, 4 + i * 32, 28, 30, gold)}
              {text(Math.floor(n / 10), 100, 27 + i * 32, 22)}
              {text(n % 10, 130, 27 + i * 32, 22)}
            </g>
          ))}
          {path("M55 69H151")}
          {text("?", 113, 91, 20)}
        </>
      );
    case "waktu":
      return (
        <>
          {clock(48, a)}
          {arrow(90, 44, 126)}
          {clock(168, b)}
        </>
      );
    case "panjang":
    case "satuan":
      return (
        <>
          {strip(8, 22, 200, 36, a, a)}
          {path(`M8 63v5h${200 / a}v-5`)}
          {text(topic === "panjang" ? "1 cm" : "1 m", 8 + 100 / a, 83, 13)}
        </>
      );
    case "perkalian":
      return groupPicture(scene, a, b);
    case "pembagian":
    case "faktor":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>
              {piece(
                scene,
                centered(i % 10, Math.min(a - Math.floor(i / 10) * 10, 10), 20),
                14 + Math.floor(i / 10) * 20,
                20,
              )}
            </g>
          ))}
          {arrow(108, 46, 108, 58)}
          {seq(b).map((i) => (
            <g key={i}>
              {box(centered(i, b, 41) - 17, 62, 34, 27, pale, 6)}
              {text("?", centered(i, b, 41), 82, 18)}
            </g>
          ))}
        </>
      );
    case "pecahan":
    case "desimal":
    case "pecahan-senilai":
      return (
        <>
          {strip(10, topic === "pecahan-senilai" ? 8 : 22, 196, 37, b, a)}
          {topic === "pecahan-senilai" && strip(10, 53, 196, 31, 8, 0)}
        </>
      );
    case "tambah-pecahan":
      return (
        <>
          {strip(28, 9, 181, 31, b, a)}
          {text("+", 14, 68, 23)}
          {strip(28, 50, 181, 31, b, 0, c)}
        </>
      );
    case "luas":
    case "keliling":
    case "volume": {
      const w = Math.min(30, 148 / a, 62 / b);
      const left = 100 - (a * w) / 2,
        top = 51 - (b * w) / 2;
      const layers = topic === "volume" ? c : 1;
      return (
        <>
          {seq(layers)
            .reverse()
            .map((k) => (
              <g key={k} transform={`translate(${k * 9} ${-k * 8})`}>
                {seq(a * b).map((i) => (
                  <g key={i}>
                    {box(
                      left + (i % a) * w,
                      top + Math.floor(i / a) * w,
                      w,
                      w,
                      k % 2 ? gold : topic === "keliling" ? "white" : blue,
                      0,
                    )}
                  </g>
                ))}
              </g>
            ))}
          {topic === "keliling" && (
            <rect
              x={left}
              y={top}
              width={a * w}
              height={b * w}
              stroke={accent}
              stroke-width="4"
              fill="none"
            />
          )}
          {text(a, 100, 95, 14)}
          {text(b, left - 13, 55, 14)}
          {layers > 1 && text("×" + c, 190, 49, 17)}
        </>
      );
    }
    case "diagram":
      return piles(scene, [a, b], true);
    case "rata-rata":
      return piles(scene, [a, b, c]);
    case "sudut":
      return (
        <>
          {dot(108, 47, 80, "white")}
          {seq(b).map((i) => (
            <path
              key={i}
              transform={`rotate(${90 * i} 108 47)`}
              d="M108 47V7A40 40 0 0 1 148 47Z"
              fill={gold}
              stroke={ink}
              stroke-width="2"
            />
          ))}
          {path("M108 7V87M68 47H148")}
        </>
      );
    case "persen":
      return seq(100).map((i) => (
        <g key={i}>
          {box(64 + (i % 10) * 9, 3 + Math.floor(i / 10) * 9, 9, 9, i < a * 25 ? blue : "white", 0)}
        </g>
      ));
    case "perbandingan":
      return (
        <>
          {cups(a, 55, 96, 17)}
          {arrow(112, 17, 140)}
          {spoons(b, 177, 64, 17)}
          {seq(Math.ceil(c / 5)).map((row) => (
            <g key={row}>{cups(Math.min(c - row * 5, 5), 55, 90, centered(row, Math.ceil(c / 5), 22, 63))}</g>
          ))}
          {arrow(112, 65, 140)}
          {text("?", 176, 75, 26)}
        </>
      );
    case "diskon":
      return (
        <>
          {box(14, 10, 188, 74, "white", 10)}
          {text("Rp" + scene.basePrice!.toLocaleString("id-ID"), 108, 39, 22)}
          {box(62, 47, 92, 30, gold)}
          {text("−25%", 108, 69, 19)}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {path("M9 55H207")}
          {seq(11).map((i) => (
            <g key={i}>
              {path(`M${18 + 18 * i} 50v10`)}
              {text(i - 5, 18 + 18 * i, 77, 13)}
            </g>
          ))}
          {dot(108 + a * 18, 46, 10, blue)}
          {arrow(101, 19, 62)}
          {text(a - b, 118, 25, 19)}
        </>
      );
    case "urutan-operasi":
      return seq(c).map((i) => (
        <g key={i}>
          {box(9, 4 + 30 * i, 198, 27, "white", 8)}
          {seq(a + b).map((j) => (
            <g key={j}>{dot(centered(j, a + b, 21), 17 + 30 * i, 17, j < a ? blue : gold)}</g>
          ))}
        </g>
      ));
    case "median":
      return (
        <>
          {scene.values.map((n, i) => (
            <g key={i}>
              {box(6 + i * 42, 8, 36, 37, pale, 6)}
              {text(n, 24 + i * 42, 35, 20)}
            </g>
          ))}
          {seq(5).map((i) => (
            <g key={i}>{box(6 + i * 42, 55, 36, 31, i === 2 ? gold : "white", 5)}</g>
          ))}
          {text("?", 108, 78, 20)}
        </>
      );
  }
}
function promptSign(task: SoloTask) {
  const q = task.question;
  switch (q.lessonId) {
    case "menghitung":
      return "?";
    case "bangun":
      return "↻  ?";
    case "panjang":
      return "? cm";
    case "keliling":
      return "↻  ? cm";
    case "luas":
      return "? cm²";
    case "volume":
      return "? cm³";
    case "diagram":
      return "↕  ?";
    case "nilai-tempat":
      return "?";
    case "persen":
      return "? %";
    case "median":
      return "";
    case "diskon":
      return "Rp ?";
    default:
      return problemSign(q);
  }
}
export default function SoloPicture({
  task,
  scene,
  compact,
}: {
  task: SoloTask;
  scene: ReasonScene;
  compact: boolean;
}) {
  const { topic } = scene;
  const items =
    ["menghitung", "mengurangi", "membandingkan", "menjumlah"].includes(topic) && !task.representation;
  const sign = promptSign(task);
  return (
    <div class="solo-picture" data-topic={topic}>
      <p class={compact ? "sr-only" : "solo-prompt"}>
        {topic === "persen" ? "Berapa persen bagian biru?" : task.question.prompt}
      </p>
      {items ? (
        <Objects scene={scene} compact={compact} />
      ) : (
        <svg
          class="solo-art"
          viewBox="0 0 216 97"
          aria-hidden="true"
          fill={ink}
          font-weight="900"
          text-anchor="middle"
        >
          {promptArt(scene, task.representation)}
        </svg>
      )}
      {sign && !compact && <div class="solo-sign">{sign}</div>}
    </div>
  );
}
