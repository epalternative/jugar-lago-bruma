// 72 bits aleatorios y un carácter de control para detectar errores al teclear.
// Los enlaces anteriores conservan sus 24 dígitos hexadecimales.
const roomCodes = (() => {
  const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const prefix='b2a001';
  function create(){
    return prefix+Array.from(crypto.getRandomValues(new Uint8Array(9)),v=>v.toString(16).padStart(2,'0')).join('');
  }
  function format(id){
    if(!id.startsWith(prefix))return id.match(/.{4}/g).join('-');
    let n=BigInt('0x'+id.slice(prefix.length)), text='';
    for(let i=0;i<15;i++){
      text=alphabet[Number(n%32n)]+text;
      n>>=5n;
    }
    const check=Array.from(text).reduce((s,c)=>(s*3+alphabet.indexOf(c))%32,0);
    return (text+alphabet[check]).match(/.{4}/g).join('-');
  }
  function parse(value){
    const raw=value.replace(/[\s-]/g,'').toUpperCase();
    if(/^[A-F0-9]{24}$/.test(raw))return raw.toLowerCase();
    const text=raw.replace(/O/g,'0').replace(/[IL]/g,'1');
    if(text.length!==16 || !/^[0-3]/.test(text))return '';
    let n=0n;
    for(const c of text.slice(0,15)){
      const digit=alphabet.indexOf(c);
      if(digit<0)return '';
      n=n*32n+BigInt(digit);
    }
    const id=prefix+n.toString(16).padStart(18,'0');
    return format(id).replaceAll('-','')===text?id:'';
  }
  return {create,format,parse};
})();

