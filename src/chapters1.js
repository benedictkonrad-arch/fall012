/* ===================== FIGUREN ===================== */
const WHO={
 F:{n:'Herr Förderer',c:'#2f6fb5',a:'HF'},
 K:{n:'Herr Konrad',c:'#d9731a',a:'HK'},
 B:{n:'Hausmeister Brandl',c:'#8a5a2b',a:'HB'},
 W:{n:'Frau Wiesel (Bio)',c:'#3f8f4a',a:'FW'},
 R:{n:'Rosemarie Kabel (IT)',c:'#7a4bb3',a:'RK'},
 J:{n:'Jonas (10b)',c:'#b3367a',a:'JO'},
 L:{n:'Labor',c:'#6b7780',a:'LA'}
};
const MASTER='FK0012';
/* ===================== PRÜF-HELFER ===================== */
const nerr=r=>r.err?(r.err.type==='Stop'?'Das Programm wurde abgebrochen.':(r.err.type==='TypeError'?'TypeError: Da passen Datentypen nicht zusammen (Tipp: str(...) oder int(...)).':'Es gibt noch einen Fehler ('+r.err.type+').')):null;
const C=fn=>{const f=r=>nerr(r)||fn(r);f.src=fn;return f};
const L=r=>r.out.split('\n').map(s=>s.trim()).filter(Boolean);
const last=r=>{const l=L(r);return l[l.length-1]||''};
const ints=s=>(String(s).match(/-?\d+/g)||[]).map(Number);
const nums=s=>(String(s).match(/-?\d+(\.\d+)?/g)||[]).map(Number);
const gpn=(r,...n)=>r.gp.filter(e=>n.includes(e.n));
const inOrder=(out,arr)=>{let p=-1;for(const x of arr){const i=out.indexOf(x,p+1);if(i<0)return false;p=i}return true};
const near=(a,b)=>Math.abs(a-b)<0.011;
const normCS=s=>String(s).replace(/"/g,"'").replace(/\s+/g,'');
const pyList=a=>'['+a.map(v=>typeof v==='string'?"'"+v+"'":String(v)).join(', ')+']';
const patt=(r,k)=>{const num=r.inputs.filter(i=>typeof i.v==='number');if(num.length<2)return 'Frag zuerst die Zeilen- und dann die Spaltenzahl ab.';const z=num[0].v,s=num[1].v;
 if(!/for[\s\S]*for/.test(r.code))return 'Benutze zwei for-Schleifen.';const exp=[];
 for(let i=0;i<z;i++){let t='';for(let j=0;j<s;j++){t+=k==='a'?'O':k==='b'?(i===j?'O':'-'):k==='c'?(j<i?'-':'O'):((i===0||i===z-1||j===0||j===s-1)?'O':'-')}exp.push(t)}
 const got=L(r).map(x=>x.replace(/\s/g,'')).slice(-z);return got.join('\n')===exp.join('\n')?true:'Das Muster stimmt noch nicht. Erwartet für '+z+' Zeilen und '+s+' Spalten:\n'+exp.join('\n')};

/* ===================== VIRTUELLE DATEIEN ===================== */
const FILES={
 'logbuch.txt':'So 18:40 Tuer: Karte Wiesel\nSo 18:52 Tuer: Karte Wiesel\nSo 22:14 Kamera Weide: Verbindung getrennt\nSo 22:15 Sensor: Temperatur steigt\nSo 22:31 Rack 2: Erschuetterung\nSo 23:47 Netzwerk: Kabel eth0 beschaedigt\nMo 03:20 Rack 2: Erschuetterung\nMo 06:02 Tuer: Karte Brandl\nMo 06:05 Rack 2: Erschuetterung\nMo 07:58 Tuer: Karte Foerderer\nDi 02:10 Rack 2: Erschuetterung\nMi 04:44 Rack 2: Erschuetterung\nDo 01:15 Rack 2: Erschuetterung\nFr 07:41 Rack 2: Erschuetterung\n',
 'spuren_quelle.txt':'Fasern,Heu,Blutstropfen,Kabelreste,Abdruecke,Fussel',
 'berge.txt':'Feldberg\nBelchen\nSchwarzer Grat\nSchauinsland\nHohentwiel',
 'baeume_quelle.txt':'Ahorn,Buche,Christdorn,Eiche,Fichte,Ginkgo,Hasel,Kiefer,Laerche,Pappel,Robinie,Schwarzdorn,Tanne,Ulme,Weide',
 'orte_bw.txt':ORTE
};
const OL=ORTE.trim().split('\n');

/* ===================== KAPITEL ===================== */
const CH=[
/* ---------------- KAPITEL 1 ---------------- */
{nr:1,title:'Rot im Serverraum',topic:'Programmierumgebung & Variablen',code:null,steps:[
 {t:'sys',x:'Montag, 07:42'},
 {t:'m',w:'F',x:'Guten Morgen. Entschuldige die frühe Störung, aber wir haben einen Fall.'},
 {t:'m',w:'F',x:'Hausmeister Brandl hat heute um 6 Uhr im **Serverraum (Raum 0.12)** Blut gefunden. Auf dem Boden, an einem Serverschrank und an der Tür.'},
 {t:'video',w:'F',src:'assets/video/intro.mp4',title:'Was wir bisher wissen',poster:'assets/video/intro.jpg'},
 {t:'m',w:'K',x:'Und niemand weiß, von wem. Der Server ist heute Nacht übrigens auch abgestürzt. Seitdem geht das WLAN nicht. 😬'},
 {t:'m',w:'K',x:'Du bist ab heute unsere IT-Forensik. Rechts (auf dem Handy unten) ist dein Werkzeug: ein Python-Fenster, das funktioniert wie TigerJython.'},
 {t:'m',w:'F',x:'Noch etwas: Führe oben über 📓 dein **Logbuch**. Da landen deine Notizen, Spuren und Programme. Und Aufgaben mit ⭐ sind Zusatzaufgaben für Schnelle.'},
 {t:'reply',o:[['Bin dabei!',{w:'K',x:'Sehr gut. Kaffee gibt’s leider keinen, die Maschine hängt am WLAN. 🙃'}],['Blut?! Ist jemand verletzt?',{w:'F',x:'Bisher wird niemand vermisst. Genau das macht es so merkwürdig.'}]]},
 {t:'info',title:"So funktioniert das Python-Fenster",x:"Oben schreibst du dein Programm, unten erscheint die **Ausgabe**.\n▶ **Ausführen** (oder F5) startet das Programm, ■ **Stopp** bricht es ab, ↺ holt den Startcode der Aufgabe zurück.\n`print x` gibt etwas aus. Zeilen mit `#` sind Kommentare und werden ignoriert.\nRote Meldungen sind **Fehler**. Sie nennen immer die Zeile, in der Python nicht weiterkam."},
 {t:'m',w:'K',x:'Kurz bevor der Server abgestürzt ist, lief noch ein Notfallprogramm. Ich hab’s dir ins Python-Fenster gelegt.'},
 {t:'code',task:'Führe das Notfallprogramm mit ▶ <b>Ausführen</b> aus und beobachte, wo die Ergebnisse erscheinen.',
  start:'# Notfallprogramm Server – Lüfterleistung\nx = 100\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  sol:'# Notfallprogramm Server – Lüfterleistung\nx = 100\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  check:C(r=>r.out.includes('100')?true:'Im Ausgabefenster sollte etwas erscheinen.'),
  hints:['Der grüne Pfeil ▶ oben im Python-Fenster startet das Programm. Alternativ: Taste F5.']},
 {t:'ask',w:'K',q:'Wie viele Werte stehen jetzt im Ausgabefenster?',a:['7','sieben'],hints:['Zähl einfach die Zeilen im Ausgabefenster.']},
 {t:'m',w:'K',x:'Genau, 7. Ist dir was aufgefallen? Der letzte Wert ist **1** und nicht 0.5 oder noch kleiner.'},
 {t:'m',w:'F',x:'Merken: Wenn man in TigerJython eine **ganze Zahl** durch eine ganze Zahl teilt, kommt wieder eine ganze Zahl heraus. `7/2` ergibt `3`. Der Rest fällt einfach weg.'},
 {t:'code',task:'Ändere die Zeile <code>x = 100</code> in <code>x = 100.0</code> und führe das Programm erneut aus.',
  sol:'x = 100.0\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  check:C(r=>/x\s*=\s*100\.0/.test(r.code)&&L(r).length>10?true:'Schreibe x = 100.0 statt x = 100.'),
  hints:['Ändere nur die Zahl: aus 100 wird 100.0 (mit Punkt, nicht mit Komma!).']},
 {t:'ask',w:'K',q:'Und? Wie viele Werte werden jetzt ausgegeben?',a:['14','vierzehn'],hints:['Scroll im Ausgabefenster ganz nach unten und zähle.']},
 {t:'m',w:'K',x:'Richtig. Mit einer Kommazahl wird jetzt „richtig“ geteilt, bis der Wert unter 0.01 fällt.'},
 {t:'m',w:'F',x:'Ich wollte das Programm „verbessern“. Jetzt erscheint so eine rote Meldung. Schau mal bitte.'},
 {t:'code',task:'Herr Förderer hat das Programm verändert. Führe es aus und lies die Fehlermeldung genau.',
  start:'# Notfallprogramm – von Herrn Förderer "verbessert"\ny = 100\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  sol:'# Notfallprogramm – von Herrn Förderer "verbessert"\ny = 100\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  check:r=>r.err?true:'Führe das Programm einmal aus, so wie es ist.',hints:['Einfach ausführen, die Fehlermeldung ist hier gewollt.']},
 {t:'ask',w:'F',q:'In welcher Zeile meldet das Programm den Fehler?',a:['3','zeile 3'],hints:['Die Zeilennummer steht in der roten Meldung. Zeile 1 ist der Kommentar.']},
 {t:'ask',w:'F',q:'Und welcher Name ist angeblich nicht definiert?',a:['x'],hints:['Schau in die Meldung: NameError …']},
 {t:'m',w:'K',x:'Klassischer Fall: In Zeile 2 heißt die Variable `y`, danach wird aber `x` benutzt. Python kennt `x` an dieser Stelle noch gar nicht.'},
 {t:'code',task:'Repariere das Programm, sodass es wieder ohne Fehler läuft.',
  sol:'x = 100\nwhile x > 0.01:\n    print x\n    x = x/2\n',
  check:C(r=>r.out.includes('100')?true:'Das Programm soll die Werte wieder ausgeben.'),
  hints:['Alle Zeilen müssen denselben Variablennamen benutzen. Entweder überall x oder überall y.']},
 {t:'m',w:'F',x:'Danke. Ich fasse ab jetzt nur noch Akten an.'},
 {t:'m',w:'B',x:'🎤 Sprachnachricht (abgetippt): „Also, ich hab um sechs aufgeschlossen. Die Tür vom Serverraum war zu. Am Boden so Flecken. Und überall diese weißen Fusseln, so gekräuselt. Ich hab nix angefasst! … Fast nix.“'},
 {t:'clue',x:'Weiße, gekräuselte Fusseln im Serverraum.'},
 {t:'info',title:"Variablen und ihre Namen",x:"Eine **Variable** ist ein Name für einen gespeicherten Wert, wie ein beschriftetes Fach in der Asservatenkammer.\n```tropfen = 23\ntatort = \"Serverraum\"```\nDas `=` bedeutet „speichere“ und nicht „ist gleich“.\n**Regeln für Namen:**\n• nur Buchstaben, Ziffern und Unterstrich `_`\n• nicht mit einer Ziffer beginnen (`2fund` geht nicht, `fund2` schon)\n• keine Leerzeichen und keine Sonderzeichen wie `/` oder `-` (Umlaute besser vermeiden)\n• keine **Schlüsselwörter** von Python, z. B. `and`, `or`, `not`, `if`, `else`, `for`, `while`, `print`, `def`, `import`, `True`\n• Groß- und Kleinschreibung zählt: `Zeit` und `zeit` sind zwei verschiedene Variablen"},
 {t:'m',w:'F',x:'Ich lege eine digitale Spurenakte an. Dafür brauche ich Variablen. Welche dieser Namen darf ich in Python verwenden?'},
 {t:'multi',q:'Tippe alle Namen an, die als Variablennamen erlaubt sind.',items:[['and',0],['zeit',1],['class_room',1],['URL',1],['print',0],['town name',0],['global_index',1],['wetter',1],['IN/OUT',0],['2fund',0],['fund2',1]],
  ok:'Richtig. `and` und `print` sind Schlüsselwörter, `town name` hat ein Leerzeichen, `IN/OUT` einen Schrägstrich und `2fund` beginnt mit einer Ziffer.',
  hints:['Verboten sind: Schlüsselwörter von Python, Leerzeichen, Sonderzeichen wie / und eine Ziffer ganz am Anfang.']},
 {t:'info',title:"Werte speichern und ausgeben",x:"• **Text** steht in Anführungszeichen: `zeuge = \"Herr Brandl\"`\n• **Zahlen** ohne Anführungszeichen: `tropfen = 23`\n• **Kommazahlen** mit Punkt: `temperatur = 18.5`\n• Mehrere Werte mit Komma ausgeben: `print tatort, tropfen` (Python setzt automatisch Leerzeichen dazwischen)"},
 {t:'video',w:'K',src:'assets/video/variablen.mp4',title:'Variablen kurz erklärt',poster:'assets/video/variablen.jpg'},
 {t:'code',task:'Lege die Variablen für die Spurenakte an und gib sie danach mit <code>print</code> aus:<br><code>tatort</code> = Serverraum · <code>fundzeit</code> = 06:05 · <code>tropfen</code> = 23 · <code>temperatur</code> = 18.5 · <code>zeuge</code> = Herr Brandl',
  start:'# Spurenakte Fall 0.12\n',
  sol:'# Spurenakte Fall 0.12\ntatort = "Serverraum"\nfundzeit = "06:05"\ntropfen = 23\ntemperatur = 18.5\nzeuge = "Herr Brandl"\nprint tatort, fundzeit, tropfen, temperatur, zeuge\n',
  check:C(r=>{const g=r.g;
   const need=[['tatort','str','Serverraum'],['fundzeit','str','06:05'],['tropfen','int',23],['temperatur','float',18.5],['zeuge','str','Herr Brandl']];
   for(const [n,t,v] of need){if(!g[n])return 'Die Variable '+n+' fehlt.';if(g[n].t!==t)return 'Die Variable '+n+' hat den falschen Datentyp ('+g[n].t+').'+(t==='str'?' Text gehört in Anführungszeichen.':'');if(String(g[n].v).trim()!==String(v))return 'Der Wert von '+n+' stimmt noch nicht.'}
   return r.out.includes('Serverraum')?true:'Gib die Variablen am Ende noch mit print aus.'}),
  hints:['Text steht in Anführungszeichen: tatort = "Serverraum"','Zahlen ohne Anführungszeichen: tropfen = 23, Kommazahlen mit Punkt: temperatur = 18.5','Die Uhrzeit 06:05 ist keine Zahl, sondern Text!']},
 {t:'info',title:"Eingaben mit input()",x:"```code = input(\"Bitte Code eingeben\")```\nöffnet ein Eingabefenster mit dem Text in der Klammer und speichert die Eingabe in der Variablen `code`.\nIn TigerJython gilt: Tippt man eine Zahl ein, bekommt man eine Zahl. Tippt man Buchstaben ein, bekommt man Text.\nMan kann Eingabe und Ausgabe auch kombinieren: `print input(\"Code?\")`"},
 {t:'m',w:'K',x:'Nächstes Problem: Der Serverraum hat ein Türpanel mit Zahlenfeld. Bau mal nach, wie das funktioniert.'},
 {t:'code',task:'Schreibe <b>eine</b> Programmzeile, die zur Eingabe eines Codes auffordert und die Eingabe direkt wieder ausgibt.',
  start:'# Türpanel\n',sol:'print input("Code eingeben:")\n',tin:['4711'],
  check:C(r=>{if(!/input\s*\(/.test(r.code))return 'Für die Eingabe brauchst du input(...).';if(!r.inputs.length)return 'Es wurde nichts eingegeben.';return r.out.includes(String(r.inputs[0].v))?true:'Die Eingabe soll auch ausgegeben werden.'}),
  hints:['Du kannst print und input in einer Zeile kombinieren: print input("...")']},
 {t:'m',w:'F',x:'Hier der Grundriss rund um den Serverraum. Für die Akte brauche ich die Nachbarräume.'},
 {t:'doc',title:'Grundriss Erdgeschoss (Ausschnitt)',html:'PLAN'},
 {t:'info',title:"Mehrere Eingaben nacheinander",x:"Jede Eingabe bekommt ihre **eigene Variable**:\n```norden = input(\"Raum im Norden?\")\nosten = input(\"Raum im Osten?\")```\nErst wenn alle Eingaben gespeichert sind, gibst du sie gemeinsam aus."},
 {t:'code',task:'Schreibe ein Programm, das nacheinander zur Eingabe der Nachbarräume im <b>Norden, Osten, Süden und Westen</b> auffordert und danach alle vier ausgibt. Gib beim Testen die Räume aus dem Grundriss ein.',
  start:'# Nachbarräume des Serverraums\n',tin:['Biologie-Saal','Hausmeisterei','Schulweide','Flur'],
  sol:'norden = input("Raum im Norden?")\nosten = input("Raum im Osten?")\nsueden = input("Raum im Süden?")\nwesten = input("Raum im Westen?")\nprint norden, osten, sueden, westen\n',
  check:C(r=>{if(r.inputs.length<4)return 'Es sollen vier Eingaben abgefragt werden.';
   for(const i of r.inputs){if(!r.out.includes(String(i.v)))return 'Die Eingabe „'+i.v+'“ wird nicht ausgegeben.'}
   const all=r.inputs.map(i=>String(i.v).toLowerCase()).join(' ');return /bio/.test(all)&&/haus/.test(all)&&/weide/.test(all)&&/flur/.test(all)?true:'Das Programm läuft. Gib beim Testen aber die echten Räume aus dem Grundriss ein.'}),
  hints:['Speichere jede Eingabe in einer eigenen Variable, z. B. norden = input("Raum im Norden?")','Am Schluss: print norden, osten, sueden, westen']},
 {t:'ask',w:'F',q:'Laut Brandl war ein Fenster gekippt, und zwar das im Süden. Was liegt dahinter?',a:['schulweide','die schulweide','weide','die weide'],hints:['Schau im Grundriss nach, was südlich vom Serverraum liegt.']},
 {t:'clue',x:'Das Fenster zur Schulweide war gekippt.'},
 {t:'m',w:'K',x:'Ein Einbrecher, der nachts über die Schulweide schleicht und durchs Kippfenster klettert? Sportlich.'},
 {t:'code',opt:1,task:'Für die Erdkunde-Fans: Schreibe ein Programm, das nacheinander die Nachbarländer Baden-Württembergs im <b>Norden, Nordwesten, Westen, Süden und Osten</b> abfragt und am Ende alle ausgibt.',
  start:'# Nachbarländer von Baden-Württemberg\n',tin:['Hessen','Rheinland-Pfalz','Frankreich','Schweiz','Bayern'],
  sol:'n = input("Norden?")\nnw = input("Nordwesten?")\nw = input("Westen?")\ns = input("Süden?")\no = input("Osten?")\nprint n, nw, w, s, o\n',
  check:C(r=>{if(r.inputs.length<5)return 'Es sollen fünf Eingaben abgefragt werden.';for(const i of r.inputs){if(!r.out.includes(String(i.v)))return '„'+i.v+'“ wird nicht ausgegeben.'}return true}),
  hints:['Norden: Hessen, Nordwesten: Rheinland-Pfalz, Westen: Frankreich, Süden: Schweiz, Osten: Bayern.']},
 {t:'log',q:'Logbuch: Was ist eine Variable? Nenne außerdem zwei Regeln für Variablennamen.',min:30,sol:'Eine Variable ist ein Name, unter dem ein Wert gespeichert wird (z. B. tropfen = 23). Regeln: keine Leerzeichen, nicht mit Ziffer beginnen, keine Schlüsselwörter wie print.'},
 {t:'m',w:'F',x:'Für heute reicht’s. Morgen kommt der Laborbericht. Gute Arbeit, {name}!'},
 {t:'end',next:'PULLI'}
]},
/* ---------------- KAPITEL 2 ---------------- */
{nr:2,title:'Der Laborbericht',topic:'Datentypen',code:'PULLI',steps:[
 {t:'sys',x:'Dienstag, 08:10'},
 {t:'m',w:'K',x:'Moin, {name}! Das Spurensicherungs-Tablet hat Werte geschickt. Leider ein ziemliches Durcheinander.'},
 {t:'m',w:'F',x:'Bevor wir damit rechnen, müssen wir wissen, welche **Datentypen** die Werte haben.'},
 {t:'info',title:"Die vier wichtigsten Datentypen",x:"• **int** (integer): ganze Zahlen, z. B. `23`, `-4`, `102`\n• **float** (Gleitkommazahl): Zahlen mit Punkt, z. B. `18.5`, `0.01`, `20.20`\n• **str** (string, Zeichenkette): Text in Anführungszeichen, z. B. `\"Serverraum\"`, `\"Klasse 9a\"`\n• **bool** (boolean, Wahrheitswert): nur `True` oder `False`\nDer Datentyp entscheidet, was man mit einem Wert machen kann: Mit int und float kann man rechnen, mit str nicht."},
 {t:'cls',q:'Ordne jedem Wert seinen Datentyp zu.',opts:['int','float','str','bool'],items:[['45','int'],['75.375','float'],['Oktober','str'],['True','bool'],['Klasse 9a','str'],['0.01','float'],['102','int'],['False','bool'],['PC','str'],['20.20','float']],
  hints:['int = ganze Zahl, float = Kommazahl (mit Punkt), str = Text, bool = True oder False.']},
 {t:'doc',title:'Laborbericht Nr. 1',w:'L',html:'<table><tr><td>Fasern</td><td>Naturfaser, tierisch, weiß, stark gekräuselt</td></tr><tr><td>Blut</td><td>Analyse läuft noch</td></tr><tr><td>Fußspuren</td><td>keine Schuhabdrücke gefunden</td></tr></table>'},
 {t:'m',w:'F',x:'Tierische Naturfaser. Weiß. Gekräuselt. … Hausmeister Brandl trägt doch immer diesen weißen Wollpulli!'},
 {t:'clue',x:'Labor: Die Fasern sind tierische Naturfasern (Wolle?). Keine Schuhabdrücke.'},
 {t:'m',w:'K',x:'Das Tablet liefert alle Werte als Text. Damit kann man nicht rechnen. Wir müssen umwandeln.'},
 {t:'info',title:"Datentypen umwandeln",x:"• `int(x)` macht eine ganze Zahl daraus: `int(\"23\")` → `23`, `int(4.8)` → `4` (es wird abgeschnitten, nicht gerundet!)\n• `float(x)` macht eine Kommazahl daraus: `float(\"18.5\")` → `18.5`, `float(99)` → `99.0`\n• `str(x)` macht Text daraus: `str(12)` → `\"12\"`\n• `bool(x)` macht einen Wahrheitswert daraus: `bool(10>2)` → `True`"},
 {t:'video',w:'K',src:'assets/video/datentypen.mp4',title:'Text oder Zahl?',poster:'assets/video/datentypen.jpg'},
 {t:'code',task:'Wandle die Werte um und gib sie aus:<br><code>tropfen</code> = Ganzzahl aus <code>tropfen_text</code> · <code>temperatur</code> = Gleitkommazahl aus <code>temp_text</code> · <code>fleck</code> = Ganzzahl aus <code>fleck_cm</code> · <code>raum_text</code> = Zeichenkette aus <code>raum</code>',
  start:'# Werte vom Spurensicherungs-Tablet\ntropfen_text = "23"\ntemp_text = "18.5"\nfleck_cm = 4.8\nraum = 12\n\n# ab hier umwandeln und ausgeben\n',
  sol:'tropfen_text = "23"\ntemp_text = "18.5"\nfleck_cm = 4.8\nraum = 12\ntropfen = int(tropfen_text)\ntemperatur = float(temp_text)\nfleck = int(fleck_cm)\nraum_text = str(raum)\nprint tropfen, temperatur, fleck, raum_text\n',
  check:C(r=>{const g=r.g;
   const need=[['tropfen','int',23],['temperatur','float',18.5],['fleck','int',4],['raum_text','str','12']];
   for(const [n,t,v] of need){if(!g[n])return 'Die Variable '+n+' fehlt.';if(g[n].t!==t)return n+' hat noch den Datentyp '+g[n].t+'.';if(String(g[n].v)!==String(v))return 'Der Wert von '+n+' stimmt nicht.'}
   return /print/.test(r.code)?true:'Gib die umgewandelten Werte noch mit print aus.'}),
  hints:['Umwandeln geht mit int(...), float(...) und str(...).','Beispiel: tropfen = int(tropfen_text)']},
 {t:'m',w:'K',x:'Interessant: Aus 4.8 wird mit `int()` nicht 5, sondern 4. Es wird nicht gerundet, sondern abgeschnitten.'},
 {t:'quiz',w:'F',q:'Ich will’s genau wissen. Was steht nach diesen Zeilen im Ausgabefenster?',items:[['print int(15.9)','15'],['print float("20")','20.0'],['print str(55.5)','55.5'],['print bool(10>2)','True'],['print int(0.999)','0'],['print float(99)','99.0'],['print bool(7>7.5)','False']],
  hints:['int() schneidet die Nachkommastellen ab, float() hängt bei ganzen Zahlen .0 an.','bool(10>2) prüft, ob die Aussage stimmt.']},
 {t:'m',w:'W',x:'Hallo zusammen, hat zufällig jemand eine meiner Damen gesehen? Seit Sonntagabend fehlt eine. Sie ist etwas eigensinnig und geht gern ihre eigenen Wege.'},
 {t:'m',w:'F',x:'Frau Wiesel vermisst eine Kollegin?! Seit Sonntagabend?'},
 {t:'m',w:'K',x:'Oh nein. Das könnte das Blut erklären. Das wird ernst.'},
 {t:'clue',x:'Frau Wiesel vermisst seit Sonntagabend „eine ihrer Damen“.'},
 {t:'ask',w:'K',q:'Das Labor zählt die Fasern in zwei Durchgängen: a = "17" und b = "8" (beides Text). Was gibt print a + b aus?',a:['178'],hints:['Bei Text bedeutet + nicht rechnen, sondern aneinanderhängen.'],no:'Probier es im Python-Fenster aus!'},
 {t:'ask',w:'K',q:'Und was gibt print int(a) + int(b) aus?',a:['25']},
 {t:'m',w:'F',x:'Gut. Fürs Protokoll will ich zu jedem Beweisstück den Datentyp ausgegeben haben.'},
 {t:'info',title:"Den Datentyp herausfinden",x:"`type(x)` verrät den Datentyp von x:\n```print type(99)      # <type 'int'>\nprint type(\"Hallo\") # <type 'str'>```"},
 {t:'code',task:'Schreibe Programmzeilen, die den Datentyp dieser Werte ermitteln und ausgeben: <code>99</code>, <code>"Stuttgart"</code>, <code>True</code>, <code>30.6</code>, <code>False</code>, <code>100.0</code>',
  start:'# Datentypen fürs Protokoll\n',
  sol:'print type(99)\nprint type("Stuttgart")\nprint type(True)\nprint type(30.6)\nprint type(False)\nprint type(100.0)\n',
  check:C(r=>{const exp=["<type 'int'>","<type 'str'>","<type 'bool'>","<type 'float'>","<type 'bool'>","<type 'float'>"];const l=L(r);
   for(let i=0;i<6;i++){if(l[i]!==exp[i])return 'Zeile '+(i+1)+' der Ausgabe sollte '+exp[i]+' sein.'}return /type\s*\(/.test(r.code)?true:'Benutze type(...).'}),
  hints:['Den Datentyp liefert type(...). Beispiel: print type(99)','"Stuttgart" braucht Anführungszeichen, sonst sucht Python eine Variable namens Stuttgart.']},
 {t:'quiz',opt:1,w:'K',q:'Teilen mit Tücken: Was wird ausgegeben?',items:[['print 7/2','3'],['print 7.0/2','3.5'],['print 7/2.0','3.5'],['print float(7)/2','3.5'],['print float(7/2)','3.0']],
  hints:['Sobald eine der beiden Zahlen eine Kommazahl ist, wird „richtig“ geteilt.','Bei float(7/2) wird zuerst 7/2 ganzzahlig gerechnet.']},
 {t:'m',w:'B',x:'Ich hab gehört, ihr redet über meinen Pulli. Der ist GRAU. Und aus Polyester. Steht sogar auf dem Etikett.'},
 {t:'m',w:'F',x:'Das sagt er jetzt …'},
 {t:'log',q:'Logbuch: Erkläre die Datentypen int, float, str und bool mit je einem Beispiel aus unserem Fall.',min:40,sol:'int: tropfen = 23, float: temperatur = 18.5, str: tatort = "Serverraum", bool: fenster_gekippt = True'},
 {t:'log',q:'Logbuch (Ermittlung): Wen verdächtigst du im Moment und warum?',min:15,sol:'(freie Antwort)'},
 {t:'m',w:'K',x:'Morgen knacken wir das Türschloss-Protokoll. Dann wissen wir, wer nachts drin war. Bis dann!'},
 {t:'end',next:'KABEL'}
]},
/* ---------------- KAPITEL 3 ---------------- */
{nr:3,title:'Der Türcode',topic:'Operatoren',code:'KABEL',steps:[
 {t:'sys',x:'Mittwoch, 07:55'},
 {t:'m',w:'K',x:'Das Türpanel vom Serverraum ist seit dem Absturz gesperrt. Es zeigt nur noch diese Rechnungen an. 🙄'},
 {t:'info',title:"Rechenoperatoren",x:"`+` plus · `-` minus · `*` mal · `/` geteilt\n`//` **ganzzahlige Division**: `80 // 3` → `26`\n`%` **Rest** der Division (Modulo): `25 % 4` → `1`\n`**` **Potenz**: `2 ** 5` → `32`\nReihenfolge: zuerst `**`, dann `* / // %`, zuletzt `+ -`. Klammern gehen immer vor."},
 {t:'video',w:'K',src:'assets/video/operatoren.mp4',title:'Was machen //, % und **?',poster:'assets/video/operatoren.jpg'},
 {t:'quiz',w:'K',q:'Was gibt jede Zeile aus?',items:[['a) print 100 + 25','125'],['b) print 2 ** 5','32'],['c) print 80 // 3','26'],['d) print 25 % 4','1'],['e) print 3 * 5 + 8','23'],['f) print 3 ** 3 % 5','2'],['g) print 60 / 5 - 2','10'],['h) print 3 * 15 // 4','11']],
  hints:['** ist „hoch“, // ist ganzzahlige Division, % ist der Rest der Division.','Punkt vor Strich gilt auch hier. ** wird vor *, /, // und % berechnet.']},
 {t:'m',w:'K',x:'Auf dem Display steht: „CODE = c d f“. Also die Ergebnisse von c), d) und f) hintereinander.'},
 {t:'ask',w:'K',q:'Wie lautet der Türcode?',a:['2612','26 1 2','26-1-2'],hints:['c) war 26, d) war 1, f) war 2.']},
 {t:'m',w:'K',x:'Klick. Tür ist offen. Und es riecht hier drin … irgendwie nach Heu?'},
 {t:'clue',x:'Im Serverraum riecht es nach Heu.'},
 {t:'m',w:'F',x:'Im Türsystem gibt es eine Liste, wer eine Schlüsselkarte hat. Prüfen wir das mit dem `in`-Operator. Zum Aufwärmen ein paar Beispiele:'},
 {t:'info',title:"in und not in",x:"`x in liste` prüft, ob x in der Liste vorkommt, und liefert `True` oder `False`.\nBei Text prüft `in`, ob die Zeichenfolge irgendwo im Text steckt: `\"AB\" in \"RHABARBER\"` → `True`\n`not in` ist das Gegenteil."},
 {t:'quiz',w:'F',q:'True oder False?',items:[['print 5 in [2, 4, 6, 8]','False'],['print "AB" in "RHABARBER"','True'],['print 10 not in [10, 20, 30, 40]','False'],['print "T" in ["H", "O", "R", "B"]','False'],['print "N" not in "STUTTGART"','True'],['print 1 in [-2, -1, 0, 1, 2]','True'],['print 10**2 not in [500, 1000, 1500]','True'],['print 10 % 3 in [3, 6, 9]','False']],
  hints:['Bei Text prüft in, ob die Zeichenfolge irgendwo im Text vorkommt.','10 % 3 ist 1. Ist 1 in der Liste [3, 6, 9]?']},
 {t:'doc',title:'Protokoll Schlüsselkarten Serverraum',html:'<table><tr><th>Tag</th><th>Zeit</th><th>Karte</th></tr><tr><td>So</td><td>18:40</td><td>Wiesel</td></tr><tr><td>So</td><td>18:52</td><td>Wiesel</td></tr><tr><td>Mo</td><td>06:02</td><td>Brandl</td></tr><tr><td>Mo</td><td>07:58</td><td>Förderer</td></tr></table>'},
 {t:'m',w:'F',x:'Frau Wiesel war am Sonntagabend im Serverraum? Was wollte die denn da?'},
 {t:'m',w:'W',x:'Ich hab nur das Futter für meine Damen in den Kühlraum daneben gebracht. Die Tür dort klemmt, da geh ich immer durch den Serverraum. Ganz normal!'},
 {t:'info',title:"Logische Operatoren",x:"• `a and b`: nur True, wenn **beide** wahr sind\n• `a or b`: True, wenn **mindestens eine** Seite wahr ist\n• `not a`: dreht den Wahrheitswert um\nVergleiche: `<` `>` `<=` `>=` `==` (gleich) `!=` (ungleich)"},
 {t:'quiz',w:'F',q:'Logik fürs Alibi: True oder False?',items:[['print 7>5 and 14>7','True'],['print 3<8 or 3>8','True'],['print not 10<12','False'],['print 20>10 and not 10>5','False']],
  hints:['and: beide Seiten müssen stimmen. or: eine Seite reicht. not dreht um.']},
 {t:'info',title:"Texte verbinden: + oder Komma",x:"• Mit **Komma** im print setzt Python automatisch ein Leerzeichen: `print \"Raum\", 12` → `Raum 12`\n• Mit **+** werden Texte direkt aneinandergeklebt, ohne Leerzeichen: `\"Raum\" + \"12\"` → `Raum12`\n• Mit `+` darf man nur Text mit Text verbinden. Zahlen vorher umwandeln: `\"Raum\" + str(12)`"},
 {t:'m',w:'K',x:'Ich schreibe den Bericht automatisch. Aber irgendwas stimmt mit meinen Leerzeichen nicht:'},
 {t:'m',w:'K',x:'```ort = "Serverraum"\nnr = 12\netage = "EG"\nprint "Tatort:", ort\nprint "Raum" + str(nr) + "im" + etage```'},
 {t:'ask',w:'K',q:'Was gibt die letzte Zeile genau aus?',a:['Raum12imEG'],exact:1,hints:['Mit + werden Texte ohne Leerzeichen aneinandergehängt. Mit Komma kommt ein Leerzeichen dazwischen.']},
 {t:'m',w:'F',x:'Wir brauchen Zeugenaussagen. Bau ein kleines Formular dafür.'},
 {t:'code',task:'Schreibe ein Programm, das den <b>Namen</b> und die <b>Uhrzeit</b> abfragt und beides in der Form <code>X war um Y Uhr im Gebäude.</code> ausgibt. Teste es mit einer Zahl als Uhrzeit, z. B. 6.',
  start:'# Zeugenaussage\n',tin:['Herr Brandl','6'],
  sol:'name = input("Name?")\nzeit = input("Uhrzeit?")\nprint name, "war um", zeit, "Uhr im Gebäude."\n',
  check:C(r=>{if(r.inputs.length<2)return 'Es sollen zwei Eingaben abgefragt werden.';const [a,b]=r.inputs;
   if(!r.out.includes(String(a.v))||!r.out.includes(String(b.v)))return 'Name und Uhrzeit sollen in der Ausgabe vorkommen.';
   return /war um/.test(r.out)&&/Uhr im Geb/.test(r.out)?true:'Die Ausgabe soll lauten: X war um Y Uhr im Gebäude.'}),
  hints:['name = input("Name?") und zeit = input("Uhrzeit?")','Wenn man eine Zahl eingibt, liefert input() in TigerJython eine Zahl. Mit Komma im print gibt’s keinen Ärger: print name, "war um", zeit, "Uhr im Gebäude."']},
 {t:'m',w:'K',x:'Und zum Schluss der offizielle Satz für die Akte. Diesmal bitte mit dem `+`-Operator.'},
 {t:'code',task:'Verkette die fünf Variablen mit <code>+</code>, sodass genau dieser Satz ausgegeben wird:<br><code>Am 4. Dezember wurden 23 Blutstropfen gefunden.</code>',
  start:'# Bericht für die Akte\ntext1 = "Am"\ntag = 4\ntext2 = ". Dezember wurden"\nanzahl = 23\ntext3 = "Blutstropfen gefunden."\n\n',
  sol:'text1 = "Am"\ntag = 4\ntext2 = ". Dezember wurden"\nanzahl = 23\ntext3 = "Blutstropfen gefunden."\nprint text1 + " " + str(tag) + text2 + " " + str(anzahl) + " " + text3\n',
  check:C(r=>{if(!/\+/.test(r.code)||!/str\s*\(/.test(r.code))return 'Benutze + und str(...).';
   const l=last(r);return l==='Am 4. Dezember wurden 23 Blutstropfen gefunden.'?true:'Die Ausgabe ist noch „'+l+'“. Achte auf die Leerzeichen!'}),
  hints:['Zahlen umwandeln: str(tag)','Leerzeichen musst du selbst einfügen: text1 + " " + str(tag) + …']},
 {t:'quiz',opt:1,w:'K',q:'Für Rechenprofis: Was wird ausgegeben?',items:[['print 17 % 5','2'],['print 2 ** 10','1024'],['print 7 // 2 * 2','6'],['print 2 + 3 * 4 ** 2','50'],['print (2 + 3) * 4','20']],
  hints:['Reihenfolge: zuerst **, dann *, /, //, %, zuletzt + und -.']},
 {t:'m',w:'B',x:'Ich hab im Serverraum noch was gefunden. Ein Netzwerkkabel. Durchgebissen. Also so richtig angeknabbert.'},
 {t:'clue',x:'Ein angeknabbertes Netzwerkkabel. Deshalb ist das WLAN ausgefallen.'},
 {t:'m',w:'W',x:'Meine Rosi ist immer noch nicht aufgetaucht. Sie knabbert leider gern an Sachen, die sie nicht soll …'},
 {t:'m',w:'F',x:'Rosi … ROSI? Unsere IT-Administratorin heißt doch **Rosemarie Kabel**!'},
 {t:'m',w:'K',x:'Und die ist seit Montag nicht im Dienst erschienen! Und sie knabbert IMMER an ihren Kugelschreibern!! 😱'},
 {t:'clue',x:'IT-Administratorin Rosemarie Kabel ist seit Montag nicht erschienen.'},
 {t:'log',q:'Logbuch: Was berechnen die Operatoren //, % und **? Gib zu jedem ein Beispiel.',min:30,sol:'// ganzzahlige Division: 80 // 3 = 26, % Rest: 25 % 4 = 1, ** Potenz: 2 ** 5 = 32'},
 {t:'m',w:'F',x:'Morgen nehmen wir uns ihren Rechner vor. Sie hat ein Skript hinterlassen. Ohne einen einzigen Kommentar, natürlich.'},
 {t:'end',next:'KOMMENTAR'}
]},
/* ---------------- KAPITEL 4 ---------------- */
{nr:4,title:'Das Skript der Admin',topic:'Kommentare & erste Verzweigungen',code:'KOMMENTAR',steps:[
 {t:'sys',x:'Donnerstag, 08:00'},
 {t:'m',w:'K',x:'Ich bin an Frau Kabels Rechner. Sie hat ein Programm zur **Fleckanalyse** geschrieben. Die Blutflecken sind ja ziemlich rund.'},
 {t:'m',w:'F',x:'Und natürlich heißen alle Variablen `a`, `b` und `c`. Kein einziger Kommentar. Ich verstehe nur Bahnhof.'},
 {t:'info',title:"Kommentare und sprechende Namen",x:"Alles hinter `#` ist ein **Kommentar**. Python ignoriert es, Menschen lesen es.\n```# Umfang aus dem Durchmesser berechnen\numfang = 3.14 * durchmesser```\n**Sprechende Namen** wie `umfang` statt `b` sagen sofort, was gespeichert ist.\nGanze Blöcke kann man zwischen `\"\"\"` und `\"\"\"` auskommentieren."},
 {t:'code',task:'Mach das Programm lesbar: Gib den Variablen <b>sprechende Namen</b> und schreibe über jede Zeile einen <b>Kommentar</b> mit <code>#</code>. Teste es mit dem Durchmesser des größten Flecks: <code>4.8</code>',
  start:'a = input("Durchmesser eingeben")\nb = 3.14 * a\nc = 3.14/4 * a**2\nprint "Durchmesser: ", a\nprint "Umfang: ", b\nprint "Fläche: ", c\n',tin:['4.8'],
  sol:'# Durchmesser abfragen\ndurchmesser = input("Durchmesser eingeben")\n# Umfang berechnen\numfang = 3.14 * durchmesser\n# Fläche berechnen\nflaeche = 3.14/4 * durchmesser**2\n# Ergebnisse ausgeben\nprint "Durchmesser: ", durchmesser\nprint "Umfang: ", umfang\nprint "Fläche: ", flaeche\n',
  check:C(r=>{if(['a','b','c'].some(n=>r.g[n]))return 'Es gibt noch Variablen mit den Namen a, b oder c.';
   if((r.code.match(/#/g)||[]).length<3)return 'Schreibe mindestens drei Kommentare mit #.';if(!r.inputs.length||Number(r.inputs[0].v)!==4.8)return 'Teste mit dem Durchmesser 4.8.';
   return /15\.07/.test(r.out)?true:'Die Ausgabe sollte den Umfang 15.072 enthalten.'}),
  hints:['Sprechende Namen sind z. B. durchmesser, umfang, flaeche.','Ein Kommentar beginnt mit # und wird von Python ignoriert: # Umfang berechnen']},
 {t:'ask',w:'K',q:'Wie groß ist die Fläche des Flecks (auf zwei Nachkommastellen)?',a:['18.09','18.08'],hints:['Lies die letzte Zeile der Ausgabe.']},
 {t:'m',w:'F',x:'Ein Fleck mit 18 Quadratzentimetern. Das ist nicht nur ein Kratzer.'},
 {t:'ask',opt:1,w:'K',q:'Mit welchem Zeichen kann man in TigerJython einen ganzen Block auf einmal auskommentieren? (Tipp: drei gleiche Zeichen am Anfang und am Ende)',a:['"""',"'''",'drei anführungszeichen'],fn:v=>/"""|'''|anführungs/.test(v.toLowerCase()),hints:['Ein Blockkommentar steht zwischen """ und """.']},
 {t:'m',w:'K',x:'Noch was: Frau Kabel hat einen Temperaturwächter für den Serverraum programmiert. Leider ist genau dieser Teil gelöscht.'},
 {t:'m',w:'F',x:'Dafür brauchst du **Verzweigungen**: `if` (wenn), `elif` (sonst wenn) und `else` (sonst). Achtung, Doppelpunkt und Einrückung nicht vergessen!'},
 {t:'info',title:"Verzweigungen: if, elif, else",x:"```if temp < 18:\n    print \"zu kalt\"\nelif temp <= 27:\n    print \"ok\"\nelse:\n    print \"Alarm\"```\n• Nach jeder Bedingung steht ein **Doppelpunkt**.\n• Was dazugehört, wird mit **4 Leerzeichen eingerückt** (Tab-Taste).\n• Python prüft von oben nach unten und führt nur den **ersten** passenden Zweig aus.\n• `elif` und `else` sind optional."},
 {t:'video',w:'F',src:'assets/video/verzweigung.mp4',title:'So läuft eine Verzweigung ab',poster:'assets/video/verzweigung.jpg'},
 {t:'code',task:'Schreibe den Temperaturwächter neu. Das Programm fragt nach einer Temperatur und gibt aus:<br>unter 18 → <code>zu kalt</code> · 18 bis 27 → <code>ok</code> · über 27 → <code>Alarm</code>',
  start:'# Temperaturwächter Serverraum\n',tin:['30'],
  sol:'temp = input("Temperatur?")\nif temp < 18:\n    print "zu kalt"\nelif temp <= 27:\n    print "ok"\nelse:\n    print "Alarm"\n',
  check:C(r=>{if(!/\bif\b/.test(r.code)||!/\belif\b/.test(r.code)||!/\belse\b/.test(r.code))return 'Benutze if, elif und else.';
   if(!r.inputs.length)return 'Es fehlt die Eingabe.';const v=Number(r.inputs[0].v);if(isNaN(v))return 'Gib zum Testen eine Zahl ein.';
   const o=r.out.toLowerCase(),exp=v<18?'zu kalt':(v<=27?'ok':'alarm');return o.includes(exp)?true:'Bei '+v+' Grad sollte „'+exp+'“ ausgegeben werden.'}),
  hints:['if temp < 18: … elif temp <= 27: … else: …','Achte auf den Doppelpunkt und das Einrücken mit 4 Leerzeichen.']},
 {t:'m',w:'K',x:'Das Protokoll des Wächters von Sonntagnacht ist noch da:'},
 {t:'doc',title:'Temperaturprotokoll Serverraum, Sonntag',html:'<table><tr><th>Zeit</th><th>°C</th></tr><tr><td>21:00</td><td>19.5</td></tr><tr><td>22:00</td><td>19.6</td></tr><tr><td>22:15</td><td>21.9</td></tr><tr><td>23:00</td><td>22.4</td></tr><tr><td>06:00</td><td>22.1</td></tr></table>'},
 {t:'ask',w:'F',q:'Seit wann ist es im Serverraum plötzlich wärmer? Gib die Uhrzeit aus dem Protokoll an.',a:['22:15','22.15','2215','22:15 uhr'],hints:['Wo springt die Temperatur deutlich nach oben?']},
 {t:'m',w:'K',x:'Server erzeugen gleichmäßig Wärme. Ein plötzlicher Anstieg heißt: Ab 22:15 Uhr war da **jemand** im Raum. Und zwar die ganze Nacht.'},
 {t:'clue',x:'Ab Sonntag 22:15 Uhr war jemand im Serverraum (Temperaturanstieg). Keine Schlüsselkarte benutzt.'},
 {t:'m',w:'F',x:'Keine Schlüsselkarte, aber ein Kippfenster zur Weide … Jemand ist durchs Fenster gekommen.'},
 {t:'sys',x:'Neue Nachricht von: Rosemarie Kabel'},
 {t:'m',w:'R',x:'Hallo? Ich habe 14 verpasste Anrufe. Ich bin seit Montag auf Fortbildung in Stuttgart, das stand doch im Kalender?! Was ist los?'},
 {t:'m',w:'K',x:'Sie lebt!! 🎉 Ich nehme alles zurück, was ich über Kugelschreiber gesagt habe.'},
 {t:'m',w:'F',x:'Dann bleibt die Frage: Wessen Blut ist es? Und wer ist Frau Wiesels vermisste „Dame“?'},
 {t:'clue',x:'Frau Kabel ist seit Montag auf Fortbildung. Sie ist nicht die Vermisste.'},
 {t:'log',q:'Logbuch: Wozu sind Kommentare und sprechende Variablennamen gut? Schreib es so, dass Frau Kabel es versteht. 😉',min:30,sol:'Damit andere (und man selbst später) den Code schnell verstehen. Kommentare beginnen mit # und werden nicht ausgeführt.'},
 {t:'m',w:'F',x:'Morgen geht’s um die Zugangsregeln. Da steckt noch mehr if und else drin.'},
 {t:'end',next:'WAECHTER'}
]},
/* ---------------- KAPITEL 5 ---------------- */
{nr:5,title:'Wer durfte rein?',topic:'Verzweigungen',code:'WAECHTER',steps:[
 {t:'sys',x:'Donnerstag, 10:15'},
 {t:'m',w:'K',x:'Frau Kabel hat das komplette Türsystem mit Verzweigungen programmiert. Bevor wir da reinschauen, ein kurzes Training.'},
 {t:'m',w:'K',x:'```x = 7\nif x > 10:\n    print "A"\nelif x > 5:\n    print "B"\nelse:\n    print "C"```'},
 {t:'ask',w:'K',q:'Was wird ausgegeben?',a:['B'],hints:['x > 10 stimmt nicht. Was ist mit x > 5?']},
 {t:'m',w:'K',x:'```t = 30\nif t > 18:\n    print "ok"\nelif t > 27:\n    print "Alarm"```'},
 {t:'ask',w:'K',q:'Und hier? (Achtung, Falle!)',a:['ok'],no:'Lies genau: Welche Bedingung wird zuerst geprüft?',hints:['Python prüft von oben nach unten und nimmt den ERSTEN Zweig, der passt. Danach wird nichts mehr geprüft.']},
 {t:'m',w:'F',x:'Genau das ist die Falle: Bei 30 Grad würde dieses Programm „ok“ melden. Die **Reihenfolge** der Bedingungen ist entscheidend.'},
 {t:'video',w:'F',src:'assets/video/reihenfolge.mp4',title:'Die Reihenfolge entscheidet',poster:'assets/video/reihenfolge.jpg'},
 {t:'m',w:'K',x:'```z = 12\nif z % 2 == 0:\n    print "gerade"\nif z > 10:\n    print "groß"\nelse:\n    print "klein"```'},
 {t:'ask',w:'K',q:'Was wird hier ausgegeben? (Zwei Wörter)',fn:v=>norm(v).replace(/[^a-zß]/g,'')==='geradegroß'||norm(v).replace(/[^a-z]/g,'')==='geradegross',sol:'gerade groß',no:'Achtung: Hier stehen zwei getrennte if-Blöcke, kein elif.',hints:['Zwei einzelne if-Anweisungen werden beide geprüft.']},
 {t:'m',w:'F',x:'Das Türpanel akzeptiert nur ganze Zahlen als Code. Bau eine Prüfung, die erkennt, was eingegeben wurde.'},
 {t:'info',title:"Datentyp in einer Bedingung prüfen",x:"```if type(x) == int:```\nprüft, ob x eine ganze Zahl ist. Genauso funktionieren `float` und `str`.\nAchtung: Vergleichen mit `==` (zwei Gleichheitszeichen), speichern mit `=` (eins)."},
 {t:'code',task:'Schreibe ein Programm, das zur Eingabe einer Zahl auffordert. Ist sie eine <b>Ganzzahl</b>, gib <code>x ist eine ganze Zahl</code> aus, ist sie eine <b>Gleitkommazahl</b>, gib <code>x ist eine Gleitkommazahl</code> aus. Sonst: <code>Hast du wirklich eine Zahl eingegeben?</code><br>Teste mit 12, 4.5 und Hallo.',
  start:'# Prüfung Türpanel\n',tin:['4.5'],
  sol:'x = input("Zahl eingeben")\nif type(x) == int:\n    print x, "ist eine ganze Zahl"\nelif type(x) == float:\n    print x, "ist eine Gleitkommazahl"\nelse:\n    print "Hast du wirklich eine Zahl eingegeben?"\n',
  check:C(r=>{if(!r.inputs.length)return 'Es fehlt die Eingabe.';const t=r.inputs[0].t;if(!/type\s*\(/.test(r.code))return 'Den Datentyp prüfst du mit type(x) == int.';
   const exp=t==='int'?/ganze Zahl/:t==='float'?/Gleitkomma/:/wirklich/i;return exp.test(r.out)?true:'Bei der Eingabe „'+r.inputs[0].v+'“ passt die Meldung noch nicht.'}),
  hints:['if type(x) == int: …','elif type(x) == float: …  else: …']},
 {t:'m',w:'K',x:'Die Spurensicherung hat zwei Flecken vermessen. Wir brauchen einen Vergleich.'},
 {t:'code',task:'Das Programm fragt nach dem Durchmesser von <b>Fleck 1</b> und <b>Fleck 2</b> und gibt aus: <code>Fleck 1 ist größer</code>, <code>Fleck 2 ist größer</code> oder <code>Beide sind gleich groß</code>.',
  start:'# Fleckvergleich\n',tin:['3.2','4.8'],
  sol:'f1 = input("Durchmesser Fleck 1?")\nf2 = input("Durchmesser Fleck 2?")\nif f1 > f2:\n    print "Fleck 1 ist größer"\nelif f2 > f1:\n    print "Fleck 2 ist größer"\nelse:\n    print "Beide sind gleich groß"\n',
  check:C(r=>{if(r.inputs.length<2)return 'Es sollen zwei Werte abgefragt werden.';const a=Number(r.inputs[0].v),b=Number(r.inputs[1].v);
   const exp=a>b?/Fleck 1 ist gr/:b>a?/Fleck 2 ist gr/:/gleich/;return exp.test(r.out)?true:'Bei '+a+' und '+b+' passt die Meldung noch nicht.'}),
  hints:['Drei Fälle: if f1 > f2 … elif f2 > f1 … else …']},
 {t:'doc',title:'Preisliste Tatortreinigung „BlitzBlank“',html:'<table><tr><th>Fleckfläche</th><th>Preis pro cm²</th></tr><tr><td>bis 10 cm²</td><td>2.00 €</td></tr><tr><td>über 10 bis 20 cm²</td><td>3.00 €</td></tr><tr><td>über 20 cm²</td><td>4.00 €</td></tr></table>'},
 {t:'m',w:'B',x:'Wer zahlt eigentlich die Reinigung? Ich wisch das nicht weg!'},
 {t:'code',task:'Schreibe ein Programm, das nach der Fleckfläche fragt und mit dem passenden Preis aus der Preisliste die <b>Reinigungskosten</b> berechnet und ausgibt.',
  start:'# Reinigungskosten\n',tin:['18.09'],
  sol:'flaeche = input("Fleckfläche in cm²?")\nif flaeche <= 10:\n    preis = flaeche * 2\nelif flaeche <= 20:\n    preis = flaeche * 3\nelse:\n    preis = flaeche * 4\nprint "Kosten:", preis, "Euro"\n',
  check:C(r=>{if(!r.inputs.length)return 'Es fehlt die Eingabe.';const v=Number(r.inputs[0].v);if(isNaN(v))return 'Gib eine Zahl ein.';const exp=v*(v<=10?2:v<=20?3:4);
   return nums(r.out).some(n=>near(n,exp))?true:'Bei '+v+' cm² sollten '+(Math.round(exp*100)/100)+' Euro herauskommen.'}),
  hints:['Grenzen genau lesen: bis 10 heißt <= 10.','preis = flaeche * 3 für den mittleren Bereich.']},
 {t:'ask',w:'B',q:'Was kostet die Reinigung des großen Flecks (18.09 cm²)? (in Euro)',a:['54.27'],hints:['Gib 18.09 in dein Programm ein.']},
 {t:'m',w:'F',x:'Herr Brandl, wo waren Sie eigentlich am Sonntagabend?'},
 {t:'m',w:'B',x:'Kegeln! Mit der ganzen Familie. Hier ist der Beleg.'},
 {t:'doc',title:'Kegelcenter „Alle Neune“ · Familientagesticket',html:'<table><tr><td>1 Erwachsener + 1 Kind</td><td>28 €</td></tr><tr><td>2 Erwachsene + bis zu 2 Kinder</td><td>44 €</td></tr><tr><td>jedes weitere Kind (max. 4)</td><td>12 €</td></tr></table><p style="margin:8px 0 0"><b>Beleg Brandl:</b> So, 19:30–23:10 · 2 Erwachsene, 3 Kinder · <b>56,00 €</b></p>'},
 {t:'quiz',w:'F',q:'Bevor wir programmieren: Erstelle die Preistabelle. Was kostet das Familienticket?',items:[['1 Erwachsener + 1 Kind','28'],['1 Erwachsener + 3 Kinder','52'],['2 Erwachsene + 1 Kind','44'],['2 Erwachsene + 4 Kinder','68'],['2 Erwachsene + 6 Kinder','92']],
  hints:['Ein Erwachsener hat 1 Kind inklusive, zwei Erwachsene haben 2 Kinder inklusive.','Jedes weitere Kind kostet 12 €.']},
 {t:'info',title:"Verzweigung in der Verzweigung",x:"Eine Verzweigung kann in einer anderen stecken. Dann wird sie **noch weiter eingerückt**:\n```if erwachsene <= 2:\n    kinder = input(\"Kinder?\")\n    if kinder > 6:\n        print \"zu viele\"\nelse:\n    print \"Einzeltickets kaufen\"```\nTipp: Erst eine Tabelle mit allen Fällen machen, dann programmieren."},
 {t:'code',task:'Schreibe den Ticketrechner: Er fragt nach der Anzahl der <b>Erwachsenen</b> (bei mehr als 2: Meldung <code>Bitte zusätzliche Einzeltickets kaufen.</code>), dann nach der Anzahl der <b>Kinder</b> (bei mehr als 4 weiteren Kindern: dieselbe Meldung). Sonst gibt er Erwachsene, Kinder und den <b>Preis</b> aus. Teste mit Brandls Familie.',
  start:'# Familientagesticket Kegelcenter\n',tin:['2','3'],
  sol:'erwachsene = input("Anzahl Erwachsene?")\nif erwachsene > 2 or erwachsene < 1:\n    print "Bitte zusätzliche Einzeltickets kaufen."\nelse:\n    kinder = input("Anzahl Kinder?")\n    if erwachsene == 1:\n        preis = 28\n        inklusive = 1\n    else:\n        preis = 44\n        inklusive = 2\n    extra = kinder - inklusive\n    if extra < 0:\n        extra = 0\n    if extra > 4:\n        print "Bitte zusätzliche Einzeltickets kaufen."\n    else:\n        preis = preis + extra * 12\n        print "Erwachsene:", erwachsene, "Kinder:", kinder, "Preis:", preis, "Euro"\n',
  check:C(r=>{if(!r.inputs.length)return 'Es fehlt die Eingabe.';const e=Number(r.inputs[0].v);
   if(e>2||e<1)return /Einzel/i.test(r.out)?true:'Bei '+e+' Erwachsenen soll auf Einzeltickets hingewiesen werden.';
   if(r.inputs.length<2)return 'Frag auch nach der Anzahl der Kinder.';const k=Number(r.inputs[1].v);const inc=e===1?1:2;const ex=Math.max(0,k-inc);
   if(ex>4)return /Einzel/i.test(r.out)?true:'Bei '+k+' Kindern soll auf Einzeltickets hingewiesen werden.';
   const p=(e===1?28:44)+12*ex;return ints(r.out).includes(p)?true:'Bei '+e+' Erwachsenen und '+k+' Kindern sollte der Preis '+p+' Euro sein.'}),
  hints:['Zuerst die Erwachsenen prüfen. Nur wenn es 1 oder 2 sind, nach den Kindern fragen (das ist eine Verzweigung in der Verzweigung).','extra = kinder - inklusive, wobei inklusive 1 oder 2 ist.','preis = grundpreis + extra * 12']},
 {t:'ask',w:'F',q:'Stimmt Brandls Beleg über 56 Euro für 2 Erwachsene und 3 Kinder? (ja/nein)',a:['ja','ja stimmt','stimmt'],hints:['Gib 2 und 3 in deinen Ticketrechner ein.']},
 {t:'m',w:'F',x:'Mist. Dann war Brandl bis 23:10 Uhr beim Kegeln. Er hat ein Alibi.'},
 {t:'clue',x:'Hausmeister Brandl hat ein Alibi: Kegeln bis 23:10 Uhr (Beleg geprüft).'},
 {t:'code',opt:1,task:'Zugangsprüfung: Das Programm fragt nach dem <b>Kartennamen</b> und der <b>PIN</b>. Nur <code>Wiesel</code> mit PIN <code>1234</code> und <code>Brandl</code> mit PIN <code>4321</code> bekommen <code>Zutritt</code>, alle anderen <code>Kein Zutritt</code>. Benutze <code>and</code> und <code>or</code>.',
  start:'# Zugangsprüfung\n',tin:['Wiesel','1234'],
  sol:'karte = input("Karte?")\npin = input("PIN?")\nif (karte == "Wiesel" and pin == 1234) or (karte == "Brandl" and pin == 4321):\n    print "Zutritt"\nelse:\n    print "Kein Zutritt"\n',
  check:C(r=>{if(r.inputs.length<2)return 'Es sollen Karte und PIN abgefragt werden.';const k=String(r.inputs[0].v),p=Number(r.inputs[1].v);
   const ok=(k==='Wiesel'&&p===1234)||(k==='Brandl'&&p===4321);const o=r.out;
   if(!/\band\b/.test(r.code))return 'Benutze and.';return ok?(/Zutritt/.test(o)&&!/Kein Zutritt/.test(o)?true:'Hier sollte „Zutritt“ erscheinen.'):(/Kein Zutritt/.test(o)?true:'Hier sollte „Kein Zutritt“ erscheinen.')}),
  hints:['if (karte == "Wiesel" and pin == 1234) or (…): …','Die PIN ist eine Zahl, also ohne Anführungszeichen vergleichen.']},
 {t:'log',q:'Logbuch: Warum ist bei if/elif die Reihenfolge der Bedingungen wichtig? Erkläre es am Beispiel des Temperaturwächters.',min:40,sol:'Python nimmt den ersten passenden Zweig. Wenn zuerst t > 18 geprüft wird, kommt man bei 30 Grad nie zum Alarm.'},
 {t:'log',q:'Logbuch (Ermittlung): Brandl hat ein Alibi, Frau Kabel war in Stuttgart. Wer oder was könnte durchs Kippfenster gekommen sein?',min:15,sol:'(freie Antwort)'},
 {t:'m',w:'R',x:'Übrigens: Es gibt eine Kamera am Weidenfenster. Das Archiv ist mit einem Passwort gesichert, das jede Nacht per Zufall neu erzeugt wird. Viel Glück. 😇'},
 {t:'end',next:'WUERFEL'}
]},
