// Deutscher Katalog: id → Text. Jede Meldung, die ein Modul liefert, muss hier stehen (der Test prüft das).
// Die Funktionen bekommen die Werte der Meldung und den Katalog selbst (für Zahlen und Zahlwörter).
import { arten, LEITIDEEN } from '../hamburg.mjs';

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
// Lange Zahlwörter dürfen am Handy nur nach „tausend“, „hundert“ und „und“ umbrechen, nie mitten im Wort:
// 'dreihundertvierzigtausendfünfhundert' → ['dreihundert', 'vierzigtausend', 'fünfhundert']. „hundert“ steht vor
// „und“, damit h-und-ert nicht zerteilt wird. Am Ende des Worts gibt es keinen Umbruch.
const umbruchTeile = (wort) => wort.split(/(?<=tausend|hundert|(?<!h)und)(?!$)/);

// Einheiten: Einzahl und Mehrzahl (1 Tag, 3 Tage). Kurzzeichen bleiben gleich.
const EINHEIT = { mm: ['mm', 'mm'], cm: ['cm', 'cm'], dm: ['dm', 'dm'], m: ['m', 'm'], km: ['km', 'km'], g: ['g', 'g'], kg: ['kg', 'kg'],
  t: ['t', 't'], ml: ['ml', 'ml'], l: ['l', 'l'], s: ['s', 's'], min: ['min', 'min'], h: ['h', 'h'], tag: ['Tag', 'Tage'],
  woche: ['Woche', 'Wochen'], uhr: ['Uhr', 'Uhr'], monat: ['Monat', 'Monate'], jahr: ['Jahr', 'Jahre'], ct: ['ct', 'ct'], '€': ['€', '€'] };
const ein = (e, n = 2) => EINHEIT[e][n === 1 ? 0 : 1];
// Brüche wie im Heft: ½, ¼, ¾, sonst hochgestellter Zähler und tiefgestellter Nenner (³⁄₁₀)
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹', TIEF = '₀₁₂₃₄₅₆₇₈₉';
const bruchzeichen = (z, nn) => ({ '1/2': '½', '1/4': '¼', '3/4': '¾' })[`${z}/${nn}`]
  ?? `${[...String(z)].map((d) => HOCH[d]).join('')}⁄${[...String(nn)].map((d) => TIEF[d]).join('')}`;

const NAME = { E: 'Einer', Z: 'Zehner', H: 'Hunderter', T: 'Tausender', ZT: 'Zehntausender', HT: 'Hunderttausender' };
// Stellenschreibweise wie im Schulbuch: Ziffer und Kürzel zusammen, Lücke nur zwischen den Stellen (4H 0Z 7E).
const stelle = (z, k) => `${z}${k}`;
const stellen = (st) => st.map((s) => stelle(s.z, s.k)).join(' ');
// Stufenzahl → Kürzel, für Sätze wie „bis zum nächsten Hunderter“ (Zerlegen und Ergänzen)
const KUERZEL = { 1: 'E', 10: 'Z', 100: 'H', 1000: 'T', 10000: 'ZT', 100000: 'HT' };
const WERT = { E: 1, Z: 10, H: 100, T: 1000, ZT: 10000, HT: 100000 };
// Zählen von a bis b: bis(5, 8) → „5, 6, 7, 8“
const bis = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i).join(', ');
const punkte = (n) => (n === 1 ? '1 Punkt' : `${n} Punkte`);
// Eine Aufgabe der Rechenkarte als Text: { a, b, minus, c } → „8 + 5 = 13“
const rechnung = ({ a, b, minus, c }) => `${zahl(a)} ${minus ? '−' : '+'} ${zahl(b)} = ${zahl(c)}`;
const werteDerStellen = (st) => st.map((s) => zahl(s.z * WERT[s.k]));

// Vorlese-Fassung eines Textes für die Sprachausgabe (Klasse 1): Zeichen und Stellenkürzel als Wörter,
// „5 + 1 = ?“ → „5 plus 1 gleich wie viel?“, „1Z 2E“ → „1 Zehner 2 Einer“.
function vorlesen(text) {
  return String(text)
    .replace(/(\d)(HT|ZT|T|H|Z|E)(?![A-Za-zÄÖÜäöüß])/g, (_, d, k) => `${d} ${NAME[k]}`)
    .replace(/=\s*\?/g, 'gleich wie viel?')
    .replace(/\s\?$/, ' wie viel?')
    .replace(/ \+ /g, ' plus ').replace(/ [−-] /g, ' minus ').replace(/ · /g, ' mal ').replace(/ : /g, ' geteilt durch ').replace(/ R /g, ' Rest ').replace(/ ≈ /g, ' ungefähr ')
    .replace(/ = /g, ' gleich ').replace(/ < /g, ' kleiner als ').replace(/ > /g, ' größer als ').replace(/ → /g, ', ')
    .replace(/ \| /g, ', ').replace(/ … /g, ' ')
    .replace(/●/g, 'Kreis').replace(/▲/g, 'Dreieck').replace(/■/g, 'Quadrat').replace(/★/g, 'Stern');
}

