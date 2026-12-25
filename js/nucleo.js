"use strict";
/* =====================================================================
   NÚCLEO — materiales, modelo del placard, tableros, avisos y herrajes.
   Medidas en mm. Ejes: x a lo ancho, y altura, z del fondo (0) al frente.
   De armar() sale todo: el 2D, el 3D, la hoja de corte y el instructivo.
   ===================================================================== */
const APP_VERSION='1.1.0';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,d=0)=>{ const n=parseFloat(String(v).replace(',','.')); return Number.isFinite(n)?n:d; };
const lim=(v,a,b)=>Math.min(Math.max(v,a),b);
const suma=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0);
const fmt=(v,d=0)=>Number(v).toLocaleString('es-AR',{minimumFractionDigits:0,maximumFractionDigits:d,useGrouping:false});
const nid=()=>'i'+Math.random().toString(36).slice(2,9);
const copia=o=>JSON.parse(JSON.stringify(o));
const hoy=()=>{ const d=new Date(); return [d.getDate(),d.getMonth()+1].map(x=>String(x).padStart(2,'0')).join('/')+'/'+d.getFullYear(); };

/* ---------- materiales ----------
   E: módulo de elasticidad aproximado en MPa, para estimar la flecha.
   dens: kg/m³. placas: medidas habituales, siempre editables. */
const L_=(id,n,c)=>({id,n,c}), V_=(id,n,c,c2,f)=>({id,n,c,c2,v:f||1});
const MAT={
  melamina:{n:'Melamina (aglomerado)',E:1600,dens:680,esp:[15,18,25],placas:[[2750,1830],[2600,1830],[2820,1830]],canto:1,dis:[
    L_('blanco','Blanco','#f4f3ef'),L_('almendra','Almendra','#e9dfca'),L_('lino','Lino','#d9d0c1'),L_('gris-claro','Gris claro','#c9cbcb'),L_('gris-ceniza','Gris ceniza','#a5a6a4'),L_('gris-grafito','Gris grafito','#4d5154'),L_('negro','Negro','#232425'),L_('azul','Azul profundo','#2f4358'),L_('verde','Verde salvia','#8c9a84'),L_('terracota','Terracota','#a9624a'),
    V_('roble-natural','Roble natural','#cfa877','#a97f4f'),V_('roble-claro','Roble claro','#dcc5a1','#bfa27a'),V_('roble-moro','Roble moro','#6b4a35','#4a3122'),V_('nogal-brianza','Nogal','#8a5e3d','#5f3d26',1.3),V_('wengue','Wengué','#43322a','#2a1e19',.8),V_('haya','Haya','#dfb98a','#c99c69',.6),V_('cedro','Cedro','#b0704a','#8c5233'),V_('paraiso','Paraíso','#c08a5c','#99633b',1.4),V_('teka','Teka ártico','#b9a58d','#8f7b64'),V_('olmo','Olmo','#a78f76','#7a644e',1.3),V_('pino','Pino','#ecd2a2','#d3ab6c',1.2)]},
  madera:{n:'Madera maciza (tablero alistonado)',E:8500,dens:520,esp:[18,20,22,25],placas:[[2440,1220],[2000,1000],[2750,1220]],canto:0,dis:[
    V_('m-pino','Pino','#ecd09c','#cf9f5b',1.4),V_('m-eucalipto','Eucalipto grandis','#d9a88a','#b67d5d'),V_('m-paraiso','Paraíso','#c48c5a','#955c33',1.4),V_('m-cedro','Cedro','#b26a42','#83452a'),V_('m-guatambu','Guatambú','#ead9ac','#d2ba7d',.6),V_('m-lenga','Lenga','#d3a27e','#b17a55',.7),V_('m-petiribi','Petiribí','#a77a4b','#76502c',1.3),V_('m-roble','Roble','#c9a06c','#98703f',1.2),V_('m-kiri','Kiri','#e4d3b5','#c4ab82',1.2)]},
  enchapado:{n:'MDF enchapado en madera',E:2300,dens:740,esp:[15,18],placas:[[2600,1830],[2750,1830]],canto:1,dis:[
    V_('e-guatambu','Guatambú','#ead9ac','#d2ba7d',.6),V_('e-paraiso','Paraíso','#c48c5a','#955c33',1.4),V_('e-cedro','Cedro','#b26a42','#83452a'),V_('e-petiribi','Petiribí','#a77a4b','#76502c',1.3),V_('e-roble','Roble','#c9a06c','#98703f',1.2),V_('e-nogal','Nogal','#7d5434','#53341e',1.3),V_('e-haya','Haya','#dfb98a','#c99c69',.6)]},
  mdf:{n:'MDF para pintar (fibrofácil)',E:2300,dens:740,esp:[15,18,25],placas:[[2600,1830],[2750,1830]],canto:0,dis:[L_('d-crudo','MDF crudo','#c3a27c'),L_('d-blanco','Pintado blanco','#f5f4f1'),L_('d-gris','Pintado gris','#9a9d9e'),L_('d-negro','Pintado negro','#28292a'),L_('d-verde','Pintado verde','#7d8f7a'),L_('d-azul','Pintado azul','#3d556d')]},
  fenolico:{n:'Multilaminado fenólico',E:5500,dens:560,esp:[15,18,25],placas:[[2440,1220]],canto:0,dis:[V_('f-pino','Pino','#e3c391','#c79a5a',1.6),V_('f-euca','Eucalipto','#cf9f83','#ab7757',1.2),L_('f-film','Film negro','#35302c')]},
  otro:{n:'Otro material',E:2000,dens:700,esp:[18],placas:[[2600,1830]],canto:0,dis:[L_('o-1','Color a elección','#d8d2c6')]}
};
const FONDOS={no:{n:'Sin fondo (se ve la pared)',e:0},f3:{n:'Fibroplus / chapadur 3 mm',e:3},f55:{n:'MDF 5,5 mm',e:5.5}};
const TIRAD={barra:{n:'Barra 128 mm',pr:32},perfil:{n:'Perfil recto 160 mm',pr:26},boton:{n:'Botón / pomo',pr:26},embutido:{n:'Embutido',pr:0},unero:{n:'Sin tirador (uñero o push)',pr:0}};
const CORRED={tel:{n:'Telescópica 45 mm'},suave:{n:'Telescópica con cierre suave'},zeta:{n:'Tipo Z epoxi'}};
const SOPOR={perno:{n:'Perno metálico Ø5 mm'},escuadra:{n:'Escuadra metálica 25 × 25'},liston:{n:'Listón de madera 20 × 20'}};
const LARGOS=[250,300,350,400,450,500,550,600];
/* usos del espacio de colgado: alto libre recomendado, de la barra al piso del espacio */
const COLGAR={camisas:{n:'Camisas, sacos y polleras',h:1000},pantalon:{n:'Pantalones doblados',h:800},largo:{n:'Vestidos y abrigos largos',h:1550},ninos:{n:'Ropa de chicos',h:700}};
const TIPOS={
  fijo:{n:'Estante fijo',d:'Apoyado sobre 4 soportes',alto:P=>P.mat.esp},
  corredera:{n:'Estante con corredera',d:'Bandeja que sale hacia afuera',alto:()=>90},
  cajon:{n:'Cajón',d:'Uno solo, entre los paneles',alto:()=>200},
  cajonera:{n:'Cajonera',d:'Varios cajones con tapa',alto:()=>720},
  barral:{n:'Espacio para colgar',d:'Caño para perchas',alto:()=>1060}
};
const disDe=(m,id,P)=>{ const M=MAT[m]||MAT.melamina, d=M.dis.find(x=>x.id===id)||M.dis[0]; return m==='otro'&&P?{...d,n:P.mat.otroNom||'Otro material',c:P.mat.otroCol||d.c}:d; };

