/* Penyimpanan Tahap 1 di SQLite: status pemain, hitungan kegiatan per hari, dan letak benda yang dipindahkan.
   Data pemain ikut terhapus lewat kunci asing saat pemain menghapus datanya. */
export function simpanPondok(raw) {
  raw.exec(`
    CREATE TABLE IF NOT EXISTS pondok (player_id INTEGER PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, data TEXT NOT NULL, at INTEGER NOT NULL);
    -- hari 0 dipakai untuk yang hanya sekali selamanya, misalnya XP dari satu misi
    CREATE TABLE IF NOT EXISTS kegiatan (player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, hari INTEGER NOT NULL, jenis TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (player_id, hari, jenis)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS letak_benda (dunia TEXT NOT NULL CHECK (dunia IN ('L', 'P')), benda TEXT NOT NULL, x REAL NOT NULL, z REAL NOT NULL, a REAL NOT NULL,
      player_id INTEGER REFERENCES players(id) ON DELETE CASCADE, hari INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (dunia, benda)) WITHOUT ROWID;`);
  const q = {
    status: raw.prepare('SELECT data FROM pondok WHERE player_id = ?'),
    simpan: raw.prepare('INSERT INTO pondok (player_id, data, at) SELECT id, ?, ? FROM players WHERE id = ? ON CONFLICT (player_id) DO UPDATE SET data = excluded.data, at = excluded.at'),
    hitung: raw.prepare('SELECT n FROM kegiatan WHERE player_id = ? AND hari = ? AND jenis = ?'),
    tambah: raw.prepare('INSERT INTO kegiatan (player_id, hari, jenis, n) VALUES (?, ?, ?, 1) ON CONFLICT (player_id, hari, jenis) DO UPDATE SET n = n + 1'),
    pangkas: raw.prepare('DELETE FROM kegiatan WHERE hari > 0 AND hari < ?'),
    letak: raw.prepare('SELECT l.*, p.name AS oleh FROM letak_benda l LEFT JOIN players p ON p.id = l.player_id WHERE l.dunia = ?'),
    taruh: raw.prepare('INSERT INTO letak_benda (dunia, benda, x, z, a, player_id, hari, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (dunia, benda) DO UPDATE SET x = excluded.x, z = excluded.z, a = excluded.a, player_id = excluded.player_id, hari = excluded.hari, at = excluded.at'),
    angkat: raw.prepare('DELETE FROM letak_benda WHERE dunia = ? AND benda = ?')
  };
  return {
    status(id) { const r = q.status.get(id); if (!r) return null; try { return JSON.parse(r.data); } catch { return null; } },
    simpanStatus(id, s) { q.simpan.run(JSON.stringify(s), Date.now(), id); },
    hitung: (id, hari, jenis) => q.hitung.get(id, hari, jenis)?.n ?? 0,
    tambah(id, hari, jenis) { q.pangkas.run(hari - 60); q.tambah.run(id, hari, jenis); },
    letak: w => q.letak.all(w),
    simpanLetak(w, l) { q.taruh.run(w, l.benda, l.x, l.z, l.a, l.pemain, l.hari, l.at); },
    hapusLetak(w, ids) { for (const b of ids) q.angkat.run(w, b); }
  };
}
