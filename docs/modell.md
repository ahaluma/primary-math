# Aufgabenwald: Modell der Abhängigkeiten

Stand: 16. Dezember 2026, nach Entscheidung 76. Dies ist die eine vollständige Fassung des Modells (Entscheidung 60). Das Dokument [Aufgabenwald: Modell der Abhängigkeiten](https://claude.ai/artifact/NzvCYapVpbXuYUcZwCV6Fs) zeigt die Bilder und eine Kurzfassung und verweist für alles andere hierher.

## Kurzfassung

- **Der Hamburger Wald** deckt Klasse 1 bis 4 ab: 41 Aufgabenarten mit 147 Stufen und 134 Kanten, gegliedert nach den fünf Leitideen des Bildungsplans.
- **Ein Knoten ist eine Aufgabenart, die über die Klassen gleich bleibt und nur schwerer wird.** Ein Beispiel ist Plus und Minus im Kopf: sieben Stufen, von „bis 10“ in Klasse 1 bis zu „Tausender“ in Klasse 4. Jede Stufe nennt die Klasse, in die der Bildungsplan sie legt. Neue Knoten öffnen nach Lernstand, höchstens eine Klasse voraus. Innerhalb eines Knotens wählt nur der Lernstand die Stufe. Wer scheitert, geht zu den Vorgängern zurück. Wer schnell ist, darf in höhere Klassen vorgreifen.
- **12 Arten starten sofort und parallel**, das sind die Wurzeln des Walds: Zahlen darstellen und ordnen, Uhr, Längen, Gewichte (ab Klasse 2), Muster, Zuordnungen, Lage und Wege, Ebene Figuren, Körper, Spiegeln, Alle Möglichkeiten finden, Zufall. Vier davon brauchen auch auf keiner höheren Stufe etwas anderes: Zahlen darstellen und ordnen, Lage und Wege, Ebene Figuren, Spiegeln und Symmetrie.
- **Danach entscheidet die Front:** Sie enthält alles, dessen Voraussetzungen gerade erfüllt sind. Am ersten Schultag in Klasse 1 sind das 12 Arten, mit Gewichte aus Klasse 2, weil neue Knoten eine Klasse vorausgreifen dürfen. Wer alles Erreichbare parallel lernt, braucht mindestens 15 Lernrunden, so lang ist die längste Kette.
- **Kanten zeigen auf Stufen, nicht auf ganze Arten**, und der Graph ist kein reiner Wald: Viele Arten haben mehrere Vorgänger. Gezeichnet wird der Wald über einen Hauptvorgänger je Art.
- **Die Station passt sich an, die Bewertung nicht.** Formen, die haken, kommen öfter. Erkannte Denkfehler zählen nach Ursache über alle Stufen und Arten; hält sich eine Ursache, kommen Fallen, Kontrastpaare, „Fehler finden“ und ihre Wurzel-Stufe dazu (Regel 9, Entscheidungen 61 bis 63).

- **Ziel ist ein Spiel ohne Wörter, Forest of Numbers** (Entscheidung 121): Das Modell bleibt, das Kind sieht es als Wald, der wächst. Jede Aufgabenart wird ein Ort um eine Idee, mit den Phasen Spielen, Entdecken, Verbinden und Anwenden; nur Anwenden zählt für „gekonnt“. Es wird im Repository [ahaluma/forest-of-numbers](https://github.com/ahaluma/forest-of-numbers) entwickelt (Entscheidung 123). Siehe [konzept.md](konzept.md).

## Bausteine des Modells

| Baustein | Was er ist | Beispiel |
| --- | --- | --- |
| **Aufgabenart** (Knoten) | Eine Art von Aufgabe mit eigenem Aufbau: Kennung, Name, Leitidee des Bildungsplans, Stufen | `einmaleins`, „Kleines Einmaleins“, Zahl und Operation, 4 Stufen |
| **Stufe** | Die Schwierigkeit innerhalb einer Art. Die Stufen einer Art bilden eine Leiter: ★★ öffnet sich erst nach ★. Jede Stufe hat ihren eigenen Aufgabenerzeuger und eine Klasse (1 bis 4). | S1 Grundvorstellung · S2 Kernaufgaben mal 1, 2, 5, 10 · S3 abgeleitete Reihen · S4 alle Reihen gemischt, alle in Klasse 2 |
| **Voraussetzung** (Kante) | Von *Art A auf Stufe r* zu *Art B auf Stufe s*: B auf Stufe s öffnet sich erst, wenn A auf Stufe r gekonnt ist. | Plus und Minus im Kopf S3 (bis 20 mit Zehnerübergang) → Kleines Einmaleins S1 |
| **Stand** | Je Kind und je (Art, Stufe) einer von vier Zuständen: *gesperrt*, *offen*, *in Arbeit*, *gekonnt*. | Kleines Einmaleins S1 gekonnt, S2 in Arbeit, S3 gesperrt |

Die Leiter innerhalb einer Art ist selbst eine Kette von Kanten (★ → ★★ → ★★★). Sie wird nicht hingeschrieben, sondern gilt immer.

## Wald oder Graph: warum Kanten auf Stufen zeigen

**Ein Wald** heißt: Jeder Knoten hat höchstens einen Vorgänger. Das ist schön einfach, passt aber nicht überall zur Grundschulmathematik. Körper brauchen Ebene Figuren *und* Würfelbauwerke, Sachaufgaben brauchen Kopfrechnen *und* Einmaleins.

**Vorschlag:** Gespeichert wird ein gerichteter Graph ohne Kreise (DAG). Jede Art hat einen **Hauptvorgänger**, die Kante zu ihrer ersten Stufe, die zuerst eingetragen ist. Folgt man nur den Hauptvorgängern, entsteht genau der Wald, den du dir vorstellst: Er dient zum Zeichnen und Erklären. Die übrigen Kanten sind **Querkanten**; sie werden gestrichelt gezeichnet, zählen aber beim Freischalten voll mit.

**Warum Kanten auf Stufen zeigen:** Zeigten sie auf ganze Arten, müsste das Einmaleins warten, bis Plus und Minus auf allen sieben Stufen sitzt, also bis in Klasse 4. Das ist unnötig. Mit Stufen beginnt das Kleine Einmaleins S1, sobald Plus und Minus S3 (bis 20 mit Übergang) gekonnt ist, und Zahlenmauern S1 starten mit Plus und Minus bis 20, während Zahlenmauern S4 erst Plus und Minus bis 1000 braucht. Eine Art kann so gleichzeitig früh beginnen und spät enden.

**Eine feste Regel:** Es gibt keine Kreise. Das wird beim Laden geprüft (siehe Algorithmen).

### Entscheidungen zum Graphen

- **Mehrere Vorgänger sind erlaubt.** Der Graph behält seine Querkanten. Als Wald gezeichnet wird er über den Hauptvorgänger jeder Art.
- **Nur UND.** Eine Stufe öffnet sich erst, wenn alle ihre Vorgänger gekonnt sind. Alternative Wege mit ODER gibt es nicht. Sie lassen sich später nachrüsten, falls ein Fall sie braucht.
- **Rückschritt Schritt für Schritt.** Beim Scheitern kommen erst die direkten Vorgänger wieder dran. Nur wo eine Lücke ist, geht es eine Ebene tiefer.
- **Jede Kante sperrt.** Eine Kante steht nur da, wo der Vorgänger beim Lösen gebraucht wird. Was nur hilft, etwa Verdoppeln beim Einmaleins, ist keine Kante: Die Reihenfolge darüber hinaus gibt die Klasse. Empfohlene Kanten gibt es nicht mehr (Entscheidung 59).
- **So viele Stufen wie nötig.** Jede Art hat so viele Stufen, wie ihr Inhalt verlangt, im Hamburger Wald zwischen 2 und 7. So können lange Arten wie Plus und Minus über alle vier Klassen weiterwachsen.

## Der Hamburger Wald: Klasse 1 bis 4

Jede Zeile ist eine Aufgabenart. Eingerückt steht sie unter ihrem Hauptvorgänger, also unter der ersten Voraussetzung ihrer ersten Stufe. Die Punkte rechts sind ihre Stufen, eingetragen in der Klasse, in die sie nach dem Bildungsplan gehören. Fett gedruckte Arten sind Wurzeln und können sofort beginnen. Weitere Voraussetzungen, die Querkanten, stehen in den Tabellen darunter. Die Tabellen schreibt `npm run tabellen` aus `src/hamburg.mjs`, ein Test meldet, wenn sie nicht mehr zum Code passen.

*Bild im Dokument: Aufgabenwald Klasse 1 bis 4 (Aufgabenwald Klasse 1 bis 4 · 41 Arten, 12 starten sofort, 4 davon ohne jede Voraussetzung)*

Grundlage sind die Inhalte je Klasse und die Anforderungen am Ende von Klasse 4 im [Hamburger Bildungsplan Mathematik Grundschule 2022](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf). Für Klasse 1 bis 3 nennt der Plan die Inhalte im Einzelnen. Für Klasse 4 nennt er nur die Themen und die Anforderungen am Ende der Grundschule. Deshalb ist die Aufteilung in Stufen dort ein Vorschlag, besonders bei schriftlich multiplizieren und dividieren, Brüchen bei Größen und Vergrößern mit Maßstab. Zwei Inhalte gehen bewusst über den Plan hinaus und sind eine Erweiterung (Entscheidung 89): die Quersumme (Gerade, ungerade, Teiler S3) und der Maßstab 1 : 10 und 1 : 100 (Vergrößern und Verkleinern S2). „S2“ heißt Stufe 2, „K3“ heißt Klasse 3.

<!-- Tabellen: erzeugt mit npm run tabellen, nicht von Hand ändern -->

### Zahl und Operation

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Zahlen darstellen und ordnen** · Wurzel | S1 K1: bis 10: zählen, Mengen, Zahlbilder · S2 K1: bis 20: Zehner und Einer, Vorgänger, Nachfolger, vergleichen · S3 K2: bis 100: Hunderterfeld, Stellenwerttafel Z E, Nachbarzehner · S4 K3: bis 1000: T H Z E, Stufenzahlen, Nachbarhunderter · S5 K4: bis 10 000: Tausender, Stellenwerte bis T, Zahlwörter · S6 K4: bis 1 000 000: Stellenwerte bis HT, Zahlwörter | keine (unabhängig) |
| **Zahlenstrahl** | S1 K1: bis 20 ablesen und eintragen · S2 K2: bis 100, Einer-, Zweier-, Fünferschritte · S3 K3: bis 1000, ungewohnte Skala · S4 K4: bis 10 000 · S5 K4: bis 1 000 000 | S1: Zahlen darstellen und ordnen S2 · S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4 · S4: Zahlen darstellen und ordnen S5 · S5: Zahlen darstellen und ordnen S6 |
| **Zerlegen und Ergänzen** | S1 K1: Partnerzahlen bis 10 · S2 K1: Zerlegen bis 20, Ergänzen zur 10 · S3 K2: Ergänzen zum Nachbarzehner und zu 100 · S4 K3: Ergänzen zum Nachbarhunderter und zu 1000 · S5 K4: Ergänzen zu 10 000 und 100 000 | S1: Zahlen darstellen und ordnen S1 · S2: Zahlen darstellen und ordnen S2 · S3: Zahlen darstellen und ordnen S3 · S4: Zahlen darstellen und ordnen S4 · S5: Zahlen darstellen und ordnen S6 |
| **Verdoppeln und Halbieren** | S1 K1: bis 20 · S2 K2: bis 100, auch ungerade Zehner · S3 K3: bis 1000 | S1: Zahlen darstellen und ordnen S2 · S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4 |
| **Gerade, ungerade, Teiler** | S1 K1: gerade und ungerade bis 20 · S2 K2: gerade und ungerade bis 100, Quadratzahlen · S3 K3: Teiler, Vielfache, Quersumme | S1: Verdoppeln und Halbieren S1 · S2: Zahlen darstellen und ordnen S3 · S3: Kleines Einmaleins S4, Zahlen darstellen und ordnen S4 |
| **Plus und Minus im Kopf** | S1 K1: bis 10 · S2 K1: bis 20 ohne Zehnerübergang · S3 K1: bis 20 mit Zehnerübergang · S4 K2: bis 100 ohne Übergang, Analogieaufgaben · S5 K2: bis 100 mit Übergang · S6 K3: bis 1000 mit Stufenzahlen und Analogien · S7 K4: große Zahlen: Tausender plus und minus | S1: Zerlegen und Ergänzen S1 · S3: Zerlegen und Ergänzen S2 · S4: Zahlen darstellen und ordnen S3 · S5: Zerlegen und Ergänzen S3 · S6: Zahlen darstellen und ordnen S4, Zerlegen und Ergänzen S4 · S7: Zahlen darstellen und ordnen S6 |
| **Tausch-, Umkehr-, Nachbaraufgaben** | S1 K1: bis 20 · S2 K2: bis 100 | S1: Plus und Minus im Kopf S2 · S2: Plus und Minus im Kopf S4 |
| **Gleichungen mit Platzhaltern** | S1 K1: 3 + ? = 8 bis 20 · S2 K2: ? − 7 = 25 bis 100 · S3 K3: mit Mal und Geteilt · S4 K4: zwei Rechenschritte: 3 · ? + 5 = 26 | S1: Tausch-, Umkehr-, Nachbaraufgaben S1 · S2: Plus und Minus im Kopf S5, Tausch-, Umkehr-, Nachbaraufgaben S2 · S3: Geteilt und Rest S1, Kleines Einmaleins S4 |
| **Kleines Einmaleins** | S1 K2: Grundvorstellung: Punktefelder, gleiche Summanden · S2 K2: Kernaufgaben: mal 1, 2, 5, 10 · S3 K2: abgeleitete Reihen: 3, 4, 6 bis 9 · S4 K2: alle Reihen gemischt, auswendig | S1: Plus und Minus im Kopf S3, Zahlen darstellen und ordnen S3 |
| **Geteilt und Rest** | S1 K2: Aufteilen und Verteilen, Umkehraufgabe · S2 K3: Umkehraufgaben des Einmaleins auswendig · S3 K3: Division mit Rest · S4 K4: große Zahlen durch einstellige Zahlen im Kopf | S1: Kleines Einmaleins S2 · S2: Kleines Einmaleins S4 · S4: Zehner- und großes Einmaleins S3 |
| **Zehner- und großes Einmaleins** | S1 K3: mal und durch 10 und 100, Zehner-Einmaleins (3 · 40) · S2 K3: großes Einmaleins herleiten (13 · 7) · S3 K4: mit Nullen bis zur Million (40 · 300, 24 000 : 6) | S1: Kleines Einmaleins S4, Zahlen darstellen und ordnen S4, Geteilt und Rest S1 · S2: Halbschriftlich rechnen S3 · S3: Zahlen darstellen und ordnen S6 |
| **Rechengesetze und geschickt rechnen** | S1 K3: Vertauschen und Verbinden · S2 K3: Verteilen, Malkreuz · S3 K4: geschickt rechnen, Rechenwege vergleichen | S1: Kleines Einmaleins S4, Plus und Minus im Kopf S5 · S2: Zehner- und großes Einmaleins S1 · S3: Zehner- und großes Einmaleins S3 |
| **Halbschriftlich rechnen** | S1 K2: Plus und Minus bis 100: schrittweise, Hilfsaufgabe · S2 K3: Plus und Minus bis 1000 · S3 K3: Mal und Geteilt bis 1000 (7 · 34, 96 : 4) · S4 K4: flexibel mit großen Zahlen, Fehler finden | S1: Plus und Minus im Kopf S5 · S2: Plus und Minus im Kopf S6 · S3: Kleines Einmaleins S4, Zehner- und großes Einmaleins S1 · S4: Zahlen darstellen und ordnen S6 |
| **Runden und Überschlagen** | S1 K3: auf Zehner und Hunderter runden · S2 K3: Überschlag bei Plus und Minus · S3 K4: große Zahlen, Überschlag bei Mal und Geteilt, „Kann das stimmen?“ | S1: Zahlen darstellen und ordnen S4 · S2: Plus und Minus im Kopf S6 · S3: Zahlen darstellen und ordnen S6, Zehner- und großes Einmaleins S3 |
| **Schriftlich addieren** | S1 K3: ohne Übertrag · S2 K3: mit Übertrag · S3 K4: mehrere Zahlen, bis zur Million | S1: Halbschriftlich rechnen S2, Zahlen darstellen und ordnen S4 · S3: Zahlen darstellen und ordnen S6 |
| **Schriftlich subtrahieren** | S1 K3: ohne Übertrag · S2 K3: mit Übertrag · S3 K4: über Nullen, bis zur Million, Probe | S1: Schriftlich addieren S1 · S2: Schriftlich addieren S2 · S3: Zahlen darstellen und ordnen S6 |
| **Schriftlich multiplizieren** | S1 K4: mal einstellige Zahl · S2 K4: mal zweistellige Zahl | S1: Zehner- und großes Einmaleins S2, Schriftlich addieren S2 |
| **Schriftlich dividieren** | S1 K4: durch einstellige Zahl, ohne Rest · S2 K4: mit Rest, Probe mit Mal | S1: Schriftlich multiplizieren S1, Geteilt und Rest S3, Schriftlich subtrahieren S2 |
| **Sachaufgaben** | S1 K1: Rechengeschichten zu Bildern · S2 K2: ein Schritt bis 100 · S3 K2: mit Mal und Geteilt · S4 K3: zwei Schritte, mit Größen · S5 K4: mehrere Schritte, überflüssige Angaben, Plausibilität | S1: Plus und Minus im Kopf S1 · S2: Plus und Minus im Kopf S4 · S3: Kleines Einmaleins S4, Geteilt und Rest S1 · S4: Geld S4, Längen S3, Halbschriftlich rechnen S2 · S5: Runden und Überschlagen S2, Größen mit Komma S1 |

### Größen und Messen

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Geld** | S1 K1: Euro bis 20 €: Münzen und Scheine, wechseln · S2 K2: Euro und Cent bis 100 · S3 K2: bezahlen und Rückgeld · S4 K3: Cent und Euro umrechnen, bis 1000 € | S1: Zahlen darstellen und ordnen S2, Plus und Minus im Kopf S2 · S2: Zahlen darstellen und ordnen S3 · S3: Plus und Minus im Kopf S5 · S4: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 |
| **Uhr und Zeitpunkte** · Wurzel | S1 K1: Tagesverlauf, volle Stunden · S2 K2: halbe und Viertelstunden · S3 K2: minutengenau, 60-Minuten-Struktur | S3: Zahlen darstellen und ordnen S3, Kleines Einmaleins S2 |
| **Zeitspannen** | S1 K2: Dauer in vollen Stunden · S2 K3: Dauer in Stunden und Minuten, umrechnen · S3 K4: Sekunden bis Jahre, über Mitternacht | S1: Uhr und Zeitpunkte S1, Plus und Minus im Kopf S2 · S2: Uhr und Zeitpunkte S3, Plus und Minus im Kopf S5 · S3: Kleines Einmaleins S4 |
| **Längen** · Wurzel | S1 K1: Meter, vergleichen und schätzen · S2 K2: cm und m, mit dem Lineal messen und zeichnen · S3 K3: dm und km, in Nachbareinheiten umrechnen · S4 K4: mm, alle Einheiten | S2: Zahlen darstellen und ordnen S3 · S3: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 |
| **Gewichte** · Wurzel | S1 K2: leichter und schwerer, Balkenwaage · S2 K3: g und kg, wiegen, umrechnen · S3 K4: t | S2: Zahlen darstellen und ordnen S4, Zehner- und großes Einmaleins S1 · S3: Zahlen darstellen und ordnen S6 |
| **Hohlmaße** | S1 K4: l und ml, Gefäße füllen · S2 K4: umrechnen, ½ l, ¼ l, ¾ l | S1: Zehner- und großes Einmaleins S1 · S2: Brüche bei Größen S2 |
| **Größen mit Komma** | S1 K4: Geld: 3,45 € in Cent und zurück · S2 K4: Längen und Gewichte: 2,05 m, 1,5 kg | S1: Geld S4 · S2: Längen S3, Gewichte S2 |
| **Brüche bei Größen** | S1 K3: Alltagsbrüche: Hälfte, Viertel, Dreiviertel von Mengen und Streifen · S2 K4: Hälfte, Viertel, Dreiviertel von 1 h, 1 kg, 1 m · S3 K4: Zehntel und Bruchteile vergleichen | S1: Geteilt und Rest S1 · S2: Geteilt und Rest S2, Gewichte S2 |

### Muster, Strukturen und funktionaler Zusammenhang

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Muster und Folgen** · Wurzel | S1 K1: Formenmuster fortsetzen · S2 K1: strukturierte Päckchen bis 20 · S3 K2: Zahlenfolgen bis 100, Regel beschreiben · S4 K3: Zahlenfolgen bis 1000, Regel finden · S5 K4: große Zahlenfolgen, Gleichheit von Termen | S2: Plus und Minus im Kopf S2 · S3: Zahlen darstellen und ordnen S3 · S4: Zahlen darstellen und ordnen S4 · S5: Zahlen darstellen und ordnen S6 |
| **Zahlenmauern und Rechendreiecke** | S1 K1: drei Steine bis 20 · S2 K2: drei Steine bis 100 · S3 K2: Lücken unten und in der Mitte · S4 K3: vier Steine bis 1000, forschen | S1: Plus und Minus im Kopf S2 · S2: Plus und Minus im Kopf S5 · S3: Gleichungen mit Platzhaltern S2 · S4: Plus und Minus im Kopf S6 |
| **Zuordnungen und Tabellen** · Wurzel | S1 K1: Eins-zu-eins-Zuordnung · S2 K2: Anzahl und Preis in Tabellen · S3 K3: proportionale Tabellen · S4 K4: funktionale Beziehungen: Weg und Zeit | S2: Kleines Einmaleins S2 · S3: Kleines Einmaleins S4 · S4: Zehner- und großes Einmaleins S3 |

### Raum und Form

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Lage und Wege** · Wurzel | S1 K1: oben, unten, vor, hinter, rechts, links · S2 K2: Lage aus anderer Sicht, Wegepläne · S3 K3: Wege auf Karten beschreiben · S4 K4: gedanklich orientieren und drehen | keine (unabhängig) |
| **Würfelbauwerke** | S1 K1: nach Bild bauen · S2 K2: Würfel zählen · S3 K3: Baupläne und Ansichten · S4 K4: Ansichten gedanklich zuordnen | S1: Lage und Wege S1 · S2: Zahlen darstellen und ordnen S1 · S3: Lage und Wege S2 · S4: Lage und Wege S3 |
| **Ebene Figuren** · Wurzel | S1 K1: Dreieck, Viereck, Kreis erkennen · S2 K2: Quadrat, Rechteck, Vieleck, Ecken und Seiten · S3 K3: Eigenschaften vergleichen · S4 K4: klassifizieren und genau zeichnen | keine (unabhängig) |
| **Umfang und Fläche** | S1 K2: Figuren aus Einheitsquadraten, Umfang zählen · S2 K3: Flächen durch Auslegen vergleichen · S3 K4: Umfang und Fläche von Rechtecken | S1: Ebene Figuren S2, Plus und Minus im Kopf S2 · S3: Kleines Einmaleins S4, Längen S2 |
| **Körper** · Wurzel | S1 K1: Würfel und Kugel, rollen und kippen · S2 K2: Quader, Ecken, Kanten, Flächen · S3 K3: Körper vergleichen und skizzieren · S4 K4: Zylinder, Kegel, Pyramide, Netze | S2: Ebene Figuren S2 · S4: Ebene Figuren S3, Würfelbauwerke S3 |
| **Spiegeln und Symmetrie** · Wurzel | S1 K1: spiegeln und falten · S2 K2: Symmetrieachsen einzeichnen · S3 K3: Spiegelbilder im Raster zeichnen · S4 K4: Achsensymmetrie beschreiben | keine (unabhängig) |
| **Vergrößern und Verkleinern** | S1 K4: im Raster doppelt und halb so groß · S2 K4: Maßstab 1 : 10 und 1 : 100 | S1: Spiegeln und Symmetrie S3, Kleines Einmaleins S4 · S2: Längen S3 |

### Daten und Zufall

| Aufgabenart | Stufen (Klasse) | Voraussetzungen |
| --- | --- | --- |
| **Daten erfassen und darstellen** | S1 K1: Strichliste und Säulen bis 20 · S2 K2: Tabellen und Säulendiagramme bis 100 · S3 K3: Diagramme mit Skala in Zehnern · S4 K4: Diagramme kritisch lesen, große Werte | S1: Zahlen darstellen und ordnen S1 · S2: Zahlen darstellen und ordnen S3 · S3: Kleines Einmaleins S2, Zahlen darstellen und ordnen S4 |
| **Alle Möglichkeiten finden** · Wurzel | S1 K1: zwei Dinge anordnen, durch Probieren · S2 K2: drei Dinge anordnen, Baumdiagramm · S3 K3: systematisch mit Tabellen · S4 K4: mit und ohne Reihenfolge | S3: Kleines Einmaleins S2 |
| **Zufall und Chancen** · Wurzel | S1 K1: sicher, möglich, unmöglich · S2 K2: Würfel und Münze: Häufigkeiten mit Strichliste · S3 K3: Häufigkeiten deuten, fair oder unfair · S4 K4: Chancen schätzen und vergleichen | S2: Daten erfassen und darstellen S1 · S3: Daten erfassen und darstellen S2 |
| **Strategiespiele (NIM)** | S1 K1: Feldlänge 10, Gewinnzug finden · S2 K2: Feldlänge 15, Strategie beschreiben | S1: Zahlen darstellen und ordnen S1 |

<!-- Ende der Tabellen -->

## Regeln: Freischalten, Front, parallele Auswahl

1. **Offen:** Eine Stufe ist offen, wenn alles gekonnt ist, worauf sie aufbaut: die eigene Stufe darunter, jede Kante, die auf sie zeigt, und deren Vorgänger, über alle Ebenen.
2. **Gekonnt:** Zu jeder Stufe gibt es Stationen mit je 10 Fragen. Die Stufe ist gekonnt, wenn das Kind in einer Station mindestens 8 Fragen ohne Hilfe richtig beantwortet und mindestens 9 Fragen mit oder ohne Hilfe. 8 ohne und 1 mit Hilfe reicht also, 7 ohne und 3 mit Hilfe nicht. Die Antwort wird immer getippt; Knöpfe zum Auswählen gibt es nicht, weil sie zum Raten einladen (Entscheidung 60). Die Station muss zweimal nacheinander bestanden werden, jedes Mal mit neuen Fragen; beides darf am selben Tag sein (Entscheidung 119). Eine nicht bestandene Station dieser Stufe dazwischen fängt die Zählung neu an, Stationen anderer Stufen stören nicht. Eine Antwort, die erst nach gezeigter Lösung kommt, zählt nie als richtig.
3. **Front:** Für jede Art zählt nur ihre niedrigste nicht gekonnte Stufe. Ist sie offen, gehört sie zur Front. Jede Art steht also höchstens einmal in der Front.
4. **Parallel üben:** Alle Stufen der Front stehen gleichzeitig als Stationen zur Wahl. Die Auswahl bevorzugt Stufen, die gerade wackeln, dann Arten, die lange nicht dran waren, und etwa jede fünfte Station wiederholt eine schon gekonnte Stufe (`auffrischen`, Entscheidung 64). Im Spiel wählt diese Auswahl die Station: Das Kind tippt auf seinen Namen, und die erste passende Station startet; Stufen der eigenen Klasse kommen dabei vor Stufen aus höheren Klassen (Entscheidung 116). Spielen kann das Kind nur die Stufen der Front und gekonnte Stufen (zum Wiederholen). Alles andere ist auch in der Stufenwahl des Spiels gesperrt, und eine Station auf einer gesperrten Stufe zählt nicht für den Lernstand (Entscheidung 80).
5. **Klasse und Lernstand öffnen Knoten, der Lernstand allein wählt die Stufe.** Ein neuer Knoten öffnet sich, wenn seine Voraussetzungen sitzen und seine Startklasse (die Klasse seiner ersten Stufe) höchstens eine Klasse über der des Kindes liegt. Das ist fest (`VORGRIFF = 1`) und keine Einstellung je Kind (Entscheidung 60). Ein schnelles Kind in Klasse 2 kann so „Schriftlich subtrahieren“ aus Klasse 3 beginnen, „Schriftlich multiplizieren“ aus Klasse 4 aber noch nicht. Innerhalb eines offenen Knotens zählt nur der Lernstand: Plus und Minus wächst weiter, so weit das Kind kommt, auch über seine Klasse hinaus, und fällt bei Lücken zurück. Gehört eine Stufe zu einer höheren Klasse als der des Kindes, sieht das Kind das an Sternen: eine Klasse höher ein Stern, zwei Klassen zwei, drei Klassen drei (`sterne`, Entscheidung 105). Außerdem dient die Klasse als Startpunkt und für Eltern als Richtklasse je Leitidee, etwa „Zahl und Operation: auf Höhe Klasse 3“.
6. **Rückschritt beim Scheitern:** Beantwortet ein Kind in zwei Stationen einer Stufe hintereinander weniger als 5 von 10 Fragen richtig, auch mit Hilfe, kommen ihre direkten Vorgänger wieder dran, jeder als **normale Station** auf genau der Stufe, die vorausgesetzt wird, mit der normalen Bewertung aus Regel 2. Eine eigene Prüfstation gibt es nicht (Entscheidung 59). Ist ein Vorgänger dort gekonnt, bleibt er gekonnt. Sonst wird er zurückgestuft und muss neu verdient werden, und die schwere Stufe wartet mit allem, was darauf aufbaut, bis er wieder sitzt. Sitzen alle Vorgänger, liegt es an der Stufe selbst: Es geht nicht weiter zurück, die Stufe bleibt in der Front und wird mit Beispiel und Hilfen weiter geübt. Hat eine Stufe keine Vorgänger, gilt das sofort. Scheitert das Kind auch an der zurückgestuften Stufe, geht es nach derselben Regel eine Ebene tiefer.
7. **Start:** Wo das Kind beginnt, legt der Start im Profil fest (leicht, mittel oder stark, siehe [datenmodell.md](datenmodell.md)). Liegt er zu hoch, korrigiert ihn Regel 6. Liegt er zu tief, stellen die Eltern ihn höher. Eine Sprungprüfung gibt es nicht (Entscheidung 59).
8. **Vergessen:** Jede gekonnte Stufe kommt **einmal nach 30 Tagen** wieder dran, als normale Station. Ist sie dort gekonnt, wird sie nicht mehr nachgeprüft. Sonst wird sie gezielt zurückgestuft wie in Regel 6. Eine Wiederholung, die nicht fällig ist (Regel 4), ändert nichts.
9. **Anpassung:** Was eine Station bringt, richtet sich nach den gespeicherten Antworten des Kindes; wann eine Stufe gekonnt ist, nie (Entscheidungen 61 bis 63).
   - Jede Form kommt mindestens einmal. Formen, bei denen das Kind in den letzten 3 Stationen der Stufe Hilfe brauchte oder auffällig langsam war, bekommen mehr Plätze.
   - Erkannte Denkfehler zählen nach **Ursache** (`src/ursachen.mjs`), über alle Stufen und Arten: einmal gezeigt vermutet, zweimal erkannt, danach 4 Fallen in Folge ohne Hilfe an 2 Tagen überwunden. Erkannt heißt: bis zur Hälfte der Station lockt hinein. Überwunden heißt: eine Falle je Station frischt auf. Sehr schnelle Fehlversuche zählen als geraten.
   - Hält sich eine erkannte Ursache, wird die Antwort stärker: nach 1 Station mit Fallen Kontrastpaare, nach 2 „Fehler finden“, nach 4 einmal ihre Wurzel-Stufe als Wiederholung (`heuteDran`, Grund `ursache`).
   - Die Zahlen und alle Einzelheiten stehen in [datenmodell.md](datenmodell.md#anpassung-der-station).

Ein Beispiel: Ein Kind in Klasse 3 scheitert zweimal an „Schriftlich addieren, mit Übertrag“. Als Nächstes kommt ihr direkter Vorgänger dran, die Stufe darunter, „ohne Übertrag“, als normale Station. Ist die nicht gekonnt, wird sie zurückgestuft. Scheitert das Kind auch an ihr zweimal, kommen deren Vorgänger dran, „Halbschriftlich rechnen bis 1000“ und „Zahlen bis 1000“. Wackelt das halbschriftliche Rechnen, wird es zurückgestuft und geübt. Schriftlich addieren wartet so lange. Zahlen bis 1000 bleibt gekonnt, weil es seine Station bestanden hat.

### Klassenstand: was je Klasse gelernt ist und was fehlt

Jede Stufe hat das Feld `klasse`. Es legt fest, zu welcher Klasse die Stufe im Bildungsplan gehört, und ändert sich nie. Es sperrt nichts, aber es erlaubt eine Abrechnung je Klasse, egal in welcher Reihenfolge das Kind gelernt hat:

- **Gekonnt von gesamt:** zum Beispiel „Klasse 1: 26 von 28 Stufen“.
- **Fertig:** Eine Klasse ist fertig, wenn alle ihre Stufen gekonnt sind.
- **Was fehlt:** jede offene Stufe der Klasse, mit dem Vermerk „bereit“, wenn sie gerade in der Front steht. Sonst stehen die Vorgänger dabei, die zuerst noch sitzen müssen.

So sieht man auch Kinder, die vorgreifen. Ein Kind in Klasse 2 kann bei Klasse 1 noch zwei Stufen offen haben, etwa Zahlenstrahl bis 20, und gleichzeitig schon das Einmaleins üben. Die Lehrerin kann offene Stufen einer früheren Klasse bevorzugen, damit keine Lücke zurückbleibt. Im Code macht das `klassenstand(stand)`.

### Karte

Für das Kind gibt es eine Karte aller Arten (Entscheidung 68): Jede Art ist ein Punkt, gekonnt, offen oder noch zu. Linien führen von einer Art zu den Arten, deren erste Stufe sie braucht. Klasse 1 steht oben, Klasse 4 unten. Ein Tipp auf einen Punkt zeigt die gekonnten Stufen, die nächste Stufe und was dafür noch fehlt. Offen heißt hier: Der Knoten ist aufgegangen, es sitzt schon eine Stufe oder seine erste Stufe steht in der Front. Ob die nächste Stufe gerade geübt werden kann, steht im Fenster. Im Code macht das `karte(kind, ereignisse)` in `src/karte.mjs`. Auf weißem Grund sind gekonnte Punkte grün, offene blau und noch zu schwarz, die Linien feine Bögen; bis zu 7 Punkte stehen in einer Reihe, damit die Karte fast ganz auf einen Bildschirm passt (Entscheidung 81).

## Stationen: Erzeuger, Prüfer, Helfer, Beispiel

**Grundidee:** Jede Aufgabenart hat genau ein Modul mit einem Rechenweg. Ihre Stufen sind keine eigenen Programme, sondern Einstellungen desselben Moduls: Zahlenraum, mit oder ohne Übergang, welche Varianten. Das passt zum Knoten, der über die Klassen nur schwerer wird. Prüfer, Helfer und Beispiel lesen alle denselben Rechenweg und können sich deshalb nicht widersprechen.

*Bild im Dokument: Eine Station: alles aus einem Rechenweg (Station · Erzeuger, Rechenweg, Prüfer, Helfer, Beispiel)*

Was jedes Modul liefert, wie eine Frage dargestellt wird, wie die drei Hilfen und das Beispiel „So geht das“ aussehen und wie das Spiel eine Station ablaufen lässt, steht an einer Stelle: im **[Leitfaden](leitfaden.md)**. `pruefeDarstellung` und `pruefeHilfen` in `src/stationen.mjs` prüfen das bei jeder erzeugten Frage, `test/knoten.test.mjs` bei jedem Modul unter `src/knoten/`.

### Erster Knoten: Zahlen darstellen und ordnen

Der erste vollständig umgesetzte Knoten ist **Zahlen darstellen und ordnen** (`zahlen`), in
`src/knoten/zahlen.mjs`. Er ist eine Wurzel, braucht also nichts, und fast alle anderen Arten bauen auf ihm auf.
Jede neue Art bekommt so eine eigene Datei unter `src/knoten/`. Stapel, Prüfer, Hilfen und Beispiel
kommen weiter aus `src/stationen.mjs`.

**Generator-Modell je Stufe.** Die Stufen sind Einstellungen: Zahlenraum und Varianten. Eine Variante ist eine
Aufgabenform mit eigenem Rechenweg. Der Erzeuger zieht zuerst die Lösung und baut die Frage rückwärts.

| Stufe (Klasse) | Varianten | Lösung zuerst, dann die Frage | Bild | Beispiel (einfachste Aufgabe) |
| --- | --- | --- | --- | --- |
| S1 (K1) bis 10 | Menge zählen · Zahlbild · Zahlenreihe | Anzahl 2 bis 10 → Plättchen ungeordnet im 4×4-Raster in mindestens zwei Reihen, Zehnerfeld, Reihe vor- oder rückwärts mit Lücke | immer | 3 Plättchen · 6 im Zehnerfeld (5 und 1) · 1, 2, ☐, 4 |
| S2 (K1) bis 20 | Stellenwert · Vorgänger und Nachfolger · Ordnen | 10 bis 20 → 1Z 4E = ☐ · ☐, 14, ☐ · drei Zahlen | Zwanzigerfeld als Hilfe (Vorgänger), Zehnerstange und Einerpunkte als Hilfe (Stellenwert) | 1Z 2E · ☐, 12, ☐ · 12 < 13 < 14 |
| S3 (K2) bis 100 | Hunderterfeld · Stellenwert · Nachbarzehner · Ordnen | 21 bis 100 → Zehnerstreifen und Einer · 4Z 7E · ☐ < 47 < ☐ · Zahlendreher 47, 74 | Hunderterfeld, Stellenwerttafel, als Hilfe Rechenstrich und Zehnerstangen mit Einerpunkten | 23 · 2Z 3E · 20 < 25 < 30 · 23 < 32 < 33 |
| S4 (K3) bis 1000 | Stellenwert · Stelle ablesen · Nachbarhunderter · Bündeln · Ordnen | 4H 0Z 7E · Z in 483 · ☐ < 483 < ☐ · 34Z = ☐, 10H = ☐ (Stufenzahlen, Lösung 100 bis 1000) · 342, 324, 432 | Stellenwerttafel, beim Stellenwert Hunderterplatten, Zehnerstangen und Einerpunkte als Hilfe | 205 · Z in 123 · 200 < 250 < 300 · 12Z = 120 · 123 < 132 < 213 |
| S5 (K4) bis 10 000 | Stellenwert bis T · Stelle ablesen · Zahlwort · Ordnen | 3040 aus der Tafel · H in 4719 · „dreitausendvierhundertfünf“ = ☐ · 3427, 3247, 3437 | Stellenwerttafel, leer als Hilfe | 3040 · H in 1234 · zweitausend · 1200 < 1210 < 2100 |
| S6 (K4) bis 1 000 000 | Stellenwert bis HT · Stelle ablesen · Zahlwort · Ordnen | 30 040 aus der Tafel · ZT in 30 719 · „dreihundertvierzigtausendfünfhundert“ = ☐ · 34 327, 33 427, 34 427 | Stellenwerttafel, leer als Hilfe | 30 040 · T in 12 345 · zwanzigtausend · 12 000 < 12 100 < 21 000 |

Damit die Aufgaben die typischen Fehler hervorlocken, haben etwa ein Drittel der Zahlen ab 100 eine Null im
Innern (407, 30 040; die eingefügte Null steht nie an der ersten oder letzten Stelle), und beim Ordnen ähneln sich
die drei Zahlen: Zahlendreher und Nachbarn an einer Stelle. In einem Stapel kommt keine Lösung zweimal vor,
solange die Stufe genug verschiedene hergibt (Entscheidung 57).

**Hilfen in Stufe 1 zählen** (Entscheidung 79). Menge, Zahlbild und Zahlenreihe sind Zählaufgaben, also zählen auch
ihre Hilfen, statt zu rechnen: beim Zahlbild von der vollen Reihe aus weiter (6: „5, ?“, Lösung „Oben 5, unten
weiter: 6“), bei den Plättchen Reihe für Reihe („1, 2, ?“), bei der Zahlenreihe „um 1 größer“ oder „um 1
kleiner“ statt + 1 und − 1. Ab Stufe 2 rechnen die Hilfen.

**Angepasster Stapel** (Entscheidung 61). Das Spiel speichert jede Antwort mit Form, Fehlversuchen, erkanntem
Denkfehler und Zeit. Die nächste Station derselben Stufe bringt öfter die Formen, bei denen das Kind zuletzt Hilfe
brauchte, und wenn es zweimal die Null vergessen hat, bis zu fünf Zahlen mit Null (`fallen` im Modul). Gezählt wird
nach Ursache, über alle Stufen und Arten (Entscheidung 62): Die vergessene Null beim Stellenwert, beim Zahlwort und
beim Bündeln ist dieselbe Ursache, also locken auch Bündel-Aufgaben. Nach 4 Fallen in Folge ohne Hilfe an 2 Tagen
gilt der Fehler als überwunden, dann frischt eine Falle je Station auf. Hält er sich, kommen Kontrastpaare, eine
vorgemachte falsche Antwort zum Verbessern und die Wurzel-Stufe dazu (Entscheidung 63). Jede Form kommt mindestens einmal, und die
Bewertung bleibt dieselbe. Die Regel steht in [datenmodell.md](datenmodell.md).

**Prüfer.** Er rechnet aus der Aufgabe nach, nicht aus der gespeicherten Lösung. Bei der Zahlenreihe bestimmt er
den Schritt aus zwei gezeigten Nachbarn, bei Nachbarzehnern prüft er „Zehnerzahl, um 10 auseinander, n liegt
dazwischen“. „0407“ und „340 500“ gelten wie 407 und 340500.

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

**Helfer.** Die Regeln für alle Arten stehen im [Leitfaden](leitfaden.md#6-hilfen-drei-stufen). Beim Knoten
Zahlen hat jede Variante alle drei Meldungen `zahlen.weg.<variante>.1` bis `.3`: der Weg ohne Ergebnis, der erste
Schritt mit den echten Zahlen und „?“ am Ende (etwa „1Z = 10, 8E = 8. Zusammen: 10 + 8 = ?“), die Lösung
(„10 + 8 = 18“). Ab 4 Stellen teilt Hilfe 2 die Zahl bei den Tausendern („644 Tausender und 550. Zusammen:
644 000 + 550 = ?“). Bei „Stelle ablesen“ zeigt Hilfe 2 den Weg zur Stelle („In 483 ist H die 3. Ziffer von
rechts. Dort steht ?“), damit die Ziffer nicht schon dasteht. Jede Hilfe hat höchstens 90 Zeichen. Ein Bild, das erst
als Hilfe kommt, zeigt die Lösung nicht schon fertig: Eine Stellenwerttafel als Hilfebild ist immer leer, beim
Bündeln, beim Zahlwort, beim Ablesen einer Stelle und bei den Nachbarhundertern (Entscheidung 56).

**Mehrsprachig.** Alles, was das Kind liest, ist eine Meldung `{ id, werte }`: Anweisung, Hilfen, Fehlerhinweise,
Stellenkürzel (Z, E heißen im Englischen T, O) und das Zahlwort. Die Kataloge `src/sprache/de.mjs`, `en.mjs` und `ne.mjs` machen
daraus Text, `sage(meldung, sprache)` in `src/sprache/index.mjs` wählt den Katalog und fällt auf Deutsch zurück.
Zahlen schreibt der Katalog: im Deutschen mit Lücke ab 10 000 wie im Schulbuch, im Englischen mit Komma ab 1,000, im Nepali nach Lakh (3,45,678). `text(aufgabe)` ist nur eine
sprachneutrale Kennung, an der der Stapel doppelte Fragen erkennt. Das Design im Ganzen steht in
[mehrsprachigkeit.md](mehrsprachigkeit.md).

Der Test `test/zahlen.test.mjs` erzeugt je Stufe 200 Stapel und prüft wie bei den anderen Arten Stapel,
Beispiel, Baulösung und Darstellung. Bei den Hilfen prüft er: Hilfe 1 nennt nie das Ergebnis, Hilfe 2 endet
offen, die Lösung endet mit dem Ergebnis. Dazu kommt: Jede Meldung hat einen deutschen Text, kein Denkfehler
trifft die richtige Antwort, die Zahlen bleiben im Zahlenraum der Stufe, Hilfebilder verraten nichts, und jedes
Beispiel ist lösbar und immer gleich. `npm run zahlen` zeigt je Stufe die Beispiele, einen Stapel und die Hilfen.

### Zweiter Knoten: Zerlegen und Ergänzen

Der zweite Knoten ist **Zerlegen und Ergänzen** (`zerlegen`), in `src/knoten/zerlegen.mjs` (Entscheidung 69). Jede
Stufe braucht dieselbe Stufe von Zahlen, und er ist Vorgänger von Plus und Minus im Kopf. Jede Aufgabe ist
„ganz = teil + Lösung“, gezeigt als Zerlegung (7 = 3 + ☐) oder als Ergänzung (35 + ☐ = 100). Der Prüfer rechnet
teil + Antwort = ganz nach.

| Stufe (Klasse) | Varianten | Lösung zuerst, dann die Frage | Hilfebild | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K1) Partnerzahlen bis 10 | Zerlegen · zur 10 | Teil 1 bis 9 → 7 = 3 + ☐ · 8 + ☐ = 10, auch ☐ + 8 = 10 | Zehnerfeld: Teil blau, fehlender Teil rot | 5 = 2 + ☐ · 8 + ☐ = 10 |
| S2 (K1) bis 20 | Zerlegen · zum Zehner | höchstens 10 Schritte → 15 = 7 + ☐ · 14 + ☐ = 20, 7 + ☐ = 10 | Zwanzigerfeld | 11 = 9 + ☐ (über die 10) · 18 + ☐ = 20 |
| S3 (K2) bis 100 | zum Zehner (30 bis 90) · zu 100 | 47 + ☐ = 50 · 35 + ☐ = 100, ein Viertel glatte Zehner (40 + ☐) | Rechenstrich vom Zehner davor bis zum Ziel, beschriftet 47 und 50 · Hunderterfeld | 48 + ☐ = 50 · 85 + ☐ = 100 |
| S4 (K3) bis 1000 | zum Hunderter (200 bis 900) · zu 1000 | 437 + ☐ = 500 · 643 + ☐ = 1000, die Hälfte glatte Zehner (340 + ☐) | Rechenstrich mit Sprüngen (`sprungstrich`), beschriftet 643 und 1000 | 485 + ☐ = 500 · 850 + ☐ = 1000 |
| S5 (K4) bis 100 000 | zu 10 000 · zu 100 000 | 3700 + ☐ = 10 000 · 64 000 + ☐ = 100 000, die Hälfte mit Null im Innern (3950 + ☐ = 10 000, 69 500 + ☐ = 100 000) | Rechenstrich mit Sprüngen | 8500 + ☐ = 10 000 · 85 000 + ☐ = 100 000 |

Ab 100 sind die Beispiele und die meisten Aufgaben so gewählt, dass zwei oder drei Schritte nötig sind (35 → 40 →
100), denn dort passiert der typische Fehler. Bis 20 reicht ein Schritt.

**Helfer.** Zerlegen: Hilfe 1 „Zähle von der kleineren Zahl aus weiter bis zur größeren“ (ohne Zahl, weil der Teil
auch die Lösung sein kann: 8 = 4 + 4), Hilfe 2 „Zähle von 3 bis 7 weiter. Wie viele Schritte?“, Lösung „7 = 3 + 4“.
Ergänzen in einem Schritt: „Schau auf die Einer: Wie viele fehlen bis zum nächsten Zehner?“, „Bei den Einern steht 7.
Wie viele fehlen bis 10?“, „50 = 47 + 3“. Ab den Zehnern nennt Hilfe 2 die Stelle: „Bei den Zehnern steht 9. Bis 10Z
fehlt 1Z. 1Z = ?“ (690 + ☐ = 700). Ergänzen in Schritten (`schritte` im Modul): „Rechne in Schritten: erst bis
zum nächsten Zehner, dann bis 100.“, „35 + 5 = 40. 40 + 60 = 100. Zusammen: 5 + 60 = ?“, „5 + 60 = 65“.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Denkfehler | Beispiel | Falle | Ursache |
| --- | --- | --- | --- |
| jede Stelle zu 10 ergänzt | 37 + ☐ = 100 → 73, 643 + ☐ = 1000 → 467 | ja, wo es genau eine solche Zahl gibt (keine Null im Innern, mindestens zwei Stellen) | `stellen_einzeln` |
| Null weggelassen | 340 + ☐ = 1000 → 66 | ja, bei jeder Lösung mit Null ab 10 | `null_platzhalter` |
| eins daneben, Startzahl mitgezählt | 7 = 3 + ☐ → 5, nur wo gezählt wird (Zerlegen, zur 10, zum Zehner) | nein | `um_eins` |
| zusammengezählt statt ergänzt | 7 = 3 + ☐ → 10 | nein | nur hier |
| das Ganze geschrieben | 35 + ☐ = 100 → 100 | nein | nur hier |

Der Fehler „jede Stelle zu 10“ ist eine neue Ursache, weil er später auch beim Abziehen von Stufenzahlen und beim
schriftlichen Subtrahieren vorkommt. Ihre Wurzel ist Zerlegen Stufe 3, zu 100 ergänzen. `test/zerlegen.test.mjs`
prüft die Einzelfälle, `npm run zerlegen` zeigt je Stufe Beispiele, einen Stapel und die Hilfen.

### Dritter Knoten: Plus und Minus im Kopf

Der dritte Knoten ist **Plus und Minus im Kopf** (`plusminus`), in `src/knoten/plusminus.mjs` (Entscheidung 71).
Sein Hauptvorgänger ist Zerlegen und Ergänzen S1. Jede Aufgabe ist „a + b = ☐“ oder „a − b = ☐“, die Lösung kommt
zuerst, a und b werden darum gewählt. Der Prüfer rechnet a ± b nach. Eine Variante ist ein Rechenweg; bei
`zehner` und `analog` entscheidet die Lösung oder der Zufall, ob Plus oder Minus kommt.

| Stufe (Klasse) | Varianten | Aufgaben | Hilfebild | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K1) bis 10 | Plus · Minus | 6 + 3 · 8 − 3, nicht 1 + 1 | Zehnerfeld: erste Zahl blau, dazu rot, weg durchgestrichen | 3 + 2 · 5 − 2 |
| S2 (K1) bis 20 ohne Übergang | Plus mit Einern · Minus mit Einern | 13 + 4 · 17 − 5, Einer nie 0 | Zwanzigerfeld | 12 + 3 · 15 − 3 |
| S3 (K1) bis 20 mit Übergang | Plus über 10 · Minus über 10 | 8 + 5 · 13 − 5 | Zwanzigerfeld | 9 + 2 · 11 − 2 |
| S4 (K2) bis 100 ohne Übergang | Plus mit Einern · Minus mit Einern · Zehner · Analogie | 34 + 5 · 38 − 5 · 34 + 20, 78 − 40 · 30 + 40, 70 − 40 | Hunderterfeld · Material: Zehnerstangen | 32 + 4 · 36 − 4 · 32 + 20 · 30 + 20 |
| S5 (K2) bis 100 mit Übergang | Plus über den Zehner · Minus über den Zehner | 47 + 8 · 53 − 8 | Rechenstrich mit zwei Sprüngen (`sprungstrich`), bei Minus nach links | 48 + 3 · 51 − 3 |
| S6 (K3) bis 1000 | Analogie · Plus über den Hunderter · Minus über den Hunderter | 80 + 50, 130 − 60, 300 + 400 · 380 + 40, 397 + 5 · 420 − 50, 403 − 6 | Material: Zehnerstangen oder Hunderterplatten · Rechenstrich mit Sprüngen | 90 + 20 · 390 + 20 · 410 − 20 |
| S7 (K4) bis 100 000 | Analogie · Plus über den Tausender · Minus über den Tausender | 45 000 + 8000, 13 000 − 6000 · 7800 + 400, 39 700 + 600 · 8200 − 400, 40 300 − 600 | keins · Rechenstrich mit Sprüngen | 9000 + 2000 · 4900 + 200 · 5100 − 200 |

Beim Übergang geht die Aufgabe immer in zwei Schritten über die größte Stufenzahl dazwischen (`uebergang` im Modul):
47 + 8 über 50, 397 + 5 über 400, 39 700 + 600 über 40 000. Ab S6 hat etwa die Hälfte der Plus-Lösungen eine Null im
Innern (402, 40 300).

Aufgaben mit + 1 oder − 1 (bei den Zehnern + 10 oder − 10) kommen nur, wo keine andere Zahl passt, also fast nie
(Entscheidung 72): Sie zeigen den Kniff der Stufe nicht. `zehner` hat immer Einer (34 + 20), reine Zehner wie
30 + 40 sind Analogieaufgaben. Die Analogie zeigt bis 999 als Hilfebild Stellenmaterial ohne Bündeln: bei 80 + 50
acht blaue und fünf rote Zehnerstangen, bei 130 − 60 sieben Stangen und sechs durchgestrichene, bei 300 + 400
Hunderterplatten. Über 999 hat sie kein Hilfebild.

**Helfer.** Bis 10: „Denk an das Zehnerfeld: Lege die erste Zahl, dann die zweite dazu.“, „Lege 6 Punkte, dann 3
dazu. Wie viele sind es?“, „6 + 3 = 9“. Erst die Einer: „Rechne zuerst mit den Einern. Die Zehner bleiben.“,
„4 + 5 = 9. Dann 30 + 9 = ?“, „34 + 5 = 39“. Erst die Zehner: „3Z + 2Z = 5Z. Dann 50 + 4 = ?“. Analogie mit Zehnern:
„4 + 3 = 7. Also 4Z + 3Z = 7Z. 7Z = ?“, also nach der Zahl gefragt, nicht nach der Ziffer (Entscheidung 70). Übergang: „Rechne in
Schritten: erst bis zum nächsten Zehner, dann weiter.“ (bis 20: „erst bis 10“), „47 + 3 = 50. Dann 50 + 5 = ?“,
„47 + 3 + 5 = 55“. Analogie: „Rechne mit Zehnern wie mit Einern.“, „8 + 5 = 13. Also 8Z + 5Z = 13Z. 13Z = ?“,
„80 + 50 = 130“.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Denkfehler | Beispiel | Falle | Ursache |
| --- | --- | --- | --- |
| Übertrag vergessen, jede Stelle für sich | 47 + 8 → 45, 397 + 5 → 392 | ja, bei jedem Plus mit Übergang | `uebertrag` (neu) |
| kleine Ziffer von der großen abgezogen | 53 − 8 → 55, 420 − 50 → 430 | ja, bei jedem Minus mit Übergang | `kleiner_von_groesser` (neu) |
| Stellen vermischt | 34 + 5 → 84, 34 + 20 → 36 | ja, ohne Übergang bis 100 (S4); bis 20 nur erkannt, weil 11 + 6 = 71 kein Fehler aus Klasse 1 ist | nur hier |
| Null weggelassen | 397 + 5 → 42, 80 + 50 → 13 | ja, bei jeder Lösung mit Null ab 10 | `null_platzhalter` |
| Rechenzeichen vertauscht | 9 − 4 → 13 | nein | nur hier |
| eins daneben | 8 + 5 → 12 oder 14, nur bis 20, wo das Kind zählt | nein | `um_eins` |

`uebertrag` und `kleiner_von_groesser` sind neue Ursachen, weil dieselben Fehler beim halbschriftlichen und
schriftlichen Rechnen wiederkommen. Ihre Wurzel ist Plus und Minus S3, bis 20 mit Übergang: Dort kommen sie zuerst
vor (8 + 8 → 6, 13 − 8 → 15), und dort sind sie am einfachsten zu üben (Entscheidung 72). `test/plusminus.test.mjs` prüft die Einzelfälle,
`npm run plusminus` zeigt je Stufe Beispiele, einen Stapel und die Hilfen.

### Vierter Knoten: Tausch-, Umkehr-, Nachbaraufgaben

Der vierte Knoten ist **Tausch-, Umkehr-, Nachbaraufgaben** (`beziehungen`), in `src/knoten/beziehungen.mjs`
(Entscheidung 73). Sein Vorgänger ist Plus und Minus im Kopf (S2 für S1, S4 für S2), sein Nachfolger sind die
Gleichungen mit Platzhaltern. Das Kind rechnet nicht neu, es nutzt eine Aufgabe, die es schon kennt. Die steht auf
einer **Rechenkarte** (Bild `rechenkarte`, neu) über der Rechenzeile, wie eine Karte der Einspluseins-Tafel. Eine
Variante ist eine Beziehung. Der Prüfer rechnet nach: bei Tausch a + b = b + Antwort, sonst a ± b = Antwort.

| Stufe (Klasse) | Variante | Aufgaben | Karte | Hilfebild | Beispiel |
| --- | --- | --- | --- | --- | --- |
| S1 (K1) bis 20 | Tausch | 2 + 9 = 9 + ☐, die kleine Zahl zuerst, das Tauschen lohnt sich | keine | Zwanzigerfeld | 2 + 8 = 8 + ☐ |
| | Umkehr | 13 − 5 = ☐ · 8 + 5 = ☐, immer über die 10 | 8 + 5 = 13 · 13 − 5 = 8 | Zwanzigerfeld | 11 − 3, Karte 8 + 3 = 11 |
| | Nachbar | 6 + 7 aus 6 + 6 · 9 + 6 aus 10 + 6 · 15 − 9 aus 15 − 10 · 12 − 7 aus 12 − 6, immer über die 10 | Verdoppeln ab 5 + 5, mit 10, Halbieren ab 10 | Zwanzigerfeld mit der Karte, der eine Punkt, der anders ist, eingekreist | 5 + 6, Karte 5 + 5 = 10 |
| S2 (K2) bis 100 | Tausch | 6 + 47 = 47 + ☐ · 30 + 46 = 46 + ☐, immer die kleine Zahl zuerst, glatte Zehner nur 20 bis 40 | keine | Hunderterfeld | 4 + 31 = 31 + ☐ |
| | Umkehr | 61 − 27 = ☐ · 34 + 27 = ☐, neu gerechnet mit Übergang | 34 + 27 = 61 · 61 − 27 = 34 | Hunderterfeld | 52 − 25, Karte 27 + 25 = 52 |
| | Nachbar (Hilfsaufgabe) | 47 + 19 · 47 + 21 · 63 − 19 · 63 − 21, nicht + 11 | mit glattem Zehner: 47 + 20 = 67 | Rechenstrich mit zwei Sprüngen: + 20, dann − 1 | 30 + 19, Karte 30 + 20 = 50 |

Nachbaraufgaben unterscheiden sich von der Karte immer um 1. Das ist hier der Kniff, keine Aufgabe, die ihn nicht
zeigt. Was man ohne Karte rechnet, kommt nicht: ohne Übergang (19 − 9, 4 + 5), 10 in der Zeile (10 + 9), Verdopplungen unter 5 + 5, Halbieren
unter 10, zwei gleiche Zahlen (9 + 9), bis 100 die + 11. Eine Umkehraufgabe und ihre Karte bilden eine Zahlenfamilie:
15 − 7 mit Karte 8 + 7 und 8 + 7 mit Karte 15 − 7 kommen nicht im selben Stapel (`text` ist die Familie).

**Anweisung.** „Ergänze die Tauschaufgabe.“, bei Umkehr „Nutze die Umkehraufgabe.“, bei Nachbar „Nutze die Hilfsaufgabe.“
(Wörter wie im Schulheft, Entscheidung 88): Die Zeile ist die Umkehr- oder Nachbaraufgabe, die Karte die bekannte
Aufgabe (Entscheidung 74).

**Helfer.** Tausch: „Bei Plus darfst du die Zahlen tauschen. Das Ergebnis bleibt gleich.“, „Beide Seiten sind 11:
2 + 9 = 9 + ?“, „2 + 9 = 9 + 2“. Umkehr: „Schau auf die Karte: Minus macht das Plus rückgängig.“, „8 + 5 = 13. Nimm
die 5 wieder weg: 13 − 5 = ?“, „8 + 5 = 13, also 13 − 5 = 8“. Nachbar: „Nimm das Ergebnis der Karte. Eine Zahl ist um 1
anders. Was ändert sich?“, „6 + 6 = 12. 7 ist 1 mehr als 6. Also 12 + 1 = ?“ oder beim Minus „63 − 20 = 43. Du nimmst
1 weniger weg. Also 43 + 1 = ?“, „63 − 20 = 43, also 63 − 19 = 44“.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Denkfehler | Beispiel | Falle | Ursache |
| --- | --- | --- | --- |
| Gleichheitszeichen als „rechne aus“ | 2 + 9 = 9 + 11 | ja, bei jeder Tauschaufgabe | `gleichheitszeichen` (neu) |
| abgeschrieben | 2 + 9 = 9 + 9 | nein | nur hier |
| die Zahl, die weggeht | 13 − 5 → 5 (Karte 8 + 5 = 13) | nein | nur hier |
| Rechenzeichen vertauscht | 13 − 5 → 18 | nein | nur hier |
| Ergebnis der Karte übernommen | 6 + 7 → 12 | nein | nur hier |
| in die falsche Richtung ausgeglichen | 15 − 9 → 4, 63 − 19 → 42 | ja, nur beim Minus mit geänderter zweiter Zahl; beim Plus schreibt niemand 6 + 7 = 11 | `ausgleich_richtung` (neu) |

`gleichheitszeichen` kommt bei den Gleichungen mit Platzhaltern wieder (3 + ☐ = 8 → 11), `ausgleich_richtung` bei den
Hilfsaufgaben im halbschriftlichen Rechnen (63 − 19 = 63 − 20 + 1). Beide haben ihre Wurzel in Stufe 1 dieses
Knotens, wo sie zuerst vorkommen. `test/beziehungen.test.mjs` prüft die Einzelfälle, `npm run beziehungen` zeigt je
Stufe Beispiele, einen Stapel und die Hilfen.

### Fünfter Knoten: Gleichungen mit Platzhaltern

Der fünfte Knoten ist **Gleichungen mit Platzhaltern** (`platzhalter`), in `src/knoten/platzhalter.mjs`
(Entscheidung 75). Sein Hauptvorgänger sind die Tausch-, Umkehr-, Nachbaraufgaben (S1 für S1), dazu Plus und Minus
im Kopf S5 für S2 und Einmaleins und Geteilt für S3 (Zahlen bis 1000 braucht S3 nicht mehr, Entscheidung 76). In
der Rechenzeile fehlt eine Zahl, nicht das Ergebnis. Eine Variante ist die Stelle der Lücke, weil sie den Rechenweg
vorgibt. In Stufe 1 und 2 wird auch auf beiden Seiten gerechnet (8 + 4 = ☐ + 5). Stufen 3 und 4 bleiben im
Einmaleins, bis 100. Der Prüfer setzt die Antwort in die Lücke und rechnet nach.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Hilfebild | Beispiel |
| --- | --- | --- | --- | --- | --- |
| S1 (K1) bis 20 | Plus | 3 + ☐ = 8 · ☐ + 6 = 15 | ergänzen durch Weiterzählen, über die 10 in zwei Schritten | Zehner- oder Zwanzigerfeld, die Zahl, von der aus ergänzt wird, blau, der Zielpunkt eingekreist | 3 + ☐ = 8 |
| | Minus, Lücke hinten | 12 − ☐ = 5 | ergänzen von 5 bis 12 | ebenso | 8 − ☐ = 5 |
| | Minus, Lücke vorn | ☐ − 4 = 9 | rückwärts: 9 + 4 | Feld, 9 blau, 4 rot dazu | ☐ − 3 = 5 |
| | Beide Seiten | 8 + 4 = ☐ + 5 · ☐ + 5 = 8 + 4 | 8 + 4 = 12, 12 − 5 | Feld, 8 blau, 4 rot dazu | 4 + 3 = ☐ + 5 |
| S2 (K2) bis 100 | Plus | 47 + ☐ = 63, immer über den Zehner | 47 → 50 → 63 | Rechenstrich mit Sprüngen, beschriftet 47 und 63 | 47 + ☐ = 52 |
| | Minus, Lücke hinten | 63 − ☐ = 47 | 47 → 50 → 63 | ebenso | 52 − ☐ = 47 |
| | Minus, Lücke vorn | ☐ − 7 = 25, einstellig über den Zehner | 25 + 5 + 2 | Rechenstrich mit Sprüngen ab 25 | ☐ − 7 = 25 |
| | Beide Seiten | 26 + 15 = ☐ + 30, rechts ein Zehner | 26 + 15 = 41, 41 − 30 | Hunderterfeld, 26 blau, 15 rot dazu | 26 + 15 = ☐ + 30 |
| S3 (K3) Mal und Geteilt | Mal | 6 · ☐ = 42 · ☐ · 6 = 42 | Umkehraufgabe 42 : 6 | Punktefeld 6 Reihen zu 7 | 2 · ☐ = 6 |
| | Geteilt, Lücke vorn | ☐ : 6 = 7 | Umkehraufgabe 7 · 6 | Punktefeld 7 Reihen zu 6 | ☐ : 2 = 3 |
| | Geteilt, Lücke hinten | 42 : ☐ = 7 | 42 : 7 | Punktefeld 7 Reihen zu 6 | 6 : ☐ = 2 |
| S4 (K4) zwei Schritte | Mal und Plus | 3 · ☐ + 5 = 26, Faktoren 2 bis 9 | rückwärts: 26 − 5 = 21, 21 : 3 | Punktefeld 3 Reihen zu 7 | 2 · ☐ + 3 = 11 |
| | Mal und Minus | 3 · ☐ − 4 = 17 | 17 + 4 = 21, 21 : 3 | Punktefeld 3 Reihen zu 7 | 2 · ☐ − 3 = 7 |
| | Geteilt und Plus | ☐ : 3 + 5 = 12 | 12 − 5 = 7, 7 · 3 | Punktefeld 7 Reihen zu 3 | ☐ : 2 + 3 = 7 |

Was den Kniff nicht zeigt, kommt nicht: bis 20 keine 10 in der Zeile und nicht + 1, nirgends zwei gleiche Zahlen,
bis 100 nur Ergänzen über den Zehner, bei dem Stelle für Stelle abziehen schiefginge (47 + ☐ = 63, nicht
43 + ☐ = 68), beim Mal kein mal 1, kein mal 10 und keine Quadratzahl. Auf beiden Seiten steht rechts nie eine Zahl
von links (8 + 4 = ☐ + 4 wäre nur eine Tauschaufgabe). Das Beispiel kommt auch gespiegelt nicht in den Stapel
(☐ · 2 = 6 neben 2 · ☐ = 6), weil die Kennung die Seite der Lücke nicht unterscheidet.

**Anweisung.** „Welche Zahl fehlt?“ für alle Varianten, ohne Bild in der Frage (Entscheidung 88).

**Helfer.** Plus: „Wie viel fehlt von 47 bis 63? Ergänze.“, „Von 47 bis 50 sind 3. Von 50 bis 63 sind 13.
3 + 13 = ?“, „Von 47 bis 63: 3 + 13 = 16“; ohne Zehner „Zähle von 3 weiter bis 8. Wie viele Schritte sind das?“, „Von 3 bis 8
sind es 5.“. Beide Seiten: „Rechne erst die Seite ohne Lücke aus. Beide Seiten sind gleich viel.“, „8 + 4 = 12. Dann
12 − 5 = ?“, „8 + 4 = 12, 12 − 5 = 7“. Lücke vor dem Minus:
„Rechne rückwärts: Was weggenommen wurde, kommt wieder dazu.“, „Leg die 7 in Schritten dazu: 25 + 5 = 30. Dann
30 + 2 = ?“, „25 + 5 + 2 = 32“. Mal: „Welche Zahl mal 6 ergibt 42? Rechne mit Geteilt.“, „Die Umkehraufgabe:
42 : 6 = ?“, „42 : 6 = 7“. Zwei Schritte: „Rechne rückwärts: erst das Plus rückgängig, dann das Mal.“, „26 − 5 = 21.
Dann 21 : 3 = ?“, „26 − 5 = 21, 21 : 3 = 7“.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Denkfehler | Beispiel | Falle | Ursache |
| --- | --- | --- | --- |
| Gleichheitszeichen als „rechne aus“ | 3 + ☐ = 8 → 11 · 8 + 4 = ☐ + 5 → 12 (Ergebnis links) oder → 17 (alle Zahlen) | ja, wenn die falsche Zahl im Zahlenraum liegt | `gleichheitszeichen` |
| klein von groß beim Ergänzen | 47 + ☐ = 63 → 24 | ja (bis 100) | `kleiner_von_groesser` |
| Übertrag vergessen | ☐ − 7 = 25 → 22 | ja (bis 100) | `uebertrag` |
| mit dem Zeichen der Zeile statt rückwärts | ☐ − 4 = 9 → 5 · ☐ : 2 = 8 → 4 | ja | nur hier |
| Minus statt Geteilt | 6 · ☐ = 42 → 36 · 42 : ☐ = 7 → 35 | nein | nur hier |
| nur den ersten Schritt | 3 · ☐ + 5 = 26 → 21 | ja | nur hier |
| rückwärts das Zeichen nicht umgedreht | 2 · ☐ + 4 = 14 → 9 | nein | nur hier |
| eins daneben (bis 20) | 3 + ☐ = 8 → 6 | nein | `um_eins` |

`test/platzhalter.test.mjs` prüft die Einzelfälle, `npm run platzhalter` zeigt je Stufe Beispiele, einen Stapel
und die Hilfen.

### Sechster Knoten: Verdoppeln und Halbieren

Der sechste Knoten ist **Verdoppeln und Halbieren** (`verdoppeln`), in `src/knoten/verdoppeln.mjs` (Entscheidung 77).
Sein Hauptvorgänger ist Zahlen darstellen und ordnen (S2 für S1, S3 für S2, S4 für S3), sein Nachfolger Gerade,
ungerade, Teiler. Zwei Varianten mit eigenem Rechenweg, die Zeile in der Pfeilschreibweise 7 → ☐, ohne Bild in der
Frage. Der Prüfer rechnet nach: Das Doppelte ist die Zahl zweimal, die Hälfte zweimal ist die Zahl.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Hilfebild | Beispiel |
| --- | --- | --- | --- | --- | --- |
| S1 (K1) bis 20 | Verdoppeln | 2 bis 9 | bis 5: 4 + 4; darüber mit der Fünf: 5 + 5 = 10, 2 + 2 = 4, 10 + 4 | Punktefeld 2 Reihen zu 7, Lücke nach 5 | 6 → 12 |
| | Halbieren | 4 bis 18 | bis 10: in zwei gleich lange Reihen; darüber 14 = 10 + 4, 5 + 2 | Punktefeld 2 Reihen zu 7 | 12 → 6 |
| S2 (K2) bis 100 | Verdoppeln | 16 bis 49, Einer 5 bis 9 | 36 = 30 + 6, 60 + 12 | Stellenmaterial, jede Stelle blau und noch einmal rot | 15 → 30 |
| | Halbieren | ungerade Zehner, 32 bis 98 | 74 = 60 + 14, 30 + 7 | Stellenmaterial entbündelt: 6 Stangen, 14 Punkte | 30 → 15 |
| S3 (K3) bis 1000 | Verdoppeln | 101 bis 499 mit Übertrag | 236 = 200 + 30 + 6, 400 + 60 + 12 | Stellenmaterial wie S2 | 150 → 300 |
| | Halbieren | ungerade Hunderter, gerade Zehner, 320 bis 980 | 540 = 400 + 140, 200 + 70 | Stellenmaterial entbündelt: 4 Platten, 14 Stangen | 300 → 150 |

Was den Kniff nicht zeigt, kommt nicht: 1 + 1 und 10 + 10, ab 100 eine Verdopplung ohne Übertrag (23) und eine
Halbierung, die Stelle für Stelle aufgeht (48, 640). Ab Stufe 2 kommen eine Aufgabe und ihre Umkehrung nicht in
denselben Stapel (36 → ☐ und 72 → ☐), weil die Kennung die Zahlenfamilie ist. Bis 20 gibt es dafür zu wenige
Verdopplungen; dort stehen sie wie im Schulbuch zusammen.

**Anweisung.** „Verdopple die Zahl.“ und „Halbiere die Zahl.“.

**Helfer.** Verdoppeln bis 20: „Verdopple die 5 und den Rest einzeln. Rechne dann zusammen.“, „5 + 5 = 10 und 2 + 2 = 4.
10 + 4 = ?“, „7 + 7: 10 + 4 = 14“; bis 5 „Verdoppeln heißt: Die Zahl kommt noch einmal dazu.“, „4 + 4 = ?“, „4 + 4 = 8“.
Ab 100: „Verdopple Zehner und Einer einzeln. Rechne dann zusammen.“, „36 = 30 + 6. Das Doppelte: 60 + 12 = ?“,
„60 + 12 = 72“. Halbieren: „Zerlege in gerade Zehner und den Rest. Halbiere beide Teile.“, „74 = 60 + 14. Die Hälfte:
30 + 7 = ?“, „Die Hälfte von 74: 30 + 7 = 37“; bis 10 „Halbieren heißt: in zwei gleich große Teile teilen.“, „Lege 8
in zwei gleich lange Reihen. Wie viele sind in einer Reihe?“, „4 + 4 = 8. Die Hälfte von 8 ist 4.“.

**Denkfehler** (Hilfe 1 sagt den passenden Hinweis):

| Denkfehler | Beispiel | Falle | Ursache |
| --- | --- | --- | --- |
| Ziffern einzeln verdoppelt, Übertrag vergessen | 36 → 62 · 270 → 440 | ja, jede Verdopplung ab Stufe 2 | `uebertrag` |
| nur eine Stelle verdoppelt | 36 → 66 oder 42 | ja, ab Stufe 2 | nur hier |
| nebeneinander geschrieben | 36 → 612 | nein, liegt über dem Zahlenraum | nur hier |
| ungerade Zehner oder Hunderter einzeln halbiert | 70 → 30 oder 40 · 74 → 32 · 540 → 220 | ja, jede Halbierung ab Stufe 2 | nur hier |
| verwechselt | 14 halbiert → 28 · 36 verdoppelt → 18 | nein | nur hier |
| eins daneben (bis 20) | 7 → 13 | nein | `um_eins` |

`test/verdoppeln.test.mjs` prüft die Einzelfälle, `npm run verdoppeln` zeigt je Stufe Beispiele, einen Stapel und
die Hilfen.

### Siebter und achter Knoten: Kleines Einmaleins, Geteilt und Rest

Beide Knoten sind in `src/knoten/einmaleins.mjs` und `src/knoten/teilen.mjs` gebaut (Entscheidung 90). Das Einmaleins
braucht Plus und Minus S3 und Zahlen S3, Geteilt und Rest baut auf dem Einmaleins auf (S2 für S1, S4 für S2). Die Zeile
ist immer a · b = ☐ oder n : d = ☐, mit Rest n : d = ☐ R ☐ (zwei Felder, Zeichen `zeichen.rest`). Wie im Schulbuch
heißt 3 · 4 dreimal die 4: im Punktefeld 3 Reihen zu je 4 Punkten.

| Art | Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Bild | Beispiel |
| --- | --- | --- | --- | --- | --- | --- |
| Einmaleins | S1 (K2) Grundvorstellung | punktefeld | 2 bis 5 Reihen zu 2 bis 9 | in Schritten zählen: 3, 6, 9, 12 | Punktefeld in der Frage | 2 · 3 |
| | | plus | ebenso | 4 · 3 = 3 + 3 + 3 + 3 | Punktefeld als Hilfe | 3 · 2 |
| | S2 (K2) Kernaufgaben | kern | mal 1, 2, 5, 10, Kernzahl vorn | 2 · 7 = 7 + 7 · 5 · 7 die Hälfte von 70 · 10 · 7 = 7Z | Punktefeld als Hilfe | 2 · 3 |
| | | tausch | 3, 4, 6 bis 9 mal 2, 5, 10 | 7 · 5 = 5 · 7 | Punktefeld als Hilfe | 3 · 2 |
| | S3 (K2) abgeleitete Reihen | nachbar | mal 3, 6, 9 | 6 · 7 = 5 · 7 + 7 · 9 · 7 = 10 · 7 − 7 | Punktefeld, Lücke nach 5 Reihen | 3 · 3 |
| | | zwei | mal 4, 7, 8 | 4 · 6 = 12 + 12 · 7 · 8 = 40 + 16 · 8 · 7 = 70 − 14 | Punktefeld | 4 · 3 |
| | S4 (K2) auswendig | mal | beide Zahlen 3 bis 9, verschieden | wie S3 | Punktefeld | keins (auswendig) |
| | | quadrat | 2 · 2 bis 10 · 10 | wie S3 | Punktefeld | keins (auswendig) |
| Geteilt und Rest | S1 (K2) Aufteilen, Umkehraufgabe | aufteilen | durch 2, 5, 10 | Reihen zu je d zählen | Punktefeld in der Frage | 10 : 5 |
| | | umkehr | durch 2, 5, 10 | Welche Zahl mal 5 ergibt 20? | Punktefeld als Hilfe | 6 : 2 |
| | S2 (K3) Umkehraufgaben auswendig | kern, abgeleitet | durch 2, 5, 10 und durch 3, 4, 6 bis 9 | über die Malaufgabe, ohne Hilfe 1 | Punktefeld als Hilfe | keins (auswendig) |
| | S3 (K3) Division mit Rest | rest | durch 3 bis 9, Rest 1 bis d − 1 | 6 · 7 = 42 passt, 7 · 7 = 49 zu viel, 45 − 42 = 3 | keins | 7 : 3 |
| | S4 (K4) große Zahlen im Kopf | nullen | 3500 : 7, 45 000 : 9 | 35 : 7 = 5, Nullen anhängen | keins | 1200 : 3 |
| | | zerlegen | 4800 : 4 | 4000 : 4 + 800 : 4 | keins | 2400 : 2 |

Nie die Aufgabe, deren Ergebnis schon in Hilfe 1 stünde: kein 25 : 5 und kein 7 · 7 mit 7 im Weg. Ab Einmaleins S3
liegt keine 2, 5 oder 10 in der Aufgabe, sonst wäre es durch Tauschen eine Kernaufgabe.

**Denkfehler:** beim Einmaleins plus statt mal (3 · 4 → 7), eine Reihe daneben (6 · 7 → 35 oder 49, Falle ab S3) und auf
S1 eins daneben (`um_eins`); beim Teilen mal oder minus statt geteilt (20 : 5 → 100 oder 15), der Rest zu groß
(45 : 7 → 5 R 10, Falle auf S3) und eine Null vergessen oder zu viel (3500 : 7 → 50, Ursache `null_platzhalter`, Falle
auf S4).

`test/einmaleins.test.mjs` prüft die Einzelfälle beider Knoten, `npm run einmaleins` und `npm run teilen` zeigen je
Stufe Beispiele, einen Stapel und die Hilfen.

Kein Beispiel bei Einmaleins S4 und Geteilt S2 (beide „auswendig“, Entscheidung 94).

### Neunter Knoten: Zehner- und großes Einmaleins

Gebaut in `src/knoten/grosseseins.mjs` (Entscheidung 92). Braucht Kleines Einmaleins S4, Zahlen S4 und Geteilt S1.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Bild | Beispiel |
| --- | --- | --- | --- | --- | --- |
| S1 (K3) mal und durch 10, 100, Zehnerzahlen | mal_zehn | 34 · 10, 7 · 100 | jede Ziffer rückt nach links | leere Tafel T H Z E als Hilfe | 12 · 10 |
| | durch_zehn | 340 : 10, 700 : 100 | jede Ziffer rückt nach rechts | leere Tafel als Hilfe | 120 : 10 |
| | zehner | 3 · 40, 40 · 3 | 3 · 4 = 12, mal 10 | keins | 2 · 30 |
| S2 (K3) bis 200 | zerlegen | 13 · 7 | 10 · 7 + 3 · 7 | keins | 12 · 3 |
| | tausch | 7 · 13 | tauschen, dann zerlegen | keins | 3 · 12 |
| S3 (K4) große Zahlen | mal | 40 · 300 | ohne Nullen rechnen, Nullen anhängen | keins | 20 · 300 |
| | geteilt | 2400 : 40 | gleich viele Nullen streichen | keins | 600 : 20 |

**Denkfehler:** eine Null zu viel oder zu wenig (Ursache `null_platzhalter`), auf S2 Einer oder Zehner nicht mal
genommen (13 · 7 → 73 oder 31).

### Zehnter Knoten: Halbschriftlich rechnen

Gebaut in `src/knoten/halbschriftlich.mjs` (Entscheidung 93). Braucht Plus und Minus S5 und S6, Kleines Einmaleins S4,
Zehner-Einmaleins S1 und Zahlen S6. Die Zeile ist a ± b = ☐, a · b = ☐ oder a : b = ☐; die Hilfen schreiben die Schritte.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Bild | Beispiel |
| --- | --- | --- | --- | --- | --- |
| S1 (K2) bis 100 | plus, minus | ZE ± ZE mit Übergang | 47 + 30 = 77, 77 + 8 = 85 | Sprungstrich als Hilfe | 25 + 17, 42 − 15 |
| | hilfsaufgabe | b endet auf 8 oder 9 | 47 + 29 = 47 + 30 − 1 | Sprungstrich als Hilfe | 35 + 19 |
| S2 (K3) bis 1000 | plus, minus | HZE ± HZE mit Übergang | erst H, dann Z, dann E | Sprungstrich als Hilfe | 245 + 127, 432 − 115 |
| | hilfsaufgabe | b = 99, 98, 199 … | 345 + 199 = 345 + 200 − 1 | Sprungstrich als Hilfe | 345 + 199 |
| S3 (K3) Mal und Geteilt | mal | 7 · 34 | 7 · 30 + 7 · 4 | keins | 3 · 24 |
| | geteilt | 96 : 4 | 80 : 4 + 16 : 4 | keins | 48 : 4 |
| S4 (K4) große Zahlen | plus, minus | 3450 + 2780 | erst die Tausender, dann der Rest | keins | 2500 + 1700, 4200 − 1500 |
| | mal | 6 · 1300 | 6 · 1000 + 6 · 300 | keins | 3 · 1200 |

Nie eine Aufgabe, deren Ergebnis schon in Hilfe 1 stünde (12 · 6 = 72 mit 72 = 60 + 12 im Weg).

**Denkfehler:** Übertrag vergessen (47 + 38 → 75, Ursache `uebertrag`), kleinere von größerer Ziffer (83 − 47 → 44,
`kleiner_von_groesser`), falsche Richtung beim Ausgleichen (47 + 29 → 78, `ausgleich_richtung`), beim Mal die Einer
nicht mal genommen (7 · 34 → 214), beim Geteilt einen Teil vergessen (96 : 4 → 20).

`test/zahlknoten.test.mjs` prüft die Einzelfälle beider Knoten, `npm run grosseseins` und `npm run halbschriftlich`
zeigen je Stufe Beispiele, einen Stapel und die Hilfen.

### Elfter Knoten: Rechengesetze und geschickt rechnen

Gebaut in `src/knoten/rechengesetze.mjs` (Entscheidung 95). Braucht Kleines Einmaleins S4 und Plus und Minus S5, für S2
und S3 das Zehner-Einmaleins. Anweisung immer „Rechne geschickt.“, kein Bild.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K3) Vertauschen und Verbinden | verbinden_plus | 27 + 38 + 13, Partner außen, bis 200 | 27 + 13 = 40, 40 + 38 | 17 + 25 + 13 |
| | verbinden_mal | 2 · 9 · 5, 4 · 7 · 25 | 2 · 5 = 10, 10 · 9 | 2 · 7 · 5 |
| S2 (K3) Verteilen, Malkreuz | verteilen | 8 · 19, 3 · 38 | 8 · 20 − 8 | 3 · 19 |
| | malkreuz | 11 bis 19 mal 11 bis 19 | 100 + 40 + 30 + 12 | 11 · 12 |
| S3 (K4) geschickt rechnen | konstanz | 402 − 198, 8625 − 3997 | 404 − 200 | 403 − 198 |
| | gegensinnig | 5 · 48, 25 · 36, 50 · 14 | 10 · 24 | 5 · 14 |

### Zwölfter Knoten: Runden und Überschlagen

Gebaut in `src/knoten/runden.mjs` (Entscheidung 96). Braucht Zahlen S4, für S2 Plus und Minus S6, für S3 Zahlen S6 und
das Zehner-Einmaleins S3. Die Zeile endet mit ≈ ☐, kein Bild.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K3) auf Zehner und Hunderter | zehner | 101 bis 999 | 347 liegt zwischen 340 und 350, Einer 7 | 127 ≈ 130 |
| | hunderter | 101 bis 999 | zwischen 300 und 400, Zehner 4 | 270 ≈ 300 |
| S2 (K3) Überschlag Plus und Minus | plus, minus | dreistellig | 387 ≈ 400, 412 ≈ 400, 400 + 400 | 198 + 304, 512 − 196 |
| S3 (K4) große Zahlen, Mal, Geteilt | gross | 1001 bis 99 999 auf Tausender | wie S1 | 4600 ≈ 5000 |
| | mal | 3 bis 9 mal dreistellig | 7 · 400 | 3 · 198 |
| | geteilt | in der Nähe eines Vielfachen von d · 100 | 2800 : 7 | 610 : 3 |
| | stimmt | „Kann das stimmen?“ mit Ja und Nein (Entscheidung 107) | Überschlag wie bei mal | 3 · 198 = 5940: nein |

