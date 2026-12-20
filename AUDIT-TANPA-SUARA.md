# Belajar mandiri tanpa suara

Pembaruan berikutnya menambahkan [peragaan pada setiap pilihan cara](AUDIT-PILIHAN-CARA.md). Tangkapan di bawah merekam versi sebelumnya.

**Hasil audit** — Anak bisa memulai sebagai tamu dan mengikuti jalur menghitung dari kebun apel sampai ke penjumlahan dengan mengetuk gambar, titik dan angka. Simulasi di peramban berhasil melewati dua jenis kesalahan dan menyelesaikan lima soal tanpa suara atau papan ketik. Kemampuan anak memahami gambar dan menerapkan cara yang sama pada soal baru masih perlu diamati langsung.

Untuk mencoba, buka [kebun apel](http://127.0.0.1:4322/) di tab baru. Pada tab yang sudah memakai panduan, pilih **Matikan suara**. Anak bisa melewati akun dan pendaftaran. Suara tetap tersedia bila diperlukan.

## Yang tadinya membuat anak perlu membaca

| Titik yang sulit | Perubahan yang bisa dilihat anak |
| --- | --- |
| Setelah memetik apel pertama, arah ketukan berikutnya kurang jelas. | Tangan berpindah mengikuti buah yang tersisa. Ikon di atas pohon menunjukkan urutan memetik, menambah dan mengambil. Saat jumlah keliru, buah di dalam keranjang diberi nomor. |
| Di tengah latihan, gambar bisa tertutup dan anak perlu memahami tulisan untuk membukanya. | Gambar muncul pada kelima soal. Anak bisa menutup dan membukanya sendiri. Sorotan berpindah dari gambar ke angka, cara dan centang. |
| Jawaban memerlukan angka sekaligus alasan. Sebagian pilihan cara hanya bisa dibedakan dengan membaca kalimat. | Setiap cara memiliki gambar. Untuk menghitung, tiga sketsa memperlihatkan setiap benda dihitung sekali, satu benda dihitung dua kali atau ada benda terlewat. Urutan pilihan bisa berubah. |
| Setelah salah, anak perlu menentukan sendiri bagian yang harus diulang. | Centang dan panah melingkar menilai angka dan cara secara terpisah. Jika angkanya tepat, tombol untuk mencoba lagi mengarah ke pilihan cara dan angkanya tetap terisi. |
| Di papan permainan, sorotan langkah bergantung pada panduan suara. Soal cerita di lab bergantung pada teks. | Papan menandai satu tindakan yang bisa dilakukan. Cerita memperlihatkan jumlah buku atau pensil dan angka yang diusulkan. Anak bisa menghitung dan membandingkan kedua pilihan. |

## Ikuti satu sesi di layar ponsel

Tangkapan berikut berasal dari lebar 375 piksel dengan gerak minimal. Setiap gambar memperlihatkan bagian halaman yang sedang digunakan.

| Sebelum | Sesudah |
| --- | --- |
| ![Kebun sebelum perubahan](docs/audit-sd/tanpa-suara/kebun-awal.png) | ![Tiga langkah dan tangan pada apel](docs/audit-sd/tanpa-suara/kebun.png) |
| ![Cerita awal berbentuk kalimat](docs/audit-sd/tanpa-suara/cerita-awal.png) | ![Buku dan pensil memperlihatkan lima benda ditambah empat](docs/audit-sd/tanpa-suara/cerita.png) |

1. **Hitung satu per satu.** Bandingkan [latihan awal](docs/audit-sd/tanpa-suara/petunjuk-awal.png) dengan [petunjuk baru](docs/audit-sd/tanpa-suara/petunjuk.png). Tangan menunjuk apel berikutnya. Sesudah semua apel tersentuh, [papan angka disorot](docs/audit-sd/tanpa-suara/hitung.png). Setiap tombol angka juga memiliki titik.
2. **Cocokkan cara.** Dalam contoh berikut, angka 6 sudah sesuai. Pada pilihan pertama, benda yang sama dihitung dua kali. Anak cukup memperbaiki gambar cara.
3. **Lanjut atau ulang.** Setelah lima soal, [ringkasan sesi](docs/audit-sd/tanpa-suara/selesai.png) menunjukkan tanda centang untuk soal tuntas dan garis untuk soal yang dilewati. Anak dapat memilih latihan lagi, pindah materi atau beristirahat.

| Angka sudah sesuai | Sesudah memperbaiki cara |
| --- | --- |
| ![Centang pada enam dan tanda ulang pada cara](docs/audit-sd/tanpa-suara/coba-lagi.png) | ![Enam buah dan panah ke soal berikutnya](docs/audit-sd/tanpa-suara/tepat.png) |

## Penerapan di menu lain

- **Belajar dan Contoh** memakai gambar untuk menghubungkan soal dengan pilihan cara. Bantuan bertahap mengajak anak melihat gambar, membandingkan cara, lalu melihat angka pada petunjuk terakhir. Jawaban tetap dipilih sendiri. Lihat [pecahan senilai](docs/audit-sd/tanpa-suara/pecahan.png) dan [contoh mangga](docs/audit-sd/tanpa-suara/mangga.png).
- **Bermain** menyorot satu langkah pada tahap benda. Panah membuka peragaan gambar, kemudian simbol. [Pembagian](docs/audit-sd/tanpa-suara/berbagi.png) memperlihatkan benda yang belum dibagi dan wadah tujuan.
- **Tabel** menandai hitungan yang sedang diikuti. [Kuis](docs/audit-sd/tanpa-suara/kuis.png) memperlihatkan kemajuan lima soal. Tombol dengar tiap pilihan muncul hanya ketika panduan aktif.
- **Kalkulator** memungkinkan anak menyusun [dua kelompok apel](docs/audit-sd/tanpa-suara/kalkulator.png) dari 0 sampai 10 memakai tombol tambah dan ambil. Angka besar dan desimal tetap bisa diketik. [Bersusun](docs/audit-sd/tanpa-suara/bersusun.png) memperlihatkan langkah hitung dan posisi angka.
- **Lab penjumlahan** memakai penunjuk, gambar benda, pilihan strategi dan panah menuju kegiatan berikutnya. **Catatan** dan navigasi bawah memiliki ikon tujuan. Informasi akun, catatan terperinci, privasi dan petunjuk pendamping masih memerlukan pembaca dewasa.

Gerak singkat memperlihatkan perpindahan benda dan perubahan pilihan. Saat perangkat meminta gerak minimal, ikon, sorotan dan tanda hasil tetap tersedia. Warna didampingi bentuk atau simbol.

## Yang sudah diperiksa

- [Pemeriksaan halaman](tests/audit-visual.mjs) membuka 134 halaman hasil build di Chromium sebagai tamu, dengan pembaca perangkat dinonaktifkan dan gerak minimal. Aplikasi tidak mencoba memutar audio atau meminta narasi saat halaman dibuka. Ada satu tombol suara awal pada masing-masing dari 128 halaman. Enam halaman akun, keluarga, progres, panduan pendamping dan privasi tidak menampilkan tombol tersebut.
- Dari [670 pengukuran halaman](docs/audit-sd/tanpa-suara/layar.csv), tidak ada lebar dokumen melebihi layar. Lebar yang diperiksa adalah 320, 375, 768 dan 1366 piksel dengan tinggi 812 piksel, serta lebar 375 piksel dengan ukuran huruf dasar 200%. Pada tampilan awal 375 piksel dengan ukuran huruf biasa, semua tombol, tautan dan pembuka rincian yang terlihat di bagian utama di luar paragraf berukuran sedikitnya 44 × 44 piksel CSS. Pemeriksaan ini tidak mencakup setiap keadaan interaktif dan tidak mendeteksi semua kemungkinan tumpang tindih.

- [Tes sentuhan tanpa suara](tests/e2e/silent-learning.spec.ts) mengikuti tiga kegiatan di kebun, salah memilih jumlah, memperbaiki angka dan cara secara terpisah, mengerjakan lima soal, lalu membuka penjumlahan. Tes juga menjalankan 14 permainan dengan contoh pertama masing-masing, tiga lab yang saling terhubung, kalkulator, dan petunjuk latihan mangga. Tes permainan memakai kunci jawaban untuk memeriksa hasil tahap simbol.
- [Tes gambar pilihan](tests/components/VisualChoices.test.tsx) memeriksa tiga gambar berbeda pada 30 materi dengan empat variasi per materi, 14 permainan dengan tiga variasi, dan satu variasi latihan di setiap 60 contoh. Tes membandingkan hasil gambar SVG. Kesamaan makna menurut anak belum diukur.
- Pemeriksaan tipe dan build berhasil. Lulus 564 tes unit dan komponen, 5 tes server serta 75 tes Chromium. Rangkaian ini juga memeriksa panduan suara opsional, tata letak, papan ketik dan penyimpanan kemajuan.

Untuk mengulang pemeriksaan, gunakan versi Node proyek, instal dependensi dan peramban Playwright, lalu jalankan perintah berikut.

```sh
npm run check
npm run test
npm run test:server
npm run build
npm run test:e2e -- --workers=3
node tests/audit-visual.mjs
```

## Uji pemahaman yang masih diperlukan

Berikan perangkat kepada anak dengan suara mati. Amati apakah ia menemukan apel pertama, berhenti menghitung ketika semua apel sudah ditandai, memilih angka, lalu mengenali cara yang sesuai. Jika terjadi kesalahan, amati bagian yang ia ubah dan apakah ia bisa melanjutkan sendiri. Catat setiap kali orang dewasa perlu menunjuk atau membacakan sesuatu.

Setelah itu, berikan sejumlah benda nyata yang berbeda dari soal layar. Minta anak menunjukkan caranya dengan memindahkan benda. Ini membantu melihat apakah anak memahami hubungan satu benda dengan satu hitungan. Materi seperti pecahan, desimal, satuan dan persen tetap memerlukan pengenalan simbol yang sesuai. Pengujian ini belum melibatkan anak atau perangkat sentuh fisik.
