import type { ComponentChildren } from "preact";
import { factsFor, factText, showAmounts, type DetectiveQuestion } from "../../learning/detective-story";
import { item, at, white, cream, type Thing } from "./StoryArt";
import { seq, ink, blue, gold, box, path, text, arrow } from "./MethodArt";
import { changeArt, scissors } from "./SecondPicture";
import { face } from "./PairPicture";
import { exchange, factPoints, figurePoints, freeScene, frogPoints } from "./free-marks";
import { envelope } from "./SealedScene";
import { storyDrawing } from "./StoryDrawings";
import "../../styles/detective-story.css";

export const badge = (sign: "bintang" | "hati", x: number, y: number, d: number) =>
  at(
    x,
    y,
    <path
      data-badge={sign}
      d={
        sign === "bintang"
          ? "M0-18 5-6 18-5 8 4 11 17 0 10-11 17-8 4-18-5-5-6Z"
          : "M0 16C-4 10-18 3-18-6Q-16-22 0-11Q16-22 18-6C18 3 4 10 0 16Z"
      }
      fill={sign === "bintang" ? gold : "#ff7578"}
      stroke={ink}
      stroke-linejoin="round"
      stroke-width={2.2}
    />,
    d / 40,
  );

// Both categories use the same scale and ink. The colours and outlines
// identify the objects, never which one to take into the calculation.
const art: Record<string, [Thing, Thing]> = {
  menghitung: ["duck", "frog"],
  mengurangi: ["bird", "bird"],
  menjumlah: ["fish", "fish"],
  membandingkan: ["ice", "juice"],
  bangun: ["ribbon", "sticker"],
  "nilai-tempat": ["pencil", "book"],
  "tambah-puluhan": ["book", "pencil"],
  "kurang-puluhan": ["book", "pencil"],
  waktu: ["bread", "milk"],
  panjang: ["ribbon", "ribbon"],
  perkalian: ["bread", "juice"],
  pembagian: ["orange", "apple"],
  pecahan: ["berry", "berry"],
  keliling: ["ribbon", "ribbon"],
  diagram: ["juice", "juice"],
  "pecahan-senilai": ["chocolate", "berry"],
  luas: ["sticker", "sticker"],
  sudut: ["cycle", "cycle"],
  faktor: ["button", "marble"],
  satuan: ["ribbon", "ribbon"],
  desimal: ["milk", "juice"],
  "tambah-pecahan": ["berry", "chocolate"],
  volume: ["block", "marble"],
  persen: ["carrot", "carrot"],
  "rata-rata": ["marble", "pencil"],
  perbandingan: ["orange", "apple"],
  diskon: ["pencil", "book"],
  "bilangan-negatif": ["cold", "cold"],
  "urutan-operasi": ["apple", "bread"],
  median: ["clock", "clock"],
};

