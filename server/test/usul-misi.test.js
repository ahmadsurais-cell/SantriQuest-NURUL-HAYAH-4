/* Usulan misi dari OSPEN: diperiksa Asatidz atau Mudir sebelum tampil, hanya untuk dunianya sendiri,
   poinnya kecil, dan pembuat misi tidak mendapat poin dari misinya sendiri. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { createMissions, loadPlaces } from '../src/missions.js';

let server, host, base, db, rt;
before(async () => {
  server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  host = `127.0.0.1:${server.address().port}`; base = `http://${host}`;
  const config = loadConfig({ PUBLIC_URL: base, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
  db = openDb(':memory:'); rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
});
after(() => { rt.close(); server.close(); db.close(); });

function account(name, role, side) {
  const p = db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role, side });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  return { cookie: `sq_sesi=${t}`, id: p.id, name };
}
const get = async (path, a) => { const r = await fetch(base + path, { headers: { cookie: a.cookie } }); return { status: r.status, body: await r.json().catch(() => null) }; };
const post = async (path, a, body = {}) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const wait = ms => new Promise(r => setTimeout(r, ms));
function listen(a, dunia) {
  const ws = new WebSocket(`ws://${host}/ws?dunia=${dunia}`, { headers: { cookie: a.cookie } });
  ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data));
  ws.ready = new Promise(r => ws.onopen = r);
  return ws;
}
const kuis = (extra = {}) => ({ building: 'masjid', title: 'Rukun Shalat', kind: 'kuis', points: 10, world: 'L',
  questions: [{ q: 'Rukun shalat yang pertama adalah…', options: ['Niat', 'Takbiratul ihram', 'Salam'], answer: 0 }], ...extra });
const titles = async who => (await get('/api/misi', who)).body.missions.map(m => m.title);

let ospen, ospenPutri, ustadz, mudir, santri, usul;
test('OSPEN mengusulkan misi: belum tampil ke santri, dan pemeriksa diberi tahu', async () => {
  ospen = account('Ridwan', 'ospen', 'L'); ospenPutri = account('Hani', 'ospen', 'P');
  ustadz = account('UstadzAde', 'guru', 'L'); mudir = account('Abi', 'guru', 'L'); santri = account('Fahri', 'santri', 'L');
  assert.ok((await get('/api/saya', ospen)).body.can.includes('usul_misi'));
  assert.ok(!(await get('/api/saya', ospen)).body.can.includes('buat_misi'));
  assert.equal((await post('/api/kelola/misi', santri, kuis())).status, 403);
  assert.equal((await get('/api/kelola/misi', santri)).status, 403);
  const ws = listen(ustadz, 'L'); await ws.ready;
  const made = await post('/api/kelola/misi', ospen, kuis());
  assert.equal(made.status, 200); assert.equal(made.body.status, 'menunggu'); assert.equal(made.body.created_by, ospen.id);
  usul = made.body;
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'info' && /Usulan misi baru dari Ridwan: "Rukun Shalat"/.test(m.teks)));
  ws.close();
  assert.ok(!(await titles(santri)).includes('Rukun Shalat'), 'usulan belum tampil ke santri');
  assert.ok(!(await titles(ustadz)).includes('Rukun Shalat'), 'usulan juga belum tampil di peta untuk ustadz');
  assert.equal((await post(`/api/misi/${usul.id}/jawab`, santri, { answers: [0] })).status, 404, 'usulan tidak bisa dijawab lewat alamat langsung');
});

test('batas usulan OSPEN: dunianya sendiri, poin kecil, dan jumlah yang menunggu', async () => {
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ world: 'P' }))).body.error, 'dunia_sendiri');
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ world: 'semua' }))).body.error, 'dunia_sendiri');
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ points: 11 }))).body.error, 'poin_terbatas');
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ title: 'x' }))).body.error, 'judul');
  assert.equal((await post('/api/kelola/misi', ospenPutri, kuis({ world: 'P', title: 'Kuis Putri' }))).status, 200);
  for (let i = 2; i <= 10; i++) assert.equal((await post('/api/kelola/misi', ospen, kuis({ title: `Usulan ke-${i}` }))).status, 200);
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ title: 'Usulan ke-11' }))).body.error, 'terlalu_banyak');
  // Asatidz dan Mudir tidak dibatasi.
  assert.equal((await post('/api/kelola/misi', ustadz, kuis({ title: 'Kuis Ustadz', world: 'semua', points: 50 }))).body.status, 'aktif');
});

test('daftar kelola: OSPEN hanya melihat usulannya sendiri, pemeriksa melihat semua usulan', async () => {
  const mine = (await get('/api/kelola/misi', ospen)).body;
  assert.equal(mine.missions.length, 10); assert.ok(mine.missions.every(m => m.created_by === ospen.id));
  assert.deepEqual(mine.limited, { world: 'L', maxPoints: 10 }); assert.deepEqual(mine.pending, []);
  const all = (await get('/api/kelola/misi', ustadz)).body;
  assert.equal(all.pending.length, 11); assert.equal(all.limited, undefined);
  const p = all.pending.find(m => m.id === usul.id);
  assert.deepEqual([p.author, p.place, p.questions[0].answer], ['Ridwan', 'Masjid NURUL HAYAH 4', 0]);
  assert.ok(all.missions.every(m => m.status === 'aktif') && all.missions.some(m => m.title === 'Kuis Ustadz'));
  // Nilai tetap hanya untuk Asatidz dan Mudir.
  assert.equal((await get(`/api/kelola/misi/${usul.id}/hasil`, ospen)).status, 403);
});

test('OSPEN tidak bisa memutuskan, dan tidak bisa menyentuh usulan orang lain', async () => {
  const putri = (await get('/api/kelola/misi', ospenPutri)).body.missions[0];
  assert.equal((await post(`/api/kelola/misi/${usul.id}/setujui`, ospen)).status, 403);
  assert.equal((await post(`/api/kelola/misi/${usul.id}/setujui`, santri)).status, 403);
  assert.equal((await post(`/api/kelola/misi/${putri.id}`, ospen, kuis())).status, 404);
  assert.equal((await post(`/api/kelola/misi/${putri.id}/hapus`, ospen)).status, 404);
  assert.equal((await post(`/api/kelola/misi/${putri.id}/setujui`, ospen)).status, 404);
  const seed = (await get('/api/kelola/misi', ustadz)).body.missions.find(m => m.title === 'Adab di Masjid');
  assert.equal((await post(`/api/kelola/misi/${seed.id}/hapus`, ospen)).status, 404);
  assert.equal((await post(`/api/kelola/misi/${seed.id}`, ospen, kuis())).status, 404);
});

test('ustadz menolak dengan alasan, OSPEN memperbaiki, lalu Mudir menyetujui', async () => {
  const ws = listen(ospen, 'L'); await ws.ready;
  const no = await post(`/api/kelola/misi/${usul.id}/tolak`, ustadz, { alasan: '  Pilihan jawabannya   kurang jelas ' });
  assert.deepEqual([no.body.status, no.body.review_note, no.body.reviewed_by], ['ditolak', 'Pilihan jawabannya kurang jelas', ustadz.id]);
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'info' && /belum disetujui UstadzAde: Pilihan jawabannya kurang jelas/.test(m.teks)));
  assert.equal((await post(`/api/kelola/misi/${usul.id}/setujui`, mudir)).body.error, 'sudah_diputuskan');
  assert.equal((await get('/api/kelola/misi', ospen)).body.missions.find(m => m.id === usul.id).review_note, 'Pilihan jawabannya kurang jelas');
  // Mengubah usulan yang ditolak mengembalikannya ke antrean; batasnya tetap berlaku.
  assert.equal((await post(`/api/kelola/misi/${usul.id}`, ospen, kuis({ points: 20 }))).body.error, 'poin_terbatas');
  const fixed = await post(`/api/kelola/misi/${usul.id}`, ospen, kuis({ title: 'Rukun Shalat (perbaikan)', points: 8 }));
  assert.deepEqual([fixed.body.status, fixed.body.title], ['menunggu', 'Rukun Shalat (perbaikan)']);
  // Pemeriksa boleh merapikan usulan sebelum menyetujuinya; statusnya tidak berubah karena itu.
  const tidy = await post(`/api/kelola/misi/${usul.id}`, ustadz, kuis({ title: 'Rukun Shalat', points: 8 }));
  assert.equal(tidy.body.status, 'menunggu');
  const ok = await post(`/api/kelola/misi/${usul.id}/setujui`, mudir);
  assert.deepEqual([ok.body.status, ok.body.reviewed_by], ['aktif', mudir.id]);
  await wait(100);
  assert.ok(ws.got.some(m => m.t === 'info' && /"Rukun Shalat" disetujui Abi/.test(m.teks)));
  ws.close();
  assert.ok((await titles(santri)).includes('Rukun Shalat'));
  assert.ok(!(await titles(account('Karina', 'santri', 'P'))).includes('Rukun Shalat'), 'misi putra tidak tampil di dunia putri');
});

test('usulan yang sudah disetujui terkunci bagi pengusulnya; yang belum boleh dihapus', async () => {
  assert.equal((await post(`/api/kelola/misi/${usul.id}`, ospen, kuis({ title: 'Diubah lagi' }))).body.error, 'sudah_disetujui');
  assert.equal((await post(`/api/kelola/misi/${usul.id}/hapus`, ospen)).body.error, 'sudah_disetujui');
  const lain = (await get('/api/kelola/misi', ospen)).body.missions.find(m => m.status === 'menunggu');
  assert.equal((await post(`/api/kelola/misi/${lain.id}/hapus`, ospen)).status, 200);
  assert.ok(!(await get('/api/kelola/misi', ospen)).body.missions.some(m => m.id === lain.id));
  // Setelah berkurang satu, OSPEN bisa mengusulkan lagi.
  assert.equal((await post('/api/kelola/misi', ospen, kuis({ title: 'Usulan pengganti' }))).status, 200);
});

test('pembuat misi tidak mendapat poin dari misinya sendiri', async () => {
  const list = (await get('/api/misi', ospen)).body.missions;
  const own = list.find(m => m.id === usul.id);
  assert.equal(own.own, true); assert.equal(list.find(m => m.title === 'Adab di Masjid').own, false);
  assert.equal((await post(`/api/misi/${usul.id}/jawab`, ospen, { answers: [0] })).body.error, 'misi_sendiri');
  assert.equal((await get('/api/prestasi', ospen)).body.points, 0);
  // Santri lain mengerjakannya seperti biasa.
  const r = await post(`/api/misi/${usul.id}/jawab`, santri, { answers: [0] });
  assert.deepEqual([r.body.correct, r.body.points], [1, 8]);
  // Berlaku juga untuk Asatidz dan untuk misi kunjungan.
  const milikUstadz = (await get('/api/kelola/misi', ustadz)).body.missions.find(m => m.title === 'Kuis Ustadz');
  assert.equal((await post(`/api/misi/${milikUstadz.id}/jawab`, ustadz, { answers: [0] })).body.error, 'misi_sendiri');
  const visit = await post('/api/kelola/misi', ustadz, { building: 'gerbang', title: 'Kunjungi Gerbang', kind: 'kunjungi', points: 5, world: 'semua' });
  assert.equal((await post(`/api/misi/${visit.body.id}/kunjungi`, ustadz)).body.error, 'misi_sendiri');
});

test('basis data lama (tanpa kolom status) dipakai terus: misinya tetap tampil', () => {
  const old = openDb(':memory:');
  old.raw.exec(`CREATE TABLE missions (
      id INTEGER PRIMARY KEY, building TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('kuis', 'kunjungi')),
      questions TEXT NOT NULL, points INTEGER NOT NULL, world TEXT NOT NULL CHECK (world IN ('L', 'P', 'semua')),
      created_by INTEGER, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
    INSERT INTO missions (building, title, kind, questions, points, world, created_by, created_at, updated_at) VALUES ('masjid', 'Misi Lama', 'kunjungi', '[]', 5, 'semua', NULL, 1, 1);
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT); INSERT INTO meta VALUES ('seeded', '1');`);
  const places = loadPlaces(new URL('../..', import.meta.url).pathname);
  const m = createMissions(old, places, new Set());
  assert.deepEqual(m.all().filter(x => x.building === 'masjid').map(x => [x.title, x.status]), [['Misi Lama', 'aktif']]); const n = m.all().length; assert.ok(m.all().every(x => x.kind === 'kunjungi') && new Set(m.all().map(x => x.building)).size >= 7, 'kunjungan tambahan ikut masuk ke data lama');
  assert.equal(createMissions(old, places, new Set()).all().length, n, 'dan hanya sekali');
  createMissions(old, places, new Set());   // dijalankan lagi (server dinyalakan ulang): tidak boleh gagal
  old.close();
});
