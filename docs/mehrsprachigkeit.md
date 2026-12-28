# Mehrsprachigkeit

Stand: 26. Dezember 2026. Das Spiel gibt es auf **Deutsch (`de`)**, **Englisch (`en`)** (Entscheidung 118) und
**Nepali (`ne`)** (Entscheidung 120).
Alles dazu steht in `src/sprache/`: `index.mjs` mit `sage` und `meldung`, die Kataloge `de.mjs`, `en.mjs` und `ne.mjs`.

**Ziel (Entscheidung 121):** Die Ansicht des Kindes kommt künftig ohne Wörter aus, siehe [konzept.md](konzept.md). Die
Kataloge braucht dann nur noch die Elternseite. Bis dahin gilt alles hier unverändert.

## Grundsätze

1. **Module liefern keine Sätze, sondern Meldungen.** Eine Meldung ist `{ id, werte }`, zum Beispiel
   `{ id: 'zahlen.weg.menge.1', werte: { … } }`. Das gilt für Anweisungen, Hilfen und Rechenwege,
   Hinweise zu Denkfehlern, Beispiele und Kürzel wie Z, E, H (im Englischen T, O, H).
2. **Ein Katalog je Sprache:** `src/sprache/de.mjs`, `en.mjs` und `ne.mjs`. Er ordnet jeder id eine
   Funktion zu, die aus den Werten den Text macht.
3. **Eine gemeinsame Funktion `sage(meldung, sprache)`** in `src/sprache/index.mjs`. Fehlt eine id in einer Sprache,
   kommt der deutsche Text. Tests prüfen, dass es jede id in jedem
   Katalog gibt und dass auf Englisch und Nepali keine Aufgabe fremde Wörter zeigt.
4. **Zahlen, Mehrzahl und Zeichen schreibt der Katalog.** Tausendertrennung und Dezimalzeichen über
   `Intl.NumberFormat`, Mehrzahl schreibt jeder Katalog
   von Hand (1 Punkt, 2 Punkte). Auch Rechenzeichen kommen aus dem Katalog: Die Module
   liefern nur eine Kennung wie `plus`, `minus`, `mal`, `geteilt`, der Katalog macht daraus `·` oder `×`, `:` oder `÷`.
5. **Sprachgebundene Aufgaben** wie „Zahlwort als Zahl schreiben“ brauchen je Sprache eine eigene
   Zahlwort-Funktion im Katalog.
6. **Gespeichert werden nie Texte**, nur ids und Werte. Ein Speicherstand bleibt so in jeder Sprache gültig.
7. **Sprach-Codes nach BCP 47**, also `de`, `en`, `ne`.

## Wer welche Sprache sieht

- **Kind:** die Sprache aus seinem Profil (Feld `sprache`), sonst die des Geräts. Das Vorlesen in Klasse 1
  nutzt dieselbe Sprache. Jeder Katalog kann eine Vorlese-Fassung `vorlesen(text)` haben, die Zeichen und
  Stellenkürzel als Wörter spricht (deutsch: „5 + 1 = ?“ → „5 plus 1 gleich wie viel?“, „1Z“ → „1 Zehner“).
- **Startseite, Elternseite und Bericht:** die Sprache des Geräts, umstellbar auf der Startseite und der Elternseite.
  Eltern und Kind können so verschiedene Sprachen haben.
- **Welche Sprache das Gerät hat** (`geraeteSprache` in `app/speicher.mjs`): die gewählte (Schlüssel
  `primary-math-sprache`). Beim ersten Start Deutsch, wenn schon Kinder da sind, sonst die erste Sprache des Browsers,
  die es gibt, sonst Deutsch. `?lang=en` in der Adresse wählt Englisch, `?lang=ne` Nepali.

## Englisch

Der Katalog ist frei geschrieben, nicht Satz für Satz übersetzt (Entscheidung 118):

