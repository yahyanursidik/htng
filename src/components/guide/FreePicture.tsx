import type { ComponentChildren } from "preact";
import type { Question } from "../../learning/curriculum/engine";
import { dailyResult } from "../../learning/daily-story";
import { detective } from "../../learning/detective-story";
import DetectivePicture from "./DetectivePicture";
import { freeStory } from "../../learning/free-story";
import { secondEvent } from "../../learning/two-step-story";
import { eventMarks, freeScene } from "./free-marks";
import { flag, item, at, cream, white, mid, mint, type Thing } from "./StoryArt";
import { box, arrow, path, ink, seq } from "./MethodArt";
import { Target } from "./StoryPicture";
import { storyDrawing } from "./StoryDrawings";
import { changeArt, scissors } from "./SecondPicture";
import { face } from "./PairPicture";

// The entire tableau is visible and writable from the moment it opens.
// Arrows belong to an object's motion. There is no intermediate result.
function extraObjects(q: Question) {
  const id = q.lessonId;
  const { amount } = secondEvent(q);
  const marks = eventMarks(q);
  const each = (icon: Thing, d = 37) => marks.map(([x, y], i) => <g key={i}>{item(icon, x, y, d)}</g>);
  switch (id) {
    case "menghitung":
      return (
        <>
          <rect y="144" width="288" height="76" fill="#bde8a5" />
          <path d="M24 144H264Q185 151 127 193T24 190Z" fill="#90def5" />
          {path("M24 144Q21 183 38 199M264 144Q191 147 123 196", "#239abd", 2)}
          {path("M47 168q10 5 20 0t20 0", "#fff", 3)}
          <g class="free-drift">{arrow(143, 184, 101, 152)}</g>
          {marks.map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ") scale(-1 1)"}>
              {item("duck", 0, 0, 40)}
            </g>
          ))}
          {path("M268 208l-4-30m4 30 9-19m-9 19-15-16", "#28714c", 4)}
        </>
      );
    case "menjumlah":
      return (
        <>
          <path d="M0 144H288V220H0" fill="#ffe2ad" />
          <path d="M0 202H288V220H0" fill="#d89959" />
          {box(122, 157, 114, 54, "#b1ebff", 19)}
          {box(131, 150, 96, 10, white, 5)}
          {marks.map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ") scale(-1 1)"}>
              {item("fish", 0, 0, 39)}
            </g>
          ))}
          <g class="free-drift">
            {path("M77 127Q74 181 116 181", "#075e9e", 3.4)}
            {path("M107 174L116 181L106 187", "#075e9e", 3.4)}
          </g>
        </>
      );
    case "mengurangi":
      return (
        <>
          <rect y="144" width="288" height="76" fill="#cbef99" />
          {path("M18 220Q18 171 34 97", "#815031", 14)}
          <g class="free-drift">{arrow(150, 180, 92, 125)}</g>
          {each("bird", 39)}
          {path("M267 220V192M267 213l-13-12M267 213l14-15", "#28714c", 4)}
        </>
      );
    case "membandingkan":
      return (
        <>
          {path("M47 201H195", "#98612e", 5)}
          {each("ice", 43)}
          {arrow(217, 180, 187)}
        </>
      );
    case "bangun":
      return (
        <>
          {path("M35 183H235M237 164V202", "#834a25", 8)}
          {marks.map(([x, y], i) => (
            <g key={i}>{item("ribbon", x, y, 45)}</g>
          ))}
        </>
      );
    case "nilai-tempat":
    case "perkalian":
    case "urutan-operasi":
      return (
        <>
          {each(id === "nilai-tempat" ? "pencil" : id === "perkalian" ? "bread" : "apple", 40)}
          {arrow(188, 182, 218)}
          {face(250, 181, 55, 2)}
        </>
      );
    case "luas":
      return (
        <>
          {each("sticker", 39)}
          {arrow(222, 174, 175, 192)}
          <g transform="rotate(12 252 179)">
            {item("book", 252, 179, 59)}
            {box(243, 168, 21, 20, mint, 3)}
            {path("M243 186l7-7v7z", ink, 1.5)}
          </g>
        </>
      );
    case "perbandingan":
      return (
        <>
          <path d="M54 179h130l-15 30H69Z" fill="#eeb56d" stroke={ink} stroke-width={2} />
          {path("M67 178q54-65 104 0", "#844d2c", 4)}
          {each("orange", 41)}
          {face(224, 181, 56, 1)}
        </>
      );
    case "tambah-puluhan":
    case "kurang-puluhan":
      return (
        <>
          {at(119, 182, changeArt(id, amount), 0.86)}
          {flag(46, 182, 10, 44)}
          {id === "tambah-puluhan" ? arrow(167, 182, 209) : arrow(209, 182, 167)}
          {face(248, 181, 52, 1)}
        </>
      );
    case "diagram":
      return (
        <>
          {each("juice", 40)}
          {flag(235, 182, "12.00", 76, cream)}
        </>
      );
    case "pembagian": {
      const x = mid(0, freeScene(q).values[1]!, 55);
      return (
        <>
          {each("orange", 39)}
          {arrow(81, 181, x, 136)}
        </>
      );
    }
    case "rata-rata":
      return (
        <>
          {seq(3).map((i) => {
            const x = mid(i, 3, 93);
            return (
              <g key={i} data-gift="">
                {path("M" + (x - 10) + " 161q-10-20 10-3q20-17 10 3", "#9f3f2d", 3)}
                {box(x - 39, 161, 78, 47, white, 9)}
                {box(x - 39, 160, 78, 8, "#ff9a76", 4)}
                {marks.slice(i * amount, (i + 1) * amount).map(([u, v], j) => (
                  <g key={j}>{item("marble", u, v, 33)}</g>
                ))}
              </g>
            );
          })}
        </>
      );
    case "faktor":
      return marks.map(([x, y], i) => (
        <g key={i}>
          {box(x - 84, y - 12, 168, 24, white, 4)}
          {path("M76 " + y + "H212", "#98612e", 2)}
          {path("M48 " + (y - 6) + "v12m192-12v12", "#694529", 4)}
        </g>
      ));
    case "volume":
      return marks.map(([x, y], i) => (
        <g key={i}>
          {at(
            x,
            y,
            <>
              {box(-38, -26, 76, 52, "#ffc077", 5)}
              {path("M0-24v48", "#a36324", 9)}
              {item("block", 0, 0, 38)}
            </>,
          )}
        </g>
      ));
    case "satuan":
      return (
        <>
          {path("M25 184H132M156 184H263", "#81532b", 9)}
          {at(144, 182, scissors(), 1.05)}
        </>
      );
    case "waktu":
    case "keliling":
    case "panjang":
    case "sudut":
    case "diskon":
    case "desimal":
    case "bilangan-negatif":
    case "persen":
      return (
        <>
          {at(119, 182, changeArt(id, amount), 0.8)}
          {flag(224, 182, dailyResult(q, amount), 109, white, 18)}
          {id === "desimal" ? arrow(99, 158, 128, 139) : null}
        </>
      );
    case "median":
      return (
        <>
          {seq(5).map((i) => (
            <g key={i}>
              {i === 2 && box(68, 160, 34, 44, "#ffdd73", 9)}
              {item("clock", mid(i, 5, 33, 85), 182, i === 2 ? 36 : 25)}
            </g>
          ))}
          {arrow(174, 170, 209)}
          {face(236, 166, 36, 2)}
          {path("M224 160h24", "#087c50", 4)}
          {flag(230, 201, dailyResult(q, amount), 98, white, 16)}
        </>
      );
    case "pecahan":
    case "pecahan-senilai":
    case "tambah-pecahan":
      return (
        <>
          {at(119, 182, changeArt(id, amount), 0.95)}
          {id === "pecahan" ? (
            <>
              {arrow(153, 171, 172, 131)}
              {box(205, 160, 46, 45, "#ff8795", 10)}
              {box(202, 155, 52, 11, white, 4)}
              {path("M217 190l32-44", ink, 4)}
            </>
          ) : (
            <>
              {arrow(156, 182, 197)}
              {face(232, 181, 52, 1)}
            </>
          )}
        </>
      );
    default:
      throw new Error("Gambar belum tersedia untuk " + id);
  }
}

