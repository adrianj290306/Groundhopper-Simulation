/* Spielkern: Kalender, Ligabetrieb, Pokale, Auf- und Abstieg. Alles ist aus dem Startwert (seed) berechenbar. */
const DAY=(y,m,d)=>Math.round(Date.UTC(y,m-1,d)/864e5);
const MD=(y,s)=>DAY(y,+s.slice(0,2),+s.slice(3));
const WD=d=>(((d+4)%7)+7)%7;                       // 0 = Sonntag
const satFrom=d=>d+((6-WD(d)+7)%7), tueNear=d=>{const x=(WD(d)-2+7)%7;return x<=3?d-x:d+7-x};
const seasonStart=y=>{const d=DAY(y,7,1);return d+((5-WD(d)+7)%7)};
const perStart=d=>{const w=WD(d);return w>=2&&w<=4?d-(w-2):d-((w-5+7)%7)};
const perLen=s=>WD(s)===5?4:3, perNext=s=>s+perLen(s), perPrev=s=>perStart(s-1);
function hash(...a){let h=2166136261;for(const s of a.join('|')){h^=s.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0}
function rng(...a){let s=hash(...a);return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h01=(...a)=>hash(...a)/4294967296;
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const poi=(l,r)=>{let L=Math.exp(-l),k=0,p=1;do{k++;p*=r()}while(p>L&&k<14);return k-1};
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return DAY(y,n/31|0,n%31+1)};
const HOL={};
function isHoliday(d){const y=new Date(d*864e5).getUTCFullYear();if(!HOL[y]){const e=easter(y);HOL[y]=new Set([DAY(y,1,1),e-2,e+1,DAY(y,5,1),e+39,e+50,DAY(y,10,3),DAY(y,12,25),DAY(y,12,26)])}return HOL[y].has(d)}

/* Clubfelder */
const cN=i=>D.C[i][0],cLat=i=>D.C[i][1],cLon=i=>D.C[i][2],cCC=i=>D.C[i][6];
const isII=i=>D.C[i][7]>=0;                        // Index der ersten Mannschaft
/* Kalender je Land: Start, Ende, Winterpause von/bis, Anzahl Spiele gegen jeden Gegner. cy = Kalenderjahr-Liga */
const CAL={
 D1:['08-18','05-15','12-21','01-07',2],D2:['07-31','05-15','12-21','01-14',2],D3:['07-31','05-15','12-21','01-14',2],
 R:['07-24','05-15','12-14','02-10',2],O:['08-01','05-22','12-07','02-18',2],V:['08-08','05-29','12-01','02-25',2],
 ENG:['08-15','05-22','','',2],SCO:['08-01','05-15','01-05','01-14',3],ESP:['08-15','05-22','12-23','01-01',2],ITA:['08-20','05-22','12-23','01-01',2],FRA:['08-15','05-20','12-20','01-01',2],
 NED:['08-07','05-15','12-21','01-08',2],BEL:['07-25','05-20','12-27','01-10',2],POR:['08-08','05-15','12-24','01-01',2],AUT:['08-01','05-20','12-14','02-05',3],SUI:['07-25','05-20','12-18','01-15',3],
 TUR:['08-08','05-20','12-22','01-14',2],GRE:['08-20','05-15','12-22','01-02',2],DEN:['07-18','05-22','12-05','02-10',3],POL:['07-18','05-20','12-08','01-30',2],CZE:['07-18','05-20','12-14','01-30',2],
 SVK:['07-25','05-20','12-12','02-05',3],HUN:['07-25','05-20','12-16','01-28',3],CRO:['08-01','05-22','12-20','01-22',4],SVN:['07-18','05-20','12-10','02-05',4],SRB:['07-18','05-22','12-20','02-02',2],
 ROU:['07-11','05-22','12-22','01-15',2],UKR:['08-01','05-22','12-12','02-20',2],CYP:['08-22','05-20','12-23','01-02',2],BUL:['07-18','05-22','12-12','02-05',2],BIH:['07-25','05-22','12-10','02-08',3],
 MNE:['08-01','05-22','12-10','02-08',4],MKD:['08-08','05-20','12-08','02-10',3],ALB:['08-20','05-20','12-22','01-10',4],KOS:['08-08','05-22','12-10','02-08',4],MDA:['07-25','05-20','12-01','02-28',4],
 LUX:['08-01','05-22','12-12','02-12',2],MLT:['08-15','04-30','12-22','01-05',2],NIR:['08-08','04-30','','',3],WAL:['08-08','04-25','','',3],ISR:['08-22','05-22','','',2],AZE:['08-15','05-22','12-22','01-20',3],
 ARM:['08-01','05-22','12-08','02-22',3],GIB:['08-22','05-10','12-20','01-10',2],AND:['09-12','05-15','12-20','01-15',3],SMR:['08-29','04-30','12-20','01-15',2],RUS:['07-18','05-22','12-08','02-28',2],
 NOR:['03-20','12-06','','',2,1],SWE:['04-01','11-22','','',2,1],FIN:['04-04','11-07','','',2,1],ISL:['04-10','10-24','','',2,1],IRL:['02-10','11-01','','',4,1],LVA:['03-10','11-08','','',4,1],LTU:['03-05','11-15','','',4,1],EST:['03-05','11-08','','',4,1],
 FRO:['03-10','10-24','','',3,1],GEO:['03-05','12-05','','',4,1],BLR:['03-20','11-28','','',2,1],KAZ:['03-05','11-07','','',2,1]};
/* Anstoßzeiten: [Tag relativ zu Samstag, Uhrzeit, Gewicht] */
const SL=s=>s.split(';').map(x=>{const[a,b,c]=x.split(' ');return[+a,(b.slice(0,-2)|0)*60+ +b.slice(-2),+(c||1)]});
const SLOT={D1:SL('0 1830;-1 2030;0 1530;0 1530;0 1530;0 1530;0 1530;1 1530;1 1730'),D2:SL('0 2030;-1 1830;-1 1830;0 1300;0 1300;0 1300;1 1330;1 1330;1 1330'),D3:SL('-1 1900;0 1630;1 1930;0 1400;0 1400;0 1400;0 1400;0 1400;1 1330;1 1630'),
 R:SL('-1 1900 3;-1 1930 1;0 1400 7;0 1600 1;1 1400 3'),OB:SL('-1 1900 3;0 1400 4;0 1500 2;0 1600 2;1 1500 1'),OW:SL('0 1500 1;0 1700 1;1 1500 9;-1 1930 1'),OH:SL('-1 1930 4;0 1300 1;0 1500 2;1 1045 5;1 1500 3'),OE:SL('-1 1900 1;0 1300 1;0 1400 6;1 1400 3;1 1500 1'),ON:SL('-1 1930 2;0 1500 3;0 1600 2;1 1400 2;1 1500 5'),OS:SL('-1 1930 1;0 1400 2;0 1530 5;0 1630 2;1 1500 4'),
 def:SL('-1 1900 1;0 1500 3;0 1730 2;0 2000 1;1 1500 2;1 1730 2'),ENG:SL('0 1730;0 1230;1 1630;-1 2000;1 1400;1 1400;0 1500;0 1500;0 1500;0 1500'),SCO:SL('0 1230 1;0 1500 5;1 1500 1'),ESP:SL('0 2100;1 2100;0 1830;1 1615;0 1615;1 1400;0 1400;-1 2100;2 2100;1 1830'),
 ITA:SL('1 2045;0 2045;0 1800;1 1800;1 1500;1 1500;1 1230;0 1500;-1 2045;2 2045'),FRA:SL('1 2045;0 2105;-1 2045;0 1700;1 1500;0 1900;1 1715;1 1715;1 1715'),NED:SL('-1 2000 1;0 1630 1;0 1845 2;0 2000 1;0 2100 1;1 1215 1;1 1430 3;1 1645 1'),BEL:SL('-1 2045 1;0 1600 1;0 1815 2;0 2045 1;1 1330 1;1 1600 1;1 1830 1'),
 POR:SL('-1 2015 1;0 1530 2;0 1800 2;0 2030 1;1 1530 1;1 1800 1;1 2030 1;2 2015 1'),AUT:SL('0 1700 3;0 1930 1;1 1430 3;1 1700 1'),SUI:SL('0 1800 2;0 2030 1;1 1415 1;1 1630 2'),TUR:SL('-1 2000 1;0 1500 1;0 1800 1;0 2000 2;1 1500 1;1 1800 1;1 2000 1;2 2000 1'),
 DEN:SL('-1 1900 1;1 1400 3;1 1600 1;1 1800 1;2 1900 1'),POL:SL('-1 1800 1;-1 2030 1;0 1445 1;0 1730 1;0 2015 1;1 1215 1;1 1445 1;1 1730 1;2 1900 1'),CZE:SL('0 1500 3;0 1800 1;0 2000 1;1 1300 1;1 1530 2;1 1830 1'),IRL:SL('-1 1945 8;0 1930 1'),NOR:SL('0 1600 1;0 1800 1;1 1700 5;1 1915 1'),SWE:SL('0 1500 3;0 1730 1;1 1400 3;1 1630 2;2 1900 2'),
 NIR:SL('-1 1945 1;0 1500 6'),WAL:SL('-1 1945 2;0 1430 5'),ISL:SL('0 1600 2;1 1700 1;1 1915 3;2 1915 1'),ISR:SL('0 1800 2;0 2015 2;1 2000 2;2 2030 1'),LUX:SL('0 1800 1;1 1600 7')};
const MID={d:SL('0 1830 2;0 2030 3;1 1830 2;1 2030 3'),a:SL('0 1900 3;1 1900 4;1 1930 2')};
const oSlot=l=>/HH/.test(l)?'OH':/WF|NR|MR/.test(l)?'OW':/(BN|BS|BY|NW|NO|MI|SW5|SO)$/.test(l)&&/B/.test(l)?'OB':/^O-N[NS]$|BE|BB|MV|SN|ST|TH/.test(l)?'OE':/SH|NI|HB/.test(l)?'ON':'OS';
const COEF='ENG ITA ESP DE FRA NED POR BEL CZE TUR NOR GRE AUT SCO POL DEN SUI ISR CYP SWE CRO SRB UKR HUN ROU SVK SVN AZE BUL MDA IRL ISL ARM LVA KOS BIH FIN KAZ FRO MLT NIR LTU LUX EST ALB MNE GEO AND MKD GIB WAL BLR SMR'.split(' ');
const cyc=lid=>!!(CAL[lid]&&CAL[lid][5]);
const calKey=lid=>CAL[lid]?lid:lid[0];

let W;                                              // Welt der laufenden Saison
function breaks(y){const s=satFrom(DAY(y,9,1)),n=satFrom(DAY(y,11,1)),m=satFrom(DAY(y+1,3,1));return[s+21,s+28,n+7,m+21]}
function euroTue(y){return['07-07','07-14','07-21','07-28','08-04','08-11','08-18','08-25','09-08','09-15','10-13','10-20','11-03','11-24','12-08','12-15'].map(s=>tueNear(MD(y,s))).concat(['01-19','01-26','02-16','02-23','03-09','03-16','04-13','04-20','04-27','05-04'].map(s=>tueNear(MD(y+1,s))))}
function lastSat(y){return y===2026?DAY(2027,5,22):satFrom(DAY(y+1,5,15))}
function pokalDates(y){return[(y===2026?DAY(2026,8,22):satFrom(DAY(y,8,18))-7),tueNear(MD(y,'10-27')),tueNear(MD(y,'12-01')),tueNear(MD(y+1,'02-02')),tueNear(MD(y+1,'04-20')),lastSat(y)+7]}
function leagueDates(lid,y,n){
  const L=D.L[lid],k=CAL[calKey(lid)],cy=k[5],de=L.c==='DE';
  const yr=s=>cy?y:(+s.slice(0,2)<7?y+1:y);
  let a=satFrom(MD(y,k[0])),b=satFrom(MD(yr(k[1]),k[1]));
  if(de&&y===2026){if(lid==='D1')a=DAY(2026,8,29);if(lid==='D2'||lid==='D3')a=DAY(2026,8,8)}
  if(de&&/^[DR]/.test(lid))b=lastSat(y);
  const wb=k[2]?[MD(yr(k[2]),k[2]),MD(yr(k[3]),k[3])]:null,block=new Set();
  if(!de||L.l<=3){(cy?[...breaks(y-1).slice(3),...breaks(y).slice(0,3),satFrom(DAY(y,6,5))]:breaks(y)).forEach(x=>block.add(x))}
  if(de&&L.l<=4)block.add(pokalDates(y)[0]);
  if(L.c==='ENG'||L.c==='SCO')block.add(satFrom(DAY(y,12,24)));
  let sat=[];for(let d=a;d<=b;d+=7)if(!block.has(d)&&!(wb&&d>=wb[0]&&d<=wb[1]))sat.push({d,w:1});
  if(L.c==='ENG'||L.c==='SCO'){sat=sat.filter(x=>Math.abs(x.d-DAY(y+1,1,1))>2);sat.push({d:DAY(y,12,26),fix:1},{d:DAY(y+1,1,1),fix:1});sat.sort((p,q)=>p.d-q.d)}
  while(sat.length>n){                              // zu viele Wochenenden: Winterpause verlängern oder strecken
    if(wb){let i=sat.findIndex(x=>x.d>wb[1]);if(i<1)i=sat.length>>1;const f=sat.length-n;sat.splice(f%2?i:i-1,1)}
    else{const g=sat.length/(sat.length-n+1);sat.splice(Math.round(g),1)}
  }
  if(sat.length<n){
    const eu=new Set(L.l===1||cy?euroTue(y).concat(euroTue(y-1).slice(16)):[]);if(de)pokalDates(y).slice(1,5).forEach(x=>eu.add(x));
    let t=[];for(let d=a+3;d<b-3;d+=7){if(wb&&d>=wb[0]-4&&d<=wb[1])continue;if(block.has(d-3)&&block.has(d+4))continue;if(!eu.has(d))t.push(d)}
    let need=n-sat.length;if(t.length<need){for(let d=a+3;d<b&&t.length<need;d+=7)if(!t.includes(d))t.push(d);t.sort((p,q)=>p-q)}
    if(t.length<need){for(let d=a-7;t.length<need;d-=7){t.push(d);} }
    const st=t.length/need;for(let i=0;i<need;i++)sat.push({d:t[Math.min(t.length-1,Math.floor(i*st+st/2))],m:1});
    sat.sort((p,q)=>p.d-q.d)
  }
  return sat}
function roundRobin(ids,legs,key){
  const share={};ids.forEach(i=>{const g=gKey(i);(share[g]=share[g]||[]).push(i)});
  const pairs=Object.values(share).filter(x=>x.length>1);
  let best,bs=1e9;
  for(let k=0;k<(pairs.length?50:1)&&bs>0;k++){
    const r=rng(key,'rr',k);let t=shuffle(ids,r);if(t.length%2)t.push(-1);
    const n=t.length,rs=[];
    for(let i=0;i<n-1;i++){const g=[];for(let j=0;j<n/2;j++){let a=j?(i+j)%(n-1):n-1,b=j?(i-j+n-1)%(n-1):i;let p=[t[a],t[b]];if(j?j%2:i%2)p.reverse();if(p[0]>=0&&p[1]>=0)g.push(p)}rs.push(g)}
    let s=0;for(const g of rs){const H=new Set(g.map(p=>p[0]));for(const p of pairs)if(p.filter(x=>H.has(x)).length!==1)s++}
    if(s<bs){bs=s;best=rs}
  }
  const o=rng(key,'ord');const base=best,out=[];
  for(let l=0;l<legs;l++)base.forEach(g=>out.push(g.map(p=>l%2?[p[1],p[0]]:p)));
  return out}
function score(r,sh,sa,lv,neu){const b=lv>=6?1.8:lv===5?1.65:lv===4?1.45:1.32,f=(sh-sa)*.03,h=neu?1:1.13;return[Math.min(12,poi(Math.min(8,b*h*Math.exp(f)),r)),Math.min(12,poi(Math.min(8,b/h*Math.exp(-f)),r))]}
const gKey=i=>{const c=D.C[i];return c[3]?c[3]+'@'+c[8]:'c'+i};
function pickSlot(sl,r){let s=0;for(const x of sl)s+=x[2];s*=r();for(const x of sl)if((s-=x[2])<=0)return x;return sl[0]}
function genLeague(lid,y){
  const L=D.L[lid],T=W.T[lid].slice(),key=W.seed+lid+y,legs=CAL[calKey(lid)][4];
  const per=(T.length%2?T.length:T.length-1);let R=roundRobin(T,legs,key);
  const ds=leagueDates(lid,y,R.length),de=L.c==='DE';
  const sk=de?(L.l<4?lid:L.l===4?'R':oSlot(lid)):lid,sl=SLOT[sk]||SLOT.def,exact=/^(D1|D2|D3|ENG|ESP|ITA|FRA)$/.test(lid),r=rng(key,'slots'),ms=[];
  const E=[easter(y),easter(y+1)];
  R.forEach((g,ri)=>{const D0=ds[ri],last=ri>=R.length-(L.l<=2?2:1);
    const ord=g.slice().sort((p,q)=>(W.str[q[0]]+W.str[q[1]]+(derbyIn(q[0],q[1],y)?14:0)+r()*8)-(W.str[p[0]]+W.str[p[1]]+(derbyIn(p[0],p[1],y)?14:0)+r()*8));
    ord.forEach((p,i)=>{let o,t;
      if(D0.fix){o=0;t=[750,900,900,900,900,900,900,1050,1200][i%9]}
      else if(D0.m){const s=pickSlot(L.l<=2||(L.l===1)?MID.d:MID.a,r);o=s[0];t=s[1]}
      else if(last){o=lid==='D2'||/IT|EN|ES|PO|BE/.test(lid)?1:0;t=lid==='D1'?930:lid==='D2'?930:lid==='D3'?810:lid==='ENG'?960:L.l===4?840:L.l>4?900:1020}
      else if(exact){const s=sl[i%sl.length];o=s[0];t=s[1]}
      else if(de&&L.l>4){const s=h01(p[0],'heim')<.72?pickSlot(sl,rng(p[0],'hs')):pickSlot(sl,r);o=s[0];t=s[1]}
      else{const s=pickSlot(sl,r);o=s[0];t=s[1]}
      let d=D0.d+o;
      if(de&&!D0.m)for(const e of E){if(d===e-2)d=e-3,t=Math.max(t,1140);if(L.l>3&&d===e)d=e+1,t=900}
      ms.push({i:lid+y+'-'+ri+'-'+p[0],k:lid,c:L.c,lv:L.l,r:ri,h:p[0],a:p[1],d,t})})});
  for(const m of ms){const q=rng(W.seed,m.i);m.s=score(q,W.str[m.h],W.str[m.a],m.lv)}
  return{lid,y,teams:T,m:ms,rounds:R.length,first:Math.min(...ms.map(m=>m.d))}}
const dk=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const DERBY=new Map();
/* W.nv: Saison, ab der nachgereichte Derbys (x[4]) und Vereine (D.L[l].neu) mitspielen; W.n2 ebenso für die zweite Lieferung (x[4]===2, neu2). Ab Lieferung 3 steht das Startjahr in W.lf[nr], für eine neue Lieferung nur LIEF erhöhen. Vorher bleiben Spielplan und Aufstiege alter Spielstände unverändert. */
const LIEF=9,lfNeu=(y,o)=>{const f={...o};for(let i=3;i<=LIEF;i++)f[i]=f[i]||y;return f};
/* Kalenderjahr-Ligen haben die Frühjahrsspiele der laufenden Saison schon im neuen Jahrgang */
const lfAb=(n,a)=>W.lf[n]+(W.lf[n]>2026&&cyc(D.C[a][6])?1:0);
const derbyIn=(a,b,y)=>{const x=DERBY.get(dk(a,b));return!!x&&(!x[4]||y>=(x[4]===1?W.nv:x[4]===2?W.n2:lfAb(x[4],a)))};
/* K.-o.-Wettbewerbe */
function koResult(m,r,two,first){                    // setzt Sieger, Verlängerung, Elfmeter
  let[h,a]=m.s,gh=h,ga=a;if(two){gh+=first.s[1];ga+=first.s[0]}
  if(gh===ga){const eh=r()<.3?1:0,ea=r()<.27?1:0;m.s=[h+eh,a+ea];if(eh!==ea){m.x='n. V.';gh+=eh;ga+=ea}else{let p=3+(r()*3|0),q=r()<.5?p-1:p+1;if(q>p)[p,q]=[p,q];m.x=`${p}:${q} i. E.`;gh=p;ga=q}}
  if(two)m.agg=first.s;m.w=gh>ga?m.h:m.a;return m.w}
function cupMatch(id,k,L,rd,h,a,d,t,rev,v){const m={i:id,k,c:L.c,lv:L.l,r:rd,h,a,d,t,rev,cup:1};if(v)m.v=v;const q=rng(W.seed,id);m.s=score(q,W.str[h],W.str[a],Math.min(3,L.l),v);return m}
/* Finalort: Stadion eines ausgelosten Teilnehmers. Nur Plätze mit bekanntem Stadion, im Europapokal ab 10.000 Plätzen und ohne Länder mit Reisewarnung.
   W.fv: Saison, ab der ausgelost wird. Neutral gewertet wird erst danach, damit bekannte Ergebnisse alter Spielstände gleich bleiben. */
function finalOrt(k,y,T,min){let P=T.filter(i=>D.C[i][3]&&D.C[i][4]>=Math.max(1,min)&&!(min&&/RUS|UKR|BLR/.test(cCC(i))));if(!P.length)P=T.filter(i=>D.C[i][3]);if(!P.length)P=T;P=P.slice().sort((a,b)=>a-b);return{c:P[hash(W.seed,k,y,'ort')%P.length]}}
function runCup(o){                                  // o:{k,c,l,n,y,teams,dates,names,times,amateur,final}
  let T=o.teams.slice(),rev=o.rev,rounds=[];const r=rng(W.seed,o.k,o.y);
  /* Qualifikation: q=[Größe des Hauptfelds, gesetzte Vereine, Termine]. Die schwächsten spielen, bis das Hauptfeld steht; teams ist nach Stärke sortiert. */
  if(o.q){const[K,fix,dq]=o.q,top=T.slice(0,fix),rk=new Map(T.map((x,i)=>[x,i]));let U=T.slice(fix);const goal=K-fix,n=Math.max(1,Math.ceil(Math.log2(U.length/goal)));
    for(let q=0;U.length>goal;q++){const x=Math.min(U.length>>1,U.length-goal),lo=U.slice(U.length-2*x),s=rng(W.seed,o.k,o.y,'q',q),A=shuffle(lo.slice(0,x),s),B=shuffle(lo.slice(x),s),rd=dq[dq.length-n+q];
      const ms=A.map((a,i)=>{const b=B[i],tt=o.time(q,i,false,x),m=cupMatch(`${o.k}${o.y}Q${q}-${i}`,o.k,{c:o.c,l:o.l},-1,...(lvOf(a)<lvOf(b)||s()<.6?[b,a]:[a,b]),rd+tt[0],tt[1],rev,0);koResult(m,rng(W.seed,m.i,'x'));m.rn=n>1?q+1+'. Qualifikationsrunde':'Qualifikation';return m});
      rev=Math.max(...ms.map(m=>m.d))+1;U=U.slice(0,U.length-2*x).concat(ms.map(m=>m.w)).sort((a,b)=>rk.get(a)-rk.get(b));rounds.push(ms)}
    T=top.concat(U)}
  for(let ri=0;ri<o.dates.length&&T.length>1;ri++){
    const ms=[],fin=T.length===2;let pairs=[];
    if(ri===0&&o.pots){const A=shuffle(o.pots[0],r),B=shuffle(o.pots[1],r);A.forEach((x,i)=>pairs.push([B[i],x]))}
    else{const s=shuffle(T,r);for(let i=0;i<s.length;i+=2)pairs.push([s[i],s[i+1]])}
    pairs=pairs.map(([h,a])=>{const lh=lvOf(h),la=lvOf(a);return!fin&&lh<la&&(la>=3||o.home)?[a,h]:[h,a]});
    pairs.forEach(([h,a],i)=>{const tt=o.time(ri,i,fin,pairs.length);const m=cupMatch(`${o.k}${o.y}-${ri}-${i}`,o.k,{c:o.c,l:o.l},ri,h,a,o.dates[ri]+tt[0],tt[1],rev,fin?(o.final||(o.y>W.fv?1:0)):0);if(fin){if(o.y>=W.fv)m.v=finalOrt(o.k,o.y,o.teams,0);else if(!o.final)delete m.v}
      koResult(m,rng(W.seed,m.i,'x'));m.rn=o.names[o.names.length-Math.round(Math.log2(T.length))]||'Runde '+(ri+1);ms.push(m)});
    rev=Math.max(...ms.map(m=>m.d))+1;T=ms.map(m=>m.w);rounds.push(ms)}
  return{k:o.k,c:o.c,n:o.n,y:o.y,rounds,win:T[0],all:rounds.flat(),winRev:rev}}
let LV=[];const lvOf=i=>LV[i]||7;
function setLevels(){LV=[];for(const l in W.T)for(const i of W.T[l])LV[i]=D.L[l].l}
const RN=['1. Hauptrunde','2. Hauptrunde','Achtelfinale','Viertelfinale','Halbfinale','Finale'],RN2=['Runde der letzten 64','Runde der letzten 32','Achtelfinale','Viertelfinale','Halbfinale','Finale'];
/* Spieltage im Europapokal */
function euro(y){
  const Q=W.eu,out={},pub=seasonStart(y)-30,t=s=>tueNear(MD(+s.slice(0,2)>=7?y:y+1,s)),win=['07-07','07-21','08-04','08-18'].map(t);
  const quali=(k,pool,K,off)=>{let P=pool.slice().sort((a,b)=>W.str[b]-W.str[a]),n=P.length,R=Math.min(4,Math.max(1,Math.ceil(Math.log2(n/K)))),ms=[],lost=[],rev=pub;
    for(let i=1;i<=R;i++){const goal=i===R?K:Math.round(n*Math.pow(K/n,i/R)),ties=P.length-goal,low=P.slice(P.length-2*ties),r=rng(W.seed,k,y,'q',i),A=shuffle(low.slice(0,ties),r),B=shuffle(low.slice(ties),r),d=win[4-R+i-1]+off;lost=[];const won=[];
      A.forEach((a,j)=>{const b=B[j],id=`${k}${y}Q${i}-${j}`,dd=d+(off?0:j%2),rn=i===R?'Play-offs, Qualifikation':`${i}. Qualifikationsrunde`,tm=[1080,1140,1170,1200,1230][j%5];
        const m1=cupMatch(id+'a',k,{c:'EU',l:1},rn,b,a,dd,tm,rev),m2=cupMatch(id+'b',k,{c:'EU',l:1},rn,a,b,dd+7,tm,rev);m1.rn=rn+', Hinspiel';m2.rn=rn+', Rückspiel';const w=koResult(m2,rng(W.seed,id),1,m1);ms.push(m1,m2);won.push(w);lost.push(w===a?b:a)});
      const L=new Set(low);P=P.filter(x=>!L.has(x)).concat(won).sort((a,b)=>W.str[b]-W.str[a]);rev=d+9}
    return{P,lost,ms,rev}};
  const qc=quali('UCL',Q.cq,7,0),qe=quali('UEL',Q.eq,36-Q.ed.length-qc.lost.length,2),qk=quali('UECL',Q.kq,36-qe.lost.length,2);
  const phase=(k,n,teams,mds,q,offs)=>{const r=rng(W.seed,k,y,'lp'),rev=t('08-28')+2;let ms=[],ok=0,tr=0;const T=teams.slice();
    while(!ok&&tr++<60){ms=[];const met=new Set(),hc={},bad=()=>0;ok=1;
      for(let i=0;i<mds.length&&ok;i++){let done=0;for(let z=0;z<80&&!done;z++){const s=shuffle(T,r),used=new Set(),g=[];for(const a of s){if(used.has(a))continue;const b=s.find(x=>x!==a&&!used.has(x)&&cCC(x)!==cCC(a)&&!met.has(dk(a,x)));if(b==null)break;used.add(a);used.add(b);g.push([a,b])}
          if(g.length===T.length/2){done=1;g.forEach(([a,b],j)=>{met.add(dk(a,b));const da=hc[a]||0,db=hc[b]||0;if(da>db||(da===db&&r()<.5))[a,b]=[b,a];hc[a]=(hc[a]||0)+1;hc[b]=(hc[b]||0)-1;const o=offs(i,j,mds.length);const m=cupMatch(`${k}${y}-${i}-${j}`,k,{c:'EU',l:1},i,a,b,mds[i]+o[0],o[1],rev);m.rn='Ligaphase, '+(i+1)+'. Spieltag';m.lp=1;ms.push(m)})}}
        if(!done)ok=0}}
    const end=mds[mds.length-1]+3,tab=table({teams:T,m:ms,lid:k,y},1e9).map(x=>x.i),KO=[];let rev2=end;
    const tie=(a,b,j,rn,d)=>{const id=`${k}${y}${rn}-${j}`,o=k==='UCL'?[j%2,j%3?1260:1125]:[2,j%2?1260:1125],m1=cupMatch(id+'a',k,{c:'EU',l:1},rn,b,a,d+o[0],o[1],rev2),m2=cupMatch(id+'b',k,{c:'EU',l:1},rn,a,b,d+7+o[0],o[1],rev2);m1.rn=rn+', Hinspiel';m2.rn=rn+', Rückspiel';const w=koResult(m2,rng(W.seed,id),1,m1);KO.push(m1,m2);return w};
    let po=[];for(let j=0;j<8;j++)po.push(tie(tab[8+j],tab[23-j],j,'Zwischenrunde',t('02-16')));rev2=t('02-23')+3;
    let S=[];for(let j=0;j<8;j++)S.push(tie(tab[j],po[7-j],j,'Achtelfinale',t('03-09')));rev2=t('03-16')+3;
    let V=[];for(let j=0;j<4;j++)V.push(tie(S[j],S[7-j],j,'Viertelfinale',t('04-13')));rev2=t('04-20')+3;
    let H=[];for(let j=0;j<2;j++)H.push(tie(V[j],V[3-j],j,'Halbfinale',t('04-27')));rev2=t('05-04')+3;
    const fd={UCL:satFrom(DAY(y+1,5,y>=W.fv?30:29)),UEL:tueNear(DAY(y+1,5,26))+1,UECL:tueNear(DAY(y+1,6,2))+1}[k];
    const fv=y===2026?{UCL:'Estadio Metropolitano',UEL:'Deutsche Bank Park',UECL:'Tüpraş Stadyumu'}[k]:null,big=D.C.map((c,i)=>i).filter(i=>D.C[i][4]>=(k==='UCL'?55000:28000)&&D.C[i][4]<100000&&D.C[i][6]!=='RUS'&&D.C[i][6]!=='UKR'&&D.C[i][6]!=='BLR');
    let vi=fv?D.C.findIndex(c=>c[3]&&c[3].includes(fv)):-1;if(vi<0)vi=big[hash(W.seed,k,y,'v')%big.length];if(y>=W.fv)vi=finalOrt(k,y,T,1e4).c;const f=cupMatch(`${k}${y}F`,k,{c:'EU',l:1},'Finale',H[0],H[1],fd,k==='UCL'?1080:1260,rev2,{c:vi});koResult(f,rng(W.seed,k,y,'f'));f.rn='Finale';KO.push(f);
    return{k,c:'EU',n,y,lp:{lid:k,y,teams:T,m:ms,rev},all:q.concat(ms,KO),win:f.w,winRev:fd+1}};
  const thu=(i,j)=>[2,j%2?1260:1125],cl=(i,j,n)=>i===n-1?[1,1260]:[j%2,j%9<2?1125:1260];
  out.UCL=phase('UCL','Champions League',Q.cd.concat(qc.P),['09-08','10-13','10-20','11-03','11-24','12-08','01-19','01-26'].map(t),qc.ms,cl);
  out.UEL=phase('UEL','Europa League',Q.ed.concat(qc.lost,qe.P),['09-15','10-13','10-20','11-03','11-24','12-08','01-19','01-26'].map(t),qe.ms,thu);
  out.UECL=phase('UECL','Conference League',qe.lost.concat(qk.P),['10-13','10-20','11-03','11-24','12-08','12-15'].map(t),qk.ms,thu);
  return out}
function euroEntries(order){                         // order: Land -> Klubs nach Tabellenplatz
  const cd=[],cq=[],ed=[],eq=[],kq=[],p={};const nx=(c,n)=>{const a=order[c]||[];const s=p[c]||0;p[c]=s+n;return a.slice(s,s+n)};
  const C=COEF.filter(c=>order[c]);
  C.forEach((c,i)=>{const n=i<2||i===2?(i===1?4:5):i===3?4:i===4?3:i<7?2:i<11?1:0;if(n)cd.push(...nx(c,n));else cq.push(...nx(c,1))});
  while(cd.length>29)cq.push(cd.pop());while(cd.length<29)cd.push(...nx(C[cd.length%5],1));
  C.forEach((c,i)=>{const n=i<6?2:i<12?1:0;if(n)ed.push(...nx(c,n));else if(i<34)eq.push(...nx(c,1))});
  C.forEach((c,i)=>kq.push(...nx(c,i<5?1:2)));
  return{cd,cq,ed,eq,kq}}
/* Tabelle bis einschließlich Tag vor "now" */
const TC=new Map();
function table(S,now){const key=S.lid+S.y+'|'+now;if(TC.has(key))return TC.get(key);
  const T=new Map(S.teams.map(i=>[i,{i,p:0,w:0,u:0,v:0,g:0,k:0,sp:0,f:[]}]));
  for(const m of S.m){if(m.d>=now)continue;const h=T.get(m.h),a=T.get(m.a);if(!h||!a)continue;const[x,y]=m.s;h.sp++;a.sp++;h.g+=x;h.k+=y;a.g+=y;a.k+=x;if(x>y){h.p+=3;h.w++;a.v++}else if(x<y){a.p+=3;a.w++;h.v++}else{h.p++;a.p++;h.u++;a.u++}h.f.push([m.d,x>y?'S':x<y?'N':'U']);a.f.push([m.d,x<y?'S':x>y?'N':'U'])}
  const o=[...T.values()].sort((a,b)=>b.p-a.p||(b.g-b.k)-(a.g-a.k)||b.g-a.g||a.i-b.i);if(TC.size>400)TC.clear();TC.set(key,o);return o}
const finalOrder=S=>table(S,1e9).map(x=>x.i);
function nVenue(c){return D.NV[c]}
/* Welt anlegen */
/* Schwankende Teamstärke. W.str = Kern + Phase + Saisonform.
   Phase (W.tr): goldene Jahre oder Umbruch, klingt über mehrere Jahre ab. Form (W.fo): gilt eine Saison.
   Dazu je Liga ein Überraschungsteam aus der unteren Hälfte und ein Krisenklub von oben. */
function shake(y){const g=q=>(q()+q()+q()-1.5)*2;                    // Streuung 1
  for(const l in W.T){const T=W.T[l],top=T.slice().sort((a,b)=>W.str[b]-W.str[a]),n=T.length,q=rng(W.seed,l,y,'ev');
    for(const i of T){const r=rng(W.seed,i,y,'ph');W.tr[i]=(W.tr[i]||0)*.72+g(r)*1.7;W.fo[i]=g(r)*1.9}
    const up=top[(n*.4|0)+(q()*n*.45|0)],dn=top[q()*n*.35|0];if(q()<.75)W.fo[up]+=6+q()*6;if(q()<.65)W.fo[dn]-=5+q()*5;
    for(const i of T)W.str[i]+=W.tr[i]+W.fo[i]}}
const calm=i=>{W.str[i]-=(W.tr[i]||0)+(W.fo[i]||0)};                  // zurück auf den Kern
const drift=i=>(W.tr[i]||0)+(W.fo[i]||0);
/* sw: ab dieser Saison schwanken die Stärken. Ältere Spielstände behalten so ihre Vergangenheit. */
function neuDazu(k){for(const l in D.L)for(const i of D.L[l][k]||[])W.P[l].push(i)}
function initWorld(seed,risk,sw,fv,nv,n2,lf){
  W={seed,risk,sw:sw||2026,fv:fv||2025,nv:nv||2026,n2:n2||2026,lf:lfNeu(2026,lf),tr:{},fo:{},y:2026,str:D.C.map(c=>c[5]),T:{},P:{},S:{},hist:[],erg:[],kx:[]};TC.clear();
  for(const l in D.L){W.T[l]=D.L[l].t.slice();W.P[l]=(D.L[l].pool||[]).slice()}
  if(W.nv<=2026)neuDazu('neu');if(W.n2<=2026)neuDazu('neu2');for(let i=3;i<=LIEF;i++)if(W.lf[i]<=2026)neuDazu('neu'+i);
  if(W.sw<=2026)shake(2026);
  setLevels();for(const l in D.L)if(cyc(l))W.S[l]=[genLeague(l,2026)];
  const ord={};for(const c of COEF){const l=c==='DE'?'D1':c;if(D.L[l])ord[c]=W.T[l].slice().sort((a,b)=>W.str[b]-W.str[a]+(h01(seed,a,'e')-h01(seed,b,'e'))*3)}
  W.eu=euroEntries(ord);W.am=null;startYear()}
function swapPool(l,order,k,key){                    // k Absteiger gegen k Aufsteiger aus dem Unterbau
  const r=rng(W.seed,l,key,'sw'),P=W.P[l];if(!P.length)return order;k=Math.min(k,P.length);
  const down=order.slice(order.length-k),up=P.map(i=>[i,W.str[i]+r()*14]).sort((a,b)=>b[1]-a[1]).slice(0,k).map(x=>x[0]);
  W.P[l]=P.filter(i=>!up.includes(i)).concat(down);const low=order.slice(0,-k).map(i=>W.str[i]).sort((a,b)=>a-b)[0];
  up.forEach(i=>W.str[i]=Math.max(W.str[i],low-1.5+r()*4));down.forEach(i=>W.str[i]-=2);
  return order.slice(0,order.length-k).concat(up)}
const downN=l=>{const n=W.T[l].length;return l==='SCO'?1:/ENG|ESP|ITA|TUR/.test(l)?3:n>=14?2:1};
function startYear(){
  const y=W.y;TC.clear();setLevels();W.cups={};let extra=[];
  for(const l in D.L){
    if(cyc(l)){const cur=W.S[l][W.S[l].length-1],o=finalOrder(cur);W.T[l]=swapPool(l,o,downN(l),y);const nx=genLeague(l,y+1);W.S[l]=[cur,nx]}
    else W.S[l]=[genLeague(l,y)]}
  setLevels();
  /* DFB-Pokal und Landespokale */
  const pd=pokalDates(y),d1=W.T.D1,d2=W.T.D2,r0=rng(W.seed,'am',y);
  if(!W.am){const c=[];const by={};for(const l in W.T)if(D.L[l].c==='DE'&&D.L[l].l>=3&&D.L[l].l<=5)for(const i of W.T[l])if(!isII(i))(by[verb(i,y)]=by[verb(i,y)]||[]).push(i);W.d3top=W.T.D3.filter(i=>!isII(i)).sort((a,b)=>W.str[b]-W.str[a]).slice(0,4);
    for(const v in by){const s=by[v].filter(i=>!W.d3top.includes(i)).map(i=>[i,W.str[i]+r0()*13]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);c.push(...s.slice(0,/BY|WF|NI/.test(v)?2:1))}W.am=c.slice(0,24)}
  {const s=d1.concat(d2).slice().sort((a,b)=>lvOf(a)-lvOf(b)||W.str[b]-W.str[a]),am=[...new Set(W.d3top.concat(W.am))].filter(i=>!s.includes(i));let low=s.slice(32);
   while(am.length+low.length<32){const c=W.T.D3.concat(W.T['R-W']||[]).find(i=>!am.includes(i)&&!isII(i));am.push(c)}
   const B=am.slice(0,32-low.length).concat(low);
   W.cups.DFB=runCup({k:'DFB',c:'DE',l:1,n:'DFB-Pokal',y,teams:s.slice(0,32).concat(B),pots:[s.slice(0,32),B],dates:pd,names:RN,rev:seasonStart(y)-20,home:1,final:{n:'Olympiastadion',o:'Berlin',lat:52.5147,lon:13.2395,cap:74475,g:'Olympiastadion@Berlin'},
     time:(ri,i,fin,n)=>fin?[0,1200]:ri===0?[[-1,1080],[-1,1245],[0,780],[0,930],[0,930],[0,1080],[0,1245],[1,780],[1,930],[1,930],[1,1080],[2,1080],[2,1245]][i%13]:[i%4<2?0:1,i%2?1245:1080]})}
  for(const v in D.VB){const T=[];for(const l in W.T)if(D.L[l].c==='DE'&&D.L[l].l>=3)for(const i of W.T[l])if(verb(i,y)===v&&!isII(i))T.push(i);
    const r=rng(W.seed,v,y),P=T.map(i=>[i,W.str[i]+r()*16]).sort((a,b)=>b[1]-a[1]).slice(0,T.length>=16?16:8).map(x=>x[0]);if(P.length<8)continue;
    const ds=[tueNear(MD(y,'09-29')),tueNear(MD(y,'11-17')),tueNear(MD(y+1,'03-23')),lastSat(y)+7],n=P.length===16?ds:ds.slice(1);
    W.cups['LP'+v]=runCup({k:'LP'+v,c:'DE',l:4,n:D.VB[v][1]||'Landespokal '+D.VB[v][0],y,teams:P,dates:n,names:RN2,rev:seasonStart(y),home:1,time:(ri,i,fin)=>fin?[0,[750,870,990][hash(v)%3]]:[i%2,i%3?1140:1170]})}
  /* Nationale Pokale der anderen Länder. Ab Lieferung 6 spielen alle Vereine des Landes mit, die schwächeren über eine Qualifikation. England: 64er-Hauptfeld, erste Liga und die stärksten danach sind gesetzt, der Rest spielt drei Qualifikationsrunden. */
  const pok=(l,mk,cy,fr)=>{if(cy){if(!(W.oldCups||{})['C-'+l])(W.oldCups=W.oldCups||{})['C-'+l]=mk(y,DAY(y,3,1));W.cups['C-'+l]=W.oldCups['C-'+l];W.oldCups['C-'+l]=W.cups['N-'+l]=mk(y+1,DAY(y+1,2,1))}else W.cups['C-'+l]=mk(y,DAY(y,l==='ENG'||fr?8:10,l==='ENG'||fr?20:5))};
  const alle=(l,all)=>{const cy=cyc(l),en=l==='ENG',N=all.length;let K=8;while(K*2<=N&&K<(en?64:32))K*=2;const gr=!en&&N>2*K; /* gr: so viele Vereine, dass zwei Qualifikationsrunden nötig sind (Frankreich), dann ist die erste Liga gesetzt */
    const f=en?['09-05','10-10','11-07','01-08','01-29','02-26','04-02','04-23','05-22']:cy?[...gr?['03-17']:[],'04-07','04-28','05-19','06-23','08-18','10-31']:[...gr?['09-29']:[],'10-27','12-01','01-12','02-09','04-06','05-22'],erste=new Set(W.T[l]);
    if(en||gr)all=all.filter(i=>erste.has(i)).concat(all.filter(i=>!erste.has(i)));
    const top=en?Math.min(44,Math.floor((8*K-N)/7)):gr?Math.min(erste.size,Math.floor((4*K-N)/3)):Math.max(0,N-2*(N-K));
    pok(l,(Y,rev)=>{const ds=f.map((s,i)=>{const d=MD(cy?Y:(+s.slice(0,2)<7?Y+1:Y),s);return en||i===f.length-1?satFrom(d):tueNear(d)}),h=ds.length-Math.log2(K);
      return runCup({k:'C-'+l,c:l,l:1,n:D.CUP[l]||'Pokal',y:Y,teams:all,q:N>K?[K,top,ds.slice(0,h)]:0,dates:ds.slice(h),names:RN2,rev,final:nVenue(l),time:(ri,i,fin)=>fin?[0,1080]:en?[i%3?0:1,[900,1050,870,960][i%4]]:[i%3,[1110,1140,1200,1230][i%4]]})},cy,gr)};
  for(const l in D.L){const L=D.L[l];if(L.c==='DE')continue;const all=W.T[l].concat(W.P[l]).filter(i=>!isII(i)).sort((a,b)=>W.str[b]-W.str[a]),n=all.length>=32?32:all.length>=16?16:8,cy=cyc(l);
    /* mehr Bewerber als Plätze: ein Drittel der Plätze geht per Los auch an kleine Vereine */
    if(y>=W.lf[6]){W.cups['C-'+l]=null;alle(l,all);continue}
    if(y>=W.lf[5]&&all.length>n){const r=rng(W.seed,l,y,'los'),f=Math.ceil(n*2/3),x=all.splice(f).map(i=>[i,r()]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);all.push(...x.slice(0,n-f).sort((p,q)=>W.str[q]-W.str[p]))}
    const yy=cy?y+1:y,f=cy?['04-28','05-19','06-23','08-18','10-31']:['12-01','01-12','02-09','04-06','05-22'];
    const mk=(Y,rev)=>{let ds=f.map((s,i)=>{const d=MD(cy?Y:(+s.slice(0,2)<7?Y+1:Y),s);return i===4?satFrom(d):l==='ENG'&&i<4?satFrom(d):tueNear(d)});ds=ds.slice(n===32?0:n===16?1:2);return runCup({k:'C-'+l,c:l,l:1,n:D.CUP[l]||'Pokal',y:Y,teams:all.slice(0,n),dates:ds,names:RN2,rev,final:nVenue(l),time:(ri,i,fin)=>fin?[0,1080]:l==='ENG'?[i%3?0:1,[900,1050,870,960][i%4]]:[i%3,[1110,1140,1200,1230][i%4]]})};
    if(cy&&!W.cy)W.cyc0=1;
    if(cy){if(!(W.oldCups||{})['C-'+l]){(W.oldCups=W.oldCups||{})['C-'+l]=mk(y,DAY(y,3,1))}W.cups['C-'+l]=W.oldCups['C-'+l];W.oldCups['C-'+l]=W.cups['N-'+l]=mk(y+1,DAY(y+1,2,1))}
    else W.cups['C-'+l]=mk(y,DAY(y,11,1))}
  Object.assign(W.cups,euro(y));
  /* Relegation */
  {const o={};['D1','D2','D3'].forEach(l=>o[l]=finalOrder(W.S[l][0]));const e=lastSat(y),two=(k,n,a,b,d1,d2)=>{const id=k+y,L={c:'DE',l:D.L[n[1]].l},m1=cupMatch(id+'a','REL',L,0,a,b,d1,1230,e+2),m2=cupMatch(id+'b','REL',L,0,b,a,d2,1230,e+2);m1.rn=n[0]+', Hinspiel';m2.rn=n[0]+', Rückspiel';koResult(m2,rng(W.seed,id),1,m1);extra.push(m1,m2);return m2.w};
   W.o=o;const up2=o.D3.filter(i=>!isII(i)).slice(0,3);W.up2=up2;
   W.relW1=two('RA',['Relegation zur Bundesliga','D1'],o.D1[15],o.D2[2],e+5,e+9);W.relW2=two('RB',['Relegation zur 2. Bundesliga','D2'],up2[2],o.D2[15],e+6,e+10);
   const ch=l=>finalOrder(W.S[l][0]).find(i=>!isII(i)||(lvOf(D.C[i][7])<3));const dir=['R-NO','R-B','R-N'][(y-2026)%3],pl=['R-NO','R-B','R-N'].filter(x=>x!==dir),A=ch(pl[0]),B=ch(pl[1]);
   W.up3=[ch('R-W'),ch('R-SW'),ch(dir),two('RC',['Aufstiegsspiele zur 3. Liga','D3'],A,B,e+5,e+9)];
   W.cups.REL={k:'REL',c:'DE',n:'Relegation und Aufstiegsspiele',y,all:extra,rel:1}}
  /* Nachholspiele: Doppelbelegung und Platzsperren */
  const lg=[],alt=[],busy={};const add=(i,d)=>(busy[i]=busy[i]||new Map()).set(d,(busy[i].get(d)||0)+1),del=(i,d)=>{const n=busy[i].get(d)-1;n?busy[i].set(d,n):busy[i].delete(d)};
  for(const l in W.S)for(const S of W.S[l])for(const m of S.m){(cyc(l)&&S.y===y&&W.hist.length?alt:lg).push(m)}   // laufende Sommersaison ist schon terminiert
  const cups=Object.values(W.cups).flatMap(c=>c.all);for(const m of lg.concat(alt))add(m.h,m.d),add(m.a,m.d);for(const m of cups)add(m.h,m.d),add(m.a,m.d);
  const free=(i,d)=>{const b=busy[i];return!(b.has(d)||b.has(d-1)||b.has(d+1)||(b.has(d-2)&&b.has(d+2)))};
  const move=(m,from)=>{const end=cyc(m.k)?DAY(new Date(m.d*864e5).getUTCFullYear(),12,10):lastSat(y)+(m.lv>4?8:-1);del(m.h,m.d);del(m.a,m.d);let nd=0;
    for(const st of[1,-1]){for(let k=from,z=0;z<130&&!nd;z++,k++){const d=m.d+st*k,w=WD(d);if(w<2||w>4||d>=end)continue;if(st<0&&d<seasonStart(y))break;if(!isMidOK(m,d))continue;if(free(m.h,d)&&free(m.a,d))nd=d}if(nd||m._c)break}
    if(!nd){add(m.h,m.d);add(m.a,m.d);return 0}
    m.mv=m.d;m.d=nd;m.t=m.lv<=3?1110:1140;add(m.h,nd);add(m.a,nd);return 1};
  const isMidOK=(m,d)=>{const x=new Date(d*864e5).getUTCMonth();return!(m.lv>2&&(x===0||(m.lv>4&&x===11)))};
  for(const m of lg){const c=i=>{const b=busy[i];return b.get(m.d)>1||b.has(m.d-1)||b.has(m.d+1)};if(c(m.h)||c(m.a))move(m,3)}
  if(risk())for(const m of lg)if(m.c==='DE'&&m.lv>=3&&!m.mv){const p=icy(m);if(p&&h01(W.seed,m.i,'frost')<p){const d=m.d,t=m.t;m._c=1;if(move(m,9)){m.cx={d,t};m.mv=0}}}
  /* Sammeln */
  const a=seasonStart(y),b=seasonStart(y+1);W.a=a;W.b=b;W.day=new Map();W.by={};W.dates={};
  for(const m of lg.concat(alt,cups)){const put=(d,ph)=>{if(d<a||d>=b)return;let q=W.day.get(d);if(!q)W.day.set(d,q=[]);q.push(ph?Object.assign(Object.create(m),{ph:1,d,t:m.cx.t}):m)};put(m.d);if(m.cx)put(m.cx.d,1);if(m.d>=a&&m.d<b)W.by[m.i]=m}
}
const risk=()=>W.risk;
function icy(m){const d=new Date(m.d*864e5),x=d.getUTCMonth(),f=[1,.9,.28,.04,0,0,0,0,0,.03,.3,.8][x];return[0,0,0,.015,.07,.13,.17][m.lv]*f}
/* Landesverband und Heimatliga in Saison y, mit Berichtigungen ab Lieferung 4 */
function verb(i,y){return D.VN[i]&&y>=W.lf[4]?D.VN[i][0]:D.C[i][9]}
function heim(i,y){return D.VN[i]&&y>=W.lf[4]?D.VN[i][1]:D.C[i][10]}
/* Direkter Vergleich aus Sicht von a: alle Spiele, laufende Saison nur wenn ok(Spiel), neueste zuerst. e = Elfmeterschießen, zählt als Unentschieden. */
function duell(a,b,ok){const o=[],ids=new Set();
  for(const A of W.erg)for(let i=0;i<A.length;i+=5)if(A[i]===a&&A[i+1]===b||A[i]===b&&A[i+1]===a){const s=A[i+3]&1023;o.push({h:A[i],a:A[i+1],d:A[i+2],s:[s>>5,s&31],e:A[i+3]>1023,k:W.kx[A[i+4]]})}
  const live=m=>{if((m.h===a&&m.a===b||m.h===b&&m.a===a)&&!ids.has(m.i)&&ok(m)){ids.add(m.i);o.push({h:m.h,a:m.a,d:m.d,s:m.s,e:/i\. E/.test(m.x||''),k:m.k,i:m.i})}};
  for(const l in W.S)for(const S of W.S[l])S.m.forEach(live);for(const k in W.cups)W.cups[k].all.forEach(live);
  o.sort((x,y)=>y.d-x.d);const z={n:o.length,w:0,u:0,v:0,g:0,k:0,m:o};for(const m of o){const[x,y]=m.h===a?m.s:[m.s[1],m.s[0]];z.g+=x;z.k+=y;if(x>y)z.w++;else if(x<y)z.v++;else z.u++}return z}
function endYear(){
  const y=W.y,H={y,ch:{},tab:{}};const ord={};
  for(const l in D.L){const S=W.S[l][0],o=finalOrder(S);H.ch[l]=o[0];if(D.L[l].l<=3)H.tab[l]=o;ord[D.L[l].c==='DE'?l:l]=o}
  for(const k in W.cups)if(!/^N-|REL/.test(k))H.ch[k]=W.cups[k].win;
  /* Abschlusstabellen und Pokale zum Nachlesen */
  const slim=S=>table(S,1e9).map(({f,...x})=>x);H.fin={};for(const l in D.L)H.fin[l]=slim(W.S[l][0]);H.cups={};for(const k in W.cups)if(!/^N-/.test(k)){const c=W.cups[k];H.cups[k]={k,n:c.n,all:c.all,lp:c.lp?slim(c.lp):0}}
  W.hist.push(H);
  /* Alle Ergebnisse der Saison für den direkten Vergleich, fünf Zahlen je Spiel. Von Kalenderjahr-Ligen nur der beendete Jahrgang. */
  {const M=new Set();for(const l in D.L)for(const m of W.S[l][0].m)M.add(m);for(const k in W.cups)if(!/^N-/.test(k))W.cups[k].all.forEach(m=>M.add(m));
   const A=new Int32Array(M.size*5);let i=0;for(const m of M){let k=W.kx.indexOf(m.k);if(k<0)k=W.kx.push(m.k)-1;A[i++]=m.h;A[i++]=m.a;A[i++]=m.d;A[i++]=m.s[0]*32+m.s[1]+(/i\. E/.test(m.x||'')?1024:0);A[i++]=k}W.erg.push(A)}
  const eo={};for(const c of COEF){const l=c==='DE'?'D1':c;if(ord[l]){const cw=W.cups[c==='DE'?'DFB':'C-'+c],a=ord[l].slice();if(cw&&a.indexOf(cw.win)>5){a.splice(a.indexOf(cw.win),1);a.splice(5,0,cw.win)}eo[c]=a}}
  W.eu=euroEntries(eo);
  /* Landespokalsieger spielen nächste Saison im DFB-Pokal */
  W.d3top=W.o.D3.filter(i=>!isII(i)).slice(0,4);W.am=[];const up2=new Set([W.up2[0],W.up2[1],W.relW2]);
  for(const v in D.VB){const c=W.cups['LP'+v];if(!c)continue;const f=c.rounds[c.rounds.length-1][0],o=[c.win,f.w===f.h?f.a:f.h].filter(i=>!W.d3top.includes(i)&&!up2.has(i));W.am.push(...o.slice(0,/BY|WF|NI/.test(v)?2:1))}
  /* ausländische Ligen */
  if(y+1===W.n2)neuDazu('neu2');for(let i=3;i<=LIEF;i++)if(y+1===W.lf[i])neuDazu('neu'+i);
  for(const l in D.L)if(D.L[l].c!=='DE'&&!cyc(l))W.T[l]=swapPool(l,ord[l],downN(l),y);
  /* deutsche Pyramide */
  const o=W.o,T=W.T,rm=(l,x)=>T[l]=T[l].filter(i=>!x.includes(i));
  const dn1=o.D1.slice(16),r1=W.relW1!==o.D1[15],up1=o.D2.slice(0,2);if(r1){dn1.push(o.D1[15]);up1.push(o.D2[2])}
  const dn2=o.D2.slice(16),up2l=W.up2.slice(0,2);if(W.relW2!==o.D2[15]){dn2.push(o.D2[15]);up2l.push(W.up2[2])}
  rm('D1',dn1);T.D1.push(...up1);rm('D2',dn2.concat(up1));T.D2.push(...dn1,...up2l);rm('D3',up2l);T.D3.push(...dn2);
  T.D3.filter(i=>isII(i)&&T.D3.includes(D.C[i][7])).forEach(i=>{});
  const up3=W.up3,ord3=o.D3.filter(i=>T.D3.includes(i));const must=T.D3.filter(i=>isII(i)&&T.D3.includes(D.C[i][7]));
  const need=T.D3.length+up3.length-20,dn3=[...new Set(must.concat(ord3.slice().reverse()))].slice(0,Math.max(0,need));rm('D3',dn3);T.D3.push(...up3);
  const hm=i=>heim(i,y+1),rl=i=>D.L[D.L[hm(i)].p].p,ol=i=>D.L[hm(i)].p;
  const lvn=()=>{setLevels()};
  const step=(l,inc,ups,size)=>{                    // Zugänge von oben, Aufsteiger von unten, Rest steigt ab
    T[l]=T[l].concat(inc,ups);const od=ord[l].filter(i=>T[l].includes(i));const must=T[l].filter(i=>isII(i)&&T[l].includes(D.C[i][7]));const n=Math.max(0,T[l].length-size);const dn=[...new Set(must.concat(od.slice().reverse()))].slice(0,Math.max(n,must.length));rm(l,dn);return dn};
  const RL=Object.keys(D.L).filter(l=>D.L[l].l===4&&D.L[l].c==='DE'),OL=Object.keys(D.L).filter(l=>D.L[l].l===5),VL=Object.keys(D.L).filter(l=>D.L[l].l===6);
  up3.forEach(i=>RL.forEach(l=>rm(l,[i])));setLevels();
  const okUp=(i,l)=>!isII(i)||lvOf(D.C[i][7])<l;
  const down4={};for(const l of RL){const ch=OL.filter(o=>D.L[o].p===l),K={'R-N':3,'R-NO':2,'R-W':4,'R-SW':4,'R-B':3}[l];let c=[];for(const q of ch)ord[q].filter(i=>okUp(i,4)).slice(0,2).forEach((i,j)=>c.push([i,j*-20+W.str[i]+h01(W.seed,i,y)*6,q]));c=c.sort((a,b)=>b[1]-a[1]).slice(0,K);c.forEach(x=>rm(x[2],[x[0]]));
    step(l,dn3.filter(i=>rl(i)===l),c.map(x=>x[0]),18).forEach(i=>{const q=ol(i);(down4[q]=down4[q]||[]).push(i)})}
  setLevels();const down5={};for(const l of OL){const ch=VL.filter(o=>D.L[o].p===l),up=[];for(const q of ch){const c=ord[q].filter(i=>okUp(i,5))[0];up.push(c);rm(q,[c])}
    if(ch.length===1){const c=ord[ch[0]].filter(i=>okUp(i,5))[1];up.push(c);rm(ch[0],[c])}
    step(l,down4[l]||[],up,D.L[l].t.length).forEach(i=>{let q=hm(i);if(D.L[q].p!==l&&y+1<W.lf[4])q=ch[0];(down5[q]=down5[q]||[]).push(i)})}
  if(y+1===W.nv)neuDazu('neu');
  setLevels();for(const l of VL){T[l]=T[l].concat(down5[l]||[]);const P=W.P[l],size=16,r=rng(W.seed,l,y),want=Math.min(P.length,2),od=ord[l].filter(i=>T[l].includes(i));
    const must=T[l].filter(i=>isII(i)&&T[l].includes(D.C[i][7])),n=Math.min(od.length-6,Math.max(0,T[l].length+want-size-must.length)),rest=od.filter(i=>!must.includes(i)),dn=must.concat(n?rest.slice(-n):[]);rm(l,dn);
    setLevels();const up=P.map(i=>[i,W.str[i]+r()*10]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(i=>!isII(i)||lvOf(D.C[i][7])<6).slice(0,Math.max(0,size-T[l].length));W.P[l]=P.filter(i=>!up.includes(i)).concat(dn);T[l].push(...up)}
  /* Formkurve: Vereine passen sich langsam ihrer Liga an */
  const neu=y+1>=W.sw;if(neu)for(const l in T)T[l].forEach(calm);
  for(const l in T){const m=T[l].reduce((s,i)=>s+W.str[i],0)/T[l].length;for(const i of T[l]){const r=rng(W.seed,i,y,'f');W.str[i]+=(r()+r()+r()-1.5)*(neu?2:3)+(D.C[i][5]-W.str[i])*.1+(D.L[l].c==='DE'?(m-W.str[i])*.12:0)}}
  if(neu)shake(y+1);
  W.y++;startYear()}
/* Name eines Wettbewerbs */
const compName=k=>D.L[k]?D.L[k].n:k==='REL'?'Relegation':(W.cups[k]||W.cups['C-'+k]||{n:k}).n;
