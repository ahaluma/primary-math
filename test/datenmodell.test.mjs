import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  neuesKind, neuesEreignis, pruefeEreignis, pruefeSpeicherstand, speichern, laden, lernstand, zustand, heuteDran, waehlbar, VERSION, heute,
} from '../src/datenmodell.mjs';

const kind = neuesKind('Mia', 1, { id: 'kind_mia', tag: '2026-12-01' });
let n = 0;
const ev = (typ, daten, tag) => neuesEreignis(kind, typ, daten, { id: `ev_${++n}`, tag });
const fragen = (ohne, mit = 0) => [
  ...Array(ohne).fill({ ergebnis: 'ohne', hilfen: 0, variante: 'menge', sekunden: 5 }),
  ...Array(mit).fill({ ergebnis: 'mit', hilfen: 1, variante: 'menge', sekunden: 20 }),
  ...Array(10 - ohne - mit).fill({ ergebnis: 'falsch', hilfen: 3, variante: 'menge', fehler: ['um_eins'], sekunden: 40 }),
];
const station = (art, stufe, ohne, mit, tag) => ev('station', { art, stufe, seed: n, fragen: fragen(ohne, mit) }, tag);

test('ein neues Kind beginnt bei den Wurzeln', () => {
  const ls = lernstand(kind, []);
  assert.equal(ls.stand.size, 0);
  assert.equal(zustand(ls, 'zahlen', 1), 'offen');
  assert.equal(zustand(ls, 'plusminus', 1), 'gesperrt');
});

test('heute: der Tag nach der Uhr des Geräts, nicht nach UTC (Entscheidung 114)', () => {
  assert.equal(heute(new Date(2026, 11, 18, 0, 30)), '2026-12-18');
  assert.equal(heute(new Date(2026, 11, 17, 23, 59)), '2026-12-17');
  assert.equal(heute(new Date(2027, 0, 1, 5, 0)), '2027-01-01');
});

test('gekonnt nach zwei bestandenen Stationen nacheinander, auch am selben Tag (Entscheidung 119)', () => {
  const e1 = [station('zahlen', 1, 9, 1, '2027-02-01')];
  let ls = lernstand(kind, e1);
  assert.equal(zustand(ls, 'zahlen', 1), 'in Arbeit');
  ls = lernstand(kind, [...e1, station('zahlen', 1, 8, 1, '2027-02-01')]);
  assert.equal(zustand(ls, 'zahlen', 1), 'gekonnt');
  assert.equal(ls.stufen.get('zahlen:1').gekonntSeit, '2027-02-01');
  assert.equal(zustand(ls, 'zerlegen', 1), 'offen', 'der Nachfolger öffnet sich');
});

test('Eine nicht bestandene Station fängt neu an, eine andere Stufe dazwischen nicht (Entscheidung 119)', () => {
  const gut = (tag) => station('zahlen', 1, 10, 0, tag), schwach = station('zahlen', 1, 6, 1, '2027-02-02');
  const e = [gut('2027-02-01'), schwach, gut('2027-02-03')];
  assert.equal(zustand(lernstand(kind, e), 'zahlen', 1), 'in Arbeit');
  assert.equal(zustand(lernstand(kind, [...e, gut('2027-02-03')]), 'zahlen', 1), 'gekonnt');
  const andere = lernstand(kind, []).stand;
  assert.equal(waehlbar(andere, 1, 'lage', 1), true);
  assert.equal(zustand(lernstand(kind, [gut('2027-02-01'), station('lage', 1, 2, 0, '2027-02-01'), gut('2027-02-01')]), 'zahlen', 1), 'gekonnt');
});

test('Alte Stationen: an zwei Tagen bestanden bleibt gekonnt, auch mit Fehlversuch dazwischen (Entscheidung 119)', () => {
  const e = [station('zahlen', 1, 10, 0, '2026-12-01'), station('zahlen', 1, 6, 1, '2026-12-02'), station('zahlen', 1, 10, 0, '2026-12-03')];
  assert.equal(zustand(lernstand(kind, e), 'zahlen', 1), 'gekonnt');
});

