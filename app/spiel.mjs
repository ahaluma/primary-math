// Oberfläche des Spiels im Browser: zeigt Stufenwahl, Fragen, Hilfen und Ergebnis.
// Was richtig ist und welche Hilfe kommt, entscheidet app/ablauf.mjs; hier wird nur gezeichnet.
// Alle Texte kommen aus dem Sprachkatalog (src/sprache/), Zahlen schreibt der Katalog.
import { zahlenModul, ZAHLEN } from '../src/knoten/zahlen.mjs';
import { sage, kataloge, meldung } from '../src/sprache/index.mjs';
import { neueRunde, aktuelleFrage, antworte, hilfebildZeigen, beispiel, vollstaendig, zaehle } from './ablauf.mjs';

const SPRACHE = 'de';
const katalog = kataloge[SPRACHE];
const t = (id, werte) => sage(meldung(id, werte), SPRACHE);
const zahlText = (x) => (Array.isArray(x) ? x.map(katalog.zahl).join(', ') : katalog.zahl(x));
const MAX_ZIFFERN = 7;

const wurzel = document.getElementById('spiel');
// gezeigt: Nummer der Frage auf dem Bildschirm. Nach einer richtigen Antwort ist die Runde schon weiter,
// die beantwortete Frage bleibt aber kurz mit „Richtig!“ stehen (nach der letzten gibt es keine aktuelle mehr).
let runde = null, gezeigt = 0, werte = [], aktiv = 0, meldungText = null, gesperrt = false;

// Kleiner Helfer für Elemente: el('div', { class: 'x', onclick }, kind1, kind2 …)
function el(tag, attr = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}

// ---------- Bilder ----------
const punkt = (voll) => el('span', { class: voll ? 'punkt voll' : 'punkt' });
function raster(spalten, zellen, klasse = '') {
  return el('div', { class: `raster ${klasse}`, style: `grid-template-columns: repeat(${spalten}, 1fr)` }, zellen);
}
function bild(b, a) {
  if (!b) return null;
  switch (b.typ) {
    case 'plaettchen': {
      const [sp, ze] = b.raster;
      return raster(sp, Array.from({ length: sp * ze }, (_, i) => (b.orte.includes(i) ? punkt(true) : el('span', { class: 'leer' }))), 'plaettchen');
    }
    case 'zehnerfeld': return raster(5, Array.from({ length: 10 }, (_, i) => punkt(i < b.da)), 'zehnerfeld');
    case 'zwanzigerfeld': return raster(10, Array.from({ length: 20 }, (_, i) => punkt(i < b.da)), 'zwanzigerfeld');
    case 'hunderterfeld': return raster(10, Array.from({ length: 100 }, (_, i) => punkt(i < b.da)), 'hunderterfeld');
    case 'stellenwerttafel': return el('table', { class: 'tafel' },
      el('tr', {}, b.stellen.map((k) => el('th', {}, t('stelle.kurz', { k })))),
      el('tr', {}, b.ziffern.map((z) => el('td', {}, z ?? ''))));
    case 'stellenmaterial': {
      // Hunderterplatte (10 × 10), Zehnerstange (10 Würfel), Einerpunkt. Leere Stellen zeigen nichts.
      const stueck = { H: () => el('span', { class: 'platte' }), Z: () => el('span', { class: 'stange' }), E: () => el('span', { class: 'einer' }) };
      return el('div', { class: 'material' }, b.stellen.filter((s) => s.z > 0 && stueck[s.k]).map((s) =>
        el('div', { class: `gruppe ${s.k}` }, Array.from({ length: s.z }, stueck[s.k]))));
    }
    case 'zahlkarten': return el('div', { class: 'karten' }, b.zahlen.map((z) => el('span', { class: 'karte' }, katalog.zahl(z))));
    case 'rechenstrich': {
      // Strich mit Einerstrichen von start bis start + Schritte. Beschriftet ist nur die Zahl der Aufgabe,
      // damit das Hilfebild die Lösung nicht verrät.
      const laenge = b.schritte.reduce((s, x) => s + x, 0), breite = 300, x = (n) => 10 + ((n - b.start) / laenge) * (breite - 20);
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', `0 0 ${breite} 60`); svg.setAttribute('class', 'strich');
      const linie = (x1, y1, x2, y2, k = '') => { const l = document.createElementNS(ns, 'line'); Object.entries({ x1, y1, x2, y2, class: k }).forEach(([p, v]) => l.setAttribute(p, v)); svg.append(l); };
      linie(x(b.start), 30, x(b.start + laenge), 30);
      for (let n = b.start; n <= b.start + laenge; n++) linie(x(n), (n - b.start) % 10 ? 24 : 16, x(n), (n - b.start) % 10 ? 36 : 44);
      if (a?.n !== undefined) {
        linie(x(a.n), 18, x(a.n), 42, 'markiert');
        const tx = document.createElementNS(ns, 'text');
        tx.setAttribute('x', x(a.n)); tx.setAttribute('y', 58); tx.setAttribute('text-anchor', 'middle'); tx.textContent = katalog.zahl(a.n);
        svg.append(tx);
      }
      return svg;
    }
    default: return el('div', {}, b.typ);
  }
}

