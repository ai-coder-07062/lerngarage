/* Fach Deutsch: Rechtschreibung 3. Klasse */
'use strict';{
const h=esc;let uhr=0;
/* ---------- Vorlesen (Stimme des Geräts) ---------- */
let stimme=null,artK='blitz',artT='';const SY=window.speechSynthesis;
function suchS(){try{const v=stimmen('de-DE');stimme=v.find(x=>x.localService&&/DE/i.test(x.lang))||v.find(x=>x.localService)||v[0]||null}catch(e){}}
if(SY){suchS();try{SY.addEventListener('voiceschanged',()=>{suchS();if(stimme&&$('[data-h="1"][disabled]')&&fach=='deutsch')art(artK,artT)})}catch(e){}}
function sprich(t,tempo=.8){if(!stimme)suchS();if(stimme)vorlesen(t,stimme,tempo,null,()=>{if($('#nh,#nn')&&!A?.fertig)$('#fr').textContent='Das Vorlesen klappt gerade nicht. Tippe noch einmal auf „Noch mal anhören“.'})}

const szene=()=>`<svg class="szene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M-300 0H700V108H-300Z" fill="#d7ebe2"/><path d="M-300 108H700V160H-300Z" fill="#9aa7a1"/><path d="M34 26H150V108H34Z" fill="#6f8f82"/><path d="M40 32H144V108H40Z" fill="#a9c7ba"/><path d="M40 48H144M40 64H144M40 80H144M40 96H144" stroke="#8db3a3" stroke-width="3"/><path d="M262 34H378" stroke="#7a5a3a" stroke-width="6"/><path d="M272 38v22M272 56h10M300 38v26M296 64h8M328 38v18M322 56h12v10h-12zM360 38v28" stroke="#5a6b64" stroke-width="5" fill="none"/><path d="M286 84h70v24h-70z" fill="#c9302a"/><path d="M286 95h70M314 89h14M314 101h14" stroke="#fff" stroke-width="2.500"/><g transform="translate(135 62) scale(1.5)">${autoG(S.auto)}</g><rect x="160" y="8" width="84" height="38" rx="7" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><path d="M162 10h9v34h-9z" fill="#1450a3"/><text x="207" y="36" font-size="25" font-weight="800" text-anchor="middle" fill="#1d2a3a">ABC</text>${kzSvg(195,124,meinKz())}</svg>`;
const bild={
teil:'<svg viewBox="0 0 84 64" aria-hidden="true"><rect x="2" y="18" width="80" height="30" rx="6" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><path d="M4 20h7v26H4z" fill="#1450a3"/><text x="15" y="39" font-size="18" font-weight="800" fill="#1d2a3a">Ba</text><text x="58" y="39" font-size="18" font-weight="800" fill="#1d2a3a">er</text><rect x="40" y="23" width="15" height="20" rx="3" fill="#ffc72e"/></svg>',
satz:'<svg viewBox="0 0 84 64" aria-hidden="true"><text x="4" y="50" font-size="48" font-weight="800" fill="#0b6650">G</text><text x="48" y="50" font-size="42" font-weight="800" fill="#c9302a">g</text></svg>',
blitz:'<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M48 3L20 36h18l-7 25 33-36H45z" fill="#ffc72e" stroke="#a87700" stroke-width="2.500" stroke-linejoin="round"/></svg>',
eigen:'<svg viewBox="0 0 84 64" aria-hidden="true"><rect x="14" y="5" width="56" height="54" rx="6" fill="#fff" stroke="#0b6650" stroke-width="4"/><path d="M24 20h36M24 32h36M24 44h22" stroke="#0b6650" stroke-width="4" stroke-linecap="round"/></svg>',
dikt:'<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M6 24h12l16-14v44L18 40H6z" fill="#0b6650"/><path d="M42 22q7 10 0 20M50 15q13 17 0 34" fill="none" stroke="#ffc72e" stroke-width="5" stroke-linecap="round"/><path d="M62 20h18M62 32h18M62 44h11" stroke="#1d2a3a" stroke-width="4" stroke-linecap="round"/></svg>',
luecke:'<svg viewBox="0 0 84 64" aria-hidden="true"><rect x="2" y="17" width="35" height="30" rx="6" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><rect x="47" y="17" width="35" height="30" rx="6" fill="#fff" stroke="#1d2a3a" stroke-width="3"/><path d="M42 6v52" stroke="#c9302a" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/><path d="M10 32h19M55 32h19" stroke="#0b6650" stroke-width="5" stroke-linecap="round"/></svg>'};
const fs=n=>Math.min(48,Math.floor(500/Math.max(n,6)));
const kz=(inn,n)=>`<div class="kz" style="font-size:min(${fs(n)}px,${(fs(n)/3.9).toFixed(1)}vw)"><span id="kz">${inn}</span></div>`;
const werk=(inn,n)=>`<div class="buehne werk">${(S.strecke||'std')=='std'?'':kulisse(S.strecke)}<div class="wa" id="wa" style="transition-duration:${tempo()}">${autoS(S.auto)}</div>${kz(inn,n)}<div id="uh"></div></div>`;

/* ---------- Wörter: vorne[richtig]hinten|falsch|Zusatz (Verlängerung, verwandtes Wort oder ! = Merkwort) ---------- */
const TH={
dop:['Doppelte Mitlaute','Bagger, Hafen','Sprich das Wort. Klingt der Selbstlaut davor kurz oder lang?',
'Ba[gg]er|g Ro[ll]er|l Bri[ll]e|l Te[ll]er|l So[nn]e|n Ka[nn]e|n Su[pp]e|p Tre[pp]e|p Bu[tt]er|t Be[tt]|t Ka[mm]|m schwi[mm]en|m re[nn]en|n ko[mm]en|m sto[pp]en|p Schli[tt]en|t Gewi[tt]er|t schne[ll]|l Karto[ff]el|f Lö[ff]el|f Ha[f]en|ff Wa[g]en|gg Blu[m]e|mm Do[s]e|ss Re[g]en|gg Ta[f]el|ff Schu[l]e|ll Kro[n]e|nn Ho[s]e|ss To[r]|rr'],
ck:['ck oder k, tz oder z','Brücke, Wolke, Katze','Klingt der Selbstlaut davor kurz? Und was steht direkt vor der Lücke?',
'Ja[ck]e|k So[ck]e|k Rü[ck]en|k Brü[ck]e|k Zu[ck]er|k Schne[ck]e|k Glo[ck]e|k E[ck]e|k ba[ck]en|k tro[ck]en|k Ke[k]s|ck Schau[k]el|ck Wol[k]e|ck Par[k]|ck dun[k]el|ck Geschen[k]|ck Ka[tz]e|z Pfü[tz]e|z Bli[tz]|z Ne[tz]|z Pla[tz]|z si[tz]en|z Mü[tz]e|z Her[z]|tz Pil[z]|tz Kreu[z]|tz Hol[z]|tz Ker[z]e|tz tan[z]en|tz Pflan[z]e|tz'],
ie:['ie oder i','Wiese, Kiste, Tiger','Klingt das i lang oder kurz?',
'sp[ie]len|i T[ie]r|i W[ie]se|i Br[ie]f|i fl[ie]gen|i Z[ie]ge|i s[ie]ben|i D[ie]b|i Sp[ie]gel|i R[ie]se|i l[ie]gen|i K[i]nd|ie W[i]nd|ie F[i]sch|ie T[i]sch|ie B[i]ld|ie M[i]lch|ie K[i]ste|ie Sch[i]ff|ie tr[i]nken|ie T[i]ger|ie|! B[i]ber|ie|! Masch[i]ne|ie|! K[i]no|ie|!'],
aus:['Wörter verlängern','Hund, Berg, Korb','Mach das Wort länger. Wie heißt die Mehrzahl? Was hörst du dann?',
'Hun[d]|t|die_Hunde Wal[d]|t|die_Wälder Kin[d]|t|die_Kinder Fel[d]|t|die_Felder Han[d]|t|die_Hände Hem[d]|t|die_Hemden Fahrra[d]|t|die_Fahrräder Klei[d]|t|die_Kleider Stran[d]|t|die_Strände run[d]|t|runde_Räder gesun[d]|t|gesunde_Zähne Ber[g]|k|die_Berge Zu[g]|k|die_Züge Ta[g]|k|die_Tage Geburtsta[g]|k|die_Geburtstage Kor[b]|p|die_Körbe Die[b]|p|die_Diebe gel[b]|p|gelbe_Autos hal[b]|p|eine_halbe_Stunde Bro[t]|d|die_Brote Zel[t]|d|die_Zelte Hef[t]|d|die_Hefte Wel[t]|d|die_Welten al[t]|d|älter kal[t]|d|kälter bun[t]|d|bunte_Farben Ban[k]|g|die_Bänke Geschen[k]|g|die_Geschenke Schran[k]|g|die_Schränke star[k]|g|stärker'],
ae:['ä oder e, äu oder eu','Hände, Bäume, Freunde','Suche ein verwandtes Wort. Hat es ein a oder au?',
'H[ä]nde|e|Hand B[ä]lle|e|Ball W[ä]lder|e|Wald N[ä]chte|e|Nacht Bl[ä]tter|e|Blatt R[ä]der|e|Rad [Ä]pfel|E|Apfel k[ä]lter|e|kalt f[ä]hrt|e|fahren schl[ä]ft|e|schlafen t[ä]glich|e|Tag gef[ä]hrlich|e|Gefahr B[äu]me|eu|Baum H[äu]ser|eu|Haus M[äu]se|eu|Maus Tr[äu]me|eu|Traum Z[äu]ne|eu|Zaun l[äu]ft|eu|laufen Geb[äu]de|eu|bauen Fr[eu]nde|äu n[eu]n|äu h[eu]te|äu F[eu]er|äu [Eu]le|Äu t[eu]er|äu B[e]tt|ä N[e]st|ä F[e]nster|ä St[e]rn|ä schn[e]ll|ä K[ä]se|e|! M[ä]dchen|e|! B[ä]r|e|! K[ä]fer|e|!'],
ss:['s, ss oder ß','Straße, Wasser, Nase','Klingt der Selbstlaut kurz oder lang? Zischt das s oder summt es?',
'Stra[ß]e|ss Fu[ß]|ss gro[ß]|ss sü[ß]|ss hei[ß]|ss wei[ß]|ss drau[ß]en|ss flei[ß]ig|ss Grü[ß]e|ss gie[ß]en|ss schlie[ß]en|ss Wa[ss]er|ß Schlü[ss]el|ß e[ss]en|ß Ka[ss]e|ß Me[ss]er|ß Kla[ss]e|ß Nu[ss]|ß Flu[ss]|ß mü[ss]en|ß verge[ss]en|ß Schlo[ss]|ß Ta[ss]e|ß na[ss]|ß Na[s]e|ß Wie[s]e|ß le[s]en|ß Ha[s]e|ß'],
dh:['Mit h oder ohne','Fahrrad, Uhr, Blume','Das h hörst du nicht. Hast du das Wort schon oft gelesen? Stell es dir vor.',
'F[ah]rrad|a [Uh]r|U S[oh]n|o Z[ah]n|a Z[ah]l|a J[ah]r|a St[uh]l|u B[oh]ne|o f[ah]ren|a w[oh]nen|o n[eh]men|e s[eh]r|e [Oh]r|O H[uh]n|u M[eh]l|e k[üh]l|ü H[öh]le|ö Verk[eh]r|e F[eh]ler|e K[uh]|u|die_Kühe Sch[uh]|u|die_Schuhe Bl[u]me|uh Sch[u]le|uh T[a]g|ah [O]ma|Oh h[ö]ren|öh T[ü]r|üh sch[ö]n|öh Kr[o]ne|oh W[a]gen|ah'],
vf:['V, F oder W','Vogel, Feder, Vase','Beginnt das Wort mit ver- oder vor-? Oder ist es ein Merkwort?',
'[V]ogel|F [V]ater|F [v]ier|f [v]or|f [v]on|f [v]oll|f [v]erlieren|f|ver [v]erkaufen|f|ver [v]ergessen|f|ver [V]erkehr|F|ver [V]ase|W [V]ulkan|W [V]ampir|W Kla[v]ier|w Pullo[v]er|w [F]isch|V [F]enster|V [F]eder|V [F]erien|V [f]ünf|v [f]ahren|v [f]ertig|v|fertig [W]olke|V [W]inter|V']};
const vok=v=>(v.match(/(ie|au|äu|ei|eu|[aeiouäöü])$/i)||[''])[0].toLowerCase();
for(const k in TH)TH[k].push(TH[k][3].split(' ').map(s=>{const[w,falsch,x]=s.split('|'),[,v,t,n]=w.match(/^(.*)\[(.+)\](.*)$/);return{art:k,v,t,n,falsch,x:(x||'').replace(/_/g,' '),wort:v+t+n}}));
const ALLE=Object.values(TH).flatMap(t=>t[4]);
function erkl({art,v,t,x,wort}){const s=vok(v),l=v.slice(-1);
 if(art=='dop')return t.length>1?`Das ${s} klingt kurz. Dann verdoppelst du: ${t}.`:`Das ${s} klingt lang. Dann reicht ein ${t}.`;
 if(art=='ck')return t.length>1?`Das ${s} klingt kurz. Dann schreibst du ${t}.`:/[lnr]$/.test(v)?`Nach ${l} steht nie ck oder tz.`:s.length>1?`Nach ${s} steht nie ck oder tz.`:`Das ${s} klingt lang. Dann schreibst du ${t}.`;
 if(art=='ie')return t=='ie'?'Das i klingt lang. Meistens schreibst du dann ie.':x?'Merkwort! Das i klingt lang, trotzdem schreibst du nur i.':'Das i klingt kurz. Dann reicht ein i.';
 if(art=='aus')return`Mach das Wort länger: ${x}. Jetzt hörst du das ${t}.`;
 if(art=='ae')return x=='!'?`Merkwort: ${wort} schreibst du mit ä.`:x?`${wort} ist verwandt mit ${x}. Darum ${t}.`:`Es gibt kein verwandtes Wort mit ${t.length>1?'au':'a'}. Darum ${t}.`;
 if(art=='ss')return t=='ß'?(/^(au|ei|eu)$/.test(s)?`Nach ${s} schreibst du hier ß.`:`Das ${s} klingt lang und das s zischt. Dann schreibst du ß.`):t=='ss'?`Das ${s} klingt kurz. Dann schreibst du ss.`:'Das s summt wie eine Biene. Dann reicht ein s.';
 if(art=='dh'){const b=t[0].toLowerCase();return x?`Mach das Wort länger: ${x}. Da steckt das h.`:t.length>1?`Merkwort! Das ${b} klingt lang, und dahinter steht ein stummes h.`:`Das ${b} klingt lang, aber hier steht kein h.`}
 return x=='ver'?'Die Vorsilbe ver- schreibst du immer mit v.':x?'fertig hat nichts mit der Vorsilbe ver- zu tun. Darum f.':t.toLowerCase()=='v'?`Merkwort: ${wort} schreibst du mit v.`:`${wort} schreibst du ganz normal mit ${t}.`}
const MEHR='Geburtstag Schmetterling vielleicht plötzlich Frühling Fernseher Computer Hexe Fuchs sechs wachsen Taxi Erdbeere Schnee Boot Haare Zoo spazieren Weihnachten immer dann wenn kommt nämlich ziemlich Schokolade Handy Familie Mittwoch Donnerstag Januar bezahlen erzählen Überraschung Zeitung Wohnung Gesundheit fröhlich Sommer Herbst Quatsch Spielplatz Kreuzung Ampel'.split(' ');
const BLITZ=[...new Set([...ALLE.map(a=>a.wort),...MEHR])];
const SAETZE=`Der Hund spielt im Garten.
Meine Schwester hat ein neues Fahrrad.
Im Winter fahren wir gern Schlitten.
Das rote Auto steht in der Garage.
Heute scheint die Sonne den ganzen Tag.
Die Kinder rennen schnell über die Wiese.
Am Abend liest mein Vater ein Buch.
Wir essen heute Suppe mit Brot.
Der kleine Vogel baut ein Nest.
In der Schule schreiben wir ein Diktat.
Meine Oma backt einen leckeren Kuchen.
Das Mädchen findet eine alte Münze.
Auf dem Berg liegt noch viel Schnee.
Der Bagger gräbt ein tiefes Loch.
Morgen besuchen wir den großen Zoo.
Die Katze schläft auf dem weichen Sofa.
Nach dem Regen sehen wir einen Regenbogen.
Mein Freund hat große Angst vor Spinnen.
Zum Geburtstag wünsche ich mir ein Spiel.
Die Feuerwehr fährt schnell zum Brand.
Im Herbst fallen bunte Blätter vom Baum.
Der Fahrer wechselt den kaputten Reifen.
Unsere Wohnung hat einen kleinen Balkon.
Das war eine tolle Überraschung für die Familie.
Vor dem Essen waschen wir unsere Hände.
Der Zug kommt heute zehn Minuten später.
Ein Fuchs läuft leise durch den Wald.
Wir haben in der Pause Fußball gespielt.
Die Lehrerin erklärt uns die Aufgabe.
Mit viel Freude öffnet er das Geschenk.
An der Kreuzung ist die Ampel rot.
Der Mechaniker repariert den Motor.`.split('\n');

/* Satzdiktat: kurze Sätze ohne Komma, das Satzzeichen setzt das Spiel */
const DIKTAT=`Der Clown macht viel Spaß.
Der Unterricht ist heute spät.
Wir räumen den Müll auf.
Das Schaf steht am Strand.
Im Urlaub war eine große Hitze.
Die Brille ist voller Schmutz.
Ich habe keine Angst vor dir.
Der Arzt hat immer viel Zeit.
Die Burg liegt hinter der Brücke.
Das Flugzeug fliegt über den Wald.
Dort an der Ecke steht er.
Wir schwitzen in der Sonne.
Plötzlich war das Licht aus.
Du darfst nicht kratzen.
Die Decke ist schön warm.
Wir singen ein neues Lied.
Zum Glück ist der Text kurz.
Sie schwimmen gern im Meer.
Ich ärgere mich über den Fehler.
Der Verein hat ein neues Boot.
Das Gesetz gilt in Deutschland.
Wir hatten im Wald viel Spaß.
Er hat sich am Knie verletzt.
Ich erinnere mich gut daran.
An der Ecke bog er ab.
Da muss ich wieder lachen.`.split('\n');
/* Wortgrenzen: _ steht dort, wo die Lücke fehlt */
const KLEBT=`Am Morgen war_es noch dunkel.
Dann habe_ich laut gelacht.
Da erinnere_ich mich wieder.
Auf der Wiese steht_ein Schaf.
Heute hatte_er keine Angst.
Zum Glück ist_es warm.
Im Wald haben_wir gespielt.
Der Clown hat_mich geärgert.
Das Fahrrad ist_nicht kaputt.
Wir gehen_zum Strand.
Meine Brille liegt_auf dem Tisch.
Das Flugzeug fliegt_über die Burg.
Kannst_du mir helfen?
Ich komme_mit dem Fahrrad.
Der Arzt sagt_mir alles.
Die Decke liegt_unter dem Bett.
Er freut_sich auf den Urlaub.
Wir müssen_noch aufräumen.
Der Müll kommt_in die Tonne.
Sie hat_den Text gelesen.
Das Lied hat_uns gefallen.
An_der Ecke wartet Papa.
Das Schaf läuft_zu mir.
Plötzlich war_ich allein.`.split('\n');
/* Wortlisten aus der Schule: geschrieben wird nur das Wort, der, die, das und sich werden beim Hören mitgesprochen */
const LW={lw1:['Lernwörter 1','ähnlich, fertig, verbieten, der Clown, der Text, das Lied, aufräumen, Deutschland, der Müll, richtig, die Information, der Verein, plötzlich, der Unterricht, spät, mir, dir, streiten, ärgern, die Angst, der Urlaub, immer, der Spaß, die Ecke, ich, du, der, die, das, ein, eine, einer'],
lw2:['Lernwörter 2','das Flugzeug, die Burg, die Brücke, der Block, das Herz, mixen, rühren, er, sie, es, wir, die Decke, der Strand, die Hitze, impfen, kratzen, das Schaf, schweigen, schwimmen, schwitzen, das Gesetz, der Arzt, der Wald, da, dort, die Tasse, sich verletzen, das Glück, kriegen, das Fahrrad, die Brille, der Schmutz'],
dik:['Diktat','komme, immer, der Unterricht, dran, bog, hatte, verletzt, muss, ärgert, voll, der Schmutz, erinnere, letzten, dort, hatten, der Spaß, die Hitze, schwitzten']};
for(const k in LW)LW[k][1]=LW[k][1].split(', ');
const wortA=s=>{const m=s.match(/^(der|die|das|sich) (.+)$/i);return m?{art:'blitz',wort:m[2],vor:m[1]}:{art:'blitz',wort:s}};
const wz=n=>`${n} ${n==1?'Wort':'Wörter'}`;
// die eine Liste von früher (S.eigen) wird zur eigenen Liste
function umzug(){if(S.eigen.length){S.dlisten=[...S.dlisten,{n:'Meine Lernwörter',w:S.eigen,an:1}];S.eigen=[];merk()}}
const LO={id:'dl',an:'dan',std:()=>1,feld:'dlisten',fest:Object.entries(LW).map(([k,[n,w]])=>[k,n,wz(w.length)]),zahl:wz,platz:'der Hund, laufen, vielleicht',leer:'Bitte erst Wörter eintragen.',lies:t=>lies(t),text:w=>w.join('\n'),
nach(){const da=new Set([...Object.values(LW).flatMap(x=>x[1]),...eigL('dlisten').flatMap(x=>x.w)].map(x=>wortA(x).wort));S.ub=S.ub.filter(x=>x[0]!='b'||da.has(x.slice(2))||BLITZ.includes(x.slice(2)));merk()}};
const eigenW=th=>{const L=listenAn(),x=L.find(y=>y.k==th);return[...new Set((x?[x]:L).flatMap(y=>y.w))]};
const listenAn=()=>{umzug();return[...Object.entries(LW).filter(([k])=>istAn(LO,k)).map(([k,[n,w]])=>({k,n,w})),...eigL('dlisten').filter(x=>x.an).map((x,i)=>({k:'e'+i,n:x.n,w:x.w}))]};

function themen(){app.innerHTML=kopf('Ersatzteil gesucht')+`<div class="them"><button data-t=""><span><b>Bunt gemischt</b><small>von allem etwas</small></span></button>${Object.entries(TH).map(([k,t])=>`<button data-t="${k}"><span><b>${t[0]}</b><small>${t[1]}</small></span><span class="z">${quote(k)}</span></button>`).join('')}</div>`;
$('#z').onclick=()=>fachseite('deutsch');app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>los('teil',b.dataset.t))}
function art(k,th=''){if(fzu('deutsch'))return fachZu();artK=k;artT=th;suchS();const L=k=='eigen'?listenAn():[],dk=k=='dikt';app.innerHTML=kopf({eigen:'Meine Lernwörter',dikt:'Satzdiktat'}[k]||'Blitzwörter')+`${L.length>1?`<h2>Welche Liste?</h2><div class="tu">${[{k:'',n:'Alle gemischt',w:[...new Set(L.flatMap(x=>x.w))]},...L].map(x=>`<button data-l="${x.k}" aria-pressed="${x.k==th}" class="${x.k==th?'an':''}"><span>${h(x.n)}<small>${wz(x.w.length)}</small></span></button>`).join('')}</div><h2>Wie willst du üben?</h2>`:''}<div class="them"><button data-h="0"><span><b>Sehen</b><small>${dk?'Der Satz erscheint kurz. Merk ihn dir und schreib ihn.':'Das Wort blitzt kurz auf. Merk es dir und schreib es.'}</small></span></button><button data-h="1" ${stimme?'':'disabled style="opacity:.5"'}><span><b>Hören</b><small>${stimme?`${dk?'Der Satz':'Das Wort'} wird vorgelesen, wie beim Diktat.`:'Auf diesem Gerät gibt es keine deutsche Stimme.'}</small></span></button></div>`;
$('#z').onclick=()=>fachseite('deutsch');app.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{S.hoeren=b.dataset.h=='1';merk();los(k,th)});app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>art(k,b.dataset.l))}

