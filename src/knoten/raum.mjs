// Knoten der Leitidee Raum und Form, zweiter Teil (Entscheidung 111): Lage und Wege (`lage`), Würfelbauwerke
// (`wuerfelbau`), Körper (`koerper`), Spiegeln und Symmetrie (`symmetrie`), Vergrößern und Verkleinern (`vergroessern`).
// Alle laufen in der Maschine der Größen (baue in src/knoten/groessen.mjs) mit eigenen Texten (raum.*).
//
// Bilder: `kaestchen` (Raster, jetzt auch mit Zeichen in Kästchen, Spiegelachse und Spaltennummern), `wuerfel`
// (Würfelbauwerk schräg von vorne), `koerper` (Körper nebeneinander), `figuren` und `rechteck` aus dem ersten Teil.
// Ist die Antwort keine Zahl (Richtung, Form, Körpername, ja oder nein), wird gewählt (Entscheidung 104).

import { meldung } from '../sprache/index.mjs';
import { baue } from './groessen.mjs';
import { zufall, vieleck, drehe, polyomino } from './geometrie.mjs';
import { kanon, istWuerfelnetz } from '../raster.mjs';
export { istWuerfelnetz };

const zeichen = (k) => ({ zeichen: meldung(`zeichen.${k}`) });
const GL = zeichen('gleich'), PFEIL = zeichen('pfeil');
const F = (f = 'zahl') => ({ feld: f }), W = { feld: 'wahl' };
const E = (e) => ({ zeichen: meldung('einheit', { e, n: 2 }) });
const Z = (k, p) => ({ zeichen: meldung(`raum.${k}`, p) }), T = (k, p) => ({ wort: meldung(`raum.${k}`, p) });
const von = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const seeds = (n, start = 1) => von(start, start + n - 1);
const wahl = (optionen) => ({ auswahl: true, felder: ['wahl'], optionen });
const RASTER = { raster: true, felder: ['raster'] };   // Zeichenfeld (Entscheidung 112)

