import * as T from '../vendor/three.module.min.js'

// The room is static. Record the height of the closest surface along the
// daylight direction once on entry, then reuse it from every viewpoint.
export function daylight(renderer){
  const shadow=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const ortho=new T.OrthographicCamera()
  const projection=new T.Vector4()
  const height=new T.ShaderMaterial({
    uniforms:{projection:{value:projection},limit:{value:0},bounds:{value:new T.Vector3()}},
    vertexShader:`
      uniform vec4 projection;
      uniform float limit;
      varying vec2 plan;
      void main(){
        plan=position.xz;
        vec2 uv=(position.xz-position.y*projection.zw)*projection.xy;
        gl_Position=vec4(uv,1.-2.*(position.y+.1)/limit,1.);
      }`,
    fragmentShader:`
      varying vec2 plan;
      uniform vec3 bounds;
      void main(){
        vec2 p=abs(plan/bounds.xy);
        // Roof and outside walls are represented in the light distribution,
        // so they must not seal off the room in this furniture shadow pass.
        float edge=bounds.z==1.?length(p):max(p.x,p.y);
        if(bounds.z!=2. && edge>(bounds.z==1.?.91:.971))discard;
        gl_FragColor=vec4(1.);
      }`,
    side:T.DoubleSide,
    colorWrite:false
  })
  let previous
  return world=>{
    if(previous===world.scene||!renderer.capabilities.isWebGL2)return
    const {scene,dimensions:[w,d,h,type]}=world
    const sun=type===1?[.72,-.46]:type===2?[.57,-.29]:[1.37,-.64]
    const limit=type===2?44:type===1?3.7:Math.min(h-.31,3.19)
    const size=type===1||type===2?2048:1536
    height.uniforms.bounds.value.set(w,d,type)
    shadow.setSize(size,size)
    height.uniforms.limit.value=limit
    projection.set(.99/w,.99/d,...sun)
    const skip=[]
    for(const m of scene.children){
      m.frustumCulled=false
      if(m.material.transparent){skip.push(m);m.visible=false}
    }
    scene.overrideMaterial=height
    renderer.setRenderTarget(shadow)
    renderer.render(scene,ortho)
    renderer.setRenderTarget(null)
    scene.overrideMaterial=null
    for(const m of skip)m.visible=true
    for(const m of scene.children){
      m.frustumCulled=true
      const u=m.material.uniforms
      u.lightMapDepth.value=shadow.depthTexture
      u.sunProjection.value.copy(projection)
      u.shadowParams.value.set(limit,1/size)
    }
    previous=scene
  }
}

// A small mirrored view supplies perspective-correct colour to polished stone,
// wood and water. Only the floor materials sample it, and they are on layer 1.
export function reflections(renderer){
  const mirror=new T.PerspectiveCamera()
  const target=new T.WebGLRenderTarget(1,1,{
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  })
  return (world,camera)=>{
    const isOutdoor=world.dimensions[3]===2
    if(isOutdoor||!renderer.capabilities.isWebGL2)return
    const width=Math.round(Math.min(640,camera.aspect*520))
    target.setSize(Math.max(width,1),Math.max(1,Math.round(width/camera.aspect)))
    mirror.copy(camera)
    mirror.layers.set(0)
    mirror.position.y*=-1
    mirror.rotation.x*=-1
    renderer.setRenderTarget(target)
    renderer.render(world.scene,mirror)
    renderer.setRenderTarget(null)
    for(const mesh of world.scene.children){
      if(mesh.layers.isEnabled(1))mesh.material.uniforms.floorView.value=target.texture
    }
  }
}
