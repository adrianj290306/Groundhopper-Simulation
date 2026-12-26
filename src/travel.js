/* Reisen: Wege, Verkehrsmittel, Übernachtung, Eintritt. Zeiten in Minuten seit 1.1.1970, Zeitzonen bleiben außen vor. */
const rad=Math.PI/180;
function hav(a,b,c,d){const x=Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const CN={DE:'Deutschland',ENG:'England',ESP:'Spanien',ITA:'Italien',FRA:'Frankreich',NED:'Niederlande',BEL:'Belgien',POR:'Portugal',AUT:'Österreich',SUI:'Schweiz',TUR:'Türkei',SCO:'Schottland',DEN:'Dänemark',POL:'Polen',CZE:'Tschechien',SVK:'Slowakei',HUN:'Ungarn',GRE:'Griechenland',CRO:'Kroatien',SVN:'Slowenien',SRB:'Serbien',ROU:'Rumänien',UKR:'Ukraine',CYP:'Zypern',BUL:'Bulgarien',BIH:'Bosnien-Herzegowina',MNE:'Montenegro',MKD:'Nordmazedonien',ALB:'Albanien',KOS:'Kosovo',MDA:'Moldau',LUX:'Luxemburg',MLT:'Malta',NIR:'Nordirland',WAL:'Wales',ISR:'Israel',AZE:'Aserbaidschan',ARM:'Armenien',GIB:'Gibraltar',AND:'Andorra',SMR:'San Marino',RUS:'Russland',NOR:'Norwegen',SWE:'Schweden',FIN:'Finnland',ISL:'Island',IRL:'Irland',LVA:'Lettland',LTU:'Litauen',EST:'Estland',FRO:'Färöer',GEO:'Georgien',BLR:'Belarus',KAZ:'Kasachstan',EU:'Europapokal'};
const WARN=new Set(['RUS','BLR','UKR']);             // Reisewarnung des Auswärtigen Amts
/* Preisniveau für Unterkunft (Hostelbett, einfaches Hotel) und Faktor für Eintritt */
const HOT={DE:[31,72],ENG:[34,88],SCO:[32,84],WAL:[31,74],NIR:[31,78],IRL:[38,102],SUI:[48,118],NOR:[44,104],ISL:[52,132],FRO:[52,124],SWE:[36,86],DEN:[40,98],FIN:[38,88],NED:[39,96],BEL:[33,80],LUX:[38,108],FRA:[33,76],AUT:[34,78],ITA:[32,74],ESP:[27,66],POR:[23,60],MLT:[26,68],ISR:[36,98],CYP:[27,62],GRE:[24,58],CRO:[25,62],SVN:[26,64],CZE:[19,52],POL:[17,46],SVK:[18,48],HUN:[18,50],EST:[20,54],LVA:[18,48],LTU:[18,47],GIB:[45,110],AND:[30,70],SMR:[30,66],TUR:[14,38]};
const hotBase=c=>HOT[c]||[14,38];
/* Landmassen: zwischen ihnen geht es nur über die Übergänge in CROSS */
function land(p){const{lat:a,lon:o,cc}=p;
  if(cc==='ENG'||cc==='SCO'||cc==='WAL')return'GB';if(cc==='IRL'||cc==='NIR')return'IE';if(cc==='ISL')return a<63.5&&o<-19.8&&o>-20.6?'IS':'IS';if(cc==='FRO')return'FO';if(cc==='MLT')return'MT';if(cc==='CYP')return'CY';if(cc==='ISR')return'IL';if(cc==='KAZ')return'KZ';if(cc==='AZE')return'AZ';if(cc==='ARM')return'AM';if(cc==='GEO')return'GE';
  if(cc==='SWE'||cc==='NOR')return'SC';if(cc==='FIN')return o<20.6&&a<60.6?'AX':'FI';if(cc==='DEN')return'DK';if(cc==='EST'||cc==='LVA'||cc==='LTU')return'BT';if(cc==='RUS')return o<23&&a<56?'BT':'RU';
  if(cc==='ESP')return o<-12?'KAN':o>1.1&&a<40.2?'BAL':'IB';if(cc==='POR')return o<-20?'AZO':o<-12?'MAD':'IB';if(cc==='GIB'||cc==='AND')return'IB';if(cc==='TUR')return o<29.02&&a>40.9?'EU':'TR';
  if(cc==='ITA'||cc==='SMR')return a<38.35&&o<15.66?'SIZ':a<41.4&&o<10.2?'SAR':'IT';if(cc==='FRA'&&o>8.3&&a<43.2)return'KOR';if(cc==='GRE'&&a<35.8)return'KRE';return'EU'}
/* von, nach, Punkt A, Punkt B, Stunden, Euro mit Auto, Euro zu Fuß, Bahn durchgehend, Text */
const CROSS=[['EU','DK',54.8,9.4,54.8,9.4,0,0,0,1,''],['DK','SC',55.62,12.6,55.57,12.95,.3,62,0,1,'Öresundbrücke'],['EU','SC',54.15,12.1,55.37,13.16,6.7,115,35,0,'Fähre Rostock–Trelleborg'],['SC','FI',59.33,18.1,60.44,22.22,11,125,40,0,'Fähre Stockholm–Turku'],['SC','FI',65.84,24.1,65.84,24.1,0,0,0,0,''],['BT','FI',59.44,24.75,60.17,24.95,2.6,75,25,0,'Fähre Tallinn–Helsinki'],['SC','AX',60.1,18.8,60.22,19.54,2.3,30,12,0,'Fähre nach Åland'],['FI','AX',60.44,22.22,60.1,19.93,5.3,55,20,0,'Fähre nach Åland'],
['EU','BT',54.2,23,54.2,23,0,0,0,1,''],['EU','GB',50.92,1.81,51.08,1.13,1.3,118,20,1,'Eurotunnel'],['GB','IE',53.31,-4.63,53.35,-6.21,3.8,175,42,0,'Fähre Holyhead–Dublin'],['EU','IB',43.34,-1.79,43.34,-1.79,0,0,0,1,''],['EU','IB',42.46,2.86,42.46,2.86,0,0,0,1,''],['EU','IT',47,11.5,47,11.5,0,0,0,1,''],['EU','IT',45.83,9.03,45.83,9.03,0,0,0,1,''],['EU','IT',45.65,13.8,45.65,13.8,0,0,0,1,''],['EU','IT',43.79,7.55,43.79,7.55,0,0,0,1,''],['EU','IT',45.9,6.95,45.9,6.95,.2,55,0,0,'Mont-Blanc-Tunnel'],
['IT','EU',41.13,16.86,41.31,19.45,10,130,55,0,'Fähre Bari–Durrës'],['IT','SIZ',38.22,15.63,38.19,15.56,.8,42,3,1,'Fähre Messina'],['IT','SAR',43.55,10.3,40.92,9.52,9,125,45,0,'Fähre Livorno–Olbia'],['EU','KOR',43.69,7.28,42.7,9.45,6,105,45,0,'Fähre Nizza–Bastia'],['IT','KOR',43.55,10.3,42.7,9.45,4.5,85,35,0,'Fähre Livorno–Bastia'],['KOR','SAR',41.39,9.16,41.24,9.19,1.2,45,18,0,'Fähre Bonifacio'],['SIZ','MT',36.73,14.85,35.9,14.51,2,110,55,0,'Fähre Pozzallo–Malta'],['IB','BAL',41.36,2.18,39.55,2.63,7.7,150,50,0,'Fähre Barcelona–Palma'],
['EU','KRE',37.94,23.64,35.34,25.14,9,120,42,0,'Fähre Piräus–Iraklio'],['EU','TR',41.05,29.03,41.05,29.03,.3,3,0,1,'Bosporus'],['TR','GE',41.52,41.55,41.52,41.55,1.2,0,0,0,'Grenze Sarpi'],['GE','AM',41.24,44.83,41.24,44.83,.8,0,0,0,'Grenze Sadachlo'],['EU','RU',54.75,31,54.75,31,3,0,0,0,'Grenze'],['BT','RU',57.8,28.3,57.8,28.3,3,0,0,0,'Grenze']];
const CHAIN={};
function chains(a,b){const k=a+b;if(CHAIN[k])return CHAIN[k];const o=[];
  (function go(x,path,seen){if(x===b){o.push(path);return}if(path.length>=5)return;for(const c of CROSS){if(c[0]===x&&!seen.includes(c[1]))go(c[1],path.concat([[c,0]]),seen.concat(c[1]));else if(c[1]===x&&!seen.includes(c[0]))go(c[0],path.concat([[c,1]]),seen.concat(c[0]))}})(a,[],[a]);
  return CHAIN[k]=o}
const HILLY={NOR:1.55,ISL:1.4,FRO:1.7,ALB:1.55,MNE:1.6,BIH:1.5,KOS:1.4,MKD:1.4,SRB:1.35,CRO:1.35,GRE:1.4,SUI:1.32,GEO:1.45,ARM:1.45,ROU:1.35,BUL:1.35,SCO:1.35,AND:1.6};
const SLOW={ALB:.75,MNE:.72,BIH:.72,KOS:.8,MKD:.85,ROU:.82,MDA:.75,GEO:.72,ARM:.72,ISL:.8,NOR:.82,UKR:.8,BLR:.9,KAZ:.85,LVA:.88,EST:.9,FRO:.75,AZE:.8,TUR:.9};
const RC=new Map();
/* Straßenweg: km, Fahrstunden, Fährstunden, Fährkosten, Bahn möglich */
function road(A,B){const key=A.lat.toFixed(2)+A.lon.toFixed(2)+B.lat.toFixed(2)+B.lon.toFixed(2);if(RC.has(key))return RC.get(key);
  const ra=land(A),rb=land(B);let best=null,rail=null;const f=Math.max(1.27,(((HILLY[A.cc]||1.27)+(HILLY[B.cc]||1.27))/2)),v=((SLOW[A.cc]||1)+(SLOW[B.cc]||1))/2;
  for(const ch of chains(ra,rb)){let km=0,h=0,e=0,e2=0,la=A.lat,lo=A.lon,r=1;const tx=[];
    for(const[c,rev]of ch){const p=rev?[c[4],c[5],c[2],c[3]]:[c[2],c[3],c[4],c[5]];km+=hav(la,lo,p[0],p[1]);la=p[2];lo=p[3];h+=c[6];e+=c[7];e2+=c[8];if(!c[9])r=0;if(c[10])tx.push(c[10])}
    km+=hav(la,lo,B.lat,B.lon);km=Math.max(1.5,km*(km<12?1.45:f));const V=km<15?32:km<40?48:km<100?66:km<250?86:98,dh=km/(V*v),w={km,dh,fh:h,fe:e,fp:e2,tx,rail:r},s=dh+h+(e/60);w.s=s;
    if(!best||s<best.s)best=w;if(r&&(!rail||s<rail.s))rail=w}
  const o=best?{...best,railW:rail}:null;if(RC.size>9000)RC.clear();RC.set(key,o);return o}
const TOLL={FRA:.075,ITA:.07,ESP:.02,POR:.07,GRE:.05,CRO:.06,SRB:.035,POL:.01,TUR:.02,NOR:.03,BIH:.02,MKD:.03,ALB:.01,MNE:.01},VIG={SUI:43,AUT:13,CZE:13,SVN:16,HUN:18,SVK:12,ROU:7,BUL:8};
const FUEL=.13;
/* Alle Verkehrsmittel für eine Strecke. Ergebnis: {m,h,eur,win(dep)->bool,tx} */
const LC=new Map();
function modes(A,B,d,cfg){
  const key=[A.lat.toFixed(2),A.lon.toFixed(2),B.lat.toFixed(2),B.lon.toFixed(2),d,cfg.dt?1:0,cfg.bc?1:0].join();if(LC.has(key))return LC.get(key);
  const o={},r=road(A,B),dem=.82+h01(A.lat.toFixed(1),B.lat.toFixed(1),d,'dem')*.5,small=x=>x.lv>=5?.35:x.lv===4?.2:0;
  if(r){
    {const far=Math.max(0,r.km-180),t=B.cc!=='DE'?(TOLL[B.cc]||0)*far:A.cc!=='DE'&&A.cc?(TOLL[A.cc]||0)*far:0,v=B.cc!==A.cc?(VIG[B.cc]||0):0;o.auto={m:'auto',h:r.dh+Math.floor(r.dh/3.01)*.33+r.fh,eur:r.km*FUEL+t+v+r.fe,km:r.km,drive:r.dh,tx:r.tx.join(', ')+(v?(r.tx.length?', ':'')+'Vignette':'')}}
    if(r.railW&&r.railW.km<2600){const w=r.railW,km=w.km*1.04,q=(SLOW[B.cc]||1)*(/^(POL|CZE|HUN|SVK|SRB|CRO|BUL|LTU)$/.test(B.cc)?.85:1),v=km<12?20:km<40?36:km<120?58:km<250?82:108;
      const h=km/(v*Math.min(1,q*1.0))+(km<12?.15:.35)+small(A)+small(B)+w.fh;let e=km<=60?2.4+km*.21:1.42*Math.pow(km,.665)*(.75+dem*.25)+w.fp;const de=A.cc==='DE'&&B.cc==='DE';if(/^(POL|CZE|HUN|SVK|ROU|SRB|BUL|TUR|LTU)$/.test(B.cc)&&/^(POL|CZE|HUN|SVK|ROU|SRB|BUL|TUR|LTU)$/.test(A.cc))e*=.5;
      if(cfg.bc)e*=de?.5:.78;const nz=h>7.5&&h<17;
      if(km>=70||!(cfg.dt&&de))o.bahn={m:'bahn',h,eur:e,km,win:t=>{const x=t%1440,z=(t+h*60)%1440;return nz&&x>=1080&&x<=1410?true:h<=19&&x>=300&&(x+h*60)<=1440+70},tx:w.tx.filter(x=>/tunnel/i.test(x)).length?'Eurostar':'' };
      if(cfg.dt&&de&&km<950){const hr=km/(km<12?20:km<40?34:km<120?50:62)+.2+Math.floor(km/110)*.22+small(A)+small(B);o.regio={m:'regio',h:hr,eur:0,km,win:t=>{const x=t%1440;return x>=285&&x+hr*60<=1440+50},tx:'Deutschlandticket'}}}
    if(r.km>=85&&r.km<1700&&r.fh<9){const h=(r.dh*1.32+r.fh+.55)+small(A)*1.4+small(B)*1.4;o.bus={m:'bus',h,eur:(6.5+.047*r.km)*dem+r.fp*.6+(small(A)+small(B))*9,km:r.km,win:t=>{const x=t%1440;return x>=330||x<=30},tx:''}}}
  const fl=flight(A,B,d,cfg,dem);if(fl)o.flug=fl;
  if(LC.size>12000)LC.clear();LC.set(key,o);return o}
const APC=new Map();
function airports(P){const k=P.lat.toFixed(2)+P.lon.toFixed(2);if(APC.has(k))return APC.get(k);const l=land(P),q={GB:'GB',IE:'IE NI',IS:'IS',FO:'FO',MT:'MT',CY:'CY',IL:'IL',KZ:'KZ',AZ:'AZ',KAN:'ES-K',BAL:'ES-B',AZO:'PT-A',MAD:'PT-M',SIZ:'IT-S',SAR:'IT-D',KOR:'FR-C',KRE:'GR-K',AX:'FI-A',RU:'RU'}[l],iso=/-|GB|IE|NI|IS|FO|MT|CY|IL|KZ|AZ|RU/;
  const o=[];D.AP.forEach((a,i)=>{const d=hav(P.lat,P.lon,a[2],a[3]);if(d>(l==='KZ'?620:l==='IS'?420:330))return;if(q?!q.split(' ').includes(a[5]):iso.test(a[5]))return;const h=.25+d*1.27/(l==='KZ'||l==='IS'?72:68),c=3+d*1.27*.13;o.push({i,a,d,h,c,g:c+h*11+(a[4]-1)*6})});
  o.sort((x,y)=>x.g-y.g);const r=o.slice(0,5);APC.set(k,r);return r}
function flight(A,B,d,cfg,dem){
  const gc=hav(A.lat,A.lon,B.lat,B.lon);if(gc<260&&land(A)===land(B))return null;let best=null;
  for(const x of airports(A))for(const y of airports(B)){if(x.i===y.i)continue;const D0=hav(x.a[2],x.a[3],y.a[2],y.a[3]);if(D0<180)continue;
    const s=x.a[4]+y.a[4],k=x.i<y.i?x.i+'-'+y.i:y.i+'-'+x.i,z=h01(k,'route'),dom=x.a[5].slice(0,2)===y.a[5].slice(0,2);let dir=s===2||(s===3&&z<.8)||(s===4&&D0<2600&&z<(x.a[4]===2?.5:.42))||(s===5&&z<.12)||(dom&&s<=4&&(y.a[4]===1||x.a[4]===1));if(D0>3300&&s>2)dir=false;
    if(dir&&s>=3&&h01(k,WD(d),'tag')>(dom?.95:.72))dir=false;const daily=s===2;
    const day=.72+h01(k,d,'p')*.85+(WD(d)===5||WD(d)===0?.12:0);let e=(26+.052*D0)*day,h=D0/760+.55;if(s===4||s===3&&z<.5)e*=.82;if(!dir){e=e*1.2+58+(s>4?28:0);h+=2.6}if(x.a[4]===3||y.a[4]===3)e+=26;
    const dt=cfg.dt,c1=dt&&A.cc==='DE'?0:x.c,c2=dt&&B.cc==='DE'?0:y.c,H=x.h+1.75+h+.6+y.h,E=e+c1+c2,g=E+H*11;
    if(!best||g<best.g)best={g,m:'flug',h:H,eur:E,km:D0,pre:x.h+1.75,air:h,tx:`${x.a[1]} – ${y.a[1]}${dir?'':' mit Umstieg'}`,fe:e,te:c1+c2,x:x.i,y:y.i,dir}}
  if(best){const p=best.pre*60,L=best.air*60;best.win=t=>{const q=(t+p)%1440;return q>=360&&q<=1290&&q+L<=1500}}
  return best}
const ML={auto:'Auto',bahn:'Bahn',regio:'Regionalzug',bus:'Fernbus',flug:'Flug',fuss:'Zu Fuß'};
/* Unterkunft pro Nacht */
function lodging(P,d,kind){if(kind==='auto')return 0;const b=hotBase(P.cc),q=P.big?1.18:P.lv>=4?.92:1,w=WD(d),x=(w===6?1.18:w===5?1.1:1)*(.85+h01(P.o,d,'hot')*.45)*(P.der?1.12:1);return b[kind==='hotel'?1:0]*q*x}
/* Zuschauer und Eintritt */
const VAL=i=>W.str[i];
function venue(m){const c=D.C[m.h];if(m.v){if(m.v.c!=null){const x=D.C[m.v.c];return{lat:x[1],lon:x[2],st:x[3],o:x[8]||x[0],cc:x[6],cap:x[4],g:gKey(m.v.c),lv:1,big:x[4]>30000}}return{lat:m.v.lat,lon:m.v.lon,st:m.v.n,o:m.v.o,cc:m.c==='DE'||m.k==='DFB'?'DE':m.c,cap:m.v.cap,g:m.v.g,lv:1,big:1}}
  return{lat:c[1],lon:c[2],st:c[3],o:c[8]||c[0],cc:c[6],cap:c[4],g:gKey(m.h),lv:lvOf(m.h),big:c[4]>30000}}
const derOf=m=>DERBY.get(dk(m.h,m.a));
/* Nachfrage nach Karten im Verhältnis zu den Plätzen. Grundlage ist, wie viele Leute die beiden Vereine sonst ziehen. */
const zug=i=>{const c=D.C[i],l=lvOf(i),k=c[4]||[0,20000,12000,6000,2500,1200,700,500][Math.min(7,l)];return isII(i)?Math.min(600,k*.1):k*(c[6]==='DE'?[0,1.05,.88,.62,.3,.16,.13,.1][Math.min(7,l)]:Math.min(1.05,Math.max(.1,(W.str[i]-40)/42)))};
function andrang(m){const v=venue(m),dx=derOf(m),cap=v.cap||[0,20000,12000,6000,2500,1200,700,500][Math.min(7,v.lv)],h=zug(m.h),a=zug(m.a);return(m.rn==='Finale'?(h+a)*1.3:h+a*(m.cup?.5:.35))*(dx?1+dx[3]*.08:1)/cap}
/* Aufschlag durch Knappheit: ab 1,6 Interessenten je Platz, höchstens das Fünffache */
const knapp=m=>Math.min(5,Math.max(1,Math.pow(andrang(m)/1.6,.55)));
function crowd(m){const v=venue(m),r=rng(W.seed,m.i,'zu'),dx=derOf(m),b=dx?1+dx[3]*.16:1,lv=m.c==='EU'?1:Math.max(m.lv,m.cup?m.lv:0),s=W.str[m.h],de=D.C[m.h][6]==='DE';let cap=v.cap||[0,20000,12000,6000,2500,1200,700,500][Math.min(7,v.lv)],n;
  if(isII(m.h))n=(v.lv<=3?900:v.lv===4?380:130)*(.5+r())*b*(dx?1.6:1);
  else if(de&&!m.cup||de&&m.k==='DFB'&&m.lv<=2)n=cap*({1:.965,2:.84,3:cap>14000&&s>54?.72:.55,4:cap>9000&&s>47?.3:.2,5:.16,6:.13}[Math.min(6,v.lv)])*(.85+r()*.3)*b;
  else if(de)n=m.k==='DFB'?cap*(v.lv<=2?.86:.93)*(.9+r()*.2):cap*(m.rn==='Finale'?.55:.2)*(.6+r()*.8)*b;
  else n=cap*Math.min(.98,Math.max(.12,(s-40)/50))*(.8+r()*.35)*b*(m.cup&&m.c!=='EU'?.75:1);
  if(m.rn==='Finale'&&m.c==='EU')n=cap*.99;if(m.k==='DFB'&&m.rn==='Finale')n=cap;if(!v.cap&&v.lv>=4)n=Math.min(n,cap);if(v.lv>=5&&(de||W.y<W.lf[6]))n=Math.min(n,3800+r()*400);
  if(knapp(m)>1)n=Math.max(n,cap*(.97+h01(m.i,'voll')*.03));
  return Math.max(28,Math.round(Math.min(cap*(cap>3000?.995:1),n)))}
const TIX={ENG:58,ESP:48,ITA:36,FRA:30,NED:29,BEL:24,POR:24,TUR:20,SUI:32,AUT:26,SCO:34,DEN:22,NOR:27,SWE:23,GRE:22,ISR:22,POL:13,CZE:13,HUN:12,CRO:15,IRL:17,ISL:17,CYP:14,FIN:17,NIR:15,WAL:11,FRO:13,SVN:10,ROU:10,SRB:9,RUS:14,SVK:9,LUX:10,KAZ:7,AZE:5,MLT:8,GIB:5,AND:0,SMR:5,EST:8,LVA:7,LTU:8};
function ticket(m){const dx=derOf(m),q=h01(m.i,'tx');let p,cc=D.C[m.h][6];
  if(m.k==='UCL')p=cc==='ENG'||cc==='ESP'?72:cc==='DE'||cc==='ITA'||cc==='FRA'?52:34;else if(m.k==='UEL')p=30;else if(m.k==='UECL')p=20;
  else if(cc==='DE'){const l=lvOf(m.h);p=[0,29,21,16,13,9,6,5][Math.min(7,l)];if(isII(m.h))p=Math.min(p,8);if(m.k==='DFB')p*=1.25}
  else{p=TIX[cc]==null?8:TIX[cc];if(m.cup)p*=.8;if(lvOf(m.h)>1&&W.y>=W.lf[6])p*=Math.max(.2,Math.min(1,(W.str[m.h]-20)/55))}   // Ausland unterhalb der ersten Liga: kleiner Verein, kleiner Preis
  if(m.rn!=='Finale')p*=.8+.4*h01('px'+m.h,'tk');   // jeder Verein hat sein eigenes Preisniveau
  if(m.rn==='Finale')p*=m.k==='UCL'?3.4:m.c==='EU'?2.6:2.2;if(dx&&dx[3]>1)p*=1.2;const v=venue(m),n=crowd(m),full=v.cap>9000&&n>=v.cap*.975;const x=knapp(m);let so=x>1.35||(full||x>1)&&q<.62;p=so?p*(1.35+.75*x)+8*Math.min(1,p/15):p*x;p*=kPreis();
  return{p:Math.round(p),so,n,full,x}}
/* Reiseplan: Spiele nacheinander, Heimweg zwischendurch oder Übernachten vor Ort */
const T0=m=>m.d*1440+m.t, TE=m=>T0(m)+(m.cup&&!m.lp?140:115);
const n3=(a,b)=>{let n=0;for(let d=Math.floor((a-180)/1440)+1;d*1440+180<=b;d++)n++;return n};         // Nächte = 3-Uhr-Marken im Zeitraum
const nightDays=(a,b)=>{const o=[];for(let d=Math.floor((a-180)/1440)+1;d*1440+180<=b;d++)o.push(d-1);return o};
const PL=m=>{const v=venue(m);v.der=!!derOf(m);v.m=m;return v};
function latest(x,from,to){                           // spätestmögliche Abfahrt, Ankunft bis "to"
  let t=Math.floor((to-x.h*60)/5)*5;if(!x.win)return t>=from?t:null;for(let i=0;i<220&&t>=from;i++,t-=20)if(x.win(t))return t;return null}
function earliest(x,from){let t=Math.ceil(from/5)*5;if(!x.win)return t;for(let i=0;i<150;i++,t+=20)if(x.win(t))return t;return null}
const PREF={sparsam:3,normal:9,schnell:26};
function segment(ms,cfg,o,from,car,li){                // home -> Spiele -> home, car = ganzer Abschnitt mit dem Auto
  const w=PREF[o.pref]||9,buf=o.buf,home=cfg.home,legs=[],stays=[];let pos=home,t=from,cost=0,val=0,ok=1,why='';
  for(let i=0;i<=ms.length;i++){
    const last=i===ms.length,m=ms[i],to=last?home:PL(m),dl=last?0:T0(m)-buf,key=last?'z'+ms[i-1].i+ms[i-1].d:m.i+m.d,M=modes(pos,to,last?Math.floor(t/1440):m.d,cfg);let best=null;const alt={},near=hav(pos.lat,pos.lon,to.lat,to.lon)<2.2&&pos!==home&&to!==home;
    const ks=car?['auto']:near?['fuss']:['regio','bahn','bus','flug'];if(near)M.fuss={m:'fuss',h:.45,eur:0,km:2,tx:''};
    const sDay=last?Math.floor(t/1440):m.d;for(const k of ks){let x=M[k];if(!x||cfg.zu&&cfg.zu[k]&&sDay>=cfg.zu[k][0]&&sDay<=cfg.zu[k][1])continue;let dep,extra=0;if(car&&x.drive>10)extra=Math.floor((x.drive-.01)/10);const X=extra?{...x,h:x.h+extra*9.5}:x;
      dep=last?earliest(X,t):latest(X,t,dl);if(dep==null)continue;const arr=dep+X.h*60;
      const nb=pos===home?[]:nightDays(t+90,dep),na=last?[]:nightDays(arr,T0(m)),kind=o.bed==='auto'&&!car?'hostel':o.bed;
      let lc=0;nb.forEach(d=>lc+=lodging(pos,d,kind));na.forEach(d=>lc+=lodging(to,d,kind));for(let e=0;e<extra;e++)lc+=lodging(pos.cc&&pos!==home?pos:to,Math.floor(dep/1440),kind);
      const vac=cfg.vac&&!last?nb.length+na.length:0,g=x.eur-Math.min(x.eur,cfg.gutm&&cfg.gutm[k]||0)+lc+X.h*w+vac*w*2.2,c={k,x,dep,arr,nb,na,extra,lc,g,kind};alt[k]=c;if(!best||g<best.g)best=c}
    const ch=o.legs&&o.legs[key];if(!car&&ch&&alt[ch])best=alt[ch];
    if(!best){ok=0;why=last?'Kein Weg nach Hause gefunden':from>-1e9&&i===0?`Für ${cN(m.h)} – ${cN(m.a)} ist es schon zu spät`:`${cN(m.h)} – ${cN(m.a)} ist ${i?'nach dem Spiel davor ':''}nicht rechtzeitig zu erreichen`;return{ok,why,key,m}}
    legs.push({key,from:pos,to,home:last,first:i===0,...best,alt,m});cost+=best.x.eur+best.lc;val+=best.g;pos=to;t=last?best.arr:TE(m)+20}
  return{ok,legs,cost,val,car,dep:legs[0].dep,arr:legs[legs.length-1].arr,ms}}
function planTour(ms,cfg,o,from){                      // o:{pref,buf,bed,car:{idx:bool},gap:{key:'home'|'stay'},legs}
  ms=ms.slice().sort((a,b)=>T0(a)-T0(b));if(!ms.length)return null;const n=ms.length,memo={};
  for(let i=1;i<n;i++)if(T0(ms[i])<TE(ms[i-1]))return{ok:0,why:`${cN(ms[i].h)} – ${cN(ms[i].a)} überschneidet sich mit ${cN(ms[i-1].h)} – ${cN(ms[i-1].a)}`,ms};
  const kv=kVor(ms,cfg,from);if(kv.why)return{ok:0,why:kv.why,ms};cfg=kv.cfg;from=kv.from;
  /* beste Aufteilung in Abschnitte: dynamische Planung über die Rückkehr nach Hause */
  const seg=(i,j,f)=>{const k=i+'-'+j+'-'+Math.round(f);if(memo[k])return memo[k];const sm=ms.slice(i,j),set=sm.map(m=>o.mode&&o.mode[m.i+m.d]).find(x=>x);let c=null;
    if(cfg.car&&set!=='oepnv')c=segment(sm,cfg,o,f,1);let p=set==='auto'&&cfg.car?null:segment(sm,cfg,o,f,0);
    let r=c&&c.ok&&(!p||!p.ok||c.val<=p.val)?c:p||c;if(r&&r.ok){r.other=r===c?p:c;}return memo[k]=r};
  let best=null,fail=null;
  (function go(i,f,acc,val){if(best&&val>=best.val)return;if(i===n){best={segs:acc,val};return}
    for(let j=i+1;j<=n;j++){let bad=0;for(let q=i+1;q<j;q++)if(o.gap&&o.gap[ms[q].i+ms[q].d]==='home')bad=1;if(bad)break;if(j<n&&o.gap&&o.gap[ms[j].i+ms[j].d]==='stay')continue;const s=seg(i,j,f);if(!s||!s.ok){if(s&&(!fail||j>=fail.j))fail={...s,j};continue}if(n>5&&j<n&&T0(ms[j])-TE(ms[j-1])<360&&hav(PL(ms[j]).lat,PL(ms[j]).lon,PL(ms[j-1]).lat,PL(ms[j-1]).lon)<120)continue;go(j,s.arr+30,acc.concat(s),val+s.val)}})(0,from,[],0);
  if(!best)return{ok:0,why:(fail&&fail.why)||'Diese Kombination passt zeitlich nicht',ms};
  const segs=best.segs;let travel=0,bed=0,nights=0,km=0,hrs=0;for(const s of segs)for(const l of s.legs){travel+=l.x.eur;bed+=l.lc;nights+=l.nb.length+l.na.length+l.extra;km+=l.x.km;hrs+=l.x.h}
  let vac=0;if(cfg.vac)for(const s of segs)vac+=vacation(s.dep,s.arr);
  const res={ok:1,ms,segs,travel,bed,nights,km,hrs,vac,home:cfg.home,dep:segs[0].dep,arr:segs[segs.length-1].arr},nein=kNach(res);return nein?{ok:0,why:nein,ms}:res}
function vacation(a,b){let v=0;for(let d=Math.floor(a/1440);d<=Math.floor(b/1440);d++){const w=WD(d);if(w===0||w===6||isHoliday(d))continue;const o=Math.min(b,d*1440+990)-Math.max(a,d*1440+480);if(o>270)v+=1;else if(o>45)v+=.5}return v}
/* Verspätungen: Chance je Verkehrsmittel [klein, groß, Ausfall] */
const DEL={auto:[.22,.05,.004],bahn:[.34,.11,.025],regio:[.3,.09,.03],bus:[.3,.08,.008],flug:[.2,.08,.018],fuss:[0,0,0]};
function delay(k,h,r){const p=DEL[k],q=r(),s=r(),f=Math.min(1.5,.55+h*.16);if(q<p[2]*f)return[210+s*200,2];if(q<(p[1]+p[2])*f)return[50+s*85,1];if(q<(p[0]+p[1]+p[2])*f)return[8+s*32,0];return[0,-1]}
function missP(k,h,buf){let n=0;const r=rng(k,Math.round(h*2),Math.round(buf/5));for(let i=0;i<400;i++)if(delay(k,h,r)[0]>buf+45)n++;return n/400}
