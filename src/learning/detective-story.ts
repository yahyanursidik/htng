import type { Question } from "./curriculum/engine";
import { dailyResult, dailyStory } from "./daily-story";
import { denominatorFor, dotTopics } from "./open-practice";
import { freeStory } from "./free-story";
import type { QuestionSet } from "./mixed-practice";
import {
  secondEvent,
  lastValue,
  followEvent,
  otherStory,
  twoStepSet,
  type StoryEvent,
} from "./two-step-story";

export type Mode = "pictures" | "numbers" | "teams";
type Side = 0 | 1;
type Badge = "bintang" | "hati";
export type DetectiveQuestion = Question & {
  event: StoryEvent;
  clues: {
    mode: Mode;
    side: Side;
    badge: Badge;
    above: boolean;
    extra: number;
    seed: number;
  };
};
export interface DetectiveSet extends QuestionSet {
  tasks: { question: DetectiveQuestion }[];
}
export function detective(q: Question): q is DetectiveQuestion {
  return "clues" in q;
}

// The short caption describes the relationship without disclosing the
// relevant quantity. The two subjects share the same action or unit.
type Situation = { needed: string; other: string; caption: string; ask?: string; label?: string };
const situation = (
  needed: string,
  other: string,
  caption: string,
  ask?: string,
  label?: string,
): Situation => ({ needed, other, caption, ask, label });
export const situations: Record<string, Situation> = {
  menghitung: situation("bebek", "katak", "Ada yang menyusul ke kolam."),
  menjumlah: situation("ikan", "siput", "Ada yang pindah ke stoples."),
  mengurangi: situation("burung", "kupu-kupu", "Ada yang hinggap di dahan."),
  membandingkan: situation("mangkuk es", "gelas jus", "Pesanan baru datang. Tiap mangkuk perlu satu sendok."),
  bangun: situation("pita", "stiker", "Tiap sisi perlu satu pita. Tiang juga dihias."),
  "nilai-tempat": situation("pensil", "buku", "Ada yang dibeli Nia."),
  "tambah-puluhan": situation("buku", "pensil", "Anak-anak meminjam barang."),
  "kurang-puluhan": situation("buku", "pensil", "Barang pinjaman kembali."),
  waktu: situation(
    "roti",
    "susu",
    "Makanan dan minuman perlu waktu untuk dingin.",
    "Berapa jam dari roti masuk oven sampai dingin?",
  ),
  panjang: situation("pita merah", "tali biru", "Ayu memotong ujungnya.", "Berapa cm sisa pita merah?"),
  perkalian: situation("roti", "jus", "Ada yang terjual."),
  pembagian: situation("jeruk", "apel", "Bagi rata jeruk. Piring biru dapat tambahan."),
  pecahan: situation(
    "selai stroberi",
    "madu",
    "Tambahkan selai ke roti polos.",
    "Berapa bagian dengan selai stroberi?",
  ),
  keliling: situation(
    "pita simpul",
    "tali gantung",
    "Pita untuk tepi foto dan simpul.",
    "Berapa cm pita untuk bingkai?",
  ),
  diagram: situation(
    "jus siang",
    "jus sore",
    "Ada tambahan penjualan.",
    "Berapa selisih gelas pagi dan siang?",
  ),
  "pecahan-senilai": situation("kue cokelat", "kue stroberi", "Ada yang dimakan dari dua kue."),
  luas: situation(
    "stiker petak",
    "stiker bulat",
    "Beberapa stiker terlepas.",
    "Berapa luas yang masih tertutup stiker petak?",
  ),
  sudut: situation("sepeda", "mobil", "Ada belokan baru.", "Berapa derajat semua belokan sepeda?"),
  faktor: situation(
    "baris kancing",
    "baris manik",
    "Kancing disusun rata. Ada pesanan beberapa baris.",
    "Berapa kancing untuk pesanan ini?",
    "kancing pesanan",
  ),
  satuan: situation(
    "tali jemuran",
    "pita kado",
    "Potongan dari tiap tali sama panjang.",
    "Berapa cm tiap potong tali jemuran?",
  ),
  desimal: situation("susu", "jus", "Gelas masing-masing diisi lagi.", "Berapa liter susu sekarang?"),
  "tambah-pecahan": situation("kue stroberi", "kue cokelat", "Ada yang dimakan dari dua kue."),
  volume: situation(
    "kotak balok",
    "kotak bola",
    "Setiap kotak sejenis terisi penuh.",
    "Berapa volume semua kotak balok?",
    "volume semua balok",
  ),
  persen: situation(
    "kebun wortel",
    "kebun jagung",
    "Tiap kebun ditanami lagi.",
    "Berapa persen petak berisi wortel?",
  ),
  "rata-rata": situation("kelereng", "pensil", "Kelereng dibagi rata. Tiap anak dapat hadiah."),
  perbandingan: situation("jeruk", "apel", "Resepnya sama. Ini buah milik Rani."),
  diskon: situation("pensil", "buku", "Tas mendapat diskon. Ada barang lain di toko."),
  "bilangan-negatif": situation(
    "lemari es",
    "ruang kelas",
    "Suhu naik lagi.",
    "Berapa suhu akhir lemari es?",
  ),
  "urutan-operasi": situation(
    "apel",
    "roti",
    "Ada bekal yang dimakan.",
    "Berapa buah yang tersisa dalam kotak?",
  ),
  median: situation(
    "Bima berikat kepala",
    "teman berkacamata",
    "Mereka lebih lambat dari waktu tengah.",
    "Berapa detik waktu Bima?",
  ),
};

