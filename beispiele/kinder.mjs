// Spielt Beispielkinder durch: Rückschritt, Vorgreifen, Klassenstand, Station bewerten, Nachprüfen.
import { front, pruefziele, zurueckstufen, hochstufen, richtklasse, arten } from '../src/hamburg.mjs';
const zeig = (st) => [...st].filter(([, v]) => v).map(([a, v]) => `${a} ${v}`).join(', ');
// Kind A: Klasse 3, scheitert an „Schriftlich addieren“ Stufe 2 (mit Übertrag)
let a = hochstufen(new Map(), 'halbschriftlich', 2);
a = hochstufen(a, 'schriftlichPlus', 1);
console.log('A prüft nach Scheitern an schriftlichPlus 2:', pruefziele('schriftlichPlus', 2));
console.log('A prüft eine Ebene tiefer bei schriftlichPlus 1:', pruefziele('schriftlichPlus', 1));
// angenommen: halbschriftlich 2 wackelt
a = zurueckstufen(a, 'halbschriftlich', 2);
console.log('A Front enthält halbschriftlich 2?', front(a).some(([x, s]) => x === 'halbschriftlich' && s === 2), '| schriftlichPlus 2?', front(a).some(([x, s]) => x === 'schriftlichPlus' && s === 2));
console.log('A Richtklasse', richtklasse(a));
// Kind B: Klasse 2, sehr schnell, besteht Sprungprüfung Kleines Einmaleins 4 und Zehner-Einmaleins 1 (Klasse 3)
let b = hochstufen(new Map(), 'einmaleins', 4);
b = hochstufen(b, 'grosseseins', 1);
console.log('B gekonnt:', zeig(b));
console.log('B Front (Auszug Klasse 3+):', front(b).filter(([x, s]) => arten[x].stufen[s - 1].klasse >= 3));
console.log('B Richtklasse', richtklasse(b));
import { klassenstand } from '../src/hamburg.mjs';
// Kind C: Klasse 2, Klasse 1 fast fertig, greift schon ins Einmaleins vor
let c = new Map();
for (const [a, s] of [['zahlen', 3], ['zerlegen', 2], ['plusminus', 4], ['verdoppeln', 1], ['teilbarkeit', 1], ['beziehungen', 1], ['platzhalter', 1], ['sach', 1], ['geld', 1], ['uhr', 1], ['laengen', 1], ['muster', 2], ['zuordnungen', 1], ['lage', 1], ['wuerfelbau', 1], ['figuren', 1], ['koerper', 1], ['symmetrie', 1], ['daten', 1], ['kombinatorik', 1], ['zufall', 1], ['einmaleins', 2]]) c = hochstufen(c, a, s);
const ks = klassenstand(c);
for (const k of [1, 2, 3, 4]) console.log(`Klasse ${k}: ${ks[k].gekonnt}/${ks[k].gesamt}${ks[k].fertig ? ' fertig' : ''}`, k === 1 ? ks[k].offen.map(o => `${o.name} S${o.stufe}${o.bereit ? ' (bereit)' : ''}`) : '');
import { bewerteStation } from '../src/hamburg.mjs';
const st = (o, m) => [...Array(o).fill('ohne'), ...Array(m).fill('mit'), ...Array(10 - o - m).fill('falsch')];
console.log('8 ohne + 1 mit:', bewerteStation(st(8, 1)), '| 8 ohne + 0 mit:', bewerteStation(st(8, 0)), '| 7 ohne + 3 mit:', bewerteStation(st(7, 3)), '| 2 ohne + 2 mit:', bewerteStation(st(2, 2)));
console.log('Auswahl 9 ohne + 1 mit:', bewerteStation(st(9, 1), 'auswahl'), '| Auswahl 8 ohne + 2 mit:', bewerteStation(st(8, 2), 'auswahl'), '| Auswahl 9 ohne + 0 mit:', bewerteStation(st(9, 0), 'auswahl'));
import { stufeGekonnt, faelligeNachpruefungen } from '../src/hamburg.mjs';
const gut = st(9, 1);
console.log('zweimal am selben Tag:', stufeGekonnt([{ tag: '2026-12-15', antworten: gut }, { tag: '2026-12-15', antworten: gut }]), '| an zwei Tagen:', stufeGekonnt([{ tag: '2026-12-15', antworten: gut }, { tag: '2026-12-16', antworten: gut }]));
console.log('8 ohne + 1 nach Lösung:', bewerteStation([...Array(8).fill('ohne'), 'loesung', 'falsch']));
console.log('fällig am 2027-01-20:', faelligeNachpruefungen(new Map([['einmaleins:2', { zuletzt: '2026-12-16', bestanden: 0 }], ['zahlen:3', { zuletzt: '2027-01-01', bestanden: 1 }]]), '2027-01-20'));
// Kind D: Klasse 2, alles bis Klasse 2 gekonnt, dazu Zehner-Einmaleins und halbschriftlich Mal
let dd = new Map();
for (const [a, x] of Object.entries(arten)) { const n = x.stufen.filter((s) => s.klasse <= 2).length; if (n) dd = hochstufen(dd, a, n); }
dd = hochstufen(dd, 'grosseseins', 2); dd = hochstufen(dd, 'schriftlichPlus', 2);
for (const [name, vg] of [['bis eigene Klasse', 0], ['eine Klasse voraus', 1], ['Klasse sperrt nicht', Infinity]])
  console.log(`D, ${name}: neue Knoten`, front(dd, 2, vg).filter(([, s]) => s === 1).map(([a]) => a).join(', ') || '–', '| Stufen in offenen Knoten über Klasse 2:', front(dd, 2, vg).filter(([a, s]) => s > 1 && arten[a].stufen[s - 1].klasse > 2).length);
