// Tests für Profile, Sicherung, Bericht und die Dateien für das Installieren (Entscheidungen 64 bis 66).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { oeffne, kindVon, kinderVon, waehleKind, legeKindAn, aendereKind, loescheKind, merkeStation, sicherung, ladeSicherung, leseSicherung, dateiname, AKTIV, SCHLUESSEL, KAPUTT } from '../app/speicher.mjs';
import { lernstand, neuesEreignis } from '../src/datenmodell.mjs';
import { bericht } from '../src/bericht.mjs';
import { URSACHEN } from '../src/ursachen.mjs';
import { de } from '../src/sprache/de.mjs';

const neueAblage = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const fragen = (ohne, mit, extra = {}) => Array.from({ length: 10 }, (_, i) => (i < ohne ? { ergebnis: 'ohne', hilfen: 0, variante: 'stellenwert' }
  : i < ohne + mit ? { ergebnis: 'mit', hilfen: 1, variante: 'stellenwert', ...extra } : { ergebnis: 'falsch', hilfen: 3, variante: 'stellenwert', ...extra }));

test('Profile: anlegen, wählen, bearbeiten, Klassenwechsel als Ereignis, löschen', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: ' Mia ', klasse: 2, start: 'stark' }, '2026-12-01');
  assert.equal(mia.name, 'Mia');
  assert.equal(kindVon(s, ablage).id, mia.id, 'das neue Kind spielt gleich');
  const ben = legeKindAn(ablage, s, { name: 'Ben', klasse: 1 }, '2026-12-01');
  assert.equal(kindVon(s, ablage).id, ben.id);
  waehleKind(ablage, '');
  assert.equal(kindVon(s, ablage), null, 'zwei Kinder, keins gewählt: Wer spielt?');
  waehleKind(ablage, mia.id);
  // Name und Start ändern nur das Profil, eine neue Klasse kommt als Ereignis
  aendereKind(ablage, s, mia.id, { name: 'Mia Sophie', start: 'mittel', klasse: 2 }, '2026-12-02');
  assert.equal(s.ereignisse.length, 0, 'gleiche Klasse: kein Ereignis');
  aendereKind(ablage, s, mia.id, { klasse: 3 }, '2026-12-03');
  assert.deepEqual(s.ereignisse.map((e) => [e.typ, e.klasse]), [['klasse', 3]]);
  const neu = oeffne(ablage);
  assert.equal(neu.kinder.find((k) => k.id === mia.id).name, 'Mia Sophie');
  assert.equal(neu.kinder.find((k) => k.id === mia.id).klasse, 2, 'die Klasse beim Anlegen bleibt');
  assert.equal(lernstand(neu.kinder.find((k) => k.id === mia.id), neu.ereignisse).klasse, 3);
  assert.throws(() => aendereKind(ablage, s, mia.id, { name: '' }), /Name/);
  // Löschen nimmt die Stationen mit
  merkeStation(ablage, s, ben, { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(10, 0) });
  loescheKind(ablage, s, ben.id);
  assert.deepEqual(kinderVon(oeffne(ablage)).map((k) => k.name), ['Mia Sophie']);
  assert(oeffne(ablage).ereignisse.every((e) => e.kind === mia.id));
  assert.equal(kindVon(s, ablage).id, mia.id, 'ein Kind: es spielt');
});

test('Sicherung: speichern und laden, eine kaputte Datei ändert nichts', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 });
  merkeStation(ablage, s, mia, { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(10, 0) });
  const text = sicherung(s);
  assert.equal(dateiname('2026-12-15'), 'primary-math-2026-12-15.json');
  assert.equal(text.includes(AKTIV), false, 'das gewählte Kind gehört zum Gerät, nicht in die Sicherung');
  const ziel = neueAblage(), t = oeffne(ziel);
  legeKindAn(ziel, t, { name: 'Alt', klasse: 4 });
  // Vor dem Laden: was in der Datei steckt, ohne etwas zu ändern (für die Rückfrage, Entscheidung 83)
  assert.deepEqual(leseSicherung(text), { ok: true, namen: ['Mia'], ereignisse: 1, verworfen: 0 });
  assert.deepEqual(oeffne(ziel).kinder.map((k) => k.name), ['Alt'], 'noch nichts geändert');
  assert.deepEqual(ladeSicherung(ziel, t, text), { ok: true, kinder: 1, ereignisse: 1, verworfen: 0 });
  assert.deepEqual(oeffne(ziel).kinder.map((k) => k.name), ['Mia'], 'ersetzt alles');
  assert.equal(kindVon(t, ziel).name, 'Mia');
  const vorher = ziel.m.get(SCHLUESSEL);
  assert.equal(ladeSicherung(ziel, t, '{"version":2,"kinder":5}').ok, false);
  assert.equal(ladeSicherung(ziel, t, 'kein json').ok, false);
  // Eine Datei ohne ein gültiges Kind passt nicht: Sie würde das Gerät leeren
  const leer = JSON.stringify({ version: 2, kinder: [], ereignisse: [] });
  assert.equal(leseSicherung(leer).ok, false);
  assert.equal(ladeSicherung(ziel, t, leer).ok, false);
  assert.equal(ziel.m.get(SCHLUESSEL), vorher, 'nichts geändert');
  // Eine Sicherung mit einem unlesbaren Eintrag wird geladen, der Eintrag übersprungen und gezählt
  const mitFehler = JSON.parse(text);
  mitFehler.ereignisse.push({ ...mitFehler.ereignisse[0], id: 'ev_alt', art: 'gibt_es_nicht_mehr' });
  assert.equal(leseSicherung(JSON.stringify(mitFehler)).verworfen, 1);
  assert.deepEqual(ladeSicherung(ziel, t, JSON.stringify(mitFehler)), { ok: true, kinder: 1, ereignisse: 1, verworfen: 1 });
});

