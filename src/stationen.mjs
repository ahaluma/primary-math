// Stationen: Erzeuger, Prüfer, Helfer und Beispiel für jede Stufe.
//
// Texte für das Kind sind Meldungen { id, werte } (src/sprache/). Hilfe und Beispiel machen daraus Text in der
// gewünschten Sprache. Plus und Minus und Zerlegen liefern noch deutsche Strings; die bleiben, wie sie sind.
import { sage, meldung } from './sprache/index.mjs';
//
// Anforderungen:
// - Jede Aufgabe hat eine Lösung, manche mehrere. Der Prüfer prüft genau die eine Antwort, die das Kind
//   gewählt hat: Erfüllt sie die Bedingung der Aufgabe? (Er rechnet nach, statt nur zu vergleichen.)
// - Der Erzeuger fängt mit der Lösung an und baut die Aufgabe rückwärts darum herum.
// - Alle 10 Fragen einer Station entstehen in einem Stapel: verschieden, jede Variante der Stufe dabei.
//   Eine Wiederholung bekommt einen neuen Stapel.
// - Das Beispiel ist die einfachste Aufgabe der Stufe und Variante, immer dieselbe, und nie eine der 10.
// - Gleichwertige Schreibweisen zählen gleich: „07“ = „7“, Leerzeichen egal (normalisiere).
//
// Ein Modul je Aufgabenart. Seine Stufen sind Einstellungen. Es liefert:
//   loesungen(z, stufe, variante, n)      n verschiedene Lösungen, die die Stufe verlangt   ← Start des Erzeugers
//   aufgabe(z, loesung, stufe, variante)  baut die Frage rückwärts aus der Lösung (oder null)
//   istRichtig(aufgabe, antwort)          erfüllt die gewählte Antwort die Bedingung der Aufgabe?
//   rechenweg(aufgabe)                    Schritte zu der Lösung, aus der die Aufgabe gebaut wurde
//   fehler(aufgabe)                       typische Denkfehler: [{ art, trifft(antwort), hinweis, wert? }]
//   einfachste(stufe, variante)           die einfachste Aufgabe, für das Beispiel
//   text(aufgabe)                         die Frage als Text

export function zufall(seed) {
  let s = seed >>> 0;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  return {
    zahl: (a, b) => a + Math.floor(r() * (b - a + 1)),
    wahl: (xs) => xs.at(Math.floor(r() * xs.length)),
    mische: (xs) => xs.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]),
  };
}

// Schreibweisen vereinheitlichen: " 07 " → 7, "1 000" → 1000; Paare elementweise.
// Devanagari-Ziffern (Nepali, ०–९) gelten wie 0–9: „४०७“ → 407.
const DEVANAGARI = /[\u0966-\u096F]/g;
export const zahl = (x) => {
  const t = String(x).replace(/\s/g, '').replace(DEVANAGARI, (d) => String(d.charCodeAt(0) - 0x0966));
  return /^\d+$/.test(t) ? Number(t) : NaN;
};
const einer = (n) => n % 10;

// ======================= Plus und Minus im Kopf: genau eine Lösung =======================
const PM = [
  // min: die größte Zahl der Aufgabe muss mindestens so groß sein (sonst wäre es Stoff einer früheren Stufe)
  { min: 2, max: 10, uebergang: false, varianten: ['plus', 'minus'], bild: 'immer' },
  { min: 11, max: 20, uebergang: false, varianten: ['plus', 'minus'], bild: 'immer' },
  { min: 11, max: 20, uebergang: true, varianten: ['plus', 'minus'], bild: 'immer' },
  { min: 21, max: 100, uebergang: false, varianten: ['plus', 'minus', 'zehner'], bild: 'hilfe' },
  { min: 21, max: 100, uebergang: true, varianten: ['plus', 'minus'], bild: 'hilfe' },
  { min: 101, max: 1000, uebergang: false, varianten: ['hunderter', 'zehner'], bild: 'hilfe' },
  { min: 1001, max: 1000000, uebergang: false, varianten: ['tausender'], bild: 'hilfe' },
];
const pmSchritt = (v) => (v === 'hunderter' ? 100 : v === 'tausender' ? 1000 : v === 'zehner' ? 10 : 1);
// Zehnerübergang heißt: über den Zehner hinweg, nicht nur bis genau zum Zehner (9 + 1 und 10 − 8 zählen nicht).
const pmUeber = (a, b, op) => (op === '+' ? einer(a) + einer(b) > 10 : einer(a) > 0 && einer(a) < einer(b));
const pmPasst = (e, w, a, b, erg, op) => a > 0 && b > 0 && a !== b && a <= e.max && b <= e.max && erg > 0 && erg <= e.max
  && Math.max(a, erg) >= e.min && a % w === 0 && b % w === 0 && (w > 1 || pmUeber(a, b, op) === e.uebergang);