### Dreizehnter Knoten: Gerade, ungerade, Teiler

Gebaut in `src/knoten/teilbarkeit.mjs` (Entscheidung 97). Braucht Verdoppeln S1, für S2 Zahlen S3, für S3 Kleines
Einmaleins S4 und Zahlen S4. Die Zeile ist n → ☐, bei den Zweierschritten 4, 6, 8, ☐. Kein Bild.

| Stufe (Klasse) | Variante | Aufgaben | Rechenweg | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K1) bis 20 | gerade, ungerade | nach 1 bis 18 | Endziffer 0, 2, 4, 6, 8 oder 1, 3, 5, 7, 9 | 3 → 4, 2 → 3 |
| | zweier | ab 1 bis 12 | 6 + 2 | 2, 4, 6, 8 |
| S2 (K2) bis 100 | gerade, ungerade | nach 21 bis 97 | wie S1 | 23 → 24, 30 → 31 |
| | quadrat | nach 5 bis 99 | 5 · 5 = 25, 6 · 6 = 36 | 10 → 16 |
| S3 (K3) Teiler, Vielfache | vielfaches | Vielfache von 3 bis 9 nach 20 bis 90 | 6 · 6 = 36, 7 · 6 = 42 | Vielfaches von 3 nach 10 |
| | quersumme | dreistellig | 3 + 4 + 5 | 123 → 6 |
| | teiler | 6 bis 60 mit mindestens 4 Teilern | 1 · 12, 2 · 6, 3 · 4 | 6 → 4 |

