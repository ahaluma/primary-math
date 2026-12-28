// Oberfläche des Spiels im Browser: zeigt Stufenwahl, Fragen, Hilfen und Ergebnis.
// Was richtig ist und welche Hilfe kommt, entscheidet app/ablauf.mjs; hier wird nur gezeichnet.
// Alle Texte kommen aus dem Sprachkatalog (src/sprache/), Zahlen schreibt der Katalog. Startseite und Elternseite
// stehen in der Sprache des Geräts, alles andere in der Sprache des Kindes (Entscheidung 118).
// Start: Das Kind tippt auf sein Profil, das Spiel startet die passende Station (Entscheidung 116). Selbst wählen
// geht weiter über die Stufenwahl. Jede fertige Station wird auf dem Gerät gespeichert (app/speicher.mjs). Daraus kommen der Stand in der
// Stufenwahl und die Anpassung der nächsten Station (Entscheidung 61). Mehrere Kinder je Gerät; Profile, Sicherung
// und Bericht stehen auf der Elternseite (app/eltern.mjs, Entscheidung 66). Installierbar und offline über
// manifest.webmanifest und sw.js (Entscheidung 65).
import { MODULE, SPIELBAR } from '../src/module.mjs';
import { sage, kataloge, meldung, SPRACHEN, istSprache } from '../src/sprache/index.mjs';
import { neueRunde, aktuelleFrage, antworte, hilfebildZeigen, beispiel, vollstaendig, zaehle, frageGezeigt, alsStation } from './ablauf.mjs';
import { oeffne, sicherungFaellig, kindVon, kinderVon, waehleKind, merkeStation, stufenwahl as wahlFuer, anpassungFuer, naechsteStation, geraeteSprache, waehleSprache, spracheVon } from './speicher.mjs';
import { sperre, kindFormular, elternseite } from './eltern.mjs';
import { zeigeKarte } from './karte.mjs';
import { note } from '../src/noten.mjs';
import { zellenAus, umschalten, umschaltenLinie } from '../src/raster.mjs';

// Die Sprache des Bildschirms, der gerade gezeigt wird. setzeSprache stellt auch die Seite selbst um: Titel, Sprache für
// Bildschirmleser und das Manifest, mit dem sich das Spiel installieren lässt.
let SPRACHE = 'de', katalog = kataloge[SPRACHE];
function setzeSprache(sprache) {
  SPRACHE = sprache; katalog = kataloge[sprache];
  document.documentElement.lang = sprache;
  document.title = t('app.titel');
  const manifest = sprache === 'de' ? 'manifest.webmanifest' : `manifest-${sprache}.webmanifest`, link = document.querySelector('link[rel="manifest"]');
  if (link.getAttribute('href') !== manifest) link.setAttribute('href', manifest);
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content = t('app.titel_kurz');
}
const t = (id, werte) => sage(meldung(id, werte), SPRACHE);
const zahlText = (x) => (Array.isArray(x) ? x.map(katalog.zahl).join(', ') : katalog.zahl(x));
// Auswahl (Entscheidung 104): der Text des Knopfs mit diesem Wert, etwa „<“
const wahlText = (d, w) => sage(d.eingabe.optionen.find((o) => o.wert === w)?.text ?? String(w), SPRACHE);
const antwortText = (d, x) => (d.eingabe.art === 'auswahl' ? wahlText(d, x) : zahlText(x));
const MAX_ZIFFERN = 7;

