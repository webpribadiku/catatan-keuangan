const CACHE = 'keuangan-v8';
const ASET = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASET)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});

/* Notifikasi aplikasi */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { isi: e.data && e.data.text() }; }
  const judul = d.judul || 'DompetKu';
  e.waitUntil(self.registration.showNotification(judul, {
    body: d.isi || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'dompetku',
    renotify: true, vibrate: [180, 80, 180], data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tujuan = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope)) { return c.focus().then(w => (tujuan.includes('tambah') && w && w.navigate) ? w.navigate(tujuan) : w); } }
    return self.clients.openWindow(tujuan);
  }));
});
