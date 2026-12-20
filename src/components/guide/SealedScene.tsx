import type { ComponentChildren } from "preact";
import type { DetectiveQuestion } from "../../learning/detective-story";
import { at, white, peach, cream, red, mint, batch, flag, sky, mid, item, type Thing } from "./StoryArt";
import { blue, pale, ink, accent, gold, box, path, text, seq, arrow } from "./MethodArt";
import { equalShares } from "./StoryDrawings";
import { face } from "./PairPicture";
import type { Point } from "./marked-work";

// The label on a closed envelope denotes its subject, never one unit.
// The same folds, size and colours are used for irrelevant messages.
export function envelope(x: number, y: number, icon: ComponentChildren, scale = 1) {
  return (
    <g
      class="ask-envelope"
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      stroke-linejoin="round"
    >
      <rect x="-40" y="-23" rx="8" width="80" height="55" fill="#2d4760" opacity=".2" />
      <rect x="-40" y="-28" rx="8" width="80" height="55" fill="#eccfa0" stroke={ink} stroke-width="2.4" />
      <path
        d="M-39 21L-8 -3Q0 -11 8 -3L39 21Q39 27 32 27H-32Q-39 27-39 21Z"
        fill="#ffe5ac"
        stroke={ink}
        stroke-width="1.8"
      />
      <path
        d="M-39-22L-7 4Q0 9 7 4L39-22Q39-28 31-28H-31Q-39-28-39-22Z"
        fill="#fff1cd"
        stroke={ink}
        stroke-width="2"
      />
      <circle r="20" fill={white} stroke={ink} stroke-width="2" />
      {icon}
    </g>
  );
}
export function envelopePoint(q: DetectiveQuestion): Point {
  switch (q.lessonId) {
    case "menjumlah":
    case "tambah-puluhan":
    case "kurang-puluhan":
      return [235, 69];
    case "mengurangi":
    case "tambah-pecahan":
      return [77, 65];
    case "membandingkan":
    case "pembagian":
    case "faktor":
      return [144, 36];
    case "nilai-tempat":
    case "perbandingan":
      return [144, 103];
    case "diagram":
      return [190, 35];
    case "rata-rata":
      return [144, 40];
    case "median":
      return [mid(q.model.values.indexOf(q.expected), 5, 55), 79];
    case "waktu":
      return [226, 91];
    case "perkalian":
    case "pecahan":
    case "pecahan-senilai":
    case "sudut":
    case "urutan-operasi":
    case "desimal":
    case "volume":
    case "persen":
      return [211, 70];
    case "keliling":
      return [151, 106];
    case "luas":
      return [58, 77];
    case "bilangan-negatif":
      return [68, 45];
    case "diskon":
      return [163, 45];
    default:
      return [144, 70];
  }
}

const print = (kind: Thing) => item(kind, 0, 0, 34);
const line = (d: string) => path(d, ink, 3);
const tape = (
  <>
    <path d="M-16-6H16L10 0 16 6H-16Z" fill={red} stroke={ink} stroke-width="2" />
    {path("M-12 0h16", cream, 2)}
  </>
);
const segments = (n: number, x: number, y: number, w: number, h: number) =>
  seq(n).map((i) => <g key={i}>{box(x + (w / n) * i, y, w / n, h, white, 2)}</g>);
const angle = (
  <>
    {path("M-11 10v-20h21", ink, 4)}
    {path("M-11 0h10v-10", accent, 2)}
  </>
);

