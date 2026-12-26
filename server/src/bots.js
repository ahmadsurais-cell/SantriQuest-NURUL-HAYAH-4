/* Karakter pemain yang sedang tidak bermain.
   Supaya pondok di peta tidak sepi, pemain yang baru-baru ini bermain tetap tampak di dunianya dan berjalan sendiri
   sesuai perannya dan sesuai waktu di pondok (ke masjid menjelang shalat, ke kelas saat jam pelajaran, dan seterusnya).

   Karakter meniru pola main pemiliknya (tabel `habits`, ringkasan 7 hari terakhir):
   - ia hanya mendatangi tempat yang pernah didatangi pemiliknya, dan makin sering tempat itu didatangi makin sering dipilih;
   - ia hanya seaktif pemiliknya: yang sedikit berjalan saat bermain, karakternya pun lama diam di satu tempat;
   - akun tanpa sisi putra atau putri ditampilkan di dunia yang paling lama dimainkannya;
   - yang belum pernah bermain di peta tidak ditampilkan.
   Jadwal pondok tetap berlaku untuk semua: ke masjid saat waktu shalat, dan beristirahat saat malam.

   Aturan yang dijaga:
   - Selalu ditandai (`bot: true`): pemain lain tahu itu bukan orangnya yang sedang bermain.
   - Tidak mengobrol, tidak mengerjakan misi, tidak mendapat poin, dan posisinya tidak dipakai untuk misi kunjungan.
   - Hanya hidup selama ada pemain sungguhan di dunia itu, jadi tidak membebani server saat peta kosong.
   - Pemain bisa memilih tidak ditampilkan, dan akun yang dihapus langsung hilang. */
import { can, view } from './roles.js';

const FLAT = new Set(['lapangan', 'area', 'kosong', 'parkir', 'kolam', 'taman', 'jalanbatu', 'pavingblok']);
const R = 0.55, SPEED = 3.2, ARRIVE = 1.4, LIMIT_X = 170, LIMIT_Z = 150, DEG = Math.PI / 180;
/** Berjalan selama ini (detik) dalam rentang pola sudah dianggap pemain yang aktif penuh. */
export const FULL_WALK = 600;
/** Tempat baru dihitung "pernah didatangi" setelah pemain berada di sana selama ini (detik). */
export const MIN_VISIT = 10;
/** Pemain baru dibuatkan karakter setelah berada di peta selama ini (detik). */
export const MIN_PLAY = 10;
/** Nomor hari menurut waktu pondok (WIB), untuk menjumlah pola main per hari. */
export const dayOf = (ms, tz = 7) => Math.floor((ms + tz * 3600e3) / 86400e3);

// ---------- waktu shalat ----------
/** Waktu shalat hari itu dalam jam setempat (misalnya 11.77 = 11:46), dihitung dari posisi matahari.
    Sudut Subuh 20 derajat dan Isya 18 derajat seperti yang dipakai Kemenag, ditambah 2 menit kehati-hatian.
    Ini hanya untuk gerak karakter, bukan jadwal shalat untuk dipakai beribadah. */
export function prayerTimes(ms, lat, lon, tz = 7) {
  const t = new Date(ms + tz * 3600e3), y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, day = t.getUTCDate();
  const jd = 367 * y - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4) + Math.floor(275 * m / 9) + day + 1721013.5 + (12 - tz) / 24;
  const D = jd - 2451545.0, sin = a => Math.sin(a * DEG), cos = a => Math.cos(a * DEG), tan = a => Math.tan(a * DEG);
  const g = (357.529 + 0.98560028 * D) % 360, q = (280.459 + 0.98564736 * D) % 360;
  const L = q + 1.915 * sin(g) + 0.020 * sin(2 * g), e = 23.439 - 0.00000036 * D;
  const ra = Math.atan2(cos(e) * sin(L), cos(L)) / DEG / 15, decl = Math.asin(sin(e) * sin(L)) / DEG;
  let eqt = q / 15 - ((ra % 24) + 24) % 24; eqt -= Math.round(eqt / 24) * 24;
  const noon = 12 + tz - lon / 15 - eqt;
  const arc = v => Math.acos(Math.max(-1, Math.min(1, v))) / DEG / 15;
  const below = angle => arc((-sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl)));
  const asr = arc((Math.sin(Math.atan(1 / (1 + tan(Math.abs(lat - decl))))) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl)));
  const pad = 2 / 60;
  return { subuh: noon - below(20) + pad, terbit: noon - below(0.833), dzuhur: noon + pad, ashar: noon + asr + pad, maghrib: noon + below(0.833) + pad, isya: noon + below(18) + pad };
}
const hourOf = (ms, tz = 7) => { const t = new Date(ms + tz * 3600e3); return t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600; };

