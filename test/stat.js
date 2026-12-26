// Statistik und Saisonfilter über den Saisonwechsel gegen den Spielstand nachrechnen
const {chromium}=require('playwright');(async()=>{const O=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:760}});p.setDefaultTimeout(4000);const er=[];p.on('pageerror',e=>er.push(e.message));const w=n=>p.waitForTimeout(n);
await p.goto('file://'+__dirname+'/../dist/index.html');await p.fill('#s-home','Dortmund');await w(80);await p.click('#s-home-l button');await p.fill('#s-bud','9000');await p.click('#sf [type=submit]');await w(300);
const nav=async h=>{await p.evaluate(h=>location.hash=h,h);await w(150)},Tb=['ueb','stat','tab','sp'],ov=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),bad=()=>p.evaluate(()=>/NaN|undefined|Infinity|null/.test(document.querySelector('#main').innerText));
await nav('logbuch');for(const t of Tb)await p.click(`[data-a=lo][data-v=${t}]`);console.log('leer ok',!await bad());
await nav('spiele');let vorbei=0,nach=0;for(let i=0;i<260&&nach<8;i++){if(await p.$('dialog[open] button.kt')){await p.click('dialog button.kt');await w(20);continue}if(await p.$('dialog[open]')){if(/vorbei/.test(await p.textContent('#dlt')))vorbei++;await p.click('dialog .b.p');await w(40);continue}
 const zu=await p.$('.nb .b.p');if(zu&&!(await p.$('#bar:visible'))){await zu.click();await w(60);await nav('spiele');continue}
 if(i%3===0||vorbei){await p.click('#bar');await p.click(`dialog [data-v=${i%3?'viele':'fern'}]`);await w(60);const g=await p.$('dialog #go:not([disabled])');if(g){await g.click();await w(60);if(vorbei)nach++;continue}await p.keyboard.press('Escape');await w(30)}
 if(i>40&&!vorbei){const o=await p.evaluate(()=>[...document.querySelector('#jump').options].map((o,i)=>/Monat/.test(o.text)?i:-1).filter(i=>i>0));if(o.length){await p.selectOption('#jump',{index:o[Math.min(o.length-1,2)]});await w(60)}}
 await p.click('[data-a=skip]');await w(30)}
if(await p.$('dialog[open]'))await p.keyboard.press('Escape');await nav('logbuch');const D=await p.evaluate(()=>{const s=JSON.parse(localStorage['ghs-save']);return{v:s.visits.filter(v=>!v.off).map(v=>({y:v.y,s:v.s,h:v.h,a:v.a,n:v.n,km:v.km,g:v.g})),led:s.led.filter(l=>l.c!=='budget').reduce((a,l)=>a+l.e,0)}});
const Y=[...new Set(D.v.map(v=>v.y))];console.log('Saisons',Y,'Spiele',Y.map(y=>D.v.filter(v=>v.y===y).length),'Saisonwechsel',vorbei);
const num=t=>+t.replace(/[^\d,-]/g,'').replace(',','.');let bigOk=1,over=0,nan=0,q3=1;const aus=[];
for(const y of['',...Y]){await p.selectOption('#sy',String(y));const V=D.v.filter(v=>!y||v.y===y);
 const B=(await p.$$eval('.big strong',x=>x.map(e=>e.textContent))).map(num);if(B[0]!==V.length||B[1]!==new Set(V.map(v=>v.g)).size||B[2]!==new Set(V.flatMap(v=>[v.h,v.a])).size||B[5]!==V.reduce((a,v)=>a+v.s[0]+v.s[1],0)||B[6]!==V.reduce((a,v)=>a+v.km,0))bigOk=0;
 for(const t of Tb){await p.click(`[data-a=lo][data-v=${t}]`);await w(40);over=Math.max(over,await ov());if(await bad())nan++;
  if(t==='stat'){const S=await p.evaluate(()=>[...document.querySelectorAll('.sb strong')].reduce((a,e)=>a+ +e.textContent,0));if(S!==V.length)bigOk=0;aus.push(await p.evaluate(()=>[...document.querySelectorAll('.li')].find(e=>e.textContent.startsWith('Kosten pro Spiel')).querySelector('.mut').textContent));
   await p.evaluate(()=>{document.querySelector('.chips').scrollIntoView()});await p.screenshot({path:`${O}/st${y||'all'}.png`,fullPage:true})}
  if(t==='tab'){await p.selectOption('#es','q');const m=await p.$$eval('#ew tbody tr',x=>x.map(r=>+r.cells[2].textContent));if(m.some(n=>n<3))q3=0;const c={};V.forEach(v=>[v.h,v.a].forEach(i=>c[i]=(c[i]||0)+1));if(m.length!==Math.min(15,Object.values(c).filter(n=>n>=3).length))q3=0;console.log(y||'alle','ab 3 Spielen',m.length);await p.selectOption('#es','p')}}}
console.log('Kennzahlen',!!bigOk,'ab-3-Regel',!!q3,'Überlauf',over,'NaN',nan,'Ausgaben',aus.join(' / '),'Soll gesamt',D.led);
await nav('karte');for(const y of['',Y[0]]){await p.selectOption('#sy',String(y));await w(80);console.log('Karte',y||'alle',await p.textContent('.pg h1'),'Überlauf',await ov(),await bad())}
await p.setViewportSize({width:1280,height:900});await p.selectOption('#sy','');await nav('logbuch');await p.click('[data-a=lo][data-v=stat]');await w(100);await p.screenshot({path:O+'/stdesk.png',fullPage:true});
await p.click('[data-a=syg]');console.log('Sprung in Saison',await p.inputValue('#sy'));console.log('Fehler',er);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
