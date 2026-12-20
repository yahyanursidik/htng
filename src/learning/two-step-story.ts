import { generateQuestion, type Question } from "./curriculum/engine";
import { dailyStory, withoutUnit } from "./daily-story";
import { openSet, type QuestionSet } from "./mixed-practice";
import { openAnswer, practiceExample } from "./open-practice";

type Change = "in" | "out" | "copies" | "split";

export interface StoryEvent {
  kind: Change;
  amount: number;
  caption: string;
  ask: string;
  label: string;
}
export interface StoryQuestion extends Question {
  // Some follow-up scenes have their own event, in the same story units.
  event?: StoryEvent;
}

// The first picture supplies an unknown quantity. The next event acts on
// that quantity in the same units, including pieces of the same whole.
export function secondEvent(q: StoryQuestion): StoryEvent {
  if (q.event) return q.event;
  const few = 1 + (q.seed % 2);
  const extra = 1 + (q.seed % 3);
  const price = 1000 * (extra + 1);
  const event = (kind: Change, amount: number, caption: string, ask: string, label: string) => ({
    kind,
    amount,
    caption,
    ask,
    label,
  });
  switch (q.lessonId) {
    case "menghitung":
      return event(
        "in",
        few,
        few + " bebek menyusul ke kolam.",
        "Sekarang ada berapa bebek?",
        "bebek di kolam",
      );
    case "menjumlah": {
      const move = q.model.values[1] === few ? 1 : few;
      return event(
        "out",
        move,
        move + " ikan pindah ke stoples.",
        "Berapa ikan tersisa di akuarium?",
        "ikan di akuarium",
      );
    }
    case "mengurangi": {
      const arrive = q.model.values[1] === few ? 1 : few;
      return event(
        "in",
        arrive,
        arrive + " burung lain hinggap.",
        "Sekarang berapa di dahan?",
        "burung di dahan",
      );
    }
    case "membandingkan":
      return event(
        "in",
        few,
        "Datang " + few + " mangkuk tanpa sendok.",
        "Sekarang kurang berapa sendok?",
        "sendok lagi",
      );
    case "bangun":
      return event(
        "in",
        few,
        "Tiangnya perlu " + few + " pita lagi.",
        "Berapa pita untuk bendera dan tiang?",
        "pita semuanya",
      );
    case "nilai-tempat":
      return event(
        "out",
        few,
        "Nia membeli " + few + " pensil.",
        "Sisa berapa pensil di toko?",
        "pensil tersisa",
      );
    case "tambah-puluhan":
      return event("out", 10, "Anak-anak meminjam 10 buku.", "Sisa berapa buku di rak?", "buku di rak");
    case "kurang-puluhan":
      return event(
        "in",
        10,
        "Kelas lain mengembalikan 10 buku.",
        "Sekarang berapa buku di rak?",
        "buku di rak",
      );
    case "waktu":
      return event(
        "in",
        few,
        "Roti didinginkan " + few + " jam lagi.",
        "Berapa jam dari masuk oven sampai dingin?",
        "sampai dingin",
      );
    case "panjang":
      return event(
        "out",
        few,
        "Ayu memotong " + few + " cm.",
        "Berapa panjang pita yang tersisa?",
        "pita tersisa",
      );
    case "perkalian":
      return event("out", extra, "Terjual " + extra + " roti.", "Berapa roti yang tersisa?", "roti tersisa");
    case "pembagian":
      return event(
        "in",
        few,
        "Satu piring mendapat " + few + " jeruk lagi.",
        "Berapa jeruk di piring itu sekarang?",
        "jeruk di piring itu",
      );
    case "pecahan":
      return event(
        "in",
        1,
        "Satu potong polos diberi selai lagi.",
        "Sekarang berapa bagian berselai?",
        "roti berselai",
      );
    case "keliling":
      return event(
        "in",
        extra + 2,
        "Simpul perlu " + (extra + 2) + " cm pita lagi.",
        "Berapa panjang pita seluruhnya?",
        "pita dan simpul",
      );
    case "diagram":
      return event(
        "in",
        few,
        "Siang itu terjual " + few + " gelas lagi.",
        "Sekarang siang lebih banyak berapa?",
        "gelas lebih banyak",
      );
    case "pecahan-senilai":
      return event(
        "out",
        1,
        "Satu potong cokelat kecil dimakan.",
        "Sisa berapa bagian bercokelat?",
        "kue bercokelat tersisa",
      );
    case "luas":
      return event(
        "out",
        few,
        few + " stiker terlepas.",
        "Berapa luas yang masih tertutup?",
        "masih tertutup",
      );
    case "sudut":
      return event(
        "in",
        90,
        "Dito belok kanan 90° lagi.",
        "Berapa derajat semua belokannya?",
        "total belokan",
      );
    case "faktor":
      return event(
        "copies",
        2,
        "Dua baris seperti itu dipakai.",
        "Berapa kancing di dua baris?",
        "kancing di dua baris",
      );
    case "satuan":
      return event(
        "split",
        2,
        "Tali dipotong dua sama panjang.",
        "Berapa sentimeter tiap potong?",
        "tiap potong",
      );
    case "desimal":
      return event(
        "in",
        0.1,
        "Dituang 0,1 liter lagi ke gelas.",
        "Sekarang ada berapa liter?",
        "susu di gelas",
      );
    case "tambah-pecahan":
      return event(
        "out",
        1,
        "Satu potong berstroberi dimakan.",
        "Tersisa berapa bagian berbuah?",
        "kue berbuah tersisa",
      );
    case "volume":
      return event(
        "copies",
        2,
        "Ada dua kotak penuh yang sama.",
        "Berapa volume isi kedua kotak?",
        "isi dua kotak",
      );
    case "persen":
      return event(
        "in",
        25,
        "Satu petak kosong ikut ditanami.",
        "Sekarang berapa persen ditanami?",
        "kebun ditanami",
      );
    case "rata-rata":
      return event(
        "in",
        few,
        "Tiap anak mendapat hadiah " + few + " kelereng.",
        "Sekarang berapa kelereng tiap anak?",
        "kelereng per anak",
      );
    case "perbandingan":
      return event(
        "out",
        few,
        "Rani sudah punya " + few + " jeruk.",
        "Berapa jeruk lagi yang harus dibeli?",
        "jeruk lagi",
      );
    case "diskon":
      return event(
        "in",
        price,
        "Beli pensil juga seharga Rp" + price.toLocaleString("id-ID") + ".",
        "Berapa harga tas dan pensil?",
        "total belanja",
      );
    case "bilangan-negatif":
      return event("in", extra, "Suhu naik " + extra + "°C.", "Berapa suhu sekarang?", "suhu setelah naik");
    case "urutan-operasi":
      return event(
        "out",
        few,
        "Anak-anak makan " + few + " apel.",
        "Berapa buah yang tersisa?",
        "buah tersisa",
      );
    case "median":
      return event(
        "in",
        few,
        "Waktu Bima " + few + " detik lebih lama dari waktu tengah.",
        "Berapa detik waktu Bima?",
        "waktu Bima",
      );
    default:
      throw new Error("Belum ada kejadian kedua untuk " + q.lessonId);
  }
}

