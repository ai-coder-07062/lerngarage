'use strict';
/* Duelle: zu zweit an einem Gerät (Tipp-Rennen, Aufgaben-Duell) und Rennen gegen einen Code. Wird nach garage.js geladen. */

/* ---------- Reiter auf den Rennseiten ---------- */
const RSEITE=[['geg','Gegner',()=>rennen()],['zwei','Zu zweit',()=>zuzweit()],['code','Mit Code',()=>mitCode()]];
const rkopf=t=>`<div class="zeile"><button class="klein" id="z" aria-label="Zurück">←</button><h1>Autorennen</h1><span class="fuell"></span><span class="klein stern" aria-label="${stn(guth())} Guthaben">${STERN}${guth()}</span></div><div class="wahl" style="margin-top:12px" role="group" aria-label="Rennart">${RSEITE.map(([k,n])=>`<button data-rt="${k}" aria-pressed="${k==t}">${n}</button>`).join('')}</div>`;
const rbind=()=>{scrollTo(0,0);$('#z').onclick=start;app.querySelectorAll('[data-rt]').forEach(b=>b.onclick=RSEITE.find(x=>x[0]==b.dataset.rt)[2])};
const rnoch=()=>rfrei()<=0?`Für heute sind alle ${rtag()} Rennen gefahren. Morgen geht es weiter!`:guth()<STARTGELD?`Du brauchst ${stn(STARTGELD)} für den Start.`:`Heute noch ${rfrei()} Rennen`;

/* ---------- Renncode: 6 Zeichen aus Zeit (Hundertstel, 13 Bit), Auto (4), PS (6) und Prüfzahl (7).
   Aufbau, ABC und PSW nie ändern, sonst passen Codes zwischen zwei Versionen nicht mehr ---------- */
const ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const PSW=[...new Set([75,110,140,150,180,220,300,600].flatMap(b=>[0,40,60,100,140,160,200].map(t=>b+t)))].sort((a,b)=>a-b).concat([0,40,60,100,140,160,200].map(t=>1000+t)); // Neues nur hinten anfügen, höchstens 64
const streu=x=>{x=Math.imul(x^x>>>15,0x2c1b3c6d);x=Math.imul(x^x>>>12,0x297a2d39);return(x^x>>>15)>>>0};
function codeAus(t,auto,p){const h=Math.round(t*100),i=PSW.reduce((b,x,j)=>Math.abs(x-p)<Math.abs(PSW[b]-p)?j:b,0);if(!(h>0&&h<8192))return'';
 const n=h|auto<<13|i<<17,c=streu(n+7)&127,x=(n^streu(c+99)&0x7fffff)+c*2**23;let s='';for(let j=0;j<6;j++)s+=ABC[Math.floor(x/32**j)%32];return s.slice(0,3)+'-'+s.slice(3)}
function codeLies(s){s=s.toUpperCase().replace(/[^A-Z0-9]/g,'');if(s.length!=6||[...s].some(z=>!ABC.includes(z)))return null;
 let x=0;for(let j=5;j>=0;j--)x=x*32+ABC.indexOf(s[j]);const c=Math.floor(x/2**23),n=x%2**23^streu(c+99)&0x7fffff;if((streu(n+7)&127)!=c)return null;
 const t=(n&8191)/100,auto=n>>13&15,p=PSW[n>>17];return t&&AUTOS[auto]&&p?{code:s.slice(0,3)+'-'+s.slice(3),t,auto,ps:p}:null}
