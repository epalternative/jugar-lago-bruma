// Voz directa por defecto. La radio por sala requiere activación explícita.
function makeVoice({ post, toast, auto=false, spatial=()=>true, speech=()=>{} }) {
  const root = document.getElementById('voiceRoom');
  const $ = id => root.querySelector('#' + id);
  const range = 28;
  root.innerHTML = `<details>
    <summary>Voz de proximidad <span id="voiceState">Apagada</span></summary>
    <p id="voiceInfo">Activa tu micrófono para hablar con quienes también activen la voz cerca de ti. El volumen baja con la distancia y la conexión se corta a 28 m o al cambiar de zona.</p>
    <p>Conexión directa entre jugadores. Pueden conocer tu dirección IP. Usa la voz solo con personas de confianza. Al ocultar la pestaña se apaga el micrófono.</p>
    <p id="voiceStatus" role="status"></p>
    <label class="talkMode"><input id="holdTalk" type="checkbox"> Mantener para hablar</label>
    <small>Con la voz activa, mantén el botón de micrófono en el juego o la tecla T. Al soltar, dejas de transmitir.</small>
    <div id="voicePeers"></div>
    <div id="voiceLevels" hidden>
      <label>Tu micro <meter id="voiceIn" min="0" max="1" value="0"></meter></label>
      <label>Lo que recibes <meter id="voiceOut" min="0" max="1" value="0"></meter></label>
    </div>
    <div class="voiceControls">
      <button type="button" id="voiceStart" aria-describedby="voiceInfo">Activar micrófono</button>
      <button type="button" id="voiceMute" hidden>Silenciar mi micro</button>
      <button type="button" id="voiceStop" hidden>Apagar voz</button>
      <button type="button" id="voiceListen" hidden>Reanudar audio</button>
      <button type="button" id="voiceRetry" hidden>Reconectar voz</button>
    </div>
    <div id="radioBox" hidden>
      <p>Si falla la conexión directa, activen ambos la radio. El audio pasa por el servidor de la sala sin guardarse. Solo se escucha a menos de 28 m.</p>
      <button type="button" id="radioToggle">Usar radio de respaldo</button>
    </div>
  </details>`;
  const indicator=document.createElement('button');
  indicator.id='voiceLive';
  indicator.hidden=true;
  indicator.type='button';
  const holdTalk=$('holdTalk'),levels=new Map();
  let talking='',rowsKey='',positions=new Map();
  try{holdTalk.checked=localStorage.getItem('lago-pulsar-voz')==='1'}catch{}
  function transmit(source,on){
    if(!stream||!holdTalk.checked)return;
    if(on&&(talking||document.hidden)||!on&&source&&source!==talking)return;
    talking=on?source:'';
    stream.getAudioTracks().forEach(t=>t.enabled=on);
    refresh();
  }
  holdTalk.onchange=()=>{
    try{localStorage.setItem('lago-pulsar-voz',holdTalk.checked?'1':'0')}catch{}
    talking='';silent=true;
    stream?.getAudioTracks().forEach(t=>t.enabled=false);
    lastUI='';refresh();
  };
  indicator.onclick=()=>{if(!holdTalk.checked)$('voiceMute').click()};
  indicator.onpointerdown=e=>{
    if(!holdTalk.checked||e.button!==0)return;
    e.preventDefault();indicator.setPointerCapture(e.pointerId);
    transmit('pointer'+e.pointerId,true);
  };
  indicator.onpointerup=indicator.onpointercancel=indicator.onlostpointercapture=e=>transmit('pointer'+e.pointerId,false);
  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='t'||document.querySelector('dialog[open]')||
       e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    transmit('key',true);
  });
  addEventListener('keyup',e=>{if(e.key.toLowerCase()==='t')transmit('key',false)},true);
  addEventListener('blur',()=>transmit('',false));
  function mix(link){
    if(context.createStereoPanner){
      link.pan=context.createStereoPanner();
      link.pan.connect(link.gain);
    }
    link.gain.connect(context.destination);
  }
  function peerControls(rows){
    positions=new Map(rows.map(r=>[r.id,r]));
    const key=JSON.stringify(rows.map(r=>[r.id,r.name]));
    if(key===rowsKey)return;
    rowsKey=key;
    const box=$('voicePeers');box.replaceChildren();
    for(const {id,name} of rows){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='range';input.min=0;input.max=100;input.step=5;input.value=100*(levels.get(id)??1);
      const span=document.createElement('span');
      input.oninput=()=>{
        levels.set(id,Number(input.value)/100);
        span.textContent=(name||'Compañero')+' · '+(input.value==='0'?'Silenciado':input.value+' %');
      };
      input.oninput();label.append(span,input);box.append(label);
    }
  }
  document.body.append(indicator);
  const Context = window.AudioContext || window.webkitAudioContext;
  const supported = !!(isSecureContext && navigator.mediaDevices?.getUserMedia &&
    window.RTCPeerConnection && Context && crypto.randomUUID);
  const links = new Map(), invites = new Map(), failures = new Map();
  let me = null, near = new Map(), stream, context, waiting = false, generation = 0, warning = '', lastUI = '';
  const live = link => links.get(link.id) === link;
  const send = (id, signal) => post({ type: 'voice', to: id, signal });
  const active = () => !!stream?.getAudioTracks()[0]?.enabled;
  let localMeter, closest, nextMeter=0;
  let radio=false, micNode, micInput, moduleLoaded=false, nextRadio=0, silent=false, wantsVoice=false;
  const receivers=new Map();
  const relay=(kind,pcm)=>post({type:'voice',signal:{type:'radio',kind,pcm}});
  function forget(id){
    const r=receivers.get(id);
    if(!r)return;
    r.pan?.disconnect();r.gain.disconnect();
    receivers.delete(id);
  }
  function leaveRadio(){
    if(radio)relay('off');
    radio=false;
    if(micNode){
      micNode.port.onmessage=null;
      micNode.disconnect();
      micInput.disconnect();
      micNode=micInput=null;
    }
    for(const id of receivers.keys())forget(id);
  }
  function receive(id,data){
    if(!radio || !stream || !near.has(id) || data.kind==='off')return forget(id);
    let r=receivers.get(id);
    if(!r){
      const gain=context.createGain();
      r={id,gain,level:meter(gain),until:0,end:0};
      receivers.set(id,r);
      mix(r);volume(r);
    }
    r.until=performance.now()+8000;
    if(data.kind!=='audio' || context.state!=='running' || r.end>context.currentTime+.45)return;
    const bytes=atob(data.pcm);
    const buffer=context.createBuffer(1,1200,12000);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const x=(bytes.charCodeAt(i)-128)/127;
      samples[i]=x*Math.abs(x);
    }
    const source=context.createBufferSource();
    source.buffer=buffer;
    source.connect(r.pan||r.gain);
    const at=r.end>context.currentTime?r.end:context.currentTime+.09;
    source.start(at);
    r.end=at+buffer.duration;
  }
  function meter(source) {
    const node = context.createAnalyser();
    node.fftSize = 1024;
    source.connect(node);
    const samples = new Float32Array(node.fftSize);
    return () => {
      node.getFloatTimeDomainData(samples);
      let energy = 0;
      for(const sample of samples)energy+=sample*sample;
      return Math.min(1,Math.sqrt(energy/samples.length)*8);
    };
  }

  function refresh() {
    const playing = !!stream;
    const count = [...links.values()].filter(p => p.pc.connectionState === 'connected').length;
    const state = !playing ? (waiting ? 'Permiso…' : 'Apagada') : active() ? 'Micro activo' : 'Silenciado';
    const interrupted=playing && stream.getAudioTracks()[0].muted;
    const key = [me, state, count, context?.state, links.size, failures.size, warning, interrupted, closest,radio,receivers.size].join('|');
    if (key === lastUI) return;
    lastUI = key;
    $('voiceState').textContent = state;
    indicator.hidden=!playing;
    indicator.classList.toggle('live',playing && active());
    indicator.title=holdTalk.checked?(active()?'Hablando · Suelta para silenciar':'Mantén para hablar · T'):state+' · '+(active()?'Silenciar':'Reactivar');
    indicator.setAttribute('aria-pressed',String(active()));
    indicator.textContent=(radio?'Radio · ':'')+indicator.title;
    indicator.setAttribute('aria-label',indicator.title);
    root.classList.toggle('speaking', playing && active());
    $('voiceStart').hidden = playing || waiting;
    $('voiceStart').disabled = !supported || !me;
    $('voiceStop').hidden = !playing && !waiting;
    $('voiceStop').textContent = waiting ? 'Cancelar' : 'Apagar voz';
    $('voiceMute').hidden = !playing||holdTalk.checked;
    $('voiceMute').textContent = active() ? 'Silenciar mi micro' : 'Reactivar mi micro';
    $('voiceListen').hidden = !playing || context.state === 'running';
    $('voiceLevels').hidden = $('radioBox').hidden = !playing;
    $('voiceRetry').hidden = !playing || radio;
    $('radioToggle').textContent=radio?'Volver a voz directa':'Usar radio de respaldo';
    const status = !supported ? 'Para usar la voz necesitas HTTPS y un navegador con WebRTC y micrófono.' :
      waiting ? 'Autoriza el micrófono en el navegador. Puedes cancelar la solicitud aquí.' :
      warning || (playing ? (
        context.state !== 'running' ? 'Audio pausado. Pulsa Reanudar audio.' :
        interrupted ? 'El dispositivo ha interrumpido el micrófono. Revisa la entrada de audio.' :
        radio ? receivers.size ? 'Radio conectada · '+receivers.size+' cerca.' : 'Radio activa. Tu compañero también debe activarla y acercarse.' :
        failures.size ? 'Falló la voz directa. Prueben ambos la radio de respaldo de abajo.' :
        count ? (count === 1 ? 'Una persona conectada.' : count + ' personas conectadas.') :
        links.size ? 'Conectando el audio…' : closest == null ? 'Acércate a alguien en la misma zona.' :
        closest >= range ? 'Acércate a menos de 28 m. Distancia actual: '+closest+' m.' :
        'Hay alguien a '+closest+' m. Esperando que su voz se conecte…'
      ) : '');
    if ($('voiceStatus').textContent !== status) $('voiceStatus').textContent = status;
  }

  function close(link, notify = true) {
    if (!live(link)) return;
    links.delete(link.id);
    clearTimeout(link.timeout);
    link.finishIce?.();
    link.pc.close();
    link.source?.disconnect();
    link.pan?.disconnect();link.gain.disconnect();
    if (link.audio) {
      link.audio.pause();
      link.audio.srcObject = null;
    }
    if (notify) send(link.id, { type: 'bye', token: link.token });
  }
  function failed(link) {
    if (!live(link)) return;
    failures.set(link.id, performance.now() + 8000);
    close(link);
    refresh();
  }
  function stop(message = '') {
    talking='';speech([]);
    $('voicePeers').replaceChildren();rowsKey='';
    leaveRadio();
    moduleLoaded=false;
    generation++;
    waiting = false;
    warning = message;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    localMeter = null;
    near.clear();
    closest = null;
    $('voiceIn').value = $('voiceOut').value = 0;
    for (const link of links.values()) close(link);
    invites.clear();
    failures.clear();
    if (context) {
      context.onstatechange = null;
      context.close().catch(() => {});
      context = null;
    }
    refresh();
  }
  async function start() {
    if (!supported || !me || waiting || stream) return;
    const attempt = ++generation;
    waiting = true;
    refresh();
    try {
      context = new Context();
      context.onstatechange = refresh;
      context.resume().catch(() => {});
      const audio = await navigator.mediaDevices.getUserMedia({
        video: false, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (generation !== attempt) {
        audio.getTracks().forEach(track => track.stop());
        return;
      }
      stream = audio;
      const track = audio.getAudioTracks()[0];
      if (!track || track.readyState === 'ended') throw new Error('Sin micrófono');
      track.enabled=!silent&&!holdTalk.checked;
      localMeter=meter(context.createMediaStreamSource(audio));
      track.onended = () => {
        if (stream !== audio) return;
        stop('El micrófono se desconectó. Puedes volver a activarlo.');
        toast('Micrófono desconectado.');
      };
      waiting = false;
      warning = '';
      refresh();
    } catch (error) {
      if (generation !== attempt) return;
      stop(error.name === 'NotAllowedError' ? 'Sin permiso para el micrófono. Puedes habilitarlo en los permisos del sitio.' :
        error.name === 'NotFoundError' ? 'No se encontró un micrófono. Conecta uno para activar la voz.' :
        'No se pudo iniciar el micrófono. Revisa el dispositivo y vuelve a intentarlo.');
    }
  }

  function volume(link) {
    const distance = near.get(link.id) ?? range;
    const level = Math.min(1, Math.max(0, (range - distance) / (range - 4)));
    link.gain.gain.setTargetAtTime(level*(levels.get(link.id)??1),context.currentTime,.06);
    link.pan?.pan.setTargetAtTime(spatial()?(positions.get(link.id)?.pan||0):0,context.currentTime,.09);
  }
  function open(id, token) {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
    const link = { id, pc, token, gain: context.createGain() };
    links.set(id, link);
    mix(link);volume(link);
    link.timeout = setTimeout(() => failed(link), 18000);
    pc.onconnectionstatechange = () => {
      if (!live(link)) return;
      if (pc.connectionState === 'failed') return failed(link);
      if (pc.connectionState === 'disconnected') {
        clearTimeout(link.timeout);
        link.timeout = setTimeout(() => failed(link), 6000);
      }
      if (pc.connectionState === 'connected') {
        clearTimeout(link.timeout);
        failures.delete(id);
      }
      refresh();
    };
    pc.ontrack = e => {
      if (!live(link) || e.track.kind !== 'audio' || link.source) return;
      const incoming = new MediaStream([e.track]);
      // Algunos navegadores requieren un elemento de audio para activar la pista remota.
      const audio = link.audio = new Audio();
      audio.muted = true;
      audio.srcObject = incoming;
      audio.play().catch(() => {});
      link.source = context.createMediaStreamSource(incoming);
      link.source.connect(link.pan||link.gain);
      link.level=meter(link.gain);
      e.track.onended = () => failed(link);
    };
    pc.addTrack(stream.getAudioTracks()[0], stream);
    refresh();
    return link;
  }

  // Una descripción por sentido, con los candidatos ICE incluidos para evitar ráfagas.
  async function describe(link, description) {
    if (!live(link)) return;
    const { pc, token, id } = link;
    await pc.setLocalDescription(description);
    if (!live(link)) return;
    if (pc.iceGatheringState !== 'complete') await new Promise(resolve => {
      const timer = setTimeout(finish, 3000);
      function finish() {
        clearTimeout(timer);
        pc.onicegatheringstatechange = null;
        link.finishIce = null;
        resolve();
      }
      link.finishIce = finish;
      pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') finish(); };
    });
    if (!live(link)) return;
    const data = { token, type: description.type, sdp: pc.localDescription.sdp };
    if (JSON.stringify(data).length > 10000) return failed(link);
    send(id, data);
  }
  async function signal(id, data) {
    if(data?.type==='radio')return receive(id,data);
    if(radio)return;
    if (!stream || !near.has(id) || typeof data?.token !== 'string' || data.token.length !== 36) return;
    const { type, token, sdp } = data;
    let link = links.get(id);
    if (type === 'bye') {
      if (link?.token === token) close(link, false);
      refresh();
      return;
    }
    if ((failures.get(id) || 0) > performance.now()) return;
    try {
      // El ID menor inicia la oferta. El mayor anuncia su presencia solo si activó la voz.
      if (type === 'hello' && me < id) {
        if (link?.token === token) return;
        if (link) close(link, false);
        link = open(id, token);
        await describe(link, await link.pc.createOffer());
      } else if (typeof sdp === 'string' && sdp.length < 10000) {
        if (type === 'offer' && me > id && invites.get(id)?.token === token && !link) {
          invites.delete(id);
          link = open(id, token);
          await link.pc.setRemoteDescription({ type, sdp });
          if (live(link)) await describe(link, await link.pc.createAnswer());
        } else if (type === 'answer' && me < id && link?.token === token && link.pc.signalingState === 'have-local-offer') {
          await link.pc.setRemoteDescription({ type, sdp });
        }
      }
    } catch {
      const current = links.get(id);
      if (current?.token === token) failed(current);
      else if (!current && stream && near.has(id)) {
        failures.set(id, performance.now() + 8000);
        refresh();
      }
    }
  }

  function step(rows) {
    if (!stream) return;
    const now = performance.now();
    peerControls(rows);
    closest = rows.length ? Math.floor(Math.min(...rows.map(p=>p.distance))) : null;
    near = new Map(rows.filter(p => p.id !== me && p.distance >= 0 && p.distance < range).map(p => [p.id, p.distance]));
    for (const link of links.values()) {
      if (!near.has(link.id)) close(link);
      else volume(link);
    }
    for (const id of invites.keys()) if (!near.has(id)) invites.delete(id);
    for (const id of failures.keys()) if (!near.has(id)) failures.delete(id);
    if(radio){
      if(now>=nextRadio){relay('on');nextRadio=now+3000}
      for(const [id,r] of receivers){
        if(!near.has(id)||r.until<now)forget(id);
        else volume(r);
      }
    }else for (const id of near.keys()) {
      if (me < id || links.has(id) || (failures.get(id) || 0) > now) continue;
      const invite = invites.get(id);
      if (invite && now - invite.at < 4800) continue;
      // Una oferta lenta sigue siendo válida mientras no caduque el enlace del emisor.
      const token = invite && now-invite.created<18000 ? invite.token : crypto.randomUUID();
      invites.set(id, { token, at: now, created:token===invite?.token?invite.created:now });
      send(id, { type: 'hello', token });
    }
    if(now>=nextMeter){
      nextMeter=now+100;
      $('voiceIn').value=active()?localMeter():0;
      let level=0;
      const speakers=[];
      for(const link of [...links.values(),...receivers.values()]){
        const incoming=link.level?.()||0;
        level=Math.max(level,incoming);
        if(incoming>.045)speakers.push(link.id);
      }
      speech(speakers);
      $('voiceOut').value=level;
    }
    refresh();
  }
  $('radioToggle').onclick=async()=>{
    if(!stream)return;
    if(radio){leaveRadio();refresh();return}
    const attempt=generation;
    $('radioToggle').disabled=true;
    try{
      await context.resume();
      if(attempt!==generation)return;
      if(!moduleLoaded)await context.audioWorklet.addModule('./micro.js?v=app9');
      if(attempt!==generation)return;
      moduleLoaded=true;
      micNode=new AudioWorkletNode(context,'lago-mic');
      micInput=context.createMediaStreamSource(stream);
      micInput.connect(micNode);
      micNode.connect(context.destination);
      micNode.port.onmessage=e=>{
        if(radio && active() && receivers.size && !document.hidden)
          relay('audio',btoa(String.fromCharCode(...e.data)));
      };
      for(const link of links.values())close(link);
      invites.clear();
      failures.clear();
      radio=true;
      nextRadio=0;
      warning='';
    }catch{
      if(attempt===generation){leaveRadio();warning='No se pudo iniciar la radio. Prueba con el navegador actualizado.'}
    }finally{$('radioToggle').disabled=false;refresh()}
  };
  $('voiceStart').onclick = ()=>{wantsVoice=true;silent=false;start()};
  $('voiceMute').onclick = () => {
    if (!stream) return;
    if(holdTalk.checked)return;
    const enabled = !active();
    silent=!enabled;
    stream.getAudioTracks().forEach(track => { track.enabled = enabled; });
    refresh();
  };
  $('voiceListen').onclick = () => context?.resume().catch(() => {
    if (stream) stop('El navegador bloqueó el audio. Vuelve a activar la voz.');
  });
  $('voiceStop').onclick = () => {wantsVoice=false;stop()};
  $('voiceRetry').onclick = () => {
    if(!stream)return;
    context.resume().catch(()=>{});
    for(const link of links.values())close(link);
    invites.clear();
    failures.clear();
    refresh();
  };
  // Al suspender los fotogramas de una pestaña oculta dejan de actualizarse las distancias.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (stream || waiting)) stop('Voz apagada al ocultar el juego. Puedes volver a activarla.');
  });
  addEventListener('pagehide', () => stop());
  refresh();
  return {
    connect(id) {
      me = id;
      near.clear();
      stop();
      if(auto && wantsVoice && !document.hidden)start();
    },
    choose(on){
      wantsVoice=on;
      silent=false;
      if(!on)stop();
    },
    signal,
    step,
    disconnect() {
      me = null;
      levels.clear();positions.clear();near.clear();
      stop();
    },
  };
}
