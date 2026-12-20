import { generateQuestion, type Question } from "./curriculum/engine";
import { dailyStory } from "./daily-story";
import {
  detectiveExample,
  detectiveSet,
  factText,
  factsFor,
  type DetectiveSet,
  type DetectiveQuestion,
} from "./detective-story";
import { followEvent, lastValue } from "./two-step-story";
import { numeral } from "./curriculum/story";

// The two quantities can be requested in either order. The third
// belongs to a different object, time or group in the same scene.
export type Needed = "opening" | "change";
export type Subject = Needed | "other";
export type Mark = Subject | "known" | "outside";
export interface Mystery {
  q: DetectiveQuestion;
  missing: Needed[];
  sealedOther: boolean;
  unmarked?: boolean;
}
export interface InquirySet extends DetectiveSet {
  stories: Mystery[];
}
type Detail = {
  ask: string;
  known: string;
  value: number;
  alternate: number;
  // Recompute just the first part with a different value of THIS fact.
  subtotal: number;
  format: (n: number) => string;
};
const show = (n: number) => numeral(n).replace("-", "−");
const price = (n: number) => "Rp" + n.toLocaleString("id-ID");
const hour = (n: number) => String(n).padStart(2, "0") + ".00";
export function opening(q: DetectiveQuestion): Detail {
  const [a = 0, b = 0, c = 0] = q.model.values;
  const base = q.expected;
  const fact = (
    ask: string,
    known: string,
    value: number,
    alternate: number,
    subtotal: number,
    unit: string | ((n: number) => string) = "",
  ) => ({
    ask,
    known,
    value,
    alternate,
    subtotal,
    format: typeof unit === "string" ? (n: number) => show(n) + unit : unit,
  });
  switch (q.lessonId) {
    case "menghitung":
      return fact(
        "Berapa bebek yang sudah di kolam?",
        "Ada bebek dan mungkin ada katak di kolam.",
        a,
        a - 1,
        base - 1,
      );
    case "menjumlah":
      return fact(
        "Berapa ikan di kantong?",
        `Ada ${a} ikan di akuarium. Ikan dari kantong ikut masuk.`,
        b,
        b + 1,
        base + 1,
      );
    case "mengurangi":
      return fact(
        "Berapa burung di dahan semula?",
        `Dari dahan itu ${b} burung terbang pergi.`,
        a,
        a + 1,
        base + 1,
      );
    case "membandingkan":
      return fact(
        "Berapa sendok yang tersedia?",
        `Ada ${b} mangkuk es dan persediaan sendok.`,
        a,
        a - 1,
        base + 1,
      );
    case "bangun": {
      const side = a === 3 ? 4 : 3;
      return fact("Berapa sisi bendera?", "Bendera masih terlipat.", a, side, side, " sisi");
    }
    case "nilai-tempat":
      return fact(
        "Berapa pensil lepas?",
        `Ada ${a} pak berisi sepuluh pensil dan beberapa pensil lepas.`,
        b,
        b + 1,
        base + 1,
      );
    case "tambah-puluhan":
      return fact(
        "Berapa buku yang datang di troli?",
        `Ada ${a} buku di rak. Troli membawa buku masuk.`,
        b,
        b + 1,
        base + 1,
      );
    case "kurang-puluhan":
      return fact(
        "Berapa buku yang dibawa keluar?",
        `Mula-mula ada ${a} buku di rak. Troli membawa buku keluar.`,
        b,
        b - 1,
        base + 1,
      );
    case "waktu":
      return fact(
        "Pukul berapa roti keluar dari oven?",
        `Roti masuk oven pukul ${hour(a)}.`,
        b,
        b + 1,
        base + 1,
        hour,
      );
    case "panjang":
      return fact(
        "Berapa panjang pita sebelum dipotong?",
        "Ujung kiri pita ada di angka 2 cm pada penggaris.",
        a,
        a + 1,
        base + 1,
        " cm",
      );
    case "perkalian":
      return fact("Berapa roti di tiap baki?", `Ada ${a} baki dengan isi yang sama.`, b, b + 1, base + a);
    case "pembagian": {
      const n = a / base;
      return fact("Berapa jeruk sebelum dibagi?", `Jeruk dibagi rata ke ${n} piring.`, a, a + n, base + 1);
    }
    case "pecahan": {
      const d = base + q.event.amount < 4 ? 1 : -1;
      return fact(
        "Berapa bagian roti yang sudah berselai?",
        "Roti terbagi empat sama besar.",
        a,
        a + d,
        base + d,
        "/4",
      );
    }
    case "keliling":
      return fact(
        "Berapa panjang sisi bawah bingkai?",
        `Bingkai persegi panjang tingginya ${b} cm.`,
        a,
        a + 1,
        base + 2,
        " cm",
      );
    case "diagram":
      return fact(
        "Berapa jus terjual pagi hari?",
        `Siang sudah terjual ${b} gelas sebelum pesanan baru.`,
        a,
        a - 1,
        base + 1,
        " gelas",
      );
    case "pecahan-senilai": {
      const d = a < 3 ? 1 : -1;
      return fact(
        "Berapa perempat kue yang bercokelat?",
        "Tiap perempat kue dibelah dua menjadi dua potong kecil.",
        a,
        a + d,
        base + 2 * d,
        "/4",
      );
    }
    case "luas":
      return fact(
        "Berapa baris stiker petak?",
        `Tiap baris berisi ${a} stiker. Tiap stiker menutup satu sentimeter persegi.`,
        b,
        b + 1,
        base + a,
        " baris",
      );
    case "sudut": {
      const d = b === 1 ? 1 : -1;
      return fact(
        "Berapa kali sepeda sudah berbelok siku-siku?",
        "Setiap belokan awal sepeda membentuk sudut siku-siku.",
        b,
        b + d,
        base + 90 * d,
        " kali",
      );
    }
    case "faktor": {
      const n = a / base;
      return fact(
        "Berapa kancing sebelum disusun?",
        `Kancing disusun dalam ${n} baris sama banyak.`,
        a,
        a + n,
        base + 1,
      );
    }
    case "satuan":
      return fact(
        "Berapa meter tali sebelum dipotong?",
        "Tiap ruas tali jemuran panjangnya satu meter.",
        a,
        a + 1,
        base + 100,
        " m",
      );
    case "desimal": {
      const d = base + q.event.amount < 1 ? 1 : -1;
      return fact(
        "Berapa liter susu di gelas mula-mula?",
        "Gelas ukur penuh berisi satu liter.",
        a,
        a + d,
        (a + d) / 10,
        (n) => show(n / 10) + " L",
      );
    }
    case "tambah-pecahan":
      return fact(
        "Berapa bagian kue dihias jeruk?",
        `Kue dibagi dua belas. Ada ${a} bagian dengan stroberi dan sebagian dengan jeruk.`,
        c,
        c + 1,
        base + 1,
        "/12",
      );
    case "volume":
      return fact(
        "Berapa lapisan balok per kotak?",
        `Tiap lapisan berisi ${a} kali ${b} kubus satu sentimeter kubik.`,
        c,
        c + 1,
        base + a * b,
        " lapis",
      );
    case "persen": {
      const d = base + q.event.amount < 100 ? 1 : -1;
      return fact(
        "Berapa petak wortel semula?",
        "Kebun terbagi empat petak sama luas.",
        a,
        a + d,
        base + 25 * d,
        " petak",
      );
    }
    case "rata-rata":
      return fact(
        "Berapa kelereng anak di tengah?",
        `Anak kiri punya ${a} dan anak kanan punya ${c} kelereng.`,
        b,
        b + 3,
        base + 1,
      );
    case "perbandingan":
      return fact(
        "Berapa gelas yang ingin dibuat Rani?",
        `Resep untuk ${a} gelas memakai ${b} jeruk.`,
        c,
        c + a,
        base + b,
        " gelas",
      );
    case "diskon": {
      const p = q.model.basePrice!;
      return fact(
        "Berapa harga awal tas?",
        "Tas mendapat potongan harga 25 persen.",
        p,
        p + 10000,
        base + 7500,
        price,
      );
    }
    case "bilangan-negatif":
      return fact(
        "Berapa suhu awal lemari es?",
        `Suhu turun ${a - b} derajat Celsius.`,
        a,
        a - 1,
        base - 1,
        " °C",
      );
    case "urutan-operasi": {
      const apples = q.model.firstAddend!;
      return fact(
        "Berapa kotak bekal?",
        `Tiap kotak berisi ${apples} apel dan ${b - apples} jeruk.`,
        a,
        a + 1,
        base + b,
        " kotak",
      );
    }
    case "median": {
      const i = q.model.values.indexOf(base);
      const known = q.model.values.map((n, j) => (i === j ? "tertutup" : n)).join(", ");
      return fact(
        `Berapa detik waktu pelari ke-${i + 1} dari kiri?`,
        `Waktu dalam detik dari kiri adalah ${known}.`,
        base,
        base - 1,
        base - 1,
        " detik",
      );
    }
    default:
      throw Error("Data awal tidak tersedia untuk " + q.lessonId);
  }
}

