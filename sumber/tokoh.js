/* Tokoh pemain SantriQuest - NURUL HAYAH 4 untuk peta: memakai pembuat karakter (karakter.js) dengan bentuk dan tekstur
   yang dipakai bersama oleh semua pemain berpakaian sama, supaya banyak pemain tetap ringan di HP. */
(function (root) {
'use strict';
/** Ukuran tokoh di peta (1 satuan = 1 meter): santri putra sekitar 1,58 m dan orang dewasa sekitar 1,68 m, seimbang dengan pintu, meja, dan ranjang. */
const UKURAN = 0.73;
root.buatTokohSantri = function (THREE, ringan) {
  let F = null; const contoh = new Map(), antre = [], bola = new THREE.Sphere(new THREE.Vector3(0, 1.15, 0), 1.7); let jalan = false;
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const pabrik = () => F || (F = root.buatPabrikSantri(THREE, kanvas, ringan ? { mutu: .55, skala: .5 } : { mutu: .8 }));
  /** Satu contoh untuk setiap pakaian: dibuat sekali, lalu disalin rangkanya untuk setiap pemain. */
  function ambil(jk, opsi) {
    const kunci = jk + JSON.stringify(opsi || {}); let c = contoh.get(kunci);
    if (!c) {
      const P = pabrik(), k = P.buatKarakter(jk, opsi), kc = kanvas(1024, 1024);
      k.lukisWajah(true, { c: kc, g: kc.getContext('2d'), w: 1024, h: 1024 });
      const wajah = asal => { let g = asal; if (ringan) { g = kanvas(512, 512); g.getContext('2d').drawImage(asal, 0, 0, 512, 512); } const t = new THREE.CanvasTexture(g); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const t = wajah(kc), m = k.mesh.wajah.material; if (ringan) m.map = wajah(m.map.image);
      c = { k, kaki: P.bahan({ color: P.campur(k.opsi.kulit, '#7a4a30', .12), userData: { rim: .1 } }), buka: k.mesh.wajah.material, kedip: P.bahan({ map: t, userData: { rim: .1 } }) }; contoh.set(kunci, c);
    }
    return c;
  }
  // Satu tokoh dirakit setiap giliran, supaya layar tidak tersendat saat banyak pemain masuk bersamaan.
  function giliran() {
    const t = antre.shift(); if (!t) { jalan = false; return; }
    try { t(); } catch (e) { if (root.console) console.error('tokoh', e); }
    setTimeout(giliran, 16);
  }
  function rakit(g, jk, opsi) {
    const c = ambil(jk, opsi), k = pabrik().buatKarakter(jk, opsi, c.k); k.grup.name = 'tokoh';
    for (const n in k.mesh) { const m = k.mesh[n]; m.frustumCulled = true; m.boundingSphere = bola; m.castShadow = !/kacamata|sabuk|dasi|kerah/.test(n); }
    k.pose('diam', 0); k.grup.scale.multiplyScalar(UKURAN); g.add(k.grup); return { k, c };
  }
  /** Tokoh siap pakai: jk 'putra' atau 'putri', pilihan pakaian, dan peran dasar di karakter.js (santri, ospen, guru, mudir).
      userData.gerak(fase, laju, dt, jauh) dipanggil setiap bingkai oleh peta. */
  return function tokoh(jk, pilihan, peran) {
    const g = new THREE.Group(), U = g.userData; let T = null, t = Math.random() * 20, sapa = 0, kedip = 1 + Math.random() * 3, sisa = 0, hilang = false, dekat = true;
    U.arms = [new THREE.Object3D(), new THREE.Object3D()]; // dipertahankan untuk skrip lama yang mengayunkan lengan
    U.siap = false; U.sikap = null; U.tanpaAlas = false; U.bawa = null; // diatur web/pondok.js: 'duduk', 'motor', 'membaca', atau gerakan kegiatan kecil (poseGerak di karakter.js), dan alas kaki yang sudah dilepas
    antre.push(() => { if (hilang) return; T = rakit(g, jk, Object.assign({}, peran ? pabrik().PERAN[jk][peran].o : {}, pilihan)); U.siap = true; U.gerak(0, 0, 0, 0); });
    if (!jalan) { jalan = true; setTimeout(giliran, 0); }
    U.sapa = () => { sapa = 2.6; };
    U.buang = () => { hilang = true; if (T) T.k.mesh.wajah.skeleton.dispose(); };
    U.gerak = (fase, laju, dt, jauh) => {
      t += dt; sapa -= dt; kedip -= dt; if (!T) return;
      const d = !(jauh > 35); if (d !== dekat) { dekat = d; for (const n in T.k.mesh) T.k.mesh[n].castShadow = d && !/kacamata|sabuk|dasi|kerah/.test(n); }
      sisa += dt; if (jauh > 45 && sisa < .1) return; // yang jauh cukup digerakkan sepuluh kali sedetik
      const h = sisa ? 1 - Math.exp(-sisa * 14) : 1; sisa = 0;
      const sp = T.k.mesh.sepatu; if (sp) { if (!T.sepatu) T.sepatu = sp.material; const m = U.tanpaAlas ? T.c.kaki : T.sepatu; if (sp.material !== m) sp.material = m; }
      T.k.grup.position.y = U.sikap === 'duduk' ? 0.09 : U.sikap === 'motor' ? 0.325 : 0; T.k.grup.position.z = U.sikap === 'motor' ? -0.12 : 0;
      T.k.pose(U.sikap === 'duduk' || U.sikap === 'motor' ? U.sikap : U.sikap && !(laju > .08) ? U.sikap : laju > .55 ? 'lari' : laju > .08 ? 'jalan' : sapa > 0 ? 'melambai' : 'diam', laju > .08 ? fase / 6.2 : t, h, U.bawa);
      if (kedip < -.13) kedip = 2 + Math.random() * 3.5;
      T.k.mesh.wajah.material = kedip < 0 ? T.c.kedip : T.c.buka;
    };
    return g;
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
