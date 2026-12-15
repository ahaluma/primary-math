// Speichern auf dem Gerät (Entscheidung 61): ein Kind und seine Ereignisse als Speicherstand im localStorage.
// Nichts verlässt das Gerät. Das Format und die Prüfung beim Laden kommen aus src/datenmodell.mjs.
// ablage ist im Browser window.localStorage, im Test ein einfaches Objekt mit getItem und setItem.
import { speichern, laden, neuesKind, neuesEreignis, lernstand, anpassung } from '../src/datenmodell.mjs';

export const SCHLUESSEL = 'primary-math';

// Liest den Speicherstand. Fehlt er oder ist er kaputt, beginnt das Spiel leer; ein kaputter Stand wird unter
// einem zweiten Schlüssel aufgehoben, damit nichts verloren geht.
export function oeffne(ablage) {
  const json = ablage.getItem(SCHLUESSEL);
  if (json === null) return { kinder: [], ereignisse: [] };
  const s = laden(json);
  if (s.ok) return { kinder: s.kinder, ereignisse: s.ereignisse };
  ablage.setItem(`${SCHLUESSEL}-kaputt`, json);
  return { kinder: [], ereignisse: [] };
}

const sichere = (ablage, s) => ablage.setItem(SCHLUESSEL, speichern(s.kinder, s.ereignisse));

// Bisher gibt es ein Kind je Gerät: Es wird beim ersten Start mit seiner Klasse angelegt.
export const kindVon = (s) => s.kinder.at(0) ?? null;

export function legeKindAn(ablage, s, klasse) {
  s.kinder = [neuesKind('Kind', klasse)];
  sichere(ablage, s);
  return s.kinder.at(0);
}

// Eine fertige Station (alsStation in app/ablauf.mjs) wird als Ereignis angehängt und sofort gespeichert.
export function merkeStation(ablage, s, kind, daten) {
  s.ereignisse.push(neuesEreignis(kind, 'station', daten));
  sichere(ablage, s);
}

// Was das Spiel aus dem Gespeicherten liest: die höchste gekonnte Stufe der Art und die Anpassung je Stufe.
export const gekonnteStufe = (s, kind, art) => lernstand(kind, s.ereignisse).stand.get(art) ?? 0;
export const anpassungFuer = (s, kind, art, stufe) => anpassung(kind, s.ereignisse, art, stufe);
