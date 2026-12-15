/* Suche innerhalb eines Kapitels: Treffer antippen, hinspringen, mit den Pfeilen weiterblättern. */
(()=>{
const NA=window.NA,{$,esc,go,norm,var_,K}=NA,KA=window.NAKAP,SEL='h2,h3,p,li,tr,dt,figcaption,.sy>div,.nm,label,summary,details.zr',LUPE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>';
const sicht=()=>[...document.querySelectorAll('[data-view]')].find(v=>!v.hidden),sauber=e=>{const c=e.cloneNode(true);c.querySelectorAll('svg,button,.q,input,select,script,option').forEach(x=>x.remove());return c.textContent.replace(/­/g,'').replace(/\s+/g,' ').trim()};

const eigenHidden=(e,v)=>{for(let x=e;x&&x!==v;x=x.parentElement)if(x.hidden)return true;return false};
/* Thema öffnen, zu dem der Treffer gehört, aufklappen, hinscrollen */
const zeig=(e,block='start')=>{const v=e.closest('[data-view]'),s=e.closest('.thm'),z=NA.beiZiel(e,v,true,s?.id||'');if(s&&location.hash!=='#'+s.id)history.replaceState(history.state,'','#'+s.id);const m=typeof z==='number'?e:z;if(typeof z==='number')scrollTo(0,z);else m.scrollIntoView({block});document.querySelectorAll('.fund').forEach(x=>x.classList.remove('fund'));void m.offsetWidth;m.classList.add('fund');setTimeout(()=>m.classList.remove('fund'),3600)};NA.zeig=zeig;

/* ---------- Verzeichnis eines Kapitels ---------- */
const bau=v=>{const r=[];let a='',b='';
 const quer=(window.NATH[v.id]||[]).filter(t=>t[3]==='quer').map(t=>$(t[0])).filter(Boolean);
 [v,...(v.id==='v-rechnen'?quer:[])].flatMap(x=>[...x.querySelectorAll(SEL)]).forEach(e=>{if(e.closest('svg,.uez,.hub,.wn,thead,[data-neben]')||e.matches('.ak>summary')||eigenHidden(e,e.closest('[data-view]')))return;if(e.parentElement.closest('li,tr,.sy>div,.nm,figcaption,label,summary'))return;
  let t=sauber(e);if(e.tagName==='DT'){const d=e.nextElementSibling;if(d?.tagName==='DD')t+=': '+sauber(d)}if(t.length<2)return;
  const k=e.tagName==='H2'||e.tagName==='H3';if(e.tagName==='H2'){a=t;b=''}else if(k)b=t;
  r.push({t,k,o:k?(e.tagName==='H3'?a:''):b||a,e})});
 if(v.id==='v-plan')NA.planSuche?.().forEach(x=>r.push(x));
 if(v.id==='v-teile')NA.btSuche?.().forEach(x=>r.push(x));
 if(v.id==='v-zaehler')K.forEach((k,i)=>{const h=document.createElement('p');h.innerHTML=k.t+': '+k.z+' '+k.h;r.push({t:sauber(h),o:'Zählerkonzept',f(){NA.konzept(i);return $('zb')}})});
 r.forEach((x,i)=>{x.n=norm(x.t);x.u=norm(x.o);x.i=i});r.forEach((x,i)=>{if(x.k)for(let j=i+1;j<r.length&&!r[j].k&&!r[j].f&&j<i+12;j++)x.u+=' '+r[j].n});return r};
const FUELL=/^(und|oder|der|die|das|ein|eine|einen|ist|im|in|am|für|mit|wie|was|wann|welche|welcher|welches|bei|von|zu)$/;let teil=false;
const such=(L,s,locker)=>{teil=!!locker;const roh=norm(s.trim()).split(/\s+/),kurz=roh.filter(x=>!FUELL.test(x)),alle=kurz.length?kurz:roh,w=alle.filter(x=>x.length>1||/\d/.test(x)).map(var_),ein=alle.filter(x=>/^[a-z]$/.test(x)).map(x=>new RegExp('(^|[^a-zäöüß0-9])'+x+'(?![a-zäöüß0-9])'));if(!w.length)return[[],[]];const r=[];
 for(const x of L){let sc=0,im=0,ok=1,tr=0;for(const v of w){let b=0;v.forEach((y,j)=>{const p=x.n.indexOf(y);if(p>=0){im=1;b=Math.max(b,(j?3:6)+(p===0||/[^a-zäöüß0-9]/.test(x.n[p-1])?2:0))}else if(x.u.includes(y))b=Math.max(b,1)});if(!b){if(locker)continue;ok=0;break}tr++;sc+=b}if(locker)sc+=tr*20;if(ok&&im)ein.forEach(e=>{if(e.test(x.n))sc+=9});if(ok&&im)r.push([sc+(x.k?8:0)+(x.n.length<90?2:0),x])}
 if(!r.length&&!locker&&w.length>1)return such(L,s,1);
 return[r.sort((a,b)=>b[0]-a[0]||a[1].i-b[1].i).map(x=>x[1]),w.flat()]};
const marke=(t,w)=>{const n=t.toLowerCase(),k=w.filter(x=>x.length>1).map(x=>[n.indexOf(x),x]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]);let s=k.length&&k[0][0]>60?k[0][0]-40:0;if(s)s=t.indexOf(' ',s)+1;let u=t.slice(s,s+150);if(s+150<t.length)u=u.slice(0,u.lastIndexOf(' '))+' …';
 const re=[...new Set(k.map(x=>x[1]))].sort((a,b)=>b.length-a.length).map(x=>esc(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));u=esc(u);return(s?'… ':'')+(re.length?u.replace(new RegExp('('+re.join('|')+')','gi'),'<mark>$1</mark>'):u)};

/* ---------- Fenster ---------- */
const d=document.createElement('dialog');d.id='ks';d.setAttribute('aria-labelledby','ksl');
d.innerHTML=`<div class="ksk"><label id="ksl" for="ksi"></label><div><input id="ksi" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" data-zu aria-label="Schließen">✕</button></div></div><p class="note" id="ksz" aria-live="polite"></p><div id="kse"></div><p id="ksa"></p>`;document.body.append(d);
const f=window.NADLG(d);let L=[],T=[],W=[],wo='';
const VOR={'v-rechnen':['kW in kVA','cos φ','Ampere','kWh','Netzwinkel'],'v-plan':['Wallbox','rot','Wandler','Wechselrichter','Trenner'],'v-sicherung':['RCD','NYM-J','LS-Schalter','DIN 18015','SLS','Spannungsfall'],'v-teile':['Kennlinie','Typ B','NEOZED','Überspannung','Unterverteilung','Schütz'],'v-netz':['PEN','Erder','Jena','Abschaltzeit'],'v-schrank':['AAR','SLS','APZ','Bestand'],'v-zaehler':['Kaskade','Wärmepumpe','Speicher'],'v-mieter':['Summenzähler','Zuschlag','GGV','Wandler'],'v-steuer':['Steuerbox','4,2 kW','Modul 2'],'v-blind':['cos φ','Q(U)','Kompensation'],'v-normen':['0100','4105','RCD'],'v-regeln':['30 kVA','Frist','Zertifikat','F.1.1']};
const los=()=>{const s=$('ksi').value,vo=s.trim()&&NA.vorschlag?NA.vorschlag(s,12).filter(x=>norm(x.s)!==norm(s.trim())&&such(L,x.s)[0].length&&!teil).slice(0,4):[];[T,W]=such(L,s);const leer=!s.trim();
 $('ksz').textContent=leer?'':T.length?`${T.length} Treffer in diesem Kapitel`:'Kein Treffer in diesem Kapitel.';if(teil&&T.length&&!leer)$('ksz').textContent='Nicht alle Wörter zusammen gefunden. Am besten passen:';
 $('kse').innerHTML=leer?`<div class="fl" style="padding:12px 16px">${(VOR[wo]||[]).map(x=>`<button type="button" data-kv="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:(vo.length?`<div class="fl kv_" aria-label="Vorschläge">${vo.map(x=>`<button type="button" data-kv="${esc(x.s)}">${esc(x.t)}</button>`).join('')}</div>`:'')+T.slice(0,40).map((x,i)=>`<button type="button" data-kt="${i}" class="kst">${x.o?`<span>${esc(x.o)}</span>`:''}${x.k?'<b>'+marke(x.t,W)+'</b>':marke(x.t,W)}</button>`).join('');
 $('ksa').innerHTML=leer?'':`<button type="button" id="ksg">Überall nach „${esc(s.trim())}“ suchen</button>`};
const auf=()=>{const v=sicht();if(!v)return;wo=v.id;const k=KA.find(x=>x[0]===wo);if(!k){go('v-suche');$('s').focus();return}L=bau(v);$('ksl').textContent='Suchen in: '+k[1];leiste.hidden=true;f.auf();$('ksi').focus();$('ksi').select();los()};
$('ksi').oninput=los;$('ksi').onkeydown=e=>{if(e.key==='Enter'&&T.length){e.preventDefault();zu(0)}};

/* ---------- Trefferleiste ---------- */
const leiste=document.createElement('div');leiste.id='ktl';leiste.hidden=true;leiste.innerHTML='<button type="button" data-kz="-1" aria-label="Voriger Treffer">‹</button><button type="button" id="ktn" aria-label="Trefferliste öffnen"></button><button type="button" data-kz="1" aria-label="Nächster Treffer">›</button><button type="button" data-kz="0" aria-label="Suche beenden">✕</button>';document.body.append(leiste);let st=0;
const zu=i=>{st=(i+T.length)%T.length;const x=T[st];f.weg();const e=x.f?x.f():x.e;if(e)requestAnimationFrame(()=>zeig(e,e.offsetHeight>innerHeight*.5?'start':'center'));leiste.hidden=false;$('ktn').textContent=`${st+1} von ${T.length}`};
leiste.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ktn'){auf();return}const n=+b.dataset.kz;if(n)zu(st+n);else leiste.hidden=true};
d.addEventListener('click',e=>{const t=e.target.closest('[data-kt]'),v=e.target.closest('[data-kv]');if(t)zu(+t.dataset.kt);if(v){$('ksi').value=v.dataset.kv;los();$('ksi').focus()}if(e.target.closest('#ksg')){const s=$('ksi').value;f.weg();$('s').value=s;$('s').dispatchEvent(new Event('input'));go('v-suche')}});
document.addEventListener('click',e=>{if(e.target.closest('[data-ks]'))auf()});
/* Feld oben in jedem Kapitel */
KA.forEach(k=>$(k[0])?.querySelector('.hub h1')?.insertAdjacentHTML('afterend',`<button type="button" class="kfeld" data-ks>${LUPE}Hier suchen</button>`));
const alt=NA.beiWechsel;let letzt='';NA.beiWechsel=v=>{alt(v);if(v!==letzt)leiste.hidden=true;letzt=v};
const j=sicht();if(j)NA.beiWechsel(j.id);
})();
