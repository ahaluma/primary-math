# Datenmodell

Code: [`src/datenmodell.mjs`](../src/datenmodell.mjs), Tests: [`test/datenmodell.test.mjs`](../test/datenmodell.test.mjs).

## Drei Schichten

| Schicht | Wo | Gespeichert? | Inhalt |
| --- | --- | --- | --- |
| **Lehrplan** | `src/hamburg.mjs` | nein, fest im Code | Leitideen, Aufgabenarten mit Stufen, Kanten |
| **Ereignisse** | Speicherstand | ja, nur angehängt | Was das Kind getan hat: Stationen und Klassenwechsel |
| **Lernstand** | `lernstand(kind, ereignisse)` | nein, nachgerechnet | Was das Kind kann, was offen ist, was heute dran ist |

Die Ereignisse sind die einzige Quelle der Wahrheit. Der Lernstand wird jedes Mal aus ihnen nachgerechnet.
So kann er nie von dem abweichen, was wirklich passiert ist, und eine Regeländerung gilt sofort für alle
Kinder. Eine Stufe wird im Speicherstand immer nur über ihre Art und Nummer genannt, etwa
`{ art: 'plusminus', stufe: 3 }`.

## Kind

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `id` | Text | eindeutige Kennung |
| `name` | Text, höchstens 40 Zeichen | Vorname |
| `klasse` | 1 bis 4 | Klasse beim Anlegen. Zusammen mit `start` legt sie fest, wo das Kind beginnt |
| `start` | `leicht`, `mittel` oder `stark`, Standard `mittel` | wo das Kind im Wald beginnt, siehe unten |
| `vorgriff` | Zahl, Standard 1 | wie viele Klassen voraus neue Knoten öffnen dürfen (Regel 5) |
| `angelegt` | Datum `JJJJ-MM-TT` | |

### Start

`startStand(klasse, start)` legt fest, was am Anfang als gekonnt gilt. Der Lernstand beginnt mit diesem Stand,
danach wirken die Ereignisse.

| Start | Gilt am Anfang als gekonnt | Das Kind beginnt |
| --- | --- | --- |
| `leicht` | alle Stufen bis zwei Klassen unter der eigenen | in der Klasse vor seiner eigenen |
| `mittel` | alle Stufen der früheren Klassen | am Anfang seiner Klasse |
| `stark` | wie `mittel`, dazu in jeder Art die erste Stufe der eigenen Klasse | mitten in seiner Klasse |

In Klasse 1 beginnen `leicht` und `mittel` beide ganz vorn. Die Stufen vom Start werden nicht nachgeprüft:
Ob der Start passt, zeigen die ersten Stationen. Liegt er zu hoch, greift der Rückschritt, liegt er zu tief,
stellen die Eltern ihn höher. Eine Sprungprüfung gibt es nicht (Entscheidung 59). Wird der Start im Profil geändert, wird der Lernstand mit dem neuen Start neu
nachgerechnet.

## Ereignisse

Jedes Ereignis hat `id`, `kind` (die id des Kindes), `tag` (`JJJJ-MM-TT`) und `typ`.

Es gibt nur zwei Typen (Entscheidung 59). Rückschritt und Nachprüfung brauchen keine eigenen Ereignisse, weil
sie normale Stationen sind. Was eine Station bewirkt, rechnet der Lernstand aus.

| Typ | Weitere Felder | Wirkung im Lernstand |
| --- | --- | --- |
| `station` | `art`, `stufe`, `antwortart` (`eingabe` oder `auswahl`), `seed`, `fragen`: 10 × `{ ergebnis, hilfen, antwort? }` | Bewertung nach Regel 2 in [modell.md](modell.md). Noch nicht gekonnte Stufe: an zwei verschiedenen Tagen bestanden heißt gekonnt; zweimal hintereinander gescheitert heißt, die direkten Vorgänger kommen wieder dran (Regel 6). Gekonnte Stufe: zählt nur, wenn sie fällig ist (als Vorgänger in einem Rückschritt oder 30 Tage nach dem Gekonnt). Dann bleibt sie bei `gekonnt` gekonnt, sonst wird sie gezielt zurückgestuft. |
| `klasse` | `klasse` | Das Kind kommt in eine andere Klasse. |

`ergebnis` einer Frage ist `ohne` (richtig ohne Hilfe), `mit` (richtig mit Hilfe 1 oder 2) oder `falsch` (dreimal
falsch, danach steht die Lösung). `hilfen` ist die höchste gezeigte Hilfe, 0 bis 3, wobei 3 die Lösung ist und nur
bei `falsch` vorkommt. Hilfen kommen nur durch Fehlversuche (Entscheidung 55).
Die Aufgaben selbst werden nicht gespeichert: Aus `art`, `stufe` und `seed` entsteht derselbe Stapel wieder.

## Lernstand

`lernstand(kind, ereignisse)` liefert:

- `klasse`: die aktuelle Klasse
- `stand`: Art → höchste gekonnte Stufe. Das ist die Eingabe für `front`, `klassenstand` und `richtklasse`.
- `stufen`: je Stufe die Tage mit bestandener Station, Anzahl Stationen, Scheitern in Folge, seit wann
  gekonnt (`gekonntSeit`) und ob die Nachprüfung bestanden ist (`nachgeprueft`)
- `rueckschritte`: je Stufe, an der das Kind zweimal gescheitert ist, die direkten Vorgänger, die noch als Station
  wiederholt werden müssen. Bis dahin wartet die Stufe.
- `mitHilfen` je Stufe: alle Vorgänger saßen, die Stufe selbst hakt. Bis zur nächsten bestandenen Station
  zeigt die App dort Beispiel und Hilfen.

Dazu gibt es:

- `zustand(lernstand, art, stufe)`: `gesperrt`, `offen`, `in Arbeit` oder `gekonnt`
- `heuteDran(kind, ereignisse, tag)`: `wiederholen`, die gekonnten Stufen, die heute als Station dran sind, mit
  `grund` `rueckschritt` oder `nachpruefen`, und `ueben`, die Front ohne wartende Stufen

Nach dem Zurückstufen muss eine Stufe neu verdient werden, wieder an zwei Tagen. Das gilt auch für die
Stufen darüber in derselben Art.

## Speicherstand

```json
{ "version": 1, "kinder": [ ... ], "ereignisse": [ ... ] }
```

`speichern(kinder, ereignisse)` erzeugt den JSON-Text, `laden(text)` liest ihn wieder ein. Beim Laden prüft
`pruefeSpeicherstand` alles, bevor etwas übernommen wird: Version, Felder und Typen, ob es jede Art und Stufe
gibt, ob jedes Ereignis zu einem Kind gehört, keine doppelten ids. Kaputte Daten werden abgelehnt, ohne dass etwas wirft.

## Offen

- Version 1 bleibt, obwohl die Ereignistypen `pruefung`, `nachpruefung` und `sprung` weggefallen sind: Bisher
  speichert das Spiel nichts, es gibt also keine alten Speicherstände.
- Wo gespeichert wird (im Browser, als Datei, auf einem Server), ist offen. Das Format ist davon unabhängig.
