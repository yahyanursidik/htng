export default function Cubes({length,width,height,layers}:{length:number;width:number;height:number;layers:number}) {
  const unit=18;
  // One isometric projection per cube. The rear cubes are painted first.
  const x=(width+1)*unit, y=(height+1)*unit;
  const side=(length+width)*unit;
  return <svg viewBox={`0 0 ${side+36} ${side/2+height*unit+36}`} role="img" aria-label={`${layers} lapisan. Tiap lapisan ${length} kali ${width} kubus.`}>
    {!layers&&<g stroke="#276489" stroke-width="1.4" stroke-dasharray="3 2" fill="#fff">
      {Array.from({length:length*width},(_,i)=>{
        const col=i%length,row=Math.floor(i/length);
        return <path key={i} transform={`translate(${x+(col-row)*unit} ${y+(row+col)*unit/2+unit})`} d="M0 0 18 9 0 18 -18 9Z"/>;
      })}
    </g>}
    {Array.from({length:layers},(_,z)=>
      <g key={z} class={z===layers-1?"top-layer":""}>
        {Array.from({length:length*width},(_,i)=>{
          const col=i%length,row=Math.floor(i/length);
          return <g key={i} class="cube" transform={`translate(${x+(col-row)*unit} ${y+(row+col)*unit/2-z*unit})`}>
            <path d="M0 0 18 9 0 18 -18 9Z" fill="var(--top)"/>
            <path d="M-18 9 0 18 0 36 -18 27Z" fill="var(--left)"/>
            <path d="M0 18 18 9 18 27 0 36Z" fill="var(--right)"/>
          </g>;
        })}
      </g>)}
  </svg>;
}