/* ---------- proyecto ---------- */
function nuevoP(){
  return revisar({nombre:'Placard nuevo',cliente:'',autor:'',
    hueco:{an:[2000,2000,2000],al:[2600,2600],pf:[650,650,650]},
    puertas:{tipo:'corrediza',hojas:2,esp:90,montaje:'sobre',ang:95,lados:[],gr:18,mat:'',fabricar:false},
    bau:{hay:true,alto:450,struct:'comunicada',cierre:'cerrada',losa:100,rev:true,p:{modo:'mismas',tipo:'bisagra',hojas:2,lados:[]}},
    est:{zocalo:70,piso:true,techo:false,fondo:'no',holgL:5,holgT:10,holgF:5,retro:10,soporte:'perno'},
    mat:{tipo:'melamina',dis:'roble-natural',esp:18,frDis:'blanco',placa:[2750,1830],fonPlaca:[2600,1830],canto:.45,vetaFr:'h',otroNom:'',otroCol:'#d8d2c6'},
    caj:{tirador:'barra',corred:'tel',retro:'',sup:true},
    corte:{kerf:4,refil:10,girar:true}, carga:50,
    zonas:{inf:{cols:[{id:nid(),w:1,items:[]}]},bau:{cols:[{id:nid(),w:1,items:[]}]}}});
}
/* completa campos faltantes y ajusta columnas: todo proyecto viejo pasa por acá */
function revisar(P){
  const base=P.__b?P:null, def=(o,k,v)=>{ if(o[k]===undefined||o[k]===null) o[k]=v; };
  if(!P||typeof P!=='object') throw new Error('El archivo no es un proyecto de SInt.');
  if(!P.hueco||!P.zonas) throw new Error('El archivo no es un proyecto de SInt.');
  const h=P.hueco; /* proyectos de la versión de prueba: seis anchos, un alto y una profundidad */
  if(!h.an&&h.ab) h.an=[0,1,2].map(i=>Math.min(num(h.ab[i],2000),num((h.at||h.ab)[i],2000))); if(!h.al) h.al=[h.alto,h.alto]; if(!h.pf) h.pf=[h.prof,h.prof,h.prof]; delete h.ab; delete h.at;
  h.an=[0,1,2].map(i=>lim(num((h.an||[])[i],2000),300,8000)); h.al=[0,1].map(i=>lim(num(h.al[i],2600),500,5000)); h.pf=[0,1,2].map(i=>lim(num(h.pf[i],650),200,1500));
  h.alto=Math.min(...h.al); h.prof=Math.min(...h.pf);   /* se trabaja siempre con lo menor */
  const pre={}; Object.entries(P.precios&&typeof P.precios==='object'?P.precios:{}).slice(0,60).forEach(([k,v])=>{ if(/^[\w|.-]{1,50}$/.test(k)&&num(v)>0) pre[k]=Math.min(num(v),1e10); }); P.precios=pre;
  ['puertas','bau','est','mat','caj','corte'].forEach(k=>def(P,k,{}));
  const p=P.puertas; def(p,'tipo','corrediza'); if(!['corrediza','bisagra','sin'].includes(p.tipo)) p.tipo='sin'; p.hojas=lim(Math.round(num(p.hojas,2)),p.tipo==='corrediza'?2:1,8); p.gr=lim(num(p.gr,18),10,40); p.esp=lim(num(p.esp,p.tipo==='corrediza'?90:20),0,200); def(p,'montaje','sobre'); p.ang=lim(num(p.ang,95),60,180); p.lados=lados(p.hojas,p.lados); def(p,'fabricar',false); def(p,'mat',''); medHoja(p);
  const b=P.bau; b.hay=!!b.hay; def(b,'struct','comunicada'); def(b,'cierre','cerrada'); b.losa=lim(num(b.losa,100),0,500); def(b,'rev',true); def(b,'p',{modo:'mismas'}); def(b.p,'modo','mismas'); def(b.p,'tipo','bisagra'); b.p.hojas=lim(Math.round(num(b.p.hojas,2)),b.p.tipo==='corrediza'?2:1,8); b.p.lados=lados(b.p.hojas,b.p.lados); medHoja(b.p); b.alto=lim(num(b.alto,450),200,Math.max(200,h.alto-600));
  const e=P.est; e.zocalo=lim(num(e.zocalo,70),0,300); def(e,'piso',true); def(e,'techo',false); if(!FONDOS[e.fondo]) e.fondo='no'; e.holgL=lim(num(e.holgL,5),0,50); e.holgT=lim(num(e.holgT,10),0,100); e.holgF=lim(num(e.holgF,5),0,100); e.retro=lim(num(e.retro,10),0,150); if(!SOPOR[e.soporte]) e.soporte='perno';
  const m=P.mat; if(!MAT[m.tipo]) m.tipo='melamina'; if(!MAT[m.tipo].dis.some(d=>d.id===m.dis)) m.dis=MAT[m.tipo].dis[0].id; if(m.frDis&&!MAT[m.tipo].dis.some(d=>d.id===m.frDis)) m.frDis=''; def(m,'frDis',''); m.esp=lim(num(m.esp,18),9,50);
  if(!/^#[0-9a-f]{6}$/i.test(m.otroCol||'')) m.otroCol='#d8d2c6'; m.placa=[lim(num((m.placa||[])[0],2750),500,6000),lim(num((m.placa||[])[1],1830),300,3000)]; m.fonPlaca=[lim(num((m.fonPlaca||[])[0],2600),500,6000),lim(num((m.fonPlaca||[])[1],1830),300,3000)]; m.canto=lim(num(m.canto,MAT[m.tipo].canto?.45:0),0,3); def(m,'vetaFr','h');
  if(p.mat&&!MAT[m.tipo].dis.some(d=>d.id===p.mat)) p.mat='';
  const c=P.caj; if(!TIRAD[c.tirador]) c.tirador='barra'; if(!CORRED[c.corred]) c.corred='tel'; def(c,'sup',true); if(c.retro!==''&&c.retro!==undefined) c.retro=lim(num(c.retro),0,150); else c.retro='';
  const k=P.corte; k.kerf=lim(num(k.kerf,4),0,12); k.refil=lim(num(k.refil,10),0,50); def(k,'girar',true); k.despC=lim(num(k.despC,10),0,50); P.carga=lim(num(P.carga,50),5,300);
  P.nombre=String(P.nombre||'Placard'); P.cliente=String(P.cliente||''); P.autor=String(P.autor||'');
  const M=med(P); P.perd=[];
  ['inf','bau'].forEach(z=>{ const Z=P.zonas[z]=P.zonas[z]||{cols:[]}; if(!Array.isArray(Z.cols)||!Z.cols.length) Z.cols=[{id:nid(),w:1,items:[]}];
    while(Z.cols.length>1&&(M.Wi-(Z.cols.length-1)*M.e)/Z.cols.length<100) Z.cols.pop();
    const av=M.Wi-(Z.cols.length-1)*M.e; Z.cols.forEach(c=>{ c.id=/^i[a-z0-9]+$/.test(c.id)?c.id:nid(); c.w=Math.max(1,num(c.w,1)); c.items=(Array.isArray(c.items)?c.items:[]).filter(i=>i&&TIPOS[i.tipo]); });
    const t=suma(Z.cols,c=>c.w); if(Math.abs(t-av)>.01){ let r=av; Z.cols.forEach((c,i)=>{ c.w=i===Z.cols.length-1?r:Math.round(c.w*av/t); r-=c.w; }); }
    const zo=M.zonas.find(q=>q.id===z); Z.cols.forEach(c=>{ c.items.forEach(i=>{ i.id=/^i[a-z0-9]+$/.test(i.id)?i.id:nid(); i.y=Math.round(num(i.y)); if(i.tipo==='fijo') i.h=M.e; else if(i.tipo==='corredera') i.h=90; else i.h=Math.round(lim(num(i.h,TIPOS[i.tipo].alto(P)),i.tipo==='cajon'?90:250,2600)); if(i.tipo==='cajonera'){ i.n=lim(Math.round(num(i.n,4)),1,10); i.h=Math.max(i.h,i.n*90+M.e); } if(i.tipo==='barral'){ if(!COLGAR[i.uso]) i.uso='camisas'; def(i,'sentido','largo'); } });
      if(zo) encajar(c,zo.y1-zo.y0,P.perd); }); });
  return P;
}
/* medida de hoja cargada a mano (puertas que ya existen); vacío: se calcula del hueco */
const medHoja=p=>{ [['ancho',100,4000],['alto',100,5000]].forEach(([k,a,b])=>{ const v=num(p[k]); p[k]=v>0?lim(v,a,b):''; }); };
const lados=(n,l)=>Array.from({length:n},(_,i)=>(l&&(l[i]==='I'||l[i]==='D'))?l[i]:(n===1||(n===3?i===0:i%2===0)?'I':'D'));
/* después de cambiar medidas, reacomoda lo que quedó afuera o encimado */
function encajar(c,H,perd){
  const its=c.items.slice().sort((a,b)=>a.y-b.y), ok=[];
  its.forEach(i=>{ const t={items:ok}; let y=ubicar(t,i,i.y,H); if(y===null&&(i.tipo==='barral'||i.tipo==='cajonera')){ const hue=huecos(t,H).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0], mn=i.tipo==='barral'?300:i.n*90+30; if(hue&&hue[1]-hue[0]>=mn){ i.h=Math.floor(hue[1]-hue[0]); y=ubicar(t,i,i.y,H); } }
    if(y===null){ perd.push(TIPOS[i.tipo].n); return; } i.y=y; ok.push(i); });
  c.items=ok;
}
/* tramos libres de una columna, sin contar el elemento `sin` */
function huecos(c,H,sin){ const o=[]; let y=0; c.items.filter(i=>i.id!==sin).sort((a,b)=>a.y-b.y).forEach(i=>{ if(i.y>y) o.push([y,i.y]); y=Math.max(y,i.y+i.h); }); if(H>y) o.push([y,H]); return o; }
/* altura válida más cercana a la pedida; null si no entra */
function ubicar(c,it,y,H){ let m=null; huecos(c,H,it.id).forEach(([a,b])=>{ if(b-a<it.h-.01) return; const q=lim(y,Math.ceil(a),Math.floor(b-it.h)); if(m===null||Math.abs(q-y)<Math.abs(m-y)) m=q; }); return m; }