const wurzel = document.getElementById('spiel');
// Ohne localStorage (etwa im privaten Modus mancher Browser) spielt das Spiel, merkt sich aber nichts.
const ablage = (() => {
  try { localStorage.setItem('primary-math-probe', '1'); localStorage.removeItem('primary-math-probe'); return localStorage; }
  catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; }
})();
const speicher = oeffne(ablage);
// ?lang=en oder ?lang=ne in der Adresse wählt die Sprache für dieses Gerät, etwa für einen Link auf das Spiel.
const ausAdresse = new URLSearchParams(location.search).get('lang');
if (istSprache(ausAdresse)) {
  waehleSprache(ablage, ausAdresse);
  // Danach weg aus der Adresse: Sonst gälte sie nach jedem Neuladen wieder, auch wenn inzwischen anders gewählt wurde.
  const adresse = new URL(location.href); adresse.searchParams.delete('lang'); history.replaceState(null, '', adresse);
}
const spracheGeraet = () => geraeteSprache(speicher, ablage, navigator.languages ?? [navigator.language]);
// Beim ersten Start festhalten: Sonst gälte nach dem Anlegen des ersten Kindes die Regel für vorhandene Kinder, und ein
// englischer Browser spränge auf Deutsch.
waehleSprache(ablage, spracheGeraet());
// gezeigt: Nummer der Frage auf dem Bildschirm. Nach einer richtigen Antwort ist die Runde schon weiter,
// die beantwortete Frage bleibt aber kurz mit „Richtig!“ stehen (nach der letzten gibt es keine aktuelle mehr).
let runde = null, gezeigt = 0, werte = [], aktiv = 0, meldungText = null, gesperrt = false;
// angetippt: Plättchen, die das Kind beim Zählen schon angetippt hat (Orte im Raster), je Frage neu.
let angetippt = new Set();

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
// Felder: erst die blauen Punkte (da), dann die dazugelegten in Rot (dazu), dann die weggenommenen durchgestrichen
// (weg, beim Minus), der Rest leer. eins.i kreist einen Punkt ein, der anders ist als auf der Karte, eins.weg
// streicht ihn dazu durch (Nachbaraufgaben, Entscheidung 74).
const feldpunkt = (b, i) => {
  // ziel: der Punkt, bis zu dem ergänzt wird, eingekreist (Gleichungen mit Platzhaltern, Entscheidung 76)
  const dazu = b.dazu ?? 0, weg = b.weg ?? 0, e = (b.eins?.i === i ? ` eins${b.eins.weg ? ' weg' : ''}` : '') + (b.ziel === i ? ' ziel' : '');
  if (i >= b.da && i < b.da + dazu) return el('span', { class: `punkt voll dazu${e}` });
  if (i >= b.da + dazu && i < b.da + dazu + weg) return el('span', { class: `punkt voll weg${e}` });
  return el('span', { class: `punkt${i < b.da ? ' voll' : ''}${e}` });
};
function raster(spalten, zellen, klasse = '') {
  return el('div', { class: `raster ${klasse}`, style: `grid-template-columns: repeat(${spalten}, 1fr)` }, zellen);
}
// antippen: Plättchen lassen sich beim Zählen antippen und sind dann als gezählt markiert (Hilfe 1 bei der Menge:
// „Tippe jedes Plättchen einmal an“). Nochmal Tippen nimmt die Markierung zurück. Nur in der Frage, nicht im Beispiel.
function bild(b, a, { antippen = false, tippen = null, fest = [], tippenLinie = null } = {}) {
  if (!b) return null;
  // Körper skizzieren (Entscheidung 113): über dem Zeichenfeld steht das Bild des Körpers
  if (b.vorlage) return el('div', { class: 'mitvorlage' }, bild(b.vorlage, a), bild({ ...b, vorlage: undefined }, a, { antippen, tippen, fest, tippenLinie }));
  switch (b.typ) {
    case 'plaettchen': {
      const [sp, ze] = b.raster;
      const plaettchen = (i) => (!antippen ? punkt(true) : el('button', {
        class: `punkt voll${angetippt.has(i) ? ' gezaehlt' : ''}`, 'aria-pressed': angetippt.has(i) ? 'true' : 'false',
        onclick: () => { if (angetippt.has(i)) angetippt.delete(i); else angetippt.add(i); frage(); },
      }));
      return raster(sp, Array.from({ length: sp * ze }, (_, i) => (b.orte.includes(i) ? plaettchen(i) : el('span', { class: 'leer' }))), 'plaettchen');
    }
    // Der Teil in Blau, ein zweiter Teil (dazu, etwa beim Zerlegen) in Rot, der Rest leer
    case 'zehnerfeld': return raster(5, Array.from({ length: 10 }, (_, i) => feldpunkt(b, i)), 'zehnerfeld');
    case 'zwanzigerfeld': return raster(10, Array.from({ length: 20 }, (_, i) => feldpunkt(b, i)), 'zwanzigerfeld');
    case 'hunderterfeld': return raster(10, Array.from({ length: 100 }, (_, i) => feldpunkt(b, i)), 'hunderterfeld');
    // Punktefeld: Reihen zu je gleich vielen Punkten, nach 5 Spalten und 5 Reihen eine Lücke (Kraft der Fünf)
    // Die Lücke nach 5 Spalten ist eine eigene schmale Spalte; ein Rand am Punkt wirkte in der Rasterspalte nicht
    // (Entscheidung 77). Nach 5 Reihen trägt der Rand unten.
    case 'punktefeld': {
      const luecke = b.spalten > 5, zellen = [];
      for (let r = 0; r < b.reihen; r++) for (let s = 0; s < b.spalten; s++) {
        if (luecke && s === 5) zellen.push(el('span', { class: 'luecke' }));
        zellen.push(el('span', { class: `punkt voll${r === 4 && b.reihen > 5 ? ' fuenf-unten' : ''}` }));
      }
      const feld = raster(b.spalten + (luecke ? 1 : 0), zellen, 'punktefeld');
      if (luecke) feld.style.gridTemplateColumns = `repeat(5, auto) 4px repeat(${b.spalten - 5}, auto)`;
      return feld;
    }
    case 'stellenwerttafel': return el('table', { class: 'tafel' },
      el('tr', {}, b.stellen.map((k) => el('th', {}, t('stelle.kurz', { k })))),
      el('tr', {}, b.ziffern.map((z) => el('td', {}, z ?? ''))));
    case 'stellenmaterial': {
      // Hunderterplatte (10 × 10), Zehnerstange (10 Würfel), Einerpunkt. Leere Stellen zeigen nichts.
      // Eine Gruppe mit teil 'dazu' ist rot, mit teil 'weg' blass und durchgestrichen (Plus und Minus, Entscheidung 72).
      const stueck = { H: () => el('span', { class: 'platte' }), Z: () => el('span', { class: 'stange' }), E: () => el('span', { class: 'einer' }) };
      // Gruppen derselben Stelle stehen zusammen und brechen nicht auseinander (2H und noch 2H, Entscheidung 77).
      const paare = [];
      for (const s of b.stellen.filter((x) => x.z > 0 && stueck[x.k])) {
        const g = el('div', { class: `gruppe ${s.k} ${s.teil ?? ''}`.trim() }, Array.from({ length: s.z }, stueck[s.k]));
        if (paare.at(-1)?.k === s.k) paare.at(-1).gruppen.push(g); else paare.push({ k: s.k, gruppen: [g] });
      }
      return el('div', { class: 'material' }, paare.map((p) => el('div', { class: 'stelle' }, p.gruppen)));
    }
    case 'zahlkarten': return el('div', { class: 'karten' }, b.zahlen.map((z) => el('span', { class: 'karte' }, katalog.zahl(z))));
    // Schriftlich (Entscheidung 98): Stelle unter Stelle, das Rechenzeichen vor der letzten Zahl, darunter der Strich.
    // Das Ergebnis kommt ins Feld der Rechenzeile. Eine Spalte mehr als die längste Zahl, beim Plus für einen Übertrag.
    case 'schriftlich': {
      const n = Math.max(...b.zahlen.map((z) => String(z).length)) + (b.op === '+' ? 1 : 0);
      const kuerzel = ['E', 'Z', 'H', 'T', 'ZT', 'HT', 'M'].slice(0, n).reverse();
      const reihe = (z, zeichenText = '') => el('tr', {}, el('td', { class: 'op' }, zeichenText),
        [...String(z).padStart(n, ' ')].map((d) => el('td', {}, d.trim())));
      return el('table', { class: 'tafel schriftlich' },
        el('tr', {}, el('th', {}, ''), kuerzel.map((k) => el('th', {}, t('stelle.kurz', { k })))),
        b.zahlen.map((z, i) => reihe(z, i === b.zahlen.length - 1 ? b.op : '')));
    }
    // Rechenkarte: die bekannte Aufgabe mit Ergebnis, wie eine Karte der Einspluseins-Tafel (Entscheidung 73)
    case 'rechenkarte': return el('div', { class: 'rechenkarte' },
      el('span', { class: 'zahl' }, katalog.zahl(b.a)), el('span', { class: 'zeichen' }, t(b.minus ? 'zeichen.minus' : 'zeichen.plus')),
      el('span', { class: 'zahl' }, katalog.zahl(b.b)), el('span', { class: 'zeichen' }, t('zeichen.gleich')),
      el('span', { class: 'zahl' }, katalog.zahl(b.c)));
    // Päckchen (Entscheidung 102): die ersten Aufgaben untereinander, ausgerechnet; die nächste steht in der Rechenzeile.
    case 'paeckchen': return el('div', { class: 'paeckchen' }, b.zeilen.map(([a, op, c, e]) => el('div', { class: 'zeile' },
      el('span', { class: 'zahl' }, katalog.zahl(a)), el('span', { class: 'zeichen' }, op), el('span', { class: 'zahl' }, katalog.zahl(c)),
      el('span', { class: 'zeichen' }, t('zeichen.gleich')), el('span', { class: 'zahl' }, katalog.zahl(e)))));
    // Strichliste (Entscheidung 108): je Zeile der Name und die Striche, fünf als Bündel mit Querstrich
    case 'strichliste': return el('div', { class: 'strichliste' }, b.zeilen.map((z) => el('div', { class: 'zeile' },
      el('span', { class: 'name' }, sage(z.name, SPRACHE)),
      el('span', { class: 'striche' }, Array.from({ length: Math.ceil(z.n / 5) }, (_, k) => {
        const n = Math.min(5, z.n - k * 5);
        return el('span', { class: `buendel${n === 5 ? ' voll' : ''}` }, '|'.repeat(Math.min(n, 4)));
      })))));
    // Säulendiagramm (Entscheidung 108): Skala links mit Linien im Abstand schritt, Säulen mit Namen darunter
    case 'saeulen': {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      const B = 320, H = 230, links = 44, unten = 30, oben = 10, hoehe = H - unten - oben, y = (w) => H - unten - (w / b.oben) * hoehe;
      svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.setAttribute('class', 'saeulen');
      const neu = (name, attr) => { const e = document.createElementNS(ns, name); Object.entries(attr).forEach(([p, v]) => e.setAttribute(p, v)); svg.append(e); return e; };
      for (let w = 0; w <= b.oben; w += b.schritt) {
        neu('line', { x1: links, y1: y(w), x2: B - 6, y2: y(w), class: 'linie' });
        neu('text', { x: links - 6, y: y(w) + 5, 'text-anchor': 'end', class: 'skala' }).textContent = katalog.zahl(w);
      }
      const breite = (B - links - 10) / b.saeulen.length;
      b.saeulen.forEach((s, i) => {
        const x = links + 8 + i * breite;
        neu('rect', { x, y: y(s.n), width: breite - 16, height: y(0) - y(s.n), class: `saeule s${i}` });
        neu('text', { x: x + (breite - 16) / 2, y: H - 8, 'text-anchor': 'middle', class: 'name' }).textContent = sage(s.name, SPRACHE);
      });
      return svg;
    }
    // Geometrie (Entscheidung 110): Figuren als Punkte oder Kreise, Kästchen im Raster, Rechteck mit Seitenlängen
    case 'figuren': case 'kaestchen': case 'rechteck': case 'wuerfel': case 'koerper': {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      const neu = (name, attr) => { const e = document.createElementNS(ns, name); Object.entries(attr).forEach(([p, v]) => e.setAttribute(p, v)); svg.append(e); return e; };
      if (b.typ === 'figuren') {
        svg.setAttribute('viewBox', '0 0 320 200');
        for (const f of b.formen) {
          if (f.kreis) neu('circle', { cx: f.kreis[0], cy: f.kreis[1], r: f.kreis[2], class: `fig c${f.farbe}` });
          else neu('polygon', { points: f.punkte.map((p) => p.join(',')).join(' '), class: `fig c${f.farbe}` });
        }
      } else if (b.typ === 'kaestchen') {
        const k = 30;
        svg.setAttribute('viewBox', `0 0 ${b.breite * k + 2} ${b.hoehe * k + 2}`);
        for (let x = 0; x < b.breite; x++) for (let y = 0; y < b.hoehe; y++) neu('rect', { x: 1 + x * k, y: 1 + y * k, width: k, height: k, class: 'raster' });
        for (const [x, y, f] of b.zellen) neu('rect', { x: 1 + x * k, y: 1 + y * k, width: k, height: k, class: `zelle k${f}` });
        // Entscheidung 111: Zeichen in Kästchen (Formen, S und Z, Zahlen im Bauplan), Spiegelachse, Spaltennummern
        for (const [x, y, z, f] of b.zeichen ?? []) neu('text', { x: 1 + x * k + k / 2, y: 1 + y * k + k / 2 + 7, 'text-anchor': 'middle', class: `zeichen z${f}` }).textContent = z === 'Z' ? t('raum.ziel') : z === 'S' ? t('raum.start') : z;
        if (b.achse) neu('line', b.achse.x !== undefined ? { x1: 1 + b.achse.x * k, y1: -4, x2: 1 + b.achse.x * k, y2: b.hoehe * k + 6, class: 'achse' }
          : { x1: -4, y1: 1 + b.achse.y * k, x2: b.breite * k + 6, y2: 1 + b.achse.y * k, class: 'achse' });
        if (b.nummern) {
          svg.setAttribute('viewBox', `0 -22 ${b.breite * k + 2} ${b.hoehe * k + 24}`);
          for (let x = 0; x < b.breite; x++) neu('text', { x: 1 + x * k + k / 2, y: -6, 'text-anchor': 'middle', class: 'nummer' }).textContent = katalog.zahl(x + 1);
        } else if (b.achse) svg.setAttribute('viewBox', `0 -6 ${b.breite * k + 2} ${b.hoehe * k + 14}`);
        // Symmetrieachsen einzeichnen (Entscheidung 113): gewählte Linien gestrichelt, die Lösung grün; jede innere
        // Rasterlinie hat einen breiten unsichtbaren Streifen zum Antippen
        for (const [l, art] of b.linien ?? []) {
          const n = Number(l.slice(1));
          neu('line', l[0] === 's' ? { x1: 1 + n * k, y1: -4, x2: 1 + n * k, y2: b.hoehe * k + 6, class: `achse ${art}` }
            : { x1: -4, y1: 1 + n * k, x2: b.breite * k + 6, y2: 1 + n * k, class: `achse ${art}` });
        }
        if (b.linien) svg.setAttribute('viewBox', `-6 -6 ${b.breite * k + 14} ${b.hoehe * k + 14}`);
        if (tippenLinie) {
          for (let n = 1; n < b.breite; n++) neu('rect', { x: 1 + n * k - 7, y: 0, width: 14, height: b.hoehe * k, class: 'tippfeld' }).addEventListener('click', () => tippenLinie(`s${n}`));
          for (let n = 1; n < b.hoehe; n++) neu('rect', { x: 0, y: 1 + n * k - 7, width: b.breite * k, height: 14, class: 'tippfeld' }).addEventListener('click', () => tippenLinie(`w${n}`));
        }
        // Zeichenfeld (Entscheidung 112): jedes freie Kästchen lässt sich antippen, die Kästchen der Aufgabe nicht
        if (tippen) for (let x = 0; x < b.breite; x++) for (let y = 0; y < b.hoehe; y++) {
          if (fest.some(([a, c]) => a === x && c === y)) continue;
          neu('rect', { x: 1 + x * k, y: 1 + y * k, width: k, height: k, class: 'tippfeld' }).addEventListener('click', () => tippen(x, y));
        }
      } else if (b.typ === 'wuerfel') {
        // Würfelbauwerk schräg von vorne: hinten zuerst, in jeder Reihe von links nach rechts, jeder Turm von unten
        const s = 34, t = s / 2, D = b.hoehen.length, C = b.hoehen[0].length, H = Math.max(...b.hoehen.flat());
        const B = C * s + (D - 1) * t + t + 2, Ho = H * s + (D - 1) * t + t + 2;
        svg.setAttribute('viewBox', `0 0 ${B} ${Ho}`);
        b.hoehen.forEach((reihe, r) => reihe.forEach((h, c) => { for (let z = 0; z < h; z++) {
          const x = 1 + c * s + (D - 1 - r) * t, y = Ho - 1 - s - z * s - (D - 1 - r) * t;
          const p = (...pk) => pk.map((q) => q.join(',')).join(' ');
          neu('polygon', { points: p([x, y], [x + t, y - t], [x + s + t, y - t], [x + s, y]), class: `wf oben c${b.farbe}` });
          neu('polygon', { points: p([x + s, y], [x + s + t, y - t], [x + s + t, y + s - t], [x + s, y + s]), class: `wf seite c${b.farbe}` });
          neu('rect', { x, y, width: s, height: s, class: `wf vorne c${b.farbe}` });
        } }));
      } else if (b.typ === 'koerper') {
        // Körper nebeneinander, bei mehr als drei in zwei Reihen
        const n = b.koerper.length, proReihe = n > 3 ? Math.ceil(n / 2) : n, reihen = Math.ceil(n / proReihe);
        svg.setAttribute('viewBox', `0 0 ${proReihe * 100} ${reihen * 100}`);
        b.koerper.forEach(({ art, farbe }, i) => {
          const cx = (i % proReihe) * 100 + 50, cy = Math.floor(i / proReihe) * 100 + 50, c = `kf c${farbe}`;
          const poly = (pk, extra = '') => neu('polygon', { points: pk.map(([x, y]) => `${cx + x},${cy + y}`).join(' '), class: `${c}${extra}` });
          const kasten = (w, h, d) => { poly([[-w / 2, -h / 2 + d], [-w / 2 + d, -h / 2], [w / 2 + d, -h / 2], [w / 2, -h / 2 + d]], ' hell');
            poly([[w / 2, -h / 2 + d], [w / 2 + d, -h / 2], [w / 2 + d, h / 2], [w / 2, h / 2 + d]], ' dunkel');
            poly([[-w / 2, -h / 2 + d], [w / 2, -h / 2 + d], [w / 2, h / 2 + d], [-w / 2, h / 2 + d]]); };
          if (art === 'Würfel') kasten(50, 50, 16);
          else if (art === 'Quader') kasten(66, 36, 14);
          else if (art === 'Kugel') { neu('circle', { cx, cy, r: 34, class: c }); neu('ellipse', { cx: cx - 10, cy: cy - 12, rx: 9, ry: 6, class: 'glanz' }); }
          else if (art === 'Zylinder') { neu('rect', { x: cx - 26, y: cy - 30, width: 52, height: 60, class: c }); neu('ellipse', { cx, cy: cy + 30, rx: 26, ry: 9, class: c });
            neu('rect', { x: cx - 25, y: cy - 30, width: 50, height: 60, class: `${c} ohne` }); neu('ellipse', { cx, cy: cy - 30, rx: 26, ry: 9, class: `${c} hell` }); }
          else if (art === 'Kegel') { neu('ellipse', { cx, cy: cy + 28, rx: 30, ry: 10, class: c }); poly([[-30, 28], [0, -38], [30, 28]]); neu('path', { d: `M ${cx - 30} ${cy + 28} A 30 10 0 0 0 ${cx + 30} ${cy + 28}`, class: `${c} ohne linie` }); }
          else { poly([[-34, 26], [0, -38], [10, 34]]); poly([[10, 34], [0, -38], [36, 18]], ' dunkel'); }
        });
      } else {
        // Möglichst groß, die Seiten im richtigen Verhältnis
        const k = Math.min(36, 240 / b.a, 170 / b.b), w = b.a * k, h = b.b * k, x0 = (320 - w - 50) / 2, y0 = (220 - h - 30) / 2;
        svg.setAttribute('viewBox', '0 0 320 220');
        neu('rect', { x: x0, y: y0, width: w, height: h, class: 'fig c1' });
        neu('text', { x: x0 + w / 2, y: y0 + h + 22, 'text-anchor': 'middle', class: 'mass' }).textContent = `${katalog.zahl(b.a)} cm`;
        neu('text', { x: x0 + w + 8, y: y0 + h / 2 + 5, class: 'mass' }).textContent = `${katalog.zahl(b.b)} cm`;
      }
      svg.setAttribute('class', `geo ${b.typ}`);
      return svg;
    }
    // Formenmuster (Entscheidung 107): jede Form groß in ihrer Farbe
    case 'formen': return el('div', { class: 'formen' }, b.formen.map((f) => el('span', { class: `form f${'●▲■★'.indexOf(f)}` }, f)));
    // Geld (Entscheidung 106): Münzen rund, Scheine eckig, jedes Stück mit seinem Wert
    case 'muenzen': return el('div', { class: 'muenzen' }, b.stuecke.map((c) => {
      const art = c >= 500 ? `schein s${c / 100}` : c >= 100 ? 'muenze euro' : c >= 10 ? 'muenze gold' : 'muenze kupfer';
      return el('span', { class: art }, c >= 100 ? `${katalog.zahl(c / 100)} €` : `${katalog.zahl(c)} ct`);
    }));
    // Uhr (Entscheidung 106): Zifferblatt mit 1 bis 12, Minutenstrichen, kurzem Stunden- und langem Minutenzeiger
    case 'uhr': {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('class', 'uhr');
      const neu = (name, attr) => { const e = document.createElementNS(ns, name); Object.entries(attr).forEach(([p, v]) => e.setAttribute(p, v)); svg.append(e); return e; };
      const punkt = (grad, r) => [100 + r * Math.sin((grad * Math.PI) / 180), 100 - r * Math.cos((grad * Math.PI) / 180)];
      neu('circle', { cx: 100, cy: 100, r: 94, class: 'rand' });
      for (let i = 0; i < 60; i++) { const [x1, y1] = punkt(i * 6, i % 5 ? 88 : 82), [x2, y2] = punkt(i * 6, 92);
        neu('line', { x1, y1, x2, y2, class: i % 5 ? 'strich' : 'strich lang' }); }
      for (let i = 1; i <= 12; i++) { const [x, y] = punkt(i * 30, 68); neu('text', { x, y: y + 7, 'text-anchor': 'middle' }).textContent = katalog.zahl(i); }
      const zeiger = (grad, r, klasse) => { const [x, y] = punkt(grad, r); neu('line', { x1: 100, y1: 100, x2: x, y2: y, class: klasse }); };
      zeiger(((b.stunde % 12) + b.minute / 60) * 30, 46, 'stunde');
      zeiger(b.minute * 6, 80, 'minute');
      neu('circle', { cx: 100, cy: 100, r: 5, class: 'mitte' });
      return svg;
    }
    // Balkenwaage (Entscheidung 103): ein gerader Balken auf einem Ständer, links und rechts eine Schale mit Gewichten.
    // Das gesuchte Gewicht ist ein Stein mit Fragezeichen.
    case 'waage': {
      const schale = (seite) => el('div', { class: 'schale' }, seite.map((w) => el('span', { class: `gewicht${w === '?' ? ' luecke' : ''}` }, w === '?' ? '?' : katalog.zahl(w))));
      return el('div', { class: 'waage' }, el('div', { class: 'schalen' }, schale(b.links), schale(b.rechts)),
        el('div', { class: 'balken' }), el('div', { class: 'staender' }));
    }
    // Zahlenmauer (Entscheidung 101): Reihe für Reihe von oben nach unten, jede Reihe mittig über der darunter. Ein
    // versteckter Stein ist leer, die Lücke trägt ein Fragezeichen.
    case 'mauer': return el('div', { class: 'mauer' }, [...b.reihen].reverse().map((reihe) => el('div', { class: 'reihe' },
      reihe.map((w) => el('span', { class: `stein${w === '?' ? ' luecke' : ''}` }, w === null ? '' : w === '?' ? '?' : katalog.zahl(w))))));
    // Zahlenstrahl (Entscheidung 100): ein Ausschnitt mit Teilstrichen. Beschriftete Striche sind lang, jeder halbe Weg
    // dazwischen halb lang; ein Pfeil von oben zeigt auf den gesuchten Strich.
    case 'zahlenstrahl': {
      // Der Rand richtet sich nach der längsten Beschriftung: „4,000“ und „100 000“ sind sonst abgeschnitten (Entscheidung 118)
      const rand = Math.max(14, ...b.beschriftet.map((n) => 4 * katalog.zahl(n).length + 2));
      const breite = 320, x = (i) => rand + (i / b.anzahl) * (breite - 2 * rand), L = Math.round((b.beschriftet[1] - b.start) / b.schritt);
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', `0 0 ${breite} 76`); svg.setAttribute('class', 'strich zahlenstrahl');
      const neu = (name, attr) => { const e = document.createElementNS(ns, name); Object.entries(attr).forEach(([p, v]) => e.setAttribute(p, v)); svg.append(e); return e; };
      neu('line', { x1: x(0), y1: 40, x2: x(b.anzahl), y2: 40 });
      for (let i = 0; i <= b.anzahl; i++) {
        const lang = i % L === 0, halb = L % 2 === 0 && i % (L / 2) === 0;
        neu('line', { x1: x(i), y1: lang ? 28 : halb ? 32 : 35, x2: x(i), y2: lang ? 52 : halb ? 48 : 45 });
      }
      for (const n of b.beschriftet) neu('text', { x: x((n - b.start) / b.schritt), y: 70, 'text-anchor': 'middle' }).textContent = katalog.zahl(n);
      neu('path', { d: `M ${x(b.pfeil) - 7} 8 L ${x(b.pfeil) + 7} 8 L ${x(b.pfeil)} 24 Z`, class: 'pfeil' });
      return svg;
    }
    case 'rechenstrich': {
      // Strich mit Einerstrichen von start bis start + Schritte. Beschriftet sind nur die Zahlen in b.beschriftet,
      // die Zahlen der Aufgabe; pruefeDarstellung meldet eine Zahl der Lösung dort.
      const laenge = b.schritte.reduce((s, x) => s + x, 0), breite = 300, x = (n) => 10 + ((n - b.start) / laenge) * (breite - 20);
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', `0 0 ${breite} 60`); svg.setAttribute('class', 'strich');
      const linie = (x1, y1, x2, y2, k = '') => { const l = document.createElementNS(ns, 'line'); Object.entries({ x1, y1, x2, y2, class: k }).forEach(([p, v]) => l.setAttribute(p, v)); svg.append(l); };
      linie(x(b.start), 30, x(b.start + laenge), 30);
      for (let n = b.start; n <= b.start + laenge; n++) linie(x(n), (n - b.start) % 10 ? 24 : 16, x(n), (n - b.start) % 10 ? 36 : 44);
      for (const n of b.beschriftet ?? []) {
        linie(x(n), 18, x(n), 42, 'markiert');
        const tx = document.createElementNS(ns, 'text');
        tx.setAttribute('x', x(n)); tx.setAttribute('y', 58); tx.setAttribute('text-anchor', 'middle'); tx.textContent = katalog.zahl(n);
        svg.append(tx);
      }
      return svg;
    }
    case 'sprungstrich': {
      // Rechenstrich ohne Einteilung, wie im Schulbuch: ein Bogen je Schritt von start aus. Nicht maßstabsgetreu,
      // ein großer Schritt ist nur etwas breiter. Beschriftet sind nur die Zahlen in b.beschriftet (Teil und Ziel),
      // die Bögen selbst tragen keine Zahl, sonst stünde die Lösung da.
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), breite = 300;
      svg.setAttribute('viewBox', `0 0 ${breite} 82`); svg.setAttribute('class', 'strich');
      // Minus (erster Schritt kleiner 0): Die Sprünge gehen von rechts nach links, start steht rechts. Jeder Schritt
      // springt in seine eigene Richtung: 47 + 20 − 1 erst nach rechts, dann 1 zurück (Entscheidung 73). Ein Schritt
      // gegen die Richtung des ersten springt unter dem Strich, so kreuzen sich die Bögen nicht. Ein Schritt von 1 ist
      // schmal und flach, jeder Bogen hat eine Pfeilspitze (Entscheidung 74).
      const rueck = b.schritte.at(0) < 0, gewicht = b.schritte.map((x) => (Math.abs(x) === 1 ? 0.4 : 1 + Math.log10(Math.abs(x))));
      const summe = gewicht.reduce((s, g) => s + g, 0), halte = [{ n: b.start, x: rueck ? breite - 10 : 10 }];
      b.schritte.forEach((x, i) => halte.push({ n: halte.at(-1).n + x, x: halte.at(-1).x + Math.sign(x) * (gewicht[i] / summe) * (breite - 20) }));
      const neu = (tag, attr, wo = svg) => { const e = document.createElementNS(ns, tag); Object.entries(attr).forEach(([p, v]) => e.setAttribute(p, v)); wo.append(e); return e; };
      const marker = neu('marker', { id: 'pfeil', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, neu('defs', {}));
      neu('path', { d: 'M 0 0 L 10 5 L 0 10 z', class: 'pfeil' }, marker);
      const y = 45;
      neu('line', { x1: 10, y1: y, x2: breite - 10, y2: y });
      for (const [i, h] of halte.entries()) {
        const markiert = (b.beschriftet ?? []).includes(h.n);
        neu('line', { x1: h.x, y1: y - 8, x2: h.x, y2: y + 8, class: markiert ? 'markiert' : '' });
        // Am Rand steht die Zahl nach innen, sonst wird sie abgeschnitten (347 ganz rechts)
        const anker = h.x > breite - 30 ? 'end' : h.x < 30 ? 'start' : 'middle';
        if (markiert) neu('text', { x: h.x, y: y + 32, 'text-anchor': anker }).textContent = katalog.zahl(h.n);
        if (i > 0) {
          const x = b.schritte[i - 1], gegen = Math.sign(x) !== Math.sign(b.schritte[0]), hoehe = Math.abs(x) === 1 ? 14 : 34;
          const y0 = gegen ? y + 3 : y - 3, scheitel = gegen ? y0 + hoehe : y0 - hoehe;
          neu('path', { d: `M ${halte[i - 1].x} ${y0} Q ${(halte[i - 1].x + h.x) / 2} ${scheitel} ${h.x} ${y0}`, class: 'bogen', 'marker-end': 'url(#pfeil)' });
        }
      }
      return svg;
    }
    default: return el('div', {}, b.typ);
  }
}

