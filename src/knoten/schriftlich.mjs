// Knoten „Schriftlich addieren“ (Art `schriftlichPlus`) und „Schriftlich subtrahieren“ (Art `schriftlichMinus`): der
// vierzehnte und fünfzehnte vollständig umgesetzte Knoten (Entscheidung 98).
//
// Die Aufgabe steht wie im Heft untereinander, Stelle unter Stelle (Bild `schriftlich`), darunter die Rechenzeile mit
// dem Feld für das Ergebnis. Das Kind tippt das ganze Ergebnis; die Hilfen gehen Stelle für Stelle von rechts.
// Subtrahiert wird mit Abziehen und Entbündeln, dem Verfahren, das die meisten Hamburger Schulbücher zeigen.
//   Plus   S1 (K3)  ohne Übertrag             342 + 251
//          S2 (K3)  mit Übertrag              347 + 285
//          S3 (K4)  drei Zahlen, bis zur Million  45 678 + 3 456 + 789
//   Minus  S1 (K3)  ohne Entbündeln            587 − 243
//          S2 (K3)  mit Entbündeln             632 − 285
//          S3 (K4)  über Nullen, bis zur Million  4003 − 1257, 50 400 − 23 615

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const SCHRIFTLICH_PLUS = [
  { klasse: 3, max: 999, varianten: ['ohne'] },
  { klasse: 3, max: 999, varianten: ['mit'] },
  { klasse: 4, max: 999999, varianten: ['drei'] },
];
export const SCHRIFTLICH_MINUS = [
  { klasse: 3, max: 999, varianten: ['ohne'] },
  { klasse: 3, max: 999, varianten: ['mit'] },
  { klasse: 4, max: 999999, varianten: ['nullen'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const PLUS = zeichen('plus'), MINUS = zeichen('minus'), GLEICH = zeichen('gleich');
const ziffer = (n, i) => Math.floor(n / 10 ** i) % 10;   // i = 0 Einer, 1 Zehner …
const stellen = (n) => String(n).length;

// Die Spalten von rechts: beim Plus Summe und Übertrag, beim Minus die obere Ziffer nach dem Entbündeln.
export function spalten(zahlen, minus) {
  const n = Math.max(...zahlen.map(stellen)), raus = [];
  let merke = 0;
  for (let i = 0; i < n; i++) {
    if (!minus) {
      const ziffern = zahlen.filter((z) => stellen(z) > i).map((z) => ziffer(z, i)), summe = ziffern.reduce((s, d) => s + d, 0) + merke;
      raus.push({ i, ziffern, merke, summe, schreibe: summe % 10, neu: Math.floor(summe / 10) });
      merke = Math.floor(summe / 10);
    } else {
      const [a, b] = zahlen, oben = ziffer(a, i) - merke, unten = stellen(b) > i ? ziffer(b, i) : 0, entbuendelt = oben < unten;
      raus.push({ i, oben, unten, entbuendelt, schreibe: oben + (entbuendelt ? 10 : 0) - unten });
      merke = entbuendelt ? 1 : 0;
    }
  }
  return raus;
}

const zufallsZahl = (r, stellenzahl) => r(10 ** (stellenzahl - 1), 10 ** stellenzahl - 1);

// Gilt die Aufgabe für die Stufe?
function gut(art, x) {
  const minus = art === 'schriftlichMinus', { zahlen, variante: v } = x, l = minus ? zahlen[0] - zahlen[1] : zahlen.reduce((s, z) => s + z, 0);
  const max = (minus ? SCHRIFTLICH_MINUS : SCHRIFTLICH_PLUS)[x.stufe - 1].max;
  if (!zahlen.every((z) => Number.isInteger(z) && z >= 100) || l < 1 || l > max) return false;
  if (zahlen.some((z) => z > (x.stufe <= 2 ? 999 : 999999))) return false;
  const s = spalten(zahlen, minus);
  if (!minus) {
    const uebertraege = s.filter((y) => y.neu > 0).length;
    if (v === 'ohne') return uebertraege === 0 && zahlen.every((z) => z <= 899);
    if (v === 'mit') return uebertraege >= 1;
    return uebertraege >= 2 && zahlen.length === 3 && stellen(zahlen[0]) >= 5;
  }
  if (zahlen[0] <= zahlen[1]) return false;
  const entb = s.filter((y) => y.entbuendelt).length;
  if (v === 'ohne') return entb === 0 && stellen(l) === 3;
  if (v === 'mit') return entb >= 1 && l >= 10;
  // über Nullen: an einer Stelle mit 0 oben kommt ein Entbündeln an
  return stellen(zahlen[0]) >= 4 && s.some((y) => y.i > 0 && ziffer(zahlen[0], y.i) === 0 && s[y.i - 1].entbuendelt);
}

function ziehe(art, z, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  let zahlen;
  if (stufe <= 2) zahlen = [zufallsZahl(r, 3), zufallsZahl(r, 3)];
  else if (art === 'schriftlichPlus') zahlen = [zufallsZahl(r, r(5, 6)), zufallsZahl(r, 4), zufallsZahl(r, 3)];
  else { const n = r(4, 6), a = r(1, 9) * 10 ** (n - 1) + r(0, 9) * 10 ** (n - 3) + r(0, 9); zahlen = [a, zufallsZahl(r, n - 1 - r(0, 1))]; }
  if (art === 'schriftlichMinus' && zahlen[0] < zahlen[1]) zahlen = [zahlen[1], zahlen[0]];
  const x = { stufe, variante, zahlen };
  return gut(art, x) ? { ...x, loesung: loesungVon(art, x) } : null;
}

function zuLoesung(art, z, l, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  for (let i = 0; i < 600; i++) {
    let zahlen;
    if (art === 'schriftlichPlus') {
      if (stufe <= 2) { const b = r(100, Math.max(100, l - 100)); zahlen = [l - b, b]; }
      else { const c = zufallsZahl(r, 3), b = zufallsZahl(r, 4); zahlen = [l - b - c, b, c]; }
    } else {
      const b = stufe <= 2 ? zufallsZahl(r, 3) : zufallsZahl(r, r(3, Math.max(3, stellen(l) + 1)));
      zahlen = [l + b, b];
    }
    const x = { stufe, variante, zahlen };
    if (gut(art, x) && loesungVon(art, x) === l) return { ...x, loesung: l };
  }
  return null;
}

const loesungVon = (art, x) => (art === 'schriftlichMinus' ? x.zahlen[0] - x.zahlen[1] : x.zahlen.reduce((s, z) => s + z, 0));
const STELLE = ['Einer', 'Zehner', 'Hunderter', 'Tausender', 'Zehntausender', 'Hunderttausender'];

function baueModul(art, stufen, beispiele) {
  const minus = art === 'schriftlichMinus';
  return {
    art, stufen,

    loesungen(z, stufe, variante, n) {
      const raus = new Set();
      for (let i = 0; raus.size < n && i < n * 80; i++) { const x = ziehe(art, z, stufe, variante); if (x) raus.add(x.loesung); }
      const liste = [...raus], wiederholt = [];
      while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
      return [...liste, ...wiederholt];
    },

    aufgabe(z, l, stufe, variante) {
      const x = zuLoesung(art, z, l, stufe, variante);
      return x ? { art, ...x } : null;
    },

    istRichtig(x, antwort) {
      const n = zahl(antwort);
      return Number.isFinite(n) && n === loesungVon(art, x);
    },

    // Hilfe 1 das Verfahren, Hilfe 2 die Einer ganz und die Zehner bis zum Ergebnis offen, die Lösung die ganze Aufgabe.
    rechenweg(x) {
      const s = spalten(x.zahlen, minus), [e, zz] = s;
      const werte = { zahlen: x.zahlen, l: x.loesung, e, z: zz, mit: x.variante !== 'ohne', name: STELLE };
      return [1, 2, 3].map((i) => meldung(`${art}.weg.${i}`, werte));
    },

    // Denkfehler: beim Plus den Übertrag vergessen (347 + 285 → 522), beim Minus an jeder Stelle die kleinere von der
    // größeren Ziffer (632 − 285 → 453) oder entbündelt, aber die nächste Stelle nicht verringert (632 − 285 → 457).
    fehler(x) {
      const h = (id) => meldung(`${art}.fehler.${id}`), l = x.loesung;
      const f = (fa, w) => ({ art: fa, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(fa) });
      const n = Math.max(...x.zahlen.map(stellen)), liste = [];
      if (!minus) liste.push(f('ohne_uebertrag', Array.from({ length: n }, (_, i) => (x.zahlen.reduce((s, z) => s + ziffer(z, i), 0) % 10) * 10 ** i).reduce((s, v) => s + v, 0)));
      else {
        const [a, b] = x.zahlen;
        liste.push(f('kleiner_von_groesser', Array.from({ length: n }, (_, i) => Math.abs(ziffer(a, i) - ziffer(b, i)) * 10 ** i).reduce((s, v) => s + v, 0)));
        liste.push(f('nicht_verringert', Array.from({ length: n }, (_, i) => ((ziffer(a, i) - ziffer(b, i) + 10) % 10) * 10 ** i).reduce((s, v) => s + v, 0)));
      }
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
      const zahlen = beispiele[stufe]?.[variante];
      if (!zahlen) return null;
      const x = { stufe, variante, zahlen };
      return { art, ...x, loesung: loesungVon(art, x) };
    },

    text(x) {
      return x.zahlen.join(minus ? ' - ' : ' + ');
    },

    // Bei drei Zahlen ist die Rechenzeile zu lang: Dann steht nur das Feld in der Zeile, die Zahlen im Bild.
    darstellung(x) {
      const zeile = x.zahlen.length === 2 ? [{ zahl: x.zahlen[0] }, minus ? MINUS : PLUS, { zahl: x.zahlen[1] }, GLEICH, { feld: 'zahl' }] : [GLEICH, { feld: 'zahl' }];
      return {
        anweisung: meldung('schriftlich.anweisung'),
        zeile, bild: { typ: 'schriftlich', op: minus ? '−' : '+', zahlen: x.zahlen }, bildAlsHilfe: null,
        eingabe: { art: 'ziffern', felder: ['zahl'] },
      };
    },
  };
}

export const schriftlichPlusModul = baueModul('schriftlichPlus', SCHRIFTLICH_PLUS,
  { 1: { ohne: [231, 145] }, 2: { mit: [247, 135] }, 3: { drei: [12345, 2345, 345] } });
export const schriftlichMinusModul = baueModul('schriftlichMinus', SCHRIFTLICH_MINUS,
  { 1: { ohne: [375, 142] }, 2: { mit: [352, 127] }, 3: { nullen: [4003, 1251] } });
