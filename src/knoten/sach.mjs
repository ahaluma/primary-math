// Knoten „Sachaufgaben“ (Art `sach`, Entscheidung 109). Läuft in der Maschine der Größen (baue in
// src/knoten/groessen.mjs) mit eigenen Texten (sach.*).
//
// Eine kurze Geschichte steht in der Zeile, getippt wird die Antwort. In Klasse 1 zeigt ein Zwanzigerfeld die
// Geschichte (blau, was da ist, dazu oder durchgestrichen weg). Die Hilfen sagen zuerst, welche Rechnung passt.
//   S1 (K1)  dazu, weg                 bis 20, mit Bild
//   S2 (K2)  dazu, weg, mehr, weniger  ein Schritt bis 100
//   S3 (K2)  mal, geteilt              je gleich viele, gerecht teilen
//   S4 (K3)  einkauf, seil             zwei Schritte mit Geld und Längen
//   S5 (K4)  ausflug, ueberfluessig    mehrere Schritte, eine Zahl wird nicht gebraucht

import { meldung } from '../sprache/index.mjs';
import { baue } from './groessen.mjs';

const PFEIL = { zeichen: meldung('zeichen.pfeil') }, F = () => ({ feld: 'zahl' });
const von = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const text = (id, werte) => ({ wort: meldung(`sach.text.${id}`, werte) });
const aufgabe = (form, wo, werte, loesung, fehler, bild = null) => ({ form, zeile: [text(`${form}.${wo}`, werte), PFEIL, F()], loesung, p: werte,
  anweisung: 'rechne', fehler, bild });

const dazu = (wo, a, b, mitBild) => aufgabe('dazu', wo, { a, b }, a + b, [['falsche_rechenart', Math.abs(a - b)]],
  mitBild ? { typ: 'zwanzigerfeld', da: a, dazu: b, leer: 20 - a - b } : null);
const weg = (wo, a, b, mitBild) => aufgabe('weg', wo, { a, b }, a - b, [['falsche_rechenart', a + b]],
  mitBild ? { typ: 'zwanzigerfeld', da: a - b, weg: b, leer: 20 - a } : null);
const mehr = (wo, a, b) => aufgabe('mehr', wo, { a, b }, a + b, [['falsche_rechenart', a - b]]);
const weniger = (wo, a, b) => aufgabe('weniger', wo, { a, b }, a - b, [['falsche_rechenart', a + b]]);
const mal = (wo, a, b) => aufgabe('mal', wo, { a, b }, a * b, [['plus_statt_mal', a + b]]);
const geteilt = (wo, a, n) => aufgabe('geteilt', wo, { a, n }, n / a, [['minus_statt_geteilt', n - a]]);
const einkauf = (wo, a, p, z) => aufgabe('einkauf', wo, { a, p, z, k: a * p }, z - a * p, [['nur_erster_schritt', a * p], ['nur_ein_stueck', z - p]]);
const seil = (wo, lang, a, s) => aufgabe('seil', wo, { lang, a, s, k: a * s }, lang - a * s, [['nur_erster_schritt', a * s], ['nur_ein_stueck', lang - s]]);
const ausflug = (wo, k, p, b) => aufgabe('ausflug', wo, { k, p, b, e: k * p }, k * p + b, [['nur_erster_schritt', k * p], ['nur_ein_stueck', p + b]]);
const ueberfluessig = (wo, x, a, b) => aufgabe('ueberfluessig', wo, { x, a, b }, a - b, [['ueberfluessig_genutzt', a - b - x]]);

const ORTE = { dazu: ['kinder', 'voegel', 'aepfel'], weg: ['voegel', 'kinder', 'kekse'], mehr: ['murmeln', 'karten'], weniger: ['murmeln', 'karten'],
  mal: ['tueten', 'reihen', 'teams'], geteilt: ['murmeln', 'kekse', 'stifte'] };

export const SACH = [
  { klasse: 1, max: 20, varianten: {
    dazu: () => ORTE.dazu.flatMap((wo) => von(2, 12).flatMap((a) => von(2, 8).filter((b) => a + b <= 20).map((b) => dazu(wo, a, b, true)))),
    weg: () => ORTE.weg.flatMap((wo) => von(5, 20).flatMap((a) => von(2, a - 2).map((b) => weg(wo, a, b, true)))) } },
  { klasse: 2, max: 100, varianten: {
    dazu: () => ORTE.dazu.flatMap((wo) => von(21, 79, 6).flatMap((a) => von(12, 39, 9).filter((b) => a + b <= 100).map((b) => dazu(wo, a, b)))),
    weg: () => ORTE.weg.flatMap((wo) => von(31, 99, 6).flatMap((a) => von(12, 29, 4).map((b) => weg(wo, a, b)))),
    mehr: () => ORTE.mehr.flatMap((wo) => von(21, 69, 4).flatMap((a) => von(11, 29, 6).map((b) => mehr(wo, a, b)))),
    weniger: () => ORTE.weniger.flatMap((wo) => von(41, 99, 4).flatMap((a) => von(11, 29, 6).map((b) => weniger(wo, a, b)))) } },
  { klasse: 2, max: 100, varianten: {
    mal: () => ORTE.mal.flatMap((wo) => von(2, 10).flatMap((a) => von(2, 10).map((b) => mal(wo, a, b)))),
    geteilt: () => ORTE.geteilt.flatMap((wo) => von(2, 10).flatMap((a) => von(2, 10).map((q) => geteilt(wo, a, a * q)))) } },
  { klasse: 3, max: 1000, varianten: {
    einkauf: () => ['hefte', 'stifte'].flatMap((wo) => von(2, 6).flatMap((a) => von(2, 9).flatMap((p) => [10, 20, 50].filter((z) => z > a * p).map((z) => einkauf(wo, a, p, z))))),
    seil: () => ['seil', 'stoff'].flatMap((wo) => [20, 50, 100].flatMap((lang) => von(2, 5).flatMap((a) => von(2, 9).filter((s) => a * s < lang).map((s) => seil(wo, lang, a, s))))) } },
  { klasse: 4, max: 10000, varianten: {
    ausflug: () => ['museum', 'zoo'].flatMap((wo) => von(18, 28, 2).flatMap((k) => von(3, 8).flatMap((p) => [90, 120, 150].map((b) => ausflug(wo, k, p, b))))),
    ueberfluessig: () => ['bus', 'kino'].flatMap((wo) => von(5, 15, 5).flatMap((x) => von(40, 90, 7).flatMap((a) => von(13, 35, 5).map((b) => ueberfluessig(wo, x, a, b))))) } },
];

export const sachModul = baue('sach', SACH, 'sach');
