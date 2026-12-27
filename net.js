// The host is authoritative. Messages carry no code or user-supplied markup.
const protocol='sc3-1',alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
let rivalKit=2,generation=0,peer,rtc,channel,watchdog,transmit,remote={},remoteAt=0,ping=0,lastSent=0,lastPing=0,lastSeen=0,seq=0,lastSeq=-1,previous=null,snapshotAt=0
function disconnect(){
 generation++;clearTimeout(watchdog);transmit=null
 channel?.close();peer?.destroy();rtc?.close()
 channel=peer=rtc=null;remote={};previous=null;seq=0;lastSeq=-1;ping=0
}
function note(s){$('msg').textContent=s}
function timeout(id,ms,reason){
 clearTimeout(watchdog)
 watchdog=setTimeout(()=>{if(generation===id)exit(reason)},ms)
}
const commands=['jump','dash','q','e','r','hit','grab','block','f']
function clean(k){
 const out={x:Math.sign(Number(k.x)||0),z:Math.sign(Number(k.z)||0),a:Number.isFinite(k.a)?k.a%TAU:0,free:k.free===true}
 for(const key of commands)out[key]=k[key]===true
 return out
}
function validate(s){
 return s&&s.players?.length===2&&s.players.every(p=>Number.isFinite(p.x+p.y+p.z+p.a+p.h)&&fusion(p) in fusions&&p.cd)&&Array.isArray(s.fx)&&s.fx.length<=32&&Array.isArray(s.spells)&&s.spells.length<64&&Array.isArray(s.down)&&Array.isArray(s.books)&&s.score?.length===2
}
function bind(ch,native,id){
 if(id!==generation||channel){ch.close();return}
 channel=ch
 const current=()=>id===generation
 const fail=()=>{if(current())exit('Se ha cerrado el canal del duelo. Crea una sala nueva para volver a jugar.')}
 const send=data=>{
  const dc=native?ch:ch.dataChannel
  if(dc?.bufferedAmount>64000)return
  try{ch.send(native?JSON.stringify(data):data)}catch{fail()}
 }
 let opened=false,playing=false
 const open=()=>{
  if(!current()||opened)return
  opened=true;note('Canal abierto. Sincronizando…')
  timeout(id,12000,'El rival no confirmó la partida. Usad la misma versión.')
  send({kind:'hello',v:protocol,side:me,kit:loadout})
 }
 const receive=raw=>{
  if(!current())return
  try{
   if(native&&(typeof raw!=='string'||raw.length>48000))throw Error()
   const m=native?JSON.parse(raw):raw,now=performance.now()
   if(m.kind==='hello'){
    if(m.v!==protocol||m.side===me)return exit('Versión incompatible. Actualizad la página con Ctrl + F5.')
    if(!opened)open()
    if(!playing){
     playing=true;clearTimeout(watchdog);lastSeen=lastPing=now;lastSent=0
     rivalKit=Number.isInteger(m.kit)&&m.kit>=0&&m.kit<6?m.kit:2;transmit=send;start('p2p')
    }
    return
   }
   if(!playing)return
   lastSeen=now
   if(m.kind==='ping'){send({kind:'pong',at:m.at});return}
   if(m.kind==='pong'){ping=clamp(Math.round(now-m.at),0,9999);return}
   if(!Number.isSafeInteger(m.seq)||m.seq<=lastSeq)return
   lastSeq=m.seq
   if(me&&m.kind==='state'){
    if(!validate(m.s))throw Error()
    previous=g.round===m.s.round&&g.t<=m.s.t?g:null
    snapshotAt=now;g=m.s
   }else if(!me&&m.kind==='keys'){
    remote=clean(m.k);remoteAt=now
   }
  }catch{exit('El rival envió datos incompatibles. Actualizad los dos el juego.')}
 }
 if(native){
  ch.onopen=open;ch.onmessage=e=>receive(e.data);ch.onclose=ch.onerror=fail
  if(ch.readyState==='open')open()
 }else{
  ch.on('open',open);ch.on('data',receive);ch.on('close',fail);ch.on('error',fail)
  if(ch.open)open()
 }
}
function networkTick(now,k){
 if(!transmit)return
 if(now-lastSeen>18000)return exit('No se han recibido datos del rival durante 18 segundos.')
 if(now-lastPing>1100){lastPing=now;transmit({kind:'ping',at:now})}
 if(now-lastSent>=30&&transmit){
  lastSent=now
  transmit(me?{kind:'keys',seq:++seq,k}:{kind:'state',seq:++seq,s:g})
 }
}
function smoothState(now){
 if(!me||!previous||!g||g.end)return g
 const f=clamp((now-snapshotAt)/34,0,1)
 return {...g,players:g.players.map((p,i)=>{
  const old=previous.players[i]
  if(dist(old,p)>5)return p
  return {...p,x:mix(old.x,p.x,f),y:mix(old.y,p.y,f),z:mix(old.z,p.z,f),a:old.a+delta(old.a,p.a)*f}
 })}
}
async function loadPeer(){
 if(window.Peer)return
 for(const url of ['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js']){
  try{await new Promise((ok,no)=>{
   const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no
   const t=setTimeout(()=>{s.remove();no()},5000);s.addEventListener('load',()=>clearTimeout(t))
   document.head.append(s)
  })}catch{}
  if(window.Peer)return
 }
 throw Error('cdn')
}
const manualOption='<details><summary>Conexión directa sin código corto</summary><p>Intercambia dos textos por un chat privado. Pueden incluir direcciones de red.</p><button id="manual">Usar WebRTC manual</button></details>'
function room(host,code=''){
 audio();disconnect();me=host?0:1
 show('<h2>'+(host?'Crear sala':'Unirme a una sala')+'</h2>'+(host?'<div id="status"></div>':'<form id="enter"><input autocomplete="off" id="code" maxlength="6" placeholder="6 caracteres" required><p></p><button class="gold">Conectar</button></form>')+manualOption)
 $('manual').onclick=()=>manualRoom(host)
 if(host)shortRoom(true)
 else{
  $('code').value=code;$('code').focus()
  $('enter').onsubmit=e=>{e.preventDefault();shortRoom(false)}
 }
}
async function shortRoom(host){
 disconnect();const id=generation
 const code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join(''):$('code').value.trim().toUpperCase()
 if(code.length!==6||[...code].some(k=>!alphabet.includes(k)))return note('Usa los seis caracteres del anfitrión.')
 const fail=reason=>{
  if(id!==generation||transmit)return
  disconnect();note(reason)
  if(host){$('status').innerHTML='<button id="retry">Reintentar</button>';$('retry').onclick=()=>room(true)}
 }
 note('Contactando con el servicio de salas…')
 try{
  await loadPeer();if(id!==generation)return
  const name=protocol+'-'+code
  const peerConfig={secure:true}
  peer=new Peer(host?name:undefined,peerConfig)
  timeout(id,20000,'El servicio de salas no responde. Prueba la opción manual.')
  peer.on('error',e=>fail(({
   'peer-unavailable':'No encuentro esa sala. Verificad el código y que siga abierta.',
   'unavailable-id':'El código está ocupado. Genera otro.',
   'webrtc':'WebRTC no logró establecer la conexión. Prueba otra red.',
   'network':'Fallo de red al conectar con el servicio de salas.'
  })[e.type]||'No se pudo abrir la sala ('+e.type+'). Prueba la opción manual.'))
  peer.on('disconnected',()=>{if(id===generation&&!transmit&&!channel)fail('Se perdió la conexión con el servicio de salas.')})
  peer.on('connection',ch=>{
   if(!host||channel||id!==generation){ch.close();return}
   note('Rival encontrado. Negociando WebRTC…');timeout(id,24000,'No se pudo abrir el canal WebRTC. Probad otra red.')
   bind(ch,false,id)
  })
  peer.on('open',()=>{
   if(id!==generation)return
   clearTimeout(watchdog)
   if(host){
    $('status').innerHTML='<output id="roomCode">'+code+'</output><p>Comparte este código. Mantén esta pestaña abierta.</p><button id="copy">Copiar invitación</button>'
    $('copy').onclick=async()=>{
     const invite=location.protocol==='https:'?location.href.split('#')[0]+'#sala='+code:code
     try{await navigator.clipboard.writeText(invite);$('copy').textContent='Copiado'}catch{note(invite)}
    }
    note('Esperando al segundo mago…')
   }else{
    note('Buscando al anfitrión…')
    timeout(id,24000,'No se pudo abrir el canal WebRTC. Verificad la red y el código.')
    bind(peer.connect(name,{reliable:true,serialization:'json'}),false,id)
   }
  })
 }catch{fail('No se pudo cargar PeerJS. Usa la conexión manual.')}
}
async function manualRoom(host){
 disconnect();const id=generation
 show('<h2>WebRTC manual</h2><section id="out" hidden><p>'+(host?'1. Envía la invitación a tu rival.':'2. Envía esta respuesta al anfitrión.')+'</p><textarea id="offer" readonly></textarea><button id="copy">Copiar</button></section><section id="in"><p>'+(host?'2. Pega la respuesta de tu rival.':'1. Pega la invitación.')+'</p><textarea id="incoming"></textarea><p></p><button class="gold" id="accept">'+(host?'Entrar':'Generar respuesta')+'</button></section>')
 const pc=rtc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]})
 $('copy').onclick=async()=>{$('offer').select();try{await navigator.clipboard.writeText($('offer').value);$('copy').textContent='Copiado'}catch{note('Pulsa Ctrl+C')}}
 pc.onconnectionstatechange=()=>{if(id===generation&&pc.connectionState==='failed')exit('La red no permite una conexión directa. Prueba la sala por código.')}
 async function local(){
  note('Buscando rutas de red…');await pc.setLocalDescription()
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()}
   setTimeout(resolve,6000)
  })
  if(id!==generation||transmit)return
  if(!pc.localDescription.sdp.includes('a=candidate:'))return note('No hay rutas de red disponibles. Prueba la sala por código.')
  $('offer').value=btoa(JSON.stringify(pc.localDescription));$('out').hidden=false;note('')
 }
 $('accept').onclick=async()=>{
  try{
   const desc=JSON.parse(atob($('incoming').value.trim()))
   if(desc.type!==(host?'answer':'offer'))throw Error()
   await pc.setRemoteDescription(desc)
   if(id!==generation)return
   $('in').hidden=true
   if(!host)await local()
   else if(!transmit){note('Conectando…');timeout(id,25000,'No hay una ruta directa entre equipos. Prueba la sala por código.')}
  }catch{if(id===generation)note('Texto incorrecto. Copia la invitación completa.')}
 }
 if(host){bind(pc.createDataChannel('duel'),true,id);await local()}
 else pc.ondatachannel=e=>bind(e.channel,true,id)
}
