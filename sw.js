'use strict';

const BASE = new URL('./', self.location.href);
const CACHE = 'my-compass-shell-20-' + BASE.pathname;
const shell = new URL('index.html', BASE).href;
const assets = [
  './compass-plus.css?v=20', './compass-plus.js?v=20',
  './compass-renewal.js?v=20', './compass-questions.js?v=20',
  './manifest.webmanifest?v=3', './apple-touch-icon.png', './icon-192.png', './icon-512.png'
].map(path => new URL(path, BASE).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([shell, ...assets].map(url => new Request(url, {cache:'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key !== CACHE && (key.endsWith('-'+BASE.pathname) && key.startsWith('my-compass-shell-') ||
      BASE.pathname === '/my-compass/' && key === 'my-compass-shell-v10')).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const entry = request.mode === 'navigate' && (url.pathname === BASE.pathname || url.pathname === new URL(shell).pathname)
    ? shell : assets.includes(url.href) ? url.href : null;
  if (entry) event.respondWith(caches.open(CACHE).then(cache => cache.match(entry)).then(response => response || fetch(request)));
});
