/* Fach Mathe: Nachbarzahlen, Blitz-Nachbarn und Blitz-Abstand bis 20, Zehnerübergang, Zahlen schätzen */
'use strict';{
const hausS=(w,d)=>`<svg viewBox="0 0 110 124" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M78 14h12v26H78z" fill="#7b5146"/><path d="M8 46H102V124H8Z" fill="${w}"/><path d="M0 50L55 6 110 50Z" fill="${d}"/><path d="M46 88h18v36H46z" fill="#6a4532"/><circle cx="60" cy="107" r="1.800" fill="#ffc72e"/><path d="M16 88h20v18H16zM74 88h20v18H74z" fill="#d9f1ff" stroke="#fff" stroke-width="3"/></svg>`;
const hausK=(x,w,d,s=.62)=>`<g transform="translate(${x} ${112-124*s}) scale(${s})">${hausS(w,d).replace(/<svg[^>]*>|<\/svg>/g,'')}</g>`;
const baum=(x,s=1)=>`<g transform="translate(${x} 112) scale(${s})"><path d="M-3 0V-22H3V0Z" fill="#7b5146"/><circle cy="-32" r="17" fill="#3f9150"/></g>`;
const szene=()=>`<svg class="szene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g transform="translate(0 10)">${deko(S.strecke)[0]}</g><path d="M-300 90Q-150 60 0 96Q90 60 200 92T400 80Q550 60 700 96V150H-300Z" fill="var(--hueg)"/><path d="M-300 110H700V160H-300Z" fill="var(--gras)"/>${hausK(-80,'#a9d8d2','#2f6f7a')}${baum(-105,1.1)}${baum(414)}${hausK(432,'#f7dd8a','#8a4b2a')}${hausK(14,'#f2b8a0','#b5402f')}${baum(100)}${hausK(120,'#f7dd8a','#8a4b2a')}${hausK(200,'#a9d8d2','#2f6f7a')}${baum(290,1.15)}${hausK(318,'#d9c3ec','#6a4a96')}<path d="M-300 114H700V144H-300Z" fill="var(--str)"/><path d="M-300 129H700" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/><g transform="translate(150 98)">${autoG(S.auto)}</g>${kzSvg(270,119,meinKz())}</svg>`;

/* ---------- Aufgaben ---------- */
function mNachbar(){const R=S.bereich,art=R==20?'eins':R==100?aus(['eins','eins','zehn']):aus(['eins','eins','zehn','hundert']);let n;
 if(art=='eins'){n=zuf(1,R-1);if(R>20&&Math.random()<.6){n=zuf(1,R/10-1)*10-zuf(0,1);if(R==1000&&Math.random()<.4)n=zuf(1,9)*100-zuf(0,1)}return{art,n,u:1,l:n-1,r:n+1}}
 const u=art=='zehn'?10:100;do n=zuf(u==10&&R==100?1:u==10?101:1,R-1);while(n%u==0);const l=Math.floor(n/u)*u;return{art,n,u,l,r:l+u}}
function mZehner(){const R=S.bereich,plus=Math.random()<.5,u=R==1000&&Math.random()<.5?10:1;let a,b;
 for(;;){b=zuf(3,9);a=R==20?(plus?zuf(2,9):zuf(11,17)):R==100||u==10?(plus?zuf(12,89):zuf(21,98)):(plus?zuf(101,989):zuf(111,998));const e=a%10;if(e&&(plus?e+b>10:b>e))break}
 a*=u;b*=u;const z=10*u,stop=plus?Math.ceil(a/z)*z:Math.floor(a/z)*z,s1=Math.abs(stop-a);return{art:plus?'plus':'minus',a,b,u,stop,s1,s2:b-s1,e:plus?a+b:a-b}}
function mStrich(){const R=S.bereich;let lo=0,hi=R;if(R==1000&&Math.random()<.5){lo=zuf(1,9)*100;hi=lo+100}const w=hi-lo;let n;do n=lo+(w==1000?zuf(1,99)*10:zuf(1,w-1));while(n==lo+w/2&&Math.random()<.7);return{art:'strich',n,lo,hi}}
/* Blitz-Nachbarn: immer 0 bis 20, ein Nachbar je Aufgabe. S.nbl[v14 oder n9] = {f: an wie vielen Tagen richtig und schnell, d: letzter solcher Tag}; ab NSITZT sitzt die Zahl.
   Langsam richtig nimmt eins weg, falsch setzt auf 0. Was noch nicht sitzt, kommt öfter dran */
const NSCHNELL=3000,NSITZT=2,NALLE=[...Array(20).keys()].flatMap(i=>['v'+(i+1),'n'+i]);
const nStand=(k,st=S.nbl)=>{const x=st[k];return!x?0:x.f>=NSITZT?2:1};
const nGew=(k,st=S.nbl)=>{const x=st[k];return!x?4:x.f>=NSITZT?1:x.f?3:6};
function mBlitz(da){const l=NALLE.filter(k=>!da.has(k));let z=Math.random()*l.reduce((s,k)=>s+nGew(k),0);const k=l.find(x=>(z-=nGew(x))<0)||l[0];da.add(k);
 const vor=k[0]=='v',n=+k.slice(1),soll=vor?n-1:n+1,geg=vor?n+1:n-1,ok=x=>x>=0&&x<=20,rest=misch([n-2,n+2,n-3,n+3].filter(ok));
 return{art:'nb',k,n,vor,soll,o:misch([soll,...(ok(geg)?[geg]:[]),...rest].slice(0,3))}}
function nMerk(k,gut,ms,st=S.nbl,grenze=NSCHNELL){if(ms>60000)return;const x=st[k]||{f:0,d:''};if(!gut)x.f=0;else if(ms>=grenze)x.f=Math.max(0,x.f-1);else if(x.d!=tagD()){x.f=Math.min(3,x.f+1);x.d=tagD()}st[k]=x}
/* Blitz-Abstand: wie weit von a bis b, Abstand 2 bis 10. S.nab['2-8'] wie S.nbl, dazu r = zuletzt schnell gelöste Richtung (1 = zurück); danach kommt die andere, so sitzt ein Paar erst in beiden. Drei Gruppen: bis 10, 10 bis 20, über die 10; die nächste kommt dazu, wenn die Hälfte der vorigen sitzt */
const ASCHNELL=4000,AGR=[[],[],[]];for(let a=1;a<=18;a++)for(let b=a+2;b<=Math.min(20,a+10);b++)AGR[b<=10?0:a>=10?1:2].push(a+'-'+b);
const aSitzt=l=>l.filter(k=>S.nab[k]?.f>=NSITZT).length,aDran=()=>AGR.filter((_,i)=>AGR.slice(0,i).every(l=>aSitzt(l)>=l.length/2)).flat();
// Zwischenhalt für die Erklärung: über 5, 10 oder 15
const aHalt=(a,b)=>a<10&&b>10?10:a<5&&b>5?5:a<15&&b>15&&a>=10?15:0;
function mAbstand(da){const l=aDran().filter(k=>!da.has(k));let z=Math.random()*l.reduce((s,k)=>s+nGew(k,S.nab),0);const k=l.find(x=>(z-=nGew(x,S.nab))<0)||l[0];da.add(k);
 const[a,b]=k.split('-').map(Number),soll=b-a,x=S.nab[k],rueck=x?.f?!x.r:Math.random()<.5;return{art:'ab',k,a,b,rueck,soll,o:misch([soll,...misch([soll-1,soll+1,aus([soll-2,soll+2])].filter(x=>x>0)).slice(0,2)])}}
const kenn=a=>[a.art,a.n,a.a,a.b,a.lo].join();

const bild={
nachbar:()=>`<svg viewBox="0 0 84 64" aria-hidden="true">${[[2,'#a9d8d2','#2f6f7a',30],[29,'#f2b8a0','#b5402f',22],[56,'#a9d8d2','#2f6f7a',30]].map(([x,w,d,y])=>`<path d="M${x+2} ${y+8}h22V54H${x+2}z" fill="${w}"/><path d="M${x-1} ${y+10}L${x+13} ${y-6} ${x+27} ${y+10}z" fill="${d}"/>`).join('')}<rect x="33" y="33" width="18" height="13" rx="3" fill="#1450a3"/><path d="M8 44h14M62 44h14" stroke="#1450a3" stroke-width="4" stroke-linecap="round"/><path d="M0 54h84v7H0z" fill="#3b434f"/></svg>`,
zehner:()=>`<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M6 40Q22 4 40 38Q58 10 78 38" fill="none" stroke="#1450a3" stroke-width="4" stroke-linecap="round"/><rect y="44" width="84" height="14" rx="4" fill="#3b434f"/><rect x="29" y="33" width="23" height="18" rx="4" fill="#1450a3" stroke="#fff" stroke-width="2"/><text x="40.500" y="46.500" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">10</text></svg>`,
nblitz:()=>`<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M4 26h26v28H4zM54 26h26v28H54z" fill="#a9d8d2"/><path d="M0 28L17 10 34 28zM50 28L67 10 84 28z" fill="#2f6f7a"/><path d="M0 54h84v7H0z" fill="#3b434f"/><path d="M47 4L29 34h12l-5 22 20-31H44z" fill="#ffc72e" stroke="#1d2a3a" stroke-width="2.500" stroke-linejoin="round"/></svg>`,
nabst:()=>`<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M14 38Q42 -8 70 38" fill="none" stroke="#1450a3" stroke-width="4" stroke-linecap="round"/><rect y="42" width="84" height="14" rx="4" fill="#3b434f"/>${[[14,2],[70,8]].map(([x,t])=>`<rect x="${x-11}" y="35" width="22" height="20" rx="5" fill="#1450a3" stroke="#fff" stroke-width="2"/><text x="${x}" y="50" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">${t}</text>`).join('')}<path d="M44 2L32 21h8l-3 14 13-20H42z" fill="#ffc72e" stroke="#1d2a3a" stroke-width="2" stroke-linejoin="round"/></svg>`,
strich:()=>`<svg viewBox="0 0 84 64" aria-hidden="true"><g transform="translate(16 11) scale(.7)">${autoG(S.auto)}</g><rect y="38" width="84" height="14" rx="4" fill="#3b434f"/><path d="M3 52v10M81 52v10M42 52v6" stroke="#1d2a3a" stroke-width="3"/></svg>`};
/* 1 Nachbarn */
function zNachbar(){const e=A.art=='eins',w=e?['#a9d8d2','#2f6f7a']:['#d9c3ec','#6a4a96'];
$('#fr').textContent=e?`Wer wohnt direkt neben der ${A.n}?`:A.art=='zehn'?`Zwischen welchen Zehnern wohnt die ${A.n}?`:`Zwischen welchen Hundertern wohnt die ${A.n}?`;
$('#bu').innerHTML=`<div class="buehne"><div class="haeuser"><button class="haus leer" data-i="0">${hausS(...w)}<span class="nr"></span></button><div class="haus">${hausS('#f2b8a0','#b5402f')}<span class="nr">${A.n}</span></div><button class="haus leer" data-i="1">${hausS(...w)}<span class="nr"></span></button></div></div>`;
A.f=[{soll:A.l,v:''},{soll:A.r,v:''}];A.akt=0;tasten();melde('Links wohnt die kleinere Zahl, rechts die größere.');
A.zeig=()=>app.querySelectorAll('.leer').forEach((h,i)=>{const f=A.f[i];h.className=`haus leer ${f.ok?'ok':''} ${!A.fertig&&A.akt==i?'akt':''}`;h.lastElementChild.textContent=f.v||'?';h.setAttribute('aria-label',(i?'rechter':'linker')+' Nachbar '+(f.v||'leer'))});
app.querySelectorAll('.leer').forEach((h,i)=>h.onclick=()=>{if(!A.f[i].ok&&!A.fertig){A.akt=i;A.zeig()}});
A.pruef=()=>{const s=A.f.map(f=>+f.v);A.f.forEach(f=>f.ok=+f.v==f.soll);const kat=e?'nachbar':'nzehner';
 if(A.f.every(f=>f.ok)){fertig(`Die ${A.n} wohnt zwischen ${A.l} und ${A.r}.`,kat);return A.zeig()}
 if(A.vers>=1){A.fehl++;A.f.forEach(f=>{f.v=''+f.soll;f.ok=true});fertig(`Schau: Die ${A.n} wohnt zwischen ${A.l} und ${A.r}.${A.wdh?'':' Die Aufgabe kommt noch einmal.'}`,kat);return A.zeig()}
 const i=A.f.findIndex(f=>!f.ok);let t;
 if(s[0]==A.r&&s[1]==A.l)t='Die Zahlen stimmen, aber sie sind vertauscht. Links wohnt die kleinere.';
 else if(e)t=i?`Rechts ist es genau eins mehr als ${A.n}.`:`Links ist es genau eins weniger als ${A.n}.`;
 else if(s[i]%A.u)t=A.u==10?'Ein Zehner hat hinten eine 0.':'Ein Hunderter hat hinten zwei Nullen.';
 else t=`${i?'Fahr von der '+A.n+' vorwärts':'Fahr von der '+A.n+' rückwärts'}, bis hinten ${A.u==10?'eine 0 steht':'zwei Nullen stehen'}. Wo hältst du?`;
 falsch(t);A.f.forEach(f=>{if(!f.ok)f.v=''});A.akt=i;A.zeig()};A.zeig()}

/* 1b Blitz-Nachbarn: antippen statt eintippen, die Zeit wird still gemessen */
function zBlitz(){const{n,vor,soll}=A,geg=vor?n+1:n-1,haus=(i,t,c)=>`<div class="haus ${c}" data-h="${i}">${hausS(...(i==1?['#f2b8a0','#b5402f']:['#a9d8d2','#2f6f7a']))}<span class="nr">${t}</span></div>`;
$('#fr').textContent=vor?`Was kommt direkt vor der ${n}?`:`Was kommt direkt nach der ${n}?`;
$('#bu').innerHTML=`<div class="buehne"><div class="haeuser">${haus(0,vor?'?':'',vor?'leer akt':'still')}${haus(1,n,'')}${haus(2,vor?'':'?',vor?'still':'leer akt')}<div class="nauto">${autoS(S.auto)}</div></div></div>`;
$('#un').innerHTML=`<div class="tasten nwahl">${A.o.map(x=>`<button data-z="${x}">${x}</button>`).join('')}</div>`;const t0=performance.now();
app.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{if(A.fertig)return;const ms=performance.now()-t0,x=+b.dataset.z,gut=x==soll,flott=gut&&ms<NSCHNELL;if(!A.wdh)nMerk(A.k,gut,ms);if(!gut){A.fehl++;tAch()}
 const h=[...app.querySelectorAll('[data-h]')],z=vor?h[0]:h[2],g=vor?h[2]:h[0];z.className='haus leer ok';z.lastElementChild.textContent=soll;if(geg>=0&&geg<=20){g.className='haus';g.lastElementChild.textContent=geg}
 const au=$('.nauto');au.style.transitionDuration=flott?'.6s':'1.8s';au.style.transform=`translateX(${au.parentNode.clientWidth-au.offsetWidth-12}px)`;
 geschafft(`${flott?'Das war blitzschnell. ':''}${vor?'Vor':'Nach'} der ${n} kommt die ${soll}.${gut||A.wdh?'':' Die Aufgabe kommt noch einmal.'}`,'nblitz20')})}
