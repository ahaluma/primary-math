// Knoten der Leitidee Raum und Form (Entscheidung 110): Ebene Figuren (`figuren`) und Umfang und Fläche (`flaeche`).
// Beide laufen in der Maschine der Größen (baue in src/knoten/groessen.mjs) mit eigenen Texten (geo.*).
//
// Das Bild zeigt Figuren (Bildtyp `figuren`, die Punkte rechnet das Modul aus), Kästchen (`kaestchen`) oder ein
// Rechteck mit Seitenlängen (`rechteck`). Gezählt und gerechnet wird mit getippten Zahlen. Nur das Benennen einer
// Figur (Quadrat, Rechteck, Raute, Parallelogramm) hat keine Zahl als Antwort und nutzt die Auswahl (Entscheidung 104).

import { meldung } from '../sprache/index.mjs';
import { baue } from './groessen.mjs';
import { kanon } from '../raster.mjs';

const zeichen = (k) => ({ zeichen: meldung(`zeichen.${k}`) });
const GL = zeichen('gleich'), MINUS = zeichen('minus'), PFEIL = zeichen('pfeil');
const F = () => ({ feld: 'zahl' }), E = (e) => ({ zeichen: meldung('einheit', { e, n: 2 }) });
const von = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const r1 = (x) => Math.round(x * 10) / 10;

// Fester Zufall: dieselbe Aufgabe sieht immer gleich aus
export function zufall(seed) { let s = seed % 2147483646 + 1; return (n) => { s = (s * 48271) % 2147483647; return s % n; }; }

// ---------- Figuren als Punkte ----------
export const drehe = (pkte, cx, cy, grad) => { const w = (grad * Math.PI) / 180, c = Math.cos(w), s = Math.sin(w);
  return pkte.map(([x, y]) => [r1(cx + (x - cx) * c - (y - cy) * s), r1(cy + (x - cx) * s + (y - cy) * c)]); };
export const vieleck = (n, cx, cy, r, grad) => drehe(von(0, n - 1).map((k) => [cx + r * Math.sin((2 * Math.PI * k) / n), cy - r * Math.cos((2 * Math.PI * k) / n)]), cx, cy, grad);
const rechteckPkte = (cx, cy, w, h, grad) => drehe([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], cx, cy, grad);
// Vierecke nach Art: q Quadrat, r Rechteck, ra Raute, p Parallelogramm, t Trapez, rt rechtwinkliges Trapez
function viereck(art, cx, cy, g, grad) {
  const p = { q: [[-g, -g], [g, -g], [g, g], [-g, g]], r: [[-1.5 * g, -g * 0.8], [1.5 * g, -g * 0.8], [1.5 * g, g * 0.8], [-1.5 * g, g * 0.8]],
    ra: [[0, -1.3 * g], [g, 0], [0, 1.3 * g], [-g, 0]], p: [[-1.2 * g, -0.8 * g], [1.6 * g, -0.8 * g], [1.2 * g, 0.8 * g], [-1.6 * g, 0.8 * g]],
    t: [[-0.8 * g, -0.8 * g], [0.8 * g, -0.8 * g], [1.5 * g, 0.8 * g], [-1.5 * g, 0.8 * g]], rt: [[-1.2 * g, -0.8 * g], [0.6 * g, -0.8 * g], [1.4 * g, 0.8 * g], [-1.2 * g, 0.8 * g]] }[art];
  return drehe(p.map(([x, y]) => [cx + x, cy + y]), cx, cy, grad);
}
const dreieckRechtwinklig = (cx, cy, g, grad) => drehe([[cx - g, cy - g], [cx - g, cy + g], [cx + 1.4 * g, cy + g]], cx, cy, grad);
const lForm = (cx, cy, g, grad) => drehe([[cx - g, cy - 1.4 * g], [cx, cy - 1.4 * g], [cx, cy], [cx + g, cy], [cx + g, cy + 1.4 * g], [cx - g, cy + 1.4 * g]], cx, cy, grad);
const figur = (punkte, farbe) => ({ punkte, farbe });
const kreis = (cx, cy, r, farbe) => ({ kreis: [cx, cy, r], farbe });

