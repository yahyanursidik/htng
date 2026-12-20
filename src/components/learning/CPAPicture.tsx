import {useTransfer} from "./pictures/useTransfer";
import type { ComponentChildren } from "preact";
import type { Challenge } from "../../learning/cpa/engine";
import {Blocks,Dots,RecipeItem} from "./pictures/Groups";
import {Strip,partsOf} from "./pictures/Parts";
import Cubes from "./pictures/Cubes";
import {Track} from "./pictures/Tracks";
import "../../styles/pictures.css";

interface Props {
  question:Challenge;
  state:number[];
  point?:number;
  toggle?:(index:number)=>void;
  controls?:(index:number)=>ComponentChildren;
}

function Selection({question:q,state,toggle,point}:Props) {
  const tiles=q.gameId==="ubin";
  const columns=tiles?q.columns:state.length>5&&state.length<=8?4:Math.min(5,state.length);
  return <>
    {q.gameId==="senilai"&&<>
      <strong>Pita contoh · {q.expected/2}/4</strong>
      <Strip parts={partsOf(4,q.expected/2)}/>
    </>}
    {!tiles&&<>
      <strong>{q.gameId==="ukur"?"Setiap petak panjangnya 1 cm.":toggle?"Ketuk nomor untuk mewarnai pita.":"Pitamu"}</strong>
      <Strip parts={state} numbered={!!toggle}/>
    </>}
    {(tiles||toggle)&&<div class={`cpa-strip ${toggle?"cpa-strip--interactive":""} ${tiles?"tile-field":""}`}
      style={{gridTemplateColumns:`repeat(${columns},minmax(0,1fr))`,"--board":columns*4.6+"rem"}}>
      {state.map((n,i)=>{
        const cell=n?"quiet cpa-cell cpa-cell--selected":"quiet cpa-cell";
        return toggle?<button key={i} type="button" class={cell} data-point={point===i} aria-label={`Unit ${i+1}`} aria-pressed={!!n} onClick={()=>toggle(i)}>
          {tiles?n?"✓":"·":i+1}
        </button>:<span class={cell} key={i}>{n?"✓":""}</span>;
      })}
    </div>}
  </>;
}

export default function CPAPicture({question:q,state,toggle,controls,point}:Props){
  const board=useTransfer<HTMLElement>();
  const selected=state.reduce((s,n)=>s+n,0);
  const caption=q.mode==="line"?`Posisi awal ${q.initial[0]}, posisi sekarang ${state[0]}. Satu ruas bernilai satu langkah.`
    :q.mode==="select"?`${selected} dari ${state.length} ${q.gameId==="ubin"?"ubin":"bagian"} ditandai.`
    :state.map((n,i)=>`${q.labels[i]}: ${n}`).join("; ");
  return <figure class="cpa-picture" ref={board}>
    <figcaption aria-live="polite" class={controls||["build","transfer","redistribute"].includes(q.mode)?"sr-only":""}>{caption}</figcaption>
    {q.mode==="line"?<Track start={q.initial[0]!} position={state[0]!}/>:
     q.mode==="select"?<Selection point={point} question={q} state={state} toggle={toggle}/>:
     q.mode==="exchange"?<Blocks tens={state[0]!} ones={state[1]!}/>:
     q.mode==="layers"?<div class="layer-work">
       <div class="cube-preview">
         <Cubes length={q.columns} width={2} height={4} layers={state[0]!}/>
       </div>
       <p>{state[0]?"Lapisan paling atas berwarna kuning.":"Isi alas ini dengan lapisan pertama."} Tiap lapisan berisi {q.columns} × 2 kubus.</p>
     </div>:
     <div class="cpa-bins" data-mode={q.mode}>{state.map((n,i)=><div key={i} class="cpa-bin" data-pile={q.mode==="transfer"||q.mode==="redistribute"?"":undefined}>
       <p>{q.labels[i]}: {n}</p>
       {q.mode==="redistribute"?<div class="stack-pieces" style={{"--size":Math.max(...state,...q.initial)}} aria-hidden="true">{Array.from({length:n},(_,j)=><i key={j}/>)}</div>:q.gameId==="rasio"?<div class="pebbles">{Array.from({length:n},(_,j)=><RecipeItem key={j} cup={!i}/>)}</div>
         :<Dots count={n} second={i%2?n:0}/>}
       {controls?.(i)}
     </div>)}</div>}
  </figure>;
}
