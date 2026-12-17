import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahlenModul as m, ZAHLEN } from '../src/knoten/zahlen.mjs';
import { zufall, station, pruefe, hilfe, hilfeTeile, beispiel, pruefeDarstellung, pruefeHilfen } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { sage, istMeldung } from '../src/sprache/index.mjs';
import { de } from '../src/sprache/de.mjs';

// Alle Meldungen in einer Darstellung, einem Rechenweg oder einer Fehlerliste einsammeln.
const meldungen = (x) => (istMeldung(x) ? [x] : Array.isArray(x) ? x.flatMap(meldungen)
  : x && typeof x === 'object' ? Object.values(x).flatMap(meldungen) : []);

test('Zahlen: Stufen passen zum Wald', () => {
  assert.equal(ZAHLEN.length, arten.zahlen.stufen.length);
  ZAHLEN.forEach((e, i) => assert.equal(e.klasse, arten.zahlen.stufen[i].klasse, `Klasse von Stufe ${i + 1}`));
});

test('Zahlen: 200 Stapel je Stufe, alles aus einem Rechenweg', () => {
  for (let seed = 1; seed <= 200; seed++) for (let st = 1; st <= ZAHLEN.length; st++) {
    const fr = station(m, zufall(seed * 10 + st), st);
    assert.equal(fr.length, 10, 'ein Stapel mit 10 Fragen');
    const texte = fr.map(m.text);
    assert.equal(new Set(texte).size, 10, 'keine Frage doppelt');
    // Auch keine Lösung doppelt je Variante: Jede Variante gibt in jeder Stufe genug verschiedene her (Entscheidung 57)
    const loesungen = fr.map((a) => `${a.variante} ${JSON.stringify(a.loesung)}`);
    assert.equal(new Set(loesungen).size, 10, `Stufe ${st}: eine Lösung doppelt: ${loesungen}`);
    for (const v of ZAHLEN[st - 1].varianten) {
      assert(fr.some((a) => a.variante === v), `Stufe ${st}: Variante ${v} fehlt`);
      assert(!texte.includes(m.text(m.einfachste(st, v))), 'Beispiel ist keine der 10 Fragen');
    }
    for (const a of fr) {
      assert(pruefe(m, a, a.loesung).richtig, `Baulösung richtig: ${m.text(a)}`);
      assert.deepEqual(pruefeDarstellung(m, a), [], m.text(a));
      assert.deepEqual(pruefeHilfen(m, a), [], m.text(a));   // Regeln des Leitfadens für die Hilfen
      for (const x of [...meldungen(m.darstellung(a)), ...meldungen(m.rechenweg(a)), ...meldungen(m.fehler(a))])
        assert(de.texte[x.id], `Text für ${x.id} fehlt`);
      // Ein Bild, das erst als Hilfe kommt, zeigt die Lösung nicht schon fertig
      const hb = m.darstellung(a).bildAlsHilfe;
      if (hb?.typ === 'stellenwerttafel' && typeof a.loesung === 'number' && a.loesung >= 10)
        assert.notEqual(Number(hb.ziffern.map((z) => z ?? '').join('')), a.loesung, `Hilfebild verrät die Lösung: ${m.text(a)}`);
      // Material beim Stellenwert: genau die Stellen der Aufgabe, als Stangen und Punkte
      if (hb?.typ === 'stellenmaterial') assert.equal(hb.da, a.loesung, `Material passt nicht: ${m.text(a)}`);
      // Kein Denkfehler trifft die richtige Antwort
      for (const f of m.fehler(a)) assert(!f.trifft(a.loesung), `${f.art} trifft die Lösung bei ${m.text(a)}`);
    }
  }
});

test('Zahlen: Beispiele im Zahlenraum ihrer Stufe', () => {
  for (let st = 1; st <= ZAHLEN.length; st++) for (const v of ZAHLEN[st - 1].varianten) {
    const a = m.einfachste(st, v), { min, max } = ZAHLEN[st - 1];
    if (['stelle', 'menge', 'zahlbild', 'zahlenreihe'].includes(v)) continue;   // Ziffer, Anzahl, Stufe 1 ab 0
    const nachbarn = v.startsWith('nachbar');   // der kleinere Nachbar darf unter der Stufe liegen (20 < 25)
    for (const x of [nachbarn ? null : a.loesung, a.n, a.gegeben].flat().filter((y) => typeof y === 'number'))
      assert.ok(x >= min && x <= max, `Beispiel Stufe ${st} ${v}: ${x} nicht zwischen ${min} und ${max}`);
  }
});

