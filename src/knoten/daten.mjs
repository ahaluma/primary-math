// Knoten der Leitidee Daten und Zufall, die mit getippten Zahlen auskommen (Entscheidung 108): Daten erfassen und
// darstellen (`daten`) und Alle Möglichkeiten finden (`kombinatorik`). Beide laufen in der Maschine der Größen
// (baue in src/knoten/groessen.mjs), mit eigenen Texten (daten.*, kombi.*).
//
// Daten: Das Bild zeigt eine Strichliste (Klasse 1) oder ein Säulendiagramm mit Skala (Klasse 2 bis 4). Gefragt ist
// ein Wert, der Unterschied zweier Werte, die Summe oder (Klasse 4) wie viel mal so viel.
// Kombinatorik: eine kurze Geschichte in der Zeile, gezählt wird die Zahl der Möglichkeiten.

import { meldung } from '../sprache/index.mjs';
import { baue } from './groessen.mjs';

const zeichen = (k) => ({ zeichen: meldung(`zeichen.${k}`) });
const GL = zeichen('gleich'), MINUS = zeichen('minus'), PLUS = zeichen('plus'), GETEILT = zeichen('geteilt'), PFEIL = zeichen('pfeil');
const F = () => ({ feld: 'zahl' });
const von = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);

// ---------- Daten ----------
// Drei Sachgebiete mit je vier Dingen. Die Namen kommen aus dem Katalog (daten.ding.*).
const GEBIETE = { obst: ['apfel', 'birne', 'banane', 'kirsche'], tiere: ['hund', 'katze', 'hase', 'fisch'], farben: ['rot', 'blau', 'gruen', 'gelb'] };
const name = (d) => ({ zeichen: meldung(`daten.ding.${d}`) });
// Feste Datensätze aus einem einfachen Zufallsgenerator, damit dieselbe Aufgabe immer gleich aussieht
function datensaetze(anzahl, dinge, werte) {
  let s = 12345 + anzahl * 7 + werte.length;
  const r = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  const l = [];
  for (let i = 0; i < anzahl; i++) {
    const gebiet = Object.keys(GEBIETE)[i % 3], namen = GEBIETE[gebiet].slice(0, dinge);
    const w = namen.map(() => werte[r(werte.length)]);
    if (new Set(w).size === w.length) l.push({ namen, werte: w });
  }
  return l;
}
const bild = (d, art, schritt) => (art === 'strichliste'
  ? { typ: 'strichliste', zeilen: d.namen.map((n, i) => ({ name: meldung(`daten.ding.${n}`), n: d.werte[i] })) }
  : { typ: 'saeulen', schritt, oben: Math.ceil(Math.max(...d.werte) / schritt) * schritt, saeulen: d.namen.map((n, i) => ({ name: meldung(`daten.ding.${n}`), n: d.werte[i] })) });

function ablesen(d, i, art, schritt) {
  const n = d.werte[i], b = Math.floor(n / 5), r = n % 5;
  const aufLinie = art === 'saeulen' && n % schritt === 0, u = Math.floor(n / schritt) * schritt;
  return { form: art === 'strichliste' ? 'striche' : aufLinie ? 'linie' : 'mitte', zeile: [name(d.namen[i]), GL, F()], loesung: n,
    bild: bild(d, art, schritt), ohneHilfe2: aufLinie, anweisung: art === 'strichliste' ? 'striche' : 'ablesen',
    p: { n, b, r, u, o: u + schritt, buendel: Array(b).fill(5) }, fehler: art === 'strichliste' ? [['buendel_als_eins', b + r]] : [] };
}
function unterschied(d, i, j, art, schritt) {
  const [a, b] = [d.werte[i], d.werte[j]];
  return { form: 'unterschied', zeile: [name(d.namen[i]), MINUS, name(d.namen[j]), GL, F()], loesung: a - b, bild: bild(d, art, schritt),
    anweisung: 'unterschied', p: { a, b }, fehler: [['nur_einer', a]] };
}
function summe(d, art, schritt) {
  const s = d.werte.reduce((x, y) => x + y, 0), klein = Math.min(...d.werte);
  return { form: 'summe', zeile: [{ zeichen: meldung('daten.alle') }, GL, F()], loesung: s, bild: bild(d, art, schritt), anweisung: 'summe',
    p: { werte: d.werte }, fehler: [['einen_vergessen', s - klein]] };
}
function malSoViel(d, i, j, schritt) {
  const [a, b] = [d.werte[i], d.werte[j]];
  return { form: 'mal', zeile: [name(d.namen[i]), GETEILT, name(d.namen[j]), GL, F()], loesung: a / b, bild: bild(d, 'saeulen', schritt), anweisung: 'mal',
    p: { a, b }, fehler: [['unterschied_statt_mal', a - b]] };
}
// Alle Fragen zu einer Liste von Datensätzen
const alle = (saetze, frage) => saetze.flatMap((d) => frage(d));
const paare = (d) => d.werte.flatMap((a, i) => d.werte.map((b, j) => [i, j]).filter(([x, y]) => d.werte[x] > d.werte[y] && x !== y));