// Tipptempo, mit dem ein Auto mit p PS genau nach T Sekunden im Ziel ist
function tempoFuer(T,p){const f=q=>{let u=0,b=0,t=0;while(b<LANG&&t<100){u+=(schub(p)*q*(1-u/vmax(p))-WIND*u)/120;b+=u/120;t+=1/120}return t};let a=.1,z=80;for(let i=0;i<24;i++){const m=(a+z)/2;if(f(m)>T)a=m;else z=m}return z}
const codeK=(t,auto,p)=>{const c=t&&codeAus(t,auto,p);return`<div class="kasten rco">${c?`<p>Dein Renncode</p><b id="rc">${c}</b><p class="leise">Gib ihn weiter! Wer ihn in der Lerngarage unter „Mit Code“ eintippt, fährt gegen deine Zeit von ${sek(t)}.</p>`:'<p class="leise">Fahr bis ins Ziel, dann bekommst du einen Renncode.</p>'}</div>`};
function mitCode(vor=''){if(zu())return sperre();weg();setFach('');
 app.innerHTML=rkopf('code')+`<div class="kasten" style="margin:0"><label class="kzf" style="margin:0">Renncode vom anderen<input id="ci" class="cin" maxlength="9" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ABC-234" value="${esc(vor)}"></label><button class="haupt" id="cp" style="width:100%;margin-top:14px">Gegner suchen</button><p id="cm" role="status" style="text-align:center;font-weight:600;margin-top:12px;min-height:26px"></p></div><div id="cg"></div>
<p class="leise" style="margin-top:16px">Nach jedem Rennen bekommst du einen Renncode. Der andere öffnet die Lerngarage auf seinem Gerät und tippt ihn hier ein. Danach schickt er dir seinen Code zurück.</p>`;rbind();
 $('#ci').oninput=()=>{$('#cg').innerHTML='';$('#cm').textContent=''};$('#ci').onkeydown=e=>{if(e.key=='Enter')$('#cp').click()};
 $('#cp').onclick=()=>{const co=codeLies($('#ci').value);if(!co){$('#cg').innerHTML='';return $('#cm').textContent=$('#ci').value.trim()?'Den Code gibt es nicht. Schau noch einmal genau hin.':'Tippe zuerst den Code ein.'}
  $('#ci').blur();$('#cm').textContent='Gegner gefunden!';$('#cg').innerHTML=`<div class="kasten vsk"><div>${autoS(S.auto)}<b>Du</b></div><i>gegen</i><div>${autoS(co.auto,false,'',{})}<b>${sek(co.t)}</b></div></div><p style="text-align:center;margin:12px 0">Ihr fahrt beide mit ${co.ps} PS. Es zählt nur, wer schneller tippt!</p><button class="haupt" id="rs" style="width:100%" ${kannR()?'':'disabled'}>Rennen fahren für ${stn(STARTGELD)}</button><p class="leise" style="text-align:center;margin-top:10px">${rnoch()}</p>`;$('#rs').onclick=()=>fahren(0,co)};
 if(vor)$('#cp').click()}

