// Eigene Tests für die weiteren Knoten der Leitidee Zahl und Operation (Entscheidungen 92 ff.). Die Regeln des
// Leitfadens prüft test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall, station, pruefe, hilfe } from '../src/stationen.mjs';
import { SPIELBAR } from '../src/module.mjs';
import { ursacheVon } from '../src/ursachen.mjs';
import { sage } from '../src/sprache/index.mjs';
import { grosseseinsModul as ge } from '../src/knoten/grosseseins.mjs';

const stapel = (mod, st, n = 30) => Array.from({ length: n }, (_, i) => station(mod, zufall(i * 17 + st), st)).flat();

test('Großes Einmaleins: spielbar, Zahlenraum je Stufe, Rechenwege', () => {
  assert(SPIELBAR.includes('grosseseins'));
  for (let st = 1; st <= 3; st++) for (const a of stapel(ge, st)) {
    assert(a.loesung <= ge.stufen[st - 1].max && Number.isInteger(a.loesung), `${a.a} ${a.b}`);
    if (st === 2) assert([a.a, a.b].some((x) => x >= 12 && x <= 19), 'großes Einmaleins: ein Faktor 12 bis 19');
  }
  const auf = (stufe, variante, a, b, geteilt = false) => ({ art: 'grosseseins', stufe, variante, a, b, geteilt, loesung: geteilt ? a / b : a * b });
  assert.equal(hilfe(ge, auf(2, 'zerlegen', 13, 7), 2), '10 · 7 = 70, 3 · 7 = 21. 70 + 21 = ?');
  assert.equal(pruefe(ge, auf(2, 'zerlegen', 13, 7), '73').fehler, 'einer_vergessen');
  assert.equal(hilfe(ge, auf(3, 'mal', 50, 400), 3), '5 · 4 = 20, also 50 · 400 = 20 000');
  assert.equal(hilfe(ge, auf(3, 'geteilt', 2400, 40, true), 3), '2400 : 40 = 240 : 4 = 60');
  assert.equal(pruefe(ge, auf(3, 'mal', 50, 400), '2000').fehler, 'nullen');
  assert.equal(ursacheVon('grosseseins', 'mal', 'nullen'), 'null_platzhalter');
});

// Halbschriftlich rechnen (Entscheidung 93)
import { halbschriftlichModul as hs } from '../src/knoten/halbschriftlich.mjs';

test('Halbschriftlich: Schritte, Hilfsaufgabe, Zerlegen beim Mal und Geteilt', () => {
  assert(SPIELBAR.includes('halbschriftlich'));
  const auf = (stufe, variante, a, b, op, extra = {}) => ({ art: 'halbschriftlich', stufe, variante, a, b, op, ...extra,
    loesung: { '+': a + b, '−': a - b, '·': a * b, ':': a / b }[op] });
  const weg = (x) => hs.rechenweg(x).map((m) => sage(m));
  assert.deepEqual(weg(auf(1, 'plus', 47, 38, '+')), ['Zerlege 38 in 30 und 8. Rechne Schritt für Schritt.', '47 + 30 = 77. 77 + 8 = ?', '47 + 30 + 8 = 85']);
  assert.equal(weg(auf(2, 'minus', 632, 285, '−')).at(1), '632 − 200 = 432. 432 − 80 = 352. 352 − 5 = ?');
  assert.equal(weg(auf(1, 'hilfsaufgabe', 47, 29, '+', { rund: 30, k: 1 })).at(2), '47 + 29 = 47 + 30 − 1 = 76');
  assert.equal(weg(auf(3, 'mal', 7, 34, '·')).at(2), '7 · 34 = 210 + 28 = 238');
  assert.equal(weg(auf(3, 'geteilt', 96, 4, ':')).at(1), '80 : 4 = 20, 16 : 4 = 4. Zusammen?');
  // Die Denkfehler mit ihren falschen Antworten
  const f = (x) => Object.fromEntries(hs.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(auf(1, 'plus', 47, 38, '+')), { ohne_uebertrag: 75 });
  assert.deepEqual(f(auf(1, 'minus', 83, 47, '−')), { kleiner_von_groesser: 44 });
  assert.deepEqual(f(auf(1, 'hilfsaufgabe', 47, 29, '+', { rund: 30, k: 1 })), { falsche_richtung: 78 });
  assert.deepEqual(f(auf(3, 'mal', 7, 34, '·')), { einer_vergessen: 214 });
  assert.deepEqual(f(auf(3, 'geteilt', 96, 4, ':')), { teil_vergessen: 20 });
  assert.equal(ursacheVon('halbschriftlich', 'plus', 'ohne_uebertrag'), 'uebertrag');
  // Jede Plus- und Minusaufgabe bis 1000 hat einen Übergang, sonst zeigt sie den Weg nicht
  for (let seed = 1; seed <= 30; seed++) for (const st of [1, 2]) for (const a of station(hs, zufall(seed), st))
    if (a.variante !== 'hilfsaufgabe') assert(hs.fehler(a).length, `${hs.text(a)} hat einen Übergang`);
});
