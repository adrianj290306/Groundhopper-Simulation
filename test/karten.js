// Schicksalskarten: Stapel, Wirkung jeder Karte, Buchungen, gleicher Stapel nach dem Laden
const fs=require('fs');const src=['data','engine','travel','game'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
new Function(src+`;D.DB.forEach(x=>{const k=dk(x[1],x[2]);if(!DERBY.has(k))DERBY.set(k,x)});
const T=(n,b,x)=>console.log(b?'ok  ':'FEHLT',n,x==null?'':x);
const cfg=o=>({home:{n:'Dortmund',lat:51.51,lon:7.46,cc:'DE'},budget:1500,vac:1,vacN:15,risk:0,car:1,fav:null,war:0,...o});
newGame(cfg(),'k0');T('erste Saison ohne Karten',!zieh());const A=S,s1=JSON.stringify(W.S.D1[0].m.slice(0,50));
goTo(W.b*1440+1);T('nach der Saison offen',!!zieh());const d1=JSON.stringify(S.draw);loadGame(JSON.parse(JSON.stringify(S)));T('Stapel nach Laden gleich',JSON.stringify(S.draw)===d1&&JSON.stringify(mkDraw())===d1);
/* Stapel über viele Seeds und Einstellungen */
let bad=0,cnt={},over=0;for(let i=0;i<600;i++){S.seed='x'+i;S.cfg=cfg({car:i%2,vac:i%3?1:0,budget:[100,400,1500,9000][i%4],home:i%5?cfg().home:{n:'Wien',lat:48.2,lon:16.37,cc:'AUT'}});const z=mkDraw();if(z.d.length!==9||z.d.filter(c=>KART[c.k].g).length!==5)bad++;z.d.forEach(c=>{cnt[c.k]=(cnt[c.k]||0)+1;if(/undefined|NaN|null/.test(kTx(c)))bad++;if(c.a&&(c.a<today()+20||c.b>=W.b||c.b<c.a))bad++;if((c.k==='dienst'||c.k==='usperre')&&WD(c.a)!==1)bad++});const w=z.d.filter(c=>c.a);w.forEach((p,i)=>w.forEach((q,j)=>{if(i<j&&p.a<=q.b&&q.a<=p.b)over++}))}
T('600 Stapel sauber',!bad&&!over,JSON.stringify(cnt));T('jede Karte kommt vor',Object.keys(KART).every(k=>cnt[k]));
/* Geld und Urlaub */
S.cfg=cfg();S.money=1500;S.vacLeft=15;S.cards=[];S.draw={y:W.y,p:[],d:[{k:'lohn',e:-150},{k:'urlm',u:-3},{k:'steuer',e:100},{k:'oma',e:20}]};ziehe(0);T('Lohn',S.money===1350);T('nicht doppelt',ziehe(0)===null);ziehe(1);T('Urlaub',S.vacLeft===12);ziehe(2);T('Steuer',S.money===1450);T('nach drei Schluss',!zieh()&&ziehe(3)===null);
S.money=60;S.draw.p=[];ziehe(0);T('nie ins Minus',S.money===30);S.money=5000;S.vacLeft=99;
/* Touren */
const all=(f,from,to)=>{const o=[];for(let d=from||today()+40;d<(to||W.b);d++)for(const m of dayMatches(d))if(T0(m)>S.t+1440&&f(m))o.push(m);return o};
const near=m=>{const v=venue(m);return hav(cfg().home.lat,cfg().home.lon,v.lat,v.lon)<250},P=(ms,o)=>planTour(ms,S.cfg,{...S.opt,...o},S.t),set=(...c)=>{S.cards=c;estC.clear()};
set();const g=all(m=>near(m)&&lvOf(m.h)<=2&&!m.cup&&!isII(m.h));const m0=g[5],b0=P([m0]);
set({k:'frei',c:m0.h});let p=P([m0]);T('Freikarte',p.total===b0.total-b0.tix&&p.tix===0);const h2=g.find(m=>m.h===m0.h&&m!==m0);p=P([m0,h2]);T('nur ein Spiel frei',p.ok&&p.tk[0].p===0&&p.tk[1].p>0);
set({k:'dauer',c:m0.h});p=P([m0,h2]);T('Dauerkarte beide frei',p.tix===0);
const dm=all(m=>near(m)&&derOf(m)&&!m.cup)[0];set({k:'derby'});T('Derbykarte',P([dm]).tix===0&&P([g.find(m=>!derOf(m))]).tix>0);
S.cfg.car=0;set();const z0=P([m0]);set({k:'bahn',v:90,r:90});p=P([m0]);T('Bahngutschein',p.gut.length===1&&p.total===Math.round(p.travel+p.bed)+p.tix-p.gut[0].e,JSON.stringify(p.gut));
const mon=S.money;runTour(p);T('Buchung stimmt',mon-S.money===p.total||Math.abs(mon-S.money-p.total)<=1,[mon-S.money,p.total]);T('Gutschein verbraucht',S.cards[0].r===90-p.gut[0].e);
S.cfg.car=1;set({k:'frei',c:h2.h});if(T0(h2)>S.t+1440){p=P([h2]);runTour(p);T('Freikarte eingelöst',S.cards[0].weg===1&&P([h2]).ok===0||S.cards[0].weg===1)}
const fut=all(m=>near(m)&&lvOf(m.h)<=3&&!m.cup),f0=fut[20];
set({k:'sperre',a:f0.d-2,b:f0.d+2});T('Stadionverbot',!P([f0]).ok,P([f0]).why);T('danach wieder erlaubt',P([fut.find(m=>m.d>f0.d+4)]).ok);T('Vorschläge meiden Sperre',!suggest('viele',f0.d-1,f0.d+1));
set({k:'werk',a:f0.d-2,b:f0.d+2});p=P([f0]);T('ohne Auto',p.ok&&p.segs.every(s=>!s.car));
S.cfg.car=0;set({k:'streik',a:f0.d-2,b:f0.d+2});p=P([f0]);T('kein Zug',!p.ok||p.segs.every(s=>s.legs.every(l=>!/bahn|regio/.test(l.x.m))),p.ok?p.segs[0].legs.map(l=>l.x.m).join():p.why);S.cfg.car=1;
/* Dienstreise: Woche mit Abendspiel am Dienstort suchen */
const we=all(m=>m.c==='DE'&&WD(m.d)>=1&&WD(m.d)<=4&&m.t>=1100&&!isII(m.h)&&!near(m)&&!m.v).slice(0,40);let okd=0,neind=0,fern=0;for(const m of we){const a=m.d-(WD(m.d)-1);set({k:'dienst',a,b:a+3,c:m.h});const q=P([m]);if(q.ok){okd++;if(q.vac||q.km>60||q.home.n!==D.C[m.h][8])neind++}const x=all(y=>y.d===a-2&&near(y))[0],y=all(y=>y.d===a+5&&near(y))[0];if(x&&P([x]).ok&&y&&P([y]).ok)fern++;if(P([m,...(y?[y]:[])]).ok&&y)neind++}
T('Dienstreise, Spiele vor Ort',okd>0&&!neind,[we.length,okd,neind,'Wochenenden davor/danach',fern]);
set({k:'usperre',a:we[0].d-(WD(we[0].d)-1),b:we[0].d+20});const far=all(m=>m.c!=='DE'&&WD(m.d)===3&&m.d<=we[0].d+20&&m.d>=we[0].d,we[0].d,we[0].d+20)[0];if(far)T('Urlaubssperre',!P([far]).ok,P([far]).why);
/* Einstellung aus, alte Spielstände */
S.cfg.kart=0;S.draw={y:W.y,d:[],p:[]};T('abgeschaltet',!zieh());const o=JSON.parse(JSON.stringify(S));delete o.cards;delete o.draw;o.cfg.kart=undefined;loadGame(o);T('alter Spielstand läuft',!zieh()&&KA().length===0);goTo(W.b*1440+1);T('dann mit Karten',!!zieh())`)();
