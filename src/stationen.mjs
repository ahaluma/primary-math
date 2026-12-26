// Stationen: Erzeuger, Prüfer, Helfer und Beispiel für jede Stufe.
//
// Texte für das Kind sind Meldungen { id, werte } (src/sprache/). Hilfe und Beispiel machen daraus Text in der
// gewünschten Sprache. Die Module der Aufgabenarten liegen je in einer Datei unter src/knoten/.
import { sage, kataloge, istMeldung, STANDARD } from './sprache/index.mjs';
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
//   rechenweg(aufgabe)                    drei Schritte für die Hilfen, Hilfe 1 und 2 dürfen null sein
//   fehler(aufgabe)                       freiwillig: typische Denkfehler [{ art, trifft(antwort), hinweis }],
//                                         nur wo der Fehler an der Antwort sicher zu erkennen ist (Entscheidung 59)
//   fallen(aufgabe)                       freiwillig: die Denkfehler, in die diese Aufgabe locken kann, etwa
//                                         'nullen' bei 407. Damit übt der Stapel einen wiederkehrenden Fehler
//                                         gezielt (Entscheidung 61).
//   vormachen(aufgabe, fehler)            freiwillig: die falsche Antwort, die dieser Fehler hier ergibt, etwa 47
//                                         bei 407, für „Fehler finden“ (Entscheidung 63)
//   einfachste(stufe, variante)           die einfachste Aufgabe, für das Beispiel, oder null: dann gibt es kein
//                                         Beispiel (Entscheidung 94)
//   text(aufgabe)                         sprachneutrale Kennung, an der der Stapel doppelte Fragen erkennt

export function zufall(seed) {
  let s = seed >>> 0;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  return {
    zahl: (a, b) => a + Math.floor(r() * (b - a + 1)),
    wahl: (xs) => xs.at(Math.floor(r() * xs.length)),
    mische: (xs) => xs.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]),
  };
}

// Schreibweisen vereinheitlichen: " 07 " → 7, "1 000" → 1000. Devanagari-Ziffern für Nepali kommen später
// (Entscheidung 59).
export const zahl = (x) => {
  const t = String(x).replace(/\s/g, '');
  return /^\d+$/.test(t) ? Number(t) : NaN;
};

// Denkfehler sind freiwillig: Ein Modul ohne fehler() hat keine.
const fehlerVon = (modul, aufgabe) => modul.fehler?.(aufgabe) ?? [];

// ======================= Für alle Arten gleich =======================

// Eine Station: 10 Fragen in einem Stapel. Zuerst werden die Lösungen gewählt (verschieden, jede
// Variante der Stufe kommt vor), dann wird jede Frage rückwärts aus ihrer Lösung gebaut.
// Keine Frage doppelt, und das Beispiel der Stufe ist nie dabei.
//
// Angepasst an das Kind (Entscheidung 61, die Werte kommen aus anpassung() in src/datenmodell.mjs):
//   gewichte  { variante: Zahl }: Jede Variante kommt einmal, die übrigen Plätze werden nach Gewicht verteilt.
//             Ohne Gewichte kommen alle Varianten gleich oft.
//   fallen    [Denkfehler]: Fehler, deren Ursache beim Kind erkannt ist. Bis zur Hälfte der Fragen wird eine
//             Aufgabe gewählt, die in einen dieser Fehler locken kann (modul.fallen), soweit der Vorrat sie hergibt.
//   auffrischen  [Denkfehler]: Fehler, deren Ursache überwunden ist. Eine Frage lockt noch hinein (Entscheidung 62).
//   kontrast  [Denkfehler]: Vor jeder Falle für einen dieser Fehler steht eine Aufgabe derselben Form ohne Falle, bei
//             der die falsche Regel noch klappt (erst 47, dann 407). So zeigt sich, wo sie aufhört (Entscheidung 63).
//   vormachen [Denkfehler]: Eine Falle für einen dieser Fehler zeigt die falsche Antwort dazu (modul.vormachen),
//             das Kind schreibt sie richtig: „Fehler finden“. Die Aufgabe bekommt das Feld vorgemacht.
export function plan(varianten, anzahl, gewichte = {}) {
  const rest = anzahl - varianten.length;
  if (rest < 0) throw new Error('Weniger Fragen als Varianten');
  let w = varianten.map((v) => Math.max(0, gewichte[v] ?? 1));
  if (!w.some((x) => x > 0)) w = w.map(() => 1);
  const summe = w.reduce((s, x) => s + x, 0), anteil = w.map((x) => (x / summe) * rest), n = anteil.map(Math.floor);
  // Die übrigen Plätze nach dem größten Rest, bei Gleichstand in der Reihenfolge der Varianten
  const nachRest = anteil.map((x, i) => [x - n[i], i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]);
  for (let k = 0, frei = rest - n.reduce((s, x) => s + x, 0); k < frei; k++) n[nachRest[k][1]]++;
  // Reihum aufschreiben: Ohne Gewichte ist das genau die gleichmäßige Folge a, b, c, a, b, c …
  const zahl = n.map((x) => x + 1), liste = [];
  while (liste.length < anzahl) varianten.forEach((v, i) => { if (zahl[i]-- > 0) liste.push(v); });
  return liste;
}