const kenn=a=>a.art=='satz'?'s:'+a.s:a.art=='dikt'?'d:'+a.s:a.art=='luecke'?'l:'+a.s:a.art=='blitz'?'b:'+a.wort:'t:'+a.wort+a.art;
/* 1 Ersatzteil */
function zTeil(){const n=A.wort.length,z=(t,k='')=>`${A.v}<span class="lk ${k}">${t}</span>${A.n}`;
$('#fr').textContent='Welches Teil passt?';$('#bu').innerHTML=werk(z('&nbsp;'),n+1);$('#me').innerHTML='<button class="tipp" id="ti">Tipp</button>';
$('#ti').onclick=()=>melde(TH[A.art][2]);
$('#un').innerHTML=`<div class="teile">${misch([A.t,A.falsch]).map(t=>`<button data-o="${t}">${t}</button>`).join('')}</div>`;
app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const g=b.dataset.o==A.t;$('#kz').innerHTML=z(A.t);if(!g){A.fehl++;tAch()}fertig(erkl(A),A.art)})}

/* 2 Groß oder klein */
function zSatz(){const w=A.s.split(' '),gross=x=>x[0]!=x[0].toLowerCase(),an=new Set;
$('#fr').textContent='Welche Wörter schreibst du groß?';$('#bu').innerHTML=`<div class="buehne satz">${w.map((x,i)=>`<button data-i="${i}" aria-pressed="false">${x.toLowerCase()}</button>`).join('')}</div>`;
$('#un').innerHTML='<button class="haupt" id="pr">Prüfen</button>';melde('Tippe alle großen Wörter an.');
const kn=[...app.querySelectorAll('[data-i]')],zeig=()=>kn.forEach((b,i)=>{const g=an.has(i);b.className=g?'an':'';b.setAttribute('aria-pressed',g);const t=w[i].toLowerCase();b.textContent=g?t[0].toUpperCase()+t.slice(1):t});
kn.forEach((b,i)=>b.onclick=()=>{if(A.fertig)return;an.has(i)?an.delete(i):an.add(i);zeig()});
const nackt=x=>x.replace(/[.,!?]/g,'');
$('#pr').onclick=()=>{const fehlt=w.map((x,i)=>gross(x)&&!an.has(i)?i:-1).filter(i=>i>=0),viel=[...an].filter(i=>!gross(w[i]));
 if(fehlt.length+viel.length&&A.vers<1){const v=viel.length?`${nackt(w[viel[0]])} schreibst du klein. Passt der, die oder das davor?`:'',f=fehlt.includes(0)?'Denk an den Satzanfang.':fehlt.length?`${fehlt.length==1?'Ein Wort fehlt':fehlt.length+' Wörter fehlen'} noch. Wo passt der, die oder das davor?`:'';return falsch(v||f)}
 const ok=!(fehlt.length+viel.length);if(!ok){A.fehl++;tAch()}
 kn.forEach((b,i)=>{b.textContent=w[i];b.className=fehlt.includes(i)||viel.includes(i)?'f':gross(w[i])?'r':''});
 fertig(ok?'Satzanfang und Namenwörter schreibst du groß.':fehlt.length?(fehlt[0]==0?'Am Satzanfang schreibst du immer groß.':`${nackt(w[fehlt[0]])} ist ein Namenwort.`):`${nackt(w[viel[0]])} ist kein Namenwort.`,'satz')}}

