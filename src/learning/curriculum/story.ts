import type {Question} from "./engine";

export interface Frame {
  value:string;
  words:string;
  spoken?:string;
  /** A setup or an unfinished round is not part of the count. */
  skipCount?:boolean;
}
export interface Story {
  cue:string;
  action:string;
  frames:Frame[];
  initial?:string;
  equation?:string;
  /** A new action after a change of representation, e.g. split, then count. */
  follow?:string;
}
export const numeral=(value:number)=>String(value).replace(".",",");
const frame=(value:number|string,words:string):Frame=>({
  value:typeof value==="number"?numeral(value):value,words
});
const setup=(value:string,words:string):Frame=>({value,words,skipCount:true});
const steps=(length:number,show:(step:number)=>Frame)=>Array.from({length},(_,i)=>show(i+1));

/** A frame is one reversible action on the drawing. Its words describe the
 * resulting drawing. The final quantity answers the question in its own unit. */
export function lessonStory(q:Question):Story {
  return {...drawing(q),equation:relationship(q)};
}

function drawing(q:Question):Story {
  const [a=0,b=0,c=0]=q.model.values;
  const result=q.expected;
  const id=q.lessonId;
  switch(id){
    case "menghitung":
    case "menjumlah":
    case "mengurangi":
    case "membandingkan":{
      const pair=id==="membandingkan",take=id==="mengurangi",join=id==="menjumlah";
      const cue=pair?"Pasangkan apel. Hitung apel kuning yang sendirian.":
        take?"Pisahkan apel yang dicoret. Hitung sisanya.":
        join?"Gabungkan apel. Teruskan hitungan dari merah ke kuning.":"Ketuk tiap apel satu kali. Ingat angka terakhir.";
      const action=pair?"Pasangkan apel":take?"Pisahkan yang diambil":join?"Gabungkan apel":"Hitung satu apel";
      const frames=steps(result,n=>frame(n,n<result?String(n):pair?`${n} apel tanpa pasangan. Itulah selisihnya.`:
        take?`Tersisa ${n} apel.`:`${n}. Jadi ada ${n} apel.`));
      if(pair||take||join)frames.unshift(setup(pair?`${a} ↔ ${a}`:take?`${a} − ${b}`:`${a} + ${b}`,cue));
      return {cue,action,follow:"Hitung satu apel",frames};
    }
    case "bangun":
      return {cue:"Ikuti garis dari titik biru sampai kembali ke awal.",action:"Telusuri satu sisi",
        frames:steps(a,n=>frame(n,n===a?`Kembali ke awal. Ada ${a} sisi.`:`${n} sisi.`))};
    case "nilai-tempat":
      return {cue:"Buka satu batang. Hitung sepuluh kotaknya.",action:"Buka satu puluhan",follow:"Gabungkan kembali",
        frames:[setup("1 × 10","Satu batang jadi sepuluh kotak. Nilainya tetap."),frame(result,`${a} puluhan itu ${10*a}. Tambah ${b}, jadi ${result}.`)]};
    case "tambah-puluhan":
    case "kurang-puluhan":{
      const add=id==="tambah-puluhan",ones=a%10,other=b%10;
      const exchange=add?ones+other>=10:ones<other;
      const frames:Frame[]=[];
      if(exchange)frames.push(add?
        setup(String(ones+other),`Ada ${ones+other} satuan. Ikat sepuluh jadi satu batang.`):
        setup(String(ones+10),`Buka satu batang. Sekarang ada ${ones+10} satuan. Ambil ${b}.`));
      frames.push(frame(result,`${Math.floor(result/10)} puluhan dan ${result%10} satuan. ${add?"Jumlahnya":"Sisanya"} ${result}.`));
      return {cue:add?"Satukan batang biru. Lalu gabungkan kotak kuning.":exchange?
        `Mau ambil ${other} kotak. Baru ada ${ones}. Buka satu batang dulu.`:`Ambil ${Math.floor(b/10)} batang dan ${other} kotak. Hitung sisanya.`,
        action:add?"Gabungkan balok":exchange?"Tukar satu puluhan":"Ambil "+b,follow:add?"Ikat 10 satuan":"Ambil "+b,frames};
    }
    case "waktu":
      return {cue:"Majukan jarum merah. Hitung berapa kali jarum melompat.",action:"Maju 1 jam",initial:"0",
        frames:steps(b-a,n=>frame(n,`Pukul ${a+n}. Sudah maju ${n} jam.`))};
    case "panjang":
      return {cue:"Mulai dari nol. Hitung jarak antara dua garis.",action:"Ukur satu kotak",initial:"0",
        frames:steps(a,n=>frame(n,`${n} sentimeter.`))};
    case "perkalian":
    case "urutan-operasi":{
      const first=q.model.firstAddend;
      return {cue:first?`Hitung ${first} biru ditambah ${b-first} kuning dulu. Ulangi untuk tiap baris.`:
        `Ketuk gambar. Lihat jumlahnya bertambah.`,action:"Isi satu baris",
        frames:steps(a,n=>frame(n*b,n===1?first?`${first} tambah ${b-first} jadi ${b}.`:`Satu baris berisi ${b}.`:
          n===a?`${a} baris. Tiap baris ${b}. Semua ada ${result}.`:`Tambah ${b}, jadi ${n*b}.`))};
    }
    case "pembagian":
    case "faktor":{
      const groups=a/result;
      return {cue:"Isi tiap baris bergiliran sampai habis.",action:"Bagikan satu",
        frames:steps(a,n=>{
          const row=(n-1)%groups+1,amount=Math.ceil(n/groups);
          return row===groups?frame(amount,n===a?`Habis dibagi. Tiap baris berisi ${amount}.`:`Sekarang masing-masing ${amount}.`)
            :setup("",`Baris ${row}.`);
        })};
    }
    case "pecahan":
    case "desimal":{
      const decimal=b===10;
      return {cue:decimal?"Satu potong bernilai nol koma satu. Hitung potongannya.":"Sentuh pita. Hitung bagian berwarna untuk angka atas.",
        action:"Hitung satu bagian",frames:steps(a,n=>decimal?frame(n/10,`${n} per sepuluh. Nol koma ${n}.`)
        :frame(n,`${n} dari ${b} bagian.`+(n===a?` Angka atasnya ${n}.`:"")))};
    }
    case "keliling":{
      let length=0;
      return {cue:"Ikuti tepi luar sampai kembali ke titik awal.",action:"Telusuri satu sisi",
        frames:[a,b,a,b].map((side,i)=>{
          length+=side;
          return frame(length,i===3?`Kembali ke awal. Kelilingnya ${length} sentimeter.`:i?`Tambah ${side}, jadi ${length}.`:`Sisi pertama ${side} sentimeter.`);
        })};
    }
    case "diagram":
      return {cue:"Pasangkan buku dan pensil dari kiri. Hitung kotak yang menonjol.",action:"Tandai selisih",follow:"Hitung satu kotak",
        frames:[setup(`${a} ↔ ${a}`,"Bagian bergaris tidak punya pasangan."),...steps(b-a,n=>frame(n,n===result?`Ada ${n} buku lebih banyak.`:String(n)))]};
    case "pecahan-senilai":
      return {cue:"Belah tiap bagian menjadi dua. Perhatikan ujung warna biru.",action:"Bagi dua tiap bagian",follow:"Hitung bagian biru",
        frames:[setup(`${a}/4`,"Panjang biru tetap. Hitung potongan kecilnya."),...steps(2*a,n=>frame(n,n===result?`${a} per empat sama panjang dengan ${n} per delapan.`:String(n)))]};
    case "luas":
      return {cue:"Tutup bagian dalam dengan kotak. Isi satu baris setiap kali.",action:"Isi satu baris",
        frames:steps(b,n=>frame(n*a,n===b?`${b} baris penuh. Luasnya ${result} sentimeter persegi.`:`${n} baris. Ada ${a*n} kotak.`))};
    case "sudut":
      return {cue:"Putar jarum. Tiap belokan menambah sembilan puluh derajat.",action:"Putar 90°",initial:"0",
        frames:steps(b,n=>frame(90*n,`${n} kali berputar seperempat. ${90*n} derajat.`))};
    case "satuan":
      return {cue:"Ikuti pita. Tiap meter berisi seratus sentimeter.",action:"Ubah 1 meter",initial:"0",
        frames:steps(a,n=>frame(n*100,`${n} meter sama dengan ${n*100} sentimeter.`))};
    case "tambah-pecahan":
      return {cue:"Geser bagian kuning ke samping bagian biru. Ukuran potongan tetap.",action:"Gabungkan warna",follow:"Hitung bagian kuning",
        frames:[frame(a,`Mulai dari ${a} biru. Hitung terus ke kuning.`),...steps(c,n=>frame(a+n,n===c?`${result} dari dua belas. Angka bawahnya tetap dua belas.`:String(a+n)))]};
    case "volume":
      return {cue:`Lihat alas. Satu lapisan berisi ${a*b} kubus. Tumpuk lapisan berikutnya.`,action:"Tambah lapisan",initial:String(a*b),
        frames:steps(c-1,n=>frame((n+1)*a*b,`${n+1} lapisan. Jumlahnya ${(n+1)*a*b} kubus.`))};
    case "persen":
      return {cue:"Warnai seperempat papan setiap kali. Satu kotak berarti satu persen.",action:"Warnai 25 kotak",initial:"0",
        frames:steps(a,n=>frame(25*n,`${25*n} dari seratus kotak. ${25*n} persen.`))};
    case "rata-rata":
      return {cue:"Pindahkan kotak dari yang paling tinggi ke yang paling rendah.",action:"Pindahkan satu kotak",initial:String(a),
        frames:steps(b-a,n=>frame(a+n,n===b-a?`Sekarang sama tinggi. Rata-ratanya ${b}.`:`Kiri jadi ${a+n}. Kanan tinggal ${c-n}. Jumlahnya tetap.`))};
    case "perbandingan":
      return {cue:`Tiap ${a} gelas perlu ${b} sendok. Tambah satu resep yang sama.`,action:"Tambah satu resep",initial:String(b),
        frames:steps(c/a-1,n=>frame(b*(n+1),`${a*(n+1)} gelas perlu ${b*(n+1)} sendok. Rasanya tetap sama.`))};
    case "diskon":{
      const part=q.model.basePrice!/4;
      return {cue:"Coret seperempat harga. Hitung tiga bagian yang masih harus dibayar.",action:"Ambil potongan 25%",follow:"Hitung satu bagian",
        frames:[setup("−25%",`Potongannya ${part} rupiah. Kita bayar tiga bagian.`),...steps(3,n=>frame(n*part,`${n} bagian. ${n*part} rupiah.`))]};
    }
    case "bilangan-negatif":
      return {cue:"Mundur ke kiri. Setelah nol kita masuk ke angka negatif.",action:"Mundur satu langkah",initial:String(a),
        frames:steps(a-b,n=>frame(a-n,a===n?"Nol. Langkah berikutnya masuk ke angka negatif.":`Langkah ${n}. Sekarang di ${a-n}.`))};
    case "median":{
      const sorted=[...q.model.values].sort((x,y)=>x-y);
      return {cue:"Ketuk kartu dari yang terkecil. Lihat kartu tengah.",action:"Urutkan satu kartu",
        frames:[...sorted.map((value,i)=>setup(String(value),i?`Berikutnya ${value}.`:`Paling kecil ${value}.`)),
          frame(result,`Dua di kiri, dua di kanan. Yang di tengah ${result}.`)]};
    }
    default:throw new Error("Materi belum memiliki peragaan: "+id);
  }
}