// Each incomplete illustration is constructed only from the remaining
// evidence. Do not cover up the complete story with a translucent mask.
export function sealedScene(q: DetectiveQuestion) {
  const [a = 0, b = 0, c = 0] = q.model.values;
  const [x, y] = envelopePoint(q);
  const note = (icon: ComponentChildren, zoom = 1) => envelope(x, y, icon, zoom);
  const id = q.lessonId;
  switch (id) {
    case "menghitung":
      return (
        <>
          <rect width="288" height="144" fill="#bce9a2" />
          <path d="M28 0Q7 71 29 144H259Q283 62 257 0Z" stroke={accent} fill="#96dffa" stroke-width="2" />
          {path("M33 41q12 6 24 0t24 0m123 67q12 6 24 0t24 0M102 120q12 6 24 0t24 0", white, 3)}
          {[16, 270].map((left, i) => (
            <g key={i}>
              {path("M" + left + " " + (i === 0 ? 109 : 65) + "v-43m-9 23 9 14 9-14", "#237849", 5)}
            </g>
          ))}
          {note(print("duck"), 1.22)}
        </>
      );
    case "menjumlah":
      return (
        <>
          {box(4, 9, 158, 126, white, 12)}
          {box(10, 21, 146, 107, "#acefff", 8)}
          {batch("fish", a, 3, 42, 83, 71)}
          {arrow(188, 71, 168)}
          <path
            d="M205 9H264L251 21Q284 24 283 52V105Q283 134 235 134T187 105V52Q187 21 218 21Z"
            stroke={ink}
            fill="#c6f5ff"
            stroke-width="2"
          />
          {note(print("fish"), 0.96)}
        </>
      );
    case "mengurangi":
      return (
        <>
          {sky(true)}
          {path("M3 135L27 92H139M38 92L11 65", "#85441e", 9)}
          {note(print("bird"))}
          {arrow(129, 62, 173, 37)}
          {batch("bird", b, 2, 40, 232, 55)}
        </>
      );
    case "membandingkan":
      return (
        <>
          {note(print("spoon"))}
          {path("M5 71H283", "#88b4d2", 2)}
          {batch("ice", b, b, Math.min(39, 275 / b), 144, 108)}
        </>
      );
    case "bangun":
      return (
        <>
          {sky(true)}
          {path("M1 18H287", "#8a4f31", 4)}
          {box(87, 17, 114, 18, "#fc936b", 9)}
          {box(9, 35, 51, 84, cream, 8)}
          {line("M19 49h30")}
          {text("=", 35, 74, 22)}
          {item("ribbon", 35, 94, 33)}
          {note(
            <>
              <circle r="15" fill={cream} stroke={ink} stroke-width={2} />
              {path("M-8 1Q0 12 8 1 M-5 -5v1 M5 -5v1", ink, 2.4)}
            </>,
          )}
        </>
      );
    case "nilai-tempat":
      return (
        <>
          {seq(a).map((i) => {
            const u = mid(i, a, 48);
            return (
              <g key={i}>
                {item("pencil", u, 16, 24)}
                {box(u - 20, 22, 40, 33, blue, 5)}
                {text("10", u, 45, 20)}
              </g>
            );
          })}
          {path("M9 66H279", "#83b7d0", 2)}
          {note(print("pencil"))}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return (
        <>
          {box(8, 10, 114, 120, peach, 8)}
          {box(16, 18, 98, 104, cream)}
          {box(20, 20, 90, 26, pale, 4)}
          {item("book", 65, 33, 27)}
          {line("M16 50H114M16 97H114")}
          {flag(65, 74, a, 67, white, 22)}
          {path("M174 25h10l12 83h78", ink, 5)}
          {box(189, 22, 91, 84, blue, 4)}
          {[207, 263].map((n) => (
            <circle key={n} cx={n} cy={120} r={10} fill={ink} />
          ))}
          {id === "tambah-puluhan" ? arrow(169, 69, 134) : arrow(134, 69, 169)}
          {note(print("book"))}
        </>
      );
    case "waktu":
      return (
        <>
          {[62, 226].map((u, i) => (
            <g key={i}>
              {box(u - 54, 5, 108, 124, blue, 13)}
              {box(u - 46, 12, 92, 51, cream, 6)}
              {item("bread", u, 36, i ? 60 : 37)}
            </g>
          ))}
          {flag(62, 92, String(a).padStart(2, "0") + ".00", 92, white, 21)}
          {arrow(127, 66, 162)}
          {note(print("clock"))}
        </>
      );
    case "panjang":
      return (
        <>
          {box(10, 96, 268, 42, gold, 5)}
          {seq(13).map((i) => (
            <g key={i}>
              {line("M" + (24 + i * 20) + " 99v9")}
              {text(i, 24 + i * 20, 128, 13)}
            </g>
          ))}
          <path
            d="M64 58H83L78 64L83 71L78 80H64Z M95 58H111V80H90L95 71L90 64Z"
            fill={red}
            stroke={ink}
            stroke-width="1.8"
          />
          {path("M64 45V95", accent, 3)}
          {text("cm", 250, 79)}
          {note(tape)}
        </>
      );
    case "perkalian":
      return (
        <>
          {seq(a).map((i) => (
            <g key={i}>
              {box(14, mid(i, a, 25, 70) - 9, 108, 18, peach, 6)}
              {path("M22 " + mid(i, a, 25, 70) + "h92", cream, 4)}
            </g>
          ))}
          {path("M126 61h7v18h-7", accent, 2)}
          {arrow(139, 70, 161)}
          {note(print("bread"))}
          {text("tiap baki", 211, 123, 16)}
        </>
      );
    case "pembagian":
    case "faktor": {
      const n = a / q.expected,
        rows = id === "faktor";
      return (
        <>
          {box(29, 3, 230, 66, cream, 12)}
          {note(print(rows ? "button" : "orange"))}
          {arrow(144, 71, 144, 87)}
          {seq(n).map((i) =>
            rows ? (
              <g key={i}>{box(53, 91 + (i * 50) / n, 182, 50 / n - 2, pale, 2)}</g>
            ) : (
              <g key={i}>
                <circle
                  cx={mid(i, n, 52)}
                  cy={117}
                  r={22}
                  fill={i ? cream : blue}
                  stroke={ink}
                  stroke-width="2"
                />
                <circle cx={mid(i, n, 52)} cy={117} r={16} fill={white} stroke={ink} stroke-width="1.5" />
              </g>
            ),
          )}
        </>
      );
    }
    case "pecahan":
    case "pecahan-senilai":
    case "persen": {
      const halves = id === "pecahan-senilai",
        farm = id === "persen";
      return (
        <>
          <g transform={farm ? "translate(0 -10)" : undefined}>
            {box(8, 15, 118, 111, farm ? mint : peach, 12)}
            {[24, 70].map((v) => (
              <g key={v}>{segments(2, 21, v, 92, 46)}</g>
            ))}
            {halves && <g stroke-dasharray="3 4">{path("M44 24V116M90 24V116", accent, 2)}</g>}
          </g>
          {farm && text("100%", 68, 137, 18)}
          {note(print(farm ? "carrot" : halves ? "chocolate" : "berry"))}
        </>
      );
    }
    case "keliling":
    case "luas": {
      const frame = id === "keliling";
      return (
        <>
          {box(frame ? 80 : 116, frame ? 12 : 32, 142, frame ? 61 : 96, frame ? gold : blue, 6)}
          {frame ? (
            <>
              {box(87, 18, 128, 49, pale, 4)}
              {face(151, 42, 44, 1)}
              {path("M70 12v61M62 12h8m0 61h-8")}
              {text(b + " cm", 35, 49, 17)}
              {note(line("M-13 0h26M-13-5v10M13-5v10"), 0.93)}
            </>
          ) : (
            <>
              {batch("sticker", a, a, 25, 188, 52)}
              {text("1 cm²", 191, 98, 19)}
              {note(<>{segments(3, -12, -6, 24, 12)}</>)}
            </>
          )}
        </>
      );
    }
    case "diagram":
      return (
        <>
          {text("07.00", 48, 40, 20)}
          {note(print("juice"))}
          {text("12.00", 48, 102, 20)}
          {batch("juice", b, b, Math.min(29, 192 / b), 188, 96)}
        </>
      );
    case "sudut":
      return (
        <>
          {sky(true)}
          {item("cycle", 41, 67, 67)}
          {arrow(79, 67, 141)}
          {note(angle)}
          {at(34, 114, angle)}
          {text("= 90°", 86, 120, 18)}
          {text("kali", 211, 122, 16)}
        </>
      );
    case "satuan":
      return (
        <>
          {sky(true)}
          {path("M17 23V141M271 23V141", "#81513a", 7)}
          {line("M17 52H271")}
          {box(25, 54, 37, 46, peach, 3)}
          {text("1 m", 45, 41, 18)}
          {note(line("M-15 7Q-9-10 1-2T15-9"))}
        </>
      );
    case "desimal":
      return (
        <>
          {box(27, 26, 85, 106, pale, 5)}
          {seq(11).map((i) => (
            <g key={i}>{line("M28 " + (29 + i * 10) + "h15")}</g>
          ))}
          {text("1 L", 69, 21)}
          {note(print("milk"))}
        </>
      );
    case "tambah-pecahan":
      return (
        <>
          {box(10, 11, 265, 121, cream, 12)}
          {note(print("orange"))}
          {batch("berry", a, 3, 31, 206, 58)}
          {text(a + "/12", 206, 117, 20)}
        </>
      );
    case "volume":
      return (
        <>
          {seq(b).map((i) => (
            <g key={i}>{batch("block", a, a, Math.min(25, 122 / a), 72, mid(i, b, 25, 67))}</g>
          ))}
          {text("1 cm³", 75, 136, 16)}
          {note(<>{line("M-12 0H12M-12-7H12M-12 7H12")}</>)}
        </>
      );
    case "rata-rata":
      return (
        <>
          {[51, 144, 237].map((u, i) => (
            <g key={i}>
              {box(u - 44, 4, 88, 72, cream, 12)}
              {i === 1 ? note(print("marble"), 0.92) : batch("marble", i === 0 ? a : c, 4, 20, u, 38)}
            </g>
          ))}
          {equalShares()}
        </>
      );
    case "perbandingan":
      return (
        <>
          {batch("juice", a, 5, 24, 66, 35)}
          {arrow(135, 35, 159)}
          {batch("orange", b, 4, 28, 222, 35)}
          {line("M12 67H276")}
          {face(49, 102, 52, 1)}
          {note(print("juice"))}
        </>
      );
    case "diskon":
      return (
        <>
          {item("bag", 51, 50, 86)}
          {line("M75 32h52")}
          {note(text("Rp", 0, 6, 16))}
          {flag(227, 107, "−25%", 93, gold, 22)}
        </>
      );
    case "bilangan-negatif":
      return (
        <>
          {box(11, 5, 116, 134, pale, 9)}
          {note(print("cold"))}
          {item("cold", 68, 105, 49)}
          {arrow(163, 28, 163, 120)}
          {text(a - b + "°C", 220, 75, 23)}
        </>
      );
    case "urutan-operasi": {
      const apples = q.model.firstAddend!;
      return (
        <>
          {box(11, 13, 118, 119, cream, 12)}
          {batch("apple", apples, 3, 26, 70, 43)}
          {batch("orange", b - apples, 4, 24, 70, 98)}
          {note(
            <>
              {box(-11, -8, 22, 18, peach, 3)}
              {line("M-5-7V-12H5V-7")}
            </>,
          )}
        </>
      );
    }
    case "median":
      return (
        <>
          {q.model.values.map((n, i) => {
            const u = mid(i, 5, 55);
            return (
              <g key={i}>
                {face(u, 25, 35, i)}
                {u === x ? note(print("clock"), 0.66) : flag(u, 80, n, 44, cream, 19)}
              </g>
            );
          })}
          {text("detik", 144, 130, 17)}
        </>
      );
    default:
      throw Error("Gambar belum tersedia untuk " + id);
  }
}
