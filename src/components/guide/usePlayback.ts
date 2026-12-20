import {useLayoutEffect,useRef,useState} from "preact/hooks";
import {guide,guideEnabled} from "../../lib/guide";
import {stopReading} from "../../lib/read-aloud";

// A tap moves one step. Play follows the same steps, waiting for each spoken
// number to finish. The child can still count if sound fails or is turned off.
export function usePlayback(path:readonly string[],conclusion="",minimumMs=720,privateMath=false){
  const [step,display]=useState(0);
  const [running,run]=useState(false);
  const timer=useRef<number|undefined>(undefined);
  const cancelVoice=useRef<(()=>void)|undefined>(undefined);
  const revision=useRef(0);
  const done=step===path.length;
  function cancel(){
    revision.current++;
    window.clearTimeout(timer.current);
    cancelVoice.current?.();
    cancelVoice.current=undefined;
  }
  function pause(){
    cancel();
    run(false);
  }
  useLayoutEffect(()=>{
    function onHide(){if(document.hidden)pause();}
    document.addEventListener("visibilitychange",onHide);
    return ()=>{
      document.removeEventListener("visibilitychange",onHide);
      cancel();
    };
  },[]);

  function beat(n:number,auto:boolean){
    const id=revision.current;
    const last=n===path.length;
    const start=performance.now();
    display(n);
    run(auto&&!last);
    const afterNumber=()=>{
      if(id!==revision.current||(!last&&!auto))return;
      const dwell=Math.max(100,minimumMs-(performance.now()-start));
      timer.current=window.setTimeout(()=>{
        if(id!==revision.current)return;
        if(last){
          if(conclusion&&guideEnabled())cancelVoice.current=guide(conclusion);
        }else beat(n+1,true);
      },dwell);
    };
    if(guideEnabled()){
      cancelVoice.current=guide(path[n-1]!,undefined,afterNumber,()=>{
        if(id===revision.current)pause();
      },privateMath);
    }else afterNumber();
  }
  function start(auto:boolean,fromStart=false){
    pause();
    stopReading();
    beat(fromStart||done?1:step+1,auto);
  }
  function seek(position:number){
    pause();
    stopReading();
    display(position);
  }
  function reset(){seek(0);}
  function previous(){
    if(step<2)reset();
    else {pause();stopReading();beat(step-1,false);}
  }
  return {step,running,done,pause,start,reset,seek,previous};
}
export type Playback=ReturnType<typeof usePlayback>;
