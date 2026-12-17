// Knoten „Kleines Einmaleins“ (Art `einmaleins`): der siebte vollständig umgesetzte Knoten (Entscheidung 90).
//
// Vorgänger im Wald: Plus und Minus im Kopf S3 und Zahlen S3 (bis 100). Viele Arten bauen auf ihm auf, zuerst
// Geteilt und Rest, Gerade, ungerade, Teiler und Gleichungen mit Platzhaltern S3. Vier Stufen wie im Wald, alle in
// Klasse 2. Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen,
// einfachste, text und darstellung (siehe src/stationen.mjs).
//
// Die Rechenzeile ist immer a · b = ☐. Wie im Schulbuch ist a die Anzahl der Reihen und b, wie viele in jeder Reihe
// stehen: 3 · 4 heißt dreimal die 4, im Punktefeld 3 Reihen zu je 4 Punkten.
//
//   Stufe 1  Grundvorstellung   punktefeld  Punktefeld in der Frage, in Schritten zählen (4, 8, 12)
//                                plus        ohne Bild: Mal als Plus mit gleichen Zahlen (4 + 4 + 4)
//   Stufe 2  Kernaufgaben       kern        mal 1, 2, 5 und 10, die Kernzahl vorn (2 · 7, 5 · 7, 10 · 7)
//                                tausch      die Kernzahl hinten (7 · 5): tauschen, dann Kernaufgabe
//   Stufe 3  abgeleitete Reihen nachbar     mal 3, 6, 9: eine Reihe mehr oder weniger als mal 2, 5, 10 (6 · 7 = 5 · 7 + 7)
//                                zwei        mal 4, 7, 8: aus zwei Kernaufgaben (7 · 8 = 5 · 8 + 2 · 8, 8 · 7 = 10 · 7 − 2 · 7,
//                                            4 · 6 = 2 · 6 + 2 · 6)
//   Stufe 4  auswendig          mal         alle Reihen gemischt, beide Zahlen 3 bis 9
//                                quadrat     die Quadratzahlen 2 · 2 bis 10 · 10 (Bildungsplan Klasse 2)
//
// Hilfe 2 und die Lösung rechnen ab Stufe 3 über die Kernaufgaben wie Stufe 3, auch auf Stufe 4: Wer eine Aufgabe
// nicht auswendig weiß, leitet sie ab.

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const EINMALEINS = [
  { klasse: 2, varianten: ['punktefeld', 'plus'] },
  { klasse: 2, varianten: ['kern', 'tausch'] },
  { klasse: 2, varianten: ['nachbar', 'zwei'] },
  { klasse: 2, varianten: ['mal', 'quadrat'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const MAL = zeichen('mal'), GLEICH = zeichen('gleich'), FELD = { feld: 'zahl' };
const von = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const KERN = [1, 2, 5, 10], ABGELEITET = [3, 4, 6, 7, 8, 9];

// Die Paare [a, b] je Stufe und Variante, ohne das Beispiel. a ist die Anzahl der Reihen.
//   Stufe 1: 2 bis 5 Reihen zu 2 bis 9, das Ergebnis bis 45. Mal 1 und mal 10 zeigen hier nichts.
//   Stufe 2: kern mit der Kernzahl vorn und 2 bis 10 hinten, tausch mit 3, 4, 6 bis 9 vorn und 2, 5, 10 hinten.
//   Stufe 3: nachbar mal 3, 6, 9 und zwei mal 4, 7, 8, jeweils mit 3, 4, 6 bis 9. Mit 2, 5 oder 10 hinten wäre
//            es durch Tauschen eine Kernaufgabe.
//   Stufe 4: mal mit zwei verschiedenen Zahlen 3 bis 9, quadrat 2 · 2 bis 10 · 10.
export function paare(stufe, variante) {
  const p = [];
  const alle = (as, bs, wenn = () => true) => { for (const a of as) for (const b of bs) if (wenn(a, b)) p.push([a, b]); };
  if (variante === 'punktefeld' || variante === 'plus') alle(von(2, 5), von(2, 9));
  if (variante === 'kern') alle(KERN, von(2, 10));
  if (variante === 'tausch') alle(ABGELEITET, [2, 5, 10]);
  if (variante === 'nachbar') alle([3, 6, 9], ABGELEITET);
  if (variante === 'zwei') alle([4, 7, 8], ABGELEITET);
  if (variante === 'mal') alle(von(3, 9), von(3, 9), (a, b) => a !== b);
  if (variante === 'quadrat') alle(von(2, 10), von(2, 10), (a, b) => a === b);
  const b = BEISPIELE[stufe]?.[variante];
  return p.filter(([x, y]) => !(b && x === b[0] && y === b[1]));
}
const BEISPIELE = {
  1: { punktefeld: [2, 3], plus: [3, 2] },
  2: { kern: [2, 3], tausch: [3, 2] },
  3: { nachbar: [3, 3], zwei: [4, 3] },
  // Stufe 4 ist „auswendig“: Vormachen zeigt nichts Neues, darum kein Beispiel (Entscheidung 94).
};

// Wie man a · b aus den Kernaufgaben ableitet (Stufen 3 und 4). Liefert die Form des Rechenwegs und seine Zahlen.
//   2 · b  b + b                    5 · b  die Hälfte von 10 · b
//   3 · b  2 · b + b                6 · b  5 · b + b              9 · b  10 · b − b
//   4 · b  2 · b + 2 · b            7 · b  5 · b + 2 · b          8 · b  10 · b − 2 · b
//   1 · b und 10 · b sind selbst Kernaufgaben.
export function ableitung(a, b) {
  switch (a) {
    case 1: return { form: 'eins' };
    case 2: return { form: 'doppelt' };
    case 10: return { form: 'zehn' };
    case 5: return { form: 'fuenf', zehn: 10 * b };
    case 3: return { form: 'nachbar', k: 2, kb: 2 * b, plus: true };
    case 6: return { form: 'nachbar', k: 5, kb: 5 * b, plus: true };
    case 9: return { form: 'nachbar', k: 10, kb: 10 * b, plus: false };
    case 4: return { form: 'zwei', k: 2, kb: 2 * b, m: 2, mb: 2 * b, plus: true };
    case 7: return { form: 'zwei', k: 5, kb: 5 * b, m: 2, mb: 2 * b, plus: true };
    case 8: return { form: 'zwei', k: 10, kb: 10 * b, m: 2, mb: 2 * b, plus: false };
    default: throw new Error(`Keine Ableitung für ${a}`);
  }
}

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, vorrat) {
  const liste = z.mische([...new Set(vorrat)]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
  return [...liste, ...wiederholt].slice(0, n);
}

// ---------- Das Modul ----------
export const einmaleinsModul = {
  art: 'einmaleins', stufen: EINMALEINS,

  // Lösung zuerst: das Ergebnis der Malaufgabe.
  loesungen(z, stufe, variante, n) {
    return verschiedene(z, n, paare(stufe, variante).map(([a, b]) => a * b));
  },

  // Rückwärts aus der Lösung: eines der Paare, die sie ergeben (12 → 3 · 4 oder 4 · 3).
  aufgabe(z, l, stufe, variante) {
    const passend = paare(stufe, variante).filter(([a, b]) => a * b === l);
    if (!passend.length) return null;
    const [a, b] = z.wahl(passend);
    return { art: 'einmaleins', stufe, variante, a, b, loesung: l };
  },

  // Der Prüfer rechnet nach: b, a-mal zusammengezählt.
  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === Array.from({ length: x.a }, () => x.b).reduce((s, y) => s + y, 0);
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  rechenweg(x) {
    const { a, b, loesung: l, stufe, variante } = x;
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`einmaleins.weg.${form}.${i}`, { a, b, l, ...werte }));
    if (stufe === 1) {
      const schritte = Array.from({ length: a }, (_, i) => (i + 1) * b);
      return variante === 'punktefeld' ? weg('zaehlen', { schritte }) : weg('plus');
    }
    if (variante === 'tausch') {
      const k = ableitung(b, a);
      return weg('tausch', { kern: b, form: k.form, zehn: 10 * a });
    }
    const k = ableitung(a, b);
    if (k.form === 'eins') return weg('eins');
    return weg(k.form, k);
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  //   plus_statt_mal  3 · 4 → 7: plus gerechnet
  //   reihe_daneben   6 · 7 → 35 oder 49: eine Reihe zu wenig oder zu viel, der häufigste Fehler beim Ableiten
  //   um_eins         nur auf Stufe 1, wo das Kind Punkte zählt
  fehler(x) {
    const { a, b, loesung: l, stufe } = x, h = (id) => meldung(`einmaleins.fehler.${id}`);
    const f = (art, wert) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art) });
    const liste = [f('plus_statt_mal', a + b), f('reihe_daneben', l - b), f('reihe_daneben', l + b)];
    if (stufe === 1) liste.push(f('um_eins', l + 1), f('um_eins', l - 1));
    const gesehen = new Set([l]);
    return liste.filter((y) => y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  // Fallen (Entscheidungen 61 und 62): Ab Stufe 3 lockt jede Aufgabe in die Reihe daneben, weil der Weg über eine
  // Kernaufgabe genau eine Reihe dazunimmt oder wegnimmt.
  fallen(x) {
    return x.stufe >= 3 ? ['reihe_daneben'] : [];
  },

  // Fehler finden (Entscheidung 63): eine Reihe zu wenig.
  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    return p ? { art: 'einmaleins', stufe, variante, a: p[0], b: p[1], loesung: p[0] * p[1] } : null;
  },

  // Kennung der Frage, sprachneutral: die Malaufgabe. 3 · 4 und 4 · 3 sind verschiedene Fragen.
  text(x) {
    return `${x.a} * ${x.b}`;
  },

  // Darstellung hochkant: a · b = ☐. Stufe 1 punktefeld zeigt das Feld in der Frage (a Reihen zu b), sonst kommt es
  // als Hilfebild mit Hilfe 2. Bei 6 · 7 trennt die Lücke nach 5 Reihen die Kernaufgabe 5 · 7 von der Reihe dazu.
  darstellung(x) {
    const { a, b, stufe, variante } = x, feld = { typ: 'punktefeld', reihen: a, spalten: b };
    const anweisung = stufe === 1 ? `rechne_${variante}` : variante === 'tausch' ? 'tausch' : 'rechne';
    return {
      anweisung: meldung(`einmaleins.anweisung.${anweisung}`),
      zeile: [{ zahl: a }, MAL, { zahl: b }, GLEICH, FELD],
      bild: stufe === 1 && variante === 'punktefeld' ? feld : null,
      bildAlsHilfe: stufe === 1 && variante === 'punktefeld' ? null : feld,
      eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
