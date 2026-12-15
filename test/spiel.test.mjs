// Tests für das Spiel im Browser: der Ablauf einer Station (app/ablauf.mjs) und die Dateien für GitHub Pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { zahlenModul, ZAHLEN } from '../src/knoten/zahlen.mjs';
import { de } from '../src/sprache/de.mjs';
import { sage } from '../src/sprache/index.mjs';
import { neueRunde, aktuelleFrage, antworte, hilfeHolen, hilfebildZeigen, beispiel, vollstaendig, alsAntwort, zaehle } from '../app/ablauf.mjs';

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

test('Falsche Antworten bringen Hilfen bis zum ganzen Weg, danach zählt die Frage als falsch', () => {
  const r = neueRunde(zahlenModul, 3, 7), a = aktuelleFrage(r);
  assert.equal(hilfebildZeigen(r), false);
  const h1 = antworte(r, falsch(a));
  assert.equal(h1.richtig, false); assert.ok(h1.hilfe);
  assert.equal(hilfebildZeigen(r), true);
  antworte(r, falsch(a));
  assert.equal(r.frage.hilfen, 3, 'ohne erkannten Denkfehler kommt gleich Hilfe 2, dann 3');
  const schritte = zahlenModul.rechenweg(a).map((x) => sage(x));
  assert.deepEqual(r.frage.texte.slice(-2).join('\n').split('\n'), schritte, 'Hilfe 2 und 3 zusammen: jeder Schritt genau einmal');
  const ende = antworte(r, falsch(a));
  assert.equal(ende.ergebnis, 'falsch');
  assert.deepEqual(ende.loesung, a.loesung);
  assert.equal(r.nr, 1);
});

test('Erkannter Denkfehler: Hilfe 1 ist der passende Hinweis', () => {
  // Menge: eins zu wenig gezählt
  const r = neueRunde(zahlenModul, 1, 3);
  while (aktuelleFrage(r).variante !== 'menge') antworte(r, loesungAls(aktuelleFrage(r)));
  const a = aktuelleFrage(r);
  const h = antworte(r, [String(a.loesung - 1)]);
  assert.equal(h.hilfe, de.texte['zahlen.fehler.weniger_gezaehlt']());
  assert.equal(r.frage.hilfen, 1);
  assert.equal(antworte(r, loesungAls(a)).ergebnis, 'mit');
});

test('Richtig erst nach dem ganzen Weg zählt als loesung, Hilfe ohne Antwort zählt als Hilfe', () => {
  const r = neueRunde(zahlenModul, 2, 9);
  hilfeHolen(r); hilfeHolen(r);
  assert.equal(r.frage.hilfen, 3);
  assert.equal(hilfeHolen(r), null, 'mehr als drei Hilfen gibt es nicht');
  assert.equal(antworte(r, loesungAls(aktuelleFrage(r))).ergebnis, 'loesung');
  hilfeHolen(r);
  assert.equal(antworte(r, loesungAls(aktuelleFrage(r))).ergebnis, 'mit');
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
  while (!r.fertig) { const a = aktuelleFrage(r); for (let i = 0; i < 4 && aktuelleFrage(r) === a; i++) antworte(r, falsch(a)); }
  assert.equal(r.bewertung, 'gescheitert');
  assert.ok(beispiel(neueRunde(zahlenModul, 4, 5)).schritte.length > 0);
});

test('Jeder Text der Oberfläche steht im deutschen Katalog', async () => {
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  const ids = [...quelle.matchAll(/t\(\s*['`](app\.[a-z_.]+)(\$\{[^}]+\})?/g)].map((m) => m[1]);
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
