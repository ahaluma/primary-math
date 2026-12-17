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

// Rechengesetze und geschickt rechnen (Entscheidung 95)
import { rechengesetzeModul as rg } from '../src/knoten/rechengesetze.mjs';

test('Rechengesetze: Verbinden, Verteilen, Malkreuz, Konstanz, gegensinnig', () => {
  assert(SPIELBAR.includes('rechengesetze'));
  const auf = (stufe, variante, x) => ({ art: 'rechengesetze', stufe, variante, ...x,
    loesung: x.c !== undefined ? (x.op === '+' ? x.a + x.b + x.c : x.a * x.b * x.c) : x.op === '−' ? x.a - x.b : x.a * x.b });
  const weg = (x) => rg.rechenweg(x).map((m) => sage(m));
  assert.equal(weg(auf(1, 'verbinden_plus', { a: 27, b: 38, c: 13, op: '+' })).at(2), '27 + 13 + 38 = 40 + 38 = 78');
  assert.equal(weg(auf(1, 'verbinden_mal', { a: 4, b: 7, c: 25, op: '·' })).at(1), '4 · 25 = 100. 100 · 7 = ?');
  assert.equal(weg(auf(2, 'verteilen', { a: 8, b: 19, op: '·' })).at(2), '8 · 19 = 160 − 8 = 152');
  assert.equal(weg(auf(2, 'malkreuz', { a: 13, b: 14, op: '·' })).at(2), '13 · 14 = 100 + 40 + 30 + 12 = 182');
  assert.equal(weg(auf(3, 'konstanz', { a: 402, b: 198, op: '−' })).at(2), '402 − 198 = 404 − 200 = 204');
  assert.equal(weg(auf(3, 'gegensinnig', { a: 25, b: 36, op: '·' })).at(2), '25 · 36 = 100 · 9 = 900');
  const f = (x) => Object.fromEntries(rg.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(auf(1, 'verbinden_mal', { a: 2, b: 9, c: 5, op: '·' })), { plus_statt_mal: 16 });
  assert.deepEqual(f(auf(2, 'verteilen', { a: 8, b: 19, op: '·' })), { falsch_abgezogen: 159 });
  assert.deepEqual(f(auf(2, 'malkreuz', { a: 13, b: 14, op: '·' })), { teile_vergessen: 112 });
  assert.deepEqual(f(auf(3, 'konstanz', { a: 402, b: 198, op: '−' })), { falsche_richtung: 200 });
  assert.equal(ursacheVon('rechengesetze', 'konstanz', 'falsche_richtung'), 'ausgleich_richtung');
  // Jede Aufgabe aus dem Stapel ist ganzzahlig und lässt sich mit dem Gesetz rechnen
  for (let seed = 1; seed <= 30; seed++) for (const st of [1, 2, 3]) for (const a of station(rg, zufall(seed), st)) {
    assert([a.a, a.b, a.c ?? 1, a.loesung].every(Number.isInteger), rg.text(a));
    if (a.variante === 'verbinden_plus') assert.equal((a.a + a.c) % 10, 0, rg.text(a));
  }
});

// Runden und Überschlagen (Entscheidung 96)
import { rundenModul as ru, runde } from '../src/knoten/runden.mjs';

test('Runden: Zehner, Hunderter, Tausender, Überschlag bei allen vier Rechenarten', () => {
  assert(SPIELBAR.includes('runden'));
  assert.deepEqual([runde(345, 10), runde(344, 10), runde(350, 100), runde(349, 100), runde(45678, 1000)], [350, 340, 400, 300, 46000]);
  const n = (stufe, variante, z) => ({ art: 'runden', stufe, variante, n: z, loesung: runde(z, { zehner: 10, hunderter: 100, gross: 1000 }[variante]) });
  const weg = (x) => ru.rechenweg(x).map((m) => sage(m));
  assert.deepEqual(weg(n(1, 'zehner', 347)), ['Schau auf die Einer: Bei 0 bis 4 rundest du ab, bei 5 bis 9 auf.',
    '347 liegt zwischen 340 und 350. Bei den Einern steht 7. Also ?', '347 ≈ 350']);
  const f = (x) => Object.fromEntries(ru.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(n(1, 'zehner', 347)), { falsche_richtung: 340 });
  assert.deepEqual(f(n(1, 'hunderter', 347)), { falsche_richtung: 400, falsche_stelle: 350 });
  const plus = { art: 'runden', stufe: 2, variante: 'plus', a: 387, b: 412, op: '+', loesung: 800 };
  assert.equal(weg(plus).at(2), '387 + 412 ≈ 400 + 400 = 800');
  assert.deepEqual(f(plus), { genau_gerechnet: 799 });
  assert(ru.istRichtig(plus, '800') && !ru.istRichtig(plus, '799'));
  const geteilt = { art: 'runden', stufe: 3, variante: 'geteilt', a: 2830, b: 7, op: ':', loesung: 400 };
  assert.equal(weg(geteilt).at(2), '2830 : 7 ≈ 2800 : 7 = 400');
  // Ein Überschlag ist nie zufällig das genaue Ergebnis
  for (let seed = 1; seed <= 30; seed++) for (const st of [2, 3]) for (const a of station(ru, zufall(seed), st))
    if (a.a !== undefined && a.op !== ':') assert.notEqual(a.loesung, a.op === '+' ? a.a + a.b : a.op === '−' ? a.a - a.b : a.a * a.b, ru.text(a));
});

