// Zeichenfeld (Entscheidung 112): Antworten, die das Kind im Kästchenraster einzeichnet. Eine Zeichnung ist eine
// Liste von Kästchen [x, y]; als Text "x,y x,y …", nach Zeilen und Spalten sortiert, damit gleiche Zeichnungen
// gleich aussehen. Bei freien Aufgaben (Rechteck zeichnen, Figur vergrößern) zählt nur die Form, nicht die Stelle.

export const zellenAus = (text) => String(text ?? '').trim().split(/\s+/).filter(Boolean).map((p) => p.split(',').map(Number));
export const kanon = (zellen) => [...new Map(zellen.map(([x, y]) => [`${x},${y}`, [x, y]])).values()]
  .sort((a, b) => a[1] - b[1] || a[0] - b[0]).map((p) => p.join(',')).join(' ');
// Die Form ohne die Stelle: nach links oben geschoben
export const form = (zellen) => {
  if (!zellen.length) return '';
  const mx = Math.min(...zellen.map((p) => p[0])), my = Math.min(...zellen.map((p) => p[1]));
  return kanon(zellen.map(([x, y]) => [x - mx, y - my]));
};
export const gleich = (a, b, frei) => (frei ? form(zellenAus(a)) === form(zellenAus(b)) : kanon(zellenAus(a)) === kanon(zellenAus(b)));
// Ein Kästchen antippen: dazu, oder wieder weg, wenn es schon da war
export const umschalten = (text, x, y) => {
  const z = zellenAus(text), da = z.some(([a, b]) => a === x && b === y);
  return kanon(da ? z.filter(([a, b]) => a !== x || b !== y) : [...z, [x, y]]);
};
