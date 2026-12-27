/* Obrolan suara jarak dekat. Suara hanya diteruskan ke pemain yang tokohnya berdekatan, di dunia yang sama, lewat server ini;
   HP pemain tidak pernah saling tersambung langsung, jadi alamat internet mereka tidak terbuka satu sama lain.
   Suara TIDAK direkam dan tidak ditulis ke mana pun (aturan 12): tiap potongan 60 ms diteruskan lalu dibuang.
   Pesan suara di Obrol berbeda: pemain sendiri yang merekam dan mengirimnya. Isinya hanya ada di ingatan server, paling lama satu jam,
   tidak pernah ditulis ke disk, dan hilang saat server dimulai ulang, saat pesannya dihapus, atau saat suara dimatikan.
   Bawaannya mati. Hanya Mudir yang bisa menyalakannya; Asatidz bisa mematikannya. */
import { can } from './roles.js';

export const SUARA = {
  jauh: 12,          // meter; lebih jauh dari ini suaranya tidak dikirim sama sekali
  sekaligus: 5,      // paling banyak pembicara yang didengar satu pemain pada saat yang sama
  maks: 520,         // byte tiap potongan: 60 ms suara 16 kHz
  ingat: 60_000,     // yang baru didengar selama ini masih bisa dilaporkan
  potong: 484,       // byte tiap 60 ms di pesan suara (4 kepala, 480 isi)
  detik: 15,         // panjang pesan suara paling lama
  klip: 20,          // pesan suara yang diingat untuk tiap dunia
  umur: 3_600_000    // pesan suara dilupakan sesudah satu jam
};

