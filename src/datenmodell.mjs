// Datenmodell: was über ein Kind gespeichert wird und wie daraus sein Lernstand entsteht.
//
// Drei Schichten:
// 1. Lehrplan (fest, im Code): Arten, Stufen, Kanten aus hamburg.mjs. Wird nie gespeichert, nur referenziert
//    über die Kennung der Art und die Nummer der Stufe, zum Beispiel { art: 'plusminus', stufe: 3 }.
// 2. Ereignisse (gespeichert): Was das Kind getan hat, in zeitlicher Reihenfolge und nur angehängt, nie geändert.
//    Das ist die einzige Quelle der Wahrheit.
// 3. Lernstand (abgeleitet): Wird aus den Ereignissen nachgerechnet (lernstand). Er wird nie gespeichert,
//    damit er nicht von den Ereignissen abweichen kann. Ändern sich die Regeln, gilt der neue Stand sofort.
//
// Ein Speicherstand ist ein JSON-Objekt: { version, kinder: [Kind], ereignisse: [Ereignis] }.

import { arten, front, pruefziele, zurueckstufen, hochstufen, bewerteStation, STATION, BESTANDEN_IN_FOLGE, NACHPRUEFEN_NACH_TAGEN } from './hamburg.mjs';
import { ursacheVon, fehlerZu, URSACHEN } from './ursachen.mjs';

// Version 2 (Entscheidung 62): je Frage dazu falle und antworten. Ein Stand der Version 1 ist ohne Änderung auch
// einer der Version 2, weil beide Felder freiwillig sind. Er wird beim Laden angenommen und als 2 gespeichert.
// Version 3 (Entscheidung 91): Zahlen darstellen und ordnen hat eine Zwischenstufe 5 „bis 10 000“ bekommen. Die
// alte Stufe 5 (bis 1 000 000) ist jetzt Stufe 6. Ein älterer Stand wird beim Laden umgestellt (umstellen): Seine
// Stationen auf Zahlen 5 werden Stationen auf Zahlen 6 und tragen uebernimmt: 5. So bleibt erhalten, was das Kind
// schon kann, siehe lernstand.
// Version 4 (Entscheidung 115): Ereignis 'stand' (Zwischenstand für weggefallene alte Stationen, kuerzen) und
// je Kind noten. Ein Stand der Version 3 ist ohne Änderung auch einer der Version 4.
export const VERSION = 4;
const VERSIONEN = [1, 2, 3, 4];

// Stufen, die nach einer Version eingeschoben wurden: Stationen ab dieser Stufe rücken um eins nach oben.
export const UMZUEGE = [{ bisVersion: 2, art: 'zahlen', neu: 5 }];
export function umstellen(ereignisse, version) {
  return ereignisse.map((e) => {
    const u = UMZUEGE.find((x) => version <= x.bisVersion && e?.typ === 'station' && e.art === x.art && Number.isInteger(e.stufe) && e.stufe >= x.neu);
    return u ? { ...e, stufe: e.stufe + 1, ...(e.stufe === u.neu ? { uebernimmt: u.neu } : {}) } : e;
  });
}

/**
 * @typedef {{ id: string, name: string, klasse: 1|2|3|4, start?: 'leicht'|'mittel'|'stark', angelegt: string,
 *   noten?: boolean, sprache?: string }} Kind
 *   klasse: Klasse beim Anlegen. start: wo das Kind im Wald beginnt (Standard 'mittel'), siehe startStand.
 *   noten: Nach jeder Station steht eine Schulnote (src/noten.mjs, Entscheidung 115). Fehlt es, gibt es keine.
 *   sprache: 'de', 'en' oder 'ne' (Entscheidungen 118 und 120). Fehlt sie, gilt die Sprache des Geräts.
 * @typedef {'ohne'|'mit'|'falsch'} Ergebnis
 *   ohne = richtig ohne Hilfe, mit = richtig mit Hilfe 1 oder 2, falsch = dreimal falsch, dann steht die Lösung.
 *   hilfen: Zahl der Fehlversuche und damit der gezeigten Hilfen. 3 heißt, die Lösung wurde gezeigt (nur bei falsch).
 * @typedef {{ ergebnis: Ergebnis, hilfen: 0|1|2|3, variante: string, fehler?: string[], sekunden?: number,
 *   falle?: string[], antworten?: string[], vorgemacht?: true }} Frage
 *   Je Antwort gespeichert (Entscheidung 61): variante ist die Aufgabenform (etwa 'stellenwert'), fehler die
 *   erkannten Denkfehler der Fehlversuche (etwa ['nullen']), sekunden die Zeit vom Erscheinen der Frage bis zur
 *   letzten Antwort. Daraus rechnet anpassung(), welche Formen und Fallen die nächste Station öfter bringt.
 *   Dazu (Entscheidung 62): falle sind die Denkfehler, in die die Aufgabe locken konnte (fallen im Modul), auch
 *   wenn sie nicht als Falle gewählt war. antworten sind die falschen Eingaben der Fehlversuche, mehrere Felder
 *   mit Komma getrennt. Sie zeigen später, welche Fehler das Spiel noch nicht erkennt. vorgemacht: Die Frage hat
 *   eine falsche Antwort gezeigt, die das Kind verbessern sollte („Fehler finden“, Entscheidung 63).
 * @typedef {{ id: string, kind: string, tag: string, typ: 'station', art: string, stufe: number,
 *   seed: number, fragen: Frage[] }} StationEreignis
 *   seed stellt mit der Anpassung den Stapel nach, zum Suchen von Fehlern. Die Aufgaben werden nicht gespeichert.
 * @typedef {{ id: string, kind: string, tag: string, typ: 'klasse', klasse: 1|2|3|4 }} KlasseEreignis
 *   Das Kind kommt in eine andere Klasse.
 * @typedef {{ id: string, kind: string, tag: string, typ: 'stand', klasse: 1|2|3|4, stand: Object<string, number>,
 *   stationen: number }} StandEreignis
 *   Zwischenstand (Entscheidung 115): steht für die ältesten Stationen eines Kindes, die kuerzen weggenommen hat.
 *   stand: je Art die höchste gekonnte Stufe zu dem Zeitpunkt, klasse die Klasse, stationen wie viele Stationen
 *   er ersetzt (frühere Zwischenstände eingerechnet). Es gibt höchstens einen je Kind, und er steht vor allem anderen.
 * @typedef {StationEreignis|KlasseEreignis|StandEreignis} Ereignis
 *   Stationen und Klassenwechsel (Entscheidung 59): Auch das Wiederholen der Vorgänger nach einem Rückschritt und
 *   die Nachprüfung nach 30 Tagen sind normale Stationen. Was eine Station bewirkt, rechnet der Lernstand aus.
 *   Dazu der Zwischenstand, der nur beim Kürzen entsteht.
 */

