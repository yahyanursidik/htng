import type {Panel,ThemeId} from "../../learning/visual-examples/engine";

function Vehicle({car}:{car:boolean}){
  return <g stroke="#183858" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    {car?<>
      {[11,40].map(y=><g key={y} transform={`translate(0 ${y})`}>
        <rect x="6" y="0" width="12" height="14" rx="4" fill="#213b57"/>
        <rect x="46" y="0" width="12" height="14" rx="4" fill="#213b57"/>
        <path d="M8 7h7m34 0h7" stroke="#8299b2"/>
      </g>)}
      <path d="M14 19Q14 3 24 3h16q10 0 10 16v31q0 11-9 11H23q-9 0-9-11Z" fill="#2c9cec"/>
      <path d="M28 4h8v55h-8z" fill="#d8f3ff" stroke="none"/>
      <path d="M20 27 18 18q14-6 28 0l-2 9q-12-3-24 0ZM20 41q12 3 24 0l2 8H18Z" fill="#1e4969"/>
      <path d="M22 20q9-3 16-2" fill="none" stroke="#bdefff"/>
      <path d="M19 10h6m14 0h6" stroke="#fff9bb" stroke-width="4"/>
      <path d="M19 55h6m14 0h6" stroke="#ff5358" stroke-width="4"/>
    </>:<>
      {[14,50].map(x=><g key={x}><circle cx={x} cy="44" r="11" fill="#203957"/><circle cx={x} cy="44" r="6" fill="#d7eefc"/></g>)}
      <path d="M14 44 27 35l7 9H14m36 0L39 14h-7" fill="none" stroke-width="3.4"/>
      <path d="M6 24q18 6 24 1 8-6 13 0l-6 17H25L19 32H9Z" fill="#ff6142"/>
      <path d="M27 26q11-12 16-2l-3 7H26Z" fill="#ffb335"/>
      <path d="M14 24h12m-2 10 8 2m11-12 6 1" fill="none" stroke-width="5"/>
      <circle cx="46" cy="21" r="5" fill="#ffdf5a"/>
      <path d="M3 20h6" stroke="#e23442" stroke-width="4"/>
    </>}
  </g>;
}

export function VisualObject({theme,icon}:{theme:ThemeId;icon?:Panel["icon"]}) {
  return <svg class="example-object" viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round"><ObjectArt theme={theme} icon={icon}/></svg>;
}

export function ObjectArt({theme,icon}:{theme:ThemeId;icon?:Panel["icon"]}) {
  return <>
    {icon==="wheel"?<g stroke="#163658" stroke-width="3"><circle cx="32" cy="32" r="24" fill="#304967"/><circle cx="32" cy="32" r="15" fill="#e6f6ff"/><path d="M32 18v28M18 32h28"/><circle cx="32" cy="32" r="5" fill="#a0d4eb"/></g>:
     icon==="basket"?<g stroke="#814827" stroke-width="3.5"><path d="M15 31C15 1 49 1 49 31" fill="none"/><path d="M6 26h52l-7 30H13Z" fill="#ffbf43"/><path d="M22 36l2 12m8-12v12m10-12-2 12" stroke="#a3541c"/><rect x="5" y="23" width="54" height="8" rx="3" fill="#ffe497"/></g>:
     theme==="mobil"||theme==="motor"?<Vehicle car={theme==="mobil"}/>:
     theme==="mangga"?<>
       <path d="M38 13C19 11 21 35 7 42 2 45 9 56 22 59c22 5 38-13 33-31Q52 16 38 13Z" fill="#ffab23" stroke="#a3580a" stroke-width="2.5"/>
       <path d="M36 15C21 16 24 34 10 44c6 14 35 5 38-13 1-7-5-16-12-16" fill="#ffdc43"/>
       <path d="M34 21q-4 2-6 8" stroke="#fff8c1" stroke-width="5"/>
       <path d="M40 17q1-9 8-13" fill="none" stroke="#694724" stroke-width="4"/>
       <path d="M42 14Q34-2 13 8q10 10 29 6" fill="#8ddc3f" stroke="#216635" stroke-width="2.5"/>
     </>:theme==="stroberi"?<>
       <path d="M9 25c3-17 43-18 46 0 3 15-16 35-23 35S6 40 9 25Z" fill="#df2447" stroke="#a21b39" stroke-width="2.4"/>
       <path d="M10 25q9-20 35-9c14 12-8 38-20 37Q7 36 10 25" fill="#ff535c"/>
       <path d="M14 11q7-1 12 2l6-10 6 10q5-3 12-2l-9 8 3 6-12-6-12 6 3-6Z" fill="#90d842" stroke="#216732" stroke-width="2"/>
       <path d="M18 29v2m9-2v2m10-2v2m9-2v2m-23 7v2m9-2v2m9-2v2m-13 6v2m8-2v2" stroke="#ffeab5" stroke-width="3.3"/>
     </>:<>
       <path d="M35 14Q37 3 44 5" stroke="#1f673a" stroke-width="4" fill="none"/>
       <ellipse cx="32" cy="35" rx="28" ry="23" fill="#a6df51"/>
       <g stroke="#238244" fill="none" stroke-width="5"><path d="M23 15q-23 20 0 40m9-41q-6 21 0 42m9-41q23 20 0 40"/></g>
       <ellipse cx="32" cy="35" rx="28" ry="23" fill="none" stroke="#175c39" stroke-width="2.5"/>
       <path d="M13 28q2-5 9-8" stroke="white" stroke-width="4" fill="none"/>
     </>}
  </>;
}
