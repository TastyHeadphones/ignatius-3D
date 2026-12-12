import * as T from '../vendor/three.module.min.js'
import { rooms, byId, features } from './rooms.js'
import { icon } from './icons.js'
import { miniMap, directory } from './map.js'
import { setMusic } from './music.js'
import { loadTextures } from './materials.js'
import { rendererFor } from './render.js'
import { nave } from './nave.js'
import { interior } from './interiors.js'
import { court } from './court.js'

const el=id=>document.getElementById(id)
const canvas=el('scene'), panel=el('panel'), content=el('panelContent'), feature=el('feature')
const number=v=>String(v).padStart(2,'0')
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
for(const item of document.querySelectorAll('[data-icon]'))item.insertAdjacentHTML('afterbegin',icon(item.dataset.icon))
for(const item of document.querySelectorAll('.bar button,nav button[aria-label]'))item.dataset.tip=item.getAttribute('aria-label')
if(matchMedia('(pointer:coarse)').matches)el('hintText').textContent='Swipe to look around'
el('total').textContent=number(rooms.length)

let gpu,textures,world,current,yaw,pitch,fov,fly,auto=false,playing=false
let previousTime=0,request=0,initialized=false
const keys=new Set(),pointers=new Map()
const point=new T.Vector3()
const pos=new T.Vector3()
function defaultFov(){
  const aspect=canvas.clientWidth/canvas.clientHeight
  const base=world.oval?72:65
  return base+clamp((1.2-aspect)*23,0,17)
}
function zoom(value){
  fov=clamp(value,28,100)
  gpu.resize(fov)
  el('in').disabled=fov<=28
  el('out').disabled=fov>=100
  invalidate()
}
function reset(){
  const [x,y,z,a,p]=world.start
  pos.set(x,y,z);yaw=a;pitch=p
  zoom(defaultFov())
}
function stop(){
  fly=null
  keys.clear()
  auto=false
  el('turn').setAttribute('aria-pressed','false')
}
function interact(){
  document.body.classList.add('experienced')
  feature.hidden=true
  stop()
}
function invalidate(){
  if(gpu&&world&&!request)request=requestAnimationFrame(draw)
}
function clearPath(x,z){
  const [w,d]=world.dimensions
  if(world.oval){
    const radius=Math.hypot(x/w,z/d)
    if(radius>.903)return false
    if(world.gallery)return radius>.817 && x>5.5 && z>4.4
  }else if(Math.abs(x)>w-.44||Math.abs(z)>d-.44)return false
  return !world.blocks.some(b=>{
    const X=x-b.x,Z=z-b.z,c=Math.cos(b.a),s=Math.sin(b.a)
    return Math.abs(X*c-Z*s)<b.w&&Math.abs(X*s+Z*c)<b.d
  })
}
function move(dx,dz){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08))
  for(let i=0;i<count;i++){
    if(clearPath(pos.x+dx/count,pos.z))pos.x+=dx/count
    if(clearPath(pos.x,pos.z+dz/count))pos.z+=dz/count
  }
  if(world.oval&&!world.gallery)pos.y=1.64+.74*clamp((pos.z+3)/16.12,0,1)
}
function walkTo(x,z){
  interact()
  const dist=Math.hypot(x-pos.x,z-pos.z)
  fly={x,z,rate:Math.max(3.7,dist*1.18)}
  if(motion.matches){move(x-pos.x,z-pos.z);fly=null}
  invalidate()
}
function draw(time){
  request=0
  const dt=Math.min(.13,(time-previousTime)/1000)
  previousTime=time
  if(auto)yaw+=dt*.142
  if(keys.size){
    const pressed=k=>Number(keys.has(k))
    yaw+=dt*(pressed('arrowright')-pressed('arrowleft'))*1.04
    pitch+=dt*(pressed('arrowup')-pressed('arrowdown'))*.94
    const x=pressed('d')-pressed('a'),z=pressed('s')-pressed('w')
    move((x*Math.cos(yaw)-z*Math.sin(yaw))*dt*3.7,(x*Math.sin(yaw)+z*Math.cos(yaw))*dt*3.7)
  }
  if(fly){
    const dx=fly.x-pos.x,dz=fly.z-pos.z
    const d=Math.hypot(dx,dz),r=Math.min(1,dt*fly.rate/Math.max(d,.001))
    move(dx*r,dz*r)
    if(d<.045||Math.hypot(fly.x-pos.x,fly.z-pos.z)>=d-.0001)fly=null
  }
  pitch=clamp(pitch,-1.41,1.515)
  const camera=gpu.camera
  camera.position.copy(pos)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  gpu.render(world,pointers.size>0||keys.size>0||!!fly||auto)
  positionPins(camera)
  el('bearing')?.setAttribute('transform','rotate('+yaw*180/Math.PI+')')
  if(auto||keys.size||fly)invalidate()
}
function positionPins(camera){
  const w=canvas.clientWidth,h=canvas.clientHeight,compact=w<641&&h>540
  const used=[]
  for(const m of world.markers){
    point.copy(m.pos).project(camera)
    const x=(point.x+1)*w/2,y=(1-point.y)*h/2,d=m.pos.distanceTo(pos)
    const farDoor=world.oval&&m.action==='room'&&d>19&&m.id!=='organ'&&m.id!=='sanctuary'
    const behindUI=y<(compact?83:101)||y>h-(compact?196:100)||
      (y>h-212&&(x<w*.38||x>w*.79)&&!compact)
    const occluded=point.z>1||point.z<0||x<22||x>w-22||behindUI||farDoor||
      (m.action==='walk'&&(d<3.2||Math.abs(pos.x)>1.45||pos.z<4))||
      used.some(p=>Math.hypot(p.x-x,p.y-y)<49)
    m.button.hidden=occluded
    if(!occluded){
      used.push({x,y})
      m.button.style.transform='translate3d('+(x-23)+'px,'+(y-23)+'px,0)'
    }
  }
}
function createPins(){
  el('pins').replaceChildren()
  for(const m of world.markers){
    const b=m.button=document.createElement('button')
    const label=m.action==='room'?byId[m.id].name:m.action==='feature'?features[m.id][0]:'Walk to the altar'
    b.className='pin '+m.action
    b.setAttribute('aria-label',label)
    b.dataset.tip=label
    b.hidden=true
    b.innerHTML=(m.action==='feature'?'':icon('jump'))+'<span>'+label+'</span>'
    b.onclick=()=>{
      interact()
      if(m.action==='walk')return walkTo(0,-2.44)
      if(m.action==='room')return go(m.id)
      feature.querySelector('h2').textContent=features[m.id][0]
      feature.querySelector('p').textContent=features[m.id][1]
      const src={altar:'statue',light:'lotus',windows:'altar',bells:'outside'}[m.id]
      const picture=feature.querySelector('figure')
      picture.hidden=!src
      if(src)picture.innerHTML='<img alt="'+label+'" src="./assets/'+src+'.webp"><figcaption>Alex Tora · Wikimedia Commons · CC BY-SA 3.0</figcaption>'
      feature.hidden=false
    }
    el('pins').append(b)
  }
}
function go(id,record=true){
  if(!initialized||!Object.hasOwn(byId,id))return
  if(panel.open)panel.close()
  stop()
  feature.hidden=true
  const r=current=byId[id]
  if(record&&location.hash!=='#'+id)history.pushState(null,'','#'+id)
  document.title=r.name+' · St. Ignatius Church, Tokyo'
  el('title').textContent=r.name
  el('level').textContent=r.level
  el('jp').textContent=r.jp
  el('imagined').hidden=r.photo
  el('number').textContent=number(r.index+1)
  document.querySelector('.counter-track i').style.width=(r.index+1)/rooms.length*100+'%'
  miniMap(r)
  if(gpu){
    if(world)world.scene.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
    world=id==='court'?court(textures):['organ','sanctuary'].includes(id)?nave(textures,id==='organ'):interior(textures,id)
    createPins()
    reset()
    if(!motion.matches&&record)canvas.animate([{opacity:.27},{opacity:1}],{duration:360,easing:'ease-out'})
  }else{
    el('backdrop').style.backgroundImage='url("./assets/views/'+id+'.webp")'
  }
  document.body.classList.add('ready')
}
function fromUrl(){
  const id=location.hash.slice(1)
  go(Object.hasOwn(byId,id)?id:'sanctuary',false)
}
function advance(step){go(rooms[(current.index+step+rooms.length)%rooms.length].id)}
el('prev').onclick=()=>advance(-1)
el('next').onclick=()=>advance(1)
window.addEventListener('hashchange',fromUrl)
window.addEventListener('resize',()=>{if(gpu&&world){gpu.resize(fov);invalidate()}})
window.addEventListener('blur',()=>{keys.clear();pointers.clear()})
feature.querySelector('button').onclick=()=>feature.hidden=true

