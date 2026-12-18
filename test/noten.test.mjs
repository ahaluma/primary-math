// Tests für Noten und das Kürzen auf höchstens 1 000 Stationen je Kind (Entscheidung 115).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { punkte, note } from '../src/noten.mjs';
import { neuesKind, neuesEreignis, lernstand, kuerzen, stationenZahl, laden, speichern, pruefeEreignis, MAX_STATIONEN } from '../src/datenmodell.mjs';
import { oeffne, legeKindAn, aendereKind, merkeStation, sicherungFaellig } from '../app/speicher.mjs';
import { bericht } from '../src/bericht.mjs';

const neueAblage = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const q = (ergebnis, hilfen) => ({ ergebnis, hilfen, variante: 'stellenwert' });
const OHNE = q('ohne', 0), ZWEITER = q('mit', 1), DRITTER = q('mit', 2), FALSCH = q('falsch', 3);

test('Punkte je Frage: erster Versuch 1, zweiter ½, dritter ¼, sonst 0', () => {
  assert.deepEqual([OHNE, ZWEITER, DRITTER, FALSCH].map(punkte), [1, 0.5, 0.25, 0]);
});

test('Note aus dem Anteil der Punkte', () => {
  const mit = (...xs) => note(xs.flatMap(([n, x]) => Array(n).fill(x)));
  assert.deepEqual(mit([10, OHNE]), { punkte: 10, von: 10, prozent: 100, note: 1 });
  assert.equal(mit([9, OHNE], [1, FALSCH]).note, 1, '90 % ist eine 1');
  assert.equal(mit([8, OHNE], [1, ZWEITER], [1, FALSCH]).note, 2, '85 %');
  assert.equal(mit([8, OHNE], [2, FALSCH]).note, 2, '80 %');
  assert.equal(mit([6, OHNE], [2, ZWEITER], [2, DRITTER]).note, 3, '75 %');
  assert.equal(mit([5, OHNE], [5, FALSCH]).note, 4, '50 %');
  assert.equal(mit([2, OHNE], [2, ZWEITER], [6, FALSCH]).note, 5, '30 %');
  assert.equal(mit([10, DRITTER]).note, 5, '25 %');
  assert.equal(mit([1, OHNE], [9, FALSCH]).note, 6, '10 %');
  assert.equal(mit([6, OHNE], [3, DRITTER], [1, FALSCH]).punkte, 6.75);
});

test('Noten sind je Kind einstellbar, Standard aus', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 2 });
  assert.equal(mia.noten, undefined, 'ohne Einstellung keine Noten');
  const ben = legeKindAn(ablage, s, { name: 'Ben', klasse: 3, noten: true });
  assert.equal(ben.noten, true);
  aendereKind(ablage, s, mia.id, { noten: true });
  aendereKind(ablage, s, ben.id, { noten: false });
  aendereKind(ablage, s, mia.id, { name: 'Mia S.' });
  const neu = oeffne(ablage);
  assert.equal(neu.kinder.find((k) => k.id === mia.id).noten, true, 'bleibt, wenn nur der Name geändert wird');
  assert.equal('noten' in neu.kinder.find((k) => k.id === ben.id), false, 'aus heißt: kein Feld');
  assert.equal(laden(speichern([{ ...neuesKind('X', 1, { id: 'kind_x' }), noten: 'ja' }], [])).verworfen, 1);
});

// count Stationen, eine je Tag ab 2026-01-01, alle bestanden
const stationen = (kind, art, stufe, n, start = 0) => Array.from({ length: n }, (_, i) => {
  const d = new Date(Date.UTC(2026, 0, 1 + start + i)).toISOString().slice(0, 10);
  return neuesEreignis(kind, 'station', { art, stufe, seed: i, fragen: Array(10).fill(OHNE) }, { id: `ev_${art}${start + i}`, tag: d });
});

test('Kürzen: höchstens MAX_STATIONEN Stationen je Kind, das Gelernte bleibt', () => {
  assert.equal(MAX_STATIONEN, 1000);
  const kind = neuesKind('Lea', 1, { id: 'kind_lea', tag: '2025-12-01' }), ben = neuesKind('Ben', 1, { id: 'kind_ben', tag: '2025-12-01' });
  const evs = [...stationen(kind, 'zahlen', 1, 4), ...stationen(ben, 'zahlen', 1, 3), ...stationen(kind, 'zahlen', 2, 4, 10)];
  assert.equal(kuerzen(kind, evs, { max: 8 }), evs, 'nichts zu kürzen: dieselbe Liste');
  const vorher = lernstand(kind, evs);
  const k = kuerzen(kind, evs, { max: 3, id: 'ev_stand' });
  assert.equal(k.filter((e) => e.kind === kind.id && e.typ === 'station').length, 3);
  assert.equal(k.filter((e) => e.kind === ben.id).length, 3, 'andere Kinder bleiben');
  const z = k.at(0);
  assert.deepEqual(pruefeEreignis(z), []);
  assert.equal(z.typ, 'stand');
  assert.equal(z.stationen, 5);
  assert.equal(z.stand.zahlen, 1, 'Stufe 1 war gekonnt, Stufe 2 erst an einem Tag bestanden');
  assert.equal(stationenZahl(kind, k), 8, 'die ersetzten zählen mit');
  assert.deepEqual(lernstand(kind, k).stand, vorher.stand, 'Stufe 2 bleibt gekonnt: die übrigen Stationen reichen');
  // Zweimal kürzen: Der alte Zwischenstand geht im neuen auf
  const k2 = kuerzen(kind, k, { max: 1, id: 'ev_stand2' });
  assert.equal(k2.filter((e) => e.kind === kind.id && e.typ === 'stand').length, 1);
  assert.equal(stationenZahl(kind, k2), 8);
  assert.deepEqual(lernstand(kind, k2).stand, vorher.stand);
  assert.equal(bericht(kind, k2, '2026-02-01').stationen, 8);
  // Übersteht Speichern und Laden
  const l = laden(speichern([kind, ben], k2));
  assert.equal(l.verworfen, 0);
  assert.deepEqual(lernstand(kind, l.ereignisse).stand, vorher.stand);
});

test('Kürzen beim Speichern einer Station; die Erinnerung an die Sicherung zählt weiter', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 1 }, '2025-12-01');
  s.ereignisse.push(...stationen(mia, 'zahlen', 1, MAX_STATIONEN));
  merkeStation(ablage, s, mia, { art: 'zahlen', stufe: 1, seed: 1, fragen: Array(10).fill(OHNE) });
  const gespeichert = oeffne(ablage);
  assert.equal(gespeichert.ereignisse.filter((e) => e.typ === 'station').length, MAX_STATIONEN);
  assert.equal(gespeichert.ereignisse.filter((e) => e.typ === 'stand').length, 1);
  assert.equal(stationenZahl(mia, gespeichert.ereignisse), MAX_STATIONEN + 1);
  assert.equal(sicherungFaellig(ablage, gespeichert, '2030-01-01').neu, MAX_STATIONEN + 1);
});
