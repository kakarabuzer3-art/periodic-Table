/* Periodic Table offline cache (v7.45.0).
 * Strategy, chosen so a new deploy can never strand the user on a stale app:
 * - Page navigations: network-first (fresh index.html wins), cache fallback
 *   only when offline.
 * - Hashed build assets (/assets/*): cache-first — the filename changes with
 *   every build, so a cached copy is always the exact file asked for. This
 *   also keeps the idle-preloaded section chunks available offline.
 * - Other same-origin GETs (icons, manifest): stale-while-revalidate.
 * Cross-origin requests (photos, FX rates) are never cached here.
 */
const CACHE = 'periodic-table-v4'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await Promise.allSettled(SHELL.map((u) => cache.add(u))) // one missing icon must not kill offline
      // The main JS/CSS loaded before this worker took control, so precache
      // the hashed assets the shell HTML points at — otherwise an offline
      // reload gets the page but not the app.
      try {
        const html = await (await fetch('/')).text()
        const found = new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]))
        // Walk only STATIC imports (index -> App -> data/vendors) so first
        // paint works offline without precaching every lazy section chunk
        // (megabytes on first visit). Lazy chunks are runtime-cached when
        // actually opened or idle-preloaded. Dynamic import("./x.js") is
        // deliberately not matched: static imports use from"./x.js".
        const queue = [...found]
        while (queue.length) {
          const asset = queue.shift()
          if (!asset.endsWith('.js') || found.size > 40) continue
          try {
            const code = await (await fetch(asset)).text()
            for (const m of code.matchAll(/(?:from|import)\s*["']\.\/([A-Za-z0-9_-]+-[A-Za-z0-9_-]{6,}\.js)["']/g)) {
              const dep = '/assets/' + m[1]
              if (!found.has(dep)) { found.add(dep); queue.push(dep) }
            }
          } catch { /* one missing chunk must not fail install */ }
        }
        await Promise.allSettled([...found].map((a) => cache.add(a)))
        // Prune hashed assets from older deploys: the cache name rarely
        // changes, so without this every deploy's chunks pile up forever.
        const keep = new Set([...SHELL, ...found])
        for (const req of await cache.keys()) {
          const path = new URL(req.url).pathname
          if (path.startsWith('/assets/') && !keep.has(path)) await cache.delete(req)
        }
      } catch {
        // Shell-only cache still helps; runtime caching fills the rest.
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Only a good page may become the offline copy, and only under
          // its own path — an element page or a 404 must never overwrite
          // the home shell.
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(url.pathname, copy).catch(() => {}))
          }
          return response
        })
        .catch(async () => (await caches.match(url.pathname)) ?? caches.match('/', { ignoreSearch: true })),
    )
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(CACHE).then((cache) => cache.put(request, copy).catch(() => {}))
            }
            return response
          }),
      ),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy).catch(() => {}))
          }
          return response
        })
        .catch(() => cached)
      return cached ?? network
    }),
  )
})
