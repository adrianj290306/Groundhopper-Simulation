const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),out=process.argv[2];
for(const[n,w,h,dark]of[['desk',1280,860,0],['mid',720,900,0],['mob',375,760,1]].filter(x=>x[0]===process.argv[3])){const c=await b.newContext({viewport:{width:w,height:h},colorScheme:dark?'dark':'light',hasTouch:w<500});const p=await c.newPage();p.setDefaultTimeout(5000);const er=[];p.on('pageerror',e=>er.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&er.push(m.text()));
 const S=async x=>{await p.screenshot({path:`${out}/${n}-${x}.png`});const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)er.push(x+' Überlauf '+o)};
 await p.goto('file://'+__dirname+'/../dist/index.html');await p.waitForTimeout(400);await S('1start');
 await p.fill('#s-home','Dortm');await p.waitForTimeout(100);await p.click('#s-home-l button');await p.fill('#s-fav','Borussia Dort');await p.click('#s-fav-l button');await p.click('#sf button[type=submit]');await p.waitForTimeout(500);await S('2juli');
 await p.selectOption('#jump',{index:await p.evaluate(()=>[...document.querySelector('#jump').options].findIndex(o=>/Monat: September/.test(o.text)))});await p.waitForTimeout(400);
 await p.selectOption('#frad','150');await p.selectOption('#fsort','t');await p.waitForTimeout(400);await S('3sept');await p.evaluate(()=>document.querySelector('#ls').scrollIntoView());await S('3liste');
 const t0=Date.now();if(w>960)await p.click('[data-v=viele]');else{await p.click('#bar');await p.click('dialog [data-v=viele]')}await p.waitForTimeout(500);await S('4tour');console.log(n,'Vorschlag',Date.now()-t0-500,'ms');
 await p.click(w>960?'#tour #go':'dialog #go');await p.waitForTimeout(500);await S('5res');await p.click('dialog .b.p');await p.waitForTimeout(200);
 for(const t of['ligen','derbys','karte','logbuch']){await p.evaluate(t=>location.hash=t,t);await p.waitForTimeout(500);await S('6'+t)}
 await p.evaluate(()=>location.hash='spiele');await p.waitForTimeout(300);if(!await p.$('#ls .m')){await S('8leer');await p.click('#ls [data-a=wide],#ls [data-a=unf]');await p.waitForTimeout(300)}await p.click('#ls .m');await p.waitForTimeout(200);await S('7match');await p.keyboard.press('Escape');
 await p.reload();await p.waitForTimeout(700);const st=await p.textContent('#stat');console.log(n,'nach Neuladen',st,'Fehler',er)}
await b.close()})()
