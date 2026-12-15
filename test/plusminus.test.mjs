// Eigene Tests für den Knoten „Plus und Minus im Kopf“ (Entscheidung 71). Die Regeln des Leitfadens prüft
// test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plusminusModul as m, PLUSMINUS, uebergang, analogie, ohneUebertrag, kleinerVonGroesser, ergebnis } from '../src/knoten/plusminus.mjs';
import { zufall, station, pruefe, hilfe, beispiel, pruefeDarstellung } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon, URSACHEN } from '../src/ursachen.mjs';
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { neueRunde, aktuelleFrage, antworte, alsStation } from '../app/ablauf.mjs';
import { sage } from '../src/sprache/index.mjs';

const plus = (a, b, stufe, variante) => ({ art: 'plusminus', stufe, variante, a, b, minus: false, loesung: a + b });
const minus = (a, b, stufe, variante) => ({ art: 'plusminus', stufe, variante, a, b, minus: true, loesung: a - b });
const stapel = (st, n = 30) => Array.from({ length: n }, (_, i) => station(m, zufall(i * 7 + st), st)).flat();

test('Plus und Minus: Stufen passen zum Wald, Vorgänger stehen im Wald', () => {
  assert.equal(PLUSMINUS.length, arten.plusminus.stufen.length);
  PLUSMINUS.forEach((e, i) => assert.equal(e.klasse, arten.plusminus.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
  assert(kanten.some(([a, r, b, s]) => a === 'zerlegen' && r === 1 && b === 'plusminus' && s === 1), 'Hauptvorgänger Zerlegen');
});

test('Plus und Minus: 200 Stapel je Stufe, verschieden, im Zahlenraum der Stufe', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= PLUSMINUS.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max, varianten } = PLUSMINUS[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of varianten) {
      assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
      assert(!fr.map(m.text).includes(m.text(m.einfachste(st, v))), 'Beispiel ist keine der 10 Fragen');
    }
    for (const a of fr) {
      assert(a.a >= 1 && a.b >= 1 && a.loesung >= 1, `positiv: ${m.text(a)}`);
      assert(Math.max(a.a, a.loesung) <= max, `Zahlenraum: ${m.text(a)}`);
      assert.equal(a.loesung, ergebnis(a));
      assert.equal(m.darstellung(a).bild ?? null, null, 'die Aufgabe braucht kein Bild');
    }
  }
});

test('Plus und Minus: jede Variante rechnet, was ihr Name sagt', () => {
  for (const a of stapel(2)) assert(a.a > 10 && a.a < 20 && a.a % 10 >= 1, `bis 20 mit Zehner und Einer: ${m.text(a)}`);
  for (const st of [2, 4]) for (const a of stapel(st).filter((x) => x.variante.endsWith('einer'))) {
    assert(a.b <= 9 && Math.floor(a.a / 10) === Math.floor(a.loesung / 10), `ohne Übergang: ${m.text(a)}`);
    assert(a.a % 10 >= 1 && a.loesung % 10 >= 1, `Einer nicht 0: ${m.text(a)}`);
  }
  for (const a of stapel(4).filter((x) => x.variante === 'zehner')) assert(a.b % 10 === 0 && a.a % 10 === a.loesung % 10 && a.a % 10 > 0, m.text(a));
  const p = { 3: 10, 5: 10, 6: 100, 7: 1000 };
  for (const st of [3, 5, 6, 7]) {
    const ue = stapel(st).filter((x) => x.variante.endsWith('uebergang'));
    assert(ue.some((a) => a.minus) && ue.some((a) => !a.minus));
    for (const a of ue) {
      const u = uebergang(a);
      assert(u && u.p >= p[st] && u.erster >= 1 && u.zweiter >= 1, `zwei Schritte über die Stufenzahl: ${m.text(a)}`);
      assert.equal(a.minus, a.variante === 'minus_uebergang');
    }
  }
  // Stufe 6 und 7 bringen auch Lösungen mit Null im Innern (402, 40 300), Stufe 7 auch über den Zehntausender
  assert(stapel(6).some((a) => a.variante === 'plus_uebergang' && /\d0\d/.test(String(a.loesung)) && a.loesung % 10 !== 0));
  assert(stapel(7).some((a) => uebergang(a)?.p === 10000));
  for (const st of [4, 6, 7]) {
    const an = stapel(st).filter((x) => x.variante === 'analog');
    assert(an.some((a) => a.minus) && an.some((a) => !a.minus), `Stufe ${st}: Analogie mit Plus und Minus`);
    for (const a of an) assert(analogie(a).k >= (st === 7 ? 1000 : 10), m.text(a));
  }
  // Stufe 4: reine Zehner bis 100 ohne Übergang (30 + 40 wie 3 + 4)
  for (const a of stapel(4).filter((x) => x.variante === 'analog')) assert(analogie(a).k === 10 && a.a <= 100 && a.loesung <= 100, m.text(a));
  assert(stapel(6).some((a) => a.variante === 'analog' && analogie(a).k === 100), 'auch Hunderter');
});

