import {StepCoach, MatchHand} from "../../guide/StepCoach";
import {TransferRepair} from "../../guide/LabRepair";
import {MethodRow,MethodGroup,useLabChoicesReady} from "../../guide/MethodPreview";
import {LabEnd,LabHint,ContextPicture} from "../../guide/LabPictures";
import Icon from "../../guide/Icon";
import LabVoice from "../../guide/LabVoice";
import type { TransferIntent, TransferProblem, TransferViewState } from "../../../types/transfer";
import "./Transfer.css";
import Listen from "../../guide/Listen";
export function Transfer({ problem, state, dispatch }: { problem: TransferProblem; state: TransferViewState; dispatch(intent: TransferIntent): void }) { const ready=useLabChoicesReady();
  const [a, b] = problem.addends;
  const match=problem.contexts.find(context=>context.kind==="match")!;
  const help=state.attempts>=2&&!!state.feedback;
  const selected = problem.contexts.find(context=>context.id===state.selectedContextId);
  return <section class="transfer" aria-labelledby="transfer-title"><h1 id="transfer-title">Cerita mana yang cocok?</h1><LabVoice announcement={state.announcement} text={a+" + "+b+" = "+problem.total+". Pilih cerita yang cocok."}/><div class="transfer__equation" role="img" aria-label={`${a} ditambah ${b} sama dengan ${problem.total}`}>{a} + {b} = {problem.total}</div>{state.objectStripRevealed && <p class="transfer__strip" role="img" aria-label={`${a} benda dan ${b} benda menjadi ${problem.total}`}>{Array.from({ length: problem.total }, (_, i) => <span class={i < a ? "initial" : "added"} aria-hidden="true" key={i} />)}</p>}{!state.complete && <><fieldset class="transfer__choices" role="radiogroup" disabled={!ready} aria-busy={!ready}><legend><Icon name="touch" size={20}/> Pilih cerita yang cocok dengan persamaan.</legend>
    {help&&<StepCoach field="method" key={state.attempts} level={state.attempts} label={match.lines.join(" ")}>{()=><ContextPicture {...match}/>}</StepCoach>}
    <MethodGroup key={problem.id}>{problem.contexts.map((context,i) => <MethodRow index={i} key={context.id} listen={<Listen guidedOnly text={context.lines.join(" ")} label={"Dengar cerita "+(i+1)} compact/>}><label data-coach-match={help&&context.id===match.id||undefined}><input type="radio" name="transfer-context" checked={state.selectedContextId === context.id} onClick={(event) => dispatch({ type: "select-context", value: context.id, input: event.detail === 0 ? "keyboard" : "pointer" })} />{help&&context.id===match.id&&<MatchHand/>}<ContextPicture {...context}/><span>{context.lines.map((line) => <span key={line}>{line}</span>)}</span></label></MethodRow>)}</MethodGroup></fieldset><button class="transfer__primary" disabled={!ready} type="button" onClick={() => dispatch({ type: "submit" })}><Icon name="check" size={21}/>Cek pilihan</button></>}
  {state.feedback && !state.complete && selected && <TransferRepair level={state.attempts} choice={selected} a={a} b={b}/>}
  {state.feedback && <p class="transfer__feedback" data-tone={state.feedback.tone} role={state.feedback.tone === "correct" ? "status" : undefined}><Icon name={state.feedback.tone==="correct"?"check":"repeat"} size={22}/> {state.feedback.message}</p>}{state.attempts > 0 && !state.complete && <div>{state.activeHint && <aside class="transfer__hint"><h2>Petunjuk {state.activeHint.level}</h2><LabHint a={a} b={b} level={state.activeHint.level}/><p>{state.activeHint.content}</p></aside>}{state.revealedHintLevels.length < 5 && <button class="transfer__text" type="button" onClick={() => dispatch({ type: "request-hint" })}><Icon name="hint" size={21}/> {state.revealedHintLevels.length ? "Petunjuk berikutnya" : "Petunjuk"}</button>}</div>}{state.complete&&<LabEnd activity="A13" a={a} b={b} method="items" item={selected?.item}/>}
      <p class="sr-only" aria-live="polite">{state.announcement}</p></section>; }
