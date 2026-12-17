// Knoten „Schriftlich multiplizieren“ (Art `schriftlichMal`) und „Schriftlich dividieren“ (Art `schriftlichGeteilt`):
// der sechzehnte und siebzehnte vollständig umgesetzte Knoten (Entscheidung 99).
//
// Die Aufgabe steht in einer Zeile wie im Heft (347 · 6 = ☐, 852 : 4 = ☐), ohne Bild. Die Hilfen gehen das Verfahren
// Schritt für Schritt durch:
//   Mal      S1 (K4)  mal einstellig     347 · 6     von rechts: 6 · 7 = 42, schreibe 2, merke 4 …
//            S2 (K4)  mal zweistellig    347 · 26    347 · 20 = 6940, 347 · 6 = 2082, zusammen
//   Geteilt  S1 (K4)  ohne Rest          852 : 4     von links: 8 : 4 = 2, 5 : 4 = 1 Rest 1, 12 : 4 = 3
//            S2 (K4)  mit Rest           853 : 4     ebenso, am Ende bleibt ein Rest: 213 R 1

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const SCHRIFTLICH_MAL = [
  { klasse: 4, max: 99999, varianten: ['einstellig'] },
  { klasse: 4, max: 99999, varianten: ['zweistellig'] },
];
export const SCHRIFTLICH_GETEILT = [
  { klasse: 4, max: 9999, varianten: ['ohne_rest'] },
  { klasse: 4, max: 9999, varianten: ['mit_rest'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const MAL = zeichen('mal'), GETEILT = zeichen('geteilt'), GLEICH = zeichen('gleich'), REST = zeichen('rest');
const ziffer = (n, i) => Math.floor(n / 10 ** i) % 10;
const stellen = (n) => String(n).length;
const schluessel = (l) => [l].flat().join(',');

// Mal mit einer Ziffer von rechts: je Stelle Produkt, Übertrag dazu, schreiben, merken
export function malSchritte(a, b) {
  const raus = [];
  let merke = 0;
  for (let i = 0; i < stellen(a); i++) {
    const p = ziffer(a, i) * b + merke;
    raus.push({ ziffer: ziffer(a, i), merke, p, schreibe: p % 10, neu: Math.floor(p / 10) });
    merke = Math.floor(p / 10);
  }
  return raus;
}

// Geteilt von links: der erste Teil, der groß genug ist, dann Stelle für Stelle
export function teilSchritte(n, d) {
  const ziffern = [...String(n)].map(Number), raus = [];
  let teil = 0, k = 0;
  while (k < ziffern.length && teil * 10 + ziffern[k] < d && k < ziffern.length - 1) teil = teil * 10 + ziffern[k++];
  for (; k < ziffern.length; k++) {
    teil = teil * 10 + ziffern[k];
    const q = Math.floor(teil / d), rest = teil - q * d;
    raus.push({ teil, q, rest });
    teil = rest;
  }
  return raus;
}

function gutMal(x) {
  const { a, b, variante: v } = x, l = a * b;
  if (!Number.isInteger(a) || !Number.isInteger(b) || l > SCHRIFTLICH_MAL[x.stufe - 1].max) return false;
  if (v === 'einstellig') return b >= 3 && b <= 9 && a >= 123 && a <= 9999 && a % 10 !== 0 && malSchritte(a, b).filter((s) => s.neu).length >= 2;
  return b >= 12 && b <= 99 && b % 10 !== 0 && Math.floor(b / 10) !== 1 && a >= 102 && a <= 999 && a % 10 !== 0;
}
function gutGeteilt(x) {
  const { n, d, variante: v } = x;
  if (!Number.isInteger(n) || !Number.isInteger(d) || d < 3 || d > 9 || n < 100 || n > 9999) return false;
  const q = Math.floor(n / d), r = n % d;
  if (q < 100) return false;
  return v === 'ohne_rest' ? r === 0 && teilSchritte(n, d).some((s) => s.rest > 0) : r > 0;
}

function bauen(art, stufen, gut, loesung, ziehe, zuLoesung, beispiele, rest) {
  return {
    art, stufen,
    loesungen(z, stufe, variante, n) {
      const raus = new Map();
      for (let i = 0; raus.size < n && i < n * 80; i++) { const x = ziehe(z, stufe, variante); if (x && gut(x)) raus.set(schluessel(loesung(x)), loesung(x)); }
      const liste = [...raus.values()], wiederholt = [];
      while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
      return [...liste, ...wiederholt];
    },
    aufgabe(z, l, stufe, variante) {
      for (let i = 0; i < 600; i++) {
        const x = zuLoesung(z, l, stufe, variante);
        if (x && gut(x) && schluessel(loesung(x)) === schluessel(l)) return { art, ...x, loesung: l };
      }
      return null;
    },
    einfachste(stufe, variante) {
      const p = beispiele[stufe]?.[variante];
      if (!p) return null;
      const x = { stufe, variante, ...p };
      return { art, ...x, loesung: loesung(x) };
    },
    fallen(x) { return this.fehler(x).map((y) => y.art); },
    vormachen(x, fehler) { return this.fehler(x).find((y) => y.art === fehler)?.wert; },
    rest,
  };
}

export const schriftlichMalModul = {
  ...bauen('schriftlichMal', SCHRIFTLICH_MAL, gutMal, (x) => x.a * x.b,
    (z, stufe, variante) => ({ stufe, variante, a: variante === 'einstellig' ? z.zahl(123, 2999) : z.zahl(102, 999), b: variante === 'einstellig' ? z.zahl(3, 9) : z.zahl(21, 99) }),
    (z, l, stufe, variante) => { const b = variante === 'einstellig' ? z.zahl(3, 9) : z.zahl(21, 99); return { stufe, variante, a: l / b, b }; },
    { 1: { einstellig: { a: 123, b: 4 } }, 2: { zweistellig: { a: 123, b: 23 } } }),

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === x.a * x.b;
  },

  rechenweg(x) {
    const { a, b, variante: v } = x;
    if (v === 'einstellig') {
      const [e, z] = malSchritte(a, b);
      return [1, 2, 3].map((i) => meldung(`schriftlichMal.weg.einstellig.${i}`, { a, b, e, z, l: x.loesung }));
    }
    const zz = b - (b % 10), ee = b % 10;
    return [1, 2, 3].map((i) => meldung(`schriftlichMal.weg.zweistellig.${i}`, { a, b, zz, ee, pz: a * zz, pe: a * ee, l: x.loesung }));
  },

  // Denkfehler: beim Mal mit einer Ziffer den Übertrag nicht dazugezählt (347 · 6 → 1842), beim Mal mit zwei Ziffern
  // das Zehnerprodukt nicht verschoben (347 · 26 → 694 + 2082 = 2776).
  fehler(x) {
    const { a, b, variante: v, loesung: l } = x, h = (id) => meldung(`schriftlichMal.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (v === 'einstellig') {
      const s = malSchritte(a, b);
      liste.push(f('ohne_uebertrag', s.reduce((sum, y, i) => sum + (i === s.length - 1 ? y.ziffer * b : (y.ziffer * b) % 10) * 10 ** i, 0)));
    } else liste.push(f('nicht_verschoben', a * Math.floor(b / 10) + a * (b % 10)));
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && y.wert !== l);
  },

  text(x) { return `${x.a} * ${x.b}`; },

  darstellung(x) {
    return {
      anweisung: meldung('schriftlich.anweisung'),
      zeile: [{ zahl: x.a }, MAL, { zahl: x.b }, GLEICH, { feld: 'zahl' }],
      bild: null, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};

const loesungGeteilt = (x) => (x.variante === 'mit_rest' ? [Math.floor(x.n / x.d), x.n % x.d] : x.n / x.d);

export const schriftlichGeteiltModul = {
  ...bauen('schriftlichGeteilt', SCHRIFTLICH_GETEILT, gutGeteilt, loesungGeteilt,
    (z, stufe, variante) => { const d = z.zahl(3, 9), q = z.zahl(100, Math.floor(9999 / d)); return { stufe, variante, d, n: d * q + (variante === 'mit_rest' ? z.zahl(1, d - 1) : 0) }; },
    (z, l, stufe, variante) => { const d = z.zahl(3, 9), [q, r] = [l].flat(); return { stufe, variante, d, n: d * q + (r ?? 0) }; },
    { 1: { ohne_rest: { n: 852, d: 4 } }, 2: { mit_rest: { n: 853, d: 4 } } }),

  istRichtig(x, antwort) {
    if (x.variante === 'mit_rest') {
      const [q, r] = [antwort].flat().map(zahl);
      return Number.isFinite(q) && Number.isFinite(r) && r < x.d && q * x.d + r === x.n;
    }
    const q = zahl(antwort);
    return Number.isFinite(q) && q * x.d === x.n;
  },

  rechenweg(x) {
    const s = teilSchritte(x.n, x.d), l = [x.loesung].flat();
    return [1, 2, 3].map((i) => meldung(`schriftlichGeteilt.weg.${i}`, { n: x.n, d: x.d, s, q: l[0], r: l[1], mitRest: x.variante === 'mit_rest' }));
  },

  // Denkfehler: eine Null im Ergebnis vergessen (824 : 4 → 26 statt 206), beim Rest der Rest zu groß.
  fehler(x) {
    const { n, d } = x, l = [x.loesung].flat(), h = (id) => meldung(`schriftlichGeteilt.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => schluessel([y].flat().map(zahl)) === schluessel(w), hinweis: h(art) });
    const liste = [], ohneNull = Number(String(l[0]).replace(/0/g, ''));
    if (String(l[0]).includes('0') && ohneNull > 0) liste.push(f('null_vergessen', x.variante === 'mit_rest' ? [ohneNull, l[1]] : ohneNull));
    if (x.variante === 'mit_rest' && l[0] > 1) liste.push(f('rest_zu_gross', [l[0] - 1, l[1] + d]));
    return liste.filter((y) => schluessel(y.wert) !== schluessel(x.loesung) && [y.wert].flat()[0] * d <= n + d);
  },

  text(x) { return `${x.n} : ${x.d}`; },

  darstellung(x) {
    const mitRest = x.variante === 'mit_rest';
    return {
      anweisung: meldung('schriftlich.anweisung'),
      zeile: [{ zahl: x.n }, GETEILT, { zahl: x.d }, GLEICH, { feld: 'zahl' }, ...(mitRest ? [REST, { feld: 'rest' }] : [])],
      bild: null, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: mitRest ? ['zahl', 'rest'] : ['zahl'] },
    };
  },
};
