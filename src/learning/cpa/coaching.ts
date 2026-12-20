import {constructionCorrect,transition,type Action,type Challenge} from "./engine";
import {numeral,type Story} from "../curriculum/story";

const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);

// Advice starts from the child's real arrangement, including excess objects.
// A suggestion is never applied directly to the recorded state.
export function nextMove(q:Challenge,state:number[]):Action|undefined {
  if(constructionCorrect(q,state))return;
  const target=q.target;
  switch(q.mode){
    case "select":{
      const remove=sum(state)>sum(target);
      const index=remove?state.lastIndexOf(1):state.indexOf(0);
      return {type:"change",index,delta:remove?-1:1};
    }
    case "exchange":return {type:"exchange",split:state[0]!>target[0]!};
    case "redistribute":return {type:"move",from:state.indexOf(Math.max(...state)),to:state.indexOf(Math.min(...state))};
    case "transfer":{
      const excess=state.findIndex((n,i)=>i>0&&n>target[i]!);
      if(excess>0)return {type:"move",from:excess,to:0};
      const smallest=Math.min(...state.slice(1));
      return {type:"move",from:0,to:state.indexOf(smallest,1)};
    }
    default:{
      let index=state.findIndex((n,i)=>n!==target[i]);
      if(q.gameId==="rasio"&&state[1]!<Math.min(state[0]!*2,target[1]!))index=1;
      return {type:"change",index,delta:state[index]!<target[index]!?1:-1};
    }
  }
}

export function moveCue(q:Challenge,action:Action|undefined){
  if(!action)return "Sudah pas. Ketuk centang untuk memeriksa.";
  if(action.type==="exchange")return action.split?"Buka satu batang menjadi sepuluh kotak.":"Ikat sepuluh kotak kuning jadi satu batang biru.";
  if(action.type==="move"){
    if(q.mode==="redistribute")return `Pindahkan satu dari ${q.labels[action.from]} ke ${q.labels[action.to]}.`;
    if(!action.to)return `Kembalikan satu dari ${q.labels[action.from]}.`;
    return q.gameId==="ambil"?"Ambil satu lingkaran.":`Tambah satu ke ${q.labels[action.to]}.`;
  }
  const more=action.delta>0;
  if(q.mode==="line")return more?"Maju satu ke kanan.":"Mundur satu ke kiri.";
  if(q.mode==="select")return more?`Ketuk kotak ${action.index+1}.`:`Kelebihan. Ketuk lagi kotak ${action.index+1}.`;
  if(q.mode==="layers")return more?"Tambah satu lapisan.":"Ambil satu lapisan.";
  return more?`Ketuk tambah di ${q.labels[action.index]}.`:`Ketuk kurang di ${q.labels[action.index]}.`;
}

export function afterMove(q:Challenge,state:number[],action:Action){
  if(q.mode==="select")return `${sum(state)} dari ${state.length} ditandai.`;
  if(q.mode==="line")return state[0]===0?"Nol. Di kiri nol ada angka negatif.":`Sekarang di ${state[0]}.`;
  if(action.type==="exchange")return `${state[0]} puluhan dan ${state[1]} satuan. Nilainya tetap.`;
  if(action.type==="move"){
    if(q.gameId==="ambil")return `Tinggal ${state[0]}. Diambil ${state[1]}.`;
    return `${q.labels[action.to]} sekarang ${state[action.to]}.`;
  }
  return `${q.labels[action.index]} sekarang ${state[action.index]}.`;
}

