// Zeigt die Knoten Lage und Wege, Würfelbauwerke, Körper, Spiegeln und Symmetrie, Vergrößern (Entscheidung 111): je Stufe das Beispiel
// jeder Variante, einen Stapel mit 10 Fragen und für eine Frage die Hilfen. Aufruf: npm run raum [Startwert]
import { lageModul, wuerfelbauModul, koerperModul, symmetrieModul, vergroessernModul } from '../src/knoten/raum.mjs';
import { zufall, station, hilfe, beispiel } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { sage } from '../src/sprache/index.mjs';
import { de } from '../src/sprache/de.mjs';

const seed = Number(process.argv[2] ?? 7);
const bildKurz = (b) => (!b ? '' : b.typ === 'wuerfel' ? `[Würfel ${JSON.stringify(b.hoehen)}]` : b.typ === 'koerper' ? `[${b.koerper.map((k) => k.art).join(', ')}]` : b.typ === 'rechteck' ? `[Rechteck ${b.a} cm × ${b.b} cm]` : b.typ === 'kaestchen' ? `[${b.zellen.length} Kästchen${b.zeichen ? ' ' + b.zeichen.map((z) => z[2]).join('') : ''}]` : `[${b.typ} mit ${b.formen.length} Figuren]`);
for (const m of [lageModul, wuerfelbauModul, koerperModul, symmetrieModul, vergroessernModul]) {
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
