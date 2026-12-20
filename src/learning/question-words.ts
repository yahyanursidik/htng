import { factsFor, type DetectiveQuestion } from "./detective-story";
import { inspect, type Mystery, type Needed, type Subject } from "./missing-story";

export type Clarify =
  "request" | "subject" | "detail" | "team" | "separate" | "result" | "number" | "unknown";
export type WordNotice = Clarify | "unused" | "shown" | "enough" | "early";
export type Exchange = { part: Needed; question: string };
type Reading = { part: Subject | "known" } | { issue: Clarify };

// Recognise the requested fact from what the child said. Neither the missing
// fields nor answers are inputs to these rules. A label alone is not a request.
const variants: Record<string, string> = {
  brp: "berapa",
  brpa: "berapa",
  brrp: "berapa",
  bpa: "berapa",
  berpa: "berapa",
  brapa: "berapa",
  brrapa: "berapa",
  beraapa: "berapa",
  brpaan: "berapa",
  berapaan: "berapa",
  berapakah: "berapa",
  berapasi: "berapa",
  berapaya: "berapa",
  berapaa: "berapa",
  brapakah: "berapa",
  sebrapa: "seberapa",
  berap: "berapa",
  yg: "yang",
  yng: "yang",
  ygn: "yang",
  udah: "sudah",
  udh: "sudah",
  sdh: "sudah",
  sblm: "sebelum",
  lg: "lagi",
  dl: "dulu",
  td: "tadi",
  jml: "jumlah",
  dgn: "dengan",
  trus: "terus",
  gmn: "bagaimana",
  tu: "itu",
  tuh: "itu",
  mau: "ingin",
  pengen: "ingin",
  pingin: "ingin",
  tau: "tahu",
  ngga: "tidak",
  itik: "bebek",
  bebekk: "bebek",
  bebek2: "bebek",
  bebekan: "bebek",
  bebeknya: "bebek",
  bebekku: "bebek",
  bebekek: "bebek",
  bebk: "bebek",
  bebek2nya: "bebek",
  kodok: "katak",
  nyusul: "menyusul",
  nyusulnya: "menyusul",
  nyusulin: "menyusul",
  dateng: "datang",
  ngikut: "menyusul",
  masukin: "masuk",
  hingap: "hinggap",
  ikn: "ikan",
  burug: "burung",
  dtg: "datang",
  datng: "datang",
  msk: "masuk",
  nyampe: "sampai",
  mula2: "awal",
  sebelom: "sebelum",
  sblumnya: "sebelum",
  semula: "awal",
  duluan: "dulu",
  tadinya: "tadi",
  kolamnya: "kolam",
  dikolam: "di kolam",
  kekolam: "ke kolam",
  dikantong: "di kantong",
  kantung: "kantong",
  plastik: "kantong",
  keresek: "kantong",
  kresek: "kantong",
  bungkus: "kantong",
  toples: "stoples",
  toplesan: "stoples",
  distoples: "di stoples",
  ditoples: "di stoples",
  coklat: "cokelat",
  strawberry: "stroberi",
  strawberi: "stroberi",
  stoberi: "stroberi",
  stikeran: "stiker",
  sticker: "stiker",
  troly: "troli",
  trolly: "troli",
  trolii: "troli",
  gelasnya: "gelas",
  loyang: "baki",
  nampan: "baki",
  bekelnya: "bekal",
  bekel: "bekal",
  ditambahin: "ditambah",
  nambah: "tambah",
  tambahin: "tambah",
  nambahin: "tambah",
  kepotong: "dipotong",
  dipotongin: "dipotong",
  motong: "memotong",
  kebeli: "dibeli",
  dibeliin: "dibeli",
  dipinjem: "dipinjam",
  minjem: "pinjam",
  dipinjemin: "dipinjam",
  balikin: "kembali",
  dibalikin: "kembali",
  dikembaliin: "kembali",
  minjam: "pinjam",
  dimakanin: "dimakan",
  ml: "mililiter",
  cm: "sentimeter",
  ltr: "liter",
  mengembalikan: "kembali",
  dibagiin: "dibagi",
  ngisi: "mengisi",
  kulkas: "lemari es",
  temperatur: "suhu",
  gundu: "kelereng",
  love: "hati",
  jantung: "hati",
  hatinya: "hati",
  bintangnya: "bintang",
  star: "bintang",
  berbintang: "bintang",
  berhati: "hati",
  nggakkk: "tidak",
  ga: "tidak",
  nggak: "tidak",
  gak: "tidak",
  enggak: "tidak",
  jgn: "jangan",
};
function clean(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[⭐🌟★☆]/gu, " bintang ")
    .replace(/[♥❤♡💛💗💕]/gu, " hati ")
    .replace(/%/g, " persen ")
    .replace(/°/g, " derajat ")
    .replace(/([a-z]{3,})2\b/g, "$1")
    .replace(/([a-z])\1{2,}/g, "$1")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => {
      const basic = w.length > 5 ? w.replace(/nya$/, "") : w;
      return Object.hasOwn(variants, w)
        ? variants[w]!
        : Object.hasOwn(variants, basic)
          ? variants[basic]!
          : basic;
    })
    .join(" ")
    .replace(/\bmula mula\b/g, "awal")
    .replace(/\bke ([1-5])\b/g, "ke$1");
}

