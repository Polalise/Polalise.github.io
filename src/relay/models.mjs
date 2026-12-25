const {sin,cos,PI,abs,sqrt}=Math,TAU=2*PI,vec=(...args)=>new T.Vector3(...args)

function material(tint='#ffffff',tone=0){

 return new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(tint)},tone:{value:tone}},

 vertexShader:'varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',

 fragmentShader:`

 varying vec3 N;uniform vec3 tint;uniform float tone;

 float strip(float d,float f){return exp(-d*d*f*f);}

 void main(){

 vec3 n=normalize(N);vec3 r=reflect(vec3(0.,0.,-1.),n);float x=r.x,y=-r.y,z=r.z;

 float u=y+.14*sin(4.*x+z*2.)+.115*cos(z*6.)+.13*sin(n.y*5.);

 float L=u<-.56?.74+.22*sin(u*6.):u<-.14?.075+.54*(-u-.14)*2.4:u<.0?.032:u<.32?.95-1.55*u:u<.64?.105+.19*(u-.33):.56+.37*sin(u*7.);

 L=mix(L,.53,1.-smoothstep(0.,.021,abs(u)));L=mix(L,.27,1.-smoothstep(0.,.022,abs(u-.32)));L=mix(L,.18,1.-smoothstep(0.,.025,abs(u-.64)));L+=.65*strip(u+.35,22.)+.55*strip(u-.68,18.)+.93*strip(x-.43+.24*y,11.)*smoothstep(-.1,.1,z)+.3*strip(u-.51,58.);

 L*=.87+.16*n.y;

 vec3 spec=vec3(.12,.082,.21)*(.5+.5*cos(4.*x+2.*y-3.*z))+vec3(.0,.093,.12)*(.5+.5*cos(u*7.+x*4.));

 vec3 col=L*vec3(.95,.98,1.)+spec+.05+.16*pow(1.-abs(n.z),3.);

 if(tone>.5)col=(col*.91+.09)*sqrt(tint)+vec3(.26)*smoothstep(.91,1.29,L);

 if(tone>1.5)col=(.25+.77*max(0.,dot(n,normalize(vec3(-.2,.7,.75)))))*sqrt(tint)+vec3(.19*L);

 gl_FragColor=vec4(col,1.);

 }`})

}

const basic=color=>new T.MeshBasicMaterial({color}),lit=color=>new T.MeshStandardMaterial({color,roughness:.46,metalness:.15})

function put(g,m,x=0,y=0,z=0){g.add(m);m.position.set(x,y,z);return m}

function mesh(g,geo,mat,...p){return put(g,new T.Mesh(geo,mat),...p)}

function sphere(g,r,mat,...p){return mesh(g,new T.SphereGeometry(r,48,32),mat,...p)}

function slab(g,x,y,z,r,mat,...p){return mesh(g,new RoundedBoxGeometry(x,y,z,3,r),mat,...p)}

function pipe(g,points,rad,mat,closed=false,steps=120,sides=10){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),steps,rad,sides,closed),mat)}

function wire(g,points,color,opacity=1,closed=false){let geo=new T.BufferGeometry().setFromPoints(points);return put(g,new (closed?T.LineLoop:T.Line)(geo,new T.LineBasicMaterial({color,opacity,transparent:opacity<1})))}

function ring(g,r,rad,mat,...p){return mesh(g,new T.TorusGeometry(r,rad,9,130),mat,...p)}

function range(n,fn){return Array.from({length:n},(_,i)=>fn(i,i*TAU/n))}


