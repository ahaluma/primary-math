// Knoten „Muster und Folgen“ (Art `muster`): der zwanzigste vollständig umgesetzte Knoten (Entscheidung 102).
//
// Vorgänger im Wald: Plus und Minus S2 für S2, Zahlen S3, S4 und S6 für S3 bis S5. Fünf Stufen wie im Wald.
//   S1 (K1)  ab, abc                 3, 5, 3, 5, 3 → ☐      ein Muster aus Zahlen wiederholt sich
//            formen                  ● ▲ ● ▲ ● → ☐          Formenmuster mit Auswahl (Entscheidung 107)
//   S2 (K1)  plus, minus             Päckchen bis 20         3 + 5, 4 + 5, 5 + 5, dann 6 + 5 = ☐
//   S3 (K2)  plus, minus             5, 9, 13, 17, 21 → ☐   bis 100, immer derselbe Schritt
//   S4 (K3)  abwechselnd, wachsend   +3 +5 +3 +5 …; +2 +4 +6 …   bis 1000
//   S5 (K4)  mal, gross              mal 2 oder mal 10; Schritte wie 250 oder 2500, bis 1 000 000
// Die Folge steht auf Zahlkarten, die nächste Zahl kommt ins Feld. Die Päckchen zeigen die ersten drei Aufgaben im
// Bild `paeckchen`, die vierte steht in der Rechenzeile.
// Offen: die Gleichheit von Termen (S5) braucht eine eigene Form.

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const MUSTER = [
  { klasse: 1, max: 9, varianten: ['ab', 'abc', 'formen'] },
  { klasse: 1, max: 20, varianten: ['plus', 'minus'] },
  { klasse: 2, max: 100, varianten: ['plus', 'minus'] },
  { klasse: 3, max: 1000, varianten: ['abwechselnd', 'wachsend'] },
  { klasse: 4, max: 1000000, varianten: ['mal', 'gross'] },
];

// Formen als Zeichen: in jeder Sprache gleich, im Bild und auf den Knöpfen (Entscheidung 107)
export const FORMEN = ['●', '▲', '■', '★'];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const PFEIL = zeichen('pfeil'), GLEICH = zeichen('gleich'), Z = { '+': zeichen('plus'), '−': zeichen('minus') };

// Die Folge (fünf Zahlen und die gesuchte sechste) aus Start und Regel
function folge(x) {
  const { variante: v, stufe } = x, f = [];
  if (stufe === 1) { for (let i = 0; i < 6; i++) f.push(x.teil[i % x.teil.length]); return f; }
  let n = x.start;
  for (let i = 0; i < 6; i++) {
    f.push(n);
    if (v === 'mal') n *= x.d;
    else if (v === 'abwechselnd') n += i % 2 ? x.d2 : x.d;
    else if (v === 'wachsend') n += (i + 1) * x.d;
    else n += v === 'minus' ? -x.d : x.d;
  }
  return f;
}
// Päckchen: vier Aufgaben, a und b ändern sich je Zeile um da und db
const paeckchen = (x) => Array.from({ length: 4 }, (_, k) => {
  const a = x.a + k * x.da, b = x.b + k * x.db;
  return { a, b, c: x.variante === 'plus' ? a + b : a - b };
});
const schritt = (x, i) => { const f = folge(x); return f[i + 1] - f[i]; };   // Schritt von Zahl i zu i + 1

const loesungVon = (x) => (x.stufe === 2 ? paeckchen(x)[3].c : folge(x)[5]);

function gut(x) {
  const max = MUSTER[x.stufe - 1].max;
  if (x.stufe === 2) {
    const p = paeckchen(x), dc = p[1].c - p[0].c;
    return p.every((r) => r.a >= 0 && r.b >= 0 && r.c >= 0 && r.a <= 20 && r.c <= 20) && dc !== 0 && (x.da !== 0 || x.db !== 0);
  }
  if (x.stufe === 1) return new Set(x.teil).size === x.teil.length;
  const f = folge(x);
  if (!f.every((n) => Number.isInteger(n) && n >= 0 && n <= max)) return false;
  if (x.variante === 'abwechselnd' && x.d === x.d2) return false;
  if (x.stufe === 5 && f[5] < 1000) return false;
  return true;
}