// ---------- Rechenzeile ----------
// Ein Stellenkürzel (Z, E …) klebt an der Zahl oder dem Feld davor: 4Z 1E, nicht 4 Z 1 E.
const istKuerzel = (teil) => teil.zeichen?.id === 'stelle.kurz';
function zeile(d, felder, { aktivesFeld = -1, beimTippen } = {}) {
  let i = -1;
  const teile = d.zeile.map((teil) => {
    if (teil.feld) {
      const k = ++i, w = felder.at(k) ?? '';
      return el('button', { class: `feld${k === aktivesFeld ? ' aktiv' : ''}${w === '' ? ' frei' : ''}`, 'aria-label': teil.feld,
        onclick: beimTippen ? () => beimTippen(k) : null }, w === '' ? '' : katalog.zahl(Number(w)));
    }
    if (teil.zahl !== undefined) return el('span', { class: 'zahl' }, katalog.zahl(teil.zahl));
    if (teil.wort) return el('span', { class: 'wort' }, sage(teil.wort, SPRACHE));
    return el('span', { class: istKuerzel(teil) ? 'kuerzel' : 'zeichen' }, sage(teil.zeichen, SPRACHE));
  });
  const gruppen = [];
  teile.forEach((e, k) => {
    if (k > 0 && istKuerzel(d.zeile.at(k))) gruppen.push(el('span', { class: 'stelle' }, gruppen.pop(), e));
    else gruppen.push(e);
  });
  return el('div', { class: 'zeile' }, gruppen);
}

// ---------- Bildschirme ----------
function zeige(...inhalt) { wurzel.replaceChildren(...inhalt); }

function stufenwahl() {
  runde = null;
  zeige(el('main', { class: 'start' },
    el('h1', {}, t('app.titel')),
    el('h2', {}, t('wald.art', { art: 'zahlen' })),
    el('p', {}, t('app.waehle_stufe')),
    el('div', { class: 'stufen' }, ZAHLEN.map((e, i) => el('button', { class: 'stufe', onclick: () => starte(i + 1) },
      el('strong', {}, t('app.stufe', { n: i + 1 })), el('span', {}, t('app.klasse', { k: e.klasse })),
      el('small', {}, t('wald.stufe', { art: 'zahlen', stufe: i + 1 })))))));
}

function starte(stufe) {
  // ?seed=123 in der Adresse ergibt immer denselben Stapel, zum Nachstellen von Fehlern.
  const vorgabe = Number(new URLSearchParams(location.search).get('seed'));
  const seed = Number.isInteger(vorgabe) && vorgabe > 0 ? vorgabe : crypto.getRandomValues(new Uint32Array(1))[0];
  runde = neueRunde(zahlenModul, stufe, seed, SPRACHE);
  neueFrage();
}

function neueFrage() {
  if (runde.fertig) return ergebnis();
  gezeigt = runde.nr;
  const d = zahlenModul.darstellung(aktuelleFrage(runde));
  werte = d.eingabe.felder.map(() => '');
  aktiv = 0; meldungText = null; gesperrt = false;
  // Neue Variante in dieser Sitzung: erst das Beispiel, dann die Frage
  if (!gesehen.has(`${runde.stufe}:${aktuelleFrage(runde).variante}`)) return zeigeBeispiel(ersteAnsicht);
  ersteAnsicht();
}

