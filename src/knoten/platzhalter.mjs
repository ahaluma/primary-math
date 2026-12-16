// Knoten „Gleichungen mit Platzhaltern“ (Art `platzhalter`): der fünfte vollständig umgesetzte Knoten
// (Entscheidung 75).
//
// Hauptvorgänger sind die Tausch-, Umkehr-, Nachbaraufgaben (Stufe 1 braucht deren Stufe 1). Stufe 2 braucht dazu
// Plus und Minus im Kopf Stufe 5, Stufe 3 das Einmaleins, Geteilt und Zahlen bis 1000. Vier Stufen wie im Wald. Wie
// jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text und
// darstellung (siehe src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// In der Rechenzeile fehlt eine Zahl, nicht das Ergebnis. Eine Variante ist die Stelle der Lücke, denn sie gibt den
// Rechenweg vor:
//   plus          3 + ☐ = 8, auch ☐ + 5 = 8         ergänzen: von 3 bis 8, über den Zehner in zwei Schritten
//   minus_weg     12 − ☐ = 5                         ergänzen: von 5 bis 12, was weggenommen wurde
//   minus_start   ☐ − 7 = 25                         rückwärts: was weggenommen wurde, kommt wieder dazu
//   gleich        8 + 4 = ☐ + 5, auch ☐ + 5 = 8 + 4  erst die Seite ohne Lücke ausrechnen, dann ergänzen (Entscheidung 76)
//   mal           6 · ☐ = 42, auch ☐ · 6 = 42        rückwärts mit Geteilt
//   geteilt_start ☐ : 6 = 7                          rückwärts mit Mal
//   geteilt_weg   42 : ☐ = 7                         welche Zahl mal 7 ergibt 42
//   mal_plus      3 · ☐ + 5 = 26                     zwei Schritte rückwärts: erst − 5, dann : 3
//   mal_minus     3 · ☐ − 4 = 17                     erst + 4, dann : 3
//   geteilt_plus  ☐ : 3 + 5 = 12                     erst − 5, dann · 3

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';
import { ohneUebertrag, kleinerVonGroesser } from './plusminus.mjs';