### Vierzehnter und fünfzehnter Knoten: Schriftlich addieren und subtrahieren

Beide in `src/knoten/schriftlich.mjs` (Entscheidung 98). Plus braucht Halbschriftlich S2 und Zahlen S4, Minus
ebenso. Die Aufgabe steht im Bild `schriftlich` untereinander, das Ergebnis kommt ins Feld der Rechenzeile.

| Art | Stufe (Klasse) | Aufgaben | Hilfe 2 | Beispiel |
| --- | --- | --- | --- | --- |
| Plus | S1 (K3) ohne Übertrag | zwei dreistellige, keine Stelle über 9 | Einer: 1 + 5 = 6. Zehner: 3 + 4 = ? | 231 + 145 |
| | S2 (K3) mit Übertrag | zwei dreistellige, bis 999 | Einer: 7 + 5 = 12. Schreibe 2, merke 1. Zehner: 4 + 8 + 1 = ? | 247 + 135 |
| | S3 (K4) drei Zahlen | fünf- oder sechsstellig, vier-, dreistellig | ebenso mit drei Ziffern | 12 345 + 2345 + 345 |
| Minus | S1 (K3) ohne Entbündeln | dreistellig, oben überall mehr | Einer: 5 − 2 = 3. Zehner: 7 − 4 = ? | 375 − 142 |
| | S2 (K3) mit Entbündeln | dreistellig | Einer: 1 Zehner entbündeln, 12 − 7 = 5. Zehner: … | 352 − 127 |
| | S3 (K4) über Nullen | vier- bis sechsstellig, Null oben im Weg | ebenso | 4003 − 1251 |

