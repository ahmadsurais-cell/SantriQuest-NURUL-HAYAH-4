/* Mengantar pemain kembali ke aplikasi SantriQuest yang dipasang dari Chrome setelah masuk lewat Carios.
   Di HP Android yang memasang aplikasi Carios, izin masuk dijawab aplikasi Carios, lalu alamat kembalinya (https) dibuka Android
   di tab Chrome biasa, bukan di jendela SantriQuest. Sesinya sudah sah karena cookie dan simpanan dipakai bersama, jadi yang
   dibereskan di sini hanya jendelanya: tab itu berhenti di halaman "Berhasil masuk", dan jendela aplikasi melanjutkan ke peta.
   PATEN (CLAUDE.md): masuk tetap hanya lewat Carios dan peta tetap memeriksa sesi di server. Tanda di sini bukan bukti masuk.
   Berkas ini harus berjalan sebelum skrip lain yang membaca atau menghapus tanda #masuk. */
(function () {
  var TUNGGU = 'sq_tunggu', KEMBALI = 'sq_kembali', TUJUAN = ['/peta', '/lobi'];
  try {
    var aplikasi = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; });
    var gagal = /[?&]gagal=/.test(location.search), simpan = localStorage;
    /** Tanda berisi waktu, dan untuk KEMBALI juga tujuannya: "1798248669000 /peta". */
    var baru = function (kunci, menit) {
      var isi = (simpan.getItem(kunci) || '').split(' '), umur = Date.now() - Number(isi[0]);
      return isi[0] && umur >= 0 && umur < menit * 60000 ? isi : null;
    };
    var lanjut = function () {
      if (!aplikasi || location.pathname !== '/' || document.visibilityState !== 'visible') return;
      var isi = baru(KEMBALI, 2);
      if (!isi) return;
      simpan.removeItem(KEMBALI);
      if (TUJUAN.indexOf(isi[1]) >= 0) location.replace(isi[1] + '#masuk');
    };

    if (location.hash === '#masuk') {
      var pulang = !aplikasi && baru(TUNGGU, 10) && TUJUAN.indexOf(location.pathname) >= 0;
      simpan.removeItem(TUNGGU); simpan.removeItem(KEMBALI);
      if (pulang) { simpan.setItem(KEMBALI, Date.now() + ' ' + location.pathname); location.replace('/web/kembali.html'); }
      return;
    }
    // Jendela aplikasi mencatat bahwa ia sedang menunggu. Di peramban biasa pemain memang memilih website, jadi catatan lama dibuang;
    // kecuali tab itu datang dari percobaan aplikasi yang gagal atau dibatalkan, supaya percobaan berikutnya tetap pulang ke aplikasi.
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('a[href="/masuk/carios"]')) return;
      if (aplikasi) { simpan.removeItem(KEMBALI); simpan.setItem(TUNGGU, String(Date.now())); }
      else if (!gagal) simpan.removeItem(TUNGGU);
    }, true);
    addEventListener('storage', lanjut); addEventListener('pageshow', lanjut); addEventListener('focus', lanjut);
    document.addEventListener('visibilitychange', lanjut);
    lanjut();
  } catch (e) {}
})();
