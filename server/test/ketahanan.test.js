/* Uji ketahanan: permintaan rusak tidak menjatuhkan server, sambungan mengikuti perubahan akun,
   dan aturan misi, usulan, moderasi, serta saringan obrolan yang pernah bocor. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { connect as tcp } from 'node:net';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { filterChat } from '../src/privacy.js';
import { placesOf } from '../src/missions.js';
import { validAdditions } from '../src/world.js';

let server, host, base, db, rt;
const open = [];
before(async () => {
  server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  host = `127.0.0.1:${server.address().port}`; base = `http://${host}`;
  const config = loadConfig({ PUBLIC_URL: base, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
  db = openDb(':memory:'); rt = createRealtime(config, db);
  server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
});
after(() => { open.forEach(w => w.close()); rt.close(); server.close(); db.close(); });

function account(name, role, side) {
  const p = db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role, side });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  return { cookie: `sq_sesi=${t}`, id: p.id, name, token: t };
}
const get = async (path, a) => { const r = await fetch(base + path, { headers: a ? { cookie: a.cookie } : {} }); return { status: r.status, body: await r.json().catch(() => null) }; };
const post = async (path, a, body = {}, raw) => { const r = await fetch(base + path, { method: 'POST', headers: { cookie: a.cookie, 'x-santriquest': '1', 'content-type': 'application/json' }, body: raw ?? JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const wait = ms => new Promise(r => setTimeout(r, ms));
function join(a, dunia = 'L', query = '') {
  const ws = new WebSocket(`ws://${host}/ws?dunia=${dunia}${query}`, { headers: { cookie: a.cookie } });
  open.push(ws);
  ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data));
  ws.ready = new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('gagal tersambung')); });
  ws.closed = new Promise(r => { ws.onclose = e => r(e.code); });
  ws.say = o => ws.send(JSON.stringify(o));
  ws.find = t => ws.got.filter(m => m.t === t);
  return ws;
}
/** Mengirim teks mentah lewat TCP dan mengembalikan baris pertama jawaban ('' bila sambungan ditutup tanpa jawaban). */
const rawRequest = text => new Promise(resolve => {
  const s = tcp(server.address().port, '127.0.0.1', () => s.write(text));
  let buf = '';
  s.on('data', d => { buf += d; }); s.on('close', () => resolve(buf.split('\r\n')[0])); s.on('error', () => resolve(''));
  setTimeout(() => s.destroy(), 800);
});
const maskedFrame = text => {
  const d = Buffer.from(text), mask = randomBytes(4), body = Buffer.from(d);
  for (let i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
  return Buffer.concat([Buffer.from([0x81, 0x80 | d.length]), mask, body]);
};

test('alamat rusak ditolak dengan 400 dan server tetap hidup', async () => {
  assert.match(await rawRequest('GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'), /^HTTP\/1\.1 400/);
  assert.match(await rawRequest('GET http://[ HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'), /^HTTP\/1\.1 400/);
  assert.match(await rawRequest(`GET // HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n`), /^HTTP\/1\.1 400/);
  assert.equal((await get('/api/config')).status, 200);
});

test('isi POST yang bukan objek JSON ditolak dengan 400, bukan galat server', async () => {
  const s = account('Fahri', 'santri', 'L'), m = account('Abi', 'guru', 'L');
  for (const raw of ['null', '5', '"teks"', '[1,2]', 'true']) {
    assert.deepEqual(await post('/api/saya/avatar', s, null, raw), { status: 400, body: { error: 'json' } }, raw);
    assert.deepEqual(await post('/api/kelola/misi', m, null, raw), { status: 400, body: { error: 'json' } }, raw);
    assert.deepEqual(await post(`/api/admin/pemain/${s.id}`, m, null, raw), { status: 400, body: { error: 'json' } }, raw);
    assert.equal((await post('/api/peta/usul', s, null, raw)).status, 400, raw);
  }
  assert.equal((await post('/api/saya/avatar', s, { kulit: 1 })).status, 200);
});

test('banyak pesan kecil yang tiba sekaligus tetap diterima; banjir pesan diputus', async () => {
  const a = account('Andra', 'santri', 'L'), b = account('Salman', 'santri', 'L');
  const wb = join(b); await wb.ready;
  const handshake = `GET /ws?dunia=L HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${randomBytes(16).toString('base64')}\r\nSec-WebSocket-Version: 13\r\nCookie: ${a.cookie}\r\n\r\n`;
  const one = i => maskedFrame(JSON.stringify({ t: 'gerak', x: 10 + i, z: -3.1234567890123457, d: 1.2345678901234567, m: 1 }));
  const sock = tcp(server.address().port, '127.0.0.1'); let closed = false; sock.on('close', () => { closed = true; }); sock.on('error', () => {}); sock.resume();
  sock.write(handshake); await wait(150);
  sock.write(Buffer.concat(Array.from({ length: 40 }, (_, i) => one(i))));   // lebih dari 3 kB dalam satu kiriman
  await wait(300);
  assert.equal(closed, false, 'sambungan tidak boleh diputus');
  assert.deepEqual(rt.positionOf(a.id), { x: 49, z: -3.12, world: 'L' });
  assert.ok(wb.find('posisi').some(m => m.d.some(p => p[0] === a.id && p[1] === 49)));
  // Jatah habis: 400 pesan sekaligus melebihi 300 pesan yang boleh menumpuk.
  sock.write(Buffer.concat(Array.from({ length: 400 }, (_, i) => one(i))));
  await wait(1300);
  assert.equal(closed, true, 'banjir pesan harus diputus');
  wb.close();
});

test('batas dunia mengikuti batas gerak di peta', async () => {
  const a = account('Ilham', 'santri', 'L');
  const wa = join(a, 'L', '&x=999&z=999'); await wa.ready; await wait(50);
  assert.deepEqual(rt.positionOf(a.id), { x: 170, z: 150, world: 'L' });
  wa.say({ t: 'gerak', x: -165.4, z: -999, d: 0, m: 0 }); await wait(80);
  assert.deepEqual(rt.positionOf(a.id), { x: -165.4, z: -150, world: 'L' });
  wa.close();
});

test('peran yang diubah Mudir langsung berlaku bagi yang sedang tersambung', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Ucup', 'santri', 'L'), o = account('Ridwan', 'ospen', 'L');
  const wm = join(m), ws = join(s), wo = join(o); await Promise.all([wm.ready, ws.ready, wo.ready]); await wait(80);
  assert.equal(ws.find('halo')[0].tingkat.mudir, 5);
  assert.equal((await post(`/api/admin/pemain/${s.id}`, m, { role: 'tamu' })).body.role, 'tamu');
  assert.equal(await ws.closed, 4002);
  assert.ok(ws.find('info').some(x => /diubah Mudir/.test(x.teks)));
  await wait(80);
  assert.ok(wm.find('keluar').some(x => x.id === s.id), 'pemain lain melihatnya keluar');
  const again = join(s); await again.ready; await wait(80);
  assert.equal(again.find('halo')[0].saya.role, 'tamu');
  again.say({ t: 'obrol', teks: 'masih bisa?' }); await wait(120);
  assert.ok(again.find('tolak').some(x => /belum bisa mengobrol/.test(x.alasan)));
  assert.ok(!wm.find('obrol').some(x => x.teks === 'masih bisa?'));
  // Sisi diubah ke putri: OSPEN tidak boleh lagi berada di dunia putra.
  await post(`/api/admin/pemain/${o.id}`, m, { side: 'P' });
  assert.equal(await wo.closed, 4002);
  await assert.rejects(join(o, 'L').ready);
  // Perubahan yang sama tidak memutus sambungan lagi.
  const op = join(o, 'P'); await op.ready; await wait(50);
  await post(`/api/admin/pemain/${o.id}`, m, { side: 'P' }); await wait(150);
  assert.equal(rt.positionOf(o.id)?.world, 'P');
  for (const w of [wm, again, op]) w.close();
});

