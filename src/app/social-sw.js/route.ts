import { NextResponse } from 'next/server';

/**
 * Service worker for the Social Media Calendar app ONLY.
 *
 * Registered by PwaSetup with scope /social-media-calendar/ on the
 * apex. The same script URL is still fetched by browsers that
 * installed the old worker on socialcalendar.freeqrcode.tools: on
 * that host it acts as a kill-switch (clears the old caches,
 * unregisters, and sends open tabs to the new apex path) so nobody
 * is left on a stale cached shell after the 301s start. The main
 * site's own service worker (/sw.js) is a different file, untouched.
 *
 * Strategy: network-first for page navigations (fresh content wins,
 * cache is the offline fallback), cache-first for static assets.
 */
const SW_SOURCE = `
const CACHE = 'socialcalendar-v2';
const BASE = '/social-media-calendar';
const SHELL = [BASE, BASE + '/app', '/socialcalendar-logo.svg', '/socialcalendar-icon-192.png', '/socialcalendar-icon-512.png'];
const IS_LEGACY_HOST = self.location.hostname === 'socialcalendar.freeqrcode.tools';

self.addEventListener('install', (event) => {
  if (IS_LEGACY_HOST) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  if (IS_LEGACY_HOST) {
    // Kill-switch: drop every socialcalendar cache, unregister, and
    // move open tabs (except the data bridge) to the new location.
    event.waitUntil(
      caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('socialcalendar-')).map((k) => caches.delete(k))))
        .then(() => self.registration.unregister())
        .then(() => self.clients.matchAll({ type: 'window' }))
        .then((clients) => Promise.all(clients.map((client) => {
          const path = new URL(client.url).pathname;
          if (path === '/migrate-bridge') return undefined;
          const dest = 'https://freeqrcode.tools' + BASE + (path === '/' ? '' : path);
          return client.navigate(dest).catch(() => undefined);
        })))
        .catch(() => undefined)
    );
    return;
  }
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('socialcalendar-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (IS_LEGACY_HOST) return; // kill-switch only; never serve the old shell
  if (!url.pathname.startsWith(BASE) && !url.pathname.startsWith('/_next/static/') && !url.pathname.startsWith('/socialcalendar-')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match(BASE + '/app')))
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/') || /\\.(?:png|svg|jpg|jpeg|webp|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
        return response;
      }))
    );
  }
});
`;

export function GET() {
  return new NextResponse(SW_SOURCE, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
