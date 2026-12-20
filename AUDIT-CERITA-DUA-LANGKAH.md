# Bisakah anak menggunakan hasil pertama untuk menyelesaikan cerita?

**Temuan awal**

Di [Cerita bergambar](AUDIT-CERITA-BERGAMBAR.md), anak mengerjakan tiga cerita terpisah. Beberapa konsep, seperti diskon, membutuhkan lebih dari satu operasi. Namun, anak hanya diminta menuliskan satu hasil per cerita. Aplikasi belum bisa membedakan kesalahan awal yang terbawa sampai akhir dengan kesalahan pada hitungan lanjutan.

**Yang berubah**

Setelah tiga centang di Cerita bergambar, [tombol Cerita dua langkah](docs/audit-sd/dua-langkah/mulai.png) membuka tiga cerita dengan bilangan baru. Masing-masing mempunyai dua kejadian yang saling berkaitan. Anak melihat tujuan akhir sebelum mengisi angka. Gambar berikutnya memakai nilai yang dimasukkan sendiri oleh anak. Tidak ada pilihan angka, pilihan operasi, koreksi otomatis selama berpindah langkah, atau panduan suara.

## Contoh dari [Menghitung](http://127.0.0.1:4322/belajar/menghitung)

Di layar 320 × 568, anak melihat lima ikan di akuarium. Tiga ikan datang. Setelah itu dua ikan pindah ke stoples. Saat mengerjakan langkah pertama anak membuat delapan titik. Pada langkah kedua dua ikan yang pindah ditandai di tempat asalnya. Anak membuat enam titik lalu memeriksa kedua jawaban sekaligus.

| Ikan masuk | Ikan pindah | Hubungan kedua hitungan |
| --- | --- | --- |
| ![Anak memasukkan delapan titik](docs/audit-sd/dua-langkah/titik-awal.png) | ![Dua tanda di akuarium dan dua ikan di stoples. Anak memasukkan enam titik](docs/audit-sd/dua-langkah/titik-akhir.png) | ![Lima ditambah tiga menghasilkan delapan. Delapan dikurangi dua menghasilkan enam](docs/audit-sd/dua-langkah/titik-tepat.png) |

Tiga buku di bagian atas menunjukkan urutan cerita. Angka **1 → 2** menunjukkan langkah dalam cerita yang aktif. Menggambar tidak mengisi jawaban. Pada 18 materi dengan hasil kecil, anak dapat membuat titik untuk kedua jawaban. Untuk angka lain gunakan isian bebas. Satuan yang relevan muncul di samping isian. Pecahan mengikuti penyebut pada gambar.

## Ketika salah satu langkah keliru

| Angka pertama keliru, hasil akhir tepat | Angka pertama tepat, hasil akhir keliru | Kesalahan pertama terbawa |
| --- | --- | --- |
| ![Hasil akhir enam disimpan](docs/audit-sd/dua-langkah/pertama.png) | ![Angka tiga dipertahankan dan perubahan di dahan diperlihatkan](docs/audit-sd/dua-langkah/kedua.png) | ![Hitungan tujuh tambah dua sesuai angka awal yang dipakai. Anak diajak memeriksa lagi bebek di antara katak](docs/audit-sd/dua-langkah/terbawa.png) |

- Panah kembali pada angka 1 mengizinkan anak merevisi sebelum memeriksa. Panah melingkar mengulang adegan. Menggunakan kedua tombol ini tetap dihitung sebagai usaha mandiri.
- Jika satu angka tepat, angka itu dipertahankan. Jika keduanya keliru, anak memulai perbaikan dari langkah pertama. Ketika hitungan lanjutan sesuai dengan angka pertama yang salah, aplikasi menampilkan hubungan itu dan menunjukkan bagian yang perlu diperiksa.
- **Contoh** memakai bilangan berbeda pada kedua langkah. Setelah dua pemeriksaan yang belum tepat, tombol **Lihat contoh lain** membuka [contoh awal](docs/audit-sd/dua-langkah/contoh-awal.png) yang bisa dilanjutkan ke [kejadian berikutnya](docs/audit-sd/dua-langkah/contoh.png). **Soalku** mengembalikan isian dan coretan semula.
- Pada [ringkasan](docs/audit-sd/dua-langkah/ringkasan.png), centang berarti kedua hasil tepat pada pemeriksaan pertama tanpa contoh. Lampu menandai perbaikan atau pemakaian contoh. **Cerita lagi** memberi putaran baru. Keluar lalu membuka lagi dari halaman yang sama mempertahankan pekerjaan sampai halaman dimuat ulang. Latihan ini tidak mengubah nilai akun.

