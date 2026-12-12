import {along,tau,sin,cos} from './geometry.js'

export function furnish(g){
  const {box,beam,plane,cylinder,block,shade,rng}=g
  const oak=0xb16939, walnut=0x714329, gold=0xbe8c42
  // Extrude an eased timber section, including a slight rake on seat backs.
  function trim(x,y,z,w,h,d,c,a=0,bevel=.009,rake=0){
    const r=Math.min(bevel,h*.42,d*.42),H=h/2,D=d/2
    const path=[[-H,-D+r],[-H,D-r],[-H+r,D],[H-r,D],[H,D-r],[H,-D+r],[H-r,-D],[-H+r,-D]]
    const point=(s,[u,v])=>along(x,y,z,a,w*s*.5,u,v+u*rake)
    for(let i=0;i<8;i++){
      const p=path[i],q=path[(i+1)%8]
      const t=Math.hypot(p[0]-q[0],p[1]-q[1])
      g.quad('wood',c,point(-1,p),point(1,p),point(1,q),point(-1,q),w/2,t/2)
    }
    for(const s of [-1,1]){
      const edge=i=>point(s,path[s===1?i:7-i])
      for(let i=1;i<7;i+=2)g.quad('wood',c,edge(0),edge(i),edge(i+1),edge(i+2),d/2,h/2)
    }
  }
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
    cylinder(x,y+.064,z,.062,.033,gold,'metal',16,.045)
    cylinder(x,y+h+.028,z,.014,.063,0xffdf87,'glow',8,.001)
    plane(x,y+h+.05,z+.025,.43,.44,'flare')
  }
  function altar(x,z,y=0,w=2.9){
    shade(x,z,w*1.7,2.8,0,y+.012)
    box(x,y+.44,z,w*.50,.88,.79,0xdecaaa,'marble')
    box(x,y+.05,z,w*.53,.095,.835,0xc2ac8c,'marble')
    box(x,y+.745,z,w*.55,.12,.87,0xb39c77,'marble')
    box(x,y+.89,z,w,.18,1.12,0xf9ebd2,'marble')
    box(x,y+.995,z,w+.057,.067,1.16,0xf8f6e9,'linen')
    box(x,y+.902,z+.582,w+.053,.249,.017,0xf8f4e7,'linen')
    for(const v of [.798,.816])box(x,y+v,z+.592,w+.052,.007,.004,0xc5ac73)
    for(const s of [-1,0,1]){
      box(x+s*w*.34,y+.925,z+.594,.009,.094,.005,0xbda16a)
      box(x+s*w*.34,y+.942,z+.594,.063,.009,.005,0xbda16a)
    }
    for(const s of [-1,1])candle(x+w*.4*s,y+1.03,z,.33)
    box(x,y+1.059,z,.48,.061,.33,0x82251e)
    box(x,y+1.074,z,.45,.032,.338,0xf1d09c)
    box(x,y+1.1,z,.48,.015,.34,0x762718)
    box(x+.125,y+1.086,z+.191,.019,.003,.123,0xb83a19)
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
    trim(x,.454,z,.493,.055,.466,c,a)
    trim(...along(x,0,z,a,0,.779,.195),.484,.194,.041,c,a,.007,.126)
    for(const s of [-1,1])b(s*.22,.242,0,.024,.033,.383,c)
  }
  function table(x,z,w,d,c=oak){
    shade(x,z,w*1.55,d*1.95)
    for(const i of [-1,1])for(const j of [-1,1])box(x+i*(w*.5-.1),.35,z+j*(d*.5-.1),.075,.7,.075,walnut,'wood')
    trim(x,.747,z,w,.065,d,c,0,.008)
    for(const s of [-1,1])box(x,.645,z+s*(d/2-.1),w-.17,.13,.044,walnut,'wood')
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
  function plant(x,z,y=0,h=1,flowers=false){
    shade(x,z,h,h,0,y+.013)
    cylinder(x,y+.179*h,z,.147*h,.358*h,0xad7553,'plaster',24,.21*h)
    cylinder(x,y+.34*h,z,.221*h,.055*h,0xb47c50,'plaster',24)
    cylinder(x,y+.369*h,z,.198*h,.01*h,0x38231a,'plain',24)
    for(let i=0;i<32;i++){
      const a=rng()*tau,dist=(.16+rng()*.32)*h,rise=(.23+rng()*.54)*h
      const curve=(u,t,bend=0)=>along(x,y,z,a,u*h,.36*h+rise*(1.72*t-.92*t*t)+bend*h,dist*t)
      const col=[0x25462a,0x485331,0x627936,0x344f29,0x637444][i%5]
      for(let j=0;j<5;j++){
        const t=j/5,v=t+.2
        const width=t=>.048*sin(t*tau/2)
        for(const side of [-1,1]){
          const a=curve(0,t),b=curve(side*width(t),t,-width(t)*.39)
          const p=curve(0,v),q=curve(side*width(v),v,-width(v)*.39)
          if(j===0)g.quad('plain',col,p,q,a,a)
          else g.quad('plain',col,a,b,q,p)
        }
      }
    }
    if(flowers)for(let i=0;i<26;i++){
      const a=i*2.4,span=h*(.05+.28*rng())
      const cy=y+h*(1.21-rng()*.29)-span*.33,cx=x+span*sin(a),cz=z+span*cos(a)
      beam([x,y+.36*h,z],[cx,cy,cz],.005,.005,0x56683b)
      for(let j=0;j<6;j++){
        const angle=j*tau/6+i
        const point=(u,t)=>along(cx,cy,cz,angle,u*h,(t*.59+t*t*3.9)*h,t*h)
        g.quad('plain',j%2?0xfffbee:0xffe6c4,point(0,0),point(-.029,.047),point(0,.091),point(.029,.052))
      }
      cylinder(cx,cy+.024*h,cz,.014*h,.04*h,0xe2b556,'plain',6)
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
    trim(x,.457,z,w,.062,.455,col,a,.011)
    trim(...along(x,0,z,a,0,.701,.176),w-.064,.397,.046,col,a,.005,.133)
    trim(...along(x,0,z,a,0,.919,.206),w+.012,.052,.092,0xd09965,a,.012)
    b(0,.875,.223,w-.09,.014,.027,walnut)
    trim(...along(x,0,z,a,0,.145,.347),w-.14,.042,.151,0x664129,a)
    for(const s of [-1,1]){
      b(s*(w/2-.12),.098,.306,.047,.166,.142,walnut)
      b(s*(w/2-.12),.044,.342,.067,.048,.206,walnut)
    }
    for(const j of [-1,1]){
      b(j*(w*.5-.041),.437,.035,.073,.85,.441,col)
      b(j*(w*.5-.041),.853,0,.073,.107,.517,col)
      trim(...along(x,0,z,a,j*(w*.5-.041),.92,0),.084,.043,.542,0xc58953,a,.012)
      for(const u of [-.146,.203])b(j*(w*.5-.002),.842,u,.007,.019,.019,0x9b7044,'metal')
      b(j*(w*.5-.041),.04,0,.094,.08,.55,walnut)
    }
    if(books){
      b(0,.564,.262,w-.16,.038,.183,0x73432b)
      for(let k=0;k<Math.floor(w/.58);k++){
        const q=-w/2+.32+k*.58
        const cover=[0x243837,0x43352c,0x242733,0x3e2322][(k+Math.floor(w*5))%4]
        b(q,.699,.273,.181,.226,.053,cover,'plain')
        b(q,.808,.273,.168,.012,.042,0xeee0bc,'plain')
        b(q,.738,.301,.051,.004,.004,0xcaaa6c,'plain')
        b(q,.731,.301,.004,.05,.004,0xcaaa6c,'plain')
      }
      b(0,.653,.333,w-.135,.081,.029,0x8a5433)
    }
    block(x,z,w,.52,a)
  }
  return {door,altar,candle,chair,table,lectern,shelf,plant,frame,pew,cross}
}
