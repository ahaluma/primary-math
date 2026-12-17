// Knoten „Zahlen darstellen und ordnen“ (Art `zahlen`): der erste vollständig umgesetzte Knoten.
//
// Wurzel des Walds, braucht nichts. Sechs Stufen von „bis 10“ (Klasse 1) bis „bis 1 000 000“ (Klasse 4).
// Wie jedes Modul liefert er loesungen, aufgabe, istRichtig, rechenweg, fehler, fallen, vormachen, einfachste, text und
// darstellung (siehe src/stationen.mjs). Die Stufen sind nur Einstellungen: Zahlenraum und Varianten.
//
// Varianten (welche Aufgabenform), je Stufe ein Teil davon:
//   menge                 2 bis 10 Plättchen ungeordnet, in mindestens zwei Reihen, zählen → eine Zahl
//   zahlbild              Zahl im Zehnerfeld auf einen Blick           → eine Zahl
//   zahlenreihe           Lücke in der Zählreihe, vor- oder rückwärts  → eine Zahl
//   stellenwert           Stellen (2Z 0E) oder Stellenwerttafel (4H 0Z 7E) als Zahl schreiben → eine Zahl
//   vorgaenger_nachfolger Vorgänger und Nachfolger                     → zwei Zahlen
//   ordnen                drei Zahlen der Größe nach                   → drei Zahlen
//   hunderterfeld         Zahl im Hunderterfeld (Zehnerstreifen und Einer) → eine Zahl
//   nachbarzehner         ? < 47 < ?                                   → zwei Zahlen
//   nachbarhunderter      ? < 483 < ?                                  → zwei Zahlen
//   buendeln              34 Z = ?, 10 H = ? (Stufenzahlen)            → eine Zahl
//   stelle                Ziffer einer Stelle ablesen: Z in 483        → eine Ziffer
//   zahlwort              Zahlwort als Zahl schreiben                  → eine Zahl

import { zahl } from '../stationen.mjs';
import { meldung } from '../sprache/index.mjs';

export const ZAHLEN = [
  { klasse: 1, min: 0, max: 10, varianten: ['menge', 'zahlbild', 'zahlenreihe'], stellen: 1 },
  { klasse: 1, min: 10, max: 20, varianten: ['stellenwert', 'vorgaenger_nachfolger', 'ordnen'], stellen: 2 },
  { klasse: 2, min: 21, max: 100, varianten: ['hunderterfeld', 'stellenwert', 'nachbarzehner', 'ordnen'], stellen: 2 },
  { klasse: 3, min: 100, max: 1000, varianten: ['stellenwert', 'stelle', 'nachbarhunderter', 'buendeln', 'ordnen'], stellen: 3 },
  // Zwischenstufe bis 10 000 (Entscheidung 91): Der Sprung von 1000 auf 1 000 000 war in einer Stufe zu groß.
  { klasse: 4, min: 1000, max: 10000, varianten: ['stellenwert', 'stelle', 'zahlwort', 'ordnen'], stellen: 4 },
  { klasse: 4, min: 10000, max: 1000000, varianten: ['stellenwert', 'stelle', 'zahlwort', 'ordnen'], stellen: 6 },
];

// ---------- Hilfen für Zahlen ----------
// Alles, was das Kind liest, ist eine Meldung { id, werte }; den Text liefert der Katalog der Sprache
// (src/sprache/). Stellenkürzel wie Z und E sind ebenfalls Meldungen, im Englischen heißen sie T und O.
const KUERZEL = ['E', 'Z', 'H', 'T', 'ZT', 'HT'];
// 407 → [{ k: 'H', z: 4 }, { k: 'Z', z: 0 }, { k: 'E', z: 7 }], von der höchsten Stelle an.
export const stellenVon = (n, mind = 1) => {
  const t = String(n).padStart(mind, '0');
  return [...t].map((z, i) => ({ k: KUERZEL.at(t.length - 1 - i), z: Number(z) }));
};
export const ausStellen = (st) => st.reduce((s, { k, z }) => s + z * 10 ** KUERZEL.indexOf(k), 0);
const ohneNullen = (n) => String(n).replace(/0/g, '');
const umgedreht = (n) => Number([...String(n)].reverse().join(''));
const gleicheListe = (xs, ys) => xs.length === ys.length && xs.every((x, i) => x === ys.at(i));
const zahlen = (antwort, n) => (Array.isArray(antwort) && antwort.length === n ? antwort.map(zahl) : null);
const kurz = (k) => meldung('stelle.kurz', { k });
// Rechenzeichen als Kennung, das Zeichen schreibt der Katalog (zeichen.gleich → „=“).
const zeichen = (kennung) => ({ zeichen: meldung(`zeichen.${kennung}`) });
const GLEICH = zeichen('gleich'), KLEINER = zeichen('kleiner'), KOMMA = zeichen('komma'), PFEIL = zeichen('pfeil');

