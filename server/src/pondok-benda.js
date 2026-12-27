/* Benda kecil yang bisa dipakai: apa yang bisa dilakukan, berapa lama, dan pengaruhnya pada status.
   Letaknya mengikuti perabot di sumber/ruangan.js, sumber/ghozaly.js, dan sumber/pos.js (koordinat denah gedung), serta aset
   yang ditaruh di peta: bangku, tanaman, atau motor yang ditambah Mudir langsung bisa dipakai tanpa mengubah kode. */

/** `efek` dan `biaya` mengubah status sedikit demi sedikit selama kegiatan berlangsung. XP diberikan dua kali sehari untuk tiap jenis.
    `pose` = gerakan tokohnya (sumber/karakter.js, bawaan 'kerja'); alat di tangannya digambar web/kegiatan.js. */
export const GUNA = {
  cuci: { aksi: 'Cuci tangan', kata: 'Mencuci tangan', lama: 3500, efek: { rapi: 5 }, xp: 1, selesai: 'Tangan sudah bersih.' },
  sikatgigi: { aksi: 'Sikat gigi', kata: 'Menyikat gigi', lama: 5000, pose: 'gigi', efek: { rapi: 10 }, xp: 1, selesai: 'Gigi bersih dan napas segar.' },
  cermin: { aksi: 'Rapikan pakaian', kata: 'Merapikan pakaian', lama: 3000, pose: 'kerah', efek: { rapi: 5 }, selesai: 'Pakaianmu sudah rapi.' },
  keran: { aksi: 'Basuh muka dan tangan', kata: 'Membasuh muka dan tangan', lama: 4000, pose: 'basuh', efek: { rapi: 6 }, xp: 1, selesai: 'Segar. Kerannya sudah kamu tutup lagi.' },
  gayung: { aksi: 'Siram kaki dengan gayung', kata: 'Menyiram kaki', lama: 3500, pose: 'siram', efek: { rapi: 5 }, selesai: 'Kaki bersih. Gayung kembali di tepi bak.' },
  sikat: { aksi: 'Sikat lantai', kata: 'Menyikat lantai', lama: 9000, pose: 'mengepel', efek: { tenaga: -8, rapi: -6 }, xp: 5, koin: 3, kali: 1, selesai: 'Lantainya kesat lagi, tidak licin.' },
  pel: { aksi: 'Pel lantai', kata: 'Mengepel lantai', lama: 8000, pose: 'mengepel', efek: { tenaga: -6, rapi: -4 }, xp: 4, koin: 2, kali: 1, selesai: 'Lantai sudah dipel.' },
  lap: { aksi: 'Lap meja', kata: 'Mengelap meja', lama: 5000, efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Meja sudah bersih.' },
  lapkomputer: { aksi: 'Lap layar', kata: 'Mengelap layar dan papan tik', lama: 5000, efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Layar dan papan tiknya bersih.' },
  server: { aksi: 'Periksa lampu server', kata: 'Memeriksa lampu server', lama: 4000, pose: 'periksa', xp: 2, selesai: 'Semua lampu hijau. PC Server bekerja dengan baik.' },
  cetak: { aksi: 'Periksa kertas pencetak', kata: 'Memeriksa kertas', lama: 4000, pose: 'periksa', xp: 1, selesai: 'Kertasnya masih cukup.' },
  piala: { aksi: 'Lihat piala', kata: 'Melihat piala', lama: 3000, pose: 'periksa', selesai: 'Semoga tahun ini pialanya bertambah.' },
  gudang: { aksi: 'Rapikan kardus', kata: 'Merapikan kardus', lama: 7000, pose: 'bawa', efek: { tenaga: -5, rapi: -3 }, xp: 3, koin: 2, kali: 1, selesai: 'Kardus tersusun rapi.' },
  bukutamu: { aksi: 'Periksa buku tamu', kata: 'Memeriksa buku tamu', lama: 4000, pose: 'tulis', xp: 1, selesai: 'Buku tamu hari ini sudah diperiksa.' },
  kitab: { aksi: 'Baca kitab', kata: 'Membaca kitab', lama: 12000, pose: 'membaca', xp: 3, selesai: 'Kitab dikembalikan ke lemarinya.' },
  papan: { aksi: 'Hapus papan tulis', kata: 'Menghapus papan tulis', lama: 5000, pose: 'tinggi', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Papan tulis siap dipakai lagi.' },
  istirahat: { aksi: 'Istirahat sebentar', kata: 'Beristirahat', lama: 15000, pose: 'lesehan', efek: { tenaga: 15 }, selesai: 'Badan lebih segar.' },
  kasur: { aksi: 'Rapikan kasur', kata: 'Merapikan kasur', lama: 6000, pose: 'bawa', efek: { tenaga: -2 }, xp: 4, koin: 2, kali: 1, selesai: 'Kasur dan selimut sudah rapi.' },
  lemari: { aksi: 'Rapikan lemari', kata: 'Merapikan lemari', lama: 6000, pose: 'bawa', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Isi lemari tersusun lagi.' },
  lipat: { aksi: 'Lipat pakaian', kata: 'Melipat pakaian', lama: 7000, pose: 'bawa', efek: { tenaga: -2 }, xp: 3, koin: 1, selesai: 'Pakaian sudah dilipat.' },
  ember: { aksi: 'Isi ember', kata: 'Mengisi ember', lama: 4000, pose: 'jongkok', efek: { tenaga: -2 }, xp: 1, selesai: 'Ember penuh. Kerannya sudah ditutup.' },
  sandal: { aksi: 'Rapikan sandal', kata: 'Merapikan sandal', lama: 5000, pose: 'jongkok', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Sandal berjajar rapi, siap dipakai.' },
  jemur: { aksi: 'Rapikan jemuran', kata: 'Merapikan jemuran', lama: 6000, pose: 'tinggi', efek: { tenaga: -3 }, xp: 2, koin: 1, selesai: 'Jemuran sudah rapi.' },
  siram: { aksi: 'Siram tanaman', kata: 'Menyiram tanaman', lama: 5000, pose: 'siram', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Tanamannya segar lagi.' },
  pungut: { aksi: 'Pungut sampah di sekitar', kata: 'Memungut sampah', lama: 6000, pose: 'jongkok', efek: { tenaga: -3, rapi: -2 }, xp: 2, koin: 1, selesai: 'Sampah sudah masuk ke tempatnya.' },
  toren: { aksi: 'Periksa isi air', kata: 'Memeriksa isi air', lama: 4000, pose: 'periksa', xp: 1, selesai: 'Airnya cukup untuk hari ini.' },
  papannama: { aksi: 'Lap papan', kata: 'Mengelap papan', lama: 6000, pose: 'tinggi', efek: { tenaga: -3 }, xp: 2, koin: 1, selesai: 'Tulisannya terbaca jelas lagi.' },
  piring: { aksi: 'Cuci piring', kata: 'Mencuci piring', lama: 7000, efek: { tenaga: -3 }, xp: 3, koin: 1, selesai: 'Piring bersih dan tersusun di rak.' },
  lapsatir: { aksi: 'Lap satir', kata: 'Mengelap satir', lama: 6000, pose: 'tinggi', efek: { tenaga: -3 }, xp: 2, koin: 1, selesai: 'Satirnya bersih dari debu.' },
  sapusajadah: { aksi: 'Bersihkan sajadah', kata: 'Membersihkan sajadah', lama: 7000, pose: 'jongkok', efek: { tenaga: -3 }, xp: 3, koin: 1, selesai: 'Sajadahnya bersih, siap dipakai salat.' },
  lapkaca: { aksi: 'Lap kaca', kata: 'Mengelap kaca', lama: 6000, pose: 'tinggi', efek: { tenaga: -3 }, xp: 2, koin: 1, selesai: 'Kacanya bening lagi.' },
  rapikitab: { aksi: 'Rapikan kitab', kata: 'Merapikan kitab', lama: 6000, pose: 'bawa', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Kitab-kitab tersusun lagi.' },
  kultum: { aksi: 'Latihan kultum', kata: 'Berlatih kultum', lama: 12000, pose: 'periksa', xp: 4, kali: 1, selesai: 'Latihan kultum selesai. Semoga makin lancar.' },
  hadroh: { aksi: 'Latihan marawis dan hadroh', kata: 'Berlatih hadroh', lama: 12000, pose: 'rebana', xp: 4, kali: 1, selesai: 'Latihan hadroh selesai. Alatnya kembali ke tempatnya.' },
  rapihadroh: { aksi: 'Rapikan alat hadroh', kata: 'Merapikan alat hadroh', lama: 6000, pose: 'jongkok', efek: { tenaga: -2 }, xp: 2, koin: 1, selesai: 'Marawis, hajir, dan rebana tersusun rapi.' },
  salam: { aksi: 'Beri salam', kata: "Assalamu'alaikum", lama: 2500, pose: 'melambai', selesai: "Wa'alaikumussalam warahmatullah." }
};

/** Kelompok di daftar Kegiatan (Menu). Setiap kegiatan baru di GUNA perlu masuk ke salah satunya. */
export const KELOMPOK = {
  diri: ['cuci', 'sikatgigi', 'cermin', 'keran', 'gayung', 'istirahat'],
  kerja: ['sikat', 'pel', 'lap', 'lapkomputer', 'gudang', 'papan', 'kasur', 'lemari', 'lipat', 'ember', 'sandal', 'jemur', 'siram', 'pungut', 'papannama', 'piring', 'lapsatir', 'sapusajadah', 'lapkaca', 'rapikitab', 'rapihadroh'],
  belajar: ['kitab', 'kultum', 'hadroh', 'server', 'cetak', 'piala', 'bukutamu', 'toren', 'salam']
};

const g = (guna, nama, x, z, o) => ({ jenis: 'guna', guna: [].concat(guna), nama, x, z, a: 0, ...o }), duduk = (nama, x, z, a, o) => ({ jenis: 'duduk', nama, x, z, a, ...o });
const air = (x, z, o) => ({ jenis: 'air', nama: 'Air minum RO', x, z, a: 0, ...o });
const M = Math.PI, BILIK = [1.5875, -0.4375, -2.4625, -4.4875];
const kamarMandiAsrama = lt => [
  ...BILIK.map((z, i) => ({ jenis: 'mandi', nama: `Kamar mandi ${i + 1}`, guna: ['gayung'], x: -13.35, z, a: 0, lt })),
  g(['cuci', 'sikatgigi', 'cermin'], 'Wastafel', -11.75, -5.2, { lt, r: 0.5 }), ...[-3.6, -1.5, 0.6].map(z => g('keran', 'Keran wudhu', -9.8, z, { lt, r: 0.3 }))
];
const kamarMandiMasjid = (s, wudhu) => [
  g('sikat', 'Sikat lantai', s * (wudhu ? -2.1 : -2.4), 4.3, { r: 0.2 }), ...(wudhu ? [-3.4, -1.1, 1.2] : [-2.6, -0.8]).map(z => g('keran', 'Keran wudhu', s * 3.4, z, { r: 0.4 })),
  ...(wudhu ? [g('keran', 'Keran wudhu', s * 0.72, -4.1, { r: 0.8 }), g('ember', 'Tong air', s * -3.2, 4)] : [g('ember', 'Ember', s * 0.15, -4.1, { r: 0.4 }), g('ember', 'Tong air', s * 3.3, 1.3)])
];
const kasur = (x, z, lt = 0) => g(['istirahat', 'kasur'], 'Kasur', x, z, { r: 0.7, lt }), lemari = (x, z, lt = 0) => g('lemari', 'Lemari', x, z, { r: 0.3, lt }), gantungan = (x, z, lt = 0) => g('lipat', 'Gantungan pakaian', x, z, { r: 0.4, lt });

/** Perabot di dalam gedung. `khusus` = ruangan pribadi, hanya untuk Mudir atau Ustadz. */
export const PERABOT = {
  multimedia: [
    g(['cuci', 'sikatgigi', 'cermin'], 'Wastafel', 8.15, 3.72, { r: 0.6 }), g('server', 'PC Server', 11.3, 0.72, { r: 0.4 }), g(['lap', 'lapkomputer'], 'Meja guru', 9.3, 0.2, { r: 0.6 }),
    ...[-4.9, -3.15, -1.4].map(z => g('lapkomputer', 'Komputer lab', 4, z, { r: 0.5 })), ...[-4.9, -3.15, -1.4].map(z => g('lapkomputer', 'Komputer lab', 8.3, z, { r: 0.7 })),
    g('lap', 'Meja kantor', -11.3, 2.7, { r: 0.6 }), g('cetak', 'Pencetak', -11.45, 3.75, { r: 0.3 }), g('piala', 'Rak piala', -9.3, 6.1, { r: 0.4 }), duduk('Kursi kantor', -10.5, 3.05, -M / 2), duduk('Kursi tamu', -7.85, 5.7, M),
    g('lap', 'Meja alat', -0.3, -6, { r: 0.8 }), duduk('Kursi alat', -0.9, -5.25, M), duduk('Kursi alat', 0.3, -5.2, M + 0.35), g('gudang', 'Kardus', 10.7, 4.6, { r: 0.6 })
  ],
  pos: [duduk('Kursi jaga', -0.5, 0.95, M), g(['bukutamu', 'lap'], 'Meja jaga', -0.55, 1.72, { r: 0.5 }), air(1.95, 1.75, { r: 0.2 }), g('pel', 'Sapu dan pel', -2.1, 1.85, { r: 0.2 }), g('lemari', 'Lemari kecil', -0.9, -1.95, { r: 0.3 })],
  // satir, sajadah, Al-Qur'an, kipas, dan lainnya yang punya cara pakai sendiri ada di masjid.js
  masjid: [g(['kitab', 'rapikitab'], 'Lemari kitab', -1.42, -9.5, { r: 0.4 }), g('kultum', 'Podium', 1.4, -9.3, { r: 0.4 }), g(['hadroh', 'rapihadroh'], 'Alat marawis dan hadroh', -1.47, -10.5, { r: 0.6 }), g('rapikitab', 'Rak buku', -9.45, 9, { r: 0.3 }),
    ...[[-6.4, 10.9], [4.1, 10.9], [6.4, 10.9]].map(([x, z]) => g('lapkaca', 'Jendela kaca', x, z, { r: 0.5 })), ...[-5.2, 5.3].flatMap(z => [-9.7, 9.7].map(x => g('lapkaca', 'Jendela kaca', x, z, { r: 0.4 })))],
  wudhu: kamarMandiMasjid(1, 1), km_masjid: kamarMandiMasjid(-1, 0),
  ghozaly: [
    ...kamarMandiAsrama(0), g('lap', 'Meja saji', 1.75, -0.6, { r: 0.9 }), g('lap', 'Meja saji', -0.52, -3.1, { r: 0.8 }),
    ...[[8.6, -4.6], [12.05, -4.6], [14.1, -4.4], [11, 0.65], [9.75, -2.45], [12.6, -2.1]].map(([x, z]) => kasur(x, z)), ...[[10.35, -5.1], [14.6, -0.95], [14.6, 1.2], [7.8, -2.9], [7.8, -0.3]].map(([x, z]) => lemari(x, z)), g('kitab', 'Rak buku', 14.7, -0.15, { r: 0.2 }), gantungan(7.75, -1.55),
    // apartemen Mudir
    g('piring', 'Dapur', 2.5, -8.2, { r: 0.8, khusus: 'mudir' }), air(1.06, -5.8, { khusus: 'mudir' }), duduk('Kursi makan', 1.5, -6.5, M / 2, { khusus: 'mudir' }), duduk('Kursi makan', 3.4, -6.5, -M / 2, { khusus: 'mudir' }), duduk('Kursi kerja', 2.35, -2.1, 0, { khusus: 'mudir' }), duduk('Sofa', 4.12, -2.55, M / 2, { khusus: 'mudir' }), g('kitab', 'Lemari kitab', 6.35, -5.1, { r: 0.3, khusus: 'mudir' }), g(['istirahat', 'kasur'], 'Tempat tidur', 1.55, -4.2, { r: 1, khusus: 'mudir' }), g(['cuci', 'sikatgigi', 'cermin'], 'Wastafel', 5.85, -8.2, { r: 0.3, khusus: 'mudir' }),
    // lantai atas
    ...kamarMandiAsrama(1), ...[[9.15, -4.6], [11.3, -4.6], [10.4, -1.5], [11.6, -1.45], [13.1, -2.4], [-8.6, -4.4], [-7.1, -4.6], [-3.4, -4.6], [-7, -1.9], [-5.9, -1.85], [-4.8, -1.75]].map(([x, z]) => kasur(x, z, 1)),
    ...[[7.8, 0.3], [7.8, -1.1], [12.9, -5.1], [14.6, 1.95], [14.6, -0.3], [-5.45, -5.1], [-2.6, -3.0], [-9, -2.3], [-9, 0.1]].map(([x, z]) => lemari(x, z, 1)), ...[[14.6, 0.8], [11.6, 1.2], [-9, -1.05]].map(([x, z]) => gantungan(x, z, 1)), g('kitab', 'Rak buku', 14.7, -1.1, { r: 0.2, lt: 1 }), ...[[-4.5, 2.95], [9.35, 2.95]].map(([x, z]) => g('sandal', 'Rak sepatu', x, z, { r: 0.3, lt: 1 })),
    // ruang Ustadz
    g('kitab', 'Lemari kitab', -1.8, 0.3, { r: 0.3, lt: 1, khusus: 'ustadz' }), duduk('Kursi kerja', 2.55, -1.3, M / 2, { lt: 1, khusus: 'ustadz' }), duduk('Sofa', 3.22, 1.5, -M / 2, { lt: 1, khusus: 'ustadz' }), air(3.4, 0.1, { lt: 1, khusus: 'ustadz' }), g(['istirahat', 'kasur'], 'Tempat tidur', -1, -4.3, { r: 1, lt: 1, khusus: 'ustadz' })
  ].map(b => ({ lt: 0, ...b }))
};

/** Aset di peta menurut jenisnya. Duduk menghadap ke depan aset. */
export const ASET = {
  kursi: { jenis: 'duduk', nama: 'Kursi' }, bangku: { jenis: 'duduk', nama: 'Bangku' }, mejaair: { jenis: 'air', nama: 'Air minum RO' }, motor: { jenis: 'motor', nama: 'Motor' }, gerobak: { jenis: 'jajan', nama: 'Gerobak jajanan' },
  tanaman: { jenis: 'guna', nama: 'Tanaman', guna: ['siram'] }, bak: { jenis: 'guna', nama: 'Bak tanaman', guna: ['siram'] }, tongsampah: { jenis: 'guna', nama: 'Tempat sampah', guna: ['pungut'] }, sandal: { jenis: 'guna', nama: 'Sandal', guna: ['sandal'] }, raksepatu: { jenis: 'guna', nama: 'Rak sepatu', guna: ['sandal'] },
  jemuran: { jenis: 'guna', nama: 'Jemuran', guna: ['jemur'] }, toren: { jenis: 'guna', nama: 'Toren air', guna: ['toren'] }, tandon: { jenis: 'guna', nama: 'Tandon air', guna: ['toren'] }, papan: { jenis: 'guna', nama: 'Papan nama', guna: ['papannama'] }, papantegak: { jenis: 'guna', nama: 'Papan', guna: ['papannama'] }, gerbang: { jenis: 'guna', nama: 'Gerbang', guna: ['salam'] }
};

/** Keperluan yang bisa dipilih santri saat meminta izin memakai motor. */
export const KEPERLUAN = ['Membeli keperluan pondok', 'Mengantar barang', 'Mengantar yang sakit', 'Latihan berkendara'];
