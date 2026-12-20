import SoloPractice from "../guide/SoloPractice";
import {useRetryTrail} from "../guide/RetryTrail";
import {RetryButton} from "../guide/Repair";
import {returnToChoice,VisualReview,PictureHint,revealNext} from "../guide/VisualCoach";
import GuideButton from "../guide/GuideButton";
import {guide} from "../../lib/guide";
import { useEffect,useLayoutEffect,useRef,useState } from "preact/hooks";
import {nextSeed} from "../../learning/independent-practice";
import { games, generateChallenge,transition,constructionCorrect,evaluateChallenge,type Action,type Phase } from "../../learning/cpa/engine";
import { parseAnswer } from "../../learning/curriculum/engine";
import { readCPAEvidence,saveCPAEvidence,type CPAEvidence } from "../../lib/storage/cpa-evidence";
import BoardRepair from "./BoardRepair";
import {GameBoard,GamePreview} from "./GameBoard";
import {nextMove,moveCue,afterMove,gameCues} from "../../learning/cpa/coaching";
import {stopReading} from "../../lib/read-aloud";
import Listen from "../guide/Listen";
import {gameScene} from "../guide/reason-scene";
import ReasonList,{DigitChoices} from "../guide/ReasonList";
import Icon from "../guide/Icon";
import "../../styles/cpa.css";

