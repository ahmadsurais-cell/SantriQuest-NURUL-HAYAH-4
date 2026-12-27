# SantriQuest - NURUL HAYAH 4

Peta 3D dan denah 2D Pondok Pesantren NURUL HAYAH 4 (Jl. Prabu Siliwangi No. 07, Cigedang, Luragung, Kuningan, Jawa Barat) untuk game edukasi **SantriQuest**.

![Denah NURUL HAYAH 4](SantriQuest%20-%20NURUL%20HAYAH%204%20-%20Denah%202D.png)

## Satu pintu masuk

**https://semesta.nurulhayah.com/** adalah server game: setiap kali game dibuka, pemain bertemu layar **Masuk dengan Carios** dulu, lalu berada di peta bersama pemain lain (main bareng, misi, peringkat, dan karakter yang tetap tampak saat pemiliknya tidak bermain). Cara memasangnya ada di `server/README.md`.

Alamat lama **https://ahmadsurais-cell.github.io/SantriQuest-NURUL-HAYAH-4/** (GitHub Pages dari cabang `main`) kini hanya pintu yang mengantar pengunjung ke server itu, dan aplikasi Android di folder `android/` membuka server yang sama. Keduanya tidak lagi punya cara masuk atau peta sendiri: bila server tidak bisa dihubungi, yang tampil adalah pesan dan tombol **Coba lagi**.

### Paten: Masuk dengan Carios

Cara masuk ini dikunci atas permintaan Ahmad Surais (24 Desember 2026) dan harus tetap sama di setiap pembaruan. Aturannya ada di [`CLAUDE.md`](CLAUDE.md), dan dijaga oleh `server/test/kunci-carios.test.js` serta `server/test-peramban/masuk.mjs`. Keduanya berjalan di GitHub Actions (**Uji SantriQuest**) pada setiap push dan pull request. Bila tandanya merah, perbaiki pembaruannya dulu sebelum digabung atau dipasang di server.

