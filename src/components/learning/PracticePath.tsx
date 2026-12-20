import Icon from "../guide/Icon";
import {guide} from "../../lib/guide";

const steps=[
  ["picture","Gambar","soal"],
  ["calculator","Angka","pilih-angka"],
  ["touch","Cara","pilih-cara"],
  ["check","Periksa","periksa"],
] as const;

export function goToStep(step:number){
  const target=document.getElementById(steps[step]![2]);
  target?.focus({preventScroll:true});
  target?.scrollIntoView?.({block:"center"});
}
export default function PracticePath({stage,question,answerTip,open}:{stage:number;question:string;answerTip:string;open:()=>void}){
  const instructions=[question,answerTip,"Dengarkan pilihan dengan tombol suara. Pilih cara yang kamu pakai.","Ketuk centang untuk memeriksa jawaban."];
  return <nav data-current={stage} aria-label="Langkah menjawab" class="practice-path">
    {steps.map(([icon,label],i)=><button type="button" key={label} aria-current={stage===i?"step":undefined}
      class="quiet" data-past={stage>i} aria-label={`Langkah ${i+1}. ${label}`} onClick={()=>{
        if(i===0)open();
        guide(instructions[i]!);
        requestAnimationFrame(()=>goToStep(i));
      }}>
      <Icon name={icon} size={20}/><span>{label}</span>
    </button>)}
  </nav>;
}