test('hapus data dan keluar memutus sambungan yang bersangkutan', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Athar', 'santri', 'L');
  const wm = join(m), ws = join(s); await Promise.all([wm.ready, ws.ready]); await wait(80);
  ws.say({ t: 'obrol', teks: 'pesan terakhir Athar' }); await wait(150);
  assert.equal((await post('/api/saya/hapus', s, { konfirmasi: 'HAPUS' })).status, 200);
  assert.equal(await ws.closed, 4003);
  await wait(80);
  assert.equal(rt.positionOf(s.id), null);
  assert.ok(wm.find('keluar').some(x => x.id === s.id));
  const later = join(account('Karina', 'santri', 'L')); await later.ready; await wait(80);
  assert.ok(!later.find('halo')[0].obrolan.some(x => x.id === s.id), 'pesan akun yang dihapus tidak tersisa di riwayat');
  // Keluar hanya memutus sambungan dari sesi itu; perangkat lain dengan sesi lain tetap tersambung.
  const k = account('Nadin', 'santri', 'P');
  const t2 = token(); db.newSession(hash(t2), k.id, Date.now() + 1e8);
  const hp = join(k, 'P'); await hp.ready; await wait(50);
  assert.equal((await post('/api/keluar', { cookie: `sq_sesi=${t2}` })).status, 200); await wait(150);
  assert.equal(rt.positionOf(k.id)?.world, 'P');
  assert.equal((await post('/api/keluar', k)).status, 200);
  assert.equal(await hp.closed, 4003);
  for (const w of [wm, later]) w.close();
});

