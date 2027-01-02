// Coordenadas en metros del Lago. El cliente y la sala comparten este plano.
globalThis.lagoVillage=(()=>{
  const square={x:-52,z:126},board={x:-49,z:124};
  const lots=[[-70,116,'Pinos'],[-56,100,'Flores'],[-36,126,'Sauces']].map(([x,z,name])=>{
    const r=Math.atan2(square.x-x,square.z-z);
    return {a:'lago',x,z,name,r,post:{x:x+5.7*Math.sin(r),z:z+5.7*Math.cos(r)}};
  });
  const works=[
    ['Senderos','madera',2,'Aserradero','mill'],
    ['Bancos','madera',2,'Aserradero','mill'],
    ['Faroles','cristal',1,'Mina','mine'],
    ['Pérgola','lana',2,'Granja','ranch']
  ];
  const near=(p,q,r)=>Math.hypot(p.x-q.x,p.z-q.z)<r;
  return {square,board,lots,works,near};
})();

function makeVillage({T,scene,P,mk,box,cyl,ball,cone,ground,pl,state,save,send,toast,tone,still,
    guide,track,clearGuide,place,check,sit,roster,dust}){
  const {square,board,lots,works,near}=globalThis.lagoVillage;
  const group=new T.Group(),stages=[],signs=[],labels=[],benches=[];
  group.name='Barrio del Lago';group.visible=false;
  let data=null,loaded=false,confirming=null,pendingPlot=null,route=0,rising=null;
  const entry=()=>{const w=state().worlds37;return w?.rooms.find(r=>r.id===w.active)};
  const owns=(p,i)=>p?.a==='lago'&&near(p,lots[i],.1);
  const costLabel=i=>{
    const [,key,n]=works[i];return n+' '+({madera:'maderas',cristal:'cristal',lana:'lanas'})[key];
  };
  const status=()=>{
    const n=data?.works.length||0;
    return n===works.length?'Plaza terminada · Descansa bajo la pérgola':
      'Plaza · '+n+'/'+works.length+' · '+works[n][0]+' con '+costLabel(n);
  };
  function build(){
    loaded=true;scene.add(group);
    const wood='#965336',honey='#dda15d',teal='#246661',cream='#fff2bd',dark='#543930',gold='#ffbd43';
    let parts=[];
    const B=(x,y,z,w,h,d,c,r=0,a=0)=>parts.push(P(box(w,h,d),c,x,y,z,a,r));
    const O=(x,y,z,r,c,s=1)=>parts.push(P(ball(r,7),c,x,y,z,0,0,0,1,s,1));
    const flush=()=>{const m=mk(parts,0);parts=[];group.add(m);return m};
    function flowers(x,z){
      const y=ground(x,z);
      for(let j=0;j<6;j++){
        const u=x+.42*Math.cos(j),v=z+.42*Math.sin(j);
        O(u,y+.13,v,.28,j%2?'#659b42':'#4a8845',.84);
        O(u,y+.37,v,.14,[cream,'#ef7552','#ffcb42'][j%3]);
      }
    }
    for(const [i,pos] of [board,...lots.map(q=>q.post)].entries()){
      const angle=i?lots[i-1].r:0;
      const x=pos.x+(i?2.15*Math.cos(angle):0),z=pos.z-(i?2.15*Math.sin(angle):0),y=ground(x,z);
      for(const s of [-1,1]){
        B(x+s*.74,y+.86,z,.14,1.95,.16,wood);
        B(x+s*.74,y+1.87,z,.22,.14,.23,gold);
      }
      B(x,y+1.34,z,2.14,1.01,.23,honey);
      B(x,y+1.34,z,2.01,.9,.25,i?teal:'#8f4232');
      flowers(x-.88,z);flowers(x+.88,z);
      const sign=flush();
      sign.geometry.translate(-x,0,-z);
      sign.position.set(x,0,z);sign.rotation.y=angle;signs.push(sign);
      const canvas=document.createElement('canvas');canvas.width=384;canvas.height=156;
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
      const panel=new T.PlaneGeometry(1.98,.85);
      for(const side of [-1,1]){
        const face=new T.Mesh(panel,material);face.position.set(0,y+1.34,.14*side);
        face.rotation.y=side===1?0:Math.PI;sign.add(face);
      }
      labels.push((title,subtitle)=>{
        const c=canvas.getContext('2d');c.clearRect(0,0,384,156);c.textAlign='center';
        c.fillStyle=cream;c.font='bold 52px Georgia';c.fillText(title,192,69,362);
        c.fillStyle='#ffda82';c.font='bold 37px sans-serif';c.fillText(subtitle,192,124,361);map.needsUpdate=true;
      });
    }
    for(const p of [...lots.map(q=>q.post),{x:-46,z:114}]){
      const dx=p.x-square.x,dz=p.z-square.z,n=Math.ceil(Math.hypot(dx,dz)/1.04),r=Math.atan2(dx,dz);
      for(let i=2;i<n;i++){
        const x=square.x+dx*i/n,z=square.z+dz*i/n;
        const h=ground(x,z);
        B(x,h+.015,z,1.5,.075,.89,i%3===1?'#dbab72':'#e8c38b',r+.033*Math.sin(i));
        for(const side of [-1,1]){
          const u=x+.54*side*Math.cos(r),v=z-.54*side*Math.sin(r);
          O(u,h+.064,v,.048,dark,.4);
          if(i%4===1&&side===1){
            const a=x+Math.cos(r),b=z-Math.sin(r);
            O(a,ground(a,b)+.03,b,.22,'#93af60',.57);
            O(a,ground(a,b)+.14,b,.093,cream);
          }
        }
      }
    }
    const h=ground(square.x,square.z);
    for(const [radius,color,offset] of [[1.71,wood,0],[1.57,honey,.023],[1.21,teal,.045],[.94,cream,.068]]){
      parts.push(P(cyl(radius,radius,.12,16),color,square.x,h+offset,square.z));
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      B(square.x+.46*Math.sin(a),h+.14,square.z+.46*Math.cos(a),.15,.028,i%2?.45:.78,i?'#296f66':'#d7553e',a);
    }
    O(square.x,h+.17,square.z,.19,gold,.36);
    stages.push(flush());
    const x=square.x,z=square.z+3,y=ground(x,z);
    for(const s of [-1,1]){
      const u=x+s*1.55;
      for(const j of [-1,1]){
        B(u+j*.92,y+.2,z,.17,.69,.51,wood);
        B(u+j*.92,y+.71,z+.27,.14,.98,.14,wood);
      }
      for(const j of [-1,0,1])B(u,y+.58,z+j*.21,2.62,.13,.185,honey);
      for(const h of [.88,1.12])B(u,y+h,z+.29,2.54,.19,.1,teal);
      for(const j of [-1,1])benches.push({x:u+j*.59,z:z-.09,y:y+.12,r:Math.PI});
      flowers(x+s*3.35,z+.1);
      for(let j=0;j<5;j++){
        const u=x+(1.22+j*.65)*s,v=z+1.64;
        O(u,y+.38,v,.58,j%2?'#49864a':'#6da247',1.35);
        O(u,y+.89,v-.14,.16,j%2?'#f48776':cream);
      }
    }
    stages.push(flush());
    const bulbs=[];
    for(const sign of signs){
      const a=sign.position.x-1.52*Math.cos(sign.rotation.y),
        v=sign.position.z+1.52*Math.sin(sign.rotation.y),h=ground(a,v);
      bulbs.push(P(box(.356,.567,.356),'#ffed9e',a,h+3.16,v));
      B(a,h+1.34,v,.16,2.86,.16,wood);B(a,h+.25,v,.34,.56,.34,teal);
      B(a,h+2.84,v,.45,.1,.45,dark);B(a,h+3.16,v,.34,.56,.34,'#ffde72');
      parts.push(P(cone(.44,.37,4),teal,a,h+3.62,v,0,Math.PI/4));
      O(a,h+3.84,v,.083,gold);
    }
    const lanterns=flush();stages.push(lanterns);
    const bright=new T.MeshBasicMaterial({vertexColors:true});
    const shine=mk(bulbs,0,bright);shine.castShadow=false;lanterns.add(shine);
    const lights=[];
    for(const s of [-1,1])for(const j of [-1,1]){
      B(x+3.16*s,y+1.47,z+j*1.22,.17,3.18,.17,wood);
      B(x+3.16*s,y+2.86,z+j*1.22,.28,.31,.28,gold);
    }
    for(const s of [-1,1]){
      B(x,y+3,z+s*1.25,6.94,.2,.22,honey);
      for(let i=-5;i<=5;i++){
        B(x+i*.66,y+3.38,z+s*.82,.665,.13,1.82,i%2?cream:'#df5944',0,s*.34);
        B(x+i*.66,y+3,z+s*1.67,.66,.24,.12,i%2?cream:'#df5944');
      }
    }
    for(let i=-5;i<=5;i++){
      const h=y+2.43+.014*i*i;
      lights.push(P(ball(.105,7),i%2?gold:cream,x+i*.56,h,z-1.2));
      B(x+i*.56,(y+3+h)/2,z-1.2,.022,y+3-h,.022,dark);
    }
    const roof=flush();stages.push(roof);
    const string=mk(lights,0,bright);string.castShadow=false;roof.add(string);
  }
  function draw(){
    if(!loaded||!data)return;
    const n=data.works.length;
    stages.forEach((m,i)=>m.visible=i<n);
    labels[0]('La plaza',n===4?'¡Lista!':works[n][0]+' · '+n+'/4');
    lots.forEach((p,i)=>{
      const taken=data.plots[i];
      labels[i+1](p.name,taken==='mine'?'Tu parcela':taken?'Reservada':'Solar libre');
    });
  }
  function step(on){
    group.visible=!!(on&&data&&near(pl,square,78));
    if(!group.visible)return;
    if(!loaded){build();draw()}
    if(rising){
      const t=Math.min(1,(performance.now()-rising.start)/640);
      rising.mesh.position.y=-2.5*(1-t)**3;
      if(t===1)rising=null;
    }
    if(confirming&&(!near(pl,confirming.pos,3.1)||performance.now()>confirming.until))confirming=null;
  }
  function ask(id,pos,label,fn){
    return {l:confirming?.id===id?'Confirmar · '+label:label,f:()=>{
      if(!data||!near(pl,pos,3.1))return;
      if(confirming?.id!==id||performance.now()>confirming.until){
        confirming={id,pos,until:performance.now()+6500};
        return toast(id.startsWith('plot')&&state().home?
          'Las plantas que no quepan volverán como semillas. Pulsa otra vez para mudar.':
          'Pulsa otra vez para confirmar. Aléjate para cancelar.');
      }
      confirming=null;fn();
    }};
  }
  function mark(i=-1){
    clearGuide();
    if(i<0)guide('Plaza del barrio',board);
    else guide('Solar · '+lots[i].name,lots[i].post);
  }
  function request(i){
    const row=entry(),s=state(),stock=s.lake29?.stock;
    if(!row||row.pendingWork||data.works.length!==i)return;
    const [,key,n]=works[i];
    if(!(stock?.[key]>=n))return;
    const receipt=crypto.randomUUID();
    row.pendingWork={i,receipt};stock[key]-=n;
    if(!save()){stock[key]+=n;delete row.pendingWork;return toast('Guarda tu partida antes de aportar.')}
    send({kind:'work',i,receipt});
  }
  function action(){
    if(!data||!group.visible)return null;
    const n=data.works.length,s=state();
    if(near(pl,board,2.92)){
      const i=lots.findIndex((_,j)=>!data.plots[j]);
      const b=i<0?null:{l:'Buscar solar',f:()=>{
        for(let k=0;k<lots.length;k++){
          const j=(route+k)%lots.length;
          if(!data.plots[j]){route=j+1;return mark(j)}
        }
      }};
      if(n===works.length)return [{l:'Diario de obra',f:()=>toast(data.works.map((o,j)=>works[j][0]+' · '+o.by).join(' / '),7)},b];
      const [title,key,qty,source,station]=works[n];
      if(entry()?.pendingWork)return [{l:'Guardando aporte…',f:()=>{}},b];
      if(!(s.lake29?.stock?.[key]>=qty))return [{l:title+' · Buscar '+costLabel(n),f:()=>{
        clearGuide();track(station);toast('Para '+title.toLowerCase()+' consigue '+costLabel(n)+' en '+source+'.',5)
      }},b];
      return [ask('work'+n,board,title+' · Aportar '+costLabel(n),()=>request(n)),b];
    }
    if(n>=2){
      const spot=benches.filter(q=>near(pl,q,1.95)&&!roster().some(p=>p.area==='lago'&&p.act===6&&near(p,q,.7)))
        .sort((a,b)=>Math.hypot(pl.x-a.x,pl.z-a.z)-Math.hypot(pl.x-b.x,pl.z-b.z))[0];
      if(spot)return [{l:'Descansar en la plaza',f:()=>sit(spot)},null];
    }
    const i=lots.findIndex(o=>near(pl,o.post,2.55));
    if(i<0||data.plots[i]||owns(s.lot,i))return null;
    const p=lots[i],fee=s.home?'Mudar gratis':'Construir · 300 🪙';
    return [ask('plot'+i,p.post,p.name+' · '+fee,()=>{
      const error=check(p);
      if(error)return toast(error);
      if(!s.home&&s.coins<300)return toast('Necesitas 300 monedas para construir.');
      if(pendingPlot!=null)return;
      pendingPlot=i;send({kind:'plot',i});
    }),{l:'Buscar la plaza',f:()=>mark()}];
  }
  function sync(next,answer){
    const old=data;data=next;
    if(!data){
      confirming=null;pendingPlot=null;group.visible=false;
      if(rising)rising.mesh.position.y=0;
      rising=null;
      if(old)clearGuide();
      return;
    }
    const row=entry(),pending=row?.pendingWork;
    if(pending&&Number.isInteger(pending.i)&&works[pending.i]&&(data.works[pending.i]||!old||answer==='work')){
      if(data.works[pending.i]?.receipt!==pending.receipt){
        const [,k,n]=works[pending.i],stock=state().lake29?.stock||{};
        stock[k]=(stock[k]||0)+n;toast('Aporte devuelto · '+costLabel(pending.i));
      }
      delete row.pendingWork;save();
    }
    if(old&&data.works.length>old.works.length){
      const i=data.works.length-1;
      toast(data.works[i].by+' completó '+works[i][0]+' · '+data.works.length+'/4',4);
      if(group.visible){tone(660,0,.22,.08,'triangle');tone(880,.12,.3,.08,'triangle');if(!still()){
        if(rising)rising.mesh.position.y=0;
        if(i>0)rising={mesh:stages[i],start:performance.now()};
        dust(board);
      }}
    }
    if(answer==='plot'||!old){
      const i=data.plots.indexOf('mine');
      if(i>=0&&!owns(state().lot,i)){
        if(pendingPlot===i&&near(pl,lots[i].post,3)&&!check(lots[i])){
          toast('Barrio del Lago · '+lots[i].name,2);
          place(lots[i]);
        }
        if(!owns(state().lot,i))send({kind:'release',i});
      }
      pendingPlot=null;
    }
    if(JSON.stringify(data)!==JSON.stringify(old))draw();
  }
  function moved(){
    const i=data?.plots.indexOf('mine')??-1;
    if(i>=0&&!owns(state().lot,i))send({kind:'release',i});
  }
  function reserved(p){
    if(!data||p.a!=='lago')return '';
    if(near(p,square,6.3)||near(p,board,4.6))return 'Deja libre la plaza del barrio';
    if(lots.some((q,i)=>near(p,q,8.7)&&data.plots[i]!=='mine'))return 'Elige el solar desde su letrero';
    return '';
  }
  return {step,action,mark,sync,status,reserved,moved};
}
