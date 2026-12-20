import Apple from "../orchard/Apple";

// Each preview shows the actual operation in miniature. Titles supply the accessible names.
const blue="#69c6ff",navy="#17476e",leaf="#a6e663",gold="#ffcb48",coral="#ff6962";
const repeat=(count:number)=>Array.from({length:count},(_,i)=>i);

function Grid({cols,rows,active,edge=false}:{cols:number;rows:number;active:number;edge?:boolean}){
  const size=Math.min(80/cols,56/rows);
  return <g transform={`translate(${48-cols*size/2} ${40-rows*size/2})`}>
    {repeat(cols*rows).map(i=><rect key={i} x={i%cols*size} y={Math.floor(i/cols)*size} width={size} height={size} stroke-width="1.7" fill={i<active?gold:"white"}/>)}
    {edge&&<rect width={cols*size} height={rows*size} stroke="#c22f35" stroke-width="6" fill="none"/>}
  </g>;
}
function Draw({id}:{id:string}){
  switch(id){
    case "menghitung":case "menjumlah":case "mengurangi":case "membandingkan":
      return <>{repeat(3).map(i=><g key={i} transform={`translate(${2+i*30} ${id==="menghitung"?10:21}) scale(.335)`}><Apple gold={i===2&&id!=="menghitung"}/></g>)}
        {id==="menghitung"?<text x="18 48 78" y="66">123</text>:id==="mengurangi"?<path d="m64 54 26-29" stroke="#85233b" stroke-width="5"/>:
          id==="membandingkan"?<g transform="translate(6 50) scale(.32)"><Apple/><g transform="translate(96)"><Apple/></g></g>:
          <path d="M9 57v5h46v-5m12 0v5h21v-5M60 4v14m-7-7h14"/>}</>;
    case "waktu":return <>
      <circle cx="48" cy="40" r="34" fill={blue}/><circle cx="48" cy="40" r="28" fill="white"/>
      {repeat(12).map(i=><path key={i} transform={`rotate(${i*30} 48 40)`} d="M48 16v3"/>)}
      <path d="M48 40V22" stroke-width="4"/><path d="M48 40l14 7" stroke="#d73425" stroke-width="5"/>
      <circle cx="48" cy="40" r="3" fill={gold}/>
    </>;
    case "bangun":return <><rect x="39" y="10" width="46" height="46" rx="2" fill={blue}/><path d="M7 67 35 20l27 47Z" fill={gold}/></>;
    case "sudut":return <><path d="M16 64h46a46 46 0 0 0-46-46Z" fill={gold}/><path d="M16 7v57h73m-73-17h17v17" stroke-width="4"/><circle cx="16" cy="64" r="6" fill={coral}/></>;
    case "panjang":case "satuan":return <g transform="rotate(-23 48 40)">
      <rect x="6" y="27" width="84" height="29" rx="4" fill={gold}/>
      {repeat(11).map(i=><path key={i} d={`M${13+i*7} 28v${i%2?7:13}`}/>)}
      {id==="satuan"&&<path d="M6 19h84M6 15v8m84-8v8"/>}
    </g>;
    case "nilai-tempat":case "B1":case "tambah-puluhan":case "kurang-puluhan":return <>
      {repeat(3).map(i=><g key={i} transform={`translate(${14+i*16} 8)`}><rect width="12" height="64" rx="2" fill={blue}/>{repeat(9).map(j=><path key={j} stroke-width="1.3" d={`M1 ${(j+1)*6.4}h10`}/>)}</g>)}
      {repeat(2).map(i=><rect key={i} x="68" y={42+i*17} width="13" height="13" rx="2" fill={gold}/>)}
      {id.includes("-puluhan")&&<text x="74" y="33">{id==="tambah-puluhan"?"+":"−"}</text>}
    </>;
    case "keliling":case "luas":return <Grid cols={4} rows={3} active={id==="luas"?8:0} edge={id==="keliling"}/>;
    case "persen":return <Grid cols={8} rows={8} active={16}/>;
    case "volume":return <g transform="translate(48 6)">
      <path d="m0 0 33 17-33 17-33-17Z" fill={gold}/><path d="M0 34v34l-33-17V17Z" fill={blue}/><path d="m0 34 33-17v34L0 68Z" fill="#299bdd"/>
      <path d="m-16.5 8.5 33 17v34m0-51-33 17v34M-33 34 0 51l33-17" stroke-width="2"/>
    </g>;
    case "pecahan":case "tambah-pecahan":return <>
      <circle cx="45" cy="42" r="30" fill={gold}/><path d="M45 12v30h30A30 30 0 0 0 45 12" fill="white"/>
      <path d="M52 5v30h30A30 30 0 0 0 52 5Z" fill={id==="pecahan"?blue:coral}/><path d="M15 42h30v30"/>
    </>;
    case "pecahan-senilai":case "desimal":return <>
      {[2,4].map((n,j)=><g key={j} transform={`translate(8 ${15+j*29})`}>
        {repeat(id==="desimal"?5:n).map(i=><rect key={i} x={i*(id==="desimal"?16:80/n)} width={id==="desimal"?16:80/n} height="20" fill={(id==="desimal"?!j:i<n/2)?j?gold:blue:"white"}/>)}
      </g>)}
    </>;
    case "perkalian":case "pembagian":case "faktor":case "urutan-operasi":return <>
      {repeat(3).map(i=><g key={i} transform={`translate(5 ${i*23+7})`}>
        <rect x="4" width="78" height="20" rx="10" fill="white"/>
        {repeat(4).map(j=><circle key={j} cx={16+j*18} cy="10" r="6" fill={id==="urutan-operasi"&&j>=2?gold:blue} stroke-width="1.7"/>)}
      </g>)}
      {(id==="pembagian"||id==="faktor")&&<path d="M68 10v53m-6-6 6 6 6-6" stroke="#ab282a" stroke-width="4"/>}
    </>;
    case "diagram":case "rata-rata":return <>
      {[32,48,64].map((n,i)=><rect key={i} x={13+i*25} y={72-n} width="19" height={n} rx="3" fill={[blue,gold,leaf][i]}/>)}
      <path d="M7 72h82"/>{id==="rata-rata"&&<path d="M4 24h88" stroke="#b32134" stroke-dasharray="5 6" stroke-width="4"/>}
    </>;
    case "perbandingan":return <>
      <path d="M8 21h36l-5 48H13Z" fill="#fff"/><path d="M10 37h32l-3 32H13Z" fill={coral}/>
      {[57,77].map(x=><g transform={`translate(${x} 0)`} key={x}><path d="M0 25v39" stroke-width="7"/><ellipse cy="21" rx="8" ry="12" fill={gold}/></g>)}
    </>;
    case "diskon":return <g transform="rotate(-20 48 40)"><path d="M9 30 26 13h58v54H26L9 50Z" fill={gold}/><circle cx="22" cy="40" r="4" fill="white"/><text x="55" y="51" style={{fontSize:34}}>%</text></g>;
    case "A9":case "bilangan-negatif":return <>
      <path d="M7 45h82m-70-5v10m29-10v10m29-10v10"/>
      <path d="M19 33a29 25 0 0 1 58 0m-9-6 9 6 5-9" stroke="#208452" stroke-width="4"/>
      {id==="A9"?<text x="19 48 77" y="73">234</text>:<><text x="17" y="73">−1</text><text x="48 77" y="73">01</text></>}
    </>;
    case "A6":case "book":return <g transform="translate(4 23)">
      {repeat(10).map(i=><g key={i} transform={`translate(${i%5*17.6} ${Math.floor(i/5)*18})`}><rect width="17.6" height="18" fill="white" stroke-width="2"/>{i<7&&<circle cx="9" cy="9" r="5.7" stroke-width="1.5" fill={i<5?blue:gold}/>}</g>)}
    </g>;
    case "A10":case "A13":case "median":return <>
      {repeat(3).map(i=><g key={i} transform={`translate(${4+i*30} ${i===1?12:22})`}><rect width="28" height="40" rx="5" fill={i===1?gold:"white"}/><text x="14" y="28">{(id==="median"?"357":"2+3")[i]}</text></g>)}
    </>;
    case "play":return <><path d="M9 36h33v32H9Z" fill={blue}/><path d="M28 32 47 4l20 28Z" fill={coral}/><circle cx="66" cy="53" r="18" fill={gold}/></>;
    case "picture":return <g transform="rotate(-7 48 40)">
      <rect x="12" y="8" width="72" height="64" rx="6" fill="white"/><rect x="18" y="14" width="60" height="49" rx="2" fill="#b1e5ff"/>
      <circle cx="64" cy="27" r="7" fill={gold}/><path d="M18 50 35 31l15 18 11-10 17 13v11H18Z" fill={leaf}/>
    </g>;
    case "table":return <g transform="rotate(-6 48 40)">
      <rect x="10" y="7" width="76" height="66" rx="8" fill="#fff"/>
      <path d="M10 26V15q0-8 8-8h60q8 0 8 8v11H30v47H18q-8 0-8-8V26Z" fill={blue}/>
      <path d="M10 26h76M10 49h76M30 7v66M58 7v66" stroke-width="2.5"/>
      <rect x="59" y="27" width="26" height="21" stroke="none" fill={gold}/>
      <path d="M15 17h10m-5-5v10"/><text x="44" y="44">3</text><text x="72" y="44">4</text>
      <text x="44" y="66">4</text><text x="72" y="66">5</text>
    </g>;
    case "calculator":return <g transform="rotate(9 48 40)"><rect x="21" y="5" width="54" height="70" rx="8" fill={blue}/><rect x="28" y="12" width="40" height="16" rx="3" fill="white"/>{repeat(9).map(i=><rect key={i} x={29+i%3*14} y={34+Math.floor(i/3)*12} width="10" height="9" rx="2" fill={i%3===2?gold:"white"} stroke-width="1.8"/>)}</g>;
    case "lock":return <><rect x="29" y="9" width="38" height="52" rx="19" stroke-width="7"/><rect x="20" y="30" width="56" height="40" rx="7" fill={gold}/><circle cx="48" cy="47" r="5" fill={navy}/><path d="M48 50v8" stroke-width="5"/></>;
    default:return <><path d="M5 17q24-9 43 3 19-12 43-3v51q-21-9-43 3-22-12-43-3Z" fill={blue}/><path d="M10 11q22-9 38 3 16-12 38-3v51q-20-9-38 3-18-12-38-3Z" fill="white"/><path d="M48 14v51m-29-38h18m-18 9h11m26-9h21m-21 9h15" stroke-width="2.5"/><path d="m58 48 5 4 10-10" stroke-width="4" stroke="#29804c"/></>;
  }
}
export default function LessonArt({topic}:{topic:string}) {
  return <svg class="lesson-art" width="96" height="80" viewBox="0 0 96 80" aria-hidden="true" focusable="false"
    fill="none" stroke={navy} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" text-anchor="middle">
    <Draw id={topic}/>
  </svg>;
}