## Dua kejadian di setiap materi

Tautan judul memperlihatkan kejadian lanjutan sebelum anak menjawab. Tiga tautan terakhir memperlihatkan gambar untuk masing-masing langkah dan penjelasan sesudah keduanya benar.

| Kelas | Cerita | Hubungan kedua langkah | Gambar |
| --- | --- | --- | --- |
| 1 | [Di kolam](docs/audit-sd/dua-langkah/menghitung-event.png) | Temukan bebek di antara katak, lalu hitung lagi saat bebek lain datang. | [Langkah 1](docs/audit-sd/dua-langkah/menghitung-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/menghitung-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/menghitung-done.png) |
| 1 | [Ikan baru](docs/audit-sd/dua-langkah/menjumlah-event.png) | Gabungkan ikan dari kantong dengan ikan di akuarium. Sebagian kemudian pindah ke stoples. | [Langkah 1](docs/audit-sd/dua-langkah/menjumlah-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/menjumlah-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/menjumlah-done.png) |
| 1 | [Burung terbang](docs/audit-sd/dua-langkah/mengurangi-event.png) | Cari jumlah burung di dahan sesudah ada yang terbang. Burung lain lalu hinggap. | [Langkah 1](docs/audit-sd/dua-langkah/mengurangi-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/mengurangi-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/mengurangi-done.png) |
| 1 | [Kedai es krim](docs/audit-sd/dua-langkah/membandingkan-event.png) | Cari jumlah sendok yang kurang. Mangkuk baru datang tanpa sendok. | [Langkah 1](docs/audit-sd/dua-langkah/membandingkan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/membandingkan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/membandingkan-done.png) |
| 1 | [Bendera kelas](docs/audit-sd/dua-langkah/bangun-event.png) | Tentukan jumlah pita untuk tepi bendera, lalu sertakan pita di tiang. | [Langkah 1](docs/audit-sd/dua-langkah/bangun-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/bangun-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/bangun-done.png) |
| 2 | [Toko pensil](docs/audit-sd/dua-langkah/nilai-tempat-event.png) | Hitung pensil dalam pak dan yang lepas, lalu cari sisa setelah ada pembeli. | [Langkah 1](docs/audit-sd/dua-langkah/nilai-tempat-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/nilai-tempat-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/nilai-tempat-done.png) |
| 2 | [Buku datang](docs/audit-sd/dua-langkah/tambah-puluhan-event.png) | Buku di troli masuk ke rak. Sepuluh buku kemudian dipinjam. | [Langkah 1](docs/audit-sd/dua-langkah/tambah-puluhan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/tambah-puluhan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/tambah-puluhan-done.png) |
| 2 | [Buku dipinjam](docs/audit-sd/dua-langkah/kurang-puluhan-event.png) | Buku dibawa ke kelas. Kelas lain lalu mengembalikan sepuluh buku. | [Langkah 1](docs/audit-sd/dua-langkah/kurang-puluhan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/kurang-puluhan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/kurang-puluhan-done.png) |
| 2 | [Di dapur](docs/audit-sd/dua-langkah/waktu-event.png) | Cari lama memanggang, lalu perhitungkan waktu pendinginan. | [Langkah 1](docs/audit-sd/dua-langkah/waktu-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/waktu-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/waktu-done.png) |
| 2 | [Pita kado](docs/audit-sd/dua-langkah/panjang-event.png) | Ukur pita dari titik awal di penggaris. Cari sisa setelah dipotong. | [Langkah 1](docs/audit-sd/dua-langkah/panjang-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/panjang-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/panjang-done.png) |
| 3 | [Toko roti](docs/audit-sd/dua-langkah/perkalian-event.png) | Hitung isi semua baki roti. Cari sisa setelah beberapa roti terjual. | [Langkah 1](docs/audit-sd/dua-langkah/perkalian-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/perkalian-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/perkalian-done.png) |
| 3 | [Bekal jeruk](docs/audit-sd/dua-langkah/pembagian-event.png) | Bagikan jeruk sama rata. Salah satu piring kemudian mendapat jeruk tambahan. | [Langkah 1](docs/audit-sd/dua-langkah/pembagian-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/pembagian-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/pembagian-done.png) |
| 3 | [Roti selai](docs/audit-sd/dua-langkah/pecahan-event.png) | Hitung bagian roti berselai. Satu bagian polos kemudian diolesi selai. | [Langkah 1](docs/audit-sd/dua-langkah/pecahan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/pecahan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/pecahan-done.png) |
| 3 | [Bingkai foto](docs/audit-sd/dua-langkah/keliling-event.png) | Hitung panjang pita untuk mengelilingi bingkai. Sisihkan pita tambahan untuk simpul. | [Langkah 1](docs/audit-sd/dua-langkah/keliling-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/keliling-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/keliling-done.png) |
| 3 | [Jus di kantin](docs/audit-sd/dua-langkah/diagram-event.png) | Bandingkan penjualan pagi dan siang, lalu perbarui selisih setelah ada pembeli lagi. | [Langkah 1](docs/audit-sd/dua-langkah/diagram-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/diagram-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/diagram-done.png) |
| 4 | [Kue lapis](docs/audit-sd/dua-langkah/pecahan-senilai-event.png) | Tentukan bagian bercokelat setelah tiap potong dibelah. Satu potong kecil dimakan. | [Langkah 1](docs/audit-sd/dua-langkah/pecahan-senilai-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/pecahan-senilai-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/pecahan-senilai-done.png) |
| 4 | [Sampul buku](docs/audit-sd/dua-langkah/luas-event.png) | Tentukan luas sampul yang tertutup stiker. Beberapa stiker kemudian terlepas. | [Langkah 1](docs/audit-sd/dua-langkah/luas-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/luas-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/luas-done.png) |
| 4 | [Bersepeda](docs/audit-sd/dua-langkah/sudut-event.png) | Gabungkan sudut belokan sepeda. Pengendara berbelok kanan sekali lagi. | [Langkah 1](docs/audit-sd/dua-langkah/sudut-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/sudut-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/sudut-done.png) |
| 4 | [Kancing baju](docs/audit-sd/dua-langkah/faktor-event.png) | Cari isi satu baris kancing, lalu jumlah dalam dua baris yang sama. | [Langkah 1](docs/audit-sd/dua-langkah/faktor-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/faktor-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/faktor-done.png) |
| 4 | [Tali jemuran](docs/audit-sd/dua-langkah/satuan-event.png) | Ubah panjang tali ke sentimeter. Tali dipotong menjadi dua bagian sama panjang. | [Langkah 1](docs/audit-sd/dua-langkah/satuan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/satuan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/satuan-done.png) |
| 5 | [Susu untuk kue](docs/audit-sd/dua-langkah/desimal-event.png) | Baca liter susu dari skala gelas, lalu tuangkan sepersepuluh liter lagi. | [Langkah 1](docs/audit-sd/dua-langkah/desimal-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/desimal-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/desimal-done.png) |
| 5 | [Kue pesta](docs/audit-sd/dua-langkah/tambah-pecahan-event.png) | Gabungkan bagian kue dengan dua jenis buah. Satu potong berstroberi dimakan. | [Langkah 1](docs/audit-sd/dua-langkah/tambah-pecahan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/tambah-pecahan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/tambah-pecahan-done.png) |
| 5 | [Kotak mainan](docs/audit-sd/dua-langkah/volume-event.png) | Temukan volume isi satu kotak. Gunakan hasilnya untuk dua kotak yang sama. | [Langkah 1](docs/audit-sd/dua-langkah/volume-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/volume-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/volume-done.png) |
| 5 | [Kebun sayur](docs/audit-sd/dua-langkah/persen-event.png) | Temukan persentase kebun yang sudah ditanami. Satu petak lagi ditanami. | [Langkah 1](docs/audit-sd/dua-langkah/persen-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/persen-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/persen-done.png) |
| 5 | [Main kelereng](docs/audit-sd/dua-langkah/rata-rata-event.png) | Ratakan kelereng di antara anak-anak. Setiap anak lalu menerima hadiah. | [Langkah 1](docs/audit-sd/dua-langkah/rata-rata-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/rata-rata-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/rata-rata-done.png) |
| 6 | [Es jeruk](docs/audit-sd/dua-langkah/perbandingan-event.png) | Sesuaikan kebutuhan jeruk dengan jumlah gelas. Hitung yang perlu dibeli setelah melihat persediaan. | [Langkah 1](docs/audit-sd/dua-langkah/perbandingan-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/perbandingan-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/perbandingan-done.png) |
| 6 | [Tas baru](docs/audit-sd/dua-langkah/diskon-event.png) | Cari harga tas setelah potongan, lalu hitung total belanja dengan pensil. | [Langkah 1](docs/audit-sd/dua-langkah/diskon-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/diskon-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/diskon-done.png) |
| 6 | [Di lemari es](docs/audit-sd/dua-langkah/bilangan-negatif-event.png) | Ikuti suhu yang turun melewati nol. Temukan suhu setelah naik lagi. | [Langkah 1](docs/audit-sd/dua-langkah/bilangan-negatif-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/bilangan-negatif-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/bilangan-negatif-done.png) |
| 6 | [Piknik kelas](docs/audit-sd/dua-langkah/urutan-operasi-event.png) | Cari jumlah buah di semua kotak bekal. Sebagian apel kemudian dimakan. | [Langkah 1](docs/audit-sd/dua-langkah/urutan-operasi-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/urutan-operasi-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/urutan-operasi-done.png) |
| 6 | [Lomba lari](docs/audit-sd/dua-langkah/median-event.png) | Temukan waktu tengah lomba. Cari waktu pelari lain yang lebih lama dari waktu tengah. | [Langkah 1](docs/audit-sd/dua-langkah/median-0.png) · [Langkah 2](docs/audit-sd/dua-langkah/median-1.png) · [Penjelasan](docs/audit-sd/dua-langkah/median-done.png) |

