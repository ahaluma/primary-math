// Eigene Tests für den Knoten „Zerlegen und Ergänzen“ (Entscheidung 69). Die Regeln des Leitfadens prüft
// test/knoten.test.mjs für jeden Knoten, hier stehen die Einzelfälle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zerlegenModul as m, ZERLEGEN, schritte, jedeStelleZehn } from '../src/knoten/zerlegen.mjs';
import { zufall, station, pruefe, hilfe, beispiel, pruefeDarstellung, pruefeHilfen } from '../src/stationen.mjs';
import { arten, kanten } from '../src/hamburg.mjs';
import { ursacheVon, URSACHEN } from '../src/ursachen.mjs';
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { neueRunde, aktuelleFrage, antworte, alsStation } from '../app/ablauf.mjs';
import { sage } from '../src/sprache/index.mjs';

const aufgabe = (variante, teil, ganz, stufe = 3) => ({ art: 'zerlegen', stufe, variante, teil, ganz, loesung: ganz - teil });

test('Zerlegen: Stufen passen zum Wald, Vorgänger ist Zahlen auf derselben Stufe (S5 braucht Zahlen bis 1 000 000)', () => {
  assert.equal(ZERLEGEN.length, arten.zerlegen.stufen.length);
  ZERLEGEN.forEach((e, i) => assert.equal(e.klasse, arten.zerlegen.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
  for (let st = 1; st <= 5; st++) assert(kanten.some(([a, r, b, s]) => a === 'zahlen' && r === (st === 5 ? 6 : st) && b === 'zerlegen' && s === st));
});

test('Zerlegen: 200 Stapel je Stufe, verschieden, im Zahlenraum der Stufe', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= ZERLEGEN.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st), { max, varianten } = ZERLEGEN[st - 1];
    assert.equal(fr.length, 10);
    assert.equal(new Set(fr.map(m.text)).size, 10, 'keine Frage doppelt');
    assert.equal(new Set(fr.map((a) => `${a.variante} ${a.loesung}`)).size, 10, `Stufe ${st}: eine Lösung doppelt`);
    for (const v of varianten) {
      assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
      assert(!fr.map(m.text).includes(m.text(m.einfachste(st, v))), 'Beispiel ist keine der 10 Fragen');
    }
    for (const a of fr) {
      assert(a.teil >= 1 && a.loesung >= 1 && a.ganz <= max, `Zahlenraum: ${m.text(a)}`);
      assert.equal(a.teil + a.loesung, a.ganz);
      assert.equal(m.darstellung(a).bild ?? null, null, 'die Aufgabe braucht kein Bild, Bilder kommen erst mit Hilfe 2');
    }
  }
});

test('Zerlegen: Stufe 1 und 2 als Zerlegung, Stufe 2 bis 5 als Ergänzung bis zum Ziel', () => {
  const ziele = (st, v) => new Set(Array.from({ length: 30 }, (_, i) => station(m, zufall(i + 1), st)).flat().filter((a) => a.variante === v).map((a) => a.ganz));
  assert.deepEqual([...ziele(1, 'zur_zehn')], [10]);
  assert.deepEqual([...ziele(2, 'zum_zehner')].sort((a, b) => a - b), [10, 20], 'bis 20: zur 10 und zur 20');
  assert([...ziele(3, 'zum_zehner')].every((g) => g % 10 === 0 && g >= 30 && g <= 90), 'die 100 ist zu_hundert');
  assert.deepEqual([...ziele(3, 'zu_hundert')], [100]);
  assert([...ziele(4, 'zum_hunderter')].every((g) => g % 100 === 0 && g >= 200 && g <= 900), 'die 1000 ist zu_tausend');
  assert.deepEqual([...ziele(4, 'zu_tausend')], [1000]);
  assert.deepEqual([...ziele(5, 'zu_zehntausend')], [10000]);
  assert.deepEqual([...ziele(5, 'zu_hunderttausend')], [100000]);
  // Bis 20 auch als Tauschaufgabe: ☐ + 8 = 10
  assert(Array.from({ length: 20 }, (_, i) => station(m, zufall(i + 1), 1)).flat().some((a) => a.vorne));
});

