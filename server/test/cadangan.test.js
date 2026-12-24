/* Cadangan basis data: bisa dibuat saat server menulis, utuh, bisa dipasang kembali, dan yang lama dibuang. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { openDb } from '../src/db.js';
import { backup, inspect, list, restore, settings } from '../alat/cadangan.mjs';

const alat = fileURLToPath(new URL('../alat/cadangan.mjs', import.meta.url));
const tempat = () => { const root = mkdtempSync(join(tmpdir(), 'sq-cadangan-')); return { root, dbPath: join(root, 'data', 'santriquest.db'), dir: join(root, 'cadangan'), keep: 3 }; };
const orang = (db, name) => db.savePerson({ id: 'id-' + name, name, username: name.toLowerCase(), role: 'santri', side: 'L' });

test('cadangan dibuat saat basis data sedang dipakai, utuh, dan berisi data terbaru', async () => {
  const cfg = tempat(), db = openDb(cfg.dbPath);
  try {
    const a = orang(db, 'Fahri'); orang(db, 'Andra');
    db.addHabits(a.id, 20000, { masjid: 42 });
    const r = await backup(cfg, new Date('2026-12-24T02:30:00Z'));
    assert.equal(r.file, join(cfg.dir, 'santriquest-20261224-023000.db.gz'));
    assert.deepEqual(r.isi.pemain, 2);
    assert.equal(statSync(r.file).mode & 0o777, 0o600, 'hanya pemilik yang bisa membaca cadangan');
    assert.deepEqual(readdirSync(cfg.dir), ['santriquest-20261224-023000.db.gz'], 'tidak ada berkas sementara yang tertinggal');
    // Isi cadangan adalah basis data SQLite yang sah dan memuat data yang baru saja ditulis.
    const raw = join(cfg.root, 'periksa.db'); writeFileSync(raw, gunzipSync(readFileSync(r.file)));
    assert.equal(inspect(raw).pemain, 2);
    const salinan = openDb(raw);
    assert.deepEqual(salinan.habitsOf(a.id, 0).map(h => [h.key, h.seconds]), [['masjid', 42]]);
    assert.deepEqual(salinan.players().map(p => p.name), ['Andra', 'Fahri']);
    salinan.close();
    // Server tetap bisa menulis sesudahnya.
    orang(db, 'Hani');
    assert.equal(db.players().length, 3);
  } finally { db.close(); rmSync(cfg.root, { recursive: true, force: true }); }
});

test('hanya cadangan terbaru yang disimpan, dan berkas lain di folder itu tidak disentuh', async () => {
  const cfg = tempat(), db = openDb(cfg.dbPath);
  try {
    orang(db, 'Fahri');
    for (const day of ['20', '21', '22', '23', '24']) await backup(cfg, new Date(`2026-12-${day}T02:30:00Z`));
    assert.deepEqual(list(cfg.dir), ['22', '23', '24'].map(d => `santriquest-202612${d}-023000.db.gz`));
    writeFileSync(join(cfg.dir, 'catatan-saya.txt'), 'jangan dihapus');
    const r = await backup(cfg, new Date('2026-12-25T02:30:00Z'));
    assert.deepEqual(r.dibuang, ['santriquest-20261222-023000.db.gz']);
    assert.ok(existsSync(join(cfg.dir, 'catatan-saya.txt')));
    assert.equal(list(cfg.dir).length, 3);
  } finally { db.close(); rmSync(cfg.root, { recursive: true, force: true }); }
});

test('cadangan bisa dipasang kembali, dan basis data sebelumnya tidak hilang', async () => {
  const cfg = tempat();
  try {
    let db = openDb(cfg.dbPath);
    orang(db, 'Fahri'); orang(db, 'Andra');
    const { file } = await backup(cfg, new Date('2026-12-24T02:30:00Z'));
    orang(db, 'SalahHapus');                         // perubahan sesudah cadangan
    for (const p of db.players()) db.removePlayer(p.id);   // lalu datanya rusak atau terhapus
    assert.equal(db.players().length, 0);
    db.close();
    const r = await restore(cfg, file, new Date('2026-12-24T09:00:00Z'));
    assert.equal(r.isi.pemain, 2);
    assert.ok(r.lama && existsSync(r.lama), 'basis data sebelumnya disimpan dengan nama lain');
    db = openDb(cfg.dbPath);
    assert.deepEqual(db.players().map(p => p.name), ['Andra', 'Fahri']);
    orang(db, 'Baru');                               // basis data yang dipasang bisa langsung dipakai
    assert.equal(db.players().length, 3);
    db.close();
  } finally { rmSync(cfg.root, { recursive: true, force: true }); }
});

test('berkas yang rusak atau bukan basis data SantriQuest ditolak tanpa mengubah apa pun', async () => {
  const cfg = tempat(), db = openDb(cfg.dbPath);
  try {
    orang(db, 'Fahri');
    const { file } = await backup(cfg, new Date('2026-12-24T02:30:00Z'));
    db.close();
    const rusak = join(cfg.root, 'rusak.db.gz'); writeFileSync(rusak, readFileSync(file).subarray(0, 200));
    const asing = join(cfg.root, 'asing.db'); writeFileSync(asing, 'ini bukan basis data');
    const sebelum = readFileSync(cfg.dbPath);
    await assert.rejects(restore(cfg, rusak));
    await assert.rejects(restore(cfg, asing));
    await assert.rejects(restore(cfg, join(cfg.root, 'tidak-ada.db.gz')), /tidak ditemukan/);
    assert.deepEqual(readFileSync(cfg.dbPath), sebelum, 'basis data yang sedang dipakai tidak berubah');
    assert.deepEqual(readdirSync(join(cfg.root, 'data')).filter(f => f.includes('pulih')), [], 'tidak ada berkas sementara yang tertinggal');
    await assert.rejects(backup({ ...cfg, dbPath: join(cfg.root, 'tidak-ada.db') }), /tidak ditemukan/);
  } finally { rmSync(cfg.root, { recursive: true, force: true }); }
});

test('pengaturan cadangan dibaca dari lingkungan, dan perintahnya berjalan dari baris perintah', () => {
  assert.equal(settings({}).keep, 14);
  assert.equal(settings({ BACKUP_KEEP: '30', BACKUP_DIR: '/mnt/cadangan', DB_PATH: '/x/y.db' }).dir, '/mnt/cadangan');
  for (const bad of ['0', '-1', '2.5', 'banyak']) assert.throws(() => settings({ BACKUP_KEEP: bad }), /tidak sah/);
  const cfg = tempat(), db = openDb(cfg.dbPath);
  try {
    orang(db, 'Fahri'); db.close();
    const env = { ...process.env, DB_PATH: cfg.dbPath, BACKUP_DIR: cfg.dir, BACKUP_KEEP: '2', NODE_NO_WARNINGS: '1' };
    const run = (...args) => execFileSync(process.execPath, [alat, ...args], { env, encoding: 'utf8' });
    assert.match(run('--daftar'), /Belum ada cadangan/);
    assert.match(run(), /Cadangan dibuat: .*santriquest-\d{8}-\d{6}\.db\.gz \(.*1 pemain\)/);
    assert.match(run('--daftar'), /^santriquest-\d{8}-\d{6}\.db\.gz {2}\d/);
    const file = join(cfg.dir, list(cfg.dir)[0]);
    assert.match(run('--pulihkan', file), /Cadangan dipasang .* 1 pemain/);
    assert.throws(() => run('--entah'), /Pilihan tidak dikenal/);
    assert.throws(() => run('--pulihkan'), /Sebutkan berkas cadangannya/);
  } finally { rmSync(cfg.root, { recursive: true, force: true }); }
});