const questions: Record<string, string> = {
  menghitung: "Berapa bebek yang menyusul?",
  menjumlah: "Berapa ikan pindah ke stoples?",
  mengurangi: "Berapa burung yang baru hinggap?",
  membandingkan: "Berapa mangkuk pesanan baru?",
  bangun: "Berapa pita untuk tiang?",
  "nilai-tempat": "Berapa pensil yang dibeli Nia?",
  "tambah-puluhan": "Berapa buku yang dipinjam?",
  "kurang-puluhan": "Berapa buku yang dikembalikan?",
  waktu: "Berapa jam roti perlu waktu untuk dingin?",
  panjang: "Berapa sentimeter pita yang dipotong?",
  perkalian: "Berapa roti yang terjual?",
  pembagian: "Berapa jeruk tambahan di piring biru?",
  pecahan: "Berapa bagian yang diberi selai lagi?",
  keliling: "Berapa sentimeter pita untuk simpul?",
  diagram: "Berapa tambahan penjualan jus siang?",
  "pecahan-senilai": "Berapa bagian cokelat yang dimakan?",
  luas: "Berapa stiker petak yang terlepas?",
  sudut: "Berapa derajat belokan baru sepeda?",
  faktor: "Berapa baris kancing yang dipesan?",
  satuan: "Berapa potong tali jemuran?",
  desimal: "Berapa liter susu yang ditambahkan?",
  "tambah-pecahan": "Berapa bagian kue stroberi yang dimakan?",
  volume: "Berapa kotak berisi balok?",
  persen: "Berapa persen kebun ditanami wortel lagi?",
  "rata-rata": "Berapa kelereng hadiah tiap anak?",
  perbandingan: "Berapa jeruk yang sudah dimiliki Rani?",
  diskon: "Berapa harga pensil?",
  "bilangan-negatif": "Berapa derajat kenaikan suhu lemari es?",
  "urutan-operasi": "Berapa apel yang dimakan?",
  median: "Berapa detik Bima lebih lambat dari waktu tengah?",
};
export function detail(q: DetectiveQuestion, part: Subject) {
  if (part === "opening") {
    const d = opening(q);
    return { ask: d.ask, reply: d.format(d.value) };
  }
  const right = part === "change";
  const { side } = q.clues;
  const f = factsFor(q).facts[right ? side : 1 - side]!;
  const ask = right ? questions[q.lessonId]! : "Berapa " + f.name + "?";
  return { ask: (f.badge ? "Kelompok " + f.badge + ". " : "") + ask, reply: factText(q, f.amount) };
}

