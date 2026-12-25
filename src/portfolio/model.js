import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const canvas=$('#canvas'),visual=$('#visual'),back=$('#fallback')
let renderer,scene,cam,groups=[],pivot,currentGroup,targetX=0,targetY=0,rx=0,ry=0,drag,last=0,clock=0,raf=0,dirty=true,transition=1,departing=null,w=0,h=0,mode='start',life=true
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
