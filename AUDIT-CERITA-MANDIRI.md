# Bisakah anak memilih sendiri urutan menghitung?

## Hasil audit

**[Cerita dua langkah](AUDIT-CERITA-DUA-LANGKAH.md) belum menguji kemampuan ini secara terpisah.** Anak bisa mendapatkan tiga centang sambil mengikuti gambar yang ditampilkan bergantian, penanda 1 → 2 dan dua kotak jawaban. Aplikasi juga membawa hasil pertama ke hitungan berikutnya. Alur itu tetap tersedia untuk berlatih.

Setelah tiga cerita tepat pada pemeriksaan pertama tanpa contoh, [tombol Cerita mandiri](docs/audit-sd/urutan/mulai.png) membuka tiga cerita dengan angka baru. Di sini anak melihat semua informasi sekaligus dan menjawab satu pertanyaan akhir. Anak menentukan sendiri apa yang hendak dihitung, dikelompokkan atau dibandingkan. Tidak ada nomor langkah, pertanyaan antara, operasi yang harus dipilih, daftar jawaban, atau panduan suara.

**Batas kesimpulan** — Uji perangkat lunak menunjukkan bahwa alur tersebut dapat diselesaikan. Kemampuan anak memaknai gambar, memilih urutan dan menerapkannya dalam situasi lain masih perlu diamati bersama anak. Gambar dan coretan dalam laporan ini berasal dari pengujian aplikasi.

