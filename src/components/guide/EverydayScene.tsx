import type { DetectiveQuestion } from "../../learning/detective-story";
import { factsFor, factText } from "../../learning/detective-story";
import { opening, type Mark, type Subject } from "../../learning/missing-story";
import type { Point } from "./marked-work";
import { exchange, freeScene } from "./free-marks";
import { badge, token, surroundings, context } from "./DetectivePicture";
import { ink, pale, blue, accent, gold, path, arrow, seq, box, text } from "./MethodArt";
import { face } from "./PairPicture";
import { white, peach, red, cream, mint, at, batch, item, mid, sky } from "./StoryArt";

// The drawing stays in place whether or not its quantity is available.
// Dots and the adjacent numeral name the same count. A picture identifies
// the subject of a fact, not a quantity of one.
function amount(x: number, y: number, label: string | number, dots = false) {
  const n = dots && Number.isInteger(+label) && +label > 0 && +label <= 10 ? +label : 0;
  const cols = Math.min(n, 5);
  const w = n ? 39 + cols * 11 : Math.max(39, 18 + String(label).length * 10.6);
  return (
    <g class="every-count" transform={"translate(" + x + " " + y + ")"}>
      {box(-w / 2, -16, w, 32, white, 10)}
      {text(label, n ? -cols * 5.5 : 0, 7, String(label).length > 7 ? 16 : 19)}
      {seq(n).map((i) => (
        <circle
          key={i}
          cx={mid(i % 5, Math.min(5, n - 5 * Math.floor(i / 5)), 11, 14)}
          cy={n <= 5 ? 0 : i < 5 ? -5.5 : 5.5}
          r={4.25}
          fill={blue}
          stroke={ink}
          stroke-width={1.4}
        />
      ))}
    </g>
  );
}

// A visual key on the previous result and the separate example, never
// a candidate answer on the child's own page.
export function CountKey() {
  return (
    <svg
      class="every-key"
      viewBox="0 0 260 54"
      text-anchor="middle"
      font-weight={900}
      role="img"
      aria-label="Tiga apel juga bisa digambar dengan satu lambang apel, angka tiga dan tiga titik."
    >
      {batch("apple", 3, 3, 32, 52, 27)}
      {arrow(111, 27, 139)}
      {item("apple", 166, 27, 36)}
      {amount(222, 27, 3, true)}
    </svg>
  );
}

// Coordinates belong to the pictured subject. They never change depending
// on which facts are present. A tap in blank space cannot ask for a number.
type Region = [number, number, number, number];
function region(q: DetectiveQuestion): Region {
  const id = q.lessonId;
  switch (id) {
    case "menghitung":
      return [144, 75, 100, 61];
    case "menjumlah":
      return [223, 68, 58, 65];
    case "mengurangi":
      return [70, 74, 64, 64];
    case "membandingkan":
      return [68, 72, 62, 64];
    case "bangun":
      return [172, 63, 83, 59];
    case "nilai-tempat":
      return [229, 74, 54, 65];
    case "tambah-puluhan":
    case "kurang-puluhan":
      return [225, 70, 59, 61];
    case "waktu":
      return [219, 73, 64, 64];
    case "panjang":
      return [145, 68, 86, 62];
    case "perkalian":
      return [215, 72, 65, 62];
    case "pembagian":
    case "faktor":
      return [66, 70, 61, 65];
    case "pecahan":
    case "pecahan-senilai":
    case "persen":
    case "tambah-pecahan":
      return [213, 70, 66, 63];
    case "keliling":
      return [168, 101, 86, 34];
    case "diagram":
      return [72, 74, 65, 63];
    case "luas":
      return [198, 73, 77, 62];
    case "sudut":
      return [83, 71, 76, 65];
    case "satuan":
      return [144, 68, 111, 62];
    case "desimal":
      return [83, 72, 66, 66];
    case "volume":
      return [218, 75, 63, 62];
    case "rata-rata":
      return [144, 64, 46, 59];
    case "perbandingan":
      return [216, 65, 65, 60];
    case "diskon":
      return [78, 72, 72, 67];
    case "bilangan-negatif":
      return [77, 76, 65, 63];
    case "urutan-operasi":
      return [220, 69, 59, 59];
    case "median":
      return [mid(q.model.values.indexOf(q.expected), 5, 56), 66, 27.8, 57];
    default:
      throw Error("Belum ada tempat bertanya untuk " + id);
  }
}