// Una sala es opcional. No se envían partidas al servidor.
function makeFriends({ radioBeep, rendezvous, world, takeSeat,seatPeer,handsUp, myLot,syncLots,canArena,enterArena,leaveArena,arenaInput,updateArena,remotePose,loc,fishing,toolsForPeer,trophy, T, scene, cam, boat, person, characters, clothes, snapshot, canOpen, pause, toast, myHome, visiting, visitHome, exitVisit, hasHome, setClock, canRace, race, stopRace }) {
  const $ = id => document.getElementById(id);
  const areas = {ecos:'Isla de los Ecos',lago:'Lago', hielo:'Nevada', puerto:'Puerto', feria:'Feria', pirata:'Pirata', mar:'Mar', casa:'En casa'};
  const url = new URL(location.href);
  const invite = url.searchParams.get('sala') || '';
  let code = /^[a-f0-9]{24}$/.test(invite) ? invite : '';
  const peers = new Map();
  let confirmSeat=false;
  let socket, ready = false, retry, tries = 0, last = '', sent = 0, next = 0, nick = '', status = '';
  let remembered = false, mic = true;
  const saved=lagoRoom.last();
  if (saved && (!invite || code === saved.code)) {
    code = saved.code;
    nick = saved.nick;
    mic = saved.mic === true;
    remembered = true;
  }
  const title = $('titleFriends');
  title.disabled=false;
  if (code) {
    title.dataset.invite = '';
    title.textContent = remembered ? 'Volver a mi sala' : 'Entrar en la sala';
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'rooms';
  dialog.setAttribute('aria-labelledby', 'roomsTitle');
  dialog.innerHTML = `<header><h2 id="roomsTitle">Jugar con amigos</h2><button id="roomClose">Cerrar</button></header>
    <p id="roomText">Hasta 3 personas. Tu equipo, muebles y monedas viajan contigo. Cada mundo conserva su casa y su jardín.</p>
    <details id="myWorlds"><summary>Mis mundos</summary>
      <p>Solo tú ves esta lista. Comparte el código únicamente con gente de confianza.</p>
      <div id="worldList"></div>
      <button type="button" id="anotherWorld">Crear o unirme a otra sala</button>
      <button type="button" id="soloWorld">Volver a mi mundo individual</button>
    </details>
    <div id="nameWorld" hidden><label for="villageName">Nombre compartido del mundo</label>
      <div><input id="villageName" maxlength="28" placeholder="Valle de los Pinos"><button type="button" id="nameVillage">Nombrar</button></div></div>
    <div id="roomAccess" hidden><label for="roomCode">Código de sala</label>
      <input id="roomCode" readonly><button type="button" id="copyCode">Copiar código</button>
      <p>Usa este código para volver a la misma sala. Con Google también se sincroniza tu partida.</p>
      <p id="roomProgress"></p></div>
    <form id="roomForm"><div id="identify"><label for="roomName">Tu nombre en la sala</label>
    <input id="roomName" maxlength="18" autocomplete="off" placeholder="Tu apodo" required>
    <div id="joinByLink"><label for="invitation">¿Te invitaron? Pega el código o enlace</label>
      <input id="invitation" type="text" maxlength="1024" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Vacío para crear tu propia sala">
    </div>
    <label id="joinAudio"><input id="autoVoice" type="checkbox" checked> Entrar con micrófono activo</label>
    <p>Se oye hasta 28 m. Puedes silenciarte tocando el micrófono. La voz directa puede mostrar tu IP a los demás.</p></div>
    <p id="roomStatus" role="status"></p>
    <nav id="roomNav" hidden aria-label="Atajos de la sala">
      <button type="button" data-section="roomList">Amigos</button>
      <button type="button" data-section="social">Chat</button>
      <button type="button" data-section="challenges">Retos</button>
      <button type="button" data-section="shareRoom">Invitar</button>
    </nav><p id="roomHelp" hidden></p><ul id="roomList"></ul>
    <section id="district" hidden><button type="button" id="districtRoute"><b>Barrio del Lago</b><small></small></button></section>
    <section id="refugeAccess" hidden><b>Refugio de la sala</b>
    <p>Todos los que entren con el código pueden decorar juntos. Los muebles son gratuitos y se quedan en esta sala.</p>
    <button type="button" id="enterRefuge">Entrar al refugio</button></section>
    <section id="social" hidden>
      <div class="roomBar"><strong>Chat de la sala</strong><label><input id="silentRoom" type="checkbox"> Silenciar</label></div>
      <div id="roomChat" role="log" aria-label="Mensajes"></div>
      <div class="roomBar"><input form="sendChat" id="chatText" aria-label="Mensaje" placeholder="Escribe un mensaje…" maxlength="180" autocomplete="off">
      <button id="sayRoom" form="sendChat">Enviar</button></div>
      <div id="voiceRoom"></div><div id="crewRoom"></div><details id="challenges"><summary>Retos entre amigos</summary>
      <p id="challengeHint"></p><div class="roomBar"><button type="button" id="pescaRoom">Pesca</button><button type="button" id="tallasRoom">Gigantes</button><button type="button" id="variedadRoom">Variedad</button><button type="button" id="regataRoom">Regata</button><button type="button" id="dueloRoom">Duelo</button><button type="button" id="choquesRoom">Chocones</button><button type="button" id="rutaRoom"></button><button type="button" id="bestiaRoom"></button><button type="button" id="feriaRoom"></button><button type="button" id="quitRoomGame">Retirarme</button></div></details>
      <p id="result" role="status"></p>
    </section>
    <details id="shareRoom" hidden open><summary>Invitar a la sala</summary><label for="roomLink">Enlace de invitación</label>
    <input id="roomLink" readonly><button type="button" id="copyRoom">Copiar enlace</button>
    <p>Quien tenga el enlace puede entrar. Cada jugador conserva su progreso.</p></details>
    <button id="joinRoom" type="submit"></button>
    <button type="button" id="leaveRoom" hidden>Salir de la sala</button></form><form id="sendChat"></form>`;
  document.body.append(dialog);
  $('identify').after($('joinRoom'));
  $('roomNav').onclick=e=>{
    if(e.target.dataset.section==='shareRoom'){
      $('shareRoom').open=true;
      invites.focus();return;
    }
    const section=$(e.target.dataset.section);
    if(!section)return;
    if(section.tagName==='DETAILS')section.open=true;
    (section.id==='roomList'?$('roomHelp'):section).scrollIntoView({block:'start'});
    if(section.id==='social')$('chatText').focus({preventScroll:true});
  };
  $('autoVoice').checked = mic;
  const board=document.createElement('div');
  board.id='roomScore';
  board.hidden=true;
  document.body.append(board);
  let me, offset=0, ping=0, nextPing=0, pending='', timer, match=null, raceKey='', unread=0, lastResult='';
  const now=()=>performance.now()+offset;
  const post=msg=>{
    if(ready && socket?.readyState===1 && !(msg.signal?.pcm && socket.bufferedAmount>16000))
      socket.send(JSON.stringify(msg));
  };
  const rides={montana:'Montaña rusa',rueda:'Rueda',carrusel:'Carrusel'};
  let boarding='',seatTimer;
  function boardRide(kind){
    if(!ready || boarding)return;
    boarding=kind;
    post({type:'board',kind});
    seatTimer=setTimeout(()=>{
      boarding='';
      post({type:'off'});
      toast('No se pudo reservar asiento. Inténtalo otra vez.');
    },6000);
  }
  function rider(p,ride){
    if(!p)return;
    const changed=p.ride?.start!==ride?.start || p.ride?.k!==ride?.k;
    p.ride=ride;
    if(!changed)return;
    if(ride && playing() && snapshot()[0]==='feria' && !dialog.open && !boarding)
      toast(p.data[6]+' · '+rides[ride.k]+'. Puedes subir desde Amigos.',4);
    refresh();
  }
  function trainStart(){
    for(const p of peers.values())if(p.ride?.k==='montana' && p.ride.until>now())return p.ride.start;
    return 0;
  }
  const voice=makeVoice({post,toast,auto:true,spatial:world.spatial,
    speech:ids=>{
      for(const [id,p] of peers)p.label.classList.toggle('speakingNow',ids.includes(id));
      world.hearing(ids.length>0);
    }});
  const crew=makeCrew({world,peers,me:()=>me,post,now,toast,ready:()=>ready,dialog,playing:()=>playing(),refresh,canOpen});
  const echoButton=document.createElement('button');
  echoButton.type='button';
  echoButton.id='ecosRoom';
  $('rutaRoom').before(echoButton);
  const names={ecos:'Ecos del Lago',ruta:'Tres gemas',bestia:'Guardián del Puerto',feria:'Copa de la Feria',regata:'Regata',pesca:'Torneo de pesca',tallas:'Copa Gigantes',variedad:'Copa Variedad',duelo:'Duelo pirata',choques:'Carros chocones'};
  const arenas=k=>k==='duelo'||k==='choques';
  let active='',nextVoice=0;
  function quitArena(){
    if(active)post({type:'quit'});
    active='';
    leaveArena();
  }
  function arenaAction(action){
    if(active && match?.start<=now())post({type:'input',key:active,action});
  }
  function lots(){
    syncLots([...peers].map(([id,p])=>({id,name:p.data[6],lot:p.lot})).concat(journal.neighbors(peers)));
  }
  function equip(p){
    const {pole,float,string,sword}=p.tools=toolsForPeer();
    pole.visible=float.visible=string.visible=sword.visible=false;
    p.g.userData.a2.add(pole,sword);
    scene.add(float,string);
    p.end=new T.Vector3();
  }
  function clearFish(p){
    if(!p.fish)return;
    p.g.remove(p.fish);
    p.fish.traverse(o=>o.geometry?.dispose());
    p.fish=null;
  }
  function gear(p,id,dt){
    const {pole,float,string,light,sword}=p.tools, {g,cast}=p;
    const {a1,a2}=g.userData;
    if(cast)a2.rotation.z=0;
    sword.visible=!!remotePose(id,g);
    const st=cast?.[0];
    const [index,pose,flex,bright]=p.pole||[0,st?2:0,0,0];
    if(pole.userData.model!==index)Object.assign(p.tools,p.tools.model(index));
    const {tip,seg}=p.tools,hand=!!st||pose===2;
    const parent=hand?a2:g.userData.to;
    if(pole.parent!==parent)parent.add(pole);
    pole.visible=!!(pose||st)&&!sword.visible&&st!=='show'&&!p.pass&&!p.ride;
    if(hand){
      pole.position.set(0,-.42,.03);pole.rotation.set(st?1.05:-.3,0,st?0:.5);
    }else{
      pole.position.set(.17,.06,-.5);pole.rotation.set(-.05,0,.4);
    }
    light.visible=!!bright;
    const amount=flex/20*[1,.95,.8,.85,1.08,.75][index];
    seg.forEach((q,i)=>q.rotation.x=amount*(.35+i*.26)/6);
    const was=float.visible;
    float.visible=string.visible=!!st && pole.visible && st!=='charge';
    if(st!=='show')clearFish(p);
    if(!cast)return;
    if(st==='show'){
      if(!p.fish){
        p.fish=trophy(cast[5]);
        if(p.fish){
          p.fish.position.set(0,2.35,.12);
          p.fish.scale.setScalar(Math.min(4.2,Math.max(.6,cast[4])));
          g.add(p.fish);
        }
      }
      a1.rotation.x=a2.rotation.x=-2.85;
      return;
    }
    a2.rotation.x=Math.max(-2.5,Math.min(0,cast[4]));
    if(st==='reel')a1.rotation.x=-1.15+.16*Math.sin(p.phase*5);
    if(!float.visible)return;
    tip.getWorldPosition(point);
    p.end.set(cast[1],cast[2],cast[3]);
    if(!was)float.position.copy(p.end);
    float.position.lerp(p.end,1-Math.exp(-dt*22));
    const v=string.geometry.attributes.position,b=float.position;
    for(let i=0;i<v.count;i++){
      const k=i/(v.count-1);
      v.setXYZ(i,point.x+(b.x-point.x)*k,
        Math.max(.05,point.y+(b.y+.23-point.y)*k-Math.sin(k*Math.PI)*(st==='wait'?.85:.12)),
        point.z+(b.z-point.z)*k);
    }
    v.needsUpdate=true;
  }
  const participant=()=>match?.players.find(p=>p.id===me && !p.out);
  const locationId=()=>(visiting()||me)+(world.wing()?'/'+world.wing():'');
  $('districtRoute').onclick=()=>closeForDance(()=>world.findDistrict());
  $('enterRefuge').onclick=()=>{if(ready&&!visiting()&&playing())post({type:'refuge',op:'enter'})};
  const playing=()=>$('title').hidden;
  const kind=m=>names[m.kind];
  function scores(m) {
    return m.players.map(p=>p.name+' '+(p.out?'retirado':m.kind==='tallas'?p.cm+' cm':m.kind==='variedad'?p.score+' esp. · '+p.cm+' cm':['ruta','bestia','feria'].includes(m.kind)||arenas(m.kind)?p.score+' pts':m.kind==='pesca'?
      p.score+(p.cm?' ('+p.cm+' cm)':''):p.score?(p.score/1000).toFixed(2)+' s':'…')).join(' · ');
  }
  const tips={
    tallas:'Gigantes · 2 min. Gana el pez más largo. Puedes pescar en cualquier zona.',
    variedad:'Variedad · 3 min. Cada especie cuenta una vez. Desempata el pez más largo.',
    ecos:'Dos personas al final del muelle del Lago. Envía la pista con F y activa tu símbolo con E. Las dos runas deben brillar a la vez durante cinco rondas.',
    ruta:'Buscad las tres gemas en Lago, Nevada y Puerto. Al menos dos jugadores deben recoger una. Tenéis ocho minutos.',
    bestia:'Id al bote del Puerto. Turnaos para tirar de la red en la ola. Doce tirones en 150 s.',
    feria:'Jugad en los nueve puestos durante cuatro minutos. Suma el mejor premio de cada puesto.'
  };
  function updateBoard(){
    const task=world.adventure(match,me,now());
    board.hidden=!match?.start || !participant() || dialog.open || !playing();
    if(board.hidden)return;
    board.classList.toggle('echoActive',match.kind==='ecos');
    const t=now(), wait=t<match.start;
    const s=Math.max(0,Math.ceil(((wait?match.start:match.end)-t)/1000));
    const title=match.kind==='ecos'?'Ecos '+match.round+'/5':match.kind==='ruta'?'Gemas '+match.found.length+'/3':match.kind==='bestia'?'Guardián · '+match.hp+'/12':kind(match);
    const label=title+(wait?' en ':' · ')+s+' s · '+(task||scores(match));
    if(board.textContent!==label) board.textContent=label;
  }
  const radio=document.createElement('aside'), signals=new Map();
  radio.id='walkie';
  radio.hidden=true;
  radio.setAttribute('aria-label','Walkie-talkie de la sala');
  radio.innerHTML='<button id="walkieToggle" type="button"></button><div id="radioRoster"></div><div id="radioAlerts" aria-live="polite"></div>';
  document.body.append(radio);
  const toggle=$('walkieToggle'), roster=$('radioRoster'), alerts=$('radioAlerts');
  let expanded=false, dismissed='', nextRadio=0, radioKey='', danceOffer=null,pairOffer=null;
  function openPairs(){
    if(!ready || !peers.size)return toast('Entra en Amigos e invita a alguien a tu sala.',4);
    expanded=true;
    updateRadio();
    if(![...peers.values()].some(p=>p.data[0]===snapshot()[0]))toast('Tienen que estar en la misma isla.');
  }
  function answerPair(yes){
    const offer=pairOffer;
    if(!offer)return;
    pairOffer=null;
    const reply=()=>post({type:'pairReply',key:offer.key,to:offer.id,yes:yes && world.canGesture() && canOpen()});
    if(yes)closeForDance(reply);
    else reply();
    updateRadio();
  }
  function closeForDance(fn){
    if(!dialog.open)return fn();
    dialog.addEventListener('close',fn,{once:true});
    dialog.close();
  }
  function answerDance(yes){
    const offer=danceOffer;
    if(!offer)return;
    danceOffer=null;
    const answer=()=>post({type:'danceAnswer',to:offer.id,key:offer.key,yes:yes && world.canGesture()});
    if(yes)closeForDance(answer);
    else answer();
    updateRadio();
  }
  const destinations={duelo:'pirata',choques:'feria',feria:'feria',bestia:'puerto',ecos:'lago',regata:'lago'};
  toggle.onclick=()=>{expanded=!expanded;updateRadio()};
  function radioRow(parent,label){
    const row=document.createElement('div'), text=document.createElement('strong');
    text.textContent=label;
    row.append(text);
    parent.append(row);
    return row;
  }
  function action(row,label,fn){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.onclick=fn;
    row.append(button);
    return button;
  }
  function goTo(id,dest){
    expanded=false;
    if(id)signals.delete(id);
    const travel=()=>{if(canOpen() && (!id || peers.has(id)))rendezvous(id,dest)};
    if(!dialog.open)return travel();
    dialog.addEventListener('close',travel,{once:true});
    dialog.close();
  }
  function signal(to,reply=false){
    post({type:'walkie',to,reply});
    expanded=false;
    signals.delete(to);
    updateRadio();
  }
  function updateRadio(){
    const t=now(), inRoom=dialog.open;
    if(world.mine.active||world.tours.active()||world.campaign.active()){radio.hidden=true;return}
    if(pairOffer && (pairOffer.until<=t || !peers.has(pairOffer.id)||$('silentRoom').checked))pairOffer=null;
    if(danceOffer && (danceOffer.until<=t || !peers.has(danceOffer.id) || $('silentRoom').checked))danceOffer=null;
    for(const [id,msg] of signals)if(msg.until<=t || !peers.has(id) || $('silentRoom').checked)signals.delete(id);
    const deadline=match?.start||match?.end;
    const invite=match && deadline>t && !participant() && dismissed!==match.key &&
      match.players.length<(['duelo','ecos'].includes(match.kind)?2:3) ? match : null;
    const busy=!inRoom && !canOpen();
    if(!ready || !playing() || (!peers.size && !invite) || (busy && !invite && !signals.size && !danceOffer && !pairOffer)){
      radio.hidden=true;
      if(!peers.size)expanded=false;
      return;
    }
    if(inRoom && radio.parentNode!==dialog)$('roomStatus').before(radio);
    if(!inRoom && radio.parentNode!==document.body)document.body.append(radio);
    radio.hidden=false;
    const area=snapshot()[0], dest=destinations[invite?.kind];
    const people=[...peers].map(([id,p])=>[id,p.data[6],p.data[5]===5?'Llegando…':areas[p.data[0]]]);
    const blocked=invite && ((arenas(invite.kind)&&!canArena(invite.kind)) || (invite.kind==='regata'&&!canRace()));
    const canDance=world.canGesture() && !busy;
    const key=JSON.stringify([people,expanded,area,invite?.key,blocked,busy,pairOffer?.key,danceOffer?.key,canDance,...signals.values()]);
    if(key!==radioKey){
      radioKey=key;
      toggle.hidden=busy || !people.length;
      toggle.textContent=expanded?'📻 Cerrar walkie-talkie':'📻 '+people.map(([,name,place])=>name+' · '+place).join(' / ');
      toggle.setAttribute('aria-expanded',String(expanded));
      roster.replaceChildren();
      alerts.replaceChildren();
      if(expanded && !busy)for(const [id,name,place] of people){
        const row=radioRow(roster,name+' · '+place);
        action(row,'Avisar · '+areas[area],()=>signal(id));
        action(row,'Ir',()=>goTo(id)).disabled=place==='Llegando…';
        if(canDance && peers.get(id).data[0]===area && place!=='Llegando…'){
          if(islandGames[area])action(row,islandGames[area][0],()=>closeForDance(()=>{
            expanded=false;post({type:'pairInvite',to:id});updateRadio();
          })).className='pairInvite';
          action(row,'Invitar a bailar',()=>closeForDance(()=>{
            expanded=false;
            post({type:'danceInvite',to:id});
            updateRadio();
          }));
        }
      }
      if(pairOffer){
        const row=radioRow(alerts,peers.get(pairOffer.id).data[6]+' te invita · '+islandGames[pairOffer.area][0]);
        row.id='pairAlert';
        action(row,canDance&&area===pairOffer.area?'Jugar juntos':'Reúnanse a pie',()=>answerPair(true)).disabled=!canDance||area!==pairOffer.area;
        action(row,'Ahora no',()=>answerPair(false));
      }
      if(danceOffer){
        const row=radioRow(alerts,peers.get(danceOffer.id).data[6]+(danceOffer.kind&&danceOffer.kind!=='dance'?' · '+bonds.labels[danceOffer.kind]+'?':' te invita a bailar'));
        row.id='danceAlert';
        action(row,canDance?(danceOffer.kind&&danceOffer.kind!=='dance'?'Aceptar':'Bailar juntos'):'Vuelve a tierra',()=>answerDance(true)).disabled=!canDance;
        action(row,'Ahora no',()=>answerDance(false));
      }
      if(invite){
        const row=radioRow(alerts,invite.players[0].name+' propone '+kind(invite));
        row.id='challengeAlert';
        row.append(document.createElement('time'));
        if(busy)row.append('Termina tu actividad para unirte.');
        else if(dest && area!==dest)action(row,'Ir a '+areas[dest],()=>goTo(null,dest));
        else action(row,blocked?'Vuelve a tierra':'Unirme',()=>{
          if(match?.key===invite.key && now()<(match.start||match.end))post({type:'join',kind:invite.kind,key:invite.key});
        }).disabled=!!blocked;
        action(row,'Ahora no',()=>{dismissed=invite.key;updateRadio()});
      }
      for(const [id,msg] of signals){
        const row=radioRow(alerts,msg.name+(msg.reply?' responde':' te llama')+' · '+areas[msg.area]);
        row.className='radioCall';
        if(!msg.reply)action(row,'Responder · '+areas[area],()=>signal(id,true));
        if(!busy)action(row,'Ir',()=>goTo(id));
        action(row,'×',()=>{signals.delete(id);updateRadio()}).setAttribute('aria-label','Cerrar aviso de '+msg.name);
      }
    }
    if(invite){
      const clock=alerts.querySelector('time'), label=Math.ceil((deadline-t)/1000)+' s';
      if(clock.textContent!==label)clock.textContent=label;
    }
  }
  function refreshContest(){
    const joined=participant(), waiting=match && !match.start;
    $('result').textContent=match ? kind(match)+' · '+(waiting?'Esperando rival… ':now()<match.start?'Preparados · ':'En curso · ')+scores(match) : lastResult;
    for(const k of Object.keys(names)){
      const btn=$(k+'Room');
      btn.hidden=!!(joined || match && (match.kind!==k || ['duelo','ecos'].includes(k) && match.start || match.start && now()>=match.start));
      btn.disabled= !playing() || (k==='feria' && snapshot()[0]!=='feria') || (k==='bestia'&&snapshot()[0]!=='puerto') || (arenas(k)&&!canArena(k)) || (k==='regata' && !canRace());
      btn.textContent=match?'Unirme a '+kind(match):names[k];
      if(k==='ecos' && snapshot()[0]!=='lago'){
        btn.disabled=true;
        btn.textContent='Ecos · viaja al Lago';
      }
    }
    $('quitRoomGame').hidden=!joined;
    $('challengeHint').textContent=!playing()?'Empieza a jugar para competir.':
      tips[match?.kind] || 'Gigantes · mayor talla en 2 min. Variedad · más especies en 3 min, desempata la talla. Tres gemas · expedición en equipo. Guardián · cooperativo en Puerto. Copa · nueve puestos en Feria. Pesca durante 2 min en cualquier isla. Gana quien pesque más y desempata el pez mayor. Para la regata, reuníos en tierra en el Lago. Para el duelo de dos, id a Pirata. Para los chocones, a la Feria. Ambos duran 45 s.';
  }
  function contest(m){
    const old=match;
    if(m && dialog.open) $('challenges').open=true;
    match=m?.winners ? null : m;
    if(m?.winners){
      lastResult=(m.winners.length>1?'Empate · '+m.winners.join(', '):m.winners.length?'Ganó '+m.winners[0]:'Sin ganador')+' · '+scores(m);
      if(m.winnerIds&&m.players.some(p=>p.id===me&&!p.out)){
        const prize=world.cupResult(m,me);
        lastResult=kind(m)+' · '+lastResult+(prize?' · +'+prize+' monedas':'');
        toast(lastResult,7);
      }else if(['ruta','bestia','ecos'].includes(m.kind)){
        lastResult=m.success?'¡Victoria en equipo!':'Fin de la expedición';
        if(m.success&&m.players.some(p=>p.id===me&&!p.out))world.prize(m.kind);
        else toast(lastResult,6);
      }else toast(lastResult,7);
    } else if(!m && old) {
      lastResult='Reto cancelado';
      toast(lastResult);
    } else if(match && old?.key!==match.key && !participant() && !match.start){
      if(!$('silentRoom').checked)radioBeep();
      if(dialog.open)dialog.scrollTop=0;
    }
    updateRadio();
    if(active && (!participant() || active!==match.key)){
      active='';
      leaveArena();
    }
    if(match?.start && participant() && arenas(match.kind)){
      if(active)updateArena(match);
      else if(!canArena(match.kind) || (!dialog.open && !canOpen())){
        post({type:'quit'});
        toast('Termina la actividad y vuelve a la isla del reto.');
      }else{
        if(dialog.open)dialog.close();
        active=match.key;
        enterArena(match,me,now);
      }
    }
    if(raceKey && (!participant() || raceKey!==match.key)){
      const key=raceKey;
      raceKey='';
      stopRace(key);
    }
    if(match?.start && !arenas(match.kind) && participant() && !participant().score && !raceKey && now()<match.start){
      if(match.kind==='regata'){
        if(!canRace() || (!dialog.open && !canOpen())){
          post({type:'quit'});
          toast('Vuelve a tierra en el Lago para correr.');
        }else{
          if(dialog.open) dialog.close();
          raceKey=match.key;
          race({key:raceKey,start:match.start,now});
        }
      }else if(!old?.start || !old.players.some(p=>p.id===me)){
        if(dialog.open) dialog.close();
        toast(tips[match.kind]||'Prepara la caña. ¡La pesca empieza en unos segundos!',5);
      }
    }
    refreshContest();
    updateBoard();
  }
  for (const k of Object.keys(names)) $(k+'Room').onclick=()=>post({type:'join',kind:k});
  $('quitRoomGame').onclick=()=>post({type:'quit'});
  function visit(id){
    if(pending || visiting()||journal.visit(id))return;
    pending=id;
    $('roomStatus').textContent='Llamando a la puerta…';
    post({type:'ask',to:id});
    timer=setTimeout(()=>{pending='';$('roomStatus').textContent='Sin respuesta. Vuelve a intentarlo.'},8000);
  }
  function chat(m){
    if($('silentRoom').checked && m.id!==me)return;
    const log=$('roomChat'), row=document.createElement('p'), name=document.createElement('b');
    name.textContent=m.id===me?'Tú':m.name;
    row.append(name, '  '+m.text);
    log.append(row);
    if(log.childElementCount>50)log.firstChild.remove();
    log.scrollTop=log.scrollHeight;
    if(!dialog.open && m.id!==me){
      unread++;
      toast(m.name+' · '+m.text.slice(0,75),4);
      refresh();
    }
  }
  $('sendChat').onsubmit=e=>{
    e.preventDefault();
    const input=$('chatText'), text=input.value.trim();
    if(!text)return;
    post({type:'chat',text});
    input.value='';
    input.focus();
    $('sayRoom').disabled=true;
    setTimeout(()=>$('sayRoom').disabled=false,750);
  };
  function socialEvent(m){
    if(m.type==='assistReel')return world.assist(m.count);
    if(m.type==='assisting')return toast('¡Línea reforzada! Si sale el pez recibirás 12 monedas.');
    if(m.type==='reelReward')return world.assistReward();
    if(m.type==='tunnel')return world.mine.receive(m,peers.get(m.id)?.g);
    if(m.type==='festival')return world.festival.receive(m);
    if(m.type==='design')return world.receiveDesign(m);
    if(m.type==='refuge'){
      if(m.enter&&dialog.open&&!visiting()&&playing()){
        closeForDance(()=>{if(ready&&!world.enterRefuge(m.house))toast('Termina tu actividad para entrar al refugio')});
      }else if(!m.enter)world.syncRefuge(m);
      return;
    }
    if(bonds.receive(m))return;
    if(m.type==='lanterns')return lights.receive(m);
    if(journal.receive(m))return;
    if(m.type==='echoProgress')return world.campaign.checkpoint(m.chapter);
    if(m.type==='pairHint')return toast(m.text,4);
    if(m.type==='pairInvite'){
      if(!peers.has(m.id)||$('silentRoom').checked||world.tours.active()||world.campaign.active())return;
      pairOffer=m;expanded=false;radioBeep();updateRadio();
      if(dialog.open)dialog.scrollTop=0;
      return;
    }
    if(m.type==='pair'){
      if(!m.result && !world.campaign.active() && !world.tours.active() && (!world.canGesture()||!canOpen()||snapshot()[0]!==m.pair.area))
        return post({type:'pairLeave',key:m.pair.key});
      pairOffer=null;expanded=false;
      return m.pair.area==='ecos'?world.campaign.receive(m):world.tours.receive(m);
    }
    if(m.type==='trawl')return world.netUpdate(m);
    if(m.type==='netHint')return toast(m.text);
    if(m.type==='danceNotice'){
      const text={update:'Los dos deben actualizar el juego para usar esta acción.',invited:'Invitación enviada',closer:'Reúnanse a pie a menos de 3 m y terminen otras actividades.',wait:'Espera unos segundos antes de invitar.',far:'Acérquense a pie a menos de 6 m.',
        sent:'Invitación de baile enviada.',expired:'La invitación ya terminó.',declined:'Quizá en otro momento.'}[m.reason];
      if(dialog.open)$('roomStatus').textContent=text;
      else toast(text);
      return;
    }
    if(m.type==='danceInvite'){
      if($('silentRoom').checked || !peers.has(m.id))return;
      danceOffer=m;
      expanded=false;
      if(dialog.open)dialog.scrollTop=0;
      radioBeep();
      updateRadio();
      return;
    }
    if(m.type==='danceStart'){
      const p=peers.get(m.id);
      danceOffer=null;
      if(!p||!canOpen()){if(m.kind!=='friend')post({type:'release',to:m.id,key:m.key});return}
      if(m.kind==='skate'){world.festival.start(m.start,m.lead,true);return}
      bonds.begin(m,p);
      return;
    }
    if(m.type==='radioStatus'){
      const label=m.status==='sent'?'Aviso enviado a '+(peers.get(m.to)?.data[6]||'tu compañero'):
        m.status==='slow'?'Espera tres segundos entre avisos.':'Espera a que ambos lleguen a la isla.';
      if(dialog.open)$('roomStatus').textContent=label;
      else toast(label);
      return;
    }
    if(m.type==='walkie'){
      if($('silentRoom').checked || !peers.has(m.id))return;
      signals.set(m.id,{...m,until:now()+30000});
      expanded=false;
      radioBeep();
      if(dialog.open)dialog.scrollTop=0;
      updateRadio();
      return;
    }
    if(m.type==='voice')return voice.signal(m.id,m.signal);
    crew.signal(m);
    if(m.type==='rider')rider(peers.get(m.id),m.ride);
    if(m.type==='seat'){
      const k=boarding;
      boarding='';
      clearTimeout(seatTimer);
      if(!m.ride)toast('Espera la próxima salida de la atracción.');
      else if(m.ride.k!==k || !canOpen() || !takeSeat(m.ride))post({type:'off'});
    }
    if(m.type==='frame' && match?.key===m.match.key){
      match=m.match;
      if(active)updateArena(match);
    }
    if(m.type==='clock') offset=m.now-(ping+performance.now())/2;
    if(m.type==='chat') chat(m);
    if(m.type==='slow') $('roomStatus').textContent='Espera un momento antes de enviar otro mensaje.';
    if(m.type==='contest') {
      if(m.progress){
        const totals=Object.entries(names).filter(([k])=>m.progress[k]>0)
          .map(([k,label])=>label+' × '+m.progress[k]);
        $('roomProgress').textContent=totals.length?'Retos completados · '+totals.join(' · '):'Aún no han completado retos en esta sala.';
      }
      contest(m.match);
    }
    if(m.type==='ask')post({type:'home',to:m.id,home:myHome()});
    if(m.type==='home' && pending===m.id){
      pending='';
      clearTimeout(timer);
      if(!dialog.open || !peers.has(m.id))return;
      if(!visitHome(m.id,m.home)){
        $('roomStatus').textContent='No puedes entrar ahora. Termina tu actividad y vuelve a intentarlo.';
        return;
      }
      dialog.close();
      toast('De visita en casa de '+peers.get(m.id).data[6],4);
    }
  }
  const field = $('roomName');
  const count = () => peers.size + 1;
  const worldLabel=row=>row?.name||'Lago · '+roomCodes.format(row.code).slice(-4);
  function drawWorlds(){
    const list=$('worldList'),worlds=world.worlds().filter(r=>lagoWorlds.valid(r.code));
    $('myWorlds').hidden=!worlds.length&&!code;
    $('anotherWorld').hidden=!code;
    $('soloWorld').hidden=!ready;
    list.replaceChildren();
    for(const row of worlds){
      const here=ready&&row.code===code;
      const item=document.createElement('button');
      item.type='button';item.disabled=here||!!(socket&&!ready)||!!retry;
      item.textContent=worldLabel(row)+(here?' · Estás aquí':' · Entrar');
      item.onclick=()=>{
        $('roomStatus').textContent='Abriendo mundo…';
        enterInvitation(row.code,row.nick,text=>{$('roomStatus').textContent=text});
      };
      list.append(item);
    }
    const current=worlds.find(r=>r.code===code);
    if(ready&&current)$('roomsTitle').textContent=worldLabel(current);
    $('nameWorld').hidden=!ready||!!current?.name;
  }
  $('nameVillage').onclick=()=>{
    const name=$('villageName').value.normalize('NFC').trim().replace(/\s+/g,' ');
    if(!/^[\p{L}\p{N} ._-]{2,28}$/u.test(name)){
      $('roomStatus').textContent='Elige entre 2 y 28 letras, números o espacios.';return;
    }
    if(ready&&confirm('¿Dejar «'+name+'» como nombre permanente para todos en esta sala?'))post({type:'journal',op:'name',name});
  };
  $('soloWorld').onclick=()=>{$('leaveRoom').click();dialog.close()};
  $('anotherWorld').onclick=()=>{
    if(entering)return;
    if(socket||retry)$('leaveRoom').click();
    else world.switchWorld('solo');
    code='';remembered=false;status='';title.textContent='Jugar con amigos';
    delete title.dataset.invite;
    url.searchParams.delete('sala');history.replaceState(null,'',url);
    $('invitation').value='';$('myWorlds').open=false;refresh();field.focus();
  };
  function refresh() {
    $('events').hidden=!ready;
    $('roomStatus').textContent = status || (ready ? 'En la sala · '+count()+' de 3' : '');
    $('bFriends').lastChild.textContent=ready?'Amigos ('+count()+'/3)':'Amigos';
    $('roomText').hidden=$('identify').hidden=ready;
    $('social').hidden=!ready;
    if(unread) $('bFriends').lastChild.textContent+=' · '+unread+' ✉';
    refreshContest();
    crew.update();
    $('roomsTitle').textContent=ready?'Mi sala':remembered?'Volver con amigos':'Jugar con amigos';
    drawWorlds();
    $('roomNav').hidden=$('roomHelp').hidden=!ready;
    $('roomHelp').textContent=!peers.size?'Toca Invitar y elige a alguien en línea.':
      !playing()?'Empieza a jugar para reunirte con tus amigos.':'Ir te guía hasta tu amigo. Avisar le envía tu ubicación.';
    if(ready && $('roomAccess').parentNode!==$('shareRoom'))$('shareRoom').querySelector('summary').after($('roomAccess'));
    if(!ready && $('roomAccess').parentNode!==dialog)$('roomForm').before($('roomAccess'));
    invites.update();
    $('roomList').replaceChildren();
    for (const [id,p] of peers) {
      const item = document.createElement('li');
      item.textContent = p.data[6]+' · '+(p.data[5]===5?'Llegando…':areas[p.data[0]]);
      if(p.ride && p.ride.until>now()){
        item.textContent=p.data[6]+' · '+rides[p.ride.k];
        if(playing() && snapshot()[0]==='feria' && (p.ride.k!=='montana'||now()+800<p.ride.start)){
          const join=document.createElement('button');
          join.type='button';
          join.textContent='Subirme · 5';
          join.className='joinRide';
          join.onclick=()=>{
            const k=p.ride.k;
            dialog.addEventListener('close',()=>boardRide(k),{once:true});
            dialog.close();
          };
          item.append(join);
        }
      }
      if(!p.ride && p.house && playing() && !visiting()){
        const btn=document.createElement('button');
        btn.type='button';
        btn.textContent='Visitar casa';
        btn.onclick=()=>visit(id);
        item.append(btn);
      }
      const info=document.createElement('strong');
      info.textContent=item.firstChild.textContent;
      item.firstChild.replaceWith(info);
      if(playing()){
        if(!p.ride && p.data[5]!==5){
          action(item,p.guide&&world.isGuestTrip(p.data[0])?'Ir de visita':'Ir',()=>goTo(id));
          action(item,'Avisar',()=>{signal(id);$('roomHelp').textContent='Aviso para '+p.data[6]+' · '+areas[snapshot()[0]]});
          const area=snapshot()[0];
          if(area===p.data[0] && islandGames[area] && p.data[5]<=1)
            action(item,islandGames[area][0],()=>closeForDance(()=>post({type:'pairInvite',to:id}))).className='playTogether';
        }
        crew.seat(id,p,item);
      }
      bonds.card(item,id);
      $('roomList').append(item);
    }
    $('district').hidden=!ready||!playing()||snapshot()[0]!=='lago'||!districtReady;
    $('refugeAccess').hidden=!ready||!playing()||!!visiting();
    bonds.draw();
    $('leaveRoom').hidden = !code;
    $('roomAccess').hidden=!code;
    $('roomCode').value=code?roomCodes.format(code):'';
    $('leaveRoom').textContent = socket || retry ? 'Salir de la sala' : remembered ? 'Olvidar sala y elegir otra' : 'Cancelar invitación';
    $('shareRoom').hidden = !ready;
    if(ready)$('roomList').after($('onlinePeople'));
    else field.after($('onlinePeople'));
    $('joinRoom').disabled = !ready && !!socket;
    $('joinByLink').hidden=!!code || !!socket;
    $('joinRoom').textContent = ready ? ($('title').hidden ? 'Volver al juego' : 'Empezar a jugar') :
      socket ? 'Conectando…' : remembered ? 'Volver a mi sala' : code || $('invitation').value.trim() ? 'Unirme a la sala' : 'Crear sala';
    if (ready) {
      url.searchParams.set('sala',code);
      $('roomLink').value = url.href;
    }
  }
  function show() {
    if (dialog.open) return;
    if ($('title').hidden && !canOpen()) return toast('Termina esta actividad para abrir Amigos');
    unread=0;
    $('shareRoom').open=!playing() || !peers.size;
    $('challenges').open=!!match;
    pause(true);
    $('menu').classList.remove('open');
    $('bMenu').setAttribute('aria-expanded','false');
    field.value = nick || field.value || characters[snapshot()[7]]?.n || 'Nico';
    field.setCustomValidity('');
    refresh();
    dialog.showModal();
    journal.draw();
    dialog.scrollTop=0;
    $('roomChat').scrollTop=$('roomChat').scrollHeight;
    if (!ready) field.select();
  }
  title.onclick = $('bFriends').onclick = show;
  $('roomClose').onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('keyup', e => e.stopPropagation());
  dialog.addEventListener('close', () => {
    pending='';
    clearTimeout(timer);
    pause(false);
    if (!$('title').hidden) $('c').focus();
  });
  field.oninput = () => field.setCustomValidity('');
  for(const [input,button,label] of [['roomLink','copyRoom','Enlace'],['roomCode','copyCode','Código']]){
    $(input).onclick = e => e.target.select();
    $(button).onclick = async () => {
      try {
        await navigator.clipboard.writeText($(input).value);
        $('roomStatus').textContent = label+' copiado';
      } catch {
        $(input).select();
        $('roomStatus').textContent = 'Copia el texto seleccionado';
      }
    };
  }
  function remove(id) {
    const p = peers.get(id);
    if (!p) return;
    const {float,string,pole,sword}=p.tools;
    pole.removeFromParent();p.g.userData.a2.remove(sword);
    scene.remove(float,string,p.g,p.boat);
    string.geometry.dispose();
    p.label.remove();
    const geometries = new Set();
    world.winter.remove(p.g);
    p.g.traverse(o => { if(o.geometry) geometries.add(o.geometry); });
    geometries.forEach(g => g.dispose());
    world.clearFriend(id);
    peers.delete(id);
  }
  const item = (k,v) => {
    const c=clothes[k];
    return c.o[Object.hasOwn(c.o,v) ? v : c.base];
  };
  function receive(id,data,inside,house,{lot,cast,social,ride,appearance,vessel,pass,pole,guide,snow}) {
    let p=peers.get(id);
    const [a,x,y,z,r,,name,who,coat,pant,hat,scarf]=data;
    const look=data.slice(7).join('/');
    const landChanged=!p || p.data[6]!==name || JSON.stringify(p.lot)!==JSON.stringify(lot);
    const changed = !p || p.guide!==guide || !!p.vessel!==!!vessel || p.house!==house || p.data[0]!==a || p.data[6]!==name || (p.data[5]===5)!==(data[5]===5);
    if (!p || p.look!==look) {
      remove(id);
      const c=item('coat',coat), h=item('hat',hat), s=item('scarf',scarf);
      const g=person(Object.hasOwn(characters,who)?characters[who]:characters.nico,
        {coat:c,pant:item('pant',pant),scarf:s.no?{c:c.c2}:s}, h.k==='nada'?null:{...h,k:h.k||'paja'});
      const label=document.createElement('span');
      g.name='roomPlayer';
      label.className='friendLabel';
      label.hidden=true;
      // Los avisos y controles del HUD deben quedar delante del nombre.
      $('hud').before(label);
      p={g,look,boat:boat.clone(),label,target:new T.Vector3(),phase:0};
      equip(p);
      p.boat.name='roomBoat';
      p.boat.rotation.set(0,0,0,'YXZ');
      p.boat.visible=g.visible=false;
      scene.add(g,p.boat);
      peers.set(id,p);
    }
    if(!p.data && !dialog.open && $('title').hidden) toast(name+' entró en la sala');
    if(p.label.textContent!==name) p.label.textContent=name;
    p.target.set(x,y,z);
    if (!p.data || p.data[0]!==a || p.g.position.distanceToSquared(p.target)>144) {
      p.g.position.copy(p.target);
      p.g.rotation.y=r;
    }
    p.inside=inside; p.house=house;
    if(!p.data)crew.dirty();
    Object.assign(p,{id,data,lot,cast,social,appearance,vessel,pass,pole,guide,snow});
    rider(p,ride);
    if(landChanged)lots();
    if(changed) refresh();
  }
  function disconnect() {
    clearTimeout(retry);
    retry=null;
    if(ready&&socket?.readyState===1)journal.tick(true);
    const old=socket;
    socket=null;
    old?.close();
    districtReady=false;world.village.sync(null);world.pueblo.sync(null);
    ready=false;proof='';journal.clear();lights.reset();bonds.clear();
    danceOffer=null;
    world.endDance();
    world.stopNet();
    pairOffer=null;world.tours.end();world.campaign.end();world.campaign.checkpoint(0);
    signals.clear();
    expanded=false;
    radio.hidden=true;
    clearTimeout(seatTimer);boarding="";
    voice.disconnect();crew.clear();world.adventure(null,me,now());
    active="";leaveArena();
    syncLots([]);
    setClock(null);
    if(visiting())exitVisit();
    match=null;
    if(raceKey) stopRace(raceKey);
    raceKey=pending=lastResult='';
    unread=0;
    clearTimeout(timer);
    $('roomChat').replaceChildren();
    $('roomProgress').textContent='';
    $('chatText').value='';
    board.hidden=true;
    for(const id of peers.keys()) remove(id);
  }
  $('leaveRoom').onclick = () => {
    const leaving=socket || retry;
    disconnect();
    world.switchWorld('solo');
    if(leaving && remembered){
      status='Saliste. Puedes volver con el mismo código.';
      title.textContent='Volver a mi sala';
      refresh();
      return;
    }
    if (remembered) {
      world.forgetWorld(code);
      lagoRoom.forget(code);
      remembered = false;
    }
    code=''; status='Saliste de la sala';
    $('invitation').value='';
    title.textContent='Jugar con amigos';
    delete title.dataset.invite;
    url.searchParams.delete('sala');
    history.replaceState(null,'',url);
    refresh();
  };
  const roomURL=key=>'wss://lago-bruma-salas.epenalba0.workers.dev/sala/'+key+'?v=2';
  let districtReady=false;
  let proof='',entering=false;
  const available=()=>!entering && (!socket||ready) && (!playing()||dialog.open||canOpen());
  function enterInvitation(key,name,feedback){
    if(!available())return feedback('Termina la actividad y pide otra invitación.');
    entering=true;
    const candidate=new WebSocket(roomURL(key));
    const timeout=setTimeout(()=>candidate.close(),12000);
    candidate.onclose=e=>{
      clearTimeout(timeout);entering=false;
      feedback(e.code===4003?'La sala está llena.':'No se pudo entrar. Vuelve a intentarlo.');
    };
    candidate.onmessage=event=>{
      if(JSON.parse(event.data).type!=='ready')return;
      clearTimeout(timeout);entering=false;
      if(!available())return candidate.close();
      disconnect();
      code=key;nick=name;mic=false;tries=0;
      $('autoVoice').checked=false;voice.choose(false);
      url.searchParams.delete('sala');
      history.replaceState(null,'',url);
      connect(candidate,event);
      if(dialog.open)dialog.close();
      if(!playing())$('go').click();
      toast('Ya estás en la sala · Micrófono apagado',4);
    };
  }
  const journal=makeJournal({dialog,post,toast,identity:world.roomIdentity,playing,photos:world.photos,myHome,myLot,myGarden:world.myGarden,
    visitHome,visiting,exitVisit,updateVisit:world.updateVisit,lots,names});
  $('journal').after($('events'));
  $('events').hidden=true;
  const lights=makeLanterns({T,scene,ground:world.ground,areas,post,now,toast,play:playing,
    travel:area=>goTo(null,area),calm:world.calm,alerts:world.alerts,caption:world.caption});
  const bonds=makeBonds({world,peers,post,playing,ready:()=>ready,dialog,toast,refresh,
    invite:(to,kind)=>closeForDance(()=>post({type:'danceInvite',to,kind}))});
  const invites=roomInvites({dialog,field,beep:radioBeep,toast,join:enterInvitation,available,
    profile:()=>({name:ready?nick:field.value||nick||saved?.nick||'',saved:lagoRoom.last()?.code,
      room:ready?code:'',proof,full:count()>=3})});
  function connect(candidate,first) {
    if(!candidate)disconnect();
    if (!code) code=roomCodes.create();
    const ws = socket = candidate || new WebSocket(roomURL(code));
    status='Conectando…';
    refresh();
    const timeout=setTimeout(()=>{if(ws===socket && !ready) ws.close()},12000);
    const identity=lagoWorlds.key(code);
    const handle = (e,worldId) => {
      if (ws!==socket) return;
      const msg=JSON.parse(e.data), {type,id,data,left}=msg;
      if(type==='ready'){
        clearTimeout(timeout);
        world.switchWorld(worldId,{code,nick});
        $('myWorlds').open=false;$('villageName').value='';
        proof=msg.proof||'';
        me=id;voice.connect(me);
        offset=msg.now-performance.now();
        setClock(now);
        nextPing=0;
        ready=true; tries=0; last=''; next=0; status='';
        remembered=true;
        if(!lagoRoom.save({code,nick,mic})){
          // Si no hay almacenamiento, el enlace permite volver al recargar.
          url.searchParams.set('sala',code);
          history.replaceState(history.state,'',url);
        }
        title.textContent='Mi sala';
        invites.joined();
        refresh();
        send(performance.now());
        post({type:'sync'});
        journal.start(code);
        world.roomIdentity('contacts/v1').then(contact=>{
          if(ws===socket&&ready)post({type:'contact',contact});
        }).catch(()=>toast('No se pudo abrir la lista de amistades'));
      } else if(type==='journal'){
        world.pueblo.sync(msg.pueblo||null);
        if(msg.village){
          districtReady=true;world.village.sync(msg.village,msg.answer);
          $('districtRoute').lastElementChild.textContent=world.village.status()+' · Marcar camino';
          $('district').hidden=!playing()||snapshot()[0]!=='lago';
        }
        if(msg.name){world.worldName(msg.name);drawWorlds()}
        socialEvent(msg);
      } else if(left) {
        if(visiting()===id&&!journal.keepVisit(id)){exitVisit(); toast('El anfitrión salió de la sala');}
        bonds.gone(id);world.endDance(id);world.stopNet(id);remove(id); crew.gone(id);lots(); refresh();
      } else if(data) receive(id,data,msg.inside,msg.house,msg);
      else socialEvent(msg);
    };
    // El saludo inicial y los movimientos deben procesarse en orden.
    const queue=[];
    ws.onmessage=e=>queue.push(e);
    identity.then(worldId=>{
      if(socket!==ws)return;
      ws.onmessage=e=>handle(e,worldId);
      for(const event of queue)handle(event,worldId);
    }).catch(()=>{if(socket===ws){ws.close();toast('No se pudo abrir el mundo.')}});
    ws.onclose = e => {
      clearTimeout(timeout);
      if(socket!==ws) return;
      disconnect();
      if(e.code===4003) status='La sala ya tiene tres jugadores.';
      else if(e.code===4002) status='Revisa el nombre y vuelve a entrar.';
      else if(tries<3) {
        status='Reconectando…';
        retry=setTimeout(connect,1500*2**tries++);
      } else status='Sin conexión. Tu casa se conserva en este mundo hasta que salgas.';
      refresh();
      if(!dialog.open) toast(status);
    };
    if(first)ws.onmessage(first);
  }
  $('invitation').oninput=()=>{
    $('invitation').setCustomValidity('');
    $('joinRoom').textContent=$('invitation').value.trim()?'Unirme a la sala':'Crear sala';
  };
  $('roomForm').onsubmit = e => {
    e.preventDefault();
    const name=field.value.trim().normalize('NFC');
    if(!/^[\p{L}\p{N} ._-]{1,18}$/u.test(name)){
      field.setCustomValidity('Usa letras, números, espacios, punto, guion o guion bajo.');
      return field.reportValidity();
    }
    const pasted=$('invitation').value.trim();
    if(!code && pasted){
      let room=roomCodes.parse(pasted);
      try{
        const link=new URL(pasted);
        room=link.origin===url.origin && link.pathname===url.pathname ? link.searchParams.get('sala') : '';
      }catch{}
      if(!/^[a-f0-9]{24}$/.test(room)){
        $('invitation').setCustomValidity('Revisa el código o pega el enlace completo de la sala.');
        return $('invitation').reportValidity();
      }
      code=room;
    }
    nick=name;
    if(!ready) { mic=$('autoVoice').checked; voice.choose(mic); tries=0; connect(); return; }
    if(!$('title').hidden) {
      dialog.addEventListener('close',()=> $('go').click(),{once:true});
    }
    dialog.close();
  };
  function send(now) {
    if(!ready || socket.readyState!==1 || now<next) return;
    next=now+100;
    const data=snapshot();
    data[6]=nick;
    if(now>=nextPing){
      ping=now;
      nextPing=now+30000;
      post({type:'clock'});
    }
    if(active && match.start<=now+offset)post({type:'input',key:active,...arenaInput()});
    const text=JSON.stringify({type:'move',data,snow:world.winter.data(),guide:world.canGuide(),pole:world.poleState(),appearance:world.lookState(),vessel:world.vessel(),pilot:world.pilot(),up:handsUp(),lot:myLot(),cast:fishing(),inside:data[0]==='casa'?visiting():null,wing:world.wing(),house:hasHome()});
    if(text!==last || now-sent>20000 || confirmSeat&&now-sent>420) {
      // Repetir una sola vez el asiento estable si la última posición llegó entre dos pulsos.
      confirmSeat=data[0]==='hielo'&&data[5]===6&&text!==last;
      socket.send(text);
      last=text; sent=now;
    }
  }
  const point=new T.Vector3();
  function step(dt,area,mode) {
    if(visiting() && visiting()!=='refugio' && !peers.has(visiting()) && !journal.house(visiting())) exitVisit();
    if (!ready) return;
    if(match) {
      updateBoard();
      if(match.start && now()>=match.start && dialog.open && (!$('pescaRoom').hidden || !$('regataRoom').hidden)) refreshContest();
    }
    send(performance.now());
    if(performance.now()>=nextRadio){
      nextRadio=performance.now()+200;
      updateRadio();
    }
    lights.tick(area,loc(),canOpen()&&world.canGesture()&&!participant());
    bonds.tick();
    crew.tick(dt);
    journal.tick();
    if(performance.now()>=nextVoice){
      nextVoice=performance.now()+100;
      voice.step([...peers].filter(([,p])=>p.social && p.g.visible && p.data[0]===area && (area!=='casa'||locationId()===(p.inside||p.id)))
        .map(([id,p])=>{
          const v=cam.matrixWorld.elements,here=loc(),distance=here.distanceTo(p.target);
          const pan=Math.max(-.86,Math.min(.86,((p.target.x-here.x)*v[0]+(p.target.z-here.z)*v[2])/Math.max(2,distance)));
          return {id,name:p.data[6],distance,pan};
        }));
    }
    if (!peers.size) return;
    cam.updateMatrixWorld();
    for (const [id,p] of peers) {
      const {g,data,label}=p, act=data[5];
      const visible=area===data[0] && (area!=='casa' || locationId()===(p.inside||id)) && mode!=='title' && mode!=='viaje' && act!==5;
      g.visible=visible;
      p.boat.visible=visible && act===2 && !p.pass;
      if(!visible)world.poseFriend(g,id,p.appearance,dt,false,act);
      label.hidden=true;
      if (!visible) {p.tools.float.visible=p.tools.string.visible=false;continue;}
      const k=1-Math.exp(-dt*10);
      g.position.lerp(p.target,k);
      const a=data[4]-g.rotation.y;
      g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*k;
      p.phase+=dt*(act===1?11:3);
      const {a1,a2,l1,l2,to,hd}=g.userData;
      const swing=Math.sin(p.phase)*(act===1?.58:act===4?.3:.025);
      l1.rotation.x=act===2 || act===6?-1.4:swing;
      l2.rotation.x=act===2 || act===6?-1.4:-swing;
      a1.rotation.x=act===3?-1.2:-swing;
      a2.rotation.x=act===3?-1.05:swing;
      to.position.y=.44+Math.abs(swing)*.13;
      hd.rotation.z=.04*Math.sin(p.phase*.5);
      const expression=g.userData.expression.morphTargetInfluences;
      expression[0]=Math.pow(Math.max(0,Math.cos(p.phase*.54)),160);
      expression[2]=.55;
      g.rotation.x=act===4?1.1:0;
      const special = p.pass || p.cast || (area==='feria' && p.ride && now()<p.ride.until)
        || (match?.start && arenas(match.kind) && match.players.some(q=>q.id===id && !q.out));
      world.poseFriend(g,id,p.appearance,dt,true,act,special,p.snow);
      if(p.boat.visible && p.vessel)world.vesselPose(p.boat,p.vessel,dt);
      else if (p.boat.visible) {p.boat.position.copy(g.position);p.boat.rotation.set(0,g.rotation.y,0,'YXZ');}
      if(p.pass)world.passengerPose(g,p.pass,p.pass.id===me?world.localBoat():peers.get(p.pass.id)?.boat);
      if(p.wasRiding){
        g.rotation.z=0;
        l1.rotation.z=l2.rotation.z=a1.rotation.z=a2.rotation.z=0;
      }
      gear(p,id,dt);
      world.winter.decorate(g,g.userData,p.snow,dt);
      if(area==='hielo')world.traceSnow(g,g.position.x,g.position.y,g.position.z,act===1,p.snow);
      if(p.snow?.phase==='go')p.tools.pole.visible=false;
      p.wasRiding=area==='feria' && p.ride && now()<p.ride.until && seatPeer(g,p.ride);
      point.copy(g.position); point.y+=2.9;
      if(mode==='foto' || dialog.open || point.distanceToSquared(cam.position)>70*70)continue;
      point.project(cam);
      if(Math.abs(point.x)>.96 || Math.abs(point.y)>.96 || Math.abs(point.z)>1)continue;
      label.hidden=false;
      label.style.left=(point.x+1)*50+'%';
      label.style.top=(1-point.y)*50+'%';
    }
  }
  addEventListener('pagehide',()=>{disconnect();refresh()});
  return {step,bridge:()=>ready?journal.bridge():null,
    rodHelp(x,z){
      if(!ready||participant())return null;
      for(const [id,p] of peers)if(p.cast?.[0]==='reel'&&p.data[0]==='lago'&&Math.hypot(x-p.data[1],z-p.data[3])<8)
        return {l:'Ayudar a pescar',f:()=>post({type:'assistReel',to:id})};
      return null;
    },sharePhoto:journal.share,action:arenaAction,quitArena,openPairs,pairSend:post,
    locationId,design:(to,msg)=>post({type:'design',to,...msg}),refuge:msg=>post({type:'refuge',...msg}),
    now,self:()=>me,roster:()=>[...peers].map(([id,p])=>({id,snow:p.snow,yaw:p.data[4],guide:p.guide===true,name:p.data[6],area:p.data[0],x:p.data[1],y:p.data[2],z:p.data[3],inside:p.inside,act:p.data[5]})),
    follow(dt){if(world.pilot())world.followPilot(peers.get(world.pilot())?.vessel,dt)},
    pulse:type=>post({type}),
    net:key=>post(key?{type:'haulNet',key}:{type:'castNet'}),
    objective:type=>{if(match&&participant())post({type,key:match.key})},
    echo:(round,hint)=>{if(match?.kind==='ecos' && participant())post({type:'checkpoint',key:match.key,round,hint})},
    booth(k,points){
      if(match?.kind==='feria'&&participant()&&now()>=match.start)
        post({type:'booth',key:match.key,k,points:Math.round(points)});
    },boardRide,trainStart,offRide:()=>post({type:'off'}),
    visit(id){show();if(dialog.open)visit(id)},
    activeRace:key=>key===raceKey,
    raceEnd(key,quit){
      if(key===raceKey){
        raceKey='';
        post({type:quit?'quit':'finish',key});
      }
    },
    catchFish(cm,species){
      if(ready&&!participant())post({type:'reelLanded'});
      if(['pesca','tallas','variedad'].includes(match?.kind) && participant() && match.start && now()>=match.start && now()<match.end)
        post({type:'catch',key:match.key,cm,species});
    },
    updateRoom:()=>entering||boarding||participant()||retry||socket&&!ready?null:ready?code:'',
    rejoin(key){
      if(!key||key!==code||!remembered||socket)return;
      mic=false;$('autoVoice').checked=false;voice.choose(false);
      connect();
    },
    count:()=>ready?count():0};
}