### Sechzehnter und siebzehnter Knoten: Schriftlich multiplizieren und dividieren

Beide in `src/knoten/schriftlichmal.mjs` (Entscheidung 99). Mal braucht Zehner-Einmaleins S2 und Schriftlich addieren
S2, Geteilt braucht Schriftlich multiplizieren S1, Geteilt und Rest S3 und Schriftlich subtrahieren S2.

| Art | Stufe (Klasse) | Aufgaben | Hilfe 2 | Beispiel |
| --- | --- | --- | --- | --- |
| Mal | S1 (K4) mal einstellig | 123 bis 2999 mal 3 bis 9, zwei Überträge | 6 · 7 = 42. Schreibe 2, merke 4. 6 · 4 + 4 = ? | 123 · 4 |
| | S2 (K4) mal zweistellig | 102 bis 999 mal 21 bis 99 | 347 · 20 = 6940. 347 · 6 = 2082. 6940 + 2082 = ? | 123 · 23 |
| Geteilt | S1 (K4) ohne Rest | Ergebnis ab 100, durch 3 bis 9 | 8 : 4 = 2. Weiter: 5 : 4 = ? | 852 : 4 |
| | S2 (K4) mit Rest | ebenso, zwei Felder | ebenso | 853 : 4 |

### Achtzehnter Knoten: Zahlenstrahl

