// Aufgabenwald für die Grundschule, Klasse 1 bis 4, nach dem Hamburger Bildungsplan Mathematik Grundschule (2022).
// Ein Knoten ist eine Aufgabenart. Ihre Stufen sind dieselbe Art, nur schwerer. Jede Stufe nennt die Klasse,
// in die sie im Bildungsplan gehört; das ist ein Wegweiser, keine Sperre: Es zählt nur, was das Kind kann.
// Eine Kante [von, vonStufe, nach, nachStufe] heißt: „nach“ auf Stufe nachStufe öffnet sich erst,
// wenn „von“ auf Stufe vonStufe gekonnt ist. Die erste Kante auf Stufe 1 einer Art ist ihr Hauptvorgänger:
// Folgt man nur diesen, entsteht der Wald. Arten ohne Kante sind die Wurzeln und starten parallel.

export const LEITIDEEN = {
  zahl: 'Zahl und Operation',
  groessen: 'Größen und Messen',
  muster: 'Muster, Strukturen und funktionaler Zusammenhang',
  raum: 'Raum und Form',
  daten: 'Daten und Zufall',
};

const s = (klasse, text) => ({ klasse, text });

export const arten = {
  // ---------- Zahl und Operation ----------
  zahlen: { name: 'Zahlen darstellen und ordnen', leitidee: 'zahl', stufen: [
    s(1, 'bis 10: zählen, Mengen, Zahlbilder'),
    s(1, 'bis 20: Zehner und Einer, Vorgänger, Nachfolger, vergleichen'),
    s(2, 'bis 100: Hunderterfeld, Stellenwerttafel Z E, Nachbarzehner'),
    s(3, 'bis 1000: T H Z E, Stufenzahlen, Nachbarhunderter'),
    s(4, 'bis 1 000 000: Stellenwerte bis HT, Zahlwörter'),
  ] },
  zahlenstrahl: { name: 'Zahlenstrahl', leitidee: 'zahl', stufen: [
    s(1, 'bis 20 ablesen und eintragen'),
    s(2, 'bis 100, Einer-, Zweier-, Fünferschritte'),
    s(3, 'bis 1000, ungewohnte Skala'),
    s(4, 'bis 1 000 000'),
  ] },
  zerlegen: { name: 'Zerlegen und Ergänzen', leitidee: 'zahl', stufen: [
    s(1, 'Partnerzahlen bis 10'),
    s(1, 'Zerlegen bis 20, Ergänzen zur 10'),
    s(2, 'Ergänzen zum Nachbarzehner und zu 100'),
    s(3, 'Ergänzen zum Nachbarhunderter und zu 1000'),
    s(4, 'Ergänzen zu 10 000 und 100 000'),
  ] },
  verdoppeln: { name: 'Verdoppeln und Halbieren', leitidee: 'zahl', stufen: [
    s(1, 'bis 20'),
    s(2, 'bis 100, auch ungerade Zehner'),
    s(3, 'bis 1000'),
  ] },
  teilbarkeit: { name: 'Gerade, ungerade, Teiler', leitidee: 'zahl', stufen: [
    s(1, 'gerade und ungerade bis 20'),
    s(2, 'gerade und ungerade bis 100, Quadratzahlen'),
    s(3, 'Teiler, Vielfache, Quersumme'),
  ] },
  plusminus: { name: 'Plus und Minus im Kopf', leitidee: 'zahl', stufen: [
    s(1, 'bis 10'),
    s(1, 'bis 20 ohne Zehnerübergang'),
    s(1, 'bis 20 mit Zehnerübergang'),
    s(2, 'bis 100 ohne Übergang, Analogieaufgaben'),
    s(2, 'bis 100 mit Übergang'),
    s(3, 'bis 1000 mit Stufenzahlen und Analogien'),
    s(4, 'große Zahlen: Tausender plus und minus'),
  ] },
  beziehungen: { name: 'Tausch-, Umkehr-, Nachbaraufgaben', leitidee: 'zahl', stufen: [
    s(1, 'bis 20'),
    s(2, 'bis 100'),
  ] },
  platzhalter: { name: 'Gleichungen mit Platzhaltern', leitidee: 'zahl', stufen: [
    s(1, '3 + ? = 8 bis 20'),
    s(2, '? − 7 = 25 bis 100'),
    s(3, 'mit Mal und Geteilt'),
    s(4, 'zwei Rechenschritte: 3 · ? + 5 = 26'),
  ] },
  einmaleins: { name: 'Kleines Einmaleins', leitidee: 'zahl', stufen: [
    s(2, 'Grundvorstellung: Punktefelder, gleiche Summanden'),
    s(2, 'Kernaufgaben: mal 1, 2, 5, 10'),
    s(2, 'abgeleitete Reihen: 3, 4, 6 bis 9'),
    s(2, 'alle Reihen gemischt, auswendig'),
  ] },
  teilen: { name: 'Geteilt und Rest', leitidee: 'zahl', stufen: [
    s(2, 'Aufteilen und Verteilen, Umkehraufgabe'),
    s(3, 'Division mit Rest'),
    s(4, 'große Zahlen durch einstellige Zahlen im Kopf'),
  ] },
  grosseseins: { name: 'Zehner- und großes Einmaleins', leitidee: 'zahl', stufen: [
    s(3, 'mal und durch 10 und 100, Zehner-Einmaleins (3 · 40)'),
    s(3, 'großes Einmaleins herleiten (13 · 7)'),
    s(4, 'mit Nullen bis zur Million (40 · 300, 24 000 : 6)'),
  ] },
  rechengesetze: { name: 'Rechengesetze und geschickt rechnen', leitidee: 'zahl', stufen: [
    s(3, 'Vertauschen und Verbinden'),
    s(3, 'Verteilen, Malkreuz'),
    s(4, 'geschickt rechnen, Rechenwege vergleichen'),
  ] },
  halbschriftlich: { name: 'Halbschriftlich rechnen', leitidee: 'zahl', stufen: [
    s(2, 'Plus und Minus bis 100: schrittweise, Hilfsaufgabe'),
    s(3, 'Plus und Minus bis 1000'),
    s(3, 'Mal und Geteilt bis 1000 (7 · 34, 96 : 4)'),
    s(4, 'flexibel mit großen Zahlen, Fehler finden'),
  ] },
  runden: { name: 'Runden und Überschlagen', leitidee: 'zahl', stufen: [
    s(3, 'auf Zehner und Hunderter runden'),
    s(3, 'Überschlag bei Plus und Minus'),
    s(4, 'große Zahlen, Überschlag bei Mal und Geteilt, „Kann das stimmen?“'),
  ] },
  schriftlichPlus: { name: 'Schriftlich addieren', leitidee: 'zahl', stufen: [
    s(3, 'ohne Übertrag'),
    s(3, 'mit Übertrag'),
    s(4, 'mehrere Zahlen, bis zur Million'),
  ] },
  schriftlichMinus: { name: 'Schriftlich subtrahieren', leitidee: 'zahl', stufen: [
    s(3, 'ohne Übertrag'),
    s(3, 'mit Übertrag'),
    s(4, 'über Nullen, bis zur Million, Probe'),
  ] },
  schriftlichMal: { name: 'Schriftlich multiplizieren', leitidee: 'zahl', stufen: [
    s(4, 'mal einstellige Zahl'),
    s(4, 'mal zweistellige Zahl'),
  ] },
  schriftlichGeteilt: { name: 'Schriftlich dividieren', leitidee: 'zahl', stufen: [
    s(4, 'durch einstellige Zahl, ohne Rest'),
    s(4, 'mit Rest, Probe mit Mal'),
  ] },
  sach: { name: 'Sachaufgaben', leitidee: 'zahl', stufen: [
    s(1, 'Rechengeschichten zu Bildern'),
    s(2, 'ein Schritt bis 100'),
    s(2, 'mit Mal und Geteilt'),
    s(3, 'zwei Schritte, mit Größen'),
    s(4, 'mehrere Schritte, überflüssige Angaben, Plausibilität'),
  ] },

  // ---------- Größen und Messen ----------
  geld: { name: 'Geld', leitidee: 'groessen', stufen: [
    s(1, 'Euro bis 20 €: Münzen und Scheine, wechseln'),
    s(2, 'Euro und Cent bis 100'),
    s(2, 'bezahlen und Rückgeld'),
    s(3, 'Cent und Euro umrechnen, bis 1000 €'),
  ] },
  uhr: { name: 'Uhr und Zeitpunkte', leitidee: 'groessen', stufen: [
    s(1, 'Tagesverlauf, volle Stunden'),
    s(2, 'halbe und Viertelstunden'),
    s(2, 'minutengenau, 60-Minuten-Struktur'),
  ] },
  zeitspannen: { name: 'Zeitspannen', leitidee: 'groessen', stufen: [
    s(2, 'Dauer in vollen Stunden'),
    s(3, 'Dauer in Stunden und Minuten, umrechnen'),
    s(4, 'Sekunden bis Jahre, über Mitternacht'),
  ] },
  laengen: { name: 'Längen', leitidee: 'groessen', stufen: [
    s(1, 'Meter, vergleichen und schätzen'),
    s(2, 'cm und m, mit dem Lineal messen und zeichnen'),
    s(3, 'dm und km, in Nachbareinheiten umrechnen'),
    s(4, 'mm, alle Einheiten'),
  ] },
  massen: { name: 'Gewichte', leitidee: 'groessen', stufen: [
    s(2, 'leichter und schwerer, Balkenwaage'),
    s(3, 'g und kg, wiegen, umrechnen'),
    s(4, 't'),
  ] },
  hohlmasse: { name: 'Hohlmaße', leitidee: 'groessen', stufen: [
    s(4, 'l und ml, Gefäße füllen'),
    s(4, 'umrechnen, ½ l, ¼ l, ¾ l'),
  ] },
  komma: { name: 'Größen mit Komma', leitidee: 'groessen', stufen: [
    s(4, 'Geld: 3,45 € in Cent und zurück'),
    s(4, 'Längen und Gewichte: 2,05 m, 1,5 kg'),
  ] },
  brueche: { name: 'Brüche bei Größen', leitidee: 'groessen', stufen: [
    s(4, 'Hälfte, Viertel, Dreiviertel von 1 h, 1 kg, 1 m'),
    s(4, 'Zehntel und Bruchteile vergleichen'),
  ] },

  // ---------- Muster, Strukturen und funktionaler Zusammenhang ----------
  muster: { name: 'Muster und Folgen', leitidee: 'muster', stufen: [
    s(1, 'Formenmuster fortsetzen'),
    s(1, 'strukturierte Päckchen bis 20'),
    s(2, 'Zahlenfolgen bis 100, Regel beschreiben'),
    s(3, 'Zahlenfolgen bis 1000, Regel finden'),
    s(4, 'große Zahlenfolgen, Gleichheit von Termen'),
  ] },
  mauern: { name: 'Zahlenmauern und Rechendreiecke', leitidee: 'muster', stufen: [
    s(2, 'drei Steine bis 20'),
    s(2, 'drei Steine bis 100'),
    s(2, 'Lücken unten und in der Mitte'),
    s(3, 'vier Steine bis 1000, forschen'),
  ] },
  zuordnungen: { name: 'Zuordnungen und Tabellen', leitidee: 'muster', stufen: [
    s(1, 'Eins-zu-eins-Zuordnung'),
    s(2, 'Anzahl und Preis in Tabellen'),
    s(3, 'proportionale Tabellen'),
    s(4, 'funktionale Beziehungen: Weg und Zeit'),
  ] },

  // ---------- Raum und Form ----------
  lage: { name: 'Lage und Wege', leitidee: 'raum', stufen: [
    s(1, 'oben, unten, vor, hinter, rechts, links'),
    s(2, 'Lage aus anderer Sicht, Wegepläne'),
    s(3, 'Wege auf Karten beschreiben'),
    s(4, 'gedanklich orientieren und drehen'),
  ] },
  wuerfelbau: { name: 'Würfelbauwerke', leitidee: 'raum', stufen: [
    s(1, 'nach Bild bauen'),
    s(2, 'Würfel zählen'),
    s(3, 'Baupläne und Ansichten'),
    s(4, 'Ansichten gedanklich zuordnen'),
  ] },
  figuren: { name: 'Ebene Figuren', leitidee: 'raum', stufen: [
    s(1, 'Dreieck, Viereck, Kreis erkennen'),
    s(2, 'Quadrat, Rechteck, Vieleck, Ecken und Seiten'),
    s(3, 'Eigenschaften vergleichen'),
    s(4, 'klassifizieren und genau zeichnen'),
  ] },
  flaeche: { name: 'Umfang und Fläche', leitidee: 'raum', stufen: [
    s(2, 'Figuren aus Einheitsquadraten, Umfang zählen'),
    s(3, 'Flächen durch Auslegen vergleichen'),
    s(4, 'Umfang und Fläche von Rechtecken'),
  ] },
  koerper: { name: 'Körper', leitidee: 'raum', stufen: [
    s(1, 'Würfel und Kugel, rollen und kippen'),
    s(2, 'Quader, Ecken, Kanten, Flächen'),
    s(3, 'Körper vergleichen und skizzieren'),
    s(4, 'Zylinder, Kegel, Pyramide, Netze'),
  ] },
  symmetrie: { name: 'Spiegeln und Symmetrie', leitidee: 'raum', stufen: [
    s(1, 'spiegeln und falten'),
    s(2, 'Symmetrieachsen einzeichnen'),
    s(3, 'Spiegelbilder im Raster zeichnen'),
    s(4, 'Achsensymmetrie beschreiben'),
  ] },
  vergroessern: { name: 'Vergrößern und Verkleinern', leitidee: 'raum', stufen: [
    s(4, 'im Raster doppelt und halb so groß'),
    s(4, 'Maßstab 1 : 10 und 1 : 100'),
  ] },

  // ---------- Daten und Zufall ----------
  daten: { name: 'Daten erfassen und darstellen', leitidee: 'daten', stufen: [
    s(1, 'Strichliste und Säulen bis 20'),
    s(2, 'Tabellen und Säulendiagramme bis 100'),
    s(3, 'Diagramme mit Skala in Zehnern'),
    s(4, 'Diagramme kritisch lesen, große Werte'),
  ] },
  kombinatorik: { name: 'Alle Möglichkeiten finden', leitidee: 'daten', stufen: [
    s(1, 'zwei Dinge anordnen, durch Probieren'),
    s(2, 'drei Dinge anordnen, Baumdiagramm'),
    s(3, 'systematisch mit Tabellen'),
    s(4, 'mit und ohne Reihenfolge'),
  ] },
  zufall: { name: 'Zufall und Chancen', leitidee: 'daten', stufen: [
    s(1, 'sicher, möglich, unmöglich'),
    s(2, 'Würfel und Münze: Häufigkeiten mit Strichliste'),
    s(3, 'Häufigkeiten deuten, fair oder unfair'),
    s(4, 'Chancen schätzen und vergleichen'),
  ] },
  nim: { name: 'Strategiespiele (NIM)', leitidee: 'daten', stufen: [
    s(1, 'Feldlänge 10, Gewinnzug finden'),
    s(2, 'Feldlänge 15, Strategie beschreiben'),
  ] },
};

