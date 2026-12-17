// Knoten „Geteilt und Rest“ (Art `teilen`): der achte vollständig umgesetzte Knoten (Entscheidung 90).
//
// Vorgänger im Wald: Kleines Einmaleins (S2 für S1, S4 für S2) und für S4 Zehner- und großes Einmaleins S3. Vier
// Stufen wie im Wald. Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen,
// vormachen, einfachste, text und darstellung (siehe src/stationen.mjs).
//
// Geteilt wird immer über die Umkehraufgabe mit Mal gerechnet: 20 : 5 = ☐ heißt „Welche Zahl mal 5 ergibt 20?“.
//
//   Stufe 1 (K2)  Aufteilen, Umkehraufgabe   aufteilen   Punktefeld in der Frage: Wie viele Reihen zu 5?
//                                            umkehr      ohne Bild, über die Malaufgabe
//                 nur mit den Kernzahlen 2, 5 und 10, wie die Kernaufgaben im Einmaleins S2
//   Stufe 2 (K3)  Umkehraufgaben auswendig   kern        durch 2, 5, 10
//                                            abgeleitet  durch 3, 4, 6 bis 9
//   Stufe 3 (K3)  Division mit Rest          rest        45 : 7 = ☐ R ☐, zwei Felder
//   Stufe 4 (K4)  große Zahlen im Kopf       nullen      3500 : 7: erst ohne Nullen (35 : 7), dann anhängen
//                                            zerlegen    4800 : 4: in Tausender und Hunderter zerlegt (4000 : 4 + 800 : 4)

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const TEILEN = [
  { klasse: 2, varianten: ['aufteilen', 'umkehr'] },
  { klasse: 3, varianten: ['kern', 'abgeleitet'] },
  { klasse: 3, varianten: ['rest'] },
  { klasse: 4, varianten: ['nullen', 'zerlegen'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GETEILT = zeichen('geteilt'), GLEICH = zeichen('gleich'), REST = zeichen('rest');
const von = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Die Aufgaben je Stufe und Variante als { n, d, q, r }: n : d = q Rest r. Ohne das Beispiel.
//   Stufe 1: d 2, 5, 10, q 2 bis 10, nicht q = d (sonst nennt Hilfe 1 schon die Lösung).
//   Stufe 2: kern wie Stufe 1, abgeleitet d 3, 4, 6 bis 9 und q 2 bis 9, nicht q = d.
//   Stufe 3: d 3 bis 9, q 2 bis 9, Rest 1 bis d − 1, nicht q = d.
//   Stufe 4: nullen q = 2 bis 9 Hunderter oder Tausender, d 3 bis 9, ab 1000, ohne Null im Teil ohne Nullen (nicht 4000 : 5,
//            da wäre es 40 : 5); zerlegen q = T und H (1200), d 2 bis 4,
//            so dass jeder Teil von n für sich aufgeht (4800 = 4000 + 800).
export function aufgaben(stufe, variante) {
  const liste = [];
  const geteilt = (ds, qs) => { for (const d of ds) for (const q of qs) if (q !== d) liste.push({ n: q * d, d, q, r: 0 }); };
  if (variante === 'aufteilen' || variante === 'umkehr' || variante === 'kern') geteilt([2, 5, 10], von(2, 10));
  if (variante === 'abgeleitet') geteilt([3, 4, 6, 7, 8, 9], von(2, 9));
  if (variante === 'rest') for (const d of von(3, 9)) for (const q of von(2, 9)) for (const r of von(1, d - 1)) if (q !== d) liste.push({ n: q * d + r, d, q, r });
  if (variante === 'nullen') for (const d of von(3, 9)) for (const k of von(2, 9)) for (const p of [100, 1000]) if ((k * d) % 10 && k * p * d >= 1000) liste.push({ n: k * p * d, d, q: k * p, r: 0 });
  if (variante === 'zerlegen') for (const d of [2, 3, 4]) for (const t of von(1, 9)) for (const h of von(1, 9)) if (h * d < 10 && t * d < 10) liste.push({ n: (t * 1000 + h * 100) * d, d, q: t * 1000 + h * 100, r: 0 });
  const b = einfachsteWerte(stufe, variante);
  return liste.filter((x) => !(b && x.n === b.n && x.d === b.d));
}
const BEISPIELE = {
  1: { aufteilen: [10, 5], umkehr: [6, 2] },
  // Stufe 2 ist „auswendig“: kein Beispiel (Entscheidung 94).
  3: { rest: [7, 3] },
  4: { nullen: [1200, 3], zerlegen: [2400, 2] },
};
function einfachsteWerte(stufe, variante) {
  const p = BEISPIELE[stufe]?.[variante];
  if (!p) return null;
  const [n, d] = p;
  return { n, d, q: Math.floor(n / d), r: n % d };
}

// Die Lösung als Wert, wie das Kind sie eintippt: eine Zahl, mit Rest zwei Zahlen.
const loesungVon = (stufe, x) => (stufe === 3 ? [x.q, x.r] : x.q);
const schluessel = (l) => [l].flat().join(',');

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, vorrat) {
  const nach = new Map(vorrat.map((l) => [schluessel(l), l])), liste = z.mische([...nach.values()]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
  return [...liste, ...wiederholt].slice(0, n);
}

// Die Zerlegung bei Stufe 4 zerlegen: n = n1 + n2 mit Tausendern und Hundertern (4800 = 4000 + 800).
export const teileVon = (x) => ({ n1: Math.floor(x.q / 1000) * 1000 * x.d, n2: (x.q % 1000) * x.d, q1: Math.floor(x.q / 1000) * 1000, q2: x.q % 1000 });
// Ohne Nullen (Stufe 4 nullen): 3500 : 7 → 35 : 7 = 5, p = 100.
export const ohneNullen = (x) => { const p = x.q % 1000 === 0 ? 1000 : 100; return { p, kn: x.n / p, kq: x.q / p }; };

// ---------- Das Modul ----------
export const teilenModul = {
  art: 'teilen', stufen: TEILEN,

  loesungen(z, stufe, variante, n) {
    return verschiedene(z, n, aufgaben(stufe, variante).map((x) => loesungVon(stufe, x)));
  },

  // Rückwärts aus der Lösung: eine passende Aufgabe (bei 4 eine mit durch 2, 5 oder 10 …).
  aufgabe(z, l, stufe, variante) {
    const passend = aufgaben(stufe, variante).filter((x) => schluessel(loesungVon(stufe, x)) === schluessel(l));
    if (!passend.length) return null;
    const x = z.wahl(passend);
    return { art: 'teilen', stufe, variante, n: x.n, d: x.d, loesung: l };
  },

  // Der Prüfer rechnet nach: Ergebnis mal Teiler (und der Rest dazu) gibt die Zahl, der Rest ist kleiner als der Teiler.
  istRichtig(x, antwort) {
    if (x.stufe === 3) {
      if (!Array.isArray(antwort) || antwort.length !== 2) return false;
      const [q, r] = antwort.map(zahl);
      return Number.isFinite(q) && Number.isFinite(r) && r < x.d && q * x.d + r === x.n;
    }
    const q = zahl(antwort);
    return Number.isFinite(q) && q * x.d === x.n;
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  rechenweg(x) {
    const { n, d, stufe, variante } = x, l = [x.loesung].flat();
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`teilen.weg.${form}.${i}`, { n, d, q: l[0], ...werte }));
    if (variante === 'aufteilen') return weg('aufteilen');
    // Auswendig (Stufe 2): Hilfe 1 sagte nur mit anderen Worten, was Hilfe 2 fragt. Sie bleibt leer (Entscheidung 94).
    if (stufe === 2) return [null, ...weg('umkehr').slice(1)];
    if (stufe === 1) return weg('umkehr');
    if (stufe === 3) return weg('rest', { r: l[1], qd: l[0] * d, naechste: (l[0] + 1) * d });
    if (variante === 'nullen') return weg('nullen', ohneNullen({ n, d, q: l[0] }));
    return weg('zerlegen', teileVon({ n, d, q: l[0] }));
  },

  // Typische Denkfehler. `wert` ist die falsche Antwort, die der Fehler ergibt.
  //   mal_gerechnet   20 : 5 → 100: mal statt geteilt
  //   minus_gerechnet 20 : 5 → 15
  //   rest_zu_gross   45 : 7 → 5 R 10: der Rest ist größer als der Teiler, es passt noch einmal
  //   nullen          3500 : 7 → 50 oder 5000: eine Null vergessen oder zu viel (Ursache null_platzhalter)
  fehler(x) {
    const { n, d, stufe } = x, l = [x.loesung].flat(), h = (id) => meldung(`teilen.fehler.${id}`);
    const f = (art, wert) => ({ art, wert, trifft: (y) => schluessel([y].flat().map(zahl)) === schluessel(wert), hinweis: h(art) });
    const liste = [];
    if (stufe === 3) {
      if (l[0] > 1) liste.push(f('rest_zu_gross', [l[0] - 1, l[1] + d]));
      return liste;
    }
    if (stufe <= 2) liste.push(f('mal_gerechnet', n * d), f('minus_gerechnet', n - d));
    if (stufe === 4) liste.push(f('nullen', l[0] / 10), f('nullen', l[0] * 10));
    const gesehen = new Set([schluessel(l)]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && !gesehen.has(schluessel(y.wert)) && gesehen.add(schluessel(y.wert)));
  },

  // Fallen: Auf Stufe 3 lockt jede Aufgabe, deren Ergebnis über 2 liegt, in den zu großen Rest; auf Stufe 4 jede
  // Aufgabe in die vergessene Null.
  fallen(x) {
    if (x.stufe === 3) return [x.loesung[0] > 2 ? 'rest_zu_gross' : null].filter(Boolean);
    return x.stufe === 4 ? ['nullen'] : [];
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const w = einfachsteWerte(stufe, variante);
    return w ? { art: 'teilen', stufe, variante, n: w.n, d: w.d, loesung: loesungVon(stufe, w) } : null;
  },

  // Kennung der Frage: die Geteilt-Aufgabe.
  text(x) {
    return `${x.n} : ${x.d}`;
  },

  // Darstellung hochkant: n : d = ☐, mit Rest n : d = ☐ R ☐. Stufe 1 aufteilen zeigt das Punktefeld in der Frage
  // (Reihen zu je d Punkten, gezählt werden die Reihen). Stufen 1 und 2 haben es sonst als Hilfebild, ab Stufe 3
  // gibt es kein Bild: Die Hilfen rechnen mit dem Einmaleins.
  darstellung(x) {
    const { n, d, stufe, variante } = x, q = [x.loesung].flat()[0];
    const feld = stufe <= 2 ? { typ: 'punktefeld', reihen: q, spalten: d } : null;
    const zeile = stufe === 3
      ? [{ zahl: n }, GETEILT, { zahl: d }, GLEICH, { feld: 'zahl' }, REST, { feld: 'rest' }]
      : [{ zahl: n }, GETEILT, { zahl: d }, GLEICH, { feld: 'zahl' }];
    return {
      anweisung: meldung(`teilen.anweisung.${variante === 'aufteilen' ? 'aufteilen' : stufe === 3 ? 'rest' : 'rechne'}`),
      zeile,
      bild: variante === 'aufteilen' ? feld : null,
      bildAlsHilfe: variante === 'aufteilen' ? null : feld,
      eingabe: { art: 'ziffern', felder: stufe === 3 ? ['zahl', 'rest'] : ['zahl'] },
    };
  },
};
