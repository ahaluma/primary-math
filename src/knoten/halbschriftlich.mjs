// Knoten „Halbschriftlich rechnen“ (Art `halbschriftlich`): der zehnte vollständig umgesetzte Knoten (Entscheidung 93).
//
// Vorgänger im Wald: Plus und Minus S5 (bis 100 mit Übergang, Entscheidung 93) und S6, Kleines Einmaleins S4,
// Zehner-Einmaleins S1 und Geteilt und Rest S1 (über das Zehner-Einmaleins), Zahlen S6. Vier Stufen wie im Wald.
//
// Gerechnet wird in Schritten, wie im Heft untereinander, hier als Hilfe in einer Zeile:
//   Stufe 1 (K2)  plus, minus      47 + 38 = 47 + 30 + 8            ZE ± ZE mit Übergang
//                 hilfsaufgabe     47 + 29 = 47 + 30 − 1           mit 8 oder 9 Einern über den Nachbarzehner
//   Stufe 2 (K3)  plus, minus      347 + 285 = 347 + 200 + 80 + 5   HZE ± HZE mit Übergang
//                 hilfsaufgabe     456 + 199 = 456 + 200 − 1
//   Stufe 3 (K3)  mal              7 · 34 = 7 · 30 + 7 · 4
//                 geteilt          96 : 4 = 80 : 4 + 16 : 4
//   Stufe 4 (K4)  plus, minus      3450 + 2780 = 3450 + 2000 + 780
//                 mal              6 · 1300 = 6 · 1000 + 6 · 300
// Hilfe 1 nennt den Weg, Hilfe 2 rechnet die Schritte bis auf den letzten, die Lösung schreibt alle Schritte hin.

import { zahl } from '../stationen.mjs';
import { meldung, sage } from '../sprache/index.mjs';