export const de = {
  sprache: 'de', sprachcode: 'de-DE', zahl, zahlwort, umbruchTeile, vorlesen,
  texte: {
    // Allgemein
    'stelle.kurz': ({ k }) => k,
    // Rechenzeichen: Die Module liefern nur die Kennung, das Zeichen schreibt der Katalog.
    'zeichen.gleich': () => '=',
    'zeichen.kleiner': () => '<',
    'zeichen.doppelpunkt': () => ':',
    'zeichen.groesser': () => '>',
    'zeichen.komma': () => ',',
    'zeichen.pfeil': () => '→',
    'zeichen.plus': () => '+',
    'zeichen.minus': () => '−',
    'zeichen.mal': () => '·',
    'zeichen.geteilt': () => ':',
    'zeichen.rest': () => 'R',
    'zeichen.ungefaehr': () => '≈',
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
    // Zählaufgaben (Menge, Zahlbild) zählen auch in der Hilfe, statt zu rechnen: Ein Kind, das Punkte zählt, kennt
    // das Plus vielleicht noch nicht (Entscheidung 79). Hilfe 2 zählt bis kurz vor das Ergebnis, die Lösung bis dahin.
    // Die Plättchen sind mindestens 2, Hilfe 2 hat also immer eine echte Zahl.
    'zahlen.weg.menge.2': ({ l }) => `Zähle Reihe für Reihe: ${bis(1, l - 1)}, ?`,
    'zahlen.weg.menge.3': ({ l }) => `Reihe für Reihe: ${bis(1, l)}`,
    // Kraft der Fünf: Die volle Reihe sind 5, von dort zählt das Kind unten weiter. Bis 4 zählt es oben einzeln,
    // bei 1 gibt es keine Hilfe 2, weil der erste Schritt schon die Lösung wäre.
    'zahlen.weg.zahlbild.1': ({ l }) => (l > 5 ? 'Eine volle Reihe hat 5 Punkte. Zähle von 5 aus weiter.'
      : l === 5 ? 'Ist die obere Reihe voll? Unten ist kein Punkt.'
        : 'Nur oben sind Punkte. Zähle sie von links.'),
    'zahlen.weg.zahlbild.2': ({ l }) => (l > 5 ? `Oben ist die Reihe voll, das sind 5. Zähle unten weiter: ${bis(5, l - 1)}, ?`
      : l === 5 ? 'Oben ist die Reihe voll. Unten ist kein Punkt. Eine volle Reihe hat ?'
        : `Zähle oben von links: ${bis(1, l - 1)}, ?`),
    'zahlen.weg.zahlbild.3': ({ l }) => (l > 5 ? `Oben 5, unten weiter: ${bis(6, l)}`
      : l === 5 ? 'Oben ist die Reihe voll: 5' : `Oben gezählt: ${bis(1, l)}`),
    'zahlen.weg.zahlenreihe.1': ({ vor }) => `Zähle ${vor ? 'vorwärts' : 'rückwärts'}: Jede Zahl ist um 1 ${vor ? 'größer' : 'kleiner'} als die davor.`,
    // Auch die Zahlenreihe sagt „um 1 größer“ wie Hilfe 1, statt + 1 oder − 1 zu rechnen (Entscheidung 79).
    // Nicht „vorwärts“: Bei ☐, 8, 7, 6 zählt die Reihe rückwärts, die Lücke ist aber um 1 größer als 8.
    'zahlen.weg.zahlenreihe.2': ({ von, plus }) => `Neben der Lücke steht ${von}. Um 1 ${plus ? 'größer' : 'kleiner'} ist ?`,
    'zahlen.weg.zahlenreihe.3': ({ von, plus, l }) => `Um 1 ${plus ? 'größer' : 'kleiner'} als ${von} ist ${l}`,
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

    // Zerlegen und Ergänzen (Entscheidung 69): Anweisungen
    'zerlegen.anweisung.zerlegen': () => 'Zerlege die Zahl.',
    'zerlegen.anweisung.ergaenzen': ({ ganz }) => `Ergänze bis ${zahl(ganz)}.`,
    // Zerlegen bis 20: von der gegebenen Zahl aus weiterzählen. Hilfe 1 nennt keine Zahl, weil der Teil auch
    // die Lösung sein kann (8 = 4 + 4).
    'zerlegen.weg.zerlegen.1': () => 'Zähle von der kleineren Zahl aus weiter bis zur größeren.',
    'zerlegen.weg.zerlegen.2': ({ teil, ganz }) => `Zähle von ${teil} bis ${ganz} weiter. Wie viele Schritte?`,
    'zerlegen.weg.zerlegen.3': ({ teil, ganz, l }) => `${ganz} = ${teil} + ${l}`,
    // Partnerzahlen der 10 im Zehnerfeld
    'zerlegen.weg.zur_zehn.1': () => 'Wie viele fehlen bis zur vollen Zehn? Denk an die Partnerzahlen.',
    'zerlegen.weg.zur_zehn.2': ({ teil }) => `Im Zehnerfeld ${teil === 1 ? 'ist 1 Punkt' : `sind ${teil} Punkte`}. Wie viele Felder sind leer?`,
    'zerlegen.weg.zur_zehn.3': ({ teil, l }) => `10 = ${teil} + ${l}`,
    // Ein Schritt: 47 + ☐ = 50 über die Ziffer, die zu 10 ergänzt wird (7 und 3 sind 10)
    'zerlegen.weg.ein_schritt.1': ({ u, p }) => `Schau auf die ${NAME[KUERZEL[u]]}: Wie viele fehlen bis zum nächsten ${NAME[KUERZEL[p]]}?`,
    // Ab den Zehnern nennt Hilfe 2 die Stelle mit: Bei 690 + ☐ = 700 fehlt 1Z, nicht 1 (Entscheidung 70).
    'zerlegen.weg.ein_schritt.2': ({ u, ziffer, fehlen }) => (u === 1 ? `Bei den Einern steht ${ziffer}. Wie viele fehlen bis 10?`
      : `Bei den ${NAME[KUERZEL[u]]}n steht ${ziffer}. Bis ${stelle(10, KUERZEL[u])} ${fehlen === 1 ? 'fehlt' : 'fehlen'} ${stelle(fehlen, KUERZEL[u])}. ${stelle(fehlen, KUERZEL[u])} = ?`),
    'zerlegen.weg.ein_schritt.3': ({ teil, ganz, l }) => `${zahl(ganz)} = ${zahl(teil)} + ${zahl(l)}`,
    // In Schritten: 35 + 5 = 40. 40 + 60 = 100. Zusammen: 5 + 60 = ?
    'zerlegen.weg.schritte.1': ({ p, ganz }) => `Rechne in Schritten: erst bis zum nächsten ${NAME[KUERZEL[p]]}, dann bis ${zahl(ganz)}.`,
    'zerlegen.weg.schritte.2': ({ schritte }) => `${schritte.map((s) => `${zahl(s.von)} + ${zahl(s.plus)} = ${zahl(s.bis)}`).join('. ')}. Zusammen: ${schritte.map((s) => zahl(s.plus)).join(' + ')} = ?`,
    'zerlegen.weg.schritte.3': ({ schritte, l }) => `${schritte.map((s) => zahl(s.plus)).join(' + ')} = ${zahl(l)}`,
    // Hinweise zu erkannten Denkfehlern
    'zerlegen.fehler.jede_stelle_zehn': () => 'Die letzte Ziffer, die keine 0 ist, ergänzt du zu 10, die Ziffern davor zu 9.',
    'zerlegen.fehler.addiert': () => 'Nicht zusammenzählen: Gesucht ist der Teil, der noch fehlt.',
    'zerlegen.fehler.ganzes': () => 'Das ist die ganze Zahl. Gesucht ist der Teil, der fehlt.',
    'zerlegen.fehler.um_eins': () => 'Zähle die Schritte noch einmal. Die Startzahl zählt nicht mit.',
    'zerlegen.fehler.nullen': () => 'Prüfe die Nullen: Jede Stelle braucht eine Ziffer, auch wenn sie leer ist.',

    // Plus und Minus im Kopf (Entscheidung 71). Das Rechenzeichen kommt als Wert minus, der Katalog schreibt es.
    'plusminus.anweisung': () => 'Rechne im Kopf.',
    // bis 10 im Zehnerfeld: legen, dazulegen oder wegnehmen
    'plusminus.weg.plus.1': () => 'Denk an das Zehnerfeld: Lege die erste Zahl, dann die zweite dazu.',
    'plusminus.weg.plus.2': ({ a, b }) => `Lege ${punkte(a)}, dann ${b} dazu. Wie viele sind es?`,
    'plusminus.weg.plus.3': ({ a, b, c }) => `${a} + ${b} = ${c}`,
    'plusminus.weg.minus.1': () => 'Denk an das Zehnerfeld: Lege die erste Zahl, nimm die zweite weg.',
    'plusminus.weg.minus.2': ({ a, b }) => `Lege ${punkte(a)}, nimm ${b} weg. Wie viele bleiben?`,
    'plusminus.weg.minus.3': ({ a, b, c }) => `${a} − ${b} = ${c}`,
    // Erst die Einer, die Zehner bleiben: 34 + 5 wie 4 + 5
    'plusminus.weg.plus_einer.1': () => 'Rechne zuerst mit den Einern. Die Zehner bleiben.',
    'plusminus.weg.plus_einer.2': ({ ae, b, ce, z }) => `${ae} + ${b} = ${ce}. Dann ${z} + ${ce} = ?`,
    'plusminus.weg.plus_einer.3': ({ a, b, c }) => `${a} + ${b} = ${c}`,
    'plusminus.weg.minus_einer.1': () => 'Rechne zuerst mit den Einern. Die Zehner bleiben.',
    'plusminus.weg.minus_einer.2': ({ ae, b, ce, z }) => `${ae} − ${b} = ${ce}. Dann ${z} + ${ce} = ?`,
    'plusminus.weg.minus_einer.3': ({ a, b, c }) => `${a} − ${b} = ${c}`,
    // Erst die Zehner, die Einer bleiben: 34 + 20. Hilfe 2 fragt nach der Zahl, nicht nach der Ziffer (Entscheidung 70).
    'plusminus.weg.zehner.1': () => 'Rechne zuerst mit den Zehnern. Die Einer bleiben.',
    'plusminus.weg.zehner.2': ({ az, bz, cz, ce, minus }) => `${az}Z ${minus ? '−' : '+'} ${bz}Z = ${cz}Z. `
      + (ce ? `Dann ${cz * 10} + ${ce} = ?` : `${cz}Z = ?`),
    'plusminus.weg.zehner.3': ({ a, b, c, minus }) => `${a} ${minus ? '−' : '+'} ${b} = ${c}`,
    // Analogie: 80 + 50 wie 8 + 5, 45 000 + 8000 wie 45 + 8
    'plusminus.weg.analog.1': ({ k }) => `Rechne mit ${NAME[KUERZEL[k]]}n wie mit Einern.`,
    'plusminus.weg.analog.2': ({ x, y, w, k, minus }) => {
      const o = minus ? '−' : '+', s = KUERZEL[k];
      return `${x} ${o} ${y} = ${w}. Also ${stelle(x, s)} ${o} ${stelle(y, s)} = ${stelle(w, s)}. ${stelle(w, s)} = ?`;
    },
    'plusminus.weg.analog.3': ({ a, b, c, minus }) => `${zahl(a)} ${minus ? '−' : '+'} ${zahl(b)} = ${zahl(c)}`,
    // Übergang in zwei Schritten: 47 + 3 = 50, dann 50 + 5. Bis 20 heißt die Stufenzahl einfach 10.
    'plusminus.weg.plus_uebergang.1': ({ p, bisZehn }) => `Rechne in Schritten: erst bis ${bisZehn ? '10' : `zum nächsten ${NAME[KUERZEL[p]]}`}, dann weiter.`,
    'plusminus.weg.plus_uebergang.2': ({ a, erster, zwischen, zweiter }) => `${zahl(a)} + ${zahl(erster)} = ${zahl(zwischen)}. Dann ${zahl(zwischen)} + ${zahl(zweiter)} = ?`,
    'plusminus.weg.plus_uebergang.3': ({ a, erster, zweiter, c }) => `${zahl(a)} + ${zahl(erster)} + ${zahl(zweiter)} = ${zahl(c)}`,
    'plusminus.weg.minus_uebergang.1': ({ p, bisZehn }) => `Rechne in Schritten: erst zurück bis ${bisZehn ? '10' : `zum ${NAME[KUERZEL[p]]}`}, dann weiter.`,
    'plusminus.weg.minus_uebergang.2': ({ a, erster, zwischen, zweiter }) => `${zahl(a)} − ${zahl(erster)} = ${zahl(zwischen)}. Dann ${zahl(zwischen)} − ${zahl(zweiter)} = ?`,
    'plusminus.weg.minus_uebergang.3': ({ a, erster, zweiter, c }) => `${zahl(a)} − ${zahl(erster)} − ${zahl(zweiter)} = ${zahl(c)}`,
    // Hinweise zu erkannten Denkfehlern
    'plusminus.fehler.ohne_uebertrag': ({ p }) => `Du kommst über den ${NAME[KUERZEL[p]]}. Rechne in Schritten.`,
    'plusminus.fehler.kleiner_von_groesser': () => 'Nicht die kleine Ziffer von der großen abziehen. Rechne in Schritten.',
    'plusminus.fehler.stellen_vermischt': () => 'Rechne Einer mit Einern und Zehner mit Zehnern.',
    'plusminus.fehler.rechenzeichen': () => 'Schau auf das Rechenzeichen: Plus heißt dazu, Minus heißt weg.',
    'plusminus.fehler.um_eins': () => 'Zähle noch einmal. Die Startzahl zählt nicht mit.',
    'plusminus.fehler.nullen': () => 'Prüfe die Nullen: Jede Stelle braucht eine Ziffer, auch wenn sie leer ist.',

    // Tausch-, Umkehr-, Nachbaraufgaben (Entscheidung 73). Die bekannte Aufgabe steht auf der Rechenkarte (karte).
    'beziehungen.anweisung.tausch': () => 'Ergänze die Tauschaufgabe.',
    // Die Zeile ist die Umkehr- oder Nachbaraufgabe, die Karte die bekannte Aufgabe (Entscheidung 74)
    'beziehungen.anweisung.umkehr': () => 'Nutze die Umkehraufgabe.',
    'beziehungen.anweisung.nachbar': () => 'Nutze die Hilfsaufgabe.',
    'beziehungen.weg.tausch.1': () => 'Bei Plus darfst du die Zahlen tauschen. Das Ergebnis bleibt gleich.',
    'beziehungen.weg.tausch.3': ({ a, b }) => `${a} + ${b} = ${b} + ${a}`,
    'beziehungen.weg.umkehr.1': ({ minus }) => (minus ? 'Schau auf die Karte: Minus macht das Plus rückgängig.'
      : 'Schau auf die Karte: Plus macht das Minus rückgängig.'),
    'beziehungen.weg.umkehr.2': ({ a, b, minus, karte }) => `${rechnung(karte)}. ${minus ? `Nimm die ${b} wieder weg` : `Leg die ${b} wieder dazu`}: `
      + `${a} ${minus ? '−' : '+'} ${b} = ?`,
    'beziehungen.weg.umkehr.3': ({ a, b, c, minus, karte }) => `${rechnung(karte)}, also ${a} ${minus ? '−' : '+'} ${b} = ${c}`,
    'beziehungen.weg.nachbar.1': () => 'Nimm das Ergebnis der Karte. Eine Zahl ist um 1 anders. Was ändert sich?',
    'beziehungen.weg.nachbar.2': ({ karte, alt, neu, wirkung, wegNehmen }) => `${rechnung(karte)}. `
      + (wegNehmen ? `Du nimmst 1 ${neu > alt ? 'mehr' : 'weniger'} weg.` : `${neu} ist 1 ${neu > alt ? 'mehr' : 'weniger'} als ${alt}.`)
      + ` Also ${karte.c} ${wirkung > 0 ? '+' : '−'} 1 = ?`,
    'beziehungen.weg.nachbar.3': ({ a, b, c, minus, karte }) => `${rechnung(karte)}, also ${a} ${minus ? '−' : '+'} ${b} = ${c}`,
    'beziehungen.fehler.gleichheitszeichen': () => 'Das Gleichheitszeichen heißt: Links und rechts ist gleich viel.',
    'beziehungen.fehler.abgeschrieben': () => 'Rechts stehen dieselben Zahlen wie links, nur getauscht.',
    'beziehungen.fehler.andere_zahl': ({ b }) => `Die ${b} nimmst du weg. Es bleibt die andere Zahl von der Karte.`,
    'beziehungen.fehler.rechenzeichen': () => 'Schau auf das Rechenzeichen: Plus heißt dazu, Minus heißt weg.',
    'beziehungen.fehler.wie_karte': () => 'Eine Zahl ist anders als auf der Karte. Also ändert sich das Ergebnis.',
    'beziehungen.fehler.falsche_richtung': ({ groesser, wegNehmen }) => (wegNehmen
      ? (groesser ? 'Nimmst du weniger weg, bleibt mehr übrig.' : 'Nimmst du mehr weg, bleibt weniger übrig.')
      : `Prüfe die Richtung: Das Ergebnis wird ${groesser ? 'größer' : 'kleiner'} als auf der Karte.`),

    // Gleichungen mit Platzhaltern (Entscheidung 75). In der Zeile fehlt eine Zahl, nicht das Ergebnis.
    'platzhalter.anweisung': () => 'Welche Zahl fehlt?',
    // Ergänzen: von u bis o, über den Zehner in zwei Schritten (7 → 10 → 13)
    'platzhalter.weg.plus.1': ({ a, c }) => `Wie viel fehlt von ${zahl(a)} bis ${zahl(c)}? Ergänze.`,
    'platzhalter.weg.minus_weg.1': ({ a, c }) => `Wie viel kommt weg? Ergänze von ${zahl(c)} bis ${zahl(a)}.`,
    // Ohne Zehner (bis 20): weiterzählen, nicht abziehen, damit die Hilfe beim Ergänzen bleibt (Entscheidung 76)
    'platzhalter.weg.ergaenzen.2': ({ u, o }) => `Zähle von ${zahl(u)} weiter bis ${zahl(o)}. Wie viele Schritte sind das?`,
    'platzhalter.weg.ergaenzen.3': ({ u, o, x }) => `Von ${zahl(u)} bis ${zahl(o)} sind es ${zahl(x)}.`,
    'platzhalter.weg.ergaenzen_zehner.2': ({ u, o, zehner, erster, zweiter }) => `Von ${zahl(u)} bis ${zahl(zehner)} sind ${zahl(erster)}. `
      + `Von ${zahl(zehner)} bis ${zahl(o)} sind ${zahl(zweiter)}. ${zahl(erster)} + ${zahl(zweiter)} = ?`,
    'platzhalter.weg.ergaenzen_zehner.3': ({ u, o, erster, zweiter, x }) => `Von ${zahl(u)} bis ${zahl(o)}: ${zahl(erster)} + ${zahl(zweiter)} = ${zahl(x)}`,
    // Rückwärts: Was weggenommen wurde, kommt wieder dazu (☐ − 7 = 25)
    'platzhalter.weg.minus_start.1': () => 'Rechne rückwärts: Was weggenommen wurde, kommt wieder dazu.',
    'platzhalter.weg.minus_start.2': ({ b, c }) => `Leg die ${zahl(b)} wieder dazu: ${zahl(c)} + ${zahl(b)} = ?`,
    'platzhalter.weg.minus_start.3': ({ b, c, x }) => `${zahl(c)} + ${zahl(b)} = ${zahl(x)}`,
    'platzhalter.weg.minus_start_zehner.1': () => 'Rechne rückwärts: Was weggenommen wurde, kommt wieder dazu.',
    'platzhalter.weg.minus_start_zehner.2': ({ b, c, zehner, erster, zweiter }) => `Leg die ${zahl(b)} in Schritten dazu: ${zahl(c)} + ${zahl(erster)} = ${zahl(zehner)}. `
      + `Dann ${zahl(zehner)} + ${zahl(zweiter)} = ?`,
    'platzhalter.weg.minus_start_zehner.3': ({ c, erster, zweiter, x }) => `${zahl(c)} + ${zahl(erster)} + ${zahl(zweiter)} = ${zahl(x)}`,
    // Mal und Geteilt: rückwärts mit der Umkehraufgabe
    'platzhalter.weg.mal.1': ({ a, c }) => `Welche Zahl mal ${zahl(a)} ergibt ${zahl(c)}? Rechne mit Geteilt.`,
    'platzhalter.weg.mal.2': ({ a, c }) => `Die Umkehraufgabe: ${zahl(c)} : ${zahl(a)} = ?`,
    'platzhalter.weg.mal.3': ({ a, c, x }) => `${zahl(c)} : ${zahl(a)} = ${zahl(x)}`,
    'platzhalter.weg.geteilt_start.1': () => 'Rechne rückwärts: Mal macht das Geteilt rückgängig.',
    'platzhalter.weg.geteilt_start.2': ({ b, c }) => `Die Umkehraufgabe: ${zahl(c)} · ${zahl(b)} = ?`,
    'platzhalter.weg.geteilt_start.3': ({ b, c, x }) => `${zahl(c)} · ${zahl(b)} = ${zahl(x)}`,
    'platzhalter.weg.geteilt_weg.1': ({ a, c }) => `Welche Zahl mal ${zahl(c)} ergibt ${zahl(a)}?`,
    'platzhalter.weg.geteilt_weg.2': ({ a, c }) => `Rechne mit Geteilt: ${zahl(a)} : ${zahl(c)} = ?`,
    'platzhalter.weg.geteilt_weg.3': ({ a, c, x }) => `${zahl(a)} : ${zahl(c)} = ${zahl(x)}`,
    // Zwei Schritte rückwärts: 3 · ☐ + 5 = 26 → 26 − 5 = 21, 21 : 3 = 7
    'platzhalter.weg.zwei.1': ({ plus, geteilt }) => `Rechne rückwärts: erst das ${plus ? 'Plus' : 'Minus'} rückgängig, dann das ${geteilt ? 'Geteilt' : 'Mal'}.`,
    'platzhalter.weg.zwei.2': ({ a, b, c, z, plus, geteilt }) => `${zahl(c)} ${plus ? '−' : '+'} ${zahl(b)} = ${zahl(z)}. `
      + `Dann ${zahl(z)} ${geteilt ? '·' : ':'} ${zahl(a)} = ?`,
    'platzhalter.weg.zwei.3': ({ a, b, c, z, x, plus, geteilt }) => `${zahl(c)} ${plus ? '−' : '+'} ${zahl(b)} = ${zahl(z)}, `
      + `${zahl(z)} ${geteilt ? '·' : ':'} ${zahl(a)} = ${zahl(x)}`,
    // Rechnen auf beiden Seiten: 8 + 4 = ☐ + 5 (Entscheidung 76)
    'platzhalter.weg.gleich.1': () => 'Rechne erst die Seite ohne Lücke aus. Beide Seiten sind gleich viel.',
    'platzhalter.weg.gleich.2': ({ a, b, d, s }) => `${zahl(a)} + ${zahl(b)} = ${zahl(s)}. Dann ${zahl(s)} − ${zahl(d)} = ?`,
    'platzhalter.weg.gleich.3': ({ a, b, d, s, x }) => `${zahl(a)} + ${zahl(b)} = ${zahl(s)}, ${zahl(s)} − ${zahl(d)} = ${zahl(x)}`,
    'platzhalter.fehler.gleichheitszeichen': () => 'Das Gleichheitszeichen heißt: Links und rechts ist gleich viel.',
    'platzhalter.fehler.kleiner_von_groesser': () => 'Nicht die kleine Ziffer von der großen abziehen. Ergänze in Schritten.',
    'platzhalter.fehler.umkehr_falsch': ({ geteilt }) => `Rechne rückwärts: ${geteilt ? 'Mal macht das Geteilt' : 'Plus macht das Minus'} rückgängig.`,
    'platzhalter.fehler.ohne_uebertrag': () => 'Du kommst über den Zehner. Leg in Schritten dazu.',
    'platzhalter.fehler.rechenzeichen': ({ rueckwaerts }) => `${rueckwaerts ? 'Rückwärts rechnest du hier' : 'Hier rechnest du'} mit Geteilt, nicht mit Minus.`,
    'platzhalter.fehler.zwischenergebnis': ({ geteilt }) => `Das ist erst der erste Schritt. Mach noch das ${geteilt ? 'Geteilt' : 'Mal'} rückgängig.`,
    'platzhalter.fehler.nicht_umgedreht': () => 'Rückwärts dreht sich jedes Zeichen um: Aus Plus wird Minus, aus Mal wird Geteilt.',
    'platzhalter.fehler.um_eins': () => 'Zähle noch einmal. Die Startzahl zählt nicht mit.',

    // Verdoppeln und Halbieren (Entscheidung 77). Rechenzeile 7 → ☐, die Anweisung sagt, was der Pfeil tut.
    'verdoppeln.anweisung.verdoppeln': () => 'Verdopple die Zahl.',
    'verdoppeln.anweisung.halbieren': () => 'Halbiere die Zahl.',
    // Bis 20: bis 5 die Zahl noch einmal dazu, darüber mit der Kraft der Fünf (7 + 7: 5 + 5 und 2 + 2)
    'verdoppeln.weg.doppelt.1': () => 'Verdoppeln heißt: Die Zahl kommt noch einmal dazu.',
    'verdoppeln.weg.doppelt.2': ({ n }) => `${zahl(n)} + ${zahl(n)} = ?`,
    'verdoppeln.weg.doppelt.3': ({ n, l }) => `${zahl(n)} + ${zahl(n)} = ${zahl(l)}`,
    'verdoppeln.weg.fuenf.1': () => 'Verdopple die 5 und den Rest einzeln. Rechne dann zusammen.',
    'verdoppeln.weg.fuenf.2': ({ rest }) => `5 + 5 = 10 und ${zahl(rest)} + ${zahl(rest)} = ${zahl(2 * rest)}. 10 + ${zahl(2 * rest)} = ?`,
    'verdoppeln.weg.fuenf.3': ({ n, l, rest }) => `${zahl(n)} + ${zahl(n)}: 10 + ${zahl(2 * rest)} = ${zahl(l)}`,
    // Ab 100 Stelle für Stelle: 36 = 30 + 6, das Doppelte 60 + 12
    'verdoppeln.weg.stellen.1': ({ namen }) => {
      const w = namen.map((k) => NAME[k]);
      return `Verdopple ${w.length > 1 ? `${w.slice(0, -1).join(', ')} und ${w.at(-1)}` : w[0]} einzeln. Rechne dann zusammen.`;
    },
    'verdoppeln.weg.stellen.2': ({ n, teile, doppelt }) => `${zahl(n)} = ${teile.map(zahl).join(' + ')}. Das Doppelte: ${doppelt.map(zahl).join(' + ')} = ?`,
    'verdoppeln.weg.stellen.3': ({ l, doppelt }) => `${doppelt.map(zahl).join(' + ')} = ${zahl(l)}`,
    // Halbieren bis 10: in zwei gleich lange Reihen
    'verdoppeln.weg.haelfte.1': () => 'Halbieren heißt: in zwei gleich große Teile teilen.',
    'verdoppeln.weg.haelfte.2': ({ n }) => `Lege ${zahl(n)} in zwei gleich lange Reihen. Wie viele sind in einer Reihe?`,
    'verdoppeln.weg.haelfte.3': ({ n, l }) => `${zahl(l)} + ${zahl(l)} = ${zahl(n)}. Die Hälfte von ${zahl(n)} ist ${zahl(l)}.`,
    // Halbieren über 10: in 10, gerade Zehner oder gerade Hunderter und den Rest zerlegen (74 = 60 + 14)
    'verdoppeln.weg.zerlegen.1': ({ stelle }) => `Zerlege in ${stelle === 'zehn' ? '10' : `gerade ${NAME[stelle]}`} und den Rest. Halbiere beide Teile.`,
    'verdoppeln.weg.zerlegen.2': ({ n, gerade, rest, halb, halbRest }) => `${zahl(n)} = ${zahl(gerade)} + ${zahl(rest)}. Die Hälfte: ${zahl(halb)} + ${zahl(halbRest)} = ?`,
    'verdoppeln.weg.zerlegen.3': ({ n, l, halb, halbRest }) => `Die Hälfte von ${zahl(n)}: ${zahl(halb)} + ${zahl(halbRest)} = ${zahl(l)}`,
    'verdoppeln.fehler.ohne_uebertrag': ({ stelle }) => `Das Doppelte der ${NAME[stelle]} ist mehr als 9. Denk an den Übertrag.`,
    'verdoppeln.fehler.eine_stelle': () => 'Verdopple jede Stelle, nicht nur eine.',
    'verdoppeln.fehler.nebeneinander': () => 'Schreib die Teile nicht nebeneinander. Rechne sie zusammen.',
    'verdoppeln.fehler.verwechselt': ({ verdoppeln }) => (verdoppeln ? 'Verdoppeln heißt: noch einmal so viel. Das Ergebnis wird größer.'
      : 'Halbieren heißt: in zwei gleiche Teile. Das Ergebnis wird kleiner.'),
    'verdoppeln.fehler.ziffern_einzeln': ({ stelle }) => `Die ${NAME[stelle]} sind ungerade. Zerlege in gerade ${NAME[stelle]} und den Rest.`,
    'verdoppeln.fehler.um_eins': ({ verdoppeln }) => (verdoppeln ? 'Zähle noch einmal: Beide Reihen sind gleich lang.'
      : 'Prüfe: Beide Teile zusammen geben die Zahl.'),

    // Kleines Einmaleins (Entscheidung 90). Rechenzeile a · b = ☐: a Reihen zu je b.
    'einmaleins.anweisung.rechne_punktefeld': () => 'Rechne mit dem Punktefeld.',
    'einmaleins.anweisung.rechne_plus': () => 'Rechne mit Plus.',
    'einmaleins.anweisung.rechne': () => 'Rechne die Malaufgabe.',
    'einmaleins.anweisung.tausch': () => 'Nutze die Tauschaufgabe.',
    'einmaleins.weg.zaehlen.1': ({ b }) => `Jede Reihe hat ${zahl(b)} Punkte. Zähle in Schritten von ${zahl(b)}.`,
    'einmaleins.weg.zaehlen.2': ({ schritte }) => `${schritte.slice(0, -1).map(zahl).join(', ')}, ?`,
    'einmaleins.weg.zaehlen.3': ({ a, b, l, schritte }) => `${schritte.map(zahl).join(', ')}. ${zahl(a)} · ${zahl(b)} = ${zahl(l)}`,
    'einmaleins.weg.plus.1': ({ a, b }) => `${zahl(a)} · ${zahl(b)} heißt: ${zahl(a)}-mal die ${zahl(b)}.`,
    'einmaleins.weg.plus.2': ({ a, b }) => `${Array(a).fill(zahl(b)).join(' + ')} = ?`,
    'einmaleins.weg.plus.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${Array(a).fill(zahl(b)).join(' + ')} = ${zahl(l)}`,
    'einmaleins.weg.eins.1': () => 'Einmal eine Zahl ist die Zahl selbst.',
    'einmaleins.weg.eins.2': ({ b }) => `1 · ${zahl(b)}: einmal die ${zahl(b)}. Das ist ?`,
    'einmaleins.weg.eins.3': ({ b, l }) => `1 · ${zahl(b)} = ${zahl(l)}`,
    'einmaleins.weg.doppelt.1': () => 'Mal 2 heißt verdoppeln.',
    'einmaleins.weg.doppelt.2': ({ b }) => `${zahl(b)} + ${zahl(b)} = ?`,
    'einmaleins.weg.doppelt.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(b)} + ${zahl(b)} = ${zahl(l)}`,
    'einmaleins.weg.zehn.1': () => 'Mal 10: Aus jedem Einer wird ein Zehner.',
    'einmaleins.weg.zehn.2': ({ a, b }) => `${zahl(a)} · ${zahl(b)} = ${a === 10 ? b : a}Z = ?`,
    'einmaleins.weg.zehn.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${a === 10 ? b : a}Z = ${zahl(l)}`,
    'einmaleins.weg.fuenf.1': () => 'Mal 5 ist die Hälfte von mal 10.',
    'einmaleins.weg.fuenf.2': ({ b, zehn }) => `10 · ${zahl(b)} = ${zahl(zehn)}. Die Hälfte davon ist ?`,
    'einmaleins.weg.fuenf.3': ({ a, b, l, zehn }) => `${zahl(a)} · ${zahl(b)} ist die Hälfte von ${zahl(zehn)}: ${zahl(l)}`,
    'einmaleins.weg.nachbar.1': ({ b, k, plus }) => `Rechne erst ${zahl(k)} · ${zahl(b)}. ${plus ? 'Nimm dann noch einmal' : 'Nimm dann einmal'} ${zahl(b)} ${plus ? 'dazu' : 'weg'}.`,
    'einmaleins.weg.nachbar.2': ({ b, k, kb, plus }) => `${zahl(k)} · ${zahl(b)} = ${zahl(kb)}. ${zahl(kb)} ${plus ? '+' : '−'} ${zahl(b)} = ?`,
    'einmaleins.weg.nachbar.3': ({ a, b, l, kb, plus }) => `${zahl(a)} · ${zahl(b)} = ${zahl(kb)} ${plus ? '+' : '−'} ${zahl(b)} = ${zahl(l)}`,
    'einmaleins.weg.zwei.1': ({ b, k, m, plus }) => (k === m ? `Rechne erst 2 · ${zahl(b)}. Verdopple dann.`
      : `Rechne ${zahl(k)} · ${zahl(b)} und ${zahl(m)} · ${zahl(b)}. ${plus ? 'Rechne dann zusammen.' : 'Ziehe dann ab.'}`),
    'einmaleins.weg.zwei.2': ({ b, k, kb, m, mb, plus }) => (k === m ? `2 · ${zahl(b)} = ${zahl(kb)}. Das Doppelte: ${zahl(kb)} + ${zahl(kb)} = ?`
      : `${zahl(k)} · ${zahl(b)} = ${zahl(kb)} und ${zahl(m)} · ${zahl(b)} = ${zahl(mb)}. ${zahl(kb)} ${plus ? '+' : '−'} ${zahl(mb)} = ?`),
    'einmaleins.weg.zwei.3': ({ a, b, l, kb, mb, plus }) => `${zahl(a)} · ${zahl(b)} = ${zahl(kb)} ${plus ? '+' : '−'} ${zahl(mb)} = ${zahl(l)}`,
    'einmaleins.weg.tausch.1': () => 'Tausche die Zahlen. Das Ergebnis bleibt gleich.',
    'einmaleins.weg.tausch.2': ({ a, b }) => `${zahl(a)} · ${zahl(b)} = ${zahl(b)} · ${zahl(a)}. ${zahl(b)} · ${zahl(a)} = ?`,
    'einmaleins.weg.tausch.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(b)} · ${zahl(a)} = ${zahl(l)}`,
    'einmaleins.fehler.plus_statt_mal': () => 'Das ist Plus gerechnet. Mal heißt: dieselbe Zahl mehrmals.',
    'einmaleins.fehler.reihe_daneben': () => 'Zähle die Reihen: Eine ist zu viel oder fehlt.',
    'einmaleins.fehler.um_eins': () => 'Zähle noch einmal: Jede Reihe ist gleich lang.',

    // Geteilt und Rest (Entscheidung 90). Rechenzeile n : d = ☐, mit Rest n : d = ☐ R ☐.
    'teilen.anweisung.aufteilen': () => 'Rechne mit dem Punktefeld.',
    'teilen.anweisung.rechne': () => 'Rechne die Geteiltaufgabe.',
    'teilen.anweisung.rest': () => 'Rechne mit Rest.',
    'teilen.weg.aufteilen.1': ({ d }) => `Jede Reihe hat ${zahl(d)} Punkte. Zähle die Reihen.`,
    'teilen.weg.aufteilen.2': ({ n, d }) => `Zähle in Schritten von ${zahl(d)} bis ${zahl(n)}. Wie viele Schritte?`,
    'teilen.weg.aufteilen.3': ({ n, d, q }) => `${zahl(q)} · ${zahl(d)} = ${zahl(n)}, also ${zahl(n)} : ${zahl(d)} = ${zahl(q)}`,
    'teilen.weg.umkehr.1': () => 'Rechne mit der Umkehraufgabe. Mal macht Geteilt rückgängig.',
    'teilen.weg.umkehr.2': ({ n, d }) => `Welche Zahl mal ${zahl(d)} ergibt ${zahl(n)}?`,
    'teilen.weg.umkehr.3': ({ n, d, q }) => `${zahl(q)} · ${zahl(d)} = ${zahl(n)}, also ${zahl(n)} : ${zahl(d)} = ${zahl(q)}`,
    'teilen.weg.rest.1': ({ n, d }) => `Welche Malaufgabe mit ${zahl(d)} passt gerade noch in ${zahl(n)}?`,
    'teilen.weg.rest.2': ({ n, d, q, qd, naechste }) => `${zahl(q)} · ${zahl(d)} = ${zahl(qd)}, ${zahl(q + 1)} · ${zahl(d)} = ${zahl(naechste)} ist zu viel. ${zahl(n)} − ${zahl(qd)} = ?`,
    'teilen.weg.rest.3': ({ n, d, q, r }) => `${zahl(n)} : ${zahl(d)} = ${zahl(q)} R ${zahl(r)}`,
    'teilen.weg.nullen.1': () => 'Rechne erst ohne die Nullen. Hänge sie dann wieder an.',
    'teilen.weg.nullen.2': ({ n, d, kn, kq }) => `${zahl(kn)} : ${zahl(d)} = ${zahl(kq)}. Dann ${zahl(n)} : ${zahl(d)} = ?`,
    'teilen.weg.nullen.3': ({ n, d, q, kn, kq }) => `${zahl(kn)} : ${zahl(d)} = ${zahl(kq)}, also ${zahl(n)} : ${zahl(d)} = ${zahl(q)}`,
    'teilen.weg.zerlegen.1': () => 'Zerlege in Tausender und Hunderter. Teile jeden Teil.',
    'teilen.weg.zerlegen.2': ({ d, n1, n2, q1, q2 }) => `${zahl(n1)} : ${zahl(d)} = ${zahl(q1)}, ${zahl(n2)} : ${zahl(d)} = ${zahl(q2)}. Zusammen?`,
    'teilen.weg.zerlegen.3': ({ n, d, q, q1, q2 }) => `${zahl(n)} : ${zahl(d)} = ${zahl(q1)} + ${zahl(q2)} = ${zahl(q)}`,
    'teilen.fehler.mal_gerechnet': () => 'Das ist Mal gerechnet. Beim Teilen wird es weniger.',
    'teilen.fehler.minus_gerechnet': () => 'Das ist Minus gerechnet. Frag: Wie oft passt die Zahl hinein?',
    'teilen.fehler.rest_zu_gross': () => 'Der Rest ist zu groß. Die Zahl passt noch einmal hinein.',
    'teilen.fehler.nullen': () => 'Prüfe die Nullen: Zähle sie in der Aufgabe und im Ergebnis.',

    // Zehner- und großes Einmaleins (Entscheidung 92)
    'grosseseins.anweisung.rechne': () => 'Rechne geschickt.',
    'grosseseins.anweisung.tausch': () => 'Nutze die Tauschaufgabe.',
    'grosseseins.weg.mal_zehn.1': ({ b }) => `Mal ${zahl(b)}: Jede Ziffer rückt ${b === 10 ? 'eine Stelle' : 'zwei Stellen'} nach links.`,
    'grosseseins.weg.mal_zehn.2': ({ a, b, st, neu }) => `${zahl(a)} = ${st}. Mal ${zahl(b)}: ${neu} = ?`,
    'grosseseins.weg.mal_zehn.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(l)}`,
    'grosseseins.weg.durch_zehn.1': ({ b }) => `Durch ${zahl(b)}: Jede Ziffer rückt ${b === 10 ? 'eine Stelle' : 'zwei Stellen'} nach rechts.`,
    'grosseseins.weg.durch_zehn.2': ({ a, b, st }) => `${zahl(a)} = ${st}. Durch ${zahl(b)} rückt jede Ziffer nach rechts. Das ist ?`,
    'grosseseins.weg.durch_zehn.3': ({ a, b, l }) => `${zahl(a)} : ${zahl(b)} = ${zahl(l)}`,
    'grosseseins.weg.zehner.1': () => 'Rechne erst ohne die Null. Nimm das Ergebnis dann mal 10.',
    'grosseseins.weg.zehner.2': ({ z1, z2, p }) => `${zahl(z1)} · ${zahl(z2)} = ${zahl(p)}. ${zahl(p)} · 10 = ?`,
    'grosseseins.weg.zehner.3': ({ a, b, l, p }) => `${zahl(a)} · ${zahl(b)} = ${p}Z = ${zahl(l)}`,
    'grosseseins.weg.zerlegen.1': ({ gross, klein, e }) => `Zerlege ${zahl(gross)} in 10 und ${zahl(e)}. Rechne beide mal ${zahl(klein)}.`,
    'grosseseins.weg.zerlegen.2': ({ klein, e, zehner, einer }) => `10 · ${zahl(klein)} = ${zahl(zehner)}, ${zahl(e)} · ${zahl(klein)} = ${zahl(einer)}. ${zahl(zehner)} + ${zahl(einer)} = ?`,
    'grosseseins.weg.zerlegen.3': ({ a, b, l, zehner, einer }) => `${zahl(a)} · ${zahl(b)} = ${zahl(zehner)} + ${zahl(einer)} = ${zahl(l)}`,
    'grosseseins.weg.tausch.1': ({ gross, e }) => `Tausche die Zahlen. Zerlege dann ${zahl(gross)} in 10 und ${zahl(e)}.`,
    'grosseseins.weg.tausch.2': ({ klein, e, zehner, einer }) => `10 · ${zahl(klein)} = ${zahl(zehner)}, ${zahl(e)} · ${zahl(klein)} = ${zahl(einer)}. ${zahl(zehner)} + ${zahl(einer)} = ?`,
    'grosseseins.weg.tausch.3': ({ a, b, l, zehner, einer }) => `${zahl(a)} · ${zahl(b)} = ${zahl(zehner)} + ${zahl(einer)} = ${zahl(l)}`,
    'grosseseins.weg.mal.1': () => 'Rechne erst ohne die Nullen. Hänge dann alle Nullen an.',
    'grosseseins.weg.mal.2': ({ ka, kb, p, k }) => `${zahl(ka)} · ${zahl(kb)} = ${zahl(p)}. Hänge ${k} Nullen an: ?`,
    'grosseseins.weg.mal.3': ({ a, b, l, ka, kb, p }) => `${zahl(ka)} · ${zahl(kb)} = ${zahl(p)}, also ${zahl(a)} · ${zahl(b)} = ${zahl(l)}`,
    'grosseseins.weg.geteilt.1': () => 'Streiche bei beiden Zahlen gleich viele Nullen. Das Ergebnis bleibt.',
    'grosseseins.weg.geteilt.2': ({ a, b, na, nb }) => `${zahl(a)} : ${zahl(b)} = ${zahl(na)} : ${zahl(nb)}. ${zahl(na)} : ${zahl(nb)} = ?`,
    'grosseseins.weg.geteilt.3': ({ a, b, l, na, nb }) => `${zahl(a)} : ${zahl(b)} = ${zahl(na)} : ${zahl(nb)} = ${zahl(l)}`,
    'grosseseins.fehler.nullen': () => 'Prüfe die Nullen: Zähle sie in der Aufgabe und im Ergebnis.',
    'grosseseins.fehler.einer_vergessen': () => 'Du hast nur den Zehner mal genommen. Nimm die Einer auch mal.',
    'grosseseins.fehler.zehner_vergessen': () => 'Du hast nur die Einer mal genommen. Nimm den Zehner auch mal.',

    // Halbschriftlich rechnen (Entscheidung 93)
    'halbschriftlich.anweisung.schritte': () => 'Rechne in Schritten.',
    'halbschriftlich.anweisung.hilfsaufgabe': () => 'Nutze eine Hilfsaufgabe.',
    'halbschriftlich.weg.schritte.1': ({ b, zw }) => `Zerlege ${zahl(b)} in ${zw.map((y) => zahl(y.v)).join(' und ')}. Rechne Schritt für Schritt.`,
    'halbschriftlich.weg.schritte.2': ({ zw }) => [...zw.slice(0, -1).map((y) => `${zahl(y.von)} ${y.op} ${zahl(y.v)} = ${zahl(y.nach)}.`),
      `${zahl(zw.at(-1).von)} ${zw.at(-1).op} ${zahl(zw.at(-1).v)} = ?`].join(' '),
    'halbschriftlich.weg.schritte.3': ({ a, op, zw, l }) => `${zahl(a)} ${op} ${zw.map((y) => zahl(y.v)).join(` ${op} `)} = ${zahl(l)}`,
    'halbschriftlich.weg.hilfsaufgabe.1': ({ op, rund, k }) => (op === '+'
      ? `Rechne erst plus ${zahl(rund)}. Nimm dann ${k === 1 ? 'eins' : 'zwei'} wieder weg.`
      : `Rechne erst minus ${zahl(rund)}. Gib dann ${k === 1 ? 'eins' : 'zwei'} wieder dazu.`),
    'halbschriftlich.weg.hilfsaufgabe.2': ({ a, op, rund, k, zw }) => `${zahl(a)} ${op} ${zahl(rund)} = ${zahl(zw[0].nach)}. ${zahl(zw[0].nach)} ${zw[1].op} ${k} = ?`,
    'halbschriftlich.weg.hilfsaufgabe.3': ({ a, b, op, rund, k, zw, l }) => `${zahl(a)} ${op} ${zahl(b)} = ${zahl(a)} ${op} ${zahl(rund)} ${zw[1].op} ${k} = ${zahl(l)}`,
    'halbschriftlich.weg.mal.1': ({ a, b, t, e }) => `Zerlege ${zahl(b)} in ${zahl(t)} und ${zahl(e)}. Rechne beide mal ${zahl(a)}.`,
    'halbschriftlich.weg.mal.2': ({ a, t, e, pt, pe }) => `${zahl(a)} · ${zahl(t)} = ${zahl(pt)}, ${zahl(a)} · ${zahl(e)} = ${zahl(pe)}. Zusammen?`,
    'halbschriftlich.weg.mal.3': ({ a, b, pt, pe, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(pt)} + ${zahl(pe)} = ${zahl(l)}`,
    'halbschriftlich.weg.geteilt.1': ({ a, b, n1, n2 }) => `Zerlege ${zahl(a)} in ${zahl(n1)} und ${zahl(n2)}. Teile beide durch ${zahl(b)}.`,
    'halbschriftlich.weg.geteilt.2': ({ b, n1, n2, q1, q2 }) => `${zahl(n1)} : ${zahl(b)} = ${zahl(q1)}, ${zahl(n2)} : ${zahl(b)} = ${zahl(q2)}. Zusammen?`,
    'halbschriftlich.weg.geteilt.3': ({ a, b, q1, q2, l }) => `${zahl(a)} : ${zahl(b)} = ${zahl(q1)} + ${zahl(q2)} = ${zahl(l)}`,
    'halbschriftlich.fehler.ohne_uebertrag': () => 'Aus zehn Einern wird ein neuer Zehner. Den musst du mitnehmen.',
    'halbschriftlich.fehler.kleiner_von_groesser': () => 'Nicht die kleinere Ziffer von der größeren abziehen. Rechne in Schritten.',
    'halbschriftlich.fehler.falsche_richtung': () => 'Prüfe die Richtung: Was du zu viel gerechnet hast, gleichst du wieder aus.',
    'halbschriftlich.fehler.einer_vergessen': () => 'Nimm beide Teile mal, nicht nur den ersten.',
    'halbschriftlich.fehler.teil_vergessen': () => 'Teile beide Teile und zähle die Ergebnisse zusammen.',

    // Rechengesetze und geschickt rechnen (Entscheidung 95)
    'rechengesetze.anweisung': () => 'Rechne geschickt.',
    'rechengesetze.weg.verbinden_plus.1': () => 'Suche zwei Zahlen, die zusammen volle Zehner ergeben. Rechne die zuerst.',
    'rechengesetze.weg.verbinden_plus.2': ({ a, b, c, paar }) => `${zahl(a)} + ${zahl(c)} = ${zahl(paar)}. ${zahl(paar)} + ${zahl(b)} = ?`,
    'rechengesetze.weg.verbinden_plus.3': ({ a, b, c, paar, l }) => `${zahl(a)} + ${zahl(c)} + ${zahl(b)} = ${zahl(paar)} + ${zahl(b)} = ${zahl(l)}`,
    'rechengesetze.weg.verbinden_mal.1': () => 'Suche zwei Zahlen, die mal genommen 10 oder 100 ergeben. Rechne die zuerst.',
    'rechengesetze.weg.verbinden_mal.2': ({ a, b, c, paar }) => `${zahl(a)} · ${zahl(c)} = ${zahl(paar)}. ${zahl(paar)} · ${zahl(b)} = ?`,
    'rechengesetze.weg.verbinden_mal.3': ({ a, b, c, paar, l }) => `${zahl(a)} · ${zahl(c)} · ${zahl(b)} = ${zahl(paar)} · ${zahl(b)} = ${zahl(l)}`,
    'rechengesetze.weg.verteilen.1': ({ a, rund, k }) => `Rechne erst ${zahl(a)} · ${zahl(rund)}. Nimm dann ${k === 1 ? 'einmal' : 'zweimal'} ${zahl(a)} weg.`,
    'rechengesetze.weg.verteilen.2': ({ a, rund, p, ak }) => `${zahl(a)} · ${zahl(rund)} = ${zahl(p)}. ${zahl(p)} − ${zahl(ak)} = ?`,
    'rechengesetze.weg.verteilen.3': ({ a, b, p, ak, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(p)} − ${zahl(ak)} = ${zahl(l)}`,
    'rechengesetze.weg.malkreuz.1': () => 'Zerlege beide Zahlen in Zehner und Einer. Nimm jeden Teil mit jedem mal.',
    'rechengesetze.weg.malkreuz.2': ({ t }) => `${t.map(zahl).join(' + ')} = ?`,
    'rechengesetze.weg.malkreuz.3': ({ a, b, t, l }) => `${zahl(a)} · ${zahl(b)} = ${t.map(zahl).join(' + ')} = ${zahl(l)}`,
    'rechengesetze.weg.konstanz.1': () => 'Gib zu beiden Zahlen gleich viel dazu. Der Unterschied bleibt gleich.',
    'rechengesetze.weg.konstanz.2': ({ a, b, a2, rund }) => `${zahl(a)} − ${zahl(b)} = ${zahl(a2)} − ${zahl(rund)}. ${zahl(a2)} − ${zahl(rund)} = ?`,
    'rechengesetze.weg.konstanz.3': ({ a, b, a2, rund, l }) => `${zahl(a)} − ${zahl(b)} = ${zahl(a2)} − ${zahl(rund)} = ${zahl(l)}`,
    'rechengesetze.weg.gegensinnig.1': ({ f }) => (f === 2 ? 'Verdopple die eine Zahl und halbiere die andere. Das Ergebnis bleibt.'
      : 'Nimm die eine Zahl mal 4 und teile die andere durch 4. Das Ergebnis bleibt.'),
    'rechengesetze.weg.gegensinnig.2': ({ a, b, a2, b2 }) => `${zahl(a)} · ${zahl(b)} = ${zahl(a2)} · ${zahl(b2)}. ${zahl(a2)} · ${zahl(b2)} = ?`,
    'rechengesetze.weg.gegensinnig.3': ({ a, b, a2, b2, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(a2)} · ${zahl(b2)} = ${zahl(l)}`,
    'rechengesetze.fehler.plus_statt_mal': () => 'Das ist plus gerechnet. Hier steht mal.',
    'rechengesetze.fehler.falsch_abgezogen': () => 'Du hast zu wenig weggenommen. Nimm die ganze Zahl so oft weg.',
    'rechengesetze.fehler.teile_vergessen': () => 'Es fehlen Teile. Nimm jeden Teil mit jedem mal: vier Ergebnisse.',
    'rechengesetze.fehler.falsche_richtung': () => 'Verändere beide Zahlen in dieselbe Richtung, sonst ändert sich der Unterschied.',
    'rechengesetze.fehler.gleichsinnig': () => 'Wird eine Zahl größer, muss die andere kleiner werden.',

    // Runden und Überschlagen (Entscheidung 96)
    'runden.anweisung.zehner': () => 'Runde auf Zehner.',
    'runden.anweisung.hunderter': () => 'Runde auf Hunderter.',
    'runden.anweisung.gross': () => 'Runde auf Tausender.',
    'runden.anweisung.ueberschlag': () => 'Überschlage mit Hunderterzahlen.',
    'runden.anweisung.geteilt': () => 'Überschlage.',
    'runden.anweisung.stimmt': () => 'Kann das stimmen?',
    'wahl.ja': () => 'Ja',
    'wahl.nein': () => 'Nein',
    'runden.weg.stimmt.1': () => 'Überschlage: Runde die große Zahl auf Hunderter und rechne.',
    'runden.weg.stimmt.2': ({ b, rb, a }) => `${zahl(b)} ≈ ${zahl(rb)}. ${zahl(a)} · ${zahl(rb)} = ?`,
    'runden.weg.stimmt.3': ({ ueber, gezeigt, l }) => `Ungefähr ${zahl(ueber)}. ${zahl(gezeigt)} ist ${l === 'ja' ? 'nahe dabei' : 'weit weg'}, also ${l}`,
    'runden.fehler.nicht_geprueft': () => 'Überschlage erst und vergleiche dann.',
    'runden.weg.runden.1': ({ p }) => `Schau auf die ${({ 10: 'Einer', 100: 'Zehner', 1000: 'Hunderter' })[p]}: Bei 0 bis 4 rundest du ab, bei 5 bis 9 auf.`,
    'runden.weg.runden.2': ({ n, unten, oben, ziffer, p }) => `${zahl(n)} liegt zwischen ${zahl(unten)} und ${zahl(oben)}. Bei den ${({ 10: 'Einern', 100: 'Zehnern', 1000: 'Hundertern' })[p]} steht ${ziffer}. Also ?`,
    'runden.weg.runden.3': ({ n, l }) => `${zahl(n)} ≈ ${zahl(l)}`,
    'runden.weg.ueberschlag.1': ({ variante }) => (variante === 'mal' ? 'Runde die große Zahl auf Hunderter. Rechne dann mit der runden Zahl.'
      : 'Runde beide Zahlen auf Hunderter. Rechne dann mit den runden Zahlen.'),
    'runden.weg.ueberschlag.2': ({ a, b, op, ra, rb, variante }) => (variante === 'mal' ? `${zahl(b)} ≈ ${zahl(rb)}. ${zahl(ra)} · ${zahl(rb)} = ?`
      : `${zahl(a)} ≈ ${zahl(ra)}, ${zahl(b)} ≈ ${zahl(rb)}. ${zahl(ra)} ${op} ${zahl(rb)} = ?`),
    'runden.weg.ueberschlag.3': ({ a, b, op, ra, rb, l }) => `${zahl(a)} ${op} ${zahl(b)} ≈ ${zahl(ra)} ${op} ${zahl(rb)} = ${zahl(l)}`,
    'runden.weg.geteilt.1': ({ b }) => `Suche in der Nähe eine Zahl, die sich leicht durch ${zahl(b)} teilen lässt.`,
    'runden.weg.geteilt.2': ({ a, b, ra }) => `${zahl(a)} ≈ ${zahl(ra)}. ${zahl(ra)} : ${zahl(b)} = ?`,
    'runden.weg.geteilt.3': ({ a, b, ra, l }) => `${zahl(a)} : ${zahl(b)} ≈ ${zahl(ra)} : ${zahl(b)} = ${zahl(l)}`,
    'runden.fehler.falsche_richtung': () => 'Schau noch einmal auf die Ziffer rechts davon: auf- oder abrunden?',
    'runden.fehler.falsche_stelle': () => 'Prüfe die Stelle: Auf welche Stelle sollst du runden?',
    'runden.fehler.genau_gerechnet': () => 'Das ist genau gerechnet. Beim Überschlag rechnest du mit runden Zahlen.',

    // Gerade, ungerade, Teiler (Entscheidung 97)
    'teilbarkeit.anweisung.gerade': () => 'Schreibe die nächste gerade Zahl.',
    'teilbarkeit.anweisung.ungerade': () => 'Schreibe die nächste ungerade Zahl.',
    'teilbarkeit.anweisung.zweier': () => 'Zähle in Zweierschritten weiter.',
    'teilbarkeit.anweisung.quadrat': () => 'Schreibe die nächste Quadratzahl.',
    'teilbarkeit.anweisung.vielfaches': ({ d }) => `Schreibe das nächste Vielfache von ${zahl(d)}.`,
    'teilbarkeit.anweisung.quersumme': () => 'Schreibe die Quersumme.',
    'teilbarkeit.anweisung.teiler': () => 'Zähle die Teiler der Zahl.',
    'teilbarkeit.weg.naechste.1': ({ gerade }) => (gerade ? 'Eine gerade Zahl kannst du in Paare aufteilen, ohne dass eins übrig bleibt.'
      : 'Bei einer ungeraden Zahl bleibt beim Aufteilen in Paare eins übrig.'),
    'teilbarkeit.weg.naechste.2': ({ n, gerade }) => `${gerade ? 'Gerade' : 'Ungerade'} Zahlen enden auf ${gerade ? '0, 2, 4, 6 oder 8' : '1, 3, 5, 7 oder 9'}. Welche kommt nach ${zahl(n)}?`,
    'teilbarkeit.weg.naechste.3': ({ n, l, gerade }) => `Die nächste ${gerade ? 'gerade' : 'ungerade'} Zahl nach ${zahl(n)} ist ${zahl(l)}`,
    'teilbarkeit.weg.zweier.1': () => 'Jede Zahl ist um 2 größer als die davor.',
    'teilbarkeit.weg.zweier.2': ({ schritte }) => `${zahl(schritte[2])} + 2 = ?`,
    'teilbarkeit.weg.zweier.3': ({ schritte, l }) => `${zahl(schritte[2])} + 2 = ${zahl(l)}`,
    'teilbarkeit.weg.quadrat.1': () => 'Eine Quadratzahl ist eine Zahl mal sich selbst: 1 · 1, 2 · 2, 3 · 3 …',
    'teilbarkeit.weg.quadrat.2': ({ k }) => `${zahl(k)} · ${zahl(k)} = ${zahl(k * k)}. Die nächste: ${zahl(k + 1)} · ${zahl(k + 1)} = ?`,
    'teilbarkeit.weg.quadrat.3': ({ k, l }) => `${zahl(k + 1)} · ${zahl(k + 1)} = ${zahl(l)}`,
    'teilbarkeit.weg.vielfaches.1': ({ d }) => `Vielfache von ${zahl(d)} sind die Zahlen der ${zahl(d)}er-Reihe. Suche die nächste.`,
    'teilbarkeit.weg.vielfaches.2': ({ d, vorher }) => `${zahl(vorher / d)} · ${zahl(d)} = ${zahl(vorher)}. Dann ${zahl(vorher / d + 1)} · ${zahl(d)} = ?`,
    'teilbarkeit.weg.vielfaches.3': ({ d, vorher, l }) => `${zahl(vorher / d + 1)} · ${zahl(d)} = ${zahl(l)}`,
    'teilbarkeit.weg.quersumme.1': () => 'Die Quersumme ist die Summe aller Ziffern.',
    'teilbarkeit.weg.quersumme.2': ({ ziffern }) => `${ziffern.join(' + ')} = ?`,
    'teilbarkeit.weg.quersumme.3': ({ ziffern, l }) => `${ziffern.join(' + ')} = ${zahl(l)}`,
    'teilbarkeit.weg.teiler.1': () => 'Suche alle Malaufgaben mit diesem Ergebnis. Denk an 1 und die Zahl selbst.',
    'teilbarkeit.weg.teiler.2': ({ paare }) => `${paare.map(([a, b]) => `${zahl(a)} · ${zahl(b)}`).join(', ')}. Wie viele Zahlen sind das?`,
    'teilbarkeit.weg.teiler.3': ({ teiler, l }) => `Teiler: ${teiler.map(zahl).join(', ')}. Das sind ${zahl(l)}`,
    'teilbarkeit.fehler.nachfolger': () => 'Das ist nur die Zahl danach. Prüfe, ob sie passt.',
    'teilbarkeit.fehler.die_zahl_selbst': () => 'Gesucht ist die nächste Zahl, nicht die Zahl selbst.',
    'teilbarkeit.fehler.um_eins': () => 'Zähle in Zweierschritten, nicht in Einerschritten.',
    'teilbarkeit.fehler.verdoppelt': () => 'Das ist verdoppelt. Bei einer Quadratzahl rechnest du die Zahl mal sich selbst.',
    'teilbarkeit.fehler.ziffer_vergessen': () => 'Eine Ziffer fehlt. Zähle alle Ziffern zusammen.',
    'teilbarkeit.fehler.randteiler_vergessen': () => 'Denk auch an die 1 und an die Zahl selbst.',

    // Schriftlich addieren und subtrahieren (Entscheidung 98)
    'schriftlich.anweisung': () => 'Rechne schriftlich.',
    'schriftlichPlus.weg.1': ({ mit }) => (mit ? 'Rechne Stelle für Stelle von rechts. Ab 10 schreibst du die Einer, den Rest merkst du.'
      : 'Rechne Stelle für Stelle von rechts: erst die Einer, dann die Zehner, dann die Hunderter.'),
    'schriftlichPlus.weg.2': ({ e, z }) => `Einer: ${e.ziffern.join(' + ')} = ${e.summe}.${e.neu ? ` Schreibe ${e.schreibe}, merke ${e.neu}.` : ''} Zehner: ${[...z.ziffern, ...(z.merke ? [z.merke] : [])].join(' + ')} = ?`,
    'schriftlichPlus.weg.3': ({ zahlen, l }) => `${zahlen.map(zahl).join(' + ')} = ${zahl(l)}`,
    'schriftlichPlus.fehler.ohne_uebertrag': () => 'Du hast den Übertrag vergessen. Schreib die gemerkte Zahl klein über die nächste Stelle.',
    'schriftlichMinus.weg.1': ({ mit }) => (mit ? 'Rechne Stelle für Stelle von rechts. Ist oben zu wenig, entbündle von der nächsten Stelle.'
      : 'Rechne Stelle für Stelle von rechts: oben minus unten.'),
    'schriftlichMinus.weg.2': ({ e, z }) => `Einer: ${e.entbuendelt ? `1 Zehner entbündeln, ${e.oben + 10}` : e.oben} − ${e.unten} = ${e.schreibe}. Zehner: ${z.entbuendelt ? `1 Hunderter entbündeln, ${z.oben + 10}` : z.oben} − ${z.unten} = ?`,
    'schriftlichMinus.weg.3': ({ zahlen, l }) => `${zahl(zahlen[0])} − ${zahl(zahlen[1])} = ${zahl(l)}`,
    'schriftlichMinus.fehler.kleiner_von_groesser': () => 'Rechne immer oben minus unten. Ist oben zu wenig, entbündle.',
    'schriftlichMinus.fehler.nicht_verringert': () => 'Nach dem Entbündeln hat die nächste Stelle oben eins weniger.',

    // Schriftlich multiplizieren und dividieren (Entscheidung 99)
    'schriftlichMal.weg.einstellig.1': () => 'Rechne von rechts jede Ziffer mal. Ab 10 schreibst du die Einer, den Rest merkst du.',
    'schriftlichMal.weg.einstellig.2': ({ b, e, z }) => `${zahl(b)} · ${e.ziffer} = ${e.p}.${e.neu ? ` Schreibe ${e.schreibe}, merke ${e.neu}.` : ''} ${zahl(b)} · ${z.ziffer}${z.merke ? ` + ${z.merke}` : ''} = ?`,
    'schriftlichMal.weg.einstellig.3': ({ a, b, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(l)}`,
    'schriftlichMal.weg.zweistellig.1': () => 'Rechne erst mal die Zehner, dann mal die Einer. Zähle beide Ergebnisse zusammen.',
    'schriftlichMal.weg.zweistellig.2': ({ a, zz, ee, pz, pe }) => `${zahl(a)} · ${zahl(zz)} = ${zahl(pz)}. ${zahl(a)} · ${zahl(ee)} = ${zahl(pe)}. ${zahl(pz)} + ${zahl(pe)} = ?`,
    'schriftlichMal.weg.zweistellig.3': ({ a, b, pz, pe, l }) => `${zahl(a)} · ${zahl(b)} = ${zahl(pz)} + ${zahl(pe)} = ${zahl(l)}`,
    'schriftlichMal.fehler.ohne_uebertrag': () => 'Du hast den Übertrag vergessen. Zähle die gemerkte Zahl zum nächsten Produkt.',
    'schriftlichMal.fehler.nicht_verschoben': () => 'Mal die Zehner heißt mal 20, 30 …: Das Ergebnis rückt eine Stelle nach links.',
    'schriftlichGeteilt.weg.1': () => 'Teile von links Stelle für Stelle. Was übrig bleibt, nimmst du zur nächsten Ziffer mit.',
    'schriftlichGeteilt.weg.2': ({ d, s }) => `${zahl(s[0].teil)} : ${zahl(d)} = ${s[0].q}${s[0].rest ? `, Rest ${s[0].rest}` : ''}. Weiter: ${zahl(s[1].teil)} : ${zahl(d)} = ?`,
    'schriftlichGeteilt.weg.3': ({ n, d, q, r, mitRest }) => `${zahl(n)} : ${zahl(d)} = ${zahl(q)}${mitRest ? ` R ${zahl(r)}` : ''}`,
    'schriftlichGeteilt.fehler.null_vergessen': () => 'Passt die Zahl an einer Stelle nicht hinein, schreibst du dort eine 0.',
    'schriftlichGeteilt.fehler.rest_zu_gross': () => 'Der Rest ist zu groß. Die Zahl passt noch einmal hinein.',

    // Zahlenstrahl (Entscheidung 100)
    'zahlenstrahl.anweisung': () => 'Welche Zahl zeigt der Pfeil?',
    'zahlenstrahl.weg.einer.1': () => 'Jeder Strich ist eins mehr. Zähle vom nächsten beschrifteten Strich aus.',
    'zahlenstrahl.weg.einer.2': ({ label, m, weiter }) => `Von ${zahl(label)} aus ${m} ${m === 1 ? 'Strich' : 'Striche'} ${weiter ? 'weiter' : 'zurück'}: ${zahl(label)} ${weiter ? '+' : '−'} ${m} = ?`,
    'zahlenstrahl.weg.einer.3': ({ label, m, weiter, l }) => `${zahl(label)} ${weiter ? '+' : '−'} ${m} = ${zahl(l)}`,
    'zahlenstrahl.weg.schritt.1': () => 'Finde heraus, wie viel ein Schritt von Strich zu Strich ist.',
    'zahlenstrahl.weg.schritt.2': ({ s, label, m, weiter, ms }) => `Ein Schritt ist ${zahl(s)}. Von ${zahl(label)} aus ${m} ${m === 1 ? 'Schritt' : 'Schritte'}${weiter ? '' : ' zurück'}: ${zahl(label)} ${weiter ? '+' : '−'} ${zahl(ms)} = ?`,
    'zahlenstrahl.weg.schritt.3': ({ label, weiter, ms, l }) => `${zahl(label)} ${weiter ? '+' : '−'} ${zahl(ms)} = ${zahl(l)}`,
    'zahlenstrahl.fehler.strich_als_eins': () => 'Ein Strich ist hier nicht eins. Schau, wie viel ein Schritt ist.',
    'zahlenstrahl.fehler.um_eins': () => 'Fast: Zähle die Striche noch einmal genau.',

    // Zahlenmauern (Entscheidung 101)
    'mauern.anweisung': () => 'Welche Zahl fehlt in der Mauer?',
    'mauern.weg.oben.1': () => 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber.',
    'mauern.weg.oben.2': ({ p, q }) => `${zahl(p)} + ${zahl(q)} = ?`,
    'mauern.weg.oben.3': ({ p, q, l }) => `${zahl(p)} + ${zahl(q)} = ${zahl(l)}`,
    'mauern.weg.unten.1': () => 'Der Stein darüber ist so viel wie die zwei darunter. Rechne rückwärts mit Minus.',
    'mauern.weg.unten.2': ({ ueber, nachbar }) => `${zahl(ueber)} − ${zahl(nachbar)} = ?`,
    'mauern.weg.unten.3': ({ ueber, nachbar, l }) => `${zahl(ueber)} − ${zahl(nachbar)} = ${zahl(l)}`,
    'mauern.weg.reihen.1': () => 'Rechne Reihe für Reihe nach oben: Je zwei Steine ergeben den darüber.',
    'mauern.weg.reihen.2': ({ r }) => `Reihe 2: ${r[1].map(zahl).join(', ')}. Reihe 3: ${r[2].map(zahl).join(', ')}. Oben: ?`,
    'mauern.weg.reihen.3': ({ r, l }) => `${zahl(r[2][0])} + ${zahl(r[2][1])} = ${zahl(l)}`,
    'mauern.fehler.minus_statt_plus': () => 'Das ist minus gerechnet. Nach oben wird zusammengezählt.',
    'mauern.fehler.plus_statt_minus': () => 'Das ist zu viel. Von oben nach unten rechnest du minus.',

    // Muster und Folgen (Entscheidung 102)
    'muster.anweisung.folge': () => 'Ergänze die nächste Zahl.',
    'muster.anweisung.formen': () => 'Welche Form kommt als Nächstes?',
    'muster.fehler.letzte_wiederholt': () => 'Das war die letzte Form. Was kommt danach?',
    'muster.anweisung.paeckchen': () => 'Rechne das Päckchen weiter.',
    'muster.weg.wiederholen.1': () => 'Suche den Teil, der sich immer wiederholt.',
    'muster.weg.wiederholen.2': ({ teil, letzte }) => `Es wiederholt sich: ${teil.join(', ')}. Was kommt nach ${letzte}?`,
    'muster.weg.wiederholen.3': ({ teil, l }) => `${teil.join(', ')}, ${teil.join(', ')} … Es kommt ${l}`,
    'muster.weg.paeckchen.1': () => 'Vergleiche die Aufgaben: Was ändert sich von Zeile zu Zeile?',
    'muster.weg.paeckchen.2': ({ p, dc }) => `Die Ergebnisse: ${p.slice(0, 3).map((r) => r.c).join(', ')}. Immer ${dc > 0 ? '+' : '−'} ${Math.abs(dc)}. Dann ?`,
    'muster.weg.paeckchen.3': ({ p, op, l }) => `${p[3].a} ${op} ${p[3].b} = ${l}`,
    'muster.weg.gleich.1': () => 'Wie ändert sich die Zahl von einer Karte zur nächsten?',
    'muster.weg.gleich.2': ({ letzte, s }) => `Immer ${s > 0 ? '+' : '−'} ${zahl(Math.abs(s))}: ${zahl(letzte)} ${s > 0 ? '+' : '−'} ${zahl(Math.abs(s))} = ?`,
    'muster.weg.gleich.3': ({ letzte, s, l }) => `${zahl(letzte)} ${s > 0 ? '+' : '−'} ${zahl(Math.abs(s))} = ${zahl(l)}`,
    'muster.weg.abwechselnd.1': () => 'Schau dir die Schritte an. Sie wechseln sich ab.',
    'muster.weg.abwechselnd.2': ({ schritte, letzte, s }) => `Die Schritte: ${schritte.map((y) => `+ ${y}`).join(', ')}. Jetzt + ${s}: ${zahl(letzte)} + ${s} = ?`,
    'muster.weg.abwechselnd.3': ({ letzte, s, l }) => `${zahl(letzte)} + ${s} = ${zahl(l)}`,
    'muster.weg.wachsend.1': () => 'Schau dir die Schritte an. Sie werden jedes Mal größer.',
    'muster.weg.wachsend.2': ({ schritte, letzte, s }) => `Die Schritte: ${schritte.map((y) => `+ ${y}`).join(', ')}. Jetzt + ${s}: ${zahl(letzte)} + ${s} = ?`,
    'muster.weg.wachsend.3': ({ letzte, s, l }) => `${zahl(letzte)} + ${s} = ${zahl(l)}`,
    'muster.weg.mal.1': () => 'Hier wird nicht plus gerechnet. Womit wird jede Zahl mal genommen?',
    'muster.weg.mal.2': ({ letzte, d }) => `Immer mal ${d}: ${zahl(letzte)} · ${d} = ?`,
    'muster.weg.mal.3': ({ letzte, d, l }) => `${zahl(letzte)} · ${d} = ${zahl(l)}`,
    'muster.fehler.abgeschrieben': () => 'Das ist das Ergebnis von davor. Wie ändert es sich?',
    'muster.fehler.falsche_richtung': () => 'Schau, ob die Zahlen größer oder kleiner werden.',
    'muster.fehler.gleicher_schritt': () => 'Der Schritt ändert sich. Schau dir alle Schritte an.',
    'muster.fehler.plus_statt_mal': () => 'Die Schritte werden immer größer. Hier wird mal genommen.',

    // Größen (Entscheidung 103): Einheiten, Brüche und Zeitangaben in der Rechenzeile
    'einheit': ({ e, n }) => EINHEIT[e][n === 1 ? 0 : 1],
    'groessen.bruch': ({ z, nn }) => `${bruchzeichen(z, nn)} von`,
    'groessen.bruchzahl': ({ z, nn }) => bruchzeichen(z, nn),
    'groessen.von_bis': ({ a, b }) => `von ${zahl(a)} Uhr bis ${zahl(b)} Uhr`,
    'groessen.anweisung.umrechnen': () => 'Rechne um.',
    'groessen.anweisung.rechnen': () => 'Rechne mit den Größen.',
    'groessen.anweisung.dauer': () => 'Rechne die Dauer aus.',
    'groessen.anweisung.bruch': () => 'Rechne den Bruchteil aus.',
    'groessen.anweisung.fuellen': () => 'Rechne, wie viele Gläser es sind.',
    'groessen.anweisung.vergleich': () => 'Vergleiche die Bruchteile.',
    'groessen.anweisung.waage': () => 'Welche Zahl macht die Waage gleich?',
    'groessen.weg.mal.1': ({ g, k, f }) => `1 ${ein(g, 1)} = ${zahl(f)} ${ein(k)}.`,
    'groessen.weg.mal.2': ({ n, f }) => `${zahl(n)} · ${zahl(f)} = ?`,
    'groessen.weg.mal.3': ({ n, g, f, k, l }) => `${zahl(n)} ${ein(g, n)} = ${zahl(n)} · ${zahl(f)} ${ein(k)} = ${zahl(l)}`,
    'groessen.weg.gemischt.1': ({ g, k, f }) => `1 ${ein(g, 1)} = ${zahl(f)} ${ein(k)}. Rechne um und zähle dazu.`,
    'groessen.weg.gemischt.2': ({ nf, r }) => `${zahl(nf)} + ${zahl(r)} = ?`,
    'groessen.weg.gemischt.3': ({ n, g, k, nf, r, l }) => `${zahl(n)} ${ein(g, n)} = ${zahl(nf)} ${ein(k)}. ${zahl(nf)} + ${zahl(r)} = ${zahl(l)}`,
    'groessen.weg.geteilt.1': ({ g, k, f }) => `${zahl(f)} ${ein(k)} = 1 ${ein(g, 1)}.`,
    'groessen.weg.geteilt.2': ({ n, f }) => `${zahl(n)} : ${zahl(f)} = ?`,
    'groessen.weg.geteilt.3': ({ n, f, l }) => `${zahl(n)} : ${zahl(f)} = ${zahl(l)}`,
    'groessen.weg.zerlegen.1': ({ g, k, f }) => `1 ${ein(g, 1)} = ${zahl(f)} ${ein(k)}. Nimm so viele ganze ${ein(g)} wie möglich.`,
    'groessen.weg.zerlegen.2': ({ n, qf }) => `${zahl(n)} = ${zahl(qf)} + ?`,
    'groessen.weg.zerlegen.3': ({ n, qf, q, r, g }) => `${zahl(n)} = ${zahl(qf)} + ${zahl(r)}. Das sind ${zahl(q)} ${ein(g, q)} und ${zahl(r)}`,
    'groessen.weg.komma.1': ({ g, k, f }) => `Vor dem Komma stehen die ganzen ${ein(g)}. 1 ${ein(g, 1)} = ${zahl(f)} ${ein(k)}.`,
    'groessen.weg.komma.2': ({ gf, teil }) => `${zahl(gf)} + ${zahl(teil)} = ?`,
    'groessen.weg.komma.3': ({ ganz, g, gf, k, teil, l }) => `${zahl(ganz)} ${ein(g, ganz)} = ${zahl(gf)} ${ein(k)}. ${zahl(gf)} + ${zahl(teil)} = ${zahl(l)}`,
    'groessen.weg.zurueck.1': ({ g, k, f }) => `${zahl(f)} ${ein(k)} = 1 ${ein(g, 1)}. Vor das Komma kommen die ganzen ${ein(g)}.`,
    'groessen.weg.zurueck.2': ({ n, gf }) => `${zahl(n)} = ${zahl(gf)} + ?`,
    'groessen.weg.zurueck.3': ({ n, ganz, teil, g, k }) => `${zahl(n)} ${ein(k)} = ${zahl(ganz)} ${ein(g, ganz)} ${zahl(teil)} ${ein(k)}, also ${zahl(ganz)},${teil}`,
    'groessen.weg.rechnen.1': () => 'Die Einheit bleibt gleich. Rechne nur mit den Zahlen.',
    'groessen.weg.rechnen.3': ({ a, op, b, l }) => `${zahl(a)} ${op} ${zahl(b)} = ${zahl(l)}`,
    'groessen.weg.dauer.1': ({ ueber }) => (ueber ? 'Rechne erst bis Mitternacht, dann weiter bis zum Ende.' : 'Rechne vom Ende zurück zum Anfang.'),
    'groessen.weg.dauer.2': ({ a, b, ueber, bis24 }) => (ueber ? `24 − ${zahl(a)} = ${zahl(bis24)}. ${zahl(bis24)} + ${zahl(b)} = ?` : `${zahl(b)} − ${zahl(a)} = ?`),
    'groessen.weg.dauer.3': ({ a, b, ueber, bis24, l }) => (ueber ? `Bis 24 Uhr sind es ${zahl(bis24)} h. ${zahl(bis24)} + ${zahl(b)} = ${zahl(l)}` : `${zahl(b)} − ${zahl(a)} = ${zahl(l)}`),
    'groessen.weg.bruch.1': ({ z, nn, n, g, k, wert, umgerechnet }) => `${umgerechnet ? `${zahl(n)} ${ein(g, n)} = ${zahl(wert)} ${ein(k)}. ` : ''}Teile in ${zahl(nn)} gleiche Teile${z > 1 ? `, nimm ${zahl(z)} davon` : ''}.`,
    'groessen.weg.bruch.2': ({ wert, nn }) => `${zahl(wert)} : ${zahl(nn)} = ?`,
    'groessen.weg.bruch.3': ({ z, nn, wert, teil, l }) => (z > 1 ? `${zahl(wert)} : ${zahl(nn)} = ${zahl(teil)}, ${zahl(teil)} · ${zahl(z)} = ${zahl(l)}` : `${zahl(wert)} : ${zahl(nn)} = ${zahl(l)}`),
    'groessen.weg.fuellen.1': ({ liter, ml }) => `${zahl(liter)} ${ein('l', liter)} = ${zahl(ml)} ml. Wie oft passt ein Glas hinein?`,
    'groessen.weg.fuellen.2': ({ ml, glas }) => `${zahl(ml)} : ${zahl(glas)} = ?`,
    'groessen.weg.fuellen.3': ({ ml, glas, l }) => `${zahl(ml)} : ${zahl(glas)} = ${zahl(l)}`,
    'groessen.weg.vergleich.1': () => 'Nimm von beiden den Teil von 1 m = 100 cm.',
    'groessen.weg.vergleich.2': ({ z1, n1, c1, z2, n2 }) => `${bruchzeichen(z1, n1)} von 100 cm = ${zahl(c1)} cm. ${bruchzeichen(z2, n2)} von 100 cm = ?`,
    'groessen.weg.vergleich.3': ({ c1, c2, l }) => `${zahl(c1)} cm ${l} ${zahl(c2)} cm, also ${l}`,
    'groessen.weg.waage.1': () => 'Auf beiden Seiten muss gleich viel liegen.',
    'groessen.weg.waage.2': ({ a, b, s, c }) => `${zahl(a)} + ${zahl(b)} = ${zahl(s)}. ${zahl(s)} − ${zahl(c)} = ?`,
    'groessen.weg.waage.3': ({ a, b, s, c, l }) => `${zahl(a)} + ${zahl(b)} = ${zahl(s)}, ${zahl(s)} − ${zahl(c)} = ${zahl(l)}`,
    // Geld und Uhr (Entscheidung 106)
    'groessen.spaeter': ({ d }) => `${zahl(d)} ${d === 1 ? 'Stunde' : 'Stunden'} später:`,
    'groessen.anweisung.geld': () => 'Zähle das Geld.',
    'groessen.anweisung.wechseln': () => 'Ergänze bis zum ganzen Betrag.',
    'groessen.anweisung.rueckgeld': () => 'Rechne das Rückgeld aus.',
    'groessen.anweisung.uhr': () => 'Schreibe die Uhrzeit.',
    'groessen.anweisung.spaeter': () => 'Rechne mit der Uhrzeit weiter.',
    'groessen.weg.zaehlen.1': ({ e }) => (e === '€' ? 'Beginne mit dem größten Schein und zähle dazu.' : 'Beginne mit der größten Münze und zähle dazu.'),
    'groessen.weg.zaehlen.2': ({ werte }) => `${werte.map(zahl).join(' + ')} = ?`,
    'groessen.weg.zaehlen.3': ({ werte, l }) => `${werte.map(zahl).join(' + ')} = ${zahl(l)}`,
    'groessen.weg.eurocent.1': () => 'Zähle erst die Euro, dann die Cent.',
    'groessen.weg.eurocent.2': ({ euro, e, cent }) => `Euro: ${euro.length > 1 ? `${euro.map(zahl).join(' + ')} = ` : ''}${zahl(e)}. Cent: ${cent.map(zahl).join(' + ')} = ?`,
    'groessen.weg.eurocent.3': ({ e, c }) => `${zahl(e)} € ${zahl(c)} ct, also ${zahl(e)} und ${zahl(c)}`,
    'groessen.weg.wechseln.1': () => 'Zähle die Teile zusammen. Was fehlt noch?',
    'groessen.weg.wechseln.2': ({ teile, summe, ganz }) => `${teile.length > 1 ? `${teile.map(zahl).join(' + ')} = ${zahl(summe)}. ` : ''}${zahl(ganz)} − ${zahl(summe)} = ?`,
    'groessen.weg.wechseln.3': ({ ganz, summe, l }) => `${zahl(ganz)} − ${zahl(summe)} = ${zahl(l)}`,
    'groessen.weg.rueckgeld.1': () => 'Ziehe den Preis vom bezahlten Betrag ab.',
    'groessen.weg.rueckgeld.2': ({ preis, bezahlt }) => `${zahl(bezahlt)} − ${zahl(preis)} = ?`,
    'groessen.weg.rueckgeld.3': ({ preis, bezahlt, l }) => `${zahl(bezahlt)} − ${zahl(preis)} = ${zahl(l)}. Probe: ${zahl(preis)} + ${zahl(l)} = ${zahl(bezahlt)}, also ${zahl(l)}`,
    'groessen.weg.voll.1': () => 'Der kurze Zeiger zeigt die Stunde.',
    'groessen.weg.voll.3': ({ h }) => `Der kurze Zeiger zeigt auf die ${zahl(h)}, also ${zahl(h)}`,
    'groessen.weg.spaeter.1': () => 'Lies erst die Uhrzeit ab, dann zähle weiter.',
    'groessen.weg.spaeter.2': ({ h, d }) => `Es ist ${zahl(h)} Uhr. Noch ${zahl(d)} ${d === 1 ? 'Stunde' : 'Stunden'} weiter: ?`,
    'groessen.weg.spaeter.3': ({ h, d, l }) => `${zahl(h)} Uhr und ${zahl(d)} ${d === 1 ? 'Stunde' : 'Stunden'} später: ${zahl(l)}`,
    'groessen.weg.fuenf.1': () => 'Der kurze Zeiger zeigt die Stunde, der lange die Minuten.',
    'groessen.weg.fuenf.2': ({ k }) => `Der lange Zeiger zeigt auf die ${zahl(k)}. ${zahl(k)} · 5 = ?`,
    'groessen.weg.fuenf.3': ({ h, m }) => `${zahl(h)} Uhr und ${zahl(m)} ${m === 1 ? 'Minute' : 'Minuten'}, also ${zahl(h)} und ${zahl(m)}`,
    'groessen.weg.minute.1': () => 'Der kurze Zeiger zeigt die Stunde, der lange die Minuten.',
    'groessen.weg.minute.2': ({ k, r }) => `Der lange Zeiger steht ${zahl(r)} ${r === 1 ? 'Strich' : 'Striche'} nach der ${zahl(k || 12)}. ${zahl(k)} · 5 + ${zahl(r)} = ?`,
    'groessen.weg.minute.3': ({ h, m }) => `${zahl(h)} Uhr und ${zahl(m)} ${m === 1 ? 'Minute' : 'Minuten'}, also ${zahl(h)} und ${zahl(m)}`,
    'groessen.fehler.stuecke_gezaehlt': () => 'Zähle nicht die Stücke, sondern ihren Wert.',
    'groessen.fehler.preis_statt_rueckgeld': () => 'Gefragt ist, was du zurückbekommst.',
    'groessen.fehler.zeiger_vertauscht': () => 'Der lange Zeiger zeigt die Minuten, nicht die Stunde.',
    'groessen.fehler.stunde_zu_weit': () => 'Der kurze Zeiger ist noch nicht bei der nächsten Zahl.',
    'groessen.fehler.nur_zahl_abgelesen': () => 'Die Zahl am langen Zeiger mal 5 ergibt die Minuten.',
    'groessen.fehler.frueher_statt_spaeter': () => 'Später heißt: Die Zeiger laufen weiter.',
    'groessen.fehler.rest_vergessen': () => 'Die kleinen Einheiten gehören noch dazu.',
    'groessen.fehler.falscher_faktor': () => 'Schau genau: Wie viele kleine Einheiten sind eine große?',
    'groessen.fehler.als_hundert': () => '1 Stunde hat 60 Minuten, nicht 100.',
    'groessen.fehler.nur_ziffern': () => 'Schau, wie viele Stellen nach dem Komma stehen.',
    'groessen.fehler.minus_statt_plus': () => 'Schau auf das Rechenzeichen.',
    'groessen.fehler.plus_statt_minus': () => 'Schau auf das Rechenzeichen.',
    'groessen.fehler.falsch_herum': () => 'Die Zeit läuft über Mitternacht weiter.',
    'groessen.fehler.nur_ein_teil': () => 'Das ist erst ein Teil. Du brauchst mehrere davon.',
    'groessen.fehler.mal_statt_geteilt': () => 'Ein Bruchteil ist kleiner als das Ganze. Teile.',
    'groessen.fehler.nenner_verglichen': () => 'Je mehr Teile, desto kleiner ist ein Teil.',
    'groessen.fehler.nur_eine_seite': () => 'Rechts liegt schon etwas. Ziehe es ab.',

    // Daten erfassen und darstellen (Entscheidung 108)
    'daten.ding.apfel': () => 'Äpfel', 'daten.ding.birne': () => 'Birnen', 'daten.ding.banane': () => 'Bananen', 'daten.ding.kirsche': () => 'Kirschen',
    'daten.ding.hund': () => 'Hund', 'daten.ding.katze': () => 'Katze', 'daten.ding.hase': () => 'Hase', 'daten.ding.fisch': () => 'Fisch',
    'daten.ding.rot': () => 'Rot', 'daten.ding.blau': () => 'Blau', 'daten.ding.gruen': () => 'Grün', 'daten.ding.gelb': () => 'Gelb',
    'daten.alle': () => 'alle zusammen',
    'daten.anweisung.striche': () => 'Zähle die Striche.',
    'daten.anweisung.ablesen': () => 'Schreibe ab, was die Säule zeigt.',
    'daten.anweisung.unterschied': () => 'Rechne den Unterschied aus.',
    'daten.anweisung.summe': () => 'Rechne alle zusammen.',
    'daten.anweisung.mal': () => 'Rechne: Wie viel mal so viel?',
    'daten.weg.striche.1': () => 'Zähle erst die Fünferbündel, dann die einzelnen Striche.',
    'daten.weg.striche.2': ({ buendel, r }) => (buendel.length ? `${[...buendel, ...(r ? [r] : [])].join(' + ')} = ?` : 'Es gibt kein Bündel. Zähle einzeln: ?'),
    'daten.weg.striche.3': ({ buendel, r, n }) => (buendel.length ? `${[...buendel, ...(r ? [r] : [])].join(' + ')} = ${n}` : `Einzeln gezählt: ${n}`),
    'daten.weg.linie.1': () => 'Schau, bis zu welcher Linie die Säule reicht.',
    'daten.weg.linie.3': ({ n }) => `Die Säule reicht bis ${zahl(n)}`,
    'daten.weg.mitte.1': () => 'Schau, bis zu welcher Linie die Säule reicht.',
    'daten.weg.mitte.2': ({ u, o }) => `Die Säule endet zwischen ${zahl(u)} und ${zahl(o)}, genau in der Mitte: ?`,
    'daten.weg.mitte.3': ({ u, o, n }) => `Mitte zwischen ${zahl(u)} und ${zahl(o)}: ${zahl(n)}`,
    'daten.weg.unterschied.1': () => 'Lies beide Werte ab und ziehe den kleinen vom großen ab.',
    'daten.weg.unterschied.2': ({ a, b }) => `${zahl(a)} − ${zahl(b)} = ?`,
    'daten.weg.unterschied.3': ({ a, b, l }) => `${zahl(a)} − ${zahl(b)} = ${zahl(l)}`,
    'daten.weg.summe.1': () => 'Lies alle Werte ab und zähle sie zusammen.',
    'daten.weg.summe.2': ({ werte }) => `${werte.map(zahl).join(' + ')} = ?`,
    'daten.weg.summe.3': ({ werte, l }) => `${werte.map(zahl).join(' + ')} = ${zahl(l)}`,
    'daten.weg.mal.1': () => 'Lies beide Werte ab. Wie oft passt der kleine in den großen?',
    'daten.weg.mal.2': ({ a, b }) => `${zahl(a)} : ${zahl(b)} = ?`,
    'daten.weg.mal.3': ({ a, b, l }) => `${zahl(a)} : ${zahl(b)} = ${zahl(l)}`,
    'daten.fehler.buendel_als_eins': () => 'Ein Bündel sind fünf Striche, nicht einer.',
    'daten.fehler.nur_einer': () => 'Gefragt ist der Unterschied der beiden.',
    'daten.fehler.einen_vergessen': () => 'Hast du alle Säulen mitgezählt?',
    'daten.fehler.unterschied_statt_mal': () => 'Gefragt ist, wie oft der eine in den anderen passt.',
    // Alle Möglichkeiten finden (Entscheidung 108)
    'kombi.anweisung.zaehlen': () => 'Zähle alle Möglichkeiten.',
    'kombi.text.paare.kleidung': ({ a, b }) => `${a} ${a === 1 ? 'Hose' : 'Hosen'} und ${b} ${b === 1 ? 'Pulli' : 'Pullis'}. Wie viele Paare?`,
    'kombi.text.paare.eis': ({ a, b }) => `${a} ${a === 1 ? 'Sorte' : 'Sorten'} Eis und ${b} Becher. Wie viele Eisbecher?`,
    'kombi.text.paare.brot': ({ a, b }) => `${a} ${a === 1 ? 'Brot' : 'Brote'} und ${b} ${b === 1 ? 'Belag' : 'Beläge'}. Wie viele Pausenbrote?`,
    'kombi.text.paare.weg': ({ a, b }) => `${a} ${a === 1 ? 'Weg' : 'Wege'} von A nach B, ${b} von B nach C. Wie viele Wege von A nach C?`,
    'kombi.text.drei': ({ a, b, c }) => `${a} Hosen, ${b} Pullis und ${c} Mützen. Wie viele Kleidungen?`,
    'kombi.text.reihe.kinder': ({ n }) => `${n} Kinder stellen sich in eine Reihe. Wie viele Reihen?`,
    'kombi.text.reihe.tiere': ({ n }) => `${n} Tiere stehen nebeneinander. Wie viele Reihen?`,
    'kombi.text.reihe.buecher': ({ n }) => `${n} Bücher stehen nebeneinander im Regal. Wie viele Reihen?`,
    'kombi.text.reihe.autos': ({ n }) => `${n} Autos parken nebeneinander. Wie viele Reihen?`,
    'kombi.text.turm': ({ k, h }) => `Türme aus ${h} Steinen, ${k} Farben, jede Farbe nur einmal`,
    'kombi.text.kette': ({ k, h }) => `Ketten aus ${h} Perlen, ${k} Farben, jede Farbe nur einmal`,
    'kombi.text.kette_gleich': ({ k, h }) => `Ketten aus ${h} Perlen, ${k} Farben, Farben dürfen sich wiederholen`,
    'kombi.text.turm_gleich': ({ k, h }) => `Türme aus ${h} Steinen, ${k} Farben, Farben dürfen sich wiederholen`,
    'kombi.text.zahlen': ({ z }) => `Zweistellige Zahlen aus den Ziffern ${z.join(', ')}, jede Ziffer nur einmal`,
    'kombi.text.zahlen_gleich': ({ z }) => `Zweistellige Zahlen aus den Ziffern ${z.join(', ')}, Ziffern dürfen sich wiederholen`,
    'kombi.text.haende': ({ n }) => `${n} Kinder geben sich alle einmal die Hand. Wie viele Handschläge?`,
    'kombi.text.sieger': ({ n }) => `${n} Kinder laufen um die Wette. Wie viele Möglichkeiten für Platz 1 und 2?`,
    'kombi.weg.paare.1': () => 'Nimm jedes Teil der einen Sorte mit jedem der anderen.',
    'kombi.weg.paare.2': ({ a, b, reihe }) => (a <= 3 ? `${reihe.join(' + ')} = ?` : `${a} · ${b} = ?`),
    'kombi.weg.paare.3': ({ a, b, reihe, l }) => (a <= 3 ? `${reihe.join(' + ')} = ${l}` : `${a} · ${b} = ${l}`),
    'kombi.weg.drei.1': () => 'Erst alle Paare aus zwei Sorten, dann jedes Paar mit jedem Teil der dritten.',
    'kombi.weg.drei.2': ({ a, b, ab, c }) => `${a} · ${b} = ${ab}. ${ab} · ${c} = ?`,
    'kombi.weg.drei.3': ({ ab, c, l }) => `${ab} · ${c} = ${l}`,
    'kombi.weg.reihe.1': () => 'Wer steht vorne? Für jeden Anfang zählst du die Reihen dahinter.',
    'kombi.weg.reihe.2': ({ faktoren }) => `${faktoren.join(' · ')} = ?`,
    'kombi.weg.reihe.3': ({ faktoren, l }) => `${faktoren.join(' · ')} = ${l}`,
    'kombi.weg.turm.1': () => 'Für die erste Stelle hast du alle Farben, danach jedes Mal eine weniger.',
    'kombi.weg.turm.2': ({ faktoren }) => `${faktoren.join(' · ')} = ?`,
    'kombi.weg.turm.3': ({ faktoren, l }) => `${faktoren.join(' · ')} = ${l}`,
    'kombi.weg.turm_gleich.1': () => 'Für jede Stelle hast du wieder alle Farben.',
    'kombi.weg.turm_gleich.2': ({ faktoren }) => `${faktoren.join(' · ')} = ?`,
    'kombi.weg.turm_gleich.3': ({ faktoren, l }) => `${faktoren.join(' · ')} = ${l}`,
    'kombi.weg.zahlen.1': () => 'Für die Zehner hast du alle Ziffern, für die Einer eine weniger.',
    'kombi.weg.zahlen.2': ({ k, k1 }) => `${k} · ${k1} = ?`,
    'kombi.weg.zahlen.3': ({ k, k1, l }) => `${k} · ${k1} = ${l}`,
    'kombi.weg.zahlen_gleich.1': () => 'Für Zehner und Einer hast du jedes Mal alle Ziffern.',
    'kombi.weg.zahlen_gleich.2': ({ k, k1 }) => `${k} · ${k1} = ?`,
    'kombi.weg.zahlen_gleich.3': ({ k, k1, l }) => `${k} · ${k1} = ${l}`,
    'kombi.weg.haende.1': () => 'Jedes Kind gibt jedem anderen die Hand, jeder Handschlag zählt einmal.',
    'kombi.weg.haende.2': ({ n, n1, doppelt }) => `${n} · ${n1} = ${doppelt}. ${doppelt} : 2 = ?`,
    'kombi.weg.haende.3': ({ doppelt, l }) => `${doppelt} : 2 = ${l}`,
    'kombi.weg.sieger.1': () => 'Für Platz 1 gibt es alle Kinder, für Platz 2 eines weniger.',
    'kombi.weg.sieger.2': ({ n, n1 }) => `${n} · ${n1} = ?`,
    'kombi.weg.sieger.3': ({ n, n1, l }) => `${n} · ${n1} = ${l}`,
    'kombi.fehler.addiert': () => 'Jedes Teil passt zu jedem anderen. Zähle alle Paare.',
    'kombi.fehler.nur_n': () => 'Die Reihenfolge kann sich ändern. Zähle alle Reihen.',
    'kombi.fehler.ohne_wiederholung': () => 'Hier darf sich eine Farbe oder Ziffer wiederholen.',
    'kombi.fehler.mit_wiederholung': () => 'Hier darf jede Farbe oder Ziffer nur einmal vorkommen.',
    'kombi.fehler.doppelt_gezaehlt': () => 'Jeder Handschlag zählt nur einmal.',
    'kombi.fehler.ohne_reihenfolge': () => 'Platz 1 und 2 sind verschieden: Die Reihenfolge zählt.',

    // Spiel im Browser (app/): Knöpfe und kurze Rückmeldungen
    'app.titel': () => 'Mathe üben',
    'app.waehle_stufe': () => 'Wähle eine Stufe.',
    'app.gekonnt': () => 'gekonnt',
    'app.weiter_hier': () => 'Hier geht es weiter',
    'app.gesperrt': () => 'Noch zu',
    'app.stufe': ({ n }) => `Stufe ${n}`,
    'app.klasse': ({ k }) => `Klasse ${k}`,
    'app.sterne_erklaert': () => 'Aufgaben aus einer höheren Klasse. Ein Stern je Klasse über deiner.',
    'app.sterne': ({ n }) => (n === 1 ? 'Eine Klasse über deiner' : `${n} Klassen über deiner`),
    'app.frage_von': ({ nr, von }) => `Frage ${nr} von ${von}`,
    'app.hilfe_nr': ({ n }) => `Hilfe ${n}`,
    'app.loesung': () => 'Lösung',
    'app.so_geht_das': () => 'So geht das',
    'app.so_rechnest_du': () => 'So rechnest du:',
    'app.so_gehts': () => 'So geht\'s:',   // statt „So rechnest du“, wenn Hilfe 2 nicht rechnet (Entscheidung 79)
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
    'app.wer_spielt': () => 'Wer spielt?',
    'app.wechseln': () => 'Wechseln',
    'app.eltern': () => 'Für Eltern',
    'app.eltern_sicherung': () => 'Für Eltern: Sicherung fällig',
    'app.eltern_hinweis': () => 'Für Eltern: bitte ansehen',
    'app.nicht_gespeichert': () => 'Diese Station ließ sich nicht speichern. Bitte hole deine Eltern.',
    'app.karte': () => 'Meine Karte',

    // Karte (Entscheidung 68). Das Kind liest sie, deshalb kurze Sätze.
    'karte.titel': () => 'Meine Karte',
    'karte.gekonnt': ({ n }) => `${n} gekonnt`,
    'karte.offen': ({ n }) => `${n} offen`,
    'karte.zu': ({ n }) => `${n} noch zu`,
    'karte.tippen': () => 'Tippe auf einen Punkt.',
    'karte.schliessen': () => 'Schließen',
    'karte.leitidee': ({ leitidee }) => LEITIDEEN[leitidee],
    'karte.ab': ({ k }) => `ab Klasse ${k}`,
    'karte.stufen': ({ gekonnt, stufen }) => `${gekonnt} von ${stufen} Stufen gekonnt.`,
    'karte.alles_gekonnt': () => 'Alles gekonnt!',
    'karte.naechste': ({ stufe, text, klasse }) => `Als Nächstes: Stufe ${stufe}, ${text} (Klasse ${klasse}).`,
    'karte.bereit': () => 'Hier kannst du weiter üben.',
    'karte.anfangen': () => 'Hier kannst du anfangen.',
    'karte.fehlt': () => 'Erst muss das sitzen:',
    'karte.fehlt_stufe': ({ art, stufe }) => `${arten[art].name}, Stufe ${stufe}`,
    'karte.ab_klasse': ({ k }) => `Geht ab Klasse ${k} auf.`,
    'karte.spielen': () => 'Spielen',
    'karte.bald': () => 'Diese Aufgaben kommen bald.',

    // Elternseite (Entscheidung 66). Die Eltern sehen die Sprache des Geräts; bisher gibt es nur Deutsch.
    'eltern.titel': () => 'Für Eltern',
    'eltern.sperre': ({ a, b }) => `Damit Kinder hier nichts ändern: Wie viel ist ${a} · ${b}?`,
    'eltern.sperre_falsch': () => 'Das stimmt nicht.',
    'eltern.oeffnen': () => 'Öffnen',
    'eltern.zum_spiel': () => 'Zum Spiel',
    'eltern.kinder': () => 'Kinder',
    'eltern.keine_kinder': () => 'Noch kein Kind angelegt.',
    'eltern.kind_anlegen': () => 'Kind anlegen',
    'eltern.neues_kind': () => 'Neues Kind',
    'eltern.bearbeiten': () => 'Bearbeiten',
    'eltern.bericht': () => 'Bericht',
    'eltern.loeschen': () => 'Löschen',
    'eltern.speichern': () => 'Speichern',
    'eltern.abbrechen': () => 'Abbrechen',
    'eltern.name': () => 'Vorname',
    'eltern.klasse': () => 'Klasse',
    'eltern.start': () => 'Start',
    'eltern.start.leicht': () => 'leicht: wiederholt die Klasse davor',
    'eltern.start.mittel': () => 'mittel: am Anfang der Klasse',
    'eltern.start.stark': () => 'stark: mitten in der Klasse',
    'eltern.klasse_hinweis': () => 'Eine neue Klasse wird ab heute vermerkt, das bisher Gelernte bleibt.',
    'eltern.name_fehlt': () => 'Bitte einen Vornamen eingeben (höchstens 40 Zeichen).',
    'eltern.kind_zeile': ({ klasse, start, stationen }) => `Klasse ${klasse} · Start ${start} · ${stationen} ${stationen === 1 ? 'Station' : 'Stationen'}`,
    'eltern.wirklich_loeschen': ({ name }) => `${name} wirklich löschen? Alle Stationen gehen verloren. Das lässt sich nicht rückgängig machen, außer mit einer Sicherung.`,
    'eltern.ja_loeschen': () => 'Ja, löschen',
    'eltern.sicherung': () => 'Sicherung',
    'eltern.sicherung_text': () => 'Alles bleibt auf diesem Gerät. Eine Sicherung als Datei schützt vor Verlust und hilft beim Gerätewechsel.',
    'eltern.sicherung_speichern': () => 'Als Datei speichern',
    'eltern.sicherung_laden': () => 'Aus Datei laden',
    'eltern.sicherung_ersetzt': () => 'Laden ersetzt alle Kinder und Stationen auf diesem Gerät durch die aus der Datei.',
    'eltern.sicherung_geladen': ({ kinder, ereignisse, verworfen }) => `Geladen: ${kinder} ${kinder === 1 ? 'Kind' : 'Kinder'}, ${ereignisse} Einträge.${verworfen ? ` ${verworfen} ${verworfen === 1 ? 'Eintrag war' : 'Einträge waren'} nicht lesbar und ${verworfen === 1 ? 'fehlt' : 'fehlen'}.` : ''}`,
    'eltern.sicherung_inhalt': ({ namen, ereignisse, verworfen }) => `In der Datei: ${namen.join(', ')}, ${ereignisse} Einträge.${verworfen ? ` ${verworfen} ${verworfen === 1 ? 'Eintrag ist' : 'Einträge sind'} nicht lesbar und ${verworfen === 1 ? 'wird' : 'werden'} übersprungen.` : ''}`,
    'eltern.sicherung_fragen': ({ namen }) => `Laden ersetzt alles auf diesem Gerät: ${namen.join(', ')} mit allen Stationen. Das lässt sich nicht rückgängig machen, außer mit einer Sicherung von jetzt.`,
    'eltern.ja_laden': () => 'Ja, ersetzen',
    'eltern.ungespeichert': () => 'Der Stand ließ sich nicht auf dem Gerät speichern, vermutlich ist der Speicher des Browsers voll. Bitte jetzt eine Sicherung als Datei speichern: Sonst gehen die letzten Stationen verloren, wenn die Seite geschlossen wird.',
    'eltern.verworfen': ({ n }) => `Beim Öffnen ${n === 1 ? 'war 1 Eintrag' : `waren ${n} Einträge`} nicht lesbar und ${n === 1 ? 'wurde' : 'wurden'} übersprungen. Alles andere ist da.`,
    'eltern.stand_kaputt': () => 'Der gespeicherte Stand auf diesem Gerät war nicht lesbar. Das Spiel beginnt leer. Wer eine Sicherung als Datei hat, kann sie unten laden.',
    'eltern.sicherung_gespeichert': () => 'Die Sicherung ist gespeichert. Am besten an einem zweiten Ort ablegen, etwa in einer Cloud oder per Mail an sich selbst.',
    'eltern.sicherung_faellig': ({ neu, zuletzt }) => `${neu} neue Stationen ${zuletzt ? `seit der letzten Sicherung am ${zuletzt.split('-').reverse().join('.')}` : 'und noch keine Sicherung'}. Jetzt sichern?`,
    'eltern.installieren': () => 'Auf den Startbildschirm',
    'eltern.installieren_warum': () => 'Installiert startet das Spiel wie eine App, läuft ohne Internet, und der Browser löscht die Stationen nicht von sich aus.',
    'eltern.installieren_knopf': () => 'Installieren',
    'eltern.installieren_ios': () => 'In Safari auf das Teilen-Symbol tippen (oder auf „…“ und dann „Teilen“), dann „Zum Home-Bildschirm“ wählen.',
    'eltern.installieren_andere': () => 'Im Menü des Browsers (⋮) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.',
    'eltern.sicherung_kaputt': () => 'Die Datei passt nicht. Es wurde nichts geändert.',

    // Bericht für Eltern
    'bericht.titel': ({ name }) => `Bericht für ${name}`,
    'bericht.ueberblick': ({ klasse, stationen, zuletzt }) => `Klasse ${klasse}. ${stationen} ${stationen === 1 ? 'Station' : 'Stationen'}` +
      (zuletzt ? `, zuletzt am ${zuletzt.split('-').reverse().join('.')}.` : '.'),
    'bericht.klassen': () => 'Gelernt je Klasse',
    'bericht.klasse': ({ klasse, gekonnt, gesamt, fertig }) => `Klasse ${klasse}: ${gekonnt} von ${gesamt} Stufen${fertig ? ', fertig' : ''}`,
    'bericht.richtklasse': () => 'Auf Höhe welcher Klasse',
    'bericht.leitidee': ({ leitidee, klasse }) => `${LEITIDEEN[leitidee]}: Klasse ${klasse}`,
    'bericht.keine_richtklasse': () => 'Noch keine Stufe gekonnt.',
    'bericht.heute': () => 'Als Nächstes',
    'bericht.stufe': ({ art, stufe }) => `${arten[art].name}, Stufe ${stufe}: ${arten[art].stufen.at(stufe - 1).text}`,
    'bericht.grund.rueckschritt': () => 'wiederholen, weil eine schwerere Stufe darauf aufbaut',
    'bericht.grund.ursache': () => 'wiederholen, weil sich ein Denkfehler hält',
    'bericht.grund.nachpruefen': () => 'nach 30 Tagen nachprüfen',
    'bericht.grund.auffrischen': () => 'auffrischen',
    'bericht.wackelt': () => 'wackelt noch',
    'bericht.haengt': () => 'Hier hakt es',
    'bericht.haengt.mitHilfen': () => 'wird mit Beispiel und Hilfen weiter geübt',
    'bericht.haengt.rueckschritt': () => 'wartet, bis die Grundlagen wieder sitzen',
    'bericht.nichts_haengt': () => 'Nichts Auffälliges.',
    'bericht.denkfehler': () => 'Typische Denkfehler',
    'bericht.keine_denkfehler': () => 'Bisher kein wiederkehrender Denkfehler.',
    'bericht.ursache.null_platzhalter': () => 'Vergisst die Null in einer Zahl (47 statt 407) oder schreibt eine zu viel.',
    'bericht.ursache.zahlendreher': () => 'Vertauscht Zehner und Einer (64 statt 46).',
    'bericht.ursache.um_eins': () => 'Verzählt sich um eins.',
    'bericht.ursache.uebertrag': () => 'Vergisst beim Plusrechnen den Übergang über den Zehner (47 + 8 = 45).',
    'bericht.ursache.kleiner_von_groesser': () => 'Zieht beim Minusrechnen die kleine Ziffer von der großen ab (53 − 8 = 55).',
    'bericht.ursache.gleichheitszeichen': () => 'Liest das Gleichheitszeichen als „rechne aus“ (2 + 9 = 9 + 11).',
    'bericht.ursache.ausgleich_richtung': () => 'Gleicht bei einer Nachbaraufgabe in die falsche Richtung aus (15 − 9: 5 − 1 statt 5 + 1).',
    'bericht.ursache.umrechnung': () => 'Rechnet Größen mit der falschen Umrechnungszahl um (1 h = 100 min, 1,25 kg = 125 g).',
    'bericht.ursache.stellen_einzeln': () => 'Ergänzt jede Stelle für sich zu 10 (37 + 73 = 100).',
    'bericht.zustand.vermutet': () => 'einmal aufgefallen',
    'bericht.zustand.erkannt': ({ gezeigt }) => `${gezeigt}-mal aufgefallen, wird gezielt geübt`,
    'bericht.zustand.ueberwunden': () => 'überwunden, wird ab und zu aufgefrischt',
  },
};
