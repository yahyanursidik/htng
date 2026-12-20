// Tree, ground and basket share one coordinate system with the fruit buttons.
export function Tree() {
  return <svg viewBox="0 0 540 360" class="orchard-tree" aria-hidden="true" width="540" height="360">
    <g fill="#fff" opacity=".88">
      <path d="M20 91c-12 0-14-20 3-22 2-18 25-22 34-8 10-33 56-26 57 5 25-8 34 25 12 25Z"/>
      <path d="M433 51c-8-1-7-16 5-16 1-11 15-17 25-8 8-25 43-17 42 6 20-4 23 18 6 18Z"/>
    </g>
    <path d="M-208 360Q80 191 202 242T400 230Q481 191 850 258V370H-208Z" fill="#95daca"/>
    <path d="M-690 350Q-501 297-290 310T-24 265Q100 227 209 272T451 252Q536 218 850 290V380H-690Z" fill="#ace888"/>
    <g stroke="#fff8d4" stroke-width="11" stroke-linecap="round">
      <path d="M0 240q63-7 179 20M439 259l144-24"/>
      {[0,38,76,114,152,465,502,539].map(x=><path key={x} d={`M${x} ${x>420?227-(x-465)/6:214+x/10}v56`} />)}
    </g>
    <path d="M-622 373C-410 367-240 363-62 299Q69 240 234 279T564 270L850 303V385H-622Z" fill="#80d663"/>
    <ellipse cx="338" cy="316" rx="131" ry="17" fill="#58b354"/>
    <g fill="#309d56"><path d="M231 290q-14-45 14-51 32-54 75-3 41-18 63 27 21-59 70-31 30-46 71-15 33-29 66 5 38-5 44 34 32-4 37 26Q446 300 231 290Z"/>
      <path d="M275 332q-12-10-12-19 9 3 14 11 1-11 9-15 2 10-5 23m208-27q-10-11-10-18 11 3 13 10 3-10 13-12-3 11-10 18"/></g>
    <path d="M338 173q4 40 0 58l-82-67-16 10q34 47 87 82c-2 30-13 44-37 59q-7 8 26 3l25-6q16 17 36 3 31 11 48 5-39-15-41-77 39-15 83-72l-21-8q-34 39-65 47l4-73Z" fill="#99542d" stroke="#753c22" stroke-width="4" stroke-linejoin="round"/>
    <path d="M356 203q1 60-15 95l-24 15q20-19 22-54l-80-74 84 58-1-43z" fill="#ce8341"/>
    <path d="M365 253q-5 34 4 45m10-25q1 14 9 28" stroke="#72351e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M193 211c-63 0-77-79-36-102-3-43 34-72 74-59 21-48 84-61 119-27 37-26 92-11 105 28 44-3 64 29 59 65 39 33 12 96-30 94-23 31-75 31-98 5-26 26-76 30-105-1-24 24-63 21-88-3Z" fill="#178555" stroke="#136d49" stroke-width="4"/>
    <path d="M162 180q-31-39 6-66-9-59 63-59 50-73 113-25 66-34 104 31 55-3 55 58 28 29-2 57-18 17-47 6-14 39-77 14-35 35-78 3-24 17-54 3-15-10-22-22-29 20-61 0Z" fill="#36b955"/>
    <path d="M149 143q-1-21 17-34c-5-39 31-67 67-52 17-44 74-62 116-26 41-26 91-4 101 27q62 0 58 60-27-24-54-6-17-35-59-20-5 18-31 24-10 42-62 21-24 20-42 0-4-23-34-28-14 16-41 10Z" fill="#74d648"/>
    <path d="M181 91q9-34 57-28 17-53 74-45-35 11-45 46-23-1-30 25-21-13-56 2Zm180-56q47-22 75 21-53-20-75-21Z" fill="#a8e952"/>
    {[[180,138,24],[264,97,-40],[265,176,35],[366,158,10],[404,61,40],[474,91,-23],[368,47,-35],[466,201,7],[331,186,-16],[282,57,22],[194,84,-12],[214,207,-35],[500,155,-50],[293,124,-45]].map(([x,y,a],i)=>
      <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M0 0Q-18-2-19-16-3-16 0 0" fill={i%3?"#1d9851":"#90df45"}/>
        <path d="M2 1Q3-21 17-21 21-5 2 1" fill={i%2?"#a6e852":"#229a4b"}/>
      </g>)}
    <g stroke="#42a348" stroke-width="4" stroke-linecap="round"><path d="m43 295-5-7m11 6 5-9m355 60 5-7m-11 7-4-5M467 330l4-5m-11 4-4-7"/></g>
  </svg>;
}

export function Basket() {
  return <svg class="orchard-basket" viewBox="0 0 220 94" width="220" height="94" aria-hidden="true">
    <path d="M11 10h198l-14 65q-1 10-14 11-74 7-142 0-13-1-14-11Z" fill="#cf722d" stroke="#874723" stroke-width="4"/>
    <path d="M17 20h184l-10 51q-80 10-162 0Z" fill="#ffb74f"/>
    <g fill="none" stroke="#c77129" stroke-width="4"><path d="M24 38q85 9 173 0M26 59q87 10 168 0M50 18l7 64m25-65 2 68m53-69-2 70m34-70-7 66"/></g>
    <rect x="3" y="4" width="214" height="19" rx="8" stroke="#894117" stroke-width="4" fill="#ffb450"/>
    <path d="M14 10h193" stroke="#ffda87" stroke-width="5" stroke-linecap="round"/>
  </svg>;
}

export function Hand() {
  return <svg class="pick-hand" width="66" height="72" viewBox="0 0 66 72" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <path d="M14 10 8 4m2 16-8-1m22-9 1-8" stroke="white" stroke-width="4"/>
    <path d="m25 40-11-18c-4-8 6-12 10-6l9 14q0-6 8-4 4-6 10-2 6-2 9 5 7 13-4 27L37 68Q14 62 9 43q-1-9 8-6Z" fill="white" stroke="#163952" stroke-width="3.4"/>
    <path d="M21 53q11 7 17 6l21-13-5 9-17 10Z" fill="#bdd5ed"/>
    <path d="m33 30 3 6m5-10 3 6m7-8 2 5" stroke="#163952" stroke-width="3"/>
  </svg>;
}
