/* Al-Qur'an digital di masjid. Terbuka setelah pemain mengambil Al-Qur'an dari lemari kitab dan duduk (web/pondok.js).
   Teks Arab, terjemah, halaman, dan juz berasal dari Qur'an Kemenag; asal datanya dicatat di web/mushaf/SUMBER.md.
   Teksnya tampil hanya setelah Mudir menyalakannya. Sebelum itu, dan kapan saja, ada tautan ke situs resmi Qur'an Kemenag. */
(() => {
  const S = window.SQ;
  if (!S || !S.kait) return;
  const { kait, toast } = S, RESMI = 'https://quran.kemenag.go.id/', JUMLAH = 604;
  const css = document.createElement('style');
  css.textContent = `
  @font-face{font-family:'SQ Mushaf';src:url('/web/mushaf/huruf.woff2') format('woff2');font-display:swap}
  #mushaf{position:fixed;inset:0;z-index:30;background:#f6f0df;color:#1d1a14;display:flex;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);touch-action:pan-y;user-select:none;-webkit-user-select:none}
  #mushaf[hidden]{display:none}body.mengaji #mb-chat{display:none}
  #mushaf header,#mushaf footer{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b5a3b;color:#fff}#mushaf header div{flex:1;min-width:0}
  #mushaf header b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mushaf header small{display:block;font-size:12px;opacity:.85}
  #mushaf button,#mushaf a.tb{min-height:44px;padding:0 14px;font:600 13px/1 inherit;border:0;border-radius:10px;background:#fff;color:#0b5a3b;cursor:pointer;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
  #mushaf button.nyala{background:#F5B301;color:#1d1a14}#mushaf button:disabled{opacity:.4;cursor:default}
  #mushaf main{flex:1;overflow-y:auto;padding:14px max(16px,calc(50vw - 380px)) 20px;-webkit-overflow-scrolling:touch}
  #mushaf .ar{font-family:'SQ Mushaf','Traditional Arabic',serif;direction:rtl;text-align:justify;text-align-last:center;font-size:clamp(25px,4.4vw,34px);line-height:2.15;margin:0}
  #mushaf .no{color:#0b5a3b;font-size:.82em;white-space:nowrap}
  #mushaf .kepala{margin:14px 0 4px;padding:8px 12px;border:2px solid #0b5a3b;border-radius:10px;text-align:center;background:#fffaf0;font-size:13px}#mushaf .kepala span{display:block;font-family:'SQ Mushaf',serif;font-size:27px;line-height:1.7;color:#0b5a3b;direction:rtl}
  #mushaf .bs{text-align:center;text-align-last:center}
  #mushaf .ayat{border-bottom:1px solid #e0d6bb;padding:8px 0 12px}#mushaf .ayat .ar{text-align:right;text-align-last:right}#mushaf .ayat p.tj{margin:4px 0 0;font-size:14px;line-height:1.55;color:#3d382c}
  #mushaf .daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}#mushaf .daftar button{justify-content:flex-start;gap:10px;text-align:left;min-height:50px;border:1px solid #ddd2b4}#mushaf .daftar i{font-style:normal;color:#8a7a50;min-width:26px}#mushaf .daftar small{display:block;font-weight:400;color:#6b6350;margin-top:3px}
  #mushaf footer{justify-content:space-between}#mushaf footer span{font-size:13px;font-weight:600;text-align:center}
  #mushaf .ket{max-width:520px;margin:6vh auto 0;font-size:15px;line-height:1.6}#mushaf .ket div{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#mushaf .ket button,#mushaf .ket a.tb{background:#0b5a3b;color:#fff}
  #mushaf .asal{margin:18px 0 0;font-size:11.5px;color:#7a7059;text-align:center}`;
  document.head.appendChild(css);
  const T = (tag, teks, cls) => { const e = document.createElement(tag); if (teks != null) e.textContent = teks; if (cls) e.className = cls; return e; }, tombol = (teks, f, cls) => { const b = T('button', teks, cls); b.type = 'button'; b.onclick = f; return b; };
  const tautan = teks => { const a = T('a', teks, 'tb'); a.href = RESMI; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const w = T('section'); w.id = 'mushaf'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', "Al-Qur'an"); document.body.append(w);
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove']) w.addEventListener(ev, x => x.stopPropagation(), { passive: true });

  let keadaan = { nyala: false, atur: false }, daftar = null, halaman = 1, arti = false, kabar = null, terbuka = false, minta = 0; const isi = new Map(), kepala = T('header'), badan = T('main'), kaki = T('footer'); w.append(kepala, badan, kaki);
  try { halaman = Math.min(JUMLAH, Math.max(1, Number(localStorage.getItem('sq_mushaf')) || 1)); } catch (e) { /* mulai dari halaman pertama */ }
  const ambil = async n => { const r = await fetch(`/web/mushaf/${n}.json`); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  const potong = async p => { const k = Math.floor((p - 1) / 20); if (!isi.has(k)) { isi.set(k, ambil('hal-' + k)); isi.get(k).catch(() => isi.delete(k)); } return (await isi.get(k))[(p - 1) % 20]; };
  const angka = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), juzDari = p => { let j = 1; daftar.juz.forEach((h, i) => { if (h <= p) j = i + 1; }); return j; };
  const kepalaIsi = (a, b, ...tb) => { kepala.textContent = ''; const d = T('div'); d.append(T('b', a), T('small', b)); kepala.append(d, ...tb, tombol('Tutup', tutup)); };

  function kepalaSurah(s) {
    const [nama, arab, ayat, , maksud] = daftar.surah[s - 1], k = T('div', null, 'kepala'); k.append(T('span', 'سُوْرَةُ ' + arab), document.createTextNode(`${s}. ${nama} (${maksud}), ${ayat} ayat`)); const d = [k];
    if (s !== 1 && s !== 9) d.push(T('p', 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', 'ar bs')); return d;
  }
  async function gambar(p) {
    const ini = ++minta; kaki.hidden = false;
    try {
      if (!daftar) daftar = await ambil('daftar'); const d = await potong(p); if (ini !== minta || !terbuka) return; halaman = p; try { localStorage.setItem('sq_mushaf', String(p)); } catch (e) { /* tidak diingat */ }
      const surah = [...new Set(d.map(a => a[0]))].map(s => daftar.surah[s - 1][0]).join(', '); kepalaIsi(surah, `Juz ${juzDari(p)} · Halaman ${p}`, tombol('Surah', pilihSurah), tombol('Terjemah', () => { arti = !arti; gambar(halaman); }, arti ? 'nyala' : '')); badan.textContent = ''; let par = null;
      for (const [s, n, ar, tj] of d) {
        if (n === 1) { badan.append(...kepalaSurah(s)); par = null; } const no = T('span', ` \u06dd${angka(n)} `, 'no');
        if (arti) { const k = T('div', null, 'ayat'), q = T('p', ar, 'ar'); q.append(no); k.append(q, T('p', `${n}. ${tj}`, 'tj')); badan.append(k); } else { if (!par) { par = T('p', null, 'ar'); badan.append(par); } par.append(document.createTextNode(ar), no); }
      }
      const asal = T('p', "Teks dan terjemah: Qur'an Kemenag. Bila ada yang meragukan, rujuk ke ", 'asal'), l = T('a', 'situs resminya'); l.href = RESMI; l.target = '_blank'; l.rel = 'noopener noreferrer'; asal.append(l, '.'); badan.append(asal); badan.scrollTop = 0;
      // Seperti mushaf cetak: halaman berikutnya ada di sebelah kiri.
      kaki.textContent = ''; const maju = tombol('‹ Halaman berikutnya', () => gambar(Math.min(JUMLAH, halaman + 1))), mundur = tombol('Sebelumnya ›', () => gambar(Math.max(1, halaman - 1))); maju.id = 'mushaf-maju'; maju.disabled = p === JUMLAH; mundur.disabled = p === 1; kaki.append(maju, T('span', `${p} / ${JUMLAH}`), mundur); if (kabar) kabar(p);
    } catch (e) { if (ini !== minta) return; kepalaIsi("Al-Qur'an", ''); kaki.textContent = ''; badan.textContent = ''; const k = T('div', null, 'ket'), a = T('div'); a.append(tombol('Coba lagi', () => gambar(p))); k.append(T('p', 'Halamannya belum bisa dimuat. Periksa sambungan internetmu.'), a); badan.append(k); }
  }
  async function pilihSurah() { minta++; if (kabar) kabar(null); kepalaIsi('Pilih surah', '114 surah', tombol('Kembali', () => gambar(halaman))); kaki.hidden = true; badan.textContent = ''; const d = T('div', null, 'daftar'); daftar.surah.forEach(([n, , ayat, p], i) => { const b = tombol('', () => gambar(p)), t = T('span', n); t.append(T('small', `${ayat} ayat, halaman ${p}`)); b.append(T('i', String(i + 1)), t); b.dataset.surah = i + 1; d.append(b); }); badan.append(d); badan.scrollTop = 0; }
  /** Belum dinyalakan Mudir: pemain diarahkan ke situs resminya, dan Mudir mendapat tombol untuk menyalakan. */
  function belum() {
    minta++; kepalaIsi("Al-Qur'an", 'Belum dibuka di dalam game'); kaki.hidden = true; badan.textContent = ''; const k = T('div', null, 'ket'), a = T('div'); a.append(tautan("Buka Qur'an Kemenag"));
    if (keadaan.atur) { k.append(T('p', "Teks Al-Qur'an di dalam game masih dimatikan. Nyalakan setelah teksnya diperiksa pondok dan urusan tashihnya jelas, karena mushaf digital yang disebarkan di Indonesia perlu tanda tashih dari Lajnah Pentashihan Mushaf Al-Qur'an."), T('p', 'Selama belum dinyalakan, santri diarahkan ke situs resminya.')); a.append(tombol('Lihat dulu', () => gambar(halaman)), tombol('Nyalakan untuk semua pemain', () => kait.kirim({ t: 'mushaf-atur', nyala: true }))); }
    else k.append(T('p', "Teks Al-Qur'an di dalam game belum dinyalakan Mudir. Untuk sekarang, bacalah di situs resmi Qur'an Kemenag.")); k.append(a); badan.append(k);
  }
  function buka(f) { kabar = f || null; terbuka = true; w.hidden = false; document.body.classList.add('mengaji'); if (keadaan.nyala) gambar(halaman); else belum(); }
  function tutup() { if (!terbuka) return; terbuka = false; minta++; w.hidden = true; document.body.classList.remove('mengaji'); if (kabar) kabar(null); kabar = null; }
  addEventListener('keydown', e => { if (!terbuka) return; e.stopImmediatePropagation(); if (e.key === 'Escape') tutup(); else if (kaki.childElementCount && !kaki.hidden) { if (e.key === 'ArrowLeft') gambar(Math.min(JUMLAH, halaman + 1)); if (e.key === 'ArrowRight') gambar(Math.max(1, halaman - 1)); } }, true);
  addEventListener('sq:pesan', e => { const m = e.detail; if (!m || m.t !== 'mushaf') return; const ganti = keadaan.nyala !== !!m.nyala; keadaan = { nyala: !!m.nyala, atur: !!m.atur }; if (terbuka && ganti) { if (keadaan.nyala) { toast("Al-Qur'an digital dinyalakan untuk semua pemain."); gambar(halaman); } else belum(); } });
  /** Menu Mudir: mematikan lagi bila perlu. */
  const menu = document.getElementById('menu'), b = S.el('button', { type: 'button', text: "Al-Qur'an Digital" }); b.id = 'b-mushaf'; b.hidden = true; if (menu) menu.insertBefore(b, document.getElementById('b-view'));
  addEventListener('sq:pesan', e => { if (e.detail?.t === 'mushaf') b.hidden = !keadaan.atur; });
  b.onclick = () => { const d = T('div'), t = tombol(keadaan.nyala ? 'Matikan untuk semua pemain' : 'Nyalakan untuk semua pemain', () => { kait.kirim({ t: 'mushaf-atur', nyala: !keadaan.nyala }); S.closeModal(); }, 'pri'); d.append(T('p', keadaan.nyala ? "Teks Al-Qur'an sedang tampil di dalam game." : "Teks Al-Qur'an di dalam game masih dimatikan. Nyalakan setelah teksnya diperiksa dan urusan tashihnya jelas."), t); S.openModal("Al-Qur'an digital", d); };
  kait.mushaf = { buka, tutup, get terbuka() { return terbuka; }, get halaman() { return halaman; } };
})();
