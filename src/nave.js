import { build, tau, sin, cos, along } from './geometry.js'
import { furnish } from './objects.js'

const width = 19.6, depth = 14.6, height = 11.4
const step = tau / 12
const ring = (a, y, r=1) => [sin(a)*width*r, y, -cos(a)*depth*r]
const mid = (p,q) => p.map((v,i)=>(v+q[i])/2)

// Each pair of ribs starts at the central hub and curves toward a column.
// Between their tips the translucent inner roof gives way to folded soffits.
function lotus({quad,beam,cylinder,plane}){
  const roof = (a,r) => ring(a,14.65-1.96*r*r,r)
  const rib = (p,q,w=.081) => {
    beam(p,q,w,.119,0x736450,'plain')
    beam([p[0],p[1]-.065,p[2]],[q[0],q[1]-.065,q[2]],w*.64,.022,0xd5c4a3,'plain')
  }
  const arc = (a,s,t) => {
    const r=.774*sin(t*1.33)
    return roof(a+s*(1-t)*1.31,r)
  }
  for(let j=0; j<12; j++){
    const a=(j+.5)*step
    for(const s of [-1,1]){
      for(let i=0; i<36; i++) rib(arc(a,s,i/36),arc(a,s,(i+1)/36))
    }
    const outer=ring(a,height-.1,.957), tip=arc(a,1,1)
    const edge = ring(a+step/2,height+.37,1.015)
    const inner = roof(a+step/2,.662)
    for(const s of [-1,1]){
      const b=a+(s===1?0:step), col=ring(b,height-.1,.957)
      const peak=arc(b,1,1)
      const panel = (c,p,q,r)=>quad('plaster',c,p,q,r,r,3,3)
      panel(s===1?0xb3a591:0xc4baa7,col,edge,inner)
      panel(s===1?0xddd9cd:0xcdd0cd,col,inner,peak)
      beam(col,peak,.046,.043,0xb1a994)
      rib(peak,inner,.10)
      const light=mid(mid(col,edge),inner)
      cylinder(light[0],light[1]-.052,light[2],.125,.15,0x534739)
      cylinder(light[0],light[1]-.139,light[2],.084,.014,0xffe3a8,'glow')
      plane(light[0],light[1]-.16,light[2],.91,.91,'flare')
    }
    for(let i=0;i<12;i++){
      const A=a+i*step/12,B=A+step/12
      for(let k=0;k<8;k++){
        const p=roof(A,k*.1),q=roof(B,k*.1),r=roof(B,(k+1)*.1),s=roof(A,(k+1)*.1)
        for(const point of [p,q,r,s])point[1]+=.12
        quad('linen',0xfff9e9,p,q,r,s,1,1,'sky')
      }
      if(i%3===0)beam(roof(A,.61),roof(A,.75),.033,.039,0x98876c)
      for(let k=0;k<2;k++){
        const t=.61+k*.071
        beam(roof(A,t),roof(B,t),.029,.03,0xbbac92)
      }
    }
    for(const s of [-1,1]){
      const p=mid(tip,outer)
      cylinder(p[0]+s*.16,p[1]-.12,p[2],.06,.14,0xffedc1,'glow')
    }
  }
  cylinder(0,14.52,0,.31,.22,0xae8c50,'metal')
  cylinder(0,14.39,0,.155,.06,0xffffef,'glow')
}

function perimeter(g,f){
  const {quad,box,plane,cylinder,beam,shade,mark}=g
  let distance=0
  for(let k=0;k<12;k++){
    const angle=(k+.5)*step
    // The glass sits beyond a deep concrete reveal, beside each pier.
    const s=k<6?1:-1
    const t=angle+s*.064
    for(let i=0;i<24;i++){
      const a=angle+step*i/24,b=a+step/24
      const p=ring(a,0),q=ring(b,0)
      const len=Math.hypot(q[0]-p[0],q[2]-p[2])
      // Maintain continuous courses across all 288 facets of the wall.
      quad('brick',0xb6b1a8,q,p,ring(a,height+.62),ring(b,height+.62),len/4.5,5.3,'brick',-(distance+len)/4.5)
      distance+=len
      quad('plain',0x39291d,ring(b,0,.996),ring(a,0,.996),ring(a,.16,.996),ring(b,.16,.996))
      quad('plain',0x534b41,ring(b,height-.3,.975),ring(a,height-.3,.975),ring(a,height+.1,.975),ring(b,height+.1,.975))
    }
    const phi=-Math.atan2(sin(angle)*depth,cos(angle)*width)
    const x=ring(angle,0,.954)[0],z=ring(angle,0,.954)[2]
    for(const dir of [-1,1]){
      box(...along(x,height/2,z,phi,dir*.24,0,0),.57,height+.08,.7,0xaba69d,'plaster',phi+dir*.54)
      box(...along(x,height/2,z,phi,dir*.41,0,.215),.039,height,.042,0x897d6e,'plain',phi)
    }
    shade(x,z,3.5,2.7,phi)
    const a=-Math.atan2(sin(t)*depth,cos(t)*width)
    const at=(u,y,v)=>along(...ring(t,0,.985),a,u,y,v)
    const w=.84
    box(...at(0,5.8,0),w+.16,11.6,.24,0x251d15,'plain',a)
    plane(...at(0,5.76,.13),w,11.32,'glass'+[4,2,1,3,1,4,3,0,4,2,4,0][k],0xffffff,a,'glow')
    for(const dir of [-1,1])box(...at(dir*(w/2+.032),5.74,.13),.065,11.46,.24,0x514438,'plain',a)
    for(let j=1;j<9;j++)box(...at(0,j*1.26,.141),w,.023,.028,0x423b2e,'plain',a)
    if(k!==0&&k!==11&&k!==5&&k!==6) {
      const b=angle+step*.5
      const p=ring(b,0,.978)
      if([1,3,4,6,8,10].includes(k)) {
        f.door(p[0],p[2],-b,1.79)
        mark(({1:'reconciliation',3:'office',4:'vestibule',6:'vestibule',8:'cryptEntry',10:'sacristy'})[k],...ring(b,1.5,.9))
      }else{
        for(let i=-2;i<=2;i++){
          const [x,,z]=ring(b+i*.041,0,.932)
          f.chair(x,z,-b+Math.PI)
        }
      }
    }
  }
  f.door(0,depth-.22,Math.PI,3.5)
  mark('vestibule',0,1.58,depth-.64)
  // The wall relief is projected onto a shallow recess.
  plane(0,5.93,-depth+.24,8.48,9.44,'statue',0xffffff)
  mark('altar',2.72,6.61,-depth+.25,'feature')
  mark('windows',...ring(-step*1.5-.064,4.45,.962),'feature')
  mark('light',...ring(.43,13.68,.45),'feature')
  f.altar(0,-6.4,.105,3.44)
  shade(0,-6.4,9.5,9.5)
  cylinder(0,.05,-6.4,3.33,.10,0xc9b79a,'marble',96)
  cylinder(0,.105,-6.4,3.19,.01,0xeee0c9,'marble',96)
  cylinder(0,.113,-6.4,2.87,.008,0xdac7a9,'marble',96)
  f.lectern(-4.62,-7.27,.19)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)f.chair(s*(5.37+i*.73),-11.3+i*.32,-s*.3)
    for(let j=0;j<3;j++){
      const x=2.45*s+j*.26
      cylinder(x,.53,-10.1,.029,1.06,0xb99258,'metal')
      cylinder(x,.06,-10.1,.161,.12,0xd1ab66,'metal')
      f.candle(x,1.06,-10.1,.38+j*.16)
    }
    f.plant(s*3.76,-10.2,0,1.21,true)
  }
  box(4.54,1,-11.2,.84,2,.71,0xe2dac4,'marble')
  box(4.54,1.59,-10.83,.57,.55,.04,0xb79246,'metal')
  beam([0,1.135,-6.73],[0,1.59,-6.33],.016,.016,0x302822)
  mark('front',0,.04,1.94,'walk')
}