export function everydayPoint(q: DetectiveQuestion, part: Subject): Point {
  const { facts, change } = freeScene(q).unprompted;
  if (part === "opening") {
    const [x, y] = region(q);
    return [x, y + facts];
  }
  const i = part === "change" ? q.clues.side : 1 - q.clues.side;
  return [72 + 144 * i, 184 + change];
}

export function everydayMark(q: DetectiveQuestion, [x, y]: Point, visible: boolean[]): Mark {
  const { facts, change } = freeScene(q).unprompted;
  if (x < 0 || x > 288 || y < 0 || y > 248) return "outside";
  if (y >= facts && y < facts + 144) {
    const [u, v, w, h] = region(q);
    if (Math.abs(x - u) <= w && Math.abs(y - facts - v) <= h) return "opening";
    return x < 7 || x > 281 || y - facts < 5 || y - facts > 139 ? "outside" : "known";
  }
  const i = x < 144 ? 0 : 1;
  const dx = x - (i * 144 + 72),
    dy = y - 144 - change;
  const symbol = Math.abs(dx) <= 36 && dy >= 6 && dy <= 70;
  const amountArea = visible[i] && Math.abs(dx) <= 58 && dy >= 65 && dy < 101;
  const group = q.clues.mode === "teams" && dx >= -67 && dx <= -20 && dy >= 2 && dy <= 56;
  const action =
    (exchange.has(q.lessonId) || contextual.has(q.lessonId)) && dx >= 20 && dx < 68 && dy >= 10 && dy <= 64;
  if (!symbol && !amountArea && !group && !action) return "outside";
  return i === q.clues.side ? "change" : "other";
}
const contextual = new Set([
  "satuan",
  "panjang",
  "waktu",
  "diagram",
  "median",
  "bilangan-negatif",
  "desimal",
  "volume",
  "faktor",
]);
const countable = new Set([
  "menghitung",
  "menjumlah",
  "mengurangi",
  "membandingkan",
  "bangun",
  "nilai-tempat",
  "perkalian",
  "pembagian",
  "diagram",
  "rata-rata",
  "urutan-operasi",
  "perbandingan",
  "luas",
]);
// A clock face with hands can be mistaken for a duration supplied by
// the question. Use an hourglass for elapsed time, in both states.
function duration(x: number) {
  return at(
    x,
    36,
    <>
      <path
        d="M-10-14H10Q10-5 3 0Q10 5 10 14H-10Q-10 5-3 0Q-10-5-10-14Z"
        fill={white}
        stroke={ink}
        stroke-width="2"
      />
      <path d="M-7 -9H7L0 -1Z M-7 11L0 5L7 11Z" fill="#e79617" />
      {path("M-13 -15H13M-13 15H13", ink, 3)}
    </>,
  );
}
export function everydayEvent(q: DetectiveQuestion, hidden: boolean[]) {
  const { facts } = factsFor(q);
  const id = q.lessonId;
  const trade = exchange.has(id);
  return (
    <>
      <rect width="288" height="104" fill={cream} />
      {surroundings(q)}
      {facts.map((f, i) => {
        const other = i !== q.clues.side && !f.badge;
        const x = 72 + i * 144;
        const px = trade || contextual.has(id) ? x - 6 : x;
        return (
          <g key={i} class="detect-item">
            {token(id, other, px, 38, 47)}
            {f.badge && badge(f.badge, x - 48, 23, 32)}
            {id === "waktu" || id === "median"
              ? duration(x + 37)
              : contextual.has(id) && context(id, other, x, 0)}
            {trade && (
              <>
                {face(x + 50, 40, 30, 1)}
                {q.event.kind === "in" ? arrow(x + 31, 40, x + 18) : arrow(x + 18, 40, x + 31)}
              </>
            )}
            {!hidden[i] && amount(x, 82, factText(q, f.amount), countable.has(id))}
          </g>
        );
      })}
    </>
  );
}

