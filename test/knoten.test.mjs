// Regeln des Leitfadens (docs/leitfaden.md) für jeden Knoten unter src/knoten/, ohne dass ein neuer Knoten
// eigene Tests dafür schreiben muss: Jede Datei dort wird geladen, jedes Modul (ein Objekt mit art, stufen und
// rechenweg) wird mit Stapeln aus allen Stufen geprüft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { zufall, station, pruefe, beispiel, pruefeDarstellung, pruefeHilfen } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { istMeldung, kataloge } from '../src/sprache/index.mjs';
import { de } from '../src/sprache/de.mjs';

const meldungen = (x) => (istMeldung(x) ? [x] : Array.isArray(x) ? x.flatMap(meldungen)
  : x && typeof x === 'object' ? Object.values(x).flatMap(meldungen) : []);

const ordner = new URL('../src/knoten/', import.meta.url);
const module = [];
for (const datei of (await readdir(ordner)).filter((d) => d.endsWith('.mjs')).sort()) {
  for (const x of Object.values(await import(new URL(datei, ordner))))
    if (x && typeof x === 'object' && x.art && x.stufen && typeof x.rechenweg === 'function') module.push({ datei, m: x });
}

test('Es gibt mindestens einen Knoten', () => assert.ok(module.length >= 1));

for (const { datei, m } of module) {
  test(`Leitfaden: ${datei} (${m.art})`, () => {
    assert.ok(arten[m.art], `Art ${m.art} steht im Wald`);
    assert.equal(m.stufen.length, arten[m.art].stufen.length, 'Stufen passen zum Wald');
    for (let st = 1; st <= m.stufen.length; st++) {
      assert.equal(m.stufen[st - 1].klasse, arten[m.art].stufen[st - 1].klasse, `Klasse von Stufe ${st}`);
      for (const v of m.stufen[st - 1].varianten) {
        const b = beispiel(m, st, v);
        if (!b) continue;   // kein Beispiel ist erlaubt (Entscheidung 94)
        assert.ok(pruefe(m, b.aufgabe, b.loesung).richtig, `Beispiel ${st} ${v} ist lösbar`);
        assert.deepEqual([...pruefeDarstellung(m, b.aufgabe), ...pruefeHilfen(m, b.aufgabe)], [], `Beispiel ${st} ${v}`);
      }
      for (let seed = 1; seed <= 20; seed++) for (const a of station(m, zufall(seed * 100 + st), st)) {
        const name = `${m.art} Stufe ${st}: ${m.text(a)}`;
        assert.ok(pruefe(m, a, a.loesung).richtig, `Baulösung richtig: ${name}`);
        assert.deepEqual(pruefeDarstellung(m, a), [], name);
        for (const sprache of Object.keys(kataloge)) assert.deepEqual(pruefeHilfen(m, a, sprache), [], `${name} (${sprache})`);
        // Rechenzeichen und Stellenkürzel in der Rechenzeile sind Meldungen, das Zeichen schreibt der Katalog
        for (const teil of m.darstellung(a).zeile.filter((t) => t.zeichen !== undefined))
          assert.ok(istMeldung(teil.zeichen), `Zeichen ${teil.zeichen} nicht aus dem Katalog: ${name}`);
        // Denkfehler sind freiwillig (Entscheidung 59). Wenn es sie gibt, trifft keiner die richtige Antwort.
        const fehler = m.fehler?.(a) ?? [];
        for (const f of fehler) assert.ok(!f.trifft(a.loesung), `Denkfehler ${f.art} trifft die Lösung: ${name}`);
        // Eine Falle (Entscheidung 61) ist immer ein Denkfehler, den das Modul auch erkennt
        for (const falle of m.fallen?.(a) ?? []) assert.ok(fehler.some((f) => f.art === falle), `Falle ${falle} ohne Denkfehler: ${name}`);
        for (const x of [...meldungen(m.darstellung(a)), ...meldungen(m.rechenweg(a)), ...meldungen(fehler)])
          assert.ok(de.texte[x.id], `Text für ${x.id} fehlt`);
      }
    }
  });
}

