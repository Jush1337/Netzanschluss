/* Fachwörter im Text antippbar machen, Erklärfenster von unten, „Claude fragen“.
   Läuft auf der Lese- und der Übungsseite, nach menue.js (NADLG) und struktur.js (NATH). */
(()=>{
const $=i=>document.getElementById(i),NA=window.NA,lesen=/lesen/.test(location.pathname),TH=window.NATH,
esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
rein=t=>t.replace(/­/g,'').replace(/\s+/g,' ').trim(),
text=e=>{const c=e.cloneNode(true);c.querySelectorAll('svg,button,.q,input,select,textarea,script,.gl,.note').forEach(x=>x.remove());c.querySelectorAll('p,li,h2,h3,h4,tr,dd,div').forEach(x=>x.append(' '));return rein(c.textContent)};

/* ---------- Verzeichnis ---------- */
const M=new Map();(typeof GL!=='undefined'?GL:window.GLB).forEach(g=>M.set(g[0],{n:g[0],k:g[2],h:g[3]}));
window.BGT.forEach(([n,p,d,z,k,h])=>{const e=M.get(n)||{n,k,h};Object.assign(e,{d,z,oft:p[0]==='~',p:p.replace(/^~/,'')});M.set(n,e)});
const W=[...M.values()].filter(e=>e.p).sort((a,b)=>b.p.length-a.p.length);
/* Das längste passende Wort gewinnt. Deshalb je Muster einzeln sammeln statt einer großen Auswahl */
const VOR='(?<![A-Za-zÄÖÜäöüß0-9-])',NACH='(?![A-Za-zÄÖÜäöüß0-9])';W.forEach(e=>e.r=new RegExp(VOR+'(?:'+e.p+')'+NACH,'g'));
const GROB=new RegExp(VOR+'(?:'+W.map(e=>e.p).join('|')+')'+NACH);
const FORMEL={'P|AV,E':'PAV,E','Z|S':'Schleifenimpedanz','R|A':'Anlagenerder','R|B':'Betriebserder','I|Δn':'Nennfehlerstrom','S|k':'Kurzschlussleistung'};
const NICHT='a,button,summary,h1,h2,h3,svg,select,label,textarea,legend,thead,figcaption .note,.weg,.gl,.uez,.wn,.hub,.alle,.frg,script,[role=button],.calc .f,.res b,.erg b';
const knopf=(n,t)=>{const a=document.createElement('a');a.className='bg';a.setAttribute('role','button');a.tabIndex=0;a.dataset.bg=n;a.textContent=t;return a};
/* Jedes Wort nur beim ersten Mal je aufklappbarem Punkt, häufige Wörter nur einmal je Seite */
const verlinke=(root,ohne)=>{const da=new Map(),set=b=>{if(!da.has(b))da.set(b,new Set([...b.querySelectorAll('[data-bg]')].filter(x=>(x.closest('.akb')||root)===b).map(x=>x.dataset.bg)));return da.get(b)},alle=new Set([...root.querySelectorAll('[data-bg]')].map(x=>x.dataset.bg));if(ohne)alle.add(ohne);
 root.querySelectorAll('sub').forEach(s=>{const v=s.previousSibling;if(!v||v.nodeType!==3||s.closest(NICHT))return;const m=v.data.match(/([PZRIS])$/),n=m&&FORMEL[m[1]+'|'+s.textContent];if(!n||n===ohne)return;const b=s.closest('.akb')||root,d=set(b);if(d.has(n))return;d.add(n);v.data=v.data.slice(0,-1);const a=knopf(n,m[1]);s.before(a);a.append(s)});
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode()){const t=w.currentNode;if(t.data.length>1&&GROB.test(t.data)&&!t.parentElement.closest(NICHT))l.push(t)}
 l.forEach(t=>{const b=t.parentElement.closest('.akb')||root,d=set(b),f=[];W.forEach(e=>{if(e.n===ohne||d.has(e.n)||e.oft&&alle.has(e.n))return;e.r.lastIndex=0;for(const m of t.data.matchAll(e.r))f.push([m.index,m.index+m[0].length,e])});if(!f.length)return;
  f.sort((x,y)=>x[0]-y[0]||y[1]-x[1]);const fr=document.createDocumentFragment();let p=0,n=0;for(const[a,z,e]of f){if(a<p||d.has(e.n)||e.oft&&alle.has(e.n))continue;fr.append(t.data.slice(p,a),knopf(e.n,t.data.slice(a,z)));p=z;n++;d.add(e.n);alle.add(e.n)}if(n){fr.append(t.data.slice(p));t.replaceWith(fr)}})};

/* ---------- Fenster von unten ---------- */
const d=document.createElement('dialog');d.id='bgd';d.setAttribute('aria-labelledby','bgt');
d.innerHTML='<div class="dk"><button type="button" id="bgz" aria-label="Zurück zum vorigen Begriff">‹</button><h2 id="bgt"></h2><button type="button" data-zu aria-label="Schließen">✕</button></div><div id="bgb"></div>';document.body.append(d);
const F=window.NADLG(d);let st=[];
const thema=id=>{if(!TH)return null;for(const v in TH){const t=TH[v].find(t=>t[0]===id&&t[3]!=='quer');if(t)return t[1]}return null};
const zeige=()=>{const x=st.at(-1);$('bgz').hidden=st.length<2;$('bgt').textContent=x.f?'Claude fragen':x.n;
 if(x.f){frage(x);d.scrollTop=0;return}
 const e=M.get(x.n),hier=lesen&&$(e.z)&&$(e.z).offsetHeight>0;
 $('bgb').innerHTML=`<p class="lead">${e.k}</p>${e.d?`<p>${e.d}</p>`:''}<div class="bgk">${e.z&&!hier?`<a class="kn_" href="${lesen?'':'lesen.html'}#${e.z}">${lesen?'Weiterlesen: '+esc(thema(e.z)||'Thema'):'Im Nachschlagewerk lesen'}</a>`:''}<button type="button" class="frg" data-fb="${esc(e.n)}">${BL}Claude fragen</button></div>`;verlinke($('bgb'),e.n);d.scrollTop=0};
const oeffne=x=>{const l=st.at(-1);if(!d.open)st=[];else if(l&&!l.f&&l.n===x.n)return;st.push(x);zeige();if(!d.open)F.auf()};
$('bgz').onclick=()=>{st.pop();zeige()};
d.addEventListener('click',e=>{const a=e.target.closest('a.kn_[href^="#"]');if(a){e.preventDefault();e.stopPropagation();F.weg();document.querySelectorAll('dialog[open]').forEach(x=>x.naWeg?.());NA.go(a.getAttribute('href').slice(1))}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-bg]');if(b){e.preventDefault();oeffne({n:b.dataset.bg});return}
 const f=e.target.closest('[data-fb]');if(f){const t=M.get(f.dataset.fb);oeffne({f:1,t:'Begriff '+t.n,a:ohneTags(t.k+' '+(t.d||''))});return}
 if(e.target.closest('[data-ft]'))oeffne({f:1,...stelle()});const q=e.target.closest('[data-fq]');if(q)oeffne({f:1,...aufgabe(q)})});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('a.bg,li[role=button]')){e.preventDefault();e.target.click()}});
