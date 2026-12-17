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
    assert(a.variante === 'formen' ? mu.istRichtig(a, a.loesung) : a.loesung >= 0 && a.loesung <= mu.stufen[st - 1].max, mu.text(a));
});

// Größen (Entscheidung 103): sechs Knoten mit einer gemeinsamen Maschine
import { laengenModul as lae, massenModul as mas, hohlmasseModul as hm, kommaModul as ko, zeitspannenModul as zsp, bruecheModul as br } from '../src/knoten/groessen.mjs';

test('Größen: umrechnen, Komma, Dauer über Mitternacht, Bruchteile, Balkenwaage', () => {
  for (const art of ['laengen', 'massen', 'hohlmasse', 'komma', 'zeitspannen', 'brueche']) assert(SPIELBAR.includes(art), art);
  const zeile = (m, a) => m.darstellung(a).zeile.map((t) => (t.feld ? '☐' : t.zahl !== undefined ? String(t.zahl) : sage(t.zeichen))).join(' ');
  const weg = (m, a) => m.rechenweg(a).map((x) => (x ? sage(x) : null));
  const f = (m, a) => Object.fromEntries(m.fehler(a).map((y) => [y.art, y.wert]));
  // Ein Beispiel gibt es nur, wo es etwas zeigt: Rechnen mit gleichen Einheiten (Klasse 1) hat keins
  assert.equal(lae.einfachste(1, 'plus'), null);
  const gem = lae.einfachste(2, 'gemischt');
  assert.equal(zeile(lae, gem), '1 m 5 cm = ☐ cm');
  assert.deepEqual(weg(lae, gem), ['1 m = 100 cm. Rechne um und zähle dazu.', '100 + 5 = ?', '1 m = 100 cm. 100 + 5 = 105']);
  assert.deepEqual(f(lae, gem), { rest_vergessen: 100, falscher_faktor: 15 });
  // Klasse 1 rechnet nur mit Metern bis 20, ohne Hilfe 2
  for (let seed = 1; seed <= 10; seed++) for (const a of station(lae, zufall(seed), 1)) {
    assert(a.loesung <= 20 && a.form === 'rechnen', lae.text(a));
    assert.equal(lae.rechenweg(a)[1], null);
  }
  // Komma: 1,25 kg = 1250 g; wer nur die Ziffern abschreibt, kommt auf 125
  const kg = ko.aufgabe(zufall(1), 1250, 2, 'kilogramm');
  assert.equal(zeile(ko, kg), '1.25 kg = ☐ g');
  assert.deepEqual(f(ko, kg), { nur_ziffern: 125 });
  assert.equal(ursacheVon('komma', 'kilogramm', 'nur_ziffern'), 'umrechnung');
  const ct = ko.aufgabe(zufall(1), [3, 45], 1, 'in_euro');
  assert.equal(zeile(ko, ct), '345 ct = ☐ , ☐ €');
  assert(ko.istRichtig(ct, ['3', '45']) && !ko.istRichtig(ct, ['34', '5']));
  assert.equal(weg(ko, ct)[2], '345 ct = 3 € 45 ct, also 3,45');
  // Zeit: 90 min = 1 h 30 min, nicht 0 h 90 min; über Mitternacht in zwei Teilen
  const z = zsp.aufgabe(zufall(1), [1, 30], 2, 'zerlegen');
  assert.equal(zeile(zsp, z), '90 min = ☐ h ☐ min');
  assert.equal(zsp.fehler(z)[0].art, 'als_hundert');
  assert.equal(zsp.fehler(z)[0].trifft(['0', '90']), true);
  const nacht = zsp.einfachste(3, 'mitternacht');
  assert.equal(zeile(zsp, nacht), 'von 18 Uhr bis 1 Uhr = ☐ h');
  assert.deepEqual([nacht.loesung, f(zsp, nacht)], [7, { falsch_herum: 17 }]);
  // Brüche: ¾ von 1 h = 45 min über 60 : 4
  const dv = br.aufgabe(zufall(1), 45, 2, 'groessen');
  assert.equal(zeile(br, dv), '¾ von 1 h = ☐ min');
  assert.deepEqual(weg(br, dv), ['1 h = 60 min. Teile in 4 gleiche Teile, nimm 3 davon.', '60 : 4 = ?', '60 : 4 = 15, 15 · 3 = 45']);
  assert.deepEqual(f(br, dv), { nur_ein_teil: 15 });
  assert.equal(sage(br.darstellung(br.einfachste(3, 'zehntel')).zeile[0].zeichen), '¹⁄₁₀ von');
  // Hohlmaße: Gläser füllen
  const gl = hm.einfachste(1, 'fuellen');
  assert.deepEqual([zeile(hm, gl), gl.loesung], ['1 l : 100 ml = ☐', 10]);
  // Balkenwaage: links und rechts gleich viel
  const w = mas.einfachste(1, 'waage');
  assert.deepEqual(mas.darstellung(w).bild, { typ: 'waage', links: [5, 3], rechts: [2, '?'] });
  assert.deepEqual([w.loesung, f(mas, w)], [6, { nur_eine_seite: 8 }]);
  // Jede Aufgabe bleibt im Zahlenraum ihrer Stufe
  for (const m of [lae, mas, hm, ko, zsp, br]) for (let seed = 1; seed <= 5; seed++) for (let st = 1; st <= m.stufen.length; st++)
    for (const a of station(m, zufall(seed), st)) for (const n of [a.loesung].flat().filter(Number.isInteger)) assert(n >= 0 && n <= m.stufen[st - 1].max, `${m.art} ${m.text(a)}`);
});