// n Lösungen: zuerst alle verschiedenen, gemischt. Gibt die Stufe weniger her, kommen Wiederholungen erst
// dahinter, damit der Stapel sie nur nimmt, wenn es wirklich nicht anders geht (Entscheidung 57).
function verschiedene(z, n, ziehe) {
  const menge = new Map();
  for (let i = 0; menge.size < n && i < n * 50; i++) { const l = ziehe(); menge.set(JSON.stringify(l), l); }
  const liste = z.mische([...menge.values()]), wiederholt = [];
  while (liste.length + wiederholt.length < n) wiederholt.push(z.wahl([...menge.values()]));
  return [...liste, ...wiederholt];
}

// Eine Zahl mit Nullen im Innern kommt öfter vor (407, 30 050): Dort passieren die meisten Fehler.
// Die Null kommt nie an die erste und nie an die letzte Stelle, sonst wäre sie nicht im Innern.
function mitNullen(z, min, max) {
  const n = z.zahl(min, max);
  if (n < 100 || z.zahl(1, 3) > 1) return n;
  const st = stellenVon(n), i = z.zahl(1, st.length - 2);
  return Math.max(min, Math.min(max, ausStellen(st.map((s, j) => (j === i ? { ...s, z: 0 } : s)))));
}

// Drei Zahlen zum Ordnen, die sich ähneln: Zahlendreher und Nachbarn an einer Stelle (342, 324, 352).
function dreiAehnliche(z, min, max) {
  const x = z.zahl(Math.max(min, 1), max), s = String(x), kandidaten = new Set();
  const dreh = (t) => { for (let i = 0; i < t.length - 1; i++) kandidaten.add(Number(t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2))); };
  dreh(s);
  for (let k = 0; k < s.length; k++) { kandidaten.add(x + 10 ** k); kandidaten.add(x - 10 ** k); }
  const passend = z.mische([...kandidaten].filter((y) => y !== x && y >= Math.max(min, 1) && y <= max && String(y).length >= String(min).length));
  return [x, ...passend.slice(0, 2)].sort((a, b) => a - b);
}

