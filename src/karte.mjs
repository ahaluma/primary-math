// Karte des Lernstands (Entscheidung 68): alle 41 Aufgabenarten als Punkte, Linien zeigen, was wohin führt.
// Jeder Punkt hat eines von drei Aussehen: gekonnt (alle Stufen sitzen), offen (das Kind spielt hier oder kann
// hier anfangen) oder zu (noch nicht geöffnet). Ein Tipp auf einen Punkt zeigt, was in dem Knoten steckt.
// Hier stehen nur Daten und Lage; gezeichnet wird in app/karte.mjs, die Texte macht der Katalog (karte.*).
// Alles wird aus dem Lernstand nachgerechnet, nichts davon wird gespeichert.
import { arten, kanten, LEITIDEEN, vorgaenger, front, knotenOffen, startklasse, sterne } from './hamburg.mjs';
import { lernstand } from './datenmodell.mjs';

// Maße der Karte in Einheiten der Zeichnung (viewBox). BAND: Höhe für die Überschrift „Klasse k“, ZEILE: Abstand
// der Reihen, PRO_ZEILE: höchstens so viele Punkte nebeneinander. Kompakt (Entscheidung 81): Zeilen und Punkte
// stehen so dicht, wie es zum Antippen gerade geht (mindestens 40 Einheiten von Mitte zu Mitte).
export const KARTE = { breite: 360, rand: 22, band: 24, zeile: 42, proZeile: 7 };

const key = (a, s) => `${a}:${s}`;
const teile = (n) => { const [a, s] = n.split(':'); return { art: a, stufe: +s }; };

// Die Linien: je Art die Arten, die ihre erste Stufe braucht (Kanten auf Stufe 1). Sie entscheiden, wann ein
// Knoten aufgeht; Kanten auf höhere Stufen stehen nur im Popup. So bleibt die Karte lesbar (41 statt 89 Linien).
// Jede Linie führt in dieselbe oder eine spätere Klasse, weil keine Voraussetzung aus einer späteren Klasse kommt.
export function linien() {
  const gesehen = new Set();
  return kanten.filter(([a, , b, st]) => st === 1 && a !== b && !gesehen.has(`${a}>${b}`) && gesehen.add(`${a}>${b}`))
    .map(([von, , nach]) => ({ von, nach }));
}

// Lage der Punkte, fest für alle Kinder: Klasse 1 oben, Klasse 4 unten (Klasse der ersten Stufe). Innerhalb einer
// Klasse stehen die Arten in Reihen nach der Tiefe im Graphen der Linien, sodass eine Linie in derselben Klasse
// immer nach unten führt. In einer Reihe stehen die Punkte in der Reihenfolge ihrer Vorgänger (Mittel der x-Werte),
// dann nach Leitidee. Ergebnis: { punkte: Map Art → { x, y }, baender: [{ klasse, y }], hoehe }.
export function lage() {
  const { breite, rand, band, zeile, proZeile } = KARTE, ls = linien(), idee = Object.keys(LEITIDEEN);
  const vor = (b) => ls.filter((l) => l.nach === b).map((l) => l.von);
  const tiefe = new Map();
  const tiefeVon = (a) => {
    if (!tiefe.has(a)) tiefe.set(a, Math.max(-1, ...vor(a).filter((v) => startklasse(v) === startklasse(a)).map(tiefeVon)) + 1);
    return tiefe.get(a);
  };
  const nach = (a) => ls.filter((l) => l.von === a).map((l) => l.nach);
  const nachbarn = (a) => [...vor(a), ...nach(a)];
  // Die Reihen: je Klasse und Tiefe eine Gruppe von Arten. Welche Art in welcher Reihe steht, ist fest; nur die
  // Reihenfolge innerhalb der Reihe wird verbessert.
  const gruppen = [];
  for (const klasse of [1, 2, 3, 4]) {
    const hier = Object.keys(arten).filter((a) => startklasse(a) === klasse);
    for (let t = 0; hier.length && t <= Math.max(...hier.map(tiefeVon)); t++)
      gruppen.push({ klasse, arten: hier.filter((a) => tiefeVon(a) === t).sort((a, b) => idee.indexOf(arten[a].leitidee) - idee.indexOf(arten[b].leitidee)) });
  }
  const setze = () => {
    const punkte = new Map(), baender = [];
    let y = 0;
    for (const g of gruppen) {
      if (!baender.some((b) => b.klasse === g.klasse)) { baender.push({ klasse: g.klasse, y }); y += band; }
      for (let i = 0; i < g.arten.length; i += proZeile) {
        const stueck = g.arten.slice(i, i + proZeile), schritt = (breite - 2 * rand) / proZeile;
        // Eine kurze Reihe steht in der Mitte; jede zweite Teilreihe ist um einen Viertelschritt versetzt, damit
        // Linien nicht durch Punkte darunter laufen.
        const start = breite / 2 - ((stueck.length - 1) * schritt) / 2 + ((i / proZeile) % 2 ? schritt / 4 : 0);
        stueck.forEach((a, j) => punkte.set(a, { x: Math.round(start + j * schritt), y: y + zeile / 2 }));
        y += zeile;
      }
    }
    return { punkte, baender, hoehe: y };
  };
  // Einige Runden: jede Reihe nach dem Mittel der x-Werte ihrer Nachbarn (Vorgänger und Nachfolger) ordnen. So
  // stehen Arten nah bei dem, was sie öffnen, und die Linien werden kürzer. Ohne Nachbarn bleibt der Platz.
  let l = setze();
  for (let runde = 0; runde < 6; runde++) {
    for (const g of gruppen) {
      const mittel = (a) => { const xs = nachbarn(a).map((v) => l.punkte.get(v).x); return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : l.punkte.get(a).x; };
      const m = new Map(g.arten.map((a) => [a, mittel(a)]));
      g.arten.sort((a, b) => m.get(a) - m.get(b) || l.punkte.get(a).x - l.punkte.get(b).x);
    }
    l = setze();
  }
  return l;
}

