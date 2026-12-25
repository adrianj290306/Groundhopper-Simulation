const fs=require('fs');const src=['data','engine','travel'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
new Function(src+`
D.DB.forEach(x=>DERBY.set(dk(x[1],x[2]),x));initWorld('abc',true);
const cfg={home:{n:'Kassel',lat:51.31,lon:9.49,cc:'DE'},car:1,vac:1,dt:0,bc:0},o={pref:'normal',buf:45,bed:'hostel'};
const hm=t=>['So','Mo','Di','Mi','Do','Fr','Sa'][WD(Math.floor(t/1440))]+' '+String(Math.floor(t%1440/60)).padStart(2,0)+':'+String(Math.round(t%60)).padStart(2,0);
const show=p=>{if(!p.ok)return console.log('  NEIN',p.why);console.log('  '+Math.round(p.travel)+' Fahrt, '+Math.round(p.bed)+' Bett ('+p.nights+'), '+p.tix+' Karten, Urlaub '+p.vac+', km '+Math.round(p.km));for(const s of p.segs)for(const l of s.legs)console.log('    '+hm(l.dep)+' '+(l.from.o||'Heim')+' -> '+(l.to.o||'Heim')+' '+hm(l.arr)+' '+l.k+' '+Math.round(l.x.eur)+'€ '+l.x.h.toFixed(1)+'h N'+(l.nb.length+l.na.length+l.extra)+' '+l.x.tx+' | '+Object.values(l.alt).map(a=>a.k+' '+Math.round(a.x.eur)+'€/'+a.x.h.toFixed(1)+'h').join(', '))};
const find=(k,a,n=0)=>W.S[k][0].m.filter(m=>cN(m.h).includes(a)&&m.d>DAY(2026,9,1))[n];
for(const[k,a]of[['D1','Dortmund'],['D1','Bayern'],['V-MV','Bergen'],['ENG','Arsenal'],['SCO','Aberdeen'],['ITA','Napoli'],['ESP','Barcelona'],['NOR','Troms'],['FIN','HJK'],['MLT','Valletta'],['ISR','Haifa'],['KAZ','Kairat'],['CRO','Hajduk'],['FRO','HB'],['TUR','Galatasaray'],['SWE','AIK'],['IRL','Derry'],['AND','Ordino'],['GRE','OFI'],['DEN','København'],['POR','Nacional'],['AZE','Kapaz']]){const m=find(k,a);if(!m){console.log('fehlt',a);continue}console.log(cN(m.h),'-',cN(m.a),hm(T0(m)),JSON.stringify(ticket(m)));show(planTour([m],cfg,o,-1e10))}
const c2={...cfg,car:0,dt:1};console.log('--- ohne Auto');for(const[k,a]of[['D1','Dortmund'],['D1','Bayern'],['O-NR','Sonsbeck']]){const m=find(k,a);console.log(cN(m.h),hm(T0(m)));show(planTour([m],c2,o,-1e10))}
const g=[];const sat=satFrom(DAY(2026,10,10));for(const q of[[-1,'D2'],[0,'D1'],[1,'O-WF']]){const m=(W.day.get(sat+q[0])||[]).find(m=>m.k===q[1]&&(!g.length||T0(m)>TE(g[g.length-1])));if(m)g.push(m)}
console.log(g.map(m=>cN(m.h)+' '+hm(T0(m))).join(' | '));let t=Date.now();const p=planTour(g,cfg,o,-1e10);show(p);
t=Date.now();let n=0;for(const m of W.day.get(sat).slice(0,300)){planTour([m],cfg,o,-1e10);n++}console.log(n,'Pläne',Date.now()-t,'ms');
`)();
