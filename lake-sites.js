// Los seis lugares se construyen una sola vez. Cada fachada combina sus piezas
// con el mismo material de madera, piedra y tela que utiliza la aldea.
function makeLakeSites({T,scene,P,mk,box,cyl,ball,cone,ground,canStand,blocked,pl,PZ,PRA,still,farm,quality,
  protectedSites=[],solids=[],S=()=>null,pathD=()=>99,path2D=()=>99}){
  const sites={},animals=[],trees=[],pi=Math.PI,wood='#915237',oak='#ce8952',cream='#fff1c4',iron='#344957',
    red='#c94939',gold='#ffbd38',blue='#298387',dark='#482f2b';
  const reserved=[[14,PZ+12,8],[18.5,PZ+23,8],[-11.5,PZ+11,7],[-19,PZ+21,8],[-8,PZ+25,6],[6,PZ+13,6],[44,PZ+58,7],[PRA.x,PRA.z,32]];
  for(const point of protectedSites)reserved.push([point.x,point.z,4.8]);
  const home=S()?.lot;
  if(home?.a==='lago')reserved.push([home.x,home.z,8]);
  const free=(x,z)=>canStand(x,z)&&!blocked(x,z)&&ground(x,z)>.5;
  function position(dx,dz,plaza){
    let best,score=Infinity;
    // Se amplía el radio solo si una parcela de una partida anterior impide
    // usar el emplazamiento habitual.
    for(let j=0;j<1200&&(j<220||!best);j++){
      const a=j*2.399963,r=1.16*Math.sqrt(j);
      const u=dx+r*Math.cos(a),v=PZ+dz+r*Math.sin(a);
      // Reservar la playa y comprobar el suelo bajo las esquinas del porche.
      if(plaza&&(v<PZ+8||Math.abs(u)<6))continue;
      if(!free(u,v)||reserved.some(([x,z,k])=>Math.hypot(u-x,v-z)<k))continue;
      const yaw=Math.atan2(-u,PZ+17-v),x=u+Math.sin(yaw)*3.6,z=v+Math.cos(yaw)*3.6;
      if(!free(x,z)||reserved.some(([px,pz,k])=>Math.hypot(x-px,z-pz)<Math.min(k,6)))continue;
      let cost=r*.055+Math.max(0,5-Math.min(pathD(u,v),path2D(u,v)))*3;
      if(cost>=score)continue;
      const y=ground(u,v);
      for(let i=0;i<8;i++){
        const h=i*pi/4,px=u+2.45*Math.cos(h),pz=v+2.45*Math.sin(h);
        cost+=free(px,pz)?Math.abs(ground(px,pz)-y)*.48:4;
      }
      if(plaza){
        let level=true;
        for(const a of [-1,1])for(const b of [-1,1]){
          const px=u+a*2.4*Math.cos(yaw)+b*2.2*Math.sin(yaw);
          const pz=v-a*2.4*Math.sin(yaw)+b*2.2*Math.cos(yaw);
          const floor=ground(px,pz);
          if(floor<.65||Math.abs(floor-y)>.85)level=false;
        }
        if(!level)continue;
      }
      if(cost<score){best={x,z,u,v,y,yaw};score=cost}
      if(cost<.55)break;
    }
    return best;
  }
  let parts=[],root,saw,can;
  const B=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>parts.push(P(box(w,h,d),c,x,y,z,rx,ry,rz));
  const O=(x,y,z,r,c,sx=1,sy=1,sz=1)=>parts.push(P(ball(r,7),c,x,y,z,0,0,0,sx,sy,sz));
  const C=(x,y,z,a,b,h,c,rx=0,rz=0)=>parts.push(P(cyl(a,b,h,9),c,x,y,z,rx,0,rz));
  function flush(){
    const m=mk(parts,0);parts=[];root.add(m);return m;
  }
  function fence(x,z,n){
    for(let i=0;i<=n;i++){
      B(x+i,.42,z,.13,1.1,.13,wood);B(x+i,.96,z,.17,.09,.17,cream);
    }
    for(const h of [.32,.75])B(x+n/2,h,z,n,.1,.1,oak);
  }
  function shed(c){
    B(0,1.08,-.65,3.6,2.5,2.45,c);
    for(let i=-5;i<=5;i++)B(i*.32,1.2,.59,.05,2.2,.06,wood);
    for(const s of [-1,1]){
      B(1.05*s,2.79,-.65,2.48,.19,3.2,iron,0,0,-s*.48);
      B(1.05*s,2.77,1,2.48,.13,.14,cream,0,0,-s*.48);
      B(s*1.76,1.17,.62,.16,2.4,.18,cream);
    }
    for(let i=0;i<6;i++)B(0,2.38+i*.15,-.65,3.65-.58*i,.16,2.42,c);
    B(0,3.4,-.65,.25,.2,3.34,wood);
    B(0,2.29,.65,3.75,.12,.12,cream);
  }
  function orchard(){
    C(0,.54,5.8,.56,.49,1.08,blue);
    for(const y of [.19,.9])C(0,y,5.8,.57,.57,.09,iron);
    C(0,1.09,5.8,.5,.5,.055,'#65dfe9');
    flush();
    C(0,.4,0,.27,.31,.52,blue);C(.35,.54,0,.07,.09,.64,blue,0,-1);
    for(let i=0;i<6;i++)O(.64+i*.054,.64-.15*i,0,.054,'#8cecff');
    can=flush();can.visible=false;
    fence(-2.5,-1.48,5);
    for(const s of [-1,1]){
      B(s*1.47,.08,0,1.65,.25,1.8,'#73482f');
      for(const b of [-1,1])B(s*1.47,.16,b*.87,1.72,.19,.13,oak);
      B(s*1.47,.47,1.18,.13,.9,.12,wood);B(s*1.47,.84,1.18,.72,.48,.09,cream);
      O(s*1.47,.84,1.25,.16,s<0?red:'#91b440',1,s<0?1:1.24,.55);
      O(s*1.47+.12,.998,1.25,.063,'#548550',1.8,.72,.65);
    }
    flush();
    for(const s of [-1,1]){
      C(0,1.02,0,.12,.2,2,wood);
      for(const b of [-1,1])C(b*.28,1.42,0,.06,.1,.97,wood,0,-b*.65);
      for(let i=0;i<6;i++)O(.47*Math.cos(i*1.28),1.96+(i%2)*.59,.42*Math.sin(i*1.28),.73,i%2?'#96bc45':'#4e944b');
      const trunk=flush();trunk.position.x=s*1.47;
      for(let i=0;i<10;i++){
        const x=1.03*Math.sin(i*2.4),y=1.71+i%4*.31,z=1.01*Math.cos(i*2.4);
        O(x,y,z,.168,s<0?'#fa523b':'#f8cf49',1,s<0?1:1.3,1);
        C(x,y+.167,z,.023,.025,.17,wood);
      }
      const m=flush();m.position.x=s*1.47;const drops=[];
      for(let i=0;i<3;i++){
        O(0,0,0,.23,s<0?'#fa523b':'#f8cf49',1,s<0?1:1.3,1);
        O(.1,.23,0,.1,'#76b34c',1.5,.6,1);
        const d=flush();d.position.set(s*[2.65,1.65,.52][i],.3,[2.3,3.65,2.35][i]);drops.push(d);
      }
      trees.push({m,trunk,drops,key:s<0?'manzana':'pera'});
    }
  }
  function cabin(){
    shed('#b36a40');
    B(0,1.1,.7,1.12,2.16,.17,dark);
    B(0,1.04,.8,.94,2.04,.14,blue);
    for(let j=-2;j<=2;j++)B(.17*j,.94,.878,.018,1.72,.02,'#216369');
    O(.31,1,.94,.078,gold);
    for(const s of [-1,1]){
      B(s*1.14,1.51,.65,.84,.94,.15,dark);
      B(s*1.14,1.51,.744,.68,.79,.08,'#ffe789');
      B(s*1.14,1.51,.81,.06,.86,.05,oak);
      B(s*1.14,1.51,.81,.74,.06,.05,oak);
      B(s*1.14,.95,.875,1,.25,.48,wood);
      for(let j=-2;j<=2;j++){
        O(s*1.14+j*.17,1.1,.96,.14,'#559653');
        O(s*1.14+j*.17,1.2,.98,.083,j%2?cream:red);
      }
      B(0,.13,1.18+s*.33,2.14,.23,.63,oak);
      C(s*1.68,1,1.6,.07,.09,2,wood);
      C(s*1.68,2.09,1.6,.14,.14,.29,gold);
      C(s*1.68,2.29,1.6,.07,.21,.14,iron);
    }
    B(0,2.24,1.26,3.82,.13,1.06,blue,.16);
    B(0,2.13,1.79,3.84,.15,.12,cream);
    C(0,2.79,1.08,.45,.45,.12,gold,pi/2);
    C(0,2.79,1.16,.36,.36,.12,blue,pi/2);
    B(0,2.7,1.25,.105,.33,.09,cream);O(0,2.99,1.25,.077,cream);
    B(-1.39,3.14,-1.24,.47,1.78,.48,red);B(-1.39,4.04,-1.24,.62,.18,.63,cream);
    flush();
  }
  function ranch(){
    shed(red);
    B(0,1.04,.69,1.78,2.1,.14,dark);
    for(const s of [-1,1]){
      B(.42*s,1,.78,.78,1.91,.12,red);
      B(.42*s,1,.86,.09,1.96,.08,cream,0,0,s*.39);
      fence(s<0?-2.7:.7,2.63,2);
    }
    B(0,2.73,.61,.78,.52,.11,cream);
    for(let i=-2;i<=2;i++)B(i*.14,2.73,.69,.08,.4,.08,iron);
    flush();
    for(const [key,x,z,c,r] of [['gallina',-.63,2.26,cream,.29],['conejo',.6,2.25,'#d89971',.27],['vaca',-1.72,1.53,cream,.54],['oveja',1.72,1.53,'#ffefd2',.46]]){
      const hen=key==='gallina',cow=key==='vaca',rabbit=key==='conejo';
      O(0,1.18,0,1,c,.91,.85,1.19);
      for(const s of [-1,1]){
        for(const h of hen?[0]:[-.63,.63])C(.46*s,.44,h,.15,.13,.86,hen?gold:dark);
        if(cow)O(.71*s,1.34,-.22,.51,iron,.48,1,.9);
        if(key==='oveja')for(let i=-1;i<=1;i++)O(.62*s,1.5,.59*i,.48,cream);
      }
      O(0,1.78,.94,.72,key==='oveja'?wood:c);
      for(const s of [-1,1]){
        O(.31*s,1.89,1.55,.096,dark);
        if(!hen)O((rabbit?.3:.65)*s,2.23,.91,.25,c,rabbit?.72:1.35,rabbit?2.6:.67,.68);
        if(cow)parts.push(P(cone(.14,.5,7),gold,s*.42,2.49,.9));
      }
      if(hen){
        O(0,2.48,.9,.23,red,.64,1.2,1.8);
        parts.push(P(cone(.22,.55,6),gold,0,1.72,1.76,pi/2));
      }else O(0,1.51,1.59,.33,key==='oveja'?dark:'#ed9984',cow?1.54:.84,.8,.69);
      const m=flush();m.scale.setScalar(r);
      animals.push({m,key,x,z,r});
    }
  }
  function mill(){
    shed(oak);
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
      const x=-2.12+i*.53+j*.26,y=.26+j*.44;
      C(x,y,1.36,.26,.26,1.8,wood,pi/2);C(x,y,2.28,.207,.207,.04,cream,pi/2);
    }
    B(.75,.78,1.6,2,.22,.83,oak);
    for(const s of [-1,1])B(.75+s*.77,.36,1.6,.18,.88,.6,wood);
    C(.75,1.86,.89,.73,.73,.11,'#aebecc',pi/2);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      B(.75+Math.sin(a)*.73,1.86+Math.cos(a)*.73,.89,.19,.21,.096,cream,0,0,-a-.42);
    }
    C(.75,1.86,1,.17,.17,.16,iron,pi/2);
    B(.75,1.04,1.64,2,.28,.47,wood);B(.75,1.05,1.64,.64,.3,.49,gold);flush();
    B(0,1.32,1.66,.085,.51,.62,cream);B(0,1.66,1.66,.15,.18,.73,iron);saw=flush();
  }
  function mine(){
    for(let i=0;i<9;i++){
      const a=i*pi/8;
      parts.push(P(new T.DodecahedronGeometry(1.09),i%2?'#80778a':'#66687b',Math.cos(a)*1.86,Math.sin(a)*2.46,-.43,.12*i,.7*i));
    }
    B(0,1.11,.42,2.81,2.68,.19,'#242137');
    for(const s of [-1,1]){
      B(s*1.19,1.16,.79,.28,2.79,.31,wood,0,0,.1*s);
      B(.43*s,.08,1.5,.088,.13,1.97,iron);
      for(let i=0;i<3;i++)parts.push(P(new T.OctahedronGeometry(.42),i%2?'#91e5ed':'#a691ed',s*(1.49+i*.32),.38,.95,0,0,-s*i*.19,.7,1.7,.8));
    }
    for(let i=0;i<5;i++)B(0,.03,.8+i*.38,1.47,.12,.18,wood);
    B(0,2.55,.79,3.32,.36,.44,oak);
    C(0,2.09,1,.24,.24,.42,gold);C(0,2.32,1,.28,.29,.11,iron);flush();
  }
  function kitchen(){
    C(0,.52,0,1.26,1.37,1.36,'#b76547');
    O(0,1.23,0,1.34,'#e07d4a',1,.97,1);
    C(0,2.54,-.47,.32,.41,1.46,red);
    C(0,3.32,-.47,.51,.51,.21,cream);
    for(let i=0;i<9;i++){
      const a=i*pi/8;
      B(.84*Math.cos(a),1.04+.84*Math.sin(a),1.16,.3,.34,.32,cream,0,0,a);
    }
    C(0,1.07,1.16,.79,.79,.26,dark,pi/2);
    B(0,.52,1.4,2.42,.17,.68,wood);
    for(const s of [-1,1]){
      O(1.6*s,.35,0,.47,oak);
      for(let i=-1;i<=1;i++)O(1.6*s+i*.15,.79,0,.17,i?red:'#7aaa42');
      parts.push(P(cone(.24,.65,7),gold,.23*s,1.02,1.34));
    }
    parts.push(P(cone(.21,1.05,8),'#ff862f',0,1.13,1.36));flush();
  }
  function market(){
    B(0,.43,.31,3.6,1,.92,oak);
    for(const s of [-1,1])B(s*1.66,1.31,0,.18,2.91,.18,wood);
    for(let i=-4;i<=4;i++){
      const c=i%2?cream:blue,x=i*.46;
      B(x,2.72,.19,.46,.16,2.4,c,.17);
      O(x,2.42,1.34,.23,c,1,1.26,.54);
      for(let j=0;j<3;j++)O(x*.79,.99+j%2*.11,j*.23,.18,[gold,red,'#bada4a'][Math.floor((i+4)/3)]);
    }
    for(let i=-1;i<=1;i++)B(i*1.14,.93,.74,1.06,.25,.12,wood);
    flush();
  }
  for(const [key,x,z,build] of [
    ['orchard',-29,38,orchard],['ranch',-14,43,ranch],['market',-21,14,market],
    ['kitchen',23,14,kitchen],['mill',28,28,mill],['mine',43,41,mine],['cabin',10,22,cabin]
  ]){
    const p=position(x,z,['market','cabin','kitchen'].includes(key));
    if(!p)throw Error('No hay terreno accesible para '+key);
    root=new T.Group();root.name='lago-'+key;root.visible=false;
    root.position.set(p.u,p.y,p.v);root.rotation.y=p.yaw;scene.add(root);
    sites[key]={x:p.x,z:p.z,g:root};
    reserved.push([p.u,p.v,10]);
    solids.push({x:p.u,z:p.v,r:key==='ranch'?2.31:1.78});
    B(0,-.62,0,key==='ranch'?5.63:4.72,1.27,key==='ranch'?5.5:4.4,'#a88d65');
    build();
  }
  // Las huellas, las indicaciones y los vecinos usan el mismo suelo transitable.
  function trail(a,b){
    const todo=[[a.x,a.z,null]],seen=new Set(),dirs=[[-1,0],[1,0],[0,1],[0,-1],[-1,1],[1,1],[-1,-1],[1,-1]];
    for(let i=0;i<todo.length&&i<12500;i++){
      const node=todo[i],[x,z]=node;
      if(Math.hypot(x-b.x,z-b.z)<1.1){
        const path=[[b.x,b.z]];
        for(let p=node;p;p=p[2])path.push([p[0],p[1]]);
        return path.reverse();
      }
      for(const [dx,dz] of dirs){
        const u=x+dx,v=z+dz,key=Math.round(u)*10000+Math.round(v);
        if(seen.has(key))continue;
        seen.add(key);
        if(free(u,v)&&free(x+dx*.5,z+dz*.5))todo.push([u,v,node]);
      }
    }
    return [];
  }
  const roads=new T.Group();roads.name='Paseo del Lago';scene.add(roads);root=roads;
  const routes={};
  const hub={x:0,z:PZ+10};
  for(const [a,b] of [['orchard','ranch'],['ranch','market'],['market','hub'],['hub','kitchen'],['kitchen','mill'],['mill','mine'],['cabin','hub']]){
    const route=routes[a]=trail(sites[a]||hub,sites[b]||hub);
    for(let j=1;j<route.length;j++){
      const [x,z]=route[j],[u,v]=route[j-1],yaw=Math.atan2(x-u,z-v);
      if(Math.min(pathD(x,z),path2D(x,z))<1.25)continue;
      for(let i=0;i<3;i++){
        const off=(i-1)*.46+.07*Math.sin(j*3+i),px=x+off*Math.cos(yaw),pz=z-off*Math.sin(yaw);
        parts.push(P(ball(.38,6),(j+i)%3?'#d4b480':'#edd09b',px,ground(px,pz)+.012,pz,0,yaw,0,.65,.12,1.08));
      }
      if(j%8===3){
        const px=x+Math.cos(yaw)*1.32,pz=z-Math.sin(yaw)*1.32,y=ground(px,pz);
        C(px,y+.35,pz,.06,.09,.8,wood);C(px,y+.83,pz,.14,.14,.24,gold);C(px,y+.99,pz,.05,.2,.12,blue);
        for(let i=0;i<4;i++)O(px+Math.sin(i)*.34,y+.17,pz+Math.cos(i)*.36,.1,i%2?cream:gold);
      }
    }
  }
  if(parts.length)flush();
  function local(k){
    const g=sites[k].g,a=g.rotation.y,dx=pl.x-g.position.x,dz=pl.z-g.position.z;
    return [dx*Math.cos(a)-dz*Math.sin(a),dx*Math.sin(a)+dz*Math.cos(a)];
  }
  function activity(k){
    const [x,z]=local(k);
    if(k==='mill')return {x,z,hit:Math.abs(saw.position.x-.75)<.32};
    const tree=trees[x>.001?1:0],fruit=tree.drops.findIndex(m=>m.visible&&Math.hypot(m.position.x-x,m.position.z-z)<1.08);
    return {id:tree.key,water:z>4.7,fruit,x,z};
  }
  let effect='',since=-10,timeNow=0;
  function animate(k){effect=k;since=timeNow}
  const list=Object.values(sites);
  function step(on,time){
    timeNow=time;roads.visible=on;
    if(on)saw.position.x=.75+.89*Math.sin(time*2.1);
    const far=quality()>=2?50:83;
    for(const q of list)q.g.visible=on&&(pl.x-q.x)**2+(pl.z-q.z)**2<far*far;
    if(!on||(!sites.orchard.g.visible&&!sites.ranch.g.visible))return;
    const state=farm(),calm=still();
    const elapsed=time-since;
    can.visible=elapsed<1&&effect.startsWith('water');
    can.position.set(effect.endsWith('pera')?.86:-2.12,1.15,1.3);
    for(const {m,trunk,drops,key} of trees){
      const p=state?.trees?.[key],stage=p?.stage??'ripe';
      trunk.visible=!!p;m.visible=!!p&&stage==='ripe';
      const growing=effect==='water'+key&&elapsed<1&&!calm;
      const size=stage==='young'?.33:stage==='growing'?.56+.2*p.work-(growing?.23*(1-elapsed):0):1;
      trunk.scale.setScalar(size);m.scale.setScalar(size);
      trunk.rotation.z=!calm&&effect===key&&elapsed<.6?.14*Math.sin(elapsed*29):0;
      drops.forEach((d,i)=>{
        d.visible=stage==='fallen'&&!(p.mask&(1<<i));
        d.position.y=.32+(calm?0:.08*Math.sin(time*4+i))+(effect===key&&!calm?Math.max(0,1.9-elapsed*3):0);
      });
    }
    for(const {m,key,x,z} of animals){
      m.visible=!!state?.animals?.[key];
      if(!m.visible)continue;
      const t=calm?0:time*1.16+x*2,walk=calm?0:Math.sin(t);
      m.position.set(x+.24*walk,.026+(!calm&&effect===key&&elapsed<.6?.38*Math.sin(elapsed*5.2):0)+(key==='conejo'?Math.max(0,Math.sin(t*3))*.16:0),z);
      m.rotation.y=calm?0:.69*Math.cos(t);
      m.rotation.x=calm?0:(key==='gallina'?.14:.046)*Math.sin(t*5);
    }
  }
  return {sites,step,activity,animate,routes};
}
