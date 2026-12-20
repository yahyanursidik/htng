import type { DetectiveQuestion } from "../src/learning/detective-story";
import type { Needed } from "../src/learning/missing-story";

// Independent phrasings for browser and component checks. None of these
// sentences is shipped to the child or consulted by the interpreter.
const requests: Record<string, [[string, string], [string, string]]> = {
  menghitung: [
    ["Di kolam tadi ada brp itik ya", "Bebek di kolam awalnya ada berapa?"],
    ["Itik yg nyusul ada brapa", "Berapa bebek baru yang datang ke kolam?"],
  ],
  menjumlah: [
    ["Ikan di plastik ada brp", "Tolong kasih tahu jumlah ikan di kantung?"],
    ["Ikan yang ke toples ada berapa ya?", "Berapa ikan yg keluar dari akuarium"],
  ],
  mengurangi: [
    ["Burung di pohon mula-mula ada brp", "Tadi ada berapa burung di dahan?"],
    ["Berapa burung yang baru mendarat?", "Yg hinggap berapa burung ya"],
  ],
  membandingkan: [
    ["Sendoknya ada berapa", "Aku mau tahu jumlah sendok."],
    ["Berapa mangkuk es krim baru", "Pesanan yang datang ada berapa mangkuk?"],
  ],
  bangun: [
    ["Benderanya punya berapa sisi", "Ada brp sisi di bendera?"],
    ["Tiang butuh berapa pita?", "Pita di tiang ada berapa ya"],
  ],
  "nilai-tempat": [
    ["Pensil satuannya berapa", "Ada brp pensil lepas?"],
    ["Nia beli berapa pensil?", "Pensil yg laku ada brp"],
  ],
  "tambah-puluhan": [
    ["Yang di troli ada brp buku?", "Buku baru yang masuk berapa"],
    ["Anak anak pinjam berapa buku", "Buku yg dipinjem brp ya?"],
  ],
  "kurang-puluhan": [
    ["Berapa buku di gerobak?", "Buku yang dibawa keluar ada berapa"],
    ["Buku yang balik berapa", "Anak-anak mengembalikan berapa buku?"],
  ],
  waktu: [
    ["Jam berapa rotinya matang", "Kapan roti dikeluarkan dari oven?"],
    ["Berapa lama roti sampai dingin?", "Roti perlu brp jam buat dingin"],
  ],
  panjang: [
    ["Pita merah awalnya berapa cm", "Sebelum digunting berapa panjang pita?"],
    ["Ayu memotong pita berapa cm", "Pita yang kepotong berapa sentimeter?"],
  ],
  perkalian: [
    ["Satu nampan isinya berapa roti?", "Ada brp roti per loyang"],
    ["Roti yang laku ada berapa", "Orang beli berapa roti?"],
  ],
  pembagian: [
    ["Awalnya ada berapa jeruk", "Jumlah jeruk sebelum dibagi?"],
    ["Jeruk tambahannya berapa?", "Piring biru dapat berapa jeruk lagi"],
  ],
  pecahan: [
    ["Awal ada brp bagian berselai", "Berapa yang sudah pakai selai?"],
    ["Berapa bagian ditambah selai", "Yang dikasih selai lagi berapa bagian?"],
  ],
  keliling: [
    ["Sisi bawah foto berapa cm?", "Lebar bingkai fotonya brp"],
    ["Simpulnya pakai berapa cm pita", "Berapa panjang pita buat simpul?"],
  ],
  diagram: [
    ["Pagi tadi berapa gelas jus yang laku", "Jus pagi ada brp?"],
    ["Berapa gelas jus tambahan siang tadi", "Jus yang baru dijual siang ada berapa?"],
  ],
  "pecahan-senilai": [
    ["Awalnya yang coklat ada berapa bagian?", "Ada berapa perempat kue cokelat"],
    ["Kue coklat dimakan berapa bagian", "Berapa potong bercokelat yang habis?"],
  ],
  luas: [
    ["Stikernya ada berapa baris?", "Ada brp deret stiker petak"],
    ["Stiker yang copot berapa", "Berapa petak yang jatuh?"],
  ],
  sudut: [
    ["Tadi sepeda belok siku-siku berapa kali", "Sudah berapa kali berbelok?"],
    ["Dito belok lagi berapa derajat", "Belokan sepeda yang baru brp derajat?"],
  ],
  faktor: [
    ["Kancingnya semula ada berapa?", "Sebelum disusun ada brp kancing"],
    ["Orang pesan berapa baris kancing?", "Kancing yang diminta berapa deret"],
  ],
  satuan: [
    ["Panjang tali jemuran semula berapa", "Sebelum digunting talinya berapa meter?"],
    ["Talinya dibagi berapa bagian?", "Ada brp potong tali"],
  ],
  desimal: [
    ["Susu di gelas awalnya berapa liter?", "Ada brp liter susu mula mula"],
    ["Berapa liter susu dituang lagi", "Susunya ditambah berapa?"],
  ],
  "tambah-pecahan": [
    ["Kue yang ada jeruknya berapa bagian?", "Berapa potong yang berhias jeruk"],
    ["Berapa bagian stroberi dimakan", "Kue strawberry yang dimakan brp?"],
  ],
  volume: [
    ["Tiap kotak ada brp lapis", "Baloknya berapa lapisan per kotak?"],
    ["Ada brp kotak balok", "Kotak berisi kubus ada berapa?"],
  ],
  persen: [
    ["Wortel mula mula berapa petak?", "Brp petak wortel di awal"],
    ["Berapa persen tambahan wortel?", "Wortel ditanam lagi brp persen"],
  ],
  "rata-rata": [
    ["Gundu anak tengah berapa?", "Yang di tengah pegang berapa kelereng"],
    ["Berapa kelereng yang dikasih", "Hadiah kelerengnya brp?"],
  ],
  perbandingan: [
    ["Rani mau bikin berapa gelas?", "Brp gelas yang akan dibuat"],
    ["Rani punya berapa jeruk", "Sudah ada berapa jeruk milik Rani?"],
  ],
  diskon: [
    ["Tasnya berapa rupiah sebelum diskon?", "Berapa harga asli tas"],
    ["Pensil harganya brp", "Beli pensil berapa rupiah?"],
  ],
  "bilangan-negatif": [
    ["Suhu kulkas semula berapa?", "Tadi berapa derajat suhu lemari es"],
    ["Suhu kulkas naik berapa derajat", "Berapa derajat kenaikannya?"],
  ],
  "urutan-operasi": [
    ["Bekalnya berapa kotak?", "Berapa kotak buah yang dibawa"],
    ["Berapa apel yang habis", "Anak-anak makan berapa apel?"],
  ],
  median: [
    ["Berapa detik pelari ke-@", "Pelari nomor @ waktunya berapa ya?"],
    ["Bima lebih lambat berapa detik?", "Yang pakai ikat kepala berapa detik lebih lama"],
  ],
};

export function childRequest(q: DetectiveQuestion, part: Needed, second = false) {
  const question = requests[q.lessonId]![part === "opening" ? 0 : 1][second ? 1 : 0].replace(
    "@",
    String(q.model.values.indexOf(q.expected) + 1),
  );
  return part === "change" && q.clues.mode === "teams" ? "Yang " + q.clues.badge + ", " + question : question;
}
