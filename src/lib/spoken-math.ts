// Only supply lesson text, never a learner's answers or account details.
export function spokenMath(text: string): string {
  return text
    .replace(/(\d+)\.00\b/g, "$1")
    .replace(/(\d)\.(?=\d{3}(?:\D|$))/g, "$1")
    .replace(/(\d)[,.](\d+)/g, (_, whole, part) => whole + " koma " + [...part].join(" "))
    .replace(/(\d+)\s*\/\s*(\d+)/g, "$1 per $2")
    .replace(/…\s*\/\s*(\d+)/g, "berapa per $1")
    .replace(/cm²/g, "sentimeter persegi").replace(/cm³/g, "sentimeter kubik")
    .replace(/\bcm\b/g, "sentimeter").replace(/\bm\b/g, "meter").replace(/Rp\s*(\d+)/g, "$1 rupiah")
    .replace(/(\d)\s*[−-]\s*(?=…)/g,"$1 dikurangi ")
    .replace(/(\d)\s*[−-]\s*(?=\d)/g, "$1 dikurangi ").replace(/[−-](?=\d)/g, " negatif ")
    .replaceAll("×", " kali ").replaceAll("÷", " dibagi ").replaceAll("+", " ditambah ")
    .replaceAll("=", " sama dengan ").replaceAll("…", " berapa ").replaceAll("%", " persen ")
    .replace(/°/g, " derajat ").replace(/\s+([.,!?])/g,"$1")
    .replace(/\s+/g, " ").trim();
}


const digits=["nol","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan"];
const scales=[[1_000_000_000_000,"triliun"],[1_000_000_000,"miliar"],[1_000_000,"juta"],[1000,"ribu"],[100,"ratus"],[10,"puluh"]] as const;

function cardinal(n:number):string {
  if(n<10)return digits[n]!;
  if(n===10)return "sepuluh";
  if(n===11)return "sebelas";
  if(n<20)return digits[n-10]+" belas";
  for(const [factor,unit] of scales){
    if(n<factor)continue;
    const head=Math.floor(n/factor);
    const prefix=head===1&&factor<=1000?"se"+unit:cardinal(head)+" "+unit;
    return prefix+(n%factor?" "+cardinal(n%factor):"");
  }
  throw new Error("Bilangan tidak valid");
}

// The Indonesian Pocket TTS tokenizer has no digit tokens.
export function narrationText(text:string):string {
  const normalized=spokenMath(text
    .replace(/(Rp\s*[\d.]+),00\b/gi,"$1")
    .replace(/\b(pukul|jam)\s+(\d{1,2})[.:]([0-5]\d)\b/gi,
      (_,label,hour,minute)=>label+" "+hour+(minute==="00"?"":" lewat "+minute+" menit"))
    .replace(/\b(\d{1,2}):00\b/g,"pukul $1")
    .replace(/(\d)\s*:\s*(?=\d)/g,"$1 banding ")
    .replace(/(\d)\s*[–—]\s*(?=\d)/g,"$1 sampai ")
    .replace(/\b(\d+)\.00\b(?=\s*(?:pagi|siang|sore|malam))/g,"$1")
    .replace(/\b(\d+)\s*cm\b/g,"$1 cm")
    .replace(/\b(\d+)\s*m\b/g,"$1 m")
    .replace(/(\d)\s*(?:x|\*)\s*(?=\d)/gi,"$1 kali ")
    .replace(/\bCPA\b/g,"ce pe a")
    .replace(/\bcaramu\b/gi,"cara kamu")
    .replace(/\btombol centang\b/gi,"tombol dengan tanda cek")
    .replace(/\bcentang\b/gi,"tanda cek")
    .replaceAll("<"," lebih kecil dari ").replaceAll(">"," lebih besar dari "))
    .replace(/\d+/g,raw=>raw.length>15?[...raw].map(c=>digits[Number(c)]).join(" "):cardinal(Number(raw)))
    .replace(/[!;]+/g,".").replace(/[:→⇒]/g,",")
    .replace(/[^A-Za-zÀ-ÿ,.?\s]/gu," ").replace(/\s+([.,?])/g,"$1")
    .replace(/\.{2,}/g,".").replace(/\s+/g," ").trim();
  if(!/[a-z]/i.test(normalized))return "";
  return /[.?]$/.test(normalized)?normalized:normalized+".";
}
