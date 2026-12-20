# PahamHitung lebih tenang saat belajar

Lihat juga [audit belajar tanpa suara](AUDIT-TANPA-SUARA.md) untuk petunjuk visual dan hasil pengujian terbaru.

Di [Belajar](http://127.0.0.1:4322/belajar), anak bisa langsung mengetuk gambar kelas atau tombol hijau **Hitung benda**. Bila ingin mendengar panduan, ketuk **Pandu aku**. Pada halaman awal kebun apel, tombolnya bertuliskan **Dengarkan**. Pilihan ini berlaku di tab yang sama. **Matikan suara** menghentikan ucapan dan menyembunyikan tombol dengar tambahan.

## Bagian yang membuat layar dan suara terasa ramai

Sebelumnya, banyak kartu memiliki pengeras suara sendiri. Anak juga bisa mendengar daftar alasan setelah memilih angka, saat perhatiannya masih tertuju pada gambar. Sekarang, halaman pemilihan kelas, permainan, contoh dan kalkulator menunggu ketukan anak. Pada latihan dengan panduan aktif, anak masih bisa mendengar soal baru, hitungan dan tanggapan atas jawabannya.

| Halaman | Tombol suara saat pertama dibuka, sebelumnya | Sekarang |
| --- | ---: | ---: |
| [Belajar](http://127.0.0.1:4322/belajar) | 12 | 1 |
| [Bermain](http://127.0.0.1:4322/cpa) | 15 | 1 |
| [Lab penjumlahan](http://127.0.0.1:4322/lab) | 8 | 1 |
| [Bersusun](http://127.0.0.1:4322/bersusun) | 5 | 1 |

Penghitungan dilakukan pada bagian utama halaman sebelum mengaktifkan panduan. Di 128 halaman belajar terdapat satu tombol suara awal. Enam halaman untuk akun, keluarga, catatan, panduan pendamping dan privasi tidak memakai pemandu anak.

- Papan angka 0–9 memakai titik untuk membantu menghitung. Saat panduan aktif, ketukan membacakan angka itu satu kali. Untuk pilihan bilangan yang lebih sulit, ikon suara dapat membacakan pilihan tanpa memilihnya.
- Anak bisa meminta satu alasan atau menekan **Dengar semua cara**. Sorotan berpindah sesuai ucapan. Anak bisa menghentikan bacaan.
- Setelah jawaban diperiksa, panduan memberi satu tanggapan singkat. Klip penyemangat tidak lagi menyela setiap percobaan.
- Ikon tangan mengajak anak melakukan satu langkah. Segitiga memutar contoh, dua garis menjeda, panah melingkar mengulang. Ikon juga membantu membedakan petunjuk, cek jawaban, lanjut, kembali, dan tindakan akun pendamping.

| Memilih kelas | Menghitung apel | Memilih operasi |
| --- | --- | --- |
| ![Kartu kelas bergambar dan satu tombol suara](docs/audit-sd/panduan-ringkas/kelas.png) | ![Apel yang bisa disentuh dan angka bertitik](docs/audit-sd/panduan-ringkas/hitung.png) | ![Empat operasi memakai apel dan wadah](docs/audit-sd/panduan-ringkas/pilih.png) |

## Momen untuk berhenti dan menebak

Semua 60 [Contoh](http://127.0.0.1:4322/contoh) memakai peragaan bertahap. Anak bisa maju satu langkah, memutar, menjeda, dan mengulang. Hasil muncul di akhir contoh. Saat pindah ke latihan, nilai berubah dan kolom jawaban tetap kosong.

| Coba bersama anak | Apa yang bisa diamati |
| --- | --- |
| [Menambah mangga](http://127.0.0.1:4322/contoh/mangga-menjumlah) | Setelah tiga mangga, satu lagi diberi nomor empat. Jeda dan minta anak menunjuk mangga kelima. [Lihat gambar](docs/audit-sd/panduan-ringkas/mangga.png) |
| [Pecahan semangka](http://127.0.0.1:4322/contoh/semangka-pecahan-senilai) | Saat empat potong dibagi lagi menjadi delapan, luas warna tetap sama. Anak menghitung bagian berwarna sebelum `?/8` berubah menjadi `4/8`. [Lihat gambar](docs/audit-sd/panduan-ringkas/semangka.png) |
| [Kalkulator](http://127.0.0.1:4322/kalkulator) | Empat kartu bergambar membuka contoh. Untuk angka sendiri, tombol **Hitung** tetap memberi hasil langsung. Coba 17 ÷ 4. Empat kelompok mendapat empat benda dan sisa satu dibagi rata. Setiap kelompok memperoleh 4¼ atau 4,25. [Lihat gambar](docs/audit-sd/panduan-ringkas/sisa.png) |
| [Hitung bersusun](http://127.0.0.1:4322/kalkulator?cara=bersusun) | Pada 368 + 257, tunjuk 8 + 7. Sepuluh dari 15 satuan berpindah ke kolom puluhan sebagai satu kelompok berisi sepuluh. Lima satuan tinggal di tempatnya. [Lihat gambar](docs/audit-sd/panduan-ringkas/tukar.png) |

Kalkulator memakai gambar sesuai jenis dan ukuran angka. Untuk bilangan yang terlalu besar untuk digambar satu per satu, gunakan uraian dengan angka dan simbol. Pada instalasi ini, suara angka kalkulator dirangkai di peramban dari 76 potongan suara lokal. Angka yang diketik dan hasil hitung tidak dikirim ke pembuat suara. [Rincian suara lokal](SUARA-LOKAL.md).

## Pemeriksaan dan batasnya

- `npm run test:all` memeriksa tipe, 561 pengujian unit dan komponen, 5 pengujian server, dan 70 pengujian Chromium. [Uji alur Contoh, suara dan Kalkulator](tests/e2e/quiet-examples.spec.ts) mencakup seluruh 60 contoh dan pemeriksaan bahwa isian kalkulator tetap lokal.
- [Daftar tombol pada 134 halaman](docs/audit-sd/panduan-ringkas/kontrol.csv) mencatat tampilan awal pada lebar 375 piksel. Tombol, tautan dan pembuka rincian yang terlihat di area utama, di luar paragraf, berukuran setidaknya 44 × 44 piksel CSS. Uji lebar halaman memakai 320, 375, 768 dan 1366 piksel serta 375 piksel dengan teks 200%. Garis bilangan pada [Bentuk Angka](http://127.0.0.1:4322/lab/symbolic-addition) kini memuat [angka 10 di ujung kanan](docs/audit-sd/panduan-ringkas/angka-besar.png). Pada 670 tampilan awal yang diperiksa, lebar halaman tidak melebihi lebar layar.
- `npm run voice:audit` menekan tombol utama dan membuat audio lokal untuk satu variasi tetap per halaman berpanduan. [Hasil 128 audio pembuka](docs/audit-sd/pemandu.csv) menunjukkan median 3,75 detik. Durasi dihitung dari WAV sebelum pengaturan kecepatan putar dan tidak termasuk waktu tunggu sintesis.
- Saat uji peramban dan pembuatan suara dijalankan bersamaan, pemeriksaan 60 contoh dan pembuatan satu audio baru melewati batas waktu. Keduanya berhasil saat dijalankan bergantian. Di Bentuk Angka, panduan tetap hening saat dimuat. Setelah **Pandu aku** diketuk, Chromium memutar ucapan sampai selesai dengan pembaca bawaan perangkat dinonaktifkan.
- Pengujian memakai Chromium dengan ukuran layar dan sentuhan simulasi. Sebagian audio disimak. Ketepatan setiap pelafalan, kenyamanan di ponsel fisik, dan pemahaman anak belum terukur.

Untuk uji singkat, biarkan anak menemukan **Hitung benda** tanpa dibacakan. Perhatikan apakah ia dapat menyalakan dan menghentikan suara, menjeda gambar, memperkirakan langkah berikutnya, lalu menyelesaikan soal baru. Catat titik saat anak meminta bantuan, terutama bila ia mencari tombol suara atau menunggu jawaban muncul.