/* Elternbereich: welche Nachbarn sitzen */
function nTafel(){if(!Object.keys(S.nbl).length)return'<div class="kasten" style="margin:0">Blitz-Nachbarn wurde noch nicht gespielt.</div>';
 const T=['noch nicht dran','übt noch','sitzt'],Z=['','·','✓'],reihe=(t,p)=>`<p style="font-weight:700;margin:4px 0 8px">${t}</p><div class="ntafel">${NALLE.filter(k=>k[0]==p).map(k=>{const s=nStand(k);return`<span class="n${s}" aria-label="${k.slice(1)}: ${T[s]}">${k.slice(1)}<i>${Z[s]}</i></span>`}).join('')}</div>`;
 return`<div class="kasten" style="margin:0" id="nt">${reihe('Was kommt davor?','v')}${reihe('Was kommt danach?','n')}<p class="leise">${NALLE.filter(k=>nStand(k)==2).length} von ${NALLE.length} sitzen. ✓ sitzt: an ${NSITZT} Tagen richtig und in unter ${NSCHNELL/1000} Sekunden. · übt noch. Ohne Zeichen: noch nicht dran.</p></div>`}

function aTafel(){if(!Object.keys(S.nab).length)return'<div class="kasten" style="margin:0">Blitz-Abstand wurde noch nicht gespielt.</div>';
 const w=AGR.flat().filter(k=>nStand(k,S.nab)==1),d=aDran();return`<div class="kasten" style="margin:0" id="at">${['Zahlen bis 10','Zahlen von 10 bis 20','Über die 10'].map((t,i)=>`<div class="bal"><span>${t}</span><span>${d.includes(AGR[i][0])||aSitzt(AGR[i])?`${aSitzt(AGR[i])} von ${AGR[i].length} sitzen`:'kommt später'}</span></div>`).join('')}<p class="leise" style="margin-top:8px">${w.length?`Übt noch: ${w.slice(0,12).map(k=>k.replace('-',' bis ')).join(', ')}${w.length>12?` und ${w.length-12} weitere`:''}. `:''}Sitzt heißt: an ${NSITZT} Tagen richtig und in unter ${ASCHNELL/1000} Sekunden, einmal vor und einmal zurück. Die nächste Gruppe kommt dazu, wenn die Hälfte der vorigen sitzt.</p></div>`}