## Cakupan pengujian

- Uji peramban menyelesaikan tiga cerita pada masing-masing dari 104 halaman. Ada 30 halaman Belajar, 14 Bermain, dan 60 Contoh. Hasil per halaman tersedia di [Belajar](docs/audit-sd/dua-langkah-belajar/uji-dua-langkah-belajar.csv) · [Bermain](docs/audit-sd/dua-langkah-bermain/uji-dua-langkah-bermain.csv) · [Mobil](docs/audit-sd/dua-langkah-mobil/uji-dua-langkah-mobil.csv) · [Motor](docs/audit-sd/dua-langkah-motor/uji-dua-langkah-motor.csv) · [Mangga](docs/audit-sd/dua-langkah-mangga/uji-dua-langkah-mangga.csv) · [Stroberi](docs/audit-sd/dua-langkah-stroberi/uji-dua-langkah-stroberi.csv) · [Semangka](docs/audit-sd/dua-langkah-semangka/uji-dua-langkah-semangka.csv).
- Uji juga mencakup tujuh Lab, tiga tahap Kebun, empat operasi Tabel Hitung dalam dua mode, empat contoh Kalkulator dan empat contoh Bersusun.
- Lima tampilan yang diperiksa meliputi lebar 320, 375, 768 dan 1366 piksel serta 375 piksel dengan teks 200%. Pengujian memeriksa lebar halaman, pemotongan konten dan ukuran minimum tombol 44 piksel. Beberapa penjelasan di layar pendek atau dengan teks besar perlu digulir vertikal.
- Tiga cerita pertama dari Menghitung diuji dengan menghitung objek yang digambar dan mengetuk titik untuk kedua jawaban. Uji itu tidak membaca kunci jawaban pada tahap dua langkah. Jalur lain menggunakan angka dari model. Sintesis suara dinonaktifkan, gerak dikurangi, dan uji memantau pemutaran audio serta permintaan narasi.
- [Uji logika](tests/components/TwoStepStory.test.tsx) menjalankan 101 nilai awal pada tiap materi, membandingkan hasil dari 30 contoh yang dihitung terpisah, serta mengecek jumlah benda dan tanda pindah pada beberapa ilustrasi.
- Untuk mengulang [uji peramban](tests/e2e/solo.spec.ts), jalankan `npm run build`, kemudian `AUDIT_FEEDBACK=1 PAIR_SHOTS=1 npm run test:e2e -- solo.spec.ts -g "two-step stories across|two linked|each lab ends|each orchard step|calculator and written examples" --workers=4 --trace off`.

