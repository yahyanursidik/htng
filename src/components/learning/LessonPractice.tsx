import SoloPractice from "../guide/SoloPractice";
import {lessonSeeds} from "../../learning/independent-practice";
import { useMemo, useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { generateQuestion,evaluateQuestion,parseAnswer, type Evaluation } from "../../learning/curriculum/engine";
import {lessonStory} from "../../learning/curriculum/story";
import { getLesson, lessons } from "../../learning/curriculum/catalog";
import { api,saveGuestAttempt, type Session, type Attempt } from "../../lib/account/api";
import {SpoonActivity} from "./AnswerPicture";
import PracticePicture from "./PracticePicture";
import {lessonScene} from "../guide/reason-scene";
import ReasonList,{DigitChoices} from "../guide/ReasonList";
import Listen from "../guide/Listen";
import Icon from "../guide/Icon";
import { stopReading } from "../../lib/read-aloud";
import {guide as narrate} from "../../lib/guide";
import GuideButton,{useGuide} from "../guide/GuideButton";
import {FinishTrack,PictureHint,QuestionSign,revealNext,returnToChoice} from "../guide/VisualCoach";
import PracticePath,{goToStep} from "./PracticePath";
import {useRetryTrail} from "../guide/RetryTrail";
import Coaching,{responseFor} from "./Coaching";
import "../../styles/practice.css";
export default function LessonPractice({lessonId}: {lessonId:string}) {
  const lesson=getLesson(lessonId),nextLesson=lessons.find(l=>l.grade===lesson.grade&&lessons.indexOf(l)>lessons.indexOf(lesson));
  const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[round,setRound]=useState(0),[baseSeed,setBaseSeed]=useState<number|null>(null),[answer,setAnswer]=useState(""),[reason,setReason]=useState(-1),[hints,setHints]=useState(0),[showModel,setShowModel]=useState(true),[result,setResult]=useState<Evaluation|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[saveState,setSaveState]=useState(""),[finished,setFinished]=useState(false),[roundResults,setRoundResults]=useState<boolean[]>([]);
  const solved=roundResults.filter(Boolean).length;
  const form=useRef<HTMLFormElement>(null);
  const guided=useGuide();
  const [explored,setExplored]=useState(false);
  const [recount,setRecount]=useState(0);
  const [assisted,setAssisted]=useState(false);
  const pending=useRef<Attempt|null>(null),attemptNumber=useRef(0),titleRef=useRef<HTMLHeadingElement>(null);
  const firstReason=useRef<HTMLInputElement>(null);
  const response=useRef<HTMLDivElement>(null);
  const hintBox=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(result)response.current?.scrollIntoView?.({block:response.current.offsetHeight>window.innerHeight-32?"start":"nearest"});
  },[result]);
  useEffect(()=>{
    if(hints)hintBox.current?.scrollIntoView?.({block:"nearest"});
  },[hints]);
  // Lock the server-rendered picture until the actual question is in place.
  // A first tap on the placeholder must not disappear when its seed changes.
  useLayoutEffect(()=>setBaseSeed(Math.floor(Math.random()*1000000)),[]);
  useEffect(()=>{api<Session>("/api/session").then(setSession).catch(()=>setError("Server akun belum terhubung. Belajar tetap tersedia sebagai tamu.")).finally(()=>setReady(true));},[]);
  const profile=session?.profiles.find(p=>p.id===session.activeProfileId);
  const seeds=useMemo(()=>lessonSeeds(lessonId,baseSeed??0),[lessonId,baseSeed]);
  const question=generateQuestion(lessonId,seeds[round]!);
  const scene=lessonScene(question);
  const correction=useRetryTrail(answer,reason,question,scene);
  const beginner=lesson.grade===1;
  const prompt=lessonId==="menghitung"?"Ada berapa apel?":
    lessonId==="membandingkan"?"Berapa selisih apel kuning dan apel merah?":
    lessonId==="menjumlah"||lessonId==="mengurangi"?question.prompt.replaceAll("benda","apel"):question.prompt;
  const cue=lessonStory(question).cue;
  const answerTip=beginner?"Ketuk angka atau ketik sendiri.":
    lessonId==="diskon"?"Tulis harga tanpa Rp atau titik.":
    lessonId==="desimal"?"Pakai koma atau titik untuk desimal.":
    lessonId==="bilangan-negatif"?"Untuk bilangan negatif, ketik tanda minus dulu.":
    question.model.kind==="fraction"&&lessonId!=="persen"?"Tulis angka di atas garis pecahan.":
    "Ketuk angka atau ketik sendiri.";
  function enter(value:string) {
    setAnswer(value);
    setResult(null);
    setError("");
  }
  async function persist(attempt:Attempt) {
    if(profile){await api("/api/attempts","POST",{...attempt,profileId:profile.id});setSaveState(`Catatan tersimpan untuk ${profile.nickname}.`);}
    else {setSaveState(saveGuestAttempt(attempt)?"Catatan tamu tersimpan di browser ini.":"Penyimpanan browser tidak tersedia. Jawaban belum disimpan.");}
    pending.current=null;
  }
  async function submit(event:SubmitEvent) {
    event.preventDefault();if(busy||pending.current||!ready||result?.answerCorrect&&result.reasonCorrect)return;
    if(parseAnswer(answer)===null){
      setError(beginner?"Ketuk angka atau ketik jawabanmu.":"Ketuk angka. "+answerTip);
      narrate("Ketuk angka pilihanmu.");
      setExplored(true);
      if(guided||window.matchMedia?.("(pointer: coarse)").matches)goToStep(1);
      else form.current?.querySelector<HTMLInputElement>('input[name="answer"]')?.focus();
      return;
    }
    if(reason<0){setError("Pilih alasan yang sesuai, lalu periksa jawaban.");narrate("Pilih satu cara. Tekan gambar suara untuk mendengar tiap pilihan.");
      firstReason.current?.focus();return;}
    const used=Math.max(hints,Number(assisted));
    attemptNumber.current++;const evaluation=evaluateQuestion(question,answer,reason,used,attemptNumber.current);correction.record(evaluation);setResult(evaluation);setError("");setSaveState("");setBusy(true);
    const success=evaluation.answerCorrect&&evaluation.reasonCorrect;
    if(!evaluation.answerCorrect)setShowModel(true);
    narrate(success?"Tepat. "+question.explanation:evaluation.answerCorrect?"Angkanya tepat. Pilih cara lain.":
      (evaluation.reasonCorrect?"Caramu sudah tepat. ":"")+cue);
    const attempt:Attempt={id:crypto.randomUUID(),lessonId,seed:question.seed,answer,reason,hints:used,answerCorrect:evaluation.answerCorrect,reasonCorrect:evaluation.reasonCorrect,independent:evaluation.independent,created:Date.now()};pending.current=attempt;
    try{await persist(attempt);}catch(e){setError(`${(e as Error).message} Jawaban tetap terlihat. Coba simpan lagi sebelum berpindah.`);narrate("Belum bisa disimpan. Coba simpan lagi, atau pilih lanjut tanpa menyimpan.");}finally{setBusy(false);}
  }
  function advance(skip=false) {
    if (busy || pending.current) return;
    stopReading();
    correction.clear();
    setRoundResults(previous=>[...previous,!skip]);
    if (round===4) setFinished(true);
    else {
      attemptNumber.current=0;
      setExplored(false);
      setRound(round+1);
      enter("");
      setReason(-1);
      setHints(0);
      setAssisted(false);
      setSaveState("");
      setShowModel(true);
    }

  }
  useLayoutEffect(()=>{
    if(round>0 || finished)titleRef.current?.focus();
  },[round,finished]);
  const closing=`Sesi selesai. ${solved} dari 5 soal tepat. Yuk, istirahat dari layar.`;
  if(finished)return <section class="practice-summary">
    <div aria-hidden="true" class="finished-mark"><Icon name="check" size={42}/></div>
    <h2 ref={titleRef} tabIndex={-1}>Sesi selesai</h2>
    <FinishTrack steps={roundResults}/>
    <p>{solved} dari 5 soal dijawab dengan angka dan alasan yang tepat. Soal yang dilewati tidak dihitung salah.</p>
    <h3>Yuk, istirahat dari layar.</h3>
    {lessonId==="menghitung"&&<SpoonActivity/>}<p>{lesson.offline}</p>
    <GuideButton text={closing} label="Dengarkan"/>
    <div class="actions"><a href="/belajar"><Icon name="home"/>Pilih kelas</a><a class="button button--quiet" href={`/belajar/${lesson.id}`}><Icon name="repeat"/>Latih lagi</a>{nextLesson&&<a class="button" href={`/belajar/${nextLesson.id}`}>Materi berikutnya<Icon name="next"/></a>}<a href="/progres"><Icon name="notes"/>Catatan belajar</a></div>
  </section>;
  const correct=!!(result?.answerCorrect&&result.reasonCorrect);
  const locked = correct || busy || !!pending.current;
  const direction=showModel?cue:"Ketuk gambar mata untuk melihat caranya.";
  const reading=prompt+" "+direction+(showModel?" Ketuk segitiga untuk melihat contoh.":"");
  const [first,second,third]=question.model.values;
  const welcome=lessonId==="perbandingan"?`${first} gelas perlu ${second} sendok. ${third} gelas perlu berapa sendok?`:
    lessonId==="tambah-pecahan"?`${first} per dua belas ditambah ${third} per dua belas. Berapa bagian?`:
    `Soal ${round+1}. ${prompt}`;
  const stage=parseAnswer(answer)===null?(explored||correction.mark?.field==="number"?1:0):reason===-1?2:3;
  function retry(){
    if(!result)return;
    const onlyReason=result.answerCorrect;
    correction.remember(result);
    if(correction.helpLevel(result)>=2)setAssisted(true);
    setResult(null);
    if(!onlyReason)setShowModel(true);
    if(!result.reasonCorrect)setReason(-1);
    if(!result.answerCorrect){
      setAnswer("");
      setRecount(n=>n+1);setExplored(false);
    }
    stopReading();
    if(onlyReason||result.reasonCorrect||correction.misses.number>=2) returnToChoice(form.current,onlyReason);
    else requestAnimationFrame(()=>goToStep(0));
  }
  return <section class="practice" inert={baseSeed===null} aria-busy={busy||baseSeed===null} data-guided={guided}>
    <div class="practice-context">
      <p class="round-meter">Soal {round+1} dari 5
        <span aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i} class={i<=round?"reached":""}/>)}</span>
      </p>
      <p>{!ready?"Menyiapkan sesi…":profile?`Belajar sebagai ${profile.nickname}`:session?.user?"Belum memilih profil. Catatan disimpan sebagai tamu.":"Mode tamu"}</p>
    </div>
    <div class="lesson-desk"><div class="question-stage">
    <h2 id="soal" ref={titleRef} tabIndex={-1}>{prompt}</h2>
    <div class="practice-tools">
      <GuideButton text={welcome} scene={round} ready={ready} replay={false}/>
      <Listen guidedOnly text={reading} compact label="Dengarkan"/>
      <button type="button" class="quiet model-toggle" aria-label={showModel?"Tutup gambar":"Lihat gambar"} aria-expanded={showModel} onClick={()=>{
        setShowModel(!showModel);
        stopReading();
      }}>
        <Icon name="eye" size={20}/><span>{showModel?"Tutup gambar":"Lihat gambar"}</span>
      </button>
    </div>
    {!correct&&<PracticePath stage={stage} question={reading} answerTip="Ketuk angka pilihanmu."
      open={()=>setShowModel(true)}/>}
    <div hidden={!showModel} onClick={e=>{if((e.target as Element).closest(".data-cards button"))setExplored(true);}}>
      <QuestionSign question={question}/>
      <PracticePicture key={question.seed+"-"+recount} question={question} early={beginner}
        visible={showModel&&!result} startTogether={guided&&!!recount&&correction.misses.number>=2}
        onFinish={done=>setExplored(done)} onCountChange={done=>{
          setExplored(done);
          if(done&&!answer)revealNext(form.current,".digit-choices");
        }} onExplore={()=>setAssisted(true)}
        onAnswer={()=>{goToStep(1);narrate("Ketuk angka pilihanmu.");}}/>
    </div>
    </div><div class="response-stage">
    <form ref={form} onSubmit={submit} class="form-stack" data-turn={result?undefined:stage}>
      <div class="answer-entry" id="pilih-angka" tabIndex={-1}>
        <label class="answer-field"><Icon name={stage===1?"touch":"calculator"} size={21}/>Jawaban {question.unit&&`(${question.unit})`}
          <input name="answer" type="text" inputMode={lessonId==="bilangan-negatif"?"text":lessonId==="desimal"?"decimal":"numeric"} autoComplete="off" value={answer} disabled={locked} onInput={e=>enter(e.currentTarget.value)} aria-invalid={result&&!result.answerCorrect?true:undefined} aria-describedby="answer-format practice-error" maxLength={20}/>
        </label>
        <p id="answer-format" class="muted">{answerTip}</p>
      </div>
      <DigitChoices retry={correction.mark} task={beginner?undefined:{id:lessonId,seed:question.seed,expected:question.expected}} answer={answer} disabled={locked}
        onChoose={(value,tapped)=>{
          enter(value);
          if(tapped)revealNext(form.current,reason<0?"fieldset":"#periksa");
        }}/>
      <fieldset disabled={locked} id="pilih-cara" tabIndex={-1}>
        <legend><span class="visual-stage"><Icon name="touch" size={21}/>Pilih alasanmu.</span></legend>
        <ReasonList onPreview={()=>setAssisted(true)} retry={correction.mark} scene={scene} first={firstReason} choices={question.reasons} name="reason" selected={reason} onChoose={value=>{setReason(value);setResult(null);setError("");if(answer)revealNext(form.current,"#periksa");}}/>
      </fieldset>
      <div class="actions practice-actions">
        <button id="periksa" disabled={locked||!ready} type="submit"><Icon name="check"/>{busy?"Menyimpan…":"Periksa jawaban"}</button>
        <button class="quiet" type="button" disabled={hints===3||locked} onClick={()=>{setHints(hints+1);setShowModel(true);narrate(question.hints[hints]!);}}><Icon name="hint"/>Petunjuk {hints}/3</button>
      </div>
    </form>
    <div ref={response} class="practice-result">
      {result&&<Coaching level={correction.helpLevel(result)} task={question} scene={scene} value={answer} method={question.reasons[reason]!} result={result} text={responseFor(question,result)} retry={retry} disabled={busy||!!pending.current}/>}
      {correct&&<SoloPractice key={question.seed} source={{...question,avoid:round<4?generateQuestion(lessonId,seeds[round+1]!).expected:undefined}}/>}
      {correct&&<button class="continue-lesson" disabled={busy||!!pending.current} onClick={()=>advance()}>
        {round===4?"Selesaikan sesi":"Soal berikutnya"}<Icon name={round===4?"check":"next"}/>
      </button>}
    </div>
    {hints>0&&!correct&&<aside ref={hintBox} class="hint" aria-label="Petunjuk"><h3>Petunjuk {hints}</h3><PictureHint scene={scene} open={()=>goToStep(hints===1?0:hints===2?2:1)} level={hints} method={question.reasons[question.correctReason]!} value={question.expected}/><p>{question.hints[hints-1]}</p><Listen guidedOnly text={question.hints[hints-1]!} label="Dengar petunjuk"/></aside>}
    <p id="practice-error" role="alert" class="error">{error}</p><p role="status" class="muted">{saveState}</p>
    {pending.current&&<div class="actions"><button disabled={busy} onClick={async()=>{if(!pending.current)return;setBusy(true);try{await persist(pending.current);setError("");}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><Icon name="repeat"/>Coba simpan lagi</button><button class="quiet" disabled={busy} onClick={()=>{pending.current=null;setError("");setSaveState("Catatan soal ini tidak disimpan.");}}><Icon name="next"/>Lanjut tanpa menyimpan</button></div>}
    {!correct&&<div class="actions skip-practice">
      <button class="quiet" disabled={busy||!!pending.current} onClick={()=>advance(true)}><Icon name="skip"/>Lewati soal</button>
    </div>}
    </div></div>
  </section>;
}
