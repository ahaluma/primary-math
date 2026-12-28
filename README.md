# primary-math

Mathe üben in der Grundschule, Klasse 1 bis 4, nach dem
[Hamburger Bildungsplan Mathematik Grundschule 2022](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf).

Das Projekt startet neu mit dem **Aufgabenwald**: einem Modell, das festlegt, welche Aufgaben ein Kind
gerade üben kann, was parallel laufen darf und wohin es beim Scheitern zurückgeht. Das Modell ist reiner
JavaScript-Code ohne Abhängigkeiten, mit Tests.

**Spielen:** <https://ahaluma.github.io/primary-math/>, auf Englisch <https://ahaluma.github.io/primary-math/?lang=en>,
auf Nepali <https://ahaluma.github.io/primary-math/?lang=ne>.
Die Sprache lässt sich auf der Startseite und je Kind im Profil wählen (Entscheidungen 118 und 120). Zum Ausprobieren gibt es achtunddreißig Knoten:
Zahlen darstellen und ordnen mit sechs Stufen (Entscheidungen 69 und 91), Zerlegen und Ergänzen mit fünf Stufen (Entscheidung 69), Plus und Minus im Kopf mit sieben Stufen (Entscheidung 71), Tausch-, Umkehr-, Nachbaraufgaben mit zwei Stufen (Entscheidung 73), Gleichungen mit Platzhaltern mit vier Stufen (Entscheidung 75), Verdoppeln und Halbieren mit drei Stufen (Entscheidung 77), Kleines Einmaleins und Geteilt und Rest mit je vier Stufen (Entscheidung 90), Zehner- und großes Einmaleins mit drei Stufen (Entscheidung 92), Halbschriftlich rechnen mit vier Stufen (Entscheidung 93), Rechengesetze und geschickt rechnen mit drei Stufen (Entscheidung 95), Runden und Überschlagen mit drei Stufen (Entscheidung 96), Gerade, ungerade, Teiler mit drei Stufen (Entscheidung 97), Schriftlich addieren und subtrahieren mit je drei Stufen (Entscheidung 98), Schriftlich multiplizieren und dividieren mit je zwei Stufen (Entscheidung 99), der Zahlenstrahl mit fünf Stufen (Entscheidung 100), Zahlenmauern mit vier Stufen (Entscheidung 101), Muster und Folgen mit fünf Stufen (Entscheidung 102), die Größen Längen, Gewichte, Hohlmaße, Größen mit Komma, Zeitspannen und Brüche bei Größen (Entscheidung 103), Geld und Uhr (Entscheidung 106), Daten erfassen und darstellen und Alle Möglichkeiten finden (Entscheidung 108), Sachaufgaben (Entscheidung 109), Ebene Figuren und Umfang und Fläche (Entscheidung 110) sowie Lage und Wege, Würfelbauwerke, Körper, Spiegeln und Symmetrie und Vergrößern und Verkleinern (Entscheidung 111), wählbar oben in der Stufenwahl, sobald ihr Knoten offen ist. Spielen lassen sich nur gekonnte Stufen und die, die gerade dran sind; die anderen sind gesperrt (Entscheidung 80). Das Spiel merkt sich jede Antwort auf dem Gerät, zeigt, welche
Stufen gekonnt sind, und bringt in der nächsten Station mehr von dem, was beim Kind hakt (Entscheidungen 61 bis 63).
Es lässt sich auf dem Startbildschirm installieren und läuft offline. Unter „Für Eltern“ gibt es Profile für
mehrere Kinder, eine Sicherung als Datei und einen Bericht je Kind (Entscheidungen 64 bis 66). Je Kind lassen
sich dort Noten nach jeder Station einschalten (Standard aus), und es werden höchstens 1 000 Stationen je Kind
gespeichert; was gekonnt war, bleibt dabei erhalten (Entscheidung 115). Zum Spielen tippt das Kind auf seinen
Namen, und das Spiel startet gleich die Station, die nach Lernstand und Klasse passt; selbst aussuchen geht weiter
über „Selbst aussuchen“ (Entscheidung 116).
„Meine Karte“ zeigt alle 41 Aufgabenarten als Punkte: gekonnt (grün), offen (blau)
oder noch zu (schwarz), mit Linien für das, was wohin führt. Ein Tipp auf einen Punkt zeigt, was darin steckt (Entscheidung 68).
Mit `?seed=123` hinter der Adresse kommt immer derselbe Stapel, etwa um einen Fehler nachzustellen.

Die ausführliche Beschreibung mit allen Regeln, Entscheidungen und Tabellen steht in
[docs/modell.md](docs/modell.md).

## Das Modell in Kürze

