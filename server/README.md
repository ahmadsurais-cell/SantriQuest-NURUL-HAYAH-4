# Server game SantriQuest

Server untuk SantriQuest - NURUL HAYAH 4: pemain masuk dengan akun Carios, mendapat peran, dan dipisah putra dan putri.
Hanya memakai modul bawaan Node.js 24 (tanpa `npm install`). Data tersimpan di SQLite (`server/data/santriquest.db`).

## Memasang di server (satu pintu)

Server game adalah satu-satunya pintu masuk: setiap kali game dibuka, pemain masuk dengan Carios dulu, lalu berada di peta bersama pemain lain. Cara masuk ini paten; lihat `CLAUDE.md` di folder utama repo.
Alamat lama di GitHub Pages hanya mengantar pengunjung ke sini, dan aplikasi Android membuka server ini langsung. Keduanya tidak punya cara masuk sendiri.

Di mesin server (Linux dengan systemd, Node.js 24):

```
git clone https://github.com/ahmadsurais-cell/SantriQuest-NURUL-HAYAH-4.git
cd SantriQuest-NURUL-HAYAH-4
MUDIR=username_carios_mudir bash server/pasang.sh          # alamat bawaan https://semesta.nurulhayah.com
```

Skrip itu membuat `server/.env`, memeriksa bahwa server bisa menyala, memasang layanan `santriquest` yang menyala sendiri saat mesin dinyalakan, lalu menuliskan yang masih perlu dilakukan di luar mesin:

1. Arahkan alamatnya ke mesin itu (Cloudflare Tunnel ke `http://localhost:8080`, atau perantara lain yang juga meneruskan WebSocket di `/ws`).
2. Di Carios (halaman pengembang, aplikasi SantriQuest): tambahkan alamat kembali `https://ALAMAT/masuk`, dan izinkan data sekolah (scope `school`).
3. Periksa dari luar: `curl https://ALAMAT/api/config` harus berisi `"satuPintu":true`.

Memperbarui: `git pull && sudo systemctl restart santriquest`. Setelah pembaruan yang mengubah `pasang.sh`, jalankan `bash server/pasang.sh` sekali lagi; pengaturan di `.env` tidak ditimpa.

## Cadangan, pemulihan, dan penjagaan

Semua data permainan (pemain, nilai misi, peta resmi, usulan, pola main) ada di satu berkas: `server/data/santriquest.db`.

**Cadangan harian.** `pasang.sh` memasang pewaktu `santriquest-cadangan` yang berjalan tiap hari pukul 02.30 WIB, apa pun zona waktu mesinnya (atau begitu mesin menyala bila saat itu mati). Salinannya dibuat selagi server berjalan, diperiksa keutuhannya, lalu dimampatkan ke `server/cadangan/santriquest-TANGGAL-JAM.db.gz`. Yang disimpan 14 cadangan terakhir.

```
cd server
npm run cadangan                 # membuat cadangan sekarang
npm run cadangan -- --daftar     # melihat cadangan yang ada
```

Cadangan bawaan berada di disk yang sama dengan datanya, jadi tidak menolong bila disk itu rusak. Salin folder `server/cadangan` ke tempat lain secara berkala, atau arahkan ke disk lain dengan `BACKUP_DIR` di `.env`.

**Pemulihan.** Server dimatikan, cadangan diperiksa lalu dipasang, dan server dinyalakan lagi. Basis data yang sedang dipakai tidak dihapus, tetapi disimpan di sebelahnya dengan nama `santriquest.db.sebelum-pulih-WAKTU`.

```
bash server/pulihkan.sh server/cadangan/santriquest-20261224-023000.db.gz
```

**Penjaga di mesin.** Layanan `santriquest` dinyalakan ulang sendiri bila programnya berhenti. Pewaktu `santriquest-penjaga` memeriksa tiap 5 menit apakah server benar-benar menjawab, dan menyalakannya ulang bila ia berjalan tetapi dua kali tidak menjawab. Server yang sengaja dimatikan (`sudo systemctl stop santriquest`) dibiarkan mati.

