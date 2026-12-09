# Fall 0.12 – Blut im Serverraum

Ein Krimi-Chatspiel zum Programmierenlernen mit Python (TigerJython-Stil) für Klasse 9.
Im Serverraum der Schule wurde Blut gefunden. Herr Förderer und Herr Konrad ermitteln, und die Spielerinnen
und Spieler sind ihre IT-Forensik: Jedes Rätsel wird mit einem kleinen Python-Programm gelöst.

**Spielen:** https://benedictkonrad-arch.github.io/fall012/

- 18 Kapitel, etwa eins pro Doppelstunde (Kapitel 1–4 sind kürzer)
- eingebautes Python-Fenster wie TigerJython (Python 2, `input()`-Dialog, GPanel, Dateien)
- Pflicht- und Zusatzaufgaben, gestufte Tipps, Erklärkästen
- Logbuch zum Mitschreiben, Ermittlungsakte
- eigener Name oder Deckname im Chat (ohne Klasse bleibt er im Browser)
- Spielstand-Code und QR-Code zum Weiterspielen an einem anderen Rechner, nur zusammen mit dem Namen
- Neu anfangen: 📖 Kapitel → **Alles zurücksetzen** (löscht Fortschritt und Logbuch auf diesem Gerät)
- Lehrerversion: **Strg+Alt+L** (Lösungen, Sprünge, alle Kapitel freischalten, Selbsttest)
- **Live-Übersicht** für Lehrkräfte (`lehrer.html`): Mit Klassencode und Deckname sieht die Lehrkraft, wer in welchem
  Kapitel ist und wo jemand hängt, auch bei Arbeit zu Hause. Freiwillig, nur Decknamen, kein Logbuch, keine Programme.
  Einrichtung: [server/README.md](server/README.md), Datenschutz: [server/DATENSCHUTZ.md](server/DATENSCHUTZ.md)

## Entwickeln

```
python3 tools/build.py   # baut index.html und lehrer.html aus src/
node tools/check.js      # prüft die Kapiteldaten
```

Unter Windows heißt der Befehl meist `python` statt `python3`.

## Eigene Videos einbauen

1. **Video vorbereiten:** MP4 mit H.264 (Ton: AAC), am besten 720p und unter 20 MB. Über 100 MB nimmt GitHub die Datei nicht an.
2. **Datei ablegen** in `assets/video/`, z. B. `assets/video/labor.mp4`. Im Dateinamen keine Leerzeichen und Umlaute
   verwenden und auf Groß-/Kleinschreibung achten. Vorschaubild (`.jpg`) und Untertitel (`.vtt`) kommen in denselben Ordner.
3. **Im Kapitel einbinden:** in `src/chapters1.js`, `chapters2.js` oder `chapters3.js` nach der passenden Nachricht:

   ```js
   {t:'video', w:'F', src:'assets/video/labor.mp4', title:'Im Labor',
    poster:'assets/video/labor.jpg', untertitel:'assets/video/labor.vtt'},
   ```

   `w` ist die Figur, die das Video schickt (F, K, B, W, R, J, L). `poster` und `untertitel` sind optional.
   Ein Video darf nicht der erste Schritt eines Kapitels sein.
4. **Bauen und prüfen** mit den beiden Befehlen oben, dann `index.html` und die Videodatei zusammen committen.

**YouTube:** Einfach den Link als `src` eintragen, z. B. `src:'https://www.youtube.com/watch?v=VIDEO_ID'`. Er wird über
`youtube-nocookie.com` eingebettet. Trotzdem wird dabei eine Verbindung zu Google aufgebaut (Datenschutz an der Schule klären).

**Untertitel** sind eine Textdatei im Format WebVTT:

```
WEBVTT

00:00:00.000 --> 00:00:03.500
Hier ist der Serverraum.
```

Beispiel: das Intro `assets/video/intro.mp4` in Kapitel 1. Fehlt eine Videodatei, erscheint im Chat ein Hinweis.
Spielstand-Codes bleiben gültig, wenn Videos dazukommen oder wegfallen.
Untertitel und YouTube funktionieren nur über einen Webserver (z. B. `python -m http.server`), nicht per Doppelklick auf `index.html`.

Details zu Aufbau, Schritttypen und Erweiterungen (KI, Videos): siehe `CLAUDE.md`.
