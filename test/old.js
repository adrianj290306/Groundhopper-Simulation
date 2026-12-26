// Alter Spielstand: Vergangenheit und Ergebnisse der laufenden Saison bleiben identisch, nur der Finalort wandert. Aufruf mit Vergleichs-Commit.
const fs=require('fs'),cp=require('child_process');const F=['data','engine','travel','game'],REF=process.argv[2]||'eade232';
const DB="D.DB.forEach(x=>{const k=dk(x[1],x[2]);if(!DERBY.has(k))DERBY.set(k,x)});";
const run=(get,sw)=>{const L=[];new Function('L',F.map(get).join('\n')+DB+`S={v:1,${sw}seed:'alt1',cfg:{risk:1,budget:1500,home:{lat:51,lon:7}},y:2028,opt:{}};loadGame(S);
const cups=()=>Object.keys(W.cups).filter(k=>!/^N-/.test(k)).map(k=>[k,W.cups[k].win,W.cups[k].all.map(m=>[m.i,m.s,m.x])]);
L.push(JSON.stringify([W.hist.map(x=>x.ch),W.T,cups(),Object.values(W.S).map(a=>a.map(s=>s.m.map(m=>[m.i,m.d,m.s])))]),W.cups.DFB.all.map(m=>m.rn==='Finale'&&venue(m).st).filter(Boolean)[0]);endYear();L.push(S.sw,S.fv)`)(L);return L};
const old=f=>cp.execSync('git show '+REF+':src/'+f+'.js',{maxBuffer:1e8,cwd:__dirname+'/..'}).toString(),neu=f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8');
for(const sw of['','sw:2026,','sw:2026,fv:2025,nv:2026,n2:2027,','sw:2026,fv:2025,nv:2026,n2:2026,lf:{3:2026},','sw:2026,fv:2025,nv:2026,n2:2026,lf:{3:2026,4:2026},','sw:2026,fv:2025,nv:2026,n2:2026,lf:{3:2026,4:2026,5:2026},','sw:2026,fv:2025,nv:2026,n2:2026,lf:{3:2026,4:2026,5:2026,6:2026},','sw:2026,fv:2025,nv:2026,n2:2026,lf:{3:2026,4:2026,5:2026,6:2026,7:2026},']){const A=run(old,sw),B=run(neu,sw);console.log(sw||'ohne sw','Ergebnisse gleich',A[0]===B[0],'| DFB-Finale',A[1],'->',B[1],'| sw,fv',B[2],B[3])}
