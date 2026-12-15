/* Gesamtsuche: Vorschläge beim Tippen, Treffer führen direkt zum genauen Abschnitt.
   Muss nach struktur.js, kapitelsuche.js und begriffe.js laden. */
(()=>{
const NA=window.NA,{$,E,esc,norm,var_,NO,K}=NA,TH=window.NATH,KA=window.NAKAP,BG=window.NABG;
const rein=t=>t.replace(/­/g,'').replace(/\s+/g,' ').trim(),roh=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/* ---------- Zu jedem Treffer das genaue Ziel ---------- */
const KAP={4105:['v-regeln'],4110:['v-regeln'],recht:['v-regeln'],zaehler:['v-zaehler','v-mieter'],plan:['v-plan'],sicherung:['v-sicherung','v-teile'],netz:['v-netz'],schrank:['v-schrank'],steuer:['v-steuer'],blind:['v-blind'],norm:['v-normen']};
const STD={4105:'ns',4110:'ms',recht:'regelwerk',zaehler:'t-zwahl',plan:'t-guter',sicherung:'t-kette',netz:'t-netzregeln',schrank:'t-teile',steuer:'t-14a',blind:'t-blvorg',norm:'t-nliste'};
const punkt=(s,t)=>[...$(s).querySelectorAll('.ak')].find(k=>rein(k.firstChild.textContent)===t);
const versteckt=e=>{for(let x=e;x&&!x.dataset.view&&!x.matches('[data-view]');x=x.parentElement)if(x.hidden)return true;return false};
let B_=null;
const bloecke=()=>B_??=[...document.querySelectorAll('.thm')].filter(s=>!/^(quellen|glossar|t-quiz|lernen|t-nliste|t-symb)$/.test(s.id)).flatMap(s=>[...s.querySelectorAll('h3,p,li,tr,dt')].filter(e=>!e.closest('svg,thead,label,output,.fgz,.calc .note')&&!e.parentElement.closest('li,tr')&&!versteckt(e)).map(e=>{const c=e.cloneNode(true);c.querySelectorAll('svg,button,.q,input,select').forEach(x=>x.remove());let r=rein(c.textContent);if(e.tagName==='DT'&&e.nextElementSibling)r+=': '+rein(e.nextElementSibling.textContent);const k=e.closest('.ak'),p=k?rein(k.firstChild.textContent+' '+(k.querySelector('h3')?.textContent||'')):'';return{e,s:s.id,v:s.closest('[data-view]').id,r,t:norm(r),p,pt:norm(p),kopf:e.tagName==='H3'}}));
/* muss: Funktion, die Text und normierten Text prüft */
const beste=(muss,worte,wo)=>{let b=null,m=-1;for(const x of bloecke()){if(!wo(x))continue;const h=muss(x.r,x.t);if(h<0)continue;let n=(x.kopf?12:0)+(h<3?5:0)+(x.p&&muss(x.p,x.pt)>=0?8:0);worte.forEach(w=>{if(x.t.includes(w))n+=3;if(x.pt.includes(w))n+=2});if(x.t.length>400)n--;if(n>m){m=n;b=x}}return b?.e||null};
const worte=t=>norm(t).split(/[^a-zäöüß0-9§]+/).filter(w=>w.length>4).map(w=>w.slice(0,Math.max(5,w.length-2)));
const begriff=t=>{const l=[t,(t.match(/\(([^)]+)\)/)||[])[1],t.replace(/\s*\(.*/,'')].filter(Boolean).map(rein);for(const x of l)if(BG.M.has(x)&&BG.M.get(x).p)return BG.M.get(x);for(const x of l){const w=BG.W.find(w=>new RegExp('^(?:'+w.p+')$').test(x));if(w)return w}return null};
const ziel=e=>e._z??=(()=>{let m;
 if(/^Norm/.test(e.a))return{id:'t-nliste',norm:e.tt.split(': ')[0]};
 if(m=/data-k="(\d+)"/.exec(e.h))return{id:'zsb',konzept:+m[1]};
 if(m=/data-pg="(\d+)"/.exec(e.h))return{id:'beispiele',plan:+m[1]};
 if(m=/href="#(sy-[^"]+)"/.exec(e.h))return{id:'t-symb',el:$(m[1])};
 if(/^n?f-/.test(e.go))return{id:$(e.go)?.closest('.thm')?.id||e.go,ur:e.go};
 const g=e.go?$(e.go):null,grob=!g||g.matches('.thm,[data-view]');if(!grob)return{id:g.closest('.thm').id,el:g};
 if(/^(Thema|Rechner)$/.test(e.a))return{id:e.go};
 const b=e.a==='Begriff'?begriff(e.tt):null,kap=new Set([...(g?[g.closest('[data-view]').id]:[]),...e.r.flatMap(r=>KAP[r]||[])]);let muss=null,el=null,th=b?.z||(g?.matches('.thm')?e.go:'');const form=e.a==='Formular'?STD[e.r[0]]:'';if(form){th=form;kap.clear()}
 if(b){const re=new RegExp('(?<![A-Za-zÄÖÜäöüß0-9-])(?:'+b.p+')(?![A-Za-zÄÖÜäöüß0-9])');muss=r=>r.search(re)}
 else{const w=norm(e.w&&!e.w.startsWith('<')?e.w:e.a==='Erklärung'?e.tt.split(':')[0]:e.a==='Begriff'?e.tt:'');if(w){const re=new RegExp('(^|[^a-zäöüß0-9,.])'+roh(w)+'(?![a-z0-9äöüß]|[.,]\\d)');muss=(r,t)=>t.search(re)}}
 if(muss){const w=worte(e.tt);el=(th&&beste(muss,w,x=>x.s===th))||(kap.size&&beste(muss,w,x=>kap.has(x.v)))||(!th&&e.a!=='Begriff'&&beste(muss,w,()=>true))}
 if(el)return{id:el.closest('.thm').id,el};
 if(form){const p=punkt(form,form==='ns'?'Formulare':'Ablauf mit Fristen');return p?{id:form,el:p}:{id:form}}
 if(th)return{id:th};
 const d=[...document.querySelectorAll('#gl>div')].find(d=>rein(d.querySelector('dt').textContent)===e.tt);if(d)return{id:'glossar',el:d};
 return{id:STD[e.r[0]]||'glossar'}})();
const pfad=z=>{const s=$(z.id),v=s?.closest('[data-view]')?.id,k=KA.find(x=>x[0]===v),l=[k?.[1],TH[v]?.find(t=>t[0]===z.id)?.[1]],p=z.el?.closest('.ak');if(p)l.push(rein(p.firstChild.textContent));if(z.norm)l.push(z.norm);return[...new Set(l.filter(Boolean))].join(' › ')};
NA.wo=e=>{const z=ziel(e);return{id:z.ur||z.id,p:`<em>${e.a.replace(/ im Detail/,'')}</em> ${esc(pfad(z))}`}};
const spring=e=>{let z=ziel(e);if(z.el&&!z.el.isConnected){B_=null;e._z=undefined;z=ziel(e)}if(z.konzept!==undefined)NA.konzept(z.konzept);NA.go(z.id);
 if(z.plan!==undefined)$('bpk').children[z.plan].click();
 if(z.norm)setTimeout(()=>{const b=document.createElement('button');b.dataset.ni=z.norm;document.body.append(b);b.click();b.remove()},60);
 if(z.el)requestAnimationFrame(()=>{NA.zeig(z.el,'center');const k=z.el.closest('.ak');if(k&&z.el.getBoundingClientRect().top-k.getBoundingClientRect().top<innerHeight*.5)k.scrollIntoView()})};

/* Jede Norm stand doppelt in der Liste */
{const n=new Map(E.filter(e=>e.a==='Norm').map(e=>[e.tt,e]));for(let i=E.length-1;i>=0;i--){const d=E[i],e=d.a==='Norm im Detail'&&n.get(d.tt);if(!e)continue;e.n2+=' '+d.n2;e.n3+=' '+d.n3;e.h+=`<button type="button" data-ni="${d.tt.split(': ')[0]}">Info und Details</button>`;if(NA.merk.has(d.id))NA.merk.add(e.id);E.splice(i,1)}E.forEach(e=>{if(e.a==='Norm')e.w=''})}

$('tr').addEventListener('click',e=>{const a=e.target.closest('[data-z]'),k=e.target.closest('[data-auf]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){const x=E[a.dataset.z];if(ziel(x).ur)return;e.preventDefault();e.stopPropagation();spring(x)}
 if(k){const i=k.dataset.auf,x=E[i],b=k.nextElementSibling,auf=b.hidden;b.hidden=!auf;k.setAttribute('aria-expanded',auf);if(!b.innerHTML){b.innerHTML=(x.h.startsWith('<')?x.h:`<p>${x.h}</p>`)+`<div class="bgk"><a class="kn_" href="#${NA.wo(x).id}" data-z="${i}">Zum Abschnitt</a><button type="button" class="kn_ mk_" data-m="${i}" aria-pressed="${NA.merk.has(x.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>Merken</button></div>`;BG.verlinke(b)}}});

/* ---------- Vorschläge ---------- */
const V=[],da=new Set(),neu=(t,a,s=t,g=0)=>{t=rein(t);const n=norm(t);if(n.length<2||da.has(n))return;da.add(n);V.push({t,a,s:rein(s),n,w:n.split(/[^a-zäöüß0-9§φ²]+/).filter(Boolean),g})};
for(const v in TH)TH[v].forEach(t=>{if(t[3]!=='quer')neu(t[1],/^Rechner/.test(t[2])?'Rechner':'Thema',t[1],4)});
BG.M.forEach(e=>neu(e.n,'Begriff',e.n,6));
/* andere Wörter für denselben Begriff, zum Beispiel Zählervorsicherung */
const AL=new Map();BG.W.forEach(e=>{let t=0,w='';const l=[];for(const c of e.p){if(c==='(')t++;if(c==='|'&&!t){l.push(w);w=''}else w+=c;if(c===')')t--}l.push(w);l.forEach(x=>{x=x.replace(/\(\?:[^()]*\)\??/g,'').replace(/\[[^\]]+\]\?/g,'').replace(/\[(.)(.)\]/g,(m,a,b)=>a.toUpperCase()===b.toUpperCase()?a.toUpperCase():m).replace(/\\s\?/g,' ');if(x.length>3&&!/[\\()[\]?*+^$|<>]/.test(x)){AL.set(e.n,(AL.get(e.n)||'')+' '+norm(x));if(!norm(e.n).startsWith(norm(x)))neu(x[0].toUpperCase()+x.slice(1),norm(x)===norm(e.n)?'Begriff':'→ '+e.n,x,2)}})});
E.forEach(e=>{if(e.a==='Begriff'){const b=begriff(e.tt);if(b&&AL.has(b.n))e.n2+=AL.get(b.n)}});
E.forEach(e=>{if(e.a==='Norm'){const i=e.tt.indexOf(': ');neu(e.tt.slice(0,i),e.tt.slice(i+2),e.tt.slice(0,i),3)}else if(e.a==='Grenzwert'||e.a==='Formular')neu(e.w,e.tt,e.w,3);else if(/^(Zählerkonzept|Beispielplan|Schaltzeichen)$/.test(e.a))neu(e.tt,e.a)});
['Wärmepumpe','Durchlauferhitzer','Balkonkraftwerk','Solaranlage','Photovoltaik','Batterie','Akku','Ladestation','Klimaanlage','Sicherungskasten','Glasfaser','Steckdose','Anmeldung','Fristen','Kosten','Häufige Fehler','Erdung','Kabel','Foto','Formulare','Stromtarif','Preisblatt','Jena','Elektroauto','Mehrfamilienhaus','Altbau','Einfamilienhaus'].forEach(t=>neu(t,'Stichwort',t,3));
{const z={};document.querySelectorAll('.thm .ak>summary').forEach(x=>{const t=rein(x.textContent);z[t]=(z[t]||0)+1});document.querySelectorAll('.thm .ak>summary').forEach(x=>{const t=rein(x.textContent),s=x.closest('.thm').id;const H=rein(x.parentElement.querySelector('h3')?.textContent||'');if(z[t]===1&&E.some(e=>e.tt===H)&&s!=='glossar'&&t.length>3&&!/^(Schritte|Ablauf|Vergleich|Merkmale|Kosten|Funktion|Anschaulich|Was ist das)/.test(t))neu(t,'Abschnitt',H,1)})}
/* Abstand für Tippfehler, auch vertauschte Buchstaben */
const abst=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i,...Array(b.length).fill(0)]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]};
const treffer=s=>{const q=norm(s.trim());if(!q)return[];const w=q.split(/\s+/),r=[];
 for(const x of V){let p=0;if(x.n===q)p=100;else if(x.n.startsWith(q))p=80;else if(w.every(a=>x.w.some(b=>b.startsWith(a))||x.n.startsWith(a)))p=60;else if(q.length>2&&x.n.includes(q))p=40;else if(q.length>2&&w.length===1&&var_(q).some(a=>a!==q&&x.n.startsWith(a)))p=30;if(p)r.push([p+x.g-x.t.length*.15,x])}
 if(q.length<4&&r.filter(x=>x[0]>=55).length>2)for(let i=r.length-1;i>=0;i--)if(r[i][0]<46)r.splice(i,1);
 if(r.length<2&&q.length>2){const m=q.length<7?1:2;for(const x of V){if(r.some(y=>y[1]===x))continue;let k=9;[x.n,...x.w].forEach(b=>{if(b.length>=q.length-m&&b[0]===q[0]||b.length>5)for(const l of[b,b.slice(0,q.length),b.slice(0,q.length+1)])if(l.length>3||l.length===q.length)k=Math.min(k,abst(q,l))});if(k<=m)r.push([20-k*5+x.g-x.t.length*.15,x])}}
 return r.sort((a,b)=>b[0]-a[0]).map(x=>x[1])};
