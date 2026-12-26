/* Schicksalskarten: nach jeder Saison drei von neun verdeckten Karten ziehen, sie gelten für die neue Saison.
   Nur die Spielerseite ist betroffen, die Spielwelt bleibt unverändert. Zeiträume sind Tage [a,b], beide eingeschlossen. */
const krund=x=>Math.max(5,x<100?Math.round(x/5)*5:Math.round(x/10)*10);
const MOK=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const tag=d=>{const x=new Date(d*864e5);return x.getUTCDate()+'. '+MOK[x.getUTCMonth()]};
const montag=d=>d+(8-WD(d))%7;
const kNah=(i,km)=>hav(S.cfg.home.lat,S.cfg.home.lon,D.C[i][1],D.C[i][2])<=km;
const pick=(r,a)=>a.length?a[r()*a.length|0]:null;
const KART={
  frei:{n:'Freikarte',g:1,w:5,x2:1,mk:r=>{const f=(lo,hi,km)=>Object.keys(D.L).filter(l=>D.L[l].l>=lo&&D.L[l].l<=hi).flatMap(l=>W.T[l]).filter(i=>kNah(i,km)),c=pick(r,r()<.6?f(1,3,350):f(4,5,120))??pick(r,f(1,3,500))??pick(r,f(1,6,250));return c==null?null:{c}},tx:c=>`Eintritt frei bei einem Heimspiel von ${cN(c.c)}`},
  dauer:{n:'Dauerkarte',g:1,w:2,imm:1,mk:r=>{const c=pick(r,Object.keys(D.L).filter(l=>D.L[l].c==='DE'&&D.L[l].l>=3).flatMap(l=>W.T[l]).filter(i=>kNah(i,60)));return c==null?null:{c}},tx:c=>`Alle Ligaheimspiele von ${cN(c.c)} ohne Eintritt`},
  derby:{n:'Derbykarte',g:1,w:3,mk:()=>({}),tx:()=>'Bei deinem nächsten Derby ist der Eintritt frei'},
  bahn:{n:'Bahn-Gutschein',g:1,w:4,mk:(r,B)=>({v:krund(Math.min(250,Math.max(25,B*(.04+r()*.05))))}),tx:c=>`${eur(c.v)} für Fahrten mit Bahn und Regionalzug`},
  tank:{n:'Tankgutschein',g:1,w:4,ok:c=>c.car,mk:(r,B)=>({v:krund(Math.min(200,Math.max(25,B*(.04+r()*.05))))}),tx:c=>`${eur(c.v)} für Fahrten mit dem Auto`},
  flug:{n:'Flug-Gutschein',g:1,w:2,ok:c=>c.budget>=900,mk:(r,B)=>({v:krund(Math.min(300,B*(.05+r()*.05)))}),tx:c=>`${eur(c.v)} für Flüge`},
  bett:{n:'Hotel-Gutschein',g:1,w:3,mk:(r,B)=>({v:krund(Math.min(200,Math.max(30,B*(.03+r()*.05))))}),tx:c=>`${eur(c.v)} für Übernachtungen`},
  steuer:{n:'Steuererstattung',g:1,w:2,mk:(r,B)=>({e:krund(B*(.05+r()*.07))}),tx:c=>`Das Finanzamt überweist dir ${eur(c.e)}`},
  oma:{n:'Oma steckt dir was zu',g:1,w:2,mk:(r,B)=>({e:krund(Math.max(20,Math.min(100,B*(.02+r()*.03))))}),tx:c=>`${eur(c.e)}, aber iss was Vernünftiges`},
  urlp:{n:'Sonderurlaub',g:1,w:3,ok:c=>c.vac,mk:r=>({u:2+(r()*2|0)}),tx:c=>`${c.u} Urlaubstage extra`},
  lohn:{n:'Lohnabzug',g:0,w:4,mk:(r,B)=>({e:-krund(B*(.06+r()*.06))}),tx:c=>`${eur(-c.e)} weniger in der Hopperkasse`},
  neben:{n:'Nebenkosten-Nachzahlung',g:0,w:3,mk:(r,B)=>({e:-krund(B*(.04+r()*.05))}),tx:c=>`${eur(-c.e)} gehen an den Vermieter`},
  blitz:{n:'Geblitzt',g:0,w:2,ok:c=>c.car,mk:(r,B)=>({e:-krund(Math.min(180,Math.max(20,B*(.02+r()*.03))))}),tx:c=>`${eur(-c.e)} Bußgeld. Das Foto ist unvorteilhaft.`},
  urlm:{n:'Urlaub gestrichen',g:0,w:4,ok:c=>c.vac&&c.vacN>=4,mk:(r,B)=>({u:-Math.min(2+(r()*3|0),S.cfg.vacN/2|0)}),tx:c=>`${-c.u} Urlaubstage weniger`},
  sperre:{n:'Stadionverbot',g:0,w:4,nein:()=>1,mk:r=>{const m=pick(r,[9,10,11,12,14,15,16]),y=W.y+(m>12?1:0),a=DAY(y,(m-1)%12+1,1);return{a,b:DAY(m===12?y+1:y,m%12+1,1)-1}},tx:c=>`Kein Spiel vom ${tag(c.a)} bis ${tag(c.b)}. Du weißt schon, warum.`},
  usperre:{n:'Urlaubssperre',g:0,w:3,mk:r=>{const a=montag(DAY(W.y,8,24)+(r()*245|0));return{a,b:a+27}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} werktags keine Touren während der Arbeitszeit`},
  dienst:{n:'Dienstreise',g:0,w:4,mk:r=>{const a=montag(DAY(W.y,8,24)+(r()*245|0)),c=pick(r,['D1','D2','D3','R-N','R-NO','R-W','R-SW','R-B'].flatMap(l=>W.T[l]).filter(i=>!isII(i)&&!kNah(i,130)));return c==null?null:{a,b:a+3,c}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b+1)} in ${D.C[c.c][8]}. Abendspiele dort sind drin, das Hotel zahlt die Firma.`},
  werk:{n:'Auto in der Werkstatt',g:0,w:3,ok:c=>c.car,mk:r=>{const a=DAY(W.y,8,20)+(r()*250|0);return{a,b:a+20}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} fährst du ohne Auto`},
  streik:{n:'Bahnstreik',g:0,w:3,mk:r=>{const a=DAY(W.y,8,20)+(r()*255|0);return{a,b:a+9}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} fährt kein Zug`},
  /* extremer */
  lotto:{n:'Lottogewinn',g:1,w:1.2,mk:(r,B)=>({e:krund(B*(.6+r()*1.4))}),tx:c=>`${eur(c.e)} aufs Konto. Alle Cousins melden sich plötzlich.`},
  erbe:{n:'Großtante Hilde vererbt',g:1,w:1.5,mk:(r,B)=>({e:krund(B*(.25+r()*.3))}),tx:c=>`${eur(c.e)} und eine Porzellankatze. Die Katze bleibt daheim.`},
  bc100:{n:'BahnCard 100 gefunden',g:1,w:2.5,mk:r=>{const a=DAY(W.y,8,15)+(r()*260|0);return{a,b:a+27}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} fährst du umsonst Bahn. Frag nicht, wem sie gehört.`},
  couch:{n:'Couchsurfing-Legende',g:1,w:2.5,mk:()=>({h:.5}),tx:()=>'Übernachtungen kosten die ganze Saison nur die Hälfte. Dein Rücken zahlt den Rest.'},
  meilen:{n:'Meilenkönig',g:1,w:2,ok:c=>c.budget>=600,mk:()=>({h:.5}),tx:()=>'Flüge kosten die ganze Saison nur die Hälfte. Greta grüßt nicht mehr.'},
  mitf:{n:'Fahrgemeinschaft',g:1,w:2.5,ok:c=>c.car,mk:()=>({h:.5}),tx:()=>'Autofahrten kosten die ganze Saison nur die Hälfte. Dafür läuft hinten Schlager.'},
  platz:{n:'Freund aller Platzwarte',g:1,w:2.5,imm:1,mk:()=>({}),tx:()=>'Ab der 5. Liga abwärts kommst du in Deutschland überall umsonst rein'},
  vip:{n:'VIP-Einladung',g:1,w:2,mk:()=>({}),tx:()=>'Dein nächstes Europapokalspiel kostet keinen Eintritt. Es gibt Häppchen.'},
  blog:{n:'Dein Hopper-Blog geht viral',g:1,w:2.5,mk:(r,B)=>({pro:Math.max(2,Math.round(B*(.004+r()*.006)))}),tx:c=>`${eur(c.pro)} für jeden neuen Ground dieser Saison`},
  home:{n:'Homeoffice',g:1,w:2.5,ok:c=>c.vac,mk:r=>({u:5+(r()*4|0)}),tx:c=>`${c.u} Urlaubstage extra. Der Laptop steht auf dem Wellenbrecher.`},
  engel:{n:'Schutzengel',g:1,w:2.5,mk:()=>({}),tx:()=>'Hebt eine schlechte Karte auf, egal ob du sie schon hast oder erst noch ziehst'},
  krypto:{n:'Kryptotipp vom Schwager',g:0,w:2.5,mk:(r,B)=>({e:-krund(B*(.15+r()*.2))}),tx:c=>`${eur(-c.e)} weg. „Der kommt wieder“, sagt er.`},
  pruef:{n:'Steuerprüfung',g:0,w:2,mk:(r,B)=>({e:-krund(B*(.1+r()*.12))}),tx:c=>`${eur(-c.e)} Nachzahlung. Bratwurst ist kein Arbeitsmittel.`},
  kuend:{n:'Gekündigt',g:0,w:1.5,mk:(r,B)=>({e:-krund(B*(.25+r()*.15)),...(S.cfg.vac?{u:15}:{})}),tx:c=>`${eur(-c.e)} weniger Budget.${c.u?` Dafür ${c.u} freie Tage mehr, man muss das positiv sehen.`:' Der Chef hat deinen Schal gesehen.'}`},
  bundes:{n:'Bundesweites Stadionverbot',g:0,w:1.5,mk:()=>({a:DAY(W.y+1,1,10),b:DAY(W.y+1,6,15)}),nein:(c,m)=>D.C[m.h][6]==='DE'&&lvOf(m.h)<=3,tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} keine Spiele bei Vereinen der 1. bis 3. Liga. Ab der Regionalliga kennt dich keiner.`},
  hausv:{n:'Hausverbot',g:0,w:2.5,mk:r=>{const c=pick(r,['D1','D2','D3','R-N','R-NO','R-W','R-SW','R-B'].flatMap(l=>W.T[l]).filter(i=>i!==S.cfg.fav&&kNah(i,120)));return c==null?null:{c}},nein:(c,m)=>m.h===c.c&&!m.v,tx:c=>`Kein Heimspiel von ${cN(c.c)} in dieser Saison. Es ging um Senf.`},
  einr:{n:'Einreiseverbot',g:0,w:2,mk:r=>({l:pick(r,['ENG','FRA','NED','BEL','AUT','SUI','POL','CZE','DEN','ITA','ESP'])}),nein:(c,m)=>venue(m).cc===c.l,tx:c=>`${CN[c.l]} lässt dich diese Saison nicht rein. Es war nur ein Wimpel.`},
  infl:{n:'Ticket-Wucher',g:0,w:2,mk:()=>({}),tx:()=>'Eintritt kostet dich die ganze Saison die Hälfte mehr'},
  fuehr:{n:'Führerschein weg',g:0,w:2,ok:c=>c.car,mk:r=>{const a=DAY(W.y,8,20)+(r()*180|0);return{a,b:a+90}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} fährst du ohne Auto. Das E-Scooter-Foto wird gelöscht.`},
  angst:{n:'Flugangst',g:0,w:2,mk:r=>{const a=DAY(W.y,8,20)+(r()*150|0);return{a,b:a+120}},tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} steigst du in kein Flugzeug. Du hast eine Doku gesehen.`},
  knie:{n:'Knie kaputt',g:0,w:2,mk:r=>{const a=DAY(W.y,8,20)+(r()*230|0);return{a,b:a+41}},nein:(c,m)=>{const v=venue(m),h=homeAt(m.d);return hav(h.lat,h.lon,v.lat,v.lon)>100},tx:c=>`Alte-Herren-Kick, Minute 3. Vom ${tag(c.a)} bis ${tag(c.b)} nur Spiele im Umkreis von 100 km.`},
  wurst:{n:'Stadionwurst des Grauens',g:0,w:2.5,mk:r=>{const a=DAY(W.y,8,20)+(r()*260|0);return{a,b:a+6}},nein:()=>1,tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} verlässt du das Bad nicht`},
  hochz:{n:'Hochzeit der Cousine',g:0,w:2.5,mk:r=>{const a=montag(DAY(W.y,8,24)+(r()*245|0))+4;return{a,b:a+2}},nein:()=>1,tx:c=>`Vom ${tag(c.a)} bis ${tag(c.b)} bist du verplant. Wer heiratet bitte während der Saison?`},
  umzug:{n:'Kalle zieht um',g:0,w:2.5,mk:r=>{const a=montag(DAY(W.y,8,24)+(r()*245|0))+5;return{a,b:a}},nein:()=>1,tx:c=>`Am ${tag(c.a)} schleppst du eine Waschmaschine in den vierten Stock. Kein Spiel.`},
  /* weder noch */
  noch:{n:'Nachschlag',g:2,w:2.5,mk:()=>({}),tx:()=>'Du ziehst zwei Karten mehr. Glückwunsch oder Beileid.'},
  niete:{n:'Niete',g:2,w:1.5,mk:r=>({t:r()*4|0}),tx:c=>['Ein handgestrickter Schal in den Farben von niemandem','Ein Jahr Gratis-Senf. Wurst musst du selbst mitbringen.','Ein signiertes Foto vom Ersatztorwart der Reserve','Eine Tröte. Deine Nachbarn sind informiert.'][c.t]}};
/* Wetten: n erreichen bis zum Stichtag (f zählt), Einsatz e gewinnen oder zahlen. neg: es darf nichts passieren */
const wS=B=>B<300?0:B<1000?1:B<4000?2:3,wH=['Kalle','Dein Schwager','Wirt Manni','Kollegin Sabine','Der Platzwart'];
const cntU=(V,f)=>new Set(V.map(f)).size;
const WETT={
  derby:{n:'Derbywette',m:12,z:s=>[1,2,3,5][s],f:V=>V.filter(v=>v.der).length,x:c=>`dass du keine ${c.n} Derbys siehst`,x1:'dass du kein Derby siehst'},
  null:{n:'Langweilerwette',m:15,z:s=>[1,1,2,2][s],f:V=>V.filter(v=>v.s[0]+v.s[1]===0).length,x:c=>`dass du keine ${c.n} Spiele ohne Tore erwischst`,x1:'dass du kein 0:0 erwischst'},
  tore:{n:'Spektakelwette',m:17,z:()=>1,f:V=>V.filter(v=>v.s[0]+v.s[1]>=7).length,x1:'dass du kein Spiel mit mindestens sieben Toren siehst'},
  land:{n:'Weltenbummlerwette',m:17,z:s=>[2,3,5,9][s],f:V=>cntU(V,v=>v.cc),x:c=>`dass du es nicht in ${c.n} Länder schaffst, Heimat zählt mit`},
  dopp:{n:'Dopplerwette',m:12,z:s=>[1,1,2,3][s],f:V=>{const c={};V.forEach(v=>c[v.d]=(c[v.d]||0)+1);return Object.values(c).filter(n=>n>1).length},x:c=>`dass du nicht an ${c.n} Tagen zwei Spiele schaffst`,x1:'dass du nie zwei Spiele an einem Tag schaffst'},
  dorf:{n:'Dorfplatzwette',m:15,z:s=>[2,3,4,6][s],f:V=>V.filter(v=>v.n<250).length,x:c=>`dass du dir keine ${c.n} Spiele mit unter 250 Zuschauern antust`},
  abc:{n:'Alphabetwette',m:17,z:s=>[4,6,9,14][s],f:V=>cntU(V,v=>v.o[0].normalize('NFD')[0].toUpperCase()),x:c=>`dass du keine Orte mit ${c.n} verschiedenen Anfangsbuchstaben schaffst`},
  ausw:{n:'Auswärtssiegwette',m:12,z:s=>[1,2,3,5][s],f:V=>V.filter(v=>v.s[0]<v.s[1]).length,x:c=>`dass du keine ${c.n} Auswärtssiege siehst`,x1:'dass du keinen Auswärtssieg siehst'},
  mont:{n:'Montagswette',m:17,z:()=>1,f:V=>V.filter(v=>WD(v.d)===1).length,x1:'dass du an keinem Montag ein Spiel findest'},
  elf:{n:'Nervenkitzelwette',m:17,z:()=>1,f:V=>V.filter(v=>/i\. E/.test(v.x||'')).length,x1:'dass du kein Elfmeterschießen erlebst'},
  adv:{n:'Entzugswette',m:12,neg:1,z:()=>0,f:V=>V.length,x1:'dass du es vom 1. bis 24. Dezember nicht ohne Fußball aushältst'}};
for(const k in WETT){const w=WETT[k];KART['w_'+k]={n:w.n,g:2,w:1.6,mk:(r,B)=>({w:k,n:w.z(wS(B)),bis:w.m===12?DAY(W.y,12,24):w.m===15?DAY(W.y+1,3,31):DAY(W.y+1,5,31),...(w.neg?{von:DAY(W.y,12,1)}:{}),e0:krund(B*(r()<.2?.2+r()*.15:.05+r()*.08)),t:r()*wH.length|0}),
  tx:c=>`${wH[c.t]} wettet ${eur(c.e0)}, ${c.n<2&&w.x1||w.x(c)}${w.neg?'':` (bis ${tag(c.bis)})`}`}}
const wN=c=>WETT[c.w].f(S.visits.filter(v=>!v.off&&v.y===W.y&&v.d<=c.bis&&(!c.von||v.d>=c.von)));
/* Fällige Wetten abrechnen, liefert Meldungen */
let WET=[];function wetten(d){for(const c of KA()){if(!c.w||c.aus)continue;const neg=WETT[c.w].neg,n=wN(c),aus=neg?(n?-1:d>c.bis?1:0):n>=c.n?1:d>c.bis?-1:0;if(!aus)continue;c.aus=aus;const e=aus>0?c.e0:Math.min(c.e0,Math.max(0,S.money));S.money=Math.round(S.money+aus*e);S.led.push({d,x:KART[c.k].n,e:-aus*e,c:'budget'});WET.push(`${KART[c.k].n} ${aus>0?'gewonnen: +':'verloren: −'}${eur(e)}`)}}
const kTx=c=>KART[c.k].tx(c);
/* Neun Karten für die neue Saison mischen: ein bis drei Wetten oder Kurioses, der Rest nach Zufall gut oder schlecht */
const lang=c=>c.b-c.a>40;
function mkDraw(){const r=rng(S.seed,'karten',W.y),B=S.cfg.budget,o=[],have={},nw=1+(r()*3|0),ng=r()*(10-nw)|0;
  const fill=(g,n)=>{let t=0;while(n>0&&t++<400){const P=Object.keys(KART).filter(k=>KART[k].g===g&&(!KART[k].ok||KART[k].ok(S.cfg))&&(have[k]||0)<(KART[k].x2?2:1));if(!P.length)break;let q=r()*P.reduce((s,k)=>s+KART[k].w,0),k=P[0];for(const x of P){k=x;if((q-=KART[x].w)<0)break}
      const c=KART[k].mk(r,B);if(!c||c.a&&!lang(c)&&o.some(x=>x.a&&!lang(x)&&x.a<=c.b+4&&c.a<=x.b+4)||c.c!=null&&o.some(x=>x.c===c.c))continue;have[k]=(have[k]||0)+1;o.push({k,...c});n--}};
  fill(2,nw);fill(1,ng);fill(0,9-nw-ng);fill(1,9-o.length);
  for(let i=o.length-1;i>0;i--){const j=r()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return{y:W.y,d:o,p:[]}}
const zahl=z=>Math.min(z.d.length,3+(z.p.some(i=>z.d[i].k==='noch')?2:0));
const zieh=()=>S&&S.cfg.kart!==0&&S.draw&&S.draw.y===W.y&&S.draw.p.length<zahl(S.draw)?S.draw:null;
function ziehe(i){const z=zieh();if(!z||!z.d[i]||z.p.includes(i))return null;z.p.push(i);const c={...z.d[i]};if(c.v)c.r=c.v;if(c.e){if(c.e<0)c.e=-Math.min(-c.e,Math.max(0,Math.floor(S.money/2)));S.money=Math.round(S.money+c.e);S.led.push({d:today(),x:'Karte: '+KART[c.k].n,e:-c.e,c:'budget'})}if(c.u){const v=S.vacLeft;S.vacLeft=Math.max(0,v+c.u);c.u=S.vacLeft-v}S.cards.push(c);
  /* Schutzengel nimmt die teuerste schlechte Karte zurück */
  const en=S.cards.find(x=>x.k==='engel'&&!x.weg),bd=en&&S.cards.filter(x=>KART[x.k].g===0&&!x.nix).sort((p,q)=>(p.e||0)-(q.e||0))[0];if(bd){en.weg=1;bd.nix=1;if(bd.e){S.money-=bd.e;S.led.push({d:today(),x:'Schutzengel',e:bd.e,c:'budget'})}if(bd.u)S.vacLeft=Math.max(0,S.vacLeft-bd.u)}
  estC.clear();return c}
const KA=()=>S&&S.cards||[],kPreis=()=>KA().some(c=>c.k==='infl'&&!c.nix)?1.5:1,imZ=(c,d)=>d>=c.a&&d<=c.b;
/* Freier Eintritt für dieses Spiel? used: schon in derselben Tour eingelöste Karten */
const freiK=(m,used)=>KA().find(c=>!c.weg&&!c.nix&&!(used&&used.includes(c))&&(c.k==='frei'?c.c===m.h&&!m.v:c.k==='dauer'?c.c===m.h&&!m.cup:c.k==='derby'?!!derOf(m):c.k==='platz'?D.C[m.h][6]==='DE'&&!m.cup&&lvOf(m.h)>=5:c.k==='vip'?m.c==='EU':0))||null;
const kDienst=d=>KA().find(c=>c.k==='dienst'&&!c.nix&&imZ(c,d));
const kOrt=c=>{const x=D.C[c.c];return{n:x[8],lat:x[1],lon:x[2],cc:'DE'}};
const homeAt=d=>{const c=kDienst(d);return c?kOrt(c):S.cfg.home};
const kNein=m=>KA().find(c=>!c.nix&&KART[c.k].nein&&(!c.a||imZ(c,m.d))&&KART[c.k].nein(c,m));
const kWarum=c=>KART[c.k].n+(c.a?` bis ${tag(c.b)}`:'');
/* vor der Planung: Startort, Auto, Bahn und Sperren. ms ist nach Anstoß sortiert */
function kVor(ms,cfg,from){let c2={...cfg};for(const m of ms){const c=kNein(m);if(c)return{why:kWarum(c)}}for(const c of KA()){if(c.nix)continue;if(c.k==='bc100'&&imZ(c,ms[0].d))c2.gutm={...c2.gutm,bahn:1e6,regio:1e6};if(c.r>0){c2.gutm={...c2.gutm,...(c.k==='bahn'?{bahn:c.r,regio:c.r}:c.k==='tank'?{auto:c.r}:c.k==='flug'?{flug:c.r}:{})}}if(!c.a)continue;const n=ms.filter(m=>imZ(c,m.d)).length;
    if((c.k==='werk'||c.k==='fuehr')&&n)c2.car=0;if(c.k==='streik')c2.zu={...c2.zu,bahn:[c.a,c.b],regio:[c.a,c.b]};if(c.k==='angst')c2.zu={...c2.zu,flug:[c.a,c.b]};
    if(c.k==='dienst'){if(n===ms.length){c2.home=kOrt(c);c2.car=0;from=Math.max(from,c.a*1440+720)}else if(n)return{why:`Du bist bis ${tag(c.b+1)} auf Dienstreise in ${D.C[c.c][8]}. Plane die Spiele dort als eigene Tour`};else if(ms[0].d>c.b)from=Math.max(from,c.b*1440+1440+960)}}
  return{cfg:c2,from}}
/* nach der Planung: Arbeitszeiten prüfen, Freikarten und Gutscheine anrechnen */
function kNach(p){const arr=p.arr;for(const c of KA()){if(!c.a||c.nix)continue;const a=c.a*1440,b=(c.b+1)*1440,v=(x,y)=>p.segs.reduce((s,g)=>{const q=Math.max(g.dep,x),e=Math.min(g.arr,y);return s+(e>q?vacation(q,e):0)},0);
    if(c.k==='usperre'&&v(a,b)>0)return`Urlaubssperre bis ${tag(c.b)}, diese Tour geht nicht ohne freien Tag`;
    if(c.k==='dienst'){if(imZ(c,p.ms[0].d)){if(v(a,b+960)>0)return'Auf Dienstreise bekommst du nicht frei';if(arr>b+960)return'Die Tour dauert länger als deine Dienstreise'}else if(p.ms[0].d<c.a&&arr>a+360)return`Du musst am ${tag(c.a)} früh zur Dienstreise`}}
  const used=[];p.tk=p.ms.map(m=>{const t=ticket(m),c=freiK(m,used);if(!c)return t;if(!KART[c.k].imm)used.push(c);return{...t,p:0,so:false,frei:KA().indexOf(c)+1}});p.tix=p.tk.reduce((s,x)=>s+x.p,0);
  const sum=f=>p.segs.reduce((s,g)=>s+g.legs.reduce((q,l)=>q+f(l),0),0),by=(...k)=>sum(l=>k.includes(l.x.m)?l.x.eur:0),amt={bahn:by('bahn','regio'),tank:by('auto'),flug:by('flug'),bett:p.bed};p.gut=[];
  const ab=(i,k,x)=>{const e=Math.floor(Math.min(x,amt[k]));if(e>0){amt[k]-=e;p.gut.push({i,e,k})}},HB={couch:'bett',meilen:'flug',mitf:'tank'};
  KA().forEach((c,i)=>{if(c.k==='bc100'&&imZ(c,p.ms[0].d))ab(i,'bahn',1e6);if(HB[c.k])ab(i,HB[c.k],amt[HB[c.k]]*c.h)});KA().forEach((c,i)=>{if(c.r>0)ab(i,c.k,c.r)});p.total=Math.round(p.travel+p.bed)+p.tix-p.gut.reduce((s,g)=>s+g.e,0);return''}
/* Stand einer Karte in Worten */
const kStand=c=>c.nix?'vom Schutzengel aufgehoben':c.w?(c.aus>0?'gewonnen':c.aus<0?'verloren':WETT[c.w].neg?`bis ${tag(c.bis)}`:`${wN(c)} von ${c.n}`):c.k==='engel'?(c.weg?'eingesetzt':'nicht gebraucht'):c.k==='noch'||c.k==='niete'?'':c.v?(c.r>0?(c.r<c.v?`noch ${eur(c.r)}`:'noch voll'):'aufgebraucht'):c.weg?'eingelöst':c.a?(today()>c.b?'überstanden':today()>=c.a?'läuft':`ab ${tag(c.a)}`):c.e||c.u?'verbucht':KART[c.k].imm||c.h||c.pro||KART[c.k].g===0?'gilt':'offen';
/* Spielstand und Spielregeln */
let S=null;
const today=()=>Math.floor(S.t/1440);
const known=m=>TE(m)<=S.t;
const cfgOf=()=>S.cfg;
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €';
function newGame(c,seed){
  S={v:1,sw:2026,fv:2025,nv:2026,n2:2026,lf:lfNeu(2026),seed:seed||Math.random().toString(36).slice(2,9),cfg:c,money:c.budget,vacLeft:c.vacN||0,y:2026,sel:[],opt:defOpt(),visits:[],led:[],stars:[],ach:{},goals:[],seas:[],tn:0,cards:[],ts:Date.now()};
  initWorld(S.seed,!!c.risk,S.sw,S.fv,S.nv,S.n2,S.lf);S.t=W.a*1440+480;startSeason(1);return S}
const defOpt=()=>({pref:'normal',buf:45,bed:c0()});
const c0=()=>'hostel';
function book(txt,e,cat,d){S.led.push({d:d==null?today():d,x:txt,e:Math.round(e),c:cat});S.money=Math.round(S.money-e)}
function startSeason(first){const c=S.cfg;
  if(!first){S.money+=c.budget;S.vacLeft=c.vacN||0;S.led.push({d:today(),x:'Neues Jahresbudget',e:-c.budget,c:'budget'})}
  else S.led.push({d:today(),x:'Startbudget',e:-c.budget,c:'budget'});
  if(c.bc&&c.bcPay)book('BahnCard 50',244,'abo');if(c.dt&&c.dtPay)book('Deutschlandticket, 12 Monate',756,'abo');
  S.goals=mkGoals();S.y=W.y;S.cards=[];S.draw=first||c.kart===0?null:mkDraw()}
function loadGame(o){S=o;if(!S.cards)S.cards=[];S.opt=Object.assign(defOpt(),S.opt);if(!S.sw)S.sw=S.y+1;if(!S.fv)S.fv=S.y;if(!S.nv)S.nv=S.y+1;if(!S.n2)S.n2=S.y+1;S.lf=lfNeu(S.y+1,S.lf);initWorld(S.seed,!!S.cfg.risk,S.sw,S.fv,S.nv,S.n2,S.lf);let g=0;while(W.y<S.y&&g++<80)endYear();return S}
/* Zeit vorstellen, über den 1. Juli hinweg mit Saisonwechsel */
function goTo(t){let sum=null;S.t=Math.max(S.t,Math.round(t));while(S.t>=W.b*1440){sum=closeSeason();endYear();startSeason()}wetten(today());return sum}
function closeSeason(){wetten(W.b);const vs=S.visits.filter(v=>v.y===W.y),o={y:W.y,n:vs.length,g:vs.filter(v=>v.nw).length,km:Math.round(vs.reduce((s,v)=>s+(v.km||0),0)),left:S.money,goals:S.goals.map(g=>({x:goalTxt(g),ok:!!g.ok})),
    ch:['D1','D2','D3'].map(l=>finalOrder(W.S[l][0])[0]),dfb:W.cups.DFB.win,cl:W.cups.UCL.win,up:W.o.D2.slice(0,2).concat(W.relW1!==W.o.D1[15]?[W.o.D2[2]]:[]),dn:W.o.D1.slice(16).concat(W.relW1!==W.o.D1[15]?[W.o.D1[15]]:[])};
  /* Bundesliga: Endplatz gegen Erwartung aus der Grundstärke ohne Phase und Form */
  const fo=finalOrder(W.S.D1[0]),ex=fo.slice().sort((p,q)=>(W.str[q]-drift(q))-(W.str[p]-drift(p))),df=fo.map((i,k)=>[i,ex.indexOf(i)+1,k+1]).sort((p,q)=>(q[1]-q[2])-(p[1]-p[2])),z=df[df.length-1];if(df[0][1]-df[0][2]>3)o.sur=df[0];if(o.sur&&z[2]-z[1]>3)o.flop=z;
  const f=S.cfg.fav;if(f!=null){for(const l in W.T)if(W.T[l].includes(f)){const s=W.S[l][0];o.fav={l,p:table(s,1e9).findIndex(x=>x.i===f)+1}}}
  if(S.cards.length)o.kt=S.cards.map(c=>({n:KART[c.k].n,g:KART[c.k].g,x:kTx(c),s:c.w||c.nix?kStand(c):''}));S.seas.push(o);return o}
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
      if(l.home)continue;const m=l.m,late=arr-T0(m),v=venue(m),tk=p.tk[p.ms.indexOf(m)],dx=derOf(m);if(tk.frei&&!m.ph&&!KART[KA()[tk.frei-1].k].imm)KA()[tk.frei-1].weg=1;
      const o={i:m.i,d:m.d,t:m.t,y:W.y,k:m.k,kn:compName(m.k),c:m.c,lv:m.cup?0:m.lv,rn:m.rn||(m.r+1)+'. Spieltag',h:m.h,a:m.a,hn:cN(m.h),an:cN(m.a),g:v.g,st:v.st,o:v.o,cc:v.cc,lat:v.lat,lon:v.lon,n:tk.n,p:tk.p,km:Math.round(kmS),tr:tid,via:l.x.m,hl:lvOf(m.h)};
      if(dx)o.der=[dx[0],dx[3]];
      if(m.ph){o.off='Platz gesperrt';extra-=tk.p;ev.push({t:T0(m),b:1,x:`${cN(m.h)} – ${cN(m.a)}: Platz gefroren, Spiel kurzfristig abgesagt. ${tk.frei?'Die Freikarte bleibt gültig.':'Eintritt gibt es zurück.'}`})}
      else if(late>45){o.off='verpasst';ev.push({t:T0(m),b:1,x:`${cN(m.h)} – ${cN(m.a)} verpasst. Ankunft ${Math.round(late)} Minuten nach Anstoß, der Ground zählt nicht.`})}
      else{if(late>0)o.lt=Math.round(late);o.s=m.s;if(m.x)o.x=m.x;if(m.agg)o.agg=m.agg}
      newV.push(o)}}
  const seen=new Map(seenG());const g0=new Set(S.visits.filter(v=>!v.off).map(v=>v.cc));for(const o of newV)if(!o.off){if(!seen.has(o.g)){o.nw=1;seen.set(o.g,1)}if(!g0.has(o.cc)){o.nc=o.cc==='DE'?0:1;g0.add(o.cc)}}
  const d=Math.floor(p.dep/1440),nm=newV.map(v=>v.o).filter((x,i,a)=>a.indexOf(x)===i).join(', ');
  let gf=0,gb=0;for(const g of p.gut||[]){if(KA()[g.i].r)KA()[g.i].r-=g.e;if(g.k==='bett')gb+=g.e;else gf+=g.e}
  book('Fahrt: '+nm,p.travel-gf,'fahrt',d);if(p.bed-gb>=1)book(`Übernachtung (${p.nights}): ${nm}`,p.bed-gb,'bett',d);if(p.tix)book('Eintritt: '+nm,p.tix,'karten',d);if(Math.round(extra))book('Unvorhergesehenes: '+nm,extra,'pech',d);
  if(S.cfg.vac)S.vacLeft=Math.round((S.vacLeft-p.vac)*2)/2;
  const bl=KA().find(c=>c.pro&&!c.nix),nb=newV.filter(o=>o.nw).length;if(bl&&nb){const e=bl.pro*nb;S.money+=e;S.led.push({d,x:KART.blog.n,e:-e,c:'budget'});ev.push({t:p.arr,b:0,x:`Dein Blog bringt ${eur(e)} für ${nb===1?'einen neuen Ground':nb+' neue Grounds'}.`})}
  S.visits.push(...newV);const a0=Object.keys(S.ach).length;S.sel=[];S.opt=Object.assign(defOpt(),{pref:S.opt.pref,buf:S.opt.buf,bed:S.opt.bed});
  const ach=checkAch(Math.floor(p.arr/1440)),goals=checkGoals();const ids=new Set(p.ms.map(m=>m.i));S.stars=S.stars.filter(x=>!ids.has(x));
  const sum=goTo(p.arr+shift+20);
  return{p,vis:newV,ev,ach,goals,extra:Math.round(extra),cost:p.total+Math.round(extra),sum}}
/* Auswertung */
function stats(vs){const v=(vs||S.visits).filter(x=>!x.off),u=f=>new Set(v.map(f)).size;
  const land={},clubs={};v.forEach(x=>{land[x.cc]=(land[x.cc]||0)+1;clubs[x.h]=clubs[x.a]=1});
  return{n:v.length,g:u(x=>x.g),vn:Object.keys(clubs).length,cc:u(x=>x.cc),ders:v.filter(x=>x.der).length,dn:u(x=>x.der?dk(x.h,x.a):'')-(v.some(x=>!x.der)?1:0),goals:v.reduce((s,x)=>s+x.s[0]+x.s[1],0),km:v.reduce((s,x)=>s+x.km,0),land,lv:l=>v.filter(x=>x.lv===l).length,v}}
const vbOf=v=>D.C[v.h][6]==='DE'?(D.VN[v.h]||[D.C[v.h][9]])[0]:null;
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
  const sg=seenG();let c=[];for(let d=from;d<=to;d++){const h=homeAt(d);for(const m of dayMatches(d)){if(T0(m)<S.t+60||locked(m)||kNein(m))continue;const v=venue(m),k=hav(h.lat,h.lon,v.lat,v.lon);if(k>(kind==='derby'||kind==='fern'?1900:kind==='billig'?170:330))continue;if(kind==='derby'&&!derOf(m))continue;if(kind==='fern'&&v.cc==='DE')continue;
    c.push({m,k,v:(sg.has(v.g)?3:12)+(derOf(m)?derOf(m)[3]*(kind==='derby'?12:4):0)+W.str[m.h]*.09-k*(kind==='derby'?.012:kind==='fern'?.008:.05)})}}
  if(!c.length)return null;c.sort((a,b)=>b.v-a.v);c=c.slice(0,kind==='derby'||kind==='fern'?70:110);const B=S.cfg.budget,z=kind==='billig'?1:B<900?.6:Math.max(1,Math.min(5,B/2500)),cap=Math.min(S.money,(kind==='billig'?60:kind==='viele'?260:kind==='fern'?480:330)*z),lam=(kind==='billig'?.45:kind==='viele'?.1:.07)/Math.max(1,z*.7),   // reiche Hopper dürfen weiter weg
   want=kind==='viele'?4:kind==='billig'?2:3;
  const tr=ms=>{const p=planTour(ms,S.cfg,{pref:S.opt.pref,buf:S.opt.buf,bed:S.opt.bed},S.t);return p&&p.ok&&p.total<=cap&&(!S.cfg.vac||p.vac<=S.vacLeft)?p:null};
  let pool=c.map(x=>{const p=tr([x.m]);return p?{...x,g:x.v-p.total*lam}:null}).filter(Boolean).sort((a,b)=>b.g-a.g);if(!pool.length)return null;
  let best=null;for(const s of pool.slice(0,kind==='viele'?4:3)){let ms=[s.m],p=tr(ms),val=s.v;for(let q=1;q<want;q++){let bb=null;for(const x of pool.slice(0,45)){if(ms.includes(x.m)||ms.some(m=>venue(m).g===venue(x.m).g))continue;if(ms.some(m=>Math.abs(T0(m)-T0(x.m))<130))continue;const pp=tr(ms.concat(x.m));if(!pp)continue;const g=x.v+(kind==='viele'?8:0)-(pp.total-p.total)*lam;if(g>0&&(!bb||g>bb.g))bb={g,x,pp}}if(!bb)break;ms=ms.concat(bb.x.m);p=bb.pp;val+=bb.x.v+(kind==='viele'?8:0)}
    const sc=val-p.total*lam;if(!best||sc>best.sc)best={sc,p}}
  return best&&best.p}
