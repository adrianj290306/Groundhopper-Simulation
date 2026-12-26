/* Spielstand und Spielregeln */
let S=null;
const today=()=>Math.floor(S.t/1440);
const known=m=>TE(m)<=S.t;
const cfgOf=()=>S.cfg;
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €';
function newGame(c,seed){
  S={v:1,sw:2026,fv:2025,nv:2026,n2:2026,seed:seed||Math.random().toString(36).slice(2,9),cfg:c,money:c.budget,vacLeft:c.vacN||0,y:2026,sel:[],opt:defOpt(),visits:[],led:[],stars:[],ach:{},goals:[],seas:[],tn:0,ts:Date.now()};
  initWorld(S.seed,!!c.risk,S.sw,S.fv,S.nv,S.n2);S.t=W.a*1440+480;startSeason(1);return S}
const defOpt=()=>({pref:'normal',buf:45,bed:c0()});
const c0=()=>'hostel';
function book(txt,e,cat,d){S.led.push({d:d==null?today():d,x:txt,e:Math.round(e),c:cat});S.money=Math.round(S.money-e)}
function startSeason(first){const c=S.cfg;
  if(!first){S.money+=c.budget;S.vacLeft=c.vacN||0;S.led.push({d:today(),x:'Neues Jahresbudget',e:-c.budget,c:'budget'})}
  else S.led.push({d:today(),x:'Startbudget',e:-c.budget,c:'budget'});
  if(c.bc&&c.bcPay)book('BahnCard 50',244,'abo');if(c.dt&&c.dtPay)book('Deutschlandticket, 12 Monate',756,'abo');
  S.goals=mkGoals();S.y=W.y}
function loadGame(o){S=o;S.opt=Object.assign(defOpt(),S.opt);if(!S.sw)S.sw=S.y+1;if(!S.fv)S.fv=S.y;if(!S.nv)S.nv=S.y+1;if(!S.n2)S.n2=S.y+1;initWorld(S.seed,!!S.cfg.risk,S.sw,S.fv,S.nv,S.n2);let g=0;while(W.y<S.y&&g++<80)endYear();return S}
/* Zeit vorstellen, über den 1. Juli hinweg mit Saisonwechsel */
function goTo(t){let sum=null;S.t=Math.max(S.t,Math.round(t));while(S.t>=W.b*1440){sum=closeSeason();endYear();startSeason()}return sum}
function closeSeason(){const vs=S.visits.filter(v=>v.y===W.y),o={y:W.y,n:vs.length,g:vs.filter(v=>v.nw).length,km:Math.round(vs.reduce((s,v)=>s+(v.km||0),0)),left:S.money,goals:S.goals.map(g=>({x:goalTxt(g),ok:!!g.ok})),
    ch:['D1','D2','D3'].map(l=>finalOrder(W.S[l][0])[0]),dfb:W.cups.DFB.win,cl:W.cups.UCL.win,up:W.o.D2.slice(0,2).concat(W.relW1!==W.o.D1[15]?[W.o.D2[2]]:[]),dn:W.o.D1.slice(16).concat(W.relW1!==W.o.D1[15]?[W.o.D1[15]]:[])};
  /* Bundesliga: Endplatz gegen Erwartung aus der Grundstärke ohne Phase und Form */
  const fo=finalOrder(W.S.D1[0]),ex=fo.slice().sort((p,q)=>(W.str[q]-drift(q))-(W.str[p]-drift(p))),df=fo.map((i,k)=>[i,ex.indexOf(i)+1,k+1]).sort((p,q)=>(q[1]-q[2])-(p[1]-p[2])),z=df[df.length-1];if(df[0][1]-df[0][2]>3)o.sur=df[0];if(o.sur&&z[2]-z[1]>3)o.flop=z;
  const f=S.cfg.fav;if(f!=null){for(const l in W.T)if(W.T[l].includes(f)){const s=W.S[l][0];o.fav={l,p:table(s,1e9).findIndex(x=>x.i===f)+1}}}
  S.seas.push(o);return o}
