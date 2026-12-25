// Speichern auf dem Gerät (Entscheidungen 61 und 66): die Kinder und ihre Ereignisse als Speicherstand im localStorage.
// Nichts verlässt das Gerät. Das Format und die Prüfung beim Laden kommen aus src/datenmodell.mjs.
// ablage ist im Browser window.localStorage, im Test ein einfaches Objekt mit getItem und setItem.
import { speichern, laden, neuesKind, neuesEreignis, pruefeKind, lernstand, anpassung, heute, waehlbar, kuerzen, heuteDran } from '../src/datenmodell.mjs';
import { karte } from '../src/karte.mjs';
import { arten, sterne, LEITIDEEN } from '../src/hamburg.mjs';
import { istSprache, STANDARD } from '../src/sprache/index.mjs';

export const SCHLUESSEL = 'primary-math';

// Liest den Speicherstand. Fehlt er, beginnt das Spiel leer. Einzelne ungültige Einträge werden übersprungen
// (laden in src/datenmodell.mjs, Entscheidung 83); ist der Stand als Ganzes nicht lesbar, beginnt das Spiel leer.
// In beiden Fällen wird der alte Text unter einem zweiten Schlüssel aufgehoben, damit nichts verloren geht, und der
// Stand trägt einen Hinweis für die Elternseite: verworfen (Anzahl übersprungener Einträge) oder kaputt.
// Diese Hinweise und ungespeichert (unten) gehören zur laufenden Sitzung und werden nie gespeichert.
export const KAPUTT = `${SCHLUESSEL}-kaputt`;
const hebeAuf = (ablage, json) => { try { ablage.setItem(KAPUTT, json); } catch { /* voll: Dann bleibt nur der Hinweis. */ } };
export function oeffne(ablage) {
  const json = ablage.getItem(SCHLUESSEL);
  if (json === null) return { kinder: [], ereignisse: [] };
  const s = laden(json);
  if (s.ok && !s.verworfen) return { kinder: s.kinder, ereignisse: s.ereignisse };
  hebeAuf(ablage, json);
  if (s.ok) return { kinder: s.kinder, ereignisse: s.ereignisse, verworfen: s.verworfen };
  return { kinder: [], ereignisse: [], kaputt: true };
}

// Schreibt den Stand auf das Gerät. Liefert, ob es geklappt hat. Ist der Speicher voll oder gesperrt, wirft der
// Browser; das Spiel läuft dann weiter, und s.ungespeichert sagt Spiel und Elternseite, dass der Stand nur noch
// im Arbeitsspeicher liegt (Entscheidung 82). Der nächste Versuch, der klappt, nimmt den Hinweis wieder weg.
function sichere(ablage, s) {
  try {
    ablage.setItem(SCHLUESSEL, speichern(s.kinder, s.ereignisse));
    s.ungespeichert = false;
  } catch {
    s.ungespeichert = true;
  }
  return !s.ungespeichert;
}
// Was die Ablage daneben festhält (gewähltes Kind, letzte Sicherung), ist nie wichtiger als das Spiel.
const merke = (ablage, schluessel, wert) => { try { ablage.setItem(schluessel, wert); } catch { /* voll oder gesperrt */ } };

// Mehrere Kinder je Gerät (Entscheidung 66). Welches gerade spielt, steht unter einem eigenen Schlüssel: Es gehört
// zum Gerät, nicht zum Speicherstand, und kommt deshalb nicht in die Sicherung.
export const AKTIV = `${SCHLUESSEL}-kind`;

export const kinderVon = (s) => s.kinder;
export function kindVon(s, ablage) {
  const id = ablage?.getItem(AKTIV);
  return s.kinder.find((k) => k.id === id) ?? (s.kinder.length === 1 ? s.kinder.at(0) : null);
}
export const waehleKind = (ablage, id) => merke(ablage, AKTIV, id);

// Sprache (Entscheidung 118). Die Sprache des Geräts gehört wie das gewählte Kind nicht in die Sicherung. Sie gilt für
// Startseite und Elternseite und für jedes Kind ohne eigene Sprache im Profil. Ohne Wahl: Wer schon Kinder auf dem
// Gerät hat, bleibt bei Deutsch, sonst entscheidet die Sprache des Browsers.
export const SPRACHWAHL = `${SCHLUESSEL}-sprache`;
export function geraeteSprache(s, ablage, browser = []) {
  const gewaehlt = ablage.getItem(SPRACHWAHL);
  if (istSprache(gewaehlt)) return gewaehlt;
  if (s.kinder.length || s.kaputt) return STANDARD;
  return browser.map((b) => String(b).toLowerCase().split('-')[0]).find(istSprache) ?? STANDARD;
}
export const waehleSprache = (ablage, sprache) => { if (istSprache(sprache)) merke(ablage, SPRACHWAHL, sprache); };
export const spracheVon = (kind, geraet) => (istSprache(kind?.sprache) ? kind.sprache : geraet);