// [von, vonStufe, nach, nachStufe] ist zwingend: Die Stufe öffnet sich erst, wenn der Vorgänger gekonnt ist.
// [von, vonStufe, nach, nachStufe, 'e'] ist empfohlen: Sie sperrt nichts, lenkt aber die Reihenfolge.
// Alle Kanten gelten als UND. Erste zwingende Kante auf Stufe 1 = Hauptvorgänger.
export const kanten = [
  // Zahl und Operation
  ['zahlen', 2, 'zahlenstrahl', 1], ['zahlen', 3, 'zahlenstrahl', 2], ['zahlen', 4, 'zahlenstrahl', 3], ['zahlen', 5, 'zahlenstrahl', 4],
  ['zahlen', 1, 'zerlegen', 1], ['zahlen', 2, 'zerlegen', 2], ['zahlen', 3, 'zerlegen', 3], ['zahlen', 4, 'zerlegen', 4], ['zahlen', 5, 'zerlegen', 5],
  ['zahlen', 2, 'verdoppeln', 1], ['plusminus', 2, 'verdoppeln', 1, 'e'], ['zahlen', 3, 'verdoppeln', 2], ['zahlen', 4, 'verdoppeln', 3],
  ['verdoppeln', 1, 'teilbarkeit', 1], ['zahlen', 3, 'teilbarkeit', 2], ['einmaleins', 4, 'teilbarkeit', 3], ['zahlen', 4, 'teilbarkeit', 3],
  ['zerlegen', 1, 'plusminus', 1], ['zerlegen', 2, 'plusminus', 3], ['zahlen', 3, 'plusminus', 4], ['zerlegen', 3, 'plusminus', 5],
  ['zahlen', 4, 'plusminus', 6], ['zerlegen', 4, 'plusminus', 6], ['zahlen', 5, 'plusminus', 7],
  ['plusminus', 2, 'beziehungen', 1], ['plusminus', 4, 'beziehungen', 2],
  ['beziehungen', 1, 'platzhalter', 1], ['plusminus', 5, 'platzhalter', 2], ['beziehungen', 2, 'platzhalter', 2], ['teilen', 1, 'platzhalter', 3], ['einmaleins', 4, 'platzhalter', 3], ['zahlen', 4, 'platzhalter', 3],
  ['plusminus', 3, 'einmaleins', 1], ['verdoppeln', 1, 'einmaleins', 1, 'e'], ['zahlen', 3, 'einmaleins', 1], ['verdoppeln', 2, 'einmaleins', 3, 'e'],
  ['einmaleins', 2, 'teilen', 1], ['einmaleins', 4, 'teilen', 2], ['grosseseins', 3, 'teilen', 3],
  ['einmaleins', 4, 'grosseseins', 1], ['zahlen', 4, 'grosseseins', 1], ['halbschriftlich', 3, 'grosseseins', 2], ['zahlen', 5, 'grosseseins', 3],
  ['einmaleins', 4, 'rechengesetze', 1], ['plusminus', 5, 'rechengesetze', 1], ['grosseseins', 1, 'rechengesetze', 2], ['grosseseins', 3, 'rechengesetze', 3],
  ['plusminus', 4, 'halbschriftlich', 1], ['plusminus', 6, 'halbschriftlich', 2], ['einmaleins', 4, 'halbschriftlich', 3], ['grosseseins', 1, 'halbschriftlich', 3], ['zahlen', 5, 'halbschriftlich', 4],
  ['zahlen', 4, 'runden', 1], ['zahlenstrahl', 3, 'runden', 1, 'e'], ['plusminus', 6, 'runden', 2], ['zahlen', 5, 'runden', 3], ['grosseseins', 3, 'runden', 3],
  ['halbschriftlich', 2, 'schriftlichPlus', 1], ['zahlen', 4, 'schriftlichPlus', 1], ['zahlen', 5, 'schriftlichPlus', 3],
  ['schriftlichPlus', 1, 'schriftlichMinus', 1], ['schriftlichPlus', 2, 'schriftlichMinus', 2], ['zahlen', 5, 'schriftlichMinus', 3],
  ['grosseseins', 2, 'schriftlichMal', 1], ['schriftlichPlus', 2, 'schriftlichMal', 1], ['runden', 2, 'schriftlichMal', 1, 'e'],
  ['schriftlichMal', 1, 'schriftlichGeteilt', 1], ['teilen', 2, 'schriftlichGeteilt', 1], ['schriftlichMinus', 2, 'schriftlichGeteilt', 1],
  ['plusminus', 1, 'sach', 1], ['plusminus', 4, 'sach', 2], ['einmaleins', 4, 'sach', 3], ['teilen', 1, 'sach', 3],
  ['geld', 4, 'sach', 4], ['laengen', 3, 'sach', 4], ['halbschriftlich', 2, 'sach', 4], ['runden', 2, 'sach', 5], ['komma', 1, 'sach', 5],
  // Größen und Messen
  ['zahlen', 2, 'geld', 1], ['plusminus', 2, 'geld', 1], ['zahlen', 3, 'geld', 2], ['plusminus', 5, 'geld', 3], ['zahlen', 4, 'geld', 4], ['grosseseins', 1, 'geld', 4],
  ['zahlen', 3, 'uhr', 3], ['einmaleins', 2, 'uhr', 3],
  ['uhr', 1, 'zeitspannen', 1], ['plusminus', 2, 'zeitspannen', 1], ['uhr', 3, 'zeitspannen', 2], ['plusminus', 5, 'zeitspannen', 2], ['einmaleins', 4, 'zeitspannen', 3],
  ['zahlen', 3, 'laengen', 2], ['zahlen', 4, 'laengen', 3], ['grosseseins', 1, 'laengen', 3],
  ['zahlen', 4, 'massen', 2], ['grosseseins', 1, 'massen', 2], ['zahlen', 5, 'massen', 3],
  ['massen', 2, 'hohlmasse', 1], ['brueche', 1, 'hohlmasse', 2],
  ['geld', 4, 'komma', 1], ['laengen', 3, 'komma', 2], ['massen', 2, 'komma', 2],
  ['teilen', 2, 'brueche', 1], ['uhr', 2, 'brueche', 1, 'e'], ['zeitspannen', 2, 'brueche', 1, 'e'], ['massen', 2, 'brueche', 1],
  // Muster und Strukturen
  ['plusminus', 2, 'muster', 2], ['zahlen', 3, 'muster', 3], ['zahlen', 4, 'muster', 4], ['zahlen', 5, 'muster', 5], ['platzhalter', 3, 'muster', 5, 'e'],
  ['plusminus', 3, 'mauern', 1], ['plusminus', 5, 'mauern', 2], ['platzhalter', 2, 'mauern', 3], ['plusminus', 6, 'mauern', 4],
  ['einmaleins', 2, 'zuordnungen', 2], ['geld', 2, 'zuordnungen', 2, 'e'], ['einmaleins', 4, 'zuordnungen', 3], ['grosseseins', 3, 'zuordnungen', 4], ['zeitspannen', 2, 'zuordnungen', 4, 'e'],
  // Raum und Form
  ['lage', 1, 'wuerfelbau', 1], ['zahlen', 1, 'wuerfelbau', 2], ['lage', 2, 'wuerfelbau', 3], ['lage', 3, 'wuerfelbau', 4],
  ['figuren', 2, 'flaeche', 1], ['plusminus', 2, 'flaeche', 1], ['einmaleins', 4, 'flaeche', 3], ['laengen', 2, 'flaeche', 3],
  ['figuren', 2, 'koerper', 2], ['wuerfelbau', 2, 'koerper', 2, 'e'], ['figuren', 3, 'koerper', 4], ['wuerfelbau', 3, 'koerper', 4],
  ['figuren', 1, 'symmetrie', 2, 'e'], ['lage', 2, 'symmetrie', 3, 'e'],
  ['symmetrie', 3, 'vergroessern', 1], ['einmaleins', 4, 'vergroessern', 1], ['flaeche', 2, 'vergroessern', 1, 'e'], ['laengen', 3, 'vergroessern', 2],
  // Daten und Zufall
  ['zahlen', 1, 'daten', 1], ['zahlen', 3, 'daten', 2], ['einmaleins', 2, 'daten', 3], ['zahlen', 4, 'daten', 3], ['runden', 1, 'daten', 4, 'e'],
  ['einmaleins', 2, 'kombinatorik', 3],
  ['daten', 1, 'zufall', 2], ['daten', 2, 'zufall', 3], ['kombinatorik', 2, 'zufall', 4, 'e'],
  ['zahlen', 1, 'nim', 1], ['plusminus', 2, 'nim', 2, 'e'],
];

