// Mundo vivo. El calendario es común. Los hallazgos pertenecen a la partida.
const livingCalendar=(()=>{
  const seasons=[
    ['Primavera','Fiesta de los pétalos','flores','#ff99ac','#fff0ac','#fff6ed','hibisco'],
    ['Verano','Desfile de cometas','cometas','#ffab32','#39d4cf','#fcffda','pimiento'],
    ['Otoño','Feria de la cosecha','calabazas','#ef7029','#ffd261','#ffb360','arandano'],
    ['Invierno','Noche de faroles','faroles','#93e6ff','#ffdf79','#cee6ff','rosa']
  ];
  const day=ms=>Math.floor((ms-5*3600000)/86400000);
  const index=d=>((d%4)+4)%4;
  const jobs=[
    ['Doña Elvira',6,'huerto','granja','Jardín de las campanas','Enciende las tres campanas de mi jardín. Las oirás al acercarte.',160],
    ['Pipo',8,'cocina','aserradero','Cometas a la fuga','Encuentra mis tres cometas por el paseo del lago.',110],
    ['Bruno',7,'orilla','ruta de nieve','El círculo de aurora','Despierta los tres cristales de la hondonada nevada.',190],
    ['Meche',9,'mercado','paseo del puerto','El arrecife sumergido','Nada hasta los tres aros de coral y atraviesa su centro bajo el agua.',240]
  ];
  function schedule(hour,start){
    const h=(hour-start+24)%24;
    const progress=h<2?h/2:h<9?1:h<11?(11-h)/2:0;
    return {progress,walking:h<2||(h>=9&&h<11)};
  }
  return {seasons,day,index,jobs,schedule};
})();

