"use strict";
(()=>{
 const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)];
 const search=new URLSearchParams(location.search);
 let zh=search.get('lang')==='zh';
 if(!search.has('lang')){try{zh=localStorage.getItem('descentatlas-lang')==='zh'}catch{}}
 const lang=()=>zh?'zh':'en', tr=(en,cn)=>zh?cn:en, num=n=>n.toLocaleString('en-US');
 const labels=new Map($$('[data-zh]').map(el=>[el,el.textContent]));
 const list=window.trackList, frames=window.trackArray;
 const films=new Map(window.atlasFilms.map(v=>[v.clip_id,v]));
 const names={CE3:['Chang’e 3','嫦娥三号'],CE4:['Chang’e 4','嫦娥四号'],CE5:['Chang’e 5','嫦娥五号'],CE6:['Chang’e 6','嫦娥六号'],SLIM:['SLIM','SLIM'],BG1:['Blue Ghost 1','蓝色幽灵一号'],MSL:['Curiosity','好奇号'],M20:['Mars 2020','毅力号'],H2:['Hayabusa2','隼鸟二号'],OREX:['OSIRIS-REx','OSIRIS-REx'],SIM:['Simulation','仿真']};
 const bodies={Moon:['Moon','月球'],Mars:['Mars','火星'],Ryugu:['Ryugu','龙宫'],Bennu:['Bennu','贝努'],Itokawa:['Itokawa','丝川'],Eros:['Eros','爱神星']};
 const gates={order_only:['Frame order only','仅帧序'],instrument_time:['Instrument time','仪器时标'],sim_time:['Simulation time','仿真时间']};
 const local=(obj,key)=>obj[key]?obj[key][Number(zh)]:key;
 const rowBody=t=>t[4]==='sim'?'sim':(['Moon','Mars'].includes(t[2])?t[2]:'small');
 const title=t=>local(names,t[1])+' · '+(t[4]==='sim'?local(bodies,t[2])+' · ':'')+t[5];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!motion.matches, film=null;
 let scope=search.get('body')||((search.get('domain')==='sim')?'sim':'');
 if(!$$('#scope button').some(n=>n.dataset.body===scope))scope='';
 let current=list.findIndex(t=>t[0]===(search.get('clip')||'CE6_M1_0401-0415'));
 let frame=Number(search.get('frame')||0);
 const invalidClip=search.has('clip')&&current<0;
 let result=[],coords=null,first=true;
 const ids=list.map((_,i)=>i);
 if(!Array.isArray(frames)||frames.length!==list.length||list.some((v,i)=>v[14]!==frames[i].length)){
  $('issue').hidden=false;$('issue').textContent=tr('Sequence data incomplete. Refresh the page or use the CSV.','数据未完整加载，请刷新或下载 CSV。');return;
 }
 const text=(id,v)=>{$(id).textContent=v};
 function controls(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=tr('Descent sequences','下降序列')+' · DescentAtlas';
  labels.forEach((en,el)=>el.textContent=zh?el.dataset.zh:en);
  text('lang',tr('中文','EN'));
  $('home').href=$('back').href='./index.html?lang='+lang();
  $('downloads').href=$('home').href+'#download';
  $('catalogue').href='./catalogue.html?lang='+lang();
  $('sources').href='./sources.html?lang='+lang();
  $('search').placeholder=tr('Sequence or frame','片段编号或原始帧号');
  const attr=(id,en,cn)=>$(id).setAttribute('aria-label',tr(en,cn));
  attr('search','Search sequence or frame','搜索片段或帧');
  attr('mission','Mission','任务');attr('gate','Time reliability','时标类别');
  attr('slider','Local frame index','局部帧号');attr('previous','Previous frame','上一帧');attr('next','Next frame','下一帧');
  attr('scope','Subset','数据子集');attr('matches','Choose sequence','选择片段');attr('curve','Median depth, metres','深度中位数，米');
  const mission=first?search.get('mission'):$('mission').value, gate=first?search.get('gate'):$('gate').value;
  $('mission').replaceChildren(new Option(tr('All missions','全部任务'),''));
  for(const m of new Set(list.filter(t=>!scope||rowBody(t)===scope).map(t=>t[1])))$('mission').add(new Option(local(names,m),m));
  if(mission&&[...$('mission').options].some(e=>e.value===mission))$('mission').value=mission;
  $('gate').replaceChildren(new Option(tr('All time labels','全部时标'),''));
  for(const v of Object.keys(gates))$('gate').add(new Option(local(gates,v),v));
  if(gate&&Object.hasOwn(gates,gate))$('gate').value=gate;
  if(first){
   $('gif').checked=search.get('gif')==='1';
   $('search').value=(search.get('q')||search.get('uid')||(invalidClip?search.get('clip'):'')).slice(0,150);
  }
  $$('#scope button').forEach(b=>b.setAttribute('aria-pressed',String(scope===b.dataset.body)));
 }
 function writeUrl(){
  if(!location.protocol.startsWith('http'))return;
  const u=new URL(location.href); u.search='';
  const kv={clip:current>=0?list[current][0]:'',lang:lang(),body:scope,mission:$('mission').value,gate:$('gate').value,q:$('search').value.trim(),gif:$('gif').checked?'1':'',frame:current>=0&&(frame||$('search').value.trim())?String(frame):''};
  for(const [k,v] of Object.entries(kv))if(v)u.searchParams.set(k,v);
  try{history.replaceState(null,'',u)}catch{}
 }
 function rebuild(locate=false){
  const news=$('search').value.trim().toLowerCase(), mission=$('mission').value, gate=$('gate').value;
  result=ids.filter(i=>{
   const t=list[i];
   if(scope&&rowBody(t)!==scope||mission&&mission!==t[1]||gate&&gate!==t[6]||$('gif').checked&&!films.has(t[0]))return false;
   if(!news)return true;
   return [t[0],t[1],t[2],t[3],t[5],t[9],t[10],t[13],t[20],...(names[t[1]]||[]),...(bodies[t[2]]||[])].join(' ').toLowerCase().includes(news)||frames[i].some(r=>r[0].toLowerCase().includes(news));
  });
  const count=result.reduce((n,i)=>n+list[i][14],0);
  text('count',result.length+tr(' clips · ',' 段 · ')+num(count)+tr(' frames',' 帧'));
  $('browser').hidden=!result.length;
  $('issue').hidden=!!result.length;
  if(!result.length){
   current=-1;frame=0;$('matches').replaceChildren();$('anim').removeAttribute('src');
   text('issue',tr('No sequences match. Clear the search or reset the filters.','没有符合条件的下降段，可清除搜索或重置筛选。'));writeUrl();return;
  }
  if(!result.includes(current)){current=result[0];frame=0}
  if(news&&(locate||(first&&!search.has('frame')))){
   const exact=result.find(i=>list[i][0].toLowerCase()===news||frames[i].some(r=>r[0].toLowerCase()===news));
   if(exact!==undefined){
    current=exact; const f=frames[exact].findIndex(r=>r[0].toLowerCase()===news);if(f>=0)frame=f;
   }
  }
  const parts=document.createDocumentFragment();
  for(const i of result){
   const t=list[i],b=document.createElement('button');b.type='button';b.dataset.index=i;
   const n=document.createElement('em');n.textContent=num(t[14])+tr(' fr',' 帧');
   const h=document.createElement('strong');h.textContent=title(t);
   if(films.has(t[0])){const mark=document.createElement('i');mark.textContent='GIF';h.append(mark)}
   const c=document.createElement('small');c.textContent=t[0];
   b.append(n,h,c);b.onclick=()=>{current=i;frame=0;select();if(innerWidth<=735)$('active').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})};
   parts.append(b);
  }
  $('matches').replaceChildren(parts);select();
  centerChoice();
 }
 function centerChoice(){
  if(current<0||$('browser').hidden)return;
  const chosen=$('matches').querySelector('[aria-pressed=true]'), parent=$('matches');
  if(chosen)parent.scrollTop+=chosen.getBoundingClientRect().top-parent.getBoundingClientRect().top-(parent.clientHeight-chosen.offsetHeight)/2;
 }
 function select(){
  const t=list[current];
  $$('#matches button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===current)));
  if(!Number.isInteger(frame)||frame<0||frame>=t[14])frame=0;
  text('context',local(bodies,t[2])+' / '+local(names,t[1])+' · '+t[5]);
  text('clip-name',t[0]);
  text('spec',t[7]+' × '+t[8]+'  ·  '+num(t[14])+tr(' frames',' 帧')+'  ·  '+local(gates,t[6])+(t[18]!==''?'  ·  '+Number(t[18]).toFixed(3)+' s':''));
  text('delta','↓ '+((1-t[16]/t[15])*100).toFixed(1)+'%');
  text('clock-title',t[6]==='order_only'?tr('Stream order','流内序号'):tr('Elapsed','相对时间'));
  text('gate-note',t[6]==='order_only'?tr('Read the horizontal axis as frame index. Repeated or coarse labels do not support speed or frame-rate estimates.','横轴为段内帧号。原始时间标签可能重复或精度不足，请勿据此推算速度或帧率。'):tr('Horizontal axis shows frame index. Use elapsed time for time-dependent measurements.','横轴为段内帧号。涉及速度等时序指标时，请使用每帧的相对时间。'));
  text('records',tr('View all '+num(t[14])+' records →','查看本段全部 '+num(t[14])+' 条记录 →'));
  $('records').href='./catalogue.html?clip='+encodeURIComponent(t[0])+'&lang='+lang();
  $('fields').replaceChildren();
  for(const [a,b] of [[tr('Folder','目录'),'Sequences/'+t[13]+'/'],[tr('Reference','主参考'),t[10]],[tr('Phase','阶段'),t[19]],[tr('Split · group','划分与分组'),t[9]+' · '+t[20]],[tr('Approach proxy','接近指标'),frames[current][0][8]],[tr('Min. coverage','最小覆盖率'),(100*t[17]).toFixed(2)+'%']]){
   const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=a;dd.textContent=b;$('fields').append(dt,dd);
  }
  text('run','cd "Sequences/'+t[13]+'"\npython evaluate.py --check\npython evaluate.py --pred ./predictions --out ./result.json\npython evaluate.py --poses ./predicted_poses.npz');
  $('slider').max=t[14]-1;
  film=films.get(t[0]);
  $('movie').hidden=$('go-gif').hidden=!film;
  if(film){
   $('savegif').href='./assets/clips/'+film.id+'.gif';
   $('anim').width=film.width;$('anim').height=film.height;
   $('anim').alt=t[0]+tr(' · Image and optical Z',' · 影像与光轴深度');
   text('gif-count',film.shown+' / '+num(film.frames)+tr(' frames shown',' 帧展示'));
   play();
  }else $('anim').removeAttribute('src');
  renderCurve();point(frame);
 }
 function play(){
  if(!film)return;
  const src='./assets/clips/'+film.id+(playing?'.gif':'.png');
  if($('anim').getAttribute('src')!==src)$('anim').src=src;
  text('play',playing?tr('Show still','查看首帧'):tr('Play GIF','播放动图'));
 }
 function renderCurve(){
  if(current<0||$('browser').hidden)return;
  const el=$('curve'),w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const a=frames[current],n=a.length,upper=a[0][1],lower=a[n-1][1];
  const L=w<435?63:80,R=w-12,T=13,B=h-31;
  const x=i=>L+i*(R-L)/(n-1),y=z=>T+(upper-z)*(B-T)/(upper-lower);
  const p=a.map((r,i)=>x(i).toFixed(2)+','+y(r[1]).toFixed(2));
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">';
  svg+='<defs><linearGradient id="soft" x2="0" y2="1"><stop stop-color="#5ab69a" stop-opacity=".26"/><stop offset="1" stop-color="#5ab69a" stop-opacity=".03"/></linearGradient></defs>';
  for(let j=0;j<=4;j++){
   const z=upper-(upper-lower)*j/4,s=y(z);
   svg+='<path stroke="#dbe2d9" stroke-dasharray="4 4" d="M'+L+' '+s+'H'+R+'"/><text x="'+(L-10)+'" y="'+(s+4)+'" text-anchor="end">'+z.toFixed(upper>=10000?0:upper>=1000?1:2)+'</text>';
  }
  const k=w>430?4:2;
  for(let j=0;j<=k;j++){
   const i=Math.round((n-1)*j/k);
   svg+='<text x="'+x(i)+'" y="'+(B+21)+'" text-anchor="'+(j===k?'end':'middle')+'">#'+i+'</text>';
  }
  svg+='<path fill="url(#soft)" d="M'+L+' '+B+' L'+p.join(' L')+' V'+B+'Z"/>';
  svg+='<polyline fill="none" stroke="#11645e" stroke-width="2.6" stroke-linejoin="round" points="'+p.join(' ')+'"/>';
  if(n<=Math.max(19,w/14))svg+=a.map((r,i)=>'<circle r="2.7" cx="'+x(i)+'" cy="'+y(r[1])+'" fill="#11645e"/>').join('');
  el.innerHTML=svg+'<line id="cross" stroke="#bb4c29" stroke-dasharray="4 3" y1="'+T+'" y2="'+B+'"/><circle id="mark" r="5.5" fill="#d9542b" stroke="white" stroke-width="2"/></svg>';
  coords={x,y,L,R,n};
  mark();
 }
 function mark(){
  if(!coords||!$('mark')||current<0)return;
  const x=coords.x(frame), y=coords.y(frames[current][frame][1]);
  $('mark').setAttribute('cx',x);$('mark').setAttribute('cy',y);
  for(const attr of ['x1','x2'])$('cross').setAttribute(attr,x);
 }
 function point(i){
  if(current<0)return;
  const t=list[current];
  frame=Math.max(0,Math.min(t[14]-1,i));$('slider').value=frame;
  const r=frames[current][frame];
  $('slider').setAttribute('aria-valuetext',frame+' · '+r[0]);
  $('previous').disabled=frame===0;$('next').disabled=frame===t[14]-1;
  text('index',String(frame).padStart(6,'0'));text('z',r[1].toFixed(3)+' m');
  text('coverage',(100*r[2]).toFixed(2)+'%');
  text('clock',r[3]===''?'#'+r[4]:Number(r[3]).toFixed(3)+' s');
  text('uid',r[0]+' ↗');
  $('uid').href='./catalogue.html?uid='+encodeURIComponent(r[0])+'&lang='+lang();
  text('time',r[5]?(tr('Source label · ','原标签 · ')+r[5]):'');
  mark();writeUrl();
 }
 $('slider').oninput=e=>point(Number(e.target.value));
 $('previous').onclick=()=>point(frame-1);$('next').onclick=()=>point(frame+1);
 $('curve').onclick=e=>{
  if(!coords||current<0)return;
  const dx=e.clientX-$('curve').getBoundingClientRect().left-coords.L;
  point(Math.round(dx*(coords.n-1)/(coords.R-coords.L)));
 };
 $('csv').onclick=()=>{
  if(current<0)return;
  const t=list[current];
  const esc=v=>'"'+String(v).replaceAll('"','""')+'"';
  const header='clip_id,frame_idx,uid,source_order,time_gate,frame_label,elapsed_s,dt_s,z_median_m,valid_fraction,valid_px,position_test,position_value_m,ref_id,split,split_group';
  const decimal=v=>Number.isInteger(v)?v.toFixed(1):String(v);
  const rows=frames[current].map(([u,z,v,e,o,s,dt,n,k,p],i)=>[t[0],i,u,o,t[6],s,e,dt,decimal(z),decimal(v),n,k,p,t[10],t[9],t[20]].map(esc).join(','));
  const file=new Blob(['\ufeff',header+'\r\n'+rows.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=t[0]+'.csv';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2500);
 };
 $('play').onclick=()=>{playing=!playing;play()};
 motion.addEventListener?.('change',e=>{playing=!e.matches;play()});
 $('lang').onclick=()=>{
  zh=!zh;try{localStorage.setItem('descentatlas-lang',lang())}catch{}
  controls();rebuild();
 };
 $$('#scope button').forEach(b=>b.onclick=()=>{
  scope=b.dataset.body;$('mission').value='';$('gate').value='';$('search').value='';$('gif').checked=false;
  controls();rebuild();
 });
 $('clear').onclick=()=>{
  scope='';$('mission').value='';$('gate').value='';$('search').value='';$('gif').checked=false;
  current=list.findIndex(t=>t[0]==='CE6_M1_0401-0415');frame=0;controls();rebuild();
 };
 for(const el of ['mission','gate','gif'])$(el).onchange=()=>rebuild();
 $('search').oninput=()=>rebuild(true);
 controls();rebuild();first=false;
 if(window.ResizeObserver){
  new ResizeObserver(renderCurve).observe($('curve'));
  new ResizeObserver(centerChoice).observe($('matches'));
 }else window.addEventListener('resize',()=>{renderCurve();centerChoice()});
 if((search.has('clip')||search.has('uid'))&&current>=0&&innerWidth<=735&&!location.hash)requestAnimationFrame(()=>$('active').scrollIntoView({behavior:'instant'}));
})();