**Pemantau dari luar.** Workflow GitHub `Pantau server` (`.github/workflows/pantau-server.yml`) memeriksa alamat server empat kali sejam. Bila tiga kali berturut-turut tidak menjawab, sebuah Issue berlabel `server-mati` dibuka dan pemilik repo disebut, sehingga GitHub mengirim pemberitahuan; Issue itu ditutup sendiri begitu server menjawab lagi. Pemantau ini juga tahu bila mesinnya mati atau internet pondok putus, hal yang tidak bisa diketahui penjaga di mesin. GitHub menghentikan jadwalnya bila repo tidak berubah selama 60 hari; nyalakan lagi di tab Actions.

## Menjalankan sendiri

```
cd server
cp .env.example .env      # isi nilainya
npm start                 # memuat .env bila ada
```

Coba di komputer sendiri tanpa Carios:

```
cd server
DEV_LOGIN=1 npm start
```

Buka http://localhost:8080, pilih nama, peran, dan putra atau putri di bagian "Login coba".
Login coba tidak pernah aktif jika `NODE_ENV=production`.

Uji otomatis: `npm test` (server, tanpa paket tambahan). Uji peta 3D asli di peramban tiruan: `npm install`, lalu `npm run test:klien`. Uji cara masuk di Chrome sungguhan: `npm run test:peramban`. Uji suara dengan mikrofon tiruan: `npm run test:suara`. Uji isi masjid, ibadah, dan perabot: `npm run test:masjid`, `npm run test:ibadah`, dan `npm run test:perabot`. Uji kunci saja: `npm run test:kunci`.

Pengaturan yang salah ketik (`PORT`, `SESSION_DAYS`, `DATA_RETENTION_DAYS`, `PUBLIC_URL`, `CARIOS_URL`) ditolak saat server dinyalakan, dengan pesan yang menyebut nama pengaturannya.
Permintaan yang rusak (alamat tak sah, isi POST yang bukan objek JSON) dijawab 400 dan tidak pernah menghentikan server.

## Menyambungkan ke Carios

Server memakai OpenID Connect Carios (kode otorisasi + PKCE), dengan aplikasi "SantriQuest" yang sama dengan website dan APK (`CARIOS_CLIENT_ID`, bawaan sudah terisi). Tidak ada client secret. Yang perlu diatur di Carios, pada aplikasi itu:

- **Alamat kembali** `PUBLIC_URL/masuk` (misalnya `https://semesta.nurulhayah.com/masuk`). Tanpa ini Carios menolak permintaan masuk dari server.
- **Data sekolah** (scope `school`). Tanpa ini Carios tidak mengirim peran dan putra/putri, sehingga semua yang masuk menjadi Tamu tanpa dunia sampai Mudir menetapkannya di panel.

Cara memeriksa tanpa masuk (ganti `ALAMAT`): buka `https://cariosin.com/api/oauth/request?response_type=code&client_id=7xkjs6yu88xsxyffvbcjteo7&redirect_uri=https%3A%2F%2FALAMAT%2Fmasuk&scope=openid%20school&state=x&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256` dengan header `x-carios: 1`. Jawaban `not_found` berarti alamat kembali belum terdaftar; daftar `scopes` yang tidak memuat `school` berarti data sekolah belum diizinkan.

## Alur masuk

1. Pemain membuka alamat server. Alamat utama selalu menampilkan layar "Masuk dengan Carios", juga bila sesi lama masih berlaku. `/peta` dan `/lobi` yang dibuka langsung di jendela baru diantar ke layar itu.
2. Tombol itu menuju `CARIOS_URL/oauth/authorize` dengan `state` acak dan tantangan PKCE (kata kuncinya disimpan di cookie HttpOnly selama 10 menit).
3. Pemain menyetujui di Carios. Carios mengembalikannya ke `/masuk?code=…&state=…&iss=…`.
4. Server mencocokkan `state` dan `iss`, menukar `code` beserta kata kunci PKCE di `/oauth/token`, lalu menanyakan data orangnya di `/oauth/userinfo`: pengenal, nama, username, dan (bila diizinkan) peran serta putra/putri. Kata sandi tidak pernah keluar dari Carios.
5. Server membuat sesi 12 jam (cookie HttpOnly, `SESSION_DAYS` bawaan 0.5) dan mengantar pemain ke `/peta`. Memuat ulang halaman atau sambungan yang putus selama bermain tidak mengeluarkan pemain. Akun yang belum punya dunia diantar ke `/lobi`, yang menjelaskan sebabnya.

