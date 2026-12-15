// Deutscher Katalog: id → Text. Jede Meldung, die ein Modul liefert, muss hier stehen (der Test prüft das).
// Die Funktionen bekommen die Werte der Meldung und den Katalog selbst (für Zahlen und Zahlwörter).
import { arten } from '../hamburg.mjs';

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
const WERT = { E: 1, Z: 10, H: 100, T: 1000, ZT: 10000, HT: 100000 };
const werteDerStellen = (st) => st.map((s) => zahl(s.z * WERT[s.k]));

// Vorlese-Fassung eines Textes für die Sprachausgabe (Klasse 1): Zeichen und Stellenkürzel als Wörter,
// „5 + 1 = ?“ → „5 plus 1 gleich wie viel?“, „1Z 2E“ → „1 Zehner 2 Einer“.
function vorlesen(text) {
  return String(text)
    .replace(/(\d)(HT|ZT|T|H|Z|E)(?![A-Za-zÄÖÜäöüß])/g, (_, d, k) => `${d} ${NAME[k]}`)
    .replace(/=\s*\?/g, 'gleich wie viel?')
    .replace(/\s\?$/, ' wie viel?')
    .replace(/ \+ /g, ' plus ').replace(/ [−-] /g, ' minus ').replace(/ · /g, ' mal ').replace(/ : /g, ' geteilt durch ')
    .replace(/ = /g, ' gleich ').replace(/ < /g, ' kleiner als ').replace(/ → /g, ', ')
    .replace(/ \| /g, ', ').replace(/ … /g, ' ');
}