/* ---------- medidas derivadas ---------- */
function med(P){
  const h=P.hueco, e=P.mat.esp, E=P.est, B=P.bau, min=Math.min(...h.an), max=Math.max(...h.an);
  const W=Math.floor(min-2*E.holgL), fo=FONDOS[E.fondo].e, pd=P.puertas.tipo==='sin'&&!(B.hay&&B.p.modo==='propias')?0:P.puertas.esp, z0=E.holgF+fo, z1=Math.floor(h.prof-pd), D=Math.max(150,z1-z0);
  const M={W,Wi:W-2*e,min,max,desc:max-min,descA:Math.abs(h.al[0]-h.al[1]),descP:Math.max(...h.pf)-h.prof,D,z0,z1:z0+D,e,fo,pd,zonas:[],H:h.alto,Hc:h.alto-E.holgT,cajas:[]};
  const y0=E.piso?E.zocalo+e:0, tp=E.techo?e:0; M.yPiso=y0;
  if(!B.hay||(B.struct==='comunicada'&&B.cierre==='abierta')){ M.zonas.push({id:'inf',y0,y1:M.Hc-tp}); M.cajas.push({id:'inf',y0:0,y1:M.Hc}); if(B.hay) M.yBau=h.alto-B.alto; }
  else if(B.struct==='comunicada'){ const yb=Math.round(h.alto-B.alto-e); M.zonas.push({id:'inf',y0,y1:yb},{id:'bau',y0:yb+e,y1:M.Hc-tp}); M.cajas.push({id:'inf',y0:0,y1:M.Hc}); M.yBau=yb+e; M.yPB=yb; }
  else { const hl=h.alto-B.alto-B.losa; M.losa=[hl,hl+B.losa]; M.yBau=hl+B.losa; M.zonas.push({id:'inf',y0,y1:hl-E.holgT-tp}); M.cajas.push({id:'inf',y0:0,y1:hl-E.holgT}); if(B.rev){ M.zonas.push({id:'bau',y0:M.yBau+e,y1:M.Hc-tp}); M.cajas.push({id:'bau',y0:M.yBau,y1:M.Hc}); } }
  /* espacio libre entre el frente de la estructura y la primera hoja */
  M.gapP=P.puertas.tipo==='sin'?999:P.puertas.tipo==='corrediza'?Math.max(2,P.puertas.esp-2*P.puertas.gr-20):Math.max(2,P.puertas.esp-P.puertas.gr);
  const pr=TIRAD[P.caj.tirador].pr; M.retFr=P.caj.retro!==''?P.caj.retro:Math.max(0,pr?pr+2-M.gapP:0); M.lc=[...LARGOS].reverse().find(l=>l<=M.D-M.retFr-e-10)||0;
  return M;
}
/* columnas con su x real, para dibujar y ubicar */
function columnas(P,M){ const o=[]; M.zonas.forEach(z=>{ let x=M.e; P.zonas[z.id].cols.forEach((c,i,a)=>{ o.push({z,c,i,n:a.length,x,w:c.w,y0:z.y0,y1:z.y1,H:z.y1-z.y0}); x+=c.w+M.e; }); }); return o; }
const buscar=(P,id)=>{ for(const z of ['inf','bau']) for(const c of P.zonas[z].cols){ const i=c.items.find(q=>q.id===id); if(i) return {z,c,i}; } return null; };

/* ---------- puertas ---------- */
/* juegos de hojas: cada uno con su alto, sus hojas y su plano */
function juegos(P,M=med(P)){
  const o=[], p=P.puertas, B=P.bau, H=P.hueco.alto, sep=M.losa?M.losa[1]:M.yBau; const js=[];
  const arma=(id,tipo,n,lad,y0,y1,q)=>{ if(tipo==='sin'||y1-y0<100) return; const gr=p.gr, emb=tipo==='bisagra'&&p.montaje==='embutida', x0=emb?M.e:-P.est.holgL, x1=emb?M.W-M.e:M.W+P.est.holgL, lu=x1-x0, hs=[], aH=q.ancho||0; let sol=0;
    /* con medida propia las hojas van juntas y centradas; embutidas, cada una contra su bisagra */
    const sitio=i=>{ const w=lu/n; if(!aH) return {x:x0+i*w+2,w:w-4}; return {x:emb?(lad[i]==='D'?x0+(i+1)*w-2-aH:x0+i*w+2):x0+(lu-n*(aH+4))/2+i*(aH+4)+2,w:aH}; };
    if(tipo==='corrediza'){ const w=aH||(lu+(n-1)*25)/n, ov=aH?(n*w-lu)/(n-1):25; sol=ov; for(let i=0;i<n;i++){ const car=i%2; hs.push({i,x:x0+i*(w-ov),w,z:car?M.z1+M.pd-gr-5:M.z1+Math.max(2,M.pd-2*gr-20),con:i%2?i-1:(i+1<n?i+1:i-1)}); } }
    else if(tipo==='rebatible'){ for(let i=0;i<n;i++) hs.push({i,...sitio(i),z:M.z1+Math.max(2,M.pd-gr)}); }
    else { for(let i=0;i<n;i++) hs.push({i,...sitio(i),z:M.z1+Math.max(2,M.pd-gr),lado:lad[i]}); }
    js.push({id,tipo,gr,sol,lu,emb,luzY:y1-y0,propia:{ancho:aH,alto:q.alto||0},y0:y0+4,y1:q.alto?y0+4+q.alto:y1-4,hojas:hs.map(h=>({...h,id:id+h.i,j:id}))}); };
  const propias=B.hay&&B.p.modo!=='mismas';
  const techo=M.losa?M.losa[0]:M.yPB!==undefined?M.yPB+M.e/2:M.yBau;
  arma('p',p.tipo,p.hojas,p.lados,0,propias?techo:H,p);
  if(propias&&B.p.modo==='propias') arma('b',B.p.tipo,B.p.hojas,B.p.lados,M.losa?sep:techo,H,B.p);
  return js;
}
/* contorno en planta de una hoja con apertura a (0 cerrada, 1 abierta del todo) */
function hojaPlanta(j,h,a,P){
  if(j.tipo==='corrediza'){ const q=j.hojas[h.con], x=h.x+(q?(q.x-h.x)*a:0); return [[x,h.z],[x+h.w,h.z],[x+h.w,h.z+j.gr],[x,h.z+j.gr]]; }
  if(j.tipo==='rebatible') return a>.5?[]:[[h.x,h.z],[h.x+h.w,h.z],[h.x+h.w,h.z+j.gr],[h.x,h.z+j.gr]];
  const t=a*P.puertas.ang*Math.PI/180, c=Math.cos(t), s=Math.sin(t), iz=h.lado==='I', px=iz?h.x:h.x+h.w, pz=h.z+j.gr;
  return [[0,0],[h.w,0],[h.w,-j.gr],[0,-j.gr]].map(([u,v])=>{ const x=u*c-v*s, z=u*s+v*c; return [iz?px+x:px-x,pz+z]; });
}
/* intersección de polígonos convexos por ejes separadores, con tolerancia */
function chocan(A,B,tol=1){ if(!A.length||!B.length) return false; for(const Q of [A,B]) for(let i=0;i<Q.length;i++){ const [a,b]=[Q[i],Q[(i+1)%Q.length]]; let nx=b[1]-a[1], ny=a[0]-b[0]; const l=Math.hypot(nx,ny)||1; nx/=l; ny/=l; const pr=R=>R.map(p=>p[0]*nx+p[1]*ny), pa=pr(A), pb=pr(B); if(Math.max(...pa)<=Math.min(...pb)+tol||Math.max(...pb)<=Math.min(...pa)+tol) return false; } return true; }
/* lo que se mueve: cajones y bandejas, con lo que ocupan en planta con apertura b */
function moviles(P,M,T){ const o=new Map(); T.forEach(t=>{ if(!t.mov) return; const k=t.mov, m=o.get(k)||{k,item:t.item,nom:t.movNom,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,zf:0,lc:M.lc||250,pr:0}; m.y0=Math.min(m.y0,t.y); m.y1=Math.max(m.y1,t.y+t.sy); m.x0=Math.min(m.x0,t.x); m.x1=Math.max(m.x1,t.x+t.sx); m.zf=Math.max(m.zf,t.z+t.sz); if(t.k==='FC') m.pr=TIRAD[P.caj.tirador].pr; o.set(k,m); }); return [...o.values()]; }
const movPlanta=(m,b,M)=>{ const zf=m.zf+m.lc*b; return [[m.x0,M.z0],[m.x1,M.z0],[m.x1,zf],[m.x0,zf]]; };
const movTirador=(m,b)=>{ const zf=m.zf+m.lc*b, x=(m.x0+m.x1)/2; return m.pr?[[x-40,zf-1],[x+40,zf-1],[x+40,zf+m.pr],[x-40,zf+m.pr]]:[]; };
/* choques para un estado: puertas {id:0..1}, cajones {mov:0..1} */
function choques(P,M,js,mv,st){ const o=[]; js.forEach(j=>j.hojas.forEach(h=>{ const L=hojaPlanta(j,h,st.p[h.id]||0,P); mv.forEach(m=>{ if(m.y1<=j.y0||m.y0>=j.y1) return; if(chocan(L,movPlanta(m,st.c[m.k]||0,M))||chocan(L,movTirador(m,st.c[m.k]||0))) o.push({h,j,m}); }); })); return o; }
const nomHoja=(j,h)=>(j.id==='b'?'puerta de baulera ':'puerta ')+(h.i+1);

