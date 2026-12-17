// Zeigt die Knoten Daten erfassen und darstellen, Alle Möglichkeiten finden und Sachaufgaben: je Stufe das Beispiel
// jeder Variante, einen Stapel mit 10 Fragen und für eine Frage die Hilfen. Aufruf: npm run daten [Startwert]
import { datenModul, kombinatorikModul } from '../src/knoten/daten.mjs';
import { sachModul } from '../src/knoten/sach.mjs';
import { zufall, station, hilfe, beispiel } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { sage } from '../src/sprache/index.mjs';
import { de } from '../src/sprache/de.mjs';

const seed = Number(process.argv[2] ?? 7);
const bildKurz = (b) => (!b ? '' : b.typ === 'strichliste' ? `[Striche ${b.zeilen.map((z) => z.n).join(' | ')}]` : b.typ === 'saeulen' ? `[Säulen ${b.saeulen.map((s) => s.n).join(' | ')}, Skala ${b.schritt}]` : b.typ === 'waage' ? `[Waage ${b.links.join(' + ')} | ${b.rechts.join(' + ')}]` : b.typ === 'muenzen' ? `[Geld ${b.stuecke.join(' ')} ct]` : b.typ === 'uhr' ? `[Uhr ${b.stunde}:${String(b.minute).padStart(2, '0')}]` : `[${b.typ}]`);
for (const m of [datenModul, kombinatorikModul, sachModul]) {
  const zeile = (a) => {
    const d = m.darstellung(a);
    const z = d.zeile.map((t) => (t.feld ? '☐' : t.zahl !== undefined ? de.zahl(t.zahl) : sage(t.zeichen ?? t.wort))).join(' ');
    return `${z}  ${bildKurz(d.bild)}`;
  };
  console.log(`\n##### ${arten[m.art].name}`);
  for (let st = 1; st <= m.stufen.length; st++) {
    console.log(`\n=== Stufe ${st} (Klasse ${m.stufen[st - 1].klasse}): ${arten[m.art].stufen[st - 1].text}`);
    for (const v of m.stufen[st - 1].varianten) {
      const b = beispiel(m, st, v);
      if (!b) { console.log(`  Stufe ${st} ${v}: kein Beispiel`); continue; }
      console.log(`  Beispiel ${v}: ${sage(m.darstellung(b.aufgabe).anweisung)}  ${zeile(b.aufgabe)}  → ${b.schritte.join(' / ')}`);
    }
    const fr = station(m, zufall(seed * 10 + st), st);
    console.log('  Stapel:');
    for (const a of fr) console.log(`    ${sage(m.darstellung(a).anweisung).padEnd(36)} ${zeile(a)}`);
    const a = fr.at(0), f = m.fehler(a).at(0);
    console.log(`  Hilfen zu „${zeile(a)}“${f ? ` nach Fehler ${f.art}` : ''}:`);
    for (const n of [1, 2, 3]) console.log(`    ${n}: ${String(hilfe(m, a, n, f?.art)).replace(/\n/g, ' / ')}`);
  }
}
