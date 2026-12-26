/* Tahap 1 (Pondasi) dari aturan game: status, XP, Koin, Tas, kunci benda, dan alas kaki.
   Aturannya ada di "aturan/Aturan dan Konsep SantriQuest.md". Semua hitungan dilakukan di sini, di server: HP pemain hanya mengirim
   tindakannya ("menyapu titik ke-2"), tidak pernah jumlah hadiahnya. Satu benda hanya punya satu pemegang.
   Berkas ini tidak memakai modul Node, supaya aturan yang sama bisa dijalankan di file contoh tanpa server. */

import { ASET, GUNA, KELOMPOK, KEPERLUAN, PERABOT } from './pondok-benda.js';

const WIB = 7 * 3600e3, HARI = 86400e3;
export const hariKe = (ms, mulai = 0) => Math.floor((ms + WIB - mulai * 3600e3) / HARI);
const jamKe = ms => ((ms + WIB) % HARI) / 3600e3;

export const ATURAN = {
  xpHari: 100, koinHari: 60,      // paling banyak dalam sehari
  xpKecil: 20, kaliKecil: 2,      // XP dari benda kecil: paling banyak sehari, dan berapa kali sehari untuk satu jenis
  tasMuat: 12, awalHari: 80, rendah: 20,
  jarak: 1.5, toleransi: 1.7,     // tombol muncul pada 1,5 m; server memberi kelonggaran karena posisi tiba sedikit terlambat
  diam: 30_000,                   // benda di tangan kembali sendiri bila pemegangnya diam selama ini
  jauh: 45,                       // meter dari tempat asalnya sebelum alat kembali sendiri
  garis: 0.5, rapat: 0.7,         // garis bantu saat menaruh, dan jarak antarbenda
  usap: 500, makan: 9000, mandi: 8000, jajan: 5, izin: [15, 30, 60],   // izin motor dalam menit
  parkir: 300_000,                // motor yang ditinggal diam selama ini terparkir sendiri
  resetJam: 3                     // letak benda kembali ke susunan resmi pukul 03.00 WIB
};
/** XP terkumpul untuk tiap Tingkat. */
export const TINGKAT = [[0, 'Santri Baru'], [150, 'Santri Betah'], [400, 'Santri Tertib'], [800, 'Santri Terampil'], [1350, 'Santri Amanah'],
  [2050, 'Santri Mandiri'], [2900, 'Santri Penggerak'], [3900, 'Santri Teladan'], [5000, 'Santri Pembimbing'], [6200, 'Santri Khidmah']];
export const tingkatDari = xp => { let i = 0; while (i + 1 < TINGKAT.length && xp >= TINGKAT[i + 1][0]) i++; return { no: i + 1, gelar: TINGKAT[i][1], dari: TINGKAT[i][0], naik: TINGKAT[i + 1]?.[0] ?? null }; };
/** Hadiah dan biaya kegiatan yang sudah ada di Tahap 1. XP menyapu berkurang untuk ruangan kedua dan ketiga di hari yang sama. */
export const KEGIATAN = { sapu: { nama: 'menyapu', xp: [10, 7, 5], koin: 5, tenaga: -10, rapi: -10, batas: 3 } };
export const BARANG = { botol: { nama: 'Botol air', pakai: 'Minum', kenyang: 5 }, gorengan: { nama: 'Gorengan', pakai: 'Makan', kenyang: 10 } };

/* Isi pondok yang bisa dipakai, dalam koordinat denah gedungnya (lihat sumber/ruangan.js): x ke kanan, z ke arah pintu depan, meter.
   `w` dan `d` = ukuran denah; gedung yang diperbesar atau dipindah Mudir ikut dihitung. */
const lab = []; let nomor = 0;
for (const z of [-4.9, -3.15, -1.4]) for (const x of [3.4, 4.65, 7.05, 8.3, 9.55]) lab.push({ id: `lab-${++nomor}`, jenis: 'duduk', nama: `Bangku komputer ${nomor}`, x, z: z - 0.58, a: 0 });
const bangkuMakan = [[-4.6, 1.1, -0.15], [-2.4, 0.9, 0.1], [-5.8, -0.5, 0.05], [-3.7, -0.7, 0.1], [-7.6, -3.7, 0.05], [-5.5, -3.9, 0], [-3.4, -3.1, 0.12], [-5.4, -2.2, 0.1]]
  .flatMap(([x, z, a], i) => [-0.32, 0.32].map((u, k) => ({ id: `makan-${i + 1}${k ? 'b' : 'a'}`, jenis: 'duduk', nama: 'Bangku ruang makan', x: x + Math.cos(a) * u, z: z - Math.sin(a) * u, a })));
const bilikMandi = s => [-3.65, -1.95, -0.25, 1.45].map((z, i) => ({ jenis: 'mandi', nama: `Kamar mandi ${i + 1}`, guna: ['gayung'], x: s * -2.35, z, a: 0 }));
export const PONDOK = {
  multimedia: {
    w: 24, d: 13, alas: 'lepas',
    benda: [
      ...lab, { id: 'guru-1', jenis: 'duduk', nama: 'Kursi guru', x: 9.1, z: 0.86, a: Math.PI },
      ...[7.95, 8.3, 8.65].map((x, i) => ({ id: `sapu-${i + 1}`, jenis: 'bawa', alat: 'sapu', nama: 'Sapu dan pengki', x, z: 4.17, a: 0 })),
      { id: 'tong-1', jenis: 'tong', nama: 'Tempat sampah', x: 9.35, z: 4.3, a: 0 },
      { id: 'galon-1', jenis: 'air', nama: 'Air minum RO', x: 1.4, z: -1.65, a: 0 },
      { id: 'mandi-mm', jenis: 'mandi', nama: 'Kamar mandi', guna: ['gayung', 'sikat'], x: 10.3, z: 2.9, a: 0 },
      ...[[-10.5, -5], [-9, -5], [-7.5, -5], [-6, -5]].map(([x, z], i) => ({ id: `kursi-${i + 1}`, jenis: 'pindah', rupa: 'kursi', nama: 'Kursi', area: 'serbaguna', x, z, a: 0 })),
      { id: 'papan-1', jenis: 'pindah', rupa: 'papan', nama: 'Papan tulis beroda', area: 'serbaguna', berat: 1, x: -8, z: -1.5, a: Math.PI },
      ...[[-11.5, 0.5], [-11, 0.5]].map(([x, z], i) => ({ id: `kerucut-${i + 1}`, jenis: 'pindah', rupa: 'kerucut', nama: 'Kerucut', area: 'serbaguna', x, z, a: 0 }))
    ],
    // tempat sah benda yang bisa dipindahkan, dan bagian yang harus tetap kosong (di depan pintu)
    area: { serbaguna: { nama: 'Ruang Serbaguna', kotak: [-11.5, -3.75, -6, 0.9], kosong: [[-7.3, -4.6, -0.3, 1.4]] } },
    ruang: {
      lab: { nama: 'Lab Komputer', kotak: [1.8, 12, -6.5, 1.4], debu: [[5.85, -5.6], [5.85, -3.9], [5.85, -2.2], [2.7, 0.4], [4.4, 0.5], [6.2, 0.2], [10.9, -4.4], [10.9, -2.4]] },
      serbaguna: { nama: 'Ruang Serbaguna', kotak: [-12, -3.2, -6.5, 1.4], debu: [[-10.8, -3.6], [-9.4, -3], [-7.4, -3.4], [-4.8, -3.6], [-10.4, -0.8], [-6, -1.6], [-4.4, 0], [-8.4, 0.4]] },
      aula: { nama: 'Aula Masuk', kotak: [-7, 7.4, 1.4, 6.5], debu: [[-5.4, 3], [-3.6, 4.8], [-1.6, 3], [0.6, 4.6], [2.4, 2.8], [4.6, 4.8], [5.6, 2.8], [-5, 4.6]] }
    }
  },
  masjid: { w: 20, d: 22.4, alas: 'lepas', masuk: 'Baca doa masuk masjid, lalu dahulukan kaki kanan.', keluar: 'Baca doa keluar masjid, lalu dahulukan kaki kiri.', benda: [] },
  ghozaly: { w: 30, d: 11, alas: 'lepas', benda: bangkuMakan },
  wudhu: { w: 7.6, d: 9, alas: 'sandal', benda: bilikMandi(1).map((b, i) => ({ ...b, id: `mandi-w${i + 1}` })) },
  km_masjid: { w: 7.6, d: 9, alas: 'sandal', benda: bilikMandi(-1).map((b, i) => ({ ...b, id: `mandi-m${i + 1}` })) },
  kedai: { benda: [{ id: 'makan-gratis', jenis: 'makan', nama: 'Nasi, lauk, dan air putih', depan: 1, a: Math.PI }] },
  pos: { w: 5, d: 4.5, benda: [] }
};
for (const [g, isi] of Object.entries(PERABOT)) PONDOK[g].benda.push(...isi.map((b, i) => ({ id: `${g}-${b.jenis}-${i + 1}`, ...b })));