// Auswahl (Entscheidung 104): nur, wo die Antwort keine Zahl ist
import { pruefeDarstellung } from '../src/stationen.mjs';

test('Bruchteile vergleichen: Auswahl mit < und >, nie mit Zahlen', () => {
  const a = br.aufgabe(zufall(1), '>', 3, 'vergleichen');
  const d = br.darstellung(a);
  assert.equal(d.eingabe.art, 'auswahl');
  assert.deepEqual(d.eingabe.optionen.map((o) => sage(o.text)), ['<', '>']);
  assert(br.istRichtig(a, '>') && !br.istRichtig(a, '<'));
  const b = br.aufgabe(zufall(2), '<', 3, 'vergleichen');
  const v = { ...b, ...{ zeile: b.zeile } };
  assert.deepEqual(pruefeDarstellung(br, v), []);
  // ¼ und ¹⁄₁₀: wer nur die Nenner vergleicht, sagt <
  const nenner = br._alle(3, 'vergleichen').liste.find((x) => x.p.z1 === 1 && x.p.n1 === 4 && x.p.z2 === 1 && x.p.n2 === 10);
  assert.equal(nenner.loesung, '>');
  assert.deepEqual(br.fehler(nenner).map((f) => [f.art, f.wert]), [['nenner_verglichen', '<']]);
  assert.deepEqual(br.rechenweg(nenner).map((m) => sage(m)), ['Nimm von beiden den Teil von 1 m = 100 cm.',
    '¼ von 100 cm = 25 cm. ¹⁄₁₀ von 100 cm = ?', '25 cm > 10 cm, also >']);
  // Eine Auswahl mit einer Zahl als Antwort fällt durch
  const falsch = { ...br, darstellung: (x) => ({ ...br.darstellung(x), eingabe: { art: 'auswahl', felder: ['wahl'], optionen: [{ wert: '3', text: 'drei' }, { wert: '>', text: '>' }] } }) };
  assert(pruefeDarstellung(falsch, a).includes('Auswahl mit einer Zahl als Antwort'));
});

// Geld und Uhr (Entscheidung 106)
import { geldModul as geld, uhrModul as uhr } from '../src/knoten/groessen.mjs';

