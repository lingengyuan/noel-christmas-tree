import * as T from 'three'

export const TAU = Math.PI * 2
export const base = -6.1, height = 15.25
let seed = 251225
export function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
export function radius(t, a) {
  const tier = t * 8, phase = tier % 1
  return 5.3 * (1-t)**0.86 * (1 - 0.29 * phase + 0.05 * Math.sin(phase * TAU)) *
    (0.94 + 0.075 * Math.cos(7*a + Math.floor(tier)*1.7) + 0.045*Math.sin(13*a+tier))
}
export function surface(t,a,scale=1) {
  const r=radius(t,a)*scale
  return new T.Vector3(r*Math.cos(a),base+height*t,r*Math.sin(a))
}
export const themes = [
  ['Champagne Gold','香槟流金','#e9c486','#105242','#f5c778','#941e35','#102941','#fff1d1'],
  ['Rose Quartz','樱粉星梦','#e9a9be','#823c60','#ffc3af','#aa4767','#31223f','#ffe7ef'],
  ['Frozen Aurora','冰雪极光','#9cdce8','#135872','#addfff','#2b70a2','#152f48','#e5fffc'],
  ['Royal Noel','复古红金','#bb5265','#154c37','#daa04b','#a30e2e','#231d34','#ffce91']
]
export const keys=['pine','gold','ruby','sky','pearl']
export function palette(i) { return Object.fromEntries(keys.map((k,j)=>[k,new T.Color(themes[i][j+3])])) }
export function geom(attrs) {
  const g=new T.BufferGeometry()
  for(const [key,[data,n]] of Object.entries(attrs)) g.setAttribute(key,new T.Float32BufferAttribute(data,n))
  return g
}
export function shader(uniforms,vertexShader,fragmentShader,extra={}) {
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...extra})
}
export const glUniforms='uniform float time,morph,pixel,wish; uniform vec3 pine,gold,ruby,sky,pearl;'
export const additive={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
export const twirl=`
vec3 vortex(vec3 tree,vec3 galaxy,float f){
  vec3 p=mix(tree,galaxy,f);
  float a=sin(f*3.14159)*(1.7+tree.y*.12)+time*.045*f;
  p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  return p;
}`
