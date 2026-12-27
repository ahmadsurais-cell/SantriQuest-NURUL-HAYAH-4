# SantriQuest - NURUL HAYAH 4: aturan untuk siapa pun yang memperbarui game ini

## PATEN: Masuk dengan Carios

Permintaan Ahmad Surais, 24 Desember 2026: cara masuk lewat Carios dikunci. Setiap perubahan atau pembaruan, apa pun isinya, wajib menjaganya. Bila sebuah pembaruan merusaknya, perbaiki langsung di pembaruan yang sama.

Yang tidak boleh berubah:

1. **Membuka game selalu dimulai dari layar "Masuk dengan Carios"**, di APK, aplikasi yang dipasang dari Chrome, dan website, juga bila sesi lama masih berlaku. `GET /` tidak pernah mengalihkan ke `/peta`.
2. **Carios satu-satunya cara masuk.** Tidak ada masuk sebagai tamu, kata sandi sendiri, atau alamat masuk baru. `/masuk/coba` hanya untuk komputer pengembang dan mati di production.
3. **Peta tertutup tanpa sesi.** `/peta` tanpa sesi diarahkan ke `/`. `/peta` dan `/lobi` yang dibuka langsung di jendela baru, atau tanpa sinyal, juga diantar ke `/`.
4. **Selama bermain pemain tidak dikeluarkan** oleh muat ulang halaman atau sambungan yang putus. Sesi server 12 jam (`SESSION_DAYS` bawaan 0.5).
5. **Keamanannya tetap:** kode otorisasi + PKCE S256, `state`, pemeriksaan `iss`, dan cookie sesi `HttpOnly; SameSite=Lax; Secure`. Tidak ada client secret di repo ini.
6. **Nilai yang terdaftar di Carios** (aplikasi SantriQuest, akun @nurulhayah4):

| Nilai | Isi |
|---|---|
| Alamat Carios | `https://cariosin.com` |
| Client ID | `7xkjs6yu88xsxyffvbcjteo7` |
| Alamat kembali server | `https://semesta.nurulhayah.com/masuk` |
| Alamat kembali APK | `com.nurulhayah4.santriquest:/callback` |
| Data yang diminta | `openid profile username school` |

Penjaganya: `server/test/kunci-carios.test.js` (nama ujinya diawali KUNCI) dan `server/test-peramban/masuk.mjs` (Chrome sungguhan). Jangan mengubah, melonggarkan, atau melewati uji ini supaya sebuah pembaruan lolos. Hanya Ahmad yang boleh memutuskan cara masuk berubah.

## Aturan game

Draf konsep Ahmad Surais, 26 Desember 2026, ada di `aturan/Aturan dan Konsep SantriQuest.md`. Baca sebelum menambah fitur; setiap pembaruan mengikutinya. Angka, harga, dan waktunya masih usulan untuk diuji bersama santri. Bila ada yang bertentangan dengan bagian PATEN di atas, PATEN yang berlaku.

Tiga belas aturan dasarnya, dan keadaannya di kode per 26 Desember 2026:

| Aturan | Keadaan |
|---|---|
| 1. Masuk hanya lewat Carios | Berlaku, dijaga uji KUNCI |
| 2. Dunia putra dan putri terpisah | Berlaku. Marhalah putra hanya terbuka untuk pemain putra di dunia putra, marhalah putri sebaliknya (`group` gedung, `marhalah` di `sumber/ruangan.js`) |
| 3. Jeda Shalat pada lima waktu | Belum dibuat (Tahap 3) |
| 4. Game melatih ibadah, bukan menilainya | Pegangan untuk Tahap 3 |
| 5. Belajar selalu terbuka | Berlaku: kuis dan misi tidak memakai Tenaga atau Koin |
| 6. Tanpa uang sungguhan dan hadiah acak | Berlaku: Koin hanya dari kerja pondok, tidak bisa dibeli atau diberikan |
| 7. Tanpa pertarungan | Berlaku |
| 8. Satu benda, satu pemegang | Berlaku, dijaga uji "KUNCI Tahap 1" di `server/test/pondok.test.js` |
| 9. Hadiah dihitung server | Berlaku untuk Poin, XP, dan Koin (`server/src/pondok.js`) |
| 10. Aurat dan adab dijaga | Mandi berlangsung di balik layar yang memudar; ganti pakaian menyusul (Tahap 4) |
| 11. Isi agama diperiksa Asatidz | Pegangan untuk setiap isi baru |
| 12. Data secukupnya | Berlaku |
| 13. Tokoh nyata perlu izin | Kode memakai nama tugas, misalnya Ruang Ustadz, bukan nama orang |

Urutan pengerjaannya: 1 Pondasi, 2 Lab Komputer, 3 Masjid, 4 Asrama dan Kedai Santri, 5 RPG lengkap. Tahap berikutnya baru dimulai setelah tahap sebelumnya lulus uji.

