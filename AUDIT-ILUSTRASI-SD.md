# Tinjauan ilustrasi dan tata letak PahamHitung

**Temuan utama** — Gambar awal sudah membantu anak menghitung benda. Pada pembagian, pecahan, dan pengukuran, sejumlah gambar justru menampilkan hasil akhir atau memakai bentuk yang sama untuk dua gagasan berbeda. Perubahan kali ini memberi anak kesempatan menebak, mencoba satu langkah, melihat akibatnya, dan mengulang.

[Buka galeri sebelum dan sesudah](docs/audit-sd/tinjauan.html) · [Unduh tabel tiap halaman](docs/audit-sd/per-halaman.csv) · [Tinjauan awal pengalaman belajar SD](AUDIT-UI-SD.md)

Buka galeri secara lokal dari folder proyek. Pilih kelompok dan halaman, lalu gunakan tombol **Berikutnya**. Pada tujuh entri, buka **Lihat setelah disentuh** untuk melihat kondisi sesudah interaksi. Gambar galeri disimpan di folder `galeri` dan `tahapan` di sebelah berkas HTML. Tautan ke aplikasi menggunakan server lokal di port 4322.

## Apa yang diharapkan anak temukan?

| Kegiatan | Yang dilakukan anak | Pertanyaan untuk pendamping |
| --- | --- | --- |
| [Lebih banyak dan lebih sedikit](docs/audit-sd/tahapan/membandingkan.png) | Pasangkan satu apel merah dan satu kuning. Tanda hitung pada apel yang tersisa dihitung terpisah. | Apel mana yang belum punya teman? |
| [Membagi rata](docs/audit-sd/tahapan/pembagian.png) | Pindahkan benda bergiliran dari tempat semula ke setiap baris. | Jika ada lima yang sudah dibagi dan empat yang menunggu, ke mana sembilan benda semula pergi? |
| [Pecahan senilai](docs/audit-sd/tahapan/pecahan-senilai.png) | Bagi dua tiap bagian pita bawah. [Irisan semangka](docs/audit-sd/tahapan/semangka.png) juga bisa digabung per dua bagian. | Garisnya bertambah. Apakah bagian yang berwarna jadi lebih besar? |
| [Keliling](docs/audit-sd/tahapan/keliling.png) dan [luas](docs/audit-sd/tahapan/luas.png) | Ikuti garis sampai kembali ke awal, lalu coba isi petak per baris. | Untuk memasang pagar, bagian mana yang kita ukur? Untuk memasang ubin, bagian mana yang kita hitung? |
| [Rata-rata](docs/audit-sd/tahapan/rata-rata.png) | Pindahkan satu kotak dari tumpukan tinggi ke tumpukan rendah. | Saat tinggi tumpukan berubah, apa yang tetap sama? |

## Hasil tinjauan tiap kelompok

| Halaman | Penilaian dan tindak lanjut |
| --- | --- |
| Beranda dan [pilihan kelas](docs/audit-sd/tahapan/belajar.png) | Kebun apel dan pilihan kelas sudah mudah dibedakan. Keduanya dipertahankan. Jalur pemula mendapat tiga apel bernomor dan menu belajar mendapat gambar sesuai kegiatan. |
| 6 kelas dan 30 materi | Pratinjau kegiatan menggantikan lingkaran nomor yang seragam. Nomor tetap dekat dengan judul. Di [layar lebar](docs/audit-sd/tahapan/layar-lebar.png), gambar dan jawaban berdampingan. Di ponsel, tautan kelas dan contoh berbagi satu baris. Petunjuk dan papan ketik yang diminta mengikuti jenis bilangan pada soal. Contoh terbuka memiliki keadaan tersendiri sehingga tanda hitung latihan tidak berubah. |
| Katalog dan 14 permainan | Tahap Benda, Gambar, dan Simbol tetap berurutan. Pita pecahan selalu satu baris, tombol dapat berpindah baris. [Ubin](docs/audit-sd/tahapan/ubin.png) mengikuti jumlah kolom pada soal. Tombol tambah dan ambil ditempatkan di kelompok yang dipengaruhi. |
| Katalog dan 60 contoh visual | Mobil dari atas memperlihatkan empat roda. Motor dari samping memperlihatkan dua. Bentuk, biji, daun, dan warna membedakan tiga buah. Penjelasan dan latihan membedakan kapan jawaban perlu diperlihatkan. Pembagian, pemerataan, dan perbandingan dapat dicoba dengan benda pilihan. |
| Lab dan 7 kegiatan | Bingkai sepuluh dan garis bilangan dasar sudah sesuai. Di kegiatan menjelaskan strategi, lompatan maju menggantikan titik lepas. Di nilai tempat, satu batang berisi sepuluh kotak. Angka hasil perlu dipilih anak. |
| Kalkulator dan panduan bersusun | Bidang input menyatukan bilangan dan tanda operasi. Contoh bersusun berdampingan dengan tata cara pada layar lebar. |
| Masuk, daftar, keluarga, catatan, panduan, dan privasi | Gambar judul lebih tenang. Tautan bagian memperpendek pencarian panduan. Catatan kosong mengarahkan ke materi. Tombol coba lagi pada keluarga hanya muncul bila terjadi kesalahan. |

