// Schicksalskarten: Stapel, Wirkung jeder Karte, Buchungen, gleicher Stapel nach dem Laden
const fs=require('fs');const src=['data','engine','travel','game'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
new Function(src+`;D.DB.forEach(x=>{const k=dk(x[1],x[2]);if(!DERBY.has(k))DERBY.set(k,x)});
const T=(n,b,x)=>console.log(b?'ok  ':'FEHLT',n,x==null?'':x);
const cfg=o=>({home:{n:'Dortmund',lat:51.51,lon:7.46,cc:'DE'},budget:1500,vac:1,vacN:15,risk:0,car:1,fav:null,war:0,...o});
newGame(cfg(),'k0');T('erste Saison ohne Karten',!zieh());const A=S,s1=JSON.stringify(W.S.D1[0].m.slice(0,50));
goTo(W.b*1440+1);T('nach der Saison offen',!!zieh());const d1=JSON.stringify(S.draw);loadGame(JSON.parse(JSON.stringify(S)));T('Stapel nach Laden gleich',JSON.stringify(S.draw)===d1&&JSON.stringify(mkDraw())===d1);
/* Stapel über viele Seeds und Einstellungen */
let bad=0,cnt={},over=0;const gz={};for(let i=0;i<1500;i++){S.seed='x'+i;S.cfg=cfg({car:i%2,vac:i%3?1:0,budget:[100,400,1500,9000][i%4],home:i%5?cfg().home:{n:'Wien',lat:48.2,lon:16.37,cc:'AUT'}});const z=mkDraw();if(z.d.length!==9)bad++;const gu=z.d.filter(c=>KART[c.k].g===1).length;gz[gu]=(gz[gu]||0)+1;z.d.forEach(c=>{cnt[c.k]=(cnt[c.k]||0)+1;if(/undefined|NaN|null/.test(kTx(c)))bad++;if(c.a&&(c.a<today()+20||c.b>=W.b||c.b<c.a))bad++;if((c.k==='dienst'||c.k==='usperre')&&WD(c.a)!==1)bad++});const w=z.d.filter(c=>c.a);w.forEach((p,i)=>w.forEach((q,j)=>{if(i<j&&!lang(p)&&!lang(q)&&p.a<=q.b&&q.a<=p.b)over++}))}
T('1500 Stapel sauber',!bad&&!over,[bad,over]);console.log('gute Karten je Stapel',JSON.stringify(gz));T('jede Karte kommt vor',Object.keys(KART).every(k=>cnt[k]),Object.keys(KART).length+' Karten');
/* Geld und Urlaub */
S.cfg=cfg();S.money=1500;S.vacLeft=15;S.cards=[];S.seas=[];S.draw={y:W.y,p:[],d:[{k:'lohn',e:-150},{k:'urlm',u:-3},{k:'steuer',e:100},{k:'oma',e:20}]};ziehe(0);T('Lohn',S.money===1350);T('nicht doppelt',ziehe(0)===null);ziehe(1);T('Urlaub',S.vacLeft===12);ziehe(2);T('Steuer',S.money===1450);T('nach drei Schluss',!zieh()&&ziehe(3)===null);
S.money=60;S.draw.p=[];ziehe(0);T('nie ins Minus',S.money===30);S.money=5000;S.vacLeft=99;
/* Nachschlag und Schutzengel */
S.cards=[];S.money=1000;S.vacLeft=10;S.draw={y:W.y,p:[],d:[{k:'noch'},{k:'lohn',e:-100},{k:'krypto',e:-300},{k:'engel'},{k:'urlm',u:-3},{k:'oma',e:20}]};ziehe(0);ziehe(1);ziehe(2);T('Nachschlag lässt weiterziehen',!!zieh());ziehe(3);T('Engel nimmt die teuerste zurück',S.money===900&&S.cards[2].nix===1&&!S.cards[1].nix,S.money);ziehe(4);T('Ende nach fünf',!zieh()&&S.vacLeft===7);
S.cards=[];S.money=1000;S.draw={y:W.y,p:[],d:[{k:'engel'},{k:'urlm',u:-3},{k:'lohn',e:-100}]};ziehe(0);ziehe(1);T('Engel vorab',S.vacLeft===7&&S.cards[1].nix===1);ziehe(2);T('Engel nur einmal',S.money===900);
/* Wetten: gewonnen, verloren, Entzug */
{const td=today(),V=(d,o)=>({y:W.y,d,s:[0,0],h:0,a:1,n:100,cc:'DE',o:'Ulm',...o}),w=(k,o)=>({k:'w_'+k,w:k,n:1,bis:td+50,e0:100,t:0,...o}),run=(c,v,d)=>{S.cards=[c];S.visits=v;S.money=500;WET=[];wetten(d);return[c.aus||0,S.money]};const q=(n,a,x)=>T('Wette '+n,JSON.stringify(a)===JSON.stringify(x),JSON.stringify(a));
q('offen',run(w('null'),[],td+50),[0,500]);q('gewonnen',run(w('null'),[V(td)],td),[1,600]);q('verpasst',run(w('null'),[],td+51),[-1,400]);q('zu spät',run(w('null'),[V(td+51)],td+52),[-1,400]);q('nie ins Minus',(S.cards=[],run(w('null',{e0:900}),[],td+51)),[-1,0]);
q('Entzug gebrochen',run(w('adv',{n:0,von:td}),[V(td+1)],td+1),[-1,400]);q('Entzug geschafft',run(w('adv',{n:0,von:td}),[V(td+60)],td+60),[1,600]);q('Doppler',run(w('dopp'),[V(td),V(td)],td),[1,600]);q('Alphabet',run(w('abc',{n:3}),[V(td),V(td,{o:'Örebro'}),V(td,{o:'Oslo'})],td),[0,500]);q('Tore',run(w('tore'),[V(td,{s:[5,2]})],td),[1,600]);
let tb=0;for(const k in WETT)for(const B of[200,900,3000,9000]){S.cfg.budget=B;const c={k:'w_'+k,...KART['w_'+k].mk(rng('t',k,B),B)};if(/undefined|NaN/.test(kTx(c)))tb++;run(c,[V(td)],td)}T('Wetttexte',!tb,kTx({k:'w_derby',...KART.w_derby.mk(rng('a'),3000)}));S.cfg=cfg();S.visits=[];S.money=5000;S.vacLeft=99}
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
/* neue Wirkungen */
set();const fa=fut.filter(m=>m.d>f0.d).find(m=>{const q=P([m]);return q.ok&&q.segs[0].car&&q.travel>8}),n0=P([fa]);set({k:'mitf',h:.5});p=P([fa]);T('Fahrgemeinschaft',p.gut[0]&&Math.abs(p.gut[0].e-n0.travel/2)<=1,JSON.stringify(p.gut));set({k:'infl'});T('Wucher',Math.abs(P([fa]).tix-n0.tix*1.5)<=1,[n0.tix,P([fa]).tix]);
S.cfg.car=0;set({k:'bc100',a:f0.d-2,b:f0.d+20});p=P([f0]);T('BahnCard 100',p.gut.length===1&&p.total<=p.tix+p.bed+1,[p.total,p.tix]);set({k:'bahn',v:50,r:50,},{k:'bc100',a:f0.d-2,b:f0.d+20});{const m=S.money;runTour(P([f0]));T('Gutschein bleibt bei BahnCard 100',S.cards[0].r===50&&!Number.isNaN(S.money))}S.cfg.car=1;
const f1=fut.filter(m=>m.d>f0.d+5);set({k:'bundes',a:0,b:1e6});const lo=all(m=>near(m)&&lvOf(m.h)===4&&!m.cup)[3];T('Bundesweit',!P([f1[0]]).ok&&P([lo]).ok,P([f1[0]]).why);set({k:'platz'});const ob=all(m=>near(m)&&lvOf(m.h)>=5&&!m.cup&&m.c==='DE').filter(m=>m.d>S.t/1440+3);T('Platzwart mehrfach',P([ob[3]]).tix===0&&P([lo]).tix>0);
set({k:'hausv',c:f1[0].h});T('Hausverbot',!P([f1[0]]).ok&&P([f1.find(m=>m.h!==f1[0].h)]).ok);const nl=all(m=>m.c==='NED'&&!m.cup)[30];set({k:'einr',l:'NED'});T('Einreise',!P([nl]).ok,P([nl]).why);set({k:'knie',a:0,b:1e6});T('Knie',!P([nl]).ok&&P([f1.find(m=>{const v=venue(m);return hav(51.51,7.46,v.lat,v.lon)<90})]).ok);
const uk=all(m=>m.c==='ENG'&&!m.cup)[30];set({k:'angst',a:uk.d-9,b:uk.d+9});p=P([uk]);T('Flugangst',!p.ok||p.segs.every(s=>s.legs.every(l=>l.x.m!=='flug')),p.ok?p.segs[0].legs.map(l=>l.x.m).join():p.why);
set({k:'sperre',a:0,b:1e6,nix:1});T('aufgehobene Sperre wirkt nicht',P([f1[0]]).ok);
set({k:'blog',pro:10});{const x=f1.find(m=>isNew(m)&&P([m]).ok),q=P([x]),m=S.money;const r=runTour(q);T('Blog zahlt',S.money===m-Math.round(q.total)+10*r.vis.filter(v=>v.nw).length||Math.abs(S.money-(m-q.total+10))<=1,[m-S.money,q.total])}
/* Dienstreise: Woche mit Abendspiel am Dienstort suchen */
const we=all(m=>m.c==='DE'&&WD(m.d)>=1&&WD(m.d)<=4&&m.t>=1100&&!isII(m.h)&&!near(m)&&!m.v).slice(0,40);let okd=0,neind=0,fern=0;for(const m of we){const a=m.d-(WD(m.d)-1);set({k:'dienst',a,b:a+3,c:m.h});const q=P([m]);if(q.ok){okd++;if(q.vac||q.km>60||q.home.n!==D.C[m.h][8])neind++}const x=all(y=>y.d===a-2&&near(y))[0],y=all(y=>y.d===a+5&&near(y))[0];if(x&&P([x]).ok&&y&&P([y]).ok)fern++;if(P([m,...(y?[y]:[])]).ok&&y)neind++}
T('Dienstreise, Spiele vor Ort',okd>0&&!neind,[we.length,okd,neind,'Wochenenden davor/danach',fern]);
set({k:'usperre',a:we[0].d-(WD(we[0].d)-1),b:we[0].d+20});const far=all(m=>m.c!=='DE'&&WD(m.d)===3&&m.d<=we[0].d+20&&m.d>=we[0].d,we[0].d,we[0].d+20)[0];if(far)T('Urlaubssperre',!P([far]).ok,P([far]).why);
/* Einstellung aus, alte Spielstände */
S.cfg.kart=0;S.draw={y:W.y,d:[],p:[]};T('abgeschaltet',!zieh());const o=JSON.parse(JSON.stringify(S));delete o.cards;delete o.draw;o.cfg.kart=undefined;loadGame(o);T('alter Spielstand läuft',!zieh()&&KA().length===0);goTo(W.b*1440+1);T('dann mit Karten',!!zieh())`)();
