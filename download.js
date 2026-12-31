'use strict';
(() => {
const {volumes:vol,descents:all,guide,sidecars}=window.DescentDownloads;
const $=id=>document.getElementById(id), qs=s=>[...document.querySelectorAll(s)];
const params=new URLSearchParams(location.search), byId=new Map(all.map(d=>[d.id,d]));
let zh=params.get('lang')==='zh', mode='', pick=new Set(), extra=false, mission='';
if(!params.has('lang')) { try { zh=localStorage.getItem('descentatlas-lang')==='zh' } catch {} }
const t=(en,cn)=>zh?cn:en, lang=()=>zh?'zh':'en';
const names={Moon:['Moon','月球'],Mars:['Mars','火星'],Ryugu:['Ryugu','龙宫'],Bennu:['Bennu','贝努'],Itokawa:['Itokawa','丝川'],Eros:['Eros','爱神星']};
const types={v1_real:['Flight','实拍'],v1_sim:['Simulation','主库仿真'],pilot:['Multi-sensor','多传感器']};
const presets=['slim','ce6','pilot','events','main','full'];
const size=n=>n>=1e9?(n/1e9).toFixed(2)+' GB':n>=1e6?(n/1e6).toFixed(2)+' MB':Math.ceil(n/1000)+' kB';
const tr=new Map(qs('[data-zh]').map(el=>[el,el.textContent]));
const path=v=>v[0]+'/'+v[1];
const baseCmd='python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir .';
const seqCmd='python Atlas/release/events/build_folders.py --root Atlas';
const pilotCmd='python 00_StartHere/receive_pilot.py';
const isPilot=d=>d.kind==='pilot';
const key=d=>d[1].split('-')[2];
const mainZip=v=>v[1].startsWith('DescentAtlas-v1.0-');
const make=(name,cls,content)=>{
 const el=document.createElement(name);
 if(cls)el.className=cls;
 if(content!==undefined)el.textContent=content;
 return el;
};
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[’'\s._\-/·]/g,'');
const choices=all.map(d=>{
 const srch=clean([d.id,d.en,d.zh,d.mission,d.keywords,...names[d.body],...types[d.kind],isPilot(d)?'Pilot events event camera fisheye rolling shutter action mono stereo lidar 事件相机 鱼眼 运动相机 单目 双目 左右 激光雷达 点云':'',d.body==='Moon'?'lunar':'',d.body==='Mars'?'martian':'',d.mission==='M20'?'火星2020 Perseverance':'',d.mission.startsWith('CE')?'嫦娥'+d.mission.slice(2)+'号':'',d.mission==='H2'?'隼鸟二号 Hayabusa2':''].join('|'));
 const row=make('div','da-option'), lab=make('label'), box=make('input'), text=make('span'), title=make('b'), sub=make('small'), preview=make('a');
 box.type='checkbox';box.value=d.id;
 box.onchange=()=>{
   box.checked?pick.add(d.id):pick.delete(d.id);
   mode='';mission='';update();
 };
 text.append(title,sub);lab.append(box,text);row.append(lab,preview);$('choices').append(row);
 return {d,srch,row,box,title,sub,preview};
});
const urlFor=(href)=>{
 const [base,hash]=href.split('#'),j=base.indexOf('?'),q=new URLSearchParams(j<0?'':base.slice(j+1));
 q.set('lang',lang());
 return (j<0?base:base.slice(0,j))+'?'+q.toString()+(hash?'#'+hash:'');
};
function changeSelect(id,map,label){
 const parent=$(id),old=parent.value;parent.replaceChildren(new Option(label,''));
 for(const [k,v]of Object.entries(map))parent.add(new Option(t(...v),k));
 if(old in map)parent.value=old;
}
function translate(){
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=t('Download DescentAtlas · Files and instructions','DescentAtlas 下载与使用指南');
 for(const [el,en]of tr)el.textContent=zh?el.dataset.zh:en;
 $('locale').textContent=t('中文','EN');$('locale').setAttribute('aria-label',t('切换至中文','Switch to English'));
 for(const a of qs('a[data-nav]'))a.setAttribute('href',urlFor(a.getAttribute('href')));
 $('manual').href='./downloads/Guide.'+t('en','zh-CN')+'.md';
 $('find').placeholder=t('Mission, camera or ID','任务、相机或编号');
 changeSelect('body',names,t('All bodies','全部天体'));
 changeSelect('kind',types,t('All types','全部类型'));
 for(const {d,title,sub,preview} of choices){
  title.textContent=zh?d.zh:d.en;
  sub.textContent=d.id+'  ·  '+t(...names[d.body])+'  ·  '+t(...types[d.kind])+'  ·  '+d.n.toLocaleString('en-US')+t(isPilot(d)?' instants':' frames',isPilot(d)?' 个时刻':' 帧');
  if(d.scores===0) sub.textContent+=t(' · Images only',' · 仅影像');
  preview.href=urlFor('./'+(isPilot(d)?'simulation':'gifs')+'.html?event='+encodeURIComponent(d.id));
  preview.textContent='GIF ↗';preview.setAttribute('aria-label',t('Preview ','预览 ')+title.textContent);
 }
 filter();update();
}
function filter(){
 const terms=$('find').value.trim().split(/\s+/).map(clean),kind=$('kind').value,body=$('body').value;
 let count=0;
 for(const r of choices){
   r.row.hidden=!(terms.every(q=>r.srch.includes(q))&&(!body||r.d.body===body)&&(!kind||r.d.kind===kind));
   if(!r.row.hidden)count++;
 }
 $('match').textContent=count?t(count+' matches',count+' 条匹配'):t('No matches','无匹配结果');
 $('pick-matches').disabled=!count;
 $('choices').scrollTop=0;
}
function choose(code,jump=false){
 mode=code;mission='';extra=['main','full'].includes(mode);
 pick=new Set(all.filter(d=>code==='full'||code==='events'||code==='main'&&!isPilot(d)||code==='pilot'&&isPilot(d)||code==='slim'&&d.id==='SLIM'||code==='ce6'&&d.id==='CE6').map(d=>d.id));
 $('body').value='';$('kind').value=code==='pilot'?'pilot':'';$('find').value='';
 filter();update();revealSelected();
 if(jump)$('plan').scrollIntoView({block:'start'});
}
function revealSelected(){
 const active=choices.find(r=>!r.row.hidden&&r.box.checked);
 if(active){const box=$('choices');box.scrollTop+=active.row.getBoundingClientRect().top-box.getBoundingClientRect().top-6}
}
function saveURL(){
 const url=new URL(location.href);
 for(const p of ['p','event','context','mission'])url.searchParams.delete(p);
 url.searchParams.set('lang',lang());
 if(mission)url.searchParams.set('mission',mission);
 else if(mode) url.searchParams.set('p',mode);
 else{url.searchParams.set('event',[...pick].join(','));if(extra)url.searchParams.set('context','1')}
 try { history.replaceState(null,'',url) } catch {}
}
function prepare(){
 const chosen=all.filter(d=>pick.has(d.id)),main=chosen.filter(d=>!isPilot(d)),pilot=chosen.filter(isPilot);
 const parts=new Set(chosen.flatMap(d=>d.p));
 if(mode==='slim')parts.delete(vol.findIndex(v=>v[1]==='DescentAtlas-v1.0-COMMON-001.zip'));
 if(extra){
   const missions=new Set(main.map(d=>d.mission));
   vol.forEach((v,i)=>{if(mainZip(v)&&missions.has(key(v)))parts.add(i)});
 }
 if(mode==='full')parts.add(guide);
 const files=vol.filter((v,i)=>parts.has(i)),m=files.filter(mainZip);
 const bytes=files.reduce((sum,v)=>sum+v[2],0),unpacked=files.reduce((sum,v)=>sum+v[3],0);
 const folders=new Map();
 for(const v of files){if(!folders.has(v[0]))folders.set(v[0],[]);folders.get(v[0]).push(v)}
 const cmds=[],dest=[];
 if(main.length){
   const missions=[...new Set(m.map(key))];
   const whole=vol.filter(v=>mainZip(v)&&missions.includes(key(v))).length===m.length;
   const options=m.length===119?'--require-all':whole?missions.map(k=>'--mission '+k).join(' '):m.map(v=>'--part '+v[1]).join(' ');
   const full=main.length===59,dir=full?'AllEvents':'Sequences';
   cmds.push(baseCmd+' '+options+' --output Atlas');
   cmds.push(seqCmd+(full?' --out Atlas/AllEvents':main.map(d=>' --event '+d.id).join('')));
   dest.push('Atlas/'+dir+(main.length===1?'/'+main[0].dir+'/preview.html':'/index.html'));
 }
 if(pilot.length){
   cmds.push(pilotCmd+(pilot.length===9?' --all':pilot.map(d=>' --sequence '+d.id).join(''))+' --output Pilot');
   dest.push('Pilot/DescentAtlas-MissionSim/index.html');
 }
 if(mode==='full'){cmds.push('python -m zipfile -e 00_StartHere/DescentAtlas-00-Guide.zip .');dest.push('DescentAtlas-Guide/README.zh-CN.md')}
 const notes=mode==='full'?sidecars:sidecars.filter(r=>main.length&&['manifest.json','SHA256SUMS','receive_descentatlas.py'].includes(r[1])||pilot.length&&['receive_pilot.py','SHA256SUMS-Pilot.txt'].includes(r[1]));
 return {chosen,main,pilot,files,folders,bytes,unpacked,cmds,dest,notes};
}
function titleOf(d){
 if(mission)return t('Full group · ','整组 · ')+mission;
 if(mode==='slim')return t('SLIM · Two volumes','SLIM · 两卷起步');
 if(mode==='full')return t('Complete release','完整库');
 if(mode==='main')return t('All of v1.0','主库全量');
 if(mode==='events')return t('All descent records','全部下降序列');
 if(mode==='pilot')return t('Multi-sensor Pilot','多传感器仿真');
 if(d.chosen.length===1)return d.chosen[0].id;
 return d.chosen.length+t(' selected descents',' 条已选下降序列');
}
function volumeLabels(group){
 const names=group.map(v=>v[1]);
 if(names.every(s=>/^DescentAtlas-v1\.0-[A-Z0-9]+-\d{3}\.zip$/.test(s))){
  const ranges=[];
  for(const name of names){
   const id=name.slice(-7,-4),last=ranges[ranges.length-1];
   if(last&&Number(last[1])+1===Number(id))last[1]=id;
   else ranges.push([id,id]);
  }
  return t('ZIP numbers ','卷号 ')+ranges.map(([a,b])=>a===b?a:a+'–'+b).join(', ');
 }
 return names.map(s=>s.replace(/^DescentAtlas-(?:Pilot-)?/,'')).join(' · ');
}
function render(s){
 const n=s.chosen.length,box=$('numbers'),cmds=$('commands');
 box.replaceChildren();$('take').hidden=!n;$('command-box').hidden=!n;
 $('after').replaceChildren();$('filenames').replaceChildren();$('folders').replaceChildren();
 cmds.textContent=s.cmds.join('\n');$('copy-commands').textContent=t('Copy commands','复制命令');
 if(!n){
  box.append(make('h3','',t('Choose at least one descent','请选择一条下降序列')));
  $('after').append(make('a','da-line',t('↑ Select files for commands','↑ 选定数据后生成命令')));
  $('after').firstChild.href='#plan';return;
 }
 const tag=make('div','da-name',titleOf(s)),count=make('span','',s.files.length+t(' ZIPs',' 个 ZIP'));
 tag.append(count);box.append(tag);
 if(n>1&&n<12&&mode===''){
  const picked=make('div','da-picked');
  for(const d of s.chosen){
   const chip=make('button','',d.id+' ×');chip.type='button';
   chip.setAttribute('aria-label',t('Remove ','移除 ')+d.id);
   chip.onclick=()=>{pick.delete(d.id);mode='';mission='';update()};picked.append(chip);
  }
  box.append(picked);
 }
 const b=make('div','da-total',size(s.bytes));b.append(make('small','',t(' download',' 下载量')));box.append(b);
 box.append(make('p','da-room',t('Approx. ','保留 ZIP 与解压数据约需 ')+size(s.bytes+s.unpacked)+t(' with ZIPs and extracted data','')));
 const txt=mode==='slim'?t('90 lunar frames, including 55 scoring candidates. Skips the larger common volume.','90 帧月面实拍，55 帧进入默认评测。精简方案省去首个公共卷。'):
 mode==='full'?t('68 descents, plus mission context, the guide and 27 small files.','68 条下降、任务上下文、指南和 27 个小文件。'):
 mode==='events'?t('Leaves out 17 additional volumes and the guide ZIP.','省去另外 17 个数据卷和指南 ZIP。'):
 s.main.some(d=>d.scores===0)?t('H2_MASCOT is image-only.','H2_MASCOT 仅有影像。'):
 s.main.length===0?t('Includes the toolkit once. No main archive needed.','已计入一次公共工具包，无需主库。'):
 extra?t('Includes all v1.0 ZIPs for the selected missions.','已包含选中任务的所有主库分卷。'):
 t('Only ZIPs needed for these descents. Shared volumes are counted once.','只取这些序列所需的卷，公共卷只计一次。');
 box.append(make('p','da-scope',txt));
 for(const [folder,group]of s.folders){
  const line=make('div','da-folder'),name=make('code','',folder),qty=make('span','',group.length+' × ZIP');
  const label=make('div','da-location');
  label.append(name,make('small','',volumeLabels(group)));
  line.append(label,qty);$('folders').append(line);
 }
 $('files-label').textContent=t('View ZIP names and required files','展开 ZIP 名称与所需文件');
 const files=$('filenames');
 for(const [folder,group]of s.folders){
  files.append(make('strong','',folder));
  for(const f of group){const line=make('div','da-file');line.append(make('code','',f[1]),make('small','',size(f[2])));files.append(line)}
 }
 files.append(make('strong','',t('Also in the starter kit','接收工具包已含以下小文件')));
 for(const r of s.notes)files.append(make('code','da-smallfile',path(r)));
 $('cmd-title').textContent=titleOf(s)+' · '+t('Restore','还原命令');
 const after=$('after');after.append(make('strong','',t('Open after extraction','还原后打开')));
 for(const name of s.dest)after.append(make('code','',name));
}
function update(){
 for(const c of choices){c.box.checked=pick.has(c.d.id);c.row.classList.toggle('chosen',c.box.checked)}
 $('context').checked=extra;$('context').disabled=!all.some(d=>pick.has(d.id)&&!isPilot(d));
 for(const b of qs('#presets button'))b.setAttribute('aria-pressed',String(mode===b.dataset.pick));
 render(prepare());saveURL();
}
$('find').oninput=filter;$('body').onchange=filter;$('kind').onchange=filter;
$('pick-matches').onclick=()=>{for(const {row,d}of choices)if(!row.hidden)pick.add(d.id);mode='';mission='';update()};
$('clear-plan').onclick=()=>{mode='';mission='';extra=false;pick.clear();update()};
$('context').onchange=()=>{mode='';mission='';extra=$('context').checked;update()};
for(const b of qs('[data-pick]')) b.onclick=e=>{e.preventDefault();choose(b.dataset.pick,b.tagName==='A')};
$('locale').onclick=()=>{zh=!zh;try{localStorage.setItem('descentatlas-lang',lang())}catch{} translate();revealSelected()};
$('copy-commands').onclick=async()=>{
 const code=$('commands');
 try{await navigator.clipboard.writeText(code.textContent);$('copy-commands').textContent=t('Copied','已复制')}
 catch{const range=document.createRange();range.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('copy-commands').textContent=t('Press Ctrl+C or ⌘C','请按 Ctrl+C 或 ⌘C')}
};
$('export-files').onclick=()=>{
 const s=prepare();if(!s.files.length)return;
 const address=document.querySelector('[data-cloud]')?.href;
 const lines=['DescentAtlas • '+titleOf(s),address||'https://houchenfeng.github.io/DescentAtlas/download.html?lang='+lang()+'#archive',
 t('Starter kit','接收工具包')+'  https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-StartHere.zip',
 t('Open DescentAtlas数据集. Tick the ZIPs listed for each folder and select Download (下载).','进入「DescentAtlas数据集」，在各目录中勾选列出的 ZIP，点击「下载」。'),
 s.chosen.map(d=>d.id).join(', '),'',s.files.length+' ZIP · '+s.bytes+' bytes',
 ...s.files.map(v=>path(v)+'\t'+v[2]),'',t('Required files included in the starter kit','所需小文件，已随接收工具包提供'),...s.notes.map(path),'',
 t('Run from the parent of 00_StartHere','在包含 00_StartHere 的数据根目录运行'),'python -m pip install numpy pillow',...s.cmds,'',t('Open','打开'),...s.dest,''];
 const url=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
 const a=make('a');a.href=url;a.download='DescentAtlas-'+(mission?'mission-'+mission:mode||s.chosen[0].id+(s.chosen.length>1?'-plus':''))+'-files.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
};
changeSelect('kind',types,t('All types','全部类型'));
const startMission=params.get('mission');
const chooseMission=code=>{
 const selected=all.filter(d=>(isPilot(d)?'pilot-':'')+d.mission===code);
 if(!selected.length)return false;
 mission=code;mode='';extra=!isPilot(selected[0]);
 pick=new Set(selected.map(d=>d.id));
 $('find').value=selected[0].mission==='SIM'?'':selected[0].mission;
 $('kind').value=selected[0].kind;$('body').value='';
 filter();update();revealSelected();return true;
};
for(const a of qs('a[data-whole]'))a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 e.preventDefault();
 if(chooseMission(a.dataset.whole)){
  $('by-mission').open=false;
  const u=new URL(location.href);u.hash='plan';try{history.replaceState(null,'',u)}catch{}
  $('plan').scrollIntoView({block:'start'});
 }
});
function openFolderList(){if(location.hash==='#by-mission')$('by-mission').open=true}
addEventListener('hashchange',openFolderList);openFolderList();
if(startMission&&chooseMission(startMission)){
 // Selection, directory scope and filters have been initialized together.
}else if(params.has('event')){
 const ids=params.get('event').split(',').filter(k=>byId.has(k));
 pick=new Set(ids);extra=params.get('context')==='1';
 if(ids.length&&ids.every(id=>isPilot(byId.get(id)))){$('kind').value='pilot'}
}else choose(presets.includes(params.get('p'))?params.get('p'):'slim');
translate();revealSelected();
})();