test('moderator hanya menghapus pesan peran di bawahnya, atau pesannya sendiri', async () => {
  const m = account('Abi', 'guru', 'L'), o = account('Hasan', 'ospen', 'L'), o2 = account('Umar', 'ospen', 'L'), s = account('Rafi', 'santri', 'L');
  const wm = join(m), wo = join(o), wo2 = join(o2), ws = join(s); await Promise.all([wm.ready, wo.ready, wo2.ready, ws.ready]); await wait(80);
  wm.say({ t: 'obrol', teks: 'Pengumuman dari Mudir' }); await wait(120);
  const pesan = wo.find('obrol').find(x => x.teks === 'Pengumuman dari Mudir');
  wo.say({ t: 'hapus', id: pesan.id, at: pesan.at }); await wait(120);
  assert.ok(wo.find('tolak').some(x => /setara atau lebih tinggi/.test(x.alasan)));
  assert.equal(ws.find('hapus').length, 0);
  wo2.say({ t: 'obrol', teks: 'pesan OSPEN lain' }); await wait(120);
  const setara = wo.find('obrol').find(x => x.teks === 'pesan OSPEN lain');
  wo.say({ t: 'hapus', id: setara.id, at: setara.at }); await wait(120);
  assert.equal(ws.find('hapus').length, 0);
  ws.say({ t: 'hapus', id: setara.id, at: setara.at }); await wait(120);
  assert.ok(ws.find('tolak').some(x => /Hanya moderator/.test(x.alasan)));
  wo2.say({ t: 'hapus', id: setara.id, at: setara.at }); await wait(120);   // pesannya sendiri
  assert.equal(ws.find('hapus').length, 1);
  wm.say({ t: 'hapus', id: pesan.id, at: pesan.at }); await wait(120);
  assert.equal(ws.find('hapus').length, 2);
  // Laporan membawa peran pengirim pesan, supaya klien tahu siapa yang boleh menindak.
  await wait(900);
  wm.say({ t: 'obrol', teks: 'pesan kedua Mudir' }); await wait(300);
  const kedua = ws.find('obrol').find(x => x.teks === 'pesan kedua Mudir');
  ws.say({ t: 'lapor', id: kedua.id, at: kedua.at }); await wait(120);
  assert.equal(wo.find('laporan').at(-1).role, 'mudir');
  for (const w of [wm, wo, wo2, ws]) w.close();
});

test('kunci kuis hanya dibuka untuk soal yang dijawab benar', async () => {
  const s = account('Thania', 'santri', 'P');
  const quiz = (await get('/api/misi', s)).body.missions.find(x => x.title === 'Fardhu Wudhu');   // kunci [1, 1, 0]
  const kosong = (await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [null, null, null] })).body;
  assert.deepEqual([kosong.correct, kosong.points, kosong.key, kosong.marks], [0, 0, [null, null, null], [false, false, false]]);
  // Nol benar belum dihitung selesai dan belum memberi lencana.
  let ach = (await get('/api/prestasi', s)).body;
  assert.deepEqual([ach.points, ach.done, ach.badges, ach.finished], [0, 0, [], []]);
  await wait(3100);
  const satu = (await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [1, 0, 2] })).body;
  assert.deepEqual([satu.correct, satu.key, satu.marks], [1, [1, null, null], [true, false, false]]);
  ach = (await get('/api/prestasi', s)).body;
  assert.deepEqual([ach.points, ach.done], [5, 0], 'sepertiga benar memberi poin, tetapi belum lulus');
  await wait(3100);
  const semua = (await post(`/api/misi/${quiz.id}/jawab`, s, { answers: [1, 1, 0] })).body;
  assert.deepEqual([semua.correct, semua.gained, semua.key], [3, 7, [1, 1, 0]], 'percobaan ketiga bernilai delapan persepuluh');
  ach = (await get('/api/prestasi', s)).body;
  assert.deepEqual([ach.points, ach.done, ach.finished], [12, 1, [quiz.id]]);
  assert.ok(ach.badges.some(b => b.id === 'langkah_pertama'));
});