test('Stationen auf gesperrten Stufen zählen nicht: kein Sprung am Wald vorbei (Entscheidung 80)', () => {
  // Mia (Klasse 1) spielt Plus und Minus Stufe 7 (Klasse 4) an zwei Tagen fehlerfrei, etwa aus einem alten Speicherstand.
  const e = [station('plusminus', 7, 10, 0, '2026-12-01'), station('plusminus', 7, 10, 0, '2026-12-02')];
  const ls = lernstand(kind, e);
  assert.equal(ls.stand.size, 0, 'nichts wird gekonnt, auch keine Vorgänger');
  assert.equal(ls.stufen.has('plusminus:7'), false, 'die Station wird gar nicht gezählt');
  assert.equal(zustand(ls, 'plusminus', 7), 'gesperrt');
  assert.equal(waehlbar(ls.stand, ls.klasse, 'plusminus', 7), false);
  assert.equal(waehlbar(ls.stand, ls.klasse, 'zahlen', 1), true, 'die Front ist wählbar');
  // Eine Stufe, die später in die Front kommt, zählt ab dann: Zahlen 2 vor Zahlen 1 gespielt zählt nicht.
  const spaeter = lernstand(kind, [station('zahlen', 2, 10, 0, '2026-12-01'), station('zahlen', 1, 10, 0, '2026-12-01'),
    station('zahlen', 1, 10, 0, '2026-12-02'), station('zahlen', 2, 10, 0, '2026-12-03')]);
  assert.equal(spaeter.stand.get('zahlen'), 1, 'Zahlen 2 hat erst eine zählende Station');
  assert.equal(waehlbar(spaeter.stand, spaeter.klasse, 'zahlen', 1), true, 'gekonnte Stufen bleiben zum Wiederholen wählbar');
  assert.equal(waehlbar(spaeter.stand, spaeter.klasse, 'zahlen', 2), true);
  assert.equal(waehlbar(spaeter.stand, spaeter.klasse, 'zahlen', 3), false);
});

// Ben startet stark in Klasse 1: die erste Stufe jeder Art aus Klasse 1 und alles darunter gilt als gekonnt,
// auch Zerlegen 1 und Zahlen 2. Zerlegen 2 steht in seiner Front.
const ben = neuesKind('Ben', 1, { id: 'kind_ben', tag: '2026-12-01', start: 'stark' });
const sb = (art, stufe, ohne, mit, tag) => neuesEreignis(ben, 'station', { art, stufe, seed: 1, fragen: fragen(ohne, mit) }, { id: `ev_${++n}`, tag });
const zweimal = () => [sb('zerlegen', 2, 1, 1, '2026-12-02'), sb('zerlegen', 2, 2, 0, '2026-12-03')];

test('zweimal gescheitert: die direkten Vorgänger kommen als normale Station wieder, die Stufe wartet', () => {
  const zw = zweimal();
  let dran = heuteDran(ben, zw, '2026-12-03');
  assert.deepEqual(dran.wiederholen, [{ art: 'zerlegen', stufe: 1, grund: 'rueckschritt' }, { art: 'zahlen', stufe: 2, grund: 'rueckschritt' }]);
  assert(!dran.ueben.some((x) => x.art === 'zerlegen'), 'die schwere Stufe wartet');
  // Zerlegen 1 nach der normalen Regel nicht gekonnt (7 ohne + 2 mit Hilfe) → gezielt zurückgestuft
  const nicht = [...zw, sb('zerlegen', 1, 7, 2, '2026-12-04')];
  let ls = lernstand(ben, nicht);
  assert.equal(ls.stand.get('zerlegen'), 0);
  assert.equal(ls.stand.get('plusminus'), 2, 'anderes bleibt gekonnt');
  dran = heuteDran(ben, nicht, '2026-12-04');
  assert.deepEqual(dran.wiederholen, [{ art: 'zahlen', stufe: 2, grund: 'rueckschritt' }], 'der andere Vorgänger kommt trotzdem dran');
  assert(dran.ueben.some((x) => x.art === 'zerlegen' && x.stufe === 1));
  // Zahlen 2 sitzt: Der Rückschritt ist erledigt, Zerlegen 1 wird neu verdient, ohne Sonderhilfe für Stufe 2
  ls = lernstand(ben, [...nicht, sb('zahlen', 2, 10, 0, '2026-12-04')]);
  assert.equal(ls.rueckschritte.length, 0);
  assert.equal(ls.stand.get('zahlen'), 2);
});