/* Straße als Zahlenstrahl */
const X0=26,XW=348;let lo,hi;const xv=v=>X0+XW*(v-lo)/(hi-lo);
function strasse(marken,innen=''){return`<div class="buehne"><svg id="sv" viewBox="0 0 400 156">${deko(S.strecke)[0]}<path d="M0 84Q100 58 210 80T400 72V156H0Z" fill="var(--hueg)"/><path d="M0 122H400V156H0Z" fill="var(--bod)"/><g transform="translate(0 8)">${deko(S.strecke)[1]}</g><path d="M0 96H400V122H0Z" fill="var(--str)"/><path d="M0 109H400" stroke="#fff" stroke-width="2.500" stroke-dasharray="12 10"/>${marken}<g id="bo"></g>${innen}<g id="au" class="fahr" style="transition-duration:${tempo()}"><g id="ri" transform="translate(-27 78) scale(.675)">${autoG(S.auto)}</g><g id="bl"></g></g></svg></div>`}
const marke=(v,h)=>`<path d="M${xv(v)} 122v${h}" stroke="#1d2a3a" stroke-width="${h>7?3:2}"/>`;
// ein Strich je Zahl (Schritt u), Fünfer und Zehner länger und dicker; kurz(v) = dort steht eine Zahl darunter
const strahl=(u,kurz=()=>false)=>{let m='';for(let v=lo;v<=hi;v+=u){const f=!(v%(5*u));m+=`<path class="sk" d="M${xv(v)} 121V${kurz(v)?133:f?145:132}" stroke="#1d2a3a" stroke-width="${f?5:2.5}"/>`}return m};
const label=(v,x=xv(v))=>`<text x="${x}" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#1d2a3a">${v}</text>`;
const schild=v=>`<rect x="${xv(v)-22}" y="133" width="44" height="22" rx="6" fill="#1450a3"/><text x="${xv(v)}" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${v}</text>`;
const hin=(v,b)=>{$('#au').style.transform=`translate(${xv(v)}px,0px)`;$('#bl').innerHTML=b?`<rect x="-23" y="46" width="46" height="26" rx="8" fill="#fff" stroke="#1450a3" stroke-width="2.500"/><text y="65.500" text-anchor="middle" font-size="18" font-weight="800" fill="#1450a3">${v}</text>`:''};
const bogen=(a,b,t)=>{$('#bo').innerHTML+=`<path d="M${xv(a)} 74Q${(xv(a)+xv(b))/2} -18 ${xv(b)} 74" fill="none" stroke="var(--bog)" stroke-width="3.500" stroke-linecap="round"/><text x="${(xv(a)+xv(b))/2}" y="20" text-anchor="middle" font-size="18" font-weight="800" fill="var(--bog)">${t}</text>`};