// Geometry for the five key legends. Each path uses a 100-unit cap height.
function keyLegend(parent,word,color){
 const glyphs={
  '{':[64,'M56 112 L56 98 Q38 98 38 83 L38 71 Q38 54 25 50 Q38 46 38 29 L38 17 Q38 2 56 2 L56 -12 Q21 -12 21 17 L21 30 Q21 43 5 43 L5 57 Q21 57 21 70 L21 83 Q21 112 56 112 Z'],
  ';':[40,'M30 81 Q30 93 18 93 Q6 93 6 81 Q6 69 18 69 Q30 69 30 81 Z M19 41 Q33 41 33 26 Q33 8 11 -5 L4 4 Q16 13 16 18 Q6 20 6 29 Q6 41 19 41 Z'],
  f:[61,'M22 0 L22 59 L5 59 L5 73 L22 73 L22 80 Q22 105 48 105 L59 105 L59 90 L49 90 Q39 90 39 80 L39 73 L58 73 L58 59 L39 59 L39 0 Z'],
  n:[71,'M6 0 L6 73 L23 73 L23 64 Q30 75 44 75 Q66 75 66 49 L66 0 L48 0 L48 46 Q48 59 38 59 Q24 59 24 42 L24 0 Z'],
  E:[68,'M6 0 L6 100 L64 100 L64 84 L24 84 L24 59 L61 59 L61 43 L24 43 L24 16 L65 16 L65 0 Z'],
  t:[55,'M15 94 L33 94 L33 73 L52 73 L52 59 L33 59 L33 24 Q33 14 43 14 L52 14 L52 0 L39 0 Q15 0 15 23 L15 59 L2 59 L2 73 L15 73 Z'],
  e:[70,'M66 31 L22 31 Q23 13 42 13 Q54 13 63 18 L63 3 Q54 -2 40 -2 Q4 -2 4 36 Q4 75 37 75 Q66 75 66 40 Z','M22 44 L49 44 Q49 61 36 61 Q24 61 22 44 Z'],
  r:[54,'M7 0 L7 73 L24 73 L24 60 Q31 76 51 74 L51 56 Q25 59 25 35 L25 0 Z']
 }
 function trace(path,commands){
   const p=commands.match(/[MLQZ]|-?[0-9]+/g)
   for(let i=0;i<p.length;){
     const op=p[i++]
     if(op==='Z')path.closePath()
     else if(op==='Q')path.quadraticCurveTo(+p[i++],+p[i++],+p[i++],+p[i++])
     else path[op==='M'?'moveTo':'lineTo'](+p[i++],+p[i++])
   }
   return path
 }
 const group=new T.Group()
 let x=0
 for(const ch of word){
   const [width,outer,inner]=glyphs[ch==='}'?'{':ch]
   const faces=outer.split(/ (?=M)/).map(d=>trace(new T.Shape(),d))
   if(inner)faces[0].holes.push(trace(new T.Path(),inner))
   const geometry=new T.ShapeGeometry(faces,18)
   if(ch==='}')geometry.rotateZ(Math.PI).translate(width,100,0)
   mesh(group,geometry,basic(color),x,0,0)
   x+=width+6
 }
 const size=word==='Enter'?.00595:word==='fn'?.00555:.00735
 group.scale.setScalar(size)
 group.position.set(-(x-6)*size/2,-(word===';'?45:50)*size,.551)
 group.name=word
 parent.add(group)
}