test('pruefeHilfen erkennt Verstöße', () => {
  const modul = (schritte, fehler = []) => ({ rechenweg: () => schritte, fehler: () => fehler });
  const a = { loesung: 47 };
  assert.match(pruefeHilfen(modul(['Zähle die Zehner.', '40 + 7 = 47']), a).join(), /2 statt 3/);
  assert.deepEqual(pruefeHilfen({ rechenweg: () => [null, null, '40 + 7 = 47'] }, a), [], 'ohne fehler() und mit leeren Hilfen');
  assert.deepEqual(pruefeHilfen(modul(['Zähle die Zehner.', '4Z = 40. 40 + 7 = ?', '40 + 7 = 47']), a), []);
  assert.match(pruefeHilfen(modul(['Es sind 47.', '40 + 7 = ?', '40 + 7 = 47']), a).join(), /Hilfe 1 nennt/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7', '40 + 7 = 47']), a).join(), /nicht offen/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', 'Also 47 ist es']), a).join(), /endet nicht/);
  assert.match(pruefeHilfen(modul(['Zähle.', '4 Z 7 E = ?', '40 + 7 = 47']), a).join(), /getrennt/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', '40 + 7 = 47'], [{ art: 'x', hinweis: '' }]), a).join(), /ohne Satz/);
  // Auch eine einzelne Ziffer verrät das Ergebnis, nur die Stufenzahlen 1, 10, 100, 1000 sind ausgenommen
  assert.match(pruefeHilfen(modul(['Eine volle Reihe hat 5.', '5 + 0 = ?', '5 + 0 = 5']), { loesung: 5 }).join(), /Hilfe 1 nennt 5/);
  assert.deepEqual(pruefeHilfen(modul(['Zähle um 1 weiter.', '0 + 1 = ?', '0 + 1 = 1']), { loesung: 1 }), []);
  assert.deepEqual(pruefeHilfen(modul(['Schreibe 483 in die Tafel.', '4H 8Z 3E → bei Z steht ?', '4H 8Z 3E → bei Z steht 8']), { loesung: 8 }), [],
    'die 8 in 483 zählt nicht');
  // Jede Hilfe und jeder gezielte Satz ist kurz
  const lang = 'Zähle zuerst die Zehner und dann die Einer und schreibe dann alles zusammen in die Tafel, ganz ordentlich.';
  assert.match(pruefeHilfen(modul([lang, '40 + 7 = ?', '40 + 7 = 47']), a).join(), /länger als 90/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', '40 + 7 = 47'], [{ art: 'x', hinweis: lang }]), a).join(), /Satz zu x länger/);
  // Hilfe 1 und Hilfe 2 dürfen leer sein (null), die Lösung nicht (Entscheidung 58)
  assert.deepEqual(pruefeHilfen(modul([null, null, '40 + 7 = 47']), a), []);
  assert.deepEqual(pruefeHilfen(modul([null, '40 + 7 = ?', '40 + 7 = 47']), a), []);
  assert.deepEqual(pruefeHilfen(modul(['Zähle die Zehner.', null, '40 + 7 = 47']), a), []);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', null]), a).join(), /Lösung.*fehlt/);
  assert.match(pruefeHilfen(modul(['', '40 + 7 = ?', '40 + 7 = 47']), a).join(), /leerer Text statt null/);
  assert.match(pruefeHilfen(modul([null, '40 + 7', '40 + 7 = 47']), a).join(), /nicht offen/, 'eine Hilfe, die es gibt, folgt den Regeln');
  // Bei mehreren Lösungszahlen zählt jede einzeln
  const nb = { loesung: [400, 500] };
  assert.match(pruefeHilfen(modul(['Der kleinere Nachbar ist 400.', '400 < 483 < ?', '400 < 483 < 500']), nb).join(), /Hilfe 1 nennt 400/);
  assert.match(pruefeHilfen(modul(['Zähle Hunderter.', '400 < 483 < ?', '483 < 500']), nb).join(), /Lösung nennt 400 nicht/);
  assert.match(pruefeHilfen(modul(['Zähle Hunderter.', '? < 483 < ? und so', '400 < 483 < 500']), nb).join(), /nicht offen/);
});

test('pruefeDarstellung erkennt Verstöße', () => {
  const a = { loesung: [20, 30], n: 25 };
  const modul = (d) => ({ darstellung: () => ({ anweisung: 'Schreibe die Nachbarzehner.', zeile: [{ feld: 'a' }, { feld: 'b' }],
    eingabe: { felder: ['a', 'b'] }, ...d }), istRichtig: () => true });
  assert.deepEqual(pruefeDarstellung(modul({}), a), []);
  // Verb zuerst: ein Nomen am Anfang ist großgeschrieben, aber kein Verb der Liste
  assert.match(pruefeDarstellung(modul({ anweisung: 'Die Nachbarzehner schreiben.' }), a).join(), /Verb der Liste/);
  // Zahlenraum gilt für jedes Bild, auch ohne „da“
  assert.match(pruefeDarstellung(modul({ bildAlsHilfe: { typ: 'rechenstrich', start: 95, schritte: [10], beschriftet: [] } }), a).join(), /rechenstrich zu groß/);
  assert.match(pruefeDarstellung(modul({ bild: { typ: 'zahlkarten', zahlen: [5, 2000000] } }), a).join(), /zahlkarten zu groß/);
  assert.match(pruefeDarstellung(modul({ bild: { typ: 'stellenwerttafel', stellen: ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E'], ziffern: [] } }), a).join(), /stellenwerttafel zu groß/);
  // Ein Rechenstrich als Hilfebild beschriftet keine Zahl der Lösung
  assert.match(pruefeDarstellung(modul({ bildAlsHilfe: { typ: 'rechenstrich', start: 20, schritte: [10], beschriftet: [20] } }), a).join(), /beschriftet 20/);
  assert.deepEqual(pruefeDarstellung(modul({ bildAlsHilfe: { typ: 'rechenstrich', start: 20, schritte: [10], beschriftet: [25] } }), a), []);
});
