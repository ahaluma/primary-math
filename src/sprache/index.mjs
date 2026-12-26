// Mehrsprachigkeit: Module liefern keine fertigen Sätze, sondern Meldungen { id, werte }.
// Erst beim Zeigen macht der Katalog der gewählten Sprache daraus Text. Fehlt eine id in einer Sprache,
// gilt Deutsch. Zahlen schreibt der Katalog selbst, weil sich Tausendertrennung und Zahlwörter je Sprache
// unterscheiden.
import { de } from './de.mjs';
import { en } from './en.mjs';
import { ne } from './ne.mjs';

export const kataloge = { de, en, ne };
export const STANDARD = 'de';
// Die Sprachen zur Auswahl, jede in ihrer eigenen Sprache benannt
export const SPRACHEN = { de: 'Deutsch', en: 'English', ne: 'नेपाली' };
export const istSprache = (x) => typeof x === 'string' && Object.hasOwn(kataloge, x);

export const meldung = (id, werte = {}) => ({ id, werte });
export const istMeldung = (x) => !!x && typeof x === 'object' && typeof x.id === 'string';

// Text zu einer Meldung. Ein String bleibt, wie er ist (ältere Module liefern noch Strings).
export function sage(x, sprache = STANDARD) {
  if (!istMeldung(x)) return x;
  const k = kataloge[sprache] ?? kataloge[STANDARD];
  const f = k.texte[x.id] ?? kataloge[STANDARD].texte[x.id];
  if (!f) throw new Error(`Kein Text für ${x.id}`);
  return f(x.werte, k);
}
