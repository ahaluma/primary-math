# Aufgabenwald: Modell der Abhängigkeiten

Stand: 15. Dezember 2026. Abschrift des Dokuments [Aufgabenwald: Modell der Abhängigkeiten](https://claude.ai/artifact/NzvCYapVpbXuYUcZwCV6Fs); die Bilder und Diagramme gibt es nur dort.

## Kurzfassung

- **Der Hamburger Wald** deckt Klasse 1 bis 4 ab: 41 Aufgabenarten mit 143 Stufen und 149 Kanten (132 zwingend, 17 empfohlen), gegliedert nach den fünf Leitideen des Bildungsplans.
- **Ein Knoten ist eine Aufgabenart, die über die Klassen gleich bleibt und nur schwerer wird.** Ein Beispiel ist Plus und Minus im Kopf: sieben Stufen, von „bis 10“ in Klasse 1 bis zu „Tausender“ in Klasse 4. Jede Stufe nennt die Klasse, in die der Bildungsplan sie legt. Neue Knoten öffnen nach Lernstand, höchstens eine Klasse voraus. Innerhalb eines Knotens wählt nur der Lernstand die Stufe. Wer scheitert, geht zu den Vorgängern zurück. Wer schnell ist, darf in höhere Klassen vorgreifen.
- **12 Arten starten sofort und parallel**, das sind die Wurzeln des Walds: Zahlen darstellen und ordnen, Uhr, Längen, Gewichte (ab Klasse 2), Muster, Zuordnungen, Lage und Wege, Ebene Figuren, Körper, Spiegeln, Alle Möglichkeiten finden, Zufall. Vier davon brauchen auch auf keiner höheren Stufe zwingend etwas anderes: Zahlen darstellen und ordnen, Lage und Wege, Ebene Figuren, Spiegeln und Symmetrie.
- **Danach entscheidet die Front:** Sie enthält alles, dessen Voraussetzungen gerade erfüllt sind. Am ersten Schultag sind das 11 Arten. Wer alles Erreichbare parallel lernt, braucht mindestens 15 Lernrunden, so lang ist die längste Kette.
- **Kanten zeigen auf Stufen, nicht auf ganze Arten**, und der Graph ist kein reiner Wald: Viele Arten haben mehrere Vorgänger. Gezeichnet wird der Wald über einen Hauptvorgänger je Art.

## Bausteine des Modells

| Baustein | Was er ist | Beispiel |
| --- | --- | --- |
| **Aufgabenart** (Knoten) | Eine Art von Aufgabe mit eigenem Aufbau: Kennung, Name, Bereich (Zahlen, Rechnen, Raum und Form, Größen, Daten), Anzahl Stufen | `einmaleins`, „Einmaleins“, Bereich Rechnen, 3 Stufen |
| **Stufe** | Die Schwierigkeit innerhalb einer Art. Die Stufen einer Art bilden eine Leiter: ★★ öffnet sich erst nach ★. Jede Stufe hat ihren eigenen Aufgabenerzeuger und eine Klasse (1 bis 4). | ★ Reihen 2, 5, 10 · ★★ alle Reihen · ★★★ Umkehraufgaben und Geteilt |
| **Voraussetzung** (Kante) | Von *Art A auf Stufe r* zu *Art B auf Stufe s*: B auf Stufe s öffnet sich erst, wenn A auf Stufe r gekonnt ist. | Plus und Minus bis 20 ★★ → Einmaleins ★ |
| **Stand** | Je Kind und je (Art, Stufe) einer von vier Zuständen: *gesperrt*, *offen*, *in Arbeit*, *gekonnt*. | Einmaleins ★ gekonnt, ★★ in Arbeit, ★★★ gesperrt |

Die Leiter innerhalb einer Art ist selbst eine Kette von Kanten (★ → ★★ → ★★★). Sie wird nicht hingeschrieben, sondern gilt immer.

## Wald oder Graph: warum Kanten auf Stufen zeigen

**Ein Wald** heißt: Jeder Knoten hat höchstens einen Vorgänger. Das ist schön einfach, passt aber nicht überall zur Grundschulmathematik. Körper brauchen Flächenformen *und* Lage im Raum, Sachaufgaben brauchen Kopfrechnen *und* Einmaleins.

**Vorschlag:** Gespeichert wird ein gerichteter Graph ohne Kreise (DAG). Jede Art hat einen **Hauptvorgänger**, die Kante zu ihrer ersten Stufe, die zuerst eingetragen ist. Folgt man nur den Hauptvorgängern, entsteht genau der Wald, den du dir vorstellst: Er dient zum Zeichnen und Erklären. Die übrigen Kanten sind **Querkanten**; sie werden gestrichelt gezeichnet, zählen aber beim Freischalten voll mit.

**Warum Kanten auf Stufen zeigen:** Zeigten sie auf ganze Arten, müsste das Einmaleins warten, bis Plus und Minus bis 20 auch auf ★★★ sitzt. Das ist unnötig. Mit Stufen beginnt Einmaleins ★ schon, wenn Plus und Minus ★★ gekonnt ist, und Zahlenmauern ★ starten sehr früh, während Zahlenmauern ★★★ erst Kopfrechnen bis 100 braucht. Eine Art kann so gleichzeitig früh beginnen und spät enden.

**Eine feste Regel:** Es gibt keine Kreise. Das wird beim Laden geprüft (siehe Algorithmen).

### Entscheidungen zum Graphen

- **Mehrere Vorgänger sind erlaubt.** Der Graph behält seine Querkanten. Als Wald gezeichnet wird er über den Hauptvorgänger jeder Art.
- **Nur UND.** Eine Stufe öffnet sich erst, wenn alle ihre zwingenden Vorgänger gekonnt sind. Alternative Wege mit ODER gibt es nicht. Sie lassen sich später nachrüsten, falls ein Fall sie braucht.
- **Rückschritt Schritt für Schritt.** Beim Scheitern werden erst die direkten Vorgänger geprüft. Nur wo eine Lücke ist, geht es eine Ebene tiefer.
- **Zwingende und empfohlene Kanten.** Eine zwingende Kante sperrt. Eine empfohlene Kante sperrt nichts, sie stellt nur Stufen nach vorn, deren hilfreiche Vorgänger schon sitzen. Ein Beispiel: Verdoppeln hilft beim Einmaleins, ist aber keine Bedingung dafür. Im Hamburger Wald sind 17 der 149 Kanten empfohlen.
- **So viele Stufen wie nötig.** Jede Art hat so viele Stufen, wie ihr Inhalt verlangt, im Hamburger Wald zwischen 2 und 7. So können lange Arten wie Plus und Minus über alle vier Klassen weiterwachsen.

## Der Hamburger Wald: Klasse 1 bis 4

Jede Zeile ist eine Aufgabenart. Eingerückt steht sie unter ihrem Hauptvorgänger, also unter der ersten Voraussetzung ihrer ersten Stufe. Die Punkte rechts sind ihre Stufen, eingetragen in der Klasse, in die sie nach dem Bildungsplan gehören. Fett gedruckte Arten sind Wurzeln und können sofort beginnen. Weitere Voraussetzungen, die Querkanten, stehen in den Tabellen darunter.

*Bild im Dokument: Aufgabenwald Klasse 1 bis 4 (Aufgabenwald Klasse 1 bis 4 · 41 Arten, 12 Wurzeln)*

Grundlage sind die Inhalte je Klasse und die Anforderungen am Ende von Klasse 4 im [Hamburger Bildungsplan Mathematik Grundschule 2022](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf). Für Klasse 1 bis 3 nennt der Plan die Inhalte im Einzelnen. Für Klasse 4 nennt er nur die Themen und die Anforderungen am Ende der Grundschule. Deshalb ist die Aufteilung in Stufen dort ein Vorschlag, besonders bei schriftlich multiplizieren und dividieren, Brüchen bei Größen und Vergrößern mit Maßstab. „S2“ heißt Stufe 2, „K3“ heißt Klasse 3.

### Zahl und Operation

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Zahlen darstellen und ordnen** · Wurzel | S1 K1: bis 10: zählen, Mengen, Zahlbilder · S2 K1: bis 20: Zehner und Einer, Vorgänger, Nachfolger, vergleichen · S3 K2: bis 100: Hunderterfeld, Stellenwerttafel Z E, Nachbarzehner · S4 K3: bis 1000: T H Z E, Stufenzahlen, Nachbarhunderter · S5 K4: bis 1 000 000: Stellenwerte bis HT, Zahlwörter | keine (unabhängig) |
| **Zahlenstrahl** | S1 K1: bis 20 ablesen und eintragen · S2 K2: bis 100, Einer-, Zweier-, Fünferschritte · S3 K3: bis 1000, ungewohnte Skala · S4 K4: bis 1 000 000 | S1: Zahlen darstellen und ordnen S2 · S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4 · S4: Zahlen darstellen und ordnen S5 |
| **Zerlegen und Ergänzen** | S1 K1: Partnerzahlen bis 10 · S2 K1: Zerlegen bis 20, Ergänzen zur 10 · S3 K2: Ergänzen zum Nachbarzehner und zu 100 · S4 K3: Ergänzen zum Nachbarhunderter und zu 1000 · S5 K4: Ergänzen zu 10 000 und 100 000 | S1: Zahlen darstellen und ordnen S1 · S2: Zahlen darstellen und ordnen S2 · S3: Zahlen darstellen und ordnen S3 · S4: Zahlen darstellen und ordnen S4 · S5: Zahlen darstellen und ordnen S5 |
| **Verdoppeln und Halbieren** | S1 K1: bis 20 · S2 K2: bis 100, auch ungerade Zehner · S3 K3: bis 1000 | S1: Zahlen darstellen und ordnen S2, Plus und Minus im Kopf S2 · S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4 |
| **Gerade, ungerade, Teiler** | S1 K1: gerade und ungerade bis 20 · S2 K2: gerade und ungerade bis 100, Quadratzahlen · S3 K3: Teiler, Vielfache, Quersumme | S1: Verdoppeln und Halbieren S1 · S2: Zahlen darstellen und ordnen S3 · S3: Kleines Einmaleins S4, Zahlen darstellen und ordnen S4 |
| **Plus und Minus im Kopf** | S1 K1: bis 10 · S2 K1: bis 20 ohne Zehnerübergang · S3 K1: bis 20 mit Zehnerübergang · S4 K2: bis 100 ohne Übergang, Analogieaufgaben · S5 K2: bis 100 mit Übergang · S6 K3: bis 1000 mit Stufenzahlen und Analogien · S7 K4: große Zahlen: Tausender plus und minus | S1: Zerlegen und Ergänzen S1 · S3: Zerlegen und Ergänzen S2 · S4: Zahlen darstellen und ordnen S3 · S5: Zerlegen und Ergänzen S3 · S6: Zahlen darstellen und ordnen S4, Zerlegen und Ergänzen S4 · S7: Zahlen darstellen und ordnen S5 |
| **Tausch-, Umkehr-, Nachbaraufgaben** | S1 K1: bis 20 · S2 K2: bis 100 | S1: Plus und Minus im Kopf S2 · S2: Plus und Minus im Kopf S4 |
| **Gleichungen mit Platzhaltern** | S1 K1: 3 + ? = 8 bis 20 · S2 K2: ? − 7 = 25 bis 100 · S3 K3: mit Mal und Geteilt · S4 K4: zwei Rechenschritte: 3 · ? + 5 = 26 | S1: Tausch-, Umkehr-, Nachbaraufgaben S1 · S2: Plus und Minus im Kopf S5, Tausch-, Umkehr-, Nachbaraufgaben S2 · S3: Geteilt und Rest S1, Kleines Einmaleins S4, Zahlen darstellen und ordnen S4 |
| **Kleines Einmaleins** | S1 K2: Grundvorstellung: Punktefelder, gleiche Summanden · S2 K2: Kernaufgaben: mal 1, 2, 5, 10 · S3 K2: abgeleitete Reihen: 3, 4, 6 bis 9 · S4 K2: alle Reihen gemischt, auswendig | S1: Plus und Minus im Kopf S3, Verdoppeln und Halbieren S1, Zahlen darstellen und ordnen S3 · S3: Verdoppeln und Halbieren S2 |
| **Geteilt und Rest** | S1 K2: Aufteilen und Verteilen, Umkehraufgabe · S2 K3: Division mit Rest · S3 K4: große Zahlen durch einstellige Zahlen im Kopf | S1: Kleines Einmaleins S2 · S2: Kleines Einmaleins S4 · S3: Zehner- und großes Einmaleins S3 |
| **Zehner- und großes Einmaleins** | S1 K3: mal und durch 10 und 100, Zehner-Einmaleins (3 · 40) · S2 K3: großes Einmaleins herleiten (13 · 7) · S3 K4: mit Nullen bis zur Million (40 · 300, 24 000 : 6) | S1: Kleines Einmaleins S4, Zahlen darstellen und ordnen S4 · S2: Halbschriftlich rechnen S3 · S3: Zahlen darstellen und ordnen S5 |
| **Rechengesetze und geschickt rechnen** | S1 K3: Vertauschen und Verbinden · S2 K3: Verteilen, Malkreuz · S3 K4: geschickt rechnen, Rechenwege vergleichen | S1: Kleines Einmaleins S4, Plus und Minus im Kopf S5 · S2: Zehner- und großes Einmaleins S1 · S3: Zehner- und großes Einmaleins S3 |
| **Halbschriftlich rechnen** | S1 K2: Plus und Minus bis 100: schrittweise, Hilfsaufgabe · S2 K3: Plus und Minus bis 1000 · S3 K3: Mal und Geteilt bis 1000 (7 · 34, 96 : 4) · S4 K4: flexibel mit großen Zahlen, Fehler finden | S1: Plus und Minus im Kopf S4 · S2: Plus und Minus im Kopf S6 · S3: Kleines Einmaleins S4, Zehner- und großes Einmaleins S1 · S4: Zahlen darstellen und ordnen S5 |
| **Runden und Überschlagen** | S1 K3: auf Zehner und Hunderter runden · S2 K3: Überschlag bei Plus und Minus · S3 K4: große Zahlen, Überschlag bei Mal und Geteilt, „Kann das stimmen?“ | S1: Zahlen darstellen und ordnen S4, Zahlenstrahl S3 · S2: Plus und Minus im Kopf S6 · S3: Zahlen darstellen und ordnen S5, Zehner- und großes Einmaleins S3 |
| **Schriftlich addieren** | S1 K3: ohne Übertrag · S2 K3: mit Übertrag · S3 K4: mehrere Zahlen, bis zur Million | S1: Halbschriftlich rechnen S2, Zahlen darstellen und ordnen S4 · S3: Zahlen darstellen und ordnen S5 |
| **Schriftlich subtrahieren** | S1 K3: ohne Übertrag · S2 K3: mit Übertrag · S3 K4: über Nullen, bis zur Million, Probe | S1: Schriftlich addieren S1 · S2: Schriftlich addieren S2 · S3: Zahlen darstellen und ordnen S5 |
| **Schriftlich multiplizieren** | S1 K4: mal einstellige Zahl · S2 K4: mal zweistellige Zahl | S1: Zehner- und großes Einmaleins S2, Schriftlich addieren S2, Runden und Überschlagen S2 |
| **Schriftlich dividieren** | S1 K4: durch einstellige Zahl, ohne Rest · S2 K4: mit Rest, Probe mit Mal | S1: Schriftlich multiplizieren S1, Geteilt und Rest S2, Schriftlich subtrahieren S2 |
| **Sachaufgaben** | S1 K1: Rechengeschichten zu Bildern · S2 K2: ein Schritt bis 100 · S3 K2: mit Mal und Geteilt · S4 K3: zwei Schritte, mit Größen · S5 K4: mehrere Schritte, überflüssige Angaben, Plausibilität | S1: Plus und Minus im Kopf S1 · S2: Plus und Minus im Kopf S4 · S3: Kleines Einmaleins S4, Geteilt und Rest S1 · S4: Geld S4, Längen S3, Halbschriftlich rechnen S2 · S5: Runden und Überschlagen S2, Größen mit Komma S1 |

### Größen und Messen

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Geld** | S1 K1: Euro bis 20 €: Münzen und Scheine, wechseln · S2 K2: Euro und Cent bis 100 · S3 K2: bezahlen und Rückgeld · S4 K3: Cent und Euro umrechnen, bis 1000 € | S1: Zahlen darstellen und ordnen S2, Plus und Minus im Kopf S2 · S2: Zahlen darstellen und ordnen S3 · S3: Plus und Minus im Kopf S5 · S4: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 |
| **Uhr und Zeitpunkte** · Wurzel | S1 K1: Tagesverlauf, volle Stunden · S2 K2: halbe und Viertelstunden · S3 K2: minutengenau, 60-Minuten-Struktur | S3: Zahlen darstellen und ordnen S3, Kleines Einmaleins S2 |
| **Zeitspannen** | S1 K2: Dauer in vollen Stunden · S2 K3: Dauer in Stunden und Minuten, umrechnen · S3 K4: Sekunden bis Jahre, über Mitternacht | S1: Uhr und Zeitpunkte S1, Plus und Minus im Kopf S2 · S2: Uhr und Zeitpunkte S3, Plus und Minus im Kopf S5 · S3: Kleines Einmaleins S4 |
| **Längen** · Wurzel | S1 K1: Meter, vergleichen und schätzen · S2 K2: cm und m, mit dem Lineal messen und zeichnen · S3 K3: dm und km, in Nachbareinheiten umrechnen · S4 K4: mm, alle Einheiten | S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 |
| **Gewichte** · Wurzel | S1 K2: leichter und schwerer, Balkenwaage · S2 K3: g und kg, wiegen, umrechnen · S3 K4: t | S2: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 · S3: Zahlen darstellen und ordnen S5 |
| **Hohlmaße** | S1 K4: l und ml, Gefäße füllen · S2 K4: umrechnen, ½ l, ¼ l, ¾ l | S1: Gewichte S2 · S2: Brüche bei Größen S1 |
| **Größen mit Komma** | S1 K4: Geld: 3,45 € in Cent und zurück · S2 K4: Längen und Gewichte: 2,05 m, 1,5 kg | S1: Geld S4 · S2: Längen S3, Gewichte S2 |
| **Brüche bei Größen** | S1 K4: Hälfte, Viertel, Dreiviertel von 1 h, 1 kg, 1 m · S2 K4: Zehntel und Bruchteile vergleichen | S1: Geteilt und Rest S2, Uhr und Zeitpunkte S2, Zeitspannen S2, Gewichte S2 |

### Muster, Strukturen und funktionaler Zusammenhang

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Muster und Folgen** · Wurzel | S1 K1: Formenmuster fortsetzen · S2 K1: strukturierte Päckchen bis 20 · S3 K2: Zahlenfolgen bis 100, Regel beschreiben · S4 K3: Zahlenfolgen bis 1000, Regel finden · S5 K4: große Zahlenfolgen, Gleichheit von Termen | S2: Plus und Minus im Kopf S2 · S3: Zahlen darstellen und ordnen S3 · S4: Zahlen darstellen und ordnen S4 · S5: Zahlen darstellen und ordnen S5, Gleichungen mit Platzhaltern S3 |
| **Zahlenmauern und Rechendreiecke** | S1 K2: drei Steine bis 20 · S2 K2: drei Steine bis 100 · S3 K2: Lücken unten und in der Mitte · S4 K3: vier Steine bis 1000, forschen | S1: Plus und Minus im Kopf S3 · S2: Plus und Minus im Kopf S5 · S3: Gleichungen mit Platzhaltern S2 · S4: Plus und Minus im Kopf S6 |
| **Zuordnungen und Tabellen** · Wurzel | S1 K1: Eins-zu-eins-Zuordnung · S2 K2: Anzahl und Preis in Tabellen · S3 K3: proportionale Tabellen · S4 K4: funktionale Beziehungen: Weg und Zeit | S2: Kleines Einmaleins S2, Geld S2 · S3: Kleines Einmaleins S4 · S4: Zehner- und großes Einmaleins S3, Zeitspannen S2 |

### Raum und Form

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Lage und Wege** · Wurzel | S1 K1: oben, unten, vor, hinter, rechts, links · S2 K2: Lage aus anderer Sicht, Wegepläne · S3 K3: Wege auf Karten beschreiben · S4 K4: gedanklich orientieren und drehen | keine (unabhängig) |
| **Würfelbauwerke** | S1 K1: nach Bild bauen · S2 K2: Würfel zählen · S3 K3: Baupläne und Ansichten · S4 K4: Ansichten gedanklich zuordnen | S1: Lage und Wege S1 · S2: Zahlen darstellen und ordnen S1 · S3: Lage und Wege S2 · S4: Lage und Wege S3 |
| **Ebene Figuren** · Wurzel | S1 K1: Dreieck, Viereck, Kreis erkennen · S2 K2: Quadrat, Rechteck, Vieleck, Ecken und Seiten · S3 K3: Eigenschaften vergleichen · S4 K4: klassifizieren und genau zeichnen | keine (unabhängig) |
| **Umfang und Fläche** | S1 K2: Figuren aus Einheitsquadraten, Umfang zählen · S2 K3: Flächen durch Auslegen vergleichen · S3 K4: Umfang und Fläche von Rechtecken | S1: Ebene Figuren S2, Plus und Minus im Kopf S2 · S3: Kleines Einmaleins S4, Längen S2 |
| **Körper** · Wurzel | S1 K1: Würfel und Kugel, rollen und kippen · S2 K2: Quader, Ecken, Kanten, Flächen · S3 K3: Körper vergleichen und skizzieren · S4 K4: Zylinder, Kegel, Pyramide, Netze | S2: Ebene Figuren S2, Würfelbauwerke S2 · S4: Ebene Figuren S3, Würfelbauwerke S3 |
| **Spiegeln und Symmetrie** · Wurzel | S1 K1: spiegeln und falten · S2 K2: Symmetrieachsen einzeichnen · S3 K3: Spiegelbilder im Raster zeichnen · S4 K4: Achsensymmetrie beschreiben | S2: Ebene Figuren S1 · S3: Lage und Wege S2 |
| **Vergrößern und Verkleinern** | S1 K4: im Raster doppelt und halb so groß · S2 K4: Maßstab 1 : 10 und 1 : 100 | S1: Spiegeln und Symmetrie S3, Kleines Einmaleins S4, Umfang und Fläche S2 · S2: Längen S3 |

### Daten und Zufall

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Daten erfassen und darstellen** | S1 K1: Strichliste und Säulen bis 20 · S2 K2: Tabellen und Säulendiagramme bis 100 · S3 K3: Diagramme mit Skala in Zehnern · S4 K4: Diagramme kritisch lesen, große Werte | S1: Zahlen darstellen und ordnen S1 · S2: Zahlen darstellen und ordnen S3 · S3: Kleines Einmaleins S2, Zahlen darstellen und ordnen S4 · S4: Runden und Überschlagen S1 |
| **Alle Möglichkeiten finden** · Wurzel | S1 K1: zwei Dinge anordnen, durch Probieren · S2 K2: drei Dinge anordnen, Baumdiagramm · S3 K3: systematisch mit Tabellen · S4 K4: mit und ohne Reihenfolge | S3: Kleines Einmaleins S2 |
| **Zufall und Chancen** · Wurzel | S1 K1: sicher, möglich, unmöglich · S2 K2: Würfel und Münze: Häufigkeiten mit Strichliste · S3 K3: Häufigkeiten deuten, fair oder unfair · S4 K4: Chancen schätzen und vergleichen | S2: Daten erfassen und darstellen S1 · S3: Daten erfassen und darstellen S2 · S4: Alle Möglichkeiten finden S2 |
| **Strategiespiele (NIM)** | S1 K1: Feldlänge 10, Gewinnzug finden · S2 K2: Feldlänge 15, Strategie beschreiben | S1: Zahlen darstellen und ordnen S1 · S2: Plus und Minus im Kopf S2 |

## Regeln: Freischalten, Front, parallele Auswahl

1. **Offen:** Eine Stufe ist offen, wenn alles gekonnt ist, worauf sie aufbaut: die eigene Stufe darunter, jede Kante, die auf sie zeigt, und deren Vorgänger, über alle Ebenen.
2. **Gekonnt:** Zu jeder Stufe gibt es Stationen mit je 10 Fragen. Die Stufe ist gekonnt, wenn das Kind in einer Station mindestens 8 Fragen ohne Hilfe richtig beantwortet und mindestens 9 Fragen mit oder ohne Hilfe. 8 ohne und 1 mit Hilfe reicht also, 7 ohne und 3 mit Hilfe nicht. Bei Auswahlfragen mit 2 bis 3 Knöpfen ist Raten leicht. Dort gilt deshalb: alle 10 richtig und mindestens 9 davon ohne Hilfe. Die Station muss an zwei verschiedenen Tagen bestanden werden, jedes Mal mit neuen Fragen. Eine Antwort, die erst nach gezeigter Lösung kommt, zählt nie als richtig.
3. **Front:** Für jede Art zählt nur ihre niedrigste nicht gekonnte Stufe. Ist sie offen, gehört sie zur Front. Jede Art steht also höchstens einmal in der Front.
4. **Parallel üben:** Alle Stufen der Front stehen gleichzeitig als Stationen zur Wahl. Sie bevorzugt Arten, die lange nicht dran waren oder gerade wackeln. Etwa jede fünfte Aufgabe wiederholt eine schon gekonnte Stufe.
5. **Klasse und Lernstand öffnen Knoten, der Lernstand allein wählt die Stufe.** Ein neuer Knoten öffnet sich, wenn seine Voraussetzungen sitzen und seine Startklasse (die Klasse seiner ersten Stufe) höchstens eine Klasse über der des Kindes liegt. Ein schnelles Kind in Klasse 2 kann so „Schriftlich subtrahieren“ aus Klasse 3 beginnen, „Schriftlich multiplizieren“ aus Klasse 4 aber noch nicht. Innerhalb eines offenen Knotens zählt nur der Lernstand: Plus und Minus wächst weiter, so weit das Kind kommt, auch über seine Klasse hinaus, und fällt bei Lücken zurück. Außerdem dient die Klasse als Startpunkt und für Eltern als Richtklasse je Leitidee, etwa „Zahl und Operation: auf Höhe Klasse 3“.
6. **Rückschritt beim Scheitern:** Beantwortet ein Kind in zwei Stationen einer Stufe hintereinander weniger als 5 von 10 Fragen richtig, auch mit Hilfe, bekommt es eine kurze Prüfstation aus ihren direkten Vorgängern: 5 Fragen je Vorgänger, auf genau der Stufe, die vorausgesetzt wird. Ein Vorgänger sitzt bei mindestens 4 von 5 richtig ohne Hilfe, bei Auswahlfragen mit 2 bis 3 Knöpfen bei 5 von 5. Antworten mit Hilfe zählen hier nicht. Was dort sitzt, bleibt gekonnt. Was nicht sitzt, wird zurückgestuft und kommt wieder in die Front, und die schwere Stufe wartet mit allem, was darauf aufbaut, bis es wieder sitzt. Sitzen alle Vorgänger, liegt es an der Stufe selbst: Es geht nicht weiter zurück, die Stufe bleibt in der Front und wird mit Beispiel und Hilfen weiter geübt. Scheitert das Kind auch an der zurückgestuften Stufe, geht es nach derselben Regel eine Ebene tiefer.
7. **Sprung nach vorn:** Löst ein Kind eine Stufe sicher, die noch nicht in seiner Front lag, etwa in einer Sprungprüfung oder bei der Einstufung, gelten diese Stufe und alles darunter als gekonnt.
8. **Start:** Die Klasse des Kindes bestimmt nur, wo die Einstufung beginnt. Scheitert es dort, geht es nach Regel 6 nach unten. Gelingt alles leicht, geht es nach Regel 7 nach oben.
9. **Vergessen:** Jede gekonnte Stufe wird nach 7, 30 und 90 Tagen kurz nachgeprüft, danach alle 90 Tage. Misslingt eine Nachprüfung, wird die Stufe behandelt wie in Regel 6, also nur gezielt zurückgestuft.

Ein Beispiel: Ein Kind in Klasse 3 scheitert zweimal an „Schriftlich addieren, mit Übertrag“. Die Prüfseite nimmt die Stufe darunter, „ohne Übertrag“. Sitzt auch die nicht, prüft sie deren Vorgänger, „Halbschriftlich rechnen bis 1000“ und „Zahlen bis 1000“. Wackelt das halbschriftliche Rechnen, wird es zurückgestuft und geübt. Schriftlich addieren wartet so lange. Zahlen bis 1000 bleibt gekonnt, weil es die Prüfung bestanden hat.

### Klassenstand: was je Klasse gelernt ist und was fehlt

Jede Stufe hat das Feld `klasse`. Es legt fest, zu welcher Klasse die Stufe im Bildungsplan gehört, und ändert sich nie. Es sperrt nichts, aber es erlaubt eine Abrechnung je Klasse, egal in welcher Reihenfolge das Kind gelernt hat:

- **Gekonnt von gesamt:** zum Beispiel „Klasse 1: 26 von 28 Stufen“.
- **Fertig:** Eine Klasse ist fertig, wenn alle ihre Stufen gekonnt sind.
- **Was fehlt:** jede offene Stufe der Klasse, mit dem Vermerk „bereit“, wenn sie gerade in der Front steht. Sonst stehen die Vorgänger dabei, die zuerst noch sitzen müssen.

So sieht man auch Kinder, die vorgreifen. Ein Kind in Klasse 2 kann bei Klasse 1 noch zwei Stufen offen haben, etwa Zahlenstrahl bis 20, und gleichzeitig schon das Einmaleins üben. Die Lehrerin kann offene Stufen einer früheren Klasse bevorzugen, damit keine Lücke zurückbleibt. Im Code macht das `klassenstand(stand)`.

## Stationen: Erzeuger, Prüfer, Helfer, Beispiel

**Grundidee:** Jede Aufgabenart hat genau ein Modul mit einem Rechenweg. Ihre Stufen sind keine eigenen Programme, sondern Einstellungen desselben Moduls: Zahlenraum, mit oder ohne Übergang, welche Varianten. Das passt zum Knoten, der über die Klassen nur schwerer wird. Prüfer, Helfer, Beispiel und Knöpfe lesen alle denselben Rechenweg und können sich deshalb nicht widersprechen.

*Bild im Dokument: Eine Station: alles aus einem Rechenweg (Station · Erzeuger, Rechenweg, Prüfer, Helfer, Beispiel)*

**Anforderungen**, abgestimmt:

- **Lösung zuerst.** Der Erzeuger wählt zuerst die Lösung und baut die Aufgabe rückwärts darum herum. So hat jede Aufgabe sicher mindestens eine Lösung.
- **Eine oder mehrere Lösungen.** Manche Aufgaben haben mehrere Lösungen, etwa „14 = ? + ?“. Der Prüfer prüft genau die Antwort, die das Kind gewählt hat. Er rechnet die Bedingung der Aufgabe nach, statt mit der gespeicherten Lösung zu vergleichen. 7 + 7 ist dann genauso richtig wie 9 + 5. Gleichwertige Schreibweisen zählen gleich, „07“ gilt wie 7.
- **Beispiel = einfachste Aufgabe der Stufe**, die den Kniff der Stufe noch zeigt. Bei „bis 20 mit Übergang“ ist das 9 + 2 und nicht 9 + 1. Das Beispiel ist immer dasselbe und nie eine der 10 Fragen.
- **10 Fragen in einem Stapel.** Alle Lösungen werden zusammen gewählt. Jede Variante der Stufe kommt vor, und keine Frage kommt doppelt. Eine Wiederholung bekommt einen neuen Stapel.

| Teil | Was er liefert |
| --- | --- |
| **Lösungen** `loesungen(z, stufe, variante, n)` | n Lösungen, die zur Stufe passen. Hier beginnt der Erzeuger. |
| **Aufgabe** `aufgabe(z, lösung, stufe, variante)` | Die Frage, rückwärts aus der Lösung gebaut, nur als Daten. Mit demselben Startwert entsteht derselbe Stapel. |
| **Prüfer** `istRichtig(aufgabe, antwort)` | Erfüllt die gewählte Antwort die Bedingung der Aufgabe? Dazu kommt `fehler(aufgabe)`, die Liste typischer Denkfehler. Daraus sagt der Prüfer bei einer falschen Antwort, welcher Fehler es vermutlich war. |
| **Helfer** `rechenweg(aufgabe)` | Die Schritte zu der Lösung, aus der die Aufgabe gebaut wurde, in drei Hilfen (Entscheidung 52): Hilfe 1 ist der Weg ohne Ergebnis, davor ein gezielter Satz, wenn ein typischer Fehler erkannt wird. Hilfe 2 ist der erste Schritt mit den echten Zahlen, der letzte bleibt offen („?“). Hilfe 3 ist die Lösung, der kurze Weg mit dem Ergebnis. Sie kommt erst nach dem dritten Fehlversuch, danach ist die Frage zu Ende und zählt als falsch (Entscheidung 55). |
| **Beispiel** `einfachste(stufe, variante)` | Die einfachste Aufgabe der Stufe, vollständig vorgerechnet. Sie zählt nie. Gezeigt wird sie als „So geht das“: die Aufgabe mit eingetragener Lösung, darunter Hilfe 2 und die Lösung (Entscheidung 53). |
| **Knöpfe** | Nur bei Aufgaben mit genau einer Lösung: die richtige Antwort, dazu die typischen Fehler als falsche Knöpfe. |

Eine neue Aufgabenart braucht also nur ihre Stufen als Einstellungen und diese fünf Funktionen. Der Stapel, der Prüfer, die Hilfen, das Beispiel und die Knöpfe sind für alle Arten gleich.

**Für alle Knoten gilt der [Leitfaden](leitfaden.md)** (Entscheidung 54): Schreibweise wie im Schulbuch, Bilder als Material wie im Schulbuch, das Hilfebild erst mit Hilfe 2, drei Hilfen mit gezielten Sätzen zu Denkfehlern und das Beispiel als „So geht das“. `pruefeDarstellung` und `pruefeHilfen` prüfen das bei jeder erzeugten Frage, `test/knoten.test.mjs` bei jedem Modul unter `src/knoten/`.

**Durchgespielt** in `src/stationen.mjs` an zwei Arten, vollständig umgesetzt ist der Knoten *Zahlen darstellen und ordnen* (siehe unten). Die erste ist *Plus und Minus im Kopf* mit allen sieben Stufen, mit genau einer Lösung. Die zweite ist *Zerlegen*, Stufe 1 und 2, mit einer oder mehreren Lösungen. Der Test `test/stationen.test.mjs` erzeugt je Stufe 200 Stapel und prüft dabei Folgendes: 10 verschiedene Fragen, jede Variante dabei, das Beispiel nie dabei, die Baulösung wird als richtig erkannt, und der erste Schritt verrät nichts. Diese beiden Entwürfe sind älter als der Leitfaden (zwei Schritte statt drei, Texte statt Meldungen) und werden nach ihm neu gebaut. Dazu kommen Einzelfälle: Bei 14 = ? + ? gelten 9 + 5, 7 + 7 und 1 + 13, aber 6 + 7 wird als „Summe falsch“ erkannt. Bei 11 + 9 = 10 wird „Zehner vergessen“ erkannt.

### Darstellung einer Frage

Das Spiel läuft hochkant. Die 10 Fragen einer Station kommen einzeln nacheinander, damit jede den ganzen Bildschirm hat. Eine Frage besteht aus vier Teilen, die jedes Modul mit `darstellung(aufgabe)` als Daten liefert. Das Zeichnen übernimmt ein gemeinsamer Teil für alle Arten.

*Bild im Dokument: Eine Frage hochkant auf dem Bildschirm (Eine Frage hochkant · Anweisung, Bild, Rechenzeile, Eingabe)*

| Teil | Regel | Beispiel |
| --- | --- | --- |
| **Anweisung** | Verb zuerst, höchstens 6 Wörter, eindeutig. In Klasse 1 wird sie vorgelesen. | „Rechne.“, „Ergänze.“, „Zerlege. Beide Zahlen größer als 0.“ |
| **Rechenzeile** | Die Aufgabe in Zahlen und Zeichen mit Antwortfeldern, höchstens 7 Teile, damit sie hochkant in eine Zeile passt. Sie hat genau so viele Felder, wie die Antwort Teile hat. | 11 + 9 = ☐ · 14 = ☐ + ☐ |
| **Bild** | Eine visuelle Hilfe wie im Übungsheft, passend zum Zahlenraum: Zehnerfeld, Zwanzigerfeld, Rechenstrich, Stellenwerttafel, Uhr, Münzen. Je Stufe ist festgelegt, ob das Bild immer da ist oder erst als Hilfe kommt. | Plus und Minus bis 20: Zwanzigerfeld, blau was da ist, rot was dazukommt. Bis 100: Rechenstrich erst als Hilfe. |
| **Eingabe** | Unten, mit dem Daumen erreichbar: ein Ziffernblock für getippte Antworten oder 2 bis 3 große Knöpfe für Auswahlfragen. | Ziffernblock mit 0 bis 9, Löschen und Fertig |

`pruefeDarstellung` prüft das bei jeder erzeugten Frage. Die Anweisung muss kurz sein und mit dem Verb beginnen. Die Rechenzeile muss passen, die Felder in Zeile und Eingabe müssen übereinstimmen, und das Bild darf nicht zu groß sein. Außerdem gibt es eine Probe auf Vollständigkeit: Setzt man die Lösung in die gezeigten Felder, muss der Prüfer sie als richtig erkennen. Im Test besteht jede der erzeugten Fragen diese Prüfung.

**Im Spiel** (`app/`, Entscheidungen 44 bis 48) zeichnet `app/spiel.mjs` genau diese vier Teile: Anweisung mit
Knopf zum Vorlesen, Bild, Rechenzeile mit antippbaren Feldern und unten den Ziffernblock mit Löschen und Fertig.
Darüber liegt der Knopf „Beispiel“. Der Ablauf einer Station steht in `app/ablauf.mjs`: Jede falsche
Antwort bringt die nächste Hilfe, das Kind gibt höchstens dreimal ab: nach der ersten Hilfe 1 (mit gezieltem Satz
davor, wenn ein Denkfehler erkannt wird), nach der zweiten Hilfe 2 mit dem Hilfebild, nach der dritten steht die
Lösung und die Frage zählt als `falsch`. Vor dem ersten Fehlversuch ist keine Hilfe zu sehen, einen Knopf „Hilfe“
gibt es nicht (Entscheidung 55). Oben steht fest die Anweisung, unten fest Rechenzeile und Ziffernblock, dazwischen
scrollen Bild und Hilfen; das Hilfebild steht direkt unter Hilfe 2. Plättchen lassen sich beim Zählen antippen.
In Klasse 1 liest das Spiel die Anweisung, jede neue Hilfe und die Lösung von selbst vor (Entscheidung 57). Kommt eine
Variante in der Sitzung zum ersten Mal dran, steht vor der Frage „So geht das“ mit dem Beispiel, danach führt
„Jetzt ich“ zur Frage. Eine Frage endet mit `ohne`, `mit` oder `falsch` wie in der Station. Stellen schreibt das Spiel wie im Schulbuch zusammen: 4Z 1E (Entscheidung 50). Das alles gilt für jeden Knoten, siehe [Leitfaden](leitfaden.md).

### Erster Knoten: Zahlen darstellen und ordnen

Der erste vollständig umgesetzte Knoten ist **Zahlen darstellen und ordnen** (`zahlen`), in
`src/knoten/zahlen.mjs`. Er ist eine Wurzel, braucht also nichts, und fast alle anderen Arten bauen auf ihm auf.
Jede neue Art bekommt so eine eigene Datei unter `src/knoten/`. Stapel, Prüfer, Hilfen, Beispiel und Knöpfe
kommen weiter aus `src/stationen.mjs`.

**Generator-Modell je Stufe.** Die Stufen sind Einstellungen: Zahlenraum und Varianten. Eine Variante ist eine
Aufgabenform mit eigenem Rechenweg. Der Erzeuger zieht zuerst die Lösung und baut die Frage rückwärts.

| Stufe (Klasse) | Varianten | Lösung zuerst, dann die Frage | Bild | Beispiel (einfachste Aufgabe) |
| --- | --- | --- | --- | --- |
| S1 (K1) bis 10 | Menge zählen · Zahlbild · Zahlenreihe | Anzahl 2 bis 10 → Plättchen ungeordnet im 4×4-Raster in mindestens zwei Reihen, Zehnerfeld, Reihe vor- oder rückwärts mit Lücke | immer | 3 Plättchen · 6 im Zehnerfeld (5 und 1) · 1, 2, ☐, 4 |
| S2 (K1) bis 20 | Stellenwert · Vorgänger und Nachfolger · Ordnen | 10 bis 20 → 1Z 4E = ☐ · ☐, 14, ☐ · drei Zahlen | Zwanzigerfeld als Hilfe (Vorgänger), Zehnerstange und Einerpunkte als Hilfe (Stellenwert) | 1Z 2E · ☐, 12, ☐ · 12 < 13 < 14 |
| S3 (K2) bis 100 | Hunderterfeld · Stellenwert · Nachbarzehner · Ordnen | 21 bis 100 → Zehnerstreifen und Einer · 4Z 7E · ☐ < 47 < ☐ · Zahlendreher 47, 74 | Hunderterfeld, Stellenwerttafel, als Hilfe Rechenstrich und Zehnerstangen mit Einerpunkten | 23 · 2Z 3E · 20 < 25 < 30 · 23 < 32 < 33 |
| S4 (K3) bis 1000 | Stellenwert · Stelle ablesen · Nachbarhunderter · Bündeln · Ordnen | 4H 0Z 7E · Z in 483 · ☐ < 483 < ☐ · 34Z = ☐, 10H = ☐ (Stufenzahlen, Lösung 100 bis 1000) · 342, 324, 432 | Stellenwerttafel, beim Stellenwert Hunderterplatten, Zehnerstangen und Einerpunkte als Hilfe | 205 · Z in 123 · 200 < 250 < 300 · 12Z = 120 · 123 < 132 < 213 |
| S5 (K4) bis 1 000 000 | Stellenwert bis HT · Stelle ablesen · Zahlwort · Ordnen | 30 040 aus der Tafel · ZT in 30 719 · „dreihundertvierzigtausendfünfhundert“ = ☐ · 34 327, 33 427, 34 427 | Stellenwerttafel, leer als Hilfe | 30 040 · T in 12 345 · zweitausend · 12 000 < 12 100 < 21 000 |

Damit die Aufgaben die typischen Fehler hervorlocken, haben etwa ein Drittel der Zahlen ab 100 eine Null im
Innern (407, 30 040; die eingefügte Null steht nie an der ersten oder letzten Stelle), und beim Ordnen ähneln sich
die drei Zahlen: Zahlendreher und Nachbarn an einer Stelle. In einem Stapel kommt keine Lösung zweimal vor,
solange die Stufe genug verschiedene hergibt (Entscheidung 57).

**Prüfer.** Er rechnet aus der Aufgabe nach, nicht aus der gespeicherten Lösung. Bei der Zahlenreihe bestimmt er
den Schritt aus zwei gezeigten Nachbarn, bei Nachbarzehnern prüft er „Zehnerzahl, um 10 auseinander, n liegt
dazwischen“. „0407“, „340 500“ und Devanagari-Ziffern wie „४०७“ gelten wie 407 und 340500.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Variante | Erkannte Fehler |
| --- | --- |
| Menge, Zahlbild, Hunderterfeld | eins zu viel, eins zu wenig, Zehner und Einer vertauscht (Hunderterfeld) |
| Zahlenreihe | Zahl steht schon da, eins daneben |
| Stellenwert, Zahlwort | Nullen vergessen (407 → 47, 340 500 → 3405), Ziffern vertauscht |
| Vorgänger und Nachfolger, Nachbarzehner und -hunderter | vertauscht, Vorgänger und Nachfolger statt Nachbarzehner, Nachbarzehner statt Nachbarhunderter |
| Ordnen | absteigend statt aufsteigend, eine Zahl fehlt oder falsch abgeschrieben |
| Bündeln | Null vergessen (34Z → 34), eine Null zu viel (3400) |
| Stelle ablesen | Ziffer einer anderen Stelle |

**Helfer.** Für jede Art gilt: höchstens drei Hilfen, Hilfe 1 und Hilfe 2 dürfen leer sein, die Lösung nie;
bei einer leeren Hilfe gibt das Kind trotzdem dreimal ab und sieht nur „Noch nicht“ (Entscheidung 58). Beim Knoten
Zahlen hat jede Variante alle drei Meldungen `zahlen.weg.<variante>.1` bis `.3`: der Weg ohne Ergebnis, der erste
Schritt mit den echten Zahlen und „?“ am Ende (etwa „1Z = 10, 8E = 8. Zusammen: 10 + 8 = ?“), die Lösung
(„10 + 8 = 18“). Ab 4 Stellen teilt Hilfe 2 die Zahl bei den Tausendern („644 Tausender und 550. Zusammen:
644 000 + 550 = ?“). Bei „Stelle ablesen“ zeigt Hilfe 2 den Weg zur Stelle („In 483 ist H die 3. Ziffer von
rechts. Dort steht ?“), damit die Ziffer nicht schon dasteht. Jede Hilfe hat höchstens 90 Zeichen. Ein Bild, das erst
als Hilfe kommt, zeigt die Lösung nicht schon fertig: Eine Stellenwerttafel als Hilfebild ist immer leer, beim
Bündeln, beim Zahlwort, beim Ablesen einer Stelle und bei den Nachbarhundertern (Entscheidung 56).

**Mehrsprachig.** Alles, was das Kind liest, ist eine Meldung `{ id, werte }`: Anweisung, Hilfen, Fehlerhinweise,
Stellenkürzel (Z, E heißen im Englischen T, O) und das Zahlwort. Der deutsche Katalog `src/sprache/de.mjs` macht
daraus Text, `sage(meldung, sprache)` in `src/sprache/index.mjs` wählt den Katalog und fällt auf Deutsch zurück.
Zahlen schreibt der Katalog: im Deutschen mit Lücke ab 10 000 wie im Schulbuch. `text(aufgabe)` ist nur eine
sprachneutrale Kennung, an der der Stapel doppelte Fragen erkennt. Das Design im Ganzen steht in
[mehrsprachigkeit.md](mehrsprachigkeit.md).

Der Test `test/zahlen.test.mjs` erzeugt je Stufe 200 Stapel und prüft wie bei den anderen Arten Stapel,
Beispiel, Baulösung und Darstellung. Bei den Hilfen prüft er: Hilfe 1 nennt nie das Ergebnis, Hilfe 2 endet
offen, die Lösung endet mit dem Ergebnis. Dazu kommt: Jede Meldung hat einen deutschen Text, kein Denkfehler
trifft die richtige Antwort, die Zahlen bleiben im Zahlenraum der Stufe, Hilfebilder verraten nichts, und jedes
Beispiel ist lösbar und immer gleich. `npm run zahlen` zeigt je Stufe die Beispiele, einen Stapel und die Hilfen.

## Datenformat und Algorithmen

Der ganze Wald sind zwei Listen. Die Arten tragen nur, was sie selbst sind; alle Abhängigkeiten stehen in den Kanten.

```js
const arten = {
  zahlen20:   { name: 'Zahlen bis 20',         stufen: 3 },
  plus20:     { name: 'Plus und Minus bis 20', stufen: 3 },
  einmaleins: { name: 'Einmaleins',            stufen: 3 },
  // …
};
// [von, vonStufe, nach, nachStufe]
// die erste Kante auf Stufe 1 einer Art ist ihr Hauptvorgänger
const kanten = [
  ['zahlen20', 2, 'plus20', 1],
  ['reihen', 2, 'einmaleins', 1],
  ['plus20', 2, 'einmaleins', 1],   // Querkante
  ['kopf100', 2, 'mauern', 3],      // nur die höchste Stufe wartet
  // …
];
```

Vier kleine Funktionen reichen:

- **wurzeln()**: Arten, auf die keine Kante zeigt. Das ist die Antwort auf „welche Aufgaben sind unabhängig“.
- **pruefen()**: Baut aus jeder (Art, Stufe) einen Knoten, fügt die Leiterkanten hinzu und sortiert topologisch (Kahn). Bleibt ein Knoten übrig, gibt es einen Kreis; zeigt eine Kante auf eine Stufe, die es nicht gibt, ist das ein Fehler. Läuft als Test.
- **wellen()**: Aus derselben Sortierung die längste Kette bis zu jeder Stufe ★. Welle 0 sind die Wurzeln, Welle 1 kann frühestens danach beginnen und so weiter. Das ist die Ordnung fürs Zeichnen, nicht für den Unterricht.
- **front(gekonnt)**: Für jede Art die niedrigste nicht gekonnte Stufe; sie gehört zur Front, wenn alle ihre Vorgänger gekonnt sind. Laufzeit linear in der Zahl der Kanten, also bei 20 bis 40 Arten vernachlässigbar.

Der ganze Hamburger Wald mit allen 41 Arten, Kanten und diesen Funktionen liegt in `src/hamburg.mjs`; `test/wald.test.mjs` prüft ihn, und `beispiele/wald-zeigen.mjs` zeigt Wurzeln, Wald und Front. Für Rückschritt, Sprung und Wegweiser gibt es dort `pruefziele`, `zurueckstufen`, `hochstufen` und `richtklasse`. `beispiele/kinder.mjs` spielt Beispielkinder durch, eines geht zurück und eines greift vor.

## Offene Fragen

- [x] Mehrere Vorgänger, nur UND, Rückschritt Schritt für Schritt, zwingende und empfohlene Kanten, Stufen nach Bedarf: entschieden, siehe „Entscheidungen zum Graphen“.
- [ ] Klasse 4 im Einzelnen: Der Bildungsplan nennt dort nur Themen und Anforderungen. Die Stufen von schriftlich multiplizieren und dividieren, Brüchen und Maßstab sind ein Vorschlag und sollten mit einer Lehrkraft oder einem Hamburger Schulbuch abgeglichen werden.
- [ ] Welche der 149 Kanten genau zwingend und welche empfohlen sind, ist ein fachlicher Entwurf und sollte mit einer Lehrkraft geprüft werden.