const ohneTags=h=>{const x=document.createElement('div');x.innerHTML=h;return rein(x.textContent)};

/* ---------- Claude fragen ---------- */
const BL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg>';
const kurz=(s,n)=>s.length>n?s.slice(0,s.lastIndexOf(' ',n))+' …':s;
/* Wo liest du gerade? Aufgeklappter Punkt, der im Bild ist, sonst das Thema selbst */
const stelle=()=>{const s=[...document.querySelectorAll('.thm')].find(x=>x.offsetHeight),k=window.NAKAP.find(x=>x[0]===s.closest('[data-view]').id),t=[k[1]];const h=rein(s.querySelector('h2').textContent);if(h!==k[1])t.push(h);
 const p=[...s.querySelectorAll('.ak[open]')].find(x=>{const r=x.getBoundingClientRect();return r.bottom>120&&r.top<innerHeight*.75});if(p){t.push(rein(p.firstChild.textContent));return{t:t.join(' › '),a:text(p.lastChild)}}
 return{t:t.join(' › '),a:[...s.children].filter(x=>x.tagName==='P').map(text).join(' ')}};
const aufgabe=b=>{const l=b.closest('.lo'),r=l.closest('.bogen')||l.parentElement,f=r.querySelector('h2,h3,legend'),an=[...r.querySelectorAll('.an button')].map(x=>rein([...x.querySelector('span')?.childNodes||[]].filter(n=>n.nodeType===3||/^(B|I|SUB|SUP)$/.test(n.nodeName)).map(n=>n.textContent).join(''))).filter(Boolean);return{t:'Übungsfrage',a:(f?rein(f.textContent):'')+(an.length?' Antworten zur Auswahl: '+an.join(' / '):'')+' Lösung: '+kurz(text(l.querySelector('.genau')||l),700)}};
function frage(x){x.w??='';
 $('bgb').innerHTML=`<p class="note">Zu: <b>${esc(x.t)}</b></p><label for="fgt">Deine Frage</label><textarea id="fgt" rows="3" placeholder="Was möchtest du wissen?"></textarea><div class="fl fgv">${['Erklär es einfacher','Gib mir ein Beispiel','Warum ist das so?','Was heißt das für meine Planung?'].map(t=>`<button type="button">${t}</button>`).join('')}</div><div class="bgk"><a class="kn_ haupt_" id="fgo" target="_blank" rel="noopener">In Claude öffnen</a>${navigator.share?'<button type="button" id="fgs">Teilen</button>':''}<button type="button" id="fgk">Kopieren</button></div><p class="note" id="fgm" role="status">Öffnet einen neuen Chat. Die Stelle aus der App wird mitgeschickt, abschicken musst du selbst. Dafür brauchst du Internet und dein Claude-Konto.</p>`;
 const t=$('fgt');t.value=x.w;
 const voll=()=>`Ich lerne mit meiner App zum Netzanschluss in Deutschland.\nThema: ${x.t}\n${x.a?`In der App steht dazu: „${kurz(x.a,1100)}“\n`:''}\nMeine Frage: ${t.value.trim()||'Erklär mir das bitte einfach und mit einem Beispiel.'}\n\nAntworte bitte auf Deutsch und in einfachen Worten.`,
 neu=()=>{x.w=t.value;$('fgo').href='https://claude.ai/new?q='+encodeURIComponent(voll())},kop=async()=>{try{await navigator.clipboard.writeText(voll());return true}catch{const a=document.createElement('textarea');a.value=voll();d.append(a);a.select();let o=false;try{o=document.execCommand('copy')}catch{}a.remove();return o}},sag=s=>$('fgm').textContent=s;
 t.oninput=neu;neu();d.querySelector('.fgv').onclick=e=>{const b=e.target.closest('button');if(b){t.value=b.textContent;neu()}};
 $('fgo').onclick=e=>{if(!navigator.onLine){e.preventDefault();sag('Du bist gerade offline. Kopier die Frage und stell sie später.');return}kop().then(o=>sag(o?'Frage ist kopiert. Bleibt das Feld bei Claude leer, halt es gedrückt und tipp auf Einfügen.':'Claude wird geöffnet.'))};
 $('fgk').onclick=async()=>sag(await kop()?'Kopiert. Füg die Frage bei Claude ein.':'Kopieren hat nicht geklappt.');
 if($('fgs'))$('fgs').onclick=()=>navigator.share({text:voll()}).catch(()=>{})}

