/* Main bareng di peta 3D SantriQuest - NURUL HAYAH 4.
   Dimuat oleh server game di akhir halaman /peta; memakai isi peta lewat window.SQ (THREE, scene, player, camera, makeChar, setChar, labelBox).
   Tanpa server (file peta dibuka langsung), skrip ini tidak dimuat dan peta tetap bisa dipakai sendirian. */
(() => {
  const S = window.SQ;
  if (!S) return;
  const { THREE, scene, camera, player, labelBox, toast, isTouch, makeChar, setChar } = S;
  const ROLE_COL = { mudir: '#8a5a00', asatidz: '#0E7A4F', ospen: '#2a5d8a', pegawai: '#5b5b5b', santri: '#3d7a3d', tamu: '#777' };
  const css = document.createElement('style');
  css.textContent = `
  #mb{position:fixed;left:max(10px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 48px);width:min(300px,64vw);z-index:5;font-size:12.5px}
  #mb .bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  #mb .pill{background:rgba(255,255,255,.92);border-radius:999px;padding:5px 10px;box-shadow:0 2px 8px rgba(0,0,0,.18);font-weight:600;color:#123326}
  #mb .pill a{color:#0E7A4F}
  #mb a.pill{text-decoration:none;color:#0E7A4F}
  #mb .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#aaa;margin-right:6px;vertical-align:middle}
  #mb .dot.on{background:#1fa463}
  #mb button{padding:6px 10px;font-size:12px;border-radius:10px}
  #mb .badge{background:#d63a3a;color:#fff;border-radius:999px;padding:0 6px;margin-left:4px;font-size:11px}
  #mb-chat{margin-top:6px;background:rgba(255,255,255,.94);border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.2);overflow:hidden}
  #mb-log{max-height:min(200px,32vh);overflow-y:auto;padding:8px 10px;user-select:text;-webkit-user-select:text}
  #mb-log p{margin:0 0 5px;line-height:1.35;word-wrap:break-word}
  #mb-log b{margin-right:4px}
  #mb-log .sys{color:#7a5a00;font-style:italic}
  #mb-log .mod{margin-left:6px;font-size:10.5px;color:#a33;cursor:pointer;text-decoration:underline;background:none;border:0;padding:0;box-shadow:none}
  #mb-form{display:flex;border-top:1px solid #e3e8e4}
  #mb-form input{flex:1;min-width:0;border:0;padding:9px 10px;font:inherit;font-size:16px;background:transparent;outline:none}
  #mb-form button{border-radius:0;box-shadow:none;background:#0E7A4F;color:#fff}
  .lbl.mb-tag{font-size:11px;padding:2px 7px;border-width:1px}
  .lbl.mb-tag.mb-bot{background:rgba(70,70,70,.55)!important;border-color:transparent;font-weight:600;font-size:10.5px}
  .mb-say{position:absolute;left:0;top:0;max-width:200px;white-space:normal;background:#fff;color:#1b1b1b;font-size:12px;padding:5px 9px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.25);transform:translate(-50%,-100%)}
  body.mb-on #b-char{display:none!important}
  body:not(.menu-buka) #mb-lobi,body:not(.menu-buka) #mb-world,body:not(.menu-buka) #mq-prestasi,body:not(.menu-buka) #bg-usulan{display:none}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.id = 'mb';
  box.innerHTML = `<div class="bar"><span class="pill"><span class="dot"></span><span id="mb-stat">Menyambung…</span></span>
    <a id="mb-lobi" class="pill" href="/lobi" title="Profil, privasi, dan kelola misi">Lobi</a>
    <button id="mb-world" hidden></button><button id="mb-open" hidden>Obrolan<span class="badge" hidden>0</span></button></div>
    <div id="mb-chat" hidden><div id="mb-log" aria-live="polite"></div>
    <form id="mb-form"><input maxlength="200" placeholder="Tulis pesan, Enter untuk kirim" aria-label="Pesan obrolan" enterkeyhint="send"><button>Kirim</button></form></div>`;
  document.body.appendChild(box);
  const stat = box.querySelector('#mb-stat'), dot = box.querySelector('.dot'), btnWorld = box.querySelector('#mb-world'),
    btnOpen = box.querySelector('#mb-open'), badge = box.querySelector('.badge'), chat = box.querySelector('#mb-chat'),
    log = box.querySelector('#mb-log'), form = box.querySelector('#mb-form'), input = form.querySelector('input');
  // Ketukan di kotak ini tidak boleh menggerakkan pemain di peta.
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) box.addEventListener(ev, e => e.stopPropagation(), { passive: true });

  let me = null, world = null, ws = null, wait = 1000, unread = 0, stopped = false;
  let retryT = 0, round = 0, RANK = {};
  const others = new Map();
  if (S.kait) Object.assign(S.kait, { orang: others, kirim(m) { posisi(); send(m); } });   // letak terbaru dikirim lebih dulu, supaya server menilai aksi dari tempat pemain sekarang
  const WORLD = { L: 'Dunia Putra', P: 'Dunia Putri' };

  function line(cls, parts) {
    const p = document.createElement('p'); if (cls) p.className = cls;
    for (const x of parts) p.append(x);
    log.appendChild(p);
    while (log.children.length > 80) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
    if (chat.hidden && cls !== 'sys') { unread++; badge.textContent = unread; badge.hidden = false; }
    return p;
  }
  // Moderator hanya menindak peran di bawahnya; tingkat peran dikirim server saat masuk.
  const canModerate = role => !!me && me.can.includes('moderasi') && (RANK[role] ?? 0) < (RANK[me.role] ?? 0);
  function modButtons(p, m) {
    const del = document.createElement('button'); del.type = 'button'; del.className = 'mod'; del.textContent = 'hapus';
    del.onclick = () => send({ t: 'hapus', id: m.id, at: m.at });
    const mute = document.createElement('button'); mute.type = 'button'; mute.className = 'mod'; mute.textContent = 'bisukan 10 menit';
    mute.onclick = () => send({ t: 'bisukan', id: m.id, menit: 10 });
    p.append(del, mute);
  }
  /** Satu baris obrolan. `lama` berarti pesan dari riwayat saat baru masuk: tidak dimunculkan lagi sebagai gelembung. */
  function chatLine(m, lama) {
    const who = document.createElement('b'); who.textContent = m.name + ':'; who.style.color = ROLE_COL[m.role] || '#333';
    who.title = m.roleLabel;
    const p = line('', [who, document.createTextNode(m.teks)]);
    p.dataset.id = m.id; p.dataset.at = m.at;
    if (me && m.id !== me.id) {
      if (canModerate(m.role)) modButtons(p, m);
      else {
        const rep = document.createElement('button'); rep.type = 'button'; rep.className = 'mod'; rep.textContent = 'lapor';
        rep.onclick = () => { send({ t: 'lapor', id: m.id, at: m.at }); rep.remove(); };
        p.append(rep);
      }
    }
    const o = lama ? null : others.get(m.id);
    if (o) say(o, m.teks);
  }
  const sys = t => line('sys', [t]);

  // Bentuk tokoh dipakai bersama banyak pemain, jadi yang dibuang hanya rangkanya; benda lama dibuang seluruhnya.
  const buang = obj => { if (obj.userData.buang) obj.userData.buang(); else obj.traverse(x => x.geometry && x.geometry.dispose()); };
  // Avatar sesuai peran dari avatar.js; tanpa itu memakai tokoh asli peta.
  const build = (role, female, avatar) => typeof window.makeAvatar === 'function' ? window.makeAvatar(role, female, avatar) : makeChar(female);
  function makeOther(p) {
    const obj = build(p.role, p.side === 'P', p.avatar);
    obj.traverse(x => { if (x.geometry && x.geometry.type === 'RingGeometry') x.visible = false; });
    obj.position.set(p.x, 0, p.z); obj.rotation.y = p.d || 0;
    scene.add(obj);
    const tag = document.createElement('div');
    // Karakter pemain yang sedang tidak bermain: label redup dengan lingkaran kecil di depan nama.
    tag.className = p.bot ? 'lbl mb-tag mb-bot' : 'lbl mb-tag'; tag.textContent = p.bot ? '◦ ' + p.name : p.name;
    tag.style.background = ROLE_COL[p.role] || '#555'; tag.title = p.bot ? `${p.roleLabel} · sedang tidak bermain` : p.roleLabel;
    labelBox.appendChild(tag);
    const o = { p, obj, tag, bubble: null, bubbleT: 0, x: p.x, z: p.z, d: p.d || 0, tx: p.x, tz: p.z, td: p.d || 0, m: 0, l: p.l || 0, walk: 0 };
    others.set(p.id, o);
    return o;
  }
  function dropOther(id) {
    const o = others.get(id); if (!o) return;
    scene.remove(o.obj); buang(o.obj);
    o.tag.remove(); if (o.bubble) o.bubble.remove();
    others.delete(id);
  }
  function say(o, teks) {
    if (!o.bubble) { o.bubble = document.createElement('div'); o.bubble.className = 'mb-say'; labelBox.appendChild(o.bubble); }
    o.bubble.textContent = teks; o.bubbleT = 6;
    if (o.obj.userData.sapa) o.obj.userData.sapa();
  }
  function clearOthers() { [...others.keys()].forEach(dropOther); }
  function updateStat() {
    if (!ws || ws.readyState !== 1) return;
    // Yang dihitung hanya pemain yang sungguh sedang bermain, bukan karakter yang berjalan sendiri.
    let n = 1; for (const o of others.values()) if (!o.p.bot) n++;
    stat.textContent = `${WORLD[world]} · ${n} orang`;
  }

  function send(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }

  /** Mencoba lagi nanti, dengan jeda yang makin panjang (paling lama 15 detik). Hanya satu percobaan yang menunggu. */
  function retry(soon) {
    clearTimeout(retryT);
    retryT = setTimeout(start, soon || wait);
    if (!soon) wait = Math.min(wait * 2, 15000);
  }
  /** Melepas sambungan yang ada tanpa memicu sambung ulang, dan membatalkan percobaan yang sedang menunggu. */
  function hangUp() {
    clearTimeout(retryT); round++;
    const old = ws; ws = null;
    if (old) { old.onopen = old.onmessage = old.onclose = old.onerror = null; try { old.close(); } catch (e) {} }
    clearOthers(); dot.classList.remove('on');
  }

  function connect() {
    if (stopped) return;
    const url = new URL('/ws', location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    url.search = new URLSearchParams({ dunia: world, x: player.x.toFixed(2), z: player.z.toFixed(2) });
    // Hanya sambungan terbaru yang didengar: kejadian dari sambungan lama (misalnya yang baru saja diganti) diabaikan.
    const sock = new WebSocket(url);
    ws = sock;
    sock.onopen = () => { if (sock === ws) { wait = 1000; dot.classList.add('on'); } };
    sock.onmessage = e => {
      if (sock !== ws) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      // Skrip lain di peta (misalnya bangun.js) ikut mendengar pesan server.
      dispatchEvent(new CustomEvent('sq:pesan', { detail: m }));
      if (m.t === 'layout' || m.t === 'usulan') return;
      if (m.t === 'halo') {
        me = m.saya; S.aturPeran?.(me.role, me.side || '', world || ''); RANK = m.tingkat || {}; clearOthers(); log.textContent = '';
        if (!S.charObj || S.charObj.userData.role !== me.role) {
          if (S.charObj) { scene.remove(S.charObj); buang(S.charObj); }
          const own = build(me.role, me.side === 'P', me.avatar); own.userData.role = me.role; scene.add(own);
          own.visible = !(S.mode === 'follow' && S.pov === 'mata');
          S.charObj = own;
        }
        m.pemain.forEach(makeOther); m.obrolan.forEach(x => chatLine(x, true));
        unread = 0; badge.hidden = true;
        sys(`Kamu masuk ${WORLD[world]} sebagai ${me.roleLabel}.`);
        if (m.pemain.some(p => p.bot)) sys('Nama redup bertanda ◦ adalah karakter pemain yang sedang tidak bermain.');
        btnOpen.hidden = false;
        input.disabled = !me.can.includes('obrolan');
        input.placeholder = input.disabled ? 'Peranmu belum bisa mengobrol' : 'Tulis pesan, Enter untuk kirim';
      } else if (m.t === 'masuk') {
        // Karakter yang berjalan sendiri muncul dan pergi tanpa kabar; hanya pemain sungguhan yang diumumkan.
        if (others.has(m.p.id)) dropOther(m.p.id);
        makeOther(m.p);
        if (!m.p.bot) sys(`${m.p.name} (${m.p.roleLabel}) masuk.`);
      }
      else if (m.t === 'ubah') { dropOther(m.p.id); makeOther(m.p); }   // pemain yang sama masuk lagi, mungkin dengan peran atau avatar baru
      else if (m.t === 'keluar') { const o = others.get(m.id); if (o && !o.p.bot) sys(`${o.p.name} keluar.`); dropOther(m.id); }
      else if (m.t === 'posisi') {
        for (const [id, x, z, d, mv, l] of m.d) { const o = others.get(id); if (o) { o.tx = x; o.tz = z; o.td = d; o.m = mv; o.l = l || 0; } }
      } else if (m.t === 'obrol') chatLine(m);
      else if (m.t === 'hapus') { for (const p of log.querySelectorAll('p')) if (p.dataset.id == m.id && p.dataset.at == m.at) { p.textContent = '(pesan dihapus moderator)'; p.className = 'sys'; } }
      else if (m.t === 'laporan') {
        const b = document.createElement('b'); b.textContent = `Laporan dari ${m.oleh}: `;
        const p = line('sys', [b, document.createTextNode(`${m.name}: "${m.teks}"`)]);
        if (canModerate(m.role)) modButtons(p, m);
        toast(`Ada laporan obrolan dari ${m.oleh}.`);
      }
      else if (m.t === 'info' || m.t === 'tolak') { sys(m.teks || m.alasan); if (m.t === 'tolak') toast(m.alasan); }
      updateStat();
    };
    sock.onclose = e => {
      if (sock !== ws) return;
      ws = null; dot.classList.remove('on'); clearOthers();
      if (e.code === 4000) {
        // Dibuka di perangkat atau tab lain. Tombol obrolan dan pindah dunia disembunyikan; pemain bisa memilih memakai yang ini lagi.
        stopped = true;
        idle('Akunmu dibuka di tempat lain. <a href="#" id="mb-lagi">Pakai di sini</a>');
        const lagi = stat.querySelector('#mb-lagi');
        if (lagi) lagi.onclick = ev => { ev.preventDefault(); stopped = false; wait = 1000; stat.textContent = 'Menyambung…'; start(); };
        return;
      }
      // 4002: peran atau sisi diubah Mudir. Langsung masuk lagi supaya peran, izin, dan dunia yang baru berlaku.
      if (e.code === 4002) { stat.textContent = 'Peranmu diperbarui, menyambung lagi…'; wait = 1000; retry(300); return; }
      stat.textContent = 'Sambungan terputus, mencoba lagi…';
      retry();
    };
  }

  /** Tampilan saat tidak (lagi) bisa main bareng: obrolan dan tombol dunia disembunyikan. */
  function idle(html) {
    stat.innerHTML = html;
    btnOpen.hidden = true; btnWorld.hidden = true; chat.hidden = true;
    document.body.classList.remove('mb-on');
  }

  async function start() {
    if (stopped) return;
    clearTimeout(retryT);
    const mine = ++round;
    let saya;
    try {
      const res = await fetch('/api/saya', { cache: 'no-store' });
      if (mine !== round) return;
      // Sesi berakhir (keluar di tab lain, atau sudah lewat batasnya): kembali ke layar Masuk dengan Carios.
      if (res.status === 401) { idle('<a href="/">Masuk dengan Carios</a>'); sessionStorage.removeItem('sq_main'); location.replace('/'); return; }
      // Jawaban selain itu (misalnya 502 dari proxy saat server dimulai ulang) diperlakukan seperti sambungan putus: coba lagi.
      if (!res.ok) throw new Error('HTTP ' + res.status);
      saya = await res.json();
      if (mine !== round) return;
      if (!saya || !Array.isArray(saya.worlds)) throw new Error('jawaban server tidak dikenal');
    } catch (e) {
      if (mine === round) { stat.textContent = 'Server tidak bisa dihubungi, mencoba lagi…'; retry(); }
      return;
    }
    if (!saya.worlds.length) { idle('Menunggu Mudir menetapkan putra atau putri'); return; }
    if (!world || !saya.worlds.includes(world)) world = saya.worlds.includes(saya.side) ? saya.side : saya.worlds[0];
    document.body.classList.add('mb-on');
    if (player.female !== (saya.side === 'P')) setChar(saya.side === 'P');
    btnWorld.hidden = saya.worlds.length < 2;
    btnWorld.textContent = `Pindah ke ${WORLD[world === 'L' ? 'P' : 'L']}`;
    if (ws) { const old = ws; ws = null; old.onopen = old.onmessage = old.onclose = old.onerror = null; try { old.close(); } catch (e) {} }
    connect();
  }

  btnWorld.onclick = () => {
    if (stopped) return;
    world = world === 'L' ? 'P' : 'L';
    btnWorld.textContent = `Pindah ke ${WORLD[world === 'L' ? 'P' : 'L']}`;
    hangUp(); stat.textContent = 'Pindah dunia…';
    connect();
  };
  btnOpen.onclick = () => { chat.hidden = !chat.hidden; if (!chat.hidden) { unread = 0; badge.hidden = true; log.scrollTop = log.scrollHeight; if (!isTouch) input.focus(); } };
  form.onsubmit = e => {
    e.preventDefault();
    const teks = input.value.trim();
    if (!teks) return;
    send({ t: 'obrol', teks }); input.value = '';
  };
  input.addEventListener('keydown', e => { if (e.key === 'Escape') input.blur(); e.stopPropagation(); });
  addEventListener('keydown', e => {
    if (e.key !== 'Enter' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || btnOpen.hidden || input.disabled) return;
    chat.hidden = false; unread = 0; badge.hidden = true; input.focus(); e.preventDefault();
  });

  // Kirim posisi sendiri sekitar 8 kali sedetik, hanya bila berubah.
  let last = { x: 0, z: 0, d: 0, m: 0, l: 0 }, sendT = 0, prev = performance.now();
  const v = new THREE.Vector3();
  function place(el, x, y, z, w, h) {
    v.set(x, y, z).project(camera);
    const show = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && Math.hypot(x - player.x, z - player.z) < 60;
    el.style.display = show ? 'block' : 'none';
    if (show) el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`;
  }
  /** Mengirim letak sendiri bila berubah sejak kiriman terakhir. */
  function posisi() {
    const m = player.speed > 0.1 ? 1 : 0, l = S.tingkat || 0;
    if (Math.abs(player.x - last.x) > 0.03 || Math.abs(player.z - last.z) > 0.03 || Math.abs(player.dir - last.d) > 0.05 || m !== last.m || l !== last.l) {
      last = { x: player.x, z: player.z, d: player.dir, m, l };
      // Arah dikirim dalam rentang -π sampai π, berapa kali pun tokoh sudah berputar.
      send({ t: 'gerak', x: +player.x.toFixed(2), z: +player.z.toFixed(2), d: +Math.atan2(Math.sin(player.dir), Math.cos(player.dir)).toFixed(3), m, l, ...(m && S.berlari && { r: 1 }) });
    }
  }
  function frameLoop(now) {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (ws && ws.readyState === 1 && (sendT += dt) > 0.12) {
      sendT = 0; posisi();
    }
    const w = innerWidth, h = innerHeight, k = 1 - Math.exp(-dt * 10);
    for (const o of others.values()) {
      if (Math.hypot(o.tx - o.x, o.tz - o.z) > 15) { o.x = o.tx; o.z = o.tz; }
      o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k;
      let da = o.td - o.d; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; o.d += da * k;
      const moving = o.m || Math.hypot(o.tx - o.x, o.tz - o.z) > 0.08;
      if (moving) o.walk += dt * 10;
      const sp = moving ? 1 : 0;
      o.laju = (o.laju || 0) + (sp - (o.laju || 0)) * k;
      const y = S.tinggi ? S.tinggi(o.x, o.z, o.l) : 0;   // teras dan lantai gedung lebih tinggi dari tanah
      // Pemain di lantai bawah tidak melihat orang yang ada di lantai atas gedung yang sama, karena lantai atasnya sedang dibuka.
      const lain = o.l === 1 && !S.tingkat && !!S.didalam && S.mode === 'follow'; if (o.obj.visible === lain) { o.obj.visible = !lain; o.tag.style.visibility = lain ? 'hidden' : ''; }
      o.obj.position.set(o.x, y, o.z); o.obj.rotation.y = o.d;
      o.obj.userData.gerak(o.walk, o.laju, dt, Math.hypot(o.x - camera.position.x, o.z - camera.position.z));
      place(o.tag, o.x, 2.15 + y, o.z, w, h);
      if (o.bubble) {
        o.bubbleT -= dt;
        if (o.bubbleT <= 0) { o.bubble.remove(); o.bubble = null; } else { place(o.bubble, o.x, 2.9 + y, o.z, w, h); o.bubble.style.opacity = Math.min(1, o.bubbleT); }
      }
    }
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
  start();
})();
