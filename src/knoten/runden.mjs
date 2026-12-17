// Knoten „Runden und Überschlagen“ (Art `runden`): der zwölfte vollständig umgesetzte Knoten (Entscheidung 96).
//
// Vorgänger im Wald: Zahlen S4 für S1, Plus und Minus S6 für S2, Zahlen S6 und Zehner-Einmaleins S3 für S3.
// Drei Stufen wie im Wald. Die Zeile hat das Zeichen ≈ (`zeichen.ungefaehr`):
//   Stufe 1 (K3)  zehner, hunderter   347 ≈ ☐                 auf Zehner 350, auf Hunderter 300
//   Stufe 2 (K3)  plus, minus         387 + 412 ≈ ☐           400 + 400 = 800
//   Stufe 3 (K4)  gross               45 678 ≈ ☐              auf Tausender 46 000
//                 mal, geteilt        7 · 389 ≈ ☐, 2830 : 7   7 · 400 = 2800, 2800 : 7 = 400
// Die Regel: Ist die Ziffer rechts von der Rundungsstelle 0 bis 4, wird abgerundet, bei 5 bis 9 aufgerundet.
//                 stimmt              7 · 389 = 27 230 → ja/nein  „Kann das stimmen?“ mit Auswahl (Entscheidung 107)

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const RUNDEN = [
  { klasse: 3, max: 1000, varianten: ['zehner', 'hunderter'] },
  { klasse: 3, max: 2000, varianten: ['plus', 'minus'] },
  { klasse: 4, max: 100000, varianten: ['gross', 'mal', 'geteilt', 'stimmt'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const Z = { '+': zeichen('plus'), '−': zeichen('minus'), '·': zeichen('mal'), ':': zeichen('geteilt') }, UNGEFAEHR = zeichen('ungefaehr'), GLEICH = zeichen('gleich'), PFEIL = zeichen('pfeil');

export const runde = (n, p) => Math.round(n / p) * p;   // 345 auf Zehner: 350 (5 rundet auf)
const STELLE = { zehner: 10, hunderter: 100, gross: 1000 };

const BEISPIELE = {
  1: { zehner: { n: 127 }, hunderter: { n: 270 } },
  2: { plus: { a: 198, b: 304, op: '+' }, minus: { a: 512, b: 196, op: '−' } },
  3: { gross: { n: 4600 }, mal: { a: 3, b: 198, op: '·' }, geteilt: { a: 610, b: 3, op: ':' }, stimmt: { a: 3, b: 198, op: '·', gezeigt: 5940 } },
};

// Die runden Zahlen und das Ergebnis des Überschlags
function ueberschlag(x) {
  const { variante: v, a, b, n } = x;
  if (STELLE[v]) return { p: STELLE[v], l: runde(n, STELLE[v]) };
  if (v === 'plus' || v === 'minus') { const ra = runde(a, 100), rb = runde(b, 100); return { ra, rb, l: v === 'plus' ? ra + rb : ra - rb, genau: v === 'plus' ? a + b : a - b }; }
  if (v === 'mal' || v === 'stimmt') { const rb = runde(b, 100); return { ra: a, rb, l: a * rb, genau: a * b }; }
  const ra = runde(a, b * 100); return { ra, rb: b, l: ra / b };
}

function gut(x) {
  const { variante: v, a, b, n } = x;
  if (![a ?? 1, b ?? 1, n ?? 1].every(Number.isInteger)) return false;
  const { l, genau } = ueberschlag(x);
  if (l < 1 || l > RUNDEN[x.stufe - 1].max || l === genau) return false;
  if (v === 'zehner') return n >= 101 && n <= 999 && n % 10 !== 0;
  if (v === 'hunderter') return n >= 101 && n <= 999 && n % 100 !== 0 && n % 10 !== 0;
  if (v === 'gross') return n >= 1001 && n <= 99999 && n % 1000 !== 0 && n % 100 !== 0;
  if (v === 'plus' || v === 'minus') return a >= 120 && a <= 899 && b >= 120 && b <= 899 && a % 100 && b % 100 && a % 10 && b % 10 && (v === 'plus' || runde(a, 100) > runde(b, 100));
  if (v === 'mal') return a >= 3 && a <= 9 && b >= 120 && b <= 899 && b % 100 && b % 10;
  // Kann das stimmen? Gezeigt ist das genaue Ergebnis oder eins mit einer Null zu viel oder zu wenig. Ein falsches
  // liegt so weit vom Überschlag weg, dass man es sicher erkennt.
  if (v === 'stimmt') return a >= 3 && a <= 9 && b >= 120 && b <= 899 && b % 100 && b % 10 && Number.isInteger(x.gezeigt)
    && (x.gezeigt === a * b || Math.abs(x.gezeigt - l) > l / 2);
  if (v === 'geteilt') return b >= 3 && b <= 9 && a % b !== 0 && a > b * 100 && a % 10 !== 0 && runde(a, b * 100) > 0 && a < b * 1000;
  return false;
}

function ziehe(z, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  let x;
  if (variante === 'zehner' || variante === 'hunderter') x = { n: r(101, 999) };
  if (variante === 'gross') x = { n: r(1001, 99999) };
  if (variante === 'plus' || variante === 'minus') x = { a: r(120, 899), b: r(120, 899), op: variante === 'plus' ? '+' : '−' };
  if (variante === 'minus' && x.a < x.b) x = { ...x, a: x.b, b: x.a };
  if (variante === 'mal') x = { a: r(3, 9), b: r(120, 899), op: '·' };
  if (variante === 'geteilt') { const b = r(3, 9); x = { a: b * r(1, 9) * 100 + r(-b * 40, b * 40), b, op: ':' }; }
  if (variante === 'stimmt') { const a = r(3, 9), b = r(120, 899), g = a * b; x = { a, b, op: '·', gezeigt: [g, g, g * 10, Math.floor(g / 10)][r(0, 3)] }; }
  x = { stufe, variante, ...x };
  return gut(x) ? { ...x, loesung: loesungVon(x) } : null;
}

// Die Lösung: beim Überschlag die runde Zahl, bei „Kann das stimmen?“ ja oder nein
const loesungVon = (x) => (x.variante === 'stimmt' ? (x.gezeigt === x.a * x.b ? 'ja' : 'nein') : ueberschlag(x).l);

function zuLoesung(z, l, stufe, variante) {
  if (variante === 'stimmt') { for (let i = 0; i < 400; i++) { const x = ziehe(z, stufe, variante); if (x && x.loesung === l) return x; } return null; }
  const r = (a, b) => z.zahl(a, b);
  for (let i = 0; i < 400; i++) {
    let x;
    if (STELLE[variante]) { const p = STELLE[variante]; x = { n: l + r(-p / 2, p / 2 - 1) }; }
    if (variante === 'plus' || variante === 'minus') {
      const rb = r(2, 8) * 100, ra = variante === 'plus' ? l - rb : l + rb;
      x = { a: ra + r(-49, 49), b: rb + r(-49, 49), op: variante === 'plus' ? '+' : '−' };
    }
    if (variante === 'mal') { const a = r(3, 9); x = { a, b: l / a + r(-49, 49), op: '·' }; }
    if (variante === 'geteilt') { const b = r(3, 9); x = { a: l * b + r(-b * 40, b * 40), b, op: ':' }; }
    x = { stufe, variante, ...x };
    if (gut(x) && ueberschlag(x).l === l) return { ...x, loesung: l };
  }
  return null;
}

export const rundenModul = {
  art: 'runden', stufen: RUNDEN,

  loesungen(z, stufe, variante, n) {
    const raus = new Set();
    for (let i = 0; raus.size < n && i < n * 80; i++) { const x = ziehe(z, stufe, variante); if (x) raus.add(x.loesung); }
    const liste = [...raus], wiederholt = [];
    while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt];
  },

  aufgabe(z, l, stufe, variante) {
    const x = zuLoesung(z, l, stufe, variante);
    return x ? { art: 'runden', ...x } : null;
  },

  istRichtig(x, antwort) {
    if (x.variante === 'stimmt') return antwort === loesungVon(x);
    const n = zahl(antwort);
    return Number.isFinite(n) && n === ueberschlag(x).l;
  },

  rechenweg(x) {
    const u = ueberschlag(x), v = x.variante, p = u.p;
    const werte = { ...x, ...u, unten: p ? Math.floor(x.n / p) * p : 0, oben: p ? Math.floor(x.n / p) * p + p : 0,
      ziffer: p ? Math.floor(x.n / (p / 10)) % 10 : 0, l: x.loesung, ueber: u.l };
    const form = STELLE[v] ? 'runden' : v === 'geteilt' || v === 'stimmt' ? v : 'ueberschlag';
    return [1, 2, 3].map((i) => meldung(`runden.weg.${form}.${i}`, werte));
  },

  // Denkfehler: in die falsche Richtung gerundet (347 → 340 statt 350), auf die falsche Stelle gerundet (347 auf
  // Hunderter → 350), genau gerechnet statt überschlagen (387 + 412 → 799).
  fehler(x) {
    const u = ueberschlag(x), v = x.variante, h = (id) => meldung(`runden.fehler.${id}`), l = x.loesung;
    const f = (art, w) => ({ art, wert: w, trifft: (y) => zahl(y) === w, hinweis: h(art) });
    const liste = [];
    if (u.p) {
      const unten = Math.floor(x.n / u.p) * u.p;
      liste.push(f('falsche_richtung', l === unten ? unten + u.p : unten));
      if (v !== 'zehner') liste.push(f('falsche_stelle', runde(x.n, u.p / 10)));
    }
    // Kann das stimmen? Wer nicht überschlägt, glaubt das gezeigte Ergebnis.
    if (v === 'stimmt') return l === 'nein' ? [{ art: 'nicht_geprueft', wert: 'ja', trifft: (y) => y === 'ja', hinweis: h('nicht_geprueft') }] : [];
    if (u.genau !== undefined) liste.push(f('genau_gerechnet', u.genau));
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
    const p = BEISPIELE[stufe]?.[variante];
    if (!p) return null;
    const x = { stufe, variante, ...p };
    return { art: 'runden', ...x, loesung: loesungVon(x) };
  },

  text(x) {
    if (x.variante === 'stimmt') return `${x.a} · ${x.b} = ${x.gezeigt} ?`;
    return x.n !== undefined ? `${x.n} ~ ${STELLE[x.variante]}` : `${x.a} ${x.op} ${x.b} ~`;
  },

  darstellung(x) {
    if (x.variante === 'stimmt') return {
      anweisung: meldung('runden.anweisung.stimmt'),
      zeile: [{ zahl: x.a }, Z['·'], { zahl: x.b }, GLEICH, { zahl: x.gezeigt }, PFEIL, { feld: 'wahl' }],
      bild: null, bildAlsHilfe: null,
      eingabe: { art: 'auswahl', felder: ['wahl'], optionen: ['ja', 'nein'].map((w) => ({ wert: w, text: meldung(`wahl.${w}`) })) },
    };
    const links = x.n !== undefined ? [{ zahl: x.n }] : [{ zahl: x.a }, Z[x.op], { zahl: x.b }];
    return {
      anweisung: meldung(`runden.anweisung.${STELLE[x.variante] || x.variante === 'geteilt' ? x.variante : 'ueberschlag'}`),
      zeile: [...links, UNGEFAEHR, { feld: 'zahl' }],
      bild: null, bildAlsHilfe: null, eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
