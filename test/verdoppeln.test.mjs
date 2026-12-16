// Eigene Tests für den Knoten „Verdoppeln und Halbieren“ (Entscheidung 77). Die Regeln des Leitfadens prüft
// test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdoppelnModul as m, VERDOPPELN, zerlegung, ohneUebertrag, nebeneinander } from '../src/knoten/verdoppeln.mjs';
import { zufall, station, pruefe, hilfe, beispiel, pruefeDarstellung, groessteZahl, DARSTELLUNG } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon } from '../src/ursachen.mjs';
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { neueRunde, aktuelleFrage, antworte, alsStation } from '../app/ablauf.mjs';
import { sage } from '../src/sprache/index.mjs';

const auf = (stufe, variante, zahl) => ({ art: 'verdoppeln', stufe, variante, zahl, loesung: variante === 'verdoppeln' ? 2 * zahl : zahl / 2 });
const zeile = (a) => m.darstellung(a).zeile.map((t) => (t.feld ? '☐' : t.zahl ?? sage(t.zeichen))).join(' ');
const stapel = (st, n = 30) => Array.from({ length: n }, (_, i) => station(m, zufall(i * 7 + st), st)).flat();
const ziffer = (n, p) => Math.floor(n / p) % 10;

test('Verdoppeln: Stufen passen zum Wald, Vorgänger und Nachfolger stehen im Wald', () => {
  assert.equal(VERDOPPELN.length, arten.verdoppeln.stufen.length);
  VERDOPPELN.forEach((e, i) => assert.equal(e.klasse, arten.verdoppeln.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
  for (const [r, s] of [[2, 1], [3, 2], [4, 3]])
    assert(kanten.some(([a, x, b, y]) => a === 'zahlen' && x === r && b === 'verdoppeln' && y === s), `Zahlen S${r} → S${s}`);
  assert(kanten.some(([a, , b, y]) => a === 'verdoppeln' && b === 'teilbarkeit' && y === 1), 'Nachfolger Gerade, ungerade, Teiler');
  assert.deepEqual(VERDOPPELN.map((e) => e.max), [20, 100, 1000]);
  assert(DARSTELLUNG.verben.includes('Verdopple') && DARSTELLUNG.verben.includes('Halbiere'));
});

test('Verdoppeln: 200 Stapel je Stufe, verschieden, im Zahlenraum, jede Aufgabe zeigt den Kniff', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= 3; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max } = VERDOPPELN[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of ['verdoppeln', 'halbieren']) assert(fr.some((a) => a.variante === v), `Stufe ${st}: ${v} fehlt`);
    for (const a of fr) {
      const name = `Stufe ${st}: ${a.variante} ${a.zahl}`, gross = a.variante === 'verdoppeln' ? a.loesung : a.zahl;
      assert(gross <= max && gross > max / 10, `${name}: im Zahlenraum der Stufe`);
      assert(m.istRichtig(a, a.loesung), name);
      if (st === 1) assert(a.variante === 'verdoppeln' ? a.zahl >= 2 && a.zahl <= 9 : a.zahl >= 4 && a.zahl <= 18, `${name}: nichts Leeres wie 1 + 1 oder 10 + 10`);
      // Ab Stufe 2: Jede Verdopplung hat einen Übertrag, jede Halbierung ungerade Zehner oder Hunderter
      if (st >= 2 && a.variante === 'verdoppeln') assert(ziffer(a.zahl, 1) >= 5 || ziffer(a.zahl, 10) >= 5, `${name}: ohne Übertrag`);
      if (st === 2 && a.variante === 'verdoppeln') assert(ziffer(a.zahl, 1) >= 5, `${name}: Übertrag bei den Einern`);
      if (st === 2 && a.variante === 'halbieren') assert(ziffer(a.zahl, 10) % 2 === 1, `${name}: ungerade Zehner`);
      if (st === 3 && a.variante === 'halbieren') assert(ziffer(a.zahl, 100) % 2 === 1 && a.loesung % 10 === 0, `${name}: ungerade Hunderter`);
      if (st === 3 && a.variante === 'verdoppeln') assert(a.zahl >= 101 && a.zahl <= 499, name);
    }
    // Ab Stufe 2 kommen eine Aufgabe und ihre Umkehrung nicht zusammen (36 verdoppeln, 72 halbieren)
    if (st >= 2) {
      const familien = fr.map((a) => (a.variante === 'verdoppeln' ? a.zahl : a.loesung));
      assert.equal(new Set(familien).size, 10, `Stufe ${st}: Aufgabe und Umkehrung im selben Stapel`);
    }
  }
});