test('Öffnen: Ein unlesbarer Eintrag kostet nicht den ganzen Stand (Entscheidung 83)', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 });
  for (let i = 0; i < 3; i++) merkeStation(ablage, s, mia, { art: 'zahlen', stufe: 1, seed: i + 1, fragen: fragen(10, 0) });
  assert.deepEqual([oeffne(ablage).verworfen, oeffne(ablage).kaputt], [undefined, undefined], 'ein heiler Stand trägt keinen Hinweis');
  assert.equal(ablage.m.has(KAPUTT), false);
  const stand = JSON.parse(ablage.m.get(SCHLUESSEL));
  stand.ereignisse[1].art = 'gibt_es_nicht_mehr';
  const alt = JSON.stringify(stand);
  ablage.m.set(SCHLUESSEL, alt);
  const wieder = oeffne(ablage);
  assert.deepEqual([wieder.kinder.length, wieder.ereignisse.length, wieder.verworfen], [1, 2, 1]);
  assert.equal(ablage.m.get(KAPUTT), alt, 'der alte Text ist aufgehoben');
  // Als Ganzes nicht lesbar: leer, mit Hinweis
  ablage.m.set(SCHLUESSEL, JSON.stringify({ version: 99, kinder: [], ereignisse: [] }));
  assert.deepEqual(oeffne(ablage), { kinder: [], ereignisse: [], kaputt: true });
});

test('Voller Speicher: Das Spiel läuft weiter und merkt sich, dass nichts gespeichert ist (Entscheidung 82)', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 });
  const station = { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(10, 0) };
  assert.equal(merkeStation(ablage, s, mia, station), true);
  assert.equal(s.ungespeichert, false);
  const vorher = ablage.m.get(SCHLUESSEL), setze = ablage.setItem;
  ablage.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); };
  assert.equal(merkeStation(ablage, s, mia, { ...station, seed: 2 }), false, 'wirft nicht');
  assert.equal(s.ungespeichert, true);
  assert.equal(s.ereignisse.length, 2, 'die Station zählt in dieser Sitzung trotzdem');
  assert.equal(ablage.m.get(SCHLUESSEL), vorher);
  assert.doesNotThrow(() => { waehleKind(ablage, mia.id); aendereKind(ablage, s, mia.id, { name: 'Mia S' }); });
  assert.equal(sicherung(s).includes('Mia S'), true, 'die Sicherung als Datei enthält alles');
  assert.equal(sicherung(s).includes('ungespeichert'), false, 'der Hinweis wird nie gespeichert');
  // Sobald wieder Platz ist, liegt alles auf dem Gerät und der Hinweis ist weg
  ablage.setItem = setze;
  assert.equal(merkeStation(ablage, s, mia, { ...station, seed: 3 }), true);
  assert.deepEqual([s.ungespeichert, oeffne(ablage).ereignisse.length], [false, 3]);
});

test('Bericht: Überblick, als Nächstes, Denkfehler nach Ursache, was hakt', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 4 }, '2026-12-01');
  const st = (tag, f) => s.ereignisse.push(neuesEreignis(mia, 'station', { art: 'zahlen', stufe: 5, seed: 1, fragen: f }, { tag }));
  st('2026-12-02', fragen(7, 3, { fehler: ['nullen'], falle: ['nullen'] }));
  st('2026-12-03', fragen(7, 3, { fehler: ['nullen'], falle: ['nullen'] }));
  const b = bericht(mia, s.ereignisse, '2026-12-04');
  assert.equal(b.klasse, 4);
  assert.equal(b.stationen, 2);
  assert.equal(b.zuletzt, '2026-12-03');
  assert.deepEqual(b.denkfehler.map((d) => [d.ursache, d.zustand]), [['null_platzhalter', 'erkannt']]);
  assert.equal(b.ueben.at(0).art, 'zahlen', 'wackelt: zuerst');
  assert(b.ueben.length <= 5);
  assert.deepEqual(b.klassen.map((k) => k.klasse), [1, 2, 3, 4]);
  assert(b.klassen.find((k) => k.klasse === 3).fertig, 'Start mittel in Klasse 4: Klasse 3 gilt als gekonnt');
  assert.deepEqual(b.richtklasse.map((r) => r.leitidee), ['zahl', 'groessen', 'muster', 'raum', 'daten']);
  assert.deepEqual(b.haengt, []);
});

