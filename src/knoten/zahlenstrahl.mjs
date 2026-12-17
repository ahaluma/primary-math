// Knoten „Zahlenstrahl“ (Art `zahlenstrahl`): der achtzehnte vollständig umgesetzte Knoten (Entscheidung 100).
//
// Vorgänger im Wald: je Stufe die passende Stufe von Zahlen darstellen und ordnen (S2 bis S6). Fünf Stufen wie im Wald.
// Das Bild `zahlenstrahl` zeigt einen Ausschnitt mit Teilstrichen; beschriftet sind nur einige Striche, ein Pfeil
// zeigt auf einen unbeschrifteten. Gefragt ist die Zahl am Pfeil. Je Variante ein Schritt (Abstand zweier Striche):
//   S1 (K1)  einer                 0 bis 20, Schritt 1, beschriftet 0, 10, 20
//   S2 (K2)  einer, zweier, fuenfer  Ausschnitte bis 100 mit Schritt 1, 2 oder 5
//   S3 (K3)  zehner, ungewohnt     bis 1000 mit Schritt 10, sonst 20, 25 oder 50
//   S4 (K4)  hunderter, ungewohnt  bis 10 000 mit Schritt 100, sonst 200, 250 oder 500
//   S5 (K4)  zehntausender, ungewohnt  bis 1 000 000 mit Schritt 10 000, sonst 20 000, 25 000 oder 50 000
// Eintragen (eine Zahl selbst an den Strich setzen) braucht ein Antippen am Strich und bleibt offen.

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

// Skalen: Schritt, Anzahl der Abschnitte, jeder L-te Strich ist beschriftet
const S = (schritt, anzahl, L) => ({ schritt, anzahl, L });
const SKALEN = {
  1: { einer: [S(1, 20, 10)] },
  2: { einer: [S(1, 20, 10)], zweier: [S(2, 20, 10)], fuenfer: [S(5, 20, 10)] },
  3: { zehner: [S(10, 20, 10)], ungewohnt: [S(20, 10, 5), S(25, 8, 4), S(50, 20, 10)] },
  4: { hunderter: [S(100, 20, 10)], ungewohnt: [S(200, 10, 5), S(250, 8, 4), S(500, 20, 10)] },
  5: { zehntausender: [S(10000, 20, 10)], ungewohnt: [S(20000, 10, 5), S(25000, 8, 4), S(50000, 20, 10)] },
};

export const ZAHLENSTRAHL = [
  { klasse: 1, max: 20, varianten: ['einer'] },
  { klasse: 2, max: 100, varianten: ['einer', 'zweier', 'fuenfer'] },
  { klasse: 3, max: 1000, varianten: ['zehner', 'ungewohnt'] },
  { klasse: 4, max: 10000, varianten: ['hunderter', 'ungewohnt'] },
  { klasse: 4, max: 1000000, varianten: ['zehntausender', 'ungewohnt'] },
];

const BEISPIELE = {
  1: { einer: { start: 0, ...S(1, 20, 10), i: 3 } },
  2: { einer: { start: 20, ...S(1, 20, 10), i: 12 }, zweier: { start: 0, ...S(2, 20, 10), i: 2 }, fuenfer: { start: 0, ...S(5, 20, 10), i: 1 } },
  3: { zehner: { start: 0, ...S(10, 20, 10), i: 2 }, ungewohnt: { start: 0, ...S(50, 20, 10), i: 1 } },
  4: { hunderter: { start: 0, ...S(100, 20, 10), i: 2 }, ungewohnt: { start: 0, ...S(500, 20, 10), i: 1 } },
  5: { zehntausender: { start: 0, ...S(10000, 20, 10), i: 2 }, ungewohnt: { start: 0, ...S(50000, 20, 10), i: 1 } },
};

const PFEIL = { zeichen: meldung('zeichen.pfeil') };
const wert = (x) => x.start + x.i * x.schritt;
const beschriftet = (x) => Array.from({ length: Math.floor(x.anzahl / x.L) + 1 }, (_, k) => x.start + k * x.L * x.schritt);

// Alle Aufgaben je Stufe und Variante: jeder Ausschnitt, der in den Zahlenraum passt, jeder unbeschriftete Strich
export function aufgaben(stufe, variante) {
  const max = ZAHLENSTRAHL[stufe - 1].max, l = [];
  for (const sk of SKALEN[stufe][variante]) {
    const breite = sk.schritt * sk.anzahl, raster = sk.schritt * sk.L;
    for (let start = 0; start + breite <= max; start += raster)
      for (let i = 1; i < sk.anzahl; i++) if (i % sk.L) l.push({ stufe, variante, start, ...sk, i });
  }
  const b = BEISPIELE[stufe]?.[variante];
  return l.filter((x) => !(b && x.start === b.start && x.schritt === b.schritt && x.i === b.i)).map((x) => ({ ...x, loesung: wert(x) }));
}

// Der nächste beschriftete Strich und wie viele Schritte von dort
function vomNaechsten(x) {
  const links = Math.floor(x.i / x.L) * x.L, rechts = links + x.L, vonLinks = x.i - links <= rechts - x.i || rechts > x.anzahl;
  const k = vonLinks ? links : rechts;
  return { label: x.start + k * x.schritt, m: Math.abs(x.i - k), weiter: vonLinks };
}

export const zahlenstrahlModul = {
  art: 'zahlenstrahl', stufen: ZAHLENSTRAHL,

  loesungen(z, stufe, variante, n) {
    const liste = z.mische([...new Set(aufgaben(stufe, variante).map((x) => x.loesung))]), wiederholt = [];
    while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt].slice(0, n);
  },

  aufgabe(z, l, stufe, variante) {
    const passend = aufgaben(stufe, variante).filter((x) => x.loesung === l);
    return passend.length ? { art: 'zahlenstrahl', ...z.wahl(passend) } : null;
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === wert(x);
  },

  rechenweg(x) {
    const v = vomNaechsten(x);
    const form = x.schritt === 1 ? 'einer' : 'schritt';
    return [1, 2, 3].map((i) => meldung(`zahlenstrahl.weg.${form}.${i}`, { ...v, s: x.schritt, ms: v.m * x.schritt, l: wert(x) }));
  },

  // Denkfehler: jeden Strich als 1 gezählt, obwohl ein Schritt mehr ist (Schritt 5: 0 + 3 statt 0 + 15), einen Strich
  // daneben (Ursache um_eins).
  fehler(x) {
    const v = vomNaechsten(x), l = wert(x), h = (id) => meldung(`zahlenstrahl.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (x.schritt > 1) liste.push(f('strich_als_eins', v.weiter ? v.label + v.m : v.label - v.m));
    liste.push(f('um_eins', l + x.schritt), f('um_eins', l - x.schritt));
    const gesehen = new Set([l]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 0 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  fallen(x) {
    return [...new Set(this.fehler(x).map((y) => y.art))];
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((y) => y.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    return p ? { art: 'zahlenstrahl', stufe, variante, ...p, loesung: wert(p) } : null;
  },

  text(x) {
    return `strahl ${x.start} ${x.schritt} ${x.i}`;
  },

  darstellung(x) {
    return {
      anweisung: meldung('zahlenstrahl.anweisung'),
      zeile: [PFEIL, { feld: 'zahl' }],
      bild: { typ: 'zahlenstrahl', start: x.start, schritt: x.schritt, anzahl: x.anzahl, beschriftet: beschriftet(x), pfeil: x.i },
      bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
