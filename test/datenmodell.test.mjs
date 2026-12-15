import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  neuesKind, neuesEreignis, pruefeEreignis, pruefeSpeicherstand, speichern, laden, lernstand, zustand, heuteDran, VERSION,
} from '../src/datenmodell.mjs';

const kind = neuesKind('Mia', 1, { id: 'kind_mia', tag: '2026-12-01' });
let n = 0;
const ev = (typ, daten, tag) => neuesEreignis(kind, typ, daten, { id: `ev_${++n}`, tag });
const fragen = (ohne, mit = 0) => [
  ...Array(ohne).fill({ ergebnis: 'ohne', hilfen: 0 }),
  ...Array(mit).fill({ ergebnis: 'mit', hilfen: 1 }),
  ...Array(10 - ohne - mit).fill({ ergebnis: 'falsch', hilfen: 0 }),
];
const ziel = (art, stufe, ohne, antwortart = 'eingabe') => ({ art, stufe, antwortart, seed: 7,
  fragen: [...Array(ohne).fill({ ergebnis: 'ohne', hilfen: 0 }), ...Array(5 - ohne).fill({ ergebnis: 'mit', hilfen: 1 })] });
const station = (art, stufe, ohne, mit, tag) => ev('station', { art, stufe, antwortart: 'eingabe', seed: n, fragen: fragen(ohne, mit) }, tag);

test('ein neues Kind beginnt bei den Wurzeln', () => {
  const ls = lernstand(kind, []);
  assert.equal(ls.stand.size, 0);
  assert.equal(zustand(ls, 'zahlen', 1), 'offen');
  assert.equal(zustand(ls, 'plusminus', 1), 'gesperrt');
});

test('gekonnt erst nach bestandener Station an zwei verschiedenen Tagen', () => {
  const e1 = [station('zahlen', 1, 9, 1, '2026-12-01'), station('zahlen', 1, 10, 0, '2026-12-01')];
  let ls = lernstand(kind, e1);
  assert.equal(zustand(ls, 'zahlen', 1), 'in Arbeit');
  ls = lernstand(kind, [...e1, station('zahlen', 1, 8, 1, '2026-12-02')]);
  assert.equal(zustand(ls, 'zahlen', 1), 'gekonnt');
  assert.equal(ls.stufen.get('zahlen:1').gekonntSeit, '2026-12-02');
  assert.equal(zustand(ls, 'zerlegen', 1), 'offen', 'der Nachfolger öffnet sich');
});

test('zweimal gescheitert: Prüfung der Vorgänger, die Stufe wartet', () => {
  const sprung = ev('sprung', { art: 'zerlegen', stufe: 2 }, '2026-12-01');
  const s1 = station('plusminus', 1, 9, 1, '2026-12-02'), s2 = station('plusminus', 1, 9, 1, '2026-12-03');
  const f1 = station('plusminus', 2, 1, 1, '2026-12-04'), f2 = station('plusminus', 2, 2, 0, '2026-12-05');
  let alle = [sprung, s1, s2, f1, f2];
  let dran = heuteDran(kind, alle, '2026-12-05');
  assert.equal(dran.pruefungen.length, 1);
  assert.deepEqual(dran.pruefungen[0].ziele, [{ art: 'plusminus', stufe: 1 }]);
  assert(!dran.ueben.some((x) => x.art === 'plusminus'), 'die schwere Stufe wartet');
  // Prüfung: Plus und Minus bis 10 sitzt nicht → zurückgestuft
  alle = [...alle, ev('pruefung', { art: 'plusminus', stufe: 2, ziele: [ziel('plusminus', 1, 3)] }, '2026-12-05')];
  const ls = lernstand(kind, alle);
  assert.equal(ls.stand.get('plusminus'), 0);
  assert.equal(ls.pruefungOffen.length, 0);
  assert.equal(ls.stand.get('zerlegen'), 2, 'anderes bleibt gekonnt');
  dran = heuteDran(kind, alle, '2026-12-05');
  assert(dran.ueben.some((x) => x.art === 'plusminus' && x.stufe === 1));
});

