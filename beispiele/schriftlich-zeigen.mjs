// Zeigt die Knoten des schriftlichen Rechnens (Plus, Minus, Mal, Geteilt): je Stufe das Beispiel jeder Variante, einen Stapel mit
// 10 Fragen und für eine Frage die Hilfen. Aufruf: npm run schriftlich [Startwert]
import { schriftlichPlusModul, schriftlichMinusModul } from '../src/knoten/schriftlich.mjs';
import { schriftlichMalModul, schriftlichGeteiltModul } from '../src/knoten/schriftlichmal.mjs';
import { zufall, station, hilfe, beispiel } from '../src/stationen.mjs';
import { arten } from '../src/hamburg.mjs';
import { sage } from '../src/sprache/index.mjs';
import { de } from '../src/sprache/de.mjs';

const seed = Number(process.argv[2] ?? 7);
// Rechenzeile als Text, dazu das Bild in Kurzform (Zwanzigerfeld, Rechenstrich …).
const bildKurz = (b) => (!b ? '' : b.typ === 'zahlkarten' ? `[Karten ${b.zahlen.map(de.zahl).join(' | ')}]`
  : b.typ === 'rechenkarte' ? `[Karte ${de.zahl(b.a)} ${b.minus ? '−' : '+'} ${de.zahl(b.b)} = ${de.zahl(b.c)}]`
  : b.typ === 'sprungstrich' ? `[Sprünge ${de.zahl(b.start)} ${b.schritte.map((x) => (x < 0 ? `− ${-x}` : `+ ${x}`)).join(' ')}]`
  : b.typ === 'stellenwerttafel' ? `[Tafel ${b.stellen.map((k, i) => `${k}:${b.ziffern[i] ?? '_'}`).join(' ')}]` : b.typ === 'punktefeld' ? `[Punktefeld ${b.reihen} × ${b.spalten}]`
  : b.typ === 'stellenmaterial' ? `[Material ${b.stellen.map((s) => `${s.z}${s.k}${s.teil ? ' rot' : ''}`).join(' ')}]` : b.typ === 'schriftlich' ? `[untereinander ${b.zahlen.map(de.zahl).join(` ${b.op} `)}]` : `[${b.typ} ${b.da ?? b.start ?? ''}]`);
let m;
const zeile = (a) => {
  const d = m.darstellung(a);
  const z = d.zeile.map((t) => (t.feld ? '☐' : t.zahl !== undefined ? de.zahl(t.zahl) : sage(t.wort ?? t.zeichen))).join(' ');
  return `${z}  ${bildKurz(d.bild)}${d.bildAlsHilfe ? ` Hilfe: ${bildKurz(d.bildAlsHilfe)}` : ''}`;
};
for (m of [schriftlichPlusModul, schriftlichMinusModul, schriftlichMalModul, schriftlichGeteiltModul]) {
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
  for (const a of fr) console.log(`    ${sage(m.darstellung(a).anweisung).padEnd(42)} ${zeile(a)}`);
  const a = fr.at(0), f = m.fehler(a).at(0);
  console.log(`  Hilfen zu „${zeile(a)}“${f ? ` nach Fehler ${f.art}` : ''}:`);
  for (const n of [1, 2, 3]) console.log(`    ${n}: ${hilfe(m, a, n, f?.art).replace(/\n/g, ' / ')}`);
}
}