Gebaut in `src/knoten/zahlenstrahl.mjs` (Entscheidung 100), mit dem Bild `zahlenstrahl`. Jede Stufe braucht die
passende Stufe von Zahlen darstellen und ordnen.

| Stufe (Klasse) | Varianten: Schritt | beschriftet | Beispiel |
| --- | --- | --- | --- |
| S1 (K1) bis 20 | einer: 1 | 0, 10, 20 | Pfeil auf 3 |
| S2 (K2) bis 100 | einer: 1, zweier: 2, fuenfer: 5 | jeder 10. Strich | 32, 4, 5 |
| S3 (K3) bis 1000 | zehner: 10, ungewohnt: 20, 25 oder 50 | jeder 10., 5. oder 4. Strich | 20, 50 |
| S4 (K4) bis 10 000 | hunderter: 100, ungewohnt: 200, 250 oder 500 | ebenso | 200, 500 |
| S5 (K4) bis 1 000 000 | zehntausender: 10 000, ungewohnt: 20 000, 25 000 oder 50 000 | ebenso | 20 000, 50 000 |

### Neunzehnter Knoten: Zahlenmauern

Gebaut in `src/knoten/mauern.mjs` (Entscheidung 101), mit dem Bild `mauer`. Braucht Plus und Minus S2.

