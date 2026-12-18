// Noten für eine Station (Entscheidung 115). Freiwillig: Die Eltern schalten sie je Kind ein (Kind.noten), ohne
// Einstellung gibt es keine Note. Die Note ändert nichts am Lernstand; der richtet sich weiter nach bewerteStation
// in src/hamburg.mjs.
//
// Punkte je Frage nach dem Versuch, mit dem das Kind sie gelöst hat:
//   beim ersten Versuch 1, beim zweiten ½, beim dritten ¼, nach drei Fehlversuchen 0.
// Gespeichert wird dafür nichts Neues: Der Versuch steht schon in hilfen (Zahl der Fehlversuche) der Frage.
// Die Note ist eine Schulnote von 1 bis 6 aus dem Anteil der Punkte, die erste Grenze, die erreicht ist, gilt.
export const PUNKTE = [1, 1 / 2, 1 / 4];
export const NOTEN = [[90, 1], [80, 2], [65, 3], [50, 4], [25, 5], [0, 6]];

// Punkte einer Frage. frage: { ergebnis, hilfen } wie im Datenmodell.
export const punkte = (frage) => (frage.ergebnis === 'falsch' ? 0 : PUNKTE[frage.hilfen] ?? 0);

// Note einer Station. fragen: die Fragen wie im Datenmodell (oder wie runde.antworten in app/ablauf.mjs).
// Liefert { punkte, von, prozent, note }.
export function note(fragen) {
  const summe = fragen.reduce((s, q) => s + punkte(q), 0), von = fragen.length;
  const prozent = von ? (summe / von) * 100 : 0;
  return { punkte: summe, von, prozent, note: NOTEN.find(([ab]) => prozent >= ab)[1] };
}
