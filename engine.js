// Two triangle batches: baked scenery and articulated meshes. The sky is a fullscreen pass.
const $=id=>document.getElementById(id),canvas=$('view'),gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
const hud=$('hud'),ctx=hud.getContext('2d')
if(!gl){$('problem').hidden=false;throw Error('WebGL 2 no disponible')}
function program(v,f){
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 return p
}
const shared='uniform mat3 basis;uniform float aspect;uniform float lens;'
const mesh=program(shared+`
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 tint;
 uniform vec3 eye;
 out vec3 col;
 void main(){
  vec3 p=(point-eye)*basis;
  gl_Position=vec4(p.x*lens/aspect,p.y*lens,p.z*1.0006-.161,p.z);
  float mist=smoothstep(23.,148.,p.z);
  col=mix(tint,vec3(.75,.72,.90),mist*.89);
 }`,`in vec3 col;out vec4 frag;void main(){frag=vec4(col,1.);}`)
const sky=program(`out vec2 uv;
 void main(){uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(uv,0.,1.);}`,shared+`
 in vec2 uv;out vec4 frag;
 uniform float time;
 float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.9898,78.233)))*43758.54);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec3 d=normalize(basis*vec3(uv.x*aspect,uv.y,lens));
  float y=max(0.,d.y);
  vec3 c=mix(vec3(1.,.809,.684),vec3(.28,.65,.86),smoothstep(-.04,.36,y));
  c=mix(c,vec3(.105,.18,.52),smoothstep(.26,.86,y));
  float h=length(d-normalize(vec3(.44,.35,-1.)));
  c+=vec3(1.,.69,.32)*(.25*exp(-h*4.)+.36*exp(-h*14.)+.86*(1.-smoothstep(.093,.095,h)));
  vec2 q=d.xz/(abs(d.y)+.07)*1.6+vec2(time*.013,0.);
  float n=noise(q)*.6+noise(q*2.7)*.26+noise(q*6.2)*.14;
  c=mix(c,mix(vec3(.99,.78,.78),vec3(1.,.98,.85),smoothstep(.61,.72,n)),smoothstep(.55,.64,n)*.93);
  c=mix(c,vec3(.83,.71,.88),smoothstep(.0,.45,-d.y));
  frag=vec4(c,1.);
 }`)
let W,H,cam,basis,lens=1.48,T=0,buf=new Float32Array(4000000),cursor=0
const scenery=gl.createBuffer(),moving=gl.createBuffer(),palette=new Map()
function rgb(hex){
 if(!palette.has(hex)){
  const n=parseInt(hex.slice(1),16)
  palette.set(hex,[(n>>16)/255,(n>>8&255)/255,(n&255)/255])
 }
 return palette.get(hex)
}
const pt=(x,y,z)=>[x,y,z],plus=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>mul(a,1/(hypot(...a)||1)),up=[0,1,0]
function vertex(p,col,f){
 if(cursor+6>buf.length){let more=new Float32Array(buf.length*2);more.set(buf);buf=more}
 for(let i=0;i<3;i++)buf[cursor++]=p[i]
 buf[cursor++]=col[0]*f;buf[cursor++]=col[1]*f;buf[cursor++]=col[2]*(.36+.64*f)
}
function tri(a,b,c,col,f=1){
 const tint=rgb(col);vertex(a,tint,f);vertex(b,tint,f);vertex(c,tint,f)
}
function quad(a,b,c,d,col,f=1){tri(a,b,c,col,f);tri(a,c,d,col,f)}
function box(x,y,z,w,h,d,col,a=0){
 const X=cos(a)*w/2,Z=sin(a)*w/2,B=sin(a)*d/2,D=cos(a)*d/2
 const b=[[x-X+B,y,z-Z-D],[x+X+B,y,z+Z-D],[x+X-B,y,z+Z+D],[x-X-B,y,z-Z+D]]
 const top=b.map(p=>[p[0],y+h,p[2]])
 quad(...top,col,1.08);quad(...b,col,.51)
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(b[i],b[j],top[j],top[i],col,.76+.18*sin(a+i*PI/2-.6))}
}
function tube(a,b,r,s,col,n=8,lit=true){
 const axis=unit(sub(b,a)),u=unit(cross(axis,abs(axis[1])>.98?[0,0,1]:up)),v=cross(axis,u)
 let last,old
 for(let j=0;j<=n;j++){
  const t=TAU*j/n,k=plus(mul(u,cos(t)),mul(v,sin(t))),p=plus(a,mul(k,r)),q=plus(b,mul(k,s))
  if(j){
   const f=lit?.79+.22*cos(t-.65):1
   if(r)tri(last,p,q,col,f)
   if(s)tri(last,q,old,col,f)
   if(r)tri(a,last,p,col,lit?.62:1)
   if(s)tri(b,q,old,col,lit?1.06:1)
  }
  last=p;old=q
 }
}
function cyl(x,y,z,r,h,col,s=r,n=12){tube([x,y,z],[x,y+h,z],r,s,col,n)}
function gem(p,r,col,h=r,n=7){const [x,y,z]=p;cyl(x,y-h,z,0,h,col,r,n);cyl(x,y,z,r,h,col,0,n)}
function ring(p,r,w,col,tilt=0,rot=0,arc=TAU,n=48){
 let a,b
 for(let j=0;j<=n;j++){
  const t=arc*j/n,X=cos(t),Y=sin(t)*sin(tilt),Z=sin(t)*cos(tilt)
  const k=[X*cos(rot)-Z*sin(rot),Y,X*sin(rot)+Z*cos(rot)],q=plus(p,mul(k,r)),s=plus(p,mul(k,r-w))
  if(j)quad(a,b,s,q,col)
  a=q;b=s
 }
}
function bake(){gl.bindBuffer(gl.ARRAY_BUFFER,scenery);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,cursor),gl.STATIC_DRAW);const count=cursor/6;cursor=0;return count}
function project(p){
 const d=sub(p,cam),z=dot(d,basis[2])
 if(z<.2)return null
 return [W/2+H*.5*lens*dot(d,basis[0])/z,H/2-H*.5*lens*dot(d,basis[1])/z,H*.5*lens/z,z]
}
function camera(eye,target){
 cam=eye;const f=unit(sub(target,eye)),r=unit(cross(f,up));basis=[r,cross(r,f),f]
}
function render(count){
 const scale=min(1.5,devicePixelRatio,1680/innerWidth)
 W=innerWidth;H=innerHeight
 if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);hud.width=W;hud.height=H
 }
 gl.viewport(0,0,canvas.width,canvas.height)
 function use(p){
  gl.useProgram(p);gl.uniformMatrix3fv(gl.getUniformLocation(p,'basis'),false,basis.flat())
  gl.uniform1f(gl.getUniformLocation(p,'lens'),lens);gl.uniform1f(gl.getUniformLocation(p,'aspect'),W/H)
 }
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);use(sky);gl.uniform1f(gl.getUniformLocation(sky,'time'),T)
 gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);use(mesh)
 gl.uniform3fv(gl.getUniformLocation(mesh,'eye'),cam)
 for(const batch of [scenery,moving]){
  gl.bindBuffer(gl.ARRAY_BUFFER,batch)
  if(batch===moving)gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,cursor),gl.DYNAMIC_DRAW)
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  gl.drawArrays(gl.TRIANGLES,0,batch===moving?cursor/6:count)
 }
 cursor=0;ctx.clearRect(0,0,W,H)
}
