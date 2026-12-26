// Direkter Vergleich gegen eine unabhängig mitgeschriebene Liste aller Spiele; Laden ergibt dieselbe Bilanz
const fs=require('fs');const src=['data','engine','travel','game'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const f=new Function('J',src+`;initWorld('dv',true);const all=new Map();const merk=()=>{const add=m=>all.set(m.i,[m.h,m.a,m.d,m.s[0],m.s[1]]);for(const l in W.S)for(const s of W.S[l])s.m.forEach(add);for(const k in W.cups)W.cups[k].all.forEach(add)};
for(let y=0;y<J;y++){merk();endYear()}merk();const n=W.a+150,P={};for(const[i,x]of all){if(x[2]>=n)continue;const k=dk(x[0],x[1]);(P[k]=P[k]||[]).push(x)}
let bad=0,c=0,ms=0,mx=0;const K=Object.keys(P),out=[];for(let i=0;i<K.length;i+=Math.ceil(K.length/600)){const[a,b]=K[i].split('-').map(Number),t=Date.now(),z=duell(a,b,m=>m.d<n),q=P[K[i]];ms+=Date.now()-t;c++;mx=Math.max(mx,z.n);const w=q.filter(x=>x[0]===a?x[3]>x[4]:x[4]>x[3]).length,u=q.filter(x=>x[3]===x[4]).length,l=Math.max(...q.map(x=>x[2]));if(z.n!==q.length||z.w!==w||z.u!==u||z.w+z.u+z.v!==z.n||z.m[0].d!==l)bad++;out.push(z.n+'/'+z.w)}
return{Paare:c,falsch:bad,ms:(ms/c).toFixed(1),meiste:mx,MB:(W.erg.reduce((a,x)=>a+x.byteLength,0)/1e6).toFixed(1),sig:hash(out.join())}`);
const a=f(6),b=f(6);console.log(a,'wiederholbar',a.sig===b.sig)