/* ---------- tableros ---------- */
/* cada tablero: posición, tamaño, clase, eje del largo (veta) y cantos vistos [largos, anchos] */
function armar(P,M=med(P)){
  const T=[], e=M.e, D=M.D, z0=M.z0, add=(k,nom,x,y,z,sx,sy,sz,eje,cantos,o={})=>T.push({k,nom,x,y,z,sx,sy,sz,eje,cantos,mat:'est',paso:1,...o});
  M.cajas.forEach(c=>{ const h=c.y1-c.y0, bau=c.id==='bau', za=c.id==='bau'?'bau':'inf', Zn=bau?' de baulera':'';
    [0,1].forEach(i=>{ const x=i?M.W-e:0; let cor=null; const mx=P.mat.placa[0]-2*P.corte.refil; if(h>mx) cor=!bau&&M.yPB&&M.yPB+e<=mx&&h-M.yPB-e<=mx?M.yPB+e:mx;
      if(cor){ add('L','Lateral, tramo inferior'+Zn,x,c.y0,z0,e,cor,D,'y',[1,0],{paso:'lat',lado:i,emp:1}); add('L','Lateral, tramo superior'+Zn,x,c.y0+cor,z0,e,h-cor,D,'y',[1,0],{paso:'lat',lado:i}); }
      else add('L','Lateral'+Zn,x,c.y0,z0,e,h,D,'y',[1,0],{paso:'lat',lado:i}); });
    if(!bau&&P.est.piso){ const zc=P.est.zocalo; if(zc>=20){ add('Z','Zócalo',e,0,z0+D-40-e,M.Wi,zc,e,'x',[0,0],{paso:'base'}); add('Z','Zócalo',e,0,z0+30,M.Wi,zc,e,'x',[0,0],{paso:'base'}); if(M.Wi>900){ const n=Math.ceil(M.Wi/900)-1; for(let i=1;i<=n;i++) add('ZT','Travesaño de zócalo',Math.round(e+M.Wi*i/(n+1)-e/2),0,z0+30+e,e,zc,D-70-2*e,'z',[0,0],{paso:'base'}); } } add('B','Piso',e,zc,z0,M.Wi,e,D,'x',[1,0],{paso:'base'}); }
    if(bau) add('B','Piso de baulera',e,c.y0,z0,M.Wi,e,D,'x',[1,0],{paso:'bau'});
    if(P.est.techo) add('T','Techo'+Zn,e,c.y1-e,z0,M.Wi,e,D,'x',[1,0],{paso:bau?'bau':'techo'}); });
  if(M.yPB!==undefined) add('PB','Piso de baulera',e,M.yPB,z0,M.Wi,e,D,'x',[1,0],{paso:'techo'});
  if(M.fo){ M.zonas.forEach(z=>{ const cs=columnas(P,M).filter(c=>c.z===z); let x=0; cs.forEach((c,i)=>{ const x2=i===cs.length-1?M.W:c.x+c.w+e/2; add('F','Fondo',x,z.y0-e,z0-M.fo,x2-x,z.y1-z.y0+e+(P.est.techo?e:0),M.fo,'y',[0,0],{mat:'fon',paso:'fondo',zona:z.id}); x=x2; }); }); }
  columnas(P,M).forEach(C=>{ const {c,x,w,y0}=C;
    if(C.i<C.n-1) add('D','División'+(C.z.id==='bau'?' de baulera':''),x+w,y0,z0,e,C.H,D,'y',[1,0],{paso:C.z.id==='bau'?'bau':'div',col:c.id,div:C.i,zona:C.z.id});
    c.items.forEach(i=>{ const y=y0+i.y, o={item:i.id,col:c.id,zona:C.z.id};
      if(i.tipo==='fijo') add('E','Estante fijo',x+1,y,z0,w-2,e,D-P.est.retro,'x',[1,0],{...o,paso:'est'});
      if(i.tipo==='corredera'||i.tipo==='cajon'||i.tipo==='cajonera'){
        const [sl,sr]=suplem(P,M,C), A=w-sl-sr, xa=x+sl, fr=z0+D-M.retFr;
        const supl=(yy,mv)=>{ if(sl) add('S','Suplemento de corredera',x,yy,z0,e,70,Math.min(M.lc||250,D),'z',[0,0],{...o,paso:'caj'}); if(sr) add('S','Suplemento de corredera',x+w-e,yy,z0,e,70,Math.min(M.lc||250,D),'z',[0,0],{...o,paso:'caj'}); };
        const lc=M.lc||250, bw=A-26, bx=xa+13, zb=fr-e-lc, vert=P.mat.vetaFr==='v';
        if(i.tipo==='corredera'){ const mv=i.id+'_0', q={...o,mov:mv,movNom:'el estante con corredera',paso:'ban'}; supl(y+10); add('BD','Bandeja corrediza',bx,y+20,zb,bw,e,lc,'x',[0,0],q); add('FB','Frente de bandeja',xa+3,y+3,fr-e,A-6,80,e,'x',[2,2],{...q,mat:'fr'}); }
        else { const n=i.tipo==='cajon'?1:i.n, util=i.tipo==='cajon'?i.h:i.h-e, hf=Math.floor(util/n);
          for(let q=0;q<n;q++){ const yb=y+q*hf, H=q===n-1?util-q*hf:hf, hc=Math.round(lim(hf-45,60,260)), mv=i.id+'_'+q, r={...o,mov:mv,movNom:n>1?'el cajón '+(q+1)+' (desde abajo)':'el cajón',paso:'caj'};
            supl(yb+20+Math.max(0,Math.round(hc/2)-35));
            add('CL','Lateral de cajón',bx,yb+20,zb,e,hc,lc,'z',[1,0],r); add('CL','Lateral de cajón',bx+bw-e,yb+20,zb,e,hc,lc,'z',[1,0],r);
            add('CF','Frente interior y contrafrente',bx+e,yb+20,zb,bw-2*e,hc,e,'x',[1,0],r); add('CF','Frente interior y contrafrente',bx+e,yb+20,zb+lc-e,bw-2*e,hc,e,'x',[1,0],r);
            add('CB','Fondo de cajón',bx,yb+17,zb,bw,3,lc,'x',[0,0],{...r,mat:'fon3'});
            add('FC','Frente de cajón',xa+3,yb+2,fr-e,A-6,hf-4,e,vert?'y':'x',[2,2],{...r,mat:'fr',tir:1}); }
          if(i.tipo==='cajonera') add('TC','Tapa de cajonera',x,y+i.h-e,z0,w,e,D,'x',[1,0],{...o,paso:'est'}); }
      } }); });
  if(P.puertas.fabricar) juegos(P,M).forEach(j=>j.hojas.forEach(h=>add('P',j.id==='b'?'Puerta de baulera':'Puerta',h.x,j.y0,h.z,Math.round(h.w),Math.round(j.y1-j.y0),e,'y',[2,2],{mat:'pta',paso:'pta',esPuerta:1})));
  /* código por clase y medida: piezas iguales comparten código */
  const cod={}, cont={}; T.forEach(t=>{ const d=dims(t); t.L=d.L; t.A=d.A; t.esp=d.e; const k=[t.k,t.mat,d.L,d.A,d.e,t.cantos].join('|'); if(!cod[k]){ cont[t.k]=(cont[t.k]||0)+1; cod[k]=t.k+cont[t.k]; } t.cod=cod[k]; });
  return T;
}
/* largo sobre el eje elegido; espesor es la dimensión menor; el ancho es la restante */
function dims(t){ const s={x:t.sx,y:t.sy,z:t.sz}, L=s[t.eje], r=['x','y','z'].filter(k=>k!==t.eje).map(k=>s[k]); const a=Math.max(...r), e=Math.min(...r); return {L:Math.round(L),A:Math.round(a),e}; }
/* con bisagra embutida, la hoja abierta tapa un espesor: el cajón se corre con un suplemento */
function suplem(P,M,C){ if(P.puertas.tipo!=='bisagra'||P.puertas.montaje!=='embutida'||!P.caj.sup||C.z.id==='bau'&&P.bau.p.modo==='propias') return [0,0]; return [C.i===0&&P.puertas.lados[0]==='I'?M.e:0,C.i===C.n-1&&P.puertas.lados[P.puertas.hojas-1]==='D'?M.e:0]; }
/* barrales: posición y largo */
function barrales(P,M=med(P)){ const o=[]; columnas(P,M).forEach(C=>C.c.items.filter(i=>i.tipo==='barral').forEach(i=>{ const y=C.y0+i.y+i.h-45, fr=i.sentido==='frontal'; o.push({item:i.id,i,C,x:C.x,y,z:fr?M.z0+30:M.z0+Math.min(300,M.D/2),L:fr?Math.min(450,M.D-60):C.w-4,fr,cx:C.x+C.w/2}); })); return o; }

