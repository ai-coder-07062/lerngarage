/* Fach Englisch: Wörter hören, verstehen und lesen, 3. Klasse */
'use strict';{
const h=esc,SY=window.speechSynthesis;let stimme=null,uhr=0;
/* ---------- Vorlesen: britische Stimme zuerst, Spaßstimmen des Geräts nach hinten ---------- */
const GUT=/daniel|kate|serena|martha|arthur|samantha|karen|google/i;
function suchS(){try{const v=stimmen('en-GB'),g=x=>(GUT.test(x.name)?4:0)+(/GB/i.test(x.lang)?2:0)+(x.localService?1:0);stimme=v.sort((a,b)=>g(b)-g(a))[0]||null}catch(e){}}
if(SY){suchS();try{SY.addEventListener('voiceschanged',suchS)}catch(e){}}
function sprich(t){if(!stimme)suchS();if(stimme)vorlesen(t,stimme,.8,null,()=>{if($('#nh,#nn')&&!A?.fertig)$('#fr').textContent='Das Vorlesen klappt gerade nicht. Tippe noch einmal auf „Noch mal anhören“.'})}

/* ---------- Themen: englisch|deutsch|Bild. Neue Themen hinten anfügen, Schlüssel nie umbenennen ---------- */
const TH={
farben:['Farben','red|rot|#d8352a blue|blau|#2267c4 green|grün|#2f9150 yellow|gelb|#ffd21f orange|orange|#f58220 pink|rosa|#f48fb8 purple|lila|#7a4bb5 brown|braun|#7a4a2a black|schwarz|#15181d white|weiß|#ffffff grey|grau|#8d99a6'],
zahlen:['Zahlen bis 20','one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'],
hundert:['Zahlen bis 100',''],
tiere:['Tiere','dog|Hund|🐕 cat|Katze|🐈 mouse|Maus|🐁 horse|Pferd|🐎 cow|Kuh|🐄 pig|Schwein|🐖 sheep|Schaf|🐑 bird|Vogel|🐦 duck|Ente|🦆 fish|Fisch|🐟 rabbit|Hase|🐇 elephant|Elefant|🐘 lion|Löwe|🦁 monkey|Affe|🐒 snake|Schlange|🐍'],
familie:['Familie','mum|Mama|👩 dad|Papa|👨 sister|Schwester|👧 brother|Bruder|👦 grandma|Oma|👵 grandpa|Opa|👴 baby|Baby|👶 family|Familie|👪'],
schule:['Schule','book|Buch|📖 pencil|Bleistift|✏️ pen|Stift|🖊️ ruler|Lineal|📏 scissors|Schere|✂️ school_bag|Schultasche|🎒 school|Schule|🏫 teacher|Lehrer|🧑‍🏫 chair|Stuhl|🪑 computer|Computer|💻'],
essen:['Essen','apple|Apfel|🍎 banana|Banane|🍌 bread|Brot|🍞 cheese|Käse|🧀 egg|Ei|🥚 milk|Milch|🥛 water|Wasser|🚰 cake|Kuchen|🍰 tomato|Tomate|🍅 carrot|Karotte|🥕 potato|Kartoffel|🥔 ice_cream|Eis|🍦 pizza|Pizza|🍕'],
koerper:['Körper','eye|Auge|👁️ ear|Ohr|👂 nose|Nase|👃 mouth|Mund|👄 tooth|Zahn|🦷 hand|Hand|✋ finger|Finger|☝️ arm|Arm|💪 leg|Bein|🦵 foot|Fuß|🦶'],
kleidung:['Kleidung','T-shirt|T-Shirt|👕 trousers|Hose|👖 dress|Kleid|👗 shoe|Schuh|👟 socks|Socken|🧦 hat|Hut|👒 cap|Kappe|🧢 jacket|Jacke|🧥 gloves|Handschuhe|🧤 scarf|Schal|🧣'],
wetter:['Wetter','sun|Sonne|☀️ rain|Regen|🌧️ snow|Schnee|❄️ wind|Wind|💨 cloud|Wolke|☁️ thunderstorm|Gewitter|⛈️ rainbow|Regenbogen|🌈 hot|heiß|🥵 cold|kalt|🥶'],
autos:['Fahrzeuge','car|Auto|🚗 bus|Bus|🚌 lorry|Lastwagen|🚚 tractor|Traktor|🚜 train|Zug|🚆 bike|Fahrrad|🚲 motorbike|Motorrad|🏍️ fire_engine|Feuerwehr|🚒 police_car|Polizeiauto|🚓 plane|Flugzeug|✈️ boat|Boot|⛵ helicopter|Hubschrauber|🚁']};
const EIN=TH.zahlen[1].split(' '),ZEHN=['twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const W={};for(const k in TH)W[k]=k=='zahlen'?EIN.map((e,i)=>({e,z:i+1,k})):k=='hundert'?[...ZEHN.flatMap((z,i)=>['',...EIN.slice(0,9)].map((x,j)=>({e:x?`${z}-${x}`:z,z:(i+2)*10+j,k}))).slice(1),{e:'one hundred',z:100,k}]:TH[k][1].split(' ').map(s=>{const[e,d,b]=s.split('|');return{e:e.replace(/_/g,' '),d,b,k}});
const wz=n=>`${n} ${n==1?'Wort':'Wörter'}`;
/* Eigene Wortpaare: „dog = Hund“ je Zeile */
const lies=t=>{const da=new Set;return t.normalize('NFC').split(/[\n,;]+/).map(z=>z.split(/\s*(?:=|:|–| - )\s*/).map(x=>x.replace(/\s+/g,' ').trim())).filter(([e,d,x])=>e&&d&&x===undefined&&e.length<=30&&d.length<=30&&!da.has(e)&&da.add(e)).slice(0,100)};
const LO={id:'ew-t',an:'ethemen',std:k=>['farben','zahlen','tiere'].includes(k)?1:0,fest:Object.keys(TH).map(k=>[k,TH[k][0],wz(W[k].length)]),mind:true};
const LE={id:'ew-l',feld:'elisten',fest:[],zahl:n=>`${n} ${n==1?'Wortpaar':'Wortpaare'}`,platz:'dog = Hund\ncat = Katze',leer:'Bitte je Zeile ein Wortpaar eintragen, zum Beispiel: dog = Hund',lies,text:w=>w.map(x=>x.join(' = ')).join('\n')};
const an=()=>Object.keys(TH).filter(k=>istAn(LO,k)),ZF=['farben','zahlen','hundert'];
const eigene=()=>{const da=new Set;return eigL('elisten').filter(x=>x.an).flatMap(x=>x.w).filter(x=>Array.isArray(x)&&!da.has(x[0])&&da.add(x[0])).map(([e,d])=>({e,d,k:'eigen'}))};
// Wörter je Spiel; Bilderspiele nehmen Farben nur, wenn sonst kein Thema an ist
function vorrat(s){if(s=='eeigen')return eigene();const a=an();if(s=='ezahl')return a.filter(k=>ZF.includes(k)).flatMap(k=>W[k]);const b=a.filter(k=>!ZF.includes(k));return(b.length?b:a).flatMap(k=>W[k])}

/* ---------- Bilder ---------- */
const S2=(x)=>`<svg viewBox="0 0 84 64" aria-hidden="true">${x}</svg>`;
const bild={
ehoer:S2('<path d="M8 24h12l16-14v44L20 40H8z" fill="#b3381d"/><path d="M44 22q7 10 0 20M53 14q14 18 0 36M62 7q20 25 0 50" fill="none" stroke="#ffc72e" stroke-width="5" stroke-linecap="round"/>'),
ebild:S2('<rect x="3" y="8" width="42" height="48" rx="7" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><circle cx="24" cy="27" r="9" fill="#ffc72e"/><path d="M7 52l13-14 8 8 6-6 8 9v3z" fill="#2f9150"/><path d="M52 18h26M52 32h26M52 46h17" stroke="#b3381d" stroke-width="6" stroke-linecap="round"/>'),
ezahl:S2('<rect x="3" y="12" width="40" height="40" rx="9" fill="#1450a3"/><text x="23" y="42" font-size="29" font-weight="800" text-anchor="middle" fill="#fff">7</text><circle cx="59" cy="20" r="11" fill="#d8352a"/><circle cx="72" cy="36" r="11" fill="#ffd21f"/><circle cx="56" cy="46" r="11" fill="#2f9150"/>'),
eeigen:S2('<rect x="14" y="5" width="56" height="54" rx="6" fill="#fff" stroke="#b3381d" stroke-width="4"/><path d="M23 20h15M46 20h15M23 32h15M46 32h15M23 44h15M46 44h15" stroke="#b3381d" stroke-width="4" stroke-linecap="round"/>')};
const szene=()=>`<svg class="szene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M-300 0H700V108H-300Z" fill="#fde3cd"/><path d="M-300 108H700V160H-300Z" fill="#5a6169"/><path d="M-300 130H700" stroke="#fff" stroke-width="3" stroke-dasharray="22 16"/><path d="M14 108V58h34V108zM54 108V44h40v64zM312 108V50h36v58zM354 108V64h38v44z" fill="#d9a583"/><path d="M22 68h8v10h-8zM34 68h8v10h-8zM62 54h9v11h-9zM77 54h9v11h-9zM62 74h9v11h-9zM77 74h9v11h-9zM320 60h8v11h-8zM333 60h8v11h-8zM362 74h8v10h-8zM376 74h8v10h-8z" fill="#fff4e8"/><rect x="246" y="54" width="58" height="62" rx="6" fill="#c9302a"/><path d="M252 60h46v14h-46zM252 82h46v14h-46z" fill="#d9f1ff"/><path d="M275 60v14M275 82v14" stroke="#c9302a" stroke-width="3"/><circle cx="259" cy="117" r="7" fill="#20262e"/><circle cx="291" cy="117" r="7" fill="#20262e"/><g transform="translate(108 62) scale(1.5)">${autoG(S.auto)}</g><path d="M112 8h92q8 0 8 8v20q0 8-8 8h-34l-9 12-3-12h-46q-8 0-8-8V16q0-8 8-8z" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><text x="158" y="35" font-size="24" font-weight="800" text-anchor="middle" fill="#b3381d">Hello!</text>${kzSvg(168,124,meinKz())}</svg>`;
// Bild oder Zahl einer Vokabel; Farben als Fleck, eigene Wörter als Text
const zeigB=x=>x.z?`<b class="ez">${x.z}</b>`:x.k=='eigen'?`<b class="ed">${h(x.d)}</b>`:x.k=='farben'?`<i class="ef" style="background:${x.b}"></i><small>${x.d}</small>`:`<span class="eb">${x.b}</span><small>${x.d}</small>`;

/* ---------- Aufgaben ---------- */
const gleich=(a,b)=>a.e==b.e||(a.d&&a.d==b.d);
// falsche Antworten möglichst aus demselben Thema; bei Zahlen gern ähnliche (13 und 30)
function andere(x,l,n){const o=l.filter(y=>!gleich(x,y)),eng=misch(o.filter(y=>y.k==x.k)),nah=x.z?eng.filter(y=>y.z%10==x.z%10||Math.floor(y.z/10)==Math.floor(x.z/10)||Math.abs(y.z-x.z)<3):[],r=[];
 for(const y of [...nah.slice(0,2),...eng,...misch(o),...misch(x.z?W.zahlen:Object.values(W).flat().filter(y=>y.d))])if(!gleich(x,y)&&!r.some(z=>gleich(z,y))){r.push(y);if(r.length==n)break}return misch(r)}
const kenn=a=>a.w.e;
function aufgaben(k){const l=vorrat(k),alt=misch(l.filter(x=>S.eub.includes(x.e))).slice(0,3),neu=misch(l.filter(x=>!alt.includes(x))).slice(0,RUNDE-alt.length);
 return misch([...alt,...neu]).map(w=>{const art=k=='ebild'?'lies':k=='eeigen'?aus(['lies','hoer']):'hoer';return{art,w,o:misch([w,...andere(w,l,art=='lies'?2:3)])}})}
function zeige(){const w=A.w,hoer=A.art=='hoer',hb=hoerbar(w.e,stimme),laut=hoer&&hb;
 const knopf=t=>`<button class="klein laut" id="nh"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 15h7l10-9v28l-10-9H4z" fill="currentColor"/><path d="M27 13q5 7 0 14M32 8q9 12 0 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>${t}</button>`;
 $('#fr').textContent=laut?'Was hörst du? Tippe es an!':hoer?'Was bedeutet das Wort?':'Wie heißt das auf Englisch?';
 $('#bu').innerHTML=`<div class="buehne ekarte">${hoer?laut?knopf('Noch mal anhören'):`<b class="ee">${h(w.e)}</b>`:zeigB(w)}</div>`;
 if(laut){$('#nh').onclick=()=>sprich(w.e);uhr=setTimeout(()=>sprich(w.e),250)}
 $('#un').innerHTML=`<div class="${hoer?'ewahl':'ewort'}">${A.o.map((x,i)=>`<button data-w="${i}">${hoer?zeigB(x):h(x.e)}</button>`).join('')}</div>`;
 app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(A.fertig)return;const x=A.o[b.dataset.w],gut=x==w||x.e==w.e;if(!gut){A.fehl++;tAch()}
  const d=w.z?w.z:w.d;$('#bu').innerHTML=`<div class="buehne ekarte">${w.k=='eigen'?'':zeigB({...w,d:''})}<b class="ee">${h(w.e)}</b></div>`;
  geschafft(`„${w.e}“ heißt ${d}.${gut?'':` „${x.e}“ heißt ${x.z||x.d}.`}${A.fehl&&!A.wdh?' Das kommt gleich noch einmal.':''}`,'e_'+w.k);
  if(hb){$('#bu .ekarte').insertAdjacentHTML('beforeend',knopf('Anhören'));$('#nh').onclick=()=>sprich(w.e);if(!laut||!gut)sprich(w.e)}})}