test('sitzen alle Vorgänger, bleibt die Stufe mit Beispiel und Hilfen in der Front', () => {
  const alle = [...zweimal(), sb('zerlegen', 1, 8, 1, '2026-12-04'), sb('zahlen', 2, 10, 0, '2026-12-04')];
  assert.equal(lernstand(ben, alle).stand.get('zerlegen'), 1, 'normale Bewertung: 8 ohne und 1 mit Hilfe sitzt');
  const dran = heuteDran(ben, alle, '2026-12-04');
  assert.deepEqual(dran.wiederholen, []);
  assert.deepEqual(dran.ueben.find((x) => x.art === 'zerlegen'), { art: 'zerlegen', stufe: 2, mitHilfen: true, wackelt: true, zuletzt: '2026-12-04' });
  assert.equal(dran.ueben.at(0).art, 'zerlegen', 'was wackelt, kommt zuerst (Regel 4)');
  const spaeter = [...alle, sb('zerlegen', 2, 9, 1, '2026-12-05')];
  assert.equal(heuteDran(ben, spaeter, '2026-12-05').ueben.find((x) => x.art === 'zerlegen').mitHilfen, false, 'nach Bestehen ohne Sonderhilfe');
});

test('eine Wiederholung, die nicht fällig ist, ändert nichts', () => {
  assert.equal(lernstand(ben, [sb('zerlegen', 1, 1, 0, '2026-12-02')]).stand.get('zerlegen'), 1);
});

test('eine Station mit „weiter“ unterbricht die Folge des Scheiterns', () => {
  const alle = [sb('zerlegen', 2, 1, 0, '2026-12-02'), sb('zerlegen', 2, 6, 0, '2026-12-03'), sb('zerlegen', 2, 1, 0, '2026-12-04')];
  assert.equal(lernstand(ben, alle).rueckschritte.length, 0);
});

test('zweimal gescheitert ohne Vorgänger: gleich mit Beispiel und Hilfen weiter', () => {
  const alle = [station('zahlen', 1, 1, 0, '2026-12-02'), station('zahlen', 1, 2, 0, '2026-12-03')];
  const dran = heuteDran(kind, alle, '2026-12-03');
  assert.deepEqual(dran.wiederholen, []);
  assert.deepEqual(dran.ueben.find((x) => x.art === 'zahlen'), { art: 'zahlen', stufe: 1, mitHilfen: true, wackelt: true, zuletzt: '2026-12-03' });
});

test('Nachprüfung einmal nach 30 Tagen, als normale Station', () => {
  const gek = [station('zahlen', 1, 10, 0, '2026-12-01'), station('zahlen', 1, 10, 0, '2026-12-02')];
  assert.deepEqual(heuteDran(kind, gek, '2026-12-31').wiederholen, []);
  assert.deepEqual(heuteDran(kind, gek, '2027-01-01').wiederholen, [{ art: 'zahlen', stufe: 1, grund: 'nachpruefen' }]);
  assert.equal(lernstand(kind, [...gek, station('zahlen', 1, 1, 0, '2026-12-20')]).stand.get('zahlen'), 1, 'vor dem Termin zählt sie nicht');
  const ok = [...gek, station('zahlen', 1, 9, 1, '2027-01-01')];
  assert.equal(lernstand(kind, ok).stufen.get('zahlen:1').nachgeprueft, true);
  assert.deepEqual(heuteDran(kind, ok, '2027-06-01').wiederholen, [], 'danach nie wieder');
  const ls = lernstand(kind, [...gek, station('zahlen', 1, 7, 2, '2027-01-01')]);
  assert.equal(ls.stand.get('zahlen'), 0, 'nicht gekonnt: gezielt zurückgestuft');
  assert.equal(ls.stufen.has('zahlen:1'), false, 'muss neu verdient werden');
});