Aplikasi Android meminta izin Carios dengan alamat kembalinya sendiri (`com.nurulhayah4.santriquest:/callback`), lalu menukar kodenya lewat `POST /api/masuk/kode {code, verifier, redirect}` dan menerima sesinya. Kode hanya berlaku untuk aplikasi SantriQuest dan kata kunci PKCE yang memintanya.

## Peran

| Peran SantriQuest | Asal | Boleh |
|---|---|---|
| Mudir 'Aam | `MUDIR_USERNAMES` atau ditetapkan Mudir di panel | semua, termasuk atur peran dan setujui bangunan, masuk putra dan putri |
| Asatidz | guru di Carios | buat misi dan kuis, lihat nilai, pengumuman, moderasi, usul bangunan, masuk putra dan putri |
| OSPEN | ospen di Carios | misi, usul misi (diperiksa Asatidz atau Mudir), pengumuman, moderasi obrolan, usul bangunan |
| Pegawai | pegawai di Carios | bermain dan obrolan, masuk putra dan putri |
| Santri | santri di Carios | bermain, obrolan, misi, usul bangunan |
| Tamu | akun Carios tanpa peran | hanya jelajah |

Santri dan OSPEN hanya masuk dunia sisinya sendiri (putra atau putri). Akun tanpa sisi menunggu Mudir menetapkannya.
Mudir di `MUDIR_USERNAMES` tidak bisa diubah dari panel, dan Mudir tidak bisa mengubah peran dirinya sendiri.
Setiap perubahan dari panel dicatat di tabel `role_log`.

## Main bareng

Peta di `/peta` memuat `web/main-bareng.js`, yang menyambung ke `/ws` (WebSocket) memakai sesi yang sama.

- Ada dua dunia: **Dunia Putra** (L) dan **Dunia Putri** (P). Pemain hanya melihat dan mengobrol dengan yang satu dunia.
- Mudir, Asatidz, dan Pegawai bisa pindah dunia dengan tombol "Pindah ke…". Santri dan OSPEN tetap di dunianya.
- Pemain lain tampil dengan nama berwarna sesuai peran, berjalan halus, dan pesannya muncul sebagai gelembung di atas kepala.
- Obrolan: maksimal 200 huruf, satu pesan tiap 0,8 detik dan 5 pesan tiap 10 detik. 40 pesan terakhir tiap dunia hanya disimpan di memori server (hilang saat server dimulai ulang).
- Tamu bisa berjalan-jalan tapi tidak bisa mengobrol.
- Moderator (Mudir, Asatidz, OSPEN) bisa **hapus** pesan dan **bisukan 10 menit**, hanya untuk peran di bawahnya. Pesan sendiri selalu boleh dihapus. Tombolnya hanya tampil pada pesan yang memang boleh ditindak.
- Satu akun hanya satu sambungan per dunia: membuka di tempat lain menutup yang lama.
- Perubahan akun langsung berlaku bagi yang sedang main: peran atau sisi yang diubah Mudir menutup sambungan (kode 4002) dan klien masuk lagi sendiri dengan peran, izin, dan dunia yang baru. Hapus data, batas penyimpanan, dan keluar menutup sambungan yang bersangkutan (kode 4003). Kode 4000 berarti akun dibuka di tempat lain.
- Pesan dibatasi per bingkai (2 kB), bukan per kiriman, jadi pesan gerak yang menumpuk saat sinyal tersendat tetap diterima. Tiap sambungan boleh menumpuk 300 pesan dan terisi lagi 30 pesan per detik; lebih dari itu sambungan diputus.
- Klien menyambung ulang sendiri dengan jeda yang makin panjang (paling lama 15 detik), juga bila server sempat menjawab galat (misalnya 502 dari proxy saat server dimulai ulang).
- File peta yang dibuka langsung tanpa server tetap bisa dipakai sendirian.

### Benda pondok, motor, dan izin