export function followEvent({ kind, amount }: StoryEvent, first: number) {
  switch (kind) {
    case "in":
      return (Math.round(1000 * first) + Math.round(1000 * amount)) / 1000;
    case "out":
      return (Math.round(1000 * first) - Math.round(1000 * amount)) / 1000;
    case "copies":
      return first * amount;
    case "split":
      return first / amount;
  }
}
export function lastValue(q: Question) {
  return followEvent(secondEvent(q), q.expected);
}
export function readStep(q: Question, raw: string) {
  return openAnswer(q.lessonId, withoutUnit(raw, dailyStory(q)));
}

// Only called once the child has supplied both numbers. A carried error is
// different from an incorrect second calculation or a correct final guess.
export function compareSteps(q: Question, first: number, last: number) {
  const start = first === q.expected;
  const end = last === lastValue(q);
  const carried = !start && !end && followEvent(secondEvent(q), first) === last;
  return { start, end, carried };
}

export function otherStory(q: Question) {
  for (let offset = 0; offset < 128; offset++) {
    const next = practiceExample({ ...q, seed: (q.seed + offset) % 2147483648 });
    if (lastValue(next) !== lastValue(q)) return next;
  }
  // The paired task can force a pentagon on every try. A variable
  // number of ribbons from a detective story can give that same total.
  if (q.lessonId === "bangun") {
    for (let offset = 1; offset <= 32; offset++) {
      const next = generateQuestion(q.lessonId, (q.seed + offset) % 2147483648);
      if (next.expected !== q.expected && lastValue(next) !== lastValue(q)) return next;
    }
  }
  throw new Error("Belum ada contoh lain untuk " + q.lessonId);
}

export function twoStepSet(source: Question, previous: QuestionSet): QuestionSet {
  const set = openSet(source, previous);
  for (const task of set.tasks) {
    const old = previous.tasks.find((t) => t.question.lessonId === task.question.lessonId)!.question;
    if (lastValue(old) === lastValue(task.question)) task.question = otherStory(old);
  }
  return set;
}
