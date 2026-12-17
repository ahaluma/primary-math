// Tests für die Karte (Entscheidung 68): Lage der Punkte, Linien und die drei Zustände je Knoten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { karte, lage, linien, KARTE } from '../src/karte.mjs';
import { arten, startklasse } from '../src/hamburg.mjs';
import { neuesKind, neuesEreignis } from '../src/datenmodell.mjs';
import { de } from '../src/sprache/de.mjs';

const fragen = Array(10).fill({ ergebnis: 'ohne', hilfen: 0, variante: 'menge', sekunden: 5 });
let n = 0;
const gekonnt = (kind, art, stufe) => ['2026-12-01', '2026-12-02'].map((tag) =>
  neuesEreignis(kind, 'station', { art, stufe, seed: 1, fragen }, { id: `ev_${++n}`, tag }));

test('Alle 41 Arten sind Punkte, Linien nur für das Öffnen (Kanten auf Stufe 1)', () => {
  const { punkte } = lage();
  assert.equal(punkte.size, Object.keys(arten).length);
  assert.equal(punkte.size, 41);
  const ls = linien();
  assert.equal(ls.length, 41);
  assert.equal(new Set(ls.map((l) => `${l.von}>${l.nach}`)).size, ls.length, 'keine Linie doppelt');
});

test('Lage: in der Zeichnung, kein Punkt auf einem anderen, Klasse 1 oben, Linien nie in eine frühere Klasse', () => {
  const { punkte, baender, hoehe } = lage();
  assert.deepEqual(baender.map((b) => b.klasse), [1, 2, 3, 4]);
  const xs = [...punkte.values()];
  for (const p of xs) {
    assert.ok(p.x >= 10 && p.x <= KARTE.breite - 10 && p.y > 0 && p.y < hoehe, `Punkt außerhalb: ${JSON.stringify(p)}`);
    for (const q of xs) if (p !== q) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 40, 'Punkte zu nah zum Antippen');
  }
  for (const [a, p] of punkte) {
    const band = baender.findLast((b) => b.y < p.y);
    assert.equal(band.klasse, startklasse(a), `${a} steht im Band seiner Klasse`);
  }
  for (const { von, nach } of linien()) {
    assert.ok(startklasse(von) <= startklasse(nach), `${von} → ${nach}`);
    assert.ok(punkte.get(von).y < punkte.get(nach).y, `${von} → ${nach} führt nach unten`);
  }
  assert.deepEqual(lage(), lage(), 'die Lage ist für alle Kinder gleich');
  assert.ok(hoehe <= 600, `kompakt (Entscheidung 81): höchstens 600 hoch, ist ${hoehe}`);
});

test('Neues Kind in Klasse 1: Zahlen offen und bereit, Zahlenstrahl zu mit dem, was fehlt, Klasse 4 gesperrt', () => {
  const kind = neuesKind('Mia', 1, { id: 'kind_mia', tag: '2026-12-01' });
  const k = karte(kind, [], { spielbar: ['zahlen'] }), x = (a) => k.knoten.find((y) => y.art === a);
  assert.equal(k.knoten.length, 41);
  assert.deepEqual(x('zahlen'), { ...x('zahlen'), zustand: 'offen', gekonnt: 0, stufen: 6, spielbar: true, fehlt: [], abKlasse: null });
  assert.deepEqual(x('zahlen').naechste, { stufe: 1, text: arten.zahlen.stufen[0].text, klasse: 1, sterne: 0, bereit: true });
  assert.equal(x('zahlenstrahl').zustand, 'zu');
  assert.equal(x('zahlenstrahl').spielbar, false);
  assert.deepEqual(x('zahlenstrahl').fehlt, [{ art: 'zahlen', stufe: 2 }]);
  assert.equal(x('schriftlichMal').zustand, 'zu');
  assert.equal(x('schriftlichMal').abKlasse, 3, 'Klasse 4 öffnet höchstens eine Klasse voraus');
  assert.equal(x('einmaleins').abKlasse, null, 'Klasse 2 darf ein Kind der Klasse 1 schon öffnen');
  assert.equal(k.zaehler.gekonnt + k.zaehler.offen + k.zaehler.zu, 41);
  assert.ok(k.linien.every((l) => !l.frei), 'noch ist keine Linie begangen');
});

test('Alle Stufen einer Art gekonnt: gekonnt, ihre Linien sind frei, Nachfolger gehen auf', () => {
  const kind = neuesKind('Ben', 4, { id: 'kind_ben', tag: '2026-12-01' });
  const spaeter = ['2026-12-03', '2026-12-04'].map((tag) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 6, seed: 1, fragen }, { id: `ev_${++n}`, tag }));
  const k = karte(kind, [...gekonnt(kind, 'zahlen', 5), ...spaeter]), x = (a) => k.knoten.find((y) => y.art === a);
  assert.equal(x('zahlen').zustand, 'gekonnt');
  assert.equal(x('zahlen').gekonnt, 6);
  assert.equal(x('zahlen').naechste, null);
  assert.ok(k.linien.filter((l) => l.von === 'zahlen').every((l) => l.frei));
  assert.equal(x('zahlenstrahl').zustand, 'offen', 'Zahlenstrahl hat schon Stufen und geht weiter');
  assert.notEqual(x('schriftlichMal').zustand, 'gekonnt');
});

test('Offen, aber die nächste Stufe wartet: die fehlende Voraussetzung steht da', () => {
  const kind = neuesKind('Ali', 2, { id: 'kind_ali', tag: '2026-12-01' });
  const z = karte(kind, []).knoten.find((y) => y.art === 'zahlenstrahl');
  assert.equal(z.zustand, 'offen');
  assert.equal(z.naechste.bereit, false);
  assert.deepEqual(z.fehlt, [{ art: 'zahlen', stufe: 3 }]);
});

test('Jeder Text der Karte steht im deutschen Katalog', async () => {
  const quelle = await readFile(new URL('../app/karte.mjs', import.meta.url), 'utf8');
  const ids = [...quelle.matchAll(/t\(\s*['`]((?:app|karte)\.[a-z_.]+)/g)].map((m) => m[1]);
  assert.ok(ids.length > 10);
  for (const id of ids) assert.ok(de.texte[id], `Text für ${id} fehlt`);
  for (const z of ['gekonnt', 'offen', 'zu']) assert.ok(de.texte[`karte.${z}`], `Legende ${z}`);
  assert.match(await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8'), /onclick: zurKarte/, 'die Stufenwahl führt zur Karte');
});