/* sichtbar? Auslosung noch offen, Nachholtermin noch unbekannt, Reisewarnung */
function visible(m){const n=today();if(m.rev!=null&&n<m.rev)return false;if(!m.ph&&m.cx&&n<=m.cx.d)return false;return true}
const locked=m=>!S.cfg.war&&WARN.has(venue(m).cc);
const frostP=m=>S.cfg.risk&&m.c==='DE'&&m.lv>=3&&!m.mv?icy(m):0;
function dayMatches(d){return(W.day.get(d)||[]).filter(visible)}
function getSel(s){return(W.day.get(s.d)||[]).find(m=>m.i===s.i)}
const VG=()=>{const s=new Map();for(const v of S.visits)if(!v.off)s.set(v.g,(s.get(v.g)||0)+1);return s};
let VGc=null,VGn=-1;const seenG=()=>{if(VGn!==S.visits.length||!VGc||VGc.S!==S){VGc=VG();VGc.S=S;VGn=S.visits.length}return VGc};
const isNew=m=>!seenG().has(venue(m).g);
/* Vereine, die ich spielen gesehen habe, egal ob daheim oder auswärts: Verein -> Anzahl */
let SCM=null;function seenC(){const k=S.visits.length+'|'+(S.visits.length?S.visits[S.visits.length-1].i:'');if(SCM&&SCM.s===S&&SCM.k===k)return SCM.m;const m=new Map();for(const v of S.visits)if(!v.off)for(const i of[v.h,v.a])m.set(i,(m.get(i)||0)+1);SCM={s:S,k,m};return m}
const teamSeen=i=>seenC().has(i);
const clubSeen=i=>seenG().has(gKey(i));
/* Bedeutung eines Spiels von 0 bis 100 */
function heat(m){const d=derOf(m),x=(W.str[m.h]+W.str[m.a])/2;return Math.min(100,Math.round(x*.72+(d?d[3]*9:0)+(m.rn==='Finale'?18:m.rn==='Halbfinale'?10:0)+(m.k==='UCL'?8:0)))}
function curPlan(){const ms=S.sel.map(getSel).filter(Boolean);return ms.length?planTour(ms,S.cfg,S.opt,S.t):null}
const estC=new Map();
function est(m){const k=S.tn+m.i+m.d+S.opt.pref+S.opt.bed+S.opt.buf+(S.t>m.d*1440-4320?S.t:0);if(estC.has(k))return estC.get(k);const p=planTour([m],S.cfg,{pref:S.opt.pref,buf:S.opt.buf,bed:S.opt.bed},S.t);if(estC.size>6000)estC.clear();estC.set(k,p);return p}
/* Tour durchführen */
function runTour(p){
  const r=rng(S.seed,'tour',S.tn,S.t),rk=S.cfg.risk,ev=[],res=[];S.tn++;const newV=[],tid=S.tn;let extra=0,shift=0;
  for(const s of p.segs){let kmS=s.legs.reduce((a,l)=>a+l.x.km,0)/s.ms.length;
    for(const l of s.legs){const[dl,g]=rk?delay(l.x.m,l.x.h,r):[0,-1],arr=l.arr+dl,wh=l.home?'nach Hause':'nach '+l.to.o;
      if(dl>=8)ev.push({t:l.dep,b:g>0,x:g===2?`${{auto:'Panne mit dem Auto',bahn:'Zug ausgefallen',regio:'Zug ausgefallen',bus:'Bus kommt nicht',flug:'Flug gestrichen, umgebucht'}[l.x.m]}: ${Math.round(dl)} Minuten später ${wh}`:`${{auto:'Stau',bahn:'Verspätung im Fernverkehr',regio:'Anschluss verpasst',bus:'Bus im Stau',flug:'Flug verspätet'}[l.x.m]}: ${Math.round(dl)} Minuten später ${wh}`});
      if(g===2){const e=l.x.m==='auto'?70+r()*90:l.home?hotBase(l.from.cc)[0]:0;if(e){extra+=e;ev.push({t:l.dep,b:1,x:l.x.m==='auto'?`Pannendienst und Ersatzteil: ${eur(e)}`:`Ungeplante Nacht unterwegs: ${eur(e)}`})}if(l.home)shift=Math.max(shift,dl)}
      if(l.home)continue;const m=l.m,late=arr-T0(m),v=venue(m),tk=ticket(m),dx=derOf(m);
      const o={i:m.i,d:m.d,t:m.t,y:W.y,k:m.k,kn:compName(m.k),c:m.c,lv:m.cup?0:m.lv,rn:m.rn||(m.r+1)+'. Spieltag',h:m.h,a:m.a,hn:cN(m.h),an:cN(m.a),g:v.g,st:v.st,o:v.o,cc:v.cc,lat:v.lat,lon:v.lon,n:tk.n,p:tk.p,km:Math.round(kmS),tr:tid,via:l.x.m,hl:lvOf(m.h)};
      if(dx)o.der=[dx[0],dx[3]];
      if(m.ph){o.off='Platz gesperrt';extra-=tk.p;ev.push({t:T0(m),b:1,x:`${cN(m.h)} – ${cN(m.a)}: Platz gefroren, Spiel kurzfristig abgesagt. Eintritt gibt es zurück.`})}
      else if(late>45){o.off='verpasst';ev.push({t:T0(m),b:1,x:`${cN(m.h)} – ${cN(m.a)} verpasst. Ankunft ${Math.round(late)} Minuten nach Anstoß, der Ground zählt nicht.`})}
      else{if(late>0)o.lt=Math.round(late);o.s=m.s;if(m.x)o.x=m.x;if(m.agg)o.agg=m.agg}
      newV.push(o)}}
  const seen=new Map(seenG());const g0=new Set(S.visits.filter(v=>!v.off).map(v=>v.cc));for(const o of newV)if(!o.off){if(!seen.has(o.g)){o.nw=1;seen.set(o.g,1)}if(!g0.has(o.cc)){o.nc=o.cc==='DE'?0:1;g0.add(o.cc)}}
  const d=Math.floor(p.dep/1440),nm=newV.map(v=>v.o).filter((x,i,a)=>a.indexOf(x)===i).join(', ');
  book('Fahrt: '+nm,p.travel,'fahrt',d);if(p.bed>=1)book(`Übernachtung (${p.nights}): ${nm}`,p.bed,'bett',d);if(p.tix)book('Eintritt: '+nm,p.tix,'karten',d);if(Math.round(extra))book('Unvorhergesehenes: '+nm,extra,'pech',d);
  if(S.cfg.vac)S.vacLeft=Math.round((S.vacLeft-p.vac)*2)/2;
  S.visits.push(...newV);const a0=Object.keys(S.ach).length;S.sel=[];S.opt=Object.assign(defOpt(),{pref:S.opt.pref,buf:S.opt.buf,bed:S.opt.bed});
  const ach=checkAch(Math.floor(p.arr/1440)),goals=checkGoals();const ids=new Set(p.ms.map(m=>m.i));S.stars=S.stars.filter(x=>!ids.has(x));
  const sum=goTo(p.arr+shift+20);
  return{p,vis:newV,ev,ach,goals,extra:Math.round(extra),cost:p.total+Math.round(extra),sum}}
