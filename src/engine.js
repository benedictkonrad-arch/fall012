{
/* ===================== HILFSFUNKTIONEN ===================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Code und Codeblöcke werden vorher weggepackt, damit ** darin (Potenz) nicht als fett gilt */
const md=s=>{const keep=[];const k=x=>'\u0000'+(keep.push(x)-1)+'\u0000';let h=esc(s);
 h=h.replace(/```([\s\S]*?)```/g,(m,c)=>k('<pre>'+c+'</pre>')).replace(/`([^`]+)`/g,(m,c)=>k('<code>'+c+'</code>'));
 h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');return h.replace(/\u0000(\d+)\u0000/g,(m,n)=>keep[n])};
window.norm=s=>String(s).toLowerCase().replace(/"/g,"'").replace(/\s+/g,'').replace(/^'|'$/g,'').replace(/,(?=\d)/g,'.');
/* Ein Punkt (oder !) am Ende der Antwort zählt nicht als Fehler, außer die richtige Antwort endet selbst so */
const sameA=(a,v,f)=>f(a)===f(v)||(!/[.!]$/.test(String(a).trim())&&f(a)===f(String(v).trim().replace(/[.!]+$/,'')));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NOPE=['Hm, das passt noch nicht.','Nicht ganz. Schau nochmal genau hin.','Leider falsch. Probier’s nochmal, oder hol dir einen Tipp.','Knapp daneben ist auch vorbei. 😉'];
const strip=h=>String(h).replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');

/* ===================== VIDEOS ===================== */
/* Videos bekommen KEINE eigene Schrittnummer: Sie werden hier an den Schritt davor gehängt (st.vids).
   So bleiben Spielstand-Codes, Sterne und Logbuch gültig, wenn ein Video dazukommt oder wegfällt. */
CH.forEach(c=>{const out=[];c.steps.forEach(s=>{if(s.t!=='video')out.push(s);else if(out.length){const p=out[out.length-1];(p.vids=p.vids||[]).push(s)}});c.steps=out});
const vidE=s=>({k:'video',w:s.w||'F',src:s.src,title:s.title,poster:s.poster,untertitel:s.untertitel});
const ytId=u=>{const m=/^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/.exec(u);return m?m[1]:null};
function vidHtml(e){const y=ytId(e.src);
 const pl=y?`<iframe src="https://www.youtube-nocookie.com/embed/${y}?rel=0" title="${esc(e.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
  :`<video controls playsinline preload="metadata" src="${esc(e.src)}" aria-label="${esc(e.title)}"${e.poster?` poster="${esc(e.poster)}"`:''}>${e.untertitel?`<track kind="subtitles" src="${esc(e.untertitel)}" srclang="de" label="Deutsch" default>`:''}</video>`;
 return `<div class="vid"><h4>🎬 ${esc(e.title)}</h4>${pl}</div>`}

/* ===================== ZUSTAND ===================== */
let S;const KEY='fall012-v2';
function fresh(){return {name:'',ch:1,unl:[1],done:[],idx:{},logs:{},clues:{},code:{},hint:{},q:{},stars:{},lb:{},progs:{},vfs:{}}}
try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY))||{})}catch(e){S=fresh()}
/* Live-Übersicht nur, wenn in config.js eine Server-Adresse steht und die Seite über http(s) läuft */
const LIVE=typeof LIVE_URL==='string'&&/^https?:\/\//.test(LIVE_URL)&&/^https?:$/.test(location.protocol)?LIVE_URL.replace(/\/+$/,''):'';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}liveSoon();updPos()};
/* Anzeige im Chat-Kopf, wo man gerade ist. „Schritt“ zählt wie in der Lehrerversion (Strg+Alt+L) */
function updPos(){const el=document.getElementById('chPos'),c=CH.find(x=>x.nr===S.ch);if(!el||!c)return;
 const t=c.steps.filter(s=>['ask','quiz','cls','multi','code','log'].includes(s.t)),j=S.idx[S.ch]||0,k=t.filter(s=>c.steps.indexOf(s)<j).length;
 el.innerHTML=`<b>Kapitel ${S.ch}</b> · Schritt ${j}<br>Aufgabe ${Math.min(k+1,t.length)} von ${t.length}`}
const chap=()=>CH.find(c=>c.nr===S.ch);
const idx=()=>S.idx[S.ch]||0;
const logArr=()=>(S.logs[S.ch]=S.logs[S.ch]||[]);
window.VFS=Object.assign({},FILES,S.vfs);

/* ===================== NAME ===================== */
/* Die Namensfrage hat wie die Videos KEINE eigene Schrittnummer: advance() stellt sie, sobald der erste
   reply-Schritt in Kapitel 1 vorbei ist und noch kein Name da ist (auch bei alten Spielständen). */
const NAMEI=CH[0].steps.findIndex(s=>s.t==='reply');
const NQ='Wie dürfen wir dich nennen? Dein Vorname oder ein Deckname reicht. **Merk ihn dir gut:** Du brauchst ihn später, um deinen Spielstand zu laden.';
const NW='Willkommen im Team, {name}!';
const nameOk=v=>/^[\p{L}\p{N}][\p{L}\p{N} .'’-]{1,19}$/u.test(v);
const nameKey=v=>String(v||'').normalize('NFC').toLocaleLowerCase('de').replace(/[^\p{L}\p{N}]/gu,'');
const withName=s=>S.name?s.replace(/\{name\}/g,()=>S.name):s.replace(/,? ?\{name\}/g,'');
function updName(){$('chWho').textContent='Herr Förderer, Herr Konrad, '+(S.name||'du')}
async function askName(my){
 if(!S.q.name){S.q.name=1;save();await say('F',NQ);if(my!==token)return}
 COMP.innerHTML='';const f=document.createElement('form');f.className='in nameF';f.innerHTML='<input placeholder="Dein Name oder Deckname" maxlength="20" autocomplete="off" aria-label="Dein Name oder Deckname"><button class="btn pri">Senden</button>';
 f.onsubmit=async e=>{e.preventDefault();const v=f.querySelector('input').value.trim().replace(/\s+/g,' ');
  if(!nameOk(v)||nameKey(v).length<2){$('typing').textContent='Bitte 2 bis 20 Zeichen, nur Buchstaben, Ziffern, Leerzeichen und Bindestrich.';return}
  $('typing').textContent='';COMP.innerHTML='';S.name=v;save();updName();add({k:'me',x:v});await say('F',NW);if(my===token)advance()};
 COMP.appendChild(f);f.querySelector('input').focus()}

/* ===================== LIVE-ÜBERSICHT (Klasse + Deckname) ===================== */
/* Meldet Kapitel, Schritt, aktuelle Aufgabe, gelöste Kapitel und Sterne an den Server (server/worker.js).
   Logbuch und Programme bleiben auf dem Gerät. Ohne Netz wird die Meldung später nachgeholt.
   Klasse und Deckname stehen in S.klasse und S.name; S.ohneKlasse = "nicht mehr fragen". */
const kFmt=k=>k.slice(0,3)+'-'+k.slice(3);
const TIERE=['Falke','Dachs','Fuchs','Luchs','Otter','Igel','Biber','Eule','Wiesel','Rabe','Specht','Hecht','Elster','Marder','Kauz','Kranich','Storch','Robbe','Gecko','Möwe','Krake','Panda','Puma','Lurch'];
const LLAB={ask:'Frage',quiz:'Quiz',cls:'Zuordnung',multi:'Auswahl',code:'Programm',reply:'Antwortwahl',log:'Logbuch',end:'Kapitel geschafft'};
let liveHold=false,liveLast='',liveBusy=false,liveT=null,liveStat='',lastIn=Date.now(),lastDa=0,klPend='';
/* text/plain: einfache Anfrage ohne Vorabprüfung (CORS-Preflight), der Server liest JSON trotzdem */
const liveApi=(p,o)=>fetch(LIVE+p,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(o)}).then(async r=>({s:r.status,j:await r.json().catch(()=>({}))}));
const liveReady=()=>LIVE&&S.klasse&&S.name&&!liveHold;
function liveSnap(){const c=chap(),i=idx(),st=c.steps[i]||{};const t=st.t==='code'?strip(st.task||''):st.t==='end'?'':(st.q||'');
 return {k:S.klasse.k,n:S.name,ch:S.ch,ct:c.title,i,sn:c.steps.length,a:(st.opt?'⭐ ':'')+(LLAB[st.t]||'')+(t?': '+t.replace(/\s+/g,' ').trim().slice(0,90):''),d:S.done,s:Object.keys(S.stars).length,z:Object.keys(S.stars)}}
async function liveSend(){if(!liveReady()||liveBusy)return;const o=liveSnap(),j=JSON.stringify(o);if(j===liveLast)return;liveBusy=true;
 try{const r=await liveApi('/api/stand',o);if(r.s===200){liveLast=j;liveStat='ok';lastDa=Date.now()}
  else if(r.s===404){liveStat='';S.klasse=null;save();add({k:'sys',x:'Deine Klasse gibt es in der Übersicht nicht mehr. Du spielst ohne Klasse weiter.'})}else liveStat='fehler'}
 catch(e){liveStat='offline'}
 liveBusy=false;updKl()}