const start = /\b(awal|dulu|pertama|mula|semula|tadi|sebelum|sebelumnya|asal|mulai|mula2)\b/;
const extra = /tambah|lagi|baru|lebih|[sy]usul/;
const figures =
  /\b(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|ribu|setengah|separuh)\b|\d/;
const interest =
  /\b(berapa|seberapa|kapankah|kapan|bilangin|sebutkan|kasih tahu|beri tahu|beritahu|ingin tahu|tanya|nanya|minta tahu)\b/;
const goal =
  /\b(hasil|sisa|bersisa|tersisa|akhir|sekarang|jawab|jawaban|total|semua|semuanya|keseluruhan|seluruh|seluruhnya|gabungan|jadi|jadinya|jumlahkan|akhirnya)\b/;

// Lists describe meanings, not model sentences. Split the original collection
// from a later event even when the same noun occurs in both.
type Match = RegExp | ((s: string) => boolean);
type Vocabulary = {
  target: RegExp;
  opening: Match;
  change: Match;
  other: RegExp;
  final?: RegExp;
};
function story(target: RegExp, opening: Match, change: Match, other: RegExp, final?: RegExp): Vocabulary {
  return { target, opening, change, other, final };
}
const arrive = /[sy]usul|datang|masuk|tiba|baru|sampai|gabung|nambah|tambah|nyebur/;
const sold = /jual|beli|laku|dibayar|diborong/;
const eaten = /makan|habis|santap/;
const cut = /[pm]otong|gunting|pangkas/;
const topping = /selai|stroberi/;
const dairy = /tuang|tambah|isi lagi|baru|tambahan/;
const vocab: Record<string, Vocabulary> = {
  menghitung: story(
    /\bbebek\b/,
    (s) =>
      /sebelum/.test(s) ||
      ((start.test(s) || /sudah ada|sudah di|di kolam|dalam kolam|berenang/.test(s)) && !arrive.test(s)),
    (s) => arrive.test(s) && !/sebelum/.test(s),
    /katak/,
  ),
  menjumlah: story(
    /\bikan\b/,
    /kantong|bungkusan|\btas\b|masuk (ke )?akuarium|dimasukkan ke akuarium/,
    /stoples|pindah|keluar|diambil|dipindah/,
    /siput|keong/,
  ),
  mengurangi: story(
    /burung/,
    (s) =>
      !/pergi|terbang|keluar/.test(s) &&
      (/sebelum/.test(s) ||
        ((start.test(s) || (/di dahan|di ranting|di pohon|di sarang/.test(s) && !/hinggap/.test(s))) &&
          !/baru|datang|mendarat/.test(s))),
    (s) =>
      (!start.test(s) || /baru|datang|mendarat/.test(s)) &&
      !/sebelum/.test(s) &&
      /hinggap|datang|kembali|tiba|baru|mendarat|ganti|gabung/.test(s),
    /kupu/,
    /masih|tinggal/,
  ),
  membandingkan: story(
    /sendok|mangkuk|es krim/,
    (s) => /sendok/.test(s) && !/perlu|kurang|harus|butuh|lagi|untuk/.test(s),
    (s) => /mangkuk|es krim/.test(s) && /pesan|baru|datang|tambah|susul|lagi/.test(s),
    /jus|gelas/,
    /kurang|butuh|perlu/,
  ),
  bangun: story(
    /bendera|pita|tiang/,
    (s) => /bendera/.test(s) && /sisi|tepi|pinggir/.test(s),
    (s) => /pita/.test(s) && /tiang|tongkat|batang/.test(s),
    /stiker/,
  ),
  "nilai-tempat": story(
    /pensil/,
    /lepas|satuan|ecer|sendiri|terpisah|satu satu|di luar|tanpa ikat/,
    sold,
    /buku/,
  ),
  "tambah-puluhan": story(
    /\bbuku\b/,
    /troli|gerobak|datang|masuk|diantar|dikirim|dibawa|kiriman/,
    /[pm]injam|keluar|dipakai/,
    /pensil/,
  ),
  "kurang-puluhan": story(
    /\bbuku\b/,
    /troli|gerobak|keluar|dibawa|diambil|[pm]injam/,
    /kembali|balik|pulang|dikembali/,
    /pensil/,
  ),
  waktu: story(
    /roti|oven/,
    (s) =>
      /keluar|diangkat|keluarin|selesai|matang|masak|dikeluarkan|dikeluarin/.test(s) &&
      !/dingin|lamanya|berapa lama/.test(s),
    (s) => /roti/.test(s) && /dingin|sejuk/.test(s) && !/masuk|jam berapa roti dingin/.test(s),
    /susu/,
    /mulai.*dingin|masuk.*dingin/,
  ),
  panjang: story(/\bpita\b/, start, (s) => cut.test(s) && !start.test(s), /tali|biru/, /tinggal/),
  perkalian: story(
    /\broti\b/,
    (s) => /baki/.test(s) && !/berapa (buah )?baki/.test(s) && !sold.test(s),
    sold,
    /jus|minuman/,
  ),
  pembagian: story(
    /jeruk/,
    (s) => start.test(s) || /ingin dibagi|akan dibagi|yang dibagi/.test(s),
    (s) => extra.test(s) && !start.test(s),
    /apel/,
    /per piring|setiap piring|tiap piring/,
  ),
  pecahan: story(
    topping,
    (s) => start.test(s) || (/sudah|berselai|ada selai|teroles/.test(s) && !extra.test(s)),
    (s) => extra.test(s) && !start.test(s),
    /madu/,
  ),
  keliling: story(
    /bingkai|foto|simpul|pita/,
    (s) => /bingkai|foto/.test(s) && /bawah|lebar|alas|mendatar|horisontal|horizontal/.test(s),
    /simpul|ikatan|mengikat|dasi/,
    /gantung|tali/,
    /keliling|mengelilingi/,
  ),
  diagram: story(
    /jus|gelas|jual/,
    /pagi/,
    (s) => /siang/.test(s) && /tambah|baru|lagi|susul|pesanan/.test(s),
    /sore/,
    /selisih|beda/,
  ),
  "pecahan-senilai": story(
    /cokelat/,
    (s) => start.test(s) || (/perempat|sudah|bercokelat|dihias/.test(s) && !eaten.test(s)),
    (s) => eaten.test(s) && !start.test(s),
    /stroberi/,
  ),
  luas: story(
    /stiker|petak/,
    (s) => /baris|deret/.test(s) && !/tiap|per baris|sebaris|satu baris|dalam baris/.test(s),
    /lepas|copot|jatuh|hilang|diambil|dilepas/,
    /bulat|bundar|lingkaran/,
    /luas .*masih/,
  ),
  sudut: story(
    /belok|putar/,
    (s) => /siku|kali|awal|sebelum/.test(s) && !extra.test(s),
    (s) =>
      /sepeda|dito|derajat/.test(s) && /baru|lagi|tambah|berikut|terakhir/.test(s) && !/berapa kali/.test(s),
    /mobil/,
  ),
  faktor: story(
    /kancing/,
    (s) => start.test(s) || /belum disusun|yang disusun/.test(s),
    (s) => /baris|deret/.test(s) && /pesan|diminta|dibeli|butuh/.test(s),
    /manik/,
    /tiap baris|per baris/,
  ),
  satuan: story(
    /tali|jemuran/,
    (s) => start.test(s) || (/panjang|meter/.test(s) && !cut.test(s)),
    (s) => /potong|bagian|dibagi|ruas/.test(s) && !start.test(s) && !/panjang|meter|cm/.test(s),
    /kado|pita/,
    /tiap potong|per potong|satu potong|setiap potong/,
  ),
  desimal: story(
    /\bsusu\b/,
    (s) => start.test(s) || (/sudah di|sudah ada/.test(s) && !dairy.test(s)),
    (s) => dairy.test(s) && !start.test(s),
    /jus/,
  ),
  "tambah-pecahan": story(/jeruk|stroberi/, /jeruk/, (s) => /stroberi/.test(s) && eaten.test(s), /cokelat/),
  volume: story(
    /balok|kotak|lapis|kubus/,
    (s) => /lapis|tingkat|tumpuk/.test(s) && !/tiap lapis|per lapis/.test(s),
    (s) => /kotak|dus/.test(s) && /balok|kubus/.test(s) && !/lapis|tingkat|tiap kotak|per kotak/.test(s),
    /bola/,
    /volume/,
  ),
  persen: story(
    /wortel/,
    (s) => start.test(s) && !/persen/.test(s),
    (s) => extra.test(s) && !start.test(s) && !/petak/.test(s),
    /jagung/,
  ),
  "rata-rata": story(
    /kelereng/,
    /tengah|kedua|nomor dua/,
    /hadiah|tambah|bonus|diberi|dapat|dikasih/,
    /pensil/,
    /rata rata|setelah dibagi/,
  ),
  perbandingan: story(
    /gelas|jeruk/,
    (s) => /gelas/.test(s) && /rani|buat|bikin|ingin|perlu|butuh/.test(s),
    (s) => /jeruk/.test(s) && /milik|punya|sudah ada|tersedia|disimpan|sudah dibeli/.test(s),
    /apel/,
    /harus dibeli|perlu dibeli|masih kurang/,
  ),
  diskon: story(
    /\btas\b|pensil/,
    (s) =>
      /\btas\b/.test(s) &&
      !/setelah|sesudah|sudah didiskon|sudah kena diskon/.test(s) &&
      (/sebelum|awal/.test(s) || !/kena diskon|didiskon|potongan/.test(s)),
    /pensil/,
    /buku/,
    /bayar|diskon berapa persen|berapa persen/,
  ),
  "bilangan-negatif": story(
    /suhu|derajat|lemari es/,
    start,
    (s) => /naik|kenaikan|hangat|bertambah/.test(s) && !start.test(s),
    /kelas|sekolah/,
    /sesudah|setelah/,
  ),
  "urutan-operasi": story(
    /kotak|apel|bekal/,
    (s) =>
      /kotak|dus/.test(s) &&
      /bekal|makan|buah/.test(s) &&
      !/tiap|masing|per kotak|satu kotak|setiap|apel/.test(s),
    (s) => /apel/.test(s) && eaten.test(s),
    /roti/,
  ),
  median: story(
    /pelari|waktu|detik|bima|ikat kepala/,
    /pelari/,
    (s) => /bima|ikat kepala/.test(s) && /lambat|lebih lama|beda|selisih|tertinggal|tambahan/.test(s),
    /kacamata|kaca mata/,
    /median|^berapa (detik )?waktu bima$/,
  ),
};

