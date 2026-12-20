import type {Question} from "../../../learning/curriculum/engine";

// A continuous strip always stays in one row. Its divisions stay aligned
// when the same whole is partitioned a second time.
export function Strip({parts,split=false,label,numbered,counted=0}:{parts:number[];counted?:number;split?:boolean;label?:string;numbered?:boolean}) {
  return <div class="unit-strip" role="img" aria-label={label??parts.filter(Boolean).length+" dari "+parts.length+" bagian ditandai"}
    style={{gridTemplateColumns:`repeat(${parts.length},minmax(0,1fr))`}}>
    {parts.map((part,index)=><span key={index} class={part===1?"ink-a":part===2?"ink-b":""} data-cut={split&&index%2===1?"half":undefined}>
      {numbered||index<counted?<b>{index+1}</b>:part>0&&<i/>}
    </span>)}
  </div>;
}
export const partsOf=(size:number,selected:number,extra=0)=>Array.from({length:size},(_,i)=>i<selected?1:i<selected+extra?2:0);

export function Fraction({question:q,step}:{question:Question;step:number}) {
  const [a=0,b=0,c=0]=q.model.values;
  const equivalent=q.lessonId==="pecahan-senilai",decimal=q.lessonId==="desimal",sum=q.lessonId==="tambah-pecahan";
  const end=step>0;
  const caption=equivalent?"Bagi tiap bagian menjadi dua.":decimal?"Hitung persepuluhan dari kiri.":sum?"Gabungkan dua warna di pita yang sama.":"Hitung bagian berarsir.";
  return <figure class="math-model explore-figure fraction-lab">
    <figcaption>{caption}</figcaption>
    <div class="part-board">
      {equivalent||sum?<><b>{a}/{b}</b><Strip parts={partsOf(b,a)}/></>:<>
        <Strip parts={partsOf(b,step,a-step)}/>
        <div class="strip-numbers" style={{gridTemplateColumns:`repeat(${b},minmax(0,1fr))`}}>
          {Array.from({length:b},(_,i)=><span key={i}>{i<step?i+1:""}</span>)}
        </div>
      </>}
      {equivalent&&<>
        <b>{end?(step>2*a?a*2:"?")+"/"+b*2:"Pita yang sama"}</b>
        <Strip parts={end?partsOf(b*2,a*2):partsOf(b,a)} split={end} counted={step-1}/>
      </>}
      {sum&&<><b>{end?"Kedua warna":"Tambah "+c+"/"+b}</b>
        <Strip parts={partsOf(b,end?a:0,c)} counted={end?a+step-1:0}/></>}
    </div>
  </figure>;
}

export function Hundred({step}:{step:number}) {
  return <figure class="math-model explore-figure">
    <figcaption>Satu papan berisi 10 × 10 kotak.</figcaption>
    <div class="hundred" role="img" aria-label={`${step*25} dari 100 kotak diwarnai`}>
      {[0,1,2,3].map(group=><div key={group} class={group<step?"painted":""}>
        {Array.from({length:25},(_,i)=><i key={i}/>)}{group<step&&<b>25</b>}
      </div>)}
    </div>
  </figure>;
}

export function Discount({price,step}:{price:number;step:number}) {
  const cut=step>0;
  const rupiah=(n:number)=>"Rp"+n.toLocaleString("id-ID");
  return <figure class="math-model explore-figure discount-lab">
    <figcaption>{rupiah(price)} dibagi menjadi empat bagian sama besar.</figcaption>
    <div class="price-strip" data-cut={cut}>
      {[1,2,3,4].map(i=><span key={i} data-counted={i>1&&i<=step||undefined}>{i>1&&i<=step?i-1:"25%"}</span>)}
    </div>
    <p>{cut?"Potongan 25%":"1 bagian"} = {rupiah(price/4)}</p>
  </figure>;
}
