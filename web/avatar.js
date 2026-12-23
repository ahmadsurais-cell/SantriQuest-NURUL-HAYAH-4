/* Avatar sesuai peran untuk SantriQuest - NURUL HAYAH 4.
   Dimuat server game sebelum main-bareng.js; memakai pembuat bentuk dari peta lewat window.SQ (THREE, mat, mesh, cyl, box).
   Bentuk dasarnya sama dengan tokoh asli peta (makeChar), jadi gerak tangan dan lompat kecil tetap jalan. */
(() => {
const SKIN = ['#f1c7a0', '#d9a77c', '#a8714c'];
const OUTFIT = {
  // putra: bawah (sarung/celana), atas (baju), lengan, kepala (peci, kopiah, rambut), hiasan
  santri:  { L: { bottom: '#2f6b4f', top: '#f7f7f2', strip: '#d0c8a8', head: 'peci' },
             P: { gamis: '#7b5ea7', hijab: '#e98fb4' } },
  ospen:   { L: { bottom: '#2f6b4f', top: '#f7f7f2', strip: '#d0c8a8', head: 'peci', vest: '#1f3c88', band: '#F5B301' },
             P: { gamis: '#1f3c88', hijab: '#f3f5fb', band: '#F5B301' } },
  asatidz: { L: { robe: '#f3efe2', sorban: '#2f7d4f', head: 'kopiah' },
             P: { gamis: '#2f6b4f', hijab: '#f1ead8', wide: true } },
  mudir:   { L: { bottom: '#6b4a2b', top: '#2b2d33', strip: '#f7f7f2', head: 'peci_tinggi', pin: '#F5B301' },
             P: { gamis: '#6a2335', hijab: '#1d1d1d', pin: '#F5B301', wide: true } },
  pegawai: { L: { bottom: '#3b3f46', top: '#c8b07a', strip: '#a8925f', head: 'rambut' },
             P: { gamis: '#c8b07a', hijab: '#6b6f76' } },
  tamu:    { L: { bottom: '#5c6a7a', top: '#b9c3cc', strip: '#9aa6b1', head: 'rambut' },
             P: { gamis: '#9aa7b3', hijab: '#e4d7c3' } }
};

window.makeAvatar = function makeAvatar(role, female, avatar) {
  const { THREE, mat, mesh, cyl, box } = window.SQ;
  const o = (OUTFIT[role] || OUTFIT.tamu)[female ? 'P' : 'L'];
  const skin = mat(SKIN[(avatar && avatar.kulit) | 0] || SKIN[0]);
  const g = new THREE.Group();
  let sleeve;
  if (female) {
    cyl(0.4, 0.66, 1.45, 12, mat(o.gamis), 0, 0, 0, g);
    mesh(new THREE.ConeGeometry(o.wide ? 0.74 : 0.66, o.wide ? 0.92 : 0.75, 12), mat(o.hijab), 0, o.wide ? 1.5 : 1.55, 0, g);
    sleeve = mat(o.gamis);
  } else if (o.robe) {
    cyl(0.38, 0.52, 1.58, 12, mat(o.robe), 0, 0, 0, g);
    for (const s of [-1, 1]) box(0.15, 0.78, 0.04, mat(o.sorban), s * 0.19, 0.78, 0.4, g);
    box(0.78, 0.12, 0.5, mat(o.sorban), 0, 1.46, 0, g);
    sleeve = mat(o.robe);
  } else {
    cyl(0.44, 0.5, 0.8, 12, mat(o.bottom), 0, 0, 0, g);
    cyl(0.36, 0.44, 0.8, 12, mat(o.top), 0, 0.78, 0, g);
    box(0.08, 0.6, 0.02, mat(o.strip), 0, 0.95, 0.4, g);
    if (o.vest) {
      for (const s of [-1, 1]) box(0.26, 0.66, 0.05, mat(o.vest), s * 0.2, 0.86, 0.38, g);
      box(0.74, 0.66, 0.05, mat(o.vest), 0, 0.86, -0.38, g);
    }
    sleeve = mat(o.top);
  }
  if (o.pin) mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(o.pin), female ? 0.22 : 0.16, 1.35, female ? 0.5 : 0.36, g, false, false);
  mesh(new THREE.SphereGeometry(0.36, 14, 10), skin, 0, 1.92, 0, g);
  if (female) {
    const hj = mesh(new THREE.SphereGeometry(0.42, 14, 10, -Math.PI * 0.2, Math.PI * 1.4), mat(o.hijab, { side: THREE.DoubleSide }), 0, 1.94, -0.02, g);
    hj.rotation.y = Math.PI;
  } else if (o.head === 'peci') cyl(0.3, 0.33, 0.26, 14, mat('#1d1d1d'), 0, 2.12, 0, g);
  else if (o.head === 'peci_tinggi') cyl(0.3, 0.33, 0.34, 14, mat('#1d1d1d'), 0, 2.1, 0, g);
  else if (o.head === 'kopiah') cyl(0.31, 0.33, 0.22, 14, mat('#ffffff'), 0, 2.13, 0, g);
  else mesh(new THREE.SphereGeometry(0.37, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), mat('#2a1f1a'), 0, 1.95, -0.02, g, false, false);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.05, 6, 4), mat('#1d1d1d'), s * 0.13, 1.96, 0.33, g, false, false);
  const arms = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * 0.46, 1.5, 0); g.add(piv);
    mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.7, 6), sleeve, 0, -0.35, 0, piv);
    mesh(new THREE.SphereGeometry(0.1, 6, 4), skin, 0, -0.72, 0, piv);
    if (o.band && s < 0) mesh(new THREE.CylinderGeometry(0.115, 0.112, 0.13, 8), mat(o.band), 0, -0.22, 0, piv, false, false);
    arms.push(piv);
  }
  const ring = mesh(new THREE.RingGeometry(0.7, 0.85, 24), new THREE.MeshBasicMaterial({ color: '#F5B301', transparent: true, opacity: 0.8 }), 0, 0.22, 0, g, false, false);
  ring.rotation.x = -Math.PI / 2;
  g.userData.arms = arms;
  g.userData.role = role;
  return g;
};
})();