const DEG = Math.PI / 180, bulat = v => Math.round(v * 100) / 100, jepit = (v, a, b) => Math.min(b, Math.max(a, v));
/** Titik denah ke titik peta, dan sebaliknya; sama dengan yang dipakai peta di sumber/ruangan.js. */
export function kePeta(b, P, x, z) { const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), lx = x * b.w / (P.w || b.w), lz = z * b.d / (P.d || b.d); return { x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c }; }
export function keDenah(b, P, x, z) { const r = (b.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), dx = x - b.x, dz = z - b.z; return { x: (dx * c + dz * s) * (P.w || b.w) / b.w, z: (-dx * s + dz * c) * (P.d || b.d) / b.d }; }
const dalam = ([x0, x1, z0, z1], x, z, l = 0) => x >= x0 - l && x <= x1 + l && z >= z0 - l && z <= z1 + l;

/** Boleh tidaknya sebuah benda ditaruh di titik denah itu: null bila boleh, atau alasannya. `lain` = benda lain di area yang sama. */
export function alasanTaruh(area, x, z, lain, pemain) {
  if (!dalam(area.kotak, x, z)) return `Hanya bisa ditaruh di ${area.nama}.`;
  if (area.kosong.some(k => dalam(k, x, z))) return 'Jalan ke pintu harus tetap kosong.';
  if (lain.some(b => Math.hypot(b.x - x, b.z - z) < ATURAN.rapat)) return 'Terlalu dekat dengan benda lain.';
  if (pemain.some(p => Math.hypot(p.x - x, p.z - z) < 0.45)) return 'Ada pemain di situ.';
  return null;
}

/** Penyimpanan di memori, untuk uji dan file contoh. Server memakai SQLite (pondok-simpan.js) dengan bentuk yang sama. */
export function simpanMemori() {
  const st = new Map(), hr = new Map(), lt = new Map(), iz = [];
  return {
    status: id => (st.has(id) ? { ...st.get(id) } : null), simpanStatus(id, s) { st.set(id, { ...s }); },
    hitung: (id, hari, k) => hr.get(`${id}|${hari}|${k}`) || 0, tambah(id, hari, k) { const n = `${id}|${hari}|${k}`; hr.set(n, (hr.get(n) || 0) + 1); },
    letak: w => [...(lt.get(w) || new Map()).values()], simpanLetak(w, l) { if (!lt.has(w)) lt.set(w, new Map()); lt.get(w).set(l.benda, { ...l }); }, hapusLetak(w, ids) { for (const i of ids || [...(lt.get(w)?.keys() || [])]) lt.get(w)?.delete(i); },
    izinBaru(i) { iz.push({ ...i, no: iz.length + 1 }); return iz.length; }, izinUbah(no, u) { Object.assign(iz[no - 1], u); }, izinHari: hari => iz.filter(i => i.hari === hari).map(i => ({ ...i }))
  };
}

