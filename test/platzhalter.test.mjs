// Eigene Tests für den Knoten „Gleichungen mit Platzhaltern“ (Entscheidungen 75 und 76). Die Regeln des Leitfadens prüft
// test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { platzhalterModul as m, PLATZHALTER, ergaenzen } from '../src/knoten/platzhalter.mjs';
import { zufall, station, pruefe, hilfe, beispiel, pruefeDarstellung, groessteZahl } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon } from '../src/ursachen.mjs';
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { neueRunde, aktuelleFrage, antworte, alsStation } from '../app/ablauf.mjs';
import { sage } from '../src/sprache/index.mjs';

const auf = (stufe, variante, felder) => ({ art: 'platzhalter', stufe, variante, ...felder });
const stapel = (st, n = 30) => Array.from({ length: n }, (_, i) => station(m, zufall(i * 7 + st), st)).flat();
// Die Rechenzeile als Text, ☐ für die Lücke
const zeile = (a) => m.darstellung(a).zeile.map((t) => (t.feld ? '☐' : t.zahl ?? sage(t.zeichen))).join(' ');

test('Platzhalter: Stufen passen zum Wald, Vorgänger stehen im Wald', () => {
  assert.equal(PLATZHALTER.length, arten.platzhalter.stufen.length);
  PLATZHALTER.forEach((e, i) => assert.equal(e.klasse, arten.platzhalter.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
  assert(kanten.some(([a, r, b, s]) => a === 'beziehungen' && r === 1 && b === 'platzhalter' && s === 1), 'Beziehungen S1 → S1');
  assert(kanten.some(([a, r, b, s]) => a === 'plusminus' && r === 5 && b === 'platzhalter' && s === 2), 'Plus und Minus S5 → S2');
  // Stufe 3 bleibt im Einmaleins, braucht also nicht Zahlen bis 1000 (Entscheidung 76)
  assert(!kanten.some(([a, r, b, s]) => a === 'zahlen' && r === 4 && b === 'platzhalter' && s === 3), 'Zahlen S4 → S3 gestrichen');
  assert.deepEqual(PLATZHALTER.map((e) => e.max), [20, 100, 100, 100]);
});

test('Platzhalter: 200 Stapel je Stufe, verschieden, im Zahlenraum, die Lücke ist nie das Ergebnis', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= PLATZHALTER.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max, varianten } = PLATZHALTER[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of varianten) assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
    for (const a of fr) {
      const name = `Stufe ${st}: ${zeile(a)}`, zahlen = [a.a, a.b, a.c, a.d, a.loesung].filter((n) => n !== undefined);
      for (const n of zahlen) assert(Number.isInteger(n) && n >= 2 && n <= max, `${name}: ${n} außerhalb 2 bis ${max}`);
      // Keine 10 als Zahl der Zeile bis 20, keine zwei gleichen Zahlen in der Zeile
      if (st === 1) assert(!zahlen.includes(10), `${name}: 10 in der Zeile`);
      assert.equal(new Set(zahlen).size, zahlen.length, `${name}: zwei gleiche Zahlen`);
      const d = m.darstellung(a);
      assert.notEqual(d.zeile.at(-1).feld, 'zahl', `${name}: die Lücke steht links`);
      assert.equal(d.bild, null, `${name}: kein Bild in der Frage`);
      // Bis 100 geht das Ergänzen über den Zehner, Stelle für Stelle abziehen ginge schief (47 + ☐ = 63)
      if (st === 2 && (a.variante === 'plus' || a.variante === 'minus_weg')) {
        const { u, o, zehner } = ergaenzen(a);
        assert(zehner && o % 10 < u % 10 && o % 10 !== 0, `${name}: über den Zehner`);
      }
      // Beide Seiten: d nie a oder b, bis 100 ist d ein Zehner
      if (a.variante === 'gleich') {
        assert(a.d !== a.a && a.d !== a.b && a.a + a.b === a.loesung + a.d, name);
        if (st === 2) assert(a.d % 10 === 0 && a.a % 10 && a.b % 10, `${name}: Zehner rechts`);
      }
      // Mal und Geteilt nur im Einmaleins: Faktoren 2 bis 9
      if (['mal', 'geteilt_start', 'geteilt_weg', 'mal_plus', 'mal_minus'].includes(a.variante)) {
        const f = a.variante === 'geteilt_start' ? [a.b, a.c] : a.variante === 'geteilt_weg' ? [a.c, a.loesung] : [a.a, a.loesung];
        assert(f.every((n) => n >= 2 && n <= 9), `${name}: nur Einmaleins`);
      }
      if (a.variante === 'geteilt_plus') assert(a.loesung / a.a <= 9, `${name}: nur Einmaleins`);
      if (st === 2 && a.variante === 'minus_start') assert(a.b <= 9 && (a.c % 10) + a.b > 10, `${name}: einstellig über den Zehner`);
    }
  }
});

