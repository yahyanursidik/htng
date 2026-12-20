import type {Fact} from "../../learning/tables/engine";
import {playLabel} from "../../learning/tables/teaching";
import {Hand} from "../orchard/OrchardArt";
import Icon from "../guide/Icon";
import AppleModel from "./AppleModel";
import type {Counting} from "./useCounting";

export function CountPane({item,demo,reset,preview=false}:{
  item:Fact;demo:Counting;reset:()=>void;preview?:boolean
}){
  const {step,running,path,done}=demo;
  // The strip belongs to the whole scene, so 12 does not look like the
  // contents of the fourth plate. Only reveal values already counted.
  const visible=path.slice(Math.max(0,step-4),step);
  const restart=done||preview;
  const label=restart?"Ulangi gambar":running?"Jeda pada gambar":"Hitung satu langkah";
  function tap(){
    if(running)demo.pause();
    else if(restart)reset();
    else demo.start(false);
  }
  return <button type="button" class="tap-picture" aria-label={label} data-step={step}
    data-running={running} data-end={done} onClick={tap}>
    <AppleModel item={item} shown={restart} step={restart?path.length:step} quiz={preview}/>
    <span class="count-strip" aria-hidden="true">
      {!step&&!preview&&<Hand/>}
      {visible.map((count,i)=><span class="count-beat" key={step-visible.length+i}>
        {i>0&&<Icon name="next" size={18}/>}<b>{count}</b>
      </span>)}
      <span class="tap-cue">
        <Icon name={restart?"repeat":running?"pause":"touch"} size={24}/>
        {!step&&(restart?"Ulangi gambar":"Ketuk gambar")}
      </span>
    </span>
  </button>;
}

export function WatchButton({item,demo,quiet=false}:{item:Fact;demo:Counting;quiet?:boolean}){
  return <button type="button" class={quiet?"quiet watch-steps":"watch-steps"}
    onClick={()=>{
      if(demo.running){
        demo.pause();
      }else demo.start(true);
    }}>
    <Icon name={demo.running?"pause":"watch"} size={21}/>
    {demo.running?"Jeda":demo.step?"Lanjutkan":playLabel(item)}
  </button>;
}
