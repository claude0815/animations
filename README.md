# Animationen für den Informatikunterricht

Drei Schritt-für-Schritt-Animationen für Tafel und Beamer. Jede ist eine einzelne HTML-Datei mit eingebettetem CSS
und JavaScript, ohne Abhängigkeiten, ohne Anmeldung, ohne Speicherung auf dem Gerät.

| Ordner | Inhalt |
|---|---|
| `bluej-implementationsdiagramm/` | Vom Implementationsdiagramm zur Java-Klasse in BlueJ |
| `ean13-pruefziffer/` | Prüfziffer eines EAN-13-Strichcodes berechnen und prüfen |
| `qr-code-animation/` | Ein Wort binär codieren und im QR-Code platzieren |

`index.html` im Wurzelordner ist die Übersicht.

## Ansehen

Die `index.html` eines Ordners im Browser öffnen. Für die Links zwischen Übersicht und Animationen besser über einen
kleinen lokalen Server, zum Beispiel:

```bash
python3 -m http.server 8080
```

## Prüfen und veröffentlichen

```bash
node scripts/pruefen.mjs
```

prüft `noindex`, die Links zu Impressum, Datenschutz und Übersicht, Adressen fremder Server, Speicherzugriffe und
`robots.txt`. Der Workflow `.github/workflows/veroeffentlichen.yml` führt die Prüfung bei jedem Push und Pull Request
aus und veröffentlicht den Stand auf `main` per GitHub Actions auf GitHub Pages: nur die Übersicht, `robots.txt` und
die Ordner mit einer `index.html`.

## Neue Animation

Eigenen Ordner mit `index.html` anlegen, `noindex` in den `<head>`, die Fußzeile aus einer der vorhandenen Animationen
übernehmen und die Animation in die Übersicht eintragen. `node scripts/pruefen.mjs` meldet, was fehlt.

## Lizenz

MIT, siehe [`LICENSE`](LICENSE).
