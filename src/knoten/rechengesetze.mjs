// Knoten „Rechengesetze und geschickt rechnen“ (Art `rechengesetze`): der elfte vollständig umgesetzte Knoten
// (Entscheidung 95).
//
// Vorgänger im Wald: Kleines Einmaleins S4 und Plus und Minus S5 für S1, Zehner-Einmaleins S1 für S2 und S3 für S3.
// Drei Stufen wie im Wald. Jede Aufgabe lässt sich mit einem Gesetz leichter rechnen als der Reihe nach:
//   Stufe 1 (K3)  verbinden_plus   27 + 38 + 13    erst 27 + 13 = 40 (Vertauschen und Verbinden)
//                 verbinden_mal    2 · 9 · 5       erst 2 · 5 = 10
//   Stufe 2 (K3)  verteilen        8 · 19          8 · 20 − 8 · 1 (Verteilen mit Minus)
//                 malkreuz         13 · 14         10 · 10 + 10 · 4 + 3 · 10 + 3 · 4
//   Stufe 3 (K4)  konstanz         402 − 198       404 − 200: beide um gleich viel, der Unterschied bleibt
//                 gegensinnig      5 · 48          10 · 24: verdoppeln und halbieren, das Ergebnis bleibt
// Ohne neues Bild. Hilfe 1 nennt das Gesetz ohne Zahlen der Lösung, Hilfe 2 rechnet den leichten Teil vor.

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const RECHENGESETZE = [
  { klasse: 3, max: 1000, varianten: ['verbinden_plus', 'verbinden_mal'] },
  { klasse: 3, max: 1000, varianten: ['verteilen', 'malkreuz'] },
  { klasse: 4, max: 10000, varianten: ['konstanz', 'gegensinnig'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const Z = { '+': zeichen('plus'), '−': zeichen('minus'), '·': zeichen('mal') }, GLEICH = zeichen('gleich');

// Paare, die mal genommen 10 oder 100 ergeben, und die Faktoren beim gegensinnigen Verändern
const PAARE_MAL = [[2, 5], [5, 2], [4, 25], [25, 4], [2, 50], [50, 2], [20, 5], [5, 20]];
const GEGENSINNIG = { 5: 2, 50: 2, 25: 4 };   // 5 · 48 = 10 · 24, 25 · 36 = 100 · 9

const BEISPIELE = {
  1: { verbinden_plus: { a: 17, b: 25, c: 13, op: '+' }, verbinden_mal: { a: 2, b: 7, c: 5, op: '·' } },
  2: { verteilen: { a: 3, b: 19, op: '·' }, malkreuz: { a: 11, b: 12, op: '·' } },
  3: { konstanz: { a: 403, b: 198, op: '−' }, gegensinnig: { a: 5, b: 14, op: '·' } },
};

const wert = (x) => (x.c !== undefined ? (x.op === '+' ? x.a + x.b + x.c : x.a * x.b * x.c) : { '−': x.a - x.b, '·': x.a * x.b }[x.op]);
const rundAuf = (b) => (b < 1000 ? Math.ceil(b / 100) * 100 : Math.ceil(b / 1000) * 1000);

// Passt die Aufgabe zur Stufe? Nur dann zeigt sie das Gesetz.
function gut(x) {
  const { variante: v, a, b, c } = x, l = wert(x);
  if (![a, b, c ?? 1].every(Number.isInteger)) return false;
  if (!Number.isInteger(l) || l < 1 || l >= RECHENGESETZE[x.stufe - 1].max) return false;
  if (v === 'verbinden_plus') return a >= 11 && c >= 11 && b >= 12 && b <= 89 && a % 10 && c % 10 && b % 10 && (a + c) % 10 === 0
    && (a + b) % 10 && (b + c) % 10 && l <= 200;
  if (v === 'verbinden_mal') return PAARE_MAL.some(([p, q]) => p === a && q === c) && b >= 3 && b <= 19 && b % 10 && ![a, c].includes(b);
  if (v === 'verteilen') return a >= 3 && a <= 9 && b >= 18 && b <= 99 && b % 10 >= 8;
  if (v === 'malkreuz') return a >= 11 && a <= 19 && b >= 11 && b <= 19 && a % 10 && b % 10;
  if (v === 'konstanz') { const k = rundAuf(b) - b; return k >= 1 && k <= 3 && b >= 98 && a > b + 50 && a % 10 > k && a <= 9999; }
  if (v === 'gegensinnig') { const f = GEGENSINNIG[a]; return !!f && b % f === 0 && b > f * 2 && b < 100 && b % 10 !== 0; }
  return false;
}

// Eine zufällige Aufgabe der Variante, oder null.
function ziehe(z, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  let x;
  if (variante === 'verbinden_plus') { const a = r(11, 79), c = Math.ceil(a / 10) * 10 + r(0, 3) * 10 - a; x = { a, b: r(12, 89), c, op: '+' }; }
  if (variante === 'verbinden_mal') { const [a, c] = z.wahl(PAARE_MAL); x = { a, b: r(3, 19), c, op: '·' }; }
  if (variante === 'verteilen') x = { a: r(3, 9), b: r(1, 9) * 10 + r(8, 9), op: '·' };
  if (variante === 'malkreuz') x = { a: r(11, 19), b: r(11, 19), op: '·' };
  if (variante === 'konstanz') { const rund = z.wahl([2, 3, 4, 5, 6, 7, 8].map((h) => h * 100).concat([1000, 2000, 3000, 4000])), b = rund - r(1, 3); x = { a: b + r(60, rund < 1000 ? 600 : 5000), b, op: '−' }; }
  if (variante === 'gegensinnig') { const a = z.wahl([5, 25, 50]); x = { a, b: GEGENSINNIG[a] * r(3, 24), op: '·' }; }
  x = { stufe, variante, ...x };
  return gut(x) ? { ...x, loesung: wert(x) } : null;
}

// Eine Aufgabe zu einer gegebenen Lösung.
function zuLoesung(z, l, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  for (let i = 0; i < 400; i++) {
    let x;
    if (variante === 'verbinden_plus') { const t = r(2, 9) * 10, a = r(11, t - 11); x = { a, b: l - t, c: t - a, op: '+' }; }
    if (variante === 'verbinden_mal') { const [a, c] = z.wahl(PAARE_MAL); x = { a, b: l / (a * c), c, op: '·' }; }
    if (variante === 'verteilen') { const a = r(3, 9); x = { a, b: l / a, op: '·' }; }
    if (variante === 'malkreuz') { const a = r(11, 19); x = { a, b: l / a, op: '·' }; }
    if (variante === 'konstanz') { const rund = z.wahl([2, 3, 4, 5, 6, 7, 8].map((h) => h * 100).concat([1000, 2000, 3000, 4000])), b = rund - r(1, 3); x = { a: l + b, b, op: '−' }; }
    if (variante === 'gegensinnig') { const a = z.wahl([5, 25, 50]); x = { a, b: l / a, op: '·' }; }
    x = { stufe, variante, ...x };
    if (gut(x) && wert(x) === l) return { ...x, loesung: l };
  }
  return null;
}

// Die Zerlegung beim Verteilen und im Malkreuz, das gegensinnige Paar und die Konstanz
function teile(x) {
  const { a, b, variante: v } = x;
  if (v === 'verteilen') { const rund = Math.ceil(b / 10) * 10, k = rund - b; return { rund, k, p: a * rund, ak: a * k }; }
  if (v === 'malkreuz') { const [z1, e1, z2, e2] = [a - (a % 10), a % 10, b - (b % 10), b % 10]; return { z1, e1, z2, e2, t: [z1 * z2, z1 * e2, e1 * z2, e1 * e2] }; }
  if (v === 'konstanz') { const rund = rundAuf(b), k = rund - b; return { rund, k, a2: a + k }; }
  if (v === 'gegensinnig') { const f = GEGENSINNIG[a]; return { f, a2: a * f, b2: b / f }; }
  if (v === 'verbinden_plus') return { paar: a + x.c };
  return { paar: a * x.c };
}

export const rechengesetzeModul = {
  art: 'rechengesetze', stufen: RECHENGESETZE,

  loesungen(z, stufe, variante, n) {
    const raus = new Set();
    for (let i = 0; raus.size < n && i < n * 80; i++) { const x = ziehe(z, stufe, variante); if (x) raus.add(x.loesung); }
    const liste = [...raus], wiederholt = [];
    while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt];
  },

  aufgabe(z, l, stufe, variante) {
    const x = zuLoesung(z, l, stufe, variante);
    return x ? { art: 'rechengesetze', ...x } : null;
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === wert(x);
  },

  rechenweg(x) {
    const { variante: v } = x;
    return [1, 2, 3].map((i) => meldung(`rechengesetze.weg.${v}.${i}`, { a: x.a, b: x.b, c: x.c, l: x.loesung, ...teile(x) }));
  },

  // Denkfehler: alle drei Zahlen plus statt mal (2 · 9 · 5 → 16), beim Verteilen nur die Einerzahl abgezogen
  // (8 · 19 → 159), im Malkreuz nur Zehner mal Zehner und Einer mal Einer (13 · 14 → 112), bei der Konstanz die Zahlen
  // gegensinnig verändert (402 − 198 → 400 − 200 = 200), beim Mal gleichsinnig verändert (5 · 48 → 10 · 96).
  fehler(x) {
    const { a, b, variante: v, loesung: l } = x, t = teile(x), h = (id) => meldung(`rechengesetze.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (v === 'verbinden_mal') liste.push(f('plus_statt_mal', a + b + x.c));
    if (v === 'verteilen') liste.push(f('falsch_abgezogen', t.p - t.k));
    if (v === 'malkreuz') liste.push(f('teile_vergessen', t.t[0] + t.t[3]));
    if (v === 'konstanz') liste.push(f('falsche_richtung', a - t.k - t.rund));
    if (v === 'gegensinnig') liste.push(f('gleichsinnig', t.a2 * b * t.f));
    const gesehen = new Set([l]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  fallen(x) {
    return this.fehler(x).map((y) => y.art);
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((y) => y.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    return p ? { art: 'rechengesetze', stufe, variante, ...p, loesung: wert(p) } : null;
  },

  text(x) {
    return x.c !== undefined ? `${x.a} ${x.op} ${x.b} ${x.op} ${x.c}` : `${x.a} ${x.op} ${x.b}`;
  },

  darstellung(x) {
    const zeile = x.c !== undefined ? [{ zahl: x.a }, Z[x.op], { zahl: x.b }, Z[x.op], { zahl: x.c }] : [{ zahl: x.a }, Z[x.op], { zahl: x.b }];
    return {
      anweisung: meldung('rechengesetze.anweisung'),
      zeile: [...zeile, GLEICH, { feld: 'zahl' }],
      bild: null, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