NA.vorschlag=(s,n=6)=>treffer(s).slice(0,n);
const fett=(t,q)=>{const i=t.toLowerCase().indexOf(q.trim().toLowerCase());return i<0||!q.trim()?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.trim().length))+'</mark>'+esc(t.slice(i+q.trim().length))};

const s=$('s'),h=document.createElement('div');h.className='sv';s.before(h);h.append(s);
const l=document.createElement('div');l.id='sl';l.setAttribute('role','listbox');l.setAttribute('aria-label','Vorschläge');l.hidden=true;h.append(l);
Object.entries({role:'combobox','aria-autocomplete':'list','aria-controls':'sl','aria-expanded':'false',enterkeyhint:'search',autocapitalize:'off',spellcheck:'false'}).forEach(([k,v])=>s.setAttribute(k,v));
let L=[],n=-1;
const zu=()=>{l.hidden=true;n=-1;s.setAttribute('aria-expanded','false');s.removeAttribute('aria-activedescendant')};
const auf=()=>{const q=s.value;L=NA.vorschlag(q).filter(x=>norm(x.s)!==norm(q.trim()));n=-1;s.removeAttribute('aria-activedescendant');if(!q.trim()||!L.length){zu();return}
 const z=+($('tz').textContent.match(/^\d+/)||[0])[0];
 l.innerHTML=L.map((x,i)=>`<div role="option" id="sl${i}" data-v="${i}" aria-selected="false"><b>${fett(x.t,q)}</b><span>${esc(x.a)}</span></div>`).join('')+(z?`<div role="option" id="sl${L.length}" data-v="${L.length}" aria-selected="false" class="alle_">${z} Treffer zu „${esc(q.trim())}“ zeigen</div>`:'');l.hidden=false;s.setAttribute('aria-expanded','true')};