// ---------- Lage und Wege ----------
const FORM = ['●', '▲', '■', '★'];
const RICHTUNG = { links: [-1, 0], rechts: [1, 0], oben: [0, -1], unten: [0, 1] };
const GEGEN = { links: 'rechts', rechts: 'links', oben: 'unten', unten: 'oben' };
// S1: Wo liegt die eine Form von der anderen aus?
function richtung(seed) {
  const r = zufall(seed), a = r(4), b = (a + 1 + r(3)) % 4, wo = Object.keys(RICHTUNG)[r(4)], d = 1 + r(2), [dx, dy] = RICHTUNG[wo];
  const x = r(5), y = r(5);
  const bx = x + dx * d, by = y + dy * d;
  if (bx < 0 || by < 0 || bx > 4 || by > 4) return null;
  return { form: 'richtung', zeile: [T('lage.vor', { f: FORM[b] }), W, T('lage.nach', { f: FORM[a] })], loesung: wo, anweisung: 'richtung',
    bild: { typ: 'kaestchen', breite: 5, hoehe: 5, zellen: [], zeichen: [[x, y, FORM[a], a], [bx, by, FORM[b], b]] }, ...wahl(['links', 'rechts', 'oben', 'unten']),
    ohneHilfe2: true, p: { a: FORM[a], b: FORM[b] }, fehler: [['seiten_vertauscht', GEGEN[wo]]] };
}
// S2: Einen Weg aus Pfeilen gehen und sagen, bei welcher Form man ankommt
const PF = { rechts: '→', links: '←', oben: '↑', unten: '↓' };
function weg(seed) {
  const r = zufall(seed), sx = 1 + r(4), sy = 1 + r(3), h = r(2) ? 'rechts' : 'links', v = r(2) ? 'oben' : 'unten', nh = 1 + r(3), nv = 1 + r(2);
  const ziel = (hh, vv) => [sx + RICHTUNG[hh][0] * nh, sy + RICHTUNG[vv][1] * nv];
  const [zx, zy] = ziel(h, v), [fx, fy] = ziel(h, GEGEN[v]), [gx, gy] = ziel(GEGEN[h], v);
  const innen = ([x, y]) => x >= 0 && y >= 0 && x < 6 && y < 5;
  if (![[zx, zy], [fx, fy], [gx, gy]].every(innen)) return null;
  const f = [r(4)]; while (f.length < 3) { const k = r(4); if (!f.includes(k)) f.push(k); }
  const pfeile = [...Array(nh).fill(PF[h]), ...Array(nv).fill(PF[v])].join('');
  return { form: 'weg', zeile: [Z('pfeile', { p: pfeile }), GL, W], loesung: FORM[f[0]], anweisung: 'weg', ...wahl(f.map((k) => FORM[k]).sort()),
    bild: { typ: 'kaestchen', breite: 6, hoehe: 5, zellen: [[sx, sy, 2]], zeichen: [[sx, sy, 'S', 9], [zx, zy, FORM[f[0]], f[0]], [fx, fy, FORM[f[1]], f[1]], [gx, gy, FORM[f[2]], f[2]]] },
    ohneHilfe2: true, p: {}, fehler: [['oben_unten_vertauscht', FORM[f[1]]], ['links_rechts_vertauscht', FORM[f[2]]]] };
}
// S3: Den Weg vom Start zum Ziel beschreiben: wie viele Kästchen zur Seite, wie viele hoch oder runter
function karte(sx, sy, zx, zy) {
  const h = zx > sx ? 'rechts' : 'links', v = zy < sy ? 'oben' : 'unten', dx = Math.abs(zx - sx), dy = Math.abs(zy - sy);
  return { form: 'karte', zeile: [Z('pfeile', { p: PF[h] }), F(), Z('pfeile', { p: PF[v] }), F('rest')], loesung: [dx, dy], felder: ['zahl', 'rest'], anweisung: 'karte',
    bild: { typ: 'kaestchen', breite: 7, hoehe: 5, zellen: [[sx, sy, 2], [zx, zy, 3]], zeichen: [[sx, sy, 'S', 9], [zx, zy, 'Z', 9]] },
    ohneHilfe2: true, p: { h: PF[h], v: PF[v], dx, dy }, fehler: [['vertauscht', [dy, dx]]] };
}
// S4: Pfeil gedanklich drehen
const DREH = ['↑', '→', '↓', '←'];
const DREHUNG = { r1: 1, h: 2, l1: -1, r3: 3 };
function drehen(start, d) {
  const i = DREH.indexOf(start), l = DREH[(i + DREHUNG[d] + 4) % 4], falsch = DREH[(i - DREHUNG[d] + 8) % 4];
  return { form: 'drehen', zeile: [Z('pfeile', { p: start }), T(`lage.dreh.${d}`), PFEIL, W], loesung: l, anweisung: 'drehen', ...wahl(DREH),
    ohneHilfe2: true, p: { start, d }, fehler: [['falsch_herum', falsch]] };
}

export const LAGE = [
  { klasse: 1, max: 1, varianten: { richtung: () => seeds(160).map(richtung).filter(Boolean) } },
  { klasse: 2, max: 1, varianten: { weg: () => seeds(300, 500).map(weg).filter(Boolean) } },
  { klasse: 3, max: 6, varianten: { karte: () => von(0, 6).flatMap((sx) => von(0, 4).flatMap((sy) => von(0, 6).flatMap((zx) => von(0, 4)
    .filter((zy) => zx !== sx && zy !== sy && (sx * 7 + sy + zx * 3 + zy) % 5 === 0).map((zy) => karte(sx, sy, zx, zy))))) } },
  { klasse: 4, max: 1, varianten: { drehen: () => DREH.flatMap((s) => Object.keys(DREHUNG).map((d) => drehen(s, d))) } },
];