// ---------- Rechenzeile ----------
// Ein Stellenkürzel (Z, E …) klebt an der Zahl oder dem Feld davor: 4Z 1E, nicht 4 Z 1 E.
const istKuerzel = (teil) => teil.zeichen?.id === 'stelle.kurz';
// Ein langes Zahlwort bricht nur an den Stellen um, die der Katalog nennt (<wbr>), nicht mitten im Wort.
const umbruchMoeglich = (text) => (katalog.umbruchTeile ? katalog.umbruchTeile(text) : [text])
  .flatMap((s, k) => (k ? [el('wbr'), s] : [s]));
function zeile(d, felder, { aktivesFeld = -1, beimTippen } = {}) {
  let i = -1;
  // Ein Katalog darf die Teile umstellen, wenn die Sprache es anders sagt („20 kg को ½“ statt „½ von 20 kg“)
  const reihe = katalog.ordne ? katalog.ordne(d.zeile) : d.zeile;
  const teile = reihe.map((teil) => {
    if (teil.feld) {
      const k = ++i, w = felder.at(k) ?? '';
      return el('button', { class: `feld${k === aktivesFeld ? ' aktiv' : ''}${w === '' ? ' frei' : ''}`, 'aria-label': teil.feld,
        onclick: beimTippen ? () => beimTippen(k) : null }, w === '' ? '' : d.eingabe.art === 'auswahl' ? wahlText(d, w)
        : d.eingabe.art === 'raster' ? katalog.zahl(zellenAus(w).length) : katalog.zahl(Number(w)));
    }
    if (teil.zahl !== undefined) return el('span', { class: 'zahl' }, katalog.zahl(teil.zahl));
    if (teil.wort) return el('span', { class: 'wort' }, umbruchMoeglich(sage(teil.wort, SPRACHE)));
    return el('span', { class: istKuerzel(teil) ? 'kuerzel' : teil.zeichen?.id === 'einheit' ? 'zeichen einheit' : 'zeichen' }, sage(teil.zeichen, SPRACHE));
  });
  const gruppen = [];
  teile.forEach((e, k) => {
    if (k > 0 && istKuerzel(reihe.at(k))) gruppen.push(el('span', { class: 'stelle' }, gruppen.pop(), e));
    else gruppen.push(e);
  });
  return el('div', { class: 'zeile' }, gruppen);
}

