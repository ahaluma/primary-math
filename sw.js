// Service Worker (Entscheidung 65): Das Spiel läuft nach dem ersten Öffnen auch ohne Netz.
// Erst das Netz, dann der Zwischenspeicher: Mit Netz kommt immer die neueste Fassung (so hängt beim Ausprobieren
// keine alte Fassung fest, der Grund für Entscheidung 48), ohne Netz oder nach GEDULD_MS die zuletzt geladene.
// DATEIEN muss jede Datei enthalten, die das Spiel braucht. test/eltern.test.mjs prüft das.
// Auf derselben Domain (ahaluma.github.io) liegen noch andere Seiten mit eigenen Vorräten. Dieser Service Worker
// räumt nur Vorräte mit seinem eigenen Vorsatz weg (Entscheidung 84).
const VORSATZ = 'primary-math-';
const SPEICHER = `${VORSATZ}40`;
// So lange wartet das Spiel auf das Netz, bevor es den Vorrat nimmt. Bei sehr schlechtem Netz hinge es sonst, bis
// der Browser aufgibt.
const GEDULD_MS = 3000;
// Die Module laden in mehreren Runden nacheinander (jede Datei nennt die nächsten). Müsste jede Runde neu warten,
// dauerte der Start ein Vielfaches von GEDULD_MS. Hat das Netz einmal zu lange gebraucht, kommt darum eine halbe
// Minute lang alles sofort aus dem Vorrat; im Hintergrund wird er weiter erneuert.
const LAHM_MS = 30000, LAHM = 'lahm';
let lahmBis = 0;
const DATEIEN = [
  './',
  'index.html',
  'wald.html',
  'manifest.webmanifest',
  'manifest-en.webmanifest',
  'manifest-ne.webmanifest',
  'app/ablauf.mjs',
  'app/bilder/symbol-180.png',
  'app/bilder/symbol-192.png',
  'app/bilder/symbol-512.png',
  'app/eltern.mjs',
  'app/karte.mjs',
  'app/speicher.mjs',
  'app/spiel.mjs',
  'app/stil.css',
  'app/wald.css',
  'app/wald.mjs',
  'src/bericht.mjs',
  'src/datenmodell.mjs',
  'src/hamburg.mjs',
  'src/karte.mjs',
  'src/module.mjs',
  'src/noten.mjs',
  'src/knoten/beziehungen.mjs',
  'src/knoten/grosseseins.mjs',
  'src/knoten/halbschriftlich.mjs',
  'src/knoten/rechengesetze.mjs',
  'src/knoten/runden.mjs',
  'src/knoten/teilbarkeit.mjs',
  'src/knoten/schriftlich.mjs',
  'src/knoten/schriftlichmal.mjs',
  'src/knoten/zahlenstrahl.mjs',
  'src/knoten/mauern.mjs',
  'src/knoten/muster.mjs',
  'src/knoten/groessen.mjs',
  'src/knoten/daten.mjs',
  'src/knoten/sach.mjs',
  'src/knoten/geometrie.mjs',
  'src/knoten/raum.mjs',
  'src/raster.mjs',
  'src/knoten/einmaleins.mjs',
  'src/knoten/platzhalter.mjs',
  'src/knoten/plusminus.mjs',
  'src/knoten/teilen.mjs',
  'src/knoten/verdoppeln.mjs',
  'src/knoten/zahlen.mjs',
  'src/knoten/zerlegen.mjs',
  'src/sprache/de.mjs',
  'src/sprache/en.mjs',
  'src/sprache/index.mjs',
  'src/sprache/ne.mjs',
  'src/stationen.mjs',
  'src/ursachen.mjs',
  'src/wald/zehn.mjs',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((alle) => Promise.all(alle.filter((k) => k.startsWith(VORSATZ) && k !== SPEICHER).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Der Vorrat zu einer Anfrage, nur aus dem eigenen Speicher. Die Seite selbst gibt es unter jeder Adresse (?seed=1).
async function ausVorrat(anfrage) {
  const c = await caches.open(SPEICHER);
  return (await c.match(anfrage, { ignoreSearch: true })) ?? (anfrage.mode === 'navigate' ? c.match('index.html') : undefined);
}

async function hole(anfrage) {
  const netz = fetch(anfrage).then((antwort) => {
    if (antwort.ok) { const kopie = antwort.clone(); caches.open(SPEICHER).then((c) => c.put(anfrage, kopie)); }
    return antwort;
  });
  const vorrat = await ausVorrat(anfrage);
  if (!vorrat) return netz;                 // noch nichts im Vorrat: Es bleibt nur das Netz
  netz.catch(() => {});                     // läuft weiter und erneuert den Vorrat, wenn es noch klappt
  if (Date.now() < lahmBis) return vorrat;
  const zuSpaet = new Promise((_, nein) => { setTimeout(() => nein(LAHM), GEDULD_MS); });
  return Promise.race([netz, zuSpaet]).then((antwort) => (antwort.ok ? antwort : vorrat), (grund) => {
    if (grund === LAHM) lahmBis = Date.now() + LAHM_MS;
    return vorrat;
  });
}

self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== location.origin) return;
  e.respondWith(hole(anfrage));
});
