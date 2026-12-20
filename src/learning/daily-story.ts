import type { Question } from "./curriculum/engine";
import { numeral } from "./curriculum/story";
import { denominatorFor } from "./open-practice";

// The two captions accompany successive picture frames. Facts describe
// the same evidence for assistive technology, without the operation or result.
export function dailyStory(q: Question) {
  const [a = 0, b = 0, c = 0] = q.model.values;
  const end = q.model.firstAddend ?? 0;
  const rp = (x: number) => "Rp" + x.toLocaleString("id-ID");
  const card = (
    title: string,
    first: string,
    then: string,
    ask: string,
    facts: string,
    label: string,
    unit = "",
  ) => ({ title, first, then, ask, facts, label, unit });
  switch (q.lessonId) {
    case "menghitung":
      return card(
        "Di kolam",
        "Nia mencari bebek di kolam.",
        a === 9 ? "Bebek berenang bersama." : "Ada katak juga di air.",
        "Ada berapa bebek?",
        "Di air ada " + Array.from({ length: 9 }, (_, i) => (i < a ? "bebek" : "katak")).join(", ") + ".",
        "bebek di kolam",
      );
    case "menjumlah":
      return card(
        "Ikan baru",
        "Ikan Dito ada di akuarium.",
        "Ikan dari kantong ikut masuk.",
        "Berapa ikan sekarang?",
        `Ada ${a} ikan di akuarium. ${b} ikan masuk dari kantong.`,
        "ikan di akuarium",
      );
    case "mengurangi":
      return card(
        "Burung terbang",
        "Burung hinggap di dahan.",
        "Beberapa burung terbang pergi.",
        "Berapa yang masih di dahan?",
        `Semula ada ${a} burung. ${b} terbang pergi.`,
        "burung di dahan",
      );
    case "membandingkan":
      return card(
        "Kedai es krim",
        "Mira menyiapkan es krim.",
        "Tiap mangkuk perlu satu sendok.",
        "Kurang berapa sendok?",
        `Ada ${b} mangkuk es krim dan ${a} sendok.`,
        "sendok lagi",
      );
    case "bangun":
      return card(
        "Bendera kelas",
        "Bima membuat bendera.",
        "Satu pita untuk tiap sisi.",
        "Perlu berapa pita?",
        `Bendera berbentuk ${a === 3 ? "segitiga" : a === 4 ? "persegi panjang" : "segi lima"}.`,
        "pita untuk bendera",
      );
    case "nilai-tempat":
      return card(
        "Toko pensil",
        "Isi satu pak sepuluh pensil.",
        "Ada juga pensil lepas.",
        "Berapa pensil semuanya?",
        `Ada ${a} pak berisi sepuluh dan ${b} pensil lepas.`,
        "pensil",
      );
    case "tambah-puluhan":
      return card(
        "Buku datang",
        `Ada ${a} buku di rak.`,
        `${b} buku dari troli masuk ke rak.`,
        "Ada berapa buku di rak?",
        `Ada ${a} buku. ${b} buku masuk.`,
        "buku di rak",
      );
    case "kurang-puluhan":
      return card(
        "Buku dipinjam",
        `Ada ${a} buku di rak.`,
        `${b} buku dibawa ke kelas.`,
        "Berapa buku yang tertinggal?",
        `Dari ${a} buku di rak, ${b} keluar.`,
        "buku di rak",
      );
    case "waktu":
      return card(
        "Di dapur",
        `Roti masuk oven pukul ${a}.00.`,
        `Roti keluar pukul ${b}.00.`,
        "Berapa jam di oven?",
        `Jam mulai ${a}.00, jam selesai ${b}.00.`,
        "di oven",
        "jam",
      );
    case "panjang":
      return card(
        "Pita kado",
        "Ayu mengukur pita kado.",
        "Ujung pita mulai di angka 2.",
        "Berapa panjang pitanya?",
        `Pada penggaris, pita mulai di 2 cm dan berakhir di ${a + 2} cm.`,
        "panjang pita",
        "cm",
      );
    case "perkalian":
      return card(
        "Toko roti",
        `Satu baki berisi ${b} roti.`,
        "Semua baki terisi sama banyak.",
        "Ada berapa roti?",
        `Ada ${a} baki, masing-masing berisi ${b} roti.`,
        "roti di toko",
      );
    case "pembagian":
      return card(
        "Bekal jeruk",
        `Ada ${a} jeruk untuk bekal.`,
        "Isi tiap piring harus sama.",
        "Berapa jeruk di satu piring?",
        `Ada ${a} jeruk untuk ${a / q.expected} piring yang sama banyak.`,
        "jeruk per piring",
      );
    case "pecahan":
      return card(
        "Roti selai",
        "Roti dibagi empat sama besar.",
        "Ayu mengoles selai stroberi.",
        "Berapa bagian yang berselai?",
        `Dari empat bagian, ${b - a} polos. Sisanya berselai.`,
        "roti berselai",
      );
    case "keliling":
      return card(
        "Bingkai foto",
        "Rani menghias foto.",
        "Pita menutup seluruh tepinya.",
        "Berapa panjang pita?",
        `Foto persegi panjang berukuran ${a} cm dan ${b} cm. Pita tepat satu putaran.`,
        "pita",
        "cm",
      );
    case "diagram":
      return card(
        "Jus di kantin",
        "Setiap gelas terjual diberi tanda.",
        "Lihat penjualan pagi dan siang.",
        "Siang lebih banyak berapa?",
        `Pagi terjual ${a} gelas. Siang terjual ${b} gelas.`,
        "gelas lebih banyak",
      );
    case "pecahan-senilai":
      return card(
        "Kue lapis",
        `${a} dari 4 potong diberi cokelat.`,
        "Tiap potong dibelah dua lagi.",
        "Berapa bagian yang bercokelat?",
        `Semula ${a} dari 4 bagian bercokelat. Sekarang ada 8 potong sama besar.`,
        "kue bercokelat",
      );
    case "luas":
      return card(
        "Sampul buku",
        "Nia menempel stiker pada buku.",
        "Satu stiker menutup 1 cm².",
        "Berapa luas yang tertutup?",
        `Deretan stiker berbentuk persegi panjang, ${a} kolom dan ${b} baris. Setiap stiker satu sentimeter persegi.`,
        "tertutup stiker",
        "cm²",
      );
    case "sudut":
      return card(
        "Bersepeda",
        "Dito mengayuh sepeda.",
        "Ia selalu belok kanan.",
        "Berapa derajat ia berbelok?",
        `Dito membelok siku-siku ke kanan ${b} kali.`,
        "putaran",
      );
    case "faktor":
      return card(
        "Kancing baju",
        `Ibu menyiapkan ${a} kancing.`,
        "Setiap baris sama banyak.",
        "Berapa kancing tiap baris?",
        `Ada ${a} kancing untuk ${a / q.expected} baris yang sama banyak.`,
        "kancing per baris",
      );
    case "satuan":
      return card(
        "Tali jemuran",
        "Ibu memasang tali jemuran.",
        "Setiap ruas panjangnya 1 meter.",
        "Berapa sentimeter tali ini?",
        `Tali terdiri dari ${a} ruas yang masing-masing satu meter.`,
        "tali",
        "cm",
      );
    case "desimal":
      return card(
        "Susu untuk kue",
        "Gelas ukur penuh berisi 1 liter.",
        "Ada sepuluh bagian sama besar.",
        "Berapa liter susu di gelas?",
        `Susu mengisi ${a} dari 10 bagian gelas satu liter.`,
        "susu",
        "L",
      );
    case "tambah-pecahan":
      return card(
        "Kue pesta",
        "Kue dibagi 12 sama besar.",
        "Ada hiasan stroberi dan jeruk.",
        "Berapa bagian berhiaskan buah?",
        `${a} bagian dengan stroberi, ${c} dengan jeruk, sisanya polos.`,
        "kue berhiaskan buah",
      );
    case "volume":
      return card(
        "Kotak mainan",
        "Satu balok kecil berukuran 1 cm³.",
        "Balok memenuhi kotak tanpa celah.",
        "Berapa volume isi kotaknya?",
        `Satu lapisan berisi ${a} kali ${b} kubus. Ada ${c} lapisan.`,
        "isi kotak",
        "cm³",
      );
    case "persen":
      return card(
        "Kebun sayur",
        "Ada empat petak sama luas.",
        "Sebagian ditanami wortel.",
        "Berapa persen ditanami?",
        `Dari empat petak, ${a} sudah ditanami wortel.`,
        "kebun ditanami",
      );
    case "rata-rata":
      return card(
        "Main kelereng",
        "Tiga teman membawa kelereng.",
        "Mereka ingin sama banyak.",
        "Berapa kelereng tiap anak?",
        `Mula-mula ada ${a}, ${b}, dan ${c} kelereng. Semuanya dibagikan merata.`,
        "kelereng per anak",
      );
    case "perbandingan":
      return card(
        "Es jeruk",
        `${a} gelas perlu ${b} jeruk.`,
        `Rani membuat ${c} gelas dengan rasa sama.`,
        "Perlu berapa jeruk?",
        `Untuk ${a} gelas perlu ${b} jeruk. Sekarang ingin ${c} gelas.`,
        "jeruk",
      );
    case "diskon":
      return card(
        "Tas baru",
        `Harga tas ${rp(q.model.basePrice!)}.`,
        "Toko memberi potongan 25%.",
        "Berapa yang dibayar?",
        `Harga tas ${rp(q.model.basePrice!)} sebelum diskon 25%.`,
        "dibayar",
      );
    case "bilangan-negatif":
      return card(
        "Di lemari es",
        `Suhu awal ${a}°C.`,
        `Suhunya turun ${a - b}°C.`,
        "Berapa suhu sekarang?",
        `Dari ${a} derajat Celsius turun ${a - b} derajat.`,
        "suhu akhir",
        "°C",
      );
    case "urutan-operasi":
      return card(
        "Piknik kelas",
        `Satu kotak berisi ${end} apel dan ${b - end} jeruk.`,
        "Semua kotak berisi buah yang sama.",
        "Berapa buah seluruhnya?",
        `Ada ${a} kotak. Tiap kotak berisi ${end} apel dan ${b - end} jeruk.`,
        "buah untuk piknik",
      );
    case "median":
      return card(
        "Lomba lari",
        "Lima anak mencatat waktu lari.",
        "Urutkan dari waktu tersingkat.",
        "Berapa detik waktu di tengah?",
        `Catatan waktu dalam detik adalah ${q.model.values.join(", ")}.`,
        "waktu tengah",
        "detik",
      );
    default:
      throw new Error("Cerita belum tersedia untuk " + q.lessonId);
  }
}
export type DailyStory = ReturnType<typeof dailyStory>;

// A unit may be typed even when already printed beside the answer field.
export function withoutUnit(value: string, story?: DailyStory) {
  const s = value.trim();
  const suffix = story?.unit;
  return suffix && s.toLowerCase().endsWith(suffix.toLowerCase()) ? s.slice(0, -suffix.length).trim() : s;
}

export function dailyResult(q: Question, value = q.expected) {
  const story = dailyStory(q);
  if (q.lessonId === "diskon") return "Rp" + value.toLocaleString("id-ID");
  const d = denominatorFor(q.lessonId);
  const n = numeral(value).replace("-", "−");
  return (
    n +
    (d
      ? "/" + d
      : q.lessonId === "persen"
        ? "%"
        : q.lessonId === "sudut"
          ? "°"
          : story.unit
            ? " " + story.unit
            : "")
  );
}
