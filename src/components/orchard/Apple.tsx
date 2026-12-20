export default function Apple({gold=false}:{gold?:boolean}) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 96 100" width="96" height="100" class="orchard-apple"><AppleArt gold={gold}/></svg>;
}

export function AppleArt({gold=false}:{gold?:boolean}) {
  return <>
    <path d="M48 31C28 17 8 25 7 48c-1 20 12 46 28 46 5 0 8-3 13-3s8 3 13 3c16 0 29-26 28-46C88 25 68 17 48 31Z" fill={gold?"#ffac18":"#df2b41"} stroke={gold?"#984508":"#a81834"} stroke-width="3.2"/>
    <path d="M48 32C30 22 11 26 10 47 9 65 20 82 35 84c21 3 42-12 44-36 2-24-15-26-31-16" fill={gold?"#ffdb47":"#ff5258"}/>
    <path d="M48 34Q46 19 38 12" stroke="#663315" fill="none" stroke-linecap="round" stroke-width="6"/>
    <path d="M48 23Q50 3 78 6 73 25 48 23Z" fill="#8ee241" stroke="#126438" stroke-width="3"/>
    <path d="M22 48q0-8 9-11" stroke="#fff7dc" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="22" cy="59" r="3" fill="#fff7dc"/>
  </>;
}