// ---------- Würfelbauwerke ----------
// hoehen: Reihen von hinten nach vorne, in jeder Reihe die Türme von links nach rechts
const summe = (h) => h.flat().reduce((a, b) => a + b, 0);
const vorne = (h) => h[0].map((_, c) => Math.max(...h.map((z) => z[c]))).reduce((a, b) => a + b, 0);
const oben = (h) => h.flat().filter((x) => x > 0).length;
const seite = (h) => h.map((z) => Math.max(...z)).reduce((a, b) => a + b, 0);
function bau(seed, reihen, spalten, maxH, hintenHoeher) {
  const r = zufall(seed), h = von(1, reihen).map(() => von(1, spalten).map(() => r(maxH + 1)));
  if (hintenHoeher) for (let c = 0; c < spalten; c++) for (let z = reihen - 2; z >= 0; z--) if (h[z + 1][c] && h[z][c] <= h[z + 1][c]) h[z][c] = Math.min(maxH + 1, h[z + 1][c] + 1);
  if (h.some((z) => z.every((x) => !x)) || h[0].every((_, c) => h.every((z) => !z[c]))) return null;
  return h;
}
const bild3d = (h, farbe) => ({ typ: 'wuerfel', hoehen: h, farbe });
const wuerfelZaehlen = (h, form, farbe) => ({ form, zeile: [Z('wuerfel'), GL, F()], loesung: summe(h), bild: bild3d(h, farbe), anweisung: 'zaehlen',
  ohneHilfe2: true, p: { n: summe(h) }, fehler: form === 'versteckt' ? [['nur_vorne', summe([h.at(-1)])]] : [] });
const plan = (h, fehlt) => {
  const zellen = [], zeichen = [];
  h.forEach((z, y) => z.forEach((n, x) => { zellen.push([x, y, 2]); zeichen.push([x, y, x === fehlt?.[0] && y === fehlt?.[1] ? '?' : String(n), 9]); }));
  return { typ: 'kaestchen', breite: h[0].length, hoehe: h.length, zellen, zeichen };
};
const planSumme = (h) => ({ form: 'plan', zeile: [Z('wuerfel'), GL, F()], loesung: summe(h), bild: plan(h), anweisung: 'plan', p: { teile: h.flat().filter((x) => x), n: summe(h) },
  fehler: [['felder_gezaehlt', oben(h)]] });
const planFehlt = (h, x, y) => ({ form: 'fehlt', zeile: [T('alle', { n: summe(h) }), F()], loesung: h[y][x], bild: plan(h, [x, y]), anweisung: 'fehlt',
  p: { n: summe(h), rest: summe(h) - h[y][x] }, fehler: [['summe_genommen', summe(h)]] });
const ansicht = (h, was, farbe) => {
  const n = { vorne, oben, seite }[was](h);
  return { form: was, zeile: [Z(`ansicht.${was}`), GL, F()], loesung: n, bild: bild3d(h, farbe), anweisung: was, ohneHilfe2: true, p: { n }, fehler: [['alle_wuerfel', summe(h)]] };
};
const baus = (n, start, ...arg) => seeds(n, start).map((s) => [s, bau(s, ...arg)]).filter(([, h]) => h);

export const WUERFELBAU = [
  { klasse: 1, max: 20, varianten: { zaehlen: () => baus(80, 1, 1, 4, 3, false).map(([s, h]) => wuerfelZaehlen(h, 'zaehlen', s % 4)) } },
  { klasse: 2, max: 30, varianten: { versteckt: () => baus(120, 200, 2, 3, 2, true).map(([s, h]) => wuerfelZaehlen(h, 'versteckt', s % 4)) } },
  { klasse: 3, max: 40, varianten: {
    plan: () => baus(80, 400, 3, 3, 4, false).map(([, h]) => planSumme(h)),
    fehlt: () => baus(80, 600, 2, 3, 4, false).flatMap(([s, h]) => { const x = s % 3, y = s % 2; return h[y][x] ? [planFehlt(h, x, y)] : []; }) } },
  { klasse: 4, max: 40, varianten: {
    vorne: () => baus(80, 800, 2, 3, 3, true).map(([s, h]) => ansicht(h, 'vorne', s % 4)),
    oben: () => baus(80, 900, 2, 3, 3, false).map(([s, h]) => ansicht(h, 'oben', s % 4)),
    seite: () => baus(80, 1000, 2, 3, 3, true).map(([s, h]) => ansicht(h, 'seite', s % 4)) } },
];

