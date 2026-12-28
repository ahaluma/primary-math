# Datenmodell

Code: [`src/datenmodell.mjs`](../src/datenmodell.mjs), im Spiel [`app/speicher.mjs`](../app/speicher.mjs). Tests: [`test/datenmodell.test.mjs`](../test/datenmodell.test.mjs) und [`test/anpassung.test.mjs`](../test/anpassung.test.mjs).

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
| `angelegt` | Datum `JJJJ-MM-TT` | |
| `noten` | `true` oder fehlt | Nach jeder Station steht eine Schulnote (Entscheidung 115). Fehlt es, gibt es keine Noten. Die Eltern schalten es im Profil ein |
| `sprache` | Sprachcode wie `en` oder fehlt | Sprache des Kindes (Entscheidung 118). Fehlt sie oder gibt es keinen Katalog dazu, gilt die Sprache des Geräts. Die steht nicht im Speicherstand, sondern unter `primary-math-sprache` |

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

Jedes Ereignis hat `id`, `kind` (die id des Kindes), `tag` (`JJJJ-MM-TT`) und `typ`. Der Tag gilt nach der Uhr des Geräts, nicht nach UTC (Entscheidung 114).

Das Kind erzeugt nur zwei Typen (Entscheidung 59). Rückschritt und Nachprüfung brauchen keine eigenen Ereignisse,
weil sie normale Stationen sind. Was eine Station bewirkt, rechnet der Lernstand aus. Der dritte Typ, `stand`,
entsteht nur beim Kürzen (unten).

| Typ | Weitere Felder | Wirkung im Lernstand |
| --- | --- | --- |
| `station` | `art`, `stufe`, `seed`, `fragen`: 10 × `{ ergebnis, hilfen, variante, fehler?, sekunden? }` | Bewertung nach Regel 2 in [modell.md](modell.md). Noch nicht gekonnte Stufe: zweimal nacheinander bestanden heißt gekonnt, auch am selben Tag (Entscheidung 119; bis 31. Dezember 2026 zählt daneben noch „an zwei verschiedenen Tagen“); zweimal hintereinander gescheitert heißt, die direkten Vorgänger kommen wieder dran (Regel 6). Gekonnte Stufe: zählt nur, wenn sie fällig ist (als Vorgänger in einem Rückschritt oder 30 Tage nach dem Gekonnt). Dann bleibt sie bei `gekonnt` gekonnt, sonst wird sie gezielt zurückgestuft. Gesperrte Stufe (weder gekonnt noch in der Front, als die Station gespielt wurde): zählt gar nicht (Entscheidung 80). |
| `klasse` | `klasse` | Das Kind kommt in eine andere Klasse. |
| `stand` | `klasse`, `stand` (`{ art: höchste gekonnte Stufe }`), `stationen` | Zwischenstand für weggefallene alte Stationen (Entscheidung 115). Ersetzt alles davor, auch den Start: Ab hier gelten diese Stufen als gekonnt und diese Klasse. Arten, die es nicht mehr gibt, werden übergangen. |

`ergebnis` einer Frage ist `ohne` (richtig ohne Hilfe), `mit` (richtig mit Hilfe 1 oder 2) oder `falsch` (dreimal
falsch, danach steht die Lösung). `hilfen` ist die Zahl der Fehlversuche und damit der gezeigten Hilfen, 0 bis 3:
0 bei `ohne`, 1 oder 2 bei `mit`, 3 bei `falsch` (die Lösung). Hilfen kommen nur durch Fehlversuche (Entscheidung 55).

Dazu je Frage (Entscheidung 61):