test('Klassenwechsel öffnet neue Knoten eine Klasse voraus', () => {
  const k2 = ev('klasse', { klasse: 2 }, '2026-12-01');
  assert.equal(lernstand(kind, [k2]).klasse, 2);
});

test('Ereignisse werden beim Anlegen geprüft', () => {
  assert.throws(() => ev('station', { art: 'gibtsnicht', stufe: 1, seed: 1, fragen: fragen(10) }, '2026-12-01'));
  assert.throws(() => ev('station', { art: 'zahlen', stufe: 9, seed: 1, fragen: fragen(10) }, '2026-12-01'));
  assert.throws(() => ev('station', { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(5) .slice(0, 9) }, '2026-12-01'));
  assert.throws(() => ev('sprung', { art: 'zahlen', stufe: 2 }, '2026-12-01'), /unbekannter Typ/, 'keine Sprungprüfung mehr');
  assert.deepEqual(pruefeEreignis({ id: 'x', kind: 'k', tag: '2026-12-01', typ: 'station', art: 'zahlen', stufe: 1, seed: 1,
    fragen: [{ ergebnis: 'ohne', hilfen: 2 }, ...fragen(9)] }).length, 1);
  assert.throws(() => neuesKind('', 1));
  assert.throws(() => neuesKind('Ben', 5));
});

test('Speicherstand: speichern und laden ergibt denselben Lernstand', () => {
  const alle = [station('zahlen', 1, 10, 0, '2026-12-01'), station('zahlen', 1, 10, 0, '2026-12-02')];
  const r = laden(speichern([kind], alle));
  assert(r.ok, r.fehler?.join());
  assert.deepEqual(lernstand(r.kinder[0], r.ereignisse).stand, lernstand(kind, alle).stand);
});

test('Speicherstand: kaputte oder fremde Daten werden abgelehnt, ohne zu werfen', () => {
  assert.equal(laden('{nicht json').ok, false);
  assert.equal(laden('null').ok, false);
  assert.equal(laden('[]').ok, false);
  assert.equal(laden(JSON.stringify({ version: 99, kinder: [], ereignisse: [] })).ok, false);
  assert.equal(laden(JSON.stringify({ version: VERSION, kinder: 5, ereignisse: [] })).ok, false);
  // Ein ungültiges Kind kommt nicht hinein, auch wenn der Rest gelesen wird (Entscheidung 83)
  const boese = laden(JSON.stringify({ version: VERSION, kinder: [{ ...kind, name: '<img src=x onerror=alert(1)>'.repeat(5) }], ereignisse: [] }));
  assert.deepEqual([boese.ok, boese.kinder, boese.verworfen], [true, [], 1]);
  const fremd = { id: 'ev_x', kind: 'kind_unbekannt', tag: '2026-12-01', typ: 'klasse', klasse: 2 };
  assert.deepEqual(pruefeSpeicherstand({ version: VERSION, kinder: [kind], ereignisse: [fremd] }), ['Ereignis ev_x: Kind gibt es nicht']);
  assert.deepEqual(pruefeSpeicherstand({ version: VERSION, kinder: [kind, kind], ereignisse: [] }), ['zwei Kinder mit derselben id']);
  assert(pruefeSpeicherstand({ version: VERSION, kinder: [kind], ereignisse: [null, 5, 'x'] }).length >= 3);
});

