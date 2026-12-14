/* Untere Leiste und Offline-Betrieb, auf allen drei Seiten gleich */
(()=>{
const seite=/lesen/.test(location.pathname)?'lesen':/ueben/.test(location.pathname)?'ueben':/wirtschaft/.test(location.pathname)?'wirt':'start',
I={start:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',lesen:'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',ueben:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',pruefung:'<path d="M7 3h10v18l-5-3-5 3z"/><path d="M10 8h4M10 12h4"/>',suche:'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'},
T=[['start','index.html','Start'],['lesen','lesen.html#v-kapitel','Nachlesen'],['ueben','ueben.html#lernen','Üben'],['pruefung','ueben.html#pruefung','Prüfung'],['suche','lesen.html#v-suche','Suche']];
const n=document.createElement('nav');n.id='tabs';n.setAttribute('aria-label','Hauptbereiche');n.innerHTML=T.map(t=>`<a href="${t[1]}" data-t="${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[t[0]]}</svg>${t[2]}</a>`).join('');document.body.append(n);
const an=()=>{const h=location.hash,a=seite==='start'?'start':seite==='wirt'?'':seite==='ueben'?(h==='#pruefung'?'pruefung':'ueben'):(h==='#v-suche'?'suche':'lesen');n.querySelectorAll('a').forEach(x=>x.dataset.t===a?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'))};an();addEventListener('hashchange',an);
/* Auf derselben Seite nicht neu laden */
n.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const u=new URL(a.href);if(u.pathname===location.pathname){e.preventDefault();if(u.hash&&u.hash!==location.hash)location.hash=u.hash;scrollTo(0,0);if(a.dataset.t==='suche')setTimeout(()=>document.getElementById('s')?.focus(),60)}});
/* Speicher behalten und Offline-Teile laden */
try{navigator.storage?.persist?.()}catch{}
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',async()=>{try{const alt=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js');
 const zeig=w=>{if(!alt||document.getElementById('neu_'))return;const d=document.createElement('div');d.id='neu_';d.setAttribute('role','status');d.innerHTML='<span>Es gibt eine neue Fassung.</span><button type="button">Laden</button>';d.querySelector('button').onclick=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});w.postMessage('jetzt')};document.body.append(d)};
 if(r.waiting)zeig(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')zeig(w)})})}catch{}});
})();
