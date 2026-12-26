/* Service worker Verdict : précache + stale-while-revalidate. */
const VERSION = 'v2.0.1';
const CACHE = 'verdict-' + VERSION;
const ASSETS = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/app.js', 'saisons/index.js', 'saisons/s1/affaire1.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'balade/', 'balade/index.html', 'balade/style.css', 'balade/js/affaire.js', 'balade/js/app.js', 'balade/js/carnet.js', 'balade/js/carte.js', 'balade/js/carte_data.js', 'balade/js/dialogue.js', 'balade/js/donnees.js', 'balade/js/etat.js', 'balade/js/figures.js', 'balade/js/lieu.js', 'balade/js/son.js', 'balade/js/verdict.js', 'balade/img/carte.png', 'balade/img/dessus.png', 'balade/img/gens.png', 'balade/img/l_archives.webp', 'balade/img/l_bassin.webp', 'balade/img/l_chanteuses.webp', 'balade/img/l_greniers.webp', 'balade/img/l_marche.webp', 'balade/img/l_porte.webp', 'balade/img/l_purification.webp', 'balade/img/l_reserve.webp', 'balade/img/l_scribes.webp'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('verdict-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
