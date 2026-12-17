// Knoten „Tausch-, Umkehr-, Nachbaraufgaben“ (Art `beziehungen`): der vierte vollständig umgesetzte Knoten
// (Entscheidung 73).
//
// Vorgänger ist „Plus und Minus im Kopf“ (Stufe 1 braucht dessen Stufe 2, Stufe 2 dessen Stufe 4). Nachfolger sind
// „Gleichungen mit Platzhaltern“. Zwei Stufen: bis 20 (Klasse 1) und bis 100 (Klasse 2). Wie jedes Modul liefert er
// loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text und darstellung (siehe
// src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// Das Kind rechnet nicht neu, es nutzt eine Beziehung zu einer Aufgabe, die es schon kennt. Eine Variante ist eine
// Beziehung:
//   tausch    2 + 9 = 9 + ☐          Bei Plus darf man tauschen. Das Gleichheitszeichen heißt „gleich viel“.
//   umkehr    Karte 8 + 5 = 13, dann 13 − 5 = ☐ (oder Karte 13 − 5 = 8, dann 8 + 5 = ☐)
//   nachbar   Karte 6 + 6 = 12, dann 6 + 7 = ☐; Karte 10 + 6 = 16, dann 9 + 6 = ☐; Karte 15 − 10 = 5, dann 15 − 9 = ☐
//             bis 100 die Hilfsaufgabe mit glattem Zehner: Karte 47 + 20 = 67, dann 47 + 19 = ☐
//
// Die bekannte Aufgabe steht auf einer Rechenkarte (Bild `rechenkarte`) über der Rechenzeile, wie die Karten der
// Einspluseins-Tafel im Schulbuch. Nachbaraufgaben unterscheiden sich von der Karte immer um 1: Das ist hier der
// Kniff, nicht eine Aufgabe, die ihn nicht zeigt (Leitfaden Abschnitt 2).

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const BEZIEHUNGEN = [
  { klasse: 1, max: 20, varianten: ['tausch', 'umkehr', 'nachbar'] },
  { klasse: 2, max: 100, varianten: ['tausch', 'umkehr', 'nachbar'] },
];

const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GLEICH = zeichen('gleich'), PLUS = zeichen('plus');
const rechne = (a, b, minus) => (minus ? a - b : a + b);
const rund = (n) => n % 10 === 0;

// n Lösungen: zuerst alle verschiedenen, gemischt, Wiederholungen nur dahinter (Entscheidung 57).
function verschiedene(z, n, ziehe) {
  const menge = new Set();
  for (let i = 0; menge.size < n && i < n * 50; i++) menge.add(ziehe());
  const liste = z.mische([...menge]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl([...menge]));
  return [...liste, ...wiederholt];
}

// Versucht bau() einige Male, bis eine Aufgabe passt. So bleibt aufgabe() kurz, wo mehrere Zahlen frei sind.
const versuche = (bau, n = 40) => { for (let i = 0; i < n; i++) { const x = bau(); if (x) return x; } return null; };

// Eine Aufgabe mit Rechenkarte: Zeile a ± b = ☐, Karte ka ± kb = k.
const mitKarte = (basis, a, b, minus, karte) => ({ ...basis, a, b, minus, loesung: rechne(a, b, minus), karte: { ...karte, c: rechne(karte.a, karte.b, karte.minus) } });

// Nachbaraufgabe: Welche Zahl ist anders als auf der Karte, und wie wirkt das auf das Ergebnis?
// geaendert 'a' oder 'b', wirkung +1 oder −1. Beim Minus wirkt eine größere zweite Zahl andersherum: 1 mehr weg,
// 1 weniger übrig. Genau dort liegt der Denkfehler „falsche Richtung“.
export function nachbarschaft(x) {
  const { a, b, karte: k } = x, geaendert = a !== k.a ? 'a' : 'b';
  return { geaendert, alt: k[geaendert], neu: x[geaendert], wirkung: x.loesung - k.c, wegNehmen: x.minus && geaendert === 'b' };
}

