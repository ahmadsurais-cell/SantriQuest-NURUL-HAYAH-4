/* Masuk dari aplikasi yang dipasang (web/kembali.js): tab tempat Carios kembali tidak membuka peta, jendela aplikasinya yang melanjutkan. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const kode = readFileSync(new URL('../../web/kembali.js', import.meta.url), 'utf8');
/** Satu jendela. `simpan` dipakai bersama, seperti aplikasi dari Chrome dan tab Chrome di HP yang sama. */
function jendela(simpan, alamat, { aplikasi = false, tampak = true } = {}) {
  const u = new URL(alamat, 'https://game.example'), ke = [], dengar = {};
  const on = (n, f) => { (dengar[n] ||= []).push(f); }, document = { visibilityState: tampak ? 'visible' : 'hidden', addEventListener: on };
  vm.runInNewContext(kode, { navigator: {}, matchMedia: q => ({ matches: aplikasi && q.includes('standalone') }), document, addEventListener: on,
    location: { pathname: u.pathname, search: u.search, hash: u.hash, replace: x => ke.push(x) },
    localStorage: { getItem: k => simpan.get(k) ?? null, setItem: (k, v) => simpan.set(k, String(v)), removeItem: k => simpan.delete(k) } });
  const kabar = (n, e) => (dengar[n] || []).forEach(f => f(e));
  return { ke, tekanMasuk: () => kabar('click', { target: { closest: s => (s === 'a[href="/masuk/carios"]' ? {} : null) } }),
    tampil: () => { document.visibilityState = 'visible'; kabar('visibilitychange'); }, kabar };
}

test('masuk dari aplikasi: tab berhenti di Berhasil masuk, aplikasi melanjutkan ke peta', () => {
  for (const tujuan of ['/peta', '/lobi']) {
    const simpan = new Map(), app = jendela(simpan, '/', { aplikasi: true });
    assert.deepEqual(app.ke, []);
    app.tekanMasuk();
    assert.deepEqual(jendela(simpan, `${tujuan}#masuk`).ke, ['/web/kembali.html']);
    app.tampil();
    assert.deepEqual(app.ke, [`${tujuan}#masuk`]);
    app.kabar('focus');
    assert.equal(app.ke.length, 1, 'hanya sekali');
    assert.equal(simpan.size, 0);
  }
});

test('aplikasi yang sempat dimatikan sistem tetap melanjutkan, dan yang tersembunyi menunggu sampai tampak', () => {
  const simpan = new Map();
  jendela(simpan, '/', { aplikasi: true }).tekanMasuk();
  jendela(simpan, '/peta#masuk');
  const baru = jendela(simpan, '/', { aplikasi: true, tampak: false });
  baru.kabar('storage'); assert.deepEqual(baru.ke, []);
  baru.tampil(); assert.deepEqual(baru.ke, ['/peta#masuk']);
});

test('Carios yang kembali di jendela aplikasi sendiri langsung ke peta', () => {
  const simpan = new Map();
  jendela(simpan, '/', { aplikasi: true }).tekanMasuk();
  assert.deepEqual(jendela(simpan, '/peta#masuk', { aplikasi: true }).ke, []);
  assert.equal(simpan.size, 0);
});

test('masuk dari peramban tetap di website', () => {
  const simpan = new Map();
  jendela(simpan, '/', { aplikasi: true }).tekanMasuk(); // percobaan aplikasi yang ditinggalkan
  jendela(simpan, '/').tekanMasuk();
  assert.deepEqual(jendela(simpan, '/peta#masuk').ke, []);
  assert.deepEqual(jendela(simpan, '/', { aplikasi: true }).ke, []);
});

test('percobaan aplikasi yang dibatalkan lalu diulang dari tab tetap pulang ke aplikasi', () => {
  const simpan = new Map();
  jendela(simpan, '/', { aplikasi: true }).tekanMasuk();
  jendela(simpan, '/?gagal=batal').tekanMasuk();
  assert.deepEqual(jendela(simpan, '/peta#masuk').ke, ['/web/kembali.html']);
});

test('memilih main di peramban membatalkan kepulangan ke aplikasi; tanda basi dan tujuan asing diabaikan', () => {
  const simpan = new Map();
  jendela(simpan, '/', { aplikasi: true }).tekanMasuk();
  jendela(simpan, '/peta#masuk');
  assert.deepEqual(jendela(simpan, '/peta#masuk').ke, [], 'tombol di kembali.html');
  assert.deepEqual(jendela(simpan, '/', { aplikasi: true }).ke, [], 'aplikasi mulai dari layar masuk');
  for (const isi of [`${Date.now() - 3 * 60000} /peta`, `${Date.now()} https://lain.example`, `${Date.now()} //lain.example`, 'rusak /peta'])
    assert.deepEqual(jendela(new Map([['sq_kembali', isi]]), '/', { aplikasi: true }).ke, [], isi);
});
