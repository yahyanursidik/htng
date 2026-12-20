export default function Dots({n}:{n:number}){
  return <svg aria-hidden="true" class="choice-dots" viewBox="0 0 84 34">
    {Array.from({length:n},(_,i)=>{
      const cols=Math.min(n,5);
      const offset=Math.min(cols,n-Math.floor(i/5)*5);
      return <circle key={i} cx={42+(i%5-(offset-1)/2)*16}
        cy={n<=5?17:9+Math.floor(i/5)*16} r="6.5" fill="currentColor"/>;
    })}
    {!n&&<rect x="4" y="3" width="76" height="28" rx="12" stroke="currentColor" stroke-width="2" fill="none"/>}
  </svg>;
}
