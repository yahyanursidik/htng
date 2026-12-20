# Kata-kataku

## Apakah anak sudah bisa bertanya dengan bahasanya sendiri?

Hasil [Tanya sendiri](AUDIT-TANYA-SENDIRI.md) menunjukkan apakah anak tahu letak informasi yang perlu diminta. Sebelumnya, anak bisa menyelesaikan semua cerita dengan menunjuk. Pertanyaan tertulis bersifat opsional dan anak diarahkan kembali ke gambar bila tulisannya belum dipahami.

Tahap **Kata-kataku** memisahkan dua kemampuan itu. Anak melihat ilustrasi yang tidak bisa dipilih. Ia perlu mengungkapkan informasi apa yang dibutuhkan, mengabaikan pengecoh, dan memutuskan sendiri kapan sudah cukup untuk menghitung. Tidak ada narasi, pilihan kalimat, isian rumpang, pilihan jawaban, atau permintaan menunjuk saat anak kesulitan.

**Batas kesimpulan** — Pengujian otomatis memeriksa cara aplikasi menanggapi masukan. Belum ada pengamatan langsung dengan anak. Contoh kalimat di sini dibuat untuk pengujian. Keberhasilan aplikasi mengenali tulisan tidak membuktikan siapa yang merumuskan pertanyaannya.

## Mencoba bersama anak

1. Buka sebuah materi. Lanjutkan dari **Coba sendiri** hingga **Tanya sendiri**. Empat cerita dengan centang pada **Data** dan **Hitung** membuka [Kata-kataku](docs/audit-sd/kata-kataku/mulai.png). Bila ada yang masih memerlukan bantuan, gunakan **Cerita lagi**.
2. Jika anak belum lancar mengetik, centang [Diketik pendamping](docs/audit-sd/kata-kataku/pendamping.png) sebelum membuka tahap baru. Tunggu anak bertanya secara lisan, kemudian salin kata-katanya persis. Jangan melengkapi kata yang kurang. Penanda ini mencatat siapa yang mengetik sepanjang putaran.
3. Anak bebas menulis pertanyaan sampai 180 karakter. Kirim dengan tombol kuning **Tanya** atau Enter. Anak boleh mengubah tulisan sebelum mengirim. Bila kalimat belum jelas, tulisan tetap bisa diperbaiki.
4. Ketika informasi sudah cukup, isi hasil dan tekan **Periksa**. Angka diterima pada semua materi. Pada 18 materi anak juga bisa membuat titik sendiri. Anak boleh langsung menghitung tanpa menulis pertanyaan bila memang semua yang diperlukan sudah ada.

Satu putaran berisi empat cerita. Ada satu yang memerlukan data awal, satu yang memerlukan besarnya perubahan, satu yang memerlukan keduanya, dan satu yang bisa langsung dijawab. Urutan dan angkanya bervariasi. Tiga cerita yang membutuhkan pertanyaan mencakup materi asal dan dua materi terkait. Untuk masing-masing materi tersebut, jenis informasi yang dibutuhkan berubah dari putaran sebelumnya.

### Contoh tentang bebek

| Sebelum bertanya | Pertanyaan anak | Data muncul |
| --- | --- | --- |
| ![Jumlah bebek di kolam belum terlihat. Dua bebek bertanda hati menyusul.](docs/audit-sd/kata-kataku/menghitung.png) | ![Anak menggunakan kata itik dan singkatan brp.](docs/audit-sd/kata-kataku/menghitung-tanya.png) | ![Jawaban tujuh muncul di kolam dan di sebelah kalimat anak.](docs/audit-sd/kata-kataku/menghitung-info.png) |
| Kita mencari bebek di kolam ditambah kelompok hati. Jumlah kelompok bintang boleh dilewati. | “Di kolam tadi ada brp itik ya” | Sekarang anak bisa menghitung 7 + 2 = 9. |

Bandingkan dengan [cerita yang sudah cukup](docs/audit-sd/kata-kataku/cukup.png). Di sini jumlah bebek yang menyusul sudah terlihat. Katak tidak perlu ditanyakan. Anak dapat langsung menghitung 6 + 4.

