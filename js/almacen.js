"use strict";
/* =====================================================================
   ALMACÉN — misma interfaz para los dos destinos: listar, leer, guardar,
   borrar y recuperar. Sin sesión, este navegador; con sesión, la base
   de la empresa (ver Sesion). Los dos llevan número de revisión.
   ===================================================================== */
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
const AlmacenLocal=(()=>{
  const K='sint.proyectos', lee=()=>{ try{ return JSON.parse(localStorage.getItem(K)||'{}')||{}; }catch(e){ return {}; } }, pon=m=>localStorage.setItem(K,JSON.stringify(m));
  return { remoto:false,
    async listar(pap){ return Object.values(lee()).filter(r=>!!r.borrado===!!pap).map(r=>({...r,mini:r.datos})).sort((a,b)=>b.actualizado.localeCompare(a.actualizado)); },
    async leer(id){ const r=lee()[id]; if(!r) throw new Error('Ese placard ya no está en este navegador.'); return r; },
    async guardar(p){ const m=lee(), rev=((m[p.id]||{}).rev||0)+1; m[p.id]={...p,rev,actualizado:new Date().toISOString()}; pon(m); return {ok:true,rev}; },
    async borrar(id){ const m=lee(); if(!m[id]) return; if(m[id].borrado) delete m[id]; else m[id].borrado=new Date().toISOString(); pon(m); },
    async recuperar(id){ const m=lee(); if(m[id]) delete m[id].borrado; pon(m); } };
})();
