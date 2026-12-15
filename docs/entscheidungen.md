# Entscheidungen

Jede Entscheidung zum Modell steht hier mit Datum, sobald sie gefallen ist. Die Details stehen in
[modell.md](modell.md) und [datenmodell.md](datenmodell.md), der Code in `src/`.

## 15. Dezember 2026

### Graph

1. **Mehrere Vorgänger erlaubt.** Gespeichert wird ein Graph ohne Kreise. Als Wald gezeichnet wird er über
   den Hauptvorgänger jeder Art.
2. **Nur UND.** Eine Stufe öffnet sich erst, wenn alle zwingenden Vorgänger gekonnt sind. Kein ODER.
3. **Rückschritt Schritt für Schritt.** Erst die direkten Vorgänger prüfen, nur bei einer Lücke eine Ebene tiefer.
4. **Zwingende und empfohlene Kanten.** Empfohlene Kanten sperren nichts, sie bestimmen nur die Reihenfolge.
5. **So viele Stufen wie nötig.** Jede Art hat 2 bis 7 Stufen, je nach Inhalt.

### Klasse und Lernstand

6. **Die Klasse ist ein Wegweiser.** Innerhalb eines offenen Knotens entscheidet nur der Lernstand, welche
   Stufe drankommt.
7. **Neue Knoten höchstens eine Klasse voraus.** Ein Knoten öffnet, wenn seine Voraussetzungen sitzen und seine
   Startklasse höchstens eine Klasse über der des Kindes liegt.

### Wann eine Stufe gekonnt ist

8. **Station mit 10 Fragen.** Gekonnt bei mindestens 8 richtig ohne Hilfe und 9 insgesamt.
9. **Auswahlfragen strenger.** Bei 2 bis 3 Knöpfen: 10 von 10 richtig, mindestens 9 ohne Hilfe.
10. **An zwei verschiedenen Tagen** bestehen, jedes Mal mit neuen Fragen.
11. **Nach gezeigter Lösung zählt nichts.**
12. **Nachprüfen nach 7, 30 und 90 Tagen**, danach alle 90 Tage. Misslingt es, wird gezielt zurückgestuft.

### Scheitern und Prüfstation

13. **Gescheitert** ist eine Station mit weniger als 5 von 10 richtig, auch mit Hilfe. Zweimal hintereinander
    gescheitert führt zur Prüfstation.
14. **Prüfstation: 5 Fragen je direktem Vorgänger**, auf genau der Stufe, die die gescheiterte Stufe voraussetzt.
15. **Ein Vorgänger sitzt bei mindestens 4 von 5 richtig ohne Hilfe**, bei Auswahlfragen bei 5 von 5. Antworten
    mit Hilfe zählen in der Prüfstation nicht.
16. **Sitzen alle Vorgänger**, geht es nicht weiter zurück. Die Stufe bleibt in der Front und wird mit Beispiel
    und Hilfen weiter geübt.

### Stationen

17. **Ein Modul je Aufgabenart**, die Stufen sind nur Einstellungen.
18. **Lösung zuerst.** Der Erzeuger wählt die Lösung und baut die Aufgabe rückwärts.
19. **Der Prüfer rechnet nach**, statt zu vergleichen. Mehrere richtige Lösungen sind möglich, „07“ gilt wie 7.
20. **Beispiel = einfachste Aufgabe der Stufe**, die den Kniff noch zeigt, nie eine der 10 Fragen.
21. **10 Fragen in einem Stapel**, verschieden, jede Variante dabei. Eine Wiederholung bekommt einen neuen Stapel.
22. **Darstellung hochkant**, eine Frage je Bildschirm: Anweisung (Verb zuerst, höchstens 6 Wörter),
    Rechenzeile, Bild wie im Übungsheft, Eingabe unten.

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

29. **Start im Profil: leicht, mittel oder stark.** Das Profil legt fest, wo das Kind im Wald beginnt.
    Standard ist mittel.
    - **leicht:** Alles bis zwei Klassen unter der eigenen gilt als gekonnt, das Kind wiederholt die Klasse davor.
    - **mittel:** Alle früheren Klassen gelten als gekonnt, das Kind beginnt am Anfang seiner Klasse.
    - **stark:** Wie mittel, dazu die erste Stufe der eigenen Klasse in jeder Art, das Kind beginnt mitten in seiner Klasse.

    Die Stufen vom Start werden nicht nachgeprüft. Ein zu hoher Start wird über den Rückschritt korrigiert,
    ein zu tiefer über Sprünge.

### Mehrsprachigkeit

