"use strict";
(() => {
const $ = id => document.getElementById(id), all = selector => Array.from(document.querySelectorAll(selector));
const fmt = n => Number(n).toLocaleString('en-US'), tr = (en,cn) => zh ? cn : en;
let zh = new URLSearchParams(location.search).get('lang') === 'zh';
if (!location.search.includes('lang=')) {
  try { zh = localStorage.getItem('descentatlas-lang') === 'zh'; } catch {}
}
const titles = new Map(all('[data-zh]').map(el=>[el,el.textContent]));
const gh = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
const project = location.pathname.split('/').filter(Boolean)[0];
if (gh) {
 const slug=(project && !project.endsWith('.html')) ? project : gh[1]+'.github.io';
 if (/^[A-Za-z0-9._-]+$/.test(slug)) {
   $('repo').href='https://github.com/'+gh[1]+'/'+slug;
   $('repo').hidden=false;
 }
}
function menu(open) {
 $('nav').classList.toggle('open',open);
 $('hamb').setAttribute('aria-expanded',String(open));
}
$('hamb').onclick=()=>menu($('hamb').getAttribute('aria-expanded')!=='true');
$('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if (e.key==='Escape'&&$('nav').classList.contains('open')) {menu(false);$('hamb').focus()}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))menu(false)});

const gras=[['GRAS','https://moon.bao.ac.cn/mall/moonDATA']];
const info={
 CE3:['Chang’e 3','嫦娥三号','LCAM','Local stereo and orbital terrain are supplemented by Yutu stereo and LOLA altimetry. The 2A and 2B levels of one exposure are counted once.','使用局部立体和轨道地形，另有玉兔双目与 LOLA 测高。同次曝光的 2A 和 2B 只计一次。',gras],
 CE4:['Chang’e 4','嫦娥四号','LCAM','Lunar farside descent with orbital and multiview references. LCAM and Yutu-2 PCAM products supply additional checks.','月背下降影像配有轨道地形与多视参考。补充 LCAM 和玉兔二号 PCAM 产品用于交叉核验。',gras],
 CE5:['Chang’e 5','嫦娥五号','LCAM','GRAS 2A camera products with duplicate releases removed. Depth references include orbital and local terrain and multiscale reconstruction.','采用 GRAS 2A 科学产品并剔除重复发布件。深度参考包括轨道与局部地形以及多尺度重建。',[...gras,['LCAM 2A','https://doi.org/10.12350/CLPDS.GRAS.CE5.LCAM-2A.vA']]],
 CE6:['Chang’e 6','嫦娥六号','LCAM','Farside landing records with Map1 and Map2, orbital terrain and near-field stereo. Some navigation and reference products share map control.','月背着陆影像，包含 Map1、Map2、轨道地形及近场双目支持。部分导航解算和地形参考共享制图控制。',[...gras,['Map1 / Map2','https://zenodo.org/records/14934337']]],
 SLIM:['SLIM','SLIM','CAM-MZ','Camera views from the ISAS/JAXA release with visual localization and orbital terrain. The sampled sequence ends before touchdown.','从 ISAS/JAXA 发布的相机画面取样，以视觉定位和轨道地形配准。本段未覆盖触地时刻。',[['ISAS / JAXA','https://www.isas.jaxa.jp/home/slim/SLIM/gallery/index.html']]],
 BG1:['Blue Ghost 1','蓝色幽灵一号','SCALPSS','Six camera streams from NASA technical reports. The catalogue separates 204 full panels from 1,614 calibrated regions that exclude header text.','六路相机影像来自 NASA 技术报告。204 幅保留完整面板，1,614 幅取排除顶部读数的标定区域。',[['NASA 00410','https://ntrs.nasa.gov/citations/20260000410'],['NASA 11516','https://ntrs.nasa.gov/citations/20250011516']]],
 M20:['Mars 2020','火星 2020','RDC / LCAM','PDS calibrated descent imagery with HiRISE and CTX terrain references. The example above is from the rover down-look camera.','PDS 标定的下降影像配有 HiRISE 与 CTX 地形参考。上方展示的是毅力号下视相机画面。',[['NASA PDS','https://doi.org/10.17189/ccya-fk09'],['USGS','https://www.usgs.gov/data/mars-2020-terrain-relative-navigation-hirise-dtm-mosaic']]],
 MSL:['Curiosity','好奇号','MARDI','Descent imagery over Gale crater from the MARDI engineering data records. Depth is estimated from registered terrain.','来自 MARDI 工程数据记录的盖尔陨石坑下降影像，配准地形用于估算深度。',[['NASA PDS','https://doi.org/10.17189/1520173']]],
 H2:['Hayabusa2','隼鸟二号','ONC / TIR / MASCam','Visible, thermal and MASCOT observations at Ryugu. The full inventory includes ascent and other observation phases.','龙宫小行星的可见光、热红外和 MASCOT 观测。总数包含回升和其他辅助观测。',[['ONC','https://doi.org/10.17597/isas.darts/hyb2-00200'],['TIR','https://doi.org/10.17597/isas.darts/hyb2-00300'],['MASCam','https://doi.org/10.17597/isas.darts/hyb2-00800']]],
 OREX:['OSIRIS-REx','OSIRIS-REx','NavCam 2 / SamCam','Rehearsals and sample acquisition at Bennu. Agency releases and research copies are recorded separately.','贝努小行星的采样演练与采样下降。按机构发布件和科研副本分别标注来源。',[['NASA SVS','https://svs.gsfc.nasa.gov/31244/'],['Zenodo','https://doi.org/10.5281/zenodo.8319117']]]
};
const targets={Moon:'月球',Mars:'火星',Ryugu:'龙宫',Bennu:'贝努'};
let body='all';
const missions=window.atlasCoverage.missions.filter(m=>m.mission!=='SIM');
function bar(n,total){
 const f=(100*n/total).toFixed(1)+'%';
 return '<span class="bar" style="--frac:'+f+'"><b></b><em>'+f+'</em></span>';
}
function vals(m) {
 return [m.frames,m.window,m.paired].map(n=>'<span>'+fmt(n)+'</span>').join('')+bar(m.paired,m.window);
}
function catalogue(q='') {
  return './catalogue.html?'+(q ? q+'&':'')+'lang='+(zh?'zh':'en');
}
function list() {
 const opened=all('#rows details[open]').map(x=>x.id);
 const rows=missions.filter(m=>body==='all'||m.body===body||(body==='small'&&['Ryugu','Bennu'].includes(m.body)));
 const sum={frames:0,window:0,paired:0};
 $('rows').innerHTML=rows.map(m=>{
  const [name,cn,cam,en,note,refs]=info[m.mission],label=tr(name,cn),world=tr(m.body,targets[m.body]);
  for(const k of Object.keys(sum))sum[k]+=m[k];
  const pairs=(100*m.paired/m.window).toFixed(1)+'%';
  const detail=world+' · '+m.streams+tr(' camera stream'+(m.streams===1?'':'s'),' 条相机序列')+' · '+tr(pairs+' paired',pairs+' 有配对')+' · '+fmt(m.candidates)+tr(' evaluation candidates',' 幅评价候选');
  return '<details id="m-'+m.mission+'"><summary class="line"><span><b>'+label+'</b><small>'+cam+'</small></span><span>'+world+'</span>'+vals(m)+'<svg class="ic"><use href="#plus"/></svg></summary><div class="mission-more"><p class="facts">'+detail+'</p><p>'+tr(en,note)+'</p>'+'<a href="'+catalogue('mission='+m.mission)+'">'+tr('Browse records','查看逐帧记录')+' →</a>'+refs.map(([l,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+l+' ↗</a>').join('')+'</div></details>';
 }).join('');
 for (const id of opened) if($(id))$(id).open=true;
 $('totals').innerHTML='<span>'+tr('Total','合计')+'</span><span></span>'+vals(sum)+'<span></span>';
 all('[data-body]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.body===body)));
}
all('[data-body]').forEach(b=>b.onclick=()=>{body=b.dataset.body;list()});
function chart() {
 const svg=$('chart'), by=[...missions].sort((a,b)=>b.frames-a.frames);
 let el='<title>'+tr('Flight image count by mission, sorted by total','按总量排序的实拍影像数')+'</title>';
 by.forEach((m,i)=>{
   const h=96*m.frames/by[0].frames,x=21+i*34.5,y=130-h;
   el+='<g><title>'+m.mission+' · '+fmt(m.frames)+'</title><rect fill="#96bcb1" x="'+x+'" y="'+y+'" width="23" height="'+h+'"/><rect fill="#216b62" x="'+x+'" y="'+(130-h*m.paired/m.frames)+'" width="23" height="'+(h*m.paired/m.frames)+'"/><text x="'+(x+11.5)+'" y="145" text-anchor="middle" style="font:9px var(--mono);fill:#152e30">'+m.mission+'</text></g>'
 });
 svg.innerHTML=el+'<g style="font:10px var(--mono);fill:#152e30"><rect x="22" y="11" width="9" height="9" fill="#216b62"/><text x="36" y="19">'+tr('Paired','实拍配对')+'</text><rect x="107" y="11" width="9" height="9" fill="#96bcb1"/><text x="121" y="19">'+tr('Other images','其他影像')+'</text></g>';
}
const cache={},loading={};
let key='change6', cursor=[1470,1344], observing=false;
window.inflatePreview=async function(raw) {
 const bin=atob(raw),arr=new Uint8Array(bin.length);
 for(let j=0;j<arr.length;j++)arr[j]=bin.charCodeAt(j);
 const stream=new Blob([arr]).stream().pipeThrough(new DecompressionStream('deflate'));
 return await new Response(stream).arrayBuffer();
};
async function getDepth(k) {
 if(cache[k])return cache[k];
 if(!loading[k])loading[k]=(async()=>{
  if(!window.atlasZ?.[k])await new Promise((ok,bad)=>{
   const s=document.createElement('script');s.src='./assets/'+k+'-z.js';s.onload=ok;s.onerror=bad;document.head.appendChild(s);
  });
  const arr=new Uint16Array(await window.inflatePreview(window.atlasZ[k]));
  const f=window.atlasFrames[k];
  if(arr.length!==f.w*f.h)throw Error('Depth dimensions');
  for(let y=0;y<f.h;y++)for(let x=1;x<f.w;x++)arr[y*f.w+x]+=arr[y*f.w+x-1];
  delete window.atlasZ[k];
  cache[k]=arr;return arr;
 })();
 return loading[k];
}
function inspect(){
 const f=window.atlasFrames[key];
 if(!cache[key])return;
 const [x,y]=cursor,v=cache[key][y*f.w+x];
 const z=v?f.min+(v-1)*(f.max-f.min)/65534:null;
 all('.cross').forEach(c=>{
  c.hidden=false;
  c.style.left=(100*(x+.5)/f.w)+'%';c.style.top=(100*(y+.5)/f.h)+'%';
 });
 $('pos').textContent='X '+x+'   Y '+y;
 $('reading').textContent=z===null?tr('No depth','无深度'):'Z '+z.toFixed(key==='change6'?2:1)+' m';
}
function loadDepth() {
 const k=key;
 getDepth(k).then(()=>{if(k===key)inspect()}).catch(()=>{
  if(k===key)$('hint').textContent=tr('This browser supports static previews only. Download the sample to inspect pixels.','当前浏览器仅显示静态预览，可下载样例查询像素。');
 });
}
function probe(e){
 const r=e.currentTarget.getBoundingClientRect(), f=window.atlasFrames[key];
 const clamp=(x,n)=>Math.max(0,Math.min(n-1,Math.floor(x*n)));
 cursor=[clamp((e.clientX-r.left)/r.width,f.w),clamp((e.clientY-r.top)/r.height,f.h)];inspect();
}
function mat(a){return a.map(r=>r.map(n=>n.toFixed(5).padStart(11,' ')).join(' ')).join('\n')}
const records={
 change6:{cursor:[1470,1344],pack:'DescentAtlas-Real-CE6',
   title:['Chang’e 6 · Lunar farside','嫦娥六号 · 月球背面'],
   explain:['A small crater spans the lower half of this LCAM view. The 3 cm Map1 grid is projected into the camera to obtain optical-axis depth. Its reconstruction shares descent imagery with the pose estimate. Only the display contrast is adjusted.','画面下方可见小型撞击坑。将格网间距 3 厘米的 Map1 按相机位姿投影到画面，得到光轴深度。地形重建和位姿解算共用部分下降影像。仅网页预览调整对比度。'],
   credit:['Science data provided by the China National Space Administration.','科学数据由国家国防科技工业局提供。'],
   refs:'<a href="https://moon.bao.ac.cn/mall/moonDATA">GRAS · LCAM-1 2A</a> / <a href="https://zenodo.org/records/14934337">Map1</a>'},
 jezero:{cursor:[885,542],pack:'DescentAtlas-Real-M20',
   title:['Mars 2020 · Jezero crater','火星 2020 · 杰泽罗陨石坑'],
   explain:['The rover down-look camera captured Jezero on 18 February 2021. The reference projects HiRISE terrain through the estimated camera pose. The colour scale spans hundreds of metres in this frame.','毅力号下视相机于 2021 年 2 月 18 日拍摄杰泽罗陨石坑。按估计位姿投影 HiRISE 轨道地形，同一幅图中的光轴深度跨度达数百米。'],
   credit:['Courtesy NASA/JPL-Caltech.','影像由 NASA/JPL-Caltech 提供。'],
   refs:'<a href="https://doi.org/10.17189/ccya-fk09">PDS · RDC</a> / <a href="https://doi.org/10.5066/P9REJ9JN">USGS · HiRISE</a>'},
 taurus:{cursor:[513,458],pack:'DescentAtlas-Sim-L17b',
   title:['L17b · Simulated lunar descent','L17b · 月球仿真下降'],
   explain:['The simulated camera approaches terrain near the Apollo 17 site in Taurus–Littrow. The landform comes from an LROC terrain model with synthetic detail. Pose, lighting and depth are known in the renderer.','仿真相机接近阿波罗 17 号着陆区附近的陶拉斯–利特罗谷。地形来自 LROC 数字地形模型，并叠加合成细节。相机位姿、照明和深度来自渲染过程。'],
   credit:['DescentAtlas · Rendered view 033. Terrain from NASA/GSFC/Arizona State University.','DescentAtlas · 仿真第 033 帧。地形由 NASA/GSFC/亚利桑那州立大学提供。'],
   refs:'<a href="./downloads/terrains.csv">LROC NAC · Apollo 17</a>'},
 phoenix:{cursor:[510,220],pack:'DescentAtlas-Sim-MPHX',
   title:['MPHX · Simulated Mars','MPHX · 火星仿真下降'],
   explain:['The rendered camera approaches Martian terrain near the Phoenix landing site. The depth map records the first visible surface along each camera ray.','仿真相机接近凤凰号着陆区附近的火星地形。渲染器为每条射线记录首次可见的地表交点。'],
   credit:['DescentAtlas · MPHX 025. Terrain from NASA/JPL-Caltech/UArizona.','DescentAtlas · MPHX 025。地形由 NASA/JPL-Caltech/亚利桑那大学提供。'],
   refs:'<a href="https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/">USGS</a>'}
};
function frame(newFrame=false){
 const sim=key==='taurus'||key==='phoenix',f=window.atlasFrames[key],spec=records[key];
 if(newFrame){
  cursor=[...spec.cursor];
  all('.cross').forEach(c=>c.hidden=true);
  $('pos').textContent='X —   Y —';$('reading').textContent='Z — m';
  for(const i of ['photo','depth']){
   const el=$(i);el.width=f.w;el.height=f.h;el.src='./assets/'+(i==='photo'?f.asset:key+'-z.png');
  }
 }
 $('photo').alt=f.uid+tr(' · full field of view',' · 完整视场');
 $('depth').alt=f.uid+tr(' · optical-axis depth in metres',' · 米制光轴深度');
 $('image-type').textContent=sim?tr('Rendered image','仿真影像'):tr('Camera image','相机影像');
 $('size').textContent=f.w+' × '+f.h;
 $('uid').textContent=f.uid;
 $('record-link').href=catalogue('uid='+encodeURIComponent(f.uid));
 const unit=n=>n<100?n.toFixed(2):fmt(Math.round(n));
 $('minZ').textContent=unit(f.min);$('maxZ').textContent=unit(f.max)+' m';
 $('location').textContent=tr(...spec.title);$('frame-link').href='./downloads/'+spec.pack+'.zip';
 $('valid').textContent=fmt(f.valid)+' / '+fmt(f.w*f.h)+tr(' valid pixels',' 个有效像素')+' ('+(100*f.valid/f.w/f.h).toFixed(2)+'%). '+tr('Median Z','中位深度')+' '+f.median.toFixed(2)+' m.';
 $('calib').textContent='K\n'+mat(f.K)+'\n\nT_cw\n'+mat(f.T);
 $('explain').textContent=tr(...spec.explain);
 $('credit').innerHTML=tr(...spec.credit)+' '+spec.refs;
 all('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frame===key)));
 if(observing)loadDepth();
}
window.pickAtlasFrame=(id,updateSurface=true)=>{
 if(!records[id])return;
 if(key!==id){key=id;frame(true)}
 if(updateSurface&&window.setAtlasSurface)window.setAtlasSurface(id==='taurus'||id==='change6'?'change6':'jezero');
};
all('[data-frame]').forEach(b=>b.onclick=()=>window.pickAtlasFrame(b.dataset.frame));
all('.plate').forEach((p,i)=>{
 p.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')probe(e)});
 p.addEventListener('pointerdown',probe);
 p.addEventListener('focus',()=>{observing=true;loadDepth()});
 p.addEventListener('keydown',e=>{
  const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},dir=dirs[e.key];if(!dir)return;
  e.preventDefault();const f=window.atlasFrames[key];
  cursor=cursor.map((v,j)=>Math.max(0,Math.min((j===0?f.w:f.h)-1,v+dir[j]*(e.shiftKey?10:1))));
  inspect();
 });
});
function language(){
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=tr('DescentAtlas · Lunar and Martian descent sequences','DescentAtlas · 月球与火星下降序列');
 for(const [el,en]of titles)el.textContent=zh?el.dataset.zh:en;
 $('lang').textContent=tr('中文','EN');$('lang').setAttribute('aria-label',tr('切换至中文','Switch to English'));
 $('hamb').setAttribute('aria-label',tr('Menu','菜单'));
 $('surface').setAttribute('aria-label',tr('Drag or use arrow keys to rotate the 3D terrain. Home resets the view.','拖动或使用方向键旋转地形，按 Home 键复位。'));
 $('reset').title=tr('Reset view','恢复视角');$('reset').setAttribute('aria-label',$('reset').title);
 $('texture').title=tr('Switch relief and photo texture','切换起伏色彩和实拍纹理');$('texture').setAttribute('aria-label',$('texture').title);
 for(const a of all('a[href^="./sources.html"]'))a.href='./sources.html'+(zh?'?lang=zh':'?lang=en');
 for(const a of all('[data-access]')){
   const [base,hash]=a.dataset.access.split('#');
   a.href='./'+base+(base.includes('?')?'&':'?')+'lang='+(zh?'zh':'en')+(hash?'#'+hash:'');
 }
 for(const a of all('[data-catalogue]'))a.href=catalogue(a.dataset.catalogue);
 for(const a of all('[data-pilot]'))a.href='./simulation.html?lang='+(zh?'zh':'en');
 for(const a of all('[data-gifs]'))a.href='./gifs.html?'+(a.dataset.gifs==='all'?'':'group='+a.dataset.gifs+'&')+'lang='+(zh?'zh':'en');
 if($('repo')?.hidden===false)$('nav').classList.add('published');
 $('filters').setAttribute('aria-label',tr('Filter by target','按目标天体筛选'));
 $('scene-choice').setAttribute('aria-label',tr('Frame','观测样例'));
 $('nav').setAttribute('aria-label',tr('Sections','站点导航'));
 all('.plate').forEach((el,i)=>el.setAttribute('aria-label',i===0?tr('Image pixel probe','影像像素查询'):tr('Depth pixel probe','深度像素查询')));
 $('status').textContent='';
 for(const a of all('[data-sequences]'))a.href='./sequences.html?'+(a.dataset.sequences?a.dataset.sequences+'&':'')+'lang='+(zh?'zh':'en');
 list();chart();frame();inspect();
 window.updateFilmLanguage?.(zh);
}
$('lang').onclick=()=>{
 zh=!zh;try{localStorage.setItem('descentatlas-lang',zh?'zh':'en')}catch{}
 if(location.protocol.startsWith('http')){const url=new URL(location.href);url.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',url)}
 language();
};
$('copy-cite').onclick=async()=>{
 const bib=$('bib');
 try{await navigator.clipboard.writeText(bib.textContent);$('status').textContent=tr('Copied','已复制')}
 catch{
  const sel=window.getSelection(),range=document.createRange();range.selectNodeContents(bib);
  sel.removeAllRanges();sel.addRange(range);
  const ok=document.execCommand('copy');
  if(ok)sel.removeAllRanges();
  $('status').textContent=ok?tr('Copied','已复制'):tr('Select and copy this entry','请复制已选中的条目');
 }
};
language();
if('IntersectionObserver'in window){
 const io=new IntersectionObserver(arr=>{if(arr.some(x=>x.isIntersecting)){observing=true;loadDepth();io.disconnect()}},{rootMargin:'450px'});
 io.observe($('explore'));
}else{observing=true;loadDepth()}
})();
