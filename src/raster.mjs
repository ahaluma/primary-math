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

// Würfelnetz (Entscheidung 111): den Würfel über das Netz rollen; jedes der sechs Kästchen muss eine andere Seite treffen
export function istWuerfelnetz(zellen) {
  if (zellen.length !== 6) return false;
  const roll = { rechts: (w) => ({ ...w, u: w.o, o: w.d, d: w.w, w: w.u }), links: (w) => ({ ...w, u: w.w, w: w.d, d: w.o, o: w.u }),
    unten: (w) => ({ ...w, u: w.s, s: w.d, d: w.n, n: w.u }), oben: (w) => ({ ...w, u: w.n, n: w.d, d: w.s, s: w.u }) };
  const start = { u: 0, d: 1, n: 2, s: 3, o: 4, w: 5 }, k = (x, y) => `${x},${y}`, lage = new Map([[k(...zellen[0]), start]]), offen = [zellen[0]];
  while (offen.length) {
    const [x, y] = offen.pop();
    for (const [dir, [dx, dy]] of Object.entries({ links: [-1, 0], rechts: [1, 0], oben: [0, -1], unten: [0, 1] })) {
      const n = [x + dx, y + dy], dreh = { links: 'links', rechts: 'rechts', oben: 'oben', unten: 'unten' }[dir];
      if (zellen.some(([a, b]) => a === n[0] && b === n[1]) && !lage.has(k(...n))) { lage.set(k(...n), roll[dreh](lage.get(k(x, y)))); offen.push(n); }
    }
  }
  return new Set([...lage.values()].map((w) => w.u)).size === 6;
}

// Linien im Raster (Entscheidung 113): „s3“ ist die senkrechte Linie links von Spalte 3, „w2“ die waagerechte über
// Zeile 2. Eine Antwort ist die Menge der gewählten Linien, sortiert.
export const linienKanon = (text) => [...new Set(String(text ?? '').trim().split(/\s+/).filter(Boolean))].sort().join(' ');
export const umschaltenLinie = (text, linie) => {
  const l = linienKanon(text).split(' ').filter(Boolean);
  return linienKanon((l.includes(linie) ? l.filter((x) => x !== linie) : [...l, linie]).join(' '));
};
