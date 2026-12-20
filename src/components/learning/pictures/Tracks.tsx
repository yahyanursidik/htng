export function Track({start,position}:{start:number;position:number}) {
  return <div class="integer-track" role="img" aria-label={`Garis bilangan −5 sampai 5. Mulai ${start}, sekarang ${position}.`}>
    {Array.from({length:11},(_,i)=>i-5).map(value=>{
      const left=position<start&&value>=position&&value<start;
      const right=position>start&&value>start&&value<=position;
      return <div key={value} data-start={value===start} data-active={value===position} data-zero={value===0}>
        {(left||right)&&<i class={left?"go-left":"go-right"} aria-hidden="true">{left?"←":"→"}</i>}
        <span>{value}</span>
      </div>;
    })}
  </div>;
}

export function Walk({start,step}:{start:number;step:number}) {
  const position=start-step;
  return <figure class="math-model explore-figure">
    <figcaption>Mulai di {start}. Ikuti satu lompatan ke kiri.</figcaption>
    <Track start={start} position={position}/>
  </figure>;
}

export function CompareBars({values,step}:{values:number[];step:number}) {
  const [a=0,b=0]=values;
  return <figure class="math-model explore-figure">
    <figcaption>Bandingkan kedua batang dari ujung kiri.</figcaption>
    <div class="compare-bars">
      {values.map((n,i)=><div key={i}><span>{i?"Buku":"Pensil"} <b>{n}</b></span>
        <div style={{gridTemplateColumns:`repeat(${b},minmax(0,1fr))`}}>
          {Array.from({length:n},(_,j)=><i key={j} class={step&&j>=a?"overhang":""} data-counted={j>=a&&j<a+step-1||undefined}/>)}
        </div></div>)}
    </div>
  </figure>;
}
