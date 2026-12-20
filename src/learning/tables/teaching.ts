import {action,narrative,type Fact} from "./engine";

// Each beat corresponds to one visible change, including the initial count
// before adding or taking away. A turn of division deals one to every plate.
export function counts({op,a,b,answer}:Fact){
  if(op==="kali")return !a||!b?[0]:Array.from({length:a},(_,i)=>(i+1)*b);
  if(op==="bagi")return !answer?[0]:Array.from({length:answer},(_,i)=>i+1);
  return Array.from({length:b+1},(_,i)=>op==="tambah"?a+i:a-i);
}

export function story(item:Fact){
  const {op,a,b}=item;
  if(op==="tambah")return b===0?`Ada ${a} apel. Tidak ada yang datang.`:
    a===0?`Piring kiri kosong. Masukkan ${b} apel kuning.`:`Ada ${a} apel merah. Tambah ${b} apel kuning.`;
  if(op==="kurang")return b===0?`Ada ${a} apel. Tidak ada yang diambil.`:`Ada ${a} apel. Ambil ${b} apel.`;
  if(op==="kali")return !a?"Tidak ada piring.":!b?`Ada ${a} piring kosong.`:`${a} piring. Tiap piring berisi ${b} apel.`;
  return !a?`Ada ${b} piring. Tidak ada apel untuk dibagi.`:`Bagikan ${a} apel ke ${b} piring sama rata.`;
}

export function ask({op}:Fact){
  return op==="kurang"?"Berapa sisanya?":op==="bagi"?"Berapa apel di satu piring?":"Berapa apel semuanya?";
}
export function invitation(item:Fact){
  return story(item)+" "+ask(item)+" Ketuk gambarnya untuk menghitung.";
}

export function caption(item:Fact,step:number){
  const {op,a,b}=item;
  const trail=counts(item);
  if(!step)return story(item);
  if(op==="kali"&&step>1){
    const sum=step<=5?Array(step).fill(b).join(" + "):`${trail[step-2]} + ${b}`;
    return `${sum} = ${trail[step-1]}`;
  }
  if(step>=trail.length)return op==="kali"&&a&&b?`Semuanya ${item.answer} apel.`:narrative(item,true);
  if(op==="kali")return `Piring pertama berisi ${b} apel.`;
  if(op==="bagi")return `Tiap piring berisi ${step} apel.`;
  if(step===1)return `Mulai dari ${a} apel.`;
  return op==="tambah"?`Masukkan ${b-step+1} apel lagi.`:`Ambil ${b-step+1} apel lagi.`;
}

export function meaning(item:Fact){
  const {op,a,b,answer}=item;
  switch(op){
    case "tambah":return a===0?`Mulai dari nol. Sekarang ada ${answer} apel.`:!b?"Tidak ada yang datang. Jumlahnya tetap.":`Apel merah dan kuning disatukan. Ada ${answer} apel.`;
    case "kurang":return !b?"Tidak ada yang diambil. Jumlahnya tetap.":!answer?"Semua apel diambil. Sisanya nol.":`Yang dicoret sudah diambil. Tersisa ${answer} apel.`;
    case "kali":return !a||!b?narrative(item,true):`Tiap piring menambah ${b} apel. Semuanya ${answer} apel.`;
    case "bagi":return !answer?"Tidak ada apel untuk dibagi. Tiap piring kosong.":b===1?`Hanya ada satu piring. Semua ${a} apel masuk ke sana.`:`Lihat satu piring. Ada ${answer} apel. Piring lain juga sama banyak.`;
  }
}
export function conclusion(item:Fact){
  return meaning(item)+" "+item.equation+".";
}
export function explain(item:Fact,step:number){
  const trail=counts(item);
  if(!step)return item.expression+". "+invitation(item);
  if(step>=trail.length)return conclusion(item);
  return caption(item,step)+" Ketuk gambar lagi.";
}
export function nextPrompt(item:Fact){
  const {op,b}=item;
  if(op==="tambah")return "Tambah satu apel merah lagi. "+ask(item);
  if(op==="kurang")return "Sekarang kita mulai dengan satu apel lagi. "+story(item)+" "+ask(item);
  if(op==="kali")return `Tambah satu piring lagi. Isinya ${b} apel. `+ask(item);
  return `Tambahkan ${b} apel lagi. Bagikan sama rata. `+ask(item);
}

export function retry(item:Fact,picked:number){
  const {op,a,b,answer}=item;
  if(answer===0){
    if(op==="kurang")return a?"Semua apel diambil. Pilih angka untuk piring kosong.":"Piringnya kosong. Pilih angka untuk kosong.";
    if(op==="kali"&&!a)return "Tidak ada piring. Berapa apel yang bisa kamu lihat?";
    return "Tidak ada apel. Pilih angka untuk kosong.";
  }
  if(op==="kurang"&&b&&picked===b)return "Apel yang dicoret sudah diambil. Hitung yang tersisa.";
  if(op==="bagi"&&picked===a)return "Itu jumlah semua apel. Hitung satu piring saja.";
  if(op==="kali"&&picked===b)return "Itu isi satu piring. Hitung semua piring.";
  const compare=picked<answer?"Masih kurang.":"Terlalu banyak.";
  if(op==="bagi")return compare+" Hitung isi satu piring saja.";
  if(op==="kurang")return compare+(b?" Hitung apel yang tidak dicoret.":" Hitung semua apel.");
  if(op==="kali")return compare+" Tambahkan isi tiap piring.";
  if(a===0||b===0)return compare+" Hitung semua apel.";
  return compare+" Mulai dari apel merah, lalu hitung apel kuning.";
}

export function playLabel(item:Fact){
  if(!item.b||!item.a&&(item.op==="bagi"||item.op==="kali"))return "Lihat hasil";
  return action(item);
}
