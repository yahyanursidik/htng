import {StepCoach,MatchHand} from "../../guide/StepCoach";
import {LabRepair} from "../../guide/LabRepair";
import {MethodRepair} from "../../guide/Repair";
import {MethodRow,MethodGroup,useLabChoicesReady} from "../../guide/MethodPreview";
import {LabEnd,StrategyPicture} from "../../guide/LabPictures";
import Icon from "../../guide/Icon";
import LabVoice from "../../guide/LabVoice";
import type { ExplainStrategyIntent, ExplainStrategyProblem, ExplainStrategyViewState } from "../../../types/explain-strategy";
import "./ExplainStrategy.css";
import Listen from "../../guide/Listen";
export function ExplainStrategy({ problem, state, dispatch }: { problem: ExplainStrategyProblem; state: ExplainStrategyViewState; dispatch(intent: ExplainStrategyIntent): void; }) { const ready=useLabChoicesReady();
  const [a, b] = problem.addends; const help=state.attempts>=2&&state.outcome==="not-yet"&&!!state.feedback;
  const summary = problem.family === "count-on" ? `Garis bilangan: mulai dari ${a}, maju ${b} langkah, tiba di ${problem.total}.` : problem.family === "make-ten" ? `Bingkai sepuluh penuh: ${a} dan ${b} menjadi 10.` : `${a} benda dan ${b} benda, semuanya ${problem.total}.`; return <section class="explain-strategy" aria-labelledby="explain-title"><header><h1 id="explain-title">Cara mana yang cocok?</h1><LabVoice opening="Lihat gambarnya. Cara mana yang cocok?" announcement={state.announcement} text={summary+" Pilih cara yang cocok dengan gambar."} label="Dengarkan"/></header><div class="explain-strategy__equation" role="img" aria-label={`${a} ditambah ${b} sama dengan ${problem.total}`}><span aria-hidden="true">{a} + {b} = {problem.total}</span></div><div class="explain-strategy__representation" data-kind={problem.representation.kind} role="img" aria-label={summary}><p>{problem.family === "count-on" ? `Mulai ${a} → ${problem.total}` : problem.family === "make-ten" ? "Semua 10 ruang terisi" : `${a} benda + ${b} benda`}</p>
    {problem.family==="count-on"?<div class="jump-route" aria-hidden="true">
      {Array.from({length:b+1},(_,i)=><div key={i}>
        {i>0&&<svg viewBox="0 0 50 35" preserveAspectRatio="none" fill="none" stroke="#1979ac" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 31Q22-17 47 29m-11-4 11 4-1-12"/>
        </svg>}
        <b>{a+i}</b>
      </div>)}
    </div>:<div aria-hidden="true" class={problem.family==="make-ten"?"strategy-frame":""}>
      {Array.from({length:problem.total},(_,i)=><span key={i} class={i<a?"initial":"added"}/>)}
    </div>}
    </div>{!state.complete && <><fieldset class="explain-strategy__choices" role="radiogroup" disabled={!ready} aria-busy={!ready}><legend><Icon name="touch" size={20}/> Cara mana yang cocok dengan gambar ini?</legend>
    {help&&<StepCoach key={state.attempts} field="method" label={summary} level={state.attempts}>{()=><StrategyPicture a={a} b={b} method={problem.targetStrategy}/>}</StepCoach>}
    <MethodGroup key={problem.id}>{problem.choices.map((choice,i) => <MethodRow index={i} key={choice.id} listen={<Listen guidedOnly text={choice.label+". "+choice.explanation} label={"Dengar cara "+(i+1)} compact/>}><label data-coach-match={help&&choice.id===problem.targetStrategy||undefined}><input type="radio" name="strategy" checked={state.selectedStrategy === choice.id} onClick={(event) => dispatch({ type: "select-strategy", value: choice.id, input: event.detail === 0 ? "keyboard" : "pointer" })} />{help&&choice.id===problem.targetStrategy&&<MatchHand/>}<StrategyPicture a={a} b={b} method={choice.id}/><span><strong>{choice.label}</strong><small>{choice.explanation}</small></span></label></MethodRow>)}</MethodGroup></fieldset><button type="button" class="explain-strategy__primary" disabled={!ready} onClick={() => dispatch({ type: "submit" })}><Icon name="check" size={21}/>Cek cara</button></>}
    {state.feedback&&state.outcome==="not-yet"&&state.selectedStrategy&&!state.complete&&
      <LabRepair level={state.attempts} field=".explain-strategy__choices" reason>
        <MethodRepair choice={<StrategyPicture a={a} b={b} method={state.selectedStrategy}/>}
          model={<StrategyPicture a={a} b={b} method={problem.targetStrategy}/>}
          label="Cocokkan cara menghitung dengan gambar."/>
      </LabRepair>}
    {state.feedback && <p class="explain-strategy__feedback" data-tone={state.feedback.tone} role={state.feedback.tone === "correct" ? "status" : undefined}><Icon name={state.feedback.tone==="correct"?"check":"repeat"} size={22}/> {state.feedback.message}</p>}{state.attempts > 0 && !state.complete && <div>{state.activeHint && <aside class="explain-strategy__hint"><h2>Petunjuk {state.activeHint.level}</h2><StrategyPicture a={a} b={b} method={problem.family}/><p>{state.activeHint.content}</p></aside>}{state.revealedHintLevels.length < 5 && <button type="button" class="explain-strategy__text" onClick={() => dispatch({ type: "request-hint" })}><Icon name="hint" size={21}/> {state.revealedHintLevels.length ? "Petunjuk berikutnya" : "Petunjuk"}</button>}</div>}{state.complete&&<LabEnd activity="A12" a={a} b={b} method={state.selectedStrategy??problem.family}/>}
      <p class="sr-only" aria-live="polite">{state.announcement}</p></section>; }
