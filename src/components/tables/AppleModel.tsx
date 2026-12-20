import Apple from "../orchard/Apple";
import type {Fact} from "../../learning/tables/engine";
import {narrative} from "../../learning/tables/engine";
import {caption,story} from "../../learning/tables/teaching";

type Tray={cx:number;cy:number;width:number;height:number;count:number;removed?:boolean};
const indices=(n:number)=>Array.from({length:n},(_,i)=>i);

// Keep a full round on the same line where space allows. For larger
// quantities the rows remain compact enough to distinguish each apple.
function sourceColumns(total:number,perRound:number){
  if(total<=10)return total;
  if(total<=20)return Math.ceil(total/perRound/2)*perRound;
  const target=Math.ceil(Math.sqrt(total*5.5));
  const rounds=total/perRound;
  const ideal=Math.max(1,Math.round(target/perRound));
  const exact=Array.from({length:rounds},(_,i)=>i+1).filter(n=>rounds%n===0&&n*perRound<=30);
  const closest=[ideal,ideal+1,ideal-1].find(n=>exact.includes(n));
  return (closest??ideal)*perRound;
}

// A fruit keeps its identity when moving between plates. For division the whole
// is dealt in rounds, one apple to each plate before returning to the first.
export function layout(item:Fact,shown:boolean,step?:number) {
  const {op,a,b,answer}=item;
  const sharing=op==="bagi", grouping=op==="kali";
  const total=op==="kurang"||sharing?a:answer;
  const plates=sharing?b:grouping?a:0;
  const dealing=sharing&&step!==undefined;
  const grouped=grouping||sharing&&shown||dealing;
  const given=dealing?Math.min(answer,step):answer;
  const remaining=dealing?a-given*b:0;
  const moved=shown?b:Math.max(0,(step??0)-1);
  const two=op==="tambah"&&!shown||op==="kurang"&&moved>0;
  const trays:Tray[]=[];
  if(dealing)trays.push({cx:240,cy:49,width:452,height:82,count:remaining});
  if(grouped){
    const columns=plates<=5?Math.max(1,plates):Math.ceil(plates/2);
    const rows=plates>5?2:1;
    const w=Math.min(330,458/columns);
    for(let i=0;i<plates;i++){
      const col=i%columns,line=Math.floor(i/columns);
      const length=Math.min(columns,plates-line*columns);
      trays.push({cx:240+(col-(length-1)/2)*w,cy:(rows===1?111:54+line*100)+(dealing?106:0),
        width:w-8,height:rows===1?129:84,count:sharing?given:b});
    }
  }else if(two){
    trays.push({cx:114,cy:110,width:196,height:132,count:op==="tambah"?a+moved:a-moved},
      {cx:366,cy:110,width:196,height:132,count:op==="tambah"?b-moved:moved,removed:op==="kurang"});
  }else trays.push({cx:240,cy:110,width:total>12?434:376,height:151,count:total});

  function position(i:number) {
    // Deal from the end of the source plate, so unserved apples stay put.
    const deal=a-1-i;
    const index=dealing?(i<remaining?0:1+i%b):
      grouped?(sharing?i%plates:Math.floor(i/b)):two&&i>=trays[0]!.count?1:0;
    const t=trays[index]!;
    const order=dealing?(index===0?i:Math.floor(deal/b)):
      grouped?(sharing?Math.floor(i/plates):i%b):i-(index?trays[0]!.count:0);
    const {width:w,height:h}=t;
    const count=dealing&&index===0?a:t.count;
    const supply=dealing&&index===0;
    const cols=supply?sourceColumns(count,b):
      count<=5&&w>=count*42?count:count<=10&&(w>=150&&h>=104||count>=8)?Math.ceil(count/2):
      Math.min(count,Math.ceil(Math.sqrt(count*w/h)));
    const rows=Math.ceil(count/cols);
    const row=Math.floor(order/cols);
    const rowWidth=Math.min(cols,count-row*cols);
    const gap=supply?Math.floor((cols-1)/b)*.42:0;
    const pad=w<93?12:20;
    const size=Math.min(76,(w-pad)/(cols+gap),(h-(grouping?18:13))/rows);
    const extra=supply?(Math.floor(order%cols/b)-Math.floor((rowWidth-1)/b)/2)*.42:0;
    const x=t.cx+(order%cols-(rowWidth-1)/2+extra)*size;
    const y=t.cy-(grouping?7:3)+(row-(rows-1)/2)*size;
    const active=!!step&&(grouping?index===step-1:dealing?!shown&&index>0&&order===given-1:
      op==="tambah"?moved>0&&i===a+moved-1:moved>0&&i===a-moved);
    return {index,x,y,size,active,removed:t.removed,gold:op==="tambah"&&i>=a};
  }
  return {trays,fruit:indices(total).map(position),two,dealing};
}