// ---------- Algorithmen ----------
const key = (a, s) => `${a}:${s}`;
export const zwingend = kanten.filter((k) => k[4] !== 'e');
export const empfohlen = kanten.filter((k) => k[4] === 'e');

export function vorgaenger() {
  const v = new Map();
  for (const [a, { stufen }] of Object.entries(arten))
    stufen.forEach((_, i) => v.set(key(a, i + 1), i ? [key(a, i)] : []));
  for (const [a, r, b, st] of kanten) if (!v.has(key(a, r)) || !v.has(key(b, st))) throw new Error(`Stufe fehlt: ${a} ${r} → ${b} ${st}`);
  for (const [a, r, b, st] of zwingend) {
    v.get(key(b, st)).push(key(a, r));
  }
  return v;
}

const klasseVon = (n) => { const [a, st] = n.split(':'); return arten[a].stufen[st - 1].klasse; };

// Prüft: keine Kreise, Klassen steigen in jeder Leiter, keine Voraussetzung aus einer späteren Klasse.
export function pruefen() {
  const v = vorgaenger(), fehler = [];
  for (const [n, ps] of v) for (const p of ps)
    if (klasseVon(p) > klasseVon(n)) fehler.push(`${p} (Klasse ${klasseVon(p)}) vor ${n} (Klasse ${klasseVon(n)})`);
  const rest = new Map([...v].map(([n, ps]) => [n, ps.length])), nach = new Map([...v.keys()].map(n => [n, []]));
  for (const [n, ps] of v) for (const p of ps) nach.get(p).push(n);
  const q = [...v.keys()].filter(n => !rest.get(n)), reihenfolge = [];
  while (q.length) { const n = q.shift(); reihenfolge.push(n); for (const m of nach.get(n)) { rest.set(m, rest.get(m) - 1); if (!rest.get(m)) q.push(m); } }
  if (reihenfolge.length !== v.size) fehler.push('Kreis im Aufgabenwald');
  return { fehler, reihenfolge };
}

