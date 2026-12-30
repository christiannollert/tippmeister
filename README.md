# Tippmeister

### [▶ Tippmeister starten](https://christiannollert.github.io/tippmeister/)

Zehn-Finger-Blindtippen lernen wie im klassischen Schreibmaschinenkurs: erst die Tasten, dann Wörter, dann Sätze.

- läuft im Browser, ohne Installation und ohne Anmeldung
- keine Werbung, kein Tracking
- für echte Tastaturen mit deutscher Belegung (QWERTZ)

*English: a touch typing course for German keyboards. The interface and all exercises are in German.*

## Der Kurs

| Stufe | Lektionen | Inhalt |
|---|---|---|
| 1. Tasten | 14 | von F und J über die Grundreihe bis Ä, Ü und ß |
| 2. Wörter | 6 | kurze und längere Wörter, Großschreibung, Wortgruppen |
| 3. Einfache Sätze | 3 | mit Punkt, mit Komma, Sätze aus dem Alltag |
| 4. Schwierige Sätze | 7 | viele Umlaute, Fragen und Ausrufe, Ziffern, Satzzeichen, lange Sätze |

In jeder Lektion übst du zuerst mit Tastaturbild, das dir Taste und Finger zeigt. Danach tippst du blind. Ab 95 % Genauigkeit ist die Lektion bestanden und die nächste öffnet sich. Das Tempo wird angezeigt, entscheidet aber nicht.

Bei einem Fehler geht es erst mit der richtigen Taste weiter. Zurücklöschen ist nicht nötig.

## Was noch dabei ist

- **Einstufungstest:** Wer schon tippen kann, überspringt die Lektionen, die er nicht mehr braucht.
- **Überspringen:** Einzelne Lektionen lassen sich von Hand überspringen und später jederzeit nachholen.
- **Fehleranzeige:** zeigt die richtige Taste samt Finger und lässt sich oben rechts ausschalten.
- **Schwierige Tasten:** Aus deinen häufigsten Fehlgriffen entsteht eine eigene Übung.
- **Fortschritt:** bestandene Lektionen und die letzten zehn Blindläufe mit Genauigkeit und Tempo.
- **Spiel:** Buchstaben, Wörter und Sätze fallen von oben. Es kommt nur vor, was du schon gelernt hast.

## Tipps zum Üben

- Lieber jeden Tag zehn Minuten als einmal pro Woche eine Stunde.
- Finger auf die Grundstellung legen: links A S D F, rechts J K L Ö. Auf F und J fühlst du kleine Erhebungen.
- Nicht auf die Tastatur schauen, auch wenn es anfangs langsamer geht.

## Datenschutz

Fortschritt und Fehlerdaten bleiben im Browser auf deinem Gerät und werden nicht übertragen. Ein anderer Browser oder ein anderes Gerät beginnt deshalb von vorn. Wer die Browserdaten löscht, löscht auch den Fortschritt.

## Ohne Internet nutzen

Über „Code“ und „Download ZIP“ herunterladen, entpacken und `index.html` doppelklicken. Diese Fassung hat ihren eigenen Fortschritt.

## Für Entwickler

Reines HTML, CSS und JavaScript ohne Abhängigkeiten und ohne Bauschritt.

| Datei | Inhalt |
|---|---|
| `texte.js` | Hauptwörter, Wortgruppen und Sätze. Neue Texte hier ergänzen. |
| `kurs.js` | Lektionen, Übungstexte, Auswertung und Fortschritt, ohne Zugriff auf die Seite |
| `app.js`, `index.html`, `style.css` | Oberfläche des Kurses |
| `spiel.html` | das Spiel |
| `tests/` | Tests, starten mit `npm test` (Node.js nötig) |

Die Skripte sind absichtlich keine ES-Module, denn Browser laden Module nicht aus lokal geöffneten Dateien. Die `id` einer Lektion nicht ändern, daran hängt der gespeicherte Fortschritt.

Nach einer Neuerung den Text von `NEUIGKEIT` in `kurs.js` ersetzen und `nr` um 1 erhöhen. Wer schon geübt hat, sieht ihn dann einmal auf der Startseite.
