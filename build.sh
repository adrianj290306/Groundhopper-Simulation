#!/bin/sh
cd "$(dirname "$0")" && mkdir -p dist && python3 - <<'P'
r=lambda f:open('src/'+f,encoding='utf8').read()
js='\n'.join(r(f+'.js') for f in('engine','travel','game','ui'))
open('dist/data.js','w',encoding='utf8').write(r('data.js'))
assert '</script' not in js
open('dist/index.html','w',encoding='utf8').write(r('index.html').replace('/*CSS*/',r('style.css')).replace('/*JS*/',js))
P
# Installierbare Fassung (eigene Webadresse nötig)
mkdir -p docs && touch docs/.nojekyll && python3 src/app/icon.py docs && python3 - <<'P'
import shutil,hashlib
h=open('dist/index.html',encoding='utf8').read()
h=h.replace('<style>','<link rel="manifest" href="manifest.json">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="theme-color" content="#072d34">\n<meta name="robots" content="noindex">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Groundhopper">\n<style>',1)
h=h.replace('</body>',"<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});try{navigator.storage.persist().catch(()=>{})}catch(e){}</script>\n</body>")
open('docs/index.html','w',encoding='utf8').write(h)
for a,b in(('dist/data.js','docs/data.js'),('src/app/manifest.json','docs/manifest.json')):shutil.copy(a,b)
v=hashlib.md5((h+open('dist/data.js',encoding='utf8').read()).encode()).hexdigest()[:8]
open('docs/sw.js','w').write(open('src/app/sw.js').read().replace('VERSION',v))
P