// Mehrere Figuren auf acht Plätzen (4 × 2), zum Zählen
function gemischt(seed, anzahl) {
  const r = zufall(seed), formen = [], arten = [];
  for (let i = 0; i < anzahl; i++) {
    const cx = 40 + (i % 4) * 80, cy = 50 + Math.floor(i / 4) * 100, g = 18 + r(10), grad = r(8) * 45, farbe = r(4), art = ['dreieck', 'viereck', 'kreis'][r(3)];
    arten.push(art);
    if (art === 'dreieck') formen.push(figur(vieleck(3, cx, cy, g + 6, grad + r(30)), farbe));
    else if (art === 'viereck') formen.push(figur(viereck(['q', 'r', 'ra', 'p', 't'][r(5)], cx, cy, g * 0.8, grad), farbe));
    else formen.push(kreis(cx, cy, g, farbe));
  }
  return { formen, arten };
}
const bildFiguren = (formen) => ({ typ: 'figuren', formen });

const zaehlen = (seed, anzahl, art) => { const { formen, arten } = gemischt(seed, anzahl), n = arten.filter((a) => a === art).length;
  return { form: 'zaehlen', zeile: [{ zeichen: meldung(`geo.mehrzahl.${art}`) }, GL, F()], loesung: n, bild: bildFiguren(formen), anweisung: 'zaehlen', ohneHilfe2: true,
    p: { art, n }, fehler: [['alle_gezaehlt', anzahl]], seed }; };
const ecken = (n, seed) => { const r = zufall(seed), cx = 160, cy = 95;
  const pkte = von(0, n - 1).map((k) => { const w = (2 * Math.PI * k) / n + r(20) / 100, rad = 60 + r(25);
    return [r1(cx + rad * Math.sin(w)), r1(cy - rad * Math.cos(w))]; });
  return { form: 'ecken', zeile: [{ zeichen: meldung('geo.ecken') }, GL, F()], loesung: n, bild: bildFiguren([figur(pkte, r(4))]), anweisung: 'ecken', ohneHilfe2: true,
    p: { n }, fehler: [] }; };
// Quadrate zwischen Rechtecken zählen
const quadrate = (seed) => { const r = zufall(seed), formen = []; let n = 0;
  for (let i = 0; i < 8; i++) { const q = r(2) === 0, cx = 40 + (i % 4) * 80, cy = 50 + Math.floor(i / 4) * 100, g = 16 + r(10);
    if (q) n++; formen.push(figur(rechteckPkte(cx, cy, 2 * g, q ? 2 * g : g * 1.2, r(2) * 45), r(4))); }
  return { form: 'quadrate', zeile: [{ zeichen: meldung('geo.mehrzahl.quadrat') }, GL, F()], loesung: n, bild: bildFiguren(formen), anweisung: 'zaehlen', ohneHilfe2: true,
    p: { n }, fehler: [['rechtecke_mitgezaehlt', 8]], seed }; };
// Eigenschaften einer Figur: rechte Winkel und Paare paralleler Seiten
const EIGEN = { q: { rechte: 4, parallel: 2 }, r: { rechte: 4, parallel: 2 }, rt: { rechte: 2, parallel: 1 }, dr: { rechte: 1, parallel: 0 }, l: { rechte: 5, parallel: 3 },
  p: { rechte: 0, parallel: 2 }, t: { rechte: 0, parallel: 1 }, ra: { rechte: 0, parallel: 2 } };
const PKTE = (art, grad) => (art === 'dr' ? dreieckRechtwinklig(160, 95, 55, grad) : art === 'l' ? lForm(160, 95, 40, grad) : viereck(art, 160, 95, 45, grad));
const eigenschaft = (was, art, grad, farbe) => ({ form: was, zeile: [{ zeichen: meldung(`geo.${was}`) }, GL, F()], loesung: EIGEN[art][was], bild: bildFiguren([figur(PKTE(art, grad), farbe)]),
  anweisung: was, ohneHilfe2: true, p: { n: EIGEN[art][was] }, fehler: was === 'rechte' ? [['ecken_gezaehlt', art === 'dr' ? 3 : art === 'l' ? 6 : 4]] : [['seiten_gezaehlt', art === 'dr' ? 3 : art === 'l' ? 6 : 4]] });
