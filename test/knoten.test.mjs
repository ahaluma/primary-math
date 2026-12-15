// Regeln des Leitfadens (docs/leitfaden.md) für jeden Knoten unter src/knoten/, ohne dass ein neuer Knoten
// eigene Tests dafür schreiben muss: Jede Datei dort wird geladen, jedes Modul (ein Objekt mit art, stufen und
// rechenweg) wird mit Stapeln aus allen Stufen geprüft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { zufall, station, pruefe, beispiel, pruefeDarstellung, pruefeHilfen, plusminus } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { istMeldung } from '../src/sprache/index.mjs';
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
    assert.ok(['eingabe', 'auswahl'].includes(m.antwortart), 'Antwortart eingabe oder auswahl');
    for (let st = 1; st <= m.stufen.length; st++) {
      assert.equal(m.stufen[st - 1].klasse, arten[m.art].stufen[st - 1].klasse, `Klasse von Stufe ${st}`);
      for (const v of m.stufen[st - 1].varianten) {
        const b = beispiel(m, st, v);
        assert.ok(pruefe(m, b.aufgabe, b.loesung).richtig, `Beispiel ${st} ${v} ist lösbar`);
        assert.deepEqual([...pruefeDarstellung(m, b.aufgabe), ...pruefeHilfen(m, b.aufgabe)], [], `Beispiel ${st} ${v}`);
      }
      for (let seed = 1; seed <= 20; seed++) for (const a of station(m, zufall(seed * 100 + st), st)) {
        const name = `${m.art} Stufe ${st}: ${m.text(a)}`;
        assert.ok(pruefe(m, a, a.loesung).richtig, `Baulösung richtig: ${name}`);
        assert.deepEqual([...pruefeDarstellung(m, a), ...pruefeHilfen(m, a)], [], name);
        for (const f of m.fehler(a)) assert.ok(!f.trifft(a.loesung), `Denkfehler ${f.art} trifft die Lösung: ${name}`);
        for (const x of [...meldungen(m.darstellung(a)), ...meldungen(m.rechenweg(a)), ...meldungen(m.fehler(a))])
          assert.ok(de.texte[x.id], `Text für ${x.id} fehlt`);
      }
    }
  });
}

test('pruefeHilfen erkennt Verstöße', () => {
  // Der Entwurf Plus und Minus hat noch zwei Schritte statt drei
  assert.match(pruefeHilfen(plusminus, { art: 'plusminus', a: 11, b: 9, op: '+', loesung: 20 }).join(), /2 statt 3/);
  const modul = (schritte, fehler = []) => ({ rechenweg: () => schritte, fehler: () => fehler });
  const a = { loesung: 47 };
  assert.deepEqual(pruefeHilfen(modul(['Zähle die Zehner.', '4Z = 40. 40 + 7 = ?', '40 + 7 = 47']), a), []);
  assert.match(pruefeHilfen(modul(['Es sind 47.', '40 + 7 = ?', '40 + 7 = 47']), a).join(), /Hilfe 1 nennt/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7', '40 + 7 = 47']), a).join(), /nicht offen/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', 'Also 47 ist es']), a).join(), /endet nicht/);
  assert.match(pruefeHilfen(modul(['Zähle.', '4 Z 7 E = ?', '40 + 7 = 47']), a).join(), /getrennt/);
  assert.match(pruefeHilfen(modul(['Zähle.', '40 + 7 = ?', '40 + 7 = 47'], [{ art: 'x', hinweis: '' }]), a).join(), /ohne Satz/);
});