test('Geld: zählen mit Bild, Euro und Cent, Rückgeld; Uhr: Zeiger lesen, 3 und 15 Uhr gelten beide', () => {
  assert(SPIELBAR.includes('geld') && SPIELBAR.includes('uhr'));
  const f = (m, a) => Object.fromEntries(m.fehler(a).map((y) => [y.art, y.wert]));
  // Zählen: Wer die Stücke zählt statt ihren Wert, hat die Anzahl
  const z = geld.aufgabe(zufall(1), 96, 2, 'cent');
  assert.equal(geld.darstellung(z).bild.typ, 'muenzen');
  assert.equal(z.bild.stuecke.reduce((a, b) => a + b, 0), 96);
  assert.equal(f(geld, z).stuecke_gezaehlt, z.bild.stuecke.length);
  // Euro und Cent in zwei Feldern
  const ec = geld.einfachste(2, 'euro_cent');
  assert(geld.istRichtig(ec, ['1', '3']) && !geld.istRichtig(ec, ['103', '0']));
  // Rückgeld: wer den Preis tippt, hat die Frage falsch gelesen
  const r = geld.aufgabe(zufall(1), 22, 3, 'euro');
  assert.equal(f(geld, r).preis_statt_rueckgeld, r.p.preis);
  assert.equal(sage(geld.rechenweg(r)[2]), `${r.p.bezahlt} − ${r.p.preis} = 22. Probe: ${r.p.preis} + 22 = ${r.p.bezahlt}, also 22`);
  // Uhr: volle Stunde ohne Hilfe 2, 3 und 15 Uhr sind dieselbe Zeigerstellung
  const v = uhr.aufgabe(zufall(1), 3, 1, 'voll');
  assert.deepEqual(uhr.darstellung(v).bild, { typ: 'uhr', stunde: 3, minute: 0 });
  assert(uhr.istRichtig(v, '3') && uhr.istRichtig(v, '15') && !uhr.istRichtig(v, '4') && !uhr.istRichtig(v, '0'));
  assert.equal(uhr.rechenweg(v)[1], null);
  // Halb drei: Der kurze Zeiger steht zwischen 3 und 4, nicht schon bei 4
  const h = uhr.aufgabe(zufall(1), [3, 30], 2, 'halb');
  assert.deepEqual(f(uhr, h), { stunde_zu_weit: [4, 30], zeiger_vertauscht: [6, 15], nur_zahl_abgelesen: [3, 6] });
  assert(uhr.istRichtig(h, ['15', '30']) && !uhr.istRichtig(h, ['3', '6']));
  const m = uhr.aufgabe(zufall(1), [7, 23], 3, 'minute');
  assert.equal(sage(uhr.rechenweg(m)[1]), 'Der lange Zeiger steht 3 Striche nach der 4. 4 · 5 + 3 = ?');
});

// Formenmuster und „Kann das stimmen?“ mit Auswahl (Entscheidung 107)
import { FORMEN } from '../src/knoten/muster.mjs';

test('Formenmuster und „Kann das stimmen?“: Auswahl, Hilfen, Denkfehler', () => {
  const fo = mu.einfachste(1, 'formen');
  assert.deepEqual(mu.darstellung(fo).bild, { typ: 'formen', formen: ['●', '▲', '●', '▲', '●'] });
  assert.equal(fo.loesung, '▲');
  assert.deepEqual(mu.darstellung(fo).eingabe.optionen.map((o) => o.wert), FORMEN);
  assert.deepEqual(mu.fehler(fo).map((y) => [y.art, y.wert]), [['letzte_wiederholt', '●']]);
  assert.deepEqual(pruefeDarstellung(mu, fo), []);
  // Kann das stimmen? 3 · 198 = 5940 hat eine Null zu viel
  const st = ru.einfachste(3, 'stimmt');
  assert.equal(st.loesung, 'nein');
  assert.equal(sage(ru.darstellung(st).anweisung), 'Kann das stimmen?');
  assert.deepEqual(ru.rechenweg(st).map((m) => sage(m)), ['Überschlage: Runde die große Zahl auf Hunderter und rechne.',
    '198 ≈ 200. 3 · 200 = ?', 'Ungefähr 600. 5940 ist weit weg, also nein']);
  assert.deepEqual(ru.fehler(st).map((y) => [y.art, y.wert]), [['nicht_geprueft', 'ja']]);
  assert(ru.istRichtig(st, 'nein') && !ru.istRichtig(st, 'ja'));
  // Ein richtiges Ergebnis wird als „ja“ erkannt, ein falsches liegt weit vom Überschlag
  for (let seed = 1; seed <= 20; seed++) for (const a of station(ru, zufall(seed), 3).filter((x) => x.variante === 'stimmt')) {
    assert.equal(a.loesung === 'ja', a.gezeigt === a.a * a.b);
    assert.deepEqual(pruefeDarstellung(ru, a), []);
  }
});

