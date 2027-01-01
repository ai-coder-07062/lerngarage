'use strict';
/* Lerngarage, gemeinsamer Kern: Speicher, Sterne, Garage, Rennen, Spielzeit, Elternbereich, Runden, Updates.
   Ein Fach steht in faecher/<name>.js und meldet sich mit fachNeu() an, siehe werkzeug/LIESMICH.md. */
const VERSION='2.13.0';
const $=s=>document.querySelector(s),app=$('#app');
const zuf=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),aus=l=>l[zuf(0,l.length-1)];
const misch=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=zuf(0,i);[l[i],l[j]]=[l[j],l[i]]}return l};

/* ---------- Fächer ---------- */
const FACH={};let fach='';
// f.alle() = alle Spiele des Fachs, f.spiele() = nur die eingeschalteten (S.man, Schlüssel über alle Fächer eindeutig, fehlender Eintrag = an)
function fachNeu(k,f){f.alle=f.spiele;f.spiele=()=>Object.fromEntries(Object.entries(f.alle()).filter(([x])=>S.man[x]??1));FACH[k]=f;for(const x in f.leer||{})if(!(x in S))S[x]=structuredClone(f.leer[x])}
const setFach=k=>{if(k!=fach)FACH[fach]?.weg?.();fach=k;document.body.dataset.fach=k};
// Eltern schalten Fächer frei (S.fan, fehlender Eintrag = an), mindestens eins bleibt an
const fachAn=k=>!!(S.fan[k]??1),faecher=()=>Object.keys(FACH).filter(fachAn);
const spieleVon=k=>Object.keys(FACH[k].spiele()).filter(x=>!FACH[k].spiele()[x][3]);

/* ---------- Speicher (nur auf diesem Gerät). SP und vorhandene Felder nie ändern, sonst ist der Spielstand weg ---------- */
const SP='zahlenstrasse',LEER=()=>Object.assign({ton:true,sterne:0,auto:0,zeit:null,bonus:{},sich:0,renn:null,duell:null,pin:'',pinf:null,prot:[],tag:null,runden:null,rstd:2,man:{},hat:[],klang:'',strecke:'std',kz:'',extra:0,ein:[],fan:{},autos:[0],tun:{},weg:0,stat:{}},...Object.values(FACH).map(f=>structuredClone(f.leer||{})));
let S=LEER(),roh={};try{roh=JSON.parse(localStorage.getItem(SP)||'{}');S=Object.assign(S,roh)}catch(e){}
// ganz alte Spielstände (vor 1.2.0) kannten keinen Kauf: damals freigeschaltete Autos bleiben
if(!S.autos||!('autos'in roh))S.autos=roh.sterne&&!('autos'in roh)?[...Array(12).keys()].filter(i=>i<=roh.sterne/12):[0];
if(typeof S.bonus!='object'||!S.bonus)S.bonus=S.bonus?{mathe:S.bonus}:{};
const merk=()=>{try{localStorage.setItem(SP,JSON.stringify(S))}catch(e){}};
const zaehl=(k,ok)=>{S.stat[k]=((S.stat[k]||'')+(ok?'1':'0')).slice(-30)};
const quote=k=>{const s=S.stat[k];return s?`${[...s].filter(x=>x=='1').length} von ${s.length}`:''};

/* ---------- Töne ---------- */
let ac;function ton(l){if(!S.ton)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume();l.forEach(([f,t,d,ty,f2])=>{const o=ac.createOscillator(),g=ac.createGain(),z=ac.currentTime+t;o.type=ty||'triangle';o.frequency.setValueAtTime(f,z);if(f2)o.frequency.exponentialRampToValueAtTime(f2,z+d);g.gain.setValueAtTime(.0001,z);g.gain.exponentialRampToValueAtTime(ty?.07:.16,z+.02);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g).connect(ac.destination);o.start(z);o.stop(z+d+.02)})}catch(e){}}
const tStd=()=>ton([[523,0,.14],[784,.11,.26]]),tAch=()=>ton([[260,0,.2]]),tFest=()=>ton([[523,0,.15],[659,.13,.15],[784,.26,.15],[1047,.39,.4]]);

/* ---------- Vorlesen (Stimme des Geräts), gemeinsam für alle Fächer. Eigenheiten älterer iPhones:
   - ohne vorherigen Fingertipp wird Sprache stumm verworfen: der erste Tipp gibt sie mit einem leeren Text frei
   - Sprechen direkt nach dem Abbrechen wird verschluckt: abgebrochen wird nur, wenn etwas läuft, danach kurz warten
   - Stimmenliste manchmal leer oder Stimme nicht geladen: dann nur mit der Sprache versuchen
   - iOS 15 vom Home-Bildschirm: Sprachausgabe startet nie, dort (und nach zwei stummen Versuchen) Aufnahmen aus ton/ (Liste TON, erzeugt mit werkzeug/toene.py) ---------- */
const VL=window.speechSynthesis,IOS=/iP(hone|ad|od)/.test(navigator.userAgent);let vlU=0,vlAb=-1e9,vlT=null,vlFrei=-1e9,vlQ=null;
const OS=+(navigator.userAgent.match(/iP(?:hone|ad|od).*? OS (\d+)_/)||[])[1]||0;let nurTon=!!navigator.standalone&&OS>0&&OS<16;
const tonB={},clip=(t,l)=>TON[l.slice(0,2)]?.w[t],hoerbar=(t,s)=>!!s&&(!nurTon||!!clip(t,s.lang));
const tonAuf=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume()}catch(e){}};
async function aufnahme(t,l,an,aus){const c=clip(t,l),ich=vlT={};if(!c)return aus?.();
 try{tonAuf();const d=TON[l.slice(0,2)].d,b=await(tonB[d]=tonB[d]||fetch(d).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}));const a=await new Promise((j,n)=>ac.decodeAudioData(b.slice(c[0],c[0]+c[1]),j,n));
  if(vlT!=ich)return;vlQ=ac.createBufferSource();vlQ.buffer=a;vlQ.connect(ac.destination);vlQ.start();an?.()}catch(e){delete tonB[TON[l.slice(0,2)].d];if(vlT==ich)aus?.()}}
const stimmen=l=>{if(nurTon)return[{lang:l,name:'Aufnahme',ersatz:1}];try{const v=VL.getVoices();return v.length||!IOS?v.filter(x=>x.lang.toLowerCase().startsWith(l.slice(0,2))):[{lang:l,name:'Standardstimme',ersatz:1}]}catch(e){return[]}};
function stumm(){clearTimeout(vlU);vlT=null;try{vlQ?.stop()}catch(e){}vlQ=null;try{if(VL&&(VL.speaking||VL.pending)){VL.cancel();vlAb=performance.now()}}catch(e){}}
// liest t vor; an() = Ton hat begonnen, aus() = auch der zweite Versuch blieb stumm
function vorlesen(t,stimme,tempo,an,aus){if(nurTon){stumm();return aufnahme(t,stimme.lang,an,aus)}if(!VL)return aus?.();if(performance.now()-vlFrei>50)stumm();clearTimeout(vlU);
 const versuch=n=>{const u=new SpeechSynthesisUtterance(t);let da=false;vlT=u;u.lang=stimme.lang;u.rate=tempo;if(!n&&!stimme.ersatz)u.voice=stimme;
  u.onstart=u.onend=()=>{if(da||vlT!=u)return;da=true;clearTimeout(vlU);an?.()};
  try{VL.resume?.();VL.speak(u)}catch(e){}
  vlU=setTimeout(()=>{if(da||vlT!=u)return;stumm();if(n){if(!clip(t,stimme.lang))return aus?.();nurTon=true;return aufnahme(t,stimme.lang,an,aus)}vlU=setTimeout(()=>versuch(1),250)},2500)};
 const w=200-(performance.now()-vlAb);w>0?vlU=setTimeout(()=>versuch(0),w):versuch(0)}
// Ton bei jedem Tipp freigeben: die Aufnahme startet erst kurz danach
document.addEventListener('click',()=>{if(nurTon||IOS)tonAuf()},true);
if(VL&&IOS&&!nurTon)document.addEventListener('click',()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;VL.speak(u);vlFrei=performance.now()}catch(e){}},{capture:true,once:true});
function vorlesTest(){const e=$('#vt');if(!e)return;const l=Object.entries(FACH).filter(([,f])=>f.vorlesen),ohne=l.flatMap(([,f])=>{const[s,w]=f.eigeneT();return w.filter(t=>!clip(t,s))});
 e.innerHTML=`<div class="zeile" style="flex-wrap:wrap">${l.map(([k,f])=>`<button class="klein ek" data-vt="${k}">${f.titel} testen</button>`).join('')}</div><p id="vm" role="status" style="margin-top:10px">Tippe auf einen Knopf, dann liest das Gerät einen Satz vor.</p>${nurTon?`<p class="leise" style="margin-top:8px">Dieses Gerät liest mit Aufnahmen vor, weil die Sprachausgabe hier stumm bleibt.</p>${ohne.length?`<p class="leise" style="margin-top:8px;-webkit-user-select:text;user-select:text">Eigene Wörter ohne Aufnahme (sie werden gezeigt statt vorgelesen): ${esc(ohne.join(', '))}</p>`:''}`:''}`;
 const m=t=>{if($('#vm'))$('#vm').textContent=t};
 e.querySelectorAll('[data-vt]').forEach(b=>b.onclick=()=>{const f=FACH[b.dataset.vt],[t,s]=f.vorlesen();if(!s)return m(`Keine Stimme für ${f.titel} gefunden. Lade sie in den iPhone-Einstellungen unter Bedienungshilfen, Gesprochene Inhalte, Stimmen und öffne die App neu.`);
  m('Einen Moment …');vorlesen(t,s,.8,()=>m(`Das Gerät spricht (${s.name}). Nichts zu hören? Dann Lautstärke, Lautlos-Schalter und verbundene Kopfhörer prüfen.`),()=>m(`Das Gerät spricht nicht (${s.name}, ${stimmen(s.lang).length} Stimmen). Bitte die App ganz schließen, neu öffnen und noch einmal testen.`))})}

