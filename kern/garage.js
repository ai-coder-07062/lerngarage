'use strict';
/* Garage: Autos, Teile (Konfigurator), Lack, Strecken, Klänge, Kennzeichen. Wird nach kern.js geladen. */

/* ---------- Teile: [Schlüssel, Name, Preis, Reiter, Gruppe, PS]. Von einer Gruppe ist immer nur ein Teil an.
   Im Spielstand steht je Auto S.tun[auto][Schlüssel] = 1 (an) oder 2 (gekauft, aus). Schlüssel nie umbenennen. ---------- */
const PREIS=[0,80,100,120,160,200,240,280,320,400,500,800,1000],LACKPREIS=4;
const TEILE=[
['l_metal','Metallic-Lack',12,'lack','finish'],['l_matt','Matt-Lack',12,'lack','finish'],['l_cham','Chamäleon-Lack',30,'lack','finish'],
['z_schwarz','Unten schwarz',15,'lack','zwei'],['z_weiss','Unten weiß',15,'lack','zwei'],['z_gelb','Unten gelb',15,'lack','zwei'],['streifen','Rallyestreifen',6,'lack','streifen'],
['felgen','Alufelgen',6,'rad','rad'],['r_stern','Sternfelgen',8,'rad','rad'],['r_viel','Speichenfelgen',10,'rad','rad'],['r_turbine','Turbinenfelgen',14,'rad','rad'],['r_gold','Goldfelgen',20,'rad','rad'],
['b_rot','Bremsen rot',6,'rad','bremse'],['b_gelb','Bremsen gelb',6,'rad','bremse'],['b_blau','Bremsen blau',6,'rad','bremse'],['b_gruen','Bremsen grün',6,'rad','bremse'],
['spoiler','Heckspoiler',8,'kar','spoiler'],['sp_renn','Rennflügel',14,'kar','spoiler'],['sp_doppel','Doppelflügel',20,'kar','spoiler'],['tief','Tieferlegen',8,'kar','tief'],['hutze','Lufthutze',10,'kar','hutze'],
['d_box','Dachbox',12,'kar','dach'],['d_surf','Surfbrett',15,'kar','dach'],['d_ski','Ski',15,'kar','dach'],['g_dunkel','Getönte Scheiben',6,'kar','glas'],['g_spiegel','Spiegelscheiben',10,'kar','glas'],
['licht','Bodenlicht Türkis',6,'licht','boden'],['bl_rot','Bodenlicht Rot',6,'licht','boden'],['bl_gruen','Bodenlicht Grün',6,'licht','boden'],['bl_lila','Bodenlicht Lila',6,'licht','boden'],['bl_gold','Bodenlicht Gold',6,'licht','boden'],
['sw_blau','Scheinwerfer Blau',8,'licht','schein'],['sw_gelb','Scheinwerfer Gelb',8,'licht','schein'],['sw_gruen','Scheinwerfer Grün',8,'licht','schein'],['blaulicht','Blaulicht',25,'licht','dach'],
['turbo1','Turbo',8,'motor','t1',40],['turbo2','Turbo XL',12,'motor','t2',60],['turbo3','Rakete',18,'motor','t3',100]];
const REITER=[['auto','Autos'],['lack','Lack'],['rad','Räder'],['kar','Karosserie'],['licht','Licht'],['motor','Motor'],['ext','Extras']];
const TEIL=Object.fromEntries(TEILE.map(x=>[x[0],x]));
const LACK=['#d8352a','#ee6a1f','#ffc72e','#1f8a5f','#0f94a0','#2267c4','#7a4bb5','#d6458b','#2a2f38','#f2f4f5'],LNAME=['Rot','Orange','Gelb','Grün','Türkis','Blau','Lila','Pink','Schwarz','Weiß'];
const FARBE={z_schwarz:'#20262e',z_weiss:'#f4f6f7',z_gelb:'#ffc72e',b_rot:'#e0291d',b_gelb:'#ffc72e',b_blau:'#2f7df0',b_gruen:'#25b35c',licht:['#19d3ff','#d8f9ff'],bl_rot:['#ff3b30','#ffd9d6'],bl_gruen:['#2fe06a','#dcffe7'],bl_lila:['#b05cff','#f0dfff'],bl_gold:['#ffb800','#fff2c4'],sw_blau:'#6fc3ff',sw_gelb:'#ffd21f',sw_gruen:'#5cf08a'};
// Lage der Anbauteile je Karosserie: Heckspoiler, Dachmitte, Motorhaube
const PSB={klein:75,limo:150,kombi:140,bus:110,gross:220,sport:300,pickup:180,renn:600,esuv:1000},HECK={klein:[11,16],limo:[9,15],kombi:[8,5],gross:[8,2],bus:[8,3],pickup:[7,17],esuv:[9,8]};
const DACH={klein:[39,3],limo:[41,4],kombi:[30,4],gross:[30,1],sport:[45,8],bus:[36,2],pickup:[44,3],esuv:[35,2]},HAUBE={klein:[66,16],limo:[67,15],kombi:[67,15],gross:[66,13],sport:[67,17.5],pickup:[67,15],esuv:[67,15]};
const passt=(k,f)=>{const g=TEIL[k][4];return g=='spoiler'?!!HECK[f]:k=='blaulicht'?true:g=='dach'?!!DACH[f]:g=='hutze'?!!HAUBE[f]:g=='glas'?f!='renn':true};

