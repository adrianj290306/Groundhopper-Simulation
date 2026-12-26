const {chromium}=require('playwright');(async()=>{const O=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:760}});p.setDefaultTimeout(4000);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+__dirname+'/../dist/index.html');console.log(await p.textContent('h1'));await p.fill('#s-home','Bremen');await p.waitForTimeout(80);await p.click('#s-home-l button');await p.click('#sf [type=submit]');await p.waitForTimeout(300);
await p.evaluate(()=>location.hash='derbys');await p.waitForTimeout(200);for(const q of['Schwachhausen','Union 60','Borussia Fulda','Ostderby','Dreiländer']){await p.fill('#dq',q);await p.waitForTimeout(400);console.log(q,await p.$$eval('.li',x=>x.map(y=>y.textContent.replace(/\s+/g,' ')).slice(0,7)))}
await p.fill('#dq','Bremer');await p.waitForTimeout(3500);await p.screenshot({path:O+'/G.png'});
await p.click('#fnd');await p.fill('#vq','wema');await p.press('#vq','Enter');await p.waitForTimeout(100);console.log(await p.textContent('#cg'));
console.log('Fehler',er);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
