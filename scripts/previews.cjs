// Capture actual rendered room views for the directory and WebGL fallback.
// Requires Playwright, Chromium and ImageMagick. Pass room ids to update a subset.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const {mkdirSync}=require('node:fs')
const assert=require('node:assert/strict')

async function main(){
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  const ids=process.argv.slice(2)
  try{
    const page=await browser.newPage({viewport:{width:1152,height:748},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.goto(process.env.TOUR_URL||'http://127.0.0.1:8080/')
    await page.waitForSelector('body.ready',{state:'attached'})
    assert.ok(await page.isVisible('#scene'),'WebGL unavailable')
    await page.addStyleTag({content:'#visit>*:not(canvas){display:none!important}'})
    const rooms=await page.evaluate(async()=>(await import('./src/rooms.js')).rooms)
    mkdirSync('assets/views',{recursive:true})
    for(const {id,name} of rooms){
      if(ids.length&&!ids.includes(id))continue
      await page.evaluate(id=>location.hash=id,id)
      await page.waitForFunction(name=>document.getElementById('title').textContent===name,name)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      const input=await page.screenshot()
      assert.deepEqual(errors,[])
      execFileSync('magick',['png:-','-strip','-quality','85','assets/views/'+id+'.webp'],{input})
      console.log(name)
    }
  }finally{
    await browser.close()
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
