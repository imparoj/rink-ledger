
// Share-link codec for My Rink (me/#f=t:TOR,p:8478402). Kept separate so tests can run it under node.
(function(g){
 const MAX=25,TOK=/^(t:[A-Z]{2,3}|p:\d{5,10})$/;
 function enc(f){const out=[];(f||[]).forEach(x=>{if(!x)return;const t=(x.kind==='team'?'t:':x.kind==='player'?'p:':'?')+x.id;if(TOK.test(t)&&out.indexOf(t)<0&&out.length<MAX)out.push(t);});return out.join(',');}
 function dec(s){const out=[],seen={};String(s||'').split(',').forEach(t=>{t=t.trim();if(!TOK.test(t)||seen[t]||out.length>=MAX)return;seen[t]=1;out.push({kind:t[0]==='t'?'team':'player',id:t.slice(2)});});return out;}
 g.RL_SHARE={MAX,enc,dec};
})(typeof window!=='undefined'?window:globalThis);

(function(){
 const R=document.body.dataset.root;
 // search
 const idx=window.RL_SEARCH||[];
 document.querySelectorAll('.search').forEach(wrap=>{const box=wrap.querySelector('.qbox'),res=wrap.querySelector('.sres');if(!box||!res)return;
  box.addEventListener('input',()=>{const q=box.value.trim().toLowerCase();if(q.length<2){res.style.display='none';return;}
   const hits=idx.filter(x=>x.n.toLowerCase().includes(q)).slice(0,8);
   res.innerHTML=hits.map(h=>`<a href="${R}${h.u}index.html"><span>${h.n}</span><small>${h.t}</small></a>`).join('')||'<a><small>No match</small></a>';res.style.display='block';});
  box.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=res.querySelector('a[href]');if(a)location.href=a.href;}});
  document.addEventListener('click',e=>{if(!res.contains(e.target)&&e.target!==box)res.style.display='none';});});
 // game cards: click to expand the full breakdown (one open at a time)
 // edge page tabs and the day picker (kept out of inline scripts/handlers so a strict CSP can apply)
 document.querySelectorAll('.esec').forEach(s=>{const bs=s.querySelectorAll('.etabs .tab');bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.classList.toggle('on',x===b));s.querySelectorAll('.epane').forEach(p=>{p.hidden=p.dataset.b!==b.dataset.b;});}));});
 document.querySelectorAll('select[data-nav]').forEach(s=>s.addEventListener('change',()=>{location.href=s.value||s.dataset.nav;}));
 document.querySelectorAll('.game').forEach(card=>{
  const face=card.querySelector('.gface'),det=card.querySelector('.gd');if(!face||!det)return;
  const set=(open)=>{card.classList.toggle('open',open);det.hidden=!open;face.setAttribute('aria-expanded',open);};
  const toggle=()=>{const open=!card.classList.contains('open');document.querySelectorAll('.game.open').forEach(c=>{if(c!==card){c.classList.remove('open');c.querySelector('.gd').hidden=true;c.querySelector('.gface').setAttribute('aria-expanded','false');}});
   set(open);if(open)card.scrollIntoView({behavior:'smooth',block:'start'});};
  face.addEventListener('click',e=>{if(e.target.closest('a'))return;toggle();});
  face.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  det.querySelector('.gd-close').addEventListener('click',()=>{set(false);face.focus();});
 });
 // ---------- My Rink: follows, saved comparisons and theme, kept only in this browser (localStorage). Nothing is sent anywhere.
 const KEY='rl_profile',MAX=window.RL_SHARE.MAX,MAXS=10;
 const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 let canStore=true;try{localStorage.setItem('rl_probe','1');localStorage.removeItem('rl_probe');}catch(e){canStore=false;}
 // the site's own id list (search index): every imported, shared or saved id is checked against it
 const IX={};idx.forEach(h=>{const m=/^(team|player|goalie)\/([A-Za-z0-9]+)\/$/.exec(h.u||'');if(m)IX[(m[1]==='team'?'t:':'p:')+m[2]]=h;});
 const look=(kind,id)=>IX[(kind==='team'?'t:':'p:')+id];
 function entry(kind,id){const h=look(kind,id);if(!h)return null;return {kind,id:String(id),name:h.n,url:h.u,team:kind==='team'?String(id):String(h.t).split(' · ')[0]};}
 const URL_OK=/^(team|player|goalie)\/[A-Za-z0-9]+\/$/,ID_OK=/^[A-Za-z0-9]{2,12}$/;
 const blank=()=>({v:2,follows:[],saved:[],theme:'system',team:''});
 function norm(p){const b=blank();if(!p||typeof p!=='object')return b;   // also migrates the old preview profile (drops name/signedIn)
  if(Array.isArray(p.follows))p.follows.forEach(x=>{if(!x||(x.kind!=='team'&&x.kind!=='player')||!ID_OK.test(String(x.id))||b.follows.length>=MAX)return;
   if(b.follows.some(y=>y.kind===x.kind&&y.id===String(x.id)))return;const e=entry(x.kind,x.id);
   b.follows.push(e||{kind:x.kind,id:String(x.id),name:String(x.name||x.id).slice(0,60),url:URL_OK.test(x.url)?x.url:'',team:String(x.team||'').slice(0,3),gone:true});});
  if(Array.isArray(p.saved))p.saved.forEach(s=>{if(!s||!Array.isArray(s.ids)||b.saved.length>=MAXS)return;const ids=s.ids.map(String).filter(i=>/^\d{5,10}$/.test(i)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
   if(ids.length&&!b.saved.some(y=>y.ids.join()===ids.join()))b.saved.push({ids,t:typeof s.t==='string'?s.t.slice(0,30):''});});
  if(['light','dark','system'].includes(p.theme))b.theme=p.theme;if(typeof p.team==='string'&&/^[A-Z]{2,3}$/.test(p.team)&&look('team',p.team))b.team=p.team;return b;}
 const getP=()=>{try{return norm(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){return blank();}};
 const putP=(p)=>{const q=norm(p);q.follows.forEach(x=>delete x.gone);try{localStorage.setItem(KEY,JSON.stringify(q));document.dispatchEvent(new CustomEvent('rl-local-change'));return true;}catch(e){alert('Your browser is blocking site storage (private browsing or strict privacy settings can do this), so this cannot be saved here.');return false;}};
 const has=(p,kind,id)=>p.follows.some(x=>x.kind===kind&&x.id===String(id));
 function applyTheme(t){if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;}
 function render(){const p=getP();const a=document.getElementById('acct');
  if(a){const n=p.follows.length;a.classList.toggle('in',n>0);a.title=n?`My Rink: ${n} followed`:'My Rink: follow teams and players';}
  document.querySelectorAll('.follow[data-kind]').forEach(b=>{const on=has(p,b.dataset.kind,b.dataset.id);b.setAttribute('aria-pressed',on);b.querySelector('.st').textContent=on?'★':'☆';b.querySelector('.ft').textContent=on?'Following':'Follow';});
  const mine=new Set(p.follows.map(x=>x.team));
  document.querySelectorAll('.game[data-teams]').forEach(c=>c.classList.toggle('mine',c.dataset.teams.split(' ').some(t=>mine.has(t))));
  if(document.getElementById('me'))renderMe(p);
  if(saveBtn)updSave();}
 document.addEventListener('rl-remote-change',()=>render());   // assets/sync.js (only when account sync is built) changed the list
 document.querySelectorAll('.follow[data-kind]').forEach(b=>b.addEventListener('click',()=>{const p=getP();const i=p.follows.findIndex(x=>x.kind===b.dataset.kind&&x.id===b.dataset.id);
  if(i>=0)p.follows.splice(i,1);else{if(p.follows.length>=MAX){alert(`You can follow up to ${MAX} teams and players. Unfollow one first.`);return;}
   p.follows.push(entry(b.dataset.kind,b.dataset.id)||{kind:b.dataset.kind,id:b.dataset.id,name:b.dataset.name,url:b.dataset.url,team:b.dataset.team});}
  if(putP(p))render();}));
 // saved comparisons: a button on the Compare page
 const cmpChips=document.getElementById('cmp-chips');let saveBtn=null;
 const cmpIds=()=>{const C=window.RL_COMPARE;if(!C)return [];return location.hash.replace('#','').split(',').filter(x=>C.p[x]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);};
 function updSave(){const ids=cmpIds(),p=getP(),on=ids.length>1&&p.saved.some(s=>s.ids.join()===ids.join());saveBtn.parentNode.hidden=ids.length<2;
  saveBtn.setAttribute('aria-pressed',on);saveBtn.innerHTML=on?'<span class="st">★</span> Saved to My Rink':'<span class="st">☆</span> Save this comparison';}
 if(cmpChips&&window.RL_COMPARE){const w=document.createElement('div');w.className='cmp-actions';w.hidden=true;
  w.innerHTML=`<button type="button" class="follow cmp-save"></button><a class="muted" href="${R}me/index.html">Saved comparisons are on My Rink →</a>`;cmpChips.after(w);saveBtn=w.querySelector('button');
  saveBtn.addEventListener('click',()=>{const ids=cmpIds();if(ids.length<2)return;const p=getP();const i=p.saved.findIndex(s=>s.ids.join()===ids.join());
   if(i>=0)p.saved.splice(i,1);else{if(p.saved.length>=MAXS){alert(`You can save up to ${MAXS} comparisons. Remove one on My Rink first.`);return;}const d=new Date();p.saved.unshift({ids,t:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});}
   if(putP(p))updSave();});
  document.addEventListener('rl-compare',updSave);window.addEventListener('hashchange',updSave);}
 // My Rink page
 const pl=(n,one,many)=>n+' '+(n===1?one:many);
 function msg(t){const m=document.getElementById('me-msg');if(m)m.textContent=t;}
 function renderMe(p){const D=JSON.parse(document.getElementById('me-data').textContent);
  document.getElementById('me-nostore').hidden=canStore;
  const T=p.follows.filter(x=>x.kind==='team'),P=p.follows.filter(x=>x.kind==='player');const fol=new Set(p.follows.map(x=>x.team));
  const link=x=>x.url&&!x.gone?`<a href="${R}${esc(x.url)}index.html">${esc(x.name)}</a>`:`${esc(x.name)} <small>(no longer listed)</small>`;
  const list=(arr,sub)=>arr.length?'<ul class="flist">'+arr.map(x=>`<li><span>${link(x)} <small>${sub(x)}</small></span><button type="button" data-un="${esc(x.kind)}|${esc(x.id)}">Unfollow</button></li>`).join('')+'</ul>':'';
  document.getElementById('me-teams').innerHTML=list(T,x=>{const t=D.teams[x.id];return t?`#${t.rank} · ${t.record}${t.playoff!=null?' · '+Math.round(t.playoff*100)+'% playoffs':''}`:'';})||'<p class="empty">No teams yet. Use the ☆ Follow button on any team page.</p>';
  document.getElementById('me-players').innerHTML=list(P,x=>esc(x.team))||'<p class="empty">No players yet. Use the ☆ Follow button on any player or goalie page.</p>';
  const g=D.games.filter(x=>fol.has(x.a)||fol.has(x.h));
  document.getElementById('me-games').innerHTML=g.map(x=>{const tm=new Date(x.t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return `<div class="card"><div class="muted" style="font-size:12px">${tm}</div><div class="teams"><span class="nm">${esc(x.an)}</span><b>${Math.round(x.pa*100)}%</b></div><div class="teams"><span class="nm">${esc(x.hn)}</span><b>${Math.round((1-x.pa)*100)}%</b></div><a class="muted" href="${R}games/index.html">Full breakdown in Predictions →</a></div>`;}).join('')||`<p class="empty">${p.follows.length?'None of your teams play tonight.':'Follow a team to see its games here.'}</p>`;
  const nm=id=>{const h=look('player',id);return h?h.n:'Player '+id+' (no longer listed)';};
  document.getElementById('me-saved').innerHTML=p.saved.length?'<ul class="flist">'+p.saved.map((s,i)=>`<li><span><a href="${R}compare/index.html#${s.ids.join(',')}">${s.ids.map(id=>esc(nm(id))).join(' vs ')}</a>${s.t?` <small>saved ${esc(s.t)}</small>`:''}</span><button type="button" data-unsave="${i}">Remove</button></li>`).join('')+'</ul>':`<p class="empty">No saved comparisons. Pick two or three skaters on <a href="${R}compare/index.html">Compare</a> and press Save.</p>`;
  document.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{const[k,id]=b.dataset.un.split('|');const q=getP();q.follows=q.follows.filter(x=>!(x.kind===k&&x.id===id));if(putP(q))render();});
  document.querySelectorAll('[data-unsave]').forEach(b=>b.onclick=()=>{const q=getP();q.saved.splice(+b.dataset.unsave,1);if(putP(q))render();});
  const st=document.getElementById('set-team'),th=document.getElementById('set-theme');st.value=p.team||'';th.value=p.theme||'system';}
 function shared(){const h=location.hash;if(h.indexOf('#f=')!==0)return [];let s=h.slice(3);try{s=decodeURIComponent(s);}catch(e){}
  return window.RL_SHARE.dec(s).map(x=>entry(x.kind,x.id)).filter(Boolean);}
 function renderShared(){const box=document.getElementById('me-shared');if(!box)return;const items=shared();box.hidden=!location.hash.startsWith('#f=');if(box.hidden)return;
  const p=getP(),fresh=items.filter(x=>!has(p,x.kind,x.id));
  box.querySelector('.shared-list').innerHTML=items.length?'<ul class="flist">'+items.map(x=>`<li><span><a href="${R}${esc(x.url)}index.html">${esc(x.name)}</a> <small>${x.kind==='team'?'Team':esc(x.team)}</small></span><small>${has(p,x.kind,x.id)?'Already following':''}</small></li>`).join('')+'</ul>':'<p class="empty">This link has no teams or players we recognise.</p>';
  box.querySelector('.shared-n').textContent=items.length===1?'1 team or player':items.length+' teams and players';
  const add=document.getElementById('shared-add');add.hidden=!fresh.length;add.textContent=fresh.length===items.length?'Add to my follows':`Add the ${fresh.length} new to my follows`;}
 const closeShared=()=>{try{history.replaceState(null,'',location.pathname+location.search);}catch(e){location.hash='';}renderShared();};
 if(document.getElementById('me')){
  document.getElementById('shared-add').onclick=()=>{const p=getP();let n=0,full=0;shared().forEach(x=>{if(has(p,x.kind,x.id))return;if(p.follows.length>=MAX){full++;return;}p.follows.push(x);n++;});
   if(putP(p)){closeShared();render();msg(`Added ${n} to your follows.`+(full?` ${full} skipped: the limit is ${MAX}.`:''));}};
  document.getElementById('shared-no').onclick=closeShared;
  window.addEventListener('hashchange',renderShared);
  document.getElementById('set-team').onchange=e=>{const q=getP();q.team=e.target.value;if(q.team&&!has(q,'team',q.team)&&q.follows.length<MAX){const t=entry('team',q.team);if(t)q.follows.unshift(t);}if(putP(q))render();};
  document.getElementById('set-theme').onchange=e=>{const q=getP();q.theme=e.target.value;if(putP(q))applyTheme(q.theme);};
  document.getElementById('me-export').onclick=()=>{const p=getP();
   const data={app:'rink-ledger',format:1,exported:new Date().toISOString(),follows:p.follows.map(x=>({kind:x.kind,id:x.id,name:x.name})),saved:p.saved,theme:p.theme,team:p.team};
   const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='rink-ledger-my-rink.json';
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);msg(`Exported ${pl(p.follows.length,'follow','follows')} and ${pl(p.saved.length,'saved comparison','saved comparisons')} to a file.`);};
  const imp=document.getElementById('me-import-file');
  document.getElementById('me-import').onclick=()=>imp.click();
  imp.onchange=()=>{const f=imp.files&&imp.files[0];imp.value='';if(!f)return;
   if(f.size>200000){msg("That file is too large to be a Rink Ledger export.");return;}
   const rd=new FileReader();rd.onload=()=>{let d=null;try{d=JSON.parse(rd.result);}catch(e){}
    if(!d||d.app!=='rink-ledger'||!Array.isArray(d.follows)){msg("That file isn't a Rink Ledger export, so nothing was imported.");return;}
    const p=getP();let n=0,skip=0,full=0,ns=0;
    d.follows.forEach(x=>{const e=x&&(x.kind==='team'||x.kind==='player')&&ID_OK.test(String(x.id))?entry(x.kind,String(x.id)):null;
     if(!e){skip++;return;}if(has(p,e.kind,e.id))return;if(p.follows.length>=MAX){full++;return;}p.follows.push(e);n++;});
    (Array.isArray(d.saved)?d.saved:[]).forEach(s=>{if(!s||!Array.isArray(s.ids))return;const ids=s.ids.map(String).filter(i=>look('player',i)).slice(0,3);
     if(ids.length<2||p.saved.some(y=>y.ids.join()===ids.join())||p.saved.length>=MAXS)return;p.saved.push({ids,t:typeof s.t==='string'?s.t.slice(0,10):''});ns++;});
    if(['light','dark','system'].includes(d.theme))p.theme=d.theme;if(typeof d.team==='string'&&look('team',d.team))p.team=d.team;
    if(putP(p)){applyTheme(p.theme);render();msg(`Imported ${pl(n,'new follow','new follows')} and ${pl(ns,'saved comparison','saved comparisons')}.`+(skip?` ${skip} not recognised, skipped.`:'')+(full?` ${full} skipped: the limit is ${MAX}.`:''));}};
   rd.onerror=()=>msg('That file could not be read.');rd.readAsText(f);};
  document.getElementById('me-share').onclick=()=>{const p=getP();if(!p.follows.length){msg('Follow a team or player first, then make a link.');return;}
   const url=location.href.split('#')[0]+'#f='+window.RL_SHARE.enc(p.follows);const o=document.getElementById('me-share-url');o.hidden=false;o.value=url;o.focus();o.select();
   const done=()=>msg('Link copied. Anyone who opens it sees the teams and players you follow, and nothing else.');
   try{navigator.clipboard.writeText(url).then(done,()=>msg('Copy the link above. Anyone who opens it sees the teams and players you follow, and nothing else.'));}catch(e){msg('Copy the link above.');}};
  document.getElementById('delete').onclick=()=>{if(confirm('Remove everything you follow, your saved comparisons and your settings (theme, favorite team, leaderboard columns) from this browser? This cannot be undone (unless you exported a file).')){document.dispatchEvent(new CustomEvent('rl-wipe'));try{Object.keys(localStorage).filter(k=>k.indexOf('rl_')===0).forEach(k=>localStorage.removeItem(k));}catch(e){}applyTheme('system');render();msg('Removed. This site keeps nothing about you in this browser now.');}};
  renderShared();}
 render();
 // leaderboards
 function color(p){if(p==null)return null;const lo=[54,97,173],mid=[167,173,181],hi=[210,45,73];const t=p/100;const[a,b,f]=t<.5?[lo,mid,t*2]:[mid,hi,(t-.5)*2];return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')})`;}
 function fmt(v,k){if(v==null||Number.isNaN(v))return '–';switch(k){case 'pct1':return (v*100).toFixed(1)+'%';case 'pct0':return Math.round(v*100)+'%';case 'sv':return v.toFixed(3).replace(/^0/,'');case 'pm':return (v>=0?'+':'')+v.toFixed(1);case 'i':return Math.round(v);case '2':return v.toFixed(2);case 'toi':{const m=Math.floor(v);return m+':'+String(Math.round((v-m)*60)).padStart(2,'0');}default:return v.toFixed(1);}}
 document.querySelectorAll('[data-board]').forEach(el=>{
  const name=el.dataset.board,cfg=window['RL_BOARD_'+name];if(!cfg)return;
  const keys=cfg.keys,data=cfg.rows.map(a=>{const o={};keys.forEach((k,i)=>o[k]=a[i]);return o;});
  const st={sort:cfg.sort,dir:-1};
  const f=el.querySelector('.filters'),tb=el.querySelector('tbody'),th=el.querySelector('thead tr');
  const opt=cfg.cols.filter(c=>!c.fx),store='rl_cols_'+name;
  let on=new Set(opt.map(c=>c.k)),preset='All';
  try{const s=JSON.parse(localStorage.getItem(store)||'null');if(s&&Array.isArray(s.on)){on=new Set(s.on.filter(k=>opt.some(c=>c.k===k)));preset=s.preset||'';}}catch(e){}
  const vis=()=>cfg.cols.filter(c=>c.fx||on.has(c.k));
  function save(){try{localStorage.setItem(store,JSON.stringify({on:[...on],preset:preset}));}catch(e){}}
  // column chooser
  const pre=Object.assign({All:opt.map(c=>c.k)},cfg.presets||{}),names=Object.keys(cfg.presets||{}).concat(['All']);
  const bar=document.createElement('div');bar.className='colbar';
  bar.innerHTML=`<details class="colpick"><summary>Columns</summary><div class="colbox"><div class="presets">${names.map(n=>`<button type="button" data-p="${n}">${n==='All'?'All columns':n}</button>`).join('')}</div><div class="colist">${opt.map(c=>`<label><input type="checkbox" data-col="${c.k}"> ${c.h}</label>`).join('')}</div></div></details>`;
  f.after(bar);
  function sync(){bar.querySelectorAll('[data-col]').forEach(i=>i.checked=on.has(i.dataset.col));bar.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===preset));}
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;preset=b.dataset.p;on=new Set(pre[preset]);save();sync();head();draw();});
  bar.addEventListener('change',e=>{const c=e.target.dataset.col;if(!c)return;if(e.target.checked)on.add(c);else on.delete(c);preset='';save();sync();head();draw();});
  document.addEventListener('click',e=>{const d=bar.querySelector('details');if(d.open&&!bar.contains(e.target))d.open=false;});
  function head(){
   th.innerHTML=vis().map(c=>`<th class="${c.l?'l':''}" data-k="${c.k}">${c.h}</th>`).join('');
   th.querySelectorAll('th').forEach(h=>h.onclick=()=>{const k=h.dataset.k;if(k==='#')return;st.dir=st.sort===k?-st.dir:(cfg.cols.find(c=>c.k===k).l?1:-1);st.sort=k;draw();});}
  f.addEventListener('input',draw);
  function draw(){const v={};f.querySelectorAll('[name]').forEach(i=>v[i.name]=i.type==='checkbox'?i.checked:i.value);
   const cols=vis();
   let rows=data.filter(r=>(!v.season||String(r.season)===v.season)&&(!v.grp||v.grp==='all'||r.grp===v.grp)&&(!v.team||v.team==='all'||r.team===v.team)&&(!v.qual||r.qual)&&(!v.mingp||(r.gamesPlayed||0)>=+v.mingp)&&(!v.name||r.name.toLowerCase().includes(v.name.toLowerCase())));
   rows.sort((a,b)=>{const x=a[st.sort],y=b[st.sort];if(x==null)return 1;if(y==null)return -1;return (x>y?1:x<y?-1:0)*st.dir;});
   th.querySelectorAll('th').forEach(h=>h.dataset.dir=h.dataset.k===st.sort?(st.dir<0?'desc':'asc'):'');
   tb.innerHTML=rows.slice(0,400).map((r,i)=>'<tr>'+cols.map(c=>{let val=c.k==='#'?i+1:r[c.k];
     if(c.link)return `<td class="l"><a href="${R}${r.url}index.html">${r.name}</a></td>`;
     const p=c.p?r['p_'+c.k]:null;const bg=p!=null?color(p):null;
     return `<td class="${c.l?'l':''}${bg?' c':''}"${bg?` style="background:${bg}"`:''}>${c.f?fmt(val,c.f):(val??'–')}</td>`;}).join('')+'</tr>').join('')||`<tr><td class="l" colspan="${cols.length}">No players match.</td></tr>`;}
  sync();head();draw();});
})();