export function station(modul, z, stufe, anzahl = 10, { gewichte, fallen = [], auffrischen = [], kontrast = [], vormachen = [] } = {}) {
  const { varianten } = modul.stufen.at(stufe - 1);
  const reihe = z.mische(plan(varianten, anzahl, gewichte));
  const vorrat = new Map(varianten.map((v) => [v, modul.loesungen(z, stufe, v, anzahl * 3)]));
  const texte = new Set(varianten.map((v) => modul.einfachste(stufe, v)).filter(Boolean).map((a) => modul.text(a))), fragen = [];
  const neu = (k) => k && !texte.has(modul.text(k));
  let mitFalle = 0, aufgefrischt = 0;
  const partnerFehlt = new Map();   // Variante → Fallen, die noch eine Aufgabe ohne Falle als Kontrast brauchen
  // Sucht im Vorrat eine neue Aufgabe, die in einen der Fehler locken kann, und nimmt sie heraus
  const falle = (liste, v, fehler) => {
    for (let i = 0; i < liste.length; i++) {
      const k = modul.aufgabe(z, liste[i], stufe, v);
      if (neu(k) && modul.fallen(k).some((f) => fehler.includes(f))) { liste.splice(i, 1); return k; }
    }
    return null;
  };
  for (const v of reihe) {
    const liste = vorrat.get(v);
    let a = null;
    // Braucht eine Falle dieser Variante noch ihren Kontrast, kommt zuerst eine Aufgabe ohne Falle
    if ((partnerFehlt.get(v) ?? 0) > 0) {
      // Die geprüfte Aufgabe bleibt: Ein zweiter Bau aus derselben Lösung kann anders ausfallen (der Zufall läuft
      // weiter) und wäre dann ungeprüft, etwa das Beispiel der Stufe oder selbst eine Falle (Entscheidung 85).
      for (let i = 0; i < liste.length && !a; i++) {
        const k = modul.aufgabe(z, liste[i], stufe, v);
        if (neu(k) && !lockt(modul, k, kontrast)) { a = k; liste.splice(i, 1); partnerFehlt.set(v, partnerFehlt.get(v) - 1); }
      }
    }
    // Sonst eine Aufgabe mit Falle, solange das Kind einen erkannten Fehler hat, oder eine zum Auffrischen
    if (!a && modul.fallen && fallen.length && mitFalle < anzahl / 2 && (a = falle(liste, v, fallen))) {
      mitFalle++;
      if (lockt(modul, a, kontrast)) partnerFehlt.set(v, (partnerFehlt.get(v) ?? 0) + 1);
    }
    if (modul.fallen && !a && auffrischen.length && aufgefrischt < 1 && (a = falle(liste, v, auffrischen))) aufgefrischt++;
    while (!a && liste.length) {
      const k = modul.aufgabe(z, liste.shift(), stufe, v);
      if (neu(k)) a = k;
    }
    if (!a) throw new Error(`Zu wenige Lösungen für ${modul.art} Stufe ${stufe} ${v}`);
    texte.add(modul.text(a));
    fragen.push(a);
  }
  return vormachenIn(modul, mitKontrast(modul, fragen, kontrast), vormachen);
}

const lockt = (modul, a, fehler) => fehler.length > 0 && !!modul.fallen && modul.fallen(a).some((f) => fehler.includes(f));