/* ---------- Leseseite ---------- */
if(lesen){
 $('kks').insertAdjacentHTML('beforebegin',`<button type="button" id="kkf" data-ft aria-label="Claude zu diesem Thema fragen" hidden>${BL}</button>`);
 document.querySelectorAll('.wn').forEach(n=>n.insertAdjacentHTML('beforebegin',`<p class="fgz"><button type="button" class="frg" data-ft>${BL}Etwas unklar? Claude fragen</button></p>`));
 const OHNE=new Set(['glossar','quellen','t-symb','t-nliste']);let s=null,uhr=0;
 const los=()=>{uhr=0;if(!s)return;mo.disconnect();verlinke(s);mo.observe(s,{childList:true,subtree:true})},mo=new MutationObserver(()=>{uhr||=setTimeout(los,180)});
 const jetzt=()=>{mo.disconnect();clearTimeout(uhr);uhr=0;const x=[...document.querySelectorAll('.thm')].find(x=>x.offsetHeight);$('kkf').hidden=!x;document.querySelector('#nav').classList.toggle('mitf',!!x);s=x&&!OHNE.has(x.id)?x:null;los()};
 const alt=NA.beiZiel;NA.beiZiel=(...a)=>{const r=alt(...a);jetzt();return r};jetzt();
 new MutationObserver(()=>verlinke($('dlb'))).observe($('dlb'),{childList:true});
 $('tr').addEventListener('toggle',e=>{const i=e.target.open&&e.target.querySelector?.('.in');if(i)setTimeout(()=>verlinke(i))},true);
 /* Alle Begriffe von A bis Z */
 const A={};[...M.values()].sort((a,b)=>a.n.replace(/^§\s*/,'').localeCompare(b.n.replace(/^§\s*/,''),'de')).forEach(e=>{const c=e.n[0].normalize('NFD')[0].toUpperCase(),b=/[A-Z]/.test(c)?c:'0–9, §';(A[b]??=[]).push(e)});
 const dl=$('gl'),g=dl.closest('section');dl.insertAdjacentHTML('beforebegin',`<p class="note">${M.size} Begriffe. Im Text sind sie gepunktet unterstrichen: antippen, lesen, weiter.</p><input id="gls" type="search" autocomplete="off" placeholder="Begriff suchen" aria-label="Begriff suchen"><div id="gla">${Object.entries(A).sort((a,b)=>/\d/.test(a[0])-/\d/.test(b[0])||a[0].localeCompare(b[0])).map(([b,l])=>`<details class="ak"><summary>${b}</summary><ul class="glz">${l.map(e=>`<li role="button" tabindex="0" data-bg="${esc(e.n)}"><b>${esc(e.n)}</b> <span>${e.k}</span></li>`).join('')}</ul></details>`).join('')}<details class="ak" id="glf"><summary>Formelzeichen und Kürzel</summary><div class="akb"></div></details></div>`);$('glf').lastChild.append(dl);
 $('gls').oninput=()=>{const q=rein($('gls').value).toLowerCase();g.querySelectorAll('#gla .ak').forEach(k=>{let n=0;k.querySelectorAll('li,dl>div').forEach(z=>{const o=!q||z.textContent.toLowerCase().includes(q);z.hidden=!o;n+=o});k.hidden=!n;k.open=!!q&&n>0})};
}
/* ---------- Übungsseite ---------- */
else{const tu=()=>{document.querySelectorAll('.ur:not([data-fw])').forEach(u=>{u.dataset.fw=1;verlinke(u)});document.querySelectorAll('.lo:not([data-fw])').forEach(l=>{l.dataset.fw=1;l.querySelectorAll('dt').forEach(t=>{const n=rein(t.textContent);if(M.has(n)){t.textContent='';t.append(knopf(n,n))}});verlinke(l);l.insertAdjacentHTML('beforeend',`<p class="fgz"><button type="button" class="frg" data-fq>${BL}Claude zu dieser Frage fragen</button></p>`)});
  document.querySelectorAll('#bl dt:not([data-fw])').forEach(t=>{t.dataset.fw=1;const n=rein(t.textContent);if(M.get(n)?.d){t.textContent='';t.append(knopf(n,n))}})};
 new MutationObserver(tu).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});tu()}
window.NABG={M,W,verlinke,oeffne,stelle};
})();