test('Platzhalter: Schreibweise der Zeile, Hilfebild erst mit Hilfe 2 und ohne die Lösung', () => {
  assert.equal(zeile(auf(1, 'plus', { a: 3, c: 8, vorne: false, loesung: 5 })), '3 + ☐ = 8');
  assert.equal(zeile(auf(1, 'plus', { a: 6, c: 15, vorne: true, loesung: 9 })), '☐ + 6 = 15');
  assert.equal(zeile(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 })), '☐ − 7 = 25');
  assert.equal(zeile(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 })), '42 : ☐ = 7');
  assert.equal(zeile(auf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 })), '3 · ☐ + 5 = 26');
  assert.equal(zeile(auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 })), '☐ : 3 + 5 = 12');
  assert.equal(sage(m.darstellung(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })).anweisung), 'Ergänze die fehlende Zahl.');
  assert.equal(zeile(auf(1, 'gleich', { a: 8, b: 4, d: 5, vorne: false, loesung: 7 })), '8 + 4 = ☐ + 5');
  assert.equal(zeile(auf(1, 'gleich', { a: 8, b: 4, d: 5, vorne: true, loesung: 7 })), '☐ + 5 = 8 + 4');
  // Bis 20: das Feld zeigt die Zahl, von der aus ergänzt wird, eingekreist der Punkt, bis zu dem ergänzt wird
  assert.deepEqual(m.darstellung(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })).bildAlsHilfe, { typ: 'zehnerfeld', da: 3, leer: 7, ziel: 7 });
  assert.deepEqual(m.darstellung(auf(1, 'minus_weg', { a: 12, c: 5, loesung: 7 })).bildAlsHilfe, { typ: 'zwanzigerfeld', da: 5, leer: 15, ziel: 11 });
  // Beide Seiten: die Seite ohne Lücke als Material
  assert.deepEqual(m.darstellung(auf(1, 'gleich', { a: 8, b: 4, d: 5, loesung: 7 })).bildAlsHilfe, { typ: 'zwanzigerfeld', da: 8, dazu: 4, leer: 8 });
  assert.deepEqual(m.darstellung(auf(2, 'gleich', { a: 26, b: 15, d: 30, loesung: 11 })).bildAlsHilfe, { typ: 'hunderterfeld', da: 26, dazu: 15, leer: 59 });
  // Mal und Geteilt: das Punktefeld der Mal-Aufgabe, Reihen zu je gleich vielen Punkten
  const pf = (st, v, f) => m.darstellung(auf(st, v, f)).bildAlsHilfe;
  assert.deepEqual(pf(3, 'mal', { a: 6, c: 42, vorne: false, loesung: 7 }), { typ: 'punktefeld', reihen: 6, spalten: 7 });
  assert.deepEqual(pf(3, 'geteilt_start', { b: 6, c: 7, loesung: 42 }), { typ: 'punktefeld', reihen: 7, spalten: 6 });
  assert.deepEqual(pf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), { typ: 'punktefeld', reihen: 7, spalten: 6 });
  assert.deepEqual(pf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 }), { typ: 'punktefeld', reihen: 3, spalten: 7 });
  assert.deepEqual(pf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), { typ: 'punktefeld', reihen: 7, spalten: 3 });
  assert.deepEqual(m.darstellung(auf(1, 'minus_start', { b: 4, c: 9, loesung: 13 })).bildAlsHilfe, { typ: 'zwanzigerfeld', da: 9, dazu: 4, leer: 7 });
  // Bis 100: Rechenstrich mit Sprüngen, bis zum Zehner und weiter, beschriftet nur Zahlen der Zeile
  assert.deepEqual(m.darstellung(auf(2, 'plus', { a: 47, c: 63, loesung: 16 })).bildAlsHilfe,
    { typ: 'sprungstrich', start: 47, schritte: [3, 13], beschriftet: [47, 63] });
  assert.deepEqual(m.darstellung(auf(2, 'minus_weg', { a: 63, c: 47, loesung: 16 })).bildAlsHilfe,
    { typ: 'sprungstrich', start: 47, schritte: [3, 13], beschriftet: [47, 63] });
  assert.deepEqual(m.darstellung(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 })).bildAlsHilfe,
    { typ: 'sprungstrich', start: 25, schritte: [5, 2], beschriftet: [25] });
  for (let st = 1; st <= 4; st++) for (const a of stapel(st, 10)) {
    const b = m.darstellung(a).bildAlsHilfe;
    assert(b, `${zeile(a)}: Hilfebild in jeder Stufe`);
    if (st >= 3) assert(b.typ === 'punktefeld' && b.reihen <= 9 && b.spalten <= 9, zeile(a));
    if (b.typ === 'sprungstrich') {
      assert(!b.beschriftet.includes(a.loesung), zeile(a));
      assert.equal(groessteZahl(b), Math.max(a.a ?? 0, a.c, a.loesung), zeile(a));
    }
    assert.deepEqual(pruefeDarstellung(m, a), [], zeile(a));
  }
});

