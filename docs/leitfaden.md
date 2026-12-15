# Leitfaden: einen Knoten bauen

Stand: 15. Dezember 2026. Diese Regeln gelten für **jeden Knoten und jede Station**, nicht nur für den ersten
Knoten. Sie fassen zusammen, was am Knoten „Zahlen darstellen und ordnen“ und im Spiel festgelegt wurde
(Entscheidungen 35 bis 54 in [entscheidungen.md](entscheidungen.md)). Das Modell dahinter steht in
[modell.md](modell.md), die Mehrsprachigkeit in [mehrsprachigkeit.md](mehrsprachigkeit.md).

Was sich prüfen lässt, prüft der Code: `pruefeDarstellung` und `pruefeHilfen` in `src/stationen.mjs`. Der Test
`test/knoten.test.mjs` lädt jede Datei unter `src/knoten/` und prüft jedes Modul darin mit Stapeln aus allen
Stufen. Ein neuer Knoten muss dafür nichts tun, er muss die Prüfung nur bestehen.

## 1. Ein Knoten ist ein Modul

Jede Aufgabenart bekommt eine eigene Datei `src/knoten/<art>.mjs` mit einem Modul. Seine Stufen sind
Einstellungen (Zahlenraum, Varianten), keine eigenen Programme. Das Modul liefert:

| Funktion | Was sie liefert |
| --- | --- |
| `stufen` | je Stufe `{ klasse, varianten, … }`, genau so viele Stufen und dieselben Klassen wie im Wald (`src/hamburg.mjs`) |
| `antwortart` | `eingabe` (getippt) oder `auswahl` (2 bis 3 Knöpfe, strengere Grenze) |
| `loesungen(z, stufe, variante, n)` | n Lösungen, die zur Stufe passen. Hier beginnt der Erzeuger. |
| `aufgabe(z, lösung, stufe, variante)` | die Frage, rückwärts aus der Lösung gebaut, nur als Daten |
| `istRichtig(aufgabe, antwort)` | rechnet die Bedingung der Aufgabe nach, statt mit der Lösung zu vergleichen |
| `fehler(aufgabe)` | typische Denkfehler mit gezieltem Satz, siehe Abschnitt 6 |
| `rechenweg(aufgabe)` | genau drei Schritte für die drei Hilfen, siehe Abschnitt 6 |
| `einfachste(stufe, variante)` | die einfachste Aufgabe, die den Kniff der Stufe noch zeigt, für das Beispiel |
| `text(aufgabe)` | sprachneutrale Kennung, an der der Stapel doppelte Fragen erkennt |
| `darstellung(aufgabe)` | Anweisung, Rechenzeile, Bild, Hilfebild und Eingabe als Daten, siehe Abschnitt 3 |

Stapel, Prüfer, Hilfen, Beispiel und Knöpfe kommen für alle Arten aus `src/stationen.mjs`, das Zeichnen und der
Ablauf aus `app/`. Ein Knoten zeichnet nichts selbst.

## 2. Aufgaben

- **Lösung zuerst.** Erst die Lösung wählen, dann die Frage rückwärts darum bauen.
- **Varianten je Stufe.** Eine Variante ist eine Aufgabenform mit eigenem Rechenweg. Jede Variante der Stufe kommt
  in jedem Stapel vor, keine Frage doppelt, das Beispiel nie.
- **Typische Fehler hervorlocken.** Die Zahlen so wählen, dass die bekannten Fehler vorkommen können: Nullen im
  Innern (407, 30 050), Zahlendreher, Nachbarn an einer Stelle, Übergänge.
- **Mehrere Lösungen erlaubt.** Der Prüfer nimmt jede Antwort an, die die Bedingung erfüllt. Gleichwertige
  Schreibweisen zählen gleich: „07“, „1 000“, Devanagari-Ziffern.

## 3. Darstellung einer Frage

Hochkant, eine Frage je Bildschirm, wenig Text. `pruefeDarstellung` prüft:

- **Anweisung:** Verb zuerst, höchstens 6 Wörter, eindeutig. In Klasse 1 wird sie vorgelesen.
- **Rechenzeile:** Zahlen, Zeichen und Antwortfelder, höchstens 7 Teile. So viele Felder, wie die Antwort Teile hat.
  Setzt man die Lösung in die Felder, muss der Prüfer sie annehmen.
- **Bild** (`bild`): immer da, wenn die Aufgabe ohne es nicht lösbar wäre (Plättchen zählen, Zahl aus der Tafel).
- **Hilfebild** (`bildAlsHilfe`): kommt erst mit Hilfe 2, siehe Abschnitt 5.
- **Eingabe:** unten, mit dem Daumen erreichbar: Ziffernblock oder 2 bis 3 große Knöpfe.