let rev;
test('usulan menyimpan tampilan bangunan, menolak ukuran tak wajar, dan dinomori ulang saat disetujui', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Zaki', 'santri', 'L');
  const cur = (await get('/api/peta')).body;
  const plot = { id: 'kosong_uji', type: 'kosong', name: 'Ruang Kosong', x: 60, z: 50, w: 50, d: 40, rot: 0, no: 24 };
  rev = (await post('/api/peta/terbitkan', m, { base: cur.rev, layout: { ...cur.layout, buildings: [...cur.layout.buildings, plot] } })).body.rev;
  const gedung = (id, extra = {}) => ({ id, type: 'gedung', name: 'Perpustakaan', x: 60, z: 50, w: 20, d: 10, h: 7.4, floors: 2, rot: 0, sure: true, no: 24,
    style: { roof: 'gable', roofColor: '#b5452f', pillars: true, arch: true, wall: '#f6f0e2', trim: '#e0902a', text: 'PERPUSTAKAAN', nested: { x: 1 }, list: [1], 'bad key': 1, constructor: 'x' }, ...extra });
  for (const bad of [{ h: 1000 }, { h: 0 }, { h: '5' }, { floors: 1000 }, { floors: 1.5 }, { w: '20' }, { d: 61 }, { rot: 7200 }, { x: 'a' }])
    assert.equal((await post('/api/peta/usul', s, { base: rev, add: [gedung('gedung_buruk', bad)] })).body.error, 'usulan', JSON.stringify(bad));
  assert.equal((await post('/api/peta/usul', s, { base: rev, add: [[1, 2]] })).body.error, 'usulan');
  const sent = await post('/api/peta/usul', s, { base: rev, add: [gedung('gedung_uji'), { id: 'bangku_uji', type: 'bangku', x: 50, z: 40, w: 2.2, d: 0.7, name: 5, label: 'ya', no: 24.5, style: 'abc', parts: 'abc', flagAt: 7 }] });
  assert.equal(sent.status, 200);
  // Kiriman ulang usulan yang sama mengembalikan usulan yang sudah ada, tidak membuat yang kedua.
  assert.equal((await post('/api/peta/usul', s, { base: rev, add: [gedung('gedung_uji')] })).body.id, sent.body.id);
  assert.equal((await get('/api/peta/usulan', m)).body.proposals.length, 1);
  const [p] = (await get('/api/peta/usulan', m)).body.proposals;
  assert.deepEqual(p.additions[0].style, { roof: 'gable', roofColor: '#b5452f', pillars: true, arch: true, wall: '#f6f0e2', trim: '#e0902a', text: 'PERPUSTAKAAN' });
  assert.deepEqual(p.additions[1], { id: 'bangku_uji', type: 'bangku', x: 50, z: 40, w: 2.2, d: 0.7, h: 3, rot: 0 });
  const ok = await post(`/api/peta/usulan/${p.id}/setujui`, m);
  assert.equal(ok.status, 200);
  const now = (await get('/api/peta')).body;
  const built = now.layout.buildings.find(b => b.id === 'gedung_uji');
  assert.equal(built.style.text, 'PERPUSTAKAAN'); assert.equal(built.style.roof, 'gable');
  assert.equal(built.no, 25, 'nomor 24 sudah dipakai Ruang Kosong, jadi dinomori ulang');
  assert.equal(now.layout.buildings.filter(b => b.no === 24).length, 1);
  assert.equal((await get('/api/peta/usulanku', s)).body.proposals[0].appliedRev, now.rev);
  rev = now.rev;
});