// Unabhängige Arten: keine einzige Kante zeigt auf sie.
export const wurzeln = () => Object.keys(arten).filter(a => !zwingend.some(([, , b]) => b === a));

// Arten, deren erste Stufe nichts braucht, aber höhere Stufen schon: sie starten auch sofort.
export const sofort = () => Object.keys(arten).filter(a => !zwingend.some(([, , b, st]) => b === a && st === 1));

// Der Wald: jede Art hängt an ihrem Hauptvorgänger.
export function hauptvorgaenger() {
  const h = {};
  for (const [a, , b, st] of zwingend) if (st === 1 && !(b in h)) h[b] = a;
  return h;
}

// ---------- Fortschritt nur nach Können, nicht nach Klasse ----------
// Die Klasse einer Stufe ist ein Wegweiser (wo der Bildungsplan sie einordnet), keine Sperre.
// stand: Map Art → höchste gekonnte Stufe (0 = keine).

const gekonntIn = (stand) => (n) => { const [a, st] = n.split(':'); return (stand.get(a) ?? 0) >= +st; };

// Zwei Ebenen der Freigabe:
// - Knoten (Arten) und Wege: Ein Knoten öffnet, wenn seine Voraussetzungen sitzen (Lernstand) UND seine
//   Startklasse (Klasse seiner ersten Stufe) höchstens `klasse + vorgriff` ist. vorgriff 0 = nur bis zur
//   eigenen Klasse, 1 = eine Klasse voraus, Infinity = die Klasse sperrt nichts.
// - Stufen innerhalb eines offenen Knotens: nur der Lernstand zählt. So wächst z. B. Plus und Minus über
//   die Klasse des Kindes hinaus, sobald es kann; fällt es zurück, geht es innerhalb des Knotens zurück.
// Die Front: je Art die niedrigste nicht gekonnte Stufe, wenn alles, worauf sie aufbaut, gekonnt ist,
// auch über mehrere Ebenen. Wird eine Vorgängerstufe zurückgestuft, wartet so alles, was darauf aufbaut.
export const startklasse = (art) => arten[art].stufen[0].klasse;
export function knotenOffen(art, klasse, vorgriff = 1) {
  return klasse === undefined || startklasse(art) <= klasse + vorgriff;
}
export function front(stand, klasse, vorgriff = 1) {
  const v = vorgaenger(), ok = gekonntIn(stand), traegt = new Map();
  const getragen = (n) => {
    if (!traegt.has(n)) traegt.set(n, v.get(n).every((p) => ok(p) && getragen(p)));
    return traegt.get(n);
  };
  return Object.entries(arten).flatMap(([a, { stufen }]) => {
    const st = (stand.get(a) ?? 0) + 1;
    if (st > stufen.length || !getragen(key(a, st))) return [];
    if (st === 1 && !knotenOffen(a, klasse, vorgriff)) return [];
    return [[a, st]];
  });
}

