/* sw.js — menyimpan aplikasi di perangkat agar terbuka seketika, juga tanpa internet.
 * Naikkan VERSI setiap kali berkas lain di folder ini berubah. */
const VERSI = 'bi-1.0.2';
const INTI = ['./', './index.html', './manifest.json', './css/gaya.css', './js/config.js', './js/inti.js', './js/ikon.js', './js/app.js', './js/hal-utama.js', './js/hal-belajar.js', './js/hal-ibadah.js', './js/hal-lain.js',
  './font/jakarta.woff2', './font/jakarta-ext.woff2', './font/arab.woff2',
  './data/surah.json', './data/doa.json', './data/dzikir.json', './data/iqra.json', './data/kuis.json', './data/panduan.json', './data/kisah.json', './data/kota.json', './data/info.json',
  './img/siang-ungu.webp', './img/siang-mint.webp', './img/malam-hero.webp', './img/malam-emas.webp', './img/malam-mint.webp', './img/jendela-siang.svg', './img/jendela-malam.svg', './img/perangkat-siang.svg', './img/perangkat-malam.svg',
  './ikon/ikon.svg', './ikon/ikon-192.png'];
const HURUF = ['0627', '0628', '062a', '062b', '062c', '062d', '062e', '062f', '0630', '0631', '0632', '0633', '0634', '0635', '0636', '0637', '0638', '0639', '063a', '0641', '0642', '0643', '0644', '0645', '0646', '0648', '0647', '0621', '064a'].map(h => './audio/huruf/' + h + '.mp3');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI.map(u => new Request(u, { cache: 'reload' }))).then(() => { c.addAll(HURUF).catch(() => { }); })).then(() => { if (!self.registration.active) return self.skipWaiting(); }));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bi-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'lanjut') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;            // server GAS, myQuran, EQuran, dan audio tidak disentuh
  if (r.mode === 'navigate') { e.respondWith(caches.match('./index.html').then(h => h || fetch(r))); return; }
  if (/\/js\/config\.js$|\/ikon\/[^/]+$|\/manifest\.json$/.test(u.pathname)) {   // pakai yang tersimpan, perbarui di latar: ikon dan alamat server bisa diganti tanpa menaikkan VERSI
    e.respondWith(caches.open(VERSI).then(c => c.match(r, { ignoreSearch: true }).then(h => { const b = fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok) c.put(r, x.clone()); return x; }); if (h) { e.waitUntil(b.catch(() => { })); return h; } return b; }))); return;
  }

  if (r.headers.has('range')) {                                              // Safari meminta audio per potongan
    e.respondWith(caches.match(r.url).then(async h => { if (!h) return fetch(r); const b = await h.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range')), a = +m[1], z = m[2] ? +m[2] : b.byteLength - 1; return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': z - a + 1, 'Content-Type': h.headers.get('Content-Type') || 'audio/mpeg' } }); })); return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(h => h || fetch(r).then(x => { if (x.ok) { const s = x.clone(); caches.open(VERSI).then(c => c.put(r, s)); } return x; })));
});
