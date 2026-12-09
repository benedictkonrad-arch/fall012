// Schneller Strukturtest ohne Browser: node tools/check.js
// Prüft Kapiteldaten (Schritttypen, Musterlösungen, Code-Kette) und die JS-Syntax von index.html.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = ['orte.js', 'chapters1.js', 'chapters2.js', 'chapters3.js']
  .map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src + '\n;this.CH=CH;this.WHO=WHO;', ctx);
const CH = ctx.CH;
const TYPES = ['m', 'sys', 'doc', 'clue', 'info', 'video', 'reply', 'ask', 'quiz', 'cls', 'multi', 'code', 'log', 'end'];
let errors = 0;
const fail = m => { errors++; console.log('FEHLER:', m); };
let codes = 0, opt = 0, videos = 0;
const YT = /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))[\w-]{11}(?![\w-])/;
function checkVideo(c, s, pos) {
  const wo = `Kapitel ${c.nr}, Video „${s.title || s.src || '?'}“`;
  if (pos === 0) fail(`${wo}: darf nicht der erste Schritt sein (es hängt am Schritt davor)`);
  if (!s.src) fail(`${wo}: src fehlt`);
  if (!s.title) fail(`${wo}: title fehlt`);
  if (!ctx.WHO[s.w]) fail(`${wo}: w fehlt oder ist keine bekannte Figur`);
  if (s.opt) fail(`${wo}: Videos können keine Zusatzaufgabe sein (opt)`);
  if (s.untertitel && !/\.vtt$/i.test(s.untertitel)) fail(`${wo}: untertitel muss eine .vtt-Datei sein`);
  if (/youtu\.?be/i.test(s.src || '') && /^https?:/.test(s.src) && !YT.test(s.src)) fail(`${wo}: YouTube-Link nicht erkannt`);
  for (const f of [s.src, s.poster, s.untertitel]) {
    if (!f || /^https?:/.test(f)) continue;
    const p = path.join(root, f);
    if (!fs.existsSync(p)) { console.log(`HINWEIS: ${wo}: Datei ${f} fehlt noch.`); continue; }
    const mb = fs.statSync(p).size / 1e6;
    if (mb > 100) fail(`${wo}: ${f} hat ${mb.toFixed(0)} MB, GitHub erlaubt höchstens 100 MB`);
    else if (mb > 20) console.log(`HINWEIS: ${wo}: ${f} hat ${mb.toFixed(0)} MB, empfohlen sind unter 20 MB.`);
  }
}
CH.forEach((c, i) => {
  if (c.nr !== i + 1) fail(`Kapitel an Position ${i} hat nr ${c.nr}`);
  const end = c.steps.filter(s => s.t === 'end');
  if (end.length !== 1) fail(`Kapitel ${c.nr}: genau ein end-Schritt erwartet`);
  if (c.steps[c.steps.length - 1].t !== 'end') fail(`Kapitel ${c.nr}: end muss der letzte Schritt sein`);
  const next = CH[i + 1];
  if (next && end[0] && end[0].next !== next.code) fail(`Code-Kette: Kapitel ${c.nr} endet mit ${end[0].next}, Kapitel ${next.nr} erwartet ${next.code}`);
  let nr = 0; // Schrittnummer wie im Spiel: Videos zählen nicht mit
  c.steps.forEach((s, pos) => {
    if (s.t === 'video') { videos++; checkVideo(c, s, pos); return; }
    const j = nr++;
    if (!TYPES.includes(s.t)) fail(`Kapitel ${c.nr} Schritt ${j}: unbekannter Typ ${s.t}`);
    if (s.opt) opt++;
    if (s.t === 'code') {
      codes++;
      if (s.sol == null) fail(`Kapitel ${c.nr} Schritt ${j}: code-Schritt ohne Musterlösung (sol)`);
      if (typeof s.check !== 'function') fail(`Kapitel ${c.nr} Schritt ${j}: code-Schritt ohne check`);
    }
    if (s.t === 'ask' && !s.a && !s.fn) fail(`Kapitel ${c.nr} Schritt ${j}: ask ohne a oder fn`);
  });
});
if (opt > 24) console.log(`HINWEIS: ${opt} Zusatzaufgaben. Der Spielstand-Code wird länger (Format ändert sich, alte Codes werden ungültig).`);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
try { new vm.Script(js); } catch (e) { fail('Syntaxfehler in index.html: ' + e.message); }
// Lehrerseite der Live-Übersicht und Server-Adresse
const lf = path.join(root, 'lehrer.html');
if (!fs.existsSync(lf)) fail('lehrer.html fehlt (python3 tools/build.py ausführen)');
else {
  const ljs = [...fs.readFileSync(lf, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  try { new vm.Script(ljs); } catch (e) { fail('Syntaxfehler in lehrer.html: ' + e.message); }
  if (ljs.includes('/*CONFIG*/')) fail('lehrer.html: Einstellungen nicht eingebaut');
}
const cfg = fs.readFileSync(path.join(root, 'src', 'config.js'), 'utf8');
const lu = (/LIVE_URL\s*=\s*'([^']*)'/.exec(cfg) || [])[1];
if (lu === undefined) fail('src/config.js: LIVE_URL nicht gefunden');
else if (/localhost|127\.0\.0\.1/.test(lu)) fail('src/config.js: LIVE_URL zeigt auf einen lokalen Testserver (' + lu + '). So nicht veröffentlichen!');
else if (lu && !/^https:\/\//.test(lu)) fail('src/config.js: LIVE_URL muss mit https:// beginnen');
else console.log(lu ? 'Live-Übersicht: ' + lu : 'Live-Übersicht: aus (keine Server-Adresse in src/config.js)');
console.log(`${CH.length} Kapitel, ${codes} Programmieraufgaben, ${opt} Zusatzaufgaben, ${videos} Videos.`);
console.log(errors ? `${errors} Fehler gefunden.` : 'Alles in Ordnung.');
process.exit(errors ? 1 : 0);