interface Props {
  q: Question;
  overlay?: ComponentChildren;
  focus?: "situation" | "change" | "inspect" | "separate";
  compact?: boolean;
}
export default function FreePicture({ q, overlay, focus, compact }: Props) {
  if (detective(q)) return <DetectivePicture q={q} overlay={overlay} focus={focus} compact={compact} />;
  const info = freeStory(q);
  const scene = freeScene(q);
  const { facts, change } = scene.unprompted;
  return (
    <div class="free-picture" data-topic={q.lessonId} data-small={compact}>
      {!compact && (
        <div class="tale-question">
          <Target topic={q.lessonId} />
          <span>{info.ask}</span>
        </div>
      )}
      <div class="pair-stage">
        <svg
          class="solo-art"
          role="img"
          aria-label={info.facts + " " + info.ask}
          viewBox="0 0 288 220"
          text-anchor="middle"
          font-weight={900}
          fill={ink}
        >
          <rect width="288" height="220" fill="#fff1ce" />
          <g data-facts="" transform={"translate(0 " + facts + ")"}>
            <rect width="288" height="144" fill={white} />
            {storyDrawing(scene, q.seed, false)}
          </g>
          <g data-happening="" transform={"translate(0 " + change + ")"}>
            {extraObjects(q)}
          </g>
          {focus && (
            <rect
              class="free-focus"
              x="3"
              y={focus === "change" ? change + 147 : facts + 3}
              width="282"
              height={focus === "change" ? 70 : 138}
              rx="14"
              fill="none"
              stroke-width="4"
              stroke="#b64a0b"
              stroke-dasharray="8 5"
            />
          )}
        </svg>
        {overlay}
      </div>
      {!compact && <p class="tale-caption">{info.caption}</p>}
    </div>
  );
}
