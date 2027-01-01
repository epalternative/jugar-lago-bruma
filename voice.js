// Voz de proximidad. La sala solo transporta señales, el audio viaja entre navegadores.
function makeVoice({ post, toast }) {
  const root = document.getElementById('voiceRoom');
  const $ = id => root.querySelector('#' + id);
  const range = 28;
  root.innerHTML = `<details>
    <summary>Voz de proximidad <span id="voiceState">Apagada</span></summary>
    <p id="voiceInfo">Activa tu micrófono para hablar con quienes también activen la voz cerca de ti. El volumen baja con la distancia y la conexión se corta a 28 m o al cambiar de zona.</p>
    <p>Conexión directa entre jugadores. Pueden conocer tu dirección IP. Usa la voz solo con personas de confianza. Al ocultar la pestaña se apaga el micrófono.</p>
    <p id="voiceStatus" role="status"></p>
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
  </details>`;
  const indicator=document.createElement('button');
  indicator.id='voiceLive';
  indicator.hidden=true;
  indicator.type='button';
  indicator.onclick=()=>stop();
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
    const key = [me, state, count, context?.state, links.size, failures.size, warning, interrupted, closest].join('|');
    if (key === lastUI) return;
    lastUI = key;
    $('voiceState').textContent = state;
    indicator.hidden=!playing;
    indicator.classList.toggle('live',playing && active());
    indicator.title=state+' · Apagar voz';
    indicator.textContent=(active()?'● Micro activo':'Micro silenciado')+' · Apagar';
    indicator.setAttribute('aria-label',state+'. Apagar voz');
    root.classList.toggle('speaking', playing && active());
    $('voiceStart').hidden = playing || waiting;
    $('voiceStart').disabled = !supported || !me;
    $('voiceStop').hidden = !playing && !waiting;
    $('voiceStop').textContent = waiting ? 'Cancelar' : 'Apagar voz';
    $('voiceMute').hidden = !playing;
    $('voiceMute').textContent = active() ? 'Silenciar mi micro' : 'Reactivar mi micro';
    $('voiceListen').hidden = !playing || context.state === 'running';
    $('voiceRetry').hidden = $('voiceLevels').hidden = !playing;
    const status = !supported ? 'Para usar la voz necesitas HTTPS y un navegador con WebRTC y micrófono.' :
      waiting ? 'Autoriza el micrófono en el navegador. Puedes cancelar la solicitud aquí.' :
      warning || (playing ? (
        context.state !== 'running' ? 'Audio pausado. Pulsa Reanudar audio.' :
        interrupted ? 'El dispositivo ha interrumpido el micrófono. Revisa la entrada de audio.' :
        failures.size ? 'No se pudo conectar con alguien. Algunas redes bloquean la voz directa. Reintentando…' :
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
    link.gain.disconnect();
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
    link.gain.gain.setTargetAtTime(level, context.currentTime, 0.06);
  }
  function open(id, token) {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
    const link = { id, pc, token, gain: context.createGain() };
    links.set(id, link);
    volume(link);
    link.gain.connect(context.destination);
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
      link.source.connect(link.gain);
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
    closest = rows.length ? Math.floor(Math.min(...rows.map(p=>p.distance))) : null;
    near = new Map(rows.filter(p => p.id !== me && p.distance >= 0 && p.distance < range).map(p => [p.id, p.distance]));
    for (const link of links.values()) {
      if (!near.has(link.id)) close(link);
      else volume(link);
    }
    for (const id of invites.keys()) if (!near.has(id)) invites.delete(id);
    for (const id of failures.keys()) if (!near.has(id)) failures.delete(id);
    for (const id of near.keys()) {
      if (me < id || links.has(id) || (failures.get(id) || 0) > now) continue;
      const invite = invites.get(id);
      if (invite && now - invite.at < 4800) continue;
      // Una oferta lenta sigue siendo válida mientras no caduque el enlace del emisor.
      const token = invite && now-invite.created<18000 ? invite.token : crypto.randomUUID();
      invites.set(id, { token, at: now, created:token===invite?.token?invite.created:now });
      send(id, { type: 'hello', token });
    }
    if(now>=nextMeter && root.querySelector('details').open && root.getClientRects().length){
      nextMeter=now+100;
      $('voiceIn').value=active()?localMeter():0;
      let level=0;
      for(const link of links.values())if(link.level)level=Math.max(level,link.level());
      $('voiceOut').value=level;
    }
    refresh();
  }
  $('voiceStart').onclick = start;
  $('voiceMute').onclick = () => {
    if (!stream) return;
    const enabled = !active();
    stream.getAudioTracks().forEach(track => { track.enabled = enabled; });
    refresh();
  };
  $('voiceListen').onclick = () => context?.resume().catch(() => {
    if (stream) stop('El navegador bloqueó el audio. Vuelve a activar la voz.');
  });
  $('voiceStop').onclick = () => stop();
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
    },
    signal,
    step,
    disconnect() {
      me = null;
      near.clear();
      stop();
    },
  };
}
