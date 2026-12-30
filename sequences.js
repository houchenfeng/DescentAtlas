"use strict";
(() => {
 const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
 const opts=new URLSearchParams(location.search), events=window.atlasFilms, bank=window.eventTracks;
 const lex=all('[data-zh]').map(el=>[el,el.textContent]);
 let zh=opts.get('lang')==='zh';
 if(!opts.has('lang'))try{zh=localStorage.getItem('descentatlas-lang')==='zh'}catch{}
 const tr=(a,b)=>zh?b:a,lang=()=>zh?'zh':'en', name=e=>zh?e.name_zh:e.name_en;
 const fmt=n=>Number(n).toLocaleString('en-US'), dec=(n,d=2)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d});
 const color=['#12685f','#c45429','#465cab','#975283','#4b782e','#95550b','#545568'];
 const cat=e=>e.domain==='sim'?'sim':(['Moon','Mars'].includes(e.body)?e.body:'small');
 const world=e=>zh?({Moon:'月球',Mars:'火星',Ryugu:'龙宫',Bennu:'贝努',Eros:'爱神星',Itokawa:'丝川'})[e.body]:e.body;
 const key=Object.fromEntries(bank.keys.map((k,i)=>[k,i]));
 const map=new Map(events.map(e=>[e.id,e]));
 const get=(k,i)=>Object.fromEntries(bank.keys.map((p,j)=>[p,bank.records[k][i][j]]));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!motion.matches, group=opts.get('body')||'', picked=opts.get('event')||'', stream=opts.get('stream')||'';
 let frames=[],view=[],selected=0,chart=null,current=null, matches=[], query=opts.get('q')||'';
 const cv=document.createElement('canvas');$('curve').append(cv);
 let preferred=opts.get('frame'),legacy=opts.get('clip'),uid=opts.get('uid'), warning='';
 if(uid||legacy){
   let hit=false;
   for(const e of events){
     const a=bank.records[e.id];
     const ix=[];
     for(let i=0;i<a.length;i++)if(uid?a[i][key.uid]===uid:a[i][key.strict_window]===legacy)ix.push(i);
     if(ix.length){
       picked=e.id;preferred=uid?ix[0]:ix[Math.min(ix.length-1,Math.max(0,Math.floor(Number(preferred)||0)))];
       group='';stream='';hit=true;break;
     }
   }
   if(!hit)warning=tr('No matching descent record.','未找到对应的下降记录。');
 }
 if(!['Moon','Mars','small','sim',''].includes(group))group='';
 if(picked&&!map.has(picked)){warning=tr('Unknown descent.','未找到对应序列。');picked=''}
 if(!picked&&!group&&!opts.has('mission'))picked='CE6';
 $('search').value=query;
 function optionMenus(){
   const mission=$('mission').value||opts.get('mission')||'',gate=$('gate').value||opts.get('gate')||'';
   $('mission').replaceChildren(new Option(tr('All missions','全部任务'),''));
   for (const m of new Set(events.map(e=>e.mission)))$('mission').append(new Option(m,m));
   $('gate').replaceChildren(new Option(tr('All clocks','全部时标'),''),new Option(tr('Order only','仅帧序'),'order_only'),new Option(tr('Intervals','有效间隔'),'interval_ok'));
   for(const [id,x] of [['gate',gate],['mission',mission]])if(Array.from($(id).options).some(o=>o.value===x))$(id).value=x;
 }
 function params(){
   if(!location.protocol.startsWith('http'))return;
   const u=new URL(location.href);u.search='';
   for(const [p,v] of Object.entries({event:picked,frame:view[selected]?.frame_idx||'',stream,body:group,mission:$('mission').value,gate:$('gate').value,q:$('search').value.trim(),lang:lang()}))if(v!=='')u.searchParams.set(p,v);
   try{history.replaceState(null,'',u)}catch{}
 }
 function message(msg){
   $('issue').hidden=!msg;$('issue').textContent=msg;
 }
 function translate(){
   document.documentElement.lang=zh?'zh-CN':'en';document.title=tr('Descent sequences','下降序列')+' · DescentAtlas';
   for(const [el,en] of lex)el.textContent=zh?el.dataset.zh:en;
   $('lang').textContent=tr('中文','EN');
   for(const [id,a,b] of [['scope','Filter by world','按天体筛选'],['mission','Mission','任务'],['gate','Time reliability','时标'],['previous','Previous frame','上一帧'],['next','Next frame','下一帧'],['slider','Frame index','帧号'],['stream','Original camera stream','原始相机流'],['search','Find event or frame','检索序列或帧号'],['curve','Frame index and valid-pixel median depth in metres','帧号与有效像素深度中位数，单位米']])$(id).setAttribute('aria-label',tr(a,b));
   $('search').placeholder=tr('Event, UID or stream','序列、UID 或相机流');
   for(const id of ['back','home'])$(id).href='./index.html?lang='+lang();
   $('gif-gallery').href='./gifs.html?lang='+lang();
   $('sources').href='./sources.html?lang='+lang();$('catalogue').href='./catalogue.html?lang='+lang();$('downloads').href='./index.html?lang='+lang()+'#download';
 }
 function filter(prefer,idx,keep=false){
   const m=$('mission').value,g=$('gate').value;
   const search=$('search').value.trim().toLowerCase();
   matches=events.filter(e=>{
     if(group&&group!==cat(e)||m&&e.mission!==m||g&&g!==e.time_gate)return false;
     if(!search)return true;
     return [e.name_en,e.name_zh,e.id,e.body,world(e),...e.channels,...e.sensors].some(s=>s.toLowerCase().includes(search))||
       bank.records[e.id].some(r=>r[key.uid].toLowerCase().includes(search)||r[key.strict_window]?.toLowerCase()===search);
   });
   $('browser').hidden=!matches.length;
   message(!matches.length?tr('No matching events. Clear the filters to see all descents.','没有符合条件的序列。重置后可查看全部下降。'):warning);
   all('#scope button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.body===group)));
   $('count').textContent=fmt(matches.length)+tr(' descents · ',' 条序列 · ')+fmt(matches.reduce((n,e)=>n+e.frames,0))+tr(' images',' 幅');
   $('matches').replaceChildren();
   if(!matches.length)return;
   for(const e of matches){
     const b=document.createElement('button');b.type='button';b.dataset.event=e.id;
     const big=document.createElement('strong'),small=document.createElement('small'),qty=document.createElement('em');
     big.textContent=name(e);qty.textContent=fmt(e.frames)+tr(' fr.',' 帧');
     small.textContent=world(e)+' · '+e.id+' · '+(e.paired_frames===0?tr('Image only','仅影像'):e.streams+tr(e.streams===1?' stream':' streams',' 路'));
     b.append(qty,big,small);b.onclick=()=>{open(e.id,0,false);if(innerWidth<736)$('active').scrollIntoView({block:'start'})};
     $('matches').append(b);
   }
   const target=matches.find(e=>e.id===prefer)||matches[0];
   if(search){
     const pos=bank.records[target.id].findIndex(r=>r[key.uid].toLowerCase()===search||r[key.strict_window]?.toLowerCase()===search);
     if(pos>=0){idx=pos;keep=false}
   }
   open(target.id,target.id===prefer||search?idx:0,keep);
 }
 function play(){
   if(!current)return;
   const src='./assets/clips/'+current.id+(playing?'.gif':'.png');
   if($('anim').getAttribute('src')!==src)$('anim').src=src;
   $('play').textContent=playing?tr('Show still','查看静帧'):tr('Play GIF','播放动图');
 }
 function movie(e){
   const stereo=e.layout==='stereo_left_depth',solo=e.layout==='photo_only';
   $('anim').width=e.width;$('anim').height=e.height;$('anim').alt=name(e)+' · '+tr('Descent preview','下降动图');
   $('savegif').href='./'+e.gif;$('savegif').textContent='GIF · '+(e.bytes/1e6).toFixed(1)+' MB ↓';
   $('gif-count').textContent=(e.shown===e.frames?tr('All ','全部 ')+e.shown:fmt(e.shown)+' / '+fmt(stereo?e.clock_groups:e.frames))+(stereo?tr(' instants',' 个时刻'):tr(' frames',' 帧'));
   const detail=solo?tr('Full image only. No depth reference is available.','仅全幅影像预览，无深度参考。'):stereo?tr('Synchronized left and right images, then left-view depth.','从左到右为同一时刻的左目、右目影像和左目深度。'):tr('Full image at left, optical-axis depth at right.','左侧为全幅影像，右侧为光轴深度。');
   const scale=solo?'':tr(' Grey is missing depth. Framewise scale from the 1st to 99th percentiles, in metres.','灰色表示无效，色标按各帧有效值第 1 至 99 百分位显示，单位米。');
   $('movie-note').textContent=detail+scale+tr(' The GIF is retimed and plays independently of the frame inspector.','动图调整了播放节奏，独立于下方的逐帧检索。');
   play();
 }
 function open(k,idx,keep){
   picked=k;current=map.get(k);const e=current;
   if(!keep||!e.channels.includes(stream))stream='';
   $('matches').querySelectorAll('button').forEach(b=>{
     const active=b.dataset.event===k;b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-current',String(active));
     if(active){
       const p=$('matches'),a=b.getBoundingClientRect(),box=p.getBoundingClientRect();
       if(a.top<box.top||a.bottom>box.bottom)p.scrollTop+=a.top-box.top-16;
     }
   });
   frames=bank.records[k].map((a,i)=>({frame_idx:i,...get(k,i)}));
   $('context').textContent=world(e)+' / '+(e.domain==='sim'?tr('Simulation','仿真'):tr('Flight','实拍'))+' / '+k;
   $('clip-name').textContent=name(e);
   $('spec').textContent=fmt(e.frames)+tr(' images',' 幅影像')+'  ·  '+fmt(e.paired_frames)+tr(' paired',' 幅配对')+'  ·  '+fmt(e.score_frames)+tr(' default evaluation',' 幅默认可评测');
   $('stream').replaceChildren(new Option(tr('All camera streams','全部相机流'),''));
   for(const s of e.channels)$('stream').append(new Option(s,s));
   $('stream').value=stream;$('stream').hidden=e.streams===1;
   movie(e);
   const info=e.time_gate==='order_only'?tr('Follow frame order only. Timing labels cannot determine velocity.','只采用帧序，时标不能用于计算速度。'):tr('Use positive intervals within a camera stream.','只在同一相机流内使用有效的正时间间隔。');
   const cue=({CE4:tr(' In a shared second, the order across the two modes is unknown.','同一秒内两种模式的实际先后未知。'),CE6:tr(' Both LCAM modes use the same joint_order.','两种 LCAM 模式按 joint_order 合并。'),CE5:tr(' Both modes use the release table order.','两种模式按联合记录表顺序合并。'),M20:tr(' LCAM and RDC have different projection models.','LCAM 和 RDC 的投影模型不同。'),BG1:tr(' All six camera streams share this descent.','六路相机记录同一次下降。')})[e.id]||'';
   $('gate-note').textContent=info+cue+tr(' The horizontal axis is the event frame number. Optical Z may change with viewing direction.','横轴为本次下降内的帧号。观察方向变化也会改变光轴深度。');
   fields(e);
   const j=Number(idx);
   if(idx!=null&&(!Number.isInteger(j)||j<0||j>=e.frames))message(tr('Frame index out of range. Showing the first frame.','帧号超出范围，已显示首帧。'));
   applyStream(j>=0&&j<e.frames?j:0);
 }
 function fields(e){
   $('fields').replaceChildren();
   const unique=c=>[...new Set(frames.map(f=>f[c]).filter(Boolean))].join(' · ')||'—';
   const entries=[
     [tr('Folder','目录'),'Sequences/'+e.directory+'/'],
     [tr('Streams','相机流'),e.channels.join(' · ')],
     [tr('Order','排序依据'),e.order_basis],
     [tr('Time basis','时标依据'),e.time_basis+' · '+e.time_gate],
     [tr('Camera','相机模型'),unique('camera_model')],
     [tr('Reference','深度参考'),unique('ref_id')],
     [tr('World','坐标系'),unique('world')],
     [tr('Split','数据划分'),e.split+' / '+e.split_group],
     [tr('First / last','首帧与末帧'),e.first_uid+' → '+e.last_uid]
   ];
   for(const [key,value] of entries){
     const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=key;b.textContent=value;$('fields').append(a,b);
   }
   $('hint').textContent=e.score_frames?tr('Run from this event folder. Name depth predictions by the original six-digit event index, in metres. Keep one sensor for consecutive pose comparisons.','进入对应目录后运行。深度预测以六位序列帧号命名，单位米。相邻位姿只在同一相机流内比较。'):tr('No reference pose or depth. Check the images without producing model scores.','本序列无参考位姿和深度，只做文件核验。');
 }
 function applyStream(idx){
   view=frames.filter(r=>!stream||r.sequence===stream);
   const count=view.filter(r=>r.score_candidate).length;
   $('subcount').textContent=fmt(view.length)+tr(' frames · ',' 帧 · ')+fmt(count)+tr(' scored',' 帧默认评分');
   $('delta').textContent=tr('Z in m','Z · 米');
   $('slider').max=view.length-1;
   $('records').textContent=tr('Open frame catalogue ↗','打开逐帧目录 ↗');
   $('records').href='./catalogue.html?event='+picked+(stream?'&sequence='+encodeURIComponent(stream):'')+'&lang='+lang();
   const arg=stream?' --stream '+stream:'';
   $('run').textContent='python evaluate.py --check'+arg+(count?'\npython evaluate.py --pred predictions'+arg+'\npython evaluate.py --poses poses_pred.npz'+arg:'');
   $('key-lines').replaceChildren();
   current.channels.forEach((s,j)=>{
     if(stream&&stream!==s)return;
     const x=document.createElement('span'),i=document.createElement('i');i.style.background=color[j];x.append(i,document.createTextNode(s));$('key-lines').append(x);
   });
   let pos=0;
   for(let i=0;i<view.length;i++)if(Math.abs(view[i].frame_idx-idx)<Math.abs(view[pos].frame_idx-idx))pos=i;
   plot();seek(pos);
 }
 function plot(){
   if(!current||!view.length)return;
   const el=$('curve'),w=el.clientWidth,h=el.clientHeight;
   if(w<50||!h)return;
   const d=Math.min(2,window.devicePixelRatio||1);cv.width=w*d;cv.height=h*d;
   const c=cv.getContext('2d');c.scale(d,d);
   const z=view.map(r=>r.z_median_m).filter(x=>x!=null);
   const first=view[0].frame_idx,last=view.at(-1).frame_idx;
   const l=w<410?52:66,r=w-12,top=13,bot=h-26;
   const x=i=>l+(r-l)*(i-first)/Math.max(1,last-first);
   const hi=z.length?Math.max(...z):1,lo=z.length?Math.min(...z):0;
   const useLog=lo>0&&hi>lo*50;
   const yy=v=>useLog?Math.log(v):v;
   const y=v=>bot-(bot-top)*(yy(v)-yy(lo))/Math.max(1e-12,yy(hi)-yy(lo));
   const line=(a,b,cx,cy)=>{c.beginPath();c.moveTo(a,b);c.lineTo(cx,cy);c.stroke()};
   c.font=(w<390?'10':'11')+'px Consolas,monospace';c.strokeStyle='#dbe5df';c.fillStyle='#566d69';c.textBaseline='middle';c.textAlign='right';
   if(z.length){
     for(let j=0;j<4;j++){
       const v=useLog?Math.exp(yy(lo)+(yy(hi)-yy(lo))*j/3):lo+(hi-lo)*j/3;
       const p=y(v);
       c.fillText(dec(v,hi-lo<3?3:v>=1000?0:v>100?1:2),l-8,p,l-8);line(l,p,r,p);
     }
     if(useLog){c.textAlign='left';c.fillText(tr('log Z','对数 Z'),l+4,top+11);$('delta').textContent=tr('Log Z · m','对数轴 · 米')}
     else $('delta').textContent=tr('Z in m','Z · 米');
   }else{
     c.textAlign='center';c.fillText(tr('No reference depth in this stream','这一相机流缺少参考深度'),w/2,h/2,w-16);
     $('delta').textContent='—';
   }
   for(let j=0;j<3;j++){
     const v=Math.round(first+(last-first)*j/2);
     c.textAlign=j===2?'right':j===0?'left':'center';
     c.fillText('#'+v,x(v),h-9);
   }
   current.channels.forEach((s,j)=>{
     const part=view.filter(a=>a.sequence===s);
     if(!part.length)return;
     c.strokeStyle=c.fillStyle=color[j];c.lineWidth=1.65;
     let prev=null;
     for(const a of part){
       if(a.z_median_m===null){prev=null;continue}
       const px=x(a.frame_idx),py=y(a.z_median_m);
       if(prev&&a.source_order===prev.source_order+1&&a.world===prev.world&&a.ref_id===prev.ref_id)line(x(prev.frame_idx),y(prev.z_median_m),px,py);
       c.beginPath();c.arc(px,py,part.length<50?2.35:part.length<200?1.6:.95,0,Math.PI*2);c.fill();prev=a;
     }
   });
   const backdrop=document.createElement('canvas');backdrop.width=cv.width;backdrop.height=cv.height;backdrop.getContext('2d').drawImage(cv,0,0);
   chart={x,y,backdrop,w,h,l,r,first,last,c,top,bot};
   cursor();
 }
 function cursor(){
   if(!chart||!view[selected])return;
   const {x,y,backdrop,c,w,h,top,bot}=chart,f=view[selected];
   c.clearRect(0,0,w,h);c.drawImage(backdrop,0,0,w,h);
   const px=x(f.frame_idx);
   c.save();c.strokeStyle='#bf481d';c.lineWidth=1.1;c.setLineDash([4,3]);c.beginPath();c.moveTo(px,top-3);c.lineTo(px,bot+3);c.stroke();
   if(f.z_median_m!=null){
     c.setLineDash([]);c.fillStyle='#c94e22';c.strokeStyle='#ffffff';c.lineWidth=1.7;c.beginPath();c.arc(px,y(f.z_median_m),4.6,0,Math.PI*2);c.fill();c.stroke();
   }
   c.restore();
 }
 function seek(i){
   selected=Math.max(0,Math.min(view.length-1,i));
   const a=view[selected];if(!a)return;
   $('slider').value=selected;$('previous').disabled=selected===0;$('next').disabled=selected===view.length-1;
   $('index').textContent='#'+String(a.frame_idx).padStart(6,'0');
   $('z').textContent=a.z_median_m==null?'—':dec(a.z_median_m,3)+' m';
   $('coverage').textContent=a.paired?dec(a.valid_fraction*100,2)+'%':'—';
   $('clock-title').textContent=a.elapsed_s!=null?tr('Elapsed','相对时间'):tr('Within stream','流内原序号');
   $('clock').textContent=a.elapsed_s!=null?dec(a.elapsed_s,4)+' s':a.source_order;
   $('uid').textContent=a.uid+' ↗';$('uid').href='./catalogue.html?uid='+encodeURIComponent(a.uid)+'&lang='+lang();
   $('time').textContent=a.frame_label;
   $('sensor-info').textContent=[a.sensor,a.sequence,a.width+' × '+a.height,a.phase,a.score_candidate?tr('Default scoring','默认评测'):a.paired?tr('Reference only','仅配对参考'):tr('No paired reference','缺配对参考')].join('  ·  ');
   $('impact').textContent=[a.tie==='cross_mode_unknown'?tr('Shared second, mode order unknown.','同秒跨模式先后未知。'):a.tie==='stereo'?tr('Shared stereo instant.','双目同步时刻。'):a.tie==='shared_label'?tr('Several frames share this label.','多帧共用时标。'):'',a.boundary_note?tr('Contact timing uncertain.','触地边界不确定。'):''].filter(Boolean).join(' ');
   cursor();params();
 }
 function reset(){
   $('search').value='';$('mission').value='';$('gate').value='';warning='';group='';filter('CE6',0);
 }
 optionMenus();translate();filter(picked,preferred,true);
 $('stream').onchange=()=>{const idx=view[selected].frame_idx;stream=$('stream').value;applyStream(idx)};
 $('slider').oninput=()=>seek(Number($('slider').value));$('previous').onclick=()=>seek(selected-1);$('next').onclick=()=>seek(selected+1);
 $('play').onclick=()=>{playing=!playing;play()};
 motion.addEventListener?.('change',e=>{playing=!e.matches;play()});
 all('#scope button').forEach(b=>b.onclick=()=>{warning='';group=b.dataset.body;$('mission').value='';$('gate').value='';$('search').value='';filter(group==='Moon'||!group?'CE6':'',0)});
 $('clear').onclick=reset;
 for(const id of ['mission','gate','search'])$(id).addEventListener(id==='search'?'input':'change',()=>{warning='';filter('',0)});
 $('lang').onclick=()=>{
   zh=!zh;try{localStorage.setItem('descentatlas-lang',lang())}catch{}
   const a=$('mission').value,b=$('gate').value;translate();optionMenus();$('mission').value=a;$('gate').value=b;filter(picked,view[selected]?.frame_idx||0,true);
 };
 $('curve').onclick=e=>{
   if(!chart)return;
   const {l,r,first,last}=chart,t=first+(last-first)*(e.clientX-cv.getBoundingClientRect().left-l)/(r-l);
   let i=0;view.forEach((q,j)=>{if(Math.abs(q.frame_idx-t)<Math.abs(view[i].frame_idx-t))i=j});seek(i);
 };
 $('csv').onclick=()=>{
   const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"',head=['event_id','frame_idx',...bank.keys];
   const rows=view.map(r=>[picked,r.frame_idx,...bank.keys.map(k=>r[k])].map(esc).join(','));
   const u=URL.createObjectURL(new Blob([[head.join(','),...rows].join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
   const a=document.createElement('a');a.href=u;a.download='DescentAtlas-'+picked+(stream?'-'+stream:'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
 };
 new ResizeObserver(()=>plot()).observe($('curve'));
})();