// ---------- Körper ----------
const KOERPER = ['Würfel', 'Quader', 'Kugel', 'Zylinder', 'Kegel', 'Pyramide'];
const ROLLT = { Würfel: 'nein', Quader: 'nein', Kugel: 'ja', Zylinder: 'ja', Kegel: 'ja', Pyramide: 'nein' };
const EBEN = { Würfel: true, Quader: true, Pyramide: true };
const ZAHLEN = { Würfel: { ecken: 8, kanten: 12, flaechen: 6 }, Quader: { ecken: 8, kanten: 12, flaechen: 6 }, Pyramide: { ecken: 5, kanten: 8, flaechen: 5 } };
const SICHTBAR = { Würfel: { ecken: 7, kanten: 9, flaechen: 3 }, Quader: { ecken: 7, kanten: 9, flaechen: 3 }, Pyramide: { ecken: 4, kanten: 6, flaechen: 2 } };
const bildK = (liste) => ({ typ: 'koerper', koerper: liste.map(([art, farbe]) => ({ art, farbe })) });
const rollen = (k, farbe) => ({ form: 'rollen', zeile: [PFEIL, W], loesung: ROLLT[k], bild: bildK([[k, farbe]]), anweisung: 'rollen', ...wahl(['ja', 'nein']),
  ohneHilfe2: true, p: { k }, fehler: [] });
const nennen = (k, farbe, optionen) => ({ form: 'nennen', zeile: [PFEIL, W], loesung: k, bild: bildK([[k, farbe]]), anweisung: 'nennen', ...wahl(optionen),
  ohneHilfe2: true, p: { k }, fehler: { Würfel: [['quader_wuerfel', 'Quader']], Quader: [['quader_wuerfel', 'Würfel']], Zylinder: [['kegel_zylinder', 'Kegel']], Kegel: [['kegel_zylinder', 'Zylinder']], Pyramide: [['pyramide_kegel', 'Kegel']] }[k] ?? [] });
const zaehleK = (k, was, farbe) => ({ form: was, zeile: [Z(`k.${was}`), GL, F()], loesung: ZAHLEN[k][was], bild: bildK([[k, farbe]]), anweisung: was,
  ohneHilfe2: true, p: { k, n: ZAHLEN[k][was] }, fehler: [['nur_sichtbare', SICHTBAR[k][was]]] });