/* Auswertung */
function stats(vs){const v=(vs||S.visits).filter(x=>!x.off),u=f=>new Set(v.map(f)).size;
  const land={},clubs={};v.forEach(x=>{land[x.cc]=(land[x.cc]||0)+1;clubs[x.h]=clubs[x.a]=1});
  return{n:v.length,g:u(x=>x.g),vn:Object.keys(clubs).length,cc:u(x=>x.cc),ders:v.filter(x=>x.der).length,dn:u(x=>x.der?dk(x.h,x.a):'')-(v.some(x=>!x.der)?1:0),goals:v.reduce((s,x)=>s+x.s[0]+x.s[1],0),km:v.reduce((s,x)=>s+x.km,0),land,lv:l=>v.filter(x=>x.lv===l).length,v}}
const vbOf=v=>D.C[v.h][6]==='DE'?D.C[v.h][9]:null;
const ligaDone=l=>{const T=W.T[l],n=T.filter(clubSeen).length;return[n,T.length]},ligaTeams=l=>{const T=W.T[l];return[T.filter(teamSeen).length,T.length]};
const sameDay=v=>{const c={};v.forEach(x=>c[x.d]=(c[x.d]||0)+1);return Math.max(0,...Object.values(c))};
const ACH=[
['erst','Erster Ground','Das erste Spiel besucht',s=>s.n/1],['g10','Zweistellig','10 verschiedene Grounds',s=>s.g/10],['g25','Viertelhundert','25 verschiedene Grounds',s=>s.g/25],['g50','Halbes Hundert','50 verschiedene Grounds',s=>s.g/50],['g100','Hunderter-Club','100 verschiedene Grounds',s=>s.g/100],['g250','Lebenswerk','250 verschiedene Grounds',s=>s.g/250],
['dop','Doppelpack','2 Spiele an einem Tag',s=>sameDay(s.v)/2],['trip','Dreier an einem Tag','3 Spiele an einem Tag',s=>sameDay(s.v)/3],
['tour4','Vierer-Tour','4 Spiele auf einer Tour',s=>{const c={};s.v.forEach(x=>c[x.tr]=(c[x.tr]||0)+1);return Math.max(0,...Object.values(c))/4}],
['aus','Über die Grenze','Erstes Spiel im Ausland',s=>s.v.filter(x=>x.cc!=='DE').length],['c5','Fünf Fahnen','5 Länder',s=>s.cc/5],['c10','Zehn Fahnen','10 Länder',s=>s.cc/10],['c25','Halb Europa','25 Länder',s=>s.cc/25],
['uk','British Isles','England, Schottland, Wales, Nordirland und Irland',s=>['ENG','SCO','WAL','NIR','IRL'].filter(c=>s.land[c]).length/5],['nord','Nordlicht','Ein Spiel nördlich des Polarkreises',s=>s.v.some(x=>x.lat>66.5)?1:0],['insel','Inselhopper','Spiele auf 4 Inseln oder Inselstaaten',s=>new Set(s.v.map(x=>land(x)).filter(l=>/^(IS|FO|MT|CY|SIZ|SAR|KOR|KRE|BAL|KAN|MAD|AZO|AX|IE)$/.test(l))).size/4],['zwerg','Zwergstaaten','Andorra, San Marino, Gibraltar und Luxemburg',s=>['AND','SMR','GIB','LUX'].filter(c=>s.land[c]).length/4],
['alle6','Pyramide','Alle sechs deutschen Ligastufen',s=>[1,2,3,4,5,6].filter(l=>s.v.some(x=>x.lv===l&&x.c==='DE')).length/6],['land','Alle Verbände','Ein Spiel in jedem der 21 Landesverbände',s=>new Set(s.v.map(vbOf).filter(Boolean)).size/21],
['v25','Bunter Haufen','25 verschiedene Vereine gesehen',s=>s.vn/25],['v100','Vereinsmeier','100 verschiedene Vereine gesehen',s=>s.vn/100],['v250','Wandelndes Lexikon','250 verschiedene Vereine gesehen',s=>s.vn/250],['blv','Alle Mann gesehen','Alle 18 aktuellen Bundesligisten gesehen',()=>{const[a,b]=ligaTeams('D1');return a/b}],['bl','Bundesliga komplett','Alle 18 aktuellen Bundesliga-Grounds',()=>{const[a,b]=ligaDone('D1');return a/b}],['l2','2. Liga komplett','Alle aktuellen Zweitliga-Grounds',()=>{const[a,b]=ligaDone('D2');return a/b}],['l3','3. Liga komplett','Alle aktuellen Drittliga-Grounds',()=>{const[a,b]=ligaDone('D3');return a/b}],['ol','Eine Oberliga komplett','Alle Grounds einer Oberliga',()=>Math.max(...Object.keys(D.L).filter(l=>D.L[l].l===5).map(l=>{const[a,b]=ligaDone(l);return a/b}))],
['d1','Derbyluft','Erstes Derby',s=>s.ders],['d10','Derbysammler','10 verschiedene Derbys',s=>s.dn/10],['d30','Derbyarchiv','30 verschiedene Derbys',s=>s.dn/30],['dint','Hexenkessel','3 große Derbys im Ausland',s=>new Set(s.v.filter(x=>x.der&&x.der[1]===3&&x.cc!=='DE').map(x=>dk(x.h,x.a))).size/3],
['fin','Endspiel','Ein Pokalfinale',s=>s.v.filter(x=>x.rn==='Finale').length],['eur','Flutlichtabend','Ein Spiel im Europapokal',s=>s.v.filter(x=>x.c==='EU').length],
['tore','Torfestival','Ein Spiel mit 8 oder mehr Toren',s=>s.v.some(x=>x.s[0]+x.s[1]>=8)?1:Math.max(0,...s.v.map(x=>x.s[0]+x.s[1]))/8],['null','Geduldsprobe','Drei 0:0',s=>s.v.filter(x=>!x.s[0]&&!x.s[1]).length/3],['fam','Unter Freunden','Ein Spiel mit weniger als 60 Zuschauern',s=>s.v.some(x=>x.n<60)?1:0],['voll','Große Bühne','Ein Spiel mit mehr als 70.000 Zuschauern',s=>s.v.some(x=>x.n>70000)?1:0],
['regio','Mit Bummelzug','10 Spiele mit dem Regionalzug',s=>s.v.filter(x=>x.via==='regio').length/10],['km','Einmal um die Erde','40.000 Reisekilometer',s=>s.km/40000],['treu','Treue Seele','10 Spiele des Lieblingsvereins',s=>S.cfg.fav==null?0:s.v.filter(x=>x.h===S.cfg.fav||x.a===S.cfg.fav).length/10],['pech','Umsonst gefahren','Ein Spiel verpasst oder vor gesperrtem Platz gestanden',()=>S.visits.some(x=>x.off)?1:0]];
function checkAch(day){const s=stats(),o=[];for(const a of ACH)if(!S.ach[a[0]]&&a[3](s)>=1){S.ach[a[0]]=day||today();o.push(a)}return o}
const RANK=[[0,'Sofafan'],[60,'Gelegenheitsgast'],[200,'Wochenendfahrer'],[500,'Hopper'],[1100,'Allesfahrer'],[2200,'Länderpunktjäger'],[4000,'Groundsammler'],[7000,'Legende']];
function points(){let p=0;for(const v of S.visits){if(v.off)continue;p+=5+(v.nw?10:0)+(v.nc?25:0)+(v.der?v.der[1]*4:0)+(v.rn==='Finale'?15:0)+(v.lv>=5?3:0)}return p+Object.keys(S.ach).length*20+S.seas.reduce((s,x)=>s+x.goals.filter(g=>g.ok).length*30,0)+S.goals.filter(g=>g.ok).length*30}
const rank=p=>{let r=0;RANK.forEach((x,i)=>{if(p>=x[0])r=i});return r};
/* Saisonziele */
const GT={g:[g=>`${g.n} neue Grounds`,(g,s)=>s.v.filter(x=>x.nw).length],c:[g=>`${g.n} verschiedene Länder`,(g,s)=>s.cc],d:[g=>`${g.n} Derbys`,(g,s)=>s.ders],lv:[g=>`${g.n} Spiele in der ${g.l}. Liga oder tiefer`,(g,s)=>s.v.filter(x=>x.c==='DE'&&x.lv>=g.l).length],vb:[g=>`${g.n} Landesverbände`,(g,s)=>new Set(s.v.map(vbOf).filter(Boolean)).size],
 cc:[g=>`Ein Spiel in ${CN[g.x]}`,(g,s)=>s.land[g.x]||0],cup:[g=>`${g.n} Pokalspiele`,(g,s)=>s.v.filter(x=>x.lv===0).length],mon:[g=>`In ${g.n} verschiedenen Monaten ein Spiel`,(g,s)=>new Set(s.v.map(x=>new Date(x.d*864e5).getUTCMonth())).size],fav:[g=>`${g.n} Spiele von ${cN(g.x)}`,(g,s)=>s.v.filter(x=>x.h===g.x||x.a===g.x).length],tour:[g=>`Eine Tour mit ${g.n} Spielen`,(g,s)=>{const c={};s.v.forEach(x=>c[x.tr]=(c[x.tr]||0)+1);return Math.max(0,...Object.values(c))}]};
