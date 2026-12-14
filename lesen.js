/* Zusätze der Leseseite: Norm-Info, Beispielpläne, Schrankbilder, Mieterstrom, Kapitelübersicht.
   window.NA kommt aus dem Hauptskript der Lernseite. */
(()=>{
const{S,N,K,NO,draw,ic,esc,q,go,FT,$}=window.NA,BB=BILDER({S,N,K,esc}),{PLAN,VORK,schrank}=BB,de=(n,d=0)=>(Math.abs(n)<1e-9?0:n).toLocaleString('de-DE',{maximumFractionDigits:d}),el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};

/* ---------- Fenster ---------- */
const dlg=el('<dialog id="nadl" aria-labelledby="dlt"><div class="dk"><h2 id="dlt"></h2><button type="button" id="dlx" aria-label="Schließen">✕</button></div><div id="dlb"></div></dialog>');document.body.append(dlg);
const oeffne=(t,h)=>{$('dlt').textContent=t;$('dlb').innerHTML=h;if(!dlg.open){dlg.showModal();history.pushState({dl:1},'')}dlg.scrollTop=0},zu=()=>{if(dlg.open)dlg.close()};
dlg.addEventListener('close',()=>{if(history.state&&history.state.dl)history.back()});$('dlx').onclick=zu;dlg.addEventListener('click',e=>{if(e.target===dlg)zu()});
addEventListener('popstate',e=>{if(dlg.open&&!(e.state&&e.state.dl))dlg.close()});
/* Links im Fenster: erst schließen, dann springen */
dlg.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();e.stopPropagation();const z=a.getAttribute('href').slice(1);history.replaceState(null,'');dlg.close();go(z)},true);

