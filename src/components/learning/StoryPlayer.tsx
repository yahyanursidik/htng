import type {ComponentChildren} from "preact";
import {useLayoutEffect,useRef} from "preact/hooks";
import {usePlayback,type Playback} from "../guide/usePlayback";
import type {Story} from "../../learning/curriculum/story";
import {Hand} from "../orchard/OrchardArt";
import "../../styles/visual-coach.css";
import Icon from "../guide/Icon";
import Listen from "../guide/Listen";
import "../../styles/story.css";

interface Props {
  story:Story;
  draw:(player:Playback)=>ComponentChildren;
  visible?:boolean;
  handoff?:{label:string;go:()=>void};
  onHelp?:()=>void;
  onExplore?:()=>void;
  onReset?:()=>void;
  special?:"volume"|"waktu"|"median";
  startTogether?:boolean;
  privateMath?:boolean;
  onFinish?:(done:boolean)=>void;
}

// A single cursor drives the illustration, number trail, speech and controls.
// Free exploration and answering are handled outside this player.
export default function StoryPlayer({story,draw,visible=true,handoff,onHelp,onExplore,onReset,special,startTogether,privateMath=false,onFinish}:Props) {
  const {frames,initial,cue,action,follow}=story;
  const player=usePlayback(frames.map(f=>f.spoken??f.words),"",1350,privateMath);
  const {step,done,running,pause}=player;
  const root=useRef<HTMLDivElement>(null);
  const label=step&&follow?follow:action;
  const words=step?frames[step-1]!.words:cue;
  const replay=step&&frames[step-1]?.spoken?frames[step-1]!.spoken!:done&&story.equation?words+" "+story.equation+".":words;
  const seen=frames.slice(0,step);
  const counts=seen.filter(f=>!f.skipCount);
  // A setup like "−25%" is not the first amount of money to pay.
  const numbers=(counts.length?counts:seen.slice(-1)).map(f=>f.value).filter(Boolean);
  if(initial)numbers.unshift(initial);
  if(!done)numbers.push("?");
  const recent=numbers.slice(-4);
  const current=recent.length-(done?1:2);
  function next(auto=false){
    if(auto||step+1===frames.length)onHelp?.();
    onExplore?.();
    player.start(auto);
  }
  function rewind(){
    player.reset();
    onReset?.();
  }
  useLayoutEffect(()=>{
    const fold=root.current?.closest("details");
    function close(){if(!fold?.open)pause();}
    fold?.addEventListener("toggle",close);
    function interrupt(event:Event){
      const el=event.target;
      if(!(el instanceof Element))return;
      if(!root.current?.contains(el)||el.closest(".listen-action,.story-next,.count-voice"))pause();
    }
    document.addEventListener("click",interrupt,true);
    if(startTogether)next(true);
    return ()=>{
      fold?.removeEventListener("toggle",close);
      document.removeEventListener("click",interrupt,true);
    };
  },[]);
  useLayoutEffect(()=>{if(!visible)pause();},[visible]);

  useLayoutEffect(()=>{
    if(!step||!visible||!root.current)return;
    const box=root.current.getBoundingClientRect();
    if(box.height<window.innerHeight-24&&(box.top<0||box.bottom>window.innerHeight)){
      root.current.scrollIntoView?.({block:"nearest"});
    }
  },[step,visible]);

  useLayoutEffect(()=>{onFinish?.(done);},[done]);
  const native=special==="waktu"||special==="volume";
  return <div class={special==="waktu"?"story-player clock-work":"story-player"} ref={root} data-step={step} data-running={running} data-done={done}>
    <div class="story-picture" data-tappable={!done} onClick={event=>{
      // The speaker swaps its SVG immediately. Its old path may already be
      // detached by the time this bubbling handler runs.
      if(event.composedPath().some(el=>el instanceof Element&&el.matches("button,input,a,label,select")))return;
      if(running)pause();
      else if(!done)next();
    }}>{draw(player)}</div>
    <div class="picture-step">
      {(numbers.length>1||done)&&<div class="story-track" aria-hidden="true">
        {recent.map((value,i)=><span key={numbers.length-recent.length+i+"-"+value}>
          {i>0&&<Icon name="next" size={17}/>}<b data-current={i===current}>{value}</b>
        </span>)}
      </div>}
      {done&&story.equation&&<div class="story-equation">{story.equation}</div>}
      <div class="step-line">
        <p aria-live="polite">{words}</p>
        {!!step&&<Listen guidedOnly compact privateMath={privateMath} text={replay} label="Dengar penjelasan gambar"/>}
      </div>
      <div class="step-actions">
        {(!done||native)?<button class="quiet story-advance" data-invite={!running&&!step&&special!=="median"} type="button" disabled={done} onClick={()=>next()}>
          <Icon name="touch" size={21}/>{label}{!running&&!step&&!special&&<Hand/>}
        </button>:<button type="button" class="quiet" onClick={rewind}><Icon name="repeat"/>Ulangi gambar</button>}
        {special==="volume"&&<button type="button" class="quiet" disabled={!step} onClick={player.previous}><Icon name="back"/>Ambil lapisan</button>}
        <button type="button" class={done&&handoff?"story-play quiet":"story-play"} onClick={()=>running?pause():next(true)}>
          <Icon name={running?"pause":"watch"} size={20}/>{running?"Jeda":done?"Putar lagi":step?"Lanjutkan":"Putar contoh"}
        </button>
        {(!!step&&(!done||native)||special==="waktu")&&<button type="button" class="quiet revert" aria-label={special==="waktu"?"Ulangi":"Ulangi gambar"} onClick={rewind}><Icon name="repeat"/></button>}
        {done&&handoff&&<button class="story-next" data-invite="true" type="button" onClick={handoff.go}>{handoff.label}<Icon name="next"/><Hand/></button>}
      </div>
    </div>
  </div>;
}