function build(section){
 const key=[12,7,20,9,16,33][section]
 const G=new T.Group(),g=put(G,new T.Group()),ticks=[]
 let stage=null
 G.respond=value=>{stage=value}
 const matc=new Map()
 function paint(col){if(typeof col!=='string')return col;if(!matc.has(col))matc.set(col,col[0]==='!'?lit(col.slice(1)):basic(col));return matc.get(col)}
 const white='#fcfdff',ink='#0b1734',slate='#203455',sky='#98e3ff',lime='#ceff69',lav='#c6d9fe',mint='#a7fbe4',sea='#05695f',red='#fe5316',peach='#ffd9c3',blue='#2048ea',cyan='#29bfff',silver=material(),graphite=material('#4265a4',1),alloy=material('#d4e5ed',2)
 const grp=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
 function box(p,x,y,z,w,h,d,col,r=.055){return slab(p,w,h,d,Math.min(r,w*.49,h*.49,d*.49),paint(col),x,y,z)}
 function disc(p,x,y,z,r,col,d=.04){let o=mesh(p,new T.CylinderGeometry(r,r,d,64),paint(col),x,y,z);o.rotation.x=PI/2;return o}
 function orb(p,x,y,z,r,c){return sphere(p,r,paint(c),x,y,z)}
 function rod(p,pts,r,col){return pipe(p,pts.map(a=>vec(...a)),r,paint(col),false,44,10)}
 function line(p,a,b,r,col){const q=vec(...a),to=vec(...b),u=to.clone().sub(q),o=mesh(p,new T.CylinderGeometry(r,r,u.length(),14),paint(col));o.position.copy(q.add(to).multiplyScalar(.5));o.quaternion.setFromUnitVectors(vec(0,1,0),u.normalize());return o}
 function text(p,s,x,y,z,h,col=ink,font='bold 88px Arial',max=6){
 const c=document.createElement('canvas'),ctx=c.getContext('2d');ctx.font=font;c.width=Math.ceil(ctx.measureText(s).width)+24;c.height=120;ctx.font=font;ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,c.width/2,64)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return mesh(p,new T.PlaneGeometry(Math.min(h*c.width/120,max),h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.035}),x,y,z)}
 function badge(p,s,x,y,z,w,h,col,fg=white,ht=.79){let a=grp(p,x,y,z);box(a,0,0,0,w,h,.16,col,.08);text(a,s,0,0,.091,h*ht,fg,'bold 86px Consolas',w*.88);return a}
 function tick(p,x,y,z,s,c){let a=grp(p,x,y,z);a.scale.setScalar(s);line(a,[-.42,0,0],[-.1,-.32,0],.085,c);line(a,[-.1,-.32,0],[.45,.34,0],.085,c);return a}
 function polygon(p,xy,depth,col,bevel=.03){const sh=new T.Shape(xy.map(a=>new T.Vector2(...a)));sh.closePath();return mesh(p,new T.ExtrudeGeometry(sh,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4}),paint(col))}
 function pointer(p,x,y,z,col){let a=grp(p,x,y,z),pts=[[0,0],[.06,-1.19],[.37,-.88],[.65,-1.39],[.91,-1.24],[.63,-.74],[1.1,-.72]]
 polygon(a,pts,.135,ink,.055);let b=polygon(a,pts,.025,col,.012);b.position.z=.2;a.rotation.z=.17;return a}
 function pane(p,x,y,z,w,h,col=white,edge='!#aac3ea',border=.09){
 let a=grp(p,x,y,z);box(a,0,0,-.11,w,h,.22,edge,.11);box(a,0,0,.004,w-border,h-border,.025,col,.012);return a}
 function browser(p,x,y,z,w,h,col=white,edge=ink){let a=pane(p,x,y,z,w,h,col,edge);let Y=h/2-.27;for(let i=0;i<3;i++)disc(a,-w/2+.28+i*.19,Y,.04,.058,i===0?red:'#aab5c5');box(a,0,Y-.21,.043,w-.12,.027,.031,'#bdc4d2');box(a,.38,Y,.04,w*.51,.115,.025,'#dce4ee');return a}
 function rows(p,x,y,z,width,num,gap,col){for(let j=0;j<num;j++){let w=width*[1,.86,.63,.94,.79][j%5];box(p,x+w*.5,y-gap*j,z,w,.077,.036,col)}}
 function link(p,a,b,c,width=.03){line(p,a,b,width,c);for(let k of [a,b])orb(p,...k,width*1.9,c)}
 function route(p,coords,col,packet,speed=.34,shift=0,rad=.042){let curve=new T.CatmullRomCurve3(coords.map(x=>vec(...x)),false,'catmullrom',.27);mesh(p,new T.TubeGeometry(curve,44,rad,9,false),paint(col));let dot=orb(p,...coords[0],rad*2.85,packet);ticks.push(t=>dot.position.copy(curve.getPointAt((t*speed+shift)%1)))}
 function cylinder(p,x,y,z,r,h,col){return mesh(p,new T.CylinderGeometry(r,r,h,72),paint(col),x,y,z)}
 function database(p,x,y,z,s,main=sea,trim=mint){let a=grp(p,x,y,z);a.scale.setScalar(s);cylinder(a,0,0,0,.82,2.1,ink)
 for(let i=-1;i<2;i++){let b=grp(a,0,i*.79,0);cylinder(b,0,0,0,1,.64,main);cylinder(b,0,.3,0,1.015,.085,trim);cylinder(b,0,-.29,0,1.012,.06,trim)
 for(let j=0;j<3;j++)orb(b,-.34+j*.19,0,.97,.053,trim)}
 cylinder(a,0,1.154,0,.91,.045,main);return a}
 function progress(t){return .5-.5*cos(TAU*t)}
 function D(x,y,z,sc=1){g.rotation.set(x,y,z);g.scale.setScalar(sc)}
