// Alter Spielstand (ohne sw): Vergangenheit und laufende Saison müssen identisch bleiben, erst danach schwankt es
const fs=require('fs'),cp=require('child_process');const F=['data','engine','travel','game'];
const run=(get,c)=>new Function('L',F.map(get).join('\n')+c);
const T="S={v:1,seed:'alt1',cfg:{risk:1,budget:1500,home:{lat:51,lon:7}},y:2028,opt:{}};loadGame(S);const h=()=>JSON.stringify([W.hist.map(x=>x.ch),W.S.D1[0].m.map(m=>[m.i,m.d,m.s]),W.S.NOR.map(s=>s.m.map(m=>m.s)),W.T]);const a=h();endYear();L.push(a,h(),S.sw)";
const A=[],B=[];run(f=>cp.execSync('git show ed85ab9:src/'+f+'.js',{maxBuffer:1e8,cwd:__dirname+'/..'}).toString(),T)(A);run(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8'),T)(B);
console.log('laufende Saison gleich',A[0]===B[0],'| nächste Saison anders',A[1]!==B[1],'| sw',B[2]);