export const PLATZHALTER = [
  { klasse: 1, max: 20, varianten: ['plus', 'minus_weg', 'minus_start', 'gleich'] },
  { klasse: 2, max: 100, varianten: ['plus', 'minus_weg', 'minus_start', 'gleich'] },
  // Stufen 3 und 4 bleiben im Einmaleins, also bis 100 (Entscheidung 76)
  { klasse: 3, max: 100, varianten: ['mal', 'geteilt_start', 'geteilt_weg'] },
  { klasse: 4, max: 100, varianten: ['mal_plus', 'mal_minus', 'geteilt_plus'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GLEICH = zeichen('gleich'), FELD = { feld: 'zahl' };
const rund = (n) => n % 10 === 0;
const ganz = (n) => Number.isInteger(n);
const verschieden = (...zahlen) => new Set(zahlen).size === zahlen.length;   // keine zwei gleichen Zahlen in der Zeile

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, ziehe) {
  const menge = new Set();
  for (let i = 0; menge.size < n && i < n * 50; i++) menge.add(ziehe());
  const liste = z.mische([...menge]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl([...menge]));
  return [...liste, ...wiederholt];
}

// Versucht bau() einige Male, bis eine Aufgabe passt.
const versuche = (bau, n = 60) => { for (let i = 0; i < n; i++) { const x = bau(); if (x) return x; } return null; };

// Ergänzen von u bis o, wie im Schulbuch: über den Zehner in zwei Schritten (7 → 10 → 13), sonst in einem.
// Bei plus ist u die Zahl, die da ist, o das Ergebnis. Bei minus_weg ist u das Ergebnis, o die Startzahl.
export function ergaenzen(x) {
  const [u, o] = x.variante === 'plus' ? [x.a, x.c] : [x.c, x.a];
  const zehner = (Math.floor(u / 10) + 1) * 10;
  return u % 10 !== 0 && zehner < o ? { u, o, zehner, erster: zehner - u, zweiter: o - zehner } : { u, o };
}

// Rückwärts in zwei Schritten (Stufe 4): Zwischenergebnis und was damit noch zu tun ist.
//   mal_plus     a · ☐ + b = c   → c − b = z, z : a
//   mal_minus    a · ☐ − b = c   → c + b = z, z : a
//   geteilt_plus ☐ : a + b = c   → c − b = z, z · a
export function rueckwaerts({ variante, a, b, c }) {
  const z = variante === 'mal_minus' ? c + b : c - b;
  return { z, geteilt: variante === 'geteilt_plus' };
}

// ---------- Das Modul ----------
export const platzhalterModul = {
  art: 'platzhalter', stufen: PLATZHALTER,

  // Lösung zuerst: die Zahl, die in die Lücke gehört.
  //   Stufe 1: plus 2 bis 15, minus_weg 2 bis 9, minus_start 5 bis 20, nie 10 (keine 10 in der Zeile)
  //   Stufe 2: plus und minus_weg 3 bis 59 (Ergänzen über den Zehner), minus_start 21 bis 99
  //   Stufe 3: mal und geteilt_weg 2 bis 9, geteilt_start ein Produkt des Einmaleins
  //   Stufe 4: mal_plus und mal_minus 3 bis 9 (nur Einmaleins), geteilt_plus ein Produkt des Einmaleins
  //   gleich:  Stufe 1 2 bis 15 ohne 10, Stufe 2 3 bis 79
  loesungen(z, stufe, variante, n) {
    const produkt = () => z.zahl(2, 9) * z.zahl(2, 9);
    const ohneZehn = (von, bis) => () => { const n = z.zahl(von, bis - 1); return n >= 10 ? n + 1 : n; };   // + 10 ist kein Ergänzen
    const ziehe = {
      plus: stufe === 1 ? ohneZehn(2, 15) : () => z.zahl(3, 59),
      minus_weg: () => (stufe === 1 ? z.zahl(2, 9) : z.zahl(3, 59)),
      minus_start: stufe === 1 ? ohneZehn(5, 20) : () => z.zahl(21, 99),
      mal: () => z.zahl(2, 9),
      geteilt_start: produkt,
      geteilt_weg: () => z.zahl(2, 9),
      mal_plus: () => z.zahl(3, 9),
      mal_minus: () => z.zahl(3, 9),
      geteilt_plus: produkt,
      gleich: stufe === 1 ? ohneZehn(2, 15) : () => z.zahl(3, 79),
    }[variante];
    if (!ziehe) throw new Error(`Unbekannte Variante ${variante}`);
    return verschiedene(z, n, ziehe);
  },

  // Rückwärts aus der Lösung x. Gibt null, wenn um x keine passende Aufgabe liegt.
  // Felder: a und b die Zahlen links (die Lücke steht für eine davon), c rechts, vorne: die Lücke steht vorn.
  aufgabe(z, x, stufe, variante) {
    const basis = { art: 'platzhalter', stufe, variante, loesung: x };
    switch (variante) {
      case 'plus': return versuche(() => {
        // a + ☐ = c oder ☐ + a = c. Keine 10 in der Zeile, keine zwei gleichen Zahlen.
        if (stufe === 1) {
          const a = z.zahl(2, 18), c = a + x;
          return c <= 20 && a !== x && a !== 10 && c !== 10 ? { ...basis, a, c, vorne: z.zahl(0, 1) === 1 } : null;
        }
        // bis 100: beide Zahlen mit Einern, ergänzen geht über den Zehner (47 + ☐ = 63)
        const a = z.zahl(11, 89), c = a + x;
        return c <= 99 && !rund(a) && !rund(c) && c % 10 < a % 10 && a !== x ? { ...basis, a, c, vorne: z.zahl(0, 1) === 1 } : null;
      });
      case 'minus_weg': return versuche(() => {
        // a − ☐ = c
        if (stufe === 1) {
          const c = z.zahl(2, 18), a = c + x;
          return a <= 20 && c !== x && a !== 10 && c !== 10 ? { ...basis, a, c } : null;
        }
        const c = z.zahl(11, 89), a = c + x;
        return a <= 99 && !rund(a) && !rund(c) && a % 10 < c % 10 && c !== x ? { ...basis, a, c } : null;
      });
      case 'minus_start': return versuche(() => {
        // ☐ − b = c. Bis 100 eine einstellige Zahl über den Zehner zurück: ☐ − 7 = 25.
        if (stufe === 1) {
          const b = z.zahl(2, 9), c = x - b;
          return c >= 2 && c !== b && b !== 10 && c !== 10 ? { ...basis, b, c } : null;
        }
        const b = z.zahl(3, 9), c = x - b;
        return c >= 11 && !rund(c) && !rund(x) && c % 10 + b > 10 ? { ...basis, b, c } : null;
      });
      case 'mal': return versuche(() => {
        // a · ☐ = c oder ☐ · a = c, kein mal 1 und mal 10, keine Quadratzahl (a = x)
        const a = z.zahl(2, 9);
        return a !== x ? { ...basis, a, c: a * x, vorne: z.zahl(0, 1) === 1 } : null;
      });
      case 'geteilt_start': return versuche(() => {
        // ☐ : b = c
        const b = z.zahl(2, 9), c = x / b;
        return ganz(c) && c >= 2 && c <= 9 && c !== b ? { ...basis, b, c } : null;
      });
      case 'geteilt_weg': return versuche(() => {
        // a : ☐ = c
        const c = z.zahl(2, 9);
        return c !== x ? { ...basis, a: c * x, c } : null;
      });
      case 'mal_plus': case 'mal_minus': return versuche(() => {
        // a · ☐ ± b = c, b ab 2 und keine 10
        const a = z.zahl(2, 9), b = z.zahl(2, 20), p = a * x;
        const c = variante === 'mal_plus' ? p + b : p - b;
        return c >= 2 && c <= 100 && b !== 10 && verschieden(a, b, c, x) ? { ...basis, a, b, c } : null;
      });
      case 'geteilt_plus': return versuche(() => {
        // ☐ : a + b = c
        const a = z.zahl(2, 9), q = x / a, b = z.zahl(2, 20);
        return ganz(q) && q >= 2 && q <= 9 && q !== a && b !== 10 && verschieden(a, b, q + b, x) ? { ...basis, a, b, c: q + b } : null;
      });
      case 'gleich': return versuche(() => {
        // a + b = ☐ + d oder ☐ + d = a + b. Die Seite ohne Lücke ist ausgerechnet s = a + b, dann ☐ = s − d.
        // d nie gleich a oder b, sonst ist es nur eine Tauschaufgabe. Bis 20 keine 10 in der Zeile, keine zwei gleichen
        // Zahlen. Bis 100 ist d ein Zehner, damit der zweite Schritt im Kopf geht (63 − 30), a und b ohne Zehner.
        const vorne = z.zahl(0, 1) === 1;
        if (stufe === 1) {
          const d = z.zahl(2, 18), s = d + x, a = z.zahl(2, s - 2), b = s - a;
          return s <= 20 && ![a, b, d].includes(10) && verschieden(a, b, d, x) ? { ...basis, a, b, d, vorne } : null;
        }
        const d = z.zahl(2, 9) * 10, s = d + x, a = z.zahl(11, s - 3), b = s - a;
        return s <= 99 && b >= 3 && !rund(a) && !rund(b) && !rund(s) && verschieden(a, b, d, x) ? { ...basis, a, b, d, vorne } : null;
      });
      default: return null;
    }
  },

  // Der Prüfer setzt die Antwort in die Lücke und rechnet nach.
  istRichtig(x, antwort) {
    const n = zahl(antwort);
    if (!Number.isFinite(n)) return false;
    const { a, b, c } = x;
    switch (x.variante) {
      case 'plus': return a + n === c;
      case 'minus_weg': return a - n === c;
      case 'minus_start': return n - b === c;
      case 'mal': return a * n === c;
      case 'geteilt_start': return n / b === c;
      case 'geteilt_weg': return n !== 0 && a / n === c;
      case 'mal_plus': return a * n + b === c;
      case 'mal_minus': return a * n - b === c;
      case 'geteilt_plus': return n / a + b === c;
      case 'gleich': return n + x.d === a + b;
      default: return false;
    }
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  rechenweg(x) {
    const v = x.variante, w = { ...x, x: x.loesung };
    const weg = (form, werte = {}) => [1, 2, 3].map((i) => meldung(`platzhalter.weg.${form}.${i}`, { ...w, ...werte }));
    if (v === 'plus' || v === 'minus_weg') {
      const e = ergaenzen(x), schritte = e.zehner ? 'ergaenzen_zehner' : 'ergaenzen';
      return [meldung(`platzhalter.weg.${v}.1`, w), ...weg(schritte, e).slice(1)];
    }
    if (v === 'minus_start') {
      if (x.stufe === 1) return weg('minus_start');
      const zehner = (Math.floor(x.c / 10) + 1) * 10;
      return weg('minus_start_zehner', { zehner, erster: zehner - x.c, zweiter: x.loesung - zehner });
    }
    if (['mal_plus', 'mal_minus', 'geteilt_plus'].includes(v)) return weg('zwei', { ...rueckwaerts(x), plus: v !== 'mal_minus' });
    if (v === 'gleich') return weg('gleich', { s: x.a + x.b });
    return weg(v);
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  fehler(x) {
    const { a, b, c, loesung: l, stufe } = x, h = (id, werte) => meldung(`platzhalter.fehler.${id}`, werte);
    const f = (art, wert, werte) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art, werte) });
    const liste = [];
    switch (x.variante) {
      case 'plus':
        // 3 + ☐ = 8 → 11: „=“ als „rechne aus“ gelesen. 47 + ☐ = 63 → 24: 63 − 47 Stelle für Stelle, klein von groß.
        liste.push(f('gleichheitszeichen', a + c));
        if (stufe === 2) liste.push(f('kleiner_von_groesser', kleinerVonGroesser(c, a)));
        break;
      case 'minus_weg':
        if (stufe === 2) liste.push(f('kleiner_von_groesser', kleinerVonGroesser(a, c)));
        break;
      case 'minus_start':
        // ☐ − 4 = 9 → 5: mit dem Minus aus der Zeile gerechnet statt rückwärts. ☐ − 7 = 25 → 22: Übertrag vergessen.
        liste.push(f('umkehr_falsch', c - b, { geteilt: false }));
        if (stufe === 2) liste.push(f('ohne_uebertrag', ohneUebertrag(c, b)));
        break;
      case 'mal': liste.push(f('rechenzeichen', c - a, { rueckwaerts: true })); break;           // 6 · ☐ = 42 → 36
      case 'geteilt_weg': liste.push(f('rechenzeichen', a - c, { rueckwaerts: false })); break;  // 42 : ☐ = 7 → 35
      case 'gleich':
        // 8 + 4 = ☐ + 5 → 12: das Ergebnis der linken Seite in die Lücke. → 17: mit allen Zahlen gerechnet.
        liste.push(f('gleichheitszeichen', a + b), f('gleichheitszeichen', a + b + x.d));
        break;
      case 'geteilt_start': liste.push(f('umkehr_falsch', c / b, { geteilt: true })); break;   // ☐ : 2 = 8 → 4
      default: {
        // 3 · ☐ + 5 = 26 → 21: nur den ersten Schritt gerechnet. → 31 : 3: rückwärts das Zeichen nicht umgedreht.
        const { z, geteilt } = rueckwaerts(x), falsch = x.variante === 'mal_minus' ? c - b : c + b;
        liste.push(f('zwischenergebnis', z, { geteilt }), f('nicht_umgedreht', geteilt ? falsch * a : falsch / a));
      }
    }
    // Eins daneben nur bis 20, wo das Kind ergänzt, indem es zählt (Entscheidung 70)
    if (stufe === 1 && (x.variante === 'plus' || x.variante === 'minus_weg')) liste.push(f('um_eins', l + 1), f('um_eins', l - 1));
    const gesehen = new Set([l]);
    return liste.filter((y) => ganz(y.wert) && y.wert >= 1 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  // Fallen (Entscheidungen 61 und 62), nur wo die falsche Antwort im Zahlenraum der Stufe liegt und Kinder den Fehler
  // dort wirklich machen.
  fallen(x) {
    const max = PLATZHALTER[x.stufe - 1].max;
    const FALLEN = ['gleichheitszeichen', 'kleiner_von_groesser', 'umkehr_falsch', 'ohne_uebertrag', 'zwischenergebnis'];
    return [...new Set(this.fehler(x).filter((f) => FALLEN.includes(f.art) && f.wert <= max).map((f) => f.art))];
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt.
  einfachste(stufe, variante) {
    const b = (felder) => ({ art: 'platzhalter', stufe, variante, ...felder });
    const tabelle = {
      1: { plus: b({ a: 3, c: 8, vorne: false, loesung: 5 }), minus_weg: b({ a: 8, c: 5, loesung: 3 }), minus_start: b({ b: 3, c: 5, loesung: 8 }),
        gleich: b({ a: 4, b: 3, d: 5, vorne: false, loesung: 2 }) },
      // über den Zehner: 47 + ☐ = 52 ergänzt in zwei Schritten, ☐ − 7 = 25 wie im Bildungsplan
      2: { plus: b({ a: 47, c: 52, vorne: false, loesung: 5 }), minus_weg: b({ a: 52, c: 47, loesung: 5 }), minus_start: b({ b: 7, c: 25, loesung: 32 }),
        gleich: b({ a: 26, b: 15, d: 30, vorne: false, loesung: 11 }) },
      3: { mal: b({ a: 2, c: 6, vorne: false, loesung: 3 }), geteilt_start: b({ b: 2, c: 3, loesung: 6 }), geteilt_weg: b({ a: 6, c: 2, loesung: 3 }) },
      4: { mal_plus: b({ a: 2, b: 3, c: 11, loesung: 4 }), mal_minus: b({ a: 2, b: 3, c: 7, loesung: 5 }), geteilt_plus: b({ a: 2, b: 3, c: 7, loesung: 8 }) },
    };
    return tabelle[stufe]?.[variante] ?? null;
  },

  // Kennung der Frage, sprachneutral: die Rechenzeile mit ? für die Lücke. Wo die Lücke nur die Seite tauscht
  // (☐ + 3 = 8 und 3 + ☐ = 8), ist es dieselbe Frage: So kommt auch das Beispiel nie gespiegelt in den Stapel.
  text(x) {
    const { a, b, c } = x;
    switch (x.variante) {
      case 'plus': return `${a} + ? = ${c}`;
      case 'minus_weg': return `${a} - ? = ${c}`;
      case 'minus_start': return `? - ${b} = ${c}`;
      case 'mal': return `${a} * ? = ${c}`;
      case 'geteilt_start': return `? : ${b} = ${c}`;
      case 'geteilt_weg': return `${a} : ? = ${c}`;
      case 'mal_plus': return `${a} * ? + ${b} = ${c}`;
      case 'mal_minus': return `${a} * ? - ${b} = ${c}`;
      case 'geteilt_plus': return `? : ${a} + ${b} = ${c}`;
      case 'gleich': return `${a} + ${b} = ? + ${x.d}`;
      default: return '';
    }
  },

  // Darstellung hochkant, ohne Bild in der Frage. Hilfebilder (mit Hilfe 2):
  //   bis 20  Ergänzen im Zehner- oder Zwanzigerfeld: die Zahl, von der aus ergänzt wird, blau, der Punkt, bis zu
  //           dem ergänzt wird, eingekreist (ziel). ☐ − b = c: c blau, b rot dazu, so wie beim Zurücklegen.
  //   bis 100 der Rechenstrich mit Sprüngen: Ergänzen bis zum Zehner und weiter, beschriftet nur die Zahlen der Zeile.
  //   gleich  die Seite ohne Lücke im Feld: a blau, b rot dazu (bis 20 Zehner- oder Zwanzigerfeld, bis 100 Hunderterfeld).
  //   Mal und Geteilt das Punktefeld der Mal-Aufgabe, mit der man rückwärts rechnet (Entscheidung 76).
  darstellung(x) {
    const { a, b, c, stufe } = x, z = (n) => ({ zahl: n });
    const op = (k) => zeichen(k);
    const zeile = {
      plus: () => (x.vorne ? [FELD, op('plus'), z(a), GLEICH, z(c)] : [z(a), op('plus'), FELD, GLEICH, z(c)]),
      minus_weg: () => [z(a), op('minus'), FELD, GLEICH, z(c)],
      minus_start: () => [FELD, op('minus'), z(b), GLEICH, z(c)],
      mal: () => (x.vorne ? [FELD, op('mal'), z(a), GLEICH, z(c)] : [z(a), op('mal'), FELD, GLEICH, z(c)]),
      geteilt_start: () => [FELD, op('geteilt'), z(b), GLEICH, z(c)],
      geteilt_weg: () => [z(a), op('geteilt'), FELD, GLEICH, z(c)],
      mal_plus: () => [z(a), op('mal'), FELD, op('plus'), z(b), GLEICH, z(c)],
      mal_minus: () => [z(a), op('mal'), FELD, op('minus'), z(b), GLEICH, z(c)],
      geteilt_plus: () => [FELD, op('geteilt'), z(a), op('plus'), z(b), GLEICH, z(c)],
      gleich: () => (x.vorne ? [FELD, op('plus'), z(x.d), GLEICH, z(a), op('plus'), z(b)] : [z(a), op('plus'), z(b), GLEICH, FELD, op('plus'), z(x.d)]),
    }[x.variante]();
    let bildAlsHilfe = null;
    if (x.variante === 'plus' || x.variante === 'minus_weg') {
      const e = ergaenzen(x);
      if (stufe === 1) {
        const groesse = e.o <= 10 ? 10 : 20;
        // ziel kreist den Punkt ein, bis zu dem ergänzt wird
        bildAlsHilfe = { typ: groesse === 10 ? 'zehnerfeld' : 'zwanzigerfeld', da: e.u, leer: groesse - e.u, ziel: e.o - 1 };
      } else bildAlsHilfe = { typ: 'sprungstrich', start: e.u, schritte: e.zehner ? [e.erster, e.zweiter] : [e.o - e.u], beschriftet: [e.u, e.o] };
    }
    if (x.variante === 'minus_start') {
      if (stufe === 1) {
        const groesse = x.loesung <= 10 ? 10 : 20;
        bildAlsHilfe = { typ: groesse === 10 ? 'zehnerfeld' : 'zwanzigerfeld', da: c, dazu: b, leer: groesse - x.loesung };
      } else {
        const zehner = (Math.floor(c / 10) + 1) * 10;
        bildAlsHilfe = { typ: 'sprungstrich', start: c, schritte: [zehner - c, x.loesung - zehner], beschriftet: [c] };
      }
    }
    if (x.variante === 'gleich') {
      // Die Seite ohne Lücke als Material: a blau, b rot dazu
      const s = a + x.b, typ = stufe === 1 ? (s <= 10 ? 'zehnerfeld' : 'zwanzigerfeld') : 'hunderterfeld';
      bildAlsHilfe = { typ, da: a, dazu: x.b, leer: (typ === 'zehnerfeld' ? 10 : typ === 'zwanzigerfeld' ? 20 : 100) - s };
    }
    // Mal und Geteilt: das Punktefeld der Mal-Aufgabe, die rückwärts zur Lücke führt (Reihen · Spalten)
    const feld = (reihen, spalten) => { bildAlsHilfe = { typ: 'punktefeld', reihen, spalten }; };
    const l = x.loesung;
    if (x.variante === 'mal') x.vorne ? feld(l, a) : feld(a, l);   // a · ☐ = c: a Reihen zu je ☐
    if (x.variante === 'geteilt_start') feld(c, b);                 // ☐ : b = c: c Reihen zu je b
    if (x.variante === 'geteilt_weg') feld(c, l);                   // a : ☐ = c: a Punkte in c Reihen
    if (x.variante === 'mal_plus' || x.variante === 'mal_minus') feld(a, l);
    if (x.variante === 'geteilt_plus') feld(l / a, a);
    return { anweisung: meldung('platzhalter.anweisung'), zeile, bild: null, bildAlsHilfe, eingabe: { art: 'ziffern', felder: ['zahl'] } };
  },
};