## Sesudah tiga centang

[Cerita mandiri](AUDIT-CERITA-MANDIRI.md) menghilangkan penanda langkah dan isian hasil antara. Anak menghadapi tiga cerita baru dengan satu pertanyaan akhir per cerita.

## Batas kesimpulan dan uji bersama anak

Pengujian memeriksa apakah alur bisa diselesaikan secara teknis. Belum ada observasi langsung dengan anak SD. Dua langkah berarti dua hasil yang saling bergantung. Satu konsep di kelas tinggi bisa memerlukan beberapa operasi aritmetika. Pemisahan langkah disediakan aplikasi. Centang mengukur ketepatan kedua hasil, sedangkan cara berpikir anak dan kemampuan memecah sendiri cerita tanpa penanda masih perlu diamati.

Saat mencoba bersama anak, jangan membacakan kalimat atau menyebutkan operasi. Amati apakah ia menunjuk benda yang sesuai, memakai angka pertama saat kejadian berubah, dan memperbaiki bagian yang keliru. Setelah itu, berikan cerita sejenis dengan benda nyata dan angka berbeda. Perhatikan apakah anak bisa menunjukkan urutan perhitungannya tanpa dua kotak jawaban. [Panduan pendamping](http://127.0.0.1:4322/panduan#dua-langkah) memuat contoh singkat.
