// Knoten „Zahlenmauern“ (Art `mauern`): der neunzehnte vollständig umgesetzte Knoten (Entscheidung 101).
//
// Vorgänger im Wald: Plus und Minus S2 für S1 (Entscheidung 89), weiter je Stufe der passende Zahlenraum.
// Jeder Stein ist so viel wie die zwei Steine darunter zusammen. Das Bild `mauer` zeigt die Mauer, ein Stein trägt
// ein Fragezeichen, versteckte Steine sind leer. Gefragt ist die Zahl im Fragezeichen-Stein.
// „Drei Steine“ heißt drei Steine in der unteren Reihe (sechs in der Mauer), „vier Steine“ vier (zehn in der Mauer).
//   S1 (K1)  oben, unten   drei Steine, bis 20     oben: 7 + 5; unten: ein Stein der unteren Reihe, 12 − 7
//   S2 (K2)  oben, unten   drei Steine, bis 100
//   S3 (K2)  unten, mitte  drei Steine, bis 100    mitte: die untere Reihe ist versteckt, also oben minus Nachbar
//   S4 (K3)  oben, unten   vier Steine, bis 1000   oben: nur die untere Reihe ist zu sehen, Reihe für Reihe rechnen

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const MAUERN = [
  { klasse: 1, max: 20, varianten: ['oben', 'unten'] },
  { klasse: 2, max: 100, varianten: ['oben', 'unten'] },
  { klasse: 2, max: 100, varianten: ['unten', 'mitte'] },
  { klasse: 3, max: 1000, varianten: ['oben', 'unten'] },
];
const BREITE = [3, 3, 3, 4];   // Steine in der unteren Reihe je Stufe: „drei Steine“, „vier Steine“ im Wald
const PFEIL = { zeichen: meldung('zeichen.pfeil') };

// Die ganze Mauer aus der unteren Reihe: reihen[0] unten, reihen.at(-1) der Stein oben
export const mauer = (unten) => { const r = [unten]; while (r.at(-1).length > 1) r.push(r.at(-1).slice(1).map((x, k) => r.at(-1)[k] + x)); return r; };

// Wo die Lücke sitzt und welche Steine zu sehen sind
function aufbau(x) {
  const r = mauer(x.unten), h = r.length - 1, sichtbar = r.map((reihe) => reihe.map(() => true));
  let luecke;
  if (x.variante === 'oben') {
    luecke = [h, 0];
    if (x.stufe === 4) for (let i = 1; i < h; i++) sichtbar[i] = sichtbar[i].map(() => false);
  } else if (x.variante === 'unten') luecke = [0, x.k];
  else { luecke = [1, x.k]; sichtbar[0] = sichtbar[0].map(() => false); }   // mitte: die untere Reihe ist versteckt
  const [ri, ki] = luecke;
  // Rechnen über den Stein darüber und den Nachbarn darunter (unten, mitte) oder die zwei darunter (oben)
  let ueber = null, nachbar = null;
  if (x.variante !== 'oben') {
    const kOben = ki > 0 ? ki - 1 : ki, kNachbar = ki > 0 ? ki - 1 : ki + 1;
    ueber = r[ri + 1][kOben]; nachbar = r[ri][kNachbar];
  }
  return { r, h, sichtbar, luecke, ueber, nachbar, l: r[ri][ki] };
}

function gut(x) {
  const max = MAUERN[x.stufe - 1].max, { r, l, ueber, nachbar } = aufbau(x);
  if (!x.unten.every((z) => Number.isInteger(z) && z >= 1) || r.at(-1)[0] > max) return false;
  if (x.stufe >= 2 && x.unten.some((z) => z < (x.stufe === 4 ? 20 : 5))) return false;
  if (x.variante !== 'oben' && (ueber === null || l === nachbar)) return false;
  return true;
}