/* ---------- Zu zweit: Auswahl. S.duell = {geg, namen, auto, art, ich, er}; eigene Namen bleiben nur auf dem Gerät ---------- */
const DZIEL=10,DNAMEN=['Papa','Mama','Gast'];
// Schlüssel stehen im Spielstand (S.duell.ich, S.duell.er), nie umbenennen
const DPREIS=10,STUFE={m20:['mathe','Plus und Minus bis 20'],m100:['mathe','Plus und Minus bis 100'],m1000:['mathe','Plus und Minus bis 1000'],ein:['mathe','Mal: kleines Einmaleins'],gross:['mathe','Mal: großes Einmaleins'],tein:['mathe','Geteilt: kleines Einmaleins'],tgross:['mathe','Geteilt: großes Einmaleins'],abst:['mathe','Abstand bis 20, vor und zurück'],vgl:['mathe','Größer oder kleiner'],vglr:['mathe','Größer oder kleiner mit Rechnen'],nach:['mathe','Nächster Zehner und Hunderter'],rund:['mathe','Runden'],recht:['deutsch','Rechtschreibung'],dik:['deutsch','Diktat'],schwer:['deutsch','Schwere Wörter'],en:['englisch','Englisch']};
// Rechtschreibung im Duell: richtig|falsch|falsch|falsch. Falsche Schreibungen dürfen kein anderes echtes Wort sein
const DWORT=s=>s.trim().split(/\s+/).map(x=>x.split('|')),DDIK=DWORT(`komme|kome|kohme|kohmme immer|imer|ihmer|iemer Unterricht|Untericht|Unterrischt|Underricht dran|drann|drahn|trann bog|bok|bohg|bogg hatte|hadde|hahte|hadte verletzt|ferletzt|verlezt|verletst muss|muß|mus|muhs ärgert|ergert|ärgerd|ährgert voll|vol|foll|vohl Schmutz|Schmuz|Schmuts|Schmuzt erinnere|erinere|errinnere|erinnerre letzten|lezten|lätzten|letsten dort|dord|dorrt|dohrt hatten|hadden|hahten|hadten Spaß|Spas|Spahs|Schpaß Hitze|Hize|Hietze|Hitse schwitzten|schwizten|schwitsten|schwietzten`),
 DSCHWER=DWORT(`Rhythmus|Rythmus|Rhytmus|Rhythmuss Widerstand|Wiederstand|Widerstant|Wiederstant Standard|Standart|Standardt|Standhard Akquise|Aquise|Akquiese|Aqkuise Terrasse|Terasse|Terrase|Therrasse Reparatur|Reperatur|Repparatur|Reparratur separat|seperat|separrat|sepparat Galerie|Gallerie|Galarie|Gallarie Karussell|Karusell|Karrussell|Karussel Kommissar|Komissar|Kommisar|Komisar Satellit|Satelit|Sattelit|Satelitt Apparat|Aparat|Apparrat|Aparrat Interesse|Interresse|Intresse|Interese Zucchini|Zuchini|Zucchinni|Zuccini Lizenz|Lizens|Liezenz|Litzenz Voraussetzung|Vorraussetzung|Vorausetzung|Voraussätzung nämlich|nähmlich|nemlich|nämmlich Adresse|Addresse|Adrese|Addrese aggressiv|agressiv|aggresiv|agresiv Hobbys|Hobbies|Hobbis|Hobys Maschine|Maschiene|Maschinne|Maschihne Gymnastik|Gymnastick|Gümnastik|Gymnasstik Paket|Packet|Pakett|Packett Entgelt|Entgeld|Endgelt|Endgeld brillant|brilliant|brillliant|brilant Dilettant|Dilletant|Diletant|Dilettand Thermometer|Termometer|Thermommeter|Termomether Kapazität|Kappazität|Kapatzität|Kapazitet Reflexion|Reflektion|Reflecktion|Reflexjon Rückgrat|Rückgrad|Rückrat|Rükgrat Quarantäne|Quarantene|Quarantähne|Karantäne Stegreif|Stehgreif|Stegreiff|Steggreif projizieren|projezieren|projizzieren|projitzieren Triumph|Triumpf|Trihumph|Triumf tolerant|tollerant|tolerrant|tolerand Ressource|Resource|Ressurce|Ressourse endgültig|entgültig|endgültich|endgüldig morgendlich|morgentlich|morgenlich|morgendlig Verwandtschaft|Verwandschaft|Verwantschaft|Ferwandtschaft`);