- Klien mengirim `{ t: 'aksi', a, b }`; server memeriksa jarak, peran, dan pemegangnya, lalu menghitung status, XP, dan Koin (`src/pondok.js`, daftar benda di `src/pondok-benda.js`, penyimpanan di `src/pondok-simpan.js`).
- Kegiatan kecil (`GUNA`) dikelompokkan di `KELOMPOK` untuk Menu > Kegiatan. Status pemain membawa `guna` (berapa kali hadiahnya sudah diambil hari ini) dan `xpKecil`; pesan `laku` membawa `k` dan `pose`, supaya pemain lain melihat gerakan dan alatnya (`web/kegiatan.js`).
- Satu benda hanya punya satu pemegang. Pemain yang terputus melepas bendanya.
- Motor: santri dan OSPEN mengirim permintaan izin beserta keperluannya. Asatidz dan Mudir di dunia yang sama menerima, menolak, atau mencabutnya. Catatannya di tabel `izin`, disimpan 90 hari, dan ikut dalam unduhan data pemain.
- `HARI_SEKOLAH` menentukan hari tanpa hadiah kerja pondok pada jam sekolah (bawaan Senin sampai Sabtu; isi `-` saat libur).

### Obrolan suara jarak dekat

- Mati sampai Mudir menyalakannya di Menu > Obrolan Suara (tersimpan di tabel `setelan`). Asatidz dan Mudir bisa mematikannya.
- Klien mengirim potongan biner 60 ms (IMA ADPCM 16 kHz, sekitar 8 kB per detik, hanya selama berbicara). Server (`src/suara.js`) meneruskannya ke pemain dalam 12 meter, di dunia dan lantai yang sama, dengan nomor pemain di depannya; paling banyak lima pembicara terdekat. Tidak ada yang disimpan.
- Yang dibisukan tidak terdengar. Laporan suara hanya menyebut nama pembicaranya. Tamu tidak bisa berbicara atau mendengar.
- TOA masjid: selama mikrofonnya dipegang (benda `toa`, `src/masjid.js`), suara pemakainya dikirim ke seluruh dunianya (guru dan pengurus) atau ke masjid dan halamannya (peran lain). Pesan `toa` memberi tahu klien siapa pemakainya.
- Pesan suara di Obrol: `POST /api/suara` (paling besar 121 kB, 15 detik) dan `GET /api/suara?no=…`. Isinya hanya di ingatan server: 20 terakhir tiap dunia, paling lama satu jam, dan hilang saat dimulai ulang, saat dihapus moderator, atau saat suara dimatikan.
- Mikrofon perlu halaman https (atau localhost). Di aplikasi Android perlu versi 1.6 ke atas.

### Isi masjid, kursi dan meja, dan Al-Qur'an digital

- `src/masjid.js` memuat benda masjid, Batas Suci di depan pintunya, letak 32 sajadah dan delapan mushaf, dan urutan gerakan salat. Pesan `sikap` membawa pose yang ditahan (bersila, mengaji, salat) untuk semua pemain.
- `src/perabot.js` memuat ukuran dan letak semua kursi dan meja, beserta yang menghalanginya. Berkas itu dibuat `node alat/perabot.mjs` dari `sumber/`. Letak baru disimpan di tabel `letak_benda` sampai pukul 03.00.
- Teks Al-Qur'an ada di `web/mushaf/`. Bawaannya tidak ditampilkan; Mudir menyalakannya di Menu > Al-Qur'an Digital (tabel `setelan`, kunci `mushaf`).

### Karakter saat tidak bermain

Supaya pondok tidak sepi, pemain yang bermain di peta dalam 7 hari terakhir tetap tampak di dunianya sendiri dan **bergerak meniru pola main pemiliknya** (`server/src/bots.js`):