| Feld | Bedeutung |
| --- | --- |
| `variante` | die Aufgabenform, etwa `stellenwert` oder `ordnen` |
| `fehler` | die erkannten Denkfehler der Fehlversuche, etwa `["nullen"]`. Fehlt, wenn keiner erkannt wurde |
| `sekunden` | Zeit vom Erscheinen der Frage bis zur letzten Antwort. Weniger als 2 Sekunden je Versuch gilt als geraten |
| `falle` | die Denkfehler, in die die Aufgabe locken konnte (`fallen` im Modul), etwa `["nullen"]`. Fehlt, wenn keiner (Entscheidung 62) |
| `antworten` | die falschen Eingaben der Fehlversuche als Text, mehrere Felder mit Komma, je höchstens 40 Zeichen. Eine Zeichnung steht als Kästchen „x,y x,y …“ darin (Entscheidung 112). Fehlt ohne Fehlversuch (Entscheidung 62) |
| `vorgemacht` | `true`, wenn die Frage eine falsche Antwort zum Verbessern zeigte („Fehler finden“). Fehlt sonst (Entscheidung 63) |

Die Aufgaben selbst werden nicht gespeichert. `seed` stellt den Stapel zusammen mit der Anpassung nach, zum Suchen
von Fehlern.

### Höchstens 1 000 Stationen je Kind

`kuerzen(kind, ereignisse)` hält die Zahl der Stationen eines Kindes bei `MAX_STATIONEN` (1 000, Entscheidung 115).
`merkeStation` ruft es nach jeder neuen Station auf. Die ältesten Stationen und Klassenwechsel des Kindes fallen
weg, an ihre Stelle tritt ein Ereignis `stand`: die gekonnten Stufen und die Klasse, wie `lernstand` sie nach der
letzten weggefallenen Station ausrechnet, und wie viele Stationen er ersetzt. Ein älterer Zwischenstand geht im
neuen auf, es gibt also höchstens einen je Kind, und er steht vorn. Was gekonnt war, bleibt gekonnt. Verloren geht
nur, was an den alten Stationen hing und noch nicht entschieden war: eine erste bestandene Station auf dem Weg zu
„gekonnt“, ein offener Rückschritt, eine noch ausstehende Nachprüfung und die Geschichte der Denkfehler.
`stationenZahl` zählt die ersetzten Stationen mit, für die Elternseite, den Bericht und die Erinnerung an die
Sicherung.

### Noten

Freiwillig je Kind (`noten`, Standard aus). `note(fragen)` in `src/noten.mjs` rechnet aus den gespeicherten Fragen,
es braucht nichts Neues: Punkte nach dem Versuch, mit dem die Frage gelöst wurde (`hilfen` 0 → 1, 1 → ½, 2 → ¼,
`falsch` → 0), daraus der Anteil von 10 und die Schulnote: ab 90 % eine 1, ab 80 % eine 2, ab 65 % eine 3, ab 50 %
eine 4, ab 25 % eine 5, darunter eine 6. Die Note ändert nichts am Lernstand.

## Lernstand

`lernstand(kind, ereignisse)` liefert:

- `klasse`: die aktuelle Klasse
- `stand`: Art → höchste gekonnte Stufe. Das ist die Eingabe für `front`, `klassenstand` und `richtklasse`.
- `stufen`: je Stufe bestandene Stationen in Folge, die Tage mit bestandener Station, Anzahl Stationen, Scheitern in Folge, seit wann
  gekonnt (`gekonntSeit`) und ob die Nachprüfung bestanden ist (`nachgeprueft`)
- `rueckschritte`: je Stufe, an der das Kind zweimal gescheitert ist, die direkten Vorgänger, die noch als Station
  wiederholt werden müssen. Bis dahin wartet die Stufe.
- `mitHilfen` je Stufe: alle Vorgänger saßen, die Stufe selbst hakt. Bis zur nächsten bestandenen Station
  zeigt die App dort Beispiel und Hilfen.

Dazu gibt es:

- `zustand(lernstand, art, stufe)`: `gesperrt`, `offen`, `in Arbeit` oder `gekonnt`
- `waehlbar(stand, klasse, art, stufe)`: ob das Kind die Stufe spielen darf, also gekonnt oder in der Front
  (Entscheidung 80). Die Stufenwahl im Spiel (`stufenwahl` in `app/speicher.mjs`) und der Lernstand fragen beide hier.