export function token(id: string, other: boolean, x: number, y: number, d: number) {
  const icon = art[id]![other ? 1 : 0];
  let drawing: ComponentChildren = item(icon, 0, 0, 38);
  if (id === "menjumlah" && other)
    drawing = (
      <g data-thing="snail">
        <path d="M-17 9Q-22-11-11-6L-5 6H16Q21 13 10 14H-11Z" fill="#98dd82" />
        <circle cx="4" cy="-2" r="12" fill="#e5acf3" />
        {path("M-16-5l-3-8m8 7 2-8M8 4q-11 2-9-7t10-2q3 6-4 6", ink, 2)}
        <circle cx="-13" cy="-1" r="1.4" stroke="none" fill={ink} />
      </g>
    );
  if (id === "mengurangi" && other)
    drawing = (
      <g data-thing="butterfly">
        <path d="M0-3Q-23-28-16-1L-10 3Q-17 14-7 16L0 8 7 16Q17 14 10 3L16-1Q23-28 0-3Z" fill="#fa8cbc" />
        {path("M0-5V10M-6-13L0-6L6-13", ink, 3)}
        <circle cx="-10" cy="-4" r="3" fill={gold} />
        <circle cx="10" cy="-4" r="3" fill={gold} />
      </g>
    );
  if (id === "sudut" && other)
    drawing = (
      <g data-thing="car">
        <path d="M-17 6V-3L-11-5-7-14H7L12-4 18-2V7Z" fill="#fc8471" />
        <path d="M-8-5L-5-11H5L8-5Z" fill="white" />
        <circle cx="-10" cy="8" r="5" fill={gold} />
        <circle cx="11" cy="8" r="5" fill={gold} />
      </g>
    );
  if (id === "panjang" || id === "satuan" || id === "keliling") {
    if (id === "keliling" && !other) drawing = at(0, 0, changeArt("keliling", 1), 0.43);
    else if (id === "satuan" ? !other : other)
      drawing = (
        <g data-thing="cord">
          {path("M-16 9Q-9-10 2-3T16-10", ink, 9)}
          {path("M-16 9Q-9-10 2-3T16-10", id === "satuan" ? "#bd8957" : blue, 5)}
        </g>
      );
    else
      drawing = (
        <g data-thing="tape">
          <path d="M-18-7H18L11 0 18 7H-18Z" fill="#ff887f" />
          {path("M-14 0h20", cream, 2.7)}
        </g>
      );
  }
  if (id === "luas" && other) drawing = <circle data-thing="round" r="15" fill="#fb99bd" />;
  if (id === "pecahan" && other)
    drawing = (
      <g data-thing="honey">
        {box(-14, -11, 28, 27, gold, 8)}
        {box(-12, -16, 24, 7, "#f28d60", 3)}
        <path d="M-4 0L0-3 5 0V6L0 9-4 6Z" fill={cream} />
      </g>
    );
  if (id === "persen" && other)
    drawing = (
      <g data-thing="corn">
        <ellipse rx="9" ry="16" fill={gold} />
        {path("M-6-4H5M-6 2H6M0-12V9", ink, 1.5)}
        <path d="M0 17Q-13 14-16-1Q-5 3 0 15Q6 3 16-1Q14 13 0 17Z" fill="#77c986" />
      </g>
    );
  if (id === "bilangan-negatif")
    drawing = other ? (
      <g data-thing="school">
        {box(-14, -4, 28, 19, cream, 2)}
        <path d="M-18-4L0-17 18-4Z" fill="#ff8374" />
        {box(-4, 5, 8, 10, blue, 1)}
      </g>
    ) : (
      <g data-thing="fridge">
        {box(-12, -17, 24, 34, blue, 3)}
        {path("M-11-4H11M-6 2v5M-6-12v3", ink, 2.3)}
      </g>
    );
  if (id === "median")
    drawing = (
      <g data-thing={other ? "glasses" : "runner"}>
        {face(0, 0, 38, other ? 1 : 2)}
        {other ? (
          <>
            <circle cx="-6" cy="-2" r="5" fill="white" />
            <circle cx="6" cy="-2" r="5" fill="white" />
            {path("M-1-2H1")}
          </>
        ) : (
          path("M-13-10h26", "#06724a", 4)
        )}
      </g>
    );
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + d / 40 + ")"}
      stroke={ink}
      stroke-width="2.2"
      stroke-linejoin="round"
      stroke-linecap="round"
      fill={ink}
    >
      {drawing}
    </g>
  );
}

function Aim({ q }: { q: DetectiveQuestion }) {
  const {
    lessonId: id,
    clues: { mode, badge: sign },
  } = q;
  const teams = mode === "teams";
  const art =
    id === "diskon" ? (
      <>
        {item("bag", 14, 18, 31)}
        {item("pencil", 32, 18, 27)}
      </>
    ) : id === "membandingkan" ? (
      item("spoon", 20, 18, 37)
    ) : id === "urutan-operasi" || id === "tambah-pecahan" ? (
      <>
        {token(id, false, 11, 18, 23)}
        {item("orange", 30, 18, 23)}
      </>
    ) : id === "pembagian" ? (
      <>
        <ellipse cx="20" cy="19" rx="18" ry="15" fill={blue} stroke={ink} stroke-width={2} />
        {item("orange", 20, 18, 24)}
      </>
    ) : id === "keliling" ? (
      item("ribbon", 20, 18, 36)
    ) : id === "diagram" ? (
      <>
        {item("juice", 11, 18, 23)}
        {item("clock", 29, 18, 23)}
      </>
    ) : (
      token(id, false, 20, 18, 35)
    );
  return (
    <span class="tale-object detect-aim" aria-hidden="true">
      <svg width={teams ? 64 : 37} height={34} viewBox={"0 0 " + (teams ? 68 : 40) + " 36"}>
        {art}
        {teams && badge(sign, 53, 18, 30)}
      </svg>
      ?
    </span>
  );
}

