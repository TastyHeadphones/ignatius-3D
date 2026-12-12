import * as T from '../vendor/three.module.min.js'
import {lancet} from './glass.js'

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
  tex.anisotropy=8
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
  const maps={wood:'oak',brick:'clay',plaster:'lime',stone:'slate',marble:'travertine'}
  const names=['statue','altar','nave','outside','garden','organ','lotus']
  const paths=[...names,...Object.values(maps).map(file=>'surfaces/'+file)]
  const images=await Promise.all(paths.map(async name=>{
    const pic=new Image()
    pic.src='./assets/'+name+'.webp'
    await pic.decode()
    return pic
  }))
  const [figure,front]=images
  const m={}
  m.plain=paint(2,2,c=>{c.fillStyle='white';c.fillRect(0,0,2,2)})
  m.glow=m.plain
  m.glazing=m.plain
  for(const [i,key] of Object.keys(maps).entries()){
    const texture=new T.Texture(images[names.length+i])
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.anisotropy=8
    texture.needsUpdate=true
    m[key]=texture
  }
  m.statue=paint(382,425,c=>{
    c.filter='brightness(1.22)'
    const shape=new Path2D('M182 97 Q176 82 181 74 Q196 62 198 83 L195 97 L210 104 L219 121 L224 143 L239 165 L250 186 L246 188 L228 168 L207 135 L204 151 L210 198 L208 248 L201 254 L210 269 L198 267 L190 255 L181 268 L171 269 L179 254 L172 248 L171 189 L175 147 L172 134 L166 151 L152 167 L139 187 L134 184 L143 164 L155 143 L164 112 Z')
    c.shadowOffsetY=6;c.shadowOffsetX=4;c.shadowColor='#281400cc';c.shadowBlur=11
    c.fill(shape)
    c.clip(shape)
    c.drawImage(figure,0,0)
  })
  const windows=[
    [front,72,13,88,303,-12],[front,332,13,88,303,14],
    [images[2],113,14,131,184,1.5],[images[5],976,43,251,620,3],
    [images[6],112,14,276,199,-6]
  ]
  windows.forEach((source,i)=>{
    m['glass'+i]=paint(240,3072,(c,r)=>{lancet(c,r,...source,i);grain(c,r,23)})
  })
  m.shade=paint(128,128,c=>radial(c,64,64,64,[[0,'#160e08ef'],[.5,'#150c0580'],[1,'#160e0800']]))
  m.flare=paint(128,128,c=>radial(c,64,64,64,[[0,'#fff6d4c0'],[.25,'#ffe6b547'],[1,'#ffcc8000']]))
  m.rose=paint(1536,1536,(c,r)=>{
    c.scale(3,3)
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
    grain(c,r,33)
  })
  m.linen=paint(512,512,(c,r)=>{
    c.scale(2,2)
    c.fillStyle='#f5f1e8';c.fillRect(0,0,256,256)
    for(let j=0;j<256;j+=4){
      c.fillStyle='rgba(110,99,86,.045)';c.fillRect(0,j,256,1)
    }
    grain(c,r,8)
  })
  // Alpha-cut clusters of leaves, with the brighter young leaves at the tips.
  m.leaves=paint(512,512,(c,r)=>{
    c.translate(256,256)
    for(let k=0;k<39;k++){
      const angle=r()*Math.PI*2,radius=Math.sqrt(r())*182
      const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius
      for(let j=0;j<66;j++){
        const a=r()*Math.PI*2,s=Math.sqrt(r())*54
        c.fillStyle='hsl('+(68+r()*30)+' 39% '+(20+r()*28+s*.12-y*.056)+'%)'
        c.beginPath()
        c.ellipse(x+Math.cos(a)*s,y+Math.sin(a)*s,7+r()*15,4+r()*5,a+.35*r(),0,Math.PI*2)
        c.fill()
      }
    }
    grain(c,r,37)
  })
  m.lattice=paint(1024,1024,(c,r)=>{
    c.scale(4,4)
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
  m.water=paint(1024,1024,(c,r)=>{
    c.scale(2,2)
    c.drawImage(images[4],0,0,512,512)
    c.fillStyle='#8ab2bf9e';c.fillRect(0,0,512,512)
    for(let i=0;i<1400;i++){
      c.fillStyle=r()>.5?'#fffbd44f':'#2137383b'
      c.fillRect(r()*512,r()*512,r()*52+4,1)
    }
    grain(c,r,15)
  })
  for(let j=0;j<4;j++)m['saint'+j]=paint(768,1536,(c,r)=>{
    c.scale(3,3)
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
varying vec4 projected;
void main(){
  P=position; N=normal; U=uv; C=tint;
  projected=projectionMatrix*viewMatrix*vec4(P,1.);
  gl_Position=projected;
}`
const fragmentShader=`
uniform sampler2D surface;
uniform vec4 room;
uniform float kind;
varying vec3 P,N,C;
varying vec2 U;
varying vec4 projected;
uniform sampler2D lightMapDepth;
uniform vec4 sunProjection;
uniform vec2 shadowParams;
#if defined(REFLECTIVE) && __VERSION__ >= 300
uniform sampler2D floorView;
#endif
// Bias grows on grazing surfaces. The blocker distance widens the penumbra.
float shadowing(vec3 n){
  if(shadowParams.x<.1||P.y>shadowParams.x-.11)return 0.;
  vec2 uv=.5+.5*(P.xz-P.y*sunProjection.zw)*sunProjection.xy;
  if(any(greaterThan(abs(uv-.5),vec2(.496))))return 0.;
  float surfaceZ=1.-(P.y+.1)/shadowParams.x;
  float separation=(surfaceZ-texture2D(lightMapDepth,uv).r)*shadowParams.x;
  float radius=1.25+min(4.,max(separation,0.)*3.4);
  float bias=.018+.031*(1.-abs(n.y));
  float occ=0.;
  for(int j=0;j<12;j++){
    float t=float(j)+.5;
    vec2 off=vec2(cos(t*2.4),sin(t*2.4))*sqrt(t/12.)*shadowParams.y*radius;
    float z=texture2D(lightMapDepth,uv+off).r;
    occ+=smoothstep(bias,bias+.03,(surfaceZ-z)*shadowParams.x);
  }
  return occ/12.*(1.-smoothstep(.58,.95,P.y/shadowParams.x));
}
vec3 bump(vec3 n,float value,float amount){
  #if __VERSION__ >= 300
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec3 a=cross(dy,n),b=cross(n,dx);
  float den=dot(dx,a);
  vec3 slope=dFdx(value)*a+dFdy(value)*b;
  return normalize(n-clamp(amount*sign(den)*slope/max(abs(den),.0000001),-.28,.28));
  #else
  return n;
  #endif
}
float sq(float v){return v*v;}
float pool(vec2 d){return exp(-dot(d,d));}
void main(){
  vec4 s=texture2D(surface,U);
  vec3 n=normalize(N);
  if(kind==4.||kind==10.)n=bump(n,s.r,.0015);
  if(kind==7.)n=bump(n,s.r,.006);
  if(kind==5.||kind==9.||kind==11.)n=bump(n,s.r,.0028);
  if(kind==12.)n=bump(n,s.r,.016);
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
    col=pow(base,vec3(1.22))*1.36+.022;
  }else if(kind==13.){
    if(alpha<.46)discard;
    col=base*(.87+.42*smoothstep(4.,8.,P.y))+.037;
  }else if(kind==14.){
    vec3 reflected=reflect(-v,n);
    float sky=smoothstep(-.24,.46,reflected.y);
    col=mix(vec3(.12,.145,.15),vec3(.56,.68,.73),sky);
    col*=.89+.12*cos(1.21*P.x+P.z+.08);
    col+=.092*pow(1.-abs(dot(v,n)),2.);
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
    float shadow=shadowing(n);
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

      if(y<1.1){
        float radius=length(vec2(P.x, P.z+6.4));
        float benches=smoothstep(4.5,5.6,radius)*(1.-smoothstep(15.,16.7,radius))*smoothstep(.64,1.52,abs(P.x))*smoothstep(-8.,-5.9,P.z);
        lit*=1.-.37*benches*(1.-smoothstep(.05,.88,y));

      }
    }else if(outside){
      lit=vec3(.64+.51*facing)+sun*.18*max(dot(n,normalize(vec3(-.5,.85,.4))),0.);
    }else{
      float f=y/room.z;
      lit+=vec3(1.,.94,.78)*(.17+.14*(1.-edge)+.12*top);
      lit*=1.-.19*smoothstep(.89,1.,edge)*(1.-smoothstep(.0,.45,f)+smoothstep(.78,1.,f));
      lit+=sun*(.21*pool(vec2(P.x/3.,(P.z+room.y)/2.8))+.082*(coord.x+1.));
      // Right-hand windows light the floor and furniture through their mullions.
      float dist=room.x-P.x;
      float paneY=y+dist/1.37;
      float paneZ=P.z-.64*dist/1.37;
      float opening=smoothstep(.73,1.13,paneY)*(1.-smoothstep(3.1,3.49,paneY));
      opening*=1.-smoothstep(.59,.69,abs(paneZ/room.y+.16));
      float panes=smoothstep(.02,.068,abs(fract((paneZ/room.y+.815)*6./1.31+.5)-.5));
      lit*=vec3(.81,.845,.884);
      if(room.w==3.){
        float clerestory=smoothstep(3.55,4.35,paneY)*(1.-smoothstep(7.6,8.25,paneY));
        lit+=vec3(1.,.98,.94)*(.095+.231*clerestory);
      }else if(room.w==5.){
        lit+=sun*(.09+.17*pool(vec2(P.x/2.8,(P.z+room.y)/3.)));
        shadow*=.52;
      }else{
        if(room.w==4.)opening*=.72;
        lit+=sun*opening*(.115+.48*panes);
      }
      if(kind==10.)lit*=.80;
      if(kind==12.)lit*=.66;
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
      // Sunlight through the drum, with softer diffuse bounce in the aisles.
      vec2 roof=P.xz+vec2(.72,-.46)*(13.-y);
      float skylight=1.-smoothstep(.55,.78,length(roof/room.xy));
      float direct=pool((P.xz-vec2(-4.,1.))/vec2(7.,6.));
      lit+=vec3(1.,.87,.64)*(.28*skylight+.09*direct)*(.32+.68*top);
      lit*=1.-.11*(1.-smoothstep(.9,1.7,y));
      if(kind==4.)lit*=.71+.18*top+.14*smoothstep(.75,.91,y);
      if(kind==11.)lit*=.87;
      shadow*=1.-.69*smoothstep(.68,.95,edge);
      shadow*=.81;
    }
    col=base*lit;
    if(nave&&y<3.){
      // Coloured shafts across the pews, projected from the glass to the right.
      vec2 sunUV=vec2(P.z+.62*P.x,y+.51*P.x);
      float splash=pool(vec2((P.x-6.)/7.2,(P.z-3.)/5.8));
      float beam=exp(-sq((sunUV.x-7.)*1.18))+exp(-sq((sunUV.x-1.4)*1.39));
      vec3 tint=mix(vec3(.38,.63,1.),vec3(1.,.63,.23),.5+.5*cos(4.8*sunUV.y+sunUV.x));
      col+=tint*splash*beam*(.065+.20*top)*(1.-shadow)*(1.-smoothstep(1.,2.95,y));
    }
    if(nave&&kind==11.){
      float f=exp(-sq(P.x/1.46)-sq((P.z-2.)/12.));
      col+=vec3(.075,.065,.045)*f;
    }
    if(kind==8.)col=base*vec3(1.12,1.04,.97);
    if(kind==9.)col*=.88;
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
    float spec=pow(max(dot(reflect(-v,n),normalize(vec3(-.24,1.,-.37))),0.),24.);
    float fresnel=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
    if(kind==4.){
      col+=vec3(1.,.87,.65)*(.135*spec+.05*top+.095*fresnel);
    }else if(kind==5.||kind==9.){
      col+=vec3(1.,.92,.84)*(.065*spec+.046*fresnel);
    }else if(kind==6.){
      float highlight=sin(reflect(-v,n).x*8.+n.z*3.);
      col+=vec3(1.,.93,.79)*(.073+.35*pow(abs(highlight),7.)+.1*spec+.15*fresnel);
    }
    col*=1.-vec3(.42,.37,.31)*shadow;
    #if defined(REFLECTIVE) && __VERSION__ >= 300
      vec2 uv=vec2(.5+.5*projected.x/projected.w,.5-.5*projected.y/projected.w);
      float wet=kind==12.?1.:0.;
      vec2 warp=(n.xz*.011+vec2(.004,-.005)*(s.r-.79));
      vec3 reflected=texture2D(floorView,uv+warp*(1.+6.*wet),3.4-1.8*wet).rgb;
      float polish=(kind==10.?.095:.125)+.22*fresnel+.44*wet;
      col=mix(col,reflected,polish);
      col+=vec3(.085,.068,.048)*spec;
    #endif
    // Roll highlights gently into white, keeping texture on cloth and plaster.
    vec3 high=max(col-.76,vec3(0.));
    col=min(col,vec3(.76))+.245*(1.-exp(-high/.245));
    col+=vec3(.99,.86,.67)*.012;
    col=mix(col,vec3(1.,.91,.77),min(length(P-cameraPosition)*.00145,.07));
  }
  gl_FragColor=vec4(col,alpha);
}`
export function material(surface,key,room){
  const kinds={glow:1,sky:2,shade:3,flare:3,wood:4,stone:5,metal:6,brick:7,statue:8,marble:9,parquet:10,paving:11,water:12,leaves:13,glazing:14}
  const transparent=['shade','flare','statue'].includes(key)
  return new T.ShaderMaterial({
    defines:kinds[key]>=10&&kinds[key]<=12?{REFLECTIVE:1}:{},
    uniforms:{
      surface:{value:surface},room:{value:new T.Vector4(...room)},kind:{value:kinds[key]||0},
      lightMapDepth:{value:null},sunProjection:{value:new T.Vector4()},shadowParams:{value:new T.Vector2()},
      floorView:{value:null}
    },
    vertexShader,fragmentShader,side:T.DoubleSide,transparent,depthWrite:!transparent,
    blending:key==='flare'?T.AdditiveBlending:T.NormalBlending
  })
}
