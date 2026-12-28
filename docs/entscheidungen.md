# Entscheidungen

Jede Entscheidung steht hier mit Datum, sobald sie gefallen ist: was entschieden wurde und warum, kurz. Die Regel
selbst steht an genau einer Stelle:

- Wald, Front, Rückschritt und Lernstand: [modell.md](modell.md) und [datenmodell.md](datenmodell.md)
- alles, was ein Knoten und seine Stationen erfüllen müssen: [leitfaden.md](leitfaden.md) („§ 6“ heißt Abschnitt 6)

Eine spätere Entscheidung, die eine frühere ändert, steht bei der früheren in Klammern.

## 15. Dezember 2026

### Graph

1. **Mehrere Vorgänger erlaubt.** Gespeichert wird ein Graph ohne Kreise. Als Wald gezeichnet wird er über
   den Hauptvorgänger jeder Art.
2. **Nur UND.** Eine Stufe öffnet sich erst, wenn alle Vorgänger gekonnt sind. Kein ODER.
3. **Rückschritt Schritt für Schritt.** Erst die direkten Vorgänger, nur bei einer Lücke eine Ebene tiefer.
4. ~~Zwingende und empfohlene Kanten.~~ (Aufgehoben durch 59: Jede Kante sperrt, empfohlene gibt es nicht mehr.)
5. **So viele Stufen wie nötig.** Jede Art hat 2 bis 7 Stufen, je nach Inhalt.

### Klasse und Lernstand

6. **Die Klasse ist ein Wegweiser.** Innerhalb eines offenen Knotens entscheidet nur der Lernstand, welche
   Stufe drankommt.
7. **Neue Knoten höchstens eine Klasse voraus.** Ein Knoten öffnet, wenn seine Voraussetzungen sitzen und seine
   Startklasse höchstens eine Klasse über der des Kindes liegt.

### Wann eine Stufe gekonnt ist

8. **Station mit 10 Fragen.** Gekonnt bei mindestens 8 richtig ohne Hilfe und 9 insgesamt.
9. ~~**Auswahlfragen strenger.** Bei 2 bis 3 Knöpfen: 10 von 10 richtig, mindestens 9 ohne Hilfe.~~ (Aufgehoben durch 60: keine Auswahlfragen.)
10. ~~**An zwei verschiedenen Tagen** bestehen, jedes Mal mit neuen Fragen.~~ (Geändert durch 119: zweimal
    nacheinander, auch am selben Tag.)
11. **Nach gezeigter Lösung zählt nichts.**
12. **Nachprüfen** einer gekonnten Stufe, misslingt es, wird gezielt zurückgestuft. (Geändert durch 59: nur einmal,
    nach 30 Tagen, statt nach 7, 30 und 90 Tagen und dann alle 90 Tage.)

### Scheitern

13. **Gescheitert** ist eine Station mit weniger als 5 von 10 richtig, auch mit Hilfe. Zweimal hintereinander
    gescheitert führt zum Rückschritt.
14. ~~Prüfstation mit 5 Fragen je direktem Vorgänger.~~ (Aufgehoben durch 59: Die Vorgänger kommen als normale
    Stationen.)
15. ~~Ein Vorgänger sitzt bei 4 von 5 ohne Hilfe, bei Auswahl 5 von 5.~~ (Aufgehoben durch 59: normale Bewertung.)
16. **Sitzen alle Vorgänger**, geht es nicht weiter zurück. Die Stufe bleibt in der Front und wird mit Beispiel
    und Hilfen weiter geübt.

### Stationen

17. **Ein Modul je Aufgabenart**, die Stufen sind nur Einstellungen. → Leitfaden § 1
18. **Lösung zuerst.** Der Erzeuger wählt die Lösung und baut die Aufgabe rückwärts. → § 2
19. **Der Prüfer rechnet nach**, statt zu vergleichen. Mehrere richtige Lösungen sind möglich. → § 2
20. **Beispiel = einfachste Aufgabe der Stufe**, nie eine der 10 Fragen. → § 7
21. **10 Fragen in einem Stapel**, verschieden, jede Variante dabei. → § 2
22. **Darstellung hochkant**, eine Frage je Bildschirm. → § 3

### Datenmodell

23. **Gespeichert werden nur Kinder und Ereignisse.** Der Lernstand wird daraus nachgerechnet.
24. **Speicherstände werden beim Laden vollständig geprüft.**

### App und Speicherort

25. **Nur im Browser, alles lokal.** Kein Server, kein Konto. Alle Daten bleiben auf dem Gerät.
26. **Installierbar und offline** auf Android und iOS, als Web-App zum Installieren auf dem Startbildschirm.
27. **Elternseite** mit den Profilen der Kinder (Name, Klasse), die Profile sind bearbeitbar.
28. **Bericht für Eltern** auf der Elternseite.

Die Anforderungen im Einzelnen stehen in [anforderungen.md](anforderungen.md).

### Kindprofil