/**
 * Die Karte für ein Kind. spielbar: Arten, für die es schon ein Modul gibt (nur diese haben einen Knopf Spielen).
 * Liefert { klasse, knoten, linien, baender, breite, hoehe, zaehler }:
 *   knoten   [{ art, name, leitidee, startklasse, x, y, stufen, gekonnt, zustand, naechste, fehlt, abKlasse, spielbar }]
 *            zustand: 'gekonnt' | 'offen' | 'zu'. Offen ist ein Knoten, wenn schon eine Stufe sitzt oder seine
 *            erste Stufe in der Front steht.
 *            naechste: { stufe, text, klasse, sterne, bereit } die erste nicht gekonnte Stufe (null, wenn alles gekonnt).
 *            bereit heißt, sie steht in der Front und kann jetzt geübt werden.
 *            fehlt: [{ art, stufe }] was für die nächste Stufe noch gekonnt sein muss (direkte Voraussetzungen;
 *            sitzen die alle, die tieferen). abKlasse: Klasse, ab der ein zu Knoten aufgehen darf, wenn die Klasse
 *            des Kindes ihn noch sperrt (Entscheidung 60), sonst null.
 *   linien   [{ von, nach, frei }] frei: die Voraussetzung ist gekonnt, die Linie ist begangen.
 *   zaehler  { gekonnt, offen, zu }
 */
export function karte(kind, ereignisse, { spielbar = [] } = {}) {
  const ls = lernstand(kind, ereignisse), { punkte, baender, hoehe } = lage(), v = vorgaenger();
  const ok = (n) => { const { art, stufe } = teile(n); return (ls.stand.get(art) ?? 0) >= stufe; };
  const inFront = new Set(front(ls.stand, ls.klasse).map(([a, s]) => key(a, s)));
  // Was fehlt: erst die direkten Voraussetzungen; sitzen alle (etwa nach einem Rückschritt weiter unten), die
  // fehlenden darunter.
  const fehltFuer = (n) => {
    const direkt = v.get(n).filter((p) => !ok(p));
    if (direkt.length) return direkt;
    const tiefer = new Set(), offen = [...v.get(n)];
    while (offen.length) { const p = offen.pop(); for (const q of v.get(p)) { if (!ok(q)) tiefer.add(q); offen.push(q); } }
    return [...tiefer];
  };
  const knoten = Object.entries(arten).map(([art, { name, leitidee, stufen }]) => {
    const gekonnt = Math.min(ls.stand.get(art) ?? 0, stufen.length), n = key(art, gekonnt + 1);
    const zustand = gekonnt === stufen.length ? 'gekonnt' : gekonnt > 0 || inFront.has(key(art, 1)) ? 'offen' : 'zu';
    const naechste = gekonnt < stufen.length
      ? { stufe: gekonnt + 1, text: stufen[gekonnt].text, klasse: stufen[gekonnt].klasse,
        sterne: sterne(stufen[gekonnt].klasse, ls.klasse), bereit: inFront.has(n) } : null;
    const gesperrt = naechste && !naechste.bereit;
    return {
      art, name, leitidee, startklasse: startklasse(art), ...punkte.get(art), stufen: stufen.length, gekonnt, zustand, naechste,
      fehlt: gesperrt ? fehltFuer(n).map(teile) : [],
      abKlasse: zustand === 'zu' && !knotenOffen(art, ls.klasse) ? startklasse(art) - 1 : null,
      spielbar: spielbar.includes(art),
    };
  });
  const zaehler = { gekonnt: 0, offen: 0, zu: 0 };
  for (const k of knoten) zaehler[k.zustand]++;
  const gekonntAls = new Map(knoten.map((k) => [k.art, k.gekonnt]));
  return {
    klasse: ls.klasse, knoten, baender, breite: KARTE.breite, hoehe, zaehler,
    linien: linien().map((l) => {
      const r = kanten.find(([a, , b, st]) => a === l.von && b === l.nach && st === 1)[1];
      return { ...l, frei: gekonntAls.get(l.von) >= r };
    }),
  };
}