test('Verdoppeln: Schreibweise 7 → ☐, Anweisung, Hilfebild erst mit Hilfe 2 und ohne fertiges Ergebnis', () => {
  assert.equal(zeile(auf(1, 'verdoppeln', 7)), '7 → ☐');
  assert.equal(zeile(auf(2, 'halbieren', 74)), '74 → ☐');
  assert.equal(sage(m.darstellung(auf(1, 'verdoppeln', 7)).anweisung), 'Verdopple die Zahl.');
  assert.equal(sage(m.darstellung(auf(3, 'halbieren', 540)).anweisung), 'Halbiere die Zahl.');
  const bild = (st, v, n) => m.darstellung(auf(st, v, n)).bildAlsHilfe;
  // Bis 20: die Doppelreihe, nach 5 die Lücke (5 + 5 und 2 + 2)
  assert.deepEqual(bild(1, 'verdoppeln', 7), { typ: 'punktefeld', reihen: 2, spalten: 7 });
  assert.deepEqual(bild(1, 'halbieren', 14), { typ: 'punktefeld', reihen: 2, spalten: 7 });
  // Ab 100: Stellenmaterial, beim Verdoppeln die Zahl zweimal, die zweite rot
  assert.deepEqual(bild(2, 'verdoppeln', 36), { typ: 'stellenmaterial', da: 36, dazu: 36,
    stellen: [{ k: 'Z', z: 3 }, { k: 'Z', z: 3, teil: 'dazu' }, { k: 'E', z: 6 }, { k: 'E', z: 6, teil: 'dazu' }] });
  assert.deepEqual(bild(3, 'verdoppeln', 405).stellen.map((s) => `${s.z}${s.k}`), ['4H', '4H', '5E', '5E'], 'leere Stelle zeigt nichts');
  // Beim Halbieren entbündelt in gerade Zehner und den Rest: 74 als 6 Stangen und 14 Punkte
  assert.deepEqual(bild(2, 'halbieren', 74), { typ: 'stellenmaterial', da: 74, stellen: [{ k: 'Z', z: 6 }, { k: 'E', z: 14 }] });
  assert.deepEqual(bild(2, 'halbieren', 70), { typ: 'stellenmaterial', da: 70, stellen: [{ k: 'Z', z: 6 }, { k: 'E', z: 10 }] });
  assert.deepEqual(bild(3, 'halbieren', 540), { typ: 'stellenmaterial', da: 540, stellen: [{ k: 'H', z: 4 }, { k: 'Z', z: 14 }] });
  for (let st = 1; st <= 3; st++) for (const a of stapel(st, 10)) {
    const d = m.darstellung(a), b = d.bildAlsHilfe;
    assert.equal(d.bild, null, 'kein Bild in der Frage');
    assert(b, 'Hilfebild in jeder Stufe');
    // Das Material zeigt genau die Zahl der Aufgabe (beim Verdoppeln zweimal), nie die Hälfte als eigene Gruppe
    if (b.typ === 'stellenmaterial') {
      const wert = { H: 100, Z: 10, E: 1 }, summe = b.stellen.reduce((s, x) => s + x.z * wert[x.k], 0);
      assert.equal(summe, a.variante === 'verdoppeln' ? 2 * a.zahl : a.zahl, `${zeile(a)}: Material`);
      assert(groessteZahl(b) <= 999);
    }
    assert.deepEqual(pruefeDarstellung(m, a), [], zeile(a));
  }
});

