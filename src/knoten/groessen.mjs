// Knoten der Leitidee Größen und Messen, die mit Zahlen und Einheiten auskommen (Entscheidung 103): Längen
// (`laengen`), Gewichte (`massen`), Hohlmaße (`hohlmasse`), Kommazahlen (`komma`), Zeitspannen (`zeitspannen`) und
// Brüche (`brueche`). Geld und Uhr brauchen eigene Bilder und kommen später.
//
// Alle sechs teilen eine Maschine: Jede Variante zählt ihre Aufgaben auf. Eine Aufgabe trägt ihre Rechenzeile
// (Zahlen, Einheiten als Wörter, Felder), ihre Lösung, die Form ihres Rechenwegs mit den Werten dafür und ihre
// Denkfehler. Die Formen des Rechenwegs:
//   mal        3 m = ☐ cm              1 m = 100 cm, 3 · 100
//   gemischt   1 m 25 cm = ☐ cm        100 + 25
//   geteilt    300 cm = ☐ m            300 : 100
//   zerlegen   90 min = ☐ h ☐ min      90 = 60 + 30
//   komma      2,05 m = ☐ cm           200 + 5; zurück 345 ct = ☐ , ☐ €
//   rechnen    7 m − 4 m = ☐ m         die Einheit bleibt
//   dauer      von 8 Uhr bis 11 Uhr    11 − 8, über Mitternacht in zwei Teilen
//   bruch      ¾ von 12 = ☐            12 : 4 · 3
//   fuellen    1 l : 250 ml = ☐        1000 : 250
//   waage      Balkenwaage (Bild)      links und rechts gleich viel

import { zahl } from '../stationen.mjs';
import { meldung, sage } from '../sprache/index.mjs';
import { gleich, zellenAus, istWuerfelnetz, linienKanon } from '../raster.mjs';
// Passt eine gezeichnete Antwort zu x? Linien als Menge, Würfelnetz durch Falten, sonst Kästchen (Entscheidungen 112, 113)
const passt = (a, antwort, x) => (a.linien ? linienKanon(antwort) === linienKanon(x)
  : a.netz && x === a.loesung ? (() => { const z = zellenAus(antwort); return z.length === 1 && istWuerfelnetz([...a.fest, ...z]); })()
  : gleich(antwort, x, a.frei));

const zeichen = (k) => ({ zeichen: meldung(`zeichen.${k}`) });
const GL = zeichen('gleich'), KOMMA = zeichen('komma'), GETEILT = zeichen('geteilt'), OP = { '+': zeichen('plus'), '−': zeichen('minus') };
// Einheiten und Wörter stehen als Zeichen in der Zeile: „3 m = ☐ cm“. Die Einheit hinter dem Feld steht in der Mehrzahl.
const N = (n) => ({ zahl: n }), E = (e, n = 2) => ({ zeichen: meldung('einheit', { e, n }) }), F = (name = 'zahl') => ({ feld: name });
const von = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);

// ---------- Aufgaben je Form ----------
const mal = (g, k, f, n, fehler = []) => ({ form: 'mal', zeile: [N(n), E(g, n), GL, F(), E(k)], loesung: n * f, p: { n, g, k, f }, fehler });
const gemischt = (g, k, f, n, r) => ({ form: 'gemischt', zeile: [N(n), E(g, n), N(r), E(k, r), GL, F(), E(k)], loesung: n * f + r, p: { n, r, g, k, f, nf: n * f },
  fehler: [['rest_vergessen', n * f], ['falscher_faktor', n * (f === 1000 ? 100 : f === 100 ? 10 : f) + r]] });
const geteilt = (g, k, f, q) => ({ form: 'geteilt', zeile: [N(q * f), E(k, q * f), GL, F(), E(g)], loesung: q, p: { n: q * f, g, k, f }, fehler: [] });
const zerlegen = (g, k, f, n) => ({ form: 'zerlegen', zeile: [N(n), E(k, n), GL, F(), E(g), F('rest'), E(k)], loesung: [Math.floor(n / f), n % f],
  p: { n, g, k, f, q: Math.floor(n / f), r: n % f, qf: Math.floor(n / f) * f }, felder: ['zahl', 'rest'],
  fehler: f === 60 ? [['als_hundert', [Math.floor(n / 100), n % 100]]] : [] });