// ---------- Bildschirme ----------
function zeige(...inhalt) { wurzel.replaceChildren(...inhalt); }

// Für die Elternseite: die Helfer dieser Datei und der Weg zurück ins Spiel.
// angebot: das Ereignis beforeinstallprompt, wenn der Browser das Installieren anbietet (Chrome, Edge, Android).
let angebot = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); angebot = e; });
addEventListener('appinstalled', () => { angebot = null; });
// Sprachwahl (Entscheidung 118): ein Knopf je Sprache, danach wird der Bildschirm neu gezeichnet.
const sprachwahl = (neu) => el('div', { class: 'sprachwahl', role: 'group', 'aria-label': t('app.sprache') }, Object.entries(SPRACHEN).map(([k, name]) =>
  el('button', { class: k === SPRACHE ? 'gewaehlt' : '', type: 'button', lang: k, 'aria-pressed': k === SPRACHE ? 'true' : 'false',
    onclick: () => { waehleSprache(ablage, k); setzeSprache(k); neu(); } }, name)));
const umgebung = { el, zeige, t, sprachwahl, ablage, speicher, zumSpiel: () => startseite(), angebot: () => angebot };
// Der Link zur Elternseite sagt dazu, wenn eine Sicherung fällig ist (Entscheidung 67).
// Ebenso, wenn die Eltern etwas tun müssen: Der Speicher ist voll, oder beim Laden wurde etwas übersprungen (82, 83).
const elternLink = () => el('button', { class: 'klein eltern-link', onclick: () => { setzeSprache(spracheGeraet()); sperre(umgebung); } },
  t(speicher.ungespeichert || speicher.verworfen || speicher.kaputt ? 'app.eltern_hinweis'
    : sicherungFaellig(ablage, speicher).faellig ? 'app.eltern_sicherung' : 'app.eltern'));
