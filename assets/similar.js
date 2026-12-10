(function(){
 var sec=document.getElementById('similar');if(!sec)return;
 var root=document.body.getAttribute('data-root')||'',kind=sec.getAttribute('data-kind'),pid=sec.getAttribute('data-pid');
 var body=sec.querySelector('.similar-body');
 var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
 var SL=function(s){s=String(s);return s.slice(0,4)+'-'+s.slice(6);};
 var dir=kind==='g'?'goalie/':'player/';
 var link=function(id,name){return id?'<a href="'+root+dir+id+'/index.html">'+esc(name)+'</a>':esc(name);};
 var td=function(v,c){return '<td'+(c?' class="'+c+'"':'')+'>'+v+'</td>';};
 var th=function(v,c){return '<th'+(c?' class="'+c+'"':'')+'>'+v+'</th>';};
 var stats=kind==='g'?['Sv%','GSAx','GP']:['Pts','xG/60','TOI/GP'];
 var pstats=kind==='g'?['Sv%','GP','SA/60']:['G-A','GP','TOI/GP'];
 function nbTable(d){
  var rows=d.nb.map(function(r){
   return '<tr>'+td(link(r[0],r[1]),'l')+td(esc(r[2]))+td(esc(r[3]))+td('<span class="sim">'+r[4].toFixed(0)+'</span>')+td(r[5][0])+td(r[5][1])+td(r[5][2])+td(esc(r[6].join('; ')),'why')+'</tr>';}).join('');
  return '<div class="tbl-wrap"><table><thead><tr>'+th('Player','l')+th('Team')+th('Pos')+th('Similarity')+stats.map(function(s){return th(s);}).join('')+th('Why similar','l')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 }
 function pastTable(d){
  if(!d.past||!d.past.length)return '';
  var rows=d.past.map(function(r){
   return '<tr>'+td(link(r[0],r[1]),'l')+td(r[2])+td(esc(r[3]))+td(esc(r[4]))+td('<span class="sim">'+r[5].toFixed(0)+'</span>')+td(r[6][0])+td(r[6][1])+td(r[6][2])+'</tr>';}).join('');
  return '<h3>Past seasons</h3><div class="tbl-wrap"><table><thead><tr>'+th('Player','l')+th('Season')+th('Team')+th('Pos')+th('Similarity')+pstats.map(function(s){return th(s);}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'
   +'<p class="snote">The closest earlier player-seasons since 2009-10, using only counting stats the NHL has kept for all of them ('+(kind==='g'?'save %, shots against per 60, games played':'goals, assists, shots, hits and blocks per 60, penalty minutes per 60, ice time per game')+'), each measured against that season\'s league. Each past player is listed once, in his closest season.</p>';
 }
 function render(d){
  var g=d.grp==='G'?'goalies':d.grp==='D'?'defensemen':'forwards';
  body.innerHTML='<p class="snote">The six closest '+g+' in '+SL(d.season)+' out of '+d.n+' with enough games, by playing style and results. Similarity runs from 0 to 100 (100 is identical). <a href="'+root+'methods/index.html">How it is calculated</a>.</p>'
   +nbTable(d)+pastTable(d);
 }
 window.RL_SIMILAR=function(id,d){if(String(id)!==String(pid))return;try{render(d);}catch(e){body.innerHTML='<p class="muted">Similar players could not be shown.</p>';if(window.console)console.error(e);}};
 var s=document.createElement('script');s.src=root+'assets/similar/'+kind+pid+'.js?v=202612101706';
 s.onerror=function(){body.innerHTML='<p class="muted">Similar players could not be loaded.</p>';};
 document.head.appendChild(s);
})();
