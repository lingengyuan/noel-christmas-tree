import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {TAU,random as r,surface,shader,glUniforms,additive} from './shared.js'

const metal=(color,roughness=.18)=>new T.MeshPhysicalMaterial({color,metalness:.92,roughness,clearcoat:1})
export function ornaments(scene,u) {
  const types=[
    [220,new T.SphereGeometry(1,20,14),metal('white',.12)],
    [140,new T.OctahedronGeometry(),new T.MeshPhysicalMaterial({metalness:.56,roughness:.13,clearcoat:1,flatShading:true,iridescence:.4})],
    [260,new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xffd8a2,emissive:0xffbd70,emissiveIntensity:2.3})]
  ]
  const temp=new T.Object3D(), color=new T.Color(), pos=new T.Vector3()
  const cap=new T.InstancedMesh(new T.CylinderGeometry(.39,.46,.44,10),metal(0xf1ca83),220)
  scene.add(cap)
  const batches=types.map(([count,g,m],kind)=>{
    const mesh=new T.InstancedMesh(g,m,count);mesh.frustumCulled=false;scene.add(mesh)
    const entries=Array.from({length:count},(_,i)=>{
      const t=.014+.956*(1-Math.sqrt(1-(i+.5)/count))
      const a=i*2.399963+kind*.93
      return {home:surface(t,a,1.015),angle:a,orb:1.3+7*r(),phase:r()*TAU,
        size:(kind===0?.13+r()*.17:kind===1?.082+r()*.10:.035+r()*.045)*(1-.35*t),
        key:kind===1?'pearl':['gold','ruby','pearl','gold','pine'][i%5]}
    })
    return {mesh,entries,kind}
  })
  function update(time,m) {
    for(const {mesh,entries,kind} of batches) {
      entries.forEach(({home,angle,orb,phase,size,key},i)=>{
        const a=angle+time*.045
        pos.set(Math.cos(a)*orb,1+Math.sin(a)*orb*.36+Math.cos(phase)*.55,Math.sin(a)*orb*.85)
        temp.position.lerpVectors(home,pos,m)
        temp.rotation.set(kind===1?.18:0,phase+time*.06*m,kind===1?.18*Math.sin(phase):0)
        const scale=size*(kind===2?1+.14*Math.sin(time*1.4+phase):1)
        temp.scale.set(scale,scale*(kind===1?1.65:1),scale)
        temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)
        if(kind===0){temp.position.y+=size;temp.updateMatrix();cap.setMatrixAt(i,temp.matrix)}
        color.copy(u[key].value)
        if(kind===2)color.setScalar(.55+.45*Math.sin(time+phase)**2)
        mesh.setColorAt(i,color)
      })
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    }
    cap.instanceMatrix.needsUpdate=true;cap.frustumCulled=false
  }
  return update
}
export function crown(scene,u) {
  const group=new T.Group();group.position.y=9.72;scene.add(group)
  const outline=[]
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8+Math.PI/2
    const radius=i%2?.19:i%4===0?.79:.43
    outline.push([Math.cos(a)*radius,Math.sin(a)*radius*(i%4===0?1.14:1),0])
  }
  const faces=[],colors=[]
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length]
    faces.push(...a,...b,0,0,.34,...b,...a,0,0,-.34)
    const tint=new T.Color(i%2?0xffdb94:0xd29a4b)
    for(let k=0;k<6;k++)colors.push(tint.r,tint.g,tint.b)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(faces,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const facets=new T.MeshStandardMaterial({vertexColors:true,metalness:.72,roughness:.36,emissive:0x442507})
  group.add(new T.Mesh(geometry,facets))
  const core=new T.Mesh(new T.OctahedronGeometry(.065),new T.MeshStandardMaterial({
    color:0xffd994,emissive:0xffb856,emissiveIntensity:.85,metalness:.35,roughness:.32
  }))
  core.position.z=.34
  group.add(core)
  const halo=new T.Mesh(new T.TorusGeometry(.65,.010,6,96),metal(0xecc478));group.add(halo)
  const flare=new T.Mesh(new T.PlaneGeometry(5,4),shader(u,glUniforms+`varying vec2 q;void main(){q=uv*2.-1.;
   vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy;gl_Position=projectionMatrix*mv;}`,
   glUniforms+`varying vec2 q;void main(){float d=length(q);vec2 p=abs(q);
   float burst=exp(-pow((wish-1.)*10.,2.));
   float intensity=.16*exp(-6.*d)+1.0*exp(-d*33.)+exp(-125.*p.y-4.*p.x)*.39+exp(-150.*p.x-6.*p.y)*.31;
   gl_FragColor=vec4(gold*(1.6+burst*4.),intensity*(1.-smoothstep(.65,1.,d)));}`,additive))
  group.add(flare)
  const light=new T.PointLight(0xffc871,16,6);group.add(light)
  return (camera,time,m)=>{group.position.y=9.72-8.55*m;group.quaternion.copy(camera.quaternion);halo.rotation.set(.25,Math.sin(time*.34)*.66,time*.08)}
}
export function stage(scene,u) {
  const floor=new T.Mesh(new T.CylinderGeometry(6.95,6.88,.20,144),metal(0x26343d,.27))
  floor.position.y=-6.61;scene.add(floor)
  const disc=new T.Mesh(new T.CircleGeometry(6.95,180),shader(u,`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  glUniforms+`varying vec2 p;
  float ring(float d,float radius,float w){return 1.-smoothstep(w,w+fwidth(d),abs(d-radius));}
  void main(){float d=length(p),a=atan(p.y,p.x)+time*.014;
  float lines=ring(d,6.89,.018)+ring(d,6.67,.011)+ring(d,5.98,.015);
  float tick=pow(max(0.,cos(a*96.)),10.)*step(6.43,d)*step(d,6.57);
  float star=pow(max(0.,cos(a*16.)),12.)*ring(d,6.38,.07);
  float light=exp(-d*d*.095)*(.75+.25*cos(a*7.+d));
  float dust=pow(fract(sin(dot(floor(p*93.),vec2(23.74,59.1)))*4375.8),97.);
  gl_FragColor=vec4(vec3(.007,.012,.019)+sky*.15+gold*(lines*.49+tick*.23+star*.42+light*.1+dust*.10),1.);}`))
  disc.rotation.x=-Math.PI/2;disc.position.y=-6.50;scene.add(disc)
  const gifts=new T.Group();scene.add(gifts)
  const velvet=['ruby','pine','pearl'].map(()=>new T.MeshPhysicalMaterial({roughness:.76,sheen:1,sheenRoughness:.84,sheenColor:0x80603d}))
  const brass=metal(0xf5c878,.21),box=new T.BoxGeometry()
  const bowParts=[]
  for(const sign of [-1,1]){
    const curve=new T.CubicBezierCurve3(new T.Vector3(),new T.Vector3(sign*.56,.56,.05),
      new T.Vector3(sign*.86,.04,-.12),new T.Vector3(0,.035,.01))
    // A flat ribbon twists across each loop, giving the bow two distinct specular edges.
    const verts=[],indices=[]
    for(let j=0;j<=24;j++){
      const t=j/24,p=curve.getPoint(t),w=.072
      verts.push(p.x,p.y-w*Math.sin(t*Math.PI),p.z-w,p.x,p.y+w*Math.sin(t*Math.PI),p.z+w)
      if(j){const k=j*2;indices.push(k-2,k-1,k,k,k-1,k+1)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();bowParts.push(g)
  }
  const bow=mergeGeometries(bowParts);brass.side=T.DoubleSide
  for(let i=0;i<14;i++){
    const gift=new T.Group(),w=.54+r()*.61,h=w*(.6+r()*.58),d=w*(.69+r()*.28)
    function part(g,mat,x,y,z){const mesh=new T.Mesh(g,mat);mesh.scale.set(x,y,z);gift.add(mesh);return mesh}
    part(box,velvet[i%3],w,h,d);part(box,brass,w*.135,h+.015,d+.015);part(box,brass,w+.016,h+.016,d*.14)
    part(bow,brass,w*.76,w*.76,w*.76).position.y=h*.51
    const a=TAU*i/14+r()*.14,dist=4.7+r()*.85
    gift.userData={a,dist,h};gift.rotation.y=a+.25;gifts.add(gift)
  }
  return(time,m)=>{
    velvet.forEach((mat,i)=>mat.color.copy(u[['ruby','pine','pearl'][i]].value).multiplyScalar(.70))
    for(const gift of gifts.children){const {a,dist,h}=gift.userData,b=a+m*time*.045
      gift.position.set(Math.cos(b)*(dist+m*1.55),-6.48+h/2+m*(1.4+.55*Math.sin(a+time*.65)),Math.sin(b)*(dist+m*1.55))}
  }
}
