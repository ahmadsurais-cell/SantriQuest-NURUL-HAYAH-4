# Draf konsep SantriQuest: aturan, interaksi, dan fitur RPG

26 Des 2026 · @Ahmad Surais

## Ringkasan

SantriQuest menjadi RPG kehidupan pondok: pemain membersihkan ruangan, belajar di Lab Komputer, berlatih shalat, mengaji, makan di Kedai Santri, lalu beristirahat. Semua kegiatan memakai satu Tombol Aksi, dan hasilnya dihitung server.

Tiga usulan menentukan seluruh draf ini:

- **Jam game tetap jam WIB.** Cahaya peta dan karakter sudah mengikutinya. Karena itu game berhenti sejenak saat waktu shalat sungguhan.
- **Mulai dari Masjid dan Gedung Multimedia & Data Center.** Menurut kode di GitHub per 26 Desember 2026, baru dua gedung ini yang punya ruangan dan bisa dimasuki.
- **Belajar tidak pernah terkunci.** Tenaga atau Koin yang habis tidak menghalangi kuis, misi komputer, dan mengaji.

Angka hadiah, harga, dan waktu di draf ini adalah usulan awal untuk diuji bersama santri.

## Aturan dasar

Tiga belas aturan ini berlaku di semua tempat dan untuk semua peran.

1. **Masuk hanya lewat Carios.** Layar Masuk dengan Carios tampil setiap game dibuka, dan tetap begitu di semua pembaruan.
2. **Dunia putra dan putri terpisah.** Letak benda, kebersihan ruangan, dan regu juga terpisah.
3. **Shalat sungguhan didahulukan.** Game masuk Jeda Shalat pada lima waktu.
4. **Game melatih ibadah, bukan menilainya.** Latihan shalat dan mengaji memberi XP kecil. Catatannya pribadi dan tidak masuk peringkat.
5. **Belajar selalu terbuka.** Kuis, misi komputer, dan mengaji tidak memakai Tenaga atau Koin.
6. **Tanpa uang sungguhan.** Koin tidak bisa dibeli, diuangkan, diberikan ke pemain lain, atau dipertaruhkan. Tidak ada hadiah acak.
7. **Tanpa pertarungan.** Tantangan berupa misi, teka-teki, dan kerja bakti.
8. **Satu benda, satu pemegang.** Benda yang sedang dipakai tidak bisa direbut.
9. **Hadiah dihitung server.** Aplikasi di HP hanya mengirim tindakan, bukan jumlah hadiah.
10. **Aurat dan adab dijaga.** Mandi dan ganti pakaian terjadi di balik pintu tertutup sambil layar memudar.
11. **Isi agama diperiksa Asatidz** sebelum tampil ke santri.
12. **Data secukupnya.** Game tidak merekam suara atau foto (obrolan suara dan TOA hanya diteruskan, tidak disimpan). Satu-satunya pengecualian adalah pesan suara di Obrol yang direkam dan dikirim pemain sendiri: paling lama 15 detik, hanya diingat server paling lama satu jam, dan tidak pernah ditulis ke disk. Game juga tidak menanyakan alasan pemain tidak ikut shalat atau mengaji.
13. **Tokoh nyata perlu izin.** Sebelum ada izin, tokoh memakai nama tugas, misalnya Penjaga Kedai atau Pembina OSPEN.

## Waktu dan Jeda Shalat

Kegiatan mengikuti enam bagian hari yang sudah dipakai server untuk menggerakkan karakter.

| Bagian hari | Jam WIB | Kegiatan utama | Yang ditutup |
| --- | --- | --- | --- |
| Pagi | 04.00–07.00 | Merapikan kasur, piket pagi, mengaji | Tidak ada |
| Sekolah | 07.00–12.00 dan 13.00–15.00 | Sesi Kelas yang dibuka Asatidz | Kedai Santri dan hadiah di luar Sesi Kelas |
| Siang | 12.00–13.00 | Makan dan istirahat | Tidak ada |
| Sore | 15.00–18.00 | Mencuci, kerja bakti, olahraga, jajan | Tidak ada |
| Malam | 18.00–21.30 | Mengaji, kitab, misi komputer | Tidak ada |
| Istirahat malam | 21.30–04.00 | Tidur | Semua hadiah; pemain diajak menutup game |

**Jeda Shalat** berlangsung dari 10 menit sebelum sampai 20 menit sesudah masuk waktu shalat.

- Layar menampilkan “Waktunya shalat” dan mengajak pemain meletakkan HP.
- Kuis dan misi yang sedang berjalan disimpan, lalu dilanjutkan sesudah jeda.
- Kedai Santri, obrolan, dan semua hadiah berhenti.
- Karakter pemain berjalan sendiri ke masjid.
- Waktunya diambil dari jadwal resmi Kemenag untuk Kuningan. Hitungan di kode sekarang dibuat hanya untuk gerak karakter, bukan untuk beribadah.