30. **Mehrsprachig von Anfang an.** Module liefern Meldungen `{ id, werte }` statt fertiger Sätze. Je Sprache gibt
    es einen Katalog, `sage(meldung, sprache)` macht den Text, mit Deutsch als Rückfall.
31. **Zahlen, Mehrzahl und Rechenzeichen schreibt der Katalog**, nicht das Modul.
32. **Gespeichert werden nie Texte**, nur ids und Werte.
33. **Das Kind hat seine Sprache im Profil**, die Elternseite folgt dem Gerät. Code und Doku bleiben Deutsch.

34. **Sprachen: Deutsch, dann Englisch und Nepali.**

Einzelheiten in [mehrsprachigkeit.md](mehrsprachigkeit.md).

### Erster Knoten: Zahlen darstellen und ordnen

35. **Der erste Knoten ist „Zahlen darstellen und ordnen“**, mit allen fünf Stufen. Er ist eine Wurzel und
    Grundlage für fast alle anderen Arten.
36. **Ein Knoten je Datei** unter `src/knoten/`. Stapel, Prüfer, Hilfen, Beispiel und Knöpfe bleiben gemeinsam
    in `src/stationen.mjs`.
37. **Varianten je Stufe** wie in [modell.md](modell.md#erster-knoten-zahlen-darstellen-und-ordnen): Menge,
    Zahlbild, Zahlenreihe, Stellenwert, Vorgänger und Nachfolger, Ordnen, Hunderterfeld, Nachbarzehner und
    -hunderter, Bündeln, Stelle ablesen, Zahlwort.
38. **Vergleichen wird als Ordnen von drei Zahlen geübt**, mit getippter Antwort. Knöpfe mit <, > und = wären
    Auswahlfragen mit der strengeren Regel und leicht zu raten.
39. **Aufgaben locken typische Fehler hervor:** Etwa jede dritte Zahl ab 100 hat eine Null im Innern, und die
    Zahlen zum Ordnen ähneln sich (Zahlendreher, Nachbarn an einer Stelle).
40. **Hilfebilder verraten die Lösung nicht.** Beim Bündeln und beim Zahlwort ist die Stellenwerttafel leer.
41. **Zahlen ab 10 000 mit Lücke** (340 500) wie im Schulbuch. Als Antwort gelten auch „340 500“ und
    Devanagari-Ziffern.
42. **Zahlwörter wie in der Grundschule:** zusammengeschrieben, „einhundert“, „eintausend“.
43. **Der Knoten ist mehrsprachig gebaut:** Anweisungen, Hilfen, Fehlerhinweise, Stellenkürzel und Zahlwörter
    sind Meldungen mit id, der deutsche Katalog steht in `src/sprache/de.mjs`. Ein Test prüft, dass jede id
    dort einen Text hat.

### Erstes Spiel im Browser

44. **Spielbar zum Ausprobieren auf GitHub Pages.** Die Seite liegt im Repository selbst: `index.html` im
    Hauptordner, die Oberfläche in `app/`, dazu `.nojekyll`. GitHub Pages veröffentlicht den Zweig `main` aus dem
    Hauptordner, ohne Bauschritt. Die Browser-Module laden `src/` direkt, darum nur relative Importe ohne `node:`.
45. **Erst nur der Knoten Zahlen darstellen und ordnen, Stufe frei wählbar.** Kein Profil, kein Wald und noch
    nichts gespeichert. Eine Runde ist eine Station mit 10 Fragen und endet mit der Bewertung aus `bewerteStation`.
46. **Hilfen im Spiel:** Jede falsche Antwort bringt die nächste Hilfe, der Knopf „Hilfe“ ebenso. Hilfe 1 ist der
    Hinweis zum erkannten Denkfehler, ohne erkannten Fehler kommt gleich Hilfe 2 (erster Schritt), Hilfe 3 zeigt die
    restlichen Schritte. Ab Hilfe 1 ist das Hilfebild da. Falsch nach Hilfe 3 zeigt die Lösung, die Frage zählt als
    falsch. Der Ablauf steht ohne Bildschirm in `app/ablauf.mjs` und wird getestet.
47. **Auch die Knöpfe der Oberfläche sind Meldungen** (`app.*` im deutschen Katalog). Die Anweisung lässt sich
    vorlesen (Sprachausgabe des Browsers).
48. **Noch ohne Service Worker.** Installieren und offline kommen mit der eigentlichen App, damit beim Ausprobieren
    keine alte Fassung im Zwischenspeicher hängt.
49. **Stapel nachstellen mit `?seed=`.** Mit `?seed=123` in der Adresse kommt immer derselbe Stapel. So lässt sich ein
    gemeldeter Fehler genau nachspielen. Anlass war ein Hänger nach der letzten richtigen Antwort einer Station:
    Die Oberfläche wollte die nächste Frage zeichnen, die es nicht mehr gab. Jetzt merkt sie sich die gezeigte Frage.
50. **Stellenschreibweise wie im Schulbuch: 4Z 1E.** Ziffer und Stellenkürzel stehen ohne Lücke zusammen, eine
    Lücke steht nur zwischen den Stellen. Das gilt in der Rechenzeile (auch vor einem Feld: ☐Z) und in den Texten
    der Hilfen. Die Schreibweise macht der Katalog der Sprache, die Module liefern weiter Ziffer und Kürzel getrennt.
51. **Hilfebild beim Stellenwert: Material wie im Schulbuch.** Bei „1Z 8E = ☐“ zeigt die Hilfe eine Zehnerstange
    und 8 Einerpunkte, ab Stufe 4 auch Hunderterplatten (bis drei Stellen). Neues Bild `stellenmaterial`. Es löst
    in Stufe 2 das Zwanzigerfeld ab, Stufe 5 bekommt kein Material, weil es dort zu groß würde.

### Hilfen und Beispiele nach dem Konzept von eulentour-gs

Auf Wunsch übernommen wird das **Konzept** der Hilfen und Beispiele aus eulentour-gs, kein Code. Sonst gilt weiter:
nichts aus eulentour-gs übernehmen.

52. **Drei Hilfen, dreimal abgeben.** Ersetzt den Ablauf aus Entscheidung 46. Jede Antwort wird sofort geprüft.
    - Nach der 1. falschen Antwort **Hilfe 1**: der Weg, ohne Ergebnis. Erkennt das Spiel einen typischen Fehler,
      steht davor ein gezielter Satz.
    - Nach der 2. **Hilfe 2**: der erste Schritt mit den echten Zahlen der Aufgabe, der letzte bleibt offen („?“).
      Dazu das Hilfebild.
    - Nach der 3. steht die **Lösung**: der kurze Rechenweg in einer Zeile, am Ende das Ergebnis. Die Frage zählt als
      falsch.
    - Der Knopf „Hilfe“ holt die nächste Stufe auch ohne Antwort. Wer erst nach der Lösung richtig tippt, bekommt
      `loesung`, nicht `mit`.
    - Knapp, ohne Lob, nur Mathematik. Jedes Modul liefert dafür drei Schritte in `rechenweg`. Geprüft wird: Hilfe 1
      nennt nie das Ergebnis, Hilfe 2 endet offen, die Lösung endet mit dem Ergebnis.
53. **Beispiel als „So geht das“.** Die einfachste Aufgabe der Variante mit eingetragener Lösung, darunter „So
    rechnest du:“ (Hilfe 2) und die Lösung, mit Bild. Kein Antwortfeld, zählt nie, „Jetzt ich“ führt zur Frage. Es
    kommt von selbst, wenn eine Variante in der Sitzung zum ersten Mal drankommt, und jederzeit über den Knopf
    „Beispiel“. In Klasse 1 wird es vorgelesen, sonst auf Knopfdruck.

### Regeln für alle Knoten

54. **Was am ersten Knoten festgelegt wurde, gilt für alle Knoten und Stationen.** Die Regeln stehen gesammelt im
    [Leitfaden](leitfaden.md): Schreibweise wie im Schulbuch (50), Bilder als Material wie im Schulbuch (51), drei
    Hilfen mit gezielten Sätzen und dreimal Abgeben (52), Beispiel als „So geht das“ (53), dazu Darstellung und
    Mehrsprachigkeit. Das Hilfebild kommt bei allen Knoten erst mit Hilfe 2.
    - **Der Code prüft die Regeln.** `pruefeHilfen` in `src/stationen.mjs` prüft wie `pruefeDarstellung` jede Frage:
      drei Schritte, Hilfe 1 ohne Ergebnis, Hilfe 2 offen, Lösung mit Ergebnis, Stellen zusammengeschrieben, jeder
      Denkfehler mit Satz. `test/knoten.test.mjs` prüft damit jedes Modul unter `src/knoten/` mit allen Stufen,
      ohne dass ein neuer Knoten eigene Tests dafür braucht.
    - Die Entwürfe Plus und Minus und Zerlegen sind älter und werden nach dem Leitfaden neu gebaut.

### Hilfen nur nach Fehlversuchen (15. Dezember 2026)

55. **Hilfen kommen nur durch Fehlversuche.** Vor dem ersten Fehlversuch ist keine Hilfe zu sehen. Nach dem
    ersten kommt Hilfe 1, nach dem zweiten Hilfe 2 mit dem Hilfebild, nach dem dritten die Lösung, und die Frage
    zählt als `falsch`. Ändert Entscheidung 52:
    - Der Knopf „Hilfe“ fällt weg. Er erlaubte, alle Hilfen und die Lösung ohne einen Fehlversuch zu holen, und
      verschob die Zählung (einmal getippt, dann falsch: schon Hilfe 2).
    - Das Ergebnis `loesung` fällt weg, auch im Datenmodell. Nach der Lösung wird nicht mehr abgegeben. Eine Frage
      endet mit `ohne`, `mit` oder `falsch`.
    - Der Knopf „Beispiel“ bleibt. Er zeigt die einfachste Aufgabe der Variante, nicht die aktuelle Frage.

### Prüfung gegen den Leitfaden (15. Dezember 2026)

56. **Was eine Prüfung des Codes gegen den Leitfaden ergab, ist behoben:**
    - **Hilfebilder verraten nichts:** Bei „Stelle ablesen“ und bei den Nachbarhundertern ist die Stellenwerttafel
      als Hilfebild jetzt leer (ergänzt Entscheidung 40). `pruefeDarstellung` meldet eine Tafel mit Ziffern als
      Hilfebild.
    - **Zahlbild mit genau 5:** Hilfe 1 nennt die 5 nicht mehr, Hilfe 2 passt zum Bild (oben voll, unten 0). Unter 5
      rechnet Hilfe 2 mit der Kraft der Fünf von der vollen Reihe zurück: 5 − 1 = ?.
    - **Klasse 1:** Die Anweisung wird von selbst vorgelesen, wenn die Frage zum ersten Mal erscheint.
    - **Mehrsprachig:** Die Stufenwahl zeigt Art und Stufen als Meldungen (`wald.art`, `wald.stufe`), das Vorlesen
      nimmt die Sprache aus dem Katalog.
    - **Rechenzeichen aus dem Katalog:** `zeichen.gleich`, `zeichen.kleiner`, `zeichen.komma`, `zeichen.pfeil` und
      die vier Rechenzeichen. Der Code folgt damit dem Leitfaden.
    - **Zahlenraum:** Das Hunderterfeld in Stufe 3 zieht 21 bis 100 statt 11 bis 99. Die Beispiele zum Ordnen liegen
      im Zahlenraum: Stufe 2 12 < 13 < 14, Stufe 3 23 < 32 < 33.
    - **`pruefeHilfen` ist strenger:** auch einzelne Ziffern zählen (nur die Stufenzahlen 1, 10, 100, 1000 nicht),
      bei mehreren Lösungszahlen jede einzeln, Hilfe 2 muss mit „?“ enden, geprüft wird in jeder Sprache.
    - `DARSTELLUNG.bilder` führt nur Bilder, die das Spiel zeichnen kann; `uhr` und `muenzen` sind geplant.

### Zweite Prüfung gegen den Leitfaden (15. Dezember 2026)

57. **Was eine zweite Prüfung des Codes gegen Leitfaden und Konzept ergab, ist behoben:**
    - **Keine Lösung doppelt im Stapel:** Der Erzeuger nimmt zuerst alle verschiedenen Lösungen. Wiederholungen
      kommen nur dahinter, wenn die Stufe zu wenige hergibt. Vorher kam etwa bei „Menge“ in jedem zweiten Stapel
      dieselbe Anzahl zweimal.
    - **Bündeln im Zahlenraum der Stufe:** In Stufe 4 liegen die Lösungen zwischen 100 und 1000 (12Z = 120 bis
      100Z = 1000), nicht mehr ab 20.
    - **Stelle ablesen, Hilfe 2:** Sie zeigt den Weg zur Stelle („In 483 ist H die 3. Ziffer von rechts. Dort
      steht ?“), nicht die fertige Zerlegung, in der die Ziffer schon stand. Hilfe 1 zählt nur die Stellen der Zahl auf.
    - **Stellenwert ab 4 Stellen:** Hilfe 2 teilt die Zahl wie beim Zahlwort bei den Tausendern („644 Tausender und
      550. Zusammen: 644 000 + 550 = ?“), die Lösung ebenso. Bis 3 Stellen bleibt es Stelle für Stelle.
    - **Menge:** 2 bis 10 Plättchen, immer in mindestens zwei Reihen. So hat Hilfe 2 immer echte Zahlen
      („Zähle Reihe für Reihe: 2 + 3 = ?“). Die Menge 1 fällt weg.
    - **Plättchen antippen:** Im Spiel lassen sich die Plättchen beim Zählen antippen und sind dann als gezählt
      markiert, nochmal Tippen nimmt das zurück. Das passt zu Hilfe 1 („Tippe jedes Plättchen einmal an“).
    - **Nullen im Innern:** Die eingefügte Null steht nie an der ersten oder letzten Stelle (407, nicht 470). So hat
      etwa ein Drittel der Zahlen ab 100 eine Null im Innern.
    - **Bildschirm:** Anweisung oben und Rechenzeile unten stehen fest, dazwischen scrollen Bild und Hilfen. Das
      Hilfebild steht direkt unter Hilfe 2 und etwas kleiner, damit es mit ihr zu sehen ist, auch bei 360 × 740.
    - **Klasse 1:** Neue Hilfen und die Lösung werden von selbst vorgelesen, beim Beispiel auch „So rechnest du“. Der
      Katalog hat dafür eine Vorlese-Fassung (`vorlesen`): „5 + 1 = ?“ wird „5 plus 1 gleich wie viel?“, „1Z 2E“ wird
      „1 Zehner 2 Einer“.
    - **Eine Quelle für Hilfen:** `hilfeTeile` in `src/stationen.mjs` stellt jede Hilfe zusammen, das Spiel
      (`app/ablauf.mjs`) und `hilfe()` lesen sie. Der gezielte Satz wird an der Antwort erkannt, weil zwei Denkfehler
      dieselbe Art haben können (eins zu viel, eins zu wenig). Der Ersatzsatz ist eine Meldung (`hilfe.allgemein`).
    - **Strengere Prüfung:** Die Anweisung muss mit einem Verb aus `DARSTELLUNG.verben` beginnen. Der Zahlenraum gilt
      für jedes Bild (`groessteZahl`), auch Rechenstrich, Tafel und Zahlkarten. Jede Hilfe und jeder gezielte Satz hat
      höchstens 90 Zeichen; dafür heißt Hilfe 1 beim Zahlwort jetzt „Vor „tausend“ steht …, danach …“. Ein Rechenstrich als Hilfebild nennt in `beschriftet` die Zahlen, die er beschriftet, und
      darf keine Zahl der Lösung beschriften.

### Höchstens drei Hilfen (15. Dezember 2026)

58. **Nicht jede Aufgabenform braucht drei eigene Hilfen.** Es gibt höchstens drei Stufen. Hilfe 1 und Hilfe 2 dürfen
    leer sein, die Lösung nie. Ergänzt Entscheidung 52. Anlass: Eine zweite Prüfung fand Hilfen, die bei
    einschrittigen Aufgaben das Ergebnis verrieten oder keine echten Zahlen hatten, weil das Schema immer einen
    „ersten Schritt“ verlangte.
    - **Im Modul:** `rechenweg` liefert eine leere Hilfe als `null`. `pruefeHilfen` lässt `null` bei Hilfe 1 und 2
      zu, aber keinen leeren Text, und prüft die Regeln einer Hilfe nur, wenn es sie gibt.
    - **Im Spiel:** Bei einer leeren Hilfe gibt das Kind trotzdem dreimal ab und sieht nach dem Fehlversuch nur
      „Noch nicht. Versuch es noch einmal.“, davor den gezielten Satz, wenn einer erkannt wird. Das Hilfebild kommt
      mit dem zweiten Fehlversuch auch ohne Text. Eine Hilfe behält ihre Nummer. Richtig danach zählt `mit`.
      Einstellbar an einer Stelle: `LEERE_HILFE` in `app/ablauf.mjs`.
    - Der Knoten Zahlen nutzt das noch nicht: Alle seine Varianten haben nach Entscheidung 57 drei passende Hilfen.

## Noch offen

- Stufen für Klasse 4 mit einer Lehrkraft oder einem Hamburger Schulbuch abgleichen.
- Prüfen lassen, welche der 149 Kanten zwingend und welche nur empfohlen sind.

Vorschläge vom 15. Dezember 2026, noch nicht angenommen:

- **Klasse 4:** Die jetzigen Stufen gelten und werden mit den KMK-Bildungsstandards Mathematik Primarbereich
  abgeglichen. Eine Lehrkraft prüft später, als Verbesserung, nicht als Voraussetzung.
- **Zwingend oder empfohlen:** feste Regel. Zwingend, wenn der Vorgänger beim Lösen selbst gebraucht wird,
  empfohlen, wenn er nur hilft. Angewendet auf alle 149 Kanten, jede Änderung mit Begründung.
