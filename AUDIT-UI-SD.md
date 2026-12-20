# Audit pengalaman belajar PahamHitung untuk anak SD

**Kesimpulan** — Versi awal memberi banyak pilihan belajar, tetapi anak perlu membaca menu, memahami istilah teknis, dan menggulir sebelum menemukan benda pertama. Versi baru memberi anak satu kegiatan yang bisa langsung dilakukan. Anak yang sudah lancar berhitung dapat langsung memilih kelas atau materi. Ini penilaian desain dan pengujian perangkat lunak. Kenyamanan serta pemahaman anak masih perlu diamati bersama mereka.

## Perbandingan pada ponsel

Kedua tampilan memakai Chromium, ukuran 375 × 812 piksel CSS dan teks 100%. Titik awal diukur dari tepi atas layar tanpa menggulir. Banyak benda pada latihan bergantung pada soal yang terpilih.

| Halaman | Sebelum | Sesudah |
| --- | --- | --- |
| Beranda | [Navigasi setinggi 236 px dan pengantar](docs/audit-sd/beranda-awal.png) | [Navigasi 139 px, apel, keranjang dan pilihan kelas](docs/audit-sd/beranda-baru.png) |
| Menghitung benda | [Pertanyaan di sekitar 632 px dan area gambar di 792 px](docs/audit-sd/latihan-awal.png) | [Pertanyaan di sekitar 297 px dan area gambar di 400 px](docs/audit-sd/latihan-baru.png) |

## Temuan dan perubahan

| Prioritas | Hambatan yang ditemukan | Perubahan yang bisa dicoba |
| --- | --- | --- |
| Tinggi | Anak yang belum lancar membaca harus memahami beberapa paragraf sebelum mencoba. | Di beranda ada apel yang bisa dipetik satu per satu. Ikon tangan menunjuk sasaran pertama. Tombol **Dengarkan** membacakan instruksi dan hitungan. |
| Tinggi | Gambar otomatis tertutup mulai soal ketiga, termasuk ketika informasi yang perlu dihitung hanya ada di gambar. | Benda, diagram, dan data yang dibutuhkan tetap terlihat pada kelima soal. Jika anak menutup gambar lalu membukanya, tanda hitung tetap ada sampai soal berganti. |
| Tinggi | Anak kelas 1 perlu mengetik dan membaca pilihan alasan yang panjang. | Ada tombol angka, penanda urutan pada apel, pilihan alasan singkat, dan tombol suara terpisah. Mendengar pilihan tidak memilihkannya. Apel yang diambil diberi garis silang. |
| Tinggi | Hasil dan petunjuk bisa muncul di bawah layar. Navigasi keyboard cepat bisa kehilangan fokus. | Petunjuk dan hasil dibawa ke area pandang. Fokus keyboard mengikuti langkah, termasuk saat tombol yang baru dipakai hilang. |
| Sedang | Istilah seperti CPA dan model sulit ditebak dari menu. | Lima tujuan memakai ikon beserta label. **Bermain** membuka urutan benda, gambar, lalu simbol. **Contoh** menyediakan pilihan gambar mobil, motor, mangga, stroberi, dan semangka. |
| Sedang | Beberapa soal kelas atas hanya menampilkan angka dan label. | Anak dapat memajukan jam, menyusun lapisan kubus dan mengurutkan kartu data. Gambar sudut, satuan, perbandingan dan puluhan mendampingi soal terkait. |
| Sedang | Pada layar kecil label akhir garis bilangan terpotong. Saat teks diperbesar, beberapa kontrol dan tautan terlalu lebar. | Penanda mengikuti ujung garis. Navigasi, pilihan gambar, dan tombol jawaban menyesuaikan ruang yang tersedia. |

## Cara mendampingi