function Dish({tray,highlight}:{tray:Tray;highlight:boolean}){
  const {cx,cy,width,height,removed}=tray;
  const w=width/2,h=height/2;
  const edge=removed?"#9e5242":highlight?"#047463":"#4688b3";
  return <g transform={`translate(${cx} ${cy})`}>
    <rect x={-w+3} y={-h+7} width={width-6} height={height} rx={Math.min(w,h)*.55} fill="#945921" opacity=".18"/>
    <rect x={-w} y={-h+4} width={width} height={height} rx={Math.min(w,h)*.55} fill={removed?"#ffd7c7":highlight?"#73dbb8":"#90d4f8"} stroke={edge} stroke-width="2.8"/>
    <rect x={-w} y={-h} width={width} height={height} rx={Math.min(w,h)*.55} fill={removed?"#fff0e9":highlight?"#ecfff5":"#fff"} stroke={edge} stroke-width={highlight?4:2.7}/>
    <rect x={-w+7} y={-h+7} width={width-14} height={height-14} rx={Math.min(w,h)*.45} fill="none" stroke={removed?"#e8ad91":highlight?"#88d5b8":"#c4e5f7"} stroke-width="2"/>
  </g>;
}

export default function AppleModel({item,shown,step,quiz=false}:{
  item:Fact;shown:boolean;step?:number;quiz?:boolean
}){
  const {trays,fruit,two,dealing}=layout(item,shown,step);
  const {op,a}=item;
  const height=dealing?320:214;
  const description=step===undefined?narrative(item,shown&&!quiz):quiz?story(item):caption(item,step);
  const focus=(i:number)=>op==="bagi"?shown&&i===(dealing?1:0):
    op==="kali"?step!==undefined&&step>0&&i===step-1:!!step&&i===0;
  return <svg class="apple-model" viewBox={`0 0 480 ${height}`} role="img" aria-label={description}>
    <rect width="480" height={height} rx="24" fill="#d6f3ff"/>
    <path fill="#fff" d="M0 20h15q8-16 24-6 14-19 31 0 13-3 21 9H0ZM356 24q8-16 22-10 12-20 28-2 12-6 24 12Z"/>
    <path fill="#98db79" d="M0 49Q80 3 192 47q53-24 113-6 90-35 175-4v50H0Z"/>
    <path fill="#69ba79" d="M0 55Q82 29 160 56q102-40 185-6 68-23 135 12v21H0Z"/>
    <path fill="#ffdfac" stroke="#deb16b" stroke-width="2" d={`M0 69h480V${height-24}q0 24-24 24H24Q0 ${height} 0 ${height-24}Z`}/>
    <path d={`M1 137H479M84 70 46 ${height-3}M396 70L434 ${height-3}`} stroke="#db9d54" stroke-width="2" opacity=".44"/>
    <path d="M3 76H477" stroke="#fff0d6" stroke-width="4"/>
    {trays.map((tray,i)=><g key={"dish"+i} data-focus={focus(i)} data-count={tray.count}>
      <Dish tray={tray} highlight={focus(i)}/>
    </g>)}
    {dealing&&trays.slice(1).map((tray,i)=>{
      // When the source is empty, point to the one plate we want to count.
      if(shown?i>0:tray.cy!==trays[1]!.cy)return null;
      return <path key={"arrow"+i} class="share-arrow" transform={`translate(${tray.cx} 99)`}
        d="M0 0v15m-8-7 8 8 8-8" fill="none" stroke="#085c55" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>;
    })}
    {two&&<g transform="translate(240 110)">
      <circle r="21" fill={op==="tambah"?"#1166af":"#98392c"}/>
      <path d={op==="tambah"?"M-10 0h20M0-10v20":"M-11 0h21M2-8l8 8-8 8"} fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>
    </g>}
    {fruit.map(({x,y,size,gold,removed,index,active},i)=>{
      return <g class="table-apple" key={"apple"+i} data-plate={index} data-active={active} data-removed={!!removed} style={{
        transform:`translate(${x-size*.48}px,${y-size*.5}px) scale(${size/100})`,
        transitionDelay:dealing&&active?(index-1)*20+"ms":"0ms",
        opacity:op==="kali"&&step&&index>=step ? .46 : dealing&&shown&&index>1 ? .72 : 1
      }}>
        {active&&<circle cx="48" cy="52" r="48" fill="none" stroke={removed?"#a92b22":"#076859"} stroke-width="5"/>}
        <ellipse cx="48" cy="89" rx="35" ry="8" fill="#234a60" opacity=".15"/>
        <g opacity={removed ? .4 : 1}><Apple gold={gold}/></g>
        {removed&&<path d="M12 88 84 15" stroke="#982914" stroke-width="9" stroke-linecap="round"/>}
      </g>;
    })}
    {op==="kali"&&a===0&&<text x="240" y="130" text-anchor="middle" font-weight="850" fill="#674117" font-size="28">0 piring</text>}
  </svg>;
}
