'use strict';

const prefix = 'social-quest:' + self.registration.scope + ':';
const cacheName = prefix + 'v5-embedded';
const assets = ['./index.html'];
const assetURLs = new Set(assets.map(path => new URL(path, self.registration.scope).href));
const entryURL = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const navigation = event.request.mode === 'navigate' &&
    (url.pathname === new URL(self.registration.scope).pathname || url.pathname === new URL(entryURL).pathname);
  if (!navigation && !assetURLs.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const resource = await cache.match(navigation ? entryURL : url.href);
    return resource ?? fetch(event.request);
  })());
});
