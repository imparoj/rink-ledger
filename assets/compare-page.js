
(function(){
 const D=window.RL_COMPARE;if(!D)return;
 const R=document.body.dataset.root,box=document.getElementById('cmp-q'),res=document.getElementById('cmp-res'),chips=document.getElementById('cmp-chips'),out=document.getElementById('cmp-out');
 const MAXP=3,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 function col(p){const lo=[54,97,173],mid=[167,173,181],hi=[210,45,73],t=p/100;const[a,b,f]=t<.5?[lo,mid,t*2]:[mid,hi,(t-.5)*2];return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')})`;}
 function fmt(v,k){if(v==null)return '–';switch(k){case 'pct1':return (v*100).toFixed(1)+'%';case 'pm':return (v>=0?'+':'')+v.toFixed(1);case '2':return v.toFixed(2);case 'toi':{const m=Math.floor(v);return m+':'+String(Math.round((v-m)*60)).padStart(2,'0');}default:return v.toFixed(1);}}
 let sel=[];
 const ids=Object.keys(D.p);
 function fromHash(){sel=location.hash.replace('#','').split(',').filter(x=>D.p[x]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,MAXP);}
 function toHash(){try{history.replaceState(null,'',sel.length?'#'+sel.join(','):location.pathname+location.search);}catch(e){}}
 function draw(){
  document.dispatchEvent(new CustomEvent('rl-compare'));   // site.js updates its Save button
  chips.innerHTML=sel.map(id=>`<span class="chip cchip">${esc(D.p[id].n)} <small>${esc(D.p[id].t)}</small><button type="button" data-rm="${id}" aria-label="Remove ${esc(D.p[id].n)}">×</button></span>`).join('')||'<span class="muted">Search above to add up to 3 skaters.</span>';
  chips.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{sel=sel.filter(x=>x!==b.dataset.rm);toHash();draw();});
  if(!sel.length){out.innerHTML='';return;}
  const cards=sel.map(id=>{const p=D.p[id];
   const bars=D.m.map((m,i)=>{const q=p.q[i],v=fmt(p.v[i],m.f);
    return q==null?`<div class="pb"><span class="pl">${m.l}</span><span class="pt na"></span><span class="pv">${v}</span></div>`:
     `<div class="pb"><span class="pl">${m.l}</span><span class="pt"><span class="pf" style="width:${q}%;background:${col(q)}"></span><span class="pk" style="left:${q}%;background:${col(q)}">${q}</span></span><span class="pv">${v}</span></div>`;}).join('');
   return `<section class="card cmp-card"><h3><a href="${R}player/${id}/index.html">${esc(p.n)}</a></h3><div class="muted">${esc(p.pos)} · ${esc(p.t)} · ${p.gp} GP</div><div class="pbars" style="margin-top:12px">${bars}</div></section>`;}).join('');
  const head='<th class="l">Stat</th>'+sel.map(id=>`<th>${esc(D.p[id].n)}</th>`).join('');
  const rows=D.m.map((m,i)=>{const vals=sel.map(id=>D.p[id].v[i]);const best=sel.length>1&&vals.some(v=>v!=null)?Math.max(...vals.filter(v=>v!=null)):null;
   return `<tr><td class="l">${m.l}</td>`+vals.map(v=>`<td${v!=null&&v===best?' class="best"':''}>${fmt(v,m.f)}</td>`).join('')+'</tr>';}).join('');
  out.innerHTML=`<div class="cmp-grid n${sel.length}">${cards}</div><h2>Key stats</h2><div class="tbl-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
 }
 function suggest(){const q=box.value.trim().toLowerCase();if(q.length<2){res.style.display='none';return;}
  const hits=ids.filter(id=>!sel.includes(id)&&(D.p[id].n.toLowerCase().includes(q)||D.p[id].t.toLowerCase()===q)).sort((a,b)=>D.p[b].gp-D.p[a].gp).slice(0,8);
  res.innerHTML=hits.map(id=>`<a href="#${id}" data-id="${id}"><span>${esc(D.p[id].n)}</span><small>${esc(D.p[id].t)} · ${esc(D.p[id].pos)}</small></a>`).join('')||'<a><small>No match</small></a>';res.style.display='block';}
 function add(id){if(sel.length>=MAXP){alert('Compare up to '+MAXP+' skaters. Remove one first.');return;}if(!sel.includes(id))sel.push(id);box.value='';res.style.display='none';toHash();draw();}
 box.addEventListener('input',suggest);
 box.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=res.querySelector('a[data-id]');if(a)add(a.dataset.id);}});
 res.addEventListener('click',e=>{const a=e.target.closest('a[data-id]');if(!a)return;e.preventDefault();add(a.dataset.id);});
 document.addEventListener('click',e=>{if(!res.contains(e.target)&&e.target!==box)res.style.display='none';});
 window.addEventListener('hashchange',()=>{fromHash();draw();});
 fromHash();draw();
})();
