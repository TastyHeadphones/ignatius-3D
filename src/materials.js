import * as T from '../vendor/three.module.min.js'

// A deterministic grain keeps textures stable while moving between viewpoints.
export function random(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296)
}
function paint(w,h,draw) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  const ctx=canvas.getContext('2d')
  draw(ctx,random(w+h))
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tex
}
function grain(c,r,amount) {
  const {width:w,height:h}=c.canvas, im=c.getImageData(0,0,w,h)
  for(let i=0;i<im.data.length;i+=4){
    const v=(r()+r()-1)*amount
    for(let j=0;j<3;j++) im.data[i+j]+=v
  }
  c.putImageData(im,0,0)
}
function radial(c,x,y,r,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  stops.forEach(([s,color])=>g.addColorStop(s,color))
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
export async function loadTextures(){
  const images=await Promise.all(['statue','altar','nave','outside','garden','organ','lotus'].map(async name=>{
    const pic=new Image()
    pic.src='./assets/'+name+'.webp'
    await pic.decode()
    return pic
  }))
  const [figure,front]=images
  const m={}
  m.plain=paint(2,2,c=>{c.fillStyle='white';c.fillRect(0,0,2,2)})
  m.glow=m.plain
  m.brick=paint(1024,512,(c,r)=>{
    // The irregular grey brick faces are sampled from the wall below the figure.
    c.fillStyle='#837668';c.fillRect(0,0,1024,512)
    for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
      const x=i*64+32*(j%2), y=j*16
      c.filter='saturate(0.21) brightness('+(1.24+r()*.22)+')'
      c.drawImage(figure,20+r()*300,306+r()*89,16,7,x,y,63,15)
      c.filter='none'
      c.fillStyle='rgba(40,29,20,'+(r()<.055?.37:.12)+')'
      c.fillRect(x,y,63,1.6)
      if(r()<.06)c.fillRect(x,y+1,62,5)
    }
    grain(c,r,32)
  })
  m.statue=paint(382,425,c=>{
    c.filter='brightness(1.22)'
    const shape=new Path2D('M182 97 Q176 82 181 74 Q196 62 198 83 L195 97 L210 104 L219 121 L224 143 L239 165 L250 186 L246 188 L228 168 L207 135 L204 151 L210 198 L208 248 L201 254 L210 269 L198 267 L190 255 L181 268 L171 269 L179 254 L172 248 L171 189 L175 147 L172 134 L166 151 L152 167 L139 187 L134 184 L143 164 L155 143 L164 112 Z')
    c.shadowOffsetY=6;c.shadowOffsetX=4;c.shadowColor='#281400cc';c.shadowBlur=11
    c.fill(shape)
    c.clip(shape)
    c.drawImage(figure,0,0)
  })
  for(let i=0;i<2;i++) m['glass'+i]=paint(96,1024,c=>{
    // Rectify each slender window so that the strips keep their detail at eye level.
    for(let y=0;y<1024;y++){
      const t=y/1024
      c.drawImage(front,i?332+t*14:72-t*12,88+303*t,13,1,0,y,96,1)
    }
  })
  m.glass4=paint(96,1024,c=>{
    for(let y=0;y<1024;y++){
      const t=y/1024
      c.drawImage(images[6],112-t*6,276+199*t,14,1,0,y,96,1)
    }
  })
  m.wood=paint(1024,512,(c,r)=>{
    c.fillStyle='#edd4b1';c.fillRect(0,0,1024,512)
    for(let i=0;i<4200;i++){
      const h=r()*512, a=r()*7,b=r()*7
      c.beginPath();c.moveTo(0,h)
      c.bezierCurveTo(300,h+a,680,h-b,1024,h)
      c.strokeStyle='rgba(91,35,9,'+r()*.16+')';c.lineWidth=.2+r()*1.4;c.stroke()
    }
    grain(c,r,13)
  })
  m.stone=paint(1024,1024,(c,r)=>{
    c.fillStyle='#777573';c.fillRect(0,0,1024,1024)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const l=80+r()*10
      c.fillStyle='hsl(33 5% '+l+'%)';c.fillRect(i*128,j*128,126.6,126.6)
      c.fillStyle='#f8f3ee';c.fillRect(i*128,j*128,126,.8)
    }
    for(let j=0;j<700;j++)radial(c,r()*1024,r()*1024,r()*70+5,[[0,r()<.5?'#50473c22':'#ffffff40'],[1,'transparent']])
    grain(c,r,25)
  })
  m.plaster=paint(512,512,(c,r)=>{
    c.fillStyle='#eeeae3';c.fillRect(0,0,512,512)
    for(let i=0;i<580;i++){
      c.fillStyle='rgba(98,85,70,'+r()*.055+')';c.fillRect(512*r(),0,1.5*r(),512)
    }
    grain(c,r,32)
  })
  m.shade=paint(128,128,c=>radial(c,64,64,64,[[0,'#160e08ef'],[.5,'#150c0580'],[1,'#160e0800']]))
  m.flare=paint(128,128,c=>radial(c,64,64,64,[[0,'#fff6d4c0'],[.25,'#ffe6b547'],[1,'#ffcc8000']]))
  m.rose=paint(512,512,(c,r)=>{
    c.translate(256,256)
    const colors=['#e3f9ff','#3474ab','#0e426d','#509bb2','#ffe7ac','#fff8dd','#ed954d','#b13644']
    for(let j=0;j<8;j++){
      const n=12+Math.floor(j/2)*12
      for(let i=0;i<n;i++){
        c.beginPath()
        c.arc(0,0,(j+1)*32+.5,0,Math.PI*2/n)
        c.arc(0,0,j*32,Math.PI*2/n,0,true)
        c.closePath()
        c.fillStyle=colors[(Math.floor(r()*3)+Math.floor(Math.sin(6.28*i/n*6)+1.2)*2+j)%8]
        c.fill();c.strokeStyle='#372b26';c.lineWidth=3.5;c.stroke()
        c.rotate(2*Math.PI/n)
      }
    }
    c.globalCompositeOperation='destination-in'
    c.beginPath();c.arc(0,0,256,0,Math.PI*2);c.fill()
    grain(c,r,60)
  })
  m.linen=paint(256,256,(c,r)=>{
    c.fillStyle='#f5f1e8';c.fillRect(0,0,256,256)
    for(let j=0;j<256;j+=4){
      c.fillStyle='rgba(110,99,86,.045)';c.fillRect(0,j,256,1)
    }
    grain(c,r,8)
  })
  for(let i=2;i<4;i++)m['glass'+i]=paint(96,1024,c=>{
    for(let y=0;y<1024;y++){
      const t=y/1024
      if(i===2)c.drawImage(images[2],113+t*1.5,131+184*t,14,1,0,y,96,1)
      else c.drawImage(images[5],976+t*3,251+620*t,43,1,0,y,96,1)
    }
  })
  m.leaves=paint(512,512,(c,r)=>{
    for(let i=0;i<1000;i++){
      const a=r()*Math.PI*2,d=r()*221,x=241+Math.sin(a)*d,y=235+Math.cos(a)*d
      c.save();c.beginPath();c.arc(x,y,4+r()*22,0,Math.PI*2);c.clip()
      c.drawImage(images[4],590,0,480,330,0,0,512,512)
      c.restore()
    }
  })
  m.lattice=paint(256,256,(c,r)=>{
    const grad=c.createLinearGradient(0,0,0,256)
    grad.addColorStop(0,'#c1d3df');grad.addColorStop(.62,'#edf1e8');grad.addColorStop(1,'#fff5d7')
    c.fillStyle=grad;c.fillRect(0,0,256,256)
    c.strokeStyle='#696358';c.lineWidth=2.6
    for(let i=-4;i<8;i++){
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+s*256,256);c.stroke()
      }
    }
    grain(c,r,24)
  })
  m.water=paint(512,512,(c,r)=>{
    c.drawImage(images[4],0,0,512,512)
    c.fillStyle='#8ab2bf9e';c.fillRect(0,0,512,512)
    for(let i=0;i<1400;i++){
      c.fillStyle=r()>.5?'#fffbd44f':'#2137383b'
      c.fillRect(r()*512,r()*512,r()*52+4,1)
    }
    grain(c,r,15)
  })
  for(let j=0;j<4;j++)m['saint'+j]=paint(256,512,(c,r)=>{
    c.fillStyle='#664528';c.fillRect(0,0,256,512)
    c.drawImage(m['glass'+j].image,0,0,256,512)
    c.fillStyle='#fff3e59a';c.fillRect(12,12,232,488)
    c.save();c.translate(128,256);c.rotate(Math.PI/4)
    c.fillStyle='#271622';c.fillRect(-89,-89,178,178)
    c.drawImage(m.rose.image,-81,-81,162,162)
    c.restore()
    for(const y of [111,399])c.fillRect(0,y,256,5)
    grain(c,r,41)
  })
  ;['portrait','front','nave','outside','garden','organ'].forEach((name,i)=>{
    const im=images[i]
    m[name]=paint(im.width,im.height,c=>c.drawImage(im,0,0))
  })
  return m
}