Dari [latihan Menghitung](http://127.0.0.1:4322/belajar/menghitung), selesaikan satu soal beserta alasannya. Lanjutkan lewat **Coba sendiri**, **Gambar baru**, **Soal campuran**, **Hitung sendiri**, **Cerita bergambar** dan **Cerita dua langkah**. Setiap tahap menampilkan tombol berikutnya setelah syarat latihan mandiri terpenuhi. Jika ada ikon lampu, anak bisa mencoba putaran lain kapan pun sudah siap.

## Satu cerita, lebih dari satu cara

Pada gambar dari [materi penjumlahan](http://127.0.0.1:4322/belajar/menjumlah), ada empat ikan di akuarium. Dua masuk dari kantong dan satu pindah ke stoples. Gambar kecil di samping tanda tanya menunjukkan benda yang dicari. Panah di dalam gambar menunjukkan perpindahan benda.

| Gambar soal | Contoh tanda dan jawaban | Pembahasan sesudah Periksa |
| --- | --- | --- |
| ![Empat ikan di akuarium, dua dari kantong, satu pindah ke stoples](docs/audit-sd/urutan/menjumlah.png) | ![Enam ikan ditandai dan satu dicoret. Hasil akhir lima](docs/audit-sd/urutan/menjumlah-ink.png) | ![Enam ikan dikurangi satu menjadi lima](docs/audit-sd/urutan/menjumlah-done.png) |

- Untuk gambar ini, **4 + 2 − 1** serta **4 − 1 + 2** menghasilkan lima ikan. Aplikasi mengenali keduanya. Pada [soal serupa dengan bilangan berbeda](docs/audit-sd/urutan/urutan-lain.png), catatan di bawah gambar memperlihatkan cara mengurangi ikan yang pindah sebelum menjumlahkan ikan yang datang. Catatan tertulis bersifat opsional.
- Anak dapat mengetuk, mencoret, atau menggeser benda ke kelompoknya. Ikon panah melengkung membatalkan coretan terakhir. Penghapus membersihkan gambar. Tindakan ini tidak mengisi jawaban.
- Pada 18 materi dengan jumlah kecil, anak dapat mengetuk tombol titik untuk menjawab tanpa mengetik. Lihat [ikan](docs/audit-sd/urutan/titik-fish.png), [burung](docs/audit-sd/urutan/titik-bird.png) dan [bebek](docs/audit-sd/urutan/titik-duck.png) di layar 320 × 568. Materi lain memakai isian angka bebas dengan satuan sesuai cerita.
- Untuk situasi yang memungkinkan, informasi bisa terletak di atas atau di bawah gambar utama. Lihat [buku yang dipinjam](docs/audit-sd/urutan/tambah-puluhan.png) dan [stiker yang terlepas](docs/audit-sd/urutan/luas.png). Pada adegan yang menyambung, letak objek mengikuti arah perpindahannya.
- Setelah memeriksa, anak dapat [memutar ulang coretannya](docs/audit-sd/urutan/ulang-jejak.png) sesuai urutan asli. Saat pengaturan gerak dikurangi aktif, satu ketukan menampilkan satu coretan lagi.

## Umpan balik

| Keadaan | Tanggapan aplikasi |
| --- | --- |
| Angka dan cara yang dikenali sesuai pada pemeriksaan pertama tanpa contoh | Centang. Anak melihat bagaimana perubahan dalam cerita memengaruhi hasil akhir. |
| [Hasil tepat, cara belum diketahui](docs/audit-sd/urutan/hasil-saja.png) | Ikon kalkulator. Anak bisa langsung lanjut, memperlihatkan cara sambil mempertahankan jawaban, atau membuka pembahasan. |
| [Hasil masih sama dengan jumlah sebelum perubahan](docs/audit-sd/urutan/terlewat.png) | Bingkai menyoroti perubahan yang patut diperiksa. Jika anak hanya menulis banyaknya benda yang berubah, bingkai beralih ke keadaan lainnya. |
| Cara cocok tetapi angkanya keliru | Anak diajak memeriksa hasilnya. Coretan dan jawaban tetap ada saat mencoba lagi. |
| Anak memerlukan bantuan | Setelah dua kekeliruan, anak bisa mencoba lagi atau melihat [contoh dengan bilangan berbeda](docs/audit-sd/urutan/contoh.png). Tombol **Soalku** mengembalikan pekerjaannya. |

[Lihat ringkasan](docs/audit-sd/urutan/ringkasan.png). Lampu menandai penggunaan contoh atau perbaikan setelah pemeriksaan. Anak dapat memilih **Cerita lagi** untuk mencoba tiga soal baru. Menutup latihan dan membukanya kembali di halaman yang sama mempertahankan pekerjaan sampai halaman dimuat ulang. Hasil latihan ini tidak mengubah nilai akun.

Aplikasi memeriksa pola tanda pada benda dan hubungan bilangan dalam catatan yang diketik. Jika anak menulis cara, catatan itulah yang diperiksa. Tulisan tangan berupa angka, hitungan dalam hati, dan sebagian strategi sah di luar pola yang dikenali tidak dapat dinilai otomatis. Ikon kalkulator tidak menyatakan bahwa cara anak salah. Centang juga tidak membuktikan bahwa anak sudah menguasai konsep.

## Gambar dan pengamatan untuk kelas 1–6

Buka judul cerita untuk melihat soal awal. Kolom terakhir memperlihatkan salah satu cara yang dapat diterima dan pembahasannya.

| Kelas | Soal | Hal yang diamati pendamping | Setelah mencoba |
| --- | --- | --- | --- |
| 1 | [Di kolam](docs/audit-sd/urutan/menghitung.png) | Apakah anak mengikutkan bebek yang menuju kolam dan mengabaikan katak? | [Coretan](docs/audit-sd/urutan/menghitung-ink.png) · [Pembahasan](docs/audit-sd/urutan/menghitung-done.png) |
| 1 | [Ikan baru](docs/audit-sd/urutan/menjumlah.png) | Apakah ikan yang pindah ke stoples dikeluarkan dari hitungan akuarium? | [Coretan](docs/audit-sd/urutan/menjumlah-ink.png) · [Pembahasan](docs/audit-sd/urutan/menjumlah-done.png) |
| 1 | [Burung terbang](docs/audit-sd/urutan/mengurangi.png) | Apakah burung yang pergi dan yang baru hinggap dibedakan? | [Coretan](docs/audit-sd/urutan/mengurangi-ink.png) · [Pembahasan](docs/audit-sd/urutan/mengurangi-done.png) |
| 1 | [Kedai es krim](docs/audit-sd/urutan/membandingkan.png) | Apakah tiap mangkuk, termasuk pesanan baru, memperoleh satu sendok? | [Coretan](docs/audit-sd/urutan/membandingkan-ink.png) · [Pembahasan](docs/audit-sd/urutan/membandingkan-done.png) |
| 1 | [Bendera kelas](docs/audit-sd/urutan/bangun.png) | Apakah pita untuk sisi bendera dan tiang dihitung sesuai kegunaannya? | [Coretan](docs/audit-sd/urutan/bangun-ink.png) · [Pembahasan](docs/audit-sd/urutan/bangun-done.png) |
| 2 | [Toko pensil](docs/audit-sd/urutan/nilai-tempat.png) | Apakah anak membedakan satu pak dari satu pensil, termasuk saat ada pembeli? | [Coretan](docs/audit-sd/urutan/nilai-tempat-ink.png) · [Pembahasan](docs/audit-sd/urutan/nilai-tempat-done.png) |
| 2 | [Buku datang](docs/audit-sd/urutan/tambah-puluhan.png) | Apakah arah troli dan buku yang dipinjam dimaknai dengan benar? | [Coretan](docs/audit-sd/urutan/tambah-puluhan-ink.png) · [Pembahasan](docs/audit-sd/urutan/tambah-puluhan-done.png) |
| 2 | [Buku dipinjam](docs/audit-sd/urutan/kurang-puluhan.png) | Apakah buku yang kembali ikut dihitung sebagai isi rak? | [Coretan](docs/audit-sd/urutan/kurang-puluhan-ink.png) · [Pembahasan](docs/audit-sd/urutan/kurang-puluhan-done.png) |
| 2 | [Di dapur](docs/audit-sd/urutan/waktu.png) | Apakah anak menggunakan kedua jam pada oven untuk mencari lamanya waktu sampai dingin? | [Coretan](docs/audit-sd/urutan/waktu-ink.png) · [Pembahasan](docs/audit-sd/urutan/waktu-done.png) |
| 2 | [Pita kado](docs/audit-sd/urutan/panjang.png) | Apakah anak memperhitungkan titik awal pada penggaris dan panjang potongan? | [Coretan](docs/audit-sd/urutan/panjang-ink.png) · [Pembahasan](docs/audit-sd/urutan/panjang-done.png) |
| 3 | [Toko roti](docs/audit-sd/urutan/perkalian.png) | Apakah semua baki diperhitungkan sebelum menentukan roti yang tersisa? | [Coretan](docs/audit-sd/urutan/perkalian-ink.png) · [Pembahasan](docs/audit-sd/urutan/perkalian-done.png) |
| 3 | [Bekal jeruk](docs/audit-sd/urutan/pembagian.png) | Apakah anak membagi rata dan memasukkan jeruk tambahan hanya ke piring biru? | [Coretan](docs/audit-sd/urutan/pembagian-ink.png) · [Pembahasan](docs/audit-sd/urutan/pembagian-done.png) |
| 3 | [Roti selai](docs/audit-sd/urutan/pecahan.png) | Apakah anak mempertahankan empat bagian saat satu potong polos diberi selai? | [Coretan](docs/audit-sd/urutan/pecahan-ink.png) · [Pembahasan](docs/audit-sd/urutan/pecahan-done.png) |
| 3 | [Bingkai foto](docs/audit-sd/urutan/keliling.png) | Apakah anak menghitung pita untuk semua sisi dan simpul? | [Coretan](docs/audit-sd/urutan/keliling-ink.png) · [Pembahasan](docs/audit-sd/urutan/keliling-done.png) |
| 3 | [Jus di kantin](docs/audit-sd/urutan/diagram.png) | Apakah anak mengaitkan gelas baru dengan waktu siang saat mencari selisih? | [Coretan](docs/audit-sd/urutan/diagram-ink.png) · [Pembahasan](docs/audit-sd/urutan/diagram-done.png) |
| 4 | [Kue lapis](docs/audit-sd/urutan/pecahan-senilai.png) | Apakah anak menggunakan ukuran potongan kecil yang sama saat satu potong dimakan? | [Coretan](docs/audit-sd/urutan/pecahan-senilai-ink.png) · [Pembahasan](docs/audit-sd/urutan/pecahan-senilai-done.png) |
| 4 | [Sampul buku](docs/audit-sd/urutan/luas.png) | Apakah anak mengaitkan setiap stiker yang lepas dengan satu petak luas? | [Coretan](docs/audit-sd/urutan/luas-ink.png) · [Pembahasan](docs/audit-sd/urutan/luas-done.png) |
| 4 | [Bersepeda](docs/audit-sd/urutan/sudut.png) | Apakah belokan baru ikut dihitung bersama belokan di jalan? | [Coretan](docs/audit-sd/urutan/sudut-ink.png) · [Pembahasan](docs/audit-sd/urutan/sudut-done.png) |
| 4 | [Kancing baju](docs/audit-sd/urutan/faktor.png) | Apakah anak membagi kancing sama banyak dan mengenali isi dua baris? | [Coretan](docs/audit-sd/urutan/faktor-ink.png) · [Pembahasan](docs/audit-sd/urutan/faktor-done.png) |
| 4 | [Tali jemuran](docs/audit-sd/urutan/satuan.png) | Apakah tiap potongan tali yang sama panjang dinyatakan dalam sentimeter? | [Coretan](docs/audit-sd/urutan/satuan-ink.png) · [Pembahasan](docs/audit-sd/urutan/satuan-done.png) |
| 5 | [Susu untuk kue](docs/audit-sd/urutan/desimal.png) | Apakah anak membaca skala gelas dan memasukkan susu yang baru dituang? | [Coretan](docs/audit-sd/urutan/desimal-ink.png) · [Pembahasan](docs/audit-sd/urutan/desimal-done.png) |
| 5 | [Kue pesta](docs/audit-sd/urutan/tambah-pecahan.png) | Apakah anak memperhitungkan kedua jenis buah dan satu bagian yang dimakan? | [Coretan](docs/audit-sd/urutan/tambah-pecahan-ink.png) · [Pembahasan](docs/audit-sd/urutan/tambah-pecahan-done.png) |
| 5 | [Kotak mainan](docs/audit-sd/urutan/volume.png) | Apakah anak memperhitungkan semua lapisan pada kedua kotak? | [Coretan](docs/audit-sd/urutan/volume-ink.png) · [Pembahasan](docs/audit-sd/urutan/volume-done.png) |
| 5 | [Kebun sayur](docs/audit-sd/urutan/persen.png) | Apakah luas seluruh kebun tetap sama saat satu petak lagi ditanami? | [Coretan](docs/audit-sd/urutan/persen-ink.png) · [Pembahasan](docs/audit-sd/urutan/persen-done.png) |
| 5 | [Main kelereng](docs/audit-sd/urutan/rata-rata.png) | Apakah anak membedakan pembagian rata dan hadiah yang diterima tiap anak? | [Coretan](docs/audit-sd/urutan/rata-rata-ink.png) · [Pembahasan](docs/audit-sd/urutan/rata-rata-done.png) |
| 6 | [Es jeruk](docs/audit-sd/urutan/perbandingan.png) | Apakah anak mempertahankan resep dan memperhitungkan jeruk yang sudah tersedia? | [Coretan](docs/audit-sd/urutan/perbandingan-ink.png) · [Pembahasan](docs/audit-sd/urutan/perbandingan-done.png) |
| 6 | [Tas baru](docs/audit-sd/urutan/diskon.png) | Apakah anak menerapkan diskon hanya pada tas dan memasukkan harga pensil? | [Coretan](docs/audit-sd/urutan/diskon-ink.png) · [Pembahasan](docs/audit-sd/urutan/diskon-done.png) |
| 6 | [Di lemari es](docs/audit-sd/urutan/bilangan-negatif.png) | Apakah arah perubahan suhu tetap tepat ketika melewati nol? | [Coretan](docs/audit-sd/urutan/bilangan-negatif-ink.png) · [Pembahasan](docs/audit-sd/urutan/bilangan-negatif-done.png) |
| 6 | [Piknik kelas](docs/audit-sd/urutan/urutan-operasi.png) | Apakah anak menghitung dua jenis buah di semua kotak serta apel yang dimakan? | [Coretan](docs/audit-sd/urutan/urutan-operasi-ink.png) · [Pembahasan](docs/audit-sd/urutan/urutan-operasi-done.png) |
| 6 | [Lomba lari](docs/audit-sd/urutan/median.png) | Apakah anak mencari waktu tengah dari data terurut dan menggunakannya untuk waktu Bima? | [Coretan](docs/audit-sd/urutan/median-ink.png) · [Pembahasan](docs/audit-sd/urutan/median-done.png) |

Setelah tiga centang, lanjutkan ke [Detektif cerita](AUDIT-DETEKTIF-CERITA.md). Pada latihan ini anak juga perlu memilah benda dan angka yang relevan.

## Mengamati anak tanpa memberi petunjuk

1. Sediakan waktu sejenak saat cerita baru terbuka. Amati benda mana yang disentuh, dihitung, atau dikelompokkan anak. Hindari menunjuk bagian tertentu, membacakan soal, atau menyebut nama operasi.
2. Jika anak menjawab dalam hati, ajak ia memperagakan dengan benda nyata. Misalnya, gunakan dua wadah dan beberapa tutup botol. Biarkan anak memperlihatkan mana yang berpindah dan mana yang tersisa.
3. Ubah jumlah dan letak benda. Amati apakah anak dapat menyelesaikan cerita berikutnya tanpa petunjuk. Catat bila anak baru bisa mengerjakan setelah mendapat contoh atau perlu bantuan memahami ikon. Beri jeda jika anak tampak lelah.

[Panduan pendamping](http://127.0.0.1:4322/panduan#cerita-mandiri) memuat versi singkat untuk keluarga.

## Cakupan teknis

- [Uji logika](tests/components/FreeStory.test.tsx) memeriksa 101 variasi awal untuk setiap materi. Pemeriksaan meliputi pergantian soal, contoh, hasil, catatan, coretan lengkap dan tidak lengkap, serta beberapa urutan yang setara.
- [Uji peramban](tests/e2e/solo.spec.ts) menyelesaikan tiga cerita pada 104 halaman, termasuk 30 Belajar, 14 Bermain dan 60 Contoh. Catatan per halaman tersedia di [Belajar](docs/audit-sd/urutan-belajar/uji-urutan-belajar.csv) · [Bermain](docs/audit-sd/urutan-bermain/uji-urutan-bermain.csv) · [Mobil](docs/audit-sd/urutan-mobil/uji-urutan-mobil.csv) · [Motor](docs/audit-sd/urutan-motor/uji-urutan-motor.csv) · [Mangga](docs/audit-sd/urutan-mangga/uji-urutan-mangga.csv) · [Stroberi](docs/audit-sd/urutan-stroberi/uji-urutan-stroberi.csv) · [Semangka](docs/audit-sd/urutan-semangka/uji-urutan-semangka.csv).
- Jalur tambahan mencakup tujuh Lab, tiga kegiatan Kebun, empat operasi Tabel Hitung dalam dua mode, empat contoh Kalkulator dan empat contoh Bersusun. Jumlah keseluruhan adalah 130 jalur masuk.
- Pada 104 halaman utama, pemeriksaan tata letak mencakup lebar 320, 375, 768 dan 1366 piksel serta 375 piksel dengan teks 200%. Pengujian memeriksa lebar konten dan ukuran minimum tombol 44 piksel. Pada layar pendek atau dengan teks besar, beberapa pembahasan perlu digulir secara vertikal.
- Uji sentuhan membaca objek pada gambar bebek, ikan dan burung tanpa mengambil angka dari kunci jawaban. Uji cakupan yang lain menggunakan model soal. Selama uji, sintesis suara dimatikan dan pemutaran audio serta permintaan narasi dipantau.
- Untuk mengulangi audit, jalankan `npm run build`, lalu `AUDIT_FEEDBACK=1 PAIR_SHOTS=1 npm run test:e2e -- solo.spec.ts -g "free stories across|free story |each lab ends|each orchard step|calculator and written examples" --workers=4 --trace off`. Gambar dihasilkan di `.cache/free-art`.