export function unknowns(caseInfo: Mystery, asked: Needed[]) {
  return caseInfo.missing.filter((s) => !asked.includes(s));
}
export function inspect(caseInfo: Mystery, asked: Needed[], target: Mark) {
  if (target === "other") return "unused";
  if (target === "outside") return "outside";
  if (target === "known" || !unknowns(caseInfo, asked).includes(target)) return "shown";
  return "reveal";
}
// Match the visible story, including for nonvisual readers. No descriptions
// of gaps, positional instructions or hints about what to ask for.
function ordinaryOpening(q: DetectiveQuestion, withheld: boolean) {
  if (q.lessonId === "median") {
    return (
      "Waktu lari. " +
      q.model.values
        .flatMap((v, i) =>
          withheld && v === q.expected ? [] : ["Pelari ke-" + (i + 1) + " dari kiri " + v + " detik."],
        )
        .join(" ")
    );
  }
  if (q.lessonId === "menghitung")
    return withheld ? "Ada bebek di kolam." : "Ada " + q.expected + " bebek di kolam.";
  if (q.lessonId === "bangun")
    return "Bima menghias bendera kelas." + (withheld ? "" : " Bendera punya " + q.expected + " sisi.");
  if (q.lessonId === "panjang")
    return "Ayu mengukur pita merah." + (withheld ? "" : " Panjangnya " + detail(q, "opening").reply + ".");
  return withheld ? opening(q).known : dailyStory(q).facts;
}

// Supply only public facts to assistive technology, never the concealed
// model, explanatory text or the quantities in the wrong group's envelope.
export function publicStory(story: Mystery, asked: Needed[]) {
  const { q } = story;
  const { caption, ask, facts } = factsFor(q);
  const hidden = unknowns(story, asked);
  const info = story.unmarked
    ? ordinaryOpening(q, hidden.includes("opening"))
    : hidden.includes("opening")
      ? opening(q).known +
        " Amplop untuk " +
        opening(q)
          .ask.replace(/^(Pukul berapa |Berapa )/, "")
          .replace("?", "")
          .toLowerCase() +
        "."
      : dailyStory(q).facts;
  const row = facts.map((f, i) => {
    const sealed = i === q.clues.side ? hidden.includes("change") : story.sealedOther;
    return sealed
      ? (f.badge ? "Kelompok " + f.badge + ", " : "") + f.name + (story.unmarked ? "" : " dalam amplop")
      : f.text;
  });
  const target = q.clues.mode === "teams" ? "Kelompok " + q.clues.badge + ". " : "";
  return [info, caption, row.join(". ") + ".", target + ask].join(" ");
}