test('Laden ist nachsichtig: Ein ungültiger Eintrag wird übersprungen, der Rest bleibt (Entscheidung 83)', () => {
  const gut = [ev('station', { art: 'zahlen', stufe: 1, seed: 1, fragen: fragen(10) }, '2026-12-01'), ev('klasse', { klasse: 2 }, '2026-12-02')];
  const ben = neuesKind('Ben', 2, { id: 'kind_ben', tag: '2026-12-01' });
  const schlecht = [
    { ...gut[0], id: 'ev_a', art: 'gibt_es_nicht_mehr' },            // Art umbenannt oder entfernt
    { ...gut[0], id: 'ev_b', stufe: 99 },                            // Stufe entfallen
    { ...gut[0], id: 'ev_c', fragen: gut[0].fragen.slice(0, 9) },    // beschädigt
    { ...gut[1], id: 'ev_d', kind: 'kind_weg' },                     // sein Kind fehlt
    { ...gut[0] },                                                   // dieselbe id noch einmal
    null,
  ];
  const r = laden(JSON.stringify({ version: VERSION, kinder: [kind, { ...ben, klasse: 9 }, kind], ereignisse: [...gut, ...schlecht] }));
  assert.equal(r.ok, true);
  assert.deepEqual(r.kinder, [kind], 'das ungültige Kind und das doppelte fehlen');
  assert.deepEqual(r.ereignisse, gut, 'die gültigen Ereignisse in ihrer Reihenfolge');
  assert.equal(r.verworfen, 2 + schlecht.length);
  assert(r.fehler.length >= r.verworfen && r.fehler.every((f) => typeof f === 'string'));
  // Ein Stand ohne Fehler: nichts verworfen
  assert.equal(laden(speichern([kind], gut)).verworfen, 0);
});

test('Start im Profil: leicht, mittel, stark', async () => {
  const { startStand, lernstand: ls } = await import('../src/datenmodell.mjs');
  const { arten } = await import('../src/hamburg.mjs');
  const klasseDerHoechsten = (stand) => Math.max(0, ...[...stand].filter(([, s]) => s).map(([a, s]) => arten[a].stufen[s - 1].klasse));
  // Klasse 1: leicht und mittel beginnen bei null, stark mit der ersten Stufe jeder Art aus Klasse 1
  assert.equal(startStand(1, 'leicht').size, 0);
  assert.equal(startStand(1, 'mittel').size, 0);
  assert(startStand(1, 'stark').get('zahlen') >= 1, 'stark beginnt mitten in Klasse 1');
  // Klasse 3
  assert.equal(klasseDerHoechsten(startStand(3, 'leicht')), 1);
  assert.equal(klasseDerHoechsten(startStand(3, 'mittel')), 2);
  assert.equal(klasseDerHoechsten(startStand(3, 'stark')), 3);
  assert.equal(startStand(3, 'mittel').get('plusminus'), 5, 'Plus und Minus bis 100 mit Übergang gekonnt');
  assert.equal(startStand(3, 'stark').get('plusminus'), 6);
  // mittel ist Standard, und nichts vom Start wird nachgeprüft
  const k3 = neuesKind('Ali', 3, { id: 'kind_ali', tag: '2026-12-01' });
  assert.equal(k3.start, 'mittel');
  const l = ls(k3, []);
  assert.deepEqual(l.stand, startStand(3, 'mittel'));
  assert.deepEqual(heuteDran(k3, [], '2027-06-01').wiederholen, []);
  assert.throws(() => neuesKind('Ali', 3, { start: 'sehr stark' }));
});

// ---------- Regel 4: Auswahl in der Front (Entscheidung 64) ----------

test('Front in Reihenfolge: was wackelt zuerst, dann was am längsten nicht dran war', () => {
  const k = neuesKind('Ida', 1, { id: 'kind_ida', tag: '2026-12-01' });
  const st = (art, stufe, ohne, mit, tag) => neuesEreignis(k, 'station', { art, stufe, seed: 1, fragen: fragen(ohne, mit) }, { id: `ev_${++n}`, tag });
  const evs = [st('uhr', 1, 10, 0, '2026-12-01'), st('lage', 1, 6, 1, '2026-12-02'), st('figuren', 1, 10, 0, '2026-12-03')];
  const { ueben } = heuteDran(k, evs, '2026-12-04');
  assert.equal(ueben.at(0).art, 'lage', 'die letzte Station dort war nicht gekonnt');
  assert.equal(ueben.at(0).wackelt, true);
  const nie = ueben.filter((x) => x.zuletzt === null).map((x) => x.art);
  assert.deepEqual(ueben.slice(1, 1 + nie.length).map((x) => x.art), [...nie].sort(), 'noch nie dran: danach, nach Art');
  assert.deepEqual(ueben.slice(1 + nie.length).map((x) => x.art), ['uhr', 'figuren'], 'dann der älteste Tag zuerst');
});

