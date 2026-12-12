import {along,tau,sin,cos} from './geometry.js'

export function furnish(g){
  const {box,beam,plane,cylinder,block,shade,rng}=g
  const oak=0xb16939, walnut=0x714329, gold=0xbe8c42
  function cross(x,y,z,h,c=0x86512e){
    box(x,y,z,.062*h,h,.037*h,c,'wood')
    box(x,y+.16*h,z,.58*h,.064*h,.045*h,c,'wood')
  }
  function door(x,z,a=0,w=2.35){
    const piece=(dx,y,dz,b,h,d,c,k)=>box(...along(x,0,z,a,dx,y,dz),b,h,d,c,k,a)
    piece(0,1.39,0,w+.2,2.78,.13,0x422f25)
    for(const s of [-1,1]){
      piece(s*w/4,1.32,.075,w/2-.026,2.64,.07,oak,'wood')
      piece(s*w/4,1.62,.12,w/2-.26,1.61,.02,0x422e25)
      piece(s*w/4,1.62,.135,w/2-.315,1.56,.025,0x9d7957,'plaster')
      piece(s*.112,1.15,.19,.035,.53,.06,gold,'metal')
    }
  }
  function candle(x,y,z,h=.41){
    cylinder(x,y+.028,z,.081,.056,gold,'metal',12)
    cylinder(x,y+h/2,z,.042,h,0xffeed1,'plain',12)
    cylinder(x,y+h+.047,z,.019,.093,0xffedb6,'plain',8,.001)
    plane(x,y+h+.05,z+.025,.43,.44,'flare')
  }
  function altar(x,z,y=0,w=2.9){
    shade(x,z,w*1.7,2.8,0,y+.012)
    box(x,y+.44,z,w*.52,.88,.83,0xd7c5a7,'plaster')
    box(x,y+.89,z,w,.18,1.12,0xf9ebd2,'plaster')
    box(x,y+1,z,w+.06,.094,1.16,0xfffcef)
    box(x,y+.88,z+.58,w+.05,.29,.022,0xfffbee)
    for(const s of [-1,1])candle(x+w*.4*s,y+1.05,z,.27)
    box(x,y+1.08,z,.47,.058,.34,0x872813)
    box(x,y+1.11,z,.44,.018,.32,0xffe3b6)
    block(x,z,w,1.2)
  }
  function lectern(x,z,a=0){
    shade(x,z,1.5,1.3)
    box(x,.06,z,.81,.12,.58,walnut,'wood',a)
    box(x,.62,z,.64,1.16,.42,oak,'wood',a)
    box(x,1.22,z,.78,.094,.58,0xd69756,'wood',a)
    beam([x-.18,1.24,z],[x-.18,1.57,z-.13],.018,.018,0x251e19)
    beam([x-.18,1.57,z-.13],[x-.13,1.6,z-.32],.038,.038,0x1b1917)
    block(x,z,.8,.6,a)
  }
  function chair(x,z,a=0,c=oak){
    const b=(dx,y,dz,w,h,d,col)=>box(...along(x,0,z,a,dx,y,dz),w,h,d,col,'wood',a)
    shade(x,z,.91,.92,a)
    for(const i of [-1,1])for(const j of [-1,1]){
      b(i*.22,j>0?.44:.22,j*.19,.044,j>0?.88:.44,.045,c)
    }
    b(0,.459,0,.5,.077,.48,c)
    b(0,.765,.2,.48,.22,.052,c)
  }
  function table(x,z,w,d,c=oak){
    shade(x,z,w*1.55,d*1.95)
    for(const i of [-1,1])for(const j of [-1,1])box(x+i*(w*.5-.1),.35,z+j*(d*.5-.1),.075,.7,.075,walnut,'wood')
    box(x,.737,z,w,.085,d,c,'wood')
    block(x,z,w,d)
  }
  function shelf(x,z,a,w=2,books=true){
    const b=(dx,y,dz,width,h,d,c,k='wood')=>box(...along(x,0,z,a,dx,y,dz),width,h,d,c,k,a)
    b(0,1.27,0,w,2.54,.15,0x59351f)
    for(const s of [-1,1])b((w/2-.03)*s,1.27,.13,.06,2.54,.39,oak)
    for(let j=0;j<7;j++){
      b(0,.1+j*.387,.11,w,.045,.42,oak)
      if(books&&j<6)for(let t=.07;t<w-.14;){
        const wid=.053+rng()*.055,h=.203+rng()*.135
        const color=[0xb88e56,0x344742,0x824332,0xf0d999,0x414c62,0x5c3327,0xe0b777][Math.floor(7*rng())]
        b(t-w/2+wid/2,.128+j*.387+h/2,.168,wid,h,.22+rng()*.07,color,'plain')
        t+=wid+.009
      }
    }
    block(x,z,w,.59,a)
  }
  function plant(x,z,y=0,h=1){
    shade(x,z,h,h,0,y+.013)
    cylinder(x,y+.19*h,z,.153*h,.38*h,0xb78c65,'plaster',12,.221*h)
    for(let i=0;i<24;i++){
      const a=rng()*tau,t=(.58+rng()*.56)*h,d=(.18+rng()*.32)*h
      const f=(b,v,r)=>along(x,y,z,a,h*b,v,r)
      const p=f(0,.33*h,0),q=f(-.056,t,d*.69),r=f(0,t-.061*h,d),s=f(.055,t,d*.68)
      g.quad('plain',i%2?0x596539:0x73854b,p,q,r,s)
    }
  }
  function frame(x,y,z,a,key,w=1.4,h=1.1){
    box(x,y,z,w+.2,h+.2,.065,walnut,'wood',a)
    box(...along(x,y,z,a,0,0,.04),w+.12,h+.12,.03,0xfff3d6,'plain',a)
    plane(...along(x,y,z,a,0,0,.06),w,h,key,0xffffff,a,'shade')
  }
  function pew(x,z,a,w,books=false,col=oak){
    const b=(u,y,v,W,H,D,c,k='wood')=>box(...along(x,0,z,a,u,y,v),W,H,D,c,k,a)
    shade(x,z,w*1.53,1.26,a)
    b(0,.462,0,w,.08,.47,col)
    b(0,.70,.203,w,.43,.071,col)
    b(0,.924,.204,w+.025,.041,.108,0xe2a769)
    b(0,.146,.338,w-.12,.05,.16,0x64402d)
    for(const j of [-1,1]){
      b(j*(w*.5-.041),.457,0,.082,.914,.53,col)
      b(j*(w*.5-.041),.927,0,.083,.029,.54,0xe2a466)
      b(j*(w*.5-.041),.04,0,.094,.08,.55,walnut)
    }
    if(books){
      b(0,.587,.285,w-.16,.052,.15,0x764127)
      for(let k=0;k<Math.floor(w/.58);k++){
        const q=-w/2+.32+k*.58
        const cover=k%3===1?0x402e25:0x252d2c
        b(q,.706,.276,.201,.177,.067,cover,'plain')
        b(q,.793,.276,.176,.01,.05,0xeee0bc,'plain')
        b(q,.731,.312,.072,.016,.005,0xcaaa6c,'plain')
      }
      b(0,.671,.348,w-.135,.084,.027,0x794122)
    }
    block(x,z,w,.52,a)
  }
  return {door,altar,candle,chair,table,lectern,shelf,plant,frame,pew,cross}
}
