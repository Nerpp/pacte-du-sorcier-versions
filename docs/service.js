// Garde la page d'accès dans l'appareil pour ouvrir le jeu sans connexion. Le jeu lui-même est rangé, chiffré, par index.html.
// Augmenter COQUE si une icône, une police ou le manifeste change.
const COQUE = 'pacte-page-1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-pleine-512.png', 'icones/icone-apple-180.png', 'polices/alegreya-sans-500-latin.woff2', 'polices/alegreya-sans-800-latin.woff2', 'polices/grenze-gotisch-700-latin.woff2'];
const ACCUEIL = new URL('./', self.location.href).href;

self.addEventListener('install', e => e.waitUntil(caches.open(COQUE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('pacte-page-') && n !== COQUE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(ACCUEIL)) return;
  if (e.request.mode === 'navigate') {
    // La page gardée s'ouvre tout de suite, la nouvelle servira la fois d'après
    const nouvelle = fetch(ACCUEIL, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(COQUE)).put(ACCUEIL, r.clone()); return r; });
    e.waitUntil(nouvelle.catch(() => {}));
    e.respondWith(caches.match(ACCUEIL).then(r => r || nouvelle));
  } else if (FICHIERS.includes(u.href.slice(ACCUEIL.length))) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