const setze=t=>{s.value=t;s.dispatchEvent(new Event('input',{bubbles:true}));zu();s.blur();if($('tz').getBoundingClientRect().top>innerHeight*.6)$('tz').scrollIntoView()};
const nimm=i=>{if(L[i])setze(L[i].s);else{zu();s.blur()}};
s.addEventListener('input',auf);s.addEventListener('focus',()=>{if(s.value)auf()});s.addEventListener('blur',()=>setTimeout(zu,120));
l.addEventListener('pointerdown',e=>e.preventDefault());l.addEventListener('mousedown',e=>e.preventDefault());l.addEventListener('click',e=>{const o=e.target.closest('[data-v]');if(o)nimm(+o.dataset.v)});
s.addEventListener('keydown',e=>{const c=l.children.length;if(e.key==='Enter'){e.preventDefault();n>=0?nimm(n):(zu(),s.blur())}else if(e.key==='Escape'&&!l.hidden){e.preventDefault();zu()}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!l.hidden){e.preventDefault();n=(n+(e.key==='ArrowDown'?1:-1)+c+(n<0&&e.key==='ArrowUp'?1:0))%c;[...l.children].forEach((x,i)=>x.setAttribute('aria-selected',i===n));s.setAttribute('aria-activedescendant','sl'+n)}});
/* Nichts gefunden: ähnliche Wörter anbieten */
NA.nachSuche=(z,q)=>{if(z||!q)return;const v=NA.vorschlag(s.value,4);if(v.length){$('tz').textContent='Kein Treffer. Meintest du:';$('tr').innerHTML=`<div class="fl">${v.map(x=>`<button type="button" data-mv="${esc(x.s)}">${esc(x.t)}</button>`).join('')}</div>`}};
$('tr').addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(b)setze(b.dataset.mv)});
NA.suche();window.NASU={V,ziel,treffer,E,pfad};
})();