const menge = (seed, was) => {
  const r = zufall(seed), n = 4 + r(3), liste = von(1, n).map(() => [KOERPER[r(6)], r(4)]);
  const l = liste.filter(([k]) => (was === 'rollen' ? ROLLT[k] === 'ja' : EBEN[k])).length;
  return { form: `menge_${was}`, zeile: [Z(`menge.${was}`), GL, F()], loesung: l, bild: bildK(liste), anweisung: `menge_${was}`, ohneHilfe2: true, p: { n: l }, fehler: [['alle_gezaehlt', n]] };
};
// Würfelnetz: den Würfel über das Netz rollen; jedes Kästchen muss eine andere Seite treffen
const normal = (z) => { const mx = Math.min(...z.map((p) => p[0])), my = Math.min(...z.map((p) => p[1]));
  return z.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
function netze() {
  const gesehen = new Set(), ja = [], nein = [];
  for (let s = 1; s < 4000 && (ja.length < 30 || nein.length < 30); s++) {
    const z = normal(polyomino(s, 6, 3, 2, 7, 5));
    if (z.length < 6 || Math.max(...z.map((p) => p[0])) > 4 || Math.max(...z.map((p) => p[1])) > 3) continue;
    const key = JSON.stringify(z); if (gesehen.has(key)) continue; gesehen.add(key);
    (istWuerfelnetz(z) ? ja : nein).push(z);
  }
  return [...ja.slice(0, 30), ...nein.slice(0, 30)].map((z) => {
    const l = istWuerfelnetz(z) ? 'ja' : 'nein';
    return { form: 'netz', zeile: [PFEIL, W], loesung: l, bild: { typ: 'kaestchen', breite: 5, hoehe: 4, zellen: z.map(([x, y]) => [x, y, 1]) }, anweisung: 'netz',
      ...wahl(['ja', 'nein']), ohneHilfe2: true, p: { l }, fehler: [] };
  });
}

// Körper skizzieren (Entscheidung 113): die Ansicht eines Quaders aus Würfeln ins Raster zeichnen
const skizze = (breite, hoch, tief, was, farbe) => {
  const [w, h] = was === 'vorne' ? [breite, hoch] : [breite, tief], [w2, h2] = was === 'vorne' ? [breite, tief] : [breite, hoch];
  const rechteck = (ww, hh) => von(0, hh - 1).flatMap((y) => von(0, ww - 1).map((x) => [1 + x, 5 - hh + y]));
  return { form: `skizze_${was}`, zeile: [Z('kaestchen'), GL, F('raster')], loesung: kanon(rechteck(w, h)), ...RASTER, frei: true, anweisung: `skizze_${was}`,
    bild: { typ: 'kaestchen', breite: 6, hoehe: 5, zellen: [], vorlage: { typ: 'wuerfel', hoehen: von(1, tief).map(() => von(1, breite).map(() => hoch)), farbe } },
    ohneHilfe2: true, p: { w, h }, fehler: w2 === w && h2 === h ? [] : [['falsche_ansicht', kanon(rechteck(w2, h2))]] };
};
// Würfelnetz ergänzen: ein Kästchen fehlt; richtig ist jedes Kästchen, mit dem sich das Netz zum Würfel faltet
function netzErgaenzen(netz, i) {
  const fest = netz.filter((_, j) => j !== i), fehlt = netz[i];
  const zusammen = (z) => { const seen = new Set([z[0].join()]), offen = [z[0]];
    while (offen.length) { const [x, y] = offen.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && z.some((p) => p.join() === k)) { seen.add(k); offen.push([x + dx, y + dy]); } } }
    return seen.size === z.length; };
  if (!zusammen(fest)) return null;
  return { form: 'netz_ergaenzen', zeile: [Z('kaestchen'), GL, F('raster')], loesung: kanon([fehlt]), ...RASTER, netz: true, fest, anweisung: 'netz_ergaenzen',
    bild: { typ: 'kaestchen', breite: 5, hoehe: 4, zellen: fest.map(([x, y]) => [x, y, 0]) }, ohneHilfe2: true, p: {}, fehler: [] };
}
const netzAufgaben = () => netze().filter((a) => a.loesung === 'ja').flatMap((a, k) => [k % 6, (k + 3) % 6]
  .map((i) => netzErgaenzen(a.bild.zellen.map(([x, y]) => [x, y]), i))).filter(Boolean);

export const KOERPER_STUFEN = [
  { klasse: 1, max: 1, varianten: {
    nennen: () => ['Würfel', 'Kugel'].flatMap((k) => von(0, 3).map((f) => nennen(k, f, ['Würfel', 'Kugel', 'Zylinder']))),
    rollen: () => KOERPER.flatMap((k) => von(0, 3).map((f) => rollen(k, f))) } },
  { klasse: 2, max: 12, varianten: {
    ecken: () => ['Würfel', 'Quader'].flatMap((k) => von(0, 3).map((f) => zaehleK(k, 'ecken', f))),
    kanten: () => ['Würfel', 'Quader'].flatMap((k) => von(0, 3).map((f) => zaehleK(k, 'kanten', f))),
    flaechen: () => ['Würfel', 'Quader'].flatMap((k) => von(0, 3).map((f) => zaehleK(k, 'flaechen', f))) } },
  { klasse: 3, max: 6, varianten: {
    rollen: () => seeds(80).map((s) => menge(s, 'rollen')),
    eben: () => seeds(80, 300).map((s) => menge(s, 'eben')),
    skizze: () => von(1, 4).flatMap((b) => von(1, 3).flatMap((h) => von(1, 3).flatMap((t) => ['vorne', 'oben'].map((was, i) => skizze(b, h, t, was, (b + h + t + i) % 4))))) } },
  { klasse: 4, max: 8, varianten: {
    nennen: () => ['Quader', 'Zylinder', 'Kegel', 'Pyramide'].flatMap((k) => von(0, 3).map((f) => nennen(k, f, ['Quader', 'Zylinder', 'Kegel', 'Pyramide']))),
    pyramide: () => ['ecken', 'kanten', 'flaechen'].flatMap((was) => von(0, 3).map((f) => zaehleK('Pyramide', was, f))),
    netz: netze,
    netz_ergaenzen: netzAufgaben } },
];

