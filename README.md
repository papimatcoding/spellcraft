# Spellcraft · Las islas del ocaso

Duelo 3D para navegador de escritorio. Abre index.html en Chrome o Edge con WebGL 2, o usa Live Server. El modo individual y el teclado compartido funcionan sin red. El laboratorio permite comparar las seis fusiones con las teclas 1–6, R y T.

## Controles

El botón central inferior del menú elige tu fusión inicial. WASD para moverte, espacio dos veces para saltar, Shift para esquivar, Tab para cambiar de cámara y rueda para acercarla. Clic izquierdo o J encadena golpes y permite caer en picado. Clic derecho o K lanza al rival. Ctrl o L bloquea y permite hacer parry. Q y E lanzan hechizos. R combina tus dos elementos. F junto a un altar cambia la pareja. Esc vuelve al menú. Gana tres rondas y pulsa Enter para la revancha.

## Red

El anfitrión crea una sala y comparte el código de seis caracteres o un enlace de invitación. El invitado debe pulsar Conectar. Ambas pestañas deben permanecer activas. La simulación del anfitrión corre a 60 pasos por segundo. El invitado interpola los estados recibidos. Si falla el servicio de salas, ambos jugadores pueden escoger el intercambio manual de invitación y respuesta.

El modo por código carga PeerJS 1.5.5 desde jsDelivr o unpkg y usa PeerServer Cloud. El modo manual usa STUN de Google y Cloudflare. Comparte las invitaciones solo con personas de confianza. Los navegadores pueden intercambiar direcciones IP. No hay un TURN propio ni garantías para NAT restrictivo. La CI prueba dos clientes de Chrome con un PeerServer local, y repite el duelo en la URL publicada usando el servicio público. Ambos clientes comparten una máquina. Esto no prueba dos proveedores de Internet distintos.

## Desarrollo

- world.js contiene las reglas, alturas y colisiones.
- engine.js, city.js, magic.js y camera.js generan la geometría, los efectos y la interfaz.
- net.js y game.js gestionan la sesión, la simulación y los controles.
- node test.cjs ejecuta pruebas de reglas. node build.cjs empaqueta dist/index.html autocontenido para Pages.
- El workflow de Pages publica la carpeta dist. La comprobación de WebRTC es independiente del despliegue.

## Referencias de diseño

- [Iron Galaxy sobre movilidad vertical y combate cercano](https://blog.playstation.com/2021/12/09/introducing-rumbleverse-a-new-brawler-royale-from-iron-galaxy/). Los impulsores y la caída ofensiva permiten convertir altura en ataque.
- [Proletariat sobre la interacción entre hechizos](https://80.lv/articles/spellbreak-developing-a-magic-battle-royale-rpg). Las fusiones alteran el espacio, la defensa y la movilidad.
- [PeerJS](https://peerjs.com/client/api/peer) y [MDN sobre ICE](https://developer.mozilla.org/en-US/docs/Glossary/ICE).

Arte, personajes, geometría, efectos y sonidos sintetizados originales.