/* 3 Blitzwörter und Lernwörter */
const REIHEN=['qwertzuiopü','asdfghjklöä','yxcvbnmß'];
// Buchstabentasten in #un: auf(taste) bekommt Buchstabe, Leerzeichen, ⌫ oder OK; vor() läuft vor jeder Taste
function tast(auf,vor){let gr=false;
const tb=()=>{$('#un').innerHTML=`<div class="tb">${REIHEN.map((r,i)=>`<div>${i==2?`<button class="b ${gr?'an':''}" data-t="⇧" aria-label="Großbuchstabe" aria-pressed="${gr}">⇧</button>`:''}${[...r].map(c=>{const z=gr&&c!='ß'?c.toUpperCase():c;return`<button data-t="${z}">${z}</button>`}).join('')}${i==2?'<button class="b" data-t="⌫" aria-label="Löschen">⌫</button>':''}</div>`).join('')}<div><button class="leer" data-t=" ">Leerzeichen</button><button class="ok" data-t="OK">OK</button></div></div>`};
const druck=t=>{if(A.fertig)return;vor();if(t=='⇧'){gr=!gr;return tb()}if(gr&&t!='⌫'&&t!='OK'){gr=false;tb()}auf(t)};
$('#un').onclick=e=>{const b=e.target.closest('[data-t]');if(b)druck(b.dataset.t)};
document.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.key=='Enter'?'OK':e.key=='Backspace'?'⌫':/^[a-zäöüß ]$/i.test(e.key)?e.key:'';if(t){e.preventDefault();druck(t)}};tb()}
const uhrH=ms=>{$('#uh').innerHTML=`<div class="uhr"><i style="animation-duration:${ms}ms"></i></div>`;$('#uh').style.cssText='width:100%;display:grid;justify-items:center'};
function zBlitz(){const W=A.wort,V=A.vor||'',kat=R.k=='eigen'?'eigen':'blitz',sag=()=>sprich(V?V+' '+W:W);A.txt='';A.zeigt=false;
// Diktat: das Wort nur vorlesen, nie zeigen. Ohne Stimme bleibt nur das Zeigen
const hb=hoerbar(V?V+' '+W:W,stimme),diktat=S.hoeren&&hb;
$('#bu').innerHTML=werk('',Math.max(W.length+1,8));
const feld=()=>{$('#kz').innerHTML=h(A.txt)+'<span class="c"></span>'};
const knoepfe=()=>{$('#me').className='meld';$('#me').innerHTML=`<div class="kn">${diktat?'':'<button class="klein" id="nz">Noch mal zeigen</button>'}${hb?`<button class="klein" id="nh">${diktat?'Noch mal anhören':'Anhören'}</button>`:''}</div>`;if(!diktat)$('#nz').onclick=blitz;if(hb)$('#nh').onclick=sag};
const schreib=()=>{clearTimeout(uhr);A.zeigt=false;$('#uh').innerHTML='';$('#fr').textContent=diktat?V?`Schreib das Wort. „${V}“ lässt du weg.`:'Schreib das Wort, das du hörst.':'Schreib das Wort.';feld()};
const blitz=()=>{clearTimeout(uhr);const ms=1700+W.length*170;A.zeigt=true;$('#fr').textContent='Schau genau hin!';$('#kz').textContent=W;uhrH(ms);uhr=setTimeout(schreib,ms)};
const auf=t=>{if(t=='OK')return pruef();if(t=='⌫')A.txt=A.txt.slice(0,-1);else if(A.txt.length<W.length+V.length+4)A.txt+=t;feld()};
const pruef=()=>{let t=A.txt.trim();if(V&&t.toLowerCase().startsWith(V.toLowerCase()+' '))t=t.slice(V.length+1).trim();if(!t)return;if(t==W){$('#kz').innerHTML=`<span class="r">${h(W)}</span>`;return fertig(A.fehl?'Jetzt stimmt es.':'Alles richtig geschrieben.',kat)}
 let a=0,b=0;while(a<t.length&&a<W.length&&t[a]==W[a])a++;while(b<t.length-a&&b<W.length-a&&t[t.length-1-b]==W[W.length-1-b])b++;
 const mitte=t.slice(a,t.length-b),marke=`<span class="r">${h(t.slice(0,a))}</span><span class="f">${h(mitte)||'_'}</span><span class="r">${h(t.slice(t.length-b))}</span>`;
 if(A.vers>=1){A.fehl++;tAch();$('#kz').innerHTML=`<span class="r">${h(W.slice(0,a))}</span><span class="f">${h(W.slice(a,W.length-b))||''}</span><span class="r">${h(W.slice(W.length-b))}</span>`;return fertig('So wird es geschrieben. Schau dir die rote Stelle an.',kat)}
 falsch(t.toLowerCase()==W.toLowerCase()?'Die Buchstaben stimmen. Achte auf Groß und Klein.':mitte?'Fast! Die rote Stelle stimmt noch nicht.':'Fast! An der roten Stelle fehlt etwas.');
 $('#kz').innerHTML=marke;A.txt='';$('#me').innerHTML=`<div>${h($('#me').textContent)}<div class="kn" style="margin-top:8px">${diktat?'<button class="klein" id="nh">Noch mal anhören</button>':'<button class="klein" id="nz">Noch mal zeigen</button>'}</div></div>`;if(diktat)$('#nh').onclick=sag;else $('#nz').onclick=()=>{knoepfe();blitz()}};
tast(auf,()=>{if(A.zeigt)schreib()});knoepfe();if(diktat){schreib();uhr=setTimeout(sag,250)}else blitz()}

