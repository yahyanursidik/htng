import type { ComponentChildren } from "preact";
import type { Question } from "../../learning/curriculum/engine";
import { dailyResult, dailyStory } from "../../learning/daily-story";
import { secondEvent } from "../../learning/two-step-story";
import { dotTopics } from "../../learning/open-practice";
import { ink, gold, blue, pale, box, path, text, arrow, seq, cross } from "./MethodArt";
import { item, at, mid, batch, flag, sky, cream, mint, white, red, type Thing } from "./StoryArt";
import { Target, targets } from "./StoryPicture";

// An unknown on the opening page becomes the child's own first quantity.
// Never use the solution to size a group, position a marker or fix a mistake.
function tag(x: number, y: number, label: string, bg = white) {
  const size = Math.min(19, Math.floor((x === 237 ? 120 : 190) / label.length));
  return flag(
    x,
    y,
    label,
    Math.min(x === 237 ? 85 : 135, Math.max(42, label.length * size * 0.63 + 17)),
    bg,
    size,
  );
}
function crossed(content: ComponentChildren, leaving: boolean, size: number) {
  return leaving ? (
    <g data-leaving="">
      <g opacity=".36">{content}</g>
      {cross(0, 0, size)}
    </g>
  ) : (
    content
  );
}
function bundles(id: "nilai-tempat" | "tambah-puluhan" | "kurang-puluhan", first: number, removed: number) {
  const tens = Math.floor(first / 10),
    loose = first % 10;
  const icon = id === "nilai-tempat" ? "pencil" : "book";
  return (
    <>
      {seq(tens).map((i) => {
        const block = (
          <>
            {box(-15, -14, 30, 29, icon === "pencil" ? gold : blue, 4)}
            {seq(10).map((j) => (
              <path key={j} d={"M" + (-12.5 + j * 2.75) + " -11v8"} stroke={ink} stroke-width="1.3" />
            ))}
            {text("10", 0, 11, 14)}
          </>
        );
        return (
          <g key={i} data-ten="">
            {at(
              mid(i % 4, Math.min(4, tens - 4 * Math.floor(i / 4)), 34, 0),
              Math.floor(i / 4) * 32 - 29,
              crossed(block, removed === 10 && i === tens - 1, 14),
            )}
          </g>
        );
      })}
      {seq(loose).map((i) => (
        <g key={i}>
          {at(
            mid(i, loose, Math.min(22, 135 / loose), 0),
            33,
            crossed(item(icon, 0, 0, icon === "pencil" ? 24 : 17), removed !== 10 && i >= loose - removed, 9),
          )}
        </g>
      ))}
    </>
  );
}
function amountArt(q: Question, first?: number) {
  const id = q.lessonId;
  const topic = targets[id];
  const small = first !== undefined && first >= 0 && first <= 20 && Number.isInteger(first);
  const { kind: direction, amount } = secondEvent(q);
  const removed = direction === "out" ? amount : 0;
  const many = (kind: Thing, max = 35) => {
    if (!small) return <g opacity={first === undefined ? 0.52 : 1}>{item(kind, 0, 0, 45)}</g>;
    const cols = Math.min(5, Math.ceil(first / 2));
    const gap = Math.min(max, first > 10 ? 19 : first > 8 ? 25 : first > 6 ? 32 : 37);
    return seq(first).map((i) => {
      const row = Math.floor(i / cols);
      const x = mid(i % cols, Math.min(cols, first - row * cols), gap, 0);
      const y = mid(row, Math.ceil(first / cols), gap, 0);
      return (
        <g key={i}>{at(x, y, crossed(item(kind, 0, 0, gap * 0.92), i >= first - removed, gap * 0.4))}</g>
      );
    });
  };
  switch (id) {
    case "nilai-tempat":
    case "tambah-puluhan":
    case "kurang-puluhan":
      return first !== undefined && Number.isInteger(first) && first >= 0 && first < 90
        ? bundles(id, first, removed)
        : item(id === "nilai-tempat" ? "pencil" : "book", 0, 0, 56);
    case "menghitung":
      return (
        <>
          <ellipse cx="0" cy="2" rx="73" ry="45" fill="#8adbf5" stroke="#22779a" stroke-width="2" />
          {path("M-45 34q10 4 20 0t20 0t20 0t20 0", white)}
          {many("duck", 31)}
        </>
      );
    case "menjumlah":
      return (
        <>
          {box(-71, -43, 142, 86, white, 12)}
          {box(-66, -36, 132, 74, "#b7eaff", 7)}
          {path("M-60 32l2-13m-2 12 6-6M54 29l5-12", "#278162", 3)}
          {many("fish", 30)}
        </>
      );
    case "mengurangi":
      return (
        <>
          {path("M-69 36H67M-54 36L-66 21", "#865031", 7)}
          <ellipse cx="-62" cy="10" rx="6" ry="11" fill="#36a366" />
          {many("bird", 31)}
        </>
      );
    case "pembagian":
      return (
        <>
          <ellipse rx="67" ry="43" fill={white} stroke={ink} stroke-width={2} />
          <ellipse rx="59" ry="36" fill="#edf9ff" stroke="#7eaac4" stroke-width={1.5} />
          {many("orange", 29)}
        </>
      );
    case "pecahan":
    case "tambah-pecahan":
    case "pecahan-senilai": {
      const parts = id === "pecahan" ? 4 : id === "tambah-pecahan" ? 12 : 8;
      const gap = 124 / (parts / 2);
      const cols = parts / 2;
      const selected = small && first <= parts;
      return (
        <>
          {seq(parts).map((i) => (
            <g key={i}>
              {box(
                -62 + (i % cols) * gap,
                -34 + Math.floor(i / cols) * 34,
                gap,
                34,
                selected && i < first ? (id === "pecahan-senilai" ? "#884931" : "#ff9190") : "#ffdf9b",
                2,
              )}
              {selected &&
                i < first &&
                item(
                  id === "pecahan-senilai"
                    ? "chocolate"
                    : id === "tambah-pecahan" && i >= q.model.values[0]!
                      ? "orange"
                      : "berry",
                  mid(i % cols, cols, gap, 0),
                  i < cols ? -17 : 17,
                  Math.min(27, gap - 3),
                )}
              {selected &&
                removed > 0 &&
                i === 0 &&
                i < first &&
                cross(mid(i % cols, cols, gap, 0), -17, Math.min(gap / 2 - 1, 13))}
            </g>
          ))}
        </>
      );
    }
    case "waktu":
      return (
        <>
          {box(-55, -39, 110, 78, blue, 10)}
          {box(-45, -17, 90, 48, cream, 8)}
          {item("bread", 0, 6, 47)}
          {[-33, -9, 33].map((x) => (
            <circle key={x} cx={x} cy="-28" r={5} fill={white} stroke={ink} stroke-width="2" />
          ))}
        </>
      );
    case "bilangan-negatif":
      if (first !== undefined && Number.isInteger(first) && first >= -5 && first <= 4)
        return (
          <>
            {box(-30, -42, 18, 81, white, 9)}
            {box(-27, -6 - first * 7, 12, 42 + first * 7, blue, 4)}
            <circle cx="-21" cy="34" r="10" fill={blue} stroke={ink} stroke-width="2" />
            {seq(9).map((i) => (
              <g key={i}>
                {path("M-11 " + (-34 + i * 7) + "h" + (i === 4 ? 19 : 8), ink, i === 4 ? 3 : 1.6)}
              </g>
            ))}
            {text("0", 18, 0, 17)}
            {arrow(-57, -6 - first * 7, -36)}
          </>
        );
      return item("cold", 0, 0, 68);
    case "urutan-operasi":
      if (first !== undefined && Number.isInteger(first) && first > 0 && first <= 30) {
        const cols = Math.min(first, Math.ceil(first / Math.ceil(first / 7)));
        const rows = Math.ceil(first / cols);
        const gap = Math.min(136 / cols, 86 / rows, 30);
        const apples = q.model.firstAddend!;
        const perBox = q.model.values[1]!;
        return seq(first).map((i) => {
          const x = mid(i % cols, Math.min(cols, first - Math.floor(i / cols) * cols), gap, 0);
          const y = mid(Math.floor(i / cols), rows, gap, 0);
          const kind = i % perBox < apples ? "apple" : "orange";
          return <g key={i}>{at(x, y, crossed(item(kind, 0, 0, gap * 0.97), i < removed, gap * 0.4))}</g>;
        });
      }
      return (
        <>
          {item("apple", -24, 0, 56)}
          {item("orange", 24, 0, 56)}
        </>
      );
    case "satuan":
      return (
        <>
          {path("M-60-26v60M60-26v60", "#875728", 7)}
          {path("M-60-16H60")}
          {[-36, 0, 36].map((x, i) => (
            <g key={x}>{box(x - 14, -16, 28, 39, [red, blue, mint][i]!, 4)}</g>
          ))}
        </>
      );
    case "persen":
      return (
        <>
          {seq(4).map((i) => (
            <g key={i}>
              {box(-64 + 32 * i, -30, 32, 60, "#e9ba7e", 2)}
              {smallPercent(first) && i < first / 25 && item("carrot", -48 + 32 * i, 0, 31)}
            </g>
          ))}
        </>
      );
    case "desimal":
      return (
        <>
          {box(-34, -42, 68, 84, pale, 5)}
          {first !== undefined && first >= 0 && first <= 1
            ? box(-32, 40 - first * 80, 64, 80 * first, "#6dd3eb", 3)
            : text("?", 0, 9, 28)}
          {seq(9).map((i) => (
            <g key={i}>{path("M-33 " + (-32 + i * 8) + "h13", ink, 1.8)}</g>
          ))}
          {path("M34 -22h15v41H34", ink, 5)}
        </>
      );
    case "luas":
      return many("sticker", 28);
    case "sudut":
      if (first && first > 0 && first <= 360 && first % 90 === 0) {
        return (
          <>
            {seq(4).map((i) => (
              <g key={i} transform={"rotate(" + i * 90 + ")"}>
                <path
                  d="M0 0V-38A38 38 0 0 1 38 0Z"
                  fill={i < first / 90 ? gold : white}
                  stroke={ink}
                  stroke-width="2"
                />
              </g>
            ))}
            {item("cycle", 0, 0, 30)}
          </>
        );
      }
      return item("cycle", 0, 0, 62);
    case "panjang":
    case "keliling":
      if (small && first > 0) {
        const size = Math.min(22, 130 / first);
        return (
          <>
            {item("ribbon", -42, -14, 51)}
            {seq(first).map((i) => (
              <g key={i}>
                {at(
                  mid(i, first, size, 0),
                  20,
                  crossed(
                    box(-size / 2, -12, size, 24, red, 1),
                    i >= first - removed,
                    Math.min(10, size / 2),
                  ),
                )}
              </g>
            ))}
          </>
        );
      }
      return (
        <>
          {path("M-53 9H58", red, 17)}
          {item("ribbon", -39, -6, 66)}
        </>
      );
    case "median":
      return (
        <>
          {item("clock", 0, -8, 65)}
          {seq(5).map((i) => (
            <g key={i}>{box(mid(i, 5, 23, 0) - 9, 26, 18, 15, i === 2 ? gold : white, 3)}</g>
          ))}
        </>
      );
    default:
      if (!topic) throw new Error("Gambar belum ada untuk " + id);
      return dotTopics.has(id) ? many(topic) : item(topic, 0, 0, 69);
  }
}
function smallPercent(first: number | undefined): first is number {
  return first !== undefined && first >= 0 && first <= 100 && first % 25 === 0;
}
export function scissors() {
  return (
    <>
      {[-1, 1].map((x) => (
        <g key={x}>
          {path("M" + -x * 10 + " 7L" + x * 21 + " -24", ink, 4)}
          <circle cx={x * 14} cy="13" r="9" fill={gold} stroke={ink} stroke-width="3" />
        </g>
      ))}
    </>
  );
}
export function changeArt(id: string, amount: number) {
  switch (id) {
    case "menjumlah":
      return (
        <>
          {box(-36, -35, 72, 70, "#baeaff", 15)}
          {box(-33, -41, 66, 10, white, 3)}
          <g transform="scale(-1 1)">{batch("fish", amount, 1, 31)}</g>
        </>
      );
    case "menghitung":
      return <g transform="scale(-1 1)">{batch("duck", amount, 1, 40)}</g>;
    case "mengurangi":
      return batch("bird", amount, 1, 38);
    case "membandingkan":
      return seq(amount).map((i) => (
        <g key={i}>
          {item("ice", mid(i, amount, 39, 0), -17, 40)}
          <g opacity=".56">{item("spoon", mid(i, amount, 39, 0), 19, 32)}</g>
        </g>
      ));
    case "bangun":
      return (
        <>
          {path("M-23 -40V39M-33 39h21", "#79502f", 6)}
          {seq(amount).map((i) => (
            <g key={i}>{item("ribbon", -6, mid(i, amount, 39, 0), 44)}</g>
          ))}
        </>
      );
    case "nilai-tempat":
    case "diskon":
      return batch("pencil", id === "diskon" ? 1 : amount, 3, id === "diskon" ? 54 : 29);
    case "tambah-puluhan":
    case "kurang-puluhan":
      return batch("book", 10, 4, 21);
    case "waktu":
      return (
        <>
          {path("M-26-19q-6-6 0-11t0-11M0-19q-6-6 0-11t0-11M26-19q-6-6 0-11t0-11", "#31749b")}
          {item("bread", 0, 9, 57)}
          {path("M-34 31h68", ink, 4)}
        </>
      );
    case "panjang":
      return scissors();
    case "keliling":
      return (
        <>
          <path
            d="M0 0Q46-52 37-6T0 0Q-46 38-37-6T0 0L15 34 0 23-15 34Z"
            fill={red}
            stroke={ink}
            stroke-width={2.5}
          />
          {box(-8, -9, 16, 18, gold, 5)}
        </>
      );
    case "pecahan":
    case "tambah-pecahan":
    case "pecahan-senilai":
      return (
        <>
          {box(-28, -26, 56, 52, "#ffda8d", 6)}
          {box(-23, -21, 46, 42, id === "pecahan-senilai" ? "#964f31" : "#ff8f93", 5)}
          {item(id === "pecahan-senilai" ? "chocolate" : "berry", 0, 0, 38)}
        </>
      );
    case "sudut":
      return (
        <>
          {path("M-30-23H20V32", ink, 13)}
          {path("M-30-23H20V32", white, 9)}
          {path("M7-17v7h7", ink, 2)}
          {arrow(20, 3, 20, 25)}
          {item("cycle", -27, -23, 34)}
        </>
      );
    case "desimal":
      return <g transform="rotate(-25)">{item("milk", 0, 0, 64)}</g>;
    case "persen":
      return (
        <>
          {box(-27, -40, 54, 80, "#c6eb8f", 5)}
          {item("carrot", 0, 0, 49)}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {item("cold", -12, 0, 68)}
          {arrow(22, 27, 22, -33)}
        </>
      );
    case "median":
      return (
        <>
          {item("clock", -5, 0, 54)}
          {path("M12 0h27", "#b34a16", 4)}
          {arrow(15, 0, 36)}
        </>
      );
    case "urutan-operasi":
      return batch("apple", amount, 1, 41);
    default:
      return batch(targets[id]!, amount, amount === 3 ? 2 : 1, amount === 3 ? 36 : 40);
  }
}
function linkedDrawing(q: Question, first?: number) {
  const { kind, amount } = secondEvent(q);
  const id = q.lessonId;
  const value = first === undefined ? "?" : dailyResult(q, first);
  const outside = ["menghitung", "mengurangi", "bangun", "satuan", "sudut", "persen", "median"].includes(id);
  const toward = kind === "in";
  const sequence = id === "sudut" || id === "waktu" || id === "median";
  if (kind === "copies")
    return (
      <>
        {sky(false)}
        {[71, 217].map((x, i) => (
          <g key={x} data-copy={i}>
            {box(x - 67, 9, 134, 109, white, 14)}
            {id === "volume" ? (
              <>
                {box(x - 48, 23, 96, 57, "#fcce78", 5)}
                {path("M" + x + " 24v55", "#ac6d39", 11)}
                {item("block", x, 51, 45)}
              </>
            ) : (
              <>
                {path("M" + (x - 54) + " 51h108", "#977543", 5)}
                {first !== undefined && Number.isInteger(first) && first > 0 && first <= 5
                  ? batch("button", first, 5, 24, x, 51)
                  : item("button", x, 51, 42)}
              </>
            )}
            {tag(x, 98, value, pale)}
          </g>
        ))}
        {path("M21 122v9H267v-9")}
        {flag(144, 129, "?", 36, cream)}
      </>
    );
  if (kind === "split")
    return (
      <>
        {sky(true)}
        {tag(144, 21, value, pale)}
        {path("M26 49H262", "#916340", 9)}
        {at(144, 51, scissors(), 0.85)}
        {arrow(80, 66, 80, 84)}
        {arrow(208, 66, 208, 84)}
        {path("M24 95H136M152 95H264", "#916340", 9)}
        {tag(80, 121, "? cm")}
        {tag(208, 121, "? cm")}
      </>
    );
  return (
    <>
      {sky(outside)}
      {box(4, 6, 151, 132, "#f6fcff", 17)}
      {box(191, 6, 93, 132, toward ? "#dcf8dc" : "#ffead5", 17)}
      <g data-from-first="">
        {at(79, 56, amountArt(q, first))}
        {tag(79, 118, value, "#d4edff")}
      </g>
      <g data-change={kind}>
        {sequence ? (
          <g class="step-go">{arrow(161, 65, 185)}</g>
        ) : (
          <g class={toward ? "step-come" : "step-go"}>{toward ? arrow(185, 65, 161) : arrow(161, 65, 185)}</g>
        )}
        {at(237, 57, changeArt(id, amount))}
        {tag(237, 118, dailyResult(q, amount), white)}
        {sequence && path("M64 133v6H256v-6", ink, 2)}
      </g>
    </>
  );
}

interface Props {
  q: Question;
  first?: number;
  preview?: boolean;
  explained?: boolean;
  overlay?: ComponentChildren;
}

export default function SecondPicture({ q, first, preview, explained, overlay }: Props) {
  const info = dailyStory(q);
  const event = secondEvent(q);
  const start =
    first === undefined ? info.ask : "Langkah pertama, " + dailyResult(q, first) + " " + info.label + ".";
  return (
    <div class="pair-picture story-picture second-picture" data-topic={q.lessonId}>
      {!preview && !explained && (
        <div class="tale-question">
          <Target topic={q.lessonId} />
          <span>{event.ask}</span>
        </div>
      )}
      <div class="pair-stage">
        <svg
          class="solo-art"
          role="img"
          aria-label={start + " " + event.caption + " " + event.ask}
          viewBox="0 0 288 144"
          text-anchor="middle"
          font-weight="900"
          fill={ink}
        >
          {linkedDrawing(q, first)}
        </svg>
        {overlay}
      </div>
      {!explained && <p class="tale-caption">{event.caption}</p>}
      {preview && (
        <div class="tale-question">
          <Target topic={q.lessonId} />
          <span>{event.ask}</span>
        </div>
      )}
    </div>
  );
}
