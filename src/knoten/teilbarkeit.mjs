// Knoten „Gerade, ungerade, Teiler“ (Art `teilbarkeit`): der dreizehnte vollständig umgesetzte Knoten
// (Entscheidung 97).
//
// Vorgänger im Wald: Verdoppeln S1 für S1, Zahlen S3 für S2, Kleines Einmaleins S4 und Zahlen S4 für S3.
// Drei Stufen wie im Wald. Gefragt wird immer eine Zahl, weil es nur den Ziffernblock gibt:
//   Stufe 1 (K1)  gerade, ungerade   7 → ☐            die nächste gerade (8) oder ungerade Zahl (9) nach 7
//                 zweier             4, 6, 8, ☐       in Zweierschritten weiterzählen
//   Stufe 2 (K2)  gerade, ungerade   47 → ☐           ebenso bis 100
//                 quadrat            30 → ☐           die nächste Quadratzahl (36)
//   Stufe 3 (K3)  vielfaches         40 → ☐           das nächste Vielfache von 6 (42)
//                 quersumme          345 → ☐          3 + 4 + 5 = 12
//                 teiler             12 → ☐           wie viele Teiler: 1, 2, 3, 4, 6, 12 sind 6

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const TEILBARKEIT = [
  { klasse: 1, max: 20, varianten: ['gerade', 'ungerade', 'zweier'] },
  { klasse: 2, max: 100, varianten: ['gerade', 'ungerade', 'quadrat'] },
  { klasse: 3, max: 1000, varianten: ['vielfaches', 'quersumme', 'teiler'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const PFEIL = zeichen('pfeil'), KOMMA = zeichen('komma');
const von = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const teiler = (n) => von(1, n).filter((d) => n % d === 0);
const quersumme = (n) => [...String(n)].reduce((s, d) => s + Number(d), 0);
const naechste = (n, rest) => (n % 2 === rest ? n + 2 : n + 1);   // rest 0: gerade, 1: ungerade

const BEISPIELE = {
  1: { gerade: { n: 3 }, ungerade: { n: 2 }, zweier: { n: 2 } },
  2: { gerade: { n: 23 }, ungerade: { n: 30 }, quadrat: { n: 10 } },
  3: { vielfaches: { n: 10, d: 3 }, quersumme: { n: 123 }, teiler: { n: 6 } },
};

function loesungVon(x) {
  const { variante: v, n, d } = x;
  if (v === 'gerade') return naechste(n, 0);
  if (v === 'ungerade') return naechste(n, 1);
  if (v === 'zweier') return n + 6;
  if (v === 'quadrat') return (Math.floor(Math.sqrt(n)) + 1) ** 2;
  if (v === 'vielfaches') return (Math.floor(n / d) + 1) * d;
  if (v === 'quersumme') return quersumme(n);
  return teiler(n).length;
}

// Alle Aufgaben je Stufe und Variante, ohne das Beispiel
export function aufgaben(stufe, variante) {
  const l = [], neu = (x) => l.push({ stufe, variante, ...x });
  if ((variante === 'gerade' || variante === 'ungerade') && stufe === 1) for (const n of von(1, 18)) neu({ n });
  if ((variante === 'gerade' || variante === 'ungerade') && stufe === 2) for (const n of von(21, 97)) neu({ n });
  if (variante === 'zweier') for (const n of von(1, 12)) neu({ n });
  if (variante === 'quadrat') for (const n of von(5, 99)) if (loesungVon({ variante, n }) <= 100) neu({ n });
  if (variante === 'vielfaches') for (const d of von(3, 9)) for (const n of von(20, 90)) if (n % d && n % 10) neu({ n, d });
  if (variante === 'quersumme') for (const n of von(101, 999)) if (n % 10 && Math.floor(n / 10) % 10) neu({ n });
  if (variante === 'teiler') for (const n of von(6, 60)) if (teiler(n).length >= 4) neu({ n });
  const b = BEISPIELE[stufe]?.[variante];
  return l.filter((x) => !(b && x.n === b.n && x.d === b.d)).map((x) => ({ ...x, loesung: loesungVon(x) }));
}

export const teilbarkeitModul = {
  art: 'teilbarkeit', stufen: TEILBARKEIT,

  loesungen(z, stufe, variante, n) {
    const liste = z.mische([...new Set(aufgaben(stufe, variante).map((x) => x.loesung))]), wiederholt = [];
    while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt].slice(0, n);
  },

  aufgabe(z, l, stufe, variante) {
    const passend = aufgaben(stufe, variante).filter((x) => x.loesung === l);
    return passend.length ? { art: 'teilbarkeit', ...z.wahl(passend) } : null;
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === loesungVon(x);
  },

  rechenweg(x) {
    const { variante: v, n, d, loesung: l } = x, k = Math.floor(Math.sqrt(n));
    const werte = { n, d, l, k, schritte: [n, n + 2, n + 4], ziffern: [...String(n)], teiler: v === 'teiler' ? teiler(n) : [],
      paare: v === 'teiler' ? teiler(n).filter((t) => t * t <= n).map((t) => [t, n / t]) : [], vorher: Math.floor(n / (d ?? 1)) * (d ?? 1) };
    const form = v === 'gerade' || v === 'ungerade' ? 'naechste' : v;
    return [1, 2, 3].map((i) => meldung(`teilbarkeit.weg.${form}.${i}`, { ...werte, gerade: v === 'gerade' }));
  },

  // Denkfehler: einfach den Nachfolger genommen (7 → 8 bei „ungerade“), die Zahl selbst (6 bei „gerade nach 6“), um
  // eins weitergezählt statt um zwei, beim Quadrat verdoppelt (6 → 12 statt 36), bei der Quersumme eine Ziffer
  // vergessen, bei den Teilern die 1 oder die Zahl selbst nicht mitgezählt.
  fehler(x) {
    const { variante: v, n, loesung: l } = x, h = (id) => meldung(`teilbarkeit.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (v === 'gerade' || v === 'ungerade') liste.push(f('nachfolger', n + 1), f('die_zahl_selbst', n));
    if (v === 'zweier') liste.push(f('um_eins', n + 5));
    if (v === 'quadrat') { const k = Math.floor(Math.sqrt(n)) + 1; liste.push(f('verdoppelt', 2 * k)); }
    if (v === 'vielfaches') liste.push(f('nachfolger', n + 1));
    if (v === 'quersumme') { const z = [...String(n)].map(Number); liste.push(f('ziffer_vergessen', z[0] + z[1]), f('ziffer_vergessen', z[1] + z[2])); }
    if (v === 'teiler') liste.push(f('randteiler_vergessen', l - 1), f('randteiler_vergessen', l - 2));
    const gesehen = new Set([l]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  fallen(x) {
    return [...new Set(this.fehler(x).map((y) => y.art))];
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((y) => y.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    return p ? { art: 'teilbarkeit', stufe, variante, ...p, loesung: loesungVon({ variante, ...p }) } : null;
  },

  text(x) {
    return `${x.variante} ${x.n}${x.d ? ` ${x.d}` : ''}`;
  },

  darstellung(x) {
    const zeile = x.variante === 'zweier'
      ? [{ zahl: x.n }, KOMMA, { zahl: x.n + 2 }, KOMMA, { zahl: x.n + 4 }, KOMMA, { feld: 'zahl' }]
      : [{ zahl: x.n }, PFEIL, { feld: 'zahl' }];
    return {
      anweisung: meldung(`teilbarkeit.anweisung.${x.variante}`, { d: x.d }),
      zeile, bild: null, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