test('Verdoppeln: Hilfen in drei Stufen, Hilfe 2 bleibt beim Weg aus Hilfe 1 und fragt nach der Zahl', () => {
  const h = (a) => [1, 2, 3].map((i) => hilfe(m, a, i));
  assert.deepEqual(h(auf(1, 'verdoppeln', 4)), ['Verdoppeln heißt: Die Zahl kommt noch einmal dazu.', '4 + 4 = ?', '4 + 4 = 8']);
  assert.deepEqual(h(auf(1, 'verdoppeln', 7)),
    ['Verdopple die 5 und den Rest einzeln. Rechne dann zusammen.', '5 + 5 = 10 und 2 + 2 = 4. 10 + 4 = ?', '7 + 7: 10 + 4 = 14']);
  assert.deepEqual(h(auf(1, 'halbieren', 8)),
    ['Halbieren heißt: in zwei gleich große Teile teilen.', 'Lege 8 in zwei gleich lange Reihen. Wie viele sind in einer Reihe?', '4 + 4 = 8. Die Hälfte von 8 ist 4.']);
  assert.deepEqual(h(auf(1, 'halbieren', 14)),
    ['Zerlege in 10 und den Rest. Halbiere beide Teile.', '14 = 10 + 4. Die Hälfte: 5 + 2 = ?', 'Die Hälfte von 14: 5 + 2 = 7']);
  assert.deepEqual(h(auf(2, 'verdoppeln', 36)),
    ['Verdopple Zehner und Einer einzeln. Rechne dann zusammen.', '36 = 30 + 6. Das Doppelte: 60 + 12 = ?', '60 + 12 = 72']);
  assert.deepEqual(h(auf(2, 'halbieren', 74)),
    ['Zerlege in gerade Zehner und den Rest. Halbiere beide Teile.', '74 = 60 + 14. Die Hälfte: 30 + 7 = ?', 'Die Hälfte von 74: 30 + 7 = 37']);
  assert.equal(hilfe(m, auf(2, 'halbieren', 70), 2), '70 = 60 + 10. Die Hälfte: 30 + 5 = ?', 'ungerade Zehner');
  assert.deepEqual(h(auf(3, 'verdoppeln', 236)).slice(0, 2),
    ['Verdopple Hunderter, Zehner und Einer einzeln. Rechne dann zusammen.', '236 = 200 + 30 + 6. Das Doppelte: 400 + 60 + 12 = ?']);
  assert.equal(hilfe(m, auf(3, 'verdoppeln', 270), 1), 'Verdopple Hunderter und Zehner einzeln. Rechne dann zusammen.');
  assert.equal(hilfe(m, auf(3, 'verdoppeln', 405), 3), '800 + 10 = 810');
  assert.deepEqual(h(auf(3, 'halbieren', 700)).slice(1), ['700 = 600 + 100. Die Hälfte: 300 + 50 = ?', 'Die Hälfte von 700: 300 + 50 = 350']);
  assert.deepEqual(zerlegung(auf(3, 'halbieren', 540)), { gerade: 400, rest: 140 });
  assert.equal(zerlegung(auf(1, 'halbieren', 8)), null);
});

test('Verdoppeln: Denkfehler werden an der Antwort erkannt, ohne Lob', () => {
  const f = (a, antwort) => pruefe(m, a, antwort).fehler;
  const v36 = auf(2, 'verdoppeln', 36);
  assert.equal(f(v36, '62'), 'ohne_uebertrag', '36 → 62: Ziffern einzeln, Übertrag vergessen');
  assert.equal(f(v36, '66'), 'eine_stelle', '36 → 66: nur die Zehner verdoppelt');
  assert.equal(f(v36, '42'), 'eine_stelle', '36 → 42: nur die Einer verdoppelt');
  assert.equal(f(v36, '612'), 'nebeneinander', '36 → 612');
  assert.equal(f(v36, '18'), 'verwechselt');
  assert.equal(f(auf(3, 'verdoppeln', 270), '440'), 'ohne_uebertrag', '270 → 440');
  assert.equal(f(auf(3, 'verdoppeln', 270), '4140'), 'nebeneinander');
  assert.equal(ohneUebertrag(375), 640);
  assert.equal(nebeneinander(405), 8010);
  // Halbieren: Ziffern einzeln, abgerundet oder aufgerundet
  assert.equal(f(auf(2, 'halbieren', 70), '30'), 'ziffern_einzeln', 'die Hälfte von 70 → 30');
  assert.equal(f(auf(2, 'halbieren', 70), '40'), 'ziffern_einzeln', 'die Hälfte von 70 → 40');
  assert.equal(f(auf(2, 'halbieren', 50), '20'), 'ziffern_einzeln', 'die Hälfte von 50 → 20');
  assert.equal(f(auf(2, 'halbieren', 74), '32'), 'ziffern_einzeln');
  assert.equal(f(auf(3, 'halbieren', 540), '220'), 'ziffern_einzeln');
  assert.equal(f(auf(1, 'halbieren', 14), '28'), 'verwechselt');
  // Eins daneben nur bis 20, wo das Kind Punkte zählt
  assert.equal(f(auf(1, 'verdoppeln', 7), '13'), 'um_eins');
  assert(!m.fehler(v36).some((x) => x.art === 'um_eins'));
  const satz = (a, art) => sage(m.fehler(a).find((x) => x.art === art).hinweis);
  assert.equal(satz(v36, 'ohne_uebertrag'), 'Das Doppelte der Einer ist mehr als 9. Denk an den Übertrag.');
  assert.equal(satz(auf(3, 'verdoppeln', 270), 'ohne_uebertrag'), 'Das Doppelte der Zehner ist mehr als 9. Denk an den Übertrag.');
  assert.equal(satz(auf(2, 'halbieren', 70), 'ziffern_einzeln'), 'Die Zehner sind ungerade. Zerlege in gerade Zehner und den Rest.');
  assert.equal(satz(auf(3, 'halbieren', 540), 'ziffern_einzeln'), 'Die Hunderter sind ungerade. Zerlege in gerade Hunderter und den Rest.');
  for (let st = 1; st <= 3; st++) for (const a of stapel(st, 5)) for (const x of m.fehler(a)) assert(!/Fast|Super|Toll|Gut/.test(sage(x.hinweis)), sage(x.hinweis));
});