// Benennen mit Auswahl
const NAMEN = ['Quadrat', 'Rechteck', 'Raute', 'Parallelogramm'];
const KURZ = { Quadrat: 'q', Rechteck: 'r', Raute: 'ra', Parallelogramm: 'p' };
const benennen = (name, grad, farbe) => ({ form: 'benennen', zeile: [PFEIL, { feld: 'wahl' }], loesung: name, bild: bildFiguren([figur(viereck(KURZ[name], 160, 95, 45, grad), farbe)]),
  anweisung: 'benennen', auswahl: true, felder: ['wahl'], optionen: NAMEN, p: { name },
  fehler: { Raute: [['nur_seiten_geprueft', 'Quadrat']], Rechteck: [['nur_winkel_geprueft', 'Quadrat']], Parallelogramm: [['winkel_nicht_geprueft', 'Rechteck']], Quadrat: [['seiten_nicht_geprueft', 'Rechteck']] }[name] });

// Genau zeichnen: ein Rechteck mit gegebener Länge und Höhe ins Raster malen, an beliebiger Stelle (Entscheidung 112)
const rechteckZellen = (a, b, x0 = 1, y0 = 1) => von(0, b - 1).flatMap((y) => von(0, a - 1).map((x) => [x0 + x, y0 + y]));
const zeichnen = (a, b) => ({ form: 'zeichnen', zeile: [{ zahl: a }, { zeichen: meldung('geo.lang') }, { zahl: b }, { zeichen: meldung('geo.hoch') }, PFEIL, { feld: 'raster' }],
  loesung: kanon(rechteckZellen(a, b)), raster: true, frei: true, felder: ['raster'], anweisung: 'zeichnen', ohneHilfe2: true, p: { a, b, n: a * b },
  bild: { typ: 'kaestchen', breite: 8, hoehe: 6, zellen: [] },
  fehler: [['vertauscht', kanon(rechteckZellen(b, a))], ...(a > 2 && b > 2 ? [['nur_rand', kanon(rechteckZellen(a, b).filter(([x, y]) => x === 1 || y === 1 || x === a || y === b))]] : [])] });

// ---------- Kästchen ----------
// Eine zusammenhängende Figur aus k Kästchen im Raster 7 × 5, aus festem Zufall gewachsen
export function polyomino(seed, k, x0 = 3, y0 = 2, b = 7, h = 5) {
  const r = zufall(seed), zellen = [[x0, y0]], hat = (x, y) => zellen.some(([a, c]) => a === x && c === y);
  for (let t = 0; zellen.length < k && t < 500; t++) {
    const [x, y] = zellen[r(zellen.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][r(4)], nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < b && ny < h && !hat(nx, ny)) zellen.push([nx, ny]);
  }
  return zellen;
}
const umfangVon = (zellen) => zellen.reduce((s, [x, y]) => s + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !zellen.some(([a, c]) => a === x + dx && c === y + dy)).length, 0);
const kaestchen = (seed, k, was) => { const z = polyomino(seed, k), n = was === 'umfang' ? umfangVon(z) : z.length;
  return { form: was, zeile: [{ zeichen: meldung(`geo.${was}`) }, GL, F()], loesung: n, bild: { typ: 'kaestchen', breite: 7, hoehe: 5, zellen: z.map(([x, y]) => [x, y, 0]) },
    anweisung: was, ohneHilfe2: true, p: { n }, fehler: was === 'umfang' ? [['flaeche_statt_umfang', z.length]] : [], seed }; };