const komma = (g, k, f, ganz, teil, stellen) => ({ form: 'komma', zeile: [N(ganz + teil / f), E(g), GL, F(), E(k)], loesung: ganz * f + teil,
  p: { ganz, teil, g, k, f, gf: ganz * f, stellen }, fehler: [['nur_ziffern', Number(String(ganz + teil / f).replace('.', ''))], ...(teil < 10 ? [['nur_ziffern', ganz * 10 + teil]] : [])] });
const kommaZurueck = (g, k, f, ganz, teil) => ({ form: 'zurueck', zeile: [N(ganz * f + teil), E(k, ganz * f + teil), GL, F(), KOMMA, F('rest'), E(g)], loesung: [ganz, teil],
  p: { n: ganz * f + teil, ganz, teil, g, k, f, gf: ganz * f }, felder: ['zahl', 'rest'], fehler: [] });
const rechnen = (e, a, op, b) => ({ form: 'rechnen', zeile: [N(a), E(e, a), OP[op], N(b), E(e, b), GL, F()], loesung: op === '+' ? a + b : a - b, p: { a, b, op, e },
  fehler: [[op === '+' ? 'minus_statt_plus' : 'plus_statt_minus', op === '+' ? Math.abs(a - b) : a + b]] });
const dauer = (a, b) => { const ueber = b < a, l = ueber ? 24 - a + b : b - a;
  return { form: 'dauer', zeile: [{ zeichen: meldung('groessen.von_bis', { a, b }) }, GL, F(), E('h')], loesung: l, p: { a, b, ueber, bis24: 24 - a },
    fehler: ueber ? [['falsch_herum', a - b]] : [] }; };
// Ein Bruch von 1 h, 1 kg, 1 m oder 1 l wird erst in die kleine Einheit umgerechnet: ¾ von 1 h = ¾ von 60 min.
const KLEIN = { h: 60, kg: 1000, m: 100, l: 1000 };
const bruch = (z, nn, n, g = null, k = null) => { const f = g ? KLEIN[g] : 1, wert = n * f;
  return { form: 'bruch', zeile: [{ zeichen: meldung('groessen.bruch', { z, nn }) }, N(n), ...(g ? [E(g, n)] : []), GL, F(), ...(k ? [E(k)] : [])],
    loesung: (wert * z) / nn, p: { z, nn, n, g, k, f, wert, teil: wert / nn, umgerechnet: !!g },
    fehler: z > 1 ? [['nur_ein_teil', wert / nn]] : [['mal_statt_geteilt', wert * nn]] }; };
const fuellen = (liter, glas) => ({ form: 'fuellen', zeile: [N(liter), E('l', liter), GETEILT, N(glas), E('ml'), GL, F()], loesung: (liter * 1000) / glas,
  p: { liter, ml: liter * 1000, glas }, fehler: [] });
// Bruchteile vergleichen (Entscheidung 104): ¾ ☐ ⁷⁄₁₀, getippt wird < oder >. Beide als Teil von 1 m = 100 cm.
const vergleich = (z1, n1, z2, n2) => { const c1 = (100 * z1) / n1, c2 = (100 * z2) / n2, l = c1 < c2 ? '<' : '>';
  return { form: 'vergleich', zeile: [{ zeichen: meldung('groessen.bruchzahl', { z: z1, nn: n1 }) }, F('wahl'), { zeichen: meldung('groessen.bruchzahl', { z: z2, nn: n2 }) }],
    loesung: l, p: { z1, n1, z2, n2, c1, c2 }, felder: ['wahl'], auswahl: true,
    // Wer nur die Nenner vergleicht, hält ¼ für kleiner als ¹⁄₁₀
    fehler: n1 !== n2 ? [['nenner_verglichen', n1 < n2 ? '<' : '>']] : [] }; };