// Rückschritt, Teil 1: Ein Kind scheitert an (art, stufe). Was soll es kurz prüfen?
// Die direkten Vorgänger dieser Stufe: die eigene Stufe darunter und jede Kante, die hierher zeigt.
export function pruefziele(art, stufe) {
  return vorgaenger().get(key(art, stufe)).map((n) => { const [a, st] = n.split(':'); return [a, +st]; });
}

// Rückschritt, Teil 2: Eine Vorgängerstufe ist auch gescheitert. Sie gilt als nicht mehr gekonnt,
// damit kommt sie in die Front zurück; alles, was auf ihr aufbaut, wartet, bis sie wieder sitzt.
// Gekonnte Stufen anderer Arten bleiben, wie sie sind: Es wird nur gezielt zurückgestuft.
export function zurueckstufen(stand, art, stufe) {
  const neu = new Map(stand);
  neu.set(art, Math.min(neu.get(art) ?? 0, stufe - 1));
  return neu;
}

// Sprung nach vorn: Ein Kind löst eine Stufe sicher, die noch nicht in seiner Front lag
// (Sprungprüfung, Einstufung, Eltern). Dann gelten sie und alle ihre Vorgänger als gekonnt.
export function hochstufen(stand, art, stufe) {
  const v = vorgaenger(), neu = new Map(stand), gesehen = new Set(), offen = [key(art, stufe)];
  while (offen.length) {
    const n = offen.pop();
    if (gesehen.has(n)) continue;
    gesehen.add(n);
    const [a, st] = n.split(':');
    neu.set(a, Math.max(neu.get(a) ?? 0, +st));
    offen.push(...v.get(n));
  }
  return neu;
}

