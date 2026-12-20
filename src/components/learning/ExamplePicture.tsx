import type { PictureState } from "../../learning/visual-examples/story";
import { useTransfer } from "./pictures/useTransfer";
import Icon from "../guide/Icon";
import { guide } from "../../lib/guide";
import { useState } from "preact/hooks";
import type { Panel, ThemeId } from "../../learning/visual-examples/engine";
import Step from "./pictures/Step";
import { VisualObject } from "./VisualObject";
import { Strip, partsOf } from "./pictures/Parts";
import "../../styles/pictures.css";

function Slice({
  count,
  denominator,
  counted = 0,
}: {
  count: number;
  denominator: number;
  counted?: number;
}) {
  const point = (a: number) => `${60 + 45 * Math.cos(a)},${60 + 45 * Math.sin(a)}`;
  return (
    <svg class="example-whole" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="51" fill="#a5e773" stroke="#207245" stroke-width="4" />
      <circle cx="60" cy="60" r="47" fill="#faffde" />
      {Array.from({ length: denominator }, (_, i) => {
        const start = -Math.PI / 2 + (i * 2 * Math.PI) / denominator,
          end = start + (2 * Math.PI) / denominator,
          middle = (start + end) / 2;
        return (
          <g key={i}>
            <path
              d={`M60,60 L${point(start)} A45,45 0 0,1 ${point(end)} Z`}
              stroke="#713848"
              stroke-width="1.35"
              fill={i < count ? "#ff6471" : "white"}
            />
            {i < counted ? (
              <text
                x={60 + 31 * Math.cos(middle)}
                y={63 + 31 * Math.sin(middle)}
                text-anchor="middle"
                fill="#37172e"
                font-weight="900"
                font-size="11"
              >
                {i + 1}
              </text>
            ) : (
              i < count && (
                <path
                  d="M0 -4Q-5 3 0 4Q5 3 0 -4"
                  fill="#4e2131"
                  transform={`translate(${60 + 30 * Math.cos(middle)} ${60 + 30 * Math.sin(middle)}) rotate(${(middle * 180) / Math.PI - 90})`}
                />
              )
            )}
          </g>
        );
      })}
    </svg>
  );
}