Tahap 1 (Pondasi) dibuat 26 Desember 2026:

- `server/src/pondok.js` memuat semua aturan dan hitungannya: status, XP, Koin, Tas, kunci benda, letak benda, dan alas kaki. HP hanya mengirim tindakan (`{ t: 'aksi', a: ... }`). Menambah benda atau ruangan: tambah di `PONDOK`, dengan koordinat denah dari `sumber/ruangan.js`. Kegiatan perabot dan alat kecil (`GUNA`, `PERABOT`, `ASET`) ada di `server/src/pondok-benda.js`; aset peta yang jenisnya terdaftar di `ASET` langsung bisa dipakai saat ditambahkan lewat Mode Edit.
- `web/pondok.js` menggambar bendanya dan Tombol Aksi (tombol F di komputer). Peta memanggilnya lewat `SQ.kait`; tanpa server semuanya kosong dan peta tetap seperti biasa.
- Kegiatan kecil dimulai dari Menu > Kegiatan (`mulaiKegiatan` di `web/pondok.js`): pemain memilih, panah kuning menunjukkan jalannya, lalu tombol besar langsung menjadi kegiatan itu. Menambah kegiatan: satu baris di `GUNA` dan `KELOMPOK` (`server/src/pondok-benda.js`), alatnya satu baris di `ALAT` (`web/kegiatan.js`), dan gerakannya memakai `pose` yang ada di `poseGerak` (`sumber/karakter.js`). Hadiahnya tetap mengikuti batas harian; daftar ini tidak menambah XP.
- Tombol Aksi dipakai bersama lewat `kait.aksi(fn)` di `sumber/template.html`: pintu, benda pondok, dan misi menjadi satu tombol besar, sisanya pilihan kecil di sampingnya. Jangan menambah tombol besar baru di layar bermain.
- Tingkat sengaja lama: 100 XP per hari, Tingkat 10 paling cepat 62 hari, dan status berubah sedikit demi sedikit. Jangan dipercepat tanpa permintaan Ahmad.
- Motor bisa dikendarai. Bentuknya rancangan sendiri (`matic` dan `bebek` di `sumber/kompleks.js`): jangan memakai nama, logo, atau bentuk persis motor merek tertentu. Santri dan OSPEN **wajib** mendapat izin Asatidz atau Mudir lebih dulu; dijaga uji "KUNCI motor" di `server/test/pondok.test.js`.
- Hadiah kerja pondok berhenti pada jam sekolah (`HARI_SEKOLAH`, bawaan Senin sampai Sabtu; isi `-` saat libur) dan pukul 21.30 sampai 04.00.
- Sandal dilepas di pintu yang dilewati dan **tidak pernah terpakai sendiri**: pemain kembali ke tempat sandalnya dan menekan Pakai sandal (permintaan Ahmad, 26 Desember 2026). Letaknya disimpan sebagai `multimedia` atau `multimedia#2` (nomor pintu). Khusus masjid, Batas Suci hanya di depan ketiga pintunya, bukan seluruh halaman (`BATAS` di `server/src/masjid.js`; permintaan Ahmad, 27 Desember 2026), dan letaknya disimpan sebagai `masjid@x,z`.
- Obrolan suara jarak dekat: `server/src/suara.js` dan `web/suara.js`. Terdengar sampai 12 meter, makin jauh makin pelan, hanya di dunia dan lantai yang sama. Obrolan suara dan TOA tidak boleh direkam, disimpan, atau dikirim ke layanan lain (aturan 12); diteruskan lewat server, bukan antar-HP. Bawaannya mati, hanya Mudir yang menyalakan. Dijaga uji "KUNCI suara" di `server/test/suara.test.js`.
- Pesan suara di Obrol (permintaan Ahmad, 27 Desember 2026): direkam pemain sendiri, paling lama 15 detik, hanya di ingatan server paling lama satu jam. Jangan pernah menulisnya ke disk atau basis data (dijaga uji "KUNCI pesan suara"). TOA masjid: satu pemakai, 5 menit; suara guru dan pengurus terdengar di seluruh pondok, suara santri di masjid dan halamannya.
- Isi masjid (satir, sajadah, kipas, pel, mushaf, TOA, latihan salat) ada di `server/src/masjid.js`. Di game bersama, benda yang bisa dipindah digambar `web/pondok.js` menurut letaknya di server, bukan oleh denahnya. Sajadahnya 32 lembar, masing-masing dua saf, pas menutup seluruh lantai (dijaga uji "KUNCI sajadah"); yang bertumpuk diambil dari yang paling atas.
- Letak gulungan sajadah (merapat, bertumpuk) dihitung `web/gulungan.js`, dan letak tangga serta tinggi atap masjid dihitung `web/tangga.js`. Keduanya dipakai server dan peta, jadi bayangan di layar selalu sama dengan keputusan server. Bila bentuk atau ukuran masjid diubah, sesuaikan angka di `web/tangga.js`.
- Al-Qur'an hanya punya tempat di lemari kitab dan di meja kecil (`TEMPAT_QURAN`), tidak pernah di lantai. Alat marawis dan hadroh ada di belakang lemari itu.
- Tangga masjid: hanya pemain yang sudah memanjat (`c.atap`) boleh memakai tingkat 3 (atap). Tangga tidak bisa ditarik selama masih ada yang di atas.
- Kursi dan meja semua gedung bisa dipindah pemain; komputer, meja komputer, dan lemari tetap (permintaan Ahmad, 27 Desember 2026). Daftarnya di `server/src/perabot.js`, disusun dari denah: setiap mengubah perabot di `sumber/`, jalankan `node alat/perabot.mjs` di folder `server`. `node alat/perabot.mjs --periksa` menampilkan perabot yang bisa ditembus.
- Tidak ada yang boleh tembus: dinding, tiang teras, pagar, batang pohon, dan perabot menghalangi jalan, dan benda yang dibawa tertahan di depan dinding. Bagian baru yang menonjol dari ukuran asetnya didaftarkan di `userData.extra`.
- Al-Qur'an digital: teksnya di `web/mushaf/` (disusun `server/alat/mushaf.mjs`, asalnya di `web/mushaf/SUMBER.md`). Jangan mengubah teksnya dengan tangan. Bawaannya mati, hanya Mudir yang menyalakan.
- Yang sengaja belum ada: Lemari dan ganti pakaian, sandal yang bisa dipakai orang lain, mengangkat berdua, papan piket, dan efek suara. Teks doa belum ditampilkan karena menunggu pemeriksaan Asatidz (aturan 11).

