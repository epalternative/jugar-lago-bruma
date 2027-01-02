// Deportes de Nevada. La misma curva sirve para las banderas, el terreno y la bajada.
function makeWinter({T,scene,cam,hero,rig,rod,pl,keys,stick,onP,ground,ridge,state,save,toast,sound,now,peers,self,open,close,snap,still}){
  const {sin,cos,PI,hypot,abs,min,max}=Math;
  const clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t;
  const colors=['#db5342','#13888c','#714baa','#efa32f'];
  const names=['Esquí','Snowboard','Trineo','Teleférico'],routes=['Pinos','Cascada Blanca','Aurora'];
  const base=ridge.base,peak=ridge.peak;
  const distance=q=>hypot(pl.x-q.x,pl.z-q.z);
  const dock=top=>{const p=top?peak:base;return {x:p.x,z:p.z+10}};
  const low=dock(false),high=dock(true);
  const status=document.createElement('div');
  status.id='snowStatus';status.hidden=true;document.getElementById('hud').append(status);
  const hud=document.getElementById('hud');
  let run=null,finish=null,world,tracks,chair,ghost,aim,route=0,kind=0,tint=0,top=false;
  let previous=0,trailTip=0,selected='',offered='',seenOffer='';
  const courses=[],models=new Map(),items=new WeakMap();
  const object=()=>new T.Group();
  const point=(i,t)=>nevada41.line(onP,i,clamp(1-t));
  function makeCourse(i){
    let length=0;
    const pts=[];
    for(let k=0;k<=512;k++){
      const p=point(i,k/512),q=pts[k-1];
      p.y=ground(p.x,p.z);
      if(q)length+=hypot(q.x-p.x,q.y-p.y,q.z-p.z);
      p.d=length;pts.push(p);
    }
    function sample(d){
      d=clamp(d,0,length);
      let a=0,b=512;
      while(b-a>1){const m=(a+b)>>1;if(pts[m].d<d)a=m;else b=m}
      const p=pts[a],q=pts[b],t=(d-p.d)/(q.d-p.d);
      const yaw=Math.atan2(q.x-p.x,q.z-p.z);
      return {x:mix(p.x,q.x,t),z:mix(p.z,q.z,t),yaw,grade:(p.y-q.y)/(q.d-p.d)};
    }
    const gates=[];
    for(let j=0;j<9;j++){
      const d=length*(.15+j*.085),p=sample(d);
      const type=j===2||j===6?'jump':j===4||i>0&&j===7?'log':'gate';
      const offset=type==='gate'?sin(i+j*2)*3.25:0;
      gates.push({...p,d,type,offset});
    }
    return {length,sample,gates};
  }
  const cube=new T.BoxGeometry(),materials=new Map();
  function box(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
    const m=new T.Mesh(cube,materials.get(c));m.scale.set(w,h,d);m.position.set(x,y,z);
    m.rotation.set(rx,ry,rz);g.add(m);return m;
  }
  // Fundir las piezas de cada modelo en una sola malla compartida.
  function merge(g){
    g.updateMatrixWorld(true);
    const pos=[],col=[],normal=[],v=new T.Vector3(),nm=new T.Matrix3();
    g.traverse(m=>{
      if(!m.isMesh)return;
      const geo=m.geometry,c=m.material.color;
      nm.getNormalMatrix(m.matrixWorld);
      for(const k of geo.index.array){
        v.fromBufferAttribute(geo.attributes.position,k).applyMatrix4(m.matrixWorld);
        pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);
        v.fromBufferAttribute(geo.attributes.normal,k).applyMatrix3(nm);
        normal.push(v.x,v.y,v.z);
      }
    });
    const geo=new T.BufferGeometry();
    for(const [key,a] of [['position',pos],['color',col],['normal',normal]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
    return new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  }
  function model(k,c){
    const key=k*4+c;
    if(models.has(key))return models.get(key);
    const g=object(),paint=colors[c],gold='#ffbd59',wood='#924938',dark='#203954';
    if(k<2){
      for(const s of k?[0]:[-.24,.24]){
        const w=k?.84:.21;
        box(g,paint,s,.045,0,w,.1,2.42);
        box(g,gold,s,.104,.72,w,.028,.22);
        box(g,dark,s,.11,-.58,w,.03,.34);
        for(const side of [-1,1])box(g,paint,s,.16,side*1.36,w,.105,.42,-side*.54);
      }
    }else if(k===2){
      for(const s of [-1,1]){
        box(g,dark,.49*s,-.46,-.48,.105,.11,3.36);
        box(g,dark,.49*s,-.32,1.29,.105,.11,.55,-.65);
        for(const z of [-1.42,-.55,.42])box(g,wood,.49*s,-.26,z,.12,.39,.14);
      }
      for(let i=0;i<9;i++)box(g,i%2?paint:wood,0,-.06,.65-i*.3,1.2,.15,.274);
      box(g,gold,0,.02,.65,1.28,.09,.16);
    }else{
      box(g,dark,0,-.62,0,3.25,.22,2.7);
      box(g,wood,0,.27,-.36,3.06,.21,1.16);
      box(g,paint,0,.62,-.95,3.15,.9,.17);
      for(const s of [-1,1]){
        for(const z of [-1.2,1.2])box(g,gold,s*1.53,.77,z,.11,2.8,.11);
        box(g,paint,s*1.53,-.21,0,.13,.82,2.54);
        box(g,gold,0,.26,s*1.22,3.2,.13,.11);
      }
      box(g,paint,0,2.15,0,3.58,.28,2.99);
      box(g,'#f1faff',0,2.34,0,3.67,.14,3.05);
      box(g,dark,0,3.25,0,.17,2,.17);
      box(g,dark,0,4.23,0,1.3,.28,.36);
    }
    const mesh=merge(g);models.set(key,mesh);return mesh;
  }
  function liftAt(t){
    const x=mix(low.x,high.x,t),z=mix(low.z,high.z,t);
    return {x,z,y:mix(ground(low.x,low.z),ground(high.x,high.z),t)+1.15+16*sin(t*PI)};
  }
  function build(){
    const g=object();world=object();world.name='Deportes de Nevada';scene.add(world);
    for(let i=0;i<3;i++){
      const c=makeCourse(i);courses.push(c);
      for(const p of c.gates){
        const q=object();q.rotation.y=p.yaw;
        const y=ground(p.x,p.z);q.position.set(p.x,y,p.z);g.add(q);
        if(p.type==='gate'){
          for(const s of [-1,1]){
            box(q,'#814338',p.offset+2.1*s,1.07,0,.1,2.8,.1);
            box(q,['#24cb9a','#3988eb','#db525b'][i],p.offset+2.42*s,2.1,0,.74,.59,.09);
          }
        }else if(p.type==='log'){
          box(q,'#894636',0,.23,0,3.6,.63,.63);
          box(q,'#fffafa',0,.58,0,3.68,.17,.72);
        }else{
          for(let n=0;n<7;n++)box(q,n%2?'#bd7746':'#d99555',0,.14+n*.136,(n-3)*.45,4,.17,.48,-.29);
          for(const s of [-1,1])box(q,'#ffe9ac',s*1.86,.59,0,.13,.12,3.35,-.29);
        }
      }
    }
    for(let i=0;i<=40;i++){
      const p=liftAt(i/40);
      if(i){
        const q=liftAt((i-1)/40);
        box(g,'#304455',(p.x+q.x)/2,(p.y+q.y)/2+4.23,p.z,hypot(p.x-q.x,p.y-q.y)+.06,.085,.085,0,0,Math.atan2(p.y-q.y,p.x-q.x));
      }
      if(i%10===0){
        const h=ground(p.x,p.z),height=p.y+5-h;
        for(const s of [-1,1])box(g,'#33525c',p.x,h+height/2,p.z+s*2.63,.32,height,.35);
        box(g,'#aa6040',p.x,p.y+4.72,p.z,.7,.58,5.99);
        box(g,'#e9fdff',p.x,p.y+5.07,p.z,.78,.14,6.22);
      }
    }
    world.add(merge(g));chair=model(3,0).clone();world.add(chair);
    tracks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#b1d3eb'}),110);
    tracks.count=0;tracks.frustumCulled=false;world.add(tracks);
    ghost=object();aim=new T.Vector3();
  }
  function decorate(g,body,w,dt){
    let gear=items.get(g);
    if(!w||w.phase!=='go'){
      if(gear?.visible){gear.visible=false;g.rotation.x=g.rotation.z=0;g.rotation.order='XYZ'}
      return;
    }
    g.rotation.order='YXZ';
    const passenger=w.seat&&!w.race,draw=!passenger;
    // Un vehículo compartido tiene una sola referencia espacial para los dos asientos.
    if(g!==hero&&run?.w.phase==='go'&&w.partner===self()&&!w.race&&w.start===run.w.start){
      g.position.copy(hero.position);g.rotation.y=hero.rotation.y;
      if(w.kind===3)g.position.x+=w.seat?1.26:-1.26;
      else{
        const d=w.seat?-1.18:1.18;
        g.position.x+=sin(pl.yaw)*d;g.position.z+=cos(pl.yaw)*d;g.position.y-=d*sin(run.w.pitch);
      }
    }
    if(draw){
      const m=model(w.kind,w.tint);
      if(!gear||gear.geometry!==m.geometry){
        if(gear)gear.removeFromParent();
        gear=m.clone();g.add(gear);items.set(g,gear);
      }
      gear.visible=true;gear.position.set(w.kind===3&&w.partner?.56:0,w.kind===2?.31:0,0);
      gear.rotation.y=w.kind===1?-PI/2:0;
    }else if(gear)gear.visible=false;
    const {to,a1,a2,l1,l2,joints}=body;
    g.rotation.x=w.pitch;g.rotation.z=-w.bank*.27;
    l1.rotation.x=l2.rotation.x=w.kind>=2?-1.38:-.36;
    a1.rotation.x=a2.rotation.x=w.kind>=2?-.75:.25;
    a1.rotation.z=w.kind===1?1.32:.38;a2.rotation.z=-a1.rotation.z;
    to.rotation.x=w.kind>=2?.05:.36;to.rotation.z=-w.bank*.21;
    if(joints)for(let i=0;i<4;i++)joints[i].value=i<2?(w.kind>=2?1.21:.68):-.28;
  }

  const available=()=>peers().map(p=>p.snow?.phase==='done'?{...p,snow:null}:p).filter(p=>p.area==='hielo'&&p.act<=1&&hypot(p.x-pl.x,p.z-pl.z)<18);
  const invitation=()=>available().find(p=>p.snow?.phase==='offer'&&p.snow.partner===self());
  const label=w=>w.race?'Carrera · '+routes[w.route]:names[w.kind]+' en pareja';
  function show(){
    const others=available().filter(p=>!p.snow);
    const friend=others.find(p=>p.id===selected)||others[0];
    selected=friend?.id||'';
    const record=state().winter42?.best?.[kind+'-'+route];
    const buttons=(arr,val,key)=>arr.map((n,i)=>'<button data-snow="'+key+i+'" aria-pressed="'+(i===val)+'">'+n+'</button>').join('');
    open('<div id="snowMenu">'+
      (others.length>1?'<div>'+others.map(p=>'<button data-snow="with-'+p.id+'" aria-pressed="'+(selected===p.id)+'">'+p.name+'</button>').join('')+'</div>':'')+
      (top?
      '<h3>Elige tu equipo</h3><div>'+buttons(names.slice(0,3),kind,'k')+'</div>'+
      '<h3>Descenso</h3><div>'+buttons(routes,route,'r')+'</div>'+
      '<small>'+Math.round(courses[route].length)+' m · '+['Verde · curvas amplias','Azul · dos troncos','Roja · curvas cerradas'][route]+
      (record?' · Récord '+(record/1000).toFixed(1)+' s':'')+'</small>'+
      '<div>'+buttons(['Coral','Turquesa','Violeta','Miel'],tint,'t')+'</div>'+
      '<p>Gira con la palanca o A/D. Atrás para frenar, adelante para acelerar. Salta los troncos y gira en el aire. Pasar entre los banderines da un impulso.</p>'+
      '<button data-snow="solo">Bajar · '+names[kind]+'</button>'+
      (friend?'<button data-snow="race">Invitar a '+friend.name+' a competir</button>'+
      (kind===2?'<button data-snow="duo">Compartir trineo</button>':''):'<small>Acérquense a la salida para competir o compartir un trineo.</small>'):'')+
      '<h3>Teleférico</h3><div><button data-snow="lift">'+(top?'Bajar al valle':'Subir a la cumbre')+'</button>'+
      (friend?'<button data-snow="together">Viajar con '+friend.name+'</button>':'')+'</div></div>');
  }
  function choose(code){
    if(code.startsWith('with-')){selected=code.slice(5);return show()}
    if(/^[krt][0-3]$/.test(code)){
      const i=+code[1];
      if(code[0]==='k')kind=i;else if(code[0]==='r')route=i;else tint=i;
      return show();
    }
    const lift=code==='lift'||code==='together',pair=['race','duo','together'].includes(code);
    const friend=pair&&available().find(p=>p.id===selected&&!p.snow);
    if(pair&&!friend){show();return toast('Tu compañero debe estar cerca y libre.')}
    close();
    const w={kind:lift?3:kind,route,tint,down:top,partner:friend?.id||'',race:code==='race',seat:false,
      bank:0,pitch:0,phase:pair?'offer':'go',start:Math.round(now()+(pair?18000:lift?0:2200)),time:0};
    state().winter42={...state().winter42,tint};save();begin(w);
  }
  function begin(w){
    finish=null;
    run={w,d:0,x:0,v:2,side:0,jump:0,vy:0,taken:0,gates:0,spin:0,tricks:0,fall:0,age:0,y:pl.y};
    hud.classList.add('onSnow');previous=0;pl.v=0;
    if(w.phase==='go')run.x=w.race?(w.seat?-.78:.78):0;
  }
  function stop(msg,place){
    if(!run)return;
    if(place)Object.assign(pl,place);
    pl.v=0;run=null;status.hidden=true;hud.classList.remove('onSnow');
    decorate(hero,rig,null);hero.rotation.set(0,pl.yaw,0,'XYZ');snap();
    if(msg)toast(msg,5);
  }
  function cancel(){
    if(!run)return;
    const w=run.w;
    const at=w.phase==='go'?(w.kind===3?dock(w.down):peak):null;
    stop('Viaje terminado',at);
  }
  function actions(){
    if(run){
      const w=run.w;
      if(w.phase==='go'&&w.seat&&!w.race&&w.kind===2)return [
        {l:'Saltar juntos',f:()=>{w.hops=((w.hops||0)+1)%256}},
        {l:'Dejar trineo',f:cancel}
      ];
      if(w.phase!=='go'||w.kind===3)return [{l:w.phase!=='go'?'Cancelar':'Volver a la estación',f:cancel},null];
      return [{l:'Saltar',f:jump},{l:'Terminar',f:cancel}];
    }
    const p=invitation();
    if(p&&p.snow.start!==seenOffer){
      if(offered!==p.snow.start){
        offered=p.snow.start;toast(p.name+' te invita · '+label(p.snow),5);
      }
      return [{l:'Aceptar · '+label(p.snow),f:()=>{
      if(p.snow.start<now())return;
      begin({...p.snow,partner:p.id,seat:true,phase:'accept'});
    }},{l:'Ahora no',f:()=>{seenOffer=p.snow.start}}];
    }
    const atTop=min(distance(peak),distance(high))<6;
    if(atTop||min(distance(base),distance(low))<6){
      const menu={l:atTop?'Deportes de nieve':'Teleférico',f:()=>{
        top=atTop;tint=state().winter42?.tint||0;show();
      }};
      if(distance(peak)<5||distance(base)<5)return [null,menu];
      return [menu,null];
    }
  }
  function jump(){
    if(!run||run.w.start>now()||run.jump>.01||run.fall>0||run.w.kind===3||run.w.seat&&!run.w.race)return;
    run.vy=6.5;run.jump=.05;sound(530,0,.09,.04,'triangle');
  }
  function paired(r,t){
    const w=r.w;
    if(!w.partner)return;
    const p=peers().find(q=>q.id===w.partner&&q.area==='hielo'),other=p?.snow;
    if(w.phase==='offer'){
      if(!p||t>w.start)return stop('Invitación cerrada');
      if(other?.phase==='accept'&&other.partner===self()&&other.start===w.start){
        w.phase='go';w.start=Math.round(t+3000);r.x=w.race?.78:0;
      }
    }else if(w.phase==='accept'){
      if(!other||other.partner!==self()||t>w.start)return stop('Invitación cerrada');
      if(other.phase==='go'){w.start=other.start;w.phase='go';r.x=w.race?-.78:0}
    }else if(!other||other.partner!==self()||other.phase==='done'){
      if(w.race)return;
      if(w.seat&&w.kind===2&&other?.phase==='done'&&other.partner===self()&&other.start===w.start&&other.time>0){
        return complete(r,w.start+other.time);
      }
      if(w.kind===3||!w.seat){w.partner='';w.seat=false}
      else stop('Has bajado del trineo',base);
    }
    return p;
  }
  function message(s){
    if(status.textContent!==s)status.textContent=s;
    status.hidden=false;
  }
  function complete(r,t){
    const w=r.w,key=w.kind+'-'+w.route;
    const s=state(),book=s.winter42??={},best=book.best??={};
    w.time=Math.round(t-w.start);
    const first=!best[key],record=first||best[key]>w.time;
    if(record)best[key]=w.time;
    if(first)s.coins+=40;
    save();sound(880,0,.35,.09,'triangle');
    const text=(w.time/1000).toFixed(1)+' s · '+(w.seat&&!w.race?'En pareja':r.gates+' puertas · '+r.tricks+' giros')+(first?' · +40 monedas':record?' · Récord':'');
    if(w.race||w.kind===2&&w.partner&&!w.seat)finish={w:{...w,phase:'done'},until:t+60000,text,shown:false};
    stop(text,base);
  }
  function step(dt){
    const r=run,w=r.w,t=now(),p=paired(r,t);
    if(!run)return;
    if(w.phase!=='go')return message(w.phase==='offer'?'Esperando a '+p.name+' · '+Math.ceil((w.start-t)/1000)+' s':'Uniéndote…');
    const elapsed=(t-w.start)/1000;
    const ride=w.kind===3,pass=w.seat&&!w.race;
    if(ride){
      const a=clamp(elapsed/25),u=w.down?1-a:a;
      const q=liftAt(u);
      pl.x=q.x+(w.partner?(w.seat?.63:-.63):0);pl.z=q.z;pl.yaw=0;r.y=q.y;
      if(a===1)return stop(w.down?'Estación del valle':'Estación de la cumbre',dock(!w.down));
      return message(elapsed<0?'Salida en '+Math.ceil(-elapsed):'Teleférico · '+Math.round(100*a)+' %');
    }
    if(pass){
      if(!p||!p.snow)return;
      pl.yaw=p.yaw;pl.x=p.x-1.2*sin(p.yaw);pl.z=p.z-1.2*cos(p.yaw);
      r.y=p.y+1.2*sin(p.snow.pitch);w.pitch=p.snow.pitch;w.bank=p.snow.bank;
      return message('Trineo con '+p.name+' · Salta los troncos');
    }
    if(w.kind===2&&!w.race&&p?.snow?.seat&&(p.snow.hops||0)!==(r.hops||0)){
      r.hops=p.snow.hops||0;jump();
    }
    const c=courses[w.route];
    const turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x;
    const drive=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick.y;
    const cur=c.sample(r.d);
    if(elapsed>=0){
      r.fall=max(0,r.fall-dt);
      const accel=3.4+cur.grade*9.8+clamp(drive,-1,1)*(drive>0?4:15);
      r.v=clamp(r.v+dt*(accel-r.v*r.v*(w.kind===2?.023:.019)-abs(turn)*.86),1,24);
      if(r.fall)r.v=2;
      r.side=mix(r.side,r.fall?0:clamp(turn,-1,1)*(w.kind===1?10:8.5),1-Math.exp(-dt*5));
      // El eje lateral apunta a la derecha visto desde detrás.
      r.x+=r.side*dt;
      if(abs(r.x)>5.65){r.x=Math.sign(r.x)*5.65;r.v*=Math.exp(-dt*3);r.side=0}
      w.bank=Math.round(r.side*10)/100;
      r.d+=r.v*dt;
      if(r.jump>0){
        r.vy-=15*dt;r.jump=max(0,r.jump+r.vy*dt);
        r.spin+=turn*dt*7;
        if(!r.jump){if(abs(r.spin)>4.6){r.tricks++;r.v+=1.5;sound(740,0,.16,.05,'triangle')}r.spin=0}
      }
      const gate=c.gates[r.taken];
      if(gate&&r.d>=gate.d){
        r.taken++;
        if(gate.type==='jump'&&abs(r.x)<2){r.vy=8.8;r.jump=1}
        if(gate.type==='log'&&abs(r.x)<2.1&&r.jump<.55){r.fall=.95;r.v=2;sound(110,0,.18,.05,'triangle')}
        if(gate.type==='gate'&&abs(r.x+gate.offset)<2.1){r.gates++;r.v+=1.7;sound(660,0,.11,.05,'triangle')}
      }
      if(r.d>=c.length)return complete(r,t);
    }
    const q=c.sample(r.d),ahead=c.sample(r.d+4);
    pl.x=q.x-cos(q.yaw)*r.x;pl.z=q.z+sin(q.yaw)*r.x;pl.yaw=q.yaw;
    r.y=ground(pl.x,pl.z)+r.jump+(w.kind===2?.26:.09);
    w.pitch=Math.round(Math.asin(clamp(q.grade,-.5,.5))*100)/100;
    r.heading=ahead.yaw;
    if(r.d-previous>.9&&r.jump===0){
      previous=r.d;
      ghost.position.set(pl.x,ground(pl.x,pl.z)+.065,pl.z);
      ghost.rotation.set(w.pitch,pl.yaw,0,'YXZ');ghost.scale.set(w.kind===1?.59:.37,.055,1.1);ghost.updateMatrix();
      tracks.setMatrixAt(trailTip++%110,ghost.matrix);tracks.count=min(tracks.count+1,110);tracks.instanceMatrix.needsUpdate=true;
    }
    message(elapsed<0?'Salida en '+Math.ceil(-elapsed)+' · '+routes[w.route]:r.fall?'¡A la nieve!':Math.round(r.v*3.6)+' km/h · '+Math.ceil(c.length-r.d)+' m · '+r.gates+' puertas');
  }

  function update(active){
    if(active&&!world)build();
    if(world)world.visible=active;
    if(!active){if(run)stop();finish=null;return}
    const t=now();
    const isLift=w=>w?.kind===3&&w.phase==='go';
    chair.visible=!isLift(run?.w)&&!peers().some(p=>isLift(p.snow));
    if(chair.visible){
      const p=liftAt(.5-.5*cos(t*PI/25000));
      chair.position.set(p.x,p.y,p.z);
    }
    if(finish){
      const other=peers().find(p=>p.id===finish.w.partner)?.snow;
      if(finish.w.race&&!finish.shown&&other?.phase==='done'&&other.partner===self()&&other.start===finish.w.start){
        finish.shown=true;
        const delta=finish.w.time-other.time;
        toast((!delta?'Empate':delta<0?'¡Ganaste!':'Segundo lugar')+' · '+finish.text,7);
      }
      if(t>finish.until)finish=null;
    }
  }
  function pose(){
    const r=run;
    if(!r||r.w.phase!=='go'){decorate(hero,rig,null);return}
    const w=r.w;
    pl.y=r.y;hero.position.set(pl.x,r.y,pl.z);
    hero.rotation.order='YXZ';
    hero.rotation.y=pl.yaw+(w.kind===1?PI/2:0)+(still()?0:r.spin);
    decorate(hero,rig,w);rod.visible=false;
    if(r.fall&&!still())hero.rotation.z=1.23*sin(PI*r.fall);
  }
  function camera(dt){
    if(!run||run.w.phase!=='go')return false;
    const r=run,ride=r.w.kind===3;
    const yaw=ride?2.38:(r.heading??pl.yaw)+(r.w.kind===2&&r.w.partner&&!r.w.race?.43:0);
    const d=ride?10:7.8;
    const x=pl.x-sin(yaw)*d,z=pl.z-cos(yaw)*d;
    const y=max(ground(x,z)+2.9,r.y+(ride?2.6:4.4));
    const k=r.age&&!ride?1-Math.exp(-dt*9):1;
    if(r.age&&!ride){
      const dx=pl.x-r.px,dz=pl.z-r.pz;
      cam.position.x+=dx;cam.position.z+=dz;aim.x+=dx;aim.z+=dz;
    }
    r.px=pl.x;r.pz=pl.z;r.age+=dt;
    cam.position.lerp(ghost.position.set(x,y,z),k);
    aim.lerp(ghost.position.set(pl.x+sin(yaw)*2,r.y+1,pl.z+cos(yaw)*2),k);
    cam.lookAt(aim);
    return true;
  }
  return {remove:g=>items.get(g)?.removeFromParent(),actions,choose,step,stop,update,pose,camera,decorate,cancel,
    get active(){return !!run},data:()=>run?.w||finish?.w||null};
}