- **Pola main** dicatat selama pemain bermain, sebagai jumlah detik per hari (tabel `habits`): lama di tiap dunia, lama berjalan, dan lama di tiap tempat. Bukan jejak posisi. Yang lebih lama dari `BOT_DAYS` dihapus.
- Karakter **hanya mendatangi tempat yang pernah didatangi pemiliknya**; makin lama pemiliknya di suatu tempat, makin sering tempat itu dipilih, dan di antara tempat itu yang cocok dengan peran dan waktu didahulukan.
- Karakter **hanya seaktif pemiliknya**: 10 menit berjalan dalam rentang itu dianggap aktif penuh; di bawahnya, lama diam di tiap tempat memanjang sebanding (paling lama 30 menit). Tanpa tempat yang dikenal, karakter diam di sekitar titik masuk.
- **Akun tanpa sisi** putra atau putri (misalnya guru, karena Carios tidak mengirim sisinya) tampil di dunia yang paling lama dimainkannya, dan tidak pernah diarahkan ke asrama putra atau putri. Yang belum pernah bermain di peta tidak ditampilkan.
- **Jadwal pondok tetap berlaku untuk semua, apa pun polanya.** Menjelang waktu shalat (10 menit sebelum sampai 20 menit sesudah) hampir semua menuju masjid, dan saat malam (21.30 sampai 04.00) semua beristirahat: santri dan OSPEN di asrama sisinya sendiri, Asatidz dan Mudir di ruang tamu, Pegawai di pos. Waktu shalat dihitung dari posisi matahari di `PONDOK_LAT`/`PONDOK_LON` (bawaan Luragung); ini hanya untuk gerak karakter, bukan jadwal shalat.
- Kecocokan dengan peran dan waktu: santri condong ke kelas saat jam pelajaran dan ke lapangan, gazebo, serta kedai saat sore; Asatidz ke kelas dan ruang tamu; OSPEN berkeliling; Mudir ke ruang tamu dan masjid; Pegawai ke kedai, pos, dan gudang. Ini hanya mendahulukan di antara tempat yang memang pernah didatangi pemiliknya.
- Ditandai di layar dengan nama redup dan lingkaran kecil (◦), tidak dihitung dalam jumlah orang, tidak mengobrol, tidak mengerjakan misi, dan posisinya tidak berlaku untuk misi kunjungan.
- Hanya dijalankan selama ada pemain sungguhan di dunia itu. Begitu pemiliknya masuk, karakternya diganti dirinya sendiri; saat ia keluar, karakternya meneruskan dari tempat terakhir setelah 15 detik.
- Paling banyak `BOT_MAX_PER_WORLD` (bawaan 20) per dunia; `0` mematikannya. Pemain bisa mematikan karakternya sendiri di lobi (Privasi dan dataku); itu juga menghapus pola mainnya dan menghentikan pencatatannya. Akun yang dihapus langsung hilang beserta polanya.

Pesan di `/ws` berupa JSON. Dari pemain: `gerak {x,z,d,m}`, `obrol {teks}`, `bisukan {id,menit}`, `hapus {id,at}`, `lapor {id,at}`.
Kartu pemain di `halo.pemain` dan `masuk` membawa `bot: true` untuk karakter yang berjalan sendiri.
Dari server: `halo` (termasuk `tingkat`, yaitu tingkat tiap peran), `masuk`, `ubah` (pemain yang sama masuk lagi dengan kartu baru), `keluar`, `posisi` (dikirim 10 kali sedetik), `obrol`, `hapus`, `laporan`, `info`, `tolak`.
Posisi dibatasi sama dengan batas gerak di peta: x dari -170 sampai 170, z dari -150 sampai 150.

## Misi, kuis, dan peringkat

