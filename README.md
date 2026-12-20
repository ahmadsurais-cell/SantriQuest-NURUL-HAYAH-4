# Semesta NURUL HAYAH 4

Peta 3D dan denah 2D Pondok Pesantren NURUL HAYAH 4 (Jl. Prabu Siliwangi No. 07, Cigedang, Luragung, Kuningan, Jawa Barat) untuk game edukasi **SantriQuest**.

![Denah NURUL HAYAH 4](Denah_NURUL_HAYAH_4.png)

## Isi
| File | Keterangan |
|---|---|
| `index.html` | Peta 3D satu file (Three.js r159 sudah di dalamnya). Buka langsung di peramban, tidak perlu internet. |
| `Peta_3D_NURUL_HAYAH_4_SantriQuest.html` | Salinan yang sama dengan nama lengkap. |
| `Denah_NURUL_HAYAH_4.png` | Denah 2D tampak atas, 23 tempat bernomor. |
| `layout_NURUL_HAYAH_4.json` | Data tata letak (gedung, jalan, pagar, pohon) yang dipakai versi 3D dan 2D. |
| `CATATAN_PETA.md` | Catatan sumber, bagian yang pasti dan yang masih perkiraan, serta riwayat versi. |
| `sumber/` | `build.py` (membuat JSON, PNG, dan HTML), `layout_src.py` (tata letak awal), `template.html` (aplikasi 3D). |

## Fitur peta 3D (versi 4)
- Jelajah dengan joystick, WASD, atau ketuk tanah. Shift untuk lari.
- POV 360 derajat: geser layar kanan atau seret mouse, tombol putar, Q dan E. Tombol **POV Mata** untuk pandangan orang pertama.
- Peta Atas yang bisa diputar, Daftar Tempat, dan peta mini.
- **Mode Edit**: ubah, tambah (29 jenis aset, termasuk Ruang Kosong), salin, dan hapus aset; gambar jalan dan pagar; tanam pohon; batalkan dan ulangi.
- Menu **Berkas**: unduh file HTML peta hasil edit, denah 2D (PNG), simpan atau buka JSON.

## Membangun ulang
```bash
npm pack three@0.159.0 && tar xzf three-0.159.0.tgz
python3 sumber/build.py keluaran package/build/three.min.js
```
Butuh Python 3 dan Pillow.

## Catatan
Nama gedung dari foto, bentuk dari foto, letak dari tiga video keliling pondok. Jarak, arah hadap, dan arah utara masih perkiraan.
