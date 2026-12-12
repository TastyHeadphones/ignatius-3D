import { build, tau, sin, cos } from './geometry.js'
import { furnish } from './objects.js'

// Looking across the courtyard from the main gate.
export function court(textures) {
  const g=build(textures,[13,15,12,2]),f=furnish(g)
  const {box,beam,plane,cylinder,block,mark,quad,shade,floor}=g
  const brick=0xa76a4b, granite=0xd7d2bc, bronze=0x62402c, glass=0x647784
  floor(0,0,0,130,130,'stone',0xaba398,0,5)
  for(const [x,z,w,d] of [[0,-21,51,13],[20,-4,15,51],[-1,19.9,52,10],[-28,-4,13,54]]){
    const h=z>0?9:13.65
    box(x,h/2,z,w,h,d,brick,'brick')
    for(let j=1;j<h;j+=3.6){
      box(x,j+.84,z,w+.15,1.95,d+.15,glass,'glazing')
      box(x,j+1.95,z,w+.48,.16,d+.48,granite)
      for(let i=-w/2;i<=w/2;i+=1.42)box(x+i,j+.84,z,.09,1.95,d+.2,bronze)
      for(let i=-d/2;i<=d/2;i+=1.45)box(x,j+.84,z+i,w+.2,1.95,.09,bronze)
    }
    box(x,h,z,w+.82,.24,d+.82,granite)
  }
  const wall=(a,y,r=1)=>[-20+r*14*sin(a),y,-8+r*15*cos(a)]
  for(let j=0;j<144;j++){
    const a=tau*j/144,b=tau*(j+1)/144
    quad('brick',brick,wall(a,0),wall(b,0),wall(b,13),wall(a,13),.176,7,'brick',j*.176)
    if(j%12===4)beam(wall(a,1,1.003),wall(a,11.79,1.003),.73,.58,0x302c29)
  }
  for(let j=0;j<16;j++){
    const a=j*tau/16,[x,,z]=wall(a,0)
    block(x,z,6.3,.64,a)
  }
  cylinder(-20,13,-8,15,.23,granite,'plain',96)
  cylinder(-20,13.7,-8,11.5,1.27,glass,'glazing',96)
  cylinder(-20,14.41,-8,11.74,.15,bronze,'plain',96)
  cylinder(15,13.83,1,7.5,3.74,0xeee6cd,'plaster',64)
  cylinder(15,15.8,1,7.67,.37,granite,'plain',64)
  cylinder(15,16.88,1,7.41,2.01,granite,'plaster',64,.3)
  f.cross(15,19,1,3.46)
  // Tapered bell tower and three bronze bells.
  const x=-7.91,z=6.38
  box(x,11,z,2.07,22,1.85,granite,'plaster')
  for(const s of [-1,1])box(x+s*.95,24.42,z,.21,5.23,1.85,granite,'plaster')
  for(let j=0;j<3;j++)cylinder(x,22.7+j*1.42,z,.671,.978,bronze,'metal',24,.37)
  cylinder(x,32.79,z,1.55,12.1,0xbab8af,'plaster',4,.097)
  f.cross(x,40,z,3.6,0x544d45)
  mark('bells',x,23.5,z,'feature')
  block(x,z,2.07,1.82)
  box(-8.5,3.36,-.79,6.38,.34,8.17,bronze,'metal')
  for(const q of [-3.75,2.34])cylinder(-5.87,1.67,q,.168,3.34,bronze,'metal')
  f.door(-7.6,-.71,tau/4,4.3)
  mark('vestibule',-6.52,1.71,-.71)
  block(-10.3,-.53,5.8,7.5)
  for(let j=0;j<23;j++)box(9.67,j*.092,6.1-j*.333,3.46,j*.184+.19,.341,granite,'stone')
  block(9.67,2.57,3.46,7.67)
  for(const s of [-1,1])beam([9.67+s*1.62,1,6.12],[9.67+s*1.62,5.19,-1.25],.065,.063,bronze)
  for(const s of [-1,1])for(let j=0;j<6;j++)cylinder(9.67+s*1.62,j*.369+.53,6.1-j*1.332,.032,.99,bronze,'metal',10)
  mark('mary',9.6,4.65,-1.3)
  for(const [x,to] of [[-3.24,'xavier'],[3.54,'office']]){
    f.door(x,-14.27)
    mark(to,x,1.76,-13.6)
  }
  for(const [x,to] of [[-1,'shop'],[8.13,'kibe']]){
    f.door(x,14.73,Math.PI)
    mark(to,x,1.7,14.04)
  }
  for(const [x,z] of [[5.2,-.38],[-.25,-8.26],[-11.3,10.27],[9,-8],[9,11.8]]){
    shade(x,z,10,8)
    box(x,.27,z,4.03,.55,4.02,0x9b9486,'plaster')
    floor(x,.56,z,3.87,3.89,'garden',0x606335)
    cylinder(x,2.91,z,.23,5.82,0x6c492f,'wood',12,.12)
    block(x,z,4.12,4.11)
    // Build branching crowns with small, overlapping sprays of leaves.
    const height=5.1+g.rng()*1.75
    for(let j=0;j<15;j++){
      const a=j*2.4,span=.55+g.rng()*1.85
      const y=height+.83-span*.66+g.rng()*.8
      const px=x+cos(a)*span,pz=z+sin(a)*span
      beam([x,y*.53,z],[px,y,pz],.087,.087,bronze,'wood')
      for(let k=0;k<9;k++){
        const b=k*2.4+j,r=g.rng()*.97
        const cx=px+cos(b)*r,cz=pz+sin(b)*r,cy=y+g.rng()*1.75-r*.63
        const col=cy>height+.46?0xfffcb7:cy>height-.21?0xc7d790:0x88966a
        if(k%3===0)beam([px,y,pz],[cx,cy,cz],.029,.029,bronze,'wood')
        plane(cx,cy,cz,1.48,1.31,'leaves',col,b)
        floor(cx,cy-.12,cz,1.53,1.42,'leaves',col,b)
      }
    }
    for(let j=0;j<16;j++){
      const a=tau*j/16
      plane(x+1.84*cos(a),.75,z+1.72*sin(a),1.76,.97,'leaves',0xa2bd74,a)
    }
  }
  f.door(-11.2,4.58,.56,1.82)
  mark('cryptEntry',-10.8,1.56,5.1)
  const world=g.finish()
  world.start=[.18,1.72,13.4,.035,.28]
  return world
}