test('Zerlegen: Ergänzen in Schritten wie im Schulbuch', () => {
  const kurz = (t, g) => schritte(t, g).map((s) => `${s.von}+${s.plus}=${s.bis}`).join(' ');
  assert.equal(kurz(47, 50), '47+3=50');
  assert.equal(kurz(35, 100), '35+5=40 40+60=100');
  assert.equal(kurz(40, 100), '40+60=100');
  assert.equal(kurz(437, 500), '437+3=440 440+60=500');
  assert.equal(kurz(643, 1000), '643+7=650 650+50=700 700+300=1000');
  assert.equal(kurz(3700, 10000), '3700+300=4000 4000+6000=10000');
});

test('Zerlegen: Hilfen mit den echten Zahlen, Schreibweise wie im Schulbuch', () => {
  const h = (a) => [1, 2, 3].map((n) => hilfe(m, a, n));
  assert.deepEqual(h(aufgabe('zerlegen', 3, 7, 1)), ['Zähle von der kleineren Zahl aus weiter bis zur größeren.',
    'Zähle von 3 bis 7 weiter. Wie viele Schritte?', '7 = 3 + 4']);
  assert.deepEqual(h(aufgabe('zur_zehn', 1, 10, 1)).slice(1), ['Im Zehnerfeld ist 1 Punkt. Wie viele Felder sind leer?', '10 = 1 + 9']);
  assert.deepEqual(h(aufgabe('zum_zehner', 47, 50)), ['Schau auf die Einer: Wie viele fehlen bis zum nächsten Zehner?',
    'Bei den Einern steht 7. Wie viele fehlen bis 10?', '50 = 47 + 3']);
  assert.deepEqual(h(aufgabe('zu_hundert', 35, 100)), ['Rechne in Schritten: erst bis zum nächsten Zehner, dann bis 100.',
    '35 + 5 = 40. 40 + 60 = 100. Zusammen: 5 + 60 = ?', '5 + 60 = 65']);
  // Ab den Zehnern nennt Hilfe 2 die Stelle: sonst antwortet das Kind 6 statt 60 (Entscheidung 70)
  assert.equal(h(aufgabe('zu_hundert', 40, 100)).at(1), 'Bei den Zehnern steht 4. Bis 10Z fehlen 6Z. 6Z = ?');
  assert.equal(h(aufgabe('zum_hunderter', 690, 700, 4)).at(1), 'Bei den Zehnern steht 9. Bis 10Z fehlt 1Z. 1Z = ?');
  assert.equal(h(aufgabe('zu_zehntausend', 8000, 10000, 5)).at(1), 'Bei den Tausendern steht 8. Bis 10T fehlen 2T. 2T = ?');
  assert.deepEqual(h(aufgabe('zu_hunderttausend', 64000, 100000, 5)), ['Rechne in Schritten: erst bis zum nächsten Zehntausender, dann bis 100 000.',
    '64 000 + 6000 = 70 000. 70 000 + 30 000 = 100 000. Zusammen: 6000 + 30 000 = ?', '6000 + 30 000 = 36 000']);
  for (const a of [aufgabe('zu_tausend', 643, 1000, 4), aufgabe('zu_hunderttausend', 64000, 100000, 5)])
    assert.deepEqual(pruefeHilfen(m, a), [], m.text(a));
});

test('Zerlegen: ab 10 000 hat die Hälfte der Lösungen eine Null im Innern', () => {
  for (const v of ['zu_zehntausend', 'zu_hunderttausend']) {
    const l = Array.from({ length: 40 }, (_, i) => station(m, zufall(i + 1), 5)).flat().filter((a) => a.variante === v).map((a) => a.loesung);
    const innen = l.filter((x) => /[1-9]0+[1-9]/.test(String(x)));
    assert(innen.length > l.length / 4 && innen.length < l.length * 3 / 4, `${v}: ${innen.length} von ${l.length}`);
  }
  const a = aufgabe('zu_zehntausend', 3950, 10000, 5);
  assert.equal(pruefe(m, a, 65).fehler, 'nullen');
  assert.equal(m.vormachen(a, 'nullen'), 65);
  assert.deepEqual(pruefeHilfen(m, a), []);
});

