// Knoten „Plus und Minus im Kopf“ (Art `plusminus`): der dritte vollständig umgesetzte Knoten (Entscheidung 71).
//
// Vorgänger sind „Zerlegen und Ergänzen“ (Stufe 1, 3, 5, 6) und „Zahlen darstellen und ordnen“ (Stufe 4, 6, 7).
// Sieben Stufen von „bis 10“ (Klasse 1) bis „Tausender plus und minus“ (Klasse 4). Wie jedes Modul liefert er
// loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text und darstellung (siehe
// src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// Jede Aufgabe ist „a + b = ☐“ oder „a − b = ☐“. Eine Variante ist ein Rechenweg:
//   plus, minus            6 + 3, 8 − 3            bis 10 im Zehnerfeld legen
//   plus_einer, minus_einer   13 + 4, 34 + 5, 38 − 5   erst die Einer, die Zehner bleiben (Analogie zu 3 + 4)
//   zehner                 34 + 20, 78 − 40         erst die Zehner, die Einer bleiben
//   plus_uebergang, minus_uebergang   8 + 5, 47 + 8, 380 + 40, 7800 + 400, 53 − 8, 403 − 6 …
//                          in zwei Schritten über den Zehner, Hunderter, Tausender oder Zehntausender
//   analog                 30 + 40 wie 3 + 4, 80 + 50 wie 8 + 5, 45 000 + 8000 wie 45 + 8   mit Zehnern,
//                          Hundertern, Tausendern rechnen wie mit Einern
//
// Aufgaben mit + 1 oder − 1 (bei den Zehnern + 10) kommen nur, wo es nicht anders geht: Sie zeigen den Kniff der
// Stufe nicht (Entscheidung 72).

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const PLUSMINUS = [
  { klasse: 1, max: 10, varianten: ['plus', 'minus'] },
  { klasse: 1, max: 20, varianten: ['plus_einer', 'minus_einer'] },
  { klasse: 1, max: 20, varianten: ['plus_uebergang', 'minus_uebergang'] },
  { klasse: 2, max: 100, varianten: ['plus_einer', 'minus_einer', 'zehner', 'analog'] },
  { klasse: 2, max: 100, varianten: ['plus_uebergang', 'minus_uebergang'] },
  { klasse: 3, max: 1000, varianten: ['analog', 'plus_uebergang', 'minus_uebergang'] },
  { klasse: 4, max: 100000, varianten: ['analog', 'plus_uebergang', 'minus_uebergang'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GLEICH = zeichen('gleich');
const ohneNullen = (n) => String(n).replace(/0/g, '');
// Bis 20 zählen viele Kinder noch: Nur dort ist „eins daneben“ ein erkennbarer Zählfehler (Entscheidung 70).
const GEZAEHLT = [1, 2, 3];
// „Stellen vermischt“ (34 + 5 = 84) ist erst ab Stufe 4 eine Falle: Bis 20 käme „Fehler finden“ mit 11 + 6 = 71,
// einer Zahl, die ein Kind in Klasse 1 nicht schreibt (Entscheidung 72). Erkannt wird der Fehler trotzdem.
const STELLEN_FALLE_AB = 4;

export const ergebnis = ({ a, b, minus }) => (minus ? a - b : a + b);

// Ziffern von rechts: 407 → [7, 0, 4]
const ziffern = (n) => String(n).split('').reverse().map(Number);
const ausZiffern = (zs) => zs.reduce((s, d, i) => s + d * 10 ** i, 0);
const stellenweise = (a, b, f) => {
  const x = ziffern(a), y = ziffern(b), n = Math.max(x.length, y.length);
  return ausZiffern(Array.from({ length: n }, (_, i) => f(x[i] ?? 0, y[i] ?? 0)));
};
// Der Denkfehler „Übertrag vergessen“: jede Stelle für sich addiert, der Zehner fällt weg (47 + 8 = 45).
export const ohneUebertrag = (a, b) => stellenweise(a, b, (x, y) => (x + y) % 10);
// Der Denkfehler „kleiner von größer“: an jeder Stelle die kleinere Ziffer von der größeren (53 − 8 = 55).
export const kleinerVonGroesser = (a, b) => stellenweise(a, b, (x, y) => Math.abs(x - y));

// Übergang in zwei Schritten, wie im Schulbuch: erst bis zur Stufenzahl, dann weiter. p ist die größte Stufenzahl,
// über die die Rechnung geht: 47 + 8 über den Zehner 50, 397 + 5 und 380 + 40 über den Hunderter 400,
// 39 700 + 600 über den Zehntausender 40 000. Liefert { p, zwischen, erster, zweiter } oder null ohne Übergang.
export function uebergang({ a, b, minus }) {
  const c = ergebnis({ a, b, minus });
  let p = null;
  for (let q = 10; q <= Math.max(a, c); q *= 10) if (Math.floor(a / q) !== Math.floor(c / q)) p = q;
  if (!p || a % p === 0) return null;
  const zwischen = minus ? Math.floor(a / p) * p : (Math.floor(a / p) + 1) * p;
  const erster = Math.abs(zwischen - a), zweiter = b - erster;
  return zweiter >= 1 ? { p, zwischen, erster, zweiter } : null;
}

// analog: die Stufenzahl, mit der gerechnet wird, und die kleine Aufgabe dazu (80 + 50 → 10, 8 + 5 = 13)
export function analogie({ a, b, minus }) {
  const c = ergebnis({ a, b, minus });
  let k = 1;
  while ([a, b, c].every((n) => n % (k * 10) === 0)) k *= 10;
  return { k, x: a / k, y: b / k, w: c / k };
}

// Eine Lösung mit Null wie 402 oder 30 200 lockt dazu, die Null wegzulassen.
const nullFalle = (l) => l >= 10 && String(l).includes('0');

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, ziehe) {
  const menge = new Set();
  for (let i = 0; menge.size < n && i < n * 50; i++) menge.add(ziehe());
  const liste = z.mische([...menge]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl([...menge]));
  return [...liste, ...wiederholt];
}

// Hilfebild der Analogie: die erste Zahl als Stangen oder Platten in Blau, was dazukommt in Rot, was weggeht
// durchgestrichen, wie beim Zehnerfeld. 80 + 50: 8 Stangen und 5 Stangen; 130 − 60: 7 Stangen und 6 weggenommene.
function material(x) {
  const { k } = analogie(x), s = k === 100 ? 'H' : 'Z', { a, b, minus, loesung: c } = x;
  return minus
    ? { typ: 'stellenmaterial', da: c, weg: b, stellen: [{ k: s, z: c / k }, { k: s, z: b / k, teil: 'weg' }] }
    : { typ: 'stellenmaterial', da: a, dazu: b, stellen: [{ k: s, z: a / k }, { k: s, z: b / k, teil: 'dazu' }] };
}

// ---------- Das Modul ----------
export const plusminusModul = {
  art: 'plusminus', stufen: PLUSMINUS,

  // Lösung zuerst. Beim Übergang ab 100 hat etwa die Hälfte der Lösungen (Plus) eine Null im Innern (402, 40 300),
  // damit die vergessene Null vorkommen kann.
  loesungen(z, stufe, variante, n) {
    const mitEinern = (a, b, max = 9) => { let x; do x = z.zahl(a, b); while (x % 10 === 0 || x % 10 > max); return x; };
    const ziehe = {
      // Lösungen, bei denen mehr als + 1 oder − 1 möglich ist: 1 + 1 und 9 − 8 … nicht (Entscheidung 72)
      plus: () => z.zahl(3, 10),
      minus: () => z.zahl(1, 8),
      // Die Einer der Lösung reichen für beide Zahlen: 13 + 4 = 17, nicht 10 + 7
      plus_einer: () => (stufe === 2 ? z.zahl(13, 19) : z.zahl(2, 9) * 10 + z.zahl(3, 9)),
      minus_einer: () => (stufe === 2 ? z.zahl(11, 17) : mitEinern(21, 97, 7)),
      // mit Einern: 34 + 20. Reine Zehner (30 + 40) sind Analogieaufgaben.
      zehner: () => mitEinern(11, 99),
      plus_uebergang: () => ({
        3: () => z.zahl(11, 18),
        5: () => mitEinern(21, 98, 8),
        // über den Hunderter: 380 + 40 = 420 oder 397 + 5 = 402 (Null im Innern)
        6: () => z.zahl(2, 9) * 100 + (z.zahl(0, 1) ? z.zahl(1, 8) * 10 : z.zahl(1, 8)),
        // über den Tausender: 7800 + 400 = 8200, oder über den Zehntausender: 39 700 + 600 = 40 300
        7: () => (z.zahl(0, 1) ? z.zahl(2, 99) : z.zahl(1, 9) * 10) * 1000 + z.zahl(1, 8) * 100,
      })[stufe](),
      minus_uebergang: () => ({
        3: () => z.zahl(2, 9),
        5: () => z.zahl(1, 8) * 10 + z.zahl(2, 9),
        // unter den Hunderter: 420 − 50 = 370 oder 403 − 6 = 397
        6: () => z.zahl(1, 8) * 100 + (z.zahl(0, 1) ? z.zahl(2, 9) * 10 : z.zahl(92, 99)),
        // unter den Tausender: 8200 − 400 = 7800, oder unter den Zehntausender: 40 300 − 600 = 39 700
        7: () => (z.zahl(0, 1) ? z.zahl(1, 98) * 1000 + z.zahl(2, 9) * 100 : z.zahl(1, 9) * 10000 - 1000 + z.zahl(2, 9) * 100),
      })[stufe](),
      // Stufe 4: Zehner bis 100 (70 = 30 + 40 wie 7 = 3 + 4)
      // Stufe 6: Zehner über den Hunderter (130 = 80 + 50, 70 = 130 − 60) oder Hunderter (700 = 300 + 400)
      // Stufe 7: Tausender (53 000 = 45 000 + 8000, 7000 = 13 000 − 6000)
      analog: () => (stufe === 4 ? z.zahl(3, 10) * 10
        : stufe === 6 ? z.wahl([() => z.zahl(11, 18) * 10, () => z.zahl(2, 9) * 10, () => z.zahl(2, 9) * 100])()
        : z.zahl(2, 98) * 1000),
    }[variante];
    if (!ziehe) throw new Error(`Unbekannte Variante ${variante}`);
    return verschiedene(z, n, ziehe);
  },

  // Rückwärts aus der Lösung c: a und b werden um c herum gewählt. Bei zehner und analog entscheidet die Lösung
  // oder der Zufall, ob Plus oder Minus kommt.
  aufgabe(z, c, stufe, variante) {
    const max = PLUSMINUS[stufe - 1].max, basis = { art: 'plusminus', stufe, variante, loesung: c };
    const plus = (b) => (b >= 1 && c - b >= 1 ? { ...basis, a: c - b, b, minus: false } : null);
    const minus = (b) => (b >= 1 && c + b <= max ? { ...basis, a: c + b, b, minus: true } : null);
    const pruefe = (x, ok) => (x && ok(x) ? x : null);
    const e = c % 10, zc = Math.floor(c / 10);
    // eine Zahl von 1 bis n, die 1 nur, wenn es nicht anders geht (Entscheidung 72)
    const ohneEins = (n) => z.zahl(n >= 2 ? 2 : 1, n);
    switch (variante) {
      case 'plus': return plus(ohneEins(c - 1));
      case 'minus': return minus(ohneEins(10 - c));
      // 13 + 4: Die Einer von a sind mindestens 1, die Einer bleiben unter 10
      case 'plus_einer': return e >= 2 ? plus(ohneEins(e - 1)) : null;
      case 'minus_einer': return e >= 1 && e <= 8 ? minus(ohneEins(9 - e)) : null;
      case 'zehner': {
        // + 10 und − 10 nur, wenn es nicht anders geht: 34 + 20 lieber als 44 + 10
        const moeglich = [];
        if (zc >= 3) moeglich.push(() => plus(ohneEins(zc - 1) * 10));
        if (zc <= 7) moeglich.push(() => minus(ohneEins(9 - zc) * 10));
        return moeglich.length ? z.wahl(moeglich)() : null;
      }
      case 'plus_uebergang': {
        // Ziel: der zweite Schritt nach der Stufenzahl. Bis 100: b einstellig, die Einer von a + b gehen über 10.
        if (stufe === 3 || stufe === 5) return pruefe(plus(z.zahl(Math.max(2, e + 1), 9)), (x) => x.a % 10 !== 0 && (stufe === 5 ? x.a >= 11 : x.a <= 9));
        if (stufe === 6) return c % 10 ? pruefe(plus(z.zahl(c % 100 + 1, 9)), (x) => uebergang(x)?.p === 100)
          : pruefe(plus(z.zahl((c % 100) / 10 + 1, 9) * 10), (x) => uebergang(x)?.p === 100);
        return pruefe(plus(z.zahl((c % 1000) / 100 + 1, 9) * 100), (x) => uebergang(x)?.p >= 1000);
      }
      case 'minus_uebergang': {
        if (stufe === 3) return minus(z.zahl(Math.max(2, 11 - c), 9));
        if (stufe === 5) return pruefe(minus(z.zahl(11 - e, 9)), (x) => uebergang(x)?.p === 10);
        if (stufe === 6) return c % 10 ? pruefe(minus(z.zahl(101 - (c % 100), 9)), (x) => uebergang(x)?.p === 100)
          : pruefe(minus(z.zahl(11 - (c % 100) / 10, 9) * 10), (x) => uebergang(x)?.p === 100);
        return pruefe(minus(z.zahl(11 - (c % 1000) / 100, 9) * 100), (x) => uebergang(x)?.p >= 1000);
      }
      case 'analog': {
        // kleine Aufgabe x ± y = w mit einstelligem y, dann mal k
        const k = stufe === 6 && c % 100 === 0 ? 100 : stufe === 6 || stufe === 4 ? 10 : 1000, w = c / k;
        // Stufe 4: bis 100 ohne Übergang, 30 + 40 oder 70 − 40
        if (stufe === 4) {
          const moeglich = [];
          if (w >= 3) moeglich.push(() => plus(ohneEins(w - 1) * 10));
          if (w <= 8) moeglich.push(() => minus(ohneEins(10 - w) * 10));
          return z.wahl(moeglich)();
        }
        if (k === 100) return z.zahl(0, 1) && w <= 8 ? minus(z.zahl(1, 9 - w) * 100) : plus(z.zahl(1, w - 1) * 100);
        if (k === 10) return w >= 11 ? pruefe(plus(z.zahl(w - 9, 9) * 10), (x) => x.a < 100)
          : minus(z.zahl(11 - w, 9) * 10);
        const y = z.zahl(2, 9) * 1000, [erst, dann] = z.mische([plus, minus]);
        return pruefe(erst(y), (x) => x.a >= 1000) ?? pruefe(dann(y), (x) => x.a >= 1000);
      }
      default: return null;
    }
  },

  // Der Prüfer rechnet nach: a ± b = Antwort.
  istRichtig(a, antwort) {
    return zahl(antwort) === ergebnis(a);
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  rechenweg(x) {
    const { a, b, minus, loesung: c } = x;
    const weg = (v, werte) => [1, 2, 3].map((i) => meldung(`plusminus.weg.${v}.${i}`, { a, b, c, minus, ...werte }));
    switch (x.variante) {
      case 'plus': case 'minus': return weg(x.variante);
      case 'plus_einer': case 'minus_einer': return weg(x.variante, { ae: a % 10, ce: c % 10, z: a - (a % 10) });
      case 'zehner': return weg('zehner', { az: Math.floor(a / 10), bz: b / 10, cz: Math.floor(c / 10), ce: a % 10 });
      case 'analog': return weg('analog', analogie(x));
      default: return weg(x.variante, { ...uebergang(x), bisZehn: x.stufe === 3 });
    }
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  fehler(x) {
    const { a, b, minus, loesung: c } = x, h = (id, werte) => meldung(`plusminus.fehler.${id}`, werte);
    const f = (art, wert, werte) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art, werte) });
    const u = uebergang(x), liste = [];
    if (x.variante.endsWith('uebergang') && u) {
      if (minus) liste.push(f('kleiner_von_groesser', kleinerVonGroesser(a, b)));
      else liste.push(f('ohne_uebertrag', ohneUebertrag(a, b), { p: u.p }));
    }
    // 34 + 5 = 84: die Einer zu den Zehnern gezählt; 34 + 20 = 36: die Zehner zu den Einern
    if (x.variante === 'plus_einer' || x.variante === 'minus_einer') liste.push(f('stellen_vermischt', minus ? a - 10 * b : a + 10 * b));
    if (x.variante === 'zehner') liste.push(f('stellen_vermischt', minus ? a - b / 10 : a + b / 10));
    liste.push(f('rechenzeichen', minus ? a + b : a - b));
    if (GEZAEHLT.includes(x.stufe)) liste.push(f('um_eins', c + 1), f('um_eins', c - 1));
    const gesehen = new Set([c]);
    const raus = liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 0 && !gesehen.has(y.wert) && gesehen.add(y.wert));
    if (nullFalle(c)) raus.push({ art: 'nullen', trifft: (y) => zahl(y) !== c && ohneNullen(zahl(y)) === ohneNullen(c), hinweis: h('nullen') });
    return raus;
  },

  // Fallen (Entscheidungen 61 und 62): Übertrag, kleiner von größer, Stellen vermischt (ab Stufe 4) und die
  // vergessene Null.
  fallen(x) {
    return this.fehler(x).map((f) => f.art).filter((art) => ['ohne_uebertrag', 'kleiner_von_groesser', 'stellen_vermischt', 'nullen'].includes(art))
      .filter((art) => art !== 'stellen_vermischt' || x.stufe >= STELLEN_FALLE_AB);
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(x, fehler) {
    if (fehler === 'nullen') return nullFalle(x.loesung) ? Number(ohneNullen(x.loesung)) : undefined;
    return this.fehler(x).find((f) => f.art === fehler && f.wert !== undefined)?.wert;
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt. Beim Übergang mit zwei Schritten (9 + 2).
  einfachste(stufe, variante) {
    const p = (a, b) => ({ art: 'plusminus', stufe, variante, a, b, minus: false, loesung: a + b });
    const m = (a, b) => ({ art: 'plusminus', stufe, variante, a, b, minus: true, loesung: a - b });
    const tabelle = {
      plus: { 1: p(3, 2) }, minus: { 1: m(5, 2) },
      plus_einer: { 2: p(12, 3), 4: p(32, 4) }, minus_einer: { 2: m(15, 3), 4: m(36, 4) },
      zehner: { 4: p(32, 20) },
      plus_uebergang: { 3: p(9, 2), 5: p(48, 3), 6: p(390, 20), 7: p(4900, 200) },
      minus_uebergang: { 3: m(11, 2), 5: m(51, 3), 6: m(410, 20), 7: m(5100, 200) },
      analog: { 4: p(30, 20), 6: p(90, 20), 7: p(9000, 2000) },
    };
    return tabelle[variante]?.[stufe] ?? null;
  },

  // Kennung der Frage, sprachneutral: Damit erkennt der Stapel doppelte Fragen.
  text(x) {
    return `${x.a} ${x.minus ? '-' : '+'} ${x.b} = ?`;
  },

  // Darstellung hochkant, ohne Bild in der Frage. Hilfebilder (mit Hilfe 2): bis 10 das Zehnerfeld, bis 20 das
  // Zwanzigerfeld, bis 100 ohne Übergang das Hunderterfeld. Die erste Zahl in Blau, was dazukommt in Rot, was
  // weggeht durchgestrichen. Beim Übergang ab 21 der Rechenstrich mit zwei Sprüngen (sprungstrich), bei Minus
  // nach links, beschriftet nur mit der ersten Zahl. Analogieaufgaben bis 999 zeigen Stellenmaterial: Zehnerstangen
  // oder Hunderterplatten, ohne zu bündeln (8 Stangen und 5 Stangen, Entscheidung 72). Darüber kein Hilfebild.
  darstellung(x) {
    const { a, b, minus, loesung: c } = x;
    const zeile = [{ zahl: a }, zeichen(minus ? 'minus' : 'plus'), { zahl: b }, GLEICH, { feld: 'zahl' }];
    const feld = (typ, groesse) => (minus ? { typ, da: c, weg: b, leer: groesse - a } : { typ, da: a, dazu: b, leer: groesse - c });
    let bildAlsHilfe = null;
    const groesste = Math.max(a, c), u = x.variante.endsWith('uebergang') ? uebergang(x) : null;
    if (x.variante === 'analog') bildAlsHilfe = groesste <= 999 ? material(x) : null;
    else if (groesste <= 10 && x.stufe === 1) bildAlsHilfe = feld('zehnerfeld', 10);
    else if (groesste <= 20) bildAlsHilfe = feld('zwanzigerfeld', 20);
    else if (u) bildAlsHilfe = { typ: 'sprungstrich', start: a, schritte: [u.erster, u.zweiter].map((s) => (minus ? -s : s)), beschriftet: [a] };
    else bildAlsHilfe = feld('hunderterfeld', 100);
    return { anweisung: meldung('plusminus.anweisung'), zeile, bildAlsHilfe, eingabe: { art: 'ziffern', felder: ['zahl'] } };
  },
};