const reasons: Record<string, string> = {
  menghitung: "Katak berenang bersama. Kita mencari bebek.",
  menjumlah: "Ikan di stoples sudah keluar dari akuarium.",
  mengurangi: "Hanya burung yang hinggap ikut dihitung.",
  membandingkan: "Setiap mangkuk perlu sendok. Jus diminum dari gelas.",
  bangun: "Hitung pita untuk sisi bendera dan tiang.",
  "nilai-tempat": "Buku yang terjual tidak mengubah jumlah pensil.",
  "tambah-puluhan": "Hanya buku yang dipinjam meninggalkan rak buku.",
  "kurang-puluhan": "Buku yang kembali masuk lagi ke rak buku.",
  waktu: "Waktu roti di oven dan waktu roti dingin sama-sama diperlukan.",
  panjang: "Ujung pita merah dipotong. Tali biru terpisah.",
  perkalian: "Roti yang dibeli sudah keluar dari baki.",
  pembagian: "Cari bagian satu piring, lalu lihat jeruk tambahannya.",
  pecahan: "Hanya bagian berselai stroberi yang kita cari.",
  keliling: "Pita yang sama mengelilingi foto dan membentuk simpul.",
  diagram: "Penjualan sore terjadi setelah pagi dan siang.",
  "pecahan-senilai": "Yang berubah di kue ini hanya potongan cokelat.",
  luas: "Setiap stiker petak yang lepas membuka 1 cm².",
  sudut: "Ikuti belokan sepeda. Mobil punya rute sendiri.",
  faktor: "Tiap baris pesanan berisi kancing sama banyak.",
  satuan: "Banyak potongan tali menentukan panjang tiap potong.",
  desimal: "Susu dan jus masuk ke gelas yang berbeda.",
  "tambah-pecahan": "Stroberi dan jeruk termasuk buah. Cokelat ada di kue lain.",
  volume: "Tiap kotak balok berisi volume balok yang sama.",
  persen: "Tambahan wortel mengisi petak di kebun wortel.",
  "rata-rata": "Tiap anak menerima kelereng lagi setelah dibagi rata.",
  perbandingan: "Jeruk yang sudah ada mengurangi belanja jeruk.",
  diskon: "Tas mendapat diskon. Harga pensil tetap.",
  "bilangan-negatif": "Ikuti perubahan suhu di dalam lemari es.",
  "urutan-operasi": "Apel dan jeruk termasuk buah. Roti terpisah.",
  median: "Bandingkan pelari berikat kepala dengan waktu tengah.",
};

const numbered = new Set([
  "diagram",
  "satuan",
  "faktor",
  "volume",
  "tambah-puluhan",
  "kurang-puluhan",
  "waktu",
  "panjang",
  "keliling",
  "sudut",
  "diskon",
  "desimal",
  "persen",
  "bilangan-negatif",
  "median",
]);
export const showAmounts = (q: DetectiveQuestion) => q.clues.mode !== "pictures" || numbered.has(q.lessonId);
export function factText(q: Question, amount: number) {
  switch (q.lessonId) {
    case "faktor":
      return amount + " baris";
    case "volume":
      return amount + " kotak";
    case "satuan":
      return amount + " bagian";
    case "luas":
      return String(amount);
    default:
      return dailyResult(q, amount);
  }
}

function quantities(id: string): number[] {
  switch (id) {
    case "tambah-puluhan":
    case "kurang-puluhan":
      return [5, 10, 12, 15, 20];
    case "keliling":
    case "panjang":
      return [2, 3, 4, 5];
    case "sudut":
      return [45, 90, 180];
    case "diskon":
      return [2000, 3000, 4000, 5000, 6000];
    case "desimal":
      return [0.1, 0.2, 0.3, 0.4, 0.5];
    case "persen":
      return [25, 50, 75];
    case "satuan":
      return [2, 4, 5];
    case "faktor":
    case "volume":
      return [2, 3, 4];
    default:
      return [1, 2, 3, 4];
  }
}