function makeLivingWorld({T,scene,P,mk,box,cyl,ball,cone,ground,height,canStand,blocked,
  leafMat,hojaMat,hojas,people,PZ,PX,ip,pl,nad,cam,state,clock,save,toast,tone,still}){
  const {seasons,day,index,jobs,schedule}=livingCalendar;
  const perks=['Las plantas crecen un 25 % más rápido.','Al bucear gastas un 20 % menos de aire.','Cada cosecha de flores o frutos da una unidad extra.','Los peces de Isla Nevada tardan un 20 % menos en picar.'];
  const $=id=>document.getElementById(id);
  const names={lago:'Isla del Lago',hielo:'Isla Nevada',puerto:'Puerto Marea'};
  const owners=jobs.map(([name])=>people.find(p=>p.n===name));
  const stops=new Map(owners.map((p,i)=>[p,jobs[i][1]]));
  const seasonsDay=()=>day(clock());
  const book=()=>state().mundo28??={steps:[0,0,0,0],festival:0,day:-1};
  const world=new T.Group();
  world.name='Mundo vivo';
  scene.add(world);
  const guide=$('wildGuide');
  let tracking=-1,lastSeason=-1,localDay=-1,displayArea='',lastState;
  const all=[],routes=[],flags=[],leaves=[];
  function place(id,area,x,z,y=ground(x,z)){
    const g=new T.Group();
    g.name=id;g.position.set(x,y,z);world.add(g);
    const site={id,area,x,z,y,g};
    all.push(site);
    return site;
  }
  function freeSpot(x,z){
    for(let r=0;r<=10;r++)for(let i=0;i<16;i++){
      const a=i*Math.PI/8,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(canStand(u,v)&&!blocked(u,v)&&!all.some(s=>Math.hypot(s.x-u,s.z-v)<2.7))return [u,v];
    }
    return [x,z];
  }
  function jewel(color,r=.26){
    return new T.Mesh(new T.OctahedronGeometry(r),new T.MeshBasicMaterial({color}));
  }
  function marker(site,color){
    site.spark=jewel(color,.17);
    site.spark.position.y=2.32;
    site.g.add(site.spark);
  }
  function arch(site,ice){
    const pieces=[],wood=ice?'#546ea1':'#824631',gold=ice?'#9df5ff':'#ffce68';
    for(const s of [-1,1]){
      pieces.push(P(cyl(.12,.19,2.7,8),wood,1.5*s,1.1,0),
        P(box(.46,.15,.46),gold,1.5*s,2.38,0),
        P(box(2.12,.2,.58),wood,.91*s,2.94,0,0,0,-s*.35));
      for(let i=0;i<6;i++)pieces.push(P(ice?cone(.4,1+i%3*.6,5):ball(.48,8),
        ice?i%2?'#a5fbff':'#8385d5':i%2?'#f68c9d':'#87b649',s*(1.75+i*.38),.32,Math.sin(i)*.5));
    }
    pieces.push(P(new T.TorusGeometry(.42,.08,7,20),gold,0,2.6,0));
    site.g.add(mk(pieces,0));
    site.heart=jewel(gold,.46);site.heart.position.y=1.4;site.g.add(site.heart);
  }
  function glade(i,area,origin){
    const ice=i===2,site=place('refugio-'+i,area,...freeSpot(...origin));
    arch(site,ice);
    routes[i]=[];
    for(let n=0;n<3;n++){
      const a=n*2*Math.PI/3;
      const q=place('sello-'+i+'-'+n,area,...freeSpot(site.x+Math.cos(a)*4.6,site.z+Math.sin(a)*4.6));
      const parts=[P(cyl(.5,.68,.48,8),'#708084',0,.18,0),P(cyl(.44,.45,.12,8),'#ffd379',0,.46,0)];
      if(ice){
        for(let s=-1;s<=1;s++)parts.push(P(new T.OctahedronGeometry(.49),s?'#6ac7eb':'#b0fff2',s*.4,1,0,0,0,-s*.36,.8,s?1.3:2,.8));
      }else{
        parts.push(P(cyl(.07,.09,1.65),'#724233',-.42,1.13,0),P(box(1.1,.11,.18),'#724233',0,1.94,0),
          P(cyl(.13,.36,.54,12),'#f4ad44',.1,1.45,0),P(ball(.11,8),'#ffda62',.1,1.12,0));
      }
      q.g.add(mk(parts,0));marker(q,ice?'#cfffff':'#ffd45d');routes[i].push(q);
    }
    routes[i].shrine=site;
  }
  const end=owners[0].path.at(-1);
  glade(0,'lago',[end[0]+6,end[1]+4]);
  glade(2,'hielo',ip(2.35,7));
  function kite(color,tail){
    const parts=[P(new T.OctahedronGeometry(.62),color,0,1.85,0,0,0,0,.72,1,.13)];
    for(let i=0;i<6;i++)parts.push(P(box(.15,.15,.04),i%2?tail:color,Math.sin(i)*.12,1.15-i*.16,0,0,0,.7));
    return mk(parts,0);
  }
  routes[1]=[[-5,8],[3,18],[-6,23]].map(([x,z],i)=>{
    const q=place('sello-1-'+i,'lago',...freeSpot(x,PZ+z));
    q.g.add(kite(['#e44c58','#6c68bc','#2cb7b1'][i],'#ffde63'));return q;
  });
  // Aros a distintas profundidades. Los soportes se anclan al lecho marino.
  routes[3]=[[17,-15,2],[24,-24,3.5],[21,-37,5],[-25,-40,3],[-35,-48,4],[-42,-58,5]].map(([u,z,d],i)=>{
    const x=PX+u,depth=Math.min(d,-height(x,z)-1.6);
    const q=place('buceo-'+i,'puerto',x,z,-depth);
    const color=i<3?'#62ffe5':'#ffd35a',parts=[];
    const floor=height(x,z)+depth;
    for(const s of [-1,1]){
      parts.push(P(cyl(.21,.45,Math.abs(floor)+.55,7),'#336779',s*1.56,floor*.5,0));
      for(let n=0;n<5;n++)parts.push(P(cyl(.06,.14,.85+n*.21,6),n%2?'#f66d77':'#fcb276',s*(1.54+n*.28),.18+n*.08,.32*Math.sin(n),0,0,-s*.35));
    }
    q.g.add(mk(parts,0));
    q.halo=new T.Mesh(new T.TorusGeometry(1.48,.1,8,32),new T.MeshBasicMaterial({color}));
    q.g.add(q.halo);
    return q;
  });
  routes[4]=[[-2,11],[-9,17],[5,24],[-1,26]].map(([x,z],i)=>{
    const q=place('fiesta-'+i,'lago',...freeSpot(x,PZ+z));
    flags.push(q);return q;
  });
  const stage=place('escenario','lago',...freeSpot(6,PZ+13));
  const star=place('estrella-fugaz','lago',...freeSpot(-4,PZ+29));
  const gold=new T.MeshBasicMaterial({color:'#fff7aa'});
  const outline=new T.Shape();
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=j%2?.35:.79;
    outline[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  outline.closePath();
  const gem=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.16,bevelThickness:.04,bevelSize:.035,bevelSegments:1}),gold);
  gem.position.y=1.5;star.g.add(gem);
  const trail=[];
  for(let n=0;n<48;n++)trail.push(Math.sin(n*1.91)*(2+n*.13),n*.22,Math.cos(n*1.91)*(2+n*.13));
  const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(trail,3)),new T.PointsMaterial({color:'#fff3b1',size:.105}));
  star.g.add(dust);
  const night=()=>state().hour>=18||state().hour<6;
  const posts=[];
  for(let i=-1;i<=1;i+=2)posts.push(P(cyl(.09,.14,3.65),'#8b5437',2.9*i,1.65,0));
  posts.push(P(box(6.1,.12,.12),'#8b5437',0,3.38,0));
  stage.g.add(mk(posts,0));
  for(let i=-5;i<=5;i++){
    const flag=new T.Mesh(new T.ConeGeometry(.26,.61,4),new T.MeshBasicMaterial());
    flag.rotation.z=Math.PI;flag.position.set(i*.5,3.07,0);
    stage.g.add(flag);leaves.push(flag);
  }
  function seasonArt(s){
    const [, , ,a,b,tint]=seasons[s];
    leafMat.color.set(tint);hojaMat.color.set(tint);
    hojas.forEach((m,i)=>m.material.color.set(i%2?a:b));
    leaves.forEach((m,i)=>m.material.color.set(i%2?a:b));
    flags.forEach(q=>{
      if(q.model){q.g.remove(q.model);q.model.geometry.dispose()}
      const parts=[];
      if(!s){
        for(let j=0;j<6;j++)parts.push(P(ball(.32,8),a,.43*Math.cos(j*Math.PI/3),1.35+.43*Math.sin(j*Math.PI/3),0));
        parts.push(P(ball(.32,8),b,0,1.35,.17),P(cyl(.05,.07,1.3),'#528958',0,.61,0));
      }else if(s===2){
        for(let j=0;j<8;j++)parts.push(P(ball(.42,8),j%2?a:b,.32*Math.cos(j*Math.PI/4),.57,.32*Math.sin(j*Math.PI/4),0,0,0,1,1.4,1));
        parts.push(P(cyl(.1,.14,.52),'#547139',0,1.25,0));
      }else if(s===3){
        parts.push(P(cyl(.41,.41,.96),b,0,1.22,0),P(cone(.62,.5),a,0,1.94,0),P(cyl(.47,.48,.13),a,0,.73,0));
      }
      q.model=s===1?kite(a,b):mk(parts,0);q.g.add(q.model);
    });
  }

  // Cada parada conserva la ruta original. El horario determina su posición.
  const paths=new Map();
  function locate(p,hour){
    if(!stops.has(p))return false;
    if(!paths.has(p)){
      const steps=[0];
      for(let i=1;i<p.path.length;i++){
        const [x,z]=p.path[i-1],[u,v]=p.path[i];
        steps.push(steps[i-1]+Math.hypot(x-u,z-v));
      }
      paths.set(p,steps);
    }
    const steps=paths.get(p),start=stops.get(p),{progress,walking}=schedule(hour,start);
    const length=steps.at(-1),at=progress*length;
    let n=1;
    while(n<steps.length-1&&steps[n]<at)n++;
    const [x,z]=p.path[n-1],[u,v]=p.path[n],f=(at-steps[n-1])/(steps[n]-steps[n-1]||1);
    p.x=x+(u-x)*f;p.z=z+(v-z)*f;
    p.sp=walking?length/44:0;
    p.yaw=Math.atan2(u-x,v-z)+(hour>=start+9?Math.PI:0);
    return true;
  }
  const island=i=>i===2?'hielo':i===3||i===5?'puerto':'lago';
  const distance=q=>Math.hypot(pl.x-q.x,pl.z-q.z);
  const ownersNear=i=>displayArea===island(i)&&distance(owners[i])<3.2&&!nad.on;
  const currentSeason=()=>seasons[index(seasonsDay())];
  function stageOf(i){
    const b=book();
    if(i===6)return +(b.star===seasonsDay());
    if(i===4)return b.day===seasonsDay()?b.festival:0;
    if(i===5)return b.deep||0;
    return b.steps[i];
  }
  function target(i){
    const count=stageOf(i);
    if(i===6)return count?null:star;
    if(i===4)return count<4?flags[count]:null;
    if(i===5)return count<3?routes[3][3+count]:null;
    if(!count||count===4)return owners[i];
    return routes[i][count-1];
  }
  const button=(id,text)=>'<button data-wild="'+id+'">'+text+'</button>';
  const title=i=>i===4?currentSeason()[1]:i===5?'Bóveda de ámbar':i===6?'Estrella fugaz':jobs[i][4];
  function panel(filter=''){
    const s=currentSeason(),season=index(seasonsDay()),hour=state().hour;
    const stamp=Math.floor(hour)+':'+String(Math.floor(hour%1*60)).padStart(2,'0');
    const art=['🌸','☀️','🍂','❄️'][season];
    const count=stageOf(4);
    let html='<section id="wildBook"><section class="season'+season+'"><strong>'+art+' '+s[0]+' · '+stamp+'</strong><h3>'+s[1]+'</h3><p>Recoge cuatro '+s[2]+' en la Isla del Lago. Pasa junto a cada una en el orden de la guía. Premio de 120 monedas y tres semillas.</p>'+
      (count===4?'<b>Fiesta completada</b>':button(4,(count?'Continuar':'Ir a la fiesta')+' · '+count+'/4'))+
      '<b>'+perks[season]+'</b><small>La estación cambia cada medianoche de Panamá. Mañana llega '+seasons[(season+1)%4][0].toLowerCase()+'.</small></section>';
    html+='<article><b>Estrella fugaz · 18:00 a 06:00</b><p>En la noche del juego cae una estrella cerca de la plaza del lago. Recógela una vez al día por 80 monedas.</p>'+(stageOf(6)?'<strong>Estrella recogida</strong>':button(6,night()?'Buscar estrella':'Marcar para esta noche'))+'</article>';
    if(displayArea!=='lago')html='<section id="wildBook">';
    if(filter==='events')return html+'</section>';
    if(filter==='neighbors')html='<section id="wildBook">';
    if(tracking>=0)html+=button('stop','Ocultar guía de '+title(tracking));
    html+='<h3>Encargos de los vecinos</h3><p>Busca a cada vecino para empezar. Puedes volver en cualquier horario para cobrar el premio.</p>';
    jobs.forEach(([name,start,from,to,label,desc,prize],i)=>{
      if(island(i)!==displayArea)return;
      const k=stageOf(i),near=ownersNear(i),progress=schedule(hour,start);
      const where=progress.walking?'en camino':progress.progress?to:from;
      html+='<article><small>'+names[island(i)]+' · '+name+' · '+where+'</small><b>'+label+'</b><p>'+desc+'</p><small>'+start+':00 sale de '+from+' · '+(start+2)+':00 llega a '+to+' · '+(start+9)+':00 regresa</small>';
      if(k===5)html+='<strong>Completado · '+prize+' monedas</strong>';
      else html+=button(i,k===0?(near?'Aceptar encargo':'Buscar a '+name):k===4?(near?'Cobrar '+prize+' monedas':'Volver con '+name):'Continuar · '+(k-1)+'/3');
      html+='</article>';
    });
    if(filter==='neighbors'||displayArea!=='puerto')return html+'</section>';
    html+='<h3>Exploración submarina</h3><p>En Puerto Marea entra al agua desde el muelle. Mantén Bucear para bajar, suelta para subir. Sigue la flecha y ajusta tu profundidad. Puedes tomar aire entre aros.</p>';
    html+=stageOf(3)!==5?'<small>Entrega el encargo de Meche para abrir la Bóveda de ámbar.</small>':stageOf(5)===3?'<strong>Bóveda de ámbar explorada · 350 monedas</strong>':button(5,'Bóveda de ámbar · '+stageOf(5)+'/3');
    return html+'</section>';
  }
  function action(key){
    if(key==='stop'){tracking=-1;guide.hidden=true;return}
    const i=Number(key);
    if(island(i)!==displayArea||!Number.isInteger(i)||i<0||i>6||i===5&&stageOf(3)!==5)return;
    const b=book(),k=stageOf(i);
    if(i<4&&ownersNear(i)){
      if(k===4){
        b.steps[i]=5;
        state().coins+=jobs[i][6];tracking=-1;save();
        tone(880,0,.24,.1,'triangle');
        return toast(jobs[i][0]+' · ¡Gracias! +'+jobs[i][6]+' monedas'+(i===3?' · Bóveda de ámbar abierta':''),5);
      }
      if(!k){b.steps[i]=1;save();toast(jobs[i][5],5)}
    }
    if(!target(i))return;
    tracking=i;
    if(displayArea!==island(i))toast('Viaja a '+names[island(i)]+' desde el mapa.',5);
  }
  function advance(i){
    const b=book(),s=currentSeason();
    let k=stageOf(i),msg='';
    if(i===6){
      b.star=seasonsDay();state().coins+=80;msg='Estrella fugaz · +80 monedas';tracking=-1;
    }else if(i===4){
      b.day=seasonsDay();b.festival=++k;
      msg=s[1]+' · '+k+'/4';
      if(k===4){
        state().coins+=120;
        state().seed[s[5]]=(state().seed[s[5]]||0)+3;
        msg+=' · +120 monedas y 3 semillas';tracking=-1;
      }
    }else if(i===5){
      b.deep=++k;msg='Bóveda de ámbar · '+k+'/3';
      if(k===3){state().coins+=350;msg+=' · +350 monedas';tracking=-1}
    }else{
      b.steps[i]=++k;
      msg=k===4?'¡Listo! Vuelve con '+jobs[i][0]:title(i)+' · '+(k-1)+'/3';
    }
    save();toast(msg,3);tone([440,554,659,880,988][k],0,.28,.12,'triangle');
  }
  function step(area,active,t){
    displayArea=area;
    if(tracking>=0&&island(tracking)!==area)tracking=-1;
    if(lastState!==state()){lastState=state();tracking=-1}
    const d=seasonsDay(),s=index(d);
    if(lastSeason!==s){lastSeason=s;seasonArt(s)}
    if(localDay!==d){
      if(localDay>=0&&tracking===4)tracking=-1;
      localDay=d;
    }
    const q=tracking<0?null:target(tracking);
    for(const site of all){
      const visible=site.area===area&&distance(site)<(area==='puerto'?42:58);
      site.g.visible=visible;
      if(!visible)continue;
      if(site.spark&&!still())site.spark.rotation.y=t*1.8;
      if(site.heart&&!still())site.heart.rotation.y=t*.9;
    }
    star.g.visible=star.g.visible&&night()&&!stageOf(6);
    if(star.g.visible&&!still()){
      dust.rotation.y=t*.24;gem.rotation.y=t;gem.position.y=1.5+.18*Math.sin(t*2);
    }
    if(active&&star.g.visible&&distance(star)<1.8&&!nad.on&&tracking===-1){advance(6);guide.hidden=true;return}
    for(const i of [0,1,2,3,4]){
      const k=stageOf(i),route=routes[i];
      if(route.shrine)route.shrine.heart.visible=k>=4;
      route.forEach((site,n)=>{
        if(!site.g.visible)return;
        const bonus=n>=3&&i===3;
        if(bonus&&k!==5){site.g.visible=false;return}
        const taken=bonus?n-3<stageOf(5):n<(i===4?k:k-1);
        if(i===1||i===4)site.g.visible=!taken;
        if(site.halo)site.halo.material.color.set(taken?'#456b78':q===site?'#fffaa0':bonus?'#ffad43':'#3de7d6');
        if(site.spark)site.spark.material.color.set(taken?'#80edae':q===site?'#ffe063':'#e0faff');
        if(site.model&&!still())site.model.rotation.y=Math.sin(t+n)*.4;
      });
    }
    guide.hidden=!active||!q;
    if(guide.hidden)return;
    const i=tracking,here=area===island(i),dist=distance(q),person=owners[i]===q;
    if(i===6&&!night()){
      guide.firstElementChild.hidden=true;
      guide.lastElementChild.textContent='Estrella fugaz · Vuelve al lago a las 18:00';
      return;
    }
    const dive=!!q.halo;
    if(here&&!person&&(!dive?!nad.on&&dist<1.95:nad.on&&nad.y<-.7&&Math.hypot(dist,nad.y-q.y)<1.48)){
      advance(i);return;
    }
    let text=person?q.n:title(i);
    if(!here)text+=' · Viaja a '+names[island(i)];
    else if(person&&ownersNear(i))text+=' · '+(stageOf(i)?'Cobrar premio':'Aceptar encargo');
    else{
      text+=' · '+(area==='lago'?lakeDistance(state(),dist):Math.ceil(dist)+' m');
      if(dive)text+=nad.on?' · '+(-nad.y).toFixed(1)+' / '+(-q.y).toFixed(1)+' m bajo el agua':' · Entra al agua';
    }
    const arrow=guide.firstElementChild,label=guide.lastElementChild;
    if(label.textContent!==text)label.textContent=text;
    arrow.hidden=!here||dist<1.2;
    const m=cam.matrixWorld.elements,x=q.x-pl.x,z=q.z-pl.z;
    arrow.style.transform='rotate('+Math.atan2(x*m[0]+z*m[2],x*m[2]-z*m[0])+'rad)';
  }
  function quick(person){
    if(person&&owners[tracking]!==person)return false;
    if(tracking>=0&&tracking<4&&target(tracking)===owners[tracking]&&ownersNear(tracking)){
      action(tracking);return true;
    }
    return false;
  }
  function notes(filter){
    const source=document.createElement('div');
    source.innerHTML=panel(filter);
    if(displayArea==='puerto'&&filter==='routes'){
      const b=source.querySelector('[data-wild="5"]');
      return [{html:'<h3>Bóveda de ámbar</h3><p>'+(stageOf(3)!==5?'Entrega el encargo de Meche para abrir la bóveda.':stageOf(5)===3?'Bóveda explorada.':'Entra en el agua y sigue los aros. Sube para recuperar aire.')+'</p>',label:b?.textContent,wild:b?.dataset.wild}]
    }
    return [...source.querySelectorAll('#wildBook > article,#wildBook > section')].map(node=>{
      const b=node.querySelector('button'),label=b?.textContent,wild=b?.dataset.wild;
      b?.remove();
      return {html:node.innerHTML,label,wild};
    });
  }
  return {notes,locate,step,panel,action,quick,season:()=>currentSeason()[0],isSeason:n=>lastSeason===n};
}
