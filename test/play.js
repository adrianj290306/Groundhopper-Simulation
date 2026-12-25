const fs=require('fs');const src=['data','engine','travel','game'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
new Function('argv',src+`
D.DB.forEach(x=>DERBY.set(dk(x[1],x[2]),x));
newGame({name:'T',home:{n:'Kassel',lat:51.31,lon:9.49,cc:'DE'},budget:+argv[1]||1500,vac:1,vacN:12,car:1,risk:1,fav:3},argv[0]||'x1');
let mx=0,none=0,ev={};const kinds=['billig','viele','derby','fern'];let it=0;
while(S.y<(+argv[2]||2029)&&it++<400){const p0=perStart(today()),k=kinds[it%4];const t=Date.now();const p=S.money>40?suggest(k,p0,p0+perLen(p0)-1):null;mx=Math.max(mx,Date.now()-t);
 if(p&&p.total<Math.max(40,S.money*(k==='fern'?.35:.2))){const r=runTour(p);r.ev.forEach(e=>{const q=e.x.split(':')[0].slice(0,24);ev[q]=(ev[q]||0)+1});if(it<30)console.log(k,new Date(p.dep*6e4).toISOString().slice(0,16),r.vis.map(v=>v.hn+'-'+v.an+' '+(v.off||v.s.join(':'))).join(' | '),r.cost,S.money,'U'+S.vacLeft,r.ach.map(a=>a[1]).join(','));}
 else{none++;goTo(perNext(p0)*1440+480)}}
console.log('Suche max ms',mx,'ausgelassen',none,ev);const s=stats();console.log(s.n,s.g,s.cc,'Punkte',points(),RANK[rank(points())][1],S.seas.map(x=>[x.y,x.n,x.left,x.goals]));
const j=JSON.stringify(S);console.log('Größe',j.length);const n=S.visits.length,w=W.T.D1.join();loadGame(JSON.parse(j));console.log('Neuladen gleich',W.T.D1.join()===w);
`)(process.argv.slice(2));
