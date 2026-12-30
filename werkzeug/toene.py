#!/usr/bin/env python3
"""Aufnahmen erzeugen: python3 werkzeug/toene.py <Ordner mit den Modellen>, danach version.py
Holt alle Texte aus toene() der Fächer und werkzeug/toene_extra.txt, behält ALLE vorhandenen Aufnahmen unverändert (auch von inzwischen entfernten Wörtern),
erzeugt nur fehlende und braucht die Modelle nur dafür. Nur ausführen, wenn neue Wörter eine Aufnahme brauchen. Eine schlechte neu machen: Eintrag aus ton/liste.js löschen
und prüft sie mit Spracherkennung (bis zu 18 Versuche mit wechselnder Betonung, bester gewinnt, Abweichungen werden ausgegeben).
Braucht: pip install sherpa-onnx==1.13.8 (2.x geht nicht) numpy playwright, ffmpeg. Modelle, im Ordner entpackt, von github.com/k2-fsa/sherpa-onnx/releases:
tts-models/vits-piper-de_DE-thorsten-medium, tts-models/vits-piper-de_DE-thorsten-high, tts-models/vits-piper-en_GB-cori-high, asr-models/sherpa-onnx-whisper-small"""
import difflib,functools,glob,hashlib,http.server,json,os,re,subprocess,sys,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M=sys.argv[1] if len(sys.argv)>1 else ''
STIMME={'de':['de_DE-thorsten-medium.onnx','de_DE-thorsten-high.onnx'],'en':['en_GB-cori-high.onnx']}
SATZ={'de':'Das Wort heißt.','en':'The word is.'}  # vor Einzelwörter gesetzt, weil die Spracherkennung sie allein schlecht versteht; nicht in der Aufnahme
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8140),functools.partial(H,directory=R)); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    g=p.chromium.launch(executable_path=next((x for x in('/usr/bin/google-chrome','/opt/pw-browsers/chromium') if os.path.isfile(x)),None),args=['--no-sandbox']).new_page(); g.goto('http://127.0.0.1:8140/')
    T=g.evaluate("Object.fromEntries(Object.values(FACH).filter(f=>f.toene).map(f=>f.toene()))")
for z in open(R+'/werkzeug/toene_extra.txt',encoding='utf-8'):
    if '|' in z and z[0]!='#': l,t=z.strip().split('|'); t in T[l] or T[l].append(t)
def tts(name):
    m=glob.glob(f'{M}/**/{name}',recursive=True)[0]; r=os.path.dirname(m)
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=m,tokens=r+'/tokens.txt',data_dir=r+'/espeak-ng-data'),num_threads=2)))
EIN='one two three four five six seven eight nine'.split(); ZE={w:str(i+1) for i,w in enumerate(EIN+'ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
for i,w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split()): ZE[w]=str(i*10+20); ZE.update({w+x:str(i*10+21+j) for j,x in enumerate(EIN)})
ZE['onehundred']='100'
norm=lambda t:re.sub(r'[^a-zäöüß0-9]','',t.lower())
def eine(l,E,r,t):
    best=None; satz=t.count(' ')>1; vor=np.zeros(0,np.float32) if satz else np.array(E[0].generate(SATZ[l],sid=0,speed=.95).samples,dtype=np.float32)
    for k in range(6 if satz else 18):
        e=E[k%len(E)]; a=e.generate(t if t[-1] in '.!?' else t+'.!,'[k//6]+(' ' if k%6<3 else ''),sid=0,speed=.7 if satz else (.85,.95,.75)[k%3]); x=np.array(a.samples,dtype=np.float32); st=r.create_stream()
        st.accept_waveform(a.sample_rate,np.concatenate([np.zeros(6000,np.float32),vor,np.zeros(3300,np.float32),x,np.zeros(8000,np.float32)])); r.decode_stream(st)
        h=st.result.text.strip(); h=h if satz else re.sub(r'^.*?(heißt|word is)\W*','',h,flags=re.S)
        q=max(difflib.SequenceMatcher(None,z,norm(h)).ratio() for z in(norm(t),ZE.get(norm(t),norm(t))))
        if not best or q>best[0]: best=(q,h,x,a.sample_rate)
        if q==1: break
    return best
def mp3(x,sr):
    an=np.nonzero(np.abs(x)>.012)[0]; x=x[max(0,an[0]-int(.04*sr)):an[-1]+int(.12*sr)]; x=x/np.abs(x).max()*.85
    return subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),stdout=subprocess.PIPE,check=True).stdout
def laden():
    global np,so,W
    import numpy as np,sherpa_onnx as so
    W=glob.glob(M+'/**/small-encoder.int8.onnx',recursive=True)[0].replace('encoder.int8.onnx','')
def main():
    try: ALT=json.loads(open(R+'/ton/liste.js',encoding='utf-8').read().split('TON=',1)[1].rstrip().rstrip(';'))
    except FileNotFoundError: ALT={}
    os.makedirs(R+'/ton',exist_ok=True); neu={}
    for l,texte in T.items():
        alt=ALT.get(l); b=open(f"{R}/{alt['d']}",'rb').read() if alt else b''; e=r=None; w={}; o=b''
        for t in list(dict.fromkeys([*(alt['w'] if alt else []),*texte])):
            if alt and t in alt['w']: a,n=alt['w'][t]; c=b[a:a+n]
            else:
                if not M: print('fehlt',l,t); continue
                if not e: laden(); e=[tts(n) for n in STIMME[l]]; r=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language=l,num_threads=2)
                q,h,x,sr=eine(l,e,r,t); c=mp3(x,sr); q<1 and print(f'{q:.2f} {t} -> {h}',flush=True)
            w[t]=[len(o),len(c)]; o+=c
        d=f'ton/{l}-{hashlib.sha1(o).hexdigest()[:8]}.bin'
        for f in glob.glob(f'{R}/ton/{l}-*.bin'): os.remove(f)
        open(f'{R}/{d}','wb').write(o); neu[l]={'d':d,'w':w}; print(l,len(w),'Aufnahmen',len(o)//1000,'KB')
    open(R+'/ton/liste.js','w',encoding='utf-8').write('/* erzeugt von werkzeug/toene.py */\nconst TON='+json.dumps(neu,ensure_ascii=False,separators=(',',':'))+';\n')
if __name__=='__main__': main()