- **Ton:** kurze Sätze, wie man sie Kindern auf Englisch sagt. Britische Schreibweise (maths, colour, metre).
- **Zahlen und Zeichen:** `12,500`, `2.05`, `×`, `÷`. Zeiten im 24-Stunden-Format, Euro und Cent bleiben.
- **Stellen:** O, T, H, Th, TTh, HTh in Tafel und Rechenzeile, in Hilfen als Wort („4 tens“).
- **Klasse** heißt „Grade“, **Station** „round“, **Stufe** „Level“. **Noten** sind A bis F mit denselben Grenzen.
- **Reine Rechnungen** ohne Wörter kommen aus dem deutschen Katalog und werden nur umgeschrieben (`NUR_RECHNUNG`).

## Nepali

Auch dieser Katalog ist frei geschrieben (Entscheidung 120):

- **Ton:** Das Kind wird mit „तिमी“ angesprochen (गन, लेख, जोड), die Eltern mit „तपाईं“. In den Geschichten kommen
  Selroti, Momo mit Achar, Murmeln und ein Doko vor, die Kinder heißen Asha, Roshan, Bikash und Mina.
- **Fachwörter** wie in nepalischen Schulbüchern: हातलागी (Übertrag), सापटी (Entbündeln), शेष (Rest), गुणन तालिका,
  शून्यान्त (Runden), घन, षड्मुखा, बेलना, सोली.
- **Ziffern:** 0 bis 9, wie das Kind sie in der Schule in Hamburg schreibt. Devanagari-Ziffern (०–९) gibt es noch nicht.
- **Gruppierung** nach Lakh: `3,45,678` und `10,00,000`, über `Intl.NumberFormat('en-IN')`. So passt die Schreibweise
  zum Zahlwort (तीन लाख पैँतालीस हजार …). In der Tafel heißt HT लाख und M दश लाख.
- **Zahlwörter** bis 99 sind unregelmäßig und stehen als Liste im Katalog.
- **Wortstellung:** Das Verb steht am Ende. `pruefeDarstellung` sucht es deshalb dort (`verbAmEnde`). `ordne(zeile)` im
  Katalog stellt die Rechenzeile um, wo es nötig ist: „20 kg को ½“ statt „½ von 20 kg“.
- **Länge:** Vokalzeichen sitzen am Buchstaben und zählen bei der Grenze von 90 Zeichen nicht mit.
- **Schrift:** die des Geräts. Android, iOS, Windows und macOS bringen Devanagari mit, auch offline.
- **Vorlesen:** Hat das Gerät keine Stimme für Nepali, liest eine für Hindi vor (`stimmen` im Katalog). Fehlt auch die,
  bleibt es dem Browser überlassen, ob er etwas vorliest.
- **Einheiten:** m, kg, l bleiben wie auf Deutsch, Zeiten stehen als Wort (घण्टा, मिनेट). Euro, Cent und die Noten A bis F
  wie im Englischen.

## Was Deutsch bleibt

- Kennungen im Code, Kommentare und die Dokumentation bleiben Deutsch (siehe `CLAUDE.md`).
- Der Lehrplan folgt dem Hamburger Bildungsplan. Eine andere Sprache übersetzt die Texte, nicht den Lehrplan.

## Später zu beachten

- **Darstellung:** Längere Wörter in anderen Sprachen dürfen die Regeln aus „Darstellung einer Frage“ nicht
  brechen. `pruefeDarstellung` prüft die Länge der Anweisung je Sprache.
- **Schrift von rechts nach links** (etwa Arabisch): Die Oberfläche nutzt von Anfang an logische Richtungen
  (Anfang und Ende statt links und rechts). Die Rechenzeile selbst bleibt von links nach rechts.
- **Schreibweisen im Unterricht** unterscheiden sich je Land, etwa beim schriftlichen Rechnen. Das gehört zum
  Katalog oder später zu einer eigenen Einstellung, nicht in die Module.