test('Prüfstation: 5 Fragen je Vorgänger, sitzt ab 4 ohne Hilfe, bei Auswahl 5', () => {
  const basis = [ev('sprung', { art: 'zerlegen', stufe: 2 }, '2026-12-01'), ev('sprung', { art: 'plusminus', stufe: 1 }, '2026-12-01'),
    station('plusminus', 2, 1, 0, '2026-12-02'), station('plusminus', 2, 1, 0, '2026-12-03')];
  const mit = (z) => lernstand(kind, [...basis, ev('pruefung', { art: 'plusminus', stufe: 2, ziele: [z] }, '2026-12-03')]);
  assert.equal(mit(ziel('plusminus', 1, 4)).stand.get('plusminus'), 1, '4 von 5 ohne Hilfe sitzt');
  assert.equal(mit(ziel('plusminus', 1, 3)).stand.get('plusminus'), 0, '3 ohne + 2 mit Hilfe sitzt nicht');
  assert.equal(mit(ziel('plusminus', 1, 4, 'auswahl')).stand.get('plusminus'), 0, 'Auswahl braucht 5 von 5');
  assert.equal(mit(ziel('plusminus', 1, 5, 'auswahl')).stand.get('plusminus'), 1);
  assert.throws(() => ev('pruefung', { art: 'plusminus', stufe: 2, ziele: [{ ...ziel('plusminus', 1, 5), fragen: fragen(10) }] }, '2026-12-03'), /genau 5 Fragen/);
});

test('sitzen alle Vorgänger, bleibt die Stufe mit Beispiel und Hilfen in der Front', () => {
  const alle = [ev('sprung', { art: 'zerlegen', stufe: 2 }, '2026-12-01'), ev('sprung', { art: 'plusminus', stufe: 1 }, '2026-12-01'),
    station('plusminus', 2, 1, 0, '2026-12-02'), station('plusminus', 2, 1, 0, '2026-12-03'),
    ev('pruefung', { art: 'plusminus', stufe: 2, ziele: [ziel('plusminus', 1, 5)] }, '2026-12-03')];
  const pm = heuteDran(kind, alle, '2026-12-04').ueben.find((x) => x.art === 'plusminus');
  assert.deepEqual(pm, { art: 'plusminus', stufe: 2, mitHilfen: true });
  const spaeter = [...alle, station('plusminus', 2, 9, 1, '2026-12-04')];
  assert.equal(heuteDran(kind, spaeter, '2026-12-04').ueben.find((x) => x.art === 'plusminus').mitHilfen, false, 'nach Bestehen ohne Sonderhilfe');
});

test('eine Station mit „weiter“ unterbricht die Folge des Scheiterns', () => {
  const alle = [ev('sprung', { art: 'zerlegen', stufe: 1 }, '2026-12-01'),
    station('plusminus', 1, 1, 0, '2026-12-02'), station('plusminus', 1, 6, 0, '2026-12-03'), station('plusminus', 1, 1, 0, '2026-12-04')];
  assert.equal(lernstand(kind, alle).pruefungOffen.length, 0);
});

test('Nachprüfung nach 7 Tagen fällig; nicht bestanden stuft gezielt zurück', () => {
  const sprung = ev('sprung', { art: 'zahlen', stufe: 2 }, '2026-12-01');
  assert.deepEqual(heuteDran(kind, [sprung], '2026-12-07').nachpruefen, []);
  assert.deepEqual(heuteDran(kind, [sprung], '2026-12-08').nachpruefen, [{ art: 'zahlen', stufe: 1 }, { art: 'zahlen', stufe: 2 }]);
  const ok = ev('nachpruefung', { art: 'zahlen', stufe: 1, bestanden: true }, '2026-12-08');
  const nein = ev('nachpruefung', { art: 'zahlen', stufe: 2, bestanden: false }, '2026-12-08');
  const ls = lernstand(kind, [sprung, ok, nein]);
  assert.equal(ls.stand.get('zahlen'), 1);
  assert.equal(ls.stufen.get('zahlen:1').nachpruefung.bestanden, 1);
  assert.equal(ls.stufen.has('zahlen:2'), false, 'Stufe 2 muss neu verdient werden');
  assert.deepEqual(heuteDran(kind, [sprung, ok, nein], '2027-01-06').nachpruefen, [], 'nächste nach 30 Tagen');
  assert.deepEqual(heuteDran(kind, [sprung, ok, nein], '2027-01-07').nachpruefen, [{ art: 'zahlen', stufe: 1 }]);
});

test('Klassenwechsel öffnet neue Knoten eine Klasse voraus', () => {
  const k2 = ev('klasse', { klasse: 2 }, '2026-12-01');
  assert.equal(lernstand(kind, [k2]).klasse, 2);
});

