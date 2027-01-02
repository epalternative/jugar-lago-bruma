// Interior local. La posición compartida sigue siendo la boca de la mina.
function makeLakeMine({post,reinforced,T,hero,scene,rod,keys,stick,walk,tone,still}){
  const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,60);
  room.name='Mina de Bruma';
  room.background=new T.Color(0x10152c);room.fog=new T.FogExp2(0x171932,.037);
  const hud=document.getElementById('hud'),title=document.createElement('div');
  title.id='mineTitle';title.hidden=true;hud.append(title);
  const lamp=new T.PointLight(0xffce83,2.3,9),veins=[],sparks=[],batches=new Map();
  let active=false,built=false,x,z,yaw,hit=0,pay,pick,bridge,bridgeOpen;
  const colors={rock:0x47516b,shadow:0x2a304d,oak:0xaf6747,gold:0xffbf55,aqua:0x48fbe6};
  const chambers=[[0,0,5],[0,-9,5.8],[-8,-10,4.6],[8,-10,4.6],[0,-22,5.6]];
  function floor(x,z){
    return chambers.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)||Math.abs(x)<1.7&&z<1&&z>-22||
      Math.abs(x)<9&&Math.abs(z+10)<1.9;
  }
  function shape(geo,c,glow=false){
    return new T.Mesh(geo,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true}));
  }
  function build(){
    built=true;
    const {oak,shadow,rock,gold,aqua}=colors;
    room.add(lamp,new T.HemisphereLight(0xc9e4ff,0x9976bb,1.05));
    const key=new T.DirectionalLight(0xb2d6ff,.84);key.position.set(-6,12,5);room.add(key);
    const shapes=[new T.BoxGeometry(),new T.DodecahedronGeometry(1),new T.OctahedronGeometry(1)];
    function put(i,c,x,y,z,w,h,d,angle=0,glow=false){
      const k=i+'-'+c+'-'+glow;
      if(!batches.has(k))batches.set(k,{i,c,glow,items:[]});
      const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix();
      batches.get(k).items.push(o.matrix);
    }
    // Reflejos, minerales y vegetación en lotes compartidos.
    for(let i=0;i<90;i++){
      const u=13*Math.sin(i*24.3),v=-14-(i%19)*.19;
      put(0,i%2?0x2a8191:0x46afbb,u,-.56,v,.22+Math.abs(Math.cos(i*2.4)),.023,.038,i*.03,true);
    }
    put(0,0x0b5166,0,-.69,-16,42,.2,44);
    for(let u=-14;u<=14;u++)for(let v=-29;v<7;v++){
      const h=Math.abs(Math.sin(u*43+v*27)),wet=v<=-14&&v>=-17;
      if(wet){
        if(h>.78)put(0,0x38a9be,u,-.57,v,.8,.018,.043,h*.35,true);
      }else if(floor(u,v)){
        put(0,h>.73?0x806d74:0x786b75,u,-.39,v,1.01,.78,1.01);
        put(1,h>.5?0x87777b:0x806d74,u,-.074,v,.61,.117,.66,h*6);
        if(h>.68)put(1,0xa68d83,u+.21,.035,v-.37,.13,.06,.09,h);
        if(h<.25)put(1,rock,u,.01,v,.18,.09,.23,h);
      }else if([[-1,0],[1,0],[0,1],[0,-1],[-1,-1],[1,1],[1,-1],[-1,1]].some(([a,b])=>floor(u+a,v+b))){
        const r=floor(u,v-1)?.58:1.35+h;
        put(1,h>.5?rock:shadow,u,.14,v,.99,r,.99,h);
        put(1,shadow,u,-.28,v,1,1,1);
        put(1,h>.5?0x737288:0x535a76,u+.12,r*.34,v+.32,.92,r*.69,.81,h*2);
        if(h>.38&&h<.87){
          for(let b=-2;b<=2;b++){
            put(1,b%2?0x3c847c:0x53866a,u+b*.23,.15,v+.62,.38,.32,.36,h*b);
            if(b%2)put(2,0x90ddaf,u+b*.21,.42,v+.74,.07,.34,.07,h);
          }
          put(1,0xffba65,u,.66,v+.89,.22,.16,.2,h,true);
          put(0,0xf4cd93,u,.47,v+.89,.09,.29,.09);
        }
        if(h>.84)put(2,0x7288bc,u,r*.74,v,.27,.9,.3,h);
        if(h<.18)for(let i=0;i<3;i++)put(2,aqua,u+i*.18,.56+i*.18,v+.59,.14,.54,.14,h,true);
      }
    }
    for(const v of [-3,-11,-21]){
      for(const s of [-1,1]){
        const a=s*2.75;
        put(0,oak,a,1,v,.12,2,.12);
        put(0,gold,a,2.08,v,.32,.48,.32,0,true);
        put(1,shadow,a,2.35,v,.34,.16,.34);
        for(let i=0;i<5;i++)put(1,i%2?0x65769a:0x799480,a+i*.15,.13,v+.25,.28,.27,.24,i);
      }
    }
    for(let j=3;j>=-12;j--){
      put(0,oak,0,.04,j,1.87,.1,.21);
      for(const s of [-1,1])put(0,shadow,s*.61,.1,j,.083,.1,1);
    }
    for(const v of [3,-5,-13,-19]){
      for(const s of [-1,1]){
        put(0,oak,s*1.76,1.55,v,.32,3.2,.34);
        for(const y of [.36,2.77])put(0,shadow,s*1.76,y,v,.37,.23,.4);
        put(0,gold,s*1.5,2.12,v+.23,.3,.51,.3,0,true);
        put(0,shadow,s*1.5,2.46,v+.23,.44,.16,.44);
      }
      for(const s of [-1,1])put(0,oak,s*1.76,3.12,v,1.14,.33,.43);
    }
    for(const [a,b] of [[-3,-1],[3,-8],[-9,-10],[9,-10],[0,-24]]){
      const g=new T.Group(),rare=b===-24,side=Math.abs(a)===9;
      g.position.set(a,0,b);room.add(g);
      const base=shape(shapes[1],rock);base.scale.set(1.06,.82,1);g.add(base);
      for(let i=-2;i<=2;i++){
        const crystal=shape(shapes[2],rare?0xd39bff:side?aqua:0xffac6b,i%2===0);
        crystal.position.set(i*.32,.88,Math.abs(i)*.22);
        crystal.scale.set(.32,1.38-Math.abs(i)*.28,.42);crystal.rotation.z=-i*.28;g.add(crystal);
      }
      const light=new T.PointLight(rare?0xb244ff:side?aqua:gold,1.65,5);
      light.position.y=1.8;g.add(light);veins.push({a,b,g,side,rare});
    }
    bridge=new T.Group();room.add(bridge);bridge.position.z=-15.5;
    for(let i=-5;i<=5;i++){
      const board=shape(shapes[0],oak);board.scale.set(3.1,.18,.46);board.position.z=i*.5;bridge.add(board);
    }
    for(const {i,c,glow,items} of batches.values()){
      const batch=new T.InstancedMesh(shapes[i],shape(shapes[i],c,glow).material,items.length);
      items.forEach((m,j)=>batch.setMatrixAt(j,m));room.add(batch);
    }
    batches.clear();
    pick=new T.Group();hero.add(pick);pick.position.set(.45,1,.35);
    const pole=shape(shapes[0],oak),blade=shape(shapes[2],0xb8deff);
    pole.scale.set(.09,1.44,.09);pole.position.y=.37;blade.position.y=1.07;blade.scale.set(.11,.16,.66);pick.add(pole,blade);
    for(let i=0;i<14;i++){
      const gem=shape(shapes[2],i%2?gold:aqua,true);gem.scale.setScalar(.085);room.add(gem);sparks.push(gem);
    }
  }
  function enter(reward){
    if(!built)build();
    pay=reward;active=true;x=0;z=0;yaw=Math.PI;hit=0;bridgeOpen=false;
    for(const v of veins){v.hits=0;v.g.visible=true;v.g.scale.setScalar(1)}
    room.add(hero);pick.visible=true;title.hidden=false;hud.classList.add('inMine');step(0);
  }
  function exit(){
    if(!active)return;
    active=false;team.clear();post({type:'tunnel',off:true});nextSend=0;scene.add(hero);pick.visible=false;hud.classList.remove('inMine');title.hidden=true;walk(0,0);
  }
  const target=()=>veins.find(v=>v.g.visible&&Math.hypot(x-v.a,z-v.b)<2.35);
  function strike(){
    const v=target();if(!v||hit>0)return;
    yaw=Math.atan2(v.a-x,v.b-z);hit=.4;
    sparks.forEach(m=>m.position.set(v.a,1,v.b));
    tone(410+v.hits*185,0,.18,.12,'triangle');
    chip(v);sync(veins.indexOf(v));
  }
  const team=new Map();
  let nextSend=0;
  function sync(hit=-1){
    post({type:'tunnel',x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw,hit});
  }
  function receive(m,g){
    if(!active||!g||m.off){team.delete(m.id);return}
    let other=team.get(m.id);
    if(!other){
      other={g,point:new T.Vector3(m.x,.14,m.z),aim:new T.Vector3()};
      team.set(m.id,other);
    }
    other.aim.set(m.x,.14,m.z);other.angle=m.yaw;other.seen=performance.now();
    if(m.hit>=0){
      const v=veins[m.hit];
      if(v?.g.visible&&Math.hypot(m.x-v.a,m.z-v.b)<2.55&&(!v.rare||bridgeOpen)){
        other.swing=.4;chip(v);
      }
    }
  }
  function chip(v){
    v.g.scale.setScalar(1-.14*++v.hits);
    if(v.hits>=(reinforced()?2:3)){
      v.g.visible=false;pay(v.rare?'cristal':'hierro');
      if(veins.every(q=>!q.side||!q.g.visible))bridgeOpen=true;
    }
  }
  function draw(r){
    const restore=[];
    for(const {g,point,angle,swing} of team.values()){
      if(!g.parent||!g.visible)continue;
      const {a2}=g.userData,arm=a2.rotation.x;
      const parent=g.parent,pos=g.position.clone(),rotation=g.rotation.clone();
      restore.push(()=>{parent.add(g);g.position.copy(pos);g.rotation.copy(rotation);a2.rotation.x=arm});
      room.add(g);g.position.copy(point);g.rotation.set(0,angle,0);
      if(swing>0)a2.rotation.x=-1.4*Math.sin(swing*7.85);
    }
    try{r.render(room,camera)}finally{for(const fn of restore)fn()}
  }
  function step(dt){
    const dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))+stick.x;
    const dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))+stick.y;
    const speed=Math.hypot(dx,dz),d=dt*5/Math.max(1,speed);
    const free=(a,b)=>floor(a,b)&&(!(b<-13.35&&b>-17.65)||bridgeOpen&&Math.abs(a)<1.36);
    if(free(x+d*dx,z))x+=d*dx;
    if(free(x,z+d*dz))z+=d*dz;
    if(speed>.1)yaw=Math.atan2(dx,dz);
    hit=Math.max(0,hit-dt);
    walk(dt,Math.min(speed,1));hero.position.set(x,.14,z);hero.rotation.set(0,yaw,0);rod.visible=false;
    pick.rotation.x=.6+1.52*Math.sin(hit*7.85);
    lamp.position.set(x,2.45,z+.47);
    sparks.forEach((m,i)=>{
      m.visible=hit>0&&!still();
      if(m.visible){m.position.x+=dt*4*Math.sin(i*2);m.position.z+=dt*4*Math.cos(i*2);m.position.y+=dt*(hit*18-3)}
    });
    bridge.visible=bridgeOpen;
    const now=performance.now();
    if(now>=nextSend){sync();nextSend=now+(speed>.1?110:700)}
    for(const [id,o] of team){
      if(now-o.seen>3000||!o.g.parent)team.delete(id);
      else{o.point.lerp(o.aim,1-Math.exp(-dt*14));o.swing=Math.max(0,(o.swing||0)-dt)}
    }
    const n=veins.filter(q=>q.side&&!q.g.visible).length;
    title.textContent=!bridgeOpen?'Puente · Vetas turquesa '+n+'/2':veins.at(-1).g.visible?'Cruza el puente hacia el norte':'Cristal recuperado';
    if(team.size)title.textContent+=' · '+(team.size+1)+' mineros';
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const zoom=camera.aspect<.8?1.25:1;
    camera.position.set(x,9*zoom,z+7*zoom);camera.lookAt(x,.58,z-1);
  }
  function actions(){
    const v=target();
    return [v?{l:'Picar · '+v.hits+'/'+(reinforced()?2:3),f:strike}:null,{l:'Salir',f:exit}];
  }
  return {enter,exit,actions,step,get active(){return active},draw,receive};
}
