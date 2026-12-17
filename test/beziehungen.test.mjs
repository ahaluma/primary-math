// Eigene Tests für den Knoten „Tausch-, Umkehr-, Nachbaraufgaben“ (Entscheidung 73). Die Regeln des Leitfadens
// prüft test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beziehungenModul as m, BEZIEHUNGEN, nachbarschaft } from '../src/knoten/beziehungen.mjs';
import { zufall, station, pruefe, hilfe, beispiel, pruefeDarstellung, groessteZahl } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon, URSACHEN } from '../src/ursachen.mjs';
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { neueRunde, aktuelleFrage, antworte, alsStation } from '../app/ablauf.mjs';
import { sage } from '../src/sprache/index.mjs';

const tausch = (a, b, stufe = 1) => ({ art: 'beziehungen', stufe, variante: 'tausch', a, b, minus: false, loesung: a });
// Aufgabe mit Karte: Zeile a ± b, Karte ka ± kb
const karte = (variante, stufe, [a, op, b], [ka, kop, kb]) => {
  const r = (x, o, y) => (o === '-' ? x - y : x + y);
  return { art: 'beziehungen', stufe, variante, a, b, minus: op === '-', loesung: r(a, op, b),
    karte: { a: ka, b: kb, minus: kop === '-', c: r(ka, kop, kb) } };
};
const stapel = (st, n = 30) => Array.from({ length: n }, (_, i) => station(m, zufall(i * 7 + st), st)).flat();

test('Beziehungen: Stufen passen zum Wald, Vorgänger stehen im Wald', () => {
  assert.equal(BEZIEHUNGEN.length, arten.beziehungen.stufen.length);
  BEZIEHUNGEN.forEach((e, i) => assert.equal(e.klasse, arten.beziehungen.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
  assert(kanten.some(([a, r, b, s]) => a === 'plusminus' && r === 2 && b === 'beziehungen' && s === 1), 'Plus und Minus S2 → S1');
  assert(kanten.some(([a, r, b, s]) => a === 'plusminus' && r === 4 && b === 'beziehungen' && s === 2), 'Plus und Minus S4 → S2');
});

test('Beziehungen: 200 Stapel je Stufe, verschieden, im Zahlenraum der Stufe', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= BEZIEHUNGEN.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max, varianten } = BEZIEHUNGEN[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt, auch keine Zahlenfamilie doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of varianten) assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
    for (const a of fr) {
      const name = `Stufe ${st}: ${m.text(a)}`;
      // Jede Zahl der Zeile und der Karte liegt im Zahlenraum, keine 0, keine Zahl doppelt in der Zeile
      const zahlen = [a.a, a.b, a.loesung, a.a + a.b * (a.minus ? -1 : 1), ...(a.karte ? [a.karte.a, a.karte.b, a.karte.c] : [])];
      for (const n of zahlen) assert(n >= 1 && n <= max, `${name}: ${n} außerhalb 1 bis ${max}`);
      assert.notEqual(a.a, a.b, `${name}: zwei gleiche Zahlen`);
      if (a.variante === 'nachbar') {
        const n = nachbarschaft(a);
        assert.equal(Math.abs(n.neu - n.alt), 1, `${name}: Nachbar heißt um 1 anders`);
        assert.equal(Math.abs(n.wirkung), 1, name);
        // Bis 100 ist die Karte die Hilfsaufgabe mit glattem Zehner, die erste Zahl hat Einer
        if (st === 2) { assert.equal(a.karte.b % 10, 0, name); assert.notEqual(a.a % 10, 0, name); }
        // Bis 20 rechnet die Karte nicht mit einer 10 in der Zeile (10 + 9 braucht keine Karte)
        if (st === 1) assert(a.a !== 10 && a.b !== 10, name);
      }
      if (a.variante === 'umkehr') {
        const k = a.karte;
        assert.notEqual(k.minus, a.minus, `${name}: Karte ist die Umkehraufgabe`);
        assert.equal(k.c, a.minus ? a.loesung + a.b : a.a, name);
        // Ohne Karte ginge es über den Zehner: bis 20 über die 10, bis 100 mit Übergang bei den Einern
        const groesse = Math.max(a.a, a.loesung), teil = Math.min(a.a, a.loesung);
        if (st === 1) assert(groesse > 10 && teil < 10, `${name}: über die 10`);
        else assert((teil % 10) + (a.b % 10) >= 10, `${name}: Übergang`);
      }
      // Die kleine Zahl steht zuerst, auch bis 100 (Entscheidung 74): nie 70 + 28 = 28 + ☐
      if (a.variante === 'tausch') assert(a.a < a.b, `${name}: Tauschen lohnt sich`);
    }
  }
});