// Wegweiser für Eltern: auf welcher Klasse arbeitet das Kind in jeder Leitidee gerade?
// Die höchste Klasse unter den gekonnten Stufen, getrennt je Leitidee.
export function richtklasse(stand) {
  const r = {};
  for (const [a, { leitidee, stufen }] of Object.entries(arten)) {
    const st = stand.get(a) ?? 0;
    if (st) r[leitidee] = Math.max(r[leitidee] ?? 0, stufen[st - 1].klasse);
  }
  return r;
}

// Klassenstand: Jede Stufe gehört über ihr Feld `klasse` zu genau einer Klasse. Damit lässt sich je Klasse
// sagen, was schon gelernt ist und was noch fehlt, unabhängig davon, in welcher Reihenfolge das Kind lernt.
// Ergebnis je Klasse: gekonnt / gesamt, ob die Klasse fertig ist, und die offenen Stufen (mit „bereit“,
// wenn sie gerade in der Front stehen, sonst mit den Vorgängern, die noch fehlen).
export function klassenstand(stand) {
  const v = vorgaenger(), ok = gekonntIn(stand), f = new Set(front(stand).map(([a, st]) => key(a, st))), r = {};
  for (const [a, { name, leitidee, stufen }] of Object.entries(arten)) stufen.forEach((x, i) => {
    const k = (r[x.klasse] ??= { gekonnt: 0, gesamt: 0, offen: [] }), n = key(a, i + 1);
    k.gesamt++;
    if (ok(n)) k.gekonnt++;
    else k.offen.push({ art: a, name, leitidee, stufe: i + 1, text: x.text,
      bereit: f.has(n), fehlt: f.has(n) ? [] : v.get(n).filter((p) => !ok(p)) });
  });
  for (const k of Object.values(r)) k.fertig = k.gekonnt === k.gesamt;
  return r;
}