const stufen=()=>Object.keys(STUFE).filter(k=>fachAn(STUFE[k][0]));
function dst(){const d=S.duell=Object.assign({geg:'Papa',namen:[],auto:1,art:'auf',ich:'m100',er:'gross'},S.duell),l=stufen();if(!AUTOS[d.auto])d.auto=1;for(const k of['ich','er'])if(l.length&&!l.includes(d[k]))d[k]=l[0];if(!l.length)d.art='tipp';return d}
function zuzweit(){if(zu())return sperre();weg();setFach('');const d=dst(),l=stufen(),auf=d.art=='auf',wahlS=(k,t)=>`<label class="kzf">${t}<select data-l="${k}">${l.map(x=>`<option value="${x}" ${x==d[k]?'selected':''}>${STUFE[x][1]}</option>`).join('')}</select></label>`;
 app.innerHTML=rkopf('zwei')+`<div class="kasten vsk" style="margin:0"><div>${autoS(S.auto)}<b>Du</b></div><i>gegen</i><div><button id="da" class="dau" aria-label="Anderes Auto für ${esc(d.geg)}">${autoS(d.auto,false,'',{})}<b>${esc(d.geg)}</b><small>Auto wechseln</small></button></div></div>
<div class="dna" role="group" aria-label="Gegen wen?">${[...DNAMEN,...d.namen].map((n,i)=>`<button data-n="${i}" aria-pressed="${n==d.geg}">${esc(n)}</button>`).join('')}<button id="dn1">Anderer Name</button></div><form id="dnf" class="zeile" style="margin-bottom:14px" hidden><input id="dni" class="cin" style="flex:1;min-width:0;margin:0;font-size:20px" maxlength="12" autocomplete="off" aria-label="Name"><button class="klein ek">Fertig</button></form>
${l.length?`<div class="wahl" role="group" aria-label="Spiel"><button data-art="auf" aria-pressed="${auf}">Aufgaben-Duell</button><button data-art="tipp" aria-pressed="${!auf}">Tipp-Rennen</button></div>`:''}
${auf?`<div class="kasten" style="margin:0">${wahlS('ich','Deine Aufgaben')}${wahlS('er',`Aufgaben für ${esc(d.geg)}`)}</div>`:''}
<p style="text-align:center;margin:12px 0">${auf?`Jede richtige Antwort schiebt dein Auto an. Wer zuerst ${DZIEL} hat, gewinnt.`:'Ihr habt beide gleich viel PS. Wer schneller tippt, gewinnt.'} Legt das Gerät zwischen euch.</p>
<button class="haupt" id="rs" style="width:100%" ${kannR()?'':'disabled'}>Los geht’s für ${stn(STARTGELD)}</button><p class="leise" style="text-align:center;margin-top:10px">${rnoch()}</p>${auf?`<div class="kasten" style="margin-top:14px;text-align:center"><b style="font-size:20px">Eltern-Duell</b><p style="margin:6px 0 12px">Kostet keine Sterne, zählt nicht als Rennen, und die Spielzeit bleibt stehen. Gewinnst du, bekommst du ${stn(DPREIS)}!</p><button class="klein ek" id="re" style="width:100%;min-height:56px" ${S.pin?'':'disabled'}>Mit Eltern-Code starten</button>${S.pin?'':'<p class="leise" style="margin-top:8px">Dafür legt ein Erwachsener zuerst im Bereich „Für Eltern“ einen Code fest.</p>'}</div>`:''}`;rbind();
 if($('#re'))$('#re').onclick=()=>elternDuell();
 const neu=()=>{const y=scrollY;merk();zuzweit();scrollTo(0,y)};
 $('#da').onclick=()=>{d.auto=(d.auto+1)%AUTOS.length;neu()};app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{d.geg=[...DNAMEN,...d.namen][b.dataset.n];neu()});
 $('#dn1').onclick=()=>{$('#dnf').hidden=false;$('#dni').focus()};$('#dnf').onsubmit=e=>{e.preventDefault();const n=$('#dni').value.trim();if(!n)return;if(![...DNAMEN,...d.namen].includes(n))d.namen=[n,...d.namen].slice(0,3);d.geg=n;neu()};
 app.querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>{d.art=b.dataset.art;neu()});app.querySelectorAll('[data-l]').forEach(s=>s.onchange=()=>{d[s.dataset.l]=s.value;merk()});$('#rs').onclick=()=>duell(d.art)}

// Eltern-Duell: Code vor jedem Duell neu, kein Startgeld, zählt nicht als Rennen, Spielzeit steht (.frei, siehe Zeituhr in kern.js), nur bei Sieg des Kindes DPREIS Sterne
const elternDuell=()=>{if(S.pin)pinFrage({text:'Eltern-Duell: ',was:'Eltern-Duell freigegeben',zurueck:zuzweit,auf:()=>duell('auf',true)})};

