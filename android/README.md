# SantriQuest untuk Android

Aplikasi Android sederhana yang membuka server game Semesta NURUL HAYAH 4 di dalam aplikasi (WebView), tanpa pustaka tambahan.

- Saat pertama dibuka, aplikasi menanyakan alamat server game (harus `https://`). Alamat bisa diganti lewat tombol **Ganti server** di lobi.
- Bila alamat server sudah pasti, isi `SERVER_URL` di `app/build.gradle.kts` supaya pemain tidak perlu mengetik alamat.
- Hanya server game dan `cariosin.com` yang dibuka di dalam aplikasi; tautan lain dibuka di peramban HP.
- Layar penuh otomatis saat HP diputar mendatar.
- Ikon: logo Kunci Q (hijau `#0E7A4F`, emas `#F5B301`).

## APK uji otomatis di GitHub

Setiap kali folder `android/` berubah, GitHub Actions membuat APK uji (debug) sendiri.

1. Buka repo di GitHub, lalu tab **Actions**.
2. Pilih **APK uji**, lalu run terbaru yang bertanda centang hijau.
3. Di bagian **Artifacts**, unduh **Semesta NURUL HAYAH 4 - APK uji** (file .zip berisi APK). Disimpan 30 hari.
4. Untuk membuat ulang tanpa mengubah kode: **Actions > APK uji > Run workflow**.

APK uji memakai kunci debug sementara. Hapus dulu dari HP sebelum memasang APK resmi (release).

## Membangun APK resmi

1. Buka folder `android/` di Android Studio (versi Ladybug atau lebih baru). Android Studio akan mengunduh Gradle dan Android SDK.
2. Pilih **Build > Generate Signed App Bundle or APK > APK**.
3. Buat kunci tanda tangan baru (keystore) atau pakai kunci yang sudah ada. **Simpan file kunci dan kata sandinya baik-baik.** Pembaruan aplikasi berikutnya wajib memakai kunci yang sama.
4. Pilih **release**. APK ada di `app/release/app-release.apk`.

Setiap pembaruan: naikkan `versionCode` (1, 2, 3, …) dan `versionName` di `app/build.gradle.kts`.

Nama paket aplikasi: `com.nurulhayah4.santriquest`. Nama ini tidak bisa diganti setelah aplikasi dibagikan.

## Tanpa APK

Server game juga bisa dipasang langsung dari Chrome di HP: buka alamat server, lalu tekan **Pasang di HP** di lobi (atau menu Chrome > Tambahkan ke layar utama).