test('Beziehungen: Schreibweise der Zeile, Rechenkarte in der Frage, Hilfebild erst mit Hilfe 2', () => {
  const t = m.darstellung(tausch(2, 9));
  assert.deepEqual(t.zeile.map((x) => x.zahl ?? x.feld ?? sage(x.zeichen)), [2, '+', 9, '=', 9, '+', 'zahl']);
  assert.equal(t.bild, null, 'Tauschaufgaben brauchen keine Karte');
  assert.equal(sage(t.anweisung), 'Ergänze die Tauschaufgabe.');
  const u = m.darstellung(karte('umkehr', 1, [13, '-', 5], [8, '+', 5]));
  assert.deepEqual(u.bild, { typ: 'rechenkarte', a: 8, b: 5, minus: false, c: 13 });
  assert.equal(groessteZahl(u.bild), 13);
  assert.deepEqual(u.bildAlsHilfe, { typ: 'zwanzigerfeld', da: 8, weg: 5, leer: 7 }, '13 − 5: 8 blau, 5 durchgestrichen');
  assert.equal(sage(u.anweisung), 'Nutze die Umkehraufgabe.', 'die Zeile ist die Umkehraufgabe, die Karte die bekannte Aufgabe');
  assert.equal(sage(m.darstellung(karte('nachbar', 1, [6, '+', 7], [6, '+', 6])).anweisung), 'Nutze die Hilfsaufgabe.');
  // Hilfsaufgabe bis 100: Rechenstrich mit dem Zehner der Karte, dann 1 zurück, beschriftet nur die erste Zahl
  const n = m.darstellung(karte('nachbar', 2, [47, '+', 19], [47, '+', 20]));
  assert.deepEqual(n.bildAlsHilfe, { typ: 'sprungstrich', start: 47, schritte: [20, -1], beschriftet: [47] });
  assert.deepEqual(m.darstellung(karte('nachbar', 2, [63, '-', 19], [63, '-', 20])).bildAlsHilfe.schritte, [-20, 1]);
  assert.deepEqual(pruefeDarstellung(m, karte('nachbar', 2, [47, '+', 19], [47, '+', 20])), []);
  // Nachbar bis 20: das Feld zeigt die Karte und kreist den einen Punkt ein, der anders ist (Entscheidung 74)
  const feld = (zeile, k) => m.darstellung(karte('nachbar', 1, zeile, k)).bildAlsHilfe;
  assert.deepEqual(feld([6, '+', 7], [6, '+', 6]), { typ: 'zwanzigerfeld', da: 6, dazu: 7, leer: 7, eins: { i: 12 } }, '6 + 6 und einer mehr');
  assert.deepEqual(feld([7, '+', 6], [6, '+', 6]), { typ: 'zwanzigerfeld', da: 7, dazu: 6, leer: 7, eins: { i: 6 } });
  assert.deepEqual(feld([6, '+', 5], [6, '+', 6]), { typ: 'zwanzigerfeld', da: 6, dazu: 6, leer: 8, eins: { i: 11, weg: true } }, '6 + 6, einer weg');
  assert.deepEqual(feld([9, '+', 6], [10, '+', 6]), { typ: 'zwanzigerfeld', da: 10, dazu: 6, leer: 4, eins: { i: 9, weg: true } }, '10 + 6, der zehnte weg');
  assert.deepEqual(feld([15, '-', 9], [15, '-', 10]), { typ: 'zwanzigerfeld', da: 6, weg: 9, leer: 5, eins: { i: 5 } }, 'der Punkt, der jetzt bleibt');
  assert.deepEqual(feld([12, '-', 7], [12, '-', 6]), { typ: 'zwanzigerfeld', da: 5, weg: 7, leer: 8, eins: { i: 5 } }, 'der Punkt, der jetzt mehr weggeht');
  assert.deepEqual(feld([13, '-', 6], [12, '-', 6]), { typ: 'zwanzigerfeld', da: 7, weg: 6, leer: 7, eins: { i: 6 } });
  for (const a of stapel(1).filter((x) => x.variante === 'nachbar')) {
    const b = m.darstellung(a).bildAlsHilfe;
    assert.equal(groessteZahl(b), 20, m.text(a));
    assert(b.eins.i >= 0 && b.eins.i < 20 - b.leer, `${m.text(a)}: der eingekreiste Punkt liegt im Feld`);
  }
  // Hilfebilder verraten nichts: Rechenstriche beschriften keine Lösung, im Feld steht kein Ergebnis als Zahl
  for (let st = 1; st <= 2; st++) for (const a of stapel(st, 10)) {
    const b = m.darstellung(a).bildAlsHilfe;
    assert(b, `${m.text(a)}: jede Stufe hat ein Hilfebild`);
    if (b.typ === 'sprungstrich') assert(!b.beschriftet.includes(a.loesung), m.text(a));
  }
});

