// Tests für das Speichern der Antworten und die angepasste Station (Entscheidungen 61 und 62).
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall, station, plan } from '../src/stationen.mjs';
import { zahlenModul } from '../src/knoten/zahlen.mjs';
import { MODULE } from '../src/module.mjs';
import { neuesKind, neuesEreignis, anpassung, denkfehler, geraten, heuteDran, pruefeEreignis, laden, speichern, VERSION } from '../src/datenmodell.mjs';
import { ursacheVon, fehlerZu, URSACHEN, ZUORDNUNG } from '../src/ursachen.mjs';
import { neueRunde, aktuelleFrage, antworte, frageGezeigt, alsStation } from '../app/ablauf.mjs';
import { oeffne, kindVon, legeKindAn, merkeStation, gekonnteStufe, anpassungFuer, stufenwahl, naechsteStation, SCHLUESSEL } from '../app/speicher.mjs';

// Die Prüfung über alle Stufen mit vielen Seeds dauert über eine Minute. Bei jedem Pull Request laufen 30 Seeds,
// mit GRUENDLICH=1 (npm run test:gruendlich) alle 150 (Entscheidung 114).
const SEEDS = process.env.GRUENDLICH ? 150 : 30;
const zaehle = (xs) => xs.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {});
const loesungAls = (a) => [a.loesung].flat().map(String);

test('Plan ohne Gewichte: alle Varianten gleich oft, wie bisher', () => {
  assert.deepEqual(plan(['a', 'b', 'c'], 10), ['a', 'b', 'c', 'a', 'b', 'c', 'a', 'b', 'c', 'a']);
  assert.deepEqual(plan(['a', 'b', 'c'], 10, { a: 0, b: 0, c: 0 }), plan(['a', 'b', 'c'], 10));
});

test('Plan mit Gewichten: mehr von der schweren Form, jede Form mindestens einmal', () => {
  const p = zaehle(plan(['menge', 'zahlbild', 'zahlenreihe'], 10, { menge: 3, zahlbild: 1, zahlenreihe: 1 }));
  assert.deepEqual(p, { menge: 5, zahlbild: 3, zahlenreihe: 2 }, '1 + 4,2 · 1 + 1,4 · 1 + 1,4, der übrige Platz nach Reihenfolge');
  const q = zaehle(plan(['a', 'b', 'c', 'd', 'e'], 10, { a: 3 }));
  assert.equal(Object.values(q).reduce((s, x) => s + x, 0), 10);
  assert(Object.values(q).every((x) => x >= 1));
  assert(q.a > q.b);
});

test('Station mit Falle: mehr Zahlen mit Null, wenn das Kind die Null vergisst', () => {
  let ohne = 0, mit = 0;
  const nullen = (fragen) => fragen.filter((a) => zahlenModul.fallen(a).includes('nullen')).length;
  for (let seed = 1; seed <= 30; seed++) {
    const gewichte = { stellenwert: 3 };
    ohne += nullen(station(zahlenModul, zufall(seed), 4, 10, { gewichte }));
    const f = station(zahlenModul, zufall(seed), 4, 10, { gewichte, fallen: ['nullen'] });
    mit += nullen(f);
    assert(nullen(f) <= 5, 'höchstens die Hälfte der Fragen mit Falle');
    assert.equal(new Set(f.map((a) => zahlenModul.text(a))).size, 10, 'keine Frage doppelt');
  }
  assert(mit > ohne, `mit Falle ${mit}, ohne ${ohne}`);
});

