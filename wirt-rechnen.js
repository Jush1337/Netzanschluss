/* Wirtschaftlichkeit von PV und Speicher. Reine Rechnung, keine Anzeige. Braucht wetter.js und kern.js.
   Arten: efh Einfamilienhaus, gew Gewerbe, mfh Mehrfamilienhaus, sp Speicher nachrüsten. Geld in Euro, Preise in ct/kWh. */
const WI_DACH={s:[[0,1]],so:[[-45,1]],sw:[[45,1]],o:[[-90,1]],w:[[90,1]],ow:[[-90,.5],[90,.5]],n:[[180,1]]};
/* ---------- Lastprofile: 24 Stundenwerte je Tagesart [Werktag, Samstag, Sonntag], Winteraufschlag ---------- */
const WI_PROFIL=(()=>{const f=(...l)=>{const a=[];l.forEach(([bis,v])=>{while(a.length<bis)a.push(v)});return a};return{
 buero:[f([6,.14],[7,.35],[8,.75],[17,1],[18,.6],[19,.35],[24,.16]),f([24,.15]),f([24,.13]),.1],
 werkstatt:[f([5,.12],[6,.4],[9,1],[10,.85],[12,1],[13,.65],[16,1],[17,.45],[24,.13]),f([7,.12],[12,.3],[24,.12]),f([24,.11]),.08],
 laden:[f([6,.32],[7,.5],[8,.8],[19,1],[20,.8],[21,.5],[24,.32]),f([6,.32],[7,.5],[8,.8],[18,1],[19,.6],[24,.32]),f([24,.32]),0],
 gastro:[f([7,.22],[10,.45],[11,.75],[14,.95],[17,.6],[22,1],[23,.7],[24,.35]),f([7,.25],[10,.5],[11,.8],[14,1],[17,.7],[23,1.1],[24,.5]),f([7,.25],[10,.5],[11,.85],[14,1.1],[17,.75],[21,1],[24,.4]),0],
 hof:[f([4,.35],[5,.6],[8,1],[15,.5],[16,.7],[19,1],[20,.6],[24,.38]),f([4,.35],[5,.6],[8,1],[15,.48],[16,.7],[19,1],[20,.6],[24,.38]),f([4,.35],[5,.6],[8,1],[15,.42],[16,.65],[19,1],[20,.55],[24,.36]),.05],
 dauer:[f([6,.88],[18,1],[24,.92]),f([6,.86],[18,.94],[24,.88]),f([24,.86]),0]}})();
function gewLast(typ){const key='gew'+typ;if(lastCache[key])return lastCache[key];const P=WI_PROFIL[typ],r=zufall(815),L=new Float64Array(QH);
 for(let d=0;d<365;d++){const t=d%7,p=P[t<5?0:t-4],s=sommerzeit(d)?1:0,w=1+P[3]*Math.cos(2*Math.PI*(d-15)/365),tg=.93+.14*r();for(let q=0;q<96;q++){const x=q/4+s-.5,h=Math.floor(x),k=x-h,a=p[(h+24)%24],b=p[(h+25)%24];L[d*96+q]=(a*(1-k)+b*k)*w*tg*(.9+.2*r())}}
 return lastCache[key]=norm(L,1)}
/* viele Wohnungen: gemischte Haushalte, um ganze Wochen versetzt, dadurch glatter als ein einzelner */
function mfhLast(n){const m=Math.max(1,Math.min(12,Math.round(n))),key='mfh'+m;if(lastCache[key])return lastCache[key];const L=new Float64Array(QH),T=['normal','weg','da'],W=7*96;
 for(let i=0;i<m;i++){const h=hausLast(T[i%3]),v=Math.floor(i/3)*W*(i%2?-1:1);for(let q=0;q<QH;q++)L[q]+=h[(q+v+QH)%QH]}
 return lastCache[key]=norm(L,1)}

/* ---------- Vergütung und Mieterstromzuschlag in ct/kWh ---------- */
const wiStufen=(kwp,l)=>{let v=0,s=0;for(const[g,c]of l){if(kwp>v){s+=(Math.min(kwp,g)-v)*c;v=g}}return s/kwp};
function wiTarif(e){if(e.regel==='eigen')return e.eigenTarif||0;if(e.regel==='2027')return e.kwp<20?7:Math.max(0,e.markt-(e.abzug||0));return wiStufen(e.kwp,[[10,7.70],[40,6.66],[1e9,5.44]])+(e.kwp>100?.4:0)}
const wiZuschlag=e=>e.modell!=='ms'?0:e.zuschlag!=null?e.zuschlag:e.regel==='2026'?wiStufen(e.kwp,[[10,2.51],[40,2.33],[1e9,1.57]]):0;
const wiGrenze=e=>e.art==='sp'?0:e.regel==='2027'&&e.kwp>=20?(e.kwp<100?.5:0):e.grenze||0;

