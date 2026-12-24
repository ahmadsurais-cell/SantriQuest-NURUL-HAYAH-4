#!/usr/bin/env node
/* Cadangan basis data SantriQuest.

   Pemakaian (dari folder server/):
     npm run cadangan                       membuat cadangan baru dan membuang yang lama
     npm run cadangan -- --daftar           menampilkan cadangan yang ada
     npm run pulihkan -- <berkas.db.gz>     memeriksa cadangan lalu memasangnya (server harus dimatikan dulu)

   Cara kerjanya:
   - Salinan dibuat dengan VACUUM INTO, jadi aman walau server sedang berjalan dan sedang menulis.
   - Salinan diperiksa (PRAGMA integrity_check) sebelum dianggap jadi, lalu dimampatkan (.db.gz).
   - Hanya BACKUP_KEEP cadangan terbaru yang disimpan (bawaan 14).
   - Tempatnya BACKUP_DIR (bawaan server/cadangan). Supaya selamat bila disk mesin ini rusak, arahkan BACKUP_DIR
     ke disk lain, atau salin isi folder itu ke tempat lain secara berkala. */
import { DatabaseSync } from 'node:sqlite';
import { chmodSync, copyFileSync, createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const NAMA = /^santriquest-\d{8}-\d{6}\.db\.gz$/;

export function settings(env = process.env) {
  const keep = env.BACKUP_KEEP === undefined || env.BACKUP_KEEP === '' ? 14 : Number(env.BACKUP_KEEP);
  if (!Number.isInteger(keep) || keep < 1 || keep > 3650) throw new Error('BACKUP_KEEP tidak sah: harus bilangan bulat 1 sampai 3650.');
  return {
    dbPath: resolve(env.DB_PATH || join(here, '../data/santriquest.db')),
    dir: resolve(env.BACKUP_DIR || join(here, '../cadangan')),
    keep
  };
}

const stamp = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
const quote = text => `'${String(text).replace(/'/g, "''")}'`;

/** Memeriksa sebuah berkas basis data: utuh, dan berisi tabel pemain. Mengembalikan ringkasan isinya. */
export function inspect(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const check = db.prepare('PRAGMA integrity_check').all().map(r => Object.values(r)[0]);
    if (check.length !== 1 || check[0] !== 'ok') throw new Error('berkas tidak utuh: ' + check.slice(0, 3).join('; '));
    const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(r => r.name));
    if (!tables.has('players')) throw new Error('bukan basis data SantriQuest (tabel players tidak ada)');
    const count = t => (tables.has(t) ? db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n : 0);
    return { pemain: count('players'), sesi: count('sessions'), tabel: tables.size };
  } finally { db.close(); }
}

export const list = dir => (existsSync(dir) ? readdirSync(dir).filter(f => NAMA.test(f)).sort() : []);

/** Membuat satu cadangan dan membuang yang lebih lama dari batas. Mengembalikan { file, bytes, isi, dibuang }. */
export async function backup({ dbPath, dir, keep }, now = new Date()) {
  if (!existsSync(dbPath)) throw new Error(`Basis data tidak ditemukan: ${dbPath}`);
  mkdirSync(dir, { recursive: true });
  const name = `santriquest-${stamp(now)}.db`, raw = join(dir, name), file = raw + '.gz', part = file + '.sebagian';
  for (const leftover of [raw, part]) rmSync(leftover, { force: true });
  try {
    const db = new DatabaseSync(dbPath);
    try { db.exec(`VACUUM INTO ${quote(raw)}`); } finally { db.close(); }
    const isi = inspect(raw);
    await pipeline(createReadStream(raw), createGzip({ level: 9 }), createWriteStream(part, { mode: 0o600 }));
    renameSync(part, file);           // nama akhir baru muncul setelah berkasnya lengkap
    chmodSync(file, 0o600);
    const all = list(dir), dibuang = all.slice(0, Math.max(0, all.length - keep));
    for (const old of dibuang) rmSync(join(dir, old), { force: true });
    return { file, bytes: statSync(file).size, isi, dibuang };
  } finally {
    for (const leftover of [raw, part]) rmSync(leftover, { force: true });
  }
}

/**
 * Memasang sebuah cadangan sebagai basis data. Server harus sudah dimatikan.
 * Basis data yang sedang dipakai tidak dihapus: disalin dulu ke `<nama>.sebelum-pulih-<waktu>`.
 */
export async function restore({ dbPath }, file, now = new Date()) {
  if (!existsSync(file)) throw new Error(`Berkas cadangan tidak ditemukan: ${file}`);
  mkdirSync(dirname(dbPath), { recursive: true });
  const tmp = `${dbPath}.pulih-${stamp(now)}`;
  try {
    if (file.endsWith('.gz')) await pipeline(createReadStream(file), createGunzip(), createWriteStream(tmp, { mode: 0o600 }));
    else copyFileSync(file, tmp);
    const isi = inspect(tmp);
    let lama = null;
    if (existsSync(dbPath)) { lama = `${dbPath}.sebelum-pulih-${stamp(now)}`; renameSync(dbPath, lama); }
    // Catatan sementara (WAL) milik basis data lama tidak boleh ikut dipakai basis data yang dipasang.
    for (const side of ['-wal', '-shm']) if (existsSync(dbPath + side)) renameSync(dbPath + side, (lama || dbPath + '.lama') + side);
    renameSync(tmp, dbPath);
    return { isi, lama };
  } finally { rmSync(tmp, { force: true }); }
}

const besar = n => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

async function main(args) {
  const cfg = settings();
  if (args[0] === '--daftar') {
    const all = list(cfg.dir);
    console.log(all.length ? all.map(f => `${f}  ${besar(statSync(join(cfg.dir, f)).size)}`).join('\n') : `Belum ada cadangan di ${cfg.dir}`);
  } else if (args[0] === '--pulihkan') {
    if (!args[1]) throw new Error('Sebutkan berkas cadangannya: npm run pulihkan -- cadangan/santriquest-....db.gz');
    const r = await restore(cfg, resolve(args[1]));
    console.log(`Cadangan dipasang ke ${cfg.dbPath}: ${r.isi.pemain} pemain.`);
    if (r.lama) console.log(`Basis data sebelumnya disimpan sebagai ${r.lama}`);
  } else if (!args.length) {
    const r = await backup(cfg);
    console.log(`Cadangan dibuat: ${r.file} (${besar(r.bytes)}, ${r.isi.pemain} pemain).` + (r.dibuang.length ? ` ${r.dibuang.length} cadangan lama dibuang.` : ''));
  } else throw new Error(`Pilihan tidak dikenal: ${args[0]}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch(err => { console.error('GAGAL: ' + err.message); process.exit(1); });
