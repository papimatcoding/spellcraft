let yaw=0,pitch=.26,free=false,zoom=8
const preview=spawn()
function position(p,h=0){return [p.x,p.y+h,p.z]}
function follow(p,b,dt){
 const distTo=dist(p,b),autoPitch=clamp(.31+.38*clamp(1-distTo/9,0,1)+atan2(p.y-b.y,distTo+5)*.8,.01,.9)
 if(!free){
  if(distTo>.85)yaw+=delta(yaw,aim(p,b))*(1-Math.exp(-dt*12))
  pitch=mix(pitch,autoPitch,1-Math.exp(-dt*7))
 }
 const shift=free?.94:1.75
 const base=position(p,1.67),side=[cos(yaw),0,sin(yaw)]
 const dir=[sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch)]
 let eye=base
 for(let d=.4;d<=zoom;d+=.22){
  const pt=plus(plus(base,mul(dir,-d)),mul(side,shift*d/zoom))
  if(pt[1]<.35||obstacles.some(o=>pt[1]<o.h&&hypot(pt[0]-o.x,pt[2]-o.z)<o.r+.38)||tiers.some(t=>inside({x:pt[0],z:pt[2]},t,.28)&&pt[1]<t.h+.23&&(t.kind!=='bridge'||pt[1]>t.h-.9)))break
  eye=pt
 }
 if(hypot(...sub(eye,base))<3.6)eye=plus(plus(base,mul(dir,-1.7)),[0,5.3,0])
 const target=plus(plus(base,mul(side,shift*.59)),[sin(yaw)*1.6,.47,-cos(yaw)*1.6])
 if(free)camera(eye,plus(eye,dir))
 else camera(eye,target)
 if(shake)cam[1]+=sin(T*113)*shake
}
function effects(){
 ctx.globalCompositeOperation='lighter'
 for(const [p,size,c,alpha] of lights){
  const q=project(p);if(!q)continue
  const [x,y,s]=q,r=min(s*size,H*.69)
  if(x<-r||y<-r||x>W+r||y>H+r||r<2)continue
  let f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(.28,c+'75');f.addColorStop(1,c+'00')
  ctx.globalAlpha=alpha;ctx.fillStyle=f;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 for(const [p,txt,c,alpha] of texts){
  const q=project(p);if(!q)continue
  ctx.globalAlpha=alpha;label(txt,q[0],q[1],clamp(17+q[2]*.08,17,28),c)
 }
 ctx.globalAlpha=1
}
function label(t,x,y,size,color='#fffae5',align='center'){
 ctx.font='800 '+size+'px "Segoe UI",sans-serif';ctx.textAlign=align;ctx.lineWidth=4;ctx.lineJoin='round'
 ctx.strokeStyle='#15112cdc';ctx.strokeText(t,x,y);ctx.fillStyle=color;ctx.fillText(t,x,y)
}
function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function marker(p,txt,c){
 const q=project(position(p,3.65))
 if(!q||q[0]<20||q[0]>W-20||q[1]<64||q[1]>H-90)return
 const x=q[0],y=q[1];label(txt,x,y,13,c);rect(x-34,y+5,68,6,dark);rect(x-33,y+6,66*p.h/120,4,c)
}
function interfaceHUD(g,me,mode){
 const p=g.players[me],b=g.players[1-me],local=mode==='local',lab=mode==='lab',u=clamp(min(W/960,H/660),.65,1.45),w=W/u,h=H/u
 marker(b,local?'LUNA':Math.round(dist(p,b))+' m  ▾','#fff4cc')
 if(local)marker(p,'SOL','#ffdc7f')
 ctx.save();ctx.scale(u,u)
 for(let i=0;i<2;i++){
  const a=g.players[i],x=i?w-322:22,col=i?'#61f5f4':'#ffaf50'
  rect(x,18,300,53,'#141633df')
  label((i?'LUNA':'SOL')+(local?'':i===me?'   /   TÚ':'   /   RIVAL')+'   '+('◆ '.repeat(g.score[i])+'◇ '.repeat(3-g.score[i])),x+12,39,14,col,'left')
  label(Math.ceil(a.h)+' / 120',x+287,39,13,cream,'right')
  rect(x+12,49,276,11,'#48405c');rect(x+12,49,276*a.h/120,11,col)
 }
 label(lab?'LABORATORIO':'RONDA '+g.round,w/2,32,14,cream)
 label(lab?'∞':Math.ceil(90-max(g.t,0)),w/2,61,24)
 if(mode==='p2p')label('P2P   '+ping+' ms',w/2,83,12,mint)
 if(local){
  for(const [i,a] of g.players.entries()){
   const x=i?w-215:215;rect(x-188,h-69,376,59,'#161631e6')
   label((i?'U  ':'Q  ')+schools[a.m[0]]+'    '+(i?'I  ':'E  ')+schools[a.m[1]]+'    '+(i?'O  ':'R  ')+(a.cd.r?a.cd.r.toFixed(1):fusions[fusion(a)][0]),x,h-45,14)
   label(i?'J golpe · K agarre · L defensa · P altar':'C golpe · V agarre · X defensa · F altar',x,h-22,13,cream)
  }
 }else{
  const keys=['q','e','r','dash'],titles=[schools[p.m[0]],schools[p.m[1]],fusions[fusion(p)][0],'Esquiva']
  const widths=[128,128,212,130];let x=w/2-311
  keys.forEach((key,i)=>{
   const width=widths[i],cd=p.cd[key],col=i<2?tints[p.m[i]]:i===2?'#ffcd68':'#fffae9'
   rect(x,h-83,width,47,'#181532ee');rect(x,h-83,width,3,col)
   label(i===3?'⇧':key.toUpperCase(),x+18,h-53,16,col)
   label(cd?cd.toFixed(1)+' s':titles[i],x+width/2+12,h-53,15,cd?'#c3bacc':'#fff7e2')
   x+=width+8
  })
  label(lab?'1 – 6   Cambiar fusión      ·      R   Probar      ·      T   Volver al centro      ·      Tab   Cámara':'Clic izq.   Golpe     ·     Clic der.   Agarre     ·     Ctrl   Parry     ·     Espacio ×2   Saltar     ·     Tab   Cámara',w/2,h-13,13)
  if(lab)label(fusions[fusion(p)][1],w/2,h-103,14,cream)
  if(free)label('⊹',w/2,h/2,24)
  const near=shrines.findIndex(q=>dist(q,p)<3&&abs(q.y-p.y)<2)
  if(near>=0){
   let m=g.books[near];while(p.m.includes(m))m=(m+1)%4
   label('F   '+schools[m]+'  →  '+fusions[fusion({m:[p.m[1],m]})][0],w/2,h*.64,18,tints[m])
  }
  // Heading-relative minimap
  const cx=81,cy=h-98
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-yaw)
  ctx.beginPath();ctx.arc(0,0,54,0,TAU);ctx.fillStyle='#151331b8';ctx.fill()
  ctx.beginPath();ctx.arc(0,0,g.radius*1.14,0,TAU);ctx.strokeStyle=g.radius<45?'#ff5577':cream;ctx.lineWidth=1.5;ctx.stroke()
  for(const t of tiers)rect((t.x-t.w/2)*1.14,(t.z-t.d/2)*1.14,t.w*1.14,t.d*1.14,'#efe3ff47')
  for(const q of shrines)rect(q.x*1.14-1.6,q.z*1.14-1.6,3.2,3.2,'#ffd56b')
  rect(b.x*1.14-4,b.z*1.14-4,8,8,'#ff746f')
  ctx.beginPath();ctx.arc(p.x*1.14,p.z*1.14,4,0,TAU);ctx.fillStyle='white';ctx.fill()
  ctx.restore()
 }
 if(hypot(p.x,p.z)>g.radius)label('¡VUELVE AL CÍRCULO!',w/2,120,21,'#ff9661')
 if(g.t<.56||g.end){
  const done=g.score[g.win]===3
  const title=g.end?(g.win<0?'EMPATE':local?(g.win?'GANA LUNA':'GANA SOL'):me===g.win?(done?'VICTORIA':'RONDA GANADA'):(done?'DERROTA':'RONDA PERDIDA')):g.t<0?Math.ceil(-g.t):'¡LUCHA!'
  label(title,w/2,h*.36,47)
  if(done)label(me?'Esperando al anfitrión':'Enter para la revancha',w/2,h*.44,18)
 }
 ctx.restore()
}
function draw(g,me,mode,dt){
 T=performance.now()/1000;lights=[];texts=[];shake=max(0,shake-dt*.72)
 if(!g){
  const p={...preview.players[0],x:0,z:5,a:2.78+sin(T*.4)*.16}
  camera([.94+sin(T*.16)*.43,1.88,9.3],[-1.95,1.48,5])
  mage(p,0,true)
  for(let i=0;i<3;i++){
   const a=T*.58+i*TAU/3,q=[cos(a)*1.68,1.4+sin(a*2)*.75,5+sin(a)*.93]
   gem(q,.16,tints[i],.32);ring(q,.3,.03,gold,a,i,TAU,12);light(q,.64,tints[i])
  }
 }else{
  const p=g.players[me],b=g.players[1-me]
  if(mode==='local'){
   const mid=mul(plus(position(p),position(b)),.5),d=max(10,dist(p,b)*.72+6)
   camera(plus(mid,[0,d,d*.48]),mid)
  }else follow(p,b,dt)
  visuals(g)
 }
 for(let i=0;i<55;i++){
  const q=plus(cam,[sin(i*7+T*.28)*14,((i*3.5+T*1.14)%17)-6,cos(i*13+T*.13)*14])
  gem(q,.025,cream,.07,4)
 }
 render(city);effects()
 if(g&&shake>.05){
  ctx.fillStyle='rgba(255,235,174,'+min(.19,shake)+')';ctx.fillRect(0,0,W,H)
  const wave=shake*1.6
  for(let i=0;i<36;i++){
   const a=TAU*i/36,r=1-wave*(1+.5*sin(i*7)),x=cos(a)*W*.72,y=sin(a)*H*.72
   ctx.fillStyle='#fff5c88c';ctx.beginPath();ctx.moveTo(W/2+x,H/2+y);ctx.lineTo(W/2+x*r,H/2+y*r);ctx.lineTo(W/2+x+8,H/2+y+11);ctx.fill()
  }
 }
 if(g)interfaceHUD(g,me,mode)
}
