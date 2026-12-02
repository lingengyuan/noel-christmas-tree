import './style.css'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {keys,palette} from './shared.js'
import {plant,garlands} from './foliage.js'
import {ornaments,crown,stage} from './jewelry.js'
import {sky,sparks} from './atmosphere.js'
import {bindUI,say} from './interface.js'

const canvas=document.querySelector('canvas')
function exhibit(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,145)
  camera.position.set(0,2.2,22.5)
  const control=new OrbitControls(camera,canvas)
  control.target.set(0,1.3,0); control.enablePan=false;control.enableDamping=true;control.dampingFactor=.05
  control.autoRotate=true;control.autoRotateSpeed=.55;control.minPolarAngle=.35;control.maxPolarAngle=Math.PI*.52
  control.minDistance=11;control.maxDistance=34
  const env=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromScene(env,.035).texture;scene.environmentIntensity=.42;env.dispose();pmrem.dispose()
  scene.add(new T.HemisphereLight(0xffeccd,0x304966,.80))
  const key=new T.DirectionalLight(0xffe0ad,1.35);key.position.set(-5,10,8);scene.add(key)
  const rim=new T.DirectionalLight(0xafcdff,.8);rim.position.set(7,4,-6);scene.add(rim)
  const hasFloat=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
  const target=new T.WebGLRenderTarget(1,1,{type:hasFloat?T.HalfFloatType:T.UnsignedByteType})
  const composer=new EffectComposer(renderer,target)
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.85,.55,.65)
  // Keep the narrow glints; attenuate wide halo mips to preserve the dark boughs.
  bloom.bloomTintColors.forEach((color,i)=>color.setScalar([.88,.74,.57,.38,.22][i]))
  composer.addPass(new RenderPass(scene,camera));composer.addPass(bloom);composer.addPass(new OutputPass())
  let colors=palette(0),goal=0,wishStart=-100,time=0,last=performance.now(),quality=1
  const u={time:{value:0},morph:{value:0},wish:{value:-2},pixel:{value:1}}
  for(const k of keys)u[k]={value:colors[k].clone()}
  sky(scene,u);plant(scene,u);garlands(scene,u);sparks(scene,u,camera,canvas)
  const moveJewels=ornaments(scene,u),moveCrown=crown(scene,u),moveGifts=stage(scene,u)
  function resize(){
    const w=innerWidth,h=innerHeight
    camera.aspect=w/h
    // Reserve a band above and below the sculpture for its dedication and controls.
    camera.zoom=Math.min(h<550?.46:.54,camera.aspect*1.11)
    camera.updateProjectionMatrix()
    const pixel=Math.min(devicePixelRatio,2)*quality
    renderer.setPixelRatio(pixel);renderer.setSize(w,h,false);composer.setPixelRatio(pixel);composer.setSize(w,h)
    u.pixel.value=pixel*Math.max(.74,Math.min(1.38,h/840))
  }
  resize();addEventListener('resize',resize)
  bindUI({theme:i=>{colors=palette(i)},rotate:()=>control.autoRotate=!control.autoRotate,
    morph:()=>Boolean(goal=1-goal),wish:()=>{wishStart=time}})
  let announced=false,slow=0
  renderer.setAnimationLoop(now=>{
    const elapsed=(now-last)/1000,dt=Math.min(.08,elapsed);last=now;time+=dt;u.time.value=time
    if(elapsed>.025&&elapsed<.2)slow++;else slow=Math.max(0,slow-1)
    if(slow>80&&quality>.71){quality=Math.max(.7,quality-.15);slow=0;resize()}
    const mix=1-Math.exp(-dt*3.6)
    for(const k of keys)u[k].value.lerp(colors[k],mix)
    const m=u.morph.value=T.MathUtils.damp(u.morph.value,goal,2.1,dt)
    const progress=(time-wishStart)/2.8;u.wish.value=progress<1.35?progress:-2
    if(progress<.1)announced=false
    if(progress>=1&&progress<1.35&&!announced){say('愿你的心愿，落在今夜最亮的星上。');announced=true}
    control.update(dt);moveJewels(time,m);moveGifts(time,m);moveCrown(camera,time,m)
    composer.render()
  })
}
try{exhibit()}catch(error){document.getElementById('toast').textContent='此作品需要支持 WebGL 2 的浏览器与图形加速。';throw error}
