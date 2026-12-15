// Deutscher Katalog: id → Text. Jede Meldung, die ein Modul liefert, muss hier stehen (der Test prüft das).
// Die Funktionen bekommen die Werte der Meldung und den Katalog selbst (für Zahlen und Zahlwörter).

// 340500 → '340 500': Intl.NumberFormat gruppiert erst ab 5 Stellen ('min2'), statt des Punkts steht wie im
// Schulbuch eine Lücke.
const format = new Intl.NumberFormat('de-DE', { useGrouping: 'min2' });
const zahl = (n) => format.format(n).replace(/\./g, ' ');

// Zahlwörter bis 1 000 000, zusammengeschrieben wie in der Grundschule: „einhundert“, „eintausend“.
const EINS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf',
  'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', 'zehn', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const unter100 = (n) => (n < 20 ? EINS.at(n)
  : (n % 10 ? (n % 10 === 1 ? 'ein' : EINS.at(n % 10)) + 'und' : '') + ZEHNER.at(Math.floor(n / 10)));
const unter1000 = (n) => {
  const h = Math.floor(n / 100), r = n % 100;
  return (h ? (h === 1 ? 'ein' : EINS.at(h)) + 'hundert' : '') + (r ? unter100(r) : '');
};
// Vor „tausend“ heißt es „ein“, nicht „eins“: eintausend, einhunderteintausend.
const vorTausend = (t) => unter1000(t).replace(/eins$/, 'ein');
function zahlwort(n) {
  if (n === 0) return 'null';
  if (n === 1000000) return 'eine Million';
  const t = Math.floor(n / 1000), r = n % 1000;
  return (t ? vorTausend(t) + 'tausend' : '') + (r ? unter1000(r) : '');
}

const NAME = { E: 'Einer', Z: 'Zehner', H: 'Hunderter', T: 'Tausender', ZT: 'Zehntausender', HT: 'Hunderttausender' };
// Stellenschreibweise wie im Schulbuch: Ziffer und Kürzel zusammen, Lücke nur zwischen den Stellen (4H 0Z 7E).
const stelle = (z, k) => `${z}${k}`;
const stellen = (st) => st.map((s) => stelle(s.z, s.k)).join(' ');

