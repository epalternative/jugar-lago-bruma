// El Lucero. Coordenadas comunes para que los compañeros se vean sin cambiar de sala.
globalThis.polar50=(()=>{
  const {sin,cos,hypot,abs,PI}=Math, a=.75,c=cos(a),s=sin(a),Z=-1220;
  const ship=(u,v)=>({x:2990+c*u+s*v,z:-24-s*u+c*v});
  const local=(x,z)=>[(x-2990)*c-(z+24)*s,(x-2990)*s+(z+24)*c];
  const ladder=ship(7,2),opening={x:2975,z:-19},camp={x:3014,z:-19};
  const below=(x,z)=>abs(x-3000)<70&&abs(z-Z)<75;
  const bench=(x,z)=>abs(x-camp.x)<2.7&&abs(z-camp.z-2)<1;
  const waters=(x,z,d)=>[
    ...(z< -28&&x<2990?['deshielo']:[]),...(x>3026?['corriente']:[]),
    ...(hypot(x-opening.x,z-opening.z)<10?['grieta']:[]),
    ...(d< -26?['fosa']:[])];
  const depth=d=>Math.max(2,Math.round(2-d*.29));
  function create({T,scene,pl,P,mk,box,cyl,ball,fishMesh,fish,state,save,say,tone,warp,still,iceD,addHole}){
    const board=new T.Group(),ice=new T.Group(),sea=new T.Group();
    board.position.set(2990,0,-24);board.rotation.y=a;
    sea.position.set(3000,0,Z);
    board.name='El Lucero';sea.name='Gruta del Lucero';
    scene.add(board,ice,sea);
    const mast=scene.getObjectByName('Velamen del Lucero');
    let roof,lid,bell,beacon,dust,light,school=[];
    const parts=[],put=(...p)=>parts.push(P(...p)),flush=(parent,mat)=>{
      const m=mk(parts.splice(0),0,mat);parent.add(m);return m
    };
    const oak='#835039',honey='#c88349',gold='#ffc56c',ink='#174957',snow='#e5f7ff';
    const plank=(w,h,d,color,...args)=>put(box(w,h,d),color,...args);
    const lantern=(x,y,z)=>{
      put(cyl(.14,.18,.42),gold,x,y,z);
      for(const k of [-1,1])put(cyl(.21,.19,.08),ink,x,y+.23*k,z);
      put(cyl(.044,.2,.16),honey,x,y+.35,z)
    };
    function surface(){
      // Cubierta, escala de estribor y camarote con techo desmontable.
      for(let j=-18;j<=18;j++){
        const z=j*.52,w=9.7*Math.pow(1-(abs(z)/11.2)**2.6,.6);
        plank(w,.18,.507,[oak,'#b87746','#ac683e'][Math.abs(j)%3],0,2.49,z);
        if(j%4===0)for(const k of [-1,1]){
          if(k===1&&j===4)continue;
          put(cyl(.12,.16,1.12),oak,k*(w/2-.18),3,z);
          put(cyl(.17,.16,.1),snow,k*(w/2-.18),3.6,z)
        }
      }
      for(const x of [5.2,5.98])plank(.12,3.7,.12,oak,x,1.49,2,0,0,.31);
      for(let j=0;j<8;j++)plank(.16,.09,1.32,honey,6.1-j*.123,.19+j*.37,2);
      for(const z of [1,3]){plank(.18,3.6,.18,oak,5.54,1.64,z,0,0,.31);lantern(5,3.7,z)}
      flush(board);
      for(let j=0;j<10;j++){
        const y=2.74+j*.31;
        plank(5.65,.302,.18,j%2?ink:'#22616a',0,y,-7);
        for(const k of [-1,1]){
          plank(.15,.302,4.6,ink,2.78*k,y,-4.7);
          if(j<3||j>7)plank(1.7,.302,.18,ink,1.96*k,y,-2.4);
          else plank(1.66,.302,.09,gold,1.96*k,y,-2.4);
        }
      }
      for(const k of [-1,1]){
        for(const x of [1.11,1.98,2.8])plank(.1,3.25,.23,honey,x*k,4.15,-2.4);
        for(const y of [3.48,4.23,5.12])plank(1.8,.09,.24,honey,1.96*k,y,-2.4);
      }
      const walls=flush(board);
      for(let i=0;i<5;i++)for(const k of [-1,1])
        plank(.26+.05*sin(i*5),.009,.019,'#466172',k*.22,3.704,-5.96+i*.09,0,0,k*.1);
      plank(2.9,.18,1.1,honey,0,3.5,-5.94);
      for(const k of [-1,1]){
        plank(.2,.9,.86,oak,1.18*k,3.04,-5.94);
        plank(.46,.09,.65,snow,k*.23,3.65,-5.76,0,0,k*.1)
      }
      lantern(-1.04,3.88,-6);
      plank(.94,.76,.74,oak,-1.94,2.96,-3.9);
      plank(.28,.27,.08,gold,-1.94,3.25,-3.5);
      for(const k of [-1,1])plank(.14,2.4,.16,oak,k*.62,3.74,6.85);
      plank(1.56,.18,.3,honey,0,4.89,6.85);
      flush(board);
      plank(1,.13,.78,honey,0,0,.38);lid=flush(board);lid.position.set(-1.94,3.41,-4.29);
      for(const k of [-1,1]){
        plank(3.4,.24,5.5,oak,k*1.57,6.09,-4.7,0,0,-k*.31);
        plank(3.48,.18,5.6,snow,k*1.57,6.29,-4.7,0,0,-k*.31)
      }
      roof=flush(board);roof.add(walls);
      put(cyl(.17,.41,.61),gold,0,-.52,0);put(cyl(.45,.45,.1),honey,0,-.83,0);
      put(ball(.12),gold,0,-.93,0);bell=flush(board);bell.position.set(0,4.76,6.85);
      // Refugio abierto, dos taburetes frente a sendos agujeros.
      const {x,z}=camp;
      for(const k of [-1,1]){
        addHole(x+k*1.5,z);
        put(cyl(.52,.46,.16,12),honey,x+1.5*k,.54,z+2);
        put(cyl(.22,.31,.52),oak,x+1.5*k,.26,z+2);
        for(const dz of [-1.3,3.3])put(cyl(.07,.1,3.5),oak,x+3*k,1.65,z+dz);
        for(let j=0;j<6;j++)plank(3.69,.12,.85,j%2?'#be4b36':'#ef8250',x+1.56*k,4,z-1.1+j*.84,0,0,-k*.43);
        lantern(x+3*k,2.81,z-1.31)
      }
      const b=opening;
      put(cyl(2.05,2,.06,32),'#0c5263',b.x,.04,b.z);
      for(let j=0;j<24;j++){
        const t=j*PI/12;
        put(new T.IcosahedronGeometry(.29,0),j%2?snow:'#6abdd2',b.x+2*cos(t),.06,b.z+2*sin(t),t,0,t,1,.7+sin(j)*.5,1)
      }
      for(const k of [-1,1]){plank(.14,1.7,.14,honey,b.x+k*.65,.76,b.z+1.94);lantern(b.x+k*.65,1.91,b.z+1.94)}
      flush(ice)
    }
    function cavern(){
      const rock=new T.IcosahedronGeometry(1,1);
      for(let j=0;j<60;j++){
        const t=j*PI/30,r=34+sin(5*t),x=r*cos(t),z=r*sin(t);
        put(rock,j%2?'#276882':'#256076',x,-6,z,j,.3,j,5,10,5);
        for(let k=0;k<3;k++)put(cyl(.03,.58,3+sin(j+k)*2,5),k?'#50adba':'#b1ede7',
          .79*x+k,-9.4,.79*z+k,0,j,sin(j+k)*.47)
      }
      put(cyl(39,39,1,64),'#3d8694',0,-11,0);
      put(cyl(39,39,1,64),'#88bdca',0,.55,0);
      // Colonias de abanicos y depósitos de nácar en el lecho.
      for(let j=0;j<38;j++){
        const x=sin(j*41)*12+Math.sign(sin(j*41))*4,z=cos(j*13)*19;
        for(let k=-2;k<=2;k++){
          const h=1.28+.55*cos(j+k),u=x+k*.21;
          put(cyl(.045,.12,h,6),j%2?'#d58268':'#3cbdad',u,-10+h*.46,z,0,0,-k*.28);
          put(ball(.13,7),j%2?'#f9c294':'#86f4cf',u+sin(k*.28)*h*.46,-10+h*.92,z)
        }
      }
      for(let j=0;j<95;j++){
        const x=sin(6.7*j)*27,z=cos(1.7*j)*27;
        put(rock,j%2?'#478f9e':'#6cb2b8',x,-11,z,0,j,.12,3+j%4,.9+sin(j)*.46,2);
        put(rock,j%2?'#9edfe6':'#78becd',x,.87,z,0,j,.08,5,1.35,5)
      }
      // Cuadernas partidas, timón y un cofre al fondo del arco.
      for(let j=0;j<9;j++){
        for(const k of [-1,1])plank(.25,3+sin(j),.36,oak,-10+k*2,-9,5-j*1.3,0,0,-k*.4);
        plank(4,.24,1.26,honey,-10,-9.67,5-j*1.3)
      }
      for(let j=0;j<13;j++){
        const t=j*PI/12;
        put(rock,j%2?'#296077':'#397588',9*cos(t),-10+7.6*sin(t),-9,0,j,t,2.34,2.1,3);
      }
      plank(2.1,1.2,1.1,oak,0,-9.1,-18);
      for(const y of [-9.58,-8.78])plank(2.14,.07,1.15,ink,0,y,-18);
      plank(.36,.38,.1,gold,0,-8.88,-17.4);
      put(cyl(.08,.12,.44),gold,0,-8.21,-18);
      for(const k of [-1,1])plank(.14,1.28,1.17,gold,.73*k,-9.1,-18);
      put(new T.TorusGeometry(1.1,.12,8,24),honey,-10,-7.5,-3);
      for(let i=0;i<4;i++)plank(.1,2.72,.1,honey,-10,-7.5,-3,0,0,i*PI/4);
      flush(sea);
      put(ball(.34),gold,0,0,0);beacon=flush(sea,new T.MeshBasicMaterial({color:'#ffde83'}));
      for(let j=0;j<12;j++){
        const t=j*PI/12;
        put(ball(.1,7),gold,8*cos(t),-10+6.3*sin(t),-6.5)
      }
      flush(sea,new T.MeshBasicMaterial({color:'#afffff'}));
      const rays=new T.MeshBasicMaterial({color:'#adfff9',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide});
      for(let j=0;j<7;j++)put(cyl(.34,2.15,14,12),'#ffffff',sin(j*8)*14,-5,cos(j*8)*16,0,0,-.32);
      flush(sea,rays);
      const points=new T.BufferGeometry(),xyz=[];
      for(let j=1;j<=380;j++)xyz.push(26*sin(j*72),-6+4.8*cos(j*31),26*cos(j*13));
      points.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      dust=new T.Points(points,new T.PointsMaterial({color:'#aeedf2',size:.063,transparent:true,opacity:.66,depthWrite:false}));
      sea.add(dust);
      for(const id of ['linterna50','plata50','polar50']){
        const m=fishMesh(fish.find(q=>q.id===id));
        for(let j=0;j<4;j++){const g=m.clone();g.scale.setScalar(.7+j*.19);school.push(g);sea.add(g)}
      }
      light=new T.PointLight(0x8bfcff,16,10);sea.add(light);
    }
    const here=()=>below(pl.x,pl.z);
    function aboard(){
      if(pl.y<2||abs(pl.x-2990)>12||abs(pl.z+24)>12)return false;
      const [u,v]=local(pl.x,pl.z);
      return abs(u)<5&&abs(v)<10
    }
    function walk(x,z){
      const [u,v]=local(x,z);
      if(abs(u)>3.7-.026*v*v||abs(v)>8||hypot(u,v)<.77)return false;
      if(v< -2&& (v< -5.16||abs(u)>2.32||v> -2.85&&abs(u)>.84||u< -1.18&&abs(v+3.9)<.8))return false;
      return true
    }
    const log=()=>state().lucero50||{};
    function found(key,text){
      const S=state(),q=S.lucero50??={};
      if(!q[key]){
        q[key]=true;
        if(key==='log')S.hooks.profundo=1;
        if(key==='bell'){S.coins+=180;S.specialRods={...S.specialRods,4:true}}
        save()
      }
      say('El Lucero',text,8)
    }
    const near=(p,d)=>hypot(pl.x-p.x,pl.z-p.z)<d;
    const act=(l,f)=>({l,f});
    function actions(){
      const q=log();
      if(here()){
        const up=act('Volver al hielo',()=>warp({...opening,z:opening.z+3.6},0));
        const chest=hypot(pl.x-3000,pl.z-Z+18)<3.5;
        const helm=hypot(pl.x-2990,pl.z-Z+3)<3;
        return [chest?act(q.clapper?'Leer la carta':'Recoger el badajo',()=>found('clapper','«Llegamos a Puerto Marea siguiendo la luz verde». El badajo encaja en la campana de proa.')):
          helm?act('Examinar el timón',()=>found('helm','La madera lleva grabada una flecha hacia el arco. Al otro lado brilla algo dorado.')):
          act('Seguir la luz',()=>say('Bajo el hielo','Cruza el arco de piedra y busca el destello encima del cofre. Puedes regresar al hielo en cualquier momento.',5)),up]
      }
      if(aboard()){
        const [u,v]=local(pl.x,pl.z);
        const leave=act('Bajar al hielo',()=>warp(ladder,a+PI/2));
        if(v< -2.6){
          const book=act(q.log?'Releer bitácora':'Leer bitácora',()=>found('log','«Nos refugiamos en el puerto. El badajo cayó tras el arco sumergido». Guardas el anzuelo profundo. Abre el arcón a la izquierda.'));
          const chest=act(q.kit?'Revisar equipo':'Abrir arcón helado',()=>found('kit','Traje térmico, linterna, barreno rápido y detector. Busca la abertura entre faroles al oeste del barco.'));
          return q.log&&!q.kit?[chest,book]:[book,chest]
        }
        if(v>4.4)return [act(q.bell?'Tocar campana':q.clapper?'Restaurar campana':'Examinar campana',()=>{
          if(!q.clapper)return say('Campana sin voz','Falta el badajo. Hay una bitácora en el camarote de popa.',5);
          [494,740,988].forEach((n,i)=>tone(n,i*.16,1,.14,'sine'));
          found('bell',q.bell?'El eco viaja hasta Puerto Marea.':'La campana vuelve a sonar. +180 monedas y caña Aurora con ajuste polar. Equípala en la rueda.')
        }),leave];
        return [leave,act('Orientarse',()=>say('El Lucero','Entra por la puerta iluminada y lee la bitácora. En la punta opuesta está la campana.',6))]
      }
      if(near(ladder,3.2))return [act('Subir al Lucero',()=>warp(ship(2.5,2),a,2.58))];
      if(near(opening,3.9))return [act(q.kit?'Bucear con linterna':'Explorar la grieta',()=>warp({x:3000,z:Z+18},0,-4.5))];
    }
    function swim(dt,ix,iy,yaw,n){
      const speed=log().kit?5.6:4.25;
      const dx=cos(yaw)*ix-sin(yaw)*iy,dz=-sin(yaw)*ix-cos(yaw)*iy;
      let x=pl.x-3000+dx*speed*dt,z=pl.z-Z+dz*speed*dt;
      const r=Math.max(1,hypot(x,z)/25);
      x/=r;z/=r;
      if(abs(z+9)<2.7&&abs(x)>6&&abs(x)<11.5){
        if(abs(pl.z-Z+9)>=2.7)z=pl.z-Z;
        else x=pl.x-3000
      }
      pl.x=x+3000;pl.z=z+Z;
      n.sp=pl.v=hypot(dx,dz)*speed;
      if(n.sp>.05)pl.yaw=Math.atan2(dx,dz);
      n.ph+=dt*(1.6+n.sp*1.5);
      n.y=pl.y=-4.5-3.25*Math.min(1,Math.max(0,(18-z)/24+.1))+(still()?0:.12*sin(n.ph*.46));
    }
    const inCabin=()=>aboard()&&local(pl.x,pl.z)[1]<-1;
    function step(on,t){
      const sub=on&&here(),nearby=on&&near(ladder,108);
      if(nearby&&!roof)surface();
      board.visible=ice.visible=nearby;
      if(nearby){
        roof.visible=!inCabin();
        lid.rotation.x=log().kit?1.37:0;
        bell.rotation.z=log().bell&&!still()?.18*sin(3*t):0
      }
      if(mast)mast.visible=!nearby||!inCabin();
      sea.visible=sub;
      if(!sub)return;
      if(!dust)cavern();
      scene.fog.color.set('#166384');scene.fog.near=2;scene.fog.far=36;scene.background=scene.fog.color;
      if(still())t=0;
      beacon.position.set(0,-7.42+.18*sin(t*2),-18);
      light.position.set(pl.x-3000+sin(pl.yaw)*2,pl.y+1,pl.z-Z+cos(pl.yaw)*2);
      light.intensity=log().kit?19:6;
      dust.position.y=.52*sin(t*.46);
      school.forEach((m,i)=>{
        const k=i>>2,v=t*.28+k*2+i*.12,r=7+3*k+i%4;
        m.position.set(r*sin(v),-4.7-k+sin(v*4+i)*.49,r*cos(v));
        m.rotation.y=v+.1*sin(t*6+i)
      })
    }
    return {step,actions,aboard,here,walk,swim,log,inCabin}
  }
  return {create,ship,opening,ladder,camp,bench,below,waters,depth}
})();
