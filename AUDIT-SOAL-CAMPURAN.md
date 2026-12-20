# Bisakah anak memilih cara menghitung ketika jenis soal berubah?

**Temuan awal**  
Setelah berhasil di **Gambar baru**, anak bisa menekan **Soal lain** dan tetap berlatih pada materi yang sama. Pilihan angka muncul lebih dulu. Anak bisa terus memakai cara sebelumnya tanpa menimbang apakah situasinya berubah. Dari alur tersebut, kita belum bisa menilai apakah anak dapat memilih caranya sendiri.

**Perubahan**  
Setelah anak memasangkan angka dan gambar dengan tepat pada pemeriksaan pertama tanpa bantuan, **Soal campuran** membuka tiga situasi. Anak melihat gambar, memilih satu dari tiga kartu cara, lalu melihat pilihan hasil. Anak bisa kembali ke kartu untuk mengubah pilihan sebelum menekan **Periksa**. Ketepatan pilihan baru ditampilkan saat pemeriksaan. **Soal lain** dan **Selesai** tetap tersedia.

## Tiga situasi dalam satu putaran

Contoh dari [Menghitung](http://127.0.0.1:4322/belajar/menghitung/) di layar 320 × 568 piksel. Panduan suara mati dan gerak dikurangi.

| 1. Penumpang turun | 2. Kursi penonton | 3. Penumpang naik |
| --- | --- | --- |
| ![Bus berisi tiga anak, empat turun, tujuh semula](docs/audit-sd/soal-campuran/pilih-cara.png) | ![Lima penonton dan empat kursi kosong](docs/audit-sd/soal-campuran/kursi.png) | ![Empat penumpang di dalam dan dua anak menuju bus](docs/audit-sd/soal-campuran/naik.png) |
| Panah keluar. Dari tujuh anak, empat turun. | Hanya anak yang duduk yang dihitung. Kursi kosong dilewati. | Panah masuk. Dua anak akan bergabung dengan empat anak di dalam. |

Pada soal terakhir, [pilihan angka](docs/audit-sd/soal-campuran/pilih-angka.png) baru muncul setelah anak memilih cara. Setelah diperiksa, [empat titik biru dan dua titik kuning](docs/audit-sd/soal-campuran/tepat.png) memperlihatkan mengapa hasilnya enam. Anak dapat memutar ulang peragaannya.

## Bila cara dan angka belum sama-sama tepat

| Anak memilih gabung dan menjawab 3 | Setelah dua kali salah memilih cara | Setelah anak memperbaiki sendiri pilihannya |
| --- | --- | --- |
| ![Bandingkan panah masuk dan keluar. Angka tiga tetap dicentang.](docs/audit-sd/soal-campuran/ubah-cara.png) | ![Tujuh titik, empat dicoret, tangan menunjukkan kartu yang sejalan](docs/audit-sd/soal-campuran/bantuan.png) | ![Gambar penumpang diikuti tujuh titik, empat dicoret dan tiga tersisa](docs/audit-sd/soal-campuran/bersama.png) |

- Jika satu bagian tepat, anak hanya memperbaiki bagian yang salah. Jika keduanya keliru, anak kembali memilih cara dahulu.
- Setelah kesalahan kedua pada bagian yang sama, peragaan bertahap muncul otomatis. Anak juga bisa membukanya lewat **Petunjuk**. Peragaan tidak menekan tombol jawaban.
- Menutup lalu membuka lagi latihan yang sama mempertahankan bantuan dan percobaan. Beralih soal membersihkan pilihan dan penunjuk lama.

## Membaca hasil

![Ringkasan dengan satu cara yang dibantu dan dua cara yang tepat sejak awal](docs/audit-sd/soal-campuran/hasil.png)

Centang **di samping kartu cara** berarti cara itu tepat sejak pemeriksaan pertama tanpa bantuan, meskipun anak kemudian harus memperbaiki angka. Lampu berarti ada bantuan atau perbaikan sebelum berhasil. Ikon di atas merangkum keseluruhan soal, termasuk angkanya. **Bisa sendiri!** hanya muncul saat ketiga cara dan ketiga angka tepat pada pemeriksaan pertama tanpa petunjuk.

[**Campuran lagi**](docs/audit-sd/soal-campuran/ulang.png) mengutamakan materi yang masih memerlukan bantuan. Materi yang kembali mendapat hasil hitung berbeda dan susunan soal berubah. Latihan tambahan ini bersifat opsional. Ringkasannya hanya tersedia pada kegiatan yang sedang dibuka dan tidak menambah nilai akun.

Jika ketiga soal selesai dengan cara dan hasil tepat sejak awal tanpa bantuan, tombol **Hitung sendiri** membuka [tiga soal tanpa kartu cara atau pilihan angka](AUDIT-HITUNG-SENDIRI.md).

## Cakupan kelas 1–6

Setiap putaran memuat materi asal dan dua materi dari kelas yang sama atau sebelumnya. Tiga soal meminta tiga keputusan berbeda. Kartu dapat memuat angka yang sudah diketahui, misalnya 43 dan 17. Nama operasi tidak ditampilkan sebagai judul soal. Gambar dan simbol pada kartu mewakili tindakan yang bisa dipilih.

| Kelas | Materi | Contoh keputusan |
| --- | --- | --- |
| 1 | Menghitung, tambah, kurang, membandingkan, sisi bangun | [Mengambil atau menggabungkan](docs/audit-sd/soal-campuran/pilih-cara.png) berdasarkan arah panah |
| 2 | Nilai tempat, tambah dan kurang puluhan, waktu, panjang | [Koin masuk ke celengan](docs/audit-sd/soal-campuran/tambah-puluhan.png) atau keluar |
| 3 | Perkalian, pembagian, pecahan, keliling, diagram | [Menghitung seluruh susunan bunga](docs/audit-sd/soal-campuran/perkalian.png) atau mencari banyak benda tiap kelompok |
| 4 | Pecahan senilai, luas, sudut, faktor, satuan | [Mengisi bidang atau menelusuri tepi](docs/audit-sd/soal-campuran/luas.png). [Mengikuti belokan robot](docs/audit-sd/soal-campuran/sudut.png) atau menghitung sisa putaran |
| 5 | Desimal, tambah pecahan, volume, persen, rata-rata | [Menentukan bagian yang harus dihitung](docs/audit-sd/soal-campuran/tambah-pecahan.png) ketika ada dua warna |
| 6 | Perbandingan, diskon, bilangan negatif, urutan operasi, median | [Mengulang pola dengan perbandingan tetap](docs/audit-sd/soal-campuran/perbandingan.png) atau sekadar menjumlahkan dua angka |

## Bukti teknis dan batas kesimpulan

- [Hasil per halaman](docs/audit-sd/soal-campuran/uji-soal-campuran.csv) mencakup 30 halaman Belajar, 14 Bermain dan 60 Contoh. Dari tiap halaman, skrip menyelesaikan **Coba sendiri**, **Gambar baru** dan tiga soal campuran. Kolom hasil mencatat tindakan skrip.
- Pada 312 soal, pengecekan mencakup tahap cara, angka dan pembahasan. Ringkasan juga diperiksa. Lima kondisi layar mencakup lebar 320, 375, 768 dan 1.366 piksel, serta lebar 375 dengan teks 200%. Pemeriksaan mencari isi yang terpotong secara horizontal dan tombol yang kurang dari 44 × 44 piksel. Layar pendek atau teks besar dapat memerlukan gulir vertikal.
- Uji terpisah menghitung orang dan membaca arah panah dari gambar bus, lalu memilih kartu tanpa mengambil kunci jawaban dari pembuat soal. Uji lain memeriksa pengulangan kesalahan, bantuan, buka ulang, fokus, dan putaran baru. Uji mematikan sintesis suara, memantau pemutaran audio serta permintaan narasi, dan membandingkan penyimpanan lokal.
- Pada contoh bus dengan animasi aktif dan teks 200%, uji papan ketik memilih cara dan angka yang salah dua kali. Kedua pilihan dikosongkan untuk dicoba lagi. Anak masih harus menekan sendiri kartu serta angkanya. Setelah dibantu, soal berikutnya terbuka tanpa penunjuk. Escape mengembalikan fokus ke tombol latihan.
- Dari tujuh Lab, tiga tahap Kebun, empat operasi Tabel Hitung dalam dua mode, serta empat contoh masing-masing di Kalkulator dan Bersusun, skrip memeriksa bahwa **Soal campuran** terbuka dengan tiga kartu cara dan tanpa pilihan angka.
- [Uji variasi](tests/components/MixedPractice.test.tsx) memakai 101 titik awal per materi. Uji memeriksa cakupan kelas, tiga cara berbeda, pilihan yang cocok, posisi tombol, serta perubahan angka dan urutan pada putaran berikutnya. Kasus seperti separuh baterai terisi dihindari agar menghitung bagian kosong tidak menghasilkan angka yang sama.
- Untuk mengulang [uji peramban](tests/e2e/solo.spec.ts), jalankan `npm run build` lalu `AUDIT_FEEDBACK=1 npm run test:e2e -- solo.spec.ts --workers=3 --trace off`.

### Yang masih perlu diamati bersama anak

Belum ada uji langsung dengan anak. Keberhasilan menjalankan aplikasi belum membuktikan pemahaman konsep. Saat anak mencoba, biarkan suara mati dan beri waktu memilih tanpa menunjuk kartu. Amati apakah ia bisa memperagakan dengan jari arah penumpang, bagian berwarna atau batas bidang. Pada kesempatan berikutnya, coba cerita sejenis dengan benda nyata dan posisi berbeda. Catat secara terpisah jika anak kesulitan menemukan tombol, menafsirkan gambar, memilih cara, atau menghitung hasilnya. Soal kelas atas tetap memerlukan pengenalan angka, simbol dan satuan.
