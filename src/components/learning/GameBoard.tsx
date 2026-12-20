import {useEffect,useRef,useState} from "preact/hooks";
import {transition,type Challenge,type Action} from "../../learning/cpa/engine";
import {gameStory,moveCue,nextMove} from "../../learning/cpa/coaching";
import {guide} from "../../lib/guide";
import Icon from "../guide/Icon";
import Listen from "../guide/Listen";
import CPAPicture from "./CPAPicture";
import {useTransfer} from "./pictures/useTransfer";
import StoryPlayer from "./StoryPlayer";

interface BoardProps {
  q:Challenge;
  state:number[];
  act:(action:Action)=>void;
  demonstrate:()=>void;
  check:()=>void;
  confirmed?:boolean;
}
export function GameBoard({q,state,act,demonstrate,check,confirmed}:BoardProps){
  const {gameId,mode}=q;
  const next=nextMove(q,state);
  const cue=moveCue(q,next);
  const transfer=useTransfer<HTMLElement>();
  const board=useRef<HTMLDivElement>(null);
  const [source,choose]=useState<number|null>(null);

  const from=next?.type==="move"?next.from:undefined;
  const to=next?.type==="move"?next.to:undefined;
  const index=next?.type==="change"?next.index:undefined;
  useEffect(()=>{
    if(state===q.initial&&source===null)return;
    const target=board.current?.querySelector("[data-point=true]");
    target?.scrollIntoView?.({block:"nearest"});
  },[state,source]);

  function button(action:Action,label:string,symbol?:string,quiet=true){
    const point=(
      action.type==="change"?next?.type==="change"&&action.index===index&&action.delta===next.delta:
      action.type==="exchange"?next?.type==="exchange"&&action.split===next.split:
      from===action.from&&to===action.to
    );
    return <button type="button" aria-label={label} data-point={point} class={quiet?"quiet":""}
      disabled={transition(q,state,action)===state} onClick={()=>{choose(null);act(action);}}>
      {!symbol&&<Icon size={21} name={action.type==="change"?(mode==="line"?action.delta>0?"next":"back":action.delta>0?"plus":"minus"):"repeat"}/>}
      {action.type==="move"&&gameId==="ambil"?<><Icon name={action.to?"next":"back"}/>{label}</>:symbol??label}
    </button>;
  }
  const change=(index:number,delta:1|-1,label:string)=>button({type:"change",index,delta},label);
  const pair=(i:number)=><div class="bin-actions">
    {button({type:"change",index:i,delta:1},"Tambah ke "+q.labels[i],"+",false)}
    {button({type:"change",index:i,delta:-1},"Ambil dari "+q.labels[i],"−")}
  </div>;
  const asking=mode==="redistribute"&&source!==null&&source!==from&&from!==undefined;
  const instruction=asking?"Batalkan dulu. Ambil dari tumpukan yang lebih tinggi.":
    source!==null&&to!==undefined?"Taruh satu di "+q.labels[to]+".":cue;
  return <div ref={board} class="game-board" data-confirmed={confirmed}>
    <div class="question-sign" aria-hidden="true">
      {gameId==="senilai"?q.expected/2+"/4 = ?/8":gameId==="tukar"?"10 × 1 ↔ 1 × 10":
        mode==="select"&&gameId!=="ubin"?q.target.reduce((s,n)=>s+n,0)+" / "+q.columns:
        q.equation+" = ?"}
    </div>
    <div class="game-cue">
      <Icon name={next?"touch":"check"}/><p aria-live="polite">{instruction}</p>
      <Listen guidedOnly compact text={instruction} label="Dengar langkah berikutnya"/>
    </div>
    {gameId==="gabungkan"||gameId==="ambil"?<figure class="beginner-bins" ref={transfer}>
      <figcaption class="sr-only" aria-live="polite">{state.map((n,i)=>q.labels[i]+": "+n).join(", ")}</figcaption>
      {state.map((n,i)=><div key={i} class="cpa-bin" data-pile={mode==="transfer"?"":undefined}>
        <h3>{q.labels[i]} <strong>{n}</strong></h3>
        <div class="cpa-dots" aria-hidden="true">{Array.from({length:n},(_,index)=><span key={index} class="cpa-dot"/>)}</div>
        {gameId==="gabungkan"&&pair(i)}
      </div>)}
      {gameId==="ambil"&&<div class="bin-actions">
        {button({type:"move",from:0,to:1},"Ambil 1","Ambil 1 →",false)}
        {button({type:"move",from:1,to:0},"Kembalikan 1","← Kembalikan 1")}
      </div>}
    </figure>:mode==="select"?<CPAPicture question={q} state={state} point={index}
      toggle={i=>{act({type:"change",index:i,delta:state[i]?-1:1});}}/>:
    mode==="exchange"||mode==="layers"||mode==="line"?<>
      <CPAPicture question={q} state={state}/>
      <div class="actions">
        {mode==="exchange"?<>
          {button({type:"exchange",split:false},"Ikat 10 satuan")}
          {button({type:"exchange",split:true},"Buka 1 puluhan")}
        </>:mode==="line"?<>
          {change(0,-1,"Mundur 1 langkah")}{change(0,1,"Maju 1 langkah")}
        </>:<>{change(0,1,"Tambah 1 lapisan")}{change(0,-1,"Ambil 1 lapisan")}</>}
      </div>
      {mode==="exchange"&&<p>Nilai total: {state[0]!*10+state[1]!}. Pertukaran tidak menambah benda.</p>}
    </>:<CPAPicture question={q} state={state} controls={i=>{
      const name=q.labels[i]!;
      if(mode==="build")return pair(i);
      if(mode==="transfer")return i>0&&<div class="actions">
        {button({type:"move",from:0,to:i},"Pindah ke "+name,"+ 1")}
        {button({type:"move",from:i,to:0},"Kembalikan dari "+name,"− 1")}
      </div>;
      // Keep one control per pile so the blocks always share a baseline.
      return <div class="actions move-stack">
        {source===null?<button type="button" class="quiet" data-point={i===from}
          aria-label={"Ambil dari "+name} disabled={!state[i]}
          onClick={()=>{
            choose(i);
            guide(i===from?"Taruh satu di "+q.labels[to!]+".":from===undefined?
              "Pilih tempat untuk memindahkannya.":"Batalkan dulu. Ambil dari tumpukan yang lebih tinggi.");
          }}><Icon name="touch" size={18}/>Ambil</button>:
          source===i?<button type="button" class="quiet" data-point={asking} aria-label={"Batal ambil dari "+name}
            onClick={()=>{choose(null);guide(cue);}}><Icon name="back" size={18}/>Batal</button>:
            button({type:"move",from:source,to:i},"Pindah ke "+name,"Taruh")}
      </div>;
    }}/>}
    <div class="actions board-actions">
      <button class={next?"quiet":""} type="button" data-point={!next} onClick={()=>{choose(null);check();}}><Icon name="check"/>Periksa susunan</button>
      <button type="button" class="quiet" onClick={demonstrate}><Icon name="watch" size={20}/>Putar contoh</button>
    </div>
  </div>;
}

interface PreviewProps {
  q:Challenge;
  state:number[];
  autoplay?:boolean;
  onHelp:()=>void;
  handoff:{label:string;go:()=>void};
}
export function GamePreview({q,state,autoplay,onHelp,handoff}:PreviewProps){
  const {story,states}=gameStory(q);
  return <StoryPlayer story={story} startTogether={autoplay} handoff={handoff}
    onExplore={onHelp}
    draw={({step})=><>
      <strong class="preview-title">{step?"Contoh":"Susunanmu"}</strong>
      <CPAPicture question={q} state={step?states[step-1]!:state}/>
    </>}/>;
}
