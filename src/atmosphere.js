import * as T from 'three'
import {TAU,random as r,geom,shader,glUniforms,additive} from './shared.js'

const hashNoise=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float mist(vec2 p){return .55*noise(p)+.27*noise(p*2.1)+.13*noise(p*4.3)+.05*noise(p*9.);}`
export function sky(scene,u) {
  scene.add(new T.Mesh(new T.SphereGeometry(79,40,24),shader(u,`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,glUniforms+hashNoise+`
  varying vec3 dir;void main(){vec3 n=normalize(dir);vec2 p=vec2(n.x+n.z*.4,n.y);
  float cloud=mist(p*4.8+vec2(time*.007,0.));
  float veil=exp(-abs(n.y-.12-.16*sin(n.x*4.+cloud*4.))*6.);
  vec3 night=vec3(.003,.006,.013)+sky*(.22+.44*cloud+.45*veil*cloud);
  night+=pine*.075*veil+gold*.021*cloud*exp(-abs(n.y)*3.);
  gl_FragColor=vec4(night,1.);}`,{side:T.BackSide,depthWrite:false})))
  const stars=[],seed=[]
  for(let i=0;i<2400;i++){const a=r()*TAU,y=r()*2-1,k=Math.sqrt(1-y*y)
    stars.push(65*k*Math.cos(a),65*y,65*k*Math.sin(a));seed.push(r(),r(),r())}
  const starMat=shader(u,glUniforms+`attribute vec3 seed;varying float lum,warm;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
  lum=(.45+.55*seed.y)*(.74+.26*sin(time*.61+seed.x*50.));warm=seed.z;
  gl_PointSize=(1.6+pow(seed.y,6.)*7.)*pixel;}`,glUniforms+`varying float lum,warm;
  void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float light=exp(-dot(q,q)*11.)+
  exp(-24.*min(q.x,q.y)-4.*max(q.x,q.y))*.48;gl_FragColor=vec4(mix(vec3(.65,.81,1.),pearl,warm),light*lum);}`,additive)
  scene.add(new T.Points(geom({position:[stars,3],seed:[seed,3]}),starMat))
  // Sparse engraved constellations provide scale behind the sculpture.
  for(let k=0;k<7;k++){
    const a=k*TAU/7+.61, pts=[],seeds=[]
    for(const [dx,dy] of [[-4,1],[-1.9,2.3],[0,.3],[3,-.3],[4.4,-2.4],[6,-1.9]]){
      const b=a+dx*.022;pts.push(40*Math.sin(b),dy+2.8*Math.sin(k*3.4),-40*Math.cos(b));seeds.push(.3,.98,.85)
    }
    const g=geom({position:[pts,3],seed:[seeds,3]});scene.add(new T.Line(g,new T.LineBasicMaterial({color:0x9e977e,transparent:true,opacity:.19})),new T.Points(g,starMat))
  }
  const dust=Array.from({length:1800*3},r)
  const snow=new T.Points(geom({position:[dust,3]}),shader(u,glUniforms+`varying float depth,spin,light;
  void main(){vec3 p=(position-.5)*vec3(53.,29.,46.);
  p.y=mod(p.y-time*(.26+.35*position.x)+14.5,29.)-14.5;
  p.x+=.65*sin(time*.23+position.z*51.);p.z+=.41*cos(time*.2+position.x*36.);
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  depth=1.-smoothstep(3.,16.,-mv.z);light=.10+.30*pow(position.y,3.);
  spin=time*.18+position.x*26.;gl_PointSize=clamp((1.+4.*position.y)*20./max(1.,-mv.z),1.,16.)*pixel;}`,
  glUniforms+`varying float depth,spin,light;
  void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.,a=atan(p.y,p.x)+spin;
  float six=pow(abs(cos(3.*a)),14.);float branches=pow(abs(cos(3.*a+5.*d)),10.)*exp(-pow((d-.52)*5.,2.));
  float flake=(.24+six+.38*branches)*(1.-smoothstep(.38,1.,d));
  gl_FragColor=vec4(mix(pearl,vec3(.75,.84,1.),.57),mix(flake,exp(-4.*d*d)*.4,depth)*light);}`,additive))
  snow.frustumCulled=false;scene.add(snow)
  const meteor=new T.Points(geom({position:[Array.from({length:128},(_,i)=>[i/127,r(),0]).flat(),3]}),
    shader(u,glUniforms+`varying float v;void main(){float age=mod(time+3.,7.);
    float t=age*.56-position.x*.19;float a=floor((time+3.)/7.)*2.4;
    vec3 p=vec3(-17.+t*27.,14.-t*6.-t*t*2.,-25.);
    p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
    v=(1.-position.x)*smoothstep(0.,.2,age)*(1.-smoothstep(.95,1.7,age));
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.+3.*v)*pixel;}`,
    glUniforms+`varying float v;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(pearl,exp(-17.*dot(p,p))*v);}`,additive))
  meteor.frustumCulled=false;scene.add(meteor)
}
export function sparks(scene,u,camera,canvas){
  const count=480, seed=Array.from({length:count*3},r)
  const comet=new T.Points(geom({position:[seed,3]}),shader(u,glUniforms+`varying float light;
  void main(){float t=clamp(wish-position.x*.13,0.,1.);float a=t*13.+1.;
  float d=(1.-t)*5.75;vec3 p=vec3(cos(a)*d,-6.+15.72*t,sin(a)*d);
  p+=(position-.5)*position.x*.55;
  p.y-=8.55*morph*t*t;float burst=max(0.,wish-1.);p+=normalize(position-.5)*burst*9.;
  light=(1.-position.x)*step(0.,wish)*(1.-smoothstep(1.,1.32,wish));
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  gl_PointSize=(2.+light*7.)*pixel;}`,glUniforms+`varying float light;
  void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(mix(gold,pearl,light)*2.1,exp(-dot(q,q)*19.)*light);}`,additive))
  comet.frustumCulled=false;scene.add(comet)
  const total=144, birth=new Float32Array(total).fill(-10), pos=new Float32Array(total*3)
  const g=geom({position:[pos,3],birth:[birth,1],velocity:[seed.slice(0,total*3),3]})
  const trail=new T.Points(g,shader(u,glUniforms+`attribute float birth;attribute vec3 velocity;varying float v;
  void main(){float age=time-birth;v=max(0.,1.-age*1.65);
  vec3 p=position+(velocity-.5)*min(age,1.)*1.65;p.y-=min(age,1.)*.33;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=(2.+4.*velocity.x)*pixel;}`,
  glUniforms+`varying float v;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(gold*1.8,exp(-dot(p,p)*20.)*v);}`,additive))
  trail.frustumCulled=false;scene.add(trail)
  let cursor=0
  canvas.addEventListener('pointermove',e=>{
    const b=canvas.getBoundingClientRect(), p=new T.Vector3((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,.5).unproject(camera)
    const distance=camera.position.length()*.74
    p.sub(camera.position).normalize().multiplyScalar(distance).add(camera.position)
    for(let i=0;i<3;i++){g.attributes.position.setXYZ(cursor,p.x+(r()-.5)*.07,p.y+(r()-.5)*.07,p.z)
      g.attributes.birth.setX(cursor,u.time.value);cursor=(cursor+1)%total}
    g.attributes.position.needsUpdate=g.attributes.birth.needsUpdate=true
  })
}
