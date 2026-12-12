import {build,along,tau,sin,cos} from './geometry.js'
import {furnish} from './objects.js'

const pi=Math.PI
const sizes={
  mary:[7.1,10.5,8.2], xavier:[5.3,7.25,6.7], crypt:[5.7,6,3.75],
  cryptEntry:[3.5,5.9,5.3], columbarium:[5.15,7.2,3.55], vestibule:[8.5,4.6,4.4],
  reconciliation:[2.4,2.95,3.2], sacristy:[4,4.6,3.55], office:[5.3,4.4,3.45],
  library:[5.45,7.2,3.95], shop:[4.85,5.8,3.6], joseph:[8.6,9.6,5.1],
  teresa:[6.6,6.8,4.05], kibe:[5.7,7.65,4.6], arrupe:[7.4,9,4.4],
  meeting:[5.3,6,3.55], study:[4.1,4.7,3.55], class303:[4.9,6.1,3.55],
  class304:[3.45,5.2,3.35],class305:[5,5.3,3.6],room307:[5.4,5.65,3.8],
  room309:[4.75,4.6,3.5],choir:[5.6,5.6,3.85],room404:[4.8,5.7,3.6]
}
const exits={
  mary:'court',xavier:'office',crypt:'cryptEntry',cryptEntry:'court',columbarium:'crypt',
  vestibule:'court',reconciliation:'sanctuary',sacristy:'sanctuary',office:'court',
  library:'office',shop:'court',joseph:'office',teresa:'office',kibe:'court',
  arrupe:'office',meeting:'library',study:'arrupe',class303:'kibe',class304:'kibe',
  class305:'kibe',room307:'kibe',room309:'kibe',choir:'kibe',room404:'kibe'
}
const sides={
  mary:'library',xavier:'sanctuary',crypt:'columbarium',office:'joseph',
  joseph:'teresa',teresa:'joseph',library:'mary',shop:'kibe',kibe:'class303',
  arrupe:'study',study:'arrupe',meeting:'organ',class303:'class304',class304:'class305',
  class305:'room307',room307:'room309',room309:'choir',choir:'room404',room404:'arrupe'
}
export function interior(textures,id){
  const [w,d,h]=sizes[id]
  const oak=0xbc7944, dark=0x6b432c, brass=0xc29755, ivory=0xfff8e5
  const isCrypt=['crypt','columbarium','cryptEntry'].includes(id)
  const church=['vestibule','mary','xavier','reconciliation','sacristy'].includes(id)
  const wall=id==='xavier'?0xb07749:isCrypt?0xc9ae8c:id==='mary'?0xfaf4e2:0xe7dfcc
  const light=id==='mary'?3:id==='xavier'?4:church||isCrypt?5:0
  const g=build(textures,[w,d,h,light]),f=furnish(g)
  const {box,plane,cylinder,quad,beam,mark,block,floor,shade}=g
  const {door,altar,candle,chair,table,lectern,shelf,plant,frame,pew,cross}=f
  const woodFloor=(!church||id==='xavier') && !isCrypt
  let start=[0,1.61,d-.86,0,h>5?.095:-.054]
  function portal(link,x,z,a=0,width=2.2){
    door(x,z,a,width)
    mark(link,...along(x,1.56,z,a,0,0,.32))
  }
  function downlight(x,y,z){
    cylinder(x,y-.035,z,.156,.076,dark)
    cylinder(x,y-.077,z,.124,.015,0xffe9bd,'glow')
    plane(x,y-.105,z,.96,.96,'flare')
  }
  function book(x,z,y=.8,a=0){
    box(x,y,z,.235,.04,.3,0x733028,'wood',a)
    box(x,y+.02,z,.213,.034,.28,0xfcf3d9,'plain',a)
    box(x,y+.045,z,.235,.014,.3,0x3d5949,'plain',a)
  }
  function windowWall(s){
    const a=-s*pi/2
    const width=d*1.31,H=Math.min(2.35,h*.62)
    plane(s*(w-.05),1.01+H/2,-d*.16,width,H,'garden',0xfffbef,a,'glow')
    for(let j=0;j<=6;j++){
      const z=width*(j/6-.5)-d*.16
      box(s*(w-.12),1.01+H/2,z,.22,H+.16,.065,dark,'wood')
    }
    for(const y of [.97,1.05+H*.74,1.04+H])box(s*(w-.13),y,-d*.16,.28,.075,width+.12,oak,'wood')
    box(s*(w-.24),.93,-d*.16,.5,.08,width+.29,oak,'wood')
  }
  function screen(x,z,width,height,n){
    box(x,height/2,z,width+.2,height+.2,.18,dark,'wood')
    box(x,height/2,z+.11,width,height,.08,0xb28f64,'plaster')
    for(let i=0;i<=n;i++)box(x+width*(i/n-.5),height/2,z+.19,.045,height,.095,oak,'wood')
  }
  function circle(x,z,r,n,arc=pi){
    for(let k=0;k<n;k++){
      const t=((k+.5)/n-.5)*arc
      chair(x+r*sin(t),z+r*cos(t),t)
    }
  }
  function desks(x,z,n,len=2.2){
    table(x,z,len,.71)
    for(let i=0;i<n;i++){
      const u=x+len*((i+.5)/n-.5)
      chair(u,z+.69)
      if(i%2===0)book(u,z,.795,.22)
    }
  }
  function board(x=0,color=0x34534a){
    box(x,1.83,-d+.09,3.85,1.54,.12,dark,'wood')
    box(x,1.83,-d+.17,3.73,1.43,.07,color)
    box(x,1.09,-d+.25,3.85,.072,.17,oak,'wood')
    for(let i=0;i<5;i++)box(x+i*.14,1.15,-d+.26,.104,.024,.05,ivory)
  }
  function stained(x,y,z,a,b,t,i){
    box(x,y,z,b+.17,t+.17,.14,dark,'wood',a)
    plane(...along(x,y,z,a,0,0,.08),b,t,'saint'+i%4,ivory,a,'glow')
  }
  if(woodFloor){
    for(let j=0;j<Math.ceil(d*2/.195);j++){
      const z=-d+(j+.5)*.195
      for(let x=-w;x<w;){
        const len=Math.min(w-x,x===-w?.5+((j*1.357)%1.5):1.92)
        floor(x+len/2,0,z,len-.002,.193,'wood',[0xc59a70,0xb6885c,0xbc9367,0xb58b60][(j+Math.floor(x+w))%4],0,1.93)
        x+=len
      }
    }
    floor(0,-.015,0,w*2,d*2,'plain',dark)
  }else floor(0,0,0,w*2,d*2,'stone',0xcac0ad,0,4)
  for(const s of [-1,1]){
    const texture=id==='vestibule'?'brick':'plaster'
    box(0,h/2,s*(d+.105),w*2+.3,h,.21,wall,texture)
    box(s*(w+.105),h/2,0,.21,h,d*2,wall,texture)
    box(0,.1,s*d,w*2,.2,.062,dark,'wood')
    box(s*w,.1,0,.062,.2,d*2,dark,'wood')
    if(id!=='mary') {
      box(0,h-.15,s*d,w*2,.3,.22,0xb6a58c,'plaster')
      box(s*w,h-.15,0,.22,.3,d*2,0xb6a58c,'plaster')
    }
  }
  box(0,h+.07,0,w*2,.14,d*2,0xeee4ce,'plaster')
  portal(exits[id],0,d-.09,pi,w<3?1.4:2.13)
  if(sides[id])portal(sides[id],-w+.07,d*.69,pi/2,1.9)
  if(id!=='mary'){
    const span=Math.ceil(d*.51)
    for(let j=-span+1;j<span;j++){
      const z=d*j/span
      for(let k=-1;k<=1;k++)downlight(w*k*.685,h,z)
      if(!isCrypt&&id!=='xavier')box(0,h-.084,z+.64,w*2,.165,.1,0xab8968,'wood')
    }
  }
  if(!isCrypt&&!church)windowWall(1)

  if(id==='library')portal('meeting',w-.07,d*.703,-pi/2,1.82)
  if(id==='mary'){
    // Polygonal drum, clerestory and shallow ribbed roof.
    const N=16
    for(let j=0;j<N;j++){
      const a=tau*j/N
      const base=[w*.965*sin(a),0,-d*.968*cos(a)]
      const b=-Math.atan2(d*sin(a),w*cos(a))
      const L=2*Math.hypot(w*cos(a),d*sin(a))*Math.tan(pi/N)
      const at=(u,y,v)=>along(...base,b,u,y,v)
      const p=at(-L/2,h-.1,0),q=at(L/2,h-.1,0)
      quad('plaster',j%2?0xe5dfca:0xe0d9c4,p,q,[0,h,0],[0,h,0])
      beam(p,[0,h-.09,0],.069,.064,0x8d7e66)
      plane(...at(0,5.82,.01),L+.12,4.3,'lattice',ivory,b,'glow')
      box(...at(0,3.64,.12),L+.29,.37,.53,0xe0ddce,'plaster',b)
      box(...at(0,h-.22,.12),L+.24,.22,.23,oak,'wood',b)
      for(let k=-2;k<2;k++)box(...at(k*L/4,5.82,.083),.054,4.2,.074,dark,'wood',b)
      if(j%2){
        cylinder(...at(0,4.9,.39),.16,.61,brass,'metal')
        cylinder(...at(0,4.64,.39),.144,.22,0xffdf8c,'glow')
        downlight(...at(0,4.57,.39))
      }
    }
    plane(0,5.75,-d*.965+.68,3.77,3.77,'rose',0xffffff,0,'shade')
    mark('glass',1.9,5.43,-d*.94,'feature')
    cross(0,2.37,-d+.48,1.85)
    altar(0,-7.09)
    lectern(-3,-6.5)
    for(const s of [-1,1]){
      plant(s*3.55,-7.8,0,1.41,true)
      for(let j=0;j<10;j++)for(let i=0;i<8;i++)chair(s*(1.57+i*.62),-3.84+j*1.051,0,0xa95f33)
    }
    start=[0,1.79,8.1,0,.069]
  }else if(id==='xavier'){
    cross(-.63,3.48,-d+.15,1.78,0x573323)
    altar(-.78,-4.97,0,2.45)
    lectern(-3.75,-4.4)
    for(let j=0;j<7;j++)for(let i=0;i<5;i++)for(const s of [-1,1])chair(-.5+s*(.95+i*.613),-2.49+j*1.11,0,0x82442b)
    plane(2.18,1.23,-d+.06,5.97,2.46,'garden',ivory,0,'glow')
    for(let i=0;i<12;i++)box(-.75+i*.514,1.26,-d+.11,.03,2.52,.06,dark,'wood')
    plane(w-.05,1.52,-2.45,9.65,3.04,'garden',ivory,-pi/2,'glow')
    for(let j=0;j<20;j++)box(w-.12,1.52,2.36-j*.504,.17,3.07,.033,dark,'wood')
    floor(4.48,.09,-2.43,1.6,9.57,'water')
    box(3.65,.09,-2.43,.085,.18,9.6,0x534139,'stone')
    block(4.48,-2.43,1.6,9.57)
    cylinder(4.33,.215,-3.4,.221,.31,0x383427,'metal',36,.63)
    cylinder(4.33,.379,-3.4,.616,.02,0xb8ccd2)
    mark('pool',4.18,.71,-3.3,'feature')
    start=[-.5,1.56,5.52,.041,.064]
  }else if(id==='crypt'){
    box(0,2.61,-d+.156,6.12,1.95,.29,dark,'wood')
    for(let j=0;j<6;j++)stained((j-2.5)*.974,2.61,-d+.34,0,.904,1.76,j)
    for(let j=0;j<3;j++)for(const s of [-1,1])stained(s*(w-.17),2.24,j*1.28-2,-s*pi/2,.84,1.96,j+1)
    altar(0,-3.74)
    box(0,.46,-3.23,1.57,.83,.12,0xdcc7a5,'plaster')
    cross(0,.5,-3.13,.59,brass)
    lectern(-2.58,-3.44)
    for(const s of [-1,1]){
      cylinder(s*4,1.86,-4.13,.48,3.72,0xd9c49d,'plaster')
      plant(s*3.45,-3.15,0,1.17,true)
      for(let j=0;j<5;j++)for(let i=0;i<5;i++)chair(s*(1.18+i*.72),-1.54+j*1.05)
    }
  }else if(id==='cryptEntry'){
    for(let j=0;j<7;j++)stained(-w+.13,1.87+j*.265,3.66-j*1.22,pi/2,.96,2.06,j)
    for(let j=0;j<12;j++)box(1.51,j*.115,-.66-j*.373,3.95,j*.23+.22,.39,0xe1d9c9,'stone')
    for(const x of [-.39,3.21])beam([x,1,-.51],[x,3.78,-5.02],.09,.09,oak,'wood')
    cylinder(-1.9,.57,-1.4,.26,1.14,ivory,'plaster',24,.44)
    cylinder(-1.9,1.02,-1.4,.34,.24,0xa59472,'metal',24,.73)
    mark('crypt',1.34,2.82,-3.36)
    block(1.51,-2.8,3.96,4.85)
    start=[-1,1.58,d-1,-.14,.13]
  }else if(id==='columbarium'){
    for(const s of [-1,1]){
      for(let j=0;j<14;j++)for(let k=0;k<5;k++){
        box(s*(w-.3),.54+k*.553,j*.674-5,.48,.535,.658,0x756353,'plaster')
        box(s*(w-.56),.58+k*.553,j*.674-5,.055,.102,.264,brass,'metal')
      }
      for(let j=0;j<2;j++)pew(s*2.01,j*2.6,0,2.72)
    }
    cross(0,2.21,-d+.16,1.69)
    table(0,-5,4,.94,dark)
    for(let j=-5;j<=5;j++)candle(j*.315,.782,-5,.18)
  }else if(id==='reconciliation'){
    screen(0,-1.41,.92,2.13,18)
    cross(0,1.76,-1.115,.53)
    chair(-.99,-.93,-.39);chair(.99,-.93,.39)
    frame(1.11,1.67,-d+.1,0,'portrait',.61,.68)
    plant(-1.81,-1.94)
  }else if(id==='sacristy'){
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)door(s*(w-.13),-3.3+1.8*j,-s*pi/2,1.73)
      frame(s*2.14,1.88,-d+.13,0,s===1?'front':'portrait',1.09,1.46)
    }
    cross(0,2.15,-d+.12,1.45)
    table(0,-1.54,4.11,1.46)
    box(-.67,.82,-1.54,1.88,.075,1.19,0xf8f3e9)
    box(-.67,.87,-1.54,.37,.03,1.26,0x85263b)
    for(let j=0;j<4;j++)candle(.76+j*.24,.78,-1.43)
  }else if(id==='vestibule'){
    portal('sanctuary',0,-d+.12,0,3.98)
    portal('cryptEntry',-w+.12,0,pi/2)
    portal('office',w-.12,0,-pi/2)
    cross(0,3.43,-d+.12,.95)
    for(const s of [-1,1]){
      frame(s*5.8,1.98,-d+.12,0,s>0?'nave':'outside',2.63,1.97)
      plant(s*2.83,-d+.83,0,1.64)
      pew(s*5.86,-d+1.25,pi,3.23)
    }
  }else if(id==='shop'||id==='library'){
    for(let j=-2;j<=2;j++)shelf(j*1.83,-d+.15,0,1.79)
    for(let j=-2;j<2;j++)shelf(-w+.15,j*2,pi/2,1.97)
    if(id==='shop'){
      for(const s of [-1,1]){
        table(s*2.21,-1.2,1.74,3.65)
        for(let j=0;j<4;j++)for(let i=0;i<3;i++)book(s*2.21+(i-1)*.46,-2.32+j*.76)
        for(let j=0;j<3;j++)cross(s*(1.52+j*.64),1.21,-2.8,.84)
      }
    }else{
      for(const s of [-1,1])for(const z of [-3,1.45]){
        desks(s*2.55,z,3,2.86)
        for(let i=-1;i<=1;i++)chair(s*2.55+i*.94,z-.77,pi)
        cylinder(s*2.55,.809,z,.131,.052,brass,'metal',22,.086)
        cylinder(s*2.55,1.03,z,.017,.51,brass,'metal')
        cylinder(s*2.55,1.26,z,.237,.23,0x30574b,'plain',24,.13)
        plane(s*2.55,1.124,z+.07,.65,.62,'flare')
      }
    }
  }else if(id==='office'){
    for(let j=-1;j<2;j++)shelf(j*1.98,-d+.31,0,1.93)
    plant(-4,-2.7,0,1.46)
    frame(3.87,1.96,-d+.12,0,'outside',1.85,1.39)
    box(0,.51,-1.25,6.11,1.02,1.1,oak,'wood')
    box(0,1.068,-1.25,6.26,.12,1.19,0xdcd5b9,'plaster')
    block(0,-1.25,6.26,1.19)
    for(const x of [-1.91,1.91]){
      chair(x,-2.57,pi)
      box(x,1.36,-1.44,.065,.61,.1,dark)
      box(x,1.71,-1.44,1.046,.627,.086,0x42403d)
      book(x+.34,-.89,1.161)
    }
    portal('xavier',-w+.07,-1.29,pi/2)
  }else if(id==='joseph'||id==='arrupe'){
    const stage=id==='joseph'
    cross(0,3.12,-d+.18,1.54)
    if(stage){
      box(0,.18,-d+1.56,w*1.75,.36,3.07,oak,'wood')
      block(0,-d+1.56,w*1.75,3.07)
      for(const s of [-1,1])screen(s*5.6,-d+.13,3.83,4.41,25)
    }else{
      box(0,h-.14,0,w*2,.19,.27,0x76746d)
      for(let j=0;j<7;j++)box(-w+.15+j*.128,h/2,0,.112,h-.11,.91,0x867a62,'plaster',.26)
    }
    lectern(-2.88,-d+3.85,.2)
    for(let j=0;j<8;j++)for(let i=0;i<7;i++)for(const s of [-1,1])chair(s*(1.31+i*.68),-3.82+j*1.21)
    for(const s of [-1,1])plant(s*5.7,-d+4,0,1.62)
  }else if(id==='teresa'||id==='kibe'){
    if(id==='kibe')portal('shop',0,-d+.11)
    else cross(0,2.4,-d+.13,1.5)
    for(const s of [-1,1]){
      frame(s*3.34,2,-d+.17,0,s===1?'outside':'organ',2.43,1.81)
      plant(s*4.98,-d+1,0,1.63)
      for(let j=-1;j<=1;j++){
        const x=s*2.64,z=j*3.5-.41
        if(id==='teresa'){
          table(x,z,2,.92)
          for(const k of [-1,1])for(const q of [-1,1])chair(x+.56*k,z+.85*q,q===1?0:pi)
        }else{
          cylinder(x,.746,z,.861,.112,oak,'wood',40)
          cylinder(x,.369,z,.093,.738,dark,'metal')
          circle(x,z,1.32,5,tau);block(x,z,1.77,1.77)
        }
        plant(x,z,.807,.36)
      }
    }
  }else if(id==='choir'){
    box(0,.72,-d+.87,2.39,1.44,.62,0x2b211a,'wood')
    box(0,.847,-d+1.28,2.39,.16,.41,0x211914,'wood')
    for(let j=0;j<52;j++){
      const x=(j-25.5)*.042
      box(x,.951,-d+1.35,.04,.039,.26,ivory)
      if(![2,6].includes(j%7))box(x+.019,.985,-d+1.306,.025,.037,.158,0x2a251e)
    }
    block(0,-d+1.11,2.39,1.06)
    frame(0,2.54,-d+.15,0,'organ',2.14,1.61)
    for(let j=0;j<3;j++)circle(0,-2.78,3.39+j*1.124,10+2*j,1.95)
    lectern(0,-1.06)
  }else if(id==='room307'||id==='study'){
    frame(0,1.97,-d+.12,0,id==='study'?'nave':'outside',2.58,1.94)
    const r=id==='study'?2.28:3.06
    circle(0,-.41,r,id==='study'?9:14,tau)
    if(id==='study')table(0,-.41,2.16,1)
    else plant(0,-.41,0,1.21)
    for(const s of [-1,1])shelf(s*(w-1.19),-d+.25,0,1.66)
  }else if(id==='class304'){
    frame(0,1.98,-d+.12,0,'front',1.12,1.48)
    table(0,-.79,1.46,4.85)
    for(let j=-2;j<=2;j++)for(const s of [-1,1]){
      chair(s*1.24,j*.91-.79,s*pi/2)
      book(s*.37,j*.91-.76,.794,s*pi/2)
    }
  }else if(id==='room404'){
    cross(0,2.12,-d+.11,1.43)
    for(const s of [-1,1]){
      table(s*2.13,0,.8,4.5)
      for(let j=-2;j<=2;j++)chair(s*2.95,j*.86,s*pi/2)
    }
    desks(0,1.87,4,3.41)
    lectern(0,-3.26)
  }else{
    board(0,id==='meeting'?0xfafaf4:0x354e48)
    plant(-w+1,-d+1,0,1.45)
    if(id==='class305'){
      table(0,-.58,2.25,1.51)
      for(let i=0;i<4;i++)book(i*.416-.67,-.39)
      circle(0,-.58,2.59,9,pi*1.41)
      shelf(3.55,-d+.18,0)
    }else{
      const single=id==='room309'
      const n=id==='meeting'?3:single?1:2
      for(let j=0;j<(single?3:4);j++)for(const s of [-1,1])desks(s*(single?1.5:2.1),j*1.57-d*.49,n,n*.897)
      lectern(-1.41,-d+1.32)
    }
  }
  const world=g.finish()
  world.start=start
  return world
}