const aktivesKind = () => kindVon(speicher, ablage);

// Arten, die schon ein Modul haben und sich spielen lassen (src/module.mjs, Entscheidung 69). Die Karte zeigt nur bei
// diesen den Knopf Spielen; er führt zur Stufenwahl dieser Art. art: die Art, deren Stufen gerade zur Wahl stehen.
let art = 'zahlen';
const waehleArt = (a) => { if (MODULE[a]) art = a; stufenwahl(); };
const zurKarte = () => zeigeKarte({ el, zeige, t, speicher, kind: aktivesKind(), zumSpiel: stufenwahl, spielbar: SPIELBAR, spielen: waehleArt });

// Startseite (Entscheidung 116): Wer spielt? Ein Knopf je Kind. Ein Tipp auf den Namen startet gleich die Station,
// die nach Lernstand und Klasse passt (naechsteStation in app/speicher.mjs). Daneben „Selbst aussuchen“ führt zur
// Stufenwahl dieses Kindes. Auch bei nur einem Kind kommt das Spiel hier an. Dazu der Weg zur Elternseite.
// Beim ersten Start wird das erste Kind angelegt (Name, Klasse, Start), ohne Sperre: Es gibt noch nichts zu schützen.
function startseite() {
  runde = null;
  setzeSprache(spracheGeraet());
  // Ist der gespeicherte Stand nicht lesbar, führt der erste Weg zur Elternseite: Dort steht, was passiert ist.
  if (!kinderVon(speicher).length) return speicher.kaputt ? elternseite(umgebung) : kindFormular(umgebung, null, startseite);
  zeige(el('main', { class: 'start' },
    sprachwahl(startseite),
    el('h1', {}, t('app.titel')),
    el('p', {}, t('app.wer_spielt')),
    el('div', { class: 'liste' }, kinderVon(speicher).map((k) => el('div', { class: 'profil' },
      el('button', { class: 'gross', onclick: () => losGehts(k) }, k.name),
      el('button', { class: 'klein', onclick: () => { waehleKind(ablage, k.id); stufenwahl(); } }, t('app.selbst_aussuchen'))))),
    el('p', { class: 'klein-text' }, t('app.tippe_namen')),
    // Forest of Numbers, das Spiel ohne Wörter (Entscheidung 122). Der Name ist ein Eigenname und in jeder Sprache gleich.
    el('a', { class: 'klein wald-link', href: 'wald.html' }, '🌳 Forest of Numbers'),
    elternLink()));
}

