// Las cinco terrazas comparten geometrías y un lote por forma y material.
function makeEchoIsland({T,scene,pl,still,snap,toast,now,post,PZ,IX,PX,FZ,PTZ,MZ,award}){
  const groups={},moving={},mats=new Map(),batches=new Map(),pi=Math.PI;
  const geo={box:new T.BoxGeometry(),orb:new T.SphereGeometry(.5,10,7),rock:new T.DodecahedronGeometry(.5),
    gem:new T.OctahedronGeometry(.5),disc:new T.CylinderGeometry(.5,.5,1,36),
    cone:new T.ConeGeometry(.5,1,8),ring:new T.TorusGeometry(.46,.04,6,32)};
  const gold=0xffc34d,mint=0x57ffe3,wood=0x935233,ink=0x31435a,stone=0x556783;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  for(const a of ['ecos','lago','hielo','puerto','pirata','feria','mar']){
    groups[a]=group(scene);groups[a].visible=false;
    moving[a]=[];
  }
  const land=groups.ecos;
  land.position.x=1100;
  function shape(parent,k,c,x,y,z,w,h=w,d=w,r=0){
    if(!mats.has(c))mats.set(c,[mint,gold,0xfff7b4].includes(c)?
      new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
    const mesh=new T.Mesh(geo[k],mats.get(c));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.z=r;
    if(parent===land){
      const key=k+c;
      if(!batches.has(key))batches.set(key,[]);
      mesh.updateMatrix();batches.get(key).push(mesh);
    }else parent.add(mesh);
    return mesh;
  }
  const build=(...args)=>shape(land,...args);
  build('disc',0x258fa5,0,-.25,-28,680,.5);
  for(let j=0;j<5;j++){
    const z=28-28*j;
    build('disc',0xe8b67c,0,.52,z,25.6,1.15);
    build('disc',[0x74bd78,0x369378,stone,0xb98960,0x537d88][j],0,1.24,z,24.8,.52);
    for(const sign of [-1,1]){
      for(let i=0;i<9;i++){
        const a=(i-4)*.29,x=sign*Math.cos(a)*10.7,b=z+Math.sin(a)*10.7,h=2+Math.cos(i*31+j*4)**2*4;
        build('rock',stone,x*1.2,.48,z+1.2*(b-z),2.6,1.6,2);
        if(j<2){
          build('box',wood,x,2.7,b,.56,3,.56);
          build('rock',i%2?0x14957a:0x67ba61,x,3.2+h*.35,b,3,h*.8,3);
          build('rock',0x9dcc66,x+.4,3.8+h*.5,b,2.4,2,2);
        }else{
          build('rock',ink,x,1.6,b,2.7,h,3);
          build('gem',j===3?gold:mint,x,1.9+h*.5,b,.9,h*.58,.9,.3*sign);
        }
        if(j<4){
          if(sign===1)build('box',wood,0,1.37,z-16.6+i*.65,5,.26,.60);
          if(i%4===0){
            build('box',wood,sign*2.4,1.55,z-16.6+i*.65,.28,2.5,.28);
            build('orb',gold,sign*2.4,2.9,z-16.6+i*.65,.38);
          }
        }
      }
      if(j===0||j===2||j===4){
        const b=z-(j===4?8:6);
        build('box',stone,sign*4,4.6,b,1.7,6.2,2);
        build('box',ink,sign*4,2,b,2.2,1,2.2);
        build('box',mint,sign*4,6,b+1.03,.24,2,.12);
        build('box',stone,sign*2.3,8,b,5.6,1.6,2.2,-sign*.34);
        build('gem',gold,0,8.3,b+1.15,1.2,2,1);
      }
    }
  }
  for(let i=0;i<24;i++)build('box',wood,0,1.55,-55-i,3,.12,.55);
  for(const sign of [-1,1])build('box',ink,sign,1.67,-66.5,.14,.18,24);
  for(const list of batches.values()){
    const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
    list.forEach((s,i)=>m.setMatrixAt(i,s.matrix));land.add(m);
  }
  batches.clear();
  const cart=group(land,0,1.85,-56),giant=group(land,0,1.5,-89);
  shape(cart,'box',ink,0,0,0,3.2,.32,2);
  for(const s of [-1,1]){
    shape(cart,'box',wood,0,.43,s,3.4,.8,.12);
    shape(cart,'box',gold,0,.84,s,3.4,.1,.14);
    shape(cart,'box',wood,s*1.6,.43,0,.12,.8,2);
    shape(giant,'rock',stone,s*2.4,3,0,1.8,3.7,2,s*.25);
    shape(giant,'box',mint,s*.64,5.7,1.16,.64,.27,.15,s*.22);
    shape(giant,'rock',ink,s*1.1,1,0,1.75,2,2);
  }
  shape(giant,'rock',ink,0,3.4,0,4.4,4,3);
  shape(giant,'rock',stone,0,5.8,0,3.3,2.6,2.6);
  const heart=shape(giant,'gem',gold,0,3.45,1.5,1,1.8,1);
  const shield=shape(giant,'ring',mint,0,3.45,1.75,3.3);
  const marks=[mint,gold].map(c=>{
    const g=group(land);
    shape(g,'ring',c,0,.08,0,3).rotation.x=pi/2;
    shape(g,'gem',c,0,2.9,0,.62,1.3,.62);
    return g;
  });
  // Siluetas animadas fuera de las rutas de navegación.
  for(let i=0;i<3;i++){
    const balloon=group(groups.feria,33*i-36,26,FZ+35-i*22);
    shape(balloon,'orb',[gold,0xec7356,0x37bfb4][i],0,0,0,8,10,8);
    shape(balloon,'disc',0xfff3cd,0,0,0,8.1,1);
    shape(balloon,'box',wood,0,-6,0,2,2,2);
    moving.feria.push(t=>balloon.position.y=28+Math.sin(t*.44+i)*3);
    const boat=group(groups.puerto,0,0,22+i*12);
    shape(boat,'rock',wood,0,.5,0,8,1.8,3);
    shape(boat,'box',ink,0,4,0,.15,8,.15);
    shape(boat,'cone',i===1?0xf66f4e:0xfff4c7,0,4.6,0,6,6,.34);
    moving.puerto.push(t=>{boat.position.x=PX+45*Math.sin(t*.06+2*i);boat.rotation.z=.1*Math.sin(t+i)});
    const fin=group(groups.mar);
    shape(fin,'orb',0x496f82,0,0,0,3.6,1,1);
    shape(fin,'cone',ink,0,.62,0,.7,1,.5,.42);
    shape(fin,'gem',stone,-1.8,0,0,.85,.45,1.7);
    moving.mar.push(t=>{
      const a=(t*.65+i*.45)%6.28;
      fin.position.set(-19+a*6,-.5+3*Math.sin(a),MZ+12+i*3);
      fin.rotation.z=.55*Math.cos(a);
    });
    for(const s of [-1,1]){
      const tower=group(groups.pirata,s*(12+i*5),0,PTZ+70+i*3);
      shape(tower,'rock',ink,0,1,0,5,6+i,4);
      shape(tower,'box',wood,0,4,0,.45,5,.45);
      const fire=shape(tower,'gem',gold,0,7,0,1.1,2,1.1);
      moving.pirata.push(t=>fire.scale.y=2+.46*Math.sin(7*t+i));
    }
  }
  for(let i=0;i<18;i++){
    const light=shape(groups.lago,'orb',0xfff7b4,(i%2?1:-1)*(6+i*.34),2,PZ-2+i*.6,.12);
    moving.lago.push(t=>light.position.y=1.6+Math.sin(t+i*4));
    const band=shape(groups.hielo,'gem',i%3?mint:0x94a6ff,IX-54+i*6,27,-46,8,18,1,-.45);
    moving.hielo.push(t=>band.position.y=29+6*Math.sin(t*.38+i*.33));
  }
  const hud=document.createElement('aside');
  hud.id='echoHUD';hud.hidden=true;
  hud.innerHTML='<button id="exitEcho" aria-label="Salir de la campaña">Salir</button><b></b><div></div><nav></nav>';
  document.body.append(hud);
  const [leave,title,tip,nav]=hud.children;
  const names=['El umbral','Bosque de los relevos','La cueva del eco','La vagoneta','Guardián de piedra'];
  const story=['La voz del lago se apagó. Despierten los dos sellos.',
    'El bosque cambia sus luces. Intercambien los colores.',
    'La cueva solo responde al símbolo de tu pareja.',
    'Los rieles llevan a la última voz. Túrnense al conducir.',
    'Tres golpes romperán el hechizo del guardián.'];
  const clues=['Sol','Luna','Estrella'],tracks=['Izquierda','Centro','Derecha'];
  let p=null,i=0,progress=0,layout='';
  const role=()=>i ^ +p.swap,goal=()=>p.goals[role()];
  const distance=()=>Math.hypot(goal()[0]-pl.x,goal()[1]-pl.z);
  const riding=()=>!!p?.ride;
  const send=value=>post({type:'pairMove',key:p.key,round:p.n,step:p.step,seq:p.seq,value});
  function end(){
    p=null;hud.hidden=true;layout='';nav.replaceChildren();
    cart.position.z=-56;
  }
  leave.onclick=()=>{if(p)post({type:'pairLeave',key:p.key});end()};
  function receive(m){
    if(m.result){
      if(!p||p.key!==m.pair.key)return;
      end();
      if(m.result==='won'){award();toast('¡El lago recuperó su voz! +200 monedas para cada uno.',6)}
      else toast('Pueden retomar la campaña desde el último capítulo guardado.',5);
      return;
    }
    const prev=p;
    p=m.pair;i=m.index;
    if(!prev){
      pl.x=1100+(i?1:-1);pl.z=34-28*p.n;pl.v=0;pl.yaw=pi;snap();toast(story[p.n],5);
    }else if(prev.miss<p.miss)toast('Inténtenlo de nuevo. Miren la nueva señal.',3);
    else if(prev.n!==p.n)toast('Capítulo guardado · '+story[p.n],5);
    hud.hidden=false;
  }
  function ready(){
    return now()>=p.at && distance()<2.5 && (!(p.mask & 1<<i) || (p.n===0||p.n===4)&&now()>p.until);
  }
  function action(){
    if(!ready() || p.n===2 || riding())return null;
    const shield=i===p.step%2;
    if(p.n===4 && !shield && (!p.mask||now()>p.until))return null;
    return {l:['Activar sello','Encender farol','','Subir',shield?'Escudo':'Golpear'][p.n],f:()=>send(0)};
  }
  function update(area,time,cy){
    for(const a in groups)groups[a].visible=a===area;
    still=document.body.classList.contains('lago-calm');
    const t=still?0:time;
    if(area!=='ecos'){
      if(moving[area])for(const animate of moving[area])animate(t);
      return;
    }
    giant.position.y=1.6+.13*Math.sin(t*2);
    giant.rotation.y=.14*Math.sin(t);
    heart.rotation.y=t;
    shield.visible=p?.n===4 && !!p.mask && p.until>now();
    giant.rotation.x=p?.n===4 && !still ? -.1*p.step : 0;
    for(const [j,g] of marks.entries()){
      g.visible=!!p&&!p.ride;
      if(!g.visible)continue;
      const [x,z]=p.goals[j];
      g.position.set(x-1100,1.5,z);g.rotation.y=t;
      g.children[1].position.y=2.8+.25*Math.cos(3*t);
    }
    if(!p)return;
    const clock=now(),left=Math.ceil((p.end-clock)/1000);
    if(left<=0){leave.click();toast('Se acabó el tiempo. Vuelvan a intentarlo.');return}
    const ridingNow=riding(),turn=p.step%2===i,near=distance()<2.5;
    const color=role()?'dorado':'turquesa';
    let note='',options=[];
    if(ridingNow){
      const age=clock-p.ride;
      pl.x=1100+(i ? .72 : -.72);pl.v=0;pl.y=2;
      pl.z=cart.position.z=-56-5.5*(p.step+Math.max(0,Math.min(1,age/1200)));
      note='Desvío '+(p.step+1)+'/4 · '+(turn?'Elige '+tracks[p.symbols[i]]:'Conduce '+p.names[1-i]);
      if(turn && age>=1200)options=tracks;
    }else if(!near){
      const [x,z]=goal(),angle=Math.atan2(x-pl.x,pl.z-z)+cy;
      note=['↑','↗','→','↘','↓','↙','←','↖'][(8+Math.round(angle*4/pi))%8]+' Ve al sello '+color+' · '+Math.ceil(distance())+' m';
    }else if(clock<p.at)note='Prepárense…';
    else if(p.n===4){
      const up=p.mask && p.until>=clock;
      const countdown=up?' · '+Math.ceil((p.until-clock)/1000)+' s':'';
      note=(p.step+1)+'/3 · '+(turn?up?'Escudo activo. ¡Que ataque tu pareja!':'Levanta el escudo':up?'¡Golpea ahora!':'Espera el escudo')+countdown;
    }else if(p.n===2){
      const clue=p.clues & (1<<(1-i));
      note='Ronda '+(1+p.step)+'/2 · '+(clue?'Pulsa '+clues[p.symbols[1-i]]:'Pide la pista de tu pareja');
      if(ready())options=[...clues];else note='Tu símbolo es correcto. Espera a tu pareja.';
      if(!(p.clues & (1<<i)))options[3]='Enviar pista · '+clues[p.symbols[i]];
    }else if(!ready())note='Espera a tu pareja'+(p.n===0?' · '+Math.ceil((p.until-clock)/1000)+' s':'');
    else note=['Activen ambos sellos en 10 s','Enciende tu farol · '+(p.step+1)+'/2','','Suban los dos a la vagoneta'][p.n];
    const heading=(p.n+1)+'/5 · '+names[p.n]+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(title.textContent!==heading)title.textContent=heading;
    if(tip.textContent!==note)tip.textContent=note;
    const key=JSON.stringify(options);
    if(key===layout)return;
    layout=key;nav.replaceChildren();
    options.forEach((label,v)=>{
      const b=document.createElement('button');b.textContent=label;
      b.onclick=()=>{if(p)send(v)};nav.append(b);
    });
  }
  return {active:()=>!!p,riding,receive,end,update,action,checkpoint:n=>progress=n,progress:()=>progress};
}