- Misi terikat pada tempat bernomor di **peta resmi terbaru**. Gedung yang dipindah, ditambah, atau dihapus Mudir langsung berlaku untuk misi. Misi yang tempatnya sudah tidak ada di peta tidak ditawarkan ke pemain; di **Kelola misi dan kuis** misi itu tetap tampil ("Tempat sudah tidak ada di peta") supaya bisa dipindah ke tempat lain atau dihapus. Tombol **Misi di sini** muncul saat pemain berada di dekat tempat itu.
- Dua jenis: **kuis** pilihan ganda (1 sampai 20 soal, 2 sampai 5 pilihan) dan **kunjungi tempat** (server memeriksa posisi pemain dari main bareng, maksimal 4 meter dari tempatnya).
- Jawaban dinilai di server; kunci jawaban tidak pernah dikirim sebelum pemain menjawab. Setelah menjawab, kunci hanya dibuka untuk soal yang **dijawab benar**; soal yang salah cukup ditandai (`marks`), supaya kuis yang diulang dikerjakan sendiri, bukan disalin dari kunci percobaan sebelumnya. Kuis boleh diulang setelah 3 detik, poin terbaik yang dihitung.
- Kuis dihitung **selesai** bila nilai terbaiknya minimal separuh soal benar (`PASS_RATIO` di `server/src/missions.js`); kunjungan selesai begitu tercatat. Poin tetap dihitung dari nilai terbaik berapa pun.
- Lencana: Langkah Pertama, Santri Rajin, Bintang Kuis, Penjelajah Pondok, 100 Poin, 500 Poin.
- Peringkat per dunia (putra atau putri), hanya santri dan OSPEN.
- Asatidz dan Mudir membuat, mengubah, dan menghapus misi di lobi (bagian **Kelola misi dan kuis**), serta melihat hasil tiap santri.
- **OSPEN mengusulkan misi** di lobi (bagian **Usulkan misi dan kuis**). Usulan baru tampil ke pemain setelah **disetujui Asatidz atau Mudir**, yang melihat soal beserta kuncinya, boleh merapikannya dulu, atau menolaknya dengan alasan. Batasnya: hanya untuk dunia OSPEN itu sendiri (putra atau putri), paling banyak 10 poin per misi, dan paling banyak 10 usulan yang menunggu. Usulan yang ditolak bisa diperbaiki dan otomatis masuk antrean lagi; usulan yang sudah disetujui hanya bisa diubah atau dihapus Asatidz atau Mudir. OSPEN tidak melihat nilai santri.
- **Pembuat misi tidak mendapat poin dari misinya sendiri** (berlaku untuk semua peran): ia hanya bisa melihat soalnya.
- Saat pertama dijalankan, server mengisi contoh misi: Adab di Masjid, Fardhu Wudhu, Dasar Informatika, Pancasila, dan kunjungan ke 6 tempat. Contoh ini bisa diubah atau dihapus.

## Avatar sesuai peran

Di peta, tokoh 3D setiap pemain mengikuti perannya. Bentuk, tekstur, rangka, dan gerakannya dibuat oleh `sumber/karakter.js` dan `sumber/tokoh.js` (tertanam di `index.html`); daftar busananya ada di `web/avatar.js`:

| Peran | Putra | Putri |
|---|---|---|
| Mudir 'Aam | jubah hijau tua, sorban putih, kacamata, selendang bergaris | gamis marun; atau bercadar |
| Asatidz | gamis krem, kopiah putih, selendang hijau | gamis hijau, kerudung lebar krem; atau bercadar |
| OSPEN | kemeja putih, dasi, rompi biru, peci | seragam dengan rompi biru; atau bercadar |
| Santri | seragam; kemeja putih dan sarung; koko dan sarung; gamis; ransel | seragam; tunik hijau; gamis hitam; gamis hitam bercadar; ransel |
| Pegawai | kemeja krem, celana gelap | tunik krem; atau bercadar |
| Tamu | kemeja abu-abu | gamis abu-abu; atau bercadar |

Pemain memilih satu dari tiga warna kulit, dan busana bila perannya punya lebih dari satu, di lobi (`POST /api/saya/avatar {"kulit": 0|1|2, "busana": 0..11}`; `busana` boleh tidak dikirim). Yang disimpan adalah nomor urut di daftar, jadi busana baru ditambahkan di akhir daftar. Perubahan terlihat saat masuk peta berikutnya.

## Peta resmi dan mode bangun

