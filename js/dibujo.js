"use strict";
/* =====================================================================
   DIBUJO — una sola lista de formas (en mm, y hacia arriba) que sale a
   SVG en pantalla, a PDF y a DXF. La capa de cada forma es la del DXF.
   ===================================================================== */
class Dib{
  constructor(){ this.s=[]; }
  _(o,p){ this.s.push(p?{...o,...p}:o); return this; }
  line(c,x1,y1,x2,y2,p){ return this._({t:'l',c,x1,y1,x2,y2},p); }
  rect(c,x,y,w,h,p){ return this._({t:'r',c,x,y,w,h},p); }
  poly(c,pts,p){ return this._({t:'p',c,pts,cer:true},p); }
  circ(c,x,y,r,p){ return this._({t:'c',c,x,y,r},p); }
  text(c,x,y,s,z,p){ return this._({t:'t',c,x,y,s:String(s),z,an:'m',ang:0},p); }
  /* cota: línea entre a y b a la altura q; v = vertical. ts = tamaño de texto */
  cota(c,a,b,q,ts,o={}){ const d=Math.abs(b-a); if(d<.5) return this; const col=o.col||'#0a58c2', st={st:col,sw:ts*.07}, m=(a+b)/2, tx=o.tx??fmt(Math.round(d)), k=ts*.32, lg=tx.length*ts*.56, cabe=d>lg+ts*.5, ex=o.ref;
    const L=(x1,y1,x2,y2)=>o.v?this.line(c,y1,x1,y2,x2,st):this.line(c,x1,y1,x2,y2,st);
    L(a,q,b,q); L(a-k,q-k,a+k,q+k); L(b-k,q-k,b+k,q+k); if(ex!==undefined){ L(a,ex,a,q+Math.sign(q-ex)*k); L(b,ex,b,q+Math.sign(q-ex)*k); }
    const p={fi:col,bold:true,halo:o.halo!==false}; if(o.v){ if(cabe) this.text(c,q-ts*.28,m,tx,ts,{...p,ang:90}); else this.text(c,q-ts*.35,m-ts*.35,tx,ts*.88,{...p,an:'e'}); } else this.text(c,m,q+ts*.28,tx,cabe?ts:Math.max(ts*.62,ts*d/lg*.9),p); return this; }
}
const CAPAS={ESTRUCTURA:7,ESTANTES:3,CAJONES:5,BARRALES:1,PUERTAS:6,PARED:8,COTAS:4,TEXTO:7,PLACA:7,PIEZAS:3,CANTOS:1,RETAZO:8,TAPACANTO:1,HERRAJES:4,MARCO:8,ROTULO:7,FONDO:9};

/* ---------- texturas de los diseños ---------- */
const Tex=(()=>{ const m={}; const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  function lienzo(d){ const k=d.id+d.c; if(m[k]) return m[k]; const c=document.createElement('canvas'); c.width=192; c.height=768; const x=c.getContext('2d'); x.fillStyle=d.c; x.fillRect(0,0,192,768);
    if(d.v){ let s=d.id.length*97+d.c.charCodeAt(3)*13; const r=()=>(s=(s*16807+11)%2147483647)/2147483647, q=rgb(d.c2);
      for(let i=0;i<150*d.v;i++){ const X=r()*192, a=.05+r()*.2, w=.5+r()*2.2, amp=2+r()*7, f=r()*6; x.strokeStyle=`rgba(${q},${a})`; x.lineWidth=w; for(const o of [-192,0,192]){ x.beginPath(); for(let y=0;y<=768;y+=24) x.lineTo(X+o+Math.sin(y/768*Math.PI*2+f)*amp,y); x.stroke(); } }
      for(let i=0;i<3*d.v;i++){ const X=30+r()*130, Y=100+r()*560; for(let j=1;j<7;j++){ x.strokeStyle=`rgba(${q},${.24-j*.025})`; x.lineWidth=1.4; x.beginPath(); x.ellipse(X,Y,j*3.6,j*22,0,0,7); x.stroke(); } }
      for(let i=0;i<260;i++){ x.fillStyle=`rgba(${q},${.1+r()*.22})`; x.fillRect(r()*192,r()*768,.8,6+r()*22); } }
    m[k]=c; return c; }
  const url=d=>{ const c=lienzo(d); return c.u||(c.u=c.toDataURL('image/jpeg',.86)); };
  return {lienzo,url}; })();