fachNeu('englisch',{titel:'Englisch',name:'Wörterfahrt',unter:'Englische Wörter hören und lesen',leer:{ethemen:{},elisten:[],eub:[]},
symbol:'<svg viewBox="0 0 180 180" aria-hidden="true"><path d="M0 0H180V180H0Z" fill="#f08a4b"/><path d="M0 132H180V180H0Z" fill="#5a6169"/><path d="M26 18h128q14 0 14 14v32q0 14-14 14H100l-16 18-3-18H26q-14 0-14-14V32q0-14 14-14z" fill="#fff" stroke="#1d2a3a" stroke-width="5"/><text x="90" y="62" font-size="42" font-weight="800" text-anchor="middle" fill="#b3381d">Hello</text><g transform="translate(28 94) scale(1.55)"><path d="M8 30V20Q9 15 16 14L24 5Q26 3 30 3H48Q52 3 55 6L62 15 70 17Q74 18 74 23V30Z" fill="#2267c4"/><path d="M25 14L30 7H39V14ZM42 14V7H48L55 14Z" fill="#d9f1ff"/><circle cx="20" cy="31" r="7" fill="#20262e"/><circle cx="60" cy="31" r="7" fill="#20262e"/><circle cx="20" cy="31" r="3" fill="#cfd8e0"/><circle cx="60" cy="31" r="3" fill="#cfd8e0"/></g></svg>',
szene,wert:()=>2,
spiele(){const z=vorrat('ezahl').length,e=eigene().length;return{ehoer:['Hör genau hin','Hör das Wort und tippe das Bild an.',bild.ehoer],ebild:['Was ist das?','Finde das englische Wort zum Bild.',bild.ebild],ezahl:['Zahlen und Farben',z?'Hören und antippen.':'Im Elternbereich ausgeschaltet.',bild.ezahl,!z],eeigen:['Meine Englischwörter',e?`${wz(e)}: ${h(eigL('elisten').filter(x=>x.an).map(x=>x.n).join(', '))}`:'Hier kommen deine Wörter aus der Schule hin.',bild.eeigen,!e]}},
oeffne(k){suchS();vorrat(k).length?los(k):eltern(true)},
aufgaben,zeige,
nach(gut){const k=kenn(A);S.eub=S.eub.filter(x=>x!=k);if(!gut)S.eub=[...S.eub,k].slice(-60)},
weg(){clearTimeout(uhr);stumm()},
toene:()=>['en',[...new Set([...Object.values(W).flat().map(x=>x.e),'Hello! Reading aloud works.'])]],
eigeneT:()=>['en',S.elisten.flatMap(x=>x.w).map(x=>x[0])],
vorlesen(){suchS();return['Hello! Reading aloud works.',stimme]},
stand:()=>[['',[...Object.keys(TH).map(k=>['e_'+k,TH[k][0]]),['e_eigen','Eigene Wörter']]]],
eltern:()=>`<h2>Englisch: Themen</h2><p class="leise" style="margin-bottom:8px">Geübt werden nur die Themen, die an sind. Tippe ein Thema an, um es umzuschalten.</p><div class="kasten" style="margin:0" id="ew-t"></div><h2>Englisch: eigene Wörter</h2><p class="leise" style="margin-bottom:8px">Ein Wortpaar je Zeile, zuerst Englisch: dog&nbsp;=&nbsp;Hund</p><div class="kasten" style="margin:0" id="ew-l"></div>`,
elternBind(){listen(LO);listen(LE)},
hilfe:'Die Wörter liest die englische Stimme des Geräts vor. Zuerst geht es ums Hören und Verstehen, dann ums Lesen. Falsche Wörter kommen am Ende der Runde und in späteren Runden wieder. Je richtiger Aufgabe gibt es zwei Sterne.',
pruef:{W,TH,lies,andere}})}
