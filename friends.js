// Una sala es opcional. No se envían ni se importan partidas.
function makeFriends({ T, scene, cam, boat, person, characters, clothes, snapshot, canOpen, pause, toast }) {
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
    <p id="roomText">Hasta tres personas por sala. Al desembarcar podréis veros en la misma isla. Cada uno conserva sus monedas y su partida.</p>
    <form id="roomForm"><label for="roomName">Tu nombre en la sala</label>
    <input id="roomName" maxlength="18" autocomplete="off" placeholder="Tu apodo" required>
    <p id="roomStatus" role="status"></p><ul id="roomList"></ul>
    <div id="shareRoom" hidden><label for="roomLink">Enlace de invitación</label>
    <input id="roomLink" readonly><button type="button" id="copyRoom">Copiar enlace</button>
    <p>Quien tenga el enlace puede entrar. Las casas son individuales.</p></div>
    <button id="joinRoom" type="submit"></button>
    <button type="button" id="leaveRoom" hidden>Salir de la sala</button></form>`;
  document.body.append(dialog);
  const field = $('roomName');
  const count = () => peers.size + 1;
  function refresh() {
    $('roomStatus').textContent = status || (ready ? 'En la sala · '+count()+' de 3' : '');
    $('bFriends').lastChild.textContent=ready?'Amigos ('+count()+'/3)':'Amigos';
    $('roomList').replaceChildren();
    for (const p of peers.values()) {
      const item = document.createElement('li');
      item.textContent = p.data[6]+' · '+(p.data[5]===5?'Llegando…':areas[p.data[0]]);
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
    pause(true);
    $('menu').classList.remove('open');
    $('bMenu').setAttribute('aria-expanded','false');
    field.value = nick || characters[snapshot()[7]]?.n || 'Nico';
    field.setCustomValidity('');
    refresh();
    dialog.showModal();
    if (!ready) field.select();
  }
  title.onclick = $('bFriends').onclick = show;
  $('roomClose').onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('keyup', e => e.stopPropagation());
  dialog.addEventListener('close', () => {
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
  function receive(id,data) {
    let p=peers.get(id);
    const [a,x,y,z,r,,name,who,coat,pant,hat,scarf]=data;
    const look=data.slice(7).join('/');
    const changed = !p || p.data[0]!==a || p.data[6]!==name || (p.data[5]===5)!==(data[5]===5);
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
    const ws = socket = new WebSocket('wss://lago-bruma-salas.epenalba0.workers.dev/sala/'+code);
    status='Conectando…';
    refresh();
    const timeout=setTimeout(()=>{if(ws===socket && !ready) ws.close()},12000);
    ws.onmessage = e => {
      if (ws!==socket) return;
      const {type,id,data,left}=JSON.parse(e.data);
      if(type==='ready'){
        clearTimeout(timeout);
        ready=true; tries=0; last=''; next=0; status='';
        title.textContent='Mi sala';
        refresh();
        send(performance.now());
      } else if(left) {
        remove(id); refresh();
      } else if(data) receive(id,data);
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
    const text=JSON.stringify(data);
    if(text!==last || now-sent>20000) {
      socket.send(text);
      last=text; sent=now;
    }
  }
  const point=new T.Vector3();
  function step(dt,area,mode) {
    if (!ready) return;
    send(performance.now());
    if (!peers.size) return;
    cam.updateMatrixWorld();
    for (const p of peers.values()) {
      const {g,data,label}=p, act=data[5];
      const visible=area===data[0] && area!=='casa' && mode!=='title' && mode!=='viaje' && act!==5;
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
  return {step, count:()=>ready?count():0};
}
