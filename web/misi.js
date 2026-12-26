/* Misi, kuis, poin, lencana, dan peringkat di peta 3D SantriQuest - NURUL HAYAH 4.
   Dimuat server game setelah main-bareng.js; memakai isi peta lewat window.SQ (nearest, openModal, closeModal, el, toast). */
(() => {
  const S = window.SQ;
  if (!S) return;
  const { nearest, openModal, el, toast } = S;
  const css = document.createElement('style');
  css.textContent = `
  .mq-item{border:1px solid #e3e8e4;border-radius:12px;padding:10px 12px;margin:0 0 8px}
  .mq-item b{display:block;color:#123326}
  .mq-item small{color:#5d6b62}
  .mq-done{color:#0E7A4F;font-weight:700}
  .mq-q{font-size:15px;font-weight:700;margin:6px 0 10px;color:#123326;user-select:text;-webkit-user-select:text}
  .mq-opt{display:block;width:100%;text-align:left;margin:0 0 8px;font-weight:600;box-shadow:0 1px 4px rgba(0,0,0,.15)}
  .mq-opt.pick{background:#0E7A4F;color:#fff}
  .mq-opt.ok{background:#d9f2e3;color:#0b5a39}
  .mq-opt.no{background:#fbe0e0;color:#8a1f1f}
  .mq-bar{height:6px;background:#e6efe8;border-radius:6px;overflow:hidden;margin-bottom:8px}
  .mq-bar i{display:block;height:100%;background:#F5B301}
  .mq-big{font-size:28px;font-weight:800;color:#0E7A4F;margin:6px 0}
  .mq-badges{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
  .mq-badges span{background:#fbf1d3;color:#7a5a00;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700}
  .mq-rank{width:100%;border-collapse:collapse;font-size:13px}
  .mq-rank td{padding:6px 4px;border-bottom:1px solid #eef2ef}
  .mq-rank tr.me td{background:#fff7dd;font-weight:700}
  .mq-tabs{display:flex;gap:6px;margin-bottom:8px}
  .mq-tabs button.on{background:#0E7A4F;color:#fff}`;
  document.head.appendChild(css);

  const api = async (method, path, body) => {
    const r = await fetch('/api' + path, { method, cache: 'no-store', headers: { 'x-santriquest': '1', ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || 'server'), { code: data.error || 'server', status: r.status });
    return data;
  };
  const T = (tag, text, cls) => { const e = el(tag, text != null ? { text: String(text) } : {}); if (cls) e.className = cls; return e; };
  const btn = (text, onclick, cls) => { const b = el('button', { text, onclick }); if (cls) b.className = cls; b.type = 'button'; return b; };
  const WORLD = { L: 'Putra', P: 'Putri' };
  const ERR = { jauh: 'Dekati tempat ini dulu, lalu coba lagi.', lompat: 'Kunjungan dihitung bila kamu datang dengan berjalan. Berkelilinglah sebentar, lalu coba lagi.', terlalu_cepat: 'Tunggu beberapa detik sebelum mencoba lagi.', tidak_boleh: 'Peranmu belum bisa mengerjakan misi.',
    misi_sendiri: 'Ini misi buatanmu sendiri, jadi tidak memberi poin untukmu.' };

  let me = null, missions = [], here = null, shownFor = new Set();
  let bar = null, btnAch = null;

  async function load() { try { missions = (await api('GET', '/misi')).missions; } catch { missions = []; } }
  const at = id => missions.filter(m => m.building === id);
  const doneTxt = m => !m.best ? '' : m.kind === 'kunjungi' ? 'Sudah dikunjungi' : `Nilai terbaik ${Math.round(m.best.ratio * 100)} (${m.best.points} poin)`;

  function listAt(place) {
    const box = el('div');
    const list = at(place.id);
    if (!list.length) box.appendChild(T('p', 'Belum ada misi di sini.'));
    for (const m of list) {
      const it = el('div'); it.className = 'mq-item';
      it.appendChild(T('b', m.title));
      it.appendChild(T('small', `${m.kind === 'kuis' ? `Kuis ${m.questions.length} soal` : 'Kunjungan'} · ${m.points} poin`));
      if (m.best) it.appendChild(T('div', doneTxt(m), 'mq-done'));
      // Misi buatan sendiri hanya bisa dilihat: pembuatnya tahu kuncinya, jadi tidak mendapat poin dari situ.
      const can = me.can.includes('misi') && !m.own;
      if (m.own) it.appendChild(T('small', 'Misi buatanmu. Kamu tidak mendapat poin dari misi ini.'));
      if (m.kind === 'kuis') it.appendChild(btn(can ? (m.best ? 'Ulangi' : 'Mulai') : 'Lihat soal', () => quiz(m, place, !can), 'pri'));
      else if (can && !m.best) it.appendChild(btn('Tandai kunjungan', () => visit(m, place), 'pri'));
      box.appendChild(it);
    }
    if (me.can.includes('buat_misi')) { const a = el('a', { href: '/lobi#kelola', text: 'Kelola misi dan kuis di lobi', target: '_blank' }); a.style.cssText = 'display:inline-block;margin-top:6px;color:#0E7A4F;font-size:13px'; box.appendChild(a); }
    openModal(`Misi di ${place.name}`, box);
  }

  async function visit(m, place) {
    try {
      const r = await api('POST', `/misi/${m.id}/kunjungi`, {});
      toast(r.gained ? `Kunjungan tercatat, +${r.gained} poin.` : 'Kunjungan ini sudah tercatat.');
      await load(); listAt(place); badgeCheck();
    } catch (e) { toast(ERR[e.code] || 'Belum tersimpan. Coba lagi.'); }
  }

  function quiz(m, place, preview) {
    // Urutan soal dan pilihannya diacak setiap kali, supaya mengulang tidak sekadar menghafal letak jawaban. Yang dikirim tetap nomor aslinya.
    const acak = n => { const a = [...Array(n).keys()]; if (!preview) for (let k = n - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    const picks = m.questions.map(() => null), urut = acak(picks.length), pilihan = m.questions.map(q => acak(q.options.length));
    let i = 0;
    const box = el('div');
    function show() {
      box.innerHTML = '';
      const prog = el('div'); prog.className = 'mq-bar'; const fill = el('i'); fill.style.width = `${(i + 1) / m.questions.length * 100}%`; prog.appendChild(fill); box.appendChild(prog);
      box.appendChild(T('small', `Soal ${i + 1} dari ${m.questions.length}${preview ? ' · pratinjau' : ''}`));
      const n = urut[i], q = m.questions[n];
      box.appendChild(T('div', q.q, 'mq-q'));
      pilihan[n].forEach(k => box.appendChild(btn(q.options[k], () => { if (preview) return; picks[n] = k; if (i < m.questions.length - 1) { i++; show(); } else show(); }, 'mq-opt' + (picks[n] === k ? ' pick' : ''))));
      const nav = el('div'); nav.style.cssText = 'display:flex;gap:8px;margin-top:6px;flex-wrap:wrap';
      if (i > 0) nav.appendChild(btn('Sebelumnya', () => { i--; show(); }));
      if (i < m.questions.length - 1) nav.appendChild(btn('Berikutnya', () => { i++; show(); }));
      else if (!preview) {
        const left = picks.filter(p => p === null).length;
        nav.appendChild(btn(left ? `Kirim (${left} belum dijawab)` : 'Kirim jawaban', submit, 'gold'));
      }
      nav.appendChild(btn('Kembali ke daftar', () => listAt(place)));
      box.appendChild(nav);
    }
    async function submit(e) {
      e.target.disabled = true;
      let r;
      try { r = await api('POST', `/misi/${m.id}/jawab`, { answers: picks }); } catch (err) { e.target.disabled = false; return toast(ERR[err.code] || 'Jawaban belum terkirim. Coba lagi.'); }
      box.innerHTML = '';
      box.appendChild(T('div', `${r.correct} dari ${r.total} benar`, 'mq-big'));
      box.appendChild(T('p', r.gained ? `+${r.gained} poin` : `Poin terbaikmu tetap. Nilai kali ini ${r.points} poin.`));
      // Server hanya membuka kunci soal yang sudah dijawab benar. Soal yang salah ditandai, jawabannya dicari lagi saat mengulang.
      const key = Array.isArray(r.key) ? r.key : [];
      if (r.correct < r.total) box.appendChild(T('small', 'Hijau: jawabanmu benar. Merah: belum benar. Jawaban yang benar terbuka setelah kamu menjawabnya sendiri dengan benar.'));
      m.questions.forEach((q, k) => {
        box.appendChild(T('div', `${k + 1}. ${q.q}${picks[k] === null ? ' (belum dijawab)' : ''}`, 'mq-q'));
        q.options.forEach((o, j) => { const b = T('div', o, 'mq-opt' + (j === key[k] ? ' ok' : j === picks[k] ? ' no' : '')); b.style.padding = '8px 12px'; b.style.borderRadius = '10px'; box.appendChild(b); });
      });
      if (r.correct < r.total) { box.appendChild(T('small', 'Mengulang mengurangi poin sepersepuluh setiap kali, paling rendah tujuh persepuluh.')); box.appendChild(btn('Coba lagi', () => quiz(m, place, false), 'gold')); }
      box.appendChild(btn('Kembali ke daftar', () => listAt(place), 'pri'));
      await load(); badgeCheck();
    }
    show();
    openModal(m.title, box);
  }

  let known = null;
  async function badgeCheck() {
    try {
      const a = await api('GET', '/prestasi');
      const ids = a.badges.map(b => b.id);
      if (known) for (const b of a.badges) if (!known.includes(b.id)) toast(`Lencana baru: ${b.name}!`);
      known = ids;
      btnAch.textContent = 'Misi dan Prestasi'; const lp = document.getElementById('lembar-poin'); if (lp) lp.textContent = `${a.points} poin`;
      return a;
    } catch { return null; }
  }

  async function achievements(world) {
    const box = el('div');
    openModal('Prestasi dan peringkat', box);
    const [a, rank] = await Promise.all([badgeCheck(), api('GET', `/peringkat?dunia=${world}`).catch(() => null)]);
    if (a) {
      box.appendChild(T('div', `${a.points} poin`, 'mq-big'));
      box.appendChild(T('small', `${a.done} misi selesai`));
      const bs = el('div'); bs.className = 'mq-badges';
      if (!a.badges.length) bs.appendChild(T('small', 'Belum ada lencana. Selesaikan misi pertamamu.'));
      a.badges.forEach(b => { const s = T('span', b.name); s.title = b.desc; bs.appendChild(s); });
      box.appendChild(bs);
    }
    if (me.worlds.length > 1) {
      const tabs = el('div'); tabs.className = 'mq-tabs';
      me.worlds.forEach(w => tabs.appendChild(btn(`Peringkat ${WORLD[w]}`, () => achievements(w), w === world ? 'on' : '')));
      box.appendChild(tabs);
    } else box.appendChild(T('b', `Peringkat ${WORLD[world]}`));
    if (!rank) { box.appendChild(T('p', 'Peringkat belum bisa dimuat.')); return; }
    if (!rank.top.length) { box.appendChild(T('p', 'Belum ada yang mengumpulkan poin.')); return; }
    const t = el('table'); t.className = 'mq-rank';
    for (const r of rank.top) {
      const tr = el('tr'); if (r.id === me.id) tr.className = 'me';
      [r.rank, r.name, r.roleLabel, `${r.points} poin`].forEach(v => tr.appendChild(T('td', v)));
      t.appendChild(tr);
    }
    box.appendChild(t);
    if (rank.mine && rank.mine.rank > rank.top.length) box.appendChild(T('p', `Peringkatmu: ${rank.mine.rank} (${rank.mine.points} poin)`));
  }

  const allowed = () => !!me && (me.can.includes('misi') || me.can.includes('buat_misi'));
  function loop() {
    const b = allowed() ? nearest() : null;
    const id = b && at(b.id).length ? b.id : null;
    if (id !== here) {
      here = id;
      if (id) {
        const list = at(id), open = list.filter(m => !m.best && !m.own).length;
        if (open && me.can.includes('misi') && !shownFor.has(id)) { shownFor.add(id); toast(`Ada ${open} misi di ${b.name}.`); }
      }
    }
  }

  /** Memasang tombol misi sekali saja; sesudah itu tombol hanya ditampilkan atau disembunyikan menurut izin peran. */
  let installed = false;
  async function apply(saya) {
    me = saya;
    if (allowed() && !installed) {
      installed = true;
      S.kait?.aksi(() => (here ? { urut: 40, utama: ['Misi', () => { const b = nearest(); if (b) listAt(b); }], judul: 'Misi di sini' } : null));
      btnAch = btn('Misi dan Prestasi', () => achievements(me.worlds.includes(me.side) ? me.side : me.worlds[0]));
      btnAch.id = 'mq-prestasi';
      bar.prepend(btnAch);
      setInterval(loop, 400);
    }
    if (!installed) return;
    btnAch.hidden = !allowed();
    if (!allowed()) { here = null; missions = []; return; }
    await load(); here = undefined; await badgeCheck();
  }

  addEventListener('sq:pesan', e => {
    const m = e.detail;
    if (!m) return;
    // Peta resmi berganti: tempat misi bisa pindah, bertambah, atau hilang, jadi daftar misi dimuat ulang.
    if (m.t === 'layout' && installed && allowed()) load().then(() => { here = undefined; });
    // Masuk (lagi) ke dunia: peran bisa baru saja diubah Mudir, jadi tombol dan daftar misi mengikuti peran yang berlaku sekarang.
    else if (m.t === 'halo' && m.saya && bar && (!me || m.saya.role !== me.role || m.saya.side !== me.side)) apply(m.saya);
  });

  async function start() {
    bar = document.getElementById('mb-bar');
    if (!bar) return setTimeout(start, 300);
    let saya;
    try { saya = await api('GET', '/saya'); } catch { return; }
    await apply(saya);
  }
  start();
})();
