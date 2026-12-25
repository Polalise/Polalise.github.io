const spin={speed:0,hold:0,level:0,phase:0}
function previewSpin(toggle=false){
 if(mode!=='webgl'||!currentGroup?.orbit)return
 if(paused){
   spin.level=toggle&&spin.level>.5?0:1
   spin.hold=spin.level*2.5
   spin.speed=0
 }else{
   spin.speed=-8.7
   spin.hold=3.1
 }
 dirty=true
}
function advanceSpin(dt){
 if(!paused){
   spin.phase+=dt
   if(!drag&&Math.abs(spin.speed)>.01){
     targetY+=spin.speed*dt
     spin.speed*=Math.exp(-1.58*dt)
   }
   spin.hold=Math.max(0,spin.hold-dt)
   spin.level=spin.hold>.48?Math.min(1,spin.level+dt*7):Math.min(spin.level,spin.hold/.48)
 }
 const showing=spin.level>.18
 const status=showing?'dizzy':'normal'
 if(canvas.dataset.spin!==status)canvas.dataset.spin=status
 const label=paused?(showing?'표정 복귀':'표정 보기'):'빠르게 돌리기'
 const button=$('#fling')
 if(button&&button.textContent!==label)button.textContent=label
}
const gaze={tx:0,ty:0,eyeX:0,eyeY:0,faceX:0,faceY:0,yaw:0,pitch:0,roll:0,px:0,py:0,active:0,dt:0}
function updateGaze(dt){
 gaze.dt=dt
 const x=gaze.tx,y=gaze.ty
 const approach=(field,target,rate)=>{
   const d=target-gaze[field]
   if(reduce.matches||Math.abs(d)<.00012)gaze[field]=target
   else {gaze[field]+=d*(1-Math.exp(-rate*dt));dirty=true}
 }
 const offsetX=.186*x, offsetY=.144*y
 approach('faceX',offsetX,29)
 approach('faceY',offsetY,29)
 approach('yaw',.211*x,5.6)
 approach('pitch',.139*y,5.6)
 approach('roll',-.064*x,4.7)
}
function lookAtPointer(e){
 if(!currentGroup?.orbit||mode!=='webgl')return
 if(e?.clientX!=null){
   const r=canvas.getBoundingClientRect(),unit=Math.min(r.width,r.height)/6.85
   const dx=(e.clientX-r.left-r.width*.5)/unit+.038
   const dy=(r.top+r.height*.5-e.clientY)/unit-.134
   const d=Math.hypot(dx,dy,1.34)
   gaze.tx=dx/d;gaze.ty=dy/d
   gaze.px=(e.clientX-r.left-r.width*.5)*2*cam.right/r.width
   gaze.py=(r.top+r.height*.5-e.clientY)*2*cam.top/r.height
   gaze.active=1
 }else gaze.tx=gaze.ty=gaze.active=0
 dirty=true
}
window.addEventListener('pointermove',lookAtPointer,{passive:true})
window.addEventListener('pointerdown',lookAtPointer,{passive:true})
window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')lookAtPointer()})
document.documentElement.addEventListener('pointerleave',()=>lookAtPointer())
window.addEventListener('blur',()=>lookAtPointer())
function size(){
 let W=visual.clientWidth,H=canvas.clientHeight
 if(!W||!H)return;w=W;h=H
 if(mode==='webgl'){
 const wide=Math.max(w/h,1),high=Math.max(h/w,1)
 const extent=currentGroup?.orbit?Math.max(6.85,7.36/wide):6.85
 cam.left=-extent*wide/2;cam.right=-cam.left;cam.top=extent*high/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(w,h,false)
 }
 dirty=true
}
function disposeGroup(g){if(!g)return;g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})}
function clear(){for(let g of groups)disposeGroup(g);groups=[];renderer?.dispose();renderer=null}
function fallback(){
 mode='fallback';canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');clear();back.hidden=false;canvas.style.opacity='0'
 changeVisual=(n,init)=>{$('#hint').textContent='← → 분야 전환';if(!POSTERS[n])return;const im=new Image();im.alt=n===0?'중괄호와 Enter 키를 형상화한 입체 키캡':data[n][5];im.src=POSTERS[n];back.replaceChildren(im);resetVisual();if(!init&&!reduce.matches)im.animate([{scale:'.89',opacity:.2},{scale:1,opacity:1}],{duration:420})}
 changeVisual(current,true);dirty=true
}
respondVisual=level=>{
 if(mode!=='webgl')return
 currentGroup?.respond?.(level)
 dirty=true
}
function switchScene(n,init){
 resetVisual();if(!groups[n])groups[n]=build(n)
 if(departing)pivot.remove(departing)
 departing=currentGroup===groups[n]?null:currentGroup
 currentGroup=groups[n];pivot.add(currentGroup);clock=0;transition=init||reduce.matches||paused?1:0
 canvas.setAttribute('aria-label',currentGroup.orbit?'마우스에 반응하는 에이전트. 좌우로 드래그하여 위성 이동, 더블 클릭으로 초기화':'드래그하여 회전, 더블 클릭으로 초기화')
 size()
 if(currentGroup.orbit)rx=ry=0
 dirty=true
}
resetVisual=()=>{targetX=0;targetY=0;for(const k in spin)spin[k]=0;for(const k in gaze)gaze[k]=0;dirty=true}
function frame(now){
 if(!life||document.hidden)return
 raf=requestAnimationFrame(frame)
 if(!dirty&&paused&&transition>=1)return
 const dt=last?Math.min((now-last)*.001,.06):.017
 if(!dirty&&!drag&&dt<.023)return
 last=now
 if(currentGroup?.orbit&&mode==='webgl')advanceSpin(dt)
 let ease=reduce.matches?1:1-Math.exp(-dt*14)
 rx+=(targetX-rx)*ease;ry+=(targetY-ry)*ease
 if(!paused)clock+=dt
 dirty=Math.abs(targetX-rx)+Math.abs(targetY-ry)>.001
 if(mode==='webgl'){
 transition=paused?1:Math.min(1,transition+dt*1.48)
 if(departing){
 const d=Math.min(transition/.43,1)
 departing.scale.setScalar(Math.max(.0001,1-d*d));departing.rotation.y=departing.orbit?0:d*.9
 if(d===1){pivot.remove(departing);departing=null}}
 const v=Math.min(1,Math.max(0,(transition-.27)/.73)),q=1-(1-v)**3
 const fixed=currentGroup.orbit
 if(fixed)updateGaze(dt)
 currentGroup.scale.setScalar(Math.max(.0001,q));currentGroup.rotation.y=fixed?0:1.42*(q-1)
 currentGroup.tick(clock)
 pivot.rotation.set(fixed?0:rx,fixed?0:ry,0,'YXZ');pivot.position.y=fixed?0:.053*sin(clock*1.1)
 renderer.render(scene,cam)
 }else if(back.firstChild){back.firstChild.style.transform=current===5?'none':'rotateX('+Math.sin(rx)*24+'deg) rotateY('+Math.sin(ry)*30+'deg) rotate('+(Math.sin(ry*.66)*9+sin(clock*.65)*4)+'deg) translateY('+sin(clock)*1+'%)'}
}
async function start(){
 try{
 const poster=host.querySelector(".static-cover img") || new Image()
 poster.src=POSTERS[current];if(!poster.alt)poster.alt=data[current][5]
 if(poster.parentNode){
   const slot=document.createElement('slot')
   slot.name='cover';poster.slot='cover';host.append(poster);back.replaceChildren(slot)
 }else back.replaceChildren(poster)
 back.hidden=false;canvas.style.opacity='0'
 root.dataset.render='loading'
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 if(!gl)throw new Error('WebGL 2 unavailable')
 T=await import('./graphics.js')
 if(!life)return
 RoundedBoxGeometry=T.RoundedBoxGeometry
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setClearColor(0,0)
 scene=new T.Scene();cam=new T.OrthographicCamera(-4,4,4,-4,.1,100);cam.position.z=13
 pivot=put(scene,new T.Group());scene.add(new T.HemisphereLight(0xffffff,0xa5bce6,1.7))
 put(scene,new T.DirectionalLight(0xffffff,2.2),-3,6,4);put(scene,new T.DirectionalLight(0xc6e6ff,1.9),3,2,-4)
 mode='webgl';changeVisual=switchScene;switchScene(current,true);size();renderer.render(scene,cam)
 back.hidden=true;canvas.style.opacity='1'
 if(detail)respondVisual(signalLevel)
 }catch(e){console.warn('포스터 모드',e.message);fallback()}
 root.dataset.render=mode;raf=requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();root.dataset.render=mode})
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId);spin.speed=0
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:targetX,ry:targetY,sample:e.clientX,time:e.timeStamp}
})
canvas.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const orbit=currentGroup?.orbit,scale=orbit?Math.min(.019,6.4/canvas.clientWidth):.011
 targetY=drag.ry+(e.clientX-drag.x)*scale
 targetX=orbit?0:drag.rx+(e.clientY-drag.y)*.011
 const elapsed=e.timeStamp-drag.time,dx=e.clientX-drag.sample
 if(orbit&&(elapsed>=65||Math.abs(dx)>30)){
   const rate=dx*scale*1000/Math.max(16,elapsed)
   if(Math.abs(rate)>4.4&&Math.abs(dx)>13){
     spin.hold=3.1
     if(paused)spin.level=1
     else spin.speed=Math.sign(rate)*Math.min(10,Math.abs(rate)*.83)
   }else spin.speed=0
   drag.sample=e.clientX;drag.time=e.timeStamp
 }
 dirty=true
})
canvas.addEventListener('pointerup',e=>{if(drag&&e.timeStamp-drag.time>120)spin.speed=0})
canvas.addEventListener('pointercancel',()=>spin.speed=0)
$('#motion').addEventListener('click',()=>{dirty=true})
reduce.addEventListener('change',()=>{dirty=true})
canvas.addEventListener('lostpointercapture',()=>drag=null)
const obs=new ResizeObserver(size);obs.observe(visual)
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden){dirty=true;last=0;raf=requestAnimationFrame(frame)}})
window.addEventListener('pagehide',e=>{if(!e.persisted){life=false;cancelAnimationFrame(raf);obs.disconnect();clear()}})
$('#fling').onclick=()=>previewSpin(true)
start()
if(detail)respondVisual(signalLevel)

