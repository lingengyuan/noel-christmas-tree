import * as T from 'three'
import {TAU,base,height,random as r,radius,geom,shader,glUniforms,twirl,additive} from './shared.js'

export function plant(scene,u) {
  const pos=[], galaxy=[], seeds=[]
  const fronds=[], greens=[]
  const needles=[], end=[], tones=[]
  // Build sprays along real drooping boughs so adjacent points share branch structure.
  for(let tier=0;tier<8;tier++) {
    const count=30-tier*2
    for(let j=0;j<count;j++) {
      const a=(j+r()*.5)*TAU/count+tier*1.7
      const t=(tier+.12+r()*.3)/8, length=radius(t,a)*(.84+r()*.23)
      // Overlapping tapered sprays give each tier a solid, shadowed interior.
      for(let twig=0;twig<45;twig++) {
        const f=.14+r()*.82, sign=twig%2?1:-1, angle=a+sign*(.08+r()*.24)
        const root=length*f, reach=length*(.14+.22*(1-f))
        const x=root*Math.cos(a),z=root*Math.sin(a)
        const y=base+height*t+1.36*(1-f)**2-.33*f
        const tipX=x+reach*Math.cos(angle)-sign*Math.sin(a)*reach*.66
        const tipZ=z+reach*Math.sin(angle)+sign*Math.cos(a)*reach*.66
        const width=(.06+.12*(1-f))*Math.min(1,length)
        const tone=.25+r()*.5
        for(let blade=0;blade<16;blade++){
          const v=blade/16,dir=blade%2?1:-1
          const bx=x+(tipX-x)*v,bz=z+(tipZ-z)*v,by=y-.24*v
          const span=width*(1-v*.72)
          fronds.push(bx,by,bz,bx+Math.cos(a)*span,by+.04,bz+Math.sin(a)*span,
            bx+(.7*Math.cos(a)-dir*Math.sin(a))*span*2.2,by+.14-.15*v,bz+(.7*Math.sin(a)+dir*Math.cos(a))*span*2.2)
          greens.push(tone*.6,tone,tone*1.2)
        }
      }
      for(let k=0;k<205;k++) {
        const s=Math.sqrt(r()), side=(r()-.5)*.92*(1-s*.82), b=a+side
        const reach=length*s, x=reach*Math.cos(b), z=reach*Math.sin(b)
        const y=base+height*t+1.36*(1-s)**2-.33*s+.24*Math.sin(k*.8)*s+r()*.22
        pos.push(x,y,z)
        const d=8.6*r()**.63, arm=(k%4)*TAU/4+d*.39+(r()-.5)*(.36+1/(d+.4))
        const gx=d*Math.cos(arm), gz=d*Math.sin(arm)
        galaxy.push(gx,1.2+gz*.51+(r()-.5)*(.84-d*.056),gz*.82)
        seeds.push(r(),r(),s)
        const len=(.08+.24*r())*(1-.32*t), c= Math.cos(b+side*2), n=Math.sin(b+side*2)
        needles.push(x,y,z,x+c*len,y+.04+r()*.16,z+n*len)
        end.push(gx,1.2+gz*.39,gz*.82,gx+.025,1.2+gz*.39+.015,gz*.82)
        const tone=.18+r()*.75
        tones.push(tone,tone*.7)
      }
    }
  }
  const boughs=new T.Mesh(geom({position:[fronds,3],tone:[greens,1]}),shader(u,glUniforms+`
  attribute float tone;varying float green;
  void main(){green=tone;vec3 p=position*(1.-morph);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  glUniforms+`varying float green;void main(){gl_FragColor=vec4(pine*(.34+green*1.3),1.);}`,{side:T.DoubleSide}))
  scene.add(boughs)
  const vs=glUniforms+twirl+`
  attribute vec3 aGalaxyPos,seed; varying vec3 tint; varying float shine;
  void main(){
    vec3 p=vortex(position,aGalaxyPos,morph);
    p.x+=.034*sin(time*.83+p.y+seed.x*5.);
    float flick=.64+.36*sin(time*(1.+seed.x)+seed.y*80.);
    float wave=exp(-pow((position.y+6.1)/15.25*15.-wish*15.,2.));
    shine=smoothstep(.93,.995,seed.y)*flick;
    tint=mix(pine*(.28+.85*seed.z),gold*(.5+flick),smoothstep(.90,.998,seed.y));
    vec3 nebula=mix(mix(sky*1.6,pine*.65,seed.x),mix(gold,pearl,seed.x),smoothstep(.72,.995,seed.y));
    tint=mix(tint,nebula*(.22+.63*flick),morph)+gold*wave;
    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((1.3+2.4*seed.x+shine*5.)*pixel*22./-mv.z,1.,22.*pixel);
  }`
  const fs=`varying vec3 tint; varying float shine;
  void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float d=length(q);
    float core=exp(-13.*d*d), ray=exp(-30.*min(q.x,q.y)-3.*max(q.x,q.y));
    gl_FragColor=vec4(tint,(core+shine*ray)*(1.-smoothstep(.62,1.,d)));}`
  const cloud=new T.Points(geom({position:[pos,3],aGalaxyPos:[galaxy,3],seed:[seeds,3]}),shader(u,vs,fs,additive))
  cloud.frustumCulled=false;scene.add(cloud)
  scene.add(new T.LineSegments(geom({position:[needles,3],target:[end,3],tone:[tones,1]}),shader(u,glUniforms+twirl+`
  attribute float tone; attribute vec3 target; varying float light;
  void main(){light=tone;gl_Position=projectionMatrix*modelViewMatrix*vec4(vortex(position,target,morph),1.);}`,
  glUniforms+`varying float light;void main(){gl_FragColor=vec4(pine*(.42+light*1.45),.9*(1.-morph));}`,{transparent:true,depthWrite:false})))
}

const helixGL=`
vec3 ribbon(float t,float side,float offset){
 float a=side*t*19.6+(side>0.?1.2:.58);
 float r=5.33*pow(max(.001,1.-t),.86)*(.94+.045*cos(7.*a+floor(t*8.)*1.7))+offset;
 vec3 p=vec3(cos(a)*r,-5.9+14.95*t,sin(a)*r);
 float angle=side*t*6.283185+time*.045;
 float d=5.3+side*1.25+offset;
 return mix(p,vec3(cos(angle)*d,sin(angle)*d*.38+1.,sin(angle)*d*.83),morph);
}`
export function garlands(scene,u) {
  for(const side of [-1,1]) {
    const path=new T.LineCurve3(new T.Vector3(),new T.Vector3(0,1,0))
    const g=new T.TubeGeometry(path,380,side===1?.038:.023,6,false)
    const vert=glUniforms+helixGL+`varying float travel,edge;
    void main(){float t=uv.x;travel=t;vec3 p=ribbon(t,${side.toFixed(1)},0.);
      vec3 tangent=normalize(ribbon(t+.0001,${side.toFixed(1)},0.)-p);
      vec3 n=normalize(cross(tangent,vec3(0.,1.,0.)));
      vec3 local=n*position.x+cross(tangent,n)*position.z;
      vec4 mv=modelViewMatrix*vec4(p+local,1.);
      edge=1.-abs(dot(normalize(normalMatrix*local),normalize(-mv.xyz)));
      gl_Position=projectionMatrix*mv;}`
    const mesh=new T.Mesh(g,shader(u,vert,glUniforms+`varying float travel,edge;
    void main(){float pulse=pow(.5+.5*cos(travel*55.-time*2.),5.);
    gl_FragColor=vec4(mix(gold,pearl,${side===1?'.20':'.48'})*(.73+edge*.48+pulse*.32),.76);}`,
    {transparent:true,side:T.DoubleSide,depthWrite:false}))
    mesh.frustumCulled=false;scene.add(mesh)
  }
  const data=Array.from({length:5600*3},r)
  const dust=new T.Points(geom({position:[data,3]}),shader(u,glUniforms+helixGL+`varying float light;
   void main(){float t=fract(position.x+time*.023);float side=position.y>.5?1.:-1.;
   vec3 p=ribbon(t,side,(position.z-.5)*.34);
   p.y+=sin(position.y*700.)*.095;
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   light=.23+.77*pow(position.z,3.);gl_PointSize=pixel*(1.+3.9*light)*22./-mv.z;}`,
   glUniforms+`varying float light;void main(){vec2 q=gl_PointCoord-.5;q.y+=q.x*.4;
   gl_FragColor=vec4(gold*(.46+light*.36),exp(-dot(q*q,vec2(19.,46.)))*light);}`,additive))
  dust.frustumCulled=false;scene.add(dust)
}
