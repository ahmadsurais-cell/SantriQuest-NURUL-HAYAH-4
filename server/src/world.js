/* Peta resmi SantriQuest - NURUL HAYAH 4 di server, dan usulan bangunan di Ruang Kosong.
   Mudir 'Aam menerbitkan peta (seluruh hasil Mode Edit) dan menyetujui atau menolak usulan.
   Santri, OSPEN, dan Asatidz hanya mengusulkan bangunan baru yang seluruhnya berada di dalam Ruang Kosong. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const KEYS = ['title', 'game', 'version', 'status', 'note', 'world', 'spawn', 'buildings', 'roads', 'fences', 'trees', 'plazas', 'banana', 'streets', 'rev'];
const LIMIT = { buildings: 600, roads: 400, fences: 400, trees: 4000 };
export const PROPOSABLE = ['gedung', 'rumah', 'mushola', 'pos', 'gudang', 'gazebo', 'tandon', 'papan', 'taman', 'area', 'parkir', 'kolam', 'proyek', 'bendera', 'lampu', 'bangku', 'koperasi', 'ruangmakan',
  'jalanbatu', 'pavingblok', 'bak', 'tanaman', 'tongsampah', 'kursi', 'mejaair', 'tangga', 'sandal', 'papantegak',
  'kamarmandi', 'ghozaly', 'motor', 'gerobak', 'raksepatu', 'jemuran', 'toren', 'pagarroster'];
const MAX_ADD = 12, MAX_LAYOUT = 1_500_000;

const fail = code => { throw Object.assign(new Error(code), { status: 400, code }); };
const finite = (v, lim) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= lim;

/** Peta dari Mode Edit: bentuknya diperiksa, isinya tetap seperti yang dibuat di editor. */
export function validLayout(L) {
  if (!L || typeof L !== 'object' || Array.isArray(L)) fail('peta');
  if (JSON.stringify(L).length > MAX_LAYOUT) fail('peta_besar');
  const out = {};
  for (const k of KEYS) if (k in L) out[k] = L[k];
  for (const [k, max] of Object.entries(LIMIT)) {
    if (out[k] === undefined) out[k] = [];
    if (!Array.isArray(out[k]) || out[k].length > max) fail('peta');
  }
  const ids = new Set();
  for (const b of out.buildings) {
    if (!b || typeof b !== 'object' || typeof b.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(b.id) || ids.has(b.id)) fail('peta');
    if (typeof b.type !== 'string' || b.type.length > 24 || !finite(b.x, 400) || !finite(b.z, 400)) fail('peta');
    if (b.name != null && (typeof b.name !== 'string' || b.name.length > 120)) fail('peta');
    // Isian yang dibaca peta sebagai objek atau daftar harus benar bentuknya; kalau tidak, peta gagal tampil di semua perangkat.
    if (b.style != null && (typeof b.style !== 'object' || Array.isArray(b.style))) fail('peta');
    if (b.parts != null && !validParts(b.parts)) fail('peta');
    ids.add(b.id);
  }
  for (const r of [...out.roads, ...out.fences]) {
    if (!r || !Array.isArray(r.pts) || r.pts.length > 200 || !r.pts.every(p => Array.isArray(p) && finite(p[0], 400) && finite(p[1], 400))) fail('peta');
  }
  // Pohon disimpan sebagai [x, z, ukuran, jenis].
  for (const t of out.trees) if (!Array.isArray(t) || t.length > 6 || !t.every(v => finite(v, 400))) fail('peta');
  return out;
}

/** Sudut tapak bangunan di dunia, dengan aturan putar yang sama seperti peta (partsWorld). */
function corners(b) {
  const r = (b.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), hw = (b.w || 4) / 2, hd = (b.d || 4) / 2;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([dx, dz]) => [b.x + dx * c - dz * s, b.z + dx * s + dz * c]);
}
function inside(plot, x, z) {
  const r = (plot.rot || 0) * Math.PI / 180, co = Math.cos(-r), si = Math.sin(-r);
  const lx = (x - plot.x) * co - (z - plot.z) * si, lz = (x - plot.x) * si + (z - plot.z) * co;
  return Math.abs(lx) <= (plot.w || 4) / 2 + 0.05 && Math.abs(lz) <= (plot.d || 4) / 2 + 0.05;
}

