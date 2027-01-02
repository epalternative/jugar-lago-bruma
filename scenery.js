// Decoración local. No cambia la semilla de los mapas ni el sistema de colisiones.
function makeScenery({T, scene, P, mk, box, cyl, height, hash, PZ, IX, PX, PTZ, FZ, MZ, HZ,
  CABIN, ENTRY, lampAt, shoreR, still, ring, phone, marY}) {
  const {sin, cos, PI} = Math;
  const zones = {};
  const group = (area) => {
    const g = new T.Group();
    g.visible = false;
    zones[area] = g;
    scene.add(g);
    return g;
  };
  const lake = group('lago'), ice = group('hielo'), port = group('puerto'),
    sea = group('mar'), pirate = group('pirata'), fair = group('feria'), home = group('casa');
  const pebble = new T.IcosahedronGeometry(1, 0);
  const oval = new T.SphereGeometry(1, 8, 5);
  const batch = (g, parts, shadows = false) => {
    const m = mk(parts, 0);
    m.castShadow = shadows;
    g.add(m);
    return m;
  };
  // Grupos de plantas, piedras y nenúfares en bahías poco profundas.
  const banks = [], pads = [];
  for (let i = 0; i < (phone ? 72 : 132); i++) {
    const a = i * 2.39996, r = shoreR(a), x = cos(a)*r, z = sin(a)*r;
    if (Math.abs(x)<6 && z>0) continue;
    const y = height(x,z);
    if (Math.abs(y)>0.9) continue;
    for (let j=0;j<5;j++) {
      const b = j*2.4+i, u=x+cos(b)*.78, v=z+sin(b)*.78, h=height(u,v);
      const s = .14 + hash(i,j+100)*.37;
      banks.push(P(pebble,['#85716b','#aa9786','#647d7b'][j%3],u,h,v,0,b,0,s,s*.7,s*.85));
      if (j<3 && i%3) {
        const l = .55+hash(j,i)*.68;
        banks.push(P(cyl(.012,.04,l,4),'#83943b',u,h+l*.45,v,0,0,.13),
          P(cyl(.055,.052,.26,6),'#9c5930',u-.13*l,h+l-.08,v,0,0,.13));
        for(const k of [-1,1]) banks.push(P(pebble,'#76ac54',u+.15*k,h+.34,v,0,b,k*-.38,.095,.48,.05));
      }
      if(i%3===0) {
        const px = u-cos(a)*(2+j*.6), pz = v-sin(a)*(2+j*.6);
        if(height(px,pz)>-.08) continue;
        pads.push(P(cyl(s,s,.035,10),'#53a86a',px,.04,pz));
        if (j===2) for(let p=0;p<7;p++) {
          const angle=p*PI*2/7;
          pads.push(P(pebble,p%2?'#ff9eb3':'#fff2d7',px+.095*sin(angle),.15,pz+.095*cos(angle),0,angle,0,.065,.095,.15));
        }
      }
    }
  }
  batch(lake,banks);
  const lilies = batch(lake,pads);
  // Nudos, cuerda floja entre postes y dos salvavidas junto a la entrada.
  const pier=[];
  for(const [x,y,z,u,v,w] of [[-9.2,4.6,13.6,3.6,4.2,13],[3.6,4.2,13,11.5,4.7,10.4]]) {
    const rope=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(f=>
      new T.Vector3(x+(u-x)*f,y+(v-y)*f+2.47-.75*sin(PI*f),PZ+z+(w-z)*f)));
    pier.push(P(new T.TubeGeometry(rope,16,.025,5),'#6d4938'));
  }
  for(const [x,y,z] of [[-9.2,4.6,13.6],[3.6,4.2,13],[11.5,4.7,10.4]]) {
    pier.push(P(cyl(.059,.08,y+1.15,6),'#825239',x,(y+3.82)*.5,PZ+z));
  }
  for(const side of [-1,1]) {
    for(let i=0;i<6;i++) {
      const z=PZ+1-i*5.2;
      for(let j=0;j<3;j++) pier.push(P(cyl(.225,.225,.049,9),'#e9c383',side*2.05,1.88+j*.058,z));
      if (i===0 || i===3) continue;
      const line = new T.CatmullRomCurve3([0,.5,1].map(t=>new T.Vector3(side*2.05,1.96-.31*sin(t*PI),z-t*5.2)));
      pier.push(P(new T.TubeGeometry(line,8,.038,5),'#d9b578'));
    }
    for(let k=0;k<8;k++) pier.push(P(new T.TorusGeometry(.32,.085,6,4,PI/4),
      k%2?'#fff4dc':'#e55335',side*2.05,1.67,PZ+1.26,0,0,k*PI/4));
  }
  batch(lake,pier,true);
  const bottle = batch(lake,[
    P(cyl(.13,.135,.43,9),'#269585',0,.23,0),
    P(cyl(.057,.134,.14,9),'#409f8c',0,.51,0),
    P(cyl(.06,.06,.12,9),'#307b6c',0,.62,0),
    P(cyl(.059,.056,.095,9),'#d58e51',0,.717,0),
    P(cyl(.14,.14,.19,9),'#fff2ba',0,.26,0),
    P(oval,'#d85538',0,.26,.134,0,0,0,.052,.055,.022),
  ]);
  bottle.position.set(-5.35,1.55,PZ-32);
  let food=0;
  const grain=batch(lake,Array.from({length:17},(_,i)=>P(pebble,'#ffdf8f',
    (hash(i,10)-.5)*.84,0,(hash(i,11)-.5)*1.13,0,i,0,.044)));
  const ducks=[];
  for(let i=0;i<5;i++) {
    const down=i?'#ffcb52':'#f5ede1', head=i?down:'#206357';
    const duck=batch(lake,[
      P(oval,down,0,0,0,0,0,0,.3,.26,.49),
      P(oval,head,0,.32,.32,0,0,0,.23,.23,.22),
      P(oval,'#ff8838',0,.28,.53,0,0,0,.13,.058,.145),
      ...[-1,1].flatMap(s=>[P(oval,'#221f32',s*.156,.38,.47,0,0,0,.036),
        P(oval,i?'#f7a936':'#957258',s*.22,.06,-.08,.16,0,0,.11,.17,.33)]),
    ]);
    duck.scale.setScalar(i?.71:1.3);
    ducks.push(duck);
  }
  // Guirnaldas de luces que siguen la curva del cable.
  function festoon(g,x0,y,z,width,count,colors) {
    const line=[], bulbs=[];
    for(let i=0;i<=count;i++){
      const f=i/count, x=x0+width*f, h=y-1.15*sin(f*PI);
      line.push(new T.Vector3(x,h,z));
      bulbs.push(P(oval,colors[i%colors.length],x,h-.16,z,0,0,0,.14,.19,.14));
    }
    batch(g,[P(new T.TubeGeometry(new T.CatmullRomCurve3(line),count,.032,4),'#4c4144')]);
    const m=batch(g,bulbs);
    m.material=new T.MeshBasicMaterial({vertexColors:true});
    return m;
  }
  const fairLights=[];
  for(let k=0;k<3;k++) {
    const z=FZ+76-k*14;
    fairLights.push(festoon(fair,-8,8,z,16,18,['#ff835c','#ffe986','#85ffdc','#ffa2d5']));
    const posts=[];
    for(const s of [-1,1]) {
      posts.push(P(cyl(.087,.14,6,8),'#953f4e',s*8,5,z),P(oval,'#ffc846',s*8,8.1,z,0,0,0,.23));
      for(let j=0;j<6;j++) posts.push(P(cyl(.145,.145,.29,8),'#fff5d8',s*8,2.6+j*.86,z));
    }
    batch(fair,posts);
  }
  const crystals=[];
  for(let i=0;i<25;i++){
    const x=ENTRY.x+(i%2?1:-1)*(6+hash(i,61)*6), z=ENTRY.z-4-hash(i,62)*14;
    const h=.35+hash(i,63)*1.5;
    crystals.push(P(cyl(.025,.31,h,5),i%2?'#73cedc':'#b6adf5',x,height(x,z)+h*.42,z,.13,0,.3*sin(i*4)));
  }
  const gems=batch(ice,crystals);
  gems.material=new T.MeshPhongMaterial({vertexColors:true,shininess:55,emissive:0x144778});
  const plants=[];
  for(let i=0;i<58;i++){
    const x=(i%2?1:-1)*(9+hash(i,11)*32), z=PTZ+17+hash(i,7)*44, y=height(x,z);
    if(y<.45) continue;
    for(let j=0;j<8;j++){
      const a=j*2.4, size=.42+hash(i,j)*.84;
      const leaf=P(pebble,['#0d8165','#61b954','#a4cb52','#2b9567'][j%4],
        x+sin(a)*size*.42,y+.28,z+cos(a)*size*.42,0,a,0,.26,.09,size*.66);
      leaf.m.premultiply(new T.Matrix4().makeTranslation(0,.13*sin(i+j),0));
      plants.push(leaf);
    }
    plants.push(P(pebble,'#ed7043',x,y+.66,z,.5,0,0,.16,.37,.14));
  }
  batch(pirate,plants);
  // Redes de pesca tendidas en el lado de babor del muelle de Puerto Marea.
  const net=[];
  for(let i=0;i<=14;i++) {
    const f=i/14, z=-6-6*f, top=2.45-.41*sin(PI*f);
    net.push(P(cyl(.013,.013,1.65,4),'#a5d1b3',PX+1.78,top-.82,z));
    if(!(i%2)) net.push(P(oval,i%4?'#ed6237':'#ffebaa',PX+1.78,top,z,0,0,0,.109,.143,.109));
  }
  for(let j=0;j<6;j++) {
    const rope=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(f=>
      new T.Vector3(PX+1.78,2.45-.41*sin(PI*f)-j*.33,-6-6*f)));
    net.push(P(new T.TubeGeometry(rope,12,.019,4),'#d5c38c'));
  }
  for(const z of [-6,-12]) net.push(P(cyl(.105,.15,3.3,7),'#8c6241',PX+1.78,1.08,z));
  const netMesh=batch(port,net);
  // Delfines. Cada salto recorre una parábola y el hocico sigue la velocidad.
  const pod=[];
  for(let i=0;i<3;i++) {
    const blue=['#326e88','#457998','#38738c'][i];
    const g=batch(sea,[
      P(oval,blue,0,0,.16,0,0,0,.39,.4,1.19),
      P(oval,'#b3e4db',0,-.18,.34,0,0,0,.34,.25,.96),
      P(oval,blue,0,-.1,1.29,0,0,0,.165,.095,.42),
      P(pebble,blue,0,.46,-.14,-.5,0,0,.085,.42,.29),
      P(oval,blue,0,0,-.84,0,0,0,.194,.2,.67),
      ...[-1,1].flatMap(s=>[
        P(oval,'#1a2438',s*.211,.04,1.10,0,0,0,.043),
        P(pebble,blue,s*.46,-.19,.25,0,s*.5,-s*.25,.4,.06,.18),
        P(pebble,blue,s*.29,0,-1.4,0,s*.34,0,.39,.08,.25),
      ]),
    ]);
    g.scale.setScalar(i?.78:1);
    pod.push(g);
  }
  // Gaviotas del puerto y albatros en alta mar.
  const birds=[];
  for (const g of [port,sea,pirate]) for(let i=0;i<5;i++) {
    const body = batch(g,[P(oval,'#f7f4dc',0,0,0,0,0,0,.1,.1,.33),
      P(pebble,'#f4b938',0,.015,.34,0,0,0,.065,.05,.14)]);
    for(const s of [-1,1]){
      const wing=batch(body,[P(pebble,'#f4f3e9',s*.39,.08,0,0,0,s*.19,.48,.055,.21),
        P(pebble,'#344758',s*.85,.14,-.08,0,s*.35,0,.27,.038,.11)]);
      wing.userData.side=s;
    }
    birds.push({body,i,g});
  }
  // Partículas de luz y humo con una sola textura suave.
  const c=document.createElement('canvas');
  c.width=c.height=64;
  const ctx=c.getContext('2d'), grad=ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [t,a] of [[0,1],[.22,.64],[.55,.19],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(c);
  function halo(g,color,add=false) {
    const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,
      blending:add?T.AdditiveBlending:T.NormalBlending}));
    g.add(s);
    return s;
  }
  const lamps = lampAt.map(p=>{
    const s=halo(lake,0xffb55a,true);
    s.position.copy(p); s.position.y+=.08;
    s.scale.setScalar(3.25);
    return s;
  });
  const smoke=[];
  function plume(g,x,y,z) {
    for(let i=0;i<6;i++) smoke.push({m:halo(g,0xfff0db),x,y,z,i});
  }
  plume(lake,14.07,7.80,PZ+13.86);
  plume(ice,CABIN.x,height(CABIN.x,CABIN.z)+5.6,CABIN.z);
  plume(scene,0,0,0);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.85,1.25).rotateX(-PI/2),
    new T.MeshBasicMaterial({color:0x392339,map,transparent:true,opacity:.48,depthWrite:false}));
  scene.add(shadow);
  const dust = [];
  for(let i=0;i<24;i++) {
    const s=halo(home,0xffefba,true);
    s.scale.setScalar(.07+hash(i,5)*.08);
    s.position.set(hash(i,3)*9-4.5,hash(i,4)*3,HZ-4+hash(i,8)*7);
    dust.push(s);
  }
  const burst = Array.from({length:18},()=>halo(scene,0xffce5a,true));
  // Un solo lote para las dos franjas de espuma. Las crestas se quedan donde
  // pasó el casco y se abren hacia los lados aunque el bote ya esté girando.
  const foamCount = phone ? 24 : 42;
  const foam = new T.InstancedMesh(pebble, new T.MeshBasicMaterial({
    transparent:true, opacity:.68, color:0xd6fff4, depthWrite:false,
  }), foamCount);
  const wakes = Array.from({length:foamCount/2},()=>({age:3}));
  const crest = new T.Object3D();
  let lastBoat = null, wakeIndex = 0, wakeDistance = 0;
  foam.frustumCulled = false;
  foam.visible = false;
  scene.add(foam);
  function wakeStep(area, pl, boat, dt, quality) {
    if (still || quality===3 || (area!=='puerto' && area!=='lago')) {
      if (foam.visible) for (const wave of wakes) wave.age=3;
      foam.visible = false;
      lastBoat = null;
      wakeDistance=0;
      return;
    }
    if (!boat && !foam.visible) { lastBoat=null; return; }
    if (boat && lastBoat && lastBoat.area===area) {
      const dx=pl.x-lastBoat.x, dz=pl.z-lastBoat.z, d=Math.hypot(dx,dz);
      if (d<2 && d>dt*1.1 && (wakeDistance+=d)>.47) {
        wakeDistance=0;
        Object.assign(wakes[wakeIndex++%wakes.length], {
          area, age:0, x:pl.x-dx/d*1.42,z:pl.z-dz/d*1.42,yaw:Math.atan2(dx,dz),
        });
      }
    }
    lastBoat=boat?{x:pl.x,z:pl.z,area}:null;
    let i=0;
    for(const wave of wakes) {
      if((wave.age+=dt)>1.6 || wave.area!==area)continue;
      const f=wave.age/1.6, offset=.48+1.65*f;
      for(const side of [-1,1]) {
        crest.position.set(wave.x+side*cos(wave.yaw)*offset,.078+.045*sin(f*PI),wave.z-side*sin(wave.yaw)*offset);
        crest.rotation.y=wave.yaw-side*.44;
        crest.scale.set(.105*(1-f),.05*(1-f),(.34+f*.38)*(1-f));
        crest.updateMatrix();
        foam.setMatrixAt(i++,crest.matrix);
      }
    }
    foam.visible=!!i;
    foam.count=i;
    if (i) foam.instanceMatrix.needsUpdate=true;
  }
  let displayTime=0, wake=0, lastTime;
  function step({area,pl,time,dt,night,rain,quality,house,mode,hero,boat,swimming,rarity,tide,storm,sharedTime}) {
    const synced=Number.isFinite(sharedTime);
    still=document.body.classList.contains('lago-calm');
    const t=still?0:synced?sharedTime:time;
    // El tiempo de la comida sigue transcurriendo incluso en otra isla o pestaña.
    const elapsed = synced && Number.isFinite(lastTime) ? Math.max(0,sharedTime-lastTime) : dt;
    lastTime=sharedTime;
    food=Math.max(0,food-elapsed);
    wakeStep(area,pl,boat,dt,quality);
    for(const a in zones)zones[a].visible=a===area;
    shadow.visible=hero.visible && !boat && !swimming && !['title','viaje','edit'].includes(mode) && area!=='mar';
    if(shadow.visible) {
      shadow.position.set(pl.x,pl.y+.028,pl.z);
      shadow.rotation.y=hero.rotation.y;
    }
    if (lake.visible) {
      bottle.rotation.y=sin(t*.93)*.27;
      const feeding=Math.min(1,food/3,(12-food)/3);
      const blend=feeding*feeding*(3-2*feeding);
      grain.visible=food>3;
      grain.position.set(-3.3,.08+.014*sin(t*5),PZ-7);
      grain.scale.setScalar(Math.min(1,Math.max(0,food-3)));
      lilies.position.y=.015*sin(t*1.8);
      for(const s of lamps) s.material.opacity=night*.87;
      for(const [i,duck] of ducks.entries()){
        const a=t*.133-i*.22, b=i*1.28;
        const x=(-9+cos(a)*3.9)*(1-blend)+(-3.5+.67*sin(b))*blend;
        const z=PZ-7+sin(a)*2.25*(1-blend)+.94*cos(b)*blend;
        duck.position.set(x,.135+.044*sin(t*3+i),z);
        const yaw=Math.atan2(-3.9*sin(a),2.25*cos(a)), diff=b+PI-yaw;
        duck.rotation.set(.05*sin(t*4+i)+blend*.56*Math.max(0,sin(t*4+i)),
          yaw+Math.atan2(sin(diff),cos(diff))*blend,.065*sin(t*3.5-i),'YXZ');
      }
      if(!still && (wake-=dt)<0 && quality<3) {
        const p=ducks[0].position;
        ring(p.x,p.z,.55,1.85); wake=.83;
      }
    }
    if(ice.visible) gems.material.emissiveIntensity=.19+night*(.9+.22*sin(t*1.7));
    if(port.visible) netMesh.position.y=-tide;
    if(sea.visible) pod.forEach((g,i)=>{
      const a=(t+1.5-i*.51)%14, x=16+i*2.1, z=MZ+7-a*7;
      g.visible=!still && a>=0 && a<3.1 && storm<.45;
      if(!g.visible) return;
      g.position.set(x,marY(x,z)+3.15-4.9*(a-1.53)**2,z);
      g.rotation.set(-Math.atan2(-9.8*(a-1.53),7),PI,0,'YXZ');
    });
    if(fair.visible) fairLights.forEach((m,i)=>m.material.color.setScalar(.92+.55*night+.24*sin(t*3+i)));
    if(home.visible) dust.forEach((s,i)=>{
      s.position.y=1.65+1.35*sin(i*4.1+t*.17);s.material.opacity=.32+.26*sin(t*.85+i);
    });
    for(const {m,x,y,z,i} of smoke) {
      const own=m.parent===scene;
      m.visible=(own ? !!house?.visible : m.parent.visible) && quality<3 && !still;
      if(!m.visible) continue;
      const f=(t*.19+i/6)%1;
      if(own) m.position.set(1.51,5.55,-.96).applyMatrix4(house.matrixWorld);
      else m.position.set(x,y,z);
      m.position.x+=f*f*2+.22*sin(t+f*6);
      m.position.y+=f*3.5;
      m.scale.setScalar(.62+f*2.8);
      m.material.opacity=(1-f)*.54*(1-rain*.75);
    }
    for(const {body,i,g} of birds) {
      body.visible=quality<3 || i<2;
      if(!g.visible || !body.visible) continue;
      const a=t*.16+i*1.15, r=11+i*2;
      body.position.set((g===port?PX:0)+r*cos(a),9+i*.76+sin(a*3), (g===port?4:g===sea?MZ:PTZ+60)+r*sin(a));
      body.rotation.y=-a;
      for(const w of body.children) w.rotation.z=w.userData.side*(.15+.5*sin(t*5.4+i)*Math.max(0,sin(a*3)));
    }
    displayTime=mode==='show'?displayTime+dt:0;
    for(let i=0;i<burst.length;i++) {
      const s=burst[i], f=displayTime-(i%6)*.055;
      s.visible=!still && mode==='show' && f>0 && f<1.7 && (rarity>=4 || i<6);
      if(!s.visible) continue;
      const a=i*2.4;
      s.position.set(pl.x+cos(a)*f*1.5,pl.y+2.15+f*(2.5+i%4*.45)-f*f*2.6,pl.z+sin(a)*f*1.5);
      s.scale.setScalar(.08+(rarity>=4?.36:.12)*sin(f*1.84));
      s.material.opacity=Math.max(0,1-f/1.7);
    }
  }
  return {step,feed:()=>{if(food<3)food=12}};
}
