// La invitación es privada y se guarda separada de la partida.
const lagoRoom = (() => {
  const key='lago-bruma-sala:'+location.pathname;
  function read(storage){
    try {
      const r=JSON.parse(window[storage].getItem(key));
      if(typeof r?.code==='string' && /^[a-f0-9]{24}$/.test(r.code) && typeof r.nick==='string')
        return r;
    }catch{}
  }
  return {
    last:()=>read('sessionStorage') || read('localStorage'),
    save(room){
      let stored=false;
      for(const storage of ['sessionStorage','localStorage']){
        try{window[storage].setItem(key,JSON.stringify(room));stored=true}catch{}
      }
      if(stored)dispatchEvent(new Event('lago-room-change'));
      return stored;
    },
    forget(code){
      for(const storage of ['sessionStorage','localStorage']){
        try{if(read(storage)?.code===code)window[storage].removeItem(key)}catch{}
      }
      dispatchEvent(new Event('lago-room-change'));
    }
  };
})();

// La app instalada puede tener almacenamiento independiente del navegador.
function setupLagoApp({key,store,warnings,snapshot,playing,freeze,validFish}) {
  const $=id=>document.getElementById(id);
  const panel=$('appPanel'), prefix=key+'-rescate-';
  panel.addEventListener('keydown',e=>e.stopPropagation());
  const unique=()=>prefix+Date.now()+'-'+Math.random().toString(36).slice(2);
  const rescueKey=unique();
  const standalone=()=>navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  let promptEvent, paused=false, pending=null;
  const status=text=>{$('appStatus').textContent=text};
  const describe=data=>Math.floor(data.coins||0)+' monedas · '+Object.keys(data.album||{}).length+' especies · '+
    (data.bag?.length||0)+' peces en la cesta';
  const button=(label,click,id='')=>{
    const b=document.createElement('button');
    b.textContent=label;
    if(id)b.id=id;
    b.onclick=click;
    return b;
  };
  const parse=raw=>{
    if(!raw)return null;
    try{const v=JSON.parse(raw);return v?.v===1&&lagoWorlds.compatible(v)?v:null}catch{return null}
  };
  function recover(data){
    if(paused || !playing())return;
    try{
      const raw=JSON.stringify(data);
      if(localStorage.getItem(rescueKey)!==raw)localStorage.setItem(rescueKey,raw);
      $('saveWarning').textContent='Copia local · Revisar';
    }catch{
      $('saveWarning').textContent='Sin guardar · Descargar copia';
    }
  }
  function installInfo(){
    $('appInstall').hidden=!!standalone();
    $('appOpen').textContent=standalone()?'Mis partidas':'Instalar · Mis partidas';
    $('installNow').hidden=!promptEvent;
    $('appSteps').textContent=ios?
      'En Safari, toca Compartir → Añadir a pantalla de inicio. Activa Abrir como app web si aparece y pulsa Añadir.':
      promptEvent?'Instala el juego para abrirlo desde su icono sin la barra del navegador.':
      'En Chrome o Edge, abre el menú del navegador y busca Instalar aplicación o Añadir a pantalla de inicio.';
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;installInfo()});
  addEventListener('appinstalled',()=>{promptEvent=null;installInfo();status('Ya puedes abrir Lago Bruma desde su icono.')});
  $('installNow').onclick=async()=>{
    const prompt=promptEvent;
    if(!prompt)return;
    promptEvent=null;
    installInfo();
    try{await prompt.prompt()}catch{status('Abre el menú del navegador para instalar.')}
  };
  function download(data,room){
    const payload=JSON.stringify({game:'Lago Bruma',progress:lagoWorlds.portable(data),room});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
    a.download='Lago-Bruma-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  function change(data,expected,stay,room){
    try{
      if(localStorage.getItem(key)!==expected){
        show();
        return status('El guardado acaba de cambiar. Revisa las versiones de nuevo.');
      }
      // Nunca reemplazar la partida persistida sin una copia previa.
      if(expected!==null && expected!==JSON.stringify(data))localStorage.setItem(unique(),expected);
      if(!store.resume(expected,data))throw Error();
      if(stay){
        localStorage.removeItem(rescueKey);
        warnings.delete('Partida');
        panel.close();
      }else{
        paused=true;
        freeze();
        if(room){
          lagoRoom.save(room);
          const url=new URL(location.href);
          url.searchParams.delete('sala');
          history.replaceState(history.state,'',url);
        }
        location.reload();
      }
    }catch{status('No se pudo completar el cambio. Descarga una copia antes de cerrar.')}
  }
  function show(){
    $('menu').classList.remove('open');
    $('bMenu').setAttribute('aria-expanded','false');
    status('');
    pending=null;
    installInfo();
    const list=$('recoverList'), compare=$('compareSaves');
    list.replaceChildren();
    compare.replaceChildren();
    $('appProgress').textContent='Esta partida · '+describe(snapshot());
    $('appConflict').hidden=!warnings.size;
    $('appInstall').hidden=!!standalone() || warnings.size>0;
    $('saveDetail').textContent=[...warnings.values()].join(' ');
    $('importGame').hidden=playing();
    const room=lagoRoom.last();
    $('roomBackup').hidden=!room;
    $('includeRoom').checked=false;
    $('exportGame').onclick=()=>download(snapshot(),$('includeRoom').checked ? room : undefined);
    try{
      const raw=localStorage.getItem(key), saved=parse(raw);
      if(warnings.has('Partida') && (saved || raw===null)){
        const info=document.createElement('p');
        info.textContent='Aquí · '+describe(snapshot())+'\nGuardada · '+(saved?describe(saved):'vacía');
        compare.append(info);
        if(playing())compare.append(button('Conservar esta partida y seguir',()=>change(snapshot(),raw,true),'keepHere'));
        if(saved)compare.append(button('Abrir la guardada y volver a la portada',()=>{
          try{
            if(playing())localStorage.setItem(rescueKey,JSON.stringify(snapshot()));
            paused=true;freeze();location.reload();
          }catch{status('Descarga tu copia antes de salir.')}
        },'useSaved'));
      }
      const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().reverse();
      if(keys.length){
        const h=document.createElement('h3');
        h.textContent='Copias de recuperación';
        list.append(h);
      }
      for(const k of keys){
        const copy=parse(localStorage.getItem(k));
        if(!copy)continue;
        const info=document.createElement('p');
        info.textContent=new Date(Number(k.slice(prefix.length).split('-')[0])).toLocaleString('es')+' · '+describe(copy);
        list.append(info,button('Descargar esta copia',()=>download(copy)));
        if(!playing())list.append(button('Restaurar copia',()=>{
          if(confirm('¿Usar esta copia y guardar la anterior como respaldo?'))change(copy,raw,false);
        }));
      }
    }catch{status('Almacenamiento no disponible. Descarga tu partida como archivo.')}
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    cloud.open();
  }
  $('importGame').onclick=()=>{if(!playing())$('gameFile').click()};
  $('gameFile').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file || playing())return;
    try{
      if(file.size>2000000)throw Error();
      const ticket=pending={};
      const backup=JSON.parse(await file.text(),(k,v)=>{
        if(['__proto__','constructor','prototype'].includes(k)||/[<>"'&]/.test(k)||
          (typeof v==='string' && /[<>"'&]/.test(v)))throw Error();
        return v;
      });
      const data=backup.progress;
      if(ticket!==pending || playing() || !panel.open)return;
      if(backup.game!=='Lago Bruma'||data?.v!==1||!lagoWorlds.compatible(data)||!Number.isFinite(data.coins)||
        !Array.isArray(data.bag)||!data.bag.every(q=>validFish(q.id)&&Number.isFinite(q.cm))||
        !data.bait||!data.album||!data.fit||!Array.isArray(data.ords)||
        ![0,1,2].includes(data.rod)||!['auto',0,1,2,3,undefined].includes(data.q))throw Error();
      const raw=localStorage.getItem(key);
      const r=backup.room;
      const room=typeof r?.code==='string' && /^[a-f0-9]{24}$/.test(r.code) &&
        typeof r.nick==='string' && /^[\p{L}\p{N} ._-]{1,18}$/u.test(r.nick)
        ? {code:r.code,nick:r.nick,mic:false} : undefined;
      if(confirm('¿Importar '+describe(data)+(room?' y recordar su sala privada':'')+'? Se respaldará la partida anterior.'))
        change(data,raw,false,room);
    }catch{status('No se pudo leer la copia. Elige un archivo JSON descargado desde Lago Bruma.')}
  };
  $('titleGoogle').onclick=$('appOpen').onclick=$('saveWarning').onclick=show;
  installInfo();
  const cloud=setupCloud({key,store,snapshot,playing,freeze,describe,validFish,unique,warnings});
  $('titleGoogle').disabled=false;
  const launch=new URL(location.href);
  if(launch.searchParams.get('acceso')==='google'){
    launch.searchParams.delete('acceso');
    history.replaceState(history.state,'',launch);
    setTimeout(show,0);
  }
  const updates=hooks=>watchLagoUpdates({cloud,store,warnings,playing,freeze,...hooks});
  return {show,recover,changed:cloud.changed,updates,roomIdentity:cloud.roomIdentity};
}

// El servicio prepara los archivos. Cada pestaña decide cuándo cambiar de partida.
function watchLagoUpdates({cloud,store,warnings,playing,freeze,save,pause,point,resume}){
  const sw=navigator.serviceWorker;
  if(!sw||!isSecureContext)return;
  const build=Number(document.documentElement.dataset.build);
  const ticket='lago-reanudar:'+location.pathname;
  const url=new URL(location.href);
  if(url.searchParams.has('actualizar')){
    url.searchParams.delete('actualizar');
    history.replaceState(history.state,'',url);
    try{
      const state=JSON.parse(sessionStorage.getItem(ticket));
      sessionStorage.removeItem(ticket);
      if(state?.build===build&&Date.now()-state.at<120000){
        cloud.idle().then(ok=>{
          if(!ok||warnings.size||!store.current()||document.querySelector('dialog[open]'))return;
          if(state.point)resume(state.point);
        });
      }
    }catch{}
  }
  const banner=document.createElement('aside');
  banner.id='gameUpdate';banner.hidden=true;
  banner.innerHTML='<b role="status"></b><button type="button">Guardar y actualizar</button><button type="button">Después</button>';
  document.body.append(banner);
  const [message,apply,later]=banner.children;
  const cover=document.createElement('dialog');
  cover.id='savingUpdate';cover.textContent='Guardando antes de actualizar…';
  cover.oncancel=e=>e.preventDefault();
  document.body.append(cover);
  let next=0,registration,checking=false,muted=false,running=false;
  const menu=document.getElementById('menu');
  const shortcut=document.createElement('button');
  shortcut.textContent='↑ Actualizar';
  shortcut.id='bUpdate';shortcut.hidden=true;
  menu.append(shortcut);
  shortcut.onclick=()=>{
    menu.classList.remove('open');
    document.getElementById('bMenu').setAttribute('aria-expanded','false');
    muted=false;show();
  };
  function visibility(){
    if(!next||running)return;
    shortcut.hidden=!muted||!playing();
    banner.hidden=playing()&&(muted||!point());
  }
  function show(){
    banner.classList.toggle('folded',muted);
    message.textContent='Nueva versión disponible';
    apply.textContent=muted?'↑ Actualización lista':playing()?'Guardar y actualizar':'Actualizar';
    later.hidden=muted;
    visibility();
  }
  later.onclick=()=>{muted=true;show()};
  apply.onclick=async()=>{
    if(running)return;
    if(muted){muted=false;show();return}
    const active=playing(),position=active?point():null;
    if(document.querySelector('dialog[open]')||active&&!position){
      message.textContent='Termina la actividad o cierra el menú para actualizar.';
      return;
    }
    if(!navigator.onLine){message.textContent='Espera a recuperar la conexión.';return}
    running=true;
    cover.showModal();
    try{
      if(active)pause(true);
      if(!store.current()||warnings.size||active&&!save()||!await cloud.flush()||
         !store.current()||warnings.size)throw Error();
      if(active)sessionStorage.setItem(ticket,JSON.stringify({build:next,at:Date.now(),point:position}));
      const destination=new URL(location.href);
      destination.searchParams.set('actualizar',next);
      freeze();
      location.replace(destination);
    }catch{
      if(active)pause(false);
      cover.close();running=false;
      message.textContent='Actualización pendiente. Revisa el guardado en Mis partidas.';
    }
  };
  const version=()=>sw.controller?.postMessage('lago-build');
  sw.addEventListener('message',e=>{
    if(e.source!==sw.controller||e.data?.type!=='lago-build')return;
    const value=Number(e.data.build);
    if(!Number.isSafeInteger(value)||value<=build||value<=next)return;
    if(!next)setInterval(visibility,500);
    next=value;muted=false;show();
  });
  sw.addEventListener('controllerchange',version);
  async function check(){
    if(document.hidden||!navigator.onLine||checking||running)return;
    checking=true;
    try{
      if(!registration)registration=await sw.register('./sw.js',{updateViaCache:'none'});
      else await registration.update();
      version();
    }catch{/* Sin red o despliegue incompleto. Reintentar al volver. */}
    finally{checking=false}
  }
  check();
  setInterval(check,60000);
  document.addEventListener('visibilitychange',check);
  addEventListener('online',check);
  addEventListener('pageshow',e=>{if(e.persisted)check()});
}
