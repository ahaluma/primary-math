// Eigene Tests für den Knoten „Gleichungen mit Platzhaltern“ (Entscheidung 75). Die Regeln des Leitfadens prüft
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
});

test('Platzhalter: 200 Stapel je Stufe, verschieden, im Zahlenraum, die Lücke ist nie das Ergebnis', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= PLATZHALTER.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max, varianten } = PLATZHALTER[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of varianten) assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
    for (const a of fr) {
      const name = `Stufe ${st}: ${zeile(a)}`, zahlen = [a.a, a.b, a.c, a.loesung].filter((n) => n !== undefined);
      for (const n of zahlen) assert(Number.isInteger(n) && n >= 2 && n <= max, `${name}: ${n} außerhalb 2 bis ${max}`);
      // Keine 10 als Zahl der Zeile bis 20, keine zwei gleichen Zahlen in der Zeile
      if (st === 1) assert(!zahlen.includes(10), `${name}: 10 in der Zeile`);
      assert.equal(new Set(zahlen).size, zahlen.length, `${name}: zwei gleiche Zahlen`);
      const d = m.darstellung(a);
      assert.notEqual(d.zeile.at(-1).feld, 'zahl', `${name}: die Lücke steht links`);
      assert.equal(d.bild, null, `${name}: kein Bild in der Frage`);
      // Bis 100 geht das Ergänzen über den Zehner, Stelle für Stelle abziehen ginge schief (47 + ☐ = 63)
      if (st === 2 && a.variante !== 'minus_start') {
        const { u, o, zehner } = ergaenzen(a);
        assert(zehner && o % 10 < u % 10 && o % 10 !== 0, `${name}: über den Zehner`);
      }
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
  // Bis 20: das Feld zeigt die Zahl, von der aus ergänzt wird, der Rest bleibt leer
  assert.deepEqual(m.darstellung(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })).bildAlsHilfe, { typ: 'zehnerfeld', da: 3, leer: 7 });
  assert.deepEqual(m.darstellung(auf(1, 'minus_weg', { a: 12, c: 5, loesung: 7 })).bildAlsHilfe, { typ: 'zwanzigerfeld', da: 5, leer: 15 });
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
    if (st >= 3) { assert.equal(b, null, 'Mal und Geteilt: noch kein Punktefeld'); continue; }
    assert(b, `${zeile(a)}: Hilfebild bis 100`);
    if (b.typ === 'sprungstrich') {
      assert(!b.beschriftet.includes(a.loesung), zeile(a));
      assert.equal(groessteZahl(b), Math.max(a.a ?? 0, a.c, a.loesung), zeile(a));
    }
    assert.deepEqual(pruefeDarstellung(m, a), [], zeile(a));
  }
});

test('Platzhalter: Hilfen in drei Stufen mit den Zahlen der Aufgabe, Hilfe 2 fragt nach der Zahl', () => {
  const h = (a) => [1, 2, 3].map((i) => hilfe(m, a, i));
  assert.deepEqual(h(auf(1, 'plus', { a: 3, c: 8, loesung: 5 })), ['Wie viel fehlt von 3 bis 8? Ergänze.', 'Von 3 bis 8: 8 − 3 = ?', '8 − 3 = 5']);
  assert.deepEqual(h(auf(1, 'plus', { a: 7, c: 13, loesung: 6 })).slice(1),
    ['Von 7 bis 10 sind 3. Von 10 bis 13 sind 3. 3 + 3 = ?', 'Von 7 bis 13 sind 3 + 3 = 6']);
  assert.deepEqual(h(auf(1, 'minus_weg', { a: 12, c: 5, loesung: 7 })),
    ['Wie viel kommt weg? Ergänze von 5 bis 12.', 'Von 5 bis 10 sind 5. Von 10 bis 12 sind 2. 5 + 2 = ?', 'Von 5 bis 12 sind 5 + 2 = 7']);
  assert.deepEqual(h(auf(1, 'minus_start', { b: 4, c: 9, loesung: 13 })),
    ['Rechne rückwärts: Was weggenommen wurde, kommt wieder dazu.', 'Leg die 4 wieder dazu: 9 + 4 = ?', '9 + 4 = 13']);
  assert.deepEqual(h(auf(2, 'minus_start', { b: 7, c: 25, loesung: 32 })).slice(1),
    ['Leg die 7 in Schritten dazu: 25 + 5 = 30. Dann 30 + 2 = ?', '25 + 5 + 2 = 32']);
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
  assert.equal(f(auf(3, 'geteilt_start', { b: 2, c: 8, loesung: 16 }), '4'), 'umkehr_falsch', '☐ : 2 = 8 → 4');
  const zwei = auf(4, 'mal_plus', { a: 3, b: 5, c: 26, loesung: 7 });
  assert.equal(f(zwei, '21'), 'zwischenergebnis', '3 · ☐ + 5 = 26 → 21');
  assert.equal(f(zwei, '31'), 'unbekannt', '31 : 3 ist keine ganze Zahl');
  assert.equal(f(auf(4, 'mal_plus', { a: 2, b: 4, c: 14, loesung: 5 }), '9'), 'nicht_umgedreht', '(14 + 4) : 2');
  const satz = (a, art) => sage(m.fehler(a).find((x) => x.art === art).hinweis);
  assert.equal(satz(zwei, 'zwischenergebnis'), 'Das ist erst der erste Schritt. Mach noch das Mal rückgängig.');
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

test('Platzhalter: Der Prüfer setzt die Antwort ein und rechnet nach', () => {
  assert(m.istRichtig(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), ' 06 '));
  assert(!m.istRichtig(auf(3, 'geteilt_weg', { a: 42, c: 7, loesung: 6 }), '0'));
  assert(!m.istRichtig(auf(1, 'plus', { a: 3, c: 8, loesung: 5 }), ''));
  assert(m.istRichtig(auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), '21'));
  assert(!m.istRichtig(auf(4, 'geteilt_plus', { a: 3, b: 5, c: 12, loesung: 21 }), '22'));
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