const waage = (a, b, c) => ({ form: 'waage', zeile: [N(a), OP['+'], N(b), GL, N(c), OP['+'], F()], loesung: a + b - c, p: { a, b, c, s: a + b },
  bild: { typ: 'waage', links: [a, b], rechts: [c, '?'] }, fehler: [['nur_eine_seite', a + b]] });

// ---------- Geld (Entscheidung 106) ----------
// Stücke in Cent. Die Reihenfolge im Bild ist gemischt, aber fest (aus den Stücken selbst), damit dieselbe Aufgabe
// immer gleich aussieht und das Kind nicht nur von links nach rechts zählt.
const mischeFest = (xs) => { let s = xs.reduce((a, x, i) => a * 31 + x + i, 7) % 2147483647;
  return xs.map((x) => { s = (s * 48271) % 2147483647; return [s, x]; }).sort((p, q) => p[0] - q[0]).map((p) => p[1]); };
// Alle Mengen aus den Stücken, je Stück höchstens bis[i]-mal, mit min bis max Stücken
function mengen(stuecke, bis, min, max) {
  const l = [], rek = (i, auswahl) => {
    if (i === stuecke.length) { if (auswahl.length >= min && auswahl.length <= max) l.push(auswahl); return; }
    for (let k = 0; k <= bis[i]; k++) rek(i + 1, [...auswahl, ...Array(k).fill(stuecke[i])]);
  };
  rek(0, []);
  return l;
}
const geldBild = (stuecke) => ({ typ: 'muenzen', stuecke: mischeFest(stuecke) });
const inEuro = (stuecke) => stuecke.map((c) => c / 100);
// Zählen: das Bild zeigt Scheine und Münzen, die Summe kommt ins Feld. In Euro (alles volle Euro) oder in Cent.
const zaehlen = (stuecke, e) => { const werte = e === '€' ? inEuro(stuecke) : stuecke, s = werte.reduce((a, b) => a + b, 0);
  return { form: 'zaehlen', zeile: [F(), E(e)], loesung: s, bild: geldBild(stuecke), p: { werte: [...werte].sort((a, b) => b - a), e, stueck: werte.length },
    fehler: [['stuecke_gezaehlt', werte.length]] }; };
// Euro und Cent zusammen: zwei Felder
const zaehlenEuroCent = (stuecke) => { const s = stuecke.reduce((a, b) => a + b, 0), eu = stuecke.filter((c) => c >= 100), ct = stuecke.filter((c) => c < 100);
  return { form: 'eurocent', zeile: [F(), E('€'), F('rest'), E('ct')], loesung: [Math.floor(s / 100), s % 100], felder: ['zahl', 'rest'], bild: geldBild(stuecke),
    p: { euro: inEuro(eu).sort((a, b) => b - a), cent: ct.sort((a, b) => b - a), e: Math.floor(s / 100), c: s % 100 },
    fehler: [['stuecke_gezaehlt', [eu.length, ct.length]]] }; };
// Wechseln: 10 € = 5 € + 2 € + ☐ €
const wechseln = (ganz, teile) => { const r = ganz - teile.reduce((a, b) => a + b, 0);
  return { form: 'wechseln', zeile: [N(ganz), GL, ...teile.flatMap((t, i) => [...(i ? [OP['+']] : []), N(t)]), OP['+'], F()], loesung: r,
    p: { ganz, teile, summe: ganz - r }, bild: geldBild([ganz * 100]), fehler: [] }; };
// Rückgeld: Das Bild zeigt, womit bezahlt wird; gerechnet wird Bezahlt minus Preis.
const rueckgeld = (bezahlt, preis, e) => ({ form: 'rueckgeld', zeile: [N(bezahlt), E(e), OP['−'], N(preis), E(e), GL, F()], loesung: bezahlt - preis,
  p: { bezahlt, preis, e }, bild: geldBild([e === '€' ? bezahlt * 100 : bezahlt]), fehler: [['preis_statt_rueckgeld', preis]] });

