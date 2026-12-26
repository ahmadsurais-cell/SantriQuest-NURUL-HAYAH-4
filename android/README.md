# SantriQuest untuk Android

Aplikasi Android SantriQuest - NURUL HAYAH 4, tanpa pustaka tambahan.

- **Satu pintu:** aplikasi membuka server game (`SERVER_URL` di `app/build.gradle.kts`, bawaan `https://semesta.nurulhayah.com`), dan setiap kali dibuka dimulai dari layar **Masuk dengan Carios**. Setelah masuk, pemain berada di peta bersama pemain lain. Cara masuk ini paten; lihat `CLAUDE.md` di folder utama repo.
- **Tanpa sambungan**, halaman yang pernah dibuka tetap tampil dari simpanan service worker server. Bila belum ada simpanan, aplikasi menampilkan halaman "Coba lagi". Aplikasi tidak lagi membawa peta sendiri di dalam APK.
- Masuk memakai OpenID Connect Carios dengan PKCE (aplikasi "SantriQuest" di cariosin.com/developers/apps, jenis terpasang, tanpa client secret). Halaman izin Carios dijawab aplikasi Carios bila terpasang; bila tidak, dibuka sebagai lembar peramban (Custom Tabs) di atas aplikasi, bukan di WebView. Kode yang kembali ke `com.nurulhayah4.santriquest:/callback` ditukar oleh server game.
- Data yang diminta sama dengan server: nama, username, dan data sekolah (`school`: peran dan putra/putri).
- **Mikrofon** (versi 1.6) hanya untuk obrolan suara jarak dekat. Izinnya diminta saat pemain menyalakan mikrofonnya, hanya untuk halaman server game, dan suara tidak direkam. Versi sebelumnya bisa mendengar, tetapi belum bisa berbicara.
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
