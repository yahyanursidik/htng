import { factsFor, type DetectiveQuestion } from "./detective-story";
import { detail, type Subject } from "./missing-story";

// Short Indonesian questions are an alternative to pointing. Do not
// interpret a number, a vague noun, or several requests as one fact.
const cues: Record<string, [RegExp[], RegExp[]]> = {
  menghitung: [
    [/bebek|itik/, /awal|semula|di kolam|sudah ada/],
    [/bebek|itik/, /susul|datang|menyusul|masuk|tiba|baru/],
  ],
  menjumlah: [
    [/ikan/, /kantong|plastik|masuk/],
    [/ikan/, /toples|stoples|pindah|keluar/],
  ],
  mengurangi: [
    [/burung/, /awal|semula|pertama|tadi/],
    [/burung/, /datang|baru|tiba|mendarat/],
  ],
  membandingkan: [
    [/sendok/, /ada|sedia|awal|semula/],
    [/mangkuk|es krim/, /pesan|datang|baru|tambah/],
  ],
  bangun: [
    [/sisi|bentuk/, /bendera/],
    [/pita/, /tiang/],
  ],
  "nilai-tempat": [
    [/pensil/, /lepas|satuan/],
    [/pensil/, /beli|jual/],
  ],
  "tambah-puluhan": [
    [/buku/, /troli|datang|masuk/],
    [/buku/, /pinjam|keluar/],
  ],
  "kurang-puluhan": [
    [/buku/, /troli|keluar|dibawa/],
    [/buku/, /kembali|balik/],
  ],
  waktu: [
    [/roti|oven/, /keluar|selesai|matang/],
    [/roti/, /dingin/],
  ],
  panjang: [
    [/pita/, /semula|awal|sebelum/],
    [/pita/, /dipotong|terpotong|potongan/],
  ],
  perkalian: [
    [/roti/, /baki|loyang/],
    [/roti/, /jual|beli/],
  ],
  pembagian: [
    [/jeruk/, /sebelum|semula|awal|dibagi/],
    [/jeruk/, /tambah|baru|lagi/],
  ],
  pecahan: [
    [/selai/, /awal|semula|sudah/],
    [/selai/, /tambah|lagi|baru/],
  ],
  keliling: [[/foto|bingkai/, /bawah|lebar|panjang/], [/simpul/]],
  diagram: [
    [/pagi/, /jus|gelas/],
    [/siang/, /baru|tambah|lagi/],
  ],
  "pecahan-senilai": [
    [/cokelat|coklat/, /awal|semula|perempat/],
    [/cokelat|coklat/, /makan/],
  ],
  luas: [
    [/baris/, /stiker|petak/],
    [/stiker|petak/, /lepas|copot|jatuh/],
  ],
  sudut: [
    [/siku siku|sebelum/, /belok/],
    [/belok/, /baru|tambah/, /sepeda/],
  ],
  faktor: [
    [/kancing/, /awal|semula|sebelum/],
    [/baris/, /pesan/],
  ],
  satuan: [
    [/tali/, /meter|awal|semula|sebelum/],
    [/potong|bagian/, /tali|jemuran/],
  ],
  desimal: [
    [/susu/, /awal|semula|mula|sebelum/],
    [/susu/, /tuang|tambah|lagi/],
  ],
  "tambah-pecahan": [
    [/jeruk/, /bagian|hias/],
    [/stroberi|strawberi/, /makan/],
  ],
  volume: [[/lapis/], [/kotak/, /balok/]],
  persen: [
    [/wortel/, /awal|semula|sebelum/],
    [/wortel/, /lagi|baru|tambah/],
  ],
  "rata-rata": [
    [/kelereng/, /tengah/],
    [/kelereng/, /hadiah|tambah/],
  ],
  perbandingan: [
    [/gelas/, /rani|buat|baru/],
    [/jeruk/, /milik|punya|sudah/],
  ],
  diskon: [
    [/tas/, /harga/],
    [/pensil/, /harga/],
  ],
  "bilangan-negatif": [
    [/suhu/, /awal|semula|mula/],
    [/naik/, /suhu|derajat/],
  ],
  "urutan-operasi": [
    [/kotak/, /bekal/],
    [/apel/, /makan/],
  ],
  median: [[], [/bima/, /lambat|lama|selisih/]],
};
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function requestedSubject(q: DetectiveQuestion, request: string): Subject | undefined {
  const words = clean(request);
  if (!words || words.length > 130) return;
  for (const part of ["opening", "change", "other"] as const) {
    if (words === clean(detail(q, part).ask)) return part;
  }
  if (
    /\b(dan|atau|sisa|akhir|total|semuanya|bukan|tidak|jangan|berapa semuanya|sekarang|setelah)\b/.test(words)
  )
    return;
  if (
    q.lessonId === "median" &&
    words.includes("pelari") &&
    words.includes(String(q.model.values.indexOf(q.expected) + 1)) &&
    /detik|waktu/.test(words)
  )
    return "opening";
  if (/\d/.test(words)) return;
  const rules = cues[q.lessonId]!;
  const matches = rules.map((rule) => rule.length > 0 && rule.every((word) => word.test(words)));
  const { side, badge, mode } = q.clues;
  const other = factsFor(q).facts[1 - side]!;
  const same = mode === "teams";
  const target = words.includes(badge);
  const different = same ? words.includes(other.badge!) : words.includes(clean(other.name));
  if (same && target && different) return;
  if (different) {
    if (matches[0] || (!same && matches[1])) return;
    return "other";
  }
  if (matches[0] && matches[1]) return;
  if (matches[0]) return "opening";
  if (matches[1] && (!same || target)) return "change";
  return;
}
