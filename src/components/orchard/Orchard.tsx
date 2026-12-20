import SoloPractice from "../guide/SoloPractice";
import {NumberSteps,MatchHand} from "../guide/StepCoach";
import SuccessReview from "../guide/SuccessReview";
import {Repair} from "../guide/Repair";
import NumberRepair from "../guide/NumberRepair";
import {useEffect,useRef,useState} from "preact/hooks";
import {change,describe,start,type Action} from "../../learning/orchard/engine";
import GuideButton from "../guide/GuideButton";
import {guide} from "../../lib/guide";
import {stopReading} from "../../lib/read-aloud";
import Icon from "../guide/Icon";
import Apple from "./Apple";
import {Basket, Hand, Tree} from "./OrchardArt";
import "../../styles/orchard.css";

export default function Orchard() {
  const [state,setState]=useState(start);
  const [misses,setMisses]=useState(0);
  const region=useRef<HTMLElement>(null);
  const info=describe(state);
  const {picked,step}=state;
  useEffect(()=>()=>stopReading(),[]);
  const direction=(view:ReturnType<typeof describe>,stage:number)=>view.heading+" "+view.instruction+
    (view.solved?(stage===2?" Tekan panah Coba sendiri untuk berlatih.":" Tekan panah Lanjut."):
      view.asking?" Pilih "+view.choices.join(", atau ")+".":"");
  function act(action:Action,event:MouseEvent) {
    const next=change(state,action);
    if(next===state)return;
    const view=describe(next);
    const origin=action.type==="move"?(
      step===2?region.current?.querySelector(".picked-fruit:last-child"):event.currentTarget as HTMLButtonElement
    )?.getBoundingClientRect():null;
    setState(next);
    if(action.type==="choose"&&!view.solved)setMisses(n=>Math.min(3,n+1));
    else setMisses(0);
    if(action.type==="move"){
      const count=step===2?"Satu apel keluar. ":view.count+". ";
      guide(count+(view.asking?"Berapa di keranjang?":""));
      if(origin&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){
        requestAnimationFrame(()=>{
          const target=region.current?.querySelector<HTMLElement>(step===2?".removed-fruit":".picked-fruit:last-child");
          if(!target?.animate)return;
          const dest=target.getBoundingClientRect();
          const x=origin.left-dest.left+(origin.width-dest.width)/2;
          const y=origin.top-dest.top+(origin.height-dest.height)/2;
          target.animate([
            {transform:`translate(${x}px,${y}px) scale(1.35)`},
            {transform:`translate(${x*.54}px,${y*.55-24}px) scale(1.2)`},
            {transform:"translate(0,0) scale(1)"}
          ],{duration:370,easing:"ease-out"});
        });
      }
    }else if(action.type==="choose"&&!view.solved){
      guide("Coba lagi. Hitung apel di keranjang.");
    }else{
      guide(view.solved?view.heading:view.instruction);
    }
    // When a button disappears, keep the keyboard on the next possible action.
    if((event.detail===0 && next.answer===null) || view.solved || (view.asking && action.type==="move")){
      requestAnimationFrame(()=>{
        const el=region.current?.querySelector<HTMLElement>("[data-next]");
        if(el) el.focus({preventScroll:event.detail!==0});
      });
    }
  }
  const asking=info.asking && !info.solved;
  const fruitIds=Array.from({length:info.target},(_,i)=>i).filter(i=>!picked.includes(i));
  const slots=info.target===3?[0,1,2]:info.target===2?[0,2]:[1];
  const take=step===2 && !info.asking;
  const showNumber=info.solved || (picked.length>0 && !info.asking) || (state.answer!==null && !info.solved);
  const contents=<>
    <span class="picked-row" aria-hidden="true">{Array.from({length:info.count},(_,i)=>
      <span key={i} class="picked-fruit"><Apple gold={i>=info.red}/>
        {state.answer!==null&&!info.solved&&<b style={{animationDelay:i*180+"ms"}}>{i+1}</b>}
      </span>)}</span>
    <Basket/>
    {showNumber && <strong class="fruit-total" aria-hidden="true">{info.count}</strong>}
  </>;
  return <section ref={region} class="orchard home-intro" aria-label="Belajar berhitung di kebun">
    <header class="orchard-copy page-heading">
      <div class="orchard-route" aria-hidden="true">{(["touch","plus","minus"] as const).map((symbol,i)=>
        <span key={symbol} data-now={step===i} data-done={step>i||step===i&&info.solved}>
          <Icon name={step>i||step===i&&info.solved?"check":symbol} size={20}/>
        </span>)}</div>
      <div aria-live="polite" aria-atomic="true">
        <h1>{info.solved && <Icon name="check" size={34}/>}{info.heading}</h1>
        <p>{info.instruction}</p>
        <span class="sr-only">{info.count} apel di keranjang.</span>
      </div>
      {asking && misses>=2 && <NumberSteps key={misses} method="Hitung apel di keranjang." expected={info.count} red={info.red} level={misses}
        scene={{object:"apel",topic:step===0?"menghitung":step===1?"menjumlah":"mengurangi",values:step===0?[info.count]:step===1?[info.red,info.yellow]:[info.count+1,1]}}/>}
      {asking && <div class="fruit-choices" role="group" aria-label="Pilih jumlah apel">
        {info.choices.map(n=><button key={n} data-coach-match={misses>=2&&n===info.count||undefined} data-next type="button" aria-label={n+" apel"} aria-pressed={state.answer===n} onClick={e=>act({type:"choose",value:n},e)}><span>{state.answer===n&&<Icon name="repeat" size={18}/>}{n}</span><span class="quantity-dots" aria-hidden="true">
          {Array.from({length:n},(_,i)=><i key={i}/>)}
        </span>{misses>=2&&n===info.count&&<MatchHand/>}</button>)}
      </div>}
      {asking && misses<2 && state.answer!==null && <Repair key={state.answer}>
        <NumberRepair value={state.answer} expected={info.count}
          scene={{topic:"menjumlah",object:"apel",values:[info.red,info.yellow]}}/>
      </Repair>}
      {info.solved && <SuccessReview expected={info.count} method={info.instruction} red={info.red}
        scene={{object:"apel", topic:step===0?"menghitung":step===1?"menjumlah":"mengurangi",
          values:step===0?[info.count]:step===1?[info.red,info.yellow]:[info.count+1,1]}}/>}
      {info.solved && <SoloPractice key={step} label={step===2?"Kurangi lagi":undefined}
        source={{lessonId:step===0?"menghitung":step===1?"menjumlah":"mengurangi",theme:"apel",seed:step+state.variation*3,expected:info.count}}/>}
      {info.solved && <div class="orchard-continue">
        {step===2 && <a data-next class="button" href="/belajar/menghitung">Coba sendiri <Icon name="next"/></a>}
        <button data-next class={step===2?"quiet":""} onClick={e=>act({type:"next"},e)}>
          {step===2?"Main lagi":"Lanjut"}<Icon name={step===2?"repeat":"next"}/>
        </button>
      </div>}
      <div class="orchard-tools">
        <GuideButton text={direction(info,step)} className="read-fruit" label="Dengarkan" clip={step===0&&!picked.length?"sapa":undefined}/>
        {picked.length>0 && !info.solved && <button type="button" class="restart-fruit" onClick={e=>act({type:"repeat"},e)}><Icon name="repeat" size={20}/>Ulangi</button>}
      </div>
      {step===2 && info.solved && <p class="pause-tip">Boleh istirahat. Coba hitung buah di rumah.</p>}
    </header>
    <div class="orchard-scene" data-retry={state.answer!==null&&!info.solved}>
      <Tree/>
      {step!==2 && fruitIds.map((id,i)=>
        <button type="button" key={step+"-"+id} class="tree-fruit" data-slot={slots[id]} data-next
          aria-label={`Petik apel ${step===0?"merah":"kuning"} ${id+1}`} onClick={e=>act({type:"move",id},e)}>
          <Apple gold={step===1}/>{i===0 && <Hand/>}
        </button>
      )}
      {take ? <button type="button" data-next aria-label="Ambil satu apel dari keranjang" class="fruit-basket" onClick={e=>act({type:"move",id:0},e)}>{contents}<Hand/></button>
        : <div class="fruit-basket">{contents}</div>}
      {step===2 && info.asking && <span class="removed-fruit" role="img" aria-label="Satu apel di luar keranjang"><Apple gold/></span>}
    </div>
  </section>;
}
