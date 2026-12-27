# Asal teks Al-Qur'an

- **Teks Arab, nama surah, dan terjemah:** Qur'an Kemenag (Kementerian Agama Republik Indonesia), melalui paket npm `quran-pack` 1.0.0. Terjemahnya edisi penyempurnaan 2019; nomor catatan kaki dihilangkan karena catatannya tidak ikut ditampilkan.
- **Nomor halaman dan juz:** paket npm `quran-kemenag` 1.0.12.
- **Huruf:** Scheherazade New dari SIL Global, lisensi SIL Open Font License 1.1 (`huruf.woff2`).
- **Rujukan resmi:** <https://quran.kemenag.go.id/>. Bila ada perbedaan, yang benar adalah situs resmi itu.

Berkas `daftar.json` dan `hal-*.json` disusun oleh `server/alat/mushaf.mjs`. Jangan mengubah teksnya dengan tangan.

Yang sudah diperiksa mesin: 114 surah, 6.236 ayat, 604 halaman, dan 30 juz lengkap dan urut; kerangka hurufnya cocok dengan teks Utsmani, kecuali dua perbedaan cara menulis yang memang dikenal (Yunus 96 dan Al-Waqi'ah 16).

**Belum dilakukan:** pemeriksaan mata oleh Asatidz, dan pengurusan tanda tashih di Lajnah Pentashihan Mushaf Al-Qur'an (LPMQ). Karena itu teksnya mati sampai Mudir menyalakannya.