const KEY_RE = /^[A-Za-z][A-Za-z0-9_]{0,23}$/;
// Kunci yang tidak boleh diisi nilai sederhana: nama bawaan objek, dan isian peta yang harus berupa objek atau daftar.
const RESERVED = new Set(['constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty', 'style', 'parts', 'flagAt']);
/** Bagian-bagian gedung (parts): daftar persegi dengan letak dan ukuran berupa angka. */
const validParts = p => Array.isArray(p) && p.length >= 1 && p.length <= 40 && p.every(x => x && typeof x === 'object' && finite(x.dx, 400) && finite(x.dz, 400) && typeof x.w === 'number' && x.w > 0 && x.w <= 400 && typeof x.d === 'number' && x.d > 0 && x.d <= 400);
/** Salinan objek yang hanya berisi nilai sederhana: teks pendek, angka wajar, dan ya/tidak. */
function simple(raw, max) {
  const out = {};
  for (const [k, v] of Object.entries(raw).slice(0, max)) {
    if (!KEY_RE.test(k) || RESERVED.has(k)) continue;
    if (typeof v === 'string' && v.length <= 120) out[k] = v;
    else if (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1000) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
  }
  return out;
}
const between = (v, lo, hi) => typeof v === 'number' && v > lo && v <= hi;

/** Bangunan yang diusulkan: hanya nilai sederhana (ditambah tampilan di `style`), jenis yang boleh, ukuran yang wajar,
    dan seluruh tapaknya di dalam satu Ruang Kosong. Batas ukuran sama dengan batas di panel Mode Edit. */
export function validAdditions(add, layout) {
  if (!Array.isArray(add) || add.length < 1 || add.length > MAX_ADD) fail('usulan');
  const taken = new Set(layout.buildings.map(b => b.id)), plots = layout.buildings.filter(b => b.type === 'kosong');
  if (!plots.length) fail('tidak_ada_ruang_kosong');
  return add.map(raw => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('usulan');
    const b = simple(raw, 40);
    // Warna, model atap, teras, dan tulisan papan disimpan peta di dalam `style`; tanpa ini bangunan usulan tampil polos.
    if (raw.style && typeof raw.style === 'object' && !Array.isArray(raw.style)) b.style = simple(raw.style, 24);
    // Isian inti diperiksa pada nilai asli lalu disalin dari nilai asli itu juga, jadi yang disimpan selalu yang diperiksa.
    // Angka yang tidak wajar ditolak, bukan diam-diam diganti nilai bawaan.
    if (typeof raw.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(raw.id) || taken.has(raw.id)) fail('usulan');
    if (typeof raw.type !== 'string' || !PROPOSABLE.includes(raw.type)) fail('jenis');
    if (!finite(raw.x, 400) || !finite(raw.z, 400) || !between(raw.w, 0, 60) || !between(raw.d, 0, 60)) fail('usulan');
    if (raw.h !== undefined && !between(raw.h, 0, 60)) fail('usulan');
    if (raw.rot !== undefined && !finite(raw.rot, 360)) fail('usulan');
    if (raw.floors !== undefined && !(Number.isInteger(raw.floors) && raw.floors >= 1 && raw.floors <= 8)) fail('usulan');
    Object.assign(b, { id: raw.id, type: raw.type, x: raw.x, z: raw.z, w: raw.w, d: raw.d, h: raw.h ?? 3, rot: raw.rot ?? 0 });
    if (raw.floors !== undefined) b.floors = raw.floors; else delete b.floors;
    if (Number.isInteger(raw.no) && raw.no >= 1 && raw.no <= 999) b.no = raw.no; else delete b.no;
    for (const k of ['name', 'group', 'kind', 'desc', 'mapColor']) if (b[k] !== undefined && typeof b[k] !== 'string') delete b[k];
    for (const k of ['solid', 'label', 'sure']) if (b[k] !== undefined && typeof b[k] !== 'boolean') delete b[k];
    const pts = corners(b);
    if (!plots.some(p => pts.every(([x, z]) => inside(p, x, z)))) fail('luar_petak');
    taken.add(b.id);
    return b;
  });
}