// Gerade, ungerade, Teiler (Entscheidung 97)
import { teilbarkeitModul as tb, teiler, aufgaben as tbAufgaben } from '../src/knoten/teilbarkeit.mjs';

test('Teilbarkeit: gerade, ungerade, Zweierschritte, Quadratzahlen, Vielfache, Quersumme, Teiler', () => {
  assert(SPIELBAR.includes('teilbarkeit'));
  const l = (stufe, variante, x) => tb.einfachste(stufe, variante) && tbAufgaben(stufe, variante).find((y) => y.n === x.n && y.d === x.d)?.loesung;
  assert.equal(l(1, 'gerade', { n: 7 }), 8);
  assert.equal(l(1, 'gerade', { n: 8 }), 10);
  assert.equal(l(1, 'ungerade', { n: 7 }), 9);
  assert.equal(l(2, 'quadrat', { n: 30 }), 36);
  assert.equal(l(2, 'quadrat', { n: 36 }), 49, 'nach einer Quadratzahl die nächste');
  assert.equal(l(3, 'vielfaches', { n: 41, d: 6 }), 42);
  assert.equal(l(3, 'quersumme', { n: 345 }), 12);
  assert.deepEqual(teiler(12), [1, 2, 3, 4, 6, 12]);
  assert.equal(l(3, 'teiler', { n: 12 }), 6);
  const auf = (stufe, variante, x) => ({ art: 'teilbarkeit', stufe, variante, ...x, loesung: l(stufe, variante, x) });
  const f = (x) => Object.fromEntries(tb.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(auf(1, 'ungerade', { n: 7 })), { nachfolger: 8, die_zahl_selbst: 7 });
  assert.deepEqual(f(auf(2, 'quadrat', { n: 30 })), { verdoppelt: 12 });
  assert.equal(sage(tb.rechenweg(auf(3, 'teiler', { n: 12 })).at(2)), 'Teiler: 1, 2, 3, 4, 6, 12. Das sind 6');
  assert.equal(ursacheVon('teilbarkeit', 'zweier', 'um_eins'), 'um_eins');
  // Klasse 1 bleibt bis 20
  for (const v of ['gerade', 'ungerade', 'zweier']) assert(tbAufgaben(1, v).every((x) => x.loesung <= 20), v);
});

// Schriftlich addieren und subtrahieren (Entscheidung 98)
import { schriftlichPlusModul as sp, schriftlichMinusModul as sm, spalten } from '../src/knoten/schriftlich.mjs';

test('Schriftlich: Spalten von rechts, Übertrag, Entbündeln, über Nullen', () => {
  assert(SPIELBAR.includes('schriftlichPlus') && SPIELBAR.includes('schriftlichMinus'));
  assert.deepEqual(spalten([347, 285], false).map((s) => [s.schreibe, s.neu]), [[2, 1], [3, 1], [6, 0]]);
  assert.deepEqual(spalten([632, 285], true).map((s) => [s.schreibe, s.entbuendelt]), [[7, true], [4, true], [3, false]]);
  assert.deepEqual(spalten([4003, 1257], true).map((s) => s.schreibe), [6, 4, 7, 2], '4003 − 1257 = 2746');
  const auf = (m, stufe, variante, zahlen) => ({ art: m.art, stufe, variante, zahlen,
    loesung: m === sm ? zahlen[0] - zahlen[1] : zahlen.reduce((s, z) => s + z, 0) });
  const weg = (x, m) => m.rechenweg(x).map((y) => sage(y));
  assert.equal(weg(auf(sp, 2, 'mit', [347, 285]), sp).at(1), 'Einer: 7 + 5 = 12. Schreibe 2, merke 1. Zehner: 4 + 8 + 1 = ?');
  assert.equal(weg(auf(sm, 2, 'mit', [632, 285]), sm).at(1), 'Einer: 1 Zehner entbündeln, 12 − 5 = 7. Zehner: 1 Hunderter entbündeln, 12 − 8 = ?');
  const f = (x, m) => Object.fromEntries(m.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(auf(sp, 2, 'mit', [347, 285]), sp), { ohne_uebertrag: 522 });
  assert.deepEqual(f(auf(sm, 2, 'mit', [632, 285]), sm), { kleiner_von_groesser: 453, nicht_verringert: 457 });
  assert.equal(ursacheVon('schriftlichPlus', 'mit', 'ohne_uebertrag'), 'uebertrag');
  // Jede Stufe zeigt ihr Verfahren: ohne Übertrag wirklich ohne, mit wirklich mit, über Nullen wirklich über eine Null
  for (let seed = 1; seed <= 20; seed++) {
    for (const a of station(sp, zufall(seed), 1)) assert(spalten(a.zahlen, false).every((s) => s.neu === 0), sp.text(a));
    for (const a of station(sp, zufall(seed), 2)) assert(spalten(a.zahlen, false).some((s) => s.neu > 0), sp.text(a));
    for (const a of station(sm, zufall(seed), 2)) assert(spalten(a.zahlen, true).some((s) => s.entbuendelt), sm.text(a));
    for (const a of station(sm, zufall(seed), 3)) assert(String(a.zahlen[0]).slice(1).includes('0'), sm.text(a));
  }
});