/* 1c Blitz-Abstand: ein Strich je Zahl ist von Anfang an zu sehen (Vorgabe), nach der Antwort dazu der Weg über 5, 10 oder 15 */
function zAbstand(){const{a,b,soll,rueck}=A,von=rueck?b:a,bis=rueck?a:b;lo=b<=10?0:a>=10?10:0;hi=b<=10?10:20;const sch=v=>`<rect x="${xv(v)-15}" y="133" width="30" height="22" rx="6" fill="#1450a3"/><text x="${xv(v)}" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${v}</text>`;
$('#fr').textContent=`Wie weit ist es von der ${von} ${rueck?'zurück ':''}bis zur ${bis}?`;$('#bu').innerHTML=strasse(strahl(1,v=>v==a||v==b)+sch(a)+sch(b)+'<g id="ma"></g>');if(rueck)$('#ri').setAttribute('transform','translate(27 78) scale(-.675 .675)');$('#au').style.transition='none';hin(von);
$('#un').innerHTML=`<div class="tasten nwahl">${A.o.map(x=>`<button data-z="${x}">${x}</button>`).join('')}</div>`;const t0=performance.now();
app.querySelectorAll('[data-z]').forEach(k=>k.onclick=()=>{if(A.fertig)return;const ms=performance.now()-t0,gut=+k.dataset.z==soll,flott=gut&&ms<ASCHNELL;if(!A.wdh){nMerk(A.k,gut,ms,S.nab,ASCHNELL);if(flott)S.nab[A.k].r=rueck?1:0}if(!gut){A.fehl++;tAch()}
 const h=aHalt(a,b);if(h){bogen(a,h,h-a);bogen(h,b,b-h);$('#ma').innerHTML=sch(h).replace('#1450a3','#4b5b6e')}else bogen(a,b,soll);
 $('#au').style.transition=`transform ${flott?.6:1.8}s`;hin(bis);
 geschafft(`${flott?'Das war blitzschnell. ':''}Von ${von} ${rueck?'zurück ':''}bis ${bis} sind es ${soll}${h?`: ${Math.abs(h-von)} bis zur ${h}, dann noch ${Math.abs(bis-h)}`:''}.${gut||A.wdh?'':' Die Aufgabe kommt noch einmal.'}`,'nabst20')})}

