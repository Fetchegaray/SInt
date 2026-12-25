"use strict";
/* =====================================================================
   EDITOR 2D — arrastrar, soltar, estirar y medir sobre la vista de frente.
   ===================================================================== */
const Ed={svg:null,z:.25,ox:0,oy:0,med:[],m1:null,cur:null,arr:null,ps:new Map(),
  iniciar(svg){ this.svg=svg; const s=svg; s.addEventListener('pointerdown',e=>this.baja(e)); s.addEventListener('pointermove',e=>this.mueve(e)); ['pointerup','pointercancel'].forEach(k=>s.addEventListener(k,e=>this.sube(e))); s.addEventListener('pointerleave',()=>{ if(App.medir&&this.cur){ this.cur=null; this.pintar(); } }); s.addEventListener('contextmenu',e=>e.preventDefault());
    s.addEventListener('wheel',e=>{ e.preventDefault(); this.zoom(Math.exp(-e.deltaY*.0012),e); },{passive:false}); new ResizeObserver(()=>{ if(!s.clientWidth) return; if(!this.ya||this.w!==s.clientWidth||this.h!==s.clientHeight){ this.w=s.clientWidth; this.h=s.clientHeight; this.ajustar(); } }).observe(s); },
  opc(){ return {ts:lim(12.5/this.z,14,90),lw:1/this.z,tex:true,cotas:App.cotas,ropa:App.ropa,sel:App.sel,puertas:App.verPta,col:App.colLat}; },
  dib(){ const o=this.opc(); return App.vista==='planta'?Vista.planta(App.P,o):App.vista==='lateral'?Vista.lateral(App.P,o):Vista.frente(App.P,o); },
  ajustar(){ const s=this.svg; if(!s||!s.clientWidth||App.vista==='3d') return; this.ya=1; for(let i=0;i<5;i++){ const c=this.dib().caja, W=c[2]-c[0], H=c[3]-c[1]; this.z=lim(Math.min((s.clientWidth-16)/W,(s.clientHeight-16)/H),.03,4); this.ox=s.clientWidth/2-(c[0]+c[2])/2*this.z; this.oy=s.clientHeight/2+(c[1]+c[3])/2*this.z; } this.pintar(); },
  zoom(k,e){ const r=this.svg.getBoundingClientRect(), x=e?e.clientX-r.left:r.width/2, y=e?e.clientY-r.top:r.height/2, z=lim(this.z*k,.03,6); this.ox=x-(x-this.ox)*z/this.z; this.oy=y-(y-this.oy)*z/this.z; this.z=z; this.pintar(); },
  mm(e){ const r=this.svg.getBoundingClientRect(); return [(e.clientX-r.left-this.ox)/this.z,-(e.clientY-r.top-this.oy)/this.z]; },
  pintar(){ if(!this.svg||App.vista==='3d') return; const d=this.dib(), z=this.z, ex=new Dib(), f=App.vista==='frente'&&App.sel?buscar(App.P,App.sel):null;
    if(f&&['barral','cajon','cajonera'].includes(f.i.tipo)&&!App.medir){ const C=columnas(App.P,med(App.P)).find(c=>c.c===f.c); if(C) [['sup',C.y0+f.i.y+f.i.h],['inf',C.y0+f.i.y]].forEach(([k,y])=>ex.rect('_',C.x+C.w/2-22/z,y-5/z,44/z,10/z,{fi:'#ff7a18',st:'#fff',sw:1.5/z,rx:5/z,id:'asa:'+k,cl:'asa'})); }
    if(this.pre){ const p=this.pre; ex.rect('_',p.x,p.y,p.w,p.h,{fi:p.ok?'rgba(255,122,24,.35)':'rgba(220,40,40,.35)',st:p.ok?'#ff7a18':'#d02020',sw:2/z,cl:'np'}); }
    const ml=(a,b,viva)=>{ const L=Math.hypot(a[0]-b[0],a[1]-b[1]), k={st:'#d9480f',sw:2/z,cl:'np'}; ex.line('_',...a,...b,k); [a,b].forEach(p=>ex.circ('_',...p,4/z,{fi:'#d9480f',cl:'np'})); if(L>1) ex.text('_',(a[0]+b[0])/2,(a[1]+b[1])/2+8/z,fmt(L)+' mm',15/z,{fi:'#b53a08',bold:true,halo:true}); const dx=Math.abs(a[0]-b[0]), dy=Math.abs(a[1]-b[1]); if(dx>2&&dy>2) ex.text('_',(a[0]+b[0])/2,(a[1]+b[1])/2-14/z,'horizontal '+fmt(dx)+' · vertical '+fmt(dy),11.5/z,{fi:'#b53a08',halo:true}); };
    this.med.filter(m=>m.v===App.vista).forEach(m=>ml(m.a,m.b)); if(App.medir&&this.cur){ if(this.m1) ml(this.m1,this.cur.p,1); ex.circ('_',...this.cur.p,(this.cur.im?7:4)/z,{st:'#d9480f',sw:2/z,fi:this.cur.im?'rgba(217,72,15,.25)':'none',cl:'np'}); }
    this.svg.innerHTML=(this.defs||(this.defs=patrones(App.P)+'<defs><linearGradient id="sombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>'))+`<g transform="translate(${r2(this.ox)} ${r2(this.oy)}) scale(${z})">${d.s.map(svgForma).join('')}${ex.s.map(svgForma).join('')}</g>`; },
  refrescar(){ this.defs=null; this.pintar(); },
  /* vértices para enganchar la medición */
  vert(){ const P=App.P, M=med(P), T=armar(P,M).filter(t=>!t.esPuerta), v=[], h=P.hueco, R=(x,y,w,q)=>v.push([x,y],[x+w,y],[x,y+q],[x+w,y+q]); if(App.vista==='frente'){ T.filter(t=>!['CL','CF','CB','BD','S'].includes(t.k)).forEach(t=>R(t.x,t.y,t.sx,t.sy)); { const w=(h.an[0]-M.W)/2; v.push([-w,0],[M.W+w,0],[-w,h.al[0]],[M.W+w,h.al[1]]); } if(App.verPta) juegos(P,M).forEach(j=>j.hojas.forEach(q=>R(q.x,j.y0,q.w,j.y1-j.y0))); barrales(P,M).forEach(b=>v.push([b.cx,b.y],[b.x,b.y],[b.x+b.L+4,b.y])); }
    else if(App.vista==='planta'){ T.filter(t=>!t.mov&&t.y<med(P).zonas[0].y1).forEach(t=>R(t.x,-t.z-t.sz,t.sx,t.sz)); juegos(P,M).forEach(j=>j.hojas.forEach(q=>[0,1].forEach(a=>hojaPlanta(j,q,a,P).forEach(p=>v.push([p[0],-p[1]]))))); [0,1,2].forEach(i=>{ const w=(h.an[2-i]-M.W)/2, z=k=>i?-h.prof*i/2:h.pf[k]-h.prof; v.push([-w,z(0)],[M.W+w,z(2)]); }); v.push([M.W/2,h.pf[1]-h.prof]); }
    else { T.forEach(t=>R(t.z,t.y,t.sz,t.sy)); v.push([0,0],[h.prof,0],[0,h.alto],[h.prof,h.alto]); juegos(P,M).forEach(j=>j.hojas.forEach(q=>R(q.z,j.y0,j.gr,j.y1-j.y0))); } return v; },
  iman(p,e){ let m=null; this.vert().forEach(v=>{ const d=Math.hypot(v[0]-p[0],v[1]-p[1])*this.z; if(d<13&&(!m||d<m.d)) m={d,v}; }); if(m) return {p:m.v,im:true}; if(e&&e.shiftKey&&this.m1){ const a=this.m1; return {p:Math.abs(p[0]-a[0])>Math.abs(p[1]-a[1])?[p[0],a[1]]:[a[0],p[1]]}; } return {p}; },
  columnaEn(p,M=med(App.P)){ const cs=columnas(App.P,M); return cs.filter(c=>p[1]>=c.y0-60&&p[1]<=c.y1+60&&p[0]>=c.x-M.e&&p[0]<=c.x+c.w+M.e).sort((a,b)=>Math.abs(p[0]-a.x-a.w/2)-Math.abs(p[0]-b.x-b.w/2))[0]||null; },
  /* altura redonda, o a la par de un estante vecino */
  ajY(y,h,C,e){ if(e&&e.shiftKey) return Math.round(y); const o=columnas(App.P,med(App.P)).filter(c=>c.z===C.z||c.z.id===C.z.id).filter(c=>c.c!==C.c).flatMap(c=>c.c.items.flatMap(i=>[i.y,i.y+i.h-h])); let m=null; o.forEach(q=>{ const d=Math.abs(q-y)*this.z; if(d<9&&(!m||d<m.d)) m={d,q}; }); return m?m.q:Math.round(y/10)*10; },
  ajX(x,e){ if(e&&e.shiftKey) return Math.round(x); const M=med(App.P), c=[(M.W-M.e)/2]; juegos(App.P,M).forEach(j=>j.hojas.forEach((h,i)=>{ if(i) c.push(h.x+(j.tipo==='corrediza'?j.sol/2:-2)-M.e/2); })); const q=c.find(v=>Math.abs(v-x)*this.z<9); return Math.round(q??Math.round(x/5)*5); },
  baja(e){ this.ps.set(e.pointerId,[e.clientX,e.clientY]); this.svg.setPointerCapture(e.pointerId); if(this.ps.size===2){ this.cancelar(); this.arr={t:'dos'}; return; } const p=this.mm(e), id=e.target.closest&&e.target.closest('[data-id]')?.dataset.id;
    if(e.button===1||e.button===2){ this.arr={t:'pan',x:e.clientX,y:e.clientY}; return; }
    if(App.medir){ this.arr={t:'med',x:e.clientX,y:e.clientY}; this.cur=this.iman(p,e); this.pintar(); return; }
    if(App.poner&&App.vista==='frente'){ this.arr={t:'poner'}; this.previa(App.poner,p,e); return; }
    if(App.vista!=='frente'||!id){ this.arr={t:'pan',x:e.clientX,y:e.clientY,tap:true}; return; }
    if(id.startsWith('asa:')){ const f=buscar(App.P,App.sel); this.arr={t:'asa',k:id.slice(4),id:App.sel,y:p[1],y0:f.i.y,h0:f.i.h,snap:JSON.stringify(App.P)}; return; }
    if(id.startsWith('div:')){ const [,z,n]=id.split(':'), M=med(App.P), C=columnas(App.P,M).find(c=>c.z.id===z&&c.i===+n); App.elegir(id); this.arr={t:'div',z,n:+n,dx:p[0]-(C.x+C.w),snap:JSON.stringify(App.P)}; return; }
    if(id.startsWith('col:')){ this.arr={t:'pan',x:e.clientX,y:e.clientY,col:id.slice(4)}; return; }
    const f=buscar(App.P,id); if(!f) return; App.elegir(id); const C=columnas(App.P,med(App.P)).find(c=>c.c===f.c); this.arr={t:'item',id,dy:p[1]-(C.y0+f.i.y),x:e.clientX,y:e.clientY,snap:JSON.stringify(App.P)}; },
  mueve(e){ const a=this.arr, ant=this.ps.get(e.pointerId); if(ant) this.ps.set(e.pointerId,[e.clientX,e.clientY]); const p=this.mm(e);
    if(App.medir&&(!a||a.t==='med')){ this.cur=this.iman(p,e); this.pintar(); return; } if(!a){ if(App.poner&&App.vista==='frente'&&e.pointerType==='mouse') this.previa(App.poner,p,e); return; }
    if(a.t==='dos'){ const q=[...this.ps.values()]; if(q.length<2) return; const d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]), cx=(q[0][0]+q[1][0])/2, cy=(q[0][1]+q[1][1])/2; if(a.d){ this.ox+=cx-a.cx; this.oy+=cy-a.cy; this.zoom(d/a.d,{clientX:cx,clientY:cy}); } a.d=d; a.cx=cx; a.cy=cy; return; }
    if(a.t==='pan'){ const dx=e.clientX-a.x, dy=e.clientY-a.y; if(!a.m&&Math.hypot(dx,dy)<5) return; a.m=1; a.x=e.clientX; a.y=e.clientY; this.ox+=dx; this.oy+=dy; this.pintar(); return; }
    if(a.t==='poner'){ this.previa(App.poner,p,e); return; }
    const P=App.P, M=med(P);
    if(a.t==='item'){ if(!a.m&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<4) return; a.m=1; const f=buscar(P,a.id), C=this.columnaEn([p[0],p[1]],M); if(!C) return; const y=this.ajY(p[1]-a.dy-C.y0,f.i.h,C,e), q=ubicar(C.c,f.i,y,C.H); if(q===null) return; if(C.c!==f.c){ f.c.items=f.c.items.filter(i=>i!==f.i); C.c.items.push(f.i); } f.i.y=q; }
    if(a.t==='asa'){ a.m=1; const f=buscar(P,a.id), C=columnas(P,M).find(c=>c.c===f.c), i=f.i, hu=huecos(f.c,C.H,i.id).find(h=>a.y0>=h[0]-1&&a.y0+a.h0<=h[1]+1), mn=i.tipo==='barral'?300:i.tipo==='cajon'?90:i.n*90+M.e, dy=Math.round((p[1]-a.y)/10)*10; if(!hu) return; if(a.k==='sup') i.h=Math.round(lim(a.h0+dy,mn,hu[1]-a.y0)); else { const y=Math.round(lim(a.y0+dy,hu[0],a.y0+a.h0-mn)); i.h=a.y0+a.h0-y; i.y=y; } }
    if(a.t==='div'){ a.m=1; const cs=columnas(P,M).filter(c=>c.z.id===a.z), A=cs[a.n], B=cs[a.n+1], x=this.ajX(p[0]-a.dx,e), t=A.w+B.w; A.c.w=lim(x-A.x,150,t-150); B.c.w=t-A.c.w; }
    this.pintar(); App.enVivo(); },
  sube(e){ this.ps.delete(e.pointerId); const a=this.arr; if(!a) return; if(a.t==='dos'){ if(!this.ps.size) this.arr=null; return; } this.arr=null; if(e.type==='pointercancel'){ this.cancelar(a); return; }
    if(a.t==='med'){ const c=this.cur||this.iman(this.mm(e),e); if(!this.m1) this.m1=c.p; else { this.med.push({v:App.vista,a:this.m1,b:c.p}); this.m1=null; } if(e.pointerType!=='mouse') this.cur=null; this.pintar(); return; }
    if(a.t==='poner'){ const t=App.poner; App.armar(null); this.soltar(t,this.mm(e),e); return; }
    if(a.t==='pan'){ if(!a.m) App.elegir(a.col||null); return; }
    if(a.m&&a.snap){ App.asentar(a.snap); } },
  cancelar(a=this.arr){ if(a&&a.snap){ App.P=JSON.parse(a.snap); } this.arr=null; this.pre=null; this.pintar(); },
  /* lo que se agregaría en ese punto */
  propuesta(t,p,e){ const P=App.P, M=med(P), C=this.columnaEn(p,M); if(!C) return null; if(t==='division'){ const x=this.ajX(p[0]-M.e/2,e), ok=x-C.x>=150&&C.x+C.w-x-M.e>=150; return {C,x,ok,pre:{x,y:C.y0,w:M.e,h:C.H,ok}}; }
    let i={id:nid(),tipo:t,y:0,h:TIPOS[t].alto(P),...(t==='cajonera'?{n:4}:t==='barral'?{uso:'camisas',sentido:M.D<530?'frontal':'largo'}:{})}; const yp=p[1]-C.y0-(t==='barral'?i.h-45:i.h/2); let y=ubicar(C.c,i,this.ajY(yp,i.h,C,e),C.H); if(y===null&&(t==='barral'||t==='cajonera'||t==='cajon')){ const q=p[1]-C.y0, h=huecos(C.c,C.H).find(h=>q>=h[0]&&q<=h[1])||huecos(C.c,C.H).sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0], l=h?Math.floor(h[1]-h[0]):0; if(t==='barral'&&l>=300) i.h=l; else if(t==='cajonera'&&l>=200){ i.n=Math.min(4,Math.max(1,Math.floor((l-M.e)/170))); i.h=l; } else if(t==='cajon'&&l>=90) i.h=l; y=ubicar(C.c,i,yp,C.H); }
    if(y===null) return {C,ok:false,pre:{x:C.x,y:C.y0,w:C.w,h:C.H,ok:false}}; i.y=y; return {C,i,ok:true,pre:{x:C.x,y:C.y0+y,w:C.w,h:i.h,ok:true}}; },
  previa(t,p,e){ const q=this.propuesta(t,p,e); this.pre=q&&q.pre; this.pintar(); },
  soltar(t,p,e){ const q=this.propuesta(t,p,e); this.pre=null; if(!q){ this.pintar(); return; } if(!q.ok){ this.pintar(); App.aviso(t==='division'?'La división tiene que dejar al menos 150 mm de cada lado.':'No hay lugar en esta columna para '+TIPOS[t].n.toLowerCase()+'. Probá en otra o corré lo que ya está.'); return; }
    if(t==='division'){ App.cambio(P=>{ const M=med(P), Z=P.zonas[q.C.z.id], c=Z.cols[q.C.i], w=c.w, w1=q.x-q.C.x, n={id:nid(),w:w-w1-M.e,items:c.items.filter(i=>i.tipo!=='cajonera'&&i.tipo!=='cajon'&&i.tipo!=='corredera').map(i=>({...i,id:nid()}))}; c.w=w1; Z.cols.splice(q.C.i+1,0,n); }); App.elegir('div:'+q.C.z.id+':'+q.C.i); }
    else { App.cambio(P=>P.zonas[q.C.z.id].cols[q.C.i].items.push(q.i)); App.elegir(q.i.id); } }
};