/* ---------- Bilder ---------- */
const FORM={
klein:['M8 30V20Q9 15 16 14L24 5Q26 3 30 3H48Q52 3 55 6L62 15 70 17Q74 18 74 23V30Z','M25 14L30 7H39V14ZM42 14V7H48L55 14Z'],
limo:['M4 30V20Q4 16 10 15L20 14 29 6Q31 4 35 4H47Q50 4 53 6L62 14 72 16Q77 17 77 22V30Z','M26 14L33 8H40V14ZM43 14V8H48L56 14Z'],
kombi:['M4 30V10Q5 4 11 4H47Q50 4 53 6L62 14 72 16Q77 17 77 22V30Z','M9 14V8H23V14ZM26 14V8H40V14ZM43 14V8H48L56 14Z'],
gross:['M4 29V8Q5 1 11 1H48Q51 1 54 4L61 12 71 14Q77 15 77 21V29Z','M9 13V6H23V13ZM26 13V6H40V13ZM43 13V6H49L56 13Z'],
sport:['M3 30V22Q4 18 12 17L26 15 36 9Q38 8 42 8H48Q52 8 56 11L64 17 73 19Q78 20 78 25V30ZM1 12H13V15H9V19H5V15H1Z','M32 16L39 11H47Q50 11 52 12L57 16Z'],
bus:['M4 30V6Q4 2 9 2H62Q67 2 69 6L75 18Q77 20 77 24V30Z','M9 15V7H22V15ZM25 15V7H38V15ZM41 15V7H54V15ZM57 15V7H64L69 15Z'],
pickup:['M3 30V16H34V5Q34 3 37 3H50Q53 3 55 5L62 14 72 16Q77 17 77 22V30Z','M38 14V7H49L56 14Z'],
esuv:['M4 29V14Q4 10 8 8L17 4Q21 2 26 2H43Q48 2 52 5L61 12 72 15Q77 16.500 77 21V29Z','M12 13L20 6.500H31V13ZM34 13V6H43Q46 6 48 8L54 13Z'],
renn:['M2 28L5 20H24L29 15H39L43 19 70 23 78 27V30H2ZM1 9H13V13H9V21H5V13H1Z','M31 13A5 5 0 0 1 41 13L41 16H31Z']};
const AUTOS=[['Kleiner Flitzer','klein','#d8352a'],['Limousine','limo','#2267c4'],['Kombi','kombi','#2c8a57'],['Schulbus','bus','#eda400'],['Raubein','gross','#6b7685'],['Sportflitzer','sport','#ee6a1f'],['Pick-up','pickup','#7a4bb5'],['Dicker Brummer','gross','#2a2f38'],['Reisekombi','kombi','#0f94a0'],['Rennwagen','renn','#d8352a'],['Sportpfeil','sport','#9aa7b4'],['Superrenner','renn','#d6a010'],['Eisblitz','esuv','#4f7fc4']];
const STERN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" fill="#ffc72e" stroke="#a87700" stroke-width="1.500" stroke-linejoin="round"/></svg>';
/* ---------- Autos kaufen und tunen: verdiente Sterne (S.sterne) minus ausgegebene (S.weg) ---------- */
const guth=()=>S.sterne+(S.extra||0)-(S.weg||0),stn=n=>`${n} ${n==1?'Stern':'Sterne'}`;
/* ---------- Je Spiel und Tag höchstens rundenV() Runden mit Sternen, damit abgewechselt wird; Eltern stellen die Vorgabe für jeden Tag ein (S.rstd) und ändern sie je Spiel für heute (S.runden = {d, n:{spiel:runden}}). Wie viele Sterne, sagt wert() des Fachs ---------- */
const rundenV=()=>Math.max(1,Math.round(S.rstd)||2),tagD=()=>{const d=new Date;return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const heute=k=>S.tag&&S.tag.d==tagD()?S.tag.n[k]||0:0,rundenH=k=>(S.runden?.d==tagD()?S.runden.n[k]:null)??rundenV(),rest=k=>Math.max(0,rundenH(k)*RUNDE-heute(k));
function stern(k){if(!rest(k))return 0;if(!S.tag||S.tag.d!=tagD())S.tag={d:tagD(),n:{}};S.tag.n[k]=heute(k)+1;const w=FACH[fach].wert(k);S.sterne+=w;return w}
const restT=k=>`<span class="ht ${rest(k)?'':'voll'}">${rest(k)?`Noch ${rest(k)}-mal ${stn(FACH[fach].wert(k))}`:rundenH(k)?'Heute alle Sterne geholt':'Heute ohne Sterne'}</span>`;
const anderes=k=>spieleVon(fach).filter(x=>x!=k&&rest(x)).sort((a,b)=>FACH[fach].wert(b)-FACH[fach].wert(a)||rest(b)-rest(a))[0];
/* ---------- Extras: Kennzeichen, Klänge, Strecken (S.hat = gekaufte Extras) ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KLANG={s_troet:['Hupe',10,[[392,0,.16,'sawtooth'],[494,0,.16,'sawtooth'],[392,.2,.35,'sawtooth'],[494,.2,.35,'sawtooth']]],s_tatue:['Tatütata',15,[[440,0,.28,'square'],[587,.3,.28,'square'],[440,.6,.28,'square'],[587,.9,.28,'square']]],s_melo:['Melodie-Hupe',20,[[523,0,.13,'square'],[659,.14,.13,'square'],[587,.28,.13,'square'],[784,.42,.13,'square'],[1047,.56,.32,'square']]],s_motor:['Motorsound',25,[[90,0,.45,'sawtooth',260],[130,.45,.45,'sawtooth',340],[260,.9,.6,'sawtooth',90]]]};
const STRECKE={w_nacht:['Nachtfahrt',40],w_strand:['Strand',50],w_schnee:['Schnee',60],w_renn:['Rennstrecke',80]},KZPREIS=20;
const hatX=k=>S.hat.includes(k),tGut=()=>S.klang&&KLANG[S.klang]?ton(KLANG[S.klang][2]):tStd();
const strecke=()=>document.body.dataset.st=S.strecke||'std';
const tanne=(x,s)=>`<g transform="translate(${x} 82) scale(${s})"><path d="M-3 0h6v-8h-6z" fill="#7b5146"/><path d="M-17-7h34L0-32zM-13-22h26L0-46z" fill="#3b7a5a"/><path d="M-6-37L0-46 6-37 2-39-1-36zM-7-24L0-31 8-24 3-26-2-23z" fill="#fff"/></g>`;
// Bild hinter dem Auto, 400 x 84: [hinter dem Hügel, davor]
function deko(k){return{
nacht:[[[30,14],[78,34],[128,10],[176,28],[232,12],[284,32],[322,10],[388,44]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.6:2.300}" fill="#fff6cf"/>`).join('')+'<circle cx="356" cy="24" r="13" fill="#ffe9a8"/><circle cx="361" cy="20" r="3" fill="#ecd286"/><circle cx="352" cy="28" r="2" fill="#ecd286"/>',''],
strand:['<circle cx="352" cy="22" r="14" fill="#ffd34d"/><path d="M0 56H400V84H0Z" fill="#4fb4d8"/><path d="M150 63h26M230 60h20M300 64h30" stroke="#fff" stroke-width="2" stroke-linecap="round"/>','<path d="M38 84Q44 58 36 34" stroke="#8a5a34" stroke-width="5" fill="none"/><path d="M36 34Q14 22 4 38M36 34Q20 12 6 18M36 34Q44 10 62 16M36 34Q58 24 68 40" stroke="#2f9150" stroke-width="6" fill="none" stroke-linecap="round"/>'],
schnee:['',tanne(26,.9)+tanne(376,1)+tanne(346,.6)+[[70,20],[112,44],[150,14],[204,36],[250,16],[300,42],[330,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="#b9cfe0"/>`).join('')],
renn:['','<path d="M296 74V44H392V74Z" fill="#8a94a0"/><path d="M290 44L300 34H398V44Z" fill="#c9302a"/>'+[0,1].map(r=>[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${304+i*11.5}" cy="${53+r*11}" r="3.800" fill="${['#ffc72e','#fff','#2267c4','#ee6a1f'][(i+r)%4]}"/>`).join('')).join('')+'<path d="M24 80V22" stroke="#1d2a3a" stroke-width="3"/><path d="M25 22h32v20H25z" fill="#fff" stroke="#1d2a3a"/><path d="M25 22h8v5h-8zM41 22h8v5h-8zM33 27h8v5h-8zM49 27h8v5h-8zM25 32h8v5h-8zM41 32h8v5h-8zM33 37h8v5h-8zM49 37h8v5h-8z" fill="#1d2a3a"/>']}[k]||['','']}
const kulisse=k=>{const[a,b]=deko(k);return`<svg class="kul" viewBox="0 0 400 84" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${a}<path d="M0 84V70Q100 48 210 66T400 60V84Z" fill="var(--hueg)"/>${b}</svg>`};
const meinKz=()=>hatX('kz')&&S.kz?S.kz:'';
const kzH=t=>t?`<span class="nk"><i></i>${esc(t)}</span>`:'';
const kzSvg=(x,y,t)=>{if(!t)return'';const b=t.length*9+18;return`<g transform="translate(${x-b/2} ${y})"><rect width="${b}" height="20" rx="4" fill="#fff" stroke="#1d2a3a" stroke-width="2"/><path d="M1.500 2h6v16h-6z" fill="#1450a3"/><text x="${b/2+3}" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2a3a">${esc(t)}</text></g>`};

/* ---------- Eltern: Sterne für echte Belohnungen einlösen; Entwicklermenü ---------- */
const zahl=v=>/^\d{1,5}$/.test(v.trim())?+v:0;
function einloesen(rueck){const e=$('#el');if(!e)return;const l=S.ein;
 e.innerHTML=`<p>Guthaben: <b id="eg">${stn(guth())}</b></p><label>Belohnung<input id="ew" maxlength="40" placeholder="zum Beispiel Eis essen" autocomplete="off"></label><label>Sterne<input id="en" inputmode="numeric" maxlength="5" autocomplete="off"></label><div class="zeile" style="flex-wrap:wrap;margin-top:12px"><button class="klein ek" id="eb">Einlösen</button><span id="em" role="status"></span></div>${l.length?`<div style="margin-top:12px">${l.slice(-8).reverse().map((x,i)=>`<div class="bal"><span>${esc(x.t)}<br><span class="leise" style="font-weight:400">${x.d}</span></span><span>−${x.n}${!i&&rueck?'<br><button class="tipp" id="er">Rückgängig</button>':''}</span></div>`).join('')}</div>`:''}`;
 let sicher='';const m=t=>$('#em').textContent=t;$('#ew').oninput=$('#en').oninput=()=>{sicher='';$('#eb').textContent='Einlösen';m('')};
 $('#eb').onclick=()=>{const n=zahl($('#en').value),t=$('#ew').value.trim()||'Belohnung';if(!n)return m('Bitte eine Zahl eintragen.');if(n>guth())return m(`So viele Sterne sind nicht da, es sind ${guth()}.`);
  if(!sicher){sicher=1;$('#eb').textContent=`${stn(n)} abziehen?`;return m('Zum Bestätigen noch einmal tippen.')}
  S.weg=(S.weg||0)+n;S.ein=[...S.ein,{t,n,d:new Date().toLocaleDateString('de-DE')}].slice(-30);merk();einloesen(true);$('#em').textContent=`${stn(n)} eingelöst.`};
 if($('#er'))$('#er').onclick=()=>{const x=S.ein.pop();S.weg-=x.n;merk();einloesen();$('#em').textContent='Rückgängig gemacht.'}}
const pruefz=s=>{let x=2166136261;for(const c of 'werkstatt'+s)x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0};
function versteckt(){let n=0;$('#ve').onclick=()=>{if(++n<7||$('#dv'))return;$('#ve').insertAdjacentHTML('afterend','<div class="kasten" id="dv"><label>Code<input id="dc" class="pkt" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false"></label><label>Sterne<input id="dn" inputmode="numeric" maxlength="4" autocomplete="off"></label><div class="zeile" style="margin-top:12px;flex-wrap:wrap"><button class="klein ek" id="db">Sterne gutschreiben</button><button class="klein ek" id="dz">'+FREI+' Minuten freischalten</button><button class="klein ek" id="dr">'+RTAG+' Rennen freischalten</button><span id="dm" role="status"></span></div></div>');
 $('#dr').onclick=()=>{const ok=pruefz($('#dc').value.trim())==CODE;$('#dc').value='';if(!ok)return $('#dm').textContent='Der Code stimmt nicht.';rplus().n+=RTAG;protokoll(`Entwicklermenü: ${RTAG} Rennen`);rennplus();zugang();$('#dm').textContent=`Freigeschaltet, heute noch ${rfrei()} Rennen.`};
 $('#dz').onclick=()=>{const ok=pruefz($('#dc').value.trim())==CODE;$('#dc').value='';if(!ok)return $('#dm').textContent='Der Code stimmt nicht.';heuteZ().x=(S.zeit.x||0)+FREI;protokoll(`Entwicklermenü: ${FREI} Minuten`);spielzeit();zugang();$('#dm').textContent=`Freigeschaltet, heute bis ${limit()} Minuten.`};
 $('#db').onclick=()=>{const a=zahl($('#dn').value);if(pruefz($('#dc').value.trim())!=CODE)return $('#dc').value='',$('#dm').textContent='Der Code stimmt nicht.';if(!a)return $('#dm').textContent='Bitte eine Zahl eintragen.';S.extra=(S.extra||0)+a;protokoll(`Entwicklermenü: ${stn(a)}`);zugang();$('#dn').value=$('#dc').value='';einloesen();$('#dm').textContent=`${stn(a)} dazu, jetzt ${guth()}.`}}}
const CODE=3871442041;

/* ---------- Runde: 8 Aufgaben, was nicht gleich klappt, kommt am Ende noch einmal ---------- */
const RUNDE=8;let R=null,A=null;
function weg(){R=null;sofort=false;document.onkeydown=null;FACH[fach]?.weg?.()}
function los(k,thema=''){if(zu())return sperre();if(fzu(fach))return fachZu();weg();const l=FACH[fach].aufgaben(k,thema).map((a,p)=>({...a,p}));
R={k,thema,l,anz:l.length,punkt:Array(l.length).fill(0),neu:0,ri:0};naechste()}
function naechste(){FACH[fach].weg?.();if(!R.l.length)return ende();A={...R.l.shift(),fehl:0,vers:0,schritt:0,fertig:false};
app.innerHTML=`<div class="zeile"><button class="klein" id="x" aria-label="Runde beenden">✕</button><div class="punkte" role="img" aria-label="Aufgabe ${A.p+1} von ${R.anz}">${R.punkt.map((p,i)=>`<i class="${p==2?'an':p==1?'noch':''} ${i==A.p?'jetzt':''}"></i>`).join('')}</div><span class="stern">${STERN}<span id="st">${guth()}</span></span></div>
<div class="runde"><div class="frage" id="fr"></div><div id="bu"></div><div class="meld" id="me" role="status"></div><div class="unten" id="un"></div></div>`;
const f=fach;$('#x').onclick=()=>fachseite(f);document.onkeydown=null;FACH[fach].zeige()}
const melde=(t,k='')=>{$('#me').className='meld '+k;$('#me').textContent=t};
const LOB=['Richtig!','Genau!','Stark!','Super gemacht!','Klasse!'];
function falsch(t){A.fehl++;A.vers++;tAch();melde(t,'ach')}
// Aufgabe fertig: t = Erklärung, kat = Name für die Auswertung im Elternbereich
function geschafft(t,kat){FACH[fach].weg?.();A.fertig=true;document.onkeydown=null;const gut=!A.fehl;if(!A.wdh){zaehl(kat,gut);FACH[fach].nach?.(gut)}
 if(gut){R.ri++;const w=stern(R.k);if(w)R.neu+=w;else if(!R.voll){R.voll=true;t+=' Sterne gibt es hier morgen wieder.'}R.punkt[A.p]=2;$('#st').textContent=guth();tGut();$('#wa')?.classList.add('weg')}
 else{R.punkt[A.p]=1;if(!A.wdh){const{fehl,vers,schritt,fertig,f,akt,hilf,txt,zeigt,zeig,pruef,...a}=A;R.l.push({...a,wdh:true})}}
 $('.punkte').children[A.p].className=(gut?'an':'noch')+' jetzt';
 merk();melde((gut?aus(LOB)+' ':'')+t,gut?'gut':'ach');
 $('#un').innerHTML='<button class="haupt" id="w">Weiter</button>';$('#w').onclick=naechste;$('#w').focus({preventScroll:true})}
function ende(){const f=fach,F=FACH[f],plus=bonusDa(f)&&R.ri>=Math.min(5,R.anz);if(plus){S.bonus[f]=tagD();S.extra=(S.extra||0)+BONUS}const g=guth(),{ri,k,thema,anz,neu:n}=R;weg();merk();tFest();const voll=!rest(k),an=voll&&anderes(k),nm=x=>F.spiele()[x][0];
app.innerHTML=`<div class="ende"><p class="gr">${n||!voll?stn(n):`${ri} richtig`}</p><p style="font-size:21px;margin-top:10px">${ri==anz?'Alles richtig, spitze!':ri>=anz*.6?'Das war eine starke Runde!':'Gut geübt! Beim nächsten Mal geht es schon leichter.'}</p>${autoS(S.auto,false,'a')}${kzH(meinKz())}
${plus?`<p style="font-weight:700;font-size:20px;margin-bottom:6px">Tagesbonus: ${BONUS} Extra-Sterne!</p>`:''}<p>Du hast jetzt ${stn(g)} zum Ausgeben.</p>${voll?`<p style="margin-top:10px;font-weight:700">${an?`${rundenH(k)?`Bei „${nm(k)}“ hast du heute alle Sterne geholt.`:`„${nm(k)}“ gibt heute keine Sterne.`} Woanders gibt es noch welche!`:`In ${F.titel} hast du heute alle Sterne geholt. Morgen gibt es neue!`}</p>`:''}
<div class="reihe">${an?`<button class="haupt" id="an">Weiter: ${nm(an)}</button><button class="klein" id="n" style="min-height:60px">Ohne Sterne üben</button>`:`<button class="haupt" id="n">${voll?'Ohne Sterne üben':'Noch eine Runde'}</button>`}<button class="klein" id="ga" style="min-height:60px;font-size:20px">Garage</button><button class="klein" id="h" style="min-height:60px;font-size:20px">Andere Aufgaben</button></div></div>`;
if(an)$('#an').onclick=()=>oeffne(an);$('#n').onclick=()=>los(k,thema);$('#h').onclick=()=>fachseite(f);$('#ga').onclick=garage}
const oeffne=k=>FACH[fach].oeffne?FACH[fach].oeffne(k):los(k);

/* ---------- Wortlisten im Elternbereich: feste Listen und Themen an/aus (S[an], fehlender Eintrag = std), eigene Listen S[feld] = [{n,w,an}] ----------
   o: {id, an, fest:[[schlüssel, Name, Text]], std(schlüssel), feld, lies(text), text(wörter), zahl(n), platz, mind (mindestens eins bleibt an, mindT = Hinweis dazu), zu(schlüssel) = gerade nicht spielbar, zählt bei mind nicht, nach()} */
const istAn=(o,k)=>!!(S[o.an][k]??o.std(k));
const eigL=feld=>(S[feld]||[]).filter(x=>x&&Array.isArray(x.w)&&x.w.length);
function listen(o,sag=''){const e=$('#'+o.id);if(!e)return;const l=o.feld?S[o.feld]:[];
 e.innerHTML=`<div class="tu">${o.fest.map(([k,n,t])=>`<button data-k="${k}" aria-pressed="${istAn(o,k)}" class="${istAn(o,k)?'an':''}"><span>${n}<small>${t}</small></span><span class="aa">${istAn(o,k)?'an':'aus'}</span></button>`).join('')}${l.map((x,i)=>`<div class="el2"><button data-i="${i}" aria-pressed="${!!x.an}" class="${x.an?'an':''}"><span>${esc(x.n)}<small>${o.zahl(x.w.length)}</small></span><span class="aa">${x.an?'an':'aus'}</span></button><button class="tipp" data-a="${i}">Ändern</button></div>`).join('')}</div><div class="zeile" style="flex-wrap:wrap;margin-top:12px">${o.feld?'<button class="klein ek" data-neu>Neue Liste</button>':''}<span role="status" class="lm">${sag}</span></div><div class="lform"></div>`;
 const fertig=t=>{const y=e.getBoundingClientRect().top;merk();o.nach?.();listen(o,t);if(o.an!='man')spielL();sternR();scrollBy(0,e.getBoundingClientRect().top-y)},m=t=>e.querySelector('.lm').textContent=t;
 e.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,an=istAn(o,k);if(an&&o.mind&&!o.fest.some(([x])=>x!=k&&istAn(o,x)&&!o.zu?.(x)))return m(o.mindT||'Ein Thema muss an bleiben.');S[o.an]={...S[o.an],[k]:an?0:1};fertig('')});
 e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=S[o.feld][b.dataset.i];x.an=x.an?0:1;fertig('')});
 const form=i=>{const x=S[o.feld][i];m('');const q=e.querySelector('.lform');q.innerHTML=`<label>Name der Liste<input maxlength="30" autocomplete="off" value="${x?esc(x.n):''}" placeholder="zum Beispiel Lernwörter 3"></label><label>Wörter<textarea autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${o.platz}">${x?esc(o.text(x.w)):''}</textarea></label><div class="zeile" style="flex-wrap:wrap;margin-top:10px"><button class="klein ek" data-sp>Speichern</button><button class="klein" data-ab>Abbrechen</button>${x?'<button class="klein" data-lo>Löschen</button>':''}</div>`;
  q.querySelector('[data-ab]').onclick=()=>listen(o);
  q.querySelector('[data-sp]').onclick=()=>{const w=o.lies(q.querySelector('textarea').value),n=q.querySelector('input').value.trim()||x?.n||`Liste ${S[o.feld].length+1}`;if(!w.length)return m(o.leer);if(x){x.n=n;x.w=w}else S[o.feld]=[...S[o.feld],{n,w,an:1}];fertig(`${o.zahl(w.length)} gespeichert.`)};
  let s=0;if(x)q.querySelector('[data-lo]').onclick=ev=>{if(!s){s=1;ev.target.textContent='Wirklich löschen?';return}S[o.feld]=S[o.feld].filter(y=>y!=x);fertig('Liste gelöscht.')};q.scrollIntoView({block:'nearest'})};
 if(o.feld){e.querySelector('[data-neu]').onclick=()=>form(-1);e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>form(+b.dataset.a))}}

