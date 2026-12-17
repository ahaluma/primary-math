// Tests für das Spiel im Browser: der Ablauf einer Station (app/ablauf.mjs) und die Dateien für GitHub Pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { zahlenModul, ZAHLEN } from '../src/knoten/zahlen.mjs';
import { de } from '../src/sprache/de.mjs';
import { sage } from '../src/sprache/index.mjs';
import { ERGEBNISSE } from '../src/datenmodell.mjs';
import * as ablauf from '../app/ablauf.mjs';
import { neueRunde, aktuelleFrage, antworte, hilfebildZeigen, beispiel, vollstaendig, alsAntwort, zaehle } from '../app/ablauf.mjs';

const loesungAls = (a) => [a.loesung].flat().map(String);
const falsch = (a) => [a.loesung].flat().map((x) => String(x + 1234567));

test('Alles richtig ohne Hilfe: Station gekonnt', () => {
  for (let stufe = 1; stufe <= ZAHLEN.length; stufe++) {
    const r = neueRunde(zahlenModul, stufe, 42 + stufe);
    while (!r.fertig) assert.deepEqual(antworte(r, loesungAls(aktuelleFrage(r))), { richtig: true, ergebnis: 'ohne' });
    assert.equal(r.bewertung, 'gekonnt');
    assert.equal(aktuelleFrage(r), null, 'nach der letzten Antwort gibt es keine aktuelle Frage, die Oberfläche zeigt die beantwortete');
    assert.deepEqual(zaehle(r), { ohne: 10, richtig: 10, fragen: 10 });
  }
});

test('Dreimal abgeben: Hilfe 1, Hilfe 2 mit Bild, dann die Lösung, die Frage zählt als falsch', () => {
  const r = neueRunde(zahlenModul, 3, 7), a = aktuelleFrage(r), [weg, erster, loesung] = zahlenModul.rechenweg(a).map((x) => sage(x));
  assert.equal(hilfebildZeigen(r), false);
  const h1 = antworte(r, falsch(a));
  assert.equal(h1.richtig, false);
  assert.deepEqual(h1.hilfen.at(-1), { art: 'hilfe', n: 1, text: weg }, 'Hilfe 1 ist der Weg ohne Ergebnis');
  assert.equal(hilfebildZeigen(r), false, 'das Bild kommt erst mit Hilfe 2');
  assert.deepEqual(antworte(r, falsch(a)).hilfen.at(-1), { art: 'hilfe', n: 2, text: erster });
  assert.equal(hilfebildZeigen(r), true);
  const ende = antworte(r, falsch(a));
  assert.equal(ende.ergebnis, 'falsch');
  assert.deepEqual(ende.loesung, a.loesung);
  assert.equal(ende.loesungText, loesung);
  assert.equal(r.nr, 1);
});

test('Erkannter Denkfehler: gezielter Satz vor Hilfe 1', () => {
  // Menge: eins zu wenig gezählt
  const r = neueRunde(zahlenModul, 1, 3);
  while (aktuelleFrage(r).variante !== 'menge') antworte(r, loesungAls(aktuelleFrage(r)));
  const a = aktuelleFrage(r);
  const { hilfen } = antworte(r, [String(a.loesung - 1)]);
  assert.deepEqual(hilfen.map((h) => h.art), ['gezielt', 'hilfe']);
  assert.equal(hilfen.at(0).text, de.texte['zahlen.fehler.weniger_gezaehlt']());
  assert.equal(r.frage.hilfen, 1);
  // Derselbe Fehler noch einmal: der Satz steht schon da und kommt nicht doppelt
  assert.deepEqual(antworte(r, [String(a.loesung - 1)]).hilfen.map((h) => h.art), ['hilfe']);
  assert.equal(antworte(r, loesungAls(a)).ergebnis, 'mit');
});