test('Plus und Minus: + 1 und − 1 nur, wo es nicht anders geht (Entscheidung 72)', () => {
  for (const st of [1, 2, 4]) {
    const fr = stapel(st, 100), eins = fr.filter((a) => a.b === 1 || (a.variante === 'zehner' && a.b === 10)).length;
    assert(eins / fr.length < 0.05, `Stufe ${st}: ${eins} von ${fr.length} mit + 1 oder − 1`);
  }
});

test('Plus und Minus: Übergang in Schritten, Analogie, falsche Rechnungen', () => {
  assert.deepEqual(uebergang(plus(47, 8)), { p: 10, zwischen: 50, erster: 3, zweiter: 5 });
  assert.deepEqual(uebergang(minus(403, 6)), { p: 100, zwischen: 400, erster: 3, zweiter: 3 });
  assert.deepEqual(uebergang(plus(39700, 600)), { p: 10000, zwischen: 40000, erster: 300, zweiter: 300 });
  assert.equal(uebergang(plus(34, 5)), null, 'ohne Übergang');
  assert.equal(uebergang(plus(47, 3)), null, 'nur ein Schritt');
  assert.deepEqual(analogie(plus(80, 50)), { k: 10, x: 8, y: 5, w: 13 });
  assert.deepEqual(analogie(plus(45000, 8000)), { k: 1000, x: 45, y: 8, w: 53 });
  assert.equal(ohneUebertrag(47, 8), 45);
  assert.equal(ohneUebertrag(397, 5), 392);
  assert.equal(kleinerVonGroesser(53, 8), 55);
  assert.equal(kleinerVonGroesser(420, 50), 430);
});

test('Plus und Minus: Hilfen mit den echten Zahlen, Schreibweise wie im Schulbuch', () => {
  const h = (a) => [1, 2, 3].map((n) => hilfe(m, a, n));
  assert.deepEqual(h(plus(6, 3, 1, 'plus')), ['Denk an das Zehnerfeld: Lege die erste Zahl, dann die zweite dazu.', 'Lege 6 Punkte, dann 3 dazu. Wie viele sind es?', '6 + 3 = 9']);
  assert.equal(hilfe(m, minus(4, 1, 1, 'minus'), 2), 'Lege 4 Punkte, nimm 1 weg. Wie viele bleiben?');
  assert.equal(hilfe(m, plus(1, 3, 1, 'plus'), 2), 'Lege 1 Punkt, dann 3 dazu. Wie viele sind es?');
  assert.deepEqual(h(plus(34, 5, 4, 'plus_einer')), ['Rechne zuerst mit den Einern. Die Zehner bleiben.', '4 + 5 = 9. Dann 30 + 9 = ?', '34 + 5 = 39']);
  assert.equal(hilfe(m, minus(78, 40, 4, 'zehner'), 2), '7Z − 4Z = 3Z. Dann 30 + 8 = ?');
  assert.equal(hilfe(m, plus(40, 30, 4, 'zehner'), 2), '4Z + 3Z = 7Z. 7Z = ?', 'fragt nach der Zahl, nicht nach der Ziffer');
  assert.deepEqual(h(plus(8, 5, 3, 'plus_uebergang')), ['Rechne in Schritten: erst bis 10, dann weiter.', '8 + 2 = 10. Dann 10 + 3 = ?', '8 + 2 + 3 = 13']);
  assert.deepEqual(h(minus(53, 8, 5, 'minus_uebergang')), ['Rechne in Schritten: erst zurück bis zum Zehner, dann weiter.', '53 − 3 = 50. Dann 50 − 5 = ?', '53 − 3 − 5 = 45']);
  assert.equal(hilfe(m, plus(397, 5, 6, 'plus_uebergang'), 2), '397 + 3 = 400. Dann 400 + 2 = ?');
  assert.equal(hilfe(m, minus(40300, 600, 7, 'minus_uebergang'), 1), 'Rechne in Schritten: erst zurück bis zum Zehntausender, dann weiter.');
  assert.equal(hilfe(m, minus(40300, 600, 7, 'minus_uebergang'), 3), '40 300 − 300 − 300 = 39 700');
  assert.deepEqual(h(plus(80, 50, 6, 'analog')), ['Rechne mit Zehnern wie mit Einern.', '8 + 5 = 13. Also 8Z + 5Z = 13Z. 13Z = ?', '80 + 50 = 130']);
  assert.equal(hilfe(m, minus(13000, 6000, 7, 'analog'), 2), '13 − 6 = 7. Also 13T − 6T = 7T. 7T = ?');
  assert.equal(hilfe(m, plus(300, 400, 6, 'analog'), 1), 'Rechne mit Hundertern wie mit Einern.');
});

