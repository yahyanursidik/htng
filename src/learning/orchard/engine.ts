export type Step = 0 | 1 | 2;
export interface Orchard {
  step: Step;
  picked: number[];
  answer: number | null;
  variation: number;
}
export const start: Orchard = {step: 0, picked: [], answer: null, variation: 0};
export type Action = {type:"move"; id:number} | {type:"choose"; value:number} | {type:"repeat"|"next"};

export function describe(state: Orchard) {
  const {step, picked, answer, variation} = state;
  const first = [3,2,3,2][variation]!;
  const extra = [2,2,1,3][variation]!;
  const red = step === 0 ? picked.length : first;
  const yellow = step === 0 ? 0 : step === 1 ? picked.length : extra - picked.length;
  const count = red + yellow;
  const target = [first, extra, 1][step]!;
  const asking = target === picked.length;
  const solved = asking && count === answer;
  const offset = (step + variation + 1) % 3;
  const choices = [0,1,2].map(i => count + i - offset);
  const expression = step===0 ? first + " apel" : step===1 ? first+" + "+extra+" = "+count : (first+extra)+" − 1 = "+count;
  const prompt = ["Ketuk setiap apel di pohon.", "Petik juga apel kuningnya.", "Ketuk keranjang untuk mengambil satu apel."][step]!;
  const heading = ["Ayo petik apel!", "Tambah lagi, yuk!", "Ambil satu apel."][step]!;
  const instruction = solved ? ["Semua apel sudah masuk.", "Apel merah dan kuning kita gabungkan.", "Ini sisa apel di keranjang."][step]!
    : answer !== null ? "Coba lagi. Hitung apel di keranjang." : asking ? "Pilih angka yang sesuai." : prompt;
  return {red,yellow,count,target,asking,solved,choices,expression,instruction,
    heading: solved ? expression : asking ? "Berapa di keranjang?" : heading};
}

export function change(state:Orchard, action:Action):Orchard {
  const info = describe(state);
  switch(action.type) {
    case "repeat": return {...state,picked:[],answer:null};
    case "next":
      if (!info.solved) return state;
      if (state.step === 2) return {...start,variation:(state.variation+1)%4};
      return {...state,step:state.step===0?1:2,picked:[],answer:null};
    case "move":
      if (info.asking || !Number.isInteger(action.id) || action.id<0 || action.id>=info.target || state.picked.includes(action.id)) return state;
      return {...state,picked:[...state.picked,action.id]};
    case "choose":
      if (!info.asking || info.solved || !info.choices.includes(action.value)) return state;
      return {...state,answer:action.value};
  }
}