| Stufe (Klasse) | Varianten | Mauer | Rechenweg | Beispiel |
| --- | --- | --- | --- | --- |
| S1 (K1) bis 20 | oben, unten | drei Steine unten, alles zu sehen außer der Lücke | 5 + 4; 5 − 2 | 2 3 1 |
| S2 (K2) bis 100 | oben, unten | ebenso | 35 + 25; 35 − 20 | 20 15 10 |
| S3 (K2) bis 100 | unten, mitte | mitte: untere Reihe versteckt | 31 − 15 | 5 10 6 |
| S4 (K3) bis 1000 | oben, unten | vier Steine unten; oben: nur die untere Reihe | Reihe für Reihe | 20 30 25 40 |

### Zwanzigster Knoten: Muster und Folgen

Gebaut in `src/knoten/muster.mjs` (Entscheidung 102). Die Folge steht auf Zahlkarten, die Päckchen im Bild
`paeckchen`. Braucht Plus und Minus S2 (S2), Zahlen S3, S4 und S6 (S3 bis S5).

| Stufe (Klasse) | Varianten | Aufgaben | Beispiel |
| --- | --- | --- | --- |
| S1 (K1) Muster fortsetzen | ab, abc, formen | 2, 5, 2, 5, 2 → 5; ● ▲ ● ▲ ● → ▲ mit Auswahl (Entscheidung 107) | 1, 2, 1, 2, 1 |
| S2 (K1) Päckchen bis 20 | plus, minus | a oder b ändert sich je Zeile um 1 oder 2 | 1 + 5, 2 + 5, 3 + 5, 4 + 5 |
| S3 (K2) Folgen bis 100 | plus, minus | Schritt 2 bis 10 | 2, 4, 6, 8, 10 |
| S4 (K3) Folgen bis 1000 | abwechselnd, wachsend | + 6, + 42 …; + 2, + 4, + 6 … | 10, 11, 21, 22, 32; 1, 2, 4, 7, 11 |
| S5 (K4) große Folgen | mal, gross | mal 2 oder 10; Schritt 250 bis 25 000 | 1, 10, 100 …; 1000, 1500 … |