// Daten und Kombinatorik (Entscheidung 108)
import { datenModul as dat, kombinatorikModul as kom } from '../src/knoten/daten.mjs';

test('Daten: Strichliste und Säulen lesen; Kombinatorik: Möglichkeiten zählen', () => {
  assert(SPIELBAR.includes('daten') && SPIELBAR.includes('kombinatorik'));
  const f = (m, a) => Object.fromEntries(m.fehler(a).map((y) => [y.art, y.wert]));
  // Strichliste: 13 sind zwei Bündel und drei Striche; wer Bündel als einen zählt, hat 5
  const s = dat.aufgabe(zufall(1), 13, 1, 'ablesen');
  assert.equal(s.bild.typ, 'strichliste');
  assert.equal(sage(dat.rechenweg(s)[1]), '5 + 5 + 3 = ?');
  assert.deepEqual(f(dat, s), { buendel_als_eins: 5 });
  // Säule genau auf einer Linie: keine Hilfe 2; zwischen zwei Linien: die Mitte
  const linie = dat.aufgabe(zufall(1), 40, 2, 'ablesen');
  assert.equal(dat.rechenweg(linie)[1], null);
  const mitte = dat.aufgabe(zufall(1), 45, 3, 'ablesen');
  assert.equal(sage(dat.rechenweg(mitte)[1]), 'Die Säule endet zwischen 40 und 50, genau in der Mitte: ?');
  assert.equal(mitte.bild.schritt, 10);
  // Kombinatorik: jedes mit jedem, nicht plus
  const p = kom.aufgabe(zufall(1), 12, 2, 'paare');
  assert.deepEqual(f(kom, p), { addiert: p.p.a + p.p.b });
  const h = kom.aufgabe(zufall(1), 10, 4, 'haende');
  assert.equal(h.p.n, 5);
  assert.deepEqual(f(kom, h), { doppelt_gezaehlt: 20 });
  assert.equal(sage(kom.rechenweg(h)[2]), '20 : 2 = 10');
  // Jede Stufe hat genug Aufgaben für Stationen mit Fallen
  for (const m of [dat, kom]) for (let seed = 1; seed <= 10; seed++) for (let st = 1; st <= m.stufen.length; st++) assert.equal(station(m, zufall(seed), st).length, 10);
});

// Sachaufgaben (Entscheidung 109)
import { sachModul as sach } from '../src/knoten/sach.mjs';

test('Sachaufgaben: Geschichte in der Zeile, erst die Rechenart, dann rechnen', () => {
  assert(SPIELBAR.includes('sach'));
  const f = (a) => Object.fromEntries(sach.fehler(a).map((y) => [y.art, y.wert]));
  // Klasse 1 mit Bild: was weggeht, ist durchgestrichen
  const w = sach.einfachste(1, 'weg');
  assert.deepEqual(sach.darstellung(w).bild, { typ: 'zwanzigerfeld', da: 3, weg: 2, leer: 15 });
  assert.equal(sage(sach.darstellung(w).zeile[0].wort), '5 Vögel sitzen im Baum. 2 fliegen weg. Wie viele bleiben?');
  assert.deepEqual(f(w), { falsche_rechenart: 7 });
  // Zwei Schritte: wer nach dem ersten aufhört, hat die Kosten statt des Rückgelds
  const e = sach.einfachste(4, 'einkauf');
  assert.deepEqual([e.loesung, f(e)], [6, { nur_erster_schritt: 4, nur_ein_stueck: 8 }]);
  // Überflüssige Angabe: das Alter des Busses wird nicht gebraucht
  const u = sach.einfachste(5, 'ueberfluessig');
  assert.deepEqual([u.loesung, f(u)], [27, { ueberfluessig_genutzt: 22 }]);
  for (let seed = 1; seed <= 10; seed++) for (let st = 1; st <= 5; st++)
    for (const a of station(sach, zufall(seed), st)) assert(a.loesung >= 1 && a.loesung <= sach.stufen[st - 1].max, sach.text(a));
});

