import SoloPractice from "../guide/SoloPractice";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { places, type ColumnCalculation, type ColumnStep } from "../../learning/calculator/column-engine";
import { columnCue } from "../../learning/calculator/column-coach";
import { usePlayback } from "../guide/usePlayback";
import Listen from "../guide/Listen";
import { Hand } from "../orchard/OrchardArt";
import "../../styles/visual-coach.css";
import Icon from "../guide/Icon";
import ColumnDiagram from "./ColumnDiagram";

function Exchange({ column, step }: { column: ColumnCalculation; step: ColumnStep }) {
  const { direction, cues } = step.guidance;
  if (column.operation === "divide" || !cues.some((c) => c.kind === "exchange") || direction === "left")
    return null;
  const split = direction === "right";
  const place = column.width - 1 - step.activeColumn!;
  const small = places[place]!.name,
    big = places[place + 1]!.name;
  const group = (
    <span class="trade-bundle" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
  const loose = (
    <span class="trade-units" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
  return (
    <div class="exchange-model" data-split={split}>
      <div>
        {split ? group : loose}
        <b>{split ? "1 " + big : "10 " + small}</b>
      </div>
      <Icon name="next" size={26} />
      <div>
        {split ? loose : group}
        <b>{split ? "10 " + small : "1 " + big}</b>
      </div>
    </div>
  );
}
export default function ColumnSolution({
  column,
  guidePage = false,
}: {
  column: ColumnCalculation;
  guidePage?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null),
    focusRequested = useRef(false);
  const region = useRef<HTMLElement>(null);
  const [ready, enable] = useState(!guidePage);
  const lines = column.steps.map((step) => columnCue(column, step));
  const player = usePlayback(lines.slice(1), "", 2100, true);
  const { step: index, running, done, pause } = player;
  const step = column.steps[index]!;
  useLayoutEffect(() => {
    enable(true);
    const interrupt = (e: Event) => {
      const el = e.target;
      if (el instanceof Element && (!region.current?.contains(el) || el.closest("summary,.listen-action")))
        pause();
    };
    document.addEventListener("click", interrupt, true);
    return () => document.removeEventListener("click", interrupt, true);
  }, []);
  useLayoutEffect(() => {
    if (focusRequested.current) {
      heading.current?.focus({ preventScroll: true });
      focusRequested.current = false;
    }
    if (!index) return;
    const box = region.current?.querySelector(".column-stack");
    if (!box) return;
    const controls = region.current?.querySelector(".column-controls");
    const top = box.getBoundingClientRect().top;
    const bottom = controls?.getBoundingClientRect().bottom ?? 0;
    if (bottom > window.innerHeight) controls?.scrollIntoView?.({ block: "nearest" });
    else if (top < 0 && bottom - top < window.innerHeight) box.scrollIntoView?.({ block: "start" });
  }, [index]);
  return (
    <section
      ref={region}
      class="column-solution"
      aria-label="Langkah hitung bersusun"
      data-step={index}
      data-running={running}
    >
      <p class="column-step-count" role="status">
        <span aria-hidden="true" class="column-beads">
          {column.steps.map((_, i) => (
            <i key={i} data-current={i === index} data-past={i < index} />
          ))}
          {done && <Icon name="check" size={20} />}
        </span>
        Langkah {index + 1} dari {column.steps.length}
        {step.activeColumn !== undefined
          ? `. Kolom ${places[column.width - 1 - step.activeColumn]!.name}.`
          : "."}
      </p>
      <h4 ref={heading} tabIndex={-1} data-testid="column-step-title">
        {step.title}
      </h4>
      <ColumnDiagram column={column} step={step}>
        <div class="column-middle">
          <Exchange key={index} column={column} step={step} />
          <div class="column-equation-row">
            <p class="column-step-equation" aria-live="polite">
              {step.equation}
            </p>
            {ready && index > 0 && (
              <Listen guidedOnly compact privateMath label="Dengar langkah ini" text={lines[index]!} />
            )}
          </div>
          {ready && (
            <div class="actions column-controls">
              <button
                type="button"
                class="quiet"
                aria-label="Langkah sebelumnya"
                disabled={!index}
                onClick={() => {
                  focusRequested.current = true;
                  player.previous();
                }}
              >
                <Icon name="back" />
              </button>
              <button
                type="button"
                class="quiet"
                aria-label="Langkah berikut"
                data-invite={!index && !running}
                disabled={done}
                onClick={() => {
                  focusRequested.current = true;
                  player.start(false);
                }}
              >
                <Icon name="next" />
                {!index && !running && <Hand />}
              </button>
              <button type="button" onClick={() => (running ? pause() : player.start(true))}>
                <Icon name={running ? "pause" : "watch"} size={20} />
                {running ? "Jeda" : done ? "Putar lagi" : index ? "Lanjutkan" : "Putar contoh"}
              </button>
              {!!index && (
                <button type="button" class="quiet" aria-label="Ulangi gambar" onClick={player.reset}>
                  <Icon name="repeat" size={22} />
                </button>
              )}
            </div>
          )}
        </div>
      </ColumnDiagram>
      <p data-testid="column-explanation">{step.explanation}</p>
      {done&&<SoloPractice source={{lessonId:column.operation==="add"?"tambah-puluhan":column.operation==="subtract"?"kurang-puluhan":column.operation==="multiply"?"perkalian":"pembagian",
        expected:column.result,representation:"columns"}}/>}
      {!guidePage && (
        <details class="column-all-steps">
          <summary>
            <Icon name="book" />
            Baca semua langkah ({column.steps.length})
          </summary>
          <ol>
            {column.steps.map((s, i) => (
              <li key={i}>
                <h4>{s.title}</h4>
                <p class="column-step-equation">{s.equation}</p>
                <p>{s.explanation}</p>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
