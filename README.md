# PahamHitung
## Web Simulasi Penjumlahan SD — Fase A, B, C

Versi aplikasi **0.3.0**. Lihat [catatan versi](CHANGELOG.md) untuk perubahan, batas cakupan, dan hasil verifikasi.

> Status: Lab penjumlahan + 30 aktivitas inti dengan contoh CPA + 14 permainan CPA + 60 contoh visual + 4 tabel hitung + kalkulator penjelas + akun pendamping lokal
>
> Astro 7.5 · Preact 11 · TypeScript 6 · Node.js 26 LTS · SQLite
>
> Design guardrail: Hallmark + project-specific Anti-AI-Slop  
> Fokus modul pertama: Penjumlahan

---

## Jalankan aplikasi lengkap

### Belajar tanpa suara

Anak bisa langsung mencoba sebagai tamu. Mulai dari [kebun apel](http://127.0.0.1:4322/), ikuti tangan yang menunjuk buah, lalu cocokkan jumlah di keranjang dengan titik pada tombol. Panah membuka tantangan berikutnya. Seusai tiga tantangan, panah **Coba sendiri** membuka latihan menghitung.

Dalam latihan, ikuti sorotan dari **Gambar** ke **Angka**, **Cara**, lalu **Periksa**. Centang menandai bagian yang tepat. Panah melingkar menandai bagian yang perlu dicoba lagi. Jika anak memilih angka yang benar, ia bisa mengubah cara saja. Lihat [audit tanpa suara](AUDIT-TANPA-SUARA.md) untuk contoh layar dan batas pengujian.

### Mencoba pilihan alasan

Segitiga di samping setiap cara memutar gambar satu kali tanpa memilih jawaban. Anak bisa membandingkan beberapa cara terlebih dahulu. Saat gerak minimal aktif, ketuk panah untuk maju satu langkah. Ketuk gambarnya untuk memilih, lalu ketuk centang untuk memeriksa. Lihat [audit pilihan alasan](AUDIT-PILIHAN-CARA.md) untuk contoh sebelum dan sesudah serta hasil uji per halaman.

### Melihat bagian yang perlu dicoba lagi

Ketika angka keliru, gambar memasangkan benda dengan titik pilihan anak. Tempat kosong menunjukkan yang kurang. Coretan menunjukkan yang berlebih. Untuk alasan yang keliru, ikuti panah dari pilihan anak ke contoh dengan benda yang sama. Ketuk segitiga biru untuk mengulang peragaan. Tombol hijau mengembalikan anak ke bagian yang perlu diperbaiki. Bagian yang sudah tepat tetap terisi.

Lihat [perbandingan sebelum dan sesudah serta hasil uji tanpa suara](AUDIT-UMPAN-BALIK.md).

### Ketika satu bagian sudah tepat

Centang hijau di atas menunjukkan pilihan yang tetap tersimpan. Jika angkanya tepat, bandingkan cara yang kamu pilih dengan gambar di bawah panah. Ketuk **Pilih cara** untuk mencocokkan gambar lagi. Kalau caranya sudah tepat, ikuti peragaan sampai terlihat mana yang kurang atau berlebih. Ketuk **Ubah angka** untuk memperbaiki hitungan. Contoh gambarnya atau selisihnya ikut muncul di dekat pilihan.

Lihat [audit dua jenis jawaban yang sebagian tepat](AUDIT-SEBAGIAN-TEPAT.md) untuk contoh layar dan uji tanpa suara.

### Saat anak beberapa kali salah

Di Belajar, Bermain dan Contoh, ketuk **Ubah angka** atau **Pilih cara**. Setelah dua kali keliru pada bagian yang sama, anak bisa mengetuk gambar untuk maju satu langkah. Panah kiri mengajak anak melihat kembali langkah tadi. Di akhir peragaan, ikon tangan menunjukkan pilihan yang sesuai. Setelah tiga kali keliru, contoh lengkap langsung terlihat. Anak tetap memilih dan memeriksa sendiri. Petunjuk kembali dari awal pada soal baru.

Lihat [audit kesalahan berulang](AUDIT-SALAH-BERULANG.md) untuk contoh gambar, bantuan di Lab, Kebun dan Tabel Hitung, serta hasil uji per halaman.

### Melihat mengapa jawabannya benar

Setelah angka dan cara sama-sama tepat, lihat gambar di atas hasil hijau. Misalnya, pada 9 ÷ 3, ada tiga wadah berisi tiga benda. Ketuk gambar atau segitiga biru untuk membagikan bendanya lagi. Di perangkat dengan gerak minimal, ketuk panah di dalam gambar untuk maju satu langkah. Tombol hijau di bawahnya membuka soal berikutnya.

Lihat [audit jawaban benar](AUDIT-JAWABAN-TEPAT.md) untuk perbandingan gambar, contoh langkah dan hasil uji tanpa suara.

### Coba sendiri setelah dibantu

Ketuk **Coba sendiri** di bawah penyelesaian. Anak mendapat soal sejenis dengan hasil berbeda. Anak bisa menandai benda sendiri, lalu memilih angka dan gambar cara menghitungnya. Ketuk **Periksa** untuk melihat alasannya.

**Bisa sendiri!** muncul jika kedua pilihan tepat pada pemeriksaan pertama tanpa membuka petunjuk. Jika anak menggunakan bantuan atau mengoreksi jawaban, **Berhasil bersama!** menawarkan soal baru. Latihan singkat ini tidak mengubah nilai atau catatan soal utama. Lihat [audit latihan mandiri](AUDIT-COBA-SENDIRI.md) untuk alur di ponsel, hasil uji per halaman dan cara mengamati pemahaman anak.

### Gambar baru setelah berhasil mandiri

Sesudah **Bisa sendiri!**, pilih **Gambar baru**. Anak menghitung dari situasi lain, lalu memilih gambar matematika yang cocok. Contohnya, penonton di kursi dipasangkan dengan titik di papan sepuluh. Anak boleh memperbesar gambar dan mengubah pilihan sebelum memeriksa. **Bisa dengan gambar baru!** muncul jika kedua pilihan tepat sejak pemeriksaan pertama tanpa petunjuk. Lihat [contoh dari 30 materi dan hasil audit](AUDIT-GAMBAR-BARU.md).

### Soal campuran setelah Gambar baru

Setelah angka dan pasangan tepat pada percobaan pertama tanpa bantuan, pilih **Soal campuran**. Dalam tiga cerita bergambar, pilih cara menghitung lebih dahulu. Kemudian pilih angka dan ketuk **Periksa**. Anak bisa mengubah pilihan, mengulang peragaan, atau membuka **Petunjuk** tanpa menyalakan suara.

Di akhir, tiap gambar dipasangkan dengan cara yang tepat. Centang pada cara berarti anak memilihnya dengan benar sejak pemeriksaan pertama tanpa bantuan. Lampu menandai cara yang perlu bantuan. **Campuran lagi** mendahulukan materi yang perlu dilatih dengan bilangan baru. Lihat [ilustrasi dan hasil uji soal campuran](AUDIT-SOAL-CAMPURAN.md).

### Hitung sendiri setelah Soal campuran

Jika cara dan hasil ketiga soal tepat sejak pemeriksaan pertama tanpa bantuan, ketuk **Hitung sendiri**. Anak mendapat tiga soal baru dengan urutan dan hasil berbeda. Anak bisa menandai gambar atau mengetik hitungan, lalu mengisi jawabannya sendiri. Pada soal dengan jumlah kecil, tombol titik biru dapat diketuk berulang untuk membuat jawaban tanpa mengetik.

Tidak ada kartu pilihan atau panduan suara dalam tahap ini. **Contoh** memperagakan soal lain. **Soalku** mengembalikan pekerjaan anak. Di ringkasan, centang berarti cara dan hasil sudah cocok sejak awal, kalkulator berarti hasil tepat tetapi cara belum terverifikasi, dan lampu berarti ada bantuan atau perbaikan. Lihat [audit Hitung sendiri](AUDIT-HITUNG-SENDIRI.md).

### Cerita bergambar setelah Hitung sendiri

Jika ketiga soal **Hitung sendiri** mendapat centang, ketuk **Cerita bergambar**. Buka adegan awal dan ketuk **Lanjut** untuk melihat apa yang terjadi. **Jawab** membuka gambar yang bisa dicoret. Anak bisa melihat ulang adegan dengan panah melingkar tanpa kehilangan pekerjaannya. Jawaban dibuat sendiri dengan angka atau titik untuk jumlah kecil. Tidak ada kartu pilihan atau panduan suara.

**Contoh** memakai situasi sejenis dengan bilangan berbeda. Setelah selesai, **Cerita lagi** mengubah urutan dan hasil. Lihat [audit dan gambar 30 materi](AUDIT-CERITA-BERGAMBAR.md).

### Cerita dua langkah

Setelah tiga centang mandiri di **Cerita bergambar**, buka **Cerita dua langkah**. Lihat kedua kejadian sampai akhir. Isi hasil pertama dan ketuk **Lanjut**. Gambar kedua memakai angka yang dimasukkan anak. Ketuk panah pada angka 1 untuk mengubahnya. Isi hasil akhir dan ketuk **Periksa**. Kedua hasil diperiksa bersama. Anak dapat memakai coretan, mengetik angka, atau membuat titik untuk jumlah kecil.

Centang berarti dua jawaban tepat sejak pemeriksaan pertama tanpa contoh. Lampu menandai keberhasilan setelah melihat contoh atau memperbaiki jawaban. Mengulang adegan dan mengubah angka sebelum diperiksa tetap termasuk mencoba sendiri. [Lihat contoh, uji teknis, dan cara mengamati anak](AUDIT-CERITA-DUA-LANGKAH.md).

### Cerita mandiri

Setelah tiga centang di **Cerita dua langkah**, ketuk **Cerita mandiri**. Anak melihat satu gambar dan satu pertanyaan akhir. Biarkan ia memilih sendiri apa yang hendak dihitung. Anak boleh menandai benda, mencoret yang pergi, memindahkan benda ke kelompoknya, atau membuka ikon papan ketik untuk menuliskan cara. Isi jawaban dengan angka atau titik, lalu ketuk **Periksa**. Kegiatan ini hening.

Centang berarti hasil dan cara cocok sejak pemeriksaan pertama. Ikon kalkulator berarti hasil tepat dan cara belum bisa dipastikan. Lampu menunjukkan penggunaan contoh atau perbaikan. **Cerita lagi** memberi tiga soal baru. Lihat [audit, gambar dan cara mengamati urutan hitung](AUDIT-CERITA-MANDIRI.md).

### Detektif cerita

Tiga centang di **Cerita mandiri** membuka kaca pembesar **Detektif cerita**. Anak memilah benda yang bercampur, angka dalam satuan yang sama dan kelompok yang ditandai hati atau bintang. Ada satu pertanyaan akhir, tanpa pilihan jawaban, petunjuk urutan, atau panduan suara. Anak menandai gambar atau menulis cara, lalu memasukkan hasil sendiri. Setiap cerita diperiksa terpisah.

[Audit Detektif cerita](AUDIT-DETEKTIF-CERITA.md) memuat contoh untuk 30 materi, aturan penilaian dan cara mencoba dengan benda di rumah.

### Apa yang kurang?

Sesudah tiga centang di **Detektif cerita**, anak dapat membuka **Apa yang kurang?**. Empat cerita mengajak anak menemukan informasi yang kurang, meminta satu atau dua data sesuai kebutuhan, serta mengenali kapan ia sudah bisa menjawab. Sentuh gambar untuk menaruh tanda tanya lalu tekan **Tanya**. Anak dapat menulis pertanyaan singkat sebagai alternatif. Seluruh kegiatan berlangsung tanpa pilihan jawaban dan tanpa narasi.

[Laporan audit Apa yang kurang?](AUDIT-APA-YANG-KURANG.md) berisi contoh kelas 1–6, penilaian terpisah untuk data dan hitungan, serta cara mencoba dengan benda nyata.

### Tanya sendiri

Delapan centang pada empat cerita di **Apa yang kurang?** membuka **Tanya sendiri**. Anak mencari informasi yang perlu ditanyakan dari gambar biasa tanpa amplop, pilihan jawaban, atau suara. Ia bisa menunjuk gambar lalu menekan **Tanya**, menulis pertanyaan singkat, atau langsung menjawab jika informasi sudah cukup. Jumlah yang belum diketahui boleh diabaikan bila tidak berhubungan dengan pertanyaan.

[Laporan audit Tanya sendiri](AUDIT-TANYA-SENDIRI.md) memuat contoh setiap materi, hasil uji, dan kegiatan untuk mengamati cara anak bertanya di luar aplikasi.

### Kata-kataku

Setelah dua kolom di **Tanya sendiri** tercentang pada keempat cerita, anak dapat menuliskan pertanyaan bebas tanpa menunjuk gambar. Bila anak mendiktekan kalimatnya, centang **Diketik pendamping** sebelum mulai. Angka baru muncul setelah pertanyaan yang sesuai dikirim. Satu cerita dapat langsung dihitung. Pertanyaan diproses di perangkat dengan aturan bahasa Indonesia, tanpa mikrofon atau layanan bahasa eksternal.

[Laporan audit Kata-kataku](AUDIT-KATA-KATAKU.md) memuat contoh bahasa anak, batas pengenalan pertanyaan, tangkapan layar, dan uji seluruh materi.

### Panduan suara opsional

Di beranda, sentuh apel satu per satu, pilih banyaknya, lalu coba tambah dan ambil satu. **Dengarkan** menyalakan panduan suara yang ikut ke latihan di tab yang sama. Setelah selesai, **Coba sendiri** membuka latihan menghitung. Anak juga bisa langsung memilih kelas 1–6.

Untuk mengaktifkan suara di latihan kelas 1, tekan **Pandu aku**. Sentuh setiap apel untuk mendengar hitungan. Ketukan pada angka hanya membacakan angka itu. Pilih **Dengar semua cara** untuk membacakan daftar, atau ketuk ikon di sebelah satu alasan. **Matikan suara** menghentikan panduan di tab ini. Panduan, soal, angka, dan tanggapan menggunakan satu profil suara saat [pemandu lokal](SUARA-LOKAL.md) aktif. Permainan di beranda tidak menyimpan hasil.

Lihat [hasil audit suara, ikon, Contoh dan Kalkulator](AUDIT-PANDUAN-RINGKAS.md) untuk tangkapan layar dan uji per halaman.

### Belajar dan Bermain tanpa mengetik

Di menu **Belajar** (`/belajar`), ketuk gambar kelas, lalu gambar materi. Nyalakan **Pandu aku** untuk mendengar soal. Ketuk gambar atau tombol tangan untuk satu langkah. **Putar contoh** menjalankan seluruh peragaan. Setelah selesai, tekan panah untuk memilih angka. Saat panduan aktif, pilihan tiga angka memiliki tombol dengar tersendiri. Papan 0–9 tetap ringkas dengan titik untuk menghitung.

Di menu **Bermain** (`/cpa`), coba susun benda sendiri. Sorotan menunjukkan satu langkah yang bisa dicoba, juga saat suara mati. **Putar contoh** memperagakan cara menyusun di tahap Gambar. Kembali ke Benda untuk meneruskan susunanmu. Setelah itu, coba tahap Simbol. Lihat [audit Belajar dan Bermain](AUDIT-BELAJAR-BERMAIN.md) untuk contoh tampilan dan cara menilai pemahaman anak.

### Tabel hitung

Ketuk gambar untuk menghitung satu langkah atau gunakan tombol hijau untuk mengikuti seluruh urutan. Ketuk ikon dua garis untuk menjeda. Dalam kuis, anak bisa melihat petunjuk saat salah dan mencoba menghitung bersama setelah dua percobaan. Saat panduan suara aktif, hitungan menunggu tiap angka selesai diucapkan dan kuis menampilkan tombol dengar di dekat setiap pilihan. Lihat [audit tabel untuk anak yang baru belajar membaca](AUDIT-TABEL-HITUNG.md) untuk contoh layar dan batas pengujian.

Menu **Tabel** membuka penjumlahan di `/tabel`. Operasi lain tersedia di `/tabel/pengurangan`, `/tabel/perkalian`, dan `/tabel/pembagian`. Pilih satu angka dan ketuk satu hitungan untuk melihat apel, mendengarkan contoh, lalu mencoba operasi kebalikannya. Misalnya, `/tabel/perkalian?angka=3&baris=4&hingga=5` menunjukkan 4 × 3 = 12 dan terhubung ke 12 ÷ 3 = 4.

**Sampai 5** dan **Sampai 10** membatasi angka dasar penyusun tabel. Hasil tambah dapat mencapai 20 dan hasil kali 100. Pengurangan selalu menghasilkan bilangan cacah. Pembagian selalu habis dan pembaginya 1–10. **Tabel lengkap** menampilkan semua baris untuk operasi yang dipilih, termasuk tombol cetak. **Unduh 4 tabel (PDF)** menyimpan [empat lembar A4](output/pdf/tabel-hitung.pdf) dengan contoh dan 12 soal latihan. **Tebak hasil** berisi lima soal tanpa batas waktu. Kuis dapat dimainkan sebagai tamu dan tidak menambah Catatan.

Lihat [audit belajar mandiri](AUDIT-BELAJAR-MANDIRI.md) untuk alur suara, contoh layar, hasil pengujian, dan batas dukungan perangkat.

Buka [tinjauan ilustrasi dan tata letak](AUDIT-ILUSTRASI-SD.md) dan [galeri per halaman](docs/audit-sd/tinjauan.html) untuk melihat perbandingan sebelum dan sesudah.

Lihat [audit pengalaman belajar SD](AUDIT-UI-SD.md) untuk perbandingan layar, batas pengujian, dan panduan uji bersama anak.

### Contoh visual kelas 1–6

Menu **Contoh** dan tombol **Contoh visual** di Belajar membuka `/contoh`: 5 konteks (mobil, motor, mangga, stroberi, semangka) × 12 konsep dasar. Ketuk nomor kelas atau gambar benda. Gunakan tombol tangan untuk maju satu langkah dan segitiga untuk memutar peragaan. Di **Latihan**, jumlah benda berbeda. **Hitung bersama** memperagakan caranya sesudah angka yang keliru, tanpa mengisi jawaban anak. Ini pendamping materi, bukan seluruh silabus SD.

- Benda konkret berupa kegiatan aman bersama pendamping; SVG di layar adalah representasi gambar. Kendaraan menggunakan mainan/kartu, pecahan menggunakan kertas, tanpa jalan raya atau pisau.
- Satu gambar mewakili satu unit kecuali keranjang yang jumlah isinya disebutkan. Pengurangan mencoret benda awal; kelompok puluhan berisi 10; pembagian bergiliran mempertahankan total; pecahan memakai satu utuh berukuran sama dengan bagian sama besar.
- Domain `src/learning/visual-examples/engine.ts` menggunakan generator kurikulum, seed deterministik, serta bank variasi yang mengecualikan contoh terbimbing. Evaluator kurikulum memeriksa bilangan dan alasan secara terpisah; tiga petunjuk membuka konsep, cara, lalu hasil. Menandai gambar tidak mengubah jumlah. Gambar boleh disembunyikan/dibuka manual jika seluruh informasi tetap tersedia pada soal.
- Bukti percobaan hanya di memori selama latihan terbuka: seed, jawaban/alasan, ketepatan, petunjuk, gambar, tanda hitung, dan pembagian. Tidak menulis profil, localStorage, atau Catatan keluarga; tidak menyatakan penguasaan mandiri. Pergantian latihan/halaman menghapus bukti sementara.
- Penjelasan dan semua tautan tetap terbaca tanpa JavaScript. Interaksi memakai kontrol native, fokus keyboard, penamaan gambar, target 48 px, reduced motion, dan tata letak responsif.
- Tes: `tests/unit/visual-examples.test.ts`, `tests/components/VisualExample.test.tsx`, dan `tests/e2e/visual-examples.spec.ts`. Jalankan pemeriksaan yang tercantum di bawah sebelum menyerahkan perubahan.

### Server lokal

Gunakan Node.js 26 LTS. Backend memakai SQLite bawaan Node.js dan membaca modul TypeScript secara langsung. Aplikasi dapat berjalan tanpa layanan akun eksternal atau API key.

Di macOS atau Linux dengan nvm, jalankan `nvm install` dari folder proyek untuk memakai versi di [`.nvmrc`](.nvmrc). Versi npm yang dipakai untuk membuat lockfile tercantum di [`package.json`](package.json). Jika npm bawaan Node.js berbeda, gunakan `npx npm@12.2.3 ci` sebagai pengganti `npm ci` untuk memasang dependensi dengan versi yang sama.

Untuk menonaktifkan telemetri Astro, jalankan `export ASTRO_TELEMETRY_DISABLED=1` di zsh atau bash, atau `$env:ASTRO_TELEMETRY_DISABLED='1'` di PowerShell.

```sh
npm ci
npm run build
npm start
```

Buka [PahamHitung](http://127.0.0.1:4322/). Gunakan alamat `127.0.0.1`, bukan `localhost`, karena origin harus persis sama untuk permintaan akun.

Daftar dengan akun pendamping → tambah profil anak → pilih kelas → belajar → buka Catatan. Akun asli disimpan pada `data/mathyahya.sqlite`, bukan localStorage. Akun hanya berlaku pada server yang sama. Data tetap ada setelah server dihidupkan ulang. Mode tamu tetap tersedia tanpa login.

Identitas layanan adalah **PahamHitung**. Logo asli ada di `public/brand/pahamhitung-logo.png`; komponen `Brand.astro` menyesuaikan ruang kosong gambar tanpa mengubah aset. Nama berkas database, cookie sesi, dan kunci catatan browser lama sengaja tetap dipakai agar pergantian nama tidak menghilangkan akun maupun riwayat.

### Pengembangan dengan hot reload

Hentikan `npm start` terlebih dahulu. Di macOS atau Linux, jalankan perintah berikut di dua terminal dari folder proyek.

```sh
# Terminal backend
PORT=4323 APP_ORIGIN=http://127.0.0.1:4322 npm run dev:api

# Terminal frontend
npm run dev -- --host 127.0.0.1 --port 4322
```

Di PowerShell, gunakan dua terminal dengan pengaturan berikut.

```powershell
# Terminal backend
$env:PORT='4323'
$env:APP_ORIGIN='http://127.0.0.1:4322'
npm run dev:api
```

```powershell
# Terminal frontend
$env:ASTRO_TELEMETRY_DISABLED='1'
npm run dev -- --host 127.0.0.1 --port 4322
```

Astro meneruskan permintaan `/api` ke port 4323 saat pengembangan. `astro preview` hanya menyajikan berkas statis. Login membutuhkan backend.

### Pengujian

Pasang Chromium untuk Playwright saat pertama kali menguji atau setelah memperbarui Playwright.

```sh
npx playwright install chromium --only-shell
npm run test:all
```

`npm run test:all` memeriksa tipe, menjalankan tes unit, komponen, dan API, lalu membangun situs dan mengujinya di Chromium. Tes API dan Playwright memakai database terpisah dalam memori sehingga data keluarga asli tetap utuh.

Lihat [kontrak pengembangan SD dan akun](SD-LEARNING-AND-ACCOUNTS.md) untuk API, penyimpanan, batas cakupan, dan persiapan deployment. Versi ini belum mencakup seluruh silabus SD, verifikasi/pemulihan email, atau deployment cloud. Jangan deploy output statis saja dan menganggap fitur akun sudah tersedia.

## Kalkulator penjelas

Buka `/kalkulator` dari navigasi utama atau lab. Ketuk satu dari empat gambar apel untuk memperagakan operasi selangkah demi selangkah sebelum hasil muncul. Untuk soal sendiri, masukkan dua bilangan dan pilih tambah, kurang, kali, atau bagi. Hasil disertai langkah nilai tempat/dekomposisi/pembagian dan pemeriksaan dengan operasi kebalikannya. Tersedia contoh yang dapat diubah. Desimal menerima koma atau titik, tanpa pemisah ribuan, maksimal 6 digit sebelum dan 3 digit sesudah pemisah; bilangan negatif didukung. Ekspresi bertingkat, persen, dan input pecahan belum termasuk cakupan.

Mesin murni `src/learning/calculator/engine.ts` memakai pecahan BigInt agar desimal tidak mengalami galat floating-point. Pembagian nol dijelaskan dan ditolak. Jika hasil tidak mempunyai desimal tepat hingga 6 tempat, tampilkan pecahan tepat dan pendekatan desimal bertanda ≈ (pembulatan setengah menjauh dari nol). Langkah dan pemeriksaan selalu memakai nilai tepat. Perhitungan dilakukan di peramban. Angka yang diketik dan hasilnya tidak disimpan, dikirim ke server, atau dicatat sebagai penguasaan. Saat narator lokal aktif, peramban merangkai bacaan dari satu paket bunyi tetap yang disiapkan dengan `npm run voice:prepare` sebelum build. UI satu Preact island; Enter menghitung, hasil menerima fokus, edit menghapus hasil lama, kesalahan terkait input, gerakan berkurang dihormati. Domain/component/Playwright menguji hasil, langkah, validasi, keyboard, responsif, dan regresi navigasi.

Runner Playwright menerima argumen CLI, misalnya `npm run test:e2e -- --workers=2` jika pengujian paralel membebani komputer.

---

## 1. Visi Produk

Pengayaan CPA: buka `/cpa` untuk permainan benda–gambar–simbol kelas 1–6. Setiap materi pada `/belajar` juga mempunyai contoh CPA terbimbing. Catatan permainan CPA hanya di browser, terpisah dari profil akun. Lihat [kontrak CPA](CPA-LEARNING-CONTRACT.md) untuk representasi, interaksi, generator, evidence, aksesibilitas, dan pengujian.

PahamHitung bukan situs kumpulan soal dan bukan game drilling.

Produk ini adalah **lingkungan belajar matematika** yang membantu anak bergerak dari pengalaman nyata menuju pemahaman simbolik:

**REAL OBJECT → BUILD → SEE → MOVE → MODEL → WRITE → EXPLAIN → USE → INDEPENDENT**

Tujuan utama bukan membuat anak cepat menghafal fakta penjumlahan, melainkan membantu anak:

1. memahami makna kuantitas;
2. memahami operasi penjumlahan;
3. berpindah antarrepresentasi;
4. menemukan dan membandingkan strategi;
5. menjelaskan pemikiran;
6. memeriksa kewajaran jawaban;
7. menggunakan matematika dalam kehidupan sehari-hari;
8. berkembang dari bantuan menuju kemandirian.

---

## 2. Prinsip Produk

### Pedagogy before technology
Teknologi tidak menentukan pembelajaran. Kebutuhan belajar menentukan komponen teknologi yang dipakai.

### Understanding before speed
Kecepatan bukan indikator utama kecerdasan matematika.

### Concrete before abstract
Anak diberi pengalaman konkret/nyata sebelum simbol matematika ketika konsep masih baru.

### Multiple representations
Satu konsep perlu dapat dilihat melalui benda, counter, ten-frame, number line, part-whole, base-ten, dan simbol.

### Multiple strategies
Satu jawaban dapat dicapai melalui beberapa strategi yang masuk akal.

### Explain, not merely answer
Sistem menilai proses berpikir, bukan hanya hasil akhir.

### Scaffold, then fade
Dukungan diberikan saat diperlukan dan dikurangi ketika anak semakin mandiri.

### Transfer to life
Matematika harus muncul kembali dalam konteks rumah, kelas, kegiatan, pengukuran, waktu, benda, dan lingkungan sekitar anak.

---

## 3. Dokumen Project Foundation

Baca dokumen dalam urutan berikut:

1. `PROJECT-BRIEF.md`
2. `LEARNING-ARCHITECTURE.md`
3. `PHASE-A-B-C-SKILL-MAP.md`
4. `ADDITION-LEARNING-ENGINE.md`
5. `UI-UX-CHILD-ANTI-SLOP.md`
6. `TECH-ARCHITECTURE.md`
7. `HALLMARK-WORKFLOW.md`
8. `AI-CODING-INSTRUCTIONS.md`

Jangan mulai membuat halaman sebelum memahami dokumen 1–5.

---

## 4. Aturan Prioritas

Jika terjadi konflik instruksi, gunakan urutan:

1. keselamatan dan accessibility anak;
2. tujuan pedagogik;
3. cognitive load;
4. usability;
5. project design system;
6. Hallmark;
7. preferensi estetika;
8. novelty/animation.

Desain yang indah tetapi mengganggu pemahaman matematika harus ditolak.

---

## 5. MVP

MVP pertama hanya Fase A.

Fokus:

- quantity;
- joining;
- counting-on;
- part-part-whole;
- number bonds;
- make 5;
- make 10;
- doubles sederhana;
- ten-frame;
- number line;
- simple story problem;
- explain thinking;
- everyday transfer.

Jangan membangun Fase B dan C sebelum pola interaksi Fase A diuji dengan anak.

---

## 6. Definisi Keberhasilan

Produk dianggap berhasil jika anak semakin mampu menjawab:

- **Can I build it?**
- **Can I see it?**
- **Can I write it?**
- **Can I explain it?**
- **Can I use it?**
- **Can I choose a strategy?**

Bukan sekadar jika anak mengerjakan banyak soal.

---

## 7. Panduan dan kalkulator bersusun

`/bersusun` menjelaskan tambah, kurang, kali, dan bagi lewat nilai tempat, pertukaran, hasil bagian, dan sisa. Tombol panah mengubah satu langkah, segitiga memutar, dan dua garis menjeda. Pertukaran 10 ke 1 dapat dilihat di bawah tabel. Contoh tertulis tersedia tanpa JavaScript. `/kalkulator?cara=bersusun` membuka mode bersusun; Cara biasa tetap mendukung desimal, negatif, dan pecahan tepat.

Mesin murni `src/learning/calculator/column-engine.ts` menghasilkan snapshot tabel per langkah; komponen `ColumnDiagram` menampilkan baris dan kolom semantik, sedangkan `ColumnSolution` mengatur navigasi/fokus keyboard. Pengurangan mempertahankan nilai bilangan awal pada setiap pertukaran, termasuk lintasan nol; perkalian menjumlahkan hasil bagian sesuai tempat; pembagian mempertahankan nol hasil bagi dan memeriksa `a = b × q + r`, `0 ≤ r < b`. Tidak ada penyimpanan, pengiriman bilangan, atau penambahan evidence/mastery dari membaca solusi.

Setiap snapshot memiliki `guidance` (arah, instruksi, dan `cues` dengan koordinat baris/kolom sumber serta tujuan). Diagram memakai metadata ini, bukan menebak dari judul langkah: biru untuk baca, kuning dengan garis putus-putus untuk pertukaran, hijau dengan garis ganda untuk hasil yang ditulis. Panah SVG mengikuti kolom dan baris tabel yang sama; label teks serta keterangan sel menyampaikan maknanya tanpa warna. Garis hasil, garis pengurangan, dan kurung pembagian tetap konvensional. Pembagian memisahkan bagi, kalikan, kurangi, serta turunkan menjadi langkah manual; digit berikutnya tidak ditampilkan sebelum waktunya. Bantuan ini bukan penilaian kemampuan anak dan tidak memakai autoplay atau animasi.

Batas bersusun: masukan digit bilangan bulat 0–9999 tanpa pemisah ribuan; pengali maksimal 999, pembagi 1–99, dan pengurangan tidak menghasilkan negatif. Masukan di luar batas ditolak dengan arahan ke Cara biasa, bukan dibulatkan/dipotong. Hasil perkalian dapat mencapai tujuh digit. Tes mencakup snapshot deterministik, invariant nilai tempat, kasus nol/sisa, fokus/error/reset, keyboard, ukuran layar 320–1440, teks 200%, reduced motion, dan panduan tanpa JavaScript.

## 8. Hallmark

Hallmark digunakan sebagai lapisan kualitas desain dan anti-AI-slop.

Install:

```bash
npx skills add nutlope/hallmark
```

Sumber:
- https://github.com/nutlope/hallmark
- https://www.usehallmark.com/

Hallmark tidak menggantikan design system project ini.

Gunakan `HALLMARK-WORKFLOW.md` untuk prosedur kerja.