test('Plus und Minus: Hilfebilder zeigen Material, aber nie eine Zahl der Lösung', () => {
  const d = (a) => m.darstellung(a).bildAlsHilfe;
  assert.deepEqual(d(plus(6, 3, 1, 'plus')), { typ: 'zehnerfeld', da: 6, dazu: 3, leer: 1 });
  assert.deepEqual(d(minus(8, 3, 1, 'minus')), { typ: 'zehnerfeld', da: 5, weg: 3, leer: 2 }, 'weggenommen wird durchgestrichen');
  assert.deepEqual(d(minus(13, 5, 3, 'minus_uebergang')), { typ: 'zwanzigerfeld', da: 8, weg: 5, leer: 7 });
  assert.deepEqual(d(plus(34, 20, 4, 'zehner')), { typ: 'hunderterfeld', da: 34, dazu: 20, leer: 46 });
  assert.deepEqual(d(plus(47, 8, 5, 'plus_uebergang')), { typ: 'sprungstrich', start: 47, schritte: [3, 5], beschriftet: [47] });
  assert.deepEqual(d(minus(403, 6, 6, 'minus_uebergang')), { typ: 'sprungstrich', start: 403, schritte: [-3, -3], beschriftet: [403] });
  // Analogie bis 999: Stangen oder Platten, ungebündelt, was dazukommt in Rot, was weggeht durchgestrichen
  assert.deepEqual(d(plus(80, 50, 6, 'analog')), { typ: 'stellenmaterial', da: 80, dazu: 50, stellen: [{ k: 'Z', z: 8 }, { k: 'Z', z: 5, teil: 'dazu' }] });
  assert.deepEqual(d(minus(130, 60, 6, 'analog')), { typ: 'stellenmaterial', da: 70, weg: 60, stellen: [{ k: 'Z', z: 7 }, { k: 'Z', z: 6, teil: 'weg' }] });
  assert.deepEqual(d(plus(300, 400, 6, 'analog')).stellen, [{ k: 'H', z: 3 }, { k: 'H', z: 4, teil: 'dazu' }]);
  assert.deepEqual(d(plus(30, 40, 4, 'analog')).stellen, [{ k: 'Z', z: 3 }, { k: 'Z', z: 4, teil: 'dazu' }]);
  assert.equal(d(plus(45000, 8000, 7, 'analog')), null, 'über 999 kein Material');
  for (let st = 1; st <= 7; st++) for (const a of stapel(st, 10)) {
    const b = d(a);
    if (b?.beschriftet) assert(!b.beschriftet.includes(a.loesung), `Strich verrät die Lösung: ${m.text(a)}`);
    assert.deepEqual(pruefeDarstellung(m, a), []);
  }
});

test('Plus und Minus: Prüfer rechnet nach, gleichwertige Schreibweisen zählen', () => {
  const a = plus(39700, 600, 7, 'plus_uebergang');
  assert(pruefe(m, a, '40 300').richtig);
  assert(pruefe(m, a, '040300').richtig);
  assert(!pruefe(m, a, '40200').richtig);
});

test('Plus und Minus: Denkfehler werden an der Antwort erkannt', () => {
  const f = (a, x) => pruefe(m, a, String(x)).fehler;
  assert.equal(f(plus(47, 8, 5, 'plus_uebergang'), 45), 'ohne_uebertrag');
  assert.equal(f(minus(53, 8, 5, 'minus_uebergang'), 55), 'kleiner_von_groesser');
  assert.equal(f(plus(34, 5, 4, 'plus_einer'), 84), 'stellen_vermischt');
  assert.equal(f(plus(34, 20, 4, 'zehner'), 36), 'stellen_vermischt');
  assert.equal(f(minus(9, 4, 1, 'minus'), 13), 'rechenzeichen');
  assert.equal(f(plus(8, 5, 3, 'plus_uebergang'), 12), 'um_eins');
  assert.equal(f(plus(8, 5, 3, 'plus_uebergang'), 14), 'um_eins');
  assert.equal(f(plus(48, 5, 5, 'plus_uebergang'), 54), 'unbekannt', 'eins daneben nur bis 20, wo das Kind zählt');
  assert.equal(f(plus(397, 5, 6, 'plus_uebergang'), 42), 'nullen');
  assert.equal(f(plus(80, 50, 6, 'analog'), 13), 'nullen', '13 statt 13Z');
  // Jeder Satz spricht den Denkfehler an, ohne Lob
  const satz = (a, art) => sage(m.fehler(a).find((x) => x.art === art).hinweis);
  assert.equal(satz(plus(380, 40, 6, 'plus_uebergang'), 'ohne_uebertrag'), 'Du kommst über den Hunderter. Rechne in Schritten.');
  for (let st = 1; st <= 7; st++) for (const a of stapel(st, 5)) for (const x of m.fehler(a)) assert(!/Fast|Super|Toll|Gut/.test(sage(x.hinweis)), sage(x.hinweis));
});