const JALAN_LAMA = [[[0, 60], [14, 56], [26, 50]], [[-28, 48], [-28, 12], [24, 12], [24, 34], [26, 44]]];
/** Memindahkan masjid baru, jalan di depannya, dan aset halaman dari peta di repo ke peta resmi yang sudah tersimpan. */
function pasangHalamanMasjid(peta, m, repo) {
  const baru = repo.buildings.find(b => b.id === 'masjid'), sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const k of ['x', 'z', 'w', 'd', 'h', 'desc', 'src']) m[k] = baru[k];
  peta.buildings = peta.buildings.filter(b => !(b.id === 'area_0' && b.x === 26 && b.z === 44 && b.w === 6 && b.d === 18));
  JALAN_LAMA.forEach(lama => { const r = (peta.roads || []).find(j => sama(j.pts, lama)), g = repo.roads.find(j => sama(j.pts[0], lama[0]) && sama(j.pts[1], lama[1])) || repo.roads.find(j => sama(j.pts[0], lama[0]) && j.w === r?.w); if (r && g) r.pts = g.pts; });
  // Aset yang jatuh di atas bangunan buatan Mudir dilewati, begitu juga bila peta sudah hampir penuh.
  const ada = new Set(peta.buildings.map(b => b.id)), padat = peta.buildings.filter(b => b !== m && b.solid !== false && (b.w || 4) * (b.d || 4) > 6), kena = (b, x, z, jarak) => inside({ ...b, w: (b.w || 4) + jarak * 2, d: (b.d || 4) + jarak * 2 }, x, z);
  const aset = repo.buildings.filter(b => b.id.startsWith('hm_') && !ada.has(b.id) && !padat.some(p => p.type !== 'lapangan' && kena(p, b.x, b.z, 0))).slice(0, Math.max(0, LIMIT.buildings - peta.buildings.length));
  peta.buildings.push(...aset);
  peta.trees = (peta.trees || []).filter(t => ![m, ...aset].some(b => kena(b, t[0], t[1], ['masjid', 'bak', 'tanaman'].includes(b.type) ? 2.6 : 1.2)));
}

/** Letak lama gedung yang dibuat ulang dari video 26 Des 2026: [jenis, x, z, w, d, rot]. */
const TAPAK_LAMA = { ghozaly: ['gedung', 62, 8, 34, 11, 90], gazebo: ['gazebo', 47, -16, 10, 7, 90], km_masjid: ['rumah', 21, 64, 8, 6.5, 90], wudhu: ['rumah', 31, 64, 9, 6, 180] };
const JALAN_GHOZALY = [[[24, 12], [51, 12]], [[51, 30], [51, -21.5], [33, -21.5]]];
/** Memasang gazebo dan Al-Ghozaly yang baru, atau kedua kamar mandi, beserta aset di sekitarnya, bila kedua gedungnya belum diubah Mudir. */
function pasangSekitar(peta, repo) {
  const cari = (p, id) => p.buildings.find(b => b && b.id === id), sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const asli = id => { const b = cari(peta, id), [t, x, z, w, d, rot] = TAPAK_LAMA[id]; return b && b.type === t && b.x === x && b.z === z && b.w === w && b.d === d && b.rot === rot; };
  const kena = (b, x, z, jarak) => inside({ ...b, w: (b.w || 4) + jarak * 2, d: (b.d || 4) + jarak * 2 }, x, z), baru = [];
  for (const [ids, bagian] of [[['ghozaly', 'gazebo'], b => b.z < 50], [['km_masjid', 'wudhu'], b => b.z >= 50]]) {
    if (!ids.every(asli)) continue;
    for (const id of ids) { const b = cari(peta, id), r = cari(repo, id); delete b.style; for (const k of ['type', 'kind', 'x', 'z', 'w', 'd', 'h', 'rot', 'desc', 'src']) b[k] = r[k]; delete b.floors; baru.push(b); }
    if (ids[0] === 'ghozaly') {
      peta.buildings = peta.buildings.filter(b => !(b.type === 'area' && b.x === 47 && b.z === -16 && b.w === 10 && b.d === 7));
      JALAN_GHOZALY.forEach((lama, i) => { const r = (peta.roads || []).find(j => sama(j.pts, lama)), g = repo.roads.find(j => (i ? sama(j.pts.at(-1), lama.at(-1)) : j.w === 4 && sama(j.pts[0], lama[0]))); if (r && g) r.pts = g.pts; });
    } else {
      const m = cari(peta, 'hm_mejaair_1'), r = cari(repo, 'hm_mejaair_1'); if (m && r && m.x === 41.6 && m.z === 58.6) { m.x = r.x; m.z = r.z; }
      const f = (repo.fences || []).find(p => p.kind === 'seng' && p.pts[0][0] > 0); if (f && Array.isArray(peta.fences) && peta.fences.length < LIMIT.fences) peta.fences.push(f);
    }
    // Aset yang jatuh di atas bangunan buatan Mudir dilewati, begitu juga bila peta sudah hampir penuh.
    const ada = new Set(peta.buildings.map(b => b.id)), padat = peta.buildings.filter(b => !baru.includes(b) && b.solid !== false && (b.w || 4) * (b.d || 4) > 6 && b.type !== 'lapangan');
    const aset = repo.buildings.filter(b => b.id.startsWith('gz_') && bagian(b) && !ada.has(b.id) && !padat.some(p => kena(p, b.x, b.z, 0))).slice(0, Math.max(0, LIMIT.buildings - peta.buildings.length));
    peta.buildings.push(...aset); baru.push(...aset);
  }
  if (baru.length) peta.trees = (peta.trees || []).filter(t => !baru.some(b => kena(b, t[0], t[1], b.solid === false && b.type !== 'gazebo' ? 1.2 : 2.6)));
  return baru.length > 0;
}