// ---------- Spiegeln und Symmetrie ----------
// S1: Passt die Figur beim Falten an der Achse aufeinander?
function falten(seed) {
  const r = zufall(seed), halb = polyomino(seed, 3 + r(3), 2, 2, 3, 5), voll = [...halb, ...halb.map(([x, y]) => [5 - x, y])];
  let zellen = voll, l = 'ja';
  if (r(2)) { // ein Kästchen auf der rechten Seite verschieben
    const i = voll.length - 1 - r(halb.length), [x, y] = voll[i], ny = y === 4 ? y - 1 : y + 1;
    if (voll.some(([a, b]) => a === x && b === ny)) return null;
    zellen = voll.map((p, j) => (j === i ? [x, ny] : p)); l = 'nein';
  }
  return { form: 'falten', zeile: [PFEIL, W], loesung: l, bild: { typ: 'kaestchen', breite: 6, hoehe: 5, zellen: zellen.map(([x, y]) => [x, y, 0]), achse: { x: 3 } },
    anweisung: 'falten', ...wahl(['ja', 'nein']), ohneHilfe2: true, p: { l }, fehler: [] };
}
// S2: Symmetrieachsen ebener Figuren zählen
const ACHSEN = { quadrat: 4, rechteck: 2, raute: 2, dreieck: 3, fuenfeck: 5, sechseck: 6, gleichschenklig: 1, drachen: 1, trapez: 1 };
const ECKEN = { quadrat: 4, rechteck: 4, raute: 4, dreieck: 3, fuenfeck: 5, sechseck: 6, gleichschenklig: 3, drachen: 4, trapez: 4 };
const PUNKTE = { quadrat: [[-45, -45], [45, -45], [45, 45], [-45, 45]], rechteck: [[-70, -40], [70, -40], [70, 40], [-70, 40]], raute: [[0, -65], [45, 0], [0, 65], [-45, 0]],
  gleichschenklig: [[0, -65], [40, 55], [-40, 55]], drachen: [[0, -60], [45, -15], [0, 70], [-45, -15]], trapez: [[-35, -40], [35, -40], [70, 40], [-70, 40]] };
const symFigur = (art, grad, farbe) => ({ punkte: { dreieck: () => vieleck(3, 160, 105, 70, grad), fuenfeck: () => vieleck(5, 160, 100, 70, grad), sechseck: () => vieleck(6, 160, 100, 70, grad) }[art]?.()
  ?? drehe(PUNKTE[art].map(([x, y]) => [160 + x, 100 + y]), 160, 100, grad), farbe });
const achsen = (art, grad, farbe) => ({ form: 'achsen', zeile: [Z('achsen'), GL, F()], loesung: ACHSEN[art], bild: { typ: 'figuren', formen: [symFigur(art, grad, farbe)] },
  anweisung: 'achsen', ohneHilfe2: true, p: { n: ACHSEN[art] }, fehler: [['ecken_gezaehlt', ECKEN[art]]] });