- **Aufgabenart (Knoten):** eine Art von Aufgabe, die über die Klassen gleich bleibt und nur schwerer wird,
  zum Beispiel „Plus und Minus im Kopf“ mit sieben Stufen von „bis 10“ (Klasse 1) bis „Tausender“ (Klasse 4).
- **Stufe:** die Schwierigkeit innerhalb einer Art. Jede Stufe nennt ihre Klasse aus dem Bildungsplan.
- **Kante:** „Art B auf Stufe s braucht Art A auf Stufe r“. Kanten zeigen auf Stufen, nicht auf ganze Arten.
  Jede Kante sperrt. Es gibt nur UND, keine Kreise. Die Reihenfolge darüber hinaus gibt die Klasse.
- **Wald:** Folgt man nur dem Hauptvorgänger jeder Art, entsteht ein Wald. Seine Wurzeln starten parallel.
- **Front:** je Art die niedrigste nicht gekonnte Stufe, deren Voraussetzungen sitzen. Das ist, was das Kind
  gerade üben kann.
- **Klasse:** Neue Knoten öffnen nach Lernstand, höchstens eine Klasse voraus. Innerhalb eines offenen Knotens
  entscheidet nur der Lernstand.
- **Gekonnt:** Station mit 10 Fragen, mindestens 8 ohne Hilfe und 9 insgesamt richtig, zweimal nacheinander, auch am selben Tag (Entscheidung 119). Eine Nachprüfung nach 30 Tagen, als normale Station.
- **Rückschritt:** Zweimal unter 5 von 10 richtig: Die direkten Vorgänger kommen als normale Stationen wieder dran.
  Wer dort nicht gekonnt ist, wird zurückgestuft. Sitzen alle, wird die Stufe mit Hilfen geübt.
- **Start:** Leicht, mittel oder stark im Profil legt fest, wo das Kind beginnt. Eine Sprungprüfung gibt es nicht.
- **Station:** Ein Modul je Aufgabenart liefert Lösungen, Aufgabe (rückwärts aus der Lösung), Prüfer,
  Rechenweg mit drei Hilfen, Beispiel und Darstellung, auf Wunsch auch typische Denkfehler. Die Stufen sind nur
  Einstellungen des Moduls.
- **Leitfaden:** Jeder Knoten folgt [docs/leitfaden.md](docs/leitfaden.md): Hilfe 1 der Weg, Hilfe 2 der erste
  Schritt mit Bild, dann die Lösung; Beispiel als „So geht das“; Schreibweise und Material wie im Schulbuch.
  `npm test` prüft das für jeden Knoten unter `src/knoten/`.
- **Anpassung** (Regel 9): Gespeichert wird je Frage Form, Ergebnis, Fehlversuche, erkannter Denkfehler, Zeit und falsche Eingaben. Die
  nächste Station bringt schwere Formen öfter und lockt gezielt in wiederkehrende Fehler, etwa die vergessene Null.
  Fehler zählen nach Ursache über alle Stufen und Arten, bis das Kind sie viermal in Folge an zwei Tagen vermeidet.
  Hält sich ein Fehler, kommen Kontrastpaare, „Fehler finden“ und die Stufe, auf der er am einfachsten zu üben ist.

