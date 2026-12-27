// Coordinates in metres. +Y up, heading 0 points toward -Z.
const PI=Math.PI,TAU=PI*2,{sin,cos,hypot,abs,min,max,sqrt,atan2}=Math
const clamp=(v,l,h)=>max(l,min(h,v)),mix=(a,b,t)=>a+(b-a)*t
const delta=(a,b)=>atan2(sin(b-a),cos(b-a)),dist=(p,b)=>hypot(b.x-p.x,b.z-p.z)
const aim=(p,b)=>atan2(b.x-p.x,p.z-b.z)
const tiers=[],springs=[],boxes=[],shrines=[],obstacles=[]
function tier(x,z,w,d,h,kind='roof'){tiers.push({x,z,w,d,h,kind})}
for(const s of [-1,1]){
 for(const t of [-1,1]){
  for(const [x,z,r] of [[15,8,1.14],[31,14,1.4],[9,27,.88],[23,33,1.22],[37,10,.92]])obstacles.push({x:x*s,z:z*t,r:r*.45,h:6*r})
  obstacles.push({x:33*s,z:23*t,r:3,h:13})
  tier(s*21,t*18,13,12,4,'hall')
  tier(s*13,t*20,4,8,2,'terrace')
  tier(s*25,t*26,8,5,6,'spire')
  springs.push({x:s*22,z:t*9})
  boxes.push({x:s*10,z:t*10},{x:s*8,z:t*10},{x:s*26,z:t*5})
  shrines.push({x:s*19,z:t*17,y:4})
 }
 tier(s*32,0,9,16,6,'spire')
 tier(s*20,0,15,5,4,'bridge')
 tier(s*10,0,5,8,2,'terrace')
 tier(0,s*32,19,9,3,'hall')
 tier(0,s*26,10,3,1.5,'terrace')
 springs.push({x:s*6,z:0},{x:0,z:s*22})
 shrines.push({x:s*11,z:0,y:2},{x:0,z:s*32,y:3})
 boxes.push({x:s*5,z:20},{x:s*5,z:-20})
}
const inside=(p,t,b=0)=>abs(p.x-t.x)<t.w/2+b&&abs(p.z-t.z)<t.d/2+b
function ground(p,limit=99,b=.26){
 let y=0
 for(const t of tiers)if(t.h<=limit&&t.h>y&&inside(p,t,b))y=t.h
 return y
}
function blocked(p,y){
 return obstacles.some(o=>y<o.h&&dist(o,p)<o.r+.34)||tiers.some(t=>inside(p,t,.32)&&t.h>y+.38&&(t.kind!=='bridge'||y+2>t.h-.65))
}
const schools=['Ascuas','Escarcha','Trueno','Viento'],tints=['#ff713d','#68edff','#de99ff','#70ffbc']
const fusions={
 '01':['Eclipse de vapor','Acércate al rival. Tu escudo absorbe proyectiles y estalla a los 3 s.'],
 '02':['Juicio solar','Marca al rival. Un meteorito desciende y deja un cráter ardiente.'],
 '03':['Tifón de ceniza','Un torbellino avanza, arrastra al rival y lo lanza por los aires.'],
 '12':['Catedral de hielo','Púas de hielo encierran al rival antes de una descarga. Salta para escapar.'],
 '13':['Avalancha','Cabalga una ola glacial y empuja al rival al contacto.'],
 '23':['Paso del trueno','Tres embestidas de relámpago atraviesan al objetivo.']
}
const fusion=p=>p.m.slice().sort().join('')
function spawn(score=[0,0],round=1){
 const players=[-1,1].map((s,i)=>({x:0,y:0,z:-s*15,a:i?PI:0,h:120,vx:0,vy:0,vz:0,m:i?[1,2]:[0,2],
  cd:{q:0,e:0,r:0,dash:0,hit:0,grab:0,f:0},lock:0,cast:'',stun:0,dodge:0,air:1,guard:0,chain:0,combo:0,run:0,flash:0,pad:0}))
 return {players,score,round,t:-2.5,end:0,radius:45,win:-1,spells:[],fx:[],id:0,down:boxes.map(()=>0),books:shrines.map((_,i)=>(i+round)%4)}
}
function event(g,p,type,color,size=1,label='',life=.54){
 g.fx.push({x:p.x,y:p.y,z:p.z,type,color,size,label,t:0,life,id:++g.id})
 if(g.fx.length>24)g.fx.shift()
}
function strike(g,i,o,n,k,lift,col,stun=.23,grab=false){
 const p=g.players[i],b=g.players[1-i]
 if(b.dodge>0||b.h<=0)return false
 if(b.guard&&!grab){
  if(b.guard<.2){p.stun=.65;event(g,b,'burst','#fff3ad',3,'¡PARRY!');return false}
  n=Math.ceil(n*.2);k*=.18;stun=lift=0
 }
 const a=dist(o,b)<.15?aim(p,b):aim(o,b)
 b.h=max(0,b.h-n);b.flash=.15;b.stun=max(b.stun,stun)
 b.vx=sin(a)*k;b.vz=-cos(a)*k;b.vy=lift
 event(g,b,'burst',col,1.3+n/10,'−'+n)
 return true
}
function spell(g,i,type,p,duration,c,a=0,speed=0){
 const o={i,type,x:p.x,y:p.y,z:p.z,a,t:0,life:duration,c,v:speed,hit:0,id:++g.id}
 g.spells.push(o);return o
}
function cast(g,i,key,a){
 const p=g.players[i],b=g.players[1-i],ult=key==='r'
 const type=ult?fusion(p):String(p.m[key==='q'?0:1]),c=tints[Number(type[0])]
 p.a=a;p.cd[key]=ult?10:[1.65,3,2.4,2.8][+type];p.lock=ult?.48:.26;p.cast=key
 event(g,p,'cast',c,ult?3:1.6,ult?fusions[type][0]:'',ult?.85:.34)
 const target={x:b.x,z:b.z,y:ground(b,b.y+.3)}
 if(type.length===1){
  const v=[29,24,49,21][+type]
  for(const offset of type==='1'?[-.115,0,.115]:[0]){
   const o=spell(g,i,type,{x:p.x,y:p.y+1.35,z:p.z},2,c,a+offset,v)
   o.dy=clamp((b.y-p.y-.3)/max(dist(p,b),1),-.8,.8)*v
  }
 }else if(type==='02'||type==='12')spell(g,i,type,target,type==='02'?3.2:1.85,c,a)
 else if(type==='03')spell(g,i,type,p,2.6,c,a,12)
 else if(type==='01')spell(g,i,type,p,3.3,c)
 else spell(g,i,type,p,type==='13'?.88:1.04,c,a)
}
function wreck(g,o,r){
 boxes.forEach((v,j)=>{if(!g.down[j]&&dist(v,o)<r&&o.y<3){g.down[j]=12;event(g,{...v,y:0},'wood','#ffbc65',2)}})
}
function advanceSpell(g,o,dt){
 const {i,c,type}=o,p=g.players[i],b=g.players[1-i]
 o.t+=dt;o.hit=max(0,o.hit-dt)
 if(o.v){
  o.x+=sin(o.a)*o.v*dt;o.z-=cos(o.a)*o.v*dt
  if(type==='03')o.y=ground(o)
  else{
   o.y+=o.dy*dt
   const wood=boxes.some((v,j)=>!g.down[j]&&dist(v,o)<1.1&&o.y<2)
   const shield=g.spells.some(q=>q.type==='01'&&q.i!==i&&dist(o,q)<4)
   const contact=dist(o,b)<(type==='3'?2:1.17)&&abs(o.y-b.y-1)<1.52
   if(wood||shield||contact||obstacles.some(v=>dist(v,o)<v.r&&o.y<v.h)||o.y<.03||tiers.some(t=>inside(o,t)&&o.y<t.h&&(t.kind!=='bridge'||o.y>3.25))){
    if(!shield&&(contact||type==='0'&&dist(o,b)<3&&abs(o.y-b.y)<3))strike(g,i,p,[15,7,12,9][+type],[11,4,7,17][+type],[4,2,2,14][+type],c,type==='1'?.48:.18)
    if(wood)wreck(g,o,2)
    event(g,o,'burst',shield?'#fffbd0':c,type==='0'?3:1.4);return false
   }
  }
 }
 const d=dist(o,b)
 if(type==='02'||type==='12'){
  const fire=type==='02',trigger=fire?1.12:1.25
  if(!fire&&o.t>.42&&o.t<trigger&&d<4&&b.y<o.y+1.3&&!b.dodge){b.x=mix(b.x,o.x,.05);b.z=mix(b.z,o.z,.05)}
  if(o.t>=trigger&&!o.fired){
   o.fired=true;o.hit=.52;event(g,o,'burst',c,6,'',.78);wreck(g,o,6)
   if(d<5.4&&abs(b.y-o.y)<(fire?6:1.65))strike(g,i,o,fire?33:30,fire?24:6,fire?15:9,c,fire?.35:.85)
  }else if(fire&&o.fired&&d<4.8&&!o.hit&&abs(b.y-o.y)<1.2){o.hit=.48;strike(g,i,o,4,1,1,c,0)}
 }else if(type==='01'){
  o.x=p.x;o.z=p.z;o.y=p.y
  if(o.t>=o.life){event(g,p,'burst','#ffe0c0',7);if(dist(p,b)<7)strike(g,i,p,28,30,12,c)}
 }else if(type==='03'&&d<5&&abs(o.y-b.y)<7&&!b.dodge){
  if(!o.hit){o.hit=.32;strike(g,i,p,6,3,9,c)}
  b.vx=(o.x-b.x)*6;b.vz=(o.z-b.z)*6
 }else if(type==='13'){
  p.vx=sin(o.a)*32;p.vz=-cos(o.a)*32;p.dodge=.06;p.lock=.08;p.cast='dash'
  if(!o.hit&&dist(p,b)<4&&abs(p.y-b.y)<4){o.hit=1;strike(g,i,p,26,38,12,c)}
  wreck(g,p,3)
 }else if(type==='23'&&o.t>=(o.count||0)*.32&&(!o.count||o.count<3)){
  o.count=(o.count||0)+1
  const a=aim(p,b),len=min(12,dist(p,b)+2.4)
  o.x=p.x;o.y=p.y;o.z=p.z
  for(let n=0;n<len;n+=.25){
   const q={x:p.x+sin(a)*.25,z:p.z-cos(a)*.25}
   if(blocked(q,p.y))break
   Object.assign(p,q)
  }
  p.dodge=.17;p.a=a
  if(dist(p,b)<3.5&&abs(p.y-b.y)<3)strike(g,i,o,10,o.count===3?23:2,3,c)
  event(g,p,'burst',c,2)
 }
 return o.t<o.life
}
function move(g,i,k,dt){
 const p=g.players[i],b=g.players[1-i]
 for(const key in p.cd)p.cd[key]=max(0,p.cd[key]-dt)
 for(const key of ['lock','stun','dodge','combo','flash','pad'])p[key]=max(0,p[key]-dt)
 const a=k.a??p.a,dx=k.x||0,dz=k.z||0,len=max(1,hypot(dx,dz))
 const x=(dx*cos(a)+dz*sin(a))/len,z=(dx*sin(a)-dz*cos(a))/len
 const floor=ground(p,p.y+.35),landed=p.y<=floor+.03&&p.vy<=0
 if(landed)p.air=1
 const face=aim(p,b),angle=k.free?a:face
 p.run=!p.stun?hypot(x,z):0
 if(!p.stun&&!p.lock&&!p.guard){
  p.a+=delta(p.a,p.run?atan2(x,-z):angle)*min(1,dt*17)
  if(k.jump&&(landed||p.air)){
   if(!landed)p.air=0
   p.vy=landed?13:11;event(g,p,'ring','#ffeeae',1.8)
  }
  const action=(key,wait,duration)=>{p.a=angle;p.lock=duration;p.cd[key]=wait;p.cast=key}
  if(k.dash&&!p.cd.dash){
   const dir=p.run?atan2(x,-z):a
   action('dash',1.3,.24);p.dodge=.29;p.vx=sin(dir)*42;p.vz=-cos(dir)*42;event(g,p,'ring','#ffe0a2',2)
  }else if(k.f&&!p.cd.f){
   const j=shrines.findIndex(q=>dist(q,p)<3&&abs(q.y-p.y)<2)
   if(j>=0){
    while(p.m.includes(g.books[j]))g.books[j]=(g.books[j]+1)%4
    p.m=[p.m[1],g.books[j]];g.books[j]=(g.books[j]+1)%4
    action('f',.6,.15);event(g,p,'cast',tints[p.m[1]],3,fusions[fusion(p)][0])
   }
  }else if(k.grab&&!p.cd.grab){
   action('grab',1.35,.42)
   if(dist(p,b)<3.5&&abs(p.y-b.y)<2.7)strike(g,i,p,16,43,15,'#ffb35a',.51,true)
  }else if(k.r&&!p.cd.r)cast(g,i,'r',angle)
  else if(k.q&&!p.cd.q)cast(g,i,'q',angle)
  else if(k.e&&!p.cd.e)cast(g,i,'e',angle)
  else if(k.hit&&!p.cd.hit){
   p.chain=p.combo?(p.chain+1)%3:0;p.combo=.87
   const heavy=p.chain===2,slam=p.y-floor>2&&p.vy<=2
   action('hit',heavy||slam?.56:.28,heavy||slam?.41:.22)
   if(slam){p.vy=-38;p.slam=true}
   else{
    wreck(g,p,3.5)
    if(dist(p,b)<3.75&&abs(p.y-b.y)<2.8)strike(g,i,p,heavy?14:7,heavy?32:3,heavy?13:1,'#ffdf95')
   }
  }
 }
 if(!p.pad&&landed&&springs.some(o=>dist(o,p)<1.7)){
  p.vy=24;p.pad=.8;event(g,p,'ring','#65ffea',4)
 }
 const v=p.stun?0:p.guard?4:p.lock?5:10
 const tryAxis=(axis,vel,dir)=>{
  const old=p[axis]
  p[axis]+=dt*(p[vel]+dir*v)
  if(blocked(p,p.y)||boxes.some((q,j)=>!g.down[j]&&p.y<1.6&&dist(p,q)<1.2)){
   p[axis]=old
   if(abs(p[vel])>16){wreck(g,p,2);event(g,p,'burst','#ffcf85',2)}
   p[vel]=0
  }
  p[vel]*=Math.exp(-dt*(p.dodge?3:4.7))
 }
 tryAxis('x','vx',x);tryAxis('z','vz',z)
 const r=hypot(p.x,p.z)
 if(r>45){p.x*=45/r;p.z*=45/r}
 const y=ground(p,p.y+.35)
 p.vy-=26*dt;p.y+=p.vy*dt
 if(p.y<=y){
  p.y=y;p.vy=0
  if(p.slam){
   event(g,p,'burst','#ffac48',5);wreck(g,p,5);p.slam=false
   if(dist(p,b)<5&&abs(b.y-p.y)<2)strike(g,i,p,21,24,13,'#ffac48')
  }
 }
 if(r>g.radius)p.h=max(0,p.h-11*dt)
}
function step(g,keys,dt=1/60){
 g.fx=g.fx.filter(f=>(f.t+=dt)<f.life)
 if(g.end){
  if(g.score[g.win]>=3)return
  if((g.end-=dt)<=0){
   Object.assign(g,spawn(g.score,g.round+1))
   if(g.kits)g.players.forEach((p,i)=>p.m=Array.from(g.kits[i],Number))
  }
  return
 }
 g.t+=dt;if(g.t<0)return
 g.radius=max(5,45-max(0,g.t-43)*.94)
 g.down=g.down.map(v=>max(0,v-dt))
 g.players.forEach((p,i)=>{p.guard=keys[i].block&&!p.lock&&!p.stun?p.guard+dt:0})
 const first=Math.floor(g.t*60)%2
 for(const i of [first,1-first])move(g,i,keys[i],dt)
 const [pa,pb]=g.players,sep=dist(pa,pb)
 if(sep<1.6&&abs(pa.y-pb.y)<2){
  const angle=sep<.001?pa.a:aim(pa,pb)
  for(const [p,s] of [[pa,-1],[pb,1]]){
   const q={x:p.x+sin(angle)*s*(1.6-sep)/2,z:p.z-cos(angle)*s*(1.6-sep)/2}
   if(!blocked(q,p.y))Object.assign(p,q)
  }
 }
 g.spells=g.spells.filter(o=>advanceSpell(g,o,dt))
 const [a,b]=g.players
 if(!a.h||!b.h||g.t>=90){
  g.win=a.h===b.h?-1:a.h>b.h?0:1
  if(g.win>=0)g.score[g.win]++
  g.end=2.4
 }
}
function cpu(g){
 const [a,b]=g.players,t=g.t,d=dist(a,b),s=sin(t*2.7),escape=hypot(b.x,b.z)>g.radius-3
 const near=dist(a,b)<5,stuck=blocked({x:b.x+sin(aim(b,a))*1.6,z:b.z-cos(aim(b,a))*1.6},b.y)
 return {a:escape?aim(b,{x:0,z:0}):aim(b,a),x:escape?0:sin(t*1.65)*.62,z:escape||d>3?1:0,hit:near&&s<.5,grab:near&&s>.6,
 block:d<6&&s>.92,q:d<28&&s<-.5,e:d<24&&s>.35,r:d<16&&t>6&&s<0,dash:escape||d>15&&s>.97,jump:stuck&&cos(t*6)>.2||d>5&&cos(t*1.6)>.997}
}