test('misi mengikuti peta resmi: gedung yang dipindah, ditambah, dan dihapus', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Hilmi', 'santri', 'L');
  const cur = (await get('/api/peta')).body;
  const gazebo = cur.layout.buildings.find(b => b.id === 'gazebo'), lama = { x: gazebo.x, z: gazebo.z };
  const layout = { ...cur.layout, buildings: cur.layout.buildings.filter(b => b.id !== 'kedai').map(b => (b.id === 'gazebo' ? { ...b, x: b.x + 40 } : b)) };
  assert.equal((await post('/api/peta/terbitkan', m, { base: cur.rev, layout })).status, 200);
  const places = (await get('/api/gedung')).body.places;
  assert.ok(places.some(p => p.id === 'gedung_uji' && p.name === 'Perpustakaan'), 'gedung baru menjadi tempat misi');
  assert.ok(!places.some(p => p.id === 'kedai'), 'gedung yang dihapus bukan tempat misi lagi');
  assert.deepEqual(places.map(p => p.no), [...places.map(p => p.no)].sort((a, b) => a - b));
  const made = await post('/api/kelola/misi', m, { building: 'gedung_uji', title: 'Kenali Perpustakaan', kind: 'kunjungi', points: 5, world: 'semua' });
  assert.equal(made.status, 200);
  assert.equal((await post('/api/kelola/misi', m, { building: 'kedai', title: 'Kedai lama', kind: 'kunjungi', points: 5, world: 'semua' })).body.error, 'gedung');
  const visit = (await get('/api/misi', s)).body.missions.find(x => x.kind === 'kunjungi' && x.building === 'gazebo');
  const diLama = join(s, 'L', `&x=${lama.x}&z=${lama.z}`); await diLama.ready; await wait(50);
  assert.equal((await post(`/api/misi/${visit.id}/kunjungi`, s)).body.error, 'jauh', 'lokasi lama tidak berlaku lagi');
  diLama.say({ t: 'gerak', x: lama.x + 40, z: lama.z, d: 0, m: 0 }); for (const u of [6, 0, 6, 0]) diLama.say({ t: 'gerak', x: lama.x + 40, z: lama.z + u, d: 0, m: 1 }); await wait(80);
  assert.equal((await post(`/api/misi/${visit.id}/kunjungi`, s)).body.gained, 5);
  diLama.close();
  const p = placesOf({ buildings: [null, { id: 'a', no: 1, name: 'A', x: 1, z: 2 }, { id: 'b', name: 'Tanpa nomor', x: 0, z: 0 }, { id: 'c', no: 2, name: 'C', x: 0, z: 0, w: 'x', parts: [{ dx: 'x' }] }] });
  assert.deepEqual([...p.keys()], ['a', 'c']); assert.deepEqual([p.get('c').w, p.get('c').parts], [4, null]);
  assert.equal(placesOf(null).size, 0);
});

test('validAdditions menyimpan persis yang diperiksa, walau isiannya sangat banyak', () => {
  const layout = { buildings: [{ id: 'k', type: 'kosong', x: 0, z: 0, w: 30, d: 30, rot: 0 }] };
  const banyak = Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['isian' + i, i]));
  const [b] = validAdditions([{ ...banyak, id: 'g2', type: 'gazebo', x: 1, z: 2, w: 6, d: 5, h: 4, rot: 45, floors: 2, no: 7 }], layout);
  assert.deepEqual([b.id, b.type, b.x, b.z, b.w, b.d, b.h, b.rot, b.floors, b.no], ['g2', 'gazebo', 1, 2, 6, 5, 4, 45, 2, 7]);
  // Tapak 6 x 5 yang diputar 45 derajat masih di dalam petak 30 x 30; tapak 28 x 28 yang diputar tidak.
  assert.throws(() => validAdditions([{ ...banyak, id: 'g3', type: 'gazebo', x: 0, z: 0, w: 28, d: 28, rot: 45 }], layout), /luar_petak/);
  for (const style of ['abc', 5, true, [1]]) assert.equal('style' in validAdditions([{ id: 'g4', type: 'gazebo', x: 0, z: 0, w: 6, d: 5, style, parts: 'abc' }], layout)[0], false);
});