test('Jede Antwort wird gespeichert: Form, Fehlversuche, erkannte Fehler, Zeit', () => {
  let jetzt = 0;
  const r = neueRunde(zahlenModul, 4, 11, 'de', { uhr: () => jetzt });
  // Erste Frage: einmal falsch mit erkanntem Fehler, wo möglich, dann richtig
  const a = aktuelleFrage(r), fehler = zahlenModul.fehler(a).find((f) => f.wert !== undefined);
  frageGezeigt(r);
  jetzt = 12000;
  antworte(r, fehler ? [String(fehler.wert)] : loesungAls(a).map((x) => x + '9'));
  jetzt = 20000;
  antworte(r, loesungAls(a));
  while (!r.fertig) { frageGezeigt(r); jetzt += 3000; antworte(r, loesungAls(aktuelleFrage(r))); }
  const daten = alsStation(r);
  const falle = (k) => { const f = zahlenModul.fallen(k); return f.length ? { falle: f } : {}; };
  const falsch = fehler ? String(fehler.wert) : loesungAls(a).map((x) => x + '9').join(',');
  assert.deepEqual(daten.fragen.at(0), { ergebnis: 'mit', hilfen: 1, variante: a.variante, ...(fehler ? { fehler: [fehler.art] } : {}),
    sekunden: 20, ...falle(a), antworten: [falsch] });
  assert.deepEqual(daten.fragen.at(1), { ergebnis: 'ohne', hilfen: 0, variante: r.fragen.at(1).variante, sekunden: 3, ...falle(r.fragen.at(1)) });
  assert.equal(daten.seed, 11);
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  assert.deepEqual(pruefeEreignis(neuesEreignis(kind, 'station', daten, { id: 'ev_1', tag: '2026-12-01' })), []);
});

test('Anpassung: schwere Formen aus den letzten drei Stationen, Fallen nach erkannter Ursache', () => {
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  const q = (variante, ergebnis, fehler) => ({ ergebnis, hilfen: { ohne: 0, mit: 1, falsch: 3 }[ergebnis], variante, ...(fehler ? { fehler } : {}) });
  const st = (tag, fragen) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 4, seed: 1, fragen }, { id: `ev_${tag}`, tag: `2026-12-0${tag}` });
  const fragen = (stellenwert) => [...stellenwert, ...Array(10 - stellenwert.length).fill(q('ordnen', 'ohne'))];
  const alle = [
    st(1, fragen([q('stellenwert', 'falsch', ['vertauscht'])])),   // zu alt für die Gewichte, zählt aber als Denkfehler
    st(2, fragen([q('stellenwert', 'mit', ['nullen']), q('stellenwert', 'ohne')])),
    st(3, fragen([q('stellenwert', 'ohne')])),
    st(4, fragen([q('stellenwert', 'falsch', ['nullen', 'vertauscht'])])),
  ];
  const { gewichte, fallen } = anpassung(kind, alle, 'zahlen', 4);
  assert.equal(gewichte.stellenwert, 1 + (2 * 2) / 4);
  assert.equal(gewichte.ordnen, 1);
  // Nullen zweimal gezeigt: Die Ursache „Null als Platzhalter“ ist erkannt, mit allen Fehlern dieser Ursache.
  // Ebenso der Zahlendreher (vertauscht beim Stellenwert), auch wenn er drei Stationen zurückliegt.
  assert.deepEqual(fallen, ['null_vergessen', 'nullen', 'vertauscht', 'zu_viele_nullen']);
  assert.deepEqual(anpassung(kind, alle, 'zahlen', 3), { gewichte: {}, fallen, auffrischen: [], kontrast: [], vormachen: [] },
    'andere Stufe: keine Gewichte, aber dieselben Fallen, etwa beim Bündeln');
});

test('Ursachen: Denkfehler verschiedener Formen gehören zusammen', () => {
  assert.equal(ursacheVon('zahlen', 'stellenwert', 'nullen'), 'null_platzhalter');
  assert.equal(ursacheVon('zahlen', 'buendeln', 'null_vergessen'), 'null_platzhalter');
  assert.equal(ursacheVon('zahlen', 'zahlwort', 'vertauscht'), 'zahlendreher');
  assert.equal(ursacheVon('zahlen', 'vorgaenger_nachfolger', 'vertauscht'), 'zahlen.vertauscht', 'falsche Reihenfolge ist kein Zahlendreher');
  assert.equal(ursacheVon('zahlen', 'ordnen', 'absteigend'), 'zahlen.absteigend', 'ohne Eintrag: eigene Ursache');
  assert.deepEqual(fehlerZu('zahlen', ['null_platzhalter']), ['null_vergessen', 'nullen', 'zu_viele_nullen']);
  assert.deepEqual(fehlerZu('zahlen', ['zahlen.absteigend']), ['absteigend']);
  assert.deepEqual(fehlerZu('einmaleins', ['null_platzhalter']), [], 'Art ohne Einträge');
  // Jede Ursache in der Zuordnung ist beschrieben, jeder Fehler der Zuordnung wird vom Modul erkannt
  const erkannt = new Set();
  for (let stufe = 1; stufe <= zahlenModul.stufen.length; stufe++)
    for (const a of station(zahlenModul, zufall(stufe), stufe)) zahlenModul.fehler(a).forEach((f) => erkannt.add(f.art));
  for (const liste of Object.values(ZUORDNUNG.zahlen)) for (const [f, u] of Object.entries(liste)) {
    assert(Object.hasOwn(URSACHEN, u), u);
    assert(erkannt.has(f), `${f} erkennt das Modul nicht`);
  }
});

