/* Avatar sesuai peran untuk SantriQuest - NURUL HAYAH 4.
   Dimuat server game sebelum main-bareng.js, dan juga di lobi untuk daftar busananya.
   Tokohnya dibuat peta (sumber/karakter.js dan sumber/tokoh.js) lewat window.SQ.tokoh(jenis, pilihan, peran dasar). */
(() => {
const HITAM = '#24242b', PUTIH = '#f2eee3';
/** Busana setiap peran. Yang pertama adalah bawaan; nomor urutnya yang disimpan server, jadi busana baru ditambahkan di akhir. */
const BUSANA = {
  santri: {
    L: [
      { nama: 'Seragam' },
      { nama: 'Kemeja putih dan sarung', o: { baju: PUTIH, bawahan: 'sarung', warnaBawahan: '#2f6b4f', dasi: false } },
      { nama: 'Koko dan sarung', o: { model: 'koko', baju: PUTIH, bawahan: 'sarung', warnaBawahan: '#2a3a66', dasi: false } },
      { nama: 'Gamis', o: { model: 'gamis', baju: PUTIH, dasi: false, kepala: 'kopiah', peci: '#f6f4ec', warnaBawahan: '#e9e5da' } },
      { nama: 'Seragam biru dan ransel', o: { tas: true, baju: '#2f66b8' } }
    ],
    P: [
      { nama: 'Seragam' },
      { nama: 'Tunik hijau', o: { hijab: '#e9dcc0', baju: '#1f8a5b', warnaBawahan: '#6b4a35' } },
      { nama: 'Gamis hitam', o: { model: 'gamis', baju: HITAM } },
      { nama: 'Gamis hitam bercadar', o: { model: 'gamis', baju: HITAM, cadar: true, kerudung: 'panjang' } },
      { nama: 'Tunik putih dan ransel', o: { tas: true, hijab: '#e58aac', baju: PUTIH } }
    ]
  },
  ospen: { L: [{ nama: 'Rompi OSPEN' }], P: [{ nama: 'Rompi OSPEN' }, { nama: 'Rompi OSPEN bercadar', o: { cadar: true } }] },
  asatidz: { L: [{ nama: 'Gamis dan selendang hijau' }], P: [{ nama: 'Gamis hijau' }, { nama: 'Gamis hijau bercadar', o: { cadar: true } }] },
  mudir: { L: [{ nama: 'Jubah dan sorban' }], P: [{ nama: 'Gamis marun' }, { nama: 'Gamis marun bercadar', o: { cadar: true } }] },
  pegawai: {
    L: [{ nama: 'Seragam krem', o: { baju: '#c8b07a', dasi: false, kepala: 'tanpa', rambut: 'pendek', warnaBawahan: '#3b3f46' } }],
    P: [{ nama: 'Tunik krem', o: { baju: '#c8b07a', hijab: '#5b6068', warnaBawahan: '#3b3f46' } }, { nama: 'Tunik krem bercadar', o: { baju: '#c8b07a', hijab: '#5b6068', warnaBawahan: '#3b3f46', cadar: true } }]
  },
  tamu: {
    L: [{ nama: 'Kemeja abu-abu', o: { baju: '#b9c3cc', dasi: false, kepala: 'tanpa', rambut: 'belah', warnaBawahan: '#5c6a7a' } }],
    P: [{ nama: 'Gamis abu-abu', o: { model: 'gamis', baju: '#8d9aa8', hijab: '#e4d7c3' } }, { nama: 'Gamis abu-abu bercadar', o: { model: 'gamis', baju: '#8d9aa8', hijab: '#e4d7c3', cadar: true } }]
  }
};
/** Peran yang pakaian dan wajah dasarnya sudah ada di karakter.js. */
const DASAR = { santri: 'santri', ospen: 'ospen', asatidz: 'guru', mudir: 'mudir', pegawai: 'santri', tamu: 'santri' };
/** Warna kulit pilihan di lobi; yang pertama memakai warna bawaan tokohnya. */
const KULIT = [null, '#d9a57c', '#a8714c'];

window.BUSANA = BUSANA;
window.makeAvatar = function makeAvatar(role, female, avatar) {
  const S = window.SQ, a = avatar || {}, daftar = (BUSANA[role] || BUSANA.tamu)[female ? 'P' : 'L'], b = daftar[a.busana | 0] || daftar[0];
  if (!S.tokoh) return S.makeChar(female);   // peta versi lama masih tersimpan di perangkat
  const o = { ...b.o }, kulit = KULIT[a.kulit | 0];
  if (kulit) o.kulit = kulit;
  if (role === 'pegawai' || role === 'tamu') o.tinggi = 1.06;   // orang dewasa, sedikit lebih tinggi daripada santri
  const g = S.addRing(S.tokoh(female ? 'putri' : 'putra', o, DASAR[role] || 'santri'));
  g.userData.role = role;
  return g;
};
})();
