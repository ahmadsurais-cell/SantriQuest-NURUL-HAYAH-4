/* Peta resmi dan mode bangun di SantriQuest - NURUL HAYAH 4.
   Dimuat server game setelah misi.js. Semua pemain melihat peta resmi dari server.
   Mudir 'Aam menerbitkan hasil Mode Edit dan memutuskan usulan; Santri, OSPEN, dan Asatidz mengusulkan bangunan baru di Ruang Kosong.
   Memakai isi peta lewat window.SQ: L, applySnapshot, rebuildEverything, fullLayout, snapshot, save, hasSaved, editing, endEdit, histInit, setMode, focusOn, openModal, closeModal, el, toast, TYPES.

   Tiga hal yang dijaga di sini:
   - `official` adalah peta resmi terbaru yang diketahui; `base` adalah versi yang menjadi dasar peta di layar.
     Keduanya bisa berbeda (Mudir lain menerbitkan saat kita masih mengedit), dan perbedaan itu tidak pernah disembunyikan.
   - Perubahan di perangkat ini (draf) tidak pernah dibuang diam-diam: bertahan saat halaman dimuat ulang dan saat peta resmi berganti,
     sampai dikirim, diterbitkan, atau dibuang sendiri lewat tombol "Peta resmi".
   - Pesan "peta berganti" yang datang selagi permintaan kita sendiri berjalan ditahan dulu, supaya terbitan sendiri tidak dikira terbitan orang lain. */