function possible(q: Question, amount: number, avoid: number) {
  const base = secondEvent(q),
    value = followEvent({ ...base, amount }, q.expected);
  const id = q.lessonId;
  if (value === avoid || value === q.expected || (id !== "bilangan-negatif" && value <= 0)) return false;
  if (dotTopics.has(id) && (value > 30 || !Number.isInteger(value))) return false;
  const d = denominatorFor(id);
  if (d && value > d) return false;
  if (id === "faktor" && amount > q.model.values[0]! / q.expected) return false;
  if (id === "tambah-pecahan" && amount > q.model.values[0]!) return false;
  if (id === "desimal" && value > 1) return false;
  if (id === "persen" && value > 100) return false;
  if (id === "sudut" && value > 360) return false;
  if (id === "bilangan-negatif" && value > 4) return false;
  if (id === "urutan-operasi" && amount > q.model.firstAddend! * q.model.values[0]!) return false;
  return true;
}

// Choose the event before adding the extra fact. Changing the extra
// quantity or moving it elsewhere cannot affect the story's result.
function compose(base: Question, mode: Mode, seed: number, previous: Question): DetectiveQuestion {
  let state = (seed ^ Math.imul(base.seed + 1, 2654435761)) >>> 0;
  function pick<T>(pool: T[]): T {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return pool[Math.floor((state / 4294967296) * pool.length)]!;
  }
  const id = base.lessonId;
  const event = secondEvent(base);
  const pool = quantities(id);
  const options = pool.filter((n) => possible(base, n, lastValue(previous)));
  // Prefer a result that cannot be copied from a visible quantity.
  // For instance, the birds arriving should not just replace the ones
  // that flew away if there is another valid story.
  const distinct = options.filter((n) => {
    const result = followEvent({ ...event, amount: n }, base.expected);
    return result !== n && !base.model.values.includes(result);
  });
  // The linked story generator already supplies a valid alternative
  // even for small fractions where there is one blank piece left.
  const amount = options.length ? pick(distinct.length ? distinct : options) : event.amount;
  const subject = situations[id]!;
  const action = {
    ...event,
    amount,
    caption: subject.caption,
    ask: subject.ask ?? event.ask,
    label: subject.label ?? event.label,
  };
  const total = followEvent(action, base.expected);
  const others = pool.filter((n) => n !== amount && n !== total && n !== base.expected);
  const alt = others.length ? others : pool.filter((n) => n !== amount && n !== total);
  const old = detective(previous) ? previous.clues : undefined;
  const fresh = alt.filter((n) => n !== old?.extra);
  const extra = pick(fresh.length ? fresh : alt);
  const side: Side = old ? (old.side === 0 ? 1 : 0) : pick<Side>([0, 1]);
  const badge = pick<Badge>(["bintang", "hati"]);
  const above = pick([true, false]);
  return { ...base, event: action, clues: { mode, side, extra, badge, above, seed } };
}

export function detectiveSet(source: Question, previous: QuestionSet): DetectiveSet {
  const set = twoStepSet(source, previous);
  const modes: Mode[] = ["pictures", "numbers", "teams"];
  return {
    seed: set.seed,
    tasks: set.tasks.map(({ question }, i) => {
      const old = previous.tasks.find((t) => t.question.lessonId === question.lessonId)!.question;
      return { question: compose(question, modes[i]!, set.seed + i, old) };
    }),
  };
}

export function detectiveExample(q: DetectiveQuestion) {
  return compose(otherStory(q), q.clues.mode, q.clues.seed + 337, q);
}

export function factsFor(q: DetectiveQuestion) {
  const { badge, side, extra, mode } = q.clues;
  const { needed, other, caption, ask } = situations[q.lessonId]!;
  const teams = mode === "teams";
  const secondBadge: Badge = badge === "bintang" ? "hati" : "bintang";
  const facts = ([0, 1] as const).map((i) => {
    const sign = i === side ? badge : secondBadge;
    const amount = i === side ? q.event.amount : extra;
    const name = teams || i === side ? needed : other;
    return {
      name,
      amount,
      badge: teams ? sign : undefined,
      text: (teams ? "Kelompok " + sign + ", " : "") + name + " " + factText(q, amount),
    };
  });
  const goal = ask ?? freeStory(q).ask;
  const label = teams ? "Kelompok " + badge + ". " : "";
  const info = dailyStory(q);
  return {
    facts,
    caption,
    ask: goal,
    title: info.title,
    accessible:
      label + info.facts + " " + caption + " " + facts.map((f) => f.text).join(". ") + ". " + label + goal,
    reason: teams ? "Ikuti tanda " + badge + " di dekat tanda tanya." : reasons[q.lessonId]!,
  };
}

// A numerical coincidence is a reason to invite another look, never a
// claim about what the child was thinking.
export function possibleExtra(q: DetectiveQuestion, value: number) {
  const { extra } = q.clues;
  const { amount } = q.event;
  const instead = followEvent({ ...q.event, amount: extra }, q.expected);
  const both = followEvent({ ...q.event, amount: Number((amount + extra).toFixed(3)) }, q.expected);
  return value !== lastValue(q) && [extra, instead, both].some((n) => Math.abs(n - value) < 1e-8);
}
