// Schreibt die Tabellen der Arten in docs/modell.md aus dem Code (src/hamburg.mjs): Stufen mit Klasse und
// Voraussetzungen. So stehen die Kanten nur an einer Stelle (Entscheidung 60). Aufruf: npm run tabellen
// test/wald.test.mjs prüft, dass die Tabellen zum Code passen.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { arten, kanten, LEITIDEEN, sofort } from '../src/hamburg.mjs';

export const DATEI = fileURLToPath(new URL('../docs/modell.md', import.meta.url));
const ANFANG = '<!-- Tabellen: erzeugt mit npm run tabellen, nicht von Hand ändern -->';
const ENDE = '<!-- Ende der Tabellen -->';

function voraussetzungen(art) {
  const teile = arten[art].stufen.map((_, i) => {
    const vs = kanten.filter(([, , b, s]) => b === art && s === i + 1).map(([a, r]) => `${arten[a].name} S${r}`);
    return vs.length ? `S${i + 1}: ${vs.join(', ')}` : null;
  }).filter(Boolean);
  return teile.length ? teile.join(' · ') : 'keine (unabhängig)';
}

export function tabellen() {
  const wurzeln = new Set(sofort());
  return Object.entries(LEITIDEEN).map(([id, titel]) => [
    `### ${titel}`, '',
    '| Aufgabenart | Stufen (Klasse) | Voraussetzungen |',
    '| --- | --- | --- |',
    ...Object.entries(arten).filter(([, a]) => a.leitidee === id).map(([k, a]) =>
      `| **${a.name}**${wurzeln.has(k) ? ' · Wurzel' : ''} | ${a.stufen.map((s, i) => `S${i + 1} K${s.klasse}: ${s.text}`).join(' · ')} | ${voraussetzungen(k)} |`),
  ].join('\n')).join('\n\n');
}

// Der Text von modell.md mit frisch erzeugten Tabellen zwischen den beiden Markierungen.
export function mitTabellen(text) {
  const a = text.indexOf(ANFANG), e = text.indexOf(ENDE);
  if (a < 0 || e < a) throw new Error('Markierungen für die Tabellen fehlen in docs/modell.md');
  return `${text.slice(0, a + ANFANG.length)}\n\n${tabellen()}\n\n${text.slice(e)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const alt = readFileSync(DATEI, 'utf8'), neu = mitTabellen(alt);
  writeFileSync(DATEI, neu);
  console.log(alt === neu ? 'Tabellen waren aktuell.' : 'Tabellen neu geschrieben.');
}