export const STARTS = ['leicht', 'mittel', 'stark'];

// Wo ein Kind im Wald beginnt. Als gekonnt gelten am Anfang:
//   leicht  alle Stufen bis zwei Klassen unter der eigenen. Das Kind wiederholt die Klasse davor.
//   mittel  alle Stufen der früheren Klassen. Das Kind beginnt am Anfang seiner Klasse.
//   stark   wie mittel, dazu in jeder Art die erste Stufe der eigenen Klasse. Das Kind beginnt mitten in seiner Klasse.
// Liegt der Start zu hoch, greift der Rückschritt. Liegt er zu tief, stellen die Eltern ihn im Profil höher;
// der Lernstand wird dann mit dem neuen Start nachgerechnet. Eine Sprungprüfung gibt es nicht (Entscheidung 59).
export function startStand(klasse, start = 'mittel') {
  let stand = new Map();
  const bis = start === 'leicht' ? klasse - 2 : klasse - 1;
  for (const [a, { stufen }] of Object.entries(arten)) {
    let n = stufen.filter((x) => x.klasse <= bis).length;
    if (start === 'stark' && stufen[n]?.klasse === klasse) n++;
    if (n) stand = hochstufen(stand, a, n);
  }
  return stand;
}

export const ERGEBNISSE = ['ohne', 'mit', 'falsch'];   // Entscheidung 55: kein 'loesung' mehr
export const EREIGNISTYPEN = ['station', 'klasse', 'stand'];

// ---------- Anlegen ----------

let zaehler = 0;
const neueId = (praefix) => `${praefix}_${Date.now().toString(36)}${(zaehler++).toString(36)}`;
// Der Tag nach der Uhr des Geräts, nicht nach UTC (Entscheidung 114): Sonst zählte Spielen nach Mitternacht in
// Hamburg noch bis 1 oder 2 Uhr zum Vortag, in Nepal bis 5:45 Uhr, und die Nachprüfung nach 30 Tagen stimmte nicht.
const zwei = (n) => String(n).padStart(2, '0');
export const heute = (jetzt = new Date()) =>
  `${String(jetzt.getFullYear()).padStart(4, '0')}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`;

export function neuesKind(name, klasse, { id = neueId('kind'), tag = heute(), start = 'mittel' } = {}) {
  const kind = { id, name: String(name).trim(), klasse, start, angelegt: tag };
  const fehler = pruefeKind(kind);
  if (fehler.length) throw new Error(fehler.join('; '));
  return kind;
}

export function neuesEreignis(kind, typ, daten, { id = neueId('ev'), tag = heute() } = {}) {
  const ev = { id, kind: kind.id ?? kind, tag, typ, ...daten };
  const fehler = pruefeEreignis(ev);
  if (fehler.length) throw new Error(fehler.join('; '));
  return ev;
}

// ---------- Prüfen beim Anlegen und Laden ----------

const istTag = (t) => typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t));
const istId = (x) => typeof x === 'string' && /^[\w-]{1,64}$/.test(x);
const istName = (x) => typeof x === 'string' && /^[a-z_]{1,40}$/.test(x);
const istKlasse = (k) => [1, 2, 3, 4].includes(k);
const stufeGibtEs = (art, stufe) => Object.hasOwn(arten, art) && Number.isInteger(stufe) && stufe >= 1 && stufe <= arten[art].stufen.length;

export function pruefeKind(k) {
  const f = [];
  if (!k || typeof k !== 'object') return ['Kind ist kein Objekt'];
  if (!istId(k.id)) f.push('Kind: id fehlt oder ungültig');
  if (typeof k.name !== 'string' || !k.name.trim() || k.name.length > 40) f.push('Kind: Name fehlt oder ist zu lang');
  if (!istKlasse(k.klasse)) f.push('Kind: Klasse muss 1 bis 4 sein');
  if (k.start !== undefined && !STARTS.includes(k.start)) f.push('Kind: start muss leicht, mittel oder stark sein');
  if (!istTag(k.angelegt)) f.push('Kind: angelegt ist kein Datum');
  if (k.noten !== undefined && typeof k.noten !== 'boolean') f.push('Kind: noten muss ja oder nein sein');
  // Nur die Form (BCP 47), nicht ob es den Katalog gibt: Ein unbekannter Code darf kein Kind kosten (Entscheidung 118)
  if (k.sprache !== undefined && !/^[a-z]{2,3}$/.test(k.sprache)) f.push('Kind: sprache ist kein Sprachcode');
  return f;
}

