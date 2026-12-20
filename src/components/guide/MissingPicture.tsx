import { type ComponentChildren } from "preact";
import {
  type Mystery,
  type Needed,
  type Subject,
  type Mark,
  unknowns,
  publicStory,
} from "../../learning/missing-story";
import { factsFor, type DetectiveQuestion } from "../../learning/detective-story";
import { ink, blue, path, text, arrow } from "./MethodArt";
import { white } from "./StoryArt";
import { type Point } from "./marked-work";
import { freeScene } from "./free-marks";
import { sealedScene, envelopePoint } from "./SealedScene";
import { everydayEvent, everydayOpening, everydayPoint, everydayMark } from "./EverydayScene";
import { storyDrawing } from "./StoryDrawings";
import { DetectivePrompt, factArt, animalMovement } from "./DetectivePicture";

// One continuous sheet. No focusable boxes, implicit selection or snap-to-answer.
// Position the speech bubble clear of the fingertip and the picture.
export function subjectPoint(q: DetectiveQuestion, part: Subject): Point {
  const { facts, change } = freeScene(q).unprompted;
  if (part === "opening") {
    const [x, y] = envelopePoint(q);
    return [x, y + facts];
  }
  const i = part === "change" ? q.clues.side : 1 - q.clues.side;
  return [i === 0 ? 72 : 216, 195 + change];
}
export function subjectAt(story: Mystery, asked: Needed[], p: Point): Mark {
  const { q } = story;
  if (story.unmarked)
    return everydayMark(
      q,
      p,
      [0, 1].map((i) =>
        i === q.clues.side ? !unknowns(story, asked).includes("change") : !story.sealedOther,
      ),
    );
  const [x, y] = p;
  const [cx, cy] = subjectPoint(q, "opening");
  const { facts, change } = freeScene(q).unprompted;
  if (y >= facts && y < facts + 144) {
    if (!unknowns(story, asked).includes("opening")) return "known";
    const half = q.lessonId === "median" ? 28 : 53;
    return Math.abs(x - cx) <= half && Math.abs(y - cy) <= 44 ? "opening" : "known";
  }
  if (Math.abs(y - (195 + change)) > 51 || Math.abs(x - 144) < 6) return "outside";
  return (x < 144 ? 0 : 1) === q.clues.side ? "change" : "other";
}

export function speechPin(p: Point) {
  const [x, y] = p;
  const bx = Math.min(264, Math.max(24, x + (x < 144 ? 31 : -31))),
    by = y > 56 ? y - 32 : y + 32;
  return (
    <g class="ask-pin" aria-hidden="true" stroke-linecap="round">
      {path("M" + x + " " + y + "L" + bx + " " + by, white, 8)}
      {path("M" + x + " " + y + "L" + bx + " " + by, ink, 4)}
      <circle cx={x} cy={y} r="6" fill="#ffda63" stroke={ink} stroke-width="2.5" />
      <circle cx={bx} cy={by} r="18" fill="#fff" stroke={ink} stroke-width="2.5" />
      <circle cx={bx} cy={by} r="14" fill="#ffd257" />
      {text("?", bx, by + 9, 26)}
    </g>
  );
}

interface Props {
  story: Mystery;
  asked: Needed[];
  overlay?: ComponentChildren;
  pin?: Point;
  help?: Needed;
  revealed?: Needed;
  skip?: boolean;
}
export default function MissingPicture({ story, asked, overlay, pin, help, revealed, skip }: Props) {
  const { q } = story;
  const info = factsFor(q);
  const hidden = unknowns(story, asked);
  const scene = freeScene(q);
  const { facts, change } = scene.unprompted;
  const sealed = [0, 1].map((i) => (i === q.clues.side ? hidden.includes("change") : story.sealedOther));
  const pointOf = story.unmarked ? everydayPoint : subjectPoint;
  const [u, v] = pointOf(q, help ?? "change"),
    [sx, sy] = pointOf(q, "other");
  const [fx, fy] = pointOf(q, revealed ?? "change");
  return (
    <div class="free-picture ask-picture" data-topic={q.lessonId}>
      <DetectivePrompt q={q} />
      <div class="pair-stage">
        <svg
          class="solo-art"
          viewBox="0 0 288 248"
          role="img"
          aria-label={publicStory(story, asked)}
          text-anchor="middle"
          fill={ink}
          font-weight={900}
        >
          <rect width="288" height="248" fill={white} />
          <g
            data-facts=""
            transform={"translate(0 " + facts + ")"}
            key={hidden.includes("opening") ? "closed" : "open"}
            class={revealed === "opening" ? "ask-unfold" : undefined}
          >
            {story.unmarked
              ? everydayOpening(q, !hidden.includes("opening"))
              : hidden.includes("opening")
                ? sealedScene(q)
                : storyDrawing(scene, q.seed, false)}
          </g>
          <g
            data-happening=""
            transform={"translate(0 " + (144 + change) + ")"}
            key={hidden.includes("change") ? "pending" : "present"}
            class={revealed === "change" ? "ask-unfold" : undefined}
          >
            {story.unmarked ? everydayEvent(q, sealed) : factArt(q, false, sealed)}
          </g>
          {animalMovement(q)}
          {skip && (
            <g class="ask-skip">
              <path d={"M" + (sx - 48) + " " + (sy + 39) + "l96 -78"} stroke="white" stroke-width="8" />
              {path("M" + (sx - 48) + " " + (sy + 39) + "l96 -78", "#973d1a", 4)}
            </g>
          )}
          {help && (
            <g class="ask-guide">
              <ellipse
                cx={u}
                cy={v}
                rx={q.lessonId === "median" && help === "opening" ? 27 : 49}
                ry="35"
                stroke="#9b4104"
                stroke-width={3.5}
                stroke-dasharray="6 5"
                fill="none"
              />
              {speechPin([u, v])}
            </g>
          )}
          {revealed && !story.unmarked && (
            <rect
              x={revealed === "opening" ? 3 : fx - 67}
              y={revealed === "opening" ? facts + 3 : fy - 48}
              width={revealed === "opening" ? 282 : 134}
              height={revealed === "opening" ? 138 : 96}
              rx="13"
              fill="none"
              stroke="#116c45"
              stroke-width="3"
            />
          )}
          {pin && speechPin(pin)}
        </svg>
        {overlay}
      </div>
      <p class="tale-caption">{info.caption}</p>
    </div>
  );
}

export function AskGesture({ unmarked }: { unmarked?: boolean }) {
  return (
    <svg
      class="ask-gesture"
      aria-hidden="true"
      viewBox="0 0 92 39"
      fill={ink}
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      {unmarked ? (
        <>{path("M7 20Q4 3 19 3T35 20M12 19Q10 9 20 9T29 19", ink, 2)}</>
      ) : (
        <>
          <rect x="2" y="8" width="31" height="23" rx="4" fill="#ffe6a9" stroke={ink} stroke-width="2" />
          {path("M3 10l14 11 15-11", ink, 1.8)}
        </>
      )}
      <path
        d="M21 37L13 29Q12 26 15 26L19 28V19Q21 15 23 19V25L30 26Q34 27 32 33L30 37Z"
        fill="#ffd0a3"
        stroke={ink}
        stroke-width="1.8"
      />
      {arrow(41, 19, 56)}
      <path
        d="M62 28V14Q62 4 73 4H80Q90 4 90 14V19Q90 30 80 30H73L63 36L66 29Z"
        fill={blue}
        stroke={ink}
        stroke-width="2"
      />
      <text x="76" y="24" font-size="21" font-weight={900} text-anchor="middle">
        ?
      </text>
    </svg>
  );
}
