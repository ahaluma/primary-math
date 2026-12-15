# Mehrsprachigkeit

Stand: 15. Dezember 2026. Ein Entwurf für das Design, damit alles Neue gleich mehrsprachig gebaut wird.
Übersetzungen gibt es noch keine, die erste Sprache ist Deutsch. Danach kommen **Englisch (`en`)** und
**Nepali (`ne`)**.
Die Grundlage steht in `src/sprache/`: `index.mjs` mit `sage` und `meldung`, der deutsche Katalog `de.mjs`.

## Grundsätze

1. **Module liefern keine Sätze, sondern Meldungen.** Eine Meldung ist `{ id, werte }`, zum Beispiel
   `{ id: 'zahlen.weg.menge.1', werte: { … } }`. Das gilt für Anweisungen, Hilfen und Rechenwege,
   Hinweise zu Denkfehlern, Beispiele und Kürzel wie Z, E, H (im Englischen T, O, H).
2. **Ein Katalog je Sprache:** `src/sprache/de.mjs`, später `en.mjs` und `ne.mjs`. Er ordnet jeder id eine
   Funktion zu, die aus den Werten den Text macht.
3. **Eine gemeinsame Funktion `sage(meldung, sprache)`** in `src/sprache/index.mjs`. Fehlt eine id in einer Sprache,
   kommt der deutsche Text. Ein Test prüft, dass es jede id im deutschen Katalog gibt.
4. **Zahlen, Mehrzahl und Zeichen schreibt der Katalog.** Tausendertrennung und Dezimalzeichen über
   `Intl.NumberFormat`, Mehrzahl schreibt der deutsche Katalog
   bisher von Hand (1 Punkt, 2 Punkte); `Intl.PluralRules` kommt mit der zweiten Sprache. Auch Rechenzeichen kommen aus dem Katalog: Die Module
   liefern nur eine Kennung wie `plus`, `minus`, `mal`, `geteilt`, der Katalog macht daraus `·` oder `×`, `:` oder `÷`.
5. **Sprachgebundene Aufgaben** wie „Zahlwort als Zahl schreiben“ brauchen je Sprache eine eigene
   Zahlwort-Funktion im Katalog.
6. **Gespeichert werden nie Texte**, nur ids und Werte. Ein Speicherstand bleibt so in jeder Sprache gültig.
7. **Sprach-Codes nach BCP 47**, also `de`, `en`, `ne`.

## Wer welche Sprache sieht

- **Kind:** die Sprache aus seinem Profil (geplantes Feld `sprache`, Standard `de`). Das Vorlesen in Klasse 1
  nutzt dieselbe Sprache. Jeder Katalog kann eine Vorlese-Fassung `vorlesen(text)` haben, die Zeichen und
  Stellenkürzel als Wörter spricht (deutsch: „5 + 1 = ?“ → „5 plus 1 gleich wie viel?“, „1Z“ → „1 Zehner“).
- **Elternseite und Bericht:** die Sprache des Geräts, umstellbar auf der Elternseite. Eltern und Kind können so
  verschiedene Sprachen haben.

## Nepali: zurückgestellt

Nepali kommt nach Deutsch und Englisch (Entscheidung 59). Bis Deutsch und Englisch gut spielbar sind, gibt es
dafür keinen eigenen Code: Der Prüfer nimmt nur die Ziffern 0 bis 9. Gebaut wird jetzt nur, was jede Sprache
braucht, also Meldungen und Kataloge. Notiert für später, geprüft mit `Intl` in Node.js 22:

- **Ziffern:** `Intl.NumberFormat('ne')` schreibt Devanagari-Ziffern (१२,३४,५६७). Der Prüfer muss sie dann wie 0–9
  annehmen. Ob das Kind Devanagari- oder lateinische Ziffern sieht, wird eine Einstellung der Sprache.
- **Gruppierung** nach Lakh und Crore (`12,34,567`). Die Stellenwerttafel bleibt in Einern, Zehnern, Hundertern.
- **Schrift:** Devanagari braucht eine eigene Schrift, die offline mitgeliefert wird.
- **Vorlesen:** Stimmen für Nepali fehlen auf vielen Geräten.
- **Zahlwörter** bis 100 sind unregelmäßig und stehen im Katalog als Liste.

## Was Deutsch bleibt

- Kennungen im Code, Kommentare und die Dokumentation bleiben Deutsch (siehe `CLAUDE.md`).
- Der Lehrplan folgt dem Hamburger Bildungsplan. Eine andere Sprache übersetzt die Texte, nicht den Lehrplan.

## Später zu beachten

- **Darstellung:** Längere Wörter in anderen Sprachen dürfen die Regeln aus „Darstellung einer Frage“ nicht
  brechen. `pruefeDarstellung` prüft die Länge der Anweisung je Sprache, sobald es eine zweite gibt.
- **Schrift von rechts nach links** (etwa Arabisch): Die Oberfläche nutzt von Anfang an logische Richtungen
  (Anfang und Ende statt links und rechts). Die Rechenzeile selbst bleibt von links nach rechts.
- **Schreibweisen im Unterricht** unterscheiden sich je Land, etwa beim schriftlichen Rechnen. Das gehört zum
  Katalog oder später zu einer eigenen Einstellung, nicht in die Module.
