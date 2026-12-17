// Knoten „Zehner- und großes Einmaleins“ (Art `grosseseins`): der neunte vollständig umgesetzte Knoten
// (Entscheidung 92).
//
// Vorgänger im Wald: Kleines Einmaleins S4, Zahlen S4 und Geteilt und Rest S1 für S1, Halbschriftlich S3 für S2,
// Zahlen S6 für S3. Viele Arten bauen auf ihm auf (Geld, Längen, Gewichte, Halbschriftlich, Rechengesetze …).
// Drei Stufen wie im Wald. Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen,
// vormachen, einfachste, text und darstellung (siehe src/stationen.mjs).
//
//   Stufe 1 (K3)  mal_zehn    34 · 10, 7 · 100       jede Stelle rückt eine Stelle nach links
//                 durch_zehn  340 : 10, 700 : 100    jede Stelle rückt nach rechts
//                 zehner      3 · 40, 40 · 3         erst ohne Null (3 · 4 = 12), dann mal 10
//   Stufe 2 (K3)  zerlegen    13 · 7                 10 · 7 + 3 · 7
//                 tausch      7 · 13                 tauschen, dann zerlegen
//   Stufe 3 (K4)  mal         40 · 300, 50 · 400     ohne Nullen rechnen, alle Nullen anhängen (20 000: die Null aus
//                                                    5 · 4 = 20 kommt dazu)
//                 geteilt     2400 : 40              bei beiden Zahlen gleich viele Nullen streichen: 240 : 4

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const GROSSESEINS = [
  { klasse: 3, max: 1000, varianten: ['mal_zehn', 'durch_zehn', 'zehner'] },
  { klasse: 3, max: 200, varianten: ['zerlegen', 'tausch'] },
  { klasse: 4, max: 1000000, varianten: ['mal', 'geteilt'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const MAL = zeichen('mal'), GETEILT = zeichen('geteilt'), GLEICH = zeichen('gleich');
const von = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const nullenAm = (n) => { let k = 0; while (n && n % 10 === 0) { n /= 10; k++; } return k; };

// Alle Aufgaben je Stufe und Variante als { a, b, geteilt, loesung }, ohne das Beispiel.
export function aufgaben(stufe, variante) {
  const l = [], mal = (a, b) => l.push({ a, b, geteilt: false, loesung: a * b }), durch = (a, b) => l.push({ a, b, geteilt: true, loesung: a / b });
  if (variante === 'mal_zehn') { for (const a of von(11, 99)) if (a % 10) mal(a, 10); for (const a of von(2, 9)) mal(a, 100); }
  if (variante === 'durch_zehn') { for (const a of von(11, 99)) if (a % 10) durch(a * 10, 10); for (const a of von(2, 9)) durch(a * 100, 100); }
  if (variante === 'zehner') for (const a of von(2, 9)) for (const b of von(2, 9)) { mal(a, b * 10); mal(b * 10, a); }
  if (variante === 'zerlegen') for (const a of von(12, 19)) for (const b of von(3, 9)) mal(a, b);
  if (variante === 'tausch') for (const a of von(12, 19)) for (const b of von(3, 9)) mal(b, a);
  if (variante === 'mal') for (const a of von(2, 9)) for (const b of von(2, 9)) for (const [p, q] of [[10, 100], [100, 10], [10, 1000], [1000, 10], [100, 100], [1, 1000], [1000, 1]])
    if (a * p * b * q <= 1000000) mal(a * p, b * q);
  if (variante === 'geteilt') for (const b of von(2, 9)) for (const c of von(2, 9)) for (const [p, q] of [[10, 1], [10, 10], [10, 100], [100, 1], [100, 10]])
    if (c * q * b * p <= 1000000) durch(c * q * b * p, b * p);
  const x = BEISPIELE[stufe]?.[variante];
  return l.filter((y) => !(x && y.a === x[0] && y.b === x[1]));
}
const BEISPIELE = {
  1: { mal_zehn: [12, 10], durch_zehn: [120, 10], zehner: [2, 30] },
  2: { zerlegen: [12, 3], tausch: [3, 12] },
  3: { mal: [20, 300], geteilt: [600, 20] },
};

function verschiedene(z, n, vorrat) {
  const liste = z.mische([...new Set(vorrat)]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
  return [...liste, ...wiederholt].slice(0, n);
}

// Die Stellen einer Zahl als Kürzel und Ziffer: 34 → 3Z 4E
const KUERZEL = ['E', 'Z', 'H', 'T', 'ZT', 'HT', 'M'];
const stellen = (n) => [...String(n)].map((d, i, s) => `${d}${KUERZEL[s.length - 1 - i]}`).join(' ');
const verschoben = (n, um) => [...String(n)].map((d, i, s) => `${d}${KUERZEL[s.length - 1 - i + um]}`).join(' ');

export const grosseseinsModul = {
  art: 'grosseseins', stufen: GROSSESEINS,

  loesungen(z, stufe, variante, n) {
    return verschiedene(z, n, aufgaben(stufe, variante).map((x) => x.loesung));
  },

  aufgabe(z, l, stufe, variante) {
    const passend = aufgaben(stufe, variante).filter((x) => x.loesung === l);
    if (!passend.length) return null;
    const x = z.wahl(passend);
    return { art: 'grosseseins', stufe, variante, a: x.a, b: x.b, geteilt: x.geteilt, loesung: l };
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && (x.geteilt ? n * x.b === x.a : n === x.a * x.b);
  },

  rechenweg(x) {
    const { a, b, loesung: l, variante } = x;
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`grosseseins.weg.${form}.${i}`, { a, b, l, ...werte }));
    switch (variante) {
      case 'mal_zehn': { const um = nullenAm(b); return weg('mal_zehn', { st: stellen(a), neu: verschoben(a, um), um }); }
      case 'durch_zehn': { const um = nullenAm(b); return weg('durch_zehn', { st: stellen(a), neu: verschoben(l, 0), um }); }
      case 'zehner': { const [z1, z2] = a % 10 === 0 ? [b, a / 10] : [a, b / 10]; return weg('zehner', { z1, z2, p: z1 * z2 }); }
      case 'zerlegen': case 'tausch': {
        const gross = variante === 'zerlegen' ? a : b, klein = variante === 'zerlegen' ? b : a, e = gross - 10;
        return weg(variante, { gross, klein, e, zehner: 10 * klein, einer: e * klein });
      }
      case 'mal': {
        const ka = a / 10 ** nullenAm(a), kb = b / 10 ** nullenAm(b);
        return weg('mal', { ka, kb, p: ka * kb, k: nullenAm(a) + nullenAm(b) });
      }
      case 'geteilt': {
        const k = nullenAm(b), na = a / 10 ** k, nb = b / 10 ** k;
        return weg('geteilt', { k, na, nb });
      }
      default: throw new Error(`Unbekannte Variante ${variante}`);
    }
  },

  // Denkfehler: eine Null zu wenig oder zu viel (Ursache null_platzhalter), beim großen Einmaleins die Einer vergessen
  // (13 · 7 → 73: nur 10 · 7 gerechnet und die 3 dazugezählt) oder die Zehner vergessen (13 · 7 → 21).
  fehler(x) {
    const { a, b, loesung: l, variante } = x, h = (id) => meldung(`grosseseins.fehler.${id}`);
    const f = (art, wert) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art) });
    const liste = [];
    if (variante === 'zerlegen' || variante === 'tausch') {
      const gross = variante === 'zerlegen' ? a : b, klein = variante === 'zerlegen' ? b : a;
      liste.push(f('einer_vergessen', 10 * klein + (gross - 10)), f('zehner_vergessen', (gross - 10) * klein));
    } else liste.push(f('nullen', l / 10), f('nullen', l * 10));
    const gesehen = new Set([l]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  fallen(x) {
    return x.stufe === 2 ? ['einer_vergessen'] : ['nullen'];
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    if (!p) return null;
    const geteilt = variante === 'durch_zehn' || variante === 'geteilt';
    return { art: 'grosseseins', stufe, variante, a: p[0], b: p[1], geteilt, loesung: geteilt ? p[0] / p[1] : p[0] * p[1] };
  },

  text(x) {
    return `${x.a} ${x.geteilt ? ':' : '*'} ${x.b}`;
  },

  // a · b = ☐ oder a : b = ☐. Auf Stufe 1 bei mal und durch 10 und 100 eine leere Stellenwerttafel als Hilfebild.
  darstellung(x) {
    const tafel = x.variante === 'mal_zehn' || x.variante === 'durch_zehn'
      ? { typ: 'stellenwerttafel', stellen: ['T', 'H', 'Z', 'E'], ziffern: [null, null, null, null] } : null;
    return {
      anweisung: meldung(`grosseseins.anweisung.${x.variante === 'tausch' ? 'tausch' : 'rechne'}`),
      zeile: [{ zahl: x.a }, x.geteilt ? GETEILT : MAL, { zahl: x.b }, GLEICH, { feld: 'zahl' }],
      bild: null, bildAlsHilfe: tafel, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
