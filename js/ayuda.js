"use strict";
/* =====================================================================
   AYUDA — muestra docs/manual.md y busca adentro, sin tildes ni mayúsculas.
   ===================================================================== */
const Ayuda=(()=>{
  const q=s=>document.querySelector(s), norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); let sec=null;
  const VAC=new Set('como para que por con los las del una uno unos unas sin este esta hay tengo puedo quiero hacer hago donde cuando cual desde hasta algo muy mas'.split(' '));
  const inl=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<kbd>$1</kbd>');
  const md=t=>{ let h='', l=null; const cie=()=>{ if(l){ h+=`</${l}>`; l=null; } }; t.split('\n').forEach(x=>{ let m; if((m=x.match(/^(-|\d+\.) (.*)/))){ const k=m[1]==='-'?'ul':'ol'; if(l!==k){ cie(); h+=`<${k}>`; l=k; } h+=`<li>${inl(m[2])}</li>`; } else { cie(); if((m=x.match(/^### (.*)/))) h+=`<h4>${inl(m[1])}</h4>`; else if(x.trim()) h+=`<p>${inl(x)}</p>`; } }); cie(); return h; };
  async function cargar(){ if(sec) return; const r=await fetch('docs/manual.md?v='+APP_VERSION); if(!r.ok) throw new Error(r.status); sec=(await r.text()).split(/^## /m).slice(1).map(s=>{ const i=s.indexOf('\n'); return {t:s.slice(0,i).trim(),c:s.slice(i+1).trim()}; }); }
  function pintar(){ const b=norm(q('#ayQ').value).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!VAC.has(w)).map(w=>w.length>5?w.slice(0,-2):w); let l=sec.map((s,i)=>({s,i,n:0})); if(b.length){ l.forEach(x=>{ const t=norm(x.s.t), c=norm(x.s.c); b.forEach(w=>x.n+=(t.includes(w)?5:0)+(c.includes(w)?1:0)); }); l=l.filter(x=>x.n).sort((a,c)=>c.n-a.n); }
    q('#ayC').innerHTML=l.length?l.map((x,i)=>`<details${b.length&&i<2||!b.length&&i===0?' open':''}><summary>${esc(x.s.t)}</summary>${md(x.s.c)}</details>`).join(''):'<p>No encontré eso en el manual. Probá con otra palabra: por ejemplo, «cotas», «tapacanto» o «puertas».</p>'; }
  async function abrir(){ const d=q('#ayu'); if(!d.open) d.showModal(); try{ await cargar(); pintar(); }catch(e){ q('#ayC').innerHTML='<p>No se pudo abrir el manual. Revisá la conexión y probá de nuevo.</p>'; } }
  q('#ayQ').addEventListener('input',()=>sec&&pintar()); q('#ayX').addEventListener('click',()=>q('#ayu').close());
  return {abrir};
})();
