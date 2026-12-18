"""Baut eine Offline-Version von Fall 0.12 als Zip (zum Weitergeben, ohne Live-Übersicht).

Aufruf im Repo-Ordner (vorher tools/build.py laufen lassen):
    python tools/offline.py

Braucht die Bibliotheken in offline/lib/ (einmal heruntergeladen, siehe LIB unten).
Ergebnis: offline/Fall012_offline.zip  (der Ordner offline/ kommt nicht ins Repo)
"""
import pathlib, re, shutil, sys, tempfile, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OFF = ROOT / 'offline'
LIBDIR = OFF / 'lib'
ZIP = OFF / 'Fall012_offline.zip'

# Adresse im Online-Spiel -> Datei im Zip (gleiche Versionen wie in src/head.html)
LIB = {
    'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css': 'codemirror.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js': 'codemirror.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/python/python.min.js': 'python.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js': 'qrcode.min.js',
    'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js': 'skulpt.min.js',
    'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js': 'skulpt-stdlib.js',
}

LIESMICH = """Fall 0.12 – Blut im Serverraum (Offline-Version)
=================================================

Ein Krimi-Chatspiel für den Informatikunterricht (Python wie TigerJython, Klasse 9).

STARTEN
1. Die Zip-Datei komplett entpacken (nicht direkt aus dem Zip öffnen!).
2. Im entpackten Ordner index.html doppelklicken. Das Spiel öffnet sich im Browser
   (Chrome, Edge oder Firefox, möglichst aktuell).

WAS OFFLINE GEHT
- Das ganze Spiel mit allen 18 Kapiteln, Python-Fenster, Videos, Logbuch und Akte.
- Es braucht keine Internetverbindung. Alle Dateien liegen in diesem Ordner.

WAS OFFLINE NICHT GEHT
- Keine Live-Übersicht für die Lehrkraft. Es wird nichts an einen Server gesendet.
- Der „Link mit Logbuch“ im Spielstand-Fenster zeigt auf diesen Ordner auf diesem Rechner.
  Auf einem anderen Gerät funktioniert er nur, wenn dort derselbe Ordner am selben Ort liegt.
- Die Schrift sieht etwas anders aus als online (es wird die Schrift des Rechners benutzt).

SPIELSTAND
- Der Spielstand wird automatisch im Browser auf diesem Rechner gespeichert.
  Anderer Browser, anderer Rechner oder Browserdaten gelöscht = Spielstand weg.
- Zum Mitnehmen oder Sichern: oben auf „Spielstand“ klicken. Den Code zusammen mit dem
  Namen aufschreiben. An einem anderen Rechner (auch in der Online-Version) mit Code
  und genau diesem Namen „Laden“. Das Logbuch und die Programme stecken nicht im Code.

FÜR LEHRKRÄFTE
- Strg+Alt+L öffnet die Lehrerversion mit allen Lösungen und Sprungmarken.
- Online-Version: https://benedictkonrad-arch.github.io/fall012/
"""


def main():
    idx = ROOT / 'index.html'
    if not idx.exists():
        sys.exit('index.html fehlt. Zuerst: python tools/build.py')
    missing = [f for f in LIB.values() if not (LIBDIR / f).exists()]
    if missing:
        sys.exit('Bibliotheken fehlen in offline/lib/: ' + ', '.join(missing))

    h = idx.read_text(encoding='utf-8')
    # Live-Übersicht aus
    h, n = re.subn(r"const LIVE_URL='[^']*';", "const LIVE_URL='';", h)
    assert n == 1, 'LIVE_URL nicht gefunden'
    # Google-Schriften raus (Fallback: Systemschrift)
    h = re.sub(r'<link[^>]*fonts\.googleapis\.com[^>]*>\n?', '', h)
    # CDN-Bibliotheken -> lib/
    for url, f in LIB.items():
        assert h.count(url) == 1, 'nicht gefunden: ' + url
        h = h.replace(url, 'lib/' + f)
    # (Vorlagen mit ${…} sind YouTube-Einbettungen im Code, die nur für YouTube-Videos greifen. Fall 0.12 hat keine.)
    left = [u for u in re.findall(r'(?:src|href)="(https?://[^"]+)"', h) if '${' not in u]
    assert not left, 'noch Online-Adressen: ' + ', '.join(left)

    # Zusammenstellen in einem Temp-Ordner (OneDrive sperrt sonst gern Ordner beim Löschen)
    with tempfile.TemporaryDirectory() as tmp:
        pack(pathlib.Path(tmp) / 'Fall012', h)
    print(f'{ZIP}  ({ZIP.stat().st_size / 1e6:.1f} MB)')


def pack(OUT, h):
    (OUT / 'lib').mkdir(parents=True)
    (OUT / 'index.html').write_text(h, encoding='utf-8', newline='\n')
    for f in LIB.values():
        shutil.copy2(LIBDIR / f, OUT / 'lib' / f)
    vid = ROOT / 'assets' / 'video'
    shutil.copytree(vid, OUT / 'assets' / 'video', ignore=shutil.ignore_patterns('.gitkeep'))
    (OUT / 'LIESMICH.txt').write_text(LIESMICH.replace('\n', '\r\n'), encoding='utf-8-sig', newline='')

    if ZIP.exists():
        ZIP.unlink()
    with zipfile.ZipFile(ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(OUT.rglob('*')):
            if p.is_file():
                z.write(p, pathlib.Path('Fall012') / p.relative_to(OUT))


if __name__ == '__main__':
    main()
