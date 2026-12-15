import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  arten, kanten, zwingend, empfohlen, pruefen, wurzeln, sofort, front, hochstufen, zurueckstufen,
  pruefziele, klassenstand, bewerteStation, stufeGekonnt, faelligeNachpruefungen,
} from '../src/hamburg.mjs';

test('der Wald hat keine Kreise und keine Kanten auf fehlende Stufen', () => {
  assert.deepEqual(pruefen().fehler, []);
});

test('Größe des Hamburger Walds: 41 Arten, 143 Stufen, 149 Kanten (132 zwingend, 17 empfohlen)', () => {
  assert.equal(Object.keys(arten).length, 41);
  assert.equal(Object.values(arten).reduce((n, a) => n + a.stufen.length, 0), 143);
  assert.equal(kanten.length, 149);
  assert.equal(zwingend.length, 132);
  assert.equal(empfohlen.length, 17);
});

test('Wurzeln: 12 Arten starten sofort, 4 sind auf allen Stufen unabhängig', () => {
  assert.equal(sofort().length, 12);
  assert.deepEqual(wurzeln().sort(), ['figuren', 'lage', 'symmetrie', 'zahlen']);
});

test('keine Stufe setzt etwas aus einer späteren Klasse voraus', () => {
  for (const [a, r, b, s] of zwingend)
    assert(arten[a].stufen[r - 1].klasse <= arten[b].stufen[s - 1].klasse, `${a}:${r} → ${b}:${s}`);
});

test('jede Stufe ist erreichbar, wenn man die Front immer ganz lernt', () => {
  const g = new Map();
  for (let runde = 0; runde < 100; runde++) {
    const f = front(g, 4, Infinity);
    if (!f.length) break;
    f.forEach(([a, s]) => g.set(a, s));
  }
  for (const [a, x] of Object.entries(arten)) assert.equal(g.get(a), x.stufen.length, a);
});

test('Klasse hält neue Knoten zurück: höchstens eine Klasse voraus', () => {
  let d = new Map();
  for (const [a, x] of Object.entries(arten)) {
    const n = x.stufen.filter((s) => s.klasse <= 2).length;
    if (n) d = hochstufen(d, a, n);
  }
  d = hochstufen(d, 'grosseseins', 2);
  d = hochstufen(d, 'schriftlichPlus', 2);
  const neu = (vorgriff) => front(d, 2, vorgriff).filter(([, s]) => s === 1).map(([a]) => a);
  assert.deepEqual(neu(0), []);
  assert(neu(1).includes('schriftlichMinus'));
  assert(!neu(1).includes('schriftlichMal'));
  assert(neu(Infinity).includes('schriftlichMal'));
});

test('Rückschritt: gezielt zurückstufen, die schwere Stufe wartet', () => {
  assert(pruefziele('schriftlichPlus', 2).length > 0);
  let a = hochstufen(new Map(), 'halbschriftlich', 2);
  a = hochstufen(a, 'schriftlichPlus', 1);
  a = zurueckstufen(a, 'halbschriftlich', 2);
  const f = front(a);
  assert(f.some(([x, s]) => x === 'halbschriftlich' && s === 2));
  assert(!f.some(([x, s]) => x === 'schriftlichPlus' && s === 2));
});

test('Klassenstand zählt gekonnte Stufen je Klasse', () => {
  const ks = klassenstand(hochstufen(new Map(), 'einmaleins', 2));
  for (const k of [1, 2, 3, 4]) assert(ks[k].gekonnt <= ks[k].gesamt);
  assert.equal(ks[1].gesamt + ks[2].gesamt + ks[3].gesamt + ks[4].gesamt, 143);
});

test('Station bewerten: 8 ohne Hilfe und 9 insgesamt, Auswahl 10 und 9 ohne Hilfe', () => {
  const st = (o, m) => [...Array(o).fill('ohne'), ...Array(m).fill('mit'), ...Array(10 - o - m).fill('falsch')];
  assert.equal(bewerteStation(st(8, 1)), 'gekonnt');
  assert.equal(bewerteStation(st(8, 0)), 'weiter');
  assert.equal(bewerteStation(st(7, 3)), 'weiter');
  assert.equal(bewerteStation(st(2, 2)), 'gescheitert');
  assert.equal(bewerteStation(st(9, 1), 'auswahl'), 'gekonnt');
  assert.equal(bewerteStation(st(8, 2), 'auswahl'), 'weiter');
  assert.equal(bewerteStation(st(9, 0), 'auswahl'), 'weiter');
  assert.equal(bewerteStation([...Array(8).fill('ohne'), 'loesung', 'falsch']), 'weiter', 'nach gezeigter Lösung zählt nichts');
});

test('gekonnt erst nach zwei verschiedenen Tagen; Nachprüfung nach 7, 30, 90 Tagen', () => {
  const gut = [...Array(9).fill('ohne'), 'mit'];
  assert.equal(stufeGekonnt([{ tag: '2026-12-15', antworten: gut }, { tag: '2026-12-15', antworten: gut }]), false);
  assert.equal(stufeGekonnt([{ tag: '2026-12-15', antworten: gut }, { tag: '2026-12-16', antworten: gut }]), true);
  const faellig = faelligeNachpruefungen(new Map([
    ['einmaleins:2', { zuletzt: '2026-12-16', bestanden: 0 }],
    ['zahlen:3', { zuletzt: '2027-01-01', bestanden: 1 }],
  ]), '2027-01-20');
  assert.deepEqual(faellig, [['einmaleins', 2]]);
});
