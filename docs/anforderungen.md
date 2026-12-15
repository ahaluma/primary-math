# Anforderungen an die App

Stand: 15. Dezember 2026. Die zugehörigen Entscheidungen 25 bis 28 stehen in [entscheidungen.md](entscheidungen.md).
Gebaut ist bisher nur ein Spiel zum Ausprobieren auf GitHub Pages (Entscheidungen 44 bis 48): der Knoten Zahlen
darstellen und ordnen, hochkant, ohne Profil und noch nicht installierbar. Seit Entscheidung 61 speichert es jede
Station im `localStorage` (ein Kind je Gerät) und passt die nächste Station an. Export und Import fehlen noch.

## Plattform

- Die App läuft im Browser und lässt sich auf **Android und iOS** auf dem Startbildschirm installieren
  (installierbare Web-App mit Manifest und Service Worker).
- Sie läuft nach der Installation **vollständig offline**. Alle Programmteile, Bilder und Schriften liegen auf dem Gerät.
- Bedienung **hochkant**, mit dem Daumen, siehe Abschnitt 3 im [Leitfaden](leitfaden.md#3-darstellung-einer-frage).

## Sprache

- Die App wird mehrsprachig gebaut: zuerst Deutsch, dann Englisch, danach Nepali. Das Design steht in [mehrsprachigkeit.md](mehrsprachigkeit.md).

## Speicherung

- **Alles lokal auf dem Gerät.** Kein Server, kein Konto, keine Daten verlassen das Gerät.
- Gespeichert wird der Speicherstand aus dem [Datenmodell](datenmodell.md): Kinder und ihre Ereignisse.
  Der Lernstand wird daraus nachgerechnet. Je Frage auch Form, erkannter Denkfehler, Zeit und die
  falschen Eingaben, damit das Spiel die Stationen an das Kind anpassen kann (Entscheidungen 61 und 62).
- **Sicherung und Gerätewechsel** über Export und Import als Datei im Format des Speicherstands. Beim Import wird
  alles geprüft, bevor etwas übernommen wird.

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
    (`denkfehler`, Entscheidung 62). Die Texte für Eltern fehlen noch: Bisher beschreibt `URSACHEN` jede Ursache
    nur im Code.

## Hinweise zur Umsetzung

- **iOS:** Safari kann Daten einer Website löschen, die länger nicht benutzt wurde. Für Web-Apps, die auf dem
  Startbildschirm installiert sind, gilt das nach Angaben von Apple nicht. Die App sollte deshalb zur Installation
  anleiten, beim Start dauerhaften Speicher anfragen (`navigator.storage.persist()`) und regelmäßig an eine
  Sicherung als Datei erinnern.
- **Speicher im Browser:** IndexedDB, weil der Speicherstand mit allen Ereignissen über die Jahre wächst.

## Offen

- Wie die Elternseite vor dem Kind geschützt wird.
- Was genau der Bericht zeigt und in welcher Form.