// S3: Spiegelbild im Raster ergänzen: wie viele Kästchen fehlen rechts noch?
function ergaenzen(seed) {
  const r = zufall(seed), halb = polyomino(seed, 4 + r(4), 2, 2, 4, 5), schon = halb.filter(() => r(3) === 0);
  const l = halb.length - schon.length;
  return { form: 'ergaenzen', zeile: [Z('fehlen'), GL, F()], loesung: l, anweisung: 'ergaenzen',
    bild: { typ: 'kaestchen', breite: 8, hoehe: 5, zellen: [...halb.map(([x, y]) => [x, y, 0]), ...schon.map(([x, y]) => [7 - x, y, 0])], achse: { x: 4 } },
    p: { n: halb.length, schon: schon.length }, fehler: [['alle_gezaehlt', halb.length]] };
}
// S3: Das Spiegelbild selbst einzeichnen (Zeichenfeld, Entscheidung 112)
function spiegelZeichnen(seed) {
  const r = zufall(seed), halb = polyomino(seed, 3 + r(4), 2, 2, 4, 5);
  return { form: 'zeichnen', zeile: [Z('kaestchen'), GL, F('raster')], loesung: kanon(halb.map(([x, y]) => [7 - x, y])), ...RASTER, anweisung: 'zeichnen',
    bild: { typ: 'kaestchen', breite: 8, hoehe: 5, zellen: halb.map(([x, y]) => [x, y, 0]), achse: { x: 4 } }, ohneHilfe2: true, p: {},
    fehler: [['verschoben', kanon(halb.map(([x, y]) => [x + 4, y]))]] };
}
// S2: Symmetrieachsen als Linie einzeichnen (Entscheidung 113). Die Achsen rechnet das Modul an der fertigen Figur aus.
const achsenVon = (zellen, b, h) => {
  const hat = (x, y) => zellen.some(([a, c]) => a === x && c === y), l = [];
  for (let s = 1; s < b; s++) if (zellen.every(([x, y]) => hat(2 * s - 1 - x, y))) l.push(`s${s}`);
  for (let w = 1; w < h; w++) if (zellen.every(([x, y]) => hat(x, 2 * w - 1 - y))) l.push(`w${w}`);
  return l;
};
function achsenZeichnen(seed) {
  const r = zufall(seed), art = ['s', 'w', 'sw'][r(3)], teil = polyomino(seed, 2 + r(3), 2, 1, 3, 2);
  let z = teil;
  if (art.includes('s')) z = [...z, ...z.map(([x, y]) => [7 - x, y])];
  if (art.includes('w')) z = [...z, ...z.map(([x, y]) => [x, 5 - y])];
  if (art === 's') z = z.map(([x, y]) => [x, y + 1 + r(2)]);
  z = [...new Map(z.map((p) => [p.join(','), p])).values()];
  const achsen = achsenVon(z, 8, 6);
  if (!achsen.length) return null;
  return { form: 'einzeichnen', zeile: [Z('achsen'), GL, F('raster')], loesung: achsen.join(' '), ...RASTER, linien: true, anweisung: 'einzeichnen',
    bild: { typ: 'kaestchen', breite: 8, hoehe: 6, zellen: z.map(([x, y]) => [x, y, 0]) }, ohneHilfe2: true, p: { n: achsen.length },
    fehler: achsen.length > 1 ? [['nur_eine_achse', achsen[0]]] : [] };
}
// S4: Ein Kästchen an der Achse spiegeln, die Spalten sind nummeriert
function spalte(a, c) {
  const l = 2 * a + 1 - c, d = Math.abs(a + 0.5 - c) - 0.5;
  return { form: 'spalte', zeile: [Z('spalte'), { zahl: c }, PFEIL, Z('spalte'), F()], loesung: l, anweisung: 'spalte',
    bild: { typ: 'kaestchen', breite: 10, hoehe: 3, zellen: [[c - 1, 1, 0]], achse: { x: a }, nummern: true },
    p: { c, d, a }, fehler: [['achse_mitgezaehlt', l > c ? l + 1 : l - 1]] };
}

export const SYMMETRIE = [
  { klasse: 1, max: 1, varianten: { falten: () => seeds(200).map(falten).filter(Boolean) } },
  { klasse: 2, max: 6, varianten: { achsen: () => Object.keys(ACHSEN).flatMap((art) => [0, 20, 45, 70].map((g, i) => achsen(art, g, i))),
    einzeichnen: () => seeds(200, 40).map(achsenZeichnen).filter(Boolean) } },
  { klasse: 3, max: 10, varianten: { ergaenzen: () => seeds(120, 50).map(ergaenzen), zeichnen: () => seeds(120, 700).map(spiegelZeichnen) } },
  { klasse: 4, max: 10, varianten: { spalte: () => von(2, 8).flatMap((a) => von(1, 10).filter((c) => c !== a && c !== a + 1).map((c) => spalte(a, c))
    .filter((x) => x.loesung >= 1 && x.loesung <= 10)) } },
];

