import { seq, path, text, ink, blue, gold, box, dot, pale, accent, arrow, cross } from "./MethodArt";
import {
  batch,
  child,
  cream,
  flag,
  item,
  mid,
  mint,
  narrator,
  peach,
  red,
  sky,
  white,
  at,
  type Thing,
} from "./StoryArt";
import { busPeople, seated, pondPoint, cakePieces, distribution, pictureMarks } from "./marked-work";
import { face, cubes } from "./PairPicture";
import type { ReasonScene } from "./reason-scene";

// The piles at the top are the initial amounts. Only the bowls after
// redistribution are equal, even when one initial amount is hidden.
export function equalShares() {
  return (
    <g>
      {seq(3).map((i) => {
        const u = mid(i, 3, 93);
        return (
          <g key={i}>
            {face(u, 94, 43, i)}
            <path
              d={"M" + (u - 24) + " 120h48q-3 18-24 18t-24-18Z"}
              fill={blue}
              stroke={ink}
              stroke-width={2}
            />
            {i < 2 && text("=", u + 46, 136, 22)}
          </g>
        );
      })}
    </g>
  );
}

function sign(kind: Thing, value: string | number) {
  return (
    <>
      {item(kind, 0, -13, 61)}
      {flag(0, 30, value, 126, cream, 19)}
    </>
  );
}
function picture(left: Thing, right: Thing) {
  return (
    <>
      {item(left, -48, 0, 53)}
      {arrow(-12, 0, 12)}
      {item(right, 48, 0, 53)}
    </>
  );
}

function banner(n: number) {
  const pts =
    n === 5
      ? "144,6 207,50 182,113 106,113 81,50"
      : n === 3
        ? "144,8 205,102 83,102"
        : "87,19 201,19 201,102 87,102";
  return (
    <g data-flag="">
      <polygon points={pts} fill="#ff916f" stroke={ink} stroke-width={3.5} stroke-linejoin="round" />
      {dot(144, 65, 34, cream)}
      {path("M134 65q10 14 20 0 M138 59v1 M150 59v1", ink, 2.8)}
    </g>
  );
}

