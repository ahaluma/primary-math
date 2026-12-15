// Knoten „Zerlegen und Ergänzen“ (Art `zerlegen`): der zweite vollständig umgesetzte Knoten (Entscheidung 69).
//
// Braucht auf jeder Stufe dieselbe Stufe von „Zahlen darstellen und ordnen“ und ist selbst Vorgänger von „Plus und
// Minus im Kopf“. Fünf Stufen von „Partnerzahlen bis 10“ (Klasse 1) bis „Ergänzen zu 100 000“ (Klasse 4).
// Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text
// und darstellung (siehe src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// Jede Aufgabe ist „ganz = teil + Lösung“. Gezeigt wird sie als Zerlegung oder als Ergänzung:
//   zerlegen            7 = 3 + ☐                       Zerlegen bis 10 und bis 20 (Zehnerfeld, Zwanzigerfeld)
//   zur_zehn            8 + ☐ = 10, auch ☐ + 8 = 10     Partnerzahlen der 10
//   zum_zehner          14 + ☐ = 20, 47 + ☐ = 50        zum nächsten Zehner (bis 20: zur 10 und zur 20)
//   zu_hundert          35 + ☐ = 100                    zu 100, erst zum Zehner, dann weiter
//   zum_hunderter       437 + ☐ = 500                   zum nächsten Hunderter
//   zu_tausend          643 + ☐ = 1000                  zu 1000
//   zu_zehntausend      3700 + ☐ = 10 000               zu 10 000
//   zu_hunderttausend   64 000 + ☐ = 100 000            zu 100 000

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const ZERLEGEN = [
  { klasse: 1, max: 10, varianten: ['zerlegen', 'zur_zehn'] },
  { klasse: 1, max: 20, varianten: ['zerlegen', 'zum_zehner'] },
  { klasse: 2, max: 100, varianten: ['zum_zehner', 'zu_hundert'] },
  { klasse: 3, max: 1000, varianten: ['zum_hunderter', 'zu_tausend'] },
  { klasse: 4, max: 100000, varianten: ['zu_zehntausend', 'zu_hunderttausend'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GLEICH = zeichen('gleich'), PLUS = zeichen('plus');
// Varianten, in denen das Kind in Einern zählt: Nur dort ist „eins daneben“ ein erkennbarer Zählfehler.
const GEZAEHLT = ['zerlegen', 'zur_zehn', 'zum_zehner'];
const ohneNullen = (n) => String(n).replace(/0/g, '');

// Ergänzen in Schritten, wie im Schulbuch: erst zum nächsten Zehner, dann zum nächsten Hunderter und so weiter, bis
// das Ziel erreicht ist. 643 → 1000: [643, 7, 650], [650, 50, 700], [700, 300, 1000]. Liefert auch p, die Stufenzahl,
// zu der der erste Schritt führt (10: zum nächsten Zehner).
export function schritte(teil, ganz) {
  const liste = [];
  let x = teil;
  for (let p = 10; x < ganz && p <= ganz * 10; p *= 10) {
    if (x % p === 0) continue;
    const d = Math.min(p - (x % p), ganz - x);
    liste.push({ von: x, plus: d, bis: x + d, p });
    x += d;
  }
  return liste;
}

// Der Denkfehler „jede Stelle zu 10 ergänzt“ (37 + 73 = 100 statt 37 + 63): Jede Ziffer wird für sich zu 10 ergänzt,
// statt nur die letzte zu 10 und die davor zu 9. Liefert die falsche Zahl, oder undefined, wo es keine eindeutige
// gibt (nur eine Stelle, oder eine Null im Innern wie bei 405).
export function jedeStelleZehn({ teil, ganz, loesung: l }) {
  let P = 10;
  while (P <= ganz && Math.floor(teil / P) * P + P !== ganz) P *= 10;
  if (P > ganz) return undefined;
  const laenge = String(P).length - 1, s = String(teil % P).padStart(laenge, '0');
  const hinten = s.length - s.replace(/0+$/, '').length, ziffern = s.slice(0, s.length - hinten);
  if (ziffern.length < 2 || ziffern.includes('0')) return undefined;
  let mehr = 0;
  for (let i = hinten + 1; i < laenge; i++) mehr += 10 ** i;
  return l + mehr;
}

// Eine Lösung mit Null wie 60 oder 6300 lockt dazu, die Null wegzulassen (6 statt 60).
const nullFalle = (l) => l >= 10 && String(l).includes('0');

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, ziehe) {
  const menge = new Set();
  for (let i = 0; menge.size < n && i < n * 50; i++) menge.add(ziehe());
  const liste = z.mische([...menge]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl([...menge]));
  return [...liste, ...wiederholt];
}

// ---------- Das Modul ----------
export const zerlegenModul = {
  art: 'zerlegen', stufen: ZERLEGEN,

  // Lösung zuerst. Ab 100 sind die meisten Lösungen so gewählt, dass der Schritt über den Zehner nötig ist
  // (35 + 65, nicht nur 40 + 60): Dort passiert der typische Fehler „jede Stelle zu 10“. Ab 10 000 hat die Hälfte
  // eine Null im Innern (6050), damit die vergessene Null vorkommen kann (Entscheidung 70).
  loesungen(z, stufe, variante, n) {
    const mitEinern = (a, b) => { let x; do x = z.zahl(a, b); while (x % 10 === 0); return x; };
    const ziehe = {
      zerlegen: () => (stufe === 1 ? z.zahl(1, 9) : z.zahl(1, 10)),   // bis 20 höchstens 10 Schritte weiterzählen
      zur_zehn: () => z.zahl(1, 9),
      zum_zehner: () => z.zahl(1, 9),
      zu_hundert: () => (z.zahl(1, 4) > 1 ? mitEinern(11, 89) : z.zahl(1, 9) * 10),
      zum_hunderter: () => (z.zahl(1, 4) > 1 ? mitEinern(11, 99) : z.zahl(1, 9) * 10),
      zu_tausend: () => (z.zahl(0, 1) ? mitEinern(101, 899) : z.zahl(11, 89) * 10),
      // ab 10 000 die Hälfte mit Null im Innern (6050, 30 500), sonst glatte Hunderter oder Tausender
      zu_zehntausend: () => (z.zahl(0, 1) ? z.zahl(1, 8) * 1000 + z.zahl(1, 9) * z.wahl([1, 10]) : z.zahl(11, 89) * 100),
      zu_hunderttausend: () => (z.zahl(0, 1) ? z.zahl(1, 8) * 10000 + z.zahl(1, 9) * z.wahl([10, 100]) : z.zahl(11, 89) * 1000),
    }[variante];
    if (!ziehe) throw new Error(`Unbekannte Variante ${variante}`);
    return verschiedene(z, n, ziehe);
  },

  // Rückwärts aus der Lösung: Ziel (ganz) und gegebener Teil werden um die Lösung herum gewählt.
  aufgabe(z, l, stufe, variante) {
    const basis = { art: 'zerlegen', stufe, variante, loesung: l };
    const ergaenze = (ganz, vorne = false) => (ganz - l >= 1 ? { ...basis, teil: ganz - l, ganz, ...(vorne ? { vorne } : {}) } : null);
    switch (variante) {
      case 'zerlegen': {
        const [min, max] = stufe === 1 ? [2, 10] : [11, 20];
        const teil = z.zahl(Math.max(1, min - l), max - l);
        return teil >= 1 ? { ...basis, teil, ganz: teil + l } : null;
      }
      case 'zur_zehn': return ergaenze(10, z.zahl(0, 2) === 0);   // auch als Tauschaufgabe: ☐ + 8 = 10
      // bis 20 zur 10 oder zur 20, auch als Tauschaufgabe
      case 'zum_zehner': return stufe === 2 ? ergaenze(z.wahl([10, 20, 20]), z.zahl(0, 2) === 0) : ergaenze(z.zahl(3, 9) * 10);   // die 100 ist die Variante zu_hundert
      case 'zu_hundert': return ergaenze(100);
      case 'zum_hunderter': return ergaenze(z.zahl(2, 9) * 100);   // die 1000 ist zu_tausend
      case 'zu_tausend': return ergaenze(1000);
      case 'zu_zehntausend': return ergaenze(10000);
      case 'zu_hunderttausend': return ergaenze(100000);
      default: return null;
    }
  },

  // Der Prüfer rechnet nach: teil + Antwort = ganz.
  istRichtig(a, antwort) {
    return a.teil + zahl(antwort) === a.ganz;
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  //   zerlegen und zur_zehn: weiterzählen im Zehner- oder Zwanzigerfeld
  //   alle anderen: in einem Schritt (47 + ☐ = 50) über die Ziffer, sonst in Schritten über Zehner und Hunderter
  rechenweg(a) {
    const { teil, ganz, loesung: l } = a;
    const weg = (v, werte) => [1, 2, 3].map((i) => meldung(`zerlegen.weg.${v}.${i}`, { teil, ganz, l, ...werte }));
    if (a.variante === 'zerlegen' || a.variante === 'zur_zehn') return weg(a.variante);
    const s = schritte(teil, ganz);
    if (s.length === 1) {
      const { p } = s.at(0), u = p / 10;
      const ziffer = Math.floor((teil % p) / u);
      return weg('ein_schritt', { p, u, ziffer, fehlen: 10 - ziffer });
    }
    return weg('schritte', { p: s.at(0).p, schritte: s.map(({ von, plus, bis }) => ({ von, plus, bis })) });
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  fehler(a) {
    const { teil, ganz, loesung: l } = a, h = (id) => meldung(`zerlegen.fehler.${id}`);
    const f = (art, wert) => ({ art, wert, trifft: (x) => zahl(x) === wert, hinweis: h(art) });
    const jede = jedeStelleZehn(a);
    const liste = [
      ...(jede !== undefined ? [f('jede_stelle_zehn', jede)] : []),
      f('addiert', ganz + teil),
      f('ganzes', ganz),
      // Eins daneben nur, wo das Kind zählt (bis 20 und zum Zehner). Bei 8500 + ☐ = 10 000 ist 1499 kein Zählfehler.
      ...(GEZAEHLT.includes(a.variante) ? [f('um_eins', l + 1), f('um_eins', l - 1)] : []),
    ];
    const gesehen = new Set([l]);
    const raus = liste.filter((x) => x.wert >= 0 && !gesehen.has(x.wert) && gesehen.add(x.wert));
    if (nullFalle(l)) raus.push({ art: 'nullen', trifft: (x) => zahl(x) !== l && ohneNullen(zahl(x)) === ohneNullen(l), hinweis: h('nullen') });
    return raus;
  },

  // Fallen (Entscheidungen 61 und 62): „jede Stelle zu 10“, wo die Aufgabe ihn hergibt, und die vergessene Null.
  fallen(a) {
    return this.fehler(a).map((f) => f.art).filter((art) => art === 'jede_stelle_zehn' || art === 'nullen');
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(a, fehler) {
    if (fehler === 'nullen') return nullFalle(a.loesung) ? Number(ohneNullen(a.loesung)) : undefined;
    return this.fehler(a).find((f) => f.art === fehler && f.wert !== undefined)?.wert;
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt. Ab 100 mit zwei Schritten (85 + 15).
  einfachste(stufe, variante) {
    const b = (teil, ganz) => ({ art: 'zerlegen', stufe, variante, loesung: ganz - teil, teil, ganz });
    switch (variante) {
      case 'zerlegen': return stufe === 1 ? b(2, 5) : b(9, 11);   // bis 20 über die 10: 11 = 9 + 2
      case 'zur_zehn': return b(8, 10);
      case 'zum_zehner': return stufe === 2 ? b(18, 20) : b(48, 50);
      case 'zu_hundert': return b(85, 100);
      case 'zum_hunderter': return b(485, 500);
      case 'zu_tausend': return b(850, 1000);
      case 'zu_zehntausend': return b(8500, 10000);
      case 'zu_hunderttausend': return b(85000, 100000);
      default: return null;
    }
  },

  // Kennung der Frage, sprachneutral: Damit erkennt der Stapel doppelte Fragen.
  text(a) {
    if (a.variante === 'zerlegen') return `${a.ganz} = ${a.teil} + ?`;
    return a.vorne ? `? + ${a.teil} = ${a.ganz}` : `${a.teil} + ? = ${a.ganz}`;
  },

  // Darstellung hochkant. Hilfebilder (mit Hilfe 2): bis 10 das Zehnerfeld, bis 20 das Zwanzigerfeld, der Teil in
  // Blau und bei der Zerlegung der fehlende Teil in Rot; zum Zehner bis 100 der Rechenstrich vom Zehner davor bis
  // zum Ziel; zu 100 das Hunderterfeld. Ab 100 der Rechenstrich mit Sprüngen (sprungstrich): ein Bogen je Schritt
  // aus Hilfe 2, ohne Einteilung und ohne Zahlen an den Bögen (Entscheidung 70).
  darstellung(a) {
    const { teil, ganz, loesung: l } = a, eingabe = { art: 'ziffern', felder: ['zahl'] };
    if (a.variante === 'zerlegen') {
      const feld = ganz <= 10 ? ['zehnerfeld', 10] : ['zwanzigerfeld', 20];
      return { anweisung: meldung('zerlegen.anweisung.zerlegen'),
        zeile: [{ zahl: ganz }, GLEICH, { zahl: teil }, PLUS, { feld: 'zahl' }],
        bildAlsHilfe: { typ: feld.at(0), da: teil, dazu: l, leer: feld.at(1) - ganz }, eingabe };
    }
    const zeile = a.vorne ? [{ feld: 'zahl' }, PLUS, { zahl: teil }, GLEICH, { zahl: ganz }]
      : [{ zahl: teil }, PLUS, { feld: 'zahl' }, GLEICH, { zahl: ganz }];
    let bildAlsHilfe = null;
    if (ganz <= 10) bildAlsHilfe = { typ: 'zehnerfeld', da: teil, leer: 10 - teil };
    else if (ganz <= 20) bildAlsHilfe = { typ: 'zwanzigerfeld', da: teil, leer: 20 - teil };
    else if (a.variante === 'zum_zehner') bildAlsHilfe = { typ: 'rechenstrich', start: ganz - 10, schritte: [10], beschriftet: [teil, ganz] };
    else if (a.variante === 'zu_hundert') bildAlsHilfe = { typ: 'hunderterfeld', da: teil, streifen: Math.floor(teil / 10), einzeln: teil % 10 };
    // ab 100 der Rechenstrich mit Sprüngen wie im Schulbuch: ein Bogen je Schritt, beschriftet nur Teil und Ziel
    else bildAlsHilfe = { typ: 'sprungstrich', start: teil, schritte: schritte(teil, ganz).map((s) => s.plus), beschriftet: [teil, ganz] };
    return { anweisung: meldung('zerlegen.anweisung.ergaenzen', { ganz }), zeile, bildAlsHilfe, eingabe };
  },
};