// All batches use the same shader. Values are art-directed in display RGB.
// Local diffuse bounce, skylight and indirect shadows vary with world position.
const vertexShader=`
attribute vec3 tint;
varying vec3 P,N,C;
varying vec2 U;
void main(){
  P=position; N=normal; U=uv; C=tint;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragmentShader=`
uniform sampler2D surface;
uniform vec4 room;
uniform float kind;
varying vec3 P,N,C;
varying vec2 U;
float sq(float v){return v*v;}
float pool(vec2 d){return exp(-dot(d,d));}
void main(){
  vec4 s=texture2D(surface,U);
  vec3 n=normalize(N);
  vec3 v=normalize(cameraPosition-P);
  vec3 base=C*s.rgb;
  vec3 col=base;
  float alpha=s.a;
  float y=P.y;
  bool nave=room.w==1.;
  bool outside=room.w==2.;
  vec2 coord=P.xz/room.xy;
  float edge=nave?length(coord):max(abs(coord.x),abs(coord.y));
  vec3 sun=vec3(1.,.82,.57);
  if(kind==1.){
    col=pow(base,vec3(1.25))*1.3+.015;
  }else if(kind==2.){
    float d=length(coord);
    col=base*vec3(1.155,1.147,1.145)*(1.01-.19*d-.19*pow(d,6.));
    col=mix(col,vec3(.52,.73,.93),smoothstep(.53,.735,d)*.65);
  }else if(kind==3.){
    col=base;
  }else{
    float top=max(0.,n.y);
    float facing=.52+.33*n.y-.17*n.x+.09*n.z;
    float contact=smoothstep(0.,.55,y);
    vec3 lit=vec3(.41+.46*facing)+vec3(.02,.015,.01);
    float reflection=0.;
    if(nave){
      float a=atan(coord.x,-coord.y);
      float h=y/room.z;
      float bay=.5+.5*cos(a*12.);
      float lobe=exp(-sq((h-.61)*2.8))*(.26+.18*bay);
      float altar=pool((P.xz-vec2(0.,-8.))/vec2(7.,6.));
      float bright=pool((P.xz-vec2(0.,-2.))/vec2(10.,13.));
      float rim=smoothstep(.78,.98,edge);
      lit+=vec3(1.,.94,.83)*(.15+bright*.24+altar*.16+lobe*rim+.12*top);
      lit*=1.-rim*(.37*smoothstep(.83+.09*bay,1.,h)+.12*(1.-bay));
      lit+=sun*(.13*max(0.,-n.x)+.2*pool(vec2(P.x/4.,(y-6.)/5.))*rim);
      lit+=vec3(.13,.12,.11)*smoothstep(.85,1.2,h);
      float bands=pow(max(cos(P.z*1.3+P.x*.66+y*.8),0.),3.);
      float beam=pool((P.xz-vec2(6.,3.))/vec2(7.,7.))*bands;
      lit+=sun*.24*beam;
      if(y<1.1){
        float radius=length(vec2(P.x, P.z+6.4));
        float benches=smoothstep(4.5,5.6,radius)*(1.-smoothstep(15.,16.7,radius))*smoothstep(.64,1.52,abs(P.x))*smoothstep(-8.,-5.9,P.z);
        lit*=1.-.37*benches*(1.-smoothstep(.05,.88,y));
        reflection+=.12*(1.-benches)*bright;
      }
    }else if(outside){
      lit=vec3(.64+.51*facing)+sun*.18*max(dot(n,normalize(vec3(-.5,.85,.4))),0.);
    }else{
      float f=y/room.z;
      lit+=vec3(1.,.94,.78)*(.17+.14*(1.-edge)+.12*top);
      lit*=1.-.19*smoothstep(.89,1.,edge)*(1.-smoothstep(.0,.45,f)+smoothstep(.78,1.,f));
      lit+=sun*(.21*pool(vec2(P.x/3.,(P.z+room.y)/2.8))+.082*(coord.x+1.));
      float stripes=smoothstep(.35,.5,cos((P.z+P.x*.58+.5*y)*2.45));
      lit+=sun*stripes*.155*smoothstep(-.3,.82,coord.x);
    }
    lit*=1.-.19*(1.-contact)*(1.-top);
    if(kind==7. && nave){
      float b=atan(coord.x,-coord.y)*12.;
      float sep=.5-.5*cos(b);
      float wash=exp(-sq((y-6.8)*.19));
      lit*=.76+.16*wash+.14*cos(b);
      lit+=sun*(.30*wash*max(0.,cos(b))+.36*exp(-sq((y-6.)/2.8)-sq(P.x/3.9)));
      lit*=1.-.53*smoothstep(8.8+.9*cos(b),11.6,y);
      lit+=vec3(.31,.25,.2)*pow(sep,7.);
    }
    if(nave) {
      float benchLevel=1.-smoothstep(.6,1.3,y);
      float light=pool((P.xz-vec2(0.,-6.4))/vec2(3.,3.));
      lit*=.91-.09*smoothstep(.8,1.,edge)-.16*benchLevel*(1.-light);
      float windowBeam=pool(vec2((P.x-7.)/7.,(P.z-1.)/8.))*smoothstep(.20,.8,cos(P.z*1.83-P.x*.92+y*1.6));
      lit+=vec3(1.,.86,.55)*windowBeam*.81;
      if(y<1.55&&kind==0.)lit*=.87;
      if(kind==4.)lit*=.67+.29*top+.14*smoothstep(.75,.91,y);
    }
    col=base*lit;
    if(nave&&kind==5.) {
      float f=exp(-sq(P.x/1.58)-sq((P.z-3.)/11.));
      col+=vec3(.135,.113,.082)*top*f*(.75+.25*cos(P.z*3.12));
    }
    if(kind==8.)col=base*vec3(1.12,1.04,.97);
    if(nave&&kind==7.&&P.z< -13.9) {
      // Recessed cross on the curved altar wall.
      vec2 q=vec2(abs(P.x),P.y);
      float side=abs(q.x-.72);
      float limb=abs(abs(q.y-7.22)-.74);
      float cut=min(abs(abs(q.y-6.27)-3.76),side);
      bool center=q.x<.78 && abs(q.y-6.27)<3.8;
      bool arm=q.x<3.54 && abs(q.y-7.22)<.79;
      float line=1.;
      if(center&&!arm)line=min(line,cut);
      if(arm&&!center)line=min(line,min(limb,abs(q.x-3.5)));
      col*=.72+.28*smoothstep(.003,.055,line);
    }
    float spec=pow(max(dot(reflect(-v,n),normalize(vec3(-.24,1.,-.37))),0.),18.);
    if(kind==4.){
      col+=vec3(1.,.89,.73)*(.21*spec+.106*top+.04*(1.-abs(dot(n,v))));
    }else if(kind==5.){
      col+=vec3(1.,.92,.84)*(.081*spec+top*reflection*.45);
    }else if(kind==6.){
      col+=vec3(1.,.91,.67)*(.22+.18*cos(n.x*11.+n.z*3.)+.12*spec);
    }
    col+=vec3(.99,.86,.67)*.018;
    col=mix(col,vec3(1.,.88,.71),min(length(P-cameraPosition)*.002,.09));
  }
  gl_FragColor=vec4(col,alpha);
}`
export function material(surface,key,room){
  const kinds={glow:1,sky:2,shade:3,flare:3,wood:4,stone:5,metal:6,brick:7,statue:8}
  const transparent=['shade','flare','statue'].includes(key)
  return new T.ShaderMaterial({
    uniforms:{surface:{value:surface},room:{value:new T.Vector4(...room)},kind:{value:kinds[key]||0}},
    vertexShader,fragmentShader,side:T.DoubleSide,transparent,depthWrite:!transparent,
    blending:key==='flare'?T.AdditiveBlending:T.NormalBlending
  })
}
