"use strict";
// Measured CE6 LCAM and M20 RDC grids. The display rotates a 3D surface.
// Heights are relative to a fitted plane, and the gain changes only the display.
(() => {
 const $=id=>document.getElementById(id);
 const box=$('scene'),initial=$('surface');
 let activeCanvas=initial, serial=0;
 const panels={change6:initial,jezero:initial.cloneNode(false)};
 panels.jezero.removeAttribute('id'); panels.jezero.hidden=true;
 box.insertBefore(panels.jezero,initial);
 const engines={};
 async function engine(c,m) {
 if(!('DecompressionStream' in window)||!m||!window.inflatePreview) throw Error('Static preview');
 const inflate=window.inflatePreview;
 const [pos,idx,rgb,uv]=await Promise.all([m.xyz,m.tri,m.rgb,m.uv].map(inflate));
 const xyz=new Int16Array(pos),tri=new Int32Array(idx),photo=new Uint8Array(rgb),steps=new Uint16Array(uv);
 const n=m.points, points=new Float32Array(n*3),normals=new Float32Array(n*3);
 if(n*3!==xyz.length||tri.length!==3*m.faces||photo.length!==3*n||steps.length!==n)throw Error('Mesh shape');
 const coords=new Uint32Array(n);
 for(let k=0;k<3;k++){
   let q=0;
   for(let i=0;i<n;i++){q=(q+xyz[k*n+i])<<16>>16;points[i*3+k]=q*m.scale[k]}
 }
 for(let i=0,j=0;i<n;i++){j+=steps[i];coords[i]=j}
 for(let i=1;i<tri.length;i++)tri[i]+=tri[i-1];
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i]*3,b=tri[i+1]*3,d=tri[i+2]*3,p=points;
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[d]-p[a],v=p[d+1]-p[a+1],w=p[d+2]-p[a+2];
  const sign=(x*v-y*u)<0?-1:1;
  for(const j of [a,b,d]){
   normals[j]+=(y*w-z*v)*sign;normals[j+1]+=(z*u-x*w)*sign;normals[j+2]+=(x*v-y*u)*sign;
  }
 }
 const palette=[[28,74,115],[45,117,152],[79,163,176],[142,200,190],[205,222,183],[239,215,148],[236,164,99],[191,97,65],[120,55,46]];
 const cap=(v,l,h)=>Math.min(Math.max(v,l),h);
 const colors=new Uint8Array(n*3);
 for(let i=0;i<points.length;i+=3){
  const f=cap((points[i+2]+m.mid[2]-m.range[0])/(m.range[1]-m.range[0]),0,1)*(palette.length-1);
  const u=Math.min(palette.length-2,Math.floor(f));
  for(let k=0;k<3;k++)colors[i+k]=Math.round(palette[u][k]*(1+u-f)+palette[u+1][k]*(f-u));
 }
 let yaw=m.yaw, tilt=m.tilt, gain=m.amp, tex=false, drag=null, pending=0, latest=null;
 const gl=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 const g=gl?null:c.getContext('2d',{alpha:true});
 const screen=new Float32Array(points.length);
 function gpu(){
  const program=gl.createProgram();
  function shader(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
   precision highp float;
   in vec3 p,normal,color,photo;
   uniform vec4 crop;
   uniform vec4 cs;
   uniform float gain;
   uniform bool tex;
   out vec3 surface;
   void main(){
    vec2 q=vec2(dot(p.xy,cs.xy),dot(p.xy,vec2(-cs.y,cs.x)));
    float up=p.z*gain;
    float sy=q.y*cs.z-up*cs.w;
    float depth=q.y*cs.w+up*cs.z;
    gl_Position=vec4((q.x-crop.x)*crop.z,(crop.y-sy)*crop.w,-depth/2048.,1.);
    vec3 l=normalize(vec3(-.535,-.565,.626));
    vec3 n=normalize(vec3(normal.xy*gain,normal.z+1.e-10));
    surface=tex?photo:color*(.67+.48*dot(n,l));
   }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
   precision mediump float;
   in vec3 surface;
   out vec4 col;
   void main(){col=vec4(surface,1.);}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  for(const [name,data,isByte] of [['p',points,false],['normal',normals,false],['color',colors,true],['photo',photo,true]]){
   const loc=gl.getAttribLocation(program,name);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,isByte?gl.UNSIGNED_BYTE:gl.FLOAT,isByte,0,0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,tri,gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  const ul=name=>gl.getUniformLocation(program,name),vals=['crop','cs','gain','tex'].map(ul);
  return ({W,H,ca,sa,st,ct,xc,yc,fit})=>{
   gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4f(vals[0],xc,yc,fit*2/W,fit*2/H);gl.uniform4f(vals[1],ca,sa,st,ct);
   gl.uniform1f(vals[2],gain);gl.uniform1i(vals[3],tex?1:0);
   gl.drawElements(gl.TRIANGLES,tri.length,gl.UNSIGNED_INT,0);
  };
 }
 // A depth-buffer rasterizer keeps the model usable with hardware acceleration disabled.
 function software({W,H,xc,yc,fit}){
  const pt=screen,buffer=g.createImageData(W,H),pixels=new Uint32Array(buffer.data.buffer);
  const depth=new Float32Array(W*H);depth.fill(-Infinity);
  const pack=(r,h,b)=>0xff000000|(cap(b,0,255)<<16)|(cap(h,0,255)<<8)|(cap(r,0,255)|0);
  const shade=new Uint8ClampedArray(points.length);
  for(let i=0;i<points.length;i+=3){
   pt[i]=(pt[i]-xc)*fit+W*.5;pt[i+1]=(pt[i+1]-yc)*fit+H*.5;
   const x=normals[i]*gain,y=normals[i+1]*gain,z=normals[i+2];
   const light=.67+.48*(-.535*x-.565*y+.626*z)/Math.sqrt(x*x+y*y+z*z+1e-24);
   for(let k=i;k<i+3;k++)shade[k]=tex?photo[k]:colors[k]*light;
  }
  for(let j=0;j<tri.length;j+=3){
        const a=tri[j]*3,b=tri[j+1]*3,c=tri[j+2]*3;
        const ax=pt[a],ay=pt[a+1],bx=pt[b],by=pt[b+1],cx=pt[c],cy=pt[c+1];
        let loX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),hiX=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
        let loY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),hiY=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
        if(hiX<loX||hiY<loY)continue;
        const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(Math.abs(den)<.00001)continue;
        const ux=(by-cy)/den,uy=(cx-bx)/den,vx=(cy-ay)/den,vy=(ax-cx)/den;
        const az=pt[a+2],bz=pt[b+2],cz=pt[c+2];
        for(let Y=loY;Y<=hiY;Y++){
          let u=(loX-cx)*ux+(Y-cy)*uy,vv=(loX-cx)*vx+(Y-cy)*vy;
          for(let t=Y*W+loX,end=Y*W+hiX;t<=end;t++,u+=ux,vv+=vx){
            const w=1-u-vv;
            if(u<-.00001||vv<-.00001||w<-.00001)continue;
            const z=u*az+vv*bz+w*cz;
            if(depth[t]>=z)continue;
            depth[t]=z;
            pixels[t]=pack(u*shade[a]+vv*shade[b]+w*shade[c],u*shade[a+1]+vv*shade[b+1]+w*shade[c+1],u*shade[a+2]+vv*shade[b+2]+w*shade[c+2]);
          }
        }
      }
  g.putImageData(buffer,0,0);
 }
 let render=gl?gpu():software;
 function draw(){
  pending=0;
  if(c!==activeCanvas)return;
  const width=box.clientWidth,height=box.clientHeight;if(width<1||height<1)return;
  const ratio=drag && !gl ? .8:Math.min(2.4,1760/width,1350/height);
  const W=Math.round(width*ratio),H=Math.round(height*ratio);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  const ca=Math.cos(yaw),sa=Math.sin(yaw),st=Math.sin(tilt),ct=Math.cos(tilt);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(let i=0;i<points.length;i+=3){
   const x=ca*points[i]+sa*points[i+1],d=-sa*points[i]+ca*points[i+1],z=points[i+2]*gain,y=d*st-z*ct;
   screen[i]=x;screen[i+1]=y;screen[i+2]=d*ct+z*st;
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  const fit=Math.min(W*.952/(x1-x0),H*.923/(y1-y0));
  const xc=(x0+x1)*.5,yc=(y0+y1)*.5;
  latest={W,H,ca,sa,st,ct,xc,yc,fit,ratio};
  render(latest);
  const span=cap(width*.18,50,116)*ratio/fit,dec=10**Math.floor(Math.log10(span));
  const step=dec*[1,2,5,10].filter(v=>v<=span/dec).pop();
  $('ruler').firstElementChild.style.width=step*fit/ratio+'px';
  $('ruler').lastElementChild.textContent=step+' m';
  c.dataset.rendered=String(n);c.dataset.renderer=gl?'WebGL2':'2D';c.dataset.angle=yaw.toFixed(3);
 }
 function request(){if(!pending)pending=requestAnimationFrame(draw)}
 function swap(on){
  tex=on;$('texture').setAttribute('aria-pressed',String(on));
  $('rgb-key').hidden=!on;$('relief-key').hidden=on;
  document.querySelector('.leg>span:first-child').hidden=on;
  request();
 }
 function reset(){
  yaw=m.yaw;tilt=m.tilt;gain=m.amp;$('amp').value=String(gain);swap(false);
 }
 const stop=e=>{if(drag&&drag.id===e.pointerId){drag=null;request()}};
 c.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,t:tilt};
  c.setPointerCapture(e.pointerId);
 });
 c.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  yaw=drag.a+(e.clientX-drag.x)*.009;
  tilt=cap(drag.t+(e.clientY-drag.y)*.008,.12,Math.PI*.5);request();
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,stop);
 c.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')return reset();
  const d=e.shiftKey ? .28 : .1;
  yaw+=e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0;
  tilt=cap(tilt+(e.key==='ArrowDown'?-d:e.key==='ArrowUp'?d:0),.12,Math.PI*.5);request();
 });

 const controls=document.querySelector('.terrain-controls');
 function visible(ok){
  if(c!==activeCanvas)return;
  c.hidden=!ok;$('poster').hidden=ok;$('amp').disabled=!ok;
  for (const el of [controls,$('ruler'),$('instructions')])el.hidden=!ok;
 }
 if(gl){
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();visible(false)});
  c.addEventListener('webglcontextrestored',()=>{render=gpu();draw();visible(true)});
 }
 const observer=new ResizeObserver(request);observer.observe(box);
 return function activate(){
    $('texture').onclick=()=>swap(!tex);
    $('reset').onclick=reset;
    $('amp').onchange=()=>{gain=Number($('amp').value);request()};
    $('amp').value=String(gain);swap(tex);draw();visible(true);
 };
 }
 function presentStatic(){
   activeCanvas.hidden=true;$('poster').hidden=false;$('amp').disabled=true;
   for(const el of [document.querySelector('.terrain-controls'),$('ruler'),$('instructions')])el.hidden=true;
   $('rgb-key').hidden=true;$('relief-key').hidden=false;
   document.querySelector('.leg>span:first-child').hidden=false;
 }
 async function pick(id){
  const tok=++serial,moon=id==='change6',canvas=panels[id];
  if(!canvas)return;
  const label=activeCanvas.getAttribute('aria-label');
  activeCanvas.hidden=true;activeCanvas.removeAttribute('id');
  activeCanvas=canvas;canvas.id='surface';canvas.setAttribute('aria-label',label);
  $('poster').src=moon?'./assets/moon-relief.png':'./assets/relief.png';
  $('poster').alt=moon?'Chang’e 6 · LCAM-1 · 0416':'Mars 2020 · RDC · 03240';
  $('scene').dataset.world=moon?'Moon':'Mars';
  $('legend-low').textContent=moon?'−0.78':'−10.7';
  $('legend-high').textContent=moon?'+0.35 m':'+9.6 m';
  $('amp').value=moon?'4':'8';
  document.querySelectorAll('button[data-world]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.world===id)));
  document.querySelectorAll('[data-world-id]').forEach(el=>el.hidden=el.dataset.worldId!==id);
  presentStatic();
  try{
    if(!engines[id]) engines[id]=engine(canvas,moon?window.moonRelief:window.atlasRelief);
    const activate=await engines[id];
    if(serial===tok)activate();
  }catch(e){if(serial===tok)presentStatic()}
 }
 window.setAtlasSurface=pick;
 for(const b of document.querySelectorAll('button[data-world]'))b.onclick=()=>{const id=b.dataset.world;pick(id);window.pickAtlasFrame(id,false)};
 pick('change6');
})();