function otherAmount(q: DetectiveQuestion) {
  const x = q.event.amount;
  switch (q.lessonId) {
    case "desimal":
      return x === 0.1 ? 0.2 : 0.1;
    case "persen":
      return x === 25 ? 50 : 25;
    case "diskon":
      return x === 2000 ? 3000 : 2000;
    case "sudut":
      return x === 45 ? 90 : 45;
    case "volume":
    case "satuan":
      return x === 2 ? 4 : 2;
    case "tambah-puluhan":
    case "kurang-puluhan":
      return x === 10 ? 5 : 10;
    default:
      return x === 1 ? 2 : 1;
  }
}
// An incomplete scene must admit distinct outcomes with the very same
// visible facts. Vary just one hidden quantity at a time.
export function comparison(q: DetectiveQuestion, part: Needed) {
  const d = opening(q);
  const alt = otherAmount(q);
  const first = part === "opening";
  return {
    ...detail(q, part),
    result: lastValue(q),
    alternate: first ? d.format(d.alternate) : factText(q, alt),
    changed: first ? followEvent(q.event, d.subtotal) : followEvent({ ...q.event, amount: alt }, q.expected),
  };
}

function bounded(q: DetectiveQuestion) {
  // A full jar or just one remaining slice could force the answer even
  // though the amount was not printed. Leave room for another quantity.
  const limit =
    q.lessonId === "desimal" ? 1 : q.lessonId === "pecahan" ? 4 : q.lessonId === "persen" ? 100 : undefined;
  if (limit === undefined) return true;
  const first = opening(q);
  return (
    first.alternate > 0 &&
    [comparison(q, "change"), comparison(q, "opening")].every((c) => c.changed <= limit)
  );
}
function prepare(
  initial: DetectiveQuestion,
  missing: Needed[],
  sealedOther: boolean,
  team: boolean,
  previous: DetectiveQuestion,
): Mystery {
  let q = initial;
  if (!bounded(q)) {
    const scale = q.lessonId === "desimal" ? 0.1 : q.lessonId === "persen" ? 25 : 1;
    for (let i = 0; i < 96; i++) {
      const next = generateQuestion(q.lessonId, (initial.seed + i) % 2147483648);
      if (next.expected === previous.expected || next.expected > (scale === 0.1 ? 0.8 : scale * 2)) continue;
      const amount =
        followEvent({ ...q.event, amount: scale }, next.expected) === lastValue(previous) ? scale * 2 : scale;
      const event = { ...q.event, amount };
      const total = followEvent(event, next.expected);
      const extra = [scale, scale * 2, Number((scale * 3).toFixed(2))].find(
        (n) => n !== amount && n !== total,
      )!;
      q = { ...next, event, clues: { ...q.clues, extra } };
      if (bounded(q)) break;
    }
  }
  if (!bounded(q)) throw Error("Cerita belum dapat dilengkapi untuk " + q.lessonId);
  return { q: { ...q, clues: { ...q.clues, mode: team ? "teams" : "numbers" } }, missing, sealedOther };
}

export function inquirySet(source: Question, previous: DetectiveSet): InquirySet {
  const set = detectiveSet(source, previous);
  const patterns: Needed[][] = [["change"], ["opening"], ["opening", "change"]];
  const mix = Array.from(source.lessonId).reduce(
    (state, l) => (Math.imul(state, 31) + l.charCodeAt(0)) >>> 0,
    set.seed,
  );
  const rotate = (mix >>> 7) % 3;
  const tasks = set.tasks.map(({ question }, i) => {
    const mask = patterns[(i + rotate) % 3]!;
    return prepare(
      question,
      mask,
      mask.length === 2 || i === 0 || question.seed % 3 !== 1,
      i === (mix >>> 11) % 3,
      previous.tasks.find((t) => t.question.lessonId === question.lessonId)!.question,
    );
  });
  // A covered fact is sometimes irrelevant. Do not teach a child to ask
  // every time, or to rely on a fixed position for a complete story.
  const index = tasks.findIndex((t) => t.q.lessonId === source.lessonId);
  const from = tasks[index]!;
  const complete = prepare(detectiveExample(from.q), [], true, from.q.clues.mode !== "teams", from.q);
  const positions = [0, 1, 2, 3].filter((i) => i !== index && i !== index + 1);
  const insert = positions[(mix >>> 13) % positions.length]!;
  const stories = tasks.slice();
  stories.splice(insert, 0, complete);
  return { seed: set.seed, tasks: tasks.map((t) => ({ question: t.q })), stories };
}
export const demoStory = (q: DetectiveQuestion) => prepare(detectiveExample(q), ["change"], true, false, q);
