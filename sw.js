// Service Worker (Entscheidung 65): Das Spiel läuft nach dem ersten Öffnen auch ohne Netz.
// Erst das Netz, dann der Zwischenspeicher: Mit Netz kommt immer die neueste Fassung (so hängt beim Ausprobieren
// keine alte Fassung fest, der Grund für Entscheidung 48), ohne Netz die zuletzt geladene.
// DATEIEN muss jede Datei enthalten, die das Spiel braucht. test/spiel.test.mjs prüft das.
const SPEICHER = 'primary-math-11';
const DATEIEN = [
  './',
  'index.html',
  'manifest.webmanifest',
  'app/ablauf.mjs',
  'app/bilder/symbol-180.png',
  'app/bilder/symbol-192.png',
  'app/bilder/symbol-512.png',
  'app/eltern.mjs',
  'app/karte.mjs',
  'app/speicher.mjs',
  'app/spiel.mjs',
  'app/stil.css',
  'src/bericht.mjs',
  'src/datenmodell.mjs',
  'src/hamburg.mjs',
  'src/karte.mjs',
  'src/module.mjs',
  'src/knoten/beziehungen.mjs',
  'src/knoten/platzhalter.mjs',
  'src/knoten/plusminus.mjs',
  'src/knoten/verdoppeln.mjs',
  'src/knoten/zahlen.mjs',
  'src/knoten/zerlegen.mjs',
  'src/sprache/de.mjs',
  'src/sprache/index.mjs',
  'src/stationen.mjs',
  'src/ursachen.mjs',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((alle) => Promise.all(alle.filter((k) => k !== SPEICHER).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== location.origin) return;
  e.respondWith(fetch(anfrage)
    .then((antwort) => {
      if (antwort.ok) { const kopie = antwort.clone(); caches.open(SPEICHER).then((c) => c.put(anfrage, kopie)); }
      return antwort;
    })
    .catch(() => caches.match(anfrage, { ignoreSearch: true })
      .then((x) => x ?? (anfrage.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
