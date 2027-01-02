// Interior de la cabaña. Las notas consultan los mismos encargos que el mapa.
function lakeDistance(state,d){
  return state.softGuide?(d<10?'Muy cerca':d<35?'Cerca':'Lejos'):Math.ceil(d)+' m';
}
function makeGuideCabin({meters,toggleMeters,T,scene,hero,rod,walk,keys,stick,tone,still,notes,follow}){
  const hud=document.getElementById('hud'),room=new T.Scene(),eye=new T.OrthographicCamera(-6,6,4,-4,.1,80);
  room.name='Cabaña guía';room.background=new T.Color(0x143d41);
  const ui=document.createElement('div');ui.id='guideRoom';ui.hidden=true;
  ui.innerHTML='<div class="guideSign">Cabaña guía<small>Toca un objeto o acércate para leer</small></div><div class="guidePins"></div><div class="guideNote" hidden></div>';
  hud.append(ui);
  const pins=ui.children[1],paper=ui.children[2];
  const stations=[
    ['neighbors','Tablón',-2.64,-2.4,2.7],['events','Calendario',2.64,-2.4,2.7],
    ['routes','Mapa',-2.78,1.7,1.43],['work','Recetario',2.78,1.7,1.43]
  ].map(([id,title,x,z,h])=>{
    const b=document.createElement('button');b.type='button';b.dataset.pin=id;b.textContent=title;
    pins.append(b);
    const q={id,title,x,z,b,point:new T.Vector3(x,h,z)};
    b.onclick=()=>{dest=q;if(still())arrive(q)};
    return q;
  });
  let active=false,built=false,x=0,z=0,yaw=0,dest=null,reading=null,index=0,pages=[],flame,clock=0;
  const wood=0x834830,oak=0xcf8652,bark=0x56362c,teal=0x216765,sky=0x86d6e0,
    gold=0xffc056,paperColor=0xffedba,red=0xcf5944,green=0x609354;
  function build(){
    built=true;
    // Fondo de bosque nocturno visible en los bordes del escenario.
    const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 v;
        void main(){
          vec2 p=v-.5;
          vec3 c=mix(vec3(.12,.32,.31),vec3(.025,.095,.12),smoothstep(.1,.72,length(p)));
          vec2 s=v*vec2(24.,19.);
          float k=fract(sin(dot(floor(s),vec2(31.7,87.4)))*3417.);
          c+=vec3(.93,.71,.28)*step(.90,k)*(1.-smoothstep(.0,.068,length(fract(s)-.5)));
          gl_FragColor=vec4(c,1.);
        }`
    }));
    back.frustumCulled=false;back.renderOrder=-100;room.add(back);
    const buckets=new Map(),geos=[new T.BoxGeometry(),new T.SphereGeometry(.5,9,6),new T.CylinderGeometry(.5,.5,1,14)];
    function add(k,c,x,y,z,w,h,d,a=0){
      const key=c+'-'+k;
      if(!buckets.has(key))buckets.set(key,{k,c,items:[]});
      const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=a;o.updateMatrix();
      buckets.get(key).items.push(o.matrix);
    }
    const B=(...p)=>add(0,...p),O=(...p)=>add(1,...p),C=(...p)=>add(2,...p);
    room.add(new T.HemisphereLight(0xfff7dd,0xffd7b1,1.04));
    const sun=new T.DirectionalLight(0xffdeab,.91);sun.position.set(-5,9,6);room.add(sun);
    flame=new T.PointLight(0xffac48,1.4,6);flame.position.set(0,1.8,-1.6);room.add(flame);
    for(let j=0;j<16;j++){
      B(j%2?0xb36d47:0xbc754a,0,-.09,-3.77+j*.5,9,.18,.49);
      for(let i=0;i<3;i++)B(wood,Math.sin(i*3+j)*3,.006,-3.76+j*.5+i*.08,1,.008,.014);
    }
    for(let j=0;j<10;j++){
      B(j%2?wood:0x995235,0,.22+j*.44,-3.8,9,.43,.3);
      for(const s of [-1,1])B(j%2?wood:0x995235,s*4.4,.22+j*.44,-1.84,.26,.43,4);
    }
    B(bark,0,4.37,-3.78,9.32,.28,.49);
    B(gold,0,.016,.28,4.04,.02,5.22);B(teal,0,.035,.28,3.88,.023,5.04);
    for(const s of [-1,1]){
      B(0x52a294,1.71*s,.054,.28,.07,.02,4.81);
      for(let i=-4;i<=4;i++)B(paperColor,s*1.47,.06,i*.53+.28,.18,.022,.18,.78);
      for(const u of [1.23,4.24])B(bark,s*u,2.1,-3.53,.23,4.5,.34);
      B(wood,s*2.79,.89,1.75,2.43,.2,1.62);
      B(oak,s*2.79,1.02,1.75,2.53,.13,1.66);
      for(const u of [-1,1])for(const v of [-1,1])B(bark,s*2.79+u,.42,1.75+.59*v,.16,.87,.16);
      B(bark,2.72*s,2.41,-3.38,2.59,2.37,.26);
      B(oak,2.72*s,2.41,-3.21,2.45,2.22,.16);
      for(const v of [-1,1])C(oak,2.72*s+v,.7,-3.13,.15,1.45,.15);
      C(red,s*3.78,.34,-1.84,.66,.68,.66);
      for(let i=-2;i<=2;i++)O(i%2?green:0x85af58,s*3.78+i*.15,1.05-Math.abs(i)*.08,-1.84,.32,1.1,.34,-i*.53);
      B(bark,s*4.33,4.43,-1.9,.39,.3,4.24);
      for(let i=0;i<5;i++){
        const y=3.98-.25*Math.sin(i*.78);
        O(i%2?gold:paperColor,s*(.48+i*.8),y,-3.02,.19,.22,.18);
      }
    }
    B(teal,0,2.84,-3.51,2.23,2.25,.18);B(sky,0,2.83,-3.37,1.95,1.94,.12);
    O(gold,.54,3.35,-3.25,.54,.54,.09);
    B(0x509787,0,2.39,-3.27,1.95,.94,.12);
    for(let j=-1;j<=1;j++)B(paperColor,j*.85,2.85,-3.13,.08,2,.1);
    B(paperColor,0,2.82,-3.13,1.95,.09,.1);
    for(let j=0;j<5;j++)B(0x686070,0,.15+.29*j,-3,1.89,.28,.93);
    B(bark,0,.62,-2.49,1.35,.98,.1);B(oak,0,1.51,-3,2.14,.17,1.19);
    for(let i=-2;i<=2;i++)O(i%2?gold:0xf77837,i*.21,.42,-2.37,.37,.76-Math.abs(i)*.16,.27,i*.18);
    for(let j=0;j<3;j++){
      const u=-3.41+j*.68,y=j===1?2.67:2.43;
      B(j===1?0xf4d592:paperColor,u,y,-3.07,.62,1.12,.055,.1*(j-1));
      O(red,u,y+.42,-3,.12,.12,.1);
      for(let i=0;i<3;i++)B(wood,u,y+.16-i*.21,-3,.38-i*.055,.046,.07);
    }
    B(paperColor,2.74,2.42,-3.08,1.92,1.67,.05);B(red,2.74,3.13,-3,1.92,.32,.12);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(i===2&&j===1?red:oak,2.14+i*.4,2.71-j*.4,-3,.24,.24,.07);
    B(paperColor,-2.75,1.11,1.73,1.88,.07,1.19);O(0x3e9996,-2.74,1.17,1.74,1.21,.04,.86);
    for(let i=0;i<5;i++)O(red,-3.48+i*.34,1.22,1.83+Math.sin(i*1.5)*.35,.12,.1,.12);
    for(const s of [-1,1]){
      B(red,2.72+s*.44,1.17,1.73,.95,.14,1.24,s*.13);
      B(paperColor,2.72+s*.44,1.26,1.73,.83,.1,1.15,s*.13);
      for(let i=0;i<5;i++)B(wood,2.72+s*.45,1.34,1.32+i*.18,.53,.02,.045,s*.13);
      C(bark,s*3.81,1.22,1.24,.24,.31,.24);C(gold,s*3.81,1.56,1.24,.19,.42,.19);
    }
    for(const {k,c,items} of buckets.values()){
      const mesh=new T.InstancedMesh(geos[k],new T.MeshLambertMaterial({color:c}),items.length);
      items.forEach((m,i)=>mesh.setMatrixAt(i,m));room.add(mesh);
    }
  }
  function size(){
    const ratio=innerWidth/innerHeight,h=Math.max(5.22,4.77/ratio);
    eye.position.set(0,10,13);eye.lookAt(0,1,0);eye.left=-h*ratio;eye.right=h*ratio;eye.top=h;eye.bottom=-h;
    eye.updateProjectionMatrix();eye.updateMatrixWorld();
    for(const q of stations){
      const v=q.point.clone().project(eye);
      const shift=(q.z<0?1.55:1.24)*innerHeight/(2*h);
      q.b.style.setProperty('--reach',shift+'px');
      q.b.style.left=(50+50*v.x)+'%';q.b.style.top=((.5-.5*v.y)*innerHeight+shift)+'px';
    }
  }
  addEventListener('resize',()=>{if(active)size()});
  function show(){
    const item=pages[index];
    paper.innerHTML='<div class="noteRow"><b>'+reading.title+' · '+(index+1)+' de '+pages.length+'</b><button data-back aria-label="Cerrar nota">×</button></div>'+
      '<div class="noteText" aria-live="polite">'+item.html+'</div>'+
      (item.label?'<button data-meters aria-pressed="'+meters()+'">Guía · '+(meters()?'Flecha y metros':'Flecha y pistas')+' ⇄</button>':'')+
      '<div class="noteRow">'+
      (pages.length>1?'<button data-prev aria-label="Anterior">‹</button>':'')+
      (item.label?'<button data-follow>'+item.label+'</button>':'')+
      (pages.length>1?'<button data-next aria-label="Siguiente">›</button>':'')+'</div>';
    paper.scrollTop=0;
  }
  function arrive(q){
    x=Math.sign(q.x)*1.32;z=q.z<0?-1.78:1.62;yaw=Math.atan2(q.x-x,q.z-z);
    dest=null;reading=q;index=0;pages=notes(q.id);paper.hidden=false;pins.hidden=true;
    hud.classList.add('readingNote');tone(546,0,.12,.09,'triangle');show();
  }
  function back(){
    reading=null;paper.hidden=true;pins.hidden=false;hud.classList.remove('readingNote');
  }
  function choose(){
    const item=pages[index];if(!item?.label)return;
    exit();follow(item);
  }
  paper.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-back'))return back();
    if(b.hasAttribute('data-meters')){
      toggleMeters();pages=notes(reading.id);show();paper.querySelector('[data-meters]').focus();return;
    }
    if(b.hasAttribute('data-follow'))return choose();
    index=(index+(b.hasAttribute('data-next')?1:-1)+pages.length)%pages.length;show();
  };
  function enter(snow=false,destination=''){
    ui.firstChild.firstChild.nodeValue=snow?'Casa guía · Nevada':destination?'Casa guía · '+destination:'Cabaña guía';
    const labels=snow?['Vecinos','Aventuras','Rutas','Cuaderno']:destination?['Encuentros','Aventuras','Rutas','Cuaderno']:['Tablón','Calendario','Mapa','Recetario'];
    stations.forEach((s,i)=>{s.title=s.b.textContent=labels[i]});
    if(!built)build();
    active=true;dest=null;back();size();x=0;z=2.44;yaw=Math.PI;room.add(hero);
    hud.classList.add('inGuide');ui.hidden=false;step(0);
  }
  function exit(){
    if(!active)return;
    back();active=false;dest=null;scene.add(hero);walk(0,0);ui.hidden=true;hud.classList.remove('inGuide');
    for(const k in keys)keys[k]=0;
    stick.x=stick.y=0;
  }
  function step(dt){
    let dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))+stick.x;
    let dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))+stick.y;
    if(dx||dz)dest=null;
    if(dest){dx=Math.sign(dest.x)*1.32-x;dz=(dest.z<0?-1.78:1.62)-z;if(Math.hypot(dx,dz)<.18)arrive(dest)}
    const l=reading?0:Math.hypot(dx,dz);
    if(l>.05){
      const d=Math.min(dt*(dest?6:3.8),l)/l;
      x=Math.max(-3.3,Math.min(3.3,x+dx*d));z=Math.max(-1.92,Math.min(2.95,z+dz*d));
      if(z>.62&&z<2.84)x=Math.max(-1.33,Math.min(1.33,x));
      yaw=Math.atan2(dx,dz);
    }
    for(const q of stations)q.b.classList.toggle('nearby',Math.hypot(x-q.x,z-q.z)<1.94);
    clock+=dt;if(!still())flame.intensity=1.48+.17*Math.sin(clock*5)+.1*Math.sin(clock*12);
    walk(dt,Math.min(1,l));hero.position.set(x,.06,z);hero.rotation.set(0,yaw,0);rod.visible=false;
  }
  function actions(){
    if(reading)return [{l:'Elegir',f:choose},{l:'Volver',f:back}];
    const q=stations.find(o=>Math.hypot(x-o.x,z-o.z)<1.94);
    return [q?{l:'Leer · '+q.title,f:()=>arrive(q)}:null,{l:'Salir',f:exit}];
  }
  return {get active(){return active},enter,exit,step,actions,draw:r=>r.render(room,eye),cancel:()=>reading?back():exit()};
}