test('Etwa jede fünfte Station frischt eine gekonnte Stufe auf', () => {
  const k = neuesKind('Ida', 2, { id: 'kind_ida', tag: '2026-12-01' });   // Klasse 1 gilt als gekonnt
  const st = (art, stufe, tag) => neuesEreignis(k, 'station', { art, stufe, seed: 1, fragen: fragen(6, 1) }, { id: `ev_${++n}`, tag });
  const vier = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((t) => st('zahlen', 3, t));
  assert.deepEqual(heuteDran(k, vier.slice(0, 3), '2026-12-05').wiederholen, [], 'nach 3 Stationen noch nicht');
  const [w] = heuteDran(k, vier, '2026-12-05').wiederholen;
  assert.equal(w.grund, 'auffrischen');
  assert.notEqual(w.art, 'zahlen', 'eine Art, die noch nie dran war, vor der gerade geübten');
  // Eine Station auf der gekonnten Stufe setzt die Zählung zurück
  assert.deepEqual(heuteDran(k, [...vier, st(w.art, w.stufe, '2026-12-05')], '2026-12-06').wiederholen, []);
});

// Entscheidung 91: Zahlen hat eine Zwischenstufe 5 „bis 10 000“ bekommen. Ein Stand der Version 2 wird umgestellt.
test('Umstellen: Zahlen 5 von früher wird Zahlen 6, was das Kind kann, bleibt', async () => {
  const { laden: lade, umstellen: stelle } = await import('../src/datenmodell.mjs');
  const lea = neuesKind('Lea', 4, { id: 'kind_lea', tag: '2026-11-01' });
  const fr = (ohne) => Array.from({ length: 10 }, (_, i) => (i < ohne ? { ergebnis: 'ohne', hilfen: 0, variante: 'ordnen' } : { ergebnis: 'falsch', hilfen: 3, variante: 'ordnen' }));
  const alt = (id, tag, ohne, stufe = 5) => ({ id, kind: lea.id, tag, typ: 'station', art: 'zahlen', stufe, seed: 1, fragen: fr(ohne) });
  const evs = [alt('ev_a', '2026-11-02', 10), alt('ev_b', '2026-11-03', 10)];
  assert.deepEqual(stelle(evs, 2).map((e) => [e.stufe, e.uebernimmt]), [[6, 5], [6, 5]]);
  assert.deepEqual(stelle(evs, 3), evs, 'ein Stand der Version 3 bleibt, wie er ist');
  const r = lade(JSON.stringify({ version: 2, kinder: [lea], ereignisse: [...evs, alt('ev_c', '2026-11-04', 10, 3)] }));
  assert.equal(r.ok, true);
  assert.equal(r.verworfen, 0);
  assert.equal(r.ereignisse.find((e) => e.id === 'ev_c').stufe, 3, 'andere Stufen bleiben');
  // Lea startet in Klasse 4 mit Zahlen 4 gekonnt. Die alte Stufe 5 hat sie an zwei Tagen bestanden: Jetzt sitzen 5 und 6.
  assert.equal(lernstand(lea, r.ereignisse).stand.get('zahlen'), 6);
  // Eine nicht bestandene alte Station schenkt die neue Stufe nicht
  const schwach = lade(JSON.stringify({ version: 2, kinder: [lea], ereignisse: [alt('ev_d', '2026-11-02', 3)] }));
  assert.equal(lernstand(lea, schwach.ereignisse).stand.get('zahlen'), 4);
  assert.equal(pruefeEreignis({ ...alt('ev_e', '2026-11-02', 10, 6), uebernimmt: 4 }).length, 1, 'uebernimmt nur die Stufe darunter');
});