function pruefeFragen(fragen, wo) {
  if (!Array.isArray(fragen) || fragen.length !== STATION.fragen) return [`${wo}: braucht genau ${STATION.fragen} Fragen`];
  const f = [];
  fragen.forEach((q, i) => {
    if (!q || !ERGEBNISSE.includes(q.ergebnis)) f.push(`${wo}: Frage ${i + 1} ohne gültiges Ergebnis`);
    else if (![0, 1, 2, 3].includes(q.hilfen)) f.push(`${wo}: Frage ${i + 1} hilfen muss 0 bis 3 sein`);
    else if (q.ergebnis === 'ohne' && q.hilfen > 0) f.push(`${wo}: Frage ${i + 1} ist „ohne Hilfe“, hat aber Hilfen`);
    else if (q.ergebnis === 'mit' && (q.hilfen < 1 || q.hilfen > 2)) f.push(`${wo}: Frage ${i + 1} „mit Hilfe“ braucht Hilfe 1 oder 2`);
    else if (q.ergebnis === 'falsch' && q.hilfen !== 3) f.push(`${wo}: Frage ${i + 1} „falsch“ heißt drei Fehlversuche`);
    else if (!istName(q.variante)) f.push(`${wo}: Frage ${i + 1} ohne Variante`);
    else if (q.fehler !== undefined && !(Array.isArray(q.fehler) && q.fehler.length <= 3 && q.fehler.every(istName))) f.push(`${wo}: Frage ${i + 1} fehler ungültig`);
    else if (q.sekunden !== undefined && !(Number.isInteger(q.sekunden) && q.sekunden >= 0)) f.push(`${wo}: Frage ${i + 1} sekunden ungültig`);
    else if (q.falle !== undefined && !(Array.isArray(q.falle) && q.falle.length <= 3 && q.falle.every(istName))) f.push(`${wo}: Frage ${i + 1} falle ungültig`);
    else if (q.antworten !== undefined && !(Array.isArray(q.antworten) && q.antworten.length <= 3
      && q.antworten.every((x) => typeof x === 'string' && x.length <= 40))) f.push(`${wo}: Frage ${i + 1} antworten ungültig`);
    else if (q.vorgemacht !== undefined && q.vorgemacht !== true) f.push(`${wo}: Frage ${i + 1} vorgemacht ungültig`);
  });
  return f;
}

export function pruefeEreignis(e) {
  if (!e || typeof e !== 'object') return ['Ereignis ist kein Objekt'];
  const f = [], wo = `Ereignis ${istId(e.id) ? e.id : '?'}`;
  if (!istId(e.id)) f.push(`${wo}: id fehlt oder ungültig`);
  if (!istId(e.kind)) f.push(`${wo}: Kind fehlt`);
  if (!istTag(e.tag)) f.push(`${wo}: tag ist kein Datum`);
  if (!EREIGNISTYPEN.includes(e.typ)) return [...f, `${wo}: unbekannter Typ ${String(e.typ).slice(0, 20)}`];
  if (e.typ === 'klasse') {
    if (!istKlasse(e.klasse)) f.push(`${wo}: Klasse muss 1 bis 4 sein`);
    return f;
  }
  // Zwischenstand: Arten, die es nicht mehr gibt, stören nicht, lernstand übergeht sie (wie laden, Entscheidung 83).
  if (e.typ === 'stand') {
    if (!istKlasse(e.klasse)) f.push(`${wo}: Klasse muss 1 bis 4 sein`);
    if (!e.stand || typeof e.stand !== 'object' || Array.isArray(e.stand)
      || !Object.entries(e.stand).every(([a, n]) => /^[A-Za-z_]{1,40}$/.test(a) && Number.isInteger(n) && n >= 0)) f.push(`${wo}: stand ungültig`);
    if (!Number.isInteger(e.stationen) || e.stationen < 0) f.push(`${wo}: stationen ungültig`);
    return f;
  }
  if (!stufeGibtEs(e.art, e.stufe)) f.push(`${wo}: Stufe ${String(e.art).slice(0, 20)} ${e.stufe} gibt es nicht`);
  if (e.uebernimmt !== undefined && !(Number.isInteger(e.uebernimmt) && e.uebernimmt === e.stufe - 1)) f.push(`${wo}: uebernimmt ungültig`);
  if (e.typ === 'station') {
    if (!Number.isInteger(e.seed)) f.push(`${wo}: seed fehlt`);
    f.push(...pruefeFragen(e.fragen, wo));
  }
  return f;
}

// Prüft einen ganzen Speicherstand, etwa beim Laden einer Sicherung. Wirft nie, sondern liefert die Fehler.
export function pruefeSpeicherstand(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['Speicherstand ist kein Objekt'];
  const f = [];
  if (!VERSIONEN.includes(s.version)) f.push(`Version ${String(s.version).slice(0, 10)} wird nicht unterstützt`);
  if (!Array.isArray(s.kinder)) f.push('kinder fehlt');
  if (!Array.isArray(s.ereignisse)) f.push('ereignisse fehlt');
  if (f.length) return f;
  s.kinder.forEach((k) => f.push(...pruefeKind(k)));
  const ids = new Set(s.kinder.map((k) => k?.id));
  if (ids.size !== s.kinder.length) f.push('zwei Kinder mit derselben id');
  const evIds = new Set();
  s.ereignisse.forEach((e) => {
    f.push(...pruefeEreignis(e));
    if (e && !ids.has(e.kind)) f.push(`Ereignis ${String(e.id).slice(0, 64)}: Kind gibt es nicht`);
    if (e && evIds.has(e.id)) f.push(`Ereignis ${String(e.id).slice(0, 64)} ist doppelt`);
    evIds.add(e?.id);
  });
  return f.slice(0, 50);
}

export function speichern(kinder, ereignisse) {
  return JSON.stringify({ version: VERSION, kinder, ereignisse });
}