## Isi
| File | Keterangan |
|---|---|
| `index.html` | Peta 3D satu file (Three.js r159 sudah di dalamnya). Dipakai server game di `/peta`, dan bisa dibuka langsung dari komputer tanpa internet untuk menyunting peta. Di alamat GitHub Pages file ini hanya mengantar ke server. |
| `SantriQuest - NURUL HAYAH 4.html` | Salinan yang sama dengan nama lengkap. |
| `SantriQuest - NURUL HAYAH 4 - Denah 2D.png` | Denah 2D tampak atas, 23 tempat bernomor. |
| `SantriQuest - NURUL HAYAH 4 - Tata Letak.json` | Data tata letak (gedung, jalan, pagar, pohon) yang dipakai versi 3D dan 2D. |
| `SantriQuest - NURUL HAYAH 4 - Catatan.md` | Catatan sumber, bagian yang pasti dan yang masih perkiraan, serta riwayat versi. |
| `server/` | Server game SantriQuest: masuk dengan Carios, peran, putra dan putri. Lihat `server/README.md`. |
| `asset-kit/` | 85 file `.glb`: peta lengkap, 23 gedung NURUL HAYAH 4, 29 jenis aset, 25 karakter bergerak, dan 7 benda. Lihat `asset-kit/README.md`. |
| `android/` | Proyek aplikasi Android (WebView) yang membuka server game, dengan Masuk dengan Carios. Lihat `android/README.md`. |
| `web/` | Lobi game (halaman masuk, panel Mudir) dan `avatar.js`, `main-bareng.js`, `misi.js`, `bangun.js`, `pondok.js` (benda pondok, daftar Kegiatan, motor dan izinnya, Tas, dan status), `kegiatan.js` (alat di tangan selama kegiatan), `suara.js` (obrolan suara, pesan suara, dan TOA), dan `mushaf.js` (Al-Qur'an digital, datanya di `mushaf/`) untuk peta, `kelola.js` untuk misi. |
| `aturan/` | Aturan dan konsep SantriQuest: tiga belas aturan dasar, interaksi, fitur RPG, dan tahap pengerjaannya. Ringkasannya di `CLAUDE.md`. |
| `sumber/` | `karakter.js` dan `tokoh.js` (karakter 3D di peta), `ruangan.js` (bagian dalam gedung yang bisa dimasuki; tambah gedung lewat `DENAH`), `aset.js` (masjid, tanaman, dan aset halaman), `kompleks.js` (gazebo, bentuk luar Al-Ghozaly, kamar mandi dan tempat wudhu), `ghozaly.js` (kedua lantai Al-Ghozaly, tangganya, dan perabot asrama), `pos.js` (Pos Security), `bentuk.js` (bentuk dan gambar permukaan bersama), `ekspor-karakter/` (membuat karakter `.glb`), `ekspor-glb/` (membuat gedung dan aset `.glb`), `build.py` (membuat JSON, PNG, dan HTML), `layout_src.py` (tata letak awal), `template.html` (aplikasi 3D). |

## Fitur peta 3D (versi 4)
- Jelajah dengan joystick, WASD, atau ketuk tanah. Shift untuk lari.
- POV 360 derajat: geser layar kanan atau seret mouse, tombol putar, Q dan E. **Pandangan Mata** di Menu untuk pandangan orang pertama.
- Peta Atas yang bisa diputar, Daftar Tempat, dan peta mini. Nama tempat tidak ditulis di layar saat bermain; labelnya hanya muncul di Mode Edit.
- **Gedung yang bisa dimasuki**: Gedung Multimedia, Masjid, Marhalah Al-Ghozaly (dua lantai), Pos Security, Gazebo, serta dua kamar mandi dan tempat wudhu. Marhalah hanya terbuka untuk pemain di dunia yang sama; ruang Mudir dan ruang Ustadz hanya untuk peran itu.
- **Pagi, siang, sore, dan malam**: cahaya peta mengikuti jam pondok (WIB). Pagi matahari dari timur, sore keemasan dari barat, malam biru gelap dengan lampu taman menyala. Bagian hari dan jamnya tampil di Menu. Mode Edit selalu memakai cahaya siang.
- **Benda yang bisa dipakai** (saat bermain di server): kursi, meja, komputer, air minum, alat mandi, sapu, sandal, kasur, dan lainnya lewat satu tombol Aksi. Satu benda hanya untuk satu pemain.
- **Motor yang bisa dikendarai**: santri dan OSPEN meminta izin guru lebih dulu; Asatidz dan Mudir menjawabnya dari dalam game.
- **Tombol layar yang ringkas**: Menu, status, peta mini, joystick, Lari, Obrol, dan satu tombol Aksi. Ukuran, tembus pandang, dan letak untuk tangan kiri diatur di Menu, bagian Pengaturan.
- **Mode Edit**: ubah, tambah (29 jenis aset, termasuk Ruang Kosong), salin, dan hapus aset; gambar jalan dan pagar; tanam pohon; batalkan dan ulangi.
- **Setiap pohon bisa disunting**: ketuk pohon dengan alat Pilih untuk menggeser, mengubah jenis dan ukuran, menyalin, atau menghapusnya. Barisan cemara dan mangga di lapangan kini pohon biasa yang juga bisa disunting.
- Menu **Berkas**: unduh file HTML peta hasil edit, denah 2D (PNG), simpan atau buka JSON.

## Game SantriQuest (server)
```bash
cd server
DEV_LOGIN=1 npm start     # coba tanpa Carios di http://localhost:8080
npm test
```
Butuh Node.js 24. Pemain masuk dengan akun Carios dan mendapat peran Mudir 'Aam, Asatidz, OSPEN, Pegawai, Santri, atau Tamu. Santri dan OSPEN hanya masuk dunia putra atau putri sesuai akunnya. Di `/peta` pemain bisa main bareng: melihat pemain lain, bergerak bersama, dan mengobrol per dunia putra atau putri, dengan moderasi oleh Mudir, Asatidz, dan OSPEN. Ada misi dan kuis per gedung, poin, lencana, dan peringkat; Asatidz dan Mudir membuat misinya sendiri di lobi; OSPEN mengusulkan misi yang diperiksa Asatidz atau Mudir dulu, dan pembuat misi tidak mendapat poin dari misinya sendiri. Peta resmi disimpan di server: Mudir 'Aam menerbitkan perubahan, sedangkan santri, OSPEN, dan Asatidz mengusulkan bangunan baru di Ruang Kosong untuk disetujui Mudir. Avatar memakai pakaian sesuai peran, dengan pilihan warna kulit. Pemain yang sedang tidak bermain tetap tampak sebagai karakter bertanda yang berjalan sendiri sesuai perannya (ke masjid menjelang waktu shalat, ke kelas saat jam pelajaran), supaya pondok di peta tidak sepi. Game bisa dipasang di HP dari Chrome (tombol Pasang di HP), dan peta yang sedang dimainkan tetap terbuka tanpa sinyal; proyek APK Android ada di folder `android/`. Aturan privasi (saringan obrolan, unduh dan hapus data, sembunyikan dari peringkat) dijelaskan di halaman `/privasi`. Cara menyambungkan ke Carios ada di `server/README.md`.

## Membangun ulang
```bash
npm pack three@0.159.0 && tar xzf three-0.159.0.tgz
python3 sumber/build.py keluaran package/build/three.min.js
cp keluaran/index.html "keluaran/SantriQuest - NURUL HAYAH 4.html" .
```
Butuh Python 3 dan Pillow. Denah PNG memakai huruf Inter bila terpasang (kalau tidak, DejaVu atau huruf bawaan Pillow).
`index.html` dan `SantriQuest - NURUL HAYAH 4.html` selalu sama persis; keduanya dibuat dari `sumber/template.html`, jadi perubahan peta 3D dikerjakan di template lalu dibangun ulang.

## Catatan
Nama gedung dari foto, bentuk dari foto, letak dari tiga video keliling pondok. Jarak, arah hadap, dan arah utara masih perkiraan.