// Geometrie: Ebene Figuren, Umfang und Fläche (Entscheidung 110)
import { figurenModul as figuren, flaecheModul as flaeche } from '../src/knoten/geometrie.mjs';

test('Geometrie: Figuren zählen und benennen, Umfang und Fläche', () => {
  for (const art of ['figuren', 'flaeche']) assert(SPIELBAR.includes(art));
  const f = (m, a) => Object.fromEntries(m.fehler(a).map((y) => [y.art, y.wert]));
  // Klasse 1: wer alle Figuren zählt, hat nicht nur die Dreiecke
  const d = figuren.einfachste(1, 'dreiecke');
  assert.deepEqual([d.loesung, f(figuren, d), figuren.darstellung(d).bild.typ], [2, { alle_gezaehlt: 7 }, 'figuren']);
  // Klasse 4: Benennen hat keine Zahl als Antwort und nutzt die Auswahl (Entscheidung 104)
  const b = figuren.einfachste(4, 'benennen'), e = figuren.darstellung(b).eingabe;
  assert.deepEqual([e.art, e.optionen.map((o) => o.wert)], ['auswahl', ['Quadrat', 'Rechteck', 'Raute', 'Parallelogramm']]);
  assert(figuren.istRichtig(b, 'Quadrat') && !figuren.istRichtig(b, 'Rechteck'));
  // Umfang im Kästchenraster: wer Kästchen zählt, hat die Fläche
  const u = flaeche.einfachste(1, 'umfang');
  assert.deepEqual([u.loesung, f(flaeche, u)], [8, { flaeche_statt_umfang: 3 }]);
  // Rechteck 2 cm × 3 cm: Umfang 10, Fläche 6
  const r = flaeche.einfachste(3, 'umfang'), q = flaeche.einfachste(3, 'flaeche');
  assert.deepEqual([r.loesung, f(flaeche, r)], [10, { flaeche_statt_umfang: 6, nur_zwei_seiten: 5 }]);
  assert.deepEqual([q.loesung, f(flaeche, q)], [6, { umfang_statt_flaeche: 10 }]);
  for (const m of [figuren, flaeche]) for (let seed = 1; seed <= 10; seed++) for (let st = 1; st <= m.stufen.length; st++)
    for (const a of station(m, zufall(seed), st)) assert(a.auswahl || a.raster || (a.loesung >= 1 && a.loesung <= m.stufen[st - 1].max), m.text(a));
});

// Geometrie, zweiter Teil (Entscheidung 111)
import { lageModul as lage, wuerfelbauModul as wuerfelbau, koerperModul as koerper, symmetrieModul as symmetrie, vergroessernModul as vergroessern, istWuerfelnetz } from '../src/knoten/raum.mjs';

