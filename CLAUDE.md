# Fall 0.12 – Blut im Serverraum

Krimi-Chatspiel für den Informatikunterricht (IMP Klasse 9, Baden-Württemberg).
Die Schülerinnen und Schüler (SuS) lösen einen Fall im Messenger-Chat und programmieren dabei in
einem eingebauten Python-Fenster, das sich wie **TigerJython** verhält (Python 2). Inhaltlich folgt das Spiel dem
EMS-Skript „Algorithmen I/II“ (Dr. Kraus): Variablen, Datentypen, Operatoren, Kommentare, Verzweigungen,
Zufallszahlen, for/while, GPanel, Standardfunktionen, Funktionen, Bugs, Debugging, Maus/Tastatur,
Listen/Tupel, Listen-Algorithmen, Dateien, Orte-Quiz.

Die Auflösung (ein Schulschaf hat sich im Serverraum verletzt) darf erst im Finale (Kapitel 18) klar werden.
Alle Texte, die die SuS sehen, sind **Deutsch**. Python-Beispiele immer in **Python-2-Syntax** wie TigerJython
(`print x`, `7/2 == 3`, `input()` liefert bei Zahlen eine Zahl).

Live: https://benedictkonrad-arch.github.io/fall012/ (GitHub Pages, Branch `main`, Ordner `/`).

## Aufbau

```
src/config.js      LIVE_URL: Server-Adresse der Live-Übersicht (leer = aus), landet in index.html und lehrer.html
src/lehrer.html    Lehrerseite der Live-Übersicht (Quelle, /*CONFIG*/ wird beim Bauen ersetzt)
src/head.html      CSS + HTML-Gerüst (Header, Chat, Python-Fenster, Dialoge)
src/orte.js        Daten: Ortsliste Baden-Württemberg (für orte_bw.txt im Finale)
src/chapters1.js   Figuren (WHO), Prüf-Helfer, virtuelle Dateien (FILES), Kapitel 1–5
src/chapters2.js   Kapitel 6–12
src/chapters3.js   Kapitel 13–18, schließt das Array CH
src/engine.js      Spiel-Engine: Chat-Ablauf, Editor, Python (Skulpt), GPanel, Dateien,
                   Logbuch, Akte, Lehrerversion, Spielstand-Code/QR, Selbsttest
tools/build.py     baut index.html und lehrer.html aus src/ zusammen
tools/check.js     Strukturtest ohne Browser
index.html         GEBAUTE Datei, wird von GitHub Pages ausgeliefert
lehrer.html        GEBAUTE Lehrerseite der Live-Übersicht (Liste, Kapitel-Raster, Kapitel-Detail mit allen Aufgaben)
kapitel.js         GEBAUT: alle Kapiteldaten in einer Datei, lädt nur lehrer.html (Aufgaben je Kapitel)
server/            Cloudflare Worker + D1 für die Live-Übersicht (eigene README, DATENSCHUTZ.md)
```

**Nie `index.html` oder `lehrer.html` direkt bearbeiten.** Immer `src/` ändern und dann bauen:

```
python3 tools/build.py && node tools/check.js
```

Bibliotheken kommen per CDN: CodeMirror 5.65.16 (cdnjs), qrcode-generator 1.4.4 (cdnjs), Skulpt 1.2.0 (jsdelivr).
Die Version von Skulpt nicht ändern: Die Rätsel hängen an seinem Zufallsgenerator
(`seed(20261203)` ergibt das Passwort `HJY7UN`, `seed(100)` ergibt 6, 3, 5).

## Kapitel und Schritte

`CH` ist ein Array von Kapiteln `{nr, title, topic, code, steps}`. `code` ist der Freischaltcode,
den das vorige Kapitel in seinem `end`-Schritt (`next`) ausgibt. Die Kette muss lückenlos sein.

Schritttypen in `steps`:

