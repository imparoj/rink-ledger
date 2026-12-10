(function(){
 var sec=document.getElementById('career');if(!sec)return;
 var root=document.body.getAttribute('data-root')||'',kind=sec.getAttribute('data-kind'),pid=sec.getAttribute('data-pid'),cur=+sec.getAttribute('data-season');
 var body=sec.querySelector('.career-body');
 var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
 var SL=function(s){s=String(s);return s.slice(0,4)+'-'+s.slice(6);};
 var MN={1:'Jan',2:'Feb',3:'Mar',4:'Apr',5:'May',6:'Jun',9:'Sep',10:'Oct',11:'Nov',12:'Dec'};
 var STN=['5-on-5','Power play','Penalty kill','Other'];
 var sgn=function(v){return v>0?'+'+v:String(v);};
 var pct=function(n,d,dig){return d>0?(100*n/d).toFixed(dig==null?1:dig)+'%':'–';};
 var sv=function(ga,sa){return sa>0?(1-ga/sa).toFixed(3).replace(/^0/,''):'–';};
 var toi=function(s,gp){if(!gp)return '–';var t=Math.round(s/gp);return Math.floor(t/60)+':'+('0'+(t%60)).slice(-2);};
 var f2=function(v,d){return v==null?'–':v.toFixed(d==null?2:d);};
 var td=function(v,c){return '<td'+(c?' class="'+c+'"':'')+'>'+v+'</td>';};
 var th=function(v,c){return '<th'+(c?' class="'+c+'"':'')+'>'+v+'</th>';};
 var table=function(head,rows){return '<div class="tbl-wrap"><table><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table></div>';};
 var sum=function(rows){var o=null;rows.forEach(function(r){if(!o)o=r.map(function(){return 0;});r.forEach(function(v,i){o[i]+=v;});});return o;};

 // ---- skater vectors: gp g a pm pim sog toi
 function skVec(label,v,cls){var gp=v[0],g=v[1],a=v[2];
  return '<tr'+(cls?' class="'+cls+'"':'')+'>'+td(label,'l')+td(gp)+td(g)+td(a)+td(g+a)+td(sgn(v[3]))+td(v[5])+td(pct(g,v[5]))+td(toi(v[6],gp))+td(v[4])+'</tr>';}
 var skHead=th('','l')+th('GP')+th('G')+th('A')+th('P')+th('+/-')+th('SOG')+th('S%')+th('TOI/GP')+th('PIM');
 // ---- goalie vectors: gp gs w l otl sa ga toi
 function gVec(label,v,cls){var gp=v[0];
  return '<tr'+(cls?' class="'+cls+'"':'')+'>'+td(label,'l')+td(gp)+td(v[1])+td(v[2]+'-'+v[3]+'-'+v[4])+td(sv(v[6],v[5]))+td(v[7]?(v[6]*3600/v[7]).toFixed(2):'–')+td(v[5])+td(v[6])+'</tr>';}
 var gHead=th('','l')+th('GP')+th('GS')+th('W-L-OTL')+th('SV%')+th('GAA')+th('SA')+th('GA');
 var rowFn=kind==='g'?gVec:skVec,headFn=kind==='g'?gHead:skHead;

 function careerTable(d){
  var xg=d.xg||{},rows=d.yr,hasX=Object.keys(xg).length>0,h,out='';
  if(kind==='s'){
   h=th('Season','l')+th('Team','l')+th('GP')+th('G')+th('A')+th('P')+th('+/-')+th('SOG')+th('S%')+th('TOI/GP')+th('PIM')+th('PPG')+th('Hits')+th('Blk')+th('Give')+th('Take')+(hasX?th('xG','xg')+th('G − xG'):'');
   rows.forEach(function(r){var x=xg[r[0]];
    out+='<tr>'+td(SL(r[0]),'l')+td(esc(r[1]),'l')+td(r[2])+td(r[3])+td(r[4])+td(r[3]+r[4])+td(sgn(r[5]))+td(r[7])+td(pct(r[3],r[7]))+td(toi(r[13],r[2]))+td(r[6])+td(r[12])+td(r[8])+td(r[9])+td(r[10])+td(r[11])
     +(hasX?(x?td(f2(x[0],1),'xg')+td(x[1]>0?'+'+f2(x[1],1):f2(x[1],1)):td('–','xg dim')+td('–','dim')):'')+'</tr>';});
   var t=sum(rows.map(function(r){return r.slice(2);}));
   out+='<tr class="tot">'+td('Career','l')+td(rows.length+' seasons','l')+td(t[0])+td(t[1])+td(t[2])+td(t[1]+t[2])+td(sgn(t[3]))+td(t[5])+td(pct(t[1],t[5]))+td(toi(t[11],t[0]))+td(t[4])+td(t[10])+td(t[6])+td(t[7])+td(t[8])+td(t[9])+(hasX?td('','xg')+td(''):'')+'</tr>';
  }else{
   h=th('Season','l')+th('Team','l')+th('GP')+th('GS')+th('W')+th('L')+th('OTL')+th('SA')+th('SV')+th('GA')+th('SV%')+th('GAA')+th('TOI/GP')+(hasX?th('xGA','xg')+th('GSAx'):'');
   rows.forEach(function(r){var x=xg[r[0]];
    out+='<tr>'+td(SL(r[0]),'l')+td(esc(r[1]),'l')+td(r[2])+td(r[3])+td(r[4])+td(r[5])+td(r[6])+td(r[7])+td(r[8])+td(r[9])+td(sv(r[9],r[7]))+td(r[10]?(r[9]*3600/r[10]).toFixed(2):'–')+td(toi(r[10],r[2]))
     +(hasX?(x?td(f2(x[0],1),'xg')+td(x[1]>0?'+'+f2(x[1],1):f2(x[1],1)):td('–','xg dim')+td('–','dim')):'')+'</tr>';});
   var t=sum(rows.map(function(r){return r.slice(2);}));
   out+='<tr class="tot">'+td('Career','l')+td(rows.length+' seasons','l')+td(t[0])+td(t[1])+td(t[2])+td(t[3])+td(t[4])+td(t[5])+td(t[6])+td(t[7])+td(sv(t[7],t[5]))+td(t[8]?(t[7]*3600/t[8]).toFixed(2):'–')+td(toi(t[8],t[0]))+(hasX?td('','xg')+td(''):'')+'</tr>';
  }
  var ks=Object.keys(xg),note='Regular season only. '+(hasX?'xG'+(kind==='g'?'A and GSAx':' and G − xG')+' are shown for '+ks.map(SL).join(' and ')+', the '+(ks.length>1?'seasons':'season')+' our shot model covers; earlier seasons have no expected-goals numbers on this site.':'');
  return table(h,out)+'<p class="cnote">'+note+'</p>';
 }

 function pick(d,season){ // vectors for one season, or all seasons added up
  var all=season==='all';
  var hr=d.hr.filter(function(r){return all||r[0]===season;});
  var mo=d.mo.filter(function(r){return all||r[0]===season;});
  var st=d.st.filter(function(r){return all||r[0]===season;});
  return {hr:hr,mo:mo,st:st};
 }
 function strengthTable(d,p){
  var out='',n=kind==='g'?3:4;
  if(!p.st.length)return '<p class="muted">No strength-state data for this selection.</p>';
  if(kind==='s'){
   var t=sum(p.st.map(function(r){return r.slice(1);})),tot=[0,0,0];
   for(var i=0;i<4;i++){var s=t.slice(i*3,i*3+3);tot[0]+=s[0];tot[1]+=s[1];tot[2]+=s[2];
    out+='<tr>'+td(STN[i],'l')+td(s[0])+td(s[1])+td(pct(s[1],s[0]))+td(s[2])+td(s[1]+s[2])+'</tr>';}
   out+='<tr class="tot">'+td('All situations','l')+td(tot[0])+td(tot[1])+td(pct(tot[1],tot[0]))+td(tot[2])+td(tot[1]+tot[2])+'</tr>';
   return table(th('Strength','l')+th('SOG')+th('G')+th('S%')+th('A')+th('P'),out);
  }
  var u=sum(p.st.map(function(r){return r.slice(1);})),L=['Even strength','Opponent on the power play','Own team on the power play'],ts=0,tg=0;
  for(var j=0;j<n;j++){var sa=u[j*2],ga=u[j*2+1];ts+=sa;tg+=ga;out+='<tr>'+td(L[j],'l')+td(sa)+td(ga)+td(sv(ga,sa))+'</tr>';}
  out+='<tr class="tot">'+td('All situations','l')+td(ts)+td(tg)+td(sv(tg,ts))+'</tr>';
  return table(th('Strength','l')+th('SA')+th('GA')+th('SV%'),out);
 }
 function homeRoad(p){
  if(!p.hr.length)return '<p class="muted">No games.</p>';
  var H=sum(p.hr.map(function(r){return r[1];})),R=sum(p.hr.map(function(r){return r[2];}));
  return table(headFn.replace(/^<th class="l"><\/th>/,'<th class="l">Venue</th>'),rowFn('Home',H)+rowFn('Road',R));
 }
 function byMonth(p){
  if(!p.mo.length)return '<p class="muted">No games.</p>';
  var by={};p.mo.forEach(function(r){var m=r[1];by[m]=by[m]?by[m].map(function(v,i){return v+r[2+i];}):r.slice(2);});
  var order=[9,10,11,12,1,2,3,4,5,6],out='';
  order.forEach(function(m){if(by[m])out+=rowFn(MN[m],by[m]);});
  return table(headFn.replace(/^<th class="l"><\/th>/,'<th class="l">Month</th>'),out);
 }
 function lastN(d){
  if(!d.ln.length)return '';
  return table(headFn.replace(/^<th class="l"><\/th>/,'<th class="l">Span</th>'),d.ln.map(function(r){return rowFn('Last '+(r[1]<r[0]?r[1]:r[0])+' games',r.slice(1));}).join(''));
 }

 function render(d){
  var seasons=d.yr.map(function(r){return r[0];}).reverse(),sel=seasons.indexOf(cur)>=0?String(cur):String(seasons[0]);
  var opts=seasons.map(function(s){return '<option value="'+s+'">'+SL(s)+'</option>';}).join('')+'<option value="all">Career (all seasons)</option>';
  body.innerHTML=careerTable(d)
   +'<h3>Splits</h3><div class="csel"><label for="csel">Season</label><select id="csel">'+opts+'</select></div><div id="csplits"></div>'
   +'<h3>Most recent games</h3><p class="cnote">The most recent 10, 20 and 40 regular-season games, across seasons.</p>'+lastN(d);
  var box=document.getElementById('csplits'),selEl=document.getElementById('csel');
  function draw(){var v=selEl.value,p=pick(d,v==='all'?'all':+v);
   box.innerHTML='<div class="splits"><div><h3>By strength</h3>'+strengthTable(d,p)
    +'<p class="cnote">'+(kind==='s'?'Shots on goal, goals and assists by the state when the shot was taken, from the play-by-play. 5-on-5 and the power play need both goalies in net; "Other" is 4-on-4, 3-on-3 overtime and any time a goalie is pulled (so empty-net goals are there). Shootouts are left out. Totals can differ from the box score by a shot or assist in a few games.':'Shots against and goals against by game state, from the box score. Empty-net goals are counted in the strength where they happened.')+'</p></div>'
    +'<div><h3>Home and road</h3>'+homeRoad(p)+'<h3>By month</h3>'+byMonth(p)+'</div></div>';}
  selEl.value=sel;selEl.onchange=draw;draw();
 }
 window.RL_CAREER=function(id,d){if(String(id)!==String(pid))return;try{render(d);}catch(e){body.innerHTML='<p class="muted">Career history could not be shown.</p>';if(window.console)console.error(e);}};
 var s=document.createElement('script');s.src=root+'assets/career/'+kind+pid+'.js?v=202612101706';
 s.onerror=function(){body.innerHTML='<p class="muted">Career history could not be loaded.</p>';};
 document.head.appendChild(s);
})();