/* 2 Zehnerübergang: erst in Schritten, nach drei fehlerfreien Aufgaben direkt; bei Fehlern wieder in Schritten */
function zZehner(){const m=A.art=='minus',o=m?'−':'+',hk=A.art+S.bereich+(A.u>1?'z':''),name=A.u==10?'Hunderter':'Zehner',bs=A.u==10?'zum Hunderter':'zum Zehner';lo=A.stop-10*A.u;hi=A.stop+10*A.u;A.hilf=A.wdh||(S.hilfe[hk]||0)<3;
const mk=strahl(A.u,v=>v%(10*A.u)==0);
$('#bu').innerHTML=`<div class="rechnung" id="re"></div>`+strasse(mk+label(lo,Math.max(xv(lo),20))+schild(A.stop)+label(hi,Math.min(xv(hi),380)));
if(m)$('#ri').setAttribute('transform','translate(27 78) scale(-.675 .675)');hin(A.a,true);tasten();
const kat=A.art;
const stell=(frage,soll)=>{$('#fr').textContent=frage;A.f=[{soll,v:''}];A.akt=0;A.vers=0;A.zeig()};
A.zeig=()=>{const l=`<span class="luecke">${A.f[0].v||'&nbsp;'}</span>`,s=A.schritt;$('#re').innerHTML=A.fertig?`${A.a} ${o} ${A.b} = ${A.e}`:!A.hilf||s==0?`${A.a} ${o} ${A.b} = ${A.hilf?'?':l}`:s==1?`${A.a} ${o} ${l} = ${A.stop}`:s==2?`${A.b} = ${A.s1} + ${l}`:`${A.stop} ${o} ${A.s2} = ${l}`};
const inSchritten=t=>{A.hilf=true;A.schritt=1;stell(`Wie weit ist es ${m?'zurück ':''}bis zur ${A.stop}?`,A.s1);melde(t||`Fahr zuerst bis ${bs}, der ${A.stop}.`,t?'ach':'')};
if(A.hilf)inSchritten();else{stell(m?'Fahr zurück! Wo kommst du an?':'Fahr los! Wo kommst du an?',A.e);melde('');$('#me').innerHTML='<button class="tipp" id="ti">Mit Zwischenstopp am '+name+'</button>';$('#ti').onclick=()=>{S.hilfe[hk]=2;merk();inSchritten()}}
const ziel=()=>{A.schritt=4;hin(A.e,true);const ok=!A.fehl;S.hilfe[hk]=ok?Math.min(3,(S.hilfe[hk]||0)+1):Math.min(2,S.hilfe[hk]||0);
 fertig(`${A.a} ${o} ${A.s1} = ${A.stop}, dann ${A.stop} ${o} ${A.s2} = ${A.e}.`+(ok?'':A.wdh?'':' Die Aufgabe kommt noch einmal.'),kat);A.zeig()};
A.pruef=()=>{const v=+A.f[0].v,g=v==A.f[0].soll,s=A.schritt;
 if(!A.hilf){if(g){bogen(A.a,A.stop,o+A.s1);bogen(A.stop,A.e,o+A.s2);return ziel()}A.fehl++;tAch();return inSchritten(`Noch nicht ganz. Mach einen Zwischenstopp an der ${A.stop}.`)}
 const zeigen=!g&&A.vers>=1;
 if(!g&&!zeigen){falsch(s==1?`Zähle ${A.u==10?'in Zehnern ':''}die Striche vom Auto bis zum blauen Schild.`:s==2?`Du sollst ${A.b} fahren und bist schon ${A.s1} gefahren. Was fehlt noch?`:`Du stehst an der ${A.stop}. ${m?'Zieh':'Leg'} ${A.s2} ${m?'ab':'dazu'}.`);A.f[0].v='';return A.zeig()}
 if(zeigen)A.fehl++;const vor=zeigen?`Es sind ${A.f[0].soll}. `:'',art=zeigen?'ach':'gut';
 if(s==1){bogen(A.a,A.stop,o+A.s1);hin(A.stop,true);A.schritt=2;stell(`Wie viel von der ${A.b} ist noch übrig?`,A.s2);melde(vor+`Du bist an der ${A.stop}!`,art);if(g)ton([[523,0,.14]])}
 else if(s==2){A.schritt=3;stell(`Fahr die letzten ${A.s2}. Wo kommst du an?`,A.e);melde(vor+`${A.b} sind ${A.s1} und ${A.s2}.`,art);if(g)ton([[659,0,.14]])}
 else{bogen(A.stop,A.e,o+A.s2);ziel()}}}

