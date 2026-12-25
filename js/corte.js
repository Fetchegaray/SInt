"use strict";
/* =====================================================================
   HOJA DE CORTE — acomoda las piezas en placas enteras.
   Todos los cortes son de lado a lado (guillotina), como trabaja la
   seccionadora. Si el diseño tiene veta, la pieza no se gira.
   ===================================================================== */
const Corte=(()=>{
  let clave='', res=null;
  function una(ps,W,H,k,ord,reg,fit,girar){
    const pl=[], pzs=ps.slice().sort(ord);
    for(const p of pzs){ let m=null;
      const prueba=(q,iq)=>q.libres.forEach((f,i)=>{ [[p.cL,p.cA,false],...(girar&&!p.veta?[[p.cA,p.cL,true]]:[])].forEach(([a,b,g])=>{ const w=a+k,h=b+k; if(w>f.w+.01||h>f.h+.01) return; const dw=f.w-w, dh=f.h-h, s=(fit===0?Math.min(dw,dh):fit===1?f.w*f.h-w*h:Math.max(dw,dh))+iq*1e7; if(!m||s<m.s) m={s,q,i,w,h,a,b,g,dw,dh}; }); });
      pl.forEach(prueba);
      if(!m){ const q={libres:[{x:0,y:0,w:W+k,h:H+k}],pz:[]}; prueba(q,pl.length); if(!m) return null; pl.push(q); }
      const f=m.q.libres.splice(m.i,1)[0]; m.q.pz.push({p,x:f.x,y:f.y,w:m.a,h:m.b,g:m.g});
      const hor=reg===0?m.dw<m.dh:reg===1?m.dw>=m.dh:reg===2?m.w*m.dh>m.dw*m.h:reg===3; /* corte horizontal primero */
      const A=hor?{x:f.x+m.w,y:f.y,w:m.dw,h:m.h}:{x:f.x+m.w,y:f.y,w:m.dw,h:f.h}, B=hor?{x:f.x,y:f.y+m.h,w:f.w,h:m.dh}:{x:f.x,y:f.y+m.h,w:m.w,h:m.dh};
      [A,B].forEach(r=>{ if(r.w>k+5&&r.h>k+5) m.q.libres.push(r); });
    }
    return pl;
  }
  /* menos placas; a igualdad, el retazo libre más grande */
  const nota=pl=>pl.length*1e9-Math.max(...pl[pl.length-1].libres.map(f=>f.w*f.h),0);
  function mejor(ps,W,H,k,girar){ let b=null; const O=[(a,c)=>c.cL*c.cA-a.cL*a.cA,(a,c)=>c.cA-a.cA||c.cL-a.cL,(a,c)=>c.cL-a.cL||c.cA-a.cA,(a,c)=>Math.max(c.cL,c.cA)-Math.max(a.cL,a.cA),(a,c)=>(c.cL+c.cA)-(a.cL+a.cA)];
    const va=(o)=>{ for(let r=0;r<5;r++) for(let f=0;f<3;f++){ const pl=una(ps,W,H,k,o,r,f,girar); if(pl){ const s=nota(pl); if(!b||s<b.s) b={s,pl}; } } };
    O.forEach(va); let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647; const t=Date.now(); for(let i=0;i<60&&Date.now()-t<350;i++){ ps.forEach(p=>p.q=p.cL*p.cA*(.6+.8*rnd())); va((a,c)=>c.q-a.q); } return b&&b.pl; }
  function calcular(P,T){
    const c=JSON.stringify([P.hueco,P.puertas,P.bau,P.est,P.mat,P.caj,P.corte,P.zonas]); if(c===clave) return res;
    const dp=despiece(P,T||armar(P)), gs=new Map(); dp.forEach(p=>{ const g=gs.get(p.grupo)||{id:p.grupo,n:p.matN,e:p.e,fon:p.fon,veta:p.veta,ps:[],no:[]}; g.ps.push(p); gs.set(p.grupo,g); });
    const grupos=[...gs.values()].map(g=>{ const [L,A]=g.fon?P.mat.fonPlaca:P.mat.placa, r=g.fon?0:P.corte.refil, W=L-2*r, H=A-2*r, us=[];
      g.ps.forEach(p=>{ const cabe=p.cL<=W&&p.cA<=H||P.corte.girar&&!p.veta&&p.cA<=W&&p.cL<=H; if(!cabe) g.no.push(p); else for(let i=0;i<p.cant;i++) us.push({...p}); });
      const pl=us.length?mejor(us,W,H,P.corte.kerf,P.corte.girar)||[]:[];
      const usado=suma(us,p=>p.cL*p.cA), placas=pl.map(q=>({pz:q.pz.map(z=>({...z,x:z.x+r,y:z.y+r})),ret:q.libres.map(f=>({x:f.x+r,y:f.y+r,w:Math.min(f.w,W-f.x),h:Math.min(f.h,H-f.y)})).filter(f=>f.w>=150&&f.h>=150),uso:suma(q.pz,z=>z.w*z.h)/(L*A)}));
      return {...g,L,A,r,placas,m2:usado/1e6,uso:placas.length?usado/(L*A*placas.length):0,kg:usado/1e6*g.e*(g.fon?.9:MAT[P.mat.tipo].dens/1000)}; });
    clave=c; return res={grupos,dp};
  }
  return {calcular};
})();
