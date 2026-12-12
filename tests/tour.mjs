import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { rooms, byId, features } from '../src/rooms.js'
import { nave } from '../src/nave.js'
import { court } from '../src/court.js'
import { interior } from '../src/interiors.js'

const graph=new Map()
for(const room of rooms){
  test(room.name,()=>{
    const {id}=room
    const w=id==='court'?court({}):['sanctuary','organ'].includes(id)?nave({},id==='organ'):interior({},id)
    const preview=new URL('../assets/views/'+id+'.webp',import.meta.url)
    assert.ok(statSync(preview).size>1024)
    assert.equal(byId[id],room)
    assert.ok(w.start.every(Number.isFinite))
    const [x,y,z]=w.start
    const [width,depth,height]=w.dimensions
    assert.ok(Math.abs(x)<width&&Math.abs(z)<depth&&y>0&&y<height)
    if(!w.gallery)for(const b of w.blocks){
      const c=Math.cos(b.a),s=Math.sin(b.a),X=x-b.x,Z=z-b.z
      assert.ok(Math.abs(X*c-Z*s)>=b.w||Math.abs(X*s+Z*c)>=b.d,'Blocked starting position')
    }
    for(const mesh of w.scene.children){
      const {position,normal,uv,tint}=mesh.geometry.attributes
      assert.ok(position.count>0)
      for(const a of [position,normal,uv,tint]){
        assert.equal(a.count,position.count)
        assert.ok(a.array.every(Number.isFinite))
      }
    }
    const links=[]
    for(const m of w.markers){
      assert.ok(m.pos.toArray().every(Number.isFinite))
      if(m.action==='feature')assert.ok(features[m.id])
      if(m.action==='room'){
        assert.ok(byId[m.id])
        assert.notEqual(m.id,id)
        links.push(m.id)
      }
    }
    graph.set(id,links)
  })
}
test('every room is accessible through scene markers and has a return route',()=>{
  for(const start of graph.keys()){
    const reachable=new Set([start])
    for(const id of reachable)for(const link of graph.get(id))reachable.add(link)
    for(const r of rooms)assert.ok(reachable.has(r.id),start+' cannot reach '+r.id)
  }
})