// Drag, pinch and tap-to-walk share the same camera as keyboard navigation.
let origin,separation
const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
  if(!gpu||e.button!==0||!world)return
  interact()
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  origin=pointers.size===1?{x:e.clientX,y:e.clientY}:null
  if(pointers.size===2)separation=gap()
}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  p.x=e.clientX;p.y=e.clientY
  if(origin&&Math.hypot(p.x-origin.x,p.y-origin.y)>6)origin=null
  if(pointers.size===2){
    const next=gap()
    zoom(fov+(separation-next)*.145)
    separation=next
  }else if(pointers.size===1){
    const sensitivity=fov*.026/canvas.clientHeight
    yaw-=dx*sensitivity;pitch+=dy*sensitivity
    invalidate()
  }
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);origin=null;invalidate()}
canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return
  invalidate()
  if(!origin)return
  origin=null
  const uv=new T.Vector2(2*e.clientX/canvas.clientWidth-1,1-2*e.clientY/canvas.clientHeight)
  const ray=new T.Raycaster()
  ray.setFromCamera(uv,gpu.camera)
  if(ray.ray.direction.y<-.055){
    const hit=ray.ray.at(((world.gallery?4.7:0)-pos.y)/ray.ray.direction.y,new T.Vector3())
    walkTo(hit.x,hit.z)
  }
}
canvas.addEventListener('wheel',e=>{
  if(!gpu||!world)return
  e.preventDefault();interact()
  zoom(fov+clamp(e.deltaY*(e.deltaMode?2:.036),-9,9))
},{passive:false})
window.onkeydown=e=>{
  if(panel.open||e.metaKey||e.altKey||e.ctrlKey||!current)return
  const k=e.key.toLowerCase()
  if(k==='escape'){interact();return}
  if(k==='m')return el('plan').click()
  if(k==='r')return el('rooms').click()
  if(k==='?')return el('help').click()
  if(!gpu)return
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
    e.preventDefault()
    if(!keys.size)interact()
    keys.add(k);invalidate()
  }
  if(['=','+','-','0'].includes(k)){
    interact()
    if(k==='0')reset()
    else zoom(fov+(k==='-'?5:-5))
  }
}
window.onkeyup=e=>{if(keys.delete(e.key.toLowerCase()))invalidate()}
el('in').onclick=()=>{interact();zoom(fov-9)}
el('out').onclick=()=>{interact();zoom(fov+9)}
el('reset').onclick=()=>{interact();reset()}
el('turn').onclick=()=>{
  const next=!auto
  interact();auto=next
  el('turn').setAttribute('aria-pressed',auto);invalidate()
}
el('audio').onclick=async()=>{
  await setMusic(!playing)
  playing=!playing
  const b=el('audio')
  b.setAttribute('aria-pressed',playing)
  b.innerHTML=icon(playing?'sound':'mute')
  b.setAttribute('aria-label',b.dataset.tip=playing?'Mute music':'Play ambient music')
}
el('expand').hidden=!document.fullscreenEnabled
el('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{
  const b=el('expand')
  b.innerHTML=icon(document.fullscreenElement?'shrink':'expand')
  b.setAttribute('aria-label',b.dataset.tip=document.fullscreenElement?'Exit full screen':'Full screen')
}

