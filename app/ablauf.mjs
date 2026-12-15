// Ablauf einer Station im Spiel, ohne Bildschirm: Fragen, Antworten, Hilfen und das Ergebnis.
// Die Oberfläche (app/spiel.mjs) zeigt nur, was hier entschieden wird. So lässt sich der Ablauf mit
// `npm test` prüfen.
//
// Hilfen (Entscheidungen 52 und 55): Jede Antwort wird sofort geprüft, das Kind gibt höchstens dreimal ab.
// Vor dem ersten Fehlversuch ist keine Hilfe zu sehen. Hilfen kommen nur durch Fehlversuche, es gibt keinen
// Knopf „Hilfe“.
//   1. falsche Antwort → Hilfe 1: der Weg, ohne Ergebnis. Erkennt das Spiel einen typischen Fehler, steht davor
//      ein gezielter Satz.
//   2. falsche Antwort → Hilfe 2: der erste Schritt mit den echten Zahlen, der letzte bleibt offen. Dazu das
//      Hilfebild, wo es eins gibt.
//   3. falsche Antwort → die Lösung: der kurze Rechenweg mit dem Ergebnis. Die Frage ist zu Ende und zählt als
//      'falsch'.
//
// Eine Frage endet so (siehe STATION in src/hamburg.mjs):
//   richtig ohne Hilfe          → 'ohne'
//   richtig nach Hilfe 1 oder 2 → 'mit'
//   dreimal falsch              → 'falsch'
import { zufall, station, beispiel as beispielVon } from '../src/stationen.mjs';
import { bewerteStation } from '../src/hamburg.mjs';
import { sage } from '../src/sprache/index.mjs';

export const VERSUCHE = 3;   // nach dem dritten Fehlversuch steht die Lösung

// hilfen: wie viele Hilfen zu sehen sind, immer gleich der Zahl der Fehlversuche (höchstens 2).
const neueFrage = () => ({ hilfen: 0, fehlversuche: 0, texte: [] });

export function neueRunde(modul, stufe, seed, sprache = 'de') {
  return { modul, stufe, sprache, fragen: station(modul, zufall(seed), stufe), nr: 0, ergebnisse: [], frage: neueFrage(), fertig: false, bewertung: null };
}

export const aktuelleFrage = (r) => (r.fertig ? null : r.fragen.at(r.nr));

// Eine Antwort ist vollständig, wenn jedes Feld eine Ziffer hat. Unvollständig zählt nicht als Versuch.
export const vollstaendig = (werte) => werte.length > 0 && werte.every((w) => String(w ?? '').trim() !== '');

// Die Antwort so, wie der Prüfer sie erwartet: ein Feld → Wert, mehrere Felder → Liste.
export const alsAntwort = (werte) => (werte.length === 1 ? werte.at(0) : [...werte]);

// Die drei Schritte des Rechenwegs als Text. Ältere Module mit zwei Schritten haben keinen Weg ohne Ergebnis.
function schritte(r, a) {
  const s = r.modul.rechenweg(a).map((x) => sage(x, r.sprache));
  return s.length >= 3 ? s : [null, ...s];
}

// Der gezielte Satz zum Denkfehler in dieser Antwort, falls einer erkannt wird und noch nicht dasteht.
function gezielt(r, a, antwort) {
  if (antwort === undefined) return null;
  const f = r.modul.fehler(a).find((x) => x.trifft(antwort));
  const text = f ? sage(f.hinweis, r.sprache) : null;
  return text && !r.frage.texte.some((t) => t.text === text) ? text : null;
}

// Nächste Hilfe nach einem Fehlversuch. Liefert die neuen Einträge [{ art, text }], art: gezielt oder hilfe.
function naechsteHilfe(r, antwort) {
  const { frage } = r, a = aktuelleFrage(r);
  const neu = [], satz = gezielt(r, a, antwort), [weg, erster] = schritte(r, a);
  if (satz) neu.push({ art: 'gezielt', text: satz });
  frage.hilfen += 1;
  const text = [weg, erster].at(frage.hilfen - 1);
  if (text) neu.push({ art: 'hilfe', text });
  frage.texte.push(...neu);
  return neu;
}

function abschliessen(r, ergebnis) {
  r.ergebnisse.push(ergebnis);
  r.nr += 1;
  r.frage = neueFrage();
  if (r.nr >= r.fragen.length) {
    r.fertig = true;
    r.bewertung = bewerteStation(r.ergebnisse, r.modul.antwortart);
  }
  return ergebnis;
}

// Das Kind gibt eine Antwort ab. Liefert { richtig, ergebnis }, { richtig: false, hilfen } (Frage bleibt)
// oder nach dem dritten Fehlversuch { richtig: false, ergebnis: 'falsch', loesung, loesungText }.
export function antworte(r, werte) {
  if (r.fertig) throw new Error('Die Station ist schon zu Ende');
  if (!vollstaendig(werte)) return { richtig: false, unvollstaendig: true };
  const a = aktuelleFrage(r), antwort = alsAntwort(werte), h = r.frage.hilfen;
  if (r.modul.istRichtig(a, antwort)) {
    return { richtig: true, ergebnis: abschliessen(r, h === 0 ? 'ohne' : 'mit') };
  }
  r.frage.fehlversuche += 1;
  if (r.frage.fehlversuche >= VERSUCHE) {
    const satz = gezielt(r, a, antwort), loesungText = schritte(r, a).at(2);
    return { richtig: false, ergebnis: abschliessen(r, 'falsch'), loesung: a.loesung, loesungText, gezielt: satz };
  }
  return { richtig: false, hilfen: naechsteHilfe(r, antwort) };
}

// Das Hilfebild kommt mit Hilfe 2: Dort reichen Zahlen allein oft nicht.
export const hilfebildZeigen = (r) => r.frage.hilfen >= 2;

// Beispiel zur Variante der aktuellen Frage: die einfachste Aufgabe, vorgerechnet. Zählt nie.
export function beispiel(r) {
  const a = aktuelleFrage(r);
  return a ? beispielVon(r.modul, r.stufe, a.variante, r.sprache) : null;
}

export const zaehle = (r) => ({
  ohne: r.ergebnisse.filter((x) => x === 'ohne').length,
  richtig: r.ergebnisse.filter((x) => x === 'ohne' || x === 'mit').length,
  fragen: r.fragen.length,
});