const goalTxt=g=>GT[g.k][0](g),goalN=g=>GT[g.k][1](g,stats(S.visits.filter(v=>v.y===W.y)));
function mkGoals(){const r=rng(S.seed,'ziele',W.y),b=S.cfg.budget,f=b<250?.25:b<500?.4:b<900?.6:b<1600?1:b<3000?1.5:b<6000?2.2:b<12000?3:4,n=S.seas.length,q=x=>Math.max(1,Math.round(x*f));
  const pool=[{k:'c',n:q(3)},{k:'d',n:q(4)},{k:'lv',n:q(6),l:5},{k:'vb',n:Math.min(16,q(6))},{k:'cup',n:q(3)},{k:'tour',n:Math.min(5,2+Math.round(f))},{k:'cc',n:1,x:['NED','BEL','CZE','DEN','POL','AUT','SUI','FRA','ENG','ITA','LUX'][r()*11|0]}];
  const o=[{k:'g',n:q(14+n)},{k:'mon',n:b<250?4:b<500?6:b<900?8:10}];if(S.cfg.fav!=null)o.push({k:'fav',n:q(3),x:S.cfg.fav});return o.concat(shuffle(pool,r).slice(0,5-o.length))}
function checkGoals(){const o=[];for(const g of S.goals)if(!g.ok&&goalN(g)>=(g.n||1)){g.ok=1;o.push(g)}return o}
/* Tourvorschläge für einen Zeitraum */
function suggest(kind,from,to){
  const h=S.cfg.home,sg=seenG();let c=[];for(let d=from;d<=to;d++)for(const m of dayMatches(d)){if(T0(m)<S.t+60||locked(m))continue;const v=venue(m),k=hav(h.lat,h.lon,v.lat,v.lon);if(k>(kind==='derby'||kind==='fern'?1900:kind==='billig'?170:330))continue;if(kind==='derby'&&!derOf(m))continue;if(kind==='fern'&&v.cc==='DE')continue;
    c.push({m,k,v:(sg.has(v.g)?3:12)+(derOf(m)?derOf(m)[3]*(kind==='derby'?12:4):0)+W.str[m.h]*.09-k*(kind==='derby'?.012:kind==='fern'?.008:.05)})}
  if(!c.length)return null;c.sort((a,b)=>b.v-a.v);c=c.slice(0,kind==='derby'||kind==='fern'?70:110);const B=S.cfg.budget,z=kind==='billig'?1:B<900?.6:Math.max(1,Math.min(5,B/2500)),cap=Math.min(S.money,(kind==='billig'?60:kind==='viele'?260:kind==='fern'?480:330)*z),lam=(kind==='billig'?.45:kind==='viele'?.1:.07)/Math.max(1,z*.7),   // reiche Hopper dürfen weiter weg
   want=kind==='viele'?4:kind==='billig'?2:3;
  const tr=ms=>{const p=planTour(ms,S.cfg,{pref:S.opt.pref,buf:S.opt.buf,bed:S.opt.bed},S.t);return p&&p.ok&&p.total<=cap&&(!S.cfg.vac||p.vac<=S.vacLeft)?p:null};
  let pool=c.map(x=>{const p=tr([x.m]);return p?{...x,g:x.v-p.total*lam}:null}).filter(Boolean).sort((a,b)=>b.g-a.g);if(!pool.length)return null;
  let best=null;for(const s of pool.slice(0,kind==='viele'?4:3)){let ms=[s.m],p=tr(ms),val=s.v;for(let q=1;q<want;q++){let bb=null;for(const x of pool.slice(0,45)){if(ms.includes(x.m)||ms.some(m=>venue(m).g===venue(x.m).g))continue;if(ms.some(m=>Math.abs(T0(m)-T0(x.m))<130))continue;const pp=tr(ms.concat(x.m));if(!pp)continue;const g=x.v+(kind==='viele'?8:0)-(pp.total-p.total)*lam;if(g>0&&(!bb||g>bb.g))bb={g,x,pp}}if(!bb)break;ms=ms.concat(bb.x.m);p=bb.pp;val+=bb.x.v+(kind==='viele'?8:0)}
    const sc=val-p.total*lam;if(!best||sc>best.sc)best={sc,p}}
  return best&&best.p}
