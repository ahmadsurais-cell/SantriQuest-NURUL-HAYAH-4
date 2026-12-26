/* Misi dan kuis per gedung: data, penilaian di server, poin, lencana, dan peringkat. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { effectiveRole, ROLES } from './roles.js';

export const BADGES = [
  { id: 'langkah_pertama', name: 'Langkah Pertama', desc: 'Menyelesaikan 1 misi', test: s => s.done >= 1 },
  { id: 'rajin', name: 'Santri Rajin', desc: 'Menyelesaikan 5 misi', test: s => s.done >= 5 },
  { id: 'bintang_kuis', name: 'Bintang Kuis', desc: '3 kuis dengan nilai sempurna', test: s => s.perfect >= 3 },
  { id: 'penjelajah', name: 'Penjelajah Pondok', desc: 'Mengunjungi 8 tempat', test: s => s.visited >= 8 },
  { id: 'poin_100', name: '100 Poin', desc: 'Mengumpulkan 100 poin', test: s => s.points >= 100 },
  { id: 'semua_misi', name: 'Tuntas', desc: 'Menyelesaikan semua misi yang tersedia', test: s => s.total > 0 && s.done >= s.total }
];

/** Kuis dihitung selesai bila nilai terbaiknya minimal separuh soal benar; kunjungan selesai begitu tercatat. */
export const PASS_RATIO = 0.5;
/** Poin kuis berkurang sepersepuluh untuk setiap pengulangan, paling rendah tujuh persepuluh, supaya kuis dikerjakan sungguh-sungguh sejak awal. */
export const nilaiUlang = kali => Math.max(0.7, 1 - 0.1 * kali);
/** Batas untuk misi usulan OSPEN: poin tiap misi, dan jumlah usulan yang boleh menunggu sekaligus. */
export const PROPOSAL_MAX_POINTS = 10, PROPOSAL_MAX_PENDING = 10;

/** Tempat bernomor dari sebuah layout peta. Hanya tempat bernomor dan bernama yang bisa diberi misi. */
export function placesOf(layout) {
  const map = new Map();
  for (const b of Array.isArray(layout?.buildings) ? layout.buildings : []) {
    if (!b || typeof b.id !== 'string' || !b.no || typeof b.name !== 'string' || !b.name) continue;
    const size = v => (typeof v === 'number' && v > 0 ? v : 4);
    const parts = Array.isArray(b.parts) && b.parts.length && b.parts.every(p => p && [p.dx, p.dz, p.w, p.d].every(Number.isFinite)) ? b.parts : null;
    map.set(b.id, { id: b.id, no: b.no, name: b.name, x: b.x, z: b.z, w: size(b.w), d: size(b.d), rot: Number.isFinite(b.rot) ? b.rot : 0, group: b.group || null, parts });
  }
  return map;
}

/** Tempat dari layout awal di repo (sama dengan index.html). Server memakai peta resmi terbaru; lihat app.js. */
export function loadPlaces(root) {
  return placesOf(JSON.parse(readFileSync(join(root, 'SantriQuest - NURUL HAYAH 4 - Tata Letak.json'), 'utf8')));
}

/** Jarak titik ke tepi gedung (0 bila di dalam), dengan cara yang sama seperti peta (distToBuilding). */
export function distToPlace(p, x, z) {
  const r = (p.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), co = Math.cos(-r), si = Math.sin(-r);
  let best = Infinity;
  for (const part of p.parts || [{ dx: 0, dz: 0, w: p.w, d: p.d }]) {
    const cx = p.x + part.dx * c - part.dz * s, cz = p.z + part.dx * s + part.dz * c;
    const lx = (x - cx) * co - (z - cz) * si, lz = (x - cx) * si + (z - cz) * co;
    best = Math.min(best, Math.hypot(Math.max(Math.abs(lx) - part.w / 2, 0), Math.max(Math.abs(lz) - part.d / 2, 0)));
  }
  return best;
}

