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

import { arten, front, pruefziele, zurueckstufen, hochstufen, bewerteStation, vorgaengerSitzt, STATION, PRUEFSTATION, NACHPRUEFEN_NACH_TAGEN } from './hamburg.mjs';

export const VERSION = 1;

/**
 * @typedef {{ id: string, name: string, klasse: 1|2|3|4, start?: 'leicht'|'mittel'|'stark', vorgriff?: number, angelegt: string }} Kind
 *   klasse: Klasse beim Anlegen. start: wo das Kind im Wald beginnt (Standard 'mittel'), siehe startStand.
 *   vorgriff: wie viele Klassen voraus neue Knoten öffnen dürfen (Standard 1).
 * @typedef {'ohne'|'mit'|'falsch'} Ergebnis
 *   ohne = richtig ohne Hilfe, mit = richtig mit Hilfe 1 oder 2, falsch = dreimal falsch, dann steht die Lösung.
 *   hilfen: 3 heißt, die Lösung wurde gezeigt (nur bei falsch).
 * @typedef {{ ergebnis: Ergebnis, hilfen: 0|1|2|3, antwort?: unknown }} Frage
 * @typedef {{ id: string, kind: string, tag: string, typ: 'station', art: string, stufe: number,
 *   antwortart: 'eingabe'|'auswahl', seed: number, fragen: Frage[] }} StationEreignis
 *   Der Stapel lässt sich aus art, stufe und seed jederzeit neu erzeugen, darum werden die Aufgaben nicht gespeichert.
 * @typedef {{ id: string, kind: string, tag: string, typ: 'pruefung', art: string, stufe: number,
 *   ziele: { art: string, stufe: number, antwortart: 'eingabe'|'auswahl', seed: number, fragen: Frage[] }[] }} PruefungEreignis
 *   Kurze Prüfstation nach zweimaligem Scheitern an (art, stufe): je direktem Vorgänger 5 Fragen auf genau
 *   der vorausgesetzten Stufe. Ob ein Vorgänger sitzt, wird beim Nachrechnen bestimmt (vorgaengerSitzt).
 * @typedef {{ id: string, kind: string, tag: string, typ: 'nachpruefung', art: string, stufe: number, bestanden: boolean }} NachpruefungEreignis
 * @typedef {{ id: string, kind: string, tag: string, typ: 'sprung', art: string, stufe: number }} SprungEreignis
 *   Sprungprüfung oder Einstufung bestanden: die Stufe und alles darunter gelten als gekonnt.
 * @typedef {{ id: string, kind: string, tag: string, typ: 'klasse', klasse: 1|2|3|4 }} KlasseEreignis
 *   Das Kind kommt in eine andere Klasse.
 * @typedef {StationEreignis|PruefungEreignis|NachpruefungEreignis|SprungEreignis|KlasseEreignis} Ereignis
 */

export const STARTS = ['leicht', 'mittel', 'stark'];

// Wo ein Kind im Wald beginnt. Als gekonnt gelten am Anfang:
//   leicht  alle Stufen bis zwei Klassen unter der eigenen. Das Kind wiederholt die Klasse davor.
//   mittel  alle Stufen der früheren Klassen. Das Kind beginnt am Anfang seiner Klasse.
//   stark   wie mittel, dazu in jeder Art die erste Stufe der eigenen Klasse. Das Kind beginnt mitten in seiner Klasse.
// Liegt der Start zu hoch, greift der Rückschritt; liegt er zu tief, geht es über Sprünge nach oben.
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
export const EREIGNISTYPEN = ['station', 'pruefung', 'nachpruefung', 'sprung', 'klasse'];

// ---------- Anlegen ----------

let zaehler = 0;
const neueId = (praefix) => `${praefix}_${Date.now().toString(36)}${(zaehler++).toString(36)}`;
export const heute = (jetzt = new Date()) => jetzt.toISOString().slice(0, 10);

