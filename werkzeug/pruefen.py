#!/usr/bin/env python3
"""Prüft die ganze App in Chrome: python3 werkzeug/pruefen.py [Bilderordner]
Spielt jedes Spiel jedes Fachs richtig und falsch durch, dazu Zeitlimit, Garage, Rennen, Elternbereich, Offline-Start und Updates."""
import functools,glob,http.server,json,os,re,shutil,subprocess,sys,tempfile,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B=sys.argv[1] if len(sys.argv)>1 else ''
SPRACHE=os.environ.get('SPRACHE','1')=='1' # 0 = beim Vorlesen nur das Nötigste, setzt fertig.py
T=tempfile.mkdtemp(); Z=T+'/zahlenstrasse'; schlecht=[]
def ok(name,b,mehr=''):
    print(('ok     ' if b else 'FEHLER ')+name,mehr if not b or mehr else ''); b or schlecht.append(name)
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        del self.headers['If-Modified-Since']; return super().send_head()
    def log_message(self,*a): pass
def an():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',8129),functools.partial(H,directory=T)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
def leg(quelle=None,ref=None):
    shutil.rmtree(Z,ignore_errors=True)
    if ref: os.makedirs(Z); subprocess.run(f'git -C {R} archive {ref} | tar x -C {Z}',shell=True,check=True)
    else: shutil.copytree(quelle or R,Z,ignore=shutil.ignore_patterns('.git'))
