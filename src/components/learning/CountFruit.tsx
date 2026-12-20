import type {Playback} from "../guide/usePlayback";
import {useEffect,useLayoutEffect,useRef,useState} from "preact/hooks";
import type {Model} from "../../learning/curriculum/engine";
import {readAloud} from "../../lib/read-aloud";
import {Hand} from "../orchard/OrchardArt";
import Apple from "../orchard/Apple";
import Icon from "../guide/Icon";

import {useGuide} from "../guide/GuideButton";
import Step from "./pictures/Step";

export default function CountFruit({model,player,onCountChange}:{model:Model;player?:Playback;onCountChange?:(done:boolean)=>void}) {
  const [arranged,arrange]=useState(false);
  const modelRef=useRef<HTMLElement>(null);
  function rearrange(next:boolean) {
    const root=modelRef.current;
    if(!root||!window.matchMedia?.("(prefers-reduced-motion:no-preference)").matches){
      arrange(next);
      return;
    }
    const fruits=()=>Array.from(root.querySelectorAll<HTMLElement>("[data-apple]"));
    const positions=new Map(fruits().map(el=>[el.dataset.apple,el.getBoundingClientRect()]));
    arrange(next);
    requestAnimationFrame(()=>{
      if(!root.isConnected)return;
      for(const el of fruits()){
        const start=positions.get(el.dataset.apple);
        if(!start)continue;
        const end=el.getBoundingClientRect();
        el.animate?.([{transform:`translate(${start.x-end.x}px, ${start.y-end.y}px)`},{transform:"none"}],
          {duration:460,easing:"ease-in-out"});
      }
    });
  }
  const [manual,setMarked] = useState<number[]>([]);
  const guided=useGuide();
  const [voice,setVoice] = useState<"auto"|"off"|"on"|"unavailable">("auto");
  const counting=voice==="on"||voice==="auto"&&guided;
  useEffect(()=>{setVoice("auto");},[guided]);
  const stop=useRef<(()=>void)|undefined>(undefined);
  useEffect(()=>()=>stop.current?.(),[]);
  function speak(text:string) {
    stop.current=readAloud(text,ok=>{if(!ok)setVoice("unavailable");});
  }
  const [a=0,b=0]=model.values;
  const subtract = model.labels[1]==="Diambil";
  const compare = model.labels[1]==="Kedua";
  const step=player?.step??0;
  const hasGroups=subtract||compare||model.values.length===2;
  const count=step-Number(hasGroups);
  const marked=count>0?Array.from({length:count},(_,i)=>compare?100+a+i:i<a?i:100+i-a):manual;
  useLayoutEffect(()=>{
    if(player&&hasGroups&&step<=1)rearrange(step===1);
  },[step]);
  const groups = subtract ? [a] : model.values;
  const instruction = subtract ? "Hitung apel yang tidak dicoret." : compare
    ? "Apel mana yang tidak punya pasangan?" : "Ketuk apel satu per satu.";
  // Follow unmarked objects in reading order. Crossed-out and paired objects never get the pointer.
  const targets=compare?Array.from({length:b-a},(_,i)=>100+a+i):
    Array.from({length:subtract?a-b:a+b},(_,i)=>i<a?i:100+i-a);
  const nextFruit=targets.find(id=>!marked.includes(id));
  function toggle(id:number, order:number, groupSize:number) {
    if(step)player?.seek(hasGroups?1:0);
    const next=order?marked.filter(n=>n!==id):[...marked,id];
    setMarked(next);
    onCountChange?.(targets.every(n=>next.includes(n)));
    const last=compare?arranged&&id>=100+a&&groupSize+1===b-a:
      groupSize+1===(subtract?a-b:a+b);
    if(counting)speak(order?"Sekarang "+(groupSize-1):String(groupSize+1)+(guided&&last?". Pilih angka ini di bawah.":""));
  }
  function fruit(group:number,index:number) {
    const id=group*100+index;
    const label=`Benda ${index+1}${groups.length>1?", kelompok "+(group+1):""}`;
    if(subtract && index>=a-b) return <span data-apple={id} key={id} class="taken-apple" role="img" aria-label={label+", diambil"}><Apple/></span>;
    const numbers = compare ? marked.filter(n=>{
      if(Math.floor(n/100)!==group)return false;
      return !arranged||group===0||((n%100>=a)===(index>=a));
    }) : marked;
    const order = numbers.indexOf(id)+1;
    return <button data-apple={id} class="mark-apple" type="button" key={id} aria-pressed={order>0}
      aria-label={label+(order?", hitungan "+order:"")}
      onClick={()=>toggle(id,order,numbers.length)}>
      <Apple gold={group===1}/>{!player?.running&&(!compare||arranged)&&id===nextFruit&&<Hand/>}{order>0 && <span aria-hidden="true">{order}</span>}
    </button>;
  }
  const apples=(group:number,count:number,offset=0)=>Array.from({length:count},(_,i)=>fruit(group,offset+i));
  const action=compare?"Pasangkan apel":subtract?"Pisahkan yang diambil":"Gabungkan apel";
  const explanation=compare?"Satu apel merah berpasangan dengan satu apel kuning. Hitung sisanya.":subtract?"Hanya apel yang tersisa yang dihitung.":"Hitung terus dari apel merah ke apel kuning.";
  return <figure ref={modelRef} class="math-model fruit-model">
    <figcaption><Icon name="touch" size={22}/>{instruction}
    </figcaption>
    {voice==="unavailable"&&<p role="alert">Suara belum tersedia. Lihat angka pada apel.</p>}
    {compare ? <div class={arranged?"paired-apples paired":"paired-apples"}>
      <div class="fruit-grid apple-columns">
        {Array.from({length:a},(_,i)=><div key={i}>{fruit(0,i)}{fruit(1,i)}</div>)}
      </div>
      {arranged?<strong>Tanpa pasangan</strong>:<span class="sr-only">Kelompok kedua berlanjut</span>}
      <div class="fruit-grid">{apples(1,b-a,a)}</div>
    </div>:arranged?subtract?<div class="fruit-groups">
      <div><p>Tersisa</p><div class="fruit-grid">{apples(0,a-b)}</div></div>
      <div><p>Diambil</p><div class="fruit-grid">{apples(0,b,a-b)}</div></div>
    </div>:<div class="fruit-grid">{apples(0,a)}{apples(1,b)}</div>:
    <div class="fruit-groups">
      {groups.map((size,group)=><div key={group}>
        {groups.length>1 && <p>{model.labels[group]}</p>}
        <div class="fruit-grid">{apples(group,size)}</div>
      </div>)}
    </div>}
    {!player&&hasGroups&&<Step label={action} done={arranged} onStep={()=>rearrange(true)} onReset={()=>rearrange(false)}
      explanation={arranged?explanation:compare?"Merah kelompok pertama. Kuning kelompok kedua.":subtract?`Dari ${a} apel, ambil ${b}.`:`${a} + ${b} = …`}/>}
    <div class="count-tools">{count<=0&&manual.length>0&&!compare&&<div class="count-progress" aria-hidden="true">
      <strong>{manual.length}</strong><Icon name={nextFruit===undefined?"check":"touch"} size={22}/>
    </div>}
    {!guided&&(!player||manual.length>0||counting)&&<button class="count-voice" type="button" aria-label="Dengar hitungan" title="Dengar hitungan"
        aria-pressed={counting} onClick={()=>{
          if(counting){stop.current?.();setVoice("off");}
          else {setVoice("on");speak("Ayo hitung bersama. "+instruction);}
        }}><Icon name={counting?"stop":"sound"} size={21}/></button>}</div>
    <span class="sr-only" role="status">{marked.length} apel ditandai.</span>
  </figure>;
}