// Die Frage zum ersten Mal zeigen. In Klasse 1 wird die Anweisung dabei von selbst vorgelesen.
function ersteAnsicht() {
  frage();
  if (klasse1()) vorlesen(sage(zahlenModul.darstellung(runde.fragen.at(gezeigt)).anweisung, SPRACHE));
}

const klasse1 = () => ZAHLEN.at(runde.stufe - 1).klasse === 1;

// Vorlesen mit der Sprachausgabe des Browsers, in der Sprache des Katalogs.
function vorlesen(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = katalog.sprachcode; u.rate = 0.9;
  speechSynthesis.speak(u);
}

function frage() {
  const a = runde.fragen.at(gezeigt), d = zahlenModul.darstellung(a), anweisung = sage(d.anweisung, SPRACHE);
  const fortschritt = el('div', { class: 'fortschritt' }, runde.fragen.map((_, i) =>
    el('span', { class: `schritt ${runde.ergebnisse[i] ?? (i === gezeigt ? 'jetzt' : '')}` })));
  const hilfen = runde.frage.texte;
  zeige(el('main', { class: 'frage' },
    el('header', {},
      el('button', { class: 'klein', onclick: stufenwahl }, '‹ ', t('app.zurueck')),
      el('span', {}, t('app.frage_von', { nr: gezeigt + 1, von: runde.fragen.length }))),
    fortschritt,
    el('section', { class: 'aufgabe' },
      el('p', { class: 'anweisung' }, anweisung),
      bild(d.bild, a),
      !gesperrt && hilfebildZeigen(runde) ? bild(d.bildAlsHilfe, a) : null,
      zeile(d, werte, { aktivesFeld: aktiv, beimTippen: (k) => { aktiv = k; frage(); } }),
      meldungText ? el('p', { class: `meldung ${meldungText.art}` }, meldungText.text) : null,
      hilfen.length ? hilfenListe(hilfen) : null),
    el('div', { class: 'werkzeuge' },
      el('button', { onclick: () => zeigeBeispiel(frage), disabled: gesperrt }, '👀 ', t('app.beispiel')),
      el('button', { onclick: () => vorlesen(anweisung), 'aria-label': t('app.vorlesen') }, '🔊')),
    ziffernblock()));
  // Neue Hilfen stehen unten: dorthin scrollen, damit das Kind sie sieht
  if (hilfen.length) { const f = wurzel.querySelector('.aufgabe'); f.scrollTop = f.scrollHeight; }
}

// Hilfen untereinander: der gezielte Satz hervorgehoben, dann „Hilfe 1“, „Hilfe 2“, nach dem dritten Fehlversuch
// „Lösung“. Vor dem ersten Fehlversuch ist keine Hilfe zu sehen (Entscheidung 55).
function hilfenListe(eintraege) {
  let n = 0;
  return el('div', { class: 'hilfen' }, eintraege.map((h) => {
    if (h.art === 'gezielt') return el('p', { class: 'gezielt' }, h.text);
    const titel = h.art === 'loesung' ? t('app.loesung') : t('app.hilfe_nr', { n: ++n });
    return el('p', { class: h.art }, el('strong', {}, titel, ': '), h.text);
  }));
}

function ziffernblock() {
  const taste = (inhalt, wenn, klasse = '') => el('button', { class: `taste ${klasse}`, onclick: wenn, disabled: gesperrt }, inhalt);
  return el('div', { class: 'block' },
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map((z) => taste(String(z), () => tippe(String(z)))),
    taste('⌫', loesche, 'loeschen'), taste('0', () => tippe('0')),
    el('button', { class: 'taste fertig', onclick: abgeben, disabled: gesperrt || !vollstaendig(werte) }, '✓'));
}

function tippe(z) {
  if (gesperrt || werte[aktiv].length >= MAX_ZIFFERN) return;
  werte[aktiv] = werte[aktiv] === '0' ? z : werte[aktiv] + z;
  meldungText = null;
  frage();
}
function loesche() {
  if (gesperrt) return;
  if (werte[aktiv] === '' && aktiv > 0) aktiv -= 1;
  else werte[aktiv] = werte[aktiv].slice(0, -1);
  frage();
}

