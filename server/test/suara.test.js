/* Obrolan suara jarak dekat (src/suara.js): siapa yang mendengar, siapa yang boleh menyalakannya, dan suara yang tidak pernah disimpan. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createRealtime } from '../src/realtime.js';
import { hash, token } from '../src/session.js';
import { SUARA, buatSuara } from '../src/suara.js';

const bingkai = Buffer.alloc(484, 7);
function siap(raw = new DatabaseSync(':memory:')) {
  let t = 1e12, no = 0; const dunia = { L: [], P: [] }, bisu = new Map(), S = buatSuara({ raw, pemain: w => dunia[w], bisuSampai: id => bisu.get(id) || 0, sekarang: () => t });
  const orang = (role, x = 0, o = {}) => { const c = { me: { id: ++no, name: role + no, role }, world: 'L', x, z: 0, l: 0, pesan: [], paket: [], send(m) { this.pesan.push(m); }, biner(b) { this.paket.push(b); }, ...o }; dunia[c.world].push(c); S.masuk(c); return c; };
  return { S, orang, bisu, raw, maju: ms => { t += ms; } };
}

test('KUNCI suara: bawaannya mati, hanya Mudir yang menyalakan, Asatidz bisa mematikan, dan pilihannya diingat', () => {
  const { S, orang, raw } = siap(), a = orang('santri'), b = orang('santri', 1), g = orang('asatidz', 80), m = orang('mudir', 90);
  assert.equal(a.pesan[0].nyala, false); S.terima(a, bingkai); assert.equal(b.paket.length, 0); assert.match(a.pesan.at(-1).alasan, /dimatikan/);
  for (const c of [a, g]) { S.atur(c, { nyala: true }); assert.equal(S.nyala, false); assert.match(c.pesan.at(-1).alasan, /Hanya Mudir/); }
  S.atur(m, { nyala: true }); assert.equal(S.nyala, true); assert.ok(a.pesan.some(x => x.t === 'suara' && x.nyala)); assert.equal(siap(raw).S.nyala, true, 'diingat setelah server dimulai ulang');
  S.atur(a, { nyala: false }); assert.equal(S.nyala, true); S.atur(g, { nyala: false }); assert.equal(S.nyala, false);
});

test('KUNCI suara: hanya yang dekat, sedunia, dan selantai yang mendengar; Tamu tidak berbicara dan tidak mendengar', () => {
  const { S, orang } = siap(), m = orang('mudir', 100), a = orang('santri'), dekat = orang('santri', SUARA.jauh - 0.1), jauh = orang('santri', SUARA.jauh + 0.1), putri = orang('santri', 1, { world: 'P' }), atas = orang('santri', 1, { l: 1 }), tangga = orang('santri', 1, { l: 2 }), tamu = orang('tamu', 1);
  S.atur(m, { nyala: true }); S.terima(a, bingkai); assert.deepEqual([dekat, jauh, putri, atas, tangga, tamu, a].map(c => c.paket.length), [1, 0, 0, 0, 1, 0, 0]);
  assert.equal(dekat.paket[0].readUInt32LE(0), a.me.id); assert.deepEqual(dekat.paket[0].subarray(4), bingkai); S.terima(tamu, bingkai); assert.equal(dekat.paket.length, 1); jauh.x = 5; S.terima(a, bingkai); assert.equal(jauh.paket.length, 1, 'mendekat langsung terdengar');
  S.terima(a, Buffer.alloc(SUARA.maks + 1)); S.terima(a, Buffer.alloc(2)); assert.equal(dekat.paket.length, 2, 'potongan yang bukan suara diabaikan');
});

test('suara: yang dibisukan moderator tidak terdengar, dan di keramaian hanya lima yang terdekat', () => {
  const { S, orang, bisu, maju } = siap(), m = orang('mudir', 100), dengar = orang('santri'), P = [1, 2, 3, 4, 5, 6].map(x => orang('santri', x)); S.atur(m, { nyala: true });
  bisu.set(P[0].me.id, 2e12); S.terima(P[0], bingkai); assert.equal(dengar.paket.length, 0); assert.match(P[0].pesan.at(-1).alasan, /dibisukan/); bisu.clear();
  for (const p of [...P].reverse()) S.terima(p, bingkai); dengar.paket.length = 0; maju(60); for (const p of P) S.terima(p, bingkai); assert.deepEqual([...new Set(dengar.paket.map(b => b.readUInt32LE(0)))].sort(), P.slice(0, 5).map(p => p.me.id));
});

test('suara: laporan hanya menyebut nama pembicara yang baru didengar, menunggu bila belum ada moderator, dan suaranya tidak tersimpan', () => {
  const { S, orang, raw, maju } = siap(), m = orang('mudir', 100), a = orang('santri'), b = orang('santri', 2), jauh = orang('santri', 60); S.atur(m, { nyala: true }); m.me.role = 'pegawai'; S.terima(a, bingkai);
  S.lapor(jauh, { id: a.me.id }); assert.match(jauh.pesan.at(-1).alasan, /baru saja kamu dengar/); S.lapor(b, { id: a.me.id }); assert.match(b.pesan.at(-1).teks, /dicatat/); const o = orang('ospen', 90), l = o.pesan.find(x => x.t === 'laporan-suara'); assert.deepEqual([l.name, l.oleh], [a.me.name, b.me.name]);
  maju(6000); S.lapor(b, { id: a.me.id }); assert.equal(o.pesan.filter(x => x.t === 'laporan-suara').length, 2);
  assert.deepEqual(raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(x => x.name), ['setelan']); assert.deepEqual(raw.prepare('SELECT kunci FROM setelan').all().map(x => x.kunci), ['suara']);
});

test('suara lewat sambungan sungguhan: diteruskan selama dekat, dan banjir potongan tidak memutus pemain', async () => {
  const server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = `127.0.0.1:${server.address().port}`, db = openDb(':memory:'), rt = createRealtime(loadConfig({ PUBLIC_URL: `http://${base}`, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' }), db); server.on('upgrade', rt.upgrade);
  const masuk = async (name, role, x) => { const p = db.savePerson({ id: name, name, username: name, role, side: 'L' }), t = token(); db.newSession(hash(t), p.id, Date.now() + 86400e3); const ws = new WebSocket(`ws://${base}/ws?dunia=L&x=${x}&z=0`, { headers: { cookie: `sq_sesi=${t}` } }); ws.binaryType = 'arraybuffer'; ws.teks = []; ws.suara = []; ws.onmessage = e => (typeof e.data === 'string' ? ws.teks.push(JSON.parse(e.data)) : ws.suara.push(new Uint8Array(e.data))); await new Promise(r => { ws.onopen = r; }); ws.id = p.id; return ws; };
  const tunggu = async (f, n = 100) => { for (let i = 0; i < n && !f(); i++) await new Promise(r => setTimeout(r, 20)); return f(); };
  try {
    const abi = await masuk('abi', 'guru', 100), a = await masuk('fahri', 'santri', 0), b = await masuk('hanif', 'santri', 4); abi.send(JSON.stringify({ t: 'suara-atur', nyala: true })); assert.ok(await tunggu(() => a.teks.some(m => m.t === 'suara' && m.nyala)));
    a.send(bingkai); assert.ok(await tunggu(() => b.suara.length === 1)); assert.equal(new DataView(b.suara[0].buffer).getUint32(0, true), a.id); assert.equal(abi.suara.length, 0, 'yang jauh tidak menerima apa pun');
    b.send(JSON.stringify({ t: 'gerak', x: 40, z: 0, d: 0, m: 1 })); await new Promise(r => setTimeout(r, 60)); a.send(bingkai); await new Promise(r => setTimeout(r, 80)); assert.equal(b.suara.length, 1, 'menjauh: tidak terdengar lagi');
    b.send(JSON.stringify({ t: 'gerak', x: 2, z: 0, d: 0, m: 1 })); await new Promise(r => setTimeout(r, 60)); for (let i = 0; i < 400; i++) a.send(bingkai); await new Promise(r => setTimeout(r, 250)); assert.equal(a.readyState, 1); assert.ok(b.suara.length < 80, 'yang berlebih dibuang: ' + b.suara.length);
  } finally { rt.close(); server.close(); db.close(); }
});

test('KUNCI TOA: hanya saat suara menyala, dan terdengar di seluruh pondok atau di masjid saja menurut perannya', () => {
  const raw = new DatabaseSync(':memory:'), dunia = { L: [], P: [] }; let padam = 0; const S = buatSuara({ raw, pemain: w => dunia[w], bisuSampai: () => 0, diMasjid: c => c.masjid === 1, padam: () => { padam++; }, sekarang: () => 1e12 }); let no = 0;
  const orang = (role, x, masjid = 0, world = 'L') => { const c = { me: { id: ++no, name: role + no, role }, world, x, z: 0, l: 0, masjid, pesan: [], paket: [], send(m) { this.pesan.push(m); }, biner(b) { this.paket.push(b); } }; dunia[world].push(c); S.masuk(c); return c; };
  const m = orang('mudir', 200), a = orang('santri', 0, 1), dalam = orang('santri', 30, 1), jauh = orang('santri', 80), putri = orang('santri', 1, 1, 'P'), tamu = orang('tamu', 1, 1); assert.match(S.bolehToa(a), /dimatikan/); S.atur(m, { nyala: true }); assert.equal(S.bolehToa(a), null); assert.match(S.bolehToa(tamu), /Peranmu/);
  S.toa('L', { id: a.me.id, luas: 'masjid' }); S.terima(a, bingkai); assert.deepEqual([dalam, jauh, m, putri, tamu].map(c => c.paket.length), [1, 0, 0, 0, 0]); S.toa('L', { id: m.me.id, luas: 'pondok' }); S.terima(m, bingkai); assert.deepEqual([a, dalam, jauh, putri].map(c => c.paket.length), [1, 2, 1, 0]);
  S.toa('L', null); S.terima(m, bingkai); assert.equal(jauh.paket.length, 1); assert.deepEqual(jauh.pesan.at(-1), { t: 'toa', id: null }); S.atur(m, { nyala: false }); assert.equal(padam, 1);
});

test('KUNCI pesan suara: hanya di ingatan, paling lama satu jam dan 15 detik, dan hilang saat suara dimatikan', () => {
  const { S, orang, raw, maju, bisu } = siap(), m = orang('mudir', 100), a = orang('santri'), b = orang('santri', 60), putri = orang('santri', 0, { world: 'P' }), isi = n => Buffer.alloc(SUARA.potong * n, 9);
  assert.match(S.simpan(a, isi(20)).alasan, /dimatikan/); S.atur(m, { nyala: true }); const r = S.simpan(a, isi(20)); assert.equal(r.detik, 1); assert.deepEqual(S.ambil(b, r.no), isi(20)); assert.equal(S.ambil(putri, r.no), null, 'dunia lain tidak bisa mendengar');
  assert.match(S.simpan(a, isi(20)).alasan, /Terlalu cepat/); maju(4000); assert.match(S.simpan(a, isi(251)).alasan, /tidak bisa dibaca/); assert.match(S.simpan(a, Buffer.alloc(100)).alasan, /tidak bisa dibaca/); bisu.set(a.me.id, 9e12); assert.match(S.simpan(a, isi(20)).alasan, /dibisukan/);
  assert.equal(JSON.stringify(raw.prepare('SELECT * FROM setelan').all()).length < 60, true); assert.equal(raw.prepare("SELECT count(*) n FROM sqlite_master WHERE type = 'table'").get().n, 1, 'tidak ada tabel untuk suara');
  maju(SUARA.umur + 1); assert.equal(S.ambil(b, r.no), null); const r2 = S.simpan(b, isi(30)); S.lupakan(b.me.id); assert.equal(S.ambil(a, r2.no), null); maju(4000); const r3 = S.simpan(b, isi(30)); S.atur(m, { nyala: false }); S.atur(m, { nyala: true }); assert.equal(S.ambil(a, r3.no), null);
});
