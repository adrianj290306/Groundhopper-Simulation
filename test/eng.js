const fs=require('fs');const src=['data','engine'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const run=new Function('test',src+`
D.DB.forEach(x=>DERBY.set(dk(x[1],x[2]),x));
return test({D,W:()=>W,initWorld,endYear,table,finalOrder,WD,isII,lvOf,DERBY,dk,DAY,seasonStart,cN,cyc})`);
run(E=>{const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
 const seed=process.argv[2]||'abc',Y=+process.argv[3]||12;let t0=Date.now();E.initWorld(seed,true);console.log('init',Date.now()-t0);
 for(let k=0;k<Y;k++){const W=E.W();const y=W.y;let bad=[],n=0,dbl=0;const per={};
  for(const l in W.T){const T=W.T[l],want=E.D.L[l].t.length;if(new Set(T).size!==T.length)bad.push(l+' dup');if(T.some(i=>i==null))bad.push(l+' undef');if(Math.abs(T.length-want)>2)bad.push(l+':'+T.length+'/'+want);
    if(E.D.L[l].c==='DE')for(const i of T)if(E.isII(i)&&T.includes(E.D.C[i][7]))bad.push('II '+E.cN(i)+' in '+l)}
  const all=Object.values(W.T).concat(Object.values(W.P)).flat();if(new Set(all).size!==all.length||all.length!==E.D.C.length)bad.push('Bestand '+all.length+' '+new Set(all).size);
  let same=0,gap=0,out=0,nan=0,wd={},frost=0;const last={};
  const days=[...W.day.keys()].sort((a,b)=>a-b);for(const d of days)for(const m of W.day.get(d)){if(m.ph){frost++;continue}n++;wd[E.WD(d)]=(wd[E.WD(d)]||0)+1;if(!(m.t>=600&&m.t<=1300)||!m.s||m.s.some(x=>!(x>=0)))nan++;if(m.h==null||m.a==null||m.h===m.a)nan++;for(const i of[m.h,m.a]){if(last[i]===d)same++;else if(d-last[i]===1)gap++;last[i]=d}}
  const c=W.cups;
  console.log(y,'Spiele',n,'gleicher Tag',same,'Folgetag',gap,'NaN',nan,'Frost',frost,'WT',JSON.stringify(wd),'| DFB',E.cN(c.DFB.win),'CL',E.cN(c.UCL.win),'| Ligen',Object.values(W.S).map(s=>s[0].teams.length+'').length,bad.slice(0,8).join('; '));
  if(k===0){for(const q in c)console.log(q,c[q].n,c[q].all.length,c[q].rounds?c[q].rounds.map(r=>r.length+'@'+iso(Math.min(...r.map(m=>m.d)))).join(' '):'');
   for(const l of['D1','D2','D3','R-N','O-NR','V-BE','ENG','ESP','SCO','CRO','NOR','IRL']){const S=W.S[l][0];console.log(l,S.rounds,iso(S.first),iso(Math.max(...S.m.map(m=>m.d))),E.table(S,1e9).slice(0,3).map(x=>E.cN(x.i)+' '+x.p).join(', '))}
   const m=W.S.D1[0].m.filter(m=>m.r<2);console.log(m.map(m=>iso(m.d)+' '+m.t/60+' '+E.cN(m.h)+'-'+E.cN(m.a)+' '+m.s).join('\\n'))}
  t0=Date.now();E.endYear();const dt=Date.now()-t0;if(dt>1500||k<2)console.log('Jahr ms',dt);if(k===Y-1){const W=E.W();for(const l of['D1','D2','D3','R-N','R-NO','R-B','ENG','SMR','GIB'])console.log(l,W.T[l].map(E.cN).join(', '))}}
});
