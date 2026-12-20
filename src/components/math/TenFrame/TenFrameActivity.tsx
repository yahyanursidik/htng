import { useCallback, useLayoutEffect, useRef, useState } from "preact/hooks";
import {
  createInitialTenFrameState,
  reduceTenFrameState,
  toTenFrameAttemptEvidence,
} from "../../../learning/addition/ten-frame-evaluator";
import { saveTenFrameAttempt } from "../../../lib/storage/attempt-evidence";
import type { TenFrameIntent, TenFrameProblem } from "../../../types/ten-frame";
import { TenFrame } from "./TenFrame";

export interface TenFrameActivityProps {
  problem: TenFrameProblem;
}

export function TenFrameActivity({ problem }: TenFrameActivityProps) {
  const [state, setState] = useState(createInitialTenFrameState);
  const startedAt = useRef<number | null>(null);
  const savedActivityId = useRef<string | null>(null);

  useLayoutEffect(() => {
    startedAt.current = performance.now();
  }, []);

  const dispatch = useCallback(
    (intent: TenFrameIntent) => {
      setState((current) => reduceTenFrameState(problem, current, intent));
    },
    [problem],
  );

  useLayoutEffect(() => {
    if (!state.complete || savedActivityId.current === problem.id) return;
    const elapsed = startedAt.current === null ? undefined : Math.round(performance.now() - startedAt.current);
    saveTenFrameAttempt(toTenFrameAttemptEvidence(problem, state, elapsed));
    savedActivityId.current = problem.id;
  }, [problem, state]);

  return (
    <TenFrame
      problem={problem}
      state={state}
      dispatch={dispatch}
    />
  );
}