/** @param {{ simpan, kirim:(c,obj)=>void, siar:(w,obj)=>void, pemain:(w)=>Iterable, bolehMain:(role)=>boolean, atur?:(role)=>boolean, motor?:(role)=>'bebas'|'izin'|null, semua?:()=>Iterable, hariSekolah?:number[], sekarang?:()=>number, acak?:()=>number }} A */
export function buatPondok(A) {
  const sekarang = A.sekarang || Date.now, acak = A.acak || Math.random, hariSekolah = new Set(A.hariSekolah || [1, 2, 3, 4, 5, 6]), W = ['L', 'P'];
  let peta = { rev: undefined, gedung: new Map() }, sumber = null;
  const pegang = { L: new Map(), P: new Map() };        // id benda -> { id pemain, sejak }
  const letak = { L: new Map(), P: new Map() };         // id benda -> { x, z, a, oleh } menurut denah, hanya yang sudah dipindahkan
  const benda = new Map(), KALI = id => benda.get(id), nyala = { L: new Set(), P: new Set() };   // nyala: komputer yang sedang dipakai
  for (const [g, P] of Object.entries(PONDOK)) for (const b of P.benda) benda.set(b.id, { ...b, g });
  let hariLetak = hariKe(sekarang(), ATURAN.resetJam);
  for (const w of W) for (const l of A.simpan.letak(w)) { if (l.hari === hariLetak && (KALI(l.benda)?.jenis === 'pindah' || String(l.benda).startsWith('a:'))) letak[w].set(l.benda, { x: l.x, z: l.z, a: l.a, oleh: l.oleh }); }

  const gedung = g => {
    const L = sumber && sumber(); if (L && L.rev !== peta.rev) { peta = { rev: L.rev, gedung: new Map((L.layout?.buildings || []).map(b => [b.id, b])) }; muatAset(); }
    return peta.gedung.get(g) || null;
  };
  /** Aset di peta resmi yang bisa dipakai; dihitung ulang setiap peta berganti. */
  function muatAset() {
    const ada = new Set();
    for (const b of peta.gedung.values()) {
      const j = typeof b.type === 'string' && Object.hasOwn(ASET, b.type) && ASET[b.type]; if (!j || ![b.x, b.z, b.w, b.d].every(Number.isFinite)) continue; const id = 'a:' + b.id; ada.add(id);
      benda.set(id, { id, ...j, aset: b.id, x: b.x, z: b.z, a: j.jenis === 'motor' || j.jenis === 'duduk' ? -(b.rot || 0) * DEG : 0, kotak: [b.w / 2, b.d / 2, (b.rot || 0) * DEG] });
    }
    for (const id of [...benda.keys()]) if (id.startsWith('a:') && !ada.has(id)) { benda.delete(id); for (const w of W) { pegang[w].delete(id); letak[w].delete(id); } }
  }
  /** Letak benda sekarang di dunia itu, menurut denah. */
  const di = (w, b) => { if (b.aset) return letak[w].get(b.id) || b; if (b.depan != null) { const G = gedung(b.g); return { x: 0, z: (G ? G.d / 2 : 0) + b.depan, a: b.a }; } return letak[w].get(b.id) || b; };
  const diPeta = (w, b) => { if (b.aset) { const q = di(w, b); return { x: bulat(q.x), z: bulat(q.z), a: bulat(q.a) }; } const G = gedung(b.g); if (!G) return null; const q = di(w, b), p = kePeta(G, PONDOK[b.g], q.x, q.z); return { x: bulat(p.x), z: bulat(p.z), a: bulat(q.a - (G.rot || 0) * DEG) }; };
  const jarak = (c, p) => Math.hypot(c.x - p.x, c.z - p.z);
  /** Jarak pemain ke tepi benda: aset berbentuk kotak yang bisa diputar, perabot lain lingkaran berjari-jari `r`. */
  const jarakBenda = (c, b, p) => { if (b.jenis === 'motor') { const dx = c.x - p.x, dz = c.z - p.z, s = Math.sin(p.a), k = Math.cos(p.a), u = jepit(dx * s + dz * k, -0.7, 0.7); return Math.max(0, Math.hypot(dx - s * u, dz - k * u) - 0.25); } if (!b.kotak) return Math.max(0, jarak(c, p) - (b.r || 0)); const [w, d, r] = b.kotak, dx = c.x - p.x, dz = c.z - p.z, co = Math.cos(r), s = Math.sin(r); return Math.hypot(Math.max(0, Math.abs(dx * co + dz * s) - w), Math.max(0, Math.abs(-dx * s + dz * co) - d)); };

  // ---------- status pemain ----------
  const kosong = () => ({ xp: 0, koin: 0, hari: hariKe(sekarang()), xpHari: 0, koinHari: 0, tenaga: 100, kenyang: 100, rapi: 100, tas: [], alas: null });
  function muat(id) { const s = Object.assign(kosong(), A.simpan.status(id)); s.tas = Array.isArray(s.tas) ? s.tas.slice(0, ATURAN.tasMuat) : []; gantiHari(s); return s; }
  /** Hari baru: batas harian dimulai lagi, dan ketiga status paling rendah 80. */
  function gantiHari(s) { const h = hariKe(sekarang()); if (s.hari === h) return false; Object.assign(s, { hari: h, xpHari: 0, koinHari: 0 }); for (const k of ['tenaga', 'kenyang', 'rapi']) s[k] = Math.max(s[k], ATURAN.awalHari); return true; }
  const catat = c => { if (c.pondok) { A.simpan.simpanStatus(c.me.id, c.pondok); c.pondokKotor = false; c.pondokAt = sekarang(); } };
  const ubah = (s, k, n) => { s[k] = jepit(s[k] + n, 0, 100); };
  /** Perubahan status berlangsung sedikit demi sedikit selama `lama` milidetik, bukan melompat. */
  const alir = (c, efek, lama) => { for (const [k, n] of Object.entries(efek || {})) if (n) (c.alir ??= []).push({ k, sisa: n, laju: n / Math.max(1, lama / 1000) }); };
  const alirkan = (c, dt) => { if (!c.alir?.length) return; for (const e of c.alir) { const n = Math.abs(e.laju * dt) >= Math.abs(e.sisa) ? e.sisa : e.laju * dt; ubah(c.pondok, e.k, n); e.sisa -= n; } c.alir = c.alir.filter(e => Math.abs(e.sisa) > 1e-6); };
  const hitung = (c, k) => A.simpan.hitung(c.me.id, hariKe(sekarang()), k);
  /** Kegiatan kecil yang hadiahnya sudah diambil hari ini, untuk daftar Kegiatan. Disimpan di ingatan supaya basis data tidak dibaca setiap status berubah. */
  const gunaHari = c => { const h = hariKe(sekarang()); if (c.gunaHari?.h !== h) { const n = {}; for (const k in GUNA) { const v = GUNA[k].xp ? hitung(c, 'guna:' + k) : 0; if (v) n[k] = v; } c.gunaHari = { h, n, xp: hitung(c, 'xp:kecil') }; } return c.gunaHari; };
  /** Tempat sandal: 'masjid' (pintu depan) atau 'masjid#2' (pintu lain). */
  const gedungAlas = a => (a ? String(a).split('#')[0] : null);
  const statusOf = c => {
    const s = c.pondok, t = tingkatDari(s.xp);
    return { t: 'status', tenaga: Math.round(s.tenaga), kenyang: Math.round(s.kenyang), rapi: Math.round(s.rapi), xp: s.xp, koin: s.koin, xpHari: s.xpHari, koinHari: s.koinHari,
      tingkat: t, tas: s.tas.map(b => ({ b, ...BARANG[b] })), alas: s.alas, sapu: hitung(c, 'sapu'), makan: hitung(c, 'makan'), guna: gunaHari(c).n, xpKecil: gunaHari(c).xp, tutup: tutup(), izin: izinku(c) };
  };
  const kabari = c => A.kirim(c, statusOf(c));
  const tolak = (c, alasan) => A.kirim(c, { t: 'aksi-tolak', alasan });

  /** Kapan hadiah berhenti: jam sekolah dan istirahat malam. Belajar dan Poin tidak pernah ikut tertutup. */
  function tutup(ms = sekarang()) {
    const j = jamKe(ms), hari = new Date(ms + WIB).getUTCDay();
    if (j >= 21.5 || j < 4) return 'malam';
    return hariSekolah.has(hari) && ((j >= 7 && j < 12) || (j >= 13 && j < 15)) ? 'sekolah' : null;
  }
  const TUTUP = { malam: 'Sekarang waktu istirahat malam. Hadiah dibuka lagi pukul 04.00.', sekolah: 'Sekarang jam sekolah. Hadiah kerja pondok dibuka lagi sesudahnya.' };
  /** Memberi hadiah menurut batas harian. Mengembalikan yang benar-benar didapat. */
  function hadiah(s, xp, koin) {
    if (tutup()) return { xp: 0, koin: 0 };
    const naik = tingkatDari(s.xp).no, x = Math.max(0, Math.min(xp, ATURAN.xpHari - s.xpHari)), k = Math.max(0, Math.min(koin, ATURAN.koinHari - s.koinHari));
    s.xp += x; s.xpHari += x; s.koin += k; s.koinHari += k;
    const t = tingkatDari(s.xp); return { xp: x, koin: k, ...(t.no > naik && { naik: t }) };
  }

  // ---------- kunci benda ----------
  const dipegang = c => { for (const [b, p] of pegang[c.world]) if (p.id === c.me.id) return { b: KALI(b), p }; return null; };
  function kunci(c, b, data = {}) { pegang[c.world].set(b.id, { id: c.me.id, sejak: sekarang(), ...data }); c.aksiAt = sekarang(); A.siar(c.world, { t: 'pegang', b: b.id, id: c.me.id }); }
  function lepas(w, b) { if (pegang[w].delete(b.id)) A.siar(w, { t: 'pegang', b: b.id, id: null }); }
  function selesai(c, alasan) { const h = dipegang(c); if (!h) return; c.tugas = null; lepas(c.world, h.b); if (alasan) A.kirim(c, { t: 'aksi-info', teks: alasan }); if (h.b.alat) A.kirim(c, { t: 'tugas', tugas: null }); }
  // ---------- izin memakai motor ----------
  // Santri dan OSPEN wajib mendapat izin Asatidz atau Mudir. Permintaan berlaku untuk hari itu, dan izinnya berakhir sesuai menit yang diberikan.
  const caraMotor = role => (A.motor ? A.motor(role) : A.bolehMain(role) ? 'bebas' : null), guru = c => !!(A.atur && A.atur(c.me.role));
  const semua = () => (A.semua ? A.semua() : [...A.pemain('L'), ...A.pemain('P')]);
  const izinHari = () => A.simpan.izinHari(hariKe(sekarang())), izinTerakhir = id => izinHari().filter(i => i.pemain === id).at(-1) || null;
  const izinSah = id => { const i = izinTerakhir(id); return i && i.status === 'setuju' && i.sampai > sekarang() ? i : null; };
  function izinku(c) { if (caraMotor(c.me.role) !== 'izin') return null; const i = izinTerakhir(c.me.id); if (!i) return { status: 'belum' }; return { status: i.status === 'setuju' && i.sampai <= sekarang() ? 'habis' : i.status, no: i.no, sampai: i.sampai || null, oleh: i.oleh || null }; }
  const daftarIzin = () => izinHari().filter(i => i.status === 'menunggu' || (i.status === 'setuju' && i.sampai > sekarang())).map(i => ({ no: i.no, nama: i.nama, dunia: i.dunia, alasan: i.alasan, at: i.at, status: i.status, sampai: i.sampai || null, oleh: i.oleh || null }));
  function kabariGuru() { const d = daftarIzin(); let n = 0; for (const c of semua()) if (c.pondok && guru(c)) { A.kirim(c, { t: 'izin-daftar', daftar: d }); n++; } return n; }
  const orangnya = id => { for (const c of semua()) if (c.me.id === id && c.pondok) return c; return null; };

  const lantaiCocok = (c, b) => (c.l || 0) === (b.lt || 0);
  function dekat(c, b, lebih = 0) { const p = diPeta(c.world, b); return p && lantaiCocok(c, b) && jarakBenda(c, b, p) <= ATURAN.jarak + ATURAN.toleransi + lebih; }
  const bolehKhusus = (c, b) => !b.khusus || c.me.role === 'mudir' || (b.khusus === 'ustadz' && c.me.role === 'asatidz');

  const aksi = {
    /** Duduk di satu tempat. Terbuka untuk semua peran, termasuk Tamu. */
    duduk(c, m, b) { if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); kunci(c, b); },
    selesai(c) { const h = dipegang(c); if (h && h.b.jenis === 'duduk') { matikan(c.world, h.b); selesai(c); } },
    ambil(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Tanganmu sudah membawa sesuatu.');
      kunci(c, b); c.tugas = null; A.kirim(c, { t: 'aksi-info', teks: 'Sapu diambil. Pergi ke Lab Komputer, Ruang Serbaguna, atau Aula Masuk untuk menyapu.' });
    },
    mulai(c, m) {
      const h = dipegang(c), P = h && h.b.alat === 'sapu' && PONDOK[h.b.g], r = P && Object.hasOwn(P.ruang, m.ruang) && P.ruang[m.ruang], G = P && gedung(h.b.g);
      if (!r || !G) return;
      if (c.tugas) return tolak(c, 'Selesaikan dulu ruangan yang sedang kamu sapu.');
      const q = keDenah(G, P, c.x, c.z); if (!dalam(r.kotak, q.x, q.z, 1)) return tolak(c, `Masuk dulu ke ${r.nama}.`);
      const s = c.pondok; if (s.tenaga < ATURAN.rendah) return tolak(c, 'Tenagamu hampir habis. Duduk atau makan dulu.');
      if (hitung(c, 'sapu') >= KEGIATAN.sapu.batas) return tolak(c, `Hari ini kamu sudah menyapu ${KEGIATAN.sapu.batas} ruangan. Terima kasih! Lanjut lagi besok.`);
      if (hitung(c, 'sapu:' + m.ruang)) return tolak(c, `${r.nama} sudah kamu sapu hari ini.`);
      const titik = r.debu.map(p => [acak(), p]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, [x, z]]) => { const p = kePeta(G, P, x, z); return { x: bulat(p.x), z: bulat(p.z), ok: 0 }; });
      c.tugas = { ruang: m.ruang, nama: r.nama, titik, langkah: 'sapu' }; c.usapAt = 0; kabarTugas(c);
      const t = tutup(); if (t) A.kirim(c, { t: 'aksi-info', teks: TUTUP[t] });
    },
    usap(c, m) {
      const t = c.tugas, p = t && t.langkah === 'sapu' && Number.isInteger(m.i) ? t.titik[m.i] : null; if (!p || p.ok) return;
      if (jarak(c, p) > ATURAN.jarak + ATURAN.toleransi) return tolak(c, 'Dekati debunya dulu.');
      if (sekarang() - (c.usapAt || 0) < ATURAN.usap) return; c.usapAt = sekarang();
      p.ok = 1; if (t.titik.every(x => x.ok)) t.langkah = 'buang'; kabarTugas(c);
    },
    buang(c, m, b) { const t = c.tugas; if (!t || t.langkah !== 'buang') return tolak(c, 'Pengkinya masih kosong. Sapu dulu satu ruangan.'); t.langkah = 'kembali'; kabarTugas(c); },
    kembali(c) {
      const h = dipegang(c); if (!h || !h.b.alat) return;
      if (!dekat(c, h.b, 0.6)) return tolak(c, `Kembalikan ${h.b.nama.toLowerCase()} ke tempatnya di Gudang.`);
      const t = c.tugas, beres = t && t.langkah === 'kembali'; selesai(c); if (!beres) return;
      const K = KEGIATAN.sapu, s = c.pondok, hari = hariKe(sekarang()), kapan = tutup();
      alir(c, { tenaga: K.tenaga, rapi: K.rapi }, 4000);
      if (!kapan) { A.simpan.tambah(c.me.id, hari, 'sapu'); A.simpan.tambah(c.me.id, hari, 'sapu:' + t.ruang); }
      const d = hadiah(s, K.xp[jepit(hitung(c, 'sapu') - (kapan ? 0 : 1), 0, K.xp.length - 1)], K.koin); catat(c); A.kirim(c, { t: 'hadiah', nama: `${t.nama} bersih`, ...d, ...(kapan && { catatan: TUTUP[kapan] }) }); kabari(c);
    },
    /** Alat dikembalikan dari mana saja tanpa hadiah. */
    letakkan(c) { const h = dipegang(c); if (h && h.b.jenis !== 'duduk') selesai(c, h.b.alat ? `${h.b.nama} dikembalikan ke Gudang.` : `${h.b.nama} kembali ke tempatnya.`); },
    angkat(c, m, b) { if (dipegang(c)) return tolak(c, 'Tanganmu sudah membawa sesuatu.'); kunci(c, b); },
    taruh(c, m) {
      const h = dipegang(c), b = h && h.b.jenis === 'pindah' ? h.b : null, G = b && gedung(b.g); if (!G || ![m.x, m.z, m.h].every(Number.isFinite)) return;
      const P = PONDOK[b.g], q = keDenah(G, P, m.x, m.z), x = Math.round(q.x / ATURAN.garis) * ATURAN.garis, z = Math.round(q.z / ATURAN.garis) * ATURAN.garis, p = kePeta(G, P, x, z);
      if (jarak(c, p) > ATURAN.jarak + ATURAN.toleransi + 0.8) return tolak(c, 'Terlalu jauh.');
      const lain = P.benda.filter(o => o.jenis === 'pindah' && o.id !== b.id && !pegang[c.world].has(o.id)).map(o => di(c.world, o));
      const orang = [...A.pemain(c.world)].filter(o => o !== c && !(o.l || 0)).map(o => keDenah(G, P, o.x, o.z)), salah = alasanTaruh(P.area[b.area], x, z, lain, orang);
      if (salah) return tolak(c, salah);
      const a = Math.round((m.h + (G.rot || 0) * DEG) / (Math.PI / 4)) * (Math.PI / 4), l = { x, z, a: Math.atan2(Math.sin(a), Math.cos(a)), oleh: c.me.name };
      letak[c.world].set(b.id, l); A.simpan.simpanLetak(c.world, { benda: b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() });
      pegang[c.world].delete(b.id); A.siar(c.world, { t: 'taruh', b: b.id, ...diPeta(c.world, b) }); tahuPengurus(c.world, b);
    },
    minum(c, m, b) { alir(c, { kenyang: 5 }, 3000); c.pondokKotor = true; A.kirim(c, { t: 'aksi-info', teks: 'Bismillah. Segar kembali.' }); kabari(c); },
    isi(c, m, b) { const s = c.pondok; if (s.tas.length >= ATURAN.tasMuat) return tolak(c, `Tas sudah penuh, isinya ${ATURAN.tasMuat} benda.`); s.tas.push('botol'); catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Botol air masuk ke Tas.' }); kabari(c); },
    /** Memakai atau mengeluarkan satu isi Tas. */
    tas(c, m) {
      const s = c.pondok, b = Number.isInteger(m.i) ? s.tas[m.i] : null; if (!b) return;
      s.tas.splice(m.i, 1); if (!m.buang) alir(c, { kenyang: BARANG[b].kenyang || 0 }, 4000); catat(c); kabari(c);
      A.kirim(c, { t: 'aksi-info', teks: m.buang ? `${BARANG[b].nama} dikeluarkan dari Tas.` : b === 'botol' ? 'Bismillah. Segar kembali.' : 'Bismillah. Alhamdulillah, enak.' });
    },
    makan(c, m, b) {
      if (tutup() === 'sekolah') return tolak(c, 'Kedai Santri tutup selama jam sekolah.');
      if (hitung(c, 'makan') >= 3) return tolak(c, 'Makan gratis sudah tiga kali hari ini. Dibuka lagi besok.');
      A.simpan.tambah(c.me.id, hariKe(sekarang()), 'makan'); alir(c, { kenyang: 40, tenaga: 10 }, ATURAN.makan);
      sibuk(c, 'makan', ATURAN.makan, () => { catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Alhamdulillah, kenyang. Piring sudah dikembalikan.' }); kabari(c); });
    },
    mandi(c, m, b) {
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.');
      kunci(c, b); alir(c, { rapi: 60 }, ATURAN.mandi); sibuk(c, 'mandi', ATURAN.mandi, () => { lepas(c.world, b); catat(c); A.kirim(c, { t: 'aksi-info', teks: 'Badan bersih dan rapi kembali.' }); kabari(c); }, () => lepas(c.world, b));
    },
    alas(c, m) {
      const s = c.pondok;
      if (m.g == null) { // memakai lagi sandalnya sendiri, di tempat ia melepasnya
        if (!s.alas) return; const a = gedungAlas(s.alas), P0 = PONDOK[a], G0 = P0 && gedung(a); if (G0 && jauhDari(G0, P0, c) > 4) return tolak(c, `Sandalmu ada di depan ${G0.name?.split(' & ')[0] || 'pintu'}. Ambil dulu ke sana.`);
        s.alas = null; catat(c); A.siar(c.world, { t: 'laku', id: c.me.id, pose: 'jongkok', lama: 900 }); A.siar(c.world, { t: 'alas', id: c.me.id, g: null }); kabari(c); A.kirim(c, { t: 'aksi-info', teks: 'Sandalmu sudah terpakai lagi.' }); return;
      }
      const P = typeof m.g === 'string' && Object.hasOwn(PONDOK, m.g) ? PONDOK[m.g] : null, G = P && P.alas && gedung(m.g); if (!G) return;
      if (jauhDari(G, P, c) > 4) return tolak(c, 'Dekati pintunya dulu.'); if (s.alas) return;   // sudah tanpa alas kaki; sandalnya masih di tempat ia melepasnya
      s.alas = Number.isInteger(m.p) && m.p > 0 && m.p < 9 ? `${m.g}#${m.p}` : m.g; catat(c); A.siar(c.world, { t: 'alas', id: c.me.id, g: s.alas }); kabari(c); if (P.masuk) A.kirim(c, { t: 'aksi-info', teks: P.masuk });
    },
    /** Kegiatan singkat dengan benda kecil: cuci tangan, lap meja, siram tanaman, dan seterusnya. */
    guna(c, m, b) {
      const K = b.guna?.includes(m.k) && Object.hasOwn(GUNA, m.k) ? GUNA[m.k] : null; if (!K) return;
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.');
      if ((K.efek?.tenaga || 0) < 0 && c.pondok.tenaga < ATURAN.rendah) return tolak(c, 'Tenagamu hampir habis. Duduk atau makan dulu.');
      kunci(c, b); alir(c, K.efek, K.lama); A.siar(c.world, { t: 'laku', id: c.me.id, pose: K.pose || 'kerja', k: m.k, lama: K.lama });
      sibuk(c, 'guna', K.lama, () => {
        lepas(c.world, b); const s = c.pondok, hari = hariKe(sekarang()), n = hitung(c, 'guna:' + m.k), sisa = ATURAN.xpKecil - hitung(c, 'xp:kecil'), dapat = !tutup() && n < (K.kali || ATURAN.kaliKecil) && sisa > 0 && (K.xp || 0) > 0;
        const d = dapat ? hadiah(s, Math.min(K.xp, sisa), K.koin || 0) : null; if (dapat) { A.simpan.tambah(c.me.id, hari, 'guna:' + m.k); for (let i = 0; i < d.xp; i++) A.simpan.tambah(c.me.id, hari, 'xp:kecil'); c.gunaHari = null; }
        catat(c); A.kirim(c, d && (d.xp || d.koin) ? { t: 'hadiah', nama: K.selesai.replace(/\.$/, ''), ...d } : { t: 'aksi-info', teks: K.selesai }); kabari(c);
      }, () => { lepas(c.world, b); c.alir = null; }, K.kata);
    },
    /** Komputer di depan bangku yang sedang diduduki. Mati sendiri saat pemainnya berdiri. */
    komputer(c) { const h = dipegang(c); if (!h || h.b.jenis !== 'duduk' || !/^(lab|guru)-/.test(h.b.id)) return; const N = nyala[c.world], v = !N.has(h.b.id); if (v) N.add(h.b.id); else N.delete(h.b.id); A.siar(c.world, { t: 'nyala', b: h.b.id, v }); },
    beli(c, m, b) {
      const s = c.pondok; if (tutup() === 'sekolah') return tolak(c, 'Jajanan tutup selama jam sekolah.'); if (s.koin < ATURAN.jajan) return tolak(c, `Koinmu belum cukup. Harganya ${ATURAN.jajan} Koin.`); if (s.tas.length >= ATURAN.tasMuat) return tolak(c, `Tas sudah penuh, isinya ${ATURAN.tasMuat} benda.`);
      s.koin -= ATURAN.jajan; s.tas.push('gorengan'); catat(c); A.kirim(c, { t: 'aksi-info', teks: `Gorengan masuk ke Tas. Koinmu tinggal ${s.koin}.` }); kabari(c);
    },
    naik(c, m, b) {
      const cara = caraMotor(c.me.role); if (!cara) return tolak(c, 'Peranmu belum bisa memakai motor.');
      if (cara === 'izin' && !izinSah(c.me.id)) return tolak(c, izinTerakhir(c.me.id)?.status === 'menunggu' ? 'Izinmu masih menunggu jawaban guru.' : 'Santri wajib minta izin guru dulu sebelum memakai motor.');
      if (dipegang(c)) return tolak(c, 'Kembalikan dulu yang sedang kamu bawa.'); if (c.pondok.alas) return tolak(c, `Pakai dulu sandalmu di depan ${gedung(gedungAlas(c.pondok.alas))?.name?.split(' & ')[0] || 'pintu'}.`);
      kunci(c, b); c.izinIngat = 0; A.kirim(c, { t: 'aksi-info', teks: 'Bismillah. Helm terpasang. Jalan pelan di dekat orang.' });
    },
    turun(c, m) { const h = dipegang(c); if (h && h.b.jenis === 'motor') parkir(c, h.b, Number.isFinite(m.h) ? m.h : c.d || 0); },
    izin(c, m) {
      const cara = caraMotor(c.me.role); if (cara !== 'izin') return tolak(c, cara ? 'Peranmu tidak perlu izin untuk memakai motor.' : 'Peranmu belum bisa memakai motor.');
      const i = izinTerakhir(c.me.id); if (i?.status === 'menunggu') return tolak(c, 'Izinmu masih menunggu jawaban guru.'); if (izinSah(c.me.id)) return tolak(c, 'Izinmu masih berlaku.');
      if (i?.status === 'tolak' && sekarang() - i.jawabAt < 60_000) return tolak(c, 'Izinmu baru saja tidak diberikan. Tunggu sebentar sebelum meminta lagi.');
      const alasan = Number.isInteger(m.k) && KEPERLUAN[m.k]; if (!alasan) return;
      A.simpan.izinBaru({ pemain: c.me.id, nama: c.me.name, dunia: c.world, alasan, hari: hariKe(sekarang()), at: sekarang(), status: 'menunggu', sampai: null, oleh: null, olehId: null, jawabAt: null });
      const n = kabariGuru(); A.kirim(c, { t: 'aksi-info', teks: n ? 'Permintaan izin terkirim ke guru. Tunggu jawabannya.' : 'Permintaan izin tersimpan. Belum ada guru yang sedang masuk.' }); kabari(c);
    },
    'izin-batal'(c) { const i = izinTerakhir(c.me.id); if (i?.status !== 'menunggu') return; A.simpan.izinUbah(i.no, { status: 'batal', jawabAt: sekarang() }); kabariGuru(); kabari(c); },
    /** Jawaban Asatidz atau Mudir. `menit` hanya boleh salah satu pilihan yang tersedia. */
    'izin-jawab'(c, m) {
      if (!guru(c)) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa memberi izin.');
      const i = izinHari().find(x => x.no === m.no); if (!i || i.pemain === c.me.id) return; if (i.status !== 'menunggu') { kabariGuru(); return tolak(c, 'Permintaan ini sudah dijawab.'); }
      const menit = ATURAN.izin.includes(m.menit) ? m.menit : ATURAN.izin[0], sampai = m.setuju ? sekarang() + menit * 60_000 : null;
      A.simpan.izinUbah(i.no, { status: m.setuju ? 'setuju' : 'tolak', sampai, oleh: c.me.name, olehId: c.me.id, jawabAt: sekarang() });
      const o = orangnya(i.pemain); if (o) { A.kirim(o, { t: 'aksi-info', teks: m.setuju ? `${c.me.name} mengizinkanmu memakai motor selama ${menit} menit.` : `${c.me.name} belum mengizinkanmu memakai motor.` }); kabari(o); } kabariGuru();
    },
    'izin-cabut'(c, m) {
      if (!guru(c)) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa mencabut izin.'); const i = izinHari().find(x => x.no === m.no); if (!i || i.status !== 'setuju') return;
      A.simpan.izinUbah(i.no, { status: 'cabut', sampai: sekarang(), oleh: c.me.name, olehId: c.me.id, jawabAt: sekarang() }); const o = orangnya(i.pemain); if (o) { turunkan(o, `Izin motormu dicabut oleh ${c.me.name}. Motornya diparkir di sini.`); kabari(o); } kabariGuru();
    },
    /** Asatidz dan Mudir mengembalikan satu ruangan ke susunan resmi. */
    rapikan(c, m) {
      if (!(A.atur && A.atur(c.me.role))) return tolak(c, 'Hanya Asatidz dan Mudir yang bisa merapikan ruangan.');
      const ids = [...benda.values()].filter(b => b.jenis === 'pindah' && b.area === m.area).map(b => b.id); if (!ids.length) return;
      kembalikan(c.world, ids); A.siar(c.world, { t: 'aksi-info', teks: `Ruangan dikembalikan ke susunan resmi oleh ${c.me.name}.` });
    }
  };
  /** Tindakan yang memerlukan benda tertentu, dan jenis bendanya. */
  const PERLU = { duduk: 'duduk', ambil: 'bawa', angkat: 'pindah', minum: 'air', isi: 'air', makan: 'makan', mandi: 'mandi', buang: 'tong', naik: 'motor', beli: 'jajan', guna: ['guna', 'mandi'] };
  /** Yang boleh dilakukan Tamu: menjelajah dan duduk. */
  const TAMU = new Set(['duduk', 'selesai', 'alas']);
  const matikan = (w, b) => { if (nyala[w].delete(b.id)) A.siar(w, { t: 'nyala', b: b.id, v: false }); };
  /** Motor berhenti dan terparkir di tempat pemainnya berada. */
  function parkir(c, b, a = c.d || 0) {
    const l = { x: bulat(c.x), z: bulat(c.z), a: Math.atan2(Math.sin(a), Math.cos(a)), oleh: c.me.name }; letak[c.world].set(b.id, l);
    if (!c.gone) A.simpan.simpanLetak(c.world, { benda: b.id, ...l, pemain: c.me.id, hari: hariLetak, at: sekarang() }); pegang[c.world].delete(b.id); A.siar(c.world, { t: 'taruh', b: b.id, ...diPeta(c.world, b) });
  }
  function turunkan(c, teks) { const h = dipegang(c); if (!h || h.b.jenis !== 'motor') return; parkir(c, h.b); if (teks) A.kirim(c, { t: 'aksi-info', teks }); }

  const jauhDari = (G, P, c) => { const q = keDenah(G, P, c.x, c.z), kx = G.w / (P.w || G.w), kz = G.d / (P.d || G.d); return Math.hypot(Math.max(0, Math.abs(q.x) - (P.w || G.w) / 2) * kx, Math.max(0, Math.abs(q.z) - (P.d || G.d) / 2) * kz); };
  const kabarTugas = c => A.kirim(c, { t: 'tugas', tugas: c.tugas });
  /** Kegiatan yang berlangsung beberapa detik. Batal bila pemain keluar. */
  function sibuk(c, nama, lama, beres, batal, kata) { c.sibuk = { nama, sampai: sekarang() + lama, beres, batal }; A.kirim(c, { t: 'sibuk', nama, lama, ...(kata && { kata }) }); }
  function kembalikan(w, ids) {   // motor yang sedang dikendarai tidak ditarik; letaknya diatur lagi saat diparkir
    ids = ids.filter(id => KALI(id) && !(KALI(id).jenis === 'motor' && pegang[w].has(id)));
    for (const id of ids) { const b = KALI(id); if (pegang[w].has(id)) lepas(w, b); if (letak[w].delete(id)) A.siar(w, { t: 'taruh', b: id, ...diPeta(w, b) }); }
    A.simpan.hapusLetak(w, ids);
  }
  /** OSPEN, Asatidz, dan Mudir bisa melihat siapa yang terakhir memindahkan benda. */
  const pengurus = c => c.me.can?.includes('moderasi');
  function tahuPengurus(w, b) { const l = letak[w].get(b.id); for (const c of A.pemain(w)) if (pengurus(c)) A.kirim(c, { t: 'oleh', b: b.id, nama: l?.oleh || null }); }

  const NAMA_GUNA = Object.fromEntries(Object.entries(GUNA).map(([k, v]) => [k, v.aksi]));
  /** Isi daftar Kegiatan: kelompok, lama, dan hadiah tiap kegiatan kecil. */
  const KEGIATAN_KECIL = Object.entries(KELOMPOK).flatMap(([grup, d]) => d.map(k => ({ k, grup, lama: GUNA[k].lama, xp: GUNA[k].xp || 0, koin: GUNA[k].koin || 0, kali: GUNA[k].kali || ATURAN.kaliKecil })));
  /** Semua yang perlu digambar pemain yang baru masuk, dengan letak di peta. */
  function isi(c) {
    gedung(''); const w = c.world, d = [], G = [];
    for (const b of benda.values()) { const p = diPeta(w, b); if (p) d.push({ id: b.id, jenis: b.jenis, nama: b.nama, g: b.g, ...p, ...(b.lt && { lt: b.lt }), ...(b.rupa && { rupa: b.rupa }), ...(b.area && { area: b.area }), ...(b.berat && { berat: 1 }), ...(b.alat && { alat: b.alat }), ...(b.guna && { guna: b.guna }), ...(b.r && { r: b.r }), ...(b.kotak && { kotak: b.kotak.map(bulat) }), ...(b.aset && { aset: b.aset }), ...(b.khusus && { khusus: b.khusus }) }); }
    for (const [g, P] of Object.entries(PONDOK)) if (gedung(g)) G.push({ g, ...(P.alas && { alas: P.alas }), ...(P.keluar && { keluar: P.keluar }), w: P.w, d: P.d, ...(P.area && { area: P.area }), ...(P.ruang && { ruang: Object.fromEntries(Object.entries(P.ruang).map(([k, r]) => [k, { nama: r.nama, kotak: r.kotak }])) }) });
    const alas = [...A.pemain(w)].filter(o => o.pondok?.alas).map(o => [o.me.id, o.pondok.alas]);
    return { t: 'pondok', aturan: { jarak: ATURAN.jarak, garis: ATURAN.garis, rapat: ATURAN.rapat, tas: ATURAN.tasMuat, sapu: KEGIATAN.sapu.batas, rendah: ATURAN.rendah, xpHari: ATURAN.xpHari, koinHari: ATURAN.koinHari, jajan: ATURAN.jajan, izin: ATURAN.izin, keperluan: KEPERLUAN, guna: NAMA_GUNA, kegiatan: KEGIATAN_KECIL, xpKecil: ATURAN.xpKecil }, motor: caraMotor(c.me.role), nyala: [...nyala[w]], benda: d, gedung: G,
      pegang: [...pegang[w]].map(([b, p]) => [b, p.id]), alas, ...(pengurus(c) && { oleh: [...letak[w]].map(([b, l]) => [b, l.oleh]) }), rapikan: !!(A.atur && A.atur(c.me.role)) };
  }

  return {
    pakaiPeta(ambil) { sumber = ambil; peta = { rev: undefined, gedung: new Map() }; },
    masuk(c) {
      gedung(''); c.pondok = muat(c.me.id); c.alir = null; c.pondokAt = c.pondokTik = sekarang(); c.aksiAt = sekarang(); c.tugas = null; c.sibuk = null; c.gunaHari = null;
      const s = c.pondok; if (s.alas) { const G = gedung(gedungAlas(s.alas)), P = PONDOK[gedungAlas(s.alas)]; if (!G || !P || jauhDari(G, P, c) > 6) s.alas = null; }
      A.kirim(c, isi(c)); kabari(c); if (guru(c)) A.kirim(c, { t: 'izin-daftar', daftar: daftarIzin() }); if (s.alas) A.siar(c.world, { t: 'alas', id: c.me.id, g: s.alas });
    },
    keluar(c) { if (!c.pondok) return; if (c.sibuk?.batal) c.sibuk.batal(); c.sibuk = null; alirkan(c, 1e6); for (const [b, p] of [...pegang[c.world]]) if (p.id === c.me.id) { const o = KALI(b); if (o.jenis === 'motor') parkir(c, o); else { matikan(c.world, o); lepas(c.world, o); } } c.tugas = null; if (!c.gone) catat(c); c.pondok = null; },
    /** Pesan { t: 'aksi', a, ... } dari pemain. Yang tidak dikenal atau tidak masuk akal diabaikan. */
    pesan(c, m) {
      if (!c.pondok || typeof m.a !== 'string' || !Object.hasOwn(aksi, m.a)) return;
      if (!A.bolehMain(c.me.role) && !TAMU.has(m.a)) return tolak(c, 'Tamu bisa menjelajah dan duduk. Benda lain dipakai warga pondok.');
      if (c.sibuk) return;
      gedung(''); let b = null; const perlu = Object.hasOwn(PERLU, m.a) && PERLU[m.a];
      if (perlu) {
        b = typeof m.b === 'string' ? KALI(m.b) : null; if (!b || ![].concat(perlu).includes(b.jenis) || !bolehKhusus(c, b)) return;
        if (!dekat(c, b)) return tolak(c, `Dekati ${b.nama.toLowerCase()} dulu.`);
        const p = pegang[c.world].get(b.id); if (p) return p.id === c.me.id ? undefined : tolak(c, `${b.nama} sedang dipakai pemain lain.`);
      }
      c.aksiAt = sekarang(); aksi[m.a](c, m, b);
    },
    /** Dipanggil pada setiap pesan gerak: benda di tangan dianggap masih dipakai selama pemegangnya bergerak. */
    gerak(c, m, jauhnya) { if (jauhnya > 0.02) c.aksiAt = sekarang(); c.lari = m.r === 1 && m.m ? 1 : 0; },
    /** Sekali sedetik: status berubah menurut waktu, kegiatan selesai, dan benda yang ditinggal diam kembali ke tempatnya. */
    detak() {
      const t = sekarang();
      if (hariKe(t, ATURAN.resetJam) !== hariLetak) { hariLetak = hariKe(t, ATURAN.resetJam); for (const w of W) kembalikan(w, [...letak[w].keys()]); }
      for (const w of W) for (const c of A.pemain(w)) {
        const s = c.pondok; if (!s) continue;
        const dt = Math.min(5, Math.max(0, (t - (c.pondokTik ?? t)) / 1000)) / 60, h = dipegang(c), dulu = [s.tenaga, s.kenyang, s.rapi].map(Math.round).join(); c.pondokTik = t;
        if (gantiHari(s)) { catat(c); kabari(c); }
        // Berjalan memakai sedikit tenaga, lari lebih banyak, dan diam memulihkan pelan-pelan; duduk paling cepat. Lapar membuat pulihnya separuh.
        const gerak = t - c.aksiAt < 1500, duduk = h && h.b.jenis === 'duduk', naikMotor = h && h.b.jenis === 'motor', pulih = s.kenyang < ATURAN.rendah ? 0.5 : 1;
        alirkan(c, dt * 60); ubah(s, 'kenyang', (c.lari ? -1.5 : -1) * dt);
        if (duduk) ubah(s, 'tenaga', 10 * pulih * dt); else if (c.lari) ubah(s, 'tenaga', -5 * dt); else if (gerak) ubah(s, 'tenaga', (naikMotor ? -1 : -0.5) * dt); else if (!c.sibuk) ubah(s, 'tenaga', 2 * pulih * dt);
        if (gerak && !duduk) ubah(s, 'rapi', (c.lari || naikMotor ? -1 : -0.3) * dt);
        if (naikMotor) {
          const i = caraMotor(c.me.role) === 'izin' ? izinTerakhir(c.me.id) : null, sisa = i ? (i.status === 'setuju' ? i.sampai - t : 0) : Infinity;
          if (sisa <= 0) { turunkan(c, 'Waktu izin motor sudah habis. Motornya diparkir di sini.'); kabari(c); } else if (sisa < 60_000 && !c.izinIngat) { c.izinIngat = 1; A.kirim(c, { t: 'aksi-info', teks: 'Izin motormu tinggal 1 menit. Kembalikan motornya, ya.' }); } else if (t - c.aksiAt > ATURAN.parkir) turunkan(c, 'Motornya diparkir karena kamu diam lama.');
        }
        if (c.sibuk && t >= c.sibuk.sampai) { const k = c.sibuk; c.sibuk = null; k.beres(); }
        if (h && ['bawa', 'pindah'].includes(h.b.jenis)) { const p = diPeta(w, h.b); if (t - c.aksiAt > ATURAN.diam) selesai(c, `${h.b.nama} kembali ke tempatnya karena kamu diam ${ATURAN.diam / 1000} detik.`); else if (!p || jarak(c, p) > ATURAN.jauh) selesai(c, `${h.b.nama} tidak bisa dibawa sejauh ini, jadi kembali ke tempatnya.`); }
        if ([s.tenaga, s.kenyang, s.rapi].map(Math.round).join() !== dulu) { c.pondokKotor = true; kabari(c); }
        if (c.pondokKotor && t - c.pondokAt > 30_000) catat(c);
      }
    },
    /** XP dari misi yang lulus: sama dengan Poinnya, sekali untuk tiap misi. Poinnya sendiri dihitung di missions.js. */
    belajar(id, misi, poin, c) {
      if (A.simpan.hitung(id, 0, 'misi:' + misi) || !(poin > 0) || tutup()) return 0;
      const s = c?.pondok || muat(id), d = hadiah(s, poin, 0); if (!d.xp) return 0;
      A.simpan.tambah(id, 0, 'misi:' + misi); A.simpan.simpanStatus(id, s); if (c?.pondok) { A.kirim(c, { t: 'hadiah', nama: 'Belajar', ...d }); kabari(c); } return d.xp;
    },
    /** Peta resmi berganti: letak benda di peta dikirim ulang ke semua pemain. */
    petaBerganti() { for (const w of W) for (const c of A.pemain(w)) if (c.pondok) A.kirim(c, isi(c)); },
    tutup, pegang, letak, nyala, daftarIzin, benda: id => KALI(id), status: id => muat(id)
  };
}