// Liest einen Speicherstand. Nachsichtig (Entscheidung 83): Ein einzelner ungültiger Eintrag verwirft nicht den
// ganzen Stand. Ein Kind oder Ereignis, das die Prüfung nicht besteht, wird übersprungen, ebenso ein Ereignis ohne
// sein Kind und ein Eintrag mit einer id, die es schon gibt. verworfen zählt sie, fehler nennt die Gründe.
// Abgelehnt wird nur, was als Ganzes kein Speicherstand ist: kein JSON, falsche Version, kinder oder ereignisse fehlen.
// So bleibt der Stand eines Kindes lesbar, wenn sich der Lehrplan ändert (eine Art wird umbenannt, eine Stufe
// entfällt) oder ein Eintrag beschädigt ist.
export function laden(json) {
  let s;
  try { s = JSON.parse(json); } catch { return { ok: false, fehler: ['kein gültiges JSON'] }; }
  if (!s || typeof s !== 'object' || Array.isArray(s)) return { ok: false, fehler: ['Speicherstand ist kein Objekt'] };
  const kopf = [];
  if (!VERSIONEN.includes(s.version)) kopf.push(`Version ${String(s.version).slice(0, 10)} wird nicht unterstützt`);
  if (!Array.isArray(s.kinder)) kopf.push('kinder fehlt');
  if (!Array.isArray(s.ereignisse)) kopf.push('ereignisse fehlt');
  if (kopf.length) return { ok: false, fehler: kopf };
  s = { ...s, ereignisse: umstellen(s.ereignisse, s.version) };
  const fehler = [], kinder = [], ereignisse = [], ids = new Set(), evIds = new Set();
  for (const k of s.kinder) {
    const f = pruefeKind(k);
    if (!f.length && ids.has(k.id)) f.push('zwei Kinder mit derselben id');
    if (f.length) { fehler.push(...f); continue; }
    ids.add(k.id); kinder.push(k);
  }
  for (const e of s.ereignisse) {
    const f = pruefeEreignis(e);
    if (!f.length && !ids.has(e.kind)) f.push(`Ereignis ${e.id}: Kind gibt es nicht`);
    if (!f.length && evIds.has(e.id)) f.push(`Ereignis ${e.id} ist doppelt`);
    if (f.length) { fehler.push(...f); continue; }
    evIds.add(e.id); ereignisse.push(e);
  }
  const verworfen = s.kinder.length - kinder.length + s.ereignisse.length - ereignisse.length;
  return { ok: true, kinder, ereignisse, verworfen, fehler: fehler.slice(0, 50) };
}

// ---------- Lernstand: aus den Ereignissen nachgerechnet ----------

const key = (a, s) => `${a}:${s}`;
const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

// Bis Entscheidung 119 hieß gekonnt: an zwei verschiedenen Tagen bestanden, auch mit einer nicht bestandenen Station
// dazwischen. Der Lernstand wird immer neu aus allen Stationen gerechnet. Damit kein Kind verliert, was es nach der
// alten Regel schon konnte, gilt sie für Stationen bis zu diesem Tag weiter, neben der neuen.
export const ALTE_REGEL_BIS = '2026-12-31';

/**
 * Rechnet die Ereignisse eines Kindes der Reihe nach durch.
 * Ergebnis:
 *   klasse         aktuelle Klasse
 *   stand          Map Art → höchste gekonnte Stufe (das, was front() und die anderen Regeln erwarten)
 *   stufen         Map 'art:stufe' → { bestandenInFolge, bestandenAn: Tage mit bestandener Station, scheiternInFolge,
 *                                      stationen: Anzahl, gekonntSeit?, nachgeprueft?: true,
 *                                      mitHilfen?: true, wenn alle Vorgänger saßen und die Stufe selbst hakt }
 *   rueckschritte  Liste { art, stufe, ziele: [{ art, stufe }], luecke } nach zweimaligem Scheitern an (art, stufe):
 *                  die direkten Vorgänger, die noch als Station wiederholt werden müssen
 *   zuletzt        Map Art → Tag der letzten Station in dieser Art (für Regel 4)
 *   letzteBewertung  Map 'art:stufe' → Bewertung der letzten Station dort ('gekonnt', 'weiter', 'gescheitert')
 *   seitWiederholung  Stationen seit der letzten auf einer schon gekonnten Stufe
 *
 * Eine Station auf einer gekonnten Stufe zählt nur, wenn sie fällig ist: als Vorgänger in einem Rückschritt oder
 * als Nachprüfung 30 Tage nach dem Gekonnt. Dann gilt die normale Bewertung: gekonnt heißt, die Stufe sitzt,
 * alles andere stuft sie gezielt zurück. Eine Wiederholung, die nicht fällig ist, ändert nichts.
 *
 * Eine Station auf einer Stufe, die weder gekonnt ist noch in der Front stand, zählt nicht (Entscheidung 80). Das
 * Spiel lässt solche Stufen nicht wählen; ältere Speicherstände aus der Zeit, als jede Stufe wählbar war, stufen so
 * nichts am Wald vorbei hoch.
 */
