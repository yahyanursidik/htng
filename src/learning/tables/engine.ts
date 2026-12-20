export const operations = {
  tambah: {name:"Penjumlahan",label:"Tambah",symbol:"+",path:"/tabel",game:"gabungkan",lesson:"menjumlah",inverse:"kurang",verb:"Gabungkan"},
  kurang: {name:"Pengurangan",label:"Kurang",symbol:"−",path:"/tabel/pengurangan",game:"ambil",lesson:"mengurangi",inverse:"tambah",verb:"Ambil"},
  kali: {name:"Perkalian",label:"Kali",symbol:"×",path:"/tabel/perkalian",game:"kelompok",lesson:"perkalian",inverse:"bagi",verb:"Hitung per piring"},
  bagi: {name:"Pembagian",label:"Bagi",symbol:"÷",path:"/tabel/pembagian",game:"bagi",lesson:"pembagian",inverse:"kali",verb:"Bagi rata"},
} as const;
export type Operation = keyof typeof operations;
export const keys=Object.keys(operations) as Operation[];
export type Limit=5|10;
export const tableForLesson=(lesson:string)=>Object.values(operations).find(op=>op.lesson===lesson);
export const rowNumbers=(limit:Limit)=>Array.from({length:limit+1},(_,i)=>i);
export const families=(op:Operation,limit:Limit)=>rowNumbers(limit).slice(op==="bagi"?1:0);

// Each inverse family is built from the same two numbers as its forward family.
// This guarantees a nonnegative difference and an exact, nonzero divisor.
export function fact(op:Operation,b:number,row:number) {
  if(!families(op,10).includes(b)||!rowNumbers(10).includes(row))throw new RangeError("Pilih angka dari tabel.");
  const a=op==="kurang"?row+b:op==="bagi"?row*b:row;
  const answer=op==="tambah"?row+b:op==="kali"?row*b:row;
  const expression=a+" "+operations[op].symbol+" "+b;
  return {op,b,row,a,answer,expression,equation:expression+" = "+answer};
}
export type Fact=ReturnType<typeof fact>;
export function inverse(item:Fact) {
  return item.op==="kali"&&item.b===0?null:fact(operations[item.op].inverse,item.b,item.row);
}
export function address(item:Fact,limit:Limit) {
  return operations[item.op].path+"?angka="+item.b+"&baris="+item.row+"&hingga="+limit;
}
export function selection(op:Operation,query:string) {
  const params=new URLSearchParams(query);
  function read(name:string,initial:number) {
    const text=params.get(name);
    return text&&/^(?:[0-9]|10)$/.test(text)?Number(text):initial;
  }
  const chosen=read("angka",op==="kali"||op==="bagi"?3:2);
  const b=op==="bagi"&&chosen===0?3:chosen;
  const row=read("baris",op==="kali"||op==="bagi"?4:3);
  const limit:Limit=params.get("hingga")==="10"||Math.max(b,row)>5?10:5;
  return {b,row,limit};
}
export function narrative(item:Fact,shown:boolean) {
  const {op,a,b,answer}=item;
  if(op==="tambah")return shown?"Sekarang ada "+answer+" apel.":`Ada ${a} apel merah. Datang ${b} apel kuning.`;
  if(op==="kurang")return shown?`Diambil ${b} apel. Tersisa ${answer} apel.`:`Ada ${a} apel. Ambil ${b} apel.`;
  if(op==="kali"){
    if(!shown)return `Ada ${a} piring. Tiap piring berisi ${b} apel.`;
    if(a===0)return "Tidak ada piring. Jumlahnya nol.";
    if(b===0)return "Semua piring kosong. Ada nol apel.";
    const totals=Array.from({length:a},(_,i)=>(i+1)*b);
    return (a>1?totals.join(", ")+". ":"")+`Semuanya ${answer} apel.`;
  }
  return shown?`Tiap piring mendapat ${answer} apel.`:`Bagi ${a} apel sama rata ke ${b} piring.`;
}
export function action(item:Fact){
  return item.op==="kurang"?"Ambil "+item.b+" apel":operations[item.op].verb;
}
function shuffle(values:number[]){
  const pool=values.slice();
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [pool[i],pool[j]]=[pool[j]!,pool[i]!];
  }
  return pool;
}
export function practice(op:Operation,b:number,limit:Limit){
  // Keep a round within the selected family, even when the pattern is always zero.
  // Begin with a small nonempty example before mixing in zero and larger rows.
  const first=shuffle([1,2])[0]!;
  const rows=[first,...shuffle(rowNumbers(limit).filter(n=>n!==first)).slice(0,4)];
  return rows.map(row=>{
    const item=fact(op,b,row);
    const stride=op==="kali"?Math.max(1,item.b):1;
    const candidates=[...new Set([-stride,stride,1,-1,2,-2].map(d=>d+item.answer).filter(n=>n>=0&&n<=100))];
    return {item,choices:shuffle([item.answer,...candidates.slice(0,2)])};
  });
}
