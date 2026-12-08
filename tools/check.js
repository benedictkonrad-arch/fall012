// Schneller Strukturtest ohne Browser: node tools/check.js
// Prüft Kapiteldaten (Schritttypen, Musterlösungen, Code-Kette) und die JS-Syntax von index.html.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = ['orte.js', 'chapters1.js', 'chapters2.js', 'chapters3.js']
  .map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src + '\n;this.CH=CH;', ctx);
const CH = ctx.CH;
const TYPES = ['m', 'sys', 'doc', 'clue', 'info', 'reply', 'ask', 'quiz', 'cls', 'multi', 'code', 'log', 'end'];
let errors = 0;
const fail = m => { errors++; console.log('FEHLER:', m); };
let codes = 0, opt = 0;
CH.forEach((c, i) => {
  if (c.nr !== i + 1) fail(`Kapitel an Position ${i} hat nr ${c.nr}`);
  const end = c.steps.filter(s => s.t === 'end');
  if (end.length !== 1) fail(`Kapitel ${c.nr}: genau ein end-Schritt erwartet`);
  if (c.steps[c.steps.length - 1].t !== 'end') fail(`Kapitel ${c.nr}: end muss der letzte Schritt sein`);
  const next = CH[i + 1];
  if (next && end[0] && end[0].next !== next.code) fail(`Code-Kette: Kapitel ${c.nr} endet mit ${end[0].next}, Kapitel ${next.nr} erwartet ${next.code}`);
  c.steps.forEach((s, j) => {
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
console.log(`${CH.length} Kapitel, ${codes} Programmieraufgaben, ${opt} Zusatzaufgaben.`);
console.log(errors ? `${errors} Fehler gefunden.` : 'Alles in Ordnung.');
process.exit(errors ? 1 : 0);
