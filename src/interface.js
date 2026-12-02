import {themes} from './shared.js'
import {musicBox} from './music.js'
const paths={
  view:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  edit:'m4 16-1 5 5-1L20 8l-4-4Zm10-10 4 4',
  orbit:'M20 10a7 7 0 1 1-8-5m9-2 .7 2.3L24 6l-2.3.7L21 9l-.7-2.3L18 6l2.3-.7ZM3 17c-5-2 14-15 18-13M4 19c3 2 17-7 17-10',
  wish:'m15 2 1.5 4.5L21 8l-4.5 1.5L15 14l-1.5-4.5L9 8l4.5-1.5ZM3 19l7-7m-3 9 5-5',
  rotate:'M20 8a9 6 0 1 0 1 5m-1-9v5h-5',
  mute:'M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6',
  sound:'M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14'
}
function draw(el,id){el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'}
export function bindUI(actions){
  const $=id=>document.getElementById(id)
  document.querySelectorAll('[data-icon]').forEach(el=>draw(el,el.dataset.icon))
  const panel=document.querySelector('.palette')
  let pointerRadio=null
  panel.addEventListener('pointerdown',e=>{pointerRadio=e.target.closest('label')?.control})
  themes.forEach(([,cn,sw],i)=>{
    const label=document.createElement('label');label.className='swatch';label.style.setProperty('--sw',sw);label.title=cn
    label.innerHTML='<input type="radio" name="theme" aria-label="'+cn+'"><span><i></i><small>'+cn+'</small></span>'
    const radio=label.firstChild;radio.checked=i===0;radio.onchange=()=>actions.theme(i);panel.append(label)
  })
  const input=$('message'),defaultText='致最爱的你 · 愿此刻星光永驻'
  let saved='';try{saved=localStorage.getItem('noel-dedication')||''}catch{}
  input.value=new URLSearchParams(location.search).get('to')||saved||defaultText
  function fit(){input.style.width=Math.max(12,[...input.value].reduce((n,c)=>n+(c.charCodeAt(0)>255?1.13:.63),0)+1)+'em'}
  fit();input.oninput=fit
  input.onblur=()=>{input.value=input.value.trim()||defaultText;fit();try{localStorage.setItem('noel-dedication',input.value)}catch{}}
  $('dedication').onsubmit=e=>{e.preventDefault();input.blur()};$('edit').onclick=()=>{input.focus();input.select()}
  const overlay=document.querySelector('.overlay')
  function pure(){overlay.hidden=!overlay.hidden;$('restore').hidden=!overlay.hidden;$('toast').hidden=overlay.hidden;(overlay.hidden?$('restore'):$('pure')).focus()}
  $('pure').onclick=$('restore').onclick=pure
  function morph(){const active=actions.morph();$('morph').ariaPressed=String(active);$('morph').lastElementChild.textContent=active?'聚合树影':'星河绽放';$('morph').title=active?'聚合树影 (Space)':'星河绽放 (Space)'}
  $('scene').ondblclick=morph;$('morph').onclick=morph;$('wish').onclick=actions.wish
  $('rotate').onclick=()=>{$('rotate').ariaPressed=String(actions.rotate())}
  const toggle=musicBox()
  $('music').onclick=async()=>{const btn=$('music');btn.disabled=true;try{const on=await toggle();btn.ariaPressed=String(on);draw(btn.firstChild,on?'sound':'mute')}catch{say('此浏览器无法播放八音盒')}finally{btn.disabled=false}}
  addEventListener('keydown',e=>{
    if(e.code!=='Space')pointerRadio=null
    if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target===input||(e.target.matches('input[type=radio]')&&e.code==='Space'&&e.target!==pointerRadio))return
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();morph()}
    if(e.code==='KeyW')actions.wish()
    if(e.code==='KeyH')pure()
  })
}
let timeout
export function say(text){const t=document.getElementById('toast');t.textContent=text;clearTimeout(timeout);timeout=setTimeout(()=>t.textContent='',2900)}