export function lernstand(kind, ereignisse) {
  // Der Start wirkt wie eine Einstufung beim Anlegen. Diese Stufen werden nicht nachgeprüft: Ob der Start passt,
  // zeigen die ersten Stationen, und der Rückschritt korrigiert ihn.
  let klasse = kind.klasse, stand = startStand(kind.klasse, kind.start ?? 'mittel');
  const stufen = new Map(), rueckschritte = [];
  const st = (a, s) => { const k = key(a, s); if (!stufen.has(k)) stufen.set(k, { bestandenInFolge: 0, bestandenAn: [], scheiternInFolge: 0, stationen: 0 }); return stufen.get(k); };
  const gekonnt = (a, s) => (stand.get(a) ?? 0) >= s;
  // Nach Zurückstufen: Die Stufe und alle darüber in derselben Art müssen neu verdient werden.
  const vergessen = (a, ab) => { for (let s = ab; s <= arten[a].stufen.length; s++) stufen.delete(key(a, s)); };
  const zurueck = (a, s) => { stand = zurueckstufen(stand, a, s); vergessen(a, s); };
  const nachHochstufen = (vorher, tag) => { for (const [a, s] of stand) for (let i = (vorher.get(a) ?? 0) + 1; i <= s; i++) st(a, i).gekonntSeit ??= tag; };
  const istZiel = (e) => (z) => z.art === e.art && z.stufe === e.stufe;
  // Ein Rückschritt ist erledigt, wenn jeder Vorgänger wiederholt ist. Saßen alle, liegt es an der Stufe selbst:
  // Sie bleibt in der Front und wird mit Beispiel und Hilfen weiter geübt.
  const aufraeumen = () => {
    for (let i = rueckschritte.length - 1; i >= 0; i--) {
      const r = rueckschritte[i];
      if (r.ziele.some((z) => !gekonnt(z.art, z.stufe))) r.luecke = true;
      r.ziele = r.ziele.filter((z) => gekonnt(z.art, z.stufe));
      if (r.ziele.length) continue;
      rueckschritte.splice(i, 1);
      if (!r.luecke && !gekonnt(r.art, r.stufe)) st(r.art, r.stufe).mitHilfen = true;
    }
  };

  const eigene = ereignisse.filter((e) => e.kind === kind.id)
    .map((e, i) => [e, i]).sort(([a, i], [b, j]) => a.tag.localeCompare(b.tag) || i - j).map(([e]) => e);
  // Regel 4: wann jede Art zuletzt dran war, wie die letzte Station ihrer Stufe ausging, und wie viele Stationen
  // seit der letzten auf einer schon gekonnten Stufe vergangen sind.
  const zuletzt = new Map(), letzteBewertung = new Map();
  let seitWiederholung = 0;

  for (const e of eigene) {
    if (e.typ === 'klasse') { klasse = e.klasse; continue; }
    // Zwischenstand (kuerzen): Er ersetzt alles davor, auch den Start.
    if (e.typ === 'stand') {
      klasse = e.klasse;
      stand = new Map(Object.entries(e.stand).filter(([a, n]) => Object.hasOwn(arten, a) && n > 0)
        .map(([a, n]) => [a, Math.min(n, arten[a].stufen.length)]));
      stufen.clear(); rueckschritte.length = 0;
      continue;
    }
    // Eine Station von vor einer eingeschobenen Stufe (umstellen, Entscheidung 91): Damals kam nach Stufe 4 gleich
    // die schwerere Stufe. Bestand das Kind sie, gilt die eingeschobene leichtere Stufe als gekonnt.
    if (e.uebernimmt && !gekonnt(e.art, e.uebernimmt) && gekonnt(e.art, e.uebernimmt - 1)
      && bewerteStation(e.fragen.map((q) => q.ergebnis)) === 'gekonnt') {
      const vorher = stand; stand = hochstufen(stand, e.art, e.uebernimmt); nachHochstufen(vorher, e.tag);
    }
    if (!waehlbar(stand, klasse, e.art, e.stufe)) continue;
    const x = st(e.art, e.stufe);
    x.stationen++;
    const bewertung = bewerteStation(e.fragen.map((q) => q.ergebnis));
    zuletzt.set(e.art, e.tag);
    letzteBewertung.set(key(e.art, e.stufe), bewertung);
    seitWiederholung = gekonnt(e.art, e.stufe) ? 0 : seitWiederholung + 1;
    if (gekonnt(e.art, e.stufe)) {
      const alsZiel = rueckschritte.filter((r) => r.ziele.some(istZiel(e)));
      const nachpruefung = !!x.gekonntSeit && !x.nachgeprueft && tageZwischen(x.gekonntSeit, e.tag) >= NACHPRUEFEN_NACH_TAGEN;
      if (!alsZiel.length && !nachpruefung) continue; // Wiederholung, die nicht fällig ist: ändert nichts
      if (bewertung === 'gekonnt') {
        for (const r of alsZiel) r.ziele = r.ziele.filter((z) => !istZiel(e)(z));
        if (nachpruefung) x.nachgeprueft = true;
      } else zurueck(e.art, e.stufe);
      aufraeumen();
      continue;
    }
    x.bestandenInFolge = bewertung === 'gekonnt' ? x.bestandenInFolge + 1 : 0;
    if (bewertung === 'gekonnt') {
      x.scheiternInFolge = 0;
      delete x.mitHilfen;
      if (!x.bestandenAn.includes(e.tag)) x.bestandenAn.push(e.tag);
      const alteRegel = e.tag <= ALTE_REGEL_BIS && x.bestandenAn.length >= 2;
      if (x.bestandenInFolge >= BESTANDEN_IN_FOLGE || alteRegel) { const vorher = stand; stand = hochstufen(stand, e.art, e.stufe); nachHochstufen(vorher, e.tag); }
    } else if (bewertung === 'gescheitert') {
      if (++x.scheiternInFolge >= 2) {
        x.scheiternInFolge = 0;
        const ziele = pruefziele(e.art, e.stufe).map(([art, stufe]) => ({ art, stufe }));
        if (!ziele.length) x.mitHilfen = true;   // keine Vorgänger: es liegt an der Stufe selbst
        else if (!rueckschritte.some(istZiel(e))) rueckschritte.push({ art: e.art, stufe: e.stufe, ziele, luecke: false });
      }
    } else x.scheiternInFolge = 0;
  }
  return { klasse, stand, stufen, rueckschritte, zuletzt, letzteBewertung, seitWiederholung };
}