test('Denkfehler: vermutet, erkannt, überwunden und wieder erkannt', () => {
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  let n = 0;
  const q = (variante, ergebnis, extra = {}) => ({ ergebnis, hilfen: { ohne: 0, mit: 1, falsch: 3 }[ergebnis], variante, sekunden: 20, ...extra });
  const st = (tag, stufe, erste) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe, seed: 1,
    fragen: [...erste, ...Array(10 - erste.length).fill(q('ordnen', 'ohne'))] }, { id: `ev_${n++}`, tag });
  const zustand = (evs) => denkfehler(kind, evs).get('null_platzhalter')?.zustand;
  const null1 = st('2026-12-01', 4, [q('stellenwert', 'mit', { fehler: ['nullen'], falle: ['nullen'] })]);
  assert.equal(zustand([null1]), 'vermutet');
  const null2 = st('2026-12-02', 3, [q('buendeln', 'mit', { fehler: ['null_vergessen'], falle: ['null_vergessen'] })]);
  assert.equal(zustand([null1, null2]), 'erkannt', 'über Stufen und Formen hinweg');
  // Vier Fallen ohne Hilfe, aber alle an einem Tag: noch nicht überwunden
  const gut = (tag, k = 2) => st(tag, 4, Array(k).fill(q('stellenwert', 'ohne', { falle: ['nullen'] })));
  assert.equal(zustand([null1, null2, gut('2026-12-03', 4)]), 'erkannt', 'nur ein Tag');
  const ueber = [null1, null2, gut('2026-12-03'), gut('2026-12-04')];
  assert.equal(zustand(ueber), 'ueberwunden');
  assert.deepEqual(anpassung(kind, ueber, 'zahlen', 4).auffrischen, ['null_vergessen', 'nullen', 'zu_viele_nullen']);
  assert.deepEqual(anpassung(kind, ueber, 'zahlen', 4).fallen, []);
  // Eine Falle mit Hilfe unterbricht die Folge
  const mitHilfe = st('2026-12-03', 4, [q('stellenwert', 'mit', { falle: ['nullen'] })]);
  assert.equal(zustand([null1, null2, gut('2026-12-03'), mitHilfe, gut('2026-12-04')]), 'erkannt');
  // Zeigt sich der Fehler wieder, zählt es neu: einmal vermutet, zweimal erkannt
  const wieder = (tag) => st(tag, 4, [q('zahlwort', 'falsch', { fehler: ['nullen'], falle: ['nullen'] })]);
  assert.equal(zustand([...ueber, wieder('2026-12-10')]), 'vermutet');
  assert.equal(zustand([...ueber, wieder('2026-12-10'), wieder('2026-12-11')]), 'erkannt');
});

test('Geraten: schnelle Fehlversuche zählen nicht als Denkfehler', () => {
  assert.equal(geraten({ ergebnis: 'mit', hilfen: 1, sekunden: 3 }), true, 'zwei Versuche in 3 Sekunden');
  assert.equal(geraten({ ergebnis: 'mit', hilfen: 1, sekunden: 4 }), false);
  assert.equal(geraten({ ergebnis: 'falsch', hilfen: 3, sekunden: 5 }), true);
  assert.equal(geraten({ ergebnis: 'ohne', hilfen: 0, sekunden: 0 }), false);
  assert.equal(geraten({ ergebnis: 'mit', hilfen: 1 }), false, 'ohne Zeit');
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  const fragen = [{ ergebnis: 'mit', hilfen: 1, variante: 'stellenwert', fehler: ['nullen'], sekunden: 1 },
    ...Array(9).fill({ ergebnis: 'ohne', hilfen: 0, variante: 'ordnen', sekunden: 5 })];
  const evs = [1, 2].map((i) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 4, seed: 1, fragen }, { id: `ev_${i}`, tag: `2026-12-0${i}` }));
  assert.equal(denkfehler(kind, evs).size, 0);
});

