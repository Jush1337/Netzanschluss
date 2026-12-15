/* Zusätze der Leseseite: Norm-Info, Beispielpläne, Schrankbilder, Mieterstrom, Kapitelübersicht.
   window.NA kommt aus dem Hauptskript der Lernseite. */
(()=>{
const{S,N,K,NO,draw,ic,esc,q,go,FT,$}=window.NA,BB=BILDER({S,N,K,esc}),{PLAN,VORK,schrank}=BB,de=(n,d=0)=>(Math.abs(n)<1e-9?0:n).toLocaleString('de-DE',{maximumFractionDigits:d}),el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};

/* ---------- Fenster ---------- */
const dlg=el('<dialog id="nadl" aria-labelledby="dlt"><div class="dk"><h2 id="dlt"></h2><button type="button" id="dlx" data-zu aria-label="Schließen">✕</button></div><div id="dlb"></div></dialog>');document.body.append(dlg);
const fd=window.NADLG(dlg),oeffne=NA.oeffne=(t,h,blatt)=>{dlg.classList.toggle('blatt',!!blatt);$('dlt').textContent=t;$('dlb').innerHTML=h;fd.auf();dlg.scrollTop=0};
/* Links im Fenster: erst schließen, dann springen */
dlg.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();e.stopPropagation();const z=a.getAttribute('href').slice(1);fd.weg();go(z)},true);

/* ---------- Norm-Info ---------- */
const nInfo=name=>{const n=NO.find(x=>x[0]===name),d=NI[name];if(!n||!d)return'';const st={n:'Neu',g:'Gültig',e:'Neue Ausgabe in Arbeit'}[n[4]];
 return`<p class="note">${esc(n[1])}. Ausgabe ${esc(n[2])}${n[7]?' (aus Fachwissen)':''}. ${st}.</p><p class="lead">${d.w}</p><p>${n[5]}</p>
<h3>Was steht drin?</h3><dl class="nd">${d.i.map(i=>`<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('')}</dl>
<h3>Wichtige Werte</h3><table class="zw2"><tbody>${d.z.map(z=>`<tr><th>${z[0]}</th><td>${z[1]}</td></tr>`).join('')}</tbody></table>
<h3>Wann brauchst du sie?</h3><p>${d.a}</p>
<h3>Was oft verwechselt wird</h3><ul>${d.f.map(f=>`<li>${f}</li>`).join('')}</ul>${n[6]?`<h3>Was sich gerade ändert</h3><p>${n[6]}</p>`:''}
<h3>Passt zu</h3><div class="fl">${d.v.map(v=>`<button type="button" data-ni="${v}">${v}</button>`).join('')}</div>
<p style="margin-top:16px"><a href="#${d.k}">Im Kapitel weiterlesen</a></p>
<h3>Quellen</h3><ul class="note">${d.q.map(x=>typeof x==='number'?`<li>${(window.QUELLE||{})[x]||document.getElementById('q'+x)?.innerHTML.replace(/^\[\w+\]\s*/,'')||x}</li>`:`<li><a href="${NQ[x][1]}">${NQ[x][0]}</a></li>`).join('')}</ul>
<p class="note">${d.u?d.u+' ':''}In eigenen Worten zusammengefasst. Der Normtext ist geschützt und lag nicht vor. Verbindlich ist nur die gekaufte Ausgabe.</p>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ni]');if(b)oeffne(b.dataset.ni,nInfo(b.dataset.ni))});
/* Zeilen, die sich wie Knöpfe verhalten */
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('div[role=button]')){e.preventDefault();e.target.click()}});

/* ---------- Beispielpläne ---------- */
const rein=x=>String(x||'').replace(/­/g,''),pl=i=>typeof i==='number'?PLAN[i]:i;let RE=null;
/* i: Nummer der Beispielanlage oder {t,b}. o: {num, merke, tour} */
const planSvg=(i,hi,sel,o={})=>{const p=pl(i),b=p.b(),a=BB.alle(b);let s=null;if(hi){s=a.find(k=>k.s===hi)}if(sel!=null)s=a[sel];const nr={};a.forEach((k,j)=>{k._j=j;nr[k.id]=j+1});
 let h=draw(b,{klick:1,sel:s?.id,titel:p.t,...(o.num?{num:nr,w:222}:{})});h=h.replace(/>5(<\/text><text [^>]*>Hauptleitung)/,'>4$1').replace(/>5(<\/text><text [^>]*>NA2XS)/g,'>3$1').replace(/>5(<\/text><text [^>]*>NYM-J 3×)/g,'>3$1').replace(/>5(<\/text><text [^>]*>NYY-J 3×)/g,'>3$1');a.forEach(k=>h=h.replace(`data-i="${k.id}"`,`data-pj="${k._j}"${hi&&k.s===hi?' data-hi="1"':''}`));return{h,s,p,a}};
