// Prüft jede Markierung gegen eine unabhängig nachgerechnete Tabelle
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:760}});p.setDefaultTimeout(5000);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.route('**/index.html',async r=>{const f=require('fs').readFileSync(__dirname+'/../dist/index.html','utf8');r.fulfill({contentType:'text/html',body:f.replace("render();cloud();","render();cloud();window.T_={six,kampf,list,table,curS,cN,U,get W(){return W},today,zone,euZone,D,DOW:WD};")})});
await p.goto('file://'+__dirname+'/../dist/index.html');await p.fill('#s-home','Dortmund');await p.waitForTimeout(80);await p.click('#s-home-l button');await p.click('#sf [type=submit]');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>Object.keys(T_.D.L).filter(l=>T_.D.L[l].l===1).map(l=>l+' '+T_.euZone(l).join('/')).join(', ')));
for(const t of['Oktober','Februar','Mai']){await p.selectOption('#jump',{index:await p.evaluate(t=>[...document.querySelector('#jump').options].findIndex(o=>o.text.includes('Monat: '+t)),t)});await p.waitForTimeout(150);await p.click('[data-a=skip]');await p.waitForTimeout(400);if(await p.$('dialog[open]'))await p.keyboard.press('Escape');
 console.log(t,await p.evaluate(()=>{const{six,kampf,list,table,curS,cN,U,W,today,zone,euZone,D}=T_,L=list(U.vp,{q:'',rad:0,cc:'',lv:0,der:0,six:0,neu:0,star:0,sort:'t'}),c={},ex=[];let bad=0,nb=0;
  const lz={},eins={};for(const m of L){if(m.cup||!W.S[m.k])continue;const s=W.S[m.k].find(s=>s.m[s.m.length-1].d>=m.d),T=table(s,today()),n=T.length,[u,d]=zone(m.k),[cl,ec]=euZone(m.k),lv=D.L[m.k].l;lz[lv]=(lz[lv]||0)+1;
   // unabhängig: Punkte der Mannschaft gegen den letzten Platz drinnen bzw. den ersten draußen
   const nah=(i,B)=>{const j=T.findIndex(x=>x.i===i),p=T[j].p;return T[j].sp>=4&&(j+1<=B?p<=T[B].p+3:p>=T[B-1].p-3)},G={Titelrennen:lv===1?u:0,Aufstiegskampf:lv===1?0:u,'Kampf um die CL':cl>u?cl:0,'Kampf um Europa':ec>cl&&ec>u?ec:0,Abstiegskampf:d?n-d:0};
   const da=i=>Object.keys(G).filter(z=>G[z]&&nah(i,G[z])),x=da(m.h),y=da(m.a),z=x.find(q=>y.includes(q)),soll=z?z:[x[0]&&x[0]+m.h,y[0]&&y[0]+m.a].filter(Boolean).join(),K=kampf(m),ist=K.map(([q,i])=>q+(i===null?'':i)).join();
   const nb1=Math.abs(T.findIndex(q=>q.i===m.h)-T.findIndex(q=>q.i===m.a))===1,x6=six(m);if(nb1)nb++;if(soll!==ist||!!x6!==!!(nb1&&z))bad++;
   K.forEach(q=>c[q[0]]=(c[q[0]]||0)+1);if(K.length)eins[lv]=(eins[lv]||0)+1;if(x6)c['6-Punkte']=(c['6-Punkte']||0)+1;if(lv<4&&ex.length<6&&K.length)ex.push(cN(m.h)+'-'+cN(m.a)+' '+K.map(q=>q[0]+(q[1]===null?'':':'+cN(q[1]))).join('+')+(x6?' 6P':''))}
  return JSON.stringify({Spiele:L.length,Nachbarn:nb,markiert:c,falsch:bad,Spiele_je_Liga:lz,mit_Label:eins,ex})}))}
console.log('Fehler',er);await b.close()})().catch(e=>{console.log(e);process.exit(1)})
