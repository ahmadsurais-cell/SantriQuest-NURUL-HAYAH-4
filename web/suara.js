/* Obrolan suara jarak dekat di layar pemain. Makin dekat tokohnya makin jelas suaranya; lebih dari 12 meter tidak terdengar.
   Mikrofon selalu mati sampai pemain sendiri menyalakannya, dan mati lagi saat layar ditinggalkan. Suara tidak direkam di mana pun.
   Dua yang lain ada di sini juga: pesan suara di Obrol (direkam pemain sendiri, paling lama 15 detik), dan TOA masjid.
   Suaranya lewat server (server/src/suara.js), dipadatkan dengan IMA ADPCM 16 kHz: sekitar 8 kB per detik, hanya selama berbicara. */
(() => {
  const S = window.SQ;
  if (!S || !S.kait) return;
  const { kait, player, camera, toast, el, openModal, closeModal } = S, LAJU = 16000, N = 960;   // 60 ms tiap potongan

  // ---------- pemadatan suara (IMA ADPCM, 4 bit tiap contoh) ----------
  const LANGKAH = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], GESER = [-1, -1, -1, -1, 2, 4, 6, 8];
  const maju = (st, k) => { const l = LANGKAH[st.i]; let d = l >> 3; if (k & 4) d += l; if (k & 2) d += l >> 1; if (k & 1) d += l >> 2; st.p = Math.max(-32768, Math.min(32767, st.p + (k & 8 ? -d : d))); st.i = Math.max(0, Math.min(88, st.i + GESER[k & 7])); return st.p; };
  /** Float32 (-1..1) menjadi { indeks, nilai awal, 4 bit tiap contoh }. Tiap potongan berdiri sendiri, jadi yang hilang tidak merusak berikutnya. */
  function padat(f, st) {
    const b = new Uint8Array(4 + (f.length >> 1)); b[0] = st.i; b[1] = 0; b[2] = st.p & 255; b[3] = (st.p >> 8) & 255;
    for (let n = 0; n < f.length; n++) { const s = Math.max(-32768, Math.min(32767, Math.round(f[n] * 32767))), l = LANGKAH[st.i]; let d = s - st.p, k = 0; if (d < 0) { k = 8; d = -d; } if (d >= l) { k |= 4; d -= l; } if (d >= l >> 1) { k |= 2; d -= l >> 1; } if (d >= l >> 2) k |= 1; maju(st, k); b[4 + (n >> 1)] |= n & 1 ? k << 4 : k; }
    return b;
  }
  function urai(b) { const st = { i: Math.min(88, b[0]), p: (b[2] | (b[3] << 8)) << 16 >> 16 }, f = new Float32Array((b.length - 4) * 2); for (let n = 0; n < f.length; n++) { const q = b[4 + (n >> 1)]; f[n] = maju(st, n & 1 ? q >> 4 : q & 15) / 32768; } return f; }

  // ---------- keadaan ----------
  let server = null, ctx = null, mik = null, meminta = false, aku = null, kerasAt = 0, bising = 0.004; const st = { i: 0, p: 0 };
  const suara = new Map(), bisu = new Set();   // suara: id pemain -> { gain, pan, lanjut, at }; bisu: yang disenyapkan pemain ini di perangkatnya
  const dengar = () => { try { return localStorage.getItem('sq_dengar') !== '0'; } catch (e) { return true; } };
  const css = document.createElement('style');
  css.textContent = `
  #b-suara{right:calc(var(--ka) + 16px*var(--uk));bottom:calc(var(--ba) + 158px*var(--uk));width:calc(48px*var(--uk));height:calc(48px*var(--uk));background:rgba(255,255,255,.93);color:#5d6b62;padding:0}
  #b-suara svg{width:46%;height:46%;display:block;margin:auto}#b-suara .mati{display:block}#b-suara.on{background:#0E7A4F;color:#fff}#b-suara.on .mati{display:none}#b-suara.bicara{box-shadow:0 0 0 4px #F5B301}
  body.kidal #b-suara{right:auto;left:calc(var(--ki) + 16px*var(--uk))}
  body.editing #b-suara,body.peta #b-suara,#b-suara[hidden]{display:none}
  .lbl.mb-tag.bicara{box-shadow:0 0 0 2px #F5B301}.lbl.mb-tag.bicara::after{content:'';display:inline-block;width:9px;height:9px;margin-left:5px;background:linear-gradient(#fff,#fff) 0 100%/2px 45% no-repeat,linear-gradient(#fff,#fff) 50% 100%/2px 100% no-repeat,linear-gradient(#fff,#fff) 100% 100%/2px 65% no-repeat}
  #mb-mik{background:#eef4ef!important;color:#0b5a3b!important;width:46px;padding:0!important;display:flex;align-items:center;justify-content:center}#mb-mik svg{width:20px;height:20px}
  #mb-rekam{display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid #e3e8e4;font-weight:600}#mb-rekam[hidden]{display:none}#mb-rekam span{flex:1}#mb-rekam span::before{content:'';display:inline-block;width:10px;height:10px;border-radius:50%;background:#d63a3a;margin-right:7px;vertical-align:-1px}#mb-rekam button{min-height:40px;padding:0 12px;font-size:12.5px;box-shadow:none;background:#eef4ef}#mb-rekam button.pri{background:#0E7A4F;color:#fff}
  .sr p{margin:0 0 10px}.sr h3{font-size:13px;margin:14px 0 6px;color:#0E7A4F}.sr-aksi{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}.sr-aksi button{min-height:44px;padding:0 16px}
  .sr-orang{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border:1px solid #e3e8e4;border-radius:12px;padding:8px 12px;margin:0 0 6px}.sr-orang b{flex:1;min-width:110px;color:#123326}.sr-orang button{min-height:40px;padding:0 12px;font-size:12.5px;box-shadow:none;background:#eef4ef}`;
  document.head.appendChild(css);
  const tombol = document.createElement('button'); tombol.id = 'b-suara'; tombol.type = 'button'; tombol.className = 'bulat'; tombol.hidden = true;
  tombol.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/><path class="mati" d="M4 4l16 16" stroke="#d63a3a" stroke-width="2.6"/></svg>';
  document.body.append(tombol); for (const ev of ['pointerdown', 'touchstart']) tombol.addEventListener(ev, x => x.stopPropagation(), { passive: true });
  const menu = document.getElementById('menu'), bMenu = el('button', { type: 'button', text: 'Obrolan Suara' }); bMenu.id = 'b-suara-menu'; bMenu.hidden = true; if (menu) menu.insertBefore(bMenu, document.getElementById('b-view'));
  const T = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };

  // ---------- mendengar ----------
  /** Peramban hanya mengizinkan suara setelah layar disentuh. */
  function buka() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; if (!ctx) ctx = new A({ latencyHint: 'interactive' }); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  for (const ev of ['pointerup', 'keydown', 'touchend']) addEventListener(ev, () => { if (server?.nyala) buka(); }, { passive: true });
  const kuat = j => (j <= 2 ? 1 : Math.pow(Math.max(0, (server.jauh - j) / (server.jauh - 2)), 1.4));
  function letak(id, s) {
    const o = kait.orang?.get(id); if (!o || !ctx) return; const dx = o.x - player.x, dz = o.z - player.z, j = Math.hypot(dx, dz), m = camera.matrixWorld.elements;
    const T = toa && toa.id === id; s.kuat = T ? 0.9 : kuat(j); s.gain.gain.setTargetAtTime(s.kuat, ctx.currentTime, 0.08); if (s.pan) s.pan.pan.setTargetAtTime(T || j < 0.5 ? 0 : (dx * m[0] + dz * m[2]) / j * Math.min(1, j / 4) * 0.7, ctx.currentTime, 0.08);
  }
  function putar(id, b) {
    if (!server?.nyala || !dengar() || bisu.has(id) || !kait.orang?.has(id)) return; let s = suara.get(id);
    if (!s) { s = { gain: null, pan: null, lanjut: 0, at: 0, kuat: 0, n: 0 }; suara.set(id, s); } s.at = performance.now(); s.n++; if (!ctx || ctx.state !== 'running') return;
    if (!s.gain) { s.gain = ctx.createGain(); s.gain.gain.value = 0; s.pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (s.pan) s.gain.connect(s.pan).connect(ctx.destination); else s.gain.connect(ctx.destination); }
    letak(id, s); const f = urai(b), q = ctx.createBuffer(1, f.length, LAJU), t = ctx.currentTime; q.getChannelData(0).set(f); if (s.lanjut < t + 0.01) s.lanjut = t + 0.12; else if (s.lanjut > t + 0.6) return;   // terlambat: beri jeda kecil; menumpuk: lewati
    const n = ctx.createBufferSource(); n.buffer = q; n.connect(s.gain); n.start(s.lanjut); s.lanjut += q.duration;
  }
  addEventListener('sq:suara', e => { const b = new Uint8Array(e.detail); if (b.length > 8) putar(b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] * 16777216), b.subarray(4)); });

  // ---------- berbicara ----------
  const PENGOLAH = `registerProcessor('sq-mik', class extends AudioWorkletProcessor {
    constructor() { super(); this.r = sampleRate / ${LAJU}; this.o = new Float32Array(${N}); this.n = 0; this.s = 0; this.k = 0; this.f = 0; }
    process(i) { const x = i[0][0]; if (x) for (let a = 0; a < x.length; a++) { this.s += x[a]; this.k++; this.f++; if (this.f >= this.r) { this.f -= this.r; this.o[this.n++] = this.s / this.k; this.s = 0; this.k = 0; if (this.n === ${N}) { this.port.postMessage(this.o.slice()); this.n = 0; } } } return true; } });`;
  /** Hanya bagian yang ada suaranya yang dikirim, supaya hemat kuota dan kipas angin tidak ikut terdengar. */
  function potongan(f) {
    if (!mik) return; if (rekam) { rekam.isi.push(padat(f, rekam.st)); gambarRekam(); if (rekam.isi.length >= PANJANG) kirimRekaman(); } if (mik.diam) return; let e = 0; for (const v of f) e += v * v; e = Math.sqrt(e / f.length); const t = performance.now(); bising = e < bising ? bising * 0.8 + e * 0.2 : Math.min(0.02, bising * 1.004); if (e > Math.max(0.008, bising * 2.4)) kerasAt = t;
    const bicara = t - kerasAt < 450; tombol.classList.toggle('bicara', bicara); if (bicara) kait.kirimBiner?.(padat(f, st));
  }
  /** `diam` = mikrofon hanya untuk merekam pesan suara; tidak ada yang diteruskan ke pemain di sekitar. */
  async function nyalakan(diam) {
    if (mik || meminta) return; if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) return toast('Peramban ini belum bisa memakai mikrofon. Kamu tetap bisa mendengar.');
    meminta = true;
    try {
      const alir = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), c = buka(), u = URL.createObjectURL(new Blob([PENGOLAH], { type: 'text/javascript' }));
      if (!c.sqMik) { await c.audioWorklet.addModule(u); c.sqMik = true; } URL.revokeObjectURL(u); if (!server?.nyala || document.hidden) { alir.getTracks().forEach(x => x.stop()); return; }
      const asal = c.createMediaStreamSource(alir), n = new AudioWorkletNode(c, 'sq-mik', { numberOfOutputs: 1 }), sunyi = c.createGain(); sunyi.gain.value = 0; asal.connect(n).connect(sunyi).connect(c.destination); n.port.onmessage = e => potongan(e.data);
      alir.getAudioTracks()[0].onended = () => matikan('Mikrofon terputus.'); mik = { alir, asal, n, sunyi, diam }; gambar(); if (!diam) toast(toa?.id === aku?.id && toa ? `Mikrofon TOA menyala. Terdengar di ${toa.luas === 'pondok' ? 'seluruh pondok' : 'masjid dan halamannya'}.` : `Mikrofon menyala. Terdengar sampai ${server.jauh} meter.`);
    } catch (e) {
      const lama = /SantriQuestAndroid\/1\.[0-5]\b/.test(navigator.userAgent); toast(lama ? 'Perbarui aplikasi SantriQuest ke versi 1.6 supaya mikrofon bisa dipakai. Kamu tetap bisa mendengar.' : e.name === 'NotAllowedError' ? 'Izin mikrofon belum diberikan. Izinkan di pengaturan peramban atau aplikasi, lalu coba lagi.' : e.name === 'NotFoundError' ? 'Mikrofon tidak ditemukan di perangkat ini.' : 'Mikrofon belum bisa dinyalakan. Coba lagi.');
    } finally { meminta = false; }
  }
  function matikan(kabar) { batalRekam(); if (!mik) return; mik.n.port.onmessage = null; for (const n of [mik.asal, mik.n, mik.sunyi]) n.disconnect(); mik.alir.getTracks().forEach(t => { t.onended = null; t.stop(); }); mik = null; tombol.classList.remove('bicara'); gambar(); if (kabar) toast(kabar); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) matikan('Mikrofon dimatikan karena layar ditinggalkan.'); });
  // ---------- pesan suara di Obrol ----------
  const PANJANG = 250;   // 250 potong x 60 ms = 15 detik
  let rekam = null; const form = document.getElementById('mb-form'), bMik = document.createElement('button'), kotak = document.createElement('div'); bMik.id = 'mb-mik'; bMik.type = 'button'; bMik.title = 'Kirim pesan suara'; bMik.setAttribute('aria-label', 'Kirim pesan suara'); bMik.innerHTML = tombol.innerHTML.replace(/<path class="mati"[^>]*>/, ''); kotak.id = 'mb-rekam'; kotak.hidden = true;
  if (form) { form.insertBefore(bMik, form.lastElementChild); form.after(kotak); }
  /** Suara dimatikan: pemain diberi tahu sebabnya, dan yang berwenang langsung mendapat tombolnya. */
  function terangkan() {
    if (!server) return toast('Tunggu sampai gamenya tersambung.'); if (!server.boleh) return toast('Peranmu belum bisa memakai suara.'); if (server.atur !== 'penuh') return toast('Fitur suara sedang dimatikan. Minta Mudir menyalakannya di Menu, Obrolan Suara.');
    const w = T('div', null, 'sr'), a = T('div', null, 'sr-aksi'); a.append(tb('Nyalakan untuk semua pemain', () => { kait.kirim({ t: 'suara-atur', nyala: true }); closeModal(); }, 'pri'), tb('Nanti saja', () => closeModal())); w.append(T('p', 'Fitur suara masih dimatikan. Kalau dinyalakan, pemain bisa berbicara dengan yang berdekatan, mengirim pesan suara di Obrol, dan memakai TOA masjid.'), T('p', 'Pastikan pengelola pondok dan orang tua santri sudah mengetahuinya.'), a); openModal('Nyalakan fitur suara?', w);
  }
  const gambarRekam = () => { if (rekam) kotak.firstChild.textContent = `Merekam ${Math.floor(rekam.isi.length * 0.06)} dari 15 detik`; };
  async function mulaiRekam() {
    if (rekam || meminta) return; if (!server?.nyala || !server.boleh) return terangkan(); henti(); if (!mik) await nyalakan(true); if (!mik) return; rekam = { isi: [], st: { i: 0, p: 0 } };
    kotak.textContent = ''; kotak.append(T('span', ''), tb('Batal', () => { batalRekam(); if (mik?.diam) matikan(); }), tb('Kirim', kirimRekaman, 'pri')); gambarRekam(); form.hidden = true; form.style.display = 'none'; kotak.hidden = false;
  }
  function batalRekam() { if (!rekam) return; rekam = null; kotak.hidden = true; form.hidden = false; form.style.display = ''; }
  async function kirimRekaman() {
    const r = rekam; if (!r) return; batalRekam(); if (mik?.diam) matikan(); if (r.isi.length < 9) return toast('Rekamannya terlalu pendek. Coba bicara lebih lama.');
    const b = new Uint8Array(r.isi.length * 484); r.isi.forEach((p, i) => b.set(p, i * 484));
    try { const j = await fetch('/api/suara', { method: 'POST', headers: { 'x-santriquest': '1', 'content-type': 'application/octet-stream' }, body: b }); if (!j.ok) { const m = await j.json().catch(() => ({})); toast(m.alasan || 'Pesan suaranya belum terkirim. Coba lagi.'); } } catch (e) { toast('Pesan suaranya belum terkirim. Periksa sambungan internetmu.'); }
  }
  bMik.onclick = () => { let tahu = false; try { tahu = localStorage.getItem('sq_pesan_tahu') === '1'; } catch (e) { /* ditanya lagi lain kali */ } if (tahu || !server?.nyala || !server.boleh) return mulaiRekam();
    const w = T('div', null, 'sr'), a = T('div', null, 'sr-aksi'); a.append(tb('Mulai merekam', () => { try { localStorage.setItem('sq_pesan_tahu', '1'); } catch (e) { /* ditanya lagi lain kali */ } closeModal(); mulaiRekam(); }, 'pri'), tb('Nanti saja', () => closeModal())); w.append(T('p', 'Pesan suaramu, paling lama 15 detik, bisa didengar semua pemain di duniamu.'), T('p', 'Server menyimpannya sementara, paling lama satu jam, lalu dihapus. Jaga adab, dan jangan menyebut nomor HP atau alamat.'), a); openModal('Pesan suara', w); };
  let main = null;
  function henti() { if (!main) return; const m = main; main = null; try { m.n.stop(); } catch (e) { /* sudah selesai */ } m.b.classList.remove('putar'); m.b.textContent = `▶ Pesan suara ${m.b.dataset.detik} dtk`; }
  kait.putarPesan = async (no, b) => {
    if (main && main.b === b) return henti(); henti(); const c = buka(); if (!c) return toast('Peramban ini belum bisa memutar suara.');
    try { const r = await fetch('/api/suara?no=' + no); if (!r.ok) { b.disabled = true; b.textContent = 'Pesan suara sudah dihapus'; return; } const d = new Uint8Array(await r.arrayBuffer()), k = Math.floor(d.length / 484), q = c.createBuffer(1, k * N, LAJU), f = q.getChannelData(0); for (let i = 0; i < k; i++) f.set(urai(d.subarray(i * 484, i * 484 + 484)), i * N); const n = c.createBufferSource(); n.buffer = q; n.connect(c.destination); main = { n, b }; b.classList.add('putar'); b.textContent = `■ Berhenti (${b.dataset.detik} dtk)`; n.onended = () => { if (main && main.n === n) henti(); }; n.start(); } catch (e) { toast('Pesan suaranya belum bisa diputar. Coba lagi.'); }
  };

  // ---------- TOA masjid ----------
  let toa = null, micToa = false;
  /** Untuk web/pondok.js: null bila peran ini tidak bisa memakai suara; selain itu fungsi yang menyiapkan lalu memanggil `lanjut`. */
  kait.toa = () => (server && server.boleh ? lanjut => {
    if (!server.nyala) return terangkan(); const luas = aku?.can.includes('moderasi') ? 'seluruh pondok' : 'masjid dan halamannya', w = T('div', null, 'sr'), a = T('div', null, 'sr-aksi'); a.append(tb('Pakai TOA', () => { closeModal(); buka(); lanjut(); }, 'pri'), tb('Batal', () => closeModal())); w.append(T('p', `Suaramu akan terdengar di ${luas}, dan tidak direkam. TOA mati sendiri setelah 5 menit atau saat kamu menjauh.`), a); openModal('Pakai TOA masjid', w);
  } : null);
  function terapkanToa(m) {
    toa = m.id ? { id: m.id, luas: m.luas } : null; const ku = toa && aku && toa.id === aku.id; if (ku) { if (mik?.diam) matikan(); if (!mik) { micToa = true; nyalakan(); } } else { if (micToa) matikan(); micToa = false; if (toa) { const o = kait.orang?.get(toa.id); if (o) toast(`${o.p.name} memakai TOA masjid.`); } }
  }

  function tekan() {
    if (mik && !mik.diam) return matikan('Mikrofon mati.'); let tahu = false; try { tahu = localStorage.getItem('sq_suara_tahu') === '1'; } catch (e) { /* ditanya lagi lain kali */ } if (tahu) return nyalakan();
    const w = T('div', null, 'sr'), a = T('div', null, 'sr-aksi'), b = T('button', 'Nyalakan mikrofon', 'pri'), c = T('button', 'Nanti saja'); b.type = c.type = 'button';
    w.append(T('p', `Suaramu terdengar oleh pemain yang tokohnya berada dalam ${server.jauh} meter. Makin dekat makin jelas.`), T('p', 'Suara tidak direkam. Jaga adab: jangan berkata kasar, dan jangan menyebut nomor HP atau alamat.'), a); a.append(b, c);
    b.onclick = () => { try { localStorage.setItem('sq_suara_tahu', '1'); } catch (e) { /* ditanya lagi lain kali */ } closeModal(); nyalakan(); }; c.onclick = () => closeModal(); openModal('Obrolan suara', w);
  }
  tombol.onclick = tekan;

  // ---------- panel di Menu ----------
  let panel = null;
  const tb = (t, f, c) => { const b = T('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  function isi() {
    if (!panel) return; panel.textContent = ''; const a = T('div', null, 'sr-aksi');
    if (!server.nyala) panel.append(T('p', 'Obrolan suara sedang dimatikan untuk semua pemain.')); else {
      panel.append(T('p', `Suara terdengar sampai ${server.jauh} meter, dan tidak direkam.`)); if (server.boleh) a.append(tb(mik && !mik.diam ? 'Matikan mikrofon' : 'Nyalakan mikrofon', () => { closeModal(); tekan(); }, mik ? '' : 'pri'));
      a.append(tb(dengar() ? 'Jangan dengarkan suara' : 'Dengarkan suara', () => { try { localStorage.setItem('sq_dengar', dengar() ? '0' : '1'); } catch (e) { /* hanya selama halaman terbuka */ } isi(); }));
    }
    if (server.atur && (server.nyala || server.atur === 'penuh')) a.append(tb(server.nyala ? 'Matikan untuk semua pemain' : 'Nyalakan untuk semua pemain', () => kait.kirim({ t: 'suara-atur', nyala: !server.nyala }), server.nyala ? '' : 'pri')); panel.append(a);
    const d = [...suara].filter(([id, s]) => performance.now() - s.at < 60000 && kait.orang?.has(id)); for (const id of bisu) if (!d.some(x => x[0] === id) && kait.orang?.has(id)) d.push([id, null]); if (!server.nyala || !server.boleh) return;
    panel.append(T('h3', 'Baru saja terdengar')); if (!d.length) panel.append(T('p', 'Belum ada. Dekati pemain yang sedang berbicara.'));
    for (const [id] of d) { const o = kait.orang.get(id), r = T('div', null, 'sr-orang'); r.append(T('b', o.p.name), tb(bisu.has(id) ? 'Dengarkan lagi' : 'Senyapkan', () => { if (bisu.has(id)) bisu.delete(id); else { bisu.add(id); suara.get(id)?.gain?.disconnect(); suara.delete(id); } isi(); }), tb('Laporkan', () => { kait.kirim({ t: 'lapor-suara', id }); })); if (aku?.can.includes('moderasi')) r.append(tb('Bisukan 10 menit', () => kait.kirim({ t: 'bisukan', id, menit: 10 }))); panel.append(r); }
  }
  bMenu.onclick = () => { if (!server) return; panel = T('div', null, 'sr'); isi(); openModal('Obrolan Suara', panel); };
  function gambar() { const v = !!server?.nyala && server.boleh; tombol.hidden = !v; const on = !!mik && !mik.diam; tombol.classList.toggle('on', on); tombol.title = on ? 'Matikan mikrofon' : 'Nyalakan mikrofon'; tombol.setAttribute('aria-pressed', String(on)); bMik.style.opacity = server?.nyala ? '' : '.55'; bMenu.hidden = !server || !server.boleh || (!server.nyala && server.atur !== 'penuh'); if (panel && panel.isConnected && !document.getElementById('modal').hidden) isi(); }

  addEventListener('sq:pesan', e => {
    const m = e.detail; if (!m) return;
    if (m.t === 'halo') { aku = m.saya; toa = null; if (micToa) { micToa = false; matikan(); } for (const s of suara.values()) s.gain?.disconnect(); suara.clear(); }
    else if (m.t === 'suara') { server = m; if (!m.nyala) matikan(); gambar(); }
    else if (m.t === 'toa') terapkanToa(m);
    else if (m.t === 'suara-tolak') { matikan(); toast(m.alasan); }
    else if (m.t === 'keluar') { suara.get(m.id)?.gain?.disconnect(); suara.delete(m.id); }
  });
  /** Sepuluh kali sedetik: keras dan arah suara mengikuti langkah, dan nama yang sedang berbicara diberi tanda. */
  setInterval(() => { const t = performance.now(); for (const [id, s] of suara) { const o = kait.orang?.get(id), b = t - s.at < 400; if (o) { o.tag.classList.toggle('bicara', b); if (b && s.gain) letak(id, s); } if (t - s.at > 60000) { s.gain?.disconnect(); suara.delete(id); } } }, 100);
  kait.suara = { padat, urai, get menyala() { return !!mik; }, terdengar: id => suara.get(id) || null };   // untuk uji
})();
