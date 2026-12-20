# Bisakah anak yang belum lancar membaca belajar sendiri?

> Catatan ini merekam pengujian sebelum pemasangan suara kloning. Lihat [pemandu lokal](SUARA-LOKAL.md) dan [audit panduan ringkas](AUDIT-PANDUAN-RINGKAS.md) untuk suara dan tombol yang sekarang. Tautan MP3 di bawah kini memutar klip sintetis.

**Alur menghitung sudah bisa diselesaikan dari beranda sampai penutup dengan sentuhan dan panduan bahasa Indonesia.** Uji di Chromium melewati tiga tantangan kebun dan lima soal tanpa mengetik, masuk akun, atau membuka petunjuk orang dewasa. Kemandirian anak di dunia nyata masih perlu diuji bersama anak. Ketersediaan suara Indonesia di perangkat dan kemampuan mengenali angka ikut menentukan.

## Cara mencoba

1. Buka [kebun apel](http://127.0.0.1:4322/) dan ketuk **Dengarkan**. Sentuh apel, pilih banyaknya, lalu ikuti panah. Sesudah tiga tantangan, ketuk **Coba sendiri**.
2. Jika langsung membuka [latihan menghitung](http://127.0.0.1:4322/belajar/menghitung), ketuk **Pandu aku**. Pilihan suara berlaku selama sesi di tab yang sama. **Matikan suara** menghentikan panduan. Ikon suara pada satu pilihan hanya membacakan pilihan itu.
3. Ketuk setiap apel. Cocokkan angka terakhir dengan tombol angka. Dengarkan tiga cara, ketuk satu, lalu tekan centang. Anak bisa mendengar ulang tanpa memilih jawaban.
4. Perbaiki bagian yang belum tepat. Ikuti panah ke soal berikutnya. Setelah lima soal, dengarkan ajakan mencoba kegiatan di luar layar.

## Perubahan sepanjang sesi

| Tahap | Hambatan yang ditemukan | Perubahan dan bukti layar |
| --- | --- | --- |
| Mulai | Anak perlu mengenali tombol dan tahu benda mana yang bisa disentuh. | [Ikon pengeras suara dan tangan](docs/audit-sd/mandiri/awal.png) menunjukkan cara mulai. Apel berpindah dari pohon ke keranjang. |
| Pindah ke latihan | Suara berhenti saat pindah halaman. Gambar bantuan bisa menghilang sebelum anak siap. | [Empat langkah bergambar](docs/audit-sd/mandiri/mulai.png) menunjukkan letak soal, angka, cara, dan pemeriksaan. Saat dipandu, tiap soal dimulai dengan gambar terbuka. |
| Menjelaskan cara | Tiga pilihan tertulis sulit dibedakan. Anak perlu tahu bagian mana yang sedang dibacakan. | [Sorotan mengikuti suara](docs/audit-sd/mandiri/cara.png). Saat anak mengetuk angka kelas 1, tiga cara dibacakan bergiliran tanpa memilihkan jawaban. Setiap cara punya gambar dan tombol dengar sendiri. |
| Mencoba ulang | Anak mengulang bagian yang sudah benar atau menghapus tanda hitung lama secara tidak sengaja. | [Saran perbaikan](docs/audit-sd/mandiri/coba.png) memisahkan angka dan cara. Saat anak memilih **Ubah angka**, hitungan dimulai kembali. Pilihan cara yang benar tetap terpilih. **Pilih cara** mempertahankan angka yang benar. |
| Memahami hasil | Tanda benar saja belum menjelaskan mengapa jawaban tepat. | [Hasil bergambar](docs/audit-sd/mandiri/benar.png) menghubungkan jumlah benda dengan bilangan terakhir. Tombol hijau mengarah ke soal baru. |
| Selesai | Penutup mengandalkan bacaan. | [Ringkasan dan kegiatan sendok](docs/audit-sd/mandiri/selesai.png) disertai suara, ajakan istirahat, serta pilihan mengulang atau berganti materi. |

### Mengapa hasil itu benar?

Gambar berikut diambil dari latihan kelas 1 setelah angka dan cara tepat. Setiap gambar memakai data soal yang baru dikerjakan.

| Menghitung | Menjumlah | Mengurangi |
| --- | --- | --- |
| ![Angka terakhir menunjukkan banyak apel](docs/audit-sd/mandiri/ok-menghitung.png) | ![Urutan angka berlanjut dari merah ke kuning](docs/audit-sd/mandiri/ok-menjumlah.png) | ![Apel yang diambil dicoret dan tidak diberi nomor](docs/audit-sd/mandiri/ok-mengurangi.png) |

| Membandingkan | Mengenal sisi |
| --- | --- |
| ![Hanya apel tanpa pasangan yang dinomori](docs/audit-sd/mandiri/ok-membandingkan.png) | ![Setiap sisi diberi satu nomor sampai kembali ke titik awal](docs/audit-sd/mandiri/ok-bangun.png) |

## Suara yang terdengar

Empat kutipan asli dari sampel berbahasa Indonesia dipotong dan diratakan volumenya secara lokal. Tidak ada kloning suara atau unggahan rekaman utuh. Berkas MP3 di `public/audio/pemandu/` ikut tersaji sebagai aset publik jika aplikasi diterbitkan.

| Momen | Detik rekaman asal | Putar klip |
| --- | --- | --- |
| Sapaan di kebun | 2,361–3,823 | [Apa kabar hari ini?](public/audio/pemandu/sapa.mp3) |
| Awal latihan | 23,245–26,620 | [Mari kita mulai perjalanan yang menyenangkan ini.](public/audio/pemandu/mulai.mp3) |
| Penyemangat saat keliru | 15,748–18,640 | [Jangan takut untuk melakukan kesalahan.](public/audio/pemandu/coba.mp3) |
| Penutup sesi | 18,754–23,088 | [Setiap tantangan adalah kesempatan untuk belajar dan bertumbuh.](public/audio/pemandu/selesai.mp3) |

Sampel tidak memuat semua angka, soal, dan variasi alasan. Peramban membacakan bagian itu melalui Web Speech dengan bahasa `id-ID`. Suara lokal diutamakan. Sebagian perangkat memakai layanan suara daring. Nama profil dan jawaban yang diketik tidak diberikan ke pembaca. Aplikasi tidak menggunakan mikrofon.

Jika panduan senyap, coba ikon suara dan periksa volume serta ketersediaan suara Indonesia. Jika hanya klip yang terdengar, anak tetap bisa memakai gambar dan tanda hitung. Pendamping mungkin perlu membacakan soal dan pilihan. Peramban juga dapat membatasi pemutaran otomatis ketika berpindah halaman.

## Hasil verifikasi teknis

- `npm run test:all` lulus dengan 478 pengujian unit dan komponen, 2 pengujian server, serta 47 pengujian Chromium. Pemeriksaan tipe bersih dan 130 halaman berhasil dibangun.
- [Uji perjalanan lengkap](tests/e2e/guided-session.spec.ts) memakai simulasi sentuhan 375 × 812. Empat MP3 diputar sampai selesai di Chromium. Teks, urutan, pembatalan, dan sorotan suara dinamis diuji dengan simulasi mesin pembaca Indonesia. Uji terpisah memeriksa perilaku saat pembaca tidak tersedia dan saat gerakan dikurangi.
- [Uji gambar dan suara](tests/components/VoiceGuide.test.tsx) memeriksa pilihan pada lima materi kelas 1 dan dua permainan awal, kecocokan ilustrasi hasil, serta pencegahan narasi lama memotong instruksi baru.
- Pada 130 halaman, panduan diuji dalam keadaan aktif dan nonaktif pada lebar 320, 375, 768, dan 1366 piksel serta 375 piksel dengan huruf 200%. Tidak ditemukan luapan horizontal pada 1.300 pemeriksaan tampilan awal. Gambar resep pada materi perbandingan kini dapat berpindah baris.
- Sebanyak 124 halaman memiliki kendali panduan. Enam halaman untuk masuk, daftar, keluarga, progres, panduan pendamping, dan privasi berada di luar jalur latihan anak. Materi lanjutan masih dapat memerlukan pengetikan dan pendampingan. Cakupan alur tanpa papan ketik yang diuji dari awal hingga selesai adalah sesi menghitung.

## Hal yang perlu diamati bersama anak

Uji di atas belum mengukur pemahaman anak atau kejernihan keluaran pengeras suara ponsel. Pada uji langsung, amati apakah anak menemukan ikon suara, mengetuk setiap benda satu kali, mengerti pilihan yang disorot, memperbaiki satu bagian saja, dan berhenti saat sesi berakhir. Catat kapan anak pertama kali meminta bantuan. Setelah layar ditutup, minta anak memperagakan cara yang sama dengan sendok. Bila anak lelah atau ingin berhenti, akhiri sesi.

[Tinjauan ilustrasi sebelumnya](AUDIT-ILUSTRASI-SD.md) · [Tinjauan awal UI untuk SD](AUDIT-UI-SD.md)