### Empat cerita dari gambar dan titik

Uji tambahan membaca objek, tanda kelompok, dan titik yang tampak pada ilustrasi. Sesudah membuka **Kata-kataku**, uji ini tidak memakai kunci jawaban atau lokasi untuk menunjuk. Pertanyaan ditulis dengan ungkapan yang berbeda dari tabel uji bahasa. Hasil dimasukkan sebagai titik tanpa mengetik angka.

| Cerita | Informasi yang diminta | Hitungan |
| --- | --- | --- |
| [Bebek dan katak](docs/audit-sd/kata-kataku/cerita-1.png) | Tidak bertanya karena jumlah bebek sudah diketahui. | 6 + 4 = 10 |
| [Burung dan kupu-kupu](docs/audit-sd/kata-kataku/cerita-2.png) | Berapa burung yang datang untuk hinggap? | 5 − 3 + 2 = 4 |
| [Bebek bertanda hati](docs/audit-sd/kata-kataku/cerita-3.png) | Berapa itik semula di kolam? | 7 + 2 = 9 |
| [Ikan dan siput](docs/audit-sd/kata-kataku/cerita-4.png) | Berapa ikan di kantong? Berapa yang pindah ke stoples? | 3 + 2 − 1 = 4 |

## Apa yang terjadi saat anak bertanya?

| Situasi | Respons yang dapat diamati |
| --- | --- |
| [“Berapa?”](docs/audit-sd/kata-kataku/pendek.png) | Anak diajak menyebutkan apa yang ditanyakan. Tidak ada angka baru yang terbuka. |
| Ada dua kelompok yang sama | Anak perlu memperjelas kelompok yang dimaksud, misalnya dengan menyebutkan bentuk pada kelompok itu. Aplikasi tidak memilihkannya. |
| [Kalimat belum dipahami](docs/audit-sd/kata-kataku/ulangi.png) | Anak bisa mencoba kata lain. Sesudah beberapa percobaan, tombol **Contoh** lebih menonjol. |
| [Minta contoh](docs/audit-sd/kata-kataku/contoh.png) | Cerita apel memperagakan cara menyebutkan objek beserta tempatnya. Setelah **Tanya**, [apel di kotak bintang tampak](docs/audit-sd/kata-kataku/contoh-isi.png). **Soalku** mengembalikan tulisan anak. |
| [Menebak hasil terlalu dini](docs/audit-sd/kata-kataku/tebak.png) | Aplikasi belum menyatakan benar atau salah. Angka yang sudah diketik dipertahankan. |
| [Dua pertanyaan](docs/audit-sd/kata-kataku/dua.png) | Boleh dikirim terpisah dalam urutan mana pun. Jika dikirim bersamaan, keduanya harus cukup jelas dan dibutuhkan. Jika belum, aplikasi meminta anak bertanya satu per satu. |
| [Mengulang pertanyaan](docs/audit-sd/kata-kataku/ulang-data.png) | Ikon mata mengajak melihat data yang sudah ada. Bertanya tentang pengecoh juga tidak membuka informasi lain. |

### Membaca hasil

Bandingkan [hasil mandiri](docs/audit-sd/kata-kataku/mandiri.png) dan [hasil dengan perbaikan](docs/audit-sd/kata-kataku/hasil.png).

- **Tanya** mencatat apakah anak hanya meminta informasi yang perlu, atau langsung menjawab saat cukup. Meminta data yang sudah ada, meminta pengecoh, meminta hasil, menebak angka atau membuka contoh sebelum memperoleh data lengkap memengaruhi kolom ini.
- **Hitung** mencatat ketepatan saat pertama kali memeriksa hasil dengan data lengkap tanpa contoh. Mengirim ulang angka tepat yang sudah ditebak sebelum datanya cukup tidak memberi centang hitung.
- **Centang hijau** berarti tepat sejak awal. **Panah biru** menunjukkan bahwa kalimat diperjelas sebelum dipahami. **Lampu** menunjukkan bantuan atau perbaikan. **Diketik pendamping** dicatat terpisah. Anak bisa merumuskan pertanyaan secara mandiri walau orang lain mengetikkan ucapannya.