test('peta yang diterbitkan harus punya style dan parts yang benar bentuknya', async () => {
  const m = account('Abi', 'guru', 'L');
  const cur = (await get('/api/peta')).body;
  const dengan = extra => ({ ...cur.layout, buildings: [...cur.layout.buildings, { id: 'uji_bentuk', type: 'gedung', x: 0, z: 0, w: 5, d: 5, h: 3, ...extra }] });
  for (const bad of [{ parts: 'abc' }, { parts: [] }, { parts: [{ dx: 0, dz: 0, w: 'x', d: 2 }] }, { parts: [null] }, { style: 'abc' }, { style: [1] }])
    assert.equal((await post('/api/peta/terbitkan', m, { base: cur.rev, layout: dengan(bad) })).body.error, 'peta', JSON.stringify(bad));
  assert.equal((await post('/api/peta/terbitkan', m, { base: cur.rev, layout: dengan({ style: { wall: '#fff' }, parts: [{ dx: 0, dz: 0, w: 5, d: 5 }] }) })).status, 200);
});

test('misi yang tempatnya sudah tidak ada di peta tidak ditawarkan ke pemain', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Hilmi', 'santri', 'L');
  // Uji sebelumnya menghapus Kedai Santri dari peta resmi; misi kunjungannya masih ada di basis data.
  assert.ok(!(await get('/api/misi', s)).body.missions.some(x => x.building === 'kedai'));
  const kelola = (await get('/api/kelola/misi', m)).body.missions.find(x => x.building === 'kedai');
  assert.deepEqual([kelola.place, kelola.missing], ['Tempat sudah tidak ada di peta', true]);
  assert.equal((await get('/api/kelola/misi', m)).body.missions.find(x => x.building === 'masjid').missing, false);
});

test('nama bawaan objek bukan peran', async () => {
  const m = account('Abi', 'guru', 'L'), s = account('Zaki', 'santri', 'L');
  for (const role of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 5, {}])
    assert.equal((await post(`/api/admin/pemain/${s.id}`, m, { role })).body.error, 'peran', String(role));
  // Data lama yang terlanjur rusak tidak membuat halaman gagal: peran kembali ke peran dari Carios.
  db.setOverride(s.id, 'constructor', null);
  assert.equal((await get('/api/saya', s)).body.role, 'santri');
  assert.equal((await get('/api/admin/pemain', m)).status, 200);
  const p = db.savePerson({ id: 'id-aneh', name: 'Aneh', username: 'aneh', role: 'constructor', side: 'L' });
  const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
  assert.equal((await get('/api/saya', { cookie: `sq_sesi=${t}` })).body.role, 'tamu');
  db.setOverride(s.id, null, null);
});

test('permintaan sambungan yang ditolak benar-benar ditutup', async () => {
  const count = () => new Promise(r => server.getConnections((e, n) => r(n)));
  await wait(300);
  const before = await count();
  // Klien yang tidak pernah menutup sisinya sendiri: server tetap harus melepas soketnya.
  const socks = Array.from({ length: 5 }, () => {
    const sock = tcp({ port: server.address().port, host: '127.0.0.1', allowHalfOpen: true }, () => sock.write(`GET /bukan HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n`));
    sock.on('data', () => {}); sock.on('error', () => {});
    return sock;
  });
  await wait(800);
  const left = await count();
  socks.forEach(k => k.destroy());   // dilepas dulu, supaya uji yang gagal tidak menggantung
  assert.equal(left, before, 'soket yang ditolak tidak boleh tertinggal di server');
});

test('validAdditions tidak menerima kunci berbahaya', () => {
  const layout = { buildings: [{ id: 'k', type: 'kosong', x: 0, z: 0, w: 30, d: 30, rot: 0 }] };
  const [b] = validAdditions([JSON.parse('{"id":"g1","type":"gazebo","x":0,"z":0,"w":6,"d":5,"__proto__":{"jahat":true},"constructor":"x","toString":"y","style":{"__proto__":{"jahat":true},"wall":"#fff"}}')], layout);
  assert.deepEqual(Object.keys(b).sort(), ['d', 'h', 'id', 'rot', 'style', 'type', 'w', 'x', 'z']);
  assert.deepEqual(b.style, { wall: '#fff' }); assert.equal(b.jahat, undefined); assert.equal(typeof b.toString, 'function');
});