test('Auffrischen: höchstens eine Falle mehr, weniger als bei einem erkannten Fehler', () => {
  let ohne = 0, auf = 0, mit = 0;
  const zaehleFallen = (fragen) => fragen.filter((a) => zahlenModul.fallen(a).includes('nullen')).length;
  for (let seed = 1; seed <= 30; seed++) {
    ohne += zaehleFallen(station(zahlenModul, zufall(seed), 2));
    auf += zaehleFallen(station(zahlenModul, zufall(seed), 2, 10, { auffrischen: ['nullen'] }));
    mit += zaehleFallen(station(zahlenModul, zufall(seed), 2, 10, { fallen: ['nullen'] }));
  }
  assert(ohne <= auf && auf <= ohne + 30 && auf < mit, `ohne ${ohne}, auffrischen ${auf}, erkannt ${mit}`);
});

test('Speicherformat: Version 1 wird gelesen, Version 4 geschrieben, falsche Eingaben geprüft', () => {
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  const alt = laden(JSON.stringify({ version: 1, kinder: [kind], ereignisse: [] }));
  assert.equal(alt.ok, true);
  assert.equal(VERSION, 4);
  assert.equal(JSON.parse(speichern(alt.kinder, alt.ereignisse)).version, 4);
  const ev = (q) => ({ id: 'ev_1', kind: kind.id, tag: '2026-12-01', typ: 'station', art: 'zahlen', stufe: 4, seed: 1,
    fragen: [q, ...Array(9).fill({ ergebnis: 'ohne', hilfen: 0, variante: 'ordnen' })] });
  const q = { ergebnis: 'mit', hilfen: 1, variante: 'stellenwert', falle: ['nullen'], antworten: ['47'] };
  assert.deepEqual(pruefeEreignis(ev(q)), []);
  assert.equal(pruefeEreignis(ev({ ...q, antworten: ['4'.repeat(41)] })).length, 1, 'zu lang');
  assert.equal(pruefeEreignis(ev({ ...q, antworten: [47] })).length, 1, 'kein Text');
  assert.equal(pruefeEreignis(ev({ ...q, falle: ['<b>'] })).length, 1);
});

test('Speicher auf dem Gerät: Kind anlegen, Stationen merken, Stand und Anpassung lesen', () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage);
  assert.equal(kindVon(s), null);
  const kind = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 });
  assert.equal(gekonnteStufe(s, kind, 'zahlen'), 0);
  const fertig = (seed) => { const r = neueRunde(zahlenModul, 1, seed); while (!r.fertig) antworte(r, loesungAls(aktuelleFrage(r))); return alsStation(r); };
  merkeStation(ablage, s, kind, fertig(1));
  // Erst einmal bestanden: noch nicht gekonnt. Der Stand überlebt das Neuladen.
  const wieder = oeffne(ablage);
  assert.equal(wieder.ereignisse.length, 1);
  assert.deepEqual(kindVon(wieder), kind);
  wieder.ereignisse.push({ ...wieder.ereignisse.at(0), id: 'ev_gestern', tag: '2026-01-01' });
  assert.equal(gekonnteStufe(wieder, kind, 'zahlen'), 1, 'zweimal nacheinander bestanden');
  assert.deepEqual(anpassungFuer(wieder, kind, 'zahlen', 1).fallen, []);
  // Kaputter Stand: Das Spiel beginnt leer und hebt ihn auf
  m.set(SCHLUESSEL, '{kaputt');
  assert.equal(kindVon(oeffne(ablage)), null);
  assert.equal(m.get(`${SCHLUESSEL}-kaputt`), '{kaputt');
});

// ---------- Entscheidung 63: Antwort in Stufen und langsame Antworten ----------