test('Zahlen: Zahlbild mit genau 5 verrät in Hilfe 1 nichts und passt zum Bild', () => {
  const a = { art: 'zahlen', stufe: 1, variante: 'zahlbild', loesung: 5, n: 5 };
  assert.deepEqual(pruefeHilfen(m, a), []);
  const [weg, erster] = m.rechenweg(a).map((x) => sage(x));
  assert.doesNotMatch(weg, /5/);
  assert.doesNotMatch(erster, /fehlen/, 'oben ist die Reihe voll');
});

test('Zahlen: Zählaufgaben zählen auch in der Hilfe, ohne Plus und Minus (Entscheidung 79)', () => {
  const weg = (a) => m.rechenweg(a).map((x) => (x ? sage(x) : null));
  const bild = (n) => ({ art: 'zahlen', stufe: 1, variante: 'zahlbild', loesung: n, n });
  assert.deepEqual(weg(bild(6)), ['Eine volle Reihe hat 5 Punkte. Zähle von 5 aus weiter.',
    'Oben ist die Reihe voll, das sind 5. Zähle unten weiter: 5, ?', 'Oben 5, unten weiter: 6']);
  assert.deepEqual(weg(bild(3)).slice(1), ['Zähle oben von links: 1, 2, ?', 'Oben gezählt: 1, 2, 3']);
  assert.equal(weg(bild(1)).at(1), null, 'bei 1 wäre Hilfe 2 schon die Lösung');
  assert.deepEqual(weg({ art: 'zahlen', stufe: 1, variante: 'menge', loesung: 3, orte: [0, 5, 10] }).slice(1),
    ['Zähle Reihe für Reihe: 1, 2, ?', 'Reihe für Reihe: 1, 2, 3']);
  assert.deepEqual(weg({ art: 'zahlen', stufe: 1, variante: 'zahlenreihe', reihe: [9, 8, 7, 6], luecke: 0, loesung: 9 }).slice(1),
    ['Neben der Lücke steht 8. Um 1 größer ist ?', 'Um 1 größer als 8 ist 9'], 'rückwärts, Lücke vorn: um 1 größer');
  // In keiner Zählaufgabe der Stufe 1 steht ein Rechenzeichen, auch nicht im Beispiel
  for (let n = 1; n <= 10; n++) for (const x of weg(bild(n))) assert.doesNotMatch(x ?? '', / [+−=] /, `Zahlbild ${n}: ${x}`);
  for (let seed = 1; seed <= 50; seed++) for (const a of station(m, zufall(seed), 1)) {
    for (const x of weg(a)) assert.doesNotMatch(x ?? '', / [+−=] /, `${m.text(a)}: ${x}`);
    assert.deepEqual(pruefeHilfen(m, a), [], m.text(a));
  }
});

test('Zahlen: Hilfebild bei Stelle ablesen und Nachbarhundertern ist eine leere Tafel', () => {
  for (const a of [{ art: 'zahlen', stufe: 4, variante: 'stelle', loesung: 8, n: 483, frage: 'Z' },
    { art: 'zahlen', stufe: 4, variante: 'nachbarhunderter', loesung: [400, 500], n: 483, w: 100 }]) {
    const hb = m.darstellung(a).bildAlsHilfe;
    assert.equal(hb.typ, 'stellenwerttafel');
    assert.ok(hb.ziffern.every((z) => z === null), `${a.variante}: Tafel leer`);
  }
});

