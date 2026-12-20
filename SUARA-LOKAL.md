# Suara pemandu PahamHitung

Aplikasi lokal memakai satu profil sintetis dari rekaman narator. Sapaan, hitungan, soal baru, pilihan alasan, petunjuk, pembahasan, dan penutup menggunakan profil yang sama. Aplikasi tidak merekam suara anak.

## Cara mendengar

Buka [penjumlahan mangga](http://127.0.0.1:4322/contoh/mangga-menjumlah), lalu pilih **Pandu aku**. Jika tab sudah terbuka saat aplikasi diperbarui, muat ulang dahulu. Dari [kebun apel](http://127.0.0.1:4322/), gunakan **Dengarkan**. Saat panduan aktif, tombol pengeras suara di dekat soal mengulang pertanyaannya. Angka dibaca sekali ketika dipilih. Pilihan alasan dibacakan bergantian hanya jika anak menekan **Dengar semua cara**. Tombol **Matikan suara** menghentikan panduan.

Empat klip pendek sudah dihasilkan ulang melalui profil lokal. Sapaan dipakai saat membuka suara di kebun apel. Latihan langsung membacakan soal dan memberi satu tanggapan tanpa menyisipkan klip motivasi. [Dengarkan sapaan](public/audio/pemandu/sapa.mp3) atau [putar kalimat pembuka](public/audio/pemandu/mulai.mp3). Sebagian kalimat dinamis memerlukan beberapa detik saat pertama diputar. Jika audio gagal disiapkan saat mode lokal aktif, aplikasi memberi tanda dan anak bisa mencoba lagi. Pemutar tidak beralih ke suara lain di tengah sesi.

## Cara kerja dan privasi

- Potongan bahasa Indonesia dari detik 0,610 sampai 7,605 digunakan sebagai acuan satu penutur. FFmpeg menyaring frekuensi rendah dan menyiapkan audio mono 24 kHz. Model mengubahnya menjadi profil suara lokal. Hasil sintetis bisa berbeda dari intonasi dan pelafalan asli.
- Profil privat berada di `data/pemandu/profile.npy`. Model, lingkungan Python, dan cache ucapan tersimpan di `.cache/pemandu/`. Keduanya diabaikan Git. Profil suara dan rekaman utuh tidak ikut masuk ke `dist`. Empat MP3 sintetis di `public/audio/pemandu/` ikut dalam hasil build.
- Saat menghitung, peramban mengunduh satu kamus tetap berisi 76 potongan ucapan sintetis di `/audio/pemandu/kata-hitung.json` lalu menyusun WAV sendiri. Unduhan sekitar 5,9 MiB pada profil ini. Tidak ada angka masukan, hasil atau urutan bunyi yang dikirim ke server. Paket dibuat oleh `npm run voice:prepare` dan diabaikan Git. Tanpa profil lokal, kalkulator hanya memakai suara Indonesia perangkat yang ditandai lokal. Jika suara tidak tersedia, gambar dan tombol tetap berfungsi.
- Server lokal mengubah simbol dan angka menjadi kata Indonesia, memisahkan digit desimal, dan membagi petunjuk panjang menjadi bagian lebih pendek. Tampilan angka dan penilaian jawaban tidak berubah. Proses sintesis bekerja di Mac ini tanpa mengirim rekaman ke layanan eksternal.
- Pemutar mengirim teks pembelajaran ke `/api/pemandu` pada server aplikasi yang sama. Server memeriksa asal permintaan serta koneksi lokal. Kata sandi, profil anak, dan isi kolom jawaban bebas tidak dimasukkan ke pembaca. Audio dinamis disimpan sementara di memori dengan batas 24 MiB. Daftar tetap dari tahap persiapan disimpan di cache proyek.
- Jalankan dengan `npm start` memakai alamat bawaan `127.0.0.1`. Mode kloning diaktifkan saat server menemukan profil dan model pada instalasi lokal. Di instalasi tanpa profil atau saat server terikat ke alamat publik, teks dinamis menggunakan pembaca perangkat yang mungkin bekerja daring. Menyalin folder `dist` saja tidak membawa mesin kloning. Jangan publikasikan profil atau membuka layanan sintesis lokal melalui proksi publik.

## Menyiapkan ulang di Mac

Instalasi sekarang sudah siap. Perintah ini berguna bila profil diganti atau cache lokal hilang. Gunakan sampel satu penutur yang penggunaannya telah diizinkan. Komputer memerlukan Node sesuai `.nvmrc`, `uv`, FFmpeg, dan curl.

```sh
npm run voice:setup -- "/lokasi/sampel.m4a" 0.61 6.995
npm run build
npm start
```

Dua bilangan terakhir adalah detik mulai dan durasi yang digunakan untuk rekaman saat ini. Sesuaikan ketika memakai berkas lain. Perintah ini mengganti profil, paket suara kalkulator, dan empat MP3. Bila profil sudah ada, `npm run voice:setup` tanpa argumen memeriksa model lalu mengisi cache kembali. Untuk meregenerasi klip saja beserta ucapan yang sering dipakai, jalankan `npm run voice:prepare`. Bangun ulang dan mulai ulang server setelah mengganti profil.

Perintah `curl -s http://127.0.0.1:4322/api/pemandu` menampilkan `{"mode":"local"}` pada instalasi ini. Saat penyambungan gagal, periksa server aplikasi dan ikon suara. Beberapa peramban meminta interaksi pengguna sebelum pemutaran.

## Verifikasi

`npm run test:all` mencakup pemeriksaan tipe, pemformatan angka, interupsi ucapan, pemeriksaan asal permintaan, pengujian audio WAV model lokal saat profil tersedia, serta alur browser. [Pengujian pemutar](tests/e2e/local-narration.spec.ts) menggunakan audio pendek terkontrol. [Pengujian server](tests/server/voice.test.mjs) juga menjalankan model asli jika tersedia.

Pada [audit umpan balik](AUDIT-UMPAN-BALIK.md), 581 pengujian unit dan komponen, 5 pengujian server, dan 84 pengujian Chromium lulus. Pemilihan pemutar lokal diperiksa pada 128 halaman berpanduan dari 134 halaman. Enam halaman lainnya mencakup akun, keluarga, progres, privasi, serta panduan pendamping.

Jalankan `npm run voice:audit` setelah build untuk memeriksa narasi awal lewat ketukan tombol utama. Pemeriksaan memakai profil lokal, peramban Chromium terisolasi, dan satu variasi soal per halaman. Audio yang siap disimpan di cache lokal. [Tabel hasil 128 halaman](docs/audit-sd/pemandu.csv) mencatat durasi dan amplitudo WAV sebelum pengaturan kecepatan pemutar. Angka-angka tersebut memeriksa apakah audio dihasilkan, tetapi tidak membuktikan ketepatan setiap pelafalan.

Uji langsung di Chromium dengan pembaca perangkat dinonaktifkan meliputi contoh mangga, ketiga tantangan kebun, lima soal menghitung, perbaikan jawaban, dan kegiatan penutup. Di menu Tabel, pemutaran diperiksa pada keempat operasi, pilihan jawaban, petunjuk, dan tanggapan benar. Perintah `npm run voice:prepare` menyiapkan angka 0 sampai 100 untuk langkah hitung. Lihat [audit tabel](AUDIT-TABEL-HITUNG.md) untuk rincian dan tangkapan layar. Sebagian hasil disimak satu per satu, termasuk angka 0–10, bilangan negatif, daftar bilangan, desimal, dan persentase. Pelafalan setiap variasi soal belum diperiksa manusia. Pengujian perangkat fisik lain dan uji pemahaman bersama anak belum dilakukan.

Pada [audit panduan ringkas](AUDIT-PANDUAN-RINGKAS.md), seluruh 128 audio pembuka berhasil dibuat. Median durasi WAV adalah 3,75 detik untuk satu variasi tetap per halaman. Durasi aktual tergantung soal, kecepatan putar, dan waktu tunggu pemrosesan.

Di [Belajar dan Bermain](AUDIT-BELAJAR-BERMAIN.md), pemeriksaan langsung meliputi pembuka, peragaan kelompok sama banyak, pembagian per putaran, perpindahan ke Simbol, dan mendengarkan angka tanpa mengubah jawaban. Pemutaran otomatis menggunakan satu urutan gambar dan ucapan. Saat panduan dinonaktifkan, contoh tetap bisa berjalan tanpa suara.

## Atribusi

Model [Pocket TTS Indonesian oleh anak10thn](https://huggingface.co/anak10thn/pocket-tts-indonesian) menggunakan arsitektur [Kyutai Pocket TTS](https://github.com/kyutai-labs/pocket-tts) dan data [LEMAS](https://huggingface.co/datasets/LEMAS-Project/LEMAS-Dataset-train). Kartu model mencantumkan [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Proyek memakai bobot ONNX INT8 enam lapis pada revisi `382fe85ca848546efb04bf1b7fdba78c6396e2ce` tanpa melatih ulang bobot. Pemrosesan sampel, pemenggalan teks, pembacaan matematika, dan pengaturan pemutaran diterapkan di proyek ini.
