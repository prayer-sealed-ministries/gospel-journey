/**
 * Offline reading. The build (vite.config.ts) fills in the two placeholders and
 * writes this file to /sw.js.
 *
 * - Online, pages always come from the internet. Saved copies are only a fallback.
 * - Each deploy saves one complete new set of pages, then deletes the old set.
 * - Nothing is recorded about the visitor, and nothing is sent anywhere.
 */
const PREFIX = 'gospel-journey-';
const CACHE = PREFIX + '__VERSION__';
/** [path, integrity] for every page and the files the pages need. */
const FILES = __FILES__;
const OFFLINE_PAGE = 'offline.html';

const scope = self.registration.scope;

/**
 * All or nothing. The integrity check means a set never mixes two deploys: if any
 * file is missing or from another deploy, this attempt is dropped, the previous
 * set stays in use, and the browser tries again on a later visit.
 */
async function saveEverything() {
  const cache = await caches.open(CACHE);
  try {
    await Promise.all(
      FILES.map(async ([path, integrity]) => {
        const url = new URL(path, scope);
        const response = await fetch(url, { cache: 'no-cache', integrity });
        if (!response.ok) {
          throw new Error(`${path}: ${response.status}`);
        }
        await cache.put(url, response);
      }),
    );
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
}

async function deleteOldSets() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
}

/** Finds the saved copy of a URL, ignoring ?step=2 and accepting "/" and "/talk". */
async function findSaved(url) {
  const cache = await caches.open(CACHE);
  const path = url.origin + url.pathname;
  for (const candidate of path.endsWith('/') ? [`${path}index.html`] : [path, `${path}.html`]) {
    const response = await cache.match(candidate, { ignoreVary: true });
    if (response) {
      return response;
    }
  }
  return undefined;
}

async function offlinePage(url) {
  const offlineUrl = new URL(OFFLINE_PAGE, scope);
  // The page uses relative links, so it can only stand in for a page beside it.
  if (new URL('.', url).href !== new URL('.', offlineUrl).href) {
    return Response.redirect(offlineUrl.href);
  }
  return (await findSaved(offlineUrl)) ?? Response.error();
}

/** "no-cache" makes the browser check with the server instead of trusting its own recent copy. */
async function newestFirst(request, url) {
  try {
    const response = await fetch(new Request(request, { cache: 'no-cache' }));
    return response.status >= 500 ? ((await findSaved(url)) ?? response) : response;
  } catch {
    const saved = await findSaved(url);
    if (saved) {
      return saved;
    }
    return request.mode === 'navigate' ? offlinePage(url) : Response.error();
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(saveEverything().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(deleteOldSets().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }
  if (url.pathname.includes('/assets/') || url.pathname.includes('/fonts/')) {
    // The name of these files changes whenever their content does, so a saved one is never out of date.
    event.respondWith(findSaved(url).then((saved) => saved ?? fetch(request)));
    return;
  }
  event.respondWith(newestFirst(request, url));
});
