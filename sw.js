// odù Pharmacy Pro V11 - Service Worker - Active Care
// Project: active-care-pharmacy-71ce2
// Matches: odu-v10.html + Part 4 V11 (version + localStorage + Firebase)

const CACHE_NAME = 'odu-v11-active-care-1';
const CORE = [
  './',
  './odu-v10.html',
  './manifest.json',
  'https://cdn.tailwindcss.com'
];

// Firebase SDK - ما بنخزنو في الكاش عشان دايما يجيب الجديد
// لكن بنسمح ليهو يشتغل Online

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME ? caches.delete(k) : null)))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;

  // 1. Firebase - NEVER CACHE - دايما Network
  // عشان الـ Sync بتاع V11 (version + onSnapshot) ما يتلخبط
  if (
    url.includes('firestore.googleapis.com') ||
    url.includes('identitytoolkit.googleapis.com') ||
    url.includes('securetoken.googleapis.com') ||
    url.includes('firebaseio.com') ||
    url.includes('gstatic.com/firebasejs')
  ) {
    e.respondWith(fetch(e.request).catch(() => caches.match('./odu-v10.html')));
    return;
  }

  // 2. باقي الملفات - Network First, fallback Cache
  // عشان لو عدلت Part 4، التلفون يجيب الجديد ما القديم
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (e.request.method === 'GET' && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((cached) => cached || caches.match('./odu-v10.html')))
  );
});