/** Kegiatan pondok saat itu: 'shalat' (10 menit sebelum sampai 20 menit sesudah waktu shalat), atau bagian hari. */
export function periodOf(ms, lat, lon, tz = 7) {
  const h = hourOf(ms, tz), p = prayerTimes(ms, lat, lon, tz);
  for (const k of ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']) if (h >= p[k] - 10 / 60 && h <= p[k] + 20 / 60) return 'shalat';
  if (h >= 21.5 || h < 4) return 'tidur';
  if (h < 7) return 'pagi';
  if (h < 12) return 'sekolah';
  if (h < 13) return 'siang';
  if (h < 15) return 'sekolah';
  if (h < 18) return 'sore';
  return 'malam';
}

// ---------- tempat tujuan per peran ----------
/** Ke mana tiap peran cenderung pergi pada tiap bagian hari. Angkanya bobot: makin besar, makin sering dipilih. */
const PLAN = {
  santri: { pagi: { asrama: 5, santai: 2, lapang: 2, kedai: 1 }, sekolah: { kelas: 8, lapang: 1, kedai: 1 }, siang: { asrama: 4, kedai: 3, santai: 2 },
    sore: { lapang: 5, santai: 3, kedai: 2, asrama: 2 }, malam: { kelas: 5, asrama: 4, masjid: 1 }, tidur: { asrama: 1 } },
  ospen: { pagi: { semua: 3, asrama: 2 }, sekolah: { kelas: 5, semua: 3 }, siang: { semua: 3, kedai: 1 }, sore: { semua: 4, lapang: 2 }, malam: { semua: 3, asrama: 2 }, tidur: { asrama: 3, jaga: 1 } },
  asatidz: { pagi: { kelas: 2, tamu: 1, masjid: 1 }, sekolah: { kelas: 8, kerja: 1 }, siang: { tamu: 2, kerja: 1, masjid: 1 }, sore: { tamu: 2, kelas: 1, santai: 1, lapang: 1 },
    malam: { kelas: 5, masjid: 2, tamu: 1 }, tidur: { tamu: 1 } },
  mudir: { lain: { tamu: 4, masjid: 2, kelas: 1, semua: 1 }, tidur: { tamu: 1 } },
  pegawai: { lain: { kedai: 3, jaga: 3, kerja: 3, semua: 1 }, tidur: { jaga: 1 } },
  tamu: { lain: { jaga: 2, tamu: 3, lapang: 1, masjid: 1 }, tidur: { jaga: 1 } }
};
/** Berapa lama (detik) berdiam di tujuan sebelum pindah lagi. OSPEN meronda, jadi diamnya singkat. */
function dwell(role, period, kind, rnd) {
  const between = (a, b) => a + rnd() * (b - a);
  if (period === 'tidur') return between(300, 900);
  if (period === 'shalat') return between(60, 180);
  if (role === 'ospen' && kind === 'semua') return between(8, 25);
  if (kind === 'kelas' && period === 'sekolah') return between(90, 300);
  return between(25, 90);
}

/** Peta untuk karakter: penghalang (gedung, pagar) dan tempat tujuan menurut jenisnya. */
export function terrain(layout) {
  const buildings = (Array.isArray(layout?.buildings) ? layout.buildings : []).filter(b => b && Number.isFinite(b.x) && Number.isFinite(b.z));
  const size = v => (typeof v === 'number' && v > 0 ? v : 4);
  const colliders = [], places = [], spots = { masjid: [], asrama: [], kelas: [], lapang: [], santai: [], kedai: [], tamu: [], jaga: [], kerja: [], semua: [] };
  for (const b of buildings) {
    const r = (Number.isFinite(b.rot) ? b.rot : 0) * DEG, c = Math.cos(r), s = Math.sin(r), w = size(b.w), d = size(b.d);
    const parts = Array.isArray(b.parts) && b.parts.length && b.parts.every(p => p && [p.dx, p.dz, p.w, p.d].every(Number.isFinite)) ? b.parts : [{ dx: 0, dz: 0, w, d }];
    // Masjid dan Al-Ghozaly: karakter tidak naik ke terasnya dan tidak menginjak bak tanaman di kakinya. Tanaman hias: hanya batangnya yang menghalangi.
    const luar = b.type === 'masjid' ? 2 : b.type === 'ghozaly' ? 1.9 : 0, batas = b.type === 'tanaman' ? 0.3 : Infinity;
    if (b.solid !== false && !FLAT.has(b.type)) for (const p of parts) colliders.push({ cx: b.x + p.dx * c - p.dz * s, cz: b.z + p.dx * s + p.dz * c, hw: Math.min(batas, p.w / 2 + luar), hd: Math.min(batas, p.d / 2 + luar), rot: r });
    const text = `${b.id || ''} ${typeof b.name === 'string' ? b.name : ''}`.toLowerCase();
    const place = { id: typeof b.id === 'string' && /^[^#]{1,64}$/.test(b.id) ? b.id : null, kinds: [], x: b.x, z: b.z, w, d, c, s,
      flat: FLAT.has(b.type) || b.solid === false, group: b.group === 'putra' ? 'L' : b.group === 'putri' ? 'P' : null };
    const add = k => { spots[k].push(place); place.kinds.push(k); };
    if (b.type === 'masjid' || b.type === 'mushola') add('masjid');
    else if (place.group && !FLAT.has(b.type)) add('asrama');
    else if (b.type === 'sekolah' || /sekolah|kelas|diniyah|madrasah/.test(text)) add('kelas');
    else if (b.type === 'lapangan') add('lapang');
    else if (b.type === 'gazebo' || b.type === 'taman') add('santai');
    else if (b.type === 'koperasi' || /kedai|kantin|koperasi|warung/.test(text)) add('kedai');
    else if (/tamu/.test(text)) add('tamu');
    else if (b.type === 'pos' || b.type === 'gerbang') add('jaga');
    else if (b.type === 'gudang' || /multimedia|data|kantor/.test(text)) add('kerja');
    if (b.no && typeof b.name === 'string' && b.name && b.label !== false) add('semua');
    // Hanya tempat yang memang bisa dituju yang dicatat dalam pola main: lampu taman, bangku, dan area permukaan bukan tempat.
    if (place.id && place.kinds.length) places.push(place);
  }
  const fences = [];
  for (const f of Array.isArray(layout?.fences) ? layout.fences : []) {
    const pts = (Array.isArray(f?.pts) ? f.pts : []).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
    for (let i = 0; i < pts.length - 1; i++) fences.push([pts[i], pts[i + 1]]);
  }
  const spawn = layout?.spawn && Number.isFinite(layout.spawn.x) && Number.isFinite(layout.spawn.z) ? layout.spawn : { x: 0, z: 0 };
  return { colliders, fences, spots, places, spawn };
}

/** Id tempat di posisi itu: di dalam lapangan atau taman, atau di gedung dan halamannya (sampai 6 meter). Tanpa tempat: null. */
export function placeAt(T, x, z) {
  let best = null, nearest = Infinity;
  for (const p of T.places) {
    const dx = x - p.x, dz = z - p.z, lx = dx * p.c + dz * p.s, lz = -dx * p.s + dz * p.c, margin = p.flat ? 1 : 6;
    if (Math.abs(lx) > p.w / 2 + margin || Math.abs(lz) > p.d / 2 + margin) continue;
    const far = Math.hypot(dx, dz) / (Math.hypot(p.w, p.d) / 2 + margin);
    if (far < nearest) { nearest = far; best = p; }
  }
  return best ? best.id : null;
}

/** Mendorong titik keluar dari gedung dan pagar, dengan cara yang sama seperti tabrakan di peta (collide). */
export function collide(p, T) {
  // Di celah sempit antara dua penghalang (misalnya dua bak tanaman) dorongan pertama bisa mengenai penghalang lain, jadi diulang ke arah samping.
  let kena = true;
  for (let ulang = 0; ulang < 4 && kena; ulang++) for (const c of (kena = false, T.colliders)) {
    const co = Math.cos(-c.rot), si = Math.sin(-c.rot);
    let lx = (p.x - c.cx) * co - (p.z - c.cz) * si, lz = (p.x - c.cx) * si + (p.z - c.cz) * co;
    const ex = c.hw + R, ez = c.hd + R;
    if (Math.abs(lx) < ex - 1e-9 && Math.abs(lz) < ez - 1e-9) {
      kena = true;
      if ((ex - Math.abs(lx) < ez - Math.abs(lz)) !== (ulang % 2 === 1)) lx = (lx < 0 ? -1 : 1) * ex; else lz = (lz < 0 ? -1 : 1) * ez;
      const c2 = Math.cos(c.rot), s2 = Math.sin(c.rot);
      p.x = c.cx + lx * c2 - lz * s2; p.z = c.cz + lx * s2 + lz * c2;
    }
  }
  for (const [a, b] of T.fences) {
    const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1e-9;
    const t = Math.max(0, Math.min(1, ((p.x - a[0]) * vx + (p.z - a[1]) * vz) / l2));
    const qx = a[0] + t * vx, qz = a[1] + t * vz, dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz), m = R + 0.25;
    if (d < m) { const k = d < 1e-6 ? 1 : m / d; p.x = qx + (d < 1e-6 ? m : dx * k); p.z = qz + (d < 1e-6 ? 0 : dz * k); }
  }
  p.x = Math.max(-LIMIT_X, Math.min(LIMIT_X, p.x)); p.z = Math.max(-LIMIT_Z, Math.min(LIMIT_Z, p.z));
  return p;
}

/** Titik untuk berdiri di sebuah tempat: di dalam lapangan atau taman, atau di halaman depan gedung. */
function pointAt(place, rnd, T) {
  const lx = (rnd() - 0.5) * (place.flat ? place.w * 0.8 : Math.max(1, place.w - 1));
  const lz = place.flat ? (rnd() - 0.5) * place.d * 0.8 : place.d / 2 + 1.5 + rnd() * 3.5;
  return collide({ x: place.x + lx * place.c - lz * place.s, z: place.z + lx * place.s + lz * place.c }, T);
}

/**
 * Tujuan menurut pola main pemiliknya: hanya tempat yang pernah ia datangi, makin lama ia di sana makin sering dipilih,
 * dan di antara tempat itu yang cocok dengan peran dan waktu didahulukan. Lama diamnya berbanding terbalik dengan
 * keaktifan pemiliknya. Tanpa tempat yang dikenal, karakter diam di tempatnya.
 */
function habitGoal(bot, weights, period, T, rnd) {
  const h = bot.habit, energy = Math.max(0, Math.min(1, Number(h.energy) || 0));
  const seen = p => (h.places instanceof Map ? h.places.get(p.id) : 0) || 0;
  const known = energy > 0 ? T.places.filter(p => seen(p) >= MIN_VISIT && (!p.group || p.group === bot.side)) : [];
  if (!known.length) return { x: bot.x, z: bot.z, kind: 'diam', wait: 120 + rnd() * 240 };
  const score = p => seen(p) * (1 + Math.max(0, ...p.kinds.map(k => weights[k] || 0)));
  let roll = rnd() * known.reduce((n, p) => n + score(p), 0);
  const place = known.find(p => (roll -= score(p)) < 0) || known[known.length - 1];
  const point = pointAt(place, rnd, T), kind = place.kinds[0] || 'semua';
  return { x: point.x, z: point.z, kind, wait: Math.min(1800, dwell(bot.role, period, kind, rnd) / Math.max(energy, 0.02)) };
}

/**
 * Tujuan berikutnya untuk sebuah karakter. Saat waktu shalat dan saat istirahat malam, jadwal pondok yang berlaku.
 * Di luar itu karakter yang membawa pola main (`bot.habit`) mengikuti pola itu; tanpa pola, jenis tempat dipilih
 * menurut peran dan waktu.
 */
export function nextGoal(bot, period, T, rnd) {
  const plan = PLAN[bot.role] || PLAN.tamu;
  // Saat waktu shalat hampir semua menuju masjid; sebagian pegawai tetap berjaga.
  const weights = period === 'shalat' ? (bot.role === 'pegawai' && rnd() < 0.3 ? { jaga: 1 } : { masjid: 1 }) : plan[period] || plan.lain || plan.sore;
  if (bot.habit && period !== 'shalat' && period !== 'tidur') return habitGoal(bot, weights, period, T, rnd);
  const allowed = kind => T.spots[kind].filter(s => !s.group || s.group === bot.side);
  const kinds = Object.keys(weights).filter(k => allowed(k).length);
  let kind = null;
  if (kinds.length) {
    let roll = rnd() * kinds.reduce((n, k) => n + weights[k], 0);
    kind = kinds.find(k => (roll -= weights[k]) < 0) || kinds[kinds.length - 1];
  } else if (allowed('semua').length) kind = 'semua';
  const list = kind ? allowed(kind) : [];
  const point = list.length ? pointAt(list[Math.floor(rnd() * list.length) % list.length], rnd, T)
    : collide({ x: T.spawn.x + (rnd() - 0.5) * 12, z: T.spawn.z + (rnd() - 0.5) * 12 }, T);
  return { x: point.x, z: point.z, kind: kind || 'semua', wait: dwell(bot.role, period, kind || 'semua', rnd) };
}

// nextGoal mengembalikan { x, z, kind, wait }; di dalam karakter, titiknya disimpan sebagai `goal` dan lama diamnya sebagai `pauseAfter`.
const assignGoal = (bot, g) => Object.assign(bot, { goal: { x: g.x, z: g.z }, kind: g.kind, pauseAfter: g.wait });

/** Karakter baru. Dengan posisi terakhir pemain, ia meneruskan dari sana; tanpa itu ia langsung ditaruh di tempat yang wajar untuk waktu itu. */
export function spawn(info, period, T, rnd, at) {
  const bot = { ...info, x: 0, z: 0, d: 0, m: 0, wait: 0, goal: null, kind: 'semua', pauseAfter: 0, detour: null, fails: 0, checkT: 0, checkX: 0, checkZ: 0, abandoned: 0, turn: rnd() < 0.5 ? 1 : -1 };
  // Posisi ditentukan dulu, karena karakter yang diam (tanpa tempat yang dikenal) memakai posisinya sendiri sebagai tujuan.
  if (at) collide(Object.assign(bot, { x: at.x, z: at.z, d: Number.isFinite(at.d) ? at.d : 0 }), T);
  else collide(Object.assign(bot, { x: T.spawn.x + (rnd() - 0.5) * 16, z: T.spawn.z + (rnd() - 0.5) * 16, d: rnd() * Math.PI * 2 }), T);
  const first = nextGoal(bot, period, T, rnd);
  assignGoal(bot, first);
  if (!at) {
    if (first.kind !== 'diam') Object.assign(bot, { x: first.x, z: first.z });
    bot.wait = Math.max(1, first.wait * rnd());
  }
  bot.checkX = bot.x; bot.checkZ = bot.z;
  return bot;
}

/** Memajukan satu karakter selama dt detik. Mengembalikan true bila posisinya atau keadaan jalannya berubah dan perlu dikabarkan. */
export function advance(b, dt, period, T, rnd) {
  if (b.wait > 0) {
    b.wait -= dt;
    // Begitu waktu shalat tiba, yang sedang diam di tempat lain tidak menunggu lama.
    if (period === 'shalat' && b.kind !== 'masjid' && b.kind !== 'jaga' && b.wait > 20) b.wait = rnd() * 20;
    if (b.wait > 0) return false;
    b.wait = 0;
    assignGoal(b, nextGoal(b, period, T, rnd));
    Object.assign(b, { detour: null, fails: 0, checkT: 0, checkX: b.x, checkZ: b.z });
    return false;
  }
  const goal = b.detour || b.goal, dx = goal.x - b.x, dz = goal.z - b.z, dist = Math.hypot(dx, dz);
  if (dist < ARRIVE) {
    if (b.detour) { b.detour = null; return false; }
    b.wait = Math.max(1, b.pauseAfter); b.m = 0;
    return true;
  }
  const move = Math.min(SPEED * dt, dist);
  b.x += dx / dist * move; b.z += dz / dist * move;
  collide(b, T);
  b.d = Math.atan2(dx, dz); b.m = 1;
  b.checkT += dt;
  if (b.checkT >= 1.5) {
    const gained = Math.hypot(b.x - b.checkX, b.z - b.checkZ);
    b.checkT = 0; b.checkX = b.x; b.checkZ = b.z;
    if (gained < 0.8) {
      // Terhalang (gedung tepat di depan, sudut pagar): memutar ke samping, bergantian kiri dan kanan dan makin jauh.
      // Setelah tiga kali tetap buntu, berhenti sebentar lalu memilih tujuan lain.
      if (b.fails >= 3) { b.wait = 1 + rnd() * 3; b.detour = null; b.m = 0; b.abandoned++; return true; }
      b.fails++;
      const gx = b.goal.x - b.x, gz = b.goal.z - b.z, gl = Math.hypot(gx, gz) || 1, side = (b.fails % 2 ? 1 : -1) * b.turn, len = 6 + 5 * b.fails;
      b.detour = collide({ x: b.x + (-gz / gl) * side * len - gx / gl * 2, z: b.z + (gx / gl) * side * len - gz / gl * 2 }, T);
    }
  }
  return true;
}

/**
 * Pengelola karakter untuk kedua dunia.
 * `emit(w, pesan)` mengirim pesan ke semua pemain di dunia w; `online(id)` memberi tahu apakah pemain itu sedang tersambung (di dunia mana pun).
 */
export function createBots({ db, config, emit, online, now = Date.now, random = Math.random }) {
  // Pengaturan dibaca setiap kali dipakai, jadi perubahan pada config.bots langsung berlaku.
  const DEFAULTS = { max: 20, days: 7, lat: -7.030996, lon: 108.631725, graceMs: 15000, tickMs: 250, syncMs: 30000 };
  const opt = new Proxy({}, { get: (_, k) => (config.bots && config.bots[k] !== undefined ? config.bots[k] : DEFAULTS[k]) });
  const sims = { L: null, P: null };          // dunia -> Map(id pemain -> karakter), hanya ada selama dunia itu berpenghuni
  const lastSeenAt = new Map();               // id pemain -> { w, x, z, d, at }: tempat terakhir pemain yang baru keluar
  const timers = new Set();
  let source = null, T = null, rev = null;

  const enabled = () => opt.max > 0 && !!source && typeof db.recentPlayers === 'function';
  const period = () => periodOf(now(), opt.lat, opt.lon);
  function ground() {
    const r = source.rev();
    if (r !== rev) {
      T = terrain(source.current().layout); rev = r;
      // Peta berganti: tujuan lama bisa sudah tidak ada atau tertutup gedung, jadi semua memilih tujuan baru.
      for (const w of ['L', 'P']) if (sims[w]) for (const b of sims[w].values()) { collide(b, T); b.wait = 0.01; b.detour = null; }
    }
    return T;
  }
  const card = b => ({ id: b.id, name: b.name, role: b.role, roleLabel: b.roleLabel, side: b.side, avatar: b.avatar, x: round(b.x), z: round(b.z), d: round(b.d), bot: true });
  const round = v => Math.round(v * 100) / 100;

  /** Menyamakan karakter di dunia w dengan daftar pemain yang layak ditampilkan saat ini. */
  function sync(w, silent) {
    const sim = sims[w];
    if (!sim || !enabled()) return;
    const ground_ = ground(), per = period(), want = new Map(), since = dayOf(now()) - opt.days;
    // Lama bermain tiap pemain di tiap dunia dalam rentang pola.
    const played = new Map();
    for (const r of typeof db.worldTimes === 'function' ? db.worldTimes(since) : []) {
      const t = played.get(r.player_id) || { L: 0, P: 0 };
      t[r.key === '#dunia:P' ? 'P' : 'L'] += r.seconds; played.set(r.player_id, t);
    }
    for (const p of db.recentPlayers(now() - opt.days * 86400e3, 400)) {
      if (want.size >= opt.max) break;
      if (p.hide_away || online(p.id)) continue;
      const me = view(p, config.mudirUsernames), t = played.get(p.id) || { L: 0, P: 0 };
      // Yang belum pernah bermain di peta tidak punya karakter untuk ditampilkan.
      if (t.L + t.P < MIN_PLAY || !can(me.role, 'jelajah')) continue;
      // Tampil di dunia sisinya sendiri. Akun tanpa sisi (misalnya guru) tampil di dunia yang paling lama dimainkannya.
      const home = me.side || (t.L === t.P ? null : t.L > t.P ? 'L' : 'P');
      if (home !== w || !me.worlds.includes(w)) continue;
      want.set(p.id, me);
    }
    for (const id of [...sim.keys()]) {
      const me = want.get(id), b = sim.get(id);
      if (me && me.role === b.role && me.name === b.name && JSON.stringify(me.avatar) === JSON.stringify(b.avatar)) continue;
      sim.delete(id);
      if (!silent) emit(w, { t: 'keluar', id });
    }
    for (const [id, me] of want) {
      if (sim.has(id)) continue;
      const last = lastSeenAt.get(id), at = last && last.w === w && now() - last.at < 5 * 60_000 ? last : null;
      const b = spawn({ id, name: me.name, role: me.role, roleLabel: me.roleLabel, side: me.side, avatar: me.avatar, habit: habitOf(id, since) }, per, ground_, random, at);
      sim.set(id, b);
      if (!silent) emit(w, { t: 'masuk', p: card(b) });
    }
  }
  /** Pola main seorang pemain: seberapa aktif (0 sampai 1) dan berapa lama ia di tiap tempat. */
  function habitOf(id, since) {
    const places = new Map();
    let walked = 0;
    for (const r of typeof db.habitsOf === 'function' ? db.habitsOf(id, since) : []) {
      if (r.key === '#gerak') walked = r.seconds;
      else if (!r.key.startsWith('#')) places.set(r.key, r.seconds);
    }
    return { energy: Math.min(1, walked / FULL_WALK), places };
  }
  function later(ms, fn) {
    const t = setTimeout(() => { timers.delete(t); try { fn(); } catch (err) { console.error(err); } }, ms);
    t.unref?.(); timers.add(t);
  }

  function tick(dt = opt.tickMs / 1000) {
    if (!enabled()) return;
    for (const w of ['L', 'P']) {
      const sim = sims[w];
      if (!sim || !sim.size) continue;
      const ground_ = ground(), per = period(), moved = [];
      for (const b of sim.values()) if (advance(b, dt, per, ground_, random)) moved.push([b.id, round(b.x), round(b.z), round(b.d), b.m]);
      if (moved.length) emit(w, { t: 'posisi', d: moved });
    }
  }

  const ticker = setInterval(() => { try { tick(); } catch (err) { console.error(err); } }, opt.tickMs);
  const syncer = setInterval(() => { try { for (const w of ['L', 'P']) sync(w, false); } catch (err) { console.error(err); } }, opt.syncMs);
  ticker.unref?.(); syncer.unref?.();

  return {
    /** Sumber peta resmi: { rev(), current() }. Tanpa ini tidak ada karakter yang ditampilkan. */
    useLayout(src) { source = src; },
    /** Dunia w mulai berpenghuni: karakternya disiapkan (tanpa kabar, karena pemain pertama menerimanya lewat `cards`). */
    activate(w) { if (!sims[w]) { sims[w] = new Map(); try { sync(w, true); } catch (err) { console.error(err); } } },
    /** Dunia w kosong: karakternya dilepas. */
    deactivate(w) { sims[w] = null; },
    /** Pemain sungguhan masuk: karakternya (di dunia mana pun) diganti oleh dirinya sendiri. */
    enter(id) {
      lastSeenAt.delete(id);
      for (const w of ['L', 'P']) if (sims[w]?.delete(id)) emit(w, { t: 'keluar', id });
    },
    /** Pemain sungguhan keluar: setelah jeda singkat (supaya sambung ulang tidak membuatnya berkedip), karakternya meneruskan dari tempat terakhir. */
    left(w, id, pos) {
      lastSeenAt.set(id, { w, x: pos.x, z: pos.z, d: pos.d, at: now() });
      if (lastSeenAt.size > 500) lastSeenAt.delete(lastSeenAt.keys().next().value);
      later(opt.graceMs, () => { for (const x of ['L', 'P']) sync(x, false); });
    },
    /** Pemain dihapus atau memilih tidak ditampilkan: karakternya langsung hilang. */
    forget(id) {
      lastSeenAt.delete(id);
      for (const w of ['L', 'P']) if (sims[w]?.delete(id)) emit(w, { t: 'keluar', id });
    },
    /** Sesuatu tentang pemain berubah (peran, sisi, avatar): daftar karakter disamakan lagi. */
    refresh() { for (const w of ['L', 'P']) try { sync(w, false); } catch (err) { console.error(err); } },
    cards: w => (sims[w] ? [...sims[w].values()].map(card) : []),
    has: (w, id) => !!sims[w]?.has(id),
    /** Id tempat di posisi itu menurut peta resmi saat ini, untuk mencatat pola main. */
    placeAt: (x, z) => { try { return source ? placeAt(ground(), x, z) : null; } catch { return null; } },
    tick,
    close() { clearInterval(ticker); clearInterval(syncer); for (const t of timers) clearTimeout(t); timers.clear(); }
  };
}