function pack(x: number, y: number) {
  return at(
    x,
    y,
    <>
      {seq(10).map((i) => (
        <g key={i}>
          {item("pencil", -15 + (i % 5) * 7 + Math.floor(i / 5) * 3, Math.floor(i / 5) * 8 - 9, 30)}
        </g>
      ))}
      {box(-20, -6, 40, 31, blue, 4)}
      {text("10", 0, 16, 18)}
    </>,
  );
}
function toast(n: number, covered: number, fruit = 0, halves = false) {
  const dx = n === 4 ? 52 : n === 8 ? 46 : 39;
  return (
    <>
      {box(144 - (dx * n) / 4 - 8, 14, (dx * n) / 2 + 16, 116, "#fff7df", 14)}
      {cakePieces(n).map(({ at: [x, y] }, i) => (
        <g key={i} data-topping={i < covered ? "first" : i < covered + fruit ? "second" : "none"}>
          {box(
            x - dx / 2,
            y - 25,
            dx,
            50,
            i < covered
              ? n === 4
                ? "#ff9992"
                : n === 8
                  ? "#ab633d"
                  : white
              : i < covered + fruit
                ? cream
                : "#ffdb92",
            3,
          )}
          {n === 12 && i < covered + fruit && item(i < covered ? "berry" : "orange", x, y, 36)}
          {n === 4 && i < covered && item("berry", x, y, 31)}
          {n === 8 && i < covered && path(`M${x - 14} ${y + 10}l28-23`, "#ffe0a3", 4)}
        </g>
      ))}
      {halves &&
        [98, 190].map((x) => (
          <g key={x} stroke-dasharray="6 5">
            {path(`M${x} 21V122`, white, 2.5)}
          </g>
        ))}
    </>
  );
}
function firstScene(s: ReasonScene) {
  const {
    topic,
    values: [a = 0, b = 0],
    basePrice,
  } = s;
  switch (topic) {
    case "menghitung":
      return (
        <>
          {path("M-71 26q17 9 33 0t33 0t33 0t33 0", accent, 4)}
          {item("duck", -3, -3, 77)}
        </>
      );
    case "menjumlah":
      return (
        <>
          {box(-73, -38, 146, 76, pale, 12)}
          {batch("fish", a, 3, 38)}
        </>
      );
    case "mengurangi":
      return (
        <>
          {path("M-74 39H74", "#774832", 6)}
          {batch("bird", a, 4, 34)}
        </>
      );
    case "membandingkan":
      return batch("ice", b, 5, 31);
    case "bangun":
      return <g transform="scale(.84) translate(-144 -58)">{banner(a)}</g>;
    case "nilai-tempat":
      return (
        <>
          {batch("pencil", 10, 5, 20, -34, 0)}
          {arrow(18, 0, 36)}
          {at(58, 0, pack(0, 0), 0.8)}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return sign("book", a);
    case "waktu":
      return sign("bread", a + ".00");
    case "panjang":
      return picture("ribbon", "bag");
    case "perkalian":
      return (
        <>
          {box(-64, -47, 128, 94, peach, 13)}
          {batch("bread", b, 2, 43)}
        </>
      );
    case "pembagian":
    case "faktor":
      return batch(
        topic === "faktor" ? "button" : "orange",
        a,
        Math.min(5, Math.ceil(a / Math.ceil(a / 5))),
        Math.min(34, 150 / Math.min(5, a), 96 / Math.ceil(a / 5)),
      );
    case "pecahan":
      return <g transform="scale(.85) translate(-144 -72)">{toast(4, 0)}</g>;
    case "pecahan-senilai":
      return (
        <>
          {seq(4).map((i) => (
            <g key={i} data-quarter={i < a ? "covered" : "plain"}>
              {box(
                -74 + (i % 2) * 74,
                -45 + Math.floor(i / 2) * 45,
                74,
                45,
                i < a ? "#ab633d" : "#ffdb92",
                2,
              )}
              {i < a && path(`M${-53 + (i % 2) * 74} ${-12 + Math.floor(i / 2) * 45}l30-22`, "#ffe0a3", 4)}
            </g>
          ))}
        </>
      );
    case "keliling":
      return (
        <>
          {box(-66, -37, 92, 74, pale, 0)}
          {child(-26, -6, 1, 0.6)}
          {item("ribbon", 49, 18, 48)}
        </>
      );
    case "diagram":
      return (
        <>
          {item("juice", -37, 0, 72)}
          {arrow(2, 0, 22)}
          {box(32, -18, 36, 36, blue, 6)}
        </>
      );
    case "luas":
      return (
        <>
          {item("book", -21, 2, 92)}
          {box(23, -29, 42, 42, mint, 3)}
          {text("1 cm²", 43, 34, 18)}
        </>
      );
    case "sudut":
      return (
        <>
          {path("M-70 29H70", accent, 3)}
          {item("cycle", 0, -6, 84)}
        </>
      );
    case "satuan":
      return (
        <>
          {path("M-64-31V44M64-31V44", "#895734", 6)}
          {path("M-65-20H65")}
          {seq(a).map((i) => (
            <g key={i}>{box(mid(i, a, 128 / a, 0) - 10, -20, 20, 39, [red, blue, cream, gold][i % 4]!, 3)}</g>
          ))}
        </>
      );
    case "desimal":
      return sign("milk", "1 L");
    case "tambah-pecahan":
      return <g transform="scale(.62) translate(-144 -72)">{toast(12, 0)}</g>;
    case "volume":
      return sign("block", "1 cm³");
    case "persen":
      return (
        <>
          {seq(4).map((i) => (
            <g key={i}>{box(-68 + 34 * i, -27, 34, 54, "#dbad75", 3)}</g>
          ))}
          {text("100%", 0, 43, 18)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {seq(3).map((i) => (
            <g key={i}>
              {face(mid(i, 3, 50, 0), -19, 46, i)}
              {batch("marble", s.values[i]!, 3, 15, mid(i, 3, 50, 0), 25)}
            </g>
          ))}
        </>
      );
    case "perbandingan":
      return (
        <>
          {batch("juice", a, 5, 29, 0, -30)}
          {arrow(0, -9, 0, 9)}
          {batch("orange", b, 5, 29, 0, 31)}
        </>
      );
    case "diskon":
      return sign("bag", "Rp" + basePrice!.toLocaleString("id-ID"));
    case "bilangan-negatif":
      return sign("cold", a + "°C");
    case "urutan-operasi":
      return (
        <>
          {box(-69, -44, 138, 88, "#dcf5ff", 13)}
          {batch("apple", a, 5, 25, 0, -19)}
          {batch("orange", b, 5, 25, 0, 19)}
        </>
      );
    case "median":
      return (
        <>
          {item("clock", 0, -19, 58)}
          {seq(5).map((i) => (
            <g key={i}>{face(mid(i, 5, 30, 0), 26, 31, i)}</g>
          ))}
        </>
      );
  }
}

function pond(n: number, seed: number) {
  const here = seated(n, seed);
  return (
    <>
      <rect width="288" height="144" fill="#bde8a5" />
      <path
        d="M30 0Q14 32 25 62T24 144H264Q272 103 264 65T260 0"
        fill="#90def5"
        stroke="#239abd"
        stroke-width="2"
      />
      {[9, 279].map((x, i) => (
        <g key={i} transform={`translate(${x} ${i ? 123 : 49})`}>
          {path("M0 0V-29M0 0L-7-18M0 0L7-18", "#30765b", 3)}
          {path("M0-26V-34", "#ac683a", 6)}
        </g>
      ))}
      {seq(9).map((i) => {
        const [x, y] = pondPoint(i);
        return (
          <g key={i} class="tale-bob">
            {here.includes(i) ? (
              path(`M${x - 20} ${y + 17}q10 3 19 0t20 0`, white, 2.3)
            ) : (
              <ellipse cx={x} cy={y + 4} rx="23" ry="12" fill="#64bc79" />
            )}
            {item(here.includes(i) ? "duck" : "frog", x, y - 2, here.includes(i) ? 41 : 33)}
          </g>
        );
      })}
    </>
  );
}

function fishTank(a: number, b: number, unprompted?: boolean) {
  return (
    <>
      {box(5, 10, 166, 125, white, 12)}
      {box(10, 23, 156, 106, "#a9ebff", 9)}
      {path("M22 123q6-26-1-39m2 31 14-16M142 123q-2-19 8-33m-7 24-8-11", "#317e50", 5)}
      {busPeople(a).map(({ at: [x, y] }, i) => (
        <g key={i}>{item("fish", x, y, Math.min(39, 146 / a))}</g>
      ))}
      <path
        d="M242 11l-8-9h29l-7 10Q286 16 286 34V87Q286 108 249 108T212 87V34Q212 16 242 11Z"
        fill="#c3f4ff"
        stroke={ink}
        stroke-width="2"
      />
      {path("M239 11h19", ink, 3.8)}
      {!unprompted && flag(85, 93, "?", 39, white)}
      <g class="tale-left">{arrow(205, 68, 177)}</g>
      <g data-arrive="">
        {busPeople(b, true).map(({ at: [x, y] }, i) => (
          <g key={i}>{item("fish", x, y + 6, 28)}</g>
        ))}
      </g>
    </>
  );
}
function flight(a: number, b: number, unprompted?: boolean) {
  return (
    <>
      {sky(true)}
      {path("M0 68L168 66 M6 66L34 99M130 66 151 83", "#7f5233", 9)}
      <g data-stay="">
        {busPeople(a - b).map(({ at: [x, y] }, i) => (
          <g key={i}>{item("bird", x, y, Math.min(44, 150 / (a - b)))}</g>
        ))}
      </g>
      <g class="tale-right">{arrow(173, 42, 209, 21)}</g>
      <g data-leave="">
        {busPeople(b, true).map(({ at: [x, y] }, i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(-1 1)`}>
            {item("bird", 0, 0, 31)}
            {path("M-2 2Q-14-15 0-19", accent, 3)}
          </g>
        ))}
      </g>
      {!unprompted && flag(86, 91, "?", 37, white)}
      {unprompted ? (
        <>
          {path("M11 102v7h266v-7")}
          {flag(227, 109, a, 41, cream)}
        </>
      ) : (
        <>
          {path("M8 118v10H280v-10")}
          {flag(144, 125, a, 40, cream)}
        </>
      )}
    </>
  );
}
// Each run of ten book spines shares a colour. The label sits in a
// separate strip so it cannot hide a book, including on the fullest shelf.
function books(n: number, left: number, top: number, dx: number, cols: number, where: string) {
  return seq(n).map((i) => {
    const row = Math.floor(i / cols);
    const x = left + (i % cols) * dx + Math.floor((i % cols) / 10) * 4;
    const y = top + row * 12 + (where === "shelf" ? (row >= 2 ? 45 : 0) : 0);
    return (
      <g key={i} data-book={where}>
        <rect
          x={x}
          y={y}
          width={dx - 0.65}
          height={11}
          rx={1}
          fill={[blue, gold, mint, red][Math.floor(i / 10) % 4]}
          stroke={ink}
          stroke-width=".7"
        />
        <path d={`M${x + 1} ${y + 8}h${dx - 2.7}`} stroke={ink} stroke-width=".9" />
      </g>
    );
  });
}
function library(a: number, b: number, out: boolean) {
  return (
    <>
      {box(7, 6, 132, 129, "#ffcb88", 5)}
      {box(15, 13, 116, 112, cream, 3)}
      {path("M15 54H131M15 85H131M15 115H131", "#ad6f41", 3)}
      {books(a, 18, 17, 5.42, 20, "shelf")}
      {flag(73, 70, a, 58, white, 21)}
      {path("M202 48H212L218 101H282", ink, 4)}
      {box(216, 20, 68, 74, blue, 5)}
      {books(b, 220, 24, 6.1, 10, "cart")}
      {[230, 269].map((x) => (
        <g key={x}>{dot(x, 109, 13, ink)}</g>
      ))}
      {flag(250, 73, b, 50)}

      <g class={out ? "tale-right" : "tale-left"}>{out ? arrow(148, 66, 207) : arrow(207, 66, 148)}</g>
    </>
  );
}
function oven(a: number, b: number) {
  return (
    <>
      {[a, b].map((time, i) => (
        <g key={i}>
          {box(i ? 171 : 7, 6, 110, 112, "#89c1e4", 14)}
          {box(i ? 178 : 14, 18, 96, 55, cream, 6)}
          {item("bread", i ? 226 : 62, 45, i ? 65 : 40)}
          {box(i ? 173 : 9, 79, 106, 34, ink, 5)}
          {text(String(time).padStart(2, "0") + ".00", i ? 226 : 62, 104, 24, white)}
        </g>
      ))}
      {arrow(127, 66, 162)}
      {item("clock", 144, 31, 36)}
      {path("M62 121v10h164v-10", accent, 2.6)}
    </>
  );
}
function preparedFood(s: ReasonScene) {
  const rows = s.topic === "faktor",
    { food, recipients } = distribution(s);
  return (
    <>
      {box(3, 2, 282, 57, cream, 18)}
      {food.map(({ at: [x, y] }, i) => (
        <g key={i} data-share="">
          {item(rows ? "button" : "orange", x, y, 25)}
        </g>
      ))}
      {arrow(144, 62, 144, 79)}
      {recipients.map(({ at: [x, y] }, i) => (
        <g key={i} data-recipient="">
          {rows ? (
            box(59, y - 29 / recipients.length + 1, 170, 58 / recipients.length - 2, white, 3)
          ) : (
            <>
              {dot(x, 107, 47, s.unprompted && i !== 0 ? cream : blue)}
              {dot(x, 107, 36, white)}
              {!s.unprompted && text("?", x, 143, 14)}
            </>
          )}
        </g>
      ))}
      {!s.unprompted && rows && text("?", 249, recipients[0]!.at[1] + 6, 20)}
    </>
  );
}
function rectangle(a: number, b: number, edge: boolean) {
  const x = 149 - a * 12.5,
    y = 64 - b * 12.5;
  return (
    <>
      {edge ? (
        <>
          {box(x, y, a * 25, b * 25, "#d2eeff", 0)}
          <g transform={`translate(149 64) scale(${Math.min(a, b) * 0.21})`}>{child(0, -6, 2, 0.86)}</g>
          {path(`M${x} ${y}h${a * 25}v${b * 25}h-${a * 25}Z`, ink, 9)}
          {path(`M${x} ${y}h${a * 25}v${b * 25}h-${a * 25}Z`, gold, 5)}
          {seq(a).map((i) => (
            <g key={i}>
              {dot(x + i * 25, y, 6, white)}
              {dot(x + (i + 1) * 25, y + b * 25, 6, white)}
            </g>
          ))}
          {seq(b).map((i) => (
            <g key={i}>
              {dot(x, y + (i + 1) * 25, 6, white)}
              {dot(x + a * 25, y + i * 25, 6, white)}
            </g>
          ))}
          {item("ribbon", 31, 108, 45)}
        </>
      ) : (
        <>
          {box(x - 16, y - 9, 25 * a + 24, 25 * b + 17, blue, 6)}
          {seq(b).map((i) => (
            <g key={i}>{path(`M${x - 22} ${y + 12 + i * 25}h15`, ink, 4)}</g>
          ))}
          {seq(a * b).map((i) => (
            <g key={i}>{box(x + (i % a) * 25, y + Math.floor(i / a) * 25, 25, 25, mint, 3)}</g>
          ))}
        </>
      )}
      {text(b + " cm", x - (edge ? 31 : 48), 69, 15)}
      {text(a + " cm", 149, y + b * 25 + (edge ? 22 : 26), 15)}
    </>
  );
}

function display(s: ReasonScene, seed: number) {
  const {
    topic,
    values: [a = 0, b = 0, c = 0],
  } = s;
  switch (topic) {
    case "menghitung":
      return pond(a, seed);
    case "menjumlah":
      return fishTank(a, b, !!s.unprompted);
    case "mengurangi":
      return flight(a, b, !!s.unprompted);
    case "membandingkan":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{item("spoon", 17 + 30 * i, 30, 43)}</g>
          ))}
          {path("M4 70H282", "#89aec9", 2)}
          {seq(b).map((i) => (
            <g key={i}>{item("ice", 17 + 30 * i, 109, 32)}</g>
          ))}
          {!s.unprompted && arrow(17, 56, 17, 84)}
          {!s.unprompted && path(`M${3 + a * 30} 31h${(b - a) * 30 - 2}`, accent, 1.8)}
          {!s.unprompted && text("?", 2 + (a + b) * 15, 23, 19)}
        </>
      );
    case "bangun":
      return (
        <>
          {sky(true)}
          {path("M9 8H279", "#81513a", 3)}
          {a === 4 && path("M87 9V18M201 9V18", ink, 3)}
          {banner(a)}
          {s.unprompted ? (
            <>
              {box(9, 34, 52, 82, cream, 9)}
              {path("M19 49h32", ink, 4)}
              {text("=", 35, 75, 23)}
              {item("ribbon", 35, 94, 36)}
            </>
          ) : (
            item("ribbon", 37, 76, 46)
          )}
          {!s.unprompted && arrow(49, 59, a === 3 ? 106 : 80, a === 3 ? 53 : 43)}
          {!s.unprompted &&
            (a === 3
              ? path("M144 8L83 102", gold, 5)
              : a === 4
                ? path("M87 19V102", gold, 5)
                : path("M81 50L106 113", gold, 5))}
        </>
      );
    case "nilai-tempat":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>{pack(mid(i, a, 46), 37)}</g>
          ))}
          {path("M14 73H274", "#a0bfd4", 2)}
          {seq(b).map((i) => (
            <g key={i}>{item("pencil", mid(i, b, 46), 108, 49)}</g>
          ))}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return library(a, b, topic === "kurang-puluhan");
    case "waktu":
      return oven(a, b);
    case "panjang":
      return (
        <>
          {box(2, 65, 284, 61, "#ffdb87", 6)}
          {seq(13).map((i) => (
            <g key={i}>
              {path(`M${12 + i * 22} 66v20`)}
              {text(i, 12 + i * 22, 108, 14)}
            </g>
          ))}
          {text("cm", 256, 140, 14)}
          {box(56, 25, a * 22, 25, "#ff8884", 1)}
          {path(`M59 37h${22 * a - 6}`, cream, 4)}
          {[56, 56 + a * 22].map((x) => (
            <g key={x} stroke-dasharray="3 4">
              {path(`M${x} 15V65`, accent, 2)}
            </g>
          ))}
        </>
      );
    case "perkalian":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>
              {box(mid(i, a, 46) - 21, 72 - b * 16.5, 42, b * 33, peach, 6)}
              {seq(b).map((j) => (
                <g key={j}>{item("bread", mid(i, a, 46), mid(j, b, 33, 72), 37)}</g>
              ))}
            </g>
          ))}
        </>
      );
    case "pembagian":
    case "faktor":
      return preparedFood(s);
    case "pecahan":
      return toast(4, a);
    case "pecahan-senilai":
      return toast(8, 2 * a, 0, true);
    case "tambah-pecahan":
      return toast(12, a, c);
    case "keliling":
    case "luas":
      return rectangle(a, b, topic === "keliling");

    case "diagram":
      return (
        <>
          {[a, b].map((n, j) => (
            <g key={j}>
              {dot(20, 15 + j * 59, 20, gold)}
              {!j && box(5, 15, 30, 10, pale, 1, pale)}
              {text(j ? "12.00" : "07.00", 64, 21 + j * 59, 16)}
              {seq(n).map((i) => (
                <g key={i} data-sale="">
                  {box(7 + i * 31, 26 + j * 59, 30, 34, j ? mint : blue, 2)}
                  {item("juice", 22 + i * 31, 43 + j * 59, 31)}
                </g>
              ))}
            </g>
          ))}
          {!s.unprompted && (
            <g data-gap-band="">
              {path(`M${7 + a * 31} 122v10h${(b - a) * 31}v-10`, accent, 2.5)}
              {text("?", 7 + b * 31 + 13, 139, 20)}
            </g>
          )}
        </>
      );
    case "sudut": {
      const coords = [
        [32, 32],
        [214, 32],
        [214, 114],
        [74, 114],
        [74, 60],
      ];
      const points = coords.slice(0, b + 2);
      return (
        <>
          {box(1, 1, 286, 142, "#cff1ba", 13, "#cff1ba")}
          <polyline
            points={points.join(" ")}
            stroke={ink}
            stroke-width={23}
            fill="none"
            stroke-linejoin="round"
          />
          <polyline
            points={points.join(" ")}
            stroke={white}
            stroke-width={18}
            fill="none"
            stroke-linejoin="round"
          />
          {points.slice(1).map(([x, y], i) => {
            const [u = 0, v = 0] = points[i]!;
            return (
              <g key={i}>
                {arrow(u + 0.43 * (x! - u), v + 0.43 * (y! - v), u + 0.68 * (x! - u), v + 0.68 * (y! - v))}
              </g>
            );
          })}
          {item("cycle", 28, 31, 40)}
          {dot(points.at(-1)![0]!, points.at(-1)![1]!, 17, red)}
        </>
      );
    }
    case "satuan":
      return (
        <>
          {sky(true)}
          {path("M16 39V143M272 39V143", "#865539", 7)}
          {path("M16 60H272", ink, 4)}
          {seq(a + 1).map((i) => (
            <g key={i}>{dot(16 + (256 * i) / a, 60, 10, gold)}</g>
          ))}
          {seq(a).map((i) => {
            const x = 16 + (256 * (i + 0.5)) / a;
            return (
              <g key={i}>
                {box(x - 17, 60, 34, 44, [red, blue, cream, gold][i % 4]!, 3)}
                {text("1 m", x, 49, 15)}
              </g>
            );
          })}
          {!s.unprompted && path("M16 119v9H272v-9")}
          {!s.unprompted && flag(144, 125, "? cm", 63)}
        </>
      );
    case "desimal":
      return (
        <>
          {item("milk", 44, 73, 71)}
          {path("M181 31h37v71h-37", ink, 11)}
          {path("M181 31h37v71h-37", white, 6)}
          {box(108, 26, 73, 108, white, 4)}
          {box(110, 133 - a * 10, 69, a * 10, "#6dd3eb", 0, "#6dd3eb")}
          {seq(11).map((i) => (
            <g key={i}>{path(`M108 ${133 - i * 10}h18`, ink, 1.7)}</g>
          ))}
          {text("1 L", 144, 21, 18)}
          {text("0", 93, 139, 16)}
          {arrow(203, 133 - a * 10, 189, 133 - a * 10)}
          {!s.unprompted && text("0,?", 252, 72, 24)}
        </>
      );
    case "volume":
      return (
        <>
          {box(2, 2, 284, 140, "#ebf8ff", 14, "#abc9dc")}
          {item("block", 26, 28, 31)}
          {text("1 cm³", 29, 57, 15)}
          {cubes(a, b, c)}
        </>
      );
    case "persen":
      return (
        <>
          {path("M26 25V14H250V25")}
          {flag(138, 16, "100%", 75)}
          {seq(4).map((i) => (
            <g key={i}>
              {box(26 + i * 56, 33, 56, 78, i < a ? "#c6eb8f" : "#efc394", 6)}
              {i < a
                ? item("carrot", 54 + i * 56, 72, 48)
                : seq(4).map((r) => <g key={r}>{path(`M${36 + i * 56} ${49 + r * 15}h36`, "#ae7146", 3)}</g>)}
            </g>
          ))}
          {!s.unprompted && text("?%", 137, 137, 21)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {s.values.map((n, i) => (
            <g key={i}>
              {box(mid(i, 3, 93) - 44, 3, 88, 65, white, 11)}
              {batch("marble", n, 4, 21, mid(i, 3, 93), 34)}
              {!s.unprompted && face(mid(i, 3, 93), 94, 44, i)}
              {!s.unprompted && text("?", mid(i, 3, 93), 138, 20)}
            </g>
          ))}
          {s.unprompted ? (
            equalShares()
          ) : (
            <>
              {text("=", 97, 137, 20)}
              {text("=", 190, 137, 20)}
            </>
          )}
        </>
      );
    case "perbandingan":
      return (
        <>
          {batch("juice", a, 5, 21, 68, 28)}
          {arrow(135, 28, 162)}
          {batch("orange", b, 4, 26, 225, 28)}
          {path("M6 54H282", "#729bb6", 1.8)}
          {batch("juice", c, 5, 21, 68, c > 10 ? 95 : c > 5 ? 94 : 96)}
          {s.unprompted && (
            <>
              {face(219, 91, 48, 1)}
              {path("M177 120h85", accent, 2)}
            </>
          )}
          {!s.unprompted && (
            <>
              {arrow(135, 97, 162)}
              <g stroke-dasharray="4 4">{box(180, 74, 90, 46, white, 9)}</g>
            </>
          )}
          {!s.unprompted && text("?", 225, 107, 30)}
        </>
      );
    case "diskon":
      return (
        <>
          {item("bag", 41, 45, 78)}
          {path("M57 28L91 24")}
          {flag(145, 27, "Rp" + s.basePrice!.toLocaleString("id-ID"), 122, white, 20)}
          {flag(235, 60, "−25%", 86, gold, 22)}
          {seq(4).map((i) => (
            <g key={i}>
              {box(22 + i * 61, 88, 60, 39, s.unprompted || i === 3 ? white : mint, 6)}
              {!s.unprompted && i === 3 && cross(235, 108, 15)}
            </g>
          ))}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {box(9, 7, 113, 129, white, 9)}
          {box(17, 15, 97, 41, pale, 5)}
          {text(a + "°C", 65, 45, 29)}
          {item("cold", 68, 95, 67)}
          {arrow(147, 23, 147, 119)}
          {text(a - b + "°C", 185, 75, 22)}
          {seq(9).map((i) => (
            <g key={i}>
              {box(225, 4 + 15 * i, 44, 15, 4 - i === a ? gold : white, 1)}
              {text(4 - i, 247, 16 + i * 15, 13)}
            </g>
          ))}
        </>
      );
    case "urutan-operasi":
      return (
        <>
          {seq(c).map((i) => (
            <g key={i} data-lunchbox="">
              {box(mid(i, c, 94) - 42, 23, 84, 106, cream, 11)}
              {path(`M${mid(i, c, 94) - 14} 22v-9h28v9`, ink, 4)}
            </g>
          ))}
          {pictureMarks(s, seed).map(({ at: [x, y] }, i) => (
            <g key={i}>{item(i % (a + b) < a ? "apple" : "orange", x, y, 21)}</g>
          ))}
        </>
      );
    case "median":
      return (
        <>
          {s.values.map((n, i) => {
            const x = mid(i, 5, 55);
            return (
              <g key={i}>
                {face(x, 13, 26, i)}
                {flag(x, 43, n, 43, cream, 20)}
                {!s.unprompted && box(mid(i, 5, 53) - 19, 101, 38, 37, i === 2 ? gold : white, 5)}
              </g>
            );
          })}
          {item("clock", 20, 77, 30)}
          {!s.unprompted && (
            <>
              {arrow(144, 65, 144, 92)}
              {text("?", 144, 128, 23)}
              {seq(4).map((i) => (
                <g key={i}>{text("<", mid(i, 4, 53), 126, 15)}</g>
              ))}
            </>
          )}
        </>
      );
    default:
      throw new Error("Gambar cerita belum tersedia untuk " + topic);
  }
}

export function storyDrawing(s: ReasonScene, seed: number, opening: boolean) {
  if (opening)
    return narrator(
      firstScene(s),
      seed,
      ["menghitung", "mengurangi", "sudut", "satuan", "median", "persen", "bangun"].includes(s.topic),
    );
  return display(s, seed);
}