export const de = {
  sprache: 'de', zahl, zahlwort,
  texte: {
    // Allgemein
    'stelle.kurz': ({ k }) => k,
    'stelle.name': ({ k }) => NAME[k],
    'zahlwort': ({ n }) => zahlwort(n),

    // Zahlen darstellen und ordnen: Anweisungen (Verb zuerst, höchstens 6 Wörter)
    'zahlen.anweisung.plaettchen': () => 'Zähle die Plättchen.',
    'zahlen.anweisung.bild': () => 'Schreibe die Zahl zum Bild.',
    'zahlen.anweisung.reihe': () => 'Ergänze die Zahlenreihe.',
    'zahlen.anweisung.zahl': () => 'Schreibe die Zahl.',
    'zahlen.anweisung.tafel': () => 'Schreibe die Zahl aus der Tafel.',
    'zahlen.anweisung.vorgaenger_nachfolger': () => 'Schreibe Vorgänger und Nachfolger.',
    'zahlen.anweisung.ordnen': () => 'Ordne. Kleinste Zahl zuerst.',
    'zahlen.anweisung.nachbarn': ({ w }) => `Schreibe die Nachbar${w === 10 ? 'zehner' : 'hunderter'}.`,
    'zahlen.anweisung.buendeln': () => 'Schreibe als Zahl.',
    'zahlen.anweisung.stelle': ({ k }) => `Schreibe die Ziffer der ${NAME[k]}.`,

    // Rechenweg: Schritt 1 verrät die Lösung nie, Schritt 2 ist der ganze Weg
    'zahlen.weg.menge.1': () => 'Tippe jedes Plättchen einmal an und zähle laut mit.',
    'zahlen.weg.menge.2': ({ l }) => `Es sind ${l} Plättchen.`,
    'zahlen.weg.zahlbild.1': ({ l }) => (l > 5 ? 'Eine volle Reihe hat 5 Punkte. Zähle von 5 aus weiter.'
      : 'Schau nur auf die obere Reihe. Eine volle Reihe hat 5.'),
    'zahlen.weg.zahlbild.2': ({ l }) => (l > 5 ? `5 und ${l - 5} sind ${l}.` : `Es sind ${l} Punkte.`),
    'zahlen.weg.zahlenreihe.1': ({ vor }) => `Zähle ${vor ? 'vorwärts' : 'rückwärts'}: Jede Zahl ist um 1 ${vor ? 'größer' : 'kleiner'} als die davor.`,
    'zahlen.weg.zahlenreihe.2': ({ reihe, l }) => reihe.map((x) => (x === l ? `[${x}]` : x)).join(', '),
    'zahlen.weg.stellenwert.1': () => 'Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.',
    'zahlen.weg.stellenwert.2': ({ st, l }) => `${stellen(st)} → ${zahl(l)}`,
    'zahlen.weg.vorgaenger_nachfolger.1': () => 'Der Vorgänger ist um 1 kleiner, der Nachfolger um 1 größer.',
    'zahlen.weg.vorgaenger_nachfolger.2': ({ n, l }) => `${n} − 1 = ${l.at(0)} und ${n} + 1 = ${l.at(1)}`,
    'zahlen.weg.ordnen.1': () => 'Vergleiche zuerst die höchste Stelle. Ist sie gleich, vergleiche die nächste.',
    'zahlen.weg.ordnen.2': ({ l }) => l.map(zahl).join(' < '),
    'zahlen.weg.hunderterfeld.1': () => 'Zähle zuerst die vollen Zehnerstreifen in Zehnerschritten, dann die einzelnen Punkte.',
    'zahlen.weg.hunderterfeld.2': ({ l }) => `${Math.floor(l / 10)} Zehner und ${l % 10} Einer → ${l}`,
    'zahlen.weg.nachbarn.1': ({ w, n }) => `Gesucht sind ${w === 10 ? 'Zehner' : 'Hunderter'}zahlen. Schau, wie viele ${w === 10 ? 'Zehner' : 'Hunderter'} ${zahl(n)} hat.`,
    'zahlen.weg.nachbarn.2': ({ n, l }) => `${zahl(l.at(0))} < ${zahl(n)} < ${zahl(l.at(1))}`,
    'zahlen.weg.buendeln.1': ({ k }) => (k === 'Z' ? '1 Zehner sind 10. 10 Zehner sind 1 Hunderter.' : '1 Hunderter sind 100. 10 Hunderter sind 1 Tausender.'),
    'zahlen.weg.buendeln.2': ({ k, anzahl, l }) => `${stelle(anzahl, k)} sind ${anzahl} · ${k === 'Z' ? 10 : 100} → ${zahl(l)}`,
    'zahlen.weg.stelle.1': ({ n }) => `Schreibe ${zahl(n)} in die Stellenwerttafel und zähle von rechts: E, Z, H, T, ZT, HT.`,
    'zahlen.weg.stelle.2': ({ st, k, l }) => `${stellen(st)} → bei ${k} steht ${l}`,
    'zahlen.weg.zahlwort.1': ({ l }) => {
      const t = Math.floor(l / 1000), r = l % 1000;
      return `Teile das Wort bei „tausend“: ${t ? vorTausend(t) : ''} | tausend | ${r ? unter1000(r) : '(nichts)'}`;
    },
    'zahlen.weg.zahlwort.2': ({ l }) => `${Math.floor(l / 1000)} Tausender und ${l % 1000} → ${zahl(l)}`,

    // Hinweise zu erkannten Denkfehlern (Hilfe 1)
    'zahlen.fehler.mehr_gezaehlt': () => 'Fast! Zähle noch einmal und tippe jeden Punkt nur einmal an.',
    'zahlen.fehler.weniger_gezaehlt': () => 'Fast! Zähle noch einmal, vielleicht hast du einen übersehen.',
    'zahlen.fehler.streifen_vertauscht': () => 'Zehner zuerst: Die Streifen sind die Zehner.',
    'zahlen.fehler.steht_schon_da': () => 'Diese Zahl steht schon da. Welche fehlt?',
    'zahlen.fehler.reihe_um_eins': () => 'Fast! Zähle die Reihe noch einmal laut.',
    'zahlen.fehler.nullen': () => 'Prüfe die Nullen: Jede Stelle braucht eine Ziffer, auch wenn sie leer ist.',
    'zahlen.fehler.vertauscht': () => 'Die höchste Stelle steht links.',
    'zahlen.fehler.vorgaenger_vertauscht': () => 'Der Vorgänger kommt vorher, er ist kleiner.',
    'zahlen.fehler.absteigend': () => 'Fang mit der kleinsten Zahl an.',
    'zahlen.fehler.zahl_fehlt': () => 'Schreibe genau die drei Zahlen von den Karten.',
    'zahlen.fehler.nachbarn_vertauscht': () => 'Die kleinere Zahl steht links.',
    'zahlen.fehler.nachbarzahlen': ({ w }) => `Gesucht sind die Nachbar${w === 10 ? 'zehner' : 'hunderter'}, nicht Vorgänger und Nachfolger.`,
    'zahlen.fehler.nachbarzehner': () => 'Das sind die Nachbarzehner. Gesucht sind Hunderterzahlen.',
    'zahlen.fehler.null_vergessen': ({ k }) => `Ein ${NAME[k]} ist ${k === 'Z' ? 10 : 100}, nicht 1.`,
    'zahlen.fehler.zu_viele_nullen': () => 'Eine Null zu viel. Prüfe die Stellen.',
    'zahlen.fehler.andere_stelle': () => 'Das ist eine andere Stelle. Zähle von rechts: Einer, Zehner, Hunderter …',

    // Spiel im Browser (app/): Knöpfe und kurze Rückmeldungen
    'app.titel': () => 'Mathe üben',
    'app.waehle_stufe': () => 'Wähle eine Stufe.',
    'app.stufe': ({ n }) => `Stufe ${n}`,
    'app.klasse': ({ k }) => `Klasse ${k}`,
    'app.frage_von': ({ nr, von }) => `Frage ${nr} von ${von}`,
    'app.hilfe': () => 'Hilfe',
    'app.beispiel': () => 'Beispiel',
    'app.vorlesen': () => 'Vorlesen',
    'app.loeschen': () => 'Löschen',
    'app.fertig': () => 'Fertig',
    'app.zurueck': () => 'Zurück',
    'app.schliessen': () => 'Schließen',
    'app.richtig': () => 'Richtig!',
    'app.nicht_ganz': () => 'Noch nicht. Versuch es noch einmal.',
    'app.loesung_war': ({ l }) => `Die Lösung war ${l}.`,
    'app.weiter': () => 'Weiter',
    'app.ergebnis': ({ ohne, richtig, fragen }) => `${richtig} von ${fragen} richtig, ${ohne} davon ohne Hilfe.`,
    'app.bewertung.gekonnt': () => 'Super! Station geschafft.',
    'app.bewertung.weiter': () => 'Gut geübt! Noch eine Runde?',
    'app.bewertung.gescheitert': () => 'Das war schwer. Schau dir das Beispiel an.',
    'app.nochmal': () => 'Noch einmal',
    'app.andere_stufe': () => 'Andere Stufe',
  },
};