/** @param {{ raw, pemain:(w)=>Iterable, bisuSampai:(id)=>number }} A  Pemain = sambungan: { me, world, x, z, l, send(obj), biner(buf) } */
export function buatSuara({ raw, pemain, bisuSampai, diMasjid = () => false, padam = () => {}, sekarang = Date.now }) {
  raw.exec('CREATE TABLE IF NOT EXISTS setelan (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL) WITHOUT ROWID');
  const baca = raw.prepare('SELECT nilai FROM setelan WHERE kunci = ?'), tulis = raw.prepare('INSERT INTO setelan (kunci, nilai) VALUES (?, ?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai');
  let nyala = baca.get('suara')?.nilai === '1', tunggu = [], klipNo = Math.floor(sekarang() / 1000) % 1e6 * 1000; const toa = { L: null, P: null }, klip = new Map();   // toa: { id, luas }; klip: nomor -> { world, id, isi, at }
  const semua = () => ['L', 'P'].flatMap(w => [...pemain(w)]), boleh = c => can(c.me.role, 'obrolan'), penyala = c => can(c.me.role, 'atur_peran'), pemati = c => can(c.me.role, 'buat_misi');
  const keadaan = c => ({ t: 'suara', nyala, boleh: boleh(c), jauh: SUARA.jauh, atur: penyala(c) ? 'penuh' : pemati(c) ? 'matikan' : null });
  const tolak = (c, alasan) => { const t = sekarang(); if (t - (c.suaraTolak || 0) < 3000) return; c.suaraTolak = t; c.send({ t: 'suara-tolak', alasan }); };
  /** Terdengar atau tidak: jaraknya, dan lantainya. Orang di tangga terdengar dari kedua lantai. */
  const terdengar = (a, b) => { const la = a.l || 0, lb = b.l || 0, j = Math.hypot(a.x - b.x, a.z - b.z); return j <= SUARA.jauh && (la === lb || la === 2 || lb === 2) ? j : null; };

  return {
    masuk(c) {
      c.dengar = new Map(); c.send(keadaan(c)); if (toa[c.world]) c.send({ t: 'toa', ...toa[c.world] });
      if (can(c.me.role, 'moderasi')) { for (const r of tunggu) if (r.world === c.world) c.send({ t: 'laporan-suara', ...r.isi }); tunggu = tunggu.filter(r => r.world !== c.world); }
    },
    /** Satu potongan suara dari pemain. Diteruskan ke yang dekat, dengan nomor pemain di depannya. */
    terima(c, data) {
      if (data.length < 5 || data.length > SUARA.maks) return;
      if (!nyala) return tolak(c, 'Obrolan suara sedang dimatikan.');
      if (!boleh(c)) return tolak(c, 'Peranmu belum bisa mengobrol.');
      const t = sekarang(); if (bisuSampai(c.me.id) > t) return tolak(c, 'Kamu sedang dibisukan moderator.');
      let paket = null; const T = toa[c.world]?.id === c.me.id ? toa[c.world] : null;   // lewat TOA: terdengar di seluruh pondok, atau di masjid dan halamannya
      for (const o of pemain(c.world)) {
        if (o === c || !o.dengar || !boleh(o)) continue; const j = T && (T.luas === 'pondok' || diMasjid(o)) ? 0 : terdengar(c, o); if (j === null) continue;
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
      if (mau === nyala) return; nyala = mau; tulis.run('suara', mau ? '1' : '0'); if (!mau) { klip.clear(); padam(); }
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
    // ---------- TOA masjid: satu mikrofon untuk tiap dunia; kunci bendanya ada di pondok.js ----------
    /** Alasan pemain ini belum boleh memakai TOA, atau null. */
    bolehToa(c) { return !nyala ? 'TOA memakai obrolan suara, dan sekarang sedang dimatikan. Minta Mudir menyalakannya di Menu, Obrolan Suara.' : !boleh(c) ? 'Peranmu belum bisa memakai TOA.' : bisuSampai(c.me.id) > sekarang() ? 'Kamu sedang dibisukan moderator.' : null; },
    toa(w, x) { toa[w] = x; for (const o of pemain(w)) o.send({ t: 'toa', id: null, ...x }); },

    // ---------- pesan suara di Obrol ----------
    /** Menyimpan satu pesan suara sementara di ingatan. Mengembalikan { no, detik } atau { alasan }. */
    simpan(c, isi) {
      if (!nyala) return { alasan: 'Pesan suara sedang dimatikan. Mudir bisa menyalakannya.' }; if (!boleh(c)) return { alasan: 'Peranmu belum bisa mengobrol.' }; const t = sekarang(); if (bisuSampai(c.me.id) > t) return { alasan: 'Kamu sedang dibisukan moderator.' };
      if (!isi.length || isi.length % SUARA.potong || isi.length > SUARA.potong * Math.ceil(SUARA.detik / 0.06)) return { alasan: 'Rekamannya tidak bisa dibaca.' };
      c.pesanSuara = (c.pesanSuara || []).filter(at => t - at < 60_000); if (c.pesanSuara.length >= 4 || t - (c.pesanSuara.at(-1) || 0) < 3000) return { alasan: 'Terlalu cepat. Tunggu sebentar.' }; c.pesanSuara.push(t);
      for (const [n, k] of klip) if (t - k.at > SUARA.umur) klip.delete(n); const lama = [...klip].filter(([, k]) => k.world === c.world); if (lama.length >= SUARA.klip) klip.delete(lama[0][0]);
      const no = ++klipNo; klip.set(no, { world: c.world, id: c.me.id, isi, at: t }); return { no, detik: Math.max(1, Math.round(isi.length / SUARA.potong * 0.06)) };
    },
    /** Isi pesan suara, hanya untuk pemain yang sedang ada di dunia yang sama. */
    ambil(c, no) { const k = klip.get(no); return nyala && k && k.world === c.world && boleh(c) && sekarang() - k.at <= SUARA.umur ? k.isi : null; },
    hapus(no) { klip.delete(no); },
    lupakan(id) { for (const [n, k] of klip) if (k.id === id) klip.delete(n); tunggu = tunggu.filter(r => r.isi.id !== id); for (const c of semua()) c.dengar?.delete(id); },
    get nyala() { return nyala; }
  };
}