| t | Zweck | wichtige Felder |
|---|---|---|
| `m` | Chatnachricht | `w` (Figur: F, K, B, W, R, J, L), `x` (Markdown light: `**fett**`, `` `code` ``, ```` ```Block``` ````) |
| `sys` | graue Systemzeile | `x` |
| `doc` | Dokumentkarte | `title`, `html` (`'PLAN'` = Grundriss-SVG) |
| `info` | blauer Kasten „Kurz erklärt“, landet auch im Logbuch | `title`, `x` |
| `video` | Video als Nachricht einer Figur, zählt nicht als eigene Schrittnummer | `src` (Datei oder YouTube-Link), `title`, `w`, optional `poster`, `untertitel` (.vtt) |
| `clue` | neue Spur für die Akte | `x` |
| `reply` | Antwortknöpfe ohne richtig/falsch | `o: [[text, {w, x}], …]` |
| `ask` | Freitextfrage | `q`, `a` (Liste erlaubter Antworten) oder `fn(v)`, `exact`, `no`, `hints`, `sol` |
| `quiz` | mehrere Ausgaben vorhersagen | `items: [[zeile, ausgabe]]`, `cs` = Groß/klein beachten |
| `cls` | Zuordnung | `opts`, `items: [[wert, kategorie]]` |
| `multi` | Mehrfachauswahl | `items: [[text, 0/1]]` |
| `code` | Programmieraufgabe im Python-Fenster | `task` (HTML), `start`, `check(r)`, `sol`, `tin`, `tkeys`, `tev`, `ev`, `hints` |
| `log` | Logbuch-Eintrag der SuS | `q`, `min` (Mindestzeichen), `sol` |
| `end` | Kapitelende | `next` (Code für das nächste Kapitel, im Finale `null`) |

`opt: 1` macht einen Schritt zur **Zusatzaufgabe** (überspringbar, gibt einen Stern).

### Programmieraufgaben prüfen

`check(r)` gibt `true` oder einen deutschen Hinweistext zurück. Mit `C(fn)` werden Laufzeitfehler vorher abgefangen.
`r` enthält:
`code`, `out` (Ausgabe), `err` (`{type, msg, line}` oder null), `g` (globale Variablen `{name: {v, t}}`),
`inputs` (`[{p, v, t}]`), `gp` (GPanel-Aufrufe `{n, a, col, px, py}`, Farben als `#rrggbb`), `vfs` (Dateien).
Helfer: `L(r)` Ausgabezeilen, `last(r)`, `ints`, `nums`, `gpn(r, 'fillCircle')`, `inOrder`, `near`, `pyList`, `normCS`, `patt`.

Jede `code`-Aufgabe braucht eine Musterlösung `sol` und, falls nötig, Testeingaben `tin`, Tasten `tkeys`
(für `getKeyCodeWait`) oder Ereignisse `tev` (`['mousePressed', x, y]`, `['key', code]`).
Aufgaben mit Maus/Tastatur-Callbacks bekommen `ev: 1`, dann wird nach jedem Ereignis neu geprüft.

## Python-Laufzeit (engine.js)

- Skulpt im Python-2-Modus (`__future__: Sk.python2`), ohne Zeitlimit, Stopp über den Suspension-Handler.
- `input()` öffnet einen eigenen Dialog und wandelt wie TigerJython Zahlen automatisch um, `raw_input()` liefert Text.
- `gpanel` ist nachgebaut (`MODS['src/lib/gpanel.py']` + `_gp.js`, Zeichnen in `GP.run`), inkl.
  `makeGPanel(..., mousePressed=f, mouseDragged=f, mouseMoved=f, keyPressed=f)`, `getKeyCodeWait`, `getPixelColor`.
- `open()` arbeitet auf einem virtuellen Dateisystem (`VFS`, Startdateien in `FILES`).

## Testen

1. `python3 tools/build.py && node tools/check.js`
2. Im Browser: Seite öffnen, **Strg+Alt+L** → **Selbsttest**. Alle Musterlösungen müssen bestehen (aktuell 84/84).
   In der Konsole geht auch `await __selfTest()`.