test('Platzhalter: Hilfen in drei Stufen mit den Zahlen der Aufgabe, Hilfe 2 fragt nach der Zahl', () => {
  const h = (a) => [1, 2, 3].map((i) => hilfe(m, a, i));
  assert.deepEqual(h(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })), ['Wie viel fehlt von 3 bis 8? Ergänze.', 'Zähle von 3 weiter bis 8. Wie viele Schritte sind das?', 'Von 3 bis 8 sind es 5.']);
  assert.deepEqual(h(auf(1, 'plus', { a: 7, c: 13, loesung: 6 })).slice(1),
    ['Von 7 bis 10 sind 3. Von 10 bis 13 sind 3. 3 + 3 = ?', 'Von 7 bis 13: 3 + 3 = 6']);
  assert.deepEqual(h(auf(1, 'minus_weg', { a: 12, c: 5, loesung: 7 })),
    ['Wie viel kommt weg? Ergänze von 5 bis 12.', 'Von 5 bis 10 sind 5. Von 10 bis 12 sind 2. 5 + 2 = ?', 'Von 5 bis 12: 5 + 2 = 7']);
  assert.deepEqual(h(auf(1, 'minus_start', { b: 4, c: 9, loesung: 13 })),
    ['Rechne rückwärts: Was weggenommen wurde, kommt wieder dazu.', 'Leg die 4 wieder dazu: 9 + 4 = ?', '9 + 4 = 13']);
  assert.deepEqual(h(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 })).slice(1),
    ['Leg die 7 in Schritten dazu: 25 + 5 = 30. Dann 30 + 2 = ?', '25 + 5 + 2 = 32']);
  assert.deepEqual(h(auf(1, 'gleich', { a: 8, b: 4, d: 5, loesung: 7 })),
    ['Rechne erst die Seite ohne Lücke aus. Beide Seiten sind gleich viel.', '8 + 4 = 12. Dann 12 − 5 = ?', '8 + 4 = 12, 12 − 5 = 7']);
  assert.deepEqual(h(auf(3, 'mal', { a: 6, c: 42, loesung: 7 })),
    ['Welche Zahl mal 6 ergibt 42? Rechne mit Geteilt.', 'Die Umkehraufgabe: 42 : 6 = ?', '42 : 6 = 7']);
  assert.deepEqual(h(auf(3, 'geteilt_start', { b: 6, c: 7, loesung: 42 })).slice(1), ['Die Umkehraufgabe: 7 · 6 = ?', '7 · 6 = 42']);
  assert.deepEqual(h(auf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 })),
    ['Rechne rückwärts: erst das Plus rückgängig, dann das Mal.', '26 − 5 = 21. Dann 21 : 3 = ?', '26 − 5 = 21, 21 : 3 = 7']);
  assert.equal(hilfe(m, auf(4, 'mal_minus', { a: 3, b: 4, c: 17, loesung: 7 }), 2), '17 + 4 = 21. Dann 21 : 3 = ?');
  assert.equal(hilfe(m, auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), 2), '12 − 5 = 7. Dann 7 · 3 = ?');
});