- `heuteDran(kind, ereignisse, tag)`: `wiederholen`, die gekonnten Stufen, die heute als Station dran sind, mit
  `grund` `rueckschritt`, `ursache` (die Wurzel einer hartnäckigen Ursache von Denkfehlern, Entscheidung 63),
  `nachpruefen` oder `auffrischen` (nach 4 Stationen ohne Wiederholung die gekonnte Stufe der Art, die am längsten
  nicht dran war, Entscheidung 64), und `ueben`, die Front ohne wartende Stufen. Jeder Eintrag in `ueben` hat
  `art`, `stufe`, `mitHilfen`, `wackelt` (mit Hilfen oder zuletzt nicht gekonnt) und `zuletzt` (letzter Tag der
  Art). Sortiert: erst was wackelt, dann was am längsten nicht dran war.
- `naechsteStation(speicher, kind, spielbar, tag)` in `app/speicher.mjs`: die eine Station, die das Spiel startet,
  wenn das Kind auf sein Profil tippt (Entscheidung 116). Aus `heuteDran`, nur spielbare Arten und wählbare Stufen:
  zuerst eine Wiederholung, sonst eine Stufe aus `ueben`, sortiert nach wackelt, Sternen (eigene Klasse vor
  höheren), zuletzt dran (noch nie zuerst), Klasse der Stufe, Leitidee und Reihenfolge der Arten. Die Stufe der
  letzten Station kommt nur, wenn nichts anderes geht. Liefert `{ art, stufe, grund, sterne }` (`grund` wie in
  `heuteDran` oder `ueben`) oder `null`.

- `anpassung(kind, ereignisse, art, stufe)`: was die nächste Station dieser Stufe öfter bringt, siehe unten

Nach dem Zurückstufen muss eine Stufe neu verdient werden, wieder zweimal nacheinander. Das gilt auch für die
Stufen darüber in derselben Art.

## Anpassung der Station

`anpassung(kind, ereignisse, art, stufe)` liefert (Werte in `ANPASSUNG`):

- `gewichte`: aus den letzten 3 Stationen auf der Stufe je Form 1 + (2 × Fragen mit Hilfe oder falsch + 1 × langsame
  Fragen ohne Hilfe) / Fragen. 1 heißt sicher, 3 heißt, es hakt immer. Eine Form ohne Daten hat 1. Langsam heißt
  mehr als doppelt so lange wie der Median der Antworten ohne Hilfe, erst ab 10 solchen Antworten (Entscheidung 63).
- `fallen`: die Denkfehler dieser Art, deren Ursache erkannt ist.
- `auffrischen`: die Denkfehler dieser Art, deren Ursache überwunden ist.
- `kontrast`: die Denkfehler, deren Ursache nach mindestens 1 Station mit Fallen noch erkannt ist. Vor jeder Falle
  steht dann eine Aufgabe derselben Form ohne Falle.
- `vormachen`: dasselbe nach mindestens 2 Stationen. Eine Falle zeigt die falsche Antwort, das Kind verbessert sie
  („Fehler finden“).

`station()` in `src/stationen.mjs` baut daraus den Stapel: Jede Form kommt einmal, die übrigen Plätze werden nach
Gewicht verteilt (`plan`). Bis zur Hälfte der Fragen locken in einen Fehler aus `fallen`, eine weitere in einen aus
`auffrischen`, wo das Modul das mit `fallen(aufgabe)` kennt. Die Bewertung der Station ändert sich dadurch nicht.

### Ursachen von Denkfehlern (Entscheidung 62)

`src/ursachen.mjs` ordnet jeden erkannten Denkfehler einer Ursache zu (`ursacheVon(art, variante, fehler)`).
Ohne Eintrag ist die Ursache `art.fehler` und gilt nur in dieser Art. `fehlerZu(art, ursachen)` liefert umgekehrt
die Denkfehler einer Art zu den Ursachen.

