/* Kapitelmenü mit den drei Strichen, auf allen drei Seiten gleich. Muss vor lesen.js geladen werden. */
window.NAGR=[['Anschluss',['v-check','v-regeln','v-netz']],['Schutz und Leistung',['v-sicherung','v-teile','v-blind']],['Zähler',['v-schrank','v-zaehler','v-mieter','v-steuer']],['Werkzeuge',['v-plan','v-rechnen']],['Nachschlagen',['v-normen','v-quellen']],['Üben',['v-ueben']]];
window.NAKAP=[['v-check','Anschluss-Check','4105 oder 4110?'],['v-regeln','VDE 4105 und 4110','Stichtage · Ablauf · Schutz · Formulare'],['v-netz','Netzform','TN · TT · IT · PEN · Jena'],['v-sicherung','Absicherung','Hausanschluss · LS · RCD · Kabel · DIN 18015'],['v-teile','Bauteile','Sicherungen · RCD · Schalter · Unterverteilung'],['v-blind','Blindleistung','cos φ · Q(U) · Kompensation'],['v-schrank','Zählerschrank','Felder · Fotos · Bestand'],['v-zaehler','Zählerkonzepte','15 Konzepte · Kaskade · Wandler'],['v-mieter','Mieterstrom','GGV · Summenzähler · Verträge'],['v-steuer','§ 14a EnWG','Steuerbox · 4,2 kW · Module · go-e'],['v-plan','Schaltplan','Baukasten · Beispiele · Symbole'],['v-rechnen','Rechner','PV-Wirtschaftlichkeit · Sicherung · Kabel'],['v-normen','Normen','Liste · Termine · Anwendung'],['v-quellen','Begriffe und Quellen','Abkürzungen · Quellenliste'],['v-ueben','Quiz und Planaufgaben','Wissen · Symbole · Zeichnen']];
(()=>{
const RS=/lesen/.test(location.pathname)?'manual':'auto';
/* Fenster, das sich auch mit der Zurück-Taste schließt, ohne die Leseposition zu verlieren */
const ST=[];window.NADLG=d=>{let y=null,an=false;const hin=()=>{if(y!==null){const z=y;y=null;scrollTo(0,z);requestAnimationFrame(()=>scrollTo(0,z))}};
 /* Das Ereignis „close“ kann verspätet kommen. Darum merkt sich „an“, ob dieses Fenster noch einen Eintrag im Verlauf hat. */
 const raus=()=>{const i=ST.indexOf(d);if(i>=0)ST.splice(i,1)};d.naWeg=()=>{if(d.open){y=null;an=false;raus();history.replaceState(null,'');d.close()}};
 const zu=()=>{if(!an)return;an=false;raus();if(d.open)d.close();if(history.state&&history.state.mn){window.NAstill=1;history.back()}};
 d.addEventListener('cancel',e=>{e.preventDefault();zu()});d.addEventListener('close',()=>{if(!d.open)zu()});
 addEventListener('popstate',e=>{if(an){if(e.na_||ST.at(-1)!==d)return;e.na_=1;an=false;raus();if(d.open)d.close()}else if(ST.length)return;hin();setTimeout(()=>{window.NAstill=0;if(!an)history.scrollRestoration=RS})});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-zu]'))zu()});
 return{auf(){if(!d.open){y=scrollY;an=true;ST.push(d);history.scrollRestoration='manual';d.showModal();history.pushState({mn:1},'')}},weg(){if(d.open){y=null;an=false;raus();history.replaceState(null,'');d.close();history.scrollRestoration=RS}}}};
const lesen=/lesen/.test(location.pathname),d=document.createElement('dialog');d.id='menu';d.setAttribute('aria-labelledby','mnt');
d.innerHTML='<div class="dk"><h2 id="mnt">Alle Themen</h2><button type="button" data-zu aria-label="Schließen">✕</button></div><nav id="mnl" aria-label="Kapitel"></nav>';document.body.append(d);
const f=window.NADLG(d),l=d.querySelector('#mnl'),jetzt=()=>{const v=lesen&&[...document.querySelectorAll('[data-view]')].find(x=>!x.hidden);return v?v.id:''};
const punkte=v=>(window.NATH?.[v]||[]).map(p=>`<a href="#${p[0]}" data-mp="${p[0]}">${p[1]}</a>`).join('');
const zl=(k,on)=>{const u=lesen&&(window.NATH?.[k[0]]||[]).length>1;return`<div class="mk${on?' an':''}"><a href="lesen.html#${k[0]}" data-mk="${k[0]}"${on?' aria-current="page"':''}><b>${k[1]}</b></a>${u?`<button type="button" data-mo="${k[0]}" aria-expanded="${on}" aria-label="Themen in ${k[1]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="mu"${on?'':' hidden'}>${punkte(k[0])}</div>`:''}</div>`};
const bau=()=>{const j=jetzt();l.innerHTML=window.NAGR.map(g=>`<h3>${g[0]}</h3>`+g[1].map(v=>zl(window.NAKAP.find(k=>k[0]===v),v===j)).join('')+(g[0]==='Werkzeuge'?`<div class="mk${/wirtschaft/.test(location.pathname)?' an':''}"><a href="wirtschaft.html" data-mw><b>PV-Wirtschaftlichkeit</b></a></div>`:'')).join('');l.querySelector('.an')?.scrollIntoView({block:'start'});d.scrollTop=Math.max(0,d.scrollTop-110)};
l.addEventListener('click',e=>{const o=e.target.closest('[data-mo]'),p=e.target.closest('[data-mp]'),k=e.target.closest('[data-mk]');if(e.target.closest('[data-mw]'))f.weg();
 if(o){const u=o.nextElementSibling,z=u.hidden;u.hidden=!z;o.setAttribute('aria-expanded',z)}
 if(p){e.preventDefault();e.stopPropagation();f.weg();window.NA.go(p.dataset.mp)}
 else if(k&&lesen){e.preventDefault();e.stopPropagation();f.weg();window.NA.go(k.dataset.mk)}
 else if(k)f.weg()});
document.addEventListener('click',e=>{if(e.target.closest('[data-menue]')){f.auf();bau()}});
window.NAMENUE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
/* Übungsseite: Knopf vor die Bereiche setzen */
if(/ueben/.test(location.pathname)){const n=document.getElementById('nav');n?.insertAdjacentHTML('afterbegin',`<button type="button" data-menue class="mb" aria-label="Alle Themen">${window.NAMENUE}</button>`)}
document.querySelectorAll('.mb:empty').forEach(b=>b.innerHTML=window.NAMENUE);
})();