const phaseNames={concrete:"Benda",pictorial:"Gambar",abstract:"Simbol"};
export default function CPAGame({gameId}:{gameId:string}){
  const [seed,setSeed]=useState(0),[phase,setPhase]=useState<Phase>("concrete"),[visited,setVisited]=useState<Phase[]>(["concrete"]);
  const q=generateChallenge(gameId,seed);
  const scene=gameScene(q);
  const [state,setState]=useState(q.initial),[physical,setPhysical]=useState(false),[moves,setMoves]=useState(0),[checks,setChecks]=useState(0),[hints,setHints]=useState(0),[answer,setAnswer]=useState(""),[reason,setReason]=useState(-1),[feedback,setFeedback]=useState(""),[error,setError]=useState(""),[saved,setSaved]=useState(""),[records,setRecords]=useState<CPAEvidence[]>([]),[showPicture,setShowPicture]=useState(false),[pictureHelp,setPictureHelp]=useState(false);
  const correction=useRetryTrail(answer,reason,q,scene);
  const [autoplay,play]=useState(false);
  const [previewId,replay]=useState(0);
  const [example,setExample]=useState(1);
  const [boardMisses,setBoardMisses]=useState(0);
  const hintBox=useRef<HTMLElement>(null);
  useEffect(()=>{if(hints)hintBox.current?.scrollIntoView?.({block:"nearest"});},[hints]);
  const feedbackRef=useRef<HTMLParagraphElement>(null);
  const reasons=useRef<HTMLFieldSetElement>(null);
  const response=useRef<HTMLFormElement>(null);
  useEffect(()=>{
    if(!feedback)return;
    const box=feedbackRef.current;
    if(box?.parentElement?.querySelector(".visual-review,.repair"))
      revealNext(box.closest(".cpa-game"),".cpa-review");
    else (box?.parentElement?.querySelector(".feedback-next")??box)?.scrollIntoView?.({block:"nearest"});
  },[feedback]);
  const heading=useRef<HTMLHeadingElement>(null),focusNext=useRef(false);
  useEffect(()=>{setRecords(readCPAEvidence());},[]);
  useLayoutEffect(()=>{if(focusNext.current){heading.current?.focus();focusNext.current=false;}},[phase,seed]);
  function navigate(next:Phase,show=false){
    if(next===phase)return;
    correction.dismiss();
    stopReading();
    play(show);
    focusNext.current=next!==phase;setPhase(next);setVisited(v=>v.includes(next)?v:[...v,next]);setFeedback("");setError("");}
  function act(action:Action){
    const next=transition(q,state,action);
    if(next===state)return;
    setShowPicture(false);setState(next);setMoves(m=>Math.min(10000,m+1));setFeedback("");setError("");
    const hint=nextMove(q,next);
    guide(hint?afterMove(q,next,action):"Susunan siap. Ketuk centang.");
  }
  function warn(words:string){
    setError(words);
    const needsNumber=parseAnswer(answer)===null;
    guide(needsNumber?"Ketuk angka pilihanmu.":"Pilih satu cara.");
    const area=needsNumber?response.current?.querySelector(".number-options,.digit-choices"):reasons.current;
    area?.scrollIntoView?.({block:"center"});
  }
  function record(){
    const result=evaluateChallenge(q,state,answer,reason),count=Math.min(10000,checks+1);setChecks(count);
    const item:CPAEvidence={version:1,id:crypto.randomUUID(),gameId,seed,phase,visited,physicalReported:physical,pictureReopened:pictureHelp,state:[...state],moves,hints,checks:count,answer,reason,constructionCorrect:result.constructionCorrect,answerCorrect:result.answerCorrect,reasonCorrect:result.reasonCorrect,created:Date.now()};
    const ok=saveCPAEvidence(item);setSaved(ok?"Percobaan tersimpan hanya di browser ini.":"Penyimpanan browser tidak tersedia; percobaan belum disimpan. Kamu tetap bisa belajar.");if(ok)setRecords(readCPAEvidence());
    const text=phase==="abstract"?
      result.answerCorrect?result.reasonCorrect?result.feedback+" Ketuk panah untuk contoh berikutnya.":"Angkanya tepat. Bandingkan gambar, lalu pilih satu cara.":
        (result.reasonCorrect?"Caramu sudah tepat. ":"Coba lagi. ")+gameCues[gameId]+" Ketuk segitiga untuk melihat contoh."
      :result.constructionCorrect?"Susunannya sesuai. "+gameCues[gameId]+" Sekarang tekan Lanjut ke gambar.":
        "Coba lagi. "+moveCue(q,nextMove(q,state));
    if(phase==="abstract")correction.record(result);
    if(phase==="concrete"&&!result.constructionCorrect) setBoardMisses(n=>Math.min(3,n+1));
    const success=phase==="abstract"?result.answerCorrect&&result.reasonCorrect:result.constructionCorrect;
    setFeedback(text);
    guide(phase==="concrete"?(success?"Susunannya sesuai. Ketuk panah.":moveCue(q,nextMove(q,state))):
      success?result.feedback:result.answerCorrect?"Pilih cara lain.":gameCues[gameId]!);
  }
  function nextExample(){correction.clear();stopReading();play(false);setBoardMisses(0);setExample(n=>n+1);const next=generateChallenge(gameId,nextSeed(seed,q.expected,s=>generateChallenge(gameId,s)));focusNext.current=true;setSeed(next.seed);setPhase("concrete");setVisited(["concrete"]);setState(next.initial);setPhysical(false);setMoves(0);setChecks(0);setHints(0);setAnswer("");setReason(-1);setFeedback("");setError("");setSaved("");setShowPicture(false);setPictureHelp(false);}
  const early=gameId==="gabungkan"||gameId==="ambil";
  const prompt=gameId==="gabungkan" ? `Isi Awal dengan ${q.target[0]} lingkaran. Tambah ${q.target[1]} di kotak Datang.`
    :gameId==="ambil"?`Ada ${q.initial[0]} lingkaran. Pindahkan ${q.target[1]} ke kotak Diambil.`:q.prompt;
  const progress=feedback?evaluateChallenge(q,state,answer,reason):null;
  const built=constructionCorrect(q,state);
  const instruction=phase==="pictorial"?gameCues[gameId]+" Ketuk segitiga untuk melihat contoh.":phase==="abstract"?
    (built?"":prompt+" ")+q.abstractPrompt+" Ketuk angka, lalu pilih caramu.":
    prompt+" "+moveCue(q,nextMove(q,state));
  const showExample=()=>{
    setPictureHelp(true);
    setFeedback("");
    setShowPicture(true);
    replay(id=>id+1);play(true);
    requestAnimationFrame(()=>document.querySelector(".cpa-game .story-player")?.scrollIntoView?.({block:"center"}));
  };
  const returnToAnswer=()=>{
    setShowPicture(false);
    response.current?.querySelector(".number-options,.digit-choices")?.scrollIntoView?.({block:"center"});
    guide("Ketuk angka pilihanmu.");
  };
  return <section class="cpa-game" data-board-help={boardMisses>=2||undefined} aria-label="Permainan CPA">
    <nav class="cpa-phases" aria-label="Representasi CPA">{(["concrete","pictorial","abstract"] as Phase[]).map(p=>
      <button key={p} type="button" class="quiet" aria-current={phase===p?"step":undefined} onClick={()=>navigate(p)}>
        <Icon name={p==="concrete"?"play":p==="pictorial"?"picture":"calculator"}/>{phaseNames[p]}
      </button>)}</nav>
    <h2 ref={heading} tabIndex={-1}>{phase==="concrete"?"Susun bendanya":phase==="pictorial"?"Hubungkan dengan gambar":"Tulis dengan angka"}</h2>
    <p class="cpa-prompt">{prompt}</p>
    <div class="prompt-controls">
      <GuideButton autoRead={!(phase==="pictorial"&&autoplay)} text={phase==="concrete"?(gameId==="ratakan"?gameCues[gameId]!:prompt):phase==="abstract"?q.abstractPrompt:gameCues[gameId]!} scene={seed+"-"+phase} replay={false}/>
      <Listen guidedOnly compact text={instruction} label="Dengar soal"/>
    </div>
    {phase==="concrete"&&<GameBoard confirmed={progress?.constructionCorrect} key={seed} q={q} state={state} act={act}
      demonstrate={()=>navigate("pictorial",true)} check={record}/>}
    {phase==="pictorial"&&<>
      <GamePreview q={q} state={state} autoplay={autoplay} onHelp={()=>setPictureHelp(true)}
        handoff={built?{label:"Pilih angka",go:()=>navigate("abstract")}:
          {label:"Coba sendiri",go:()=>navigate("concrete")}}/>
      <button class="quiet connect-symbol" onClick={()=>navigate("abstract")}>Hubungkan ke simbol <Icon name="next"/></button>
    </>}
    {phase==="abstract"&&<><p>{q.abstractPrompt}</p><p class="cpa-equation">{gameId==="bagian"?"…/4":gameId==="senilai"?`${q.expected/2}/4 = …/8`:`${q.equation} = …`}</p>
      <form ref={response} data-turn={feedback?undefined:!answer?1:reason<0?2:3} class="form-stack" onSubmit={e=>{e.preventDefault();if(parseAnswer(answer)===null){warn(gameId==="desimal"?"Tulis angka. Desimal boleh memakai koma atau titik.":q.mode==="line"?"Tulis angka. Untuk bilangan negatif, ketik tanda minus dulu.":"Tulis angkanya saja.");return;}if(reason<0){warn("Pilih alasan yang menghubungkan gambar dan simbol.");return;}setError("");record();}}>
        <label>Jawaban<input value={answer} maxLength={20} inputMode={q.mode==="line"?"text":gameId==="desimal"?"decimal":"numeric"} aria-describedby="cpa-error" onInput={e=>{setAnswer(e.currentTarget.value);setFeedback("");}}/></label>
        <DigitChoices retry={correction.mark} task={early?undefined:{id:gameId,seed,expected:q.expected}} answer={answer}
          onChoose={(value,tapped)=>{
            setAnswer(value);setFeedback("");setError("");
            if(tapped)revealNext(response.current,reason<0?"fieldset":"button[type=submit]");
          }}/>
        <fieldset ref={reasons}><legend><span class="visual-stage"><Icon name="touch" size={21}/>Pilih alasanmu.</span></legend>
          <ReasonList retry={correction.mark} scene={scene} choices={q.reasons} name="cpa-reason" selected={reason} onChoose={i=>{setReason(i);setFeedback("");setError("");if(answer)revealNext(response.current,"button[type=submit]");}}/>
        </fieldset>
        <button type="submit"><Icon name="check"/>Periksa simbol dan alasan</button>
      </form>
      <button class="quiet" aria-expanded={showPicture} onClick={()=>{play(false);setShowPicture(!showPicture);setPictureHelp(true);}}><Icon name="picture"/>{showPicture?"Sembunyikan gambar bantuan":"Tampilkan gambar bantuan"}</button>
      {showPicture&&<GamePreview key={previewId} q={q} state={state} autoplay={autoplay} onHelp={()=>setPictureHelp(true)} handoff={{label:"Pilih angka",go:returnToAnswer}}/>}</>}
    <div class="cpa-review">
    {progress&&phase==="concrete"&&!progress.constructionCorrect&&<BoardRepair key={boardMisses} q={q} state={state} level={boardMisses}/>}
    {progress&&phase==="abstract"&&<VisualReview task={q} scene={scene} value={answer} method={q.reasons[reason]!} result={progress}/>}
    <p ref={feedbackRef} role="status" class="feedback" data-solved={phase==="abstract"?progress?.answerCorrect&&progress.reasonCorrect:progress?.constructionCorrect}>{progress&&phase==="concrete"&&<Icon name={progress.constructionCorrect?"check":"repeat"}/>}{feedback}</p><p id="cpa-error" role="alert" class="error">{error}</p>
    {feedback&&<div class="actions feedback-actions">
      <Listen guidedOnly text={feedback} label="Dengar hasil" compact/>
      {phase==="concrete"&&progress&&!progress.constructionCorrect&&<button class="feedback-next" type="button" onClick={()=>{
        setFeedback("");document.querySelector<HTMLElement>(".game-board [data-point=true]")?.focus();
      }}><Icon name="repeat"/>Coba lagi</button>}
      {phase==="concrete"&&progress?.constructionCorrect&&
        <button class="feedback-next" type="button" onClick={()=>navigate("pictorial")}>Lanjut ke gambar <Icon name="next"/></button>}
      {phase==="abstract"&&progress&&(progress.answerCorrect&&progress.reasonCorrect?
        <>
          <SoloPractice key={q.seed} source={{lessonId:games.find(game=>game.id===gameId)!.lessonId,expected:q.expected,seed:q.seed,correctReason:q.correctReason}}/>
          <button class="feedback-next" type="button" onClick={nextExample}>Lanjut bermain <Icon name="next"/></button>
        </>:
        <>
          <RetryButton level={correction.helpLevel(progress)} reason={progress.answerCorrect} next onRetry={()=>{
            stopReading();
            correction.remember(progress);
            if(correction.helpLevel(progress)>=2)setPictureHelp(true);
            if(!progress.reasonCorrect)setReason(-1);
            if(!progress.answerCorrect)setAnswer("");
            setFeedback("");
            returnToChoice(response.current,progress.answerCorrect);
          }}/>
          {!progress.answerCorrect&&<button class="quiet" type="button" onClick={showExample}><Icon name="watch"/>{correction.misses.number>1?"Hitung bersama":"Putar contoh"}</button>}
        </>)}
    </div>}
    </div>
    {!(phase==="abstract"&&progress?.answerCorrect&&progress.reasonCorrect)&&<><button class="quiet" disabled={hints===3} onClick={()=>{guide(q.hints[hints]!);setHints(h=>h+1);}}><Icon name="hint"/>Petunjuk {hints}/3</button>{hints>0&&<aside ref={hintBox} class="hint" aria-label="Petunjuk CPA"><h3>Petunjuk {hints}</h3><PictureHint scene={scene} open={()=>{
      if(phase==="abstract"){
        if(hints===1)showExample();
        else revealNext(response.current,hints===2?"fieldset":".number-options,.digit-choices");
      }else document.querySelector(phase==="concrete"?".game-board [data-point=true]":".cpa-game .story-player")?.scrollIntoView?.({block:"center"});
    }} level={hints} method={q.reasons[q.correctReason]!} value={q.expected}/><p>{q.hints[hints-1]}</p><Listen guidedOnly text={q.hints[hints-1]!} label="Dengar petunjuk"/></aside>}</>}
    {phase==="concrete"&&<div class="real-objects">
      <h3>Coba bersama pendamping</h3><p>{q.concrete}</p>
      <Listen guidedOnly text={q.concrete} label="Dengar kegiatan"/>
      <label class="cpa-check"><input type="checkbox" checked={physical} onChange={e=>setPhysical(e.currentTarget.checked)}/>Saya sudah mencoba benda nyata (boleh dilewati).</label>
    </div>}
    <p role="status" class="muted">{saved}</p>
    <div class="actions"><span>Contoh {example}.</span><button class="quiet" onClick={nextExample}>Contoh berikutnya <Icon name="skip"/></button><a href="/cpa"><Icon name="play"/>Semua permainan</a></div>
    <details class="cpa-records"><summary><Icon name="notes"/>Catatan CPA di perangkat ini ({records.filter(r=>r.gameId===gameId).length})</summary><p>Terpisah dari profil akun. Tidak disinkronkan. Laporan benda nyata dan penggunaan bantuan bukan bukti penguasaan. Maksimum 500 percobaan terbaru.</p><ul>{records.filter(r=>r.gameId===gameId).slice(-5).reverse().map(r=><li key={r.id}>Contoh {r.seed+1} · {phaseNames[r.phase]} · susunan {r.constructionCorrect?"sesuai":"perlu diperiksa"} · jawaban {r.answerCorrect?"tepat":"belum tepat / belum diisi"} · alasan {r.reasonCorrect?"tepat":"belum tepat / belum dipilih"} · {r.moves} perubahan · petunjuk {r.hints}/3 · gambar bantuan {r.pictureReopened?"dibuka":"tidak dibuka"} · benda nyata {r.physicalReported?"dilaporkan dicoba":"belum dilaporkan"}.</li>)}</ul></details>
  </section>;
}