| Ursache | Denkfehler bei Zahlen | bei Zerlegen und Ergänzen | bei Plus und Minus | bei Tausch, Umkehr, Nachbar | Wurzel |
| --- | --- | --- | --- | --- | --- |
| `null_platzhalter` | `nullen`, `null_vergessen`, `zu_viele_nullen` | `nullen` (60 → 6) | `nullen` (402 → 42) | | Zahlen Stufe 4 |
| `zahlendreher` | `vertauscht` bei Stellenwert, Zahlwort und Hunderterfeld | | | | Zahlen Stufe 3 |
| `um_eins` | `um_eins` | `um_eins` | `um_eins` (bis 20) | | Zahlen Stufe 1 |
| `stellen_einzeln` | | `jede_stelle_zehn` (37 + 73 = 100) | | | Zerlegen Stufe 3 (Entscheidung 69) |
| `uebertrag` | | | `ohne_uebertrag` (47 + 8 = 45) | | Plus und Minus Stufe 3 (Entscheidungen 71 und 72) |
| `kleiner_von_groesser` | | | `kleiner_von_groesser` (53 − 8 = 55) | | Plus und Minus Stufe 3 (Entscheidungen 71 und 72) |
| `gleichheitszeichen` | | | | `gleichheitszeichen` (2 + 9 = 9 + 11) | Tausch, Umkehr, Nachbar Stufe 1 (Entscheidung 73) |
| `ausgleich_richtung` | | | | `falsche_richtung` (15 − 9: 5 − 1) | Tausch, Umkehr, Nachbar Stufe 1 (Entscheidung 73) |

Gleichungen mit Platzhaltern (Entscheidungen 75 und 76) bringen keine neue Ursache: `gleichheitszeichen` (3 + ☐ = 8 → 11, 8 + 4 = ☐ + 5 → 12),
`kleiner_von_groesser` (47 + ☐ = 63 → 24), `ohne_uebertrag` zu `uebertrag` (☐ − 7 = 25 → 22) und `um_eins` (bis 20)
gehören zu den Ursachen oben. `umkehr_falsch`, `rechenzeichen`, `zwischenergebnis` und `nicht_umgedreht` wirken nur
in dieser Art.

Verdoppeln und Halbieren (Entscheidung 77) bringt ebenfalls keine neue Ursache: `ohne_uebertrag` (36 → 62) gehört zu
`uebertrag`, `um_eins` (bis 20) zu `um_eins`. `eine_stelle`, `nebeneinander`, `ziffern_einzeln` und `verwechselt`
wirken nur in dieser Art.

`denkfehler(kind, ereignisse)` geht alle Stationen des Kindes der Reihe nach durch, über alle Arten und Stufen,
und liefert je Ursache den Zustand:

| Zustand | Wann | Station |
| --- | --- | --- |
| vermutet | einmal gezeigt | unverändert |
| erkannt | mindestens 2 Mal gezeigt | bis zur Hälfte Fallen |
| überwunden | danach 4 Fallen in Folge ohne Hilfe, an mindestens 2 Tagen | eine Falle zum Auffrischen |

Solange eine Ursache erkannt ist, zählt `stationen` die Stationen mit Fallen, nach denen sie noch erkannt ist
(Entscheidung 63): ab 1 Kontrastpaare, ab 2 „Fehler finden“, ab 4 einmal die Wurzel-Stufe der Ursache
(`zurWurzel`, in `heuteDran` mit `grund` `ursache`). Eine Frage mit vorgemachter Antwort zählt nicht für die Folge
zum Überwinden.

Eine Falle ist eine Frage, deren `falle` zur Ursache gehört. Mit Hilfe oder falsch gelöst unterbricht sie die
Folge. Zeigt sich die Ursache nach dem Überwinden wieder, zählt es von vorn. Eine Frage mit weniger als 2 Sekunden
je Versuch gilt als geraten (`geraten`): Ihre Fehler zählen nicht.

Ein Beispiel: Ein Kind in Stufe 5 der Zahlen schreibt zweimal 47 statt 407. Die nächste Station bringt bis zu fünf
Zahlen mit Null. Übt es danach Stufe 4, sind dort auch die Bündel-Aufgaben („12 Zehner“) Fallen, weil die vergessene
Null beim Bündeln dieselbe Ursache hat.

## Speicherstand

```json
{ "version": 4, "kinder": [ ... ], "ereignisse": [ ... ] }
```

