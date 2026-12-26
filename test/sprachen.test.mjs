// Tests für die zweite Sprache: Kataloge gleich vollständig, englische Schreibweise, Wahl der Sprache (Entscheidung 118).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { kataloge, sage, meldung, istMeldung, SPRACHEN, istSprache } from '../src/sprache/index.mjs';
import { WALD, LEITIDEEN_EN, NUR_RECHNUNG } from '../src/sprache/en.mjs';
import { WALD_NE, LEITIDEEN_NE, BIS_99 } from '../src/sprache/ne.mjs';
import { MODULE } from '../src/module.mjs';
import { zufall, station, beispiel } from '../src/stationen.mjs';
import { arten, LEITIDEEN } from '../src/hamburg.mjs';
import { oeffne, legeKindAn, aendereKind, geraeteSprache, waehleSprache, spracheVon, sicherung, ladeSicherung, SPRACHWAHL } from '../app/speicher.mjs';

const neueAblage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const { de, en, ne } = kataloge;

test('Jede id steht in jedem Katalog, keine zu viel', () => {
  assert.deepEqual(Object.keys(SPRACHEN), Object.keys(kataloge));
  for (const [sprache, katalog] of Object.entries(kataloge)) {
    assert.deepEqual(Object.keys(de.texte).filter((id) => !(id in katalog.texte)), [], `fehlt in ${sprache}`);
    assert.deepEqual(Object.keys(katalog.texte).filter((id) => !(id in de.texte)), [], `zu viel in ${sprache}`);
  }
});

test('Jede Art, jede Stufe und jede Leitidee hat einen englischen und einen nepalischen Namen', () => {
  for (const [sprache, wald, leitideen] of [['en', WALD, LEITIDEEN_EN], ['ne', WALD_NE, LEITIDEEN_NE]]) {
    assert.deepEqual(Object.keys(wald).sort(), Object.keys(arten).sort());
    assert.deepEqual(Object.keys(leitideen).sort(), Object.keys(LEITIDEEN).sort());
    for (const [art, { stufen }] of Object.entries(arten)) {
      assert.notEqual(sage(meldung('wald.art', { art }), sprache), '');
      assert.equal(wald[art].length, stufen.length + 1, `${art} (${sprache})`);
      stufen.forEach((_, i) => assert.equal(typeof wald[art][i + 1], 'string', `${art} Stufe ${i + 1} (${sprache})`));
    }
  }
});

// Der Rückfall auf Deutsch würde eine vergessene Übersetzung verstecken: Alles, was die Aufgaben zeigen, wird
// deshalb auf Englisch gesprochen und auf deutsche Wörter durchsucht. Auf Nepali dürfen lateinische Buchstaben nur
// in Einheiten stehen.
const DEUTSCH = /[äöüßÄÖÜ]|\b(und|der|das|ein|eine|ist|sind|mit|von|wie|viele?|nicht|zusammen|Uhr|Zehner|Einer|Hunderter|Tausender|Hälfte|mal|geteilt|Euro und|richtig|falsch|ja|nein|Aufgabe|Zahl|Stelle|Klasse|Stufe)\b/;
const LATEIN = /[a-zäöüß]/i, EINHEITEN = /(?<![a-z])(mm|cm|dm|km|m|kg|g|t|ml|l|ct)(?![a-z])/gi;
const fremd = { en: (t) => DEUTSCH.test(t), ne: (t) => LATEIN.test(t.replace(EINHEITEN, '')) };
const meldungen = (x) => (istMeldung(x) ? [x, ...meldungen(Object.values(x.werte ?? {}))] : Array.isArray(x) ? x.flatMap(meldungen)
  : x && typeof x === 'object' ? Object.values(x).flatMap(meldungen) : []);