// ---------- Das Modul ----------
export const zahlenModul = {
  art: 'zahlen', stufen: ZAHLEN,

  loesungen(z, stufe, variante, n) {
    const e = ZAHLEN.at(stufe - 1);
    const ziehe = {
      menge: () => z.zahl(2, 10),   // ab 2, damit die Plättchen in zwei Reihen liegen können
      zahlbild: () => z.zahl(1, 10),
      zahlenreihe: () => z.zahl(0, 10),
      stellenwert: () => mitNullen(z, e.min, e.max - (stufe >= 5 ? 1 : 0)),
      vorgaenger_nachfolger: () => { const m = z.zahl(11, 19); return [m - 1, m + 1]; },
      ordnen: () => dreiAehnliche(z, e.min, stufe >= 5 ? e.max - 1 : e.max),
      hunderterfeld: () => z.zahl(e.min, e.max),
      nachbarzehner: () => { const p = z.zahl(2, 9) * 10; return [p, p + 10]; },
      nachbarhunderter: () => { const p = z.zahl(1, 9) * 100; return [p, p + 100]; },
      buendeln: () => z.zahl(10, 100) * 10,   // 100 bis 1000, wie der Zahlenraum der Stufe
      stelle: () => z.zahl(0, 9),
      zahlwort: () => mitNullen(z, e.min + 1, e.max - 1),
    }[variante];
    if (!ziehe) throw new Error(`Unbekannte Variante ${variante}`);
    return verschiedene(z, n, ziehe);
  },

  // Rückwärts aus der Lösung: Die Lösung steht fest, die Frage wird darum herum gebaut.
  aufgabe(z, l, stufe, variante) {
    const e = ZAHLEN.at(stufe - 1), basis = { art: 'zahlen', stufe, variante, loesung: l };
    switch (variante) {
      case 'menge': {   // Plättchen ungeordnet in einem 4-mal-4-Raster, in mindestens zwei Reihen (Hilfe 2: 2 + 3 = ?)
        for (let i = 0; i < 50; i++) {
          const orte = z.mische(Array.from({ length: 16 }, (_, k) => k)).slice(0, l).sort((a, b) => a - b);
          if (new Set(orte.map((o) => Math.floor(o / 4))).size >= 2) return { ...basis, orte };
        }
        return null;
      }
      case 'zahlbild': return { ...basis, n: l };
      case 'zahlenreihe': {
        for (let i = 0; i < 50; i++) {
          const schritt = z.wahl([1, 1, -1]), luecke = z.zahl(0, 3), start = l - luecke * schritt;
          const reihe = [0, 1, 2, 3].map((k) => start + k * schritt);
          if (reihe.every((x) => x >= 0 && x <= 10)) return { ...basis, reihe, luecke };
        }
        return null;
      }
      case 'stellenwert': return { ...basis, stellen: stellenVon(l, e.stellen === 2 ? 2 : 1) };
      case 'vorgaenger_nachfolger': return { ...basis, n: l.at(0) + 1 };
      case 'ordnen': {
        for (let i = 0; i < 20; i++) { const g = z.mische(l); if (!gleicheListe(g, l)) return { ...basis, gegeben: g }; }
        return null;
      }
      case 'hunderterfeld': return { ...basis, n: l };
      case 'nachbarzehner': case 'nachbarhunderter': {
        const w = variante === 'nachbarzehner' ? 10 : 100;
        return { ...basis, n: l.at(0) + z.zahl(1, w - 1), w };
      }
      case 'buendeln': {
        const einheit = l % 100 === 0 && l <= 1000 && z.zahl(0, 1) ? 'H' : 'Z';
        return { ...basis, anzahl: l / (einheit === 'H' ? 100 : 10), einheit };
      }
      case 'stelle': {   // eine Zahl bauen, in der die Lösungsziffer genau einmal vorkommt
        const laenge = stufe === 4 ? 3 : stufe === 5 ? 4 : z.zahl(5, 6);
        for (let i = 0; i < 50; i++) {
          const pos = z.zahl(0, laenge - 1);   // 0 = höchste Stelle
          if (pos === 0 && l === 0) continue;
          const andere = z.mische([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== l));
          const ziffern = Array.from({ length: laenge }, (_, k) => (k === pos ? l : andere.at(k)));
          if (ziffern.at(0) === 0) continue;
          const n = Number(ziffern.join(''));
          return { ...basis, n, frage: KUERZEL.at(laenge - 1 - pos) };
        }
        return null;
      }
      case 'zahlwort': return { ...basis };
      default: return null;
    }
  },

  // Der Prüfer rechnet aus der Aufgabe nach und vergleicht nicht mit der gespeicherten Lösung.
  istRichtig(a, antwort) {
    switch (a.variante) {
      case 'menge': return zahl(antwort) === a.orte.length;
      case 'zahlbild': case 'hunderterfeld': return zahl(antwort) === a.n;
      case 'zahlenreihe': {   // aus zwei gezeigten Nachbarn: Schritt und fehlende Zahl
        const [p, q, ab] = a.luecke >= 2 ? [0, 1, 0] : [2, 3, 3];
        const schritt = a.reihe.at(q) - a.reihe.at(p);
        return zahl(antwort) === a.reihe.at(ab) + (a.luecke - ab) * schritt;
      }
      case 'stellenwert': return zahl(antwort) === ausStellen(a.stellen);
      case 'vorgaenger_nachfolger': { const x = zahlen(antwort, 2); return !!x && x.at(0) === a.n - 1 && x.at(1) === a.n + 1; }
      case 'ordnen': {
        const x = zahlen(antwort, 3);
        return !!x && gleicheListe([...x].sort((p, q) => p - q), [...a.gegeben].sort((p, q) => p - q))
          && x.every((y, i) => i === 0 || x.at(i - 1) < y);
      }
      case 'nachbarzehner': case 'nachbarhunderter': {
        const x = zahlen(antwort, 2);
        return !!x && x.at(0) % a.w === 0 && x.at(1) === x.at(0) + a.w && x.at(0) < a.n && a.n < x.at(1);
      }
      case 'buendeln': return zahl(antwort) === a.anzahl * (a.einheit === 'H' ? 100 : 10);
      case 'stelle': return zahl(antwort) === stellenVon(a.n).find((s) => s.k === a.frage)?.z;
      case 'zahlwort': return zahl(antwort) === a.loesung;   // das Wort entsteht beim Zeigen aus der Zahl
      default: return false;
    }
  },

  // Helfer: drei Schritte als Meldungen, wie die Hilfen im Spiel.
  //   1  der Weg, ohne Ergebnis und ohne die Zahlen der Lösung
  //   2  der erste Schritt mit den echten Zahlen der Aufgabe, der letzte bleibt offen („?“)
  //   3  die Lösung: der kurze Rechenweg in einer Zeile, am Ende das Ergebnis
  rechenweg(a) {
    const l = a.loesung, weg = (v, werte) => [1, 2, 3].map((i) => meldung(`zahlen.weg.${v}.${i}`, werte));
    switch (a.variante) {
      case 'menge': {   // Reihe für Reihe zählen, leere Reihen fallen weg
        const reihen = [0, 1, 2, 3].map((r) => a.orte.filter((o) => Math.floor(o / 4) === r).length).filter((x) => x > 0);
        return weg('menge', { reihen, l });   // Hilfe 2 zählt Reihe für Reihe, ohne Plus (Entscheidung 79)
      }
      // Zahlbild 1: Hilfe 2 wäre schon die Lösung („Zähle oben: 1“), sie bleibt leer (Entscheidung 79)
      case 'zahlbild': return l === 1 ? weg('zahlbild', { l }).with(1, null) : weg('zahlbild', { l });
      case 'hunderterfeld': case 'ordnen': case 'zahlwort': return weg(a.variante, { l });
      case 'zahlenreihe': {   // von der Nachbarzahl der Lücke aus einen Schritt weiter
        const vor = a.reihe.at(1) > a.reihe.at(0), links = a.luecke > 0;
        const von = a.reihe.at(links ? a.luecke - 1 : 1), plus = links === vor;
        return weg('zahlenreihe', { vor, reihe: a.reihe, von, plus, l });
      }
      case 'stellenwert': return weg('stellenwert', { st: a.stellen, l });   // ab 4 Stellen geteilt bei den Tausendern
      case 'vorgaenger_nachfolger': return weg('vorgaenger_nachfolger', { n: a.n, l });
      case 'nachbarzehner': case 'nachbarhunderter': return weg('nachbarn', { w: a.w, n: a.n, l });
      case 'buendeln': return weg('buendeln', { k: a.einheit, anzahl: a.anzahl, l });
      case 'stelle': return weg('stelle', { n: a.n, st: stellenVon(a.n), k: a.frage, nr: KUERZEL.indexOf(a.frage) + 1, l });
      default: return [];
    }
  },

  // Typische Denkfehler. `wert` ist die eine falsche Zahl, die der Fehler ergibt, wo es genau eine gibt.
  fehler(a) {
    const l = a.loesung;
    const h = (id, werte) => meldung(`zahlen.fehler.${id}`, werte);
    const f = (art, wert, hinweis) => ({ art, wert, trifft: (x) => zahl(x) === wert, hinweis });
    const paar = (art, w, hinweis) => ({ art, trifft: (x) => { const y = zahlen(x, w.length); return !!y && gleicheListe(y, w); }, hinweis });
    const gueltig = (xs) => xs.filter((x) => x.wert === undefined || (x.wert >= 0 && x.wert !== l));
    switch (a.variante) {
      case 'menge': case 'zahlbild': case 'hunderterfeld': return gueltig([
        f('um_eins', l + 1, h('mehr_gezaehlt')),
        f('um_eins', l - 1, h('weniger_gezaehlt')),
        ...(a.variante === 'hunderterfeld' ? [f('vertauscht', umgedreht(l), h('streifen_vertauscht'))] : []),
      ]);
      case 'zahlenreihe': return gueltig([
        { art: 'steht_schon_da', trifft: (x) => a.reihe.some((y, i) => i !== a.luecke && y === zahl(x)), hinweis: h('steht_schon_da') },
        f('um_eins', l + 1, h('reihe_um_eins')),
        f('um_eins', l - 1, h('reihe_um_eins')),
      ]).filter((x) => x.wert === undefined || !a.reihe.includes(x.wert));
      case 'stellenwert': case 'zahlwort': return gueltig([
        { art: 'nullen', trifft: (x) => zahl(x) !== l && String(l).includes('0') && ohneNullen(zahl(x)) === ohneNullen(l), hinweis: h('nullen') },
        f('vertauscht', umgedreht(l), h('vertauscht')),
      ]).filter((x) => x.wert === undefined || String(x.wert).length === String(l).length);
      case 'vorgaenger_nachfolger': return [paar('vertauscht', [l.at(1), l.at(0)], h('vorgaenger_vertauscht'))];
      case 'ordnen': return [
        paar('absteigend', [...l].reverse(), h('absteigend')),
        { art: 'zahl_fehlt', trifft: (x) => { const y = zahlen(x, 3); return !y || !gleicheListe([...y].sort((p, q) => p - q), l); }, hinweis: h('zahl_fehlt') },
      ];
      case 'nachbarzehner': case 'nachbarhunderter': return [
        paar('vertauscht', [l.at(1), l.at(0)], h('nachbarn_vertauscht')),
        paar('nachbarzahlen', [a.n - 1, a.n + 1], h('nachbarzahlen', { w: a.w })),
        ...(a.w === 100 ? [paar('nachbarzehner', [Math.floor(a.n / 10) * 10, Math.floor(a.n / 10) * 10 + 10], h('nachbarzehner'))] : []),
      ];
      case 'buendeln': return gueltig([
        f('null_vergessen', a.anzahl, h('null_vergessen', { k: a.einheit })),
        f('zu_viele_nullen', l * 10, h('zu_viele_nullen')),
      ]);
      case 'stelle': return [{
        art: 'andere_stelle', trifft: (x) => zahl(x) !== l && String(a.n).includes(String(zahl(x))),
        hinweis: h('andere_stelle'),
      }];
      default: return [];
    }
  },

  // Fallen (Entscheidungen 61 und 62): In welchen Denkfehler kann diese Aufgabe locken? Bisher nur die Null als
  // Platzhalter: Eine Zahl mit Null wie 407 oder 30 040 lockt dazu, die Null wegzulassen, und jedes Bündeln
  // (12 Zehner) dazu, nur 12 zu schreiben. Ist die Ursache beim Kind erkannt, nimmt der Stapel mehr solche Aufgaben.
  fallen(a) {
    if (a.variante === 'buendeln') return ['null_vergessen'];
    return ['stellenwert', 'zahlwort'].includes(a.variante) && String(a.loesung).includes('0') ? ['nullen'] : [];
  },

  // Fehler finden (Entscheidung 63): die falsche Antwort, die der Denkfehler bei dieser Aufgabe ergibt.
  vormachen(a, fehler) {
    const l = a.loesung;
    switch (fehler) {
      case 'nullen': return String(l).includes('0') ? Number(ohneNullen(l)) : undefined;
      case 'null_vergessen': return a.variante === 'buendeln' ? a.anzahl : undefined;
      default: return this.fehler(a).find((f) => f.art === fehler && f.wert !== undefined)?.wert;
    }
  },

  // Beispiel: die einfachste Aufgabe, die den Kniff der Stufe noch zeigt. Immer dieselbe.
  einfachste(stufe, variante) {
    const basis = { art: 'zahlen', stufe, variante };
    switch (variante) {
      case 'menge': return { ...basis, loesung: 3, orte: [0, 5, 10] };
      case 'zahlbild': return { ...basis, loesung: 6, n: 6 };   // Kraft der Fünf: 5 und 1
      case 'zahlenreihe': return { ...basis, loesung: 3, reihe: [1, 2, 3, 4], luecke: 2 };
      case 'stellenwert': {
        const l = [null, 12, 23, 205, 3040, 30040].at(stufe - 1);
        return { ...basis, loesung: l, stellen: stellenVon(l, 2) };
      }
      case 'vorgaenger_nachfolger': return { ...basis, loesung: [11, 13], n: 12 };
      case 'ordnen': {
        // im Zahlenraum der Stufe; ab Stufe 3 mit Zahlendreher (23 und 32)
        const l = [null, [12, 13, 14], [23, 32, 33], [123, 132, 213], [1200, 1210, 2100], [12000, 12100, 21000]].at(stufe - 1);
        return { ...basis, loesung: l, gegeben: [l.at(1), l.at(2), l.at(0)] };
      }
      case 'hunderterfeld': return { ...basis, loesung: 23, n: 23 };
      case 'nachbarzehner': return { ...basis, loesung: [20, 30], n: 25, w: 10 };
      case 'nachbarhunderter': return { ...basis, loesung: [200, 300], n: 250, w: 100 };
      case 'buendeln': return { ...basis, loesung: 120, anzahl: 12, einheit: 'Z' };
      case 'stelle': return stufe === 4 ? { ...basis, loesung: 2, n: 123, frage: 'Z' }
        : stufe === 5 ? { ...basis, loesung: 2, n: 1234, frage: 'H' }
        : { ...basis, loesung: 2, n: 12345, frage: 'T' };
      case 'zahlwort': return { ...basis, loesung: stufe === 5 ? 2000 : 20000 };
      default: return null;
    }
  },

  // Kennung der Frage, sprachneutral: Damit erkennt der Stapel doppelte Fragen. Das Kind sieht die Darstellung.
  text(a) {
    switch (a.variante) {
      case 'menge': return `menge ${a.orte.join(',')}`;
      case 'zahlbild': case 'hunderterfeld': return `${a.variante} ${a.n}`;
      case 'zahlenreihe': return a.reihe.map((x, i) => (i === a.luecke ? '?' : x)).join(', ');
      case 'stellenwert': return `${a.stellen.map((s) => `${s.z} ${s.k}`).join(' ')} = ?`;
      case 'vorgaenger_nachfolger': return `? ← ${a.n} → ?`;
      case 'ordnen': return `${a.gegeben.join(', ')} → ? < ? < ?`;
      case 'nachbarzehner': case 'nachbarhunderter': return `? < ${a.n} < ?`;
      case 'buendeln': return `${a.anzahl} ${a.einheit} = ?`;
      case 'stelle': return `${a.frage} in ${a.n} = ?`;
      case 'zahlwort': return `wort ${a.loesung} = ?`;
      default: return '';
    }
  },

  // Darstellung hochkant: Anweisung (Verb zuerst), Rechenzeile mit Feldern, Bild, Eingabe.
  // Anweisung, Stellenkürzel und Zahlwort sind Meldungen; Zahlen bleiben Zahlen und werden beim Zeigen geschrieben.
  darstellung(a) {
    const anw = (id, werte) => meldung(`zahlen.anweisung.${id}`, werte), ein = (felder) => ({ art: 'ziffern', felder });
    const tafel = (n) => ({ typ: 'stellenwerttafel', stellen: stellenVon(n).map((s) => s.k), ziffern: stellenVon(n).map((s) => s.z) });
    const leereTafel = (stellen) => ({ typ: 'stellenwerttafel', stellen, ziffern: stellen.map(() => null) });
    // Material wie im Schulbuch: Hunderterplatten, Zehnerstangen und Einerpunkte (4Z 7E → 4 Stangen, 7 Punkte).
    const material = (st) => ({ typ: 'stellenmaterial', da: ausStellen(st), stellen: st.map(({ k, z }) => ({ k, z })) });
    switch (a.variante) {
      case 'menge': return { anweisung: anw('plaettchen'), zeile: [{ feld: 'anzahl' }],
        bild: { typ: 'plaettchen', da: a.orte.length, orte: a.orte, raster: [4, 4] }, eingabe: ein(['anzahl']) };
      case 'zahlbild': return { anweisung: anw('bild'), zeile: [{ feld: 'anzahl' }],
        bild: { typ: 'zehnerfeld', da: a.n, leer: 10 - a.n }, eingabe: ein(['anzahl']) };
      case 'hunderterfeld': return { anweisung: anw('bild'), zeile: [{ feld: 'anzahl' }],
        bild: { typ: 'hunderterfeld', da: a.n, streifen: Math.floor(a.n / 10), einzeln: a.n % 10 }, eingabe: ein(['anzahl']) };
      case 'zahlenreihe': return { anweisung: anw('reihe'),
        zeile: a.reihe.flatMap((x, i) => [...(i ? [KOMMA] : []), i === a.luecke ? { feld: 'zahl' } : { zahl: x }]),
        eingabe: ein(['zahl']) };
      case 'stellenwert': {
        const l = ausStellen(a.stellen);
        if (a.stellen.length <= 2) return { anweisung: anw('zahl'),
          zeile: [...a.stellen.flatMap((s) => [{ zahl: s.z }, { zeichen: kurz(s.k) }]), GLEICH, { feld: 'zahl' }],
          bild: a.stufe === 3 ? tafel(l) : null,
          bildAlsHilfe: material(a.stellen), eingabe: ein(['zahl']) };
        return { anweisung: anw('tafel'), zeile: [{ feld: 'zahl' }],
          bild: { typ: 'stellenwerttafel', stellen: a.stellen.map((s) => s.k), ziffern: a.stellen.map((s) => s.z) },
          bildAlsHilfe: a.stellen.length <= 3 ? material(a.stellen) : null, eingabe: ein(['zahl']) };
      }
      case 'vorgaenger_nachfolger': return { anweisung: anw('vorgaenger_nachfolger'),
        zeile: [{ feld: 'vorgaenger' }, KOMMA, { zahl: a.n }, KOMMA, { feld: 'nachfolger' }],
        bildAlsHilfe: { typ: 'zwanzigerfeld', da: a.n, dazu: 0, weg: 0 }, eingabe: ein(['vorgaenger', 'nachfolger']) };
      case 'ordnen': return { anweisung: anw('ordnen'),
        zeile: [{ feld: 'erste' }, KLEINER, { feld: 'zweite' }, KLEINER, { feld: 'dritte' }],
        bild: { typ: 'zahlkarten', zahlen: a.gegeben }, eingabe: ein(['erste', 'zweite', 'dritte']) };
      case 'nachbarzehner': case 'nachbarhunderter': return { anweisung: anw('nachbarn', { w: a.w }),
        zeile: [{ feld: 'kleiner' }, KLEINER, { zahl: a.n }, KLEINER, { feld: 'groesser' }],
        // Rechenstrich nur mit der Zahl der Aufgabe beschriftet; bei Hundertern die leere Tafel zum Eintragen
        bildAlsHilfe: a.w === 10 ? { typ: 'rechenstrich', start: a.loesung.at(0), schritte: [10], beschriftet: [a.n] } : leereTafel(['H', 'Z', 'E']),
        eingabe: ein(['kleiner', 'groesser']) };
      case 'buendeln': return { anweisung: anw('buendeln'),
        zeile: [{ zahl: a.anzahl }, { zeichen: kurz(a.einheit) }, GLEICH, { feld: 'zahl' }],
        bildAlsHilfe: leereTafel(['T', 'H', 'Z', 'E']),   // leer: Die Tafel zum Eintragen verrät nichts
        eingabe: ein(['zahl']) };
      case 'stelle': return { anweisung: anw('stelle', { k: a.frage }),
        zeile: [{ zahl: a.n }, PFEIL, { feld: 'ziffer' }, { zeichen: kurz(a.frage) }],
        bildAlsHilfe: leereTafel(stellenVon(a.n).map((s) => s.k)),   // leer: Die Zahl trägt das Kind selbst ein
        eingabe: ein(['ziffer']) };
      case 'zahlwort': return { anweisung: anw('zahl'),
        zeile: [{ wort: meldung('zahlwort', { n: a.loesung }) }, GLEICH, { feld: 'zahl' }],
        bildAlsHilfe: leereTafel(a.stufe === 5 ? ['T', 'H', 'Z', 'E'] : ['HT', 'ZT', 'T', 'H', 'Z', 'E']), eingabe: ein(['zahl']) };
      default: return null;
    }
  },
};
