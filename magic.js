const gold='#ffbc52',cream='#ffefbf'
let lights=[],texts=[],shake=0
function light(p,size,c,power=.72){lights.push([p,size,c,power])}
function shadow(p,r,col='#45385a'){
 const y=ground(p,p.y+.5)
 cyl(p.x,y+.088,p.z,r,.008,col,r,16)
}
function mage(p,i,show=false){
 const a=p.a,run=p.run,beat=T*12,lean=run*.14+(p.dodge?.39:0)+(p.stun?-.21:0)
 const bob=.035*sin(T*3)+.09*abs(sin(beat))*run
 const pos=(x,y,z)=>[p.x+cos(a)*x+sin(a)*(z+lean*y),p.y+y+bob,p.z+sin(a)*x-cos(a)*(z+lean*y)]
 const skin=p.flash?'#fffccd':i?'#136ca0':'#59267e',silk=i?'#3ae3dc':'#fe4d40',orb=i?'#81ffef':'#ffc84c'
 const cloth=(x,y,z,w,h,d,c)=>{const v=pos(x,y,z);box(...v,w,h,d,c,a)}
 shadow(p,.67)
 for(const s of [-1,1]){
  const stride=run*s*sin(beat),foot=pos(s*.19,.14+max(0,stride)*.3+(p.vy?s>0?.25:.08:0),stride*.33)
  tube(foot,pos(s*.16,.81,0),.135,.19,dark,7)
  box(foot[0],foot[1]-.12,foot[2],.29,.21,.42,dark,a)
  tube(plus(foot,[0,.15,0]),plus(foot,[0,.23,0]),.17,.145,gold)
 }
 tube(pos(0,.52,0),pos(0,1.31,0),.5,.32,skin,10)
 tube(pos(0,.52,0),pos(0,.59,0),.51,.49,gold,10)
 tube(pos(0,.9,0),pos(0,1.04,0),.44,.415,dark)
 cloth(0,.9,.42,.23,.17,.08,gold)
 // Each cape panel and scarf end follows its own wave.
 for(let j=0;j<7;j++){
  const edge=(u,k)=>{
   const w=u/7-.5
   return pos(w*(.66+k*.16),1.42-k*(.235-.06*run)+k*.055*sin(T*5+u*.44)+abs(w)*k*.08,-.28-k*(.126+run*.165)+w*w*.58)
  }
  for(let k=0;k<5;k++)quad(edge(j,k),edge(j+1,k),edge(j+1,k+1),edge(j,k+1),k===4?gold:j===3?dark:skin,.86+.13*cos(j*2))
 }
 const tail=(k,d)=>pos(-.13-.14*k+.1*cos(k+T*3),1.52-k*.044+.12*sin(k*1.1-T*5)+d,-.28-k*(.23+run*.18))
 for(let k=0;k<6;k++)quad(tail(k,0),tail(k,.2),tail(k+1,.2),tail(k+1,0),k===5?cream:silk)
 tube(pos(0,1.29,0),pos(0,1.56,0),.43,.37,silk,10)
 gem(pos(0,1.33,-.43),.17,gold,.24)
 gem(pos(0,1.33,-.52),.1,orb,.15)
 const casting=p.lock&&['q','e','r'].includes(p.cast),smash=p.lock&&['hit','grab'].includes(p.cast)
 for(const s of [-1,1]){
  const reach=smash&&(p.chain%2?1:-1)===s
  const shoulder=pos(s*.33,1.32,0),elbow=pos(s*.55,1.04+(p.guard?.34:0),.08-s*run*sin(beat)*.22)
  const hand=pos(s*(p.guard?.21:.58),p.guard?1.67:casting?1.68:reach?1.38:1.04+s*.11*cos(T*3),p.guard?.54:casting||reach?.96:.32-s*run*sin(beat)*.38)
  tube(shoulder,elbow,.18,.15,skin);tube(elbow,hand,.23,.19,skin)
  tube(plus(mul(elbow,.24),mul(hand,.76)),hand,.205,.18,gold)
  gem(hand,.16,dark)
  if(s===1){
   const v=plus(hand,[.12*cos(a),.84,.12*sin(a)])
   tube(plus(hand,[-.17*cos(a),-.77,-.17*sin(a)]),v,.046,.069,dark)
   tube(plus(v,[0,-.17,0]),v,.088,.15,gold)
   const tip=plus(v,[0,.27,0]);gem(tip,.165,orb,.29)
   ring(tip,.26,.042,gold,PI/2,a+T,TAU,12);light(tip,.63,orb)
  }
  if(reach){
   const f=clamp(1-p.lock/(p.chain===2?.41:.22),0,1)
   const slash=pos(0,1.22,.58)
   for(let j=0;j<3;j++)ring(slash,1.73-j*.13,.09,j?gold:cream,s*.39,a+PI+s*(f-.5)*2,PI*1.31,26)
   light(hand,1.13,gold)
  }
 }
 tube(pos(0,1.46,0),pos(0,1.98,0),.32,.37,'#1c1738',12)
 for(const s of [-1,1])gem(pos(s*.14,1.69,.303),.054,'#fffaae',.115)
 // Crooked brim, stitched gold band, folded tip and hanging star.
 tube(pos(0,1.92,0),pos(0,2,0),.86,.89,gold,16)
 tube(pos(0,2,0),pos(0,2.13,0),.905,.47,skin,16)
 tube(pos(0,2.1,0),pos(-.065,2.42,-.09),.51,.33,skin,12)
 tube(pos(0,2.11,0),pos(-.034,2.23,-.04),.517,.45,silk,12)
 tube(pos(-.065,2.42,-.09),pos(-.25,2.69,-.23),.34,.19,skin)
 tube(pos(-.25,2.69,-.23),pos(-.63,2.56,-.39),.21,0,skin)
 tube(pos(-.63,2.56,-.39),pos(-.63,2.38,-.39),.014,.014,gold,4)
 gem(pos(-.63,2.34,-.39),.087,gold,.14)
 gem(pos(.06,2.22,-.505),.12,gold,.18)
 if(p.guard){for(let j=0;j<3;j++)ring(pos(0,1.25,0),1.6,.045,mint,j*1.04,T);light(pos(0,1,0),2,mint,.32)}
 if(p.dodge)for(let k=0;k<7;k++)tube(pos(k*.14-.42,.5+.18*k,0),pos(k*.14-.42,.5+.18*k,-2.5),.045,0,cream,4)
}
function spark(a,b,col,w=.12){
 let v=a
 for(let j=1;j<=9;j++){
  const p=j===9?b:a.map((x,k)=>mix(x,b[k],j/9)+.38*sin(j*16+T*47+k*21))
  tube(v,p,w,w*.72,col,4,false);tube(v,p,w*.45,w*.22,cream,4,false);v=p
 }
}
function sigil(p,r,col,rot){
 ring(p,r,.12,col);ring(p,r*.86,.045,cream)
 for(let j=0;j<8;j++){
  const a=rot+j*PI/4,P=(k,b)=>plus(p,[sin(a+b)*r*k,0,cos(a+b)*r*k])
  tri(P(.84,0),P(.55,-.13),P(.55,.13),col)
  gem(P(.96,0),.14,cream,.28)
 }
}
function visuals(g){
 g.players.forEach((p,i)=>mage(p,i))
 boxes.forEach(({x,z},j)=>{
  if(g.down[j])return
  box(x,0,z,1.56,1.62,1.56,'#9b473a')
  for(const s of [-1,1]){
   box(x,.74+s*.63,z,1.65,.18,1.65,gold)
   box(x+s*.55,0,z,.16,1.68,1.61,'#cd7746')
  }
  gem([x,.88,z+.79],.21,cream)
 })
 springs.forEach(({x,z})=>{
  for(let i=0;i<3;i++){const f=(T*1.2+i/3)%1;ring([x,.19+f*1.32,z],1.54-f*.8,.074*(1-f),mint,0,T,TAU,20)}
 })
 shrines.forEach(({x,y,z},j)=>{
  const p=[x,y+1.49+.18*sin(T*3+j),z],col=tints[g.books[j]]
  cyl(x,y+.05,z,.72,.44,indigo,.47)
  gem(p,.42,col,.69,5);ring(p,.64,.06,gold,1.15,T+j,TAU,16);light(p,1.35,col)
 })
 if(g.radius<45){
  ring([0,.17,0],g.radius,.41,'#ff4964',0,0,TAU,100)
  for(let j=0;j<68;j++){const a=j*TAU/68+T*.08;gem([sin(a)*g.radius,2,-cos(a)*g.radius],.1,'#ff548e',3+sin(T+j))}
 }
 for(const o of g.spells){
  const {x,y,z,t,type,c,a}=o,P=[x,y,z],p=g.players[o.i]
  if(type.length===1){
   const tail=k=>[x-sin(a)*k,y-o.dy*k/o.v,z+cos(a)*k]
   light(P,1.8,c)
   if(type==='2'){
    spark(tail(5),P,c,.16)
    for(const s of [-1,1])spark(tail(3.8),plus(P,[s*.46,.46*s,0]),'#fff3fc',.046)
   }
   else if(type==='3')for(let j=0;j<5;j++)ring(tail(j*.52),1.38-j*.25,.135,mint,PI/2,a+sin(T+j)*.2)
   else if(type==='1'){tube(tail(1.7),P,.03,.32,c,5);tube(P,tail(-.72),.32,0,cream,5)}
   else{
    tube(P,tail(3.2),.55,0,'#ff4924',8);gem(P,.62,'#ffbb37');gem(P,.43,'#fffaa6')
    for(let k=0;k<12;k++)gem(plus(tail(k*.25),[.48*sin(k+T*18),.45*cos(k+T*18),.3*sin(k)]),.16,c)
   }
  }else if(type==='02'||type==='12'){
   sigil([x,y+.16,z],5.35,c,t)
   if(type==='02'){
    if(!o.fired){
     const h=21*(1-(t/1.12)**2),q=[x,y+h,z]
     tube(q,[x,y+h+12,z],2.1,.08,'#ff4625')
     gem(q,2.28,'#ff8834');ring(q,2.75,.28,cream,t*7,t*4);light(q,5,gold)
     for(let j=0;j<4;j++)spark(q,plus(q,[3*sin(j*1.6),6,3*cos(j*1.6)]),'#fbb2ff',.07)
    }else for(let j=0;j<28;j++){const a=j*2.4,r=4*j/28;gem([x+sin(a)*r,y+.25,z+cos(a)*r],.38,j%2?gold:c,.8+sin(T*8+j)*.65)}
   }else{
    for(let j=0;j<12;j++){
     const a=j*PI/6,q=[x+sin(a)*4,y,z+cos(a)*4],h=clamp((t-.35)*4,0,1)*5
     if(h>0){const v=plus(q,[-sin(a),h+.6*sin(j*13),-cos(a)]);tube(q,v,.84,0,c,5);if(t>.95)spark(v,[x,y+1,z],'#f4abff')}
    }
   }
  }else if(type==='03'){
   for(let j=0;j<40;j++){
    const u=j/40,a=u*18-t*12,r=1.1+u*3
    gem([x+sin(a)*r,y+7*u,z+cos(a)*r],.12,j%3?cream:gold,.34,4)
   }
   for(let j=0;j<17;j++){const v=j/17;ring([x,y+v*7,z],1+v*3,.4,j%3?c:gold,.17,t*11+j*.48,PI*1.55,24)}
   light([x,y+3,z],5,c)
  }else if(type==='01'){
   for(let j=0;j<9;j++)ring([x,y+1,z],3.9,.112,j%2?cream:'#83efff',j*.38,t+j*.73,PI*1.54)
   sigil([x,y+.17,z],4,cream,t)
  }else if(type==='13'){
   for(let j=0;j<8;j++){
    const v=j*.5;gem([p.x-v*sin(a),p.y+.3,p.z+v*cos(a)],1.55-v*.32,c,2.2-v*.53)
   }
  }else if(type==='23'){
   spark([x,y+1,z],[p.x,p.y+1,p.z],c,.23);light([p.x,p.y+1,p.z],3,c)
  }
 }
 for(const f of g.fx){
  const t=f.t/f.life,r=f.size*(.16+.84*sqrt(t)),P=[f.x,f.y+.25,f.z],col=f.color
  if(f.label)texts.push([plus(P,[0,2.8+t*1.6,0]),f.label,col,1-t*t])
  ring(P,r,(1-t)*.18,col)
  if(f.type==='burst'&&f.size>=4.5){
   for(let j=0;j<12;j++){
    const a=TAU*j/12,d=r*(.75+.28*sin(7*j))
    const q=plus(P,[sin(a)*d,12*t*(1-t)*(.7+.4*cos(j)),cos(a)*d])
    gem(q,.47*(1-t),j%2?indigo:col,.78*(1-t),5)
   }
   ring(plus(P,[0,.67,0]),r*1.45,.3*(1-t),cream)
  }
  if(f.type==='ring')continue
  if(f.type==='cast'){sigil(P,r,col,T*4);continue}
  light(plus(P,[0,1,0]),r*1.65,col,(1-t)*.86)
  for(let j=0;j<18;j++){
   const a=j*2.4,u=[sin(a),abs(sin(a*7))*1.41,cos(a)]
   tube(plus(P,mul(u,r*.48)),plus(P,mul(u,r)),(1-t)*.2,0,j%3?col:cream,4,false)
  }
 }
}