### Einundzwanzigster bis sechsundzwanzigster Knoten: Größen

Gebaut in `src/knoten/groessen.mjs` (Entscheidung 103), alle sechs mit einer Maschine. Die Einheit steht in der
Rechenzeile, die Gewichte der Balkenwaage im Bild `waage`.

| Art | Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- | --- |
| Längen | S1 (K1) | plus, minus | 7 m − 4 m = ☐, bis 20, ohne Beispiel |
| | S2 (K2) | in_cm, gemischt, in_m | 3 m = ☐ cm; 1 m 25 cm = ☐ cm; 300 cm = ☐ m |
| | S3 (K3) | dm, km | 4 m = ☐ dm; 2 km 350 m = ☐ m |
| | S4 (K4) | mm, alle | 3 cm 4 mm = ☐ mm; 2 m = ☐ mm; 4000 m = ☐ km |
| Gewichte | S1 (K2) | waage | Balkenwaage: 5 + 3 = 2 + ☐ |
| | S2 (K3) | in_g, gemischt, in_kg | 2 kg = ☐ g; 1 kg 50 g = ☐ g |
| | S3 (K4) | in_kg, gemischt | 3 t = ☐ kg; 1 t 300 kg = ☐ kg |
| Hohlmaße | S1 (K4) | in_ml, fuellen | 2 l 500 ml = ☐ ml; 1 l : 250 ml = ☐ Gläser |
| | S2 (K4) | in_ml, bruch | 2 l 750 ml = ☐ ml; ¾ von 1 l = ☐ ml |
| Größen mit Komma | S1 (K4) | in_ct, in_euro | 3,45 € = ☐ ct; 345 ct = ☐ , ☐ € |
| | S2 (K4) | meter, kilogramm | 2,05 m = ☐ cm; 1,25 kg = ☐ g |
| Zeitspannen | S1 (K2) | dauer | von 8 Uhr bis 11 Uhr = ☐ h |
| | S2 (K3) | in_min, zerlegen | 1 h 20 min = ☐ min; 90 min = ☐ h ☐ min |
| | S3 (K4) | einheiten, mitternacht | 3 Tage = ☐ h; von 22 Uhr bis 3 Uhr = ☐ h |
| Brüche bei Größen | S1 (K3) | haelfte, viertel | ½ von 18 = ☐; ¾ von 20 = ☐ |
| | S2 (K4) | groessen | ¾ von 1 h = ☐ min, ebenso 1 kg, 1 m, 1 l |
| | S3 (K4) | vergleichen, zehntel, von_zahl | ¾ ☐ ⁷⁄₁₀ mit Auswahl < oder > (Entscheidung 104); ³⁄₁₀ von 1 m = ☐ cm; ³⁄₁₀ von 50 = ☐ |