export const plusminus = {
  art: 'plusminus', antwortart: 'eingabe', stufen: PM,

  loesungen(z, stufe, variante, n) {
    const e = PM.at(stufe - 1), w = pmSchritt(variante), menge = new Set(), moeglich = Math.floor(e.max / w) - 1;
    while (menge.size < Math.min(n, moeglich)) menge.add(z.zahl(2, Math.floor(e.max / w)) * w);
    // Gibt die Stufe weniger verschiedene Lösungen her als gebraucht, kommt eine Lösung mehrfach vor;
    // die Fragen dazu sind trotzdem verschieden (andere Zerlegung).
    const liste = [...menge];
    while (liste.length < n) liste.push(z.wahl([...menge]));
    return z.mische(liste);
  },

  aufgabe(z, erg, stufe, variante) {
    const e = PM.at(stufe - 1), w = pmSchritt(variante);
    const op = variante === 'minus' ? '−' : variante === 'plus' ? '+' : z.wahl(['+', '−']);
    for (let i = 0; i < 200; i++) {
      const b = z.zahl(1, Math.max(1, Math.floor((op === '+' ? erg : e.max - erg) / w))) * w;   // rückwärts aus der Lösung
      const a = op === '+' ? erg - b : erg + b;
      if (pmPasst(e, w, a, b, erg, op)) return { art: 'plusminus', stufe, variante, a, b, op, loesung: erg };
    }
    return null;
  },

  // Nachrechnen statt vergleichen.
  istRichtig: ({ a, b, op }, antwort) => zahl(antwort) === (op === '+' ? a + b : a - b),

  rechenweg({ a, b, op, loesung }) {
    const r = (x, y) => (op === '+' ? x + y : x - y), bisZehner = op === '+' ? (10 - einer(a)) % 10 : einer(a);
    const w = [1000, 100, 10].find((x) => a % x === 0 && b % x === 0);
    if (w) return [`Rechne mit ${w === 10 ? 'Zehnern' : w === 100 ? 'Hundertern' : 'Tausendern'}: ${a / w} ${op} ${b / w} = ${r(a / w, b / w)}`, `Also ${a} ${op} ${b} = ${loesung}`];
    if (bisZehner && b > bisZehner && b < 10) return [`Erst bis zum Zehner: ${a} ${op} ${bisZehner} = ${r(a, bisZehner)}`, `Dann den Rest: ${r(a, bisZehner)} ${op} ${b - bisZehner} = ${loesung}`];
    if (bisZehner && b === bisZehner) return [`Von ${a} bis zum nächsten Zehner ${op === '+' ? 'fehlen' : 'sind es zurück'} genau ${b}.`, `Also ${a} ${op} ${b} = ${loesung}`];
    if (b >= 10 && einer(b)) return [`Erst die Zehner: ${a} ${op} ${b - einer(b)} = ${r(a, b - einer(b))}`, `Dann die Einer: ${r(a, b - einer(b))} ${op} ${einer(b)} = ${loesung}`];
    if (a < 10) {
      const anfang = Array.from({ length: Math.min(b - 1, 2) }, (_, i) => r(a, i + 1));
      return [`Zähle von ${a} aus ${b === 1 ? 'einen Schritt' : b + ' Schritte'} ${op === '+' ? 'weiter' : 'zurück'}${anfang.length ? ': ' + anfang.join(', ') + ', …' : '.'}`, `Also ${a} ${op} ${b} = ${loesung}`];
    }
    return [`Rechne mit den Einern: ${einer(a)} ${op} ${b} = ${r(einer(a), b)}`, `Also ${a} ${op} ${b} = ${loesung}`];
  },

  fehler({ a, b, op, loesung }) {
    const f = (art, wert, hinweis) => ({ art, wert, trifft: (x) => zahl(x) === wert, hinweis });
    return [
      f('falsches_zeichen', op === '+' ? a - b : a + b, `Schau auf das Zeichen: Es heißt ${op === '+' ? 'plus' : 'minus'}.`),
      f('zehner_vergessen', op === '+' ? loesung - 10 : loesung + 10, 'Denk an den Zehnerübergang.'),
      f('um_eins', loesung + 1, 'Fast! Du bist eins daneben.'),
      f('um_eins', loesung - 1, 'Fast! Du bist eins daneben.'),
    ].filter((x) => x.wert >= 0 && x.wert !== loesung);
  },

  // Einfachste Aufgabe: kleinste Zahlen, die den Kniff der Stufe noch zeigen.
  einfachste(stufe, variante) {
    const e = PM.at(stufe - 1), w = pmSchritt(variante), op = variante === 'minus' ? '−' : '+';
    // größte Zahl so klein wie möglich, dann die zweite Zahl so klein wie möglich
    for (let g = Math.ceil(e.min / w) * w; g <= e.max; g += w)
      for (let b = w; b < g; b += w) {
        const a = op === '+' ? g - b : g, erg = op === '+' ? g : g - b;
        if (pmPasst(e, w, a, b, erg, op)) return { art: 'plusminus', stufe, variante, a, b, op, loesung: erg };
      }
    return null;
  },

  text: ({ a, b, op }) => `${a} ${op} ${b} = ?`,

  // Darstellung wie im Übungsheft: kurze Anweisung, Rechenzeile mit Feld, passendes Bild.
  darstellung(auf) {
    const { a, b, op, stufe } = auf, e = PM.at(stufe - 1);
    const bild = e.max <= 20 ? { typ: 'zwanzigerfeld', da: a, dazu: op === '+' ? b : 0, weg: op === '−' ? b : 0 }
      : e.max <= 100 ? { typ: 'rechenstrich', start: a, schritte: [op === '+' ? b : -b] }
      : { typ: 'stellenwerttafel', zahlen: [a, b], stellen: e.max <= 1000 ? ['H', 'Z', 'E'] : ['HT', 'ZT', 'T', 'H', 'Z', 'E'] };
    return {
      anweisung: 'Rechne.',
      zeile: [{ zahl: a }, { zeichen: op }, { zahl: b }, { zeichen: '=' }, { feld: 'ergebnis' }],
      bild: e.bild === 'immer' ? bild : null,
      bildAlsHilfe: e.bild === 'hilfe' ? bild : null,
      eingabe: { art: 'ziffern', felder: ['ergebnis'] },
    };
  },
};