1. Buka [Petik apel](http://127.0.0.1:4322/) tanpa akun. Coba tiga apel merah, tambah dua kuning, lalu ambil satu dari keranjang. Minta anak menunjukkan apel yang dipindah. Salah pilih memberi kesempatan menghitung ulang. **Main lagi** mengubah jumlah awal atau tambahan.
2. Buka [Menghitung benda](http://127.0.0.1:4322/belajar/menghitung). Ketuk ikon suara di samping petunjuk apel. Biarkan anak menyentuh apel dalam urutan apa pun. Sentuh kembali untuk membatalkan tanda. Minta anak memilih angka dan mendengarkan masing-masing alasan.
3. Jika perlu, pilih **Lihat contoh**. Peragakan dengan sendok, lalu cocokkan benda dengan gambar dan angka. Setelah lima soal, coba kegiatan tanpa layar. Anak boleh melewati soal dan berhenti kapan saja.
4. Sesuaikan tantangan. Coba [jam](http://127.0.0.1:4322/belajar/waktu), [pecahan](http://127.0.0.1:4322/belajar/pecahan), [sudut](http://127.0.0.1:4322/belajar/sudut), [volume](http://127.0.0.1:4322/belajar/volume), atau [median](http://127.0.0.1:4322/belajar/median). Tanyakan bagaimana anak mendapat jawabannya.

## Pemeriksaan desain dan teknis

Peninjauan manual mengikuti [alur Hallmark proyek](HALLMARK-WORKFLOW.md) dan [daftar periksa UI anak](UI-UX-CHILD-ANTI-SLOP.md). Perkiraan internal **14 dari 15** untuk alur utama. Objek matematika menjadi fokus. Tidak ada peringkat, hitung mundur, atau hadiah berdasarkan lama layar. Gerak apel singkat dan dapat dinonaktifkan lewat preferensi pengurangan gerak. Satu butir dekorasi diberi 0 karena awan dan pagar membantu suasana kebun tanpa mewakili bilangan. Skor ini menilai desain internal saja.

- Perintah `npm run test:all` berhasil. Pemeriksaan Astro melaporkan 0 kesalahan dan 0 peringatan. Sebanyak 452 tes unit dan komponen, 2 tes server, serta 42 tes Playwright lulus. Pengujian akun memakai data sementara. Cakupan baru meliputi urutan menghitung, koreksi, bantuan suara, keyboard, sentuhan, jumlah benda dan tautan beranda saat JavaScript tidak aktif.
- Tangkapan layar beranda, daftar materi kelas 1, soal menghitung, daftar permainan, permainan menggabungkan benda, dan katalog contoh ditinjau pada lebar 375, 768, 1024 dan 1440 px.
- Pemeriksaan lebar halaman awal mencakup 130 rute pada 320 dan 375 px. Pada lebar 375 px pemeriksaan diulang dengan ukuran huruf dasar 200%. Tidak ditemukan gulir horizontal pada sampel tersebut. Keadaan setelah setiap interaksi belum dipindai menyeluruh untuk semua rute.
- Target sentuh utama pada alur petik apel dan menghitung diperiksa terhadap ukuran 44 × 44 piksel CSS. Pengujian mencakup sejumlah pasangan warna dan fokus. Pemeriksaan ini belum mencakup sertifikasi WCAG.
- Uji suara menggunakan simulasi layanan suara dengan dan tanpa dukungan. Fitur memakai suara bahasa Indonesia di browser, mengutamakan suara lokal. Ketersediaan, pengucapan, dan kemungkinan pemrosesan daring bergantung pada perangkat. Tidak ada akses mikrofon. Permainan di beranda tidak mencatat hasil.
- Uji langsung dengan anak, perangkat sentuh fisik, pembaca layar, dan pengucapan suara di Safari maupun Android belum dilakukan. Sebagian penjelasan kelas atas, panduan, dan pengaturan akun masih membutuhkan pendamping.

## Uji berikutnya bersama anak

Minta pendamping mengamati apakah anak menemukan apel tanpa petunjuk lisan, bisa menghitung tiga benda sekali per benda, bisa membetulkan satu tanda, dan bisa menjelaskan mengapa jumlahnya berubah. Untuk kelas atas, minta anak memprediksi volume sebelum menambah lapisan atau memilih kartu tengah setelah mengurutkan data. Catat bagian yang membingungkan dan kapan anak ingin istirahat. Keberhasilan utama ialah anak bisa mengulangi idenya dengan benda lain.

## Dasar penilaian

Panduan [W3C untuk kemudahan memahami antarmuka](https://www.w3.org/TR/coga-usable/) menjadi acuan untuk bahasa sederhana dan petunjuk yang dapat dikenali. Ukuran kontrol mengacu pada [ukuran sasaran sentuh yang ditingkatkan](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html). Hubungan benda, gambar, dan simbol mengikuti [panduan pembelajaran matematika sekolah dasar dari IES](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/WWC2021006-Math-PG.pdf). Ketersediaan suara diperiksa melalui [daftar suara perangkat pada Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices).