test('Zahlen: Zahlenbereich je Stufe', () => {
  for (let seed = 1; seed <= 50; seed++) for (let st = 1; st <= ZAHLEN.length; st++) {
    const { min, max } = ZAHLEN[st - 1];
    for (const a of station(m, zufall(seed), st)) {
      const zahlenDerFrage = [a.loesung, a.n, a.gegeben].flat().filter((x) => typeof x === 'number');
      if (a.variante === 'stelle') continue;   // die Lösung ist eine Ziffer
      for (const x of zahlenDerFrage) assert(x >= 0 && x <= max, `Stufe ${st}: ${x} > ${max}`);
      if (st >= 3 && ['stellenwert', 'ordnen', 'zahlwort', 'hunderterfeld', 'buendeln'].includes(a.variante))
        assert(Math.max(...zahlenDerFrage) >= min, `Stufe ${st}: ${m.text(a)} ist Stoff einer früheren Stufe`);
    }
  }
});

test('Zahlen: Erzeuger nach Entscheidung 57', () => {
  let mitNull = 0, stellenwert = 0;
  for (let seed = 1; seed <= 300; seed++) for (const a of station(m, zufall(seed), 1).concat(station(m, zufall(seed), 4))) {
    if (a.variante === 'menge') {   // 2 bis 10 Plättchen in mindestens zwei Reihen, Hilfe 2 mit echten Zahlen
      assert.ok(a.loesung >= 2 && a.loesung <= 10, `Menge ${a.loesung}`);
      assert.ok(new Set(a.orte.map((o) => Math.floor(o / 4))).size >= 2, `Plättchen in einer Reihe: ${m.text(a)}`);
      assert.match(sage(m.rechenweg(a)[1]), /^Zähle Reihe für Reihe: 1(, \d+)*, \?$/, 'zählen, nicht rechnen');
    }
    if (a.variante === 'buendeln') assert.ok(a.loesung >= 100 && a.loesung <= 1000, `Bündeln ${m.text(a)}`);
    if (a.variante === 'stellenwert' && a.stufe === 4) { stellenwert += 1; if (/^\d0\d$/.test(String(a.loesung))) mitNull += 1; }
  }
  // Etwa ein Drittel der Zahlen ab 100 hat eine Null im Innern (eingefügt oder zufällig)
  assert.ok(mitNull / stellenwert > 0.28 && mitNull / stellenwert < 0.5, `Null im Innern: ${mitNull} von ${stellenwert}`);
});

test('Zahlen: Hilfe 2 bei Stelle ablesen zeigt den Weg, nicht die Zerlegung', () => {
  const a = { art: 'zahlen', stufe: 4, variante: 'stelle', n: 483, frage: 'H', loesung: 4 };
  const [weg, erster, loesung] = m.rechenweg(a).map((x) => sage(x));
  assert.equal(weg, 'Schreibe 483 in die Stellenwerttafel und zähle von rechts: E, Z, H.');
  assert.equal(erster, 'In 483 ist H die 3. Ziffer von rechts. Dort steht ?');
  assert.doesNotMatch(erster, /\d(HT|ZT|T|H|Z|E)\b/, 'keine Stelle mit Ziffer');
  assert.equal(loesung, '4H 8Z 3E → bei H steht 4');
});

test('Zahlen: Stellenwert ab 4 Stellen, Hilfe 2 bei den Tausendern geteilt', () => {
  const a = m.aufgabe(zufall(1), 644550, 5, 'stellenwert');
  assert.deepEqual(m.rechenweg(a).slice(1).map((x) => sage(x)),
    ['644 Tausender und 550. Zusammen: 644 000 + 550 = ?', '644 000 + 550 = 644 550']);
  assert.deepEqual(pruefeHilfen(m, a), []);
});

test('Zahlen: Hilfen bleiben auch bei den längsten Zahlwörtern kurz', () => {
  // siebenhundertsiebenundzwanzig ist das längste Zahlwort unter 1000: vor und nach „tausend“
  for (const l of [727727, 777777, 1727, 727000]) assert.deepEqual(pruefeHilfen(m, { art: 'zahlen', stufe: 5, variante: 'zahlwort', loesung: l }), [], `Zahlwort ${l}`);
});

