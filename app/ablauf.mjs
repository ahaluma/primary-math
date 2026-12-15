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
import { zufall, station, pruefe, hilfeTeile, beispiel as beispielVon } from '../src/stationen.mjs';
import { sage, meldung } from '../src/sprache/index.mjs';
import { bewerteStation } from '../src/hamburg.mjs';

export const VERSUCHE = 3;   // nach dem dritten Fehlversuch steht die Lösung

// Hilfe 1 und Hilfe 2 dürfen leer sein (Entscheidung 58). Was das Kind dann sieht, steht hier an einer Stelle:
// null heißt, es kommt kein Text dazu (nur „Noch nicht“ und, wenn erkannt, der gezielte Satz); eine Meldungs-id
// zeigt stattdessen diesen Satz. Das Hilfebild kommt mit dem zweiten Fehlversuch auch ohne Text zu Hilfe 2.
export const LEERE_HILFE = null;

// hilfen: wie viele Hilfen zu sehen sind, immer gleich der Zahl der Fehlversuche (höchstens 2).
// fehler: die erkannten Denkfehler der Fehlversuche. seit: wann die Frage erschienen ist.
// falsche: die falschen Eingaben, so wie sie gespeichert werden (Entscheidung 62).
const neueFrage = (uhr) => ({ hilfen: 0, fehlversuche: 0, texte: [], fehler: [], falsche: [], seit: uhr() });

// anpassung: { gewichte, fallen, auffrischen } aus den gespeicherten Antworten (anpassung in src/datenmodell.mjs), damit die
// Station mehr von dem bringt, was beim Kind hakt (Entscheidung 61). uhr liefert Millisekunden, im Test fest.
export function neueRunde(modul, stufe, seed, sprache = 'de', { anpassung, uhr = Date.now } = {}) {
  return { modul, stufe, seed, sprache, uhr, fragen: station(modul, zufall(seed), stufe, 10, anpassung), nr: 0,
    ergebnisse: [], antworten: [], frage: neueFrage(uhr), fertig: false, bewertung: null };
}

export const aktuelleFrage = (r) => (r.fertig ? null : r.fragen.at(r.nr));

// Eine Antwort ist vollständig, wenn jedes Feld eine Ziffer hat. Unvollständig zählt nicht als Versuch.
export const vollstaendig = (werte) => werte.length > 0 && werte.every((w) => String(w ?? '').trim() !== '');

// Die Antwort so, wie der Prüfer sie erwartet: ein Feld → Wert, mehrere Felder → Liste.
export const alsAntwort = (werte) => (werte.length === 1 ? werte.at(0) : [...werte]);

// Hilfe n mit dem gezielten Satz zu dieser Antwort. Die Hilfen stellt hilfeTeile in src/stationen.mjs zusammen,
// hier wird nur verhindert, dass ein gezielter Satz zweimal dasteht.
function teile(r, a, n, antwort) {
  const { gezielt, text } = hilfeTeile(r.modul, a, n, { antwort, sprache: r.sprache });
  return { gezielt: gezielt && !r.frage.texte.some((t) => t.text === gezielt) ? gezielt : null, text };
}

// Nächste Hilfe nach einem Fehlversuch. Liefert die neuen Einträge [{ art, text, n? }], art: gezielt oder hilfe,
// n ist die Nummer der Hilfe (1 oder 2), auch wenn die andere leer war.
function naechsteHilfe(r, antwort) {
  const { frage } = r, a = aktuelleFrage(r), neu = [];
  frage.hilfen += 1;
  const { gezielt, text } = teile(r, a, frage.hilfen, antwort);
  const ersatz = !text && LEERE_HILFE ? sage(meldung(LEERE_HILFE), r.sprache) : null;
  if (gezielt) neu.push({ art: 'gezielt', text: gezielt });
  if (text || ersatz) neu.push({ art: 'hilfe', n: frage.hilfen, text: text ?? ersatz });
  frage.texte.push(...neu);
  return neu;
}

// Was über die Antwort gespeichert wird (Frage im Datenmodell, Entscheidung 61).
function abschliessen(r, ergebnis) {
  const { frage } = r, a = aktuelleFrage(r), falle = r.modul.fallen?.(a) ?? [];
  r.ergebnisse.push(ergebnis);
  r.antworten.push({ ergebnis, hilfen: frage.fehlversuche, variante: a.variante,
    ...(frage.fehler.length ? { fehler: frage.fehler } : {}), sekunden: Math.max(0, Math.round((r.uhr() - frage.seit) / 1000)),
    ...(falle.length ? { falle } : {}), ...(frage.falsche.length ? { antworten: frage.falsche } : {}),
    ...(a.vorgemacht !== undefined ? { vorgemacht: true } : {}) });
  r.nr += 1;
  r.frage = neueFrage(r.uhr);
  if (r.nr >= r.fragen.length) {
    r.fertig = true;
    r.bewertung = bewerteStation(r.ergebnisse);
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
  r.frage.falsche.push(werte.map((w) => String(w).trim()).join(',').slice(0, 40));
  const { fehler } = pruefe(r.modul, a, antwort);
  if (fehler !== 'unbekannt' && !r.frage.fehler.includes(fehler)) r.frage.fehler.push(fehler);
  if (r.frage.fehlversuche >= VERSUCHE) {
    const { gezielt, text } = teile(r, a, 3, antwort);
    return { richtig: false, ergebnis: abschliessen(r, 'falsch'), loesung: a.loesung, loesungText: text, gezielt };
  }
  return { richtig: false, hilfen: naechsteHilfe(r, antwort) };
}

// Die Frage steht jetzt auf dem Bildschirm, nach einem Beispiel oder der Pause nach „Richtig!“: Ab hier läuft
// die Zeit, die gespeichert wird.
export function frageGezeigt(r) { if (!r.fertig) r.frage.seit = r.uhr(); }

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

// Die fertige Station als Daten für ein Ereignis 'station' (neuesEreignis in src/datenmodell.mjs).
export function alsStation(r) {
  if (!r.fertig) throw new Error('Die Station ist noch nicht zu Ende');
  return { art: r.modul.art, stufe: r.stufe, seed: r.seed, fragen: r.antworten };
}