(() => {
  const S = window.SQ;
  if (!S) return;
  const { L, applySnapshot, rebuildEverything, fullLayout, endEdit, histInit, setMode, focusOn, openModal, closeModal, el, toast, TYPES } = S;
  const css = document.createElement('style');
  css.textContent = `
  body.editing #mb{display:none}
  body.sq-preview #b-edit{display:none!important}
  #sq-preview{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9;background:rgba(18,51,38,.94);color:#fff;
    border-radius:14px;padding:8px 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:94vw;font-size:13px}
  #sq-preview[hidden]{display:none}
  #sq-preview button{padding:7px 10px;font-size:12px}
  .sq-item{border:1px solid #e3e8e4;border-radius:12px;padding:10px 12px;margin:0 0 8px}
  .sq-item b{display:block;color:#123326}
  .sq-item small{color:#5d6b62;display:block}
  .sq-item .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  .sq-note{width:100%;min-height:60px;border:1px solid #d7dfd8;border-radius:10px;padding:8px;font:inherit;font-size:16px;margin:6px 0 10px;user-select:text}
  .sq-warn{background:#fff8e1;border:1px solid #f3d98b;border-radius:10px;padding:8px 10px;color:#5d4700;font-size:12.5px;margin:6px 0}
  .sq-st{font-weight:700}.sq-st.menunggu{color:#8a6a00}.sq-st.disetujui{color:#0E7A4F}.sq-st.ditolak{color:#a33}`;
  document.head.appendChild(css);

  const api = async (method, path, body) => {
    const r = await fetch('/api' + path, { method, cache: 'no-store', headers: { 'x-santriquest': '1', ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || 'server'), { code: data.error || 'server', status: r.status });
    return data;
  };
  const T = (tag, text, cls) => { const e = el(tag, text != null ? { text: String(text) } : {}); if (cls) e.className = cls; return e; };
  const btn = (text, onclick, cls) => { const b = el('button', { text, onclick }); b.type = 'button'; if (cls) b.className = cls; return b; };
  const typeName = t => (TYPES && TYPES[t]) || t;
  const when = t => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
  const ERR = {
    versi: 'Peta resmi baru saja berubah. Coba sekali lagi.',
    luar_petak: 'Setiap bangunan baru harus berada seluruhnya di dalam Ruang Kosong.',
    tidak_ada_ruang_kosong: 'Belum ada Ruang Kosong di peta resmi. Mudir perlu menambahkannya dulu.',
    jenis: 'Jenis bangunan itu belum bisa diusulkan.', usulan: 'Usulan belum lengkap atau ukurannya tidak wajar. Periksa bangunan barunya.',
    terlalu_banyak: 'Kamu sudah punya 5 usulan yang menunggu. Tunggu keputusan Mudir dulu.',
    peta: 'Peta tidak bisa diterbitkan karena isinya rusak.', peta_besar: 'Peta terlalu besar untuk diterbitkan.', terlalu_besar: 'Peta terlalu besar untuk diterbitkan.'
  };

  // ---------- keadaan ----------
  const KEYS = ['buildings', 'roads', 'fences', 'trees'], REC = 'sq_bangun_dasar_v1';
  let me = null, official = null, base = null, preview = null, stash = null, pending = null, lastPublish = 0, busy = 0;
  const waiting = [];
  const who = () => (me ? me.id : 0);
  /** Isi peta di layar (aset, jalan, pagar, pohon) sebagai teks, sama dengan yang disimpan peta di perangkat. */
  const snap = () => (typeof S.snapshot === 'function' ? S.snapshot() : JSON.stringify(Object.fromEntries(KEYS.map(k => [k, L[k]]))));
  const keep = () => { if (typeof S.save === 'function') S.save(); };
  /** Peta milik pemain: yang di layar, atau yang disisihkan selama pratinjau usulan. */
  const local = () => (stash !== null ? stash : snap());
  const dirtyLocal = () => !!base && local() !== base.snap;
  /** Mencatat bahwa peta di layar sekarang sama dengan peta resmi versi `rev`. */
  function setBase(rev, text = snap()) {
    base = { rev, snap: text, data: JSON.parse(text) };
    try { localStorage.setItem(REC, JSON.stringify({ who: who(), rev, snap: text })); } catch (e) {}
  }
  function savedBase() {
    try {
      const r = JSON.parse(localStorage.getItem(REC) || 'null');
      if (!r || r.who !== who() || !Number.isInteger(r.rev) || typeof r.snap !== 'string') return null;
      const d = JSON.parse(r.snap);
      return KEYS.every(k => Array.isArray(d[k])) ? { rev: r.rev, snap: r.snap, data: d } : null;
    } catch (e) { return null; }
  }
  const stale = () => !!official && !!base && official.rev !== base.rev;

  function applyOfficial() {
    applySnapshot(official.layout);
    rebuildEverything();
    setBase(official.rev); keep();
    pending = null;
  }
  async function fetchOfficial() { official = await api('GET', '/peta'); }
  /** Memuat peta resmi terbaru. Dipasang ke layar hanya bila tidak ada pekerjaan pemain yang akan tertimpa. */
  async function loadOfficial() {
    await fetchOfficial();
    if (!S.editing && !preview && !dirtyLocal()) applyOfficial(); else pending = stale() ? official.rev : null;
  }
  /** Menjalankan permintaan milik sendiri; pesan "peta berganti" yang datang selama itu diproses sesudahnya. */
  async function own(fn) {
    busy++;
    try { return await fn(); }
    finally { busy--; if (!busy) for (const m of waiting.splice(0)) await onLayout(m); }
  }

  // ---------- perubahan dibanding dasar peta di layar ----------
  function changes() {
    const d = base.data, before = new Map(d.buildings.map(b => [b.id, JSON.stringify(b)]));
    const now = new Map(L.buildings.map(b => [b.id, b]));
    const added = L.buildings.filter(b => !before.has(b.id));
    let other = 0;
    for (const [id, s] of before) if (!now.has(id) || JSON.stringify(now.get(id)) !== s) other++;
    for (const k of ['roads', 'fences', 'trees']) if (JSON.stringify(L[k] || []) !== JSON.stringify(d[k] || [])) other++;
    return { added, other };
  }

  // ---------- Mudir: terbitkan ----------
  function publishDialog(noteText) {
    const box = el('div'), c = changes(), behind = stale();
    box.appendChild(T('p', `Semua pemain akan melihat peta ini. Perubahan: ${c.added.length} aset baru${c.other ? ', dan ada aset, jalan, pagar, atau pohon yang diubah atau dihapus' : ''}.`));
    if (behind) box.appendChild(T('div', `Peta resmi sudah berganti ke versi ${official.rev} sejak kamu mulai mengedit dari versi ${base.rev}. Kalau kamu menerbitkan sekarang, perubahan di versi ${official.rev} tertimpa oleh petamu (versi lama tetap bisa dikembalikan dari Riwayat versi). Untuk memakai peta terbaru, tutup jendela ini lalu tekan "Peta resmi".`, 'sq-warn'));
    const note = el('textarea'); note.className = 'sq-note'; note.maxLength = 200; note.placeholder = 'Catatan perubahan, misalnya "Tambah Ruang Kosong di utara"';
    if (typeof noteText === 'string') note.value = noteText;
    box.appendChild(note);
    const go = btn(behind ? `Timpa versi ${official.rev} dan terbitkan` : 'Terbitkan ke semua pemain', async () => {
      if (behind && !go.dataset.yakin) { go.dataset.yakin = '1'; go.textContent = `Tekan lagi: timpa versi ${official.rev}`; return; }
      go.disabled = true;
      try {
        const rev = await own(async () => {
          const sent = fullLayout();
          // Tanpa peringatan di atas, dasar yang dikirim adalah versi yang benar-benar kita edit, sehingga server menolak bila ada versi yang lebih baru.
          const r = await api('POST', '/peta/terbitkan', { base: behind ? official.rev : base.rev, layout: sent, note: note.value });
          lastPublish = r.rev; setBase(r.rev); keep();
          official = { rev: r.rev, layout: sent };
          try { await fetchOfficial(); } catch (e) {}
          pending = stale() ? official.rev : null;
          return r.rev;
        });
        closeModal();
        toast(`Peta resmi versi ${rev} diterbitkan.`);
      } catch (e) {
        if (e.code === 'versi') {
          // Ada versi baru yang belum kita ketahui. Muat nomornya, lalu tampilkan lagi jendela ini dengan peringatan.
          try { await fetchOfficial(); pending = stale() ? official.rev : null; } catch (x) {}
          toast('Peta resmi baru saja berubah. Baca peringatannya sebelum menerbitkan.');
          publishDialog(note.value);
          return;
        }
        go.disabled = false; toast(ERR[e.code] || 'Belum terbit. Coba lagi.');
      }
    }, 'pri');
    box.appendChild(go);
    box.appendChild(btn('Riwayat versi', history));
    openModal('Terbitkan peta', box);
  }
  async function history() {
    const box = el('div');
    openModal('Riwayat peta resmi', box);
    let h; try { h = (await api('GET', '/peta/riwayat')).history; } catch { box.appendChild(T('p', 'Riwayat tidak bisa dimuat.')); return; }
    for (const v of h) {
      const it = el('div'); it.className = 'sq-item';
      it.appendChild(T('b', `Versi ${v.rev}${v.rev === official.rev ? ' (sekarang)' : ''}`));
      it.appendChild(T('small', `${v.note || ''} · ${v.name || 'awal'} · ${when(v.at)}`));
      if (v.rev !== official.rev) {
        const r = el('div'); r.className = 'row';
        const b = btn('Kembalikan ke versi ini', async () => {
          if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = 'Tekan lagi untuk mengembalikan'; return; }
          b.disabled = true;
          try {
            const x = await own(async () => { const x = await api('POST', '/peta/kembalikan', { rev: v.rev }); lastPublish = x.rev; await loadOfficial(); return x; });
            closeModal();
            toast(pending ? `Dikembalikan. Peta resmi sekarang versi ${x.rev}. Perubahanmu di perangkat ini tetap ada; tekan "Peta resmi" di Mode Edit untuk memuatnya.` : `Dikembalikan. Peta resmi sekarang versi ${x.rev}.`);
          } catch { b.disabled = false; toast('Belum berhasil. Coba lagi.'); }
        });
        r.appendChild(b); it.appendChild(r);
      }
      box.appendChild(it);
    }
  }

  // ---------- pengusul: kirim usulan ----------
  function proposeDialog() {
    const box = el('div'), c = changes();
    if (!c.added.length) {
      box.appendChild(T('p', 'Belum ada bangunan baru. Tekan "+ Aset", pilih jenisnya, lalu letakkan seluruhnya di dalam Ruang Kosong.'));
      return openModal('Kirim usulan', box);
    }
    box.appendChild(T('p', 'Bangunan baru yang akan diusulkan ke Mudir:'));
    for (const b of c.added) box.appendChild(T('div', `• ${b.name || typeName(b.type)} (${typeName(b.type)})`));
    if (c.other) box.appendChild(T('div', 'Perubahan lain (memindah, mengubah, atau menghapus yang sudah ada, jalan, pagar, pohon) tidak ikut diusulkan.', 'sq-warn'));
    if (stale()) box.appendChild(T('div', 'Peta resmi sudah berganti sejak kamu mulai. Usulanmu diperiksa terhadap peta resmi yang terbaru.', 'sq-warn'));
    box.appendChild(T('small', 'Setelah terkirim, bangunan ini hilang dulu dari petamu dan muncul lagi untuk semua orang setelah disetujui Mudir.'));
    const note = el('textarea'); note.className = 'sq-note'; note.maxLength = 200; note.placeholder = 'Untuk apa bangunan ini? (boleh dikosongkan)';
    box.appendChild(note);
    const go = btn('Kirim ke Mudir', async () => {
      go.disabled = true;
      try {
        await own(async () => {
          // Server selalu memeriksa usulan terhadap peta resmi terbaru. Bila nomor versinya baru saja berganti, cukup diulang sekali.
          for (let attempt = 0; ; attempt++) {
            try { await api('POST', '/peta/usul', { base: official.rev, add: c.added, note: note.value }); break; }
            catch (e) { if (e.code !== 'versi' || attempt) throw e; await fetchOfficial(); }
          }
          // Usulan sudah di tangan Mudir: draf di perangkat ini dilepas supaya tidak terkirim dua kali dan peta resmi berikutnya bisa masuk.
          try { await fetchOfficial(); } catch (e) {}
          applyOfficial();
          if (S.editing) histInit();
        });
        closeModal();
        toast('Usulan terkirim. Bangunanmu muncul di peta setelah disetujui Mudir.');
      } catch (e) { go.disabled = false; toast(ERR[e.code] || 'Usulan belum terkirim. Coba lagi.'); }
    }, 'pri');
    box.appendChild(go);
    openModal('Kirim usulan', box);
  }

  // ---------- Mudir: daftar usulan ----------
  let btnList = null;
  async function countPending() {
    try { const n = (await api('GET', '/peta/usulan')).proposals.length; btnList.textContent = `Usulan (${n})`; btnList.className = n ? 'gold' : ''; } catch {}
  }
  async function decide(p, ok, reason) {
    try {
      const r = await own(async () => {
        const r = await api('POST', `/peta/usulan/${p.id}/${ok ? 'setujui' : 'tolak'}`, ok ? {} : { alasan: reason || '' });
        if (r.rev) lastPublish = r.rev;
        endPreview(); await loadOfficial();
        return r;
      });
      closeModal();
      toast(!ok ? 'Usulan ditolak.' : pending ? `Disetujui. Peta resmi sekarang versi ${r.rev}. Perubahanmu di perangkat ini tetap ada; tekan "Peta resmi" di Mode Edit untuk memuatnya.` : `Disetujui. Peta resmi sekarang versi ${r.rev}.`);
      countPending();
    } catch (e) { toast(ERR[e.code] || 'Belum berhasil. Coba lagi.'); }
  }
  async function proposals() {
    const box = el('div');
    openModal('Usulan bangunan', box);
    let list; try { list = (await api('GET', '/peta/usulan')).proposals; } catch { box.appendChild(T('p', 'Usulan tidak bisa dimuat.')); return; }
    if (!list.length) box.appendChild(T('p', 'Tidak ada usulan yang menunggu.'));
    for (const p of list) {
      const it = el('div'); it.className = 'sq-item';
      it.appendChild(T('b', `${p.name} · ${p.additions.length} bangunan`));
      it.appendChild(T('small', `${p.additions.map(b => b.name || typeName(b.type)).join(', ')} · ${when(p.at)}`));
      if (p.note) it.appendChild(T('small', `"${p.note}"`));
      if (p.base !== official.rev) it.appendChild(T('small', 'Dibuat pada peta versi lama; akan diperiksa lagi saat disetujui.'));
      const r = el('div'); r.className = 'row';
      r.appendChild(btn('Lihat di peta', () => startPreview(p), 'pri'));
      r.appendChild(btn('Setujui', () => decide(p, true)));
      const reason = el('input', { type: 'text' }); reason.placeholder = 'Alasan (boleh kosong)'; reason.maxLength = 200; reason.className = 'sq-note'; reason.style.minHeight = '40px'; reason.hidden = true;
      const no = btn('Tolak', () => { if (reason.hidden) { reason.hidden = false; no.textContent = 'Kirim penolakan'; reason.focus(); } else decide(p, false, reason.value); });
      r.appendChild(no); it.appendChild(r); it.appendChild(reason);
      box.appendChild(it);
    }
  }

  // ---------- pratinjau usulan di peta ----------
  const banner = document.createElement('div'); banner.id = 'sq-preview'; banner.hidden = true; document.body.appendChild(banner);
  function startPreview(p) {
    if (preview) endPreview();
    if (S.editing) endEdit();
    // Peta milik Mudir (termasuk perubahan yang belum diterbitkan) disisihkan dulu dan dipasang lagi setelah pratinjau.
    stash = snap();
    preview = p;
    applySnapshot(official.layout);
    L.buildings.push(...JSON.parse(JSON.stringify(p.additions)));
    rebuildEverything();
    closeModal();
    document.body.classList.add('sq-preview');
    setMode('overview'); focusOn(p.additions[0].x, p.additions[0].z);
    banner.innerHTML = '';
    banner.append(T('span', `Usulan ${p.name}: ${p.additions.length} bangunan`), btn('Setujui', () => decide(p, true), 'gold'),
      btn('Tolak', () => { endPreview(); proposals(); }), btn('Selesai melihat', endPreview));
    banner.hidden = false;
  }
  function endPreview() {
    if (!preview) return;
    const mine = stash;
    preview = null; stash = null; banner.hidden = true; document.body.classList.remove('sq-preview');
    applySnapshot(mine);
    rebuildEverything();
    if (stale() && !dirtyLocal()) applyOfficial();
  }

  // ---------- pengusul: usulanku ----------
  async function mine() {
    const box = el('div');
    openModal('Usulanku', box);
    let list; try { list = (await api('GET', '/peta/usulanku')).proposals; } catch { box.appendChild(T('p', 'Usulan tidak bisa dimuat.')); return; }
    if (!list.length) box.appendChild(T('p', 'Belum ada usulan. Buka Peta Atas, tekan Mode Edit, tambahkan bangunan di Ruang Kosong, lalu Kirim usulan.'));
    const ST = { menunggu: 'Menunggu Mudir', disetujui: 'Disetujui', ditolak: 'Belum disetujui' };
    for (const p of list) {
      const it = el('div'); it.className = 'sq-item';
      it.appendChild(T('b', p.additions.map(b => b.name || typeName(b.type)).join(', ')));
      it.appendChild(T('small', when(p.at)));
      it.appendChild(T('div', ST[p.status] + (p.reason ? `: ${p.reason}` : ''), `sq-st ${p.status}`));
      box.appendChild(it);
    }
  }

  // ---------- pesan dari main bareng ----------
  const KEEP = 'Perubahanmu di perangkat ini tetap ada; tekan "Peta resmi" di Mode Edit untuk memuat peta baru.';
  async function onLayout(m) {
    if (!official || !base) return;
    if (m.rev === lastPublish) return;                               // terbitan kita sendiri
    if (official.rev >= m.rev && base.rev >= m.rev) return;          // sudah diketahui dan sudah terpasang
    try { await loadOfficial(); } catch (e) { return; }
    toast(!pending ? `Peta diperbarui oleh ${m.by}.`
      : dirtyLocal() ? `Peta resmi diperbarui oleh ${m.by}. ${KEEP}`
      : `Peta resmi diperbarui oleh ${m.by}. Peta baru dimuat begitu kamu selesai di sini.`);
  }
  addEventListener('sq:pesan', e => {
    const m = e.detail;
    if (!m) return;
    if (m.t === 'layout') { if (busy) waiting.push(m); else onLayout(m); }
    else if (m.t === 'usulan' && btnList) { toast(`Usulan bangunan baru dari ${m.name}.`); countPending(); }
  });
  // Peta resmi yang tertahan dipasang sendiri begitu tidak ada lagi yang akan tertimpa (misalnya keluar dari Mode Edit tanpa mengubah apa pun).
  setInterval(() => {
    if (pending && official && base && !busy && !S.editing && !preview && !dirtyLocal()) { applyOfficial(); toast(`Peta resmi versi ${official.rev} dimuat.`); }
  }, 2000);

  let ready = false, tries = 0;
  async function start() {
    // Tanpa jawaban yang pasti tentang siapa yang masuk, draf di perangkat ini tidak disentuh: coba lagi nanti.
    try { me = await api('GET', '/saya'); } catch (e) { if (e.status !== 401) return again(); me = null; }
    try { await fetchOfficial(); } catch (e) { return again(); }
    if (ready) return;
    ready = true;
    const draft = snap(), rec = savedBase();
    if (S.hasSaved && rec && rec.snap !== draft) {
      // Ada perubahan pemain ini yang belum dikirim atau diterbitkan: tetap dipakai, peta resmi menunggu.
      base = rec;
      pending = stale() ? official.rev : null;
      setTimeout(() => toast(pending ? `Kamu melihat petamu sendiri yang belum dikirim, sementara peta resmi sudah berganti. ${KEEP}` : 'Perubahanmu yang belum dikirim dimuat lagi. Tekan "Peta resmi" di Mode Edit untuk membuangnya.'), 1200);
    } else applyOfficial();

    tools = document.querySelector('#editbar .tools:last-child'); done = document.getElementById('b-done');
    if (!tools || !done) return;
    const reset = btn('Peta resmi', () => {
      if (!reset.dataset.yakin) { reset.dataset.yakin = '1'; reset.textContent = 'Tekan lagi: buang perubahanku'; setTimeout(() => { delete reset.dataset.yakin; reset.textContent = 'Peta resmi'; }, 4000); return; }
      delete reset.dataset.yakin; reset.textContent = 'Peta resmi';
      applyOfficial(); histInit(); toast(`Kembali ke peta resmi versi ${official.rev}.`);
    });
    reset.title = 'Buang perubahan di perangkat ini dan muat peta resmi';
    tools.insertBefore(reset, done);
    // Selesai mengedit bukan berarti terkirim: pemain diingatkan bila masih ada perubahan yang hanya ada di perangkatnya.
    done.addEventListener('click', () => {
      if (!base || !dirtyLocal()) return;
      const c = changes();
      toast(canPublish() ? 'Perubahanmu tersimpan di perangkat ini, tetapi belum diterbitkan. Buka Mode Edit lalu tekan Terbitkan.'
        : canPropose() && c.added.length ? 'Bangunan barumu tersimpan di perangkat ini, tetapi belum dikirim. Buka Mode Edit lalu tekan Kirim usulan.'
        : 'Perubahanmu hanya tersimpan di perangkat ini dan tidak terlihat pemain lain.');
    });
    roleButtons();
  }
  const canPublish = () => !!me && me.can.includes('setujui_bangunan'), canPropose = () => !!me && !canPublish() && me.can.includes('usul_bangunan');
  let tools = null, done = null, roleUi = [];
  /** Tombol yang bergantung pada peran. Dipasang ulang bila peran berubah, supaya tombolnya selalu sesuai izin yang berlaku. */
  function roleButtons() {
    for (const b of roleUi) b.remove();
    roleUi = []; btnList = null;
    if (!tools || !done) return;
    const bar = document.querySelector('#mb .bar');
    const add = (parent, b, before) => { roleUi.push(b); if (before) parent.insertBefore(b, before); else parent.appendChild(b); return b; };
    if (canPublish()) {
      add(tools, btn('Terbitkan', () => publishDialog(), 'gold'), done);
      if (bar) { btnList = add(bar, btn('Usulan', proposals)); countPending(); }
    } else if (canPropose()) {
      add(tools, btn('Kirim usulan', proposeDialog, 'gold'), done);
      if (bar) add(bar, btn('Usulanku', mine));
    }
  }
  // Masuk (lagi) ke dunia dengan peran yang baru saja diubah Mudir: tombol mengikuti peran yang berlaku sekarang.
  addEventListener('sq:pesan', e => {
    const m = e.detail;
    if (!m || m.t !== 'halo' || !m.saya || !ready || !me || m.saya.id !== me.id) return;
    if (m.saya.role === me.role && m.saya.can.join() === me.can.join()) return;
    me = m.saya; roleButtons();
  });
  function again() { if (!ready) setTimeout(start, Math.min(30000, 2000 * 2 ** tries++)); }
  start();
})();