/* ---------- Norm-Info ---------- */
const nInfo=name=>{const n=NO.find(x=>x[0]===name),d=NI[name];if(!n||!d)return'';const st={n:'Neu',g:'Gültig',e:'Neue Ausgabe in Arbeit'}[n[4]];
 return`<p class="note">${esc(n[1])}. Ausgabe ${esc(n[2])}${n[7]?' (aus Fachwissen)':''}. ${st}.</p><p class="lead">${d.w}</p>
<h3>Was steht drin?</h3><dl class="nd">${d.i.map(i=>`<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('')}</dl>
<h3>Wichtige Werte</h3><table class="zw2"><tbody>${d.z.map(z=>`<tr><th>${z[0]}</th><td>${z[1]}</td></tr>`).join('')}</tbody></table>
<h3>Wann brauchst du sie?</h3><p>${d.a}</p>
<h3>Was oft verwechselt wird</h3><ul>${d.f.map(f=>`<li>${f}</li>`).join('')}</ul>${n[6]?`<h3>Was sich gerade ändert</h3><p>${n[6]}</p>`:''}
<h3>Passt zu</h3><div class="fl">${d.v.map(v=>`<button type="button" data-ni="${v}">${v}</button>`).join('')}</div>
<p style="margin-top:16px"><a href="#${d.k}">Im Kapitel weiterlesen</a></p>
<h3>Quellen</h3><ul class="note">${d.q.map(x=>typeof x==='number'?`<li>${(window.QUELLE||{})[x]||document.getElementById('q'+x)?.innerHTML.replace(/^\[\w+\]\s*/,'')||x}</li>`:`<li><a href="${NQ[x][1]}">${NQ[x][0]}</a></li>`).join('')}</ul>
<p class="note">${d.u?d.u+' ':''}In eigenen Worten zusammengefasst. Der Normtext ist geschützt und lag nicht vor. Verbindlich ist nur die gekaufte Ausgabe.</p>`};
const normKnopf=()=>document.querySelectorAll('#nl .nm').forEach(d=>{const h=d.querySelector('h3'),t=h.textContent;if(NI[t]&&!d.querySelector('[data-ni]'))d.lastElementChild.append(el(`<button type="button" class="info" data-ni="${t}">Info und Details</button>`))});
new MutationObserver(normKnopf).observe($('nl'),{childList:true});normKnopf();
document.addEventListener('click',e=>{const b=e.target.closest('[data-ni]');if(b)oeffne(b.dataset.ni,nInfo(b.dataset.ni))});

/* ---------- Beispielpläne ---------- */
let merk={};
const planSvg=(i,hi,sel)=>{const p=PLAN[i],b=p.b(),a=BB.alle(b);let s=null;if(hi){s=a.find(k=>k.s===hi)}if(sel!=null)s=a[sel];a.forEach((k,j)=>k._j=j);
 let h=draw(b,{klick:1,sel:s?.id,titel:p.t});h=h.replace(/>5(<\/text><text [^>]*>Hauptleitung)/,'>4$1').replace(/>5(<\/text><text [^>]*>NA2XS)/g,'>3$1');a.forEach(k=>h=h.replace(`data-i="${k.id}"`,`data-pj="${k._j}"${hi&&k.s===hi?' data-hi="1"':''}`));return{h,s,p}};
const planTxt=s=>s?`<p class="pe"><b>${esc((s.l||S[s.s][1]).replace(/­/g,''))}</b> ${s.l?`<span class="note">${S[s.s][1]}</span><br>`:''}${s.e||S[s.s][2]}</p>`:'<p class="pe note">Tipp auf ein Zeichen im Plan, dann steht hier die Erklärung.</p>';
/* ziel: Kasten für den Plan, text: Kasten für die Erklärung */
function zeigPlan(ziel,text,i,hi,sel){const r=planSvg(i,hi,sel);ziel.innerHTML=r.h;text.innerHTML=planTxt(r.s);ziel.onclick=e=>{const g=e.target.closest('[data-pj]');if(g){const x=ziel.scrollLeft;zeigPlan(ziel,text,i,hi,+g.dataset.pj);ziel.scrollLeft=x}};ziel.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest('[data-pj]');if(g){e.preventDefault();zeigPlan(ziel,text,i,hi,+g.dataset.pj)}}};
 if(sel==null)requestAnimationFrame(()=>{const g=ziel.querySelector('.sel')||ziel.querySelector('[data-pj="0"]');if(g){const a=g.getBoundingClientRect(),b=ziel.getBoundingClientRect();ziel.scrollLeft+=a.left+a.width/2-b.left-b.width/2}})}
function symbolDlg(k,i){const l=[...(VORK[k]||[])];i=i??l[0];const s=S[k];
 oeffne(s[1],`<div class="sykopf">${ic(k)}<p>${s[2]}${s[5]?` Kennbuchstabe <b>${s[5]}</b>.`:''}</p></div><h3>So sieht es in einer echten Anlage aus</h3><div class="pre">${l.map(j=>`<button type="button" data-sp="${k}:${j}" aria-pressed="${j===i}">${PLAN[j].t}</button>`).join('')}</div><p>${PLAN[i].z} Das gesuchte Zeichen ist hervorgehoben.</p><div class="bild"><div class="scroll" id="spz"></div></div><div id="spe" aria-live="polite"></div><h3>Darauf achten</h3><ul>${PLAN[i].p.map(x=>`<li>${x}</li>`).join('')}</ul>`);zeigPlan($('spz'),$('spe'),i,k)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;const[k,i]=b.dataset.sp.split(':');symbolDlg(k,i===undefined?undefined:+i)});
Object.keys(S).forEach(k=>{const d=$('sy-'+k);if(d&&VORK[k])d.lastElementChild.append(el(`<button type="button" class="info" data-sp="${k}">Beispiel im Plan</button>`))});
/* eigener Abschnitt im Kapitel Schaltplan */
const sek=$('sy').closest('section'),ref=el(`<section class="white" id="beispiele"><h2>Acht Beispielanlagen als Schaltplan</h2><p>Von der einfachen PV-Anlage bis zum Solarpark. Tipp auf ein Zeichen im Plan, dann siehst du, was es dort tut und warum es so bemessen ist.</p><div class="pre" id="bpk">${PLAN.map((p,i)=>`<button type="button" data-bp="${i}">${p.t}</button>`).join('')}</div><h3 id="bpt"></h3><p id="bpz"></p><div class="bild"><div class="scroll" id="bps"></div></div><div id="bpe" aria-live="polite"></div><h3>Darauf achten</h3><ul id="bpp"></ul><p><button type="button" id="bpb">Im Baukasten öffnen und verändern</button> <button type="button" id="bpm">Zählerschrank dazu ansehen</button></p></section>`);sek.after(ref);
let bi=0;const bp=i=>{bi=i;const p=PLAN[i];[...$('bpk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('bpt').textContent=p.t;$('bpz').textContent=p.z;$('bpp').innerHTML=p.p.map(x=>`<li>${x}</li>`).join('');$('bpm').hidden=p.k==='ms'||p.k==='gew';zeigPlan($('bps'),$('bpe'),i)};
$('bpk').onclick=e=>{const b=e.target.closest('button');if(b)bp(+b.dataset.bp)};$('bpb').onclick=()=>NA.baukasten(PLAN[bi].b());$('bpm').onclick=()=>{NA.konzept(PLAN[bi].ko);go('zsb')};

/* ---------- Fotos ---------- */
const F2={reihe2:['Zählerschrank mit 15 Zählern','Mehrfamilienhaus in Posen, 2023. Jede Wohnung hat eine eigene Grundplatte mit Nummer. Oben links ein neuerer Zähler, in der zweiten Reihe und unten links noch alte mit Drehscheibe. Unten sitzen die Sicherungen vor den Zählern. In Deutschland sind die Felder größer und plombiert, das Prinzip ist gleich.'],
etage:['Zähler auf der Etage','Geschlossener Zählerschrank im Treppenhaus, Posen 2023. Durch die Fenster liest man ab, ohne zu öffnen. Beim Mieterstrom sind solche verteilten Zähler ein Problem: Alle Etagen müssen hinter denselben Summenzähler.'],
wandler2:['Stromwandler auf den Leitungen','Durch jeden Ring läuft ein Außenleiter. Die dünnen, verdrillten Leitungen gehen zum Zähler. So misst ein Summenzähler hier 400 A, ohne dass der volle Strom durch ihn fließt. Aufnahme aus Großbritannien.'],
wandler:['Drei Wandler mit verschiedenen Faktoren','Von links: 150/5 A, 200/5 A und 300/5 A. Der Leiter wird durch das Loch gesteckt. Auf dem Typenschild steht das Verhältnis, daraus folgt der Faktor 30, 40 oder 60.'],
ctschild:['Typenschild eines Wandlers','Hier liest du Verhältnis, Genauigkeitsklasse und Bürde ab. Für die Abrechnung zählt, dass Faktor im Zählerprotokoll und Typenschild übereinstimmen.']};
const CCL={'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 2.5':'https://creativecommons.org/licenses/by-sa/2.5/'};
const foto=k=>{if(F2[k]){const n=NACHWEIS[k];return`<figure><img src="img/${k}.jpg" width="${n.b}" height="${n.h}" loading="lazy" alt="${F2[k][0]}"><figcaption><b>${F2[k][0]}.</b> ${F2[k][1]}<br><span class="note">Foto: ${esc(n.urheber)}, <a href="${CCL[n.lizenz]}">${n.lizenz}</a>, <a href="${n.seite}">Wikimedia Commons</a>, verkleinert</span></figcaption></figure>`}
 const f=FT.find(x=>x.i===k);return f?`<figure><img src="img/${k}.jpg" width="${f.b}" height="${f.h}" loading="lazy" alt="${esc(f.t)}"><figcaption><b>${f.t}.</b> ${f.x}<br><span class="note">${NA.cred(f)}</span></figcaption></figure>`:''};
const KFO=[['labor'],['digital'],['labor','uv'],['digital'],['imsys'],['imsys','uv'],['digital'],['digital','imsys'],['smgw','imsys'],['digital','smgw'],['digital','smgw'],['imsys','digital'],['wandler2','wandler','reihe2'],['imsys','reihe2'],['imsys','etage']];

/* ---------- Schrankbilder bei den Zählerkonzepten ---------- */
const schrankHtml=i=>{const r=schrank(i);return`<div class="scroll schw">${r.svg}</div><p class="lead">${r.s}</p><ol class="lg">${r.leg.map(l=>`<li><b>${l[1]}</b> ${l[2]}</li>`).join('')}</ol>`};
const zsec=$('zb').closest('section'),zs=el('<section class="white" id="zsb"><h2>So sieht das im Zählerschrank aus</h2><p>Ansicht von vorn bei offener Tür. <span class="ku">Kupferfarben</span> ist die ungemessene Seite vor dem Zähler, <span class="bl_">blau</span> die gemessene dahinter. Unten steht, was die Nummern bedeuten.</p><h3 id="zsk"></h3><div id="zsi"></div><h3>Fotos aus der Praxis</h3><div class="fo2" id="zsf"></div><p class="note">Die Zeichnung zeigt den typischen Aufbau, keinen Ausführungsplan. Anordnung und Zahl der Felder bestimmt der Netzbetreiber. Arbeiten am Zählerschrank darf nur ein eingetragener Elektrobetrieb ausführen.</p></section>');zsec.after(zs);
const schr=i=>{$('zsk').textContent=K[i].t;$('zsi').innerHTML=schrankHtml(i);$('zsf').innerHTML=KFO[i].map(foto).join('')};
NA.beiKonzept=schr;schr(NA.ki());
$('zu').after(el('<button type="button" id="zsk2">Zählerschrank dazu ansehen</button>'));$('zsk2').onclick=()=>go('zsb');

/* ---------- Mieterstrom ---------- */
const MK=[['Physischer Summenzähler',3,12,['wandler2','wandler','reihe2'],'Ein echter Zähler Z1 misst das ganze Haus. Das ist der bewährte Weg, kostet aber Platz und Umbau.'],['Virtueller Summenzähler',4,13,['imsys','smgw'],'Z1 gibt es nur als Rechenwert. Dafür braucht jede Wohnung ein intelligentes Messsystem.'],['Gebäudeversorgung (GGV)',4,14,['imsys','etage'],'Der Schaltplan ist derselbe wie beim virtuellen Summenzähler. Anders ist die Abrechnung: Nur der Solarstrom wird verteilt, den Rest kauft jede Wohnung selbst.']];
$('mie-mk').innerHTML=MK.map((m,i)=>`<button type="button" data-n="${i}">${m[0]}</button>`).join('');
const mk=i=>{const m=MK[i];[...$('mie-mk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('mie-mt').textContent=m[4];zeigPlan($('mie-mp'),$('mpe'),m[1]);$('ms_').innerHTML=schrankHtml(m[2]);$('mf').innerHTML=m[3].map(foto).join('')};
$('mie-mk').onclick=e=>{const b=e.target.closest('button');if(b)mk(+b.dataset.n)};
let mda=false;const beiAnsicht=()=>{if(!$('v-mieter').hidden&&!mda){mda=true;mk(0)}};new MutationObserver(beiAnsicht).observe($('v-mieter'),{attributes:true,attributeFilter:['hidden']});beiAnsicht();
new MutationObserver(()=>{if(!$('v-plan').hidden)bp(bi)}).observe($('v-plan'),{attributes:true,attributeFilter:['hidden']});bp(0);

/* Viertelstunde verteilen */
const VW=[['p','Solarstrom vom Dach',12,6],['a','Wohnung A verbraucht',6,3],['b','Wohnung B verbraucht',6,.5],['c','Wohnung C verbraucht',6,1.5]],vx={p:6,a:3,b:.5,c:1.5};let vk=0;
$('vsl').innerHTML=['Fester Schlüssel, je ein Drittel','Nach Verbrauch (dynamisch)'].map((t,i)=>`<button type="button" data-n="${i}">${t}</button>`).join('');
$('vsr').innerHTML=VW.map(v=>`<label for="vi-${v[0]}">${v[1]}: <b id="vo-${v[0]}"></b><input type="range" id="vi-${v[0]}" min="0" max="${v[2]}" step="0.5" value="${v[3]}"></label>`).join('');
const vr=()=>{const w=['a','b','c'],g=w.reduce((s,k)=>s+vx[k],0),t=Math.min(vx.p,g),r=w.map(k=>Math.min(vx[k],vk?(g?t*vx[k]/g:0):t/3)),s=r.reduce((a,b)=>a+b,0);VW.forEach(v=>$('vo-'+v[0]).textContent=de(vx[v[0]],1)+' kW');[...$('vsl').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===vk));
 $('vst').innerHTML=w.map((k,i)=>`<tr><td>${k.toUpperCase()}</td><td>${de(vx[k],2)}</td><td>${de(r[i],2)}</td><td>${de(vx[k]-r[i],2)}</td></tr>`).join('')+`<tr><td><b>Summe</b></td><td>${de(g,2)}</td><td>${de(s,2)}</td><td>${de(g-s,2)}</td></tr>`;
 $('vse').innerHTML=`Verteilbar ist nur der kleinere Wert aus Erzeugung und Verbrauch, hier ${de(t,2)} kW. Davon kommen ${de(s,2)} kW bei den Wohnungen an, ${de(vx.p-s,2)} kW gelten als Einspeisung. `+(vk?'Beim dynamischen Schlüssel bekommt mehr, wer gerade mehr verbraucht. Es bleibt nichts liegen.':s<t-.001?'<b>Beim festen Schlüssel bleibt etwas liegen:</b> Eine Wohnung braucht ihr Drittel gerade nicht, und es wandert nicht automatisch zu den anderen.':'Im Moment nutzt jede Wohnung ihr Drittel ganz aus.')+' Alle Werte in kW. In einer Viertelstunde ist das ein Viertel davon in kWh.'};
$('vsl').onclick=e=>{const b=e.target.closest('button');if(b){vk=+b.dataset.n;vr()}};VW.forEach(v=>$('vi-'+v[0]).oninput=e=>{vx[v[0]]=+e.target.value;vr()});vr();

/* Jahresrechnung: zwölf Monatstage zu 24 Stunden */
const JF=[['wp','PV-Anlage (kWp)',30,1],['wo','Wohnungen im Haus',8,1],['te','davon machen mit',6,1],['vb','Verbrauch je Wohnung (kWh im Jahr)',2500,100],['al','Allgemeinstrom (kWh im Jahr)',3000,100],['gv','Grundversorgung am Ort (ct/kWh)',40,.5],['pr','Dein Preis für Teilnehmer (ct/kWh)',32,.5],['ek','Einkauf Reststrom (ct/kWh)',28,.5],['ev','Vergütung Einspeisung (ct/kWh)',7,.1],['mw','Messung und Abrechnung je Wohnung (€ im Jahr)',110,5]];
$('jr').innerHTML=JF.map(f=>`<label for="jr-${f[0]}">${f[1]}<input type="number" id="jr-${f[0]}" min="0" step="${f[3]}" value="${f[2]}" inputmode="decimal"></label>`).join('');
const MO=[.025,.045,.085,.115,.135,.14,.14,.12,.09,.058,.028,.019],TL=[8,10,12,14,15.5,16.5,16,14.5,12.5,10.5,8.5,7.5],HH=[2.6,2.2,2,1.9,1.9,2.2,3.2,4.2,4.4,4.2,4.2,4.5,5.2,4.8,4.3,4.1,4.3,5,6.2,7,7,6.2,5,3.8],HS=HH.reduce((a,b)=>a+b,0),HM=[1.12,1.08,1.03,.97,.94,.91,.9,.91,.95,1,1.07,1.12];
const jahr=(kwp,v)=>{let d=0;for(let m=0;m<12;m++){const t=30.4,e=kwp*950*MO[m]/t;let s=[],su=0;for(let h=0;h<24;h++){const x=(h+.5-12.5)/(TL[m]/2),y=Math.abs(x)<1?Math.cos(x*Math.PI/2)**1.5:0;s.push(y);su+=y}
 /* heitere und trübe Tage getrennt, sonst wird der Anteil zu hoch */
 for(const[f,g]of[[1.7,.4],[.53,.6]])for(let h=0;h<24;h++)d+=Math.min(e*f*s[h]/su,v/365*HM[m]*HH[h]/HS)*t*g}return d};
const jr=()=>{const x={};JF.forEach(f=>x[f[0]]=Math.max(0,parseFloat($('jr-'+f[0]).value)||0));x.te=Math.min(x.te,x.wo);const er=x.wp*950,v=x.te*x.vb+x.al,d=jahr(x.wp,v),ei=er-d,rs=v-d,z=x.wp?(Math.min(x.wp,10)*2.51+Math.max(0,Math.min(x.wp,40)-10)*2.33+Math.max(0,x.wp-40)*1.57)/x.wp:0,gr=.9*x.gv,pr=x.pr,
 a=[['Solarstrom erzeugt',er],['davon im Haus genutzt',d],['davon eingespeist',ei],['Reststrom eingekauft',rs]],g=[['Verkauf an die Teilnehmer',v*pr/100],['Mieterstromzuschlag, '+de(z,2)+' ct',d*z/100],['Vergütung für die Einspeisung',ei*x.ev/100],['Einkauf Reststrom',-rs*x.ek/100],['Messung und Abrechnung',-(x.te+1)*x.mw]],su=g.reduce((s,q)=>s+q[1],0);
 $('jv').textContent=v?`${de(d/v*100)} % Solaranteil, etwa ${de(Math.round(su/10)*10)} € Überschuss im Jahr`:'Bitte Wohnungen eingeben';
 $('jvs').innerHTML=pr>gr+.001?`<b>Dein Preis ist zu hoch.</b> Erlaubt sind höchstens 90 % der Grundversorgung, also ${de(gr,1)} ct.`:`Ein Teilnehmer spart gegenüber der Grundversorgung etwa ${de(x.vb*(x.gv-pr)/100)} € im Jahr. Preisgrenze: ${de(gr,1)} ct. Bei reiner Volleinspeisung zum selben Satz wären es ${de(Math.round(er*x.ev/1000)*10)} €.`;
 $('jt').innerHTML=a.map(r=>`<tr><td>${r[0]}</td><td>${de(Math.round(r[1]/10)*10)} kWh</td></tr>`).join('')+g.map(r=>`<tr><td>${r[0]}</td><td>${de(r[1])} €</td></tr>`).join('')};
JF.forEach(f=>$('jr-'+f[0]).oninput=jr);jr();

/* ---------- Kapitel: Kopfzeile, Übersicht, zuletzt gelesen ---------- */
const KA=[['v-regeln','VDE-AR-N 4105 und 4110','Stichtage, Ablauf, Schutz, Formulare'],['v-check','Anschluss-Check','Welche Regel gilt für diese Anlage?'],['v-sicherung','Absicherung','Hausanschluss, Zählervorsicherung, Leitungen'],['v-netz','Netzform','TN, TT und IT erkennen, Fehlerfälle'],['v-schrank','Zählerschrank','Aufbau, Fotos, Bestand'],['v-zaehler','Zählerkonzepte','15 Konzepte mit Schrankbild'],['v-mieter','Mieterstrom','Modelle, Aufbau, Umsetzung, Rechner'],['v-steuer','§ 14a EnWG','Steuerbox, Verdrahtung, Dimmen'],['v-blind','Blindleistung','cos φ, Q(U), Kompensation'],['v-plan','Schaltplan','Symbole, Beispiele, Baukasten'],['v-rechnen','Rechnen','Formeln mit Beispielen'],['v-normen','Normen','38 Normen mit Info und Details'],['v-ueben','Wissensfragen und Planaufgaben','Schnelles Quiz, Pläne selbst zeichnen'],['v-quellen','Begriffe und Quellen','Glossar und Quellenliste']];
$('v-suche').before(el(`<div id="v-kapitel" data-view hidden><section><h1>Nachlesen</h1><p style="margin-bottom:20px">Alle Kapitel. Was du zuletzt gelesen hast, steht oben.</p><div class="kap" id="kap"></div></section></div>`));
const lz=()=>{try{return localStorage.getItem('na-kap')}catch{return null}},kap=()=>{const z=lz(),l=[...KA].sort((a,b)=>(b[0]===z)-(a[0]===z));$('kap').innerHTML=l.map(k=>`<a href="#${k[0]}"><b>${k[1]}</b><span>${k[2]}</span>${k[0]===z?'<i>zuletzt gelesen</i>':''}</a>`).join('')};
const kopf=$('nav');kopf.className='kk';kopf.innerHTML='<a href="#v-kapitel" id="kkz">‹ Kapitel</a><b id="kkt"></b><button type="button" id="kkw" hidden>Weiter ›</button>';
NA.beiWechsel=v=>{const i=KA.findIndex(k=>k[0]===v);$('kkt').textContent=i<0?(v==='v-suche'?'Suche':''):KA[i][1];$('kkz').hidden=v==='v-kapitel';kopf.hidden=v==='v-kapitel';$('kkw').hidden=i<0||i===KA.length-1;$('kkw').onclick=()=>go(KA[i+1][0]);if(i>=0)try{localStorage.setItem('na-kap',v)}catch{}if(v==='v-kapitel')kap();
 document.querySelectorAll('#tabs a').forEach(a=>{const on=a.dataset.t===(v==='v-suche'?'suche':'lesen');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})};
/* Am Kapitelende zu den passenden Übungen */
Object.entries({'v-regeln':[['ns','VDE 4105'],['ms','VDE 4110'],['recht','Recht und Fristen']],'v-sicherung':[['sich','Absicherung']],'v-netz':[['netz','Netzform']],'v-schrank':[['schrank','Zählerschrank']],'v-zaehler':[['zaehl','Zählerkonzepte']],'v-mieter':[['miete','Mieterstrom']],'v-steuer':[['steu','§ 14a']],'v-blind':[['blind','Blindleistung']],'v-plan':[['plan','Schaltplan und Symbole']],'v-normen':[['norm','Normen']]}).forEach(([v,l])=>$(v)?.append(el(`<section class="black uez"><h2>Sitzt das?</h2><p>Übungsfragen zu diesem Kapitel, mit genauer Erklärung zu jeder Lösung.</p>${l.map(t=>`<a class="knp" href="ueben.html#thema-${t[0]}">${t[1]} üben</a>`).join('')}</section>`)));
/* Norm-Details auffindbar machen */
NO.forEach(n=>{const d=NI[n[0]];if(d)NA.ein('Norm im Detail','',n[0]+': '+n[1],`<p>${d.w}</p><button type="button" data-ni="${n[0]}">Info und Details</button>`,['norm'],[],'norm vde din '+d.i.map(i=>i[0]).join(' ')+' '+d.z.map(z=>z.join(' ')).join(' '))});
PLAN.forEach((p,i)=>NA.ein('Beispielplan','',p.t,`<p>${p.z}</p><button type="button" data-pg="${i}">Plan ansehen</button>`,['plan'],[],'schaltplan beispiel referenz'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(b){go('beispiele');bp(+b.dataset.pg)}});
NA.fertig();
})();
