// Alle Aufgabenarten, die schon ein Modul haben und sich spielen lassen (Entscheidung 69). Das Spiel bietet genau
// diese in der Stufenwahl an, die Karte zeigt nur bei ihnen den Knopf „Spielen“. Ein neuer Knoten kommt hierher,
// sobald er nach dem Leitfaden fertig ist, und seine Datei in die Liste in sw.js.
import { zahlenModul } from './knoten/zahlen.mjs';
import { zerlegenModul } from './knoten/zerlegen.mjs';

export const MODULE = { zahlen: zahlenModul, zerlegen: zerlegenModul };
export const SPIELBAR = Object.keys(MODULE);