// ---------- Vergrößern und Verkleinern ----------
// Im Raster doppelt so groß zeichnen: aus jedem Kästchen werden vier (Zeichenfeld, Entscheidung 112)
function doppeltZeichnen(seed) {
  const r = zufall(seed), klein = polyomino(seed, 3 + r(2), 1, 1, 3, 3);
  const doppelt = klein.flatMap(([x, y]) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [4 + 2 * x + i, 2 * y + j]));
  return { form: 'vergroessern', zeile: [Z('kaestchen'), GL, F('raster')], loesung: kanon(doppelt), ...RASTER, frei: true, anweisung: 'vergroessern',
    bild: { typ: 'kaestchen', breite: 10, hoehe: 6, zellen: klein.map(([x, y]) => [x, y, 0]) }, ohneHilfe2: true, p: { n: klein.length, l4: 4 * klein.length },
    fehler: [['gleich_gross', kanon(klein)], ['nur_breiter', kanon(klein.flatMap(([x, y]) => [[2 * x, y], [2 * x + 1, y]]))]] };
}
const seiten = (a, b, f) => {
  const l = [a * f, b * f].map((x) => Math.round(x)), was = f > 1 ? 'doppelt' : 'halb';
  return { form: was, zeile: [F(), E('cm'), Z('mal'), F('rest'), E('cm')], loesung: l, felder: ['zahl', 'rest'], bild: { typ: 'rechteck', a, b }, anweisung: was,
    p: { a, b, la: l[0], lb: l[1] }, fehler: [['nur_eine_seite', [l[0], b]]] };
};
const flaecheDoppelt = (a, b) => ({ form: 'flaeche4', zeile: [F(), E('cm2')], loesung: 4 * a * b, bild: { typ: 'rechteck', a, b }, anweisung: 'flaeche4',
  p: { a2: 2 * a, b2: 2 * b }, fehler: [['nur_doppelt', 2 * a * b]] });
const massstab = (m, plan, wohin) => {
  // m: 10 oder 100; Plan in cm. Bei 1 : 100 ist 1 cm im Plan 1 m in echt.
  const echt = m === 100 ? { n: plan, e: 'm' } : { n: plan * 10, e: 'cm' };
  return wohin === 'echt'
    ? { form: `echt${m}`, zeile: [T('massstab', { m }), { zahl: plan }, E('cm'), PFEIL, F(), E(echt.e)], loesung: echt.n, anweisung: 'echt',
      p: { m, plan, n: echt.n }, fehler: m === 100 ? [['einheit_vergessen', plan * 100]] : [['null_vergessen', plan * 100]] }
    : { form: `plan${m}`, zeile: [T('massstab', { m }), { zahl: echt.n }, E(echt.e), PFEIL, F(), E('cm')], loesung: plan, anweisung: 'inplan',
      p: { m, plan, n: echt.n }, fehler: [] };
};

export const VERGROESSERN = [
  { klasse: 4, max: 1000, varianten: {
    doppelt: () => von(1, 6).flatMap((a) => von(1, 4).filter((b) => b !== a).map((b) => seiten(a, b, 2))),
    halb: () => von(2, 12, 2).flatMap((a) => von(2, 8, 2).filter((b) => b !== a).map((b) => seiten(a, b, 0.5))),
    flaeche4: () => von(1, 6).flatMap((a) => von(1, 4).filter((b) => b !== a).map((b) => flaecheDoppelt(a, b))),
    raster: () => seeds(150, 900).map(doppeltZeichnen) } },
  { klasse: 4, max: 1000, varianten: {
    echt: () => [10, 100].flatMap((m) => von(2, 30).map((p) => massstab(m, p, 'echt'))),
    plan: () => [10, 100].flatMap((m) => von(2, 30).map((p) => massstab(m, p, 'plan'))) } },
];

export const lageModul = baue('lage', LAGE, 'raum');
export const wuerfelbauModul = baue('wuerfelbau', WUERFELBAU, 'raum');
export const koerperModul = baue('koerper', KOERPER_STUFEN, 'raum');
export const symmetrieModul = baue('symmetrie', SYMMETRIE, 'raum');
export const vergroessernModul = baue('vergroessern', VERGROESSERN, 'raum');
