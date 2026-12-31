"use strict";
(() => {
 const $=id=>document.getElementById(id), films=window.atlasFilms;
 const show=n=>Number(n).toLocaleString('en-US');
 const movieViews=f=>f.views?.length?f.views:[f];
 const category=f=>f.domain==='sim'?'sim':f.body==='Moon'?'moon':f.body==='Mars'?'mars':'asteroids';
 const totals={all:0,moon:0,mars:0,asteroids:0,sim:0};
 for(const f of films){const n=movieViews(f).length;totals.all+=n;totals[category(f)]+=n}
 const home=!!$('film-list');
 const asset=path=>'./'+path.replace(/^\.\//,'')+(location.protocol.startsWith('http')?'?v=20261231a':'');
 const span=v=>v.first_frame==null?'':'#'+v.first_frame+(v.first_frame===v.last_frame?'':'–#'+v.last_frame);
 const sensor=v=>{
   const camera=v.preview_sensor||v.sensors?.join(' / ')||v.stream_id||v.id, mode=String(v.preview_mode||'');
   const distinct=mode&&mode!==camera&&!camera.endsWith('-'+mode);
   return [camera,distinct?mode:'',v.band].filter(Boolean).join(' · ');
 };
 const label=v=>sensor(v)+(v.source_width&&v.source_height?'  ·  '+v.source_width+' × '+v.source_height:'');
 // A preview is independent of the event-wide record filter on the sequence page.
 window.createAtlasPreview=onSelect=>{
   const select=$('view-select'), imgId=home?'film-img':'anim', play=$(home?'play-clip':'play');
   const save=$(home?'get-gif':'savegif'), count=$(home?'sample-count':'gif-count'), note=$(home?'film-key':'movie-note');
   let event,clip,zh,playing=false;
   const tr=(a,b)=>zh?b:a;
   const eventName=()=>zh?event.name_zh:event.name_en;
   const options=(v,list)=>label(v)+(list.some(o=>o!==v&&label(o)===label(v))?'  ·  '+(span(v)||v.stream_id):'');
   function media(){
     if(!clip)return;
     const src=asset(playing?clip.gif:clip.poster||clip.gif.replace(/\.gif$/i,'.png'));
     const alt=[eventName(),sensor(clip),clip.layout==='photo_only'?tr('Full image','全幅影像'):tr('Full image and optical-axis depth','全幅影像与光轴深度')].join(' · ');
     const image=$(imgId);
     // Replacing the element prevents a previous camera from lingering under a new label.
     if(image.getAttribute('src')!==src){
       const next=document.createElement('img');
       next.id=imgId;next.width=clip.width;next.height=clip.height;next.alt=alt;
       next.loading=playing?'eager':'lazy';next.decoding='async';next.src=src;
       image.replaceWith(next);
     }else image.alt=alt;
     play.textContent=playing?tr('Show still','查看静帧'):tr('Play GIF','播放动图');
     play.setAttribute('aria-label',play.textContent+' · '+sensor(clip));
   }
   function links(){
     const lang=zh?'zh':'en';
     const query=new URLSearchParams({event:event.id,view:clip.id,lang});
     if(home){
       $('clip-go').href='./sequences.html?'+query;
       for(const a of document.querySelectorAll('[data-sequences=""]'))a.href=$('clip-go').href;
       for(const a of document.querySelectorAll('[data-gifs]')){
         const group=a.dataset.gifs, params=new URLSearchParams();
         if(group!=='all')params.set('group',group);
         if(group==='all'||group===category(event)){
           params.set('event',event.id);params.set('view',clip.id);
         }
         params.set('lang',lang);
         a.href='./gifs.html?'+params;
         const badge=a.querySelector('b');
         if(badge)badge.textContent=show(totals[group])+(group==='all'?tr(' GIFs',' 个 GIF'):'');
       }
     }else{
       $('gif-gallery').href='./gifs.html?'+query;
       $('gif-total').textContent='· '+show(totals.all)+tr(' GIFs',' 个 GIF');
       $('home').href='./index.html?'+new URLSearchParams({gif:event.id,view:clip.id,lang});
       $('back').href=$('home').href+'#clips';
       document.title=eventName()+' · '+select.title+' · DescentAtlas';
     }
   }
   function render(f,chinese,requested){
     const list=movieViews(f);
     const id=requested??(event===f?clip.id:null);
     const v=list.find(item=>item.id===id)||list[0];
     if(event!==f||clip!==v)playing=false;
     event=f;clip=v;zh=chinese;
     select.hidden=list.length<2;$('view-single').hidden=!select.hidden;
     select.replaceChildren(...list.map(o=>new Option(options(o,list),o.id)));
     select.value=v.id;select.title=options(v,list);
     $('view-single').textContent=label(v);
     $('view-source').textContent=v.stream_id||f.channels?.join(' · ')||'';
     $('view-range').textContent=span(v)?tr('Event frames ','原序列帧号 ')+span(v):'';
     const legacyPair=v.layout==='stereo_left_depth';
     const total=v.optical_frames??v.stream_frames??(legacyPair?f.clock_groups:f.frames);
     count.textContent=tr('Preview ','预览 ')+show(v.shown)+' / '+show(total)+(legacyPair?tr(' instants',' 个时刻'):tr(' frames',' 帧'));
     save.href=asset(v.gif);save.download=v.id+'.gif';save.textContent='GIF · '+(v.bytes/1e6).toFixed(1)+' MB ↓';
     save.setAttribute('aria-label',tr('Download GIF','下载 GIF')+' · '+eventName()+' · '+options(v,list));
     const picture=v.layout==='photo_only'
       ?tr('Full image only. This view has no reference depth.','该镜头无参考深度，仅展示全幅影像。')
       :tr('Full image at left, matching optical-axis depth at right. Grey marks missing depth. The scale covers the 1st to 99th percentiles in metres for each frame.','左侧为全幅影像，右侧为对应的光轴深度。灰色表示深度缺失。色标取各帧有效值第 1 至 99 百分位，单位米。');
     const timing=f.time_gate==='order_only'?tr(' Playback follows frame order only.','动图只反映帧序。'):tr(' Playback is retimed.','动图调整了播放节奏。');
     note.textContent=picture+timing;
     if(home){
       const a=document.createElement('a');a.href=asset('downloads/gif-frames.json');a.textContent=tr('Frame map ↗','动图取帧表 ↗');
       note.append(document.createTextNode(tr(' Some images are contrast-adjusted for display. ','部分影像已为预览调整对比度。')),a);
     }else note.append(document.createTextNode(tr(' Camera filters below affect records only.','下方相机筛选仅用于逐帧记录。')));
     links();media();
     return v.id;
   }
   function stop(){if(playing){playing=false;media()}}
   play.onclick=()=>{playing=!playing;media()};
   select.onchange=()=>onSelect(select.value);
   matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{if(e.matches)stop()});
   return {render,stop,get id(){return clip?.id}};
 };
 if(!home)return;
 const legacy={ce3:'CE3',ce4:'CE4',ce5:'CE5',ce6:'CE6',mars:'M20',msl:'MSL',bennu:'OREX_TAG',l17b:'SIM_L17b_F0',mphx:'SIM_MPHX_F0'};
 const opts=new URLSearchParams(location.search), arg=opts.get('gif');
 let selected=films.find(f=>f.id===(legacy[arg]||arg))||films.find(f=>f.id==='CE6');
 let zh=document.documentElement.lang.startsWith('zh');
 const tr=(en,cn)=>zh?cn:en, title=f=>zh?f.name_zh:f.name_en;
 const planet=f=>zh?({Moon:'月球',Mars:'火星',Ryugu:'龙宫',Bennu:'贝努',Eros:'爱神星',Itokawa:'丝川'})[f.body]:f.body;
 const preview=window.createAtlasPreview(id=>choose(selected,id));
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
 function choose(f,id){
   if(!f)return;
   selected=f;render(id);
   if(location.protocol.startsWith('http')){
     const u=new URL(location.href);
     u.searchParams.set('gif',f.id);u.searchParams.set('view',preview.id);
     history.replaceState(null,'',u);
   }
 }
 function language(){
   list.setAttribute('aria-label',tr('Select a descent','选择一次下降'));
   select.setAttribute('aria-label',tr('Choose a descent','选择下降序列'));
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
 function render(viewId){
   const f=selected;
   select.value=f.id;
   quick.forEach(({b,f:t})=>b.setAttribute('aria-pressed',String(t.id===f.id)));
   turns[0].disabled=f===films[0];turns[1].disabled=f===films.at(-1);
   $('clip-world').textContent=planet(f)+'  /  '+(f.domain==='sim'?tr('Simulation','仿真'):tr('Flight','实拍'))+'  /  '+f.id;
   $('film-name').textContent=title(f);
   $('clip-id').textContent=tr('Full descent','完整序列')+' · '+show(f.streams)+tr(f.streams===1?' camera stream':' camera streams',' 路相机流');
   $('clip-label').textContent=f.paired_frames?tr('Paired images / all images','深度与位姿配对 / 全部影像'):tr('All images','全部影像');
   $('clip-scale').textContent=(f.paired_frames?show(f.paired_frames)+' / ':'')+show(f.frames);
   const timing=f.time_gate==='order_only'?tr('Use observation order only.','时标仅用于排序。'):tr('Full descent spans ','整条序列跨度 ')+Number(f.elapsed_s).toLocaleString('en-US',{maximumFractionDigits:3})+' s'+tr('.','。');
   const details=f.id==='CE4'?tr('The order across modes within each shared second is unknown.','同秒内不同模式的先后未知。'):!f.paired_frames?tr('No reference pose or depth.','本序列无参考深度和位姿。'):tr(show(f.score_frames)+' frames pass the default evaluation filter.',show(f.score_frames)+' 帧可参与默认评测。');
   $('clip-time').textContent=timing+' '+details;
   $('clip-go').textContent=tr('Inspect the full descent →','查看完整序列与逐帧记录 →');
   preview.render(f,zh,viewId);
 }
 window.updateFilmLanguage=v=>{zh=v;language();render()};
 language();render(opts.get('view'));
 const z=films.find(f=>f.id==='CE6').summary_z;
 const low=Math.min(...z),high=Math.max(...z), points=z.map((v,k)=>[(22+340*k/(z.length-1)).toFixed(1),(46+98*(high-v)/(high-low)).toFixed(1)]);
 $('curve-thumb').innerHTML='<rect width="384" height="176" fill="#e0ebe4"/>'+[46,79,112,144].map(y=>'<path d="M22 '+y+'h340" stroke="#b9cec4" stroke-dasharray="4 4"/>').join('')+
 '<path d="M'+points.join(' L')+'" fill="none" stroke="#11645e" stroke-width="2.4"/>'+[points[0],points.at(-1)].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.2" fill="#bc4824"/>').join('')+
 '<g font-family="monospace" font-size="13" fill="#152e30"><text x="22" y="28">'+show(Math.round(z[0]))+' m</text><text x="362" y="28" text-anchor="end">CE6  /  #000–509</text><text x="362" y="166" text-anchor="end">'+z.at(-1).toFixed(2)+' m</text></g>';
})();
