import {useEffect,useRef} from "preact/hooks";
import {guide} from "../../../lib/guide";
import Icon from "../../guide/Icon";
import Listen from "../../guide/Listen";

interface Props {
  explanation:string;
  label:string;
  onStep:()=>void;
  onReset:()=>void;
  done:boolean;
  started?:boolean;
}

// Keep each reversible step in the picture. It never submits or changes an answer.
export default function Step({explanation,label,onStep,onReset,done,started}:Props) {
  const touched=useRef(false);
  useEffect(()=>{
    if(!touched.current)return;
    touched.current=false;
    guide(explanation);
  },[explanation,done]);
  return <div class="picture-step">
    <div class="step-line">
      <p role="status">{explanation}</p>
      <Listen guidedOnly compact text={explanation+(done?"":" Ketuk tombol "+label+".")} label="Dengar penjelasan gambar"/>
    </div>
    <div class="step-actions">
      <button type="button" onClick={()=>{touched.current=true;if(done)onReset();else onStep();}} class="quiet">
        <Icon name={done?"repeat":"touch"} size={21}/>{done?"Ulangi gambar":label}
      </button>
      {started&&!done&&<button type="button" class="quiet revert" onClick={()=>{touched.current=true;onReset();}} aria-label="Ulangi gambar"><Icon name="repeat"/></button>}
    </div>
  </div>;
}
