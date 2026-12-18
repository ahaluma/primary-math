// Bericht für Eltern (Entscheidung 66, Anforderungen „Elternseite“): alles, was die Elternseite über ein Kind
// zeigt, als Daten. Die Texte macht der Katalog (bericht.* in src/sprache/de.mjs), gezeichnet wird in app/eltern.mjs.
// Alles wird aus den Ereignissen nachgerechnet, nichts davon wird gespeichert.
import { LEITIDEEN, klassenstand, richtklasse } from './hamburg.mjs';
import { lernstand, heuteDran, denkfehler, heute, stationenZahl } from './datenmodell.mjs';
import { URSACHEN } from './ursachen.mjs';

export const BERICHT = { ueben: 5 };   // so viele Stufen der Front zeigt „Als Nächstes“

/**
 * Liefert für ein Kind:
 *   klasse       aktuelle Klasse (nach Klassenwechseln)
 *   stationen    Zahl der Stationen, zuletzt: Tag der letzten (oder null)
 *   richtklasse  [{ leitidee, klasse }] je Leitidee die höchste Klasse unter den gekonnten Stufen
 *   klassen      [{ klasse, gekonnt, gesamt, fertig }] je Klasse des Bildungsplans
 *   wiederholen  was heute als Wiederholung dran ist ({ art, stufe, grund }, siehe heuteDran)
 *   ueben        die ersten BERICHT.ueben Stufen der Front in der Reihenfolge von Regel 4
 *   haengt       [{ art, stufe, grund }] Stufen, an denen das Kind hängt: 'mitHilfen' (wird mit Hilfen geübt) oder
 *                'rueckschritt' (wartet, bis die Vorgänger wieder sitzen)
 *   denkfehler   [{ ursache, zustand, gezeigt, zuletzt }] die Ursachen, die beim Kind bekannt sind (src/ursachen.mjs).
 *                Nur Ursachen mit Beschreibung, erkannte zuerst.
 */
export function bericht(kind, ereignisse, tag = heute()) {
  const ls = lernstand(kind, ereignisse), dran = heuteDran(kind, ereignisse, tag);
  const eigene = ereignisse.filter((e) => e.kind === kind.id && e.typ === 'station');
  const rk = richtklasse(ls.stand);
  const haengt = [
    ...ls.rueckschritte.map((r) => ({ art: r.art, stufe: r.stufe, grund: 'rueckschritt' })),
    ...[...ls.stufen].filter(([, x]) => x.mitHilfen).map(([k]) => { const [art, s] = k.split(':'); return { art, stufe: +s, grund: 'mitHilfen' }; }),
  ];
  const rang = { erkannt: 0, vermutet: 1, ueberwunden: 2 };
  return {
    klasse: ls.klasse,
    stationen: stationenZahl(kind, ereignisse),   // mit denen, die ein Zwischenstand ersetzt (Entscheidung 115)
    zuletzt: eigene.map((e) => e.tag).sort().at(-1) ?? null,
    richtklasse: Object.keys(LEITIDEEN).filter((l) => rk[l]).map((leitidee) => ({ leitidee, klasse: rk[leitidee] })),
    klassen: Object.entries(klassenstand(ls.stand)).map(([klasse, k]) => ({ klasse: +klasse, gekonnt: k.gekonnt, gesamt: k.gesamt, fertig: k.fertig })),
    wiederholen: dran.wiederholen,
    ueben: dran.ueben.slice(0, BERICHT.ueben),
    haengt,
    denkfehler: [...denkfehler(kind, ereignisse)].filter(([u]) => Object.hasOwn(URSACHEN, u))
      .map(([ursache, s]) => ({ ursache, zustand: s.zustand, gezeigt: s.gezeigt, zuletzt: s.zuletzt ?? null }))
      .sort((a, b) => rang[a.zustand] - rang[b.zustand] || a.ursache.localeCompare(b.ursache)),
  };
}