function server(parent,x,y,z,sc){
 const a=grp(parent,x,y,z);a.scale.setScalar(sc);box(a,0,0,0,3.59,1.04,2.01,graphite,.12);box(a,0,.015,.981,3.47,.91,.151,'!#122342',.068)
 for(let i=0;i<14;i++)box(a,-1.38+i*.145,0,1.072,.061,.54,.053,'#496686')
 for(let i=0;i<3;i++){let led=disc(a,.85+i*.28,0,1.105,.073,i===2?lime:sky,.038);ticks.push(t=>led.visible=i!==0||sin(t*5+y*4)>.1)}
 return a}

if(section===0){
 D(.52,-.53,.035,.96)
 function cap(x,y,w,c,fg,s,fs){let a=grp(g,x,y,0);box(a,0,0,0,w,1.79,.88,c,.17);box(a,0,0,.42,w-.22,1.55,.23,c,.11);keyLegend(a,s,fg);return a}
 const keys=[cap(-1.91,.97,1.8,'!#e6eafa',ink,'{',1.19),cap(0,.97,1.8,'!#e6eafa',ink,'}',1.19),cap(1.91,.97,1.8,graphite,white,';',1.2),cap(-1.91,-.96,1.8,graphite,white,'fn',.82),cap(.95,-.96,3.72,'!#1c4ffb',white,'Enter',.94)]
 ticks.push(t=>keys.forEach((a,i)=>a.position.z=-.33*Math.pow(Math.max(0,cos(2.7*t-i*1.4)),12)))
 }else if(section===1){
 D(.14,-.3,-.018,1.04)
 let sheet=pane(g,-1.32,.33,-.3,2.48,3.59,white,alloy);sheet.rotation.z=.145
 badge(sheet,'CSV',-.42,1.2,.084,1.18,.48,blue)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(sheet,-.7+j*.69,.57-i*.45,.06,.598,.32,.052,i===2?'#b6d8ff':lav)
 const scan=box(sheet,0,0,.172,2.69,.065,.113,lime)
 let app=browser(g,1.02,-.31,.69,3.27,3.09,white,ink);app.rotation.z=-.04
 let cells=range(3,i=>{let y=.64-i*.48;box(app,0,y,.052,2.66,.356,.039,'#e6eefa');let b=grp(app,-1.22,y,.114);box(b,[.81,.55,.67][i],0,0,[1.62,1.1,1.34][i],.085,.055,blue);return b})
 box(app,.69,-.956,.132,1.44,.49,.15,lime);const check=tick(app,.55,-.96,.22,.37,ink)
 const warning=badge(app,'!',.69,-.956,.166,1.44,.49,'#ffbc57',ink)
 const missing=box(app,0,.16,.105,2.66,.356,.028,'#ffdb9d')
 let cur=pointer(g,1.76,-1.34,1.2,lime);cur.scale.setScalar(.69)
 let arrow=badge(g,'→',-.71,.06,1.11,.86,.64,ink,lime,1.24)
 ticks.push(t=>{let q=(t*.265+.60)%1;if(stage===1)q=.28
 if(stage===2)q=.85
 warning.visible=missing.visible=stage===1;check.visible=stage!==1
 scan.position.y=.73-2.12*q;cells.forEach((b,i)=>b.scale.x=Math.max(.002,Math.min(1,(q-i*.16)*6)));if(stage===1)cells[1].scale.x=.002;cur.position.set(1.88+.23*q,-.17-1.24*Math.min(1,q*1.53),1.14-.17*Math.pow(Math.max(0,cos((q-.74)*16)),6));arrow.position.x=-.71+.08*sin(3*t)})
 }else if(section===2){
 D(.19,-.37,-.047,.97)
 let top=pane(g,-.44,1.28,-.23,4.47,1.48,white,'!#dfb7a5')
 text(top,'Aa',-1.47,0,.054,.91,ink);for(let i=0;i<4;i++)disc(top,-.28+i*.613,0,.076,.25,[red,'#ffb346','#ffdfbf',ink][i],.1)
 let bar=pane(g,.39,-.16,.44,4.26,1.03,ink,'!#3b3532');box(bar,0,0,.09,3.6,.088,.07,'#625e63')
 let rangeFill=box(bar,-.9,0,.13,1.8,.088,.08,red),knob=disc(bar,.9,0,.19,.233,white,.151)
 let on=pane(g,-1.21,-1.61,0,2.66,1.09,red,'!#b1380d');const toggle=disc(on,.79,0,.135,.39,white,.19)
 let cur=pointer(g,.82,-.28,.76,white);cur.scale.setScalar(.79)
 ticks.push(t=>{knob.position.x=stage==null?.14+1.2*sin(t*1.35):[-1.24,0,1.27][stage%3]+.045*sin(t*2)
 toggle.position.x=stage!=null&&stage>2?-.79:.79;rangeFill.scale.x=(knob.position.x+1.8)/1.8;rangeFill.position.x=(knob.position.x-1.8)/2;cur.position.x=knob.position.x+.53})
  }else if(section===3){
 D(.335,-.426,.006,1.1);const racks=[-1.22,0,1.22].map(y=>server(g,0,y,0,1));let api=badge(g,'{ API }',-.35,.43,1.34,2.68,.88,sky,ink)
 let tag=badge(g,'200 OK',1.03,-.83,1.38,1.38,.46,lime,ink)
 const statuses=['READY','202','200 OK'].map((label,j)=>badge(g,label,1.03,-.83,1.38,1.38,.46,[white,sky,lime][j],ink))
 route(g,[[-1.45,-1.24,1],[-1.9,-1.24,1.43],[-2.16,-.93,1.43],[-2.16,1.18,1.43],[-1.28,1.25,1.12]],sky,white,.44,.2,.055)
 ticks.push(t=>{tag.visible=stage==null
 statuses.forEach((item,j)=>{item.visible=stage===j;item.position.y=-.86+.086*sin(2*t)})
 racks[1].position.z=stage===1?.22:0
 racks[0].position.y=-1.22-.112*sin(1.43*t);racks[2].position.y=-racks[0].position.y;tag.position.y=-.86+.086*sin(2*t);api.position.z=1.36+.086*cos(1.43*t)})
 }else if(section===4){
 D(.32,-.48,0,1.16)
 database(g,-.26,.12,-.12,1.57,'!#0c7368','#87f6cc')
 const window=pane(g,.9,-.56,1.47,2.93,1.82,ink,alloy);window.rotation.y=.29;const selectAll=text(window,'SELECT *',-.2,.34,.04,.52,mint,'bold 88px Consolas');const fromJobs=text(window,'FROM jobs',-.14,-.25,.04,.456,white,'bold 88px Consolas')
 const queries=['SUBQUERY','JOIN'].map((v,j)=>{
   const label=grp(window)
   text(label,v,-.12,.31,.04,.505,mint,'bold 88px Consolas')
   text(label,'2 rows',-.25,-.25,.04,.46,white,'bold 88px Consolas')
   return label
 })
 let cursor=box(window,1.11,-.23,.05,.123,.34,.04,mint)
 ticks.push(t=>{selectAll.visible=fromJobs.visible=stage==null
 queries.forEach((o,j)=>o.visible=stage===j)
 window.position.y=-.72+.152*sin(1.75*t);cursor.visible=Math.cos(t*4.8)>-.35})
 }else{
 const acid="!#b9ff44",metal=material("#8596b0",1)
 function robot(x,y,z,scale,c,angle,watch=false){
 let head=grp(g,x,y,z);head.scale.setScalar(scale);head.rotation.y=angle
 const face=watch||key===33?grp(head):head
 if(key===33&&!watch)head.userData.features=face
 box(head,0,0,0,2.34,1.83,1.65,c,.56);box(head,0,0,.552,2.08,1.45,.74,'!#131927',.36)
 for(const side of [-1,1]){
 box(head,1.16*side,0,0,.237,.74,.72,metal,.115)
 box(head,1.26*side,0,0,.102,.42,.45,lime,.049)
 let eye=box(face,.395*side,.06,.951,.189,.477,.12,lime,.057)
 if(watch)ticks.push(()=>{
   eye.position.x=.395*side+gaze.eyeX
   eye.position.y=.06+gaze.eyeY
 })
 ticks.push(t=>eye.scale.y=1-.94*Math.pow(Math.max(0,cos((key===33?5*TAU/14:2.4)*t+x+1.33)),72))}
 rod(face,[[-.175,-.319,.955],[0,-.386,.962],[.175,-.319,.955]],.025,white)
 if(watch)ticks.push(()=>{
   face.position.set(gaze.faceX,gaze.faceY,0)
   head.rotation.set(.071-gaze.pitch,angle+gaze.yaw,gaze.roll,'YXZ')
 })
 line(head,[0,.87,.05],[0,1.208,.05],.047,metal);orb(head,0,1.236,.05,.116,lime)
 if(key!==33)ticks.push(t=>{head.position.y=y+.084*sin(2*t+x);head.rotation.y=angle+.115*sin(1.31*t+x)});return head}
 D(0,0,0,.986)
 G.orbit=true
 robot(0,.143,0,1.20,acid,-.034,true)
 const R=2.94, tilt=-1.237, twist=.125, track=grp(g,0,-.275,0)
 track.rotation.set(tilt,0,twist,'ZXY')
 const small=[]
 function dizzyFaces(bot,index){
   const a=grp(bot),spirals=[]
   for(const s of [-1,1]){
     const spiral=grp(a,s*.426,.10,.979)
     const points=Array.from({length:57},(_,j)=>{
       const angle=j/56*TAU*1.58,r=.021+.282*j/56
       return [r*cos(angle),r*sin(angle),0]
     })
     rod(spiral,points,.047,lime);spirals.push(spiral)
   }
   rod(a,[[-.318,-.324,.973],[-.16,-.423,.973],[0,-.29,.973],[.16,-.423,.973],[.318,-.324,.973]],.047,white)
   return (phase,amount)=>{
     const t=phase+index*.53,show=amount>.18
     bot.userData.features.visible=!show
     a.visible=show
     if(a.visible)spirals.forEach((spiral,k)=>spiral.rotation.z=(k?1:-1)*t*5.1)
     bot.rotation.z+=amount*.18*sin(5.2*t)
     bot.rotation.x+=amount*.062*cos(5*t)
   }
 }
 for(let i=0;i<3;i++){
   const angle=PI/6+.028-i*TAU/3
   const bot=robot(i+1,0,0,.46,alloy,0)
   const halo=ring(bot,.29,.047,paint(lime),0,1.236,.05)
   const approved=tick(bot,0,1.24,.19,.45,ink)
   ticks.push(()=>{
     const chosen=stage!=null&&(stage-1)%3===i
     halo.visible=chosen
     halo.scale.setScalar(stage>3?1.42:1)
     approved.visible=chosen&&stage>6
     if(approved.visible)halo.material=paint(white)
     else halo.material=paint(lime)
   })
   small.push({bot,angle,fx:0,fy:0,hx:0,hy:0,express:dizzyFaces(bot,i)})
 }
 ticks.push(t=>{
   const watching=gaze.active
   for(const sat of small){
     const {bot,angle}=sat
     const q=angle-TAU*t/14+ry
     const v=bot.position.set(R*cos(q),R*sin(q),0).applyQuaternion(track.quaternion).add(track.position)
     const depth=v.z/(R*-sin(tilt))
     bot.scale.setScalar(.466+.095*depth+(stage!=null&&(stage-1)%3===small.indexOf(sat)?.038:0))
     const dx=gaze.px/g.scale.x-v.x,dy=gaze.py/g.scale.x-v.y
     const distance=Math.hypot(dx,dy,.69)
     const x=watching?dx/distance:0,y=watching?dy/distance:0
     const easeTo=(k,target,rate)=>{
       const diff=target-sat[k]
       if(reduce.matches||!gaze.dt||abs(diff)<.00012)sat[k]=target
       else {sat[k]+=diff*(1-Math.exp(-rate*gaze.dt));dirty=true}
     }
     easeTo('fx',x,24);easeTo('fy',y,24)
     easeTo('hx',watching?.295*x+.15*v.x:0,7.6)
     easeTo('hy',.165*y,7.6)
     bot.userData.features.position.set(.232*sat.fx,.172*sat.fy,0)
     bot.rotation.set(.11+.04*depth-sat.hy,-.18*v.x+sat.hx,.066*sin(q))
     sat.express(spin.phase,spin.level)
   }
 })
 }
 const y=g.rotation.y
 G.tick=t=>{g.rotation.y=key===33?y:y+.108*sin(t*.65);ticks.forEach(fn=>fn(t))}
 G.tick(0);return G
}



