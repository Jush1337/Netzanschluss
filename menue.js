/* Kapitelmenü mit den drei Strichen, auf allen drei Seiten gleich. Muss vor lesen.js geladen werden. */
window.NAKAP=[['v-regeln','VDE-AR-N 4105 und 4110','Stichtage, Ablauf, Schutz, Formulare'],['v-check','Anschluss-Check','Welche Regel gilt für diese Anlage?'],['v-sicherung','Absicherung','Hausanschluss, Strombedarf nach DIN 18015, Leitungen'],['v-netz','Netzform','TN, TT und IT erkennen, Fehlerfälle'],['v-schrank','Zählerschrank','Aufbau, Fotos, Bestand'],['v-zaehler','Zählerkonzepte','15 Konzepte mit Schrankbild'],['v-mieter','Mieterstrom','Modelle, Aufbau, Umsetzung, Rechner'],['v-steuer','§ 14a EnWG','Steuerbox, Verdrahtung, Dimmen'],['v-blind','Blindleistung','cos φ, Q(U), Kompensation'],['v-plan','Schaltplan','Baukasten, Symbole, Beispiele, Rechner für Sicherung und Kabel'],['v-rechnen','Rechnen','kW in kVA und Ampere, Spannung, Q(U)'],['v-normen','Normen','38 Normen mit Info und Details'],['v-ueben','Wissensfragen und Planaufgaben','Schnelles Quiz, Pläne selbst zeichnen'],['v-quellen','Begriffe und Quellen','Glossar und Quellenliste']];
(()=>{
/* Fenster, das sich auch mit der Zurück-Taste schließt, ohne die Leseposition zu verlieren */
window.NADLG=d=>{let y=null,an=false;const hin=()=>{if(y!==null){const z=y;y=null;scrollTo(0,z);requestAnimationFrame(()=>scrollTo(0,z))}};
 /* Das Ereignis „close“ kann verspätet kommen. Darum merkt sich „an“, ob dieses Fenster noch einen Eintrag im Verlauf hat. */
 const zu=()=>{if(!an)return;an=false;if(d.open)d.close();if(history.state&&history.state.mn){window.NAstill=1;history.back()}};
 d.addEventListener('cancel',e=>{e.preventDefault();zu()});d.addEventListener('close',()=>{if(!d.open)zu()});
 addEventListener('popstate',()=>{if(an){an=false;if(d.open)d.close()}hin();setTimeout(()=>{window.NAstill=0;if(!an)history.scrollRestoration='auto'})});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-zu]'))zu()});
 return{auf(){if(!d.open){y=scrollY;an=true;history.scrollRestoration='manual';d.showModal();history.pushState({mn:1},'')}},weg(){if(d.open){y=null;an=false;history.replaceState(null,'');d.close();history.scrollRestoration='auto'}}}};
const lesen=/lesen/.test(location.pathname),d=document.createElement('dialog');d.id='menu';d.setAttribute('aria-labelledby','mnt');
d.innerHTML='<div class="dk"><h2 id="mnt">Kapitel</h2><button type="button" data-zu aria-label="Schließen">✕</button></div><nav id="mnl" aria-label="Kapitel"></nav>';document.body.append(d);
const f=window.NADLG(d),l=d.querySelector('#mnl'),jetzt=()=>{const v=lesen&&[...document.querySelectorAll('[data-view]')].find(x=>!x.hidden);return v?v.id:''};
const punkte=v=>(window.NAPUNKTE?.(v)||[]).map((p,i)=>`<a href="#" data-mp="${v}:${i}" class="${p[0]}">${p[1]}</a>`).join('');
const bau=()=>{const j=jetzt();l.innerHTML=window.NAKAP.map(k=>{const on=k[0]===j;return`<div class="mk${on?' an':''}"><a href="lesen.html#${k[0]}" data-mk="${k[0]}"${on?' aria-current="page"':''}><b>${k[1]}</b><span>${k[2]}</span></a>${lesen?`<button type="button" data-mo="${k[0]}" aria-expanded="${on}" aria-label="Unterpunkte von ${k[1]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`:''}<div class="mu"${on?'':' hidden'}>${on?punkte(k[0]):''}</div></div>`}).join('');l.querySelector('.an')?.scrollIntoView({block:'start'});d.scrollTop=Math.max(0,d.scrollTop-70)};
l.addEventListener('click',e=>{const o=e.target.closest('[data-mo]'),p=e.target.closest('[data-mp]'),k=e.target.closest('[data-mk]');
 if(o){const u=o.nextElementSibling,z=u.hidden;if(z&&!u.innerHTML)u.innerHTML=punkte(o.dataset.mo);u.hidden=!z;o.setAttribute('aria-expanded',z)}
 if(p){e.preventDefault();e.stopPropagation();const[v,i]=p.dataset.mp.split(':');f.weg();window.NAZIEL(v,+i)}
 else if(k&&lesen){e.preventDefault();e.stopPropagation();f.weg();window.NA.go(k.dataset.mk)}
 else if(k)f.weg()});
document.addEventListener('click',e=>{if(e.target.closest('[data-menue]')){f.auf();bau()}});
window.NAMENUE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
/* Übungsseite: Knopf vor die Bereiche setzen */
if(/ueben/.test(location.pathname)){const n=document.getElementById('nav');n?.insertAdjacentHTML('afterbegin',`<button type="button" data-menue class="mb" aria-label="Alle Kapitel">${window.NAMENUE}</button>`)}
document.querySelectorAll('.mb:empty').forEach(b=>b.innerHTML=window.NAMENUE);
})();
