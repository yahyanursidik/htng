import SoloPractice from "../guide/SoloPractice";
import {useEffect,useRef,useState} from "preact/hooks";
import {address,fact,families,inverse,keys,operations,rowNumbers,selection,
  type Fact,type Limit,type Operation} from "../../learning/tables/engine";
import GuideButton,{useGuide} from "../guide/GuideButton";
import Icon from "../guide/Icon";
import Listen from "../guide/Listen";
import {guide} from "../../lib/guide";
import {stopReading} from "../../lib/read-aloud";
import {Hand} from "../orchard/OrchardArt";
import AppleModel from "./AppleModel";
import Equation,{Pattern} from "./Equation";
import workbook from "../../../output/pdf/tabel-hitung.pdf?url";
import TableQuiz from "./TableQuiz";
import {caption,explain,story as openingStory,nextPrompt} from "../../learning/tables/teaching";
import {useCounting} from "./useCounting";
import {CountPane,WatchButton} from "./CountPane";
import "../../styles/tables.css";

function Partner({item,limit}:{item:Fact;limit:Limit}){
  const other=inverse(item);
  if(!other)return <p class="zero-note">Kali nol selalu menghasilkan nol. Kita tidak bisa membagi dengan nol.</p>;
  return <a class="pair-link" href={address(other,limit)}>
    <Icon name="repeat" size={20}/> <span>Cek dengan {operations[other.op].name.toLowerCase()}</span>
    <b>{other.equation}</b> <Icon name="next" size={18}/>
  </a>;
}

function PaperExample({op}:{op:Operation}){
  const {b,row}=selection(op,"");
  const item=fact(op,b,row);
  return <div class="paper-example">
    <strong>{item.equation}</strong>
    <AppleModel item={item} shown={op==="kurang"||op==="bagi"}/>
    <span>{{
      tambah:"Gabungkan semua apel.",
      kurang:"Hitung sisa apel.",
      kali:"Hitung isi semua piring.",
      bagi:"Hitung isi satu piring."
    }[op]}</span>
  </div>;
}

function AllTables({op,ready,select}:{op:Operation;ready:boolean;select:(item:Fact)=>void}){
  const entry=operations[op];
  const sheet=useRef<HTMLDetailsElement>(null);
  return <details class="all-facts" ref={sheet} onToggle={e=>{
    if(e.currentTarget.open)stopReading();
  }}>
    <summary><Icon name="table"/> Tabel lengkap <Icon name="next" size={20}/></summary>
    <div class="sheet-heading">
      <h2>Tabel {entry.name.toLowerCase()}</h2>
      <span class="paper-brand">Paham<b>Hitung</b></span>
      <div class="sheet-actions">
        <button type="button" class="quiet print-tables" onClick={()=>window.print()}><Icon name="print" size={20}/>Cetak tabel</button>
        <a href={workbook} download="PahamHitung-4-tabel.pdf"><Icon name="download" size={20}/>Unduh 4 tabel (PDF)</a>
      </div>
    </div>
    <div class="fact-sheets">{families(op,10).map(b=>
      <table key={b}>
        <caption>{entry.label} {b}</caption>
        <tbody>{rowNumbers(10).map(row=>{
          const item=fact(op,b,row);
          return <tr key={row}><td>
            <button type="button" disabled={!ready} aria-label={item.equation} onClick={()=>{
              if(sheet.current)sheet.current.open=false;
              select(item);
            }}><Equation item={item}/></button>
          </td></tr>;
        })}</tbody>
      </table>)}
      <PaperExample op={op}/>
    </div>
    <div class="paper-practice">
      <strong>Ayo coba!</strong>
      {[2,4,7].map((n,i)=><span key={n}>{fact(op,n,[3,5,8][i]!).expression} = <i/></span>)}
    </div>
  </details>;
}