function shelf(x: number, y: number) {
  return at(
    x,
    y,
    <>
      {box(-49, -39, 98, 77, peach, 7)}
      {box(-42, -32, 84, 63, cream, 4)}
      {path("M-41 15H41", ink, 3)}
    </>,
  );
}
function oven(x: number, finished: boolean) {
  return at(
    x,
    56,
    <>
      {box(-49, -43, 98, 88, blue, 10)}
      {box(-41, -20, 82, 52, cream, 9)}
      {path("M-31 -30h22M18 -30h2m8 0h2", ink, 5)}
      {item("bread", 0, 5, finished ? 51 : 33)}
    </>,
  );
}
const stripe = (x: number, y: number, n: number) =>
  at(
    x,
    y,
    <>
      {seq(n).map((i) => (
        <g key={i}>{box(mid(i, n, 23, 0) - 10, -10, 20, 20, mint, 3)}</g>
      ))}
    </>,
  );
function basket(x: number) {
  return at(
    x,
    56,
    <>
      <path d="M-45 -8H45L36 29H-36Z" fill={gold} stroke={ink} stroke-width="2.5" />
      {path("M-32 -10Q0 -58 32 -10", ink, 4)}
      {path("M-27 2v14m53-14v14", "#885323", 3)}
    </>,
  );
}
function ruler(x: number, y: number) {
  return at(
    x,
    y,
    <>
      {box(-88, -10, 176, 22, gold, 3)}
      {seq(17).map((i) => (
        <g key={i}>{path("M" + (i * 10 - 80) + " -9v" + (i % 2 ? 6 : 11), ink, 1.8)}</g>
      ))}
    </>,
  );
}