// ======================= Zerlegen: eine oder mehrere Lösungen =======================
// Stufe 1: Partnerzahlen bis 10 (7 = 3 + ?), genau eine Lösung.
// Stufe 2: Zerlege bis 20 (14 = ? + ?), viele Lösungen; jede gültige zählt.
const ZL = [
  { max: 10, varianten: ['partner'] },
  { max: 20, varianten: ['frei'] },
];
export const zerlegen = {
  art: 'zerlegen', antwortart: 'eingabe', stufen: ZL,

  loesungen(z, stufe, variante, n) {
    const e = ZL.at(stufe - 1), menge = new Map();
    for (let i = 0; menge.size < n && i < 1000; i++) {
      const ganz = z.zahl(stufe === 1 ? 3 : 5, e.max), teil = z.zahl(1, ganz - 1);
      const schluessel = variante === 'partner' ? `${ganz}:${teil}` : `${ganz}`;
      if (!menge.has(schluessel)) menge.set(schluessel, [teil, ganz - teil]); // eine Lösung zuerst
    }
    return [...menge.values()];
  },

  aufgabe: (z, [x, y], stufe, variante) => (variante === 'partner'
    ? { art: 'zerlegen', stufe, variante, ganz: x + y, gegeben: x, loesung: y }
    : { art: 'zerlegen', stufe, variante, ganz: x + y, loesung: [x, y] }),

  istRichtig(a, antwort) {
    if (a.variante === 'partner') return a.gegeben + zahl(antwort) === a.ganz;
    if (!Array.isArray(antwort) || antwort.length !== 2) return false;
    const [p, q] = antwort.map(zahl);
    return p > 0 && q > 0 && p + q === a.ganz;
  },

  rechenweg: (a) => (a.variante === 'partner'
    ? [`Wie viele fehlen von ${a.gegeben} bis ${a.ganz}?`, `${a.gegeben} + ${a.loesung} = ${a.ganz}`]
    : [a.ganz > 10 ? `Probier es mit dem Zehner: ${a.ganz} = 10 + ?` : `Lege ${a.ganz} Plättchen und teile sie in zwei Gruppen.`, `Eine Möglichkeit: ${a.ganz} = ${a.loesung.at(0)} + ${a.loesung.at(1)}`]),

  fehler(a) {
    if (a.variante === 'partner') {
      const w = a.ganz + a.gegeben;
      return [{ art: 'addiert', wert: w, trifft: (x) => zahl(x) === w, hinweis: `Gesucht ist, was zu ${a.gegeben} noch fehlt.` }];
    }
    return [
      { art: 'null', trifft: (x) => Array.isArray(x) && x.map(zahl).includes(0), hinweis: 'Nimm zwei Zahlen, die größer als 0 sind.' },
      { art: 'summe_falsch', trifft: (x) => Array.isArray(x) && zahl(x.at(0)) + zahl(x.at(1)) !== a.ganz, hinweis: `Rechne deine beiden Zahlen zusammen: Kommt ${a.ganz} heraus?` },
    ];
  },

  einfachste: (stufe, variante) => (variante === 'partner'
    ? { art: 'zerlegen', stufe, variante, ganz: 3, gegeben: 1, loesung: 2 }
    : { art: 'zerlegen', stufe, variante, ganz: 11, loesung: [10, 1] }),

  text: (a) => (a.variante === 'partner' ? `${a.ganz} = ${a.gegeben} + ?` : `${a.ganz} = ? + ?`),

  darstellung(a) {
    if (a.variante === 'partner') return {
      anweisung: 'Ergänze.',
      zeile: [{ zahl: a.ganz }, { zeichen: '=' }, { zahl: a.gegeben }, { zeichen: '+' }, { feld: 'teil' }],
      bild: { typ: 'zehnerfeld', da: a.gegeben, leer: a.ganz - a.gegeben },
      eingabe: { art: 'ziffern', felder: ['teil'] },
    };
    return {
      anweisung: 'Zerlege. Beide Zahlen größer als 0.',
      zeile: [{ zahl: a.ganz }, { zeichen: '=' }, { feld: 'links' }, { zeichen: '+' }, { feld: 'rechts' }],
      bild: { typ: 'zwanzigerfeld', da: a.ganz, dazu: 0, weg: 0, trennbar: true },
      eingabe: { art: 'ziffern', felder: ['links', 'rechts'] },
    };
  },
};