test('Hartnäckige Ursache: Kontrast nach 1, Fehler finden nach 2, Wurzel-Stufe nach 4 Stationen mit Fallen', () => {
  const kind = neuesKind('Ben', 4, { id: 'kind_ben', tag: '2026-12-01' });   // Zahlen bis Stufe 4 gekonnt
  let n = 0;
  const q = (variante, ergebnis, extra = {}) => ({ ergebnis, hilfen: { ohne: 0, mit: 1, falsch: 3 }[ergebnis], variante, sekunden: 20, ...extra });
  const st = (tag, stufe, erste) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe, seed: 1,
    fragen: [...erste, ...Array(10 - erste.length).fill(q('ordnen', 'ohne'))] }, { id: `ev_${n++}`, tag });
  const fehlt = (tag) => st(tag, 5, [q('stellenwert', 'mit', { fehler: ['nullen'], falle: ['nullen'] })]);
  const zaeh = (tag) => st(tag, 5, [q('stellenwert', 'mit', { falle: ['nullen'] })]);   // Falle, nur mit Hilfe
  const evs = [fehlt('2026-12-01'), fehlt('2026-12-02')];
  const stand = () => denkfehler(kind, evs).get('null_platzhalter');
  const an = () => anpassung(kind, evs, 'zahlen', 5);
  assert.equal(stand().zustand, 'erkannt');
  assert.deepEqual([an().kontrast, an().vormachen], [[], []], 'erst nur Fallen');
  evs.push(zaeh('2026-12-03'));
  assert.equal(stand().stationen, 1);
  assert.deepEqual(an().kontrast, ['null_vergessen', 'nullen', 'zu_viele_nullen']);
  assert.deepEqual(an().vormachen, []);
  evs.push(zaeh('2026-12-04'));
  assert.deepEqual(an().vormachen, ['null_vergessen', 'nullen', 'zu_viele_nullen']);
  evs.push(zaeh('2026-12-05'));
  assert.equal(stand().zurWurzel, false);
  assert(!heuteDran(kind, evs, '2026-12-06').wiederholen.some((w) => w.grund === 'ursache'));
  evs.push(zaeh('2026-12-06'));
  assert.equal(stand().zurWurzel, true, 'nach 4 Stationen');
  assert.deepEqual(heuteDran(kind, evs, '2026-12-07').wiederholen.filter((w) => w.grund === 'ursache'), [{ art: 'zahlen', stufe: 4, grund: 'ursache' }]);
  // Einmal Stufe 4 geübt: Die Wurzel ist erledigt, auch wenn die Ursache bleibt
  evs.push(st('2026-12-07', 4, []));
  assert.equal(stand().zurWurzel, false);
  assert.equal(stand().zustand, 'erkannt');
});

test('Fehler finden: eine vorgemachte falsche Antwort zählt nicht für das Überwinden', () => {
  const kind = neuesKind('Ben', 4, { id: 'kind_ben', tag: '2026-12-01' });
  let n = 0;
  const q = (variante, ergebnis, extra = {}) => ({ ergebnis, hilfen: { ohne: 0, mit: 1, falsch: 3 }[ergebnis], variante, sekunden: 20, ...extra });
  const st = (tag, erste) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 5, seed: 1,
    fragen: [...erste, ...Array(10 - erste.length).fill(q('ordnen', 'ohne'))] }, { id: `ev_${n++}`, tag });
  const fehlt = (tag) => st(tag, [q('stellenwert', 'mit', { fehler: ['nullen'], falle: ['nullen'] })]);
  const vor = Array(4).fill(q('zahlwort', 'ohne', { falle: ['nullen'], vorgemacht: true }));
  const evs = [fehlt('2026-12-01'), fehlt('2026-12-02'), st('2026-12-03', vor), st('2026-12-04', vor)];
  assert.equal(denkfehler(kind, evs).get('null_platzhalter').zustand, 'erkannt');
  assert.equal(pruefeEreignis(evs.at(-1)).length, 0);
});