test('Zahlen: gezielter Satz nach der Antwort, nicht nur nach der Art', () => {
  // Zwei Denkfehler heißen um_eins: Wer zu wenig zählt, bekommt den Satz zum Zuwenig
  const a = { art: 'zahlen', stufe: 1, variante: 'zahlbild', n: 7, loesung: 7 };
  assert.equal(hilfeTeile(m, a, 1, { antwort: 6 }).gezielt, de.texte['zahlen.fehler.weniger_gezaehlt']());
  assert.equal(hilfeTeile(m, a, 1, { antwort: 8 }).gezielt, de.texte['zahlen.fehler.mehr_gezaehlt']());
  assert.equal(hilfeTeile(m, a, 1, { antwort: 3 }).gezielt, null);
});

test('Zahlen: Prüfer rechnet nach, Schreibweisen, Denkfehler', () => {
  const st = (n) => m.aufgabe(zufall(1), n, 4, 'stellenwert');
  const a407 = st(407);
  assert(pruefe(m, a407, ' 0407 ').richtig, '„0407“ gilt wie 407');
  assert.deepEqual(pruefe(m, a407, 47), { richtig: false, fehler: 'nullen' });
  assert.deepEqual(pruefe(m, a407, 704), { richtig: false, fehler: 'vertauscht' });

  const ordnen = { art: 'zahlen', stufe: 4, variante: 'ordnen', gegeben: [342, 324, 432], loesung: [324, 342, 432] };
  assert(pruefe(m, ordnen, ['324', '342', '432']).richtig);
  assert.deepEqual(pruefe(m, ordnen, [432, 342, 324]), { richtig: false, fehler: 'absteigend' });
  assert.deepEqual(pruefe(m, ordnen, [324, 342, 433]), { richtig: false, fehler: 'zahl_fehlt' });

  const nh = { art: 'zahlen', stufe: 4, variante: 'nachbarhunderter', n: 483, w: 100, loesung: [400, 500] };
  assert(pruefe(m, nh, [400, 500]).richtig);
  assert.deepEqual(pruefe(m, nh, [482, 484]), { richtig: false, fehler: 'nachbarzahlen' });
  assert.deepEqual(pruefe(m, nh, [480, 490]), { richtig: false, fehler: 'nachbarzehner' });
  assert.deepEqual(pruefe(m, nh, [500, 400]), { richtig: false, fehler: 'vertauscht' });

  const stelle = { art: 'zahlen', stufe: 4, variante: 'stelle', n: 483, frage: 'Z', loesung: 8 };
  assert(pruefe(m, stelle, '8').richtig);
  assert.deepEqual(pruefe(m, stelle, 3), { richtig: false, fehler: 'andere_stelle' });

  const b = { art: 'zahlen', stufe: 4, variante: 'buendeln', anzahl: 34, einheit: 'Z', loesung: 340 };
  assert.deepEqual(pruefe(m, b, 34), { richtig: false, fehler: 'null_vergessen' });
  assert.deepEqual(pruefe(m, b, 3400), { richtig: false, fehler: 'zu_viele_nullen' });

  const w = { art: 'zahlen', stufe: 5, variante: 'zahlwort', loesung: 340500 };
  assert(pruefe(m, w, '340 500').richtig, 'Lücke als Tausendertrennung erlaubt');
  assert.deepEqual(pruefe(m, w, 3405), { richtig: false, fehler: 'nullen' });

  const reihe = { art: 'zahlen', stufe: 1, variante: 'zahlenreihe', reihe: [9, 8, 7, 6], luecke: 0, loesung: 9 };
  assert(pruefe(m, reihe, 9).richtig, 'rückwärts, Lücke vorn');
  assert.deepEqual(pruefe(m, reihe, 8), { richtig: false, fehler: 'steht_schon_da' });
});