3. Darstellung prüfen bei 1300 px, 720 px (neben dem Claude-Chat) und 390 px (Handy).

## Spielstand

- Lokal in `localStorage` unter `fall012-v2`.
- Spielstand-Code (💾): Bitfeld aus Kapitel, Schritt, gelösten Kapiteln und Sternen plus Prüfsumme,
  Base32 ohne verwechselbare Zeichen. **Vorsicht:** Neue Zusatzaufgaben oder umsortierte Schritte verändern,
  was ein bereits ausgegebener Code bedeutet. Neue Schritte möglichst ans Kapitelende vor `end` setzen,
  neue Zusatzaufgaben möglichst in neue Kapitel. Wenn sich das Format ändert, die Versionsbits in `makeCode`/`readCode` hochzählen.
- **Name:** Nach dem ersten `reply` in Kapitel 1 fragt `askName()` nach Name/Deckname (`S.name`), ohne eigene Schrittnummer.
  In `m`-Texten steht `{name}` für den Namen (immer als `, {name}` schreiben, dann fällt es ohne Namen sauber weg).
  Codes der Version 2 mischen den Namen in die Prüfsumme (`cks`), er steht nicht im Code und nicht im Link. Laden geht nur mit
  passendem Namen (Schreibweise groß/klein egal). Das schützt vor Abtippen, ist aber kein Passwortschutz (falscher Name
  passt in etwa 1 von 251 Fällen). Codes der Version 1 (ohne Namen) bleiben gültig.
- **Videos sind ausgenommen:** `engine.js` hängt `video`-Schritte beim Start an den Schritt davor (`st.vids`). Sie haben
  keine eigene Schrittnummer und dürfen deshalb überall außer als erster Schritt eines Kapitels ergänzt oder entfernt
  werden, ohne dass Codes, Sterne oder Logbuch verrutschen. Diese Logik nicht entfernen.
- Link mit Logbuch: `#s=` + deflate + base64url. QR-Code: `#c=CODE`.
- **Lehrerseite rechnet den Code nach:** `spielCode()` in `src/lehrer.html` (🔑 neben jedem Decknamen) baut den Code aus
  den Serverdaten (Kapitel, Schritt, gelöste Kapitel, `sternliste`) genau wie `makeCode()`/`cks()` in `engine.js`.
  Wer das Code-Format ändert, muss beide Stellen gleich ändern und testen (Code im 💾-Dialog des Spiels = Code im 🔑-Fenster,
  und der Code lässt sich mit dem Decknamen laden).

## Lehrerversion

Strg+Alt+L öffnet Lösungen, Sprungmarken und „Alle Kapitel freischalten“ (bewusst ohne PIN).

## Live-Übersicht (Klasse + Deckname)

- Aktiv nur, wenn `LIVE_URL` in `src/config.js` gesetzt ist. Dann fragt das Spiel beim Start einmal nach Klassencode und
  Deckname (Dialog `mKl`, `openKl()`), auch bei alten Spielständen. „Ohne Klasse spielen“ setzt `S.ohneKlasse`.
- Der Deckname IST `S.name` (also auch Teil des Spielstand-Codes). Wechselt er, ändert sich der Code; das Spiel öffnet
  dann den Speicherdialog. Zu Hause an einem neuen Gerät: gleichen Decknamen bestätigen, dann Code laden
  (`liveHold` verhindert, dass vorher der leere Stand gemeldet wird).
- Gesendet wird nur: Klasse, Deckname, Kapitel, Schritt, Kurztext der Aufgabe, gelöste Kapitel, Sternzahl
  und welche Zusatzaufgaben gelöst sind (`z`, z. B. `6-12`) (`liveSnap()`), bei jeder Änderung (über `save()` → `liveSoon()`) und alle 2 min ein Lebenszeichen bei Aktivität.
  **Nie Logbuch, Programme oder echte Namen senden.** Das Spiel muss ohne Server voll spielbar bleiben.