// Kontrastpaare: Vor eine Falle rückt eine Aufgabe derselben Variante, die in keinen Fehler lockt. Gibt es keine,
// bleibt die Falle allein. Die Fragen bleiben dieselben, nur die Reihenfolge ändert sich.
export function mitKontrast(modul, fragen, kontrast) {
  if (!kontrast.length || !modul.fallen) return fragen;
  const raus = [], frei = new Set(fragen);
  for (const a of fragen) {
    if (!frei.has(a)) continue;
    if (lockt(modul, a, kontrast)) {
      const p = fragen.find((k) => frei.has(k) && k !== a && k.variante === a.variante && !modul.fallen(k).length);
      if (p) { raus.push(p); frei.delete(p); }
    }
    raus.push(a); frei.delete(a);
  }
  return raus;
}

// Fehler finden: Die erste Falle für einen der Fehler, zu der das Modul eine falsche Antwort kennt, zeigt diese.
export function vormachenIn(modul, fragen, vormachen) {
  if (!vormachen.length || !modul.vormachen) return fragen;
  for (const [i, a] of fragen.entries()) {
    if (!lockt(modul, a, vormachen)) continue;
    const fehler = modul.fallen(a).find((f) => vormachen.includes(f)), wert = modul.vormachen(a, fehler);
    if (wert === undefined || modul.istRichtig(a, wert)) continue;
    return fragen.with(i, { ...a, vorgemacht: wert });
  }
  return fragen;
}


// Prüfer: prüft genau die Antwort, die das Kind gewählt hat.
export function pruefe(modul, aufgabe, antwort) {
  if (modul.istRichtig(aufgabe, antwort)) return { richtig: true };
  return { richtig: false, fehler: fehlerVon(modul, aufgabe).find((f) => f.trifft(antwort))?.art ?? 'unbekannt' };
}

// Helfer in drei Stufen (Entscheidung 52): 1 der Weg ohne Ergebnis, davor der gezielte Satz zum erkannten
// Denkfehler; 2 der erste Schritt mit den echten Zahlen, am Ende „?“; 3 die Lösung, nach dem dritten Fehlversuch.
// Höchstens drei Stufen, nicht immer drei eigene (Entscheidung 58): Hilfe 1 und Hilfe 2 dürfen leer sein (null im
// Rechenweg), etwa wenn bei einer einschrittigen Aufgabe schon der erste Schritt die Lösung wäre. Die Lösung nie.
//
// hilfeTeile ist die einzige Stelle, die Hilfen zusammenstellt; das Spiel (app/ablauf.mjs) liest sie auch.
// Der Denkfehler wird an der Antwort erkannt (antwort) oder über seine Art benannt (fehlerart).
// Liefert { gezielt, text }: den gezielten Satz (oder null) und den Text der Hilfe n (oder null).
export function hilfeTeile(modul, aufgabe, n, { antwort, fehlerart, sprache } = {}) {
  const schritte = modul.rechenweg(aufgabe).map((x) => sage(x, sprache)), fehler = fehlerVon(modul, aufgabe);
  const f = antwort !== undefined ? fehler.find((x) => x.trifft(antwort))
    : fehlerart ? fehler.find((x) => x.art === fehlerart) : undefined;
  return { gezielt: f ? sage(f.hinweis, sprache) : null, text: schritte.at(n - 1) ?? null };
}

// Eine Hilfe als ein Text: Hilfe 1 mit dem gezielten Satz davor. Eine leere Hilfe ergibt null.
export function hilfe(modul, aufgabe, n, fehlerart, sprache) {
  const { gezielt, text } = hilfeTeile(modul, aufgabe, n, { fehlerart, sprache });
  if (n !== 1) return text;
  return [gezielt, text].filter(Boolean).join('\n') || null;
}

// Beispiel: die einfachste Aufgabe der Stufe und Variante, vollständig vorgerechnet. Zählt nie.
export function beispiel(modul, stufe, variante, sprache) {
  const a = modul.einfachste(stufe, variante ?? modul.stufen.at(stufe - 1).varianten.at(0));
  if (!a) return null;   // Kein Beispiel, wo Vormachen nichts zeigt, was die Aufgabe nicht schon sagt (Entscheidung 94)
  return { frage: modul.text(a), aufgabe: a, schritte: modul.rechenweg(a).map((x) => sage(x, sprache)), loesung: a.loesung };
}