/* Tastenfeld für ein oder mehrere Felder */
function tasten(){$('#un').innerHTML=`<div class="tasten">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(t=>`<button data-t="${t}" class="${t=='OK'?'ok':''}" aria-label="${t=='⌫'?'Löschen':t}">${t}</button>`).join('')}</div>`;
document.onkeydown=taste;$('#un').onclick=e=>{const b=e.target.closest('[data-t]');if(b)druck(b.dataset.t)}}
function taste(e){if(!A||A.fertig||!A.f)return;const t=e.key=='Enter'?'OK':e.key=='Backspace'?'⌫':/^\d$/.test(e.key)?e.key:'';if(t){e.preventDefault();druck(t)}}
function druck(t){if(A.fertig||A.zu)return;const f=A.f[A.akt];
 if(t=='⌫')f.v=f.v.slice(0,-1);else if(t!='OK'){if(f.v.length<4)f.v=f.v=='0'?t:f.v+t}
 else{if(!f.v)return;const leer=A.f.findIndex(x=>!x.ok&&!x.v);if(leer>=0)A.akt=leer;else return A.pruef()}
 A.zeig()}

/* ---------- Seiten: Fachauswahl und Fachseite ---------- */
const kopf=t=>`<div class="zeile"><button class="klein" id="z" aria-label="Zurück">←</button><h1 style="font-size:27px">${t}</h1></div>`;
const sternKn=()=>`<button class="klein stern" id="g" aria-label="Garage, ${stn(guth())}">${STERN}${guth()}</button>`;
function start(){if(neuDa)return neuLaden();if(zu())return sperre();weg();setFach('');const n=guth();
app.innerHTML=`<div class="zeile"><h1>Lerngarage</h1><span class="fuell"></span>${sternKn()}</div><div class="szene heim">${kulisse(S.strecke||'std')}${autoS(S.auto)}${kzH(meinKz())}</div>
<div class="fk">${faecher().map(k=>[k,FACH[k]]).map(([k,f])=>`<button data-f="${k}" class="${fzu(k)?'fertig':''}"><span class="sy">${f.symbol}</span><span><b>${f.titel}</b><small>${f.unter}</small><small class="z">${fzu(k)?'Für heute geschafft':`Heute noch ${fRest(k)} ${fRest(k)==1?'Minute':'Minuten'}`}</small></span></button>`).join('')}</div>
<button class="spiel" id="g2" style="margin-top:12px;flex-direction:row;align-items:center;min-height:80px">${autoS(S.auto)}<span><b>Meine Garage</b><span>${n?`${stn(n)} für Autos und Tuning`:'Sammle Sterne für Autos und Tuning.'}</span></span></button>
<button class="spiel" id="rn" style="margin-top:12px;flex-direction:row;align-items:center;min-height:80px"><svg viewBox="0 0 84 64" aria-hidden="true"><path d="M16 60V8" stroke="#1d2a3a" stroke-width="5" stroke-linecap="round"/><path d="M18 8h54v32H18z" fill="#fff" stroke="#1d2a3a" stroke-width="2"/>${[0,1,2].map(y=>[0,1,2,3,4].filter(x=>(x+y)%2==0).map(x=>`<path d="M${18+x*10.8} ${8+y*10.7}h10.800v10.700h-10.800z" fill="#1d2a3a"/>`).join('')).join('')}</svg><span><b>Autorennen</b><span>${rst().g?`${rst().g} von ${GEGNER.length} Gegnern besiegt`:`Fahr gegen ${GEGNER[0][0]}!`}</span></span></button>
<button class="spiel" id="zw" style="margin-top:12px;flex-direction:row;align-items:center;min-height:80px"><svg viewBox="0 0 84 64" aria-hidden="true"><g transform="translate(22 0) scale(.75)">${autoG(dst().auto,false,{})}</g><g transform="translate(0 32) scale(.75)">${autoG(S.auto)}</g></svg><span><b>Zu zweit spielen</b><span>Fahrt oder rechnet gegeneinander!</span></span></button>
<div class="zeile" style="margin-top:14px"><button class="klein" id="t" aria-pressed="${S.ton}">Ton ${S.ton?'an':'aus'}</button><span class="fuell"></span><button class="klein" id="ub">Update</button><span class="fuell"></span><button class="klein" id="e">Für Eltern</button></div><p class="leise" id="um" role="status" style="text-align:center;margin-top:8px">Version ${VERSION}</p>`;
laufzeit();app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{fachseite(b.dataset.f);scrollTo(0,0)});$('#g').onclick=$('#g2').onclick=garage;$('#rn').onclick=()=>rennen();$('#zw').onclick=()=>zuzweit();$('#e').onclick=()=>eltern();$('#ub').onclick=update;$('#t').onclick=()=>{S.ton=!S.ton;merk();start();tGut()}}
function fachseite(k){if(neuDa)return neuLaden();if(zu())return sperre();if(!fachAn(k))return start();weg();setFach(k);if(fzu(k))return fachZu();const f=FACH[k];
app.innerHTML=`<div class="zeile"><button class="klein" id="z" aria-label="Zurück zur Auswahl">←</button><h1 style="font-size:27px">${f.name}</h1><span class="fuell"></span>${sternKn()}</div>${f.szene()}${f.wahl?.()||''}
<div class="spiele">${Object.entries(f.spiele()).map(([i,[b,t,svg,leer]])=>`<button class="spiel" data-s="${i}">${svg}<span><b>${b}</b><span>${t}</span>${leer?'':restT(i)}</span></button>`).join('')}</div>`;
laufzeit();f.wahlBind?.();app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>oeffne(b.dataset.s));$('#z').onclick=start;$('#g').onclick=garage}
// Zeit für ein Fach ist um: andere Fächer anbieten
function fachZu(){const k=fach,o=faecher().filter(x=>x!=k&&!fzu(x));weg();setFach('');app.innerHTML=`<div class="ende"><p class="gr" style="font-size:40px">${FACH[k].titel} geschafft!</p><p style="font-size:20px;margin:12px 0 20px">Du hast heute ${fMin(k)} Minuten ${FACH[k].titel} geübt, stark! ${o.length?'Jetzt ist etwas anderes dran.':'Morgen geht es weiter.'}</p>${o.length?`<div class="fk">${o.map(x=>`<button data-f="${x}"><span class="sy">${FACH[x].symbol}</span><span><b>${FACH[x].titel}</b><small class="z">Heute noch ${fRest(x)} Minuten</small></span></button>`).join('')}</div>`:''}<div class="reihe"><button class="klein" id="h" style="min-height:56px">Zur Startseite</button></div></div>`;scrollTo(0,0);laufzeit();app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>fachseite(b.dataset.f));$('#h').onclick=start}

