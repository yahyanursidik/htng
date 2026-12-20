import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect, useLayoutEffect, useState } from "preact/hooks";
import Icon from "./Icon";
import { stopReading } from "../../lib/read-aloud";
import "../../styles/method-preview.css";

type Run = { index: number; frame: number; end: number; manual: boolean };
const Preview = createContext<{ run: Run | null; set: (run: Run | null) => void }>({
  run: null,
  set: () => {},
});
export const Frame = createContext<number | null>(null);

// The server renders radio buttons before their event handlers are attached.
// A native checkmark at that point would disappear when the child submits.
export function useLabChoicesReady() {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => setReady(true), []);
  return ready;
}

// One clock for the whole group. A preview is separate from selecting, hearing or submitting.
export function MethodGroup({ children, pace }: { children: ComponentChildren; pace?: number }) {
  const [run, set] = useState<Run | null>(null);
  useEffect(() => {
    if (!run || run.manual) return;
    const { frame, end } = run;
    const id = setTimeout(
      () =>
        set((current) => (current !== run ? current : frame === end ? null : { ...run, frame: frame + 1 })),
      pace ?? (frame === end ? 700 : frame === 0 ? 470 : Math.max(370, Math.min(680, 3000 / end))),
    );
    return () => clearTimeout(id);
  }, [run, pace]);
  useEffect(() => {
    const clear = () => set(null);
    document.addEventListener("visibilitychange", clear);
    return () => document.removeEventListener("visibilitychange", clear);
  }, []);
  return <Preview.Provider value={{ run, set }}>{children}</Preview.Provider>;
}

export function lastBeat(row: Element) {
  return Math.max(
    1,
    ...Array.from(row.querySelectorAll("[data-beat]"), (node) => Number(node.getAttribute("data-beat"))),
  );
}

export function usePreview(index: number, scope: string, steps?: number) {
  const { run, set } = useContext(Preview);
  const active = run?.index === index ? run : null;
  const action = active ? (active.manual ? "Langkah berikutnya" : "Hentikan gambar") : "Putar gambar";
  function preview(button: HTMLButtonElement) {
    if (active) {
      // The resting drawing already contains the final step.
      set(active.manual && active.frame < active.end - 1 ? { ...active, frame: active.frame + 1 } : null);
      return;
    }
    stopReading();
    const row = button.closest(scope)!;
    const end = steps ?? lastBeat(row);
    const manual = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    set({ index, frame: 0, end, manual });
    const bounds = row.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) row.scrollIntoView?.({ block: "nearest" });
  }
  return { active, action, preview, set };
}

export function ReplayControl({ active }: { active: Run | null }) {
  return (
    <span class="repair-control" aria-hidden="true">
      <Icon name={active ? (active.manual ? "next" : "stop") : "watch"} size={22} />
      {active && <i style={{ width: ((active.frame + 1) * 70) / (active.end + 1) + "%" }} />}
    </span>
  );
}

// Feedback reuses the same clock and step mode, without touching the answer form.
export function Replay({
  index,
  label,
  children,
}: {
  index: number;
  label: string;
  children: ComponentChildren;
}) {
  const { active, action, preview } = usePreview(index, ".repair-play");
  return (
    <button
      type="button"
      class="repair-play quiet"
      data-preview={active?.frame}
      aria-pressed={!!active}
      aria-label={action + ". " + label}
      onClick={(event) => preview(event.currentTarget)}
    >
      <span class="repair-art" aria-hidden="true">
        <Frame.Provider value={active?.frame ?? null}>{children}</Frame.Provider>
      </span>
      <ReplayControl active={active} />
    </button>
  );
}

export function MethodRow({
  index,
  speaking = false,
  children,
  listen,
}: {
  index: number;
  speaking?: boolean;
  children: ComponentChildren;
  listen: ComponentChildren;
}) {
  const { active, action, preview, set } = usePreview(index, ".reason-read");
  const name = action + " cara " + (index + 1);
  return (
    <div
      class="reason-read method-row"
      data-speaking={speaking}
      data-preview={active?.frame}
      onClickCapture={(e) => {
        if (!(e.target as Element).closest(".method-play")) set(null);
      }}
      onChangeCapture={() => set(null)}
    >
      <Frame.Provider value={active?.frame ?? null}>{children}</Frame.Provider>
      <div class="method-controls">
        <button
          type="button"
          class="quiet method-play"
          aria-pressed={!!active}
          title={name}
          aria-label={name}
          onClick={(e) => preview(e.currentTarget)}
        >
          <Icon name={active ? (active.manual ? "next" : "stop") : "watch"} size={22} />
          {active && (
            <span aria-hidden="true" class="method-progress">
              <i style={{ width: ((active.frame + 1) * 100) / (active.end + 1) + "%" }} />
            </span>
          )}
        </button>
        {listen}
      </div>
    </div>
  );
}

// The resting view is the complete diagram, including in server-rendered HTML.
export function Cue({
  at,
  children,
  dx = 0,
  dy = 0,
  kind = "show",
  inline = false,
}: {
  at: number;
  inline?: boolean;
  children: ComponentChildren;
  dx?: number;
  dy?: number;
  kind?: "show" | "move" | "fade" | "trace" | "point" | "until";
}) {
  const frame = useContext(Frame);
  const status = frame === null ? "still" : frame < at ? "before" : frame === at ? "now" : "after";
  if (inline)
    return (
      <span data-beat={at} data-effect={kind} data-state={status}>
        {children}
      </span>
    );
  return (
    <g
      data-beat={at}
      data-effect={kind}
      data-state={status}
      style={kind === "move" ? { "--start-x": dx + "px", "--start-y": dy + "px" } : undefined}
    >
      {children}
    </g>
  );
}