// ---------- Kürzen: höchstens MAX_STATIONEN Stationen je Kind (Entscheidung 115) ----------
// Der localStorage fasst rund 5 MB, eine Station braucht etwa 1 KB. Hat ein Kind mehr Stationen, fallen die ältesten
// weg. Damit das Gelernte bleibt, ersetzt sie ein Zwischenstand: die gekonnten Stufen und die Klasse nach der
// letzten weggefallenen Station, ausgerechnet mit lernstand. Verloren geht nur, was an den alten Stationen hing und
// noch nicht entschieden war: ein halber Weg zu „gekonnt“ (eine bestandene Station), ein offener Rückschritt, eine noch
// ausstehende Nachprüfung und die Geschichte der Denkfehler. Bei 1 000 Stationen liegt das viele Wochen zurück.
// Liefert die Ereignisse aller Kinder, die des Kindes gekürzt, oder dieselbe Liste, wenn nichts wegfällt.
export const MAX_STATIONEN = 1000;
const ordne = (kind, ereignisse) => ereignisse.filter((e) => e.kind === kind.id)
  .map((e, i) => [e, i]).sort(([a, i], [b, j]) => a.tag.localeCompare(b.tag) || i - j).map(([e]) => e);
export function kuerzen(kind, ereignisse, { max = MAX_STATIONEN, id = neueId('ev') } = {}) {
  const eigene = ordne(kind, ereignisse), stationen = eigene.filter((e) => e.typ === 'station');
  if (stationen.length <= max) return ereignisse;
  const letzte = stationen.at(-(max + 1)), weg = eigene.slice(0, eigene.indexOf(letzte) + 1), raus = new Set(weg);
  const ls = lernstand(kind, weg);
  const zwischen = { id, kind: kind.id, tag: letzte.tag, typ: 'stand', klasse: ls.klasse,
    stand: Object.fromEntries([...ls.stand].filter(([, n]) => n > 0)), stationen: stationenZahl(kind, weg) };
  // Vorn eingereiht: lernstand ordnet nach Tag, bei gleichem Tag nach der Reihenfolge, und keine übrige Station
  // des Kindes ist älter als die letzte weggefallene.
  return [zwischen, ...ereignisse.filter((e) => !raus.has(e))];
}

// Wie viele Stationen ein Kind gespielt hat, auch die, die ein Zwischenstand ersetzt.
export const stationenZahl = (kind, ereignisse) => ereignisse.filter((e) => e.kind === kind.id)
  .reduce((n, e) => n + (e.typ === 'station' ? 1 : e.typ === 'stand' ? e.stationen : 0), 0);

// Darf das Kind diese Stufe spielen? Gekonnte Stufen zum Wiederholen und die Stufen der Front (Entscheidung 80).
// Alles andere ist gesperrt: Die Vorgänger sitzen noch nicht, oder die Klasse des Kindes öffnet den Knoten noch nicht.
export function waehlbar(stand, klasse, art, stufe) {
  return (stand.get(art) ?? 0) >= stufe || front(stand, klasse).some(([a, s]) => a === art && s === stufe);
}

// Zustand einer Stufe für die Anzeige: gesperrt, offen, in Arbeit oder gekonnt.
export function zustand(ls, art, stufe) {
  if ((ls.stand.get(art) ?? 0) >= stufe) return 'gekonnt';
  const inFront = front(ls.stand, ls.klasse).some(([a, s]) => a === art && s === stufe);
  if (!inFront) return 'gesperrt';
  return (ls.stufen.get(key(art, stufe))?.stationen ?? 0) > 0 ? 'in Arbeit' : 'offen';
}

// Was heute ansteht (Regel 4 in docs/modell.md, Entscheidung 64).
// wiederholen: gekonnte Stufen, die als normale Station wieder dran sind, zuerst die Vorgänger aus einem
//   Rückschritt (grund 'rueckschritt'), dann die Wurzel einer hartnäckigen Ursache von Denkfehlern (grund
//   'ursache'), dann fällige Nachprüfungen (grund 'nachpruefen'). Ist nichts davon dran und liegt die letzte
//   Station auf einer gekonnten Stufe WIEDERHOLEN_NACH Stationen zurück, kommt eine gekonnte Stufe zum Auffrischen
//   dazu (grund 'auffrischen'): die der Art, die am längsten nicht dran war. So wiederholt etwa jede fünfte Station.
// ueben: die Front ohne Stufen, die auf ihre Vorgänger warten, in der Reihenfolge, in der sie dran sein sollten:
//   zuerst, was gerade wackelt (die letzte Station dort war nicht gekonnt, oder die Stufe wird mit Hilfen geübt),
//   dann, was am längsten nicht dran war (noch nie dran zählt als am längsten), bei Gleichstand nach Art.
//   Jeder Eintrag: { art, stufe, mitHilfen, wackelt, zuletzt } (zuletzt: Tag der letzten Station der Art oder null).
export const WIEDERHOLEN_NACH = 4;