test('Verdoppeln: Jede Aufgabe ab Stufe 2 lockt in einen typischen Fehler, Fehler finden und Ursachen', () => {
  assert.deepEqual(m.fallen(auf(2, 'verdoppeln', 36)), ['ohne_uebertrag', 'eine_stelle'], '612 liegt über 100, nur erkannt');
  assert.deepEqual(m.fallen(auf(2, 'halbieren', 70)), ['ziffern_einzeln']);
  assert.deepEqual(m.fallen(auf(1, 'verdoppeln', 7)), []);
  for (let st = 2; st <= 3; st++) for (const a of stapel(st, 10)) {
    const fallen = m.fallen(a);
    assert(a.variante === 'verdoppeln' ? fallen.includes('ohne_uebertrag') : fallen.includes('ziffern_einzeln'), `Stufe ${st}: ${a.variante} ${a.zahl}`);
  }
  assert.equal(m.vormachen(auf(2, 'verdoppeln', 36), 'ohne_uebertrag'), 62);
  assert.equal(m.vormachen(auf(2, 'halbieren', 70), 'ziffern_einzeln'), 30);
  assert.equal(ursacheVon('verdoppeln', 'verdoppeln', 'ohne_uebertrag'), 'uebertrag');
  assert.equal(ursacheVon('verdoppeln', 'halbieren', 'um_eins'), 'um_eins');
  assert.equal(ursacheVon('verdoppeln', 'halbieren', 'ziffern_einzeln'), 'verdoppeln.ziffern_einzeln');
  const fr = station(m, zufall(5), 2, 10, { fallen: ['ziffern_einzeln'], vormachen: ['ziffern_einzeln'] });
  const v = fr.find((a) => a.vorgemacht !== undefined);
  assert(v && v.variante === 'halbieren' && !m.istRichtig(v, v.vorgemacht), 'Fehler finden zeigt die einzeln halbierten Ziffern');
});

test('Verdoppeln: Beispiele zeigen den Kniff der Stufe und kommen nie in den Stapel', () => {
  const b = (st, v) => beispiel(m, st, v);
  assert.equal(b(1, 'verdoppeln').schritte.at(1), '5 + 5 = 10 und 1 + 1 = 2. 10 + 2 = ?', 'die erste Verdopplung über die 10');
  assert.equal(b(2, 'verdoppeln').aufgabe.zahl, 15, 'die kleinste mit Übertrag');
  assert.equal(b(2, 'halbieren').aufgabe.zahl, 30, 'ungerade Zehner');
  assert.equal(b(3, 'halbieren').aufgabe.zahl, 300, 'ungerade Hunderter');
  for (let st = 1; st <= 3; st++) {
    const bsp = VERDOPPELN[st - 1].varianten.map((v) => m.einfachste(st, v));
    for (const a of bsp) assert(pruefe(m, a, a.loesung).richtig);
    const zahlen = new Set(bsp.map((a) => `${a.variante} ${a.zahl}`));
    for (const a of stapel(st, 300)) assert(!zahlen.has(`${a.variante} ${a.zahl}`), `Stufe ${st}: ${a.variante} ${a.zahl}`);
  }
});

test('Verdoppeln: Der Prüfer rechnet nach', () => {
  assert(m.istRichtig(auf(2, 'verdoppeln', 36), ' 72 '));
  assert(!m.istRichtig(auf(2, 'verdoppeln', 36), '62'));
  assert(m.istRichtig(auf(3, 'halbieren', 700), '350'));
  assert(!m.istRichtig(auf(3, 'halbieren', 700), ''));
  assert(m.istRichtig(auf(1, 'halbieren', 8), '04'));
});

test('Verdoppeln ist im Spiel wählbar und wird als eigene Art gespeichert', () => {
  assert(SPIELBAR.includes('verdoppeln'));
  assert.equal(MODULE.verdoppeln, m);
  const r = neueRunde(m, 2, 5);
  while (!r.fertig) antworte(r, [String(aktuelleFrage(r).loesung)]);
  assert.equal(r.bewertung, 'gekonnt');
  assert.equal(alsStation(r).art, 'verdoppeln');
  assert.equal(sage({ id: 'wald.art', werte: { art: 'verdoppeln' } }), 'Verdoppeln und Halbieren');
});
