// Ursachen von Denkfehlern (Entscheidung 62).
//
// Ein Modul erkennt Denkfehler an der Antwort (fehler in src/knoten/<art>.mjs), etwa 'nullen' bei 47 statt 407.
// Viele dieser Fehler haben dieselbe Ursache, auch über Arten hinweg: Die vergessene Null beim Schreiben einer Zahl,
// beim Bündeln und später die vergessene Null im Quotienten der schriftlichen Division kommen alle daher, dass die
// Null als Platzhalter nicht sitzt. Die Anpassung (anpassung in src/datenmodell.mjs) rechnet deshalb mit Ursachen:
// Was in einer Art auffällt, bringt auch in den anderen Arten Aufgaben, die in denselben Fehler locken können.
//
// Grundlage ist die Fehlerforschung zur Grundschulmathematik (Radatz, Gerster, Padberg und Benz; Brown und Burton):
// Die meisten Fehler sind systematisch und gehen auf wenige Ursachen zurück.

// Die Ursachen. Eine neue kommt hierher, wenn ein Modul einen Fehler erkennt, der in mehreren Arten vorkommt.
// wurzel: die Stufe, auf der die Ursache am einfachsten zu üben ist. Hält sich eine erkannte Ursache lange, kommt
// diese Stufe einmal als Wiederholung dran (Entscheidung 63, heuteDran in src/datenmodell.mjs).
export const URSACHEN = {
  null_platzhalter: { text: 'Die Null als Platzhalter einer leeren Stelle fehlt oder kommt doppelt (47 statt 407)',
    wurzel: { art: 'zahlen', stufe: 4 } },   // H Z E mit Null im Innern und Bündeln
  zahlendreher: { text: 'Ziffern vertauscht, weil im Deutschen die Einer zuerst gesprochen werden (64 statt 46)',
    wurzel: { art: 'zahlen', stufe: 3 } },   // Zehner und Einer bis 100
  um_eins: { text: 'Um eins verzählt, oft weil die Startzahl mitgezählt wird', wurzel: { art: 'zahlen', stufe: 1 } },
  // Kommt beim Ergänzen zuerst vor und später beim Abziehen über Stufenzahlen (1000 − 643) und beim schriftlichen
  // Subtrahieren über Nullen (Entscheidung 69).
  stellen_einzeln: { text: 'Jede Stelle für sich zu 10 ergänzt, ohne den Übertrag (37 + 73 = 100 statt 37 + 63)',
    wurzel: { art: 'zerlegen', stufe: 3 } },   // zu 100 ergänzen
  // Plus und Minus im Kopf (Entscheidung 71). Kommen später beim halbschriftlichen und schriftlichen Rechnen wieder.
  uebertrag: { text: 'Beim Plus über den Zehner den Übertrag vergessen, jede Stelle für sich (47 + 8 = 45)',
    wurzel: { art: 'plusminus', stufe: 3 } },   // bis 20 mit Übergang, wo er zuerst vorkommt (Entscheidung 72)
  kleiner_von_groesser: { text: 'Beim Minus an jeder Stelle die kleinere Ziffer von der größeren abgezogen (53 − 8 = 55)',
    wurzel: { art: 'plusminus', stufe: 3 } },
  // Tausch-, Umkehr-, Nachbaraufgaben (Entscheidung 73). Das Gleichheitszeichen als „rechne aus“ kommt bei den
  // Gleichungen mit Platzhaltern wieder (3 + ☐ = 8 → 11), die falsche Richtung bei Hilfsaufgaben im halbschriftlichen
  // Rechnen (63 − 19 = 63 − 20 + 1).
  gleichheitszeichen: { text: 'Das Gleichheitszeichen als „rechne aus“ gelesen statt als „gleich viel“ (2 + 9 = 9 + 11)',
    wurzel: { art: 'beziehungen', stufe: 1 } },
  ausgleich_richtung: { text: 'Bei einer Nachbar- oder Hilfsaufgabe in die falsche Richtung ausgeglichen (15 − 9: 5 − 1 statt 5 + 1)',
    wurzel: { art: 'beziehungen', stufe: 1 } },
  // Größen (Entscheidung 103): mit der falschen Umrechnungszahl gerechnet. Kommt bei Längen, Gewichten, Hohlmaßen,
  // Zeit und Kommazahlen vor, am einfachsten zu üben bei Meter und Zentimeter.
  umrechnung: { text: 'Mit der falschen Umrechnungszahl gerechnet (1 h = 100 min, 1,25 kg = 125 g)',
    wurzel: { art: 'laengen', stufe: 2 } },
};