// ======================= Für alle Arten gleich =======================

// Eine Station: 10 Fragen in einem Stapel. Zuerst werden die Lösungen gewählt (verschieden, jede
// Variante der Stufe kommt vor), dann wird jede Frage rückwärts aus ihrer Lösung gebaut.
// Keine Frage doppelt, und das Beispiel der Stufe ist nie dabei.
export function station(modul, z, stufe, anzahl = 10) {
  const { varianten } = modul.stufen.at(stufe - 1);
  const plan = z.mische(Array.from({ length: anzahl }, (_, i) => varianten.at(i % varianten.length)));
  const vorrat = new Map(varianten.map((v) => [v, modul.loesungen(z, stufe, v, anzahl * 3)]));
  const texte = new Set(varianten.map((v) => modul.text(modul.einfachste(stufe, v)))), fragen = [];
  for (const v of plan) {
    const liste = vorrat.get(v);
    let a = null;
    while (!a && liste.length) {
      const k = modul.aufgabe(z, liste.shift(), stufe, v);
      if (k && !texte.has(modul.text(k))) a = k;
    }
    if (!a) throw new Error(`Zu wenige Lösungen für ${modul.art} Stufe ${stufe} ${v}`);
    texte.add(modul.text(a));
    fragen.push(a);
  }
  return fragen;
}

// Prüfer: prüft genau die Antwort, die das Kind gewählt hat.
export function pruefe(modul, aufgabe, antwort) {
  if (modul.istRichtig(aufgabe, antwort)) return { richtig: true };
  return { richtig: false, fehler: modul.fehler(aufgabe).find((f) => f.trifft(antwort))?.art ?? 'unbekannt' };
}