### Batas bahasa dan privasi

Pengenalan pertanyaan berjalan di perangkat melalui aturan bahasa Indonesia yang disesuaikan dengan materi. Aplikasi mengenali beberapa sinonim, singkatan, salah ketik umum dan susunan kata. Anak boleh menghilangkan tanda tanya jika maksud kalimatnya jelas. Aturan ini belum mencakup semua ungkapan dan bahasa daerah. Kalimat yang tepat bisa belum dikenali. Anak juga mungkin menyusun kata kunci tanpa memahami maksudnya. Saat ragu, amati apa yang dilakukan anak setelah memperoleh informasi.

Aplikasi tidak merekam suara, mengirimkan pertanyaan ke layanan bahasa, atau memasukkan kalimat ke dalam nilai akun. Pertanyaan dan jawaban dipertahankan saat latihan ditutup lalu dibuka kembali di halaman yang sama. Menyelesaikan cerita akan melepaskan teksnya ketika beralih ke cerita berikutnya. Memuat ulang halaman mengakhiri sesi. Hindari memasukkan data pribadi.

## Galeri 30 materi

Tekan judul cerita untuk melihat tampilan awal. Kolom di tengah memuat contoh bagi pendamping. Sesuaikan letak pelari atau tanda kelompok dengan gambar yang muncul. Hanya tanyakan hal yang belum diketahui dan dibutuhkan. Pertanyaan di tabel tidak disajikan sebagai pilihan kepada anak.