const oscuro=h=>{ const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); return (r*.3+g*.59+b*.11)<115; };
const mezcla=(h,q,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+parseInt(q.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');

/* ---------- salida SVG ---------- */
const r2=v=>Math.round(v*100)/100;
function svgForma(s){
  const at=`${s.id?` data-id="${s.id}"`:''}${s.cl?` class="${s.cl}"`:''}`, pin=`fill="${s.fi||'none'}" stroke="${s.st||'none'}" stroke-width="${r2(s.sw||0)}"${s.da?` stroke-dasharray="${s.da.map(r2).join(' ')}"`:''}${s.op!==undefined?` opacity="${s.op}"`:''}`;
  if(s.t==='l') return `<line x1="${r2(s.x1)}" y1="${r2(-s.y1)}" x2="${r2(s.x2)}" y2="${r2(-s.y2)}" ${pin}${at}/>`;
  if(s.t==='r') return `<rect x="${r2(s.x)}" y="${r2(-s.y-s.h)}" width="${r2(Math.max(0,s.w))}" height="${r2(Math.max(0,s.h))}"${s.rx?` rx="${r2(s.rx)}"`:''} ${pin}${at}/>`;
  if(s.t==='c') return `<circle cx="${r2(s.x)}" cy="${r2(-s.y)}" r="${r2(s.r)}" ${pin}${at}/>`;
  if(s.t==='p') return `<${s.cer?'polygon':'polyline'} points="${s.pts.map(p=>r2(p[0])+','+r2(-p[1])).join(' ')}" ${pin}${at}/>`;
  return `<text x="${r2(s.x)}" y="${r2(-s.y)}" font-size="${r2(s.z)}" fill="${s.fi||'#111'}" text-anchor="${s.an==='s'?'start':s.an==='e'?'end':'middle'}"${s.bold?' font-weight="700"':''}${s.ang?` transform="rotate(${-s.ang} ${r2(s.x)} ${r2(-s.y)})"`:''}${s.halo?` paint-order="stroke" stroke="#fff" stroke-opacity=".9" stroke-width="${r2(s.z*.28)}" stroke-linejoin="round"`:''}${at} pointer-events="none">${esc(s.s)}</text>`;
}
/* patrones de textura para un svg en pantalla; la veta va por x o por y */
function patrones(P,pf='t'){ const o=[]; [['est',disDe(P.mat.tipo,P.mat.dis,P)],['fr',disDe(P.mat.tipo,P.mat.frDis||P.mat.dis,P)],['pta',disDe(P.mat.tipo,P.puertas.mat||P.mat.frDis||P.mat.dis,P)]].forEach(([k,d])=>['x','y'].forEach(e=>o.push(`<pattern id="${pf}-${k}-${e}" patternUnits="userSpaceOnUse" width="300" height="1200"${e==='x'?' patternTransform="rotate(90)"':''}><image href="${Tex.url(d)}" width="300" height="1200" preserveAspectRatio="none"/></pattern>`))); return `<defs>${o.join('')}</defs>`; }
const svgDib=(d,vb,ex='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(r2).join(' ')}" ${ex}>${d.s.map(svgForma).join('')}</svg>`;

/* ---------- vistas ----------
   o: ts tamaño de texto, cotas, tex (texturas), ropa, pts, sel (id), st (estado de puertas) */
const Vista={
  relleno(P,o,mat,eje){ if(o.tex) return `url(#t-${mat}-${eje})`; if(!o.color) return '#fff'; return (mat==='fr'||mat==='pta'?MATN(P,mat):MATN(P,'est')).dis.c; },
  trazo(P,mat){ const c=MATN(P,mat==='fr'||mat==='pta'?mat:'est').dis.c; return oscuro(c)?mezcla(c,'#ffffff',.45):mezcla(c,'#000000',.55); },
  tirador(d,P,t){ if(!t.tir||P.caj.tirador==='unero') return; const n=t.sx>800?[.25,.75]:[.5], y=t.y+t.sy*.5, k={fi:'#6c747c',st:'#30363c',sw:1,id:t.item}; n.forEach(f=>{ const x=t.x+t.sx*f; if(P.caj.tirador==='boton') d.circ('CAJONES',x,y,14,k); else if(P.caj.tirador==='embutido') d.rect('CAJONES',x-55,y-14,110,28,{...k,fi:'#555c63',rx:14}); else { const w=P.caj.tirador==='perfil'?160:138; d.rect('CAJONES',x-w/2,y-5,w,10,{...k,rx:4}); } }); },
  ropa(d,b){ const w=b.L, n=Math.floor(w/70), x0=b.x+(w-n*70)/2+35, lar=b.i.h-45-40; const tn=['#7f8c99','#a7988a','#5d6b7a','#b8b2a7','#8b7f8e','#6f8580']; if(b.fr) return; for(let i=0;i<n;i++){ const x=x0+i*70, l=Math.max(150,Math.min(lar,({camisas:880,pantalon:700,largo:1420,ninos:580})[b.i.uso]*(1-.12*((i*7)%5)/4))), y=b.y-38; d.poly('BARRALES',[[x-5,y],[x+5,y],[x+22,y-70],[x+25,y-l],[x-25,y-l],[x-22,y-70]],{fi:tn[(i*5)%6],op:.55,id:b.item}); d.line('BARRALES',x,b.y+8,x,y,{st:'#7d858d',sw:2,id:b.item}); } },
  frente(P,o={}){
    const M=med(P), T=armar(P,M), d=new Dib(), ts=o.ts||30, h=P.hueco, cs=columnas(P,M), g=Math.max(80,ts*2.2), lw=o.lw||ts*.05;
    const xl=-(h.an[0]-M.W)/2, xr=M.W+(h.an[0]-M.W)/2, xlt=xl, xrt=xr, [aL,aR]=h.al, aM=Math.max(aL,aR), pin={fi:o.tex?'#c3cad1':'#e4e7ea',st:'none'};
    /* paredes, piso y techo; el hueco se dibuja con su desescuadre real */
    d.poly('PARED',[[xl-g,-g],[xr+g,-g],[xr+g,0],[xl-g,0]],pin).poly('PARED',[[xlt-g,aL],[xlt,aL],[xrt,aR],[xrt+g,aR],[xrt+g,aM+g],[xlt-g,aM+g]],pin).poly('PARED',[[xl-g,0],[xl,0],[xlt,aL],[xlt-g,aL]],pin).poly('PARED',[[xr+g,0],[xr,0],[xrt,aR],[xrt+g,aR]],pin);
    d.poly('PARED',[[xl,0],[xr,0],[xrt,aR],[xlt,aL]],{fi:o.tex?'#f3f4f4':'none',st:'#444',sw:lw*2});
    if(M.losa) d.rect('PARED',xl,M.losa[0],xr-xl,M.losa[1]-M.losa[0],{fi:o.tex?'#c3cad1':'#e4e7ea',st:'#444',sw:lw*2});
    if(P.est.fondo!=='no') T.filter(t=>t.k==='F').forEach(t=>d.rect('FONDO',t.x,t.y,t.sx,t.sy,{fi:o.tex?'#e9e2d6':'none',st:o.tex?'#cbbfae':'#bbb',sw:lw*.6}));
    cs.forEach(C=>{ d.rect('_',C.x,C.y0,C.w,C.H,{fi:o.sel===C.c.id?'rgba(255,122,24,.13)':'transparent',id:'col:'+C.c.id}); });
    const br=barrales(P,M);
    if(o.ropa) br.forEach(b=>this.ropa(d,b));
    const lay=t=>t.k==='FC'||t.k==='FB'?'CAJONES':t.k==='E'||t.k==='TC'?'ESTANTES':'ESTRUCTURA';
    T.filter(t=>!t.esPuerta&&!['F','CL','CF','CB','BD','S'].includes(t.k)).sort((a,b)=>(a.z+a.sz)-(b.z+b.sz)).forEach(t=>{ const id=t.item||(t.k==='D'?'div:'+t.zona+':'+t.div:undefined), sel=o.sel&&id===o.sel; d.rect(lay(t),t.x,t.y,t.sx,t.sy,{fi:this.relleno(P,o,t.mat,t.sy>t.sx&&t.k!=='FC'?'y':t.eje==='z'?'x':t.eje),st:sel?'#ff7a18':this.trazo(P,t.mat),sw:sel?lw*3.5:lw,id});
      if(o.tex&&(t.k==='E'||t.k==='TC'||t.k==='PB')) d.rect('_',t.x,t.y-26,t.sx,26,{fi:'url(#sombra)',cl:'np'}); });
    T.forEach(t=>this.tirador(d,P,t));
    br.forEach(b=>{ const s={fi:'#aeb6bd',st:'#4d565e',sw:lw,id:b.item}; if(b.fr) d.rect('BARRALES',b.cx-15,b.y-15,30,30,s); else { d.rect('BARRALES',b.x+2,b.y-15,b.L,30,{...s,rx:6}); d.rect('BARRALES',b.x,b.y-24,8,48,{...s,fi:'#727b84'}); d.rect('BARRALES',b.x+b.L-4,b.y-24,8,48,{...s,fi:'#727b84'}); } });
    if(o.sel){ const f=buscar(P,o.sel); if(f&&f.i.tipo==='barral'){ const C=cs.find(c=>c.c===f.c); if(C) d.rect('_',C.x+4,C.y0+f.i.y,C.w-8,f.i.h,{st:'#ff7a18',sw:lw*2.5,da:[ts*.4,ts*.25],cl:'np'}); } }
    if(P.bau.hay&&P.bau.struct==='comunicada'&&P.bau.cierre==='abierta'){ d.line('TEXTO',M.e,M.yBau,M.W-M.e,M.yBau,{st:'#8a5a00',sw:lw*1.4,da:[ts*.6,ts*.3]}); d.text('TEXTO',M.W/2,M.yBau+ts*.35,'Baulera comunicada',ts*.8,{fi:'#8a5a00',halo:true}); }
    /* puertas cerradas, en línea de trazos */
    if(o.puertas) juegos(P,M).forEach(j=>j.hojas.forEach(q=>{ d.rect('PUERTAS',q.x,j.y0,q.w,j.y1-j.y0,{st:'#8a2be2',sw:lw*1.6,da:[ts*.7,ts*.35],cl:'np'}); if(j.tipo==='bisagra'){ const iz=q.lado==='I', a=iz?q.x:q.x+q.w, b=iz?q.x+q.w:q.x, m=(j.y0+j.y1)/2, k={st:'#8a2be2',sw:lw,da:[ts*.3,ts*.3],cl:'np'}; d.line('PUERTAS',b,j.y0,a,m,k); d.line('PUERTAS',b,j.y1,a,m,k); } }));
    if(o.cotas){ const c=(a,b,q,p)=>d.cota('COTAS',a,b,q,ts,p);
      const inf=cs.filter(C=>C.z.id==='inf'), bau=cs.filter(C=>C.z.id==='bau');
      inf.forEach(C=>c(C.x,C.x+C.w,-g-ts*1.3,{ref:-g})); c(0,M.W,-g-ts*3,{ref:-g}); c(xl,xr,-g-ts*4.7,{ref:-g,tx:'Hueco al frente '+fmt(h.an[0])});
      if(bau.length>1) bau.forEach(C=>c(C.x,C.x+C.w,aM+g+ts*.8,{ref:aM+g}));
      const vx=Math.min(xl,xlt)-g; if(M.yPiso>1) c(0,M.yPiso,vx-ts*1.2,{v:1,ref:vx}); M.zonas.forEach(z=>c(z.y0,z.y1,vx-ts*1.2,{v:1,ref:vx})); c(0,aL,vx-ts*3.2,{v:1,ref:vx}); if(aL!==aR) c(0,aR,Math.max(xr,xrt)+g+ts*1.4,{v:1,ref:xr+g});
      cs.forEach(C=>{ const q=C.x+C.w-ts*.75, its=C.c.items.slice().sort((a,b)=>a.y-b.y); let y=0; const L=(a,b)=>{ if(b-a>.5) c(C.y0+a,C.y0+b,q,{v:1}); }; its.forEach(i=>{ L(y,i.y); if(i.tipo==='cajonera'){ T.filter(t=>t.item===i.id&&t.k==='FC').forEach(t=>L(t.y-2-C.y0,t.y+t.sy+2-C.y0)); } else if(i.tipo!=='fijo') L(i.y,i.y+i.h); y=i.y+i.h; }); if(its.length||C.n>1||C.z.id==='bau') L(y,C.H); }); }
    const m=o.cotas?ts*4.6:ts; d.caja=[Math.min(xl,xlt)-g-m,-g-(o.cotas?ts*6:ts),Math.max(xr,xrt)+g+ts*(o.cotas&&aL!==aR?2:1),aM+g+ts*(o.cotas?2.2:1)]; return d;
  },
  /* planta: corte horizontal del interior; z hacia abajo de la hoja = frente */
  planta(P,o={}){
    const M=med(P), T=armar(P,M), d=new Dib(), ts=o.ts||30, h=P.hueco, lw=ts*.05, g=Math.max(80,ts*2), pr=h.prof, Y=z=>-z, js=juegos(P,M).filter(j=>j.id==='p'), st=o.st||{p:{},c:{}};
    const zf=k=>pr-h.pf[k], lx=[2,1,0].map((k,i)=>[-(h.an[k]-M.W)/2,i?pr*i/2:zf(0)]), rx=[2,1,0].map((k,i)=>[M.W+(h.an[k]-M.W)/2,i?pr*i/2:zf(2)]), ga=g+M.descP;
    d.poly('PARED',[[lx[2][0]-g,Y(pr)],...lx.slice().reverse().map(p=>[p[0],Y(p[1])]),[M.W/2,Y(zf(1))],...rx.map(p=>[p[0],Y(p[1])]),[rx[2][0]+g,Y(pr)],[rx[2][0]+g,ga],[lx[2][0]-g,ga]],{fi:'#e4e7ea',st:'#444',sw:lw*2});
    const R=(t,p)=>d.rect(p.c||'ESTRUCTURA',t.x,Y(t.z+t.sz),t.sx,t.sz,p), inf=T.filter(t=>(t.zona||'inf')==='inf'&&!t.esPuerta);
    const B=T.find(t=>t.k==='B'&&t.paso==='base'); if(B) R(B,{fi:o.tex?'url(#t-est-x)':'#fbfbfb',st:'#999',sw:lw*.6});
    T.filter(t=>t.k==='F'&&t.zona==='inf').forEach(t=>R(t,{c:'FONDO',fi:'#c9b79c',st:'#777',sw:lw*.6}));
    columnas(P,M).filter(C=>C.z.id==='inf').forEach(C=>{ const e=inf.find(t=>t.col===C.c.id&&(t.k==='E'||t.k==='TC')); if(e) R(e,{c:'ESTANTES',fi:o.tex?'url(#t-est-x)':'#f1ede4',st:'#777',sw:lw}); });
    [...new Set(T.filter(t=>t.mov&&(t.zona==='inf')).map(t=>t.item))].forEach(id=>{ T.filter(t=>t.item===id&&(t.k==='FC'||t.k==='FB')).slice(0,1).forEach(t=>R(t,{c:'CAJONES',fi:o.tex?'url(#t-fr-x)':'#dfe6ee',st:'#333',sw:lw})); });
    T.filter(t=>(t.k==='L'&&t.y<10)||(t.k==='D'&&t.zona==='inf')).forEach(t=>R(t,{fi:o.tex?'url(#t-est-y)':'#cfc6b6',st:'#222',sw:lw*1.6}));
    barrales(P,M).filter(b=>b.C.z.id==='inf').forEach(b=>b.fr?d.rect('BARRALES',b.cx-8,Y(b.z+b.L),16,b.L,{fi:'#aeb6bd',st:'#4d565e',sw:lw}):d.rect('BARRALES',b.x+2,Y(b.z+8),b.L,16,{fi:'#aeb6bd',st:'#4d565e',sw:lw}));
    js.forEach(j=>j.hojas.forEach(q=>{ const c=hojaPlanta(j,q,0,P); d.poly('PUERTAS',c.map(p=>[p[0],Y(p[1])]),{fi:o.tex?'#ead9f7':'#fff',st:'#7a1fd0',sw:lw*1.4}); if(j.tipo==='bisagra'){ const c1=hojaPlanta(j,q,1,P); d.poly('PUERTAS',c1.map(p=>[p[0],Y(p[1])]),{st:'#7a1fd0',sw:lw,da:[ts*.4,ts*.25]}); const pts=[]; for(let i=0;i<=16;i++) pts.push(hojaPlanta(j,q,i/16,P)[1]); d.poly('PUERTAS',pts.map(p=>[p[0],Y(p[1])]),{cer:false,st:'#7a1fd0',sw:lw*.8,da:[ts*.2,ts*.2]}); } }));
    let yb=-pr-ts*2; if(js.some(j=>j.tipo==='bisagra')) yb=Y(Math.max(...js.flatMap(j=>j.hojas.flatMap(q=>[0,.5,.8,1].flatMap(a=>hojaPlanta(j,q,a,P).map(p=>p[1]))))))-ts*1.4;
    if(o.cotas!==false){ [2,1,0].forEach((k,i)=>{ const z=pr*i/2+(i===0?ts*2.2:i===2?-ts*1.2:0); d.cota('COTAS',lx[i][0],rx[i][0],Y(z),ts,{col:'#a33d00',tx:['Fondo ','Medio ','Frente '][i]+fmt(h.an[k])}); });
      columnas(P,M).filter(C=>C.z.id==='inf').forEach(C=>d.cota('COTAS',C.x,C.x+C.w,yb,ts)); d.cota('COTAS',Y(M.z1),Y(M.z0),lx[2][0]-g-ts*1.2,ts,{v:1}); d.cota('COTAS',Y(pr),Y(zf(0)),lx[2][0]-g-ts*3,ts,{v:1,col:'#a33d00'}); d.cota('COTAS',Y(pr),Y(zf(1)),M.W/2+ts*4.5,ts,{v:1,col:'#a33d00'}); d.cota('COTAS',Y(pr),Y(zf(2)),rx[2][0]+g+ts*1.4,ts,{v:1,col:'#a33d00'}); }
    d.caja=[lx[2][0]-g-ts*4.4,yb-ts*1.4,rx[2][0]+g+ts*2,ga+ts]; return d;
  },
  /* corte lateral por una columna */
  lateral(P,o={}){
    const M=med(P), T=armar(P,M), d=new Dib(), ts=o.ts||30, h=P.hueco, lw=ts*.05, g=Math.max(80,ts*2), cs=columnas(P,M), C0=cs.find(c=>c.c.id===o.col)||cs[0], xc=C0.x+C0.w/2, en=t=>t.x<=xc&&t.x+t.sx>=xc;
    d.rect('PARED',-g,-g,h.prof+g,g,{fi:'#e4e7ea'}).rect('PARED',-g,h.alto,h.prof+g,g,{fi:'#e4e7ea'}).rect('PARED',-g,0,g,h.alto,{fi:'#e4e7ea'}); d.line('PARED',0,0,0,h.alto,{st:'#444',sw:lw*2}).line('PARED',0,0,h.prof,0,{st:'#444',sw:lw*2}).line('PARED',0,h.alto,h.prof,h.alto,{st:'#444',sw:lw*2});
    if(M.losa) d.rect('PARED',0,M.losa[0],h.prof,M.losa[1]-M.losa[0],{fi:'#e4e7ea',st:'#444',sw:lw*1.5});
    M.cajas.forEach(c=>d.rect('ESTRUCTURA',M.z0,c.y0,M.D,c.y1-c.y0,{fi:o.tex?'#f1ece2':'#fafafa',st:'#888',sw:lw}));
    const col=t=>t.k==='FC'||t.k==='FB'?(o.tex?'url(#t-fr-y)':'#dfe6ee'):t.mat==='fon'||t.mat==='fon3'?'#c9b79c':o.tex?'url(#t-est-x)':'#cfc6b6';
    T.filter(t=>!t.esPuerta&&(en(t)&&!['L','D'].includes(t.k)||t.k==='CL'&&t.col===C0.c.id&&t.x>xc)).sort((a,b)=>(a.k==='CL'?0:1)-(b.k==='CL'?0:1)).forEach(t=>d.rect(t.mov?'CAJONES':t.k==='E'||t.k==='TC'?'ESTANTES':'ESTRUCTURA',t.z,t.y,t.sz,t.sy,{fi:t.k==='CL'?'#ece6da':col(t),st:'#333',sw:lw,id:t.item}));
    T.filter(t=>t.k==='FC'&&en(t)).forEach(t=>{ const p=TIRAD[P.caj.tirador].pr; if(p) d.rect('CAJONES',t.z+t.sz,t.y+t.sy/2-5,p,10,{fi:'#6c747c',st:'#30363c',sw:lw*.6}); });
    barrales(P,M).filter(b=>b.x<=xc&&b.C.x+b.C.w>=xc).forEach(b=>b.fr?d.rect('BARRALES',b.z,b.y-8,b.L,16,{fi:'#aeb6bd',st:'#4d565e',sw:lw}):d.circ('BARRALES',b.z,b.y,15,{fi:'#aeb6bd',st:'#4d565e',sw:lw*1.5}));
    juegos(P,M).forEach(j=>{ const q=j.hojas.find(q=>q.x<=xc&&q.x+q.w>=xc); if(q) d.rect('PUERTAS',q.z,j.y0,j.gr,j.y1-j.y0,{fi:o.tex?'#ead9f7':'#fff',st:'#7a1fd0',sw:lw*1.4}); });
    if(o.cotas!==false){ d.cota('COTAS',M.z0,M.z1,-g-ts*1.2,ts,{ref:-g}); d.cota('COTAS',0,h.prof,-g-ts*2.9,ts,{ref:-g}); d.cota('COTAS',0,h.alto,-g-ts*2.8,ts,{v:1,ref:-g}); M.zonas.forEach(z=>d.cota('COTAS',z.y0,z.y1,-g-ts*1.1,ts,{v:1,ref:-g}));
      cs.filter(c=>c.x<=xc&&c.x+c.w>=xc).forEach(C=>C.c.items.forEach(i=>{ const y=C.y0+i.y+(i.tipo==='barral'?i.h-45:i.h), q=h.prof+ts*.8; d.line('COTAS',h.prof,y,q-ts*.2,y,{st:'#0a58c2',sw:ts*.05}); d.text('COTAS',q,y-ts*.35,'+'+fmt(y),ts*.9,{an:'s',fi:'#0a58c2',bold:true}); })); }
    d.caja=[-g-ts*4,-g-ts*4.2,h.prof+ts*4.5,h.alto+g+ts]; return d;
  },
  /* una placa con sus piezas */
  placa(g,q,o={}){ const d=new Dib(), ts=o.ts||38, lw=ts*.05; d.rect('PLACA',0,0,g.L,g.A,{fi:o.color===false?'#fff':'#efeae0',st:'#222',sw:lw*2}); if(g.r) d.rect('PLACA',g.r,g.r,g.L-2*g.r,g.A-2*g.r,{st:'#999',sw:lw*.7,da:[ts*.4,ts*.3]});
    q.ret.forEach(f=>{ d.rect('RETAZO',f.x,f.y,f.w,f.h,{fi:'#f7f5f0',st:'#aaa',sw:lw*.6,da:[ts*.3,ts*.3]}); if(f.w>ts*6&&f.h>ts*2) d.text('RETAZO',f.x+f.w/2,f.y+f.h/2-ts*.3,'Retazo '+fmt(f.w)+' × '+fmt(f.h),ts*.72,{fi:'#777'}); });
    q.pz.forEach(z=>{ const p=z.p, sel=o.sel===p.cod; d.rect('PIEZAS',z.x,z.y,z.w,z.h,{fi:sel?'#ffd9b8':'#fff',st:sel?'#ff7a18':'#222',sw:lw*(sel?2.5:1.2),id:'pz:'+p.cod});
      /* cantos: los lados largos son los de cL */
      const k={st:'#d02020',sw:ts*.13}, m=ts*.16, lar=[[z.x+m,z.y+m,z.x+z.w-m,z.y+m],[z.x+m,z.y+z.h-m,z.x+z.w-m,z.y+z.h-m]], anc=[[z.x+m,z.y+m,z.x+m,z.y+z.h-m],[z.x+z.w-m,z.y+m,z.x+z.w-m,z.y+z.h-m]], A=z.g?anc:lar, B=z.g?lar:anc; A.slice(0,p.cl).concat(B.slice(0,p.ca)).forEach(l=>d.line('CANTOS',...l,k));
      const v=z.h>z.w*1.15, a=v?z.h:z.w, b=v?z.w:z.h, tx=p.cod, me=fmt(z.w,1)+' × '+fmt(z.h,1), cx=z.x+z.w/2, cy=z.y+z.h/2, g0=v?90:0, k2=(dx,s,t,bo)=>v?d.text('TEXTO',cx-dx,cy,s,t,{ang:90,bold:bo,fi:'#111'}):d.text('TEXTO',cx,cy+dx,s,t,{bold:bo,fi:'#111'});
      const t1=Math.min(ts,b*.38,a/(tx.length*.7)), t2=Math.min(ts*.8,b*.3,a/(me.length*.56)); if(b>ts*2.1){ k2(t1*.12,tx,t1,true); k2(-t2*1.05,me,t2); } else { const s=tx+'  '+me, t=Math.min(ts*.8,b*.72,a/(s.length*.58)); k2(-t*.35,s,t,true); } });
    d.cota('COTAS',0,g.L,-ts*1.4,ts,{ref:0}); d.cota('COTAS',0,g.A,-ts*1.2,ts,{v:1,ref:0}); if(g.veta){ d.line('TEXTO',g.L*.42,g.A+ts*.8,g.L*.58,g.A+ts*.8,{st:'#8a5a00',sw:lw*1.5}); d.text('TEXTO',g.L*.59,g.A+ts*.5,'sentido de la veta',ts*.75,{an:'s',fi:'#8a5a00'}); } d.caja=[-ts*2.6,-ts*2.8,g.L+ts*.6,g.A+ts*(g.veta?1.8:.6)]; return d; }
};