test('Platzhalter: Denkfehler werden an der Antwort erkannt, ohne Lob', () => {
  const f = (a, antwort) => pruefe(m, a, antwort).fehler;
  const plus = auf(1, 'plus', { a: 3, c: 8, loesung: 5 });
  assert.equal(f(plus, '11'), 'gleichheitszeichen', '3 + ☐ = 8 → 11');
  assert.equal(f(plus, '6'), 'um_eins');
  assert.equal(f(auf(2, 'plus', { a: 47, c: 63, loesung: 16 }), '24'), 'kleiner_von_groesser', '63 − 47 Stelle für Stelle');
  assert.equal(f(auf(2, 'minus_weg', { a: 63, c: 47, loesung: 16 }), '24'), 'kleiner_von_groesser');
  assert.equal(f(auf(1, 'minus_start', { b: 4, c: 9, loesung: 13 }), '5'), 'umkehr_falsch', '☐ − 4 = 9 → 5');
  assert.equal(f(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 }), '22'), 'ohne_uebertrag');
  assert.equal(f(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 }), '18'), 'umkehr_falsch');
  assert.equal(f(auf(3, 'mal', { a: 6, c: 42, loesung: 7 }), '36'), 'rechenzeichen', '6 · ☐ = 42 → 36');
  // Beide Seiten: das Ergebnis links in die Lücke (8 + 4 = ☐ + 5 → 12) oder mit allen Zahlen gerechnet (→ 17)
  const gleich = auf(1, 'gleich', { a: 8, b: 4, d: 5, loesung: 7 });
  assert.equal(f(gleich, '12'), 'gleichheitszeichen');
  assert.equal(f(gleich, '17'), 'gleichheitszeichen');
  assert.equal(m.vormachen(gleich, 'gleichheitszeichen'), 12);
  assert.deepEqual(m.fallen(gleich), ['gleichheitszeichen']);
  assert.equal(f(auf(3, 'geteilt_start', { b: 2, c: 8, loesung: 16 }), '4'), 'umkehr_falsch', '☐ : 2 = 8 → 4');
  const zwei = auf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 });
  assert.equal(f(zwei, '21'), 'zwischenergebnis', '3 · ☐ + 5 = 26 → 21');
  assert.equal(f(zwei, '31'), 'unbekannt', '31 : 3 ist keine ganze Zahl');
  assert.equal(f(auf(4, 'mal_plus', { a: 2, b: 4, c: 14, loesung: 5 }), '9'), 'nicht_umgedreht', '(14 + 4) : 2');
  const satz = (a, art) => sage(m.fehler(a).find((x) => x.art === art).hinweis);
  assert.equal(satz(zwei, 'zwischenergebnis'), 'Das ist erst der erste Schritt. Mach noch das Mal rückgängig.');
  assert.equal(satz(auf(3, 'mal', { a: 6, c: 42, loesung: 7 }), 'rechenzeichen'), 'Rückwärts rechnest du hier mit Geteilt, nicht mit Minus.');
  assert.equal(satz(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), 'rechenzeichen'), 'Hier rechnest du mit Geteilt, nicht mit Minus.');
  assert.equal(satz(auf(3, 'geteilt_start', { b: 2, c: 8, loesung: 16 }), 'umkehr_falsch'), 'Rechne rückwärts: Mal macht das Geteilt rückgängig.');
  // Eins daneben nur bis 20, wo das Kind zählt
  assert(!m.fehler(auf(2, 'plus', { a: 47, c: 63, loesung: 16 })).some((x) => x.art === 'um_eins'));
  for (let st = 1; st <= 4; st++) for (const a of stapel(st, 5)) for (const x of m.fehler(a)) assert(!/Fast|Super|Toll|Gut/.test(sage(x.hinweis)), sage(x.hinweis));
});