Catatan untuk draf itu:

- Draf menyebut dua gedung yang bisa dimasuki. Sejak 26 Desember 2026 bertambah Marhalah Al-Ghozaly, Pos Security, Gazebo, serta dua kamar mandi dan tempat wudhu.
- Draf meminta bagian dalam kamar asrama memakai rancangan umum. Al-Ghozaly mengikuti video pengelola atas permintaan Ahmad; ukuran dan isinya perkiraan. Marhalah lain memakai rancangan umum sampai Ahmad memutuskan lain.
- Saat bermain, keterangan nama tempat (label di atas gedung dan kartu tempat) tidak ditampilkan. Keduanya hanya ada di Mode Edit; papan nama di gedung tetap ada, dan tombol pintu hanya bertulis "Masuk".
- Letak pondok yang pasti menurut Ahmad: -7.030996, 108.631725 (jadwal shalat dan arah matahari memakainya).
- Kamar mandi sudah sesuai permintaan Ahmad. Jangan diubah lagi, walaupun ada analisis yang menyarankannya.
- Skala: 1 satuan peta = 1 meter. Tokoh santri sekitar 1,58 m dan orang dewasa sekitar 1,68 m (`UKURAN` di `sumber/tokoh.js`); gedung, pintu, dan perabot memakai ukuran nyata.
- Layar bermain dibuat sederhana: pilihan peta (Peta Atas, Daftar Tempat, POV, putar kamera, Lobi, Prestasi, Usulan) dilipat di satu tombol Menu. Susunannya mengikuti gambar usulan yang disetujui Ahmad: Menu, tiga batang status, peta kecil, joystick, Lari, Obrol, dan satu tombol Aksi. Tidak boleh ada tombol yang bertindihan atau lebih kecil dari 48 px (dijaga `npm run test:motor`). Tombol baru masuk ke Menu.

## Sebelum mendorong ke `main`

```bash
git pull
cd server && npm test                       # tanpa paket tambahan, termasuk uji kunci
npm install && npm run test:klien           # peta 3D di peramban tiruan
npm run test:peramban                       # cara masuk di Chrome sungguhan
npm run test:pondok && npm run test:motor   # benda, izin, motor, dan susunan tombol di Chrome sungguhan
npm run test:suara                          # obrolan suara, pesan suara, dan TOA, dengan mikrofon tiruan
npm run test:masjid && npm run test:ibadah && npm run test:perabot   # isi masjid, Al-Qur'an, latihan salat, kursi dan meja
```

GitHub Actions **Uji SantriQuest** menjalankan semuanya pada setiap push dan pull request, kecuali dua baris terakhir yang dijalankan sendiri sebelum menggabungkan. Jangan menggabungkan pull request atau memasang di server selama tandanya merah.

## Kebiasaan repo

- `index.html` dan `SantriQuest - NURUL HAYAH 4.html` sama persis dan dibuat dari `sumber/template.html`; ubah template, lalu bangun ulang (lihat README).
- Setelah mengubah berkas di `web/`, naikkan `VERSI` di `web/sw.js`.
- Server produksi memperbarui diri hanya bila pengelolanya menjalankan `git pull` dan memulai ulang layanan `santriquest`. Perubahan di GitHub belum berarti sudah tayang.
