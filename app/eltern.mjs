// Elternseite (Entscheidung 66): Profile der Kinder anlegen, bearbeiten und löschen, Sicherung als Datei und der
// Bericht je Kind. Getrennt von der Ansicht des Kindes, hinter einer kleinen Rechenaufgabe.
// Gezeichnet wird mit den Helfern aus app/spiel.mjs (u: { el, zeige, t, ablage, speicher, zumSpiel }).
// Was gespeichert wird, entscheidet app/speicher.mjs; was der Bericht zeigt, src/bericht.mjs.
import { kinderVon, legeKindAn, aendereKind, loescheKind, sicherung, dateiname, ladeSicherung, leseSicherung, merkeSicherung, sicherungFaellig } from './speicher.mjs';
import { lernstand, STARTS, stationenZahl } from '../src/datenmodell.mjs';
import { bericht } from '../src/bericht.mjs';
import { SPRACHEN } from '../src/sprache/index.mjs';

// Die Sperre: eine Aufgabe aus dem Einmaleins mit Faktoren von 6 bis 9. Sie hält jüngere Kinder ab, mehr nicht.
export function sperre(u, weiter = () => elternseite(u)) {
  const { el, zeige, t } = u, a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const feld = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', class: 'eingabe', 'aria-label': t('eltern.oeffnen') });
  const hinweis = el('p', { class: 'meldung schlecht', hidden: true }, t('eltern.sperre_falsch'));
  const pruefe = (e) => {
    e.preventDefault();
    if (Number(feld.value.trim()) === a * b) return weiter();
    hinweis.hidden = false; feld.value = '';
  };
  zeige(el('main', { class: 'start eltern' },
    kopf(u, t('eltern.titel')),
    el('form', { class: 'formular', onsubmit: pruefe },
      el('label', {}, t('eltern.sperre', { a, b }), feld), hinweis,
      el('button', { class: 'gross', type: 'submit' }, t('eltern.oeffnen')))));
  feld.focus();
}

// Wie sich die App auf dem Startbildschirm installieren lässt (Entscheidung 67):
// 'fertig' schon installiert, 'knopf' der Browser bietet es an (beforeinstallprompt), 'ios' über Teilen in Safari,
// 'andere' über das Menü des Browsers.
export function wieInstallieren({ ua = '', touch = 0, standalone = false, angebot = false } = {}) {
  if (standalone) return 'fertig';
  if (angebot) return 'knopf';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'ios';
  return 'andere';
}

function installieren(u) {
  const { el, t } = u;
  const weg = wieInstallieren({
    ua: navigator.userAgent, touch: navigator.maxTouchPoints ?? 0, angebot: !!u.angebot?.(),
    standalone: matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true,
  });
  if (weg === 'fertig') return null;
  return [
    el('h2', {}, t('eltern.installieren')),
    el('p', {}, t('eltern.installieren_warum')),
    weg === 'knopf'
      ? el('button', { class: 'gross zweit', onclick: async () => { await u.angebot()?.prompt(); elternseite(u); } }, t('eltern.installieren_knopf'))
      : el('p', {}, t(`eltern.installieren_${weg}`)),
  ];
}

const kopf = (u, titel) => u.el('header', {},
  u.el('button', { class: 'klein', onclick: u.zumSpiel }, '‹ ', u.t('eltern.zum_spiel')),
  u.el('strong', {}, titel));