Der Hamburger Wald hat 41 Aufgabenarten, 147 Stufen und 134 Kanten.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/hamburg.mjs` | Der Aufgabenwald: Arten, Stufen, Kanten und die Regeln (Front, Rückschritt, Klassenstand, Bewertung) |
| `src/ursachen.mjs` | Ursachen von Denkfehlern: welcher erkannte Fehler zu welcher Ursache gehört, über Arten hinweg |
| `src/datenmodell.mjs` | Datenmodell: Kind, Ereignisse (Station, Klasse), daraus nachgerechneter Lernstand mit Rückschritt und Nachprüfung, Speicherstand mit Prüfung beim Laden |
| `src/karte.mjs` | Karte: Lage der Punkte und Linien, je Art gekonnt, offen oder zu, nächste Stufe und was fehlt |
| `src/bericht.mjs` | Bericht für Eltern: Klassenstand, Richtklasse, was dran ist, wo es hängt, Denkfehler |
| `src/stationen.mjs` | Stationen: Stapel, Prüfer, Helfer, Beispiel und Darstellung, gleich für alle Arten |
| `src/raster.mjs` | Zeichenfeld: Zeichnungen im Kästchenraster als Text, Form vergleichen, Kästchen und Linien umschalten, Würfelnetze prüfen (Entscheidungen 112 und 113) |
| `src/knoten/` | Ein Modul je Aufgabenart. Vollständig: `zahlen.mjs`, Zahlen darstellen und ordnen, und `zerlegen.mjs`, Zerlegen und Ergänzen, je alle 5 Stufen, sowie `plusminus.mjs`, Plus und Minus im Kopf, alle 7 Stufen, `beziehungen.mjs`, Tausch-, Umkehr-, Nachbaraufgaben, beide Stufen, `platzhalter.mjs`, Gleichungen mit Platzhaltern, alle 4 Stufen, `verdoppeln.mjs`, Verdoppeln und Halbieren, alle 3 Stufen, `einmaleins.mjs`, Kleines Einmaleins, und `teilen.mjs`, Geteilt und Rest, je alle 4 Stufen, `grosseseins.mjs`, Zehner- und großes Einmaleins, alle 3 Stufen, `halbschriftlich.mjs`, Halbschriftlich rechnen, alle 4 Stufen, `rechengesetze.mjs`, Rechengesetze, `runden.mjs`, Runden und Überschlagen, `teilbarkeit.mjs`, Gerade, ungerade, Teiler, je alle 3 Stufen, `schriftlich.mjs`, Schriftlich addieren und subtrahieren, je alle 3 Stufen, `schriftlichmal.mjs`, Schriftlich multiplizieren und dividieren, je alle 2 Stufen, `zahlenstrahl.mjs`, Zahlenstrahl, alle 5 Stufen, `mauern.mjs`, Zahlenmauern, alle 4 Stufen, `muster.mjs`, Muster und Folgen, alle 5 Stufen, sowie `groessen.mjs`, die sechs Größen-Knoten sowie Geld und Uhr mit allen Stufen, `daten.mjs`, Daten und Kombinatorik, `sach.mjs`, Sachaufgaben, `geometrie.mjs`, Ebene Figuren und Umfang und Fläche, und `raum.mjs`, die übrigen Knoten von Raum und Form |
| `src/module.mjs` | Die Arten, die sich im Spiel spielen lassen |
| `src/sprache/` | Mehrsprachigkeit: Meldungen, `sage` und die Kataloge `de.mjs` (Deutsch), `en.mjs` (Englisch) und `ne.mjs` (Nepali) |
| `index.html`, `app/` | Das Spiel im Browser: `app/spiel.mjs` zeichnet, `app/ablauf.mjs` steuert eine Station, `app/speicher.mjs` speichert auf dem Gerät mit Profilen und Sicherung, `app/eltern.mjs` die Elternseite, `app/karte.mjs` die Karte, `app/stil.css`. Dazu `manifest.webmanifest` und `sw.js` für Installation und offline |
| `wald.html`, `app/wald.mjs`, `app/wald.css`, `src/wald/` | Forest of Numbers, das Spiel ohne Wörter: der erste Ort „Ergänzen zur 10“ in vier Phasen. `src/wald/zehn.mjs` ist die Logik, `app/wald.mjs` zeichnet (Entscheidung 122) |
| `werkzeug/` | Kleiner Webserver für `npm start`, `tabellen.mjs` schreibt die Tabellen in `docs/modell.md` aus dem Code |
| `test/` | Tests mit `node:test` |
| `beispiele/` | Kleine Skripte, die den Wald, Beispielkinder und den ersten Knoten zeigen |
| `docs/konzept.md` | Konzept für das Ziel: Forest of Numbers, ein Spiel ohne Wörter für 6 bis 12 Jahre weltweit, das Ideen mit Bildern lehrt (Entscheidung 121). Gebaut ist der erste Ort (Entscheidung 122) |
| `docs/leitfaden.md` | Leitfaden für jeden Knoten: Hilfen, Beispiel, Schreibweise, Bilder, Tests. Die Regeln stehen nur hier |
| `docs/modell.md` | Das Modell ausführlich, die eine vollständige Fassung |
| `docs/entscheidungen.md` | Alle Entscheidungen mit Datum, je eine Zeile mit Verweis auf die Regel, wird sofort ergänzt |
| `docs/anforderungen.md` | Anforderungen an die App: installierbar, offline, lokal, Elternseite, Bericht |
| `docs/mehrsprachigkeit.md` | Design für Mehrsprachigkeit: Meldungen, Kataloge je Sprache |
| `docs/datenmodell.md` | Das Datenmodell: was gespeichert wird und was abgeleitet |
| `docs/technik.md` | Technische Dokumentation: Architektur, Module, Datenmodell, Speicher, Tests, CI, Deployment und wie ein neuer Knoten dazukommt. Ein Überblick, die Regeln stehen in den Dateien oben |

## Loslegen

Node.js 20 oder neuer, sonst nichts.

```sh
npm test            # alle Tests, laufen auch bei jedem Pull Request (GitHub Actions)
npm run test:gruendlich # dieselben Tests mit mehr Zufallsstapeln, über eine Minute; läuft auf main
npm start           # Spiel lokal unter http://localhost:8080
npm run wald        # Wurzeln, Wald und Front am Start
npm run kinder      # Beispielkinder: Rückschritt, Vorgreifen, Klassenstand
npm run zahlen      # erster Knoten: je Stufe Beispiele, ein Stapel und die Hilfen
npm run zerlegen    # zweiter Knoten, Zerlegen und Ergänzen, ebenso
npm run plusminus   # dritter Knoten, Plus und Minus im Kopf, ebenso
npm run beziehungen # vierter Knoten, Tausch-, Umkehr-, Nachbaraufgaben, ebenso
npm run platzhalter # fünfter Knoten, Gleichungen mit Platzhaltern, ebenso
npm run verdoppeln  # sechster Knoten, Verdoppeln und Halbieren, ebenso
npm run einmaleins  # siebter Knoten, Kleines Einmaleins, ebenso
npm run teilen      # achter Knoten, Geteilt und Rest, ebenso
npm run grosseseins # neunter Knoten, Zehner- und großes Einmaleins, ebenso
npm run halbschriftlich # zehnter Knoten, Halbschriftlich rechnen, ebenso
npm run rechengesetze # elfter Knoten, Rechengesetze und geschickt rechnen, ebenso
npm run runden      # zwölfter Knoten, Runden und Überschlagen, ebenso
npm run teilbarkeit # dreizehnter Knoten, Gerade, ungerade, Teiler, ebenso
npm run schriftlich # vierzehnter bis siebzehnter Knoten, schriftlich Plus, Minus, Mal und Geteilt, ebenso
npm run zahlenstrahl # achtzehnter Knoten, Zahlenstrahl, ebenso
npm run mauern      # neunzehnter Knoten, Zahlenmauern, ebenso
npm run muster      # zwanzigster Knoten, Muster und Folgen, ebenso
npm run groessen    # einundzwanzigster bis achtundzwanzigster Knoten, Größen, Geld und Uhr, ebenso
npm run daten       # neunundzwanzigster bis einunddreißigster Knoten, Daten, Kombinatorik und Sachaufgaben, ebenso
npm run geometrie   # zweiunddreißigster und dreiunddreißigster Knoten, Ebene Figuren und Umfang und Fläche, ebenso
npm run raum        # vierunddreißigster bis achtunddreißigster Knoten, Lage, Würfelbauwerke, Körper, Symmetrie, Vergrößern, ebenso
npm run tabellen    # Tabellen der Arten in docs/modell.md aus dem Code neu schreiben
```

## Offen

Siehe auch [docs/entscheidungen.md](docs/entscheidungen.md).


- Die Stufen für Klasse 4 sind ein Vorschlag, weil der Bildungsplan dort nur Themen nennt. Sie sollten mit
  einer Lehrkraft oder einem Hamburger Schulbuch abgeglichen werden.
- Ob jede Kante wirklich gebraucht wird, sollte eine Lehrkraft prüfen.
- Die Anforderungen an die App stehen in [docs/anforderungen.md](docs/anforderungen.md).
- Vollständig umgesetzt sind achtunddreißig Knoten (siehe oben): die ganzen Leitideen Zahl und Operation sowie Raum und Form, Zahlenmauern, Muster und Folgen, sechs Größen, Geld und Uhr, Daten, Kombinatorik und Sachaufgaben. Die nächsten werden nach dem [Leitfaden](docs/leitfaden.md)
  gebaut: Zuordnungen und Tabellen, Zufall und Chancen sowie Strategiespiele (NIM).
- Ziel ist ein einziges Spiel ohne Wörter, Forest of Numbers (Entscheidung 121, [docs/konzept.md](docs/konzept.md)). Der erste Ort, „Ergänzen zur 10“, ist als rohes Spielzeug gebaut: <https://ahaluma.github.io/primary-math/wald.html> (Entscheidung 122). Weiterentwickelt wird es im eigenen Repository [ahaluma/forest-of-numbers](https://github.com/ahaluma/forest-of-numbers) (Entscheidung 123).
- Sprachen: Deutsch, Englisch und Nepali. Devanagari-Ziffern gibt es noch nicht.

## Online stellen (GitHub Pages)

Die Seite braucht keinen Bauschritt. In den Einstellungen des Repositorys unter
[Settings → Pages](https://github.com/ahaluma/primary-math/settings/pages) bei „Build and deployment“
die Quelle „Deploy from a branch“ wählen, Zweig `main`, Ordner `/ (root)`, speichern. Nach ein bis zwei Minuten
läuft das Spiel unter <https://ahaluma.github.io/primary-math/>. Jeder neue Stand auf `main` wird automatisch
veröffentlicht. `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.

## Arbeitsweise

Jede Entscheidung wird sofort dokumentiert: in `docs/entscheidungen.md` mit Datum, dazu in `docs/modell.md`
oder `docs/datenmodell.md` und, wo nötig, im README. Code, Tests und Dokumentation ändern sich im selben Commit.
