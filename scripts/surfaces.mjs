// Generate seamless, linear luminance maps offline. The renderer derives relief
// from these same samples. Only the WebPs are downloaded on a visit.
import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {random} from '../src/materials.js'

const rand=random(87443)
const tau=2*Math.PI
const cloud=Float32Array.from({length:1024*1024},()=>rand()*2-1)
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
const clamp=t=>Math.max(0,Math.min(1,t))
const noise=(x,y,w,h=w)=>{
  const u=x*w,v=y*h
  const ix=Math.floor(u),iy=Math.floor(v),a=smooth(u-ix),b=smooth(v-iy)
  const i=ix&(w-1),j=(ix+1)&(w-1),k=(iy&(h-1))*1024,l=((iy+1)&(h-1))*1024
  return mix(mix(cloud[k+i],cloud[k+j],a),mix(cloud[l+i],cloud[l+j],a),b)
}
const fbm=(x,y,n,layers)=>{
  let sum=0,amp=.57
  for(let i=0;i<layers;i++){
    sum+=noise(x,y,n)*amp
    n*=2
    amp*=.57
  }
  return sum
}
function grain(){return rand()+rand()+rand()-1.5}
function vein(d,spread){return Math.exp(-Math.abs(d)*spread)}
function make(name,width,height,sample){
  const pixels=new Uint8ClampedArray(width*height)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++)
    pixels[j*width+i]=sample(i/width,j/height,i,j)
  const output='assets/surfaces/'+name+'.webp'
  execFileSync('magick',['-size',width+'x'+height,'-depth','8','gray:-','-strip','-quality','90',output],{input:pixels})
  console.log(output)
}
mkdirSync('assets/surfaces',{recursive:true})

const knots=Array.from({length:11},()=>[rand(),rand(),rand()*.025+.008])
make('oak',2048,1024,(x,y)=>{
  let warp=.019*noise(x,y,4)+.007*noise(x,y,8,16)+.001*noise(x,y,32,64)
  let burl=0
  for(const [u,v,r] of knots){
    const dx=x-u-Math.round(x-u),dy=y-v-Math.round(y-v)
    if(Math.abs(dx)>r*5||Math.abs(dy)>r*5)continue
    const radius=Math.hypot(dx*.67,dy)/r
    warp+=dy*1.36*Math.exp(-radius*radius*.35)
    burl+=42*vein(radius-.64,5)+38*Math.exp(-radius*radius*3)
  }
  const t=y+warp
  const rings=t*53+noise(x,t,2,32)*.6+noise(x,t,8,64)*.13+noise(x,t,32,256)*.035
  const growth=Math.pow(.5+.5*Math.sin(tau*rings),6)
  const fibers=noise(x,t,32,1024)
  const pore=Math.max(0,noise(x,t,256,512)-.63)
  return 217+13*noise(x,t,4,16)+16*noise(x,t,8,128)+18*fibers-23*growth-burl-112*pore+grain()*7
})

make('slate',2048,2048,(x,y,i,j)=>{
  const X=Math.floor(i/256),Y=Math.floor(j/256),seed=cloud[X+Y*53]
  const a=x+.021*fbm(x,y,8,6),b=y+.044*fbm(x+.33,y,4,7)
  const bed=fbm(a,b,8,7)
  const quartz=vein(noise(a,b,16)+.11*noise(x,y,256),36)
  const speckle=grain()
  const dist=Math.min(i%256,255-i%256,j%256,255-j%256)
  if(dist<1.5)return 101+grain()*17
  const grainColor=190+14*seed+24*bed+10*noise(x,y,512)+16*quartz+speckle*14
  return grainColor+(dist===2?(j%256===2||i%256===2?28:-32):0)
})

make('clay',2048,1024,(x,y,i,j)=>{
  const fine=grain()
  const row=Math.floor(j/32),u=(i+64*(row%2))%128,v=j%32
  const seed=cloud[(Math.floor((i+64*(row%2))/128)%16)+row*16]
  const d=Math.min(u,127-u,v,31-v)+fine*.55
  const face=207+seed*19+fbm(x,y,32,5)*23+noise(x,y,256,128)*8+fine*18
  const pitting=vein(noise(x,y,512,256)-.98,9)*46
  if(d<1.65)return 158+fine*18
  const ledge=(v<4?24:0)-(v>26?24:0)+(u<4?9:0)-(u>124?9:0)
  const recess=seed<-.88?36*clamp((v-14)/12):0
  return face+ledge-recess-pitting
})

make('lime',1024,1024,(x,y)=>{
  const scratch=vein(noise(x,y,256,16)-.9,17)
  return 229+fbm(x,y,8,7)*16+grain()*12-16*scratch-85*vein(noise(x,y,512)-.97,17)
})

make('travertine',2048,1024,(x,y)=>{
  const b=y+.085*fbm(x,y,4,7)
  const layers=noise(x,b,8,64)*.52+noise(x,b,64,256)*.31
  const pore=Math.max(0,noise(x,b,256,512)-.69)*175
  return 221+fbm(x,y,4,6)*9+layers*26+grain()*10-pore-18*vein(noise(x,b,4,16),50)
})
