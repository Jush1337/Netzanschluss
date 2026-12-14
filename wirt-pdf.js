/* Kleiner PDF-Schreiber ohne fremde Bibliothek: A4, Helvetica, Text, Linien, Flächen. Maße in mm von oben links. */
window.PDFBLATT=(()=>{
const B1='278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584'.split(',').map(Number),
B2='278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584'.split(',').map(Number),
C={'€':128,'„':132,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151},G={'Ä':'A','Ö':'O','Ü':'U','ä':'a','ö':'o','ü':'u','é':'e','è':'e','ß':'b','€':'0','–':'0','„':'r','“':'r','§':'0','°':'r','²':'r','³':'r','·':'.','×':'+'},K=72/25.4,
sauber=t=>String(t).replace(/[   ]/g,' ').replace(/−/g,'-').replace(/­/g,'').replace(/φ/g,'phi').replace(/[^\x20-\x7e\xa1-\xff€„…‘’“”•–—]/g,'?'),
breit=(t,g,f)=>{const W=f?B2:B1;let s=0;for(const c of sauber(t)){const n=(G[c]||c).charCodeAt(0);s+=W[n-32]||556}return s*g/1000/K},
kod=t=>[...sauber(t)].map(c=>{const n=C[c]||c.charCodeAt(0);return c==='('||c===')'||c==='\\'?'\\'+c:n>126?'\\'+n.toString(8).padStart(3,'0'):c}).join(''),
z=v=>(Math.round(v*100)/100).toString(),fa=c=>c.map(v=>z(v/255)).join(' ');
return function(titel){const S=[[]];let s=S[0];const H=297;
 return{
 seite(){s=[];S.push(s)},breit,
 text(t,x,y,g=10,o={}){const w=o.r||o.m?breit(t,g,o.f):0;x-=o.r?w:o.m?w/2:0;s.push(`BT /F${o.f?2:1} ${g} Tf ${fa(o.c||[20,17,15])} rg ${z(x*K)} ${z((H-y)*K)} Td (${kod(t)}) Tj ET`)},
 umbruch(t,b,g=10,f){const l=[];let a='';sauber(t).split(/ +/).forEach(w=>{const n=a?a+' '+w:w;if(a&&breit(n,g,f)>b){l.push(a);a=w}else a=n});if(a)l.push(a);return l},
 linie(x,y,x2,y2,c=[20,17,15],d=.2,st){s.push(`${fa(c)} RG ${z(d*K)} w ${st?'[4 3] 0 d':'[] 0 d'} ${z(x*K)} ${z((H-y)*K)} m ${z(x2*K)} ${z((H-y2)*K)} l S`)},
 flaeche(x,y,w,h,c){s.push(`${fa(c)} rg ${z(x*K)} ${z((H-y-h)*K)} ${z(w*K)} ${z(h*K)} re f`)},
 alle(f){S.forEach((q,i)=>{s=q;f(i+1,S.length)})},
 fertig(){const n=S.length,o=[`<</Type/Catalog/Pages 2 0 R>>`,`<</Type/Pages/Count ${n}/Kids[${S.map((_,i)=>`${6+2*i} 0 R`).join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',`<</Title(${kod(titel)})/Producer(Netzanschluss-App)>>`];
  S.forEach((q,i)=>{const t=q.join('\n');o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${7+2*i} 0 R>>`,`<</Length ${t.length}>>\nstream\n${t}\nendstream`)});
  let p='%PDF-1.4\n';const a=o.map((t,i)=>{const b=p.length;p+=`${i+1} 0 obj\n${t}\nendobj\n`;return b}),x=p.length;p+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${a.map(b=>String(b).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${o.length+1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(p,c=>c.charCodeAt(0))],{type:'application/pdf'})}}}})();
