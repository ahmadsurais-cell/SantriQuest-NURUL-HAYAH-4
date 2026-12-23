/* Gerbang "Masuk dengan Carios" di atas peta. Disisipkan oleh aplikasi Android SantriQuest.
   Peta hanya bisa dimainkan setelah masuk dengan akun Carios (sesi 7 hari, lalu masuk lagi). */
(function () {
  var A = window.SantriQuestAndroid;
  var pre = document.getElementById('carios-pre');
  if (!A) { if (pre) pre.remove(); return; }
  var MAX_AGE = 7 * 24 * 3600 * 1000;
  var ROLE = { guru: 'Asatidz', santri: 'Santri', pegawai: 'Pegawai', ospen: 'OSPEN' };
  var SIDE = { L: 'Putra', P: 'Putri' };
  var root = document.documentElement;
  root.classList.add('sq-kunci');
  var st = document.createElement('style');
  st.id = 'carios-css';
  st.textContent =
    'html.sq-kunci body>:not(#carios-gate){visibility:hidden!important}' +
    '#carios-gate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;' +
    'background:linear-gradient(160deg,#0E7A4F,#06422a);color:#fff;font:15px/1.5 system-ui,sans-serif;text-align:center}' +
    'html:not(.sq-kunci) #carios-gate{display:none}' +
    '#carios-gate .kartu{max-width:360px;width:100%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:26px 22px}' +
    '#carios-gate h1{margin:0 0 6px;font-size:22px;line-height:1.25}' +
    '#carios-gate p{margin:0 0 18px;color:#d9efe4}' +
    '#carios-gate .masuk{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:6px 20px;border:0;border-radius:24px;' +
    'background:#8a1c50;color:#fff;font:700 15px system-ui,sans-serif;box-shadow:0 3px 8px rgba(0,0,0,.25)}' +
    '#carios-gate .masuk[disabled]{opacity:.7}' +
    '#carios-gate .masuk img{width:24px;height:24px}' +
    '#carios-gate .pesan{min-height:1.5em;margin:14px 0 0;font-size:13px;color:#ffe3a3}' +
    '#carios{position:fixed;left:max(10px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 64px);z-index:12;' +
    'display:flex;align-items:center;gap:8px;min-height:40px;max-width:70vw;padding:4px 14px 4px 6px;border-radius:22px;border:0;' +
    'background:rgba(255,255,255,.95);color:#10231B;font:600 13px system-ui,sans-serif;box-shadow:0 3px 8px rgba(0,0,0,.25);text-align:left}' +
    '#carios img,#carios .awal{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:none}' +
    '#carios .awal{display:flex;align-items:center;justify-content:center;background:#0E7A4F;color:#fff;font-weight:800}' +
    '#carios small{display:block;font-weight:500;font-size:11px;color:#4A5B52}' +
    '#carios b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '@media (max-height:430px){#carios{top:calc(max(10px,env(safe-area-inset-top)) + 52px);min-height:34px;font-size:12px}}';
  document.head.appendChild(st);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function valid(p) { var now = Date.now(); return !!(p && p.sub && typeof p.t === 'number' && now - p.t < MAX_AGE && p.t - now < 60000); }

  var gate = el('div');
  gate.id = 'carios-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  var card = el('div', 'kartu');
  card.appendChild(el('h1', '', 'SantriQuest - NURUL HAYAH 4'));
  card.appendChild(el('p', '', 'Masuk dengan akun Carios untuk mulai bermain.'));
  var go = el('button', 'masuk'); go.type = 'button';
  card.appendChild(go);
  var msg = el('p', 'pesan'); msg.setAttribute('aria-live', 'polite');
  card.appendChild(msg);
  gate.appendChild(card);
  document.body.appendChild(gate);
  function goLabel(text) {
    go.textContent = '';
    var ic = el('img'); ic.src = 'https://cariosin.com/icon.svg'; ic.alt = ''; ic.onerror = function () { ic.remove(); };
    go.appendChild(ic);
    go.appendChild(el('span', '', text));
  }

  var b = el('button');
  b.id = 'carios';
  b.type = 'button';
  document.body.appendChild(b);
  var me = null;
  function say(t) { if (root.classList.contains('sq-kunci')) msg.textContent = t; else if (window.SQ && SQ.toast) SQ.toast(t); }
  /* Selama terkunci, fokus ditaruh di tombol Masuk supaya bisa ditekan dari keyboard atau remote. */
  function focusGate() { setTimeout(function () { try { if (root.classList.contains('sq-kunci') && !go.disabled) go.focus(); } catch (e) {} }, 0); }

  function render(p) {
    me = valid(p) ? p : null;
    window.SantriQuestCarios = me;
    root.classList.toggle('sq-kunci', !me);
    b.textContent = '';
    b.style.display = me ? '' : 'none';
    if (!me) { go.disabled = false; goLabel('Masuk dengan Carios'); focusGate(); return; }
    var name = me.name || me.preferred_username || 'Pengguna Carios';
    if (me.picture) {
      var img = el('img'); img.src = me.picture; img.alt = '';
      img.onerror = function () { img.replaceWith(el('span', 'awal', name.charAt(0).toUpperCase())); };
      b.appendChild(img);
    } else b.appendChild(el('span', 'awal', name.charAt(0).toUpperCase()));
    var t = el('span');
    t.appendChild(el('b', '', name));
    var info = [ROLE[me.carios_role], SIDE[me.carios_side]].filter(Boolean).join(' · ');
    t.appendChild(el('small', '', info || (me.preferred_username ? '@' + me.preferred_username : 'Akun Carios')));
    b.appendChild(t);
  }

  go.onclick = function () {
    go.disabled = true; goLabel('Membuka Carios…'); msg.textContent = '';
    A.login();
    setTimeout(function () { if (!me && go.disabled) render(null); }, 8000);
  };
  b.onclick = function () {
    if (confirm('Keluar dari akun Carios di SantriQuest?')) { A.logout(); say('Sudah keluar dari akun Carios.'); }
  };
  /* Selama terkunci, tombol keyboard tidak sampai ke peta, tetapi Tab tetap bisa memindahkan fokus ke tombol Masuk. */
  window.addEventListener('keydown', function (e) { if (root.classList.contains('sq-kunci') && !gate.contains(e.target)) e.stopImmediatePropagation(); }, true);

  window.onCariosProfile = function (p) { render(p); if (me) say('Masuk sebagai ' + (me.name || me.preferred_username || 'pengguna Carios')); };
  window.onCariosBusy = function (busy) { if (busy) { go.disabled = true; goLabel('Masuk…'); } else render(me); };
  window.onCariosError = function (t) { say(t); };

  var saved = null;
  try { saved = JSON.parse(A.profile() || 'null'); } catch (e) { saved = null; }
  if (saved && !valid(saved)) { A.logout(); saved = null; msg.textContent = 'Sesi masuk sudah berakhir. Silakan masuk lagi dengan akun Carios.'; }
  render(saved);
  if (pre) pre.remove();
})();