import * as T from '../graphics.mjs'
const {RoundedBoxGeometry}=T
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const spin={phase:0,level:0},gaze={eyeX:0,eyeY:0,faceX:0,faceY:0,pitch:0,yaw:0,roll:0,active:0,dt:0}
let dirty=false,ry=0
export function stage(canvas,onFail){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100)
 cam.position.z=13
 const pivot=put(scene,new T.Group())
 scene.add(new T.HemisphereLight(0xffffff,0xa5bce6,1.7))
 put(scene,new T.DirectionalLight(0xffffff,2.2),-3,6,4)
 put(scene,new T.DirectionalLight(0xc6e6ff,1.9),3,2,-4)
 let group,raf,time=0,prev=0,paused=reduce.matches,drag,x=0,y=0
 let entered=0, visible=false, lost=false
 const groups=[]
 function draw(){
  if(!group||!canvas.clientWidth)return
  const remaining=paused||drag||!entered?0:Math.max(0,1-(performance.now()-entered)/520)**3
  pivot.scale.setScalar(1-.22*remaining)
  pivot.rotation.set(x+.14*remaining,y-.65*remaining,0,'YXZ')
  ry=y;group.tick(time)
  renderer.render(scene,cam)
  canvas.parentElement.dataset.ready='yes'
 }
 function size(){
  let w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
  renderer.setSize(w,h,false)
  cam.right=3.54*Math.max(1,w/h);cam.left=-cam.right
  cam.top=3.54*Math.max(1,h/w);cam.bottom=-cam.top;cam.updateProjectionMatrix()
  draw()
 }
 function tick(t){
  if(lost||paused||!visible||document.hidden)return
  if(canvas.clientWidth&&t-prev>=1000/48){time+=Math.min((t-prev)/1000,.04);draw();prev=t}
  raf=requestAnimationFrame(tick)
 }
 function resume(){cancelAnimationFrame(raf);prev=performance.now();raf=requestAnimationFrame(tick)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
 document.addEventListener('visibilitychange',resume)
 const watch=new ResizeObserver(size);watch.observe(canvas)
 canvas.onpointerdown=e=>{entered=0;drag=[e.clientX,e.clientY,x,y];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){y=drag[3]+(e.clientX-drag[0])*.012;x=drag[2]+(e.clientY-drag[1])*.01;draw()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();y+=e.key==='ArrowRight'?.22:-.22;draw()}}
 canvas.onwebglcontextlost=()=>{lost=true;cancelAnimationFrame(raf);watch.disconnect();onFail()}
 document.querySelector('#reset').onclick=canvas.ondblclick=()=>{x=y=time=0;draw()}
 const pause=document.querySelector('#pause')
 function update(){entered=0;draw();resume();pause.textContent=paused?'▷':'Ⅱ';pause.setAttribute('aria-label',paused?'회전 재생':'회전 일시 정지')}
 pause.onclick=()=>{paused=!paused;update()};update()
 reduce.onchange=()=>{paused=reduce.matches;update()}
 return n=>{entered=performance.now();drag=null;if(group)pivot.remove(group);group=groups[n]??=build(n);pivot.add(group);x=y=time=0;size()}
}