/* ---------- despiece ---------- */
const MATN=(P,m)=>{ const M=MAT[P.mat.tipo], b=disDe(P.mat.tipo,P.mat.dis,P); const d=m==='fr'&&P.mat.frDis?disDe(P.mat.tipo,P.mat.frDis,P):m==='pta'?disDe(P.mat.tipo,P.puertas.mat||P.mat.frDis||P.mat.dis,P):b; return {tipo:P.mat.tipo,dis:d,n:M.n+' '+d.n.toLowerCase()}; };
function despiece(P,T=armar(P)){
  const o=new Map(), ded=P.mat.canto>=1?P.mat.canto:0;
  T.forEach(t=>{ const fon=t.mat==='fon'||t.mat==='fon3', M=fon?null:MATN(P,t.mat), esp=t.mat==='fon3'?3:t.mat==='fon'?FONDOS[P.est.fondo].e:t.esp, gr=fon?'F'+esp:M.dis.id+'|'+esp;
    const k=t.cod; let p=o.get(k); if(!p){ const [cl,ca]=P.mat.canto>0?t.cantos:[0,0]; p={cod:k,k:t.k,nom:t.nom,cant:0,L:t.L,A:t.A,e:esp,grupo:gr,matN:fon?(esp===3?'Fibroplus / chapadur 3 mm':'MDF 5,5 mm'):M.n+' '+fmt(esp,1)+' mm',fon,cl:fon?0:cl,ca:fon?0:ca,vis:t.cantos,veta:!fon&&!!M.dis.v,cL:t.L-(fon?0:ca*ded),cA:t.A-(fon?0:cl*ded)}; o.set(k,p); } p.cant++; });
  return [...o.values()];
}

/* ---------- tapacanto ---------- */
/* metros lineales por color: suma de los bordes a la vista, más el desperdicio */
function tapacanto(P,dp){ const g=new Map(); dp.forEach(p=>{ const m=(p.cl*p.L+p.ca*p.A)/1000; if(!m) return; const n=p.matN.replace(/ [\d,]+ mm$/,''), k=n+'|'+p.e, q=g.get(k)||{n,col:n.replace(/^.*?\) /,''),e:p.e,esp:P.mat.canto,ancho:Math.ceil(p.e)+4,neto:0,ps:[]}; q.neto+=m*p.cant; q.ps.push({cod:p.cod,nom:p.nom,cant:p.cant,l:p.cl,a:p.ca,m,tot:m*p.cant}); g.set(k,q); }); return [...g.values()].map(q=>({...q,compra:Math.ceil(q.neto*(1+P.corte.despC/100))})); }
/* caras de la pieza que llevan tapacanto */
const carasCanto=t=>['FC','FB','P'].includes(t.k)?['x-','x+','y-','y+']:['CL','CF'].includes(t.k)?['y+']:t.cantos[0]?['z+']:[];

/* ---------- componentes con su lugar ----------
   Tapacanto y herrajes ubicados en el placard, para el 3D, la vista explosiva
   y el recuento. h: pieza a la que van; d: hacia dónde se separan. */