test('Hilfen nur nach Fehlversuchen: keine vorher, kein Knopf Hilfe (Entscheidung 55)', async () => {
  const r = neueRunde(zahlenModul, 2, 9), a = aktuelleFrage(r);
  assert.equal(r.frage.hilfen, 0);
  assert.deepEqual(r.frage.texte, [], 'vor dem ersten Fehlversuch ist keine Hilfe zu sehen');
  assert.equal(ablauf.hilfeHolen, undefined, 'Hilfen lassen sich nicht ohne Antwort holen');
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(quelle, /t\('app\.hilfe'\)/, 'kein Knopf Hilfe im Spiel');
  // Je Fehlversuch genau eine Hilfe mehr, die Lösung erst nach dem dritten
  antworte(r, falsch(a));
  assert.deepEqual(r.frage.texte.filter((h) => h.art !== 'gezielt').length, 1);
  antworte(r, falsch(a));
  assert.deepEqual(r.frage.texte.filter((h) => h.art !== 'gezielt').length, 2);
  assert.ok(r.frage.texte.every((h) => h.art !== 'loesung'), 'vor dem dritten Fehlversuch keine Lösung');
  // Richtig nach Hilfe 2 zählt als mit
  assert.equal(antworte(r, loesungAls(a)).ergebnis, 'mit');
});

test('Ergebnisse einer Frage: ohne, mit oder falsch', () => {
  assert.deepEqual(ERGEBNISSE, ['ohne', 'mit', 'falsch']);
});

test('Unvollständige Antwort zählt nicht als Versuch', () => {
  const r = neueRunde(zahlenModul, 2, 1);
  const felder = zahlenModul.darstellung(aktuelleFrage(r)).eingabe.felder.map(() => '');
  assert.equal(antworte(r, felder).unvollstaendig, true);
  assert.equal(r.frage.hilfen, 0);
  assert.equal(vollstaendig(['1', '']), false);
  assert.equal(alsAntwort(['7']), '7');
  assert.deepEqual(alsAntwort(['1', '2']), ['1', '2']);
});

test('Wenig richtig: Station gescheitert', () => {
  const r = neueRunde(zahlenModul, 4, 5);
  while (!r.fertig) { const a = aktuelleFrage(r); for (let i = 0; i < 3 && aktuelleFrage(r) === a; i++) antworte(r, falsch(a)); }
  assert.equal(r.bewertung, 'gescheitert');
  assert.ok(beispiel(neueRunde(zahlenModul, 4, 5)).schritte.length > 0);
});