/* ---------- Spielzeit: je Fach und insgesamt, Eltern geben einmal am Tag eine Portion dazu, Entwicklermenü beliebig oft ---------- */
const GESAMT=30,FREI=30,BONUS=5;
const zeitS=()=>S.zeit&&S.zeit.d==tagD()?S.zeit.s:0,min=()=>Math.floor(zeitS()/60);
const heuteZ=()=>{if(!S.zeit||S.zeit.d!=tagD())S.zeit={d:tagD(),s:0,x:0,e:0};S.zeit.f??={mathe:S.zeit.s};return S.zeit};
const mehr=()=>S.zeit&&S.zeit.d==tagD()?S.zeit.x||0:0;
const limit=()=>GESAMT+mehr(),teil=m=>Math.floor(m/faecher().length),flimit=()=>teil(limit()); // Gesamtzeit gleichmäßig auf die eingeschalteten Fächer verteilt
const fSek=k=>zeitS()?heuteZ().f[k]||0:0,fMin=k=>Math.min(flimit(),Math.floor(fSek(k)/60)),fRest=k=>Math.max(0,Math.ceil(Math.min(flimit()-fSek(k)/60,limit()-zeitS()/60)));
// geprüft wird nur zwischen den Runden, nie mittendrin
const zu=()=>zeitS()>=limit()*60,fzu=k=>fSek(k)>=flimit()*60;
const bonusDa=k=>S.bonus[k]!=tagD();
let aktiv=Date.now();for(const x of ['pointerdown','keydown'])document.addEventListener(x,()=>aktiv=Date.now(),true);
// zählt nur, wenn die App sichtbar ist und in der letzten Minute getippt wurde
setInterval(()=>{if(document.hidden||Date.now()-aktiv>60000||$('.sperre')||$('.frei')||$('#gf')||$('#el'))return;const z=heuteZ();z.s+=5;if(fach)z.f[fach]=(z.f[fach]||0)+5;merk();laufzeit()},5000);
function laufzeit(){const l=limit(),g=Math.min(min(),l),r=(fach?1-fSek(fach)/60/flimit():1),q=1-zeitS()/60/l;$('#lz i').style.width=Math.min(100,(1-(fach?Math.min(r,q):q))*100)+'%';$('#lz').className=(fach?fRest(fach):Math.ceil(l-zeitS()/60))<=5?'bald':'';
$('#lz span').textContent=fach?`${FACH[fach].titel}: ${fMin(fach)} von ${flimit()} · Heute: ${g} von ${l} Minuten`:`Heute gespielt: ${g} von ${l} Minuten`}
function sperre(){weg();setFach('');laufzeit();app.innerHTML=`<div class="ende sperre"><p class="gr" style="font-size:40px">Für heute geschafft!</p><p style="font-size:20px;margin-top:12px">Du hast heute ${min()} Minuten gespielt, stark! Morgen geht es weiter.</p>${autoS(S.auto,false,'a')}${kzH(meinKz())}<div class="reihe"><button class="klein" id="wt" style="min-height:56px">Für Eltern</button></div></div>`;scrollTo(0,0);$('#wt').onclick=()=>eltern()}
function spielzeit(){laufzeit();const e=$('#sz');if(!e)return;const z=heuteZ();e.innerHTML=`<div class="bal"><span>Heute gespielt</span><span>${min()} von ${limit()} Minuten</span></div>${Object.entries(FACH).filter(([k])=>fachAn(k)||fMin(k)).map(([k,f])=>`<div class="bal"><span>${f.titel}</span><span>${fMin(k)} von ${flimit()} Minuten</span></div>`).join('')}<button class="klein ek" id="zf" style="margin-top:10px" ${z.e?'disabled':''}>${FREI} Minuten freischalten</button><p class="leise" style="margin-top:8px">${z.e?'Für heute schon freigeschaltet. Morgen geht es wieder.':`Das geht einmal am Tag und verteilt sich auf die eingeschalteten Fächer, je Fach ${teil(FREI)} Minuten mehr.`}</p>`;
 $('#zf').onclick=()=>{const z=heuteZ();if(z.e)return;z.e=1;z.x=(z.x||0)+FREI;protokoll(`${FREI} Minuten freigeschaltet`);spielzeit();zugang()}}