for (const sprache of ['en', 'ne']) test(`Keine Aufgabe zeigt fremde Wörter (${sprache})`, () => {
  const funde = new Set(), gesehen = new Set();
  const pruefeText = (x, wo) => { const text = String(sage(x, sprache)); if (fremd[sprache](text) || /undefined|NaN|\[object/.test(text)) funde.add(`${wo} ${x.id}: ${text}`); };
  for (const [art, m] of Object.entries(MODULE)) for (let st = 1; st <= m.stufen.length; st++) {
    const aufgaben = m.stufen[st - 1].varianten.map((v) => beispiel(m, st, v, sprache)?.aufgabe).filter(Boolean);
    for (let seed = 1; seed <= 10; seed++) aufgaben.push(...station(m, zufall(seed * 31 + st), st));
    for (const a of aufgaben) for (const x of meldungen([m.darstellung(a), m.rechenweg(a), m.fehler?.(a) ?? []])) { gesehen.add(x.id); pruefeText(x, `${art} ${st}`); }
  }
  assert.ok(gesehen.size > 300, `nur ${gesehen.size} Texte gesehen`);
  assert.deepEqual([...funde].slice(0, 20), []);
});

test('Aus dem Deutschen übernommen werden nur ids, die es gibt', () => {
  for (const id of NUR_RECHNUNG) assert(id in de.texte, id);
});

test('Englische Schreibweise: Zahlen und Zeichen', () => {
  assert.equal(en.zahl(12500), '12,500');
  assert.equal(en.zahl(999), '999');
  assert.equal(de.zahl(2.05), '2,05');
  assert.equal(en.zahl(2.05), '2.05');
  assert.equal(sage(meldung('raum.ziel'), 'de'), 'Z');
  assert.equal(sage(meldung('raum.ziel'), 'en'), 'F');
});

test('Nepalische Schreibweise: Lakh, Zahlwörter, Reihenfolge in der Zeile, Vorlesen', () => {
  assert.equal(ne.zahl(12500), '12,500');
  assert.equal(ne.zahl(345678), '3,45,678');
  assert.equal(ne.zahl(1000000), '10,00,000');
  assert.equal(ne.zahl(2.05), '2.05');
  assert.equal(BIS_99.length, 100);
  assert.equal(new Set(BIS_99).size, 100, 'jedes Zahlwort nur einmal');
  assert.equal(ne.zahlwort(0), 'शून्य');
  assert.equal(ne.zahlwort(407), 'चार सय सात');
  assert.equal(ne.zahlwort(345678), 'तीन लाख पैँतालीस हजार छ सय अठहत्तर');
  assert.equal(ne.zahlwort(1000000), 'दश लाख');
  assert.equal(ne.vorlesen('5 + 1 = ?'), '5 जोड 1 बराबर कति?');
  // „½ von 20 kg = ☐“ heißt „20 kg को ½ = ☐“. Felder und Teile bleiben dieselben.
  const m = MODULE.brueche, a = station(m, zufall(1), 1).find((x) => m.darstellung(x).zeile[0].zeichen?.id === 'groessen.bruch');
  const vorher = m.darstellung(a).zeile, nachher = ne.ordne(vorher);
  assert.equal(nachher.length, vorher.length);
  assert.equal(nachher[nachher.findIndex((t) => t.zeichen?.id === 'zeichen.gleich') - 1], vorher[0]);
  assert.deepEqual(ne.ordne([{ zahl: 1 }]), [{ zahl: 1 }]);
});

test('Sprache des Geräts: gewählt, sonst Deutsch bei vorhandenen Kindern, sonst der Browser', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  assert.equal(geraeteSprache(s, ablage, ['en-GB', 'de']), 'en');
  assert.equal(geraeteSprache(s, ablage, ['fr-FR', 'en']), 'en', 'die erste Sprache, die es gibt');
  assert.equal(geraeteSprache(s, ablage, ['ne-NP', 'en']), 'ne');
  assert.equal(geraeteSprache(s, ablage, ['fr-FR']), 'de');
  assert.equal(geraeteSprache(s, ablage), 'de');
  legeKindAn(ablage, s, { name: 'Mia', klasse: 2 });
  assert.equal(geraeteSprache(s, ablage, ['en-GB']), 'de', 'wer schon spielt, bleibt bei Deutsch');
  waehleSprache(ablage, 'en');
  assert.equal(geraeteSprache(s, ablage, ['de']), 'en');
  waehleSprache(ablage, 'xx');
  assert.equal(ablage.getItem(SPRACHWAHL), 'en', 'eine unbekannte Sprache wird nicht gemerkt');
  assert.equal(istSprache('toString'), false);
});

test('Sprache des Kindes: eigene vor der des Geräts, bleibt in der Sicherung und beim Ändern', () => {
  const ablage = neueAblage(), s = oeffne(ablage);
  const mia = legeKindAn(ablage, s, { name: 'Mia', klasse: 2, sprache: 'en' }), ben = legeKindAn(ablage, s, { name: 'Ben', klasse: 1, sprache: '' });
  assert.equal(spracheVon(mia, 'de'), 'en');
  assert.equal('sprache' in ben, false, 'ohne eigene Sprache fehlt das Feld');
  assert.equal(spracheVon(ben, 'en'), 'en');
  assert.equal(aendereKind(ablage, s, mia.id, { name: 'Mia S' }).sprache, 'en');
  const ziel = neueAblage(), t = oeffne(ziel);
  assert.equal(ladeSicherung(ziel, t, sicherung(s)).kinder, 2);
  assert.equal(oeffne(ziel).kinder.find((k) => k.id === mia.id).sprache, 'en');
  assert.equal(ziel.getItem(SPRACHWAHL), null, 'die Sprache des Geräts gehört nicht in die Sicherung');
  assert.equal('sprache' in aendereKind(ablage, s, mia.id, { sprache: '' }), false);
  // Ein Code, den diese Fassung nicht kennt, kostet kein Kind
  assert.equal(spracheVon({ sprache: 'xx' }, 'en'), 'en');
});

test('Manifest je Sprache: gleiche Seite, gleiche Symbole', async () => {
  const lies = async (n) => JSON.parse(await readFile(new URL(`../${n}`, import.meta.url), 'utf8'));
  const a = await lies('manifest.webmanifest');
  for (const sprache of ['en', 'ne']) {
    const b = await lies(`manifest-${sprache}.webmanifest`);
    assert.equal(b.lang, sprache);
    assert.equal(b.name, sage(meldung('app.titel'), sprache));
    for (const feld of ['id', 'start_url', 'scope', 'icons', 'display']) assert.deepEqual(b[feld], a[feld], feld);
  }
});
