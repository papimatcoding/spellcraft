let seed=367
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const stone='#ffe1b3',trim='#e5a450',indigo='#454374',roof='#226e91',dark='#292849',mint='#78ffdf'
function tree(x,y,z,s){
 cyl(x,y+.012,z,2.4*s,.02,'#398171',2.4*s,10)
 const base=[x,y,z]
 tube(base,[x+.13*s,y+3.9*s,z],.41*s,.17*s,'#703c49')
 for(let j=0;j<7;j++){
  const a=j*2.4,t=j===6?0:1.55*s,p=[x+cos(a)*t,y+(3.2+j*.39)*s,z+sin(a)*t]
  tube([x,y+s*1.6,z],p,.18*s,.08*s,'#703c49',5)
  const [X,Y,Z]=p,r=s*(1.4+rand()*.65),col=['#b43e63','#de475b','#ff715b','#ff9b66'][j>>1]
  cyl(X,Y-r*.55,Z,r*.55,r*.57,col,r,7);cyl(X,Y,Z,r,r*.75,col,.3*r,7)
 }
}
function tower(x,y,z,r,h,style=0){
 const col=style?'#d45660':roof
 cyl(x,y,z,r,h,stone,r*.84,10)
 for(const i of [.14,.73,.96])cyl(x,y+h*i,z,r*1.05,.42,trim,r,10)
 for(let j=0;j<8;j++){
  const a=TAU*j/8
  box(x+sin(a)*r*.9,y+h*.49,z-cos(a)*r*.9,r*.3,h*.21,.22,indigo,a)
 }
 y+=h
 cyl(x,y,z,r*1.36,r*.49,col,r*.95,10)
 cyl(x,y+r*.49,z,r*.95,r*2.1,col,.12*r,10)
 cyl(x,y+r*2.55,z,r*.17,r*1.1,trim,0)
 gem([x,y+r*3.23,z],r*.23,'#fff797',r*.36)
 tri([x,y+r*3.2,z],[x+r*1.75,y+r*3,z],[x,y+r*2.68,z],'#fa5b60')
}
function arch(x,y,z,a,s){
 const X=(i)=>x+cos(a)*s*i,Z=i=>z+sin(a)*s*i
 for(const i of [-1,1]){
  const u=X(3*i),v=Z(3*i)
  box(u,y,v,1.42*s,7*s,1.4*s,stone,a)
  for(const k of [0,1.1,5.6,6.6])box(u,y+k*s,v,1.7*s,.36*s,1.64*s,k?trim:indigo,a)
  gem([u,y+8.45*s,v],.48*s,mint,.95*s)
 }
 box(x,y+7*s,z,9*s,.52*s,2*s,trim,a)
 box(x,y+7.5*s,z,9.7*s,.48*s,2.5*s,roof,a)
 gem([x,y+7.35*s,z],.9*s,trim,1.36*s)
 gem([x-sin(a)*1.12*s,y+7.35*s,z+cos(a)*1.12*s],.55*s,mint,.9*s)
}
function build(){
 // Floating citadels and distant mountain silhouettes
 for(let i=0;i<52;i++){
  const a=TAU*i/52,r=105+rand()*65,y=-28+rand()*44
  const x=sin(a)*r,z=cos(a)*r
  cyl(x,-61,z,20+rand()*15,y+61,'#596198',rand()*7,7)
  if(i%3===0)tower(x,y,z,4,8+rand()*11)
 }
 for(let i=0;i<13;i++){
  const a=i*TAU/13,r=69+rand()*28,x=sin(a)*r,z=-cos(a)*r,y=-8+rand()*24
  cyl(x,y-17,z,1,17,indigo,10,7);cyl(x,y,z,10,.65,'#71b98a',10.3,9)
  tower(x,y,z,3.8,11+rand()*14,i%3===0)
  tower(x-5,y,z+1,2.2,7)
  if(i%2===0)ring([x,y+14,z],15,.42,'#ffe7a0',PI/2,-a)
  for(let k=0;k<5;k++)gem([x+rand()*29-14,y-7-rand()*12,z+rand()*24-12],1+rand()*2,indigo,3)
 }
 cyl(0,-14,0,38,13.97,'#9b6685',46,80)
 cyl(0,-.045,0,46,.045,'#6dc29a',46,90)
 for(let i=0;i<84;i++){
  const a=TAU*i/84,x=sin(a)*45.5,z=-cos(a)*45.5
  box(x,-.2,z,3.42,.55,1.12,stone,a)
  if(i%7===0)arch(x,0,z,a,1.1)
  else if(i%3===0)tree(x,0,z,1.25)
 }
 for(let i=0;i<1100;i++){
  const a=rand()*TAU,r=11+rand()*33,x=sin(a)*r,z=cos(a)*r
  if(min(abs(x),abs(z))<4.2)continue
  const h=.14+rand()*.43
  tri([x-.14,0,z],[x+.09,0,z+.1],[x+.2,h,z],i%6?'#329c7e':'#ffce84')
  if(i%9===0)gem([x,h,z],.14,'#fff3ad')
 }
 for(let i=-14;i<=14;i++)for(let j=-1;j<=1;j++){
  for(const q of [0,1]){
   const x=(q?j:i)*3,z=(q?i:j)*3
   if(q&&abs(i)<2)continue
   box(x,-.12,z,2.98,.14,2.98,['#ddbc9e','#f7d8b6','#efd1b5'][Math.floor(rand()*3)])
  }
 }
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   for(const [x,z,r] of [[15,8,1.14],[31,14,1.4],[9,27,.88],[23,33,1.22],[37,10,.92]])tree(x*s,0,z*t,r)
   tower(33*s,0,23*t,3,9,1)
  }
  arch(0,3,s*34,0,1.45)
  arch(34*s,6,0,PI/2,1.28)
 }
 cyl(0,.025,0,10,.035,'#504c79',10,64)
 for(const [r,w,col] of [[9.97,.45,trim],[9.1,.1,stone],[7.8,.14,trim],[4,.13,stone],[3.6,.24,trim]])ring([0,.067,0],r,w,col,0,0,TAU,80)
 for(let i=0;i<16;i++){
  const a=i*PI/8,p=(d,b=0)=>[sin(a+b)*d,.072,-cos(a+b)*d]
  tri(p(8.95),p(8.24,-.05),p(8.24,.05),mint)
  tri(p(i%2?5:7.6),p(1,-.38),p(1,.38),i%2?trim:stone)
 }
 for(const t of tiers){
  const {x,z,w,d,h,kind}=t,b=kind==='bridge'?h-.65:0
  box(x,b,z,w,h-b,d,kind==='bridge'?indigo:stone)
  box(x,h-.63,z,w+.22,.47,d+.22,roof)
  box(x,h-.17,z,w+.36,.19,d+.36,trim)
  box(x,h+.02,z,w-.25,.02,d-.25,'#eba982')
  for(let k=1;k<w;k+=1.3)box(x-w/2+k,h+.045,z,.04,.01,d-.4,'#c8796a')
  if(kind==='bridge')continue
  box(x,.02,z,w+.15,.4,d+.15,indigo)
  for(const s of [-1,1]){
   for(const u of [-1,1]){
    box(x+s*(w/2-.23),.17,z+u*(d/2-.23),.64,h-.44,.64,'#df9f78')
   }
   if(h>=3){
    for(let k=-1;k<=1;k++){
     box(x+w*.29*k,.6,z+s*d/2,.87,h-1.6,.15,indigo)
     box(x+w*.29*k,.87,z+s*d/2,.24,h-2.2,.19,'#ffb040')
     box(x+s*w/2,.6,z+d*.29*k,.14,h-1.6,.91,indigo)
    }
   }
  }
 }
 for(const o of springs){
  cyl(o.x,.04,o.z,1.75,.09,indigo,1.75,16)
  ring([o.x,.14,o.z],1.65,.18,mint)
  for(let k=0;k<6;k++){
   const a=k*PI/3
   tri([o.x+sin(a)*1.4,.15,o.z+cos(a)*1.4],[o.x+sin(a+.3)*.65,.15,o.z+cos(a+.3)*.65],[o.x+sin(a-.3)*.65,.15,o.z+cos(a-.3)*.65],mint)
  }
 }
 return bake()
}
const city=build()
