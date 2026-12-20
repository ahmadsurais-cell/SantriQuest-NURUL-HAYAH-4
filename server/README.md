# Server game SantriQuest

Server untuk Semesta NURUL HAYAH 4: pemain masuk dengan akun Carios, mendapat peran, dan dipisah putra dan putri.
Hanya memakai modul bawaan Node.js 24 (tanpa `npm install`). Data tersimpan di SQLite (`server/data/santriquest.db`).

## Menjalankan

```
cd server
cp .env.example .env      # isi nilainya, lalu muat ke lingkungan (atau atur di panel hosting)
npm start
```

Coba di komputer sendiri tanpa Carios:

```
cd server
DEV_LOGIN=1 npm start
```

Buka http://localhost:8080, pilih nama, peran, dan putra atau putri di bagian "Login coba".
Login coba tidak pernah aktif jika `NODE_ENV=production`.

Uji otomatis: `npm test`.

## Menyambungkan ke Carios

Setelah fitur "Masuk dengan Carios" (PR #1 di CariosIn) digabung, isi `.env` server Carios:

```
LOGIN_APPS=santriquest|SantriQuest|https://ALAMAT-GAME/masuk
LOGIN_APP_SANTRIQUEST_SECRET=rahasia-acak-minimal-32-karakter
```

Lalu isi `.env` server game ini dengan rahasia yang sama:

```
PUBLIC_URL=https://ALAMAT-GAME
CARIOS_URL=https://cariosin.com
CARIOS_APP_ID=santriquest
CARIOS_APP_SECRET=rahasia-acak-minimal-32-karakter
MUDIR_USERNAMES=username-carios-mudir
```

Rahasia acak bisa dibuat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.

## Alur masuk

1. Pemain menekan "Masuk dengan Carios". Server mengirimnya ke `CARIOS_URL/connect` dengan `state` acak (disimpan di cookie 10 menit).
2. Pemain menyetujui di Carios. Carios mengembalikannya ke `/masuk?code=…&state=…`.
3. Server mencocokkan `state`, lalu menukar `code` langsung ke Carios (`/api/connect/redeem`) dengan rahasia aplikasi.
4. Carios memberi id samaran, nama, username, peran, dan putra/putri. Kata sandi tidak pernah keluar dari Carios.
5. Server membuat sesi 30 hari (cookie HttpOnly).

## Peran

| Peran SantriQuest | Asal | Boleh |
|---|---|---|
| Mudir 'Aam | `MUDIR_USERNAMES` atau ditetapkan Mudir di panel | semua, termasuk atur peran dan setujui bangunan, masuk putra dan putri |
| Asatidz | guru di Carios | buat misi dan kuis, lihat nilai, pengumuman, moderasi, masuk putra dan putri |
| OSPEN | ospen di Carios | misi, pengumuman, moderasi obrolan, usul bangunan |
| Pegawai | pegawai di Carios | bermain dan obrolan, masuk putra dan putri |
| Santri | santri di Carios | bermain, obrolan, misi, usul bangunan |
| Tamu | akun Carios tanpa peran | hanya jelajah |

Santri dan OSPEN hanya masuk dunia sisinya sendiri (putra atau putri). Akun tanpa sisi menunggu Mudir menetapkannya.
Mudir di `MUDIR_USERNAMES` tidak bisa diubah dari panel, dan Mudir tidak bisa mengubah peran dirinya sendiri.
Setiap perubahan dari panel dicatat di tabel `role_log`.

## Alamat

| Alamat | Isi |
|---|---|
| `GET /` | lobi: masuk, peran, panel Mudir |
| `GET /peta` | peta 3D Semesta NURUL HAYAH 4 |
| `GET /masuk/carios`, `GET /masuk` | alur masuk Carios |
| `GET /api/saya` | data pemain yang sedang masuk |
| `POST /api/keluar` | keluar |
| `GET /api/admin/pemain`, `POST /api/admin/pemain/:id` | panel Mudir (`{ "role": "ospen" \| null, "side": "L" \| "P" \| null }`) |

Permintaan POST wajib membawa header `x-santriquest: 1` dan JSON.