export function elternseite(u, meldungText = null) {
  const { el, zeige, t, speicher } = u, kinder = kinderVon(speicher), faellig = sicherungFaellig(u.ablage, speicher);
  zeige(el('main', { class: 'start eltern' },
    kopf(u, t('eltern.titel')),
    u.sprachwahl(() => elternseite(u)),
    meldungText ? el('p', { class: `meldung ${meldungText.art}` }, meldungText.text) : null,
    // Was die Eltern wissen müssen (Entscheidungen 82 und 83): Der Stand ließ sich nicht speichern, beim Öffnen
    // wurden Einträge übersprungen, oder der gespeicherte Stand war gar nicht lesbar.
    speicher.ungespeichert ? el('p', { class: 'meldung schlecht' }, t('eltern.ungespeichert')) : null,
    speicher.verworfen ? el('p', { class: 'meldung schlecht' }, t('eltern.verworfen', { n: speicher.verworfen })) : null,
    speicher.kaputt ? el('p', { class: 'meldung schlecht' }, t('eltern.stand_kaputt')) : null,
    faellig.faellig && !meldungText ? el('div', { class: 'meldung erinnerung' },
      el('p', {}, t('eltern.sicherung_faellig', faellig)),
      el('button', { class: 'gross', onclick: () => herunterladen(u) }, t('eltern.sicherung_speichern'))) : null,
    el('h2', {}, t('eltern.kinder')),
    kinder.length ? null : el('p', {}, t('eltern.keine_kinder')),
    el('div', { class: 'liste' }, kinder.map((k) => {
      const ls = lernstand(k, speicher.ereignisse), stationen = stationenZahl(k, speicher.ereignisse);
      return el('div', { class: 'karte-kind' },
        el('strong', {}, k.name),
        el('span', {}, t('eltern.kind_zeile', { klasse: ls.klasse, start: k.start ?? 'mittel', stationen, noten: !!k.noten })),
        el('div', { class: 'knoepfe' },
          el('button', { onclick: () => zeigeBericht(u, k) }, t('eltern.bericht')),
          el('button', { onclick: () => kindFormular(u, k) }, t('eltern.bearbeiten')),
          el('button', { onclick: () => loeschenFragen(u, k) }, t('eltern.loeschen'))));
    })),
    el('button', { class: 'gross', onclick: () => kindFormular(u) }, t('eltern.kind_anlegen')),
    el('h2', {}, t('eltern.sicherung')),
    el('p', {}, t('eltern.sicherung_text')),
    el('button', { class: 'gross zweit', onclick: () => herunterladen(u) }, t('eltern.sicherung_speichern')),
    el('p', { class: 'klein-text' }, t('eltern.sicherung_ersetzt')),
    el('label', { class: 'gross zweit datei' }, t('eltern.sicherung_laden'),
      el('input', { type: 'file', accept: 'application/json,.json', onchange: (e) => hochladen(u, e.target.files?.[0]) })),
    installieren(u)));
}

// Anlegen (ohne kind) oder bearbeiten. Beim ersten Start legt das Spiel so das erste Kind an (fertig führt dann
// ins Spiel). Eine neue Klasse wird als Ereignis gespeichert, Name und Start ändern nur das Profil.
export function kindFormular(u, kind = null, fertig = () => elternseite(u)) {
  const { el, zeige, t, ablage, speicher } = u;
  const klasseJetzt = kind ? lernstand(kind, speicher.ereignisse).klasse : null;
  const name = el('input', { type: 'text', maxlength: 40, autocomplete: 'off', class: 'eingabe', value: kind?.name ?? '' });
  const klasse = el('select', { class: 'eingabe' }, [1, 2, 3, 4].map((k) => el('option', { value: k, selected: k === (klasseJetzt ?? 1) }, t('app.klasse', { k }))));
  const start = el('select', { class: 'eingabe' }, STARTS.map((s) => el('option', { value: s, selected: s === (kind?.start ?? 'mittel') }, t(`eltern.start.${s}`))));
  // Noten nach jeder Station (Entscheidung 115): je Kind, ohne Häkchen keine Noten.
  const noten = el('input', { type: 'checkbox', checked: !!kind?.noten });
  // Sprache des Kindes (Entscheidung 118): leer heißt wie auf dem Gerät, sonst fest für dieses Kind.
  const sprache = el('select', { class: 'eingabe' }, [['', t('eltern.sprache_geraet')], ...Object.entries(SPRACHEN)]
    .map(([k, name]) => el('option', { value: k, selected: k === (kind?.sprache ?? '') }, name)));
  const fehler = el('p', { class: 'meldung schlecht', hidden: true }, t('eltern.name_fehlt'));
  const sichern = (e) => {
    e.preventDefault();
    const werte = { name: name.value.trim(), klasse: Number(klasse.value), start: start.value, noten: noten.checked, sprache: sprache.value };
    if (!werte.name || werte.name.length > 40) { fehler.hidden = false; return; }
    if (kind) aendereKind(ablage, speicher, kind.id, werte);
    else legeKindAn(ablage, speicher, werte);
    fertig();
  };
  zeige(el('main', { class: 'start eltern' },
    kind || kinderVon(speicher).length ? kopf(u, kind ? kind.name : t('eltern.neues_kind')) : [u.sprachwahl(() => kindFormular(u, null, fertig)), el('h1', {}, t('app.titel'))],
    el('form', { class: 'formular', onsubmit: sichern },
      el('label', {}, t('eltern.name'), name), fehler,
      el('label', {}, t('eltern.klasse'), klasse),
      kind ? el('p', { class: 'klein-text' }, t('eltern.klasse_hinweis')) : null,
      el('label', {}, t('eltern.start'), start),
      kinderVon(speicher).length ? el('label', {}, t('eltern.sprache_kind'), sprache) : null,
      el('label', { class: 'haken' }, noten, t('eltern.noten')),
      el('p', { class: 'klein-text' }, t('eltern.noten_hinweis')),
      el('button', { class: 'gross', type: 'submit' }, kind ? t('eltern.speichern') : t('eltern.kind_anlegen')),
      kinderVon(speicher).length ? el('button', { class: 'gross zweit', type: 'button', onclick: () => elternseite(u) }, t('eltern.abbrechen')) : null)));
  if (!kind) name.focus();
}

