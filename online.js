// La presencia vive fuera de la sala. Solo se envían huellas de las salas recientes.
function roomInvites({dialog,field,profile,join,beep,available,toast}){
  const $=id=>document.getElementById(id);
  const panel=document.createElement('section');
  panel.id='onlinePeople';
  panel.innerHTML=`<h3>Invitar a jugar</h3><p id="onlineHint"></p><ul></ul>
    <p role="status" id="onlineStatus"></p>
    <label><input type="checkbox" id="onlinePublic"> Hacerme visible para todos</label>
    <small>Solo durante esta sesión. Otros jugadores podrán ver tu apodo e invitarte.</small>
    <label><input type="checkbox" id="onlinePrivate" checked> Recibir invitaciones de salas recientes</label>`;
  field.after(panel);
  const card=document.createElement('aside');
  card.id='roomOffer';card.hidden=true;card.setAttribute('role','alert');
  card.innerHTML='<b></b><span></span><button type="button">Aceptar</button><button type="button">Ahora no</button>';
  document.body.append(card);
  const [heading,note,accept,decline]=card.children;
  const listed=$('onlinePublic'),recent=$('onlinePrivate'),hint=$('onlineHint'),list=panel.querySelector('ul'),status=$('onlineStatus');
  const pref='lago-invitaciones',historyKey='lago-salas-recientes';
  let tags=[],ws,offer,retry,expire,hidden=false,revision=0,last='',people=[],name='',typing;
  try{
    recent.checked=localStorage.getItem(pref)!=='off';
    tags=JSON.parse(sessionStorage.getItem(historyKey)||'[]').filter(t=>/^[a-f0-9]{64}$/.test(t)).slice(0,5);
  }catch{}
  const send=m=>{if(ws?.readyState===1)ws.send(JSON.stringify(m))};
  function feedback(text){
    status.textContent=text;
    if(!dialog.open)toast(text,4);
  }
  function clear(){
    clearTimeout(expire);card.hidden=true;offer=null;accept.disabled=false;
  }
  function render(){
    const p=profile();
    list.replaceChildren();
    panel.querySelector('h3').textContent=p.room?'Invitar a jugar':'Invitaciones en línea';
    hint.textContent=!p.room?(listed.checked?'Visible como '+name+'. Puedes cerrar Amigos y esperar aquí o jugando.':
      '¿Es la primera vez? Escribe tu apodo y hazte visible para recibir una invitación.'):
      p.full?'Sala llena · 3 de 3':ws?.readyState!==1?'Conectando…':people.length?'En línea fuera de tu sala':
      '¿No ves a tu amiga? Pídele que abra Amigos y active «Hacerme visible para todos».';
    if(!p.room||p.full)return;
    for(const person of people){
      const row=document.createElement('li'),label=document.createElement('span'),b=document.createElement('button');
      label.textContent=person.name+(person.known?' · Sala reciente':' · Visible');
      b.type='button';b.textContent='Invitar';
      b.onclick=()=>{status.textContent='Enviando…';send({type:'invite',to:person.id})};
      row.append(label,b);list.append(row);
    }
  }
  function place(){
    const parent=document.querySelector('dialog[open]')||document.body;
    if(card.parentNode!==parent)parent.prepend(card);
  }
  function message(e){
    if(e.target!==ws)return;
    const m=JSON.parse(e.data);
    if(m.type==='list'){people=m.people;render()}
    if(m.type==='notice'){
      if(accept.disabled)clear();
      feedback(m.text);
    }
    if(m.type==='offer'){
      if($('silentRoom').checked)return send({type:'decline',key:m.key});
      clear();offer=m;place();card.hidden=false;
      heading.textContent=m.name+' te invita a su sala';
      note.textContent=(m.known?'Sala reciente. ':'Apodo público, verifica quién te invita. ')+
        (profile().room?'Cambiarás de sala. ':'')+'Entrarás sin micrófono.';
      expire=setTimeout(clear,60000);
      beep();
    }
    if(m.type==='enter'&&accept.disabled&&offer?.key===m.key){
      clear();
      join(m.room,name,feedback);
    }
  }
  accept.onclick=()=>{
    if(!available()){note.textContent='Termina la actividad actual para entrar.';return}
    accept.disabled=true;send({type:'accept',key:offer.key});
  };
  decline.onclick=()=>{send({type:'decline',key:offer.key});clear()};
  function stop(){
    clearTimeout(retry);const old=ws;ws=null;old?.close();last='';people=[];clear();
  }
  async function update(){
    const seq=++revision,p=profile();
    name=(p.name||field.value).trim().normalize('NFC');
    if(recent.checked&&p.saved&&crypto.subtle){
      const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lago/recent/'+p.saved));
      if(seq!==revision)return;
      const tag=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
      tags=[tag,...tags.filter(x=>x!==tag)].slice(0,5);
      try{sessionStorage.setItem(historyKey,JSON.stringify(tags))}catch{}
    }
    if(hidden||p.room&&!p.proof||(!p.room&&!listed.checked&&(!recent.checked||!tags.length))||!name){
      stop();render();return;
    }
    if(!/^[\p{L}\p{N} ._-]{1,18}$/u.test(name)){
      stop();render();hint.textContent='Usa un apodo de hasta 18 letras o números.';return;
    }
    if(!ws||ws.readyState>1){
      clearTimeout(retry);
      const s=ws=new WebSocket('wss://lago-bruma-salas.epenalba0.workers.dev/online');
      s.onopen=()=>{last='';update()};
      s.onmessage=message;
      s.onclose=()=>{if(ws===s){stop();render();retry=setTimeout(update,5000)}};
    }
    const data={type:'presence',name,listed:listed.checked,recent:recent.checked?tags:[],room:p.room,proof:p.proof};
    const raw=JSON.stringify(data);
    if(ws.readyState===1&&last!==raw){last=raw;people=[];send(data)}
    render();
  }
  listed.onchange=()=>{status.textContent='';update()};
  recent.onchange=()=>{
    if(!recent.checked)tags=[];
    try{localStorage.setItem(pref,recent.checked?'on':'off');if(!recent.checked)sessionStorage.removeItem(historyKey)}catch{}
    update();
  };
  field.addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(update,350)});
  document.addEventListener('toggle',()=>{if(offer)place()},true);
  document.addEventListener('close',()=>{if(offer)place()},true);
  addEventListener('pagehide',()=>{hidden=true;revision++;stop()});
  addEventListener('pageshow',()=>{hidden=false;update()});
  update();
  return {update,focus(){panel.scrollIntoView({block:'start'})},joined(){listed.checked=false;clear();status.textContent='';update()}};
}