const COMP={canto:{n:'Tapacanto',c:'#e02b2b'},corr:{n:'Correderas',c:'#2f7de1'},esc:{n:'Escuadras',c:'#149b57'},sop:{n:'Soportes de estante',c:'#c026a8'},torn:{n:'Tornillos',c:'#e0a100'},cano:{n:'Caños para colgar',c:'#7b8791'},scano:{n:'Soportes de caño',c:'#7a3fd1'},tir:{n:'Tiradores',c:'#3d454d'},union:{n:'Placas de unión',c:'#0c8f9c'}};
function componentes(P,M,T){
  const o=[], c=(t,h,x,y,z,sx,sy,sz,d,e={})=>o.push({t,h,x,y,z,sx,sy,sz,d,mov:h.mov,paso:h.paso,...e}), G=Math.max(1.4,P.mat.canto);
  const L=(h,x,y,z,a,b,d)=>{ /* escuadra: dos alas de 30 y 20 de ancho; a y b son [eje, signo] */ const w=[0,1,2].find(i=>i!==a[0]&&i!==b[0]); [[a,b],[b,a]].forEach(([p,q],i)=>{ const s=[2,2,2], r=[x,y,z]; s[p[0]]=30; s[w]=20; if(p[1]<0) r[p[0]]-=30; if(q[1]<0) r[q[0]]-=2; r[w]-=10; c('esc',h,...r,...s,d,{una:i===0}); }); };
  const tor=(h,p,eje,l,dir,d)=>{ const s=[6,6,6], r=[p[0]-3,p[1]-3,p[2]-3]; s[eje]=l; r[eje]=dir<0?p[eje]-l:p[eje]; c('torn',h,...r,...s,d,{eje,l}); };
  const sobre=(x,y,zn)=>T.some(q=>['PB','T'].includes(q.k)&&Math.abs(q.y-y)<2&&x>=q.x&&x<=q.x+q.sx);
  T.forEach(t=>{ if(t.esPuerta) return; const X=t.x+t.sx, Y=t.y+t.sy, Z=t.z+t.sz;
    if(P.mat.canto>0&&t.mat!=='fon'&&t.mat!=='fon3') carasCanto(t).forEach(f=>{ if(f==='z+') c('canto',t,t.x,t.y,Z,t.sx,t.sy,G,[0,0,1]); if(f==='y+') c('canto',t,t.x,Y,t.z,t.sx,G,t.sz,[0,1,0]); if(f==='y-') c('canto',t,t.x,t.y-G,t.z,t.sx,G,t.sz,[0,-1,0]); if(f==='x-') c('canto',t,t.x-G,t.y,t.z,G,t.sy,t.sz,[-1,0,0]); if(f==='x+') c('canto',t,X,t.y,t.z,G,t.sy,t.sz,[1,0,0]); });
    const zf=Z-60, za=t.z+60, zm=(za+zf)/2;
    if(t.k==='L'){ const n=Math.max(2,Math.ceil(t.sy/600)+1), iz=t.lado===0; for(let i=0;i<n;i++) [za,zf].forEach(z=>tor(t,[iz?X:t.x,t.y+70+(t.sy-140)*i/(n-1),z],0,70,iz?-1:1,[iz?1:-1,0,0])); if(t.emp) [za,zf].forEach(z=>c('union',t,iz?X:t.x-2,Y-30,z-9,2,60,18,[iz?1:-1,0,0])); }
    if(t.k==='B'){ [za,zf].forEach(z=>{ L(t,t.x,t.y,z,[0,1],[1,-1],[0,-1,0]); L(t,X,t.y,z,[0,-1],[1,-1],[0,-1,0]); }); if(t.paso==='base') T.filter(q=>q.k==='Z').forEach(q=>{ const n=Math.ceil(t.sx/400); for(let i=0;i<n;i++) tor(t,[t.x+t.sx*(i+.5)/n,Y,q.z+q.sz/2],1,50,-1,[0,1,0]); }); }
    if(t.k==='PB'||t.k==='T'){ [za,zm,zf].forEach(z=>{ L(t,t.x,t.y,z,[0,1],[1,-1],[0,-1,0]); L(t,X,t.y,z,[0,-1],[1,-1],[0,-1,0]); }); }
    if(t.k==='TC') [za,zf].forEach(z=>{ L(t,t.x,t.y,z,[0,1],[1,-1],[0,-1,0]); L(t,X,t.y,z,[0,-1],[1,-1],[0,-1,0]); });
    if(t.k==='Z'){ const tr=t.z<M.z0+100; [[t.x,1],[X,-1]].forEach(([x,s])=>L(t,x,t.y+t.sy/2,tr?Z:t.z,[0,s],[2,tr?1:-1],[0,0,tr?1:-1])); }
    if(t.k==='ZT') [[t.z,-1],[Z,1]].forEach(([z,s])=>[.3,.7].forEach(f=>tor(t,[t.x+t.sx/2,t.y+t.sy*f,z+s*t.sx],2,50,-s,[0,0,s])));
    if(t.k==='D'){ [za,zf].forEach(z=>L(t,X,t.y,z,[0,1],[1,1],[1,0,0])); if(sobre(X,Y)) [za,zf].forEach(z=>L(t,X,Y,z,[0,1],[1,-1],[1,0,0])); else [.12,.3].forEach(f=>L(t,X,Y-t.sy*f,t.z,[0,1],[2,1],[1,0,0])); }
    if(t.k==='E'){ const b=t.x-1, q=X+1; if(P.est.soporte==='liston') [b,q-20].forEach((x,i)=>c('sop',t,x,t.y-20,t.z+10,20,20,t.sz-20,[0,-1,0],{l:t.sz-20})); else [za-10,zf+10].forEach(z=>{ if(P.est.soporte==='perno') [[b,1],[q,-1]].forEach(([x,s])=>c('sop',t,s>0?x:x-9,t.y-6,z-3,9,6,6,[0,-1,0])); else { [[b,1],[q,-1]].forEach(([x,s])=>{ c('sop',t,s>0?x:x-25,t.y-2,z-8,25,2,16,[0,-1,0]); c('sop',t,s>0?x:x-2,t.y-25,z-8,2,25,16,[0,-1,0],{ala:1}); }); } }); }
    if(t.k==='CL'||t.k==='BD'){ const y=t.k==='BD'?t.y+t.sy/2-22:t.y+Math.max(0,t.sy/2-22), lad=t.k==='BD'?[-1,1]:[T.find(q=>q.k==='CF'&&q.mov===t.mov).x>t.x?-1:1]; lad.forEach(s=>{ const x=s<0?t.x-13:X, d=[s,0,0]; c('corr',t,s<0?x+6.5:x,y,t.z,6.5,45,t.sz,d); const fijo={k:'x',x:t.x,y:t.y,z:t.z,sx:t.sx,sy:t.sy,sz:t.sz,paso:t.paso,item:t.item,mov:t.mov}; c('corr',fijo,s<0?x:x+6.5,y,t.z,6.5,45,t.sz,[s*1.7,0,0],{mov:null,una:true,exM:t.mov}); if(t.k==='CL') [t.z+M.e/2,Z-M.e/2].forEach(z=>[.25,.75].forEach(f=>tor(t,[s<0?t.x:X,t.y+t.sy*f,z],0,50,-s,[s*.6,0,0]))); }); }
    if(t.k==='FC'){ const q=T.find(r=>r.k==='CF'&&r.mov===t.mov&&r.z>t.z-60&&r.z<t.z); if(q) [.12,.88].forEach(a=>[.28,.72].forEach(b=>tor(t,[q.x+q.sx*a,q.y+q.sy*b,q.z],2,30,1,[0,0,-.55]))); }
    if(t.k==='FB') [.2,.5,.8].forEach(a=>tor(t,[t.x+t.sx*a,t.y+26,Z],2,30,-1,[0,0,1]));
    if(t.tir&&P.caj.tirador!=='unero'){ const pr=TIRAD[P.caj.tirador].pr||2, w=({barra:138,perfil:160,boton:28,embutido:110})[P.caj.tirador], h=({barra:10,perfil:10,boton:28,embutido:26})[P.caj.tirador]; (t.sx>800?[.25,.75]:[.5]).forEach(f=>c('tir',t,t.x+t.sx*f-w/2,t.y+t.sy/2-h/2,Z,w,h,pr,[0,0,1],{f})); }
  });
  barrales(P,M).forEach(b=>{ const f={k:'x',paso:'bar',item:b.item}, W=b.C.w; if(b.fr){ Object.assign(f,{x:b.cx,y:b.y,z:b.z,sx:1,sy:1,sz:b.L}); c('cano',f,b.cx-13,b.y-13,b.z,26,26,b.L,[0,0,.4],{eje:2,l:b.L,fr:1}); } else { Object.assign(f,{x:b.x,y:b.y,z:b.z,sx:W,sy:1,sz:1}); c('cano',f,b.x+2,b.y-15,b.z-7.5,b.L,30,15,[0,0,1.2],{l:b.L}); [[b.x,1],[b.x+W-4,-1]].forEach(([x,s])=>c('scano',f,x,b.y-24,b.z-14,4,48,28,[s*1.1,0,1.2])); if(b.L>1000) c('scano',f,b.x+W/2-10,b.y-15,b.z-10,20,60,20,[0,.8,1.2],{cen:1}); } });
  return o;
}
/* desplazamiento de una pieza en la vista explosiva (f de 0 a 1) */
function separar(P,M,T){ const cm=t=>[t.x+t.sx/2,t.y+t.sy/2,t.z+t.sz/2], ce={}; T.forEach(t=>{ if(!t.mov) return; const q=ce[t.mov]||(ce[t.mov]=[1e9,1e9,1e9,-1e9,-1e9,-1e9]); [t.x,t.y,t.z].forEach((v,i)=>q[i]=Math.min(q[i],v)); [t.x+t.sx,t.y+t.sy,t.z+t.sz].forEach((v,i)=>q[i+3]=Math.max(q[i+3],v)); });
  return (t,f)=>{ const c=cm(t), q=t.mov&&ce[t.mov]; if(q){ const g=[0,1,2].map(i=>(q[i]+q[i+3])/2); return [((g[0]-M.W/2)*.6+(c[0]-g[0])*.35)*f,((g[1]-M.H/2)*.55+(c[1]-g[1])*.45)*f,(620+(c[2]-g[2])*.9)*f]; } if(t.k==='F') return [(c[0]-M.W/2)*.6*f,(c[1]-M.H/2)*.55*f,-260*f]; if(t.k==='S') return [(c[0]-M.W/2)*.6*f,(c[1]-M.H/2)*.55*f,180*f]; return [(c[0]-M.W/2)*.6*f,(c[1]-M.H/2)*.55*f,t.k==='Z'?(c[2]>M.z1/2?320:-150)*f:t.k==='E'||t.k==='TC'?120*f:0]; }; }
const sepComp=(c,f,dz)=>{ const b=dz(c.h,f), k=({canto:75,torn:120,esc:70,sop:60,corr:42,tir:130,cano:60,scano:45,union:80})[c.t]*f; return b.map((v,i)=>v+c.d[i]*k); };