// Helfer in drei Stufen (Entscheidung 52): 1 der Weg ohne Ergebnis, davor der gezielte Satz zum erkannten
// Denkfehler; 2 der erste Schritt mit den echten Zahlen, am Ende „?“; 3 die Lösung, nach dem dritten Fehlversuch.
// Module mit drei Schritten im Rechenweg liefern genau das. Ältere Entwürfe mit zwei Schritten: 1 nur der
// Hinweis zum Fehler, 2 ihr erster Schritt, 3 ihr zweiter.
// Höchstens drei Stufen, nicht immer drei eigene (Entscheidung 58): Hilfe 1 und Hilfe 2 dürfen leer sein (null im
// Rechenweg), etwa wenn bei einer einschrittigen Aufgabe schon der erste Schritt die Lösung wäre. Die Lösung nie.
//
// hilfeTeile ist die einzige Stelle, die Hilfen zusammenstellt; das Spiel (app/ablauf.mjs) liest sie auch.
// Der Denkfehler wird an der Antwort erkannt (antwort) oder über seine Art benannt (fehlerart).
// Liefert { gezielt, text }: den gezielten Satz (oder null) und den Text der Hilfe n (oder null).
export function hilfeTeile(modul, aufgabe, n, { antwort, fehlerart, sprache } = {}) {
  const schritte = modul.rechenweg(aufgabe).map((x) => sage(x, sprache));
  const [weg, erster, loesung] = schritte.length >= 3 ? schritte : [null, ...schritte];
  const f = antwort !== undefined ? modul.fehler(aufgabe).find((x) => x.trifft(antwort))
    : fehlerart ? modul.fehler(aufgabe).find((x) => x.art === fehlerart) : undefined;
  return { gezielt: f ? sage(f.hinweis, sprache) : null, text: [weg, erster, loesung].at(n - 1) ?? null };
}

// Eine Hilfe als ein Text: Hilfe 1 mit dem gezielten Satz davor. Eine leere Hilfe ergibt null. Nur ältere
// Entwürfe ohne Weg bekommen bei Hilfe 1 einen allgemeinen Satz.
export function hilfe(modul, aufgabe, n, fehlerart, sprache) {
  const { gezielt, text } = hilfeTeile(modul, aufgabe, n, { fehlerart, sprache });
  if (n !== 1) return text;
  const alt = modul.rechenweg(aufgabe).length < 3;
  return [gezielt, text].filter(Boolean).join('\n') || (alt ? sage(meldung('hilfe.allgemein'), sprache) : null);
}

// Beispiel: die einfachste Aufgabe der Stufe und Variante, vollständig vorgerechnet. Zählt nie.
export function beispiel(modul, stufe, variante, sprache) {
  const a = modul.einfachste(stufe, variante ?? modul.stufen.at(stufe - 1).varianten.at(0));
  return { frage: modul.text(a), aufgabe: a, schritte: modul.rechenweg(a).map((x) => sage(x, sprache)), loesung: a.loesung };
}

// Knöpfe für Auswahlfragen (nur bei Aufgaben mit genau einer Lösung): richtig plus typische Fehler.
export function knoepfe(modul, aufgabe, z, wieviele = 3) {
  const falsch = [...new Set(modul.fehler(aufgabe).map((f) => f.wert).filter((w) => w !== undefined))].slice(0, wieviele - 1);
  return z.mische([aufgabe.loesung, ...falsch]);
}

// ---------- Regeln für die Darstellung, für jede Frage prüfbar ----------
// Hochkant, eine Frage pro Bildschirm. Wenig Text, aber alles da und eindeutig.
export const DARSTELLUNG = {
  maxWoerter: 6,          // Anweisung: Verb zuerst, höchstens 6 Wörter
  // Erlaubte Verben am Anfang der Anweisung (deutscher Text). Ein neues Verb kommt bewusst hierher.
  verben: ['Zähle', 'Schreibe', 'Ergänze', 'Ordne', 'Rechne', 'Zerlege'],
  maxZeilenTeile: 7,      // Rechenzeile passt hochkant in eine Zeile
  maxHilfe: 90,           // Zeichen je Hilfe und je gezieltem Satz: ein bis zwei kurze Sätze
  bilder: { zehnerfeld: 10, zwanzigerfeld: 20, hunderterfeld: 100, rechenstrich: 100, stellenwerttafel: 1000000, stellenmaterial: 999, zahlkarten: 1000000, plaettchen: 20 },
  // Geplant (Leitfaden Abschnitt 5): zahlenstrahl, punktefeld, uhr, muenzen. Ein neuer Typ braucht seine Grenze
  // hier, seine größte Zahl in groessteZahl und seine Zeichnung in app/spiel.mjs.
};

