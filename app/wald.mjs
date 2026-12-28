// Forest of Numbers, erster Ort „Ergänzen zur 10“ (Entscheidungen 121 und 122, docs/konzept.md): die Oberfläche.
// Ohne Wörter: Auf dem Bildschirm stehen nur Bilder, Zahlen und Zeichen. Alles ist mit einfachen Formen gezeichnet,
// damit zuerst geprüft werden kann, ob das Spielen selbst Freude macht.
// Was ein Rätsel ist und was richtig ist, entscheidet src/wald/zehn.mjs; hier wird gezeichnet und ausgespielt:
// Eine Antwort bekommt kein Kreuz, das Bild zeigt, was sie bewirkt (Plätze bleiben leer, Punkte passen nicht hinein).
// Adresse: ?seed=5 bringt immer dieselben Rätsel, ?schnell kürzt die Wartezeiten (für Tests).
import { ZIEL, VOLL_FUER_WEITER, VERSUCHE, leeresFeld, belegt, tippe, raetselFuer, beispiel, fehlt, pruefe, zeile, wertung,
  bestanden, leseStand, nachPhase, naechstePhase } from '../src/wald/zehn.mjs';

const wurzel = document.getElementById('wald');
const adresse = new URLSearchParams(location.search);
const TEMPO = adresse.has('schnell') ? 0.05 : 1;
let seed = Number(adresse.get('seed')) || Date.now() % 1e9;
const warte = (ms) => new Promise((r) => setTimeout(r, ms * TEMPO));

// Ohne localStorage (etwa im privaten Modus mancher Browser) spielt das Spiel, merkt sich aber nichts.
const SCHLUESSEL = 'primary-math-wald-zehn';
const ablage = (() => {
  try { localStorage.setItem('primary-math-probe', '1'); localStorage.removeItem('primary-math-probe'); return localStorage; }
  catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; }
})();
let stand = leseStand(ablage.getItem(SCHLUESSEL));
const merke = () => ablage.setItem(SCHLUESSEL, JSON.stringify(stand));

// ---------- Bausteine ----------
function fuelle(e, attr, kinder) {
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat(3)) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
const el = (tag, attr = {}, ...kinder) => fuelle(document.createElement(tag), attr, kinder);
const svg = (tag, attr = {}, ...kinder) => fuelle(document.createElementNS('http://www.w3.org/2000/svg', tag), attr, kinder);

// lauf zählt die Bildschirme. Was nach einer Wartezeit weitermachen will, prüft, ob sein Bildschirm noch da ist.
let lauf = 0;
function zeige(...kinder) {
  lauf += 1;
  wurzel.replaceChildren(...kinder.flat().filter(Boolean));
}

// Zeichen statt Wörter. Alle im Kästchen 24 × 24.
const zeichen = (farbe, ...formen) => svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: farbe, 'stroke-width': 3,
  'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, formen);
const ZEICHEN = {
  los: () => zeichen('#fff', svg('polygon', { points: '8,4 20,12 8,20', fill: '#fff' })),
  zurueck: () => zeichen('#1f2a24', svg('polyline', { points: '15,4 7,12 15,20' })),
  auge: () => zeichen('#1f2a24', svg('path', { d: 'M2 12Q12 2 22 12Q12 22 2 12Z', 'stroke-width': 2 }), svg('circle', { cx: 12, cy: 12, r: 3, fill: '#1f2a24' })),
  haken: () => zeichen('#fff', svg('polyline', { points: '4,13 10,19 20,6' })),
  weg: () => zeichen('#1f2a24', svg('polyline', { points: '20,12 5,12' }), svg('polyline', { points: '11,6 5,12 11,18' })),
  feld: () => zeichen('#1f2a24', svg('rect', { x: 2, y: 7, width: 20, height: 10, rx: 1, 'stroke-width': 2 }),
    [6, 10, 14, 18].map((x) => svg('line', { x1: x, y1: 7, x2: x, y2: 17, 'stroke-width': 1.5 })), svg('line', { x1: 2, y1: 12, x2: 22, y2: 12, 'stroke-width': 1.5 })),
};
const leer = () => el('span', { class: 'rund leer' });

