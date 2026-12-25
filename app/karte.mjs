// Karte (Entscheidung 68): alle Aufgabenarten als Punkte, Linien für das, was wohin führt, nach Klassen geordnet.
// Drei Aussehen auf weißem Grund (Entscheidung 81): gekonnt (grün mit Haken), offen (blau), zu (schwarz). Linien
// sind sanfte Bögen von oben nach unten. Ein Tipp auf einen Punkt öffnet
// ein kleines Fenster mit Name, gekonnten Stufen, was als Nächstes kommt oder noch fehlt, und dem Knopf Spielen.
// Was die Karte zeigt, rechnet src/karte.mjs aus; hier wird nur gezeichnet.
// u: { el, zeige, t, speicher, kind, zumSpiel, spielbar, spielen(art) } aus app/spiel.mjs.
import { karte } from '../src/karte.mjs';

const NS = 'http://www.w3.org/2000/svg';
function svg(tag, attr = {}, ...kinder) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kinder.flat().filter(Boolean));
  return e;
}

// Radius der Punkte und der unsichtbaren Fläche zum Antippen (mindestens 44 px auf dem Handy).
const R = 9, TIPP = 22;

export function zeigeKarte(u, gewaehlt = null) {
  const { el, zeige, t } = u, k = karte(u.kind, u.speicher.ereignisse, { spielbar: u.spielbar });
  const knoten = new Map(k.knoten.map((x) => [x.art, x])), auswahl = gewaehlt ? knoten.get(gewaehlt) : null;
  const waehle = (art) => zeigeKarte(u, art === gewaehlt ? null : art);
  const nah = (l) => auswahl && (l.von === auswahl.art || l.nach === auswahl.art);

  const zeichnung = svg('svg', { viewBox: `0 0 ${k.breite} ${k.hoehe}`, class: 'kartenbild', role: 'img', 'aria-label': t('karte.titel') },
    k.baender.map((b) => svg('g', { class: 'band' },
      b.y ? svg('line', { x1: 8, y1: b.y + 4, x2: k.breite - 8, y2: b.y + 4 }) : null,
      svg('text', { x: 8, y: b.y + 17 }, t('app.klasse', { k: b.klasse })))),
    k.linien.map((l) => {
      // Ein Bogen: senkrecht aus dem oberen Punkt heraus und senkrecht in den unteren hinein.
      const a = knoten.get(l.von), b = knoten.get(l.nach), m = (a.y + b.y) / 2;
      return svg('path', { d: `M${a.x} ${a.y} C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`, class: `linie${l.frei ? ' frei' : ''}${nah(l) ? ' nah' : ''}` });
    }),
    k.knoten.map((x) => svg('g', {
      class: `punkt-knoten ${x.zustand}${x.art === gewaehlt ? ' gewaehlt' : ''}`, tabindex: 0, role: 'button', 'aria-label': t('wald.art', { art: x.art }),
      onclick: () => waehle(x.art), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(x.art); } },
    },
    svg('circle', { cx: x.x, cy: x.y, r: TIPP, class: 'tippflaeche' }),
    x.art === gewaehlt ? svg('circle', { cx: x.x, cy: x.y, r: R + 6, class: 'auswahl' }) : null,
    svg('circle', { cx: x.x, cy: x.y, r: R, class: 'kreis' }),
    x.zustand === 'gekonnt' ? svg('path', { d: `M${x.x - 4} ${x.y} l2.7 3 l5.3 -6.2`, class: 'haken' }) : null)));

  const legende = el('div', { class: 'legende' }, ['gekonnt', 'offen', 'zu'].map((z) =>
    el('span', {}, el('i', { class: `zeichen-${z}` }), t(`karte.${z}`, { n: k.zaehler[z] }))));

  zeige(el('main', { class: 'start kartenseite' },
    el('header', {},
      el('button', { class: 'klein', onclick: u.zumSpiel }, '‹ ', t('app.zurueck')),
      el('strong', {}, u.kind.name)),
    el('h1', {}, t('karte.titel')),
    legende,
    el('div', { class: `kartenflaeche${auswahl ? ' mit-fenster' : ''}`, onclick: (e) => { if (e.target === e.currentTarget) zeigeKarte(u); } }, zeichnung),
    auswahl ? fenster(u, auswahl) : el('p', { class: 'klein-text' }, t('karte.tippen'))));
  // Nach dem Neuzeichnen bleibt die Karte, wo sie war: ein Tipp soll nicht nach oben springen.
  const flaeche = document.querySelector('.kartenflaeche');
  if (u.scroll !== undefined) flaeche.scrollTop = u.scroll;
  // Liegt der gewählte Punkt unter dem Fenster, rückt die Karte ihn darüber.
  const punkt = document.querySelector('.punkt-knoten.gewaehlt'), f = document.querySelector('.fenster');
  if (punkt && f) {
    const p = punkt.getBoundingClientRect(), unten = p.bottom + 12 - f.getBoundingClientRect().top, oben = p.top - 12 - flaeche.getBoundingClientRect().top;
    if (unten > 0) flaeche.scrollTop += unten;
    else if (oben < 0) flaeche.scrollTop += oben;
  }
  u.scroll = flaeche.scrollTop;
  flaeche.addEventListener('scroll', () => { u.scroll = flaeche.scrollTop; });
}

// Das kleine Fenster zu einem Knoten.
function fenster(u, x) {
  const { el, t } = u, n = x.naechste;
  return el('section', { class: `fenster ${x.zustand}`, role: 'dialog', 'aria-label': t('wald.art', { art: x.art }) },
    el('button', { class: 'schliessen', onclick: () => zeigeKarte(u), 'aria-label': t('karte.schliessen') }, '×'),
    el('strong', {}, t('wald.art', { art: x.art })),
    el('span', { class: 'klein-text' }, t('karte.leitidee', { leitidee: x.leitidee }), ' · ', t('karte.ab', { k: x.startklasse })),
    el('div', { class: 'stufenpunkte', 'aria-hidden': 'true' }, Array.from({ length: x.stufen }, (_, i) => el('i', { class: i < x.gekonnt ? 'voll' : '' }))),
    el('p', {}, t('karte.stufen', x)),
    !n ? el('p', {}, t('karte.alles_gekonnt')) : el('p', {}, t('karte.naechste', { ...n, art: x.art }),
      n.sterne ? [' ', el('b', { class: 'sterne', title: t('app.sterne', { n: n.sterne }), 'aria-label': t('app.sterne', { n: n.sterne }) }, '★'.repeat(n.sterne))] : null),
    n?.bereit ? el('p', { class: 'gut' }, t(x.gekonnt ? 'karte.bereit' : 'karte.anfangen')) : null,
    x.fehlt.length ? [el('p', {}, t('karte.fehlt')), el('ul', {}, x.fehlt.map((f) => el('li', {}, t('karte.fehlt_stufe', f))))] : null,
    x.abKlasse ? el('p', {}, t('karte.ab_klasse', { k: x.abKlasse })) : null,
    x.zustand === 'zu' ? null : x.spielbar
      ? el('button', { class: 'gross', onclick: () => u.spielen(x.art) }, t('karte.spielen'))
      : el('p', { class: 'klein-text' }, t('karte.bald')));
}
