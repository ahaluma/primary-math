// Tests für das Speichern der Antworten und die angepasste Station (Entscheidung 61).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall, station, plan } from '../src/stationen.mjs';
import { zahlenModul } from '../src/knoten/zahlen.mjs';
import { neuesKind, neuesEreignis, anpassung, pruefeEreignis } from '../src/datenmodell.mjs';
import { neueRunde, aktuelleFrage, antworte, frageGezeigt, alsStation } from '../app/ablauf.mjs';
import { oeffne, kindVon, legeKindAn, merkeStation, gekonnteStufe, anpassungFuer, SCHLUESSEL } from '../app/speicher.mjs';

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
  assert.deepEqual(daten.fragen.at(0), { ergebnis: 'mit', hilfen: 1, variante: a.variante, ...(fehler ? { fehler: [fehler.art] } : {}), sekunden: 20 });
  assert.deepEqual(daten.fragen.at(1), { ergebnis: 'ohne', hilfen: 0, variante: r.fragen.at(1).variante, sekunden: 3 });
  assert.equal(daten.seed, 11);
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  assert.deepEqual(pruefeEreignis(neuesEreignis(kind, 'station', daten, { id: 'ev_1', tag: '2026-12-01' })), []);
});

test('Anpassung aus den letzten drei Stationen: schwere Formen und wiederkehrende Fehler', () => {
  const kind = neuesKind('Mia', 3, { id: 'kind_mia', tag: '2026-12-01' });
  const q = (variante, ergebnis, fehler) => ({ ergebnis, hilfen: { ohne: 0, mit: 1, falsch: 3 }[ergebnis], variante, ...(fehler ? { fehler } : {}) });
  const st = (tag, fragen) => neuesEreignis(kind, 'station', { art: 'zahlen', stufe: 4, seed: 1, fragen }, { id: `ev_${tag}`, tag: `2026-12-0${tag}` });
  const fragen = (stellenwert) => [...stellenwert, ...Array(10 - stellenwert.length).fill(q('ordnen', 'ohne'))];
  const alle = [
    st(1, fragen([q('stellenwert', 'falsch', ['vertauscht'])])),   // zu alt: zählt nicht mehr
    st(2, fragen([q('stellenwert', 'mit', ['nullen']), q('stellenwert', 'ohne')])),
    st(3, fragen([q('stellenwert', 'ohne')])),
    st(4, fragen([q('stellenwert', 'falsch', ['nullen', 'vertauscht'])])),
  ];
  const { gewichte, fallen } = anpassung(kind, alle, 'zahlen', 4);
  assert.equal(gewichte.stellenwert, 1 + (2 * 2) / 4);
  assert.equal(gewichte.ordnen, 1);
  assert.deepEqual(fallen, ['nullen']);
  assert.deepEqual(anpassung(kind, alle, 'zahlen', 3), { gewichte: {}, fallen: [] }, 'andere Stufe: keine Daten');
});

test('Speicher auf dem Gerät: Kind anlegen, Stationen merken, Stand und Anpassung lesen', () => {
  const m = new Map(), ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = oeffne(ablage);
  assert.equal(kindVon(s), null);
  const kind = legeKindAn(ablage, s, 1);
  assert.equal(gekonnteStufe(s, kind, 'zahlen'), 0);
  const fertig = (seed) => { const r = neueRunde(zahlenModul, 1, seed); while (!r.fertig) antworte(r, loesungAls(aktuelleFrage(r))); return alsStation(r); };
  merkeStation(ablage, s, kind, fertig(1));
  // Am selben Tag gespeichert: noch nicht gekonnt. Der Stand überlebt das Neuladen.
  const wieder = oeffne(ablage);
  assert.equal(wieder.ereignisse.length, 1);
  assert.deepEqual(kindVon(wieder), kind);
  wieder.ereignisse.push({ ...wieder.ereignisse.at(0), id: 'ev_gestern', tag: '2026-01-01' });
  assert.equal(gekonnteStufe(wieder, kind, 'zahlen'), 1, 'an zwei Tagen bestanden');
  assert.deepEqual(anpassungFuer(wieder, kind, 'zahlen', 1).fallen, []);
  // Kaputter Stand: Das Spiel beginnt leer und hebt ihn auf
  m.set(SCHLUESSEL, '{kaputt');
  assert.equal(kindVon(oeffne(ablage)), null);
  assert.equal(m.get(`${SCHLUESSEL}-kaputt`), '{kaputt');
});