// Die größte Zahl, die ein Bild zeigt oder fassen kann. An ihr wird die Grenze des Bildtyps geprüft.
export function groessteZahl(b) {
  switch (b.typ) {
    case 'plaettchen': case 'hunderterfeld': case 'stellenmaterial': return b.da ?? 0;
    case 'zehnerfeld': case 'zwanzigerfeld': return (b.da ?? 0) + (b.dazu ?? 0) + (b.leer ?? 0);
    case 'rechenstrich': {   // von start aus alle Schritte gehen, die größte erreichte Zahl zählt
      let n = b.start, max = n;
      for (const x of b.schritte) { n += x; max = Math.max(max, n); }
      return max;
    }
    case 'stellenwerttafel': return Math.max(10 ** b.stellen.length - 1, ...(b.zahlen ?? []));   // so viel passt hinein
    case 'zahlkarten': return Math.max(...b.zahlen);
    default: return undefined;
  }
}
export function pruefeDarstellung(modul, aufgabe) {
  const d = modul.darstellung(aufgabe), probleme = [];
  const anweisung = sage(d.anweisung, 'de');   // geprüft wird am deutschen Text
  const woerter = anweisung.trim().split(/\s+/);
  if (woerter.length > DARSTELLUNG.maxWoerter) probleme.push(`Anweisung zu lang (${woerter.length} Wörter)`);
  if (!DARSTELLUNG.verben.includes(woerter.at(0).replace(/[.,:!]$/, ''))) probleme.push(`Anweisung beginnt nicht mit einem Verb der Liste: ${anweisung}`);
  if (d.zeile.length > DARSTELLUNG.maxZeilenTeile) probleme.push('Rechenzeile zu lang für hochkant');
  const felder = d.zeile.filter((t) => t.feld).map((t) => t.feld);
  if (felder.length === 0) probleme.push('Kein Antwortfeld');
  if (JSON.stringify(felder) !== JSON.stringify(d.eingabe.felder)) probleme.push('Felder in Zeile und Eingabe passen nicht');
  const antwortteile = Array.isArray(aufgabe.loesung) ? aufgabe.loesung.length : 1;
  if (felder.length !== antwortteile) probleme.push('Anzahl Felder passt nicht zur Antwort');
  for (const b of [d.bild, d.bildAlsHilfe].filter(Boolean)) {
    const grenze = DARSTELLUNG.bilder[b.typ], groesste = groessteZahl(b);
    if (grenze === undefined || groesste === undefined) probleme.push(`Unbekanntes Bild ${b.typ}`);
    else if (groesste > grenze) probleme.push(`Bild ${b.typ} zu groß (${groesste} > ${grenze})`);
  }
  // Ein Rechenstrich als Hilfebild beschriftet nur Zahlen der Aufgabe, keine Zahl der Lösung.
  if (d.bildAlsHilfe?.typ === 'rechenstrich')
    for (const n of d.bildAlsHilfe.beschriftet ?? []) if ([aufgabe.loesung].flat().includes(n)) probleme.push(`Rechenstrich beschriftet ${n} aus der Lösung`);
  // Ein Hilfebild zeigt den Weg, rechnet aber nichts fertig aus: Eine Stellenwerttafel als Hilfe bleibt leer.
  if (d.bildAlsHilfe?.typ === 'stellenwerttafel' && (d.bildAlsHilfe.ziffern ?? []).some((z) => z !== null && z !== undefined))
    probleme.push('Stellenwerttafel als Hilfebild ist nicht leer');
  // Vollständig: Die Aufgabe muss mit dem Gezeigten lösbar sein; das Kind tippt die Antwort in die Felder.
  // Probe: Setzt man die Lösung in die Felder, muss istRichtig gelten.
  const antwort = antwortteile === 1 ? aufgabe.loesung : aufgabe.loesung;
  if (!modul.istRichtig(aufgabe, antwort)) probleme.push('Mit den gezeigten Feldern nicht lösbar');
  return probleme;
}