// Schriftlich multiplizieren und dividieren (Entscheidung 99)
import { schriftlichMalModul as smal, schriftlichGeteiltModul as sget, malSchritte, teilSchritte } from '../src/knoten/schriftlichmal.mjs';

test('Schriftlich Mal und Geteilt: Schritte, Übertrag, Verschieben, Null im Ergebnis, Rest', () => {
  assert(SPIELBAR.includes('schriftlichMal') && SPIELBAR.includes('schriftlichGeteilt'));
  assert.deepEqual(malSchritte(347, 6).map((s) => [s.schreibe, s.neu]), [[2, 4], [8, 2], [0, 2]], '347 · 6 = 2082');
  assert.deepEqual(teilSchritte(852, 4).map((s) => [s.teil, s.q, s.rest]), [[8, 2, 0], [5, 1, 1], [12, 3, 0]]);
  assert.deepEqual(teilSchritte(824, 4).map((s) => s.q), [2, 0, 6], 'die Null im Ergebnis');
  assert.deepEqual(teilSchritte(1188, 7).map((s) => s.q), [1, 6, 9]);
  const mal = (variante, a, b) => ({ art: 'schriftlichMal', stufe: variante === 'einstellig' ? 1 : 2, variante, a, b, loesung: a * b });
  const weg = (m, x) => m.rechenweg(x).map((y) => sage(y));
  assert.equal(weg(smal, mal('einstellig', 347, 6)).at(1), '6 · 7 = 42. Schreibe 2, merke 4. 6 · 4 + 4 = ?');
  assert.equal(weg(smal, mal('zweistellig', 347, 26)).at(2), '347 · 26 = 6940 + 2082 = 9022');
  const f = (m, x) => Object.fromEntries(m.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(smal, mal('einstellig', 347, 6)), { ohne_uebertrag: 1842 });
  assert.deepEqual(f(smal, mal('zweistellig', 347, 26)), { nicht_verschoben: 2776 });
  const get = { art: 'schriftlichGeteilt', stufe: 1, variante: 'ohne_rest', n: 824, d: 4, loesung: 206 };
  assert.deepEqual(f(sget, get), { null_vergessen: 26 });
  assert.equal(ursacheVon('schriftlichGeteilt', 'ohne_rest', 'null_vergessen'), 'null_platzhalter');
  const rest = { art: 'schriftlichGeteilt', stufe: 2, variante: 'mit_rest', n: 853, d: 4, loesung: [213, 1] };
  assert(sget.istRichtig(rest, ['213', '1']) && !sget.istRichtig(rest, ['212', '5']));
  assert.equal(weg(sget, rest).at(2), '853 : 4 = 213 R 1');
});

// Zahlenstrahl (Entscheidung 100)
import { zahlenstrahlModul as zs, aufgaben as zsAufgaben } from '../src/knoten/zahlenstrahl.mjs';