// Reihenfolge in der Front: Empfohlene Kanten sperren nichts. Stufen, deren empfohlene Vorgänger schon sitzen,
// kommen zuerst; die anderen bleiben wählbar und nennen, was noch helfen würde.
export function frontSortiert(stand, klasse, vorgriff = 1) {
  const ok = gekonntIn(stand);
  return front(stand, klasse, vorgriff)
    .map(([a, st]) => ({ art: a, stufe: st,
      hilftNoch: empfohlen.filter(([, , b, s]) => b === a && s === st).filter(([v, r]) => !ok(key(v, r))).map(([v, r]) => [v, r]) }))
    .sort((x, y) => x.hilftNoch.length - y.hilftNoch.length);
}

// ---------- Station: wann eine Stufe gekonnt oder gescheitert ist ----------
// Eine Station ist ein Durchgang durch eine Stufe mit 10 Fragen, jedes Mal neu erzeugt. Jede Frage endet
// 'ohne' (richtig ohne Hilfe), 'mit' (richtig mit Hilfe), 'loesung' (erst nach gezeigter Lösung) oder 'falsch'.
// 'loesung' zählt nie als richtig: Abtippen der gezeigten Lösung ist kein Können.
// Bei Auswahlfragen mit 2 bis 3 Knöpfen ist Raten leicht, darum gilt dort eine strengere Grenze.
export const STATION = {
  fragen: 10, gescheitertUnter: 5,
  eingabe: { ohneHilfe: 8, mitHilfe: 9 },   // Antwort wird getippt
  auswahl: { ohneHilfe: 9, mitHilfe: 10 },  // Antwort aus 2 bis 3 Knöpfen
};