export function validMission(input, places) {
  const bad = f => { throw Object.assign(new Error(f), { status: 400, code: f }); };
  if (!input || typeof input !== 'object' || Array.isArray(input)) bad('json');
  const str = (v, lo, hi, f) => { if (typeof v !== 'string') bad(f); const t = v.replace(/\s+/g, ' ').trim(); if (t.length < lo || t.length > hi) bad(f); return t; };
  const building = typeof input.building === 'string' && places.has(input.building) ? input.building : bad('gedung');
  const title = str(input.title, 3, 80, 'judul');
  const kind = input.kind === 'kuis' || input.kind === 'kunjungi' ? input.kind : bad('jenis');
  const points = Number.isInteger(input.points) && input.points >= 1 && input.points <= 100 ? input.points : bad('poin');
  const world = ['L', 'P', 'semua'].includes(input.world) ? input.world : bad('dunia');
  let questions = [];
  if (kind === 'kuis') {
    if (!Array.isArray(input.questions) || input.questions.length < 1 || input.questions.length > 20) bad('soal');
    questions = input.questions.map(q => {
      if (!q || typeof q !== 'object' || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5) bad('soal');
      const options = q.options.map(o => str(o, 1, 120, 'pilihan'));
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= options.length) bad('kunci');
      return { q: str(q.q, 1, 300, 'soal'), options, answer: q.answer };
    });
  }
  return { building, title, kind, points, world, questions };
}

const SEED = [
  { building: 'masjid', title: 'Adab di Masjid', kind: 'kuis', points: 20, world: 'semua', questions: [
    { q: 'Saat masuk masjid, kaki mana yang didahulukan?', options: ['Kaki kanan', 'Kaki kiri', 'Bebas'], answer: 0 },
    { q: 'Shalat sunnah dua rakaat saat masuk masjid sebelum duduk disebut…', options: ['Shalat Dhuha', 'Shalat Tahiyatul Masjid', 'Shalat Witir'], answer: 1 },
    { q: 'Sikap yang benar ketika berada di dalam masjid adalah…', options: ['Berbicara dengan suara keras', 'Berlari-lari', 'Menjaga ketenangan dan kebersihan'], answer: 2 },
    { q: 'Saat keluar masjid, kaki mana yang didahulukan?', options: ['Kaki kanan', 'Kaki kiri'], answer: 1 }
  ] },
  { building: 'wudhu', title: 'Fardhu Wudhu', kind: 'kuis', points: 15, world: 'semua', questions: [
    { q: 'Berapa jumlah fardhu (rukun) wudhu menurut madzhab Syafi\'i?', options: ['4', '6', '8'], answer: 1 },
    { q: 'Manakah yang termasuk fardhu wudhu?', options: ['Berkumur', 'Membasuh muka', 'Membasuh telinga'], answer: 1 },
    { q: 'Fardhu wudhu yang terakhir adalah…', options: ['Tertib', 'Membasuh kaki', 'Niat'], answer: 0 }
  ] },
  { building: 'multimedia', title: 'Dasar Informatika', kind: 'kuis', points: 20, world: 'semua', questions: [
    { q: 'Perangkat untuk memasukkan data ke komputer adalah…', options: ['Monitor', 'Keyboard', 'Speaker'], answer: 1 },
    { q: 'Satu byte terdiri dari berapa bit?', options: ['4', '8', '16'], answer: 1 },
    { q: 'Contoh perangkat lunak pengolah kata adalah…', options: ['Microsoft Word', 'Microsoft Excel', 'Paint'], answer: 0 },
    { q: 'Kata sandi yang kuat sebaiknya…', options: ['Memakai tanggal lahir', 'Campuran huruf besar, huruf kecil, angka, dan simbol', 'Sama untuk semua akun'], answer: 1 }
  ] },
  { building: 'lap_upacara', title: 'Pancasila', kind: 'kuis', points: 20, world: 'semua', questions: [
    { q: 'Bunyi sila ketiga Pancasila adalah…', options: ['Kemanusiaan yang adil dan beradab', 'Persatuan Indonesia', 'Keadilan sosial bagi seluruh rakyat Indonesia'], answer: 1 },
    { q: 'Lambang sila pertama Pancasila adalah…', options: ['Bintang', 'Rantai', 'Pohon beringin'], answer: 0 },
    { q: 'Pancasila disahkan sebagai dasar negara pada tanggal…', options: ['17 Agustus 1945', '18 Agustus 1945', '1 Juni 1945'], answer: 1 }
  ] },
  ...[['gerbang', 'Gerbang Utama'], ['masjid', 'Masjid'], ['sekolah', 'Sekolah SMP-SMA'], ['ruang_tamu', 'Ruang Tamu'], ['gazebo', 'Gazebo'], ['kedai', 'Kedai Santri']]
    .map(([building, n]) => ({ building, title: `Kenali Pondok: ${n}`, kind: 'kunjungi', points: 5, world: 'semua', questions: [] }))
];

