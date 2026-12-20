import {useEffect,useRef,useState} from "preact/hooks";
import {guide,guideEnabled,setGuide,syncGuide} from "../../lib/guide";
import type {Clip} from "../../lib/read-aloud";
import Icon from "./Icon";
import "../../styles/guide.css";

export function useGuide(){
  const [on,update]=useState(false);
  useEffect(()=>syncGuide(update),[]);
  return on;
}

interface Props {
  text:string;
  label?:string;
  accessibleLabel?:string;
  clip?:Clip;
  ready?:boolean;
  autoRead?:boolean;
  scene?:string|number;
  replay?:boolean;
  className?:string;
}
export default function GuideButton({text,label="Pandu aku",accessibleLabel,clip,ready=true,autoRead=true,scene=0,replay=false,className=""}:Props){
  const [on,setOn]=useState(false),[limited,setLimited]=useState(false);
  const last=useRef<string|number|undefined>(undefined);
  useEffect(()=>syncGuide((value,partial)=>{setOn(value);setLimited(partial);}),[]);
  // A new page/round may continue an opted-in session. Changing a label never restarts audio.
  useEffect(()=>{
    if(!autoRead||!ready||!guideEnabled()||last.current===scene)return;
    last.current=scene;
    return guide(text,clip);
  },[scene,ready,autoRead]);
  function toggle(){
    const next=!guideEnabled();
    last.current=scene;
    setGuide(next);
    if(next)guide(text,clip);
  }
  return <div class="voice-guide" data-active={on}>
    <button type="button" class={"guide-toggle "+className} aria-pressed={on} onClick={toggle}
      disabled={!ready} aria-label={on?"Matikan suara":accessibleLabel??label}>
      <Icon name={on?"stop":"sound"} size={22}/><span>{on?"Matikan suara":label}</span>
    </button>
    {on&&replay&&<button type="button" class="guide-repeat quiet" aria-label="Ulangi panduan" onClick={()=>guide(text,clip)}>
      <Icon name="repeat" size={22}/>
    </button>}
    {on&&limited&&<small role="alert">Soal belum bisa dibacakan. Ikuti gambar atau ketuk ulang suara.</small>}
  </div>;
}
