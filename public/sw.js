/* ==========================================================================
   Super Saint Study Bible — Service Worker
   Cache-first for static assets, network-first for pages,
   offline Bible reading support.
   ========================================================================== */

const CACHE_VERSION = 'v1';
const STATIC_CACHE = `sssb-static-${CACHE_VERSION}`;
const BIBLE_CACHE = `sssb-bible-${CACHE_VERSION}`;
const PAGE_CACHE = `sssb-pages-${CACHE_VERSION}`;

// Static assets to pre-cache on install
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
];

// Bible data patterns — cache all Bible/study data requests
const BIBLE_PATTERNS = [
  /\/lib\/bible\//,
  /\/api\/bible\//,
  /\/api\/word-study\//,
];

// ==========================================================================
// INSTALL — pre-cache static shell
// ==========================================================================
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// ==========================================================================
// ACTIVATE — clean old caches
// ==========================================================================
self.addEventListener('activate', (event) => {
  const currentCaches = [STATIC_CACHE, BIBLE_CACHE, PAGE_CACHE];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => !currentCaches.includes(name))
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// ==========================================================================
// FETCH — routing strategy
// ==========================================================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin GET requests
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // Skip Supabase API calls — let them go network-only
  if (url.pathname.startsWith('/api/auth/') ||
      url.pathname.includes('supabase')) {
    return;
  }

  // Bible data: cache-first (enables offline reading)
  if (BIBLE_PATTERNS.some((pattern) => pattern.test(url.pathname))) {
    event.respondWith(bibleDataStrategy(request));
    return;
  }

  // Static assets (JS, CSS, fonts, images, icons): cache-first
  if (
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'font' ||
    request.destination === 'image' ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/_next/static/')
  ) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Pages / HTML: network-first, fall back to cache
  if (
    request.destination === 'document' ||
    request.headers.get('accept')?.includes('text/html')
  ) {
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }

  // Everything else: network-first
  event.respondWith(networkFirst(request, PAGE_CACHE));
});

// ==========================================================================
// Strategies
// ==========================================================================

/** Cache-first: return cached response, update cache from network in background */
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) {
    // Background refresh
    fetch(request).then((response) => {
      if (response.ok) {
        caches.open(cacheName).then((cache) => cache.put(request, response));
      }
    }).catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    // If it's a page navigation, show offline fallback
    if (request.destination === 'document') {
      const offlinePage = await caches.match('/');
      if (offlinePage) return offlinePage;
    }
    throw error;
  }
}

/** Network-first: try network, fall back to cache, then to index */
async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    // For navigation requests, fall back to cached index
    if (request.destination === 'document') {
      const index = await caches.match('/');
      if (index) return index;
    }
    throw error;
  }
}

/** Bible data: cache-first with network update, long-lived cache */
async function bibleDataStrategy(request) {
  const cached = await caches.match(request);
  if (cached) {
    // Stale-while-revalidate: return cached, update in background
    fetch(request).then((response) => {
      if (response.ok) {
        caches.open(BIBLE_CACHE).then((cache) => cache.put(request, response));
      }
    }).catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(BIBLE_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    throw error;
  }
}