test('Platzhalter: Fallen nur im Zahlenraum, Fehler finden und Ursachen', () => {
  assert.deepEqual(m.fallen(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })), ['gleichheitszeichen']);
  assert.deepEqual(m.fallen(auf(1, 'plus', { a: 6, c: 15, loesung: 9 })), [], '6 + 15 = 21 liegt über 20');
  assert.deepEqual(m.fallen(auf(2, 'plus', { a: 47, c: 63, loesung: 16 })), ['kleiner_von_groesser'], '110 liegt über 100');
  assert.deepEqual(m.fallen(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 })), ['umkehr_falsch', 'ohne_uebertrag']);
  assert.deepEqual(m.fallen(auf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 })), ['zwischenergebnis']);
  assert.deepEqual(m.fallen(auf(3, 'mal', { a: 6, c: 42, loesung: 7 })), []);
  assert.equal(m.vormachen(auf(1, 'plus', { a: 3, c: 8, loesung: 5 }), 'gleichheitszeichen'), 11);
  assert.equal(ursacheVon('platzhalter', 'plus', 'gleichheitszeichen'), 'gleichheitszeichen');
  assert.equal(ursacheVon('platzhalter', 'minus_start', 'ohne_uebertrag'), 'uebertrag');
  assert.equal(ursacheVon('platzhalter', 'plus', 'kleiner_von_groesser'), 'kleiner_von_groesser');
  assert.equal(ursacheVon('platzhalter', 'plus', 'um_eins'), 'um_eins');
  assert.equal(ursacheVon('platzhalter', 'mal_plus', 'zwischenergebnis'), 'platzhalter.zwischenergebnis');
  const mit = station(m, zufall(3), 1, 10, { fallen: ['gleichheitszeichen'] }).filter((a) => m.fallen(a).includes('gleichheitszeichen')).length;
  assert(mit >= 2, `${mit} Fallen für das Gleichheitszeichen`);
  const fr = station(m, zufall(5), 4, 10, { fallen: ['zwischenergebnis'], vormachen: ['zwischenergebnis'] });
  const v = fr.find((a) => a.vorgemacht !== undefined);
  assert(v && !m.istRichtig(v, v.vorgemacht), 'Fehler finden zeigt das Zwischenergebnis');
});

test('Platzhalter: Beispiele zeigen den Kniff der Stufe', () => {
  const b = (st, v) => beispiel(m, st, v);
  assert.equal(b(1, 'plus').frage, '3 + ? = 8', 'wie im Bildungsplan');
  assert.equal(b(2, 'minus_start').frage, '? - 7 = 25', 'wie im Bildungsplan');
  assert.equal(b(2, 'plus').schritte.at(1), 'Von 47 bis 50 sind 3. Von 50 bis 52 sind 2. 3 + 2 = ?', 'über den Zehner');
  assert.equal(b(4, 'mal_plus').frage, '2 * ? + 3 = 11');
  for (let st = 1; st <= 4; st++) for (const v of PLATZHALTER[st - 1].varianten) {
    const a = m.einfachste(st, v);
    assert(a && pruefe(m, a, a.loesung).richtig, `${st} ${v}`);
  }
});

test('Platzhalter: Das Beispiel kommt nie in den Stapel, auch nicht gespiegelt (☐ · 2 = 6 zu 2 · ☐ = 6)', () => {
  const kern = (a) => JSON.stringify([a.variante, a.a, a.b, a.c, a.d]);
  for (let st = 1; st <= 4; st++) {
    const bsp = new Set(PLATZHALTER[st - 1].varianten.map((v) => kern(m.einfachste(st, v))));
    for (let seed = 1; seed <= 300; seed++) for (const a of station(m, zufall(seed * 7 + st), st)) assert(!bsp.has(kern(a)), `Stufe ${st}: ${zeile(a)}`);
  }
  assert.equal(m.text(auf(3, 'mal', { a: 2, c: 6, vorne: true })), m.text(auf(3, 'mal', { a: 2, c: 6, vorne: false })));
});

test('Platzhalter: Der Prüfer setzt die Antwort ein und rechnet nach', () => {
  assert(m.istRichtig(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), ' 06 '));
  assert(!m.istRichtig(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), '0'));
  assert(!m.istRichtig(auf(1, 'plus', { a: 3, c: 8, loesung: 5 }), ''));
  assert(m.istRichtig(auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), '21'));
  assert(!m.istRichtig(auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), '22'));
  assert(m.istRichtig(auf(1, 'gleich', { a: 8, b: 4, d: 5, loesung: 7 }), '7'));
  assert(!m.istRichtig(auf(1, 'gleich', { a: 8, b: 4, d: 5, loesung: 7 }), '12'));
});

test('Platzhalter ist im Spiel wählbar und wird als eigene Art gespeichert', () => {
  assert(SPIELBAR.includes('platzhalter'));
  assert.equal(MODULE.platzhalter, m);
  const r = neueRunde(m, 1, 5);
  while (!r.fertig) antworte(r, [String(aktuelleFrage(r).loesung)]);
  assert.equal(r.bewertung, 'gekonnt');
  assert.equal(alsStation(r).art, 'platzhalter');
  assert.equal(sage({ id: 'wald.art', werte: { art: 'platzhalter' } }), 'Gleichungen mit Platzhaltern');
});