// ---------- Regeln für die Darstellung, für jede Frage prüfbar ----------
// Hochkant, eine Frage pro Bildschirm. Wenig Text, aber alles da und eindeutig.
export const DARSTELLUNG = {
  maxWoerter: 6,          // Anweisung: Verb zuerst, höchstens 6 Wörter
  // Erlaubte Verben am Anfang der Anweisung (deutscher Text). Ein neues Verb kommt bewusst hierher.
  verben: ['Zähle', 'Schreibe', 'Ergänze', 'Ordne', 'Rechne', 'Zerlege', 'Verdopple', 'Halbiere', 'Nutze', 'Runde', 'Überschlage', 'Vergleiche', 'Gehe', 'Drehe', 'Spiegle', 'Zeichne'],
  // Oder eine kurze Frage wie im Schulheft („Welche Zahl fehlt?“), mit einem Fragewort dieser Liste (Entscheidung 88).
  fragewoerter: ['Welche', 'Kann', 'Wo', 'Wie'],   // „Kann das stimmen?“ (Entscheidung 107)
  // Dasselbe für die anderen Sprachen (Entscheidung 118). Eine Anweisung ist auch dort ein Satz mit Verb oder eine Frage.
  sprachen: {
    en: { verben: ['Count', 'Write', 'Fill', 'Read', 'Order', 'Find', 'Split', 'Make', 'Work', 'Swap', 'Use', 'Double', 'Halve', 'Multiply', 'Divide', 'Round',
      'Estimate', 'Add', 'Carry', 'Convert', 'Draw', 'Complete', 'Follow', 'Turn', 'Mirror'],
    fragewoerter: ['What', 'Which', 'How', 'Where', 'Can', 'Could', 'Does'] },
    // Im Nepali steht das Verb am Satzende und das Fragewort irgendwo im Satz (Entscheidung 120).
    ne: { verbAmEnde: true, verben: ['गन', 'लेख', 'मिलाऊ', 'बनाऊ', 'गर', 'साट', 'खोज', 'जोड', 'बढाऊ', 'बदल', 'निकाल', 'कोर', 'पछ्याऊ', 'घुमाऊ', 'सार'],
      fragewoerter: ['के', 'कुन', 'कति', 'कतिवटा', 'कता'] },
  },
  maxZeilenTeile: 7,
  maxOptionen: 4,         // Auswahl: höchstens vier Knöpfe (Entscheidung 104)      // Rechenzeile passt hochkant in eine Zeile
  maxHilfe: 90,           // Zeichen je Hilfe und je gezieltem Satz: ein bis zwei kurze Sätze
  bilder: { zehnerfeld: 10, zwanzigerfeld: 20, hunderterfeld: 100, rechenstrich: 100, sprungstrich: 100000, stellenwerttafel: 1000000, stellenmaterial: 999, zahlkarten: 1000000, plaettchen: 20, rechenkarte: 1000000, punktefeld: 100, schriftlich: 1000000, zahlenstrahl: 1000000, mauer: 1000, paeckchen: 100, waage: 100, muenzen: 10000, uhr: 60, formen: 0, strichliste: 20, saeulen: 1000, figuren: 0, kaestchen: 10, rechteck: 100, wuerfel: 0, koerper: 0 },
  // schriftlich: Zahlen untereinander (Entscheidung 98), zahlenstrahl (Entscheidung 100), mauer (Entscheidung 101), paeckchen (Entscheidung 102),
  // waage: Balkenwaage (Entscheidung 103), muenzen und uhr (Entscheidung 106).
  // Ein neuer Typ braucht seine Grenze
  // hier, seine größte Zahl in groessteZahl und seine Zeichnung in app/spiel.mjs.
};