// Die Regeln eines Stapels gelten auch mit Anpassung, in jedem Knoten und auf jeder Stufe: 10 verschiedene Fragen,
// jede Variante dabei, nie das Beispiel. Ohne Anpassung prüft das test/knoten.test.mjs; mit Kontrast kam das
// Beispiel durch, weil die Aufgabe nach der Prüfung ein zweites Mal gebaut wurde (Entscheidung 85).
test('Station mit Fallen, Kontrast und Fehler finden: nie das Beispiel, keine Frage doppelt, in jedem Knoten', () => {
  for (const modul of Object.values(MODULE)) modul.stufen.forEach(({ varianten }, i) => {
    const stufe = i + 1, wo = `${modul.art} Stufe ${stufe}`;
    const beispiele = new Set(varianten.map((v) => modul.einfachste(stufe, v)).filter(Boolean).map((a) => modul.text(a)));
    // Jeder Denkfehler, den die Stufe kennt, gilt als hartnäckig: So kommen so viele Fallen und Paare wie möglich
    const alle = new Set();
    for (let seed = 1; seed <= 20; seed++) for (const a of station(modul, zufall(seed), stufe)) for (const f of modul.fehler?.(a) ?? []) alle.add(f.art);
    const fehler = [...alle];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const f = station(modul, zufall(seed), stufe, 10, { fallen: fehler, kontrast: fehler, vormachen: fehler, auffrischen: fehler });
      const texte = f.map((a) => modul.text(a));
      assert.equal(new Set(texte).size, 10, `${wo}, seed ${seed}: eine Frage doppelt`);
      assert.deepEqual(texte.filter((t) => beispiele.has(t)), [], `${wo}, seed ${seed}: das Beispiel ist dabei`);
      for (const v of varianten) assert(f.some((a) => a.variante === v), `${wo}, seed ${seed}: Variante ${v} fehlt`);
    }
  });
});

test('Station mit Kontrast und Fehler finden', () => {
  const nullen = (a) => zahlenModul.fallen(a).includes('nullen');
  let paare = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const f = station(zahlenModul, zufall(seed), 4, 10, { fallen: ['nullen'], kontrast: ['nullen'], vormachen: ['nullen'] });
    // Keine Frage doppelt, und genau eine mit vorgemachter Antwort
    assert.equal(new Set(f.map((a) => zahlenModul.text(a))).size, 10);
    const vorgemacht = f.filter((a) => a.vorgemacht !== undefined);
    assert.equal(vorgemacht.length, 1);
    const [v] = vorgemacht;
    assert(nullen(v) && !zahlenModul.istRichtig(v, v.vorgemacht), 'eine Falle mit falscher Antwort');
    assert.equal(zahlenModul.fehler(v).find((x) => x.trifft(v.vorgemacht))?.art, 'nullen', 'genau der Denkfehler');
    f.forEach((a, i) => { if (i > 0 && nullen(a) && f[i - 1].variante === a.variante && !zahlenModul.fallen(f[i - 1]).length) paare++; });
  }
  assert(paare >= 20, `Kontrastpaare: ${paare}`);
  // Bündeln: Die vorgemachte Antwort ist die Anzahl ohne Null
  const b = station(zahlenModul, zufall(3), 4, 10, { fallen: ['null_vergessen'], vormachen: ['null_vergessen'] }).find((a) => a.vorgemacht !== undefined);
  assert.equal(b.vorgemacht, b.anzahl);
});

test('Fehler finden im Ablauf: gespeichert als vorgemacht', () => {
  const r = neueRunde(zahlenModul, 5, 4, 'de', { anpassung: { fallen: ['nullen'], vormachen: ['nullen'] } });
  while (!r.fertig) antworte(r, loesungAls(aktuelleFrage(r)));
  const daten = alsStation(r);
  assert.equal(daten.fragen.filter((q) => q.vorgemacht).length, 1);
});

test('Langsame Antworten ohne Hilfe machen eine Form etwas schwerer', () => {
  const kind = neuesKind('Mia', 1, { id: 'kind_mia', tag: '2026-12-01' });
  const q = (variante, sekunden) => ({ ergebnis: 'ohne', hilfen: 0, variante, sekunden });
  const fragen = [...Array(3).fill(q('menge', 30)), ...Array(4).fill(q('zahlbild', 5)), ...Array(3).fill(q('zahlenreihe', 6))];
  const evs = [1, 2].map((i) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 1, seed: 1, fragen }, { id: `ev_${i}`, tag: `2026-12-0${i}` }));
  const { gewichte } = anpassung(kind, evs, 'zahlen', 1);
  assert.equal(gewichte.menge, 2, 'alle langsam: 1 + 1');
  assert.equal(gewichte.zahlbild, 1);
  assert.equal(gewichte.zahlenreihe, 1);
  // Unter 10 Antworten mit Zeit: kein Urteil
  assert.equal(anpassung(kind, [{ ...evs[0], fragen: fragen.map((x, i) => (i < 3 ? x : { ...x, sekunden: undefined })) }], 'zahlen', 1).gewichte.menge, 1);
});