// ---------- Uhr (Entscheidung 106) ----------
// Das Bild zeigt eine Uhr mit Zeigern, die Uhrzeit wird getippt: volle Stunde als „☐ Uhr“, sonst „☐ : ☐“. Eine Uhr
// mit Zeigern unterscheidet nicht Vormittag und Nachmittag: 3 und 15 sind beide richtig.
const uhrBild = (h, m) => ({ typ: 'uhr', stunde: h, minute: m });
const naechste = (h) => (h % 12) + 1;
const uhrVoll = (h) => ({ form: 'voll', zeile: [F(), E('uhr')], loesung: h, bild: uhrBild(h, 0), p: { h }, uhr: true,
  fehler: [['zeiger_vertauscht', 12]] });
const uhrSpaeter = (h, d) => ({ form: 'spaeter', zeile: [{ zeichen: meldung('groessen.spaeter', { d }) }, F(), E('uhr')], loesung: ((h + d - 1) % 12) + 1, bild: uhrBild(h, 0),
  p: { h, d }, uhr: true, fehler: [['frueher_statt_spaeter', ((h - d + 11) % 12) + 1]] });
const uhrZeit = (h, m) => ({ form: m % 5 ? 'minute' : 'fuenf', zeile: [F(), { zeichen: meldung('zeichen.doppelpunkt') }, F('minute')], loesung: [h, m], felder: ['zahl', 'minute'],
  bild: uhrBild(h, m), p: { h, m, k: Math.floor(m / 5), r: m % 5, k5: Math.floor(m / 5) * 5 }, uhr: true,
  fehler: [...(m >= 30 ? [['stunde_zu_weit', [naechste(h), m]]] : []), ...(m % 5 === 0 && m > 0 ? [['zeiger_vertauscht', [m / 5, h * 5 % 60]]] : []), ['nur_zahl_abgelesen', [h, Math.floor(m / 5)]]] });

