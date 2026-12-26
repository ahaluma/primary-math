import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  arten, kanten, pruefen, wurzeln, sofort, front, hochstufen, zurueckstufen,
  pruefziele, klassenstand, bewerteStation, stufeGekonnt, VORGRIFF, vorgaenger, sterne,
} from '../src/hamburg.mjs';
import { readFileSync } from 'node:fs';
import { DATEI, mitTabellen } from '../werkzeug/tabellen.mjs';

test('der Wald hat keine Kreise und keine Kanten auf fehlende Stufen', () => {
  assert.deepEqual(pruefen().fehler, []);
});

test('Größe des Hamburger Walds: 41 Arten, 147 Stufen, 134 Kanten, jede sperrt', () => {
  assert.equal(Object.keys(arten).length, 41);
  assert.equal(Object.values(arten).reduce((n, a) => n + a.stufen.length, 0), 147);
  assert.equal(kanten.length, 134);
  assert(kanten.every((k) => k.length === 4), 'keine empfohlenen Kanten mehr (Entscheidung 59)');
});

test('Wurzeln: 12 Arten starten sofort, 4 sind auf allen Stufen unabhängig', () => {
  assert.equal(sofort().length, 12);
  assert.deepEqual(wurzeln().sort(), ['figuren', 'lage', 'symmetrie', 'zahlen']);
});

test('keine Stufe setzt etwas aus einer späteren Klasse voraus', () => {
  for (const [a, r, b, s] of kanten)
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
  const neu = (klasse) => front(d, klasse).filter(([, s]) => s === 1).map(([a]) => a);
  assert.equal(VORGRIFF, 1, 'fest eine Klasse voraus (Entscheidung 60)');
  assert(neu(2).includes('schriftlichMinus'));
  assert(!neu(2).includes('schriftlichMal'));
  assert(neu(3).includes('schriftlichMal'));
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
  assert.equal(ks[1].gesamt + ks[2].gesamt + ks[3].gesamt + ks[4].gesamt, 147);
});

test('Station bewerten: 8 ohne Hilfe und 9 insgesamt', () => {
  const st = (o, m) => [...Array(o).fill('ohne'), ...Array(m).fill('mit'), ...Array(10 - o - m).fill('falsch')];
  assert.equal(bewerteStation(st(8, 1)), 'gekonnt');
  assert.equal(bewerteStation(st(8, 0)), 'weiter');
  assert.equal(bewerteStation(st(7, 3)), 'weiter');
  assert.equal(bewerteStation(st(2, 2)), 'gescheitert');
});

test('gekonnt nach zwei bestandenen Stationen nacheinander (Entscheidung 119)', () => {
  const gut = { antworten: [...Array(9).fill('ohne'), 'mit'] }, schwach = { antworten: [...Array(6).fill('ohne'), ...Array(4).fill('falsch')] };
  assert.equal(stufeGekonnt([gut]), false);
  assert.equal(stufeGekonnt([gut, gut]), true);
  assert.equal(stufeGekonnt([gut, schwach, gut]), false, 'dazwischen nicht bestanden: neu zählen');
  assert.equal(stufeGekonnt([gut, schwach, gut, gut]), true);
});

test('Die Tabellen in docs/modell.md passen zum Code (sonst npm run tabellen)', () => {
  const text = readFileSync(DATEI, 'utf8');
  assert.equal(text, mitTabellen(text));
});

test('Geteilt-Aufgaben erst nach Geteilt und Rest, Zahlenmauern ab Klasse 1, Alltagsbrüche in Klasse 3 (Entscheidung 89)', () => {
  const v = vorgaenger(), vorfahren = (n) => {
    const out = new Set(), offen = [...v.get(n)];
    while (offen.length) { const x = offen.pop(); if (!out.has(x)) { out.add(x); offen.push(...v.get(x)); } }
    return out;
  };
  for (const n of ['grosseseins:1', 'halbschriftlich:3', 'grosseseins:3', 'brueche:1'])
    assert.ok(vorfahren(n).has('teilen:1'), n);
  assert.equal(arten.mauern.stufen[0].klasse, 1);
  assert.equal(arten.brueche.stufen[0].klasse, 3);
});

test('Sterne: eine Klasse über der des Kindes ein Stern, höchstens drei (Entscheidung 105)', () => {
  assert.deepEqual([1, 2, 3, 4].map((k) => sterne(k, 1)), [0, 1, 2, 3]);
  assert.deepEqual([1, 2, 3, 4].map((k) => sterne(k, 3)), [0, 0, 0, 1]);
  assert.equal(sterne(4, undefined), 0, 'ohne Klasse keine Sterne');
});