export const HALBSCHRIFTLICH = [
  { klasse: 2, max: 100, varianten: ['plus', 'minus', 'hilfsaufgabe'] },
  { klasse: 3, max: 1000, varianten: ['plus', 'minus', 'hilfsaufgabe'] },
  { klasse: 3, max: 1000, varianten: ['mal', 'geteilt'] },
  { klasse: 4, max: 1000000, varianten: ['plus', 'minus', 'mal'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const Z = { '+': zeichen('plus'), '−': zeichen('minus'), '·': zeichen('mal'), ':': zeichen('geteilt') }, GLEICH = zeichen('gleich');

// Ziffer an der Stelle p: ziffer(347, 10) = 4
const ziffer = (n, p) => Math.floor(n / p) % 10;
// Zerlegt b in seine Stellen, die größte zuerst, ohne leere: 285 → [200, 80, 5]
const teile = (b) => [1000, 100, 10, 1].map((p) => ziffer(b, p) * p).filter(Boolean);
// Stufe 4: erst die Tausender, dann der Rest: 2780 → [2000, 780]
const teile4 = (b) => [Math.floor(b / 1000) * 1000, b % 1000].filter(Boolean);
// Hat a ± b an einer Stelle einen Übergang?
const uebergang = (a, b, minus) => [1, 10, 100].some((p) => (minus ? ziffer(a, p) < ziffer(b, p) : ziffer(a, p) + ziffer(b, p) >= 10));

// Erzeugt eine zufällige Aufgabe je Stufe und Variante, oder null.
function ziehe(z, stufe, variante) {
  const r = (a, b) => z.zahl(a, b), sortiert = (op, a, b) => (op === '+' ? { a, b, op } : { a: Math.max(a, b), b: Math.min(a, b), op });
  const op = variante === 'minus' ? '−' : '+';
  let x;
  if (variante === 'hilfsaufgabe') {
    const rund = stufe === 1 ? r(2, 6) * 10 : r(1, 4) * 100, k = r(1, 2), hop = r(0, 1) ? '−' : '+';
    x = { a: stufe === 1 ? r(31, 89) : r(301, 789), b: rund - k, op: hop, rund, k };
  } else if (stufe === 1) x = sortiert(op, r(21, 89), r(12, 79));
  else if (stufe === 2) x = sortiert(op, r(201, 789), r(112, 689));
  else if (variante === 'mal' && stufe === 3) x = { a: r(3, 9), b: r(12, 99), op: '·' };
  else if (variante === 'geteilt') { const d = r(3, 9); x = { a: d * r(12, 99), b: d, op: ':' }; }
  else if (variante === 'mal') x = { a: r(3, 9), b: r(1, 9) * 1000 + r(1, 9) * 100, op: '·' };
  else x = sortiert(op, r(12, 89) * 100 + r(1, 9) * 10, r(11, 59) * 100 + r(1, 9) * 10);
  x = { stufe, variante, ...x, loesung: loesungVon(x) };
  return gut(x) ? x : null;
}

// Eine Aufgabe zu einer gegebenen Lösung: der zweite Teil wird zufällig gewählt, der erste ergibt sich.
function zuLoesung(z, l, stufe, variante) {
  const r = (a, b) => z.zahl(a, b);
  for (let i = 0; i < 400; i++) {
    let x;
    if (variante === 'hilfsaufgabe') {
      const rund = stufe === 1 ? r(2, 6) * 10 : r(1, 4) * 100, k = r(1, 2), hop = r(0, 1) ? '−' : '+', b = rund - k;
      x = { a: hop === '+' ? l - b : l + b, b, op: hop, rund, k };
    } else if (variante === 'plus' || variante === 'minus') {
      const b = stufe === 1 ? r(12, 79) : stufe === 2 ? r(112, 689) : r(11, 59) * 100 + r(1, 9) * 10;
      x = variante === 'plus' ? { a: l - b, b, op: '+' } : { a: l + b, b, op: '−' };
    } else if (variante === 'geteilt') { const d = r(3, 9); x = { a: d * l, b: d, op: ':' }; }
    else { const a = r(3, 9); if (l % a) continue; x = { a, b: l / a, op: '·' }; }
    x = { stufe, variante, ...x, loesung: l };
    if (loesungVon(x) === l && gut(x)) return x;
  }
  return null;
}

const loesungVon = (x) => ({ '+': x.a + x.b, '−': x.a - x.b, '·': x.a * x.b, ':': x.a / x.b })[x.op];
function gut(x) {
  const { stufe, variante, a, b, op, loesung: l } = x, max = HALBSCHRIFTLICH[stufe - 1].max;
  if (!Number.isInteger(l) || !Number.isInteger(a) || l < 1 || l >= max || a < 1) return false;
  if (op === '−' && a <= b) return false;
  if (variante === 'plus' || variante === 'minus') {
    if (stufe === 1 && (a < 21 || a > 99 || b < 12 || b % 10 === 0)) return false;
    if (stufe === 2 && (a < 112 || a > 999 || b % 10 === 0 || b % 100 < 10)) return false;   // drei echte Schritte
    if (stufe <= 2 && !uebergang(a, b, op === '−')) return false;   // ohne Übergang zeigt es den Kniff nicht
    if (stufe === 4 && (a < 1000 || a % 10 !== 0 || b % 1000 === 0 || b < 1000 || (op === '−' && l < 1000))) return false;
  }
  if (variante === 'hilfsaufgabe' && (a < (stufe === 1 ? 21 : 201) || a > (stufe === 1 ? 99 : 999) || a % 10 === 0)) return false;
  if (variante === 'mal' && stufe === 3 && (a < 3 || a > 9 || b < 12 || b > 99 || b % 10 === 0)) return false;
  if (variante === 'mal' && stufe === 4 && (a < 3 || a > 9 || b < 1100 || b % 1000 === 0 || b % 100 !== 0)) return false;
  if (variante === 'geteilt' && (l < 12 || l > 99 || l % 10 === 0 || a > 999)) return false;
  // Hilfe 1 nennt Zahlen der Aufgabe und Teile: die Lösung darf nicht darunter sein.
  const hilfe1 = sage(halbschriftlichModul.rechenweg(x)[0]).replace(/(\d)\s(?=\d{3}\b)/g, '$1');
  return !hilfe1.match(/\d+/g)?.map(Number).includes(l);
}

// Die Schritte von a aus: [{ op, v }] und die Zwischenergebnisse.
export function schritte(x) {
  const { b, op, variante, stufe } = x;
  if (variante === 'hilfsaufgabe') return op === '+' ? [{ op: '+', v: x.rund }, { op: '−', v: x.k }] : [{ op: '−', v: x.rund }, { op: '+', v: x.k }];
  if (op === '+' || op === '−') return (stufe === 4 ? teile4(b) : teile(b)).map((v) => ({ op, v }));
  return [];
}

export const halbschriftlichModul = {
  art: 'halbschriftlich', stufen: HALBSCHRIFTLICH,

  loesungen(z, stufe, variante, n) {
    const raus = new Set();
    for (let i = 0; raus.size < n && i < n * 50; i++) { const x = ziehe(z, stufe, variante); if (x) raus.add(x.loesung); }
    const liste = [...raus], wiederholt = [];
    while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
    return [...liste, ...wiederholt];
  },

  aufgabe(z, l, stufe, variante) {
    const x = zuLoesung(z, l, stufe, variante);
    return x ? { art: 'halbschriftlich', ...x } : null;
  },

  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return Number.isFinite(n) && n === loesungVon(x);
  },

  rechenweg(x) {
    const { a, b, loesung: l, variante, op } = x;
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`halbschriftlich.weg.${form}.${i}`, { a, b, l, op, ...werte }));
    if (op === '·') {
      const t = x.stufe === 4 ? Math.floor(b / 1000) * 1000 : b - (b % 10), e = b - t;
      return weg('mal', { t, e, pt: a * t, pe: a * e });
    }
    if (op === ':') {
      const q = l, t = q - (q % 10), n1 = t * b, n2 = a - n1;
      return weg('geteilt', { n1, n2, q1: t, q2: q - t });
    }
    const s = schritte(x), zw = [];
    let w = a;
    for (const y of s) { const neu = y.op === '+' ? w + y.v : w - y.v; zw.push({ von: w, op: y.op, v: y.v, nach: neu }); w = neu; }
    if (variante === 'hilfsaufgabe') return weg('hilfsaufgabe', { rund: x.rund, k: x.k, zw });
    return weg('schritte', { zw, stellen: s.length, gross: x.stufe === 4 });
  },

  // Denkfehler: Übertrag vergessen (47 + 38 = 75), kleine von großer Ziffer (83 − 47 = 44), bei der Hilfsaufgabe in
  // die falsche Richtung ausgeglichen (47 + 29 = 78), beim Mal die Einer nicht mal genommen (7 · 34 = 214), beim
  // Geteilt den zweiten Teil vergessen (96 : 4 = 20).
  fehler(x) {
    const { a, b, op, loesung: l, variante } = x, h = (id) => meldung(`halbschriftlich.fehler.${id}`);
    const f = (art, wert) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art) });
    const stellen = [1, 10, 100, 1000, 10000, 100000];
    const liste = [];
    if (variante === 'hilfsaufgabe') liste.push(f('falsche_richtung', op === '+' ? a + x.rund + x.k : a - x.rund - x.k));
    else if (op === '+') liste.push(f('ohne_uebertrag', stellen.reduce((s, p) => s + ((ziffer(a, p) + ziffer(b, p)) % 10) * p, 0)));
    else if (op === '−') liste.push(f('kleiner_von_groesser', stellen.reduce((s, p) => s + Math.abs(ziffer(a, p) - ziffer(b, p)) * p, 0)));
    else if (op === '·') { const t = x.stufe === 4 ? Math.floor(b / 1000) * 1000 : b - (b % 10); liste.push(f('einer_vergessen', a * t + (b - t))); }
    else liste.push(f('teil_vergessen', l - (l % 10)));
    const gesehen = new Set([l]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  fallen(x) {
    return this.fehler(x).map((f) => f.art);
  },

  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  einfachste(stufe, variante) {
    const b = (a, bb, op, extra = {}) => { const x = { a, b: bb, op, ...extra }; return { art: 'halbschriftlich', stufe, variante, ...x, loesung: loesungVon(x) }; };
    const t = {
      1: { plus: b(25, 17, '+'), minus: b(42, 15, '−'), hilfsaufgabe: b(35, 19, '+', { rund: 20, k: 1 }) },
      2: { plus: b(245, 127, '+'), minus: b(432, 115, '−'), hilfsaufgabe: b(345, 199, '+', { rund: 200, k: 1 }) },
      3: { mal: b(3, 24, '·'), geteilt: b(48, 4, ':') },
      4: { plus: b(2500, 1700, '+'), minus: b(4200, 1500, '−'), mal: b(3, 1200, '·') },
    };
    return t[stufe]?.[variante] ?? null;
  },

  text(x) {
    return `${x.a} ${x.op} ${x.b}`;
  },

  darstellung(x) {
    return {
      anweisung: meldung(`halbschriftlich.anweisung.${x.variante === 'hilfsaufgabe' ? 'hilfsaufgabe' : 'schritte'}`),
      zeile: [{ zahl: x.a }, Z[x.op], { zahl: x.b }, GLEICH, { feld: 'zahl' }],
      bild: null,
      bildAlsHilfe: (x.op === '+' || x.op === '−') && x.stufe <= 2
        ? { typ: 'sprungstrich', start: x.a, schritte: schritte(x).map((y) => (y.op === '+' ? y.v : -y.v)), beschriftet: [x.a] } : null,
      eingabe: { art: 'ziffern', felder: ['zahl'] },
    };
  },
};