/* 3 Schätzen auf der Straße */
function zStrich(){lo=A.lo;hi=A.hi;A.f=null;const w=hi-lo,tol=w*.05;let pos=null,mitte=false;
$('#fr').textContent=`Parke das Auto bei der ${A.n}.`;
$('#bu').innerHTML=strasse(marke(lo,11)+marke(hi,11)+label(lo,Math.max(xv(lo),20))+label(hi,Math.min(xv(hi),376)),'<g id="mi"></g><g id="fl"></g>');
$('#un').innerHTML='<button class="haupt" id="pa" disabled>Hier parken</button>';melde('Tippe auf die Straße oder zieh das Auto.');
const sv=$('#sv');sv.style.touchAction='none';sv.tabIndex=0;sv.setAttribute('role','slider');sv.setAttribute('aria-label',`Straße von ${lo} bis ${hi}`);hin(lo);
const setz=p=>{if(A.fertig)return;pos=Math.max(lo,Math.min(hi,p));hin(pos);sv.setAttribute('aria-valuetext',Math.round((pos-lo)/w*100)+' Prozent der Strecke');$('#pa').disabled=false};
const vonE=e=>{const b=sv.getBoundingClientRect();setz(lo+((e.clientX-b.left)*400/b.width-X0)/XW*w)};
sv.onpointerdown=e=>{try{sv.setPointerCapture(e.pointerId)}catch(x){}vonE(e)};sv.onpointermove=e=>{if(e.buttons){$('#au').style.transition='none';vonE(e)}};sv.onpointerup=()=>{$('#au').style.transition=''};
sv.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();setz((pos??lo)+d*w/100)}};
$('#pa').onclick=()=>{const ab=Math.abs(pos-A.n),mi=lo+w/2;const flagge=()=>{$('#fl').innerHTML=`<path d="M${xv(A.n)} 122V34" stroke="#1c7a3f" stroke-width="3"/><rect x="${xv(A.n)-23}" y="14" width="46" height="26" rx="6" fill="#1c7a3f"/><text x="${xv(A.n)}" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${A.n}</text>`;$('#mi').innerHTML=marke(mi,11)+label(mi)};
 if(ab<=tol){flagge();return fertig(ab<=w*.02?'Perfekt eingeparkt!':`Ganz nah dran. Genau hier steht die ${A.n}.`,'strich')}
 if(A.vers>=1){flagge();hin(A.n);A.fehl++;return fertig(`Hier steht die ${A.n}.${A.wdh?'':' Die Aufgabe kommt noch einmal.'}`,'strich')}
 $('#mi').innerHTML=marke(mi,11)+label(mi);falsch(`Die ${A.n} liegt weiter ${pos>A.n?'links':'rechts'}. Die Mitte ist die ${mi}. Das hilft dir!`)}}

