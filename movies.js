"use strict";
(() => {
 const $=id=>document.getElementById(id), films=window.atlasFilms;
 const legacy={ce3:'CE3',ce4:'CE4',ce5:'CE5',ce6:'CE6',mars:'M20',msl:'MSL',bennu:'OREX_TAG',l17b:'SIM_L17b_F0',mphx:'SIM_MPHX_F0'};
 const arg=new URLSearchParams(location.search).get('gif');
 let selected=films.find(f=>f.id===(legacy[arg]||arg))||films.find(f=>f.id==='CE6');
 let zh=document.documentElement.lang.startsWith('zh');
 const tr=(en,cn)=>zh?cn:en, show=n=>Number(n).toLocaleString('en-US'), title=f=>zh?f.name_zh:f.name_en;
 const planet=f=>zh?({Moon:'月球',Mars:'火星',Ryugu:'龙宫',Bennu:'贝努',Eros:'爱神星',Itokawa:'丝川'})[f.body]:f.body;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!motion.matches;
 const list=$('film-list'), select=document.createElement('select');
 select.id='film-select';
 const quick=['CE3','CE4','CE5','CE6'].map(id=>{
   const b=document.createElement('button'); b.type='button';b.className='quick-start';
   const f=films.find(v=>v.id===id);b.onclick=()=>choose(f);list.append(b);return {b,f};
 });
 select.onchange=()=>choose(films.find(f=>f.id===select.value));list.append(select);
 const turns=[-1,1].map(step=>{
   const b=document.createElement('button');b.type='button';b.textContent=step<0?'←':'→';b.dataset.turn=step;
   b.onclick=()=>choose(films[films.indexOf(selected)+step]);list.append(b);return b;
 });
 function choose(f){
   if(!f)return;
   selected=f;render();
   if(location.protocol.startsWith('http')){const u=new URL(location.href);u.searchParams.set('gif',f.id);history.replaceState(null,'',u)}
 }
 function src(){
   const file='./assets/clips/'+selected.id+(playing?'.gif':'.png'),el=$('film-img');
   if(el.getAttribute('src')!==file)el.src=file;
   $('play-clip').textContent=playing?tr('Show still','查看静帧'):tr('Play GIF','播放动图');
   $('play-clip').setAttribute('aria-label',playing?tr('Switch to the cover frame','切换到封面帧'):tr('Play GIF','播放动图'));
 }
 function language(){
   list.setAttribute('aria-label',tr('Select a descent','选择一次下降'));
   select.setAttribute('aria-label',tr('All 59 previews','全部 59 个预览'));
   quick.forEach(({b,f})=>b.textContent=title(f));
   select.replaceChildren();
   const groups=new Map();
   for(const f of films){
     const key=(f.domain==='real'?tr('Flight','实拍'):tr('Simulation','仿真'))+' · '+planet(f);
     if(!groups.has(key)){
       const box=document.createElement('optgroup');box.label=key;groups.set(key,box);select.append(box);
     }
     groups.get(key).append(new Option(title(f)+'  ·  '+show(f.frames)+tr(' images',' 幅'),f.id));
   }
   turns[0].setAttribute('aria-label',tr('Previous descent','上一次下降'));
   turns[1].setAttribute('aria-label',tr('Next descent','下一次下降'));
 }
 function render(){
   const f=selected, img=$('film-img'),stereo=f.layout==='stereo_left_depth',solo=f.layout==='photo_only';
   select.value=f.id;
   quick.forEach(({b,f:t})=>b.setAttribute('aria-pressed',String(t.id===f.id)));
   turns[0].disabled=f===films[0];turns[1].disabled=f===films.at(-1);
   img.width=f.width;img.height=f.height;
   img.alt=title(f)+' · '+(solo?tr('Full image','完整影像'):stereo?tr('Stereo pair and port Z','左右影像和左目光轴深度'):tr('Full image and Z','完整影像与光轴深度'));
   src();
   const n=stereo?f.clock_groups:f.frames,unit=stereo?tr(' instants',' 个时刻'):tr(' frames',' 帧');
   $('sample-count').textContent=(n===f.shown?tr('All ','全部 ')+show(n):f.shown+' / '+show(n))+unit;
   $('get-gif').href='./'+f.gif;
   $('get-gif').textContent='GIF · '+(f.bytes/1e6).toFixed(1)+' MB ↓';
   $('clip-world').textContent=planet(f)+'  /  '+(f.domain==='sim'?tr('Simulation','仿真'):tr('Flight','实拍'))+'  /  '+f.id;
   $('film-name').textContent=title(f);
   $('clip-id').textContent=f.sensors.join('  ·  ');
   $('clip-label').textContent=solo?tr('Free fall','自由落体'):tr('Paired views / all images','深度与位姿配对 / 全部影像');
   $('clip-scale').textContent=solo?tr('Images only','仅影像'):show(f.paired_frames)+' / '+show(f.frames);
   const timing=f.time_gate==='order_only'?tr('Use observation order only.','时标仅用于排序。'):tr('Time span ','时间跨度 ')+Number(f.elapsed_s).toLocaleString('en-US',{maximumFractionDigits:3})+' s'+tr('.','。');
   const details=f.id==='CE4'?tr('The order across modes within each shared second is unknown.','同秒内不同模式的先后未知。'):solo?tr('The four frames have no reference pose or depth.','4 帧均无参考深度和位姿。'):tr(show(f.score_frames)+' frames pass the default evaluation filter.',show(f.score_frames)+' 帧可参与默认评测。');
   $('clip-time').textContent=timing+' '+details;
   $('clip-go').textContent=tr('Inspect this descent →','查看完整序列与逐帧记录 →');
   $('clip-go').href='./sequences.html?event='+encodeURIComponent(f.id)+'&lang='+(zh?'zh':'en');
   const spatial=solo?tr('Full MASCam view.','MASCam 全画幅影像。'):stereo?tr('Left and right images share one time step. Depth refers to the left view.','左右影像同一时刻，最右为左目光轴深度。'):tr('Full camera view on the left and optical-axis depth on the right.','左侧为全幅影像，右侧为光轴深度。');
   const depth=solo?'':tr(' Grey is missing depth. Each colour bar spans the valid 1st–99th percentiles in metres.','灰色为无效区域，逐帧色标覆盖有效深度的第 1 至 99 百分位，单位米。');
   $('film-key').replaceChildren(document.createTextNode(spatial+depth+tr(' Playback is retimed. Contrast is adjusted for viewing. ','预览调整了播放节奏和部分影像的亮度。')));
   const a=document.createElement('a');a.href='./downloads/gif-frames.json';a.textContent=tr('Frame map ↗','动图取帧表 ↗');$('film-key').append(a);
 }
 $('play-clip').onclick=()=>{playing=!playing;src()};
 motion.addEventListener?.('change',e=>{playing=!e.matches;src()});
 window.updateFilmLanguage=v=>{zh=v;language();render()};
 language();render();
 const z=films.find(f=>f.id==='CE6').summary_z;
 const low=Math.min(...z),high=Math.max(...z), points=z.map((v,k)=>[(22+340*k/(z.length-1)).toFixed(1),(46+98*(high-v)/(high-low)).toFixed(1)]);
 $('curve-thumb').innerHTML='<rect width="384" height="176" fill="#e0ebe4"/>'+[46,79,112,144].map(y=>'<path d="M22 '+y+'h340" stroke="#b9cec4" stroke-dasharray="4 4"/>').join('')+
 '<path d="M'+points.join(' L')+'" fill="none" stroke="#11645e" stroke-width="2.4"/>'+[points[0],points.at(-1)].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.2" fill="#bc4824"/>').join('')+
 '<g font-family="monospace" font-size="13" fill="#152e30"><text x="22" y="28">'+show(Math.round(z[0]))+' m</text><text x="362" y="28" text-anchor="end">CE6  /  #000–509</text><text x="362" y="166" text-anchor="end">'+z.at(-1).toFixed(2)+' m</text></g>';
})();
