// Zeigt Wurzeln, den Wald über die Hauptvorgänger und die Front am Start.
import { arten, kanten, pruefen, wurzeln, sofort, hauptvorgaenger, front } from '../src/hamburg.mjs';
const { fehler } = pruefen();
console.log('Fehler', fehler);
console.log('Arten', Object.keys(arten).length, 'Stufen', Object.values(arten).reduce((n, a) => n + a.stufen.length, 0), 'Kanten', kanten.length);
console.log('ganz unabhängig', wurzeln());
console.log('sofort (Wald-Wurzeln)', sofort());
const h = hauptvorgaenger();
const kinder = {}; for (const [b, a] of Object.entries(h)) (kinder[a] ??= []).push(b);
const zeig = (a, d) => { console.log('  '.repeat(d) + a); for (const c of kinder[a] ?? []) zeig(c, d + 1); };
sofort().forEach(r => zeig(r, 0));
console.log('Front Start K1', front(new Map()));
// Simulation: jede Runde alle Frontstufen lernen; zählt Runden bis alles gekonnt
const g = new Map(); let runde = 0;
for (;;) { const f = front(g); if (!f.length) break; runde++; f.forEach(([a, s]) => g.set(a, s)); }
const offen = Object.entries(arten).filter(([a, x]) => (g.get(a) ?? 0) < x.stufen.length);
console.log('Runden bis alles gekonnt', runde, 'nie erreichbar', offen.map(([a]) => a));
