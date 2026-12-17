// Eigene Tests für die Knoten „Kleines Einmaleins“ und „Geteilt und Rest“ (Entscheidung 90). Die Regeln des
// Leitfadens prüft test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { einmaleinsModul as m, EINMALEINS, paare, ableitung } from '../src/knoten/einmaleins.mjs';
import { teilenModul as t, TEILEN, aufgaben } from '../src/knoten/teilen.mjs';
import { zufall, station, pruefe, hilfe } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon } from '../src/ursachen.mjs';
import { SPIELBAR } from '../src/module.mjs';
import { sage } from '../src/sprache/index.mjs';

const zeile = (mod, a) => mod.darstellung(a).zeile.map((x) => (x.feld ? '☐' : x.zahl ?? sage(x.zeichen))).join(' ');
const stapel = (mod, st, n = 40) => Array.from({ length: n }, (_, i) => station(mod, zufall(i * 13 + st), st)).flat();

test('Einmaleins und Teilen: Stufen passen zum Wald, beide sind spielbar', () => {
  for (const [mod, stufen] of [[m, EINMALEINS], [t, TEILEN]]) {
    assert.deepEqual(stufen.map((s) => s.klasse), arten[mod.art].stufen.map((s) => s.klasse));
    assert(SPIELBAR.includes(mod.art));
  }
  assert(kanten.some((k) => k.join() === 'einmaleins,2,teilen,1'), 'Teilen S1 braucht die Kernaufgaben');
  assert(kanten.some((k) => k.join() === 'einmaleins,4,teilen,2'), 'Umkehraufgaben auswendig brauchen das ganze Einmaleins');
  assert.equal(arten.teilen.stufen[1].text, 'Umkehraufgaben des Einmaleins auswendig');
});

test('Einmaleins: Zeile a · b = ☐, Zahlen je Stufe, nichts Leeres', () => {
  for (let st = 1; st <= 4; st++) for (const a of stapel(m, st)) {
    assert.equal(zeile(m, a), `${a.a} · ${a.b} = ☐`);
    assert.equal(a.loesung, a.a * a.b);
    if (st === 1) assert(a.a >= 2 && a.a <= 5 && a.b >= 2 && a.b <= 9, `Stufe 1: ${a.a} · ${a.b}`);
    if (st === 2) assert(a.variante === 'kern' ? [1, 2, 5, 10].includes(a.a) : [2, 5, 10].includes(a.b), `Stufe 2: ${a.a} · ${a.b}`);
    if (st === 3) assert(![1, 2, 5, 10].includes(a.a) && ![1, 2, 5, 10].includes(a.b), `Stufe 3 ist keine Kernaufgabe: ${a.a} · ${a.b}`);
    if (st === 4 && a.variante === 'quadrat') assert.equal(a.a, a.b);
  }
  // Das Punktefeld steht auf Stufe 1 in der Frage, sonst kommt es erst mit Hilfe 2
  const pf = m.einfachste(1, 'punktefeld');
  assert.deepEqual(m.darstellung(pf).bild, { typ: 'punktefeld', reihen: 2, spalten: 3 });
  assert.equal(m.darstellung(m.einfachste(3, 'nachbar')).bild, null);
});

test('Einmaleins: Rechenwege über die Kernaufgaben', () => {
  const auf = (stufe, variante, a, b) => ({ art: 'einmaleins', stufe, variante, a, b, loesung: a * b });
  assert.equal(hilfe(m, auf(3, 'nachbar', 6, 7), 2), '5 · 7 = 35. 35 + 7 = ?');
  assert.equal(hilfe(m, auf(3, 'nachbar', 9, 7), 3), '9 · 7 = 70 − 7 = 63');
  assert.equal(hilfe(m, auf(3, 'zwei', 7, 8), 2), '5 · 8 = 40 und 2 · 8 = 16. 40 + 16 = ?');
  assert.equal(hilfe(m, auf(3, 'zwei', 8, 7), 3), '8 · 7 = 70 − 14 = 56');
  assert.equal(hilfe(m, auf(3, 'zwei', 4, 6), 2), '2 · 6 = 12. Das Doppelte: 12 + 12 = ?');
  assert.equal(hilfe(m, auf(2, 'kern', 5, 7), 2), '10 · 7 = 70. Die Hälfte davon ist ?');
  assert.equal(hilfe(m, auf(2, 'kern', 10, 7), 3), '10 · 7 = 7Z = 70');
  assert.equal(hilfe(m, auf(2, 'tausch', 7, 5), 3), '7 · 5 = 5 · 7 = 35');
  assert.equal(hilfe(m, auf(1, 'punktefeld', 4, 3), 2), '3, 6, 9, ?');
  assert.equal(hilfe(m, auf(1, 'plus', 4, 3), 3), '4 · 3 = 3 + 3 + 3 + 3 = 12');
  assert.deepEqual(ableitung(6, 7), { form: 'nachbar', k: 5, kb: 35, plus: true });
});