/* ---------- Autorennen: Gas geben durch schnelles Antippen des Pedals ---------- */
const STARTGELD=5,RTAG=10,LANG=220,GEGNER=[['Oma Elke','klein','#0f94a0',75,4.1,{}],['Oma Erika','limo','#ffc72e',130,5,{felgen:1}],['Tante Miri','kombi','#d6458b',220,5.7,{felgen:1,streifen:1,spoiler:1}],['Opa Günther','sport','#7a4bb5',380,6.8,{felgen:1,streifen:1,licht:1,turbo1:1}],['Opa Helmut','renn','#2a2f38',700,8.2,{felgen:1,streifen:1,licht:1,turbo1:1,turbo2:1,turbo3:1}]];
const rst=()=>{const r=S.renn||(S.renn={g:0,best:0,d:'',n:0});r.g=Math.min(r.g,GEGNER.length);return r},rplus=()=>{const r=rst();return r.plus?.d==tagD()?r.plus:r.plus={d:tagD(),n:0,e:0}},rtag=()=>RTAG+rplus().n,rfrei=()=>rtag()-(rst().d==tagD()?rst().n:0);
// Eltern: einmal am Tag RTAG Rennen mehr, im Entwicklermenü beliebig oft
function rennplus(){const e=$('#rz');if(!e)return;const p=rplus();e.innerHTML=`<div class="bal"><span>Heute gefahren</span><span>${rtag()-rfrei()} von ${rtag()} Rennen</span></div><button class="klein ek" id="rf" style="margin-top:10px" ${p.e?'disabled':''}>${RTAG} Rennen freischalten</button><p class="leise" style="margin-top:8px">${p.e?'Für heute schon freigeschaltet. Morgen geht es wieder.':'Das geht einmal am Tag. Startgeld und Spielzeit gelten weiter.'}</p>`;
 $('#rf').onclick=()=>{const p=rplus();if(p.e)return;p.e=1;p.n+=RTAG;protokoll(`${RTAG} Rennen freigeschaltet`);rennplus();zugang()}}
const POKAL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v7a5 5 0 0 1-10 0z" fill="#ffc72e" stroke="#a87700" stroke-width="1.500"/><path d="M7 5H3.500q0 5 4 5.500M17 5h3.500q0 5-4 5.500" fill="none" stroke="#a87700" stroke-width="1.500"/><path d="M11 15h2v3h3v3H8v-3h3z" fill="#a87700"/></svg>';
const ga=([,f,c,,,t])=>[AUTOS.findIndex(a=>a[1]==f),{...t,lack:c}],gsvg=g=>{const[i,t]=ga(g);return autoS(i,false,'',t)};
// Fahrphysik für beide gleich: jeder Tipp schiebt, der Fahrtwind bremst, PS geben mehr Schub und Höchsttempo
const schub=ps=>1.7+.05*Math.sqrt(ps),vmax=ps=>28+1.5*Math.sqrt(ps),WIND=.55;
const sek=x=>x.toFixed(2).replace('.',',')+' s';
function rennen(w){if(zu())return sperre();setFach('');const r=rst(),n=Math.min(r.g,GEGNER.length-1);w=w??n;const g=GEGNER[w],f=rfrei(),arm=guth()<STARTGELD;
 app.innerHTML=`${rkopf('geg')}
<div class="kasten vsk" style="margin:0"><div>${autoS(S.auto)}<b>Du</b><span class="ps">${ps(S.auto)} PS</span></div><i>gegen</i><div>${gsvg(g)}<b>${g[0]}</b><span class="ps">${g[3]} PS</span></div></div>
<p style="text-align:center;margin:12px 0">Tippe so schnell du kannst aufs Gaspedal. Mehr PS geben bei jedem Tipp mehr Schub.</p>
<button class="haupt" id="rs" style="width:100%" ${f<=0||arm?'disabled':''}>Rennen fahren für ${stn(STARTGELD)}</button>
<p class="leise" style="text-align:center;margin-top:10px">${f<=0?`Für heute sind alle ${rtag()} Rennen gefahren. Morgen geht es weiter!`:arm?`Du brauchst ${stn(STARTGELD)} für den Start.`:`Heute noch ${f} Rennen${r.best?` · Bestzeit ${sek(r.best)}`:''}`}</p>
<h2>Gegner</h2><div class="geg">${GEGNER.map((x,i)=>i<=r.g?`<button data-g="${i}" class="${i==w?'an':''}">${gsvg(x)}<span><b>${x[0]}</b><small>${x[3]} PS</small></span>${i<r.g?`<span class="po" aria-label="besiegt">${POKAL}</span>`:''}</button>`:`<button disabled>${autoS(ga(x)[0],true)}<span><b>Noch geheim</b><small>Besiege erst ${GEGNER[i-1]&&i-1<=r.g?GEGNER[i-1][0]:'die anderen'}</small></span></button>`).join('')}</div>`;
 rbind();$('#rs').onclick=()=>fahren(w);app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>rennen(+b.dataset.g))}
