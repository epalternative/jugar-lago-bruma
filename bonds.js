function makeBonds({world,peers,post,playing,ready,dialog,invite,refresh,toast}){
  const $=id=>document.getElementById(id),links=new Map();
  const labels={portrait:'Posar y tomar foto',skate:'Patinar juntos',friend:'Ser amigos',hug:'Abrazarse',five:'Chocar las manos',walk:'Caminar de la mano',sit:'Sentarse juntos',snack:'Compartir merienda',dance:'Bailar juntos'};
  const list=document.createElement('details');
  list.id='bondBook';$('roomList').after(list);
  const end=document.createElement('button');
  end.type='button';end.id='bondStop';end.hidden=true;end.textContent='Terminar juntos';
  document.body.append(end);
  const book=()=>world.contacts();
  const count=row=>new Set((Array.isArray(row?.actions)?row.actions:[]).filter(k=>Object.hasOwn(labels,k)&&k!=='friend')).size;
  const level=row=>1+Math.floor(count(row)/2);
  const member=id=>{
    const r=book()[links.get(id)];
    return Array.isArray(r?.actions)&&typeof r.name==='string'?r:null;
  };
  const note=text=>{if(dialog.open)$('roomStatus').textContent=text;else toast(text,4)};
  const button=(parent,title,fn)=>{
    const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;parent.append(b);return b;
  };
  function draw(){
    list.hidden=!playing();
    if(list.hidden)return;
    const rows=Object.entries(book()).filter(([k,r])=>/^[a-f0-9]{64}$/.test(k)&&typeof r?.name==='string'&&Array.isArray(r.actions));
    const title=document.createElement('summary');title.textContent='Mis amistades · '+rows.length;
    const sub=document.createElement('p');
    sub.textContent='Añade a alguien desde su ficha en la sala. Cada dos actividades distintas subes de nivel y ganas 30 monedas. Con tu cuenta, la lista viaja contigo.';
    list.replaceChildren(title,sub);
    for(const [key,r] of rows){
      const connected=[...links].find(([id,k])=>k===key&&peers.has(id));
      const row=document.createElement('article'),name=document.createElement('b'),info=document.createElement('small');
      name.textContent=(connected?peers.get(connected[0]).data[6]:r.name)+' · Nivel '+level(r);
      info.textContent=(connected?'En esta sala':'Fuera de esta sala')+' · '+count(r)+'/6 actividades';
      row.append(name,info);
      const todo=Object.keys(labels).filter(k=>k!=='portrait'&&k!=='skate'&&k!=='friend'&&!r.actions.includes(k));
      const hint=document.createElement('p');hint.textContent=todo.length?'Por hacer · '+todo.map(k=>labels[k]).join(', '):'¡Todas las actividades completadas!';
      row.append(hint);
      const remove=button(row,'Quitar de mi lista',()=>{
        if(!remove.dataset.confirm){remove.dataset.confirm='yes';remove.textContent='Confirmar que quiero quitar';return}
        world.recordContact(key,null);refresh();
      });
      list.append(row);
    }
  }
  function card(item,id){
    if(!playing()||!ready())return;
    const r=member(id);
    const box=document.createElement('details');box.className='bondActions';
    const title=document.createElement('summary');title.textContent=r?'Amistad · Nivel '+level(r)+' · '+count(r)+'/6':'Interacciones y amistad';
    const options=document.createElement('div');
    box.append(title,options);item.append(box);
    for(const [kind,label] of Object.entries(labels)){
      if(kind==='skate')continue;
      if(kind==='friend'&&(r||!links.has(id)))continue;
      const b=button(options,label,()=>invite(id,kind));b.dataset.bond=kind;
    }
    button(options,'Regalar o intercambiar',()=>{
      $('recipient').value=id;$('askItem').value='null';$('barter').open=true;
      $('barter').scrollIntoView({block:'center'});$('giveItem').focus({preventScroll:true});
    });
  }
  let active=null;
  function stop(signal=true){
    if(!active)return;
    if(signal)post({type:'release',to:active.id,key:active.key});
    world.endDance(active.id);end.hidden=true;active=null;
  }
  end.onclick=()=>stop();
  function begin(m,p){
    const key=links.get(m.id),r=member(m.id),kind=m.kind||'dance';
    if(kind==='friend'){
      if(!key||!playing())return;
      world.recordContact(key,{name:p.data[6],actions:r?.actions||[]});
      refresh();note('¡Ya son amigos! · '+p.data[6]);return;
    }
    stop();
    if(!world.dance(m.id,m.start,p.data[1],p.data[3],m,()=>peers.get(m.id)?.data)){
      post({type:'release',to:m.id,key:m.key});return;
    }
    active=m;end.hidden=false;
    note(labels[kind]+' · '+p.data[6]+(kind==='walk'?(m.lead?' · Tú guías':' · Muévete para soltar'):''));
  }
  function tick(){
    if(!active)return;
    if(dialog.open){stop();return}
    const progress=world.bondProgress(active.key);
    if(progress===null){stop();return}
    if(progress<.25||active.counted)return;
    active.counted=true;
    const key=links.get(active.id),r=member(active.id),kind=active.kind||'dance';
    if(kind==='portrait'||!r||r.actions.includes(kind))return;
    const next={...r,actions:[...r.actions,kind]};
    const reward=world.recordContact(key,next,level(next)>level(r)?level(next):0);
    if(reward)note('Amistad nivel '+level(next)+' con '+r.name+' · +30 monedas');
    draw();
  }
  return {draw,card,tick,begin,labels,clear(){links.clear();stop(false)},
    gone(id){links.delete(id);if(active?.id===id)stop(false)},
    receive(m){
      if(m.type==='release'){if(active?.key===m.key)stop(false);return true}
      if(m.type!=='contact')return false;
      if(/^[a-f0-9]{64}$/.test(m.link)){links.set(m.id,m.link);refresh()}
      return true;
    }};
}