test('Zahlen: Helfer und Beispiel', () => {
  const a = { art: 'zahlen', stufe: 4, variante: 'stellenwert', stellen: [{ k: 'H', z: 4 }, { k: 'Z', z: 0 }, { k: 'E', z: 7 }], loesung: 407 };
  // Hilfe 1: gezielter Satz zum Denkfehler, dann der Weg ohne Ergebnis
  assert.equal(hilfe(m, a, 1, 'nullen'), 'Prüfe die Nullen: Jede Stelle braucht eine Ziffer, auch wenn sie leer ist.\n'
    + 'Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.');
  assert.equal(hilfe(m, a, 1), 'Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.');
  // Hilfe 2: der erste Schritt mit den echten Zahlen, der letzte bleibt offen
  assert.equal(hilfe(m, a, 2), '4H = 400, 0Z = 0, 7E = 7. Zusammen: 400 + 0 + 7 = ?');
  // Lösung: kurz, am Ende das Ergebnis
  assert.equal(hilfe(m, a, 3), '400 + 0 + 7 = 407');
  // Beispiele: je Stufe und Variante eins, lösbar und immer gleich
  for (let st = 1; st <= ZAHLEN.length; st++) for (const v of ZAHLEN[st - 1].varianten) {
    const b = beispiel(m, st, v);
    assert(pruefe(m, b.aufgabe, b.loesung).richtig, `Beispiel ${st} ${v} ist lösbar`);
    assert.deepEqual(pruefeDarstellung(m, b.aufgabe), [], `Beispiel ${st} ${v}`);
    assert.deepEqual(pruefeHilfen(m, b.aufgabe), [], `Beispiel ${st} ${v}: Hilfen`);
    assert.deepEqual(beispiel(m, st, v), b, 'immer dasselbe Beispiel');
  }
  assert.equal(beispiel(m, 5, 'zahlwort').schritte.at(2), '2000 + 0 = 2000');
});

test('Sprache: lange Zahlwörter brechen nur nach tausend, hundert und und um', () => {
  assert.deepEqual(de.umbruchTeile('dreihundertvierzigtausendfünfhundert'), ['dreihundert', 'vierzigtausend', 'fünfhundert']);
  assert.deepEqual(de.umbruchTeile('neunhundertneunundneunzigtausendneunhundertneunundneunzig'),
    ['neunhundert', 'neunund', 'neunzigtausend', 'neunhundert', 'neunund', 'neunzig']);
  assert.deepEqual(de.umbruchTeile('einhundert'), ['einhundert'], 'nicht h-und-ert, kein Umbruch am Ende');
  assert.deepEqual(de.umbruchTeile('siebzehn'), ['siebzehn']);
  for (const n of [1, 21, 101, 1001, 21000, 340500, 727727, 999999])
    assert.equal(de.umbruchTeile(de.zahlwort(n)).join(''), de.zahlwort(n), `zusammen wieder ${n}`);
});

test('Sprache: deutscher Katalog, Zahlen und Zahlwörter', () => {
  assert.deepEqual([5, 1000, 9999, 10000, 340500, 1000000].map(de.zahl), ['5', '1000', '9999', '10 000', '340 500', '1 000 000']);
  const w = { 1: 'eins', 11: 'elf', 21: 'einundzwanzig', 101: 'einhunderteins', 1001: 'eintausendeins', 17: 'siebzehn',
    21000: 'einundzwanzigtausend', 101000: 'einhunderteintausend', 340500: 'dreihundertvierzigtausendfünfhundert',
    999999: 'neunhundertneunundneunzigtausendneunhundertneunundneunzig', 1000000: 'eine Million' };
  for (const [n, t] of Object.entries(w)) assert.equal(de.zahlwort(Number(n)), t);
  assert.equal(sage({ id: 'zahlen.anweisung.stelle', werte: { k: 'ZT' } }), 'Schreibe die Ziffer der Zehntausender.');
  assert.equal(sage({ id: 'zahlen.anweisung.ordnen', werte: {} }, 'xx'), 'Ordne. Kleinste Zahl zuerst.', 'unbekannte Sprache fällt auf Deutsch zurück');
  assert.equal(sage('schon Text'), 'schon Text');
  assert.throws(() => sage({ id: 'gibt.es.nicht', werte: {} }), /Kein Text/);
  // Vorlese-Fassung für Klasse 1: Zeichen und Stellen als Wörter
  assert.equal(de.vorlesen('5 + 1 = ?'), '5 plus 1 gleich wie viel?');
  assert.equal(de.vorlesen('1Z 2E = 12'), '1 Zehner 2 Einer gleich 12');
  assert.equal(de.vorlesen('12 − 1 = 11 und 12 + 1 = 13'), '12 minus 1 gleich 11 und 12 plus 1 gleich 13');
  assert.equal(de.vorlesen('11 < 12 < 13'), '11 kleiner als 12 kleiner als 13');
});