export function heuteDran(kind, ereignisse, tag = heute()) {
  const ls = lernstand(kind, ereignisse), wiederholen = [];
  const dazu = (art, stufe, grund) => { if (!wiederholen.some((w) => w.art === art && w.stufe === stufe)) wiederholen.push({ art, stufe, grund }); };
  for (const r of ls.rueckschritte) for (const z of r.ziele) dazu(z.art, z.stufe, 'rueckschritt');
  // Eine Ursache, die sich trotz Fallen lange hält: ihre Wurzel-Stufe einmal wiederholen (Entscheidung 63).
  // Sie ist gekonnt, die Station ändert also nichts am Lernstand, sie übt nur.
  for (const [u, s] of denkfehler(kind, ereignisse)) {
    const w = URSACHEN[u]?.wurzel;
    if (s.zurWurzel && w && (ls.stand.get(w.art) ?? 0) >= w.stufe) dazu(w.art, w.stufe, 'ursache');
  }
  const faellig = [];
  for (const [k, x] of ls.stufen) {
    const [a, s] = k.split(':');
    if (x.gekonntSeit && !x.nachgeprueft && (ls.stand.get(a) ?? 0) >= +s && tageZwischen(x.gekonntSeit, tag) >= NACHPRUEFEN_NACH_TAGEN) faellig.push({ art: a, stufe: +s });
  }
  faellig.sort((x, y) => x.art.localeCompare(y.art) || x.stufe - y.stufe).forEach((f) => dazu(f.art, f.stufe, 'nachpruefen'));
  // Am längsten nicht dran: noch nie zuerst, dann der älteste Tag, bei Gleichstand nach Art
  const aelter = (a, b) => {
    const x = ls.zuletzt.get(a) ?? '', y = ls.zuletzt.get(b) ?? '';
    return x.localeCompare(y) || a.localeCompare(b);
  };
  if (!wiederholen.length && ls.seitWiederholung >= WIEDERHOLEN_NACH) {
    const art = [...ls.stand].filter(([, s]) => s > 0).map(([a]) => a).sort(aelter).at(0);
    if (art) dazu(art, ls.stand.get(art), 'auffrischen');
  }
  const wartet = new Set(ls.rueckschritte.map((r) => key(r.art, r.stufe)));
  const ueben = front(ls.stand, ls.klasse)
    .filter(([a, s]) => !wartet.has(key(a, s)))
    .map(([art, stufe]) => {
      const mitHilfen = !!ls.stufen.get(key(art, stufe))?.mitHilfen, letzte = ls.letzteBewertung.get(key(art, stufe));
      return { art, stufe, mitHilfen, wackelt: mitHilfen || (letzte !== undefined && letzte !== 'gekonnt'), zuletzt: ls.zuletzt.get(art) ?? null };
    })
    .sort((x, y) => Number(y.wackelt) - Number(x.wackelt) || aelter(x.art, y.art));
  return { wiederholen, ueben };
}

// ---------- Anpassung: die nächste Station passt zum Kind (Entscheidungen 61 und 62) ----------
// gewichte  aus den letzten ANPASSUNG.stationen Stationen des Kindes auf dieser Stufe: je Variante 1 + 2 × Anteil
//           der Fragen, die nicht ohne Hilfe gelöst wurden, dazu 1 × Anteil der langsamen Antworten ohne Hilfe.
//           1 für eine sichere Form, bis 3 für eine, die immer hakt. Eine Variante ohne Daten hat 1.
// fallen    Denkfehler dieser Art, deren Ursache beim Kind erkannt ist (denkfehler, unten). Bis zur Hälfte der
//           Station lockt in einen davon.
// auffrischen  Denkfehler dieser Art, deren Ursache überwunden ist. Eine Frage der Station lockt noch hinein.
// kontrast  Denkfehler, deren Ursache nach einer Station mit Fallen noch erkannt ist: Vor einer Falle steht eine
//           Aufgabe derselben Form ohne Falle (Entscheidung 63).
// vormachen Denkfehler, deren Ursache nach zwei Stationen mit Fallen noch erkannt ist: Eine Falle zeigt die
//           falsche Antwort, das Kind verbessert sie („Fehler finden“).
// station() in src/stationen.mjs macht daraus den Stapel. Jede Variante kommt trotzdem mindestens einmal,
// und die Bewertung der Station bleibt dieselbe: Die Anpassung ändert, was geübt wird, nicht wann es sitzt.
//
// wiederkehrend  so oft muss eine Ursache seit dem letzten Überwinden gezeigt sein, damit sie erkannt ist
// ueberwunden    so viele Fallen dieser Ursache in Folge ohne Hilfe gelöst heißt überwunden …
// tage           … verteilt auf mindestens so viele Tage. Fehler kommen und gehen zwischen Tagen (Brown und VanLehn).
// raten          Sekunden je Versuch: Wer schneller falsch antwortet, hat eher geraten. Dann zählt der Fehler nicht.
// langsam        Eine richtige Antwort ohne Hilfe, die mehr als so oft länger dauert als der Median des Kindes auf
//                der Stufe, zählt als langsam: Die Form sitzt noch nicht sicher, etwa weil das Kind zählt statt
//                sieht oder weiß (Gaidoschik). Erst ab mindestens 10 solchen Antworten.
// kontrast, vormachen, wurzel  Ab so vielen Stationen mit Fallen, nach denen die Ursache immer noch erkannt ist,
//                kommen Kontrastpaare, eine vorgemachte falsche Antwort und die Wurzel-Stufe dazu (Entscheidung 63).
export const ANPASSUNG = { stationen: 3, wiederkehrend: 2, ueberwunden: 4, tage: 2, raten: 2, langsam: 2,
  kontrast: 1, vormachen: 2, wurzel: 4 };

const stationenVon = (kind, ereignisse) => ereignisse.filter((e) => e.kind === kind.id && e.typ === 'station')
  .map((e, i) => [e, i]).sort(([a, i], [b, j]) => a.tag.localeCompare(b.tag) || i - j).map(([e]) => e);

// Ein Fehlversuch in sehr kurzer Zeit ist eher geraten als ein Denkfehler. Versuche: die Fehlversuche und, wenn
// die Frage richtig endete, die richtige Antwort.
export function geraten(q) {
  if (q.sekunden === undefined || q.ergebnis === 'ohne') return false;
  const versuche = q.ergebnis === 'falsch' ? q.hilfen : q.hilfen + 1;
  return q.sekunden < ANPASSUNG.raten * versuche;
}