test('Beziehungen: Hilfen in drei Stufen mit den Zahlen der Aufgabe', () => {
  const h = (a) => [1, 2, 3].map((i) => hilfe(m, a, i));
  assert.deepEqual(h(tausch(2, 9)), ['Bei Plus darfst du die Zahlen tauschen. Das Ergebnis bleibt gleich.',
    null, '2 + 9 = 9 + 2'], 'Hilfe 2 bleibt leer: Sie wiederholte nur die Aufgabe (Entscheidung 94)');
  assert.deepEqual(h(karte('umkehr', 1, [13, '-', 5], [8, '+', 5])), ['Schau auf die Karte: Minus macht das Plus rückgängig.',
    '8 + 5 = 13. Nimm die 5 wieder weg: 13 − 5 = ?', '8 + 5 = 13, also 13 − 5 = 8']);
  assert.deepEqual(h(karte('umkehr', 1, [8, '+', 5], [13, '-', 5])).slice(1), ['13 − 5 = 8. Leg die 5 wieder dazu: 8 + 5 = ?',
    '13 − 5 = 8, also 8 + 5 = 13']);
  assert.deepEqual(h(karte('nachbar', 1, [6, '+', 7], [6, '+', 6])).slice(1), ['6 + 6 = 12. 7 ist 1 mehr als 6. Also 12 + 1 = ?',
    '6 + 6 = 12, also 6 + 7 = 13']);
  // Minus mit größerer zweiter Zahl: 1 mehr weg, also 1 weniger übrig
  assert.equal(hilfe(m, karte('nachbar', 1, [12, '-', 7], [12, '-', 6]), 2), '12 − 6 = 6. Du nimmst 1 mehr weg. Also 6 − 1 = ?');
  assert.equal(hilfe(m, karte('nachbar', 2, [63, '-', 19], [63, '-', 20]), 2), '63 − 20 = 43. Du nimmst 1 weniger weg. Also 43 + 1 = ?');
  assert.equal(hilfe(m, karte('nachbar', 1, [9, '+', 6], [10, '+', 6]), 2), '10 + 6 = 16. 9 ist 1 weniger als 10. Also 16 − 1 = ?');
});

test('Beziehungen: Denkfehler werden an der Antwort erkannt, ohne Lob', () => {
  const f = (a, antwort) => pruefe(m, a, antwort).fehler;
  assert.equal(f(tausch(2, 9), '11'), 'gleichheitszeichen', '2 + 9 = 9 + 11');
  assert.equal(f(tausch(2, 9), '9'), 'abgeschrieben');
  assert.equal(f(tausch(2, 9), '3'), 'unbekannt');
  const u = karte('umkehr', 1, [13, '-', 5], [8, '+', 5]);
  assert.equal(f(u, '5'), 'andere_zahl', '13 − 5 = 5');
  assert.equal(f(u, '18'), 'rechenzeichen');
  assert.equal(f(karte('umkehr', 1, [8, '+', 5], [13, '-', 5]), '3'), 'rechenzeichen');
  const n = karte('nachbar', 1, [15, '-', 9], [15, '-', 10]);
  assert.equal(f(n, '5'), 'wie_karte');
  assert.equal(f(n, '4'), 'falsche_richtung', '15 − 9: 5 − 1 statt 5 + 1');
  const satz = (a, art) => sage(m.fehler(a).find((x) => x.art === art).hinweis);
  assert.equal(satz(n, 'falsche_richtung'), 'Nimmst du weniger weg, bleibt mehr übrig.');
  assert.equal(satz(karte('nachbar', 1, [12, '-', 7], [12, '-', 6]), 'falsche_richtung'), 'Nimmst du mehr weg, bleibt weniger übrig.');
  assert.equal(satz(karte('nachbar', 1, [6, '+', 7], [6, '+', 6]), 'falsche_richtung'), 'Prüfe die Richtung: Das Ergebnis wird größer als auf der Karte.');
  for (let st = 1; st <= 2; st++) for (const a of stapel(st, 5)) for (const x of m.fehler(a)) assert(!/Fast|Super|Toll|Gut/.test(sage(x.hinweis)), sage(x.hinweis));
});

