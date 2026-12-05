# Porträt für den Hero

Bereitet ein Foto für den Hero der Startseite vor (`src/components/Hero.astro`):

- stellt die Person frei,
- bereinigt die Ränder,
- schätzt eine Tiefenkarte, aus der der Hero das Licht berechnet.

Das Werkzeug läuft nur lokal. Es gehört nicht zur Website und kommt nicht ins Image.

## Einrichten

```sh
cd tools/portrait
npm install
```

Der erste Lauf lädt zwei Modelle von Hugging Face herunter, zusammen rund 120 MB:

- MODNet zum Freistellen,
- Depth Anything V2 small für die Tiefe.

Sie landen in `node_modules`.

## Das Foto

- in Farbe, denn die Farbe zeigt sich unter der Linse
- frontal, Kopf und Schultern, ruhiger Hintergrund
- hochkant 2:3, mindestens 1200 px breit
- der Kopf etwa im oberen Drittel, über dem Scheitel etwas Luft

Passt der Ausschnitt nicht, schneidet `--crop` zu.

## Aufruf

```sh
npm run portrait -- pfad/zum/foto.jpg --crop 200,180,1600,2400
```

| Option | Standard | Bedeutung |
| --- | --- | --- |
| `--crop links,oben,breite,höhe` | kein Zuschnitt | Ausschnitt in Pixeln des Originals |
| `--width` | `1200` | Breite des Ergebnisses |
| `--erode` | `0.15` | zieht die Maske enger, gegen helle Säume |
| `--out` | `out` | Zielordner, nicht im Repo |

Im Zielordner liegen danach:

- `portrait.webp`: das freigestellte Foto
- `portrait-depth.png`: die Tiefe
- `check.png`: das Foto auf dem Grund des Heros mit Linien alle 5 %, daneben Maske und Tiefe
- Zwischenstände der einzelnen Schritte

Die Ausgabe schlägt außerdem Werte für `crown` und `center` vor.

## Einsetzen

1. `check.png` ansehen: Liegt die Maske sauber an Haaren, Ohren und Schultern an?
2. `portrait.webp` und `portrait-depth.png` nach `src/assets/hero/` kopieren und die alten Dateien überschreiben.
3. In `Hero.astro` die Werte eintragen. Alle sind Anteile des Fotos, gemessen von oben bzw. von links:
   - `crown`: Scheitel, aus der Ausgabe
   - `center`: Kopfmitte, aus der Ausgabe
   - `eyes`: Höhe der Augen, an den Linien in `check.png` ablesen
   - `chin`: Höhe des Kinns, an den Linien in `check.png` ablesen
4. Im Dev-Server prüfen. `?t=end` zeigt den Endzustand, `?t=1.4` friert den Auftritt bei 1,4 s ein.
5. Den Fotonachweis im Kommentar oben in `Hero.astro` anpassen.

Das jetzige Porträt ist ein Platzhalter. Es entstand aus dem Original von Unsplash
(unsplash.com/photos/hr_feH2URs0, 2000 × 3000 px) mit
`npm run portrait -- foto.jpg --crop 200,180,1600,2400`. Die Werte in `Hero.astro` dazu:

| Wert | Zahl |
| --- | --- |
| `crown` | 0.072 |
| `eyes` | 0.309 |
| `chin` | 0.61 |
| `center` | 0.513 |