function loeschenFragen(u, kind) {
  const { el, zeige, t, ablage, speicher } = u;
  zeige(el('main', { class: 'start eltern' },
    kopf(u, kind.name),
    el('p', { class: 'meldung schlecht' }, t('eltern.wirklich_loeschen', { name: kind.name })),
    el('button', { class: 'gross rot', onclick: () => { loescheKind(ablage, speicher, kind.id); elternseite(u); } }, t('eltern.ja_loeschen')),
    el('button', { class: 'gross zweit', onclick: () => elternseite(u) }, t('eltern.abbrechen'))));
}

function herunterladen(u) {
  const url = URL.createObjectURL(new Blob([sicherung(u.speicher)], { type: 'application/json' }));
  const a = u.el('a', { href: url, download: dateiname() });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  merkeSicherung(u.ablage, u.speicher);
  elternseite(u, { art: 'gut', text: u.t('eltern.sicherung_gespeichert') });
}

// Laden ersetzt alles auf dem Gerät. Gibt es dort schon Kinder, fragt die Elternseite vorher einmal nach und nennt,
// was in der Datei steckt und wer ersetzt wird (Entscheidung 83). Auf einem leeren Gerät gibt es nichts zu verlieren.
async function hochladen(u, datei) {
  if (!datei) return;
  const { el, zeige, t, speicher } = u, text = await datei.text(), inhalt = leseSicherung(text);
  if (!inhalt.ok) return elternseite(u, { art: 'schlecht', text: t('eltern.sicherung_kaputt') });
  const laden = () => {
    const r = ladeSicherung(u.ablage, speicher, text);
    elternseite(u, r.ok ? { art: 'gut', text: t('eltern.sicherung_geladen', r) } : { art: 'schlecht', text: t('eltern.sicherung_kaputt') });
  };
  const bisher = kinderVon(speicher).map((k) => k.name);
  if (!bisher.length) return laden();
  return zeige(el('main', { class: 'start eltern' },
    kopf(u, t('eltern.sicherung_laden')),
    el('p', {}, t('eltern.sicherung_inhalt', inhalt)),
    el('p', { class: 'meldung schlecht' }, t('eltern.sicherung_fragen', { namen: bisher })),
    el('button', { class: 'gross rot', onclick: laden }, t('eltern.ja_laden')),
    el('button', { class: 'gross zweit', onclick: () => elternseite(u) }, t('eltern.abbrechen'))));
}

function zeigeBericht(u, kind) {
  const { el, zeige, t, speicher } = u, b = bericht(kind, speicher.ereignisse);
  const liste = (xs, leer) => (xs.length ? el('ul', {}, xs.map((x) => el('li', {}, x))) : el('p', {}, leer));
  const stufe = (x) => t('bericht.stufe', x);
  zeige(el('main', { class: 'start eltern bericht' },
    kopf(u, t('bericht.titel', { name: kind.name })),
    el('p', {}, t('bericht.ueberblick', b)),
    el('h2', {}, t('bericht.heute')),
    liste([
      ...b.wiederholen.map((w) => `${stufe(w)} (${t(`bericht.grund.${w.grund}`)})`),
      ...b.ueben.map((x) => (x.wackelt ? `${stufe(x)} (${t('bericht.wackelt')})` : stufe(x))),
    ], '–'),
    el('h2', {}, t('bericht.denkfehler')),
    liste(b.denkfehler.map((d) => `${t(`bericht.ursache.${d.ursache}`)} ${t(`bericht.zustand.${d.zustand}`, d)}.`), t('bericht.keine_denkfehler')),
    el('h2', {}, t('bericht.haengt')),
    liste(b.haengt.map((h) => `${stufe(h)}: ${t(`bericht.haengt.${h.grund}`)}`), t('bericht.nichts_haengt')),
    el('h2', {}, t('bericht.klassen')),
    liste(b.klassen.map((k) => t('bericht.klasse', k)), '–'),
    el('h2', {}, t('bericht.richtklasse')),
    liste(b.richtklasse.map((r) => t('bericht.leitidee', r)), t('bericht.keine_richtklasse')),
    el('button', { class: 'gross zweit', onclick: () => elternseite(u) }, t('app.zurueck'))));
}
