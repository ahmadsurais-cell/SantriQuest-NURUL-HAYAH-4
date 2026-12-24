/* Peran di SantriQuest dan apa yang boleh dilakukan tiap peran.
   Peran awal datang dari Carios (guru, santri, ospen, pegawai). Mudir 'Aam ditetapkan lewat MUDIR_USERNAMES
   atau oleh Mudir lain di panel, karena Carios tidak punya peran itu. */

export const ROLES = {
  mudir:   { label: "Mudir 'Aam", rank: 5, can: ['jelajah', 'main', 'obrolan', 'misi', 'buat_misi', 'lihat_nilai', 'umumkan', 'moderasi', 'setujui_bangunan', 'atur_peran', 'semua_sisi'] },
  asatidz: { label: 'Asatidz',    rank: 4, can: ['jelajah', 'main', 'obrolan', 'misi', 'buat_misi', 'lihat_nilai', 'umumkan', 'moderasi', 'usul_bangunan', 'semua_sisi'] },
  ospen:   { label: 'OSPEN',      rank: 3, can: ['jelajah', 'main', 'obrolan', 'misi', 'usul_misi', 'umumkan', 'moderasi', 'usul_bangunan'] },
  pegawai: { label: 'Pegawai',    rank: 2, can: ['jelajah', 'main', 'obrolan', 'semua_sisi'] },
  santri:  { label: 'Santri',     rank: 1, can: ['jelajah', 'main', 'obrolan', 'misi', 'usul_bangunan'] },
  tamu:    { label: 'Tamu',       rank: 0, can: ['jelajah'] }
};

export const SIDES = { L: 'Putra', P: 'Putri' };
/** Tingkat tiap peran, dipakai klien untuk tahu pesan siapa yang boleh dimoderasi. */
export const RANKS = Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, v.rank]));

/** Nama peran yang benar-benar ada. Nama seperti "constructor" atau "toString" bukan peran, walau ada di setiap objek. */
export const isRole = role => typeof role === 'string' && Object.hasOwn(ROLES, role);

/** Username pemain ada di daftar MUDIR_USERNAMES? Huruf besar-kecil tidak dibedakan; selain itu harus sama persis. */
export function lockedMudir(player, mudirUsernames) {
  return typeof player.username === 'string' && player.username !== '' && mudirUsernames.has(player.username.toLowerCase());
}

/** Peran Carios menjadi peran SantriQuest. Akun tanpa peran (belum tersambung ke Dirosah/SIRI) menjadi tamu. */
export function fromCarios(role) {
  const map = { guru: 'asatidz', santri: 'santri', ospen: 'ospen', pegawai: 'pegawai' };
  return typeof role === 'string' && Object.hasOwn(map, role) ? map[role] : 'tamu';
}

/** Peran yang berlaku: daftar Mudir di konfigurasi, lalu ketetapan Mudir di panel, lalu peran dari Carios. */
export function effectiveRole(player, mudirUsernames) {
  if (lockedMudir(player, mudirUsernames)) return 'mudir';
  if (isRole(player.role_override)) return player.role_override;
  return fromCarios(player.carios_role);
}

export const can = (role, what) => isRole(role) && ROLES[role].can.includes(what);

/** Dunia yang boleh dimasuki: putra (L), putri (P), atau keduanya untuk peran yang boleh melihat semua sisi. */
export function worldsFor(role, side) {
  if (can(role, 'semua_sisi')) return ['L', 'P'];
  return side === 'L' || side === 'P' ? [side] : [];
}

/** Ringkasan pemain untuk klien. Id Carios tidak ikut keluar dari server. */
export function view(player, mudirUsernames) {
  const role = effectiveRole(player, mudirUsernames);
  const side = player.side_override ?? player.side ?? null;
  return {
    id: player.id, name: player.name, username: player.username,
    role, roleLabel: ROLES[role].label, side, sideLabel: SIDES[side] ?? null,
    can: ROLES[role].can, worlds: worldsFor(role, side),
    lockedMudir: lockedMudir(player, mudirUsernames),
    avatar: readAvatar(player.avatar),
    hideRank: !!player.hide_rank,
    hideAway: !!player.hide_away
  };
}

export const SKIN_TONES = 3;
/** Paling banyak busana untuk satu peran. Daftarnya ada di web/avatar.js; nomor yang tidak ada di sana memakai busana bawaan. */
export const OUTFITS = 12;
/** Pilihan avatar pemain: warna kulit (0, 1, 2), dan nomor busana bila bukan bawaan perannya. */
export function readAvatar(text) {
  let a = {};
  try { a = text ? JSON.parse(text) : {}; } catch {}
  const kulit = Number.isInteger(a.kulit) && a.kulit >= 0 && a.kulit < SKIN_TONES ? a.kulit : 0;
  return Number.isInteger(a.busana) && a.busana > 0 && a.busana < OUTFITS ? { kulit, busana: a.busana } : { kulit };
}