/**
 * Zustand jeder Ursache von Denkfehlern beim Kind, über alle Arten und Stufen (Entscheidung 62).
 * Liefert Map Ursache → { zustand, gezeigt, stationen, zurWurzel, zuletzt }:
 *   'vermutet'     einmal gezeigt. Die Station ändert sich noch nicht.
 *   'erkannt'      mindestens ANPASSUNG.wiederkehrend Mal gezeigt. Fallen kommen dazu.
 *   'ueberwunden'  danach ANPASSUNG.ueberwunden Fallen in Folge ohne Hilfe, an mindestens ANPASSUNG.tage Tagen.
 *                  Eine Falle je Station frischt auf. Zeigt sich die Ursache wieder, beginnt die Zählung neu.
 * gezeigt: wie oft seit dem letzten Überwinden, zuletzt: Tag des letzten Mals.
 * stationen: Stationen mit Fallen, nach denen die Ursache noch erkannt war. Danach richtet sich die Antwort
 *   (Entscheidung 63): Kontrastpaare, eine vorgemachte falsche Antwort, die Wurzel-Stufe.
 * zurWurzel: Die Wurzel-Stufe der Ursache ist dran und wurde seitdem noch nicht geübt.
 * Eine Falle zählt als bestanden, wenn sie ohne Hilfe gelöst wurde; mit Hilfe oder falsch unterbricht sie die Folge.
 * Eine Frage mit vorgemachter falscher Antwort zählt für die Folge nicht: Der Fehler stand ja schon da.
 */
export function denkfehler(kind, ereignisse) {
  const ursachen = new Map();
  const neu = () => ({ gezeigt: 0, folge: [], ueberwunden: false, stationen: 0, zurWurzel: false });
  const u = (x) => { if (!ursachen.has(x)) ursachen.set(x, neu()); return ursachen.get(x); };
  const erkannt = (s) => s.gezeigt >= ANPASSUNG.wiederkehrend;
  for (const e of stationenVon(kind, ereignisse)) {
    const vorher = new Set([...ursachen].filter(([, s]) => erkannt(s)).map(([x]) => x)), mitFalle = new Set();
    for (const q of e.fragen) {
      const gezeigt = new Set(geraten(q) ? [] : (q.fehler ?? []).map((f) => ursacheVon(e.art, q.variante, f)));
      for (const x of gezeigt) { const s = u(x); s.gezeigt++; s.folge = []; s.zuletzt = e.tag; }
      for (const x of new Set((q.falle ?? []).map((f) => ursacheVon(e.art, q.variante, f)))) {
        mitFalle.add(x);
        if (gezeigt.has(x) || q.vorgemacht) continue;
        const s = u(x);
        if (q.ergebnis !== 'ohne') { s.folge = []; continue; }
        s.folge.push(e.tag);
        if (erkannt(s) && s.folge.length >= ANPASSUNG.ueberwunden && new Set(s.folge).size >= ANPASSUNG.tage) {
          Object.assign(s, neu(), { ueberwunden: true });
        }
      }
    }
    for (const [x, s] of ursachen) {
      const w = URSACHEN[x]?.wurzel;
      if (s.zurWurzel && w && w.art === e.art && w.stufe === e.stufe) s.zurWurzel = false;   // Wurzel geübt
      if (!vorher.has(x) || !mitFalle.has(x) || !erkannt(s)) continue;
      if (++s.stationen === ANPASSUNG.wurzel) s.zurWurzel = true;
    }
  }
  const raus = new Map();
  for (const [x, s] of ursachen) {
    const zustand = erkannt(s) ? 'erkannt' : s.gezeigt > 0 ? 'vermutet' : s.ueberwunden ? 'ueberwunden' : null;
    if (zustand) raus.set(x, { zustand, gezeigt: s.gezeigt, stationen: s.stationen, zurWurzel: s.zurWurzel, ...(s.zuletzt ? { zuletzt: s.zuletzt } : {}) });
  }
  return raus;
}

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };

// Liefert { gewichte, fallen, auffrischen, kontrast, vormachen }, siehe oben und station() in src/stationen.mjs.
export function anpassung(kind, ereignisse, art, stufe) {
  const letzte = stationenVon(kind, ereignisse).filter((e) => e.art === art && e.stufe === stufe).slice(-ANPASSUNG.stationen);
  const fragen = letzte.flatMap((e) => e.fragen);
  const zeiten = fragen.filter((q) => q.ergebnis === 'ohne' && q.sekunden !== undefined).map((q) => q.sekunden);
  const grenze = zeiten.length >= 10 ? ANPASSUNG.langsam * median(zeiten) : Infinity;
  const je = new Map();
  for (const q of fragen) {
    const x = je.get(q.variante) ?? { n: 0, schwer: 0, langsam: 0 };
    x.n++;
    if (q.ergebnis !== 'ohne') x.schwer++;
    else if (q.sekunden > grenze) x.langsam++;
    je.set(q.variante, x);
  }
  // Gewicht 1 + (2 × nicht ohne Hilfe + 1 × langsam) / Fragen: Langsam zählt halb so viel wie Hilfe gebraucht.
  const gewichte = Object.fromEntries([...je].map(([v, x]) => [v, 1 + (2 * x.schwer + x.langsam) / x.n]));
  const df = [...denkfehler(kind, ereignisse)];
  const mit = (pruefe) => fehlerZu(art, df.filter(([, s]) => pruefe(s)).map(([x]) => x));
  return {
    gewichte,
    fallen: mit((s) => s.zustand === 'erkannt'),
    auffrischen: mit((s) => s.zustand === 'ueberwunden'),
    kontrast: mit((s) => s.zustand === 'erkannt' && s.stationen >= ANPASSUNG.kontrast),
    vormachen: mit((s) => s.zustand === 'erkannt' && s.stationen >= ANPASSUNG.vormachen),
  };
}