// jedes Rennen und Duell kostet Startgeld und zählt für heute; Sterne gibt es dafür nie (Vorgabe)
function gefahren(){const r=rst();if(r.d!=tagD()){r.d=tagD();r.n=0}r.n++;S.weg=(S.weg||0)+STARTGELD}
const kannR=()=>rfrei()>0&&guth()>=STARTGELD;
// co = Gegner aus einem Renncode (duell.js): beide mit seinen PS, ändert weder Gegnerliste noch Bestzeit
function fahren(w,co){const g=co?['Dein Gegner','','',co.ps,tempoFuer(co.t,co.ps)]:GEGNER[w],meinPs=co?co.ps:ps(S.auto),[gi,gt]=co?[co.auto,{}]:ga(g),st=S.strecke||'std',[hin1,vor1]=deko(st),K=n=>`<g transform="translate(${n} 14)"><path d="M0 84V66Q100 44 200 66T400 66V84Z" fill="var(--hueg)"/><g transform="translate(0 0)">${vor1}</g></g>`;
 app.innerHTML=`<div class="zeile"><button class="klein" id="z" aria-label="Rennen verlassen">✕</button><div class="fort"><i id="fg"></i><i id="fi"></i></div><b id="kmh" class="km">0 km/h</b></div>
<div class="buehne rbb"><svg id="rb" viewBox="0 0 400 250" role="img" aria-label="Rennstrecke"><g transform="translate(0 14)">${hin1}</g><g id="hg">${K(0)}${K(400)}</g><path d="M0 98H400V250H0Z" fill="var(--bod)"/><path d="M0 104H400V236H0Z" fill="var(--str)"/><path d="M0 104H400M0 236H400" stroke="#fff" stroke-width="4"/><g id="sl"><path d="M0 170H480" stroke="#fff" stroke-width="4" stroke-dasharray="24 16"/></g><g id="zl"><path d="M0 104h20v132H0z" fill="#fff"/>${Array.from({length:12},(_,i)=>`<path d="M${i%2*10} ${104+i*11}h10v11h-10z" fill="#1d2a3a"/>`).join('')}</g><g id="ca"><g transform="translate(0 112) scale(1.150)">${autoG(gi,false,gt)}</g></g><g transform="translate(64 176) scale(1.150)">${autoG(S.auto)}</g><text id="pf" y="142" font-size="17" font-weight="800" fill="#fff"></text><text id="cd" x="200" y="150" text-anchor="middle" font-size="76" font-weight="800" fill="#ffc72e" stroke="#1d2a3a" stroke-width="7" paint-order="stroke"></text></svg></div>
<p id="rm" role="status" style="text-align:center;font-weight:700;font-size:19px;margin:12px 0;min-height:27px">Gleich geht es los!</p>
<div class="unten"><button id="pe" class="pedal" aria-label="Gaspedal"><svg viewBox="0 0 90 110" aria-hidden="true"><rect x="16" y="6" width="58" height="96" rx="12" fill="#2a2f38"/><path d="M28 24h34M28 40h34M28 56h34M28 72h34M28 88h34" stroke="#8d99a6" stroke-width="7" stroke-linecap="round"/></svg><b>GAS</b></button></div>`;
 scrollTo(0,0);const rb=$('#rb'),el={hg:$('#hg'),sl:$('#sl'),zl:$('#zl'),ca:$('#ca'),pf:$('#pf'),cd:$('#cd'),fi:$('#fi'),fg:$('#fg'),km:$('#kmh'),pe:$('#pe'),rm:$('#rm')};
 const da=()=>document.contains(rb),form=co?1:.97+Math.random()*.06,wackel=co?0:.12,ph=Math.random()*6;let a=0,v=0,b=0,u=0,t=0,tm=0,tg=0,sieg=null,rueck=0,lauf=false,aus=false,alt=0,letzt=0,taps=0;
 const mal=()=>{const d=(b-a)*12,x=64+d;el.hg.setAttribute('transform',`translate(${-(a*3%400)} 0)`);el.sl.setAttribute('transform',`translate(${-(a*12%40)} 0)`);el.zl.setAttribute('transform',`translate(${156+(LANG-a)*12} 0)`);el.ca.setAttribute('transform',`translate(${Math.max(-140,Math.min(460,x))} 0)`);
  const m=Math.abs(Math.round(b-a));if(x>390){el.pf.setAttribute('x',392);el.pf.setAttribute('text-anchor','end');el.pf.textContent=`${m} m vor dir ▶`}else if(x<-92){el.pf.setAttribute('x',8);el.pf.setAttribute('text-anchor','start');el.pf.textContent=`◀ ${m} m hinter dir`}else el.pf.textContent='';
  el.fi.style.left=Math.min(100,a/LANG*100)+'%';el.fg.style.left=Math.min(100,b/LANG*100)+'%';el.km.textContent=Math.round(v*8)+' km/h'};
 const gas=()=>{const j=performance.now();el.pe.classList.add('dr');setTimeout(()=>el.pe.classList.remove('dr'),90);if(!lauf||j-letzt<85)return;letzt=j;taps++;const p=schub(meinPs);v+=p*(1-v/vmax(meinPs));if(taps%2)ton([[70+v*7,0,.08,'sawtooth']])};
 el.pe.onpointerdown=e=>{e.preventDefault();gas()};document.onkeydown=e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat){e.preventDefault();gas()}};
 const schritt=dt=>{t+=dt;const f=tm?1.6:WIND;v=Math.max(0,v-v*f*dt);a+=v*dt;if(!tg){const q=g[4]*form*(1+wackel*Math.sin(t*1.7+ph));u+=(schub(g[3])*q*(1-u/vmax(g[3]))-WIND*u)*dt}else u-=u*1.6*dt;b+=u*dt;if(!tm&&a>=LANG)tm=t;if(!tg&&b>=LANG){tg=t;rueck=Math.max(1,Math.round(LANG-a))}};
 const bild=z=>{if(!da()||aus)return;let dt=Math.min(.05,(z-alt)/1000);alt=z;while(dt>0){schritt(Math.min(dt,1/120));dt-=1/120}mal();
  // wer verliert, fährt noch ins Ziel (für den Renncode); nach 3 Sekunden ohne Tipp ist Schluss
  if((tm||tg)&&lauf){if(sieg===null){sieg=co?!!tm&&tm<=co.t:!!tm&&(!tg||tm<=tg);el.rm.textContent=sieg?'Du bist zuerst im Ziel!':`${g[0]} ist zuerst im Ziel!${tm?'':' Fahr noch weiter!'}`;if(!tm)letzt=performance.now()}
   if(tm||t>80||performance.now()-letzt>3000){lauf=false;setTimeout(()=>{if(da()){aus=true;fertig()}},1500)}}requestAnimationFrame(bild)};
 const fertig=()=>{document.onkeydown=null;const r=rst(),neu=!co&&sieg&&w==r.g,rek=!co&&sieg&&(!r.best||tm<r.best);if(neu)r.g++;if(rek)r.best=tm;merk();sieg?tFest():tAch();const mehr=kannR(),n2=neu&&w+1<GEGNER.length;
  app.innerHTML=`<div class="ende"><p class="gr" style="font-size:46px">${sieg?'Gewonnen!':'Knapp daneben!'}</p>${sieg?`<div class="gp">${POKAL}</div>`:autoS(S.auto,false,'a')}<p style="font-size:20px">${co?`Du: ${tm?sek(tm):'nicht im Ziel'}<br>Dein Gegner: ${sek(co.t)}`:sieg?`Du warst nach ${sek(tm)} im Ziel, vor ${g[0]}.${rek?' Neue Bestzeit!':''}`:`${g[0]} war ${rueck} Meter schneller. Tippe schneller oder hol dir mehr PS.`}</p>${neu?`<p style="margin-top:10px;font-weight:700">${n2?`Neuer Gegner: ${GEGNER[w+1][0]}!`:'Du hast alle Gegner besiegt. Du bist der Champion!'}</p>`:''}${codeK(tm,S.auto,meinPs)}
<div class="reihe"><button class="haupt" id="n">${n2?'Zum nächsten Gegner':mehr?'Noch ein Rennen':'Zurück'}</button><button class="klein" id="ga" style="min-height:60px;font-size:20px">Garage</button></div></div>`;
  $('#n').onclick=()=>co?mehr?fahren(w,co):mitCode():rennen(n2?w+1:w);$('#ga').onclick=garage};
 $('#z').onclick=()=>{aus=true;document.onkeydown=null;co?mitCode(co.code):rennen(w)};mal();
 let c=3;const zeig=()=>{if(!da()||aus)return;if(c>0){el.cd.textContent=c;ton([[440,0,.18]]);c--;setTimeout(zeig,800)}else{gefahren();merk();el.cd.textContent='LOS!';el.rm.textContent='Tipp, tipp, tipp!';ton([[880,0,.45]]);lauf=true;alt=performance.now();requestAnimationFrame(bild);setTimeout(()=>el.cd.textContent='',700)}};setTimeout(zeig,600)}

/* ---------- Spielstand als Datei sichern und wiederherstellen (S.sich = Zeitpunkt der letzten Sicherung) ---------- */
const wann=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),kurz=(x=S)=>`${stn(x.sterne+(x.extra||0)-(x.weg||0))}, ${x.autos.length} ${x.autos.length==1?'Auto':'Autos'}`;
const neuer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!=y[i])return x[i]>y[i];return false};
function pruefSich(t){let d;try{d=JSON.parse(t)}catch(e){}const s=d?.s,obj=x=>!!x&&typeof x=='object'&&!Array.isArray(x);
 if(d?.app!='Lerngarage'||!/^\d+\.\d+\.\d+$/.test(d.v)||!Number.isFinite(d.d)||!obj(s))throw'Das ist keine Sicherung der Lerngarage.';
 if(neuer(d.v,VERSION))throw`Die Sicherung stammt aus der neueren Version ${d.v}. Bitte zuerst das Update laden.`;
 const L=LEER();for(const k in L){const a=L[k],b=s[k];if(b===undefined)continue;if(a===null?b!==null&&!obj(b):Array.isArray(a)?!Array.isArray(b):obj(a)?!obj(b):typeof a!=typeof b||typeof b=='number'&&!Number.isFinite(b))throw'Die Sicherung ist beschädigt.'}
 const n=Object.assign(L,s);if(!n.autos.length||[...n.autos,n.auto].some(i=>!Number.isInteger(i)||!AUTOS[i]))throw'Die Sicherung ist beschädigt.';return{s:n,d:d.d,v:d.v}}