export const DATEN = [
  { klasse: 1, max: 20, varianten: {
    ablesen: () => alle(datensaetze(30, 3, von(2, 14)), (d) => d.werte.map((_, i) => ablesen(d, i, 'strichliste'))),
    unterschied: () => alle(datensaetze(30, 3, von(2, 14)), (d) => paare(d).map(([i, j]) => unterschied(d, i, j, 'strichliste'))) } },
  { klasse: 2, max: 100, varianten: {
    ablesen: () => alle(datensaetze(30, 4, von(10, 90, 10)), (d) => d.werte.map((_, i) => ablesen(d, i, 'saeulen', 10))),
    unterschied: () => alle(datensaetze(30, 4, von(10, 90, 10)), (d) => paare(d).map(([i, j]) => unterschied(d, i, j, 'saeulen', 10))),
    summe: () => alle(datensaetze(40, 3, von(10, 50, 10)), (d) => [summe(d, 'saeulen', 10)]) } },
  { klasse: 3, max: 1000, varianten: {
    ablesen: () => alle(datensaetze(30, 4, von(5, 95, 10)), (d) => d.werte.map((_, i) => ablesen(d, i, 'saeulen', 10))),
    unterschied: () => alle(datensaetze(30, 4, von(5, 95, 5)), (d) => paare(d).map(([i, j]) => unterschied(d, i, j, 'saeulen', 10))),
    summe: () => alle(datensaetze(40, 4, von(5, 95, 5)), (d) => [summe(d, 'saeulen', 10)]) } },
  { klasse: 4, max: 10000, varianten: {
    ablesen: () => alle(datensaetze(30, 4, von(50, 950, 100)), (d) => d.werte.map((_, i) => ablesen(d, i, 'saeulen', 100))),
    unterschied: () => alle(datensaetze(30, 4, von(50, 950, 50)), (d) => paare(d).map(([i, j]) => unterschied(d, i, j, 'saeulen', 100))),
    mal: () => alle(datensaetze(60, 4, [100, 200, 300, 400, 600, 800, 900]), (d) => paare(d).filter(([i, j]) => d.werte[i] % d.werte[j] === 0).map(([i, j]) => malSoViel(d, i, j, 100))) } },
];

// ---------- Kombinatorik ----------
const geschichte = (form, werte) => ({ wort: meldung(`kombi.text.${form}`, werte) });
const fak = (n) => (n <= 1 ? 1 : n * fak(n - 1));
// Jedes Teil mit jedem: Hosen und Pullis, Kugeln und Becher …
const DINGE = ['kleidung', 'eis', 'brot', 'weg'];
const kreuz = (a, b, wo) => ({ form: 'paare', zeile: [geschichte(`paare.${wo}`, { a, b }), PFEIL, F()], loesung: a * b, anweisung: 'zaehlen',
  p: { a, b, reihe: Array(a).fill(b) }, fehler: [['addiert', a + b]] });
const drei = (a, b, c) => ({ form: 'drei', zeile: [geschichte('drei', { a, b, c }), PFEIL, F()], loesung: a * b * c, anweisung: 'zaehlen',
  p: { a, b, c, ab: a * b }, fehler: [['addiert', a + b + c]] });
const reihe = (n, wo) => ({ form: 'reihe', zeile: [geschichte(`reihe.${wo}`, { n }), PFEIL, F()], loesung: fak(n), anweisung: 'zaehlen',
  p: { n, faktoren: von(1, n).reverse() }, fehler: [['nur_n', n]] });