export default function TablePlay({op}:{op:Operation}){
  const entry=operations[op];
  const [{b,row,limit},setChoice]=useState(()=>selection(op,""));
  const [ready,setReady]=useState(false);
  const [playing,play]=useState(false);

  const chosen=useRef<HTMLButtonElement>(null);
  const model=useRef<HTMLDivElement>(null);
  const guided=useGuide();
  const item=fact(op,b,row);
  const demo=useCounting(item,item.equation+".");
  useEffect(()=>{
    setChoice(selection(op,window.location.search));
    setReady(true);
    return stopReading;
  },[op]);
  useEffect(()=>{
    if(!ready||playing||!model.current||(!guided&&demo.step!==1))return;
    const view=model.current;
    const picture=view.querySelector(".tap-picture")!;
    if(picture.getBoundingClientRect().bottom>window.innerHeight){
      const heading=view.closest(".table-play")!.querySelector(".table-heading")!;
      const region=picture.getBoundingClientRect().bottom-heading.getBoundingClientRect().top;
      (region<window.innerHeight-24?heading:picture).scrollIntoView({block:"start"});
    }
  },[guided,ready,playing,demo.step]);
  const welcome=demo.step?explain(item,demo.step):openingStory(item);
  function focusChoice(){
    const view=model.current;
    if(!view)return;
    const selected=chosen.current;
    const beside=selected&&selected.getBoundingClientRect().right<=view.getBoundingClientRect().left;
    const focus=beside?selected:view.querySelector<HTMLButtonElement>(".tap-picture");
    focus?.focus({preventScroll:true});
    view.scrollIntoView({block:"start"});
  }
  function choose(next:Fact,nextLimit:Limit=limit,fromSheet=false,adjacent=false){
    const size=Math.max(next.b,next.row)>5?10:nextLimit;
    demo.reset();
    setChoice({b:next.b,row:next.row,limit:size});
    history.replaceState(history.state,"",address(next,size));
    guide(adjacent?nextPrompt(next):next.expression+". "+openingStory(next));
    requestAnimationFrame(()=>{
      if(adjacent)model.current?.querySelector<HTMLButtonElement>("button.tap-picture")?.focus({preventScroll:true});
      if(!fromSheet){
        const preview=model.current;
        if(preview&&preview.getBoundingClientRect().top<0)preview.scrollIntoView({block:"start"});
        return;
      }
      focusChoice();
    });
  }
  function changeLimit(size:Limit){
    const value=Math.min(b,size);
    choose(fact(op,value,Math.min(row,size)),size);
  }
  function enterQuiz(next:boolean){
    demo.reset();
    play(next);
    if(!next)requestAnimationFrame(focusChoice);
  }
  function replay(){
    demo.reset();
  }
  const story=caption(item,demo.step);
  return <section class="table-play" data-op={op}>
    <header class="table-heading">
      <h1>Tabel {entry.name.toLowerCase()}</h1>
      {!playing&&<GuideButton ready={ready} text={welcome} replay={false}/>}
    </header>
    <nav aria-label="Pilih operasi" class="table-operations">
      {keys.map(key=><a key={key} href={operations[key].path} aria-current={op===key?"page":undefined}
        aria-label={operations[key].name} data-op={key}>
        <span class="operation-sign" aria-hidden="true">{operations[key].symbol}</span>
        <span>{operations[key].label}</span>
      </a>)}
    </nav>
    {playing?<TableQuiz op={op} b={b} limit={limit} exit={()=>enterQuiz(false)}/>:<>
      <div class="table-interactive">
        <div class="table-picker">
          <div class="picker-heading">
            <h2>{op==="bagi"?"Jumlah piring":"Pilih angka"}</h2>
            <div class="table-limit" role="group" aria-label="Batas angka">
              {([5,10] as const).map(n=><button type="button" key={n} aria-pressed={limit===n}
                onClick={()=>changeLimit(n)}>Sampai {n}</button>)}
            </div>
          </div>
          <div class="family-picker" role="group" aria-label="Angka tabel" data-size={limit}>
            {families(op,limit).map(n=><button type="button" key={n} aria-pressed={b===n}
              onClick={()=>choose(fact(op,n,row))}>{n}</button>)}
          </div>
        </div>
        <div class="fact-desk">
          <section class="fact-picker">
            <div class="fact-title">
              <h2>{entry.label} {b}</h2>
              <span><Icon name="touch" size={20}/>Ketuk satu hitungan</span>
            </div>
            <table class="fact-list" aria-label={"Tabel "+entry.label.toLowerCase()+" "+b} data-size={limit}>
              <tbody>{rowNumbers(limit).map(n=>{
                const option=fact(op,b,n);
                return <tr key={n}><td>
                  <button type="button" ref={row===n?chosen:undefined} aria-pressed={row===n} aria-label={option.equation}
                    onClick={()=>choose(option)}>
                    <Equation item={option}/><Pattern item={option}/>
                    <Icon name="next" size={20}/>
                  </button>
                </td></tr>;
              })}</tbody>
            </table>
          </section>
          <div class="table-example" ref={model}>
            <div class="example-math" onClick={demo.pause}>
              <span aria-live="polite" aria-atomic="true"><Equation item={item} hide={!demo.done}/></span>
              <Listen guidedOnly text={explain(item,demo.step)} compact label="Dengarkan hitungan"/>
            </div>
            <CountPane key={item.equation} item={item} demo={demo} reset={replay}/>
            <p class="model-story" role="status" data-sum={op==="kali"&&demo.step>1}>
              {demo.done&&<Icon name="check" size={21}/>} {story}
            </p>
            <div class="table-actions">
              {demo.done?row<limit&&<button type="button" onClick={()=>choose(fact(op,b,row+1),limit,false,true)}>
                Satu lagi<Icon name="next" size={22}/>
              </button>:<WatchButton item={item} demo={demo}/>}
              <button type="button" class={demo.done&&row===limit?"":"quiet"} data-invite={demo.done} onClick={()=>enterQuiz(true)}>
                <Icon name="question" size={22}/>Tebak hasil{demo.done&&<Hand/>}
              </button>
            </div>
            {demo.done&&<SoloPractice key={item.equation} source={{lessonId:entry.lesson,family:item.b,expected:item.answer,seed:item.row}}/>}
            {(demo.done||op==="kali"&&b===0)&&<Partner item={item} limit={limit}/>}
          </div>
        </div>
      </div>
      <AllTables op={op} ready={ready} select={next=>choose(next,10,true)}/>
      <div class="table-links">
        <a href={"/belajar/"+entry.lesson}><Icon name="book" size={21}/>Latihan {entry.name.toLowerCase()}</a>
        <a href={"/cpa/"+entry.game}><Icon name="play" size={21}/>Bermain dengan benda</a>
      </div>
    </>}
  </section>;
}