`speichern(kinder, ereignisse)` erzeugt den JSON-Text, `laden(text)` liest ihn wieder ein. Geprüft wird jeder
Eintrag: Felder und Typen, ob es jede Art und Stufe gibt, ob jedes Ereignis zu einem Kind gehört, keine doppelten
ids. `laden` ist nachsichtig (Entscheidung 83): Ein Eintrag, der die Prüfung nicht besteht, wird übersprungen und
in `verworfen` gezählt, der Rest bleibt. So kostet ein beschädigter Eintrag oder eine umbenannte Art nicht den
ganzen Stand. Abgelehnt wird nur, was als Ganzes kein Speicherstand ist: kein JSON, eine unbekannte Version,
`kinder` oder `ereignisse` fehlen. `pruefeSpeicherstand` nennt weiter jeden Fehler eines Stands. Nichts davon wirft.

Das Spiel speichert im `localStorage` des Browsers unter `primary-math` (`app/speicher.mjs`), sofort mit der
zehnten Antwort einer Station (Entscheidung 82). Eine abgebrochene Station wird nicht gespeichert. Lässt sich
nicht speichern, etwa weil der Speicher des Browsers voll ist, läuft das Spiel weiter und sagt es dem Kind und den
Eltern; die Sicherung als Datei enthält dann auch, was nicht auf dem Gerät liegt. Wird beim Öffnen ein Eintrag
übersprungen oder ist der Stand als Ganzes nicht lesbar (dann beginnt das Spiel leer), bleibt der alte Text unter
`primary-math-kaputt`, und die Elternseite weist darauf hin. Das Kind, das gerade spielt, steht unter `primary-math-kind`, die letzte Sicherung als Datei (Tag und Anzahl
Stationen, für die Erinnerung, Entscheidung 67) unter `primary-math-sicherung`. Beides gehört zum Gerät und kommt
nicht in die Sicherung.

Auf der Elternseite lässt sich der Speicherstand als Datei sichern und wieder laden (Entscheidung 66). Beim Laden
wird die Datei mit `laden` geprüft. Gibt es auf dem Gerät schon Kinder, zeigt die Elternseite erst, was in der
Datei steckt und wer ersetzt wird, und fragt nach (Entscheidung 83). Erst dann ersetzt sie alles auf dem Gerät.
Eine Datei ohne ein gültiges Kind wird abgelehnt.

## Forest of Numbers: Stand eines Ortes (Entscheidung 122)

Der erste Ort des Spiels ohne Wörter speichert vorläufig für sich, unter dem Schlüssel `primary-math-wald-zehn`:
`{ "gewachsen": 0 bis 4 }`, die Zahl der geschafften Phasen. Er kennt kein Kind und schreibt keine Ereignisse, der
Lernstand bleibt unberührt. Ein nicht lesbarer Wert fängt bei 0 an (`leseStand` in `src/wald/zehn.mjs`). Die Sicherung
als Datei enthält ihn nicht.

## Offen

- Version 2 seit Entscheidung 62 (`falle`, `antworten` und mit 63 `vorgemacht` je Frage). Alle drei Felder sind freiwillig, deshalb ist ein
  Stand der Version 1 ohne Änderung gültig: Er wird gelesen und als 2 gespeichert. Jede weitere Änderung am Format
  braucht eine neue Version.
- Version 3 seit Entscheidung 91: Zahlen darstellen und ordnen hat eine Zwischenstufe 5 „bis 10 000“, die alte
  Stufe 5 ist jetzt 6. Beim Laden eines älteren Stands stellt `umstellen` jede Station auf Zahlen 5 auf Zahlen 6 um
  und gibt ihr `uebernimmt: 5`. Bestand das Kind eine solche Station, gilt Stufe 5 als gekonnt (`lernstand`), und die
  Station zählt für Stufe 6 wie früher für Stufe 5. Eine nicht bestandene schenkt nichts. Weitere eingeschobene
  Stufen kommen in `UMZUEGE`.
- Version 4 seit Entscheidung 115: das Ereignis `stand` und `noten` je Kind. Ein Stand der Version 3 ist ohne
  Änderung gültig.
- Gespeichert wird im `localStorage` (etwa 1 MB je 1 000 Stationen, erlaubt sind rund 5 MB). Wächst der Stand in
  die Nähe davon, kommt IndexedDB (Entscheidung 66).