**Mode Ramadan** membekukan Kenyang dari Subuh sampai Maghrib dan membuka Kedai Santri sesudah Maghrib. Kalender Kemenag memperkirakan [1 Ramadan 1448 H pada 8 Februari 2027](https://merahputih.com/post/read/puasa-lebaran-2027-tanggal-berapa), dan kepastiannya menunggu sidang isbat.

## Status, hadiah, dan Tingkat

Poin yang sudah ada tetap khusus untuk belajar. XP dan Koin ditambahkan supaya kegiatan pondok punya hasil tanpa mengubah peringkat.

![Diagram: Belajar memberi Poin, kerja pondok memberi Koin (Tiga hasil kegiatan dan kegunaannya)](images/chart-914fd127a79db995.png)

+ Belajar · Kuis, misi komputer, kunjungan
+ Kerja pondok · Kebersihan, misi harian, Kedai
+ Poin · Nilai terbaik di setiap misi
+ XP · Paling banyak · 100 per hari
+ Koin · Paling banyak · 60 per hari
+ Peringkat · dan lencana
+ Naik Tingkat · dan tugas baru
+ Jajan · busana, hiasan
+ Belajar → Poin
+ Belajar → XP
+ Kerja pondok → XP
+ Kerja pondok → Koin
+ Poin → Peringkat
+ XP → Naik Tingkat
+ Koin → Jajan

### Status karakter

Tiga status bernilai 0 sampai 100 dan hanya memengaruhi tugas fisik. Nilainya berubah sedikit demi sedikit, tidak melompat.

| Status | Turun karena | Naik karena | Bila di bawah 20 |
| --- | --- | --- | --- |
| Tenaga | Jalan −0,5 per menit; lari −5 per menit; tugas fisik sesuai tabel hadiah | Berdiri diam +2 per menit; duduk +10 per menit; tidur +50; makan +10 | Tidak bisa lari dan mengerjakan tugas fisik |
| Kenyang | −1 per menit bermain | Makan +40; jajan +10; minum +5 | Tenaga pulih separuh lebih lambat |
| Kerapian | Kerja bakti dan olahraga −10; baju kotor −5 | Mandi +60; ganti baju bersih +30 | Diajak mandi sebelum masuk masjid dan kelas |

Status tidak turun saat pemain keluar dari game. Setiap hari dimulai dengan nilai paling rendah 80.

### Hadiah setiap kegiatan

| Kegiatan | XP | Koin | Tenaga | Batas per hari |
| --- | --- | --- | --- | --- |
| Kuis, misi komputer, dan kunjungan | Sama dengan Poinnya | 0 | 0 | Sekali untuk tiap misi, saat pertama lulus; mengulang kuis bernilai 10% lebih sedikit tiap kali, paling rendah 70% |
| Menyapu atau mengepel satu ruangan | 10, lalu 7, lalu 5 | 5 | −10 | 3 ruangan |
| Membersihkan kamar mandi | 15 | 10 | −15 | 1 kali |
| Mencuci baju sampai dilipat | 15 | 8 | −15 | 1 kali |
| Merapikan kasur atau memilah sampah | 5 | 2 | 0 | 1 kali |
| Menata perlengkapan masjid | 10 | 5 | −5 | 1 kali |
| Menjaga Kedai Santri | 10 | 10 | −10 | 1 kali |
| Latihan wudhu dan shalat | 5 | 0 | 0 | 5 kali |
| Mengaji | 2 per halaman | 0 | 0 | 10 halaman |
| Misi harian | 10 | 5 | 0 | 3 misi |
| Memakai benda kecil (minum, merapikan sandal, menyiram tanaman, dan sejenisnya) | 1 sampai 3 | 0 | Menurut kegiatannya | 2 kali per kegiatan, 20 XP untuk semuanya |

### Tingkat

Tingkat 10 paling cepat tercapai dalam 62 hari, karena XP dibatasi 100 per hari. Santri yang bermain biasa, sekitar 40 XP per hari, memerlukan sekitar lima bulan. Angka ini diperlambat pada 26 Desember 2026 atas permintaan Ahmad.

| Tingkat | Gelar | XP terkumpul | Yang terbuka |
| --- | --- | --- | --- |
| 1 | Santri Baru | 0 | Semua kegiatan dasar |
| 2 | Santri Betah | 150 | Warna tambahan untuk sarung dan kerudung |
| 3 | Santri Tertib | 400 | Memindahkan perlengkapan masjid tanpa pendamping |
| 4 | Santri Terampil | 800 | Menjadi ketua regu piket |
| 5 | Santri Amanah | 1.350 | Menghias kasur dan lemari sendiri |
| 6 | Santri Mandiri | 2.050 | Mengajak pemain lain ke misi bersama |
| 7 | Santri Penggerak | 2.900 | Memimpin kerja bakti satu marhalah |
| 8 | Santri Teladan | 3.900 | Busana khusus Teladan |
| 9 | Santri Pembimbing | 5.000 | Mendampingi santri baru |
| 10 | Santri Khidmah | 6.200 | Bingkai nama emas dan papan kehormatan |

## Interaksi benda

### Motor dan izin guru

- Santri dan OSPEN meminta izin dengan menyebut keperluannya. Yang bisa menjawab hanya Asatidz dan Mudir 'Aam di dunia yang sama.
- Guru memberi izin 15, 30, atau 60 menit, menolak, atau mencabut izin yang sudah diberikan. Saat waktunya habis, pemain diminta memarkir motor.
- Helm terpasang sendiri. Satu motor untuk satu pengendara, dan motor tidak bisa masuk gedung.
- Motor tetap di tempat ia diparkir dan kembali ke tempat semula pukul 03.00. Catatan izin disimpan 90 hari.

Tombol Aksi muncul saat pemain berada dalam jarak 1,5 meter dari benda. Bila ada lebih dari satu pilihan, tombol membuka daftar pendek.

| Jenis benda | Contoh | Pilihan aksi | Aturan khusus |
| --- | --- | --- | --- |
| Dipakai di tempat | Komputer, keran, kasur, bangku, jemuran | Pakai, Selesai | Satu pemain untuk satu tempat |
| Dikendarai | Motor | Naik, Turun | Santri dan OSPEN wajib mendapat izin guru dulu |
| Dibawa | Sapu, ember, mushaf, kitab, nampan | Ambil, Kembalikan | Hanya satu benda di tangan; mushaf hanya disimpan di lemari kitab atau meja kecil |
| Dipindahkan | Satir, road barrier, sajadah, papan tulis beroda, kursi, tangga | Angkat, Putar, Taruh | Hanya di dalam area miliknya |
| Disimpan | Baju, sandal, jajanan | Masukkan, Keluarkan | Tas berisi paling banyak 12 benda |

![Diagram: Benda selalu punya satu pemegang dan satu tempat sah (Perjalanan satu benda yang dipindahkan)](images/chart-c36a81900660b0fd.png)

+ Di tempat sah
+ Dipegang satu pemain (highlighted) · dikunci untuk pemain lain
+ Boleh di sini?
+ Ditaruh · menjadi tempat sah baru
+ Diam 30 detik · atau sinyal putus
+ Di tempat sah → Dipegang satu pemain: Angkat
+ Dipegang satu pemain → Boleh di sini?: Taruh
+ Boleh di sini? → Ditaruh: ya, bayangan hijau
+ Boleh di sini? → Dipegang satu pemain: tidak, bayangan merah
+ Dipegang satu pemain → Diam 30 detik
+ Diam 30 detik → Di tempat sah: kembali sendiri
+ Ditaruh → Di tempat sah: pukul 03.00 WIB, kembali ke susunan resmi

Aturan memindahkan benda:

- Benda tidak bisa ditaruh di pintu, tangga, mihrab, atau di atas pemain lain.
- Benda menempel ke garis bantu setiap 0,5 meter supaya mudah lurus.
- Satir dan papan tulis bisa diangkat berdua. Bila sendirian, pemain berjalan separuh kecepatan.
- Pemain yang terkurung benda bisa menembusnya setelah 3 detik.
- Server mencatat siapa yang terakhir memindahkan. OSPEN, Asatidz, dan Mudir ‘Aam bisa melihatnya.
- Tombol **Rapikan** milik Asatidz mengembalikan satu ruangan ke susunan resmi kapan saja.
- Letak benda disimpan terpisah dari peta resmi, jadi peta terbitan Mudir ‘Aam tidak berubah.

## Alas kaki dan pakaian

Setiap pintu ruangan punya garis **Batas Suci**. Alas kaki dilepas di garis itu sebelum masuk.

1. Di garis, Tombol Aksi berubah menjadi “Lepas alas kaki”.
2. Sandal atau sepatu pindah ke rak dan memakai nama pemiliknya.
3. Pemain masuk tanpa alas kaki. Di masjid muncul doa masuk, dan kaki kanan melangkah dulu.
4. Saat keluar, pemain memakai alas kakinya sendiri dari rak.

Pemain yang belum melepas alas kaki berhenti di garis dan mendapat pengingat, tanpa hukuman. Sandal milik orang lain tidak bisa dipakai; game menjelaskan adab tidak memakai barang tanpa izin.

| Tempat | Alas kaki | Pakaian |
| --- | --- | --- |
| Masjid | Dilepas di depan ketiga pintunya, di kaki anak tangga teras; halamannya boleh diinjak dengan alas kaki (permintaan Ahmad, 27 Desember 2026) | Putra: koko atau kemeja dengan sarung, atau gamis. Putri: mukena atau gamis |
| Lab Komputer dan ruang lain di Gedung Multimedia | Dilepas di rak Aula Masuk | Seragam atau pakaian harian |
| Ruang kelas sekolah | Dilepas di depan kelas | Seragam |
| Ruang kelas diniyah | Dilepas di depan kelas | Sarung, gamis, atau tunik |
| Kamar asrama | Dilepas di depan kamar | Pakaian harian |
| Kamar mandi dan Tempat Wudhu | Ganti ke sandal kamar mandi | Pakaian harian |
| Lapangan | Sepatu | Seragam olahraga atau upacara |
| Kedai Santri | Sandal atau sepatu | Pakaian harian |
| Gazebo | Sandal, dilepas sebelum duduk | Pakaian harian |

**Lemari** di kamar asrama adalah tempat ganti pakaian. Isinya lima bagian: atasan, bawahan atau sarung, penutup kepala, alas kaki, dan tas.

- Baju menjadi kotor setelah satu kerja bakti atau tiga hari dipakai, lalu masuk keranjang cucian.
- Pilihan pakaian tetap mengikuti peran, seperti 25 busana yang ada sekarang.
- Sekarang busana masih satu paket. Alas kaki dikerjakan lebih dulu karena sepatu sudah menjadi bagian terpisah di model karakter.

## Interaksi di setiap tempat

Ke-23 tempat di peta mendapat interaksi dan sedikitnya satu misi. Lapangan dan Gazebo bisa dikerjakan tanpa membuat ruangan baru.

| Tempat | Interaksi | Contoh misi |
| --- | --- | --- |
| Gerbang Utama, Pos Security, Papan Nama | Memberi salam, mengisi buku tamu, membuka portal, mengelap papan nama | Sambut Tamu: antar tamu ke Ruang Tamu |
| Kamar Mandi Masjid | Ganti sandal, sikat lantai, isi bak air | Lantai Kesat: sikat semua bagian yang licin |
| Tempat Wudhu | Buka dan tutup keran, latihan wudhu berurutan | Hemat Air: tutup semua keran yang menetes |
| Masjid | Satir, road barrier, sajadah, mushaf, latihan shalat, sapu karpet | Siapkan Shalat Berjamaah |
| Lapangan Depan | Pungut sampah, sapu daun, siram tanaman | Halaman Bersih |
| Gedung Multimedia & Data Center | 15 komputer murid, komputer guru, PC Server, pencetak, wastafel | Jaringan Padam |
| Marhalah Robiah Adawiyah dan Fatimah Az-Zahra (putri) | Kasur, lemari, sapu, ember, jemuran, papan piket | Kamar Terapi |
| Marhalah Al-Ghozaly dan Al-Hanafi (putra) | Kasur, lemari, sapu, ember, jemuran, papan piket | Kamar Terapi |
| Halaman Asrama Putri | Jemur dan angkat pakaian, siram bunga, duduk | Angkat Jemuran sebelum hujan |
| Tandon Air | Periksa isi air, buka dan tutup keran utama | Detektif Air: hitung lama pengisian tandon |
| Kedai Santri | Pesan, bayar, makan, menjaga kedai | Hitung Kembalian |
| Gazebo | Duduk, membaca kitab, diskusi regu, menyapu | Halaqah Sore |
| Lapangan Sekolah SMP-SMA | Lari, senam, bermain bola | Estafet Sehat |
| Lapangan Upacara | Berbaris, mengibarkan bendera, kuis Pancasila | Petugas Upacara: susun urutan acara |
| Ruang Kelas Diniyah dan Diniyah 2 | Meja ngaji, kitab, papan tulis | Susun Bab Fikih |
| Sekolah SMP-SMA & Kantor Guru | Kuis setiap mapel, papan tulis, piket kelas | Kelas Siap Belajar |
| Ruang Tamu NURUL HAYAH 4 | Menata kursi, menyajikan minum, menyambut tamu | Adab Menerima Tamu |
| Gudang | Mengambil dan mengembalikan alat kebersihan | Cocokkan Daftar Alat |

Marhalah putri tidak bisa dimasuki dari dunia putra, dan sebaliknya. Asatidz dan pegawai yang bisa berpindah dunia pun hanya boleh masuk ke marhalah yang sesuai dengan dirinya. Bagian dalam kamar memakai rancangan umum, bukan susunan kamar yang sebenarnya, karena kode dan denah game terbuka untuk umum.

## Lab Komputer

Semua 15 komputer murid menjadi tempat misi, dan komputer guru membuka Sesi Kelas untuk satu ruangan sekaligus.

1. Pemain duduk, lalu menekan tombol daya. Layar komputer tampil penuh.
2. Pemain memilih satu misi dan mengerjakannya.
3. Nilai dikirim ke server, lalu pemain mematikan komputer dan merapikan kursi.

### Daftar misi komputer

Misi mengikuti empat elemen Informatika di [Keputusan BSKAP Nomor 046/H/KR/2025](https://docs.google.com/document/d/1oVNhmIvTI3NJOkhmod2KPM6KOfhO6pU5/).

| Misi | Elemen | Yang dikerjakan | Kelas | Poin |
| --- | --- | --- | --- | --- |
| Rute Paket | Berpikir Komputasional | Menyusun rute terpendek mengantar 8 paket ke tiap gedung | 7–8 | 15 |
| Sandi Santri | Berpikir Komputasional | Memecahkan pola sandi dan angka biner | 9–11 | 20 |
| Rakit Komputer | Literasi Digital | Memasang komponen sampai komputer menyala | 7 | 15 |
| Jaga Akun | Literasi Digital | Membuat kata sandi kuat dan mengenali tautan palsu | 7–11 | 15 |
| Saring Kabar | Literasi Digital | Memilah pesan menjadi fakta, opini, dan hoaks | 7–9 | 20 |
| Kabel Lab | Literasi Digital | Menyambungkan komputer, switch, dan router | 8–10 | 20 |
| Data Kedai | Analisis Data | Mengolah penjualan Kedai Santri di lembar kerja sampai menjadi grafik | 8–10 | 20 |
| Susun Kode | Algoritma dan Pemrograman | Menggerakkan karakter ke masjid dengan blok perintah | 7–9 | 20 |
| Perbaiki Kode | Algoritma dan Pemrograman | Mencari kesalahan dalam program Python pendek | 10–11 | 25 |

**Misi bersama: Jaringan Padam.** Tiga sampai lima pemain berbagi tugas: memeriksa kabel, membaca alamat di PC Server, dan menguji komputer. Misi selesai saat ke-15 komputer tersambung lagi.

### Aturan lab

- Satu komputer untuk satu pemain. Bila semua terpakai, giliran dibatasi 20 menit.
- Misi lulus bila separuh soal benar, sama dengan aturan kuis sekarang. Poin dihitung dari nilai terbaik.
- Isi layar adalah simulasi. Komputer di game tidak membuka internet, berkas asli, atau data santri.
- Makanan dan minuman tidak bisa dikeluarkan dari Tas di dalam lab.
- Komputer yang ditinggal menyala mati sendiri setelah 3 menit dan tercatat di papan piket lab.
- Lewat komputer guru, Asatidz memilih misi, memulai bersama, mengunci layar murid, dan melihat kemajuan.
- PC Server hanya bisa dibuka Asatidz, OSPEN yang ditugasi, dan regu yang sedang menjalankan Jaringan Padam.

## Masjid

Masjid menjadi tempat menata perlengkapan dan berlatih shalat. Ruangannya sudah punya tiga saf karpet, tiga pintu, dan mihrab.

### Urutan masuk

1. Berwudhu di Tempat Wudhu dengan memilih anggota wudhu secara berurutan. Tanda **Suci** menyala.
2. Melepas alas kaki di tepi halaman dan memakai pakaian shalat.
3. Memilih tempat di saf, lalu menggelar sajadah.
4. Berlatih shalat atau mengaji.
5. Melipat sajadah dan mengembalikannya ke rak sebelum keluar.

Tanda Suci padam setelah tidur atau memakai kamar mandi, jadi pemain berwudhu lagi.

### Perlengkapan yang bisa dipindah

| Benda | Kegunaan | Cara memindahkan | Area | Siapa |
| --- | --- | --- | --- | --- |
| Satir | Membagi ruang shalat | Diangkat, lalu menempel ke garis saf | Ruang shalat | Tingkat 3 |
| Road barrier | Pembatas shalat dan jalur jamaah | Diangkat satu per satu, bisa disambung berderet | Ruang shalat dan tiga teras | Tingkat 3 |
| Sajadah | Alas shalat | Digelar; otomatis lurus dengan saf dan menghadap kiblat | Di atas saf | Semua santri |
| Papan tulis beroda | Kajian | Didorong | Ruang shalat, kecuali di depan saf pertama | Tingkat 3 |
| Kerucut | Tanda lantai basah atau batas | Dibawa | Seluruh masjid | Semua santri |

Santri di bawah Tingkat 3 boleh memindahkan semuanya bila ditemani OSPEN atau Asatidz.

Sejak 27 Desember 2026, atas permintaan Ahmad, isi masjid sudah bisa dipakai semua santri tanpa syarat Tingkat: enam satir, 32 sajadah panjang (8 digelar dan 24 digulung; satu lembar menutup dua saf, dan jumlahnya pas menutup seluruh lantai ruang salat), tiga road barrier kecil (kerucut), satu papan tulis, sapu, pel, delapan kipas, delapan Al-Qur'an (enam di lemari kitab, dua di meja kecil), alat marawis dan hadroh di belakang lemari, dan mikrofon TOA. Gulungan sajadah bisa diputar, dirapatkan, dan ditumpuk sampai tiga tingkat. Tangga di halaman bisa dipindahkan, disandarkan ke tepi atap, lalu dipanjat sampai ke atap masjid; turunnya lewat tangga itu juga. Batas Tingkat 3 di tabel ini belum dipasang; menunggu keputusan pengelola.

**Misi Siapkan Shalat Berjamaah:** Asatidz memilih susunan Shalat, Kajian, atau Ruang Kosong. Pemain menata benda sampai cocok dengan bayangan susunan itu.

### Latihan shalat

Latihan terbuka di luar Jeda Shalat, untuk lima shalat fardhu dan shalat sunnah pilihan Asatidz.

| Mode | Cara bermain |
| --- | --- |
| Belajar | Game memandu gerakan, bacaan, dan artinya satu per satu |
| Mandiri | Pemain memilih gerakan dan bacaan berikutnya tanpa panduan |
| Berjamaah | Satu imam latihan, dan makmum mengikuti gerakannya di dalam saf |

- Pilihan yang keliru memunculkan petunjuk, bukan tulisan gagal.
- Imam latihan ditunjuk Asatidz. Bila tidak ada, game yang menjalankannya.
- Selama latihan, obrolan mati dan pemain lain tidak bisa melintas di depan saf.
- Siapa pun boleh memilih **Duduk Menyimak** tanpa menyebut alasan.
- Urutan dan bacaan mengikuti madzhab Syafi’i, sama dengan kuis Fardhu Wudhu, dan diperiksa Asatidz.
- Gerakan takbir, sedekap, rukuk, i’tidal, qunut, sujud, duduk, dan salam sudah ada di karakter. Yang sudah jalan baru mode Belajar tanpa bacaan: pemain memilih salat, lalu menekan Lanjut untuk tiap gerakan. Bacaan dan artinya ditambahkan setelah diperiksa Asatidz.

## Mengaji dan Al-Qur’an

Pemain mengambil mushaf dari lemari kitab, duduk, membaca di layar penuh, lalu menyimpannya lagi di lemari atau di meja kecil. Mengaji bisa dilakukan di Masjid, Gazebo, Ruang Kelas Diniyah, dan kamar.

Sekarang baru di Masjid. Teksnya dari Qur’an Kemenag (asalnya dicatat di `web/mushaf/SUMBER.md`), dan **mati sampai Mudir menyalakannya**, setelah teksnya diperiksa pondok dan urusan tanda tashih dari Lajnah Pentashihan Mushaf Al-Qur’an jelas.

1. Tanda Suci harus menyala dan pakaian pemain rapi.
2. Pemain mengambil mushaf dengan tangan kanan, lalu duduk menghadap meja ngaji.
3. Mushaf terbuka di halaman terakhir yang dibaca, diawali ta’awudz.
4. Pemain menandai ayat terakhir, menutup mushaf, dan mengembalikannya ke lemari.

| Kegiatan | Cara bermain | Pemain |
| --- | --- | --- |
| Tilawah mandiri | Membaca, menandai ayat, dan mengatur target halaman per hari | 1 |
| Tadarus bersama | Duduk melingkar; satu membaca, yang lain menyimak halaman yang sama, lalu bergiliran | 2–10 |
| Setoran hafalan | Setoran tetap tatap muka. Asatidz menandai surah dan ayat yang lancar di game | 1 dan Asatidz |
| Belajar tajwid | Mencari hukum bacaan pada contoh ayat yang disiapkan Asatidz | 1–5 |
| Mengaji kitab | Membuka kitab pilihan Asatidz, misalnya Ta’limul Muta’allim, lalu menjawab kuis bab | 1–10 |

Aturan mengaji:

- Satu halaman dihitung setelah terbuka sedikitnya 60 detik, supaya tidak dibuka cepat demi XP.
- Jumlah halaman hanya terlihat oleh pemain dan tidak masuk peringkat.
- Ayat tidak dipakai sebagai hiasan, efek, atau tulisan yang bisa terinjak.
- Notifikasi dan obrolan mati selama mushaf terbuka.

**Izin mushaf digital.** [Peraturan Menteri Agama Nomor 44 Tahun 2016](https://www.peraturan.go.id/files/bn1605-2016.pdf) mencakup mushaf cetak dan digital, serta mewajibkan tanda tashih dari Lajnah Pentashihan Mushaf Al-Qur’an (LPMQ) sebelum diedarkan. Karena itu fitur ini dibuat dua tahap:

- **Tahap awal:** pemain membaca dari mushaf cetak atau aplikasi Qur’an Kemenag. Game menampilkan karakter yang mengaji dan mencatat surah serta ayatnya.
- **Tahap lanjut:** teks ayat tampil di dalam game setelah LPMQ memastikan syarat tashihnya terpenuhi. Teks tidak diketik ulang.

## Asrama: istirahat dan kebersihan

Setiap pemain mendapat satu kasur dan satu lemari di marhalahnya. Kamar dirawat bersama oleh penghuninya.

### Istirahat dan tidur

- Tidur berlangsung 30 detik, diawali doa tidur dan diakhiri doa bangun. Pemain bisa bangun kapan saja.
- Pemulihan dari tidur berlaku satu kali setiap 60 menit bermain.
- Duduk di bangku atau Gazebo menjadi istirahat pendek tanpa batas.
- Pada pukul 21.30 lampu kamar padam dan game mengajak pemain tidur sungguhan.

### Tugas kebersihan

| Tugas | Alat | Langkah | Selesai bila |
| --- | --- | --- | --- |
| Merapikan kasur | Tanpa alat | Tarik seprai, lipat selimut, susun bantal | Ketiganya rapi |
| Menyapu | Sapu dan pengki | Usap 6 titik debu, kumpulkan, buang ke tempat sampah | Semua titik hilang |
| Mengepel | Ember dan pel | Peras pel, lalu pel dari ujung ruangan ke pintu | Lantai kering setelah 1 menit |
| Mencuci baju | Ember, sabun, jemuran | Rendam, kucek, bilas 3 kali, jemur 10 menit, lipat | Baju masuk lemari |
| Kamar mandi | Sikat dan ember | Sikat lantai, bilas, isi bak air | Lantai tidak licin |
| Memilah sampah | Tempat sampah | Pisahkan organik dan anorganik | Semua masuk tempat yang benar |

Alat diambil dari Gudang atau pojok kebersihan marhalah, dan harus dikembalikan sebelum hadiah masuk. Hujan sesekali turun dengan peringatan 5 menit, jadi jemuran perlu diangkat.

### Nilai kebersihan ruangan

Setiap ruangan punya nilai 0 sampai 100 yang tampil di papan piket.

- Nilai turun 5 per jam di luar istirahat malam.
- Menyapu dan mengepel masing-masing menambah 30; memilah sampah dan merapikan ruangan masing-masing menambah 20.
- OSPEN menyusun regu piket dan memeriksa hasilnya.
- Marhalah dengan rata-rata tertinggi menjadi **Marhalah Terbersih** pekan itu. Santri putra dan putri dihitung terpisah.

## Kedai Santri

Makanan pokok selalu gratis, sedangkan jajan memakai Koin. Dengan begitu pemain yang kehabisan Koin tetap bisa makan.

| Menu contoh | Jenis | Harga |
| --- | --- | --- |
| Nasi, lauk, dan air putih | Makan | Gratis, 3 kali sehari |
| Nasi goreng | Makan | 10 Koin |
| Mi rebus | Makan | 8 Koin |
| Roti | Jajan | 4 Koin |
| Gorengan | Jajan | 3 Koin |
| Es teh | Minum | 2 Koin |

1. Pemain mengantre, memberi salam, lalu memesan.
2. Pembayaran dipotong dari Koin. Tidak ada utang.
3. Pemain duduk, membaca doa, dan makan dengan tangan kanan. Makan sambil berdiri atau berjalan tidak bisa dipilih.
4. Piring dikembalikan dan sampah dibuang. Kenyang baru bertambah setelah langkah ini.

- Jajan dibatasi 5 kali per hari.
- Makanan boleh dibagi ke teman satu meja, tetapi Koin tidak bisa diberikan.
- Santri bisa **menjaga kedai**: melayani 5 pembeli, menjumlah pesanan, dan menghitung kembalian. Jawaban yang keliru diperbaiki bersama, tanpa potongan Koin.
- Busana dan hiasan kamar juga dijual di sini.

## Misi, fitur RPG, dan tata tertib

Lima jenis misi menyatukan semua interaksi, dari tugas harian sampai cerita bersambung.

| Jenis | Isi | Waktu |
| --- | --- | --- |
| Harian | 3 tugas acak dari daftar yang disetujui Asatidz | Berganti pukul 04.00 |
| Mingguan | Satu kerja bakti untuk seluruh marhalah | Berganti hari Ahad |
| Cerita | Lima bab yang dibuka berurutan | Kapan saja |
| Bersama | Tugas yang dibagi dalam regu 2–5 pemain | Kapan saja |
| Kelas | Misi yang dibuka Asatidz lewat Sesi Kelas | Sesuai jadwal guru |

**Lima bab cerita:**

1. **Hari Pertama di Pondok.** Mengenal tempat, melepas alas kaki, dan mendapat kasur.
2. **Piket Pertama.** Menyapu, mencuci baju, dan mengenal regu.
3. **Kunci Lab Komputer.** Menyelesaikan tiga misi komputer untuk membuka PC Server.
4. **Malam Halaqah.** Menata masjid, tadarus bersama, dan mengaji kitab.
5. **Kerja Bakti Akbar.** Seluruh marhalah menyiapkan pondok untuk menyambut tamu.

### Fitur RPG

- **Tas dan Lemari** menyimpan barang bawaan dan pakaian.
- **Buku Misi** memuat tugas aktif, petunjuk arah, dan riwayat.
- **Keahlian** punya bintang 1 sampai 5 untuk Informatika, Bahasa, Keagamaan, Khidmah, dan Olahraga. Bintang naik dari misi yang lulus.
- **Regu** berisi 2 sampai 5 pemain dari dunia yang sama.
- **Tokoh** pondok memberi misi lewat percakapan dengan pilihan jawaban yang sopan.
- **Lencana** melanjutkan enam lencana yang ada, misalnya Penjaga Saf, Teknisi Lab, dan Sahabat Kebersihan.

### Wewenang setiap peran

| Peran | Wewenang baru di draf ini |
| --- | --- |
| Mudir ‘Aam | Menetapkan susunan resmi ruangan, jam bermain, dan batas hadiah |
| Asatidz | Membuka Sesi Kelas, menunjuk imam latihan, menandai setoran, menekan Rapikan |
| OSPEN | Menyusun regu piket, memeriksa kebersihan, mendampingi pemindahan perlengkapan masjid |
| Santri | Semua kegiatan, sesuai Tingkatnya |
| Pegawai | Memakai benda dan membantu kebersihan, tanpa peringkat |
| Tamu | Menjelajah dan duduk, tanpa memindahkan benda |

### Tata tertib pemain

Pelanggaran seperti menutup jalan, mengacak ruangan, atau berkata kasar ditangani bertahap. Poin belajar tidak pernah dipotong.

1. Game menampilkan pengingat adab.
2. Izin memindahkan benda dicabut selama 24 jam.
3. Obrolan pemain dibisukan selama 24 jam oleh OSPEN atau Asatidz.
4. Asatidz menindaklanjuti langsung dengan santri yang bersangkutan.

## Tahap pengerjaan

Lab Komputer dikerjakan sebelum asrama karena ruangannya sudah jadi. Setiap tahap baru dimulai setelah tahap sebelumnya lulus uji.

| Tahap | Isi | Selesai bila |
| --- | --- | --- |
| 1. Pondasi | Tombol Aksi, kunci benda di server, alas kaki, Tas, status, XP, dan Koin | Dua pemain tidak bisa memegang benda yang sama, dan semua uji masuk Carios tetap lulus |
| 2. Lab Komputer | Tiga misi pertama (Rakit Komputer, Jaga Akun, Susun Kode), Sesi Kelas, Jaringan Padam | Satu kelas selesai bermain bersama tanpa terputus |
| 3. Masjid | Wudhu, satir, road barrier, sajadah, latihan shalat, Jeda Shalat, mengaji tahap awal | Asatidz menyetujui urutan dan bacaan |
| 4. Asrama dan Kedai Santri | Ruangan baru untuk marhalah dan kedai, kasur, lemari, kebersihan, cuci baju, makan, menjaga kedai | Satu hari pondok bisa dijalani dari bangun sampai tidur |
| 5. RPG lengkap | Tingkat, Keahlian, misi harian, lima bab cerita, Marhalah Terbersih, dan interaksi di tempat lain seperti kelas, Gazebo, serta Tandon Air | Uji coba dua pekan bersama satu regu putra dan satu regu putri |

Sebelum Tahap 2 dibuka untuk satu kelas, server perlu diuji dengan sedikitnya 30 pemain sekaligus. Laporan 24 Desember 2026 mencatat uji beban seperti ini belum pernah dilakukan.

## Keputusan yang diperlukan

Delapan keputusan ini memengaruhi pengerjaan. Kolom usulan dipakai bila belum ada keputusan lain.

| Keputusan | Usulan | Yang memutuskan | Sebelum tahap |
| --- | --- | --- | --- |
| Santri bisa masuk ke game | Setujui SantriQuest di Carios, termasuk data peran dan putra/putri | Admin Carios | 1 |
| Jam bermain santri | Di luar jam sekolah, kecuali Sesi Kelas | Mudir ‘Aam | 1 |
| Alas kaki di ruang kelas sekolah | Dilepas, sama dengan ruangan lain | Kepala sekolah | 1 |
| Lama Jeda Shalat | 30 menit untuk setiap waktu shalat | Mudir ‘Aam | 3 |
| Imam latihan di dunia putri dan susunan satir | Ditunjuk Asatidz putri | Asatidz | 3 |
| Pemeriksa bacaan shalat dan daftar kitab | Dua orang, satu putra dan satu putri | Asatidz | 3 |
| Menu, harga, dan seragam per hari | Disamakan dengan keadaan pondok | Ahmad Surais dan pengelola kedai | 4 |
| Nama dan rupa tokoh nyata | Memakai nama tugas sampai ada izin tertulis | Orang yang bersangkutan | 5 |