// ---------- Das Modul ----------
export const beziehungenModul = {
  art: 'beziehungen', stufen: BEZIEHUNGEN,

  // Lösung zuerst.
  //   tausch   die Zahl, die rechts fehlt, immer die kleinere: bis 20 2 bis 7 (2 + 9 = 9 + ☐), bis 100 Einer oder
  //            glatte Zehner 20 bis 40 (30 + 46 = 46 + ☐). Ab 50 gäbe es keine größere Zahl mit Einern mehr (Entscheidung 74).
  //   umkehr   bis 20 über die 10: Minus-Zeile mit Lösung 3 bis 9, Plus-Zeile mit Lösung 11 bis 17;
  //            bis 100 eine Zahl mit Einern, der Rechenweg ginge über den Zehner
  //   nachbar  bis 20: 3 bis 9 (Minus) oder 11 bis 18 (Plus), immer über die 10, nie genau 10 (Entscheidung 74);
  //            bis 100: 12 bis 99
  loesungen(z, stufe, variante, n) {
    const ziehe = {
      tausch: () => (stufe === 1 ? z.zahl(2, 7) : z.zahl(0, 1) ? z.zahl(2, 9) : z.zahl(2, 4) * 10),
      umkehr: () => (stufe === 1 ? z.wahl([z.zahl(3, 9), z.zahl(11, 17)]) : z.zahl(2, 8) * 10 + z.zahl(1, 9)),
      nachbar: () => (stufe === 1 ? z.wahl([z.zahl(3, 9), z.zahl(11, 18)]) : z.zahl(12, 99)),
    }[variante];
    if (!ziehe) throw new Error(`Unbekannte Variante ${variante}`);
    return verschiedene(z, n, ziehe);
  },

  // Rückwärts aus der Lösung c. Gibt null, wenn um c keine passende Aufgabe liegt.
  aufgabe(z, c, stufe, variante) {
    const basis = { art: 'beziehungen', stufe, variante };
    switch (variante) {
      case 'tausch': {
        // c + b = b + ☐. Bis 20: b größer als c, das Tauschen lohnt sich (2 + 9: erst die 9, dann 2 dazu).
        if (stufe === 1) {
          if (20 - c < c + 3) return null;
          return { ...basis, a: c, b: z.zahl(Math.max(6, c + 3), 20 - c), minus: false, loesung: c };
        }
        // bis 100: 6 + 47 = 47 + ☐ oder 30 + 46 = 46 + ☐, die andere Zahl mit Einern und größer, die kleine Zahl
        // steht zuerst. 70 + 28 = 28 + ☐ lohnt das Tauschen nicht (Entscheidung 74).
        const b = versuche(() => { const y = z.zahl(Math.max(21, c + 1), 89); return rund(y) || c + y > 100 ? null : y; });
        return b ? { ...basis, a: c, b, minus: false, loesung: c } : null;
      }
      case 'umkehr': {
        if (stufe === 1) {
          // Minus-Zeile: Karte c + b = y, Zeile y − b = ☐, über die 10 (y ab 11)
          if (c <= 9) {
            const b = versuche(() => { const y = z.zahl(Math.max(2, 11 - c), 9); return y !== c && c + y <= 18 ? y : null; });
            return b ? mitKarte(basis, c + b, b, true, { a: c, b, minus: false }) : null;
          }
          // Plus-Zeile: Karte c − b = x, Zeile x + b = ☐, beide Zahlen einstellig
          const b = versuche(() => { const y = z.zahl(c - 9, 9); return y >= 2 && y !== c - y ? y : null; });
          return b ? mitKarte(basis, c - b, b, false, { a: c, b, minus: true }) : null;
        }
        // bis 100: zweistellige Zahlen mit Einern, neu gerechnet ginge es über den Zehner (34 + 27 = 61, 61 − 27)
        const [erst, dann] = z.mische(['minus', 'plus']);
        const bau = (art) => versuche(() => {
          const b = z.zahl(11, 89);
          if (rund(b)) return null;
          if (art === 'minus') {   // Karte c + b = y, Zeile y − b = ☐
            const y = c + b;
            return y <= 100 && (c % 10) + (b % 10) >= 10 && b !== c ? mitKarte(basis, y, b, true, { a: c, b, minus: false }) : null;
          }
          const x = c - b;       // Karte c − b = x, Zeile x + b = ☐
          return x >= 11 && !rund(x) && (c % 10) < (b % 10) && x !== b ? mitKarte(basis, x, b, false, { a: c, b, minus: true }) : null;
        });
        return bau(erst) ?? bau(dann);
      }
      case 'nachbar': {
        const moeglich = stufe === 1 ? nachbarnBis20(c) : nachbarnBis100(z, c);
        return moeglich.length ? mitKarte(basis, ...z.wahl(moeglich)) : null;
      }
      default: return null;
    }
  },

  // Der Prüfer rechnet nach: bei tausch a + b = b + Antwort, sonst a ± b = Antwort.
  istRichtig(x, antwort) {
    const n = zahl(antwort);
    return x.variante === 'tausch' ? x.a + x.b === x.b + n : n === rechne(x.a, x.b, x.minus);
  },

  // Helfer: drei Schritte als Meldungen (Leitfaden Abschnitt 6).
  rechenweg(x) {
    const { a, b, minus, loesung: c, karte } = x;
    const weg = (v, werte) => [1, 2, 3].map((i) => meldung(`beziehungen.weg.${v}.${i}`, { a, b, c, minus, ...werte }));
    // Hilfe 2 wiederholte nur die Aufgabe. Nach der Regel in Hilfe 1 bleibt nur noch die Lösung (Entscheidung 94).
    if (x.variante === 'tausch') return [weg('tausch').at(0), null, weg('tausch').at(2)];
    if (x.variante === 'umkehr') return weg('umkehr', { karte });
    return weg('nachbar', { karte, ...nachbarschaft(x) });
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt. Jeder Wert nur einmal.
  fehler(x) {
    const { a, b, minus, loesung: c } = x, h = (id, werte) => meldung(`beziehungen.fehler.${id}`, werte);
    const f = (art, wert, werte) => ({ art, wert, trifft: (y) => zahl(y) === wert, hinweis: h(art, werte) });
    const liste = [];
    if (x.variante === 'tausch') {
      // 2 + 9 = 9 + 11: „=“ als „rechne aus“ gelesen; 2 + 9 = 9 + 9: die Zahl von links abgeschrieben
      liste.push(f('gleichheitszeichen', a + b), f('abgeschrieben', b));
    } else if (x.variante === 'umkehr') {
      // 13 − 5 = 5: die Zahl genommen, die weggeht, statt der, die bleibt
      if (minus) liste.push(f('andere_zahl', b, { b }));
      liste.push(f('rechenzeichen', rechne(a, b, !minus)));
    } else {
      const n = nachbarschaft(x);
      // 6 + 7 = 12: das Ergebnis der Karte übernommen; 15 − 9 = 4: in die falsche Richtung ausgeglichen
      liste.push(f('wie_karte', x.karte.c), f('falsche_richtung', x.karte.c - n.wirkung, { groesser: n.wirkung > 0, wegNehmen: n.wegNehmen }));
    }
    const gesehen = new Set([c]);
    return liste.filter((y) => Number.isInteger(y.wert) && y.wert >= 0 && !gesehen.has(y.wert) && gesehen.add(y.wert));
  },

  // Fallen (Entscheidungen 61 und 62), nur wo Kinder den Fehler wirklich machen: Jede Tauschaufgabe lockt dazu, rechts
  // das Ergebnis hinzuschreiben. Eine Nachbaraufgabe lockt in die falsche Richtung nur beim Minus mit geänderter
  // zweiter Zahl (15 − 9: 1 weniger weg, also 1 mehr übrig). Beim Plus schreibt niemand 6 + 7 = 11.
  fallen(x) {
    const arten = this.fehler(x).map((f) => f.art);
    if (x.variante === 'tausch') return arten.filter((a) => a === 'gleichheitszeichen');
    if (x.variante === 'nachbar' && nachbarschaft(x).wegNehmen) return arten.filter((a) => a === 'falsche_richtung');
    return [];
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(x, fehler) {
    return this.fehler(x).find((f) => f.art === fehler)?.wert;
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt.
  einfachste(stufe, variante) {
    const basis = { art: 'beziehungen', stufe, variante };
    const tabelle = {
      // Tauschen ist in Klasse 2 bekannt: Beispiel nur in Stufe 1 (Entscheidung 94)
      tausch: { 1: { ...basis, a: 2, b: 8, minus: false, loesung: 2 } },
      // 8 − 3 rechnet man auch ohne Karte; 11 − 3 geht über die 10, die Karte 8 + 3 = 11 hilft
      umkehr: { 1: mitKarte(basis, 11, 3, true, { a: 8, b: 3, minus: false }), 2: mitKarte(basis, 52, 25, true, { a: 27, b: 25, minus: false }) },
      // 5 + 6 aus 5 + 5, die erste Verdopplungsaufgabe über die 10; 30 + 19 aus 30 + 20
      nachbar: { 1: mitKarte(basis, 5, 6, false, { a: 5, b: 5, minus: false }), 2: mitKarte(basis, 30, 19, false, { a: 30, b: 20, minus: false }) },
    };
    return tabelle[variante]?.[stufe] ?? null;
  },

  // Kennung der Frage, sprachneutral: Damit erkennt der Stapel doppelte Fragen. Bei der Umkehraufgabe ist es die
  // Zahlenfamilie: 15 − 7 mit Karte 8 + 7 und 8 + 7 mit Karte 15 − 7 sind dieselbe Frage und kommen nicht beide.
  text(x) {
    if (x.variante === 'tausch') return `${x.a} + ${x.b} = ${x.b} + ?`;
    if (x.variante === 'umkehr') { const g = Math.max(x.a, x.loesung); return `${g - x.b} + ${x.b} = ${g}`; }
    return `${x.a} ${x.minus ? '-' : '+'} ${x.b} = ? (${x.karte.a} ${x.karte.minus ? '-' : '+'} ${x.karte.b})`;
  },

  // Darstellung hochkant. Umkehr- und Nachbaraufgaben zeigen in der Frage die Rechenkarte mit der bekannten Aufgabe.
  // Hilfebilder (mit Hilfe 2): bis 20 das Zwanzigerfeld, bis 100 das Hunderterfeld, die erste Zahl in Blau, was
  // dazukommt in Rot, was weggeht durchgestrichen. Die Nachbaraufgabe bis 20 zeigt die Karte und kreist den einen
  // Punkt ein, der anders ist (`eins`, Entscheidung 74). Die Nachbaraufgabe bis 100 zeigt den Rechenstrich mit zwei
  // Sprüngen: erst mit dem glatten Zehner der Karte, dann 1 zurück oder weiter (47 + 20 − 1).
  darstellung(x) {
    const { a, b, minus, loesung: c } = x, gross = x.stufe === 2;
    const zeile = x.variante === 'tausch'
      ? [{ zahl: a }, PLUS, { zahl: b }, GLEICH, { zahl: b }, PLUS, { feld: 'zahl' }]
      : [{ zahl: a }, zeichen(minus ? 'minus' : 'plus'), { zahl: b }, GLEICH, { feld: 'zahl' }];
    const bild = x.karte ? { typ: 'rechenkarte', ...x.karte } : null;
    const typ = gross ? 'hunderterfeld' : 'zwanzigerfeld', groesse = gross ? 100 : 20;
    let bildAlsHilfe = minus ? { typ, da: c, weg: b } : { typ, da: a, dazu: b };
    if (!gross) bildAlsHilfe.leer = groesse - (minus ? a : a + b);
    if (!gross && x.variante === 'nachbar') bildAlsHilfe = nachbarFeld(x);
    if (gross && x.variante === 'nachbar') {
      const d = x.karte.b, rest = b - d;
      bildAlsHilfe = { typ: 'sprungstrich', start: a, schritte: minus ? [-d, -rest] : [d, rest], beschriftet: [a] };
    }
    return { anweisung: meldung(`beziehungen.anweisung.${x.variante}`), zeile, bild, bildAlsHilfe, eingabe: { art: 'ziffern', felder: ['zahl'] } };
  },
};

// Hilfebild der Nachbaraufgabe bis 20: das Zwanzigerfeld mit dem einen Punkt, der anders ist als auf der Karte,
// eingekreist (`eins.i`). So sieht das Kind „6 + 6 und einer mehr“ statt nur 6 + 7 (Entscheidung 74).
//   Plus, 1 mehr (6 + 7 aus 6 + 6):    6 blau, 7 rot, der letzte rote eingekreist
//   Plus, 1 weniger (9 + 6 aus 10 + 6): die Karte, 10 blau und 6 rot, der zehnte blaue eingekreist und durchgestrichen
//   Minus (15 − 9 aus 15 − 10):         6 blau, 9 durchgestrichen; der Punkt, der jetzt bleibt (letzter blauer) oder
//                                       der jetzt mehr weggeht (erster durchgestrichener), eingekreist
function nachbarFeld(x) {
  const { a, b, minus, loesung: c, karte: k } = x, n = nachbarschaft(x);
  if (minus) return { typ: 'zwanzigerfeld', da: c, weg: b, leer: 20 - a, eins: { i: n.wirkung > 0 ? c - 1 : c } };
  if (n.wirkung > 0) return { typ: 'zwanzigerfeld', da: a, dazu: b, leer: 20 - c, eins: { i: n.geaendert === 'a' ? a - 1 : a + b - 1 } };
  return { typ: 'zwanzigerfeld', da: k.a, dazu: k.b, leer: 20 - k.c, eins: { i: n.geaendert === 'a' ? k.a - 1 : k.c - 1, weg: true } };
}

// Nachbaraufgaben bis 20 um eine Kernaufgabe herum, die Kinder in Klasse 1 auswendig kennen: Verdoppeln (6 + 6),
// mit 10 (10 + 6, 15 − 10) und Halbieren (12 − 6). Liefert [a, b, minus, karte] je Möglichkeit für die Lösung c.
function nachbarnBis20(c) {
  const raus = [], p = (a, b, karte) => raus.push([a, b, false, karte]), m = (a, b, karte) => raus.push([a, b, true, karte]);
  const ka = (a, b, minus = false) => ({ a, b, minus });
  // Verdoppeln: 6 + 7 oder 7 + 6 aus 6 + 6 (c = 13), 6 + 5 aus 6 + 6 (c = 11)
  if (c % 2 === 1) {
    const u = (c - 1) / 2, o = (c + 1) / 2;
    // Verdopplungen ab 5 + 5: 3 + 4 rechnet man ohne Karte
    if (u >= 5) { p(u, u + 1, ka(u, u)); p(u + 1, u, ka(u, u)); }
    if (o >= 5 && 2 * o <= 20) { p(o, o - 1, ka(o, o)); p(o - 1, o, ka(o, o)); }
  }
  // Mit 9 wie mit 10: 9 + 6 aus 10 + 6 (c = 15)
  if (c >= 11 && c <= 18) { const q = c - 9; p(9, q, ka(10, q)); p(q, 9, ka(q, 10)); }
  // Minus 9 wie minus 10: 15 − 9 aus 15 − 10 (c = 6), 1 weniger weg, 1 mehr übrig
  if (c >= 3 && c <= 10) m(c + 9, 9, ka(c + 9, 10, true));
  // Halbieren ab 10: 12 − 7 aus 12 − 6 (c = 5), 12 − 5 aus 12 − 6 (c = 7), 13 − 6 aus 12 − 6 (c = 7). Kleiner
  // (6 − 2 aus 6 − 3) rechnet man ohne Karte.
  if (c >= 4 && 2 * (c + 1) <= 20) m(2 * (c + 1), c + 2, ka(2 * (c + 1), c + 1, true));
  if (c >= 6 && 2 * (c - 1) <= 20) {
    m(2 * (c - 1), c - 2, ka(2 * (c - 1), c - 1, true));
    if (2 * (c - 1) + 1 <= 20) m(2 * (c - 1) + 1, c - 1, ka(2 * (c - 1), c - 1, true));
  }
  // 10 + 9 rechnet man ohne Karte: keine 10 in der Zeile. 9 + 9 ist selbst eine Verdopplung: keine gleichen Zahlen.
  // Nur über die 10: 4 + 5, 19 − 9 und 18 − 8 rechnet man ohne Karte (Entscheidung 74).
  return raus.filter(([a, b, minus]) => a !== 10 && b !== 10 && a !== b && (minus ? c < 10 : c > 10));
}

// Nachbaraufgaben bis 100 als Hilfsaufgabe: die zweite Zahl ist 1 neben einem glatten Zehner (19, 21, 39 …),
// die Karte rechnet mit dem Zehner. Die erste Zahl hat Einer. Liefert [a, b, minus, karte] je Möglichkeit.
function nachbarnBis100(z, c) {
  const raus = [];
  for (const r of [10, 20, 30, 40, 50, 60, 70, 80]) for (const d of [-1, 1]) {
    const b = r + d;
    if (b === 11) continue;   // 43 + 11 rechnet man ohne Karte, Einer und Zehner einzeln
    // Plus: a + b = c, Karte a + r ≤ 100
    const ap = c - b;
    if (ap >= 11 && !rund(ap) && ap !== b && ap + r <= 100) raus.push([ap, b, false, { a: ap, b: r, minus: false }]);
    // Minus: a − b = c, Karte a − r ≥ 1
    const am = c + b;
    if (am <= 100 && !rund(am) && am !== b && am - r >= 1) raus.push([am, b, true, { a: am, b: r, minus: true }]);
  }
  // Minus und Plus gleich oft anbieten, egal wie viele Zehner passen
  const [plus, minus] = [raus.filter((x) => !x[2]), raus.filter((x) => x[2])];
  return plus.length && minus.length ? z.wahl([plus, minus]) : raus;
}
