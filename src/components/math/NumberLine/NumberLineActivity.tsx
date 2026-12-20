import { useCallback, useLayoutEffect, useRef, useState } from "preact/hooks";
import {
  createInitialNumberLineState,
  reduceNumberLineState,
  toNumberLineAttemptEvidence,
} from "../../../learning/addition/number-line-evaluator";
import { saveNumberLineAttempt } from "../../../lib/storage/attempt-evidence";
import type { NumberLineIntent, NumberLineProblem } from "../../../types/number-line";
import { NumberLine } from "./NumberLine";

export interface NumberLineActivityProps {
  problem: NumberLineProblem;
}

export function NumberLineActivity({ problem }: NumberLineActivityProps) {
  const [state, setState] = useState(createInitialNumberLineState);
  const startedAt = useRef<number | null>(null);
  const savedActivityId = useRef<string | null>(null);

  useLayoutEffect(() => {
    startedAt.current = performance.now();
  }, []);

  const dispatch = useCallback((intent: NumberLineIntent) => {
    setState((current) => reduceNumberLineState(problem, current, intent));
  }, [problem]);

  useLayoutEffect(() => {
    if (!state.complete || savedActivityId.current === problem.id) return;
    const elapsed = startedAt.current === null ? undefined : Math.round(performance.now() - startedAt.current);
    saveNumberLineAttempt(toNumberLineAttemptEvidence(problem, state, elapsed));
    savedActivityId.current = problem.id;
  }, [problem, state]);

  return <NumberLine problem={problem} state={state} dispatch={dispatch} />;
}