/* ---------- Aufgaben fürs Duell: {t Frage, k kleine Zeile darüber, o Antworten, r richtige} ---------- */
function dAufgabe(k){let a,b,r,t,nah;
 if(k=='en'){const x=FACH.englisch.aufgaben('ehoer')[0],w=x.w,fl=w.b?.[0]=='#';return{t:`${w.b?fl?`<i class="df" style="background:${w.b}"></i> `:w.b+' ':''}${esc(w.d||w.z)}`,o:x.o.map(y=>y.e),r:w.e}}
 const wort=(k,[r,...f])=>({k,t:'',o:misch([r,...f]),r});
 if(k=='dik'||k=='schwer'||k=='recht'){const D=FACH.deutsch.pruef;
  if(k=='recht'){const l=misch(D.ALLE).slice(0,4);return wort('Welches Wort ist richtig?',l.map((x,i)=>i?x.v+x.falsch+x.n:x.wort))}
  if(k=='dik'&&Math.random()<.3){const[v,w]=aus(D.KLEBT).match(/(\S+)_([^\s.?!]+)/).slice(1);return wort('Was ist richtig getrennt?',[`${v} ${w}`,v+w,`${v.slice(0,-1)} ${v.slice(-1)}${w}`,`${v}${w[0]} ${w.slice(1)}`])}
  return wort('Welches Wort ist richtig?',aus(k=='dik'?DDIK:DSCHWER))}
 if(k=='vgl'||k=='vglr'){if(k=='vgl'){a=zuf(12,989);const z=[...String(a)];b=aus([a,a+zuf(1,9),a-zuf(1,9),a+10*zuf(1,3),+misch(z).join(''),+z.reverse().join('')]);if(b<10)b=a+1;t=`${a} ○ ${b}`}
  else{const x=zuf(2,9),y=zuf(2,9),p=zuf(12,60),q=zuf(11,39),mal=Math.random()<.6;a=mal?x*y:p+q;b=Math.max(1,a+aus([0,0,1,-1,2,-2,5,-5,10,-10]));t=`${mal?`${x} · ${y}`:`${p} + ${q}`} ○ ${b}`}
  return{k:'Welches Zeichen passt?',t,o:['<','=','>'],r:a<b?'<':a>b?'>':'='}}
 if(k=='abst'){[a,b]=aus(FACH.mathe.pruef.AGR.flat()).split('-').map(Number);r=b-a;if(Math.random()<.5)[a,b]=[b,a];return{k:'Wie weit ist es?',t:`${a} → ${b}`,o:misch([r,...misch([r-1,r+1,r+2,r-2].filter(x=>x>0)).slice(0,3)]).map(String),r:String(r)}}
 if(k=='nach'||k=='rund'){const h=Math.random()<.4?100:10;do a=zuf(11,989);while(a%10==0);const lo=Math.floor(a/h)*h,hi=lo+h,vor=Math.random()<.5,n=h==10?'Zehner':'Hunderter';r=k=='rund'?a%h>=h/2?hi:lo:vor?lo:hi;const w=lo+hi-r;
  return{k:k=='rund'?`Runde auf ${n}`:vor?`${n} davor`:`${n} danach`,t:String(a),o:misch([r,w,...misch([lo-h,hi+h,hi+2*h].filter(x=>x>=0)).slice(0,2)]).map(String),r:String(r)}}
 if(k=='tein'||k=='tgross'){[r,b]=k=='tein'?[zuf(2,10),zuf(2,10)]:[zuf(3,19),zuf(11,19)];t=`${r*b} : ${b}`;nah=[1,-1,2,-2,3].concat(r>12?[10,-10]:[])}
 else if(k=='ein'||k=='gross'){[a,b]=k=='ein'?[zuf(2,10),zuf(2,10)]:[zuf(11,19),zuf(3,19)];r=a*b;t=`${a} · ${b}`;nah=[a,-a,b,-b,10,-10,2,-2]}
 else{const g={m20:20,m100:100,m1000:1000}[k],u=g==1000&&Math.random()<.6?10:1,plus=Math.random()<.5,m=g/u;b=zuf(3,m==20?9:m==100?29:9)*u;a=zuf(b/u+1,m-1)*u;if(plus&&a+b>g)a=g-b-zuf(0,Math.min(9,m-b/u-1))*u;r=plus?a+b:a-b;t=`${a} ${plus?'+':'−'} ${b}`;nah=[1,-1,2,-2,10,-10].map(x=>x*u)}
 const f=misch([...new Set(nah.map(x=>r+x))].filter(x=>x>=0&&x!=r)).slice(0,3);return{t,o:misch([r,...f]).map(String),r:String(r)}}