function sicherung(text='',vorher){const e=$('#si');if(!e)return;const alt=S.sich&&Date.now()-S.sich>30*864e5;
 e.innerHTML=`<p>Jetzt: <b>${kurz()}</b></p><p>Zuletzt gesichert: <b id="sich-d">${S.sich?wann(S.sich):'noch nie'}</b>${alt?'<br>Das ist über einen Monat her. Am besten gleich neu sichern.':''}</p><div class="zeile" style="flex-wrap:wrap;margin-top:12px"><button class="klein ek" id="sich-b">Spielstand sichern</button><button class="klein ek" id="sich-w">Wiederherstellen</button><input type="file" id="sich-f" hidden aria-label="Sicherungsdatei"></div><p id="sich-m" role="status" style="margin-top:10px"></p><div id="sich-x"></div>`;
 const m=t=>$('#sich-m').textContent=t;m(text);
 if(vorher){$('#sich-x').innerHTML='<button class="tipp" id="sich-u">Rückgängig</button>';$('#sich-u').onclick=()=>{S=vorher;merk();strecke();laufzeit();elternB();sicherung('Der vorherige Stand ist wieder da.');$('#si').scrollIntoView({block:'center'})}}
 $('#sich-b').onclick=async()=>{const t=Date.now(),d=new Date(t),z=n=>String(n).padStart(2,'0'),name=`Lerngarage_${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}.txt`;
  const dat=new File([JSON.stringify({app:'Lerngarage',v:VERSION,d:t,s:{...S,sich:t,pin:'',pinf:null,prot:[]}})],name,{type:'text/plain'});
  try{if(navigator.canShare?.({files:[dat]}))await navigator.share({files:[dat]});else{const a=document.createElement('a');a.href=URL.createObjectURL(dat);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}}
  catch(x){if($('#sich-m'))m(x?.name=='AbortError'?'Abgebrochen, es wurde nichts gesichert.':'Das Sichern hat nicht geklappt. Bitte noch einmal versuchen.');return}
  S.sich=t;merk();sicherung(`Übergeben als ${name}. Schau kurz nach, ob die Datei wirklich dort liegt.`)};
 $('#sich-w').onclick=()=>$('#sich-f').click();
 $('#sich-f').onchange=async()=>{const f=$('#sich-f').files[0];$('#sich-f').value='';$('#sich-x').innerHTML='';if(!f)return;let n;try{if(f.size>1e6)throw'Das ist keine Sicherung der Lerngarage.';n=pruefSich(await f.text())}catch(x){if($('#sich-m'))m(typeof x=='string'?x:'Die Datei lässt sich nicht lesen.');return}
  if(!$('#sich-x'))return;m('');$('#sich-x').innerHTML=`<p>Sicherung vom <b>${wann(n.d)}</b>: ${kurz(n.s)}.<br>Sie ersetzt den jetzigen Stand mit ${kurz()}.</p><div class="zeile" style="flex-wrap:wrap;margin-top:12px"><button class="klein ek" id="sich-j">Diesen Stand übernehmen</button><button class="klein" id="sich-n">Abbrechen</button></div>`;
  $('#sich-n').onclick=()=>sicherung('Abgebrochen, es wurde nichts geändert.');
  $('#sich-j').onclick=()=>{const v=structuredClone(S);S=n.s;S.sich=n.d;S.zeit=v.zeit;S.pin=v.pin;S.pinf=v.pinf;S.prot=v.prot;merk();strecke();laufzeit();elternB();sicherung('Der Spielstand ist wiederhergestellt.',v);$('#si').scrollIntoView({block:'center'})}}}

/* ---------- Rechenaufgabe vor dem Elternbereich, bei jedem Öffnen und nach jedem Fehler neu ---------- */
/* Eltern-Code: S.pin (nur Prüfzahl), S.pinf {n Fehlversuche, bis gesperrt}, S.prot Protokoll. Bleibt beim Löschen und Wiederherstellen, steht nie in der Sicherung.
   Solange keiner festgelegt ist, kommt die Rechenaufgabe und danach die Frage nach einem Code. Der Entwickler-Code öffnet immer */
const protokoll=x=>{S.prot=[...S.prot,{t:Date.now(),x}].slice(-40);merk()},PMAX=3600e3;
const pinRest=()=>Math.max(0,Math.min(PMAX,(S.pinf?.bis||0)-Date.now()));
// hin = true: zu den Wörtern; {text,was,zurueck,auf}: Code gibt etwas anderes frei (Eltern-Duell)
function elternAuf(hin,wie='Geöffnet'){S.pinf=null;if(hin?.auf){protokoll(hin.was);return hin.auf()}protokoll(wie);elternB(hin)}
function pinFrage(hin){weg();setFach('');laufzeit();const r=pinRest();
 app.innerHTML=`<div class="zeile"><button class="klein" id="z" aria-label="Zurück">←</button><h1>Nur für Eltern</h1></div><form class="kasten" id="gf" style="text-align:center">${r?`<p style="font-size:20px;font-weight:700">Zu viele falsche Versuche</p><p id="pr" style="margin-top:10px">Neuer Versuch in ${Math.ceil(r/60000)} Min.</p>`:`<p>${hin?.text||(hin?'Hier stellt ein Erwachsener deine Wörter ein. ':'')}Bitte den Eltern-Code eingeben:</p><input id="gi" class="gi pkt" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="Eltern-Code"><button class="haupt" style="margin-top:14px">Öffnen</button><p id="gm" role="status" style="min-height:28px;margin-top:12px;font-weight:600"></p>`}</form>`;
 $('#z').onclick=()=>(hin?.zurueck||start)();scrollTo(0,0);const f=$('#gf');
 f.onsubmit=e=>{e.preventDefault();if(pinRest())return pinFrage(hin);const v=$('#gi')?.value.trim();if(!v)return;if(pinZ(v)==S.pin)return elternAuf(hin);if(pruefz(v)==CODE)return elternAuf(hin,'Mit Entwickler-Code geöffnet');
  const n=(S.pinf?.n||0)+1,p=n<3?0:Math.min(PMAX,300e3*2**(n-3));S.pinf={n,bis:p?Date.now()+p:0};protokoll(p?`Falscher Code, ${p/60000} Minuten gesperrt`:'Falscher Code');tAch();pinFrage(hin);if(!p)$('#gm').textContent=`Das stimmt nicht. Noch ${3-n} ${n==2?'Versuch':'Versuche'}.`};
 if(r){const u=setInterval(()=>{if(!document.contains(f))return clearInterval(u);const q=pinRest();if(!q){clearInterval(u);pinFrage(hin)}else $('#pr').textContent=`Neuer Versuch in ${Math.ceil(q/60000)} Min.`},5000)}}
const pinZ=v=>'p'+pruefz('eltern'+v);
// Formular zum Festlegen in e; fertig(true) nach dem Speichern, fertig(false) beim Abbrechen
function pinNeu(e,fertig,ab){e.innerHTML=`<label class="kzf">Neuer Code, 4 bis 8 Ziffern<input id="p1" class="pkt" inputmode="numeric" maxlength="8" autocomplete="off"></label><label class="kzf">Noch einmal<input id="p2" class="pkt" inputmode="numeric" maxlength="8" autocomplete="off"></label><div class="zeile" style="flex-wrap:wrap;margin-top:12px"><button type="button" class="klein ek" id="pj">Code festlegen</button><button type="button" class="klein" id="ps">${ab}</button></div><p id="pm" role="status" style="margin-top:10px;font-weight:600"></p>`;
 $('#ps').onclick=()=>fertig(false);$('#pj').onclick=()=>{const a=$('#p1').value.trim(),m=t=>$('#pm').textContent=t;if(!/^\d{4,8}$/.test(a))return m('Bitte 4 bis 8 Ziffern eingeben.');if(/^(\d)\1+$/.test(a)||'0123456789876543210'.includes(a))return m('Der Code ist zu leicht zu erraten.');if(a!=$('#p2').value.trim())return m('Die beiden Eingaben sind verschieden.');S.pin=pinZ(a);S.pinf=null;protokoll('Code festgelegt');fertig(true)}}
function pinErst(hin){app.innerHTML=kopf('Eltern-Code')+'<div class="kasten"><p>Lege einen Code fest. Ab dann öffnet nur noch er diesen Bereich, die Rechenaufgabe entfällt. Nimm keinen Geburtstag.</p><div id="pf" style="margin-top:10px"></div></div>';$('#z').onclick=start;scrollTo(0,0);pinNeu($('#pf'),()=>elternAuf(hin),'Später')}
function zugang(sag=''){const e=$('#pz');if(!e)return;e.innerHTML=`<div class="zeile" style="flex-wrap:wrap"><button class="klein ek" id="pa">${S.pin?'Code ändern':'Code festlegen'}</button><span role="status">${sag}</span></div>${S.pin?'':'<p class="leise" style="margin-top:8px">Noch schützt nur eine Rechenaufgabe diesen Bereich.</p>'}<div style="margin-top:12px">${S.prot.slice(-12).reverse().map(x=>`<div class="bal"><span>${esc(x.x)}</span><span style="font-weight:400">${wann(x.t)}</span></div>`).join('')}</div>`;
 $('#pa').onclick=()=>pinNeu(e,ok=>zugang(ok?'Code gespeichert.':''),'Abbrechen')}
// nach 2 Minuten ohne Eingabe schließt der Elternbereich, auch wenn die App solange im Hintergrund war
const elternZu=()=>{if(($('#sz')||$('#pf'))&&Date.now()-aktiv>120000)start()};setInterval(elternZu,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)elternZu()});for(const x of['input','scroll'])document.addEventListener(x,()=>{if(Date.now()-aktiv<120000)aktiv=Date.now()},true);
function eltern(hin){if(S.pin)return pinFrage(hin);const a=zuf(11,19),c=zuf(11,99),plus=zuf(0,1),z=a*a+(plus?c:-c);
 weg();setFach('');laufzeit();app.innerHTML=`<div class="zeile"><button class="klein" id="z" aria-label="Zurück">←</button><h1>Nur für Eltern</h1></div><form class="kasten" id="gf" style="text-align:center"><p>${hin?'Hier stellt ein Erwachsener deine Wörter ein. ':''}Bitte ausrechnen:</p><p class="rechnung" style="margin-top:12px">${a}² ${plus?'+':'−'} ${c}</p><input id="gi" class="gi" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Ergebnis"><button class="haupt" style="margin-top:14px">Öffnen</button><p id="gm" role="status" style="min-height:28px;margin-top:12px;font-weight:600"></p></form>`;
 $('#z').onclick=start;$('#gf').onsubmit=e=>{e.preventDefault();const v=zahl($('#gi').value);if(!v)return;if(v===z||pruefz($('#gi').value.trim())==CODE)return pinErst(hin);tAch();eltern(hin);$('#gm').textContent='Das stimmt nicht. Hier ist eine neue Aufgabe.'};scrollTo(0,0)}