// ---------- die Arten ----------
const ARTEN = {
  geld: [
    { klasse: 1, max: 20, varianten: {
      zaehlen: () => mengen([1000, 500, 200, 100], [1, 2, 3, 3], 2, 5).filter((s) => s.reduce((a, b) => a + b, 0) <= 2000).map((s) => zaehlen(s, '€')),
      // Höchstens zwei Teile, sonst passt die Zeile nicht in eine Reihe
      wechseln: () => [[10, [5]], [10, [2, 2]], [10, [5, 2]], [10, [5, 1]], [10, [2, 1]], [20, [10]], [20, [10, 5]], [20, [10, 2]], [20, [5, 5]], [20, [10, 1]],
        [5, [2]], [5, [2, 2]], [5, [1, 1]], [5, [2, 1]], [2, [1]], [20, [5, 2]], [10, [2]], [20, [5]]].map(([g, t]) => wechseln(g, t)) } },
    { klasse: 2, max: 100, varianten: {
      cent: () => mengen([50, 20, 10, 5, 2, 1], [1, 2, 2, 1, 2, 2], 3, 6).filter((s) => s.reduce((a, b) => a + b, 0) <= 100).map((s) => zaehlen(s, 'ct')),
      euro_cent: () => mengen([1000, 500, 200, 100, 50, 20, 10, 5, 2, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 3, 5)
        .filter((s) => s.some((c) => c >= 100) && s.some((c) => c < 100) && s.reduce((a, b) => a + b, 0) <= 10000).map(zaehlenEuroCent) } },
    { klasse: 2, max: 100, varianten: {
      euro: () => [10, 20, 50].flatMap((b) => von(1, b - 1).filter((p) => b - p > 0 && (b === 50 ? p >= 21 : true)).map((p) => rueckgeld(b, p, '€'))),
      cent: () => von(5, 95, 5).map((p) => rueckgeld(100, p, 'ct')) } },
    { klasse: 3, max: 100000, varianten: {
      in_ct: () => [...von(2, 9), ...von(10, 90, 10), ...von(100, 900, 100)].map((n) => mal('€', 'ct', 100, n)),
      gemischt: () => von(1, 20).flatMap((n) => [5, 10, 25, 30, 45, 50, 75, 90, 99].map((r) => gemischt('€', 'ct', 100, n, r))),
      in_euro: () => [...von(2, 9), ...von(10, 90, 10), ...von(100, 900, 100)].map((q) => geteilt('€', 'ct', 100, q)) } },
  ],
  uhr: [
    { klasse: 1, max: 12, varianten: {
      voll: () => von(1, 12).map(uhrVoll),
      spaeter: () => von(1, 12).flatMap((h) => [1, 2, 3].map((d) => uhrSpaeter(h, d))) } },
    { klasse: 2, max: 60, varianten: {
      halb: () => von(1, 12).map((h) => uhrZeit(h, 30)),
      viertel: () => von(1, 12).flatMap((h) => [uhrZeit(h, 15), uhrZeit(h, 45)]) } },
    { klasse: 2, max: 60, varianten: {
      fuenf: () => von(1, 12).flatMap((h) => [5, 10, 20, 25, 35, 40, 50, 55].map((m) => uhrZeit(h, m))),
      minute: () => von(1, 12).flatMap((h) => von(1, 59).filter((m) => m % 5).map((m) => uhrZeit(h, m))) } },
  ],
  laengen: [
    { klasse: 1, max: 20, varianten: {
      plus: () => von(2, 12).flatMap((a) => von(2, 8).filter((b) => a + b <= 20).map((b) => rechnen('m', a, '+', b))),
      minus: () => von(5, 20).flatMap((a) => von(2, a - 1).map((b) => rechnen('m', a, '−', b))) } },
    { klasse: 2, max: 1000, varianten: {
      in_cm: () => von(2, 9).map((n) => mal('m', 'cm', 100, n)),
      gemischt: () => von(1, 4).flatMap((n) => von(5, 95, 5).map((r) => gemischt('m', 'cm', 100, n, r))),
      in_m: () => von(2, 9).map((q) => geteilt('m', 'cm', 100, q)) } },
    { klasse: 3, max: 10000, varianten: {
      dm: () => [...von(2, 9).map((n) => mal('m', 'dm', 10, n)), ...von(2, 9).map((n) => mal('dm', 'cm', 10, n)), ...von(2, 9).map((n) => mal('m', 'cm', 100, n))],
      km: () => [...von(2, 9).map((n) => mal('km', 'm', 1000, n)), ...von(1, 3).flatMap((n) => von(50, 950, 50).map((r) => gemischt('km', 'm', 1000, n, r)))] } },
    { klasse: 4, max: 100000, varianten: {
      mm: () => [...von(2, 9).map((n) => mal('cm', 'mm', 10, n)), ...von(1, 9).flatMap((n) => von(1, 9).map((r) => gemischt('cm', 'mm', 10, n, r)))],
      alle: () => [...von(2, 9).map((n) => mal('m', 'mm', 1000, n)), ...von(2, 9).map((n) => mal('dm', 'mm', 100, n)), ...von(2, 9).map((q) => geteilt('km', 'm', 1000, q))] } },
  ],
  massen: [
    { klasse: 2, max: 100, varianten: {
      waage: () => von(5, 30).flatMap((a) => von(3, 20).flatMap((b) => von(2, a + b - 2, 3).map((c) => waage(a, b, c)))) } },
    { klasse: 3, max: 10000, varianten: {
      in_g: () => von(2, 9).map((n) => mal('kg', 'g', 1000, n)),
      gemischt: () => von(1, 4).flatMap((n) => von(50, 950, 50).map((r) => gemischt('kg', 'g', 1000, n, r))),
      in_kg: () => von(2, 9).map((q) => geteilt('kg', 'g', 1000, q)) } },
    { klasse: 4, max: 100000, varianten: {
      in_kg: () => von(2, 9).map((n) => mal('t', 'kg', 1000, n)),
      gemischt: () => von(1, 5).flatMap((n) => von(100, 900, 100).map((r) => gemischt('t', 'kg', 1000, n, r))) } },
  ],
  hohlmasse: [
    { klasse: 4, max: 10000, varianten: {
      in_ml: () => [...von(2, 9).map((n) => mal('l', 'ml', 1000, n)), ...von(1, 3).flatMap((n) => von(100, 900, 50).map((r) => gemischt('l', 'ml', 1000, n, r)))],
      fuellen: () => [1, 2, 3].flatMap((li) => [100, 125, 200, 250, 500].filter((g) => (li * 1000) / g <= 30).map((g) => fuellen(li, g))) } },
    { klasse: 4, max: 10000, varianten: {
      in_ml: () => von(2, 9).flatMap((n) => [250, 500, 750].map((r) => gemischt('l', 'ml', 1000, n, r))),
      bruch: () => [[1, 2], [1, 4], [3, 4]].flatMap(([z, nn]) => von(1, 3).map((w) => bruch(z, nn, w, 'l', 'ml'))) } },
  ],
  komma: [
    { klasse: 4, max: 100000, varianten: {
      in_ct: () => von(1, 20).flatMap((e) => von(11, 99).filter((c) => c % 10).map((c) => komma('€', 'ct', 100, e, c, 2))),
      in_euro: () => von(1, 20).flatMap((e) => von(11, 99).filter((c) => c % 10).map((c) => kommaZurueck('€', 'ct', 100, e, c))) } },
    { klasse: 4, max: 100000, varianten: {
      meter: () => von(1, 9).flatMap((m) => [...von(1, 9), ...von(11, 99).filter((c) => c % 10)].map((c) => komma('m', 'cm', 100, m, c, 2))),
      kilogramm: () => von(1, 9).flatMap((k) => [125, 250, 375, 500, 625, 750, 875].map((g) => komma('kg', 'g', 1000, k, g, 3))) } },
  ],
  zeitspannen: [
    { klasse: 2, max: 24, varianten: {
      dauer: () => von(6, 18).flatMap((a) => von(a + 2, 22).map((b) => dauer(a, b))) } },
    { klasse: 3, max: 1000, varianten: {
      in_min: () => [...von(2, 5).map((n) => mal('h', 'min', 60, n)), ...von(1, 3).flatMap((n) => von(5, 55, 5).map((r) => gemischt('h', 'min', 60, n, r)))],
      zerlegen: () => von(65, 235, 5).filter((n) => n % 60).map((n) => zerlegen('h', 'min', 60, n)) } },
    { klasse: 4, max: 10000, varianten: {
      einheiten: () => [...von(2, 9).map((n) => mal('min', 's', 60, n)), ...von(2, 7).map((n) => mal('tag', 'h', 24, n)),
        ...von(2, 9).map((n) => mal('woche', 'tag', 7, n)), ...von(2, 5).map((n) => mal('jahr', 'monat', 12, n))],
      mitternacht: () => von(18, 23).flatMap((a) => von(1, 8).map((b) => dauer(a, b))) } },
  ],
  brueche: [
    { klasse: 3, max: 100, varianten: {
      haelfte: () => von(8, 100, 2).map((w) => bruch(1, 2, w)),
      viertel: () => von(8, 100, 4).flatMap((w) => [bruch(1, 4, w), bruch(3, 4, w)]) } },
    { klasse: 4, max: 10000, varianten: {
      groessen: () => [[1, 2], [1, 4], [3, 4]].flatMap(([z, nn]) => [bruch(z, nn, 1, 'h', 'min'), bruch(z, nn, 1, 'kg', 'g'), bruch(z, nn, 1, 'm', 'cm'),
        bruch(z, nn, 2, 'h', 'min'), bruch(z, nn, 2, 'kg', 'g'), bruch(z, nn, 1, 'l', 'ml')]) } },
    { klasse: 4, max: 1000, varianten: {
      vergleichen: () => { const B = [[1, 2], [1, 4], [3, 4], ...von(1, 9).map((z) => [z, 10])], l = [];
        for (const [z1, n1] of B) for (const [z2, n2] of B) if (z1 * n2 !== z2 * n1 && !(n1 === 10 && n2 === 10)) l.push(vergleich(z1, n1, z2, n2));
        return l; },
      zehntel: () => von(1, 9).flatMap((z) => [bruch(z, 10, 1, 'm', 'cm'), bruch(z, 10, 1, 'kg', 'g'), bruch(z, 10, 1, 'l', 'ml')]),
      von_zahl: () => von(2, 9).flatMap((z) => von(20, 500, 10).map((w) => bruch(z, 10, w))) } },
  ],
};
const schluessel = (l) => [l].flat().join(',');
const kennung = (a) => `${a.form} ${JSON.stringify(a.zeile.map((t) => t.zahl ?? t.zeichen ?? t.wort ?? null))}${a.bild ? ` ${JSON.stringify(a.bild)}` : ''}`;

// Hilfe 1 darf keine Zahl der Lösung nennen (außer 1, 10, 100, 1000): solche Aufgaben fallen weg.
function hilfe1Ok(modul, a) {
  const h = modul.rechenweg(a)[0];
  if (!h) return true;
  const text = sage(h).replace(/(\d) (?=\d{3}\b)/g, '$1');
  return ![a.loesung].flat().some((n) => ![1, 10, 100, 1000].includes(n) && new RegExp(`(^|[^\\d])${n}([^\\d]|$)`).test(text));
}

// Die Maschine nutzen auch andere Knoten (Daten, Kombinatorik): def sind ihre Stufen, ns der Anfang ihrer Texte.
// Eine Aufgabe kann ihre Anweisung selbst nennen (a.anweisung) und Hilfe 2 auslassen (a.ohneHilfe2).
export function baue(art, def = ARTEN[art], ns = 'groessen') {
  const stufen = def.map((s) => ({ klasse: s.klasse, max: s.max, varianten: Object.keys(s.varianten) }));
  const cache = new Map();
  const modul = {
    art, stufen,
    _alle(stufe, variante) {
      const k = `${stufe} ${variante}`;
      if (!cache.has(k)) {
        const liste = def[stufe - 1].varianten[variante]().map((a) => ({ ...a, art, stufe, variante }))
          .filter((a) => a.auswahl || a.raster || ([a.loesung].flat().every((n) => Number.isInteger(n) && n >= 0) && [a.loesung].flat()[0] >= 1));
        const gut = liste.filter((a) => hilfe1Ok(modul, a));
        // Beispiel nur, wo es etwas zeigt (Entscheidung 94): Rechnen mit gleichen Einheiten braucht keins.
        const b = gut[0].form === 'rechnen' ? null : gut[0];
        const liste2 = gut.filter((a) => a !== b), nach = new Map();
        for (const a of liste2) { const s = schluessel(a.loesung); if (!nach.has(s)) nach.set(s, []); nach.get(s).push(a); }
        cache.set(k, { beispiel: b, liste: liste2, nach, loesungen: [...nach.values()].map((xs) => xs[0].loesung) });
      }
      return cache.get(k);
    },
    loesungen(z, stufe, variante, n) {
      const liste = z.mische([...this._alle(stufe, variante).loesungen]), wiederholt = [];
      while (liste.length && liste.length + wiederholt.length < n) wiederholt.push(z.wahl(liste));
      return [...liste, ...wiederholt].slice(0, n);
    },
    aufgabe(z, l, stufe, variante) {
      const passend = this._alle(stufe, variante).nach.get(schluessel(l));
      return passend ? z.wahl(passend) : null;
    },
    istRichtig(a, antwort) {
      if (a.auswahl) return antwort === a.loesung;
      if (a.raster) return passt(a, antwort, a.loesung);   // Zeichenfeld (Entscheidung 112)
      // Uhr mit Zeigern: 3 und 15 Uhr sind dieselbe Stellung
      if (a.uhr) { const w = [antwort].flat().map(zahl), l = [a.loesung].flat();
        return w.length === l.length && w[0] >= 1 && w[0] <= 24 && w[0] % 12 === l[0] % 12 && w.slice(1).every((x, i) => x === l[i + 1]); }
      const werte = [antwort].flat().map(zahl), l = [a.loesung].flat();
      return werte.length === l.length && werte.every((w, i) => w === l[i]);
    },
    rechenweg(a) {
      return [1, 2, 3].map((i) => {
        // Hilfe 2 sagte nur die Aufgabe noch einmal („7 − 4 = ?“, Entscheidung 94)
        if (i === 2 && (a.ohneHilfe2 || ['rechnen', 'voll'].includes(a.form))) return null;
        return meldung(`${ns}.weg.${a.form}.${i}`, { ...a.p, l: a.loesung });
      });
    },
    fehler(a) {
      const h = (id) => meldung(`${ns}.fehler.${id}`), l = schluessel(a.loesung);
      if (a.auswahl) return a.fehler.filter(([, w]) => w !== a.loesung).map(([fa, w]) => ({ art: fa, wert: w, trifft: (y) => y === w, hinweis: h(fa) }));
      if (a.raster) return a.fehler.filter(([, w]) => !passt(a, w, a.loesung)).map(([fa, w]) => ({ art: fa, wert: w, trifft: (y) => passt(a, y, w), hinweis: h(fa) }));
      return a.fehler.filter(([, w]) => [w].flat().every((n) => Number.isInteger(n) && n >= 0) && schluessel(w) !== l)
        .map(([fa, w]) => ({ art: fa, wert: w, trifft: (y) => schluessel([y].flat().map(zahl)) === schluessel(w), hinweis: h(fa) }));
    },
    fallen(a) { return this.fehler(a).map((y) => y.art); },
    // Eine falsche Zeichnung lässt sich nicht als Zahl vormachen (Entscheidung 63 gilt nur für getippte Antworten)
    vormachen(a, fehler) { if (a.raster) return undefined; return this.fehler(a).find((y) => y.art === fehler)?.wert; },
    einfachste(stufe, variante) { return this._alle(stufe, variante).beispiel ?? null; },
    text(a) { return kennung(a); },
    darstellung(a) {
      const anweisung = { rechnen: 'rechnen', dauer: 'dauer', bruch: 'bruch', fuellen: 'fuellen', waage: 'waage', vergleich: 'vergleich', zaehlen: 'geld', eurocent: 'geld', wechseln: 'wechseln', rueckgeld: 'rueckgeld', voll: 'uhr', spaeter: 'spaeter', fuenf: 'uhr', minute: 'uhr' }[a.form] ?? 'umrechnen';
      const eingabe = a.raster ? { art: 'raster', felder: ['raster'], ...(a.linien ? { modus: 'linien' } : {}) } : a.auswahl
        ? { art: 'auswahl', felder: ['wahl'], optionen: a.optionen ? a.optionen.map((w) => ({ wert: w, text: meldung(`${ns}.wahl.${w}`) }))
          : ['<', '>'].map((w) => ({ wert: w, text: meldung(`zeichen.${w === '<' ? 'kleiner' : 'groesser'}`) })) }
        : { art: 'ziffern', felder: a.felder ?? ['zahl'] };
      return { anweisung: meldung(`${ns}.anweisung.${a.anweisung ?? anweisung}`), zeile: a.zeile, bild: a.bild ?? null, bildAlsHilfe: null, eingabe };
    },
  };
  return modul;
}

export const GROESSEN = ARTEN;
export const geldModul = baue('geld');
export const uhrModul = baue('uhr');
export const laengenModul = baue('laengen');
export const massenModul = baue('massen');
export const hohlmasseModul = baue('hohlmasse');
export const kommaModul = baue('komma');
export const zeitspannenModul = baue('zeitspannen');
export const bruecheModul = baue('brueche');
