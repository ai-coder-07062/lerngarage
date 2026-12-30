#!/usr/bin/env python3
"""Alles in einem Schritt: python3 werkzeug/fertig.py 2.6.1 "Was sich ändert" [--nur-pruefen]
Setzt die Version, prüft die ganze App, lädt nur bei fehlerfreiem Lauf hoch und wartet auf die Veröffentlichung.
Ausgabe absichtlich kurz, alle Einzelheiten stehen in /tmp/lerngarage.log, Bilder in /tmp/lerngarage_bilder"""
import os,re,subprocess,sys,time
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); v,text=sys.argv[1:3]; L='/tmp/lerngarage.log'; B='/tmp/lerngarage_bilder'; os.makedirs(B,exist_ok=True)
def lauf(*a): r=subprocess.run(a,cwd=R,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); return r.returncode,r.stdout.strip()
def ende(t): print(t); sys.exit(1)
c,o=lauf('git','fetch','-q','origin','main')
if c: ende('Kein Zugriff auf GitHub: '+o[-300:])
if lauf('git','rev-list','HEAD..origin/main')[1]: ende('Auf GitHub liegt ein neuerer Stand, erst holen.')
# vorhandene Aufnahmen dürfen nie verschwinden oder sich ändern
import json
def liste(s): return json.loads(s.split('TON=',1)[1].rstrip().rstrip(';'))
alt=liste(lauf('git','show','origin/main:ton/liste.js')[1]); neu=liste(open(R+'/ton/liste.js',encoding='utf-8').read())
for l in alt:
    a=subprocess.run(['git','show','origin/main:'+alt[l]['d']],cwd=R,stdout=subprocess.PIPE).stdout; n=open(f"{R}/{neu[l]['d']}",'rb').read()
    x=[t for t,(p,k) in alt[l]['w'].items() if t not in neu[l]['w'] or n[neu[l]['w'][t][0]:sum(neu[l]['w'][t])]!=a[p:p+k]]
    if x: print('Achtung, Aufnahmen geändert oder weg:',l,', '.join(x[:20])); '--toene' in sys.argv or ende('Abgebrochen. Gewollt? Dann mit --toene.')
c,o=lauf('python3','werkzeug/version.py',v)
if c: ende(o[-300:])
# Vorlesen nur ausführlich prüfen, wenn daran etwas geändert wurde
lauf('git','add','-AN'); d='\n'.join(z for z in lauf('git','diff','-U0','origin/main','--','kern','faecher','ton')[1].splitlines() if z[:1] in '+-')
os.environ['SPRACHE']='1' if re.search(r'ton/(de|en)-|vorlesen|stumm\(|hoerbar|aufnahme\(|nurTon|clip\(|[sS]peechSyn|suchS|sprich\(',d) else '0'
t=time.time(); c,o=lauf('python3','werkzeug/pruefen.py',B); open(L,'w').write(o)
if c: ende('\n'.join([z for z in o.splitlines() if re.match('FEHLER|Traceback|\\w*Error',z)][:15])+f'\nNicht hochgeladen. Mehr in {L}')
print(f'Prüfung in Ordnung ({time.time()-t:.0f} s)')
if '--nur-pruefen' in sys.argv: sys.exit()
lauf('git','add','-A'); lauf('git','-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-qm',f'Lerngarage {v}: {text}')
c,o=lauf('git','push','origin','HEAD:main')
if c: ende('Hochladen fehlgeschlagen: '+o[-300:])
h=lauf('git','rev-parse','HEAD')[1]
for _ in range(36):
    time.sleep(5); s=lauf('gh','run','list','-R','ai-coder-07062/lerngarage','-c',h,'-L','1','--json','status,conclusion','-q','.[]|.status+" "+.conclusion')[1]
    if s.startswith('completed'): print(f'{v} hochgeladen, Veröffentlichung: {s.split()[-1]}'); break
else: print(f'{v} hochgeladen, Veröffentlichung nach 3 Minuten noch nicht bestätigt')