test('Zerlegen: Hilfebilder zeigen Material, aber nie eine Zahl der Lösung', () => {
  const hb = (a) => m.darstellung(a).bildAlsHilfe;
  assert.deepEqual(hb(aufgabe('zerlegen', 3, 7, 1)), { typ: 'zehnerfeld', da: 3, dazu: 4, leer: 3 });
  assert.deepEqual(hb(aufgabe('zerlegen', 9, 15, 2)), { typ: 'zwanzigerfeld', da: 9, dazu: 6, leer: 5 });
  assert.deepEqual(hb(aufgabe('zum_zehner', 14, 20, 2)), { typ: 'zwanzigerfeld', da: 14, leer: 6 });
  assert.deepEqual(hb(aufgabe('zum_zehner', 47, 50)), { typ: 'rechenstrich', start: 40, schritte: [10], beschriftet: [47, 50] });
  assert.equal(hb(aufgabe('zu_hundert', 35, 100)).typ, 'hunderterfeld');
  // ab 100 der Rechenstrich mit Sprüngen: ein Bogen je Schritt, beschriftet nur Teil und Ziel (Entscheidung 70)
  assert.deepEqual(hb(aufgabe('zu_tausend', 643, 1000, 4)), { typ: 'sprungstrich', start: 643, schritte: [7, 50, 300], beschriftet: [643, 1000] });
  assert.deepEqual(hb(aufgabe('zu_hunderttausend', 69950, 100000, 5)), { typ: 'sprungstrich', start: 69950, schritte: [50, 30000], beschriftet: [69950, 100000] });
  assert.deepEqual(pruefeDarstellung(m, aufgabe('zu_tausend', 643, 1000, 4)), []);
  const verraten = { ...aufgabe('zu_tausend', 643, 1000, 4) };
  assert.match(pruefeDarstellung({ ...m, darstellung: (a) => ({ ...m.darstellung(a), bildAlsHilfe: { typ: 'sprungstrich', start: 643, schritte: [357], beschriftet: [357] } }) }, verraten).join(), /beschriftet 357/);
  assert.deepEqual(pruefeDarstellung(m, aufgabe('zum_zehner', 47, 50)), []);
});

test('Zerlegen: Prüfer rechnet nach, gleichwertige Schreibweisen zählen', () => {
  const a = aufgabe('zu_hunderttausend', 64000, 100000, 5);
  assert(m.istRichtig(a, '36000') && m.istRichtig(a, '36 000') && m.istRichtig(a, '036000'));
  assert(!m.istRichtig(a, '3600') && !m.istRichtig(a, ''));
});

test('Zerlegen: jede Stelle zu 10 ergänzt, nur wo es genau eine falsche Zahl gibt', () => {
  assert.equal(jedeStelleZehn(aufgabe('zu_hundert', 37, 100)), 73);
  assert.equal(jedeStelleZehn(aufgabe('zu_tausend', 643, 1000)), 467);
  assert.equal(jedeStelleZehn(aufgabe('zum_hunderter', 437, 500)), 73);
  assert.equal(jedeStelleZehn(aufgabe('zu_zehntausend', 3700, 10000)), 7300);
  assert.equal(jedeStelleZehn(aufgabe('zu_hunderttausend', 64000, 100000)), 46000);
  assert.equal(jedeStelleZehn(aufgabe('zum_hunderter', 405, 500)), undefined, 'Null im Innern');
  assert.equal(jedeStelleZehn(aufgabe('zum_zehner', 47, 50)), undefined, 'nur eine Stelle');
  assert.equal(jedeStelleZehn(aufgabe('zu_hundert', 40, 100)), undefined);
});