### Siebenundzwanzigster und achtundzwanzigster Knoten: Geld und Uhr

Gebaut in `src/knoten/groessen.mjs` (Entscheidung 106), mit den Bildern `muenzen` und `uhr`.

| Art | Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- | --- |
| Geld | S1 (K1) | zaehlen, wechseln | Scheine und Münzen bis 20 € zählen; 10 = 5 + ☐ |
| | S2 (K2) | cent, euro_cent | Cent bis 100 zählen; ☐ € ☐ ct |
| | S3 (K2) | euro, cent | 20 € − 13 € = ☐; 100 ct − 65 ct = ☐ |
| | S4 (K3) | in_ct, gemischt, in_euro | 4 € = ☐ ct; 3 € 45 ct = ☐ ct; 700 ct = ☐ € |
| Uhr und Zeitpunkte | S1 (K1) | voll, spaeter | ☐ Uhr; 2 Stunden später: ☐ Uhr |
| | S2 (K2) | halb, viertel | ☐ : ☐ bei 3:30, 3:15, 3:45 |
| | S3 (K2) | fuenf, minute | ☐ : ☐ bei 7:20, 7:23 |

### Neunundzwanzigster und dreißigster Knoten: Daten und Kombinatorik

Gebaut in `src/knoten/daten.mjs` (Entscheidung 108), mit den Bildern `strichliste` und `saeulen`.

| Art | Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- | --- |
| Daten erfassen und darstellen | S1 (K1) | ablesen, unterschied | Strichliste bis 20: Äpfel = ☐; Äpfel − Birnen = ☐ |
| | S2 (K2) | ablesen, unterschied, summe | Säulen bis 100, Skala in Zehnern, Werte auf den Linien |
| | S3 (K3) | ablesen, unterschied, summe | auch zwischen den Linien (45) |
| | S4 (K4) | ablesen, unterschied, mal | Skala in Hundertern bis 1000; 800 : 400 = ☐ |
| Alle Möglichkeiten finden | S1 (K1) | paare, tuerme | 2 Hosen und 3 Pullis; Türme aus 2 Steinen |
| | S2 (K2) | reihe, tuerme, paare | 3 Kinder in einer Reihe; Türme aus 3 Steinen |
| | S3 (K3) | zahlen, drei, paare | Zahlen aus 1, 3, 5 mit und ohne Wiederholung; Hosen, Pullis und Mützen |
| | S4 (K4) | haende, sieger, reihe | 5 Kinder geben sich die Hand; Platz 1 und 2 |

### Einunddreißigster Knoten: Sachaufgaben

Gebaut in `src/knoten/sach.mjs` (Entscheidung 109). Die Geschichte steht in der Zeile, in Klasse 1 mit Zwanzigerfeld.

| Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- |
| S1 (K1) Rechengeschichten zu Bildern | dazu, weg | 5 Vögel sitzen im Baum. 2 fliegen weg. |
| S2 (K2) ein Schritt bis 100 | dazu, weg, mehr, weniger | Lea hat 41 Murmeln. Tom hat 11 weniger. |
| S3 (K2) mit Mal und Geteilt | mal, geteilt | 8 Teams mit je 9 Kindern; 4 Kinder teilen 20 Murmeln |
| S4 (K3) zwei Schritte, mit Größen | einkauf, seil | 5 Hefte zu je 5 €, bezahlt mit 50 €; 20 m Seil, 3 Stücke zu je 4 m |
| S5 (K4) mehrere Schritte, überflüssige Angaben | ausflug, ueberfluessig | 24 Kinder, 8 € Eintritt, Bus 120 €; Bus 5 Jahre alt, 40 Plätze |

### Zweiunddreißigster und dreiunddreißigster Knoten: Ebene Figuren, Umfang und Fläche

Gebaut in `src/knoten/geometrie.mjs` (Entscheidung 110), mit den Bildern `figuren`, `kaestchen` und `rechteck`.

| Knoten, Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- |
| Figuren S1 (K1) erkennen | dreiecke, vierecke, kreise | 6 bis 8 Figuren, eine Art zählen |
| Figuren S2 (K2) Ecken und Seiten | ecken, quadrate | Ecken eines Vielecks (3 bis 8); Quadrate zwischen Rechtecken |
| Figuren S3 (K3) Eigenschaften | rechte, parallel | rechte Winkel und Paare paralleler Seiten an gedrehten Figuren |
| Figuren S4 (K4) klassifizieren | benennen, zeichnen | Quadrat, Rechteck, Raute, Parallelogramm (Auswahl); Rechteck genau zeichnen (Zeichenfeld, Entscheidung 112) |
| Fläche S1 (K2) Einheitsquadrate | flaeche, umfang | 4 bis 12 Kästchen zählen; Kästchenseiten am Rand |
| Fläche S2 (K3) vergleichen | vergleich, flaeche | Rot minus Blau; 10 bis 18 Kästchen |
| Fläche S3 (K4) Rechtecke | umfang, flaeche | 2 bis 12 cm mal 2 bis 9 cm: 2 · (a + b) und a · b |

### Vierunddreißigster bis achtunddreißigster Knoten: Lage, Würfelbauwerke, Körper, Symmetrie, Vergrößern

Gebaut in `src/knoten/raum.mjs` (Entscheidung 111), mit den Bildern `kaestchen`, `wuerfel`, `koerper`, `figuren` und `rechteck`.

| Knoten, Stufe (Klasse) | Varianten | Aufgaben |
| --- | --- | --- |
| Lage S1 (K1) | richtung | Der Stern liegt ☐ vom Kreis (links, rechts, oben, unten) |
| Lage S2 (K2) | weg | ←↑↑ = ☐ (Form am Ziel wählen) |
| Lage S3 (K3) | karte | → ☐ ↓ ☐ von S nach Z |
| Lage S4 (K4) | drehen | ↑ ¼ Drehung nach rechts → ☐ |
| Würfelbau S1 (K1) | zaehlen | eine Reihe Türme, alle Würfel sichtbar |
| Würfelbau S2 (K2) | versteckt | zwei Reihen, hinten höher |
| Würfelbau S3 (K3) | plan, fehlt | Bauplan zusammenrechnen; fehlende Zahl bei bekannter Summe |
| Würfelbau S4 (K4) | vorne, oben, seite | Quadrate einer Ansicht |
| Körper S1 (K1) | nennen, rollen | Würfel oder Kugel; rollt der Körper? |
| Körper S2 (K2) | ecken, kanten, flaechen | Würfel und Quader: 8, 12, 6 |
| Körper S3 (K3) | rollen, eben, skizze | in einer Gruppe von 4 bis 6 Körpern zählen; Ansicht eines Quaders zeichnen (Entscheidung 113) |
| Körper S4 (K4) | nennen, pyramide, netz, netz_ergaenzen | Quader, Zylinder, Kegel, Pyramide; Pyramide 5, 8, 5; Würfelnetz ja oder nein; Netz um ein Kästchen ergänzen (Entscheidung 113) |
| Symmetrie S1 (K1) | falten | passt die Figur an der Achse aufeinander? |
| Symmetrie S2 (K2) | achsen, einzeichnen | Symmetrieachsen von Quadrat (4) bis Drachen (1) zählen; Achsen als Linie einzeichnen (Entscheidung 113) |
| Symmetrie S3 (K3) | ergaenzen, zeichnen | fehlende Kästchen des Spiegelbilds zählen; Spiegelbild einzeichnen (Entscheidung 112) |
| Symmetrie S4 (K4) | spalte | Spalte 1 → Spalte ☐ an der Achse |
| Vergrößern S1 (K4) | doppelt, halb, flaeche4, raster | Seiten doppelt und halb; Fläche bei doppelten Seiten; Figur doppelt so groß zeichnen (Entscheidung 112) |
| Vergrößern S2 (K4) | echt, plan | Maßstab 1 : 10 und 1 : 100 |

## Datenformat und Algorithmen

Der ganze Wald sind zwei Listen in `src/hamburg.mjs`. Die Arten tragen nur, was sie selbst sind; alle Abhängigkeiten stehen in den Kanten.

```js
const s = (klasse, text) => ({ klasse, text });
export const arten = {
  zahlen: { name: 'Zahlen darstellen und ordnen', leitidee: 'zahl', stufen: [
    s(1, 'bis 10: zählen, Mengen, Zahlbilder'),
    s(1, 'bis 20: Zehner und Einer, Vorgänger, Nachfolger, vergleichen'),
    // …
  ] },
  // …
};
// [von, vonStufe, nach, nachStufe]: „nach“ auf Stufe nachStufe öffnet sich erst, wenn „von“ auf vonStufe gekonnt ist.
// Die erste Kante auf Stufe 1 einer Art ist ihr Hauptvorgänger. Jede Kante sperrt.
export const kanten = [
  ['zahlen', 1, 'zerlegen', 1],
  ['zerlegen', 1, 'plusminus', 1],
  ['plusminus', 3, 'einmaleins', 1], ['zahlen', 3, 'einmaleins', 1],   // zwei Vorgänger, beide nötig
  ['platzhalter', 2, 'mauern', 3],                                     // nur eine höhere Stufe wartet
  // …
];
```

Die wichtigsten Funktionen:

- **vorgaenger()**: je Stufe ihre direkten Vorgänger, die Stufe darunter und jede Kante, die auf sie zeigt.
- **pruefen()**: sortiert alle Stufen topologisch (Kahn). Bleibt eine übrig, gibt es einen Kreis. Dazu: keine Kante auf eine Stufe, die es nicht gibt, und keine Voraussetzung aus einer späteren Klasse. Läuft als Test.
- **wurzeln()** und **sofort()**: Arten, auf die keine Kante zeigt, und Arten, deren erste Stufe nichts braucht. **hauptvorgaenger()** liefert den Wald zum Zeichnen.
- **front(stand, klasse)**: für jede Art die niedrigste nicht gekonnte Stufe, wenn alles gekonnt ist, worauf sie aufbaut, und neue Knoten höchstens eine Klasse voraus. Laufzeit linear in der Zahl der Kanten.
- **bewerteStation(antworten)** und **stufeGekonnt(stationen)**: Regel 2.

Der ganze Hamburger Wald mit allen 41 Arten, Kanten und diesen Funktionen liegt in `src/hamburg.mjs`; `test/wald.test.mjs` prüft ihn, und `beispiele/wald-zeigen.mjs` zeigt Wurzeln, Wald und Front. Für Rückschritt, Start und Wegweiser gibt es dort `pruefziele`, `zurueckstufen`, `hochstufen` und `richtklasse`. Was eine Station im Lernstand bewirkt, auch beim Rückschritt und bei der Nachprüfung, rechnet `lernstand` in `src/datenmodell.mjs` aus. `beispiele/kinder.mjs` spielt Beispielkinder durch, eines geht zurück und eines greift vor. Die Anpassung (Regel 9) rechnen `anpassung` und `denkfehler` in `src/datenmodell.mjs` aus den gespeicherten Antworten, mit den Ursachen aus `src/ursachen.mjs`; `station()` in `src/stationen.mjs` baut daraus den Stapel.

## Offene Fragen

- [x] Mehrere Vorgänger, nur UND, Rückschritt Schritt für Schritt, jede Kante sperrt, Stufen nach Bedarf: entschieden, siehe „Entscheidungen zum Graphen“.
- [ ] Klasse 4 im Einzelnen: Der Bildungsplan nennt dort nur Themen und Anforderungen. Die Stufen von schriftlich multiplizieren und dividieren, Brüchen und Maßstab sind ein Vorschlag und sollten mit einer Lehrkraft oder einem Hamburger Schulbuch abgeglichen werden.
- [x] Ob jede Kante gebraucht wird: geprüft am 17. Dezember 2026 (Entscheidung 89). 8 der 133 Kanten folgen schon aus anderen und bleiben bewusst stehen, weil sie den Rückschritt bestimmen.