export function everydayOpening(q: DetectiveQuestion, shown: boolean) {
  const [a = 0, b = 0] = q.model.values;
  const d = opening(q),
    id = q.lessonId;
  const value = (x: number, y: number, dots = false, label = d.format(d.value)) =>
    shown ? amount(x, y, label, dots) : null;
  switch (id) {
    case "menghitung":
      return (
        <>
          <rect width="288" height="144" fill="#c2ed95" />
          <path
            d="M12 62Q21 13 110 15T261 49Q293 104 232 125T51 124Q-2 110 12 62Z"
            fill="#97e1ff"
            stroke="#399fc5"
            stroke-width="2"
          />
          {[26, 263].map((x, i) => (
            <g key={x}>
              {path("M" + x + " " + (i ? 112 : 66) + "v-42m-10 21 10 14 10-13", "#2c774d", 4)}
              {path("M" + x + " " + (i ? 72 : 26) + "v-13", "#8a552b", 7)}
            </g>
          ))}
          {path("M49 87q11 8 22 0t22 0m113 -11q11 8 22 0t22 0m-209 33q11 8 22 0t22 0", white, 4)}
          {item("duck", 143, 48, 64)}
          {path("M105 74q13 8 26 0t26 0t26 0", white, 4)}
          {value(144, 105, true)}
        </>
      );
    case "menjumlah":
      return (
        <>
          {box(6, 24, 126, 102, "#96e6ff", 15)}
          {box(5, 16, 128, 12, pale, 5)}
          {path("M14 73q10-19 16 0m79-5q8-15 15 0", "#147b69", 4)}
          {item("fish", 69, 54, 52)}
          {amount(69, 98, a, true)}
          {arrow(164, 63, 140)}
          <path
            d="M199 9H247L235 28Q271 45 268 92Q263 132 223 132Q174 130 178 84Q177 48 211 28Z"
            fill="#c0f4ff"
            stroke={ink}
            stroke-width="2.5"
          />
          {path("M207 27H239", "#a64c2d", 6)}
          {item("fish", 223, 63, 49)}
          {value(223, 106, true)}
        </>
      );
    case "mengurangi":
      return (
        <>
          {sky(true)}
          {path("M22 143L28 79H122M29 80 5 49", "#81512f", 9)}
          <path d="M32 57H106Q88 100 48 73Z" fill={gold} stroke={ink} stroke-width="2" />
          {item("bird", 68, 40, 50)}
          {value(75, 104, true)}
          {arrow(119, 61, 161, 39)}
          {item("bird", 220, 37, 48)}
          {amount(220, 84, b, true)}
        </>
      );
    case "membandingkan":
      return (
        <>
          {sky(false)}
          {item("spoon", 63, 53, 76)}
          {value(66, 110, true)}
          <ellipse cx="213" cy="76" rx="53" ry="12" fill={blue} stroke={ink} stroke-width={2} />
          {item("ice", 212, 52, 62)}
          {amount(212, 110, b, true)}
        </>
      );
    case "bangun":
      return (
        <>
          {sky(true)}
          {path("M2 20H274V140", "#81512f", 6)}
          {box(21, 36, 52, 83, cream, 7)}
          {path("M34 53h26", ink, 3)}
          {text("=", 47, 78)}
          {item("ribbon", 47, 98, 32)}
          <path
            d="M114 20q24 6 54 0t56 0l-12 12q-21 21-37 59Q160 113 132 96Q132 59 114 20Z"
            fill={red}
            stroke={ink}
            stroke-width="2.5"
          />
          {path("M129 28q19 13 20 45M208 25q-33 8-40 36", "#983e28", 3)}
          {value(170, 109, false)}
        </>
      );
    case "nilai-tempat":
      return (
        <>
          {seq(a).map((i) => {
            const x = mid(i, a, 32, 88);
            return (
              <g key={i}>
                {item("pencil", x, 42, 44)}
                {box(x - 15, 52, 30, 36, blue, 4)}
                {text(10, x, 76, 17)}
              </g>
            );
          })}
          {text("pak", 87, 116, 18)}
          {item("pencil", 231, 47, 64)}
          {value(231, 107, true)}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return (
        <>
          {shelf(63, 56)}
          {item("book", 63, 48, 52)}
          {amount(63, 101, a)}
          {path("M169 27h12l12 70h77", ink, 5)}
          {box(188, 37, 82, 55, blue, 7)}
          {[205, 257].map((x) => (
            <circle key={x} cx={x} cy="109" r="10" fill={ink} />
          ))}
          {item("book", 225, 46, 49)}
          {value(226, 81)}
          {id === "tambah-puluhan" ? arrow(165, 67, 126) : arrow(126, 67, 165)}
        </>
      );
    case "waktu":
      return (
        <>
          {oven(66, false)}
          {amount(66, 112, String(a).padStart(2, "0") + ".00")}
          {arrow(128, 61, 159)}
          {oven(219, true)}
          {value(219, 112)}
        </>
      );
    case "panjang":
      return (
        <>
          <path
            d="M51 53Q36 16 76 12Q116 4 118 36L239 35L228 48L239 62H71Q54 63 51 53Z"
            fill={red}
            stroke={ink}
            stroke-width="2.5"
          />
          {path("M64 39q0-18 17-15q18 1 15 14q-3 14-17 5M117 48H208", cream, 5)}
          {ruler(145, 78)}
          {value(145, 116)}
        </>
      );
    case "perkalian":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>
              {box(11, mid(i, a, 24, 71) - 9, 95, 18, peach, 6)}
              {path("M20 " + mid(i, a, 24, 71) + "h77", cream, 4)}
            </g>
          ))}
          {path("M116 40h7v60h-7", ink, 2)}
          {arrow(128, 70, 151)}
          {item("bread", 212, 35, 50)}
          {box(179, 56, 66, 10, peach, 5)}
          {value(212, 88, true)}
          {text("tiap baki", 212, 125, 17)}
        </>
      );
    case "pembagian":
    case "faktor": {
      const n = a / q.expected,
        buttons = id === "faktor";
      return (
        <>
          {basket(66)}
          {item(buttons ? "button" : "orange", 66, 51, 46)}
          {value(66, 109, true)}
          {arrow(119, 70, 150)}
          {seq(n).map((i) => {
            const x = i % 2 ? 248 : 184,
              y = mid(Math.floor(i / 2), Math.ceil(n / 2), 43, 72);
            return buttons ? (
              <g key={i}>{box(166, mid(i, n, 24, 72) - 10, 106, 19, pale, 4)}</g>
            ) : (
              <g key={i}>
                <ellipse
                  cx={x}
                  cy={y}
                  rx={27}
                  ry={18}
                  fill={i === 0 ? blue : cream}
                  stroke={ink}
                  stroke-width={2}
                />
                <ellipse cx={x} cy={y} rx="18" ry="10" fill={white} stroke={ink} stroke-width="1.6" />
              </g>
            );
          })}
        </>
      );
    }
    case "pecahan":
    case "pecahan-senilai":
    case "persen": {
      const garden = id === "persen",
        half = id === "pecahan-senilai";
      return (
        <>
          {box(10, 7, 117, 104, garden ? mint : peach, 13)}
          {seq(4).map((i) => (
            <g key={i}>{box(20 + 48 * (i % 2), 16 + 43 * Math.floor(i / 2), 48, 43, white, 1)}</g>
          ))}
          {half && <g stroke-dasharray="4 5">{path("M44 16V102M92 16V102", accent, 2)}</g>}
          {text(garden ? "100%" : half ? "8 bagian" : "4 bagian", 68, 133, 17)}
          {garden ? (
            <>
              {path("M163 66q38 10 100 0M168 75q40 11 90 0", "#975a24", 5)}
              {item("carrot", 213, 41, 60)}
            </>
          ) : (
            <>
              {box(167, 23, 92, 55, cream, 15)}
              {item(half ? "chocolate" : "berry", 213, 50, 54)}
            </>
          )}
          {value(213, 106)}
        </>
      );
    }
    case "tambah-pecahan":
      return (
        <>
          {box(10, 16, 268, 64, peach, 12)}
          {seq(12).map((i) => (
            <g key={i}>{path("M" + (23 + i * 22) + " 22v10", cream, 4)}</g>
          ))}
          {item("berry", 71, 54, 44)}
          {item("orange", 213, 54, 44)}
          {amount(71, 109, a + "/12")}
          {value(213, 109)}
        </>
      );
    case "keliling":
      return (
        <>
          {box(90, 7, 155, 72, peach, 4)}
          {box(98, 14, 139, 58, pale, 4)}
          {face(167, 45, 48, 1)}
          {path("M75 6v73M69 6h12M69 79h12", ink, 2)}
          {text(b + " cm", 35, 50, 17)}
          {path("M91 89H244M91 84V94M244 84V94", ink, 2)}
          {value(168, 116)}
        </>
      );
    case "diagram":
      return (
        <>
          {sky(false)}
          {text("07.00", 72, 44, 18)}
          {item("juice", 72, 69, 44)}
          {text("12.00", 216, 44, 18)}
          {item("juice", 216, 69, 44)}
          {value(72, 111, true, String(a))}
          {amount(216, 111, b, true)}
        </>
      );
    case "luas":
      return (
        <>
          {stripe(67, 63, a)}
          {text("1 cm²", 67, 104, 17)}
          {arrow(130, 61, 153)}
          {box(164, 12, 105, 77, blue, 6)}
          {item("sticker", 215, 48, 52)}
          {value(215, 112)}
        </>
      );
    case "sudut":
      return (
        <>
          {sky(true)}
          {item("cycle", 78, 54, 78)}
          {path("M171 38h68v45", ink, 6)}
          {path("M220 38v19h19", accent, 3)}
          {arrow(239, 71, 239, 90)}
          {text("90°", 197, 84, 19)}
          {value(78, 111)}
        </>
      );
    case "satuan":
      return (
        <>
          {sky(true)}
          {path("M22 15V143M266 15V143", "#884b2a", 8)}
          {path("M23 26Q144 72 265 26", "#884b2a", 5)}
          <path
            d="M114 51l15-6h31l15 6l-7 15l-5-2v21h-38V64l-5 2Z"
            fill={peach}
            stroke={ink}
            stroke-width="2"
          />
          {path("M131 38v15M159 38v15", ink, 4)}
          {value(144, 109)}
        </>
      );
    case "desimal":
      return (
        <>
          {item("milk", 80, 48, 90)}
          {value(80, 112)}
          {box(185, 37, 70, 91, pale, 7)}
          {seq(11).map((i) => (
            <g key={i}>{path("M186 " + (39 + i * 8.6) + "h" + (i % 5 === 0 ? 25 : 13), ink, 2)}</g>
          ))}
          {text("1 L", 219, 28, 19)}
        </>
      );
    case "volume":
      return (
        <>
          {seq(b).map((i) => (
            <g key={i}>{batch("block", a, a, Math.min(26, 131 / a), 73, mid(i, b, 24, 57))}</g>
          ))}
          {text("1 cm³", 73, 130, 17)}
          <path d="M175 32L213 12L260 28V76L219 89L175 74Z" stroke={ink} stroke-width="2" fill={peach} />
          {path("M175 32L219 47L260 28M219 47V89M194 22L240 37", ink, 2)}
          {value(218, 114)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {q.model.values.map((n, i) => {
            const x = mid(i, 3, 94);
            return (
              <g key={i}>
                {face(x, 26, 42, i)}
                {item("marble", x, 61, 34)}
                {(i !== 1 || shown) && amount(x, 98, n, true)}
                {box(x - 24, 120, 48, 14, blue, 6)}
                {i < 2 && text("=", x + 47, 133)}
              </g>
            );
          })}
        </>
      );
    case "perbandingan":
      return (
        <>
          {batch("juice", a, 5, 25, 69, 28)}
          {arrow(69, 47, 69, 71)}
          {batch("orange", b, 4, 30, 69, 101)}
          {face(187, 44, 45, 1)}
          {item("juice", 232, 45, 49)}
          {value(217, 102)}
        </>
      );
    case "diskon":
      return (
        <>
          {item("bag", 78, 52, 90)}
          {value(78, 115)}
          <path d="M163 56L184 35H272V86H184L163 66Z" fill={gold} stroke={ink} stroke-width={2} />
          <circle cx="181" cy="60" r="6" fill={white} stroke={ink} stroke-width="2" />
          {text("−25%", 230, 68, 22)}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {box(38, 6, 81, 90, pale, 11)}
          {path("M38 38h81M51 53v20", ink, 3)}
          {item("cold", 86, 64, 45)}
          {value(78, 117)}
          {arrow(170, 21, 170, 119)}
          {text(a - b + "°C", 228, 77, 24)}
        </>
      );
    case "urutan-operasi": {
      const apples = q.model.firstAddend!;
      return (
        <>
          {box(10, 10, 120, 124, cream, 13)}
          {batch("apple", apples, 3, 27, 70, 41)}
          {batch("orange", b - apples, 4, 24, 70, 98)}
          {path("M196 27V16h45v11", ink, 4)}
          {box(165, 27, 107, 58, peach, 9)}
          {path("M166 48H271", ink, 2)}
          {box(212, 43, 14, 12, gold, 2)}
          {value(218, 111)}
        </>
      );
    }
    case "median":
      return (
        <>
          <rect width="288" height="144" fill={pale} />
          <path d="M0 58H288V126H0Z" fill="#ffd7b4" />
          {q.model.values.map((n, i) => {
            const x = mid(i, 5, 56);
            return (
              <g key={i}>
                {face(x, 35, 40, i)}
                {i < 4 && path("M" + (x + 28) + " 58v67", white, 3)}
                {(shown || n !== q.expected) && amount(x, 86, n)}
              </g>
            );
          })}
          {text("detik", 144, 139, 16)}
        </>
      );
    default:
      throw Error("Belum ada gambar untuk " + id);
  }
}