- Server: `server/worker.js` (Cloudflare Worker, D1 in der EU), Einrichtung in `server/README.md`. Lehrerschlüssel ist ein
  Cloudflare-Secret, nie im Repo. Erlaubte Seiten stehen in `server/wrangler.toml` (`ERLAUBT`).
- Neue Spalten in der Datenbank: `schema.sql` ändern UND eine `server/migration-N-….sql` für die bestehende Datenbank anlegen
  (`wrangler d1 execute fall012 --remote --file …`), erst dann `wrangler deploy`.
- `check.js` schlägt Alarm, wenn `LIVE_URL` auf localhost zeigt. Lokal testen mit `wrangler dev` und einer Testkopie.

## Offline-Version (Zip zum Weitergeben)

`python tools/offline.py` (nach `tools/build.py`) baut `offline/Fall012_offline.zip`: `index.html` ohne Live-Übersicht
und ohne Google-Schriften, die CDN-Bibliotheken aus `offline/lib/` (einmal heruntergeladen, gleiche Versionen wie online),
`assets/video/` und eine `LIESMICH.txt`. Der Ordner `offline/` steht in `.git/info/exclude` und kommt nicht ins Repo.
Neue CDN-Bibliotheken in `src/head.html` auch in `LIB` in `tools/offline.py` eintragen, sonst bricht das Skript ab.

## Veröffentlichen

Nach `python3 tools/build.py` committen und nach `main` pushen. GitHub Pages ist nach 1–2 Minuten aktuell.
Es gibt noch einen alten Branch `gh-pages` mit demselben Stand. Er wird nicht gebraucht, solange Pages auf `main` steht.

## Erweiterungen: worauf achten

### KI (z. B. freie Verhöre, KI-Tutor, Feedback zum Logbuch)

- GitHub Pages ist rein statisch. **Kein API-Schlüssel im Browser-Code!** Eine KI braucht einen kleinen Server
  dazwischen (z. B. Cloudflare Worker oder Vercel Function), der den Schlüssel hält, die Anfragen begrenzt
  (Rate-Limit pro Gerät/Stunde) und nur die nötigen Daten weitergibt.
- Datenschutz (Schule, DSGVO): keine Namen oder andere personenbezogenen Daten der SuS senden, keine Speicherung
  von Chatverläufen auf dem Server, vorher mit Schulleitung/Datenschutzbeauftragten klären. Das Spiel muss ohne KI
  weiter vollständig spielbar bleiben (KI nur als Zusatz, mit Fallback).
- Gute Andockstellen in `engine.js`: neuer Schritttyp in `show()` (z. B. `interrogate` für ein freies Verhör
  mit einer Figur, Systemprompt mit Figurenwissen und dem, was sie NICHT verraten darf), der Tipp-Knopf
  `hintBtn()` (KI-Tipp zur aktuellen Fehlermeldung, ohne Lösung zu verraten), `evalTask()` (Rückmeldung zum Code).
- Die Figuren dürfen die Schaf-Auflösung vor Kapitel 18 nie verraten. Das gehört in jeden Systemprompt.

### Videos

- Kleine Videodateien (MP4, H.264, möglichst unter 20 MB, ideal 720p) in `assets/video/` ablegen und relativ
  einbinden. GitHub erlaubt höchstens 100 MB pro Datei. Für größere Videos YouTube ohne Cookies
  (`youtube-nocookie.com`) oder eine andere Plattform verwenden.
- Einbinden mit dem Schritttyp `video` (Anleitung in der README). Darstellung: `vidHtml()`/`bubble()`, Ablauf: `next()`,
  Wiederherstellung aus einem Code: `rebuild()`. YouTube-Links werden über `youtube-nocookie.com` eingebettet.
- Fehlt die Datei, erscheint im Chat ein Hinweis statt des Players. `check.js` meldet das als HINWEIS, nicht als Fehler.
- Untertitel (WebVTT, `<track>`) mitliefern, damit es auch ohne Ton im Klassenzimmer geht.
- Videos dürfen die Auflösung nicht vorwegnehmen. Keine echten Personen ohne deren Einwilligung zeigen.