/** Pos Security: keterangannya diperbarui dan aset di sekitarnya (id berawalan ps_) dipasang, bila posnya belum dipindah Mudir. Bentuk barunya digambar peta sendiri. */
function pasangPos(peta, repo) {
  const pos = peta.buildings.find(b => b && b.id === 'pos'), r = repo.buildings.find(b => b.id === 'pos');
  if (!pos || pos.type !== 'pos' || pos.desc === r.desc || ['x', 'z', 'w', 'd', 'rot'].some(k => pos[k] !== r[k])) return false;
  Object.assign(pos, { desc: r.desc, src: r.src });
  const kena = (b, x, z, jarak) => inside({ ...b, w: (b.w || 4) + jarak * 2, d: (b.d || 4) + jarak * 2 }, x, z), ada = new Set(peta.buildings.map(b => b.id));
  const padat = peta.buildings.filter(b => b !== pos && b.solid !== false && (b.w || 4) * (b.d || 4) > 6 && b.type !== 'lapangan');
  const aset = repo.buildings.filter(b => b.id.startsWith('ps_') && !ada.has(b.id) && !padat.some(p => kena(p, b.x, b.z, 0))).slice(0, Math.max(0, LIMIT.buildings - peta.buildings.length));
  peta.buildings.push(...aset);
  peta.trees = (peta.trees || []).filter(t => ![pos, ...aset].some(b => kena(b, t[0], t[1], b.solid === false ? 0.6 : 1.6)));
  return true;
}

/** Letak dan warna tiga motor lama di gazebo: [x, z, rot, warna]. */
const MOTOR_LAMA = [[28.7, 16.4, 168, '#23262b'], [29.9, 16.7, 175, '#9b2a2c'], [31.1, 16.5, 170, '#e3e6e8']];
/** Mengganti ketiga motor lama dengan dua matic dan dua bebek, bila ketiganya belum diubah Mudir. */
function pasangMotor(peta, repo) {
  const cari = (p, i) => p.buildings.find(b => b && b.id === 'gz_motor_' + i), lama = MOTOR_LAMA.map((_, i) => cari(peta, i + 1));
  if (!lama.every((b, i) => { const [x, z, rot, warna] = MOTOR_LAMA[i]; return b && b.type === 'motor' && !b.kind && b.x === x && b.z === z && b.rot === rot && b.style?.wall === warna; })) return false;
  lama.forEach((b, i) => Object.assign(b, cari(repo, i + 1)));
  const baru = cari(repo, 4); if (!cari(peta, 4) && peta.buildings.length < LIMIT.buildings && !peta.buildings.some(b => !lama.includes(b) && b.solid !== false && b.type !== 'gazebo' && Math.hypot(b.x - baru.x, b.z - baru.z) < 1.2)) peta.buildings.push(baru);
  return true;
}

/** Letak lama ketiga sandal hiasan masjid: di pintu (26-12-2026), lalu di tepi halaman (27-12-2026 pagi): [x, z, rot]. */
const SANDAL_LAMA = [[[25.25, 45.6, 90], [21, 45.1, 90]], [[37.2, 57.1, 0], [38.2, 59.95, 0]], [[38.6, 31.25, 180], [38.6, 29.1, 180]]];
/** Memindahkan ketiga sandal hiasan ke luar Batas Suci. Yang sudah digeser, diganti, atau dihapus Mudir dibiarkan. */
function pasangSandal(peta, repo) {
  let n = 0; SANDAL_LAMA.forEach((lama, i) => { const cari = p => p.buildings.find(b => b && b.id === 'hm_sandal_' + (i + 1)), b = cari(peta), r = cari(repo); if (b && r && b.type === 'sandal' && lama.some(([x, z, rot]) => b.x === x && b.z === z && b.rot === rot)) { b.x = r.x; b.z = r.z; n++; } }); return n > 0;
}