// Das Kind ist gewählt: die passende Station starten. Ist keine spielbare Station dran, wählt es selbst.
function losGehts(k = aktivesKind()) {
  if (!k) return startseite();
  waehleKind(ablage, k.id);
  setzeSprache(spracheVon(k, spracheGeraet()));
  const n = naechsteStation(speicher, k, SPIELBAR);
  if (!n) return stufenwahl();
  art = n.art;
  starte(n.stufe, startseite);
}

// Oben führt ein Knopf zur Karte mit allen Aufgabenarten (Entscheidung 68). Darunter die spielbaren Arten als
// Reiter (Entscheidung 69), dann die Stufen der gewählten Art.
// Die Abhängigkeiten aus dem Wald gelten (Entscheidung 80): Reiter gibt es nur für Arten, deren Knoten offen ist.
// Wählen darf das Kind gekonnte Stufen (zum Wiederholen) und die Stufen, die dran sind; die anderen sind gesperrt.
// Bei der nächsten Stufe steht, was noch fehlt. Gekonnte Stufen sind markiert, die nächste ist hervorgehoben.
// Sterne (Entscheidung 105): ★ je Klasse, die die Stufe über der des Kindes liegt. null bei keiner.
const sterneMarke = (n) => (n ? [' ', el('b', { class: 'sterne', title: t('app.sterne', { n }), 'aria-label': t('app.sterne', { n }) }, '★'.repeat(n))] : null);

function stufenwahl() {
  runde = null;
  const kind = aktivesKind();
  if (!kind) return startseite();
  setzeSprache(spracheVon(kind, spracheGeraet()));
  const w = wahlFuer(speicher, kind, SPIELBAR, art);
  art = w.art;
  zeige(el('main', { class: 'start' },
    el('header', {},
      el('strong', {}, kind.name),
      el('button', { class: 'klein', onclick: startseite }, t('app.wechseln'))),
    el('h1', {}, t('app.titel')),
    el('button', { class: 'gross zweit karte-link', onclick: zurKarte }, t('app.karte')),
    w.arten.length > 1 ? el('nav', { class: 'arten' }, w.arten.map((a) => el('button', {
      class: `art${a === art ? ' gewaehlt' : ''}`, 'aria-pressed': a === art ? 'true' : 'false', onclick: () => waehleArt(a) },
    t('wald.art', { art: a })))) : null,
    el('h2', {}, t('wald.art', { art })),
    el('p', {}, t('app.waehle_stufe')),
    el('div', { class: 'stufen' }, w.stufen.map((x) => el('button', {
      class: `stufe${x.gekonnt ? ' gekonnt' : ''}${x.naechste && x.waehlbar ? ' naechste' : ''}${x.waehlbar ? '' : ' gesperrt'}`,
      disabled: !x.waehlbar, onclick: () => starte(x.stufe) },
    el('strong', {}, t('app.stufe', { n: x.stufe })),
    el('span', {}, t('app.klasse', { k: x.klasse }), sterneMarke(x.sterne)),
    el('small', {}, t('wald.stufe', { art, stufe: x.stufe })),
    x.gekonnt ? el('em', {}, '✓ ', t('app.gekonnt'))
      : x.waehlbar ? (x.naechste ? el('em', {}, t('app.weiter_hier')) : null)
        : el('em', {}, '🔒 ', x.fehlt.length ? [t('karte.fehlt'), ' ', x.fehlt.map((f) => t('karte.fehlt_stufe', f)).join(', ')]
          : x.abKlasse ? t('karte.ab_klasse', { k: x.abKlasse }) : t('app.gesperrt'))))),
    w.stufen.some((x) => x.sterne) ? el('p', { class: 'klein-text' }, el('b', { class: 'sterne' }, '★'), ' ', t('app.sterne_erklaert')) : null,
    elternLink()));
}

// zurueck: wohin „Zurück“ in der Station führt, zur Stufenwahl oder zur Startseite, je nachdem, woher das Kind kam.
let zurueck = stufenwahl;
function starte(stufe, woher = stufenwahl) {
  const gewaehlt = wahlFuer(speicher, aktivesKind(), SPIELBAR, art).stufen.at(stufe - 1);
  if (!gewaehlt?.waehlbar) return stufenwahl();
  zurueck = woher;
  // ?seed=123 in der Adresse ergibt immer denselben Stapel, zum Nachstellen von Fehlern.
  const vorgabe = Number(new URLSearchParams(location.search).get('seed'));
  const seed = Number.isInteger(vorgabe) && vorgabe > 0 ? vorgabe : crypto.getRandomValues(new Uint32Array(1))[0];
  runde = neueRunde(MODULE[art], stufe, seed, SPRACHE, { anpassung: anpassungFuer(speicher, aktivesKind(), art, stufe) });
  runde.sterne = gewaehlt.sterne;   // auf jeder Frage oben zu sehen
  neueFrage();
}

function neueFrage() {
  if (runde.fertig) return ergebnis();
  gezeigt = runde.nr;
  const d = runde.modul.darstellung(aktuelleFrage(runde));
  werte = d.eingabe.felder.map(() => '');
  aktiv = 0; meldungText = null; gesperrt = false; angetippt = new Set();
  // Die Frage kommt sofort, auch bei einer neuen Variante. Das Beispiel gibt es nur über den Knopf (Entscheidung 78).
  frageGezeigt(runde);
  frage();
  if (klasse1()) vorlesen(vorleseText(runde.modul.darstellung(runde.fragen.at(gezeigt))));
}

// Anweisung und Geschichte (Sachaufgaben, Kombinatorik): beides wird vorgelesen (Entscheidung 109)
const vorleseText = (d) => [sage(d.anweisung, SPRACHE), ...d.zeile.filter((t) => t.wort).map((t) => sage(t.wort, SPRACHE))].join(' ');

const klasse1 = () => runde.modul.stufen.at(runde.stufe - 1).klasse === 1;

// Vorlesen mit der Sprachausgabe des Browsers, in der Sprache des Katalogs. Die Vorlese-Fassung des Katalogs
// spricht Zeichen als Wörter: „5 + 1 = ?“ → „5 plus 1 gleich wie viel?“.
function vorlesen(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  // Nennt der Katalog Ersatzsprachen (Nepali: Hindi), gilt die erste, für die das Gerät eine Stimme hat.
  const stimmen = speechSynthesis.getVoices(), stimme = (katalog.stimmen ?? []).map((s) => stimmen.find((v) => v.lang.toLowerCase().startsWith(s))).find(Boolean);
  const u = new SpeechSynthesisUtterance(katalog.vorlesen ? katalog.vorlesen(text) : text); u.lang = stimme?.lang ?? katalog.sprachcode; u.rate = 0.9;
  if (stimme) u.voice = stimme;
  speechSynthesis.speak(u);
}

