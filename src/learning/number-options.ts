// Work in whole steps, including tenths. Vary the position of the answer
// independently from the order of the reasons, without changing it on retry.
export function numberOptions(expected:number,id:string,seed:number){
  const unit=id==="desimal"?.1:id==="diskon"?2500:id==="satuan"?100:id==="sudut"?90:id==="persen"?25:1;
  const center=Math.round(expected/unit);
  const positive=!["lintasi-nol","bilangan-negatif"].includes(id);
  // One option above ten would hide the two rows of dots on every button.
  const counted=expected<=10&&["menghitung","menjumlah","mengurangi","membandingkan"].includes(id);
  const ceiling=id==="desimal"||counted?10:id==="persen"||id==="sudut"||id==="pecahan"||id==="bagian"?4:Infinity;
  const start=Math.min(ceiling-2,Math.max(positive?0:-Infinity,center-((seed+id.length)%3)));
  const candidates=[start,start+1,start+2];
  let pick=(seed+1)>>>0;
  for(const char of id)pick=Math.imul(pick^char.charCodeAt(0),16777619)>>>0;
  for(let i=2;i>0;i--){
    const j=pick%(i+1);
    [candidates[i],candidates[j]]=[candidates[j]!,candidates[i]!];
    pick=pick>>>5;
  }
  return candidates.map(n=>Math.round(n*unit*10)/10);
}
