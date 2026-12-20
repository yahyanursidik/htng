import {useLayoutEffect,useRef} from "preact/hooks";

interface Point {x:number;y:number}
type Position={count:number;last?:Point};

// For a transfer the total stays fixed. Animate the new items from the former
// location of the object that disappeared, even when the containers wrap.
export function useTransfer<T extends HTMLElement>() {
  const root=useRef<T>(null);
  const previous=useRef<Position[]>([]);
  useLayoutEffect(()=>{
    const area=root.current;
    if(!area||!window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches){
      previous.current=[];
      return;
    }
    const bins=Array.from(area.querySelectorAll<HTMLElement>("[data-pile]"));
    if(!bins.length)return;
    const origin=area.getBoundingClientRect();
    const items=bins.map(bin=>Array.from(bin.querySelectorAll<HTMLElement>("i,.cpa-dot,.example-unit,.calc-counter")));
    const now=items.map(row=>{
      const last=row.at(-1)?.getBoundingClientRect();
      return {count:row.length,last:last?{x:last.x-origin.x,y:last.y-origin.y}:undefined};
    });
    const before=previous.current;
    previous.current=now;
    if(!before.length||before.length!==now.length)return;
    const change=now.map(({count},i)=>count-before[i]!.count);
    if(change.some(n=>n>1)||change.reduce((x,y)=>x+y,0)!==0)return;
    const start=before[change.findIndex(n=>n<0)]?.last;
    if(!start)return;
    change.forEach((amount,i)=>{
      if(amount<=0)return;
      for(const el of items[i]!.slice(-amount)){
        const end=el.getBoundingClientRect();
        el.animate?.([
          {transform:`translate(${start.x+origin.x-end.x}px,${start.y+origin.y-end.y}px)`,position:"relative",zIndex:2},
          {transform:"translate(0,0)",position:"relative",zIndex:2}
        ],{duration:480,easing:"ease-in-out"});
      }
    });
  });
  return root;
}
