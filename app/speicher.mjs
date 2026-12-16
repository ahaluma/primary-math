// Speichern auf dem Gerät (Entscheidungen 61 und 66): die Kinder und ihre Ereignisse als Speicherstand im localStorage.
// Nichts verlässt das Gerät. Das Format und die Prüfung beim Laden kommen aus src/datenmodell.mjs.
// ablage ist im Browser window.localStorage, im Test ein einfaches Objekt mit getItem und setItem.
import { speichern, laden, neuesKind, neuesEreignis, pruefeKind, lernstand, anpassung, heute, waehlbar } from '../src/datenmodell.mjs';
import { karte } from '../src/karte.mjs';
import { arten } from '../src/hamburg.mjs';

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

// Mehrere Kinder je Gerät (Entscheidung 66). Welches gerade spielt, steht unter einem eigenen Schlüssel: Es gehört
// zum Gerät, nicht zum Speicherstand, und kommt deshalb nicht in die Sicherung.
export const AKTIV = `${SCHLUESSEL}-kind`;

export const kinderVon = (s) => s.kinder;
export function kindVon(s, ablage) {
  const id = ablage?.getItem(AKTIV);
  return s.kinder.find((k) => k.id === id) ?? (s.kinder.length === 1 ? s.kinder.at(0) : null);
}
export const waehleKind = (ablage, id) => ablage.setItem(AKTIV, id);

// Ein Kind anlegen: Name, Klasse und Start (leicht, mittel, stark). Es spielt danach gleich.
export function legeKindAn(ablage, s, { name, klasse, start = 'mittel' }, tag) {
  const kind = neuesKind(name, klasse, { start, ...(tag ? { tag } : {}) });
  s.kinder.push(kind);
  sichere(ablage, s);
  waehleKind(ablage, kind.id);
  return kind;
}

// Ein Profil bearbeiten. Name und Start ändern nur das Profil; der Lernstand wird mit dem neuen Start
// nachgerechnet. Eine neue Klasse wird als Ereignis 'klasse' gespeichert, damit der Lernstand nachvollziehbar bleibt.
export function aendereKind(ablage, s, id, { name, start, klasse }, tag) {
  const i = s.kinder.findIndex((k) => k.id === id);
  if (i < 0) throw new Error('Kind gibt es nicht');
  const neu = { ...s.kinder[i], ...(name !== undefined ? { name: String(name).trim() } : {}), ...(start !== undefined ? { start } : {}) };
  const fehler = pruefeKind(neu);
  if (fehler.length) throw new Error(fehler.join('; '));
  s.kinder[i] = neu;
  if (klasse !== undefined && klasse !== lernstand(neu, s.ereignisse).klasse)
    s.ereignisse.push(neuesEreignis(neu, 'klasse', { klasse }, tag ? { tag } : {}));
  sichere(ablage, s);
  return neu;
}

// Ein Kind mit allen seinen Stationen löschen.
export function loescheKind(ablage, s, id) {
  s.kinder = s.kinder.filter((k) => k.id !== id);
  s.ereignisse = s.ereignisse.filter((e) => e.kind !== id);
  sichere(ablage, s);
  if (ablage.getItem(AKTIV) === id) ablage.setItem(AKTIV, '');
}

// Sicherung als Datei: der Speicherstand als Text. Laden prüft alles, bevor etwas übernommen wird; bei einem
// Fehler bleibt alles, wie es war.
export const sicherung = (s) => speichern(s.kinder, s.ereignisse);

