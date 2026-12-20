import {needsDeviceVoice,readAloud,stopReading,type Clip} from "./read-aloud";

const preference="pahamhitung.panduan-suara";
const event="pahamhitung:suara";
let enabled:boolean|undefined;
let limited=false;

export function guideEnabled(){
  if(typeof window==="undefined")return false;
  if(enabled===undefined){
    try{enabled=sessionStorage.getItem(preference)==="on";}catch{enabled=false;}
  }
  return enabled;
}
export function setGuide(next:boolean){
  stopReading();
  enabled=next;
  limited=false;
  try{
    if(next)sessionStorage.setItem(preference,"on");
    else sessionStorage.removeItem(preference);
  }catch{/* The current page can still be guided when storage is blocked. */}
  window.dispatchEvent(new Event(event));
}
export function syncGuide(update:(on:boolean,limited:boolean)=>void){
  const refresh=()=>update(guideEnabled(),limited);
  refresh();
  window.addEventListener(event,refresh);
  return ()=>window.removeEventListener(event,refresh);
}

// Only curriculum text, deliberate button choices and object counts may be narrated.
// Never pass arbitrary form input, user names, persistence errors or profile data.
export function guide(text:string,clip?:Clip,onEnd?:(completed:boolean)=>void,onInterrupt?:()=>void,privateMath=false){
  if(!guideEnabled())return;
  const status=(ok:boolean)=>{
    if(limited===!ok)return;
    limited=!ok;
    window.dispatchEvent(new Event(event));
  };
  if(needsDeviceVoice()&&(!window.speechSynthesis||!window.SpeechSynthesisUtterance))status(false);
  return readAloud(text,ok=>{
    status(ok);
    onEnd?.(ok);
  },clip,onInterrupt??(()=>onEnd?.(false)),privateMath);
}
