// Nivel 1. El inventario de muebles y la cesta del jardín siguen siendo los originales.
globalThis.lakeGoods={
  fulgor54:['Regalo · Abrigo de luciérnagas',0],
  manzana:['Manzana',9],pera:['Pera',12],huevo:['Huevo',15],leche:['Leche',22],
  lana:['Lana',29],abono:['Abono',12],madera:['Madera',4],hierro:['Hierro',7],
  cristal:['Cristal del Lago',15],tarta:['Tarta de manzana',64],batido:['Batido de pera',62],
  tortilla:['Tortilla campesina',72],ensalada:['Ensalada de la huerta',57],
  zanahoria:['Zanahoria',16,'crop'],tomate:['Tomate',7,'crop'],pimiento:['Pimiento',13,'crop'],fresa:['Fresa',5,'crop'],
  chimenea:['Chimenea',55,'inv'],sillon:['Sillón',30,'inv'],camita:['Cama de mascota',15,'inv'],
  alfombra:['Alfombra ovalada',10,'inv'],cocina:['Cocina',45,'inv'],mesa:['Mesa',15,'inv'],silla:['Silla',6,'inv'],
  banco:['Banco de jardín',32,'inv'],mesita:['Mesita',22,'inv'],escritorio:['Escritorio',56,'inv'],rascador:['Torre de mascotas',49,'inv']
};
function makeLakeWork({get,save,show,close,toast,tone,sites,pl,cam,now,regatta,barter,field,mine,focus,cook,pair,enterCabin}){
  const goods=globalThis.lakeGoods;
  const places={
    orchard:['Huerto','Manzanos y perales','🍐'],ranch:['Granja','Gallinero, establo y corral','🐓'],
    mill:['Aserradero','Cortes de precisión y carpintería','🪵'],mine:['Mina de Bruma','Hierro y cristales','⛏️'],
    kitchen:['Cocina','Recetas del Lago','🥧'],market:['Mercado','Ventas, pedidos y trueques','🧺']
  };
  const producers={
    manzana:['Manzano',30],pera:['Peral',45],huevo:['Gallina',55,50,2,'gallina'],
    leche:['Vaca',110,90,2,'vaca'],lana:['Oveja',90,75,1,'oveja'],abono:['Conejo',40,40,1,'conejo']
  };
  const recipes={
    tarta:{manzana:2,huevo:1},batido:{pera:2,leche:1},tortilla:{huevo:2,leche:1},
    ensalada:{zanahoria:1,tomate:1,manzana:1},
    mesita:{madera:4},banco:{madera:4,hierro:1},escritorio:{madera:6,hierro:2,cristal:1},rascador:{madera:4,lana:1}
  };
  const $=id=>document.getElementById(id);
  const guide=$('lakeGuide');
  let selected='',page='',owner,marker;
  const record=()=>get().lake29??={animals:{},trees:{},stock:{},xp:{},found:{},tasks:{}};
  const bin=k=>goods[k][2]?get()[goods[k][2]]:record().stock;
  const amount=k=>goods[k][2]==='inv'&&get().worlds37?lagoWorlds.transferable(get(),k):bin(k)[k]||0;
  const change=(k,n)=>bin(k)[k]=(bin(k)[k]||0)+n;
  const dist=k=>Math.hypot(pl.x-sites[k].x,pl.z-sites[k].z);
  const owned=k=>record().animals[producers[k][4]];
  const level=k=>Math.min(5,1+Math.floor((record().xp[k]||0)/4));
  const gain=k=>record().xp[k]=(record().xp[k]||0)+1;
  const btn=(id,label,off=false)=>'<button data-lake="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
  const card=(name,text,buttons)=>'<article><div><b>'+name+'</b><small>'+text+'</small></div>'+buttons+'</article>';
  const taskList=()=>[
    ['Descubrir los seis lugares',Object.keys(places).every(k=>record().found[k])],
    ['Cosechar fruta y cuidar animales',!!record().xp.orchard&&!!record().xp.ranch],
    ['Extraer mineral y cortar madera',!!record().xp.mine&&!!record().tasks.cut],
    ['Cocinar y fabricar un mueble',!!record().xp.kitchen&&!!record().tasks.furniture],
    ['Vender en el mercado',!!record().xp.market],
    ['Completar la regata de Chelo',get().mini.regata?.best!=null]
  ];
  function menu(){
    const f=record(),tasks=taskList(),n=tasks.filter(t=>t[1]).length;
    let h='<section class="lakeHero"><small>ISLA DEL LAGO · NIVEL 1</small><h3>Los oficios del Lago</h3><progress value="'+n+'" max="6"></progress><small>'+n+' de 6 metas · '+get().coins+' monedas</small></section>'+
      '<button data-route="diary">La carta del farero · Explorar y preparar equipo</button>'+commissions()+'<p>Elige un destino y sigue la flecha a pie.</p><div class="trails">';
    for(const k of ['orchard','ranch','market','kitchen','mill','mine']){
      const [name,,icon]=places[k];
      h+=btn('track-'+k,'<span>'+icon+'</span>'+name+'<small>'+lakeDistance(get(),dist(k))+(f.found[k]?' · Nv. '+level(k):'')+'</small>');
    }
    h+='</div>';
    h+=card('⛵ Regata de Chelo',get().mini.regata?.best!=null?'Récord personal de '+get().mini.regata.best.toFixed(1)+' s':'Supera las boyas en orden',btn('race','Jugar'));
    h+='<h3>Distintivo de artesano</h3>'+tasks.map(([text,done])=>'<div>'+(done?'✓ ':'○ ')+text+'</div>').join('')+
      btn('prize',f.prize?'Distintivo conseguido':'Recibir distintivo y 300 monedas',n<6||f.prize);
    return h;
  }
  const uses={
    manzana:'2 + 1 huevo → tarta',pera:'2 + 1 leche → batido',huevo:'Tarta o tortilla en la cocina',
    leche:'Batido o tortilla en la cocina',lana:'Torre de mascotas en el aserradero',abono:'Acelera un árbol regado',
    hierro:'Banco o escritorio en el aserradero',cristal:'Escritorio para tu casa',madera:'4 → mesita para tu casa'
  };
  function hint(id){return uses[id]+' · Venta '+price(id)+' 🪙'}
  const jobs={
    tarta:['La merienda de Inés',135,'Lleva una tarta al mercado'],
    mesita:['El rincón de Chelo',55,'Entrega una mesita en el mercado'],
    escritorio:['El taller de Roque',145,'Muestra tu escritorio en el mercado y consérvalo']
  };
  function next(id){
    if(amount(id))return ['market',jobs[id][2]];
    const missing=Object.entries(recipes[id]).filter(([k,n])=>amount(k)<n);
    if(!missing.length)return [id==='tarta'?'kitchen':'mill',(id==='tarta'?'Cocina la tarta':'Fabrica '+goods[id][0].toLowerCase())];
    const tree=record().trees.manzana;
    if(id==='tarta'&&tree?.stage==='growing'&&missing.some(([k])=>k==='huevo'))return ['ranch','Recoge un huevo de la gallina'];
    const [k,n]=missing[0];
    return [{manzana:'orchard',huevo:'ranch',madera:'mill',hierro:'mine',cristal:'mine'}[k],
      goods[k][0]+' '+amount(k)+'/'+n+' · '+({manzana:'Cuida el manzano',huevo:'Busca la gallina',madera:'Corta sobre el dorado',hierro:'Pica una veta',cristal:'Cruza el puente'})[k]];
  }
  function commissions(atMarket=false){
    const f=record();
    return Object.entries(jobs).filter(([id])=>!f.tasks[id]).map(([id,[title,coins,goal]])=>{
      const [k,step]=next(id);
      return card(title+' · '+coins+' 🪙',(amount(id)?'':goal+'. ')+step,
        atMarket&&amount(id)?btn('deliver-'+id,id==='escritorio'?'Mostrar':'Entregar'):btn('track-'+k,places[k][0]));
    }).join('');
  }
  function notes(){
    const pages=Object.entries(jobs).filter(([id])=>!record().tasks[id]).map(([id,[title,coins,what]])=>{
      const [k,nextStep]=next(id);
      const needs=Object.entries(recipes[id]).map(([a,n])=>goods[a][0]+' '+amount(a)+'/'+n).join(' · ');
      return {html:'<h3>'+title+'</h3><p>'+what+'.</p><small>'+needs+'</small><p>'+nextStep+'</p><b>Premio · '+coins+' monedas</b>',label:'Marcar · '+places[k][0],place:k};
    });
    return pages.concat(Object.entries(places).map(([place,[name,tip]])=>({
      html:'<h3>'+name+'</h3><p>'+tip+'</p><p>'+({
        orchard:'Llena la regadera en el barril. Mientras crece la fruta, prueba a pescar o a cuidar los animales.',
        ranch:'Acércate a cada animal para recoger huevos, leche, abono o lana. La lana te servirá para el abrigo.',
        kitchen:'Trae tus ingredientes para cocinar. También puedes invitar a una amiga y servir sopa juntas.',
        mine:'Sigue los rieles y busca una veta turquesa en cada ramal. Al romper ambas aparecerá el puente.',
        mill:'Corta sobre la franja dorada. Con cuatro maderas podrás fabricar una mesita.',
        market:'Trae cosechas y muebles, cobra encargos y haz trueques con tus amigos.'
      })[place]+'</p>',label:'Marcar camino',place
    })));
  }
  function grow(){
    for(const tree of Object.values(record().trees)){
      if(tree.stage==='growing'){
        tree.work++;
        if(tree.work>=2)tree.stage='ripe';
      }
    }
  }
  const livestock=['leche','huevo','abono','lana'];
  function ranch(){
    const {x=0}=field.activity('ranch');
    const id=livestock[x<-1.27?0:x<.01?1:x<1.27?2:3];
    const [name,cost,secs,qty,animal]=producers[id],p=owned(id);
    const info={l:'Corral',f:()=>enter('ranch')};
    if(!p)return [{l:'Adoptar '+name.toLowerCase()+' · '+cost,f:()=>{
      if(get().coins<cost)return toast('Necesitas '+cost+' monedas');
      if(owned(id))return;
      get().coins-=cost;record().animals[animal]={at:now()+secs*1000};grow();save();
      focus?.('ranch');toast(name+' · '+hint(id));
    }},info];
    if(p.at>now())return [{l:'Cuidar '+name.toLowerCase(),f:()=>{
      if(p.cared)return toast(name+' ya recibió cuidados · '+hint(id));
      p.cared=true;p.at=Math.max(now(),p.at-secs*600);field.animate(animal);grow();save();
      toast('¡Gracias! · '+hint(id));
    }},info];
    return [{l:'Recoger '+goods[id][0].toLowerCase(),f:()=>{
      if(p.at>now())return;
      const n=qty+(level('ranch')>=3?1:0);
      change(id,n);p.at=now()+secs*1000;p.cared=false;gain('ranch');grow();save();
      field.animate(animal);toast(goods[id][0]+' +'+n+' · '+hint(id));
    }},info];
  }
  function farmRows(){
    return '<p>Camina frente al corral. De izquierda a derecha encontrarás estos cuatro espacios. Cuida al animal para adelantar su producción.</p>'+
      livestock.map(id=>card(producers[id][0]+' · '+goods[id][0],hint(id),
        '<b>'+(!owned(id)?producers[id][1]+' 🪙':owned(id).at<=now()?'Listo':'En el corral')+'</b>')).join('');
  }
  function craftRows(k){
    let h=k==='mill'?'<p>Los muebles quedan guardados. Entra a tu casa y pulsa Decorar para colocarlos.</p>':'<p>Usa tus propias cosechas y los productos del corral. Vende o intercambia los platos preparados.</p>';
    for(const [id,needs] of Object.entries(recipes)){
      if((k==='mill')!==(goods[id][2]==='inv'))continue;
      const list=Object.entries(needs);
      h+=card(goods[id][0],list.map(([a,n])=>goods[a][0]+' '+amount(a)+'/'+n).join(' · '),
        btn('craft-'+id,k==='mill'?'Fabricar':'Cocinar',list.some(([a,n])=>amount(a)<n)));
    }
    return h;
  }
  function market(){
    const day=Math.floor((now()-18000000)/86400000),k=['batido','tarta','tortilla','ensalada'][day%4];
    let h=commissions(true)+card('Pedido del día',goods[k][0]+' · 110 monedas',btn('order-'+k,record().order===day?'Entregado':'Entregar',!amount(k)||record().order===day));
    h+=btn('trade','Intercambiar con amigos')+'<h3>Tu puesto</h3><p>Vendes una unidad por toque. Los muebles en uso en otras casas se reservan. Las ventas incluyen una bonificación por nivel de mercado.</p>';
    for(const [id,[name]] of Object.entries(goods))if(id!=='fulgor54'&&amount(id)>0)h+=card(name,'Disponibles · '+amount(id),btn('sell-'+id,'Vender · '+price(id)));
    if(!Object.keys(goods).some(amount))h+='<small>Aún no hay productos. Consigue madera o minerales gratis en los minijuegos.</small>';
    return h;
  }
  const price=k=>Math.floor(goods[k][1]*(1+.05*(level('market')-1)));
  function render(k='',message=''){
    page=k;
    const heading=k?places[k][0]:'Nivel 1 · Lago';
    let html=k?'<div class="lakeTop">'+btn('home','‹ Lago')+'<b>Nivel '+level(k)+' · '+get().coins+' monedas</b></div><small>'+(level(k)===5?'Nivel máximo':(4-(record().xp[k]||0)%4)+' acciones para subir de nivel')+'</small>':'';
    if(message)html+='<p role="status">'+message+'</p>';
    if(!k)html+=menu();
    if(k==='ranch')html+=farmRows();
    if(k==='kitchen')html+=btn('soup','Preparar sopa en pareja · 40 monedas');
    if(k==='mill'||k==='kitchen')html+=craftRows(k);
    if(k==='market')html+=market();
    show(heading,'<section id="lakeWork">'+html+'</section>');
  }
  let near='',lastCut=-10,cuts=0;
  function harvest(){
    const {id,water,fruit}=field.activity('orchard'),f=record(),p=f.trees[id],s=get();
    const [name,cost]=producers[id];
    function act(l,fn){return {l,f:()=>{if(!water)focus?.("orchard");fn();save();tone(560,0,.14,.09,'triangle')}}}
    if(water)return act(f.full?'Regadera llena · Volver al árbol':'Llenar regadera',()=>{f.full=true;toast('Lleva el agua al árbol')});
    if(!p)return act('Plantar '+name.toLowerCase()+' · '+cost,()=>{
      if(s.coins<cost)return toast('Necesitas '+cost+' monedas');
      s.coins-=cost;f.trees[id]={stage:'young'};toast('Busca el barril de agua frente a los árboles');
    });
    if(p.stage==='growing'){
      if(!p.fed&&amount('abono')&&p.work===0)return act('Abonar · 1 abono',()=>{
        change('abono',-1);p.work=1;p.fed=true;toast('Falta una actividad · Pesca o cuida un animal');
      });
      return {l:'Creciendo · '+p.work+'/2',f:()=>toast('Pesca, corta madera o cuida la granja. También crece en 3 min.')};
    }
    if(['young','dry'].includes(p.stage)){
      if(!f.full)return {l:'Agua en el barril',f:()=>toast('Camina al barril azul frente al huerto')};
      return act('Regar '+name.toLowerCase(),()=>{Object.assign(p,{stage:'growing',work:0,fed:false,at:now()+180000});f.full=false;field.animate('water'+id);toast('Completa 2 actividades o vuelve en 3 min · Pesca o cuida la granja')});
    }
    if(p.stage!=='fallen')return act('Sacudir '+name.toLowerCase(),()=>{
      p.stage='fallen';p.mask=0;field.animate(id);toast('Acércate a cada fruta para recogerla');
    });
    if(fruit<0||p.mask&(1<<fruit))return {l:'Busca la fruta',f:()=>toast('Camina hacia la fruta caída')};
    return act('Recoger '+id,()=>{
      if(p.mask&(1<<fruit))return;
      p.mask|=1<<fruit;change(id,1);
      if(p.mask===7){p.stage='dry';gain('orchard');if(level('orchard')>=3)change(id,1)}
      toast(goods[id][0]+' · '+amount(id)+' · '+hint(id));
    });
  }
  function actions(){
    if(!near)return null;
    const key=near;
    if(key==='cabin')return [{l:'Entrar a la cabaña',f:enterCabin},null];
    const open={l:places[key][0],f:()=>enter(key)};
    if(key==='ranch')return ranch();
    if(key==='mine')open.l='Entrar a la mina';
    if(key==='orchard')return [harvest(),null];
    if(key==='mill')return [{l:'Cortar en dorado · '+cuts+'/3',f:()=>{
      if(now()-lastCut<280)return;
      focus?.('mill');
      lastCut=now();
      if(!field.activity('mill').hit){tone(130,0,.1,.09,'triangle');return toast('Alinea la sierra con la franja dorada')}
      tone(420,0,.16,.09,'triangle');
      if(++cuts===3){
        cuts=0;const n=4+Math.floor(level('mill')/2);change('madera',n);record().tasks.cut=true;
        gain('mill');grow();save();toast('Madera +'+n+' · '+hint('madera'));
      }
    }},{l:'Fabricar',f:open.f}];
    return [open,null];
  }
  function reward(id){
    const n=id==='hierro'?2+Math.floor(level('mine')/2):1;
    change(id,n);gain('mine');grow();save();toast(goods[id][0]+' +'+n+' · '+hint(id));
  }
  function action(raw){
    const [op,id]=raw.split('-'),s=get(),f=record();
    if(op==='home')return render();
    if(op==='track'&&(id==='cabin'||Object.hasOwn(places,id))){selected=id;close();return}
    if(op==='race'){close();return regatta()}
    if(op==='soup'&&page==='kitchen'){close();return pair()}
    if(op==='trade'){close();return barter()}
    if(op==='prize'&&!f.prize&&taskList().every(q=>q[1])){
      f.prize=true;s.coins+=300;save();return render('','¡Artesano del Lago! +300 monedas');
    }
    if(!page||!f.found[page])return;
    if(!Object.hasOwn(goods,id))return;
    let message='';
    if(op==='deliver'&&page==='market'&&Object.hasOwn(jobs,id)&&!f.tasks[id]&&amount(id)){
      if(id!=='escritorio')change(id,-1);
      f.tasks[id]=true;s.coins+=jobs[id][1];gain('market');
      message=jobs[id][0]+' · +'+jobs[id][1]+' monedas'+(id==='escritorio'?' · Conservas tu escritorio':'');
    }else if(op==='craft'&&recipes[id]&&page===(goods[id][2]==='inv'?'mill':'kitchen')){
      const needs=Object.entries(recipes[id]);
      if(needs.some(([a,n])=>amount(a)<n))return;
      if(page==='kitchen'&&cook){
        close();
        const owner=get();
        return cook(goods[id][0],needs.flatMap(([a,n])=>Array(n).fill(goods[a][0])),()=>{
          if(owner!==get()||needs.some(([a,n])=>amount(a)<n))return toast('Revisa tus ingredientes');
          for(const [a,n] of needs)change(a,-n);
          change(id,1);gain('kitchen');grow();save();
          toast(goods[id][0]+' · '+(id==='tarta'&&!f.tasks.tarta?'Inés te ofrece 135 monedas en el mercado':'Vende en el mercado por '+price(id)+' monedas'));
        });
      }
      for(const [a,n] of needs)change(a,-n);
      change(id,1);gain(page);grow();
      if(page==='mill')f.tasks.furniture=true;
      message=goods[id][0]+' · '+(jobs[id]&&!f.tasks[id]?jobs[id][2]+' · '+jobs[id][1]+' monedas':page==='mill'?'Guardado para decorar':'Vende en el mercado por '+price(id)+' monedas');
    }else if(page==='market'&&amount(id)>0&&(op==='sell'||op==='order')){
      const day=Math.floor((now()-18000000)/86400000);
      if(op==='order'){
        if(f.order===day||id!==['batido','tarta','tortilla','ensalada'][day%4])return;
        f.order=day;
      }
      const coins=op==='order'?110:price(id);
      change(id,-1);s.coins+=coins;gain(page);message=goods[id][0]+' · +'+coins+' monedas';
    }else return;
    save();render(page,message);
  }
  function enter(k){
    if(!sites[k]||dist(k)>3.6)return;
    selected='';guide.hidden=true;
    if(!record().found[k]){record().found[k]=true;save();tone(740,0,.2,.12,'triangle')}
    if(k==='cabin')return enterCabin();
    if(k==='mine')return mine.enter(reward);
    if(k==='orchard')return harvest().f();
    render(k);
  }
  function step(active,panel,t){
    if(owner!==get()){owner=get();selected=''}
    if(active&&get().lake29)for(const tree of Object.values(record().trees)){
      if(tree.stage==='growing'&&tree.at<=now()){tree.stage='ripe';save()}
    }
    near='';
    if(!active){guide.hidden=true;return}
    if(selected==='plaza'&&marker){
      const dx=marker.x-pl.x,dz=marker.z-pl.z,d=Math.hypot(dx,dz),m=cam.matrixWorld.elements;
      guide.hidden=d<2.4;guide.dataset.place='plaza';
      if(guide.hidden){selected='';return}
      const label=marker.title+' · '+lakeDistance(get(),d);
      if(guide.lastElementChild.textContent!==label)guide.lastElementChild.textContent=label;
      guide.firstElementChild.hidden=false;
      guide.firstElementChild.style.transform='rotate('+Math.atan2(dx*m[0]+dz*m[2],dx*m[2]-dz*m[0])+'rad)';
      return;
    }
    let k=selected||(sites.cabin&&dist('cabin')<3.25?'cabin':Object.keys(places).find(id=>dist(id)<3.6));
    if(k&&dist(k)<3.6){
      near=k;selected='';guide.hidden=true;
      if(k!=='cabin'&&!record().found[k]){record().found[k]=true;save();tone(740,0,.2,.12,'triangle')}
      return;
    }
    guide.hidden=!k;
    if(!k)return;
    guide.dataset.place=k;
    const d=dist(k),q=sites[k],m=cam.matrixWorld.elements,dx=q.x-pl.x,dz=q.z-pl.z;
    const label=(k==='cabin'?'Cabaña guía':places[k][0])+(d<=3.6?' · Entrar':' · '+lakeDistance(get(),d));
    if(guide.lastElementChild.textContent!==label)guide.lastElementChild.textContent=label;
    guide.firstElementChild.hidden=d<=3.6;
    guide.firstElementChild.style.transform='rotate('+Math.atan2(dx*m[0]+dz*m[2],dx*m[2]-dz*m[0])+'rad)';
  }
  guide.onclick=()=>{if(!guide.hidden){const k=guide.dataset.place;if(k!=='plaza'&&dist(k)<=3.6)enter(k);else{selected='';toast('Ruta desactivada')}}};
  return {notes,step,render,action,actions,grow,mark:(title,pos)=>{marker={title,...pos};selected='plaza'},
    clearMark:()=>{if(selected==='plaza'){selected='';guide.hidden=true}},stop:()=>{near=selected='';guide.hidden=true},
    catalog:()=>Object.keys(goods).map(k=>['goods',k,1]),
    amount,inventory:()=>Object.keys(goods).filter(k=>amount(k)>0).map(k=>['goods',k,1]),change};
}