// Eltern: Spiele je Fach an und aus
function spielL(){for(const[f,F]of Object.entries(FACH)){const a=F.alle();listen({id:'sp-'+f,an:'man',fest:Object.entries(a).map(([k,x])=>[k,x[0],x[1]]),std:()=>1,zu:k=>a[k][3],mind:1,mindT:'Ein Spiel muss an bleiben.'})}}
// Eltern: Vorgabe für jeden Tag, darunter je Spiel nur für heute
function sternV(){const e=$('#sv0');if(!e)return;const n=rundenV(),t=(d,x)=>`<button class="klein" data-v="${d}" aria-label="${x}" ${d<0&&n==1?'disabled':''}>${d<0?'−':'+'}</button>`;
 e.innerHTML=`<div class="srz" style="border:0;padding:0"><span>Runden je Spiel und Tag<small>gilt jeden Tag für alle Spiele</small></span>${t(-1,'Jeden Tag eine Runde weniger')}<b aria-live="polite">${n}</b>${t(1,'Jeden Tag eine Runde mehr')}</div>`;
 e.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{S.rstd=Math.max(1,n+ +b.dataset.v);merk();sternV();sternR();e.querySelector(`[data-v="${b.dataset.v}"]`).focus({preventScroll:true})})}
function sternR(){const e=$('#sr');if(!e)return;const mit=(k,d)=>`<button class="klein" data-r${d<0?'m':'p'}="${k}" aria-label="${d<0?'Eine Runde weniger':'Eine Runde mehr'}" ${d<0&&!rundenH(k)?'disabled':''}>${d<0?'−':'+'}</button>`;
 e.innerHTML=faecher().map(f=>`<p style="font-weight:700;margin:12px 0 2px">${FACH[f].titel}</p>`+spieleVon(f).map(k=>`<div class="srz"><span>${FACH[f].spiele()[k][0]}<small>${heute(k)?`${heute(k)} ${heute(k)==1?'Aufgabe':'Aufgaben'} mit Sternen geschafft`:'heute noch keine Sterne'}</small></span>${mit(k,-1)}<b aria-live="polite">${rundenH(k)}</b>${mit(k,1)}</div>`).join('')).join('');
 const setz=(k,d)=>{if(S.runden?.d!=tagD())S.runden={d:tagD(),n:{}};S.runden.n[k]=Math.max(0,rundenH(k)+d);merk();sternR();const b=e.querySelector(`[data-r${d<0?'m':'p'}="${k}"]`);b.focus({preventScroll:true})};
 e.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>setz(b.dataset.rm,-1));e.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>setz(b.dataset.rp,1))}
function elternB(){const T=Object.values(FACH),st=T.flatMap(f=>f.stand().map(([t,z])=>[`${f.titel}${t?', '+t:''}`,z.filter(([k])=>S.stat[k])])).filter(x=>x[1].length);
app.innerHTML=kopf('Für Eltern')+`<h2>Spielzeit</h2><div class="kasten" style="margin:0" id="sz"></div>
<h2>Autorennen</h2><div class="kasten" style="margin:0" id="rz"></div>
<h2>Runden mit Sternen</h2><p class="leise" style="margin-bottom:8px">So viele Runden geben in jedem Spiel am Tag Sterne, eine Runde hat ${RUNDE} Aufgaben. Geübt werden kann immer weiter.</p><div class="kasten" style="margin:0" id="sv0"></div><p class="leise" style="margin:14px 0 8px">Nur für heute lässt sich jedes Spiel einzeln ändern. Morgen gilt wieder die Vorgabe.</p><div class="kasten" style="margin:0" id="sr"></div>
<h2>Fächer</h2><p class="leise" style="margin-bottom:8px">Nur eingeschaltete Fächer sind auf der Startseite zu sehen. Die Spielzeit von ${GESAMT} Minuten teilt sich gleichmäßig auf sie auf. Beim Ausschalten bleiben Sterne und Lernstand erhalten.</p><div class="kasten" style="margin:0" id="fw"></div>${Object.entries(FACH).map(([k,f])=>`<h2>${f.titel}: Spiele</h2><p class="leise" style="margin-bottom:8px">Ausgeschaltete Spiele sind in ${f.titel} nicht zu sehen. Sterne und Lernstand bleiben erhalten.</p><div class="kasten" style="margin:0" id="sp-${k}"></div>${f.eltern?.()||''}`).join('')}
<h2>Auf Anhieb richtig</h2><p class="leise" style="margin-bottom:8px">Jeweils die letzten 30 Aufgaben</p>${st.length?st.map(([t,z])=>`<p style="font-weight:700;margin:12px 0 6px">${t}</p><div class="kasten" style="margin:0">${z.map(([k,n])=>`<div class="bal"><span>${n}</span><span>${quote(k)}</span></div>`).join('')}</div>`).join(''):'<div class="kasten" style="margin:0">Noch keine Runde gespielt.</div>'}
<h2>Sterne einlösen</h2><p class="leise" style="margin-bottom:8px">Für echte Belohnungen: Trag ein, was es dafür gab, und zieh die Sterne ab.</p><div class="kasten" style="margin:0" id="el"></div>
<h2>Vorlesen testen</h2><div class="kasten" style="margin:0" id="vt"></div>
<h2>Spielstand sichern</h2><p class="leise" style="margin-bottom:8px">Legt Sterne, Autos und Lernstand als kleine Datei ab, zum Beispiel über „In Dateien sichern“ in iCloud Drive. Damit lässt sich alles wiederherstellen, auch auf einem neuen Gerät.</p><div class="kasten" style="margin:0" id="si"></div>
<h2>Eltern-Code und Protokoll</h2><div class="kasten" style="margin:0" id="pz"></div>
<h2>So übt das Spiel</h2><div class="kasten leise" style="margin:0">${T.map(f=>`<p style="margin-bottom:10px"><b>${f.titel}:</b> ${f.hilfe}</p>`).join('')}<p>Je Spiel bringt am Tag nur eine begrenzte Zahl an Runden Sterne, damit abgewechselt wird. Einstellen lässt sich das unter „Runden mit Sternen“. Es gibt keinen Zeitdruck und keine Minuspunkte. Der Spielstand liegt nur auf diesem Gerät und in deinen Sicherungen.</p><p style="margin-top:10px">Aufgenommene Stimmen: Thorsten-Voice (CC0) und „Cori“ aus LibriVox-Lesungen (gemeinfrei), erzeugt mit Piper.</p></div>
<div class="reihe" style="justify-content:flex-start"><button class="klein" id="r">Spielstand löschen</button></div><p class="leise" id="ve" style="margin-top:14px">Version ${VERSION}<span id="off"></span></p>`;offline();
$('#z').onclick=start;for(const f of T)f.elternBind?.();listen({id:'fw',an:'fan',fest:Object.entries(FACH).map(([k,f])=>[k,f.titel,f.unter]),std:()=>1,mind:1,mindT:'Ein Fach muss an bleiben.',nach:spielzeit});spielL();sternV();sternR();einloesen();sicherung();spielzeit();rennplus();vorlesTest();zugang();versteckt();let s=false;$('#r').onclick=()=>{if(!s){s=true;$('#r').textContent='Wirklich alles löschen? Noch einmal tippen';return}{const{zeit,sich,pin,pinf,prot}=S;S=Object.assign(LEER(),{zeit,sich,pin,pinf,prot});protokoll('Spielstand gelöscht')}merk();strecke();elternB()};scrollTo(0,0)}

/* ---------- Offline und Updates: neue Fassung wird im Hintergrund geholt, der Spielstand bleibt ---------- */
const CACHE='zahlenstrasse-'+VERSION,SW=location.protocol.startsWith('http')&&navigator.serviceWorker;let neuDa=false,sofort=false;
async function offline(){const e=$('#off');if(!e)return;let ok=false;try{ok=!!(SW?.controller&&await(await caches.open(CACHE)).match('index.html'))}catch(x){}e.textContent=ok?' · Offline bereit':' · Noch nicht offline bereit'}
async function update(){const m=$('#um'),b=$('#ub'),sag=t=>{if(m)m.textContent=t;if(b)b.disabled=false};if(!SW)return sag('Updates gehen nur in der App vom Home-Bildschirm.');
 if(navigator.onLine===false)return sag('Keine Verbindung. Bitte mit Internet noch einmal.');b.disabled=true;m.textContent='Suche …';sofort=true;if(neuDa)return neuLaden();
 try{const r=await SW.ready;await r.update();if(!r.installing&&!r.waiting&&!neuDa){sofort=false;return sag('Du hast die neueste Version.')}m.textContent='Update wird geladen …';r.installing?.addEventListener('statechange',e=>{if(e.target.state=='redundant'&&!neuDa){sofort=false;sag('Das Update kam nicht ganz an. Das Spiel läuft unverändert weiter.')}});setTimeout(()=>{sofort=false;sag('Das dauert gerade zu lange. Bitte später noch einmal.')},90000)}catch(e){sofort=false;sag('Keine Verbindung. Bitte mit Internet noch einmal.')}}
function neuLaden(){merk();for(const f of Object.values(FACH))f.vorLaden?.();location.reload()}
if(SW){let hatte=!!SW.controller;SW.register('sw.js').catch(()=>{});SW.addEventListener('controllerchange',()=>{if(!hatte){hatte=true;return offline()}neuDa=true;if(sofort||$('.szene'))neuLaden()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)laufzeit()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)SW.ready.then(r=>r.update()).catch(()=>{})});try{navigator.storage?.persist?.()}catch(e){}}
/* Tasten leuchten beim Drücken auf (Safari zeigt :active nicht von selbst) */
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.tasten button,.tb button,.teile button');if(b){b.classList.add('dr');setTimeout(()=>b.classList.remove('dr'),190)}});
document.addEventListener('touchstart',()=>{},{passive:true});

// wird nach allen Fächern aufgerufen
function anfang(){laufzeit();strecke();start()}
