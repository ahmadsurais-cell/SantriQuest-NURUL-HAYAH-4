import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { filterChat } from '../src/privacy.js';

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
const get = async (path, a) => { const r = await fetch(base + path, { headers: { cookie: a.cookie } }); return { status: r.status, headers: r.headers, body: await r.json() }; };
const post = async (path, a, body = {}) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, headers: r.headers, body: await r.json() }; };
function join(a, dunia = 'L') {
  const ws = new WebSocket(`${base.replace('http', 'ws')}/ws?dunia=${dunia}`, { headers: { cookie: a.cookie } });
  ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data));
  ws.ready = new Promise(r => ws.onopen = r);
  ws.say = o => ws.send(JSON.stringify(o));
  return ws;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

test('saringan obrolan', () => {
  assert.equal(filterChat('dasar Anjing!', 1).text, 'dasar ******!');
  assert.equal(filterChat('ke pantai sambil makan cokelat, masuk kelas', 1).changed, false);
  assert.equal(filterChat('wa aku 0812-3456-7890 ya', 1).text, 'wa aku [nomor disembunyikan] ya');
  assert.equal(filterChat('email: fahri.santri@gmail.com', 1).text, 'email: [email disembunyikan]');
  assert.equal(filterChat('buka https://contoh.com/x sekarang', 1).text, 'buka [tautan disembunyikan] sekarang');
  assert.equal(filterChat('materi di nurulhayah.com/kelas7', 4).changed, false);
  assert.equal(filterChat('Pancasila disahkan 18 Agustus 1945', 1).changed, false);
});

test('pesan disamarkan untuk semua orang, dan pengirim diberi tahu', async () => {
  const a = account('Fahri', 'santri', 'L'), b = account('Andra', 'santri', 'L');
  const wa = join(a), wb = join(b); await wa.ready; await wb.ready; await wait(100);
  wa.say({ t: 'obrol', teks: 'nomorku 081234567890, dasar bego' });
  await wait(200);
  const m = wb.got.find(x => x.t === 'obrol');
  assert.equal(m.teks, 'nomorku [nomor disembunyikan], dasar ****');
  assert.ok(wa.got.some(x => x.t === 'info' && /disamarkan/.test(x.teks)));
  wa.close(); wb.close();
});

test('lapor pesan ke moderator, juga yang masuk belakangan', async () => {
  const a = account('Ucup', 'santri', 'L'), b = account('Salman', 'santri', 'L'), o = account('Ridwan', 'ospen', 'L');
  const wa = join(a), wb = join(b); await wa.ready; await wb.ready; await wait(100);
  wa.say({ t: 'obrol', teks: 'pesan yang mengganggu' });
  await wait(200);
  const msg = wb.got.find(x => x.t === 'obrol' && x.teks === 'pesan yang mengganggu');
  wb.say({ t: 'lapor', id: msg.id, at: msg.at });
  await wait(150);
  assert.ok(wb.got.some(x => x.t === 'info' && /belum ada moderator/.test(x.teks)));
  const wo = join(o); await wo.ready; await wait(200);
  const rep = wo.got.find(x => x.t === 'laporan');
  assert.equal(rep.teks, 'pesan yang mengganggu'); assert.equal(rep.oleh, 'Salman'); assert.equal(rep.name, 'Ucup');
  wa.say({ t: 'lapor', id: msg.id, at: msg.at });   // melaporkan pesan sendiri diabaikan
  await wait(150);
  assert.equal(wo.got.filter(x => x.t === 'laporan').length, 1);
  wa.close(); wb.close(); wo.close();
});

test('unduh dataku', async () => {
  const s = account('Karina', 'santri', 'P');
  const quiz = (await get('/api/misi', s)).body.missions.find(m => m.title === 'Pancasila');
  await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [1, 0, 1] });
  const r = await get('/api/saya/data', s);
  assert.match(r.headers.get('content-disposition'), /attachment/);
  assert.equal(r.body.profil.nama, 'Karina'); assert.equal(r.body.profil.sisiCarios, 'P');
  assert.equal(r.body.jawabanMisi[0].title, 'Pancasila'); assert.equal(r.body.jawabanMisi[0].points, 20);
  assert.equal(r.body.prestasi.points, 20);
  assert.ok(!JSON.stringify(r.body).includes('id-Karina'));   // id Carios tidak ikut
  assert.ok(!JSON.stringify(r.body).includes('sq_sesi'));
});

test('sembunyikan nama dari peringkat', async () => {
  const s = account('Nadin', 'santri', 'P'), other = account('Thania', 'santri', 'P');
  const quiz = (await get('/api/misi', s)).body.missions.find(m => m.title === 'Fardhu Wudhu');
  await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [1, 1, 0] });
  assert.ok((await get('/api/peringkat?dunia=P', other)).body.top.some(x => x.name === 'Nadin'));
  assert.equal((await post('/api/saya/privasi', s, { sembunyikanPeringkat: 'ya' })).status, 400);
  assert.equal((await post('/api/saya/privasi', s, { sembunyikanPeringkat: true })).body.hideRank, true);
  assert.ok(!(await get('/api/peringkat?dunia=P', other)).body.top.some(x => x.name === 'Nadin'));
  const mine = (await get('/api/peringkat?dunia=P', s)).body;
  assert.equal(mine.mine.points, 15); assert.equal(mine.mine.rank, null);
  assert.ok(!mine.top.some(x => x.name === 'Nadin'));
});

test('hapus dataku menghapus profil, nilai, usulan, dan sesi', async () => {
  const s = account('Athar', 'santri', 'L');
  const quiz = (await get('/api/misi', s)).body.missions.find(m => m.title === 'Adab di Masjid');
  await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [0, 1, 2, 1] });
  assert.equal((await post('/api/saya/hapus', s, { konfirmasi: 'hapus' })).status, 400);
  const r = await post('/api/saya/hapus', s, { konfirmasi: 'HAPUS' });
  assert.equal(r.status, 200); assert.match(r.headers.get('set-cookie'), /sq_sesi=;/);
  assert.equal((await get('/api/saya', s)).status, 401);
  assert.equal(db.player(s.id), undefined);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM attempts WHERE player_id = ?').get(s.id).n, 0);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM sessions WHERE player_id = ?').get(s.id).n, 0);
});

test('batas penyimpanan: pemain lama bisa dicari untuk dihapus', () => {
  const p = db.savePerson({ id: 'lama', name: 'Lama', username: 'lama', role: 'santri', side: 'L' }, Date.now() - 800 * 86400e3);
  assert.ok(db.staleSince(Date.now() - 730 * 86400e3).includes(p.id));
  db.touch(p.id);
  assert.ok(!db.staleSince(Date.now() - 730 * 86400e3).includes(p.id));
});
