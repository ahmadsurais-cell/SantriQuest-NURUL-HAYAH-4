# SantriQuest untuk Android

Aplikasi Android yang membuka peta 3D SantriQuest - NURUL HAYAH 4 (dibawa di dalam APK, `index.html` disalin saat build) dengan tombol **Masuk dengan Carios**, tanpa pustaka tambahan.

- Masuk memakai OpenID Connect Carios dengan PKCE (aplikasi "SantriQuest" di cariosin.com/developers/apps, jenis terpasang, tanpa client secret). Client ID dan alamat kembali `com.nurulhayah4.santriquest:/callback` ada di `app/build.gradle.kts`.
- Halaman izin Carios dibuka di peramban HP atau aplikasi Carios, bukan di dalam aplikasi.
- Data yang diminta: nama, ID pengguna, foto profil. Tambahkan `school` (peran dan putra/putri) ke `CARIOS_SCOPE` setelah admin Carios mengizinkannya.
- Selama aplikasi Carios masih berstatus Uji coba, hanya akun pendaftarnya yang bisa masuk.
- Layar penuh otomatis saat HP diputar mendatar.
- Menu **Berkas** di Mode Edit berfungsi di aplikasi: unduhan (HTML, PNG, JSON) disimpan lewat pemilih file sistem, dan **Buka File** membuka pemilih file sistem. Tidak ada izin penyimpanan yang diminta.
- Ikon: logo Kunci Q (latar hijau `#0E7A4F`, Q putih, lubang kunci emas `#F5B301`), adaptive icon dengan ikon bertema.

## APK uji otomatis di GitHub

Setiap kali folder `android/` berubah, GitHub Actions membuat APK uji (debug) sendiri.

1. Buka repo di GitHub, lalu tab **Actions**.
2. Pilih **APK uji**, lalu run terbaru yang bertanda centang hijau.
3. Di bagian **Artifacts**, unduh **SantriQuest - NURUL HAYAH 4 - APK uji** (file .zip berisi APK). Disimpan 30 hari.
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