test('Stufenwahl: nur offene Knoten als Reiter, nur gekonnte und fällige Stufen wählbar (Entscheidung 80)', () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage), spielbar = ['zahlen', 'zerlegen', 'plusminus'];
  const kind = legeKindAn(ablage, s, { name: 'Mia', klasse: 1, start: 'leicht' });
  let w = stufenwahl(s, kind, spielbar, 'plusminus');
  assert.deepEqual(w.arten, ['zahlen'], 'Zerlegen und Plus und Minus warten auf Zahlen');
  assert.equal(w.art, 'zahlen', 'eine gesperrte Art wird nicht gezeigt');
  assert.deepEqual(w.stufen.map((x) => x.waehlbar), [true, false, false, false, false, false], 'Klasse 4 (Stufen 5 und 6) ist zu');
  assert.ok(w.stufen.at(0).naechste);
  // Zahlen 1 an zwei Tagen gekonnt: Zahlen 2 ist dran, Zahlen 1 bleibt zum Wiederholen, Zerlegen öffnet.
  const st = (tag) => ({ id: `ev_${tag}`, kind: kind.id, tag, typ: 'station', art: 'zahlen', stufe: 1, seed: 1,
    fragen: Array(10).fill({ ergebnis: 'ohne', hilfen: 0, variante: 'menge' }) });
  s.ereignisse.push(st('2026-12-01'), st('2026-12-02'));
  w = stufenwahl(s, kind, spielbar, 'zahlen');
  assert.ok(w.arten.includes('zerlegen'));
  assert.deepEqual(w.stufen.map((x) => x.waehlbar), [true, true, false, false, false, false]);
  assert.deepEqual(w.stufen.map((x) => x.gekonnt), [true, false, false, false, false, false]);
  // Zerlegen 1 gekonnt, Zahlen 2 noch nicht: Zerlegen 2 ist die nächste Stufe, gesperrt, und nennt, was fehlt.
  s.ereignisse.push({ ...st('2026-12-03'), id: 'ev_z1', art: 'zerlegen' }, { ...st('2026-12-04'), id: 'ev_z2', art: 'zerlegen' });
  w = stufenwahl(s, kind, spielbar, 'zerlegen');
  assert.equal(w.art, 'zerlegen');
  assert.deepEqual(w.stufen.at(1), { stufe: 2, klasse: 1, sterne: 0, gekonnt: false, waehlbar: false, naechste: true,
    fehlt: [{ art: 'zahlen', stufe: 2 }], abKlasse: null });
});

test('Die Stufenwahl im Spiel lässt gesperrte Stufen nicht starten', async () => {
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.match(quelle, /disabled: !x\.waehlbar/);
  assert.match(quelle, /function starte\(stufe, woher = stufenwahl\) \{\n  const gewaehlt = wahlFuer\(.*\n  if \(!gewaehlt\?\.waehlbar\)/);
});

test('Stufenwahl: Stufen aus höheren Klassen tragen Sterne (Entscheidung 105)', async () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage);
  const kind = legeKindAn(ablage, s, { name: 'Max', klasse: 1, start: 'leicht' });
  const w = stufenwahl(s, kind, ['zahlen'], 'zahlen');
  assert.deepEqual(w.stufen.map((x) => x.sterne), w.stufen.map((x) => Math.max(0, x.klasse - 1)));
  assert.ok(w.stufen.some((x) => x.sterne === 3), 'Zahlen reicht bis Klasse 4');
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.match(quelle, /'★'\.repeat\(n\)/);
  assert.match(quelle, /sterneMarke\(x\.sterne\)/, 'in der Stufenwahl');
  assert.equal(quelle.match(/frage_von.*sterneMarke\(runde\.sterne\)/g)?.length, 2, 'auf jeder Frage und beim Beispiel');
});