test('Raum und Form: Lage, Würfelbauwerke, Körper, Symmetrie, Vergrößern', () => {
  for (const art of ['lage', 'wuerfelbau', 'koerper', 'symmetrie', 'vergroessern']) assert(SPIELBAR.includes(art));
  const f = (m, a) => Object.fromEntries(m.fehler(a).map((y) => [y.art, y.wert]));
  // Lage: Richtung wählen, Weg in zwei Zahlen, Pfeil drehen
  const r = lage.einfachste(1, 'richtung');
  assert.deepEqual([r.loesung, f(lage, r), lage.darstellung(r).eingabe.art], ['rechts', { seiten_vertauscht: 'links' }, 'auswahl']);
  const k = lage.einfachste(3, 'karte');
  assert.deepEqual([k.loesung, f(lage, k)], [[1, 2], { vertauscht: [2, 1] }]);
  assert(lage.istRichtig(k, ['1', '2']) && !lage.istRichtig(k, ['2', '1']));
  const d = lage.einfachste(4, 'drehen');
  assert.deepEqual([d.p.start, d.loesung, f(lage, d)], ['↑', '→', { falsch_herum: '←' }]);
  // Würfelbauwerke: versteckte Würfel mitzählen, Ansicht von vorne
  const w = wuerfelbau.einfachste(2, 'versteckt');
  assert.deepEqual([w.bild.hoehen, w.loesung, f(wuerfelbau, w)], [[[2, 2, 2], [1, 1, 1]], 9, { nur_vorne: 3 }]);
  const v = wuerfelbau.einfachste(4, 'vorne');
  assert.deepEqual([v.bild.hoehen, v.loesung], [[[4, 2, 3], [3, 0, 2]], 9]);
  // Körper: auch die Ecken hinten zählen; Würfelnetze
  const e = koerper.einfachste(2, 'ecken');
  assert.deepEqual([e.loesung, f(koerper, e)], [8, { nur_sichtbare: 7 }]);
  const kreuz = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]], block = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]];
  assert(istWuerfelnetz(kreuz) && !istWuerfelnetz(block));
  const netze = koerper._alle(4, 'netz').liste;
  assert(netze.filter((a) => a.loesung === 'ja').length >= 20 && netze.filter((a) => a.loesung === 'nein').length >= 20);
  // Symmetrie: an der Achse zwischen Spalte 2 und 3 wird aus Spalte 1 Spalte 4
  const s = symmetrie.einfachste(4, 'spalte');
  assert.deepEqual([s.p.c, s.loesung, f(symmetrie, s)], [1, 4, { achse_mitgezaehlt: 5 }]);
  // Vergrößern: doppelt so lange Seiten, viermal so viel Fläche; Maßstab
  const q = vergroessern.einfachste(1, 'flaeche4');
  assert.deepEqual([q.loesung, f(vergroessern, q)], [8, { nur_doppelt: 4 }]);
  const m = vergroessern.einfachste(2, 'echt');
  assert.deepEqual([m.loesung, f(vergroessern, m)], [20, { null_vergessen: 200 }]);
  for (const mod of [lage, wuerfelbau, koerper, symmetrie, vergroessern]) for (let seed = 1; seed <= 10; seed++) for (let st = 1; st <= mod.stufen.length; st++)
    for (const a of station(mod, zufall(seed), st)) assert(a.auswahl || a.raster || [a.loesung].flat().every((n) => n >= 0 && n <= mod.stufen[st - 1].max), mod.text(a));
});

// Zeichenfeld (Entscheidung 112)
import { kanon, umschalten, gleich } from '../src/raster.mjs';

test('Zeichenfeld: Kästchen antippen, Form vergleichen, Zeichenaufgaben', () => {
  // Antippen schaltet ein Kästchen an und wieder aus; die Reihenfolge spielt keine Rolle
  let z = umschalten('', 2, 1); z = umschalten(z, 0, 0); z = umschalten(z, 1, 0);
  assert.equal(z, '0,0 1,0 2,1');
  assert.equal(umschalten(z, 1, 0), '0,0 2,1');
  // Frei: nur die Form zählt, nicht die Stelle
  assert(gleich('0,0 1,0', '5,3 6,3', true) && !gleich('0,0 1,0', '5,3 6,3', false));
  // Rechteck 2 lang, 3 hoch: überall richtig, hochkant falsch
  const r = figuren._alle(4, 'zeichnen').liste.concat(figuren.einfachste(4, 'zeichnen')).find((a) => a.p.a === 2 && a.p.b === 3);
  assert.equal(figuren.darstellung(r).eingabe.art, 'raster');
  assert(figuren.istRichtig(r, kanon([[4, 2], [5, 2], [4, 3], [5, 3], [4, 4], [5, 4]])));
  assert(!figuren.istRichtig(r, kanon([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])));
  assert.deepEqual(figuren.fehler(r).map((f) => f.art), ['vertauscht']);
  // Spiegelbild: verschoben statt gespiegelt ist ein Denkfehler, die Stelle zählt
  const s = symmetrie.einfachste(3, 'zeichnen');
  assert(symmetrie.istRichtig(s, s.loesung) && symmetrie.fehler(s).every((f) => f.art === 'verschoben'));
  // Vergrößern: aus jedem Kästchen werden vier, gleich groß ist ein Denkfehler
  const v = vergroessern.einfachste(1, 'raster');
  assert.equal(v.loesung.split(' ').length, 4 * v.bild.zellen.length);
  assert(vergroessern.fehler(v).some((f) => f.art === 'gleich_gross'));
  assert.equal(vergroessern.vormachen(v, 'gleich_gross'), undefined);
});