test('Ereignisse werden beim Anlegen geprüft', () => {
  assert.throws(() => ev('station', { art: 'gibtsnicht', stufe: 1, antwortart: 'eingabe', seed: 1, fragen: fragen(10) }, '2026-12-01'));
  assert.throws(() => ev('station', { art: 'zahlen', stufe: 9, antwortart: 'eingabe', seed: 1, fragen: fragen(10) }, '2026-12-01'));
  assert.throws(() => ev('station', { art: 'zahlen', stufe: 1, antwortart: 'eingabe', seed: 1, fragen: fragen(5) .slice(0, 9) }, '2026-12-01'));
  assert.throws(() => ev('pruefung', { art: 'plusminus', stufe: 2, ziele: [ziel('geld', 1, 5)] }, '2026-12-01'), /kein direkter Vorgänger/);
  assert.deepEqual(pruefeEreignis({ id: 'x', kind: 'k', tag: '2026-12-01', typ: 'station', art: 'zahlen', stufe: 1, antwortart: 'eingabe', seed: 1,
    fragen: [{ ergebnis: 'ohne', hilfen: 2 }, ...fragen(9)] }).length, 1);
  assert.throws(() => neuesKind('', 1));
  assert.throws(() => neuesKind('Ben', 5));
});

test('Speicherstand: speichern und laden ergibt denselben Lernstand', () => {
  const alle = [station('zahlen', 1, 10, 0, '2026-12-01'), station('zahlen', 1, 10, 0, '2026-12-02')];
  const r = laden(speichern([kind], alle));
  assert(r.ok, r.fehler?.join());
  assert.deepEqual(lernstand(r.kinder[0], r.ereignisse).stand, lernstand(kind, alle).stand);
});

test('Speicherstand: kaputte oder fremde Daten werden abgelehnt, ohne zu werfen', () => {
  assert.equal(laden('{nicht json').ok, false);
  assert.equal(laden('null').ok, false);
  assert.equal(laden('[]').ok, false);
  assert.equal(laden(JSON.stringify({ version: 99, kinder: [], ereignisse: [] })).ok, false);
  assert.equal(laden(JSON.stringify({ version: VERSION, kinder: [{ ...kind, name: '<img src=x onerror=alert(1)>'.repeat(5) }], ereignisse: [] })).ok, false);
  const fremd = { id: 'ev_x', kind: 'kind_unbekannt', tag: '2026-12-01', typ: 'klasse', klasse: 2 };
  assert.deepEqual(pruefeSpeicherstand({ version: VERSION, kinder: [kind], ereignisse: [fremd] }), ['Ereignis ev_x: Kind gibt es nicht']);
  assert.deepEqual(pruefeSpeicherstand({ version: VERSION, kinder: [kind, kind], ereignisse: [] }), ['zwei Kinder mit derselben id']);
  assert(pruefeSpeicherstand({ version: VERSION, kinder: [kind], ereignisse: [null, 5, 'x'] }).length >= 3);
});

test('Start im Profil: leicht, mittel, stark', async () => {
  const { startStand, lernstand: ls } = await import('../src/datenmodell.mjs');
  const { arten } = await import('../src/hamburg.mjs');
  const klasseDerHoechsten = (stand) => Math.max(0, ...[...stand].filter(([, s]) => s).map(([a, s]) => arten[a].stufen[s - 1].klasse));
  // Klasse 1: leicht und mittel beginnen bei null, stark mit der ersten Stufe jeder Art aus Klasse 1
  assert.equal(startStand(1, 'leicht').size, 0);
  assert.equal(startStand(1, 'mittel').size, 0);
  assert(startStand(1, 'stark').get('zahlen') >= 1, 'stark beginnt mitten in Klasse 1');
  // Klasse 3
  assert.equal(klasseDerHoechsten(startStand(3, 'leicht')), 1);
  assert.equal(klasseDerHoechsten(startStand(3, 'mittel')), 2);
  assert.equal(klasseDerHoechsten(startStand(3, 'stark')), 3);
  assert.equal(startStand(3, 'mittel').get('plusminus'), 5, 'Plus und Minus bis 100 mit Übergang gekonnt');
  assert.equal(startStand(3, 'stark').get('plusminus'), 6);
  // mittel ist Standard, und nichts vom Start wird nachgeprüft
  const k3 = neuesKind('Ali', 3, { id: 'kind_ali', tag: '2026-12-01' });
  assert.equal(k3.start, 'mittel');
  const l = ls(k3, []);
  assert.deepEqual(l.stand, startStand(3, 'mittel'));
  assert.deepEqual(heuteDran(k3, [], '2027-06-01').nachpruefen, []);
  assert.throws(() => neuesKind('Ali', 3, { start: 'sehr stark' }));
});
