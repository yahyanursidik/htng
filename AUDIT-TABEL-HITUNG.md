# Tabel hitung untuk anak yang baru belajar membaca

## Kesimpulan

Versi awal mengharuskan anak mengikuti beberapa instruksi sekaligus. Pada layar 360 × 740, baris yang diminta pemandu berada di bawah layar. Hasil juga sudah terlihat dan terdengar sebelum anak menyentuh gambar. Dalam contoh perkalian, empat angka selesai muncul dalam waktu kurang dari satu detik, sementara pembacaan dan penjelasannya berlangsung sekitar sembilan detik.

Versi baru memungkinkan anak mulai dengan satu tindakan. Ketuk gambar untuk mengubah susunan apel satu langkah. Tombol hijau memperagakan seluruh urutan. Angka hasil pada contoh muncul setelah hitungan terakhir. Daftar persamaan tetap tersedia untuk mencari pola. Pada ponsel, gambar dan tindakan utama berada di atas daftar.

Ini hasil pemeriksaan antarmuka dan pemutaran audio di Chromium. Pemahaman anak perlu diamati saat mereka mencoba sendiri.

## Empat gagasan yang diperagakan

| Contoh | Yang bisa diamati anak | Pertanyaan singkat untuk pendamping |
| --- | --- | --- |
| [3 + 2](docs/audit-sd/tabel/tambah.png) | Mulai dari 3 apel merah. Apel kuning berpindah satu demi satu. Hitungan berubah menjadi 4, lalu 5. | Kalau datang satu lagi, jadi berapa? |
| [5 − 2](docs/audit-sd/tabel/kurang.png) | Apel yang diambil berpindah dan dicoret. Jumlah yang tersisa turun dari 5 ke 4 lalu 3. | Apel mana saja yang masih kamu hitung? |
| [4 × 3](docs/audit-sd/tabel/kali-akhir.png) | Satu piring menambah tiga apel. Hitungan 3, 6, 9, 12 muncul terpisah dari piring. Anak melihat 3 + 3 + 3 + 3 = 12. | Mengapa setelah 6 kita sampai di 9? |
| [12 ÷ 3](docs/audit-sd/tabel/bagi.png) | Tiap putaran memindahkan satu apel ke setiap piring. Setelah wadah atas kosong, panah menunjuk satu piring. | Kalau kamu menunjuk piring lain, apakah isinya sama? |

**Satu lagi** membuka baris berikutnya dengan angka yang dipilih tetap. Beri anak kesempatan menebak sebelum mengetuk gambar. Tautan **Cek dengan** menunjukkan hubungan dua operasi setelah contoh selesai.

## Perbandingan layar ponsel

| Perkalian sebelumnya | Saat menghitung piring kedua | Setelah empat piring |
| --- | --- | --- |
| ![Hasil perkalian di bawah setiap piring](docs/audit-sd/tabel/kali-sebelum.png) | ![Hanya piring kedua yang disorot. Tiga ditambah tiga menjadi enam.](docs/audit-sd/tabel/kali.png) | ![Empat kelompok masing-masing tiga menghasilkan dua belas.](docs/audit-sd/tabel/kali-akhir.png) |

| Pembagian sebelumnya | Saat membagikan apel | Setelah soal dijawab |
| --- | --- | --- |
| ![Apel telah terbagi ke tiga piring.](docs/audit-sd/tabel/bagi-sebelum.png) | ![Enam apel masih menunggu. Tiap piring sudah berisi dua apel.](docs/audit-sd/tabel/bagi.png) | ![Panah menunjuk satu piring pada soal enam dibagi tiga.](docs/audit-sd/tabel/cocok.png) |

Lihat juga [halaman awal di ponsel](docs/audit-sd/tabel/mulai.png) dan [contoh pada layar komputer](docs/audit-sd/tabel/desktop.png).

## Belajar dari jawaban yang keliru

| Saat menebak | Setelah satu kesalahan | Setelah dua kesalahan |
| --- | --- | --- |
| ![Pilihan angka dengan titik dan tombol dengar terpisah](docs/audit-sd/tabel/tebak.png) | ![Pilihan terlalu kecil, hitung satu piring saja](docs/audit-sd/tabel/petunjuk.png) | ![Ikuti angka hasil dan cari angka yang sama](docs/audit-sd/tabel/bantuan.png) |

- Kuis dimulai dengan baris 1 atau 2. Lima soal berasal dari tabel yang dipilih. Untuk pilihan sampai 10, jumlah titik membantu anak mencocokkan angka dengan banyaknya benda.
- Ikon suara di bawah pilihan membacakan angka tanpa mengirim jawaban. Anak juga dapat mengetuk gambar atau meminta peragaan.
- Petunjuk pertama menanggapi kekeliruan, misalnya menghitung semua apel ketika diminta isi satu piring. Setelah dua kali keliru, aplikasi menghitung bersama, lalu menandai pilihan yang sesuai. Anak tetap mengetuk sendiri.
- Tidak ada batas waktu, pengurangan nilai, atau pencatatan kuis ke profil. Keberhasilan setelah mendapat bantuan belum menunjukkan kemampuan menghitung sendiri.

## Pemeriksaan teknis

- [Uji hitungan dan gambar](tests/unit/tables.test.ts) memeriksa 473 persamaan dan 2.583 langkah. Jumlah apel tetap terjaga, apel yang dicoret dibedakan, isi piring seimbang setelah tiap putaran pembagian, dan angka terakhir sesuai hasil matematika.
- [Uji peramban](tests/e2e/tables.spec.ts) mencakup alur lima soal, ketukan mandiri, jeda, pindah baris, pilihan bersuara, bantuan bertahap, mode gerakan berkurang, pembacaan tabel tanpa JavaScript, serta layar 320 piksel dan teks 200%.
- Pada empat contoh awal, setiap angka yang dibacakan sesuai dengan hitungan yang disorot. Saat suara aktif, langkah otomatis berikutnya menunggu angka sebelumnya selesai diucapkan. Pengujian juga menahan satu ucapan dan memeriksa bahwa sorotan tetap diam.
- Untuk 6 ÷ 3, rekaman tanggapan benar dipersingkat dari 10,25 menjadi 3,51 detik. Ini durasi berkas suara sebelum penyesuaian kecepatan pemutar. Tombol dengar hasil tetap menjelaskan arti jawaban.
- Pemandu dinyalakan dengan **Pandu aku**. [Profil suara lokal](SUARA-LOKAL.md) tersedia pada komputer yang telah disiapkan. Suara sintetis dapat berbeda pelafalannya. Audio pembuka diperiksa melalui [hasil audit suara](docs/audit-sd/pemandu.csv). Gambar tetap dapat digunakan tanpa audio.

## Yang perlu diamati bersama anak

Mulai dari contoh kecil. Biarkan anak mencoba tanpa membacakan tulisan di layar. Amati apakah ia menemukan tombol suara atau gambar, dapat berhenti dan mengulang, serta mau memperbaiki jawaban. Setelah selesai, tutup layar dan gunakan sendok atau buah untuk contoh baru. Minta anak memperagakan caranya. Catat bagian yang masih perlu dibantu, terutama bila ia hanya mencocokkan angka yang disorot.

Uji langsung dengan anak dan perangkat fisik yang berbeda belum dilakukan. Gambar 100 apel lebih padat pada layar kecil. Mulailah dengan **Sampai 5** bila anak masih menghitung setiap benda.