function matches(rule: Match, s: string) {
  return typeof rule === "function" ? rule(s) : rule.test(s);
}
function readClause(q: DetectiveQuestion, raw: string): Reading {
  // Keep the question when the child introduces it with a stated quantity.
  const lead = raw.match(/^([^?!.]+)[.,!]\s*(.+)$/u);
  const clause =
    lead && !interest.test(clean(lead[1]!)) && interest.test(clean(lead[2]!)) && figures.test(clean(lead[1]!))
      ? lead[2]!
      : raw;
  const s = clean(clause)
    .replace(/\btanpa diskon\b/g, "sebelum diskon")
    .replace(/\btanpa ikatan\b/g, "lepas");
  const { lessonId: id, clues } = q;
  const rule = vocab[id]!;
  const issue = (issue: Clarify): Reading => ({ issue });
  if (!s) return issue("subject");
  if (s === clean(factsFor(q).ask) || goal.test(s) || rule.final?.test(s)) return issue("result");
  if (
    /\b(tidak|jangan|bukan|atau|tanpa|belum tentu|salah|gimana|apakah|kenapa|mengapa|dimana|bagaimana)\b/.test(
      s,
    )
  )
    return issue("unknown");
  const counted = s.replace(/\b(satu|1) (baki|kotak|piring)\b/g, "$2").replace(/\bsatu satu\b/g, "satuan");
  const ordinal = id === "median" && /pelari/.test(s);
  if (figures.test(ordinal ? counted.replace(/\b(?:ke|nomor )?[1-5]\b/, "") : counted))
    return issue("number");
  // "Warna tas apa?" and "ikan di kantong" are not requests for a quantity.
  if (/\b(siapa|warna|jenis|bahan|berat|merk|nama|benar|betul|mungkin|dimana)\b/.test(s))
    return issue("unknown");
  if (
    !interest.test(s) &&
    !(/[?？]/.test(raw) && /jumlah|banyak|harga|waktu|lama|isi|panjang|lebar|suhu|ukuran|besar/.test(s))
  )
    return issue("request");
  if (/\b(kilogram|gram|kilometer|mililiter|kg|menit)\b/.test(s)) return issue("unknown");
  if (/\bliter\b/.test(s) && id !== "desimal") return issue("unknown");
  if (/\bpersen\b/.test(s) && id !== "persen" && id !== "diskon") return issue("unknown");
  if (/\bderajat\b/.test(s) && id !== "sudut" && id !== "bilangan-negatif") return issue("unknown");
  if (/\bdetik\b/.test(s) && id !== "median") return issue("unknown");
  if (/\b(sentimeter|meter)\b/.test(s) && !["panjang", "keliling", "satuan"].includes(id))
    return issue("unknown");
  if (/\b(jam|pukul)\b/.test(s) && id !== "waktu") return issue("unknown");
  if (/\b(harga|rupiah|biaya|rp)\b/.test(s) && id !== "diskon") return issue("unknown");
  if (/\b(kapan|kapankah)\b/.test(s) && id !== "waktu") return issue("unknown");
  if (/^(ada |yang )?(berapa|jumlah|banyak)( (ya|sih|itu|ini|ada|jumlah|banyak))*$/.test(s))
    return issue("subject");
  const team = clues.mode === "teams";
  const star = /\bbintang\b/.test(s),
    heart = /\bhati\b/.test(s);
  if ((star && heart) || (!team && (star || heart))) return issue("unknown");
  const target = rule.target.test(s);
  const other = rule.other.test(s);
  if (other) {
    if (team || (target && (matches(rule.opening, s) || matches(rule.change, s)))) return issue("unknown");
    return { part: "other" };
  }
  if (!target) return issue("unknown");
  if (ordinal && !matches(rule.change, s)) {
    const number = s.match(/\b(?:ke|nomor )?([1-5])\b/)?.[1];
    const name = ["pertama", "kedua", "ketiga", "keempat", "kelima"].findIndex((n) => s.includes(n));
    const index = number ? Number(number) - 1 : name;
    const blank = q.model.values.indexOf(q.expected);
    if (star || heart) return issue("unknown");
    if (index < 0) return issue("detail");
    return { part: (s.includes("kanan") ? 4 - index : index) === blank ? "opening" : "known" };
  }
  const first = matches(rule.opening, s),
    change = matches(rule.change, s);
  if (first && change) return issue("separate");
  if (first) return star || heart ? issue("detail") : { part: "opening" };
  if (!change) return issue("detail");
  if (team && !star && !heart) return issue("team");
  if (team && (star ? "bintang" : "hati") !== clues.badge) return { part: "other" };
  return { part: "change" };
}