/* ---------- herrajes y materiales ---------- */
function herrajes(P,T,M=med(P)){
  const o=[], c={}, sum=(k,n)=>c[k]=(c[k]||0)+n, CO=componentes(P,M,T), nC=(t,f=()=>true)=>CO.filter(c=>c.t===t&&f(c)).length, D=des=>T.filter(t=>t.k===des), its=columnas(P,M).flatMap(C=>C.c.items.map(i=>({...i,w:C.w}))), pu=(cat,n,cant,u,d)=>{ if(cant>0) o.push({cat,n,cant,u:u||'u.',d:d||''}); };
  /* los recuentos salen de los mismos componentes que se ven en 3D */
  const largoT=l=>nC('torn',x=>x.l===l); sum('t70',largoT(70)); sum('taco',largoT(70)); sum('t50',largoT(50)); sum('t30',largoT(30)); sum('esc',nC('esc',x=>x.una)); sum('placaU',nC('union')); const zc=D('Z').length;
  sum('t16',(c.esc||0)*4+(c.placaU||0)*4);
  if(P.est.soporte==='perno') sum('perno',nC('sop')); else if(P.est.soporte==='escuadra'){ sum('escS',nC('sop',x=>!x.ala)); sum('t16',(c.escS||0)*4); } else { sum('list',suma(CO.filter(x=>x.t==='sop'),x=>x.l)/1000); sum('t30',nC('sop')*3); }
  const caj=D('FC'), ban=D('FB'), ng=caj.length+ban.length; sum('t16',ng*12); sum('t30',D('S').length*3);
  D('CB').forEach(t=>sum('t3',Math.ceil(2*(t.sx+t.sz)/150))); D('F').forEach(t=>sum('t3',Math.ceil(2*(t.sx+t.sy)/250)));
  const Tn=TIRAD[P.caj.tirador], nT=caj.reduce((s,t)=>s+(t.sx>800?2:1),0);
  if(ng) pu('Cajones y correderas','Corredera '+CORRED[P.caj.corred].n.toLowerCase()+' de '+(M.lc||250)+' mm',ng,'pares','Lleva 13 mm libres por lado');
  if(nT&&P.caj.tirador!=='unero'){ pu('Cajones y correderas','Tirador: '+Tn.n.toLowerCase(),nT); if(P.caj.tirador!=='embutido') pu('Cajones y correderas','Tornillo M4 × '+(P.mat.esp*2+9)+' mm para tirador',nT*(P.caj.tirador==='boton'?1:2),'u.','Atraviesa el frente y el frente interior'); }
  if(caj.length&&P.caj.tirador==='unero') pu('Cajones y correderas','Expulsor push (solo si no se fresa uñero)',caj.length);
  const br=barrales(P,M), lg=br.filter(b=>!b.fr), fr=br.filter(b=>b.fr);
  if(lg.length){ const bs=barras(lg.map(b=>b.L),3000,3); pu('Colgado','Caño oval 30 × 15 mm, tira de 3 m',bs.length,'tiras','Cortes: '+contar(lg.map(b=>b.L)).map(([l,n])=>n+' de '+fmt(l)+' mm').join(', ')); pu('Colgado','Soporte lateral para caño oval',lg.length*2); const cen=lg.filter(b=>b.L>1000).length; pu('Colgado','Soporte central colgante',cen); sum('t16',lg.length*4+cen*2); }
  if(fr.length){ pu('Colgado','Barral extraíble frontal de '+fmt(Math.floor(Math.min(...fr.map(b=>b.L))/50)*50)+' mm',fr.length); sum('t16',fr.length*4); }
  if(c.perno) pu('Estantes','Soporte de estante: '+SOPOR.perno.n.toLowerCase(),c.perno); if(c.escS) pu('Estantes','Soporte de estante: '+SOPOR.escuadra.n.toLowerCase(),c.escS); if(c.list) pu('Estantes','Listón cepillado 20 × 20 mm',Math.ceil(c.list*1.1*10)/10,'m');
  pu('Uniones y fijación','Escuadra metálica 30 × 30 mm',c.esc||0); pu('Uniones y fijación','Placa de unión recta 60 mm',c.placaU||0,'u.','Para empalmar los laterales');
  const red=n=>Math.ceil(n*1.1/5)*5;
  pu('Tornillos y tacos','Tornillo 5 × 70 mm',red(c.t70||0),'u.','Laterales a la pared'); pu('Tornillos y tacos','Taco Ø8 mm',red(c.taco||0),'u.','Para pared de ladrillo; en durlock van tacos mariposa');
  pu('Tornillos y tacos','Tornillo para aglomerado 4 × 50 mm',red(c.t50||0)); pu('Tornillos y tacos','Tornillo para aglomerado 4 × 30 mm',red(c.t30||0)); pu('Tornillos y tacos','Tornillo 3,5 × 16 mm',red(c.t16||0),'u.','Escuadras, correderas y soportes'); pu('Tornillos y tacos','Tornillo 3 × 16 mm o clavo de fondo',red(c.t3||0),'u.','Fondos');
  const dp=despiece(P,T);
  tapacanto(P,dp).forEach(q=>{ pu('Tapacanto','Tapacanto '+fmt(q.esp,2)+' mm × '+q.ancho+' mm, '+q.col,q.compra,'m','Bordes a la vista: '+fmt(q.neto,1)+' m, más '+fmt(P.corte.despC)+' % de desperdicio'); });
  pu('Terminación','Tapitas autoadhesivas a tono',Math.ceil(((c.t70||0)+(c.t50||0))/10)*10); if(caj.length||zc) pu('Terminación','Adhesivo vinílico para madera 250 g',1);
  if((M.max-M.W)/2>8) pu('Terminación','Moldura tapajuntas 30 mm, a tono',Math.ceil(2*P.hueco.alto/100)/10,'m','La luz con la pared llega a '+fmt((M.max-M.W)/2)+' mm por lado'); else pu('Terminación','Sellador acrílico pintable, cartucho',1,'u.','Para la luz con las paredes');
  if(!MAT[P.mat.tipo].canto) pu('Terminación',P.mat.tipo==='mdf'?'Fondo y esmalte para MDF':'Laca o barniz al agua',Math.max(1,Math.ceil(suma(dp.filter(p=>!p.fon),p=>p.L*p.A*p.cant)/1e6*2*.2)),'litros','2 manos, ambas caras: calculado a 10 m² por litro y mano');
  if(P.puertas.fabricar) juegos(P,M).forEach(j=>{ const n=j.hojas.length, H=j.y1-j.y0, q=j.id==='b'?' (baulera)':''; if(j.tipo==='corrediza'){ pu('Puertas','Riel superior e inferior de '+fmt(M.max/1000,2)+' m, '+(2)+' vías'+q,1,'juego'); pu('Puertas','Kit de rodamientos por hoja'+q,n); } else { const b=j.tipo==='rebatible'?2:H>2000?5:H>1600?4:H>900?3:2; pu('Puertas','Bisagra cazoleta 35 mm'+(P.puertas.montaje==='embutida'?' codo 18 (hoja embutida)':'')+q,b*n); if(j.tipo==='rebatible') pu('Puertas','Pistón a gas 80 N'+q,n*2); pu('Puertas','Tirador de puerta'+q,n); } });
  return o;
}
const contar=a=>{ const m=new Map(); a.forEach(x=>m.set(x,(m.get(x)||0)+1)); return [...m].sort((p,q)=>q[0]-p[0]); };
/* corte en tiras: mejor ajuste decreciente */
function barras(ls,L,k){ const b=[]; ls.slice().sort((a,c)=>c-a).forEach(l=>{ const q=b.filter(x=>x.r>=l).sort((a,c)=>a.r-c.r)[0]; if(q){ q.r-=l+k; q.c.push(l); } else b.push({r:L-l-k,c:[l]}); }); return b; }

/* ---------- costo de las placas ----------
   Solo con los precios que se cargaron a mano. Lo que falta se dice, nunca se inventa. */
