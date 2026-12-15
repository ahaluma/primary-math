import { test } from 'node:test';
import { plusminus, zerlegen, zufall, station, pruefe, hilfe, beispiel, knoepfe, pruefeDarstellung } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import assert from 'node:assert/strict';

test('Stationen: Stapel, Prüfer, Helfer, Beispiel und Darstellung', () => {
  assert.equal(plusminus.stufen.length, arten.plusminus.stufen.length, 'Stufen passen zum Wald');
  for (const m of [plusminus, zerlegen]) for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= m.stufen.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st);
    assert.equal(fr.length, 10, 'ein Stapel mit 10 Fragen');
    const texte = fr.map(m.text);
    assert.equal(new Set(texte).size, 10, 'keine Frage doppelt');
    for (const v of m.stufen[st - 1].varianten) {
      assert(fr.some((a) => a.variante === v), `Variante ${v} fehlt`);
      assert(!texte.includes(m.text(m.einfachste(st, v))), 'Beispiel ist keine der 10 Fragen');
    }
    for (const a of fr) {
      assert(pruefe(m, a, a.loesung).richtig, 'die Lösung, mit der gebaut wurde, ist richtig');
      assert.deepEqual(pruefeDarstellung(m, a), [], m.text(a));
      const [s1] = m.rechenweg(a);
      assert(!String(s1).endsWith(`= ${Array.isArray(a.loesung) ? a.loesung.join(' + ') : a.loesung}`), 'Hilfe 2 verrät nichts: ' + s1);
    }
  }
  // Plus und Minus: Schreibweisen, falsche Antworten, Denkfehler
  const a = { art: 'plusminus', a: 11, b: 9, op: '+', loesung: 20 };
  assert(pruefe(plusminus, a, ' 020 ').richtig, '„020“ gilt wie 20');
  assert.deepEqual(pruefe(plusminus, a, 10), { richtig: false, fehler: 'zehner_vergessen' });
  // Zerlegen: mehrere Lösungen, geprüft wird genau die gewählte
  const z14 = { art: 'zerlegen', variante: 'frei', ganz: 14, loesung: [9, 5] };
  for (const ok of [[9, 5], [7, 7], [1, 13], ['10', '4']]) assert(pruefe(zerlegen, z14, ok).richtig, `${ok} ist richtig`);
  assert.deepEqual(pruefe(zerlegen, z14, [6, 7]), { richtig: false, fehler: 'summe_falsch' });
  assert.deepEqual(pruefe(zerlegen, z14, [14, 0]), { richtig: false, fehler: 'null' });
});