/* 4 Satzdiktat: erst den ganzen Satz schreiben, dann nur die falschen Wörter verbessern */
const abst=(a,b)=>{let v=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(v[j]+1,n[j-1]+1,v[j-1]+(a[i-1]!=b[j-1]));v=n}return v[b.length]};
// ordnet jedem richtigen Wort das geschriebene zu, '' = fehlt
function zuord(z,t){const F=.6,k=(a,b)=>a==b?0:.1+.9*abst(a,b)/Math.max(a.length,b.length),D=[...Array(z.length+1)].map((_,i)=>[...Array(t.length+1)].map((_,j)=>(i+j)*F));
for(let i=1;i<=z.length;i++)for(let j=1;j<=t.length;j++)D[i][j]=Math.min(D[i-1][j]+F,D[i][j-1]+F,D[i-1][j-1]+k(z[i-1],t[j-1]));
const o=Array(z.length).fill('');let i=z.length,j=t.length;while(i&&j){if(Math.abs(D[i][j]-D[i-1][j]-F)<1e-9)i--;else if(Math.abs(D[i][j]-D[i-1][j-1]-k(z[i-1],t[j-1]))<1e-9)o[--i]=t[--j];else j--}return o}
function zDikt(){const Z=A.s.slice(0,-1),P=A.s.slice(-1),hoer=S.hoeren&&hoerbar(A.s,stimme),sag=()=>sprich(A.s,.65);A.txt='';A.zeigt=false;A.slots=null;
$('#bu').innerHTML=werk('',8).replace('class="kz"','class="kz satzk"').replace(/style="font-size[^"]*"/,'');
const c='<span class="c"></span>',feld=()=>{$('#kz').innerHTML=A.slots?A.slots.map((x,i)=>i==A.akt?`<span class="jz">${h(A.txt)}${c}</span>`:`<span class="${x.ok?'r':'f'}">${h(x.ok||x.zu?x.z:x.t||'_')}</span>`).join(' ')+P:h(A.txt)+c+`<span class="leise">${P}</span>`};
const kn=t=>{$('#me').innerHTML=`<div>${t?h(t):''}<div class="kn" ${t?'style="margin-top:8px"':''}><button class="klein" id="nn">${hoer?'Noch mal anhören':'Noch mal zeigen'}</button></div></div>`;$('#nn').onclick=hoer?sag:blitz};
const schreib=()=>{clearTimeout(uhr);A.zeigt=false;$('#uh').innerHTML='';$('#fr').textContent=A.slots?'Schreib das Wort im Kästchen neu.':hoer?'Schreib den Satz, den du hörst.':'Schreib den Satz.';feld()};
const blitz=()=>{clearTimeout(uhr);const ms=2500+Z.length*130;A.zeigt=true;$('#fr').textContent='Lies und merk dir den Satz!';$('#kz').textContent=A.s;uhrH(ms);uhr=setTimeout(schreib,ms)};
const naechst=()=>{A.txt='';A.akt=A.slots.findIndex(x=>!x.ok&&!x.zu);if(A.akt<0){const f=A.slots.some(x=>x.zu);feld();return fertig(f?'So wird der Satz geschrieben. Schau dir die roten Wörter an.':'Jetzt stimmt der ganze Satz.','dikt')}schreib()};
const auf=t=>{if(t=='⌫'){A.txt=A.txt.slice(0,-1);return feld()}
 if(t!='OK'){if(A.slots?t!=' '&&A.txt.length<18:A.txt.length<Z.length+12&&!(t==' '&&(!A.txt||A.txt.endsWith(' '))))A.txt+=t;return feld()}
 const x=A.txt.trim();if(!x)return;
 if(A.slots){const q=A.slots[A.akt];if(x==q.z){q.ok=true;kn(`${q.z} stimmt.`)}else{q.zu=true;A.fehl++;tAch();kn(`Richtig ist: ${q.z}`)}return naechst()}
 if(x==Z){$('#kz').innerHTML=`<span class="r">${h(A.s)}</span>`;return fertig('Der ganze Satz stimmt.','dikt')}
 const z=Z.split(' '),g=x.split(' '),o=zuord(z,g);A.slots=z.map((w,i)=>({z:w,t:o[i],ok:o[i]==w}));if(A.slots.every(q=>q.ok))A.slots[0].ok=false;const n=A.slots.filter(q=>!q.ok).length;
 falsch(g.join('')==z.join('')?'Die Buchstaben stimmen. Achte auf die Lücken zwischen den Wörtern.':x.toLowerCase()==Z.toLowerCase()?'Die Buchstaben stimmen. Achte auf Groß und Klein.':n==1?'Fast! Ein Wort stimmt noch nicht.':`${n} Wörter stimmen noch nicht.`);kn($('#me').textContent);naechst()};
tast(auf,()=>{if(A.zeigt)schreib()});kn('');if(hoer){schreib();uhr=setTimeout(sag,250)}else blitz()}