test('Jeder Text des Berichts steht im Katalog', () => {
  const t = de.texte;
  for (const u of Object.keys(URSACHEN)) assert(t[`bericht.ursache.${u}`], u);
  for (const z of ['vermutet', 'erkannt', 'ueberwunden']) assert(t[`bericht.zustand.${z}`], z);
  for (const g of ['rueckschritt', 'ursache', 'nachpruefen', 'auffrischen']) assert(t[`bericht.grund.${g}`], g);
  for (const g of ['mitHilfen', 'rueckschritt']) assert(t[`bericht.haengt.${g}`], g);
  for (const s of ['leicht', 'mittel', 'stark']) assert(t[`eltern.start.${s}`], s);
});

test('Installierbar und offline: Manifest, Symbole und jede Datei im Service Worker', async () => {
  const wurzel = new URL('../', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', wurzel), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  for (const i of manifest.icons) await readFile(new URL(i.src, wurzel));
  const sw = await readFile(new URL('sw.js', wurzel), 'utf8');
  const liste = JSON.parse(sw.match(/const DATEIEN = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  for (const d of liste.filter((x) => x !== './')) await readFile(new URL(d, wurzel));
  // Alles unter app/ und src/ muss drin sein, sonst fehlt es offline
  const alle = async (ordner) => (await readdir(new URL(ordner, wurzel), { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile()).map((e) => `${e.parentPath ?? e.path}/${e.name}`.replace(new URL('.', wurzel).pathname, '').replace(/\/+/g, '/'));
  for (const d of [...await alle('app/'), ...await alle('src/')]) assert(liste.includes(d), `${d} fehlt in sw.js`);
  const html = await readFile(new URL('index.html', wurzel), 'utf8');
  assert.match(html, /rel="manifest" href="manifest.webmanifest"/);
  const spiel = await readFile(new URL('app/spiel.mjs', wurzel), 'utf8');
  assert.match(spiel, /serviceWorker\.register\('sw\.js'\)/);
  // Auf derselben Domain liegen andere Seiten: Gelöscht werden nur Vorräte mit dem eigenen Vorsatz (Entscheidung 84)
  assert.match(sw, /const VORSATZ = 'primary-math-';/);
  assert.match(sw, /const SPEICHER = `\$\{VORSATZ\}\d+`;/);
  assert.match(sw, /alle\.filter\(\(k\) => k\.startsWith\(VORSATZ\) && k !== SPEICHER\)/);
  assert.doesNotMatch(sw, /caches\.match\(/, 'gelesen wird nur aus dem eigenen Vorrat');
});

test('Erinnerung an die Sicherung: nach 10 neuen Stationen und 7 Tagen (Entscheidung 67)', async () => {
  const { sicherungFaellig, merkeSicherung, ERINNERN } = await import('../app/speicher.mjs');
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 }, '2026-12-01');
  const station = () => merkeStation(ablage, s, mia, { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(10, 0) });
  for (let i = 0; i < ERINNERN.stationen - 1; i++) station();
  assert.equal(sicherungFaellig(ablage, s, '2026-12-01').faellig, false, '9 Stationen: noch nicht');
  station();
  assert.deepEqual(sicherungFaellig(ablage, s, '2026-12-01'), { faellig: true, neu: 10, zuletzt: null }, 'nie gesichert: nach 10 Stationen');
  merkeSicherung(ablage, s, '2026-12-01');
  for (let i = 0; i < 12; i++) station();
  assert.equal(sicherungFaellig(ablage, s, '2026-12-05').faellig, false, '12 neue, aber erst 4 Tage');
  assert.deepEqual(sicherungFaellig(ablage, s, '2026-12-08'), { faellig: true, neu: 12, zuletzt: '2026-12-01' });
  // Laden aus einer Datei zählt als Sicherung
  ladeSicherung(ablage, s, sicherung(s));
  assert.equal(sicherungFaellig(ablage, s).faellig, false);
  ablage.setItem('primary-math-sicherung', 'kaputt');
  assert.equal(sicherungFaellig(ablage, s).neu, 22, 'kaputter Eintrag: wie nie gesichert');
});

test('Anleitung zum Installieren je Gerät (Entscheidung 67)', async () => {
  const { wieInstallieren } = await import('../app/eltern.mjs');
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
  const android = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36';
  assert.equal(wieInstallieren({ ua: iphone }), 'ios');
  assert.equal(wieInstallieren({ ua: ipad, touch: 5 }), 'ios', 'iPad meldet sich als Mac');
  assert.equal(wieInstallieren({ ua: ipad, touch: 0 }), 'andere', 'echter Mac');
  assert.equal(wieInstallieren({ ua: android, angebot: true }), 'knopf');
  assert.equal(wieInstallieren({ ua: android }), 'andere');
  assert.equal(wieInstallieren({ ua: iphone, standalone: true }), 'fertig');
  for (const w of ['ios', 'andere']) assert.equal(typeof de.texte[`eltern.installieren_${w}`], 'function');
});
