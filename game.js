const kits=['02','03','12','13','23','01']
let loadout=0
let mode='',g=null,me=0,keys={},taps={},muted=false,audioCtx,acc=0,last=performance.now(),heard=0,seenRound=0
function audio(){
 if(!window.AudioContext)return
 audioCtx??=new AudioContext();audioCtx.resume()
}
function sound(freq,duration=.18,type='triangle',volume=.1,end=.25){
 if(muted||!audioCtx)return
 const c=audioCtx,o=c.createOscillator(),gain=c.createGain(),t=c.currentTime
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*end,t+duration)
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(gain);gain.connect(c.destination);o.start();o.stop(t+duration)
}
function hear(){
 if(seenRound!==g.round){seenRound=g.round;heard=0}
 for(const f of g.fx)if(f.id>heard){
  heard=f.id
  if(f.type==='cast'){sound(240,.4,'sine',.13,3);sound(122,.32,'triangle',.1,2)}
  else if(f.type==='ring')sound(143,.26,'sine',.11,2.4)
  else{
   sound(125,.32,'sine',.28);sound(195,.16,'sawtooth',.045)
   if(dist(g.players[me],f)<9)shake=min(.21,.045*f.size)
  }
 }
}
function show(html){$('body').innerHTML=html;note('');if(!$('panel').open)$('panel').showModal()}
function exit(reason){
 disconnect();$('panel').close();$('home').hidden=false;$('exit').hidden=true
 keys={};taps={};g=null;me=0;mode='';document.exitPointerLock?.()
 if(reason)show('<h2>Conexión interrumpida</h2><p>'+reason+'</p>')
}
function resetLab(index){
 g=spawn();g.t=1;g.players[0].z=index===5?1:7;g.players[1].z=-3
 const key=kits[index]
 g.players[0].m=[+key[0],+key[1]]
 yaw=0;heard=0
}
function start(next){
 mode=next;g=spawn();keys={};taps={};acc=0;heard=0;seenRound=0;free=false
 pitch=.26;yaw=me?PI:0;zoom=8
 if(next!=='lab'){
  g.kits=[loadout,2]
  if(next==='p2p'){g.kits[me]=loadout;g.kits[1-me]=rivalKit}
  g.kits=g.kits.map(n=>kits[n])
  g.players.forEach((p,i)=>p.m=Array.from(g.kits[i],Number))
 }
 if(mode==='lab')resetLab(0)
 $('panel').close();$('home').hidden=true;$('exit').hidden=false
 $('exit').classList.toggle('shared',next==='local')
 sound(530);last=performance.now()
}
$('sound').onclick=()=>{audio();muted=!muted;$('sound').textContent='♫　Sonido '+(muted?'no':'sí');sound(450)}
$('bot').onclick=()=>{audio();start('bot')}
$('lab').onclick=()=>{audio();start('lab')}
$('local').onclick=()=>{
 audio();show(`<h2>Dos en un teclado</h2><p>La cámara se eleva para manteneros a ambos en pantalla.</p>
 <p><strong>Sol</strong>　WASD · Espacio para saltar · Shift izquierdo para esquivar · C golpe · V agarre · X bloqueo · Q y E magia · R fusión · F altar.</p>
 <p><strong>Luna</strong>　Flechas · Enter para saltar · Shift derecho para esquivar · J golpe · K agarre · L bloqueo · U e I magia · O fusión · P altar.</p>
 <button class="gold" id="fight">¡Al duelo!</button>`)
 $('fight').onclick=()=>start('local')
}
$('help').onclick=()=>show(`<h2>Duelo en la ciudadela</h2>
<p>Gana tres rondas. Si se agota el tiempo gana quien conserve más salud. El círculo empieza a cerrarse tras 43 segundos.</p>
<p><strong>WASD</strong> moverte · <strong>Espacio ×2</strong> doble salto · <strong>Shift</strong> esquiva. Usa los círculos turquesa para impulsarte. <strong>Tab</strong> alterna entre fijar al rival y cámara libre con ratón. Rueda para acercar la cámara.</p>
<p><strong>Clic izquierdo / J</strong> encadena tres golpes. Desde arriba, golpea al caer para estrellarte contra el suelo. <strong>Clic derecho / K</strong> lanza al rival y rompe su defensa. <strong>Ctrl / L</strong> bloquea. Si lo pulsas justo al recibir el impacto, aturdes al atacante.</p>
<p><strong>Q y E</strong> lanzan los elementos. <strong>R</strong> los fusiona. <strong>F</strong> junto a un cristal sustituye el primer elemento y mueve el segundo a Q.</p>
<details><summary>Las seis fusiones</summary>${['02','03','12','13','23','01'].map((k,i)=>'<p><strong>'+(i+1)+' · '+fusions[k][0]+'</strong><br>'+schools[k[0]]+' + '+schools[k[1]]+' · '+fusions[k][1]+'</p>').join('')}</details>${location.hostname==='papimatcoding.github.io'?'<p><a style="color:#ffdc91" href="./index.html" download="Spellcraft-3D.html">Descargar el juego en HTML</a></p>':''}`);
$('equip').onclick=()=>{
 show('<h2>Fusión inicial</h2><p>Elige tu pareja de elementos para cada ronda. Los altares te permiten cambiarla durante el duelo.</p><div class="loadouts">'+kits.map((k,i)=>'<button data-kit="'+i+'">'+fusions[k][0]+'<small>'+schools[k[0]]+' + '+schools[k[1]]+'</small>'+fusions[k][1]+'</button>').join('')+'</div>')
 document.querySelectorAll('[data-kit]').forEach(btn=>btn.onclick=()=>{
  loadout=+btn.dataset.kit;$('equip').textContent='✧　'+fusions[kits[loadout]][0];$('panel').close()
 })
}
$('host').onclick=()=>room(true);$('join').onclick=()=>room(false)
$('back').onclick=$('exit').onclick=()=>exit()
$('panel').oncancel=e=>{e.preventDefault();exit()}
function press(code,on){
 if(on&&!keys[code])taps[code]=performance.now()+105
 keys[code]=on
}
function held(code){return !!keys[code]||taps[code]>performance.now()}
function input(second=false){
 const local=mode==='local'
 const map=second?['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','ShiftRight','KeyU','KeyI','KeyO','KeyJ','KeyK','KeyL','KeyP']:['KeyD','KeyA','KeyW','KeyS','Space','ShiftLeft','KeyQ','KeyE','KeyR','KeyC','KeyV','KeyX','KeyF']
 const k={x:+held(map[0])-+held(map[1]),z:+held(map[2])-+held(map[3]),a:local?0:yaw,free:free&&!local}
 commands.forEach((v,j)=>k[v]=held(map[j+4]))
 k.jump=!!taps[map[4]]&&taps[map[4]]>performance.now()
 if(!local){
  k.hit||=held('KeyJ')||held('Mouse0');k.grab||=held('KeyK')||held('Mouse2')
  k.block||=held('ControlLeft')||held('KeyL');k.dash||=held('ShiftRight')
 }
 return k
}
onkeydown=e=>{
 if(!g)return
 if(e.code==='Escape'){exit();return}
 if(e.code==='Enter'&&!me&&g.score.includes(3)){start(mode);return}
 if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ControlLeft'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(e.code==='Tab'&&mode!=='local'){
  free=!free
  if(free)canvas.requestPointerLock?.()?.catch(()=>{})
  else document.exitPointerLock?.()
 }
 if(mode==='lab'){
  if(/^Digit[1-6]$/.test(e.code))resetLab(+e.key-1)
  if(e.code==='KeyT')resetLab(max(0,['02','03','12','13','23','01'].indexOf(fusion(g.players[0]))))
 }
 press(e.code,true)
}
onkeyup=e=>press(e.code,false)
onblur=()=>{keys={};taps={}}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{if(g)press('Mouse'+e.button,true)}
onmouseup=e=>press('Mouse'+e.button,false)
onmousemove=e=>{
 if(g&&free){
  yaw+=clamp(e.movementX,-120,120)*.003
  pitch=clamp(pitch+e.movementY*.003,-.31,1.04)
 }
}
canvas.onwheel=e=>{zoom=clamp(zoom+Math.sign(e.deltaY)*.6,4.4,12)}
function simulation(){
 const now=performance.now(),dt=min(.2,(now-last)/1000);last=now
 if(!g)return
 const k=input()
 if(!me){
  acc+=dt
  while(acc>=1/60){
   let other=mode==='bot'?cpu(g):mode==='local'?input(true):mode==='p2p'&&now-remoteAt<450?remote:{}
   if(mode==='lab'){g.t=1;for(const p of g.players)if(!p.h)p.h=120;g.players[0].cd.r=min(g.players[0].cd.r,3.4)}
   step(g,[k,other])
   if(mode==='lab'&&g.end){g.end=0;g.score=[0,0];g.players[1].h=120}
   if(k.jump){delete taps.Space;k.jump=false}
   if(other.jump){delete taps.Enter;other.jump=false}
   acc-=1/60
  }
 }
 const sent=lastSent
 networkTick(now,k)
 if(me&&sent!==lastSent&&k.jump)delete taps.Space
}
let drawn=performance.now()
function frame(now){
 const dt=clamp((now-drawn)/1000,0,.1);drawn=now
 if(g)hear()
 draw(smoothState(now),me,mode,dt)
 requestAnimationFrame(frame)
}
setInterval(simulation,1000/90)
requestAnimationFrame(frame)
if(/^#sala=[A-Z2-9]{6}$/.test(location.hash))room(false,location.hash.slice(6))
