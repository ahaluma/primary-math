// Alle Aufgabenarten, die schon ein Modul haben und sich spielen lassen (Entscheidung 69). Das Spiel bietet genau
// diese in der Stufenwahl an, die Karte zeigt nur bei ihnen den Knopf „Spielen“. Ein neuer Knoten kommt hierher,
// sobald er nach dem Leitfaden fertig ist, und seine Datei in die Liste in sw.js.
import { zahlenModul } from './knoten/zahlen.mjs';
import { zerlegenModul } from './knoten/zerlegen.mjs';
import { plusminusModul } from './knoten/plusminus.mjs';
import { beziehungenModul } from './knoten/beziehungen.mjs';
import { platzhalterModul } from './knoten/platzhalter.mjs';
import { verdoppelnModul } from './knoten/verdoppeln.mjs';
import { einmaleinsModul } from './knoten/einmaleins.mjs';
import { teilenModul } from './knoten/teilen.mjs';
import { grosseseinsModul } from './knoten/grosseseins.mjs';
import { halbschriftlichModul } from './knoten/halbschriftlich.mjs';
import { rechengesetzeModul } from './knoten/rechengesetze.mjs';
import { rundenModul } from './knoten/runden.mjs';
import { teilbarkeitModul } from './knoten/teilbarkeit.mjs';
import { schriftlichPlusModul, schriftlichMinusModul } from './knoten/schriftlich.mjs';
import { schriftlichMalModul, schriftlichGeteiltModul } from './knoten/schriftlichmal.mjs';
import { zahlenstrahlModul } from './knoten/zahlenstrahl.mjs';
import { mauernModul } from './knoten/mauern.mjs';
import { musterModul } from './knoten/muster.mjs';
import { datenModul, kombinatorikModul } from './knoten/daten.mjs';
import { sachModul } from './knoten/sach.mjs';
import { figurenModul, flaecheModul } from './knoten/geometrie.mjs';
import { lageModul, wuerfelbauModul, koerperModul, symmetrieModul, vergroessernModul } from './knoten/raum.mjs';
import { laengenModul, massenModul, hohlmasseModul, kommaModul, zeitspannenModul, bruecheModul, geldModul, uhrModul } from './knoten/groessen.mjs';

export const MODULE = { zahlen: zahlenModul, zerlegen: zerlegenModul, plusminus: plusminusModul, beziehungen: beziehungenModul, platzhalter: platzhalterModul, verdoppeln: verdoppelnModul, einmaleins: einmaleinsModul, teilen: teilenModul, grosseseins: grosseseinsModul, halbschriftlich: halbschriftlichModul, rechengesetze: rechengesetzeModul, runden: rundenModul, teilbarkeit: teilbarkeitModul, schriftlichPlus: schriftlichPlusModul, schriftlichMinus: schriftlichMinusModul,
  schriftlichMal: schriftlichMalModul, schriftlichGeteilt: schriftlichGeteiltModul, zahlenstrahl: zahlenstrahlModul,
  mauern: mauernModul, muster: musterModul,
  laengen: laengenModul, massen: massenModul, hohlmasse: hohlmasseModul, komma: kommaModul, zeitspannen: zeitspannenModul, brueche: bruecheModul,
  geld: geldModul, uhr: uhrModul, daten: datenModul, kombinatorik: kombinatorikModul, sach: sachModul,
  figuren: figurenModul, flaeche: flaecheModul,
  lage: lageModul, wuerfelbau: wuerfelbauModul, koerper: koerperModul, symmetrie: symmetrieModul, vergroessern: vergroessernModul };
export const SPIELBAR = Object.keys(MODULE);