// Welcher erkannte Denkfehler zu welcher Ursache gehört, je Art und Variante. '*' gilt für alle Varianten der Art.
// Ein Denkfehler, der hier nicht steht, bleibt seine eigene Ursache und wirkt nur in seiner Art.
export const ZUORDNUNG = {
  zahlen: {
    '*': { nullen: 'null_platzhalter', null_vergessen: 'null_platzhalter', zu_viele_nullen: 'null_platzhalter', um_eins: 'um_eins' },
    // 'vertauscht' heißt bei Zahlen mit Ziffern ein Zahlendreher, bei zwei Zahlen (Vorgänger, Nachbarn) nur die
    // falsche Reihenfolge der Antworten. Das ist eine andere Ursache.
    stellenwert: { vertauscht: 'zahlendreher' },
    zahlwort: { vertauscht: 'zahlendreher' },
    hunderterfeld: { vertauscht: 'zahlendreher' },
  },
  zerlegen: {
    '*': { jede_stelle_zehn: 'stellen_einzeln', um_eins: 'um_eins', nullen: 'null_platzhalter' },
  },
  plusminus: {
    '*': { um_eins: 'um_eins', nullen: 'null_platzhalter', ohne_uebertrag: 'uebertrag', kleiner_von_groesser: 'kleiner_von_groesser' },
  },
  beziehungen: {
    '*': { gleichheitszeichen: 'gleichheitszeichen', falsche_richtung: 'ausgleich_richtung' },
  },
  // Gleichungen mit Platzhaltern (Entscheidung 75): keine neue Ursache, die Fehler kommen aus den Vorgängern.
  platzhalter: {
    '*': { gleichheitszeichen: 'gleichheitszeichen', um_eins: 'um_eins', kleiner_von_groesser: 'kleiner_von_groesser', ohne_uebertrag: 'uebertrag' },
  },
  // Verdoppeln und Halbieren (Entscheidung 77): Der vergessene Übertrag beim Verdoppeln (36 → 62) ist derselbe wie
  // beim Plus. Die übrigen Fehler (eine Stelle, nebeneinander, Ziffern einzeln halbiert) wirken nur in dieser Art.
  verdoppeln: {
    '*': { um_eins: 'um_eins', ohne_uebertrag: 'uebertrag' },
  },
  // Kleines Einmaleins und Geteilt und Rest (Entscheidung 90): Verzählt ist derselbe Fehler wie überall, die
  // vergessene Null bei großen Zahlen (3500 : 7 = 50) dieselbe wie beim Schreiben von Zahlen.
  einmaleins: {
    '*': { um_eins: 'um_eins' },
  },
  teilen: {
    '*': { nullen: 'null_platzhalter' },
  },
  grosseseins: {
    '*': { nullen: 'null_platzhalter' },
  },
  // Halbschriftlich rechnen (Entscheidung 93): Übertrag, Ziffern vertauscht und falsche Richtung beim Ausgleichen
  // sind dieselben Fehler wie im Kopf. Einer vergessen und Teil vergessen gibt es nur hier.
  halbschriftlich: {
    '*': { ohne_uebertrag: 'uebertrag', kleiner_von_groesser: 'kleiner_von_groesser', falsche_richtung: 'ausgleich_richtung' },
  },
  // Rechengesetze (Entscheidung 95): Bei der Konstanz der Differenz in die falsche Richtung verändert ist derselbe
  // Fehler wie beim Ausgleichen einer Hilfsaufgabe. Die anderen gibt es nur hier.
  rechengesetze: {
    '*': { falsche_richtung: 'ausgleich_richtung' },
  },
  // Runden und Überschlagen (Entscheidung 96): alle Denkfehler nur in dieser Art, darum kein Eintrag.
  // Gerade, ungerade, Teiler (Entscheidung 97): in Einerschritten statt in Zweierschritten gezählt ist um eins daneben.
  teilbarkeit: {
    '*': { um_eins: 'um_eins' },
  },
  // Schriftlich (Entscheidung 98): Übertrag vergessen und kleinere von größerer Ziffer sind dieselben Fehler wie im
  // Kopf und beim halbschriftlichen Rechnen. Nicht verringert nach dem Entbündeln gibt es nur hier.
  schriftlichPlus: {
    '*': { ohne_uebertrag: 'uebertrag' },
  },
  schriftlichMinus: {
    '*': { kleiner_von_groesser: 'kleiner_von_groesser' },
  },
  // Schriftlich multiplizieren und dividieren (Entscheidung 99): Übertrag und vergessene Null wie überall.
  schriftlichMal: {
    '*': { ohne_uebertrag: 'uebertrag' },
  },
  schriftlichGeteilt: {
    '*': { null_vergessen: 'null_platzhalter' },
  },
  // Zahlenstrahl (Entscheidung 100): einen Strich daneben ist verzählt.
  zahlenstrahl: {
    '*': { um_eins: 'um_eins' },
  },
  // Größen (Entscheidung 103): falsche Umrechnungszahl, auch die Stellen nach dem Komma nicht beachtet.
  laengen: { '*': { falscher_faktor: 'umrechnung' } },
  massen: { '*': { falscher_faktor: 'umrechnung' } },
  hohlmasse: { '*': { falscher_faktor: 'umrechnung' } },
  zeitspannen: { '*': { als_hundert: 'umrechnung', falscher_faktor: 'umrechnung' } },
  komma: { '*': { nur_ziffern: 'umrechnung' } },
};

// Die Ursache eines erkannten Denkfehlers. Ohne Eintrag ist es 'art.fehler', eine Ursache nur für diese Art.
export function ursacheVon(art, variante, fehler) {
  const z = ZUORDNUNG[art] ?? {};
  return z[variante]?.[fehler] ?? z['*']?.[fehler] ?? `${art}.${fehler}`;
}

// Alle Denkfehler einer Art, die zu einer der Ursachen gehören. So wird aus „die Null fehlt“ die Liste der Fehler,
// auf die die Fallen des Moduls in dieser Art zeigen (fallen in src/knoten/<art>.mjs).
export function fehlerZu(art, ursachen) {
  const gesucht = new Set(ursachen), raus = new Set();
  for (const liste of Object.values(ZUORDNUNG[art] ?? {}))
    for (const [fehler, u] of Object.entries(liste)) if (gesucht.has(u)) raus.add(fehler);
  for (const u of gesucht) if (u.startsWith(`${art}.`)) raus.add(u.slice(art.length + 1));
  return [...raus].sort();
}