export function createWorld(db, root) {
  const sql = db.raw;
  sql.exec(`
    CREATE TABLE IF NOT EXISTS layouts (rev INTEGER PRIMARY KEY, layout TEXT NOT NULL, by_player INTEGER, note TEXT, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS proposals (
      id INTEGER PRIMARY KEY, by_player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, base_rev INTEGER NOT NULL,
      additions TEXT NOT NULL, note TEXT, status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'disetujui', 'ditolak')),
      decided_by INTEGER, decided_at INTEGER, reason TEXT, applied_rev INTEGER, created_at INTEGER NOT NULL
    );
  `);
  const q = {
    latest: sql.prepare('SELECT * FROM layouts ORDER BY rev DESC LIMIT 1'),
    maxRev: sql.prepare('SELECT MAX(rev) AS rev FROM layouts'),
    rev: sql.prepare('SELECT * FROM layouts WHERE rev = ?'),
    insert: sql.prepare('INSERT INTO layouts (layout, by_player, note, at) VALUES (?, ?, ?, ?) RETURNING rev'),
    history: sql.prepare(`SELECT l.rev, l.note, l.at, p.name FROM layouts l LEFT JOIN players p ON p.id = l.by_player ORDER BY l.rev DESC LIMIT 30`),
    propose: sql.prepare('INSERT INTO proposals (by_player, base_rev, additions, note, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id'),
    proposal: sql.prepare('SELECT * FROM proposals WHERE id = ?'),
    list: sql.prepare(`SELECT pr.*, p.name, p.username FROM proposals pr JOIN players p ON p.id = pr.by_player WHERE pr.status = ? ORDER BY pr.created_at`),
    mine: sql.prepare('SELECT * FROM proposals WHERE by_player = ? ORDER BY created_at DESC LIMIT 20'),
    pendingBy: sql.prepare("SELECT COUNT(*) AS n FROM proposals WHERE by_player = ? AND status = 'menunggu'"),
    pendingOf: sql.prepare("SELECT id, additions FROM proposals WHERE by_player = ? AND status = 'menunggu'"),
    decide: sql.prepare('UPDATE proposals SET status = ?, decided_by = ?, decided_at = ?, reason = ?, applied_rev = ? WHERE id = ?')
  };
  if (!q.latest.get()) q.insert.get(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8'), null, 'Peta awal dari repo', Date.now());
  // Gedung Multimedia diperluas dari 18 x 9 m menjadi 24 x 13 m supaya ruangannya lega (muka gedung tetap di tempatnya). Peta resmi yang
  // sudah tersimpan di server diperbarui sekali, sebagai versi baru di riwayat; gedung yang sudah diubah Mudir dibiarkan.
  {
    const CAT = 'Gedung Multimedia diperluas', r = q.latest.get(), peta = JSON.parse(r.layout), g = (peta.buildings || []).find(b => b && b.id === 'multimedia');
    if (g && g.x === -38 && g.z === 40 && g.w === 18 && g.d === 9 && g.rot === 270 && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)) {
      Object.assign(g, { x: -40, z: 43, w: 24, d: 13 }); q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
    }
  }
  // Masjid dibuat ulang sesuai video 26 Des 2026: ukuran baru, jalan di depannya, dan aset halaman (id berawalan hm_). Dipasang sekali
  // dengan cara yang sama; bila masjidnya sudah diubah Mudir, tidak ada yang disentuh.
  {
    const CAT = 'Masjid dan halamannya diperbarui sesuai video', r = q.latest.get(), peta = JSON.parse(r.layout), m = (peta.buildings || []).find(b => b && b.id === 'masjid');
    if (m && m.x === 38 && m.z === 44 && m.w === 22 && m.d === 16 && m.rot === 90 && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)) {
      pasangHalamanMasjid(peta, m, JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')));
      q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
    }
  }
  // Gazebo, Marhalah Al-Ghozaly, serta kamar mandi dan tempat wudhu juga dibuat ulang sesuai videonya, dengan cara yang sama.
  {
    const CAT = 'Gazebo, Al-Ghozaly, dan kamar mandi diperbarui sesuai video', peta = JSON.parse(q.latest.get().layout);
    if (Array.isArray(peta.buildings) && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)
      && pasangSekitar(peta, JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')))) q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
  }
  {
    const CAT = 'Sandal masjid kembali ke depan pintu', peta = JSON.parse(q.latest.get().layout);
    if (Array.isArray(peta.buildings) && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)
      && pasangSandal(peta, JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')))) q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
  }
  {
    const CAT = 'Pos Security diperbarui sesuai video', peta = JSON.parse(q.latest.get().layout);
    if (Array.isArray(peta.buildings) && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)
      && pasangPos(peta, JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')))) q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
  }

  {
    const CAT = 'Motor diganti dua matic dan dua bebek', peta = JSON.parse(q.latest.get().layout);
    if (Array.isArray(peta.buildings) && !sql.prepare('SELECT 1 FROM layouts WHERE note = ?').get(CAT)
      && pasangMotor(peta, JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')))) q.insert.get(JSON.stringify(peta), null, CAT, Date.now());
  }

  const current = () => { const r = q.latest.get(); return { rev: r.rev, layout: JSON.parse(r.layout), at: r.at }; };
  const conflict = () => { throw Object.assign(new Error('versi'), { status: 409, code: 'versi' }); };
  const note = n => (typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, 200) : '') || null;
  const save = (layout, by, text) => q.insert.get(JSON.stringify(layout), by, text, Date.now()).rev;
  const out = p => ({ id: p.id, by: p.by_player, name: p.name, username: p.username, base: p.base_rev, additions: JSON.parse(p.additions), note: p.note,
    status: p.status, reason: p.reason, appliedRev: p.applied_rev, at: p.created_at, decidedAt: p.decided_at });

  return {
    current,
    /** Nomor versi peta resmi sekarang, tanpa membaca isinya. */
    rev: () => q.maxRev.get().rev,
    publish(by, base, layout, text) {
      if (base !== current().rev) conflict();
      return save(validLayout(layout), by, note(text) || 'Diterbitkan dari Mode Edit');
    },
    revert(by, rev) {
      const old = q.rev.get(rev);
      if (!old) throw Object.assign(new Error('tidak_ada'), { status: 404, code: 'tidak_ada' });
      return save(JSON.parse(old.layout), by, `Dikembalikan ke versi ${rev}`);
    },
    history: () => q.history.all(),
    propose(by, base, add, text) {
      const cur = current();
      if (base !== cur.rev) conflict();
      // Kiriman ulang usulan yang sama (jawaban server hilang di jalan, lalu ditekan lagi) tidak dicatat dua kali.
      const ids = Array.isArray(add) ? add.map(a => a?.id).filter(v => typeof v === 'string') : [];
      for (const p of q.pendingOf.all(by)) if (JSON.parse(p.additions).some(a => ids.includes(a.id))) return p.id;
      if (q.pendingBy.get(by).n >= 5) fail('terlalu_banyak');
      const items = validAdditions(add, cur.layout);
      return q.propose.get(by, cur.rev, JSON.stringify(items), note(text), Date.now()).id;
    },
    proposals: (status = 'menunggu') => q.list.all(status).map(out),
    mine: by => q.mine.all(by).map(p => out({ ...p, name: null, username: null })),
    decide(id, by, approve, reason) {
      const p = q.proposal.get(id);
      if (!p || p.status !== 'menunggu') throw Object.assign(new Error('tidak_ada'), { status: 404, code: 'tidak_ada' });
      let rev = null;
      if (approve) {
        // Diperiksa lagi terhadap peta resmi saat ini, karena peta bisa sudah berubah sejak usulan dikirim.
        const cur = current(), items = validAdditions(JSON.parse(p.additions), cur.layout);
        // Nomor label dipilih pengusul di petanya sendiri; di peta resmi nomor itu bisa sudah terpakai, jadi dinomori ulang.
        let no = cur.layout.buildings.reduce((m, b) => (Number.isInteger(b?.no) && b.no > m ? b.no : m), 0);
        for (const it of items) if (it.no !== undefined) it.no = ++no;
        cur.layout.buildings.push(...items);
        // Peta baru dan status usulan disimpan bersama, supaya tidak ada usulan yang terpasang tetapi masih "menunggu".
        sql.exec('BEGIN');
        try {
          rev = save(cur.layout, by, `Usulan #${p.id} disetujui`);
          q.decide.run('disetujui', by, Date.now(), note(reason), rev, id);
          sql.exec('COMMIT');
        } catch (err) { sql.exec('ROLLBACK'); throw err; }
        return { rev, proposer: p.by_player };
      }
      q.decide.run('ditolak', by, Date.now(), note(reason), null, id);
      return { rev: null, proposer: p.by_player };
    }
  };
}
