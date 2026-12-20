// Uji terpadu (npm install, lalu npm run test:klien): peta 3D asli dari /peta (dengan semua skrip server) dijalankan di jsdom, WebGL diganti tiruan.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
const { JSDOM, VirtualConsole } = createRequire(import.meta.url)('jsdom');
const S = new URL('../src/', import.meta.url).href;
const { createApp } = await import(S + 'app.js'), { loadConfig } = await import(S + 'config.js'), { openDb } = await import(S + 'db.js');
const { createRealtime } = await import(S + 'realtime.js'), { hash, token } = await import(S + 'session.js');
const server = createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `127.0.0.1:${server.address().port}`;
const config = loadConfig({ PUBLIC_URL: `http://${base}`, DB_PATH: ':memory:', MUDIR_USERNAMES: 'abi' });
const db = openDb(':memory:'), rt = createRealtime(config, db);
server.on('request', createApp(config, db, { realtime: rt })); server.on('upgrade', rt.upgrade);
const acc = (name, role, side) => { const p = db.savePerson({ id: name, name, username: name.toLowerCase(), role, side }); const t = token(); db.newSession(hash(t), p.id, Date.now() + 1e8); return { cookie: `sq_sesi=${t}`, id: p.id }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, bad = 0; const check = (c, m) => { if (c) ok++; else { bad++; console.log('GAGAL:', m); } };

async function open(who) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message + (e.detail ? ' ' + e.detail : '')); });
  vc.on('error', e => errors.push(String(e)));
  const NodeWS = WebSocket;
  const dom = await JSDOM.fromURL(`http://${base}/peta`, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? () => ({ width: 50 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (k) { return k === '2d' ? ctx : null; };
      w.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new w.Blob(['x'])); };
      class Stub { constructor() { this.shadowMap = {}; this.domElement = w.document.createElement('canvas'); this.info = {}; } setPixelRatio() {} setSize() {} render(s) { s.updateMatrixWorld(); } setClearColor() {} }
      let T;
      Object.defineProperty(w, 'THREE', { configurable: true, get: () => T, set(v) { T = v; Object.defineProperty(v, 'WebGLRenderer', { get: () => Stub, set() {}, configurable: true }); } });
      w.fetch = (u, o = {}) => fetch(new URL(u, `http://${base}`), { ...o, headers: { ...(o.headers || {}), cookie: who ? who.cookie : '' } });
      w.WebSocket = class extends NodeWS { constructor(u) { super(String(u), { headers: { cookie: who ? who.cookie : '' } }); } };
      w.toastLog = [];
      w.navigator.serviceWorker = undefined;
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r));
  return { w, errors, $: s => w.document.querySelector(s), $$: s => [...w.document.querySelectorAll(s)] };
}

const santri = acc('Fahri', 'santri', 'L'), ospen = acc('Hani', 'ospen', 'P'), mudir = acc('Abi', 'guru', 'L');
const A = await open(santri);
await sleep(1500);
check(A.w.SQ && A.w.SQ.scene && typeof A.w.SQ.nearest === 'function', 'peta asli memasang window.SQ');
check(typeof A.w.makeAvatar === 'function', 'avatar.js termuat');
check(A.$('#mb') && /Dunia Putra · 1 orang/.test(A.$('#mb-stat').textContent), 'main bareng tersambung: ' + A.$('#mb-stat')?.textContent);
check(A.w.SQ.charObj.userData.role === 'santri', 'avatar sendiri sesuai peran');
check(A.$$('#mb .bar button').some(b => b.textContent.startsWith('Prestasi')), 'tombol Prestasi dari misi.js');
check(A.$$('#editbar button').some(b => b.textContent === 'Kirim usulan') && A.$$('#editbar button').some(b => b.textContent === 'Peta resmi'), 'tombol bangun.js di editbar');

const M = await open(mudir);
await sleep(1500);
check(/Dunia Putra · 2 orang/.test(M.$('#mb-stat').textContent), 'Mudir masuk: ' + M.$('#mb-stat').textContent);
await sleep(300);
check(/Dunia Putra · 2 orang/.test(A.$('#mb-stat').textContent), 'santri melihat 2 orang');
check(A.w.SQ.scene.children.some(o => o.userData && o.userData.role === 'mudir'), 'avatar Mudir tampil di layar santri');
check(M.$$('#editbar button').some(b => b.textContent === 'Terbitkan') && M.$$('#mb .bar button').some(b => /^Usulan/.test(b.textContent)), 'tombol Mudir');
// Santri berjalan ke masjid: tombol misi muncul.
const P = A.w.SQ.player; P.x = 38; P.z = 44 + 8 + 1;
await sleep(900);
const here = A.$$('#mb .bar button').find(b => b.textContent.startsWith('Misi di sini'));
check(here && !here.hidden, 'tombol Misi di sini muncul dekat masjid');
here?.click(); await sleep(100);
check(!A.$('#modal').hidden && /Misi di Masjid/.test(A.$('#m-title').textContent), 'modal misi peta asli terbuka');
// Obrolan
A.$('#mb-open').click();
A.$('#mb-form input').value = 'Assalamu\'alaikum';
A.$('#mb-form').dispatchEvent(new A.w.Event('submit', { cancelable: true }));
await sleep(400);
check(/Fahri:Assalamu'alaikum/.test(M.$('#mb-log').textContent), 'obrolan sampai ke Mudir');
// Mudir menerbitkan: santri menerima peta baru
M.w.SQ.L.buildings.push({ id: 'kosong_tes', type: 'kosong', name: 'Ruang Kosong Tes', x: 70, z: 40, w: 16, d: 12, rot: 0, style: { text: 'RUANG KOSONG' } });
M.$$('#editbar button').find(b => b.textContent === 'Terbitkan').click();
M.$$('#m-body button').find(b => b.textContent === 'Terbitkan ke semua pemain').click();
await sleep(800);
check(A.w.SQ.L.buildings.some(b => b.id === 'kosong_tes'), 'peta santri diperbarui setelah Mudir menerbitkan');
// Putri tidak melihat dunia putra
const O = await open(ospen);
await sleep(1500);
check(/Dunia Putri · 1 orang/.test(O.$('#mb-stat').textContent) && O.w.SQ.charObj.userData.role === 'ospen', 'OSPEN putri di dunianya sendiri');
check(O.w.SQ.L.buildings.some(b => b.id === 'kosong_tes'), 'OSPEN memuat peta resmi terbaru');
// Tanpa masuk: peta tetap jalan sendiri
const G = await open(null);
await sleep(1200);
check(/Masuk/.test(G.$('#mb-stat').textContent) && G.w.SQ.scene, 'tanpa masuk: peta jalan, ada ajakan masuk');
for (const [n, x] of [['santri', A], ['mudir', M], ['ospen', O], ['tamu', G]]) check(!x.errors.length, `tanpa galat skrip (${n}): ${x.errors.slice(0, 3).join(' | ')}`);
console.log(`lolos ${ok}, gagal ${bad}`);
for (const x of [A, M, O, G]) x.w.close();
rt.close(); server.close(); db.close(); process.exit(bad ? 1 : 0);