const source='https://ignatius.gr.jp/images/info/about_stignatius_church.pdf'
const commons='https://commons.wikimedia.org/wiki/File:'
const cc='https://creativecommons.org/licenses/by-sa/'
const link=(url,text)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
function openPanel(view){
  interact()
  if(view==='rooms'||view==='plan'){
    el('panelTitle').textContent='Explore the church'
    directory(content,current,view)
  }else if(view==='info'){
    const photo=({sanctuary:'nave',organ:'organ',court:'outside'})[current.id]
    el('panelTitle').textContent=current.name
    content.innerHTML=`
      <img class="detail-pic" alt="${photo?'Reference photo':'3D view'} of ${current.name}" src="./assets/${photo||'views/'+current.id}.webp">
      <p class="note">${photo?'Photograph by '+(photo==='organ'?'MquadratDD':'Alex Tora')+' · Wikimedia Commons':'3D reconstruction'}</p>
      <div class="eyebrow">${current.level} &nbsp; · &nbsp; ${current.photo?'Based on photographs':'Imagined interior'}</div>
      <h3 lang="ja">${current.jp}</h3>
      <p>${current.description}</p>
      <p class="note">${current.photo?'Proportions and decorative details are approximate.':'This view imagines the room’s furnishings and layout.'}</p>
      <button data-open="plan" class="detail-link">Find on floor plan ${icon('map')}</button>
      <button data-open="help" class="detail-link">About this tour ${icon('info')}</button>`
  }else{
    el('panelTitle').textContent='About the tour'
    content.innerHTML=`
      <p>An independent 3D visit to St. Ignatius Church in Yotsuya, Tokyo. The church’s ${link(source,'visitor guide')} and ${link('https://ignatius.gr.jp/info/stignatius.html','architecture notes')} informed the model.</p>
      <h3>Exploring in 3D</h3>
      <dl>
        <dt>Look around</dt><dd>Drag or swipe to turn. Use the arrow keys to look up, down or sideways. Scroll or pinch to zoom.</dd>
        <dt>Walk</dt><dd>Tap the floor to approach a spot. On a keyboard, use W and S to walk, A and D to sidestep. Press 0 to return to the starting view.</dd>
        <dt>Change rooms</dt><dd>Choose a doorway arrow, use the previous and next buttons, or open Rooms (R) or Floor plan (M). The large arrow on the center aisle takes you to the altar.</dd>
        <dt>Look closer</dt><dd>Tap a white dot for a detail, or the room’s name for its story. The sound button plays an original synthesized organ accompaniment.</dd>
      </dl>
      <h3>How the tour was made</h3>
      <p>All spaces are digital approximations. The floor plans for 1F and 2F follow the visitor guide. The other levels are schematic. Rooms marked “Imagined” use invented interiors. Doorway links are shortcuts between destinations.</p>
      <p>Additional rooms appear in the ${link('https://www.stignatius.jp/files/2024/202409_11Bulletin.pdf','English bulletin')}, ${link('https://ignatius.gr.jp/news/magis/magis-202210.pdf','Magis')} and ${link('https://ignatius.gr.jp/classes/primer_class.html','parish courses')}. The tour covers visitor spaces and selected parish rooms. It is not a complete building survey or a guide to physical access.</p>
      <h3>Images &amp; credits</h3>
      <p>Alex Tora, St. Ignatius Church ${['00','02','03','04','05'].map(n=>link(commons+'St._Ignatius_Church_'+n+'.jpg',n)).join(', ')} · Wikimedia Commons · ${link(cc+'3.0/','CC BY-SA 3.0')}.</p>
      <p>MquadratDD, ${link(commons+'Tokyo,Ignatiuskirche,Jehmlich_Orgel.jpg','Jehmlich organ')} · Wikimedia Commons · ${link(cc+'4.0/','CC BY-SA 4.0')}.</p>
      <p class="note">Photographs were converted to WebP and some were resized, cropped or recolored as textures. Adapted images retain their respective licenses.</p>
      <p>${link('https://polyhaven.com/a/meadow','Meadow')} by Sergej Majboroda, Poly Haven (CC0), supplies the imagined garden views.</p>
      <p class="note">Built with ${link('https://threejs.org/','Three.js')}. Set in EB Garamond and DM Sans.</p>`
  }
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
el('rooms').onclick=()=>openPanel('rooms')
el('plan').onclick=()=>openPanel('plan')
el('info').onclick=()=>openPanel('info')
el('help').onclick=()=>openPanel('help')
panel.querySelector('.close').onclick=()=>panel.close()
panel.onclick=e=>{
  if(e.clientX<panel.getBoundingClientRect().left&&e.target===panel)return panel.close()
  const b=e.target.closest('button')
  if(b?.dataset.room)go(b.dataset.room)
  if(b?.dataset.open)openPanel(b.dataset.open)
}
function fallback(){
  gpu=null
  canvas.hidden=true
  el('pins').replaceChildren()
  for(const b of document.querySelectorAll('.bar button:not(#help),.bar i'))b.hidden=true
  el('hint').style.width='220px'
  el('hint').style.left='50%'
  el('hint').style.transform='translateX(-50%)'
  el('hint').textContent='Still views · WebGL unavailable'
}
async function init(){
  try{
    gpu=rendererFor(canvas)
    textures=await loadTextures()
  }catch(error){
    console.warn('3D unavailable',error)
    fallback()
  }
  initialized=true
  fromUrl()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();cancelAnimationFrame(request);request=0;fallback();fromUrl()})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
init()