test('Zerlegen: Denkfehler werden an der Antwort erkannt', () => {
  const art = (a, x) => pruefe(m, a, x).fehler;
  const h = aufgabe('zu_hundert', 37, 100);
  assert.equal(art(h, 73), 'jede_stelle_zehn');
  assert.equal(art(h, 137), 'addiert');
  assert.equal(art(h, 100), 'ganzes');
  // Eins daneben nur, wo gezählt wird (Entscheidung 70): bei 37 + ☐ = 100 ist 64 kein erkannter Zählfehler
  assert.equal(art(h, 64), 'unbekannt');
  assert.equal(art(aufgabe('zum_zehner', 47, 50), 4), 'um_eins');
  assert.equal(art(aufgabe('zu_zehntausend', 8500, 10000, 5), 1499), 'unbekannt');
  assert.equal(art(h, 50), 'unbekannt');
  assert.equal(art(aufgabe('zerlegen', 3, 7, 1), 5), 'um_eins', 'Startzahl mitgezählt');
  assert.equal(art(aufgabe('zerlegen', 3, 7, 1), 10), 'addiert');
  assert.equal(art(aufgabe('zu_tausend', 340, 1000, 4), 66), 'nullen');
  assert.equal(art(aufgabe('zu_tausend', 340, 1000, 4), 760), 'jede_stelle_zehn');
  assert.match(hilfe(m, h, 1, 'jede_stelle_zehn'), /^Die letzte Ziffer, die keine 0 ist, ergänzt du zu 10, die Ziffern davor zu 9\./);
  assert.equal(art(aufgabe('zu_hunderttausend', 73000, 100000, 5), 37000), 'jede_stelle_zehn', 'auch mit Nullen am Ende');
  assert.doesNotMatch(hilfe(m, aufgabe('zerlegen', 3, 7, 1), 1, 'um_eins'), /Fast/, 'ohne Lob');
});

test('Zerlegen: Fallen, Fehler finden und Ursachen', () => {
  const h = aufgabe('zu_hundert', 37, 100);
  assert.deepEqual(m.fallen(h), ['jede_stelle_zehn']);
  assert.deepEqual(m.fallen(aufgabe('zu_tausend', 340, 1000, 4)), ['jede_stelle_zehn', 'nullen']);
  assert.deepEqual(m.fallen(aufgabe('zum_zehner', 47, 50)), []);
  assert.equal(m.vormachen(h, 'jede_stelle_zehn'), 73);
  assert.equal(m.vormachen(aufgabe('zu_tausend', 340, 1000, 4), 'nullen'), 66);
  assert.equal(ursacheVon('zerlegen', 'zu_hundert', 'jede_stelle_zehn'), 'stellen_einzeln');
  assert.equal(ursacheVon('zerlegen', 'zerlegen', 'um_eins'), 'um_eins');
  assert.equal(ursacheVon('zerlegen', 'zu_tausend', 'nullen'), 'null_platzhalter');
  assert.deepEqual(URSACHEN.stellen_einzeln.wurzel, { art: 'zerlegen', stufe: 3 });
  // Mit erkannter Ursache bringt der Stapel mehr Aufgaben, die in den Fehler locken, und macht einmal vor
  let ohne = 0, mit = 0;
  for (let seed = 1; seed <= 40; seed++) {
    ohne += station(m, zufall(seed), 3).filter((a) => m.fallen(a).includes('jede_stelle_zehn')).length;
    const f = station(m, zufall(seed), 3, 10, { fallen: ['jede_stelle_zehn'], vormachen: ['jede_stelle_zehn'] });
    mit += f.filter((a) => m.fallen(a).includes('jede_stelle_zehn')).length;
    const v = f.find((a) => a.vorgemacht !== undefined);
    assert(v && pruefe(m, v, v.vorgemacht).fehler === 'jede_stelle_zehn', 'Fehler finden zeigt genau diesen Fehler');
  }
  assert(mit > ohne, `mit Falle ${mit}, ohne ${ohne}`);
});

test('Zerlegen: Beispiele zeigen den Kniff der Stufe', () => {
  const b = (st, v) => beispiel(m, st, v);
  assert.equal(b(2, 'zerlegen').frage, '11 = 9 + ?', 'bis 20 über die 10');
  assert.equal(b(3, 'zu_hundert').frage, '85 + ? = 100');
  assert.equal(schritte(85, 100).length, 2, 'ab 100 mit zwei Schritten');
  assert.equal(b(5, 'zu_zehntausend').schritte.at(2), '500 + 1000 = 1500');
});

test('Zerlegen ist im Spiel wählbar und wird als eigene Art gespeichert', () => {
  assert.ok(SPIELBAR.includes('zerlegen'));
  for (const [art, modul] of Object.entries(MODULE)) assert.equal(modul.art, art);
  const r = neueRunde(m, 3, 5);
  while (!r.fertig) antworte(r, [String(aktuelleFrage(r).loesung)]);
  assert.equal(r.bewertung, 'gekonnt');
  assert.equal(alsStation(r).art, 'zerlegen');
  assert.equal(sage({ id: 'wald.art', werte: { art: 'zerlegen' } }), 'Zerlegen und Ergänzen');
});
