#!/usr/bin/env python3
"""Aufruf im Hauptordner: python3 werkzeug/version.py 2.0.1
Setzt die Version und trägt alle Dateien aus kern/ und faecher/ in index.html und sw.js ein."""
import glob,re,sys
v=sys.argv[1]; assert re.fullmatch(r'\d+\.\d+\.\d+',v)
css=['kern/kern.css']+sorted(glob.glob('faecher/*.css')); js=['ton/liste.js','kern/kern.js','kern/garage.js','kern/duell.js']+sorted(glob.glob('faecher/*.js'),key=lambda f:(f!='faecher/mathe.js',f))
def setz(f,muster,neu):
    s=open(f,encoding='utf-8').read(); s,n=re.subn(muster,lambda m:neu,s,count=1,flags=re.S); assert n==1,(f,muster); open(f,'w',encoding='utf-8').write(s)
setz('kern/kern.js',r"const VERSION='[^']+'",f"const VERSION='{v}'")
setz('sw.js',r"const V='[^']+'",f"const V='zahlenstrasse-{v}'")
setz('sw.js',r"const D=\[.*?\];","const D="+str(['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']+css+js)+';')
setz('sw.js',r"const T=\[.*?\];",'const T='+str(sorted(glob.glob('ton/*.bin')))+';')
setz('index.html',r'<!-- AUTO-CSS -->.*?<!-- /AUTO-CSS -->','<!-- AUTO-CSS -->\n'+'\n'.join(f'<link rel="stylesheet" href="{f}">' for f in css)+'\n<!-- /AUTO-CSS -->')
setz('index.html',r'<!-- AUTO-JS -->.*?<!-- /AUTO-JS -->','<!-- AUTO-JS -->\n'+'\n'.join(f'<script src="{f}"></script>' for f in js)+'\n<!-- /AUTO-JS -->')
print('Version',v,css+js)
