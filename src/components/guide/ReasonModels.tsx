import type { ReasonScene } from "./reason-scene";
import { places, adding, taking, multiply, share, factor, order } from "./GroupMethods";
import { clock, measure, tiles, angle, ruler, volume, walk } from "./MeasureMethods";
import { fraction, equivalent, decimal, joinParts, percent, price } from "./FractionMethods";
import { diagram, average, recipe, middle } from "./DataMethods";

// Keep aliases for the same action in one place. One method can be a distractor
// in a different topic, e.g. tracing the outline on an area question.
export function methodSketch(reason: string, scene: ReasonScene) {
  switch (reason) {
    case "Satu batang bernilai sepuluh. Satu kotak bernilai satu.":
      return places(scene, "tens");
    case "Sepuluh kotak jadi satu batang. Nilainya tetap.":
      return places(scene, "trade");
    case "Setiap puluhan hanya bernilai satu.":
    case "Satu puluhan hanya bernilai satu.":
      return places(scene, "one");
    case "Tukar letak puluhan dan satuan.":
      return places(scene, "swap");
    case "Pertukaran menambah sepuluh benda baru.":
      return places(scene, "extra");
    case "Gabungkan satuan. Ikat tiap sepuluh jadi satu puluhan.":
      return adding(scene, "bundle");
    case "Tulis kedua bilangan berdampingan.":
      return adding(scene, "side");
    case "Satuan boleh diabaikan.":
      return adding(scene, "ignore");
    case "Kurangi sesuai tempatnya. Buka satu puluhan kalau perlu.":
      return taking(scene, "open");
    case "Selalu kurangi angka besar dengan angka kecil.":
      return taking(scene, "reverse");
    case "Tambahkan kedua bilangan.":
      return taking(scene, "plus");
    case "Hitung lompatan jarum dari mulai sampai selesai.":
      return clock(scene, "jump");
    case "Lama kegiatan adalah angka jam selesai.":
      return clock(scene, "end");
    case "Jumlahkan kedua jam.":
      return clock(scene, "sum");
    case "Hitung kotak yang sama panjang dari ujung ke ujung.":
    case "Semua kotak sama panjang dan rapat.":
      return measure(scene, "touch");
    case "Celah antarunit ikut ditambahkan.":
      return measure(scene, "gaps");
    case "Hitung garis batas, bukan unitnya.":
      return measure(scene, "lines");
    case "Unit boleh berlainan panjang.":
    case "Ukuran unit tidak perlu sama.":
      return measure(scene, "uneven");
    case "Isi tiap kelompok dijumlahkan sebanyak jumlah kelompok.":
    case "Jumlahkan isi semua kelompok yang sama banyak.":
      return multiply(scene, "repeat");
    case "Jumlah kelompok cukup ditambah isi satu kelompok.":
    case "Tambahkan jumlah kelompok dengan isi satu kelompok.":
    case "Jumlah kelompok ditambah isi satu kelompok.":
      return multiply(scene, "both");
    case "Hanya satu kelompok dihitung.":
    case "Cukup hitung satu kelompok.":
    case "Hitung hanya isi satu kelompok.":
      return multiply(scene, "one");
    case "Seluruh benda dibagi sama banyak ke setiap kelompok.":
    case "Seluruh benda dibagi sama banyak, tanpa sisa.":
      return share(scene, "fair");
    case "Setiap wadah menerima semua benda.":
    case "Tiap kelompok mendapat seluruh benda.":
      return share(scene, "copy");
    case "Ambil satu benda untuk tiap kelompok saja.":
      return share(scene, "single");
    case "Kurangi total dengan banyak wadah.":
      return share(scene, "take");
    case "Pembilang menghitung bagian yang dipilih.":
    case "Angka atas menghitung bagian yang dipilih.":
      return fraction(scene, "part");
    case "Pembilang selalu menghitung semua bagian.":
      return fraction(scene, "whole");
    case "Hitung bagian tidak dipilih sebagai pembilang.":
    case "Pembilang menghitung bagian yang tidak dipilih.":
      return fraction(scene, "other");
    case "Keliling menjumlahkan panjang keempat sisi.":
    case "Luas sama dengan jumlah panjang tepi.":
    case "Luas hanya menjumlahkan panjang tepi.":
      return tiles(scene, "edge");
    case "Luas menghitung kotak satuan yang menutup permukaan.":
    case "Hitung semua ubin yang menutup lantai.":
    case "Keliling menghitung semua kotak di dalam.":
      return tiles(scene, "area");
    case "Hanya dua sisi dijumlahkan.":
      return tiles(scene, "two");
    case "Hitung hanya satu baris.":
      return tiles(scene, "row");
    case "Hitung garis di antara kotak saja.":
      return tiles(scene, "inside");
    case "Pasangkan dulu. Hitung kotak yang tidak punya pasangan.":
      return diagram(scene, "difference");
    case "Jumlahkan isi kedua batang.":
      return diagram(scene, "add");
    case "Lebar batang menentukan banyak benda.":
      return diagram(scene, "width");
    case "Belah tiap bagian jadi dua. Panjang yang dipilih tetap.":
    case "Setiap seperempat dibelah jadi dua perdelapan.":
      return equivalent(scene, "equal");
    case "Hanya penyebut diubah.":
    case "Ubah angka bawah saja.":
      return equivalent(scene, "denominator");
    case "Tambahkan empat pada pembilang.":
      return equivalent(scene, "plus");
    case "Satu putaran berisi empat sudut siku-siku.":
      return angle(scene, "quarter");
    case "Setiap bagian sama dengan satu putaran penuh.":
      return angle(scene, "full");
    case "Satu bagian putaran hanya sebesar satu derajat.":
      return angle(scene, "degree");
    case "Banyak baris dikali isi tiap baris memberi jumlah semula.":
      return factor(scene, "rows");
    case "Tambah banyak baris dengan isi satu baris.":
      return factor(scene, "plus");
    case "Boleh ada sisa benda.":
      return factor(scene, "left");
    case "Setiap meter memuat seratus sentimeter.":
      return ruler(scene, "hundred");
    case "Satu meter sama dengan sepuluh sentimeter.":
      return ruler(scene, "ten");
    case "Mengganti unit mengubah panjang bendanya.":
      return ruler(scene, "change");
    case "Satu bagian dari sepuluh sama besar bernilai 0,1.":
    case "Angka sesudah koma yang pertama menunjukkan persepuluhan.":
      return decimal(scene, "tenths");
    case "Pembilang ditulis sebagai bilangan utuh.":
      return decimal(scene, "whole");
    case "Persepuluhan ditulis sebagai perseratus.":
      return decimal(scene, "hundredths");
    case "Potongannya sama besar. Jumlahkan angka atas saja.":
      return joinParts(scene, "top");
    case "Pembilang dan penyebut sama-sama dijumlahkan.":
      return joinParts(scene, "both");
    case "Jumlahkan penyebut saja.":
      return joinParts(scene, "bottom");
    case "Banyak kubus satu lapisan dikalikan banyak lapisan.":
    case "Kubus dalam satu lapisan dikalikan banyak lapisan.":
      return volume(scene, "layers");
    case "Cukup hitung lapisan pertama.":
    case "Hitung satu lapisan saja tanpa tinggi.":
      return volume(scene, "base");
    case "Jumlahkan panjang, lebar, dan tinggi.":
    case "Jumlahkan ketiga ukuran saja.":
      return volume(scene, "add");
    case "Persen menyatakan banyak bagian per seratus.":
      return percent(scene, "hundred");
    case "Persen selalu menyatakan banyak bagian per sepuluh.":
      return percent(scene, "ten");
    case "Persen menghitung hanya bagian tidak dipilih.":
      return percent(scene, "other");
    case "Ratakan semua tumpukan. Jumlah benda tetap.":
    case "Jumlah semua nilai dibagi banyak data.":
      return average(scene, "level");
    case "Pilih tumpukan paling besar.":
    case "Gunakan hanya nilai terbesar.":
      return average(scene, "big");
    case "Jumlah semua data tanpa membagi.":
    case "Jumlahkan nilai tanpa membagi banyak data.":
      return average(scene, "add");
    case "Ulangi resep lengkap agar rasanya tetap sama.":
    case "Tiap gelas baru perlu dua sendok lagi.":
      return recipe(scene, "scale");
    case "Tambah jumlah gelas baru pada sirup awal.":
      return recipe(scene, "plus");
    case "Sendok tetap dua meskipun gelas bertambah.":
    case "Sirup tetap sama walau gelas bertambah.":
      return recipe(scene, "same");
    case "Tambahkan satu sendok per gelas.":
      return recipe(scene, "one");
    case "Harga akhir adalah harga awal dikurangi potongan.":
      return price(scene, "pay");
    case "Harga akhir sama dengan besar potongannya.":
      return price(scene, "cut");
    case "Diskon ditambahkan ke harga awal.":
      return price(scene, "add");
    case "Tiap langkah mundur mengurangi satu, juga setelah nol.":
    case "Setiap langkah ke kiri mengurangi satu, termasuk setelah nol.":
      return walk(scene, "left");
    case "Berhenti mengurangi ketika mencapai nol.":
    case "Bilangan berhenti berkurang ketika mencapai nol.":
      return walk(scene, "stop");
    case "Mundur selalu menambah nilai.":
      return walk(scene, "right");
    case "Tanda awal dihitung sebagai satu langkah.":
      return walk(scene, "start");
    case "Jumlahkan yang di dalam kurung dulu.":
      return order(scene, "first");
    case "Abaikan kurung dan kalikan hanya bilangan kedua.":
      return order(scene, "times");
    case "Jumlahkan semua bilangan tanpa perkalian.":
      return order(scene, "add");
    case "Urutkan data dahulu, lalu pilih nilai tengah.":
      return middle(scene, "sort");
    case "Pilih angka terbesar.":
      return middle(scene, "big");
    case "Jumlah semua data adalah median.":
      return middle(scene, "sum");
    case "Kalikan kedua banyaknya dengan faktor yang sama.":
      return multiply(scene, "repeat");
    default:
      return null;
  }
}
