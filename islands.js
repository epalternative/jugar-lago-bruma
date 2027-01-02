// Escenas cooperativas. Se reutiliza el renderer del mundo y se comparte la geometría.
const islandGames={
  ecos:['Campaña de los Ecos','Sol','Luna','Campaña'],
  lago:['Cocina del muelle','Preparar','Cocinar','Sopa para dos'],
  hielo:['Trineo de los pinos','Guiar','Maniobrar','Trineo'],
  puerto:['Jardín de coral','Buzo coral','Buzo azul','Buceo'],
  pirata:['La bóveda del corsario','Columnas','Filas','Tesoro'],
  feria:['Festival de chispas','Color','Lanzamiento','Fuegos'],
  mar:['Regata del faro','Timón','Velas','Vela']
};
function makeIslandGames({T,scene,spots,ground,still,now,post,award,pause,toast}){
  const $=id=>document.getElementById(id),pi=Math.PI;
  const coral=0xf76448, sun=0xffca4d,sea=0x18adac,ink=0x153d49,cream=0xfff3ca,wood=0xab5735,blue=0x367ad9;
  const mats=new Map(),geo={
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,12,8),
    cone:new T.ConeGeometry(.5,1,10),cyl:new T.CylinderGeometry(.5,.5,1,16),
    ring:new T.TorusGeometry(.43,.07,6,24)
  };
  const canvas=new T.BufferGeometry();
  canvas.setAttribute('position',new T.Float32BufferAttribute([.04,.5,0,1.18,.5,0,.04,2.1,0],3));
  canvas.computeVertexNormals();
  const cloth=new T.MeshLambertMaterial({color:cream,side:T.DoubleSide});
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function shape(g,k,c,x,y,z,w,h=w,d=w){
    if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
    const m=new T.Mesh(geo[k],mats.get(c));
    m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
  }
  const box=(g,...a)=>shape(g,'box',...a),orb=(g,...a)=>shape(g,'ball',...a),
    cyl=(g,...a)=>shape(g,'cyl',...a),cone=(g,...a)=>shape(g,'cone',...a);
  function pine(g,x,z,s){
    const tree=group(g,x,0,z);tree.scale.setScalar(s);
    cyl(tree,wood,0,.35,0,.24,.7);
    cone(tree,0x20736a,0,1,0,1.3,1.7);
    cone(tree,0xe5fcfc,0,1.36,0,1,1.45);
  }
  function boat(g){
    box(g,wood,0,.18,0,1.22,.32,1.95);
    box(g,cream,0,.36,0,1.27,.12,2);
    cyl(g,ink,0,1.25,0,.065,2);
    const sail=group(g);
    sail.add(new T.Mesh(canvas,cloth));
    box(sail,coral,.48,.65,0,.91,.12,.03);
    box(g,sun,.24,2.17,0,.5,.2,.08);return sail;
  }
  function chest(g){
    box(g,wood,0,.4,0,1.7,.8,1.1);
    const lid=group(g,0,.8,-.55);
    box(lid,0xdb8240,0,.13,.55,1.76,.28,1.14);
    for(const i of [-1,1]){
      box(g,sun,.58*i,.4,0,.14,.84,1.15);
      box(lid,sun,.58*i,.14,.55,.15,.31,1.18);
    }
    box(g,sun,0,.58,.6,.38,.42,.12);
    orb(g,ink,0,.6,.66,.13);
    return lid;
  }
  function sled(g){
    for(const i of [-1,1]){
      box(g,ink,i*.49,.14,0,.1,.13,2.38);
      shape(g,'ring',sun,i*.49,.35,1.12,.54).rotation.y=pi/2;
    }
    for(let i=-2;i<=2;i++)box(g,i%2?wood:coral,0,.31,i*.4,1.23,.23,.37);
  }
  function pot(g){
    cyl(g,ink,0,.47,0,1.65,.92);
    cyl(g,0x426270,0,.94,0,1.8,.15);
    cyl(g,0xf79337,0,1.03,0,1.54,.06);
    for(const i of [-1,1])box(g,ink,i, .77,0,.5,.13,.22);
  }
  function reef(g,x,z,s){
    const root=group(g,x,0,z);root.scale.setScalar(s);
    for(let i=-2;i<3;i++){
      const h=1.1+.4*Math.cos(i*4);
      cyl(root,coral,i*.2,h*.45,0,.17,h).rotation.z=-i*.25;
      orb(root,0xff9676,i*.2+Math.sin(i*.25)*h*.5,h*.9,0,.25);
    }
    for(let j=0;j<4;j++)orb(root,0x287f85,j*.38-.63,.06,.14,.6,.52,.7);
  }
  function palm(g,x,z){
    const stem=group(g,x,.04,z);
    cyl(stem,wood,0,1.1,0,.21,2.2);
    for(let j=0;j<7;j++){
      const leaf=group(stem,0,2.18,0);
      leaf.rotation.y=j*pi*2/7;
      orb(leaf,j%2?0x32a862:0x126c56,.58,0,0,1.75,.22,.53).rotation.z=-.24;
    }
    orb(stem,wood,.12,2,.1,.37);
  }
  function lantern(g,x,y,z){
    cyl(g,ink,x,y,z,.08,2.7);
    orb(g,sun,x,y+1.37,z,.44,.6,.44);
    cone(g,ink,x,y+1.72,z,.57,.31);
  }
  function rocket(g,c){
    cyl(g,c,0,.68,0,.48,1.12);
    cyl(g,cream,0,.55,0,.5,.18);
    cone(g,sun,0,1.48,0,.68,.59);
    cyl(g,wood,0,0,0,.06,.63);
  }
  function figure(parent,c,diving=false){
    const g=group(parent);
    orb(g,c,0,.48,0,.69,.87,.64);
    orb(g,0xf2b986,0,1,0,.75,.73,.72);
    orb(g,c,0,1.23,0,.84,.42,.82);
    if(diving){
      box(g,ink,0,1,.32,.78,.29,.23);
      box(g,0x94f9ef,0,1,.46,.62,.18,.055);
      cyl(g,sun,0,.66,-.35,.38,.82);
    }else{
      cyl(g,cream,0,1.14,0,.88,.1);
      for(const i of [-1,1])orb(g,ink,.14*i,.96,.34,.072,.116,.07);
    }
    for(const s of [-1,1]){
      orb(g,c,s*.33,.53,0,.22,.56,.24).rotation.z=s*.5;
      box(g,ink,.2*s,.12,.14,.31,.23,diving?.75:.46);
    }
    return g;
  }
  // Cada puerto tiene su propio punto de encuentro en el mundo.
  const stalls={};
  for(const [k,[x,z]] of Object.entries(spots)){
    const g=stalls[k]=group(scene,x,ground(x,z),z);
    g.visible=false;
    const color={lago:coral,hielo:blue,puerto:sea,pirata:wood,feria:0xc7457b,mar:ink}[k];
    cyl(g,wood,0,.14,0,2.65,.28);
    cyl(g,cream,0,.29,0,2.7,.09);
    for(const s of [-1,1])cyl(g,wood,s*1.08,1.39,-.6,.105,2.5);
    for(let i=-3;i<=3;i++){
      box(g,i%2?cream:color,i*.41,2.54,-.1,.41,.18,1.91).rotation.x=.18;
      orb(g,i%2?cream:color,i*.41,2.29,.82,.42,.42,.21);
    }
    const art=group(g,0,.36,0);art.scale.setScalar(.76);
    if(k==='lago'){pot(art);box(art,wood,.32,1.48,0,.12,1.25,.13).rotation.z=-.46}
    if(k==='hielo'){sled(art);art.rotation.y=.8;pine(art,-.45,-1,1)}
    if(k==='puerto'){reef(art,0,0,1);orb(art,cream,.5,1.43,0,.46)}
    if(k==='pirata')chest(art);
    if(k==='feria')for(let i=0;i<3;i++)rocket(group(art,i*.68-.68,.3,0),[coral,sea,blue][i]);
    if(k==='mar')boat(art);
    if(k==='lago'){
      for(const s of [-1,1]){
        box(g,wood,s*1.78,.36,0,.62,.18,1.8);
        for(const j of [-1,1])box(g,wood,s*1.78,.15,j*.63,.42,.42,.19);
        orb(g,coral,s*1.78,.58,0,.33);
      }
    }else if(k==='hielo'){
      pine(g,1.75,-.7,1.65);pine(g,2.55,-.15,1.03);
      const spare=group(g,-1.79,.02,.3);spare.rotation.y=-.3;sled(spare);
    }else if(k==='puerto'){
      for(const s of [-1,1]){
        shape(g,'ring',s>0?sun:coral,1.58*s,1,0,.93);
        cyl(g,ink,1.58*s,.82,-.13,.09,1.7);
        reef(g,s*1.92,.08,.6);
      }
    }else if(k==='pirata'){
      palm(g,1.91,-.83);chest(group(g,-1.95,0,-.3));
      for(let i=0;i<7;i++)cyl(g,sun,-1.9+Math.cos(i)*.59,.09,.57+.32*Math.sin(i),.19,.13);
    }else if(k==='feria'){
      for(const s of [-1,1]){
        lantern(g,s*1.62,1.36,0);
        for(let j=0;j<3;j++)orb(g,[sun,sea,coral][j],s*(1.58+.3*j),2.92-.19*j,.14*j,.5,.7,.5);
      }
    }else{
      shape(g,'ring',coral,0,1.5,-.82,1.9);
      box(g,ink,0,2.86,-.6,.06,.95,.06);box(g,coral,.43,3.21,-.6,.86,.39,.08);
    }
    const badge=group(g,0,3.19,0);
    shape(badge,'ring',sun,0,0,0,1);
    for(const s of [-1,1]){orb(badge,cream,.16*s,.12,0,.22);orb(badge,cream,.16*s,-.13,0,.28,.23,.2)}
    g.userData.badge=badge;
  }
  let zone='';
  function landmark(area,time){
    if(zone!==area){
      if(stalls[zone])stalls[zone].visible=false;
      zone=area;
      if(stalls[zone])stalls[zone].visible=true;
    }
    still=document.body.classList.contains('lago-calm');
    if(stalls[area]&&!still)stalls[area].userData.badge.position.y=3.2+Math.sin(time*2)*.09;
  }
  const stage=new T.Scene(), lens=new T.OrthographicCamera(-7,7,5,-5,.1,100);
  stage.add(new T.HemisphereLight(0xfffdf6,0xb8d4e4,1.85));
  const light=new T.DirectionalLight(0xffefbe,2.25);light.position.set(4,10,7);stage.add(light);
  const root=group(stage);
  let animate;
  function build(k){
    root.clear();
    stage.background=new T.Color({lago:0xf7bd76,hielo:0x9edaf0,puerto:0x087898,pirata:0x318e96,feria:0x243260,mar:0x8bded9}[k]);
    lens.position.set(0,k==='pirata'?15:k==='hielo'?9:5.2,12);
    lens.lookAt(0,1,0);
    const floor=(color,y=0)=>box(root,color,0,y-.2,0,100,.4,110);
    if(k==='lago'||k==='pirata'){
      for(let i=0;i<32;i++)orb(root,0x6ecac0,(i*3.7%19)-9,.018,(i*5.71%18)-11,.38+i%4*.18,.026,.12);
    }
    if(k==='lago'){
      floor(0x458782);
      for(const s of [-1,1]){
        lantern(root,s*3.18,1.46,-3.3);
        orb(root,0x618d56,s*5,.16,-7.4,6,.89,3.4);
        for(let j=0;j<4;j++)pine(root,s*(3.3+j),-7.3+.4*Math.sin(j),1.2+.4*Math.sin(j*4));
      }
      for(let i=-6;i<=6;i++)box(root,i%2?0xbc7042:0xda9057,i*.82,.1,0,.8,.22,8);
      const fire=group(root,0,.3,0);fire.scale.setScalar(1.5);pot(fire);
      const spoon=group(fire,0,1,0);box(spoon,wood,.38,.58,0,.13,1.38,.13).rotation.z=-.48;
      const chef=figure(root,coral),cook=figure(root,sea);
      for(const g of [chef,cook]){
        cyl(g,cream,0,1.43,0,.6,.35);
        for(let j=-1;j<=1;j++)orb(g,cream,j*.22,1.6,0,.43);
        box(g,cream,0,.57,.296,.49,.49,.07);
      }
      chef.position.set(-2,.25,0);cook.position.set(2,.25,0);
      chef.rotation.y=.8;cook.rotation.y=-.8;
      const veg=[coral,sun,0x75bb48].map((c,i)=>orb(root,c,i-1,.5,1.62,.6));
      for(const m of veg)cyl(root,cream,m.position.x,.23,1.62,.9,.095);
      veg[1].scale.set(.42,.73,.42);
      veg[2].scale.set(.24,.75,.48);
      veg[2].rotation.z=.55;
      orb(veg[0],0x29774d,0,.47,0,.56,.16,.52);
      const steam=Array.from({length:6},()=>orb(root,cream,0,0,0,.2));
      animate=(p,t)=>{
        spoon.rotation.y=t*2.6;
        chef.rotation.z=.08*Math.sin(t*3);cook.rotation.z=-chef.rotation.z;
        veg.forEach((m,i)=>m.position.y=.5+(p.target[p.step]===i?.28+.09*Math.sin(t*4):0));
        steam.forEach((m,i)=>{const a=(i*.2+t*.42)%1;m.position.set(Math.sin(i*3+t)*.6,1.9+a*1.8,0);m.scale.setScalar((1-a)*.37)});
      };
    }else if(k==='hielo'){
      floor(0xd9f6fc);
      for(const i of [-1,0,1]){
        box(root,0xb8e1ef,i*2,.013,0,1.91,.024,28);
        for(const s of [-1,1])box(root,0x93cddd,i*2+s*.48,.029,0,.04,.014,28);
      }
      const trees=[];
      for(let i=0;i<16;i++){const g=group(root,(i%2?1:-1)*(3.6+i%3*.7));pine(g,0,0,1+i%3*.35);trees.push(g)}
      const s=group(root);sled(s);
      const riders=group(s,0,.43,0);
      figure(group(riders,0,0,.5),coral);figure(group(riders,0,0,-.38),blue);
      const arch=group(root);
      for(const a of [-1,1]){cyl(arch,ink,a,.85,0,.1,1.7);box(arch,sun,a,1.72,0,.36,.36,.36)}
      box(arch,sea,0,1.95,0,2.3,.24,.15);
      const obstacle=box(arch,coral,0,.23,0,1.85,.25,.25);
      animate=(p,t,age)=>{
        s.position.x+=(2*(p.moves[0]-1)-s.position.x)*.18;
        s.position.z=.95;s.rotation.z=clamp(s.position.x-2*(p.moves[0]-1),-.2,.2);
        const done=p.n && age<0 && !still?Math.sin(pi*clamp(-age/.65,0,1)):0;
        s.position.y=.06+.045*Math.sin(t*9)+(p.last===1?done*.98:0);
        riders.scale.y=p.last===2?1-.46*done:1;
        s.rotation.x=p.last===0?done*.26:0;
        trees.forEach((m,i)=>m.position.z=(i*3.2+t*3)%21-14);
        obstacle.position.y=[.08,.34,1.35][p.target[1]];
        arch.position.set(2*(p.target[0]-1),0,-4.6+clamp(age/7,0,1)*4.7);
      };
    }else if(k==='puerto'){
      floor(0x125a74,-2);
      for(let j=0;j<3;j++){
        const y=3.1-1.55*j;
        for(let i=-4;i<=4;i++)box(root,0x398ba6,i*.83,y,-.16,.52,.022,.045);
      }
      for(let i=-5;i<=5;i++)reef(root,i*1.25,2.9,Math.abs(i)<3?.62:1.12);
      const swimmers=group(root,0,0,-7);
      for(let i=-3;i<=3;i++){
        box(swimmers,0x36889c,i*2.5,1.2,0,.41,8,.04).rotation.z=-.3;
      }
      const fish=[];
      for(let j=0;j<8;j++){
        const f=group(root);
        orb(f,j%2?sun:0x54b9d3,0,0,0,.62,.27,.23);
        cone(f,coral,-.38,0,0,.28,.25).rotation.z=-pi/2;
        orb(f,ink,.17,.026,.1,.061);
        fish.push(f);
      }
      const divers=[figure(root,coral,true),figure(root,blue,true)];
      const pearls=divers.map(()=>orb(root,cream,0,0,0,.52));
      const bubbles=Array.from({length:16},()=>shape(root,'ring',0x68e5e4,0,0,0,.16));
      animate=(p,t)=>{
        fish.forEach((f,j)=>f.position.set((j*2.79+t*.56)%14-7,.23+Math.sin(t+j)*.16+j%3*1.11,-3-j%2));
        divers.forEach((g,i)=>{
          const s=i?1:-1;
          g.position.x=s*1.94;
          const y=2.6-p.moves[i]*1.55+.08*Math.cos(t*3+i);
          g.position.y+=(y-g.position.y)*(g.userData.placed&&!still?.16:1);
          g.userData.placed=true;
          g.rotation.z=s*.5;
          pearls[i].position.set(s*.75,3.1-p.target[i]*1.55+.06*Math.sin(t*3),0);
          pearls[i].visible=!(p.step&(1<<i));
        });
        bubbles.forEach((m,i)=>m.position.set((i%2?1:-1)*(2.25+.5*Math.sin(i+t)),(t+i*.67)%6-1.5,0));
      };
    }else if(k==='pirata'){
      floor(0x239ca0);
      for(const s of [-1,1]){
        orb(root,0xd9ae65,4.54*s,.01,-1.66,2.7,.63,2.2);
        palm(root,4.64*s,-1.64);
        for(let j=0;j<4;j++)orb(root,0x536f75,(3.8+.54*j)*s,.09,1.6+Math.sin(j),.66,.72,.78);
      }
      for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)box(root,(x+z)%2?0xf4d08b:0xffe0a3,x*1.92,0,z*1.92,1.86,.4,1.86);
      const cross=group(root),treasure=group(root);const lid=chest(treasure);
      shape(cross,'ring',0xff9935,0,.25,0,1.9).rotation.x=pi/2;
      for(const a of [-1,1])box(cross,coral,0,.26,0,1.56,.06,.26).rotation.y=a*.78;
      animate=p=>{
        cross.position.set((p.target[0]-1)*1.92,0,(p.target[1]-1)*1.92);
        treasure.position.set((p.moves[0]-1)*1.92,.23,(p.moves[1]-1)*1.92);
        lid.rotation.x=p.step?-.55:0;
      };
    }else if(k==='feria'){
      floor(0x143755,-1);
      for(let i=-6;i<=6;i++){
        const h=1.6+.67*Math.cos(i*4);
        box(root,ink,i*1.2,h/2-1,-6,1.21,h,1);
        for(let j=-1;j<=1;j++)box(root,j===1?sea:sun,i*1.2+j*.32,h-1.44,-5.46,.13,.24,.05);
      }
      const colors=[coral,sun,sea];
      const launchers=colors.map((c,i)=>{
        const g=group(root,(i-1)*2,-.86,0);
        cyl(g,ink,0,.28,0,1.28,.52);rocket(group(g,0,.58,0),c);return g;
      });
      const stars=Array.from({length:36},(_,i)=>orb(root,colors[i%3],0,0,0,.13));
      animate=(p,t)=>{
        launchers.forEach((g,i)=>g.position.y=-.86+(p.moves[0]===i?.42:0));
        stars.forEach((g,i)=>{
          const r=(t*.54+i%3*.35)%1,a=i*2*pi/36;
          g.position.set((p.target[1]-1)*2+Math.cos(a)*r*2,2.75+Math.sin(a)*r*2,-1);
          g.scale.setScalar(.19*(1-r));
        });
      };
    }else{
      floor(0x137a96);
      const ship=group(root);ship.scale.setScalar(1.44);
      const sail=boat(ship);
      const tower=group(root,2.8,0,-4);
      orb(tower,0x607975,0,.04,0,2.6,.42,2.31);
      for(const s of [-1,1]){
        const isle=group(root,s*3.8,.04,-9);
        orb(isle,0xe4bc63,0,0,0,4.1,.7,2.7);
        palm(isle,.32,.1);
      }
      for(let i=-2;i<=2;i++)orb(root,0x25677d,i*2,-.02,-11,2.75,.4,2.1);
      for(let i=0;i<5;i++)cyl(tower,i%2?coral:cream,0,.35+i*.62,0,1.25-i*.1,.65);
      orb(tower,sun,0,3.24,0,.72);cone(tower,ink,0,3.78,0,1.23,.67);
      const waves=Array.from({length:24},(_,i)=>box(root,0x82e1da,(i%7-3)*1.52,0,0,.85,.05,.16));
      animate=(p,t)=>{
        ship.rotation.y=(Math.max(0,p.moves[0])-1)*.56;
        ship.rotation.z=.08*Math.sin(t*2);ship.position.y=.09*Math.sin(t*3);
        sail.scale.x=.42+Math.max(p.moves[1],0)*.31;
        waves.forEach((m,i)=>m.position.z=(i*2.1+t*(p.step?3:1))%12-6);
      };
    }
  }
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let p=null,index=0,feedback='',noticeUntil=0,lastTap=0;
  const dialog=document.createElement('dialog');
  dialog.id='islandPair';
  dialog.setAttribute('aria-labelledby','pairTitle');
  dialog.innerHTML='<header><div><strong id="pairTitle"></strong><small id="pairRoles"></small></div><button type="button" id="pairQuit">Salir</button></header><section><div id="pairScore"></div><div id="pairPrompt" role="status"></div><div id="pairKeys"></div></section>';
  document.body.append(dialog);
  const buttons=[0,1,2].map(i=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.move=i;b.onclick=()=>move(i);
    $('pairKeys').append(b);return b;
  });
  function move(value){
    if(!p||buttons[value].disabled||now()-lastTap<150)return;
    lastTap=now();
    post({type:'pairMove',key:p.key,seq:p.seq,round:p.n,value});
  }
  function end(result='left'){
    if(!p)return;
    p=null;
    dialog.close();
    pause(false);
    if(result==='won')award();
    else toast(result==='time'?'Se acabó el tiempo. Pueden intentarlo de nuevo.':'Actividad terminada. Volvieron a la isla.',4);
  }
  function quit(){
    if(p)post({type:'pairLeave',key:p.key});
    end();
  }
  $('pairQuit').onclick=quit;
  dialog.oncancel=e=>{e.preventDefault();quit()};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.repeat)return;
    const v=['1','2','3'].indexOf(e.key);
    if(v>=0){e.preventDefault();move(v)}
  };
  dialog.onkeyup=e=>e.stopPropagation();
  function receive(m){
    const q=m.pair;
    if(m.result){if(p?.key===q.key)end(m.result);return}
    if(!p){
      index=m.index;
      const [name,...roles]=islandGames[q.area];
      $('pairTitle').textContent=name;
      $('pairRoles').textContent='Tú · '+roles[index]+'   /   '+q.names[1-index]+' · '+roles[1-index];
      pause(true);build(q.area);
      dialog.showModal();noticeUntil=lastTap=0;
      $('pairTitle').tabIndex=-1;
      $('pairTitle').focus();
    }else if(p.key!==q.key)return;
    else if(p.miss!==q.miss||p.n!==q.n){
      feedback=p.miss!==q.miss?'¡Casi! −2,5 s':'¡Muy bien!';
      noticeUntil=now()+600;
    }
    p=q;update();
  }
  const labels={
    lago:[['Tomate','Maíz','Hierbas'],['Servir']],
    hielo:[['Izquierda','Centro','Derecha'],['Frenar','Saltar','Agacharse']],
    puerto:[['Subir','Recoger','Bajar']],
    pirata:[['Oeste','Abrir','Este'],['Norte','Abrir','Sur']],
    feria:[['Rojo','Dorado','Turquesa'],['Izquierda','Centro','Derecha']],
    mar:[['Babor','Recto','Estribor'],['Cerrar','Media','Abrir']]
  };
  function update(){
    if(!p)return;
    const t=now(),left=Math.max(0,Math.ceil((p.end-t)/1000)),age=(t-p.at)/1000;
    if(t>p.end+1000){post({type:'pairLeave',key:p.key});end('time');return}
    const a=labels[p.area],choices=a[index]||a[0],x=p.target[0],y=p.target[1];
    let msg='',ready=true;
    const locked=p.step&(1<<index);
    switch(p.area){
      case 'lago':
        if(p.step<2){
          msg=(index?'Preparando · ':'Añade ')+a[0][p.target[p.step]]+' ('+(p.step+1)+'/2)';
          ready=!index;
        }else{
          msg=age<1.5?'Calentando…':age<=6?(index?'¡Sirve ahora!':'Esperando que sirvan…'):'Se enfrió · pulsa Servir para repetir';
          ready=index===1 && age>=1.5;
        }
        break;
      case 'hielo':
        msg='Carril '+a[0][x]+' · '+(age<1.2?'Prepárense':age>=8?'Reintenta la maniobra':a[1][y]+' · '+Math.ceil(8-age)+' s');
        ready=!index||age>=1.2;
        break;
      case 'puerto':
        msg=locked?'Perla recogida · espera al otro buzo':p.moves[index]===p.target[index]?'¡Recoge tu perla!':p.moves[index]<p.target[index]?'Baja hasta tu perla':'Sube hasta tu perla';
        ready=!locked;
        break;
      case 'pirata':
        msg=locked?'Llave puesta · espera la otra llave':(index?'Fila ':'Columna ')+(p.moves[index]+1)+' → '+(p.target[index]+1)+(p.moves[index]===p.target[index]?' · ¡Abre!':'');
        ready=!locked;
        break;
      case 'feria':
        msg=p.moves[0]<0?'Cargar '+a[0][x]:a[0][p.moves[0]]+' · '+(p.moves[0]!==x?'Cambia a '+a[0][x]:age>=6?'Recarga el cohete':'Lanzar por '+a[1][y]+' · '+Math.ceil(6-age)+' s');
        ready=!index||p.moves[0]>=0;
        break;
      case 'mar':
        msg=p.step?(age<1.6?'Mantengan el rumbo…':'¡Pulsa el botón marcado para avanzar!'):'Rumbo '+a[0][x]+' · Vela '+a[1][y];
        ready=!p.step||age>=1.6;
        break;
    }
    if(t<p.at){ready=false;msg=t<p.start?'Empieza en '+Math.ceil((p.start-t)/1000):'Siguiente ronda…'}
    if(t<noticeUntil)msg=feedback;
    const score=p.n+' / '+p.total+'   ·   '+Math.min(90,left)+' s   ·   +40 monedas';
    if($('pairScore').textContent!==score)$('pairScore').textContent=score;
    if($('pairPrompt').textContent!==msg)$('pairPrompt').textContent=msg;
    buttons.forEach((b,i)=>{
      const label=choices[i]||'';
      if(b.textContent!==label)b.textContent=label;
      b.hidden=!label;
      b.disabled=!ready||!label||!left;
      b.classList.toggle('picked',p.moves[index]===i && ['hielo','feria','mar'].includes(p.area));
    });
    animate(p,still?0:(t-p.start)/1000,Math.max(0,age));
  }
  function draw(renderer){
    if(!p)return false;
    update();if(!p)return false;
    const ratio=innerWidth/innerHeight;
    const h=Math.max(5.45,4.2/ratio);
    const offset={pirata:-1.05,lago:-.25,hielo:.14,puerto:.15,feria:.48,mar:.52}[p.area];
    lens.left=-h*ratio;lens.right=h*ratio;lens.top=h+offset;lens.bottom=-h+offset;
    lens.updateProjectionMatrix();
    renderer.render(stage,lens);
    return true;
  }
  return {receive,draw,landmark,end,active:()=>!!p,
    near:(a,x,z)=>spots[a] && Math.hypot(x-spots[a][0],z-spots[a][1])<4.8};
}
