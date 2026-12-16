// Knoten „Verdoppeln und Halbieren“ (Art `verdoppeln`): der sechste vollständig umgesetzte Knoten (Entscheidung 77).
//
// Hauptvorgänger ist „Zahlen darstellen und ordnen“: Stufe 1 braucht dessen Stufe 2 (bis 20), Stufe 2 dessen Stufe 3
// (bis 100), Stufe 3 dessen Stufe 4 (bis 1000). Nachfolger ist „Gerade, ungerade, Teiler“. Drei Stufen wie im Wald.
// Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text
// und darstellung (siehe src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// Zwei Varianten, je mit eigenem Rechenweg. Die Rechenzeile ist die Pfeilschreibweise des Schulbuchs: 7 → ☐,
// die Anweisung sagt, was der Pfeil tut.
//   verdoppeln   bis 20 mit der Kraft der Fünf (7 + 7: 5 + 5 und 2 + 2), ab 100 Stelle für Stelle (36: 60 + 12)
//   halbieren    bis 20 über die 10 (14 = 10 + 4: 5 + 2), ab 100 in gerade Zehner oder Hunderter und den Rest
//                zerlegt (74 = 60 + 14: 30 + 7, 540 = 400 + 140: 200 + 70)
//
// Nur Aufgaben, die den Kniff zeigen: Ab Stufe 2 gibt jede Verdopplung einen Übertrag (36, nicht 23) und jede
// Halbierung hat ungerade Zehner oder Hunderter (74, 700, nicht 48). Genau dort liegen die typischen Fehler:
// Stellen einzeln verdoppelt ohne Übertrag (36 → 62), nur eine Stelle verdoppelt (36 → 66), die Teile
// nebeneinander geschrieben (36 → 612) und Stellen einzeln halbiert (70 → 30 oder 40).

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const VERDOPPELN = [
  { klasse: 1, max: 20, varianten: ['verdoppeln', 'halbieren'] },
  { klasse: 2, max: 100, varianten: ['verdoppeln', 'halbieren'] },
  { klasse: 3, max: 1000, varianten: ['verdoppeln', 'halbieren'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const PFEIL = zeichen('pfeil'), FELD = { feld: 'zahl' };
const ganz = (n) => Number.isInteger(n);

// Die Stellen einer Zahl von links, ohne leere: 236 → [{ k: 'H', p: 100, d: 2 }, { k: 'Z', p: 10, d: 3 }, { k: 'E', p: 1, d: 6 }]
const STELLEN = [['H', 100], ['Z', 10], ['E', 1]];
export const stellen = (n) => STELLEN.map(([k, p]) => ({ k, p, d: Math.floor(n / p) % 10 })).filter((s) => s.d > 0);

// Halbieren: zerlegt in gerade Zehner (Stufe 2) oder gerade Hunderter (Stufe 3) und den Rest, bis 20 in 10 und den
// Rest. 74 → { gerade: 60, rest: 14 }, 700 → { gerade: 600, rest: 100 }, 14 → { gerade: 10, rest: 4 }.
// Bis 10 gibt es nichts zu zerlegen: null.
export function zerlegung(x) {
  const n = x.zahl;
  if (x.stufe === 1) return n > 10 ? { gerade: 10, rest: n - 10 } : null;
  const p = x.stufe === 2 ? 10 : 100, t = Math.floor(n / p), gerade = (t - (t % 2)) * p;
  return { gerade, rest: n - gerade };
}

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, vorrat) {
  const liste = z.mische([...new Set(vorrat)]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
  return [...liste, ...wiederholt].slice(0, n);
}

// Die Zahlen, die verdoppelt werden, je Stufe. Ohne die Zahl aus dem Beispiel (6, 15, 150).
//   Stufe 1: 2 bis 9, das Doppelte bis 18. 1 + 1 und 10 + 10 zeigen nichts.
//   Stufe 2: 16 bis 49 mit 5 bis 9 Einern: Das Doppelte der Einer gibt immer einen Übertrag.
//   Stufe 3: 101 bis 499 mit einem Übertrag bei den Zehnern oder Einern (270, 236, 405).
const zuVerdoppeln = (stufe) => {
  const raus = [];
  if (stufe === 1) for (let n = 2; n <= 9; n++) raus.push(n);
  if (stufe === 2) for (let n = 16; n <= 49; n++) if (n % 10 >= 5) raus.push(n);
  if (stufe === 3) for (let n = 101; n <= 499; n++) if (Math.floor(n / 10) % 10 >= 5 || n % 10 >= 5) raus.push(n);
  const beispiel = { 1: 6, 2: 15, 3: 150 }[stufe];
  return raus.filter((n) => n !== beispiel);
};
// Die Zahlen, die halbiert werden. Ohne die Zahl aus dem Beispiel (12, 30, 300).
//   Stufe 1: gerade Zahlen 4 bis 18. 2 und 20 zeigen nichts.
//   Stufe 2: ungerade Zehner, gerade Einer, 32 bis 98 (74, 70): Stelle für Stelle halbieren geht schief.
//   Stufe 3: ungerade Hunderter, gerade Zehner, keine Einer, 300 bis 980 (540, 700).
const zuHalbieren = (stufe) => {
  const raus = [];
  if (stufe === 1) for (let n = 4; n <= 18; n += 2) raus.push(n);
  if (stufe === 2) for (let n = 30; n <= 98; n += 2) if (Math.floor(n / 10) % 2 === 1) raus.push(n);
  if (stufe === 3) for (let n = 300; n <= 980; n += 20) if (Math.floor(n / 100) % 2 === 1) raus.push(n);
  const beispiel = { 1: 12, 2: 30, 3: 300 }[stufe];
  return raus.filter((n) => n !== beispiel);
};

// Wie die Fehler rechnen. Ziffern einzeln verdoppeln ohne Übertrag (36 → 6 und 2: 62), nur eine Stelle
// verdoppeln (36 → 66 oder 42), die verdoppelten Stellen nebeneinander schreiben (36 → 612), Ziffern einzeln
// halbieren, abgerundet oder aufgerundet (74 → 32 oder 42, 70 → 30 oder 40).
export const ohneUebertrag = (n) => stellen(n).reduce((s, x) => s + ((2 * x.d) % 10) * x.p, 0);
export const nebeneinander = (n) => Number([...String(n)].map((d) => 2 * d).join(''));
const nurEineStelle = (n) => stellen(n).map((x) => n + x.d * x.p);
const halbEinzeln = (n, runde) => stellen(n).reduce((s, x) => s + runde(x.d / 2) * x.p, 0);

// ---------- Das Modul ----------
export const verdoppelnModul = {
  art: 'verdoppeln', stufen: VERDOPPELN,

  // Lösung zuerst: beim Verdoppeln das Doppelte, beim Halbieren die Hälfte.
  loesungen(z, stufe, variante, n) {
    if (variante === 'verdoppeln') return verschiedene(z, n, zuVerdoppeln(stufe).map((x) => 2 * x));
    if (variante === 'halbieren') return verschiedene(z, n, zuHalbieren(stufe).map((x) => x / 2));
    throw new Error(`Unbekannte Variante ${variante}`);
  },

  // Rückwärts aus der Lösung: die Zahl, die verdoppelt oder halbiert wird.
  aufgabe(z, l, stufe, variante) {
    const basis = { art: 'verdoppeln', stufe, variante, loesung: l };
    if (variante === 'verdoppeln') return ganz(l / 2) && zuVerdoppeln(stufe).includes(l / 2) ? { ...basis, zahl: l / 2 } : null;
    if (variante === 'halbieren') return zuHalbieren(stufe).includes(2 * l) ? { ...basis, zahl: 2 * l } : null;
    return null;
  },

  // Der Prüfer rechnet nach: Das Doppelte ist die Zahl zweimal, die Hälfte zweimal ist die Zahl.
  istRichtig(x, antwort) {
    const n = zahl(antwort);
    if (!Number.isFinite(n)) return false;
    return x.variante === 'verdoppeln' ? n === x.zahl + x.zahl : n + n === x.zahl;
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6). Hilfe 2 bleibt beim Weg aus Hilfe 1.
  rechenweg(x) {
    const { zahl: n, loesung: l, stufe, variante } = x;
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`verdoppeln.weg.${form}.${i}`, { n, l, ...werte }));
    if (variante === 'verdoppeln') {
      if (stufe === 1) return n <= 5 ? weg('doppelt') : weg('fuenf', { rest: n - 5 });
      const teile = stellen(n).map((s) => s.d * s.p);
      return weg('stellen', { teile, doppelt: teile.map((t) => 2 * t), namen: stellen(n).map((s) => s.k) });
    }
    const zl = zerlegung(x);
    if (!zl) return weg('haelfte');
    return weg('zerlegen', { ...zl, halb: zl.gerade / 2, halbRest: zl.rest / 2, stelle: { 1: 'zehn', 2: 'Z', 3: 'H' }[stufe] });
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  fehler(x) {
    const { zahl: n, loesung: l, stufe, variante } = x, h = (id, werte) => meldung(`verdoppeln.fehler.${id}`, werte);
    const f = (art, wert, werte) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art, werte) });
    const liste = [];
    if (variante === 'verdoppeln') {
      if (stufe >= 2) {
        // An welcher Stelle der Übertrag entsteht: bei den Einern (36) oder bei den Zehnern (270)
        const ueber = stellen(n).filter((s) => 2 * s.d >= 10).at(-1);
        liste.push(f('ohne_uebertrag', ohneUebertrag(n), { stelle: ueber?.k ?? 'E' }));
        for (const w of nurEineStelle(n)) liste.push(f('eine_stelle', w));
        liste.push(f('nebeneinander', nebeneinander(n)));
      }
      liste.push(f('verwechselt', n / 2, { verdoppeln: true }));
    } else {
      if (stufe >= 2) {
        const stelle = stufe === 2 ? 'Z' : 'H';
        liste.push(f('ziffern_einzeln', halbEinzeln(n, Math.floor), { stelle }), f('ziffern_einzeln', halbEinzeln(n, Math.ceil), { stelle }));
      }
      liste.push(f('verwechselt', 2 * n, { verdoppeln: false }));
    }
    // Eins daneben nur bis 20, wo das Kind Punkte zählt (Entscheidung 70)
    if (stufe === 1) liste.push(f('um_eins', l + 1, { verdoppeln: variante === 'verdoppeln' }), f('um_eins', l - 1, { verdoppeln: variante === 'verdoppeln' }));
    const gesehen = new Set([l]);
    return liste.filter((y) => ganz(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  // Fallen (Entscheidungen 61 und 62), nur wo die falsche Antwort im Zahlenraum der Stufe liegt: Ab Stufe 2 lockt
  // jede Verdopplung in den vergessenen Übertrag und in die eine Stelle, jede Halbierung in die einzeln halbierten
  // Ziffern. Nebeneinander geschrieben (612) liegt immer über dem Zahlenraum, es wird nur erkannt.
  fallen(x) {
    const max = VERDOPPELN[x.stufe - 1].max, FALLEN = ['ohne_uebertrag', 'eine_stelle', 'ziffern_einzeln'];
    return [...new Set(this.fehler(x).filter((f) => FALLEN.includes(f.art) && f.wert <= max).map((f) => f.art))];
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt. Bis 20 die erste Verdopplung über die 10
  // (6 + 6 mit der Kraft der Fünf), ab 100 die kleinste mit Übertrag (15, 150) und ihre Umkehrung.
  einfachste(stufe, variante) {
    const b = (zahl, loesung) => ({ art: 'verdoppeln', stufe, variante, zahl, loesung });
    const tabelle = {
      1: { verdoppeln: b(6, 12), halbieren: b(12, 6) },
      2: { verdoppeln: b(15, 30), halbieren: b(30, 15) },
      3: { verdoppeln: b(150, 300), halbieren: b(300, 150) },
    };
    return tabelle[stufe]?.[variante] ?? null;
  },

  // Kennung der Frage, sprachneutral. Ab Stufe 2 die Zahlenfamilie: 36 verdoppeln und 72 halbieren sind dieselbe
  // Frage und kommen nicht in denselben Stapel, sonst stünde die Antwort schon da. Bis 20 gibt es nur acht
  // Verdopplungen; dort gehören Verdoppeln und Halbieren wie im Schulbuch zusammen (7 + 7 = 14, die Hälfte von 14).
  text(x) {
    const [klein, gross] = x.variante === 'verdoppeln' ? [x.zahl, x.loesung] : [x.loesung, x.zahl];
    return x.stufe === 1 ? `${x.variante} ${x.zahl}` : `${klein} * 2 = ${gross}`;
  },

  // Darstellung hochkant: 7 → ☐, ohne Bild in der Frage. Hilfebilder (mit Hilfe 2):
  //   bis 20   das Punktefeld als Doppelreihe: 2 Reihen zu je 7, mit der Lücke nach 5 (5 + 5 und 2 + 2). Beim
  //            Halbieren dieselbe Doppelreihe: 14 in zwei gleich langen Reihen.
  //   ab 100   Stellenmaterial. Verdoppeln: die Zahl in Blau und noch einmal in Rot (36: 3 Stangen 6 Punkte, dazu
  //            3 Stangen 6 Punkte). Halbieren: die Zahl entbündelt in gerade Zehner und den Rest (74: 6 Stangen und
  //            14 Punkte, 540: 4 Platten und 14 Stangen). Das Bild zeigt den Weg, rechnet aber nichts aus.
  darstellung(x) {
    const { zahl: n, stufe, variante } = x;
    let bildAlsHilfe;
    if (stufe === 1) {
      const reihe = variante === 'verdoppeln' ? n : x.loesung;
      bildAlsHilfe = { typ: 'punktefeld', reihen: 2, spalten: reihe };
    } else if (variante === 'verdoppeln') {
      // Stelle für Stelle nebeneinander, wie Hilfe 2 rechnet: 3 Stangen und noch 3 rote, dann 6 Punkte und noch 6
      bildAlsHilfe = { typ: 'stellenmaterial', da: n, dazu: n, stellen: stellen(n).flatMap(({ k, d }) => [{ k, z: d }, { k, z: d, teil: 'dazu' }]) };
    } else {
      const { gerade, rest } = zerlegung(x), p = stufe === 2 ? 10 : 100;
      bildAlsHilfe = { typ: 'stellenmaterial', da: n, stellen: [{ k: stufe === 2 ? 'Z' : 'H', z: gerade / p }, { k: stufe === 2 ? 'E' : 'Z', z: rest / (p / 10) }] };
    }
    return { anweisung: meldung(`verdoppeln.anweisung.${variante}`), zeile: [{ zahl: n }, PFEIL, FELD], bild: null, bildAlsHilfe, eingabe: { art: 'ziffern', felder: ['zahl'] } };
  },
};
