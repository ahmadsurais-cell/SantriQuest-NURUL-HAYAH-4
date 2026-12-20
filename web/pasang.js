/* Memasang SantriQuest seperti aplikasi dari peramban HP, dan menyalakan service worker. */
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('/sw.js').catch(() => {});
let ajakan = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); ajakan = e;
  const b = document.getElementById('pasang');
  if (b) { b.hidden = false; b.onclick = async () => { b.hidden = true; ajakan.prompt(); await ajakan.userChoice.catch(() => {}); ajakan = null; }; }
});
addEventListener('appinstalled', () => { const b = document.getElementById('pasang'); if (b) b.hidden = true; });
