/* Obrolan suara jarak dekat. Suara hanya diteruskan ke pemain yang tokohnya berdekatan, di dunia yang sama, lewat server ini;
   HP pemain tidak pernah saling tersambung langsung, jadi alamat internet mereka tidak terbuka satu sama lain.
   Suara TIDAK direkam dan tidak ditulis ke mana pun (aturan 12): tiap potongan 60 ms diteruskan lalu dibuang.
   Bawaannya mati. Hanya Mudir yang bisa menyalakannya; Asatidz bisa mematikannya. */
import { can } from './roles.js';

export const SUARA = {
  jauh: 12,          // meter; lebih jauh dari ini suaranya tidak dikirim sama sekali
  sekaligus: 5,      // paling banyak pembicara yang didengar satu pemain pada saat yang sama
  maks: 520,         // byte tiap potongan: 60 ms suara 16 kHz
  ingat: 60_000      // yang baru didengar selama ini masih bisa dilaporkan
};

/** @param {{ raw, pemain:(w)=>Iterable, bisuSampai:(id)=>number }} A  Pemain = sambungan: { me, world, x, z, l, send(obj), biner(buf) } */
export function buatSuara({ raw, pemain, bisuSampai, sekarang = Date.now }) {
  raw.exec('CREATE TABLE IF NOT EXISTS setelan (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL) WITHOUT ROWID');
  const baca = raw.prepare('SELECT nilai FROM setelan WHERE kunci = ?'), tulis = raw.prepare('INSERT INTO setelan (kunci, nilai) VALUES (?, ?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai');
  let nyala = baca.get('suara')?.nilai === '1', tunggu = [];
  const semua = () => ['L', 'P'].flatMap(w => [...pemain(w)]), boleh = c => can(c.me.role, 'obrolan'), penyala = c => can(c.me.role, 'atur_peran'), pemati = c => can(c.me.role, 'buat_misi');
  const keadaan = c => ({ t: 'suara', nyala, boleh: boleh(c), jauh: SUARA.jauh, atur: penyala(c) ? 'penuh' : pemati(c) ? 'matikan' : null });
  const tolak = (c, alasan) => { const t = sekarang(); if (t - (c.suaraTolak || 0) < 3000) return; c.suaraTolak = t; c.send({ t: 'suara-tolak', alasan }); };
  /** Terdengar atau tidak: jaraknya, dan lantainya. Orang di tangga terdengar dari kedua lantai. */
  const terdengar = (a, b) => { const la = a.l || 0, lb = b.l || 0, j = Math.hypot(a.x - b.x, a.z - b.z); return j <= SUARA.jauh && (la === lb || la === 2 || lb === 2) ? j : null; };

  return {
    masuk(c) {
      c.dengar = new Map(); c.send(keadaan(c));
      if (can(c.me.role, 'moderasi')) { for (const r of tunggu) if (r.world === c.world) c.send({ t: 'laporan-suara', ...r.isi }); tunggu = tunggu.filter(r => r.world !== c.world); }
    },
    /** Satu potongan suara dari pemain. Diteruskan ke yang dekat, dengan nomor pemain di depannya. */
    terima(c, data) {
      if (data.length < 5 || data.length > SUARA.maks) return;
      if (!nyala) return tolak(c, 'Obrolan suara sedang dimatikan.');
      if (!boleh(c)) return tolak(c, 'Peranmu belum bisa mengobrol.');
      const t = sekarang(); if (bisuSampai(c.me.id) > t) return tolak(c, 'Kamu sedang dibisukan moderator.');
      let paket = null;
      for (const o of pemain(c.world)) {
        if (o === c || !o.dengar || !boleh(o)) continue; const j = terdengar(c, o); if (j === null) continue;
        const D = o.dengar, ini = D.get(c.me.id);
        if (!(ini && t - ini.at < 400)) { // pembicara baru: hanya diterima bila masih ada tempat, atau lebih dekat dari yang terjauh
          const aktif = [...D.entries()].filter(([, d]) => t - d.at < 400); if (aktif.length >= SUARA.sekaligus) { const far = aktif.reduce((a, b) => (b[1].j > a[1].j ? b : a)); if (far[1].j <= j) continue; far[1].at = t - 400; }
          for (const [id, d] of D) if (t - d.at > SUARA.ingat) D.delete(id);
        }
        D.set(c.me.id, { at: t, j });
        if (!paket) { paket = Buffer.allocUnsafe(data.length + 4); paket.writeUInt32LE(c.me.id, 0); data.copy(paket, 4); }
        o.biner(paket);
      }
    },
    /** Mudir menyalakan atau mematikan; Asatidz hanya bisa mematikan. Berlaku untuk kedua dunia dan diingat setelah server dimulai ulang. */
    atur(c, m) {
      const mau = m.nyala === true; if (mau ? !penyala(c) : !pemati(c)) return c.send({ t: 'tolak', alasan: mau ? "Hanya Mudir yang bisa menyalakan obrolan suara." : 'Hanya Asatidz dan Mudir yang bisa mematikan obrolan suara.' });
      if (mau === nyala) return; nyala = mau; tulis.run('suara', mau ? '1' : '0');
      for (const o of semua()) { o.send(keadaan(o)); o.send({ t: 'info', teks: `Obrolan suara ${mau ? 'dinyalakan' : 'dimatikan'} oleh ${c.me.name}.` }); }
    },
    /** Melaporkan pembicara yang baru didengar. Suaranya tidak ada rekamannya, jadi yang disampaikan ke moderator hanya namanya. */
    lapor(c, m) {
      const d = c.dengar?.get(m.id), t = sekarang(), o = [...pemain(c.world)].find(x => x.me.id === m.id); if (!d || !o || t - d.at > SUARA.ingat) return c.send({ t: 'tolak', alasan: 'Yang bisa dilaporkan hanya pemain yang baru saja kamu dengar.' });
      if (t - (c.laporSuara || 0) < 5000) return c.send({ t: 'tolak', alasan: 'Tunggu sebentar sebelum melapor lagi.' }); c.laporSuara = t;
      const isi = { id: o.me.id, name: o.me.name, role: o.me.role, oleh: c.me.name, at: t }; let n = 0;
      for (const x of pemain(c.world)) if (x !== c && x !== o && can(x.me.role, 'moderasi')) { x.send({ t: 'laporan-suara', ...isi }); n++; }
      if (!n) { tunggu.push({ world: c.world, isi }); if (tunggu.length > 50) tunggu.shift(); }
      c.send({ t: 'info', teks: n ? 'Laporan terkirim ke moderator.' : 'Laporan dicatat, dan disampaikan saat moderator masuk.' });
    },
    lupakan(id) { tunggu = tunggu.filter(r => r.isi.id !== id); for (const c of semua()) c.dengar?.delete(id); },
    get nyala() { return nyala; }
  };
}
