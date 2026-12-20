import {RetryTrail,type RetryMark} from "../../guide/RetryTrail";
import {StoryRepair} from "../../guide/LabRepair";
import {MethodRow,MethodGroup,useLabChoicesReady} from "../../guide/MethodPreview";
import {MatchHand} from "../../guide/StepCoach";
import {StoryAction,LabEnd,LabHint,ObjectMark,LabSteps} from "../../guide/LabPictures";
import Icon from "../../guide/Icon";
import LabVoice from "../../guide/LabVoice";
import { createStoryObjectStrip } from "../../../learning/addition/story-problem-generator";
import type { StoryProblemInputMethod, StoryProblemIntent, StoryProblem as StoryProblemData, StoryProblemViewState } from "../../../types/story-problem";
import "./StoryProblem.css";
export interface StoryProblemProps { problem: StoryProblemData; state: StoryProblemViewState; dispatch(intent: StoryProblemIntent): void; }
function input(event: MouseEvent): StoryProblemInputMethod { return event.detail === 0 ? "keyboard" : "pointer"; }
export function StoryProblem({ problem, state, dispatch }: StoryProblemProps) {
  const ready=useLabChoicesReady();
  const [a, b] = problem.addends; const showStrip = problem.scaffold !== "story-symbolic" || state.objectStripRevealed; const strip = problem.objectStrip ?? createStoryObjectStrip(a, b, problem.story.item); const compact = problem.scaffold !== "objects-visible";
  const last=state.observations.at(-1);
  const methodMisses=state.observations.filter(o=>o.event==="take-away").length;
  const numberMisses=state.observations.filter(o=>o.answer!==problem.total).length;
  const both=last?.event==="take-away"&&last.answer!==problem.total;
  const field=state.selectedEvent===undefined?"method":"number";
  const retry:RetryMark|undefined=state.status==="answering"&&last?.answer!==undefined&&
    ((field==="method" && last.event==="take-away" && (both || state.selectedResult===problem.total))||
     (field==="number" && state.selectedResult===undefined && last.answer!==problem.total && (both || state.selectedEvent==="add-to")))?
    {field, value:String(last.answer),expected:problem.total, both,
      level:field==="method"?methodMisses:numberMisses,
      reason:last.event==="add-to"?0:1,correctReason:0,scene:{topic:"menjumlah",values:[a,b]}}:undefined;
  const helpMethod=retry?.field==="method"&&methodMisses>=2;
  const helpNumber=retry?.field==="number"&&numberMisses>=2;
  return <section class="story-problem-activity" aria-labelledby="story-prompt">
    <header class="story-problem-activity__header"><h1 id="story-prompt">Cerita penjumlahan</h1><LabVoice announcement={state.announcement} text={[problem.story.initialSentence,problem.story.changeSentence,problem.story.question].join(" ")} label="Ulangi cerita" accessibleLabel="Ulangi cerita dengan suara"/></header>
    <article class="story-problem__story" aria-label="Cerita soal"><p>{problem.story.initialSentence}</p><p data-cue={state.activeHint?.level === 1 ? "visible" : undefined}>{problem.story.changeSentence}</p><p>{problem.story.question}</p></article>
    {showStrip && <div class={`story-problem__strip ${compact ? "story-problem__strip--compact" : ""}`} role="img" aria-label={`${a} ${strip.itemLabel} sudah ada dan ${b} ${strip.itemLabel} ditambah, jadi ${strip.total} ${strip.itemLabel}.`}>
      <div class="story-problem__group"><p>{compact ? "Sudah ada" : `${a} ${strip.itemLabel} sudah ada`}</p><div aria-hidden="true">{Array.from({ length: a }, (_, index) => <span class="story-problem__counter story-problem__counter--initial" key={index}><ObjectMark item={problem.story.item}/></span>)}</div></div>
      <span class="story-problem__join" aria-hidden="true">+</span>
      <div class="story-problem__group"><p>{compact ? "Ditambah" : `${b} ${strip.itemLabel} ditambah`}</p><div aria-hidden="true">{Array.from({ length: b }, (_, index) => <span class="story-problem__counter story-problem__counter--added" key={index} style={{animationDelay:index*170+"ms"}}><ObjectMark item={problem.story.item}/></span>)}</div></div>
    </div>}
    <div class="story-problem__equation" role="img" aria-label={`${a} ditambah ${b} sama dengan ${state.selectedResult ?? "kosong"}`}><span aria-hidden="true">{a}</span><span aria-hidden="true">+</span><span aria-hidden="true">{b}</span><span aria-hidden="true">=</span><span aria-hidden="true">{state.selectedResult ?? "?"}</span></div>
    {!state.complete && <div class="story-problem__answers">
      <fieldset class="story-problem__fieldset" role="radiogroup" disabled={!ready} aria-busy={!ready}><legend><Icon name="touch" size={20}/> Apa yang terjadi?</legend><div class="story-problem__event-grid">{retry?.field==="method"&&(!both||helpMethod)&&<RetryTrail mark={retry} model={<StoryAction a={a} b={b} item={strip.itemLabel} take={false}/>}/>}<MethodGroup key={problem.id}>
       {(["add-to","take-away"] as const).map((event,i)=><MethodRow key={event} index={i} listen={null}>
        <label data-coach-match={helpMethod&&i===0||undefined} data-previous={retry?.field==="method"&&retry.reason===i?true:undefined}><input type="radio" name="story-event" checked={state.selectedEvent===event}
          onClick={e=>dispatch({type:"select-event",value:event,input:input(e)})}/>
          {helpMethod&&i===0&&<MatchHand/>}
          <StoryAction a={a} b={b} item={strip.itemLabel} take={i===1}/>
          <span>{i?"Berkurang":"Bertambah"}</span></label>
       </MethodRow>)}
      </MethodGroup></div></fieldset>
      <fieldset class="story-problem__fieldset" role="radiogroup" disabled={!ready} aria-busy={!ready}><legend><Icon name="calculator" size={20}/> Berapa jumlahnya sekarang?</legend><div class="story-problem__number-grid">{helpNumber?<LabSteps a={a} b={b} level={numberMisses} method="items" item={strip.itemLabel}/>:retry?.field==="number"&&!both&&<RetryTrail mark={retry}/>}{problem.answerOptions.map((value) => <label key={value} data-coach-match={helpNumber&&value===problem.total||undefined} data-previous={retry?.field==="number"&&Number(retry.value)===value?true:undefined}><input type="radio" name="story-total" value={value} checked={state.selectedResult === value} onClick={(event) => dispatch({ type: "select-result", value, input: input(event) })} /><span>{value}</span>{helpNumber&&value===problem.total&&<MatchHand/>}</label>)}</div></fieldset>
      <button type="button" class="story-problem__primary-action" disabled={!ready} data-state={state.status === "incorrect" ? "error" : "default"} onClick={() => dispatch({ type: "submit" })}><Icon name="check" size={21}/>Cek jawaban</button>
    </div>}
    {state.status==="incorrect" && state.selectedResult!==undefined && <StoryRepair repeated={state.attempts>=2}
      level={Math.max(last?.event==="take-away"?methodMisses:0,last?.answer!==problem.total?numberMisses:0)} resetPart={()=>dispatch({type:"retry-part"})}
      a={a} b={b} item={strip.itemLabel} take={state.selectedEvent==="take-away"} value={state.selectedResult}/>}
    {state.feedback && <p class="story-problem__feedback" data-tone={state.feedback.tone} role={state.feedback.tone === "correct" ? "status" : undefined}><Icon name={state.feedback.tone==="correct"?"check":"repeat"} size={22}/> {state.feedback.message}</p>}
    {state.attempts > 0 && !state.complete && <div class="story-problem__hint-area">{state.activeHint && <aside class="story-problem__hint" aria-labelledby="story-hint"><h2 id="story-hint">Petunjuk {state.activeHint.level}</h2><LabHint a={a} b={b} level={state.activeHint.level}/><p>{state.activeHint.content}</p></aside>}{state.revealedHintLevels.length < 5 && <button type="button" class="story-problem__text-action" onClick={() => dispatch({ type: "request-hint" })}><Icon name="hint" size={21}/> {state.revealedHintLevels.length ? "Petunjuk berikutnya" : "Petunjuk"}</button>}</div>}
    {state.complete&&<LabEnd activity="A11" a={a} b={b} method="items" item={strip.itemLabel}/>}
      <p class="sr-only" aria-live="polite" aria-atomic="true">{state.announcement}</p>
  </section>;
}