function abgeben() {
  if (gesperrt) return;
  if (!vollstaendig(werte)) { aktiv = werte.findIndex((w) => w === ''); return frage(); }
  const a = aktuelleFrage(runde), r = antworte(runde, werte);
  if (r.richtig) {
    gesperrt = true; meldungText = { art: 'gut', text: t('app.richtig') };
    frage();
    setTimeout(neueFrage, 900);
  } else if (r.ergebnis === 'falsch') {
    gesperrt = true;
    zeige(el('main', { class: 'frage' }, el('section', { class: 'aufgabe' },
      el('p', { class: 'meldung schlecht' }, t('app.loesung_war', { l: zahlText(a.loesung) })),
      bild(zahlenModul.darstellung(a).bild, a),
      bild(zahlenModul.darstellung(a).bildAlsHilfe, a),
      zeile(zahlenModul.darstellung(a), [a.loesung].flat().map(String)),
      hilfenListe([...(r.gezielt ? [{ art: 'gezielt', text: r.gezielt }] : []), { art: 'loesung', text: r.loesungText }]),
      el('button', { class: 'gross', onclick: neueFrage }, t('app.weiter')))));
  } else {
    meldungText = { art: 'schlecht', text: t('app.nicht_ganz') };
    werte = werte.map(() => ''); aktiv = 0;
    frage();
  }
}

// „So geht das“ (Entscheidung 53): die einfachste Aufgabe der Variante mit eingetragener Lösung, darunter
// „So rechnest du“ (Hilfe 2) und die Lösung mit Bild. Kein Antwortfeld, zählt nie. Es kommt von selbst, wenn eine
// Variante zum ersten Mal drankommt, und jederzeit über den Knopf „Beispiel“. In Klasse 1 wird es vorgelesen.
const gesehen = new Set();
function zeigeBeispiel(weiter = frage) {
  const b = beispiel(runde), d = zahlenModul.darstellung(b.aufgabe);
  gesehen.add(`${runde.stufe}:${b.aufgabe.variante}`);
  const [, erster, loesung] = b.schritte.length >= 3 ? b.schritte : [null, ...b.schritte];
  const anweisung = sage(d.anweisung, SPRACHE);
  const vorlesenText = [anweisung, loesung].join(' ');
  zeige(el('main', { class: 'frage beispielseite' },
    el('header', {},
      el('button', { class: 'klein', onclick: stufenwahl }, '‹ ', t('app.zurueck')),
      el('span', {}, t('app.frage_von', { nr: gezeigt + 1, von: runde.fragen.length }))),
    el('section', { class: 'aufgabe' },
      el('p', { class: 'kopf' }, t('app.so_geht_das')),
      el('p', { class: 'anweisung' }, anweisung),
      bild(d.bild, b.aufgabe),
      zeile(d, [b.loesung].flat().map(String)),
      el('div', { class: 'hilfen' },
        erster ? el('p', { class: 'hilfe' }, el('strong', {}, t('app.so_rechnest_du'), ' '), erster) : null,
        el('p', { class: 'loesung' }, el('strong', {}, t('app.loesung'), ': '), loesung)),
      bild(d.bildAlsHilfe, b.aufgabe)),
    el('button', { class: 'gross zweit', onclick: () => vorlesen(vorlesenText) }, '🔊 ', t('app.vorlesen')),
    el('button', { class: 'gross', onclick: () => weiter() }, t('app.jetzt_ich'))));
  if (klasse1()) vorlesen(vorlesenText);
}

function ergebnis() {
  const z = zaehle(runde), stufe = runde.stufe;
  zeige(el('main', { class: 'ende' },
    el('h1', {}, t(`app.bewertung.${runde.bewertung}`)),
    el('div', { class: 'fortschritt gross' }, runde.ergebnisse.map((e) => el('span', { class: `schritt ${e}` }))),
    el('p', {}, t('app.ergebnis', z)),
    el('button', { class: 'gross', onclick: () => starte(stufe) }, t('app.nochmal')),
    el('button', { class: 'gross zweit', onclick: stufenwahl }, t('app.andere_stufe'))));
}

document.title = t('app.titel');
stufenwahl();
