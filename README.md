# Fall 0.12 – Blut im Serverraum

Ein Krimi-Chatspiel zum Programmierenlernen mit Python (TigerJython-Stil) für Klasse 9.
Im Serverraum der Schule wurde Blut gefunden. Herr Förderer und Herr Konrad ermitteln, und die Spielerinnen
und Spieler sind ihre IT-Forensik: Jedes Rätsel wird mit einem kleinen Python-Programm gelöst.

**Spielen:** https://benedictkonrad-arch.github.io/fall012/

- 18 Kapitel, etwa eins pro Doppelstunde (Kapitel 1–4 sind kürzer)
- eingebautes Python-Fenster wie TigerJython (Python 2, `input()`-Dialog, GPanel, Dateien)
- Pflicht- und Zusatzaufgaben, gestufte Tipps, Erklärkästen
- Logbuch zum Mitschreiben, Ermittlungsakte
- Spielstand-Code und QR-Code zum Weiterspielen an einem anderen Rechner
- Lehrerversion: **Strg+Alt+L** (Lösungen, Sprünge, alle Kapitel freischalten, Selbsttest)

## Entwickeln

```
python3 tools/build.py   # baut index.html aus src/
node tools/check.js      # prüft die Kapiteldaten
```

Details zu Aufbau, Schritttypen und Erweiterungen (KI, Videos): siehe `CLAUDE.md`.
