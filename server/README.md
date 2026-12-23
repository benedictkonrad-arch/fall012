# Server für die Live-Übersicht

Ein kleiner Cloudflare Worker mit D1-Datenbank (Daten in der EU). Er nimmt den Spielfortschritt entgegen
und liefert ihn an die Lehrerseite `lehrer.html`. Das Spiel selbst bleibt auf GitHub Pages.

- `worker.js` – der Server (Schnittstellen stehen oben in der Datei)
- `schema.sql` – Tabellen
- `wrangler.toml` – Einstellungen (erlaubte Seiten, Aufbewahrungsdauer, Datenbank)
- `DATENSCHUTZ.md` – Beschreibung für Schulleitung und Datenschutzbeauftragte

## Einmalig einrichten

Voraussetzung: kostenloses Cloudflare-Konto, Node.js, `npm install wrangler` (hier: `C:\Users\…\Tools\wrangler`).
Alle Befehle im Ordner `server/`:

```
wrangler login                                   # Browser öffnet sich, bei Cloudflare auf "Allow" klicken
wrangler d1 create fall012 --jurisdiction eu     # gibt eine database_id aus -> in wrangler.toml eintragen
wrangler d1 execute fall012 --remote --file schema.sql
wrangler deploy                                  # gibt die Adresse aus, z. B. https://fall012.NAME.workers.dev
wrangler secret put LEHRER_SCHLUESSEL            # eigenen Lehrerschlüssel eintippen (mind. 12 Zeichen)
```

Meldet `wrangler` `UNABLE_TO_VERIFY_LEAF_SIGNATURE` (Netz prüft verschlüsselte Verbindungen mit eigenem Zertifikat),
mit `node --use-system-ca …\wrangler\bin\wrangler.js <befehl>` starten: Node nutzt dann die Zertifikate von Windows.
Eine neue workers.dev-Adresse braucht nach dem Anlegen einige Minuten, bis ihr Zertifikat fertig ist.

**Aktuell eingerichtet:** `https://fall012.konbe.workers.dev`, Datenbank `fall012` (Speicherort EU).

Danach die Adresse in `src/config.js` bei `LIVE_URL` eintragen, bauen und veröffentlichen.
Erst ab dann fragt das Spiel nach Klassencode und Deckname.

## Benutzen

1. `https://benedictkonrad-arch.github.io/fall012/lehrer.html` öffnen (oder im Spiel Strg+Alt+L → „Live-Übersicht“),
   mit dem Lehrerschlüssel anmelden.
2. **Neue Klasse** anlegen. Den Klassencode an die Tafel schreiben oder mit „Code groß zeigen“ projizieren.
3. Die SuS geben im Spiel den Klassencode und einen **Decknamen** ein. Spielstände von vorher bleiben erhalten.
4. Optional unter „Zuordnung“ eintragen, wer welcher Deckname ist (`Falke 27 = Kim Muster`).
   Diese Liste bleibt nur im eigenen Browser und wird nie zum Server geschickt.
5. Am Schuljahresende: **Klasse löschen**.

## Ändern

- Server ändern: `worker.js` bearbeiten, dann `wrangler deploy`.
- Lokal testen: `wrangler dev --local --persist-to <kurzer Pfad>` (Datei `.dev.vars` mit
  `LEHRER_SCHLUESSEL=...` anlegen, sie wird nicht eingecheckt). Unter Windows einen kurzen Pfad für
  `--persist-to` wählen, sonst ist der Dateipfad der Testdatenbank zu lang.
- Lehrerschlüssel ändern: `wrangler secret put LEHRER_SCHLUESSEL` erneut ausführen.
- Alles abschalten: `LIVE_URL` in `src/config.js` leeren und veröffentlichen, dann `wrangler delete`
  und `wrangler d1 delete fall012`.

## Grenzen des Gratis-Tarifs

100 000 Anfragen und 100 000 Datenbank-Schreibvorgänge pro Tag. Ein Spiel meldet sich bei Fortschritt und
höchstens alle 2 Minuten mit einem Lebenszeichen. 30 SuS in einer Doppelstunde ergeben grob 3 000 Anfragen.

## Später: gemeinsame Telemetrie für alle Lernspiele

Stand 22.12.2026: **nur geplant, hier ist nichts davon eingebaut.** Fall 0.12 behält vorerst seinen eigenen Server.
Der gemeinsame Plan (Ereignisformat, Modi, Limits, Datenschutz) liegt im Projekt `landolin-herde` in `docs/TELEMETRIE-PLAN.md`.

Festlegungen für dieses Spiel:

- Kennung: `spiel: 'fall-012'`
- „Mission“ = Kapitel, also `mission: '1'` bis `'18'`

Vor einer Umstellung beachten:

- Der 🔑-Spielstand-Code auf der Lehrerseite braucht Kapitel, genauen Schritt, gelöste Kapitel und `sternliste`.
  Die gemeinsamen Ereignistypen enthalten das nicht. Es muss zusätzlich gemeldet werden, sonst fällt der 🔑-Code weg.
- Kapitel-Raster und Kapitel-Detail brauchen dieselben Angaben. Mit einem Paket je Kapitel zeigen sie keine einzelnen Schritte mehr.
- Versuche, Fehler und Zeiten als Verlauf sind neu. Vorher mit Schulleitung und Datenschutz klären und `DATENSCHUTZ.md` anpassen.
- Nie Programme, Eingaben, Logbuch oder echte Namen melden. Das Spiel muss ohne Server voll spielbar bleiben.
- Anfragen je Person und Doppelstunde: Ziel unter 50, heute nach der Schätzung oben rund 100 (nicht gemessen).
- Nicht während einer laufenden Klasse umstellen: Klassencodes und Spielstände liegen in der bisherigen Datenbank.