/* ---------- Energie ---------- */
const wiMerk=new Map();
function wiEnergie(e){
 const last=new Float64Array(QH);let wp=null,auto=null;
 if(e.art==='gew'){const g=gewLast(e.profil);for(let i=0;i<QH;i++)last[i]=g[i]*e.verbrauch}
 else if(e.art==='mfh'){const m=mfhLast(e.we*e.quote),k=e.we*e.quote*e.jeWe,a=e.allg/QH;for(let i=0;i<QH;i++)last[i]=m[i]*k+a;if(e.wp>0){const w=wpLast(.25,false);wp=new Float64Array(QH);for(let i=0;i<QH;i++)wp[i]=w[i]*e.wp}}
 else{const p=lastPaket({typ:e.typ||'normal',haus:e.haus,wp:e.wp,wpOpt:false,auto:e.auto,laden:e.laden,anwesend:'teils'});for(let i=0;i<QH;i++)last[i]=p.last[i];wp=p.wp;auto=p.auto}
 const pv=pvKurve(WI_DACH[e.dach].map(([azi,anteil])=>({azi,neig:e.neig,anteil})),e.ertrag>0?e.ertrag/e.kwp:0),a={speicherJahre:e.speicherJahre,degrad:e.degrad},b={pv,last,wp,auto,kw:e.kw,eta:e.eta,grenze:wiGrenze(e)};
 const key=JSON.stringify([e.art,e.kwp,e.dach,e.neig,e.ertrag,e.haus,e.wp,e.auto,e.laden,e.typ,e.profil,e.verbrauch,e.we,e.quote,e.jeWe,e.allg,e.kwh,e.altKwh,e.kw,e.eta,b.grenze,a]);
 if(wiMerk.has(key))return wiMerk.get(key);
 const vor=e.art==='sp'?e.altKwh||0:0,mit=satz(b,e.kwp,vor+e.kwh,a),ohne=e.kwh>0?satz(b,e.kwp,vor,a):mit;
 const r={mit,ohne,monate:sim({...b,kwp:e.kwp,kwh:vor+e.kwh},true).monate};if(wiMerk.size>30)wiMerk.delete(wiMerk.keys().next().value);wiMerk.set(key,r);return r}
/* eigene Werte für den selbst genutzten Solarstrom: alle Läufe im gleichen Verhältnis anpassen */
function wiAnpassen(s,f){const o=s.last-s.netz,n=Math.min(o*f,s.last,o+s.ein),netz=s.last-n;return{...s,netz,netzWp:s.netz>0?s.netzWp*netz/s.netz:0,ein:s.ein+o-n,autarkie:1-netz/s.last,eigen:s.erz?1-(s.ein+o-n+s.weg)/s.erz:0}}

/* ---------- Abschreibung und Kredit ---------- */
function wiAfa(I,s,N){const n=s.jahre,out=[];let rest=I;const satz_=Math.min(3/n,.3);
 for(let y=1;y<=N;y++){let a=0;if(y<=n&&rest>0){const lin=s.sonder?(y<=5?I/n:rest/(n-y+1)):rest/(n-y+1);a=s.art==='deg'?Math.max(rest*satz_,rest/(n-y+1)):lin;if(s.sonder&&y===1)a+=.4*I;a=Math.min(a,rest)}rest-=a;out.push(a)}return out}
function wiKredit(K,z,n,N){const i=z/12,m=n*12,rate=K<=0?0:i>0?K*i/(1-(1+i)**-m):K/m,zins=[],tilg=[],rest=[];let r=K;
 for(let y=1;y<=N;y++){let a=0,b=0;for(let k=0;k<12&&r>.005;k++){const x=r*i,t=Math.min(r,rate-x);a+=x;b+=t;r-=t}zins.push(a);tilg.push(b);rest.push(r<.01?0:r)}return{rate,zins,tilg,rest}}