test('Einmaleins: Denkfehler und Falle „Reihe daneben“', () => {
  const a = { art: 'einmaleins', stufe: 3, variante: 'nachbar', a: 6, b: 7, loesung: 42 };
  assert.equal(pruefe(m, a, '13').fehler, 'plus_statt_mal');
  assert.equal(pruefe(m, a, '35').fehler, 'reihe_daneben');
  assert.equal(pruefe(m, a, '49').fehler, 'reihe_daneben');
  assert.deepEqual(m.fallen(a), ['reihe_daneben']);
  assert.equal(m.vormachen(a, 'reihe_daneben'), 35);
  assert.equal(ursacheVon('einmaleins', 'punktefeld', 'um_eins'), 'um_eins');
  // Genug verschiedene Aufgaben, auch wenn eine Variante fast den ganzen Stapel füllt (Gewicht 3 gegen 1)
  for (let st = 1; st <= 4; st++) for (const v of EINMALEINS[st - 1].varianten)
    assert(new Set(paare(st, v).map(([x, y]) => x * y)).size >= 7, `Stufe ${st} ${v}`);
});

test('Teilen: Zeile, Zahlenraum und Prüfer je Stufe', () => {
  for (let st = 1; st <= 4; st++) for (const a of stapel(t, st)) {
    const [q, r] = [a.loesung].flat();
    if (st === 3) {
      assert.equal(zeile(t, a), `${a.n} : ${a.d} = ☐ R ☐`);
      assert(r >= 1 && r < a.d, `Rest kleiner als der Teiler: ${a.n} : ${a.d}`);
      assert.equal(q * a.d + r, a.n);
    } else {
      assert.equal(zeile(t, a), `${a.n} : ${a.d} = ☐`);
      assert.equal(q * a.d, a.n);
    }
    if (st === 1) assert([2, 5, 10].includes(a.d), 'Stufe 1 nur mit den Kernzahlen');
    if (st === 4) assert(a.n >= 1000 && a.n <= 1000000 && a.d <= 9);
  }
  const rest = { art: 'teilen', stufe: 3, variante: 'rest', n: 45, d: 7, loesung: [6, 3] };
  assert(t.istRichtig(rest, ['6', '3']));
  assert(!t.istRichtig(rest, ['5', '10']), 'der Rest muss kleiner als der Teiler sein');
  assert.equal(pruefe(t, rest, ['5', '10']).fehler, 'rest_zu_gross');
  assert.equal(hilfe(t, rest, 2), '6 · 7 = 42, 7 · 7 = 49 ist zu viel. 45 − 42 = ?');
  assert.equal(hilfe(t, rest, 3), '45 : 7 = 6 R 3');
});

test('Teilen: große Zahlen, Nullen und Zerlegen', () => {
  const nullen = { art: 'teilen', stufe: 4, variante: 'nullen', n: 3500, d: 7, loesung: 500 };
  assert.equal(hilfe(t, nullen, 3), '35 : 7 = 5, also 3500 : 7 = 500');
  assert.equal(pruefe(t, nullen, '50').fehler, 'nullen');
  assert.equal(ursacheVon('teilen', 'nullen', 'nullen'), 'null_platzhalter');
  const zl = { art: 'teilen', stufe: 4, variante: 'zerlegen', n: 4800, d: 4, loesung: 1200 };
  assert.equal(hilfe(t, zl, 3), '4800 : 4 = 1000 + 200 = 1200');
  // Ohne Nullen bleibt keine Null übrig: nicht 4000 : 5 (40 : 5)
  for (const x of aufgaben(4, 'nullen')) assert((x.n / (x.q % 1000 ? 100 : 1000)) % 10 !== 0, `${x.n} : ${x.d}`);
});