const plata=v=>'$ '+Number(v).toLocaleString('es-AR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
function costo(P,R){ const f=R.grupos.map(g=>({id:g.id,n:g.n,cant:g.placas.length,pr:P.precios[g.id]||0})); return {f,total:suma(f,x=>x.pr*x.cant),faltan:f.filter(x=>!x.pr).map(x=>x.n),hay:f.some(x=>x.pr)}; }

/* ---------- avisos ---------- */
/* flecha instantánea de un estante apoyado en los extremos, carga repartida */
function flecha(P,luz,prof,E){ const e=P.mat.esp, w=(P.carga+MAT[P.mat.tipo].dens*e/1000)*9.81/1e6*prof, I=prof*e**3/12; return 5*w*luz**4/(384*(E||MAT[P.mat.tipo].E)*I); }
function avisos(P,T=armar(P),M=med(P)){
  const o=[], a=(n,t,id)=>o.push({n,t,id}), cs=columnas(P,M), js=juegos(P,M), mv=moviles(P,M,T);
  if(P.perd&&P.perd.length) a('mal','Con las medidas nuevas no entró: '+P.perd.join(', ')+'. Podés volver atrás con Ctrl+Z.');
  if(M.desc>10) a('av','El hueco no está a escuadra: hay '+fmt(M.desc)+' mm entre el ancho mayor y el menor. La estructura se hace con el menor ('+fmt(M.min)+' mm) y la luz se tapa con moldura.');
  if(M.descA>10) a('av','El techo está caído: hay '+fmt(M.descA)+' mm entre la altura izquierda y la derecha. La estructura se hace con la menor ('+fmt(P.hueco.alto)+' mm).');
  if(M.descP>10) a('av','La pared del fondo no está derecha: la profundidad varía '+fmt(M.descP)+' mm. Se trabaja con la menor ('+fmt(P.hueco.prof)+' mm).');
  if(M.lc===0&&T.some(t=>t.mov)) a('mal','Con '+fmt(M.D)+' mm de profundidad útil no entra ninguna corredera estándar (mínimo 250 mm).');
  const lat=T.filter(t=>t.emp); if(lat.length) a('av','Los laterales son más altos que la placa de '+fmt(P.mat.placa[0])+' mm: salen en dos tramos con placas de unión. Con una placa más larga salen enteros.');
  const vis=new Set(); cs.forEach(C=>{ C.c.items.forEach(i=>{
    if(i.tipo==='fijo'||i.tipo==='cajonera'){ const f=flecha(P,C.w,M.D-P.est.retro), l=C.w/200; if(f>l){ const k='f'+C.c.id; if(!vis.has(k)){ vis.add(k); a(f>C.w/120?'mal':'av','Un estante de '+fmt(C.w)+' mm se curva unos '+fmt(f,1)+' mm con '+fmt(P.carga)+' kg/m² (lo recomendable es hasta '+fmt(l,1)+'). Agregá una división o usá un espesor mayor.',i.id); } } }
    if(i.tipo==='barral'){ const u=COLGAR[i.uso]; if(i.h-45<u.h-10) a('av','Para «'+u.n.toLowerCase()+'» conviene dejar '+fmt(u.h)+' mm bajo el caño y hay '+fmt(i.h-45)+'.',i.id); const yb=C.y0+i.y+i.h-45; if(yb>2050) a('av','El caño queda a '+fmt(yb)+' mm del piso: es difícil de alcanzar sin barral rebatible.',i.id);
      if(i.sentido==='largo'&&M.D<530&&!vis.has('perchas')&&vis.add('perchas')) a('av','Con '+fmt(M.D)+' mm de profundidad útil las perchas no entran derechas (necesitan unos 550). Probá el barral frontal extraíble.',i.id); if(i.sentido==='largo'&&C.w>1000) a('info','El caño de '+fmt(C.w)+' mm lleva un soporte central; ya está en la lista.',i.id); }
    if((i.tipo==='cajonera'||i.tipo==='cajon')&&C.y0+i.y+i.h>1350) a('av','El cajón más alto llega a '+fmt(C.y0+i.y+i.h)+' mm del piso: no se ve lo que hay adentro.',i.id);
    if(i.tipo!=='barral'&&i.tipo!=='fijo'&&C.w>900) a('av','Un cajón o bandeja de '+fmt(C.w)+' mm de ancho puede trabarse. Hasta 900 mm anda mejor.',i.id);
    if(i.tipo!=='barral'&&i.tipo!=='fijo'&&C.w<250) a('mal','La columna de '+fmt(C.w)+' mm es angosta para un cajón (mínimo 250).',i.id); }); });
  /* piso de baulera: la luz es la de las columnas de abajo */
  if(M.yPB!==undefined){ const mx=Math.max(...cs.filter(c=>c.z.id==='inf').map(c=>c.w)), f=flecha(P,mx,M.D); if(f>mx/200) a(f>mx/120?'mal':'av','El piso de la baulera tiene '+fmt(mx)+' mm sin apoyo y se curva unos '+fmt(f,1)+' mm. Agregá una división abajo.'); }
  /* hojas con medida cargada a mano contra el lugar que tienen */
  js.forEach(j=>{ const n=j.hojas.length, w=j.propia.ancho, h=j.propia.alto, de=j.id==='b'?' de la baulera':'';
    if(h&&h>j.luzY) a('av','Las puertas'+de+' miden '+fmt(h)+' mm de alto y el lugar es de '+fmt(j.luzY)+' mm: lo pasan por '+fmt(h-j.luzY)+'. Revisá la medida o si van por fuera del hueco.');
    else if(h&&j.luzY-h>150) a('info','Las puertas'+de+' dejan '+fmt(j.luzY-h)+' mm libres arriba. Se dibujan apoyadas abajo.');
    if(!w) return;
    if(j.tipo==='corrediza'){ if(w>j.lu) a('av','Cada hoja'+de+' mide '+fmt(w)+' mm y el frente '+fmt(j.lu)+': no entra. Revisá la medida.'); else if(j.sol<0) a('av','Las '+n+' hojas corredizas'+de+' no llegan a tapar el frente: faltan '+fmt(-j.sol*(n-1))+' mm. Revisá el ancho o la cantidad de hojas.'); }
    else { const t=n*w+(n-1)*4, d=j.lu-t; if(d<0) a('av','Las puertas'+de+' suman '+fmt(t)+' mm de ancho y el lugar es de '+fmt(j.lu)+': lo pasan por '+fmt(-d)+(j.emb?'. Embutidas no entran.':'. Es correcto solo si apoyan por fuera, sobre el marco.')); else if(d>20) a('info','Las puertas'+de+' tapan '+fmt(t)+' mm de los '+fmt(j.lu)+' del frente. '+(j.emb?'Se dibujan contra su bisagra.':'Se dibujan centradas.')); } });
  /* puertas contra cajones: tiene que existir una apertura que los deje salir */
  if(js.length){ const lib=m=>{ const jj=js.filter(j=>m.y1>j.y0&&m.y0<j.y1); return jj.every(j=>{ if(j.tipo==='corrediza') return j.hojas.some(h=>!choques(P,M,[j],[m],{p:{[h.id]:1},c:{[m.k]:1}}).length); const st={}; j.hojas.forEach(h=>st[h.id]=1); return !choques(P,M,[j],[m],{p:st,c:{[m.k]:1}}).length; }); };
    const ya=new Set(); mv.forEach(m=>{ if(!lib(m)&&!ya.has(m.item)){ ya.add(m.item); const cor=js.some(j=>j.tipo==='corrediza'&&m.y1>j.y0&&m.y0<j.y1); const cq=cs.find(c=>c.c.items.some(i=>i.id===m.item)); a('mal','La puerta no deja salir '+m.nom.replace(/ \(.*/,'')+(cq?' de la '+(cq.z.id==='bau'?'baulera, columna ':'columna ')+(cq.i+1):'')+(cor?': queda detrás del cruce de dos hojas. Hacé coincidir la división con el borde de una hoja.':'. Activá el suplemento, invertí la mano de la hoja o corré la división.'),m.item); } });
    const cer=choques(P,M,js,mv,{p:{},c:{}}); if(cer.length) a('mal','Con la puerta cerrada, el tirador toca la hoja. Retirá más los frentes o usá tirador embutido.',cer[0].m.item);
    if(M.retFr>0&&mv.length) a('info','Los frentes de cajón van '+fmt(M.retFr)+' mm hacia adentro para que el tirador no toque la puerta.'); }
  if(P.puertas.tipo==='corrediza'&&P.puertas.esp<2*P.puertas.gr+14) a('mal','Dos hojas de '+fmt(P.puertas.gr)+' mm no entran en '+fmt(P.puertas.esp)+' mm de profundidad de riel.');
  if(P.puertas.tipo==='bisagra'&&P.puertas.esp<P.puertas.gr+2) a('mal','La hoja de '+fmt(P.puertas.gr)+' mm no entra en los '+fmt(P.puertas.esp)+' mm reservados.');
  if(!cs.some(c=>c.c.items.length)) a('info','El interior está vacío: arrastrá elementos desde la izquierda o elegí una distribución sugerida.');
  return o;
}

/* ---------- distribuciones sugeridas ---------- */
const SUGER={pareja:'Pareja',individual:'Individual',ninos:'Chicos',estantes:'Solo estantes',vacio:'Vacío, solo estructura'};
function proponer(P,tipo){
  const M=med(P), z=M.zonas[0], H=z.y1-z.y0, e=M.e; let n=Math.max(1,Math.ceil(M.Wi/900)); const h=P.puertas.hojas;
  if(P.puertas.tipo==='corrediza'){ n=h; while(M.Wi/n>900) n+=h; } if(M.Wi/n<420&&n>1) n=Math.max(1,Math.floor(M.Wi/450)); if(tipo==='vacio'&&n<2&&M.Wi>900) n=2;
  /* pilas de abajo hacia arriba */
  const R={C:[['cajonera',760,{n:4}],['barral',1060],['fijo']],L:[['corredera'],['fijo'],['barral',1600,{uso:'largo'}],['fijo']],D:[['barral',850,{uso:'pantalon'}],['fijo'],['barral',1050],['fijo']],E:[['cajonera',520,{n:3}],['repite',340]],S:[['repite',340]],N:[['cajonera',560,{n:3}],['barral',760,{uso:'ninos'}],['fijo'],['repite',300]]};
  const pat={pareja:['C','D','L','E'],individual:['C','L','E'],ninos:['N','S','N','D'],estantes:['S'],vacio:['']}[tipo]||[''];
  const cols=Array.from({length:n},(_,i)=>{ const c={id:nid(),w:1,items:[]}; let y=0; (R[pat[i%pat.length]]||[]).forEach(([t,hh,o])=>{ if(t==='repite'){ while(y+hh+e<H-200){ c.items.push({id:nid(),tipo:'fijo',y:y+hh,h:e}); y+=hh+e; } return; }
      if(t==='fijo'){ if(H-y>e+120){ c.items.push({id:nid(),tipo:'fijo',y,h:e}); y+=e; } return; } const q=hh||TIPOS[t].alto(P); let alt=q; if(y+q>H){ if(t!=='barral'||H-y<650) return; alt=H-y; } c.items.push({id:nid(),tipo:t,y,h:alt,...(o||{})}); y+=alt+(t==='corredera'?200:0); }); return c; });
  /* con corredizas de dos hojas y columnas pares, la división cae en el cruce */
  P.zonas.inf.cols=cols; P.zonas.bau.cols=[{id:nid(),w:1,items:[]}]; return revisar(P);
}