| Kelas | Cerita | Tentang keadaan awal | Tentang perubahan | Tampilan |
| --- | --- | --- | --- | --- |
| 1 | [Di kolam](docs/audit-sd/kata-kataku/menghitung.png) | Bebek di kolam awalnya ada berapa? | Berapa bebek baru yang datang ke kolam? | [Tulis](docs/audit-sd/kata-kataku/menghitung-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/menghitung-info.png) · [Bahas](docs/audit-sd/kata-kataku/menghitung-hasil.png) |
| 1 | [Ikan baru](docs/audit-sd/kata-kataku/menjumlah.png) | Ikan di kantung ada berapa, ya? | Ikan yang ke toples ada berapa ya? | [Tulis](docs/audit-sd/kata-kataku/menjumlah-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/menjumlah-info.png) · [Bahas](docs/audit-sd/kata-kataku/menjumlah-hasil.png) |
| 1 | [Burung terbang](docs/audit-sd/kata-kataku/mengurangi.png) | Tadi ada berapa burung di dahan? | Berapa burung yang baru mendarat? | [Tulis](docs/audit-sd/kata-kataku/mengurangi-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/mengurangi-info.png) · [Bahas](docs/audit-sd/kata-kataku/mengurangi-hasil.png) |
| 1 | [Kedai es krim](docs/audit-sd/kata-kataku/membandingkan.png) | Sendoknya ada berapa? | Pesanan yang datang ada berapa mangkuk? | [Tulis](docs/audit-sd/kata-kataku/membandingkan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/membandingkan-info.png) · [Bahas](docs/audit-sd/kata-kataku/membandingkan-hasil.png) |
| 1 | [Bendera kelas](docs/audit-sd/kata-kataku/bangun.png) | Benderanya punya berapa sisi? | Tiang butuh berapa pita? | [Tulis](docs/audit-sd/kata-kataku/bangun-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/bangun-info.png) · [Bahas](docs/audit-sd/kata-kataku/bangun-hasil.png) |
| 2 | [Toko pensil](docs/audit-sd/kata-kataku/nilai-tempat.png) | Pensil satuannya berapa? | Nia beli berapa pensil? | [Tulis](docs/audit-sd/kata-kataku/nilai-tempat-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/nilai-tempat-info.png) · [Bahas](docs/audit-sd/kata-kataku/nilai-tempat-hasil.png) |
| 2 | [Buku datang](docs/audit-sd/kata-kataku/tambah-puluhan.png) | Yang di troli ada berapa buku? | Anak-anak pinjam berapa buku? | [Tulis](docs/audit-sd/kata-kataku/tambah-puluhan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/tambah-puluhan-info.png) · [Bahas](docs/audit-sd/kata-kataku/tambah-puluhan-hasil.png) |
| 2 | [Buku dipinjam](docs/audit-sd/kata-kataku/kurang-puluhan.png) | Berapa buku di gerobak? | Anak-anak mengembalikan berapa buku? | [Tulis](docs/audit-sd/kata-kataku/kurang-puluhan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/kurang-puluhan-info.png) · [Bahas](docs/audit-sd/kata-kataku/kurang-puluhan-hasil.png) |
| 2 | [Di dapur](docs/audit-sd/kata-kataku/waktu.png) | Kapan roti dikeluarkan dari oven? | Berapa lama roti sampai dingin? | [Tulis](docs/audit-sd/kata-kataku/waktu-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/waktu-info.png) · [Bahas](docs/audit-sd/kata-kataku/waktu-hasil.png) |
| 2 | [Pita kado](docs/audit-sd/kata-kataku/panjang.png) | Sebelum digunting berapa panjang pita? | Pita yang kepotong berapa sentimeter? | [Tulis](docs/audit-sd/kata-kataku/panjang-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/panjang-info.png) · [Bahas](docs/audit-sd/kata-kataku/panjang-hasil.png) |
| 3 | [Toko roti](docs/audit-sd/kata-kataku/perkalian.png) | Satu nampan isinya berapa roti? | Orang beli berapa roti? | [Tulis](docs/audit-sd/kata-kataku/perkalian-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/perkalian-info.png) · [Bahas](docs/audit-sd/kata-kataku/perkalian-hasil.png) |
| 3 | [Bekal jeruk](docs/audit-sd/kata-kataku/pembagian.png) | Jumlah jeruk sebelum dibagi? | Jeruk tambahannya berapa? | [Tulis](docs/audit-sd/kata-kataku/pembagian-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/pembagian-info.png) · [Bahas](docs/audit-sd/kata-kataku/pembagian-hasil.png) |
| 3 | [Roti selai](docs/audit-sd/kata-kataku/pecahan.png) | Berapa yang sudah pakai selai? | Yang dikasih selai lagi berapa bagian? | [Tulis](docs/audit-sd/kata-kataku/pecahan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/pecahan-info.png) · [Bahas](docs/audit-sd/kata-kataku/pecahan-hasil.png) |
| 3 | [Bingkai foto](docs/audit-sd/kata-kataku/keliling.png) | Sisi bawah foto berapa cm? | Berapa panjang pita buat simpul? | [Tulis](docs/audit-sd/kata-kataku/keliling-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/keliling-info.png) · [Bahas](docs/audit-sd/kata-kataku/keliling-hasil.png) |
| 3 | [Jus di kantin](docs/audit-sd/kata-kataku/diagram.png) | Pagi tadi berapa gelas jus yang laku? | Jus yang baru dijual siang ada berapa? | [Tulis](docs/audit-sd/kata-kataku/diagram-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/diagram-info.png) · [Bahas](docs/audit-sd/kata-kataku/diagram-hasil.png) |
| 4 | [Kue lapis](docs/audit-sd/kata-kataku/pecahan-senilai.png) | Awalnya yang cokelat ada berapa bagian? | Berapa potong bercokelat yang habis? | [Tulis](docs/audit-sd/kata-kataku/pecahan-senilai-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/pecahan-senilai-info.png) · [Bahas](docs/audit-sd/kata-kataku/pecahan-senilai-hasil.png) |
| 4 | [Sampul buku](docs/audit-sd/kata-kataku/luas.png) | Stikernya ada berapa baris? | Berapa petak yang jatuh? | [Tulis](docs/audit-sd/kata-kataku/luas-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/luas-info.png) · [Bahas](docs/audit-sd/kata-kataku/luas-hasil.png) |
| 4 | [Bersepeda](docs/audit-sd/kata-kataku/sudut.png) | Sudah berapa kali berbelok? | Dito belok lagi berapa derajat? | [Tulis](docs/audit-sd/kata-kataku/sudut-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/sudut-info.png) · [Bahas](docs/audit-sd/kata-kataku/sudut-hasil.png) |
| 4 | [Kancing baju](docs/audit-sd/kata-kataku/faktor.png) | Kancingnya semula ada berapa? | Orang pesan berapa baris kancing? | [Tulis](docs/audit-sd/kata-kataku/faktor-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/faktor-info.png) · [Bahas](docs/audit-sd/kata-kataku/faktor-hasil.png) |
| 4 | [Tali jemuran](docs/audit-sd/kata-kataku/satuan.png) | Sebelum digunting talinya berapa meter? | Talinya dibagi berapa bagian? | [Tulis](docs/audit-sd/kata-kataku/satuan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/satuan-info.png) · [Bahas](docs/audit-sd/kata-kataku/satuan-hasil.png) |
| 5 | [Susu untuk kue](docs/audit-sd/kata-kataku/desimal.png) | Susu di gelas awalnya berapa liter? | Susunya ditambah berapa? | [Tulis](docs/audit-sd/kata-kataku/desimal-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/desimal-info.png) · [Bahas](docs/audit-sd/kata-kataku/desimal-hasil.png) |
| 5 | [Kue pesta](docs/audit-sd/kata-kataku/tambah-pecahan.png) | Kue yang ada jeruknya berapa bagian? | Berapa bagian stroberi dimakan? | [Tulis](docs/audit-sd/kata-kataku/tambah-pecahan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/tambah-pecahan-info.png) · [Bahas](docs/audit-sd/kata-kataku/tambah-pecahan-hasil.png) |
| 5 | [Kotak mainan](docs/audit-sd/kata-kataku/volume.png) | Baloknya berapa lapisan per kotak? | Kotak berisi kubus ada berapa? | [Tulis](docs/audit-sd/kata-kataku/volume-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/volume-info.png) · [Bahas](docs/audit-sd/kata-kataku/volume-hasil.png) |
| 5 | [Kebun sayur](docs/audit-sd/kata-kataku/persen.png) | Wortel mula-mula berapa petak? | Berapa persen tambahan wortel? | [Tulis](docs/audit-sd/kata-kataku/persen-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/persen-info.png) · [Bahas](docs/audit-sd/kata-kataku/persen-hasil.png) |
| 5 | [Main kelereng](docs/audit-sd/kata-kataku/rata-rata.png) | Gundu anak tengah berapa? | Berapa kelereng yang dikasih? | [Tulis](docs/audit-sd/kata-kataku/rata-rata-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/rata-rata-info.png) · [Bahas](docs/audit-sd/kata-kataku/rata-rata-hasil.png) |
| 6 | [Es jeruk](docs/audit-sd/kata-kataku/perbandingan.png) | Rani mau bikin berapa gelas? | Sudah ada berapa jeruk milik Rani? | [Tulis](docs/audit-sd/kata-kataku/perbandingan-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/perbandingan-info.png) · [Bahas](docs/audit-sd/kata-kataku/perbandingan-hasil.png) |
| 6 | [Tas baru](docs/audit-sd/kata-kataku/diskon.png) | Tasnya berapa rupiah sebelum diskon? | Beli pensil berapa rupiah? | [Tulis](docs/audit-sd/kata-kataku/diskon-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/diskon-info.png) · [Bahas](docs/audit-sd/kata-kataku/diskon-hasil.png) |
| 6 | [Di lemari es](docs/audit-sd/kata-kataku/bilangan-negatif.png) | Suhu kulkas semula berapa? | Berapa derajat kenaikannya? | [Tulis](docs/audit-sd/kata-kataku/bilangan-negatif-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/bilangan-negatif-info.png) · [Bahas](docs/audit-sd/kata-kataku/bilangan-negatif-hasil.png) |
| 6 | [Piknik kelas](docs/audit-sd/kata-kataku/urutan-operasi.png) | Bekalnya berapa kotak? | Anak-anak makan berapa apel? | [Tulis](docs/audit-sd/kata-kataku/urutan-operasi-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/urutan-operasi-info.png) · [Bahas](docs/audit-sd/kata-kataku/urutan-operasi-hasil.png) |
| 6 | [Lomba lari](docs/audit-sd/kata-kataku/median.png) | Pelari nomor 3 waktunya berapa ya? | Bima lebih lambat berapa detik? | [Tulis](docs/audit-sd/kata-kataku/median-tanya.png) · [Balasan](docs/audit-sd/kata-kataku/median-info.png) · [Bahas](docs/audit-sd/kata-kataku/median-hasil.png) |