/* 5 Wo gehört die Lücke hin? Erst das zu lange Wort finden, dann trennen */
function zLuecke(){const w=A.s.split(' '),q=w.findIndex(x=>x.includes('_')),[a,b]=w[q].replace(/[.?!]$/,'').split('_'),kl=(a+b);
const auf=(ok)=>{$('#bu').innerHTML=`<div class="buehne satz">${w.flatMap((x,i)=>i==q?x.split('_').map(y=>`<button class="${ok?'r':'f'}">${y}</button>`):[`<button>${x}</button>`]).join('')}</div>`};
$('#fr').textContent='Zwei Wörter kleben zusammen. Tippe sie an!';
$('#bu').innerHTML=`<div class="buehne satz">${w.map((x,i)=>`<button data-i="${i}">${x.replace('_','')}</button>`).join('')}</div>`;melde('Lies jedes Wort einzeln.');
const trenn=()=>{A.vers=0;$('#fr').textContent='Wo fängt das zweite Wort an? Tippe auf den Buchstaben!';app.querySelectorAll('[data-i]').forEach((k,i)=>{k.className=i==q?'an':'';k.disabled=true});
 $('#un').innerHTML=`<div class="bst">${[...kl].map((c,i)=>`<button data-q="${i}">${c}</button>`).join('')}</div>`;
 app.querySelectorAll('[data-q]').forEach(k=>k.onclick=()=>{if(+k.dataset.q!=a.length){if(A.vers<1){k.classList.add('f');return falsch('Sprich es langsam. Welches Wort hörst du zuerst?')}A.fehl++;tAch();auf(false);return fertig(`Es sind zwei Wörter: „${a}“ und „${b}“.`,'luecke')}
  auf(true);fertig(`„${a}“ und „${b}“ sind zwei Wörter.`,'luecke')})};
app.querySelectorAll('[data-i]').forEach(k=>k.onclick=()=>{if(+k.dataset.i==q){melde('Gefunden! Jetzt trenn die beiden.');return trenn()}if(A.vers<1){k.className='f';return falsch('Das ist nur ein Wort. Welches ist zu lang?')}A.fehl++;tAch();melde(`„${kl}“ klebt zusammen.`,'ach');trenn()})}

