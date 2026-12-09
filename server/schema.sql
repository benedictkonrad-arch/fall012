-- Datenbank für die Live-Übersicht (Cloudflare D1, SQLite).
-- Es werden nur Decknamen und Spielfortschritt gespeichert, keine IP-Adressen, keine Logbuchtexte, keine Programme.

CREATE TABLE IF NOT EXISTS klassen (
  code     TEXT PRIMARY KEY,          -- Klassencode ohne Bindestrich, z. B. K7Q2MX
  name     TEXT NOT NULL,             -- Bezeichnung der Lehrkraft, z. B. "9b Informatik"
  angelegt INTEGER NOT NULL           -- Zeitpunkt in ms
);

CREATE TABLE IF NOT EXISTS stand (
  klasse      TEXT NOT NULL,          -- Klassencode
  nkey        TEXT NOT NULL,          -- Deckname klein und ohne Sonderzeichen (Schlüssel)
  name        TEXT NOT NULL,          -- Deckname wie eingegeben
  kapitel     INTEGER NOT NULL,
  ktitel      TEXT NOT NULL,          -- Titel des Kapitels
  schritt     INTEGER NOT NULL,       -- aktueller Schritt im Kapitel
  schritte    INTEGER NOT NULL,       -- Schritte im Kapitel insgesamt
  aufgabe     TEXT NOT NULL,          -- kurze Beschreibung der aktuellen Aufgabe
  geloest     TEXT NOT NULL,          -- gelöste Kapitel, z. B. "1,2,3"
  sterne      INTEGER NOT NULL,       -- geschaffte Zusatzaufgaben
  sternliste  TEXT NOT NULL DEFAULT '', -- welche Zusatzaufgaben, z. B. "2-14,6-30" (Kapitel-Schritt)
  erste       INTEGER NOT NULL,       -- erste Meldung (ms)
  fortschritt INTEGER NOT NULL,       -- letzte Änderung am Fortschritt (ms)
  aktiv       INTEGER NOT NULL,       -- letztes Lebenszeichen (ms)
  PRIMARY KEY (klasse, nkey)
);

CREATE INDEX IF NOT EXISTS stand_aktiv ON stand (aktiv);