const WERT={20:1,100:2,1000:3},MACH={nachbar:mNachbar,zehner:mZehner,strich:mStrich},ZEIGE={nachbar:zNachbar,nblitz:zBlitz,nabst:zAbstand,zehner:zZehner,strich:zStrich};
// Alle Spiele; Eltern schalten sie einzeln aus (S.man, fehlender Eintrag = an)
const alle=()=>({nachbar:['Wer wohnt nebenan?','Finde die Nachbarn der Zahl.',bild.nachbar()],nblitz:['Blitz-Nachbarn','Was kommt davor, was danach? Zahlen bis 20.',bild.nblitz()],nabst:['Blitz-Abstand','Wie weit ist es, vor und zurück? Bis 20.',bild.nabst()],zehner:[S.bereich==1000?'Über Zehner und Hunderter':'Über den Zehner','Fahr erst zum Zehner, dann den Rest.',bild.zehner()],strich:['Wo parkt das Auto?','Schätze, wo die Zahl auf der Straße liegt.',bild.strich()]});
function fertig(t,kat){geschafft(t,kat+S.bereich)}
fachNeu('mathe',{titel:'Mathe',name:'Zahlenstraße',unter:'Nachbarzahlen und Zehnerübergang',leer:{bereich:100,hilfe:{},man:{},nbl:{},nab:{}},
symbol:'<svg viewBox="0 0 180 180" aria-hidden="true"><path d="M0 0H180V180H0Z" fill="#bfe3f7"/><path d="M0 104Q60 78 110 98T180 90V180H0Z" fill="#6fb65a"/><path d="M0 118H180V164H0Z" fill="#3b434f"/><rect x="50" y="16" width="80" height="48" rx="12" fill="#1450a3" stroke="#fff" stroke-width="5"/><text x="90" y="53" font-size="37" font-weight="800" fill="#fff" text-anchor="middle">10</text><g transform="translate(20 72) scale(1.75)"><path d="M8 30V20Q9 15 16 14L24 5Q26 3 30 3H48Q52 3 55 6L62 15 70 17Q74 18 74 23V30Z" fill="#d8352a"/><path d="M25 14L30 7H39V14ZM42 14V7H48L55 14Z" fill="#d9f1ff"/><circle cx="20" cy="31" r="7" fill="#20262e"/><circle cx="60" cy="31" r="7" fill="#20262e"/><circle cx="20" cy="31" r="3" fill="#cfd8e0"/><circle cx="60" cy="31" r="3" fill="#cfd8e0"/></g></svg>',
szene,wert:k=>['strich','nblitz','nabst'].includes(k)?1:WERT[S.bereich],
wahl:()=>`<div class="wahl" role="group" aria-label="Zahlen bis">${[20,100,1000].map(b=>`<button data-b="${b}" aria-pressed="${b==S.bereich}" aria-label="bis ${b}, ${stn(WERT[b])} je Aufgabe">bis ${b}<span class="ws">${STERN.repeat(WERT[b])}</span></button>`).join('')}</div>`,
wahlBind(){app.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{S.bereich=+b.dataset.b;merk();fachseite('mathe')})},
spiele:()=>Object.fromEntries(Object.entries(alle()).filter(([k])=>S.man[k]??1)),
aufgaben(k){const l=[],da=new Set;if(k=='nblitz'||k=='nabst')return[...Array(RUNDE)].map(()=>(k=='nabst'?mAbstand:mBlitz)(da));while(l.length<RUNDE){const a=MACH[k]();if(da.has(kenn(a)))continue;da.add(kenn(a));l.push(a)}return l},
zeige:()=>ZEIGE[R.k](),
stand:()=>[20,100,1000].map(b=>[`Zahlen bis ${b}`,[['nachbar','Nachbarzahlen'],...(b==20?[['nblitz','Blitz-Nachbarn'],['nabst','Blitz-Abstand']]:[]),['nzehner','Nachbarzehner und -hunderter'],['plus','Plus über den Zehner'],['minus','Minus über den Zehner'],['strich','Zahlen auf der Straße schätzen']].map(([k,n])=>[k+b,n])]),
eltern:()=>`<h2>Mathe: Spiele</h2><p class="leise" style="margin-bottom:8px">Ausgeschaltete Spiele sind in Mathe nicht zu sehen. Sterne und Lernstand bleiben erhalten.</p><div class="kasten" style="margin:0" id="mm"></div><h2>Mathe: Nachbarzahlen bis 20</h2>${nTafel()}<h2>Mathe: Abstände bis 20</h2>${aTafel()}`,
elternBind(){listen({id:'mm',an:'man',fest:Object.entries(alle()).map(([k,x])=>[k,x[0],x[1]]),std:()=>1,mind:1,mindT:'Ein Spiel muss an bleiben.',nach:sternR})},
hilfe:'Blitz-Nachbarn und Blitz-Abstand üben immer die Zahlen bis 20 und messen still, wie schnell die Antwort kommt. Zahlen, die noch nicht sitzen, kommen öfter dran. Der Zehnerübergang läuft zuerst in drei Schritten: bis zum Zehner, Rest bestimmen, weiterfahren. Nach drei fehlerfreien Aufgaben fragt das Spiel direkt nach dem Ergebnis, nach einem Fehler wieder in Schritten. Je richtiger Aufgabe gibt es bis 20 einen Stern, bis 100 zwei und bis 1000 drei, beim Parken auf der Straße und bei den Blitz-Spielen immer einen.',
pruef:{AGR,aDran,aHalt,mBlitz,nMerk,nStand,NALLE,mNachbar,mZehner,mStrich}})}
