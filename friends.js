// Una sala es opcional. No se envían ni se importan partidas.
function makeFriends({ T, scene, cam, boat, person, characters, clothes, snapshot, canOpen, pause, toast, myHome, visiting, visitHome, exitVisit, hasHome, setClock, canRace, race, stopRace }) {
  const $ = id => document.getElementById(id);
  const areas = {lago:'Lago', hielo:'Nevada', puerto:'Puerto', feria:'Feria', pirata:'Pirata', mar:'Mar', casa:'En casa'};
  const url = new URL(location.href);
  const invite = url.searchParams.get('sala') || '';
  let code = /^[a-f0-9]{24}$/.test(invite) ? invite : '';
  const peers = new Map();
  let socket, ready = false, retry, tries = 0, last = '', sent = 0, next = 0, nick = '', status = '';
  const title = $('titleFriends');
  title.disabled=false;
  if (code) {
    title.dataset.invite = '';
    title.textContent = 'Entrar en la sala';
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'rooms';
  dialog.setAttribute('aria-labelledby', 'roomsTitle');
  dialog.innerHTML = `<header><h2 id="roomsTitle">Jugar con amigos</h2><button id="roomClose">Cerrar</button></header>
    <p id="roomText">Hasta tres personas. Quien tenga el enlace puede chatear y visitar tu casa sin editarla. Tu partida y tus fotos son privadas.</p>
    <form id="roomForm"><div id="identify"><label for="roomName">Tu nombre en la sala</label>
    <input id="roomName" maxlength="18" autocomplete="off" placeholder="Tu apodo" required></div>
    <p id="roomStatus" role="status"></p><ul id="roomList"></ul>
    <section id="social" hidden>
      <div class="roomBar"><strong>Chat de la sala</strong><label><input id="silentRoom" type="checkbox"> Silenciar</label></div>
      <div id="roomChat" role="log" aria-label="Mensajes"></div>
      <div class="roomBar"><input form="sendChat" id="chatText" aria-label="Mensaje" placeholder="Escribe un mensaje…" maxlength="180" autocomplete="off">
      <button id="sayRoom" form="sendChat">Enviar</button></div>
      <details id="challenges"><summary>Retos entre amigos</summary>
      <p id="challengeHint"></p><div class="roomBar"><button type="button" id="pescaRoom">Pesca</button><button type="button" id="regataRoom">Regata</button><button type="button" id="quitRoomGame">Retirarme</button></div></details>
      <p id="result" role="status"></p>
    </section>
    <details id="shareRoom" hidden open><summary>Invitar a la sala</summary><label for="roomLink">Enlace de invitación</label>
    <input id="roomLink" readonly><button type="button" id="copyRoom">Copiar enlace</button>
    <p>Quien tenga el enlace puede entrar. Cada jugador conserva su progreso.</p></details>
    <button id="joinRoom" type="submit"></button>
    <button type="button" id="leaveRoom" hidden>Salir de la sala</button></form><form id="sendChat"></form>`;
  document.body.append(dialog);
  const board=document.createElement('div');
  board.id='roomScore';
  board.hidden=true;
  document.body.append(board);
  let me, offset=0, ping=0, nextPing=0, pending='', timer, match=null, raceKey='', unread=0, lastResult='';
  const now=()=>performance.now()+offset;
  const post=msg=>{if(ready && socket?.readyState===1) socket.send(JSON.stringify(msg))};
  const participant=()=>match?.players.find(p=>p.id===me && !p.out);
  const playing=()=>$('title').hidden;
  const kind=m=>m.kind==='pesca'?'Pesca':'Regata';
  function scores(m) {
    return m.players.map(p=>p.name+' '+(p.out?'retirado':m.kind==='pesca'?
      p.score+(p.cm?' ('+p.cm+' cm)':''):p.score?(p.score/1000).toFixed(2)+' s':'…')).join(' · ');
  }
  function updateBoard(){
    board.hidden=!match?.start || !participant() || dialog.open || !playing();
    if(board.hidden)return;
    const t=now(), wait=t<match.start;
    const s=Math.max(0,Math.ceil(((wait?match.start:match.end)-t)/1000));
    const label=kind(match)+(wait?' en ':' · ')+s+' s · '+scores(match);
    if(board.textContent!==label) board.textContent=label;
  }
  function refreshContest(){
    const joined=participant(), waiting=match && !match.start;
    $('result').textContent=match ? kind(match)+' · '+(waiting?'Esperando rival… ':now()<match.start?'Preparados · ':'En curso · ')+scores(match) : lastResult;
    for(const k of ['pesca','regata']){
      const btn=$(k+'Room');
      btn.hidden=!!(joined || match && (match.kind!==k || match.start && now()>=match.start));
      btn.disabled= !playing() || (k==='regata' && !canRace());
      btn.textContent=match?'Unirme a '+kind(match):k==='pesca'?'Torneo de pesca':'Regata';
    }
    $('quitRoomGame').hidden=!joined;
    $('challengeHint').textContent=!playing()?'Empieza a jugar para competir.':
      'Pesca durante 2 min en cualquier isla. Gana quien pesque más y desempata el pez mayor. Para la regata, reuníos en tierra en el Lago.';
  }
  function contest(m){
    const old=match;
    if(m && dialog.open) $('challenges').open=true;
    match=m?.winners ? null : m;
    if(m?.winners){
      lastResult=(m.winners.length>1?'Empate · '+m.winners.join(', '):m.winners.length?'Ganó '+m.winners[0]:'Sin ganador')+' · '+scores(m);
      toast(lastResult,7);
    } else if(!m && old) {
      lastResult='Reto cancelado';
      toast(lastResult);
    } else if(m && !old && !participant()) toast(m.players[0].name+' propone '+kind(m)+'. Abre Amigos para unirte.',6);
    if(raceKey && (!participant() || raceKey!==match.key)){
      const key=raceKey;
      raceKey='';
      stopRace(key);
    }
    if(match?.start && participant() && !participant().score && !raceKey && now()<match.start){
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
        toast('Prepara la caña. ¡La pesca empieza en unos segundos!',5);
      }
    }
    refreshContest();
    updateBoard();
  }
  for (const k of ['regata','pesca']) $(k+'Room').onclick=()=>post({type:'join',kind:k});
  $('quitRoomGame').onclick=()=>post({type:'quit'});
  function visit(id){
    if(pending || visiting())return;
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
    if(m.type==='clock') offset=m.now-(ping+performance.now())/2;
    if(m.type==='chat') chat(m);
    if(m.type==='slow') $('roomStatus').textContent='Espera un momento antes de enviar otro mensaje.';
    if(m.type==='contest') contest(m.match);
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
  function refresh() {
    $('roomStatus').textContent = status || (ready ? 'En la sala · '+count()+' de 3' : '');
    $('bFriends').lastChild.textContent=ready?'Amigos ('+count()+'/3)':'Amigos';
    $('roomText').hidden=$('identify').hidden=ready;
    $('social').hidden=!ready;
    if(unread) $('bFriends').lastChild.textContent+=' · '+unread+' ✉';
    refreshContest();
    $('roomList').replaceChildren();
    for (const [id,p] of peers) {
      const item = document.createElement('li');
      item.textContent = p.data[6]+' · '+(p.data[5]===5?'Llegando…':areas[p.data[0]]);
      if(p.house && playing() && !visiting()){
        const btn=document.createElement('button');
        btn.type='button';
        btn.textContent='Visitar casa';
        btn.onclick=()=>visit(id);
        item.append(btn);
      }
      $('roomList').append(item);
    }
    $('leaveRoom').hidden = !socket && !retry;
    $('shareRoom').hidden = !ready;
    $('joinRoom').disabled = !ready && !!socket;
    $('joinRoom').textContent = ready ? ($('title').hidden ? 'Volver al juego' : 'Empezar a jugar') :
      socket ? 'Conectando…' : code ? 'Unirme a la sala' : 'Crear sala';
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
    field.value = nick || characters[snapshot()[7]]?.n || 'Nico';
    field.setCustomValidity('');
    refresh();
    dialog.showModal();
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
  $('roomLink').onclick = e => e.target.select();
  $('copyRoom').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('roomLink').value);
      $('roomStatus').textContent = 'Enlace copiado';
    } catch {
      $('roomLink').select();
      $('roomStatus').textContent = 'Copia el enlace seleccionado';
    }
  };
  function remove(id) {
    const p = peers.get(id);
    if (!p) return;
    scene.remove(p.g, p.boat);
    p.label.remove();
    const geometries = new Set();
    p.g.traverse(o => { if(o.geometry) geometries.add(o.geometry); });
    geometries.forEach(g => g.dispose());
    peers.delete(id);
  }
  const item = (k,v) => {
    const c=clothes[k];
    return c.o[Object.hasOwn(c.o,v) ? v : c.base];
  };
  function receive(id,data,inside,house) {
    let p=peers.get(id);
    const [a,x,y,z,r,,name,who,coat,pant,hat,scarf]=data;
    const look=data.slice(7).join('/');
    const changed = !p || p.house!==house || p.data[0]!==a || p.data[6]!==name || (p.data[5]===5)!==(data[5]===5);
    if (!p || p.look!==look) {
      remove(id);
      const c=item('coat',coat), h=item('hat',hat), s=item('scarf',scarf);
      const g=person(Object.hasOwn(characters,who)?characters[who]:characters.nico,
        {coat:c,pant:item('pant',pant),scarf:s.no?{c:c.c2}:s}, h.k==='nada'?null:{...h,k:h.k||'paja'});
      const label=document.createElement('span');
      g.name='roomPlayer';
      label.className='friendLabel';
      label.hidden=true;
      document.body.append(label);
      p={g,look,boat:boat.clone(),label,target:new T.Vector3(),phase:0};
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
    p.data=data;
    if(changed) refresh();
  }
  function disconnect() {
    clearTimeout(retry);
    retry=null;
    const old=socket;
    socket=null;
    old?.close();
    ready=false;
    setClock(null);
    if(visiting())exitVisit();
    match=null;
    if(raceKey) stopRace(raceKey);
    raceKey=pending=lastResult='';
    unread=0;
    clearTimeout(timer);
    $('roomChat').replaceChildren();
    $('chatText').value='';
    board.hidden=true;
    for(const id of peers.keys()) remove(id);
  }
  $('leaveRoom').onclick = () => {
    disconnect();
    code=''; status='Saliste de la sala';
    title.textContent='Jugar con amigos';
    delete title.dataset.invite;
    url.searchParams.delete('sala');
    history.replaceState(null,'',url);
    refresh();
  };
  function connect() {
    disconnect();
    if (!code) code=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
    const ws = socket = new WebSocket('wss://lago-bruma-salas.epenalba0.workers.dev/sala/'+code+'?v=2');
    status='Conectando…';
    refresh();
    const timeout=setTimeout(()=>{if(ws===socket && !ready) ws.close()},12000);
    ws.onmessage = e => {
      if (ws!==socket) return;
      const msg=JSON.parse(e.data), {type,id,data,left}=msg;
      if(type==='ready'){
        clearTimeout(timeout);
        me=id;
        offset=msg.now-performance.now();
        setClock(now);
        nextPing=0;
        ready=true; tries=0; last=''; next=0; status='';
        title.textContent='Mi sala';
        refresh();
        send(performance.now());
        post({type:'sync'});
      } else if(left) {
        if(visiting()===id){exitVisit(); toast('El anfitrión salió de la sala');}
        remove(id); refresh();
      } else if(data) receive(id,data,msg.inside,msg.house);
      else socialEvent(msg);
    };
    ws.onclose = e => {
      clearTimeout(timeout);
      if(socket!==ws) return;
      disconnect();
      if(e.code===4003) status='La sala ya tiene tres jugadores.';
      else if(e.code===4002) status='Revisa el nombre y vuelve a entrar.';
      else if(tries<3) {
        status='Reconectando…';
        retry=setTimeout(connect,1500*2**tries++);
      } else status='Sin conexión. Puedes seguir jugando en solitario.';
      refresh();
      if(!dialog.open) toast(status);
    };
  }
  $('roomForm').onsubmit = e => {
    e.preventDefault();
    const name=field.value.trim().normalize('NFC');
    if(!/^[\p{L}\p{N} ._-]{1,18}$/u.test(name)){
      field.setCustomValidity('Usa letras, números, espacios, punto, guion o guion bajo.');
      return field.reportValidity();
    }
    nick=name;
    if(!ready) { tries=0; connect(); return; }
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
    const text=JSON.stringify({type:'move',data,inside:data[0]==='casa'?visiting():null,house:hasHome()});
    if(text!==last || now-sent>20000) {
      socket.send(text);
      last=text; sent=now;
    }
  }
  const point=new T.Vector3();
  function step(dt,area,mode) {
    if(visiting() && !peers.has(visiting())) exitVisit();
    if (!ready) return;
    if(match) {
      updateBoard();
      if(match.start && now()>=match.start && dialog.open && (!$('pescaRoom').hidden || !$('regataRoom').hidden)) refreshContest();
    }
    send(performance.now());
    if (!peers.size) return;
    cam.updateMatrixWorld();
    for (const [id,p] of peers) {
      const {g,data,label}=p, act=data[5];
      const visible=area===data[0] && (area!=='casa' || (visiting()||me)===(p.inside||id)) && mode!=='title' && mode!=='viaje' && act!==5;
      g.visible=visible;
      p.boat.visible=visible && act===2;
      label.hidden=true;
      if (!visible) continue;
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
      if (p.boat.visible) {p.boat.position.copy(g.position);p.boat.rotation.y=g.rotation.y;}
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
  return {step,
    activeRace:key=>key===raceKey,
    raceEnd(key,quit){
      if(key===raceKey){
        raceKey='';
        post({type:quit?'quit':'finish',key});
      }
    },
    catchFish(cm){
      if(match?.kind==='pesca' && participant() && match.start && now()>=match.start && now()<match.end)
        post({type:'catch',key:match.key,cm});
    },
    count:()=>ready?count():0};
}
