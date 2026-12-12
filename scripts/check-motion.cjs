// Run against a local server, or set TOUR_URL to test the published build.
// Requires Playwright and its Chromium browser, only for visual testing.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')

async function compare(browser,width,height,dpr,rooms){
  const page=await browser.newPage({
    viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce'
  })
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(process.env.TOUR_URL||'http://127.0.0.1:8080/')
  await page.waitForSelector('body.ready',{state:'attached'})
  assert.ok(await page.isVisible('#scene'),'WebGL unavailable')
  await page.addStyleTag({content:'#visit>*:not(canvas){display:none!important}'})
  async function frame(){
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    return page.screenshot()
  }
  for(const id of rooms){
    await page.evaluate(id=>location.hash=id,id)
    await page.waitForFunction(async id=>{
      const {byId}=await import('./src/rooms.js')
      return document.getElementById('title').textContent===byId[id].name
    },id)
    const initial=await frame()
    await page.mouse.move(width*.46,height*.60)
    await page.mouse.down()
    await page.mouse.move(width*.33,height*.34)
    const dragging=await frame()
    await page.mouse.up()
    const stationary=await frame()
    assert(!initial.equals(dragging),id+': camera did not move')
    assert(dragging.equals(stationary),id+': different pixels during and after drag')
    console.log(id,width+'×'+height+' @'+dpr+'x: matching frames')
  }
  assert.deepEqual(errors,[])
  await page.close()
}

async function main(){
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try{
    await compare(browser,1440,900,1,['sanctuary','mary','library','xavier','court'])
    await compare(browser,390,844,2,['sanctuary','crypt'])
  }finally{
    await browser.close()
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