export function neuesKind(name, klasse, { id = neueId('kind'), tag = heute(), start = 'mittel', vorgriff = 1 } = {}) {
  const kind = { id, name: String(name).trim(), klasse, start, vorgriff, angelegt: tag };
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
const istKlasse = (k) => [1, 2, 3, 4].includes(k);
const stufeGibtEs = (art, stufe) => Object.hasOwn(arten, art) && Number.isInteger(stufe) && stufe >= 1 && stufe <= arten[art].stufen.length;

export function pruefeKind(k) {
  const f = [];
  if (!k || typeof k !== 'object') return ['Kind ist kein Objekt'];
  if (!istId(k.id)) f.push('Kind: id fehlt oder ungültig');
  if (typeof k.name !== 'string' || !k.name.trim() || k.name.length > 40) f.push('Kind: Name fehlt oder ist zu lang');
  if (!istKlasse(k.klasse)) f.push('Kind: Klasse muss 1 bis 4 sein');
  if (k.start !== undefined && !STARTS.includes(k.start)) f.push('Kind: start muss leicht, mittel oder stark sein');
  if (k.vorgriff !== undefined && !(k.vorgriff === Infinity || (Number.isInteger(k.vorgriff) && k.vorgriff >= 0 && k.vorgriff <= 3))) f.push('Kind: vorgriff ungültig');
  if (!istTag(k.angelegt)) f.push('Kind: angelegt ist kein Datum');
  return f;
}

function pruefeFragen(fragen, anzahl, wo) {
  if (!Array.isArray(fragen) || fragen.length !== anzahl) return [`${wo}: braucht genau ${anzahl} Fragen`];
  const f = [];
  fragen.forEach((q, i) => {
    if (!q || !ERGEBNISSE.includes(q.ergebnis)) f.push(`${wo}: Frage ${i + 1} ohne gültiges Ergebnis`);
    else if (![0, 1, 2, 3].includes(q.hilfen)) f.push(`${wo}: Frage ${i + 1} hilfen muss 0 bis 3 sein`);
    else if (q.ergebnis === 'ohne' && q.hilfen > 0) f.push(`${wo}: Frage ${i + 1} ist „ohne Hilfe“, hat aber Hilfen`);
    else if (q.ergebnis === 'mit' && (q.hilfen < 1 || q.hilfen > 2)) f.push(`${wo}: Frage ${i + 1} „mit Hilfe“ braucht Hilfe 1 oder 2`);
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
  if (!stufeGibtEs(e.art, e.stufe)) f.push(`${wo}: Stufe ${String(e.art).slice(0, 20)} ${e.stufe} gibt es nicht`);
  if (e.typ === 'station') {
    if (!['eingabe', 'auswahl'].includes(e.antwortart)) f.push(`${wo}: antwortart ungültig`);
    if (!Number.isInteger(e.seed)) f.push(`${wo}: seed fehlt`);
    f.push(...pruefeFragen(e.fragen, STATION.fragen, wo));
  }
  if (e.typ === 'pruefung') {
    if (!Array.isArray(e.ziele) || !e.ziele.length) f.push(`${wo}: Prüfung ohne Ziele`);
    else {
      const erlaubt = stufeGibtEs(e.art, e.stufe) ? new Set(pruefziele(e.art, e.stufe).map(([a, s]) => `${a}:${s}`)) : new Set();
      for (const z of e.ziele) {
        if (!z || !stufeGibtEs(z.art, z.stufe)) { f.push(`${wo}: Ziel ungültig`); continue; }
        const zw = `${wo}, Ziel ${z.art} ${z.stufe}`;
        if (!erlaubt.has(`${z.art}:${z.stufe}`)) f.push(`${zw}: kein direkter Vorgänger`);
        if (!['eingabe', 'auswahl'].includes(z.antwortart)) f.push(`${zw}: antwortart ungültig`);
        if (!Number.isInteger(z.seed)) f.push(`${zw}: seed fehlt`);
        f.push(...pruefeFragen(z.fragen, PRUEFSTATION.fragenJeZiel, zw));
      }
    }
  }
  if (e.typ === 'nachpruefung' && typeof e.bestanden !== 'boolean') f.push(`${wo}: bestanden fehlt`);
  return f;
}

// Prüft einen ganzen Speicherstand, etwa beim Laden einer Sicherung. Wirft nie, sondern liefert die Fehler.
export function pruefeSpeicherstand(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['Speicherstand ist kein Objekt'];
  const f = [];
  if (s.version !== VERSION) f.push(`Version ${String(s.version).slice(0, 10)} wird nicht unterstützt`);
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

export function laden(json) {
  let s;
  try { s = JSON.parse(json); } catch { return { ok: false, fehler: ['kein gültiges JSON'] }; }
  const fehler = pruefeSpeicherstand(s);
  return fehler.length ? { ok: false, fehler } : { ok: true, kinder: s.kinder, ereignisse: s.ereignisse };
}

// ---------- Lernstand: aus den Ereignissen nachgerechnet ----------

const key = (a, s) => `${a}:${s}`;

/**
 * Rechnet die Ereignisse eines Kindes der Reihe nach durch.
 * Ergebnis:
 *   klasse       aktuelle Klasse
 *   stand        Map Art → höchste gekonnte Stufe (das, was front() und die anderen Regeln erwarten)
 *   stufen       Map 'art:stufe' → { bestandenAn: Tage mit bestandener Station, scheiternInFolge,
 *                                    stationen: Anzahl, gekonntSeit?, nachpruefung?: { zuletzt, bestanden },
 *                                    mitHilfen?: true, wenn alle Vorgänger saßen und die Stufe selbst hakt }
 *   pruefungOffen  Liste { art, stufe, ziele } nach zweimaligem Scheitern, bis eine Prüfung dazu kommt
 */
export function lernstand(kind, ereignisse) {
  // Der Start wirkt wie eine Einstufung beim Anlegen. Diese Stufen werden nicht nachgeprüft: Ob der Start passt,
  // zeigen die ersten Stationen, und der Rückschritt korrigiert ihn.
  let klasse = kind.klasse, stand = startStand(kind.klasse, kind.start ?? 'mittel');
  const stufen = new Map(), pruefungOffen = [];
  const st = (a, s) => { const k = key(a, s); if (!stufen.has(k)) stufen.set(k, { bestandenAn: [], scheiternInFolge: 0, stationen: 0 }); return stufen.get(k); };
  const gekonnt = (a, s) => (stand.get(a) ?? 0) >= s;
  const wirdGekonnt = (a, s, tag) => { const x = st(a, s); x.gekonntSeit ??= tag; x.nachpruefung ??= { zuletzt: tag, bestanden: 0 }; };
  // Nach Zurückstufen: Die Stufe und alle darüber in derselben Art müssen neu verdient werden.
  const vergessen = (a, ab) => { for (let s = ab; s <= arten[a].stufen.length; s++) stufen.delete(key(a, s)); };
  const nachHochstufen = (vorher, tag) => { for (const [a, s] of stand) for (let i = (vorher.get(a) ?? 0) + 1; i <= s; i++) wirdGekonnt(a, i, tag); };

  const eigene = ereignisse.filter((e) => e.kind === kind.id)
    .map((e, i) => [e, i]).sort(([a, i], [b, j]) => a.tag.localeCompare(b.tag) || i - j).map(([e]) => e);

  for (const e of eigene) {
    if (e.typ === 'klasse') { klasse = e.klasse; continue; }
    const x = st(e.art, e.stufe);
    if (e.typ === 'station') {
      x.stationen++;
      if (gekonnt(e.art, e.stufe)) continue; // Wiederholung einer gekonnten Stufe ändert nichts
      const bewertung = bewerteStation(e.fragen.map((q) => q.ergebnis), e.antwortart);
      if (bewertung === 'gekonnt') {
        x.scheiternInFolge = 0;
        delete x.mitHilfen;
        if (!x.bestandenAn.includes(e.tag)) x.bestandenAn.push(e.tag);
        if (x.bestandenAn.length >= 2) { const vorher = stand; stand = hochstufen(stand, e.art, e.stufe); nachHochstufen(vorher, e.tag); }
      } else if (bewertung === 'gescheitert') {
        if (++x.scheiternInFolge >= 2) {
          x.scheiternInFolge = 0;
          const ziele = pruefziele(e.art, e.stufe).map(([art, stufe]) => ({ art, stufe }));
          if (ziele.length && !pruefungOffen.some((p) => p.art === e.art && p.stufe === e.stufe))
            pruefungOffen.push({ art: e.art, stufe: e.stufe, ziele });
        }
      } else x.scheiternInFolge = 0;
    } else if (e.typ === 'pruefung') {
      const i = pruefungOffen.findIndex((p) => p.art === e.art && p.stufe === e.stufe);
      if (i >= 0) pruefungOffen.splice(i, 1);
      const wackelt = e.ziele.filter((z) => !vorgaengerSitzt(z.fragen.map((q) => q.ergebnis), z.antwortart));
      for (const z of wackelt) if (gekonnt(z.art, z.stufe)) { stand = zurueckstufen(stand, z.art, z.stufe); vergessen(z.art, z.stufe); }
      // Sitzen alle Vorgänger, liegt es an der Stufe selbst: weiter üben, mit Beispiel und Hilfen.
      if (!wackelt.length) x.mitHilfen = true;
    } else if (e.typ === 'nachpruefung') {
      if (!gekonnt(e.art, e.stufe)) continue;
      if (e.bestanden) { x.nachpruefung = { zuletzt: e.tag, bestanden: (x.nachpruefung?.bestanden ?? 0) + 1 }; }
      else { stand = zurueckstufen(stand, e.art, e.stufe); vergessen(e.art, e.stufe); }
    } else if (e.typ === 'sprung') {
      const vorher = stand; stand = hochstufen(stand, e.art, e.stufe); nachHochstufen(vorher, e.tag);
    }
  }
  return { klasse, stand, stufen, pruefungOffen };
}

// Zustand einer Stufe für die Anzeige: gesperrt, offen, in Arbeit oder gekonnt.
export function zustand(ls, art, stufe, vorgriff = 1) {
  if ((ls.stand.get(art) ?? 0) >= stufe) return 'gekonnt';
  const inFront = front(ls.stand, ls.klasse, vorgriff).some(([a, s]) => a === art && s === stufe);
  if (!inFront) return 'gesperrt';
  return (ls.stufen.get(key(art, stufe))?.stationen ?? 0) > 0 ? 'in Arbeit' : 'offen';
}

// Was heute ansteht: offene Prüfungen zuerst, dann fällige Nachprüfungen, dann die Front.
export function heuteDran(kind, ereignisse, tag = heute()) {
  const ls = lernstand(kind, ereignisse);
  const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const nachpruefen = [];
  for (const [k, x] of ls.stufen) {
    const [a, s] = k.split(':');
    if (!x.nachpruefung || (ls.stand.get(a) ?? 0) < +s) continue;
    const abstand = NACHPRUEFEN_NACH_TAGEN[Math.min(x.nachpruefung.bestanden, NACHPRUEFEN_NACH_TAGEN.length - 1)];
    if (tageZwischen(x.nachpruefung.zuletzt, tag) >= abstand) nachpruefen.push({ art: a, stufe: +s });
  }
  nachpruefen.sort((x, y) => x.art.localeCompare(y.art) || x.stufe - y.stufe);
  const gesperrt = new Set(ls.pruefungOffen.map((p) => key(p.art, p.stufe)));
  const ueben = front(ls.stand, ls.klasse, kind.vorgriff ?? 1)
    .filter(([a, s]) => !gesperrt.has(key(a, s)))
    .map(([art, stufe]) => ({ art, stufe, mitHilfen: !!ls.stufen.get(key(art, stufe))?.mitHilfen }));
  return { pruefungen: ls.pruefungOffen, nachpruefen, ueben };
}
