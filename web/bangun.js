/* Peta resmi dan mode bangun di SantriQuest - NURUL HAYAH 4.
   Dimuat server game setelah misi.js. Semua pemain melihat peta resmi dari server.
   Mudir 'Aam menerbitkan hasil Mode Edit dan memutuskan usulan; Santri, OSPEN, dan Asatidz mengusulkan bangunan baru di Ruang Kosong.
   Memakai isi peta lewat window.SQ: L, applySnapshot, rebuildEverything, fullLayout, editing, endEdit, histInit, setMode, focusOn, openModal, closeModal, el, toast, TYPES. */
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
    versi: 'Peta resmi sudah berubah sejak kamu mulai. Muat peta resmi dulu, lalu ulangi perubahanmu.',
    luar_petak: 'Setiap bangunan baru harus berada seluruhnya di dalam Ruang Kosong.',
    tidak_ada_ruang_kosong: 'Belum ada Ruang Kosong di peta resmi. Mudir perlu menambahkannya dulu.',
    jenis: 'Jenis bangunan itu belum bisa diusulkan.', usulan: 'Usulan belum lengkap. Periksa bangunan barunya.',
    terlalu_banyak: 'Kamu sudah punya 5 usulan yang menunggu. Tunggu keputusan Mudir dulu.',
    peta: 'Peta tidak bisa diterbitkan karena isinya rusak.', peta_besar: 'Peta terlalu besar untuk diterbitkan.', terlalu_besar: 'Peta terlalu besar untuk diterbitkan.'
  };

  let me = null, official = null, preview = null, pending = null, lastPublish = 0;
  const ids = () => new Set(official.layout.buildings.map(b => b.id));

  function applyOfficial() {
    applySnapshot(official.layout);
    rebuildEverything();
    pending = null;
  }
  async function loadOfficial() {
    official = await api('GET', '/peta');
    if (!S.editing && !preview) applyOfficial(); else pending = official.rev;
  }

  // ---------- perubahan dibanding peta resmi ----------
  function changes() {
    const before = new Map(official.layout.buildings.map(b => [b.id, JSON.stringify(b)]));
    const now = new Map(L.buildings.map(b => [b.id, b]));
    const added = L.buildings.filter(b => !before.has(b.id));
    let other = 0;
    for (const [id, s] of before) if (!now.has(id) || JSON.stringify(now.get(id)) !== s) other++;
    for (const k of ['roads', 'fences', 'trees']) if (JSON.stringify(L[k] || []) !== JSON.stringify(official.layout[k] || [])) other++;
    return { added, other };
  }

  // ---------- Mudir: terbitkan ----------
  function publishDialog() {
    const box = el('div'), c = changes();
    box.appendChild(T('p', `Semua pemain akan melihat peta ini. Perubahan: ${c.added.length} aset baru${c.other ? ', dan ada aset, jalan, pagar, atau pohon yang diubah atau dihapus' : ''}.`));
    const note = el('textarea'); note.className = 'sq-note'; note.maxLength = 200; note.placeholder = 'Catatan perubahan, misalnya "Tambah Ruang Kosong di utara"';
    box.appendChild(note);
    const go = btn('Terbitkan ke semua pemain', async () => {
      go.disabled = true;
      try {
        const r = await api('POST', '/peta/terbitkan', { base: official.rev, layout: fullLayout(), note: note.value });
        lastPublish = r.rev; closeModal();
        official = await api('GET', '/peta');
        toast(`Peta resmi versi ${r.rev} diterbitkan.`);
      } catch (e) { go.disabled = false; toast(ERR[e.code] || 'Belum terbit. Coba lagi.'); }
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
          try { const x = await api('POST', '/peta/kembalikan', { rev: v.rev }); lastPublish = x.rev; await loadOfficial(); closeModal(); toast(`Dikembalikan. Peta resmi sekarang versi ${x.rev}.`); }
          catch { toast('Belum berhasil. Coba lagi.'); }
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
    const note = el('textarea'); note.className = 'sq-note'; note.maxLength = 200; note.placeholder = 'Untuk apa bangunan ini? (boleh dikosongkan)';
    box.appendChild(note);
    const go = btn('Kirim ke Mudir', async () => {
      go.disabled = true;
      try { await api('POST', '/peta/usul', { base: official.rev, add: c.added, note: note.value }); closeModal(); toast('Usulan terkirim. Kamu akan diberi tahu setelah Mudir memutuskan.'); }
      catch (e) { go.disabled = false; toast(ERR[e.code] || 'Usulan belum terkirim. Coba lagi.'); }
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
      const r = await api('POST', `/peta/usulan/${p.id}/${ok ? 'setujui' : 'tolak'}`, ok ? {} : { alasan: reason || '' });
      if (r.rev) lastPublish = r.rev;
      endPreview(); await loadOfficial(); closeModal();
      toast(ok ? `Disetujui. Peta resmi sekarang versi ${r.rev}.` : 'Usulan ditolak.');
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
    if (S.editing) endEdit();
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
    preview = null; banner.hidden = true; document.body.classList.remove('sq-preview');
    applyOfficial();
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
  addEventListener('sq:pesan', async e => {
    const m = e.detail;
    if (m.t === 'layout') {
      if (m.rev === lastPublish) return;
      await loadOfficial();
      toast(pending ? `Peta resmi diperbarui oleh ${m.by}. Tekan "Peta resmi" setelah selesai untuk memuatnya.` : `Peta diperbarui oleh ${m.by}.`);
    } else if (m.t === 'usulan' && btnList) { toast(`Usulan bangunan baru dari ${m.name}.`); countPending(); }
  });

  async function start() {
    try { await loadOfficial(); } catch { return; }
    try { me = await api('GET', '/saya'); } catch { me = null; }
    const tools = document.querySelector('#editbar .tools:last-child'), done = document.getElementById('b-done');
    const reset = btn('Peta resmi', () => {
      if (!reset.dataset.yakin) { reset.dataset.yakin = '1'; reset.textContent = 'Tekan lagi: buang perubahanku'; setTimeout(() => { delete reset.dataset.yakin; reset.textContent = 'Peta resmi'; }, 4000); return; }
      delete reset.dataset.yakin; reset.textContent = 'Peta resmi';
      applyOfficial(); histInit(); toast(`Kembali ke peta resmi versi ${official.rev}.`);
    });
    reset.title = 'Buang perubahan di perangkat ini dan muat peta resmi';
    tools.insertBefore(reset, done);
    if (!me) return;
    const bar = document.querySelector('#mb .bar');
    if (me.can.includes('setujui_bangunan')) {
      tools.insertBefore(btn('Terbitkan', publishDialog, 'gold'), done);
      if (bar) { btnList = btn('Usulan', proposals); bar.appendChild(btnList); countPending(); }
    } else if (me.can.includes('usul_bangunan')) {
      tools.insertBefore(btn('Kirim usulan', proposeDialog, 'gold'), done);
      if (bar) bar.appendChild(btn('Usulanku', mine));
    }
  }
  start();
})();