function frage() {
  const a = runde.fragen.at(gezeigt), d = runde.modul.darstellung(a), anweisung = sage(d.anweisung, SPRACHE);
  // Fehler finden (Entscheidung 63): Eine falsche Antwort steht schon da, das Kind schreibt sie richtig.
  const vorgemacht = a.vorgemacht !== undefined ? t('app.vorgemacht', { wert: a.vorgemacht }) : null;
  const fortschritt = el('div', { class: 'fortschritt' }, runde.fragen.map((_, i) =>
    el('span', { class: `schritt ${runde.ergebnisse[i] ?? (i === gezeigt ? 'jetzt' : '')}` })));
  const hilfen = runde.frage.texte;
  // Fest stehen oben die Anweisung, unten Rechenzeile, Knöpfe und Ziffernblock. Dazwischen scrollt nur, was wächst:
  // Bild, Meldung und Hilfen. Das Hilfebild steht direkt unter Hilfe 2, damit es mit ihr zu sehen ist.
  const hilfebild = !gesperrt && hilfebildZeigen(runde) ? bild(d.bildAlsHilfe, a) : null;
  zeige(el('main', { class: 'frage' },
    el('header', {},
      el('button', { class: 'klein', onclick: () => zurueck() }, '‹ ', t('app.zurueck')),
      el('span', {}, t('app.frage_von', { nr: gezeigt + 1, von: runde.fragen.length }), sterneMarke(runde.sterne))),
    el('p', { class: 'stationsname' }, t('wald.art', { art: runde.modul.art }), ' · ', t('app.stufe', { n: runde.stufe })),
    fortschritt,
    el('p', { class: 'anweisung' }, anweisung),
    vorgemacht ? el('p', { class: 'vorgemacht' }, vorgemacht) : null,
    el('section', { class: 'aufgabe' },
      d.eingabe.art === 'raster' ? bild(gezeichnet(d, werte[0]), a, d.eingabe.modus === 'linien'
        ? { tippenLinie: gesperrt ? null : (l) => { werte[0] = umschaltenLinie(werte[0], l); meldungText = null; frage(); } }
        : { tippen: gesperrt ? null : (x, y) => { werte[0] = umschalten(werte[0], x, y); meldungText = null; frage(); }, fest: d.bild.zellen })
        : bild(d.bild, a, { antippen: !gesperrt }),
      meldungText ? el('p', { class: `meldung ${meldungText.art}` }, meldungText.text) : null,
      hilfen.length || hilfebild ? hilfenListe(hilfen, hilfebild) : null),
    zeile(d, werte, { aktivesFeld: aktiv, beimTippen: (k) => { aktiv = k; frage(); } }),
    el('div', { class: 'werkzeuge' },
      beispiel(runde) ? el('button', { onclick: () => zeigeBeispiel(frage), disabled: gesperrt }, '👀 ', t('app.beispiel')) : null,
      el('button', { onclick: () => vorlesen([vorleseText(d), vorgemacht].filter(Boolean).join(' ')), 'aria-label': t('app.vorlesen') }, '🔊')),
    d.eingabe.art === 'auswahl' ? auswahl(d) : d.eingabe.art === 'raster' ? rasterKnoepfe() : ziffernblock()));
  // Neue Hilfen stehen unten: nach unten scrollen, damit die neueste Hilfe samt Hilfebild zu sehen ist, aber nie
  // weiter, als dass sie oben beginnt. So bleibt vom Bild der Aufgabe so viel wie möglich stehen.
  if (hilfen.length) {
    const f = wurzel.querySelector('.aufgabe'), neu = f.querySelector('.hilfen > .neueste');
    const bisNeu = neu ? f.scrollTop + neu.getBoundingClientRect().top - f.getBoundingClientRect().top - 8 : Infinity;
    f.scrollTop = Math.min(f.scrollHeight - f.clientHeight, bisNeu);
  }
}

// Hilfen untereinander: der gezielte Satz hervorgehoben, dann „Hilfe 1“, „Hilfe 2“, nach dem dritten Fehlversuch
// „Lösung“. Vor dem ersten Fehlversuch ist keine Hilfe zu sehen (Entscheidung 55).
// hilfebild steht direkt unter Hilfe 2, bei leerer Hilfe 2 am Ende (Entscheidung 58). Die Nummer einer Hilfe
// kommt aus dem Ablauf (h.n), damit „Hilfe 2“ auch so heißt, wenn Hilfe 1 leer war. Die neueste Hilfe (mit ihrem
// gezielten Satz davor) ist markiert, damit das Spiel dorthin scrollen kann.
// Eine Rechnung bricht nicht mitten in der Zeile um: Um Rechenzeichen und vor „?“ stehen geschützte Leerzeichen.
// So steht „40 + 7 = ?“ zusammen und nie ein „?“ allein in der nächsten Zeile (Entscheidung 77).
const zusammen = (text) => String(text).replace(/ ([+−·×:÷=<→]) /g, '\u00a0$1\u00a0').replace(/ \?/g, '\u00a0?');
function hilfenListe(eintraege, hilfebild = null) {
  const letzte = eintraege.length - 1, ersteNeue = eintraege.at(letzte - 1)?.art === 'gezielt' ? letzte - 1 : letzte;
  const unterHilfe2 = eintraege.some((h) => h.art === 'hilfe' && h.n === 2);
  return el('div', { class: 'hilfen' }, eintraege.flatMap((h, i) => {
    const neu = i === ersteNeue ? ' neueste' : '';
    if (h.art === 'gezielt') return [el('p', { class: `gezielt${neu}` }, zusammen(h.text))];
    const titel = h.art === 'loesung' ? t('app.loesung') : t('app.hilfe_nr', { n: h.n });
    return [el('p', { class: `${h.art}${neu}` }, el('strong', {}, titel, ': '), zusammen(h.text)),
      h.art === 'hilfe' && h.n === 2 && hilfebild ? el('div', { class: 'hilfebild' }, hilfebild) : null];
  }), !unterHilfe2 && hilfebild ? el('div', { class: `hilfebild${eintraege.length ? '' : ' neueste'}` }, hilfebild) : null);
}

// Auswahl statt Ziffernblock (Entscheidung 104): ein Knopf je Möglichkeit, dann ✓ wie beim Tippen.
// Zeichenfeld (Entscheidung 112): unter dem Bild nur „Alles löschen“ und Fertig
function rasterKnoepfe() {
  return el('div', { class: 'auswahl lang' },
    el('button', { class: 'taste', disabled: gesperrt || !werte[0], onclick: () => { werte[0] = ''; frage(); } }, '⌫ ', t('app.loeschen')),
    el('button', { class: 'taste fertig', onclick: abgeben, disabled: gesperrt || !vollstaendig(werte), 'aria-label': t('app.fertig') }, '✓'));
}
// Das Kästchenbild mit einer Zeichnung darin: gezeichnet blau, die Lösung grün. Linien (Symmetrieachsen) ebenso.
const gezeichnet = (d, text, farbe = 1) => (d.eingabe.modus === 'linien'
  ? { ...d.bild, linien: zellenAus(text).length ? String(text).trim().split(/\s+/).map((l) => [l, farbe === 4 ? 'loesung' : 'gewaehlt']) : [] }
  : { ...d.bild, zellen: [...d.bild.zellen, ...zellenAus(text).map(([x, y]) => [x, y, farbe])] });

function auswahl(d) {
  // Lange Wörter (Figurennamen) stehen zu zweit in einer Reihe und kleiner
  const lang = d.eingabe.optionen.some((o) => String(sage(o.text, SPRACHE)).length > 5);
  return el('div', { class: `auswahl${lang ? ' lang' : ''}` },
    d.eingabe.optionen.map((o) => el('button', { class: `taste${werte[0] === o.wert ? ' gewaehlt' : ''}`, disabled: gesperrt,
      onclick: () => { werte[0] = o.wert; meldungText = null; frage(); } }, sage(o.text, SPRACHE))),
    el('button', { class: 'taste fertig', onclick: abgeben, disabled: gesperrt || !vollstaendig(werte), 'aria-label': t('app.fertig') }, '✓'));
}