/* ---------- Zu zweit: Spielfeld. Obere Hälfte steht auf dem Kopf, im Querformat liegen beide nebeneinander. H[0] = Kind, H[1] = Gegner ---------- */
function duell(art,frei=false){if(zu())return sperre();if(!frei&&!kannR())return zuzweit();weg();setFach('');const d=dst(),N=['Du',d.geg],P=ps(S.auto),auf=art=='auf',wagen=j=>j?autoG(d.auto,false,{}):autoG(S.auto);
 const bahn=i=>`<svg class="ds" viewBox="0 0 400 92" aria-hidden="true"><path d="M0 0H400V92H0Z" fill="var(--str)"/><path d="M0 46H400" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/>${Array.from({length:16},(_,n)=>`<path d="M${372+n%2*7} ${(n>>1)*11.5}h7v11.500h-7z" fill="${(n+(n>>1))%2?'#1d2a3a':'#fff'}"/>`).join('')}${[1-i,i].map((j,z)=>`<g transform="translate(0 ${z*46+8})"><g class="dc" data-c="${j}"><g transform="scale(.8)">${wagen(j)}</g></g></g>`).join('')}</svg>`;
 app.innerHTML=`<div class="du${frei?' frei':''}">${[1,0].map(i=>`<section class="dh ${i?'oben':''}" data-p="${i}" aria-label="${esc(N[i])}">${bahn(i)}<div class="dt" role="status"></div><div class="dun"></div></section>`).join('<div class="dm"><button class="klein" id="z" aria-label="Duell beenden">✕</button></div>')}</div>`;
 const feld=$('.du'),H=[0,1].map(i=>{const e=app.querySelector(`[data-p="${i}"]`);return{t:e.querySelector('.dt'),u:e.querySelector('.dun'),a:0,v:0,tm:0,letzt:0,taps:0,k:0,zu:0,schon:new Set()}});
 const da=()=>document.contains(feld),sag=(i,t)=>H[i].t.innerHTML=t,fahr=(j,x)=>feld.querySelectorAll(`[data-c="${j}"]`).forEach(c=>c.style.transform=`translateX(${4+304*Math.min(1,x)}px)`);
 let laeuft=false,sieger=-1,t=0,alt=0;$('#z').onclick=()=>zuzweit();feld.addEventListener('gesturestart',e=>e.preventDefault());fahr(0,0);fahr(1,0);scrollTo(0,0);
 // immer pointerdown statt click: Safari meldet click nicht zuverlässig, wenn beide gleichzeitig tippen
 H.forEach((h,i)=>{sag(i,i?`${esc(N[1])}, das ist deine Seite.`:'Das ist deine Seite.');h.u.innerHTML='<button class="haupt db">Bereit!</button>';h.u.firstChild.onpointerdown=e=>{e.preventDefault();if(h.da)return;h.da=1;h.u.firstChild.disabled=true;sag(i,i?'Warte auf das andere Auto …':`Warte auf ${esc(N[1])} …`);tStd();if(H.every(x=>x.da))setTimeout(()=>zaehl3(3),500)}});
 const zaehl3=c=>{if(!da())return;if(c){H.forEach((h,i)=>{h.u.innerHTML='';sag(i,`<b class="dz">${c}</b>`)});ton([[440,0,.18]]);return setTimeout(()=>zaehl3(c-1),800)}
  if(!frei)gefahren();merk();ton([[880,0,.45]]);laeuft=true;auf?H.forEach((h,i)=>neu(i)):tippen()};
 const gewinnt=i=>{if(sieger>=0)return;sieger=i;tFest();H.forEach((h,j)=>sag(j,j==i?'<b>Gewonnen!</b>':auf?'<b>Knapp daneben!</b>':'<b>Fahr noch ins Ziel!</b>'))};
 const schluss=()=>{if(!laeuft)return;laeuft=false;setTimeout(()=>{if(da())ergebnis()},1300)};
 // Aufgaben-Duell: nach einer falschen Antwort 3 Sekunden Sperre mit Countdown, nur für diese Seite, die Aufgabe bleibt. Keine Aufgabe zweimal, solange es andere gibt
 const neu=i=>{const h=H[i];for(let n=0;n<40;n++){h.q=dAufgabe(i?d.er:d.ich);if(!h.schon.has(h.q.t+'|'+h.q.r))break}h.schon.add(h.q.t+'|'+h.q.r);h.zu=0;sag(i,`<div>${h.q.k?`<span class="dk">${h.q.k}</span>`:''}${h.q.t?`<b class="dq">${h.q.t}</b>`:''}</div>`);const lang=Math.max(...h.q.o.map(o=>o.length));h.u.innerHTML=`<div class="do${h.q.o.length==3?' drei':''}${lang>9?' lang':''}">${h.q.o.map((o,n)=>`<button data-o="${n}">${esc(o)}</button>`).join('')}</div>`;
  h.u.querySelectorAll('[data-o]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();if(h.zu||!laeuft||b.disabled)return;h.zu=1;
   if(h.q.o[b.dataset.o]==h.q.r){b.className='gut';h.k++;fahr(i,h.k/DZIEL);if(h.k>=DZIEL){gewinnt(i);return schluss()}ton([[i?659:523,0,.12]]);setTimeout(()=>{if(da()&&laeuft)neu(i)},280)}
   else{b.className='ach';b.disabled=true;h.u.firstChild.classList.add('zu');ton([[260,0,.14]]);const w=document.createElement('b');w.className='dw';h.u.append(w);const warte=n=>{if(!da()||!laeuft)return w.remove();if(!n){h.zu=0;w.remove();return h.u.firstChild.classList.remove('zu')}w.textContent=n;setTimeout(()=>warte(n-1),1000)};warte(3)}})};
 // Tipp-Rennen: gleiche Fahrphysik wie im Rennen, beide mit den PS des Kindes
 const tippen=()=>{H.forEach((h,i)=>{sag(i,'<b>Tipp, tipp, tipp!</b>');h.u.innerHTML='<button class="pedal"><b>GAS</b></button>';const b=h.u.firstChild;b.onpointerdown=e=>{e.preventDefault();b.classList.add('dr');setTimeout(()=>b.classList.remove('dr'),90);const j=performance.now();if(!laeuft||h.tm||j-h.letzt<85)return;h.letzt=j;h.taps++;h.v+=schub(P)*(1-h.v/vmax(P))}});
  alt=performance.now();H.forEach(h=>h.letzt=alt);requestAnimationFrame(bild)};
 const bild=z=>{if(!da()||!laeuft)return;let dt=Math.min(.05,Math.max(0,(z-alt)/1000));alt=z;
  while(dt>0){const s=Math.min(dt,1/120);dt-=s;t+=s;for(const h of H){h.v=Math.max(0,h.v-h.v*(h.tm?1.6:WIND)*s);h.a+=h.v*s;if(!h.tm&&h.a>=LANG)h.tm=t-(h.a-LANG)/h.v}
   if(sieger<0&&H.some(h=>h.tm))gewinnt(H[0].tm&&(!H[1].tm||H[0].tm<=H[1].tm)?0:1)}
  H.forEach((h,i)=>fahr(i,h.a/LANG));if(sieger>=0){const x=H[1-sieger];if(x.tm||z-x.letzt>3000||t>80)schluss()}requestAnimationFrame(bild)};
 const ergebnis=()=>{const ich=sieger==0,h=H[0],noch=frei||kannR();if(frei&&ich){S.sterne+=DPREIS;protokoll(`Eltern-Duell gewonnen, ${stn(DPREIS)}`)}
  app.innerHTML=`<div class="ende"><p class="gr" style="font-size:42px">${ich?'Du hast gewonnen!':`${esc(N[1])} hat gewonnen!`}</p>${ich?autoS(S.auto,false,'a'):autoS(d.auto,false,'a',{})}<p style="font-size:20px">${auf?`Du: ${h.k} richtig, ${esc(N[1])}: ${H[1].k} richtig`:H.map((x,i)=>`${esc(N[i])}: ${x.tm?sek(x.tm):'nicht im Ziel'}`).join('<br>')}</p>${frei?`<p style="font-size:22px;font-weight:700;margin-top:10px">${ich?`Du bekommst ${stn(DPREIS)}!`:'Diesmal gibt es keine Sterne. Es hat dich aber auch nichts gekostet.'}</p>`:''}${auf?'':codeK(h.tm,S.auto,P)}
<div class="reihe"><button class="haupt" id="n">${noch?'Revanche':'Zurück'}</button><button class="klein" id="h" style="min-height:60px;font-size:20px">${noch?'Ändern':'Startseite'}</button></div></div>`;scrollTo(0,0);
  $('#n').onclick=()=>frei?elternDuell():noch?duell(art):zuzweit();$('#h').onclick=()=>noch?zuzweit():start()}}
