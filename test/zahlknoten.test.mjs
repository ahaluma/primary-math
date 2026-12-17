// Eigene Tests für die weiteren Knoten der Leitidee Zahl und Operation (Entscheidungen 92 ff.). Die Regeln des
// Leitfadens prüft test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall, station, pruefe, hilfe } from '../src/stationen.mjs';
import { SPIELBAR } from '../src/module.mjs';
import { ursacheVon } from '../src/ursachen.mjs';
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
