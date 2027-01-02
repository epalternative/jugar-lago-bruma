// La carta del farero. Los puntos usan el terreno real y se cargan al acercarse.
function makeLakeJourney({T,scene,P,mk,box,cyl,ball,cone,ground,canStand,blocked,pl,cam,
  bridge,share,shared,PZ,cuP,RIO,ISL,CAMP,people,roster,state,save,toast,tone,still,close,level,open,track}){
  const $=id=>document.getElementById(id);
  const story=()=>state().farero??={done:{},kit:{}};
  const stock=()=>state().lake29?.stock||{};
  const crew=()=>roster().filter(p=>p.area==='lago'&&Math.hypot(p.x-pl.x,p.z-pl.z)<8);
  const log=new T.Group();log.name='La carta del farero';scene.add(log);
  const hand=$('journeyGuide');
  let goal='',active=null,boat=false,previous=null;
  const places=[],pi=Math.PI;
  const tools={
    axe:['Pico reforzado',{madera:2,hierro:2},'Dos golpes por veta','mill'],
    lamp:['Farol de cristal',{hierro:1,cristal:1},'Alumbra la noche y las ruinas','mine'],
    boots:['Botas de montaña',{hierro:1,lana:1},'Mejor paso al subir y sobre el hielo','ranch'],
    coat:['Abrigo del valle',{lana:2},'Mejor movilidad en la nieve','ranch'],
    food:['Provisiones',{tortilla:1,batido:1},'Para la expedición al paso','kitchen']
  };
  const routes=[
    ['pines','Sendero del bosque',-80,PZ+12,'Descubre las marcas del guardabosques','El viejo farero guardó tres cartas. La primera viajó hacia el oeste.'],
    ['drift','El río de los faroles',...RIO[1].slice(0,2),'Sigue los faroles en tu bote','Las luces se detienen en la laguna. Busca el campamento.'],
    ['camp','Campamento de la laguna',CAMP.x+4,CAMP.z+1,'Enciende la fogata','Primera carta · Cuando el río se ilumine, busca el árbol rosado de la isla.'],
    ['islet','Isla del árbol rosado',ISL[0].x+5,ISL[0].z-4,'Encuentra la caja entre las raíces','Una brújula grabada apunta al islote del este.'],
    ['bell','Islote de la campana',ISL[1].x,ISL[1].z+2,'Haz sonar la campana','Segunda carta · No sigas el agua que cae. Cruza la cortina con un farol.'],
    ['gate','Ruinas tras la cascada',...cuP(36,0),'Navega bajo la cascada con el farol','Tercera carta · La señal de las cumbres se apagó. Repara el mirador.'],
    ['ridge','Mirador de los pinos',126,73,'Restaura el mirador con 4 maderas','La luz revela un paso entre las montañas. Lleva equipo y provisiones.'],
    ['pass','Paso de la Aurora',163,44,'Sube al último refugio con tu equipo','¡La ruta de Nevada está trazada! El farero dejó su mapa bajo la estrella.']
  ];
  function dry(x,z){
    for(let i=0;i<1800;i++){
      const a=i*2.4,r=Math.sqrt(i)*.5,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
      if(canStand(u,v)&&!blocked(u,v)&&ground(u,v)>.37&&Math.abs(ground(u+.65,v)-ground(u-.65,v))<1.25)return [u,v];
    }
    throw Error('No se encontró suelo en '+x+','+z);
  }
  const wood='#82492d',oak='#c58246',gold='#ffc75c',light='#ffedac',aqua='#46d5c8',navy='#23576a',red='#c94d3d';
  const byId={};
  for(const [id,name,u,v,task,note] of routes){
    const wet=id==='drift'||id==='gate',[x,z]=wet?[u,v]:dry(u,v);
    const g=new T.Group();g.name='ruta-'+id;g.position.set(x,wet?0:ground(x,z),z);
    g.visible=false;log.add(g);
    const q={id,name,x,z,wet,g,task,note,parts:[]};places.push(q);byId[id]=q;
  }
  const checkpoints=[1,9,19,29,39,49,53].map((j,i)=>{
    const [x,z]=RIO[j],g=new T.Group();g.name='remo-'+i;g.position.set(x,0,z);log.add(g);
    return {x,z,g,id:'river',name:'Farol '+(i+1),wet:true};
  });
  function art(q){
    const parts=[],extra=[],id=q.id;
    let a=parts;
    const B=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>a.push(P(box(w,h,d),c,x,y,z,rx,ry,rz));
    const C=(x,y,z,r,h,c)=>a.push(P(cyl(r,r,h,9),c,x,y,z));
    const O=(x,y,z,r,c,w=1,h=1,d=1)=>a.push(P(ball(r,7),c,x,y,z,0,0,0,w,h,d));
    function lamp(x,y,z){
      C(x,y,z,.22,.52,light);C(x,y-.3,z,.26,.1,wood);
      a.push(P(cone(.37,.26,8),navy,x,y+.38,z));O(x,y+.52,z,.064,gold);
    }
    if(id==='river'){
      for(const s of [-1,1]){
        C(s*2.75,.1,0,.37,.37,wood);C(s*2.75,.25,0,.38,.08,aqua);lamp(s*2.75,.58,0);
      }
    }else if(id==='gate'){
      for(const s of [-1,1]){
        for(let i=0;i<6;i++)B(s*3, i*.76,0,1.2,.72,1.22,i%2?'#526281':'#7378a0',0,.08*i);
        lamp(s*2.9,4.47,0);
        B(s*2.85,2.5,.67,.28,2.8,.14,aqua);
      }
      a.push(P(new T.TorusGeometry(3,.49,8,18,pi),'#7384a3',0,3.2,0));
      for(let i=-3;i<=3;i++)O(i*.6,5.42-Math.abs(i)*.17,.41,.16,i%2?gold:aqua,1,2,1);
      q.g.rotation.y=-.35;
    }else if(id==='camp'||id==='pass'){
      for(let i=0;i<12;i++)O(Math.cos(i*.524),.13,Math.sin(i*.524),.31,i%2?'#746565':'#a99484',1,.75,1);
      for(const s of [-1,1]){
        B(0,.26,0,.36,.34,1.52,wood,0,s*.79);
        B(2.6+.69*s,1,-1,2.57,.14,3.52,s===1?navy:'#3d9486',0,0,-s*.99);
        B(2.6+.68*s,1,.78,2.65,.12,.15,oak,0,0,-s*.99);
      }
      B(2.6,2.1,-1,.16,.14,4.14,wood);lamp(2.6,1.42,.74);
      a=extra;
      for(let i=-2;i<=2;i++)a.push(P(cone(.32,1.22-.22*Math.abs(i),7),i%2?gold:'#ff733e',i*.22,.76,0,0,0,-i*.16));
    }else if(id==='ridge'){
      for(const s of [-1,1])for(const t of [-1,1])C(s*2,-.18,t*1.45,.18,2.32,wood);
      a=extra;
      for(let i=-5;i<=5;i++)B(i*.42,.02,0,.405,.14,3.46,i%2?oak:'#db995f');
      B(0,.93,-1.46,4.57,.13,.14,wood);
      for(const s of [-1,1])lamp(s*2,1.31,-1.45);
    }else if(id==='bell'){
      for(const s of [-1,1])C(s*1.17,1.67,0,.17,3.76,wood);
      B(0,3.31,0,3.3,.26,.37,red);B(0,3.65,0,3.66,.23,.83,navy);
      a.push(P(cyl(.39,.71,1.13,12),gold,0,2.48,0));C(0,1.94,0,.78,.14,oak);O(0,1.76,0,.18,gold);
    }else{
      B(0,.52,0,1.84,1.03,1.12,wood);B(0,1.13,0,1.85,.25,1.13,oak);
      for(const s of [-1,1]){B(s*.64,.63,0,.13,1.34,1.16,gold);C(s*1.52,.71,0,.085,1.62,wood);lamp(s*1.52,1.72,0)}
      B(0,.82,.61,.26,.36,.13,gold);
      for(let i=0;i<13;i++)O(Math.sin(i*2.3)*1.9,.14,Math.cos(i*2.3)*1.27,.13,i%2?light:red);
    }
    q.g.add(mk(parts,0));
    if(extra.length){q.extra=mk(extra,0);q.g.add(q.extra)}
    q.ready=true;
  }
  // El puente del remanso se monta desde ambas orillas. El arco deja paso al bote.
  const deck=new T.Group();deck.name='Puente del remanso';log.add(deck);
  const sections=[],banks=[];
  const span=bridge.L;
  const at=u=>[bridge.x+bridge.nx*u,bridge.z+bridge.nz*u];
  const curve=u=>.51+2.74*Math.cos(u*pi/(2*span));
  const angle=Math.atan2(bridge.nx,bridge.nz);
  for(const side of [-1,1]){
    const [x,z]=at(side*span);
    const bank={x,z,name:'Puente del remanso',id:'bridge',g:new T.Group()};
    bank.g.position.set(x,ground(x,z),z);
    const post=[];
    for(const s of [-1,1]){
      post.push(P(cyl(.1,.14,2,8),wood,1.3*s,.8,0),P(cyl(.18,.2,.48,8),light,1.3*s,2,0),
        P(cone(.32,.34,8),navy,1.3*s,2.4,0));
    }
    bank.g.add(mk(post,0));bank.g.rotation.y=angle;deck.add(bank.g);banks.push(bank);
  }
  for(let part=0;part<3;part++){
    const parts=[],n=36;
    for(let j=0;j<n/3;j++){
      const i=[0,2,1][part]*12+j,u=span*((i+.5)/18-1),y=curve(u),[x,z]=at(u);
      const tilt=Math.atan((curve(u-.1)-curve(u+.1))*5);
      parts.push(P(box(2.62,.16,span/18*1.06),i%2?oak:'#dda56d',x,y-.08,z,tilt,angle));
      for(const s of [-1,1]){
        const px=x+s*bridge.nz*1.24,pz=z-s*bridge.nx*1.24;
        parts.push(P(box(.11,.14,span/18*1.12),wood,px,y+.87,pz,tilt,angle));
        if(i%3===0)parts.push(P(cyl(.08,.086,1.25,7),wood,px,y+.4,pz));
      }
    }
    const m=mk(parts,0);deck.add(m);sections.push(m);
  }
  function bridgeTask(){
    const f=story(),n=bridge.count;
    return {l:n===3?'Cruzar el puente':'Montar tramo · '+n+'/3',f:()=>{
      if(n===3){goal='';return toast('El puente está abierto. Puedes cruzar a pie.')}
      if(!f.kit.axe)return toast('Prepara el pico reforzado en La carta del farero');
      bridge.count=n+1;
      if(shared()==null){f.bridge=n+1;save()}else share(n+1);tone(380+n*140,0,.25,.12,'triangle');
      if(n===2)goal='';
      toast(n===2?'¡Puente terminado! Ambas orillas están conectadas.':'Tramo instalado · '+(n+1)+' de 3');
    }};
  }
  const explorers=[
    ['Nela','pines','El río empieza al oeste del muelle. Sigue los faroles con el bote.','#337f58'],
    ['Teo','camp','La corriente me trajo una carta. ¿Encendemos el fuego?','#c46537'],
    ['Alba','ridge','Lleva lana para las botas y madera para el mirador.','#66478d'],
    ['Simón','pass','En el hielo, las botas te ayudarán a frenar.','#447db1'],
    ['Lía','islet','La segunda carta espera al otro lado del lago.','#cb5260'],
    ['Suri','bell','Busca el arco azul detrás de la cascada.','#168478']
  ];
  for(const [i,[name,key,line]] of explorers.entries()){
    const p=people.find(p=>p.n===name),q=byId[key];
    if(!p)continue;
    p.path=[dry(q.x+2,q.z+1),dry(q.x+4,q.z+2),dry(q.x+3,q.z-1)];
    [p.x,p.z]=p.path[0];p.say=[line,'En el mercado de la aldea pagan por tus encargos.'];
    if(i===4||i===5)p.visitor=i;
  }

  const distance=q=>Math.hypot(q.x-pl.x,q.z-pl.z);
  function target(){
    if(goal==='bridge')return distance(banks[0])<distance(banks[1])?banks[0]:banks[1];
    if(goal==='drift')return checkpoints[story().buoy||0]||checkpoints[0];
    return byId[goal];
  }
  function finish(q){
    const s=story(),id=q.id;
    if(s.done[id])return toast(q.note,6);
    if(id==='gate'&&!s.kit.lamp)return toast('Lleva un farol de cristal · Mapa → La carta del farero');
    if(id==='ridge'){
      if((stock().madera||0)<4)return toast('Necesitas 4 maderas del aserradero');
      stock().madera-=4;
    }
    if(id==='pass'&&(!Object.keys(tools).every(k=>s.kit[k])||places.slice(0,-1).some(o=>!s.done[o.id])))
      return toast('Reúne las cartas y prepara el equipo en el diario del farero');
    s.done[id]=1;goal='';
    const bonus=crew().length?15:0,coins=(id==='pass'?350:55)+bonus;
    state().coins+=coins;save();tone(512,0,.32,.14,'triangle');tone(768,.17,.39,.12,'triangle');
    toast(q.note+' +'+coins+' monedas'+(bonus?' en compañía':''),7);
  }
  function act(){
    if(!active)return null;
    const q=active;
    if(q.id==='bridge')return bridgeTask();
    return {l:story().done[q.id]?'Leer carta':({camp:'Encender fogata',ridge:'Reparar · 4 maderas',bell:'Tocar campana',gate:'Iluminar ruinas',pass:'Trazar ruta',islet:'Abrir cofre',pines:'Examinar marcas'})[q.id],f:()=>{
      if(distance(q)<4.8)finish(q);
    }};
  }
  const cost=needs=>Object.entries(needs).map(([k,n])=>lakeGoods[k][0]+' '+(stock()[k]||0)+'/'+n).join(' · ');
  const can=needs=>Object.entries(needs).every(([k,n])=>(stock()[k]||0)>=n);
  function panel(){
    const s=story();
    const btn=(k,label,off=false)=>'<button data-route="'+k+'" '+(off?'disabled':'')+'>'+label+'</button>';
    let h='<section id="lakeWork"><section class="lakeHero"><small>ISLA DEL LAGO · '+places.filter(q=>s.done[q.id]).length+' DE 8</small><h3>La carta del farero</h3><p>Una luz se apagó en lo alto de la sierra. Sigue las cartas hasta el antiguo paso a Nevada.</p></section>'+
      '<p>Visita los lugares en el orden que prefieras. Si completan un hallazgo a menos de 8 m de otro jugador, cada uno gana 15 monedas extra al interactuar.</p>';
    h+='<svg viewBox="0 0 364 194" width="100%" aria-label="Rutas del Lago" style="border-radius:18px;background:#94b874">'+
      '<path fill="none" stroke="#308992" stroke-width="13" stroke-linecap="round" d="M25 86 Q65 125 130 101"/>'+
      '<ellipse cx="32" cy="85" rx="24" ry="19" fill="#308992"/><path fill="#308992" d="M116 98Q105 22 190 24L222 8L230 26Q302 46 273 120Q260 178 189 158Q128 161 116 98"/>'+
      '<path fill="#497f65" d="M274 174l38-129 48 129z M240 174l49-96 37 96z"/><path fill="#f7f5d9" d="M302 80l10-35 14 39-16-8z"/>';
    places.forEach((q,i)=>{
      const x=Math.max(15,Math.min(348,195+q.x*.78)),y=Math.max(14,Math.min(178,99+q.z*.69));
      h+='<g data-route="'+q.id+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="12" fill="'+(s.done[q.id]?'#195c51':'#ffd078')+'"/><text x="'+x+'" y="'+(y+5)+'" fill="'+(s.done[q.id]?'white':'#193e41')+'" text-anchor="middle" font-size="14">'+(i+1)+'</text></g>';
    });
    h+='</svg>';
    places.forEach((q,i)=>{
      const done=s.done[q.id];
      h+='<article><div><b>'+(done?'✓ ':i+1+' · ')+q.name+'</b><small>'+(done?q.note:q.task)+'</small></div>'+btn(q.id,done?'Volver':'Guiar')+'</article>';
    });
    h+='<article><div><b>Puente del remanso · '+bridge.count+'/3</b><small>Con el pico reforzado, monta tres tramos desde la orilla. En sala, todos pueden ayudar.</small></div>'+btn('bridge','Guiar')+'</article>';
    h+='<article><div><b>Kayak del río</b><small>Giros más ágiles y mayor velocidad en el Lago.</small></div>'+btn('kayak',s.kayak?'Usar bote':'Usar kayak')+'</article>';
    h+='<h3>Equipo para Nevada</h3><p>Usa los materiales de tu cesta aquí. El equipo es permanente. Trae el equipo al Paso de la Aurora tras encontrar las cartas para abrir la ruta.</p>';
    for(const [k,[name,needs,why,where]] of Object.entries(tools)){
      const missing=Object.keys(needs).find(a=>(stock()[a]||0)<needs[a]);
      const station=({madera:'mill',hierro:'mine',cristal:'mine',lana:'ranch'})[missing]||where;
      h+='<article><div><b>'+name+'</b><small>'+why+'</small><small>'+(s.kit[k]?'Preparado':cost(needs))+'</small></div>'+
        (s.kit[k]?'✓':can(needs)?btn(k,'Preparar'):btn('find-'+station,'Buscar'))+'</article>';
    }
    open(h+'</section>');
  }
  function action(k){
    if(k==='bridge'){goal=k;close();return}
    if(k==='kayak'){const f=story();f.kayak=!f.kayak;save();return panel()}
    if(k.startsWith('find-')){goal='';return track(k.slice(5))}
    if(Object.hasOwn(tools,k)){
      const [name,needs]=tools[k],s=story();
      if(s.kit[k]||!can(needs))return;
      for(const [id,n] of Object.entries(needs))stock()[id]-=n;
      s.kit[k]=1;save();tone(616,0,.2,.1,'triangle');return panel();
    }
    if(Object.hasOwn(byId,k)){goal=k;close();toast(byId[k].task,5)}
  }
  function stop(){goal='';active=null;hand.hidden=true}
  hand.onclick=()=>{stop();toast('Ruta desactivada')};
  const glow=new T.PointLight(0xffbf64,1.5,8);scene.add(glow);
  function step(on,canPlay,inBoat,t){
    if(previous!==state()){previous=state();stop()}
    log.visible=on;active=null;hand.hidden=true;boat=inBoat;
    const s=state().farero;
    glow.visible=!!(s?.kit.lamp&&on&&(state().hour<6||state().hour>18||distance(byId.gate)<24));
    if(glow.visible)glow.position.set(pl.x,pl.y+2.25,pl.z);
    if(!on){stop();return}
    bridge.count=shared()??(s?.bridge||0);
    deck.visible=distance(bridge)<82;
    if(deck.visible){
      sections.forEach((m,i)=>m.visible=i<bridge.count);
      if(canPlay&&!boat)for(const b of banks)if(distance(b)<3.25&&bridge.count<3)active=b;
    }
    for(const q of [...places,...checkpoints]){
      const d=distance(q);
      q.g.visible=q.id!=='drift'&&d<(level()>=2?46:82);
      if(!q.g.visible)continue;
      if(!q.ready)art(q);
      if(q.extra)q.extra.visible=!!s?.done[q.id];
      if(q.id==='river')q.g.position.y=still()?0:.1*Math.sin(t*1.4+q.x);
      if(canPlay&&d<(q.wet?4.6:3.4)&&q.id!=='river'&&(!active||distance(active)>d))active=q;
    }
    if(!canPlay)return;
    const i=s?.buoy||0;
    if(boat&&distance(checkpoints[i])<4.1&&(!s?.done.drift||goal==='drift')){
      const f=story();f.buoy=(i+1)%checkpoints.length;
      if(!f.buoy){finish(byId.drift);goal='';save()}
      else{goal='drift';tone(450+i*45,0,.23,.11,'triangle');save()}
    }
    const q=target();
    if(!q)return;
    const d=distance(q),m=cam.matrixWorld.elements,dx=q.x-pl.x,dz=q.z-pl.z;
    hand.hidden=false;
    const label=q.name+' · '+lakeDistance(state(),d);
    if(hand.lastElementChild.textContent!==label)hand.lastElementChild.textContent=label;
    hand.firstElementChild.style.transform='rotate('+Math.atan2(dx*m[0]+dz*m[2],dx*m[2]-dz*m[0])+'rad)';
  }
  function notes(){
    const s=story();
    return [...places].sort((a,b)=>Number(!!s.done[a.id])-Number(!!s.done[b.id])).map(q=>({
      html:'<small>La carta del farero</small><h3>'+q.name+'</h3><p>'+(s.done[q.id]?q.note:q.task+'.')+'</p><b>'+(s.done[q.id]?'Descubierto':lakeDistance(state(),distance(q))+' · '+(q.wet?'En bote o kayak':'A pie'))+'</b>',
      route:q.id,label:s.done[q.id]?'Volver al lugar':'Marcar camino'
    }));
  }
  return {notes,step,panel,action,act,stop};
}