export const de = {
  sprache: 'de', sprachcode: 'de-DE', zahl, zahlwort, vorlesen,
  texte: {
    // Allgemein
    'stelle.kurz': ({ k }) => k,
    // Rechenzeichen: Die Module liefern nur die Kennung, das Zeichen schreibt der Katalog.
    'zeichen.gleich': () => '=',
    'zeichen.kleiner': () => '<',
    'zeichen.komma': () => ',',
    'zeichen.pfeil': () => '→',
    'zeichen.plus': () => '+',
    'zeichen.minus': () => '−',
    'zeichen.mal': () => '·',
    'zeichen.geteilt': () => ':',
    // Namen der Aufgabenarten und Stufen aus dem Hamburger Wald (src/hamburg.mjs ist deutsch geschrieben)
    'wald.art': ({ art }) => arten[art].name,
    'wald.stufe': ({ art, stufe }) => arten[art].stufen.at(stufe - 1).text,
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

    // Rechenweg in drei Hilfen: 1 der Weg ohne Ergebnis, 2 der erste Schritt mit den echten Zahlen und „?“ am Ende,
    // 3 die Lösung in einer Zeile, am Ende das Ergebnis. Knapp, ohne Lob, nur Mathematik.
    'zahlen.weg.menge.1': () => 'Tippe jedes Plättchen einmal an und zähle laut mit.',
    // Die Plättchen liegen immer in mindestens zwei Reihen, Hilfe 2 hat also immer echte Zahlen.
    'zahlen.weg.menge.2': ({ reihen }) => `Zähle Reihe für Reihe: ${reihen.join(' + ')} = ?`,
    'zahlen.weg.menge.3': ({ reihen, l }) => `${reihen.join(' + ')} = ${l}`,
    // Kraft der Fünf: über 5 von der vollen Reihe aus weiter, unter 5 von der vollen Reihe zurück.
    'zahlen.weg.zahlbild.1': ({ l }) => (l > 5 ? 'Eine volle Reihe hat 5 Punkte. Zähle von 5 aus weiter.'
      : l === 5 ? 'Ist die obere Reihe voll? Unten ist kein Punkt.'
        : 'Nur oben sind Punkte. Schau, wie viele bis zur vollen Reihe fehlen.'),
    'zahlen.weg.zahlbild.2': ({ l }) => (l > 5 ? `Oben sind 5, unten ${l - 5}: 5 + ${l - 5} = ?`
      : l === 5 ? 'Oben ist die Reihe voll, unten 0: 5 + 0 = ?'
        : `Oben ${5 - l === 1 ? 'fehlt 1 Punkt' : `fehlen ${5 - l} Punkte`} bis 5: 5 − ${5 - l} = ?`),
    'zahlen.weg.zahlbild.3': ({ l }) => (l >= 5 ? `5 + ${l - 5} = ${l}` : `5 − ${5 - l} = ${l}`),
    'zahlen.weg.zahlenreihe.1': ({ vor }) => `Zähle ${vor ? 'vorwärts' : 'rückwärts'}: Jede Zahl ist um 1 ${vor ? 'größer' : 'kleiner'} als die davor.`,
    'zahlen.weg.zahlenreihe.2': ({ von, plus }) => `Neben der Lücke steht ${von}. ${von} ${plus ? '+' : '−'} 1 = ?`,
    'zahlen.weg.zahlenreihe.3': ({ von, plus, l }) => `${von} ${plus ? '+' : '−'} 1 = ${l}`,
    'zahlen.weg.stellenwert.1': () => 'Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.',
    // Bis 3 Stellen jede Stelle einzeln (4H = 400, 0Z = 0, 7E = 7). Ab 4 Stellen wäre das zu lang: Dann wird die
    // Zahl wie beim Zahlwort bei den Tausendern geteilt (644 Tausender und 550).
    'zahlen.weg.stellenwert.2': ({ st, l }) => (st.length <= 3
      ? `${st.map((s, i) => `${stelle(s.z, s.k)} = ${werteDerStellen(st)[i]}`).join(', ')}. Zusammen: ${werteDerStellen(st).join(' + ')} = ?`
      : `${zahl(Math.floor(l / 1000))} Tausender und ${zahl(l % 1000)}. Zusammen: ${zahl(Math.floor(l / 1000) * 1000)} + ${zahl(l % 1000)} = ?`),
    'zahlen.weg.stellenwert.3': ({ st, l }) => (st.length <= 3
      ? `${werteDerStellen(st).join(' + ')} = ${zahl(l)}`
      : `${zahl(Math.floor(l / 1000) * 1000)} + ${zahl(l % 1000)} = ${zahl(l)}`),
    'zahlen.weg.vorgaenger_nachfolger.1': () => 'Der Vorgänger ist um 1 kleiner, der Nachfolger um 1 größer.',
    'zahlen.weg.vorgaenger_nachfolger.2': ({ n }) => `${n} − 1 = ? und ${n} + 1 = ?`,
    'zahlen.weg.vorgaenger_nachfolger.3': ({ n, l }) => `${n} − 1 = ${l.at(0)} und ${n} + 1 = ${l.at(1)}`,
    'zahlen.weg.ordnen.1': () => 'Vergleiche zuerst die höchste Stelle. Ist sie gleich, vergleiche die nächste.',
    'zahlen.weg.ordnen.2': ({ l }) => `Die kleinste Zahl ist ${zahl(l.at(0))}: ${zahl(l.at(0))} < ? < ?`,
    'zahlen.weg.ordnen.3': ({ l }) => l.map(zahl).join(' < '),
    'zahlen.weg.hunderterfeld.1': () => 'Zähle zuerst die vollen Zehnerstreifen in Zehnerschritten, dann die einzelnen Punkte.',
    'zahlen.weg.hunderterfeld.2': ({ l }) => `${Math.floor(l / 10)} Streifen sind ${Math.floor(l / 10) * 10}. Dazu ${l % 10} ${l % 10 === 1 ? 'Punkt' : 'Punkte'}: ${Math.floor(l / 10) * 10} + ${l % 10} = ?`,
    'zahlen.weg.hunderterfeld.3': ({ l }) => `${Math.floor(l / 10) * 10} + ${l % 10} = ${l}`,
    'zahlen.weg.nachbarn.1': ({ w, n }) => `Gesucht sind ${w === 10 ? 'Zehner' : 'Hunderter'}zahlen. Schau, wie viele ${w === 10 ? 'Zehner' : 'Hunderter'} ${zahl(n)} hat.`,
    'zahlen.weg.nachbarn.2': ({ w, n }) => `${zahl(n)} hat ${Math.floor(n / w)} ${w === 10 ? 'Zehner' : 'Hunderter'}: ${zahl(Math.floor(n / w) * w)} < ${zahl(n)} < ?`,
    'zahlen.weg.nachbarn.3': ({ n, l }) => `${zahl(l.at(0))} < ${zahl(n)} < ${zahl(l.at(1))}`,
    'zahlen.weg.buendeln.1': ({ k }) => (k === 'Z' ? '1 Zehner sind 10. 10 Zehner sind 1 Hunderter.' : '1 Hunderter sind 100. 10 Hunderter sind 1 Tausender.'),
    'zahlen.weg.buendeln.2': ({ k, anzahl }) => `${stelle(anzahl, k)} = ${anzahl} · ${k === 'Z' ? 10 : 100} = ?`,
    'zahlen.weg.buendeln.3': ({ k, anzahl, l }) => `${stelle(anzahl, k)} = ${anzahl} · ${k === 'Z' ? 10 : 100} = ${zahl(l)}`,
    'zahlen.weg.stelle.1': ({ n, st }) => `Schreibe ${zahl(n)} in die Stellenwerttafel und zähle von rechts: ${st.map((s) => s.k).reverse().join(', ')}.`,
    // Hilfe 2 zeigt den Weg zur Stelle, nicht die fertige Zerlegung: Sonst stünde die Ziffer schon da (Entscheidung 57).
    'zahlen.weg.stelle.2': ({ n, k, nr }) => `In ${zahl(n)} ist ${k} die ${nr}. Ziffer von rechts. Dort steht ?`,
    'zahlen.weg.stelle.3': ({ st, k, l }) => `${stellen(st)} → bei ${k} steht ${l}`,
    'zahlen.weg.zahlwort.1': ({ l }) => {
      const t = Math.floor(l / 1000), r = l % 1000;
      return `Vor „tausend“ steht ${vorTausend(t)}, danach ${r ? unter1000(r) : 'nichts'}.`;   // höchstens 90 Zeichen
    },
    'zahlen.weg.zahlwort.2': ({ l }) => `${zahl(Math.floor(l / 1000))} Tausender = ${zahl(Math.floor(l / 1000) * 1000)}. Zusammen: ${zahl(Math.floor(l / 1000) * 1000)} + ${zahl(l % 1000)} = ?`,
    'zahlen.weg.zahlwort.3': ({ l }) => `${zahl(Math.floor(l / 1000) * 1000)} + ${zahl(l % 1000)} = ${zahl(l)}`,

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
    'app.welche_klasse': () => 'In welche Klasse gehst du?',
    'app.gekonnt': () => 'gekonnt',
    'app.weiter_hier': () => 'Hier geht es weiter',
    'app.stufe': ({ n }) => `Stufe ${n}`,
    'app.klasse': ({ k }) => `Klasse ${k}`,
    'app.frage_von': ({ nr, von }) => `Frage ${nr} von ${von}`,
    'app.hilfe_nr': ({ n }) => `Hilfe ${n}`,
    'app.loesung': () => 'Lösung',
    'app.so_geht_das': () => 'So geht das',
    'app.so_rechnest_du': () => 'So rechnest du:',
    'app.jetzt_ich': () => 'Jetzt ich',
    'app.beispiel': () => 'Beispiel',
    'app.vorlesen': () => 'Vorlesen',
    'app.loeschen': () => 'Löschen',
    'app.fertig': () => 'Fertig',
    'app.zurueck': () => 'Zurück',
    'app.richtig': () => 'Richtig!',
    'app.vorgemacht': ({ wert }) => `Ole hat ${zahl(wert)} geschrieben. Das stimmt nicht. Schreibe es richtig.`,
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