## Perbandingan terukur

Pengambilan dilakukan sebelum dan sesudah putaran ini di Chromium, lebar 375 piksel CSS, teks 100%, gerakan dikurangi, mode tamu, dengan contoh soal awal yang sama. Posisi menunjukkan jarak dari tepi atas dokumen ke awal elemen. Semakin kecil jaraknya, semakin cepat bagian tersebut muncul ketika menggulir.

| Pengukuran | Sebelum | Sesudah |
| --- | ---: | ---: |
| Median posisi gambar pada 60 contoh | 944 px | 576 px |
| Rentang posisi gambar pada 60 contoh | 910–995 px | 547–632 px |
| Tinggi katalog contoh | 7.014 px | 2.696 px |
| Tinggi katalog permainan | 5.061 px | 4.820 px |
| Median posisi kolom jawaban pada 30 materi | 755 px | 713 px |
| Posisi kolom jawaban pada [tambah puluhan](docs/audit-sd/tahapan/tambah-puluhan.png) | 1.553 px | 706 px |
| Posisi kolom jawaban pada kurang puluhan | 1.553 px | 706 px |
| Tinggi halaman pilihan kelas | 1.442 px | 1.514 px |

Tinggi halaman kelas bertambah 72 px untuk memberi ruang pada gambar dan jalur pemula. Ukuran layar tetap berpengaruh. Pada materi jam, awal kolom jawaban berada di 810 px sehingga anak masih perlu menggulir untuk mengisinya pada layar setinggi 812 px. Panjang pertanyaan dan bantuan yang dibuka juga mengubah posisi jawaban.

## Cara memeriksa hasil

- Galeri memuat 130 rute pada ponsel dan 12 tangkapan tambahan pada lebar 1.366 px. Tangkapan materi dan permainan dimulai dari soal, contoh dari area gambar, dan halaman lain dari atas. Tabel CSV memuat satu baris per rute ponsel. Sel kosong menunjukkan metrik yang tidak diukur pada jenis halaman itu.
- Pemeriksaan otomatis membuka 130 rute pada lebar 320, 375, 768, dan 1.366 px dengan teks biasa serta 375 px dengan teks 200%. Setiap halaman merespons, memiliki satu judul utama, dan tidak mengalami luapan horizontal pada tingkat dokumen.
- `npm run test:all` mencakup pemeriksaan tipe, 464 tes unit dan komponen, 2 tes server, build 130 halaman, dan 45 tes peramban. Pengujian baru memeriksa antara lain pertukaran puluhan, kekekalan jumlah benda, proporsi pecahan, posisi ubin, ukuran tombol, dan pemisahan contoh dari latihan.

## Yang masih perlu diamati bersama anak

Tinjauan ini mengukur tampilan dan perilaku aplikasi di peramban. Pemahaman, minat, dan kenyamanan anak belum diukur langsung. Ketersediaan dan kelancaran suara Indonesia juga bergantung pada perangkat. Uji singkat berikut bisa dilakukan dengan pendamping tanpa mencatat identitas anak.

1. Ajak anak yang belum lancar membaca memilih kegiatan dari gambar dan mencari tombol suara. Amati apakah ia dapat mulai sebelum pendamping membacakan judul.
2. Minta anak menebak apa yang akan terjadi ketika pita dibagi lagi. Sesudah mencoba, minta ia menunjukkan apa yang tetap sama pada gambar semangka.
3. Coba bentuk persegi panjang lain. Minta anak menunjukkan bagian yang perlu ditelusuri untuk pagar dan bagian yang perlu ditutup untuk lantai.
4. Berhenti saat anak ingin istirahat. Pada kesempatan lain, lihat apakah anak dapat menerapkan cara yang sama dengan benda di rumah.
