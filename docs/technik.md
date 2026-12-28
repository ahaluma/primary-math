# primary-math – Technische Dokumentation

Stand: 19. Dezember 2026, Commit `a61fb33` (nach PR 59). Die Regeln selbst stehen in [modell.md](modell.md), [datenmodell.md](datenmodell.md) und [leitfaden.md](leitfaden.md); diese Seite gibt den technischen Überblick.

## Überblick

primary-math ist ein Mathe-Lernspiel für Klasse 1 bis 4 nach dem [Hamburger Bildungsplan Mathematik Grundschule 2022](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf). Es läuft als installierbare Web-App ohne Server, ohne Konto und ohne Abhängigkeiten. Diese Dokumentation beschreibt den Stand von `main` nach PR 59 (Commit `a61fb33`, 18. Dezember 2026).

| Kennzahl | Wert |
| --- | --- |
| Aufgabenarten (Knoten) im Wald | 41, davon 38 spielbar |
| Stufen | 147 |
| Kanten (Voraussetzungen) | 134 |
| Wurzeln, die sofort starten | 12 |
| Tests | 233, alle grün (Node.js 22, rund 13 s) |
| Entscheidungen dokumentiert | 119 |
| Laufzeit-Abhängigkeiten | keine |
| Spielen | [ahaluma.github.io/primary-math](https://ahaluma.github.io/primary-math/) |
| Quellcode | [github.com/ahaluma/primary-math](https://github.com/ahaluma/primary-math) |

Kern des Projekts ist der **Aufgabenwald**: ein gerichteter Graph ohne Kreise, der festlegt, welche Aufgaben ein Kind gerade üben kann, was parallel laufen darf und wohin es beim Scheitern zurückgeht. Darauf sitzen drei Schichten: ein Modul je Aufgabenart erzeugt die Fragen, ein Datenmodell rechnet aus gespeicherten Ereignissen den Lernstand nach, und die Oberfläche im Browser zeigt Stationen, Karte und Elternseite.

Wichtige Eigenschaften:

- **Alles lokal:** Gespeichert wird nur im `localStorage` des Geräts. Sicherung und Gerätewechsel laufen über eine JSON-Datei.
- **Offline:** Ein Service Worker hält alle Dateien vor.
- **Kein Bauschritt:** Die Dateien werden so ausgeliefert, wie sie im Repository liegen (ES-Module, `.mjs`).
- **Deutsch im Code:** Bezeichner, Kommentare und Dokumentation sind deutsch (`CLAUDE.md`). Texte für das Kind kommen aus einem Sprachkatalog.
- **Jede Regel ist entschieden und dokumentiert:** `docs/entscheidungen.md` führt jede Entscheidung mit Datum und Nummer. Diese Dokumentation verweist darauf als „E 115“.

## Architektur und Verzeichnisstruktur

Der Code teilt sich streng in `src/` (reine Logik, ohne Browser, voll testbar in Node.js) und `app/` (Oberfläche und Speicher im Browser). `src/` kennt `app/` nicht. Die Regeln des Lernens stehen nur in `src/`, die Oberfläche zeichnet nur, was dort entschieden wird.

| Pfad | Schicht | Aufgabe |
| --- | --- | --- |
| `src/hamburg.mjs` | Lehrplan | Der Wald: Leitideen, 41 Arten mit Stufen, 134 Kanten. Regeln: `front`, `vorgaenger`, `pruefen`, `bewerteStation`, `stufeGekonnt`, `klassenstand`, `richtklasse` |
| `src/datenmodell.mjs` | Daten | Kind, Ereignisse, Speicherstand (Version 4), `lernstand`, `heuteDran`, `anpassung`, `denkfehler`, `kuerzen` |
| `src/ursachen.mjs` | Daten | Ordnet erkannte Denkfehler einer Ursache über Arten hinweg zu (`ZUORDNUNG`, `ursacheVon`) |
| `src/stationen.mjs` | Station | Stapel bauen (`station`, `plan`), Prüfer (`pruefe`), Hilfen, Beispiel, Zufall mit Seed, Selbstprüfungen `pruefeDarstellung` und `pruefeHilfen` |
| `src/knoten/*.mjs` | Station | Ein Modul je Aufgabenart, 23 Dateien für 38 Module |
| `src/module.mjs` | Station | `MODULE` und `SPIELBAR`: die Arten, die im Spiel wählbar sind |
| `src/noten.mjs` | Auswertung | Schulnote 1 bis 6 je Station (E 115) |
| `src/bericht.mjs` | Auswertung | Bericht für Eltern je Kind |
| `src/karte.mjs` | Auswertung | Lage der Punkte und Linien für „Meine Karte“ |
| `src/raster.mjs` | Hilfsmittel | Zeichnungen im Kästchenraster als Text, Würfelnetze prüfen |
| `src/sprache/` | Sprache | `sage`, `meldung` und die Kataloge `de.mjs`, `en.mjs` und `ne.mjs` (E 118, E 120) |
| `app/spiel.mjs` | Oberfläche | Einstieg: Startseite, Stufenwahl, Fragen, Hilfen, Ergebnis |
| `app/ablauf.mjs` | Oberfläche | Ablauf einer Station ohne Bildschirm: Antworten, Fehlversuche, Hilfen (testbar) |
| `app/speicher.mjs` | Oberfläche | `localStorage`, Profile, Sicherung, `stufenwahl`, `naechsteStation` |
| `app/eltern.mjs` | Oberfläche | Elternseite mit Sperre, Profilen, Sicherung, Bericht |
| `app/karte.mjs`, `app/stil.css` | Oberfläche | Karte zeichnen, Stil |
| `index.html`, `manifest.webmanifest`, `sw.js` | Auslieferung | Einstieg, Installation, offline |
| `werkzeug/` | Werkzeug | `server.mjs` (lokaler Server), `tabellen.mjs` (Tabellen in `docs/modell.md` aus dem Code) |
| `beispiele/` | Werkzeug | Skripte für `npm run <art>`: zeigen Stufen, Stapel und Hilfen in der Konsole |
| `test/` | Tests | 16 Dateien mit `node:test` |
| `docs/` | Dokumentation | Modell, Datenmodell, Leitfaden, Entscheidungen, Anforderungen, Mehrsprachigkeit |

```mermaid
flowchart TB
  subgraph geraet["Gerät"]
    sw["sw.js Vorrat<br/>offline, Netz zuerst"]
    ls["localStorage<br/>Kinder, Ereignisse"]
    datei["Sicherungsdatei<br/>JSON, Export, Import"]
  end
  subgraph app["app/"]
    spiel["spiel.mjs<br/>Start, Fragen, Ende"]
    ablauf["ablauf.mjs<br/>Versuche und Hilfen"]
    speicher["speicher.mjs<br/>Profile, Auswahl"]
    eltern["eltern + karte<br/>Elternseite, Karte"]
  end
  subgraph src["src/"]
    sprache["sprache/<br/>Texte aus Katalog"]
    stationen["stationen.mjs<br/>+ 38 Module knoten/"]
    daten["datenmodell.mjs<br/>Lernstand, Anpassung"]
    auswertung["bericht, noten<br/>Auswertung, Karte"]
    hamburg["hamburg.mjs<br/>Aufgabenwald: 41 Arten, 147 Stufen, 134 Kanten, Front, Bewertung"]
  end
  sw -- liefert Dateien --> spiel
  speicher -- nach 10. Antwort --> ls
  eltern <-- Sicherung --> datei
  spiel -- ruft auf --> sprache
  ablauf --> stationen
  speicher --> daten
  eltern --> auswertung
  daten --> hamburg
  auswertung --> hamburg
```

Die Oberfläche ruft nur Funktionen aus `src/` auf. Gespeichert werden Kinder und Ereignisse, der Lernstand wird in `datenmodell.mjs` aus ihnen und dem Wald in `hamburg.mjs` nachgerechnet.

## Kernlogik: Wald, Stationen, Lernstand

### Der Aufgabenwald (`src/hamburg.mjs`)

Der ganze Lehrplan sind zwei Listen. `arten` beschreibt je Art Name, Leitidee und Stufen (`{ klasse, text }`). `kanten` sind Tupel `[von, vonStufe, nach, nachStufe]`: „nach“ öffnet sich auf `nachStufe` erst, wenn „von“ auf `vonStufe` gekonnt ist. Die Leiter innerhalb einer Art gilt immer und steht nicht in den Kanten.

```js
export const kanten = [
  ['zahlen', 1, 'zerlegen', 1],
  ['plusminus', 3, 'einmaleins', 1], ['zahlen', 3, 'einmaleins', 1],   // beide nötig
  // …
];
```

| Funktion | Was sie liefert |
| --- | --- |
| `vorgaenger()` | je Stufe (`art:stufe`) die direkten Vorgänger: Stufe darunter und jede Kante |
| `pruefen()` | topologische Sortierung nach Kahn: keine Kreise, keine Kante auf eine fehlende Stufe, keine Voraussetzung aus einer späteren Klasse |
| `front(stand, klasse)` | je Art die niedrigste nicht gekonnte Stufe, wenn alle Vorgänger über alle Ebenen sitzen. Neue Knoten höchstens eine Klasse voraus (`VORGRIFF = 1`) |
| `bewerteStation(antworten)` | `gekonnt` (≥ 8 ohne Hilfe und ≥ 9 richtig), `gescheitert` (< 5 richtig) oder `weiter` |
| `stufeGekonnt(stationen)` | zweimal nacheinander bestanden, auch am selben Tag |
| `pruefziele`, `zurueckstufen`, `hochstufen` | Rückschritt und Start |
| `klassenstand(stand)`, `richtklasse(stand)` | Abrechnung je Klasse und Leitidee für Eltern |
| `sterne(stufenklasse, klasse)` | 0 bis 3 Sterne für Stufen über der eigenen Klasse (E 105) |

### Regeln in Kurzform

1. **Offen:** alle Vorgänger gekonnt, über alle Ebenen. Nur UND, kein ODER.
2. **Gekonnt:** Station mit 10 Fragen, mindestens 8 ohne Hilfe und 9 insgesamt richtig, zweimal nacheinander, auch am selben Tag (E 119).
3. **Front:** je Art höchstens eine Stufe, die niedrigste offene nicht gekonnte.
4. **Wählbar:** nur Stufen der Front und gekonnte Stufen. Eine Station auf einer gesperrten Stufe zählt nicht (E 80).
5. **Rückschritt:** Zweimal hintereinander unter 5 von 10 richtig → die direkten Vorgänger kommen als normale Stationen dran. Nicht bestanden heißt zurückgestuft. Sitzen alle, wird die Stufe mit Beispiel und Hilfen weiter geübt (`mitHilfen`).
6. **Nachprüfung:** einmal 30 Tage nach dem Gekonnt, als normale Station.
7. **Auffrischen:** nach 4 Stationen ohne Wiederholung die gekonnte Stufe, die am längsten nicht dran war (E 64).

Die vollständige Fassung steht in [docs/modell.md](modell.md).

### Module je Aufgabenart (`src/knoten/`)

Jede Art ist ein Modul. Seine Stufen sind Einstellungen (Zahlenraum, Varianten), keine eigenen Programme. Gemeinsame Maschinen wie `baue` in `groessen.mjs` tragen mehrere Arten (Größen, Geld, Uhr, Sachaufgaben).

| Funktion | Pflicht | Aufgabe |
| --- | --- | --- |
| `stufen` | ja | je Stufe `{ klasse, varianten, … }`, passend zum Wald |
| `loesungen(z, stufe, variante, n)` | ja | n Lösungen. Der Erzeuger beginnt mit der Lösung |
| `aufgabe(z, loesung, stufe, variante)` | ja | baut die Frage rückwärts als Daten |
| `istRichtig(aufgabe, antwort)` | ja | rechnet die Bedingung nach, statt zu vergleichen |
| `rechenweg(aufgabe)` | ja | drei Schritte für die Hilfen |
| `einfachste(stufe, variante)` | ja | Aufgabe für das Beispiel „So geht das“ oder `null` |
| `text(aufgabe)` | ja | Kennung gegen doppelte Fragen |
| `darstellung(aufgabe)` | ja | Anweisung, Rechenzeile, Bild, Eingabe als Daten |
| `fehler(aufgabe)` | nein | erkennbare Denkfehler mit gezieltem Satz |
| `fallen(aufgabe)` | nein | Denkfehler, in die die Aufgabe locken kann |
| `vormachen(aufgabe, fehler)` | nein | falsche Antwort für „Fehler finden“ |

`z` ist der Zufall mit Seed aus `zufall(seed)` in `src/stationen.mjs`. Mit `?seed=123` in der Adresse kommt immer derselbe Stapel.

### Stapel einer Station (`station()` in `src/stationen.mjs`)

1. `plan` verteilt 10 Plätze auf die Varianten der Stufe: jede einmal, der Rest nach Gewicht aus der Anpassung.
2. Je Platz eine neue Aufgabe aus dem Vorrat (`loesungen` × 3), nie doppelt und nie das Beispiel.
3. Bei erkannten Denkfehlern locken bis zu 5 Fragen hinein (`fallen`), eine weitere frischt einen überwundenen auf.
4. `mitKontrast` stellt vor jede Falle eine Aufgabe derselben Form ohne Falle, `vormachenIn` macht Fallen zu „Fehler finden“.

### Ablauf einer Frage (`app/ablauf.mjs`)

Das Kind tippt die Antwort immer selbst ein, es gibt keine Auswahlknöpfe zum Raten. Jede Antwort wird sofort geprüft, höchstens drei Versuche (`VERSUCHE = 3`):

| Versuch | Bei falscher Antwort | Ergebnis bei richtiger Antwort | Punkte für die Note |
| --- | --- | --- | --- |
| 1 | Hilfe 1: der Weg, ohne Ergebnis, dazu ein gezielter Satz bei erkanntem Denkfehler | `ohne` | 1 |
| 2 | Hilfe 2: der erste Schritt mit echten Zahlen, dazu das Hilfebild | `mit` | ½ |
| 3 | die Lösung, die Frage endet als `falsch` | `mit` | ¼ |

`alsStation(runde)` liefert die fertige Station als Daten für das Ereignis `station`.

### Lernstand (`src/datenmodell.mjs`)

Die Ereignisse sind die einzige Quelle der Wahrheit. `lernstand(kind, ereignisse)` rechnet bei jedem Aufruf neu nach: Start aus dem Profil, dann jede Station in Reihenfolge. Ergebnis: `klasse`, `stand` (Art → höchste gekonnte Stufe), `stufen`, `rueckschritte`, `mitHilfen`. Eine Regeländerung gilt dadurch sofort für alle Kinder.

`heuteDran` liefert daraus Wiederholungen (Grund `rueckschritt`, `ursache`, `nachpruefen`, `auffrischen`) und `ueben` (die Front). `naechsteStation` in `app/speicher.mjs` wählt die eine Station, die startet, wenn das Kind auf seinen Namen tippt (E 116): zuerst eine Wiederholung, sonst was wackelt, dann eigene Klasse vor Vorgriff, dann was am längsten nicht dran war. Dieselbe Stufe kommt nicht zweimal hintereinander, wenn es Alternativen gibt.

### Anpassung und Denkfehler

`anpassung(kind, ereignisse, art, stufe)` liefert `gewichte`, `fallen`, `auffrischen`, `kontrast` und `vormachen`. Formen, die in den letzten 3 Stationen gehakt haben, bekommen bis zu dreifaches Gewicht. Denkfehler zählen nach Ursache über alle Arten (`src/ursachen.mjs`):

| Zustand | Wann | Wirkung auf die Station |
| --- | --- | --- |
| vermutet | einmal gezeigt | keine |
| erkannt | mindestens zweimal gezeigt | bis zur Hälfte Fallen; nach 1 Station Kontrastpaare, nach 2 „Fehler finden“, nach 4 einmal die Wurzel-Stufe |
| überwunden | danach 4 Fallen in Folge ohne Hilfe an 2 Tagen | eine Falle zum Auffrischen |

Antworten unter 2 Sekunden je Versuch gelten als geraten und zählen nicht. Die Anpassung ändert nie, wann eine Stufe gekonnt ist.

## Datenmodell und Speicherung

Gespeichert werden nur Kinder und Ereignisse, im Format Version 4. Der Lernstand wird nie gespeichert, sondern immer nachgerechnet.

```json
{ "version": 4, "kinder": [ … ], "ereignisse": [ … ] }
```

### Kind

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `id` | Text | eindeutige Kennung |
| `name` | Text, höchstens 40 Zeichen | Vorname |
| `klasse` | 1 bis 4 | Klasse beim Anlegen |
| `start` | `leicht`, `mittel`, `stark` | wo das Kind im Wald beginnt, Standard `mittel` |
| `angelegt` | `JJJJ-MM-TT` | Tag des Anlegens |
| `noten` | `true` oder fehlt | Schulnote nach jeder Station, Standard aus (E 115) |

### Ereignisse

Jedes Ereignis hat `id`, `kind`, `tag` (nach der Uhr des Geräts, nicht UTC, E 114) und `typ`.

| Typ | Felder | Wirkung |
| --- | --- | --- |
| `station` | `art`, `stufe`, `seed`, `fragen` (10 Einträge) | Bewertung, Gekonnt, Rückschritt, Nachprüfung |
| `klasse` | `klasse` | Wechsel in eine andere Klasse |
| `stand` | `klasse`, `stand`, `stationen` | Zwischenstand, ersetzt alle älteren Ereignisse des Kindes (E 115) |

Je Frage werden gespeichert: `ergebnis` (`ohne`, `mit`, `falsch`), `hilfen` (0 bis 3), `variante`, dazu bei Bedarf `fehler`, `sekunden`, `falle`, `antworten` (falsche Eingaben, je höchstens 40 Zeichen) und `vorgemacht`. Die Aufgaben selbst werden nicht gespeichert, `seed` stellt sie nach.

### Grenze von 1 000 Stationen je Kind

`kuerzen(kind, ereignisse)` hält die Zahl bei `MAX_STATIONEN = 1000` und läuft nach jeder neuen Station. Die ältesten Stationen und Klassenwechsel fallen weg, an ihre Stelle tritt ein einziges Ereignis `stand` mit den gekonnten Stufen. Gekonntes bleibt gekonnt. Verloren gehen nur offene Zwischenstände der alten Stationen, etwa eine erste bestandene Station oder die Geschichte der Denkfehler. `stationenZahl` zählt die ersetzten Stationen mit.

### Laden, Prüfen, Migration

- `speichern(kinder, ereignisse)` erzeugt den JSON-Text, `laden(text)` liest ihn und prüft jeden Eintrag (Felder, Typen, Art und Stufe vorhanden, Ereignis gehört zu einem Kind, keine doppelten ids).
- `laden` ist nachsichtig (E 83): Ein fehlerhafter Eintrag wird übersprungen und in `verworfen` gezählt. Abgelehnt wird nur, was als Ganzes kein Speicherstand ist. Nichts wirft.
- `umstellen` hebt alte Versionen an. Version 3 verschob die alte Stufe 5 der Zahlen auf 6 (`UMZUEGE`). Stände der Versionen 1 bis 3 werden so gelesen und als Version 4 gespeichert.

### Schlüssel im `localStorage`

| Schlüssel | Inhalt | In der Sicherung |
| --- | --- | --- |
| `primary-math` | der Speicherstand | ja |
| `primary-math-kind` | das Kind, das gerade spielt | nein |
| `primary-math-sicherung` | Tag und Stationen der letzten Sicherung, für die Erinnerung | nein |
| `primary-math-kaputt` | der alte Text, wenn beim Laden etwas verworfen wurde | nein |
| `primary-math-wald-zehn` | Forest of Numbers: wie weit der Baum des ersten Ortes gewachsen ist (E 122) | nein |

Gespeichert wird sofort mit der zehnten Antwort einer Station (E 82). Abgebrochene Stationen werden nicht gespeichert. Ist der Speicher voll, läuft das Spiel weiter und sagt es Kind und Eltern. Ohne `localStorage`, etwa im privaten Modus, spielt das Spiel mit einem Speicher nur im Arbeitsspeicher. Eine Station braucht etwa 1 KB, 1 000 Stationen also rund 1 MB je Kind bei rund 5 MB, die der Browser erlaubt.

## Elternseite und Einstellungen

Die Elternseite (`app/eltern.mjs`) liegt hinter einer Sperre: eine Malaufgabe mit Faktoren von 6 bis 9. Sie hält jüngere Kinder ab, ist aber kein Schutz (E 66).

| Bereich | Was er kann | Code |
| --- | --- | --- |
| Profile | Kind anlegen, bearbeiten, löschen: Name, Klasse, Start, Noten | `legeKindAn`, `aendereKind`, `loescheKind` in `app/speicher.mjs` |
| Klassenwechsel | wird als Ereignis `klasse` gespeichert, nicht im Profil überschrieben | `aendereKind` |
| Noten | je Kind ein- oder ausschalten, Standard aus | Feld `noten`, `note()` in `src/noten.mjs` |
| Bericht | Klasse, Stationen, Richtklasse je Leitidee, Stand je Klasse, was dran ist, wo es hängt, Denkfehler | `bericht()` in `src/bericht.mjs` |
| Sicherung | Speicherstand als Datei `primary-math-JJJJ-MM-TT.json` speichern und laden | `sicherung`, `leseSicherung`, `ladeSicherung` |
| Erinnerung | ab 10 neuen Stationen und 7 Tagen seit der letzten Sicherung | `sicherungFaellig`, `ERINNERN` |
| Installieren | Anleitung je Gerät: Knopf, iOS über Teilen, Menü | `wieInstallieren` |
| Warnungen | Speicher voll, verworfene Einträge, kaputter Stand | Meldungen `eltern.ungespeichert`, `eltern.verworfen`, `eltern.stand_kaputt` |

Beim Laden einer Sicherung zeigt die Seite zuerst, was in der Datei steckt und wer ersetzt wird, und fragt nach (E 83). Erst dann ersetzt sie alles auf dem Gerät.

### Noten (E 115)

Die Note ändert nichts am Lernstand. Sie wird aus den gespeicherten Fragen berechnet, es wird nichts zusätzlich gespeichert.

```math
\text{Anteil} = \frac{\sum \text{Punkte}}{10} \cdot 100\,\%, \quad \text{Punkte je Frage} \in \{1,\ \tfrac12,\ \tfrac14,\ 0\}
```

| Anteil der Punkte | Note |
| --- | --- |
| ab 90 % | 1 |
| ab 80 % | 2 |
| ab 65 % | 3 |
| ab 50 % | 4 |
| ab 25 % | 5 |
| darunter | 6 |

### Start im Profil

| Start | Gilt am Anfang als gekonnt |
| --- | --- |
| `leicht` | alle Stufen bis zwei Klassen unter der eigenen |
| `mittel` | alle Stufen der früheren Klassen |
| `stark` | wie `mittel`, dazu je Art die erste Stufe der eigenen Klasse |

Eine Sprungprüfung gibt es nicht. Liegt der Start zu hoch, greift der Rückschritt. Wird er geändert, rechnet der Lernstand mit dem neuen Start neu.

## Entwicklung: Setup, Tests, CI, Deployment

Gebraucht wird nur Node.js 20 oder neuer. Es gibt kein `npm install`, keine Abhängigkeiten und keinen Bauschritt.

```sh
git clone https://github.com/ahaluma/primary-math
cd primary-math
npm test                 # alle Tests, schnelle Fassung
npm run test:gruendlich  # mehr Zufallsstapel (GRUENDLICH=1), über eine Minute
npm start                # Spiel unter http://localhost:8080 (PORT änderbar)
npm run wald             # Wurzeln, Wald und Front am Start
npm run kinder           # Beispielkinder: Rückschritt, Vorgreifen
npm run plusminus        # je Stufe Beispiele, ein Stapel, die Hilfen (ebenso für jede Art)
npm run tabellen         # Tabellen in docs/modell.md aus dem Code neu schreiben
```

### Tests

233 Tests in 17 Dateien mit `node:test`, am 26. Dezember 2026 alle grün in rund 13 Sekunden.

| Datei | Prüft |
| --- | --- |
| `wald.test.mjs` | Wald ohne Kreise, Größe, Wurzeln, Front, Rückschritt, Tabellen in docs/modell.md passen zum Code |
| `datenmodell.test.mjs` | Lernstand, Tag nach Gerätezeit, gesperrte Stufen, Laden und Prüfen, Migration |
| `anpassung.test.mjs` | Gewichte, Denkfehler nach Ursache, Fallen, Kontrast, Fehler finden |
| `knoten.test.mjs` | jedes Modul unter `src/knoten/` gegen den Leitfaden, mit Stapeln aus allen Stufen |
| `spiel.test.mjs` | Ablauf einer Station, Hilfen, Ergebnis |
| `eltern.test.mjs` | Speicher, Profile, Sicherung, Stufenwahl, nächste Station, vollständige Dateiliste in `sw.js` |
| `noten.test.mjs` | Punkte, Noten, Einstellung je Kind, Kürzen auf 1 000 Stationen |
| `karte.test.mjs` | Lage und Zustand der Punkte |
| übrige 8 Dateien | einzelne Knoten im Detail (Zahlen, Zerlegen, Plus und Minus, Platzhalter usw.) |

Drei Prüfungen halten Code und Regeln zusammen: `pruefeDarstellung` und `pruefeHilfen` laufen für jede erzeugte Frage, und ein Test meldet, wenn die Tabellen in `docs/modell.md` nicht mehr zum Code passen.

### CI

`.github/workflows/test.yml` läuft bei jedem Pull Request und bei jedem Push auf `main`, mit Node.js 20 und 22. Bei Pull Requests läuft die schnelle Fassung, auf `main` die gründliche (E 114). Weil jeder Stand auf `main` sofort live geht, soll kein roter Stand dorthin kommen (E 86).

### Deployment

GitHub Pages liefert `main` aus dem Wurzelordner aus, ohne Bauschritt (`.nojekyll`). Ein neuer Stand ist nach ein bis zwei Minuten unter [ahaluma.github.io/primary-math](https://ahaluma.github.io/primary-math/) live.

Der Service Worker `sw.js` arbeitet erst mit dem Netz, dann mit dem Vorrat: Mit Netz kommt immer die neueste Fassung, ohne Netz oder nach 3 Sekunden (`GEDULD_MS`) die zuletzt geladene. War das Netz einmal zu langsam, kommt 30 Sekunden lang alles sofort aus dem Vorrat. Er räumt nur eigene Vorräte mit dem Vorsatz `primary-math-` weg (E 84).

Jede Datei unter `app/` und `src/` muss in `DATEIEN` in `sw.js` stehen, sonst fehlt sie offline. `test/eltern.test.mjs` prüft das. `SPEICHER` (zurzeit `primary-math-40`) benennt den Vorrat: Beim Aktivieren eines neuen Service Workers löscht er alle eigenen Vorräte mit anderem Namen.

### Arbeitsweise

Jede Entscheidung kommt sofort mit Datum und Nummer in `docs/entscheidungen.md`, dazu die Regel in `docs/modell.md`, `docs/datenmodell.md` oder `docs/leitfaden.md`. Code, Tests und Dokumentation ändern sich im selben Commit.

## Erweitern, Grenzen, Änderungen

### Einen neuen Knoten bauen

Offen sind noch 3 der 41 Arten: Zuordnungen und Tabellen (`zuordnungen`), Zufall und Chancen (`zufall`) sowie Strategiespiele (`nim`). Ein neuer Knoten folgt [docs/leitfaden.md](leitfaden.md):

1. Datei `src/knoten/<art>.mjs` mit einem Modul anlegen. Stufen und Klassen müssen genau zum Wald in `src/hamburg.mjs` passen.
2. Alle Texte als Meldungen `{ id, werte }` liefern und die ids in `src/sprache/de.mjs`, `en.mjs` und `ne.mjs` eintragen. Module schreiben keine Sätze.
3. Erkennbare Denkfehler in `fehler`, `fallen` und `vormachen`. Teilt ein Fehler die Ursache mit einer anderen Art, kommt er in `ZUORDNUNG` in `src/ursachen.mjs`.
4. Das Modul in `MODULE` in `src/module.mjs` eintragen und die Datei in `DATEIEN` in `sw.js`.
5. Ein Skript unter `beispiele/` und einen Eintrag in `package.json` für `npm run <art>` anlegen.
6. Eigene Tests schreiben. `test/knoten.test.mjs` prüft das Modul automatisch gegen den Leitfaden.
7. Die Entscheidung in `docs/entscheidungen.md` eintragen, `npm run tabellen` ausführen und das README anpassen.

Eine neue Stufe in einer bestehenden Art verschiebt die Nummern der Stufen darüber. Dann braucht der Speicherstand eine neue Version und einen Eintrag in `UMZUEGE`, wie bei Zahlen Stufe 5 (E 91).

### Bekannte Grenzen und offene Punkte

| Thema | Stand |
| --- | --- |
| Speicher | `localStorage` mit rund 5 MB je Domain. Mit rund 1 MB je 1 000 Stationen reicht das für einige Kinder an der Obergrenze. IndexedDB ist geplant, wenn der Stand größer wird (E 66) |
| Datenverlust | Nur auf dem Gerät. Browserdaten löschen oder Kind löschen ohne Sicherungsdatei heißt: weg. iOS kann Daten nicht installierter Web-Apps löschen |
| Elternsperre | Eine Malaufgabe, kein echter Schutz |
| Klasse 4 | Die Stufen sind ein Vorschlag, weil der Bildungsplan dort nur Themen nennt. Eine Lehrkraft sollte sie prüfen |
| Sprachen | Deutsch, Englisch und Nepali, dort noch ohne Devanagari-Ziffern ([docs/mehrsprachigkeit.md](mehrsprachigkeit.md)) |
| Fehlende Knoten | Zuordnungen und Tabellen, Zufall und Chancen, Strategiespiele (NIM) |

### Letzte Änderungen

| Datum | Änderung | Entscheidung |
| --- | --- | --- |
| 28.12.2026 | Forest of Numbers zieht in das Repository [ahaluma/forest-of-numbers](https://github.com/ahaluma/forest-of-numbers) um, hier bleibt der Stand stehen | 123 |
| 28.12.2026 | [PR 64](https://github.com/ahaluma/primary-math/pull/64): Konzept Forest of Numbers und der erste Ort ohne Wörter, „Ergänzen zur 10“, unter `wald.html` (`src/wald/zehn.mjs`, `app/wald.mjs`) | 121, 122 |
| 18.12.2026 | [PR 59](https://github.com/ahaluma/primary-math/pull/59): Tipp auf den Namen startet die passende Station (`naechsteStation`) | 116 |
| 18.12.2026 | [PR 58](https://github.com/ahaluma/primary-math/pull/58): Noten je Kind abschaltbar, höchstens 1 000 Stationen je Kind, Speicherstand Version 4 | 115 |
| 18.12.2026 | [PR 57](https://github.com/ahaluma/primary-math/pull/57): Tag nach Gerätezeit statt UTC, schnellere Tests bei Pull Requests | 114 |

Alle früheren Entscheidungen stehen mit Datum in [docs/entscheidungen.md](entscheidungen.md).

## Quellen

- [Repository ahaluma/primary-math](https://github.com/ahaluma/primary-math), Stand `a61fb33`
- [docs/modell.md](modell.md), [docs/datenmodell.md](datenmodell.md), [docs/leitfaden.md](leitfaden.md), [docs/anforderungen.md](anforderungen.md)
- [Hamburger Bildungsplan Mathematik Grundschule 2022](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf)
