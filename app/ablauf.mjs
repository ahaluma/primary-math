// Ablauf einer Station im Spiel, ohne Bildschirm: Fragen, Antworten, Hilfen und das Ergebnis.
// Die Oberfläche (app/spiel.mjs) zeigt nur, was hier entschieden wird. So lässt sich der Ablauf mit
// `npm test` prüfen.
//
// Eine Frage endet so (siehe STATION in src/hamburg.mjs):
//   richtig beim ersten Versuch ohne Hilfe          → 'ohne'
//   richtig nach Hilfe 1 oder 2                      → 'mit'
//   richtig erst nach Hilfe 3 (ganzer Weg gezeigt)   → 'loesung'
//   falsch, nachdem der ganze Weg schon da war       → 'falsch'
// Jede falsche Antwort bringt die nächste Hilfe. Hilfe 1 ist der Hinweis zum erkannten Denkfehler; wird keiner
// erkannt, kommt gleich Hilfe 2, der erste Schritt. Ab Hilfe 1 ist auch das Hilfebild da.
import { zufall, station, beispiel as beispielVon } from '../src/stationen.mjs';
import { bewerteStation } from '../src/hamburg.mjs';
import { sage } from '../src/sprache/index.mjs';

export const LETZTE_HILFE = 3;

const neueFrage = () => ({ hilfen: 0, texte: [] });

export function neueRunde(modul, stufe, seed, sprache = 'de') {
  return { modul, stufe, sprache, fragen: station(modul, zufall(seed), stufe), nr: 0, ergebnisse: [], frage: neueFrage(), fertig: false, bewertung: null };
}

export const aktuelleFrage = (r) => (r.fertig ? null : r.fragen.at(r.nr));

// Eine Antwort ist vollständig, wenn jedes Feld eine Ziffer hat. Unvollständig zählt nicht als Versuch.
export const vollstaendig = (werte) => werte.length > 0 && werte.every((w) => String(w ?? '').trim() !== '');

// Die Antwort so, wie der Prüfer sie erwartet: ein Feld → Wert, mehrere Felder → Liste.
export const alsAntwort = (werte) => (werte.length === 1 ? werte.at(0) : [...werte]);

// Nächste Hilfe für die aktuelle Frage. `antwort` ist die falsche Antwort, falls es eine gab.
function naechsteHilfe(r, antwort) {
  const { modul, sprache, frage } = r, a = aktuelleFrage(r);
  if (frage.hilfen >= LETZTE_HILFE) return null;
  let stufe = frage.hilfen + 1;
  if (stufe === 1) {
    const f = antwort === undefined ? null : modul.fehler(a).find((x) => x.trifft(antwort));
    if (f) { frage.hilfen = 1; frage.texte.push(sage(f.hinweis, sprache)); return frage.texte.at(-1); }
    stufe = 2;   // kein Denkfehler erkannt: gleich der erste Schritt
  }
  const schritte = modul.rechenweg(a).map((x) => sage(x, sprache));
  frage.hilfen = stufe;
  // Hilfe 3 ergänzt Hilfe 2 um die restlichen Schritte; zusammen stehen alle Schritte bis zur Lösung da.
  frage.texte.push(stufe === 2 ? schritte.at(0) : schritte.slice(1).join('\n'));
  return frage.texte.at(-1);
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

// Das Kind gibt eine Antwort ab. Liefert { richtig, ergebnis } oder { richtig: false, hilfe } (Frage bleibt).
export function antworte(r, werte) {
  if (r.fertig) throw new Error('Die Station ist schon zu Ende');
  if (!vollstaendig(werte)) return { richtig: false, unvollstaendig: true };
  const a = aktuelleFrage(r), antwort = alsAntwort(werte), h = r.frage.hilfen;
  if (r.modul.istRichtig(a, antwort)) {
    return { richtig: true, ergebnis: abschliessen(r, h === 0 ? 'ohne' : h >= LETZTE_HILFE ? 'loesung' : 'mit') };
  }
  if (h >= LETZTE_HILFE) return { richtig: false, ergebnis: abschliessen(r, 'falsch'), loesung: a.loesung };
  return { richtig: false, hilfe: naechsteHilfe(r, antwort) };
}

// Das Kind tippt auf „Hilfe“, ohne zu antworten.
export const hilfeHolen = (r) => (r.fertig ? null : naechsteHilfe(r));

// Das Hilfebild zeigt sich ab der ersten Hilfe.
export const hilfebildZeigen = (r) => r.frage.hilfen >= 1;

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