interface Props {
  theme: ThemeId;
  panels: Panel[];
  bridge: string;
  concept?: string;
  practice?: boolean;
  preview?: PictureState;
  marked?: string[];
  onMark?: (id: string) => void;
}
export default function ExamplePicture({
  theme,
  panels,
  bridge,
  concept,
  practice,
  preview,
  marked = [],
  onMark,
}: Props) {
  const root = useTransfer<HTMLElement>();
  const [manualMoves, move] = useState(0);
  const [manualFold, setFolded] = useState(false);
  const moved = preview ? (preview.moved ?? 0) : manualMoves;
  const folded = preview ? !!preview.folded : manualFold;
  if (preview) {
    marked = preview.marks ?? [];
    panels = preview.panels ?? panels;
    onMark = undefined;
  }
  const paired = concept === "membandingkan";
  const equivalent = concept === "pecahan-senilai";
  const first = panels[0]!;
  const average = concept === "rata-rata";
  const ratio = concept === "perbandingan";
  const shown = average
    ? panels.map((p, i) => ({ ...p, count: p.count + (i === 0 ? moved : i === 2 ? -moved : 0) }))
    : panels;
  const equal = average && shown[0]!.count === shown[2]!.count;
  const selected = ratio ? marked.filter((id) => id.startsWith("2-")).length : 0;
  const per = ratio ? panels[1]!.count : 0;
  function unit(index: number, i: number) {
    const p = shown[index]!;
    // Keep the same identity (and checkmark) as a card moves from day 3 to day 1.
    const transfer = average && index === 0 && i >= first.count;
    const id = transfer ? "2-" + (panels[2]!.count - 1 - i + first.count) : `${index}-${i}`;
    const removed = i >= p.count - (p.removed ?? 0),
      checked = marked.includes(id);
    const order = marked.indexOf(id) + 1;
    const tag = checked
      ? (paired && !preview) || average || ratio
        ? "✓"
        : order + (preview?.offset ?? 0)
      : "";
    const content = (
      <>
        <VisualObject theme={theme} icon={p.icon} />
        <span class="example-mark" aria-hidden="true">
          {removed ? "×" : tag}
        </span>
      </>
    );
    const label = `${p.icon === "wheel" ? "Roda" : p.icon === "basket" ? "Keranjang" : theme} ${i + 1}, ${p.label}${removed ? ", diambil" : ""}`;
    return onMark && !removed ? (
      <button
        type="button"
        class="example-unit"
        key={id}
        data-moved={transfer}
        aria-label={label}
        aria-pressed={checked}
        onClick={() => onMark(id)}
      >
        {content}
      </button>
    ) : (
      <span
        class={`example-unit${removed ? " is-removed" : ""}`}
        key={id}
        data-current={checked && order === marked.length}
        data-counted={checked}
        role="img"
        aria-label={label}
      >
        {content}
      </span>
    );
  }
  return (
    <figure ref={root} class="example-picture" data-kind={concept} data-preview={!!preview}>
      {average && onMark && (
        <Step
          done={equal}
          started={!!moved}
          label="Pindahkan satu gambar"
          onStep={() => move(moved + 1)}
          onReset={() => move(0)}
          explanation={
            `Jumlah tetap ${panels.reduce((n, p) => n + p.count, 0)}. ` +
            (equal
              ? "Sekarang ada berapa di tiap hari?"
              : "Pindahkan satu dari hari ke-3 ke hari pertama.")
          }
        />
      )}
      {paired ? (
        <div class="example-group paired-example">
          <h3>Pasangan</h3>
          <div class="match-columns">
            {Array.from({ length: first.count }, (_, i) => (
              <div key={i} data-paired={!!preview}>
                {unit(0, i)}
                {unit(1, i)}
              </div>
            ))}
          </div>
          <h3>Tanpa pasangan</h3>
          <div class="example-units">
            {Array.from({ length: panels[1]!.count - first.count }, (_, i) => unit(1, i + first.count))}
          </div>
        </div>
      ) : (
        <div class={`example-panels ${first.denominator ? "fraction-panels" : ""}`}>
          {shown.map((panel, index) => {
            const p = equivalent && folded ? first : panel;
            const counted = equivalent && index === 0 ? undefined : preview?.counted;
            return (
              <section
                class="example-group"
                key={index}
                data-lit={preview?.highlight === undefined ? undefined : preview.highlight === index}
                data-pile={average || concept === "pembagian" ? "" : undefined}
                aria-label={p.label}
              >
                <h3>
                  {equivalent && index
                    ? folded
                      ? "Bagian disatukan lagi"
                      : "Tiap bagian dibagi dua"
                    : p.label}
                </h3>
                {p.denominator ? (
                  <>
                    <div
                      class="example-fraction"
                      role="img"
                      aria-label={`${p.count} dari ${p.denominator} bagian sama besar dipilih. Satu utuh.`}
                    >
                      {theme === "semangka" ? (
                        <Slice count={p.count} denominator={p.denominator} counted={counted} />
                      ) : (
                        <>
                          <VisualObject theme={theme} />
                          <Strip
                            parts={partsOf(p.denominator, p.count)}
                            counted={counted}
                            split={!!preview && equivalent && index > 0 && !folded}
                          />
                        </>
                      )}
                    </div>
                    <p>
                      {counted !== undefined
                        ? counted === p.count
                          ? p.count
                          : "?"
                        : practice && (!equivalent || index > 0)
                          ? "…"
                          : p.count}
                      /{p.denominator}
                    </p>
                  </>
                ) : (
                  <>
                    <div class="example-units">
                      {Array.from({ length: p.count }, (_, i) => unit(index, i))}
                    </div>
                    {ratio && index === 2 && (onMark || preview) && (
                      <div class="ratio-check">
                        {!preview && (
                          <strong>
                            Ketuk {p.icon === "basket" ? "keranjang" : theme} untuk melihat{" "}
                            {p.icon === "basket" ? "isinya" : "rodanya"}.
                          </strong>
                        )}
                        <div aria-hidden="true">
                          {Array.from({ length: selected }, (_, i) => (
                            <div key={i}>
                              {Array.from({ length: per }, (_, j) => (
                                <VisualObject key={j} theme={theme} icon={panels[1]!.icon} />
                              ))}
                            </div>
                          ))}
                        </div>
                        <p role="status">
                          {selected > 0
                            ? `${selected} × ${per} = ${selected * per} ${p.icon === "basket" ? theme : "roda"}`
                            : ""}
                        </p>
                      </div>
                    )}
                    {!preview && concept !== "menghitung" && !(ratio && index === 2) && (
                      <p>
                        {p.removed
                          ? `${p.count} awal, ${p.removed} diambil`
                          : `${p.count} ${p.icon === "basket" ? "keranjang" : p.icon === "wheel" ? "roda" : theme}`}
                      </p>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </div>
      )}
      {equivalent && onMark && (
        <button
          type="button"
          class="quiet fold-parts"
          onClick={() => {
            setFolded(!folded);
            guide(
              folded
                ? "Garis bertambah. Luas bagian berwarna tetap."
                : "Dua bagian bergabung menjadi satu. Luasnya tetap.",
            );
          }}
        >
          <Icon name="repeat" />
          {folded ? "Bagi lagi tiap bagian" : "Satukan tiap dua bagian"}
        </button>
      )}
      {!preview && <figcaption>{bridge}</figcaption>}
    </figure>
  );
}