const hier=(s,p)=>s.e||p.k&&PLANTEXT[p.k]?.e[rein(s.l)]||'';
const teile=s=>PLANLESEN(rein(s.l)).map(x=>`<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join('');
const planTxt=(s,p={},o={},a=[])=>{if(!s)return'<div class="pe note">Tipp auf ein Zeichen im Plan, dann steht hier die Erklärung.</div>';const h=hier(s,p),z=teile(s);
 return`<div class="pe">${o.num&&a.length>1?`<div class="tou"><button type="button" data-tp="${s._j-1}"${s._j?'':' disabled'}>‹ Zurück</button><span>${s._j+1} von ${a.length}</span><button type="button" data-tp="${s._j+1}"${s._j<a.length-1?'':' disabled'}>Weiter ›</button></div>`:''}<div class="pek">${ic(s.s)}<div><b>${o.num?`${s._j+1}. `:''}${esc(rein(s.l||S[s.s][1]))}</b><span class="note">${rein(S[s.s][1])}${s.nw?' · <i class="rt">neu geplant</i>':''}</span></div></div>${h?`<p>${h}</p>`:''}<p${h?' class="note"':''}>${h?'Allgemein: ':''}${S[s.s][2]}</p>${z?`<table class="zw2"><tbody>${z}</tbody></table>`:''}${p.ohne?'':RE?.fuer(s)||''}</div>`};
/* ziel: Kasten für den Plan, text: Kasten für die Erklärung */
function zeigPlan(ziel,text,i,hi,sel,o={}){const r=planSvg(i,hi,sel,o),x=ziel.scrollLeft,y=ziel.scrollTop;ziel.innerHTML=r.h;text.innerHTML=planTxt(r.s,r.p,o,r.a);const neu=(j,mit)=>{o.merke?.(j);zeigPlan(ziel,text,i,hi,j,{...o,mit})};ziel.scrollLeft=x;ziel.scrollTop=y;
 ziel.onclick=e=>{const g=e.target.closest('[data-pj]');if(g)neu(+g.dataset.pj)};ziel.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest('[data-pj]');if(g){e.preventDefault();neu(+g.dataset.pj)}}};text.onclick=e=>{const b=e.target.closest('[data-tp]');if(b)neu(+b.dataset.tp,1)};
 if(sel==null||o.mit)requestAnimationFrame(()=>{const g=ziel.querySelector('.sel')||ziel.querySelector('[data-pj="0"]');if(g){const a=g.getBoundingClientRect(),b=ziel.getBoundingClientRect();ziel.scrollLeft+=a.left+a.width/2-b.left-b.width/2;if(g.matches('.sel'))ziel.scrollTop+=a.top+a.height/2-b.top-b.height/2}})}
/* Alle Zeichen der Reihe nach, gegliedert in Strang und Abgänge */
const liste=(p,nurText)=>{const a=BB.alle(p.b()),kopf=[],ab=[];a.forEach((k,j)=>k._j=j);let k=a[0];while(k){kopf.push(k);if(k.c.length!==1)break;k=k.c[0]}if(k&&k.c.length>1)k.c.forEach(c=>ab.push(BB.alle(c)));
 const ende=l=>{const z=[...l].reverse().find(x=>['la','ev','wp','wr','ge','pv'].includes(x.s)&&x.s!=='pv')||l.at(-1);return rein(z.l||S[z.s][1])},zeile=x=>`<li><button type="button" data-zp="${x._j}"${nurText?' disabled':''}><span class="zn">${x._j+1}</span>${ic(x.s)}<span class="zt"><b${x.nw?' class="rt"':''}>${esc(rein(x.l||S[x.s][1]))}</b><span>${hier(x,p)||S[x.s][2]}</span></span></button></li>`,
 gru=(t,l,o)=>`<details class="zr"${o?' open':''}><summary>${t} <span class="note">(${l.length} ${l.length===1?'Zeichen':'Zeichen'})</span></summary><ol class="zl">${l.map(zeile).join('')}</ol></details>`;
 return gru(ab.length?'Vom Netz bis zur Verteilung':'Der ganze Strang',kopf,1)+ab.map((l,i)=>gru(`Abgang ${i+1}: ${esc(ende(l))}`,l,nurText)).join('')};
const legende=rot=>`<div class="leg2"><div><svg viewBox="0 0 34 22" aria-hidden="true"><path d="M17 1V21" stroke="currentColor" stroke-width="2.4"/></svg><span><b>Schwarz:</b> vorhandene Anlage</span></div><div><svg viewBox="0 0 34 22" aria-hidden="true" class="rt"><path d="M17 1V21" stroke="currentColor" stroke-width="2.4"/></svg><span><b class="rt">Rot gezeichnet:</b> neu geplant${rot?'':'. In diesem Plan kommt das nicht vor, er zeigt die fertige Anlage'}</span></div><div><svg viewBox="0 0 34 22" aria-hidden="true"><rect x="1" y="1" width="32" height="20" fill="var(--red)" fill-opacity=".2"/><path d="M17 1V21" stroke="currentColor" stroke-width="2.4"/></svg><span><b>Rötlich hinterlegt:</b> gerade angetippt, dazu gehört die Erklärung</span></div></div>`;
function symbolDlg(k,i){const l=[...(VORK[k]||[])];i=i??l[0];const s=S[k];if(!l.length){oeffne(s[1],`<div class="sykopf">${ic(k)}<p>${s[2]}${s[5]?` Kennbuchstabe <b>${s[5]}</b>.`:''}</p></div>`);return}
 oeffne(s[1],`<div class="sykopf">${ic(k)}<p>${s[2]}${s[5]?` Kennbuchstabe <b>${s[5]}</b>.`:''}</p></div><h3>So sieht es in einer echten Anlage aus</h3><div class="pre">${l.map(j=>`<button type="button" data-sp="${k}:${j}" aria-pressed="${j===i}">${PLAN[j].t}</button>`).join('')}</div><p>${PLAN[i].z} Das gesuchte Zeichen ist hervorgehoben.</p><div class="bild"><div class="scroll" id="spz"></div></div><div id="spe" aria-live="polite"></div><h3>Darauf achten</h3><ul>${PLAN[i].p.map(x=>`<li>${x}</li>`).join('')}</ul>`);zeigPlan($('spz'),$('spe'),i,k)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;const[k,i]=b.dataset.sp.split(':');symbolDlg(k,i===undefined?undefined:+i)});
/* Symbole als Kacheln, nach Aufgabe geordnet. Die Beschreibung steht im Fenster und bleibt für die Suche im Text. */
const SG=[['Netz und Grenzen',['ns','ms','nap','hak','eg','tf','bus','ka','er']],['Messen',['z1','z2','zv','ct','vt','en']],['Schützen und Schalten',['si','mcb','rcd','sp','tr','lt','slt','ls','kss','sc','na','ek']],['Erzeugen und Speichern',['pv','wr','ba','ge']],['Verbrauchen und Steuern',['la','ev','wp','fs']]],sg=new Set(SG.flatMap(g=>g[1])),sr=Object.keys(S).filter(k=>!sg.has(k));if(sr.length)SG.push(['Weitere',sr]);
SG.forEach(g=>{$('sy').append(el(`<h3 class="syg">${g[0]}</h3>`));g[1].forEach(k=>{const d=$('sy-'+k);if(!d)return;const s=S[k];d.innerHTML=`${ic(k)}<span><b>${s[1]}${s[4]?' *':''}</b><span class="weg">: ${s[2]}${s[5]?` Kennbuchstabe ${s[5]}.`:''}</span></span>`;d.dataset.sp=k;d.setAttribute('role','button');d.tabIndex=0;$('sy').append(d)})});
/* eigener Abschnitt im Kapitel Schaltplan */
const sek=$('sy').closest('section'),ref=el(`<section id="beispiele"><h2>Acht Beispielanlagen als Schaltplan</h2><p>Von der einfachen PV-Anlage bis zum Solarpark. Such dir eine Anlage aus. Tipp dann auf ein Zeichen oder geh mit „Weiter“ von oben nach unten durch.</p><div class="pre" id="bpk">${PLAN.map((p,i)=>`<button type="button" data-bp="${i}">${p.t}</button>`).join('')}</div><h3 id="bpt"></h3><p id="bpz"></p><div id="bpl"></div><div class="pg" data-neben><div class="bild"><div class="scroll ph" id="bps"></div><button type="button" class="info" id="bpg" aria-pressed="false">Ganze Höhe zeigen</button></div><div id="bpe" aria-live="polite"></div></div><h3>Das ganze Bild erklärt</h3><dl class="gb" id="bpx"></dl><h3>Alle Zeichen der Reihe nach</h3><p>Die Nummern stehen auch im Plan. Tipp auf eine Zeile, dann springst du zum Zeichen.</p><div id="bpr"></div><h3>Darauf achten</h3><ul id="bpp"></ul><p><button type="button" id="bpb">Im Baukasten öffnen und verändern</button> <button type="button" id="bpm">Zählerschrank dazu ansehen</button></p></section>`);sek.after(ref);
let bi=0,bgr=0;const bp=(i,j=0)=>{bi=i;const p=PLAN[i];$('bpl').innerHTML=legende(BB.alle(p.b()).some(k=>k.nw));$('bpx').innerHTML=PLANTEXT[p.k].g.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');$('bpr').innerHTML=liste(p);[...$('bpk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('bpt').textContent=p.t;$('bpz').textContent=p.z;$('bpp').innerHTML=p.p.map(x=>`<li>${x}</li>`).join('');$('bpm').hidden=p.k==='ms'||p.k==='gew';$('bps').scrollTop=0;$('bps').scrollLeft=0;bz_(i,j)};const bz_=(i,j)=>zeigPlan($('bps'),$('bpe'),i,null,j,{num:1,mit:1});
$('bpg').onclick=()=>{bgr=!bgr;$('bps').classList.toggle('ph',!bgr);$('bpg').setAttribute('aria-pressed',bgr);$('bpg').textContent=bgr?'Kleiner anzeigen':'Ganze Höhe zeigen'};
$('bpr').onclick=e=>{const b=e.target.closest('[data-zp]');if(b){bz_(bi,+b.dataset.zp);$('bps').closest('.pg').scrollIntoView()}};
$('bpk').onclick=e=>{const b=e.target.closest('button');if(b)bp(+b.dataset.bp)};$('bpb').onclick=()=>NA.baukasten(PLAN[bi].b());$('bpm').onclick=()=>{NA.konzept(PLAN[bi].ko);go('zsb')};
RE=RECHNER({S,N,esc,q,$,el,de,zeigPlan,nach:ref});
$('v-sicherung').querySelector('h2')?.insertAdjacentHTML('afterend','<p class="info">Hier geht es um Hausanschluss und Zählervorsicherung. Für einzelne Geräte wie Wallbox oder Wechselrichter: <a href="#skr">LS-Schalter, RCD und Kabel berechnen</a></p>');
/* Eigener Plan aus dem Baukasten */
$('pr').before(el('<p id="bzx" style="margin:14px 0 0"><button type="button" id="bze">Diesen Plan erklären</button></p>'));
$('bze').onclick=()=>{const p={t:'Dein Plan',b:()=>structuredClone(NA.baum())};oeffne('Dein Plan erklärt',`${legende(BB.alle(p.b()).some(k=>k.nw))}<div class="bild"><div class="scroll ph" id="spz"></div></div><div id="spe" aria-live="polite"></div><h3>Alle Zeichen der Reihe nach</h3>${liste(p,1)}`);zeigPlan($('spz'),$('spe'),p,null,0,{num:1,mit:1})};
/* für die Kapitelsuche */
NA.planSuche=()=>PLAN.flatMap((p,i)=>BB.alle(p.b()).map((k,j)=>({t:`${rein(k.l||S[k.s][1])}: ${k.e||PLANTEXT[p.k].e[rein(k.l)]||S[k.s][2]}`,o:'Beispielplan '+p.t,f(){bp(i,j);return $('bps').closest('.pg')}})));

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
const nrListe=r=>`<ol class="lg lgk">${r.leg.map(l=>`<li data-l="${l[0]}"><button type="button" class="lgn" data-b="${l[0]}" aria-label="Nummer ${l[0]} im Bild zeigen">${l[0]}</button><span><b>${l[1]}</b> ${l[2]}${l[3]&&NA.feld?` <button type="button" class="mehr" data-feld="${l[3]}">Mehr dazu</button>`:''}</span></li>`).join('')}</ol>`;
const schrankHtml=i=>{const r=schrank(i,{tipp:1});return`<div class="sbx"><div class="scroll schw">${r.svg}</div><p class="lead">${r.s}</p>${nrListe(r)}</div>`};
/* Nummer im Bild und Punkt in der Liste gehören zusammen */
const zeigNr=(e,k,c)=>{const x=e.closest('.sbx').querySelector(`[${k}="${c}"]`);if(!x)return;e.closest('.sbx').querySelectorAll('.an_').forEach(y=>y.classList.remove('an_'));x.classList.add('an_');const ru=matchMedia('(prefers-reduced-motion:reduce)').matches;
 x.scrollIntoView({block:'center',inline:'center',behavior:ru?'auto':'smooth'});return x};
const nrTipp=e=>{const a=e.target.closest('.sbx [data-n]'),b=e.target.closest('.sbx [data-b]');if(a)zeigNr(a,'data-l',a.dataset.n)?.querySelector('.lgn').focus({preventScroll:true});else if(b)zeigNr(b,'data-n',b.dataset.b)?.focus({preventScroll:true});return a||b};
document.addEventListener('click',nrTipp);document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('.sbx g[data-n]')){e.preventDefault();nrTipp(e)}});

const zsec=$('zb').closest('section'),GRU=[['Ohne Erzeugung',[0]],['Photovoltaik',[2,1,3,11]],['PV mit Speicher',[4,5]],['Mehrere Anlagen',[6,7]],['Wärmepumpe oder Wallbox',[8,9,10]],['Mehrfamilienhaus',[12,13,14]]],REI=GRU.flatMap(g=>g[1]);
const zs=el(`<section class="white" id="zsb"><h2>So sieht das im Zählerschrank aus</h2>
<div class="kwl"><button type="button" id="kwz" aria-label="Voriges Konzept">‹</button><label for="kws"><span id="kwn"></span><select id="kws">${GRU.map(g=>`<optgroup label="${g[0]}">${g[1].map(i=>`<option value="${i}">${K[i].t}</option>`).join('')}</optgroup>`).join('')}</select></label><button type="button" id="kwv" aria-label="Nächstes Konzept">›</button></div>
<h3 id="zsk"></h3><p class="lead" id="kwt"></p>
<div class="wz" id="kwu" role="group" aria-label="Tageszeit"></div><div class="kwe" id="kwe" aria-live="polite"></div>
<div id="zsi"></div>
<h3>So fließt der Strom</h3><ol id="kwf"></ol><div class="bild"><div class="scroll" id="kwp"></div></div><p class="note">Die Zahlen gehören zur gewählten Tageszeit. <a href="#t-konzept">Eigene Werte einstellen</a></p>
<h3>Was auf der Rechnung steht</h3><p id="kwo"></p><table class="zw2"><tbody id="kwr"></tbody></table><p id="kwm"></p>
<h3>Wann es passt</h3><p id="kwa"></p><div class="kwpc"><div><b>Dafür spricht</b><ul id="kwd"></ul></div><div><b>Dagegen spricht</b><ul id="kwg"></ul></div></div>
<h3>Platz und Sicherungen</h3><div id="kwb"></div>
<h3>Darauf achten</h3><ul id="kwc"></ul>
<h3>Fotos aus der Praxis</h3><div class="fo2" id="zsf"></div>
<h3>Übersichtsschaltplan</h3><p>So zeichnet man dieses Konzept im Übersichtsschaltplan: einpolig, vom Netz oben bis zu den Abgängen unten. Tipp auf ein Zeichen, dann steht daneben, was es ist und warum es dort sitzt.</p><div id="kwsl"></div><div class="pg" data-neben><div class="bild"><div class="scroll ph" id="kwsp"></div><button type="button" class="info" id="kwsg" aria-pressed="false">Ganze Höhe zeigen</button></div><div id="kwse" aria-live="polite"></div></div><p><b>Alle Zeichen der Reihe nach</b></p><div id="kwsr"></div><p class="note">Werte wie Sicherungsgrößen und Leistungen sind Beispiele für ein typisches Haus.</p>
<p class="note">Die Zeichnung zeigt den typischen Aufbau, keinen Ausführungsplan. Anordnung und Zahl der Felder bestimmt der Netzbetreiber. Arbeiten am Zählerschrank darf nur ein eingetragener Elektrobetrieb ausführen.</p></section>`);zsec.after(zs);
const UH=['Mittag','Abend','Nacht'];let kt=0,kn=0,kgr=0;
const KPL=window.KPLAN((s,l,c=[],e='')=>N(s,l,c,{e})),kpl=i=>typeof KPL[i]==='number'?KPL[i]:{t:'Übersichtsschaltplan '+K[i].t,b:KPL[i],ohne:1};
const kplan=(i,j=0,mit=1)=>zeigPlan($('kwsp'),$('kwse'),kpl(i),null,j,{num:1,mit});
$('kwsr').onclick=e=>{const b=e.target.closest('[data-zp]');if(b){kplan(kn,+b.dataset.zp);$('kwsp').closest('.pg').scrollIntoView({block:'nearest'})}};
$('kwsg').onclick=()=>{kgr=!kgr;$('kwsp').classList.toggle('ph',!kgr);$('kwsg').setAttribute('aria-pressed',kgr);$('kwsg').textContent=kgr?'Kleiner anzeigen':'Ganze Höhe zeigen'};
$('kwu').innerHTML=UH.map((u,j)=>`<button type="button" data-u="${j}">${u}</button>`).join('');
const li_=l=>l.map(x=>`<li>${x}</li>`).join('');
/* Werte je Tageszeit: [Mittag, Abend, Nacht] */
const UW={pv:[8,1,0],p2:[5,1,0],h:[1.5,3,.5],h2:[1,2.5,.3],h3:[1.5,2,.2],w:[2,2.5,1.5],a:[.5,.5,.5]};
function laufend(){const k=K[kn],t=window.KTX[kn],x={};k.sl.forEach(s=>x[s[0]]=(t.x?.[s[0]]||UW[s[0]])[kt]);NA.bat(k,x);
 const b=k.b(),m={},w={},d={};const netz=NA.flow(b,x,m);
 const blatt=n=>n.g?({pv:1,p2:1}[n.g]?x[n.g]:-(x[n.g]||0)):0,innen=n=>n.c.reduce((s,c)=>s+(c.m?0:blatt(c)+innen(c)),0);
 (function lauf(n){if(n.m){w[n.m]=m[n.m].b-m[n.m].l;d[n.m]=-innen(n)}n.c.forEach(lauf)})(b);
 const r=schrank(kn,{tipp:1,werte:{w,d,x,aus:netz>-.004}}),sc=$('zsi').querySelector('.schw')?.scrollLeft||0;
 $('zsi').innerHTML=`<div class="sbx"><div class="scroll schw">${r.svg}</div><p class="note">Tipp auf eine Nummer, dann springst du zur Erklärung. Ein Tipp auf die Zahl dort führt zurück zum Bild. <span class="ku">Kupferfarben</span> ist ungemessen, <span class="bl_">blau</span> gemessen. Die wandernden Striche zeigen, wohin der Strom gerade fließt. Die weißen Buchstaben A, B, C erklären jede Leitung.</p>${NA.stromweg?.(r.fw,{x,netz,zeit:UH[kt],bat:k.bat})||''}<p class="lead">${r.s}</p>${nrListe(r)}</div>`;$('zsi').querySelector('.schw').scrollLeft=sc;
 const er=(x.pv||0)+(x.p2||0),ve=['h','h2','h3','w','a'].reduce((s,q)=>s+(x[q]||0),0),sp=k.bat?x.bat:0;
 $('kwe').innerHTML=[['Erzeugung',er],['Verbrauch',ve],...(k.bat?[[sp<0?'Speicher gibt ab':'Speicher lädt',Math.abs(sp)]]:[]),[netz>0?'Ins Netz':'Aus dem Netz',Math.abs(netz)]].map(q=>`<div><span>${q[0]}</span><b>${de(q[1],1)} kW</b></div>`).join('');
 $('kwr').innerHTML=k.f.map(f=>`<tr><td>${f[0]}</td><th>${de(f[1](m,x),2)} kW</th></tr>`).join('');
 const val=n=>n.m?(m[n.m].l?['▲ '+de(m[n.m].l,2)+' kW','Lieferung']:['▼ '+de(m[n.m].b,2)+' kW','Bezug']):n.g?[de(Math.abs(x[n.g]||0),1)+' kW'+(n.g==='bat'?(x.bat>0?' laden':x.bat<0?' entladen':''):'')]:[];
 $('kwp').innerHTML=draw(b,{w:170,val,titel:'Schaltbild '+k.t});
 [...$('kwu').children].forEach((q,j)=>q.setAttribute('aria-pressed',j===kt))}
const schr=i=>{kn=i;const k=K[i],t=window.KTX[i],p=REI.indexOf(i);$('zsk').textContent=k.t;$('kwt').innerHTML=k.z;$('kws').value=i;$('kwn').textContent=`Konzept ${p+1} von ${REI.length}`;
 $('kwf').innerHTML=li_(t.w);$('kwo').innerHTML=t.r;$('kwm').innerHTML=k.h;$('kwa').innerHTML=t.p;$('kwd').innerHTML=li_(t.v);$('kwg').innerHTML=li_(t.n);$('kwb').innerHTML=window.KTXPLATZ(i,q);$('kwc').innerHTML=li_(t.a);$('zsf').innerHTML=KFO[i].map(foto).join('');{const p=pl(kpl(i));$('kwsl').innerHTML=legende(BB.alle(p.b()).some(k=>k.nw));$('kwsr').innerHTML=liste(p);$('kwsp').scrollTop=0;$('kwsp').scrollLeft=0;kplan(i)}$('zsi').innerHTML='';laufend()};
$('kwu').onclick=e=>{const b=e.target.closest('[data-u]');if(b){kt=+b.dataset.u;laufend()}};
$('kws').onchange=e=>NA.konzept(+e.target.value);
const blaett=d=>NA.konzept(REI[(REI.indexOf(kn)+d+REI.length)%REI.length]);$('kwz').onclick=()=>blaett(-1);$('kwv').onclick=()=>blaett(1);
NA.beiKonzept=schr;setTimeout(()=>schr(NA.ki()));
$('zu').after(el('<button type="button" id="zsk2">Im Zählerschrank ansehen</button>'));$('zsk2').onclick=()=>go('zsb');

/* ---------- Mieterstrom ---------- */
const MK=[['Physischer Summenzähler',3,12,['wandler2','wandler','reihe2'],'Ein echter Zähler Z1 misst das ganze Haus. Das ist der bewährte Weg, kostet aber Platz und Umbau.'],['Virtueller Summenzähler',4,13,['imsys','smgw'],'Z1 gibt es nur als Rechenwert. Dafür braucht jede Wohnung ein intelligentes Messsystem.'],['Gebäudeversorgung (GGV)',4,14,['imsys','etage'],'Der Schaltplan ist derselbe wie beim virtuellen Summenzähler. Anders ist die Abrechnung: Nur der Solarstrom wird verteilt, den Rest kauft jede Wohnung selbst.']];
$('mie-mk').innerHTML=MK.map((m,i)=>`<button type="button" data-n="${i}">${m[0]}</button>`).join('');
const mk=i=>{const m=MK[i];[...$('mie-mk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('mie-mt').textContent=m[4];zeigPlan($('mie-mp'),$('mpe'),m[1]);$('ms_').innerHTML=schrankHtml(m[2]);$('mf').innerHTML=m[3].map(foto).join('')};
$('mie-mk').onclick=e=>{const b=e.target.closest('button');if(b)mk(+b.dataset.n)};
let mda=false;const beiAnsicht=()=>{if(!$('v-mieter').hidden&&!mda){mda=true;mk(0)}};new MutationObserver(beiAnsicht).observe($('v-mieter'),{attributes:true,attributeFilter:['hidden']});beiAnsicht();
new MutationObserver(()=>{if(!$('v-plan').hidden&&!$('bps').innerHTML)bp(bi)}).observe($('v-plan'),{attributes:true,attributeFilter:['hidden']});bp(0);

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
const KA=window.NAKAP;
$('v-suche').before(el(`<div id="v-kapitel" data-view hidden><section><h1>Nachlesen</h1><div id="kap"></div></section></div>`));
const kap=NA.kap=()=>{let z=null;try{z=JSON.parse(localStorage.getItem('na-the'))}catch{}$('kap').innerHTML=(z&&$(z[0])?`<a class="wl" href="#${esc(z[0])}"><span>Zuletzt gelesen</span><b>${esc(z[1])}</b></a>`:'')+window.NAGR.filter(g=>g[0]!=='Üben').map(g=>`<h2 class="gr">${g[0]}</h2><div class="thl">${g[1].map(v=>{const k=KA.find(x=>x[0]===v);return`<a href="#${k[0]}"><span><b>${k[1]}</b><span>${k[2]}</span></span></a>`}).join('')}</div>`).join('')};
const kopf=$('nav');kopf.className='kk';kopf.innerHTML=`<button type="button" data-menue id="kkz" aria-label="Alle Themen">${window.NAMENUE}</button><button type="button" id="kkt"></button><button type="button" data-ks id="kks" aria-label="In diesem Kapitel suchen"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg></button>`;
NA.beiWechsel=v=>{const i=KA.findIndex(k=>k[0]===v);$('kks').hidden=v==='v-suche';if(i>=0)try{localStorage.setItem('na-kap',v)}catch{}if(v==='v-kapitel')kap();
 document.querySelectorAll('#tabs a').forEach(a=>{const on=a.dataset.t===(v==='v-suche'?'suche':'lesen');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})};
/* Am Kapitelende zu den passenden Übungen */
Object.entries({'v-regeln':[['ns','VDE 4105'],['ms','VDE 4110'],['recht','Recht und Fristen']],'v-sicherung':[['sich','Absicherung']],'v-teile':[['sich','Absicherung'],['schrank','Zählerschrank']],'v-netz':[['netz','Netzform']],'v-schrank':[['schrank','Zählerschrank']],'v-zaehler':[['zaehl','Zählerkonzepte']],'v-mieter':[['miete','Mieterstrom']],'v-steuer':[['steu','§ 14a']],'v-blind':[['blind','Blindleistung']],'v-plan':[['plan','Schaltplan und Symbole']],'v-normen':[['norm','Normen']]}).forEach(([v,l])=>$(v)?.append(el(`<section class="uez">${l.map(t=>`<a class="knp" href="ueben.html#thema-${t[0]}">${t[1]} üben</a>`).join('')}</section>`)));
/* Norm-Details auffindbar machen */
NA.ein('Rechner','','Sicherung, RCD und Kabel berechnen','<p>Rechnet für Wallbox, Wechselrichter, Wärmepumpe, Herd und andere Geräte den LS-Schalter, den RCD und den Querschnitt aus, mit Rechenweg.</p>',['sicherung','plan'],['klein','wallbox','speicher'],'leitungsschutzschalter ls-schalter b16 c16 b20 rcd 40a 30ma typ a typ b nym-j 5x4 querschnitt kabel wallbox wechselrichter auslegen größe','skr');
[['LS-Schalter: B oder C, 16 oder 20 A?','Die Größe folgt aus dem Strom des Geräts, B oder C aus dem Einschaltstrom.'],['RCD: 40 A und 30 mA, Typ A, F oder B','40 A ist der Strom, den er dauernd verträgt, 30 mA der Fehlerstrom, bei dem er auslöst.'],['Kabel: NYM-J 5×4 mm² oder mehr?','Wärme, Spannungsfall und Abschalten entscheiden über den Querschnitt.']].forEach(x=>NA.ein('Erklärung','',x[0],`<p>${x[1]}</p>`,['sicherung','plan'],['klein','wallbox'],'absicherung leitung wallbox wechselrichter','skw'));
NO.forEach(n=>{const d=NI[n[0]];if(d)NA.ein('Norm im Detail','',n[0]+': '+n[1],`<p>${d.w}</p><button type="button" data-ni="${n[0]}">Info und Details</button>`,['norm'],[],'norm vde din '+d.i.map(i=>i[0]).join(' ')+' '+d.z.map(z=>z.join(' ')).join(' '))});
PLAN.forEach((p,i)=>NA.ein('Beispielplan','',p.t,`<p>${p.z}</p><button type="button" data-pg="${i}">Plan ansehen</button>`,['plan'],[],'schaltplan beispiel referenz'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(b){go('beispiele');bp(+b.dataset.pg)}});
})();
