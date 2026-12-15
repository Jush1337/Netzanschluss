/* Baukasten „Schrank bestücken“: Bauteile antippen, Feld antippen, Regeln prüfen.
   Maße und Regeln wie in felder.js (VDE-AR-N 4100), Zählerschrank 1.350 mm hoch, Felder 250 mm breit.
   1 Einheit im Bild = 2 mm, 1 TE = 18 mm = 9 Einheiten, eine Reihe hat 12 TE. Speichert in localStorage na-btbau. */
(()=>{
const box=document.getElementById('btbau'),D=window.BTD;if(!box||!D)return;
const T=D.T,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),SP='na-btbau';
/* Zonen: Schlüssel, Name, Kurzname, von mm, bis mm, Reihen */
const ZN={vfo:['Verteilerfeld über dem AAR','VF über dem AAR',0,300,2],aar:['AAR, anlagenseitiger Anschlussraum','AAR',300,600,2],rfz:['RfZ, Raum für Zusatzanwendungen','RfZ · plombiert',600,750,1],zf:['Zählerfeld','Zählerfeld · plombiert',750,1050,0],nar:['NAR, netzseitiger Anschlussraum','NAR · plombiert',1050,1350,1],
 vf:['Verteilerfeld','Verteilerfeld',0,1050,7],apz:['APZ, Anschlusspunkt Zählerplatz','APZ · plombierbar',1050,1350,1]};
const FT={z:['vfo','aar','rfz','zf','nar'],v:['vf','apz']};
const LAY={a:['Zählerfeld und Verteilerfeld',['z','v']],b:['Zwei Zähler, z. B. für die Wärmepumpe',['z','v','z']],c:['Nur ein Zählerfeld',['z']]};
/* Was in die Zone gehört: [passt, gehört nicht hinein] */
const ZI={nar:['Sammelschiene, SLS-Schalter, Überspannungsschutz Typ 1, Abgriff für Gateway und APZ','LS-Schalter und RCD deiner Stromkreise, NH-Sicherungen als Trennvorrichtung','Hier ist der Strom noch nicht gezählt. Darum ist alles plombiert und gehört zum Netzbetreiber.'],
 zf:['der Zähler, sonst nichts','alles andere','Unten kommt ungezählter Strom an, oben geht gezählter ab. Den Zähler setzt nur der Messstellenbetreiber.'],
 rfz:['Smart-Meter-Gateway, Steuerbox, Netzwerkbuchse','Klemmen, Relais und Schalter des Kunden','Gehört zum Messstellenbetreiber und ist plombiert.'],
 aar:['Hauptschalter oder RCD als Trennstelle, Abzweigklemme, Klemmen, höchstens 3 einphasige Stromkreise bis 16 A','eine komplette Wohnungsverteilung, Schütze und Koppelrelais','Ab hier beginnt die Anlage des Kunden. Der Strom ist schon gezählt.'],
 vfo:['RCD, LS-Schalter, Steuergeräte','mehr als zwei Stromkreise mit Dauerlast bis 3 × 16 A','Ein kleines Verteilerfeld direkt über dem AAR, zwei Reihen.'],
 vf:['RCD, LS-Schalter, Schütze, Relais, Energiezähler, Überspannungsschutz Typ 2','Geräte vor dem Zähler, Geräte des Messstellenbetreibers','Hier werden die Stromkreise der Anlage abgesichert. Nicht plombiert.'],
 apz:['Ende der Datenleitung, Netzwerkbuchse, seit 2026 auch Gateway und Steuerbox','Klemmen, Relais und Sicherungen des Kunden','Im neuen Zählerschrank ist ein APZ oder ein Steuergerätefeld Pflicht.']};
/* Bauteile im Baukasten: Breite in TE, kurze Aufschrift, Farbe, erlaubte Zonen */
const B={ls:[1,'LS','s',['vf','vfo','aar']],ls3:[3,'LS 3-pol.','s',['vf','vfo','aar'],'ls','LS-Schalter, dreipolig'],rcd:[4,'RCD','r',['vf','vfo','aar']],rcds:[4,'RCD Typ S','r',['vf','vfo','aar']],rcbo:[2,'FI/LS','r',['vf','vfo','aar']],afdd:[2,'AFDD','s',['vf','vfo']],
 hs:[3,'Haupt­schalter','h',['aar','vf']],sls:[4.5,'SLS','h',['nar']],spd1:[4,'SPD Typ 1','u',['nar']],spd2:[4,'SPD Typ 2','u',['aar','vf','vfo']],mss:[2.5,'Motor­schutz','s',['vf']],
 schuetz:[2,'Schütz','t',['vf','vfo']],kr:[1,'Relais','t',['vf','vfo']],sts:[1,'Strom­stoß','t',['vf','vfo']],nas:[4,'NA-Schutz','t',['vf']],emz:[4,'Energie­zähler','t',['vf','aar']],
 smgw:[6,'Gateway','m',['rfz','apz']],stbox:[6,'Steuerbox','m',['rfz','apz']],zae:[0,'Zähler','m',['zf']],hlak:[4,'Abzweig­klemme','k',['aar']],rk:[1,'Klemme','k',['aar','vf','vfo']],nkl:[4,'N/PE­Klemmen','k',['aar','vf','vfo']]};
/* Was nicht in den Zählerschrank gehört, und warum */
const NEIN={nh:'NH-Sicherungen sitzen im Hausanschlusskasten vor dem Zählerschrank. Als Trennvorrichtung im NAR sind sie seit 2026 nicht mehr vorgesehen, dafür gibt es den SLS-Schalter.',
 neozed:'In neuen Zählerschränken nicht mehr vorgesehen. Vor dem Zähler übernimmt das der SLS-Schalter, für die Stromkreise nimmst du LS-Schalter.',
 diazed:'Gibt es nur noch in alten Anlagen. In einen neuen Zählerschrank gehören SLS-Schalter und LS-Schalter.',
 gpv:'Gehört auf die Gleichstromseite: in den Generatoranschlusskasten oder den Wechselrichter.',lsch:'Leistungsschalter sitzen in Hauptverteilungen von Gewerbe und Industrie, nicht im Zählerschrank eines Hauses.',
 rdc:'Diese Fehlerstromerkennung steckt in der Wallbox. Im Verteilerfeld sitzt nur der RCD Typ A davor.',nhlt:'Gehört in Haupt- und Kabelverteiler oder vor einen Wandler, nicht in einen Zählerschrank mit Direktmessung.',
 trenn:'Trennschalter sitzen in Mittelspannungsanlagen. In der Niederspannung gibt es ihn als N-Trennklemme.',dcf:'Der DC-Freischalter sitzt am oder im Wechselrichter, auf der Gleichstromseite.',
 spd3:'Typ 3 gehört direkt ans Gerät, zum Beispiel in die Steckdosenleiste, höchstens 10 m davon entfernt.',spdpv:'Gehört auf die Gleichstromseite: an den Wechselrichter oder in den Generatoranschlusskasten.',
 ct:'Stromwandler gibt es nur bei großen Strömen im Wandlerschrank. Dieser Baukasten zeigt einen Schrank mit Direktmessung.',uv:'Die Unterverteilung ist ein eigener Kasten. Ihr Gegenstück im Zählerschrank ist das Verteilerfeld, in das du die Geräte gerade setzt.',
 hut:'Die Hutschienen sind schon eingebaut. Jede graue Reihe im Bild ist eine.',ps:'Die Phasenschiene steckt oben auf den Geräten einer Reihe und verbindet RCD und LS-Schalter. Sie belegt keinen eigenen Platz.',
 ssch:'Die Sammelschiene ist im NAR schon eingezeichnet. Auf sie werden SLS-Schalter und Überspannungsschutz gesteckt.',hes:'Die Haupterdungsschiene sitzt im Hausanschlussraum beim Hausanschluss, nicht im Zählerschrank.',
 ltg:'Leitungen verbinden die Geräte. Sie werden nicht auf die Hutschiene gesetzt.'};
const ohne=h=>String(h||'').replace(/<[^>]+>/g,''),nm=k=>B[k]?.[5]||T[k]?.n||k,te=k=>B[k][0],idv=k=>B[k]?.[4]||k;
const KR=['ls','ls3','rcbo','afdd'],RC=['rcd','rcds'];
/* Zustand */
let S={l:'a',P:{}},sel=null,pick=null,grp='sich',msg=null;
try{const s=JSON.parse(localStorage.getItem(SP)||'null');if(s&&LAY[s.l]&&typeof s.P==='object')S=s}catch(e){}
const sichern=()=>{try{localStorage.setItem(SP,JSON.stringify(S))}catch(e){}};
const felder=()=>LAY[S.l][1].map((t,i)=>({t,i,n:t==='z'?'Zählerfeld Z'+(LAY[S.l][1].slice(0,i+1).filter(x=>x==='z').length):'Verteilerfeld'}));
const reihen=(f,z)=>{const k=f+':'+z,n=ZN[z][4]||1;let r=S.P[k];if(!Array.isArray(r))r=[];while(r.length<n)r.push([]);return S.P[k]=r.slice(0,n)};
const sum=a=>Math.round(a.reduce((s,k)=>s+te(k),0)*10)/10;
const alle=(f,z)=>reihen(f,z).flat();
const frei=(f,z,k)=>{if(z==='zf')return alle(f,z).length?-1:0;const R=reihen(f,z),ok=r=>sum(r)+te(k)<=12+1e-9;let i=-1;/* LS-Schalter zu ihrem RCD, ein neuer RCD in eine leere Reihe */
 if(KR.includes(k)&&k!=='rcbo')i=R.findIndex(r=>ok(r)&&r.some(x=>RC.includes(x)));else if(RC.includes(k))i=R.findIndex(r=>!r.length);return i>=0?i:R.findIndex(ok)};
/* Darf das Bauteil k in Zone z von Feld f? Gibt null oder den Grund zurück */
function grund(k,f,z){const b=B[k];if(!b)return NEIN[k]||'Gehört nicht in den Zählerschrank.';
 if(!b[3].includes(z)){const w=b[3].map(x=>ZN[x][1].split(' ·')[0]).join(', ');return`${nm(k)} gehört nicht in ${z==='zf'?'das Zählerfeld':z==='vf'||z==='vfo'?'das Verteilerfeld':'den '+ZN[z][1].split(' ·')[0]}. Hier passt: ${ZI[z][0]}. ${nm(k)} gehört in: ${w}.`}
 if(z==='aar'&&KR.includes(k)){const n=alle(f,z).filter(x=>KR.includes(x)).length;if(n>=3)return'Im AAR sind höchstens drei Stromkreise erlaubt. Weitere gehören ins Verteilerfeld.'}
 if(frei(f,z,k)<0)return z==='zf'?'Auf diesem Zählerplatz sitzt schon ein Zähler. Für einen zweiten Zähler brauchst du ein zweites Zählerfeld.':`${ZN[z][1].split(' ·')[0]} ist voll. ${nm(k)} braucht ${String(te(k)).replace('.',',')} TE, so viel ist in keiner Reihe mehr frei.`;
 return null}
/* Prüfliste */
function pruefen(){const F=felder(),L=[],hat=(k,zs)=>F.some(f=>FT[f.t].some(z=>zs.includes(z)&&alle(f.i,z).includes(k))),zahl=(ks,zs)=>F.reduce((s,f)=>s+FT[f.t].filter(z=>zs.includes(z)).reduce((t,z)=>t+alle(f.i,z).filter(x=>ks.includes(x)).length,0),0);
 const leer=F.every(f=>FT[f.t].every(z=>!alle(f.i,z).length));if(leer)return[['i','Der Schrank ist noch leer. Wähle oben ein Bauteil und tippe auf ein grünes Feld, oder tippe auf „Beispiel einbauen“.']];
 F.filter(f=>f.t==='z').forEach(f=>{const z=f.n.slice(-2);
  L.push(alle(f.i,'zf').length?['ok',`${z}: Der Zähler sitzt im Zählerfeld.`]:['x',`${z}: Das Zählerfeld ist leer. Ohne Zähler ist es kein Zählerplatz.`]);
  const s=alle(f.i,'nar').filter(x=>x==='sls').length;L.push(s===1?['ok',`${z}: SLS-Schalter im NAR vor dem Zähler.`]:s?['w',`${z}: ${s} SLS-Schalter. Einer je Zähler reicht.`]:['x',`${z}: Im NAR fehlt der SLS-Schalter. Vor jedem Zähler am Hauptstromnetz ist er Pflicht.`]);
  const tr=alle(f.i,'aar').filter(x=>x==='hs'||RC.includes(x));L.push(tr.length?['ok',`${z}: Trennstelle im AAR: ${nm(tr[0])}. Damit lässt sich die Anlage hinter dem Zähler freischalten.`]:['x',`${z}: Im AAR fehlt die Trennstelle für die Kundenanlage, zum Beispiel ein Hauptschalter oder ein RCD.`]);
  const a=alle(f.i,'aar');if(a.includes('ls3'))L.push(['w',`${z}: Ein dreiphasiger Stromkreis im AAR ist nur erlaubt, wenn der Zähler nur PV oder eine Wärmepumpe misst. Sonst gehört er ins Verteilerfeld.`]);
  const o=alle(f.i,'vfo').filter(x=>KR.includes(x)).length;if(o>2)L.push(['w',`${z}: ${o} Stromkreise im Verteilerfeld über dem AAR. Dort sind höchstens zwei mit Dauerlast bis 3 × 16 A erlaubt, etwa Wallbox und Wärmepumpe. Licht und Steckdosen gehören besser ins große Verteilerfeld.`])});
 L.push(hat('spd1',['nar'])?['ok','Überspannungsschutz Typ 1 im NAR, so nah wie möglich an der Einspeisung.']:hat('spd2',['aar','vf','vfo'])?['w','Nur Typ 2 nach dem Zähler. Das reicht, wenn das Haus keine Blitzschutzanlage und keine Freileitung hat. Üblich ist Typ 1 oder ein Kombiableiter im NAR.']:['x','Kein Überspannungsschutz. Er ist in fast jedem Neubau Pflicht, am besten als Typ 1 oder Kombiableiter im NAR.']);
 const ls=zahl(['ls','ls3','afdd'],['vf','vfo','aar']),rc=zahl(RC,['vf','vfo','aar']),fl=zahl(['rcbo'],['vf','vfo','aar']);
 if(ls&&!rc)L.push(['x',`${ls} Stromkreise ohne RCD. Steckdosen bis 32 A und Stromkreise im Freien brauchen einen RCD mit 30 mA. Setze ihn in dieselbe Reihe links neben die LS-Schalter.`]);
 else if(ls>rc*6)L.push(['w',`${ls} LS-Schalter, aber nur ${rc} RCD. Faustregel: höchstens sechs Stromkreise je RCD, sonst löst er durch die vielen kleinen Ableitströme leicht aus.`]);
 else if(rc===1&&ls>2)L.push(['w','Nur ein RCD für alle Stromkreise. Löst er aus, ist alles dunkel. Besser mindestens zwei RCD, auf die die Stromkreise verteilt sind.']);
 else if(ls||fl)L.push(['ok',`${ls+fl} Stromkreise, ${rc} RCD${fl?`, ${fl} davon als FI/LS mit eigenem Fehlerschutz`:''}. Das passt.`]);
 L.push(F.some(f=>f.t==='v')?['ok','Der APZ sitzt unten im Verteilerfeld. Im neuen Schrank ist er Pflicht.']:['x','Kein APZ und kein Steuergerätefeld. Im neuen Zählerschrank ist eins davon Pflicht. Wähle oben einen Schrank mit Verteilerfeld.']);
 const gw=hat('smgw',['rfz','apz']),sb=hat('stbox',['rfz','apz']);
 L.push(gw?['ok','Das Smart-Meter-Gateway sitzt im Bereich des Messstellenbetreibers.']:['i','Kein Gateway. Braucht das Haus ein intelligentes Messsystem, etwa wegen PV, Wärmepumpe oder Wallbox, setzt es der Messstellenbetreiber in RfZ oder APZ.']);
 if(sb&&!gw)L.push(['w','Die Steuerbox bekommt ihre Befehle über das Gateway. Ohne Gateway kann sie nicht schalten.']);else if(sb)L.push(['ok','Steuerbox und Gateway sind da. Damit kann der Netzbetreiber nach § 14a steuern.']);
 if(hat('nas',['vf']))L.push(['i','Einen zentralen NA-Schutz braucht es erst ab 30 kVA Erzeugung. Darunter steckt er im Wechselrichter.']);
 let cap=0,use=0;F.forEach(f=>['vf','vfo'].forEach(z=>{if(FT[f.t].includes(z)){reihen(f.i,z).forEach(r=>{cap+=12;use+=sum(r)})}}));
 if(cap){const p=Math.round((cap-use)/cap*100);L.push(p>=20?['ok',`Im Verteilerfeld sind ${p} Prozent frei. DIN 18015 empfiehlt rund 20 Prozent Reserve.`]:['w',`Im Verteilerfeld sind nur ${p} Prozent frei. DIN 18015 empfiehlt rund 20 Prozent Reserve für später.`])}
 return L}
/* Zeichnung */
const X0=6,FW=125,GAP=4,RW=108,TW=9;
function bild(){const F=felder(),Bw=X0*2+F.length*FW+(F.length-1)*GAP;let s='';
 F.forEach(f=>{const fx=X0+f.i*(FW+GAP);s+=`<text class="bbf" x="${fx+FW/2}" y="-8" text-anchor="middle">${esc(f.n)}</text><rect class="bbr" x="${fx}" y="0" width="${FW}" height="675" rx="2"/>`;
  FT[f.t].forEach(z=>{const[,kn,a,b,nr]=ZN[z],y=a/2,h=(b-a)/2,k=sel?(B[sel]?(B[sel][3].includes(z)?(grund(sel,f.i,z)?' voll':' ja'):' nein'):' nein'):'';
   s+=`<g class="bbz${k}" data-z="${f.i}:${z}" tabindex="0" role="button" aria-label="${esc(f.n)}, ${esc(ZN[z][0])}${sel?', '+(k===' ja'?'passt':k===' voll'?'voll oder Grenze erreicht':'passt nicht'):''}"><rect class="bg" x="${fx+1}" y="${y+1}" width="${FW-2}" height="${h-2}"/><text class="bbl" x="${fx+6}" y="${y+10}">${esc(kn)}</text>`;
   const x0=fx+(FW-RW)/2;
   if(z==='zf'){const m=alle(f.i,z).length;s+=m?`<g class="bbd c-m${pick===f.i+':zf:0:0'?' pk':''}" data-p="${f.i}:zf:0:0"><rect x="${fx+22}" y="${y+18}" width="81" height="118" rx="4"/><rect class="lcd" x="${fx+32}" y="${y+34}" width="61" height="20"/><text x="${fx+FW/2}" y="${y+84}" text-anchor="middle" class="bbm">${esc(f.n.slice(-2))}</text><text x="${fx+FW/2}" y="${y+104}" text-anchor="middle" class="bbs2">Zähler</text></g>`:`<rect class="bbe" x="${fx+22}" y="${y+18}" width="81" height="118" rx="4"/><text x="${fx+FW/2}" y="${y+80}" text-anchor="middle" class="bbs2">Zählerplatz frei</text>`}
   else reihen(f.i,z).forEach((r,ri)=>{const ry=y+14+ri*73;s+=`<rect class="bbe" x="${x0}" y="${ry}" width="${RW}" height="45"/><rect class="bbh_" x="${x0-3}" y="${ry+19}" width="${RW+6}" height="7"/>`;let xx=x0;
    r.forEach((q,qi)=>{const w=te(q)*TW,c=B[q][2],id=`${f.i}:${z}:${ri}:${qi}`,lab=B[q][1];
     s+=`<g class="bbd c-${c}${pick===id?' pk':''}" data-p="${id}"><rect x="${xx+.4}" y="${ry}" width="${w-.8}" height="45" rx="1.5"/>${w<14?`<text transform="translate(${xx+w/2+2.2} ${ry+22.5}) rotate(-90)" text-anchor="middle" class="bbs1">${esc(lab)}</text>`:`<text x="${xx+w/2}" y="${ry+25}" text-anchor="middle" class="${w<30?'bbs1':'bbs3'}">${lab.split('­').map((p,pi,A)=>`<tspan x="${xx+w/2}" dy="${pi?7.5:A.length>1?-3.5:0}">${esc(p)}${pi<A.length-1?'-':''}</tspan>`).join('')}</text>`}</g>`;xx+=w});
    if(z==='nar'&&ri===0)s+=['#8a5a2b','#1a1a1a','#8a8a8a','#2a5bd7','#3f9a3f'].map((c,i)=>`<line x1="${fx+8}" x2="${fx+FW-8}" y1="${y+74+i*7}" y2="${y+74+i*7}" stroke="${c}" stroke-width="3.2"/>`).join('')+`<text class="bbs2" x="${fx+FW/2}" y="${y+118}" text-anchor="middle">Sammelschiene L1 L2 L3 N PE</text><path d="M${fx+FW/2} ${h+y+10}V${y+128}" stroke="#c0622d" stroke-width="5"/>`});
   s+=`</g>`})});
 return`<svg class="bbs" viewBox="0 -24 ${Bw} ${712}" style="min-width:${Math.round(Bw*1.55)}px;max-width:${Math.round(Bw*2.3)}px" role="group" aria-label="Zählerschrank zum Bestücken. Tipp auf ein Feld.">${s}</svg>`}
function palette(){return`<p class="bbu2">Bauteile</p><div class="bbw" role="group" aria-label="Gruppe der Bauteile">${D.G.map(g=>`<button type="button" data-bgr="${g[0]}" aria-pressed="${g[0]===grp}">${esc(g[2])}</button>`).join('')}</div><div class="bbp">${D.G.find(g=>g[0]===grp)[3].flatMap(id=>id==='ls'?['ls','ls3']:[id]).map(k=>{const b=B[k];return`<button type="button" class="bbk${b?'':' aus'}" data-bk="${k}" aria-pressed="${sel===k}"><b>${esc(nm(k))}</b><span>${b?(k==='zae'?'auf die Zählerplatte':String(b[0]).replace('.',',')+' TE'):'nicht im Zählerschrank'}</span></button>`}).join('')}</div>`}
function hinweis(){if(msg)return msg;
 if(pick){const[f,z,ri]=pick.split(':'),k=z==='zf'?'zae':reihen(+f,z)[+ri][+pick.split(':')[3]];return`<p><b>${esc(nm(k))}</b> in ${esc(ZN[z][1].split(' ·')[0])}${z==='zf'?'':`, Reihe ${+ri+1}`}.</p><p class="bbb"><button type="button" data-act="weg">Entfernen</button><button type="button" data-act="mehr" data-id="${idv(k)}">Mehr zum Bauteil</button><button type="button" data-act="zu">Fertig</button></p>`}
 if(sel){const b=B[sel];return b?`<p><b>${esc(nm(sel))}</b> gewählt. Grün heißt: passt hinein. Tipp auf ein grünes Feld.</p><p class="bbb"><button type="button" data-act="mehr" data-id="${idv(sel)}">Mehr zum Bauteil</button><button type="button" data-act="ab">Abwählen</button></p>`
  :`<p class="bbn"><b>${esc(nm(sel))} gehört nicht in den Zählerschrank.</b> ${esc(NEIN[sel]||'')} </p><p class="mu">Einbauort laut Bauteil-Seite: ${esc(ohne(T[sel]?.ot))}</p><p class="bbb"><button type="button" data-act="mehr" data-id="${sel}">Mehr zum Bauteil</button><button type="button" data-act="ab">Abwählen</button></p>`}
 return'<p>Wähle ein Bauteil. Dann siehst du grün, wo es hinein darf. Tippst du auf ein Feld ohne Auswahl, steht hier, was dorthin gehört.</p>'}
function zeige(fokus){const L=pruefen(),ic={ok:'✓',x:'✗',w:'!',i:'i'},wo={ok:'Passt:',x:'Fehlt:',w:'Achtung:',i:'Hinweis:'};
 box.innerHTML=`<p class="bbu2">Schrank</p><div class="bbw" role="group" aria-label="Schrank">${Object.entries(LAY).map(([k,v])=>`<button type="button" data-bl="${k}" aria-pressed="${k===S.l}">${esc(v[0])}</button>`).join('')}</div>${palette()}
<div class="bbhw" aria-live="polite">${hinweis()}</div>
<div class="bild"><div class="scroll">${bild()}</div></div>
<p class="bbb"><button type="button" data-act="bsp">Beispiel einbauen</button><button type="button" data-act="leer">Alles leeren</button></p>
<h4 class="bbu">Prüfung</h4><ul class="bbc">${L.map(([k,t])=>`<li class="${k}"><span aria-hidden="true">${ic[k]}</span><span><b>${wo[k]}</b> ${esc(t)}</span></li>`).join('')}</ul>`;
 if(fokus){const e=box.querySelector(fokus);e&&e.focus({preventScroll:true})}}
const BSP={a:{'0:nar':[['sls','spd1']],'0:zf':[['zae']],'0:rfz':[['smgw','stbox']],'0:aar':[['hs','hlak','nkl'],[]],'0:vfo':[['rcd','ls3'],[]],
 '1:vf':[['spd2','emz','schuetz'],['rcd','ls','ls','ls','ls','ls','ls','ls'],['rcd','ls','ls','ls','ls','ls','ls','ls'],['rcd','ls3','ls3'],['kr','kr','sts','sts'],[],[]]}};
BSP.b={...BSP.a,'2:nar':[['sls']],'2:zf':[['zae']],'2:rfz':[[]],'2:aar':[['hs','rk','rk','rk'],[]],'2:vfo':[['rcd','ls3'],[]]};
BSP.c={'0:nar':[['sls','spd1']],'0:zf':[['zae']],'0:rfz':[['smgw','stbox']],'0:aar':[['hs','hlak','nkl'],['rcbo','rcbo']],'0:vfo':[['rcd','ls3'],[]]};
box.addEventListener('click',e=>{const t=e.target;let b;msg=null;
 if(b=t.closest('[data-bl]')){S.l=b.dataset.bl;sel=pick=null;sichern();return zeige(`[data-bl="${S.l}"]`)}
 if(b=t.closest('[data-bgr]')){grp=b.dataset.bgr;return zeige(`[data-bgr="${grp}"]`)}
 if(b=t.closest('[data-bk]')){const k=b.dataset.bk;sel=sel===k?null:k;pick=null;return zeige(`[data-bk="${k}"]`)}
 if(b=t.closest('[data-act]')){const a=b.dataset.act;
  if(a==='mehr')return NA.btAuf?.(b.dataset.id);
  if(a==='ab'){sel=null;return zeige()}
  if(a==='zu'){pick=null;return zeige()}
  if(a==='weg'&&pick){const[f,z,ri,qi]=pick.split(':');if(z==='zf')S.P[f+':zf']=[[]];else reihen(+f,z)[+ri].splice(+qi,1);pick=null;sichern();return zeige()}
  if(a==='bsp'){S.P=JSON.parse(JSON.stringify(BSP[S.l]));sel=pick=null;sichern();msg='<p>Beispiel für ein Einfamilienhaus mit PV, Wallbox und Wärmepumpe. Tipp auf ein Gerät, um zu sehen, was es ist, oder entferne es und setze es woanders hin.</p>';return zeige()}
  if(a==='leer'){S.P={};sel=pick=null;sichern();return zeige()}}
 const zg=t.closest('[data-z]');if(!zg)return;const[f,z]=zg.dataset.z.split(':'),fi=+f;
 if(sel){const g=grund(sel,fi,z);if(g){msg=`<p class="bbn"><b>Passt hier nicht.</b> ${esc(g)}</p><p class="bbb"><button type="button" data-act="ab">Abwählen</button></p>`;return zeige(`[data-z="${zg.dataset.z}"]`)}
  if(z==='zf')S.P[f+':zf']=[['zae']];else reihen(fi,z)[frei(fi,z,sel)].push(sel);sichern();
  const ok=B[sel][3].length>1?` Es dürfte auch in: ${B[sel][3].filter(x=>x!==z).map(x=>ZN[x][1].split(' ·')[0]).join(', ')}.`:'';
  msg=`<p class="bbj"><b>Eingebaut: ${esc(nm(sel))}</b> in ${esc(ZN[z][1].split(' ·')[0])}.${esc(ok)} Tipp noch einmal, um ein weiteres einzusetzen.</p><p class="bbb"><button type="button" data-act="ab">Fertig</button></p>`;return zeige(`[data-z="${zg.dataset.z}"]`)}
 const d=t.closest('[data-p]');if(d){pick=d.dataset.p;return zeige()}
 const[nmz,,,,]=ZN[z],i=ZI[z];msg=`<p><b>${esc(nmz)}</b>. ${esc(i[2])}</p><p><b>Gehört hinein:</b> ${esc(i[0])}.</p><p><b>Gehört nicht hinein:</b> ${esc(i[1])}.</p>`;zeige()});
box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-z]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
zeige();
})();
