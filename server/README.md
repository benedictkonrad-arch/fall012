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

**Aktuell eingerichtet:** `https://fall012.informatik9.workers.dev`, Datenbank `fall012` (Speicherort EU).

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
