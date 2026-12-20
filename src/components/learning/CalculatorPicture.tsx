import SoloPractice from "../guide/SoloPractice";
import type { Calculation, Operation } from "../../learning/calculator/engine";
import { calculationStory, type Scene } from "../../learning/calculator/story";
import { useMemo, useState } from "preact/hooks";
import { useTransfer } from "./pictures/useTransfer";
import { Blocks } from "./pictures/Groups";
import { Strip, partsOf } from "./pictures/Parts";
import StoryPlayer from "./StoryPlayer";
import AppleModel from "../tables/AppleModel";
import "../../styles/pictures.css";

const indexes = (n: number) => Array.from({ length: n }, (_, i) => i);
function Sharing({ scene: s }: { scene: Extract<Scene, { kind: "share" }> }) {
  const ref = useTransfer<HTMLDivElement>();
  const rest = s.total % s.groups;
  const pile = (n: number) => indexes(n).map((i) => <span class="calc-counter" key={i} />);
  return (
    <div class="calc-share" ref={ref}>
      <div class="calc-supply" data-pile="">
        {s.split ? <strong>0</strong> : pile(s.total - s.per * s.groups)}
      </div>
      <div class="calc-piles" style={{ "--groups": s.groups < 4 ? s.groups : s.groups === 4 ? 2 : 3 }}>
        {indexes(s.groups).map((i) => (
          <div key={i} data-pile="">
            {pile(s.per)}
            {s.split && <div class="split-part">
              <Strip parts={partsOf(s.groups, rest)} />
              <b>{rest}/{s.groups}</b>
            </div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function Drawing({ scene: s, step, done }: { scene: Scene; step: number; done: boolean }) {
  switch (s.kind) {
    case "apples":
      return <AppleModel item={s.item} step={step} shown={done} />;
    case "blocks":
      return (
        <div class="calc-blocks">
          <div>
            <Blocks tens={s.tens} ones={s.ones} />
            <b>
              {s.tens} × 10 + {s.ones}
            </b>
          </div>
          {s.other !== undefined && (
            <>
              <strong>{s.sign}</strong>
              <div>
                <Blocks tens={Math.floor(s.other / 10)} ones={s.other % 10} />
                <b>
                  {Math.floor(s.other / 10)} × 10 + {s.other % 10}
                </b>
              </div>
            </>
          )}
        </div>
      );
    case "jump": {
      const min = Math.min(s.from, s.to) - 1;
      return (
        <div class="calc-line" role="img" aria-label={`Mulai dari ${s.from}, sekarang di ${s.at}`}>
          {indexes(Math.abs(s.from - s.to) + 3).map((i) => {
            const n = min + i;
            return (
              <span key={n} data-origin={n === s.from} data-at={n === s.at} data-zero={n === 0}>
                {n === s.at && <b aria-hidden="true">▼</b>}
                {n}
              </span>
            );
          })}
        </div>
      );
    }
    case "grid":
      return (
        <div class="calc-grids">
          {indexes(Math.ceil(s.size / s.scale)).map((k) => (
            <div
              key={k}
              class="calc-grid"
              role="img"
              aria-label={
                Math.max(0, Math.min(s.scale, s.filled - k * s.scale)) + " dari " + s.scale + " kotak"
              }
            >
              {indexes(s.scale).map((j) => {
                const n = k * s.scale + j;
                return (
                  <i
                    key={j}
                    data-color={
                      n < s.filled ? (n < s.start ? "start" : "new") : n < s.start ? "removed" : ""
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      );
    case "rows":
      return (
        <div
          class="calc-array"
          role="img"
          aria-label={s.lit + " baris ditandai, masing-masing " + s.each + " kotak."}
        >
          {indexes(s.rows).map((i) => (
            <div key={i} data-lit={i < s.lit}>
              {indexes(s.each).map((j) => (
                <i key={j} />
              ))}
            </div>
          ))}
        </div>
      );
    case "share":
      return <Sharing scene={s} />;
    case "symbols":
      return (
        <div class="calc-math" key={step}>
          <h4>{s.label}</h4>
          <div>
            {s.math.split(" ").map((token, i) => (
              <b key={i} data-sign={/^[+×÷−=]$/.test(token)}>
                {token}
              </b>
            ))}
          </div>
        </div>
      );
  }
}
interface Props {
  first: string;
  second: string;
  operation: Operation;
  result: Calculation;
}
export default function CalculatorPicture({ first, operation, second, result }: Props) {
  const [finished,finish]=useState(false);
  const story = useMemo(
    () => calculationStory(first, operation, second, result),
    [first, operation, second, result],
  );
  return (
    <div class="calc-scene">
      <StoryPlayer
        onFinish={finish}
        privateMath
        story={story}
        draw={({ step, done }) => (
          <Drawing scene={story.frames[step - 1]?.scene ?? story.first} step={step} done={done} />
        )}
      />
      {finished&&<SoloPractice source={{lessonId:result.lesson,expected:Number(result.fraction.numerator)/Number(result.fraction.denominator)}}/>}
    </div>
  );
}