const turm = (k, h, gleich, wo = 'turm') => ({ form: gleich ? 'turm_gleich' : 'turm', zeile: [geschichte(`${wo}${gleich ? '_gleich' : ''}`, { k, h }), PFEIL, F()],
  loesung: gleich ? k ** h : fak(k) / fak(k - h), anweisung: 'zaehlen', p: { k, h, faktoren: gleich ? Array(h).fill(k) : von(k - h + 1, k).reverse() },
  fehler: gleich ? [['ohne_wiederholung', fak(k) / fak(Math.max(0, k - h))]] : [['mit_wiederholung', k ** h]] });
const ziffern = (k, gleich, satz = [1, 3, 5, 7, 8]) => ({ form: gleich ? 'zahlen_gleich' : 'zahlen', zeile: [geschichte(gleich ? 'zahlen_gleich' : 'zahlen', { z: satz.slice(0, k) }), PFEIL, F()],
  loesung: gleich ? k * k : k * (k - 1), anweisung: 'zaehlen', p: { k, k1: gleich ? k : k - 1 }, fehler: gleich ? [['ohne_wiederholung', k * (k - 1)]] : [['mit_wiederholung', k * k]] });
const haende = (n) => ({ form: 'haende', zeile: [geschichte('haende', { n }), PFEIL, F()], loesung: (n * (n - 1)) / 2, anweisung: 'zaehlen',
  p: { n, n1: n - 1, doppelt: n * (n - 1) }, fehler: [['doppelt_gezaehlt', n * (n - 1)]] });
const sieger = (n) => ({ form: 'sieger', zeile: [geschichte('sieger', { n }), PFEIL, F()], loesung: n * (n - 1), anweisung: 'zaehlen',
  p: { n, n1: n - 1 }, fehler: [['ohne_reihenfolge', (n * (n - 1)) / 2]] });

export const KOMBINATORIK = [
  { klasse: 1, max: 20, varianten: {
    paare: () => DINGE.flatMap((wo) => [[2, 2], [2, 3], [3, 2], [3, 3], [2, 4], [3, 4], [2, 5], [3, 5]].map(([a, b]) => kreuz(a, b, wo))),
    tuerme: () => ['turm', 'kette'].flatMap((wo) => [turm(2, 2, true, wo), turm(3, 2, false, wo), turm(3, 2, true, wo), turm(2, 2, false, wo), turm(4, 2, false, wo)]) } },
  { klasse: 2, max: 100, varianten: {
    reihe: () => ['kinder', 'tiere', 'buecher', 'autos'].flatMap((wo) => [reihe(3, wo), reihe(2, wo)]),
    tuerme: () => ['turm', 'kette'].flatMap((wo) => [turm(2, 3, true, wo), turm(3, 3, false, wo), turm(4, 2, false, wo), turm(3, 2, true, wo), turm(4, 2, true, wo)]),
    paare: () => DINGE.flatMap((wo) => von(2, 5).flatMap((a) => von(2, 5).map((b) => kreuz(a, b, wo)))) } },
  { klasse: 3, max: 1000, varianten: {
    zahlen: () => [[1, 3, 5, 7, 8], [2, 4, 6, 8, 9]].flatMap((satz) => von(3, 5).flatMap((k) => [ziffern(k, false, satz), ziffern(k, true, satz)])),
    drei: () => von(2, 4).flatMap((a) => von(2, 4).flatMap((b) => von(2, 3).map((c) => drei(a, b, c)))),
    paare: () => DINGE.flatMap((wo) => von(3, 9).flatMap((a) => von(3, 9).map((b) => kreuz(a, b, wo)))) } },
  { klasse: 4, max: 1000, varianten: {
    haende: () => von(3, 12).map(haende),
    sieger: () => von(3, 12).map(sieger),
    reihe: () => ['kinder', 'tiere', 'buecher', 'autos'].flatMap((wo) => [reihe(4, wo), reihe(5, wo)]) } },
];

export const datenModul = baue('daten', DATEN, 'daten');
export const kombinatorikModul = baue('kombinatorik', KOMBINATORIK, 'kombi');
