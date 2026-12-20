import type {Question} from "../../../learning/curriculum/engine";

export function TracedShape({sides,traced}:{sides:number;traced:number}){
  const vertices=sides===5?[[110,17],[188,73],[157,150],[63,150],[32,73]]:sides===3?[[110,18],[190,150],[30,150]]:[[46,18],[174,18],[174,146],[46,146]];
  return <svg viewBox="0 0 220 170" role="img" aria-label={sides===5?"Segi lima":sides===3?"Segitiga":"Persegi"}>
      <polygon points={vertices.join(" ")} fill="#ffedb2" stroke="#916430" stroke-width="3"/>
      {vertices.map((pt,i)=>{
        const [x=0,y=0]=pt,[u=0,v=0]=vertices[(i+1)%sides]!;
        return <g key={i}>
          {i<traced&&<>
            <path class="trace-edge" pathLength={1} d={`M${x} ${y} L${u} ${v}`} stroke="#08799c" stroke-width="6" stroke-linecap="round"/>
            <circle cx={(x+u)/2} cy={(y+v)/2} r="14" fill="#133e64" stroke="white" stroke-width="2"/>
            <text x={(x+u)/2} y={(y+v)/2+5.5} fill="white" text-anchor="middle" font-size="17" font-weight="850">{i+1}</text>
          </>}
          <circle cx={x} cy={y} r={traced%sides===i?8:4} fill={traced%sides===i?"#0764ca":"#203f63"} stroke="white" stroke-width="2"/>
        </g>;
      })}
    </svg>;
}

export function Trace({sides,step:traced}:{sides:number;step:number}) {
  return <figure class="math-model explore-figure trace-model">
    <figcaption>Mulai dari titik biru. Ikuti setiap sisi.</figcaption>
    <TracedShape sides={sides} traced={traced}/>
  </figure>;
}

export function Measure({question:q,step}:{question:Question;step:number}) {
  const [a=0,b=0]=q.model.values;
  const area=q.lessonId==="luas",around=q.lessonId==="keliling",metres=q.lessonId==="satuan";
  const rows=around||area?b:1;
  const w=a*40,h=rows*40;
  const edges=[`M0 0H${w}`,`M${w} 0V${h}`,`M${w} ${h}H0`,`M0 ${h}V0`];
  const unit=metres?"m":"cm";
  const line=!area&&!around;
  return <figure class="math-model explore-figure">
    <figcaption>{around?"Keliling mengikuti tepi.":area?"Luas mengisi bagian dalam.":metres?"Ubah meter ke sentimeter.":"Ukur pita dari ujung ke ujung."}</figcaption>
    <div class="measure-art">
      <svg viewBox={`-24 -25 ${w+48} ${h+55}`} style={{maxWidth:(w+48)*1.4+"px"}} role="img" aria-label={line?`Pita ${a} petak. Setiap petak 1 ${unit}.`:`${rows} baris, masing-masing ${a} kotak. ${step} ${around?"sisi ditelusuri":"baris terisi"}.`}>
        {Array.from({length:a*rows},(_,i)=>{
          const row=Math.floor(i/a),col=i%a,filled=area?row<step:line&&col<step;
          return <g key={i} transform={`translate(${40*col} ${row*40})`}>
            <rect x="0" y="0" width="40" height="40" stroke={around?"#b6cddd":"#477091"} stroke-width="1.2" fill={filled?(row%2?"#fbc050":"#ffdc7b"):line?"#d7e8fa":"white"}/>
            {filled&&<text x="20" y="25" text-anchor="middle" font-weight="800" fill="#543307" font-size={metres?13:16}>{metres?"100":line?col+1:i+1}</text>}
            {metres&&<text x="20" y="-7" text-anchor="middle" fill="#24445e" font-size="14">1 m</text>}
          </g>;
        })}
        {line?Array.from({length:a+1},(_,i)=><g key={i}>
          <path d={`M${i*40} 40v7`} stroke="#27577d" stroke-width="2"/>
          <text x={i*40} y="62" text-anchor="middle" fill="#173859" font-weight="800" font-size="14">{metres?i*100:i}</text>
        </g>):<>
          <text text-anchor="middle" x={w/2} y="-8" fill="#173859" font-size="14">{a} cm</text>
          <text text-anchor="middle" transform={`translate(-9 ${h/2}) rotate(-90)`} fill="#173859" font-size="14">{rows} cm</text>
        </>}
        {around&&<><rect width={w} height={h} fill="none" stroke="#345571" stroke-width="3"/>
          {edges.slice(0,step).map((d,i)=><path class="trace-edge" pathLength={1} key={d} d={d} stroke={i%2?"#00659d":"#c85217"} stroke-width="7" stroke-linecap="round"/>)}
          <circle cx={step===1||step===2?w:0} cy={step===2||step===3?h:0} r="6" stroke="white" stroke-width="2" fill="#163b67"/></>}
      </svg>
    </div>
  </figure>;
}

export function Turn({quarters,step}:{quarters:number;step:number}) {
  return <figure class="math-model explore-figure">
    <figcaption>Putar jarum searah jam sebanyak {quarters}/4 putaran.</figcaption>
    <div class="turn-art">
      <svg viewBox="0 0 204 204" role="img" aria-label={`${step} dari ${quarters} langkah seperempat putaran`}>
        <circle r="92" cx="102" cy="102" fill="white" stroke="#325877" stroke-width="3"/>
        {Array.from({length:4},(_,i)=><g transform={`rotate(${90*i} 102 102)`} key={i}>
          <path d="M102 102V10A92 92 0 0 1 194 102Z" fill={i<step?"#ffcd5a":i<quarters?"#d7effb":"none"} stroke="#54778e" stroke-width="1.7"/>
          {i<step&&<text transform={`rotate(${-90*i} 140 64)`} x="140" y="69" font-size="16" font-weight="800" fill="#563514" text-anchor="middle">90°</text>}
        </g>)}
        <path d="M102 102V10" stroke="#094989" stroke-width="4" stroke-dasharray="6 4"/>
        <g class="moving-hand" transform={`rotate(${90*step} 102 102)`}>
          <path d="M102 102V29" stroke="#163b67" stroke-width="6"/>
          <path d="M92 35 102 15 112 35Z" fill="#163b67"/>
        </g>
        <circle cx="102" cy="102" r="8" fill="#163b67"/>
      </svg>
    </div>
  </figure>;
}
