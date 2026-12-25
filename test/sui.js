const fs=require('fs');const src=['data','engine','travel','game'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
new Function(src+`D.DB.forEach(x=>DERBY.set(dk(x[1],x[2]),x));newGame({home:{n:'Kassel',lat:51.31,lon:9.49,cc:'DE'},budget:1500,car:1,risk:1},'x');
const F=d=>new Date(d*864e5).toISOString().slice(0,10);
for(const cc in CN){if(cc==='EU'||cc==='DE')continue;const L=Object.keys(D.L).filter(l=>D.L[l].c===cc);let n=0,f=1e9,la=0,vis=0,c=0;for(const[d,a]of W.day)for(const m of a){if(m.c!==cc)continue;if(m.cup)c++;else{n++;f=Math.min(f,d);la=Math.max(la,d);if(visible(m))vis++}}console.log(cc,CN[cc],L.join(),'Liga',n,'sichtbar',vis,'Pokal',c,n?F(f)+' '+F(la):'KEINE')}
console.log(W.T.SUI&&W.T.SUI.map(cN).join(', '));console.log(visible.toString(),known.toString())`)()