## Cek pemahaman di luar layar

Gunakan dua kotak dan sejumlah sendok. Beri kesempatan kepada anak untuk menyampaikan pertanyaan dengan kata-katanya sendiri. Tunggu sampai ia meminta informasi sebelum memberi angka.

| Yang diketahui anak | Yang diamati |
| --- | --- |
| Kotak pertama berisi tiga sendok. Isi kotak kedua belum disebutkan. Anak ingin mengetahui jumlah seluruh sendok. | Apakah ia bertanya berapa sendok di kotak kedua? |
| Jumlah sendok di kedua kotak diketahui. Ada pula kotak pensil yang isinya belum diketahui. | Apakah anak langsung menghitung sendok tanpa bertanya tentang pensil? |
| Besok gunakan kantong baru. Ada kelereng yang kemudian dibagikan. Jumlah awal dan jumlah yang dibagikan belum disebutkan. | Apakah anak meminta dua informasi itu lalu mencari sisanya? |

Catat ucapan asli, bantuan merumuskan kata, bantuan mengetik, dan cara anak menggunakan jawaban. Pertanyaan seperti “yang itu berapa?” dapat dipahami oleh teman yang melihat gerak tangan. Coba minta anak menjelaskan kepada pendengar yang tidak melihat arah tangannya.

