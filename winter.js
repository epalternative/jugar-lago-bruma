// Deportes de Nevada. La misma curva sirve para las banderas, el terreno y la bajada.
function makeWinter({T,scene,cam,hero,brush,rig,rod,pl,keys,stick,onP,ground,ridge,state,save,toast,sound,now,peers,self,open,close,snap,still}){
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
  let run=null,finish=null,world,tracks,cable,chair,ghost,aim,route=0,kind=0,tint=0,top=false;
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
  const bead=new T.SphereGeometry(1,12,8);
  function oval(g,c,x,y,z,a,b=a,d=a){
    const m=box(g,c,x,y,z,a,b,d);m.geometry=bead;return m;
  }
  function tube(g,c,r,pts,segments=12){
    const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    const m=box(g,c,0,0,0,1,1,1);
    m.geometry=new T.TubeGeometry(curve,segments,r,7,false);
  }
  // Anillos continuos con esquinas redondeadas para carrocería, cojines y cristales.
  function shell(rows,power=.66){
    const xyz=[],idx=[],n=32;
    const curve=v=>Math.sign(v)*abs(v)**power;
    rows.forEach(([y,x,z],j)=>{
      for(let i=0;i<n;i++){
        const a=i*2*PI/n;
        xyz.push(x*curve(cos(a)),y,z*curve(sin(a)));
        if(j){
          const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n;
          idx.push(u,u+n,v,v,u+n,v+n);
        }
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setIndex(idx);geo.computeVertexNormals();return geo;
  }
  function cushion(g,c,x,y,z,a,h,b){
    const m=box(g,c,x,y,z,a,h,b);
    m.geometry=shell([[-1,0,0],[-.96,.89,.89],[-.57,1,1],[.5,1,1],[.92,.91,.91],[1,0,0]],.52);
    return m;
  }
  // Fundir las piezas de cada modelo en una sola malla compartida.
  function merge(g){
    g.updateMatrixWorld(true);
    const pos=[],col=[],uv=[],normal=[],v=new T.Vector3(),nm=new T.Matrix3();
    g.traverse(m=>{
      if(!m.isMesh)return;
      const geo=m.geometry,c=m.material.color;
      nm.getNormalMatrix(m.matrixWorld);
      for(const k of geo.index.array){
        v.fromBufferAttribute(geo.attributes.position,k).applyMatrix4(m.matrixWorld);
        pos.push(v.x,v.y,v.z);uv.push((v.z+v.y*.43)*.32,(v.x+v.y)*.57);col.push(c.r,c.g,c.b);
        v.fromBufferAttribute(geo.attributes.normal,k).applyMatrix3(nm);
        normal.push(v.x,v.y,v.z);
      }
    });
    const geo=new T.BufferGeometry();
    for(const [key,a] of [['position',pos],['color',col],['normal',normal]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map:brush}));
  }
  function terminal(g,p,high){
    const q=object(),s=high?1:-1;
    q.position.set(p.x,ground(p.x,p.z),p.z);g.add(q);
    const trim=high?'#a54239':'#156968',oak='#925839',cream='#fff1c3',ink='#24394a';
    // Andén de madera y pórtico de embarque hacia la pista.
    for(let i=0;i<15;i++){
      const z=-5.93+i*.59;
      box(q,i%3?'#ad744c':'#c18a5a',0,.08,z,6.7,.22,.568);
    }
    for(const j of [-1,1]){
      for(let i=0;i<4;i++){
        const z=-5.83+i*1.39;
        tube(q,oak,.14,[[j*3,-.5,z],[j*3,1.19,z]],1);
        oval(q,'#eff9ff',j*3,1.2,z,.24,.13,.24);
      }
      for(const h of [.57,1.01])tube(q,oak,.073,[[j*3,h,-5.88],[j*3,h,-1.63]],1);
      tube(q,trim,.13,[[j*2.67,-.3,-2.05],[j*2.67,3.29,-2.05]],1);
      box(q,oak,j*2.67,3.26,-2.05,1.47,.19,.2,0,0,j*.76);
      box(q,trim,j*1.75,4.35,-2.84,4.08,.24,2.56,0,0,-j*.4);
      box(q,'#e6f4ff',j*1.75,4.54,-2.84,4.12,.22,2.61,0,0,-j*.4);
      tube(q,oak,.041,[[j*2.4,3.94,-3.78],[j*2.4,3.16,-3.78]],1);
      oval(q,'#ffcd6c',j*2.4,3.11,-3.78,.21,.29,.21);
      for(let n=0;n<3;n++)box(q,cream,j*.73,.211,-4.9+n*.82,1.42,.036,.115,0,j*.45);
    }
    box(q,oak,0,3.72,-2.88,7,.26,2.35);
    cushion(q,trim,0,3.53,-4.12,1.92,.58,.095);
    // Silueta de la cabina, cable en diagonal y monte nevado.
    box(q,cream,0,3.88,-4.25,2.48,.064,.06,0,0,s*.13);
    box(q,cream,0,3.66,-4.25,.07,.36,.07);
    cushion(q,cream,0,3.35,-4.25,.52,.31,.058);
    for(const j of [-1,1])box(q,ink,j*.22,3.42,-4.32,.36,.21,.04);
    for(const j of [-1,1])for(let k=0;k<2;k++)
      box(q,cream,j*1.2+(k?1:-1)*.14,3.31,-4.24,.065,.49,.04,0,0,k?.66:-.66);
    // Contrapeso y poleas al otro lado de la línea.
    tube(q,ink,.22,[[s*3.75,-.8,0],[s*3.75,5.68,0],[s*2.87,5.87,0]],5);
    for(const x of [3.68,4.18]){
      const wheel=box(q,ink,s*x,5.32,0,1,1,1);wheel.geometry=new T.TorusGeometry(.34,.092,6,18);
      oval(q,'#ecad53',s*x,5.32,0,.12,.12,.12);
    }
    tube(q,ink,.055,[[0,5.38,0],[3.76*s,5.72,0],[4.52*s,5.44,0],[4.57*s,.65,0]]);
  }
  function deck(g,paint,gold,ink){
    const rows=[[-1.59,.01,.31],[-1.54,.237,.24],[-1.4,.407,.135],[-1.13,.448,.053],[-.68,.412,.046],
      [0,.376,.073],[.68,.412,.046],[1.13,.448,.053],[1.4,.407,.135],[1.54,.237,.24],[1.59,.01,.31]];
    const pos=[],idx=[];
    rows.forEach(([z,w,y],i)=>{
      for(const [x,h] of [[-w,y],[w,y],[w,y-.084],[-w,y-.084]])pos.push(x,h,z);
      if(i)for(let j=0;j<4;j++){
        const a=(i-1)*4+j,b=(i-1)*4+(j+1)%4;
        idx.push(a,a+4,b,b,a+4,b+4);
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    box(g,paint,0,0,0,1,1,1).geometry=geo;
    for(const s of [-1,1]){
      tube(g,ink,.032,rows.map(([z,w,y])=>[w*s,y-.048,z]),22);
      tube(g,gold,.017,rows.map(([z,w,y])=>[w*s*.85,y+.012,z]),22);
      for(let i=0;i<2;i++)for(const j of [-1,1])
        box(g,i?gold:'#f9f3d0',j*.153,.083,s*(.82+i*.19),.362,.024,.092,0,s*j*.51);
      cushion(g,ink,0,.108,s*.31,.323,.055,.168);
      tube(g,'#ffca66',.038,[[-.1,.14,s*.31-.15],[-.1,.27,s*.31],[-.1,.14,s*.31+.15]]);
    }
    for(let j=0;j<3;j++)box(g,'#fff7ec',0,.089,0,.38,.022,.034,0,j*PI/3);
  }
  function model(k,c,solo=false){
    const key=k*4+c+(solo?16:0);
    if(models.has(key))return models.get(key);
    const g=object(),paint=colors[c],gold='#ffbd59',wood='#924938',dark='#203954';
    if(k===1)deck(g,paint,gold,dark);
    else if(k===0){
      for(const s of [-.24,.24]){
        const w=.21;
        box(g,paint,s,.045,0,w,.1,2.42);
        box(g,gold,s,.104,.72,w,.028,.22);
        box(g,dark,s,.11,-.58,w,.03,.34);
        for(const side of [-1,1])box(g,paint,s,.16,side*1.36,w,.105,.42,-side*.54);
      }
    }else if(k===2){
      const ash='#c87b42',rope='#f2ce83',pine='#efb967';
      for(const s of [-1,1]){
        const x=.53*s;
        tube(g,dark,.074,[[x,-.36,-2],[x,-.5,-1.64],[x,-.5,.68],[x,-.43,1.12],[x,-.14,1.43],[x,.22,1.43],[x,.38,1.24],[x,.32,1.06]],22);
        tube(g,ash,.058,[[x,-.41,-1.7],[x,-.41,.65],[x,-.31,1.14],[x,-.03,1.36],[x,.26,1.24]]);
        for(const z of [-1.47,-.52,.51]){
          tube(g,wood,.078,[[x,-.42,z-.14],[x,-.17,z],[x,-.06,z]],4);
          oval(g,gold,x+s*.07,-.17,z,.05);
        }
        tube(g,rope,.034,[[x,.29,1.18],[s*.46,.21,.87],[s*.32,.67,.49]]);
        tube(g,paint,.062,[[x,.03,-1.76],[x,.31,-1.82],[x,.39,-1.62],[x,.15,-.93]]);
      }
      tube(g,ash,.078,[[-.55,.32,1.19],[0,.37,1.22],[.55,.32,1.19]]);
      tube(g,dark,.055,[[-.41,.67,.49],[0,.69,.49],[.41,.67,.49]]);
      for(let i=-2;i<=2;i++)cushion(g,i%2?ash:pine,i*.25,-.085,-.5,.119,.081,1.31);
      for(const z of solo?[0]:[0,-1.17]){
        cushion(g,gold,0,.015,z,.604,.043,.51);
        cushion(g,paint,0,.067,z,.575,.073,.49);
        for(const s of [-1,1])box(g,rope,.48*s,.14,z,.026,.012,.79);
      }
      cushion(g,wood,0,.25,-1.77,.62,.25,.1);
      cushion(g,paint,0,.28,-1.69,.56,.2,.074);
      for(const s of [-1,1])oval(g,'#ff7152',s*.42,.26,-1.872,.094,.068,.03);
    }else{
      const band=(c,rows)=>{box(g,c,0,0,0,1,1,1).geometry=shell(rows)};
      band(dark,[[-.74,0,0],[-.69,1.21,.88],[-.58,1.55,1.14],[-.38,1.69,1.3]]);
      band(paint,[[-.46,1.63,1.26],[-.36,1.71,1.32],[.21,1.83,1.41],[.38,1.8,1.4],[.38,1.69,1.29],[-.4,1.57,1.19],[-.4,0,0]]);
      band('#fff0c2',[[.16,1.83,1.416],[.29,1.84,1.418]]);
      band(dark,[[.34,1.825,1.42],[.43,1.815,1.41],[.43,1.69,1.29]]);
      cushion(g,wood,0,.29,-.36,1.38,.119,.58);
      cushion(g,'#2f6472',0,.71,-.82,1.26,.44,.14);
      for(const s of [-1,1]){
        for(const j of [-1,1]){
          tube(g,dark,.064,[[s*1.37,.33,j*1.02],[s*1.41,1.18,j*1.06],[s*1.28,2.28,j*.96]]);
          tube(g,gold,.032,[[s*1.41,.36,j*1.056],[s*1.46,1.18,j*1.1],[s*1.33,2.28,j*1]]);
        }
        tube(g,paint,.071,[[s*1.8,.38,0],[s*1.87,1.16,0],[s*1.67,2.27,0]]);
        tube(g,dark,.089,[[0,2.64,s*.85],[0,3.1,s*.41],[0,3.44,0],[0,4.18,0]]);
        oval(g,gold,s*.97,-.073,1.23,.13,.13,.12);
      }
      band(dark,[[2.17,0,0],[2.17,1.71,1.31],[2.23,1.78,1.39]]);
      band(paint,[[2.22,1.775,1.39],[2.37,1.74,1.34],[2.52,1.51,1.17],[2.61,0,0]]);
      band('#f1fbff',[[2.39,1.74,1.35],[2.56,1.54,1.18],[2.68,1.17,.84],[2.72,0,0]]);
      cushion(g,dark,0,4.19,0,.58,.12,.2);
      for(const x of [-.36,.36])oval(g,'#77889c',x,4.21,.15,.16,.16,.09);
      for(const s of [-1,1])for(let i=0;i<3;i++)
        box(g,'#fff1bf',0,-.025,1.374*s,.39,.037,.029,0,0,i*PI/3);
    }
    const mesh=merge(g);
    if(solo){
      // Acortar la mitad posterior sin separar las manos del manillar.
      const points=mesh.geometry.attributes.position;
      for(let i=0;i<points.count;i++)if(points.getZ(i)<-.45)
        points.setZ(i,-.45+(points.getZ(i)+.45)*.36);
      mesh.geometry.computeVertexNormals();
    }
    if(k===3){
      const pane=new T.Mesh(shell([[.41,1.79,1.4],[1.16,1.855,1.43],[2.19,1.7,1.3]]),
        new T.MeshPhongMaterial({color:'#96e6f6',opacity:.18,transparent:true,depthWrite:false,shininess:45}));
      mesh.add(pane);
    }
    models.set(key,mesh);return mesh;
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
            tube(q,'#754536',.063,[[p.offset+2.1*s,-.42,0],[p.offset+2.1*s,2.5,0]],1);
            oval(q,'#ffcc63',p.offset+2.1*s,2.5,0,.098);
            box(q,['#24cb9a','#3988eb','#db525b'][i],p.offset+2.42*s,2.1,0,.74,.59,.09);
          }
        }else if(p.type==='log'){
          tube(q,'#854632',.36,[[-1.84,.26,0],[1.84,.26,0]],1);
          for(const s of [-1,1])oval(q,'#eeb779',1.84*s,.26,0,.027,.296,.296);
          cushion(q,'#f1faff',0,.57,0,1.81,.139,.29);
        }else{
          for(let n=0;n<7;n++)box(q,n%2?'#bd7746':'#d99555',0,.14+n*.136,(n-3)*.45,4,.17,.48,-.29);
          for(const s of [-1,1])box(q,'#ffe9ac',s*1.86,.59,0,.13,.12,3.35,-.29);
        }
      }
    }
    const line=object();
    for(let i=0;i<=40;i++){
      const p=liftAt(i/40);
      if(i){
        const q=liftAt((i-1)/40);
        tube(line,'#304455',.059,[[q.x,q.y+4.23,q.z],[p.x,p.y+4.23,p.z]],1);
      }
      if(i%10===0){
        const h=ground(p.x,p.z);
        for(const s of [-1,1]){
          tube(line,'#33525c',.19,[[p.x,h-.6,p.z+s*3],[p.x,p.y+4.72,p.z+s*2.63]],1);
          tube(line,'#547782',.11,[[p.x,p.y+3.14,p.z+s*2.66],[p.x,p.y+4.68,p.z+s*1.34]],1);
          oval(line,'#2e465e',p.x,p.y+4.55,p.z+s*.3,.34,.34,.14);
        }
        box(line,'#aa6040',p.x,p.y+4.72,p.z,.7,.58,5.99);
        box(line,'#e9fdff',p.x,p.y+5.07,p.z,.78,.14,6.22);
      }
    }
    cable=merge(line);world.add(cable);
    terminal(g,low,false);terminal(g,high,true);
    world.add(merge(g));chair=model(3,0).clone();world.add(chair);
    tracks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#bbd2de',transparent:true,opacity:.57,depthWrite:false}),110);
    tracks.count=0;tracks.frustumCulled=false;world.add(tracks);
    ghost=object();aim=new T.Vector3();
  }
  function decorate(g,body,w,dt){
    let gear=items.get(g);
    if(!w||w.phase!=='go'){
      if(gear)gear.visible=false;
      if(body.onSlope){body.onSlope=false;body.l1.rotation.z=body.l2.rotation.z=0;body.to.rotation.y=0;if(body.hd)body.hd.rotation.y=0;g.rotation.x=g.rotation.z=0;g.rotation.order='XYZ'}
      return;
    }
    body.onSlope=true;g.rotation.order='YXZ';
    const passenger=w.seat&&!w.race,draw=!passenger;
    // Un vehículo compartido tiene una sola referencia espacial para los dos asientos.
    if(g!==hero&&run?.w.phase==='go'&&w.partner===self()&&!w.race&&w.start===run.w.start){
      g.position.copy(hero.position);g.rotation.y=hero.rotation.y;
      w={...w,pitch:run.w.pitch,bank:run.w.bank};
      if(w.kind===3)g.position.x+=w.seat?1.26:-1.26;
      else{
        const d=w.seat?-1.18:1.18;
        g.position.x+=sin(pl.yaw)*d*cos(run.w.pitch);g.position.z+=cos(pl.yaw)*d*cos(run.w.pitch);g.position.y-=d*sin(run.w.pitch);
      }
    }
    const boarding=w.kind===3&&!still()?clamp((now()-w.start)/1350):1;
    const approach=1-boarding*boarding*(3-2*boarding);
    if(draw){
      const m=model(w.kind,w.tint,w.kind===2&&(!w.partner||w.race));
      if(!gear||gear.geometry!==m.geometry){
        if(gear)gear.removeFromParent();
        gear=m.clone();g.add(gear);items.set(g,gear);
      }
      // El vehículo conserva su medida en metros, incluso con avatares de estatura distinta.
      if(w.kind>=2)gear.scale.set(1/g.scale.x,1/g.scale.y,1/g.scale.z);
      gear.visible=true;

      gear.position.set(w.kind===3&&w.partner?.63/g.scale.x:0,w.kind===2?.25/g.scale.y:0,0);
      if(w.kind===3){
        gear.position.z=approach*3.95/g.scale.z;
        gear.position.y=approach*.93/g.scale.y;
      }
      gear.rotation.y=w.kind===1?-PI/2:0;
    }else if(gear)gear.visible=false;
    const {to,a1,a2,l1,l2,joints}=body;
    g.rotation.x=w.kind===1?w.bank*.21:w.pitch;
    g.rotation.z=w.kind===1?w.pitch:-w.bank*(w.kind===2?.09:.27);
    l1.rotation.x=l2.rotation.x=w.kind===2?-1.49:w.kind===3?-1.38:-.36;
    a1.rotation.x=a2.rotation.x=w.kind===2?-1.14:w.kind===3?-.75:.25;
    a1.rotation.z=w.kind===1?1.32:w.kind===2?.09:.38;a2.rotation.z=-a1.rotation.z;
    to.rotation.x=w.kind>=2?.05:.36;to.rotation.z=-w.bank*.21;
    if(w.kind===1){
      body.hd.rotation.y=-1.04;to.rotation.y=-.46;to.rotation.x=.19;
      l1.rotation.z=.32;l2.rotation.z=-.32;
      a1.rotation.z=1.04+.21*w.bank;a2.rotation.z=-1.04+.21*w.bank;
    }
    if(w.kind===2){
      to.rotation.x=.19;if(body.hd)body.hd.rotation.y=-.32*w.bank;
      a1.rotation.x=-1.33+w.bank*.3;a2.rotation.x=-1.33-w.bank*.3;
    }
    if(joints)for(let i=0;i<4;i++)joints[i].value=i<2?(w.kind===2?.57:w.kind===3?1.21:.68):-.28;
    if(approach>0){
      const stride=sin(PI*boarding*6)*.58,walk=clamp(approach*5);
      l1.rotation.x=mix(-1.38,stride,walk);l2.rotation.x=mix(-1.38,-stride,walk);
      a1.rotation.x=mix(-.75,-stride,walk);a2.rotation.x=mix(-.75,stride,walk);
      if(joints)joints[0].value=joints[1].value=1.21-walk;
    }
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
      '<p>Gira con la palanca o A/D. Atrás para frenar, adelante para acelerar. '+(kind!==0?'El equipo sigue la pista. Dirige la punta entre las banderas y salta los troncos.':'Salta los troncos y gira en el aire.')+' Pasar entre los banderines da un impulso.</p>'+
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
      if(w.phase!=='go')return [{l:'Cancelar',f:cancel},null];
      if(w.kind===3)return [{l:'Volver a la estación',f:cancel},{l:run.panorama?'Ver cabina':'Ver paisaje',f:()=>{
        run.panorama=!run.panorama;run.az=0;run.el=0;run.manual=false;
      }}];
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
    const text=(w.time/1000).toFixed(1)+' s · '+(w.seat&&!w.race?'En pareja':r.gates+' puertas'+(w.kind!==0?'':' · '+r.tricks+' giros'))+(first?' · +40 monedas':record?' · Récord':'');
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
      const a=clamp((elapsed-1.6)/22),s=a*a*(3-2*a),u=w.down?1-s:s;
      r.transit=a;
      const q=liftAt(u);
      pl.x=q.x+(w.partner?(w.seat?.63:-.63):0);const enter=still()?1:clamp(elapsed/1.35);
      r.walk=1-enter*enter*(3-2*enter);
      pl.z=q.z-3.95*r.walk;pl.yaw=0;r.y=q.y-.93*r.walk;
      if(elapsed>=25)return stop(w.down?'Estación del valle':'Estación de la cumbre',{x:q.x,z:q.z-4.85});
      return message(elapsed<0?'Salida en '+Math.ceil(-elapsed):a===0?'Embarcando…':a===1?'Llegada a la estación':!r.manual&&a<.35?'Arrastra para mirar alrededor':'Teleférico · '+Math.round(100*s)+' %');
    }
    if(pass){
      if(!p||!p.snow)return;
      const k=r.follow?1-Math.exp(-dt*14):1;
      const diff=p.yaw-pl.yaw;
      pl.yaw+=Math.atan2(sin(diff),cos(diff))*k;
      w.pitch=mix(w.pitch,p.snow.pitch,k);w.bank=mix(w.bank,p.snow.bank,k);
      pl.x=mix(pl.x,p.x-1.18*sin(p.yaw)*cos(p.snow.pitch),k);
      pl.z=mix(pl.z,p.z-1.18*cos(p.yaw)*cos(p.snow.pitch),k);
      r.y=mix(r.y,p.y+1.18*sin(p.snow.pitch),k);r.follow=true;
      return message('Trineo con '+p.name+' · Salta los troncos');
    }
    if(w.kind===2&&!w.race&&p?.snow?.seat&&(p.snow.hops||0)!==(r.hops||0)){
      r.hops=p.snow.hops||0;jump();
    }
    const c=courses[w.route];
    const sled=w.kind===2,board=w.kind===1;
    const input=clamp((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,-1,1);
    const turn=sled||board?Math.sign(input)*clamp((abs(input)-.08)/.92):input;
    const drive=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick.y;
    const cur=c.sample(r.d);
    if(elapsed>=0){
      r.fall=max(0,r.fall-dt);
      const accel=3.4+cur.grade*9.8+clamp(drive,-1,1)*(drive>0?4:15);
      r.v=clamp(r.v+dt*(accel-r.v*r.v*(w.kind===2?.023:.019)-abs(turn)*.86),1,24);
      if(r.fall)r.v=2;
      const steer=sled?min(6.6,r.v*.49):w.kind===1?10:8.5;
      const response=sled?(turn?7:12):board?(turn?6:9):5;
      r.side=mix(r.side,r.fall?0:turn*steer,1-Math.exp(-dt*response));
      // El eje lateral apunta a la derecha visto desde detrás.
      r.x+=r.side*dt;
      if(abs(r.x)>5.65){r.x=Math.sign(r.x)*5.65;r.v*=Math.exp(-dt*3);r.side=0}
      w.bank=Math.round(r.side*10)/100;
      r.d+=r.v*dt;
      if(r.jump>0){
        r.vy-=15*dt;r.jump=max(0,r.jump+r.vy*dt);
        if(w.kind===0)r.spin+=turn*dt*7;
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
    if(sled||board){
      // La posición lateral se mide hacia la derecha de pantalla (−X local).
      const steer=clamp(Math.atan2(r.side,max(1,r.v)),-.61,.61);
      pl.yaw-=steer;
      r.heading=q.yaw-steer*.32;
    }
    r.y=ground(pl.x,pl.z)+r.jump+(sled?.32:board?.13:.09);
    if(!sled&&!board){
      w.pitch=Math.round(Math.asin(clamp(q.grade,-.5,.5))*100)/100;
      r.heading=ahead.yaw;
    }
    else{
      const x=sin(pl.yaw),z=cos(pl.yaw);
      const grade=(ground(pl.x-x,pl.z-z)-ground(pl.x+x,pl.z+z))*.5;
      w.pitch=clamp(Math.atan(grade),-.69,.69);
    }
    if(r.d-previous>.9&&r.jump===0){
      previous=r.d;
      for(const offset of sled?[-.53,.53]:w.kind===0?[-.24,.24]:[0]){
        const x=pl.x+cos(pl.yaw)*offset,z=pl.z-sin(pl.yaw)*offset;
        ghost.position.set(x,ground(x,z)+.066,z);
        ghost.rotation.set(w.pitch,pl.yaw,0,'YXZ');ghost.scale.set(w.kind===1?.57:.109,.033,1.22);
        ghost.updateMatrix();tracks.setMatrixAt(trailTip++%110,ghost.matrix);
        tracks.count=min(tracks.count+1,110);
      }
      tracks.instanceMatrix.needsUpdate=true;
    }
    message(elapsed<0?'Salida en '+Math.ceil(-elapsed)+' · '+routes[w.route]:r.fall?'¡A la nieve!':Math.round(r.v*3.6)+' km/h · '+Math.ceil(c.length-r.d)+' m · '+r.gates+' puertas');
  }

  function update(active){
    if(active&&!world)build();
    if(world){world.visible=active;cable.visible=!run?.panorama}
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
    if(r.fall&&!still())hero.rotation.z=(w.kind===2?.14:1.23)*sin(PI*r.fall);
  }
  function orbit(dx,dy){
    if(!run||run.w.phase!=='go'||run.w.kind!==3)return false;
    run.az=(run.az||0)-dx*.007;
    run.el=clamp((run.el||0)+dy*.005,-.46,.72);
    run.manual=true;return true;
  }
  function camera(dt){
    if(!run||run.w.phase!=='go')return false;
    const r=run,ride=r.w.kind===3;
    const duo=r.w.kind===2&&r.w.partner&&!r.w.race;
    if(ride){
      const dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0)+stick.x;
      const dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0)+stick.y;
      if(abs(dx)+abs(dy)>.06)orbit(dx*dt*220,dy*dt*135);
      if(!r.manual&&!still())r.az=(r.panorama?.094:.53)*sin(PI*(r.transit||0));
    }
    const yaw=ride?(r.w.down?2.23:4.05)+(r.az||0):(r.heading??pl.yaw)+(r.w.kind===2?.075:0);
    const narrow=cam.aspect<.84;
    // El punto de seguimiento es el centro del vehículo, también para el pasajero.
    const offset=duo?(r.w.seat?.59:-.59):0;
    const cx=pl.x+offset*sin(pl.yaw)*cos(r.w.pitch)+(ride&&r.w.partner?(r.w.seat?-.63:.63):0);
    const cz=pl.z+offset*cos(pl.yaw)*cos(r.w.pitch),cy=r.y-offset*sin(r.w.pitch);
    if(ride){
      const eye=cy+1.34+.93*(r.walk||0);
      if(r.panorama){
        const a=-PI/2-.09+(r.az||0),pitch=.23+(r.el||0);
        cam.position.set(cx+sin(a)*2.54,eye,cz+cos(a)*2.54);
        cam.lookAt(cx+sin(a)*30,eye-28*Math.tan(pitch),cz+cos(a)*30);
      }else{
        const d=(narrow?15:12.4)+4*sin(PI*(r.transit||0)),pitch=.24+(r.el||0);
        const x=cx-sin(yaw)*d*cos(pitch),z=cz-cos(yaw)*d*cos(pitch);
        cam.position.set(x,max(ground(x,z)+1.8,eye+sin(pitch)*d),z);
        cam.lookAt(cx,eye,cz);
      }
      return true;
    }
    const d=duo?(narrow?10:8.4):r.w.kind===2?(narrow?9:7.4):7.8;
    const x=cx-sin(yaw)*d,z=cz-cos(yaw)*d;
    const y=max(ground(x,z)+2.9,cy+(ride?2.62:duo?5.95:r.w.kind===2?5.18:4.4));
    const k=r.age&&!ride?1-Math.exp(-dt*9):1;
    if(r.age&&!ride){
      const dx=cx-r.px,dz=cz-r.pz;
      cam.position.x+=dx;cam.position.z+=dz;aim.x+=dx;aim.z+=dz;
    }
    r.px=cx;r.pz=cz;r.age+=dt;
    cam.position.lerp(ghost.position.set(x,y,z),k);
    const lead=ride?0:duo?1.15:2;
    aim.lerp(ghost.position.set(cx+sin(yaw)*lead,cy+(ride?1.54:1),cz+cos(yaw)*lead),k);
    cam.lookAt(aim);
    return true;
  }
  return {orbit,remove:g=>items.get(g)?.removeFromParent(),actions,choose,step,stop,update,pose,camera,decorate,cancel,
    get active(){return !!run},data:()=>run?.w||finish?.w||null};
}