29. **Start im Profil: leicht, mittel oder stark**, Standard mittel. Das Profil legt fest, wo das Kind im Wald
    beginnt, Einzelheiten in [datenmodell.md](datenmodell.md#start). Die Stufen vom Start werden nicht nachgeprüft.
    Ein zu hoher Start wird über den Rückschritt korrigiert. (Geändert durch 59: Ein zu tiefer Start wird im Profil
    höher gestellt, nicht mehr über Sprünge.)

### Mehrsprachigkeit

30. **Mehrsprachig von Anfang an.** Module liefern Meldungen `{ id, werte }` statt fertiger Sätze, je Sprache ein
    Katalog, Deutsch als Rückfall. → § 8
31. **Zahlen, Mehrzahl und Rechenzeichen schreibt der Katalog**, nicht das Modul. → § 4
32. **Gespeichert werden nie Texte**, nur ids und Werte.
33. **Das Kind hat seine Sprache im Profil**, die Elternseite folgt dem Gerät. Code und Doku bleiben Deutsch.
34. **Sprachen: Deutsch, dann Englisch und Nepali.** (Geändert durch 59: Was nur Nepali braucht, kommt erst, wenn
    Deutsch und Englisch gut laufen.)

Einzelheiten in [mehrsprachigkeit.md](mehrsprachigkeit.md).

### Erster Knoten: Zahlen darstellen und ordnen

Wie der Knoten gebaut ist, steht in [modell.md](modell.md#erster-knoten-zahlen-darstellen-und-ordnen).

35. **Der erste Knoten ist „Zahlen darstellen und ordnen“**, mit allen fünf Stufen. Er ist eine Wurzel und
    Grundlage für fast alle anderen Arten.
36. **Ein Knoten je Datei** unter `src/knoten/`. → § 1
37. **Varianten je Stufe:** Menge, Zahlbild, Zahlenreihe, Stellenwert, Vorgänger und Nachfolger, Ordnen,
    Hunderterfeld, Nachbarzehner und -hunderter, Bündeln, Stelle ablesen, Zahlwort.
38. **Vergleichen wird als Ordnen von drei Zahlen geübt**, mit getippter Antwort. Knöpfe mit <, > und = wären leicht
    zu raten.
39. **Aufgaben locken typische Fehler hervor**: Nullen im Innern, ähnliche Zahlen beim Ordnen. → § 2
40. **Hilfebilder verraten die Lösung nicht.** → § 5
41. **Zahlen ab 10 000 mit Lücke** (340 500) wie im Schulbuch. → § 4 (Geändert durch 59: Devanagari-Ziffern
    werden vorerst nicht als Antwort angenommen.)
42. **Zahlwörter wie in der Grundschule:** zusammengeschrieben, „einhundert“, „eintausend“. → § 4
43. **Der Knoten ist mehrsprachig gebaut**, der deutsche Katalog steht in `src/sprache/de.mjs`. → § 8

### Erstes Spiel im Browser

44. **Spielbar zum Ausprobieren auf GitHub Pages.** `index.html` im Hauptordner, die Oberfläche in `app/`, dazu
    `.nojekyll`. Kein Bauschritt. Die Browser-Module laden `src/` direkt, darum nur relative Importe ohne `node:`.
45. **Erst nur der Knoten Zahlen darstellen und ordnen, Stufe frei wählbar.** Kein Profil, kein Wald und noch
    nichts gespeichert. Eine Runde ist eine Station mit 10 Fragen und endet mit der Bewertung aus `bewerteStation`.
    (Geändert durch 61 und 66: Es wird gespeichert, und es gibt Profile. Ersetzt durch 80: Die Stufe ist nicht mehr frei
    wählbar, die Abhängigkeiten aus dem Wald gelten auch in der Stufenwahl.)
46. ~~Hilfen im Spiel nach jeder falschen Antwort und über den Knopf „Hilfe“.~~ (Ersetzt durch 52 und 55.)
47. **Auch die Knöpfe der Oberfläche sind Meldungen** (`app.*` im deutschen Katalog). Die Anweisung lässt sich
    vorlesen. → § 8
48. **Noch ohne Service Worker**, damit beim Ausprobieren keine alte Fassung im Zwischenspeicher hängt. (Geändert
    durch 65: Service Worker, der zuerst das Netz fragt.)
49. **Stapel nachstellen mit `?seed=`.** Mit `?seed=123` kommt immer derselbe Stapel, um einen gemeldeten Fehler
    nachzuspielen. Anlass war ein Hänger nach der letzten Antwort einer Station.
50. **Stellenschreibweise wie im Schulbuch: 4Z 1E.** → § 4
51. **Hilfebild beim Stellenwert: Material wie im Schulbuch**, Bild `stellenmaterial`. → § 5

### Hilfen und Beispiele nach dem Konzept von eulentour-gs

Übernommen wird das **Konzept** der Hilfen und Beispiele aus eulentour-gs, kein Code. Sonst gilt weiter: nichts aus
eulentour-gs übernehmen.

52. **Drei Hilfen, dreimal abgeben:** Hilfe 1 der Weg, Hilfe 2 der erste Schritt mit Bild, dann die Lösung, und die
    Frage zählt als falsch. Knapp, ohne Lob, nur Mathematik. → § 6
53. **Beispiel als „So geht das“**, von selbst bei der ersten Frage einer Variante und über den Knopf „Beispiel“.
    → § 7 (Seit Entscheidung 78 nur noch über den Knopf.)

### Regeln für alle Knoten

54. **Was am ersten Knoten festgelegt wurde, gilt für alle Knoten und Stationen**, gesammelt im Leitfaden. Der Code
    prüft die Regeln: `pruefeDarstellung` und `pruefeHilfen`, `test/knoten.test.mjs` für jedes Modul unter
    `src/knoten/`.
55. **Hilfen kommen nur durch Fehlversuche.** Kein Knopf „Hilfe“, kein Ergebnis `loesung` mehr, auch nicht im
    Datenmodell. Eine Frage endet mit `ohne`, `mit` oder `falsch`. → § 6
56. **Erste Prüfung gegen den Leitfaden:** Befunde behoben, vor allem leere Stellenwerttafel als Hilfebild, Zahlbild
    mit 5, Vorlesen in Klasse 1, Rechenzeichen aus dem Katalog, strengere `pruefeHilfen`. Die Regeln stehen in § 2 bis § 8.
57. **Zweite Prüfung gegen den Leitfaden:** Befunde behoben, vor allem keine Lösung doppelt im Stapel, Zahlenraum beim
    Bündeln, Hilfe 2 bei „Stelle ablesen“, Plättchen antippen, feste Anweisung und Rechenzeile, Vorlese-Fassung des
    Katalogs, `hilfeTeile` als einzige Quelle für Hilfen, höchstens 90 Zeichen je Hilfe. Die Regeln stehen in § 2 bis § 7.
58. **Höchstens drei Hilfen, Hilfe 1 und 2 dürfen leer sein**, die Lösung nie. Anlass: Hilfen, die bei
    einschrittigen Aufgaben das Ergebnis verrieten. → § 6

### Vereinfachen (15. Dezember 2026)

59. **Weniger Regeln, die dasselbe steuern.** Was das Kind beim Üben erlebt, bleibt gleich. Im Einzelnen:
    - **Keine empfohlenen Kanten.** Die 17 empfohlenen Kanten sind gestrichen, es bleiben 132, und jede sperrt.
      `empfohlen`, `zwingend` und `frontSortiert` fallen weg. Die Reihenfolge darüber hinaus gibt die Klasse. Ändert 4.
    - **Keine Sprungprüfung.** Das Ereignis `sprung` fällt weg. Wo ein Kind beginnt, legt der Start im Profil fest;
      ist er zu tief, stellen die Eltern ihn höher. Ändert 29.
    - **Keine Prüfstation.** Nach zweimaligem Scheitern kommen die direkten Vorgänger als normale Stationen wieder
      dran, mit der normalen Bewertung (8 und 9 von 10, an einem Tag). Nicht gekonnt heißt zurückgestuft. Das
      Ereignis `pruefung`, `PRUEFSTATION` und `vorgaengerSitzt` fallen weg. Ändert 14 und 15.
    - **Eine Nachprüfung nach 30 Tagen**, auch sie als normale Station. Danach wird die Stufe nicht mehr nachgeprüft.
      Das Ereignis `nachpruefung` und `faelligeNachpruefungen` fallen weg, der Lernstand erkennt die fällige Station
      selbst. Eine Wiederholung, die nicht fällig ist, ändert nichts. Ändert 12.
    - **Damit gibt es nur noch zwei Ereignisse:** `station` und `klasse`. `heuteDran` liefert `wiederholen`
      (mit `grund` `rueckschritt` oder `nachpruefen`) und `ueben`. Version 1 bleibt, weil noch nichts gespeichert wird.
    - **Denkfehler sind freiwillig.** `fehler(aufgabe)` braucht ein Modul nur, wo der Fehler offensichtlich ist, und
      bei Auswahlfragen für die Knöpfe. → § 1 und § 6 (Auswahlfragen gibt es nach 60 nicht mehr.)
    - **Nepali später.** Devanagari-Ziffern, Lakh-Gruppierung und Schrift kommen erst, wenn Deutsch und Englisch gut
      laufen. Der Prüfer nimmt vorerst nur 0 bis 9. Ändert 34 und 41.
    - **Alte Entwürfe entfernt.** Plus und Minus und Zerlegen in `src/stationen.mjs` sind gelöscht, mit ihrem Test
      und `npm run stationen`. Sie werden nach dem Leitfaden neu gebaut, wenn sie drankommen.
    - **Eine Stelle zum Lesen.** Die Regeln für Knoten und Stationen stehen nur noch im Leitfaden, hier steht je
      Entscheidung eine Zeile mit Verweis.

60. **Weniger, was nur für später gebaut war.** Was das Kind erlebt, bleibt gleich.
    - **Keine Auswahlfragen.** Jede Antwort wird getippt, weil Knöpfe zum Raten einladen (so schon in 38). Die strengere
      Grenze für Auswahl, `knoepfe`, das Feld `antwortart` im Modul und im Ereignis `station` fallen weg. Ändert 9.
    - **Vorgriff fest auf eine Klasse.** Die Einstellung `vorgriff` je Kind (0 bis unbegrenzt) konnte niemand
      setzen. Es gilt `VORGRIFF = 1` in `src/hamburg.mjs`, `front(stand, klasse)` hat kein drittes Argument mehr. → Regel 5
    - **Das Modell steht einmal.** [modell.md](modell.md) ist die eine vollständige Fassung. Das Dokument
      [Aufgabenwald: Modell der Abhängigkeiten](https://claude.ai/artifact/NzvCYapVpbXuYUcZwCV6Fs) zeigt nur noch die
      Bilder und eine Kurzfassung und verweist für alles andere hierher. Die Tabellen der Arten mit ihren Kanten
      schreibt `npm run tabellen` aus dem Code, ein Test meldet, wenn sie nicht mehr passen.
61. **Das Spiel merkt sich jede Antwort und passt die nächste Station an.** Gespeichert wird auf dem Gerät
    (`localStorage`), nichts verlässt es. Je Frage: Aufgabenform (`variante`), Ergebnis, Fehlversuche, erkannte
    Denkfehler und Sekunden. Daraus:
    - **Stand:** Der Lernstand aus den gespeicherten Stationen zeigt in der Stufenwahl, welche Stufen gekonnt sind
      und wo es weitergeht. Beim ersten Start wählt das Kind seine Klasse, der Start ist `mittel`.
    - **Schwere Formen öfter:** Aus den letzten 3 Stationen der Stufe bekommt jede Form das Gewicht 1 + 2 × Anteil der
      Fragen, die nicht ohne Hilfe gingen. Jede Form kommt mindestens einmal, die übrigen Plätze nach Gewicht.
    - **Wiederkehrende Fehler gezielt:** Ist ein Denkfehler in mindestens 2 Fragen erkannt worden, ist bis zur Hälfte
      der Station eine Aufgabe dabei, die in diesen Fehler locken kann (`fallen` im Modul, bisher die vergessene
      Null bei Zahlen wie 407).
    - **Die Bewertung bleibt:** Die Anpassung ändert, was geübt wird, nicht wann eine Stufe sitzt. Damit wird auch
      die Erkennung von Denkfehlern wertvoller; sie bleibt freiwillig je Form. → § 1 und § 6 und [datenmodell.md](datenmodell.md)
    - (Die Regel für wiederkehrende Fehler ist geändert durch 62.)

### Denkfehler nach Ursache (15. Dezember 2026)

Grundlage ist die Übersicht [Typical mistakes per task type](https://claude.ai/artifact/KUgGjsWjkE5b43gmJFJ6Ys):
Die meisten Fehler in der Grundschulmathematik sind systematisch und gehen auf wenige Ursachen zurück.

62. **Die Anpassung rechnet mit Ursachen von Denkfehlern, über alle Stufen und Arten.** Ändert 61.
    - **Ursachen:** `src/ursachen.mjs` ordnet jeden erkannten Denkfehler einer Ursache zu, je Art und Variante.
      Bisher drei: Null als Platzhalter (`nullen`, `null_vergessen`, `zu_viele_nullen`), Zahlendreher
      (`vertauscht` bei Stellenwert, Zahlwort und Hunderterfeld) und um eins verzählt. Ein Fehler ohne Eintrag ist
      seine eigene Ursache und wirkt nur in seiner Art. Wer beim Stellenwert die Null vergisst, bekommt auch beim
      Bündeln und auf anderen Stufen Fallen, später auch in der schriftlichen Division.
    - **Zustand je Ursache** (`denkfehler` in `src/datenmodell.mjs`): einmal gezeigt heißt vermutet, die Station
      bleibt gleich. Zweimal heißt erkannt: bis zur Hälfte der Station lockt hinein. Danach 4 Fallen in Folge ohne
      Hilfe, an mindestens 2 Tagen, heißt überwunden: Eine Falle je Station frischt auf. Zeigt sich der Fehler
      wieder, zählt es neu. Statt der letzten 3 Stationen der Stufe zählt die ganze Geschichte des Kindes, weil
      Fehler zwischen Tagen kommen und gehen (Brown und VanLehn).
    - **Raten zählt nicht:** Braucht ein Kind weniger als 2 Sekunden je Versuch, zählen die erkannten Fehler der Frage
      nicht für die Ursache.
    - **Mehr gespeichert, Version 2:** je Frage `falle` (in welche Fehler die Aufgabe locken konnte, für das
      Überwinden) und `antworten` (die falschen Eingaben, damit sich später zeigt, welche Fehler das Spiel noch
      nicht erkennt). Ein Stand der Version 1 wird gelesen und als 2 gespeichert.
    - **Bündeln ist eine Falle** für die vergessene Null: Jede Aufgabe „12 Zehner“ lockt dazu, 12 zu schreiben.
    - **Noch nicht gebaut:** Kontrastpaare, eine Aufgabenform „Fehler finden“, die Rückkehr zur Art, in der eine
      Ursache beginnt, und das Erkennen von zählendem Rechnen an der Zeit (gebaut mit 63). → [datenmodell.md](datenmodell.md),
      Leitfaden § 1
63. **Hält sich eine Ursache, wird die Antwort stärker.** Gezählt werden die Stationen mit Fallen, nach denen die
    Ursache noch erkannt ist (`stationen` in `denkfehler`). Die Stufen folgen der Fehlerforschung (siehe die
    Übersicht bei 62):
    - **Ab 1: Kontrastpaare.** Vor jede Falle rückt eine Aufgabe derselben Form ohne Falle, bei der die falsche Regel
      noch klappt (erst 965 284, dann 408 068). Der Stapel hält dafür je Falle eine solche Aufgabe frei. So zeigt
      sich, wo die alte Regel aufhört (Conceptual Change).
    - **Ab 2: Fehler finden.** Eine Falle zeigt die falsche Antwort, die der Fehler ergibt: „Ole hat 4868
      geschrieben. Das stimmt nicht. Schreibe es richtig.“ Das Kind tippt die richtige Antwort wie sonst. Aus falschen
      Beispielen lernen Kinder nachweislich (Große und Renkl; Booth u. a.). Neu im Modul: `vormachen(aufgabe,
      fehler)`, freiwillig. Gespeichert als `vorgemacht: true`. Diese Frage zählt nicht für das Überwinden, weil der
      Fehler schon dastand.
    - **Ab 4: zurück zur Wurzel.** Jede Ursache nennt in `src/ursachen.mjs` die Stufe, auf der sie am einfachsten
      zu üben ist (Null als Platzhalter: Zahlen Stufe 4). Ist sie gekonnt, steht sie einmal in `heuteDran` unter
      `wiederholen` mit `grund` `ursache`. Sie ist eine normale Station, die nichts am Lernstand ändert.
    - **Langsam heißt noch nicht sicher.** Eine richtige Antwort ohne Hilfe, die mehr als doppelt so lange dauert
      wie der Median des Kindes auf der Stufe (ab 10 Antworten), macht die Form etwas schwerer: Gewicht
      1 + (2 × mit Hilfe oder falsch + 1 × langsam) / Fragen. Bei Klasse 1 zeigt das zählendes statt sehendes
      Erfassen (Gaidoschik); mit den Knoten für Kopfrechnen gilt dieselbe Regel für das zählende Rechnen.
    - Die Bewertung einer Station bleibt unverändert. → [datenmodell.md](datenmodell.md), Leitfaden § 1

### Abgleich mit dem Code (15. Dezember 2026)

Keine neue Entscheidung. Nach 59 wurden alle Dokumente gegen den Code geprüft und nachgezogen, dazu das Dokument
[Aufgabenwald: Modell der Abhängigkeiten](https://claude.ai/artifact/NzvCYapVpbXuYUcZwCV6Fs). Festgehalten, was
noch nicht gebaut ist: Die Auswahl in der Front (lange nicht dran, wackelt, jede fünfte Station eine Wiederholung)
ist geplant, `heuteDran` liefert die Front bisher ohne Reihenfolge. Mehrzahl schreibt der deutsche Katalog von Hand.

### Dokumente nach 63 abgeglichen (15. Dezember 2026)

Keine neue Entscheidung. Modell (neue Regel 9 „Anpassung“ und Kurzfassung), Leitfaden (typische Fehler je Art,
Prüfliste), Anforderungen (Bericht mit Denkfehlern), README und das Dokument
[Aufgabenwald: Modell der Abhängigkeiten](https://claude.ai/artifact/NzvCYapVpbXuYUcZwCV6Fs) (Abschnitt „Anpassung
an das Kind“) beschreiben jetzt die Anpassung aus 61 bis 63.

### Code an die Dokumente angeglichen (15. Dezember 2026)

64. **Regel 4 ist gebaut: Die Front hat eine Reihenfolge, etwa jede fünfte Station frischt auf.** `heuteDran`
    sortiert `ueben`: zuerst Stufen, die wackeln (mit Hilfen oder zuletzt nicht gekonnt), dann die Arten, die am
    längsten nicht dran waren. Sind seit der letzten Station auf einer schon gekonnten Stufe 4 Stationen vergangen
    (`WIEDERHOLEN_NACH`) und steht sonst nichts unter `wiederholen`, kommt die gekonnte Stufe der Art, die am
    längsten nicht dran war, mit `grund` `auffrischen`. → Modell Regel 4, [datenmodell.md](datenmodell.md)
65. **Installierbar und offline (Plattform, 26), mit Service Worker.** Ändert 48. `manifest.webmanifest` und
    `sw.js` im Hauptordner. Der Service Worker fragt zuerst das Netz und nimmt nur ohne Netz den Zwischenspeicher,
    damit beim Ausprobieren keine alte Fassung hängen bleibt, wie 48 es wollte. Beim Start fragt die App nach
    dauerhaftem Speicher (`navigator.storage.persist()`). Als Symbol dient das Logo mit Frau Eule an der Tafel. Ein
    Test prüft, dass jede Datei aus `app/` und `src/` in der Liste von `sw.js` steht.
66. **Elternseite mit Profilen, Sicherung und Bericht (27, 28).** Ändert 45: Es gibt jetzt Profile.
    - Beim ersten Start legt man ein Kind an (Vorname, Klasse, Start). Bei mehreren Kindern fragt die App „Wer
      spielt?“, das aktive Kind steht unter `primary-math-kind`.
    - „Für Eltern“ öffnet sich nach einer Malaufgabe mit Faktoren von 6 bis 9. Das ist die vorläufige Antwort auf
      die offene Frage, wie die Elternseite vor dem Kind geschützt wird: Es hält jüngere Kinder ab und braucht
      kein Passwort, das man vergessen kann.
    - Profile lassen sich anlegen, bearbeiten und löschen. Eine neue Klasse wird als Ereignis `klasse` gespeichert,
      der Name ändert nur das Profil. Löschen entfernt das Kind mit allen Stationen.
    - Sicherung: „Als Datei speichern“ schreibt den Speicherstand als `primary-math-JJJJ-MM-TT.json`, „Aus Datei
      laden“ prüft die Datei ganz und ersetzt erst dann alles auf dem Gerät.
    - Der Bericht (`src/bericht.mjs`) zeigt Klassenstand, Richtklasse je Leitidee, was als Nächstes dran ist (aus
      `heuteDran`), wo das Kind hängt und die Denkfehler nach Ursache in Worten für Eltern, mit Zustand.
    - Gespeichert wird weiter im `localStorage`, nicht in IndexedDB. Ein Stand mit 1 000 Stationen ist etwa
      1 MB groß, der Browser erlaubt rund 5 MB. Der Wechsel kommt, wenn der Stand in die Nähe davon wächst.
    → [anforderungen.md](anforderungen.md), [datenmodell.md](datenmodell.md)
67. **Anleitung zum Installieren und Erinnerung an die Sicherung** (Hinweise zur Umsetzung in den Anforderungen).
    - Die Elternseite zeigt unten „Auf den Startbildschirm“, solange die App nicht installiert ist: Bietet der
      Browser das Installieren an (Chrome, Edge, Android), einen Knopf; auf iPhone und iPad den Weg über Teilen in
      Safari; sonst den Weg über das Menü des Browsers (`wieInstallieren`). Dazu warum: offline und auf iOS kein
      Löschen durch den Browser.
    - Erinnerung an die Sicherung, wenn seit der letzten Sicherung 10 neue Stationen dazukamen und 7 Tage vergangen
      sind (`ERINNERN`), ohne jede Sicherung nach 10 Stationen. Dann steht oben auf der Elternseite ein Hinweis mit
      Knopf, und der Link im Spiel heißt „Für Eltern: Sicherung fällig“. Laden aus einer Datei zählt als Sicherung.
      Wann zuletzt gesichert wurde, steht unter `primary-math-sicherung`, nicht im Speicherstand.
    → [anforderungen.md](anforderungen.md), [datenmodell.md](datenmodell.md)

### Karte des Lernstands (15. Dezember 2026)

68. **Eine Karte zeigt alle Aufgabenarten als Punkte und Linien.** Erreichbar über „Meine Karte“ in der Stufenwahl.
    - Jede der 41 Arten ist ein Punkt, ohne Beschriftung. Drei Aussehen: **gekonnt** (alle Stufen sitzen, grün mit
      Haken), **offen** (eine Stufe sitzt schon oder die erste Stufe steht in der Front, blau mit Schein) und
      **noch zu** (grau, hohl). Oben steht, wie viele es von jedem sind.
    - Linien zeigen nur, was einen Knoten öffnet: die Kanten auf Stufe 1, 41 Linien statt 89. Kanten auf höhere
      Stufen stehen im Fenster. Eine Linie ist grün, wenn die Voraussetzung gekonnt ist.
    - Geordnet nach Klasse (Klasse der ersten Stufe), Klasse 1 oben. In einer Klasse stehen die Arten in Reihen nach
      der Tiefe, damit Linien nach unten führen; innerhalb einer Reihe nah bei ihren Nachbarn. Die Lage ist für alle
      Kinder gleich (`lage` in `src/karte.mjs`), damit ein Kind seine Karte wiedererkennt.
    - Ein Tipp auf einen Punkt öffnet ein kleines Fenster: Name, Leitidee, gekonnte von allen Stufen, die nächste
      Stufe mit Klasse, ob sie jetzt geübt werden kann, sonst was erst sitzen muss (direkte Voraussetzungen) und ab
      welcher Klasse ein Knoten aufgeht (Regel 5). Bei offenen Knoten mit Modul der Knopf „Spielen“, sonst „Diese
      Aufgaben kommen bald“. Bisher hat nur Zahlen darstellen und ordnen ein Modul.
    - Alles wird aus dem Lernstand nachgerechnet, gespeichert wird nichts Neues.
    → [modell.md](modell.md#karte)

### Zweiter Knoten: Zerlegen und Ergänzen (15. Dezember 2026)

69. **Zerlegen und Ergänzen ist der zweite Knoten, gebaut nach dem Leitfaden und im Spiel wählbar.** Er kommt
    direkt nach Zahlen und vor Plus und Minus im Kopf, liegt also auf dem Weg, den fast jedes Kind geht.
    - Jede Aufgabe ist „ganz = teil + Lösung“: bis 20 als Zerlegung (7 = 3 + ☐), sonst als Ergänzung bis zum
      nächsten Zehner, Hunderter oder zur Stufenzahl (35 + ☐ = 100, 643 + ☐ = 1000, 64 000 + ☐ = 100 000). Zwei
      Varianten je Stufe. Ergänzt wird in Schritten wie im Schulbuch, Hilfe 2 zeigt die Schritte.
    - Hilfebilder bis 20 im Zehner- und Zwanzigerfeld (fehlender Teil rot, `dazu`), bis 100 Rechenstrich und
      Hunderterfeld, darüber keins.
    - Denkfehler: jede Stelle zu 10 ergänzt (37 → 73), Null weggelassen, eins daneben, zusammengezählt, das Ganze
      geschrieben. Die ersten beiden sind Fallen mit „Fehler finden“.
    - Neue Ursache `stellen_einzeln` mit Wurzel Zerlegen Stufe 3, weil derselbe Fehler später beim Abziehen und
      schriftlichen Subtrahieren wiederkommt. Sie steht auch im Bericht für Eltern.
    - Im Spiel: `src/module.mjs` nennt alle spielbaren Arten. Die Stufenwahl zeigt sie als Reiter, die Karte zeigt
      bei ihnen „Spielen“ und öffnet deren Stufenwahl. Ein „So geht das“ kommt je Art, Stufe und Variante.
    → [modell.md](modell.md#zweiter-knoten-zerlegen-und-ergänzen), [leitfaden.md](leitfaden.md)

70. **Zerlegen und Ergänzen nach Prüfung gegen den Leitfaden nachgebessert** (15. Dezember 2026). Eine Prüfung
    fand sechs Stellen, an denen der Knoten den Leitfaden noch nicht erfüllte. Alle sind behoben:
    - Hilfe 2 in einem Schritt nennt ab den Zehnern die Stelle: „Bei den Zehnern steht 9. Bis 10Z fehlt 1Z.
      1Z = ?“. Vorher fragte sie „Wie viele fehlen bis 10?“, und das Kind schrieb 1 statt 10 (auch 6 statt 60 bei
      40 + ☐ = 100).
    - Der Satz zu „jede Stelle zu 10“ heißt jetzt „Die letzte Ziffer, die keine 0 ist, ergänzt du zu 10, die Ziffern
      davor zu 9.“ Er stimmt so auch bei 73 000 + ☐ = 100 000.
    - „Eins daneben“ erkennt der Knoten nur noch, wo das Kind zählt (Zerlegen, zur 10, zum Zehner). Bei
      8500 + ☐ = 10 000 ist 1499 kein Zählfehler. Der Satz beginnt nicht mehr mit „Fast!“, weil Hilfen nicht loben.
    - Ab 10 000 hat die Hälfte der Lösungen eine Null im Innern (6050, 30 500), wie es Abschnitt 2 verlangt.
    - Neues Hilfebild `sprungstrich` ab 100: der Rechenstrich ohne Einteilung, wie im Schulbuch, mit einem Bogen je
      Schritt aus Hilfe 2. Beschriftet sind nur Teil und Ziel, die Bögen tragen keine Zahl. Grenze 100 000. Der
      Rechenstrich mit Einerstrichen bleibt bis 100. `pruefeDarstellung` erlaubt in `beschriftet` eine Zahl, die
      schon in der Rechenzeile steht, auch wenn sie gleich der Lösung ist (5000 + ☐ = 10 000).
    - Das Beispiel für „Zerlegen bis 20“ geht über die 10: 11 = 9 + ☐ statt 13 = 10 + ☐.
    - Die Varianten überschneiden sich nicht mehr: „zum Zehner“ geht bis 90, „zum Hunderter“ bis 900. Die 100 und
      die 1000 haben ihre eigene Variante.
    - Bleibt bewusst: Die Lösung lautet „50 = 48 + 2“, nicht „48 + 2 = 50“, weil sie mit der Zahl der Lösung enden
      muss (Leitfaden Abschnitt 6).
    → [modell.md](modell.md#zweiter-knoten-zerlegen-und-ergänzen), [leitfaden.md](leitfaden.md#5-bilder-material-wie-im-schulbuch)

### Dritter Knoten: Plus und Minus im Kopf (15. Dezember 2026)

71. **Plus und Minus im Kopf ist der dritte Knoten, gebaut nach dem Leitfaden und im Spiel wählbar.** Er hängt an
    Zerlegen und Ergänzen und ist Vorgänger von sehr vielen Arten (Einmaleins, Zahlenmauern, Platzhalter, Geld).
    - Sieben Stufen wie im Wald. Eine Variante ist ein Rechenweg: bis 10 im Zehnerfeld legen, erst die Einer
      (13 + 4, 34 + 5), erst die Zehner (34 + 20), Übergang in zwei Schritten über die größte Stufenzahl dazwischen
      (8 + 5, 47 + 8, 397 + 5, 39 700 + 600) und Analogie (80 + 50 wie 8 + 5, 45 000 + 8000 wie 45 + 8). Plus und
      Minus des Übergangs sind eigene Varianten, damit die Anpassung das schwerere Minus öfter bringen kann.
    - Hilfe 2 fragt nach der Zahl, nicht nach der Ziffer („4Z + 3Z = 7Z. 7Z = ?“), wie Entscheidung 70 verlangt.
      Die Lösung zeigt den kurzen Rechenweg und endet mit dem Ergebnis: „47 + 3 + 5 = 55“.
    - Hilfebilder: Zehner-, Zwanziger- und Hunderterfeld bekommen `weg` für weggenommene Punkte (blass,
      durchgestrichen), das Hunderterfeld auch `dazu`. Der `sprungstrich` kann nach links springen (Minus).
      Analogieaufgaben haben kein Hilfebild. Im Browser geprüft.
    - Denkfehler: Übertrag vergessen (47 + 8 → 45), kleine Ziffer von der großen (53 − 8 → 55), Stellen vermischt
      (34 + 5 → 84), Null weggelassen (397 + 5 → 42), Rechenzeichen vertauscht, eins daneben nur bis 20. Die ersten
      vier sind Fallen mit „Fehler finden“.
    - Neue Ursachen `uebertrag` und `kleiner_von_groesser` mit Wurzel Plus und Minus Stufe 5, weil sie beim
      halbschriftlichen und schriftlichen Rechnen wiederkommen. Beide stehen im Bericht für Eltern.
    - Die Anweisung heißt „Rechne im Kopf.“, ohne Bild in der Frage.
    → [modell.md](modell.md#dritter-knoten-plus-und-minus-im-kopf), [leitfaden.md](leitfaden.md#5-bilder-material-wie-im-schulbuch)

72. **Plus und Minus im Kopf nach Prüfung gegen den Leitfaden nachgebessert** (15. Dezember 2026). Eine Prüfung
    fand fünf Stellen, alle sind behoben:
    - Die Ursachen `uebertrag` und `kleiner_von_groesser` haben ihre Wurzel in Stufe 3 statt 5. Erkannt werden sie
      schon bis 20 (8 + 8 → 6, 13 − 8 → 15). Mit Wurzel 5 hätte ein Kind in Klasse 1, bei dem sich der Fehler hält,
      die Wiederholung der Wurzel nie bekommen, weil sie nur für eine schon erreichte Stufe kommt.
    - + 1 und − 1 (bei den Zehnern + 10) kommen nur noch, wo keine andere Zahl passt. Vorher war es etwa jede dritte
      Aufgabe in Stufe 1, 2 und 4, etwa 19 − 1, 15 − 1, 16 − 1 und 17 − 1 in einem Stapel.
    - Analogieaufgaben bis 999 haben ein Hilfebild: Stellenmaterial ohne Bündeln, die erste Zahl blau, was dazukommt
      rot, was weggeht durchgestrichen (8 und 5 Zehnerstangen bei 80 + 50). Darüber bleibt es ohne Hilfebild.
    - Stufe 4 heißt im Wald „bis 100 ohne Übergang, Analogieaufgaben“ und hat jetzt die Variante Analogie
      (30 + 40 wie 3 + 4, Beispiel 30 + 20). `zehner` hat dafür immer Einer (34 + 20), damit sich die Varianten nicht
      überschneiden. Gewählt, damit der Code zum Namen der Stufe passt, statt die Stufe umzubenennen.
    - „Stellen vermischt“ ist erst ab Stufe 4 eine Falle. Bis 20 wird der Fehler weiter erkannt, aber „Fehler
      finden“ zeigt nicht 11 + 6 = 71.
    → [modell.md](modell.md#dritter-knoten-plus-und-minus-im-kopf), [leitfaden.md](leitfaden.md#2-aufgaben)

### Vierter Knoten: Tausch-, Umkehr-, Nachbaraufgaben (15. Dezember 2026)

73. **Tausch-, Umkehr-, Nachbaraufgaben ist der vierte Knoten, gebaut nach dem Leitfaden und im Spiel wählbar.**
    Er hängt an Plus und Minus im Kopf (S2 und S4) und ist Vorgänger der Gleichungen mit Platzhaltern. Gewählt, weil
    er in Klasse 1 liegt und direkt nach Plus und Minus kommt; das README nannte ihn als nächsten.
    - Zwei Stufen wie im Wald, bis 20 und bis 100, je drei Varianten: Tausch (2 + 9 = 9 + ☐), Umkehr (Karte
      8 + 5 = 13, dann 13 − 5 = ☐) und Nachbar (Karte 6 + 6 = 12, dann 6 + 7 = ☐; bis 100 die Hilfsaufgabe mit
      glattem Zehner, Karte 47 + 20 = 67, dann 47 + 19 = ☐).
    - Neues Bild `rechenkarte`: die bekannte Aufgabe mit Ergebnis, in der Frage über der Rechenzeile. Die Rechenzeile
      allein fasst nur 7 Teile, für zwei Aufgaben reicht das nicht. Grenze 1 000 000, größte Zahl die größte der Karte.
    - Die Rechenzeile der Tauschaufgabe ist „2 + 9 = 9 + ☐“. So prüft der Prüfer die Beziehung selbst, und das
      Gleichheitszeichen heißt „gleich viel“. Anweisung „Ergänze die Tauschaufgabe.“, sonst „Rechne mit der
      Umkehraufgabe.“ und „Rechne mit der Nachbaraufgabe.“, beide Verben stehen schon in der Liste.
    - Nur Aufgaben, bei denen die Beziehung hilft: Tausch mit der kleinen Zahl zuerst (bis 100 Einer oder ein glatter
      Zehner, 6 + 47, 30 + 46; deshalb ist die Lösung dort nie zweistellig mit Einern), Umkehr bis 20 immer
      über die 10 und bis 100 mit Übergang, Nachbar um Kernaufgaben ab 10 (5 + 5, 10 + 6, 12 − 6), keine 10 in der
      Zeile, keine zwei gleichen Zahlen, bis 100 keine + 11. Nachbaraufgaben sind immer um 1 anders als die Karte;
      das ist ihr Kniff und keine Ausnahme von Entscheidung 72. Eine Umkehraufgabe und ihre Gegenrichtung kommen nicht
      im selben Stapel (`text` ist die Zahlenfamilie).
    - Hilfebilder mit Hilfe 2: Zwanzigerfeld bis 20, Hunderterfeld bis 100, bei der Hilfsaufgabe der Rechenstrich mit
      zwei Sprüngen (+ 20, dann − 1). Dafür springt der `sprungstrich` jetzt je Schritt in dessen Richtung; vorher
      gingen alle Schritte nach links, sobald einer negativ war. Nur im Code geprüft, nicht im Browser (berichtigt mit
      Entscheidung 74, die die Zeichnung im Browser geprüft und verbessert hat).
    - Denkfehler: Gleichheitszeichen als „rechne aus“ (2 + 9 = 9 + 11), abgeschrieben, die Zahl, die weggeht
      (13 − 5 → 5), Rechenzeichen, Ergebnis der Karte übernommen (6 + 7 → 12) und falsche Richtung (15 − 9 → 4).
      Fallen sind nur das Gleichheitszeichen (jede Tauschaufgabe) und die falsche Richtung beim Minus mit geänderter
      zweiter Zahl, weil Kinder dort genau diesen Fehler machen. Beim Plus schreibt niemand 6 + 7 = 11.
    - Neue Ursachen `gleichheitszeichen` und `ausgleich_richtung` mit Wurzel in Stufe 1 dieses Knotens. Sie kommen bei
      den Gleichungen mit Platzhaltern (3 + ☐ = 8 → 11) und den Hilfsaufgaben im halbschriftlichen Rechnen wieder.
      Beide stehen im Bericht für Eltern.
    → [modell.md](modell.md#vierter-knoten-tausch--umkehr--nachbaraufgaben), [leitfaden.md](leitfaden.md#5-bilder-material-wie-im-schulbuch)

### Tausch-, Umkehr-, Nachbaraufgaben nach Prüfung gegen den Leitfaden nachgebessert (15. Dezember 2026)

74. **Die Prüfung von Entscheidung 73 gegen Modell und Leitfaden fand sechs Punkte, alle sind behoben.**
    - **Sprungstrich:** Bei 47 + 20 − 1 kreuzte der Bogen für − 1 den für + 20 und war fast halb so breit, ohne
      Pfeilspitze war die Richtung nicht zu sehen. Jetzt hat jeder Bogen eine Pfeilspitze, ein Schritt gegen die
      Richtung des ersten springt unter dem Strich, ein Schritt von 1 ist schmal und flach. Eine beschriftete Zahl am
      Rand steht nach innen, 347 ganz rechts wurde abgeschnitten. Im Browser geprüft (Chromium, alle vier Fälle
      47 ± 19/21 und 63 ± 19/21, dazu Plus und Minus 347 − 120).
    - **Entscheidung 73** sagte „Im Browser geprüft“, geprüft war nur der Code. Dort berichtigt.
    - **Tausch bis 100:** In etwa 31 % der Aufgaben stand die größere Zahl zuerst (70 + 28 = 28 + ☐), gegen die Regel
      „kleine Zahl zuerst“. Jetzt ist die andere Zahl immer größer; glatte Zehner als Lösung nur 20 bis 40, darüber
      gäbe es keine größere Zahl mit Einern im Zahlenraum.
    - **Nachbar bis 20 nur über die 10:** 19 − 9, 18 − 8, 4 + 5 und 5 + 4 rechnet man ohne Karte (Leitfaden
      Abschnitt 2). Die Lösung ist beim Plus über 10, beim Minus unter 10, nie genau 10.
    - **Hilfebild Nachbar bis 20:** Statt nur 6 + 7 im Zwanzigerfeld zeigt es die Karte und kreist den einen Punkt ein,
      der anders ist (`eins`): bei 6 + 7 den siebten roten, bei 6 + 5 den sechsten roten, durchgestrichen, bei 15 − 9
      den Punkt, der jetzt bleibt.
    - **Anweisung:** „Rechne mit der Umkehraufgabe.“ und „Rechne mit der Nachbaraufgabe.“ verwendeten die Begriffe
      verkehrt herum, denn die Zeile ist die Umkehr- oder Nachbaraufgabe und die Karte die bekannte Aufgabe. Beide
      heißen jetzt „Rechne mit der Karte.“.
    → [modell.md](modell.md#vierter-knoten-tausch--umkehr--nachbaraufgaben), [leitfaden.md](leitfaden.md#5-bilder-material-wie-im-schulbuch)

### Fünfter Knoten: Gleichungen mit Platzhaltern (15. Dezember 2026)

75. **Gleichungen mit Platzhaltern ist der fünfte Knoten, gebaut nach dem Leitfaden und im Spiel wählbar.**
    Gewählt, weil er der direkte Nachfolger der Tausch-, Umkehr-, Nachbaraufgaben ist, in Klasse 1 beginnt und das
    README ihn als nächsten nannte. Seine Stufe 1 öffnet sich, sobald Beziehungen Stufe 1 sitzt.
    - Vier Stufen wie im Wald, je drei Varianten. Eine Variante ist die Stelle der Lücke, weil sie den Rechenweg
      vorgibt: bis 20 und bis 100 3 + ☐ = 8 (auch ☐ + 5 = 8), 12 − ☐ = 5 und ☐ − 7 = 25; in Klasse 3 6 · ☐ = 42,
      ☐ : 6 = 7 und 42 : ☐ = 7; in Klasse 4 zwei Schritte 3 · ☐ + 5 = 26, 3 · ☐ − 4 = 17 und ☐ : 3 + 5 = 12.
    - Die Lücke steht immer links vom Gleichheitszeichen, das Ergebnis ist immer da. Anweisung für alle Varianten
      „Ergänze die fehlende Zahl.“, ohne Bild in der Frage.
    - Rechenwege: Lücke im Plus und hinter dem Minus durch Ergänzen, über den Zehner in zwei Schritten („Von 47 bis
      50 sind 3. Von 50 bis 63 sind 13. 3 + 13 = ?“); Lücke vor dem Minus rückwärts mit Plus; Mal und Geteilt mit der
      Umkehraufgabe; zwei Schritte rückwärts in umgekehrter Reihenfolge („26 − 5 = 21. Dann 21 : 3 = ?“).
    - Nur Aufgaben, die den Kniff zeigen: bis 20 keine 10 in der Zeile, keine + 1, keine zwei gleichen Zahlen; bis 100
      immer über den Zehner (47 + ☐ = 63, nicht 43 + ☐ = 68), ☐ − b nur mit einstelliger Zahl über den Zehner, wie
      Plus und Minus Stufe 5 es verlangt; Mal und Geteilt ohne mal 1, mal 10 und Quadratzahlen.
    - Hilfebilder mit Hilfe 2: bis 20 Zehner- oder Zwanzigerfeld (die Zahl, von der aus ergänzt wird, blau, beim
      Zurücklegen das Weggenommene rot dazu), bis 100 der Rechenstrich mit Sprüngen bis zum Zehner und weiter,
      beschriftet nur die Zahlen der Zeile. Mal und Geteilt bekommen erst mit dem Punktefeld ein Hilfebild (Knoten
      Kleines Einmaleins). Im Browser geprüft (Chromium, 390 × 844: Stufen 1, 2 und 4, Beispiel und Hilfe 2).
    - Denkfehler: Gleichheitszeichen als „rechne aus“ (3 + ☐ = 8 → 11), Stelle für Stelle klein von groß beim
      Ergänzen (47 + ☐ = 63 → 24), Übertrag vergessen (☐ − 7 = 25 → 22), mit dem Zeichen der Zeile statt rückwärts
      gerechnet (☐ − 4 = 9 → 5, ☐ : 2 = 8 → 4), Minus statt Geteilt (6 · ☐ = 42 → 36), nur den ersten Schritt
      gerechnet (3 · ☐ + 5 = 26 → 21), rückwärts das Zeichen nicht umgedreht, eins daneben nur bis 20. Fallen nur, wo
      die falsche Antwort im Zahlenraum der Stufe liegt.
    - Keine neue Ursache: `gleichheitszeichen`, `kleiner_von_groesser`, `uebertrag` und `um_eins` gibt es schon, der
      Rest wirkt nur in dieser Art.
    → [modell.md](modell.md#fünfter-knoten-gleichungen-mit-platzhaltern), [datenmodell.md](datenmodell.md#ursachen-von-denkfehlern-entscheidung-62)

### Gleichungen mit Platzhaltern nach Prüfung nachgebessert (16. Dezember 2026)

76. **Gleichungen mit Platzhaltern nach der Prüfung gegen Leitfaden, Modell und die Übersicht typischer Fehler
    nachgebessert.** Ändert Entscheidung 75 in sechs Punkten:
    - **Rechnen auf beiden Seiten.** Neue Variante `gleich` in Stufe 1 und 2: 8 + 4 = ☐ + 5, auch ☐ + 5 = 8 + 4. Erst
      war die Lücke immer links und rechts stand nur eine Zahl, so konnte der typische Fehler „Ergebnis der linken
      Seite in die Lücke“ (→ 12) aus der Übersicht nie vorkommen. Er ist jetzt erkennbar, mit Falle und „Fehler
      finden“, Ursache `gleichheitszeichen`, ebenso „mit allen Zahlen gerechnet“ (→ 17). Rechts steht nie eine Zahl
      von links (sonst wäre es eine Tauschaufgabe), bis 100 ist sie ein Zehner (26 + 15 = ☐ + 30). Hilfebild: die
      Seite ohne Lücke im Zehner-, Zwanziger- oder Hunderterfeld.
    - **Beispiel nie gespiegelt im Stapel.** ☐ · 2 = 6 kam neben dem Beispiel 2 · ☐ = 6 vor. `text` zählt jetzt
      ☐ + 3 = 8 und 3 + ☐ = 8 als dieselbe Frage, so auch beim Mal.
    - **Stufen 3 und 4 bleiben im Einmaleins.** Stufe 3 brauchte Zahlen bis 1000, ging aber nie über 72, Stufe 4 hatte
      die Grenze 1000 und ging bis 128, mit mal 10 bis mal 12. Jetzt haben beide die Grenze 100, Stufe 4 nimmt nur
      Faktoren 2 bis 9, und die Kante Zahlen S4 → Platzhalter S3 ist gestrichen (131 Kanten statt 132).
    - **Punktefeld als Hilfebild für Mal und Geteilt** (Stufen 3 und 4), früher als geplant: die Mal-Aufgabe, mit der
      man rückwärts rechnet, als Reihen zu je gleich vielen Punkten (6 · ☐ = 42: 6 Reihen zu 7), mit der Lücke der
      Kraft der Fünf. Neuer Bildtyp `punktefeld` bis 100.
    - **Stufe 1 bleibt beim Ergänzen.** Hilfe 2 ohne Zehnerübergang hieß „8 − 3 = ?“, obwohl Hilfe 1 „Ergänze“ sagt.
      Jetzt: „Zähle von 3 weiter bis 8. Wie viele Schritte sind das?“, Lösung „Von 3 bis 8 sind es 5.“. Im Feld ist der
      Punkt eingekreist, bis zu dem ergänzt wird (`ziel`).
    - **Wortlaut.** Bei 42 : ☐ = 7 → 35 heißt der Satz „Hier rechnest du mit Geteilt, nicht mit Minus.“ (nicht
      „Rückwärts …“), die Lösung beim Ergänzen über den Zehner „Von 47 bis 63: 3 + 13 = 16“.
    - Im Browser geprüft (Chromium, 390 × 844): alle vier Stufen bis Hilfe 2 mit Hilfebild.
    → [modell.md](modell.md#fünfter-knoten-gleichungen-mit-platzhaltern), [leitfaden.md](leitfaden.md#5-bilder-material-wie-im-schulbuch)

### Sechster Knoten: Verdoppeln und Halbieren (16. Dezember 2026)

77. **Verdoppeln und Halbieren ist der sechste Knoten, gebaut nach dem Leitfaden und im Spiel wählbar.** Gewählt,
    weil er in Klasse 1 beginnt, seine Stufe 1 nur Zahlen bis 20 braucht (schon gebaut), er vor „Gerade, ungerade,
    Teiler“ steht und das README ihn als ersten der nächsten nannte.
    - Drei Stufen wie im Wald (bis 20, bis 100, bis 1000), je zwei Varianten: `verdoppeln` und `halbieren`. Zeile in
      der Pfeilschreibweise des Schulbuchs, 7 → ☐; die Anweisung „Verdopple die Zahl.“ oder „Halbiere die Zahl.“ sagt,
      was der Pfeil tut. Die Verben „Verdopple“ und „Halbiere“ kommen dafür in `DARSTELLUNG.verben`.
    - Nur Aufgaben, die den Kniff zeigen: bis 20 keine 1 + 1 und keine 10 + 10; bis 100 verdoppeln nur mit 5 bis 9
      Einern (immer ein Übertrag, 36 statt 23), halbieren nur mit ungeraden Zehnern (74, 70 statt 48, wie der Wald
      „auch ungerade Zehner“ verlangt); bis 1000 verdoppeln 101 bis 499 mit Übertrag, halbieren mit ungeraden
      Hundertern (540, 700). Ab Stufe 2 kommen eine Aufgabe und ihre Umkehrung nicht in denselben Stapel (36 und 72),
      bis 20 schon: Dort gibt es nur acht Verdopplungen, und das Schulbuch stellt sie zusammen.
    - Rechenwege: bis 20 die Kraft der Fünf (7 + 7: 5 + 5 = 10 und 2 + 2 = 4) und über die 10 halbiert (14 = 10 + 4:
      5 + 2); ab 100 Stelle für Stelle verdoppelt (36 = 30 + 6: 60 + 12) und in gerade Zehner oder Hunderter und
      den Rest zerlegt halbiert (74 = 60 + 14: 30 + 7). Hilfe 2 rechnet mit dem Weg aus Hilfe 1 und fragt nach der Zahl.
    - Hilfebilder mit Hilfe 2: bis 20 die Doppelreihe als Punktefeld (2 Reihen zu 7, die Lücke nach 5), ab 100
      Stellenmaterial: beim Verdoppeln jede Stelle in Blau und daneben noch einmal in Rot, beim Halbieren die Zahl
      entbündelt (74 als 6 Stangen und 14 Punkte). Kein neuer Bildtyp.
    - Denkfehler aus der Übersicht: Ziffern einzeln verdoppelt ohne Übertrag (36 → 62, Ursache `uebertrag`), nur eine
      Stelle verdoppelt (36 → 66 oder 42), nebeneinander geschrieben (36 → 612, nur erkannt, liegt über dem
      Zahlenraum), ungerade Zehner einzeln halbiert (70 → 30 oder 40, 74 → 32). Dazu verwechselt (14 halbiert → 28)
      und eins daneben bis 20 (`um_eins`). Ab Stufe 2 lockt jede Aufgabe in einen dieser Fehler.
    - Im Spiel zwei Kleinigkeiten für alle Knoten: Eine Rechnung in einer Hilfe bricht nicht mehr mitten im Ausdruck
      um („40 + 7 =“ und darunter „?“), und das Punktefeld hat die Lücke nach 5 Spalten jetzt wirklich (der Rand am
      Punkt wirkte in der Rasterspalte nicht). Stellenmaterial hält Gruppen derselben Stelle zusammen.
    - Im Browser geprüft (Chromium, 390 × 844): alle drei Stufen, beide Beispiele je Stufe und Hilfe 2 mit Hilfebild
      bei beiden Varianten.
    → [modell.md](modell.md#sechster-knoten-verdoppeln-und-halbieren), [datenmodell.md](datenmodell.md#ursachen-von-denkfehlern-entscheidung-62)

### Beispiel nur auf Knopfdruck (16. Dezember 2026)

78. **Das Beispiel „So geht das“ kommt nicht mehr von selbst, nur über den Knopf „Beispiel“.** Bisher erschien es
    vor der ersten Frage jeder neuen Variante und wurde in Klasse 1 vorgelesen. Das bremste Kinder, die die Aufgabe
    schon können. Jetzt steht die Frage sofort da; wer das Beispiel braucht, drückt „👀 Beispiel“ unter der
    Rechenzeile. Die Seite selbst bleibt wie in Entscheidung 53 und wird in Klasse 1 beim Öffnen vorgelesen.
    - Der Knopf heißt weiter „Beispiel“, nicht „Hilfe“: Hilfe 1 und Hilfe 2 kommen nach Fehlversuchen
      (Entscheidung 55), ein Knopf „Hilfe“ würde damit verwechselt.
    - In Klasse 1 wird beim ersten Erscheinen einer Frage weiter die Anweisung vorgelesen.
    → [leitfaden.md](leitfaden.md#7-beispiel-so-geht-das)

### Zählaufgaben zählen auch in der Hilfe (16. Dezember 2026)

79. **Eine Hilfe benutzt nur, was das Kind auf dieser Stufe schon kann. Bei Zählaufgaben heißt das: weiterzählen,
    nicht rechnen.** Anlass: Beim Zahlbild mit 6 Punkten stand in der Hilfe und im Beispiel „5 + 1 = 6“. Wer gerade
    zählen lernt, kennt das Plus vielleicht noch nicht, und die Hilfe war schwerer als die Aufgabe. Ursache war nicht
    die Pflicht zur Hilfe (Hilfe 1 und 2 dürfen schon leer sein, Entscheidung 58), sondern die Form „Rechenweg“ mit
    „?“ am Ende, die jede Aufgabe in eine Rechnung drängte.
    - Zahlen Stufe 1: Das Zahlbild zählt von der vollen Reihe aus weiter („Oben ist die Reihe voll, das sind 5.
      Zähle unten weiter: 5, ?“, Lösung „Oben 5, unten weiter: 6“), bis 4 zählt es oben einzeln, bei 1 bleibt Hilfe 2
      leer. Die Plättchen zählen Reihe für Reihe („1, 2, ?“), die Zahlenreihe sagt „Um 1 größer ist ?“ wie Hilfe 1
      statt + 1 oder − 1. Die Prüfung von Hilfe 2 („endet mit ?“) und der Lösung („endet mit dem Ergebnis“)
      bleibt, sie passt auch zum Zählen.
    - Im Beispiel steht „So geht's:“ statt „So rechnest du:“, wenn Hilfe 2 kein Rechenzeichen hat.
    - Nicht geändert: Stufe 2 und höher (Vorgänger mit „12 − 1“, Hunderterfeld mit „20 + 3“), dort ist das Rechnen
      schon bekannt.
    → [leitfaden.md](leitfaden.md#6-hilfen-drei-stufen), [modell.md](modell.md)

### Abhängigkeiten auch in der Stufenwahl (16. Dezember 2026)

80. **Die Stufenwahl hält sich an den Wald. Ersetzt die freie Wahl aus 45.** Beobachtet: Ein Kind in Klasse 1 konnte
    über die Reiter jede Stufe jeder spielbaren Art wählen, auch Stufen für Klasse 4. Das Modell sperrte sie (Front,
    Karte), die Stufenwahl fragte aber nicht nach. Schlimmer: Bestand das Kind eine solche Stufe an zwei Tagen, galt
    sie mit allen Vorgängern als gekonnt, auch in anderen Knoten (Plus und Minus 7 öffnete Zahlen 1 bis 5 und
    Zerlegen 1 bis 4). Das war eine Sprungprüfung durch die Hintertür, die 59 abgeschafft hat.
    - **Wählbar** sind nur gekonnte Stufen (zum Wiederholen) und die Stufen der Front: `waehlbar(stand, klasse, art,
      stufe)` in `src/datenmodell.mjs`. Damit gilt auch die Klassensperre für neue Knoten (60).
    - **Reiter** gibt es nur für spielbare Arten, deren Knoten offen ist (eine Stufe gekonnt oder Stufe 1 in der
      Front), wie auf der Karte. Ist die gewählte Art zu, zeigt die Stufenwahl die erste offene.
    - **Gesperrte Stufen** stehen grau mit Schloss da und lassen sich nicht starten. Bei der nächsten Stufe steht, was
      noch fehlt („Erst muss das sitzen: Zahlen darstellen und ordnen, Stufe 2“) oder ab welcher Klasse der Knoten
      aufgeht, bei den Stufen darüber „Noch zu“. Die Sätze sind dieselben wie auf der Karte.
    - **Lernstand:** Eine Station auf einer Stufe, die beim Spielen weder gekonnt war noch in der Front stand, zählt
      für den Lernstand. So stufen ältere Speicherstände aus der Zeit der freien Wahl nichts am Wald vorbei hoch.
      Die Antworten bleiben gespeichert.
    - Die Stufenwahl rechnet `stufenwahl(speicher, kind, spielbar, art)` in `app/speicher.mjs`, getestet ohne Browser.
      Im Browser geprüft (Chromium, 390 × 1100): Kind in Klasse 1, Zahlen 1 und Zerlegen 1 gekonnt.
    → [modell.md](modell.md#regeln-freischalten-front-parallele-auswahl), [datenmodell.md](datenmodell.md#lernstand)

### Karte schöner und kompakter (16. Dezember 2026)

81. **Die Karte steht auf weißem Grund, mit grünen, blauen und schwarzen Punkten, und passt fast ganz auf einen
    Bildschirm.** Ändert das Aussehen aus 68; was die Karte zeigt, bleibt gleich.
    - Farben: **gekonnt** grün mit Haken, **offen** blau, **noch zu** schwarz (vorher grau und hohl). Alle Punkte
      voll gefüllt mit einem weißen Rand, damit sie sich von den Linien abheben. Die ganze Seite ist weiß, ohne
      Rahmen um die Karte.
    - Linien sind feine Bögen, die senkrecht aus einem Punkt kommen und senkrecht in den nächsten gehen. Begangene
      Linien hellgrün, die anderen hellgrau, die Linien am gewählten Punkt schwarz.
    - Kompakter: bis zu 7 statt 6 Punkte in einer Reihe, Reihen 42 statt 52 Einheiten hoch, schmalere Überschriften
      der Klassen. Die Karte ist 600 statt 760 Einheiten hoch. Punkte stehen weiter mindestens 40 Einheiten
      auseinander, damit man sie gut antippen kann.
    - Im Browser geprüft (Chromium, 390 × 844): Karte mit allen drei Farben und mit offenem Fenster.
    → [modell.md](modell.md#karte)

### Fünf Verbesserungen nach der Durchsicht (17. Dezember 2026)

Eine Durchsicht des ganzen Projekts fand sechs Fehler. Die Entscheidungen 82 bis 86 beheben sie.

82. **Eine fertige Station wird sofort gespeichert, und ein voller Speicher hält das Spiel nicht an.**
    - Beobachtet: Gespeichert wurde erst auf dem Bildschirm mit dem Ergebnis. Ging das Kind nach der zehnten Antwort
      in den 0,9 Sekunden „Richtig!“ zurück oder schloss es die App auf dem Bildschirm mit der Lösung, fehlte die
      Station. Jetzt speichert `abgeben` in `app/spiel.mjs`, sobald die Runde fertig ist.
    - Beobachtet: `localStorage.setItem` wirft, wenn der Speicher des Browsers voll ist. Die rund 5 MB teilen sich
      alle Seiten unter `ahaluma.github.io`. Das Spiel blieb dann auf der letzten Frage mit gesperrtem Ziffernblock
      stehen. Jetzt fängt `sichere` in `app/speicher.mjs` das ab: Das Spiel läuft weiter, `merkeStation` liefert
      `false`, und der Stand trägt `ungespeichert`, bis ein Speichern wieder klappt.
    - Das Kind sieht auf dem Ergebnis „Diese Station ließ sich nicht speichern. Bitte hole deine Eltern.“, der Link
      zur Elternseite heißt „Für Eltern: bitte ansehen“, und dort steht, dass jetzt eine Sicherung als Datei nötig
      ist. Die Sicherung enthält alles, auch was nicht auf dem Gerät liegt.
    - Im Browser geprüft (Chrome, 400 × 800): zurück direkt nach der zehnten Antwort, letzte Frage falsch, voller
      Speicher.
    → [datenmodell.md](datenmodell.md#speicherstand)

83. **Laden ist nachsichtig, und „Aus Datei laden“ fragt vorher nach.**
    - Beobachtet: Ein einziger ungültiger Eintrag verwarf den ganzen Stand, das Spiel begann leer und ohne Hinweis.
      Das träfe jedes Kind, sobald eine Art umbenannt wird oder eine Stufe entfällt. Jetzt überspringt `laden` in
      `src/datenmodell.mjs` ein ungültiges Kind oder Ereignis, ein Ereignis ohne sein Kind und eine doppelte id,
      und zählt sie in `verworfen`. Abgelehnt wird nur, was als Ganzes kein Speicherstand ist (kein JSON, falsche
      Version, `kinder` oder `ereignisse` fehlen). `pruefeSpeicherstand` bleibt streng und nennt jeden Fehler.
    - Wird beim Öffnen etwas übersprungen oder ist der Stand gar nicht lesbar, bleibt der alte Text unter
      `primary-math-kaputt`, und die Elternseite sagt es („Beim Öffnen war 1 Eintrag nicht lesbar …“, „Der
      gespeicherte Stand auf diesem Gerät war nicht lesbar …“). Ohne lesbaren Stand führt der Start dorthin.
    - Beobachtet: Die Wahl einer Datei ersetzte sofort alle Kinder. Jetzt zeigt die Elternseite erst, was in der
      Datei steckt und wer ersetzt wird, mit „Ja, ersetzen“ und „Abbrechen“ (`leseSicherung` in
      `app/speicher.mjs`). Auf einem Gerät ohne Kinder lädt sie gleich. Eine Datei ohne gültiges Kind passt nicht.
    - Im Browser geprüft (Chrome, 400 × 800).
    → [datenmodell.md](datenmodell.md#speicherstand)

84. **Der Service Worker räumt nur seine eigenen Vorräte weg und wartet höchstens drei Sekunden auf das Netz.**
    Ergänzt 65.
    - Beobachtet: Beim Aktivieren löschte er jeden Vorrat außer dem eigenen. Unter `ahaluma.github.io` liegen noch
      andere Seiten, deren Vorrat für offline war dann nach jeder neuen Fassung dieses Spiels weg. Jetzt löscht er
      nur Vorräte mit dem Vorsatz `primary-math-` und liest nur aus dem eigenen.
    - Bei sehr schlechtem Netz hing die Seite, bis der Browser aufgab. Jetzt kommt eine Datei nach 3 Sekunden aus
      dem Vorrat, und danach 30 Sekunden lang alles sofort: Die Module laden in mehreren Runden, jede Runde neu zu
      warten dauerte 15 Sekunden. Im Hintergrund wird der Vorrat weiter erneuert.
    - Im Browser geprüft (Chrome): ein fremder Vorrat bleibt, der alte eigene geht; offline; ein Server, der erst
      nach 8 Sekunden antwortet (Seite da nach 3 Sekunden).
    → [anforderungen.md](anforderungen.md)

85. **Ein Kontrastpartner ist die Aufgabe, die geprüft wurde.** Fehler in 63: `station` in `src/stationen.mjs`
    suchte eine Aufgabe ohne Falle, baute sie nach der Prüfung aber ein zweites Mal aus derselben Lösung. Weil der
    Zufall weiterläuft, kam dabei manchmal eine andere Aufgabe heraus, ungeprüft: das Beispiel der Stufe (bei Plus
    und Minus Stufe 1 in 7 von 100 Stationen mit Kontrast) oder selbst eine Falle. Jetzt bleibt die geprüfte Aufgabe.
    Ein Test baut für jeden Knoten und jede Stufe 150 Stationen mit Fallen, Kontrast, Fehler finden und Auffrischen
    und prüft: 10 verschiedene Fragen, jede Variante dabei, nie das Beispiel. Bisher wurde das nur ohne Anpassung
    geprüft.
    → [leitfaden.md](leitfaden.md)

86. **Die Tests laufen bei jedem Pull Request und auf `main`** (`.github/workflows/test.yml`, Node.js 20 und 22).
    Jeder Stand auf `main` wird sofort veröffentlicht, bisher lief `npm test` nur von Hand.

### Ziffernblock am Laptop und für Bildschirmleser (17. Dezember 2026)

Geprüft wurde, ob die Eingabe für Klasse 1 passt: eigener großer Ziffernblock statt Handy-Tastatur, Taste zum
Löschen, eigene Taste zum Abgeben, keine Auswahl (Entscheidung 60). Das alles war schon so. Zwei Lücken fehlten.

87. **Der Ziffernblock geht auch über die Tastatur und ist für Bildschirmleser beschriftet.**
    - Am Laptop tippt das Kind Ziffern auf der Tastatur (auch dem Zahlenblock), die Rücktaste löscht wie ⌫, Enter
      gibt ab wie ✓, die Pfeile links und rechts wechseln das Feld. Das gilt nur, solange eine Frage mit Ziffernblock
      zu sehen ist, nicht in Textfeldern der Elternseite und nicht mit Strg, Alt oder Cmd. Enter auf einem Knopf mit
      Fokus drückt diesen Knopf. Es gelten dieselben Regeln wie beim Antippen (`gesperrt`, höchstens 7 Ziffern).
    - ⌫ und ✓ tragen `aria-label` „Löschen“ und „Fertig“ aus dem Katalog. Die Texte standen schon dort, wurden aber
      nicht benutzt.
    → [leitfaden.md](leitfaden.md)

### Aufgabentexte klarer (17. Dezember 2026)

Nach der Durchsicht der Aufgabentexte, mit dem Wunsch, möglichst die Wörter aus dem Schulheft zu verwenden.

88. **Anweisungen wie im Schulheft, lange Zahlwörter sauber umbrochen.**
    - Platzhalter: „Welche Zahl fehlt?“ statt „Ergänze die fehlende Zahl.“.
    - Beziehungen: „Nutze die Umkehraufgabe.“ (Umkehr) und „Nutze die Hilfsaufgabe.“ (Nachbar) statt „Rechne mit der
      Karte.“. Der alte Satz klang so, als sei die Karte selbst die Aufgabe. Die Karte zeigt die Umkehr- oder
      Hilfsaufgabe, gerechnet wird die Zeile. Ersetzt den Satz aus Entscheidung 74. Das Problem von damals kommt nicht
      zurück: Die Karte ist wirklich die Hilfsaufgabe der Nachbaraufgabe, und Umkehraufgaben gehören paarweise
      zusammen (8 + 5 ist die Umkehraufgabe von 13 − 5 und umgekehrt).
    - Die Prüfung der Anweisung (`DARSTELLUNG` in `src/stationen.mjs`, Leitfaden) kennt dafür das Verb „Nutze“ und
      erlaubt statt des Verbs eine kurze Frage mit einem Fragewort aus `fragewoerter` („Welche“).
    - Zahlwörter (Klasse 4) brachen am Handy mitten im Wort um (`overflow-wrap: anywhere`). Jetzt nennt der Katalog die
      Stellen nach „tausend“, „hundert“ und „und“ (`umbruchTeile`), das Spiel setzt dort `<wbr>`. Das Wort selbst
      bleibt zusammengeschrieben; `overflow-wrap` bleibt nur als Notlösung, falls ein Teil allein zu breit ist.
    → [modell.md](modell.md)

### Abhängigkeiten und Klassen geprüft (17. Dezember 2026)

Nach einem Review des Aufgabenwalds: Kreise, Klassen und jede Kante gegen den Hamburger Bildungsplan 2022 geprüft.

89. **Teilen vor Geteilt-Aufgaben, Zahlenmauern ab Klasse 1, Alltagsbrüche in Klasse 3.**
    - Neue Kante Geteilt und Rest S1 → Zehner- und großes Einmaleins S1. Dort steht „durch 10 und 100“, und darauf
      bauen Halbschriftlich S3 (96 : 4) und Großes Einmaleins S3 (24 000 : 6) auf. Bisher konnte ein Kind
      Geteilt-Aufgaben bekommen, ohne Teilen gelernt zu haben.
    - Hohlmaße S1 braucht jetzt Zehner-Einmaleins S1 (umrechnen ml und l) statt Gewichte S2. Zwischen Hohlmaßen
      und Gewichten gibt es fachlich keinen Zusammenhang.
    - Zahlenmauern S1 (drei Steine bis 20) gehört in Klasse 1: Der Bildungsplan nennt Zahlenmauern und
      Rechendreiecke als Übungsformat in Klasse 1 (S. 34). Sie braucht jetzt Plus und Minus S2 (bis 20 ohne
      Zehnerübergang) statt S3. Sonst gälte bei einem starken Start in Klasse 1 schon der Zehnerübergang als gekonnt,
      weil `startStand` die erste Stufe jeder Art der eigenen Klasse samt Vorgängern hochstuft.
    - Brüche bei Größen hat eine neue S1 in Klasse 3, Alltagsbrüche: Der Plan nennt sie in Klasse 3 (S. 48, auch
      „ein Viertel des Tausenderstreifens“, S. 45). Sie braucht Geteilt und Rest S1. Die bisherigen Stufen rücken
      zu S2 und S3 auf, ihre Kanten mit ihnen. Gespeichert ist dadurch nichts falsch: Für Brüche und Hohlmaße gibt
      es noch keine Station, und der Start (`startStand`) wird aus der Klasse nachgerechnet.
    - **Überflüssige Kanten bleiben.** 8 Kanten folgen schon aus anderen (Zahlen S4 → Plus und Minus S6, Schriftlich
      addieren S1, Geld S4, Längen S3, Gewichte S2; Zahlen S5 → Runden S3; Zahlen S3 → Uhr S3; Einmaleins S4 →
      Halbschriftlich S3). Für das Öffnen ändern sie nichts. Sie bestimmen aber, was nach zweimaligem Scheitern
      wiederkommt, denn `pruefziele` nimmt die direkten Vorgänger. Das ist gewollt. Damit ist die offene Frage
      „Wird jede Kante gebraucht?“ beantwortet.
    - **Über den Plan hinaus, als Erweiterung:** Quersumme (Gerade, ungerade, Teiler S3) und Maßstab 1 : 10 und
      1 : 100 (Vergrößern und Verkleinern S2) stehen nicht im Bildungsplan. Sie bleiben, wo sie sind.
    - Jetzt 41 Arten, 144 Stufen, 133 Kanten. Die Karte hat weiter 41 Linien.
    → [modell.md](modell.md)

### Einmaleins und Teilen spielbar (17. Dezember 2026)

Nach dem Review: Nur 6 von 41 Arten waren spielbar, und jedes Kind blieb bei Gleichungen mit Platzhaltern S3 stehen,
weil Einmaleins und Teilen fehlten. 14 Arten bauen auf dem Einmaleins auf.

90. **Kleines Einmaleins und Geteilt und Rest sind der siebte und achte Knoten, gebaut nach dem Leitfaden und im Spiel
    wählbar.** → [modell.md](modell.md)
    - Zeile a · b = ☐ und n : d = ☐; a ist die Anzahl der Reihen (3 · 4 = dreimal die 4, 3 Reihen zu 4 im Punktefeld).
    - Einmaleins: S1 Grundvorstellung (Punktefeld zählen, Plus mit gleichen Zahlen), S2 Kernaufgaben mal 1, 2, 5, 10
      und ihre Tauschaufgaben, S3 abgeleitete Reihen über die Kernaufgaben (6 · 7 = 5 · 7 + 7, 8 · 7 = 70 − 14),
      S4 gemischt und die Quadratzahlen. Ab S3 rechnet die Hilfe über die Kernaufgaben, das Punktefeld zeigt mit der
      Lücke nach 5 Reihen den Weg.
    - **Neue Stufe bei Geteilt und Rest:** S2 „Umkehraufgaben des Einmaleins auswendig“ (Klasse 3, Bildungsplan
      „Grundaufgaben Einmaleins und Umkehrungen“). Bisher gab es keine Stufe, auf der 56 : 8 sitzen muss. Division mit
      Rest und große Zahlen rücken zu S3 und S4, ihre Kanten mit ihnen (Großes Einmaleins S3 → Teilen S4, Teilen S3 →
      Schriftlich dividieren S1). Brüche S2 braucht jetzt Teilen S2, die Umkehraufgaben. Kein gespeicherter Lernstand
      verschiebt sich, weil Teilen bisher nicht spielbar war.
    - Geteilt wird über die Umkehraufgabe gerechnet: „Welche Zahl mal 5 ergibt 20?“. S1 nur durch 2, 5 und 10, wie die
      Kernaufgaben, auf die S1 aufbaut. Mit Rest zwei Felder, das neue Zeichen `rest` (R, vorgelesen „Rest“). S4 im Kopf:
      ohne Nullen rechnen und anhängen (3500 : 7) oder in Tausender und Hunderter zerlegen (4800 : 4).
    - Denkfehler: plus statt mal, eine Reihe daneben (Falle ab Einmaleins S3), mal oder minus statt geteilt, Rest zu
      groß (Falle auf S3), Nullen (Falle auf S4, Ursache `null_platzhalter`).
    - Jetzt 41 Arten, 145 Stufen, 133 Kanten. Im Browser noch nicht durchgespielt.

### Zwischenstufe im Zahlenraum (17. Dezember 2026)

91. **Zahlen darstellen und ordnen und der Zahlenstrahl bekommen eine Stufe „bis 10 000“.** Der Sprung von 1000 auf
    1 000 000 in einer Stufe war zu groß; Schulbücher der Klasse 4 gehen erst bis 10 000. → [modell.md](modell.md),
    [datenmodell.md](datenmodell.md)
    - Zahlen S5 (K4) bis 10 000 mit denselben Varianten wie bis 1 000 000 (Stellenwert bis T, Stelle ablesen, Zahlwort,
      Ordnen), die alte S5 ist jetzt S6. Zahlenstrahl S4 bis 10 000, die alte S4 ist S5.
    - Alle Kanten, die Zahlen S5 brauchten, brauchen jetzt Zahlen S6 (bis 1 000 000), weil sie große Zahlen meinen
      (Plus und Minus S7, Zerlegen S5, Runden S3 …). Neu: Zahlen S5 → Zahlenstrahl S4.
    - **Speicherstand Version 3.** Ältere Stationen auf Zahlen 5 werden beim Laden zu Stationen auf Zahlen 6 mit
      `uebernimmt: 5`. Eine bestandene Station dieser Art macht die neue Stufe 5 gekonnt, damit kein Kind verliert, was
      es schon kann. Eine nicht bestandene schenkt nichts.
    - **Plus und Minus S5 bleibt eine Stufe.** Im Review hieß es, S5 fasse ZE ± E und ZE ± ZE zusammen. Das stimmt
      nicht: S5 übt nur ZE ± E mit Übergang (47 + 8). ZE ± ZE (47 + 38) gehört zu Halbschriftlich S1 und kommt mit
      diesem Knoten.
    - Jetzt 41 Arten, 147 Stufen, 134 Kanten.

92. **Das Zehner- und große Einmaleins ist der neunte Knoten** (17. Dezember 2026). Er schaltet am meisten frei: Geld,
    Längen, Gewichte, Halbschriftlich und Rechengesetze bauen auf ihm auf. → [modell.md](modell.md)
    - S1 (K3): mal und durch 10 und 100 (34 · 10, 340 : 10) und Zehnerzahlen (3 · 40). Die leere Stellenwerttafel
      T H Z E ist das Hilfebild beim Rücken der Stellen.
    - S2 (K3): 13 · 7 über 10 · 7 + 3 · 7, auch mit der Tauschaufgabe 7 · 13.
    - S3 (K4): 40 · 300 und 2400 : 40 über das Rechnen ohne Nullen; bei 50 · 400 kommt die Null aus 5 · 4 = 20 dazu.
    - Denkfehler: eine Null zu viel oder zu wenig (Ursache `null_platzhalter`), bei S2 Einer oder Zehner vergessen.

93. **Halbschriftlich rechnen ist der zehnte Knoten** (17. Dezember 2026). → [modell.md](modell.md)
    - S1 (K2): ZE ± ZE mit Übergang in Schritten (47 + 38 = 47 + 30 + 8) und mit Hilfsaufgabe (47 + 29 = 47 + 30 − 1).
      Ohne Übergang zeigt die Aufgabe den Weg nicht, darum hat jede Plus- und Minusaufgabe einen.
    - S2 (K3): HZE ± HZE in drei Schritten (347 + 285 = 347 + 200 + 80 + 5), Hilfsaufgabe mit 99, 199 …
    - S3 (K3): 7 · 34 = 7 · 30 + 7 · 4 und 96 : 4 = 80 : 4 + 16 : 4.
    - S4 (K4): große Zahlen in zwei Schritten, erst die Tausender (3450 + 2780 = 3450 + 2000 + 780), Mal ebenso. „Fehler
      finden“ aus dem Text der Stufe kommt über die Fallen (gezeigte falsche Antwort, Entscheidung 85), keine eigene
      Variante.
    - Halbschriftlich S1 braucht jetzt Plus und Minus S5 statt S4: Erst ZE ± E mit Übergang (47 + 8), dann ZE ± ZE.
    - Bis S2 zeigt der Sprungstrich die Schritte als Hilfebild.
    - Denkfehler: Übertrag vergessen (47 + 38 = 75), kleinere von größerer Ziffer (83 − 47 = 44), in die falsche
      Richtung ausgeglichen (47 + 29 = 78), beim Mal die Einer nicht mal genommen (7 · 34 = 214), beim Geteilt einen
      Teil vergessen (96 : 4 = 20). Die ersten drei haben dieselbe Ursache wie im Kopf.

94. **Beispiel und Hilfen nur, wo sie helfen** (17. Dezember 2026). Anlass: Wunsch, Fall für Fall zu entscheiden statt
    überall Hilfen und Beispiele zu schreiben. → [leitfaden.md](leitfaden.md)
    - Ein Knoten darf für eine Stufe und Variante kein Beispiel haben: `einfachste` gibt `null` zurück, der Knopf
      „Beispiel“ fehlt dann.
    - Kein Beispiel mehr bei Einmaleins S4 und Geteilt S2 (beide „auswendig“: Vormachen zeigt nichts Neues) und bei
      der Tauschaufgabe S2 (in Klasse 1 schon gelernt).
    - Hilfen: Bei der Tauschaufgabe bleibt Hilfe 2 leer (sie wiederholte die Aufgabe), bei Geteilt S2 Hilfe 1 (sie sagte
      dasselbe wie Hilfe 2). Die Hilfen beim Einmaleins S4 bleiben: Wer eine Aufgabe vergessen hat, leitet sie ab.
    - Geprüft und behalten: Zahlen, Zerlegen, Plus und Minus, Platzhalter, Verdoppeln, Zehner-Einmaleins und
      Halbschriftlich. Dort zeigt jede Hilfe einen Schritt und jedes Beispiel einen Weg oder eine neue Aufgabenform.

95. **Rechengesetze und geschickt rechnen ist der elfte Knoten** (17. Dezember 2026). Jede Aufgabe lässt sich mit einem
    Gesetz leichter rechnen als der Reihe nach, die Anweisung ist immer „Rechne geschickt.“ → [modell.md](modell.md)
    - S1 (K3) Vertauschen und Verbinden: 27 + 38 + 13 (die Zehnerpartner stehen außen) und 2 · 9 · 5, 4 · 7 · 25.
    - S2 (K3) Verteilen: 8 · 19 = 8 · 20 − 8; Malkreuz 13 · 14 = 100 + 40 + 30 + 12, ohne eigenes Bild, die vier
      Teilprodukte stehen in Hilfe 2.
    - S3 (K4) Konstanz der Differenz (402 − 198 = 404 − 200) und gegensinniges Verändern (5 · 48 = 10 · 24, 25 · 36 =
      100 · 9). „Rechenwege vergleichen“ aus dem Text der Stufe ist damit abgedeckt: Hilfe 2 zeigt den leichteren Weg.
    - Ein Beispiel bei jeder Variante: Das Gesetz ist der Kniff, Vormachen zeigt ihn (Entscheidung 94).
    - Denkfehler: plus statt mal, beim Verteilen nur die Einerzahl abgezogen (8 · 19 → 159), im Malkreuz zwei Teile
      vergessen (13 · 14 → 112), bei der Konstanz gegensinnig verändert (Ursache `ausgleich_richtung`), beim Mal
      gleichsinnig verändert.

96. **Runden und Überschlagen ist der zwölfte Knoten** (17. Dezember 2026). → [modell.md](modell.md),
    [leitfaden.md](leitfaden.md)
    - S1 (K3): 347 auf Zehner (350) und auf Hunderter (300). Hilfe 1 nennt die Regel (0 bis 4 ab, 5 bis 9 auf), Hilfe 2
      die beiden Nachbarn und die entscheidende Ziffer.
    - S2 (K3): Überschlag bei Plus und Minus, beide Zahlen auf Hunderter: 387 + 412 ≈ 400 + 400 = 800. Die Anweisung
      sagt „mit Hunderterzahlen“, damit genau eine Antwort richtig ist. Nie eine Aufgabe, bei der der Überschlag das
      genaue Ergebnis ist.
    - S3 (K4): große Zahlen auf Tausender, Überschlag bei Mal (7 · 389 ≈ 7 · 400) und Geteilt (2830 : 7 ≈ 2800 : 7).
      „Kann das stimmen?“ braucht eine Eingabe für Ja und Nein, die es noch nicht gibt. Bis dahin übt es die gezeigte
      falsche Antwort der Fallen (Entscheidung 85).
    - Neu: das Zeichen ≈ (`zeichen.ungefaehr`, vorgelesen „ungefähr“) und die Verben „Runde“ und „Überschlage“.
    - Denkfehler: in die falsche Richtung gerundet, auf die falsche Stelle gerundet, genau gerechnet statt
      überschlagen. Alle drei nur in dieser Art.

97. **Gerade, ungerade, Teiler ist der dreizehnte Knoten** (17. Dezember 2026). Gefragt wird immer eine Zahl, weil es
    nur den Ziffernblock gibt. „Ist 17 gerade?“ mit Ja und Nein kommt, wenn es eine Auswahl als Eingabe gibt.
    → [modell.md](modell.md)
    - S1 (K1): die nächste gerade oder ungerade Zahl nach 7 (8, 9) und Zweierschritte (4, 6, 8, ☐), alles bis 20.
      Hilfe 1 sagt, was gerade heißt (in Paare aufteilen, ohne Rest), Hilfe 2 die Endziffern.
    - S2 (K2): ebenso bis 100 und die nächste Quadratzahl nach 30 (36), bis 100.
    - S3 (K3): das nächste Vielfache von 6 nach 41 (42), die Quersumme von 345 (12) und die Zahl der Teiler von 12
      (6). Die Quersumme ist im Wald eine Erweiterung über den Bildungsplan hinaus (Entscheidung 89).
    - Beispiel bei jeder Variante: Jede ist eine neue Aufgabenform, die man einmal gesehen haben muss.
    - Denkfehler: einfach die Zahl danach (7 → 8 bei „ungerade“), die Zahl selbst, in Einerschritten gezählt (Ursache
      `um_eins`), beim Quadrat verdoppelt (6 → 12), eine Ziffer der Quersumme vergessen, 1 oder die Zahl selbst
      nicht als Teiler gezählt.

98. **Schriftlich addieren und subtrahieren sind der vierzehnte und fünfzehnte Knoten** (17. Dezember 2026).
    → [modell.md](modell.md)
    - Neuer Bildtyp `schriftlich`: die Zahlen untereinander, Stelle unter Stelle mit den Kürzeln darüber, das
      Rechenzeichen vor der letzten Zahl, darunter ein Strich. Das Kind tippt das ganze Ergebnis ins Feld der
      Rechenzeile; Ziffer für Ziffer unter dem Strich zu schreiben, wäre eine eigene Eingabe.
    - Plus: S1 (K3) ohne Übertrag, S2 (K3) mit Übertrag, S3 (K4) drei Zahlen bis zur Million. Bei drei Zahlen ist die
      Rechenzeile nur „= ☐“, die Zahlen stehen im Bild.
    - Minus mit **Abziehen und Entbündeln**: S1 (K3) ohne, S2 (K3) mit Entbündeln, S3 (K4) über Nullen bis zur Million
      (4003 − 1251). Ob Hamburger Schulen eher das Ergänzungsverfahren lehren, sollte eine Lehrkraft bestätigen; die
      Hilfen sind dann leicht umzuschreiben. Die Probe aus dem Text von S3 bleibt offen.
    - Hilfe 1 das Verfahren, Hilfe 2 die Einer ganz und die Zehner bis zum Gleichheitszeichen, die Lösung die Aufgabe
      mit Ergebnis. Beispiel bei jeder Stufe: Das Verfahren ist neu.
    - Denkfehler: Übertrag vergessen (Ursache `uebertrag`), an jeder Stelle die kleinere von der größeren Ziffer
      (`kleiner_von_groesser`), nach dem Entbündeln die nächste Stelle nicht verringert (nur hier).

99. **Schriftlich multiplizieren und dividieren sind der sechzehnte und siebzehnte Knoten** (17. Dezember 2026).
    → [modell.md](modell.md)
    - Die Aufgabe steht in einer Zeile wie im Heft (347 · 6 = ☐, 852 : 4 = ☐), ohne Bild: Beim Mal und Geteilt
      schreibt man nicht untereinander.
    - Mal S1 (K4): drei- oder vierstellig mal einstellig, mit mindestens zwei Überträgen. S2 (K4): dreistellig mal
      zweistellig (21 bis 99), erst mal die Zehner, dann mal die Einer, dann zusammen.
    - Geteilt S1 (K4): drei- oder vierstellig durch 3 bis 9 ohne Rest, mit mindestens einem Rest unterwegs. S2 (K4):
      mit Rest, zwei Felder wie bei Geteilt und Rest. Die Probe mit Mal aus dem Text von S2 bleibt offen.
    - Hilfe 2 rechnet den ersten Schritt und fragt nach dem zweiten. Beispiel bei jeder Stufe: Das Verfahren ist neu.
    - Denkfehler: Übertrag vergessen (347 · 6 → 1842, Ursache `uebertrag`), Zehnerprodukt nicht verschoben
      (347 · 26 → 2776), Null im Ergebnis vergessen (824 : 4 → 26, Ursache `null_platzhalter`), Rest zu groß.

100. **Der Zahlenstrahl ist der achtzehnte Knoten** (17. Dezember 2026). Damit ist die Leitidee Zahl und Operation
     ganz spielbar. → [modell.md](modell.md), [leitfaden.md](leitfaden.md)
     - Neuer Bildtyp `zahlenstrahl`: ein Ausschnitt mit 8 bis 20 Abschnitten, beschriftet ist jeder 4., 5. oder 10.
       Strich, dazwischen halb lange Striche. Ein roter Pfeil von oben zeigt auf einen unbeschrifteten Strich, die
       Anweisung fragt „Welche Zahl zeigt der Pfeil?“.
     - S1 (K1) 0 bis 20 in Einern; S2 (K2) Ausschnitte bis 100 mit Schritt 1, 2 oder 5; S3 (K3) bis 1000 mit Schritt
       10 oder ungewohnt 20, 25, 50; S4 (K4) bis 10 000 mit 100 oder 200, 250, 500; S5 (K4) bis 1 000 000 mit 10 000
       oder 20 000, 25 000, 50 000.
     - Hilfe 1 fragt nach dem Schritt, Hilfe 2 nennt ihn und zählt vom nächsten beschrifteten Strich aus, auch
       rückwärts (400 − 40).
     - „Eintragen“ aus dem Text von S1 braucht ein Antippen am Strich und bleibt offen.
     - Denkfehler: jeden Strich als 1 gezählt, obwohl ein Schritt mehr ist, und einen Strich daneben (`um_eins`).

101. **Zahlenmauern sind der neunzehnte Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - „Drei Steine“ und „vier Steine“ im Wald zählen die untere Reihe: drei Steine unten sind sechs in der Mauer,
       vier sind zehn. Nur so passt „vier Steine“ zu einer Mauer.
     - Neuer Bildtyp `mauer`: die Steine Reihe über Reihe, die Lücke gelb mit Fragezeichen, versteckte Steine leer.
       Die Anweisung fragt „Welche Zahl fehlt in der Mauer?“.
     - S1 (K1) und S2 (K2): die Spitze (oben) oder ein Stein der unteren Reihe (unten), bis 20 und bis 100. S3 (K2):
       unten oder in der Mitte, dann ist die untere Reihe versteckt. S4 (K3): nur die untere Reihe von vier Steinen
       ist zu sehen, die Spitze wird Reihe für Reihe gerechnet; oder ein Stein unten fehlt.
     - Rechendreiecke aus dem Namen der Art kommen später mit einem eigenen Bild.
     - Denkfehler: nach oben minus statt plus, nach unten plus statt minus.

102. **Muster und Folgen ist der zwanzigste Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - S1 (K1): Statt Formen wiederholen sich Zahlen (1, 2, 1, 2, 1 → 2; 1, 2, 3, 1, 2 → 3). Formenmuster brauchen
       Bilder von Formen und eine Auswahl als Eingabe und kommen damit.
     - S2 (K1): strukturierte Päckchen bis 20. Neuer Bildtyp `paeckchen`: die ersten drei Aufgaben ausgerechnet
       untereinander, die vierte in der Rechenzeile. Hilfe 2 zeigt, wie sich die Ergebnisse ändern.
     - S3 (K2): Folgen bis 100 mit gleichem Schritt, vorwärts und rückwärts. S4 (K3): bis 1000, abwechselnde
       Schritte (+ 3, + 5) und wachsende (+ 1, + 2, + 3). S5 (K4): mal 2 oder mal 10 und große Schritte wie 250 oder
       25 000. Die Gleichheit von Termen aus dem Text von S5 bleibt offen.
     - Die Folge steht auf fünf Zahlkarten, gefragt ist die sechste Zahl.
     - Denkfehler: im Päckchen das letzte Ergebnis abgeschrieben, in die falsche Richtung gerechnet, den letzten
       Schritt wiederholt statt die Regel fortzusetzen, plus statt mal.

103. **Die Größen sind der einundzwanzigste bis sechsundzwanzigste Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - Längen, Gewichte, Hohlmaße, Größen mit Komma, Zeitspannen und Brüche bei Größen teilen sich eine Maschine in
       `src/knoten/groessen.mjs`. Jede Variante zählt ihre Aufgaben auf; eine Aufgabe trägt ihre Rechenzeile, ihre
       Lösung, die Form ihres Rechenwegs und ihre Denkfehler.
     - Die Einheit steht in der Rechenzeile (3 m = ☐ cm). Umgerechnet wird immer über die Umrechnungszahl:
       „1 m = 100 cm“ ist Hilfe 1, „3 · 100 = ?“ Hilfe 2. Gemischte Angaben (1 m 25 cm) werden umgerechnet und
       dazugezählt, zerlegt wird in zwei Felder (90 min = ☐ h ☐ min), Kommazahlen über die ganzen Einheiten
       (2,05 m = 200 cm + 5 cm), Euro und Cent auch zurück (345 ct = ☐ , ☐ €).
     - Längen S1 (K1): Rechnen mit Metern bis 20. Messen, Vergleichen und Schätzen braucht Bilder und eine Auswahl
       und kommt später. Gewichte S1 (K2): neuer Bildtyp `waage`, eine Balkenwaage mit Gewichten in zwei Schalen;
       gefragt ist das Gewicht, das sie ins Gleichgewicht bringt. Zeitspannen S1 (K2): volle Stunden (von 8 Uhr bis
       11 Uhr), S3 (K4) auch über Mitternacht in zwei Teilen. Brüche: ½, ¼ und ¾ von Mengen (K3), von 1 h, 1 kg,
       1 m und 1 l (K4) und Zehntel (K4). Das Vergleichen von Bruchteilen aus dem Text von S3 braucht eine Auswahl.
     - Hilfen und Beispiele nach Entscheidung 94: Rechnen mit gleichen Einheiten (Längen S1) hat kein Beispiel und
       keine Hilfe 2, weil beides nur die Aufgabe wiederholen würde. Alle anderen Formen zeigen im Beispiel den
       Kniff (umrechnen, zerlegen, über Mitternacht, Teil und Teile).
     - Denkfehler: die kleinen Einheiten vergessen, die falsche Umrechnungszahl (1 h = 100 min), beim Komma nur die
       Ziffern abgeschrieben (1,25 kg = 125 g), über Mitternacht falsch herum gerechnet, nur einen Teil statt
       mehrerer genommen, auf der Waage die rechte Seite vergessen. Neue Ursache `umrechnung` für die falsche
       Umrechnungszahl in allen Größen, am einfachsten zu üben bei Meter und Zentimeter (Längen S2).
     - Muster und Folgen baut eine Aufgabe zu einer gewünschten Lösung jetzt gezielt (Start verschieben) statt bis zu
       3000-mal zu raten. Die Tests liefen dadurch minutenlang.

104. **Auswahl nur, wo die Antwort keine Zahl ist** (17. Dezember 2026). Ändert 60 und ergänzt 38. → [leitfaden.md](leitfaden.md),
     [modell.md](modell.md)
     - Warum: Manche Inhalte des Bildungsplans haben keine Zahl als Antwort: Bruchteile vergleichen, Formenmuster
       fortsetzen, „Kann das stimmen?“, Messen und Schätzen. Mit dem Ziffernblock allein fehlten sie dauerhaft. Die
       Sorge aus 60 bleibt richtig: Knöpfe laden zum Raten ein. Darum gilt die Auswahl nur für diese Fälle, und alles
       mit einer Zahl als Antwort wird weiter getippt. Vergleichen von ganzen Zahlen bleibt Ordnen mit getippter
       Antwort (38), weil es dort eine Zahl zu tippen gibt.
     - Gegen das Raten: höchstens vier Knöpfe, die Wahl steht erst im Feld und zählt erst mit ✓. Ein falscher Knopf
       ist ein Fehlversuch wie eine falsche Zahl, mit Hilfen und gezieltem Satz. Schnelle Fehlversuche gelten wie
       überall als geraten und nicht als Denkfehler. Wo es nur zwei Knöpfe gibt, ist die Station gemischt mit
       getippten Varianten.
     - Geprüft in `pruefeDarstellung`: Auswahl hat zwei bis vier Knöpfe (`DARSTELLUNG.maxOptionen`), keiner hat eine
       Zahl als Wert, die Lösung ist einer davon, und es gibt genau ein Feld.
     - Das Modul liefert `eingabe: { art: 'auswahl', felder: ['wahl'], optionen: [{ wert, text }] }`; das Spiel
       zeigt die Knöpfe statt des Ziffernblocks.
     - Erste Anwendung: Brüche bei Größen S3 bekommt die Variante `vergleichen` (¾ ☐ ⁷⁄₁₀ mit < oder >). Beide
       Bruchteile werden als Teil von 1 m = 100 cm gerechnet. Denkfehler: nur die Nenner verglichen.

105. **Sterne für Stufen aus einer höheren Klasse** (17. Dezember 2026). Ergänzt 60 und 80. → [modell.md](modell.md)
     - Warum: Innerhalb eines offenen Knotens bremst die Klasse nicht (Regel 5). Ein schnelles Kind in Klasse 1
       kann so bis in den Stoff von Klasse 4 kommen. Das bleibt erlaubt, aber das Kind soll wissen, dass die
       Aufgabe zu einer höheren Klasse gehört.
     - Regel: Liegt die Klasse einer Stufe über der Klasse des Kindes, bekommt sie Sterne: eine Klasse höher ★,
       zwei Klassen ★★, drei Klassen ★★★. Stufen der eigenen oder einer früheren Klasse haben keine Sterne, Kinder
       ohne Klasse auch nicht. Die Sterne sperren nichts.
     - Zu sehen in der Stufenwahl neben „Klasse k“, mit einem Satz unter der Liste, was die Sterne bedeuten, und auf
       der Karte bei „Als Nächstes“.
     - Ergänzt am selben Tag: Die Sterne stehen auch oben auf jeder Frage der Station und beim Beispiel, neben
       „Frage n von 10“. So weiß das Kind bei jeder Aufgabe, dass sie zu einer höheren Klasse gehört. Gerechnet von `sterne(stufenklasse, klasse)` in `src/hamburg.mjs`.

106. **Geld und Uhr sind der siebenundzwanzigste und achtundzwanzigste Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - Beide laufen in der Maschine der Größen (`src/knoten/groessen.mjs`, Entscheidung 103). Antworten werden getippt
       (Entscheidung 60 und 104).
     - Neuer Bildtyp `muenzen`: Münzen rund (Kupfer, Gold, Euro zweifarbig), Scheine eckig, jedes Stück mit seinem
       Wert. Die Reihenfolge ist gemischt, aber für dieselbe Aufgabe immer gleich.
     - Geld S1 (K1): Scheine und Euromünzen bis 20 € zählen, und Ergänzen bis zum ganzen Schein (10 = 5 + ☐). S2 (K2):
       Cent bis 100 zählen, Euro und Cent in zwei Feldern. S3 (K2): Rückgeld als Bezahlt minus Preis, mit Probe.
       S4 (K3): Euro und Cent umrechnen bis 1000 €, wie die anderen Größen.
     - Neuer Bildtyp `uhr`: Zifferblatt mit 1 bis 12 und Minutenstrichen, kurzer schwarzer Stunden- und langer roter
       Minutenzeiger. Uhr S1 (K1): volle Stunden (☐ Uhr) und eine bis drei Stunden später. S2 (K2): halbe und
       Viertelstunden (☐ : ☐). S3 (K2): in Fünferschritten und minutengenau.
     - Eine Uhr mit Zeigern zeigt nicht, ob Vormittag oder Nachmittag ist: 3 und 15 sind beide richtig.
     - Hilfen: Die volle Stunde hat keine Hilfe 2, weil sie nur die Frage wiederholen würde (Entscheidung 94). Die
       Minuten werden über die Fünferreihe gelesen (der lange Zeiger auf der 4 sind 4 · 5 = 20 Minuten).
     - Denkfehler: beim Geld die Stücke gezählt statt ihres Werts, beim Rückgeld den Preis getippt; bei der Uhr die
       Zeiger vertauscht, bei halb und Viertel vor schon die nächste Stunde gelesen, nur die Zahl am langen Zeiger
       abgelesen, früher statt später gerechnet.
     - Tagesabläufe (Morgen, Mittag, Abend) brauchen Bilder und kommen mit den Sachaufgaben.

107. **Formenmuster und „Kann das stimmen?“ mit Auswahl** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - Beide haben keine Zahl als Antwort und nutzen darum die Auswahl aus Entscheidung 104.
     - Muster und Folgen S1 (K1) bekommt die Variante `formen`: fünf Formen (●, ▲, ■, ★) im neuen Bild `formen`,
       zwei oder drei wiederholen sich, gefragt ist die sechste. Die vier Formen sind auch die Knöpfe. Die Formen
       sind Zeichen und damit in jeder Sprache gleich; vorgelesen werden sie als Kreis, Dreieck, Quadrat und Stern.
       Denkfehler: die letzte Form noch einmal genommen.
     - Runden und Überschlagen S3 (K4) bekommt die Variante `stimmt`: „Kann das stimmen?“ zu 7 · 389 = 2723 mit Ja
       und Nein. Gezeigt ist das genaue Ergebnis oder eins mit einer Null zu viel oder zu wenig, das weit vom
       Überschlag liegt. Die Hilfen überschlagen wie bei Mal. Denkfehler: das gezeigte Ergebnis ungeprüft geglaubt.
       „Kann“ ist darum neben „Welche“ als Fragewort einer Anweisung erlaubt.
     - Mit nur zwei Knöpfen ist Raten leicht. Deshalb ist „Kann das stimmen?“ nur eine von vier Varianten der Stufe;
       die anderen werden getippt.

108. **Daten und Kombinatorik sind der neunundzwanzigste und dreißigste Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - Beide in `src/knoten/daten.mjs`, mit der Maschine der Größen. Die Maschine nimmt dafür die Stufen und den
       Anfang der Texte als Argument (`baue(art, def, ns)`), eine Aufgabe kann ihre Anweisung selbst nennen und
       Hilfe 2 auslassen.
     - Daten: neue Bildtypen `strichliste` (Fünferbündel mit rotem Querstrich) und `saeulen` (Säulendiagramm mit
       Skala). S1 (K1): Strichliste bis 20 ablesen und Unterschied. S2 (K2): Säulen mit Skala in Zehnern, Werte auf
       den Linien, bis 100, auch alle zusammen. S3 (K3): Werte auch zwischen zwei Linien (45). S4 (K4): Skala in
       Hundertern, Werte bis 1000, und „wie viel mal so viel“. Die Daten kommen aus drei Sachgebieten (Obst, Tiere,
       Farben) und sind fest, damit dieselbe Aufgabe immer gleich aussieht.
     - Liegt die Säule genau auf einer Linie, gibt es keine Hilfe 2, weil sie die Lösung nennen würde (Entscheidung 94).
     - Kombinatorik: eine kurze Geschichte in der Zeile, getippt wird die Zahl der Möglichkeiten. S1 (K1): jedes mit
       jedem (2 Hosen, 3 Pullis) und Türme oder Ketten aus 2 Teilen. S2 (K2): 3 Dinge in einer Reihe, Türme aus 3.
       S3 (K3): zweistellige Zahlen aus Ziffern mit und ohne Wiederholung, drei Sorten. S4 (K4): Händeschütteln
       (ohne Reihenfolge) und Platz 1 und 2 (mit Reihenfolge), Reihen aus 4 und 5.
     - Denkfehler: Bündel als einen Strich gezählt, nur einen Wert statt des Unterschieds, eine Säule vergessen,
       Unterschied statt „mal so viel“; bei Kombinatorik addiert statt jedes mit jedem, nur n statt aller Reihen, mit
       statt ohne Wiederholung und umgekehrt, Handschläge doppelt gezählt.
     - Offen: „Diagramme kritisch lesen“ (S4) braucht Diagramme, die täuschen, und die Auswahl; Baumdiagramme als Bild.
       Zufall und Strategiespiele kommen später.

109. **Sachaufgaben sind der einunddreißigste Knoten** (17. Dezember 2026). → [modell.md](modell.md),
     [leitfaden.md](leitfaden.md)
     - Gebaut in `src/knoten/sach.mjs` mit der Maschine der Größen. Eine kurze Geschichte steht in der Zeile, die
       Antwort wird getippt. In Klasse 1 wird die Geschichte zusammen mit der Anweisung vorgelesen, der Knopf 🔊
       liest sie in jeder Klasse vor.
     - S1 (K1): dazu und weg bis 20, ein Zwanzigerfeld zeigt die Geschichte. S2 (K2): dazu, weg, mehr, weniger bis
       100. S3 (K2): je gleich viele (mal) und gerecht teilen (geteilt). S4 (K3): zwei Schritte mit Geld (Rückgeld
       nach einem Einkauf) und Längen (Rest eines Seils). S5 (K4): mehrere Schritte (Ausflug mit Eintritt und Bus)
       und eine überflüssige Angabe (das Alter des Busses).
     - Hilfe 1 sagt, welche Rechenart passt und warum („Es gehen welche weg. Rechne minus.“), ohne Zahlen. Hilfe 2
       stellt die Rechnung auf, bei zwei Schritten mit dem ersten Schritt schon gerechnet.
     - Denkfehler: falsche Rechenart, plus statt mal, minus statt geteilt, nach dem ersten Schritt aufgehört, nur ein
       Stück gerechnet, die überflüssige Zahl mitgerechnet.
     - Zwischen Zahl und Einheit steht ein geschütztes Leerzeichen, damit „8 €“ nicht umbricht.
     - Offen: Plausibilität (S5) kommt über „Kann das stimmen?“ bei Runden (Entscheidung 107); Rechengeschichten zu
       eigenen Bildern statt des Zwanzigerfelds.

110. **Geometrie, erster Teil: Ebene Figuren sowie Umfang und Fläche** (17. Dezember 2026). Das sind der
     zweiunddreißigste und dreiunddreißigste Knoten. → [modell.md](modell.md), [leitfaden.md](leitfaden.md)
     - Gebaut in `src/knoten/geometrie.mjs` mit der Maschine der Größen. Drei neue Bilder: `figuren` (Vielecke und
       Kreise, die Punkte rechnet das Modul aus, gedreht und in vier Farben), `kaestchen` (Raster mit farbigen
       Einheitsquadraten) und `rechteck` (Rechteck mit Seitenlängen in cm).
     - Ebene Figuren. S1 (K1): Dreiecke, Vierecke oder Kreise zwischen anderen Figuren zählen. S2 (K2): Ecken eines
       Vielecks zählen, Quadrate zwischen Rechtecken zählen, auch gedreht. S3 (K3): rechte Winkel zählen und Paare
       paralleler Seiten zählen. S4 (K4): Quadrat, Rechteck, Raute oder Parallelogramm benennen. Nur das Benennen hat
       keine Zahl als Antwort und nutzt deshalb die Auswahlknöpfe (Entscheidung 104). Die Maschine nimmt dafür eigene
       Optionen an (`a.optionen`, Texte `geo.wahl.*`).
     - Umfang und Fläche. S1 (K2): Kästchen einer Figur zählen, Kästchenseiten am Rand zählen. S2 (K3): zwei
       Figuren durch Auslegen vergleichen (Rot minus Blau), größere Figuren auszählen. S3 (K4): Umfang und
       Flächeninhalt von Rechtecken mit Seitenlängen bis 12 cm.
     - Die Figuren aus Kästchen wachsen aus festem Zufall: dieselbe Aufgabe sieht immer gleich aus.
     - Beim Zählen gibt es keine Hilfe 2, wie bei den Daten. Hilfe 1 sagt, woran man die Figur oder den Winkel
       erkennt, ohne die Lösung zu nennen. Denkfehler: alle Figuren gezählt, Rechtecke als Quadrate gezählt, alle
       Ecken statt der rechten Winkel, Fläche statt Umfang und umgekehrt, nur zwei Seiten addiert, nur die rote
       Figur, beim Benennen nur die Seiten oder nur die Winkel geprüft.
     - Lange Wörter auf den Auswahlknöpfen (Parallelogramm) stehen zu zweit in einer Reihe und kleiner.
     - Offen: genau zeichnen (S4) braucht ein Zeichenfeld und bleibt draußen. Körper, Würfelbauwerke, Symmetrie,
       Lage und Vergrößern folgen als zweiter Teil.

111. **Geometrie, zweiter Teil: Lage und Wege, Würfelbauwerke, Körper, Spiegeln und Symmetrie, Vergrößern und
     Verkleinern** (17. Dezember 2026). Damit sind alle Knoten der Leitidee Raum und Form spielbar, zusammen
     achtunddreißig Knoten. → [modell.md](modell.md), [leitfaden.md](leitfaden.md)
     - Gebaut in `src/knoten/raum.mjs` mit der Maschine der Größen. Neue Bilder: `wuerfel` (Würfelbauwerk schräg
       von vorne, aus den Turmhöhen gezeichnet) und `koerper` (Würfel, Quader, Kugel, Zylinder, Kegel, Pyramide).
       Das Bild `kaestchen` kann jetzt auch Zeichen in Kästchen (Formen, S und Z, Zahlen im Bauplan), eine
       gestrichelte Spiegelachse und Spaltennummern zeigen.
     - Lage und Wege. S1 (K1): Wo liegt eine Form von einer anderen aus (links, rechts, oben, unten)? S2 (K2):
       Einen Weg aus Pfeilen gehen und die Form am Ziel wählen. S3 (K3): Die Schritte von S nach Z zählen, zur Seite
       und nach oben oder unten. S4 (K4): Einen Pfeil um ¼, ½ oder ¾ drehen.
     - Würfelbauwerke. S1 (K1): Würfel in einer Reihe zählen, alle sichtbar. S2 (K2): zwei Reihen, auch verdeckte
       Würfel zählen. S3 (K3): Baupläne zusammenrechnen und eine fehlende Zahl im Bauplan ergänzen. S4 (K4): Quadrate
       der Ansicht von vorne, oben und rechts zählen.
     - Körper. S1 (K1): Würfel und Kugel benennen, sagen, ob ein Körper rollt. S2 (K2): Ecken, Kanten und Flächen von
       Würfel und Quader. S3 (K3): in einer Gruppe die Körper zählen, die rollen oder nur ebene Flächen haben. S4
       (K4): Quader, Zylinder, Kegel, Pyramide benennen, die Pyramide zählen, Würfelnetze erkennen. Ob ein Netz ein
       Würfel wird, prüft das Modul, indem es den Würfel über das Netz rollt: jedes Kästchen muss eine andere Seite
       treffen.
     - Spiegeln und Symmetrie. S1 (K1): Passt die Figur beim Falten an der Achse? S2 (K2): Symmetrieachsen ebener
       Figuren zählen. S3 (K3): fehlende Kästchen des Spiegelbilds zählen. S4 (K4): ein Kästchen an der Achse spiegeln
       und die Spalte nennen.
     - Vergrößern und Verkleinern. S1 (K4): Seiten verdoppeln und halbieren, die Fläche bei doppelten Seiten. S2
       (K4): Maßstab 1 : 10 und 1 : 100 in beide Richtungen.
     - Wo die Antwort keine Zahl ist (Richtung, Form, Pfeil, Körpername, ja oder nein), wird gewählt
       (Entscheidung 104). Lange Wörter auf den Knöpfen stehen ab sechs Buchstaben zu zweit in einer Reihe.
     - Die Anweisungen brauchen neue Wörter: die Verben „Gehe“, „Drehe“ und „Spiegle“ und die Fragewörter „Wo“ und
       „Wie“. Die Regel bleibt sonst gleich: am Anfang ein Verb oder ein Fragewort, Fragen enden mit „?“.
     - Denkfehler: Seiten vertauscht, Pfeile oben und unten oder links und rechts vertauscht, falsch herum gedreht,
       nur die vorderen Würfel, nur die sichtbaren Ecken, Felder statt Würfel, alle Würfel statt der Ansicht, Würfel
       und Quader oder Kegel und Zylinder verwechselt, die Achse als Kästchen mitgezählt, nur eine Seite verdoppelt,
       doppelte statt vierfacher Fläche, beim Maßstab Zentimeter statt Meter.
     - Offen: Zeichnen (Körper skizzieren, Spiegelbilder zeichnen, Symmetrieachsen einzeichnen) braucht ein
       Zeichenfeld. Hier wird gezählt und gewählt.

112. **Zeichenfeld: Antworten im Kästchenraster einzeichnen** (17. Dezember 2026). → [leitfaden.md](leitfaden.md),
     [modell.md](modell.md), [datenmodell.md](datenmodell.md)
     - Neue Eingabe `raster`: Das Kästchenbild der Aufgabe wird zum Zeichenfeld. Das Kind tippt freie Kästchen an
       (noch einmal tippen nimmt sie wieder weg), die Kästchen der Aufgabe bleiben fest. Unten stehen nur
       „Löschen“ und Fertig, das Antwortfeld in der Zeile zeigt, wie viele Kästchen gezeichnet sind.
     - Antippen statt freihändig zeichnen: Im Raster ist eine Zeichnung eindeutig richtig oder falsch, Kinder in
       Klasse 3 und 4 zeichnen im Heft genauso Kästchen für Kästchen, und es geht mit dem Finger auf dem Handy.
     - Eine Zeichnung ist ein Text aus Kästchen („x,y x,y …“, sortiert), Hilfen in `src/raster.mjs`. Bei freien
       Aufgaben (`frei`) zählt nur die Form, nicht die Stelle im Raster.
     - Drei neue Varianten: Ebene Figuren S4 `zeichnen` (Rechteck mit Länge und Höhe genau zeichnen; Denkfehler
       vertauscht, nur der Rand), Spiegeln und Symmetrie S3 `zeichnen` (Spiegelbild an der Achse einzeichnen; Denkfehler
       nur verschoben) und Vergrößern S1 `raster` (Figur doppelt so groß zeichnen; Denkfehler gleich groß, nur
       breiter).
     - Die Lösung einer Zeichnung steht als Bild da (grün im Raster), nicht als Text. Deshalb prüft `pruefeHilfen`
       bei Zeichnungen nicht, ob der Lösungssatz die Lösung nennt. Fehler finden (Entscheidung 63) gibt es hier nicht,
       weil sich eine falsche Zeichnung nicht vormachen lässt.
     - Neues Anweisungsverb „Zeichne“.
     - Offen: Symmetrieachsen einzeichnen (eine Linie statt Kästchen) und Körper skizzieren bleiben draußen.

113. **Zeichnen, zweiter Teil: Symmetrieachsen, Körper skizzieren, Würfelnetz ergänzen; Fehler bei Würfelnetzen
     behoben** (17. Dezember 2026). → [leitfaden.md](leitfaden.md), [modell.md](modell.md)
     - Symmetrieachsen als Linie (Spiegeln und Symmetrie S2, `einzeichnen`): Das Kind tippt Rasterlinien an, jede
       innere Linie hat einen breiten Streifen zum Antippen. Die Antwort ist die Menge der Linien („s4 w3“, `modus:
       'linien'`). Welche Linien Achsen sind, rechnet das Modul an der Figur aus. Denkfehler: nur eine von zwei Achsen.
     - Körper skizzieren (Körper S3, `skizze`): Über dem Zeichenfeld steht ein Quader aus Würfeln (`vorlage` im
       Kästchenbild), das Kind zeichnet die Ansicht von vorne oder oben als Rechteck. Die Stelle zählt nicht.
       Denkfehler: die andere Ansicht. Ein Schrägbild freihändig zu skizzieren lässt sich im Raster nicht eindeutig
       prüfen; die Ansicht ist die Skizze, die Kinder in Klasse 3 im Heft zeichnen.
     - Würfelnetz ergänzen (Körper S4, `netz_ergaenzen`): Fünf Kästchen stehen fest, das Kind zeichnet das sechste.
       Richtig ist jedes Kästchen, mit dem sich das Netz zum Würfel faltet, nicht nur das eine aus der Lösung.
     - Fehler behoben: Beim Abrollen nach rechts drehte der Würfel falsch. Dadurch galten 13 der 60 Aufgaben „Kann man
       daraus einen Würfel falten?“ (Entscheidung 111) als falsch bewertet. Jetzt prüft ein Test, dass von den 35
       Hexominos genau die 11 bekannten Würfelnetze erkannt werden, unabhängig von der Reihenfolge. Die Prüfung steht
       jetzt in `src/raster.mjs`.
     - Damit sind alle Stufen der Leitidee Raum und Form spielbar. Was weiter fehlt: freihändiges Zeichnen.

114. **Tag nach der Uhr des Geräts; schnellere Tests bei Pull Requests** (18. Dezember 2026).
     → [datenmodell.md](datenmodell.md), README
     - `heute()` lieferte das Datum in UTC. In Hamburg zählte Spielen nach Mitternacht bis 1 Uhr (Sommer 2 Uhr)
       noch zum Vortag, in Nepal bis 5:45 Uhr. Das verfälschte „an zwei verschiedenen Tagen bestanden“ und die
       Nachprüfung nach 30 Tagen. Jetzt gilt das Datum nach der Uhr des Geräts. Gespeicherte Tage bleiben, wie sie
       sind; höchstens eine Station kurz nach Mitternacht steht dort einen Tag zu früh.
     - Die Prüfung „nie das Beispiel, keine Frage doppelt“ über alle Stufen lief mit 150 Seeds und brauchte fast die
       ganze Testzeit. Bei Pull Requests laufen jetzt 30 Seeds (alle Tests in etwa 30 statt 80 Sekunden), auf `main`
       und mit `npm run test:gruendlich` weiter alle 150.
     - README: Der Abschnitt „Offen“ nannte Geometrie noch als offen; offen sind Zuordnungen, Zufall und NIM.

115. **Noten nach jeder Station, freiwillig; höchstens 1 000 Stationen je Kind** (18. Dezember 2026).
     → [datenmodell.md](datenmodell.md), README
     - Auf Wunsch eines Kindes: Jede Station kann eine Schulnote bekommen. Punkte je Frage nach dem Versuch, mit dem
       sie gelöst wurde: beim ersten 1, beim zweiten ½, beim dritten ¼, nach drei Fehlversuchen 0. Aus dem Anteil
       der 10 Punkte die Note: ab 90 % eine 1, ab 80 % eine 2, ab 65 % eine 3, ab 50 % eine 4, ab 25 % eine 5,
       darunter eine 6 (`src/noten.mjs`). Sie steht am Ende der Station unter dem Ergebnis, mit den Punkten.
     - Manche Eltern wollen keine Noten. Deshalb ist es eine Einstellung je Kind im Profil auf der Elternseite
       (`noten`), Standard aus. Die Note ändert nichts am Lernstand: Ob eine Stufe sitzt, entscheidet weiter
       `bewerteStation`. Gespeichert wird dafür nichts Neues, der Versuch steht schon in `hilfen`.
     - Höchstens 1 000 Stationen je Kind (etwa 1 MB, der `localStorage` fasst rund 5 MB). Danach fällt mit jeder
       neuen Station die älteste weg (`kuerzen`). Weil der Lernstand aus den Ereignissen nachgerechnet wird, ersetzt
       ein neues Ereignis `stand` die weggefallenen: die gekonnten Stufen und die Klasse zu dem Zeitpunkt. Was gekonnt
       war, bleibt gekonnt; nur Unentschiedenes an den alten Stationen geht verloren (siehe datenmodell.md). Die
       Zahl der Stationen auf der Elternseite, im Bericht und für die Erinnerung an die Sicherung zählt die
       ersetzten mit. Speicherformat Version 4.

### Profil antippen startet die passende Station (18. Dezember 2026)

116. **Das Kind tippt auf sein Profil, das Spiel startet die passende Station.** Bisher musste das Kind erst die
     Art (Reiter) und dann die Stufe wählen. Das ist für Kinder in Klasse 1 und 2 zu viel, und die Auswahl aus
     Regel 4 (`heuteDran`, Entscheidung 64) kam im Spiel gar nicht an. → [modell.md](modell.md),
     [datenmodell.md](datenmodell.md), README
     - Das Spiel beginnt immer auf der Startseite „Wer spielt?“, auch bei nur einem Kind. Ein Tipp auf den Namen
       startet sofort eine Station. Neben jedem Namen führt „Selbst aussuchen“ zur bisherigen Stufenwahl.
     - Welche Station (`naechsteStation` in `app/speicher.mjs`): aus `heuteDran`, nur spielbare Arten und wählbare
       Stufen. Zuerst eine fällige Wiederholung (Rückschritt, Ursache, Nachprüfung, Auffrischen). Sonst eine Stufe
       der Front: was wackelt, dann Stufen der eigenen Klasse oder darunter vor Stufen aus höheren Klassen (weniger
       Sterne zuerst), dann was am längsten nicht dran war. Bei Gleichstand, etwa bei einem neuen Kind: Stoff früherer
       Klassen zuerst, dann nach Leitidee (Zahl und Operation zuerst), dann in der Reihenfolge der Arten. Ein neues
       Kind beginnt so mit Zahlen darstellen und ordnen, nicht nach dem Alphabet mit Ebene Figuren.
     - Die Klasse wirkt zweimal: Die Front öffnet keinen Knoten mehr als eine Klasse über der des Kindes
       (Entscheidung 60), und unter dem Rest kommt der Stoff der eigenen Klasse vor dem Vorgriff.
     - Dieselbe Stufe kommt nicht zweimal hintereinander, wenn es etwas anderes gibt. Eine Stufe, die wackelt, kommt
       mit der übernächsten Station wieder. Ist nichts Spielbares dran, öffnet sich die Stufenwahl.
     - Über dem Fortschritt steht jetzt, welche Station läuft („Zahlen darstellen und ordnen · Stufe 3“), weil das
       Kind sie nicht selbst gewählt hat. Am Ende der Station startet „Weiter üben“ die nächste passende Station;
       „Noch einmal“ und „Andere Stufe“ bleiben. „Zurück“ führt dorthin, woher das Kind kam.
     - Am Lernstand ändert sich nichts: Ob eine Stufe sitzt, entscheidet weiter die Bewertung der Station.

### Technische Dokumentation (19. Dezember 2026)

117. **Eine technische Dokumentation gibt den Überblick für Entwickler.** Bisher stand das Technische verteilt in
     README, modell.md, datenmodell.md und leitfaden.md. → [technik.md](technik.md), README
     - `docs/technik.md` beschreibt Architektur, Module, Datenmodell, Speicher, Tests, CI und Deployment an einer
       Stelle, mit einem Bild der Schichten.
     - Die Regeln bleiben, wo sie sind: technik.md fasst nur zusammen und verweist. Ändert sich eine Regel, wird
       technik.md mit angepasst, wo sie sie nennt.

### Englisch (25. Dezember 2026)

118. **Das Spiel gibt es auch auf Englisch, frei übertragen statt Satz für Satz.** Deutsch bleibt, Lernstände auch.
     → `src/sprache/en.mjs`, [mehrsprachigkeit.md](mehrsprachigkeit.md)
     - Der englische Katalog ist eigenständig geschrieben, so wie man es Kindern auf Englisch sagt. Dieselben Regeln
       gelten wie im Deutschen: Anweisung höchstens 6 Wörter, Hilfe 1 verrät nichts, Hilfe 2 endet offen.
       `pruefeDarstellung` und `pruefeHilfen` prüfen beide Sprachen.
     - Schreibweise: britisches Englisch, `×` und `÷`, `12,500` und `2.05`, Stellen H T O. In Hilfen stehen Stellen
       als Wort („4 tens“), weil „4O“ wie 40 aussieht. Auf Karten steht F für „finish“ statt Z für Ziel.
     - „Klasse“ heißt „Grade“, denn der Lehrplan bleibt der Hamburger; ein britisches „Year“ wäre um ein Jahr
       verschoben. Statt der Note 1 bis 6 steht A bis F mit denselben Grenzen. Euro und Cent bleiben.
     - Die Sprache des Geräts gilt für Startseite und Elternseite und wird dort umgeschaltet. Im Profil kann ein Kind
       eine eigene Sprache haben, sonst gilt die des Geräts. Beim ersten Start entscheidet der Browser; wo schon
       Kinder spielen, bleibt es bei Deutsch. Ein Link mit `?lang=en` öffnet das Spiel auf Englisch.
     - Die Sprache des Geräts steht nicht in der Sicherung, die des Kindes schon. Ein Sprachcode, den eine Fassung
       nicht kennt, kostet kein Kind: Es gilt dann die Sprache des Geräts.
     - Der Zahlenstrahl lässt am Rand so viel Platz, wie die längste Beschriftung braucht.

### Einfacher zu „gekonnt“ (26. Dezember 2026)

119. **Zweimal nacheinander bestanden heißt gekonnt, auch am selben Tag.** Ersetzt 10. → `stufeGekonnt` und
     `BESTANDEN_IN_FOLGE` in `src/hamburg.mjs`, `lernstand` in `src/datenmodell.mjs`, [modell.md](modell.md) Regel 2
     - Zwei verschiedene Tage sind nicht mehr nötig. Wann eine Station bestanden ist (8 ohne Hilfe, 9 insgesamt),
       bleibt gleich, ebenso die Nachprüfung nach 30 Tagen.
     - Nacheinander heißt: zwei Stationen dieser Stufe hintereinander. Stationen anderer Stufen dazwischen stören
       nicht. Eine nicht bestandene Station dieser Stufe fängt die Zählung neu an.
     - Die Regel gilt rückwirkend, weil der Lernstand aus allen Stationen neu gerechnet wird: Wer eine Stufe schon
       zweimal nacheinander am selben Tag bestanden hat, kann sie jetzt.
     - Kein Kind verliert etwas: Für Stationen bis 31. Dezember 2026 (`ALTE_REGEL_BIS`) gilt daneben die alte Regel.
       Sonst wäre eine Stufe mit bestanden, nicht bestanden, am nächsten Tag bestanden plötzlich wieder offen.

### Nepali (26. Dezember 2026)

120. **Das Spiel gibt es auch auf Nepali, frei übertragen.** Deutsch, Englisch und alle Lernstände bleiben. Löst die
     Zurückstellung aus 59 ab. → `src/sprache/ne.mjs`, [mehrsprachigkeit.md](mehrsprachigkeit.md)
     - Gewählt wird Nepali wie Englisch (118): auf der Startseite, je Kind im Profil oder mit `?lang=ne`.
     - Ziffern 0 bis 9, weil das Kind in Hamburg so rechnet und der Prüfer so bleibt. Gruppiert wird nach Lakh
       (`3,45,678`), damit Schreibweise, Zahlwort und Stellenwerttafel (लाख, दश लाख) zusammenpassen.
     - Im Nepali steht das Verb am Satzende. `pruefeDarstellung` prüft es dort. Die Rechenzeile darf der Katalog mit
       `ordne` umstellen; Felder, Antworten und Gespeichertes ändern sich dadurch nicht.
     - Die Grenze von 90 Zeichen je Hilfe zählt sichtbare Zeichen, ohne die Vokalzeichen am Buchstaben.
     - Keine mitgelieferte Schrift: Die üblichen Geräte haben Devanagari. Fehlt eine Stimme für Nepali, liest Hindi vor.
     - Auf Karten steht सु (सुरु) für den Start und ल (लक्ष्य) für das Ziel. Der Start ist dafür eine Meldung (`raum.start`).
     - Die siebenspaltige Tafel beim schriftlichen Plus passt jetzt in jeder Sprache auf 360 px. Bisher waren dort rechts
       die Einer abgeschnitten.

### Konzept: Forest of Numbers (28. Dezember 2026)

121. **Ziel ist ein einziges Spiel ohne Wörter für Kinder von 6 bis 12 Jahren weltweit: Forest of Numbers.** Es lehrt
     mathematische Ideen mit Bildern und ist keine Aufgabensammlung. Gebaut war an dem Tag noch nichts (der erste Ort folgt in 122), das Spiel mit Text
     läuft weiter, bis das neue dieselben Ideen abdeckt. → [konzept.md](konzept.md)
     - **Eine Fassung ohne Wörter**, kein Modus neben dem Text. In der Ansicht des Kindes stehen nur Zahlen und
       Zeichen, Text hat nur die Elternseite. Für das neue Spiel gilt „Wörter wie im Schulheft haben Vorrang“ (88)
       nicht mehr. Ändert das Ziel von 118 und 120: Die Sprachen bleiben für die Elternseite.
     - **Verstehen zuerst:** Jeder Ort ist eine Idee in vier Phasen (Spielen, Entdecken, Verbinden, Anwenden). Nur
       Anwenden zählt für „gekonnt“. Jede Rechnung lässt sich als Bild öffnen, ein Fehler wird im Bild gezeigt.
     - **Die Welt ist ein Wald, der wächst.** Aufgabenart, Stufe, Kante und Front werden Ort, Wachstum, Weg und
       leuchtende Orte. Keine Punkte, Münzen, Leben, Ranglisten oder Serien.
     - **Kinder müssen es lieben.** Das wird geprüft wie das Lernen: Der Pilot besteht nur, wenn die meisten Kinder
       am nächsten Tag wieder spielen wollen.
     - **Start nach Alter statt nach Klasse.** Eine Sprungprüfung gibt es weiter nicht (wie bisher).
     - **11 und 12 Jahre:** Die Themen wählen wir selbst (Brüche, Dezimalzahlen, negative Zahlen, Verhältnis und
       Prozent, Unbekannte, Winkel, Koordinaten, Volumen) und gleichen sie später mit einem Lehrplan ab.
     - **Web-App, die vollständig auf dem Gerät läuft.** Kein App-Store, kein Server, kein Konto (wie 25 bis 28).
     - Zuerst ein Pilot mit drei Ideen: Ergänzen zur 10, Zehner und Einer, Malnehmen als Reihen.

### Forest of Numbers: erster Ort (28. Dezember 2026)

122. **Der erste Ort ist gebaut, als rohes Spielzeug mit einfachen Formen: „Ergänzen zur 10“.** Er steht auf einer eigenen
     Seite, `wald.html`, neben dem Spiel mit Text. So lässt sich mit Kindern prüfen, ob das Spielen Freude macht, bevor
     Bilder gezeichnet und weitere Orte gebaut werden (121). → [konzept.md](konzept.md), `src/wald/zehn.mjs`, `app/wald.mjs`
     - **Vier Phasen:** Spielen (Zehnerfeld frei antippen, daneben zählen zwei Zahlen mit: belegt und frei; weiter geht
       es, wenn das Feld zweimal voll war), Entdecken (die Hand macht ein Beispiel vor, dann 5 Rätsel: Welches Bündel
       Punkte macht die 10 voll?), Verbinden (6 Rätsel: zweimal die Brücke aus 10 Brettern, zweimal Bild mit Rechnung
       und Ziffern zur Auswahl, zweimal nur die Rechnung mit Ziffernblock), Anwenden (10 Rechnungen in den Formen
       7 + ☐ = 10, ☐ + 7 = 10 und 10 − 7 = ☐).
     - **Kein Kreuz, das Bild spielt die Antwort aus:** Zu wenig lässt Plätze leer (im Feld gestrichelt, an der Brücke
       fällt das Wesen ins Wasser), zu viel passt nicht hinein (Punkte fallen herunter, Bretter liegen im Weg). Nach zwei
       falschen Versuchen zeigt die Hand die Lösung.
     - **Das Auge** öffnet eine Rechnung als Bild. Das zählt als Hilfe.
     - **Nur Anwenden zählt,** mit der Regel der Station (8 ohne Hilfe, 9 richtig): „ohne“ ist der erste Versuch ohne
       Auge, „mit“ selbst gelöst mit Auge oder im zweiten Versuch, „falsch“ von der Hand gezeigt.
     - **Der Ort ist ein Baum,** der mit jeder geschafften Phase wächst und nie schrumpft. Nach bestandenem Anwenden
       trägt er 10 Früchte. Danach bleiben Anwenden und das freie Spiel offen.
     - **Vorläufig für sich:** Der Ort speichert nur, wie weit der Baum gewachsen ist (`primary-math-wald-zehn`), ohne
       Profil und ohne Lernstand. Die Verbindung zum Modell kommt, wenn das Spielzeug bei Kindern besteht.
     - **Vorläufig getippt statt gezogen,** weil Tippen auf jedem Gerät sicher geht. Ziehen kommt mit den echten Bildern.
     - **Noch nicht gebaut:** der Bildschirm, der in der ersten Minute die Zeichen lehrt, der Begleiter, der schlüpft,
       die Lichtung, Ton, die Rückkehr zum Bild nach einem nicht bestandenen Anwenden, die Orte „Zehner und Einer“ und
       „Malnehmen als Reihen“.

### Forest of Numbers: eigenes Repository (28. Dezember 2026)

123. **Forest of Numbers wird in einem eigenen Repository weiterentwickelt:
     [ahaluma/forest-of-numbers](https://github.com/ahaluma/forest-of-numbers).** Das Spiel ohne Wörter ist ein neues
     Produkt mit eigenen Regeln und soll nicht an das Spiel mit Text gebunden sein. Ändert 121 und 122: Konzept,
     Entscheidungen und der erste Ort stehen jetzt dort (als Entscheidungen 1 bis 3).
     - Hier wird am Spiel ohne Wörter nichts mehr geändert. `wald.html` mit `app/wald.mjs`, `app/wald.css` und
       `src/wald/` bleibt als Stand vom 28. Dezember 2026 stehen, bis das neue Repository veröffentlicht ist, und wird
       dann entfernt.
     - Der Aufgabenwald bleibt hier. Das neue Repository übernimmt ihn, sobald seine Orte den Lernstand brauchen.
     - [konzept.md](konzept.md) bleibt als Stand vom 28. Dezember 2026. Die gültige Fassung steht im neuen Repository.

## Noch offen

- Stufen für Klasse 4 mit einer Lehrkraft oder einem Hamburger Schulbuch abgleichen.
- Wechsel zu IndexedDB, wenn der Speicherstand groß wird (66).
- Nepali von jemandem gegenlesen lassen, der es in der Grundschule unterrichtet (120).
- `wald.html`, `app/wald.*` und `src/wald/` entfernen, sobald Forest of Numbers aus dem eigenen Repository veröffentlicht ist (123).

Vorschlag vom 15. Dezember 2026, noch nicht angenommen:

- **Klasse 4:** Die jetzigen Stufen gelten und werden mit den KMK-Bildungsstandards Mathematik Primarbereich
  abgeglichen. Eine Lehrkraft prüft später, als Verbesserung, nicht als Voraussetzung.