// Zeichnen, zweiter Teil (Entscheidung 113)
import { istWuerfelnetz as netzOk } from '../src/raster.mjs';

test('Zeichnen: Würfelnetze, Symmetrieachsen als Linie, Ansichten, Netz ergänzen', () => {
  // Von den 35 Hexominos sind genau 11 Würfelnetze, egal in welcher Reihenfolge die Kästchen stehen
  const norm = (z) => { const mx = Math.min(...z.map((p) => p[0])), my = Math.min(...z.map((p) => p[1]));
    return z.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((p) => p.join()).join(' '); };
  const frei = (z) => { let best = null, c = z;
    for (let r = 0; r < 4; r++) { c = c.map(([x, y]) => [y, -x]); for (const s of [c, c.map(([x, y]) => [-x, y])]) { const k = norm(s); if (best === null || k < best) best = k; } }
    return best; };
  let alle = new Map([['0,0', [[0, 0]]]]);
  for (let n = 1; n < 6; n++) { const neu = new Map();
    for (const z of alle.values()) for (const [x, y] of z) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = [x + dx, y + dy]; if (!z.some((q) => q[0] === p[0] && q[1] === p[1])) neu.set(norm([...z, p]), [...z, p]); }
    alle = neu; }
  const formen = new Map([...alle.values()].map((z) => [frei(z), z]));
  assert.equal(formen.size, 35);
  assert.equal([...formen.values()].filter((z) => netzOk(z)).length, 11);
  for (const z of alle.values()) assert.equal(netzOk(z), netzOk([...z].reverse()));
  // Symmetrieachsen: Linien als Menge, die Reihenfolge der Antwort zählt nicht
  const s = symmetrie._alle(2, 'einzeichnen').liste.find((a) => a.loesung.split(' ').length === 2);
  assert.equal(symmetrie.darstellung(s).eingabe.modus, 'linien');
  assert(symmetrie.istRichtig(s, s.loesung.split(' ').reverse().join(' ')));
  assert.deepEqual(symmetrie.fehler(s).map((f) => f.art), ['nur_eine_achse']);
  // Körper skizzieren: Ansicht von vorne eines Quaders 3 breit, 2 hoch, 1 tief
  const k = koerper._alle(3, 'skizze').liste.find((a) => a.form === 'skizze_vorne' && a.p.w === 3 && a.p.h === 2);
  assert(koerper.istRichtig(k, kanon([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])));
  // Netz ergänzen: jedes Kästchen, mit dem sich ein Würfel faltet, ist richtig
  for (const a of koerper._alle(4, 'netz_ergaenzen').liste) {
    assert(koerper.istRichtig(a, a.loesung));
    const besetzt = new Set(a.fest.map((p) => p.join()));
    for (let x = -1; x <= 5; x++) for (let y = -1; y <= 4; y++) if (!besetzt.has(`${x},${y}`))
      assert.equal(koerper.istRichtig(a, `${x},${y}`), netzOk([...a.fest, [x, y]]));
  }
});
