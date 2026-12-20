import {spokenMath} from "./spoken-math";
import type {Clip} from "./voice-lines";
export {spokenMath};
export {recordings,type Clip} from "./voice-lines";

// Resolve once per page, before the first interaction. A failing local player
// must not silently substitute a different speaker halfway through a lesson.
type Mode="device"|"local"|"unavailable";
const appPage=typeof document!=="undefined"&&document.querySelector('meta[name="application-name"][content="PahamHitung"]');
let mode:Mode|undefined=appPage?undefined:"device";
const detected=appPage?fetch("/api/pemandu",{credentials:"omit",signal:AbortSignal.timeout(4000)})
  .then(async response=>{
    if(response.status===404)return "device" as const;
    if(!response.ok)throw new Error();
    return (await response.json()).mode==="local"?"local" as const:"device" as const;
  }).catch(()=>"unavailable" as const).then(value=>mode=value):null;

export function needsDeviceVoice(){return mode==="device";}

type End=(ok:boolean)=>void;
type Reading={cancel:()=>void;interrupted:()=>void;abort:AbortController};
let active:Reading|undefined;

/** One audio channel across islands. A superseded clip must never start its old prompt. */
export function stopReading() {
  const previous=active;
  if(!previous)return;
  active=undefined;
  previous.abort.abort();
  previous.cancel();
  previous.interrupted();
}

export function readAloud(text:string,done:End=()=>{},clip?:Clip,interrupted=()=>done(true),privateMath=false) {
  stopReading();
  const abort=new AbortController();
  const job:Reading={interrupted,cancel:()=>{},abort};
  active=job;
  const finish=(ok:boolean)=>{
    if(active!==job)return;
    active=undefined;
    done(ok);
  };
  const speak=()=>{
    if(active!==job)return;
    if(!text){finish(true);return;}
    const synth=window.speechSynthesis;
    if(!synth||!window.SpeechSynthesisUtterance){finish(false);return;}
    try{
      const utterance=new SpeechSynthesisUtterance(spokenMath(privateMath?text.replace(/\s[−-]\s/g," dikurangi "):text));
      utterance.lang="id-ID";
      const available=synth.getVoices();
      const voices=available.filter(voice=>/^id([-_]|$)/i.test(voice.lang));
      const voice=voices.find(v=>v.localService)??voices[0];
      if((available.length&&!voice)||(privateMath&&!voice?.localService)){finish(false);return;}
      if(voice)utterance.voice=voice;
      utterance.rate=.88;
      utterance.onend=()=>finish(true);
      utterance.onerror=()=>finish(false);
      job.cancel=()=>synth.cancel();
      synth.speak(utterance);
    }catch{finish(false);}
  };

  const play=(url:string,next:(ok:boolean)=>void,limit:number)=>{
    try{
      const track=new Audio(url);
      if(mode==="local")track.playbackRate=privateMath?1:0.93;
      let settled=false;
      const timeout=window.setTimeout(()=>complete(false),limit);
      function detach(){
        settled=true;
        window.clearTimeout(timeout);
        track.onended=null;
        track.onerror=null;
        track.pause();
      }
      function complete(ok:boolean){
        if(settled||active!==job)return;
        detach();
        next(ok);
      }
      job.cancel=detach;
      track.onended=()=>complete(true);
      track.onerror=()=>complete(false);
      void track.play()?.catch(()=>complete(false));
    }catch{next(false);}
  };
  // Prepare the dynamic line while the opening clip plays. Discard every
  // remaining step if a new tap, a stop, or a page change interrupts this job.
  let wav:Promise<Blob|null>|undefined;
  function prepare(selected:Mode){
    if(selected!=="local"||!text||active!==job)return;
    if(privateMath){
      wav=import("./number-audio").then(({mathWav})=>mathWav(text)).catch(()=>null);
      return;
    }
    wav=fetch("/api/pemandu",{
      method:"POST",credentials:"omit",signal:AbortSignal.any([abort.signal,AbortSignal.timeout(28000)]),
      headers:{"Content-Type":"application/json","X-Paham-Pemandu":"1"},
      body:JSON.stringify({text})
    }).then(response=>response.ok&&response.headers.get("content-type")?.startsWith("audio/wav")?response.blob():null)
      .catch(()=>null);
  }
  if(mode)prepare(mode);
  else void detected?.then(prepare);
  async function line(){
    if(!mode)await detected;
    if(active!==job)return;
    if(!text){finish(true);return;}
    if(mode==="device"){speak();return;}
    if(mode!=="local"){finish(false);return;}
    const data=await wav;
    if(active!==job)return;
    if(!data){finish(false);return;}
    const url=URL.createObjectURL(data);
    const release=()=>URL.revokeObjectURL(url);
    play(url,ok=>{release();finish(ok);},Math.max(8000,5000+data.size/43));
    const detach=job.cancel;
    job.cancel=()=>{detach();release();};
  }
  if(clip&&typeof Audio!=="undefined"){
    play("/audio/pemandu/"+clip+".mp3",()=>void line(),7600);
  }else void line();
  return ()=>{if(active===job)stopReading();};
}

if(typeof window!=="undefined"){
  window.addEventListener("pagehide",stopReading);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopReading();});
}