/* ---------- Geld ---------- */
function wiRechne(e){
 const E=wiEnergie(e);let{mit,ohne}=E;const N=e.art==='sp'?Math.min(e.jahre,e.speicherJahre):e.jahre;
 if(e.eigen>0&&e.art!=='sp'){const f=e.eigen/(mit.neu.last-mit.neu.netz),a=s=>({neu:wiAnpassen(s.neu,f),alt:wiAnpassen(s.alt,f)});const g=mit===ohne;mit=a(mit);ohne=g?mit:a(ohne)}
 const tarif=e.art==='sp'?e.altTarif:wiTarif(e),regelJ=e.art==='sp'?e.restJahre:20,zus=e.art==='mfh'?wiZuschlag(e):0,I=(e.art==='sp'?0:e.pvPreis||0)+(e.kwh>0?e.spPreis||0:0),L=e.speicherJahre;
 const fak=e.art==='sp'&&e.eigen>0?e.eigen/Math.max(1,ohne.neu.netz-mit.neu.netz):1,miet=e.art==='mfh'?e.we*e.quote*e.jeWe/mit.neu.last:0;
 const lauf=steig=>{const J=[];for(let y=1;y<=N;y++){const pf=(1+steig)**(y-1),t=(y<=regelJ?tarif:e.markt)/100,w=(s,k)=>y<=L?mix(s.mit.neu[k],s.mit.alt[k],(y-1)/Math.max(1,L-1)):mix(s.ohne.neu[k],s.ohne.alt[k],Math.min(1.6,(y-1)/Math.max(1,L-1))),S={mit,ohne};
   const v=mit.neu.last,n=w(S,'netz'),ei=w(S,'ein'),p=e.preis/100*pf,q=[];let alt=0,neu=0;
   if(e.art==='sp'){const g=mix(ohne.neu.netz,ohne.alt.netz,(y-1)/Math.max(1,L-1)),ee=mix(ohne.neu.ein,ohne.alt.ein,(y-1)/Math.max(1,L-1));q.push(['Weniger Strom gekauft',(g-n)*fak*p],['Weniger eingespeist',-(ee-ei)*fak*t])}
   else if(e.art==='mfh'){const c=v-n,ve=e.verkauf/100*pf;q.push(['Solarstrom an die Bewohner',c*miet*ve]);if(zus>0&&y<=20)q.push(['Mieterstromzuschlag',c*miet*zus/100]);if(e.modell==='ms'&&e.rest>0)q.push(['Gewinn am Reststrom',n*miet*(ve-e.rest/100*pf)]);if(miet<.9999)q.push(['Gesparter Allgemeinstrom',c*(1-miet)*p]);q.push(['Einspeisung ins Netz',ei*t])}
   else{const pw=(e.preisWp||e.preis)/100*pf,nw=e.wp>0&&e.art==='efh'?w(S,'netzWp'):0,vw=e.art==='efh'?e.wp:0;alt=(v-vw)*p+vw*pw;neu=(n-nw)*p+nw*pw;q.push(['Gesparter Stromeinkauf',alt-neu],['Einspeisung ins Netz',ei*t])}
   J.push({q,nutzen:q.reduce((s,x)=>s+x[1],0),kosten:I*e.betrieb+(e.fix||0),alt,neu,ein:ei*t,netz:n,genutzt:v-n+ei})}return J};
 const geld=(steig,I_=I)=>{const J=lauf(steig),K=Math.min(e.kredit||0,I_),kr=wiKredit(K,e.kreditZins||0,e.kreditJahre||10,N),afa=e.steuer?wiAfa(I_,e.steuer,N):Array(N).fill(0),s=e.steuer?e.steuer.satz:0,pos=[-I_],cf=[-I_];
  J.forEach((j,i)=>{j.afa=afa[i];j.zins=kr.zins[i];j.tilg=kr.tilg[i];j.steuer=s*(j.nutzen-j.kosten-afa[i]-kr.zins[i]);j.frei=j.nutzen-j.kosten-j.steuer-j.zins-j.tilg;pos.push(pos[i]+j.nutzen-j.kosten-j.steuer-j.zins);cf.push(j.nutzen-j.kosten-s*(j.nutzen-j.kosten-afa[i]))});
  let am=null;for(let y=1;y<=N;y++){if(pos[y]>=0&&pos[y-1]<0)am=y-1-pos[y-1]/(pos[y]-pos[y-1]);else if(pos[y]<0)am=null}
  const kz=kennzahlen(cf,e.zins);return{J,pos,amort:am,gewinn:pos[N],irr:kz.irr,kapitalwert:kz.kapitalwert,kr,K,ek:I_-K}};
 const g=geld(e.steig),T=Math.min(e.ziel,N),sT=g.J.slice(0,T).reduce((s,j)=>s+j.nutzen-(e.fix||0),0);
 let kb=I,kw=0;g.J.forEach((j,i)=>{const d=(1+e.zins)**(i+1);kb+=j.kosten/d;kw+=(e.art==='sp'?mix(ohne.neu.netz-mit.neu.netz,ohne.alt.netz-mit.alt.netz,i/Math.max(1,L-1))*fak:j.genutzt)/d});
 return{...g,N,I,tarif,zus,miet,mit:mit.neu,ohne:ohne.neu,monate:E.monate,fak,hoechst:sT/(1+T*e.betrieb),T,gestehung:kw>0?kb/kw*100:null,geld,grenze:wiGrenze(e)}}
