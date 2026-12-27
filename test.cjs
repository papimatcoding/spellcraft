const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync('world.js','utf8')
const {spawn,step,cast,fusions,ground,tiers,dist,cpu}=new Function(code+'\nreturn {spawn,step,cast,fusions,ground,tiers,dist,cpu}')()
const tick=(g,n,a={},b={})=>{for(let i=0;i<n;i++)step(g,[a,b])}
function duel(d=2){const g=spawn();g.t=1;g.players[0].z=d;g.players[1].z=0;return g}
for(const type of Object.keys(fusions)){
 const g=duel(type==='01'?3:10),[a,b]=g.players
 a.m=Array.from(type,Number)
 cast(g,0,'r',0)
 tick(g,210)
 if(type==='02')assert.ok(b.z < -3,'meteor impact should displace the target')
 assert.ok(b.h<120,type+' must damage a stationary target')
 console.log(type,fusions[type][0],Math.round(120-b.h))
}
for(const k of ['q','e']){
 const g=duel(12);tick(g,1,{[k]:true});tick(g,40);assert.ok(g.players[1].h<120)
}
const guard=duel();tick(guard,1,{hit:true},{block:true});assert.ok(guard.players[0].stun>0)
const grab=duel();tick(grab,1,{grab:true},{block:true});assert.equal(grab.players[1].h,104)
const jump=duel();tick(jump,1,{jump:true});tick(jump,22);tick(jump,1,{jump:true});tick(jump,20);assert.ok(jump.players[0].y>4)
const boost=duel();boost.players[0].x=6;boost.players[0].z=0;tick(boost,40);assert.ok(boost.players[0].y>9)
for(const t of tiers)assert.ok(ground(t)>=t.h)
const test=spawn()
for(let n=0;n<60*285&&!test.score.includes(3);n++)step(test,[{},cpu(test)])
assert.ok(test.score.includes(3))
const html=fs.readFileSync('index.html','utf8')
assert.equal(html.split('</body>').length,2)
assert.ok(html.indexOf('</body>')>html.lastIndexOf('</script>'))
for(const [,name] of html.matchAll(/<script src="([^"]+)"/g))new Function(fs.readFileSync(name,'utf8'))
console.log('PASS: combat, traversal, rounds, Live Server markup and browser scripts')