## 4. Schreibweise wie im Schulbuch

- **Stellen:** Ziffer und Kürzel stehen zusammen, eine Lücke nur zwischen den Stellen: **4Z 1E**, 4H 0Z 7E, 25Z.
  Nie „4 Z 1 E“. In der Rechenzeile liefert das Modul das Kürzel als eigene Meldung `stelle.kurz`, das Spiel hängt
  es an die Zahl oder das Feld davor (`1Z 8E = ☐`, `31 728 → ☐H`). In Texten schreibt der Katalog die Stelle
  zusammen. `pruefeHilfen` meldet eine getrennt geschriebene Stelle.
- **Zahlen** schreibt der Katalog: ab 10 000 mit Lücke (340 500), darunter ohne (4500).
- **Rechenzeichen** kommen aus dem Katalog, die Module liefern nur eine Kennung (`plus`, `minus`, `mal`, `geteilt`).
- **Zahlwörter** zusammengeschrieben wie in der Grundschule: „einhundert“, „eintausend“.

## 5. Bilder: Material wie im Schulbuch

Bilder zeigen das Material, mit dem die Kinder im Unterricht arbeiten. Jeder Bildtyp steht mit seiner Grenze in
`DARSTELLUNG.bilder` (`src/stationen.mjs`) und wird in `app/spiel.mjs` gezeichnet. Ein neuer Typ braucht beides.

| Bild | Wofür | Aussehen im Spiel |
| --- | --- | --- |
| `plaettchen` | Mengen zählen | rote Plättchen ungeordnet im Raster |
| `zehnerfeld`, `zwanzigerfeld` | bis 10 und bis 20, Kraft der Fünf | 2 × 5 Punkte, zweimal nebeneinander |
| `hunderterfeld` | bis 100 | 10 × 10 Punkte, volle Zehnerstreifen |
| `stellenmaterial` | Stellenwerte bis 999 | Hunderterplatten, Zehnerstangen, Einerpunkte. Bei 1Z 8E eine Stange und 8 Punkte |
| `stellenwerttafel` | Stellenwerte, Bündeln, Stelle ablesen | Tafel mit Kürzeln, leer zum Eintragen oder mit Ziffern |
| `rechenstrich` | Nachbarzehner, später Plus und Minus | Strich mit Einerstrichen, nur die Zahl der Aufgabe beschriftet |
| `zahlkarten` | Ordnen | Karten mit den Zahlen |
| geplant: `zahlenstrahl`, `punktefeld`, `uhr`, `muenzen` | Zahlenstrahl, Mal und Geteilt, Zeit, Geld | wie im Übungsheft |

Regeln:

- **Das Hilfebild kommt mit Hilfe 2**, nicht vorher. Bei Hilfe 1 soll das Kind den Weg erst selbst gehen.
- **Ein Hilfebild darf den Weg zeigen, aber nichts fertig ausrechnen.** Material wie 1 Stange und 8 Punkte ist
  erlaubt. Eine Stellenwerttafel zum Eintragen bleibt leer, ein Rechenstrich beschriftet nur die Zahl der Aufgabe.
- **Passend zum Zahlenraum:** Zwanzigerfeld bis 20, Hunderterfeld bis 100, Material bis 999, darüber nur die Tafel.

## 6. Hilfen: drei Stufen

Jede Antwort wird sofort geprüft. Das Kind gibt höchstens dreimal ab (Entscheidung 52):

| Nach … | kommt | Regel | Beispiel (1Z 8E = ☐) |
| --- | --- | --- | --- |
| 1. falscher Antwort | **Hilfe 1**: der Weg | ohne Ergebnis und ohne die Zahlen der Lösung. Erkennt das Spiel einen typischen Fehler, steht davor ein gezielter Satz. | „Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.“ |
| 2. falscher Antwort | **Hilfe 2**: der erste Schritt | mit den echten Zahlen der Aufgabe, der letzte Schritt bleibt offen und endet mit „?“. Dazu das Hilfebild. | „1Z = 10, 8E = 8. Zusammen: 10 + 8 = ?“ |
| 3. falscher Antwort | **Lösung** | der kurze Rechenweg in einer Zeile, am Ende das Ergebnis. Die Frage zählt als falsch. | „10 + 8 = 18“ |