- Server menyimpan **peta resmi**. Saat pertama dijalankan, isinya `SantriQuest - NURUL HAYAH 4 - Tata Letak.json` (versi 1). Semua pemain di `/peta` melihat peta resmi ini, dan peta berganti di layar semua orang begitu ada versi baru.
- **Mudir 'Aam** mengedit dengan Mode Edit seperti biasa, lalu menekan **Terbitkan**. Setiap terbitan menjadi versi baru dengan catatan; versi lama bisa dikembalikan dari **Riwayat versi**.
- Bila Mudir lain menerbitkan saat seorang Mudir masih mengedit, perubahannya tidak tertimpa diam-diam: jendela Terbitkan memperingatkan bahwa peta resmi sudah berganti, dan menimpa versi itu perlu ditekan dua kali. Server menolak terbitan yang dasarnya bukan versi terbaru (`409 versi`).
- **Santri, OSPEN, dan Asatidz** hanya bisa mengusulkan **bangunan baru yang seluruhnya berada di dalam Ruang Kosong**. Caranya: Mode Edit, + Aset, letakkan di Ruang Kosong, lalu **Kirim usulan**. Memindah atau menghapus bangunan yang sudah ada, jalan, pagar, dan pohon tidak ikut diusulkan.
- Jenis yang bisa diusulkan: gedung, rumah, mushola, pos, gudang, gazebo, tandon, papan, taman, area, parkir, kolam, proyek, tiang bendera, lampu, bangku, koperasi, ruang makan, asrama berteras, kamar mandi dan wudhu, serta aset kecil di halaman.
- Usulan membawa tampilan bangunannya (warna, model atap, teras, tulisan papan, di dalam `style`). Ukuran dibatasi seperti di panel Mode Edit: lebar dan panjang sampai 60 m, tinggi sampai 60 m, 1 sampai 8 lantai; nilai di luar itu ditolak. Nomor label dinomori ulang saat disetujui supaya tidak ada nomor kembar.
- Perubahan di perangkat sendiri (draf) tidak hilang saat halaman dimuat ulang atau saat peta resmi berganti. Draf dilepas setelah usulan terkirim atau peta diterbitkan, atau dibuang sendiri dengan tombol **Peta resmi**.
- Draf terikat pada akun yang membuatnya. Bila akun lain masuk di perangkat yang sama, draf itu disisihkan dan dipasang lagi saat pemiliknya masuk kembali; sesi yang habis tidak menghapusnya, dan draf yang dibuat sebelum masuk ikut ke akun yang masuk sesudahnya.
- Mode Edit baru terbuka setelah peta resmi termuat (tanpa sambungan ke server, peta hanya bisa dijelajahi). Setiap tersambung lagi, klien mencocokkan peta dengan server, jadi peta yang terbit selama sambungan putus tetap sampai.
- Usulan yang sama tidak tercatat dua kali bila tombol kirim tertekan lagi.
- Mudir mendapat pemberitahuan, membuka **Usulan**, bisa **Lihat di peta** dulu, lalu **Setujui** atau **Tolak** (dengan alasan). Pengusul diberi tahu hasilnya. Satu orang paling banyak 5 usulan yang menunggu. Melihat usulan di peta tidak menghapus perubahan Mudir sendiri yang belum diterbitkan.
- Saat disetujui, usulan diperiksa lagi terhadap peta resmi terbaru. Bila Ruang Kosongnya sudah tidak ada, usulan tidak bisa diterapkan.
- Ruang Kosong dibuat oleh Mudir. Peta awal belum punya Ruang Kosong, jadi Mudir perlu menambahkannya dan menerbitkan peta dulu sebelum santri bisa mengusulkan.
- Tombol **Peta resmi** di Mode Edit membuang perubahan di perangkat sendiri dan memuat peta resmi.

## Dipasang di HP

- Lobi dan peta punya manifest aplikasi (`/manifest.webmanifest`) dan ikon Kunci Q. Di Chrome Android muncul tombol **Pasang di HP**.
- Service worker (`/sw.js`) menyimpan lobi, peta, dan skrip di perangkat, jadi peta yang sedang dimainkan tetap terbuka saat sinyal hilang. Membuka game tanpa sinyal menampilkan layar masuk, bukan peta. Data pemain (`/api`), masuk (`/masuk`), dan main bareng (`/ws`) tidak pernah disimpan di perangkat.
- Aplikasi yang dipasang dari Chrome: di HP yang memasang aplikasi Carios, Android membuka alamat kembali Carios di tab Chrome biasa. `web/kembali.js` menghentikan tab itu di halaman "Berhasil masuk" (`web/kembali.html`) dan melanjutkan jendela aplikasinya ke peta. Masuk dari peramban biasa tetap di website.
- Proyek APK Android ada di folder `android/` di akar repo.

## Privasi

Kebijakan lengkap ada di halaman `/privasi` (file `web/privasi.html`). Ringkasnya:

- Dari Carios hanya diterima id samaran, nama, username, peran, dan putra atau putri. Kata sandi tidak pernah sampai ke SantriQuest.
- Obrolan dan posisi di peta tidak disimpan ke disk. Riwayat 40 pesan terakhir hanya ada di memori server.
- Saringan obrolan (`server/src/privacy.js`): kata kasar disamarkan; email, tautan, dan nomor telepon disembunyikan (Mudir dan Asatidz boleh tautan). Nomor telepon mencakup HP dan telepon rumah dengan atau tanpa pemisah (08…, 021…, 62…, +kode negara, 8xx… tanpa nol), angka yang dieja satu per satu, dan deretan 11 angka atau lebih (misalnya NIK). Tanggal, jam, jumlah uang, daftar angka pendek, dan nomor induk tidak ikut tersembunyi, dan kata yang kebetulan mirip akhiran situs ("selesai.mereka") tidak dianggap tautan.
- Kata "anjing" dan "babi" dibiarkan hanya bila pesannya memuat kata pelajaran (najis, haram, hewan, dan sejenisnya) **dan** tidak ada kata sapaan di dalamnya ("kamu", "lu", "dasar", "si"). Saat ragu, saringan memilih menyamarkan. Ini aturan sederhana yang bisa diakali (misalnya dengan menyebut nama orang), jadi bukan pengganti moderator dan tombol lapor. Pemain bisa **lapor** pesan; laporan dikirim ke moderator di dunia yang sama, atau disimpan di memori sampai ada moderator yang masuk.
- Di lobi, bagian **Privasi dan dataku**: unduh data sendiri (`GET /api/saya/data`), sembunyikan nama dari peringkat atau karakter saat tidak bermain (`POST /api/saya/privasi {"sembunyikanPeringkat": true}` atau `{"sembunyikanKarakter": true}`), dan hapus data (`POST /api/saya/hapus {"konfirmasi":"HAPUS"}`).
- `DATA_RETENTION_DAYS` di `.env` menghapus otomatis data pemain yang lama tidak masuk (0 = tidak pernah).

## Alamat

| Alamat | Isi |
|---|---|
| `GET /` | pintu masuk: yang sudah masuk diantar ke `/peta`, yang belum melihat halaman masuk |
| `GET /lobi` | lobi: profil, privasi, kelola misi, panel Mudir |
| `GET /peta` | peta 3D SantriQuest - NURUL HAYAH 4, dengan main bareng (hanya untuk yang sudah masuk) |
| `GET /ws?dunia=L` | saluran main bareng (WebSocket) |
| `GET /masuk/carios`, `GET /masuk` | alur masuk Carios |
| `POST /api/masuk/kode` | aplikasi Android menukar kode Carios menjadi sesi |
| `GET /api/config` | keterangan umum server; bisa dibaca dari alamat lain, berisi `satuPintu: true` |
| `GET /api/saya` | data pemain yang sedang masuk |
| `POST /api/keluar` | keluar |
| `GET /api/misi?gedung=…`, `POST /api/misi/:id/jawab`, `POST /api/misi/:id/kunjungi` | misi untuk pemain |
| `GET /api/prestasi`, `GET /api/peringkat?dunia=L` | poin, lencana, peringkat |
| `GET/POST /api/kelola/misi`, `POST /api/kelola/misi/:id`, `…/hapus`, `GET …/hasil` | kelola misi (Asatidz, Mudir); OSPEN hanya usulannya sendiri, tanpa hasil |
| `POST /api/kelola/misi/:id/setujui`, `…/tolak {"alasan": "…"}` | memutuskan usulan misi dari OSPEN (Asatidz, Mudir) |
| `GET /api/peta`, `POST /api/peta/terbitkan`, `GET /api/peta/riwayat`, `POST /api/peta/kembalikan` | peta resmi (terbitkan dan riwayat: Mudir) |
| `POST /api/peta/usul`, `GET /api/peta/usulanku`, `GET /api/peta/usulan`, `POST /api/peta/usulan/:id/setujui\|tolak` | usulan bangunan |
| `GET /api/admin/pemain`, `POST /api/admin/pemain/:id` | panel Mudir (`{ "role": "ospen" \| null, "side": "L" \| "P" \| null }`) |

Permintaan POST wajib membawa header `x-santriquest: 1` dan JSON.
