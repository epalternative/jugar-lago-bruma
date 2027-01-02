// Villa Canela. Las coordenadas son locales al pueblo y el reloj es el de la sala.
function makeFestival({T,scene,kit,pl,state,save,toast,now,still,send,peers,invite,change,face}){
  const {X,Z,H}=plaza43,{sin,cos,hypot,PI}=Math,tau=2*PI;
  const rink=[-12,20],fight=[22,21],carve=[-9,-4],market=[10,-4];
  const trail=[[-25,2],[-29,-5],[-29,-14],[-26,-22],[-19,-24]];
  const range=([x,z])=>hypot(pl.x-X-x,pl.z-Z-z);
  const book=()=>state().festival54??={};
  const night=()=>state().hour>=18||state().hour<6;
  const prizes={carve:'Lámpara de cristal y chimenea',snow:'Abrigo de luciérnagas y otro para regalar',walk:'Copo, zorro ártico',skate:'Sillón, guirnalda y estrella de jardín',fish:'Caña de cristal boreal',race:'Trineo Estrella'};
  function award(k){
    const s=state(),f=book();
    if(f[k])return;
    f[k]=true;s.coins+=50;
    if(k==='fish')s.specialRods={...s.specialRods,6:true};
    if(k==='snow'){s.own.coatfulgor=1;change('fulgor54',1)}
    if(k==='carve'||k==='skate')for(const id of k==='carve'?['lampara','chimenea']:['sillon','guirnalda'])s.inv[id]=(s.inv[id]||0)+1;
    save();toast('Festival · '+prizes[k]+' · +50 monedas',5)
  }
  const gold='#ffc463',ivory='#fff1a5',mint='#72e4d1',berry='#c7474c',wood='#864435';
  let root,lights,glints,fx,sculpt=[],lanterns=[],guests=[],targets=[],shots=[],marks=[],skate=null,path=0,hit=0,ready=0,stage=0,side=-1;
  const node=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
  const sphere=new T.SphereGeometry(1,10,7),drum=new T.CylinderGeometry(1,1,1,24),ice=new T.OctahedronGeometry(1);
  function build(){
    root=node(scene,X,H,Z);root.name='Festival de la Aurora';
    lights=node(root);
    const b=kit.batch(root,true,true),lit=kit.batch(lights);
    const orb=(a,c,x,y,z,r,h=r,d=r)=>a.add(sphere,c,x,y,z,0,0,0,r,h,d);
    const disc=(a,c,x,y,z,r,h,d=r)=>a.add(drum,c,x,y,z,0,0,0,r,h,d);
    function festoon(x,z,u,v){
      const n=Math.ceil(hypot(u-x,v-z)/.82);
      const h=t=>5.6-1.43*sin(PI*t);
      for(let j=0;j<n;j++){
        const t=j/n,q=(j+1)/n,dx=(u-x)/n,dz=(v-z)/n;
        const a=x+t*(u-x),c=z+t*(v-z),dy=h(q)-h(t);
        b.box('#574044',a+dx/2,h(t)+dy/2,c+dz/2,.039,.04,hypot(dx,dz,dy),-Math.atan2(dy,hypot(dx,dz)),Math.atan2(dx,dz));
        orb(lit,[gold,ivory,mint,'#ff9f94'][j%4],a,h(t)-.12,c,.093,.143);
      }
    }
    festoon(-12,-8,0,-17);festoon(6,-17,18,-13);
    for(const s of [-1,1])disc(b,wood,s*14,2.82,2, .12,5.8);
    festoon(-14,2,14,2);festoon(-14,2,-12,-8);festoon(14,2,18,-13);
    for(const [i,x] of [10,15].entries()){
      const z=-4;
      for(const s of [-1,1])b.box(wood,x+s*1.89,1.62,z,.16,3.5,.18);
      b.box('#955136',x,.58,z,3.86,1.13,1.4);
      for(let j=-5;j<=5;j++){
        b.box('#c17946',x+j*.344,.61,z+.714,.309,1.06,.055);
        b.box(j%2?'#fff2c9':i?berry:'#257574',x+j*.401,3.16,z,.42,.15,2.74,.2);
        b.box(j%2?'#fff2c9':i?berry:'#257574',x+j*.401,2.73,z+1.34,.411,.34,.095);
        orb(lit,gold,x+j*.37,2.48,z+1.28,.063);
      }
      b.box('#f0b467',x,1.19,z,4.27,.16,1.66);
      for(let j=-3;j<=3;j++){
        if(i)orb(b,j%2?berry:'#f9b957',x+j*.48,1.45,z+.33,.216);
        else b.add(ice,j%2?mint:'#a7cfff',x+j*.45,1.55,z+.25,0,0,j*.09,.2,.33+.1*cos(j),.2);
      }
    }
    const [x,z]=rink;
    disc(b,'#46859e',x,.018,z,6.94,.15);
    disc(b,'#a6deec',x,.098,z,6.72,.054);
    for(let i=0;i<36;i++){
      const a=i*tau/36;
      orb(lit,i%2?gold:ivory,x+6.5*cos(a),.152,z+6.5*sin(a),.091);
      if(i%3===0)b.box('#f2fdff',x+5.44*cos(a),.133,z+5.44*sin(a),.06,.012,1.37,0,PI/2-a);
    }
    for(const [i,[a,c]] of trail.entries()){
      kit.lamp(b,a,0,c);
      const q=node(root,a,2.32,c);kit.glow(q,0,0,0,mint,3.4);lanterns.push(q);
    }
    const [u,v]=carve;
    disc(b,wood,u,.2,v,1.28,.48);
    for(let i=0;i<4;i++){
      const g=node(root,u,.46,v),f=kit.batch(g);
      for(const s of [-1,1]){
        f.add(ice,'#97daf5',s*.46,1.37,0,0,0,-s*.45,.54,1.42,.46);
        if(i<2)f.box('#8cc9ee',s*.61,.94,0,.57,1.91,1.26);
        if(!i)f.box('#bfeeff',s*.52,2,0,.99,.87,1.33);
      }
      orb(f,'#aceafe',0,.86,0,.72,.99,.65);
      orb(f,'#dbfaff',0,1.76,.19,.79,.69,.68);
      for(const s of [-1,1]){
        f.add(ice,'#9bdaf6',s*.46,2.3,.19,0,0,-s*.23,.31,.63,.29);
        if(i===3)orb(f,'#184857',s*.28,1.86,.81,.072);
      }
      if(i===3){orb(f,'#245778',0,1.61,.93,.107);disc(f,gold,0,1.23,0,.72,.142)}
      if(i<3)f.box('#8edaf2',0,1.5,.66,1.31,1.45,.43);
      f.flush();sculpt.push(g);
    }
    for(const offset of [-1,0,1]){
      const g=node(root,22+offset*4,1.2,16+Math.abs(offset)),f=kit.batch(g);
      disc(b,wood,g.position.x,.52,g.position.z,.084,1.17);
      for(let n=0;n<3;n++)f.add(drum,[berry,'#fff4d9',mint][n],0,0,.068*n,PI/2,0,0,.84-.254*n,.09,.84-.254*n);
      f.flush();targets.push(g);
      orb(b,'#e4f6ff',22+offset*4,.17,20+Math.abs(offset),1.22,.82,.73);
    }
    for(const [j,[a,c]] of [[-8,10],[7,1],[14,-6],[-14,-1]].entries()){
      const g=node(root,a,0,c),f=kit.batch(g);
      const color=[berry,'#386b82','#2e8783','#b05978'][j];
      disc(f,color,0,.71,0,.34,.83);disc(f,gold,0,1,0,.36,.12);
      orb(f,j%2?'#bd7852':'#efb585',0,1.41,0,.35);
      orb(f,color,0,1.66,0,.39,.32);orb(f,'#fff3da',0,1.99,0,.118);
      for(const s of [-1,1]){
        orb(f,wood,s*.16,.19,0,.133,.2,.18);orb(f,'#362936',s*.126,1.4,.333,.032,.051);
        orb(f,color,s*.34,.77,0,.115,.25,.116);
      }
      f.flush();guests.push(g);
    }
    b.flush();lit.flush();
    const mat=new T.MeshBasicMaterial({color:'#f4fcff'});
    for(let i=0;i<6;i++){const m=new T.Mesh(sphere,mat);root.add(m);m.scale.setScalar(.174);m.visible=false;shots.push(m)}
    const geo=new T.BufferGeometry(),dots=new Float32Array(80*3);
    geo.setAttribute('position',new T.BufferAttribute(dots,3));
    fx=new T.Points(geo,new T.PointsMaterial({color:gold,size:.29,transparent:true,depthWrite:false}));
    fx.frustumCulled=false;root.add(fx);
    glints=new T.Points(geo,fx.material.clone());glints.frustumCulled=false;
    glints.position.set(-12,.21,24.2);glints.scale.set(.16,-.003,.14);root.add(glints);
  }
  const local=p=>[p.x-X,p.z-Z];
  function throwBall(a,c,u,v,who){
    if(!root)return;
    const m=shots.find(o=>!o.visible);if(!m)return;
    m.visible=true;m.userData={a,c,u,v,t:now(),who};
  }
  function shoot(){
    if(now()<ready)return;
    const [x,z]=local(pl);
    const goal=targets[hit],other=peers().filter(p=>p.area==='hielo'&&hypot(p.x-X-22,p.z-Z-21)<8).sort((a,b)=>hypot(a.x-pl.x,a.z-pl.z)-hypot(b.x-pl.x,b.z-pl.z))[0];
    const [u,v]=other?local(other):[goal.position.x,goal.position.z];
    const cover=[-1,0,1].some(n=>{
      const t=(20+Math.abs(n)-z)/(v-z);
      return t>0&&t<1&&Math.abs(x+(u-x)*t-22-n*4)<1.12
    });
    ready=now()+650;pl.yaw=Math.atan2(u-x,v-z);
    throwBall(x,z,u,v,cover?null:other?.id);send({op:'ball',x:u,z:v});
    if(cover)return toast('¡Cubierto! Busca otro ángulo');
    if(!other)score();
  }
  function score(){
    if(++hit===3){hit=0;award('snow');toast('¡Tres aciertos! · Abrigo en Personaje y otro en Regalos')}
    else toast('¡Impacto! · '+hit+'/3');
  }
  function start(at,lead=true,pair=false){
    skate={at,lead,pair};
    toast(pair?'Patinaje en pareja · Muévete para salir':'Dibuja un ocho sobre el hielo · Muévete para salir');
  }
  function glide(ix,iy){
    if(!skate)return false;
    const d=(now()-skate.at)/1000;
    if(d<0)return true;
    if(ix||iy||d>12){
      skate=null;pl.v=0;if(d>=12)award('skate');return false
    }
    const t=tau*d/12,angle=Math.atan2(4*cos(t),4*cos(t*2));
    const s=skate.pair?(skate.lead?.435:-.435):0;
    Object.assign(pl,{x:X-12+4*sin(t)+s*cos(angle),z:Z+20+2*sin(2*t)-s*sin(angle),yaw:angle,v:2.7,ph:t*4});
    return true;
  }
  const act=(l,f)=>({l,f});
  function actions(){
    if(skate)return [act('Salir de la pista',()=>{skate=null;pl.v=0}),null];
    if(!root?.visible)return;
    if(range(carve)<3){
      const a=Math.atan2(pl.x-X+9,pl.z-Z+4);
      return [act(stage===3?'Volver a esculpir':'Tallar zorro · '+(stage+1)+'/3',()=>{
        if(stage===3){stage=0;send({op:'ice',stage});side=-1;return}
        if(stage&&side!==-10&&cos(side-a)>.33)return toast('Rodea el bloque y talla otra cara');
        side=a;stage++;send({op:'ice',stage});
        if(stage===3)award('carve');else toast('Busca otra cara del hielo');
      }),null]
    }
    if(range(fight)<7.6)return [act('Lanzar bola · '+hit+'/3',shoot),act('Cómo jugar',()=>toast('Esquiva los montículos. Lanza a las dianas o a quien entre en el campo.',5))];
    if(range(rink)<6.7){
      const friend=peers().find(p=>p.area==='hielo'&&hypot(p.x-pl.x,p.z-pl.z)<5&&hypot(p.x-X+12,p.z-Z-20)<6.7);
      return [act('Patinar en ocho',()=>start(now())),friend?act('Invitar a patinar',()=>invite(friend.id)):act('Patinar en pareja',()=>toast('Reúnanse dentro de la pista para invitarse'))]
    }
    const i=trail.findIndex(p=>range(p)<2.6);
    if(i!==-1)return [act('Encender farol · '+path+'/5',()=>{
      if(!night())return toast('El paseo comienza a las 18:00');
      if(i!==path)return toast(path?'Sigue el farol turquesa hacia el norte':'Empieza junto a la fogata del oeste');
      if(++path===5){path=0;award('walk')}else toast('Sigue la luz turquesa · '+path+'/5');
    }),null];
    if(range(market)<3.5)return [act('Premios de la Aurora',()=>face(prizes,book())),null];
    if(range([15,-4])<3.2)return [act('Manzana de feria · 10 monedas',()=>{
      const s=state();if(s.coins<10)return toast('Necesitas 10 monedas');
      s.coins-=10;change('manzana',1);save();toast('Manzana · Llévala a tu cocina');
    }),null]
  }
  function update(active){
    const near=active&&range([0,0])<100;
    if(!near){if(root?.visible){root.visible=false;for(const m of shots)m.visible=false}skate=null;return}
    if(!root){build();if(state().festival54?.carve)stage=3}
    root.visible=true;
    const t=now()/1000,dark=night();
    lights.visible=dark;
    for(let i=0;i<4;i++){
      sculpt[i].visible=stage===i;
      const g=guests[i];g.visible=dark;
      if(!still()){g.rotation.y=sin(t*.85+i)*.64+i;g.position.y=.055*(1+sin(3*t+i))}
    }
    lanterns.forEach((g,i)=>g.visible=dark&&i<=path);
    targets.forEach((g,i)=>g.scale.setScalar(i===hit?1.16:.81));
    for(const m of shots)if(m.visible){
      const {a,c,u,v,t:start}=m.userData,k=(now()-start)/590;
      if(k>=1&&m.userData.who){
        const p=peers().find(p=>p.id===m.userData.who&&p.area==='hielo');
        if(p&&hypot(p.x-X-u,p.z-Z-v)<1.1)score();else toast('¡Esquivó la bola!');
      }
      m.visible=k<1;m.position.set(a+(u-a)*k,1.23+5*k*(1-k),c+(v-c)*k)
    }
    const age=t%9;
    glints.visible=fx.visible=dark&&!still()&&age<2.7;
    if(fx.visible){
      const p=fx.geometry.attributes.position;
      const n=Math.floor(t/9),x=18*sin(n),r=11*(1-Math.exp(-age*1.4));
      fx.material.color.set([gold,mint,'#ff99b6'][n%3]);fx.material.opacity=1-age/2.7;
      for(let j=0;j<p.count;j++){
        const a=j*2.4,h=2*j/p.count-1,k=r*Math.sqrt(1-h*h);
        p.setXYZ(j,x+k*cos(a),19+r*h-age*age,-30+k*sin(a))
      }
      glints.material.color.copy(fx.material.color);glints.material.opacity=fx.material.opacity*.38;
      p.needsUpdate=true;
    }
  }
  function receive(m){
    if(!root?.visible)return;
    if(m.op==='ball')throwBall(m.a,m.c,m.x,m.z);
    if(m.op==='ice'&&range(carve)<15){stage=m.stage;side=-10;if(stage===3&&range(carve)<3)award('carve')}
  }
  return {actions,update,award,receive,glide,start,night,get skating(){return skate},get playing(){return root?.visible&&night()}};
}
