import * as T from '../vendor/three.module.min.js'
import {material,random} from './materials.js'
export const tau=2*Math.PI
export const {sin,cos}=Math
const add=(p,q)=>p.map((v,i)=>v+q[i])
const sub=(p,q)=>p.map((v,i)=>v-q[i])
const scale=(p,t)=>p.map(v=>v*t)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const unit=v=>scale(v,1/(Math.hypot(...v)||1))
const rgb=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
export const along=(x,y,z,a,u,v,w)=>[x+cos(a)*u+sin(a)*w,y+v,z-sin(a)*u+cos(a)*w]

// Bake static geometry into one indexed buffer per surface, including the books
// and individual bench supports. Only the current room is kept on the GPU.
export function build(textures,dimensions){
  const batches={},markers=[],blocks=[],rng=random(451)
  function quad(key,c,p,q,r,s,u=1,v=1,kind=key,du=0,dv=0){
    const id=key+'-'+kind
    const g=batches[id]??={key,kind,xyz:[],uv:[],normal:[],color:[],indices:[]}
    const i=g.xyz.length/3
    const n=unit(cross(sub(q,p),sub(s,p))),color=rgb(c)
    g.xyz.push(...p,...q,...r,...s)
    for(let j=0;j<4;j++){g.normal.push(...n);g.color.push(...color)}
    // Orient grain lengthwise on each cut. Vary the cut from piece to
    // piece without changing the random sequence used to lay out the room.
    if(key==='wood'){
      du+=i*.01759%1; dv+=i*.03279%1
      if(v>u)g.uv.push(du,dv,du,dv+2*u,du+v,dv+2*u,du+v,dv)
      else g.uv.push(du,dv,du+u,dv,du+u,dv+2*v,du,dv+2*v)
    }else g.uv.push(du,dv,du+u,dv,du+u,dv+v,du,dv+v)
    g.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function cuboid(o,X,Y,Z,c,key){
    const p=add(o,scale(add(add(X,Y),Z),-.5))
    const x=add(p,X),z=add(p,Z),y=add(p,Y),xy=add(x,Y),xz=add(x,Z),yz=add(z,Y),xyz=add(xy,Z)
    const k=key==='metal'?'plain':key
    const m=key==='wood'?1.91:key==='plaster'?1.65:3.2
    const a=Math.hypot(...X)/m,b=Math.hypot(...Y)/m,d=Math.hypot(...Z)/m
    quad(k,c,z,xz,xyz,yz,a,b,key)
    quad(k,c,x,p,y,xy,a,b,key)
    quad(k,c,yz,xyz,xy,y,a,d,key)
    quad(k,c,p,x,xz,z,a,d,key)
    quad(k,c,p,z,yz,y,d,b,key)
    quad(k,c,xz,x,xy,xyz,d,b,key)
  }
  function box(x,y,z,w,h,d,c,key='plain',a=0){
    cuboid([x,y,z],[w*cos(a),0,-w*sin(a)],[0,h,0],[d*sin(a),0,d*cos(a)],c,key)
  }
  function beam(p,q,w,h,c,key='plain'){
    const x=sub(q,p), z=unit(cross(x,Math.abs(x[1])>.99*Math.hypot(...x)?[0,0,1]:[0,1,0]))
    const y=unit(cross(z,x))
    cuboid(scale(add(p,q),.5),x,scale(y,h),scale(z,w),c,key)
  }
  function plane(x,y,z,w,h,key,c=0xffffff,a=0,kind=key){
    const f=(u,v)=>along(x,y,z,a,u*w*.5,v*h*.5,0)
    quad(key,c,f(-1,-1),f(1,-1),f(1,1),f(-1,1),1,1,kind)
  }
  function floor(x,y,z,w,d,key,c=0xffffff,a=0,reps=0,kind=key){
    if(y<=.001&&dimensions[3]!==2){
      kind=key==='wood'?'parquet':key==='stone'?'paving':'underlay'
    }
    const f=(u,v)=>along(x,y,z,a,u*w*.5,0,v*d*.5)
    quad(key,c,f(-1,1),f(1,1),f(1,-1),f(-1,-1),reps?w/reps:1,reps?d/reps:1,kind)
  }
  function shade(x,z,w,d,a=0,y=.012,c=0xffffff){floor(x,y,z,w,d,'shade',c,a)}
  function cylinder(x,y,z,r,h,c,key='plain',n=24,rTop=r){
    const k=key==='metal'?'plain':key
    const lo=y-h/2,hi=y+h/2
    const f=(j,r,h)=>[x+r*sin(j*tau/n),h,z+r*cos(j*tau/n)]
    for(let i=0;i<n;i++){
      const p=f(i,r,lo),q=f(i+1,r,lo),u=f(i+1,rTop,hi),v=f(i,rTop,hi)
      quad(k,c,p,q,u,v,tau*r/(n*3.2),h/2,key,i*tau*r/(n*3.2))
      // Planar mapping avoids a triangular pinwheel across the altar stone.
      const cap=(a,b,h)=>{
        quad(k,c,a,b,[x,h,z],[x,h,z],1,1,key)
        const uv=batches[k+'-'+key].uv
        uv.splice(uv.length-8,8,a[0]/2.8,a[2]/1.4,b[0]/2.8,b[2]/1.4,x/2.8,z/1.4,x/2.8,z/1.4)
      }
      cap(v,u,hi); cap(q,p,lo)
    }
  }
  function block(x,z,w,d,a=0){blocks.push({x,z,w:w/2+.18,d:d/2+.18,a})}
  function mark(id,x,y,z,action='room'){markers.push({id,pos:new T.Vector3(x,y,z),action})}
  function finish(){
    const scene=new T.Scene()
    scene.background=new T.Color(0xd8e8ef)
    for(const g of Object.values(batches)){
      const geo=new T.BufferGeometry()
      for(const [name,items,n] of [['position',g.xyz,3],['normal',g.normal,3],['uv',g.uv,2],['tint',g.color,3]]){
        geo.setAttribute(name,new T.Float32BufferAttribute(items,n))
      }
      geo.setIndex(g.indices)
      const mesh=new T.Mesh(geo,material(textures[g.key],g.kind,dimensions))
      if(['parquet','paving','water','underlay'].includes(g.kind))mesh.layers.set(1)
      mesh.renderOrder=g.kind==='flare'?2:g.kind==='shade'?1:0
      scene.add(mesh)
    }
    return {scene,markers,blocks,dimensions}
  }
  return {box,quad,beam,cylinder,plane,floor,shade,block,mark,rng,finish}
}