// Eine Folge ziehen, ohne zu prüfen
function roh(z, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  let x;
  if (stufe === 1) { const teil = variante === 'formen' ? z.mische(FORMEN).slice(0, z.wahl([2, 3])) : z.mische([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, variante === 'ab' ? 2 : 3); x = { teil }; }
  if (stufe === 2) { const [da, db] = z.wahl([[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [2, 0]]); x = { a: r(0, 15), b: r(0, 9), da, db }; }
  if (stufe === 3) x = { start: r(0, 90), d: r(2, 10) };
  if (variante === 'abwechselnd') x = { start: r(0, 700), d: r(2, 50), d2: r(2, 50) };
  if (variante === 'wachsend') x = { start: r(0, 500), d: z.wahl([1, 2, 5, 10, 20]) };
  if (variante === 'mal') { const d = z.wahl([2, 10]); x = { start: d === 2 ? r(10, 900) : r(1, 99), d }; }
  if (variante === 'gross') { const d = z.wahl([250, 500, 1500, 2500, 25000]); x = { start: r(1, 300) * 1000, d, minus: r(0, 1) === 1 }; }
  if (variante === 'gross' && x.minus) x = { ...x, d: -x.d };
  return { stufe, variante, ...x };
}
function ziehe(z, stufe, variante) {
  const x = roh(z, stufe, variante);
  return gut(x) ? { ...x, loesung: loesungVon(x) } : null;
}
// Eine gezogene Folge so verschieben, dass sie mit l endet: den Start (oder im Päckchen die erste Zahl) anpassen,
// beim Wiederholungsmuster l an die gesuchte Stelle setzen. So trifft aufgabe die Lösung gleich beim ersten Ziehen,
// statt tausendmal zu raten (die Tests liefen sonst minutenlang).
function triff(x, l) {
  if (x.stufe === 1) {
    const teil = [...x.teil], i = 5 % teil.length, j = teil.indexOf(l);
    if (j >= 0) [teil[i], teil[j]] = [teil[j], teil[i]]; else teil[i] = l;
    return { ...x, teil };
  }
  if (x.stufe === 2) return { ...x, a: x.a + l - paeckchen(x)[3].c };
  if (x.variante === 'mal') return { ...x, start: l / x.d ** 5 };
  return { ...x, start: x.start + l - folge(x)[5] };
}

const BEISPIELE = {
  1: { ab: { teil: [1, 2] }, abc: { teil: [1, 2, 3] }, formen: { teil: ['●', '▲'] } },
  2: { plus: { a: 1, b: 5, da: 1, db: 0 }, minus: { a: 9, b: 1, da: 1, db: 0 } },
  3: { plus: { start: 2, d: 2 }, minus: { start: 50, d: 5 } },
  4: { abwechselnd: { start: 10, d: 1, d2: 10 }, wachsend: { start: 1, d: 1 } },
  5: { mal: { start: 1, d: 10 }, gross: { start: 1000, d: 500 } },
};
const kennung = (x) => `muster ${x.stufe} ${x.variante} ${JSON.stringify([x.teil, x.a, x.b, x.da, x.db, x.start, x.d, x.d2])}`;

export const musterModul = {
  art: 'muster', stufen: MUSTER,

  loesungen(z, stufe, variante, n) {
    const raus = new Set();
    for (let i = 0; raus.size < n && i < n * 60; i++) { const x = ziehe(z, stufe, variante); if (x) raus.add(x.loesung); }
    const liste = [...raus], wiederholt = [];
    while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt];
  },

  aufgabe(z, l, stufe, variante) {
    const b = BEISPIELE[stufe]?.[variante];
    for (let i = 0; i < 300; i++) {
      const x = triff(roh(z, stufe, variante), l);
      if (gut(x) && loesungVon(x) === l && !(b && kennung(x) === kennung({ stufe, variante, ...b }))) return { art: 'muster', ...x, loesung: l };
    }
    return null;
  },

  istRichtig(x, antwort) {
    if (x.variante === 'formen') return antwort === loesungVon(x);
    const n = zahl(antwort);
    return Number.isFinite(n) && n === loesungVon(x);
  },

  rechenweg(x) {
    const l = loesungVon(x), v = x.variante;
    if (x.stufe === 1) return [1, 2, 3].map((i) => meldung(`muster.weg.wiederholen.${i}`, { teil: x.teil, letzte: folge(x)[4], l }));
    if (x.stufe === 2) {
      const p = paeckchen(x), dc = p[1].c - p[0].c;
      return [1, 2, 3].map((i) => meldung(`muster.weg.paeckchen.${i}`, { p, dc, op: v === 'plus' ? '+' : '−', l }));
    }
    const f = folge(x), letzte = f[4], s = schritt(x, 4);
    const form = v === 'mal' ? 'mal' : v === 'abwechselnd' ? 'abwechselnd' : v === 'wachsend' ? 'wachsend' : 'gleich';
    return [1, 2, 3].map((i) => meldung(`muster.weg.${form}.${i}`, { letzte, s, d: x.d, d2: x.d2, schritte: [0, 1, 2, 3].map((k) => schritt(x, k)), l }));
  },

  // Denkfehler: beim Päckchen das letzte Ergebnis abgeschrieben, bei Folgen in die falsche Richtung gerechnet, den
  // letzten Schritt wiederholt statt die Regel fortzusetzen (abwechselnd, wachsend), beim Mal plus gerechnet.
  fehler(x) {
    const l = loesungVon(x), h = (id) => meldung(`muster.fehler.${id}`);
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    // Formen: einfach die letzte Form noch einmal genommen
    if (x.variante === 'formen') { const w = folge(x)[4]; return w === l ? [] : [{ art: 'letzte_wiederholt', wert: w, trifft: (y) => y === w, hinweis: h('letzte_wiederholt') }]; }
    if (x.stufe === 2) liste.push(f('abgeschrieben', paeckchen(x)[2].c));
    else if (x.stufe > 2) {
      const fo = folge(x), letzte = fo[4], vorher = schritt(x, 3);
      if (x.variante === 'mal') liste.push(f('plus_statt_mal', letzte + (letzte - fo[3])));
      else if (x.variante === 'abwechselnd' || x.variante === 'wachsend') liste.push(f('gleicher_schritt', letzte + vorher));
      else liste.push(f('falsche_richtung', letzte - schritt(x, 4)));
    }
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 0 && y.wert !== l);
  },

  fallen(x) { return this.fehler(x).map((y) => y.art); },
  vormachen(x, fehler) { return this.fehler(x).find((y) => y.art === fehler)?.wert; },

  einfachste(stufe, variante) {
    const p = BEISPIELE[stufe]?.[variante];
    if (!p) return null;
    const x = { stufe, variante, ...p };
    return { art: 'muster', ...x, loesung: loesungVon(x) };
  },

  text(x) { return kennung(x); },

  darstellung(x) {
    if (x.stufe === 2) {
      const p = paeckchen(x), op = x.variante === 'plus' ? '+' : '−';
      return {
        anweisung: meldung('muster.anweisung.paeckchen'),
        zeile: [{ zahl: p[3].a }, Z[op], { zahl: p[3].b }, GLEICH, { feld: 'zahl' }],
        bild: { typ: 'paeckchen', zeilen: p.slice(0, 3).map((r) => [r.a, op, r.b, r.c]) }, bildAlsHilfe: null,
        eingabe: { art: 'ziffern', felder: ['zahl'] },
      };
    }
    if (x.variante === 'formen') return {
      anweisung: meldung('muster.anweisung.formen'),
      zeile: [PFEIL, { feld: 'wahl' }],
      bild: { typ: 'formen', formen: folge(x).slice(0, 5) }, bildAlsHilfe: null,
      eingabe: { art: 'auswahl', felder: ['wahl'], optionen: FORMEN.map((f) => ({ wert: f, text: f })) },
    };
    return {
      anweisung: meldung('muster.anweisung.folge'),
      zeile: [PFEIL, { feld: 'zahl' }],
      bild: { typ: 'zahlkarten', zahlen: folge(x).slice(0, 5) }, bildAlsHilfe: null,
      eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