test('saringan obrolan tidak salah tangkap', () => {
  const same = t => assert.equal(filterChat(t, 1).changed, false, t);
  for (const t of ['iya.memang begitu', 'ayo.coba lagi', 'sudah selesai.mereka pulang', 'besok tanggal 23-12-2026 ya', 'tgl 08-12-2026 10.30', 'jam 08.00-10.00 WIB',
    'NIS saya 20240117', 'NISN 0012345678', 'daging babi itu haram', 'air liur anjing itu najis mughallazhah', 'hukum memelihara anjing', 'kucing dan anjing']) same(t);
  for (const t of ['skor kami 80 90 100 85 95', 'soal 05 06 07 08 09 10 11', 'harga 850.000.000 rupiah', 'tahun 2024 2025 2026', 'hitung 1 2 3 4 5 6 7 8 9 10', 'NISN 0101234567',
    'babi hutan masuk kebun', 'ilmu fiqih tentang anjing dan babi']) same(t);
  const hides = (t, to) => assert.equal(filterChat(t, 1).text, to, t);
  hides('najis lu anjing', 'najis lu ******');
  hides('dasar babi haram', 'dasar **** haram');
  hides('Anjing!', '******!');
  // Kata pelajaran tidak membebaskan pesan yang menyapa seseorang.
  hides('kamu itu anjing, najis', 'kamu itu ******, najis');
  hides('anjing najis lu', '****** najis lu');
  hides('si budi babi haram', 'si budi **** haram');
  hides('dasar anak anjing haram', 'dasar anak ****** haram');
  // Nomor tanpa nol di depan, dalam kurung, telepon rumah, dan nomor luar negeri.
  hides('WA aku 812-3456-7890', 'WA aku [nomor disembunyikan]');
  hides('wa 8123456789', 'wa [nomor disembunyikan]');
  hides('telp rumah 0341 551234', 'telp rumah [nomor disembunyikan]');
  hides('(0812) 3456 7890', '[nomor disembunyikan]');
  hides('+966 50 123 4567', '[nomor disembunyikan]');
  // Tautan yang ditempeli tanda baca atau akhiran.
  hides('tiktok.com_', '[tautan disembunyikan]_');
  hides('buka situs.com- ya', 'buka [tautan disembunyikan]- ya');
  hides('situs.id-nya', '[tautan disembunyikan]-nya');
  hides('+62 812 3456 7890', '[nomor disembunyikan]');
  hides('6281234567890', '[nomor disembunyikan]');
  hides('0 8 1 2 3 4 5 6 7 8 9 0', '[nomor disembunyikan]');
  hides('NIK 3208123456780001', 'NIK [nomor disembunyikan]');
  hides('buka contoh.co.id/kelas ya', 'buka [tautan disembunyikan] ya');
  hides('lihat situs.com.', 'lihat [tautan disembunyikan].');
  hides('wa.me/6281234567890', '[tautan disembunyikan]');
  assert.equal(filterChat('materi di nurulhayah.sch.id/kelas7', 4).changed, false);
});

test('pengaturan yang salah ketik ditolak saat server dinyalakan', () => {
  const ok = { PUBLIC_URL: 'http://localhost:8080' };
  assert.equal(loadConfig({ ...ok, SESSION_DAYS: '7', DATA_RETENTION_DAYS: '730', PORT: '0' }).sessionDays, 7);
  assert.equal(loadConfig({ ...ok, MUDIR_USERNAMES: '@Abi, Umi' }).mudirUsernames.has('abi'), true);
  for (const bad of [{ SESSION_DAYS: 'tiga puluh' }, { SESSION_DAYS: '0' }, { DATA_RETENTION_DAYS: '-1' }, { PORT: 'delapan' }, { PORT: '70000' }, { PUBLIC_URL: 'bukan alamat' }, { PUBLIC_URL: 'ftp://x' }, { CARIOS_URL: 'salah ketik' }])
    assert.throws(() => loadConfig({ ...ok, ...bad }), /tidak sah/, JSON.stringify(bad));
});

test('username Mudir cocok tanpa membedakan huruf besar, tetapi tidak cocok dengan username lain yang mirip', async () => {
  const masuk = async (id, username) => {
    const p = db.savePerson({ id, name: id, username, role: 'santri', side: 'L' });
    const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8);
    return (await get('/api/saya', { cookie: `sq_sesi=${t}` })).body;
  };
  const abi = await masuk('id-abi-besar', 'ABI');
  assert.equal(abi.role, 'mudir'); assert.equal(abi.lockedMudir, true);
  // "@abi" dan " abi" adalah username yang berbeda; keduanya tidak boleh ikut menjadi Mudir.
  for (const lain of ['@abi', ' abi', 'abi ', 'abi2']) assert.equal((await masuk('id-' + lain, lain)).role, 'santri', JSON.stringify(lain));
});