test('Beziehungen: Fallen, Fehler finden und Ursachen', () => {
  assert.deepEqual(m.fallen(tausch(2, 9)), ['gleichheitszeichen']);
  assert.equal(m.vormachen(tausch(2, 9), 'gleichheitszeichen'), 11);
  // Die falsche Richtung ist nur beim Minus mit geänderter zweiter Zahl eine Falle
  assert.deepEqual(m.fallen(karte('nachbar', 1, [15, '-', 9], [15, '-', 10])), ['falsche_richtung']);
  assert.equal(m.vormachen(karte('nachbar', 2, [63, '-', 19], [63, '-', 20]), 'falsche_richtung'), 42);
  assert.deepEqual(m.fallen(karte('nachbar', 1, [6, '+', 7], [6, '+', 6])), []);
  assert.deepEqual(m.fallen(karte('nachbar', 1, [13, '-', 6], [12, '-', 6])), [], 'erste Zahl geändert: keine Falle');
  assert.deepEqual(m.fallen(karte('umkehr', 1, [13, '-', 5], [8, '+', 5])), []);
  assert.equal(ursacheVon('beziehungen', 'tausch', 'gleichheitszeichen'), 'gleichheitszeichen');
  assert.equal(ursacheVon('beziehungen', 'nachbar', 'falsche_richtung'), 'ausgleich_richtung');
  assert.equal(ursacheVon('beziehungen', 'umkehr', 'andere_zahl'), 'beziehungen.andere_zahl');
  for (const u of ['gleichheitszeichen', 'ausgleich_richtung']) assert.deepEqual(URSACHEN[u].wurzel, { art: 'beziehungen', stufe: 1 });
  // Eine Station mit Falle bringt mehr Aufgaben, die in den Fehler locken, und Fehler finden zeigt eine falsche Antwort
  const mit = station(m, zufall(3), 1, 10, { fallen: ['falsche_richtung'] }).filter((a) => m.fallen(a).includes('falsche_richtung')).length;
  assert(mit >= 2, `${mit} Fallen für die Richtung`);
  const fr = station(m, zufall(5), 2, 10, { fallen: ['gleichheitszeichen'], vormachen: ['gleichheitszeichen'] });
  const v = fr.find((a) => a.vorgemacht !== undefined);
  assert(v && v.vorgemacht === v.a + v.b, 'Fehler finden: 6 + 47 = 47 + 53');
});

test('Beziehungen: Beispiele zeigen den Kniff der Stufe', () => {
  const b = (st, v) => beispiel(m, st, v);
  assert.equal(b(1, 'tausch').frage, '2 + 8 = 8 + ?');
  assert.equal(b(1, 'umkehr').frage, '8 + 3 = 11', 'über die 10: 11 − 3 mit Karte 8 + 3');
  assert.equal(b(1, 'nachbar').frage, '5 + 6 = ? (5 + 5)', 'Verdoppeln über die 10');
  assert.equal(b(2, 'nachbar').frage, '30 + 19 = ? (30 + 20)', 'Hilfsaufgabe mit glattem Zehner');
  assert.equal(b(2, 'umkehr').schritte.at(2), '27 + 25 = 52, also 52 − 25 = 27');
  for (let st = 1; st <= 2; st++) for (const v of BEZIEHUNGEN[st - 1].varianten) {
    const a = m.einfachste(st, v);
    if (st === 2 && v === 'tausch') { assert.equal(a, null, 'Tauschen kennt Klasse 2: kein Beispiel (Entscheidung 94)'); continue; }
    assert(a && pruefe(m, a, a.loesung).richtig, `${st} ${v}`);
  }
});

test('Beziehungen ist im Spiel wählbar und wird als eigene Art gespeichert', () => {
  assert(SPIELBAR.includes('beziehungen'));
  assert.equal(MODULE.beziehungen, m);
  const r = neueRunde(m, 2, 5);
  while (!r.fertig) antworte(r, [String(aktuelleFrage(r).loesung)]);
  assert.equal(r.bewertung, 'gekonnt');
  assert.equal(alsStation(r).art, 'beziehungen');
  assert.equal(sage({ id: 'wald.art', werte: { art: 'beziehungen' } }), 'Tausch-, Umkehr-, Nachbaraufgaben');
});

test('Beziehungen: keine Nachbaraufgabe, die man ohne Karte rechnet', () => {
  for (const a of stapel(1).filter((x) => x.variante === 'nachbar')) {
    assert(a.karte.a >= 10 || a.karte.b === 10 || a.karte.c >= 10, `${m.text(a)}: Kernaufgabe ab 10`);
    // Immer über die 10, nie genau 10: 19 − 9, 18 − 8 und 4 + 5 rechnet man ohne Karte (Entscheidung 74)
    assert(a.minus ? a.a > 10 && a.loesung < 10 : a.loesung > 10, `${m.text(a)}: über die 10`);
  }
  for (const [zeile, c] of [['19 - 9', 10], ['18 - 8', 10], ['4 + 5', 9]]) {
    for (let i = 0; i < 20; i++) { const x = m.aufgabe(zufall(i), c, 1, 'nachbar'); assert(!x || `${x.a} ${x.minus ? '-' : '+'} ${x.b}` !== zeile, zeile); }
  }
  for (const a of stapel(2).filter((x) => x.variante === 'nachbar')) assert.notEqual(a.b, 11, m.text(a));
});
