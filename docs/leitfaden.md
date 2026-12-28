# Leitfaden: einen Knoten bauen

Stand: 16. Dezember 2026. Diese Regeln gelten für **jeden Knoten und jede Station**, nicht nur für den ersten
Knoten. Sie stehen **nur hier**: [entscheidungen.md](entscheidungen.md) nennt zu jeder Entscheidung nur, was und
wann entschieden wurde, und verweist für die Regel auf den Abschnitt hier. Wer einen Knoten baut, liest also nur
diese Seite. Das Modell dahinter (Wald, Front, Rückschritt) steht in [modell.md](modell.md), die Mehrsprachigkeit in
[mehrsprachigkeit.md](mehrsprachigkeit.md).

Was sich prüfen lässt, prüft der Code: `pruefeDarstellung` und `pruefeHilfen` in `src/stationen.mjs`. Der Test
`test/knoten.test.mjs` lädt jede Datei unter `src/knoten/` und prüft jedes Modul darin mit Stapeln aus allen
Stufen. Ein neuer Knoten muss dafür nichts tun, er muss die Prüfung nur bestehen.

**Ziel (Entscheidung 121):** ein Spiel ohne Wörter, siehe [konzept.md](konzept.md). Dieser Leitfaden gilt weiter für das
Spiel mit Text, bis das neue gebaut ist.

## 1. Ein Knoten ist ein Modul

Jede Aufgabenart bekommt eine eigene Datei `src/knoten/<art>.mjs` mit einem Modul. Seine Stufen sind
Einstellungen (Zahlenraum, Varianten), keine eigenen Programme. Das Modul liefert:

| Funktion | Was sie liefert |
| --- | --- |
| `stufen` | je Stufe `{ klasse, varianten, … }`, genau so viele Stufen und dieselben Klassen wie im Wald (`src/hamburg.mjs`) |
| `loesungen(z, stufe, variante, n)` | n Lösungen, die zur Stufe passen. Hier beginnt der Erzeuger. |
| `aufgabe(z, lösung, stufe, variante)` | die Frage, rückwärts aus der Lösung gebaut, nur als Daten |
| `istRichtig(aufgabe, antwort)` | rechnet die Bedingung der Aufgabe nach, statt mit der Lösung zu vergleichen |
| `fehler(aufgabe)` | **freiwillig:** typische Denkfehler mit gezieltem Satz, siehe Abschnitt 6. Das Spiel speichert, welcher erkannt wurde |
| `fallen(aufgabe)` | **freiwillig:** die Denkfehler, in die diese Aufgabe locken kann, etwa `nullen` bei 407. Jeder muss auch in `fehler` stehen. Ist die Ursache beim Kind erkannt, nimmt der Stapel mehr solche Aufgaben (Entscheidungen 61 und 62). Hat ein Denkfehler dieselbe Ursache wie einer in einer anderen Art, gehört er in `ZUORDNUNG` in `src/ursachen.mjs`, sonst wirkt er nur in seiner Art |
| `vormachen(aufgabe, fehler)` | **freiwillig:** die falsche Antwort, die ein Denkfehler aus `fallen` bei dieser Aufgabe ergibt, etwa 47 bei 407. Damit zeigt das Spiel „Fehler finden“, wenn sich eine Ursache hält (Entscheidung 63) |
| `rechenweg(aufgabe)` | drei Schritte für die höchstens drei Hilfen, Hilfe 1 und 2 dürfen `null` sein, siehe Abschnitt 6 |
| `einfachste(stufe, variante)` | die einfachste Aufgabe, die den Kniff der Stufe noch zeigt, für das Beispiel, oder `null`: kein Beispiel (Abschnitt 7) |
| `text(aufgabe)` | sprachneutrale Kennung, an der der Stapel doppelte Fragen erkennt |
| `darstellung(aufgabe)` | Anweisung, Rechenzeile, Bild, Hilfebild und Eingabe als Daten, siehe Abschnitt 3 |

Stapel, Prüfer, Hilfen und Beispiel kommen für alle Arten aus `src/stationen.mjs`, das Zeichnen und der
Ablauf aus `app/`. Ein Knoten zeichnet nichts selbst.

