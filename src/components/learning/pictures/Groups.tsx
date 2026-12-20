import {useTransfer} from "./useTransfer";
import type {Question} from "../../../learning/curriculum/engine";
import {allocate} from "../../../learning/visual-examples/engine";

export function Blocks({tens,ones}:{tens:number;ones:number}) {
  return <div class="blocks" role="img" aria-label={`${tens} puluhan dan ${ones} satuan`}>
    <div>{Array.from({length:tens},(_,i)=><span class="bundle" key={i}>{Array.from({length:10},(_,j)=><i key={j}/>)}</span>)}</div>
    <div>{Array.from({length:ones},(_,i)=><i key={i}/>)}</div>
  </div>;
}

export function Place({question:q,step}:{question:Question;step:number}) {
  const [a=0,b=0]=q.model.values;
  const single=q.lessonId==="nilai-tempat",addition=q.lessonId==="tambah-puluhan";
  const tens=single?a:Math.floor(a/10),ones=single?b:a%10;
  const top=single?10*a+b:a;
  const split=!addition&&!single&&ones<b%10;
  const exchange=addition&&ones+b%10>=10;
  const limit=single?1:split||exchange?2:1;
  const end=step===limit;
  const combinedTens=tens+Math.floor(b/10);
  const combinedOnes=ones+b%10;
  let rods=tens,units=ones;
  if(single&&step===1){rods--;units+=10;}
  else if(step&&addition){
    rods=combinedTens+Number(exchange&&end);
    units=combinedOnes-10*Number(exchange&&end);
  }else if(step&&!single){
    rods=tens-Number(split)-(end?Math.floor(b/10):0);
    units=ones+10*Number(split)-(end?b%10:0);
  }
  return <div class="place-board">
    <figure class="math-model explore-figure">
      <figcaption>{!step&&single?"Tiap batang berisi 10 kotak.":!step?"Awal "+top:step===1&&split?"Ditukar":"Susunan baru"}</figcaption>
      <Blocks tens={rods} ones={units}/><p>{rods} puluhan dan {units} satuan</p>
    </figure>
    {!single&&<figure class="math-model explore-figure other-number">
      <figcaption>{step&&(addition||end)?(addition?"Sudah digabung":"Sudah diambil"):(addition?"Tambahkan":"Ambil")} {b}</figcaption>
      {(!step||split&&!end)&&<Blocks tens={Math.floor(b/10)} ones={b%10}/>}
      <p>{Math.floor(b/10)} puluhan dan {b%10} satuan</p>
    </figure>}
  </div>;
}

export function Dots({count,second=0}:{count:number;second?:number}){
  return <div class="pebbles" aria-hidden="true">{Array.from({length:count},(_,i)=><i key={i} class={i<count-second?"":"gold"}/>)}</div>;
}

export function Grouping({question:q,step}:{question:Question;step:number}) {
  const [a=0,b=0]=q.model.values;
  const c=q.model.firstAddend??0;
  const divide=q.lessonId==="pembagian"||q.lessonId==="faktor";
  const brackets=q.lessonId==="urutan-operasi";
  const board=useTransfer<HTMLElement>();
  const groups=divide?a/q.expected:a;
  const total=divide?a:a*b;
  const limit=divide?total:groups;
  const amounts=divide?allocate(total,groups,step):Array.from({length:groups},(_,i)=>i<step?b:0);
  const end=step===limit;
  return <figure ref={board} class="math-model explore-figure">
    <figcaption>{divide?"Taruh satu benda di tiap baris secara bergiliran.":brackets?`Setiap baris berisi ${c} biru dan ${b-c} kuning.`:`Isi tiap baris dengan ${b} benda.`}</figcaption>
    {divide&&<div class="bank" data-pile=""><strong>Belum dibagi · {total-step}</strong>
      <div class="pebbles" aria-hidden="true">{Array.from({length:total},(_,i)=>i<total-step?<i key={i}/>:<span key={i}/>)}</div>
    </div>}
    <div class="group-board">
      {amounts.map((n,i)=><div data-pile={divide?"":undefined} key={i} class={divide&&!end&&step%groups===i||!divide&&step===i?"next-slot":""}>
        <span aria-label={"Baris "+(i+1)}>{i+1}</span>
        {!divide&&!n?<div class="pebbles slot-guide" aria-hidden="true">
          {Array.from({length:b},(_,j)=><i key={j} class={brackets&&j>=c?"gold":""}/>)}
        </div>:<Dots count={n} second={brackets&&n?b-c:0}/>}
        <b>{n}</b>
      </div>)}
    </div>
  </figure>;
}

export function Balance({values,step}:{values:number[];step:number}) {
  const [a=0,b=0,c=0]=values;
  const board=useTransfer<HTMLElement>();
  const counts=[a+step,b,c-step];

  return <figure ref={board} class="math-model explore-figure">
    <figcaption>Pindahkan satu kotak dari C ke A sampai rata.</figcaption>
    <div class="balance" style={{"--stacks":c}}>
      {counts.map((count,i)=><div data-pile="" key={i}>
        <b>{count}</b>
        {Array.from({length:count},(_,j)=><i key={j} class={i===0&&j>=a?"moved":""}/>)}
        <strong>{["A","B","C"][i]}</strong>
      </div>)}
    </div>
  </figure>;
}

export function RecipeItem({cup}:{cup:boolean}){
  return <svg class="recipe-item" viewBox="0 0 36 44" aria-hidden="true">
    {cup?<g stroke="#1e5891" stroke-width="2.5" stroke-linejoin="round">
      <path d="M5 6H31L27 39H9Z" fill="#fff"/>
      <path d="M7 17Q13 14 19 17T29 17L27 39H9Z" fill="#ffb946"/>
      <path d="M13 21 14 33" stroke="#fff" stroke-linecap="round"/></g>:
    <g transform="rotate(24 18 22)" stroke="#254a69" stroke-width="2">
      <path d="M16 19H20L21 38Q18 43 15 38Z" fill="#66c2ed"/>
      <ellipse cx="18" cy="12" rx="8" ry="10" fill="#fff"/><ellipse cx="18" cy="13" rx="5" ry="6" fill="#f48643" stroke="none"/>
    </g>}
  </svg>;
}

export function Recipe({values,step}:{values:number[];step:number}) {
  const copies=step+1;
  const [cups=1,spoons=1]=values;
  return <figure class="math-model explore-figure">
    <figcaption>Satu resep memakai {cups} gelas dan {spoons} sendok.</figcaption>
    <div class="recipe-board">{Array.from({length:copies},(_,i)=><div key={i}>
      <div>{Array.from({length:cups},(_,j)=><RecipeItem cup key={j}/>)}</div>
      <span>→</span>
      <div>{Array.from({length:spoons},(_,j)=><RecipeItem cup={false} key={j}/>)}</div>
    </div>)}</div>
  </figure>;
}