export type WordReply = { lines: Exchange[] } | { notice: Exclude<WordNotice, "early"> };
export const maxQuestionLength = 180;

// Two independently understandable questions may be sent together. Check
// both before disclosing either fact. Never pick a meaning from what is missing.
export function replyToWords(story: Mystery, asked: Needed[], text: string): WordReply {
  const question = text.trim();
  if (!question || question.length > maxQuestionLength) return { notice: "unknown" };
  const parts = question.split(
    /(?:\s+(?:dan|lalu|terus|serta|sama)\s+(?=(?:ada |yang )?(?:b[e]?r[a]?p|brp|ada berapa))|(?<=\?)\s*(?:dan\s+|lalu\s+)?(?=[\p{L}\d]))/iu,
  );
  if (parts.length > 2) return { notice: "separate" };
  const lines: Exchange[] = [];
  for (const clause of parts) {
    if (/\b(dan|serta|lalu|atau|terus)\b/i.test(clause)) return { notice: "separate" };
    const parsed = readClause(story.q, clause);
    if ("issue" in parsed) return { notice: parts.length > 1 ? "separate" : parsed.issue };
    const { part } = parsed;
    const decision = inspect(story, asked, part);
    if (decision !== "reveal" || part === "other" || part === "known") {
      if (parts.length > 1) return { notice: "separate" };
      if (story.missing.length === asked.length && decision === "unused") return { notice: "enough" };
      return { notice: decision === "unused" ? "unused" : "shown" };
    }
    if (lines.some((x) => x.part === part)) return { notice: "separate" };
    lines.push({ part, question: clause.trim() });
  }
  return { lines };
}