## 2. Aufgaben

- **Lösung zuerst.** Erst die Lösung wählen, dann die Frage rückwärts darum bauen.
- **Varianten je Stufe.** Eine Variante ist eine Aufgabenform mit eigenem Rechenweg. Jede Variante der Stufe kommt
  in jedem Stapel vor, keine Frage doppelt, das Beispiel nie. Auch keine Lösung doppelt, solange die Stufe genug
  verschiedene hergibt: `loesungen` liefert zuerst alle verschiedenen, Wiederholungen nur dahinter.
- **Im Zahlenraum der Stufe.** Jede Lösung, die eine Zahl ist, liegt im Zahlenraum der Stufe, auch beim Bündeln
  (Stufe 4: 100 bis 1000). Ausgenommen ist nur eine einzelne Ziffer als Lösung (Stelle ablesen).
- **Keine Aufgabe, die den Kniff nicht zeigt.** + 1 und − 1 (bei Zehnern + 10) nur, wo keine andere Zahl passt
  (Entscheidung 72). Ausnahme sind Nachbaraufgaben, deren Kniff das „um 1 anders“ ist (Entscheidung 73).
  Eine Falle nur, wo ihre falsche Antwort im Zahlenraum der Stufe ein Fehler ist, den Kinder dort wirklich machen:
  bis 20 kein „Fehler finden“ mit 11 + 6 = 71.