const vergleich = (seed, a, b) => { const za = polyomino(seed, a, 1, 2, 4, 5), zb = polyomino(seed + 7, b, 1, 2, 4, 5);
  return { form: 'vergleich', zeile: [{ zeichen: meldung('geo.rot') }, MINUS, { zeichen: meldung('geo.blau') }, GL, F()], loesung: a - b, anweisung: 'vergleich',
    bild: { typ: 'kaestchen', breite: 9, hoehe: 5, zellen: [...za.map(([x, y]) => [x, y, 0]), ...zb.map(([x, y]) => [x + 5, y, 1])] }, p: { a, b }, fehler: [['nur_eine', a]], seed }; };
// Rechteck mit Seitenlängen
const rechteck = (a, b, was) => ({ form: was === 'umfang' ? 'r_umfang' : 'r_flaeche', zeile: [F(), E(was === 'umfang' ? 'cm' : 'cm2')], loesung: was === 'umfang' ? 2 * (a + b) : a * b,
  bild: { typ: 'rechteck', a, b }, anweisung: was === 'umfang' ? 'r_umfang' : 'r_flaeche', p: { a, b, s: a + b },
  fehler: was === 'umfang' ? [['flaeche_statt_umfang', a * b], ['nur_zwei_seiten', a + b]] : [['umfang_statt_flaeche', 2 * (a + b)]] });

const seeds = (n, start = 1) => von(start, start + n - 1);

export const FIGUREN = [
  { klasse: 1, max: 8, varianten: {
    dreiecke: () => seeds(60).map((s) => zaehlen(s, 6 + (s % 3), 'dreieck')),
    vierecke: () => seeds(60, 100).map((s) => zaehlen(s, 6 + (s % 3), 'viereck')),
    kreise: () => seeds(60, 200).map((s) => zaehlen(s, 6 + (s % 3), 'kreis')) } },
  { klasse: 2, max: 8, varianten: {
    ecken: () => von(3, 8).flatMap((n) => seeds(8, n * 10).map((s) => ecken(n, s))),
    quadrate: () => seeds(60, 300).map(quadrate) } },
  { klasse: 3, max: 6, varianten: {
    rechte: () => ['q', 'r', 'rt', 'dr', 'l'].flatMap((art) => [0, 15, 30, 45, 90].map((g, i) => eigenschaft('rechte', art, g, i % 4))),
    parallel: () => ['q', 'r', 'rt', 'p', 't', 'ra', 'l'].flatMap((art) => [0, 20, 45, 90].map((g, i) => eigenschaft('parallel', art, g, i % 4))) } },
  { klasse: 4, max: 1, varianten: {
    benennen: () => NAMEN.flatMap((name) => [0, 10, 25, 45, 60, 90].map((g, i) => benennen(name, g, i % 4))),
    zeichnen: () => von(2, 6).flatMap((a) => von(2, 5).filter((b) => b !== a).map((b) => zeichnen(a, b))) } },
];
export const FLAECHE = [
  { klasse: 2, max: 30, varianten: {
    flaeche: () => von(4, 12).flatMap((k) => seeds(10, k * 50).map((s) => kaestchen(s, k, 'flaeche'))),
    umfang: () => von(3, 8).flatMap((k) => seeds(10, k * 70).map((s) => kaestchen(s, k, 'umfang'))) } },
  { klasse: 3, max: 30, varianten: {
    vergleich: () => von(5, 14).flatMap((a) => von(3, a - 1).map((b) => vergleich(a * 31 + b, a, b))),
    flaeche: () => von(10, 18).flatMap((k) => seeds(8, k * 90).map((s) => kaestchen(s, k, 'flaeche'))) } },
  { klasse: 4, max: 1000, varianten: {
    umfang: () => von(2, 12).flatMap((a) => von(2, 9).filter((b) => b !== a).map((b) => rechteck(a, b, 'umfang'))),
    flaeche: () => von(2, 12).flatMap((a) => von(2, 9).filter((b) => b !== a).map((b) => rechteck(a, b, 'flaeche'))) } },
];

export const figurenModul = baue('figuren', FIGUREN, 'geo');
export const flaecheModul = baue('flaeche', FLAECHE, 'geo');