function gallery(g){
  const {quad,box,cylinder,beam,mark}=g
  for(let i=5;i<72;i++){
    const a=step*(2.5+i/12),b=a+step/12
    if(a>step*5.38&&a<step*6.62) continue
    const p=(a,y)=>ring(a,y,.81)
    if(i===5||i===34||i===50||i===71){
      const t=i===5||i===50?a:b
      quad('plaster',0xb1a999,p(t,3.69),ring(t,3.69),ring(t,4.7),p(t,4.7))
      beam(p(t,5.23),ring(t,5.23),.071,.072,0xd4a262,'wood')
    }
    quad('plaster',0xb1a999,p(a,3.69),p(b,3.69),p(b,4.7),p(a,4.7))
    for(const y of [3.69,4.7])quad('wood',0x99633d,p(a,y),p(b,y),ring(b,y),ring(a,y),1,2)
    for(const y of [4.71,5.23])beam(p(a,y),p(b,y),.068,.064,0xd4a262,'wood')
    beam(p(a,4.71),p(a,5.23),.036,.03,0x704525,'wood')
  }
  const a=-2.12
  const local=(u,y,w)=>along(...ring(-a,0,.928),a,u,y,w)
  const base=(u,y,w,b,h,d,c)=>box(...local(u,y,w),b,h,d,c,'wood',a)
  base(0,6.94,0,9,4.6,1.7,0x633c23)
  for(let k=-2;k<=2;k++){
    const x=k*1.72
    const top=10.8-.39*Math.abs(k)
    base(x,(top+4.7)/2,0,1.73,top-4.7,1.68,0x966138)
    base(x,6,.87,1.71,2.58,.2,0xc1874e)
    base(x,top,.13,1.79,.14,2,0xc79051)
    for(let i=-4;i<=4;i++){
      const h=top-6.5-Math.abs(i)*.208
      const [x0,,z0]=local(x+i*.183,0,1.01)
      cylinder(x0,6.33+h/2,z0,.088,h,0xc6c5b9,'metal',12)
      cylinder(x0,6.33,z0,.014,.49,0xb1ad92,'metal',12,.082)
    }
  }
  mark('organ',...local(0,6,1.8))
  mark('sanctuary',0,1,-6.4)
}

export function nave(textures,organ){
  const g=build(textures,[width,depth,height,1]),f=furnish(g)
  g.floor(0,0,0,41,31,'stone',0x65696c,0,4.7)
  lotus(g)
  perimeter(g,f)
  gallery(g)
  // Six sectors separated by radial aisles, all centered on the altar.
  for(let row=0;row<11;row++){
    const r=5.5+row*1.052
    for(let k=0;k<3;k++){
      const min=k*.569+(k===0?1.18:.71)/r,max=(k+1)*.569-.71/r
      const count=Math.max(1,Math.round((max-min)*r/1.9)), angle=(max-min)/count
      for(let i=0;i<count;i++){
        const t=min+(i+.5)*angle
        for(const s of [-1,1]) f.pew(s*sin(t)*r,cos(t)*r-6.4,s*t,2*r*Math.tan(angle/2)-.028,true,0x96592f)
      }
    }
  }
  const world=g.finish()
  world.markers=world.markers.filter(m=>organ?m.id==='sanctuary':m.id!=='sanctuary')
  world.start=organ?[10.55,6.28,10.12,-.57,-.12]:[0,2.38,13.12,0,.176]
  world.gallery=organ
  world.oval=true
  return world
}