test('Zahlenstrahl: Pfeil nie auf einem beschrifteten Strich, Schritt erkennen, Zahlenraum je Stufe', () => {
  assert(SPIELBAR.includes('zahlenstrahl'));
  for (let st = 1; st <= 5; st++) for (const v of zs.stufen[st - 1].varianten) for (const a of zsAufgaben(st, v)) {
    const b = zs.darstellung(a).bild;
    assert(!b.beschriftet.includes(a.loesung), `${zs.text(a)}: Lösung steht nicht am Strich`);
    assert(b.start + b.anzahl * b.schritt <= zs.stufen[st - 1].max, zs.text(a));
  }
  const x = { art: 'zahlenstrahl', stufe: 3, variante: 'zehner', start: 300, schritt: 10, anzahl: 20, L: 10, i: 6, loesung: 360 };
  assert.deepEqual(zs.rechenweg(x).map((m) => sage(m)).slice(1), ['Ein Schritt ist 10. Von 400 aus 4 Schritte zurück: 400 − 40 = ?', '400 − 40 = 360']);
  assert.deepEqual(Object.fromEntries(zs.fehler(x).map((y) => [y.art, y.wert])), { strich_als_eins: 396, um_eins: 350 });
  assert.equal(ursacheVon('zahlenstrahl', 'zehner', 'um_eins'), 'um_eins');
});

// Zahlenmauern (Entscheidung 101)
import { mauernModul as mm, mauer } from '../src/knoten/mauern.mjs';

test('Zahlenmauern: Steine addieren nach oben, rückwärts nach unten, Reihe für Reihe', () => {
  assert(SPIELBAR.includes('mauern'));
  assert.deepEqual(mauer([2, 3, 1]), [[2, 3, 1], [5, 4], [9]]);
  const auf = (stufe, variante, unten, k = 0) => { const x = { art: 'mauern', stufe, variante, unten, k }; return { ...x, loesung: mm.einfachste(stufe, variante) && mm.istRichtig && null }; };
  const mit = (x) => { for (let l = 0; l <= 1000; l++) if (mm.istRichtig(x, String(l))) return { ...x, loesung: l }; return x; };
  const unten = mit(auf(1, 'unten', [5, 2, 1], 1));
  assert.equal(unten.loesung, 2);
  assert.deepEqual(mm.darstellung(unten).bild.reihen, [[5, '?', 1], [7, 3], [10]]);
  assert.deepEqual(Object.fromEntries(mm.fehler(unten).map((y) => [y.art, y.wert])), { plus_statt_minus: 12 });
  const mitte = mit(auf(3, 'mitte', [5, 10, 6], 1));
  assert.deepEqual(mm.darstellung(mitte).bild.reihen, [[null, null, null], [15, '?'], [31]]);
  assert.equal(mitte.loesung, 16);
  const oben = mit(auf(4, 'oben', [20, 30, 25, 40]));
  assert.equal(oben.loesung, 225);
  assert.equal(sage(mm.rechenweg(oben)[1]), 'Reihe 2: 50, 55, 65. Reihe 3: 105, 120. Oben: ?');
  // Klasse 1 bleibt bis 20, oben steht nie mehr als der Zahlenraum
  for (let seed = 1; seed <= 20; seed++) for (const a of station(mm, zufall(seed), 1)) assert(mauer(a.unten).at(-1)[0] <= 20, mm.text(a));
});

// Muster und Folgen (Entscheidung 102)
import { musterModul as mu } from '../src/knoten/muster.mjs';

test('Muster und Folgen: Wiederholung, Päckchen, gleiche, abwechselnde, wachsende Schritte, mal', () => {
  assert(SPIELBAR.includes('muster'));
  const b = (st, v) => mu.einfachste(st, v);
  assert.deepEqual([b(1, 'abc').loesung, b(2, 'plus').loesung, b(3, 'minus').loesung, b(4, 'wachsend').loesung, b(5, 'mal').loesung], [3, 9, 25, 16, 100000]);
  assert.deepEqual(mu.darstellung(b(4, 'abwechselnd')).bild, { typ: 'zahlkarten', zahlen: [10, 11, 21, 22, 32] });
  assert.deepEqual(mu.darstellung(b(2, 'plus')).bild.zeilen, [[1, '+', 5, 6], [2, '+', 5, 7], [3, '+', 5, 8]]);
  const f = (x) => Object.fromEntries(mu.fehler(x).map((y) => [y.art, y.wert]));
  assert.deepEqual(f(b(2, 'plus')), { abgeschrieben: 8 });
  assert.deepEqual(f(b(4, 'wachsend')), { gleicher_schritt: 15 });
  assert.deepEqual(f(b(5, 'mal')), { plus_statt_mal: 19000 });
  // Klasse 1 bleibt bis 20, jede Folge im Zahlenraum ihrer Stufe
  for (let seed = 1; seed <= 20; seed++) for (let st = 1; st <= 5; st++) for (const a of station(mu, zufall(seed), st))
    assert(a.loesung >= 0 && a.loesung <= mu.stufen[st - 1].max, mu.text(a));
});