const meine=()=>S.autos,tune=i=>S.tun[i]||(S.tun[i]={});
// schaltet Teil k in t auf v (1 an, 2 aus) und die anderen seiner Gruppe aus
const stell=(t,k,v)=>{if(v==1)for(const x of TEILE)if(x[4]==TEIL[k][4]&&t[x[0]]==1)t[x[0]]=2;t[k]=v;return t};
const dran=(t,g)=>(TEILE.find(x=>x[4]==g&&t[x[0]]==1)||[''])[0];
const turbo=t=>[1,2,3].filter(n=>t['turbo'+n]==1).length;
const ps=(i,t=S.tun[i]||{})=>PSB[AUTOS[i][1]]+TEILE.reduce((s,x)=>s+(x[5]&&t[x[0]]==1?x[5]:0),0);
const autoWert=i=>{const t=S.tun[i]||{};return PREIS[i]+TEILE.reduce((s,x)=>s+(t[x[0]]?x[2]:0),0)+(t.lacke||[]).length*LACKPREIS};
const autoName=i=>S.tun[i]?.name||AUTOS[i][0];
const tempo=()=>(.95-turbo(S.tun[S.auto]||{})*.17).toFixed(2)+'s';

/* ---------- Auto zeichnen (Feld 80 x 40). Verläufe und Umrisse liegen einmal unsichtbar in der Seite ---------- */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="v-glanz" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
<linearGradient id="v-metal" x1="0" y1="0" x2="1" y2=".55"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".24" stop-color="#fff" stop-opacity=".7"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset=".74" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<linearGradient id="v-cham"><stop stop-color="#ff4fa3"/><stop offset=".35" stop-color="#8a5cff"/><stop offset=".65" stop-color="#19b8e6"/><stop offset="1" stop-color="#1fd18a"/></linearGradient>
<linearGradient id="v-spiegel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4fbff"/><stop offset=".45" stop-color="#5f93b8"/><stop offset=".55" stop-color="#e4f4ff"/><stop offset="1" stop-color="#4d7fa3"/></linearGradient>
${Object.entries(FORM).map(([k,[d]])=>`<clipPath id="u-${k}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`);
function radG(x,r,t,grau){const y=31,q=r-1.8,rad=dran(t,'rad'),br=dran(t,'bremse'),um=(n,f)=>Array.from({length:n},(_,i)=>f(i*2*Math.PI/n-Math.PI/2)).join(''),P=(a,l)=>`${(x+Math.cos(a)*l).toFixed(1)} ${(y+Math.sin(a)*l).toFixed(1)}`,kreis=(l,c)=>`<circle cx="${x}" cy="${y}" r="${l}" fill="${c}"/>`,str=(n,c,w)=>`<path d="${um(n,a=>`M${x} ${y}L${P(a,q)}`)}" stroke="${c}" stroke-width="${w}"/>`;
 if(grau)return kreis(r,'#a9b6c2')+kreis(3,'#dfe6ec');
 const sattel=br?`<path d="M${P(-2.5,q-1)}A${q-1} ${q-1} 0 0 1 ${P(-.9,q-1)}" stroke="${FARBE[br]}" stroke-width="2.200" fill="none"/>`:'';
 return kreis(r,'#20262e')+(rad=='felgen'?kreis(q,'#eef2f5')+sattel+str(5,'#7d8b98',1.5)+kreis(1.5,'#d8352a')
 :rad=='r_stern'?kreis(q,'#4a535e')+sattel+`<path d="${um(5,a=>`M${P(a,q)}L${P(a+.75,1.4)}L${P(a-.75,1.4)}Z`)}" fill="#f4f7f9"/>`+kreis(1.7,'#f4f7f9')
 :rad=='r_viel'?kreis(q,'#39424c')+sattel+str(12,'#e6ecf0',.7)+kreis(1.6,'#e6ecf0')+`<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#e6ecf0" stroke-width=".9"/>`
 :rad=='r_turbine'?kreis(q,'#c6d0d8')+sattel+`<path d="${um(7,a=>`M${P(a,1.2)}Q${P(a+.1,q*.7)} ${P(a+.75,q)}L${P(a+.35,q)}Q${P(a-.2,q*.6)} ${P(a,1.2)}Z`)}" fill="#2f3944"/>`+kreis(1.4,'#2267c4')
 :rad=='r_gold'?kreis(q,'#8a5f00')+sattel+str(6,'#ffd34d',2)+`<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#ffd34d" stroke-width="1"/>`+kreis(1.7,'#fff0b8')
 :t.nacht?kreis(q,'#39424d')+sattel+str(8,'#9aa7b4',.9)+kreis(1.7,'#19d3ff'):sattel+kreis(3,'#cfd8e0'))}
function autoG(i,grau,t0=S.tun[i]||{}){const[,f,c0]=AUTOS[i],[k,w]=FORM[f],r=f=='gross'||f=='renn'||f=='esuv'?8:7,t=grau?{}:f=='esuv'?{...t0,nacht:1}:t0,c=t.lack||c0,an=x=>t[x]==1&&passt(x,f),D=g=>{const x=dran(t,g);return x&&passt(x,f)?x:''},tb=turbo(t),fin=D('finish'),zw=D('zwei'),bo=FARBE[D('boden')],sw=FARBE[D('schein')],sp=D('spoiler'),da=D('dach'),gl=D('glas'),hell=/^#(ff|f2|ee|ed|e9|dc)/.test(zw?FARBE[zw]:c)||zw=='z_weiss';
 let s=bo?`<ellipse cx="40" cy="37" rx="37" ry="4.500" fill="${bo[0]}" opacity=".75"/><ellipse cx="40" cy="37" rx="24" ry="2.500" fill="${bo[1]}"/>`:'';
 if(tb)s+=`<path d="M4 24L${-3-tb*4} 26.500 4 29Z" fill="#ff7a1a"/><path d="M4 25L${-tb*3} 26.500 4 28Z" fill="#ffe14d"/>`;
 s+=`<g${an('tief')?' transform="translate(0 2.500)"':''}>`;
 if(sp){const[x,y]=HECK[f];s+=sp=='spoiler'?`<path d="M${x-9} ${y-8}h15v3h-4l1 6h-4l-1-6h-7z" fill="#20262e"/>`:`<path d="M${x-3} ${y-9}v10M${x+3} ${y-9}v10" stroke="#59636e" stroke-width="1.600"/><path d="M${x-10} ${y-11}h18l-2 3h-16z" fill="#20262e"/>${sp=='sp_doppel'?`<path d="M${x-9} ${y-6}h16l-2 2.500h-14z" fill="#20262e"/>`:''}<path d="M${x-11} ${y-12.500}h3v${sp=='sp_doppel'?9.5:5.500}h-3z" fill="#d8352a"/>`}
 if(da&&da!='blaulicht'){const[x,y]=DACH[f];s+=`<path d="M${x-5} ${y+.5}v-3M${x+5} ${y+.5}v-3" stroke="#59636e" stroke-width="1.500"/>`+(da=='d_box'?`<path d="M${x-15} ${y-2}q0-5 6-5h13q7 0 11 5z" fill="#2a2f38"/><path d="M${x-14} ${y-3.500}h27" stroke="#8d99a6" stroke-width=".7"/>`:da=='d_surf'?`<path d="M${x-20} ${y-3.500}q20-4 41-1.500q-18 5-41 1.500z" fill="#ffd34d" stroke="#d6458b" stroke-width=".8"/><path d="M${x-12} ${y-3.600}h25" stroke="#0f94a0" stroke-width="1"/><path d="M${x-17} ${y-3}l-1 3 4-2.500z" fill="#d6458b"/>`:`<path d="M${x-18} ${y-2.400}h33q3 0 4-2.200" stroke="#e0291d" stroke-width="1.300" fill="none"/><path d="M${x-18} ${y-4.400}h33q3 0 4-2.200" stroke="#2267c4" stroke-width="1.300" fill="none"/>`)}
 if(da=='blaulicht'){const[x,y]=DACH[f]||[19,20];s+=`<circle class="blau" cx="${x}" cy="${y-3}" r="8.500" fill="#3d7dff" opacity=".45"/><path d="M${x-4.500} ${y-1}v-2.500q0-3.500 4.500-3.500t4.500 3.500v2.500z" fill="#1450ff"/><path d="M${x-2.500} ${y-2}v-1.500q0-1.500 2-1.500" stroke="#bfe0ff" stroke-width="1.200" fill="none"/><path d="M${x-5.500} ${y-1.200}h11v2h-11z" fill="#2a2f38"/>`}
 s+=`<path d="${k}" fill="${grau?'#c3ced8':fin=='l_cham'?'url(#v-cham)':c}"/>`;
 if(zw)s+=`<path d="M0 ${f=='renn'?23.500:21}H80V31H0Z" fill="${FARBE[zw]}" clip-path="url(#u-${f})"/>`;
 if(!grau)s+=fin=='l_matt'?`<path d="${k}" fill="#777d84" opacity=".28"/>`:`<path d="${k}" fill="url(#v-${fin=='l_metal'?'metal':'glanz'})"/>`;
 if(f=='esuv'&&!grau)s+='<path d="M4 25.500H77V29H4Z" fill="#20262e"/><path d="M29 25H51" stroke="#19d3ff" stroke-width="1.200" stroke-linecap="round"/><path d="M41 15l-5 5h3.500l-1.500 4 5-5.500h-3.500l2-3.500z" fill="#fff"/><path d="M4 14h3.500v5H4z" fill="#e0291d"/>';
 if(an('hutze')){const[x,y]=HAUBE[f];s+=`<path d="M${x-7} ${y+.5}q3-4 7-4h2v5z" fill="#20262e"/><path d="M${x+.6} ${y-2.700}h1.500v2.500h-1.500z" fill="#8d99a6"/>`}
 if(an('streifen'))s+=`<path d="M${f=='renn'?22:9} 23.500H${f=='renn'?66:71}" stroke="${hell?'#d8352a':'#fff'}" stroke-width="3"/>`;
 s+=`<path d="${w}" fill="${grau?'#dfe6ec':f=='renn'?'#1450a3':gl=='g_dunkel'?'#26313d':gl?'url(#v-spiegel)':'#d9f1ff'}"/>`;
 if(!grau)s+=(sw?`<path d="M77 20.500L97 14V32L77 24Z" fill="${sw}" opacity=".45"/>`:'')+`<path d="M73 20h4v4h-3z" fill="${sw||'#fff3b0'}"/>`;
 return s+'</g>'+radG(20,r,t,grau)+radG(60,r,t,grau)}
const autoS=(i,g,k='',t)=>`<svg class="${k}" viewBox="0 0 80 40" style="overflow:visible" aria-hidden="true">${autoG(i,g,t)}</svg>`;

/* ---------- Garage: oben das Auto mit Vorschau, darunter Reiter ---------- */
let wahl=null,reiter='auto'; // wahl = vorgemerkter Kauf: {art,id,preis,name}
function kaufen(){const w=wahl;if(!w||guth()<w.preis)return;S.weg=(S.weg||0)+w.preis;const t=tune(S.auto);
 if(w.art=='auto'){meine().push(w.id);S.auto=w.id}else if(w.art=='teil')stell(t,w.id,1);else if(w.art=='ding'){S.hat=[...S.hat,w.id];if(KLANG[w.id])S.klang=w.id;if(STRECKE[w.id]){S.strecke=w.id.slice(2);strecke()}}else{t.lacke=[...(t.lacke||[]),w.id];t.lack=w.id;if(t.l_cham==1)t.l_cham=2}
 wahl=null;merk();w.art=='ding'&&KLANG[w.id]?tGut():tFest();garage()}
const preisS=n=>`<span class="pr">${STERN}${n}</span>`;
// je Reiter der Inhalt; ta = Teile des Autos, w = Vorschau
const SEITE={
auto(ta,w){const i=S.auto,l=TEILE.filter(x=>ta[x[0]]).map(x=>x[1]),n=(ta.lacke||[]).length;if(n)l.push(n==1?'1 Lackfarbe':`${n} Lackfarben`);
 return`<div class="kasten db"><b class="tt">Datenblatt</b><div class="bal"><span>Modell</span><span>${AUTOS[i][0]}</span></div><div class="bal"><span>Leistung</span><span>${ps(i)} PS</span></div><div class="bal"><span>Gesamtwert</span><span>${stn(autoWert(i))}</span></div><p class="leise">${l.length?`Deine Teile: ${l.join(', ')}`:'Noch keine Extras eingebaut.'}</p><div class="kzf"><label for="an">Name für dein Auto</label><div class="zeile"><input id="an" maxlength="14" value="${esc(ta.name||'')}" placeholder="${AUTOS[i][0]}" autocomplete="off" spellcheck="false"><button class="klein ek" id="as">Merken</button></div></div></div>
<h2>Autos</h2><div class="garage">${AUTOS.map((a,n)=>`<button class="platz ${n==i?'mein':''} ${w?.art=='auto'&&w.id==n?'vor':''}" data-a="${n}">${autoS(n)}${meine().includes(n)?esc(autoName(n)):a[0]}<small>${n==i?'fährt gerade':meine().includes(n)?`${ps(n)} PS, fahren`:preisS(PREIS[n])}</small></button>`).join('')}</div>`},
lack:(ta,w)=>{const o=AUTOS[S.auto][2];return`<h2>Farbe <span class="leise" style="font-weight:600">je ${stn(LACKPREIS)}</span></h2><div class="la">${[o,...LACK.filter(c=>c!=o)].map((c,n)=>`<button data-c="${c}" style="background:${c}" class="${(ta.lack||o)==c?'an':''} ${w?.id==c?'vor':''}" aria-label="${n?LNAME[LACK.indexOf(c)]:'Originalfarbe'}">${!n||(ta.lacke||[]).includes(c)?'<i></i>':''}</button>`).join('')}</div><p class="leise" style="margin-top:8px">Farben mit Punkt gehören dir schon.</p>`+gruppen('lack',ta,w)},
ext:(ta,w)=>{const ding=(k,[n,pr],an)=>`<button data-d="${k}" class="${an?'an':''} ${w?.id==k?'vor':''}"><span>${n}</span>${hatX(k)?`<span class="pr">${an?'an':'aus'}</span>`:preisS(pr)}</button>`,akt=S.strecke||'std',st=(k,n,pr)=>`<button data-d="w_${k}" class="st ${akt==k?'an':''} ${w?.id=='w_'+k?'vor':''}"><div class="vs" data-st="${k}">${kulisse(k)}</div><span>${n}${k=='std'||hatX('w_'+k)?`<span class="pr">${akt==k?'an':'aus'}</span>`:preisS(pr)}</span></button>`;
 return`<p class="leise" style="margin-top:12px">Extras gelten für alle deine Autos.</p><h2>Strecken</h2><div class="tu">${st('std','Normal')}${Object.entries(STRECKE).map(([k,[n,pr]])=>st(k.slice(2),n,pr)).join('')}</div>
<h2>Klänge</h2><p class="leise" style="margin:-4px 0 8px">Zu hören bei jeder richtigen Antwort.</p><div class="tu">${Object.entries(KLANG).map(([k,x])=>ding(k,x,S.klang==k)).join('')}</div>
<h2>Kennzeichen</h2>${hatX('kz')?`<div class="kzf"><input id="ki" maxlength="9" value="${esc(S.kz)}" placeholder="Dein Text" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Text für dein Kennzeichen"><button class="klein ek" id="ks" style="margin-top:10px">Anschrauben</button></div>`:`<div class="tu">${ding('kz',['Wunschkennzeichen',KZPREIS],false)}</div>`}`}};
const GRUPPE={finish:'Oberfläche',zwei:'Zweifarbig',streifen:'Streifen',rad:'Felgen',bremse:'Bremsen',spoiler:'Spoiler',tief:'Fahrwerk und Haube',dach:'Auf dem Dach',glas:'Scheiben',boden:'Bodenlicht',schein:'Scheinwerfer',t1:'Turbo'};
// Kacheln mit Vorschau am eigenen Auto, nach Gruppen
function gruppen(r,ta,w){const f=AUTOS[S.auto][1];let g='',h='';
 for(const[k,n,pr,rr,gr,x]of TEILE){if(rr!=r||!passt(k,f)||k=='turbo2'&&!ta.turbo1||k=='turbo3'&&!ta.turbo2)continue;
  const u=GRUPPE[gr];if(u&&u!=g){h+=`${g?'</div>':''}<h2>${u}</h2><div class="tu tb2">`;g=u}
  const t=stell({...ta},k,1),b=r=='rad'?`<svg viewBox="9 21 22 20" aria-hidden="true">${radG(20,7,t)}</svg>`:x?'':`<svg viewBox="-8 -11 104 54" aria-hidden="true">${autoG(S.auto,false,t)}</svg>`;
  h+=`<button data-k="${k}" class="${ta[k]==1?'an':''} ${w?.id==k?'vor':''}">${b}<span class="tn">${n}${x?`<small>+${x} PS</small>`:''}</span>${ta[k]?`<span class="pr">${ta[k]==1?'an':'aus'}</span>`:preisS(pr)}</button>`}
 return h+'</div>'}
function garage(){if(zu())return sperre();setFach('');const y=scrollY,g=guth(),w=wahl,i=w?.art=='auto'?w.id:S.auto,t={...(S.tun[i]||{})},ta=S.tun[S.auto]||{};
 if(w?.art=='teil')stell(t,w.id,1);if(w?.art=='lack'){t.lack=w.id;if(t.l_cham==1)t.l_cham=2}const fehlt=w?w.preis-g:0,vst=STRECKE[w?.id]?w.id.slice(2):S.strecke||'std';
 app.innerHTML=`<div class="buehne held"><div class="zeile"><button class="klein" id="z" aria-label="Zurück">←</button><h1>Meine Garage</h1><span class="fuell"></span><span class="klein stern" aria-label="${stn(g)} Guthaben">${STERN}${g}</span></div>
<div class="hz"><div class="vs" data-st="${vst}">${kulisse(vst)}${autoS(i,false,'',t)}</div><div class="hn"><b>${esc(w?.art=='auto'?AUTOS[i][0]:autoName(i))}</b><span class="ps">${ps(i,t)} PS</span>${kzH(meinKz()||(w?.id=='kz'?'ABC 123':''))}</div></div>
<div class="hk" role="status">${w?`<p>${fehlt>0?`${w.name} kostet ${stn(w.preis)}. Dir ${fehlt==1?'fehlt':'fehlen'} noch ${fehlt}.`:`${w.name} für ${stn(w.preis)}?`}</p><div class="kn">${fehlt>0?'':'<button class="haupt" id="ka">Kaufen</button>'}<button class="klein" id="ab">${fehlt>0?'OK':'Lieber nicht'}</button></div>`:'<p>Tippe etwas an, dann siehst du es gleich am Auto.</p>'}</div></div>
<div class="rt" role="group" aria-label="Bereiche">${REITER.map(([k,n])=>`<button data-r="${k}" aria-pressed="${k==reiter}">${n}</button>`).join('')}</div>${SEITE[reiter]?SEITE[reiter](ta,w):gruppen(reiter,ta,w)}`;
 scrollTo(0,y);const alle=(q,f)=>app.querySelectorAll(`[data-${q}]`).forEach(b=>b.onclick=()=>f(b.dataset[q])),neu=()=>{wahl=null;merk();garage()},merke=(art,id,preis,name)=>{wahl=w?.id===id&&w.art==art?null:{art,id,preis,name};garage()};
 $('#z').onclick=()=>{wahl=null;reiter='auto';start();scrollTo(0,0)};if(w)$('#ab').onclick=()=>{wahl=null;garage()};if($('#ka'))$('#ka').onclick=kaufen;
 alle('r',k=>{wahl=null;reiter=k;garage()});
 alle('k',k=>{const m=tune(S.auto);if(m[k]){stell(m,k,m[k]==1?2:1);neu()}else merke('teil',k,TEIL[k][2],TEIL[k][1])});
 alle('d',k=>{const K=KLANG[k];if(k=='w_std'||hatX(k)){if(K){S.klang=S.klang==k?'':k;if(S.klang)tGut()}else{S.strecke=k.slice(2);strecke()}neu()}else{const x=K||STRECKE[k]||['Wunschkennzeichen',KZPREIS];if(K&&wahl?.id!=k)ton(K[2]);merke('ding',k,x[1],x[0])}});
 alle('c',c=>{const m=tune(S.auto),o=AUTOS[S.auto][2];if(c==o||(m.lacke||[]).includes(c)){if(c==o)delete m.lack;else m.lack=c;if(m.l_cham==1)m.l_cham=2;neu()}else merke('lack',c,LACKPREIS,'Lack '+LNAME[LACK.indexOf(c)])});
 alle('a',a=>{const n=+a;if(meine().includes(n)){S.auto=n;neu()}else merke('auto',n,PREIS[n],AUTOS[n][0])});
 if($('#ks'))$('#ks').onclick=()=>{S.kz=$('#ki').value.toUpperCase().replace(/[^A-ZÄÖÜ0-9 -]/g,'').replace(/ +/g,' ').trim().slice(0,9);merk();tGut();garage()};
 if($('#as'))$('#as').onclick=()=>{const n=$('#an').value.replace(/\s+/g,' ').trim().slice(0,14),m=tune(S.auto);if(n)m.name=n;else delete m.name;tGut();neu()}}