function liveSoon(){if(!LIVE||!S||!S.klasse)return;clearTimeout(liveT);liveT=setTimeout(liveSend,1500)}
['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{lastIn=Date.now()},true));
/* Alle 30 s: Nicht übertragenes nachholen. Alle 2 min ein Lebenszeichen, solange jemand am Gerät spielt. */
setInterval(()=>{if(!liveReady())return;if(JSON.stringify(liveSnap())!==liveLast){liveSend();return}
 if(document.visibilityState==='visible'&&Date.now()-lastIn<300000&&Date.now()-lastDa>110000){lastDa=Date.now();
  liveApi('/api/da',{k:S.klasse.k,n:S.name}).then(()=>{liveStat='ok';updKl()},()=>{liveStat='offline';updKl()})}},30000);
addEventListener('online',()=>liveSend());
function updKl(){const e=$('klInfo');if(!LIVE){e.hidden=true;return}e.hidden=false;
 const st={ok:'Übertragung ✔',offline:'gerade offline, wird nachgeholt',fehler:'Übertragung gestört, wird wiederholt'}[liveStat]||'wird übertragen …';
 e.innerHTML=(S.klasse?`🏫 Klasse <b>${esc(S.klasse.name)}</b> · Deckname <b>${esc(S.name)}</b> · ${st} `:'🏫 Du spielst ohne Klasse. ')+`<button class="btn" id="klChange" type="button">${S.klasse?'Ändern':'Klasse eintragen'}</button>`}
function openKl(){$('klCode').value=S.klasse?kFmt(S.klasse.k):'';$('klName').value=S.klasse?S.name:'';$('klMsg').textContent='';klPend='';openM('mKl');setTimeout(()=>$(S.klasse?'klName':'klCode').focus(),50)}
$('klInfo').onclick=e=>{if(e.target.id==='klChange'){closeM();openKl()}};
$('klDice').onclick=()=>{$('klName').value=TIERE[Math.floor(Math.random()*TIERE.length)]+' '+(10+Math.floor(Math.random()*90))};
$('klOhne').onclick=()=>{S.ohneKlasse=1;S.klasse=null;save();closeM();updKl()};
$('klCode').onkeydown=$('klName').onkeydown=e=>{if(e.key==='Enter')$('klOk').click()};
$('klOk').onclick=async()=>{const code=$('klCode').value,n=$('klName').value.trim().replace(/\s+/g,' ');const msg=t=>{$('klMsg').textContent=t};
 if(!code.trim())return msg('Bitte den Klassencode von deiner Lehrkraft eingeben.');
 if(!nameOk(n)||nameKey(n).length<2)return msg('Deckname: 2 bis 20 Zeichen, nur Buchstaben, Ziffern, Leerzeichen und Bindestrich.');
 msg('Einen Moment …');let r;
 try{r=await liveApi('/api/klasse',{k:code,n})}catch(e){return msg('Keine Verbindung zum Server. Prüfe das Internet und versuch es nochmal, oder spiel erst einmal ohne Klasse weiter.')}
 if(r.s===404)return msg('Diesen Klassencode gibt es nicht. Bitte genau abschreiben.');
 if(r.s!==200)return msg('Das hat nicht geklappt. Bitte gleich nochmal versuchen.');
 const same=S.klasse&&S.klasse.k===r.j.code&&nameKey(S.name)===nameKey(n),pk=r.j.code+'|'+nameKey(n);
 if(r.j.vergeben&&!same&&klPend!==pk){klPend=pk;return msg(`Den Decknamen „${n}“ gibt es in der Klasse ${r.j.klasse} schon. Nimm bitte einen anderen. Bist du das selbst, z. B. an einem anderen Gerät? Dann klick nochmal auf „Los geht’s“.`)}
 const old=S.name,had=S.done.length||Object.keys(S.idx).some(k=>S.idx[k]>3),wait=!!COMP.querySelector('.nameF');
 /* Neues Gerät mit vergebenem Decknamen (z. B. zu Hause): erst den Spielstand laden lassen, sonst springt die Übersicht zurück */
 const neu=!S.done.length&&Object.keys(S.idx).every(k=>k==='1'&&S.idx[k]<=NAMEI);
 const heim=r.j.vergeben&&!same&&neu;liveHold=heim;
 S.klasse={k:r.j.code,name:r.j.klasse};delete S.ohneKlasse;S.name=n;liveLast='';liveStat='';save();updName();closeM();liveHold=heim;updKl();renderLog();liveSend();
 add({k:'sys',x:'Klasse '+r.j.klasse+' ✔ · Deckname: '+n});
 if(heim){openSave();$('svName').value=n;$('svMsg').textContent='Willkommen zurück! Gib hier deinen Spielstand-Code ein und klicke auf „Laden“, dann spielst du an deinem letzten Stand weiter.';$('svIn').focus()}
 else if(old&&nameKey(old)!==nameKey(n)&&had){add({k:'sys',x:'Neuer Deckname, deshalb hat sich auch dein Spielstand-Code geändert. Schreib dir den neuen Code und deinen Decknamen auf.'});openSave()}
 if(wait)advance()};

/* ===================== CHAT-DARSTELLUNG ===================== */
const LOG=$('log'),COMP=$('comp');
function planSvg(){return `<svg viewBox="0 0 300 220" width="100%" style="max-width:340px;display:block;margin:auto" font-family="Inter,sans-serif" font-size="11">
<rect x="100" y="10" width="100" height="60" fill="#e3eef8" stroke="#44515a"/><text x="150" y="44" text-anchor="middle">Biologie-Saal</text>
<rect x="210" y="80" width="80" height="60" fill="#f3ead9" stroke="#44515a"/><text x="250" y="114" text-anchor="middle">Hausmeisterei</text>
<rect x="10" y="80" width="80" height="60" fill="#eceff1" stroke="#44515a"/><text x="50" y="114" text-anchor="middle">Flur</text>
<rect x="100" y="80" width="100" height="60" fill="#fbe0e0" stroke="#c0262d" stroke-width="2"/><text x="150" y="108" text-anchor="middle" font-weight="700">Serverraum</text><text x="150" y="124" text-anchor="middle">0.12</text>
<rect x="60" y="150" width="180" height="62" fill="#dcefd6" stroke="#44515a" stroke-dasharray="4 3"/><text x="150" y="186" text-anchor="middle">Schulweide</text>
<line x1="135" y1="140" x2="165" y2="140" stroke="#5aa0e0" stroke-width="5"/><text x="172" y="152" fill="#2f6fb5" font-size="10">Fenster</text>
<text x="285" y="20" text-anchor="middle" font-weight="700">N</text><path d="M285 24 v18 M280 30 l5 -6 l5 6" stroke="#18232b" fill="none"/></svg>`}
function bubble(e){
 if(e.k==='sys')return `<div class="sys">${esc(e.x)}</div>`;
 if(e.k==='clue')return `<div class="clue"><b>Neue Spur:</b> ${esc(e.x)}</div>`;
 if(e.k==='info')return `<div class="info"><h5>📘 Kurz erklärt: ${esc(e.title)}</h5>${md(e.x)}</div>`;
 if(e.k==='me')return `<div class="row me"><div class="bub">${S.name?`<div class="n">${esc(S.name)}</div>`:''}${md(e.x)}</div></div>`;
 const w=WHO[e.w]||WHO.L;
 const body=e.k==='video'?vidHtml(e):e.k==='doc'?`<div class="doc"><h4>📎 ${esc(e.title)}</h4>${e.html==='PLAN'?planSvg():e.html}</div>`:md(withName(e.x));
 const qt=e.q?`<span class="tag ${e.q===2?'z':''}">${e.q===2?'⭐ Zusatzaufgabe':'Aufgabe'}</span>`:'';
 return `<div class="row${e.k==='video'?' vrow':''}"><div class="ava" style="background:${w.c}">${w.a}</div><div class="bub${e.q?' qb':''}"><div class="n" style="color:${w.c}">${qt}${w.n}</div>${body}</div></div>`;
}
/* Automatisch nach unten scrollen */
let stick=true;
const playing=()=>[...LOG.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);
function down(){const d=()=>{if(!playing())LOG.scrollTop=LOG.scrollHeight};d();requestAnimationFrame(()=>{d();setTimeout(d,60)})}
LOG.addEventListener('scroll',()=>{stick=LOG.scrollHeight-LOG.scrollTop-LOG.clientHeight<60});
if(window.ResizeObserver)new ResizeObserver(()=>{if(stick)down()}).observe(LOG);
/* Fehlt die Videodatei: Hinweis statt kaputtem Player (error-Ereignisse steigen nicht auf, daher capture) */
LOG.addEventListener('error',e=>{if(e.target.tagName!=='VIDEO')return;const d=document.createElement('div');d.className='novid';d.textContent='Dieses Video ist gerade nicht verfügbar. Kein Problem: Du kannst ohne das Video weiterermitteln.';e.target.replaceWith(d);if(stick)down()},true);
new MutationObserver(()=>{stick=true;down()}).observe(COMP,{childList:true});
new MutationObserver(()=>{if(stick)down()}).observe($('typing'),{childList:true,characterData:true,subtree:true});
function add(e){logArr().push(e);save();LOG.insertAdjacentHTML('beforeend',bubble(e));stick=true;down()}
function renderLog(){LOG.innerHTML=logArr().map(bubble).join('');stick=true;down();updPos()}
let fast=false;
async function typing(w,len){if(fast)return;const n=(WHO[w]||WHO.L).n;$('typing').innerHTML=esc(n)+' schreibt<i></i><i></i><i></i>';await sleep(Math.min(1600,400+len*13));$('typing').innerHTML=''}

/* ===================== ABLAUF ===================== */
let token=0;
async function advance(){
 const my=++token;const c=chap();COMP.innerHTML='';setTask(null);$('typing').textContent='';
 if(c.todo){add({k:'sys',x:'Dieses Kapitel ist noch in Arbeit.'});return}
 while(my===token){
  const i=idx(),st=c.steps[i];if(!st)return;
  if(!S.name&&(S.ch>1||i>NAMEI)){askName(my);return}
  if(st.t==='m'){await typing(st.w,st.x.length);if(my!==token)return;add({k:'m',w:st.w,x:st.x});next();continue}
  if(st.t==='sys'){add({k:'sys',x:st.x});next();continue}
  if(st.t==='doc'){await typing(st.w||'F',40);if(my!==token)return;add({k:'doc',w:st.w||'F',title:st.title,html:st.html});next();continue}
  if(st.t==='info'){await sleep(fast?0:250);if(my!==token)return;add({k:'info',title:st.title,x:st.x});next();continue}
  if(st.t==='clue'){await sleep(fast?0:300);addClue(st.x);add({k:'clue',x:st.x});next();continue}
  show(st,i,my);return;
 }
}
function next(){const st=chap().steps[idx()];S.idx[S.ch]=idx()+1;save();((st&&st.vids)||[]).forEach(v=>add(vidE(v)))}
function done(){next();advance()}
function addClue(x){const a=(S.clues[S.ch]=S.clues[S.ch]||[]);if(!a.includes(x))a.push(x);save();updAkte()}
async function say(w,x){await typing(w,x.length);add({k:'m',w,x})}
function star(i){S.stars[S.ch+'-'+i]=1;save();updStars()}
function updStars(){$('nStars').textContent=Object.keys(S.stars).length}
function hintBtn(st,i){
 if(!st.hints||!st.hints.length)return null;
 const b=document.createElement('button');b.className='btn hint';b.type='button';b.textContent='💡 Tipp';
 b.onclick=async()=>{const k=S.ch+'-'+i;const n=S.hint[k]||0;if(n>=st.hints.length){add({k:'sys',x:'Keine weiteren Tipps. Frag deine Lehrkraft.'});return}S.hint[k]=n+1;save();await say('K','💡 '+st.hints[n])};
 return b;
}
function skipBtn(st,i){
 if(!st.opt)return null;const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Zusatzaufgabe überspringen';
 b.onclick=()=>{add({k:'sys',x:'Zusatzaufgabe übersprungen'});done()};return b;
}
function wrong(st,n){return st.no&&n===0?st.no:NOPE[n%NOPE.length]}
/* Ergebnisse gelöster Quiz-/Zuordnungsaufgaben bleiben im Chat stehen (werden oft in der nächsten Aufgabe gebraucht) */
function resTab(items){const n=Math.max(...items.map(x=>String(x[0]).length));return '```'+items.map(x=>String(x[0]).padEnd(n)+'  →  '+x[1]).join('\n')+'```'}
/* Aufgaben im Chat sind farbig markiert (wie die Aufgabe im Python-Fenster) */
async function askOnce(st,i,w){const key=S.ch+'-'+i;if(!S.q[key]){S.q[key]=1;save();if(st.opt)add({k:'sys',x:'⭐ Zusatzaufgabe'});const ww=w||st.w||'F';await typing(ww,st.q.length);add({k:'m',w:ww,x:st.q,q:st.opt?2:1})}}
function row(...els){const d=document.createElement('div');d.className='opts';els.filter(Boolean).forEach(e=>d.appendChild(e));return d}
function pbtn(t){const b=document.createElement('button');b.className='btn pri';b.type='button';b.textContent=t;return b}
async function solved(st,i,msg){COMP.innerHTML='';if(st.opt)star(i);await say(st.w||'F',msg||['Genau!','Richtig.','Sehr gut.','Stimmt!'][Math.floor(Math.random()*4)]);done()}

function show(st,i,my){
 COMP.innerHTML='';const hb=hintBtn(st,i),sb=skipBtn(st,i);
 if(st.t==='reply'){const d=row();
  st.o.forEach(([txt,resp])=>{const b=document.createElement('button');b.className='btn';b.textContent=txt;b.onclick=async()=>{COMP.innerHTML='';add({k:'me',x:txt});await say(resp.w,resp.x);done()};d.appendChild(b)});COMP.appendChild(d);return}
 if(st.t==='ask'){(async()=>{await askOnce(st,i);if(my!==token)return;COMP.innerHTML='';let n=0;
  const f=document.createElement('form');f.className='in';f.innerHTML='<input placeholder="Antwort eingeben" autocomplete="off" aria-label="Antwort"><button class="btn pri">Senden</button>';
  f.onsubmit=async e=>{e.preventDefault();const inp=f.querySelector('input');const v=inp.value.trim();if(!v)return;inp.value='';add({k:'me',x:v});
   const ok=st.fn?(st.fn(v)||(/[.!]$/.test(v)&&st.fn(v.replace(/[.!]+$/,'').trim()))):st.exact?st.a.some(a=>sameA(a,v,x=>String(x).replace(/^["']|["']$/g,'').trim())):st.a.some(a=>sameA(a,v,norm));
   if(ok)solved(st,i,st.ok);else await say(st.w||'F',wrong(st,n++))};
  COMP.append(f,row(hb,sb));f.querySelector('input').focus()})();return}
 if(st.t==='log'){(async()=>{const key=S.ch+'-'+i;if(!S.q[key]){S.q[key]=1;save();await typing(st.w||'F',st.q.length);add({k:'m',w:st.w||'F',x:'📓 '+st.q,q:1})}if(my!==token)return;COMP.innerHTML='';
  const d=document.createElement('div');d.className='logstep';d.innerHTML=`<div class="qtitle">Logbuch-Eintrag (mindestens ${st.min||20} Zeichen)</div>`;
  const ta=document.createElement('textarea');ta.placeholder='In eigenen Worten …';ta.value=(S.lb[key]&&S.lb[key].a)||'';d.appendChild(ta);
  const b=pbtn('Ins Logbuch eintragen');b.onclick=async()=>{const v=ta.value.trim();if(v.length<(st.min||20)){$('typing').textContent='Schreib noch ein bisschen mehr (mindestens '+(st.min||20)+' Zeichen).';return}
   S.lb[key]={ch:S.ch,q:st.q,a:v};save();COMP.innerHTML='';add({k:'me',x:'📓 '+v});await say(st.w||'F',st.ok||'Notiert. 👍');done()};
  d.appendChild(row(b));COMP.appendChild(d);ta.focus()})();return}
 if(st.t==='quiz'){(async()=>{await askOnce(st,i);if(my!==token)return;COMP.innerHTML='';
  const g=document.createElement('form');g.className='quiz';g.innerHTML=st.items.map((it,j)=>`<code>${esc(it[0])}</code><input data-j="${j}" autocomplete="off" aria-label="${esc(it[0])}">`).join('');
  const b=pbtn('Prüfen');
  b.onclick=async()=>{let okc=0;g.querySelectorAll('input').forEach(inp=>{const it=st.items[inp.dataset.j];const ok=sameA(it[1],inp.value,st.cs?normCS:norm);inp.className=ok?'ok':'no';if(ok)okc++});
   if(okc===st.items.length){add({k:'me',x:'Alle '+okc+' richtig ✔\n'+resTab(st.items)});solved(st,i,'Alles richtig. Weiter geht’s.')}
   else{$('typing').textContent=okc+' von '+st.items.length+' richtig. Die rot markierten nochmal prüfen.'}};
  g.onsubmit=e=>{e.preventDefault();b.click()};
  COMP.append(g,row(b,hb,sb))})();return}
 if(st.t==='cls'){(async()=>{await askOnce(st,i);if(my!==token)return;COMP.innerHTML='';const sel={};
  const g=document.createElement('div');g.className='cls';
  g.innerHTML=st.items.map((it,j)=>`<code>${esc(it[0])}</code><div class="seg" data-j="${j}">${st.opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>`).join('');
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const seg=b.parentNode;seg.querySelectorAll('button').forEach(x=>x.classList.remove('on','no'));b.classList.add('on');sel[seg.dataset.j]=b.dataset.o};
  const b=pbtn('Prüfen');
  b.onclick=async()=>{let okc=0;st.items.forEach((it,j)=>{const seg=g.querySelector(`[data-j="${j}"]`);const on=seg.querySelector('.on');if(sel[j]===it[1])okc++;else if(on)on.classList.add('no')});
   if(okc===st.items.length){add({k:'me',x:'Alle '+okc+' richtig zugeordnet ✔\n'+resTab(st.items)});solved(st,i,'Perfekt.')}
   else $('typing').textContent=okc+' von '+st.items.length+' richtig.'};
  COMP.append(g,row(b,hb,sb))})();return}
 if(st.t==='multi'){(async()=>{await askOnce(st,i);if(my!==token)return;COMP.innerHTML='';
  const d=row();st.items.forEach(([v])=>{const b=document.createElement('button');b.className='btn chip';b.textContent=v;b.onclick=()=>b.classList.toggle('on');d.appendChild(b)});
  const b=pbtn('Prüfen');let n=0;
  b.onclick=async()=>{const btns=[...d.children];const ok=btns.every((x,j)=>x.classList.contains('on')===!!st.items[j][1]);
   if(ok){add({k:'me',x:'Ausgewählt: '+st.items.filter(x=>x[1]).map(x=>'`'+x[0]+'`').join(', ')});solved(st,i,st.ok||'Richtig.')}else{await say(st.w||'F',wrong(st,n++))}};
  COMP.append(d,row(b,hb,sb))})();return}
 if(st.t==='code'){
  if(st.opt&&!S.q[S.ch+'-'+i]){S.q[S.ch+'-'+i]=1;add({k:'sys',x:'⭐ Zusatzaufgabe'})}
  const l=document.createElement('span');l.className='qbar';l.innerHTML=`<span class="tag ${st.opt?'z':''}">${st.opt?'⭐ Zusatzaufgabe':'Aufgabe'}</span>➜ Programmieraufgabe im Python-Fenster. Starte dein Programm mit ▶, es wird automatisch geprüft.`;
  COMP.appendChild(row(l,hb,sb));
  const key=S.ch+'-'+i;if(st.start!=null&&!S.code['started'+key]){S.code['started'+key]=1;setCode(st.start);save()}
  setTask(st,i);return}
 if(st.t==='end'){
  if(!S.done.includes(S.ch))S.done.push(S.ch);const nx=CH.find(c=>c.nr===S.ch+1);if(nx&&!S.unl.includes(nx.nr))S.unl.push(nx.nr);save();
  const d=row();
  if(st.next)d.innerHTML=`<div class="clue" style="align-self:stretch;max-width:none"><b>Kapitel ${S.ch} gelöst!</b> Kapitelcode für Kapitel ${S.ch+1}: <code style="font-size:16px">${esc(st.next)}</code> (aufschreiben, damit du auch an einem anderen Rechner weitermachen kannst)</div>`;
  else d.innerHTML=`<div class="clue" style="align-self:stretch;max-width:none"><b>🎉 Fall 0.12 gelöst!</b> Du hast ${Object.keys(S.stars).length} Zusatzaufgaben geschafft. Vergiss nicht, dein Logbuch abzuschließen.</div>`;
  if(nx&&!nx.todo){const b=pbtn('Weiter zu Kapitel '+nx.nr);b.onclick=()=>goChap(nx.nr);d.appendChild(b)}
  const lb=document.createElement('button');lb.className='btn';lb.textContent='📓 Logbuch ansehen';lb.onclick=()=>{updLog();openM('mLog')};d.appendChild(lb);
  COMP.appendChild(d);setTask(null);return}
}

/* ===================== AKTE, LOGBUCH & KAPITEL ===================== */
function updAkte(){const all=Object.keys(S.clues).sort((a,b)=>a-b).flatMap(k=>S.clues[k]);$('nAkte').textContent=all.length;
 $('akteBody').innerHTML=all.length?'<b>Spuren</b><ol>'+all.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'<p>Noch keine Spuren gesammelt.</p>'}
function logText(){let t='ERMITTLUNGSLOGBUCH FALL 0.12\n'+(S.name?'Name: '+S.name+'\n':'')+'\n';CH.filter(c=>!c.todo).forEach(c=>{const notes=Object.entries(S.lb).filter(([k,v])=>v.ch===c.nr);const pr=S.progs[c.nr]||[];const cl=S.clues[c.nr]||[];
 if(!notes.length&&!pr.length&&!cl.length&&!infosSeen(c).length)return;t+=`=== Kapitel ${c.nr}: ${c.title} (${c.topic}) ===\n`;
 cl.forEach(x=>t+='Spur: '+x+'\n');infosSeen(c).forEach(s=>t+='\n[Merkkasten] '+s.title+'\n'+s.x.replace(/```/g,'')+'\n');notes.forEach(([k,v])=>t+='\nFrage: '+v.q+'\nAntwort: '+v.a+'\n');pr.forEach(p=>t+='\n# Aufgabe: '+p.task+'\n'+p.code+'\n');t+='\n'});return t}
function infosSeen(c){const n=c.nr===S.ch?idx():(S.done.includes(c.nr)?1e9:(S.idx[c.nr]||0));return c.steps.filter((s,j)=>s.t==='info'&&j<n)}
function updLog(){let h='';CH.filter(c=>!c.todo).forEach(c=>{const notes=Object.entries(S.lb).filter(([k,v])=>v.ch===c.nr);const pr=S.progs[c.nr]||[];const cl=S.clues[c.nr]||[];
 if(!notes.length&&!pr.length&&!cl.length&&!infosSeen(c).length)return;
 h+=`<h3>Kapitel ${c.nr}: ${esc(c.title)} <small class="qtitle">${esc(c.topic)}</small></h3>`;
 const inf=infosSeen(c);if(inf.length)h+=`<details><summary class="q">📘 Merkkästen (${inf.length})</summary>${inf.map(s=>`<div class="info" style="margin:6px 0"><h5>${esc(s.title)}</h5>${md(s.x)}</div>`).join('')}</details>`;
 if(cl.length)h+='<div class="q">Spuren</div><ul>'+cl.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 notes.forEach(([k,v])=>h+=`<div class="q">${esc(v.q)}</div><div class="a">${esc(v.a)}</div>`);
 if(pr.length)h+=`<details><summary class="q">Meine Programme (${pr.length})</summary>${pr.map(p=>`<div class="q">${esc(p.task)}</div><pre>${esc(p.code)}</pre>`).join('')}</details>`});
 $('logBody').innerHTML=h||'<p>Dein Logbuch ist noch leer. Es füllt sich, während du ermittelst: mit Spuren, deinen Notizen und deinen Programmen.</p>'}
$('logCopy').onclick=async()=>{try{await navigator.clipboard.writeText(logText());$('logCopy').textContent='Kopiert ✔'}catch(e){$('logCopy').textContent='Kopieren nicht möglich'}setTimeout(()=>$('logCopy').textContent='Alles kopieren',2000)};
function updKap(){$('kapLbl').textContent='Kapitel '+S.ch;
 $('kapList').innerHTML=CH.map(c=>{const st=S.done.includes(c.nr)?'done':(c.nr===S.ch?'cur':'');const op=S.unl.includes(c.nr);
  return `<div class="kap ${st}"><div class="nr">${c.nr}</div><div class="tt">${esc(c.title)}<small>${esc(c.topic)}${c.todo?' · in Arbeit':''}</small></div>${op&&!c.todo?`<button class="btn" data-go="${c.nr}">${c.nr===S.ch?'Aktuell':'Öffnen'}</button>`:'<span class="qtitle">🔒</span>'}</div>`}).join('')}
function goChap(n){S.ch=n;save();closeM();renderLog();updKap();loadCode();advance()}
$('kapList').onclick=e=>{const b=e.target.closest('[data-go]');if(b)goChap(+b.dataset.go)};
$('kapGo').onclick=()=>{const v=$('kapCode').value.trim().toUpperCase();if(!v)return;
 const c=CH.find(c=>c.code===v);if(c){if(!S.unl.includes(c.nr))S.unl.push(c.nr);save();updKap();$('kapMsg').textContent='Kapitel '+c.nr+' freigeschaltet.'}else $('kapMsg').textContent='Dieser Code passt zu keinem Kapitel.'};
function resetChap(n){delete S.idx[n];delete S.logs[n];delete S.clues[n];delete S.progs[n];Object.keys(S.q).forEach(k=>{if(k.startsWith(n+'-'))delete S.q[k]});Object.keys(S.code).forEach(k=>{if(k.startsWith('started'+n+'-')||k==='c'+n)delete S.code[k]});save();updAkte()}
$('kapReset').onclick=()=>{if($('kapReset').dataset.sure!=='1'){$('kapReset').dataset.sure='1';$('kapReset').textContent='Wirklich? Nochmal klicken';return}$('kapReset').dataset.sure='';$('kapReset').textContent='Kapitel neu starten';resetChap(S.ch);goChap(S.ch)};
/* Alles zurücksetzen: zweiter Klick nötig, ein versehentlicher Doppelklick zählt nicht. Neu laden räumt auch Python und Dateien auf. */
let allT=0;const allOff=()=>{allT=0;$('allReset').textContent='Alles zurücksetzen';$('kapMsg').textContent=''};
$('allReset').onclick=()=>{if(!allT){allT=Date.now();$('allReset').textContent='Ja, alles löschen';$('kapMsg').textContent='Achtung: Alle Kapitel, Sterne, Spuren, Programme und dein Logbuch werden auf diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen. Über 💾 kannst du vorher deinen Spielstand sichern.';return}
 if(Date.now()-allT<800)return;S=fresh();save();location.reload()};
const openM=id=>{$(id).classList.add('on')};const closeM=()=>{liveHold=false;document.querySelectorAll('.modal.on').forEach(m=>{if(m.id!=='mIn')m.classList.remove('on')})};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeM);
$('bKap').onclick=()=>{allOff();updKap();updKl();openM('mKap')};$('bAkte').onclick=()=>{updAkte();openM('mAkte')};$('bLog').onclick=()=>{updLog();openM('mLog')};
/* Trennleiste zwischen Chat und Python-Fenster */
const MAIN=document.querySelector('.main');
try{const w=localStorage.getItem('fall012-cw'),h=localStorage.getItem('fall012-chh');if(w)MAIN.style.setProperty('--cw',w);if(h)MAIN.style.setProperty('--chh',h)}catch(e){}
{const sp=$('split');let drag=false;
 sp.addEventListener('pointerdown',e=>{drag=true;sp.classList.add('drag');document.body.classList.add('dragging');getSelection&&getSelection().removeAllRanges();sp.setPointerCapture(e.pointerId);e.preventDefault()});
 sp.addEventListener('pointermove',e=>{if(!drag)return;const r=MAIN.getBoundingClientRect();
  if(innerWidth<=700){const p=Math.min(80,Math.max(20,(e.clientY-r.top)/r.height*100));MAIN.style.setProperty('--chh',p+'%')}
  else{const p=Math.min(70,Math.max(22,(e.clientX-r.left)/r.width*100));MAIN.style.setProperty('--cw',p+'%')}});
 const end=()=>{if(!drag)return;drag=false;sp.classList.remove('drag');document.body.classList.remove('dragging');try{localStorage.setItem('fall012-cw',MAIN.style.getPropertyValue('--cw')||'');localStorage.setItem('fall012-chh',MAIN.style.getPropertyValue('--chh')||'')}catch(e){}cm&&cm.refresh&&cm.refresh();LOG.scrollTop=LOG.scrollHeight};
 sp.addEventListener('pointerup',end);sp.addEventListener('pointercancel',end)}
function tab(){}

/* ===================== LEHRERVERSION (Strg+Alt+L) ===================== */
let teacher=false;try{teacher=sessionStorage.getItem('fall012-t')==='1'}catch(e){}
function openTeacher(){renderTeacher();openM('mLehr')}
$('pinO').onclick=()=>{if($('pinV').value.trim().toUpperCase()===MASTER){teacher=true;try{sessionStorage.setItem('fall012-t','1')}catch(e){}closeM();renderTeacher();openM('mLehr')}else{$('pinV').value='';$('pinV').placeholder='Falscher PIN'}};
$('pinV').onkeydown=e=>{if(e.key==='Enter')$('pinO').click()};
function solOf(st){
 switch(st.t){
  case 'ask':return st.sol||(st.a?st.a[0]:'');
  case 'quiz':return st.items.map(x=>x[0]+'  →  '+x[1]).join('\n');
  case 'cls':return st.items.map(x=>x[0]+'  →  '+x[1]).join('\n');
  case 'multi':return 'Richtig: '+st.items.filter(x=>x[1]).map(x=>x[0]).join(', ');
  case 'code':return st.sol||'(siehe Aufgabe)';
  case 'reply':return '(freie Wahl, beide Antworten führen weiter)';
  case 'log':return st.sol||'(freie Antwort)';
  default:return ''}}
function renderTeacher(sel){
 sel=sel||S.ch;$('ltCh').innerHTML=CH.filter(c=>!c.todo).map(c=>`<option value="${c.nr}" ${c.nr===sel?'selected':''}>Kapitel ${c.nr}: ${esc(c.title)} (${esc(c.topic)}) · Code: ${c.code||'–'}</option>`).join('');
 const c=CH.find(x=>x.nr===+$('ltCh').value)||chap();let h='';
 c.steps.forEach((st,j)=>{if(!['ask','quiz','cls','multi','code','reply','log'].includes(st.t))return;
  const lab={ask:'Frage',quiz:'Quiz',cls:'Zuordnung',multi:'Auswahl',code:'Programm',reply:'Antwortwahl',log:'Logbuch'}[st.t];
  const q=st.t==='code'?strip(st.task):(st.q||'');
  h+=`<div class="st"><div class="k"><span class="tag ${st.opt?'z':''}">${st.opt?'⭐ Zusatz':'Pflicht'}</span>Schritt ${j} · ${lab}${c.nr===S.ch&&j===idx()?' · <b>aktuell</b>':''}</div><div>${esc(q)}</div><pre>${esc(solOf(st))}</pre>${c.nr===S.ch||S.unl.includes(c.nr)?`<button class="btn" data-jump="${c.nr}:${j}">Hierhin springen</button>`:''}</div>`});
 const nx=c.steps.find(s=>s.t==='end');
 h+=`<p class="qtitle">Kapitelcode zum Freischalten dieses Kapitels: <b>${c.code||'–'}</b> · Code am Ende: <b>${nx&&nx.next||'–'}</b></p>`;
 $('ltBody').innerHTML=h}
$('ltCh').onchange=()=>renderTeacher(+$('ltCh').value);
$('ltAll').onclick=()=>{S.unl=CH.map(c=>c.nr);save();updKap();$('ltAll').textContent='Alle freigeschaltet ✔'};
$('ltBody').onclick=e=>{const b=e.target.closest('[data-jump]');if(!b)return;const [n,j]=b.dataset.jump.split(':').map(Number);
 if(!S.unl.includes(n))S.unl.push(n);S.ch=n;S.idx[n]=j;save();closeM();renderLog();add({k:'sys',x:'Lehrkraft: zu Schritt '+j+' gesprungen'});updKap();loadCode();advance()};
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&(e.code==='KeyL'||e.key==='l'||e.key==='L')){e.preventDefault();openTeacher()}});

/* ===================== EDITOR ===================== */
let cm;
if(window.CodeMirror){cm=CodeMirror($('ed'),{mode:'python',lineNumbers:true,indentUnit:4,tabSize:4,indentWithTabs:false,extraKeys:{Tab:c=>c.somethingSelected()?c.execCommand('indentMore'):c.execCommand('insertSoftTab'),'Shift-Tab':'indentLess',F5:()=>runBtn()}})}
else{const t=document.createElement('textarea');t.spellcheck=false;$('ed').appendChild(t);cm={getValue:()=>t.value,setValue:v=>t.value=v,on:(e,f)=>t.addEventListener('input',f),addLineClass(){},removeLineClass(){},refresh(){}};
 t.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();t.setRangeText('    ',t.selectionStart,t.selectionEnd,'end')}})}
cm.on('change',()=>{S.code['c'+S.ch]=cm.getValue();save();clearErr()});
function setCode(v){cm.setValue(v);S.code['c'+S.ch]=v}
function loadCode(){cm.setValue(S.code['c'+S.ch]||'')}
let errLine=null;function clearErr(){if(errLine!=null&&cm.removeLineClass){cm.removeLineClass(errLine,'background','errline');errLine=null}}
let task=null,taskI=-1;
function setTask(st,i){task=st;taskI=i;$('task').classList.toggle('on',!!st);$('task').classList.toggle('opt',!!(st&&st.opt));
 $('taskTx').innerHTML=st?`<span class="tag ${st.opt?'z':''}">${st.opt?'⭐ Zusatzaufgabe':'Pflichtaufgabe'}</span>`+st.task:'';$('taskSt').textContent='';$('taskSt').className='st';
 if(st&&cm.refresh)setTimeout(()=>cm.refresh(),0)}
$('bReset').onclick=()=>{const c=chap();for(let j=idx();j>=0;j--){const s=c.steps[j];if(s&&s.t==='code'&&s.start!=null){setCode(s.start);return}}};

/* ===================== PYTHON (Skulpt, TigerJython-Stil) ===================== */
const OUT=$('out');let running=false,stopReq=false,curR=null,quiet=false,autoIn=null;
function outAdd(t,cls){if(quiet)return;const s=document.createElement('span');if(cls)s.className=cls;s.textContent=t;OUT.appendChild(s);while(OUT.textContent.length>40000&&OUT.firstChild)OUT.removeChild(OUT.firstChild);OUT.scrollTop=OUT.scrollHeight}
function askInput(p){if(autoIn)return Promise.resolve(autoIn.length?String(autoIn.shift()):'0');
 return new Promise((res,rej)=>{$('inP').textContent=p||'Eingabe:';$('inV').value='';$('mIn').classList.add('on');setTimeout(()=>$('inV').focus(),30);
 const fin=ok=>{$('mIn').classList.remove('on');$('inO').onclick=$('inC').onclick=$('inV').onkeydown=null;ok?res($('inV').value):rej(new Error('ABBRUCH'))};
 $('inO').onclick=()=>fin(true);$('inC').onclick=()=>fin(false);$('inV').onkeydown=e=>{if(e.key==='Enter')fin(true);if(e.key==='Escape')fin(false)}})}
function conv(s){const t=s.trim();if(/^[-+]?\d+$/.test(t))return new Sk.builtin.int_(parseInt(t,10));if(/^[-+]?(\d+\.\d*|\.\d+)([eE][-+]?\d+)?$/.test(t))return new Sk.builtin.float_(parseFloat(t));return new Sk.builtin.str(s)}

/* ---------- GPanel ---------- */
const GP={c:$('gp'),x0:0,x1:1,y0:0,y1:1,px:0,py:0,col:'#000000',lw:1,log:[],H:{},keys:[],waiters:[],active:false,busy:false,last:0,
 init(a){const c=this.c;if(!quiet)showOut('gp');const r=c.getBoundingClientRect();c.width=Math.max(200,r.width||400)*devicePixelRatio;c.height=Math.max(200,r.height||300)*devicePixelRatio;this.g=c.getContext('2d');
  [this.x0,this.x1,this.y0,this.y1]=a.length>=4?a:[0,1,0,1];this.g.fillStyle='#fff';this.g.fillRect(0,0,c.width,c.height);this.col='#000000';this.lw=1;this.px=this.py=0;this.active=true},
 X(x){return (x-this.x0)/(this.x1-this.x0)*this.c.width},Y(y){return this.c.height-(y-this.y0)/(this.y1-this.y0)*this.c.height},
 S(r){return Math.abs(r/(this.x1-this.x0)*this.c.width)},
 hex(v){const g=this.g||this.c.getContext('2d');g.fillStyle='#000';g.fillStyle=v;return g.fillStyle},
 color(a){if(a.length>=3)return this.hex(`rgb(${a[0]},${a[1]},${a[2]})`);return this.hex(String(a[0]))},
 run(n,a){if(!this.g&&!['makeGPanel','makeColor'].includes(n))this.init([0,1,0,1]);const g=this.g;
  if(g){g.strokeStyle=g.fillStyle=this.col;g.lineWidth=this.lw*devicePixelRatio}
  this.log.push({n,a,col:this.col,px:this.px,py:this.py});
  const path=(pts,fill)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(this.X(p[0]),this.Y(p[1])):g.moveTo(this.X(p[0]),this.Y(p[1])));g.closePath();fill?g.fill():g.stroke()};
  switch(n){
   case 'makeGPanel':this.init(a);break;
   case 'line':g.beginPath();g.moveTo(this.X(a[0]),this.Y(a[1]));g.lineTo(this.X(a[2]),this.Y(a[3]));g.stroke();break;
   case 'pos':case 'move':this.px=a[0];this.py=a[1];break;
   case 'draw':g.beginPath();g.moveTo(this.X(this.px),this.Y(this.py));g.lineTo(this.X(a[0]),this.Y(a[1]));g.stroke();this.px=a[0];this.py=a[1];break;
   case 'point':g.fillRect(this.X(a[0])-1,this.Y(a[1])-1,2*devicePixelRatio,2*devicePixelRatio);break;
   case 'rectangle':case 'fillRectangle':{let p;if(a.length>=4)p=[[a[0],a[1]],[a[2],a[1]],[a[2],a[3]],[a[0],a[3]]];else{const w=a[0]/2,h=a[1]/2;p=[[this.px-w,this.py-h],[this.px+w,this.py-h],[this.px+w,this.py+h],[this.px-w,this.py+h]]}path(p,n[0]==='f');break}
   case 'triangle':case 'fillTriangle':path([[a[0],a[1]],[a[2],a[3]],[a[4],a[5]]],n[0]==='f');break;
   case 'polygon':case 'fillPolygon':path(a[0],n[0]==='f');break;
   case 'circle':case 'fillCircle':g.beginPath();g.arc(this.X(this.px),this.Y(this.py),this.S(a[0]),0,2*Math.PI);n[0]==='f'?g.fill():g.stroke();break;
   case 'ellipse':case 'fillEllipse':g.beginPath();g.ellipse(this.X(this.px),this.Y(this.py),this.S(a[0]/2),this.S(a[1]/2),0,0,2*Math.PI);n[0]==='f'?g.fill():g.stroke();break;
   case 'arc':case 'fillArc':{const cx=this.X(this.px),cy=this.Y(this.py),r=this.S(a[0]),s=-a[1]*Math.PI/180,e=-(a[1]+a[2])*Math.PI/180;g.beginPath();if(n[0]==='f')g.moveTo(cx,cy);g.arc(cx,cy,r,s,e,a[2]>0);if(n[0]==='f'){g.closePath();g.fill()}else g.stroke();break}
   case 'setColor':this.col=this.color(a);break;
   case 'lineWidth':this.lw=a[0];break;
   case 'bgColor':g.fillStyle=this.color(a);g.fillRect(0,0,this.c.width,this.c.height);break;
   case 'clear':g.fillStyle='#fff';g.fillRect(0,0,this.c.width,this.c.height);break;
   case 'text':g.font=(14*devicePixelRatio)+'px Inter,sans-serif';if(a.length>=3)g.fillText(String(a[2]),this.X(a[0]),this.Y(a[1]));else g.fillText(String(a[0]),this.X(this.px),this.Y(this.py));break;
   case 'makeColor':return a.length>=3?this.hex(`rgb(${a[0]},${a[1]},${a[2]})`):this.hex(String(a[0]));
   case 'getPixelColor':{if(!g)return '#ffffff';const d=g.getImageData(Math.round(this.X(a[0])),Math.round(this.Y(a[1])),1,1).data;return '#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('')}
   case 'getKeyCode':{const k=this.keys.length?this.keys.shift():0;return k}
   case 'kbhit':return this.keys.length>0;
  }
  return null},
 keyWait(){return new Promise((res,rej)=>{if(this.keys.length)return res(this.keys.shift());this.waiters.push({res,rej})})},
 key(code){if(this.waiters.length)this.waiters.shift().res(code);else{this.keys.push(code);if(this.keys.length>50)this.keys.shift()}if(this.H.keyPressed)this.fire('keyPressed',[code],true)},
 world(e){const r=this.c.getBoundingClientRect();return [this.x0+(e.clientX-r.left)/r.width*(this.x1-this.x0),this.y1-(e.clientY-r.top)/r.height*(this.y1-this.y0)]},
 async fire(name,args,force){const f=this.H[name];if(!f)return;if(this.busy&&!force)return;this.busy=true;
  try{await Sk.misceval.asyncToPromise(()=>Sk.misceval.callsimOrSuspend(f,...args.map(v=>Number.isInteger(v)&&name==='keyPressed'?new Sk.builtin.int_(v):new Sk.builtin.float_(v))))}
  catch(e){outAdd('\n'+String(e)+'\n','e');this.H={}}
  this.busy=false;recheck()},
 stop(){this.H={};this.active=false;this.waiters.forEach(w=>w.rej(new Error('STOP')));this.waiters=[];this.keys=[]}
};
window.__GP=GP;
GP.c.tabIndex=0;
GP.c.addEventListener('pointerdown',e=>{GP.c.focus();GP.c.setPointerCapture&&GP.c.setPointerCapture(e.pointerId);const [x,y]=GP.world(e);GP.fire('mousePressed',[x,y],true);GP.fire('mouseClicked',[x,y],true)});
GP.c.addEventListener('pointerup',e=>{const [x,y]=GP.world(e);GP.fire('mouseReleased',[x,y],true)});
GP.c.addEventListener('pointermove',e=>{const [x,y]=GP.world(e);if(e.buttons&1)GP.fire('mouseDragged',[x,y]);else GP.fire('mouseMoved',[x,y])});
GP.c.style.touchAction='none';
const JK={Delete:127,Enter:10};
document.addEventListener('keydown',e=>{if(!GP.active&&!GP.waiters.length)return;if(e.target.closest&&e.target.closest('.CodeMirror,input,textarea,video,.modal'))return;if(e.ctrlKey&&e.altKey)return;
 if(e.key==='F5')return;let code=JK[e.key]||e.keyCode;if(e.key.length===1&&/[a-z]/i.test(e.key))code=e.key.toUpperCase().charCodeAt(0);e.preventDefault();GP.key(code)});
const GPN=['makeGPanel','line','pos','move','draw','point','rectangle','fillRectangle','triangle','fillTriangle','polygon','fillPolygon','circle','fillCircle','ellipse','fillEllipse','arc','fillArc','setColor','lineWidth','bgColor','clear','text','makeColor','getPixelColor','getKeyCode','kbhit'];
const MODS={
 'src/lib/_gp.js':`var $builtinmodule=function(n){var m={};var G=window.__GP;
m.cmd=new Sk.builtin.func(function(nm,args){var r=G.run(Sk.ffi.remapToJs(nm),Sk.ffi.remapToJs(args));return r==null?Sk.builtin.none.none$:Sk.ffi.remapToPy(r)});
m.on=new Sk.builtin.func(function(k,f){G.H[Sk.ffi.remapToJs(k)]=f;return Sk.builtin.none.none$});
m.keywait=new Sk.builtin.func(function(){if(!G.g)G.init([0,1,0,1]);return Sk.misceval.promiseToSuspension(G.keyWait().then(function(c){return new Sk.builtin.int_(c)}))});
m.delay=new Sk.builtin.func(function(ms){return Sk.misceval.promiseToSuspension(new Promise(function(r){setTimeout(function(){r(Sk.builtin.none.none$)},Sk.ffi.remapToJs(ms))}))});return m;}`,
 'src/lib/gpanel.py':'import _gp\n'+GPN.filter(n=>n!=='makeGPanel').map(n=>`def ${n}(*a, **k):\n    return _gp.cmd("${n}", list(a))\n`).join('')+
  'def makeGPanel(*a, **k):\n    _gp.cmd("makeGPanel", list(a))\n    for n in k:\n        _gp.on(n, k[n])\ndef getKeyCodeWait():\n    return _gp.keywait()\ndef delay(ms):\n    _gp.delay(ms)\ndef title(t):\n    pass\ndef enableRepaint(b):\n    pass\ndef repaint():\n    pass\n',
 'src/lib/_vfsjs.js':`var $builtinmodule=function(n){var m={};m.get=new Sk.builtin.func(function(k){var v=window.VFS[Sk.ffi.remapToJs(k)];return v===undefined?Sk.builtin.none.none$:new Sk.builtin.str(v)});m.put=new Sk.builtin.func(function(k,v){window.__vput(Sk.ffi.remapToJs(k),Sk.ffi.remapToJs(v));return Sk.builtin.none.none$});return m;}`,
 'src/lib/_vfs.py':`import _vfsjs
class VFile:
    def __init__(self, name, mode):
        self.name = name
        self.mode = mode
        self.closed = False
        self.p = 0
        self.c = ""
        if mode[0] == "r":
            c = _vfsjs.get(name)
            if c is None:
                raise IOError("[Errno 2] Datei nicht gefunden: '" + name + "'")
            self.c = c
        elif mode[0] == "w":
            _vfsjs.put(name, "")
        elif mode[0] == "a":
            if _vfsjs.get(name) is None:
                _vfsjs.put(name, "")
    def read(self):
        r = self.c[self.p:]
        self.p = len(self.c)
        return r
    def readline(self):
        i = self.c.find("\\n", self.p)
        if i < 0:
            i = len(self.c) - 1
        r = self.c[self.p:i+1]
        self.p = i + 1
        return r
    def readlines(self):
        r = []
        while self.p < len(self.c):
            r.append(self.readline())
        return r
    def write(self, s):
        if self.mode[0] == "r":
            raise IOError("Datei ist nur zum Lesen geoeffnet")
        _vfsjs.put(self.name, _vfsjs.get(self.name) + str(s))
    def close(self):
        self.closed = True
    def __iter__(self):
        return iter(self.readlines())
    def __enter__(self):
        return self
    def __exit__(self, a, b, c):
        self.close()
def vopen(name, mode="r"):
    return VFile(name, mode)
`};
window.__vput=(k,v)=>{VFS[k]=v;if(!FILES[k]||FILES[k]!==v){S.vfs[k]=v;save()}};
function showOut(w){$('outw').classList.toggle('gpon',w==='gp')}
const ERRDE={NameError:'Name nicht definiert',SyntaxError:'Syntaxfehler',IndentationError:'Einrückungsfehler',TypeError:'Falscher Datentyp',ValueError:'Ungültiger Wert',ZeroDivisionError:'Division durch null',IndexError:'Index außerhalb der Liste',KeyError:'Schlüssel nicht gefunden',AttributeError:'Attribut/Methode existiert nicht',ImportError:'Modul nicht gefunden',IOError:'Datei-Fehler'};
async function runPy(code,opts={}){
 if(!window.Sk){outAdd('Python konnte nicht geladen werden. Prüfe die Internetverbindung (cdn.jsdelivr.net muss erreichbar sein).\n','e');return null}
 quiet=!!opts.quiet;autoIn=opts.inputs?[...opts.inputs]:null;
 if(!quiet){OUT.textContent='';$('bStop').disabled=false;$('bRun').disabled=true;showOut('out')}
 GP.stop();GP.g=null;GP.log=[];if(opts.keys)GP.keys=[...opts.keys];stopReq=false;running=true;clearErr();
 const inputs=[];const r={code,out:'',err:null,g:{},inputs,gp:GP.log,vfs:VFS};curR=r;
 Sk.configure({output:t=>{r.out+=t;outAdd(t)},read:f=>{if(MODS[f])return MODS[f];if(Sk.builtinFiles&&Sk.builtinFiles.files[f]!==undefined)return Sk.builtinFiles.files[f];throw new Sk.builtin.ImportError('Modul nicht gefunden: '+f)},__future__:Sk.python2,execLimit:Number.POSITIVE_INFINITY,yieldLimit:60});
 const mk=raw=>new Sk.builtin.func(function(p){const pr=p===undefined?'':Sk.ffi.remapToJs(p);return Sk.misceval.promiseToSuspension(askInput(String(pr)).then(s=>{const v=raw?new Sk.builtin.str(s):conv(s);inputs.push({p:String(pr),v:Sk.ffi.remapToJs(v),t:v.tp$name});return v}))});
 const t0=Date.now();
 try{
  const vm=await Sk.misceval.asyncToPromise(()=>Sk.importModule('_vfs',false,true));
  Sk.builtins.input=mk(false);Sk.builtins.raw_input=mk(true);Sk.builtins.open=vm.$d.vopen;
  const m=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,code,true),{'*':()=>{if(stopReq)throw new Error('STOP');if(quiet&&Date.now()-t0>8000)throw new Error('STOP')}});
  for(const k in m.$d){if(k.startsWith('__'))continue;const o=m.$d[k];const t=o&&o.tp$name;if(t==='function'||t==='module'||t==='builtin_function_or_method'||t==='classobj'||t==='type')continue;let v;try{v=Sk.ffi.remapToJs(o)}catch(e){v=null}r.g[k]={v,t}}
 }catch(e){
  if(e&&(/STOP|ABBRUCH/.test(e.message||'')||/STOP|ABBRUCH/.test(String(e)))){outAdd('\nProgramm wurde abgebrochen.\n','e');r.err={type:'Stop',msg:''};GP.stop()}
  else{const tp=e&&e.tp$name?e.tp$name:'Fehler';let msg='';try{msg=e.args&&e.args.v&&e.args.v[0]?Sk.ffi.remapToJs(e.args.v[0]):String(e)}catch(_){msg=String(e)}
   let ln=null;if(e&&e.traceback){const tb=e.traceback.filter(t=>/stdin/.test(t.filename||''));if(tb.length)ln=tb[tb.length-1].lineno}
   if(!ln){const mm=/line (\d+)/.exec(String(e));if(mm)ln=+mm[1]}
   msg=String(msg).replace("name '","Der Name '").replace("' is not defined","' ist nicht definiert");
   outAdd(`\n${ln?'Zeile '+ln+': ':''}${tp} – ${ERRDE[tp]||''}\n${msg}\n`,'e');r.err={type:tp,msg,line:ln};GP.stop();
   if(ln&&cm.addLineClass&&!quiet){errLine=ln-1;cm.addLineClass(errLine,'background','errline')}}
 }
 running=false;autoIn=null;quiet=false;$('bStop').disabled=true;$('bRun').disabled=false;
 if(GP.active&&Object.keys(GP.H).length&&!opts.quiet){$('bStop').disabled=false;outAdd('(GPanel wartet auf Maus/Tastatur – Stopp beendet das Programm)\n','i')}
 return r;
}
window.__runPy=runPy;
let lastR=null;
async function pass(t,i){$('taskSt').textContent='✔ Aufgabe gelöst!';$('taskSt').className='st ok';setTask(null);
 (S.progs[S.ch]=S.progs[S.ch]||[]).push({task:strip(t.task).slice(0,140),code:cm.getValue()});if(t.opt)star(i);save();
 add({k:'me',x:'✔ Programm läuft: '+strip(t.task).slice(0,70)+(strip(t.task).length>70?'…':'')});
await say('K',t.ok||['Läuft! Sehr gut.','Top, das passt.','Genau so. Weiter geht’s.','Sauber programmiert!'][Math.floor(Math.random()*4)]);done()}
function evalTask(r){if(!task||!r)return;const t=task,i=taskI;let res;try{res=t.check(r)}catch(e){res='Prüfung fehlgeschlagen ('+e.message+')'}
 if(res===true)pass(t,i);else $('taskSt').textContent='Noch nicht ganz: '+res}
function recheck(){if(task&&lastR&&task.ev)evalTask(lastR)}
async function runBtn(){if(running)return;const r=await runPy(cm.getValue());lastR=r;evalTask(r)}
$('bRun').onclick=runBtn;$('bStop').onclick=()=>{stopReq=true;GP.stop();if(!running){$('bStop').disabled=true;outAdd('\nProgramm beendet.\n','i')}};
document.addEventListener('keydown',e=>{if(e.key==='F5'){e.preventDefault();runBtn()}if(e.key==='Escape')closeM()});

/* ===================== SELBSTTEST (Lehrkraft) ===================== */
async function selfTest(){const rep=[];const saveVFS=JSON.stringify(VFS);
 for(const c of CH){if(c.todo)continue;for(let j=0;j<c.steps.length;j++){const st=c.steps[j];if(st.t!=='code'||st.sol==null)continue;
  Object.assign(VFS,JSON.parse(saveVFS));
  const r=await runPy(st.sol,{quiet:true,inputs:st.tin||[],keys:st.tkeys});
  if(st.tev){for(const ev of st.tev){if(ev[0]==='key'){GP.key(ev[1]);await sleep(40)}else await GP.fire(ev[0],ev.slice(1),true)}await sleep(60)}
  let res;try{res=st.check(r)}catch(e){res='EXC '+e.message}
  if(res===true&&st.expectErr)res=true;
  rep.push([c.nr,j,res===true?'OK':String(res),r.out.slice(0,80).replace(/\n/g,'|')]);GP.stop()}}
 Object.keys(VFS).forEach(k=>delete VFS[k]);Object.assign(VFS,JSON.parse(saveVFS));
 window.__rep=rep;return rep}
window.__selfTest=selfTest;
$('ltTest').onclick=async()=>{$('ltBody').innerHTML='<p>Selbsttest läuft …</p>';const rep=await selfTest();const bad=rep.filter(x=>x[2]!=='OK');
 $('ltBody').innerHTML=`<p>${rep.length-bad.length} von ${rep.length} Musterlösungen bestehen die Prüfung.</p>`+bad.map(x=>`<pre>Kap ${x[0]} Schritt ${x[1]}: ${esc(x[2])}\n${esc(x[3])}</pre>`).join('')};

/* ===================== SPIELSTAND (Code, QR, Link) ===================== */
const OPTS=[];CH.forEach(c=>c.steps.forEach((s,j)=>{if(s.opt)OPTS.push(c.nr+'-'+j)}));
const SB=Math.max(24,OPTS.length),B32='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',NB=2+5+7+18+SB+8,NC=Math.ceil(NB/5);
/* Version 1: ohne Namen (alte Codes). Version 2: Der Name fließt in die Prüfsumme ein, steht aber nicht im Code. */
function cks(v,name){let c=7;for(const z of nameKey(name))c=(c*31+z.codePointAt(0))%251;while(v>0n){c=(c*31+Number(v&255n))%251;v>>=8n}return c}
function makeCode(){let v=0n;const put=(x,b)=>{v=(v<<BigInt(b))|(BigInt(x)&((1n<<BigInt(b))-1n))};
 put(S.name?2:1,2);put(S.ch,5);put(Math.min(127,idx()),7);let dm=0n;S.done.forEach(n=>dm|=1n<<BigInt(n-1));put(dm,18);let sm=0n;OPTS.forEach((k,i)=>{if(S.stars[k])sm|=1n<<BigInt(i)});put(sm,SB);put(cks(v,S.name),8);
 let s='';for(let i=0;i<NC;i++){s=B32[Number(v&31n)]+s;v>>=5n}return s.match(/.{1,4}/g).join('-')}
function readCode(str,name){const t=String(str).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/I/g,'1');if(t.length!==NC)return null;let v=0n;
 for(const ch of t){const i=B32.indexOf(ch);if(i<0)return null;v=(v<<5n)|BigInt(i)}
 const get=b=>{const x=v&((1n<<BigInt(b))-1n);v>>=BigInt(b);return x};const cs=Number(get(8)),vn=Number(v>>BigInt(NB-10));
 if(vn===2){if(!nameKey(name))return {frage:1};if(cks(v,name)!==cs)return null}else if(vn!==1||cks(v)!==cs)return null;
 const sm=get(SB),dm=get(18),ix=Number(get(7)),ch=Number(get(5)),ver=Number(get(2));if(ver!==vn||!CH.find(c=>c.nr===ch))return null;
 const done=CH.map(c=>c.nr).filter(n=>dm&(1n<<BigInt(n-1)));const stars={};OPTS.forEach((k,i)=>{if(sm&(1n<<BigInt(i)))stars[k]=1});return {ch,idx:ix,done,stars}}
function rebuild(n,upto){const c=CH.find(x=>x.nr===n);const lg=[],cl=[];
 c.steps.slice(0,upto).forEach((st,j)=>{if(st.t==='m')lg.push({k:'m',w:st.w,x:st.x});else if(st.t==='sys')lg.push({k:'sys',x:st.x});else if(st.t==='doc')lg.push({k:'doc',w:st.w||'F',title:st.title,html:st.html});
  else if(st.t==='info')lg.push({k:'info',title:st.title,x:st.x});else if(st.t==='clue'){lg.push({k:'clue',x:st.x});cl.push(st.x)}
  else if(st.q){lg.push({k:'m',w:st.w||'F',x:(st.t==='log'?'📓 ':'')+st.q,q:st.opt?2:1});S.q[n+'-'+j]=1;
   if((st.t==='quiz'||st.t==='cls')&&(!st.opt||S.stars[n+'-'+j]))lg.push({k:'me',x:'Gelöst ✔\n'+resTab(st.items)})}
  else if(st.t==='code'){lg.push({k:'me',x:'✔ '+strip(st.task).slice(0,70)+'…'});S.code['started'+n+'-'+j]=1}
  (st.vids||[]).forEach(v=>lg.push(vidE(v)));
  if(n===1&&j===NAMEI&&S.name)lg.push({k:'m',w:'F',x:NQ},{k:'me',x:S.name},{k:'m',w:'F',x:NW})});
 S.logs[n]=lg;S.clues[n]=cl}
function applyState(o,extra,name){const keep={lb:S.lb,progs:S.progs,vfs:S.vfs},kl={klasse:S.klasse||null,ohneKlasse:S.ohneKlasse};S=fresh();if(extra){S.lb=extra.lb||{};S.progs=extra.progs||{};S.vfs=extra.vfs||{}}else Object.assign(S,keep);
 S.klasse=kl.klasse;if(kl.ohneKlasse)S.ohneKlasse=1;liveLast='';
 S.name=name;updName();
 S.done=o.done;S.stars=o.stars;S.ch=o.ch;S.unl=[...new Set([1,o.ch,...o.done,...o.done.map(n=>n+1)])].filter(n=>CH.find(c=>c.nr===n));
 o.done.forEach(n=>{const c=CH.find(x=>x.nr===n);const e=c.steps.findIndex(s=>s.t==='end');S.idx[n]=e;rebuild(n,e)});
 const c=CH.find(x=>x.nr===o.ch);const ix=Math.min(o.idx,c.steps.length-1);S.idx[o.ch]=ix;rebuild(o.ch,ix);
 S.logs[o.ch].push({k:'sys',x:'Spielstand geladen ✔'});Object.assign(VFS,FILES,S.vfs);save();closeM();updAkte();updStars();updKap();renderLog();loadCode();advance()}
const b64u={enc:u=>{let s='';u.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},dec:s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}};
async function pack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));if(!window.CompressionStream)return 'j'+b64u.enc(raw);
 const s=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'z'+b64u.enc(new Uint8Array(await new Response(s).arrayBuffer()))}
async function unpack(t){let u=b64u.dec(t.slice(1));if(t[0]==='z'){const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));u=new Uint8Array(await new Response(s).arrayBuffer())}return JSON.parse(new TextDecoder().decode(u))}
const WEB=/^https?:$/.test(location.protocol)&&!/claude\.ai|claudeusercontent|claude\.site/.test(location.hostname);
const BASE=WEB?location.origin+location.pathname:(typeof HOME_URL!=='undefined'?HOME_URL:'');
function qrSvg(text){try{const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){return ''}}
function openSave(){const code=makeCode();$('svCode').textContent=code;$('svMsg').textContent='';$('svWho').innerHTML=S.name?`Dein Name dazu: <b>${esc(S.name)}</b><br>Schreib beides auf. Der Code funktioniert nur zusammen mit deinem Namen.`:'';
 const qtext=BASE?BASE+'#c='+code.replace(/-/g,''):code;$('svQr').innerHTML=window.qrcode?qrSvg(qtext):'';$('svLink').hidden=!BASE;openM('mSave')}
$('bSave').onclick=openSave;
$('svCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('svCode').textContent);$('svCopy').textContent='Kopiert ✔'}catch(e){$('svCopy').textContent='Bitte abschreiben'}setTimeout(()=>$('svCopy').textContent='Code kopieren',2000)};
$('svLink').onclick=async()=>{const p=await pack({c:makeCode(),lb:S.lb,progs:S.progs,vfs:S.vfs});const url=BASE+'#s='+p;
 try{await navigator.clipboard.writeText(url);$('svMsg').textContent='Link kopiert. Schick ihn dir z. B. per Mail. Er enthält auch dein Logbuch. Zum Laden brauchst du deinen Namen.'}catch(e){$('svMsg').textContent='Kopieren nicht möglich.'}};
let pending=null;
async function tryLoad(str){str=String(str).trim();let o=null,extra=null;const nm=$('svName').value.trim().replace(/\s+/g,' ');
 const m=/#?([cs])=([\w-]+)/.exec(str);
 try{if(m&&m[1]==='s'){extra=await unpack(m[2]);o=readCode(extra.c,nm)}else o=readCode(m?m[2]:str,nm)}catch(e){o=null}
 if(o&&o.frage){if(!$('mSave').classList.contains('on'))openSave();$('svIn').value=str;$('svMsg').textContent='Gib noch den Namen ein, mit dem du gespielt hast, und klicke dann auf „Laden“.';$('svName').focus();return}
 if(!o){$('svMsg').textContent='Code und Name passen nicht zusammen. Bitte beides genau prüfen (Bindestriche und Groß-/Kleinschreibung sind egal).';return}
 const has=S.done.length||Object.keys(S.idx).some(k=>S.idx[k]>3);
 if(has&&pending!==str+'|'+nm){pending=str+'|'+nm;$('svMsg').textContent='Achtung: Dein aktueller Spielstand auf diesem Rechner wird ersetzt. Zum Bestätigen nochmal auf „Laden“ klicken.';return}
 pending=null;applyState(o,extra,nameOk(nm)&&nameKey(nm).length>1?nm:'')}
window.__save={makeCode,readCode,tryLoad};$('svLoad').onclick=()=>tryLoad($('svIn').value);$('svIn').onkeydown=$('svName').onkeydown=e=>{if(e.key==='Enter')tryLoad($('svIn').value)};

/* ===================== START ===================== */
if(!S.unl.includes(S.ch))S.ch=1;
if(location.hash==='#schnell')fast=true;
updName();updAkte();updKap();updStars();renderLog();loadCode();advance();
updKl();$('ltLive').hidden=!LIVE;
/* Noch keine Klasse gewählt (auch bei Spielständen von vor der Live-Übersicht): einmal fragen */
if(LIVE&&!S.klasse&&!S.ohneKlasse&&!/^#[cs]=/.test(location.hash))openKl();
liveSend();
if(/^#[cs]=/.test(location.hash)){const h=location.hash;try{history.replaceState(null,'',location.pathname)}catch(e){}
 const has=S.done.length||Object.keys(S.idx).some(k=>S.idx[k]>3);if(!has)tryLoad(h);else{openSave();$('svIn').value=h;$('svMsg').textContent='Aus dem Link wurde ein Spielstand erkannt. Gib deinen Namen ein und klicke auf „Laden“, um ihn zu übernehmen.'}}
}
