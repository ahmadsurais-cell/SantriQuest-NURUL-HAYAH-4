import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { distToPlace, loadPlaces } from '../src/missions.js';

let server, base, db, rt;
before(async () => {
  server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  const config = loadConfig({ PUBLIC_URL: base, DB_PATH: ':memory:' });
  db = openDb(':memory:'); rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
});
after(() => { rt.close(); server.close(); db.close(); });

function account(name, role, side) {
  const p = db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role, side });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  return { cookie: `sq_sesi=${t}`, id: p.id };
}
const get = async (path, a) => { const r = await fetch(base + path, { headers: { cookie: a.cookie } }); return { status: r.status, body: await r.json() }; };
const post = async (path, a, body = {}) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };
const find = (list, title) => list.find(m => m.title === title);

test('contoh misi ada dan kunci jawaban tidak ikut terkirim', async () => {
  const s = account('Fahri', 'santri', 'L');
  const { body } = await get('/api/misi', s);
  const adab = find(body.missions, 'Adab di Masjid');
  assert.equal(adab.building, 'masjid'); assert.equal(adab.place, 'Masjid NURUL HAYAH 4');
  assert.equal(adab.questions.length, 4);
  assert.ok(!JSON.stringify(body).includes('"answer"'));
  assert.equal((await get('/api/misi?gedung=wudhu', s)).body.missions.length, 1);
  assert.equal((await get('/api/misi', account('Tamu', null, null))).status, 403);
});

test('kuis dinilai di server, poin terbaik yang dihitung', async () => {
  const s = account('Andra', 'santri', 'L');
  const ms = (await get('/api/misi', s)).body.missions;
  const adab = find(ms, 'Adab di Masjid'), info = find(ms, 'Dasar Informatika');
  const r1 = await post(`/api/misi/${adab.id}/jawab`, s, { answers: [0, 1, 2, 1] });
  assert.deepEqual([r1.body.correct, r1.body.total, r1.body.points, r1.body.gained], [4, 4, 20, 20]);
  assert.deepEqual(r1.body.key, [0, 1, 2, 1]);
  assert.equal((await post(`/api/misi/${adab.id}/jawab`, s, { answers: [0, 0, 0, 0] })).status, 429);
  assert.equal((await post(`/api/misi/${info.id}/jawab`, s, { answers: [1, 1] })).status, 400);
  const r2 = await post(`/api/misi/${info.id}/jawab`, s, { answers: [1, 1, 0, null] });
  assert.deepEqual([r2.body.correct, r2.body.points, r2.body.gained], [3, 15, 15]);
  const ach = (await get('/api/prestasi', s)).body;
  assert.equal(ach.points, 35); assert.equal(ach.done, 2);
  assert.ok(ach.badges.some(b => b.id === 'langkah_pertama'));
  const again = find((await get('/api/misi', s)).body.missions, 'Adab di Masjid');
  assert.deepEqual(again.best, { points: 20, ratio: 1 });
});

test('misi kunjungan butuh pemain berada di dekat tempat itu', async () => {
  const s = account('Hani', 'santri', 'P');
  const gate = find((await get('/api/misi', s)).body.missions, 'Kenali Pondok: Gerbang Utama');
  assert.equal((await post(`/api/misi/${gate.id}/kunjungi`, s)).body.error, 'jauh');
  const far = new WebSocket(`ws://${base.slice(7)}/ws?dunia=P&x=0&z=0`, { headers: { cookie: s.cookie } });
  await new Promise(r => far.onopen = r);
  assert.equal((await post(`/api/misi/${gate.id}/kunjungi`, s)).body.error, 'jauh');
  far.send(JSON.stringify({ t: 'gerak', x: 2, z: 72, d: 0, m: 0 }));
  await new Promise(r => setTimeout(r, 100));
  assert.equal((await post(`/api/misi/${gate.id}/kunjungi`, s)).body.error, 'lompat', 'pindah langsung belum dihitung berkunjung');
  for (const z of [66, 60, 66, 72]) far.send(JSON.stringify({ t: 'gerak', x: 2, z, d: 0, m: 1 }));
  await new Promise(r => setTimeout(r, 100));
  const ok = await post(`/api/misi/${gate.id}/kunjungi`, s);
  assert.equal(ok.body.gained, 5);
  assert.equal((await post(`/api/misi/${gate.id}/kunjungi`, s)).body.already, true);
  far.close();
});