export const gameCues:Record<string,string>={
  gabungkan:"Hitung terus dari kotak awal ke kotak datang.",
  ambil:"Hitung yang masih ada di sebelah kiri.",
  tukar:"Satu batang berisi sepuluh kotak. Nilainya tetap saat diikat.",
  ukur:"Ikuti pita dari kiri. Satu kotak panjangnya satu sentimeter.",
  kelompok:"Perhatikan jumlah setiap kali satu kelompok penuh.",
  bagi:"Setiap putaran, semua wadah mendapat satu.",
  bagian:"Hitung bagian biru untuk angka atas.",
  senilai:"Satu potong di atas sama panjang dengan dua potong kecil di bawah.",
  ubin:"Isi bagian dalam sampai penuh. Hitung tiap baris.",
  desimal:"Satu bagian berwarna bernilai nol koma satu.",
  lapisan:"Hitung semua kubus di lantai bawah, lalu tambahkan lapisan baru.",
  ratakan:"Pindahkan dari tumpukan tinggi ke tumpukan rendah sampai rata.",
  rasio:"Pasangkan satu gelas dengan dua sendok.",
  "lintasi-nol":"Hitung lompatan ke kiri. Setelah nol ada angka negatif."
};

function describe(q:Challenge,state:number[],round:number):[number,string]{
  const [first=0,second=0]=state;
  const n=sum(state);
  switch(q.gameId){
    case "gabungkan":return [n,second?`Tambah satu. Sekarang ${n}.`:`${first}.`];
    case "ambil":return [first,`Diambil ${second}. Sisa ${first}.`];
    case "tukar":return [first*10+second,`${first} puluhan dan ${second} satuan. Tetap ${first*10+second}.`];
    case "ukur":return [n,`${n} sentimeter.`];
    case "kelompok":return [n,`${round} kelompok penuh. Ada ${n} benda.`];
    case "bagi":return [second,first?`Tiap wadah dapat ${second}. Masih ada ${first} di luar.`:`Habis dibagi. Tiap wadah berisi ${second}.`];
    case "bagian":return [n,`${n} dari empat bagian.`];
    case "senilai":return [n,`${n} potong kecil. Sama panjang dengan ${n/2} potong besar.`];
    case "ubin":return [n,`${round} baris. ${n} ubin.`];
    case "desimal":return [n/10,`${n} per sepuluh. Nol koma ${n}.`];
    case "lapisan":return [first*q.columns*2,`${first} lapisan. ${first*q.columns*2} kubus.`];
    case "ratakan":return [first,first===second?`Semua rata. Masing-masing ${first}.`:`Kiri jadi ${first}. Kanan tinggal ${state[2]}.`];
    case "rasio":return [second,`${first} gelas, ${second} sendok.`];
    case "lintasi-nol":return [first,first===0?"Nol. Setelah ini masuk ke angka negatif.":`Langkah ${round}. Sekarang di ${first}.`];
    default:throw new Error("Peragaan belum tersedia.");
  }
}

// Group small, legal moves into one meaningful change, like a complete row
// of tiles or a round in which every bowl receives exactly one object.
export function gameStory(q:Challenge){
  const id=q.gameId;
  const stride=id==="kelompok"?q.target[0]!:id==="bagi"?q.target.length-1:
    id==="ubin"?q.columns:id==="senilai"?2:id==="rasio"?3:1;
  const cue=gameCues[id]!;
  const equation=id==="bagian"||id==="senilai"?q.equation:q.equation+" = "+numeral(q.expected);
  const story:Story={cue,action:"Satu langkah",equation,frames:[]};
  let current=q.initial;
  const states=[current];
  const initial=id==="tukar"?q.expected:id==="ambil"||id==="ratakan"||id==="lintasi-nol"?current[0]!:0;
  story.frames.push({value:numeral(initial),words:id==="tukar"?`${current[0]} puluhan dan ${current[1]} satuan. Ada ${initial}.`:cue});
  while(!constructionCorrect(q,current)){
    for(let i=0;i<stride;i++){
      const action=nextMove(q,current);
      if(!action)break;
      const next=transition(q,current,action);
      if(next===current)throw new Error("Gerakan contoh tidak valid.");
      current=next;
    }
    const [number,words]=describe(q,current,states.length);
    states.push(current);
    story.frames.push({value:numeral(number),words});
  }
  return {story,states};
}