- **Typische Fehler hervorlocken.** Die Zahlen so wählen, dass die bekannten Fehler vorkommen können: Nullen im
  Innern (407, 30 050, nie nur am Ende), Zahlendreher, Nachbarn an einer Stelle, Übergänge. Welche Fehler je
  Aufgabenart typisch sind, steht in der Übersicht
  [Typical mistakes per task type](https://claude.ai/artifact/KUgGjsWjkE5b43gmJFJ6Ys). Am meisten bringen die, die
  eine einzige falsche Zahl ergeben: Sie lassen sich erkennen (`fehler`), hervorlocken (`fallen`) und vormachen
  (`vormachen`).
- **Mehrere Lösungen erlaubt.** Der Prüfer nimmt jede Antwort an, die die Bedingung erfüllt. Gleichwertige
  Schreibweisen zählen gleich: „07“, „1 000“.

## 3. Darstellung einer Frage

Hochkant, eine Frage je Bildschirm, wenig Text. Oben steht fest die Anweisung, unten fest Rechenzeile und Eingabe.
Dazwischen scrollen Bild und Hilfen. `pruefeDarstellung` prüft:

- **Anweisung:** Verb zuerst, höchstens 6 Wörter, eindeutig. Das erste Wort steht in `DARSTELLUNG.verben`
  (Zähle, Schreibe, Ergänze, Ordne, Rechne, Zerlege, Verdopple, Halbiere, Nutze, Runde, Überschlage, Vergleiche, Gehe, Drehe, Spiegle, Zeichne); ein neues Verb kommt
  bewusst dorthin.
  Statt des Verbs geht auch eine kurze Frage wie im Schulheft, die mit einem Wort aus `DARSTELLUNG.fragewoerter`
  beginnt (Welche, Kann, Wo, Wie) und mit „?“ endet („Welche Zahl fehlt?“, Entscheidung 88, „Wo liegt die Form?“, Entscheidung 111). Wörter wie im Schulheft haben Vorrang. In Klasse 1 liest das Spiel sie von selbst vor, wenn die
  Frage zum ersten Mal erscheint, sonst auf Knopfdruck.
- **Rechenzeile:** Zahlen, Zeichen und Antwortfelder, höchstens 7 Teile. Jedes Zeichen ist eine Meldung (Abschnitt 4). So viele Felder, wie die Antwort Teile hat.
  Setzt man die Lösung in die Felder, muss der Prüfer sie annehmen.
- **Bild** (`bild`): immer da, wenn die Aufgabe ohne es nicht lösbar wäre (Plättchen zählen, Zahl aus der Tafel).
- **Hilfebild** (`bildAlsHilfe`): kommt erst mit Hilfe 2 und steht im Spiel direkt unter ihr, siehe Abschnitt 5.
- **Zahlenraum der Bilder:** Die größte Zahl eines Bildes (`groessteZahl`) liegt unter der Grenze seines Typs.
- **Eingabe:** unten, mit dem Daumen erreichbar: der Ziffernblock. Jede Zahl wird getippt (Entscheidung 60). Knöpfe zum
  Auswählen (zwei bis vier) gibt es nur, wo die Antwort keine Zahl ist, etwa < oder > beim Vergleichen von Bruchteilen
  (Entscheidung 104). Die Begründung steht dort. Wird eine Antwort gezeichnet, ist das Kästchenbild selbst das
  Zeichenfeld (`raster`, Entscheidung 112): Kästchen antippen, unten nur „Löschen“ und Fertig. Mit `modus: 'linien'`
  werden Rasterlinien angetippt (Symmetrieachsen, Entscheidung 113); `vorlage` zeigt ein Bild über dem Zeichenfeld.
  Am Laptop geht dasselbe über die Tastatur: Ziffern, Rücktaste, Enter, Pfeile für das Feld (Entscheidung 87).

## 4. Schreibweise wie im Schulbuch

- **Stellen:** Ziffer und Kürzel stehen zusammen, eine Lücke nur zwischen den Stellen: **4Z 1E**, 4H 0Z 7E, 25Z.
  Nie „4 Z 1 E“. In der Rechenzeile liefert das Modul das Kürzel als eigene Meldung `stelle.kurz`, das Spiel hängt
  es an die Zahl oder das Feld davor (`1Z 8E = ☐`, `31 728 → ☐H`). In Texten schreibt der Katalog die Stelle
  zusammen. `pruefeHilfen` meldet eine getrennt geschriebene Stelle.
- **Zahlen** schreibt der Katalog: ab 10 000 mit Lücke (340 500), darunter ohne (4500).
- **Rechenzeichen** kommen aus dem Katalog, die Module liefern nur eine Kennung als Meldung `zeichen.<kennung>`:
  `gleich`, `kleiner`, `komma`, `pfeil`, `plus`, `minus`, `mal`, `geteilt`, `rest` (R bei Division mit Rest). `test/knoten.test.mjs` meldet jedes
  Zeichen in der Rechenzeile, das keine Meldung ist.
- **Zahlwörter** zusammengeschrieben wie in der Grundschule: „einhundert“, „eintausend“.

## 5. Bilder: Material wie im Schulbuch

Bilder zeigen das Material, mit dem die Kinder im Unterricht arbeiten. Jeder Bildtyp steht mit seiner Grenze in
`DARSTELLUNG.bilder` (`src/stationen.mjs`), hat seine größte Zahl in `groessteZahl` und wird in `app/spiel.mjs`
gezeichnet. Ein neuer Typ braucht alle drei.

| Bild | Wofür | Aussehen im Spiel |
| --- | --- | --- |
| `plaettchen` | Mengen zählen | rote Plättchen ungeordnet im Raster, in mindestens zwei Reihen. In der Frage antippbar: angetippt heißt gezählt |
| `zehnerfeld`, `zwanzigerfeld` | bis 10 und bis 20, Kraft der Fünf | 2 × 5 Punkte, zweimal nebeneinander. Erste Zahl blau (`da`), was dazukommt rot (`dazu`), was weggeht blass und durchgestrichen (`weg`, Entscheidung 71). `eins` kreist einen Punkt ein, der anders ist als auf der Karte, mit `weg: true` auch durchgestrichen (Nachbaraufgaben, Entscheidung 74). `ziel` kreist rot den Punkt ein, bis zu dem ergänzt wird (Entscheidung 76) |
| `hunderterfeld` | bis 100 | 10 × 10 Punkte, volle Zehnerstreifen, mit `dazu` und `weg` wie das Zehnerfeld |
| `stellenmaterial` | Stellenwerte bis 999, Analogie bei Plus und Minus | Hunderterplatten, Zehnerstangen, Einerpunkte. Bei 1Z 8E eine Stange und 8 Punkte. Eine Gruppe mit `teil: 'dazu'` ist rot, mit `teil: 'weg'` durchgestrichen; bei 80 + 50 acht und fünf Stangen, ungebündelt (Entscheidung 72). Gruppen derselben Stelle stehen zusammen: beim Verdoppeln 3 Stangen und 3 rote, beim Halbieren entbündelt 6 Stangen und 14 Punkte (Entscheidung 77) |
| `stellenwerttafel` | Stellenwerte, Bündeln, Stelle ablesen | Tafel mit Kürzeln. In der Frage mit Ziffern, als Hilfebild immer leer zum Eintragen |
| `rechenstrich` | Nachbarzehner, später Plus und Minus | Strich mit Einerstrichen, beschriftet nur die Zahlen in `beschriftet`, die Zahlen der Aufgabe |
| `sprungstrich` | Ergänzen und Rechnen in Schritten ab 100 | Rechenstrich ohne Einteilung, ein Bogen je Schritt, nicht maßstabsgetreu. Beschriftet nur die Zahlen der Aufgabe, die Bögen tragen keine Zahl (Entscheidung 70). Schritte unter 0 (Minus) gehen von rechts nach links (Entscheidung 71). Jeder Schritt springt in seine eigene Richtung: 47 + 20 − 1 erst nach rechts, dann 1 zurück (Entscheidung 73). Jeder Bogen hat eine Pfeilspitze, ein Schritt zurück springt unter dem Strich, ein Schritt von 1 ist schmal und flach (Entscheidung 74) |
| `zahlkarten` | Ordnen | Karten mit den Zahlen |
| `rechenkarte` | Tausch-, Umkehr-, Nachbaraufgaben: die bekannte Aufgabe | eine Karte wie in der Einspluseins-Tafel, mit Ergebnis: 8 + 5 = 13. Steht in der Frage über der Rechenzeile (Entscheidung 73) |
| `schriftlich` | Schriftlich addieren und subtrahieren | die Zahlen untereinander, Stelle unter Stelle mit den Kürzeln darüber, das Rechenzeichen vor der letzten Zahl, darunter der Strich (Entscheidung 98) |
| `punktefeld` | Mal und Geteilt, zuerst als Hilfebild für Gleichungen mit Platzhaltern (Stufen 3 und 4); die Doppelreihe beim Verdoppeln und Halbieren bis 20 (2 Reihen zu 7, Entscheidung 77) | `reihen` Reihen zu je `spalten` Punkten, nach 5 Spalten und 5 Reihen eine Lücke (Kraft der Fünf), bis 100. Zeigt die Mal-Aufgabe, mit der man rechnet (Entscheidung 76) |
| `zahlenstrahl` | Zahlenstrahl | ein Ausschnitt mit Teilstrichen, einige beschriftet, ein Pfeil von oben auf den gesuchten Strich (Entscheidung 100) |
| `mauer` | Zahlenmauern | Steine Reihe über Reihe, die Lücke mit Fragezeichen, versteckte Steine leer (Entscheidung 101) |
| `paeckchen` | Muster und Folgen: strukturierte Päckchen | die ersten Aufgaben ausgerechnet untereinander, die nächste in der Rechenzeile (Entscheidung 102) |
| `waage` | Gewichte: Balkenwaage | zwei Schalen mit Gewichten, das gesuchte mit Fragezeichen (Entscheidung 103) |
| `strichliste` | Daten | je Zeile Name und Striche, fünf als Bündel mit rotem Querstrich (Entscheidung 108) |
| `saeulen` | Daten | Säulendiagramm mit Skala links und Namen unter den Säulen (Entscheidung 108) |
| `figuren` | Ebene Figuren | Vielecke und Kreise in vier Farben, auch gedreht (Entscheidung 110) |
| `kaestchen` | Umfang und Fläche, Lage, Bauplan, Symmetrie | Raster mit farbigen Einheitsquadraten (Entscheidung 110), dazu Zeichen in Kästchen, Spiegelachse, Spaltennummern (Entscheidung 111) |
| `wuerfel` | Würfelbauwerke | Türme aus Würfeln schräg von vorne, aus den Höhen gezeichnet (Entscheidung 111) |
| `koerper` | Körper | Würfel, Quader, Kugel, Zylinder, Kegel, Pyramide nebeneinander (Entscheidung 111) |
| `rechteck` | Umfang und Fläche | Rechteck mit Seitenlängen in cm, Seiten im richtigen Verhältnis (Entscheidung 110) |
| `formen` | Formenmuster | Kreis, Dreieck, Quadrat, Stern groß in je eigener Farbe (Entscheidung 107) |
| `muenzen` | Geld | Münzen rund, Scheine eckig, jedes Stück mit Wert, gemischt (Entscheidung 106) |
| `uhr` | Uhr | Zifferblatt 1 bis 12 mit Minutenstrichen, kurzer schwarzer und langer roter Zeiger (Entscheidung 106) |

Regeln:

- **Das Hilfebild kommt mit Hilfe 2**, nicht vorher. Bei Hilfe 1 soll das Kind den Weg erst selbst gehen.
- **Ein Hilfebild darf den Weg zeigen, aber nichts fertig ausrechnen.** Material wie 1 Stange und 8 Punkte ist
  erlaubt. Eine Stellenwerttafel als Hilfebild bleibt immer leer, sonst stünde die gesuchte Ziffer schon darin
  (Stelle ablesen, Nachbarhunderter). `pruefeDarstellung` prüft das. Ein Rechenstrich, auch mit Sprüngen, beschriftet nur die Zahl der
  Aufgabe; `pruefeDarstellung` meldet eine Zahl der Lösung in `beschriftet`.
- **Passend zum Zahlenraum:** Zwanzigerfeld bis 20, Hunderterfeld bis 100, Material bis 999, darüber die Tafel
  und der Rechenstrich mit Sprüngen (bis 100 000).

## 6. Hilfen: drei Stufen

Jede Antwort wird sofort geprüft. Das Kind gibt höchstens dreimal ab (Entscheidungen 52 und 55). **Hilfen kommen nur
durch Fehlversuche:** Vor dem ersten Fehlversuch ist keine Hilfe zu sehen, und es gibt keinen Knopf „Hilfe“.

| Nach … | kommt | Regel | Beispiel (1Z 8E = ☐) |
| --- | --- | --- | --- |
| 1. falscher Antwort | **Hilfe 1**: der Weg | ohne Ergebnis und ohne die Zahlen der Lösung. Erkennt das Spiel einen typischen Fehler, steht davor ein gezielter Satz. | „Schreibe die Ziffern von links nach rechts ab. Eine leere Stelle bekommt eine 0.“ |
| 2. falscher Antwort | **Hilfe 2**: der erste Schritt | mit den echten Zahlen der Aufgabe, der letzte Schritt bleibt offen und endet mit „?“. Dazu das Hilfebild. | „1Z = 10, 8E = 8. Zusammen: 10 + 8 = ?“ |
| 3. falscher Antwort | **Lösung** | der kurze Rechenweg in einer Zeile, am Ende das Ergebnis. Die Frage ist zu Ende und zählt als falsch. | „10 + 8 = 18“ |

- **Hilfe 2 nennt die Stelle**, wenn eine Ziffer für Zehner, Hunderter oder mehr steht: „Bei den Zehnern steht 9.
  Bis 10Z fehlt 1Z. 1Z = ?“, nicht „Wie viele fehlen bis 10?“, sonst antwortet das Kind 1 statt 10 (Entscheidung 70).
- **Höchstens drei Stufen, nicht immer drei eigene** (Entscheidung 58). Hilfe 1 und Hilfe 2 dürfen leer sein, wenn
  es für die Aufgabenform keine sinnvolle gibt, etwa wenn bei einer einschrittigen Aufgabe schon der erste Schritt
  die Lösung wäre. Lieber leer als eine Hilfe, die das Ergebnis verrät. Die Lösung ist nie leer.
- **Jede Hilfe muss etwas Neues bringen** (Entscheidung 94). Sagt Hilfe 2 nur die Aufgabe noch einmal (Tauschaufgabe:
  „Beide Seiten sind 11: 2 + 9 = 9 + ?“) oder Hilfe 1 dasselbe wie Hilfe 2 mit anderen Worten, bleibt sie leer. Fall
  für Fall entscheiden, nicht überall drei Hilfen schreiben.
- **Bei einer leeren Hilfe** gibt das Kind trotzdem dreimal ab. Nach dem Fehlversuch steht nur „Noch nicht. Versuch
  es noch einmal.“, davor der gezielte Satz, wenn ein Denkfehler erkannt wird. Das Hilfebild kommt mit dem zweiten
  Fehlversuch auch ohne Text zu Hilfe 2. Eine Hilfe behält ihre Nummer: Ist Hilfe 1 leer, heißt die nächste „Hilfe 2“.
  Richtig nach einer leeren Hilfe zählt `mit`, weil ein Fehlversuch vorausging. Was das Spiel bei einer leeren Hilfe
  zeigt, steht an einer Stelle: `LEERE_HILFE` in `app/ablauf.mjs`.

- **Im Modul:** `rechenweg(aufgabe)` liefert diese drei Schritte als Meldungen, eine leere Hilfe als `null`, mit den ids
  `<art>.weg.<variante>.1` bis `.3`. `hilfeTeile(modul, aufgabe, n, { antwort })` in `src/stationen.mjs` stellt jede
  Hilfe daraus zusammen, mit dem gezielten Satz zur Antwort. Das Spiel (`app/ablauf.mjs`) und `hilfe()` lesen nur sie.
- **Hilfe 2 verrät nicht mehr als das Hilfebild.** Wo eine leere Tafel die Ziffer nicht verraten darf, nennt auch
  Hilfe 2 sie nicht: bei „Stelle ablesen“ der Weg zur Stelle („In 483 ist H die 3. Ziffer von rechts. Dort steht ?“).
- **Gezielte Sätze sind freiwillig** (Entscheidung 59). Ein Modul nimmt einen Denkfehler nur auf, wo er
  offensichtlich ist und sich an der Antwort sicher erkennen lässt, etwa eine vergessene Null (407 → 47). „Eins
  daneben“ ist nur dort ein Zählfehler, wo das Kind zählt, nicht bei 8500 + ☐ = 10 000 (Entscheidung 70). Ohne
  `fehler` sieht das Kind nach dem Fehlversuch nur die Hilfe. Jeder Eintrag in `fehler(aufgabe)` hat einen Satz
  (`<art>.fehler.<id>`), der genau diesen Denkfehler anspricht: „Prüfe die Nullen: Jede Stelle braucht eine
  Ziffer“, „Der Vorgänger kommt vorher, er ist kleiner.“ Ein Satz kommt je Frage nur einmal.
- **Nur, was das Kind schon kann** (Entscheidung 79). Eine Hilfe benutzt nur Wege und Zeichen, die das Kind auf
  dieser Stufe schon kennt, und ist nie schwerer als die Aufgabe. Bei Zählaufgaben heißt das weiterzählen, nicht
  rechnen: „Oben ist die Reihe voll, das sind 5. Zähle unten weiter: 5, ?“ statt „5 + 1 = ?“, als Lösung „Oben 5,
  unten weiter: 6“. Auch so endet Hilfe 2 mit „?“ und die Lösung mit dem Ergebnis; „Rechenweg“ heißt hier der Weg
  zum Ergebnis, nicht unbedingt eine Rechnung.
- **Knapp, ohne Lob, nur Mathematik.** Ein bis zwei kurze Sätze je Hilfe, höchstens 90 Zeichen
  (`DARSTELLUNG.maxHilfe`), auch für gezielte Sätze. Die Zahlen der Aufgabe, keine Platzhalter. Große Zahlen
  werden bei den Tausendern geteilt statt Stelle für Stelle („644 Tausender und 550“).
- **In Klasse 1** liest das Spiel jede neue Hilfe und die Lösung von selbst vor, in der Vorlese-Fassung des Katalogs
  (`vorlesen`): „5 + 1 = ?“ wird „5 plus 1 gleich wie viel?“.
- **Ergebnis einer Frage:** richtig ohne Fehlversuch zählt `ohne`, richtig nach Hilfe 1 oder 2 zählt `mit`, dreimal
  falsch zählt `falsch`. Ein Ergebnis `loesung` gibt es nicht mehr, weil nach der Lösung nicht mehr abgegeben wird.
- `pruefeHilfen` prüft bei jeder erzeugten Frage und in jeder Sprache mit Katalog: drei Schritte, davon Hilfe 1 und 2
  wahlweise `null` (kein leerer Text), die Lösung immer da. Für eine Hilfe, die es gibt, gilt: Hilfe 1 nennt keine
  Zahl der Lösung, auch keine einzelne Ziffer und bei mehreren Lösungszahlen keine davon (ausgenommen nur die
  Stufenzahlen 1, 10, 100, 1000; die 8 in 483 zählt nicht); Hilfe 2 endet mit „?“; die Lösung nennt jede Zahl der
  Lösung und endet mit der letzten; keine getrennt geschriebene Stelle; jeder Denkfehler hat einen Satz; jede Hilfe
  und jeder Satz höchstens 90 Zeichen.

## 7. Beispiel: „So geht das“

- Das Beispiel ist die **einfachste Aufgabe** der Stufe und Variante (`einfachste`), immer dieselbe und nie eine der
  10 Fragen. Sie zeigt den Kniff der Stufe noch: bei „bis 20 mit Übergang“ 9 + 2, nicht 9 + 1.
- Gezeigt wird es als eigene Seite **„So geht das“** (Entscheidung 53): die Anweisung, das Bild, die Rechenzeile mit
  eingetragener Lösung, darunter „So rechnest du:“ (Hilfe 2) und die Lösung, dann das Hilfebild. Hat Hilfe 2 kein Rechenzeichen, etwa
  beim Zählen, steht dort „So geht's:“ (Entscheidung 79). Kein Antwortfeld,
  es zählt nie. „Jetzt ich“ führt zur Frage.
- Es kommt **nur auf Knopfdruck** über den Knopf „Beispiel“, nie von selbst (Entscheidung 78). Wer den Kniff
  schon kann, wird nicht gebremst.
- **In Klasse 1** wird es beim Öffnen vorgelesen, mit „So rechnest du“ und der Lösung, sonst auf Knopfdruck.
- **Ein Beispiel nur, wo Vormachen etwas zeigt** (Entscheidung 94): ein Rechenweg oder eine neue Form der Aufgabe.
  Kein Beispiel bei Stufen „auswendig“ (Einmaleins S4, Geteilt S2) und wo der Kniff aus einer früheren Klasse bekannt
  ist (Tauschaufgabe S2). Dann gibt `einfachste` für diese Stufe und Variante `null` zurück, und der Knopf „Beispiel“
  fehlt.

## 8. Mehrsprachig

Alles, was das Kind liest, ist eine Meldung `{ id, werte }`: Anweisung, Hilfen, gezielte Sätze, Stellenkürzel,
Rechenzeichen, Zahlwörter, Knöpfe des Spiels und die Namen der Arten und Stufen in der Stufenwahl (`wald.art`,
`wald.stufe`). Das Vorlesen nimmt die Sprache aus dem Katalog (`sprachcode`) und spricht dessen Vorlese-Fassung
(`vorlesen`), wenn er eine hat. Jede id steht im deutschen Katalog `src/sprache/de.mjs` und im
englischen `src/sprache/en.mjs` und im nepalischen `src/sprache/ne.mjs`, dort frei formuliert (Entscheidungen 118
und 120). Zahlen bleiben Zahlen in den
Werten, der Katalog schreibt sie. Gespeichert werden nie Texte. Einzelheiten in [mehrsprachigkeit.md](mehrsprachigkeit.md).

## 9. Ein Knoten ist fertig, wenn

- [ ] die Datei unter `src/knoten/` liegt und `npm test` grün ist, also `test/knoten.test.mjs` das Modul mit allen
      Stufen geprüft hat (Darstellung, Hilfen, Beispiele, Denkfehler, Texte im Katalog)
- [ ] eigene Tests die Einzelfälle prüfen: Schreibweisen, Zahlenraum je Stufe, Hilfebilder verraten nichts und,
      wenn es welche gibt, erkannte Denkfehler
- [ ] jede Variante ein „So geht das“ hat, das sich im Spiel gut liest
- [ ] die typischen Fehler der Art aus der Übersicht geprüft sind: erkennbare in `fehler`, mit `fallen` und
      `vormachen`, wo eine Aufgabe sie hervorlocken kann, und jeder Fehler mit einer Ursache, die es schon gibt
      (etwa die Null als Platzhalter), in `ZUORDNUNG` in `src/ursachen.mjs`
- [ ] die Bilder Material wie im Schulbuch zeigen und das Hilfebild erst mit Hilfe 2 kommt
- [ ] `docs/modell.md` den Knoten beschreibt (Stufen, Varianten, Bilder, Denkfehler) und jede Entscheidung mit Datum
      in `docs/entscheidungen.md` steht
- [ ] ein `npm run`-Skript unter `beispiele/` den Knoten zeigt, wie `npm run zahlen`

## Offen

- **Zerlegen und Ergänzen** (Entscheidung 69), **Plus und Minus im Kopf** (Entscheidungen 71 und 72), **Tausch-,
  Umkehr-, Nachbaraufgaben** (Entscheidung 73), **Gleichungen mit Platzhaltern** (Entscheidungen 75 und 76), **Verdoppeln
  und Halbieren** (Entscheidung 77), **Kleines Einmaleins** und **Geteilt und Rest** (Entscheidung 90), **Zehner- und großes
  Einmaleins** (Entscheidung 92) und **Halbschriftlich rechnen** (Entscheidung 93) **Rechengesetze** (Entscheidung 95) und **Runden und
  Überschlagen** (Entscheidung 96) **Gerade, ungerade, Teiler** (Entscheidung 97) und
  **Schriftlich addieren und subtrahieren** (Entscheidung 98) , **Schriftlich multiplizieren und dividieren**
  (Entscheidung 99) **Zahlenstrahl** (Entscheidung 100) , **Zahlenmauern**
  (Entscheidung 101), **Muster und Folgen** (Entscheidung 102) die sechs **Größen** (Entscheidung 103) **Geld** und **Uhr** (Entscheidung 106) **Daten** und **Kombinatorik** (Entscheidung 108) **Sachaufgaben** (Entscheidung 109) **Ebene Figuren** und **Umfang und Fläche** (Entscheidung 110) sowie **Lage und Wege**, **Würfelbauwerke**, **Körper**, **Spiegeln und Symmetrie** und **Vergrößern und Verkleinern** (Entscheidung 111) sind nach
  diesem Leitfaden neu gebaut, Plus und Minus nach dem
  Entfernen des frühen Entwurfs (Entscheidung 59).
- Im Spiel wählbar sind die Knoten in `src/module.mjs`: Zahlen darstellen und ordnen, Zerlegen und Ergänzen, Plus
  und Minus im Kopf, Tausch-, Umkehr-, Nachbaraufgaben, Gleichungen mit Platzhaltern, Verdoppeln und Halbieren, Kleines Einmaleins, Geteilt und Rest, Zehner- und großes
  Einmaleins, Halbschriftlich rechnen, Rechengesetze und geschickt rechnen, Runden und Überschlagen, Gerade, ungerade, Teiler sowie Schriftlich addieren, subtrahieren, multiplizieren und dividieren, der Zahlenstrahl, die Zahlenmauern, Muster und Folgen sowie Längen, Gewichte, Hohlmaße, Größen mit Komma, Zeitspannen und Brüche bei Größen, Geld und Uhr, Daten erfassen und darstellen, Alle Möglichkeiten finden, Sachaufgaben, Ebene Figuren, Umfang und Fläche, Lage und Wege, Würfelbauwerke, Körper, Spiegeln und Symmetrie sowie Vergrößern und Verkleinern.
  Ein fertiger Knoten kommt dort hinein und seine Datei in die Liste in `sw.js`, dann steht er in der Stufenwahl
  und hat auf der Karte den Knopf „Spielen“.
