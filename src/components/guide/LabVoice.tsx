import {useEffect,useRef} from "preact/hooks";
import {guide} from "../../lib/guide";
import GuideButton from "./GuideButton";
import Listen from "./Listen";

interface Props {
  text:string;
  announcement:string;
  opening?:string;
  label?:string;
  accessibleLabel?:string;
}
export default function LabVoice({text,opening,announcement,label,accessibleLabel}:Props){
  const previous=useRef(announcement);
  useEffect(()=>{
    if(previous.current===announcement)return;
    previous.current=announcement;
    if(!announcement)return;
    // An action may change the diagram and the screen reader announcement together.
    guide(announcement);
  },[announcement]);
  return <div class="prompt-controls">
    <GuideButton text={opening??text} replay={false}/>
    <Listen guidedOnly text={text} compact label={label} accessibleLabel={accessibleLabel}/>
  </div>;
}
