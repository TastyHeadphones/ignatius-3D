import * as T from '../vendor/three.module.min.js'
import {daylight,reflections} from './lighting.js'

// A depth-aware final pass keeps the small gaps in the pews, railings and
// bookshelves legible without allocating individual lights for every window.
export function rendererFor(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference:'high-performance' })
  const camera = new T.PerspectiveCamera(72,1,.055,155)
  camera.layers.enable(1)
  const light=daylight(renderer),reflect=reflections(renderer)
  const post = renderer.capabilities.isWebGL2
  const target = new T.WebGLRenderTarget(1,1,{ depthTexture:new T.DepthTexture(1,1), samples:window.devicePixelRatio>1.5?2:4 })
  const screen = new T.Scene()
  const ortho = new T.OrthographicCamera(-1,1,1,-1,0,1)
  const finish = new T.ShaderMaterial({
    uniforms:{
      photo:{value:target.texture}, depthMap:{value:target.depthTexture},
      texel:{value:new T.Vector2()}, scale:{value:new T.Vector2()}, clip:{value:new T.Vector2(camera.near,camera.far)}
    },
    vertexShader:`varying vec2 st;
    void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
    varying vec2 st;
    uniform vec2 scale,clip,texel;
    uniform sampler2D photo, depthMap;
    float distanceAt(vec2 uv){
      float depth=texture2D(depthMap,uv).r;
      return clip.y*clip.x/(clip.y-depth*(clip.y-clip.x));
    }
    vec3 positionAt(vec2 uv){
      return vec3((uv-.5)*scale,-1.)*distanceAt(uv);
    }
    void main(){
      vec3 pos=positionAt(st);
      // Use the smoother of the two one-texel slopes at silhouette edges.
      vec3 l=pos-positionAt(st-vec2(texel.x,0.));
      vec3 r=positionAt(st+vec2(texel.x,0.))-pos;
      vec3 b=pos-positionAt(st-vec2(0.,texel.y));
      vec3 tUp=positionAt(st+vec2(0.,texel.y))-pos;
      vec3 dx=abs(l.z)<abs(r.z)?l:r;
      vec3 dy=abs(b.z)<abs(tUp.z)?b:tUp;
      vec3 normal=normalize(cross(dx,dy));
      float rand=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
      float angle=rand*6.283;
      vec2 axis=vec2(cos(angle),sin(angle));
      float occ=0.;
      vec3 glow=vec3(0.);
      vec3 col=texture2D(photo,st).rgb;
      for(int i=0;i<16;++i){
        float t=(float(i)+rand)/16.;
        vec2 uv=clamp(st+axis*(.025+.95*t*t)/(scale*max(1.1,-pos.z)),.001,.999);
        vec3 delta=positionAt(uv)-pos;
        float d=length(delta);
        occ+=max(0.,dot(delta,normal)/(d+.001)-.08)*(1.-smoothstep(.01,1.25,d));
        vec3 light=texture2D(photo,st+axis*(.001+.044*t*t)/scale).rgb;
        glow+=max(light-.77,vec3(0.));
        axis=mat2(-.737,.675,-.675,-.737)*axis;
      }
      col*=1.-min(occ*.077,.36);
      col+=glow*.032;
      col=col*(1.16-.12*col)-vec3(.063,.060,.049);
      col*=mix(vec3(.91,.963,1.07),vec3(1.04,1.012,.973),smoothstep(.07,.86,col));
      col*=1.-.42*dot(st-.5,st-.5);
      gl_FragColor=vec4(col+vec3((rand-.5)*.012),1.);
    }`
  })
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
  function resize(fov){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    const dpr=Math.min(window.devicePixelRatio||1,Math.sqrt(2700000/(w*h)),2)
    // Keep the depth, colour and final pass pixel grids identical while moving
    // and at rest. Reusing a smaller depth map introduces bands in occlusion.
    const width=Math.max(1,Math.floor(w*dpr)),height=Math.max(1,Math.floor(h*dpr))
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    target.setSize(width,height)
    finish.uniforms.texel.value.set(1/width,1/height)

    camera.aspect=w/h
    camera.fov=fov
    camera.updateProjectionMatrix()
    const t=Math.tan(camera.fov*Math.PI/360)*2
    finish.uniforms.scale.value.set(t*camera.aspect,t)
  }
  function render(world){
    if(!post) return renderer.render(world.scene,camera)
    light(world)
    reflect(world,camera)
    renderer.setRenderTarget(target)
    renderer.render(world.scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(screen,ortho)
  }
  return {camera,resize,render}
}