// Das Wesen, das dabei ist: ein gelber Kreis mit Augen. Es hüpft, wackelt oder läuft über die Brücke.
function wesen(x, y) {
  return svg('g', { class: 'wesen sofort' }, svg('g', { class: 'innen' },
    svg('circle', { class: 'leib', cx: x, cy: y, r: 16 }),
    svg('circle', { class: 'auge', cx: x - 6, cy: y - 3, r: 2.6 }), svg('circle', { class: 'auge', cx: x + 6, cy: y - 3, r: 2.6 }),
    svg('path', { d: `M${x - 5} ${y + 5}Q${x} ${y + 10} ${x + 5} ${y + 5}`, fill: 'none', stroke: '#1f2a24', 'stroke-width': 2, 'stroke-linecap': 'round' })));
}
// Eine Bewegung neu anstoßen, auch wenn dieselbe gerade erst lief
function bewege(e, klasse) {
  e.classList.remove('hopp', 'nein');
  void e.getBoundingClientRect();
  e.classList.add(klasse);
}

// ---------- Bild 1: das Zehnerfeld ----------
const X0 = 30, Y0 = 84, Z = 52;
const ecke = (i) => ({ x: X0 + (i % 5) * Z, y: Y0 + Math.floor(i / 5) * Z });
const mitte = (i) => ({ cx: ecke(i).x + Z / 2, cy: ecke(i).y + Z / 2 });
const zellen = (attr = () => ({})) => Array.from({ length: ZIEL }, (_, i) => svg('rect', { class: 'zelle', ...ecke(i), width: Z, height: Z, ...attr(i) }));
const rahmenFeld = () => svg('rect', { class: 'rahmen', x: X0, y: Y0, width: 5 * Z, height: 2 * Z, rx: 6 });
const punkt = (i, klasse, verzug = 0) => svg('circle', { class: `punkt ${klasse}`, ...mitte(i), r: 19, style: `animation-delay:${verzug}s` });

