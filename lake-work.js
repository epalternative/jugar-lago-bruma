// Nivel 1. El inventario de muebles y la cesta del jardín siguen siendo los originales.
globalThis.lakeGoods={
  manzana:['Manzana',9],pera:['Pera',12],huevo:['Huevo',15],leche:['Leche',22],
  lana:['Lana',29],abono:['Abono',12],madera:['Madera',4],hierro:['Hierro',7],
  cristal:['Cristal del Lago',15],tarta:['Tarta de manzana',64],batido:['Batido de pera',62],
  tortilla:['Tortilla campesina',72],ensalada:['Ensalada de la huerta',57],
  zanahoria:['Zanahoria',16,'crop'],tomate:['Tomate',7,'crop'],pimiento:['Pimiento',13,'crop'],fresa:['Fresa',5,'crop'],
  banco:['Banco de jardín',32,'inv'],mesita:['Mesita',22,'inv'],escritorio:['Escritorio',56,'inv'],rascador:['Torre de mascotas',49,'inv']
};
function makeLakeWork({get,save,show,close,toast,tone,sites,pl,cam,now,regatta,barter}){
  const goods=globalThis.lakeGoods;
  const places={
    orchard:['Huerto','Manzanos y perales','🍐'],ranch:['Granja','Gallinero, establo y corral','🐓'],
    mill:['Aserradero','Cortes de precisión y carpintería','🪵'],mine:['Mina de Bruma','Hierro y cristales','⛏️'],
    kitchen:['Cocina','Recetas del Lago','🥧'],market:['Mercado','Ventas, pedidos y trueques','🧺']
  };
  const producers={
    manzana:['Manzano',30,45,3],pera:['Peral',45,60,3],huevo:['Gallina',55,50,2,'gallina'],
    leche:['Vaca',110,90,2,'vaca'],lana:['Oveja',90,75,1,'oveja'],abono:['Conejo',40,40,1,'conejo']
  };
  const recipes={
    tarta:{manzana:2,huevo:1},batido:{pera:2,leche:1},tortilla:{huevo:2,leche:1},
    ensalada:{zanahoria:1,tomate:1,manzana:1},
    mesita:{madera:4},banco:{madera:4,hierro:1},escritorio:{madera:6,hierro:2,cristal:1},rascador:{madera:4,lana:1}
  };
  const $=id=>document.getElementById(id);
  const guide=$('lakeGuide');
  let selected='',page='',game=null,owner,lastTick=0;
  const record=()=>get().lake29??={animals:{},trees:{},stock:{},xp:{},found:{},tasks:{}};
  const bin=k=>goods[k][2]?get()[goods[k][2]]:record().stock;
  const amount=k=>bin(k)[k]||0;
  const change=(k,n)=>bin(k)[k]=amount(k)+n;
  const dist=k=>Math.hypot(pl.x-sites[k].x,pl.z-sites[k].z);
  const owned=k=>producers[k][4]?record().animals[producers[k][4]]:record().trees[k];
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
      '<p>Sigue la flecha a pie. Al llegar, toca el aviso para entrar. Cada lugar descubierto queda disponible desde aquí mientras estés en el Lago.</p>';
    for(const [k,[name,tip,icon]] of Object.entries(places)){
      const found=f.found[k];
      h+=card(icon+' '+name,tip+(found?' · Nivel '+level(k):' · '+Math.ceil(dist(k))+' m'),
        (found?btn('go-'+k,'Abrir'):'')+btn('track-'+k,found?'Ver ruta':'Buscar'));
    }
    h+=card('⛵ Regata de Chelo',get().mini.regata?.best!=null?'Récord personal de '+get().mini.regata.best.toFixed(1)+' s':'Supera las boyas en orden',btn('race','Jugar'));
    h+='<h3>Distintivo de artesano</h3>'+tasks.map(([text,done])=>'<div>'+(done?'✓ ':'○ ')+text+'</div>').join('')+
      btn('prize',f.prize?'Distintivo conseguido':'Recibir distintivo y 300 monedas',n<6||f.prize);
    return h;
  }
  function farmRows(k){
    let h='<p>Recoge la producción para iniciar otra tanda. Puedes salir durante la espera. Desde el nivel 3 recibes una unidad adicional.</p>';
    for(const [id,[name,cost,sec,yieldCount,animal]] of Object.entries(producers)){
      if(!!animal!==(k==='ranch'))continue;
      const p=owned(id),ready=p&&p.at<=now();
      h+=card(name,(yieldCount+(level(k)>=3?1:0))+' × '+goods[id][0]+' cada '+sec+' s · Tienes '+amount(id),
        !p?btn('buy-'+id,(animal?'Adoptar':'Plantar')+' · '+cost,get().coins<cost):
        '<button data-lake="collect-'+id+'" data-ready="'+p.at+'" '+(ready?'':'disabled')+'>'+(ready?'Recoger':'En espera')+'</button>');
      if(!animal&&p&&!ready&&amount('abono'))h+=btn('feed-'+id,'Usar 1 abono para cosechar ahora');
    }
    return h;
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
    let h=card('Pedido del día',goods[k][0]+' · 110 monedas',btn('order-'+k,record().order===day?'Entregado':'Entregar',!amount(k)||record().order===day));
    h+=btn('trade','Intercambiar con amigos')+'<h3>Tu puesto</h3><p>Vendes una unidad por toque. Las ventas incluyen una bonificación por nivel de mercado.</p>';
    for(const [id,[name]] of Object.entries(goods))if(amount(id)>0)h+=card(name,'Disponibles · '+amount(id),btn('sell-'+id,'Vender · '+price(id)));
    if(!Object.keys(goods).some(amount))h+='<small>Aún no hay productos. Consigue madera o minerales gratis en los minijuegos.</small>';
    return h;
  }
  const price=k=>Math.floor(goods[k][1]*(1+.05*(level('market')-1)));
  function render(k='',message=''){
    page=k;game=null;
    const heading=k?places[k][0]:'Nivel 1 · Lago';
    let html=k?'<div class="lakeTop">'+btn('home','‹ Lago')+'<b>Nivel '+level(k)+' · '+get().coins+' monedas</b></div><small>'+(level(k)===5?'Nivel máximo':(4-(record().xp[k]||0)%4)+' acciones para subir de nivel')+'</small>':'';
    if(message)html+='<p role="status">'+message+'</p>';
    if(!k)html+=menu();
    if(k==='orchard'||k==='ranch')html+=farmRows(k);
    if(k==='mill'||k==='mine'){
      const mine=k==='mine',best=record().best?.[k];
      html+=card(mine?'Veta luminosa':'Corte a medida',mine?'Sigue la secuencia de gemas.':'Elige dos tablas que sumen la medida del pedido.',btn('play','Jugar gratis'));
      html+='<p>'+(best?'Mejor tiempo · '+(best/1000).toFixed(1)+' s. ':'')+'Madera '+amount('madera')+' · Hierro '+amount('hierro')+' · Cristal '+amount('cristal')+'</p>';
    }
    if(k==='mill'||k==='kitchen')html+=craftRows(k);
    if(k==='market')html+=market();
    show(heading,'<section id="lakeWork">'+html+'</section>');updateTime();
  }
  function updateTime(){
    for(const button of document.querySelectorAll('#lakeWork [data-ready]')){
      const secs=Math.ceil((+button.dataset.ready-now())/1000);
      button.disabled=secs>0;button.textContent=secs>0?secs+' s':'Recoger';
    }
  }
  function play(){
    const mine=page==='mine',rand=n=>Math.floor(Math.random()*n);
    const a=1+rand(4),b=5+rand(4);
    game={start:performance.now(),moves:[],goal:mine?Array.from({length:5},()=>rand(4)):a+b};
    drawGame();
  }
  function drawGame(message=''){
    const mine=page==='mine',options=mine?['🔴 Rubí','🔷 Zafiro','🟩 Jade','⭐ Oro']:[1,2,3,4,5,6,7,8].map(n=>n+' m');
    const goal=mine?game.goal.map((n,i)=>i<game.moves.length?'✓':options[n].split(' ')[0]).join(' '):game.goal+' metros';
    const prompt=mine?'Extrae las cinco gemas de izquierda a derecha.':'Elige dos tablas distintas. Suma exacta de '+game.goal+' m.';
    $('lakeWork').innerHTML=btn('go-'+page,'‹ Salir del reto')+'<h3>'+prompt+'</h3><div class="lakeTarget">'+goal+'</div><p role="status">'+(message||(!mine&&game.moves.length?'Primera tabla · '+(game.moves[0]+1)+' m':'Sin límite de tiempo'))+'</p><div class="lakePuzzle">'+options.map((name,i)=>btn('hit-'+i,name,!mine&&game.moves.includes(i))).join('')+'</div>';
  }
  function hit(n){
    const mine=page==='mine';
    if(!game||!Number.isInteger(n)||n<0||n>=(mine?4:8))return;
    if(!mine&&game.moves.includes(n))return;
    if(mine?n!==game.goal[game.moves.length]:game.moves.length&&n+game.moves[0]+2!==game.goal){
      game.moves=[];drawGame('Prueba otra vez desde el inicio');return;
    }
    game.moves.push(n);tone(370+n*60,0,.08,.08,'triangle');
    if(game.moves.length<(mine?5:2))return drawGame();
    const f=record(),best=f.best??={},elapsed=Math.max(1,Math.round(performance.now()-game.start));
    best[page]=Math.min(best[page]||Infinity,elapsed);
    const qty=(mine?2:4)+Math.floor(level(page)/2);
    if(mine){change('hierro',qty);change('cristal',1)}
    else {change('madera',qty);f.tasks.cut=true}
    gain(page);save();render(page,mine?'Recibiste '+qty+' de hierro y 1 cristal':'Recibiste '+qty+' de madera');
  }

  function action(raw){
    const [op,id]=raw.split('-'),s=get(),f=record();
    if(op==='home')return render();
    if(op==='track'&&Object.hasOwn(places,id)){selected=id;close();return}
    if(op==='go'&&f.found[id]&&Object.hasOwn(places,id))return render(id);
    if(op==='race'){close();return regatta()}
    if(op==='trade'){close();return barter()}
    if(op==='prize'&&!f.prize&&taskList().every(q=>q[1])){
      f.prize=true;s.coins+=300;save();return render('','¡Artesano del Lago! +300 monedas');
    }
    if(!page||!f.found[page])return;
    if(op==='play'&&['mine','mill'].includes(page))return play();
    if(op==='hit')return hit(+id);
    if(!Object.hasOwn(goods,id))return;
    let message='';
    if(['orchard','ranch'].includes(page)&&Object.hasOwn(producers,id)){
      const [name,cost,secs,qty,animal]=producers[id],p=owned(id);
      if((page==='ranch')!==!!animal)return;
      if(op==='buy'&&!p&&s.coins>=cost){
        s.coins-=cost;(animal?f.animals:f.trees)[animal||id]={at:now()+secs*1000};
        message=name+' en tu '+places[page][0].toLowerCase();
      }else if(op==='feed'&&!animal&&p&&p.at>now()&&amount('abono')){
        change('abono',-1);p.at=now();message='¡Ya puedes cosechar!';
      }else if(op==='collect'&&p&&now()>=p.at){
        const count=qty+(level(page)>=3?1:0);
        change(id,count);p.at=now()+secs*1000;gain(page);
        message='Recogiste '+count+' × '+goods[id][0];
      }else return;
    }else if(op==='craft'&&recipes[id]&&page===(goods[id][2]==='inv'?'mill':'kitchen')){
      const needs=Object.entries(recipes[id]);
      if(needs.some(([a,n])=>amount(a)<n))return;
      for(const [a,n] of needs)change(a,-n);
      change(id,1);gain(page);
      if(page==='mill')f.tasks.furniture=true;
      message=goods[id][0]+' · '+(page==='mill'?'Guardado para decorar':'Listo para el mercado');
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
    render(k);
  }
  function step(active,panel,t){
    if(owner!==get()){owner=get();selected=''}
    if(panel&&t-lastTick>.3){lastTick=t;updateTime()}
    if(!active){guide.hidden=true;return}
    let k=selected||Object.keys(places).find(id=>dist(id)<3.6);
    guide.hidden=!k;
    if(!k)return;
    guide.dataset.place=k;
    const d=dist(k),q=sites[k],m=cam.matrixWorld.elements,dx=q.x-pl.x,dz=q.z-pl.z;
    const label=places[k][0]+(d<=3.6?' · Entrar':' · '+Math.ceil(d)+' m');
    if(guide.lastElementChild.textContent!==label)guide.lastElementChild.textContent=label;
    guide.firstElementChild.hidden=d<=3.6;
    guide.firstElementChild.style.transform='rotate('+Math.atan2(dx*m[0]+dz*m[2],dx*m[2]-dz*m[0])+'rad)';
  }
  guide.onclick=()=>{if(!guide.hidden){const k=guide.dataset.place;if(dist(k)<=3.6)enter(k);else{selected='';toast('Ruta desactivada')}}};
  return {step,render,action,stop:()=>{selected='';guide.hidden=true},
    catalog:()=>Object.keys(goods).map(k=>['goods',k,1]),
    inventory:()=>Object.keys(goods).filter(k=>amount(k)>0).map(k=>['goods',k,1]),change};
}
