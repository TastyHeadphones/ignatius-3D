import { rooms } from './rooms.js'
import { icon } from './icons.js'

const oval=`<ellipse cx="162" cy="130" rx="115" ry="81"/>
<ellipse cx="162" cy="130" rx="110" ry="76" stroke-width="1.6"/>
<ellipse cx="162" cy="99" rx="18" ry="12"/><path d="M155 96h14v6h-14Z"/>
${Array.from({length:12},(_,i)=>{
  const a=(i+.5)*Math.PI/6
  return '<circle cx="'+(162+99*Math.sin(a))+'" cy="'+(130+68*Math.cos(a))+'" r="3.7" fill="currentColor"/>'
}).join('')}
<g stroke-width="1.4" fill="none">
${Array.from({length:8},(_,i)=>{
  const r=42+i*5.5
  return '<path d="M'+(162-r)+' 97a'+r+' '+r+' 0 0 0 '+(2*r)+' 0" stroke-dasharray="'+(r*Math.PI/6-5)+' 5"/>'
}).join('')}</g>`
const plans={
  1:oval+`<path d="M68 80 98 27H224L248 56H372V88H515V259H490v92h-94l-98-44h96V177H278M109 201v28h105v-28M53 169l-25 22L146 297l129 10 29-130M266 108h107V49h-48v7M303 108v53h44v-53m25-20v90m0-22h143m-103 0v79h103m-121 19h96m-64 2v86m0-40h64M367 309v29M283 107V78h79v28M372 120h-16v34h16M395 250h24m56-74v59M57 146l-27 15 9 20M97 36h123M135 211v18m53-18v18"/>
  <path d="M78 71 21 125v70l123 107 131 12M381 181v113h-86M141 238h42m-42 7h42m-42 7h42M438 238v12m10-12v12m10-12v12m10-12v12M342 62v32m6-32v32m6-32v32M405 309h14m-14 7h14m-14 7h14" stroke-width="1.6"/>
  <circle cx="285" cy="307" r="10"/><circle cx="166" cy="281" r="13"/>`,
  2:oval+`<path d="M248 68h118V35h144v244h-98V155H269M282 94h129v61m-46-60v60m47-60h98m-89 11h75v157h-75zM421 126h75M111 204v26h100v-26M234 156l15 18M181 194v13M275 105h19v37h-20"/><path d="M423 283h60m-60 7h60m-60 7h60m-60 7h60" stroke-width="1.7"/>`,
  3:`<path d="M245 42h261v288H307v-91h-62zM245 142h261M350 42v100m51 0v-13h85v13M245 164h261m-261 75h261m-179-75v75m88-75v75m-108 19h199m-103 0v72M468 43v99"/><path d="M251 128h45m-45-7h45m-45-7h45m-45-7h45m-45-7h45M334 147v12m6-12v12m6-12v12m6-12v12" stroke-width="1.7"/>`,
  4:`<path d="M245 83h262v167H245zM376 83v137m-131 0h262m-92 0v30M254 96h107v18H254zM391 96h105v18H391z"/><path d="M255 224h40m-40 7h40m-40 7h40m-40 7h40m119-16h92" stroke-width="1.8"/>`,
  '-1':`<ellipse cx="193" cy="155" rx="184" ry="112"/><path d="M65 91h180v131H65zm180 16h95v96h-95M65 133H28v51h37M136 103h33v13h-33ZM90 166h49v35H90zm83 0h49v35h-49z"/><path d="M34 134v50m7-50v50m7-50v50m7-50v50M93 174h43m-43 9h43m-43 9h43m39-18h43m-43 9h43m-43 9h43M260 119h70m-70 70h70" stroke-width="1.8"/>`
}
const bounds={1:[0,0,534,367],2:[20,15,510,309],3:[180,20,390,328],4:[180,48,390,246],'-1':[-10,15,410,277]}
function drawing(floor,room){
  const scale=floor>=3?.77:1
  const marker=room&&room.floor===floor?`<g transform="translate(${room.x} ${room.y}) scale(${scale})">
    <g id="bearing"><path fill="#f6c977" opacity=".74" d="M0 0-32-55Q0-70 32-55Z"/></g>
    <circle r="26" fill="#f4bb62" opacity=".43"/><circle r="15" fill="#e5ac53" stroke="white" stroke-width="5"/>
  </g>`:''
  return `<svg viewBox="${bounds[floor].join(' ')}" aria-hidden="true">
    <g fill="rgba(255,242,217,.066)" color="#ffedcf" stroke="currentColor" stroke-width="${3.2*scale}" stroke-linejoin="round">${plans[floor]}</g>${marker}</svg>`
}
export function miniMap(room){
  document.getElementById('mini').innerHTML=drawing(room.floor,room)
}
const num=v=>String(v).padStart(2,'0')
export function directory(container,room,view){
  container.innerHTML=`<div class="tabs">
    <button data-view="rooms">${icon('grid')} All rooms</button>
    <button data-view="plan">${icon('map')} Floor plan</button>
    </div><div id="choices"></div>`
  const choices=container.querySelector('#choices')
  const rows=(group,map)=>group.map(r=>`
    <button class="room-row${room===r?' active':''}" data-room="${r.id}" ${room===r?'aria-current="location"':''}>
      ${map?'<span class="num">'+num(r.index+1)+'</span>':'<img src="./assets/views/'+r.id+'.webp" alt="" loading="lazy">'}
      <span>${r.name}<small lang="ja">${r.jp}</small></span>
      <b>${room===r?icon('check'):r.level}</b>
    </button>`).join('')
  function showFloor(floor){
    const group=rooms.filter(r=>r.floor===floor)
    const [x,y,w,h]=bounds[floor]
    choices.innerHTML=`<div class="floors">${[-1,1,2,3,4].map(n=>`<button data-level="${n}" aria-pressed="${n===floor}" class="${n===floor?'selected':''}">${n<0?'B1':n+'F'}</button>`).join('')}</div>
    <div class="full-plan">${drawing(floor)}
      ${group.map(r=>`<button aria-label="${r.name}" title="${r.name}" class="${r===room?'selected':''}" data-room="${r.id}"
        style="left:${100*(r.x-x)/w}%;top:${100*(r.y-y)/h}%">${num(r.index+1)}</button>`).join('')}
    </div>
    <p class="note">${[1,2].includes(floor)?'Based on the parish guide. Some locations are approximate.':'Imagined layout. Room positions are approximate.'}</p>${rows(group,true)}`
    for(const btn of choices.querySelectorAll('[data-level]'))btn.onclick=()=>showFloor(+btn.dataset.level)
  }
  function tab(which){
    for(const btn of container.querySelectorAll('[data-view]')){
      const active=btn.dataset.view===which
      btn.classList.toggle('selected',active)
      btn.setAttribute('aria-pressed',active)
      btn.onclick=()=>tab(btn.dataset.view)
    }
    if(which==='plan')return showFloor(room.floor)
    choices.innerHTML=`<label class="search">${icon('search')}<input type="search" placeholder="Find a room" aria-label="Find a room"></label><div id="matches">${rows(rooms,false)}</div>`
    const field=choices.querySelector('input')
    field.oninput=()=>{
      const q=field.value.toLowerCase().trim()
      const found=rooms.filter(r=>(r.name+' '+r.jp+' '+r.level).toLowerCase().includes(q))
      choices.querySelector('#matches').innerHTML=rows(found,false)||'<p class="note">No matching rooms. Try a different name or floor.</p>'
    }
  }
  tab(view)
}
