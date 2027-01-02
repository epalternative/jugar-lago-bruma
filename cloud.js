// La clave solo se introduce al vincular. Las revisiones evitan que una
// partida sin conexión sobrescriba cambios de otro dispositivo.
function setupCloud({key,store,snapshot,playing,freeze,describe,validFish,unique,warnings}){
  const $=id=>document.getElementById(id);
  const endpoint='https://lago-bruma-salas.epenalba0.workers.dev/cloud';
  const account='lago-bruma-cloud-1', photos='lago-bruma-fotos';
  const encode=s=>new TextEncoder().encode(s);
  const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
  const hash=async s=>hex(await crypto.subtle.digest('SHA-256',encode(s)));
  const read=()=>JSON.parse(localStorage.getItem(account));
  let user=null,busy=false,queued=false,conflict=null,paused=false,timer,albumCache;
  let googleBusy=false,loading=false,clientId='';
  try{
    const saved=read();
    if(typeof saved?.secret==='string' && /^[a-f0-9]{32}$/.test(saved.secret) &&
      Number.isSafeInteger(saved.version) && saved.version>0)user=saved;
  }catch{}
  function display(){
    $('cloudStart').hidden=!!user;
    $('cloudLinked').hidden=!user;
    $('titleGoogle').textContent=user?.google?'Mi cuenta de Google':'Iniciar sesión con Google';
    $('googleLogin').hidden=!!user?.google;
    $('googleButton').hidden=!!conflict;
    if(conflict)$('googleNotice').textContent='Elige qué partida conservar antes de iniciar sesión con Google.';
    $('googleAccount').hidden=!user?.google;
    $('googleAccount').textContent=user?.google?'Vinculada con Google · '+user.google:'';
    $('cloudOff').textContent=user?.google?'Cerrar sesión en este dispositivo':'Desvincular este dispositivo';
    $('googleButton').inert=busy||googleBusy;
    $('cloudConflict').hidden=!conflict;
    $('cloudKey').value=user && $('cloudSecret').open?user.secret.match(/.{4}/g).join('-'):'';
    for(const b of $('cloud').querySelectorAll('button'))b.disabled=busy||googleBusy;
  }
  function status(text,alert=false){
    $('cloudStatus').textContent=text;
    $('saveWarning').toggleAttribute('data-cloud',alert);
    if(alert){
      $('saveWarning').hidden=false;
      $('saveWarning').textContent='Nube · Revisar';
    }else if(!warnings.size && $('saveWarning').textContent==='Nube · Revisar')$('saveWarning').hidden=true;
  }
  function check(ok,message='El guardado cambió. Abre de nuevo el juego para revisarlo.'){
    if(!ok)throw new Error(message);
  }
  function current(){
    check(!paused && JSON.stringify(read())===JSON.stringify(user) && store.current() && !warnings.size);
  }
  function capture(){
    return {
      raw:localStorage.getItem(key),
      album:localStorage.getItem(photos)||'[]',
      room:JSON.stringify(lagoRoom.last()||null)
    };
  }
  function unchanged(before){
    current();
    const now=capture();
    check(now.raw===before.raw && now.album===before.album && now.room===before.room);
  }
  async function credentials(secret){
    const material=await crypto.subtle.digest('SHA-256',encode('lago/data/'+secret));
    const aes=await crypto.subtle.importKey('raw',material,'AES-GCM',false,['encrypt','decrypt']);
    const auth=await hash('lago/auth/'+secret);
    const params=(iv,label)=>({name:'AES-GCM',iv,additionalData:encode(label)});
    return {
      auth,
      async seal(text,label){
        const iv=crypto.getRandomValues(new Uint8Array(12));
        return new Blob([iv,await crypto.subtle.encrypt(params(iv,label),aes,encode(text))]);
      },
      async open(bytes,label){
        return new TextDecoder().decode(await crypto.subtle.decrypt(params(bytes.slice(0,12),label),aes,bytes.slice(12)));
      }
    };
  }
  async function request(auth,version,album,game,images){
    const body=game?new Blob(images?[game,images]:[game]):null;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),body?.size>60000?45000:15000);
    try{
      const res=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:'omit',
        signal:controller.signal,referrerPolicy:'no-referrer',keepalive:!!body && body.size<60000,
        headers:{Authorization:'Bearer '+auth,'X-Version':String(version),'X-Album':album,'X-Game':String(game?.size||0)},body});
      if(res.status===404)throw Error('No se encontró la partida. Revisa tu clave personal.');
      if(res.status===413)throw Error('La partida supera el espacio disponible en la nube.');
      if(res.status===409)return {stale:true};
      check(res.ok,'La nube no está disponible. Se conserva tu partida local.');
      return {version:Number(res.headers.get('X-Version')),size:Number(res.headers.get('X-Game')),
        album:res.headers.get('X-Album'),bytes:new Uint8Array(await res.arrayBuffer())};
    }finally{clearTimeout(timeout)}
  }
  function parse(raw){
    return JSON.parse(raw,(k,v)=>{
      check(!['__proto__','constructor','prototype'].includes(k) && !/[<>"'&]/.test(k) &&
        !(typeof v==='string' && /[<>"'&]/.test(v)),'Formato de partida incompatible.');
      return v;
    });
  }
  function validate(data,images,room){
    check(data?.v===1 && lagoWorlds.compatible(data) && Number.isFinite(data.coins) && Array.isArray(data.bag) &&
      data.bag.every(f=>validFish(f.id)&&Number.isFinite(f.cm)) && data.bait && data.album &&
      data.fit && Array.isArray(data.ords) && [0,1,2].includes(data.rod) &&
      ['auto',0,1,2,3,undefined].includes(data.q) && Array.isArray(images) && images.length<=30 &&
      images.every(f=>typeof f.c==='string' && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(f.u)) &&
      (!room || (/^[a-f0-9]{24}$/.test(room.code) && /^[\p{L}\p{N} ._-]{1,18}$/u.test(room.nick))),
      'Partida incompatible. El guardado local sigue intacto.');
  }
  function remember(meta){
    if(user?.google && user.secret===meta.secret)meta.google=user.google;
    localStorage.setItem(account,JSON.stringify(meta));
    user=meta;
    conflict=null;
    status('Sincronizada · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
  }
  async function sync(mode='check',secret=user?.secret,googleAccount){
    if(paused || !secret)return;
    if(busy){queued=mode==='save'?(queued||'save'):'resume';return}
    if(conflict && !['push','pull','check'].includes(mode))return;
    busy=true;
    display();
    status('Sincronizando…',!!conflict);
    try{
      current();
      const local=capture(), creating=mode==='create', linking=mode==='link';
      const automatic=!!(googleAccount||user?.google);
      check(local.raw || linking || creating || automatic,'No se encontró el guardado local. Vuelve a vincular tu clave.');
      const raw=local.raw||JSON.stringify(snapshot());
      const room=JSON.parse(local.room);
      const game=JSON.stringify({data:JSON.parse(raw),room:room?{code:room.code,nick:room.nick}:null});
      const base=await hash(game);
      if(albumCache?.raw!==local.album||albumCache.secret!==secret)
        albumCache={raw:local.album,secret,id:await hash('lago/photos/'+secret+local.album)};
      const album=albumCache.id;
      const dirty=base!==user?.base || album!==user?.album;
      if(mode==='save' && !dirty){status('Sincronizada');return true}
      const crypt=await credentials(secret);
      const version=mode==='push'?conflict.version:user?.version||0;
      const previous=mode==='push'?conflict.album:user?.album;
      if(mode==='push' || (dirty && (local.raw||creating) && !linking && mode!=='pull' && !conflict)){
        validate(parse(raw),album===previous?[]:parse(local.album),room);
        const payload=await crypt.seal(game,'game/'+(version+1)+'/'+album);
        const images=album===previous?null:await crypt.seal(local.album,'photos/'+album);
        current();
        const sent=await request(crypt.auth,version,album,payload,images);
        if(!sent.stale){
          current();
          check(sent.version===version+1);
          if(!local.raw){unchanged(local);check(store.write(JSON.parse(raw)))}
          remember({secret,version:sent.version,base,album});
          if(creating && !googleBusy)$('cloudSecret').open=true;
          return true;
        }
      }
      const remote=await request(crypt.auth,linking||!local.raw?0:user?.version||0,album);
      current();
      if(!remote.bytes.length){status('Sincronizada');return}
      const decoded=await crypt.open(remote.bytes.subarray(0,remote.size),'game/'+remote.version+'/'+remote.album);
      const {data,room:there}=parse(decoded);
      const albumRaw=remote.album===album?local.album:await crypt.open(remote.bytes.subarray(remote.size),'photos/'+remote.album);
      validate(data,parse(albumRaw),there);
      const next={secret,version:remote.version,base:await hash(decoded),album:remote.album};
      if(googleAccount)next.google=googleAccount;
      unchanged(local);
      if(next.base===base && album===next.album && local.raw){remember(next);return true}
      // La revisión confirmada por el servidor ordena dispositivos con relojes distintos.
      // Un cambio local divergente se conserva como rescate antes de aplicar esa revisión.
      if(linking){
        if(!googleAccount &&
          !confirm('¿Vincular esta partida? '+describe(data)+'. Se usará también su álbum de fotos y su última sala.'+
            (playing()?' Se guardará una copia de tu partida actual y volverás a la portada.':''))) {
          status('Solo en este dispositivo');return;
        }
      }else if(!automatic && (dirty || (playing() && mode!=='resume')) && !(mode==='pull' && conflict?.version===remote.version)){
        conflict=next;
        $('cloudCompare').textContent='Aquí · '+describe(JSON.parse(raw))+' / Nube · '+describe(data);
        status('Hay dos versiones. Elige cuál conservar.',true);
        return;
      }
      if(playing() && linking && !googleAccount)throw Error('Vincula la partida desde la portada.');
      unchanged(local);
      if(playing() && linking && !$('appPanel').open)return;
      const oldUser=user;
      try{
        if(local.raw && (linking||dirty||playing()))localStorage.setItem(unique(),playing()?JSON.stringify(snapshot()):local.raw);
        if(local.album!==albumRaw && local.album!=='[]' && (linking||dirty))
          localStorage.setItem('lago-bruma-album-rescate-'+Date.now(),local.album);
        localStorage.setItem(photos,albumRaw);
        localStorage.setItem(key,JSON.stringify(data));
        if(there)check(lagoRoom.save({...there,mic:room?.code===there.code && room.mic===true}));
        else if(room)lagoRoom.forget(room.code);
        remember(next);
      }catch(err){
        user=oldUser;
        if(local.raw)localStorage.setItem(key,local.raw);else localStorage.removeItem(key);
        localStorage.setItem(photos,local.album);
        if(room)lagoRoom.save(room);else if(there)lagoRoom.forget(there.code);
        throw err;
      }
      paused=true;freeze();location.reload();
    }catch(err){
      status(err.name==='QuotaExceededError'?'Falta espacio local para guardar la partida.':
        err.name==='Error'?err.message:'Sin sincronizar. Se conserva la partida local. Revisa tu conexión.',!!user);
    }finally{
      busy=false;display();
      if(queued){const retry=queued;queued=false;if(retry==='resume')sync('resume');else changed()}
    }
  }
  function changed(){
    if(!user||paused||conflict)return;
    clearTimeout(timer);
    if(document.hidden)sync('save');
    else timer=setTimeout(()=>sync('save'),500);
  }
  const googleURL=new URL('/google',endpoint).href;
  async function signIn({credential}){
    if(busy||googleBusy||paused||conflict||!$('appPanel').open)return;
    googleBusy=true;display();
    const notice=$('googleNotice');
    notice.textContent='Comprobando la cuenta…';
    const resolve=secret=>fetch(googleURL,{method:'POST',cache:'no-store',credentials:'omit',
      referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:credential,secret})});
    try{
      current();
      let response=await resolve();
      if(response.status===404){
        const {email}=await response.json();
        current();
        if(!$('appPanel').open || !confirm('¿Vincular esta partida ('+describe(snapshot())+') con '+(email||'Google')+
          '? Lago Bruma guardará una copia cifrada de tu clave en su servidor para recuperarla cuando inicies sesión.')){
          notice.textContent='Partida sin vincular.';return;
        }
        if(!user){
          check(store.write(snapshot()));
          await sync('create',hex(crypto.getRandomValues(new Uint8Array(16))));
          $('cloudSecret').open=false;
          check(user,'No se pudo guardar. Intenta de nuevo.');
        }
        current();
        response=await resolve(user.secret);
      }
      check(response.ok,'No se pudo verificar la cuenta. Vuelve a iniciar sesión.');
      const {secret,email}=await response.json();
      check(typeof secret==='string' && /^[0-9a-f]{32}$/.test(secret));
      current();
      check(!user || user.secret===secret,'Esta cuenta ya tiene otra partida. Conserva la clave actual antes de desvincular este dispositivo.');
      const name=email||'Cuenta de Google';
      notice.textContent='';
      if(playing())check(store.write(snapshot()),'No se pudo guardar la partida actual. Revisa el almacenamiento.');
      if(user){
        remember({...user,google:name});
        await sync();
      }else if($('appPanel').open)await sync('link',secret,name);
    }catch(err){
      notice.textContent=err.name==='Error'?err.message:'Google no está disponible. Intenta de nuevo.';
    }finally{
      googleBusy=false;
      display();
      if(!user?.google && clientId)renderGoogle();
    }
  }
  function renderGoogle(){
    const id=window.google.accounts.id;
    id.initialize({client_id:clientId,callback:signIn,nonce:crypto.randomUUID(),auto_select:false});
    $('googleButton').replaceChildren();
    id.renderButton($('googleButton'),{theme:'outline',size:'large',text:'signin_with',locale:'es'});
  }
  function loadGoogle(){
    if(window.google?.accounts?.id)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const timeout=setTimeout(()=>{script.remove();reject()},12000);
      script.src='https://accounts.google.com/gsi/client';
      script.referrerPolicy='strict-origin';
      script.onload=()=>{clearTimeout(timeout);resolve()};
      script.onerror=()=>{clearTimeout(timeout);script.remove();reject()};
      document.head.append(script);
    });
  }
  async function open(){
    display();
    if(user?.google || loading || conflict || clientId)return;
    loading=true;
    const notice=$('googleNotice');
    notice.textContent='Cargando inicio de sesión con Google…';
    $('googleRetry').hidden=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      if(!window.isSecureContext)throw Error();
      const res=await fetch(googleURL+'-config',{cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!res.ok)throw Error();
      const config=await res.json();
      if(!/^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(config.clientId))throw Error();
      await loadGoogle();
      clientId=config.clientId;
      renderGoogle();
      notice.textContent='';
    }catch{
      clientId='';
      notice.textContent='No se pudo cargar Google. Comprueba tu conexión o abre el juego en Safari o Chrome.';
      $('googleRetry').hidden=false;
    }finally{clearTimeout(timeout);loading=false;display()}
  }
  $('googleRetry').onclick=open;
  $('cloudCreate').onclick=()=>{
    if(!store.write(snapshot()))return;
    sync('create',hex(crypto.getRandomValues(new Uint8Array(16))));
  };
  $('cloudJoin').onclick=()=>{
    if(playing())return status('Vincula tu otra partida desde la portada antes de jugar.');
    const secret=$('cloudInput').value.replace(/[-\s]/g,'').toLowerCase();
    if(!/^[a-f0-9]{32}$/.test(secret))return status('Introduce los 32 caracteres de tu clave personal.');
    sync('link',secret);
  };
  $('cloudSync').onclick=()=>{if(!playing()||store.write(snapshot()))sync()};
  $('cloudPull').onclick=()=>{if(confirm('¿Usar la versión de la nube y volver a la portada?'))sync('pull')};
  $('cloudPush').onclick=()=>{
    if(confirm('¿Reemplazar la partida de la nube con la de este dispositivo?') && (!playing()||store.write(snapshot())))sync('push');
  };
  $('cloudCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('cloudKey').value);status('Clave copiada. Guárdala en privado.')}
    catch{$('cloudKey').select()}
  };
  $('cloudSecret').ontoggle=display;
  $('cloudOff').onclick=()=>{
    if(!confirm(user?.google?'¿Cerrar sesión? La partida seguirá en la nube y la copia local quedará disponible en este dispositivo.':'Guarda tu clave antes de desvincular. Tu partida seguirá aquí y en la nube.'))return;
    window.google?.accounts?.id?.disableAutoSelect();
    localStorage.removeItem(account);user=conflict=albumCache=null;
    $('cloudSecret').open=false;
    status('Solo en este dispositivo');open();
    if(clientId)renderGoogle();
  };
  $('appPanel').addEventListener('close',()=>{$('cloudSecret').open=false;$('cloudInput').value=''});
  addEventListener('online',()=>sync());
  addEventListener('lago-room-change',changed);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync('resume')});
  addEventListener('pagehide',()=>{if(user)queueMicrotask(()=>sync('save'))});
  $('go').addEventListener('click',e=>{
    if(busy || googleBusy || paused || conflict){e.stopImmediatePropagation();$('appOpen').click()}
  },true);
  display();
  if(user)sync();
  async function idle(){
    for(let i=0;busy||googleBusy;i++){
      if(i>=200)return false;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    return !paused&&!conflict;
  }
  async function flush(){
    if(!await idle())return false;
    if(!user)return true;
    clearTimeout(timer);
    return (await sync('save'))===true;
  }
  async function roomIdentity(code){
    // Capacidad privada distinta por sala. El servidor nunca recibe la clave de la nube.
    let secret=user?.secret;
    if(!secret){
      const key='lago-bruma-autor';
      secret=localStorage.getItem(key);
      if(!secret){secret=hex(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem(key,secret)}
    }
    return hash('lago/journal/'+code+'/'+secret);
  }
  return {changed,open,idle,flush,roomIdentity};
}
