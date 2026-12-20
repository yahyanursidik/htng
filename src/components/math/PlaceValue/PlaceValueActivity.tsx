import {LabRepair} from "../../guide/LabRepair";
import NumberRepair from "../../guide/NumberRepair";
import {MatchHand} from "../../guide/StepCoach";
import {LabEnd,LabSteps} from "../../guide/LabPictures";
import Icon from "../../guide/Icon";
import LabVoice from "../../guide/LabVoice";
import {useState} from "preact/hooks";
import "./PlaceValue.css";
import Listen from "../../guide/Listen";

const a=23,b=14;
function Column({n,tens}:{n:number;tens:boolean}){
  return <td>
    <strong>{n} {tens?"puluhan":"satuan"}</strong>
    <div class="number-pieces" aria-hidden="true">
      {Array.from({length:n},(_,i)=>tens?<span key={i}>
        {Array.from({length:10},(_,j)=><i key={j}/>)}
      </span>:<i key={i}/>)}
    </div>
  </td>;
}

export function PlaceValueActivity(){
  const [tens,setTens]=useState(false);
  const [ones,setOnes]=useState(false);
  const [answer,setAnswer]=useState<number>();
  const [feedback,setFeedback]=useState("");
  const [misses,setMisses]=useState(0);
  const helped=misses>=2&&!!feedback&&answer!==a+b;
  const ready=tens&&ones;
  const prompt="23 + 14. Gabungkan puluhan dengan puluhan. Lalu gabungkan satuan dengan satuan.";
  const hint=tens&&ones?"3 puluhan dan 7 satuan. Bilangan berapa itu?":tens?"2 puluhan + 1 puluhan = 3 puluhan. Sekarang satuannya.":ones?"3 satuan + 4 satuan = 7 satuan. Sekarang puluhannya.":"Satu batang biru berisi 10 kotak.";
  return <section class="place-value" aria-labelledby="place-title">
    <h1 id="place-title">Gabungkan puluhan dan satuan</h1>
    <p>{prompt}</p>
    <LabVoice opening={tens||ones?hint:"Gabungkan batang biru. Lalu gabungkan kotak kuning."} announcement={feedback||hint} text={prompt+" "+hint}/>
    <div class="lab-sign" aria-hidden="true">23 + 14 = {answer??"?"}</div>
    <table data-column={!tens?1:!ones?2:0}>
      <caption>Nilai tempat</caption>
      <thead><tr><th scope="col">Puluhan</th><th scope="col">Satuan</th></tr></thead>
      <tbody>
        {[a,b].map(value=><tr key={value}><Column tens n={Math.floor(value/10)}/><Column tens={false} n={value%10}/></tr>)}
        {(tens||ones)&&<tr class="joined">
          {tens?<Column tens n={3}/>:<td>…</td>}
          {ones?<Column tens={false} n={7}/>:<td>…</td>}
        </tr>}
      </tbody>
    </table>
    <div class="place-value__controls">
      <button type="button" data-point={!tens} onClick={()=>setTens(true)} disabled={tens}><Icon name="table" size={21}/>Gabungkan puluhan</button>
      <button type="button" data-point={tens&&!ones} onClick={()=>setOnes(true)} disabled={ones}><Icon name="play" size={21}/>Gabungkan satuan</button>
    </div>
    <p class="place-value__result" aria-live="polite">{hint}</p>
    {ready&&<>
      <fieldset><legend><Icon name="touch" size={20}/> Pilih hasilnya</legend>
        {helped&&<LabSteps level={misses} a={a} b={b} method="places"/>}
        {[27,37,47].map(value=><label key={value} data-coach-match={helped&&value===a+b||undefined}><input type="radio" name="pv" onChange={()=>{setAnswer(value);setFeedback("");}}/>{value}{helped&&value===a+b&&<MatchHand/>}</label>)}
      </fieldset>
      <button type="button" disabled={answer===undefined} onClick={()=>{if(answer!==a+b)setMisses(n=>Math.min(n+1,3));setFeedback(answer===a+b?"Ya. 3 puluhan dan 7 satuan menjadi 37.":"Coba hitung lagi batang biru pada baris terakhir. Berapa puluhannya?");}}><Icon name="check" size={21}/>Cek jawaban</button>
      {feedback&&answer!==undefined&&answer!==a+b&&<LabRepair level={misses} field="fieldset">
        <NumberRepair value={answer} expected={a+b}/>
      </LabRepair>}
      {feedback&&<><p role="status" data-tone={answer===a+b?"correct":"neutral"}><Icon name={answer===a+b?"check":"repeat"}/> {feedback}</p>{answer===a+b&&<LabEnd activity="B1" a={a} b={b} method="places"/>}<Listen guidedOnly text={feedback} label="Dengar hasil"/></>}
      <button type="button" onClick={()=>{setMisses(0);setTens(false);setOnes(false);setAnswer(undefined);setFeedback("");}}><Icon name="repeat" size={21}/>Ulangi</button>
    </>}
  </section>;
}
