# Anforderungen an die App

Stand: 15. Dezember 2026. Die zugehörigen Entscheidungen 25 bis 28 stehen in [entscheidungen.md](entscheidungen.md).
Gebaut ist das Spiel auf GitHub Pages mit dem Knoten Zahlen darstellen und ordnen, hochkant, installierbar und
offline (Entscheidung 65). Es speichert jede Station im `localStorage` und passt die nächste Station an (61 bis 63).
Die Elternseite mit Profilen, Sicherung als Datei und Bericht ist gebaut (66), dazu die Anleitung zum Installieren
und die Erinnerung an die Sicherung (67).

## Plattform

- Die App läuft im Browser und lässt sich auf **Android und iOS** auf dem Startbildschirm installieren
  (installierbare Web-App mit Manifest und Service Worker).
- Sie läuft nach der Installation **vollständig offline**. Alle Programmteile, Bilder und Schriften liegen auf dem Gerät.
- Bedienung **hochkant**, mit dem Daumen, siehe Abschnitt 3 im [Leitfaden](leitfaden.md#3-darstellung-einer-frage).

## Sprache

- Die App wird mehrsprachig gebaut: Deutsch, Englisch (Entscheidung 118) und Nepali (Entscheidung 120) gibt es. Das Design steht in [mehrsprachigkeit.md](mehrsprachigkeit.md).

## Speicherung

- **Alles lokal auf dem Gerät.** Kein Server, kein Konto, keine Daten verlassen das Gerät.
- Gespeichert wird der Speicherstand aus dem [Datenmodell](datenmodell.md): Kinder und ihre Ereignisse.
  Der Lernstand wird daraus nachgerechnet. Je Frage auch Form, erkannter Denkfehler, Zeit und die
  falschen Eingaben, damit das Spiel die Stationen an das Kind anpassen kann (Entscheidungen 61 und 62).
- **Sicherung und Gerätewechsel** über Export und Import als Datei im Format des Speicherstands. Beim Import wird
  alles geprüft, und die Elternseite fragt nach, bevor etwas ersetzt wird (Entscheidung 83).
- **Nichts geht still verloren:** Eine Station ist mit der zehnten Antwort gespeichert. Ist der Speicher voll oder
  ein Eintrag nicht lesbar, läuft das Spiel weiter und sagt es den Eltern (Entscheidungen 82 und 83).
- **Andere Seiten derselben Domain bleiben unberührt:** Der Service Worker räumt nur eigene Vorräte weg. Bei
  schlechtem Netz kommt das Spiel nach drei Sekunden aus dem Vorrat (Entscheidung 84).

## Elternseite

- Eigener Bereich für Eltern, getrennt von der Ansicht des Kindes.
- **Profile:** je Kind Name, Klasse und **Start** (leicht, mittel oder stark, siehe [Datenmodell](datenmodell.md)).
  Profile lassen sich anlegen, **bearbeiten** und löschen.
  - Ein Wechsel der Klasse wird als Ereignis `klasse` gespeichert, damit der Lernstand nachvollziehbar bleibt.
  - Eine Änderung des Namens ändert nur das Profil.
- **Bericht für Eltern** je Kind, aus dem Lernstand abgeleitet. Bausteine, die es im Modell schon gibt:
  - Klassenstand: je Klasse gekonnte von allen Stufen, was fehlt und was als Nächstes bereit ist (`klassenstand`)
  - Richtklasse je Leitidee, etwa „Zahl und Operation: auf Höhe Klasse 3“ (`richtklasse`)
  - was heute dran ist: Wiederholungen nach einem Rückschritt, fällige Nachprüfungen und die Front (`heuteDran`)
  - Stufen, an denen das Kind hängt (`mitHilfen`, offene Rückschritte)
  - Denkfehler nach Ursache mit Zustand, etwa „vergisst die Null in der Mitte einer Zahl, seit 3 Stationen“
    (`denkfehler`, Entscheidung 62). Die Texte für Eltern stehen im Katalog unter `bericht.ursache.*`.
- Die Elternseite öffnet sich nach einer Malaufgabe mit Faktoren von 6 bis 9 (vorläufig, Entscheidung 66).

## Hinweise zur Umsetzung

- **iOS:** Safari kann Daten einer Website löschen, die länger nicht benutzt wurde. Für Web-Apps, die auf dem
  Startbildschirm installiert sind, gilt das nach Angaben von Apple nicht. Die App sollte deshalb zur Installation
  anleiten, beim Start dauerhaften Speicher anfragen (`navigator.storage.persist()`) und regelmäßig an eine
  Sicherung als Datei erinnern. Alle drei sind gebaut (65 und 67).
- **Speicher im Browser:** IndexedDB, weil der Speicherstand mit allen Ereignissen über die Jahre wächst. Bis der
  Stand groß wird, reicht der `localStorage` (Entscheidung 66).

## Offen

- Wie die Elternseite vor dem Kind geschützt wird. Vorläufig mit einer Malaufgabe (66).
- Was genau der Bericht zeigt und in welcher Form.