const KUNJUNGAN = [['multimedia', 'Gedung Multimedia'], ['lap_sekolah', 'Lapangan Sekolah'], ['lap_upacara', 'Lapangan Upacara'], ['diniyah1', 'Ruang Kelas Diniyah'], ['diniyah2', 'Ruang Kelas Diniyah 2'], ['pos', 'Pos Security']];

/** `source` adalah Map tempat, atau fungsi yang mengembalikan Map tempat terbaru (mengikuti peta resmi). */
export function createMissions(db, source, mudirUsernames) {
  const current = typeof source === 'function' ? source : () => source;
  const places = { has: id => current().has(id), get: id => current().get(id) };
  const sql = db.raw;
  sql.exec(`
    CREATE TABLE IF NOT EXISTS missions (
      id INTEGER PRIMARY KEY, building TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('kuis', 'kunjungi')),
      questions TEXT NOT NULL, points INTEGER NOT NULL, world TEXT NOT NULL CHECK (world IN ('L', 'P', 'semua')),
      created_by INTEGER, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY, mission_id INTEGER NOT NULL REFERENCES missions(id), player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      correct INTEGER NOT NULL, total INTEGER NOT NULL, points INTEGER NOT NULL, at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS attempts_player ON attempts (player_id, mission_id);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
  `);
  // Kolom tambahan untuk data lama. Misi usulan OSPEN menunggu persetujuan Asatidz atau Mudir sebelum tampil:
  // status 'aktif' (tampil ke pemain), 'menunggu' (belum diperiksa), atau 'ditolak' (dikembalikan ke pengusul dengan catatan).
  const cols = sql.prepare('PRAGMA table_info(missions)').all().map(c => c.name);
  if (!cols.includes('status')) sql.exec("ALTER TABLE missions ADD COLUMN status TEXT NOT NULL DEFAULT 'aktif'");
  if (!cols.includes('reviewed_by')) sql.exec('ALTER TABLE missions ADD COLUMN reviewed_by INTEGER');
  if (!cols.includes('review_note')) sql.exec('ALTER TABLE missions ADD COLUMN review_note TEXT');
  if (!sql.prepare("SELECT 1 FROM meta WHERE key = 'seeded'").get()) {
    const now = Date.now(), ins = sql.prepare('INSERT INTO missions (building, title, kind, questions, points, world, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)');
    for (const m of SEED) if (places.has(m.building)) ins.run(m.building, m.title, m.kind, JSON.stringify(m.questions), m.points, m.world, now, now);
    sql.prepare("INSERT INTO meta (key, value) VALUES ('seeded', '1')").run();
  }
  // Kunjungan tambahan (26 Des 2026), supaya lencana Penjelajah Pondok bisa didapat. Ditambahkan sekali saja, juga untuk server yang datanya sudah ada.
  if (!sql.prepare("SELECT 1 FROM meta WHERE key = 'kunjungan2'").get()) {
    const now = Date.now(), ada = sql.prepare("SELECT 1 FROM missions WHERE building = ? AND kind = 'kunjungi'"), ins = sql.prepare("INSERT INTO missions (building, title, kind, questions, points, world, created_by, created_at, updated_at) VALUES (?, ?, 'kunjungi', '[]', 5, 'semua', NULL, ?, ?)");
    for (const [b, n] of KUNJUNGAN) if (places.has(b) && !ada.get(b)) ins.run(b, `Kenali Pondok: ${n}`, now, now);
    sql.prepare("INSERT INTO meta (key, value) VALUES ('kunjungan2', '1')").run();
  }
  const q = {
    active: sql.prepare("SELECT * FROM missions WHERE active = 1 AND status = 'aktif' ORDER BY building, id"),
    pending: sql.prepare(`SELECT m.*, p.name AS author FROM missions m LEFT JOIN players p ON p.id = m.created_by
      WHERE m.active = 1 AND m.status = 'menunggu' ORDER BY m.updated_at, m.id`),
    byAuthor: sql.prepare('SELECT * FROM missions WHERE active = 1 AND created_by = ? ORDER BY id DESC'),
    pendingBy: sql.prepare("SELECT COUNT(*) AS n FROM missions WHERE active = 1 AND created_by = ? AND status = 'menunggu'"),
    review: sql.prepare('UPDATE missions SET status = ?, reviewed_by = ?, review_note = ?, updated_at = ? WHERE id = ? RETURNING *'),
    one: sql.prepare('SELECT * FROM missions WHERE id = ?'),
    insert: sql.prepare('INSERT INTO missions (building, title, kind, questions, points, world, created_by, created_at, updated_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *'),
    update: sql.prepare('UPDATE missions SET building = ?, title = ?, kind = ?, questions = ?, points = ?, world = ?, updated_at = ?, status = COALESCE(?, status) WHERE id = ? RETURNING *'),
    retire: sql.prepare('UPDATE missions SET active = 0, updated_at = ? WHERE id = ?'),
    attempt: sql.prepare('INSERT INTO attempts (mission_id, player_id, correct, total, points, at) VALUES (?, ?, ?, ?, ?, ?)'),
    best: sql.prepare('SELECT MAX(points) AS points, MAX(correct * 1.0 / total) AS ratio, MAX(at) AS last, COUNT(*) AS kali FROM attempts WHERE player_id = ? AND mission_id = ?'),
    bestAll: sql.prepare(`SELECT a.player_id, a.mission_id, MAX(a.points) AS points, MAX(a.correct = a.total) AS perfect,
        MAX(a.correct * 1.0 / MAX(a.total, 1)) AS ratio, m.kind, m.building
      FROM attempts a JOIN missions m ON m.id = a.mission_id WHERE m.active = 1 AND m.status = 'aktif' GROUP BY a.player_id, a.mission_id`),
    mine: sql.prepare(`SELECT a.correct, a.total, a.points, a.at, m.title, m.kind, m.building FROM attempts a JOIN missions m ON m.id = a.mission_id WHERE a.player_id = ? ORDER BY a.at`),
    results: sql.prepare(`SELECT a.player_id, p.name, p.username, MAX(a.correct) AS correct, MAX(a.total) AS total, MAX(a.points) AS points, COUNT(*) AS tries, MAX(a.at) AS last
      FROM attempts a JOIN players p ON p.id = a.player_id WHERE a.mission_id = ? GROUP BY a.player_id ORDER BY points DESC, lower(p.name)`)
  };
  const parse = m => m && { ...m, questions: JSON.parse(m.questions) };

  function stats(playerId, rows = q.bestAll.all()) {
    const s = { points: 0, done: 0, total: 0, perfect: 0, visited: 0, places: new Set(), finished: new Set() };
    for (const r of rows) if (r.player_id === playerId) {
      s.points += r.points;
      // Sekadar mencoba belum berarti selesai: kuis harus mencapai batas lulus.
      if (r.kind === 'kunjungi' || r.ratio >= PASS_RATIO) { s.done++; s.finished.add(r.mission_id); }
      if (r.kind === 'kuis' && r.perfect) s.perfect++;
      if (r.kind === 'kunjungi') s.places.add(r.building);
    }
    s.visited = s.places.size;
    return s;
  }
  const badges = s => BADGES.filter(b => b.test(s)).map(({ id, name, desc }) => ({ id, name, desc }));
  const forWorld = (m, w) => m.world === 'semua' || w.includes(m.world);
  /** Misi untuk layar kelola: nama tempatnya, dan apakah tempat itu masih ada di peta resmi. */
  const decorate = m => ({ ...m, place: places.get(m.building)?.name ?? 'Tempat sudah tidak ada di peta', missing: !places.has(m.building) });

  return {
    /** Misi untuk pemain, tanpa kunci jawaban. */
    list(player, me, building) {
      // Misi yang tempatnya sudah tidak ada di peta resmi tidak ditawarkan ke pemain; pembuatnya masih melihatnya di Kelola misi.
      return q.active.all().map(parse).filter(m => places.has(m.building) && forWorld(m, me.worlds) && (!building || m.building === building)).map(m => {
        const b = q.best.get(player.id, m.id);
        // `own`: misi buatan pemain ini sendiri. Pembuat boleh melihat soalnya, tetapi tidak mendapat poin darinya.
        return { id: m.id, building: m.building, place: places.get(m.building)?.name ?? m.building, title: m.title, kind: m.kind, points: m.points, world: m.world, own: m.created_by === player.id,
          questions: m.questions.map(x => ({ q: x.q, options: x.options })),
          best: b.last ? { points: b.points, ratio: b.ratio } : null };
      });
    },
    get: id => parse(q.one.get(id)),
    answer(player, mission, answers) {
      const total = mission.questions.length;
      const correct = mission.questions.reduce((n, x, i) => n + (answers[i] === x.answer ? 1 : 0), 0);
      const lama = q.best.get(player.id, mission.id), before = lama.points ?? 0;
      const points = Math.round(mission.points * correct / total * nilaiUlang(lama.kali));
      q.attempt.run(mission.id, player.id, correct, total, points, Date.now());
      // Kunci hanya dibuka untuk soal yang sudah dijawab benar. Soal yang salah cukup ditandai,
      // supaya kuis yang diulang tetap dikerjakan sendiri, bukan disalin dari kunci percobaan sebelumnya.
      const marks = mission.questions.map((x, i) => answers[i] === x.answer);
      return { correct, total, points, gained: Math.max(0, points - before), marks, key: mission.questions.map((x, i) => (marks[i] ? x.answer : null)) };
    },
    visit(player, mission) {
      const before = q.best.get(player.id, mission.id).points;
      if (before != null) return { points: before, gained: 0, already: true };
      q.attempt.run(mission.id, player.id, 1, 1, mission.points, Date.now());
      return { points: mission.points, gained: mission.points };
    },
    lastAttempt(player, mission) { return q.best.get(player.id, mission.id).last ?? 0; },
    achievements(player, me) { const s = stats(player.id); if (me) s.total = q.active.all().filter(m => places.has(m.building) && forWorld(m, me.worlds) && m.created_by !== player.id).length; return { points: s.points, done: s.done, badges: badges(s), finished: [...s.finished] }; },
    /** Peringkat satu dunia: santri dan OSPEN yang sisinya dunia itu. */
    leaderboard(world, playerId) {
      const rows = q.bestAll.all();
      const list = db.players().filter(p => {
        const role = effectiveRole(p, mudirUsernames);
        return (role === 'santri' || role === 'ospen') && (p.side_override ?? p.side) === world && (!p.hide_rank || p.id === playerId);
      }).map(p => { const s = stats(p.id, rows); return { id: p.id, hidden: !!p.hide_rank, name: p.name, roleLabel: ROLES[effectiveRole(p, mudirUsernames)].label, points: s.points, badges: badges(s).length }; })
        .filter(x => x.points > 0).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, 'id'));
      // Pemain yang menyembunyikan nama tetap melihat poinnya sendiri, tetapi tidak muncul di daftar orang lain.
      const shown = list.filter(x => !x.hidden);
      const mine = list.find(x => x.id === playerId);
      const rank = shown.findIndex(x => x.id === playerId);
      return { top: shown.slice(0, 20).map((x, i) => ({ rank: i + 1, ...x })), mine: mine ? { rank: rank >= 0 ? rank + 1 : null, ...mine } : null };
    },
    // Untuk Asatidz dan Mudir.
    all: () => q.active.all().map(parse).map(decorate),
    create(by, m, status = 'aktif') { const now = Date.now(); return parse(q.insert.get(m.building, m.title, m.kind, JSON.stringify(m.questions), m.points, m.world, by, now, now, status)); },
    /** `status` null berarti statusnya tetap; pengusul yang mengubah usulannya mengirim 'menunggu' supaya diperiksa lagi. */
    update(id, m, status = null) { return parse(q.update.get(m.building, m.title, m.kind, JSON.stringify(m.questions), m.points, m.world, Date.now(), status, id)); },
    // Usulan misi dari OSPEN.
    pending: () => q.pending.all().map(parse).map(decorate),
    byAuthor: playerId => q.byAuthor.all(playerId).map(parse).map(decorate),
    pendingCount: playerId => q.pendingBy.get(playerId).n,
    review(id, by, approve, note) { return parse(q.review.get(approve ? 'aktif' : 'ditolak', by, note || null, Date.now(), id)); },
    retire(id) { q.retire.run(Date.now(), id); },
    results: id => q.results.all(id),
    /** Semua jawaban dan kunjungan seorang pemain, untuk fitur Unduh dataku. */
    attemptsOf: playerId => q.mine.all(playerId).map(a => ({ ...a, place: places.get(a.building)?.name ?? a.building }))
  };
}