// ---------- Regeln für die Hilfen, für jede Frage prüfbar (Leitfaden: docs/leitfaden.md) ----------
// Gilt für jeden Knoten unter src/knoten/. Die Entwürfe Plus und Minus und Zerlegen oben erfüllen sie noch nicht.
//   - drei Schritte: der Weg ohne Ergebnis, der erste Schritt mit den echten Zahlen und „?“ am Ende, die Lösung.
//     Weg und erster Schritt dürfen leer sein (null, Entscheidung 58), die Lösung nie. Die Regeln für eine Hilfe
//     gelten nur, wenn es sie gibt.
//   - Hilfe 1 nennt keine Zahl der Lösung, auch keine einzelne Ziffer. Ausgenommen sind nur die Stufenzahlen
//     1, 10, 100 und 1000, die in jeder Erklärung vorkommen („um 1 größer“, „10 Zehner sind 1 Hunderter“).
//     Eine Ziffer innerhalb einer größeren Zahl zählt nicht (die 8 in 483).
//   - die Lösung nennt jede Zahl der Lösung und endet mit der letzten
//   - Stellen wie im Schulbuch: 4Z 1E, nie 4 Z 1 E
//   - jede Hilfe und jeder gezielte Satz höchstens DARSTELLUNG.maxHilfe Zeichen (ein bis zwei kurze Sätze)
//   - jeder Denkfehler hat einen gezielten Satz
// Geprüft wird in jeder Sprache, für die es einen Katalog gibt.
const ohneLuecken = (t) => String(t).replace(/(\d) (?=\d{3}(\D|$))/g, '$1');
const STELLE_GETRENNT = /\d (E|Z|H|T|ZT|HT)(\s|$|[.,:;])/;
const STUFENZAHLEN = [1, 10, 100, 1000];
const nennt = (text, n) => new RegExp(`(^|[^\\d])${n}([^\\d]|$)`).test(ohneLuecken(text));
export function pruefeHilfen(modul, aufgabe, sprache = 'de') {
  const probleme = [], schritte = modul.rechenweg(aufgabe).map((x) => sage(x, sprache));
  if (schritte.length !== 3) return [`Rechenweg hat ${schritte.length} statt 3 Schritte`];
  const leer = (t) => t === null || t === undefined;
  if (leer(schritte.at(2)) || !String(schritte.at(2)).trim()) return ['Die Lösung (Schritt 3) fehlt'];
  for (const [i, t] of schritte.slice(0, 2).entries()) if (!leer(t) && !String(t).trim()) probleme.push(`Hilfe ${i + 1} ist ein leerer Text statt null`);
  const [weg, erster, loesung] = schritte.map((t) => (leer(t) ? null : String(t))), teile = [aufgabe.loesung].flat();
  if (weg) for (const n of teile) if (!STUFENZAHLEN.includes(n) && nennt(weg, n)) probleme.push(`Hilfe 1 nennt ${n} aus der Lösung: ${weg}`);
  if (erster && !erster.trim().endsWith('?')) probleme.push(`Hilfe 2 endet nicht offen mit „?“: ${erster}`);
  for (const n of teile) if (!nennt(loesung, n)) probleme.push(`Lösung nennt ${n} nicht: ${loesung}`);
  const letzte = String(teile.at(-1));
  if (!ohneLuecken(loesung).replace(/[.!]$/, '').endsWith(letzte)) probleme.push(`Lösung endet nicht mit ${letzte}: ${loesung}`);
  for (const t of [weg, erster, loesung].filter(Boolean)) if (STELLE_GETRENNT.test(t)) probleme.push(`Stelle getrennt geschrieben: ${t}`);
  for (const t of [weg, erster, loesung].filter(Boolean)) if (t.length > DARSTELLUNG.maxHilfe) probleme.push(`Hilfe länger als ${DARSTELLUNG.maxHilfe} Zeichen: ${t}`);
  for (const f of modul.fehler(aufgabe)) {
    const satz = f.hinweis ? String(sage(f.hinweis, sprache)).trim() : '';
    if (!satz) probleme.push(`Denkfehler ${f.art} ohne Satz`);
    else if (satz.length > DARSTELLUNG.maxHilfe) probleme.push(`Satz zu ${f.art} länger als ${DARSTELLUNG.maxHilfe} Zeichen: ${satz}`);
  }
  return probleme;
}