// Ein Kind anlegen: Name, Klasse, Start (leicht, mittel, stark), ob es Noten bekommt (Standard: nein,
// Entscheidung 115) und seine Sprache (Standard: die des Geräts). Es spielt danach gleich.
export function legeKindAn(ablage, s, { name, klasse, start = 'mittel', noten = false, sprache }, tag) {
  const kind = { ...neuesKind(name, klasse, { start, ...(tag ? { tag } : {}) }), ...(noten ? { noten: true } : {}), ...(sprache ? { sprache } : {}) };
  s.kinder.push(kind);
  sichere(ablage, s);
  waehleKind(ablage, kind.id);
  return kind;
}

// Ein Profil bearbeiten. Name, Start, Noten und Sprache ändern nur das Profil; der Lernstand wird mit dem neuen Start
// nachgerechnet. Eine neue Klasse wird als Ereignis 'klasse' gespeichert, damit der Lernstand nachvollziehbar bleibt.
// Noten aus: Das Feld fällt weg, wie bei einem Kind, das nie Noten hatte. Sprache '' heißt: wie auf dem Gerät.
export function aendereKind(ablage, s, id, { name, start, klasse, noten, sprache }, tag) {
  const i = s.kinder.findIndex((k) => k.id === id);
  if (i < 0) throw new Error('Kind gibt es nicht');
  const { noten: bisher, sprache: bisherSprache, ...rest } = s.kinder[i], mitNoten = noten === undefined ? bisher : noten || undefined;
  const eigeneSprache = sprache === undefined ? bisherSprache : sprache || undefined;
  const neu = { ...rest, ...(mitNoten ? { noten: true } : {}), ...(eigeneSprache ? { sprache: eigeneSprache } : {}), ...(name !== undefined ? { name: String(name).trim() } : {}), ...(start !== undefined ? { start } : {}) };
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
  if (ablage.getItem(AKTIV) === id) merke(ablage, AKTIV, '');
}

// Sicherung als Datei: der Speicherstand als Text. Laden prüft alles, bevor etwas übernommen wird; bei einem
// Fehler bleibt alles, wie es war.
export const sicherung = (s) => speichern(s.kinder, s.ereignisse);

// Erinnerung an die Sicherung (Entscheidung 67). Unter SICHERUNG steht, wann zuletzt gesichert wurde und wie viele
// Stationen es da gab. Fällig ist sie, wenn seitdem ERINNERN.stationen neue Stationen dazukamen und
// ERINNERN.tage vergangen sind. Ohne jede Sicherung zählt jede Station als neu.
export const SICHERUNG = `${SCHLUESSEL}-sicherung`;
export const ERINNERN = { stationen: 10, tage: 7 };
// Ein Zwischenstand zählt mit den Stationen, die er ersetzt (Entscheidung 115): Sonst stünde die Zahl nach 1 000
// Stationen still, und die Erinnerung käme nie mehr.
const stationenIn = (s) => s.ereignisse.reduce((n, e) => n + (e.typ === 'station' ? 1 : e.typ === 'stand' ? e.stationen : 0), 0);
export function merkeSicherung(ablage, s, tag = heute()) {
  merke(ablage, SICHERUNG, JSON.stringify({ tag, stationen: stationenIn(s) }));
}
export function sicherungFaellig(ablage, s, tag = heute()) {
  let zuletzt = null;
  try { zuletzt = JSON.parse(ablage.getItem(SICHERUNG) ?? 'null'); } catch { zuletzt = null; }
  const neu = Math.max(0, stationenIn(s) - (zuletzt?.stationen ?? 0));
  const tage = zuletzt?.tag ? Math.round((Date.parse(tag) - Date.parse(zuletzt.tag)) / 86400000) : Infinity;
  return { faellig: neu >= ERINNERN.stationen && tage >= ERINNERN.tage, neu, zuletzt: zuletzt?.tag ?? null };
}
export const dateiname = (tag = heute()) => `primary-math-${tag}.json`;
// Was in einer Sicherungsdatei steckt, ohne etwas zu ändern: für die Rückfrage vor dem Laden (Entscheidung 83).
// Liefert { ok: false } oder { ok: true, namen, ereignisse, verworfen }. Eine Datei ohne ein gültiges Kind passt nicht.
export function leseSicherung(text) {
  const neu = laden(text);
  if (!neu.ok || !neu.kinder.length) return { ok: false, fehler: neu.fehler ?? [] };
  return { ok: true, namen: neu.kinder.map((k) => k.name), ereignisse: neu.ereignisse.length, verworfen: neu.verworfen };
}
export function ladeSicherung(ablage, s, text) {
  const neu = laden(text);
  if (!neu.ok || !neu.kinder.length) return { ok: false, fehler: neu.fehler ?? [] };
  s.kinder = neu.kinder;
  s.ereignisse = neu.ereignisse;
  delete s.verworfen; delete s.kaputt;
  sichere(ablage, s);
  if (!s.kinder.some((k) => k.id === ablage.getItem(AKTIV))) merke(ablage, AKTIV, '');
  merkeSicherung(ablage, s);
  return { ok: true, kinder: s.kinder.length, ereignisse: s.ereignisse.length, verworfen: neu.verworfen };
}