export function surroundings(q: DetectiveQuestion) {
  const id = q.lessonId;
  switch (id) {
    case "menghitung":
      return (
        <>
          <rect width="288" height="104" fill="#bae8a6" />
          <path d="M-6 29Q56 7 144 17T295 21V104H-6Z" fill="#99def6" />
          {path("M11 91q12 7 24 0t23 0M224 92q12 7 24 0t23 0", white, 3)}
          {path("M9 75v-26M9 64l7-14M279 75v-26M279 66l-7-15", "#34815b", 3)}
        </>
      );
    case "menjumlah":
      return (
        <>
          <rect width="288" height="104" fill="#ffe6b9" />
          <rect y="90" width="288" height="14" fill="#c3874d" />
          {box(13, 12, 262, 85, "#b7edff", 19)}
          {box(28, 4, 232, 13, white, 5)}
          {path("M20 54V35q0-8 7-9M269 61v16", white, 4)}
          {seq(4).map((i) => (
            <circle
              key={i}
              cx={46 + i * 63}
              cy={78 - (i % 2) * 49}
              r="4"
              stroke="white"
              stroke-width="2"
              fill="none"
            />
          ))}
        </>
      );
    case "mengurangi":
      return (
        <>
          <rect width="288" height="104" fill="#d2f1ff" />
          <path d="M0 104V90Q47 65 158 84T288 72V104Z" fill="#bbeaa5" />
          {path("M6 104L23 73 282 71M31 74L8 55M241 74L265 88", "#834726", 8)}
          {path("M263 88L277 90", "#33885b", 9)}
        </>
      );
    case "perbandingan":
      return (
        <>
          <path d="M8 41H280L264 94H24Z" fill="#eebe77" stroke={ink} stroke-width={2} />
          {path("M22 42Q144-22 266 42", "#986126", 5)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {box(16, 22, 256, 76, white, 10)}
          {box(12, 12, 264, 18, "#ffab8e", 6)}
          {path("M136 16Q113-7 144 10Q175-7 152 16", "#cc5528", 4)}
        </>
      );
    case "pembagian":
      return (
        <>
          <ellipse cx="144" cy="55" rx="141" ry="47" fill={blue} stroke={ink} stroke-width={2} />
          <ellipse cx="144" cy="55" rx="132" ry="38" fill={white} stroke={ink} stroke-width={1.8} />
        </>
      );
    case "bangun":
      return path("M12 57H276M274 30V89", "#895932", 7);
    case "pecahan":
    case "pecahan-senilai":
    case "tambah-pecahan":
      return (
        <>
          {box(9, 10, 270, 88, "#e7c198", 19)}
          {box(16, 17, 256, 74, cream, 14)}
        </>
      );
    case "luas":
      return (
        <>
          {path("M24 10l19 12m221-12-19 12", "#754c28", 4)}
          {path("M7 87Q133 97 281 87", "#bb8b59", 3)}
        </>
      );
    default:
      return (
        <>
          <rect width="288" y="64" height="40" fill="#ffda9d" />
          {path("M0 64H288", "#a96d33", 2.2)}
        </>
      );
  }
}

export function context(id: string, other: boolean, x: number, amount: number) {
  const edge = x + 39;
  switch (id) {
    case "waktu":
      return item("clock", edge, 41, 28);
    case "panjang":
    case "satuan":
      return at(edge, 38, scissors(), 0.39);
    case "diagram":
      return text(other ? "16.00" : "12.00", edge + 1, 43, 14);
    case "sudut":
      if (amount === 180)
        return (
          <>
            {path("M" + (edge - 15) + " 25h13a13 13 0 0 1 0 26h-13", ink, 5)}
            {arrow(edge, 51, edge - 15)}
          </>
        );
      return amount === 45 ? (
        <>
          {path("M" + (edge - 17) + " 31h15l17 17", ink, 5)}
          {arrow(edge - 2, 31, edge + 15, 48)}
        </>
      ) : (
        <>
          {path("M" + (edge - 13) + " 26h23v25", ink, 5)}
          {arrow(edge + 10, 36, edge + 10, 52)}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {item("cold", edge - 2, 40, 33)}
          {arrow(edge + 14, 52, edge + 14, 25)}
        </>
      );
    case "median":
      return (
        <>
          {item("clock", edge, 40, 26)}
          {arrow(edge - 10, 59, edge + 11, 59)}
        </>
      );
    case "desimal":
      return (
        <>
          {box(edge - 12, 32, 24, 22, white, 4)}
          {box(edge - 10, 44, 20, 8, blue, 2)}
          {path("M" + (edge - 14) + " 20l7 7", "#218bbc", 3)}
        </>
      );
    case "faktor":
      return (
        <>
          {box(edge - 11, 34, 24, 12, white, 4)}
          {path("M" + (edge - 8) + " 40h16", ink, 2)}
        </>
      );
    case "volume":
      return (
        <>
          {box(edge - 15, 27, 30, 26, "#ffc383", 3)}
          {path("M" + edge + " 29v22", "#995c37", 4)}
        </>
      );
    default:
      return null;
  }
}

function movement(q: DetectiveQuestion) {
  const id = q.lessonId;
  const reverse = q.event.kind === "in";
  if (exchange.has(id)) {
    return (
      <g>
        {face(249, 48, 42, 1)}
        {reverse ? arrow(225, 47, 193) : arrow(193, 47, 225)}
      </g>
    );
  }
  return null;
}

export function factArt(q: DetectiveQuestion, marked: boolean, sealed?: boolean[]) {
  const { side, mode } = q.clues;
  const numbers = showAmounts(q);
  const { facts } = factsFor(q);
  const points = factPoints(q);
  const id = q.lessonId;
  const move = numbers ? null : movement(q);
  return (
    <>
      <rect width="288" height="104" fill="#fff2d3" />
      {surroundings(q)}
      {numbers && <path fill="#fffcf4" d="M0 69H288V104H0Z" />}
      {points.map((p, i) => {
        const relevant = p.side === side;
        const other = !relevant && mode !== "teams";
        const f = facts[p.side]!;
        const x = p.x;
        if (sealed?.[p.side]) {
          const trade = exchange.has(id);
          const pocket =
            trade ||
            [
              "waktu",
              "satuan",
              "panjang",
              "diagram",
              "median",
              "bilangan-negatif",
              "desimal",
              "volume",
              "faktor",
            ].includes(id);
          return (
            <g class="detect-item" key={i}>
              {envelope(x - (pocket ? 6 : 0), 51, token(id, other, 0, 0, 32), pocket ? 0.86 : 1.02)}
              {f.badge && badge(f.badge, x - 49, 19, 28)}
              {id !== "sudut" && context(id, other, x + 3, 0)}
              {trade && (
                <>
                  {face(x + 55, 52, 25, 1)}
                  {q.event.kind === "in" ? arrow(x + 42, 52, x + 29) : arrow(x + 29, 52, x + 42)}
                </>
              )}
            </g>
          );
        }
        const figures = numbers ? figurePoints(q, p) : [p];
        const quantity = factText(q, f.amount);
        const d = p.size;
        const y = p.y;
        return (
          <g
            key={i}
            class="detect-item"
            data-position={p.side}
            data-review={marked ? (relevant ? "keep" : "skip") : undefined}
          >
            <g class="detect-object">
              {numbers && context(id, other, x, f.amount)}
              {figures.map((obj, j) => (
                <g key={j}>{token(id, other, obj.x, obj.y, obj.size)}</g>
              ))}
              {numbers && exchange.has(id) && (
                <>
                  {face(x + 55, 40, 25, 1)}
                  {q.event.kind === "in" ? arrow(x + 42, 40, x + 28) : arrow(x + 28, 40, x + 42)}
                </>
              )}
              {numbers && text(quantity, x, 92, quantity.length > 8 ? 15 : quantity.length > 5 ? 17 : 21)}
              {f.badge && badge(f.badge, x - 45, 29, 31)}
            </g>
            {marked &&
              (relevant ? (
                <g class="detect-keep" fill="none">
                  {[white, "#0b743f"].map((stroke, i) =>
                    numbers ? (
                      <rect
                        key={i}
                        x={x - 66}
                        width={132}
                        y="4"
                        height={97}
                        rx="16"
                        stroke={stroke}
                        stroke-width={i ? 2.8 : 5}
                      />
                    ) : (
                      <circle key={i} cx={x} cy={y} r={d * 0.52} stroke={stroke} stroke-width={i ? 2.8 : 5} />
                    ),
                  )}
                </g>
              ) : (
                <g class="detect-skip" stroke-linecap="round">
                  {[white, "#973d1a"].map((stroke, i) => (
                    <path
                      key={i}
                      d={
                        numbers
                          ? "M" + (x - 51) + " 92l102 -80"
                          : "M" + (x - d * 0.4) + " " + (y + d * 0.4) + "l" + d * 0.8 + " " + -d * 0.8
                      }
                      stroke-width={i ? 3.6 : 7}
                      stroke={stroke}
                    />
                  ))}
                </g>
              ))}
          </g>
        );
      })}
      {move}
    </>
  );
}

// This arrow shows the movement of the animals, never which group
// belongs in the answer. Its direction follows the position of the jar.
export function animalMovement(q: DetectiveQuestion) {
  if (!["menghitung", "menjumlah", "mengurangi"].includes(q.lessonId)) return null;
  const leaving = q.event.kind === "out";
  const down = q.clues.above !== leaving;
  const seam = q.clues.above ? 104 : 144;
  const x = leaving ? 144 : q.lessonId === "mengurangi" ? 159 : 135;
  return (
    <g
      transform={"translate(" + x + " " + seam + ") scale(1 " + (down ? 1 : -1) + ")"}
      stroke-linecap="round"
    >
      {path("M0-10V10M-7 3 0 10 7 3", white, 7)}
      {arrow(0, -10, 0, 10)}
    </g>
  );
}
export function DetectivePrompt({ q }: { q: DetectiveQuestion }) {
  return (
    <div class="tale-question">
      <Aim q={q} />
      <span>{factsFor(q).ask}</span>
    </div>
  );
}
export function FactReview({ q }: { q: DetectiveQuestion }) {
  const info = factsFor(q);
  return (
    <div class="detect-proof">
      <svg
        class="detect-comparison"
        role="img"
        aria-label={info.reason}
        viewBox="0 0 288 104"
        fill={ink}
        text-anchor="middle"
        font-weight={900}
      >
        {factArt(q, true)}
      </svg>
      <div class="tale-question">
        <Aim q={q} />
        <span>{info.reason}</span>
      </div>
    </div>
  );
}

interface Props {
  q: DetectiveQuestion;
  compact?: boolean;
  overlay?: ComponentChildren;
  focus?: "change" | "situation" | "inspect" | "separate";
}
export default function DetectivePicture({ q, compact, overlay, focus }: Props) {
  const info = factsFor(q);
  const scene = freeScene(q);
  const { facts, change } = scene.unprompted;
  const rowY = change + 144;
  const compare = focus === "separate";
  const inspect = focus === "inspect";
  return (
    <div
      class="free-picture detect-picture"
      data-topic={q.lessonId}
      data-mode={q.clues.mode}
      data-small={compact}
      data-focus={focus}
    >
      {!compact && <DetectivePrompt q={q} />}
      <div class="pair-stage">
        <svg
          class="solo-art"
          role="img"
          aria-label={info.accessible}
          viewBox="0 0 288 248"
          text-anchor="middle"
          fill={ink}
          font-weight={900}
        >
          <rect width="288" height="248" fill={white} />
          <g data-facts="" transform={"translate(0 " + facts + ")"}>
            {storyDrawing(scene, q.seed, false)}
            {compare &&
              frogPoints(q).map(([x, y], i) => (
                <g key={i} class="detect-skip" stroke-linecap="round">
                  {path("M" + (x - 15) + " " + (y + 15) + "l30 -30", white, 7)}
                  {path("M" + (x - 15) + " " + (y + 15) + "l30 -30", "#973d1a", 3.6)}
                </g>
              ))}
          </g>
          <g data-happening="" transform={"translate(0 " + rowY + ")"}>
            {factArt(q, compare)}
          </g>
          {animalMovement(q)}
          {focus && !compare && (
            <rect
              class="free-focus"
              x="3"
              y={(focus === "situation" ? facts : rowY) + 3}
              width="282"
              height={focus === "situation" ? 138 : 98}
              rx="13"
              fill="none"
              stroke-width="4"
              stroke="#b64a0b"
              stroke-dasharray={inspect ? "5 5" : "8 5"}
            />
          )}
        </svg>
        {overlay}
      </div>
      {!compact && <p class="tale-caption">{compare ? info.reason : info.caption}</p>}
    </div>
  );
}