// Erinnerung an die Sicherung (Entscheidung 67). Unter SICHERUNG steht, wann zuletzt gesichert wurde und wie viele
// Stationen es da gab. Fällig ist sie, wenn seitdem ERINNERN.stationen neue Stationen dazukamen und
// ERINNERN.tage vergangen sind. Ohne jede Sicherung zählt jede Station als neu.
export const SICHERUNG = `${SCHLUESSEL}-sicherung`;
export const ERINNERN = { stationen: 10, tage: 7 };
const stationenIn = (s) => s.ereignisse.filter((e) => e.typ === 'station').length;
export function merkeSicherung(ablage, s, tag = heute()) {
  ablage.setItem(SICHERUNG, JSON.stringify({ tag, stationen: stationenIn(s) }));
}
export function sicherungFaellig(ablage, s, tag = heute()) {
  let zuletzt = null;
  try { zuletzt = JSON.parse(ablage.getItem(SICHERUNG) ?? 'null'); } catch { zuletzt = null; }
  const neu = Math.max(0, stationenIn(s) - (zuletzt?.stationen ?? 0));
  const tage = zuletzt?.tag ? Math.round((Date.parse(tag) - Date.parse(zuletzt.tag)) / 86400000) : Infinity;
  return { faellig: neu >= ERINNERN.stationen && tage >= ERINNERN.tage, neu, zuletzt: zuletzt?.tag ?? null };
}
export const dateiname = (tag = heute()) => `primary-math-${tag}.json`;
export function ladeSicherung(ablage, s, text) {
  const neu = laden(text);
  if (!neu.ok) return neu;
  s.kinder = neu.kinder;
  s.ereignisse = neu.ereignisse;
  sichere(ablage, s);
  if (!s.kinder.some((k) => k.id === ablage.getItem(AKTIV))) ablage.setItem(AKTIV, '');
  merkeSicherung(ablage, s);
  return { ok: true, kinder: s.kinder.length, ereignisse: s.ereignisse.length };
}

// Eine fertige Station (alsStation in app/ablauf.mjs) wird als Ereignis angehängt und sofort gespeichert.
export function merkeStation(ablage, s, kind, daten) {
  s.ereignisse.push(neuesEreignis(kind, 'station', daten));
  sichere(ablage, s);
}

// Was das Spiel aus dem Gespeicherten liest: die höchste gekonnte Stufe der Art und die Anpassung je Stufe.
export const gekonnteStufe = (s, kind, art) => lernstand(kind, s.ereignisse).stand.get(art) ?? 0;
export const anpassungFuer = (s, kind, art, stufe) => anpassung(kind, s.ereignisse, art, stufe);

// Was die Stufenwahl zeigt (Entscheidung 78). Die Abhängigkeiten aus dem Wald gelten auch hier: Spielen darf das
// Kind nur gekonnte Stufen (zum Wiederholen) und die Stufen der Front. spielbar: Arten mit Modul (src/module.mjs).
// Liefert { arten, art, stufen }:
//   arten   die spielbaren Arten, deren Knoten offen ist (eine Stufe gekonnt oder Stufe 1 in der Front)
//   art     die gewünschte Art, wenn sie offen ist, sonst die erste offene
//   stufen  [{ stufe, klasse, gekonnt, waehlbar, naechste, fehlt, abKlasse }] für diese Art. naechste: die erste
//           nicht gekonnte Stufe. fehlt und abKlasse nur bei ihr, wenn sie gesperrt ist (wie auf der Karte).
export function stufenwahl(s, kind, spielbar, gewuenscht) {
  const ls = lernstand(kind, s.ereignisse), k = karte(kind, s.ereignisse, { spielbar });
  const offen = (a) => (ls.stand.get(a) ?? 0) > 0 || waehlbar(ls.stand, ls.klasse, a, 1);
  const liste = spielbar.filter(offen);
  const art = liste.includes(gewuenscht) ? gewuenscht : liste.at(0) ?? gewuenscht;
  const gekonnt = Math.min(ls.stand.get(art) ?? 0, arten[art].stufen.length), x = k.knoten.find((n) => n.art === art);
  const stufen = arten[art].stufen.map((e, i) => {
    const stufe = i + 1, frei = waehlbar(ls.stand, ls.klasse, art, stufe), naechste = stufe === gekonnt + 1;
    return { stufe, klasse: e.klasse, gekonnt: stufe <= gekonnt, waehlbar: frei, naechste,
      fehlt: naechste && !frei ? x.fehlt : [], abKlasse: naechste && !frei ? x.abKlasse : null };
  });
  return { arten: liste, art, stufen };
}