test('Plus und Minus: Fallen, Fehler finden und Ursachen', () => {
  assert.deepEqual(m.fallen(plus(397, 5, 6, 'plus_uebergang')), ['ohne_uebertrag', 'nullen']);
  assert.equal(m.vormachen(plus(397, 5, 6, 'plus_uebergang'), 'nullen'), 42);
  assert.equal(m.vormachen(plus(47, 8, 5, 'plus_uebergang'), 'ohne_uebertrag'), 45);
  assert.equal(m.vormachen(minus(53, 8, 5, 'minus_uebergang'), 'kleiner_von_groesser'), 55);
  assert.deepEqual(m.fallen(plus(6, 3, 1, 'plus')), []);
  // Stellen vermischt: bis 20 erkannt, aber keine Falle (sonst „Fehler finden“ mit 11 + 6 = 71)
  assert.equal(pruefe(m, plus(11, 6, 2, 'plus_einer'), '71').fehler, 'stellen_vermischt');
  assert.deepEqual(m.fallen(plus(11, 6, 2, 'plus_einer')), []);
  assert.deepEqual(m.fallen(plus(34, 5, 4, 'plus_einer')), ['stellen_vermischt']);
  assert.equal(ursacheVon('plusminus', 'plus_uebergang', 'ohne_uebertrag'), 'uebertrag');
  assert.equal(ursacheVon('plusminus', 'minus_uebergang', 'kleiner_von_groesser'), 'kleiner_von_groesser');
  assert.equal(ursacheVon('plusminus', 'plus', 'um_eins'), 'um_eins');
  assert.equal(ursacheVon('plusminus', 'analog', 'nullen'), 'null_platzhalter');
  assert.equal(ursacheVon('plusminus', 'zehner', 'stellen_vermischt'), 'plusminus.stellen_vermischt');
  for (const u of ['uebertrag', 'kleiner_von_groesser']) assert.deepEqual(URSACHEN[u].wurzel, { art: 'plusminus', stufe: 3 }, 'wo der Fehler zuerst vorkommt');
  // Eine Station mit Falle bringt mehr Aufgaben, die in den Fehler locken
  const mit = station(m, zufall(3), 6, 10, { fallen: ['nullen'] }).filter((a) => m.fallen(a).includes('nullen')).length;
  assert(mit >= 4, `${mit} Fallen für die Null`);
});

test('Plus und Minus: Beispiele zeigen den Kniff der Stufe', () => {
  const b = (st, v) => beispiel(m, st, v);
  assert.equal(b(3, 'plus_uebergang').frage, '9 + 2 = ?', 'über die 10, nicht 9 + 1');
  assert.equal(b(5, 'minus_uebergang').frage, '51 - 3 = ?');
  assert.equal(b(6, 'analog').frage, '90 + 20 = ?');
  assert.equal(b(4, 'analog').frage, '30 + 20 = ?');
  assert.equal(b(7, 'plus_uebergang').schritte.at(2), '4900 + 100 + 100 = 5100');
  for (let st = 1; st <= 7; st++) for (const v of PLUSMINUS[st - 1].varianten) {
    const a = m.einfachste(st, v);
    assert(a && pruefe(m, a, a.loesung).richtig, `${st} ${v}`);
    if (v.endsWith('uebergang')) assert(uebergang(a), `${st} ${v}: Beispiel mit Übergang`);
  }
});

test('Plus und Minus ist im Spiel wählbar und wird als eigene Art gespeichert', () => {
  assert(SPIELBAR.includes('plusminus'));
  assert.equal(MODULE.plusminus, m);
  const r = neueRunde(m, 5, 5);
  while (!r.fertig) antworte(r, [String(aktuelleFrage(r).loesung)]);
  assert.equal(r.bewertung, 'gekonnt');
  assert.equal(alsStation(r).art, 'plusminus');
  assert.equal(sage({ id: 'wald.art', werte: { art: 'plusminus' } }), 'Plus und Minus im Kopf');
});