test('Jeder Text der Oberfläche steht im deutschen Katalog', async () => {
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  const ids = [...quelle.matchAll(/t\(\s*['`]((?:app|wald)\.[a-z_.]+)(\$\{[^}]+\})?/g)].map((m) => m[1]);
  assert.ok(ids.length > 10);
  for (const id of ids) {
    if (id.endsWith('.')) for (const b of ['gekonnt', 'weiter', 'gescheitert']) assert.ok(de.texte[id + b], `Text für ${id + b} fehlt`);
    else assert.ok(de.texte[id], `Text für ${id} fehlt`);
  }
});

test('GitHub Pages: index.html, .nojekyll und alle Importe sind da', async () => {
  const wurzel = new URL('../', import.meta.url);
  await access(new URL('.nojekyll', wurzel));
  const html = await readFile(new URL('index.html', wurzel), 'utf8');
  const verweise = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(verweise.includes('app/spiel.mjs'));
  // Alle Module, die der Browser lädt, mit relativen Pfaden und ohne node:-Importe
  const offen = ['app/spiel.mjs'], gesehen = new Set();
  while (offen.length) {
    const pfad = offen.pop();
    if (gesehen.has(pfad)) continue;
    gesehen.add(pfad);
    const quelle = await readFile(new URL(pfad, wurzel), 'utf8');
    for (const [, ziel] of quelle.matchAll(/^import .* from '([^']+)';/gm)) {
      assert.ok(ziel.startsWith('.'), `${pfad} importiert ${ziel}: im Browser nur relative Pfade`);
      offen.push(new URL(ziel, new URL(pfad, wurzel)).href.slice(wurzel.href.length));
    }
  }
  for (const v of verweise) await access(new URL(v, wurzel));
});

test('Spiel: Hilfebild unter Hilfe 2, Plättchen antippbar, Vorlesen in Klasse 1 (Entscheidung 57)', async () => {
  // Das Spiel zeichnet im Browser; hier wird nur geprüft, dass die Teile da sind. Im Browser geprüft bei 360 × 740.
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.match(quelle, /hilfenListe\(hilfen, hilfebild\)/, 'das Hilfebild steht in der Liste der Hilfen');
  assert.match(quelle, /el\('p', \{ class: 'anweisung' \}, anweisung\),\n(\s+vorgemacht \? el\('p', \{ class: 'vorgemacht' \}, vorgemacht\) : null,\n)?\s+el\('section', \{ class: 'aufgabe' \}/, 'die Anweisung (und eine vorgemachte Antwort) steht fest über dem scrollenden Teil');
  assert.match(quelle, /antippen: !gesperrt/, 'Plättchen lassen sich in der Frage antippen');
  assert.match(quelle, /if \(klasse1\(\)\) vorlesen\(r\.hilfen/, 'in Klasse 1 werden neue Hilfen vorgelesen');
  assert.doesNotMatch(quelle, /a\?\.n !== undefined/, 'der Rechenstrich beschriftet nur b.beschriftet');
});

test('Leere Hilfen: trotzdem dreimal abgeben, nur „Noch nicht“, Bild mit dem zweiten Fehlversuch (Entscheidung 58)', () => {
  // Ein Modul, dessen Rechenweg Hilfe 1 und Hilfe 2 leer lässt (null), die Lösung aber hat
  const modul = { ...zahlenModul, rechenweg: (a) => [null, null, zahlenModul.rechenweg(a).at(2)] };
  const r = neueRunde(modul, 3, 7), a = aktuelleFrage(r);
  assert.equal(ablauf.LEERE_HILFE, null, 'bei leerer Hilfe kommt kein Ersatztext');
  const h1 = antworte(r, ['1']);
  assert.equal(h1.richtig, false);
  assert.ok(h1.hilfen.every((h) => h.art === 'gezielt'), 'Hilfe 1 ist leer');
  antworte(r, ['1']);
  assert.equal(hilfebildZeigen(r), true, 'das Hilfebild kommt mit dem zweiten Fehlversuch');
  assert.equal(r.nr, 0, 'nach zwei Fehlversuchen ist die Frage noch offen');
  const ende = antworte(r, ['1']);
  assert.equal(ende.ergebnis, 'falsch');
  assert.equal(ende.loesungText, sage(zahlenModul.rechenweg(a).at(2)));
  // Richtig nach einer leeren Hilfe zählt wie nach einer Hilfe: mit
  const r2 = neueRunde(modul, 3, 7), a2 = aktuelleFrage(r2);
  antworte(r2, ['1']);
  assert.equal(antworte(r2, loesungAls(a2)).ergebnis, 'mit');
});

test('Hilfe 2 heißt auch „Hilfe 2“, wenn Hilfe 1 leer war', () => {
  const modul = { ...zahlenModul, rechenweg: (a) => [null, ...zahlenModul.rechenweg(a).slice(1)] };
  const r = neueRunde(modul, 3, 7);
  antworte(r, ['1']);
  assert.deepEqual(antworte(r, ['1']).hilfen.at(-1).n, 2);
});

test('Ziffernblock: Tastatur am Laptop und Beschriftung für Bildschirmleser (Entscheidung 87)', async () => {
  // Das Spiel zeichnet im Browser; hier wird nur geprüft, dass die Teile da sind.
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.match(quelle, /'aria-label': t\('app\.loeschen'\) \}, '⌫'/, '⌫ ist beschriftet');
  assert.match(quelle, /'aria-label': t\('app\.fertig'\) \}, '✓'/, '✓ ist beschriftet');
  assert.match(quelle, /addEventListener\('keydown'/, 'die Tastatur wird gehört');
  assert.match(quelle, /!wurzel\.querySelector\('\.block'\)\) return/, 'nur, solange der Ziffernblock zu sehen ist');
  assert.match(quelle, /closest\?\.\('input, textarea, select'\)\) return/, 'nicht in Textfeldern');
  for (const taste of ["'Backspace' ? loesche", "'Enter' ? abgeben"]) assert.ok(quelle.includes(taste), taste);
});