// Show the symbolic relationship only once the child has seen the change.
function relationship(q:Question){
  const [a=0,b=0,c=0]=q.model.values;
  const result=numeral(q.expected);
  switch(q.lessonId){
    case "menjumlah":case "tambah-puluhan":return `${a} + ${b} = ${result}`;
    case "mengurangi":case "kurang-puluhan":return `${a} − ${b} = ${result}`;
    case "membandingkan":case "diagram":return `${b} − ${a} = ${result}`;
    case "waktu":return `${b} − ${a} = ${result} jam`;
    case "perkalian":return `${Array(a).fill(b).join(" + ")} = ${a} × ${b} = ${result}`;
    case "faktor":case "pembagian":return `${a} ÷ ${a/q.expected} = ${result}`;
    case "pecahan":return `${a}/${b}`;
    case "pecahan-senilai":return `${a}/${b} = ${result}/${b*2}`;
    case "sudut":return Array(b).fill("90°").join(" + ")+(b>1?" = "+result+"°":"");
    case "perbandingan":return `${c/a} × ${b} = ${result} sendok`;
    case "diskon":return `${q.model.basePrice} − ${q.model.basePrice!/4} = ${result}`;
    case "bilangan-negatif":return `${a} − ${a-b} = ${result}`;
    case "menghitung":case "bangun":case "median":case "panjang":return;
    default:return q.explanation.replace(/\.$/,"");
  }
}