- **Im Modul:** `rechenweg(aufgabe)` liefert genau diese drei Schritte als Meldungen, mit den ids
  `<art>.weg.<variante>.1` bis `.3`. `hilfe(modul, aufgabe, n)` in `src/stationen.mjs` und der Ablauf in
  `app/ablauf.mjs` lesen sie.
- **Gezielte Sätze:** Jeder Eintrag in `fehler(aufgabe)` hat einen Satz (`<art>.fehler.<id>`), der genau diesen
  Denkfehler anspricht: „Prüfe die Nullen: Jede Stelle braucht eine Ziffer“, „Der Vorgänger kommt vorher, er ist
  kleiner.“ Nur Fehler aufnehmen, die sich an der Antwort sicher erkennen lassen. Ein Satz kommt je Frage nur einmal.
- **Knapp, ohne Lob, nur Mathematik.** Ein bis zwei kurze Sätze je Hilfe. Die Zahlen der Aufgabe, keine Platzhalter.
- **Der Knopf „Hilfe“** holt die nächste Stufe auch ohne Antwort. Richtig nach Hilfe 1 oder 2 zählt `mit`, richtig
  erst nach der Lösung zählt `loesung` und nie als gekonnt.
- `pruefeHilfen` prüft bei jeder erzeugten Frage: drei Schritte, Hilfe 1 nennt das Ergebnis nicht (einzelne
  Ziffern und Stufenzahlen 10, 100, 1000 ausgenommen), Hilfe 2 endet offen, die Lösung endet mit dem Ergebnis,
  keine getrennt geschriebene Stelle, jeder Denkfehler hat einen Satz.

## 7. Beispiel: „So geht das“

- Das Beispiel ist die **einfachste Aufgabe** der Stufe und Variante (`einfachste`), immer dieselbe und nie eine der
  10 Fragen. Sie zeigt den Kniff der Stufe noch: bei „bis 20 mit Übergang“ 9 + 2, nicht 9 + 1.
- Gezeigt wird es als eigene Seite **„So geht das“** (Entscheidung 53): die Anweisung, das Bild, die Rechenzeile mit
  eingetragener Lösung, darunter „So rechnest du:“ (Hilfe 2) und die Lösung, dann das Hilfebild. Kein Antwortfeld,
  es zählt nie. „Jetzt ich“ führt zur Frage.
- Es kommt **von selbst**, wenn eine Variante zum ersten Mal drankommt, und jederzeit über den Knopf „Beispiel“.
- **In Klasse 1** wird es vorgelesen, sonst auf Knopfdruck.

## 8. Mehrsprachig

Alles, was das Kind liest, ist eine Meldung `{ id, werte }`: Anweisung, Hilfen, gezielte Sätze, Stellenkürzel,
Zahlwörter, Knöpfe des Spiels. Jede id steht im deutschen Katalog `src/sprache/de.mjs`. Zahlen bleiben Zahlen in den
Werten, der Katalog schreibt sie. Gespeichert werden nie Texte. Einzelheiten in [mehrsprachigkeit.md](mehrsprachigkeit.md).

## 9. Ein Knoten ist fertig, wenn

- [ ] die Datei unter `src/knoten/` liegt und `npm test` grün ist, also `test/knoten.test.mjs` das Modul mit allen
      Stufen geprüft hat (Darstellung, Hilfen, Beispiele, Denkfehler, Texte im Katalog)
- [ ] eigene Tests die Einzelfälle prüfen: Schreibweisen, erkannte Denkfehler, Zahlenraum je Stufe, Hilfebilder
      verraten nichts
- [ ] jede Variante ein „So geht das“ hat, das sich im Spiel gut liest
- [ ] die Bilder Material wie im Schulbuch zeigen und das Hilfebild erst mit Hilfe 2 kommt
- [ ] `docs/modell.md` den Knoten beschreibt (Stufen, Varianten, Bilder, Denkfehler) und jede Entscheidung mit Datum
      in `docs/entscheidungen.md` steht
- [ ] ein `npm run`-Skript unter `beispiele/` den Knoten zeigt, wie `npm run zahlen`

## Offen

- Die Entwürfe **Plus und Minus im Kopf** und **Zerlegen** in `src/stationen.mjs` sind älter als diese Regeln: zwei
  Schritte im Rechenweg statt drei und deutsche Texte statt Meldungen. Sie werden nach diesem Leitfaden neu gebaut,
  sobald sie als Knoten unter `src/knoten/` drankommen. Bis dahin prüft `test/knoten.test.mjs` sie nicht.
- Im Spiel ist bisher nur der Knoten Zahlen darstellen und ordnen wählbar. Weitere Knoten kommen in die Stufenwahl,
  sobald sie fertig sind.
