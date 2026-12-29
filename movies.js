"use strict";
(() => {
 const $=id=>document.getElementById(id);
 const all=window.atlasFilms;
 let zh=document.documentElement.lang.startsWith('zh');
 const tr=(a,b)=>zh?b:a;
 const titles={
  ce6:['Chang’e 6','嫦娥六号','Lunar farside','月球背面'],ce4:['Chang’e 4','嫦娥四号','Von Kármán crater','冯·卡门撞击坑'],
  ce3:['Chang’e 3','嫦娥三号','Mare Imbrium','雨海'],ce5:['Chang’e 5','嫦娥五号','Oceanus Procellarum','风暴洋'],
  mars:['Mars 2020','毅力号','Jezero crater','杰泽罗撞击坑'],msl:['Curiosity','好奇号','Gale crater','盖尔撞击坑'],
  bennu:['OSIRIS-REx','OSIRIS-REx','Nightingale','夜莺采样点'],
  l17b:['Moon sim','月球仿真','Taurus–Littrow','陶拉斯–利特罗谷'],mphx:['Mars sim','火星仿真','Phoenix site','凤凰号着陆区']
 };
 const ordered=['ce6','ce4','ce3','ce5','mars','msl','bennu','l17b','mphx'].map(id=>all.find(a=>a.id===id));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!motion.matches;
 const fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 let selected=ordered.find(f=>f.id===new URLSearchParams(location.search).get('gif'))||ordered[0];
 function filmSrc(){
  const f=selected;
  const file='./assets/clips/'+f.id+(playing?'.gif':'.png');
  const el=$('film-img');
  if(el.getAttribute('src')!==file)el.src=file;
  $('play-clip').textContent=playing?tr('Show still','查看首帧'):tr('Play GIF','播放动图');
  $('play-clip').setAttribute('aria-label',playing?tr('Stop animation and show first frame','停止动画并显示首帧'):tr('Play animation from first frame','从首帧播放动图'));
 }
 function render(){
  const f=selected, t=f.meta, name=titles[f.id];
  [...$('film-list').children].forEach((b,i)=>{
   b.textContent=titles[ordered[i].id][+zh]; b.setAttribute('aria-pressed',String(ordered[i]===f));
  });
  const img=$('film-img');
  img.width=f.width;img.height=f.height;
  img.alt=name[+zh]+tr(' · Full image (left) and depth (right)',' · 左侧全幅影像，右侧光轴深度');
  filmSrc();
  $('sample-count').textContent=f.shown===f.frames?tr('All '+f.frames+' frames','全部 '+f.frames+' 帧'):tr(f.shown+' of '+f.frames.toLocaleString('en-US')+' frames','抽取 '+f.shown+' / '+f.frames.toLocaleString('en-US')+' 帧');
  $('get-gif').href='./assets/clips/'+f.id+'.gif';
  $('get-gif').textContent='GIF · '+(f.bytes/1e6).toFixed(1)+' MB ↓';
  $('clip-world').textContent=({Moon:tr('Moon','月球'),Mars:tr('Mars','火星'),Bennu:tr('Bennu','贝努')})[t[2]]+'  /  '+t[5]+'  ·  '+(t[4]==='sim'?tr('Sim','仿真'):tr('Flight','实拍'));
  $('film-name').textContent=name[+zh]+' · '+name[2+Number(zh)];
  $('clip-id').textContent=f.clip_id;
  $('clip-label').textContent=tr('Median depth · First to last','有效深度中位数 · 首帧至末帧');
  $('clip-scale').textContent=fmt(t[15])+' → '+fmt(t[16])+' m';
  let timing=t[6]==='order_only'?tr('Only frame order is reliable. The labels cannot establish a frame rate.','按采集顺序排列，原标签不足以推算帧率。'):((t[6]==='instrument_time'?tr('Instrument time','仪器时标'):tr('Simulation time','仿真相对时间'))+' · '+Number(t[18]).toFixed(2)+' s');
  $('clip-time').textContent=t[7]+' × '+t[8]+'  ·  '+t[14].toLocaleString('en-US')+tr(' frames. ',' 帧。')+timing;
  $('clip-go').textContent=tr('Inspect this sequence →','查看这段的曲线与逐帧记录 →');
  $('clip-go').href='./sequences.html?clip='+encodeURIComponent(t[0])+'&lang='+(zh?'zh':'en');
  $('film-key').replaceChildren(document.createTextNode(tr('Left: full camera view with fixed display levels across the clip. Right: optical-axis Z. Each colour scale spans that frame’s 1st to 99th percentiles. Grey means missing depth. Playback is retimed. ','左侧为全幅影像，同段采用固定显示范围。右侧为光轴深度，色标随每帧有效深度的第 1 至第 99 百分位变化，灰色表示无效区域。动图已调整播放节奏。')));
  const a=document.createElement('a');a.href='./downloads/gif-frames.json';a.textContent=tr('Frame mapping ↗','动图取帧表 ↗');$('film-key').append(a);
 }
 ordered.forEach(f=>{
  const b=document.createElement('button');b.type='button';
  b.addEventListener('click',()=>{selected=f;render();if(location.protocol.startsWith('http')){let u=new URL(location.href);u.searchParams.set('gif',f.id);history.replaceState(null,'',u)}});
  $('film-list').append(b);
 });
 $('play-clip').addEventListener('click',()=>{playing=!playing;filmSrc()});
 if(motion.addEventListener)motion.addEventListener('change',e=>{playing=!e.matches;filmSrc()});
 window.updateFilmLanguage=v=>{zh=v;render()};
 render();
 // The thumbnail uses all 15 valid-pixel medians of CE6_M1_0401-0415.
 const median=[75.77185821533203, 71.52136993408203, 66.92066192626953, 61.964454650878906, 56.78775405883789, 47.71869659423828, 43.85467529296875, 40.395748138427734, 37.30177688598633, 34.56664276123047, 30.140336990356445, 28.409561157226562, 26.80113410949707, 25.248567581176758, 23.720142364501953];
 const a=median[0],b=median[median.length-1],points=median.map((v,k)=>[22+340*k/(median.length-1),48+98*(a-v)/(a-b)]);
 $('curve-thumb').innerHTML='<rect width="384" height="176" fill="#e0ebe4"/>'+[48,80.7,113.3,146].map(y=>'<path d="M22 '+y+'h340" stroke="#b9cec4" stroke-dasharray="4 4"/>').join('')+
 '<path d="M'+points.join(' L')+'" fill="none" stroke="#11645e" stroke-width="2.5"/>'+points.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===0||i===14?4.5:3.1)+'" fill="'+(i===0||i===14?'#bc4824':'#11645e')+'"/>').join('')+
 '<g font-family="monospace" font-size="13" fill="#152e30"><text x="22" y="28">75.77 m</text><text x="362" y="28" text-anchor="end">CE6  /  0401–0415</text><text x="362" y="166" text-anchor="end">23.72 m</text></g>';
})();