function ziehe(z, stufe, variante) {
  const max = MAUERN[stufe - 1].max, n = BREITE[stufe - 1], teile = n === 2 ? 2 : n === 3 ? 4 : 8;
  const unten = Array.from({ length: n }, () => z.zahl(1, Math.max(1, Math.floor(max / teile))));
  const x = { stufe, variante, unten, k: variante === 'oben' ? 0 : z.zahl(0, variante === 'mitte' ? n - 2 : n - 1) };
  return gut(x) ? { ...x, loesung: aufbau(x).l } : null;
}

const BEISPIELE = {
  1: { oben: { unten: [2, 3, 1], k: 0 }, unten: { unten: [2, 3, 1], k: 1 } },
  2: { oben: { unten: [20, 15, 10], k: 0 }, unten: { unten: [20, 15, 10], k: 1 } },
  3: { unten: { unten: [5, 10, 6], k: 2 }, mitte: { unten: [5, 10, 6], k: 1 } },
  4: { oben: { unten: [20, 30, 25, 40], k: 0 }, unten: { unten: [20, 30, 25, 40], k: 3 } },
};
const kennung = (x) => `mauer ${x.variante} ${x.unten.join(' ')} ${x.k}`;

export const mauernModul = {
  art: 'mauern', stufen: MAUERN,

  loesungen(z, stufe, variante, n) {
    const raus = new Set();
    for (let i = 0; raus.size < n && i < n * 60; i++) { const x = ziehe(z, stufe, variante); if (x) raus.add(x.loesung); }
    const liste = [...raus], wiederholt = [];
    while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt];
  },

  aufgabe(z, l, stufe, variante) {
    const b = BEISPIELE[stufe]?.[variante];
    for (let i = 0; i < 3000; i++) {
      const x = ziehe(z, stufe, variante);
      if (x && x.loesung === l && !(b && kennung(x) === kennung({ variante, ...b }))) return { art: 'mauern', ...x };
    }
    return null;
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === aufbau(x).l;
  },

  rechenweg(x) {
    const a = aufbau(x), [ri, ki] = a.luecke;
    if (x.variante === 'oben' && x.stufe === 4)
      return [1, 2, 3].map((i) => meldung(`mauern.weg.reihen.${i}`, { r: a.r, l: a.l }));
    if (x.variante === 'oben') { const [p, q] = a.r[ri - 1]; return [1, 2, 3].map((i) => meldung(`mauern.weg.oben.${i}`, { p, q, l: a.l })); }
    return [1, 2, 3].map((i) => meldung(`mauern.weg.unten.${i}`, { ueber: a.ueber, nachbar: a.nachbar, l: a.l, ki }));
  },

  // Denkfehler: oben minus statt plus gerechnet, unten plus statt minus (der Stein darüber und der Nachbar addiert).
  fehler(x) {
    const a = aufbau(x), h = (id) => meldung(`mauern.fehler.${id}`), l = a.l;
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (x.variante === 'oben' && x.stufe < 4) { const [p, q] = a.r[a.h - 1]; liste.push(f('minus_statt_plus', Math.abs(p - q))); }
    if (x.variante !== 'oben') liste.push(f('plus_statt_minus', a.ueber + a.nachbar));
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && y.wert !== l);
  },

  fallen(x) { return this.fehler(x).map((y) => y.art); },
  vormachen(x, fehler) { return this.fehler(x).find((y) => y.art === fehler)?.wert; },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    if (!p) return null;
    const x = { stufe, variante, ...p };
    return { art: 'mauern', ...x, loesung: aufbau(x).l };
  },

  text(x) { return kennung(x); },

  darstellung(x) {
    const a = aufbau(x), [ri, ki] = a.luecke;
    const reihen = a.r.map((reihe, i) => reihe.map((w, k) => (i === ri && k === ki ? '?' : a.sichtbar[i][k] ? w : null)));
    return {
      anweisung: meldung('mauern.anweisung'),
      zeile: [PFEIL, { feld: 'zahl' }],
      bild: { typ: 'mauer', reihen }, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
