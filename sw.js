/* ODU Pharmacy - SW v11.1 - Cache First for Offline */
const CACHE = 'odu-v11-1';
const CORE = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(()=> self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(()=> self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Firebase - Network Only، ما تتكاش
  if (e.request.url.includes('firestore') || e.request.url.includes('googleapis') || e.request.url.includes('firebase')) {
    return e.respondWith(fetch(e.request).catch(()=> caches.match('./index.html')));
  }
  // باقي الملفات - Cache First
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(()=> caches.match('./index.html'));
    })
  );
});
