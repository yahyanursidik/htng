import SoloPractice from "../guide/SoloPractice";
import WhyCard from "../guide/WhyCard";
import {Repair} from "../guide/Repair";
import NumberRepair from "../guide/NumberRepair";
import {useLayoutEffect,useRef,useState} from "preact/hooks";
import {operations,practice,type Limit,type Operation} from "../../learning/tables/engine";
import {ask,caption,conclusion,meaning,retry,story} from "../../learning/tables/teaching";
import {guide} from "../../lib/guide";
import GuideButton from "../guide/GuideButton";
import Icon from "../guide/Icon";
import Listen from "../guide/Listen";
import Equation from "./Equation";
import AppleModel from "./AppleModel";
import {CountPane,WatchButton} from "./CountPane";
import {useCounting} from "./useCounting";

import {FinishTrack} from "../guide/VisualCoach";
import Dots from "../guide/NumberDots";

export default function TableQuiz({op,b,limit,exit}:{op:Operation;b:number;limit:Limit;exit:()=>void}){
  const [rounds,setRounds]=useState(()=>practice(op,b,limit));
  const [step,setStep]=useState(0);
  const [picked,pick]=useState<number|null>(null);
  const [misses,setMisses]=useState(0);
  const title=useRef<HTMLHeadingElement>(null);
  const nextButton=useRef<HTMLButtonElement>(null);
  const complete=step===rounds.length;
  const {item,choices}=rounds[Math.min(step,rounds.length-1)]!;
  const solved=picked===item.answer;
  const last=step===rounds.length-1;
  const prompt=story(item)+" "+ask(item);
  const question=prompt+` Pilih ${choices[0]}, ${choices[1]}, atau ${choices[2]}.`;
  const correct="Tepat! "+item.equation+(last?". Tekan selesai.":". Ketuk panah.");
  const end="Lima soal selesai! Sekarang coba hitung benda di sekitarmu.";
  const demo=useCounting(item,`Hasilnya ${item.answer}. Ketuk angka yang sama.`);
  const preview=picked!==null&&!solved&&!demo.step;
  const helped=demo.done&&misses>=2;
  const feedback=solved?"Tepat! "+meaning(item):preview?"Coba lagi. "+retry(item,picked):
    demo.done?`Ketuk angka ${item.answer}.`:demo.step?caption(item,demo.step):
    misses>=2?"Ketuk gambarnya untuk menghitung.":prompt;
  const message=complete?end:solved?correct:preview?feedback:demo.done?conclusion(item)+" Ketuk angkanya.":question;
  const replay=solved?conclusion(item):!demo.step&&!preview?item.expression+" sama dengan berapa? "+question:message;

  useLayoutEffect(()=>{
    title.current?.focus({preventScroll:true});
    const quiz=title.current?.closest("section");
    if(quiz&&quiz.getBoundingClientRect().bottom>window.innerHeight)quiz.scrollIntoView({block:"start"});
  },[step]);
  useLayoutEffect(()=>{
    if(solved&&!complete)nextButton.current?.focus();
  },[solved,complete]);

  function advance(){
    demo.reset();
    if(complete){
      setRounds(practice(op,b,limit));
      setStep(0);
    }else setStep(step+1);
    pick(null);
    setMisses(0);
  }
  function reset(){
    demo.reset();
    pick(null);
    guide(question);
  }
  function answer(n:number){
    if(solved)return;
    demo.reset();
    pick(n);
    if(n===item.answer){
      guide(correct);
    }else{
      setMisses(Math.min(misses+1,3));
      if(misses===0)guide("Coba lagi. "+retry(item,n));
      else if(misses===1)demo.start(true,true);
      else demo.seek(demo.path.length);
    }
  }

  return <section class="table-quiz table-interactive">
    <header>
      <button class="quiet" type="button" onClick={exit}><Icon name="back" size={20}/>Kembali ke tabel</button>
      <GuideButton text={message} scene={step} replay={false}/>
    </header>
    {complete?<div class="table-done">
      <FinishTrack steps={rounds.map(()=>true)}/>
      <h2 tabIndex={-1} ref={title}>Lima soal selesai!</h2>
      <p>Sekarang coba hitung benda di sekitarmu.</p>
      <button type="button" onClick={advance}><Icon name="repeat"/>Main lagi</button>
    </div>:<>
      <div class="round-count">
        <h2 tabIndex={-1} ref={title}>Tebak hasil</h2>
        <span>Soal {step+1} dari {rounds.length}</span>
        <span class="quiz-trail" aria-hidden="true">{rounds.map((_,n)=><i key={n} data-done={n<step||n===step&&solved}/>)}</span>
      </div>
      <div class="example-math" onClick={demo.pause}>
        <Equation item={item} hide={!solved}/>
        <Listen guidedOnly compact text={replay} label={solved?"Dengar hasil":preview?"Dengar petunjuk":"Dengar soal"}/>
      </div>
      {solved?<WhyCard steps={demo.path.length} label={meaning(item)} equation={s=>{
        if(s===demo.path.length)return [item.expression+" =",item.answer];
        if(!s)return ["",op==="kali"?0:item.a];
        const n=demo.path[s-1]!;
        if(op==="kali")return [`${s} × ${item.b} =`,n];
        if(op==="bagi")return [`${s*item.b} ÷ ${item.b} =`,n];
        return [`${item.a} ${op==="tambah"?"+":"−"} ${s-1} =`,n];
      }}>
        {s=><AppleModel item={item} shown={s===demo.path.length} step={s}/>}
      </WhyCard>:
        <CountPane key={step} item={item} demo={demo} preview={preview} reset={reset}/>}
      {preview && <Repair key={picked}>
        <NumberRepair value={picked} expected={item.answer}
          scene={{topic:op==="tambah"?"menjumlah":op,object:"apel",values:[item.a,item.b]}}/>
      </Repair>}
      <p role="status" class="guess-feedback" data-correct={solved} data-retry={preview}>
        {solved?<Icon name="check" size={21}/>:<Icon name={preview?"repeat":"touch"} size={21}/>} {feedback}
      </p>
      {solved&&<SoloPractice key={step} source={{lessonId:operations[op].lesson,family:item.b,expected:item.answer,seed:item.row}}/>}
      {!solved?<div class="guess-options" data-help={misses} data-ready={!demo.running} role="group" aria-label="Pilih hasil">
        {choices.map((n,i)=><div key={n} class="choice-column">
          <button class="quiet choice-answer" type="button" onClick={()=>answer(n)}
            aria-pressed={n===picked} data-match={helped&&n===item.answer}>
            {n}
            {Math.max(...choices)<=10&&<Dots n={n}/>}
            {n===picked&&<Icon name="repeat" size={18}/>}
            {helped&&n===item.answer&&<Icon name="touch" size={20}/>}
          </button>
          <div onClick={demo.pause}><Listen guidedOnly compact text={String(n)} label={"Dengar pilihan "+(i+1)}/></div>
        </div>)}
      </div>:<button type="button" ref={nextButton} onClick={advance}>{last?"Selesai":"Soal berikutnya"}<Icon name={last?"check":"next"}/></button>}
      {preview?<button type="button" class="quiet" onClick={()=>{
        pick(null);
        demo.start(true,true);
      }}><Icon name="watch" size={21}/>Hitung bersama</button>:!solved&&!demo.done&&<WatchButton item={item} demo={demo} quiet/>}
    </>}
  </section>;
}