## Bukti teknis

[Uji bahasa](tests/components/QuestionWords.test.tsx) memakai [variasi kalimat](tests/question-phrases.ts) yang tidak digunakan sebagai kunci di aplikasi. Pengujian mencakup pertanyaan berbeda untuk objek yang sama, perubahan urutan, kelompok, informasi yang terlihat, pengalih, tebakan angka, dan pertanyaan yang belum jelas.

[Uji Chromium](tests/e2e/solo.spec.ts) menyelesaikan empat cerita pada 104 halaman dan 26 jalur lain, yaitu tujuh laboratorium, tiga kegiatan kebun, delapan latihan tabel, empat operasi kalkulator, dan empat contoh bersusun. Totalnya 520 penyelesaian cerita pada tahap ini. Pada 104 halaman, uji tampilan mencakup lebar 320, 375, 768 dan 1366 piksel serta pembesaran huruf 200% pada 375 piksel. Layar kecil dan huruf besar dapat memerlukan gulir vertikal.

Catatan per halaman tersedia untuk [Belajar](docs/audit-sd/kata-kataku-belajar/uji-kata-kataku-belajar.csv) · [Bermain](docs/audit-sd/kata-kataku-bermain/uji-kata-kataku-bermain.csv) · [Mobil](docs/audit-sd/kata-kataku-mobil/uji-kata-kataku-mobil.csv) · [Motor](docs/audit-sd/kata-kataku-motor/uji-kata-kataku-motor.csv) · [Mangga](docs/audit-sd/kata-kataku-mangga/uji-kata-kataku-mangga.csv) · [Stroberi](docs/audit-sd/kata-kataku-stroberi/uji-kata-kataku-stroberi.csv) · [Semangka](docs/audit-sd/kata-kataku-semangka/uji-kata-kataku-semangka.csv).

Untuk mengulang pengujian di proyek dengan dependensi dan Chromium terpasang, gunakan perintah berikut.

```sh
npm run build
npm run test -- QuestionWords
AUDIT_FEEDBACK=1 WORD_SHOTS=1 npm run test:e2e -- solo.spec.ts -g 'missing stories across|own words |each lab ends|each orchard step|calculator and written examples|independent inquiry |missing story |detective story ' --workers=4 --trace off
```

Tangkapan layar dihasilkan di `.cache/word-art/`. Tabel pengujian ada di `docs/audit-sd/kata-kataku-*`.
