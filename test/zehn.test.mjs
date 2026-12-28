// Forest of Numbers, Ort „Ergänzen zur 10“ (Entscheidung 122): die Logik der vier Phasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ZIEL, PHASEN, FORMEN, FRAGEN, leeresFeld, belegt, tippe, raetselFuer, beispiel, fehlt, pruefe, zeile, wertung, bestanden,
  neuerStand, leseStand, nachPhase, naechstePhase } from '../src/wald/zehn.mjs';

const SEEDS = Array.from({ length: process.env.GRUENDLICH ? 2000 : 200 }, (_, i) => i + 1);

test('Freies Spiel: Tippen legt einen Punkt und nimmt ihn wieder weg', () => {
  let feld = leeresFeld();
  assert.equal(feld.length, ZIEL);
  feld = tippe(tippe(feld, 0), 7);
  assert.equal(belegt(feld), 2);
  assert.equal(belegt(tippe(feld, 7)), 1);
});

test('Entdecken: fünf Rätsel im Zehnerfeld, vom Leichten zum Schweren, ohne das Beispiel', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('entdecken', seed);
    assert.equal(r.length, 5);
    assert(r.every((x) => x.bild === 'feld' && x.offen && x.eingabe === 'buendel' && x.zeile === null));
    assert.equal(new Set(r.map((x) => x.da)).size, 5, 'keine Zahl doppelt');
    assert(!r.some((x) => x.da === beispiel().da), 'das Beispiel kommt nicht vor');
    assert(r.slice(0, 2).every((x) => fehlt(x) <= 4) && r.slice(2).every((x) => fehlt(x) >= 5), 'erst fehlen wenige');
  }
});

test('Jedes Angebot: drei verschiedene von 1 bis 9, genau eines stimmt', () => {
  for (const seed of SEEDS) for (const phase of ['entdecken', 'verbinden']) for (const r of raetselFuer(phase, seed)) {
    if (r.eingabe === 'tasten') { assert.equal(r.wahl, null); continue; }
    assert.equal(r.wahl.length, 3);
    assert.equal(new Set(r.wahl).size, 3);
    assert(r.wahl.every((n) => n >= 1 && n <= 9));
    assert.equal(r.wahl.filter((n) => pruefe(r, n).richtig).length, 1);
  }
  const b = beispiel();
  assert.equal(b.wahl.filter((n) => pruefe(b, n).richtig).length, 1);
});

test('Verbinden: erst das zweite Bild, dann Zeichen mit Bild, dann Zeichen allein', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('verbinden', seed);
    assert.deepEqual(r.map((x) => x.eingabe), ['buendel', 'buendel', 'zahl', 'zahl', 'tasten', 'tasten']);
    assert(r.slice(0, 2).every((x) => x.bild === 'bruecke' && x.zeile === null));
    assert(r.slice(2, 4).every((x) => x.offen && x.zeile));
    assert(r.slice(4).every((x) => !x.offen && x.zeile));
    assert.equal(new Set(r.map((x) => x.da)).size, 6);
  }
});

test('Anwenden: zehn Rechnungen, jede Zahl von 1 bis 9, jede Form, keine Frage doppelt', () => {
  for (const seed of SEEDS) {
    const r = raetselFuer('anwenden', seed);
    assert.equal(r.length, FRAGEN);
    assert(r.every((x) => x.eingabe === 'tasten' && !x.offen));
    assert.equal(new Set(r.map((x) => x.da)).size, 9);
    assert.equal(new Set(r.map((x) => `${x.da} ${x.zeile}`)).size, 10);
    for (const f of FORMEN) assert(r.some((x) => x.zeile === f), `Form ${f} fehlt`);
  }
  assert.deepEqual(raetselFuer('anwenden', 7), raetselFuer('anwenden', 7), 'derselbe seed, dieselben Rätsel');
});

test('Die Zeile hat genau ein Feld, und mit der Lösung darin stimmt die Rechnung', () => {
  for (const r of raetselFuer('anwenden', 3)) {
    const teile = zeile(r);
    assert.equal(teile.filter((t) => t === null).length, 1);
    const [a, zeichen, b, , c] = teile.map((t) => (t === null ? fehlt(r) : t));
    assert.equal(zeichen === '+' ? a + b : a - b, c);
  }
  assert.equal(zeile(beispiel()), null);
});

test('Ausspielen: zu wenig lässt Plätze leer, zu viel passt nicht hinein', () => {
  const r = { da: 7 };
  assert.deepEqual(pruefe(r, 3), { richtig: true, gelegt: 3, zuWenig: 0, zuViel: 0 });
  assert.deepEqual(pruefe(r, 2), { richtig: false, gelegt: 2, zuWenig: 1, zuViel: 0 });
  assert.deepEqual(pruefe(r, 5), { richtig: false, gelegt: 3, zuWenig: 0, zuViel: 2 });
  assert.equal(pruefe(r, '').richtig, false);
  assert.equal(pruefe(r, 'x').richtig, false);
});

test('Anwenden zählt wie eine Station: 8 ohne Hilfe und 9 richtig', () => {
  assert.equal(wertung({ versuche: 1, hilfe: false, gezeigt: false }), 'ohne');
  assert.equal(wertung({ versuche: 1, hilfe: true, gezeigt: false }), 'mit');
  assert.equal(wertung({ versuche: 2, hilfe: false, gezeigt: false }), 'mit');
  assert.equal(wertung({ versuche: 2, hilfe: false, gezeigt: true }), 'falsch');
  const mal = (n, w) => Array.from({ length: n }, () => w);
  assert.equal(bestanden(mal(10, 'ohne')), true);
  assert.equal(bestanden([...mal(8, 'ohne'), 'mit', 'falsch']), true);
  assert.equal(bestanden([...mal(8, 'ohne'), 'falsch', 'falsch']), false);
  assert.equal(bestanden([...mal(7, 'ohne'), ...mal(3, 'mit')]), false);
});

test('Der Baum wächst mit jeder neuen Phase und schrumpft nie', () => {
  let s = neuerStand();
  assert.equal(naechstePhase(s), 'spielen');
  s = nachPhase(s, 'entdecken');
  assert.equal(s.gewachsen, 0, 'eine spätere Phase zählt nicht vor der offenen');
  for (const p of PHASEN.slice(0, 3)) s = nachPhase(s, p);
  assert.equal(s.gewachsen, 3);
  assert.equal(naechstePhase(s), 'anwenden');
  assert.equal(nachPhase(s, 'anwenden', false).gewachsen, 3, 'nicht bestanden: der Baum bleibt');
  s = nachPhase(s, 'anwenden');
  assert.equal(s.gewachsen, 4);
  assert.equal(nachPhase(s, 'spielen').gewachsen, 4);
  assert.equal(naechstePhase(s), 'anwenden');
});

test('Ein kaputter Stand fängt neu an', () => {
  assert.deepEqual(leseStand(null), neuerStand());
  assert.deepEqual(leseStand('{'), neuerStand());
  assert.deepEqual(leseStand('{"gewachsen":9}'), neuerStand());
  assert.deepEqual(leseStand('{"gewachsen":2,"x":1}'), { gewachsen: 2 });
});