test('Asatidz membuat, mengubah, melihat hasil, dan menghapus misi', async () => {
  const u = account('UstadzAde', 'guru', 'L'), s = account('Nadin', 'santri', 'P'), l = account('Ucup', 'santri', 'L');
  assert.equal((await post('/api/kelola/misi', s, {})).status, 403);
  assert.equal((await post('/api/kelola/misi', u, { building: 'tidak-ada', title: 'X', kind: 'kuis', points: 5, world: 'P' })).body.error, 'gedung');
  assert.equal((await post('/api/kelola/misi', u, { building: 'fatimah', title: 'Kuis Putri', kind: 'kuis', points: 10, world: 'P', questions: [{ q: 'Dua tambah dua?', options: ['3', '4'], answer: 5 }] })).body.error, 'kunci');
  const made = (await post('/api/kelola/misi', u, { building: 'fatimah', title: 'Kuis Putri', kind: 'kuis', points: 10, world: 'P', questions: [{ q: 'Dua tambah dua?', options: ['3', '4'], answer: 1 }] })).body;
  assert.equal(made.created_by, u.id);
  assert.ok(find((await get('/api/misi', s)).body.missions, 'Kuis Putri'));
  assert.ok(!find((await get('/api/misi', l)).body.missions, 'Kuis Putri'));
  await post(`/api/misi/${made.id}/jawab`, s, { answers: [1] });
  const hasil = (await get(`/api/kelola/misi/${made.id}/hasil`, u)).body;
  assert.equal(hasil.results[0].name, 'Nadin'); assert.equal(hasil.results[0].points, 10);
  assert.equal((await get(`/api/kelola/misi/${made.id}/hasil`, s)).status, 403);
  const changed = (await post(`/api/kelola/misi/${made.id}`, u, { building: 'fatimah', title: 'Kuis Putri 2', kind: 'kuis', points: 12, world: 'P', questions: [{ q: 'Tiga tambah dua?', options: ['5', '6'], answer: 0 }] })).body;
  assert.equal(changed.title, 'Kuis Putri 2');
  assert.equal((await post(`/api/kelola/misi/${made.id}/hapus`, u)).status, 200);
  assert.ok(!find((await get('/api/misi', s)).body.missions, 'Kuis Putri 2'));
  assert.ok((await get('/api/kelola/misi', u)).body.missions.every(m => m.id !== made.id));
});

test('peringkat per dunia hanya santri dan OSPEN', async () => {
  const u = account('UstadzUmar', 'guru', 'L'), s = account('Salman', 'santri', 'L');
  const top = (await get('/api/peringkat?dunia=L', s)).body;
  assert.equal(top.world, 'L');
  assert.ok(top.top.some(x => x.name === 'Andra' && x.points === 35));
  assert.ok(top.top.every(x => x.roleLabel === 'Santri' || x.roleLabel === 'OSPEN'));
  assert.ok(!top.top.some(x => x.name === 'Hani'));
  assert.equal(top.mine, null);
  assert.equal((await get('/api/peringkat?dunia=P', s)).status, 403);
  assert.ok((await get('/api/peringkat?dunia=P', u)).body.top.some(x => x.name === 'Hani'));
});

test('jarak ke gedung memperhitungkan ukuran', () => {
  const places = loadPlaces(new URL('../..', import.meta.url).pathname);
  const masjid = places.get('masjid');
  assert.equal(distToPlace(masjid, masjid.x, masjid.z), 0);
  // Masjid diputar 90 derajat: lebarnya membentang di sumbu z.
  if (!masjid.parts) assert.ok(Math.abs(distToPlace(masjid, masjid.x, masjid.z + masjid.w / 2 + 3) - 3) < 1e-9);
  assert.ok(distToPlace(places.get('gerbang'), 0, -74) > 100);
  assert.ok(!places.has('area_0'));
});

test('kuis dikerjakan di tempatnya, semua lencana bisa didapat, dan halaman peta dimampatkan', async () => {
  const s = account('Zahra', 'santri', 'P'), ms = (await get('/api/misi', s)).body.missions, adab = find(ms, 'Adab di Masjid');
  const jauh = new WebSocket(`ws://${base.slice(7)}/ws?dunia=P&x=84&z=-76`, { headers: { cookie: s.cookie } }); await new Promise(r => jauh.onopen = r);
  assert.equal((await post(`/api/misi/${adab.id}/jawab`, s, { answers: [0, 1, 2, 1] })).body.error, 'jauh'); jauh.close();
  assert.ok(new Set(ms.filter(m => m.kind === 'kunjungi').map(m => m.building)).size >= 8, 'Penjelajah Pondok butuh 8 tempat'); assert.ok(ms.reduce((n, m) => n + m.points, 0) >= 100 && ms.filter(m => m.kind === 'kuis').length >= 3);
  const r = await fetch(base + '/web/misi.js', { headers: { 'accept-encoding': 'gzip' } }); assert.equal(r.headers.get('content-encoding'), 'gzip'); assert.match(await r.text(), /Misi, kuis/); assert.equal((await fetch(base + '/web/misi.js', { headers: { 'accept-encoding': 'identity' } })).headers.get('content-encoding'), null);
});
