// CI only. No public broker, no mock RTCDataChannel or direct game-state writes.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {PeerServer}=require('peer')
const fs=require('node:fs')
const {createServer}=require('node:http')
async function run(){
 const publicSite=process.env.SPELLCRAFT_SITE
 const html=fs.readFileSync('dist/index.html')
 const script=fs.readFileSync('node_modules/peerjs/dist/peerjs.min.js')
 const site=createServer((req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)
 })
 await new Promise(resolve=>site.listen(8234,'127.0.0.1',resolve))
 PeerServer({host:'127.0.0.1',port:9000,path:'/'})
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
  const pages=await Promise.all([0,1].map(async i=>{
   const page=await browser.newPage({viewport:{width:720,height:480}})
   page.on('pageerror',e=>console.error('client',i,e.message))
   if(publicSite){await page.goto(publicSite+'?build='+process.env.GITHUB_SHA);return page}
   await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'text/javascript',body:script}))
   await page.goto('http://127.0.0.1:8234/')
   await page.addScriptTag({url:'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'})
   await page.evaluate(()=>{
    const CloudPeer=window.Peer
    window.Peer=class extends CloudPeer{
     constructor(id){super(id,{host:'127.0.0.1',port:9000,secure:false,path:'/',config:{iceServers:[]}})}
    }
   })
   return page
  }))
  const [a,b]=pages
  await a.click('#equip');await a.click('[data-kit="1"]')
  await b.click('#equip');await b.click('[data-kit="2"]')
  await a.click('#host')
  const code=await a.locator('#roomCode').innerText()
  await b.click('#join');await b.fill('#code',code);await b.click('#enter button')
  try{
   await Promise.all(pages.map(page=>page.waitForFunction(()=>mode==='p2p'&&g.t>0&&lastSeq>2,null,{timeout:25000})))
   for(const page of pages)assert.deepEqual(await page.evaluate(()=>g.players.map(p=>fusion(p))),['03','12'])
   await b.keyboard.down('w')
   await a.waitForFunction(()=>g.players[1].z>-12)
   await b.keyboard.up('w')
   await b.keyboard.down('q')
   await a.waitForFunction(()=>g.players[1].cd.q>0)
   await b.keyboard.up('q')
   for(const page of pages){
    const status=await page.evaluate(()=>[channel.dataChannel.readyState,g.players[1].z,lastSeq])
    console.log('RTC session',status);assert.equal(status[0],'open');assert.ok(status[1]>-14)
   }
  }catch(e){
   for(const p of pages)console.log(await p.evaluate(()=>[document.getElementById('msg').innerText,document.getElementById('body').innerText,mode,lastSeq,channel?.peerConnection?.iceConnectionState]))
   throw e
  }
 }finally{await browser.close()}
}
run().then(()=>process.exit(0),err=>{console.error(err);process.exit(1)})