// Die größte Zahl, die ein Bild zeigt oder fassen kann. An ihr wird die Grenze des Bildtyps geprüft.
export function groessteZahl(b) {
  switch (b.typ) {
    case 'plaettchen': return b.da ?? 0;
    // Material: die Zahl (da), dazu, was dazukommt oder weggeht (Analogie bei Plus und Minus, Entscheidung 72)
    case 'stellenmaterial': return (b.da ?? 0) + (b.dazu ?? 0) + (b.weg ?? 0);
    // Felder: blaue Punkte (da), dazugelegte (dazu), weggenommene (weg) und leere Felder
    case 'hunderterfeld': return (b.da ?? 0) + (b.dazu ?? 0) + (b.weg ?? 0);
    case 'zehnerfeld': case 'zwanzigerfeld': return (b.da ?? 0) + (b.dazu ?? 0) + (b.weg ?? 0) + (b.leer ?? 0);
    case 'rechenstrich': case 'sprungstrich': {   // von start aus alle Schritte gehen (bei Minus nach links), die größte erreichte Zahl zählt
      let n = b.start, max = n;
      for (const x of b.schritte) { n += x; max = Math.max(max, n); }
      return max;
    }
    case 'stellenwerttafel': return Math.max(10 ** b.stellen.length - 1, ...(b.zahlen ?? []));   // so viel passt hinein
    case 'zahlkarten': return Math.max(...b.zahlen);
    case 'schriftlich': return Math.max(...b.zahlen);   // untereinander wie im Heft (Entscheidung 98)
    case 'zahlenstrahl': return b.start + b.anzahl * b.schritt;   // Ausschnitt mit Teilstrichen (Entscheidung 100)
    case 'mauer': return Math.max(0, ...b.reihen.flat().filter(Number.isInteger));   // Zahlenmauer (Entscheidung 101)
    case 'paeckchen': return Math.max(...b.zeilen.flat().filter(Number.isInteger));   // Päckchen (Entscheidung 102)
    case 'muenzen': return b.stuecke.reduce((a, c) => a + c, 0);   // Geld in Cent (Entscheidung 106)
    case 'uhr': return 60;
    case 'formen': return 0;
    case 'strichliste': return Math.max(...b.zeilen.map((z) => z.n));   // Daten (Entscheidung 108)
    case 'saeulen': return b.oben;
    case 'figuren': case 'wuerfel': case 'koerper': return 0;   // Geometrie (Entscheidungen 110 und 111): ohne Zahlen
    case 'kaestchen': return Math.max(0, b.nummern ? b.breite : 0, ...(b.zeichen ?? []).map((z) => Number(z[2])).filter(Number.isInteger));   // Baupläne, Spaltennummern
    case 'rechteck': return Math.max(b.a, b.b);   // Rechteck mit Seitenlängen in cm
    case 'waage': return Math.max(...[...b.links, ...b.rechts].filter(Number.isInteger));   // Balkenwaage (Entscheidung 103)
    case 'rechenkarte': return Math.max(b.a, b.b, b.c);
    case 'punktefeld': return b.reihen * b.spalten;   // Mal und Geteilt: Reihen zu je gleich vielen Punkten (Entscheidung 76)   // die bekannte Aufgabe (Tausch-, Umkehr-, Nachbaraufgaben)
    default: return undefined;
  }
}
export function pruefeDarstellung(modul, aufgabe) {
  const d = modul.darstellung(aufgabe), probleme = [];
  for (const sprache of Object.keys(kataloge)) {
    const anweisung = sage(d.anweisung, sprache), woerter = anweisung.trim().split(/\s+/), { verben, fragewoerter, verbAmEnde = false } = DARSTELLUNG.sprachen[sprache] ?? DARSTELLUNG;
    if (!istMeldung(d.anweisung) && sprache !== STANDARD) continue;   // ein fertiger Satz ist deutsch
    if (woerter.length > DARSTELLUNG.maxWoerter) probleme.push(`Anweisung zu lang (${woerter.length} Wörter): ${anweisung}`);
    const frage = (verbAmEnde ? woerter.some((w) => fragewoerter.includes(w)) : fragewoerter.includes(woerter.at(0))) && anweisung.trim().endsWith('?');
    if (!frage && !verben.includes(woerter.at(verbAmEnde ? -1 : 0).replace(/[.,:!।]$/, ''))) probleme.push(`Anweisung ${verbAmEnde ? 'endet' : 'beginnt'} nicht mit einem Verb der Liste: ${anweisung}`);
  }
  if (d.zeile.length > DARSTELLUNG.maxZeilenTeile) probleme.push('Rechenzeile zu lang für hochkant');
  const felder = d.zeile.filter((t) => t.feld).map((t) => t.feld);
  if (felder.length === 0) probleme.push('Kein Antwortfeld');
  if (JSON.stringify(felder) !== JSON.stringify(d.eingabe.felder)) probleme.push('Felder in Zeile und Eingabe passen nicht');
  const antwortteile = Array.isArray(aufgabe.loesung) ? aufgabe.loesung.length : 1;
  // Auswahl (Entscheidung 104): nur, wo die Antwort keine Zahl ist, mit zwei bis vier Knöpfen und einem Feld.
  // Eine Zahl wird immer getippt, sonst lädt die Auswahl zum Raten ein (Entscheidung 60).
  if (d.eingabe.art === 'auswahl') {
    const werte = (d.eingabe.optionen ?? []).map((o) => o.wert);
    if (werte.length < 2 || werte.length > DARSTELLUNG.maxOptionen) probleme.push(`Auswahl mit ${werte.length} Knöpfen`);
    if (werte.some((w) => /^\d+$/.test(String(w)))) probleme.push('Auswahl mit einer Zahl als Antwort');
    if (!werte.includes(aufgabe.loesung)) probleme.push('Die Lösung ist kein Knopf der Auswahl');
    if (felder.length !== 1) probleme.push('Auswahl mit mehr als einem Feld');
  } else if (d.eingabe.art === 'raster') {
    // Zeichenfeld (Entscheidung 112): ein Feld, gezeichnet wird im Kästchenbild der Aufgabe
    if (felder.length !== 1) probleme.push('Zeichenfeld mit mehr als einem Feld');
    if (d.bild?.typ !== 'kaestchen') probleme.push('Zeichenfeld ohne Kästchenbild');
  } else if (d.eingabe.art && d.eingabe.art !== 'ziffern') probleme.push(`Unbekannte Eingabe ${d.eingabe.art}`);
  if (felder.length !== antwortteile) probleme.push('Anzahl Felder passt nicht zur Antwort');
  for (const b of [d.bild, d.bildAlsHilfe].filter(Boolean)) {
    const grenze = DARSTELLUNG.bilder[b.typ], groesste = groessteZahl(b);
    if (grenze === undefined || groesste === undefined) probleme.push(`Unbekanntes Bild ${b.typ}`);
    else if (groesste > grenze) probleme.push(`Bild ${b.typ} zu groß (${groesste} > ${grenze})`);
  }
  // Ein Rechenstrich (auch mit Sprüngen) als Hilfebild beschriftet nur Zahlen der Aufgabe, keine Zahl der Lösung.
  // Steht dieselbe Zahl schon in der Rechenzeile (5000 + ☐ = 10 000), verrät sie nichts.
  if (['rechenstrich', 'sprungstrich'].includes(d.bildAlsHilfe?.typ))
    for (const n of d.bildAlsHilfe.beschriftet ?? []) if ([aufgabe.loesung].flat().includes(n) && !d.zeile.some((t) => t.zahl === n)) probleme.push(`Rechenstrich beschriftet ${n} aus der Lösung`);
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
// Gilt für jeden Knoten unter src/knoten/.
//   - drei Schritte: der Weg ohne Ergebnis, der erste Schritt mit den echten Zahlen und „?“ am Ende, die Lösung.
//     Weg und erster Schritt dürfen leer sein (null, Entscheidung 58), die Lösung nie. Die Regeln für eine Hilfe
//     gelten nur, wenn es sie gibt.
//   - Hilfe 1 nennt keine Zahl der Lösung, auch keine einzelne Ziffer. Ausgenommen sind nur die Stufenzahlen
//     1, 10, 100 und 1000, die in jeder Erklärung vorkommen („um 1 größer“, „10 Zehner sind 1 Hunderter“).
//     Eine Ziffer innerhalb einer größeren Zahl zählt nicht (die 8 in 483).
//   - die Lösung nennt jede Zahl der Lösung und endet mit der letzten
//   - Stellen wie im Schulbuch: 4Z 1E, nie 4 Z 1 E
//   - jede Hilfe und jeder gezielte Satz höchstens DARSTELLUNG.maxHilfe Zeichen (ein bis zwei kurze Sätze)
//   - jeder Denkfehler, den das Modul hat, hat einen gezielten Satz (Denkfehler sind freiwillig)
// Geprüft wird in jeder Sprache, für die es einen Katalog gibt.
// Tausendertrennung weg, wie der Katalog sie schreibt: deutsch eine Lücke, englisch ein Komma, im Nepali Kommas nach
// Lakh (3,45,678)
const LUECKE = { de: /(\d) (?=\d{3}(\D|$))/g, en: /(\d),(?=\d{3}(\D|$))/g, ne: /(\d),(?=(\d{2},)*\d{3}(\D|$))/g };
const ohneLuecken = (t, sprache = STANDARD) => String(t).replace(LUECKE[sprache] ?? LUECKE[STANDARD], '$1');
// Länge, wie man sie sieht: Vokalzeichen der Devanagari-Schrift sitzen am Buchstaben und zählen nicht extra.
const laenge = (t) => t.replace(/[\p{M}\u200d]/gu, '').length;
const STELLE_GETRENNT = /\d (E|Z|H|T|ZT|HT|O|Th|TTh|HTh)(\s|$|[.,:;])/;
const STUFENZAHLEN = [1, 10, 100, 1000];
const nennt = (text, n, sprache) => new RegExp(`(^|[^\\d])${n}([^\\d]|$)`).test(ohneLuecken(text, sprache));
export function pruefeHilfen(modul, aufgabe, sprache = 'de') {
  const probleme = [], schritte = modul.rechenweg(aufgabe).map((x) => sage(x, sprache));
  if (schritte.length !== 3) return [`Rechenweg hat ${schritte.length} statt 3 Schritte`];
  const leer = (t) => t === null || t === undefined;
  if (leer(schritte.at(2)) || !String(schritte.at(2)).trim()) return ['Die Lösung (Schritt 3) fehlt'];
  for (const [i, t] of schritte.slice(0, 2).entries()) if (!leer(t) && !String(t).trim()) probleme.push(`Hilfe ${i + 1} ist ein leerer Text statt null`);
  const [weg, erster, loesung] = schritte.map((t) => (leer(t) ? null : String(t)));
  // Eine Zeichnung steht als Bild in der Lösung, nicht im Text (Entscheidung 112)
  const eingabe = modul.darstellung?.(aufgabe)?.eingabe;
  // Bei einer Auswahl steht in der Lösung der Text des Knopfs in der Sprache, nicht der gespeicherte Wert („ja“)
  const knopf = (l) => (sprache === STANDARD ? l : String(sage(eingabe.optionen.find((o) => o.wert === l)?.text ?? l, sprache)).toLowerCase());
  const teile = eingabe?.art === 'raster' ? [] : eingabe?.art === 'auswahl' ? [knopf(aufgabe.loesung)] : [aufgabe.loesung].flat();
  if (weg) for (const n of teile) if (!STUFENZAHLEN.includes(n) && nennt(weg, n, sprache)) probleme.push(`Hilfe 1 nennt ${n} aus der Lösung: ${weg}`);
  if (erster && !erster.trim().endsWith('?')) probleme.push(`Hilfe 2 endet nicht offen mit „?“: ${erster}`);
  for (const n of teile) if (!nennt(loesung, n, sprache)) probleme.push(`Lösung nennt ${n} nicht: ${loesung}`);
  const letzte = String(teile.at(-1));
  if (teile.length && !ohneLuecken(loesung, sprache).replace(/[.!।]$/, '').endsWith(letzte)) probleme.push(`Lösung endet nicht mit ${letzte}: ${loesung}`);
  for (const t of [weg, erster, loesung].filter(Boolean)) if (STELLE_GETRENNT.test(t)) probleme.push(`Stelle getrennt geschrieben: ${t}`);
  for (const t of [weg, erster, loesung].filter(Boolean)) if (laenge(t) > DARSTELLUNG.maxHilfe) probleme.push(`Hilfe länger als ${DARSTELLUNG.maxHilfe} Zeichen: ${t}`);
  for (const f of fehlerVon(modul, aufgabe)) {
    const satz = f.hinweis ? String(sage(f.hinweis, sprache)).trim() : '';
    if (!satz) probleme.push(`Denkfehler ${f.art} ohne Satz`);
    else if (laenge(satz) > DARSTELLUNG.maxHilfe) probleme.push(`Satz zu ${f.art} länger als ${DARSTELLUNG.maxHilfe} Zeichen: ${satz}`);
  }
  return probleme;
}