test('Profil antippen: Die passende Station nach Lernstand und Klasse (Entscheidung 116)', () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage), spielbar = ['zahlen', 'zerlegen', 'plusminus'];
  const kind = legeKindAn(ablage, s, { name: 'Mia', klasse: 1, start: 'leicht' });
  const ergebnis = { gut: 'ohne', mittel: 'mit' };
  const st = (art, stufe, tag, wie = 'gut') => ({ id: `ev_${art}_${stufe}_${tag}`, kind: kind.id, tag, typ: 'station', art, stufe, seed: 1,
    fragen: Array.from({ length: 10 }, (_, i) => ({ ergebnis: wie === 'mittel' && i < 4 ? 'mit' : ergebnis.gut, hilfen: 0, variante: 'menge' })) });
  const naechste = (tag) => naechsteStation(s, kind, spielbar, tag);
  // Neu: Nur Zahlen 1 ist offen
  assert.deepEqual(naechste('2026-12-01'), { art: 'zahlen', stufe: 1, grund: 'ueben', sterne: 0 });
  // Zahlen 1 an zwei Tagen gekonnt: Zahlen 2 und Zerlegen 1 sind dran. Zerlegen war noch nie dran, kommt also zuerst.
  s.ereignisse.push(st('zahlen', 1, '2026-12-01'), st('zahlen', 1, '2026-12-02'));
  assert.deepEqual(naechste('2026-12-03'), { art: 'zerlegen', stufe: 1, grund: 'ueben', sterne: 0 });
  // Zerlegen 1 nur mit Hilfen: Es wackelt, kommt aber nicht gleich noch einmal, sondern nach einer anderen Station
  s.ereignisse.push(st('zerlegen', 1, '2026-12-03', 'mittel'));
  assert.deepEqual(naechste('2026-12-03'), { art: 'zahlen', stufe: 2, grund: 'ueben', sterne: 0 });
  // Vier Stationen auf Stufen, die noch nicht saßen: Eine gekonnte Stufe frischt auf (heuteDran, Entscheidung 64)
  s.ereignisse.push(st('zahlen', 2, '2026-12-03'));
  assert.deepEqual(naechste('2026-12-03'), { art: 'zahlen', stufe: 1, grund: 'auffrischen', sterne: 0 });
  // Danach kommt zuerst, was wackelt
  s.ereignisse.push(st('zahlen', 1, '2026-12-03'));
  assert.deepEqual(naechste('2026-12-03'), { art: 'zerlegen', stufe: 1, grund: 'ueben', sterne: 0 }, 'was wackelt, zuerst');
  // Nichts Spielbares dran: null, dann wählt das Kind selbst
  assert.equal(naechsteStation(s, kind, [], '2026-12-03'), null);
});

test('Profil antippen: der Stoff der eigenen Klasse vor höheren Klassen, bei Gleichstand Zahlen zuerst', async () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage), spielbar = Object.keys(MODULE);
  for (const klasse of [1, 2, 3, 4]) {
    const kind = legeKindAn(ablage, s, { name: `K${klasse}`, klasse });
    const dran = heuteDran(kind, s.ereignisse, '2026-12-18').ueben.filter((x) => spielbar.includes(x.art));
    const n = naechsteStation(s, kind, spielbar, '2026-12-18');
    assert.ok(dran.some((x) => x.art === n.art && x.stufe === n.stufe), `Klasse ${klasse}: eine Stufe der Front`);
    assert.equal(n.sterne, 0, `Klasse ${klasse}: keine Stufe über der eigenen Klasse`);
    assert.equal(n.art, 'zahlen', `Klasse ${klasse}: ein neues Kind beginnt mit Zahlen`);
  }
  const quelle = await readFile(new URL('../app/spiel.mjs', import.meta.url), 'utf8');
  assert.match(quelle, /onclick: \(\) => losGehts\(k\) \}, k\.name\)/, 'ein Tipp auf den Namen startet die Station');
  assert.match(quelle, /const n = naechsteStation\(speicher, k, SPIELBAR\);\n  if \(!n\) return stufenwahl\(\);/);
  assert.match(quelle, /\nstartseite\(\);\n/, 'das Spiel beginnt auf der Startseite');
});
