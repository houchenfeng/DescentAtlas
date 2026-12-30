"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const all = query => [...document.querySelectorAll(query)];
  const mono = value => '<code>' + escape(value) + '</code>';
  const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => n.toLocaleString('en-US');
  const params = new URLSearchParams(location.search);
  const langKey = 'descentatlas-lang';
  let zh = params.get('lang') === 'zh';
  if (!params.has('lang')) { try { zh = localStorage.getItem(langKey) === 'zh'; } catch {} }
  const t = (en,cn) => zh ? cn : en;
  const labels = new Map(all('[data-zh]').map(el=>[el,el.textContent]));
  const small = window.matchMedia('(max-width:815px)');
  const size = 10;
  const missions = {
    CE3:['Chang’e 3','嫦娥三号'], CE4:['Chang’e 4','嫦娥四号'], CE5:['Chang’e 5','嫦娥五号'], CE6:['Chang’e 6','嫦娥六号'],
    SLIM:['SLIM','SLIM'], BG1:['Blue Ghost 1','蓝色幽灵一号'], M20:['Mars 2020','火星 2020'], MSL:['Curiosity','好奇号'],
    H2:['Hayabusa2','隼鸟二号'], OREX:['OSIRIS-REx','OSIRIS-REx'], SIM:['Simulation','仿真']
  };
  const bodies = {Moon:'月球',Mars:'火星',Ryugu:'龙宫',Bennu:'贝努',Itokawa:'丝川',Eros:'爱神星'};
  const sourceTypes = {
    science_archive:['Science archive','科学归档'],agency_media:['Agency media','机构发布'],research_copy:['Research copy','科研副本'],render:['Rendered','仿真渲染']
  };
  const depthTypes = {
    orbital_terrain:['Orbital terrain','轨道地形'],mixed_terrain:['Mixed terrain','多源地形'],local_terrain:['Local terrain','局部地形'],
    shape_and_navigation:['Shape + navigation','形状模型与导航'],shape_and_spice:['Shape + SPICE','形状模型与 SPICE'],
    shape_backplane:['Shape backplane','形状模型投影'],optical_reconstruction:['Optical reconstruction','光学重建'],render:['Rendered','仿真渲染'],unavailable:['Unavailable','缺失']
  };
  const levels = {
    paired:['In window · paired','窗口内 · 有配对'],
    missing:['In window · unpaired','窗口内 · 无配对'],
    'outside-paired':['Outside · geometry','窗口外 · 有几何'],
    'outside-missing':['Outside · no geometry','窗口外 · 无几何'],
    geometry:['Any phase · geometry','任意阶段 · 有几何'],
    'no-geometry':['Any phase · no geometry','任意阶段 · 无几何'],
    candidate:['Evaluation candidate','评测候选'],strict_window:['Strict window (optional)','严格窗口（可选）']
  };
  const coverageTypes = {'50':['≥ 50%','≥ 50%'],'90':['≥ 90%','≥ 90%'],'100':['100%','100%'],'partial':['> 0% and < 100%','大于 0% 且不足 100%'],'0':['0%','0%']};
  const selectDefs = {
    mission:[missions,['All missions','全部任务']],status:[levels,['All states','全部状态']],
    coverage:[coverageTypes,['All coverage','不限覆盖率']],source:[sourceTypes,['All sources','全部来源']]
  };
  const state = {domain:['real','sim'].includes(params.get('domain'))?params.get('domain'):'',
    mission:'',status:'',coverage:'',source:'',sequence:(params.get('sequence')||'').slice(0,160),
    event:(params.get('event')||'').trim().slice(0,160),clip:(params.get('clip')||'').slice(0,160),uid:(params.get('uid')||'').trim().slice(0,160),
    q:params.get('uid')?'':(params.get('q')||'').slice(0,160),focus:(params.get('focus')||'').slice(0,160),page:parseInt(params.get('page'),10)||1};
  for(const [k,[dict]] of Object.entries(selectDefs)){
    const v=params.get(k);
    if(Object.hasOwn(dict,v))state[k]=v;
  }
  function reconcile(){
    if (state.domain==='real'){
      if(state.mission==='SIM')state.mission='';
      if(state.source==='render')state.source='';
    }else if(state.domain==='sim'){
      if(state.mission!=='SIM')state.mission='';
      if(state.source!=='render')state.source='';
    }
  }
  reconcile();
  const query = (current=false) => {
    const u=new URLSearchParams();
    if(zh||params.has('lang'))u.set('lang',zh?'zh':'en');
    if(current&&selected!=null)u.set('uid',frames[selected].uid);
    else for(const key of Object.keys(state)) {
      if(key==='page'&&state.page===1)continue;
      if(state[key]!=='' )u.set(key,state[key]);
    }
    return u.size?'?'+u.toString().replace(/%2F/g,'/'):'';
  };
  function sync(){
    try { history.replaceState(null,'',location.pathname+query()); } catch {}
  }
  function moreFilters(visible){
    $('search-form').classList.toggle('filters-open',visible);
    $('more-filters').setAttribute('aria-expanded',String(visible));
  }
  function leaveExactFrame(){
    if(state.uid){state.uid='';$('q').value=state.q;}
  }
  function options(){
    for(const [name,[dict,first]] of Object.entries(selectDefs)){
      const el=$(name);
      el.replaceChildren(new Option(t(...first),''));
      for(const [v,entry]of Object.entries(dict)){
        if(state.domain&&(name==='mission'||name==='source')){
          if((state.domain==='sim') !== (v==='SIM'||v==='render'))continue;
        }
        el.add(new Option(t(...entry),v));
      }
      el.value=state[name];
    }
    trackOptions();
    for(const el of all('[data-domain]'))el.setAttribute('aria-pressed',String(el.dataset.domain===state.domain));
  }
  function translate(){
    document.documentElement.lang=zh?'zh-CN':'en';
    document.title=t('Frame catalogue · DescentAtlas','逐帧目录 · DescentAtlas');
    for(const [el,en]of labels)el.textContent=zh?el.dataset.zh:en;
    $('loading').textContent=t('Loading the local index…','正在加载本地索引…');
    $('language').textContent=t('中文','EN');
    $('language').setAttribute('aria-label',t('切换至中文','Switch to English'));
    $('q').placeholder=t('Search by UID, event, stream or product','搜索 UID、事件、相机流或产品号');
    $('domains').setAttribute('aria-label',t('Data type','影像类型'));
    $('prev').setAttribute('aria-label',t('Previous page','上一页'));
    $('forward').setAttribute('aria-label',t('Next page','下一页'));
    for(const a of all('.home'))a.href='./index.html?lang='+(zh?'zh':'en');
    for(const a of all('.sample-link'))a.href='./index.html?lang='+(zh?'zh':'en')+'#download';
    options();
  }
  let frames=[],raw,sources,terrain,fields,hashes,matched=[],selected=null,ready=false,failed=false,busy=false;
  const percent = f => {
    if(!f)return '0%';
    if(f===1)return '100%';
    const v=(100*f).toFixed(2);
    return v==='0.00'?'<0.01%':v==='100.00'?'>99.99%':v+'%';
  };
  const codeIcon = name => '<svg class="ic" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const bar = f => '<span class="bar-bg"><i style="width:'+(100*f)+'%"></i></span>';
  const map = (m,k) => m[k]?t(...m[k]):k;
  // Keep catalogue row indices intact. They also address the packed 96-byte digest rows.
  const streams=new Map(), events=new Map(), clips=new Map(), uidRows=new Map();
  const gates={
    order_only:['Frame order only','仅按帧序'],
    instrument_time:['Instrument time','仪器时标'],
    sim_time:['Simulation time','仿真时标']
  };
  const ordered=[], eventOrder=[];
  let clipsReady=false, eventsReady=false;
  const frameNumber = n => String(n).padStart(6,'0');
  const frameAt = (id,k) => events.get(id)?.rows[k];
  function prepareEvents(){
    // Event order comes from the event table. Stream order and the original digest table stay unchanged.
    const data=window.DescentAtlasEvents;
    if(!Array.isArray(data)||data.length!==59)throw Error('Missing event index');
    const used=new Set();
    for(const [id,en,cn,gate,uids]of data){
      const rows=uids.map(uid=>uidRows.get(uid.toLowerCase()));
      const first=frames[rows[0]];
      if(!first||events.has(id)||!['order_only','interval_ok'].includes(gate))throw Error('Invalid event');
      const item={id,en,cn,gate,rows,mission:first.mission,domain:first.domain,body:first.body,streams:new Map()};
      for(const i of rows){
        const r=frames[i];
        if(!r?.window||r.mission!==item.mission||r.domain!==item.domain||used.has(i))throw Error('Invalid event row');
        item.streams.set(r.sequence,(item.streams.get(r.sequence)||0)+1);
        used.add(i);
      }
      events.set(id,item);
    }
    if(used.size!==20447||frames.some((r,i)=>r.window!==used.has(i)))throw Error('Missing event rows');
    for(const item of events.values()){
      eventOrder.push(...item.rows);
      item.rows.forEach((i,n)=>{
        const r=frames[i];
        r.event=item;
        r.frameIndex=n;
        r.search+=' '+[item.id,item.en,item.cn].join(' ').toLowerCase();
      });
    }
    eventsReady=true;
    const input=params.get('frame');
    if(!state.uid&&!state.focus&&state.event&&input&&/^\d{1,6}$/.test(input)){
      const i=frameAt(state.event,Number(input));
      if(i!==undefined)state.focus=frames[i].uid;
    }
  }
  function prepareSequences(){
    frames.forEach((r,i)=>{
      const key=r.uid.toLowerCase();
      if(uidRows.has(key)||!Number.isSafeInteger(Number(r.order)))throw Error('Invalid observation identity');
      uidRows.set(key,i);
      if(!streams.has(r.sequence))streams.set(r.sequence,{id:r.sequence,mission:r.mission,domain:r.domain,rows:[]});
      streams.get(r.sequence).rows.push(i);
    });
    for(const stream of streams.values()){
      stream.rows.sort((a,b)=>Number(frames[a].order)-Number(frames[b].order));
      stream.rows.forEach((i,pos)=>{frames[i].streamIndex=pos});
      ordered.push(...stream.rows);
    }
    try{prepareEvents()}catch{events.clear()}
    // Legacy ?clip= links select a strict window within a single camera stream.
    try{
      const asset=window.DescentAtlasClips;
      if(!Array.isArray(asset)||asset.length!==147)throw Error('Missing clip index');
      const assigned=new Map();
      for(const [id,sequence,first,last,firstUID,lastUID,gate] of asset){
        const stream=streams.get(sequence), firstRow=frames[uidRows.get(firstUID.toLowerCase())];
        const length=last-first+1;
        if(!stream||!firstRow||firstRow.sequence!==sequence||clips.has(id)||length<5||!gates[gate])throw Error('Invalid clip');
        const clip={id,sequence,first,last,length,gate,mission:stream.mission,domain:stream.domain};
        for(let offset=0;offset<length;offset++){
          const i=stream.rows[firstRow.streamIndex+offset], frame=frames[i];
          if(!frame||Number(frame.order)!==first+offset||assigned.has(i)||
             (offset===0&&frame.uid!==firstUID)||(offset===length-1&&frame.uid!==lastUID))throw Error('Unexpected clip boundaries');
          assigned.set(i,clip);
        }
        clips.set(id,clip);
      }
      if(assigned.size!==12348)throw Error('Unexpected clip membership');
      for(const [i,clip]of assigned)frames[i].clip=clip;
      clipsReady=true;
    }catch{clips.clear()}
  }
  const allowed = item => item&&(!state.domain||item.domain===state.domain)&&(!state.mission||item.mission===state.mission);
  function reconcileTracks(){
    const event=events.get(state.event);
    if(state.event&&state.event!=='all'&&!allowed(event))state.event='';
    if(state.sequence&&(!allowed(streams.get(state.sequence))||(state.event&&event&&!event.streams.has(state.sequence))))state.sequence='';
    const c=clips.get(state.clip);
    if(state.clip&&state.clip!=='all'&&(!allowed(c)||(state.sequence&&c.sequence!==state.sequence)))state.clip='';
  }
  function grouped(el,items,selected,label){
    const groups=new Map();
    for(const item of items){
      if(!groups.has(item.mission)){
        const group=document.createElement('optgroup');group.label=map(missions,item.mission);
        el.append(group);groups.set(item.mission,group);
      }
      groups.get(item.mission).append(new Option(label(item),item.id));
    }
    if(selected&&![...el.options].some(opt=>opt.value===selected)){
      el.add(new Option(t('Unavailable · ','不可用 · ')+selected,selected));
    }
    el.value=selected;
    el.title=el.selectedOptions[0].textContent;
  }
  function trackOptions(){
    if(!ready)return;
    const items=[...events.values()].filter(allowed);
    const active=events.get(state.event);
    const counts=new Map();
    for(const e of (active?[active]:items)){
      for(const [id,n]of e.streams)counts.set(id,(counts.get(id)||0)+n);
    }
    const list=[...streams.values()].filter(s=>allowed(s)&&(!state.event||counts.has(s.id)));
    const seq=$('sequence'),event=$('event');
    event.replaceChildren(new Option(t('All observations','全部观测'),''),
      new Option(t('All descent events','全部下降序列')+' · '+fmt(items.length),'all'));
    grouped(event,items,state.event,e=>e.id+' · '+fmt(e.rows.length));
    seq.replaceChildren(new Option(t('All streams','全部相机流')+' · '+fmt(list.length),''));
    grouped(seq,list,state.sequence,s=>s.id+' · '+fmt(state.event?counts.get(s.id):s.rows.length));
    event.disabled=$('only-events').disabled=!eventsReady;
    $('only-events').setAttribute('aria-pressed',String(Boolean(state.event)));
    $('event-link').href=eventUrl(active);
    $('event-link').querySelector('span').textContent=active?t('View descent','查看下降'):t('View descents','浏览下降');
    $('clear-clip').hidden=!state.clip;
    const note=$('track-note'),legacy=clips.get(state.clip);
    note.hidden=false;
    const lines=[];
    if(!eventsReady)lines.push(t('Event index unavailable. Restore assets/event-members.js to enable event selection.','事件索引不可用，请补齐 assets/event-members.js。'));
    else if(active){
      lines.push(t(active.en,active.cn)+' · '+fmt(active.rows.length)+t(' images · ',' 幅 · ')+fmt(active.streams.size)+t(active.streams.size===1?' stream':' streams',' 条相机流'));
      if(active.id==='H2_MASCOT')lines.push(t('Images only. Pose and depth are unavailable.','仅有影像，缺少位姿和深度。'));
      else if(active.id==='CE4')lines.push(t('The order across modes at equal time labels is unknown.','同一时标内跨模式的先后未知。'));
      else if(active.id==='CE6')lines.push(t('Modes 1 and 2 follow joint_order. Frame numbers do not encode intervals.','模式一与模式二按 joint_order 合并。帧序不能用于推算时间间隔。'));
      else if(active.gate==='order_only')lines.push(t('Use frame order only. Capture intervals are uncertain.','仅按帧序读取，采集间隔不确定。'));
      else if(active.domain==='sim')lines.push(t('Use the simulated timestamps. Cameras can share an instant.','按仿真时标读取，不同相机可能在同一时刻成像。'));
      else lines.push(t('Check the timing and camera boundaries before using an interval.','计算时间差前先核对时标与相机切换。'));
    }else if(state.event==='all')lines.push(t('One sequence per approach or simulated flight. Frame indices start at zero within each event.','一次进近或仿真飞行对应一条下降序列。每个事件的帧号从 0 起算。'));
    else if(state.event)lines.push(t('Unknown event. Choose a descent from the list.','事件编号未知，请从列表中选择。'));
    else if(state.sequence&&streams.has(state.sequence))lines.push(t('Sorted by numeric order in this camera stream.','按原相机流内的数字帧序排列。'));
    if(state.clip){
      if(!clipsReady)lines.push(t('Optional window index unavailable.','可选窗口索引不可用。'));
      else if(state.clip==='all')lines.push(t('Optional filter · 147 strict windows','可选筛选 · 147 个严格窗口'));
      else if(legacy)lines.push(t('Optional strict window · ','可选严格窗口 · ')+legacy.id+' · '+map(gates,legacy.gate));
      else lines.push(t('Unknown strict window.','严格窗口编号未知。'));
    }
    note.textContent=lines.join('  /  ');
    note.hidden=!lines.length;
  }
  function eventUrl(e,idx){
    const args=new URLSearchParams();
    if(e)args.set('event',e.id);
    if(e&&Number.isInteger(idx))args.set('frame',idx);
    args.set('lang',zh?'zh':'en');
    return './sequences.html?'+args;
  }
  function browseUrl(key,id,r,offset){
    return './catalogue.html?'+key+'='+encodeURIComponent(id)+'&lang='+(zh?'zh':'en')+
      '&page='+(Math.floor(offset/size)+1)+'&focus='+encodeURIComponent(r.uid);
  }
  function sampleFor(uid){
    if(uid==='CE6/1_0416')return 'DescentAtlas-Real-CE6';
    if(uid==='M20/M20_RDC_03240')return 'DescentAtlas-Real-M20';
    if(/^SIM\/SIM_L17b_PORT_03[234]$/.test(uid))return 'DescentAtlas-Sim-L17b';
    if(/^SIM\/SIM_MPHX_PORT_02[456]$/.test(uid))return 'DescentAtlas-Sim-MPHX';
    return '';
  }
  function eventDetail(r){
    const e=r.event;
    if(!e)return '';
    return '<div class="event-detail"><div><a class="event-id" title="'+t('Locate frame in descent','在下降序列中定位本帧')+'" href="'+escape(eventUrl(e,r.frameIndex))+'"><span>'+t('Descent','下降序列')+'</span>'+mono(e.id)+codeIcon('out')+'</a>'+
      '<a class="link event-gif" href="./assets/clips/'+encodeURIComponent(e.id)+'.gif" target="_blank" rel="noopener">'+t('Preview GIF','预览 GIF')+codeIcon('out')+'</a></div>'+
      '<div><span>'+t('Frame index ','事件内帧号 ')+mono(frameNumber(r.frameIndex))+' · '+fmt(e.rows.length)+t(' images',' 幅')+'</span>'+
      '<a class="link event-frames" href="'+escape(browseUrl('event',e.id,r,r.frameIndex))+'">'+t('All event frames','本次下降全部帧')+'</a></div></div>';
  }
  function match(r,words){
    if(state.event&&(!r.event||(state.event!=='all'&&state.event!==r.event.id)))return false;
    if(state.sequence&&state.sequence!==r.sequence)return false;
    if(state.clip&&(!r.clip||(state.clip!=='all'&&state.clip!==r.clip.id)))return false;
    if(state.domain&&state.domain!==r.domain)return false;
    if(state.mission&&state.mission!==r.mission)return false;
    if(state.source&&state.source!==r.asset_level)return false;
    const s=state.status;
    if(s==='geometry'){ if(!r.geometry)return false; }
    else if(s==='no-geometry'){ if(r.geometry)return false; }
    else if(s==='candidate'){ if(!r.candidate)return false; }
    else if(s==='strict_window'){ if(!r.clip)return false; }
    else if(s&&s!==r.status)return false;
    const c=state.coverage;
    if(c==='partial'){if(!r.fraction||r.fraction===1)return false;}
    else if(c==='0'){if(r.fraction!==0)return false;}
    else if(c&&r.fraction<Number(c)/100)return false;
    return words.every(w=>r.search.includes(w)||r.clip?.id.toLowerCase()===w);
  }
  function statusLabel(r){
    if(r.domain==='sim')return t('Rendered pair','仿真配对');
    if(r.status==='paired')return t('Paired','进近配对');
    if(r.status==='missing')return t('Unpaired','进近未配对');
    return r.geometry?t('Geometry','有几何'):t('No geometry','无几何');
  }
  function link(url,title){
    if(!url||!url.startsWith('https://'))return '';
    return '<a class="link" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(title)+codeIcon('out')+'</a>';
  }
  function detail(){
    const root=$('record');
    root.hidden=selected===null;
    if(root.hidden){$('dock').append(root);return;}
    const r=frames[selected],sim=r.domain==='sim',geo=r.geometry;
    const yes=t('Yes','有'),no=t('No','无');
    const values=[
      [t('Original stream','原始相机流'),'<a class="stream-id" href="'+escape(browseUrl('sequence',r.sequence,r,r.streamIndex))+'">'+mono(r.sequence)+'</a>'],
      [t('Sensor','相机'),mono(r.sensor)+' · '+r.width+' × '+r.height],
      [t('Stream order','原流帧序'),mono(r.order)],
      [t('Window','进近窗口'),r.window?t('In window','窗口内'):t('Outside','窗口外')],
      [t('Pose / depth','位姿 / 深度'),(r.pose_valid==='1'?yes:no)+' / '+(r.has_depth==='1'?yes:no)],
      [t('Depth source','深度来源'),escape(map(depthTypes,r.depth_family))],
      [t('Quality screen','质量筛选'),r.candidate?t('Candidate','评价候选'):t('Excluded','非候选')],
      [t('Split','划分'),mono(r.split)]
    ];
    if(r.clip)values.push([t('Strict window','严格窗口'),'<a class="stream-id" href="'+escape(browseUrl('clip',r.clip.id,r,Number(r.order)-r.clip.first))+'">'+mono(r.clip.id)+'</a>']);
    const [url,credit]=sim?terrain[r.site]:sources[r.source_credit];
    const product=sim?r.site:r.product_id||r.source_file;
    const source=sim?t('Terrain source','地形来源'):t('Image source','影像来源');
    const provider=map(sourceTypes,r.asset_level);
    const original=sim?'':link(r.archive_url,t('Archive file','归档文件'));
    const region=r.source_parent_roi?t('Source rectangle','来源区域')+' '+mono(r.source_parent_roi):'';
    const fr=r.source_frame?t('Media frame','媒体帧')+' '+mono(r.source_frame):'';
    const sample=sampleFor(r.uid);
    root.innerHTML='<div class="picked-line"><span>'+t('FRAME DETAILS','观测详情')+'</span><a class="permalink" href="./catalogue.html'+escape(query(true))+'">'+t('Frame link','单帧链接')+codeIcon('out')+'</a><button type="button" id="close-detail" aria-label="'+t('Close details','收起详情')+'">'+codeIcon('close')+'</button></div>'+
      '<h2 id="selected-id">'+escape(r.uid)+'</h2><p class="lead-info">'+escape(map(missions,r.mission))+' · '+escape(zh?bodies[r.body]:r.body)+' · '+escape(statusLabel(r))+'</p>'+
      eventDetail(r)+
      '<div class="cover-block"><div class="cover-title"><span>'+t('Valid depth','有效深度覆盖')+'</span><strong>'+escape(percent(r.fraction))+'</strong></div>'+bar(r.fraction)+
      '<p>'+fmt(+r.valid_px)+' / '+fmt(r.width*r.height)+' '+t('pixels','像素')+'</p></div>'+
      '<dl class="properties">'+values.map(([name,v])=>'<div><dt>'+name+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+
      '<div class="origin"><p class="provider">'+source+' · '+escape(provider)+'</p><p>'+escape(credit)+'</p>'+
      (product?mono(product):'')+(r.source_file&&product!==r.source_file?mono(r.source_file):'')+
      (fr?'<p>'+fr+'</p>':'')+(region?'<p>'+region+'</p>':'')+
      '<div class="record-actions">'+link(url,sim?t('Terrain file','地形文件'):t('Source record','来源记录'))+original+
      (sample?'<a class="link" href="./downloads/'+sample+'.zip" download>'+t('Sample ZIP','样例 ZIP')+codeIcon('download-icon')+'</a>':'')+'</div></div>';
    if(small.matches){
      const button=$('row-'+selected);
      button.after(root);
      $('close-detail').onclick=()=>{chosen(selected,false);button.focus()};
    }else $('dock').append(root);
  }

  function chosen(i,open){
    if(selected!==null){
      const old=$('row-'+selected);
      if(old)old.setAttribute('aria-pressed','false');
    }
    selected=open?i:null;
    if(selected!==null)$('row-'+selected).setAttribute('aria-pressed','true');
    detail();
  }
  function render(auto=true){
    const pages=Math.max(1,Math.ceil(matched.length/size));
    state.page=Math.max(1,Math.min(state.page,pages));
    const start=(state.page-1)*size,rows=matched.slice(start,start+size);
    $('dock').append($('record'));
    if(auto||!rows.includes(selected)){
      const focus=(state.uid||state.focus||state.q).trim().toLowerCase();
      const exact=focus?rows.find(i=>frames[i].uid.toLowerCase()===focus):undefined;
      selected=exact??(small.matches&&rows.length!==1?null:(rows[0]??null));
    }
    $('rows').replaceChildren();
    for(const i of rows){
      const r=frames[i],btn=document.createElement('button');
      btn.type='button';btn.className='result';btn.id='row-'+i;btn.setAttribute('aria-pressed',String(i===selected));
      btn.setAttribute('aria-controls','record');
      const c=r.geometry?'ok':r.window?'warning':'';
      const windowName=r.domain==='sim'?t('Simulation','仿真'):r.window?t('In window','窗口内'):t('Outside','窗口外');
      const detailLine=r.event ? escape((state.event&&state.event!=='all'?'#'+frameNumber(r.frameIndex):r.event.id)+' · '+r.sequence) : escape(r.sequence);
      btn.innerHTML='<span>'+mono(r.uid)+'<small>'+detailLine+'</small></span><span><b>'+escape(r.sensor)+'</b><small>'+r.width+' × '+r.height+'</small></span>'+
        '<span class="state '+c+'"><b>'+escape(statusLabel(r))+'</b><small>'+windowName+'</small></span>'+
        '<span class="percent">'+escape(percent(r.fraction))+bar(r.fraction)+'</span>'+codeIcon('next');
      btn.onclick=()=>{
        const was=btn.getBoundingClientRect().top;
        const opening=(!small.matches||selected!==i);
        chosen(i,opening);
        if(small.matches&&opening){
          const now=btn.getBoundingClientRect().top;
          if(now<0||Math.abs(now-was)>10||now>window.innerHeight-180)btn.scrollIntoView({block:'start',behavior:'instant'});
        }
      };
      btn.onkeydown=e=>{
        if(!['ArrowUp','ArrowDown','Home','End','Escape'].includes(e.key))return;
        e.preventDefault();
        if(e.key==='Escape'&&small.matches){chosen(i,false);return}
        const target=e.key==='Home'?0:e.key==='End'?rows.length-1:rows.indexOf(i)+(e.key==='ArrowUp'?-1:1);
        if(rows[target]!==undefined){chosen(rows[target],true);$('row-'+rows[target]).focus();}
      };
      $('rows').append(btn);
    }
    detail();
    $('count').textContent=fmt(matched.length);
    $('count-noun').textContent=t(matched.length===1?'record':'records','条记录');
    const sim=matched.reduce((a,i)=>a+(frames[i].domain==='sim'?1:0),0);
    $('subtotal').textContent=fmt(matched.length-sim)+t(' flight',' 幅实拍')+' · '+fmt(sim)+t(' simulated',' 幅仿真');
    $('paging').hidden=!rows.length;
    $('empty').hidden=Boolean(rows.length);
    $('dock').hidden=!rows.length;
    $('export').disabled=busy||!rows.length;
    $('export-status').textContent='';
    $('page-no').max=pages;$('page-no').value=state.page;
    $('pages').textContent='/ '+fmt(pages);
    $('prev').disabled=state.page<=1;
    $('forward').disabled=state.page>=pages;
    $('range').textContent=fmt(start+1)+'–'+fmt(start+rows.length)+t(' of ',' / ')+fmt(matched.length);
    sync();
  }
  function filter(reset=true){
    if(!ready)return;
    for(const id of Object.keys(selectDefs))$(id).title=$(id).selectedOptions[0].textContent;
    const activeCount=Object.keys(selectDefs).filter(k=>state[k]).length;
    $('more-filters').querySelector('span').dataset.count=String(activeCount);
    $('more-filters').toggleAttribute('data-active',activeCount>0);
    if(reset){state.page=1;state.focus='';}
    const words=state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    matched=[];
    const pool=state.uid?[uidRows.get(state.uid.toLowerCase())]:state.event==='all'?eventOrder:
      state.event?(events.get(state.event)?.rows||[]):state.sequence?(streams.get(state.sequence)?.rows||[]):ordered;
    for(const i of pool)if(i!==undefined&&match(frames[i],words))matched.push(i);
    if(state.focus){
      const pos=matched.indexOf(uidRows.get(state.focus.toLowerCase()));
      if(pos>=0)state.page=1+Math.floor(pos/size);else state.focus='';
    }
    render();
  }
  function navigate(n){
    if(!Number.isFinite(n))n=state.page;
    state.focus='';state.page=Math.round(n);render();
    $('results').focus({preventScroll:true});
    $('results').scrollIntoView({block:'start',behavior:'instant'});
  }
  function clear(){
    state.domain='';state.q='';state.uid='';state.clip='';state.event='';state.sequence='';$('q').value='';
    for(const field of Object.keys(selectDefs))state[field]='';
    moreFilters(false);options();filter();$('q').focus();
  }
  function language(){
    zh=!zh;params.set('lang',zh?'zh':'en');
    try {localStorage.setItem(langKey,zh?'zh':'en')}catch{}
    translate();
    for(const id of Object.keys(selectDefs))$(id).title=$(id).selectedOptions[0].textContent;
    if(ready)render(false);else if(failed)showError();
  }
  async function inflate(s){
    const b=atob(s),bytes=new Uint8Array(b.length);
    for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function download(){
    if(!matched.length||busy)return;
    const indices=matched.slice();
    busy=true;$('export').disabled=true;
    $('export-status').textContent=t('Preparing CSV…','正在生成 CSV…');
    try {
      if(!hashes){
        hashes=await inflate(window.DescentAtlasIndex[1]);
        if(hashes.length!==frames.length*96)throw Error('Invalid hash table');
        window.DescentAtlasIndex[1]=null;
      }
      const hex=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'));
      function hash(p){
        let text='',any=0;
        for(let j=0;j<32;j++){const n=hashes[p+j];any|=n;text+=hex[n]}
        return any?text:'';
      }
      const csv=s=>/[\r\n,"]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
      const chunks=[fields.join(',')+'\r\n'];
      let block='';
      for(let k=0;k<indices.length;k++){
        const i=indices[k],p=i*96;
        block+=raw[i].map(csv).join(',')+','+hash(p)+','+hash(p+32)+','+hash(p+64)+'\r\n';
        if(k%1000===999){chunks.push(block);block='';await new Promise(ok=>setTimeout(ok,0))}
      }
      chunks.push(block);
      const source=URL.createObjectURL(new Blob(chunks,{type:'text/csv;charset=utf-8'}));
      const a=document.createElement('a');a.href=source;a.download='DescentAtlas-frames-'+indices.length+'.csv';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(source),30000);
      $('export-status').textContent=fmt(indices.length)+t(indices.length===1?' record · 41 columns':' records · 41 columns',' 条记录 · 41 列');
    }catch{
      $('export-status').textContent=t('Export unavailable. Download the full ZIP above.','无法导出，请下载上方完整目录。');
    }finally{busy=false;$('export').disabled=!matched.length}
  }
  function showError(){
    failed=true;
    $('loading').hidden=false;
    $('loading').textContent=t('The index could not load. Open this page in a current browser with the assets folder intact, or download the catalogue ZIP above.','索引加载失败。请保留完整 assets 文件夹并用新版浏览器打开，或下载上方目录 ZIP。');
  }
  function init(){
    $('language').onclick=language;
    moreFilters(Object.keys(selectDefs).some(key=>state[key]));
    $('more-filters').onclick=()=>moreFilters(!$('search-form').classList.contains('filters-open'));
    $('q').value=state.uid||state.q;
    $('q').oninput=()=>{state.uid='';state.q=$('q').value;filter()};
    $('search-form').onsubmit=e=>{e.preventDefault();if(!state.uid)state.q=$('q').value;filter()};
    for(const b of all('[data-domain]'))b.onclick=()=>{leaveExactFrame();state.domain=b.dataset.domain;reconcile();reconcileTracks();options();filter()};
    for(const key of Object.keys(selectDefs))$(key).onchange=()=>{
      state[key]=$(key).value;
      if(key==='mission'){leaveExactFrame();reconcileTracks();trackOptions()}
      filter();
    };
    $('sequence').onchange=()=>{
      leaveExactFrame();state.sequence=$('sequence').value;state.clip='';reconcileTracks();trackOptions();filter();
    };
    $('event').onchange=()=>{
      leaveExactFrame();state.event=$('event').value;state.sequence='';state.clip='';trackOptions();filter();
    };
    $('only-events').onclick=()=>{
      leaveExactFrame();state.event=state.event?'':'all';state.clip='';trackOptions();filter();
    };
    $('clear-clip').onclick=()=>{state.clip='';trackOptions();filter()};
    $('clear').onclick=clear;$('reset').onclick=clear;
    $('prev').onclick=()=>navigate(state.page-1);
    $('forward').onclick=()=>navigate(state.page+1);
    $('page-no').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();navigate($('page-no').valueAsNumber);}};
    $('page-no').onchange=()=>{if($('page-no').valueAsNumber!==state.page)navigate($('page-no').valueAsNumber)};
    $('export').onclick=download;
    small.addEventListener('change',()=>{if(ready)render()});
    translate();
  }
  async function start(){
    init();
    const data=JSON.parse(new TextDecoder().decode(await inflate(window.DescentAtlasIndex[0])));
    window.DescentAtlasIndex[0]=null;
    fields=data.header;raw=data.rows;sources=data.sources;terrain=data.terrain;
    if(raw.length!==24504||fields.length!==41)throw Error('Unexpected catalogue');
    const keys=['uid','mission','body','domain','sequence','sensor','order','width','height','descent_segment','pose_valid','has_depth','valid_px','score_candidate','depth_family','asset_level','source_credit','source_file','product_id','archive_url','source_frame','source_parent_roi','site','split'];
    const fieldsAt=keys.map(k=>fields.indexOf(k));
    frames=raw.map(row=>{
      const r={};
      keys.forEach((k,j)=>{r[k]=row[fieldsAt[j]]});
      r.window=r.descent_segment==='1';r.candidate=r.score_candidate==='1';
      r.geometry=r.has_depth==='1'&&r.pose_valid==='1';
      r.status=(r.window?'':'outside-')+(r.geometry?'paired':'missing');
      r.fraction=Number(r.valid_px)/(Number(r.width)*Number(r.height));
      r.search=[r.uid,r.sequence,r.sensor,r.product_id,r.source_file,r.mission,r.body,r.site].join(' ').toLowerCase();
      return r;
    });
    prepareSequences();
    ready=true;trackOptions();filter(false);$('loading').hidden=true;$('workspace').hidden=false;
    if(selected!==null&&(state.uid||state.focus)){
      const anchor=small.matches?$('row-'+selected):$('results');
      anchor.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  start().catch(showError);
})();