// Eine fertige Station (alsStation in app/ablauf.mjs) wird als Ereignis angehängt und sofort gespeichert.
// Liefert, ob sie auf dem Gerät liegt; sonst zählt sie nur, bis die Seite geschlossen wird (s.ungespeichert).
// Hat das Kind danach mehr als MAX_STATIONEN Stationen, fällt die älteste weg (kuerzen, Entscheidung 115).
export function merkeStation(ablage, s, kind, daten) {
  s.ereignisse.push(neuesEreignis(kind, 'station', daten));
  s.ereignisse = kuerzen(kind, s.ereignisse);
  return sichere(ablage, s);
}

// Was das Spiel aus dem Gespeicherten liest: die höchste gekonnte Stufe der Art und die Anpassung je Stufe.
export const gekonnteStufe = (s, kind, art) => lernstand(kind, s.ereignisse).stand.get(art) ?? 0;
export const anpassungFuer = (s, kind, art, stufe) => anpassung(kind, s.ereignisse, art, stufe);

// Was die Stufenwahl zeigt (Entscheidung 80). Die Abhängigkeiten aus dem Wald gelten auch hier: Spielen darf das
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
    return { stufe, klasse: e.klasse, sterne: sterne(e.klasse, ls.klasse), gekonnt: stufe <= gekonnt, waehlbar: frei, naechste,
      fehlt: naechste && !frei ? x.fehlt : [], abKlasse: naechste && !frei ? x.abKlasse : null };
  });
  return { arten: liste, art, stufen };
}

// Die passende Station für das Kind (Entscheidung 116): Das Kind tippt auf sein Profil, das Spiel startet sie gleich.
// Grundlage ist, was heute dran ist (heuteDran, Regel 4), nur unter den spielbaren Arten:
//   1. eine Wiederholung (Rückschritt, Ursache, Nachprüfung, Auffrischen), in der Reihenfolge von heuteDran
//   2. sonst eine Stufe der Front: zuerst, was gerade wackelt, dann Stufen der eigenen Klasse oder darunter vor
//      Stufen aus höheren Klassen (weniger Sterne zuerst), dann was am längsten nicht dran war (noch nie zuerst).
// Die Klasse wirkt so zweimal: Die Front öffnet keinen Knoten mehr als eine Klasse über der des Kindes
// (Entscheidung 60), und unter dem Rest kommt der Stoff der eigenen Klasse vor dem Vorgriff.
// Die Stufe der letzten Station kommt nur, wenn sonst nichts geht: So wechseln die Stationen ab, und eine Stufe, die
// wackelt, kommt mit der übernächsten wieder.
// Liefert { art, stufe, grund, sterne } oder null, wenn nichts Spielbares dran ist (dann wählt das Kind selbst).
// grund: wie in heuteDran ('rueckschritt', 'ursache', 'nachpruefen', 'auffrischen') oder 'ueben'.
export function naechsteStation(s, kind, spielbar, tag = heute()) {
  const ls = lernstand(kind, s.ereignisse), dran = heuteDran(kind, s.ereignisse, tag);
  const letzte = s.ereignisse.filter((e) => e.kind === kind.id && e.typ === 'station').at(-1);
  const istLetzte = (x) => !!letzte && x.art === letzte.art && x.stufe === letzte.stufe;
  const sterneVon = (x) => sterne(arten[x.art].stufen[x.stufe - 1].klasse, ls.klasse);
  const passt = (x) => spielbar.includes(x.art) && waehlbar(ls.stand, ls.klasse, x.art, x.stufe);
  const wiederholen = dran.wiederholen.filter(passt).map(({ art, stufe, grund }) => ({ art, stufe, grund }));
  // Bei Gleichstand (etwa bei einem neuen Kind, das noch nichts gespielt hat) wie im Bildungsplan: zuerst Stoff aus
  // früheren Klassen, dann nach Leitidee (Zahlen und Operationen zuerst), dann in der Reihenfolge der Arten.
  const reihe = Object.keys(arten), idee = Object.keys(LEITIDEEN);
  const klasseVon = (x) => arten[x.art].stufen[x.stufe - 1].klasse;
  const ueben = dran.ueben.filter(passt)
    .sort((x, y) => Number(y.wackelt) - Number(x.wackelt) || sterneVon(x) - sterneVon(y)
      || (x.zuletzt ?? '').localeCompare(y.zuletzt ?? '') || klasseVon(x) - klasseVon(y)
      || idee.indexOf(arten[x.art].leitidee) - idee.indexOf(arten[y.art].leitidee) || reihe.indexOf(x.art) - reihe.indexOf(y.art))
    .map(({ art, stufe }) => ({ art, stufe, grund: 'ueben' }));
  const liste = [...wiederholen, ...ueben], x = liste.find((y) => !istLetzte(y)) ?? liste.at(0);
  return x ? { ...x, sterne: sterneVon(x) } : null;
}