function ziffernblock() {
  const taste = (inhalt, wenn, klasse = '') => el('button', { class: `taste ${klasse}`, onclick: wenn, disabled: gesperrt }, inhalt);
  return el('div', { class: 'block' },
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map((z) => taste(String(z), () => tippe(String(z)))),
    el('button', { class: 'taste loeschen', onclick: loesche, disabled: gesperrt, 'aria-label': t('app.loeschen') }, '⌫'),
    taste('0', () => tippe('0')),
    el('button', { class: 'taste fertig', onclick: abgeben, disabled: gesperrt || !vollstaendig(werte), 'aria-label': t('app.fertig') }, '✓'));
}

// Tastatur am Laptop (Entscheidung 87): Ziffern tippen, Rücktaste löscht, Enter gibt ab, Pfeile wechseln das Feld.
// Nur, solange eine Frage mit Ziffernblock zu sehen ist, und nicht in Textfeldern (Elternseite).
// Enter auf einem Knopf mit Fokus bleibt bei diesem Knopf.
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !wurzel.querySelector('.block')) return;
  if (e.target.closest?.('input, textarea, select')) return;
  if (e.key === 'Enter' && e.target.closest?.('button')) return;
  const tat = /^[0-9]$/.test(e.key) ? () => tippe(e.key)
    : e.key === 'Backspace' ? loesche
    : e.key === 'Enter' ? abgeben
    : e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? () => wechsleFeld(e.key === 'ArrowLeft' ? -1 : 1)
    : null;
  if (!tat) return;
  e.preventDefault();
  tat();
});
function wechsleFeld(schritt) {
  const neu = aktiv + schritt;
  if (gesperrt || neu < 0 || neu >= werte.length) return;
  aktiv = neu;
  frage();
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
  const a = aktuelleFrage(runde), r = antworte(runde, werte), dieseRunde = runde;
  // Mit der zehnten Antwort ist die Station fertig und wird sofort gespeichert, nicht erst auf dem Bildschirm mit
  // dem Ergebnis: Sonst ginge sie verloren, wenn das Kind vorher zurückgeht oder die App schließt (Entscheidung 82).
  if (runde.fertig) merkeStation(ablage, speicher, aktivesKind(), alsStation(runde));
  if (r.richtig) {
    gesperrt = true; meldungText = { art: 'gut', text: t('app.richtig') };
    frage();
    // Nur weiter, wenn das Kind in der Zwischenzeit nicht zurückgegangen ist oder eine andere Station begonnen hat.
    setTimeout(() => { if (runde === dieseRunde) neueFrage(); }, 900);
  } else if (r.ergebnis === 'falsch') {
    gesperrt = true;
    if (klasse1()) vorlesen([r.gezielt, r.loesungText].filter(Boolean).join(' '));
    zeige(el('main', { class: 'frage' }, el('section', { class: 'aufgabe' },
      el('p', { class: 'meldung schlecht' }, runde.modul.darstellung(a).eingabe.art === 'raster' ? t('app.loesung_bild')
        : t('app.loesung_war', { l: antwortText(runde.modul.darstellung(a), a.loesung) })),
      bild(runde.modul.darstellung(a).eingabe.art === 'raster' ? gezeichnet(runde.modul.darstellung(a), a.loesung, 4) : runde.modul.darstellung(a).bild, a),
      bild(runde.modul.darstellung(a).bildAlsHilfe, a),
      zeile(runde.modul.darstellung(a), [a.loesung].flat().map(String)),
      hilfenListe([...(r.gezielt ? [{ art: 'gezielt', text: r.gezielt }] : []), { art: 'loesung', text: r.loesungText }]),
      el('button', { class: 'gross', onclick: neueFrage }, t('app.weiter')))));
  } else {
    meldungText = { art: 'schlecht', text: t('app.nicht_ganz') };
    werte = werte.map(() => ''); aktiv = 0;
    frage();
    // In Klasse 1 liest das Spiel die neue Hilfe von selbst vor, samt gezieltem Satz
    if (klasse1()) vorlesen(r.hilfen.map((h) => h.text).join(' '));
  }
}

// „So geht das“ (Entscheidung 53): die einfachste Aufgabe der Variante mit eingetragener Lösung, darunter
// „So rechnest du“ (Hilfe 2) und die Lösung mit Bild. Kein Antwortfeld, zählt nie. Es kommt nur, wenn das Kind
// den Knopf „Beispiel“ drückt, nie von selbst (Entscheidung 78). In Klasse 1 wird es dann vorgelesen.
function zeigeBeispiel(weiter = frage) {
  const b = beispiel(runde), d = runde.modul.darstellung(b.aufgabe);
  const [, erster, loesung] = b.schritte.length >= 3 ? b.schritte : [null, ...b.schritte];
  // „So rechnest du“ nur, wenn Hilfe 2 wirklich rechnet; bei Zählaufgaben „So geht's“ (Entscheidung 79)
  const ueber = t(erster && / [+−·×:÷=<] /.test(erster) ? 'app.so_rechnest_du' : 'app.so_gehts');
  const anweisung = sage(d.anweisung, SPRACHE);
  const vorlesenText = [anweisung, erster ? `${ueber} ${erster}` : null, loesung].filter(Boolean).join(' ');
  zeige(el('main', { class: 'frage beispielseite' },
    el('header', {},
      el('button', { class: 'klein', onclick: () => zurueck() }, '‹ ', t('app.zurueck')),
      el('span', {}, t('app.frage_von', { nr: gezeigt + 1, von: runde.fragen.length }), sterneMarke(runde.sterne))),
    el('section', { class: 'aufgabe' },
      el('p', { class: 'kopf' }, t('app.so_geht_das')),
      el('p', { class: 'anweisung' }, anweisung),
      bild(d.eingabe.art === 'raster' ? gezeichnet(d, b.loesung, 4) : d.bild, b.aufgabe),
      zeile(d, [b.loesung].flat().map(String)),
      el('div', { class: 'hilfen' },
        erster ? el('p', { class: 'hilfe' }, el('strong', {}, ueber, ' '), zusammen(erster)) : null,
        el('p', { class: 'loesung' }, el('strong', {}, t('app.loesung'), ': '), zusammen(loesung))),
      bild(d.bildAlsHilfe, b.aufgabe)),
    el('button', { class: 'gross zweit', onclick: () => vorlesen(vorlesenText) }, '🔊 ', t('app.vorlesen')),
    el('button', { class: 'gross', onclick: () => weiter() }, t('app.jetzt_ich'))));
  if (klasse1()) vorlesen(vorlesenText);
}

function ergebnis() {
  // Gespeichert ist die Station schon seit der zehnten Antwort (abgeben). Hat das nicht geklappt, etwa weil der
  // Speicher des Geräts voll ist, steht es hier, und die Elternseite sagt, was zu tun ist (Entscheidung 82).
  const z = zaehle(runde), stufe = runde.stufe;
  zeige(el('main', { class: 'ende' },
    el('h1', {}, t(`app.bewertung.${runde.bewertung}`)),
    el('div', { class: 'fortschritt gross' }, runde.ergebnisse.map((e) => el('span', { class: `schritt ${e}` }))),
    el('p', {}, t('app.ergebnis', z)),
    // Note nur, wenn die Eltern sie für dieses Kind eingeschaltet haben (Entscheidung 115)
    aktivesKind()?.noten ? el('p', { class: 'note' }, el('strong', {}, t('app.note', note(runde.antworten))), el('br'), t('app.punkte', note(runde.antworten))) : null,
    speicher.ungespeichert ? el('p', { class: 'meldung schlecht' }, t('app.nicht_gespeichert')) : null,
    // Weiter üben: die nächste passende Station (Entscheidung 116), sonst dieselbe noch einmal oder selbst wählen
    el('button', { class: 'gross', onclick: () => losGehts() }, t('app.weiter_ueben')),
    el('button', { class: 'gross zweit', onclick: () => starte(stufe, zurueck) }, t('app.nochmal')),
    el('button', { class: 'gross zweit', onclick: stufenwahl }, t('app.andere_stufe'))));
}

startseite();

// Installierbar und offline (Entscheidung 65). Dazu bittet das Spiel um dauerhaften Speicher, damit der Browser
// die Stationen nicht von sich aus löscht (Hinweis iOS in docs/anforderungen.md).
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