function feldBild(da) {
  const w = wesen(160, 48), rahmen = rahmenFeld(), z = zellen(), neu = svg('g');
  const bild = svg('g', { class: 'bild' }, z, rahmen, Array.from({ length: da }, (_, i) => punkt(i, 'da')), neu);
  return {
    svg: svg('svg', { viewBox: '0 0 320 250', role: 'img', 'aria-label': `${da}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(
        ...Array.from({ length: erg.gelegt }, (_, k) => punkt(da + k, 'dazu rein', k * 0.12)),
        ...Array.from({ length: erg.zuViel }, (_, k) => svg('circle', { class: 'punkt dazu fallen', cx: 56 + k * 44, cy: 218, r: 19 })));
      await warte(300 + erg.gelegt * 120);
      for (const leere of z.slice(da + erg.gelegt)) leere.classList.add('loch');
      if (erg.richtig) rahmen.classList.add('voll');
      bewege(w, erg.richtig ? 'hopp' : 'nein');
      await warte(1000);
    },
    leere() {
      neu.replaceChildren();
      for (const zelle of z) zelle.classList.remove('loch');
      rahmen.classList.remove('voll');
      w.classList.remove('hopp', 'nein');
    },
  };
}

// ---------- Bild 2: die Brücke aus 10 Brettern ----------
const BX = 40, BW = 24, BY = 150;
const brett = (i, klasse, verzug = 0) => svg('rect', { class: `brett ${klasse}`, x: BX + i * BW + 1, y: BY, width: BW - 2, height: 12, rx: 3, style: `animation-delay:${verzug}s` });

function brueckeBild(da) {
  const w = wesen(20, BY - 16), neu = svg('g');
  const bild = svg('g', { class: 'bild' },
    svg('rect', { class: 'wasser', x: 40, y: 172, width: 240, height: 78 }),
    svg('path', { class: 'welle', d: 'M40 186q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0' }),
    svg('rect', { class: 'ufer', x: 0, y: BY, width: 40, height: 100 }), svg('rect', { class: 'ufer', x: 280, y: BY, width: 40, height: 100 }),
    // Die Lücken als gestrichelte Plätze, damit zu sehen ist, wo etwas hingehört
    Array.from({ length: ZIEL - da }, (_, k) => svg('rect', { class: 'zelle', x: BX + (da + k) * BW + 1, y: BY, width: BW - 2, height: 12, rx: 3, 'stroke-dasharray': '4 3', 'stroke-width': 1.5 })),
    Array.from({ length: da }, (_, i) => brett(i, 'da')), neu);
  const gehe = (x, y = 0) => { w.style.transform = `translate(${x - 20}px, ${y}px)`; };
  return {
    svg: svg('svg', { viewBox: '0 0 320 250', role: 'img', 'aria-label': `${da}` }, bild, w),
    async spiele(erg) {
      neu.replaceChildren(
        ...Array.from({ length: erg.gelegt }, (_, k) => brett(da + k, 'dazu rein', k * 0.12)),
        // Was zu viel ist, passt nicht hinein und liegt am anderen Ufer im Weg
        ...Array.from({ length: erg.zuViel }, (_, k) => svg('rect', { class: 'brett dazu rein', x: 284, y: BY - 14 - k * 14, width: 30, height: 12, rx: 3 })));
      await warte(300 + erg.gelegt * 120);
      w.classList.remove('sofort');
      const loch = BX + (da + erg.gelegt) * BW + BW / 2;
      gehe(erg.richtig ? 300 : erg.zuWenig ? loch : 262);
      await warte(950);
      if (erg.richtig) bewege(w, 'hopp');
      else if (erg.zuWenig) { w.classList.add('plumps'); gehe(loch, 70); }
      else bewege(w, 'nein');
      await warte(900);
    },
    leere() {
      neu.replaceChildren();
      w.classList.remove('hopp', 'nein', 'plumps');
      w.classList.add('sofort');
      w.style.transform = '';
    },
  };
}

// Ein Bündel zum Auswählen: so viele Punkte oder Bretter, in Reihen zu höchstens 5 (Kraft der Fünf)
function buendel(n, bild) {
  const reihen = n > 5 ? 2 : 1, breit = Math.min(n, 5) * 20, x0 = (104 - breit) / 2, y0 = (52 - reihen * 22) / 2;
  const teile = Array.from({ length: n }, (_, k) => {
    const x = x0 + (k % 5) * 20, y = y0 + Math.floor(k / 5) * 22;
    return bild === 'feld' ? svg('circle', { class: 'punkt dazu', cx: x + 10, cy: y + 11, r: 8.5 }) : svg('rect', { class: 'brett dazu', x: x + 1, y: y + 5, width: 18, height: 12, rx: 3 });
  });
  return svg('svg', { viewBox: '0 0 104 52', 'aria-hidden': 'true' }, teile);
}

// ---------- Die Hand, die vormacht ----------
function handBild() {
  return svg('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true' },
    svg('rect', { x: 14, y: 4, width: 13, height: 34, rx: 6.5, fill: '#fff', stroke: '#1f2a24', 'stroke-width': 2.5 }),
    svg('rect', { x: 10, y: 26, width: 34, height: 26, rx: 10, fill: '#fff', stroke: '#1f2a24', 'stroke-width': 2.5 }),
    svg('rect', { x: 15.5, y: 24, width: 10, height: 10, fill: '#fff' }));
}
// Die Hand kommt von der Mitte, geht zu einem Element und tippt darauf.
async function handZu(ziel) {
  const meiner = lauf, hand = el('div', { class: 'hand' }, handBild());
  const wo = (r) => { const a = wurzel.getBoundingClientRect(); return `translate(${r.left - a.left + r.width / 2 - 20}px, ${r.top - a.top + r.height / 2 - 6}px)`; };
  const a = wurzel.getBoundingClientRect();
  hand.style.transform = `translate(${a.width / 2 - 28}px, ${a.height / 2}px)`;
  wurzel.append(hand);
  void hand.getBoundingClientRect();
  hand.classList.add('da');
  hand.style.transform = wo(ziel.getBoundingClientRect());
  await warte(1100);
  hand.classList.add('tipp');
  await warte(400);
  setTimeout(() => hand.remove(), 500 * TEMPO);
  return meiner === lauf;
}

// ---------- Der Ort: ein Baum, der mit jeder Phase wächst ----------
function baumBild(stufe, neu) {
  const hoehe = [26, 60, 90, 110, 110].at(stufe), oben = 262 - hoehe;
  const klasse = (ab, name) => (neu && stufe === ab ? `${name} neu` : name);
  const laub = [[1, 160, oben - 18, 38], [2, 126, oben - 6, 30], [2, 194, oben - 6, 30], [3, 138, oben - 52, 32], [3, 184, oben - 52, 32]];
  const frucht = [[132, -62], [152, -78], [176, -74], [196, -56], [116, -18], [142, -34], [166, -40], [190, -28], [206, -8], [160, -8]];
  return svg('svg', { viewBox: '40 40 240 250', class: 'baum', role: 'img', 'aria-label': `${stufe}` },
    svg('ellipse', { class: 'boden', cx: 160, cy: 270, rx: 130, ry: 16 }),
    svg('rect', { class: 'stamm', x: 152, y: oben, width: 16, height: hoehe + 6, rx: 4 }),
    stufe === 0 && [svg('ellipse', { class: 'laub', cx: 148, cy: oben, rx: 13, ry: 7, transform: `rotate(-25 148 ${oben})` }),
      svg('ellipse', { class: 'laub', cx: 172, cy: oben, rx: 13, ry: 7, transform: `rotate(25 172 ${oben})` })],
    laub.filter(([ab]) => stufe >= ab).map(([ab, cx, cy, r]) => svg('circle', { class: klasse(ab, 'laub'), cx, cy, r })),
    stufe >= 4 && frucht.map(([x, dy], k) => svg('circle', { class: klasse(4, 'frucht'), cx: x, cy: oben + dy, r: 7, style: `animation-delay:${0.3 + k * 0.08}s` })),
    wesen(236, 250));
}

const schritte = (anzahl, jetzt, ergebnis = [], gross = false) => el('div', { class: gross ? 'schritte breit' : 'schritte' },
  Array.from({ length: anzahl }, (_, i) => el('span', { class: `schritt ${ergebnis.at(i) ?? (i === jetzt ? 'jetzt' : '')}` })));

// gewachsen: Der Baum ist gerade größer geworden. letzte: die Wertung der zehn Rechnungen aus Anwenden, als Punkte.
function zeigeOrt(gewachsen = false, letzte = null) {
  const los = el('button', { class: 'gross puls', 'aria-label': '▶', onclick: () => starte(naechstePhase(stand)) }, ZEICHEN.los());
  // Das freie Spiel bleibt offen, sobald es einmal gespielt ist
  const frei = stand.gewachsen >= 1 ? el('button', { class: 'neben', 'aria-label': '10', onclick: () => starte('spielen') }, ZEICHEN.feld()) : el('span', { class: 'neben versteckt' });
  zeige(
    el('div', { class: 'kopf mitte' }, letzte ? schritte(letzte.length, -1, letzte, true) : null),
    el('div', { class: 'buehne' }, baumBild(stand.gewachsen, gewachsen)),
    el('div', { class: 'weiter' }, frei, los, el('span', { class: 'neben versteckt' })));
}

function starte(phase) {
  seed += 1;
  if (phase === 'spielen') return zeigeSpielen();
  const rd = { phase, liste: raetselFuer(phase, seed), nr: 0, ergebnis: [] };
  // Vor den ersten Rätseln macht die Hand stumm ein Beispiel vor
  if (phase === 'entdecken') return zeigeRaetsel(rd, true);
  return zeigeRaetsel(rd);
}

function phaseFertig(phase, geschafft = true, letzte = null) {
  const vorher = stand.gewachsen;
  stand = nachPhase(stand, phase, geschafft);
  merke();
  zeigeOrt(stand.gewachsen > vorher, letzte);
}

// ---------- Phase 1: freies Spiel im Zehnerfeld ----------
function zeigeSpielen() {
  let feld = leeresFeld(), voll = 0, getippt = false;
  const w = wesen(160, 48), rahmen = rahmenFeld(), punkte = svg('g'), zahlVoll = el('b', {}, '0'), zahlFrei = el('b', {}, String(ZIEL));
  const weiter = el('button', { class: 'gross versteckt', 'aria-label': '▶', onclick: () => phaseFertig('spielen') }, ZEICHEN.los());
  const z = zellen((i) => ({ class: 'zelle tippbar lockt', onclick: () => tipp(i) }));
  function tipp(i) {
    const vorher = belegt(feld);
    feld = tippe(feld, i);
    if (!getippt) { getippt = true; for (const zelle of z) zelle.classList.remove('lockt'); }
    // Nur der neue Punkt springt hinein, die anderen bleiben ruhig liegen
    punkte.replaceChildren(...feld.map((da, k) => da && svg('circle', { class: k === i ? 'punkt da rein' : 'punkt da', ...mitte(k), r: 19, 'pointer-events': 'none' })).filter(Boolean));
    const n = belegt(feld);
    zahlVoll.textContent = String(n); zahlFrei.textContent = String(ZIEL - n);
    rahmen.classList.toggle('voll', n === ZIEL);
    if (n === ZIEL && vorher < ZIEL) {
      voll += 1;
      bewege(w, 'hopp');
      if (voll >= VOLL_FUER_WEITER) weiter.classList.replace('versteckt', 'puls');
    }
  }
  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: () => zeigeOrt() }, ZEICHEN.zurueck()), null, leer()),
    el('div', { class: 'buehne' }, svg('svg', { viewBox: '0 0 320 250' }, z, rahmen, punkte, w)),
    el('div', { class: 'zaehler' }, el('span', { class: 'voll' }, el('i'), zahlVoll), el('span', { class: 'frei' }, el('i'), zahlFrei)),
    el('div', { class: 'weiter' }, weiter));
  // Beim allerersten Mal zeigt die Hand, dass man tippen kann
  if (stand.gewachsen === 0) {
    const meiner = lauf;
    warte(500).then(() => meiner === lauf && !getippt && handZu(z.at(0))).then((da) => da && meiner === lauf && !getippt && tipp(0));
  }
}

// ---------- Phasen 2 bis 4: ein Rätsel ----------
// vormachen: Die Hand löst das Beispiel, das Kind schaut zu. Danach kommt das erste Rätsel der Runde.
function zeigeRaetsel(rd, vormachen = false) {
  const r = vormachen ? beispiel() : rd.liste.at(rd.nr);
  const bild = r.bild === 'feld' ? feldBild(r.da) : brueckeBild(r.da);
  let versuche = 0, hilfe = false, wert = '', gesperrt = vormachen;
  const buehne = el('div', { class: r.offen ? 'buehne' : 'buehne zu' }, bild.svg);
  // Das Auge öffnet die Rechnung als Bild. Das zählt als Hilfe.
  const auge = r.offen ? leer() : el('button', { class: 'rund', 'aria-label': '👁', onclick: () => {
    if (gesperrt) return;
    hilfe = true; buehne.classList.remove('zu'); auge.classList.add('leer');
  } }, ZEICHEN.auge());

  let feldEl = null;
  const teile = zeile(r);
  const zeileEl = teile && el('div', { class: 'zeile' }, teile.map((t) => (t === null ? (feldEl = el('span', { class: 'feld' }))
    : el('span', { class: typeof t === 'number' ? 'zahl' : 'zeichen' }, String(t)))));
  const schreibe = (text, klasse = '') => { if (feldEl) { feldEl.textContent = text; feldEl.className = `feld ${klasse}`; } };

  // Eingabe: Bündel oder Ziffern zur Auswahl, sonst der Ziffernblock
  const knoepfe = new Map();
  let eingabe, fertigKnopf = null;
  if (r.eingabe === 'tasten') {
    const tippe = (zeichen) => {
      if (gesperrt) return;
      wert = zeichen === 'weg' ? wert.slice(0, -1) : (wert + zeichen).slice(0, 2);
      schreibe(wert);
      fertigKnopf.disabled = wert === '';
    };
    fertigKnopf = el('button', { class: 'fertig', disabled: true, 'aria-label': '✓', onclick: () => antworte(Number(wert)) }, ZEICHEN.haken());
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) knoepfe.set(n, el('button', { onclick: () => tippe(String(n)) }, String(n)));
    eingabe = el('div', { class: 'tasten' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => knoepfe.get(n)),
      el('button', { class: 'weg', 'aria-label': '⌫', onclick: () => tippe('weg') }, ZEICHEN.weg()), knoepfe.get(0), fertigKnopf);
  } else {
    for (const n of r.wahl) knoepfe.set(n, el('button', { 'aria-label': String(n), onclick: () => antworte(n) }, r.eingabe === 'zahl' ? String(n) : buendel(n, r.bild)));
    eingabe = el('div', { class: 'wahl' }, [...knoepfe.values()]);
  }
  const markiere = (n) => { for (const [k, knopf] of knoepfe) knopf.classList.toggle('gewaehlt', k === n); };

  async function antworte(n) {
    if (gesperrt) return;
    gesperrt = true; versuche += 1;
    const meiner = lauf, erg = pruefe(r, n);
    if (r.eingabe !== 'tasten') markiere(n);
    schreibe(String(n), erg.richtig ? 'gut' : 'schlecht');
    // Das Bild spielt die Antwort aus, auch wenn es bis jetzt zu war
    buehne.classList.remove('zu');
    await bild.spiele(erg);
    if (meiner !== lauf) return;
    if (erg.richtig) return weiter(wertung({ versuche, hilfe, gezeigt: false }));
    await warte(300);
    if (meiner !== lauf) return;
    bild.leere(); markiere(null); wert = '';
    if (versuche >= VERSUCHE) return zeigeLoesung();
    schreibe('');
    if (fertigKnopf) fertigKnopf.disabled = true;
    gesperrt = false;
  }
  // Nach zwei falschen Versuchen zeigt die Hand die Lösung. Die Frage zählt dann als falsch.
  async function zeigeLoesung() {
    const meiner = lauf, n = fehlt(r);
    schreibe('');
    if (!await handZu(knoepfe.get(n))) return;
    if (r.eingabe !== 'tasten') markiere(n);
    schreibe(String(n), 'gezeigt');
    await bild.spiele(pruefe(r, n));
    if (meiner === lauf) weiter('falsch');
  }
  function weiter(wert) {
    if (vormachen) return zeigeRaetsel(rd);
    rd.ergebnis.push(wert); rd.nr += 1;
    if (rd.nr < rd.liste.length) return zeigeRaetsel(rd);
    if (rd.phase === 'anwenden') return phaseFertig(rd.phase, bestanden(rd.ergebnis), rd.ergebnis);
    return phaseFertig(rd.phase);
  }

  zeige(
    el('div', { class: 'kopf' }, el('button', { class: 'rund', 'aria-label': '←', onclick: () => zeigeOrt() }, ZEICHEN.zurueck()),
      vormachen ? null : schritte(rd.liste.length, rd.nr, rd.phase === 'anwenden' ? rd.ergebnis : rd.ergebnis.map(() => 'ohne')), auge),
    buehne, zeileEl, el('div', { class: 'eingabe' }, eingabe));

  if (vormachen) {
    const meiner = lauf, n = fehlt(r);
    warte(700).then(() => meiner === lauf && handZu(knoepfe.get(n))).then(async (da) => {
      if (!da || meiner !== lauf) return;
      markiere(n);
      await bild.spiele(pruefe(r, n));
      if (meiner !== lauf) return;
      await warte(500);
      if (meiner === lauf) weiter();
    });
  }
}

zeigeOrt();

// Installierbar und offline wie das Spiel mit Text (Entscheidung 65)
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
