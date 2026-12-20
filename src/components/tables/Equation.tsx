import type {Fact} from "../../learning/tables/engine";
import {operations} from "../../learning/tables/engine";

export default function Equation({item,hide=false}:{item:Fact;hide?:boolean}){
  return <span class="table-equation">
    <span>{item.a}</span> <span>{operations[item.op].symbol}</span> <span class="fixed-value">{item.b}</span>
    <span>=</span> <strong>{hide?"?":item.answer}</strong>
  </span>;
}

// A small, consistent representation on every row makes the change in pattern visible.
export function Pattern({item}:{item:Fact}){
  const {op,a,b,answer}=item;
  const product=op==="kali",division=op==="bagi";
  const total=op==="tambah"||product?answer:a;
  const columns=product||division?b:Math.min(total,10);
  const rows=total?Math.ceil(total/columns):0;
  const step=Math.min(13,122/columns,38/rows);
  return <svg class="fact-pattern" aria-hidden="true" viewBox="0 0 124 40">
    {Array.from({length:total},(_,i)=>{
      const x=2+step*(i%columns+.5),y=20+step*(Math.floor(i/columns)-(rows-1)/2);
      const removed=op==="kurang"&&i>=answer;
      const alt=op==="tambah"?i>=a:product?Math.floor(i/b)%2:division?i%b===0:false;
      return <g key={i} transform={`translate(${x} ${y}) scale(${step/12})`}>
        <circle r="4.4" stroke-width="1.1" fill={removed?"#fff":alt?"#ffcf52":"#ff6b70"} stroke={alt?"#91600a":"#b13941"}/>
        {removed&&<path d="M-4 4 4-4" stroke="#9b2626" stroke-width="2"/>}
      </g>;
    })}
    {!total&&<circle cx="9" cy="20" r="6" fill="none" stroke="#6d8292" stroke-width="1.8" stroke-dasharray="3 2"/>}
  </svg>;
}