export function bewerteStation(antworten, antwortart = 'eingabe') {
  if (antworten.length !== STATION.fragen) throw new Error(`Eine Station hat ${STATION.fragen} Fragen`);
  const grenze = STATION[antwortart];
  if (!grenze) throw new Error(`Unbekannte Antwortart: ${antwortart}`);
  const ohne = antworten.filter((a) => a === 'ohne').length, richtig = ohne + antworten.filter((a) => a === 'mit').length;
  if (ohne >= grenze.ohneHilfe && richtig >= grenze.mitHilfe) return 'gekonnt';
  if (richtig < STATION.gescheitertUnter) return 'gescheitert';
  return 'weiter';
}

// Prüfstation nach zweimaligem Scheitern: 5 Fragen je direktem Vorgänger, auf genau der Stufe, die die
// gescheiterte Stufe voraussetzt. Ein Vorgänger sitzt bei mindestens 4 von 5 richtig ohne Hilfe, bei
// Auswahlfragen mit 2 bis 3 Knöpfen bei 5 von 5. Antworten mit Hilfe zählen hier nicht: Die Prüfung soll
// zeigen, was das Kind allein kann. Sitzen alle Vorgänger, liegt es an der Stufe selbst: Sie bleibt in der
// Front und wird mit Beispiel und Hilfen weiter geübt, es geht nicht weiter zurück.
export const PRUEFSTATION = { fragenJeZiel: 5, eingabe: { ohneHilfe: 4 }, auswahl: { ohneHilfe: 5 } };

export function vorgaengerSitzt(antworten, antwortart = 'eingabe') {
  if (antworten.length !== PRUEFSTATION.fragenJeZiel) throw new Error(`Eine Prüfung hat ${PRUEFSTATION.fragenJeZiel} Fragen je Vorgänger`);
  const grenze = PRUEFSTATION[antwortart];
  if (!grenze) throw new Error(`Unbekannte Antwortart: ${antwortart}`);
  return antworten.filter((a) => a === 'ohne').length >= grenze.ohneHilfe;
}

// Eine Stufe ist erst gekonnt, wenn das Kind ihre Station an zwei verschiedenen Tagen bestanden hat.
// So zählt ein Glückstreffer nicht, und das Können hält mindestens über Nacht.
// stationen: [{ tag: 'JJJJ-MM-TT', antworten: [...], antwortart }]
export function stufeGekonnt(stationen) {
  const tage = new Set(stationen.filter((x) => bewerteStation(x.antworten, x.antwortart) === 'gekonnt').map((x) => x.tag));
  return tage.size >= 2;
}

// Nachprüfen: Eine gekonnte Stufe kommt nach 7, 30 und 90 Tagen kurz wieder dran, danach alle 90 Tage.
// Besteht das Kind die Nachprüfung nicht, wird die Stufe nach Regel 9 gezielt zurückgestuft (zurueckstufen).
export const NACHPRUEFEN_NACH_TAGEN = [7, 30, 90];
const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
// verlauf: Map 'art:stufe' → { zuletzt: 'JJJJ-MM-TT', bestanden: Anzahl bestandener Nachprüfungen }
export function faelligeNachpruefungen(verlauf, heute) {
  return [...verlauf].filter(([, x]) => {
    const abstand = NACHPRUEFEN_NACH_TAGEN.at(Math.min(x.bestanden, NACHPRUEFEN_NACH_TAGEN.length - 1));
    return tageZwischen(x.zuletzt, heute) >= abstand;
  }).map(([n]) => { const [a, st] = n.split(':'); return [a, +st]; });
}
