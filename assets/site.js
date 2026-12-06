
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
 document.querySelectorAll('.game').forEach(card=>{
  const face=card.querySelector('.gface'),det=card.querySelector('.gd');if(!face||!det)return;
  const set=(open)=>{card.classList.toggle('open',open);det.hidden=!open;face.setAttribute('aria-expanded',open);};
  const toggle=()=>{const open=!card.classList.contains('open');document.querySelectorAll('.game.open').forEach(c=>{if(c!==card){c.classList.remove('open');c.querySelector('.gd').hidden=true;c.querySelector('.gface').setAttribute('aria-expanded','false');}});
   set(open);if(open)card.scrollIntoView({behavior:'smooth',block:'start'});};
  face.addEventListener('click',e=>{if(e.target.closest('a'))return;toggle();});
  face.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  det.querySelector('.gd-close').addEventListener('click',()=>{set(false);face.focus();});
 });
 // ---------- profiles (preview: stored in this browser only)
 const KEY='rl_profile',MAX=25;
 const getP=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}};
 const putP=(p)=>{try{localStorage.setItem(KEY,JSON.stringify(p));return true;}catch(e){alert('Your browser is blocking saved data, so a profile cannot be kept here.');return false;}};
 const signedIn=()=>{const p=getP();return p&&p.signedIn?p:null;};
 const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const dlg=document.getElementById('signin');let after=null;
 function openSignin(then){after=then||null;const p=getP();const f=dlg.querySelector('form');f.reset();if(p){f.name.value=p.name||'';f.team.value=p.team||'';}dlg.showModal();}
 dlg&&dlg.addEventListener('close',()=>{if(dlg.returnValue!=='ok')return;const f=dlg.querySelector('form');const old=getP()||{follows:[],theme:'system'};
  const name=f.name.value.trim();const p={...old,name,team:f.team.value,signedIn:true,created:old.created||new Date().toISOString()};
  if(p.team&&!p.follows.some(x=>x.kind==='team'&&x.id===p.team)){p.follows.unshift({kind:'team',id:p.team,name:f.team.selectedOptions[0].text,url:'team/'+p.team+'/',team:p.team});}
  if(putP(p)){if(after)after();render();}});
 function render(){const p=signedIn();const a=document.getElementById('acct');
  if(a){a.textContent=p?p.name:'Sign in';a.classList.toggle('in',!!p);a.title=p?'My Rink':'Create a profile';}
  document.querySelectorAll('.follow').forEach(b=>{const on=!!(p&&p.follows.some(x=>x.kind===b.dataset.kind&&String(x.id)===b.dataset.id));b.setAttribute('aria-pressed',on);b.querySelector('.st').textContent=on?'★':'☆';b.querySelector('.ft').textContent=on?'Following':'Follow';});
  const mine=new Set(p?p.follows.flatMap(x=>[x.team]):[]);
  document.querySelectorAll('.game[data-teams]').forEach(c=>c.classList.toggle('mine',c.dataset.teams.split(' ').some(t=>mine.has(t))));
  if(document.getElementById('me-in'))renderMe(p);}
 const acct=document.getElementById('acct');
 acct&&acct.addEventListener('click',e=>{if(!signedIn()){e.preventDefault();openSignin(()=>{location.href=R+'me/index.html';});}});
 document.querySelectorAll('[data-signin]').forEach(b=>b.addEventListener('click',()=>openSignin()));
 document.querySelectorAll('.follow').forEach(b=>b.addEventListener('click',()=>{
  const go=()=>{const p=signedIn();const i=p.follows.findIndex(x=>x.kind===b.dataset.kind&&String(x.id)===b.dataset.id);
   if(i>=0)p.follows.splice(i,1);else{if(p.follows.length>=MAX){alert(`You can follow up to ${MAX} teams and players. Unfollow one first.`);return;}p.follows.push({kind:b.dataset.kind,id:b.dataset.id,name:b.dataset.name,url:b.dataset.url,team:b.dataset.team});}
   putP(p);render();};
  signedIn()?go():openSignin(go);}));
 function renderMe(p){document.getElementById('me-out').hidden=!!p;document.getElementById('me-in').hidden=!p;if(!p)return;
  const D=JSON.parse(document.getElementById('me-data').textContent);document.getElementById('me-name').textContent=p.name;
  const T=p.follows.filter(x=>x.kind==='team'),P=p.follows.filter(x=>x.kind==='player');const fol=new Set(p.follows.map(x=>x.team));
  const list=(arr,sub)=>arr.length?'<ul class="flist">'+arr.map(x=>`<li><span><a href="${R}${esc(x.url)}">${esc(x.name)}</a> <small>${sub(x)}</small></span><button data-un="${esc(x.kind)}|${esc(x.id)}">Unfollow</button></li>`).join('')+'</ul>':'';
  document.getElementById('me-teams').innerHTML=list(T,x=>{const t=D.teams[x.id];return t?`#${t.rank} · ${t.record} · ${t.playoff!=null?Math.round(t.playoff*100)+'% playoffs':''}`:'';})||'<p class="empty">No teams yet. Use the ☆ Follow button on any team page.</p>';
  document.getElementById('me-players').innerHTML=list(P,x=>esc(x.team))||'<p class="empty">No players yet. Use the ☆ Follow button on any player or goalie page.</p>';
  const g=D.games.filter(x=>fol.has(x.a)||fol.has(x.h));
  document.getElementById('me-games').innerHTML=g.map(x=>{const tm=new Date(x.t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return `<div class="card"><div class="muted" style="font-size:12px">${tm}</div><div class="teams"><span class="nm">${esc(x.an)}</span><b>${Math.round(x.pa*100)}%</b></div><div class="teams"><span class="nm">${esc(x.hn)}</span><b>${Math.round((1-x.pa)*100)}%</b></div><a class="muted" href="${R}">Full breakdown on Today →</a></div>`;}).join('')||'<p class="empty">None of your teams play tonight.</p>';
  document.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{const[k,id]=b.dataset.un.split('|');const q=signedIn();q.follows=q.follows.filter(x=>!(x.kind===k&&String(x.id)===id));putP(q);render();});
  const st=document.getElementById('set-team'),th=document.getElementById('set-theme');st.value=p.team||'';th.value=p.theme||'system';
  st.onchange=()=>{const q=signedIn();q.team=st.value;putP(q);};
  th.onchange=()=>{const q=signedIn();q.theme=th.value;putP(q);if(q.theme==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=q.theme;};
  document.getElementById('signout').onclick=()=>{const q=getP();q.signedIn=false;putP(q);location.href=R+'index.html';};
  document.getElementById('delete').onclick=()=>{if(confirm('Delete your profile and everything you follow from this browser?')){try{localStorage.removeItem(KEY);}catch(e){}delete document.documentElement.dataset.theme;location.href=R+'index.html';}};}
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
