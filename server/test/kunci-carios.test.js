/* KUNCI "Masuk dengan Carios" (paten, permintaan Ahmad Surais 24-12-2026). Penjelasannya di CLAUDE.md.
   Uji ini gagal bila layar masuk Carios terlewati, ada jalur masuk lain, atau Client ID, alamat kembali, atau alur Carios berubah.
   Bila uji ini gagal setelah sebuah pembaruan, yang diperbaiki adalah pembaruannya, bukan uji ini. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import vm from 'node:vm';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { hash, token } from '../src/session.js';

// Nilai yang terdaftar di Carios. Ditulis ulang di sini dengan sengaja: jangan diambil dari kode yang diuji.
const CARIOS = 'https://cariosin.com', CLIENT_ID = '7xkjs6yu88xsxyffvbcjteo7', SCOPE = 'openid profile username school';
const SERVER = 'https://semesta.nurulhayah.com', KEMBALI_WEB = `${SERVER}/masuk`, KEMBALI_APK = 'com.nurulhayah4.santriquest:/callback';

const baca = p => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const config = loadConfig({ NODE_ENV: 'production', PUBLIC_URL: SERVER, DB_PATH: ':memory:', DEV_LOGIN: '1' });
let game, base, db, ditukar = [];
/** Carios tiruan: menerima kode apa pun dan mencatat permintaan penukarannya. */
const caro = async (url, o) => {
  if (String(url) === `${CARIOS}/oauth/token`) { ditukar.push(Object.fromEntries(new URLSearchParams(o.body))); return Response.json({ access_token: 'at' }); }
  assert.equal(String(url), `${CARIOS}/oauth/userinfo`);
  return Response.json({ sub: 'kunci-1', name: 'Santri Uji', preferred_username: 'santri_uji', carios_role: 'santri', carios_side: 'L' });
};
before(async () => {
  db = openDb(':memory:');
  game = createServer(createApp(config, db, { fetchImpl: caro }));
  await new Promise(r => game.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${game.address().port}`;
});
after(() => { game.close(); db.close(); });
const get = (path, cookie) => fetch(base + path, { redirect: 'manual', headers: cookie ? { cookie } : {} });
const jar = res => res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
const sesiLama = () => {
  const p = db.savePerson({ id: 'lama', name: 'Pemain Lama', username: 'lama', role: 'santri', side: 'L' }), t = token();
  db.newSession(hash(t), p.id, Date.now() + 3600e3);
  return `sq_sesi=${t}`;
};

test('KUNCI: pengaturan Carios tetap yang terdaftar', () => {
  assert.deepEqual([config.cariosUrl, config.clientId, config.clientSecret, config.scope, config.redirect], [CARIOS, CLIENT_ID, '', SCOPE, KEMBALI_WEB]);
  assert.deepEqual(config.appRedirects, [KEMBALI_APK]);
  assert.equal(config.devLogin, false, 'login coba tidak pernah aktif di production');
  assert.ok(config.sessionDays <= 0.5, `sesi bawaan paling lama 12 jam, bukan ${config.sessionDays} hari`);
});

test('KUNCI: alamat utama selalu layar masuk, juga saat sesi lama masih berlaku', async () => {
  for (const cookie of [undefined, sesiLama()]) {
    const res = await get('/', cookie);
    assert.deepEqual([res.status, res.headers.get('location')], [200, null], 'alamat utama tidak boleh mengalihkan ke peta');
    const html = await res.text();
    assert.match(html, /src="\/web\/lobi\.js"/); assert.doesNotMatch(html, /window\.SQ|main-bareng/);
  }
});

test('KUNCI: peta tertutup tanpa sesi, dan halamannya membawa penjaga', async () => {
  for (const path of ['/peta', '/peta?masuk=1', '/peta?sq_main=1']) {
    const res = await get(path);
    assert.deepEqual([res.status, res.headers.get('location')], [302, '/'], path);
  }
  assert.equal((await get('/peta', 'sq_sesi=palsu')).status, 302);
  const html = await (await get('/peta', sesiLama())).text();
  const skrip = /<script>(\(function\(\)\{try\{var s=sessionStorage;.*?)<\/script>/.exec(html);
  assert.ok(skrip, 'penjaga ada di halaman peta');
  assert.ok(skrip.index < html.indexOf('</head>'), 'penjaga berjalan sebelum peta');
  const buka = (tanda, isi = {}) => {
    const ke = [], simpan = new Map(Object.entries(isi));
    vm.runInNewContext(skrip[1], { location: { hash: tanda, pathname: '/peta', replace: u => ke.push(u) }, history: { replaceState() {} },
      sessionStorage: { getItem: k => simpan.get(k) ?? null, setItem: (k, v) => simpan.set(k, v) } });
    return { ke, simpan };
  };
  assert.deepEqual(buka('').ke, ['/'], 'peta yang dibuka langsung diantar ke layar masuk');
  const baru = buka('#masuk');
  assert.deepEqual([baru.ke, baru.simpan.get('sq_main')], [[], '1'], 'yang baru masuk lewat Carios tetap di peta');
  assert.deepEqual(buka('', { sq_main: '1' }).ke, [], 'memuat ulang saat bermain tidak mengeluarkan pemain');
});

test('KUNCI: alur masuk Carios lengkap dengan state, PKCE, dan sesi HttpOnly', async () => {
  const mulai = await get('/masuk/carios');
  const to = new URL(mulai.headers.get('location')), q = Object.fromEntries(to.searchParams);
  assert.equal(to.origin + to.pathname, `${CARIOS}/oauth/authorize`);
  assert.deepEqual([q.response_type, q.client_id, q.redirect_uri, q.scope, q.code_challenge_method], ['code', CLIENT_ID, KEMBALI_WEB, SCOPE, 'S256']);
  assert.ok(q.state.length >= 43);
  for (const c of mulai.headers.getSetCookie()) assert.match(c, /HttpOnly; SameSite=Lax; Secure$/);
  const verifier = /sq_pkce=([^;]+)/.exec(jar(mulai))[1];
  assert.equal(createHash('sha256').update(verifier).digest('base64url'), q.code_challenge);
  const kode = 'k'.repeat(43);
  ditukar = [];
  assert.equal((await get(`/masuk?code=${kode}&state=salah`, jar(mulai))).headers.get('location'), '/?gagal=state');
  assert.equal((await get(`/masuk?code=${kode}&state=${q.state}`)).headers.get('location'), '/?gagal=state');
  assert.equal((await get(`/masuk?code=${kode}&state=${q.state}&iss=https://lain.example`, jar(mulai))).headers.get('location'), '/?gagal=carios');
  assert.equal(ditukar.length, 0, 'kode tidak ditukar bila state atau penerbitnya salah');
  const selesai = await get(`/masuk?code=${kode}&state=${q.state}&iss=${CARIOS}`, jar(mulai));
  assert.equal(selesai.headers.get('location'), '/peta#masuk');
  assert.deepEqual([ditukar[0].client_id, ditukar[0].redirect_uri, ditukar[0].code_verifier], [CLIENT_ID, KEMBALI_WEB, verifier]);
  const sesi = selesai.headers.getSetCookie().find(c => c.startsWith('sq_sesi='));
  assert.match(sesi, /; Max-Age=43200; HttpOnly; SameSite=Lax; Secure$/);
});

test('KUNCI: sesi panjang dari versi lama dibuang saat server dinyalakan', () => {
  const p = db.savePerson({ id: 'panjang', name: 'Sesi Panjang' }), kini = Date.now(), batas = config.sessionDays * 86400e3 + 60e3;
  db.newSession('sesi-30-hari', p.id, kini + 30 * 86400e3); db.newSession('sesi-baru', p.id, kini + config.sessionDays * 86400e3);
  db.purge(kini, batas);
  assert.deepEqual([!!db.bySession('sesi-30-hari'), !!db.bySession('sesi-baru')], [false, true]);
  assert.match(baca('server/src/server.js'), /db\.purge\(Date\.now\(\), config\.sessionDays/);
});

test('KUNCI: aplikasi Android hanya menukar kode dengan alamat kembalinya sendiri', async () => {
  const kirim = redirect => fetch(`${base}/api/masuk/kode`, { method: 'POST', headers: { 'x-santriquest': '1', 'content-type': 'application/json' },
    body: JSON.stringify({ code: 'k'.repeat(43), verifier: 'v'.repeat(43), redirect }) });
  assert.equal((await kirim('com.lain:/callback')).status, 400);
  const res = await kirim(KEMBALI_APK), data = await res.json();
  assert.deepEqual([res.status, data.tujuan, data.umur], [200, '/peta#masuk', 43200]);
});

test('KUNCI: tidak ada jalur masuk lain', async () => {
  for (const path of ['/masuk/coba', '/masuk/coba?peran=mudir', '/masuk/coba?peran=santri&sisi=L&nama=X']) {
    const res = await get(path);
    assert.deepEqual([res.status, res.headers.getSetCookie()], [404, []], path);
  }
  // Sesi hanya lahir di tiga tempat: kembali dari Carios (web), penukaran kode Carios (APK), dan login coba (mati di production).
  const app = baca('server/src/app.js');
  const hitung = (teks, re) => (teks.match(re) || []).length;
  assert.equal(hitung(app, /\bstartSession\(res/g), 2, 'startSession: hanya /masuk dan /masuk/coba');
  assert.equal(hitung(app, /\bnewSession\(/g), 4, 'newSession: definisinya, db.newSession di dalamnya, startSession, dan /api/masuk/kode');
  assert.equal(hitung(app, /\bsignIn\(/g), 3, 'signIn: definisinya, /masuk, dan /api/masuk/kode');
  assert.deepEqual([...app.matchAll(/'((?:GET|POST) [^']*masuk[^']*)'/g)].map(m => m[1]).sort(),
    ['GET /masuk', 'GET /masuk/carios', 'GET /masuk/coba', 'POST /api/masuk/kode'], 'alamat masuk baru tidak boleh ditambah');
  for (const f of readdirSync(new URL('../src/', import.meta.url)).filter(f => !['app.js', 'db.js'].includes(f)))
    assert.doesNotMatch(baca(`server/src/${f}`), /newSession|INSERT INTO sessions/i, `${f} tidak boleh membuat sesi`);
});

/** Menjalankan lobi.js di dokumen tiruan, lalu mengembalikan isi layarnya. */
async function layar(path, { me = null, tanda = null, putus = false } = {}) {
  const el = () => ({ innerHTML: '', hidden: true, dataset: {}, querySelector: () => el(), querySelectorAll: () => [], setAttribute() {} });
  const lobi = el(), ke = [], [pathname, hash] = [path.split('#')[0], path.includes('#') ? '#' + path.split('#')[1] : ''], simpan = new Map(tanda ? [['sq_main', tanda]] : []);
  const location = { pathname, hash, search: '', replace: u => ke.push(u) };
  const ctx = { document: { body: { classList: { toggle() {} } }, querySelector: s => (s === '#lobi' ? lobi : el()) }, location, window: {}, history: { replaceState() {} }, URLSearchParams, setTimeout,
    sessionStorage: { getItem: k => simpan.get(k) ?? null, setItem: (k, v) => simpan.set(k, v), removeItem: k => simpan.delete(k) },
    fetch: async u => {
      if (putus) throw new TypeError('putus');
      if (u === '/api/config') return Response.json({ devLogin: false, roles: {} });
      return me ? Response.json(me) : Response.json({ error: 'belum_masuk' }, { status: 401 });
    } };
  vm.runInNewContext(baca('web/lobi.js'), ctx);
  await new Promise(r => setTimeout(r, 30));
  return { html: lobi.innerHTML, ke };
}

test('KUNCI: layar masuk menampilkan tombol Carios dan tidak menawarkan peta', async () => {
  const me = { name: 'Fahri', role: 'santri', roleLabel: 'Santri', side: 'L', sideLabel: 'Putra', can: [], worlds: ['L'], avatar: { kulit: 0 } };
  const TOMBOL = /<a class="btn carios" href="\/masuk\/carios">Masuk dengan Carios<\/a>/;
  for (const [nama, opsi] of [['belum masuk', {}], ['sesi lama masih berlaku', { me }]]) {
    const { html } = await layar('/', opsi);
    assert.match(html, TOMBOL, nama); assert.doesNotMatch(html, /\/peta/, nama);
  }
  const putus = await layar('/', { putus: true });
  assert.match(putus.html, /Masuk dengan Carios perlu sambungan internet/); assert.doesNotMatch(putus.html, /\/peta/);
  // Yang sudah masuk sejak game dibuka (misalnya menekan tombol kembali) boleh kembali ke petanya.
  assert.match((await layar('/', { me, tanda: '1' })).html, /href="\/peta">Kembali ke peta/);
  assert.deepEqual((await layar('/lobi', { me })).ke, ['/'], 'lobi yang dibuka langsung diantar ke layar masuk');
  assert.match((await layar('/lobi#masuk', { me })).html, /Assalamu'alaikum, Fahri/);
});

test('KUNCI: tanpa sinyal, membuka game tidak pernah menampilkan peta', async () => {
  const simpanan = new Map(['/', '/lobi', '/peta'].map(p => [`${SERVER}${p}`, p])), dengar = {};
  vm.runInNewContext(baca('web/sw.js'), { URL, Response, location: { origin: SERVER }, self: { addEventListener: (n, f) => { dengar[n] = f; }, skipWaiting() {} },
    fetch: async () => { throw new TypeError('putus'); }, caches: { match: async u => simpanan.get(new URL(u.url || u, SERVER).href) } });
  const buka = async path => { let jawab; dengar.fetch({ request: { url: SERVER + path, method: 'GET', mode: 'navigate' }, respondWith: p => { jawab = p; } }); return jawab; };
  assert.equal(await buka('/'), '/');
  simpanan.delete(`${SERVER}/`);
  assert.equal(await buka('/'), '/lobi');
  assert.equal(await buka('/alamat-lain'), '/lobi');
  assert.equal(JSON.parse(baca('web/manifest.webmanifest')).start_url, '/');
});

test('KUNCI: website dan APK masuk lewat pintu yang sama', () => {
  for (const f of ['index.html', 'SantriQuest - NURUL HAYAH 4.html', 'sumber/template.html']) {
    const html = baca(f);
    assert.ok(html.includes(`var SERVER = '${SERVER}';`) && html.includes("location.replace(SERVER + '/')"), `${f} mengantar ke layar masuk server`);
  }
  const gradle = baca('android/app/build.gradle.kts');
  const nilai = Object.fromEntries([...gradle.matchAll(/buildConfigField\("String", "(\w+)", "\\"(.*?)\\""\)/g)].map(m => [m[1], m[2]]));
  assert.deepEqual(nilai, { CARIOS_URL: CARIOS, CARIOS_CLIENT_ID: CLIENT_ID, CARIOS_REDIRECT: KEMBALI_APK, CARIOS_SCOPE: SCOPE, SERVER_URL: SERVER });
  assert.match(baca('android/app/src/main/AndroidManifest.xml'), /<data android:scheme="com\.nurulhayah4\.santriquest" \/>/);
  const kt = baca('android/app/src/main/java/com/nurulhayah4/santriquest/MainActivity.kt');
  const onCreate = /override fun onCreate\([\s\S]*?\n    \}/.exec(kt)[0];
  assert.deepEqual([...onCreate.matchAll(/openServer\((.*?)\)/g)].map(m => m[1]), ['"/"'], 'aplikasi selalu dibuka di layar masuk');
  for (const wajib of ['"code_challenge_method", "S256"', '"state", state', 'data.getQueryParameter("state") != expected', 'if (url.path == "/masuk/carios") {'])
    assert.ok(kt.includes(wajib), `MainActivity: ${wajib}`);
});