U='http://127.0.0.1:8129/zahlenstrasse/'
# löst eine Aufgabe; w = zuerst falsch. Neue Fächer: eigene Bedienung hier ergänzen
LOES='''async(w)=>{const klick=t=>$(`[data-t="${t}"]`).click();let n=0;const tipp=s=>{for(const c of String(s)){if(c!=c.toLowerCase()&&$('[data-t="⇧"]'))klick('⇧');klick(c)}klick('OK')};
while(!A.fertig){if(++n>16)throw Error('hängt: '+JSON.stringify(A));const f=w&&n<=2;
 if($('#pa')){const sv=$('#sv'),b=sv.getBoundingClientRect(),q=(A.n-A.lo)/(A.hi-A.lo),x=26+348*(f?(q>.5?.1:.9):q);sv.dispatchEvent(new PointerEvent('pointerdown',{clientX:b.left+x*b.width/400,bubbles:true}));$('#pa').click()}
 else if(A.art=='nb'||A.art=='ab')$(`[data-z="${f?A.o.find(x=>x!=A.soll):A.soll}"]`).click()
 else if(A.w)[...document.querySelectorAll('[data-w]')].find(b=>(A.o[b.dataset.w]==A.w)==!f).click()
 else if(A.art=='dikt')A.slots?tipp(f?'x':A.slots[A.akt].z):tipp(f?A.s.slice(0,-1).replace(' ',''):A.s.slice(0,-1))
 else if(A.art=='luecke'){const t=A.s.split(' '),q=t.findIndex(x=>x.includes('_'));if($('[data-q]'))$(`[data-q="${f?0:t[q].indexOf('_')}"]`).click();else $(`[data-i="${f?(q+1)%t.length:q}"]`).click()}
 else if(A.art=='satz'){A.s.split(' ').forEach((x,i)=>{const g=x[0]!=x[0].toLowerCase(),b=$(`[data-i="${i}"]`);if((g&&!(f&&i==0))!=(b.getAttribute('aria-pressed')=='true'))b.click()});$('#pr').click()}
 else if(A.art=='blitz')tipp(f?A.wort.length<3?A.wort+'n':A.wort.slice(0,2)+A.wort.slice(3):A.wort)
 else if(A.v!==undefined&&A.t)[...document.querySelectorAll('[data-o]')].find(b=>b.dataset.o==(f?A.falsch:A.t)).click()
 else{for(const x of [...A.f])if(!x.ok)tipp(+x.soll+(f?1:0))}}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=next((x for x in('/usr/bin/google-chrome','/opt/pw-browsers/chromium') if os.path.isfile(x)),None),args=['--no-sandbox']); err=[]
    def seite(w=390,h=740,uhr=None):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True); uhr and c.clock.install(time=uhr); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); return g,c
    bild=lambda g,n,**k:B and g.screenshot(path=f'{B}/{n}.png',**k)
    leg(); sv=an(); g,c=seite(); g.goto(U); bild(g,'start'); fae=g.evaluate('Object.keys(FACH)'); print('Fächer:',fae)
    # 1 Spiele, richtig und falsch, Sterne nachrechnen, Seitenhöhe
    g.evaluate("S.eigen=['Fahrrad','der Hund','Überraschung'];S.elisten=[{n:'Unit 1',w:[['hello','hallo'],['friend','Freund']],an:1}];S.zeit=null;merk()")
    for f in fae:
        g.evaluate(f"start();fachseite('{f}')"); bild(g,f,full_page=True)
        for k in g.evaluate(f"Object.keys(FACH['{f}'].spiele())"):
            for ber in((20,100,1000) if f=='mathe' else (0,)):
                g.evaluate(f"S.tag=null;S.bonus[fach]=tagD();S.bereich={ber or 100};S.hilfe={{}};S.hoeren=false;los('{k}')"); v=g.evaluate('guth()'); anz=g.evaluate('R.anz'); n=0
                while g.evaluate("!!$('.runde')"):
                    n+=1; B and n==1 and ber in(0,100) and bild(g,f'{f}_{k}'); g.evaluate(LOES,n==2); ueb=g.evaluate('[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]'); g.click('#w')
                    if ueb[0]>0 or ueb[1]>0: schlecht.append(f'Überlauf {f} {k} {ueb}')
                ok(f'{f} {k} {ber or ""}',n==anz+1 and g.evaluate('guth()')-v==anz*g.evaluate('FACH[fach]?.wert("'+k+'")'),f'{n} Aufgaben, +{g.evaluate("guth()")-v} Sterne')
    for w,h in((375,600),(1080,700)):
        g.set_viewport_size({'width':w,'height':h})
        o=[(f,k,g.evaluate(f"(setFach('{f}'),los('{k}'),document.documentElement.scrollHeight-innerHeight)")) for f in fae for k in g.evaluate(f"Object.keys(FACH['{f}'].spiele())")]; ok(f'passt auf {w}x{h}',all(x[2]<=12 for x in o),[x for x in o if x[2]>0])
        w>1000 and bild(g,'tablet')
    # Wortlisten und Themen im Elternbereich, frühere Liste wird übernommen
    g,c=seite(); g.goto(U); g.evaluate("S.eigen=['Fahrrad','der Hund'];elternB()"); ok('frühere Liste übernommen',g.evaluate("S.eigen.length==0&&S.dlisten.length==1&&S.dlisten[0].w.length==2&&S.dlisten[0].an==1"))
    g.click('#dl [data-k=lw1]'); g.click('#dl [data-k=dik]'); ok('Listen aus',g.evaluate("S.dan.lw1===0&&S.dan.dik===0&&$('#dl [data-k=lw1]').getAttribute('aria-pressed')=='false'"))
    g.click('#dl [data-neu]'); g.fill('#dl input','<b>LW 3'); g.fill('#dl textarea','das Auto, laufen\nder Baum;laufen'); bild(g,'liste_neu',full_page=True); g.click('#dl [data-sp]'); ok('neue Liste',g.evaluate("S.dlisten[1].n=='<b>LW 3'&&S.dlisten[1].w.join()=='das Auto,laufen,der Baum'"))
    g.click('#dl [data-a="1"]'); g.fill('#dl textarea','das Haus'); g.click('#dl [data-sp]'); ok('Liste geändert',g.evaluate("S.dlisten[1].w.join()=='das Haus'")); g.click('#dl [data-a="0"]'); g.click('#dl [data-lo]'); g.click('#dl [data-lo]'); ok('Liste gelöscht',g.evaluate("S.dlisten.length==1"))
    for k in('farben','zahlen','tiere'): g.click(f'#ew-t [data-k={k}]')
    ok('ein Thema bleibt an',g.evaluate("S.ethemen.tiere!==0") and 'muss an bleiben' in g.inner_text('#ew-t .lm')); g.click('#ew-t [data-k=wetter]')
    g.click('#ew-l [data-neu]'); g.fill('#ew-l textarea','dog'); g.click('#ew-l [data-sp]'); ok('Wortpaar unvollständig','Wortpaar' in g.inner_text('#ew-l .lm')); g.fill('#ew-l textarea','ice cream = Eis, big - groß\nT-shirt=T-Shirt'); g.click('#ew-l [data-sp]'); ok('Wortpaare',g.evaluate("JSON.stringify(S.elisten[0].w)")=='[["ice cream","Eis"],["big","groß"],["T-shirt","T-Shirt"]]',g.evaluate("JSON.stringify(S.elisten[0]?.w)")); ok('Elternbereich passt',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); bild(g,'eltern_listen',full_page=True)
    g.evaluate("setFach('englisch')"); ok('nur gewählte Themen',g.evaluate("[...Array(30)].every(()=>FACH.englisch.aufgaben('ehoer').every(a=>['tiere','wetter'].includes(a.w.k)))&&FACH.englisch.spiele().ezahl[3]")); g.reload(); ok('Auswahl bleibt',g.evaluate("S.dan.lw1===0&&S.ethemen.wetter==1&&S.elisten.length==1"))
    g.evaluate("setFach('deutsch');oeffne('eigen')"); bild(g,'listenwahl'); g.click('[data-l=lw2]'); g.click('[data-h="0"]'); ok('eine Liste üben',g.evaluate("R.thema=='lw2'&&[A,...R.l].every(a=>FACH.deutsch.pruef.LW.lw2[1].some(x=>x==((a.vor?a.vor+' ':'')+a.wort)))"))
    # Fächer freischalten
    g,c=seite(); g.goto(U); g.evaluate("delete S.fan;S=Object.assign(LEER(),S);elternB()"); g.click('#fw [data-k=deutsch]'); g.click('#fw [data-k=englisch]'); bild(g,'faecher'); g.click('#fw [data-k=mathe]')
    ok('ein Fach bleibt an','Ein Fach muss' in g.inner_text('#fw .lm') and g.evaluate("faecher().join()=='mathe'")); g.evaluate('start()'); ok('nur freie Fächer auf der Startseite',g.evaluate("[...document.querySelectorAll('[data-f]')].map(b=>b.dataset.f).join()=='mathe'")); bild(g,'start_ein_fach')
    g.evaluate("fachseite('deutsch')"); ok('ausgeschaltetes Fach öffnet nicht',g.evaluate("fach==''&&!!$('.heim')")); g.evaluate("setFach('mathe');fachZu()"); ok('ausgeschaltetes Fach wird nicht angeboten',g.evaluate("!$('[data-f]')"))
    g.reload(); ok('Fachauswahl bleibt',g.evaluate("faecher().join()=='mathe'&&pruefSich(JSON.stringify({app:'Lerngarage',v:VERSION,d:1,s:S})).s.fan.deutsch===0")); g.evaluate('elternB()'); g.click('#fw [data-k=deutsch]'); g.evaluate('start()'); ok('Fach wieder da',g.evaluate("!!$('[data-f=deutsch]')")); ok('Zeit teilt sich auf',g.evaluate("(()=>{const r=[];for(const f of [{deutsch:0,englisch:0},{englisch:0},{}]){S.fan=f;r.push(flimit())}heuteZ().x=30;r.push(flimit());S.zeit.x=0;return r.join()})()")=='30,15,10,20')
    # Mathe-Spiele einzeln abschalten, Blitz-Nachbarn: Aufgaben, stille Zeitmessung, Lernstand
    g,c=seite(uhr='2026-12-29T09:00:00'); g.goto(U); g.evaluate("delete S.man;delete S.nbl;delete S.nab;merk()"); g.reload(); ok('alter Spielstand bekommt die neuen Felder',g.evaluate("setFach('mathe'),spieleVon('mathe').length==5&&JSON.stringify([S.man,S.nbl,S.nab])=='[{},{},{}]'"))
    ok('Blitz-Nachbarn: Aufgaben',g.evaluate("[...Array(400)].every(()=>{const l=FACH.mathe.aufgaben('nblitz');return l.length==8&&new Set(l.map(a=>a.k)).size==8&&l.every(a=>a.soll==(a.vor?a.n-1:a.n+1)&&a.o.length==3&&new Set(a.o).size==3&&a.o.includes(a.soll)&&!a.o.includes(a.n)&&[a.n,...a.o].every(x=>x>=0&&x<=20))})"))
    ok('Blitz-Nachbarn: Lernstand',g.evaluate("(()=>{const{nMerk:m,nStand:s}=FACH.mathe.pruef,r=[s('v14')];m('v14',1,900);r.push(s('v14'));m('v14',1,900);r.push(s('v14'));S.nbl.v14.d='x';m('v14',1,900);r.push(s('v14'));m('v14',1,5000);r.push(s('v14'));S.nbl.v14={f:3,d:'x'};m('v14',0,900);r.push(s('v14'));m('n3',1,99999);r.push(s('n3'));return r.join()})()")=='0,1,1,2,1,1,0')
    g.evaluate("S.nbl=Object.fromEntries(FACH.mathe.pruef.NALLE.map(k=>[k,{f:k=='n9'?0:2,d:'x'}]))"); h=g.evaluate("(()=>{let a=0,b=0;for(let i=0;i<3000;i++)for(const x of FACH.mathe.aufgaben('nblitz')){if(x.k=='n9')a++;if(x.k=='n4')b++}return a/b})()"); ok('wackelige Zahl kommt öfter',h>2.5,round(h,1))
    g.evaluate("S.nbl={};los('nblitz')"); c.clock.run_for(1000); k1=g.evaluate('A.k'); g.click(f"[data-z='{g.evaluate('A.soll')}']"); bild(g,'nblitz_gut'); ok('schnell zählt',g.evaluate(f"S.nbl['{k1}'].f==1") and 'blitzschnell' in g.inner_text('#me')); g.click('#w'); c.clock.run_for(5000); k2=g.evaluate('A.k'); g.click(f"[data-z='{g.evaluate('A.soll')}']"); ok('langsam zählt nicht als sicher',g.evaluate(f"S.nbl['{k2}'].f==0") and 'blitz' not in g.inner_text('#me')); g.click('#w'); g.click(f"[data-z='{g.evaluate('A.o.find(x=>x!=A.soll)')}']"); bild(g,'nblitz_falsch')
    g.evaluate("for(const k of FACH.mathe.pruef.NALLE.slice(0,14))S.nbl[k]={f:2,d:'x'};elternB()"); bild(g,'eltern_mathe',full_page=True); ok('Tafel im Elternbereich',g.evaluate("document.querySelectorAll('#nt .ntafel span').length==40&&document.querySelectorAll('#nt .n2').length>=13&&document.documentElement.scrollWidth<=innerWidth"))
    ok('Blitz-Abstand: Aufgaben',g.evaluate("(()=>{const{AGR,aDran,aHalt}=FACH.mathe.pruef,t=()=>[...Array(300)].every(()=>{const l=FACH.mathe.aufgaben('nabst');return l.length==8&&new Set(l.map(a=>a.k)).size==8&&l.every(a=>a.soll==a.b-a.a&&a.soll>1&&a.soll<11&&a.a>0&&a.b<21&&a.o.length==3&&new Set(a.o).size==3&&a.o.includes(a.soll)&&a.o.every(x=>x>0)&&(h=>!h||h>a.a&&h<a.b)(aHalt(a.a,a.b)))});S.nab={};const r=[AGR.map(l=>l.length),aDran().length,t()];for(let i=0;i<2;i++){for(const k of AGR[i].slice(0,Math.ceil(AGR[i].length/2)))S.nab[k]={f:2,d:'x'};r.push(aDran().length,t())}return r.join()})()")=='36,45,45,36,true,81,true,126,true')
    g.evaluate("S.nab={};los('nabst');while(A.k!='2-8'||A.rueck){los('nabst')}"); bild(g,'nabst'); ok('ein Strich je Zahl',g.evaluate("(()=>{const l=[...document.querySelectorAll('.sk')],d=l.filter(x=>x.getAttribute('stroke-width')=='5');return l.length==11&&d.length==3})()")); g.click("[data-z='6']"); c.clock.run_for(2500); g.wait_for_timeout(900); bild(g,'nabst_gut'); ok('Abstand 2 bis 8',"Von 2 bis 8 sind es 6: 3 bis zur 5, dann noch 3." in g.inner_text('#me') and g.evaluate("S.nab['2-8'].f==1&&S.nab['2-8'].r===0"),g.inner_text('#me')); ok('danach andere Richtung',g.evaluate("[...Array(300)].every(()=>FACH.mathe.aufgaben('nabst').every(a=>a.k!='2-8'||a.rueck))&&(l=>l.some(a=>a.rueck)&&l.some(a=>!a.rueck))(FACH.mathe.aufgaben('nabst').concat(FACH.mathe.aufgaben('nabst'),FACH.mathe.aufgaben('nabst')))"))
    g.evaluate("S.tag=null;S.runden=null;elternB()"); g.click('#sr [data-rp=nabst]'); [g.click('#sr [data-rm=strich]') for _ in range(2)]; ok('Runden mit Sternen einstellen',g.evaluate("setFach('mathe'),[rest('nabst'),rest('strich'),rest('nblitz'),$('#sr [data-rm=strich]').disabled].join()=='24,0,16,true'")); g.evaluate("$('#sr').previousElementSibling.previousElementSibling.scrollIntoView()"); bild(g,'eltern_runden'); g.reload(); g.evaluate("fachseite('mathe')"); ok('Runden bleiben gemerkt','Noch 24-mal' in g.inner_text('[data-s=nabst]') and 'ohne Sterne' in g.inner_text('[data-s=strich]')); g.evaluate("los('strich');R.l=[];ende()"); ok('Übung ohne Sterne',"gibt heute keine Sterne" in g.inner_text('.ende')); c.clock.set_system_time('2026-12-30T09:00:00'); ok('morgen wieder zwei Runden',g.evaluate("rest('nabst')==16&&rest('strich')==16")); c.clock.set_system_time('2026-12-29T10:00:00'); g.evaluate("S.runden=null;merk()")
    g.evaluate("for(const l of FACH.mathe.pruef.AGR)for(const k of l.slice(0,23))S.nab[k]={f:2,d:'x'};S.nab['8-13']={f:0,d:''};los('nabst');while(A.k!='8-13'||!A.rueck)los('nabst')"); g.click(f"[data-z='{g.evaluate('A.o.find(x=>x!=5)')}']"); c.clock.run_for(2500); g.wait_for_timeout(1900); bild(g,'nabst_falsch'); ok('Abstand über die 10','Von 13 zurück bis 8 sind es 5: 3 bis zur 10, dann noch 2.' in g.inner_text('#me')); g.evaluate("elternB();$('#at').scrollIntoView({block:'center'})"); bild(g,'eltern_abstand'); ok('Abstände im Elternbereich','23 von 36 sitzen' in g.inner_text('#at') and '8 bis 13' in g.inner_text('#at'))
    for k in('strich','zehner','nachbar','nabst','nblitz'): g.click(f'#mm [data-k={k}]')
    ok('ein Mathe-Spiel bleibt an','Ein Spiel muss' in g.inner_text('#mm .lm') and g.evaluate("spieleVon('mathe').join()=='nblitz'")); g.evaluate("fachseite('mathe')"); ok('nur gewählte Spiele zu sehen',g.evaluate("[...document.querySelectorAll('[data-s]')].map(b=>b.dataset.s).join()=='nblitz'")); g.reload(); ok('Spielauswahl bleibt',g.evaluate("spieleVon('mathe').join()=='nblitz'&&pruefSich(JSON.stringify({app:'Lerngarage',v:VERSION,d:1,s:S})).s.man.strich===0"))
    g.evaluate("setFach('mathe');S.tag={d:tagD(),n:{nblitz:16}};los('nblitz');R.l=[];ende()"); ok('Ende ohne anderes Spiel',g.evaluate("!$('#an')&&!!$('#n')")); g.evaluate('elternB()'); g.click('#mm [data-k=strich]'); ok('Spiel wieder da',g.evaluate("spieleVon('mathe').join()=='nblitz,strich'"))
    # Rechenaufgabe: falsches Ergebnis bleibt draußen, der Code öffnet (nur mit CODE=... in der Umgebung geprüft, nie hier eintragen)
    g.evaluate('eltern()'); g.fill('#gi','1'); g.keyboard.press('Enter'); ok('falsches Ergebnis bleibt draußen',g.evaluate("!!$('#gf')&&!$('#sz')"))
    if os.environ.get('CODE'): g.fill('#gi',os.environ['CODE']); g.keyboard.press('Enter'); g.click('#ps'); ok('Code statt Ergebnis',g.evaluate("!$('#gf')&&!!$('#sz')"))
    # Vorlesen nachgestellt: gesprochen wird mit Artikel, geschrieben ohne; das Wort ist vor dem zweiten Fehler nie zu sehen
    c=b.new_context(viewport={'width':390,'height':740},has_touch=True); c.add_init_script("window.G=[];const V=[{name:'Anna',lang:'de-DE',localService:true},{name:'Zarvox',lang:'en-US',localService:true},{name:'Daniel',lang:'en-GB',localService:true}];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,addEventListener(){},cancel(){},speak(u){G.push(u.voice.name+':'+u.text);u.onstart&&u.onstart()}}});window.SpeechSynthesisUtterance=function(t){this.text=t}"); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); g.goto(U)
    g.evaluate("setFach('deutsch');S.hoeren=true;S.dan={lw1:0,dik:0};los('eigen');while(!A.vor)naechste()"); g.wait_for_timeout(400); ok('Diktat spricht den Artikel mit',g.evaluate("G.at(-1)=='Anna:'+A.vor+' '+A.wort"),g.evaluate('G.at(-1)')); bild(g,'diktat')
    w=g.evaluate('A.wort'); g.evaluate("(async()=>{for(const x of 'xx')document.onkeydown({key:x,preventDefault(){}});document.onkeydown({key:'Enter',preventDefault(){}})})()"); ok('Diktat verrät nichts',w not in g.inner_text('#app') and g.evaluate("!$('#nz')&&!!$('#nh')")); bild(g,'diktat_fehler')
    g.evaluate("(async()=>{for(const x of A.vor+' '+A.wort)document.onkeydown({key:x,preventDefault(){}});document.onkeydown({key:'Enter',preventDefault(){}})})()"); ok('mit Artikel zählt auch','stimmt' in g.inner_text('#me'))
    g.evaluate("los('dikt')"); g.wait_for_timeout(400); ok('Satz wird vorgelesen',g.evaluate("G.at(-1)=='Anna:'+A.s") and g.evaluate("!$('#app').textContent.includes(A.s.slice(0,-1))")); g.evaluate("(()=>{for(const x of A.s.slice(0,-1).toLowerCase().replace(' ',''))document.onkeydown({key:x,preventDefault(){}});document.onkeydown({key:'Enter',preventDefault(){}})})()"); bild(g,'satzdiktat')
    ok('Wörter zugeordnet',g.evaluate("(z=>JSON.stringify([z('Heute war ein Schaf da'.split(' '),'Heute warein Schaf'.split(' ')),z(['Das','ist'],['Das','da','ist'])]))(FACH.deutsch.pruef.zuord)")=='[["Heute","warein","","Schaf",""],["Das","ist"]]',g.evaluate("JSON.stringify(FACH.deutsch.pruef.zuord('Heute war ein Schaf da'.split(' '),'Heute warein Schaf'.split(' ')))"))
    g.evaluate("setFach('englisch');los('ehoer')"); g.wait_for_timeout(400); ok('Englisch mit britischer Stimme',g.evaluate("G.at(-1)=='Daniel:'+A.w.e") and g.evaluate("!$('#bu').textContent.includes(A.w.e)"),g.evaluate('G.at(-1)')); bild(g,'englisch_hoeren')
    ok('Wortschatz Englisch',g.evaluate("(({W})=>W.hundert.length==80&&W.hundert[0].e=='twenty-one'&&W.hundert.at(-1).z==100&&Object.values(W).flat().every(x=>x.e&&(x.z||x.d&&x.b)))(FACH.englisch.pruef)"),g.evaluate("FACH.englisch.pruef.W.hundert.length")); ok('immer genau eine richtige Antwort',g.evaluate("Object.keys(FACH.englisch.pruef.TH).every(k=>{S.ethemen=Object.fromEntries(Object.keys(FACH.englisch.pruef.TH).map(x=>[x,x==k?1:0]));return['ehoer','ebild'].every(q=>[...Array(20)].every(()=>FACH.englisch.aufgaben(q).every(a=>a.o.length==(q=='ebild'?3:4)&&a.o.filter(x=>x.e==a.w.e||x.d&&x.d==a.w.d).length==1)))})"))
    # Vorlesen wie auf alten iPhones: ohne Fingertipp und kurz nach dem Abbrechen stumm, benannte Stimme (stur) oder Liste (leer) fehlt, kein voiceschanged
    for art in(('normal','stur','leer','stumm') if SPRACHE else ()):
        c=b.new_context(viewport={'width':375,'height':647},has_touch=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1'); c.add_init_script("const q=AudioBufferSourceNode.prototype.start;window.P=[];AudioBufferSourceNode.prototype.start=function(){P.push(+this.buffer.duration.toFixed(2));return q.apply(this,arguments)};window.G=[];(()=>{const ART='"+art+"',V=[{name:'Anna',lang:'de-DE',localService:true},{name:'Daniel',lang:'en-GB',localService:true}];let frei=false,geste=false,ab=-1e9,lauf=null;addEventListener('click',()=>{geste=true;setTimeout(()=>geste=false)},true);const S={getVoices:()=>ART=='leer'?[]:V,resume(){},get speaking(){return!!lauf},pending:false,cancel(){lauf=null;ab=performance.now()},speak(u){if(!frei&&!geste)return;frei=true;if(ART=='stumm'||performance.now()-ab<100||ART=='stur'&&u.voice)return;lauf=u;setTimeout(()=>{if(lauf==u){u.text.trim()&&G.push(u.text);u.onstart&&u.onstart()}},30);setTimeout(()=>{if(lauf==u){lauf=null;u.onend&&u.onend()}},400)}};Object.defineProperty(window,'speechSynthesis',{value:S});window.SpeechSynthesisUtterance=function(t){this.text=t}})()"); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); g.goto(U)
        g.click('[data-f=deutsch]'); g.click('[data-s=eigen]'); g.click('[data-h="1"]'); g.wait_for_timeout(900 if art in('normal','leer') else 6000)
        w=g.evaluate("(A.vor?A.vor+' ':'')+A.wort"); l=g.evaluate('G')
        if art=='stumm': ok('iPhone stumm: Aufnahme springt ein',l==[] and g.evaluate('nurTon&&P.length==1&&P[0]>.3')); g.evaluate("nurTon=false;fach='deutsch';vorlesen('Quarkus',{lang:'de-DE',name:'x'},.8,null,()=>window.stille=1)"); g.wait_for_timeout(6000); ok('ohne Aufnahme wird Stille gemeldet',g.evaluate('window.stille==1'))
        else:
            ok(f'iPhone {art}: liest von selbst vor',l==[w],l); g.click('#nh'); g.wait_for_timeout(100); g.click('#nh'); g.wait_for_timeout(700 if art!='stur' else 4000); ok(f'iPhone {art}: noch mal anhören',g.evaluate('G.length')>1 and g.evaluate('G.at(-1)')==w,g.evaluate('G'))
            g.evaluate("setFach('englisch');los('ehoer')"); g.wait_for_timeout(700 if art!='stur' else 4000); ok(f'iPhone {art}: Englisch',g.evaluate('G.at(-1)==A.w.e'),g.evaluate('G')); g.evaluate('elternB()'); g.click('[data-vt=englisch]'); g.wait_for_timeout(700 if art!='stur' else 4000); ok(f'iPhone {art}: Vorlesetest','Das Gerät spricht (' in g.inner_text('#vm'),g.inner_text('#vm')); art=='normal' and bild(g,'eltern_iphone',full_page=True)
    # iOS 15 vom Home-Bildschirm: Sprachausgabe startet nie, alles läuft über Aufnahmen, Wörter ohne Aufnahme werden gezeigt
    c=b.new_context(viewport={'width':375,'height':647},has_touch=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 15_8_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'); c.add_init_script("const q=AudioBufferSourceNode.prototype.start;window.P=[];AudioBufferSourceNode.prototype.start=function(){P.push(+this.buffer.duration.toFixed(2));return q.apply(this,arguments)};Object.defineProperty(navigator,'standalone',{value:true});Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Anna',lang:'de-DE',localService:true}],speak(){window.verboten=1},cancel(){},resume(){}}})"); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); g.goto(U)
    if SPRACHE: ok('alle Aufnahmen lesbar',g.evaluate("(async()=>{tonAuf();let n=0;for(const l in TON){const b=await(await fetch(TON[l].d)).arrayBuffer();for(const t in TON[l].w){const[a,k]=TON[l].w[t],x=await ac.decodeAudioData(b.slice(a,a+k));if(!(x.duration>.25&&x.duration<9))return t+x.duration;n++}}return n})()")>500)
    fe=g.evaluate("Object.values(FACH).filter(f=>f.toene).flatMap(f=>{const[l,t]=f.toene();return t.filter(x=>!clip(x,l))})"); ok('höchstens einzelne Wörter ohne Aufnahme',len(fe)<4,fe)
    g.evaluate("S.ton=false;P.length=0;merk()"); g.click('[data-f=deutsch]'); g.click('[data-s=eigen]'); g.click('[data-h="1"]'); g.wait_for_timeout(900); ok('Home-Bildschirm: Wort kommt als Aufnahme',g.evaluate("P.length==1&&!window.verboten&&!!$('#nh')&&!$('#nz')"),g.evaluate('P')); g.click('#nh'); g.wait_for_timeout(400); ok('Home-Bildschirm: noch mal anhören',g.evaluate('P.length==2&&P[0]==P[1]')); bild(g,'aufnahme')
    g.evaluate("los('dikt')"); g.wait_for_timeout(900); ok('Home-Bildschirm: Satz',g.evaluate('P.length==3&&P[2]>1')); g.evaluate("setFach('englisch');los('ehoer');while(!clip(A.w.e,'en'))naechste()"); g.wait_for_timeout(900); ok('Home-Bildschirm: Englisch',g.evaluate("P.length==4&&!$('#bu').textContent.includes(A.w.e)"),g.evaluate('P'))
    g.evaluate("S.dlisten=[{n:'x',w:['der Quarkus'],an:1}];S.dan={lw1:0,lw2:0,dik:0};setFach('deutsch');los('eigen')"); g.wait_for_timeout(900); ok('ohne Aufnahme wird das Wort gezeigt',g.evaluate("P.length==4&&!!$('#nz')&&!$('#nh')&&$('#kz').textContent=='Quarkus'"))
    g.evaluate('weg();elternB()'); ok('fehlende Aufnahme steht im Elternbereich','der Quarkus' in g.inner_text('#vt')); g.click('[data-vt=deutsch]'); g.wait_for_timeout(600); ok('Vorlesetest mit Aufnahme','Das Gerät spricht (Aufnahme)' in g.inner_text('#vm') and g.evaluate('P.length==5'))
    # Rennen freischalten: Eltern einmal am Tag, nur für heute
    g,c=seite(uhr='2026-12-29T09:00:00'); g.goto(U); g.evaluate("S.sterne=500;rst();S.renn.d=tagD();S.renn.n=10;merk();rennen()"); ok('nach 10 Rennen zu',g.evaluate("$('#rs').disabled")); g.evaluate('elternB()'); g.click('#rf'); ok('Eltern geben 10 Rennen',g.evaluate("rfrei()==10&&$('#rf').disabled")); g.reload(); g.evaluate('rennen()'); ok('Rennen wieder offen',g.evaluate("rfrei()==10&&!$('#rs').disabled"))
    if os.environ.get('CODE'):
        g.evaluate('elternB()')
        for _ in range(7): g.click('#ve')
        g.fill('#dc','11111'); g.click('#dr'); n=g.evaluate('rfrei()'); g.fill('#dc',os.environ['CODE']); g.click('#dr'); g.fill('#dc',os.environ['CODE']); g.click('#dr'); ok('Entwicklermenü gibt beliebig oft Rennen',n==10 and g.evaluate('rfrei()')==30)
    c.clock.set_system_time('2026-12-30T08:00:00'); ok('morgen wieder 10 Rennen',g.evaluate("rfrei()==10&&rtag()==10&&!rplus().e"))
    # Eltern-Code: festlegen, Fehlversuche, Sperre, Protokoll, schließt von selbst, übersteht Löschen und Wiederherstellen
    g,c=seite(uhr='2026-12-29T09:00:00'); g.goto(U); g.evaluate('pinErst()'); g.click('#pj'); ok('Code braucht 4 Ziffern','4 bis 8' in g.inner_text('#pm')); g.fill('#p1','1234'); g.fill('#p2','1234'); g.click('#pj'); ok('zu leichter Code','zu leicht' in g.inner_text('#pm')); g.fill('#p1','7391'); g.fill('#p2','7392'); g.click('#pj'); ok('Eingaben verschieden','verschieden' in g.inner_text('#pm')); g.fill('#p2','7391'); g.click('#pj'); ok('Code festgelegt',g.evaluate("!!$('#sz')&&!localStorage.getItem(SP).includes('7391')"))
    g.click('#z'); g.click('#e'); ein=lambda x:(g.fill('#gi',x),g.keyboard.press('Enter')); ok('Code statt Rechenaufgabe',g.evaluate("!$('.rechnung')")); bild(g,'code_eingeben'); ein('1111'); ein('2222'); ok('zwei Fehlversuche','Noch 1 Versuch.' in g.inner_text('#gm')); ein('3333'); ok('nach drei gesperrt',g.evaluate("!$('#gi')") and '5 Min' in g.inner_text('#pr')); bild(g,'code_gesperrt'); g.reload(); g.click('#e'); ok('Sperre übersteht Neustart',g.evaluate("!$('#gi')")); c.clock.run_for(301000); ein('4444'); ok('dann doppelt so lang','10 Min' in g.inner_text('#pr')); c.clock.run_for(601000); ein('7391'); ok('richtiger Code öffnet',g.evaluate("!!$('#sz')&&!S.pinf") and '10 Minuten gesperrt' in g.inner_text('#pz')); bild(g,'zugang',full_page=True)
    ok('Sicherung ohne Code',g.evaluate("(()=>{const v=S.pin;const L=pruefSich(JSON.stringify({app:'Lerngarage',v:VERSION,d:1,s:{...S,pin:'',pinf:null,prot:[]}}));return v&&L.s.pin===''})()")); g.click('#r'); g.click('#r'); ok('Löschen behält den Code',g.evaluate("S.pin.length>3&&S.sterne==0")); c.clock.run_for(130000); ok('Elternbereich schließt von selbst',g.evaluate("!$('#sz')&&!!$('.heim')"))
    if os.environ.get('CODE'): g.click('#e'); ein(os.environ['CODE']); ok('Entwickler-Code öffnet auch',g.evaluate("!!$('#sz')")); g.click('#pa'); g.fill('#p1','8264'); g.fill('#p2','8264'); g.click('#pj'); g.click('#z'); g.click('#e'); ein('8264'); ok('Code geändert',g.evaluate("!!$('#sz')"))
    # 2 Zeit: je Fach und gesamt
    g,c=seite(uhr='2026-12-29T09:00:00'); g.goto(U)
    def spiel(m):
        for _ in range(int(m*2)): g.mouse.click(3,500); c.clock.run_for(30000)
    g.evaluate(f"fachseite('{fae[0]}');los(spieleVon(fach)[0])"); g.mouse.click(3,500); c.clock.run_for(600000); ok('Pause zählt höchstens eine Minute',g.evaluate('min()')<=1)
    spiel(16); ok('Runde darf zu Ende gespielt werden',g.evaluate("!!$('.runde')&&fzu(fach)")); bild(g,'zeit'); g.click('#x'); ok('Fach zu, anderes angeboten',g.evaluate("!!$('.ende')&&!!$('[data-f]')&&!zu()"),g.inner_text('.gr')); bild(g,'fachzu'); g.click('[data-f]'); ok('anderes Fach offen',g.evaluate(f"fach=='{fae[1]}'&&!fzu(fach)")); g.evaluate('start()'); bild(g,'start2')
    g.evaluate(f"fachseite('{fae[0]}')"); ok('gesperrtes Fach bleibt zu',g.evaluate("!!$('.gr')")); g.click('#h'); spiel(15); g.evaluate('start()'); ok('gesamt zu',g.evaluate("zu()&&!!$('.sperre')")); g.reload(); ok('auch nach Neustart',g.evaluate("!!$('.sperre')")); bild(g,'sperre')
    g.click('#wt'); ok('Rechenaufgabe davor',g.evaluate("!!$('#gf')&&!$('#sz')")); t=g.inner_text('.rechnung'); x,z=map(int,re.findall(r'[0-9]+',t)); g.fill('#gi',str(x*x+(z if '+' in t else -z))); g.keyboard.press('Enter'); ok('erst einen Code festlegen',g.evaluate("!!$('#pf')&&!$('#sz')")); bild(g,'code_festlegen'); g.click('#ps'); g.click('#zf'); ok('Eltern geben einmal Zeit',g.evaluate(f"limit()==60&&flimit()==20&&!fzu('{fae[0]}')&&$('#zf').disabled")); bild(g,'eltern',full_page=True)
    g.click('#r'); g.click('#r'); ok('Löschen setzt Zeit nicht zurück',g.evaluate('limit()==60&&min()>=30')); c.clock.set_system_time('2026-12-30T08:00:00'); g.evaluate('start()'); ok('morgen wieder frei',g.evaluate(f"!!$('.heim')&&limit()==30&&fRest('{fae[0]}')==10"))
    # 3 Garage, Extras, Rennen
    g,c=seite(); g.goto(U); g.evaluate("S.sterne=6000;garage()"); v=0
    # alles, was es gibt, einmal kaufen: Auto 0 mit allen Teilen, dann die übrigen Autos
    def kauf():
        n=0
        while g.evaluate("(()=>{const b=[...document.querySelectorAll('[data-k],[data-d],[data-a],[data-c]')].find(b=>b.querySelector('.pr svg')||b.dataset.c&&!b.querySelector('i'));if(b)b.click();return !!b})()"):
            pr=g.evaluate('wahl.preis'); h=guth=g.evaluate('guth()'); g.click('#ka'); n+=pr; assert g.evaluate('guth()')==guth-pr
        return n
    for r in('lack','rad','kar','licht','motor','ext'): g.click(f'[data-r={r}]'); v+=kauf(); bild(g,'garage_'+r,full_page=True)
    ok('alle Teile gekauft',g.evaluate("TEILE.every(x=>S.tun[0][x[0]])&&new Set(TEILE.filter(x=>S.tun[0][x[0]]==1).map(x=>x[4])).size==TEILE.filter(x=>S.tun[0][x[0]]==1).length"))
    g.fill('#ki','blitz <9'); g.click('#ks'); g.click('[data-r=rad]'); g.click('[data-k=felgen]'); ok('Teil umschalten',g.evaluate("S.tun[0].felgen==1&&S.tun[0].r_gold==2")); g.click('[data-k=felgen]'); ok('Teil ausschalten',g.evaluate("S.tun[0].felgen==2"))
    g.click('[data-r=auto]'); v+=kauf(); g.click('[data-a="0"]'); g.fill('#an','<b>Flitzi'); g.click('#as'); ok('Name fürs Auto',g.evaluate("autoName(0)=='<b>Flitzi'&&$('.hn b').textContent=='<b>Flitzi'"))
    ok('alle Autos zeichnen',g.evaluate("AUTOS.every((_,i)=>TEILE.every(x=>!/undefined|NaN/.test(autoG(i,false,{[x[0]]:1}))))"))
    ok('Käufe stimmen',g.evaluate('S.weg')==v,v); ok('Kennzeichen',g.evaluate("meinKz()=='BLITZ 9'")); bild(g,'garage'); g.click('#z'); bild(g,'start3')
    v=g.evaluate('guth()'); g.click('#rn'); g.click('#rs'); g.wait_for_timeout(3300); g.evaluate("window.ti=setInterval(()=>$('#pe')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})),110)"); g.wait_for_timeout(2500); bild(g,'rennen'); g.wait_for_selector('.gr',timeout=40000); ok('Rennen gewonnen',g.evaluate('S.renn.g')==1 and g.evaluate('guth()')==v-5)
    # 3b Duelle: Renncode, zu zweit an einem Gerät
    g.evaluate('clearInterval(ti)'); ok('Code nach dem Rennen',g.evaluate("(c=>c&&c.auto==S.auto&&c.ps==ps(S.auto)&&Math.abs(c.t-S.renn.best)<.006)(codeLies($('#rc').textContent))"),g.inner_text('#rc')); bild(g,'code',full_page=True); cd=g.inner_text('#rc')
    ok('Codes hin und zurück',g.evaluate("(()=>{for(let i=0;i<20000;i++){const t=zuf(1,8191)/100,a=zuf(0,AUTOS.length-1),p=aus(PSW),c=codeLies(codeAus(t,a,p).toLowerCase());if(!c||c.t!=t||c.auto!=a||c.ps!=p)return false}return AUTOS.every((_,i)=>[0,1,2,3,4,5,6,7].every(n=>PSW.includes(ps(i,{turbo1:n&1,turbo2:n>>1&1,turbo3:n>>2&1}))))})()"))
    q=g.evaluate("(()=>{let n=0;for(let i=0;i<20000;i++){const s=[...codeAus(zuf(1500,4000)/100,zuf(0,11),aus(PSW)).replace('-','')],j=zuf(0,5),v=s[j];while(s[j]==v)s[j]=aus([...ABC]);if(codeLies(s.join('')))n++}return n/200})()"); ok('Tippfehler im Code fallen auf',q<2,f'{q} % unbemerkt')
    ok('Gegner aus dem Code trifft seine Zeit',g.evaluate("[[12.5,800],[24.31,75],[40,300],[70,75]].every(([T,p])=>{const q=tempoFuer(T,p);let u=0,b=0,t=0;while(b<LANG){u+=(schub(p)*q*(1-u/vmax(p))-WIND*u)/120;b+=u/120;t+=1/120}return Math.abs(t-T)<.03})"))
    g.evaluate('rennen()'); g.click('[data-rt=code]'); g.fill('#ci','AAA-AAA'); g.click('#cp'); ok('falscher Renncode abgelehnt','gibt es nicht' in g.inner_text('#cm') and g.evaluate("!$('#rs')")); g.fill('#ci',cd.lower()); g.click('#cp'); bild(g,'code_eingabe')
    v=g.evaluate("[guth(),S.renn.best,S.renn.g,S.renn.n].join()"); TI="window.ti=setInterval(()=>$('#pe')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})),%d)"
    g.evaluate(TI%90); g.click('#rs'); g.wait_for_selector('.gr',timeout=60000); ok('Code-Rennen gewonnen, kostet 5',g.inner_text('.gr')=='Gewonnen!' and g.evaluate("[guth()+5,S.renn.best,S.renn.g,S.renn.n-1].join()")==v and g.evaluate("codeLies($('#rc').textContent).ps==ps(S.auto)"),g.inner_text('.ende p:nth-of-type(2)')); g.evaluate('clearInterval(ti)')
    g.evaluate(TI%170); g.evaluate("fahren(0,codeLies(codeAus(12,3,300)))"); g.wait_for_selector('.gr',timeout=90000); ok('verloren, trotzdem Code',g.inner_text('.gr')=='Knapp daneben!' and g.evaluate("codeLies($('#rc').textContent).t>12")); g.evaluate('clearInterval(ti)')
    g.evaluate("fahren(0,codeLies(codeAus(6,3,800)))"); g.wait_for_selector('.gr',timeout=30000); ok('ohne Tippen endet das Rennen ohne Code',g.evaluate("!$('#rc')"))
    ok('Aufgaben fürs Duell',(x:=g.evaluate("""(()=>{const z=t=>Function('return '+t.replace('−','-').replace('·','*').replace(':','/'))(),D=FACH.deutsch.pruef,gut=new Set([...D.ALLE.map(a=>a.wort),...DDIK.map(w=>w[0]),...DSCHWER.map(w=>w[0]),...D.KLEBT.map(s=>s.match(/(\\S+_[^\\s.?!]+)/)[1].replace('_',' '))]);
     return Object.keys(STUFE).filter(k=>![...Array(3000)].every(()=>{const a=dAufgabe(k),n=k.startsWith('vgl')?3:4;if(a.o.length!=n||new Set(a.o).size!=n||!a.o.includes(a.r))return false;if(k=='en')return true;
      if(STUFE[k][0]=='deutsch')return a.o.filter(x=>gut.has(x)).join()==a.r;if(n==3){const[l,r]=a.t.split('○').map(z);return a.r==(l<r?'<':l>r?'>':'=')}
      if(k=='abst'){const[x,y]=a.t.split(' → ').map(Number);return Math.abs(x-y)==a.r&&a.o.every(q=>+q>0)&&Math.max(x,y)<21}
      if(k=='nach'||k=='rund'){const v=+a.t,h=/Hund/.test(a.k)?100:10;return +a.r==(k=='rund'?Math.round(v/h)*h:/davor/.test(a.k)?Math.floor(v/h)*h:Math.ceil(v/h)*h)&&a.o.every(x=>+x>=0)}
      const w=z(a.t);return w==a.r&&w>=0&&(!{m20:1,m100:1,m1000:1}[k]||w<=+k.slice(1)&&Math.max(...a.t.match(/\\d+/g))<=+k.slice(1))})).join()})()"""))=='',x)
    g.evaluate("S.renn.n=0;S.duell=null;start()"); bild(g,'start_zu_zweit',full_page=True); g.click('#zw'); g.click('#dn1'); g.fill('#dni','<b>Max'); g.keyboard.press('Enter'); g.click('#da'); g.select_option('[data-l=er]','en'); bild(g,'zu_zweit',full_page=True); ok('Auswahl gemerkt',g.evaluate("(d=>d.geg=='<b>Max'&&d.auto==2&&d.er=='en')(JSON.parse(localStorage.getItem(SP)).duell)"))
    PD="new PointerEvent('pointerdown',{bubbles:true,cancelable:true})"; passt="[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight].every(x=>x<=0)&&[...document.querySelectorAll('.du button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=38&&r.height>=38&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})"
    los=lambda: g.evaluate(f"document.querySelectorAll('.db').forEach(b=>b.dispatchEvent({PD}))")
    v=g.evaluate('guth()'); g.click('#rs'); bild(g,'duell_bereit'); los(); g.wait_for_selector('.do',timeout=9000)
    for w,h in((390,740),(375,560),(740,360),(1080,700)):
        g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(150); ok(f'Duell passt auf {w}x{h}',g.evaluate(passt)); bild(g,f'duell_{w}')
    g.set_viewport_size({'width':390,'height':740}); ant=lambda i,r: g.evaluate(f"(()=>{{const s=$('[data-p=\"{i}\"]'),t=s.querySelector('.dq').textContent,l=[...s.querySelectorAll('[data-o]')];let r;if({i})r=Object.values(FACH.englisch.pruef.W).flat().filter(x=>x.d&&t.endsWith(x.d)||x.z&&t==x.z).map(x=>x.e);else r=[String(Function('return '+t.replace('−','-').replace('·','*'))())];l.find(b=>r.includes(b.textContent)=={'true' if r else 'false'}).dispatchEvent({PD})}})()")
    ant(1,False); g.wait_for_timeout(100); bild(g,'duell_falsch'); ant(1,True); g.wait_for_timeout(200); ok('nach Fehler kurz gesperrt',g.evaluate("!!$('[data-p=\"1\"] .do.zu')&&$('[data-p=\"1\"] .dw').textContent=='3'")); g.wait_for_timeout(1600); ok('Countdown läuft',g.evaluate("$('[data-p=\"1\"] .dw')?.textContent=='2'&&!$('[data-p=\"0\"] .dw')")); g.wait_for_timeout(1400); ok('nach 3 Sekunden frei',g.evaluate("!$('.dw')&&!$('.do.zu')"))
    for n in range(10): ant(0,True); n<3 and ant(1,True); g.wait_for_timeout(420)
    g.wait_for_selector('.gr'); ok('Aufgaben-Duell gewonnen',g.inner_text('.gr')=='Du hast gewonnen!' and '10 richtig, <b>Max: 3 richtig' in g.inner_text('.ende') and g.evaluate('guth()')==v-5 and g.evaluate('S.renn.n')==1,g.inner_text('.ende p:nth-of-type(2)')); bild(g,'duell_ende')
    g.click('#h'); g.click('[data-art=tipp]'); g.click('#rs'); los(); g.wait_for_selector('.pedal',timeout=9000); g.evaluate(f"window.ti=[[0,190],[1,110]].map(([i,m])=>setInterval(()=>$('[data-p=\"'+i+'\"] .pedal')?.dispatchEvent({PD}),m))"); g.wait_for_timeout(2500); ok('Tipp-Rennen passt',g.evaluate(passt)); bild(g,'tipprennen'); g.wait_for_selector('.gr',timeout=60000)
    ok('Tipp-Rennen verloren, Code und Startgeld',g.inner_text('.gr')=='<b>Max hat gewonnen!' and g.evaluate("!!codeLies($('#rc').textContent)&&S.renn.n==2") and g.evaluate('guth()')==v-10,g.inner_text('.ende p:nth-of-type(2)')); bild(g,'tipprennen_ende',full_page=True); g.evaluate('ti.forEach(clearInterval)')
    g.evaluate("S.renn.n=0;window.w0=S.weg;S.weg+=guth()-4;zuzweit()"); ok('ohne 5 Sterne kein Duell und kein Code-Rennen',g.evaluate("$('#rs').disabled&&(duell('tipp'),!$('.du'))&&(mitCode(codeAus(20,1,150)),$('#rs').disabled)")); g.evaluate("S.weg=w0;S.renn.n=10;zuzweit()"); ok('Tagesgrenze gilt auch zu zweit',g.evaluate("$('#rs').disabled")); g.evaluate("S.fan={mathe:0,deutsch:0,englisch:0};zuzweit()"); ok('ohne Fächer nur Tipp-Rennen',g.evaluate("!$('[data-art]')&&!$('[data-l]')")); g.evaluate("S.fan={};S.renn.n=0;S.duell=null")
    # 3c alle neuen Aufgabenarten passen aufs Gerät, Eltern-Duell mit Code
    g.evaluate('window.S0=structuredClone(S)')
    for fa,fb in (('tgross','vglr'),('nach','rund'),('recht','schwer'),('dik','vgl')):
        g.evaluate(f"S.duell={{geg:'Papa',namen:[],auto:1,art:'auf',ich:'{fa}',er:'{fb}'}};S.renn.n=0;duell('auf')"); los(); g.wait_for_selector('.do',timeout=9000)
        for w,h in((375,560),(740,360),(390,740)): g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(120); ok(f'{fa} und {fb} passen auf {w}x{h}',g.evaluate(passt+"&&[...document.querySelectorAll('.do button,.dt')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)")); bild(g,f'duell_{fa}_{w}')
    g.evaluate("S.pin='';zuzweit()"); ok('Eltern-Duell nur mit eigenem Code',g.evaluate("$('#re').disabled&&(elternDuell(),!$('.du'))"))
    g.evaluate("S.pin=pinZ('8264');S.pinf=null;S.renn.n=10;S.duell={geg:'Papa',namen:[],auto:1,art:'auf',ich:'ein',er:'gross'};S.weg+=guth();zuzweit()"); bild(g,'eltern_duell',full_page=True); v=g.evaluate('[S.sterne,S.weg,S.renn.n].join()')
    g.click('#re'); g.fill('#gi','1111'); g.keyboard.press('Enter'); ok('falscher Code startet kein Eltern-Duell',g.evaluate("!$('.du')&&S.pinf.n==1")); g.click('#z'); ok('zurück zur Auswahl',g.evaluate("!!$('#re')"))
    ri=lambda i: g.evaluate(f"(()=>{{const s=$('[data-p=\"{i}\"]'),r=Function('return '+s.querySelector('.dq').textContent.replace('·','*'))();[...s.querySelectorAll('[data-o]')].find(b=>b.textContent==r).dispatchEvent({PD})}})()")
    def elt(i):
        g.fill('#gi','8264'); g.keyboard.press('Enter'); los(); g.wait_for_selector('.do',timeout=9000); z=g.evaluate('zeitS()'); g.wait_for_timeout(5600); ok('Spielzeit steht im Eltern-Duell',g.evaluate('zeitS()')==z)
        for n in range(10): ri(i); g.wait_for_timeout(420)
        g.wait_for_selector('.gr')
    g.click('#re'); elt(0); ok('Eltern-Duell gewonnen: 10 Sterne, kein Startgeld, kein Rennen',g.evaluate('[S.sterne-10,S.weg,S.renn.n].join()')==v); bild(g,'eltern_duell_ende')
    g.click('#n'); ok('Revanche fragt wieder nach dem Code',g.evaluate("!!$('#gi')&&!$('.du')")); elt(1); ok('Eltern-Duell verloren: keine Sterne',g.evaluate('[S.sterne-10,S.weg,S.renn.n].join()')==v)
    g.evaluate("S=S0;merk()")
    # 4 Einlösen und verstecktes Menü
    g.evaluate('elternB()'); v=g.evaluate('guth()'); g.fill('#en','50'); g.click('#eb'); g.click('#eb'); ok('Einlösen',g.evaluate('guth()')==v-50); g.click('#er'); ok('Rückgängig',g.evaluate('guth()')==v)
    # Spielstand sichern und wiederherstellen: ohne Teilen-Menü als Download, mit Teilen-Menü nachgestellt
    g.evaluate("Object.defineProperty(navigator,'canShare',{value:undefined,configurable:true})")
    with g.expect_download() as dl: g.click('#sich-b')
    si=T+'/sicherung.txt'; dl.value.save_as(si); soll=g.evaluate('JSON.stringify({...S,zeit:0})'); ok('Sicherung als Datei',json.load(open(si,encoding='utf-8'))['v']==g.evaluate('VERSION') and g.inner_text('#sich-d')!='noch nie',dl.value.suggested_filename)
    g.evaluate("S=LEER();S.zeit={d:tagD(),s:60,x:0,e:0};merk();elternB()"); g.set_input_files('#sich-f',si); g.wait_for_selector('#sich-j'); ok('vor dem Bestätigen unverändert',g.evaluate('S.sterne')==0); bild(g,'wiederherstellen',full_page=True)
    g.click('#sich-j'); ok('Wiederherstellen',g.evaluate('JSON.stringify({...S,zeit:0})')==soll and g.evaluate("S.zeit.s==60&&localStorage.getItem(SP)==JSON.stringify(S)")); bild(g,'wiederhergestellt')
    g.click('#sich-u'); ok('Wiederherstellen rückgängig',g.evaluate('S.sterne')==0); g.set_input_files('#sich-f',si); g.click('#sich-j')
    d0=json.load(open(si,encoding='utf-8'))
    for n,x,t in (('fremde Datei','hallo','keine Sicherung'),('neuere Version',json.dumps({**d0,'v':'100.0.0'}),'neueren Version'),('beschädigt',json.dumps({**d0,'s':{**d0['s'],'autos':[99]}}),'beschädigt'),('falscher Typ',json.dumps({**d0,'s':{**d0['s'],'sterne':'5'}}),'beschädigt')):
        g.set_input_files('#sich-f',dict(name='x.txt',mimeType='text/plain',buffer=x.encode())); g.wait_for_function("$('#sich-m').textContent&&!/wiederhergestellt/.test($('#sich-m').textContent)"); ok('abgelehnt: '+n,t in g.inner_text('#sich-m') and g.evaluate("!$('#sich-j')") and g.evaluate('JSON.stringify({...S,zeit:0})')==soll,g.inner_text('#sich-m')); g.evaluate('sicherung()')
    g.evaluate("S.sich=0;sicherung();Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{value:async d=>{throw new DOMException('','AbortError')},configurable:true})"); g.click('#sich-b'); g.wait_for_function("$('#sich-m').textContent"); ok('Teilen abgebrochen',g.evaluate('S.sich')==0 and 'Abgebrochen' in g.inner_text('#sich-m'))
    g.evaluate("Object.defineProperty(navigator,'share',{value:async d=>{window.gt=await d.files[0].text()},configurable:true})"); g.click('#sich-b'); g.wait_for_function("S.sich>0"); ok('Teilen-Menü',g.evaluate("pruefSich(gt).s.sterne==S.sterne")); g.evaluate("S.sich=Date.now()-40*864e5;sicherung()"); ok('Erinnerung nach 30 Tagen','über einen Monat' in g.inner_text('#si')); ok('Elternbereich nicht zu breit',g.evaluate('document.documentElement.scrollWidth<=innerWidth')); v=g.evaluate('guth()')
    ok('keine doppelten Kennungen',not g.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!=i)"),g.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!=i)"))
    for _ in range(7): g.click('#ve')
    g.fill('#dc','11111'); g.fill('#dn','9'); g.click('#db'); ok('falscher Code',g.evaluate('guth()')==v and g.input_value('#dc')=='')
    # 5 Updates mit erhaltenem Spielstand
    sv.shutdown(); sv.server_close(); alt=os.environ.get('ALT','origin/main'); leg(ref=alt); sv=an(); g,c=seite(); g.goto(U); g.wait_for_function('navigator.serviceWorker.controller')
    g.evaluate("S.sterne=137;S.weg=26;S.autos=[0,2];S.auto=2;S.tun={2:{felgen:1,lack:'#0f94a0'}};S.stat={nachbar100:'1101'};S.eigen=['Fahrrad'];S.zeit={d:tagD(),s:480,x:0,e:0};merk()"); leg(); subprocess.run(['python3','werkzeug/version.py','99.0.0'],cwd=Z,stdout=subprocess.DEVNULL)
    g.reload()
    for _ in range(20):
        g.wait_for_timeout(500)
        try:
            if g.evaluate("typeof VERSION!='undefined'&&VERSION=='99.0.0'"): break
            g.evaluate("typeof start=='function'&&start()")
        except Exception: pass # Seite lädt sich gerade neu
    g.wait_for_timeout(500)
    ok(f'Update von {alt}',g.evaluate("VERSION=='99.0.0'&&guth()==111&&S.auto==2&&S.autos.length==2&&S.tun[2].felgen==1&&S.stat.nachbar100=='1101'&&min()==8&&(FACH.deutsch.spiele(),S.dlisten[0].w[0]=='Fahrrad')"),g.evaluate('[VERSION,guth(),S.auto,min()]')); bild(g,'nachupdate')
    g.wait_for_timeout(4000); sv.shutdown(); sv.server_close(); g.evaluate('start()'); g.click('#ub')
    for _ in range(80):
        g.wait_for_timeout(500)
        if not re.match('Suche|Update wird',g.inner_text('#um')): break
    ok('Update ohne Internet',g.evaluate("!$('#ub').disabled&&guth()==111&&/Keine Verbindung|kam nicht ganz an|zu lange/.test($('#um').textContent)"),g.inner_text('#um')+f' ({_*.5} s)'); c.set_offline(True); g.reload(); g.wait_for_timeout(500); ok('Aufnahmen ohne Internet',g.evaluate("(async()=>(await Promise.all(Object.values(TON).map(x=>fetch(x.d).then(r=>r.ok)))).every(x=>x))()")); ok('Start ohne Internet',g.evaluate(f"guth()==111&&Object.keys(FACH).length=={len(fae)}"))
    ok('keine Programmfehler',not err,err[:3])
shutil.rmtree(T,ignore_errors=True)
for f in glob.glob(R+'/**/*',recursive=True):
    if os.path.isfile(f) and f.endswith(('.js','.html','.md','.py')) and re.search('83'+'514|jon'+'as',open(f,encoding='utf-8').read(),re.I): schlecht.append('Privates im Quelltext: '+f)
print('\nALLES IN ORDNUNG' if not schlecht else '\nFEHLER: '+'; '.join(schlecht)); sys.exit(bool(schlecht))