const lies=t=>[...new Set(t.normalize('NFC').split(/[\n,;]+/).map(w=>w.replace(/[^a-zäöüß ]/gi,'').replace(/ +/g,' ').trim()).filter(w=>w&&w.length<=24))].slice(0,100);
function fertig(t,kat){geschafft(t+(A.fehl&&!A.wdh?' Das kommt gleich noch einmal.':''),kat)}
fachNeu('deutsch',{titel:'Deutsch',name:'Wortwerkstatt',unter:'Rechtschreibung und Lernwörter',leer:{ub:[],eigen:[],hoeren:false,dan:{},dlisten:[]},
symbol:'<svg viewBox="0 0 180 180" aria-hidden="true"><path d="M0 0H180V180H0Z" fill="#1f8a5f"/><path d="M0 132H180V180H0Z" fill="#0b6650"/><rect x="14" y="22" width="152" height="62" rx="12" fill="#fff" stroke="#1d2a3a" stroke-width="5"/><path d="M17 34q0-9 9-9h6v56h-6q-9 0-9-9z" fill="#1450a3"/><text x="98" y="70" font-size="47" font-weight="800" text-anchor="middle" fill="#1d2a3a">Abc</text><g transform="translate(28 94) scale(1.55)"><path d="M8 30V20Q9 15 16 14L24 5Q26 3 30 3H48Q52 3 55 6L62 15 70 17Q74 18 74 23V30Z" fill="#ffc72e"/><path d="M25 14L30 7H39V14ZM42 14V7H48L55 14Z" fill="#d9f1ff"/><circle cx="20" cy="31" r="7" fill="#20262e"/><circle cx="60" cy="31" r="7" fill="#20262e"/><circle cx="20" cy="31" r="3" fill="#cfd8e0"/><circle cx="60" cy="31" r="3" fill="#cfd8e0"/></g></svg>',
szene,wert:k=>({eigen:4,dikt:6})[k]||2,
spiele(){const L=listenAn(),e=new Set(L.flatMap(x=>x.w)).size;return{eigen:['Meine Lernwörter',e?`${wz(e)}: ${h(L.map(x=>x.n).join(', '))}`:'Hier kommen deine Wörter aus der Schule hin.',bild.eigen,!e],teil:['Ersatzteil gesucht','Welcher Buchstabe fehlt im Wort?',bild.teil],satz:['Groß oder klein?','Finde die Wörter, die groß sein müssen.',bild.satz],luecke:['Wo gehört die Lücke hin?','Trenne Wörter, die zusammenkleben.',bild.luecke],dikt:['Satzdiktat','Einen ganzen Satz hören und schreiben.',bild.dikt],blitz:['Blitzwörter','Merken, dann selbst schreiben.',bild.blitz]}},
oeffne:s=>s=='teil'?themen():s=='satz'||s=='luecke'?los(s):s=='eigen'&&!listenAn().length?eltern(true):art(s),
// bis zu drei Wörter, die zuletzt falsch waren, kommen in jeder Runde wieder dran
aufgaben(k,thema){const vor=k=='teil'?(thema?TH[thema][4]:ALLE):k=='satz'?SAETZE.map(s=>({art:'satz',s})):k=='dikt'?DIKTAT.map(s=>({art:'dikt',s})):k=='luecke'?KLEBT.map(s=>({art:'luecke',s})):k=='eigen'?eigenW(thema).map(wortA):BLITZ.map(wort=>({art:'blitz',wort}));const max=k=='dikt'?4:RUNDE;
const alt=misch(vor.filter(a=>S.ub.includes(kenn(a)))).slice(0,k=='dikt'?1:3),neu=misch(vor.filter(a=>!alt.includes(a))),l=[],da=new Set;
for(const a of [...alt,...neu]){const w=a.wort||a.s;if(da.has(w))continue;da.add(w);l.push(a);if(l.length==max)break}return misch(l)},
zeige:()=>(A.art=='dikt'?zDikt:A.art=='luecke'?zLuecke:A.art=='satz'?zSatz:A.art=='blitz'?zBlitz:zTeil)(),
nach(gut){const k=kenn(A);S.ub=S.ub.filter(x=>x!=k);if(!gut)S.ub=[...S.ub,k].slice(-60)},
weg(){clearTimeout(uhr);stumm()},
// alles, was fest eingebaut vorgelesen wird: Vorlage für die Aufnahmen (werkzeug/toene.py)
toene:()=>['de',[...new Set([...[...BLITZ.map(wort=>({wort})),...Object.values(LW).flatMap(x=>x[1]).map(wortA)].map(a=>(a.vor?a.vor+' ':'')+a.wort),...DIKTAT,'Hallo! Das Vorlesen funktioniert.'])]],
eigeneT:()=>['de',S.dlisten.flatMap(x=>x.w).map(w=>{const a=wortA(w);return(a.vor?a.vor+' ':'')+a.wort})],
vorlesen(){suchS();return['Hallo! Das Vorlesen funktioniert.',stimme]},
stand:()=>[['',[...Object.entries(TH).map(([k,t])=>[k,t[0]]),['satz','Groß- und Kleinschreibung'],['luecke','Wortgrenzen'],['dikt','Satzdiktat'],['blitz','Blitzwörter'],['eigen','Eigene Lernwörter']]]],
eltern(){const u=[...new Set(S.ub.filter(x=>'bt'.includes(x[0])).map(x=>x[0]=='b'?x.slice(2):(ALLE.find(a=>kenn(a)==x)||{}).wort).filter(Boolean))].slice(-24);umzug();return`<h2>Deutsch: Wortlisten</h2><p class="leise" style="margin-bottom:8px">Geübt werden nur die Listen, die an sind. Tippe eine Liste an, um sie umzuschalten. In eigenen Listen steht ein Wort je Zeile oder mit Komma getrennt. Geschrieben wird nur das Wort, „der“, „die“, „das“ und „sich“ davor werden mit vorgelesen.</p><div class="kasten" style="margin:0" id="dl"></div>${u.length?`<h2>Diese Wörter sitzen noch nicht</h2><div class="kasten" style="margin:0">${u.map(h).join(', ')}</div>`:''}`},
elternBind(){listen(LO)},
hilfe:'Zu jeder Lösung steht die passende Strategie: verlängern, ableiten, auf kurz und lang hören oder merken. Falsche Wörter kommen am Ende der Runde und in späteren Runden wieder. Im Satzdiktat schreibt das Kind den ganzen Satz und verbessert danach nur die falschen Wörter. Je richtiger Aufgabe gibt es zwei Sterne, bei den Lernwörtern vier und je Satz im Diktat sechs.',
pruef:{ALLE,erkl,SAETZE,DIKTAT,KLEBT,LW,zuord}})}
