// El diario solo muestra datos compartidos con esta sala.
function makeJournal({dialog,post,toast,identity,playing,photos,myHome,myLot,myGarden,visitHome,visiting,exitVisit,updateVisit,lots,names}){
  const $=id=>document.getElementById(id);
  const root=document.createElement('details');
  root.id='journal';root.hidden=true;
  root.innerHTML=`<summary>Diario de la sala <span></span></summary>
    <nav aria-label="Diario de la sala">
      <button type="button" data-page="progress">Progreso</button>
      <button type="button" data-page="photos">Fotos</button>
      <button type="button" data-page="homes">Casas</button>
    </nav>
    <p role="status" id="bookNotice"></p><div id="bookPage"></div>`;
  $('roomNav').after(root);
  const page=$('bookPage'),notice=$('bookNotice'),badge=root.querySelector('summary span');
  const chapters=['El umbral','Bosque de los relevos','La cueva del eco','La vagoneta','Guardián de piedra'];
  let token=0,book=null,tab='progress',history=[],totals={},focus='',choosing=false,baseline='',next=0;
  const pictures=new Map(),waiting=new Set();
  // La visita sin conexión solo necesita una imagen de cada etapa del cultivo.
  const current=()=>({home:myHome(),lot:myLot(),garden:myGarden().map(([k,x,z,g,w])=>[k,x,z,g>=100?100:g>=28?55:0,w])});
  const mine=()=>book?.houses.find(h=>h.mine);
  const house=id=>book?.houses.find(h=>h.id===id);
  const send=(op,data)=>post({type:'journal',op,...data});
  const tell=text=>{notice.textContent=text;if(!root.open||!dialog.open)toast(text,4)};
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function button(parent,text,fn,cls){
    const b=node(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
  }
  const date=t=>new Date(t).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  function eventName(k){
    if(k==='lanterns')return 'Festival de faroles';
    if(k==='net')return 'Pesca con red';
    if(k.startsWith('chapter-'))return chapters[Number(k.slice(8))-1];
    if(k.startsWith('pair-'))return islandGames[k.slice(5)]?.[0];
    return names[k]||'Reto';
  }
  const points=k=>k==='lanterns'?25:k==='net'?10:k.startsWith('chapter-')?30:k.startsWith('pair-')?20:15;
  function stats(){
    const counts=Object.entries({...totals,...book.totals});
    const xp=counts.reduce((n,[k,v])=>n+points(k)*v,0);
    return {counts,xp,level:1+Math.floor(xp/100)};
  }
  function progress(){
    const {counts,xp,level}=stats();
    const top=node(page,'section',null,'bookLevel');
    node(top,'b','Nivel '+level+' · '+xp+' puntos juntos');
    const bar=node(top,'progress');bar.max=100;bar.value=xp%100;bar.setAttribute('aria-label','Avance de nivel');
    node(top,'small',(100-xp%100)+' puntos para el nivel '+(level+1));
    node(page,'p','Red +10 · Retos +15 · Pareja +20 · Faroles +25 · Capítulos +30');
    const goals=[
      ['Tripulación',counts.reduce((n,[,v])=>n+v,0),5],
      ['Exploradores',counts.filter(([k])=>k.startsWith('pair-')).length,6],
      ['Guardianes de los Ecos',book.chapters,5],
      ['Faroleros',book.totals.lanterns||0,3],
      ['Red de plata',book.totals.net||0,3]
    ];
    const grid=node(page,'div',null,'bookBadges');
    for(const [title,value,max] of goals){
      const badge=node(grid,'div',null,value>=max?'earned':'');
      node(badge,'b',title);node(badge,'small',value>=max?'★ Conseguida':value+' de '+max);
    }
    node(page,'h3','Últimas aventuras');
    const events=[...history,...book.events].sort((a,b)=>b.at-a.at).slice(0,24);
    if(!events.length)node(page,'p','Completen una actividad en pareja para iniciar el diario.');
    for(const event of events){
      const row=node(page,'div',null,'bookEntry');
      node(row,'b',eventName(event.kind));node(row,'small',date(event.at)+' · +'+points(event.kind));
    }
    if(counts.length){
      node(page,'h3','Historial de la sala');
      for(const [k,v] of counts)node(page,'div',eventName(k)+' × '+v);
    }
  }
  async function share(photo){
    if(!book||!photo)return toast('Entra primero en una sala.',3);
    if(!confirm('¿Compartir esta foto con quienes tengan acceso a la sala? Podrán verla y guardarla. Tu original seguirá en Mis fotos.'))return;
    const generation=token;
    try{
      if(!/^data:image\/jpeg;base64,/.test(photo.u))throw Error();
      const image=new Image();image.src=photo.u;await image.decode();
      const canvas=document.createElement('canvas');
      for(const size of [800,600,420,300]){
        const scale=Math.min(1,size/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        const url=canvas.toDataURL('image/jpeg',.78);
        if(generation!==token)return;
        if(url.length<=96000){
          send('photo',{url,caption:String(photo.c||'Recuerdo').slice(0,80)});
          choosing=false;focus='';tell('Compartiendo foto…');return;
        }
      }
      throw Error();
    }catch{tell('No se pudo preparar la foto. Tu original se conserva.')}
  }
  function gallery(){
    if(choosing){
      button(page,'Volver al álbum de la sala',()=>{choosing=false;draw()});
      node(page,'p','Elige una de tus fotos privadas. Te pediremos confirmar antes de compartirla.');
      const grid=node(page,'div',null,'bookGrid');
      for(const f of [...photos()].reverse()){
        const b=button(grid,'',()=>share(f));
        const im=node(b,'img');im.alt=f.c;im.src=f.u;
      }
      if(!grid.childElementCount)node(page,'p','Abre Foto durante el juego y toma tu primera foto.');
      return;
    }
    const selected=book.photos.find(p=>p.id===focus);
    if(selected){
      button(page,'← Todas las fotos',()=>{focus='';draw()});
      const im=node(page,'img',null,'bookPhoto');im.src=pictures.get(focus);im.alt=selected.caption;
      node(page,'b',selected.caption);node(page,'small',selected.name+' · '+date(selected.at));
      if(selected.mine)button(page,'Retirar de la sala',()=>{
        if(confirm('¿Retirar esta foto del álbum compartido? Tu original seguirá en Mis fotos.'))send('remove',{id:selected.id});
      },'withdraw');
      return;
    }
    node(page,'p',book.photos.length+' de 18 fotos · Visibles para quienes tengan el código.');
    if(book.photos.length<18)button(page,'Elegir de Mis fotos',()=>{choosing=true;draw()},'publish');
    const grid=node(page,'div',null,'bookGrid');
    for(const f of book.photos){
      const b=button(grid,'',()=>{if(pictures.has(f.id)){focus=f.id;draw()}});
      const im=node(b,'img');im.alt=f.caption;im.dataset.id=f.id;
      if(pictures.has(f.id))im.src=pictures.get(f.id);
      else if(!waiting.has(f.id)){waiting.add(f.id);send('read',{id:f.id})}
      node(b,'span',f.name);
    }
  }
  function homes(){
    const own=mine(),data=current();
    node(page,'b',own?'Tu casa está abierta':'Visitas sin conexión');
    node(page,'p','Quienes tengan el código podrán visitar una copia de solo lectura incluso cuando salgas. No incluye tus fotos. Los cambios se guardan mientras juegas en esta sala.');
    if(data.home&&data.lot){
      button(page,own?'Actualizar la copia':'Abrir mi casa a la sala',()=>{
        if(!own&&!confirm('¿Permitir que la sala visite tu casa sin conexión? Los cambios de decoración se guardarán también en esta sala mientras juegas.'))return;
        send('house',{...current(),version:own?.version});
      },'publish');
    }else node(page,'p','Construye una casa para compartirla.');
    if(own){
      node(page,'small','Última copia · '+date(own.at));
      button(page,'Cerrar y retirar copia',()=>{if(confirm('¿Retirar la copia de la sala y terminar las visitas a ella?'))send('close')},'withdraw');
    }
    node(page,'h3','Vecinos');
    for(const h of book.houses.filter(h=>!h.mine)){
      const row=node(page,'div',null,'bookEntry');
      const label=node(row,'div');
      node(label,'b',h.name);node(label,'small',({lago:'Lago',hielo:'Nevada',puerto:'Puerto'})[h.lot[0]]+' · '+date(h.at));
      button(row,'Visitar copia',()=>visit(h.id),'visitSaved').disabled=!playing()||!!visiting();
    }
    if(!book.houses.some(h=>!h.mine))node(page,'p','Aquí aparecerán las casas que tus amigos dejen abiertas.');
    if(!playing())node(page,'small','Empieza a jugar para visitar.');
  }
  const offline=document.createElement('section');
  offline.id='offlineHome';
  offline.innerHTML='<b></b><p>Las visitas pueden recorrer tu casa y ver el jardín cuando sales. Solo tú puedes editar tu casa.</p><button type="button"></button>';
  root.before(offline);
  offline.querySelector('button').onclick=()=>{
    if(!book)return;
    if(mine()){
      if(confirm('¿Retirar la copia de esta sala y terminar las visitas sin conexión?'))send('close');
    }else if(confirm('¿Dejar una copia de tu casa en esta sala para que quienes tengan el código puedan visitarla cuando salgas?'))send('house',current());
  };
  function draw(){
    offline.hidden=!book||!playing()||!myLot();
    offline.querySelector('b').textContent=mine()?'Tu casa sigue visible cuando sales':'Tu casa se guarda · Visitas solo cuando juegas';
    offline.querySelector('button').textContent=mine()?'Retirar mi casa de la sala':'Mantener visible mi casa';
    page.replaceChildren();
    if(!book){badge.textContent='';return}
    badge.textContent='Nivel '+stats().level;
    if(!root.open||!dialog.open)return;
    for(const b of root.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===tab));
    ({progress,photos:gallery,homes})[tab]();
  }
  root.ontoggle=draw;
  root.querySelector('nav').onclick=e=>{
    if(!e.target.dataset.page)return;
    tab=e.target.dataset.page;focus='';choosing=false;notice.textContent='';draw();
  };
  function clear(){
    token++;book=null;root.open=false;root.hidden=true;totals={};history=[];focus='';choosing=false;tab='progress';
    pictures.clear();waiting.clear();notice.textContent='';baseline='';draw();
  }
  async function start(code){
    const gen=++token;
    try{
      const author=await identity(code);
      if(gen===token)send('open',{author});
    }catch{toast('Diario no disponible en este dispositivo.',4)}
  }
  function receive(m){
    if(m.type==='contest'&&m.progress){totals=m.progress;history=m.history||[];draw()}
    if(m.type==='journalStatus'){tell(m.text);return true}
    if(m.type==='picture'){
      waiting.delete(m.id);
      if(book?.photos.some(f=>f.id===m.id)&&/^data:image\/jpeg;base64,/.test(m.url)){
        pictures.set(m.id,m.url);
        for(const im of page.querySelectorAll('img[data-id]'))if(im.dataset.id===m.id)im.src=m.url;
      }
      return true;
    }
    if(m.type==='journalVisit'){
      if(visiting()===m.id)return true;
      if(dialog.open&&house(m.id)&&visitHome(m.id,m.home))dialog.close();
      else tell('Termina la actividad para visitar.');
      return true;
    }
    if(m.type!=='journal')return false;
    const old=book,guest=visiting(),was=house(guest),previous=mine();
    book=m;root.hidden=false;
    if(previous?.version!==mine()?.version)baseline=JSON.stringify(current());
    if(was){
      if(!house(guest))exitVisit();
      else if(was.version!==house(guest).version)updateVisit(guest,house(guest).home);
    }
    for(const id of pictures.keys())if(!book.photos.some(f=>f.id===id))pictures.delete(id);
    if(old&&m.photos[0]&&!m.photos[0].mine&&m.photos.length>old.photos.length)tell(m.photos[0].name+' compartió una foto.');
    if(!old||JSON.stringify(old.houses)!==JSON.stringify(m.houses))lots();
    draw();return true;
  }
  function tick(force=false){
    if(!book||!playing()||(!force&&performance.now()<next))return;
    next=performance.now()+3500;
    const own=mine();
    if(!own)return;
    const data=current(),raw=JSON.stringify(data);
    if(raw===baseline||!data.home||!data.lot)return;
    baseline=raw;send('house',{...data,automatic:true,version:own.version});
  }
  function visit(id){if(!house(id))return false;send('visit',{id});return true}
  function keepVisit(id){
    const saved=book?.houses.find(h=>h.host===id&&!h.mine);
    if(!saved||!updateVisit(id,saved.home,saved.id))return false;
    send('visit',{id:saved.id});
    toast('Tu amigo salió. Sigues en la copia de su casa.',4);
    return true;
  }
  return {bridge:()=>book?.bridge||0,clear,start,share,receive,draw,visit,tick,house,keepVisit,
    neighbors:peers=>(book?.houses||[]).filter(h=>!h.mine&&!peers.has(h.host))};
}
