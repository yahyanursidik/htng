import {guide} from "../../lib/guide";
import Cubes from "./pictures/Cubes";
import {useState} from "preact/hooks";
import type {Question} from "../../learning/curriculum/engine";
import CountFruit from "./CountFruit";
import StoryPlayer from "./StoryPlayer";
import {lessonStory} from "../../learning/curriculum/story";
import type {Playback} from "../guide/usePlayback";
import {Place,Grouping,Balance,Recipe} from "./pictures/Groups";
import {Trace,Measure,Turn} from "./pictures/Measure";
import {Fraction,Hundred,Discount} from "./pictures/Parts";
import {Walk,CompareBars} from "./pictures/Tracks";
import "../../styles/pictures.css";
import Icon from "../guide/Icon";

function Clock({start,end,step}:{start:number;end:number;step:number}) {
  const hour=start+step;
  return <figure class="math-model clock-model">
    <figcaption>Majukan jarum pendek dari pukul {start}.00 sampai {end}.00. Hitung langkahnya.</figcaption>
    <div class="clock-face">
      <svg viewBox="0 0 160 160" role="img" aria-label={"Jam menunjukkan pukul "+hour}>
        <circle cx="80" cy="80" r="76" fill="#fff" stroke="#15588a" stroke-width="5"/>
        {Array.from({length:12},(_,i)=>
          <g key={i} transform={`rotate(${i*30} 80 80)`}>
            <path d="M80 8v6" stroke="#15588a" stroke-width="2.5"/>
            <text x="80" y="29" transform={`rotate(${-i*30} 80 24)`} text-anchor="middle" font-size="14" font-weight="750" fill="#173859">{i||12}</text>
          </g>
        )}
        <path d="M80 80V38" stroke="#126390" stroke-linecap="round" stroke-width="5"/>
        <path class="moving-hand" d="M80 80V51" transform={`rotate(${hour*30} 80 80)`} stroke="#bd331e" stroke-linecap="round" stroke-width="8"/>
        <circle cx="80" cy="80" r="6" fill="#173859"/>
      </svg>
      <div>
        <p role="status">Pukul <strong>{hour}.00</strong></p>
        <div class="clock-steps" aria-hidden="true">{Array.from({length:hour-start+1},(_,i)=>
          <span key={i}>{i>0&&<Icon name="next" size={18}/>}{start+i}</span>)}</div>
      </div>
    </div>
  </figure>;
}

function Volume({length,width,height,step}:{length:number;width:number;height:number;step:number}) {
  const layers=step+1;
  return <figure class="math-model volume-model">
    <figcaption>Susun {height} lapisan. Tiap lapisan berisi {width} baris dengan {length} kubus per baris.</figcaption>
    <div class="cube-work">
      <Cubes length={length} width={width} height={height} layers={layers}/>
      <div>
        <p role="status">Lapisan {layers} dari {height}</p>
      </div>
    </div>
  </figure>;
}

function DataCards({values,player}:{values:number[];player:Playback}) {
  const [manual,setPicked]=useState<number[]>([]);
  const picked=player.step?values.map((_,i)=>i).sort((i,j)=>values[i]!-values[j]!).slice(0,player.step):manual;
  const remaining=values.filter((_,i)=>!picked.includes(i));
  const order=picked.map(i=>values[i]!);
  const sorted=order.every((n,i)=>!i||order[i-1]!<=n);
  const message=remaining.length?"Pilih kartu berikutnya.":sorted?"Sudah berurutan. Angka mana yang di tengah?":"Masih ada angka yang lebih kecil di kanan. Coba ubah urutannya.";
  return <figure class="math-model median-model">
    <figcaption>Susun kartu dari angka terkecil. Ketuk lagi untuk membatalkan.</figcaption>
    <div class="data-cards">{values.map((value,i)=>
      <button type="button" key={i} class="quiet" aria-pressed={picked.includes(i)}
        onClick={()=>{
          const next=picked.includes(i)?picked.filter(n=>n!==i):[...picked,i];
          if(player.step)player.reset();
          setPicked(next);
          const cards=next.map(index=>values[index]!);
          const full=cards.length===values.length;
          const ask=full?(cards.every((n,j)=>!j||cards[j-1]!<=n)?" Urutannya tepat. Mana yang di tengah?":" Coba lagi dari yang terkecil."):"";
          guide(cards.length?"Urutanmu "+cards.join(", ")+". "+ask:"Pilih kartu terkecil.");
        }}>{value}</button>)}
    </div>
    <ol aria-label="Urutan pilihanmu" class="data-cards">{values.map((_,i)=>
      <li key={i} class={!remaining.length&&sorted&&i===2&&(!player.step||player.done)?"middle":""}>{order[i]??"…"}</li>)}</ol>
    <p role="status">{message}</p>
    <button type="button" class="quiet" disabled={!picked.length} onClick={()=>{player.reset();setPicked([]);}}><Icon name="repeat"/>Ulangi</button>
  </figure>;
}

interface Props {
  question:Question;
  early:boolean;
  visible?:boolean;
  onHelp?:()=>void;
  onExplore?:()=>void;
  onFinish?:(done:boolean)=>void;
  onCountChange?:(completed:boolean)=>void;
  onAnswer?:()=>void;
  startTogether?:boolean;
}

export default function PracticePicture({question,onAnswer,onCountChange,...options}:Props) {
  const id=question.lessonId;
  const [revision,clear]=useState(0);
  return <StoryPlayer key={question.seed+"-"+id} story={lessonStory(question)} {...options}
    special={id==="median"||id==="waktu"||id==="volume"?id:undefined}
    onReset={()=>{if(id==="median")clear(n=>n+1);}}
    handoff={onAnswer?{label:"Pilih angka",go:onAnswer}:undefined}
    draw={player=><Illustration key={revision} question={question} player={player} onCountChange={onCountChange}/>}/>;
}

function Illustration({question,player,onCountChange}:{question:Question;player:Playback;onCountChange?:Props["onCountChange"]}) {
  const {step}=player;
  const [a=0,b=0,c=0]=question.model.values;
  switch(question.lessonId) {
    case "waktu": return <Clock step={step} start={a} end={b}/>;
    case "volume": return <Volume step={step} length={a} width={b} height={c}/>;
    case "median": return <DataCards player={player} values={question.model.values}/>;
    case "bangun": return <Trace step={step} sides={a}/>;
    case "nilai-tempat":
    case "tambah-puluhan":
    case "kurang-puluhan": return <Place step={step} question={question}/>;
    case "sudut": return <Turn step={step} quarters={b}/>;
    case "panjang":
    case "keliling":
    case "luas":
    case "satuan": return <Measure step={step} question={question}/>;
    case "perbandingan": return <Recipe step={step} values={question.model.values}/>;
    case "diagram": return <CompareBars step={step} values={question.model.values}/>;
    case "perkalian":
    case "pembagian":
    case "faktor":
    case "urutan-operasi": return <Grouping step={step} question={question}/>;
    case "rata-rata": return <Balance step={step} values={question.model.values}/>;
    case "pecahan":
    case "pecahan-senilai":
    case "desimal":
    case "tambah-pecahan": return <Fraction step={step} question={question}/>;
    case "persen": return <Hundred step={step}/>;
    case "diskon": return <Discount step={step} price={question.model.basePrice!}/>;
    case "bilangan-negatif": return <Walk step={step} start={a}/>;
    default: return <CountFruit onCountChange={onCountChange} model={question.model} player={player}/>;
  }
}
