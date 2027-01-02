// Villa Canela. No se construye hasta que el jugador se acerca por la orilla norte.
function makePueblo({T,kit,ground,pl,state,save,roster,online,send,sit,toast,tone,still}){
  const {X,Z,H,houses,fires,snow,spa,region,empty,apply}=plaza43;
  const {batch,group,lamp,glow}=kit,{sin,cos,PI,hypot,abs}=Math;
  const snowWhite='#f3fbff',cedar='#965336',honey='#cc8050',dark='#4d3641',gold='#ffc463';
  const colors=['#176668','#a73f38','#425f9a'];
  const dist=p=>hypot(pl.x-p.x,pl.z-p.z);
  const child=(g,x=0,y=0,z=0)=>{
    const q=new T.Group();q.position.set(x,y,z);g.add(q);return q;
  };
  const ball=new T.SphereGeometry(1,12,9),cone=new T.ConeGeometry(1,1,9);
  const ell=(b,c,x,y,z,a,d=a,e=a)=>b.add(ball,c,x,y,z,0,0,0,a,d,e);
  const cyl=(b,c,x,y,z,r,h)=>b.add(drum,c,x,y,z,0,0,0,r,h,r);
  const drum=new T.CylinderGeometry(1,1,1,12);
  const seats=[],covered=[],palettes=[],figures=[],flames=[],clouds=[],cups=[];
  let root,water,roller,rolling,remote=null,theme,resetUntil=0,resetAt=-1;
  const solo=()=>state().pueblo43??=empty();
  const record=()=>remote||solo();
  const distTo=(x,z)=>hypot(pl.x-x,pl.z-z);
  const here=()=>region(pl.x,pl.z,1);
  let seed=734;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function chair(p,x,y,z,r,l){
    seats.push({x:p.x+x,y:y+H,z:p.z+z,r,l});
  }
  function lodge(p,i){
    const g=child(root,p.x-X,0,p.z-Z),front=child(g),b=batch(g,true),f=batch(front,true);
    covered.push({p,front});
    const color=colors[i],roof=i===0?'#b53631':i===1?'#255774':'#336964';
    b.box('#784734',0,-.02,0,11,.17,9.2);
    for(let k=-6;k<=6;k++)b.box(k%2?'#79412b':'#854e33',k*.805,.065,0,.775,.05,8.72);
    for(let k=0;k<10;k++){
      const c=k%2?cedar:honey,y=k*.43+.22;
      b.box(c,0,y,-4.42,11.26,.45,.46);
      for(const s of [-1,1]){
        b.box(c,s*5.3,y,0,.49,.45,9.32);
        f.box(c,s*3.29,y,4.39,4.25,.45,.46);
      }
    }
    for(let k=0;k<9;k++)f.box(k%2?cedar:honey,0,4.45+k*.43,0,10.9-1.22*k,.48,8.93);
    for(const s of [-1,1]){
      f.box(roof,3*s,6.1,0,7.8,.3,11.3,0,0,-s*.62);
      f.box(snowWhite,3*s,6.39,0,8,.45,11.52,0,0,-s*.62);
      f.box(dark,s*3.23,2.36,4.69,2.6,2.23,.23);
      for(const k of [-1,1])for(const n of [-1,1])
        f.box('#ffdc8b',s*3.23+k*.55,2.36+n*.47,4.83,1,.81,.095);
      f.box(snowWhite,3.23*s,1.24,4.86,2.98,.22,.55);
      f.box(dark,1.24*s,1.76,4.59,.27,3.65,.41);
      f.box(color,1.53*s,2,4.88,.35,2.86,.19);
      for(let k=0;k<6;k++){
        ell(f,k%2?'#257057':'#397867',s*(.46+k*.96),4.17+.37*sin(k*.67),4.91,.62,.28,.34);
        ell(f,[gold,'#ff8d72','#b1faff'][k%3],s*(.46+k*.96),3.96+.37*sin(k*.67),5.15,.12);
      }
      f.box('#f7dfb0',s*4.83,2.1,4.7,.15,4,.19);
    }
    f.box(color,0,4.83,4.98,3,1.8,.24);
    if(!i){
      f.box('#fff7dc',-.1,4.86,5.16,1,.75,.13);
      f.box('#fff7dc',0,4.41,5.16,1.54,.1,.13);
      f.add(new T.TorusGeometry(.26,.079,6,14),'#fff7dc',.52,4.87,5.16);
      for(let k=0;k<6;k++)f.box(k%2?color:'#fff5df',-1.5+k*.6,3.48,5.35,.61,.15,1.91,.24);
    }else{
      f.add(cone,'#f6fcff',0,4.87,5.16,0,0,0,.65,1.3,.16);
      f.box('#ffe8b4',0,4.41,5.2,.16,.43,.12);
    }
    f.box(cedar,-3.26,6.81,-2.4,1.04,3.52,1);
    f.box(snowWhite,-3.26,8.61,-2.4,1.35,.24,1.29);
    steam(p.x-3.26,H+8.75,p.z-2.4,1.9);
    // Estufa, banco, alfombra y zona de servicio.
    b.box('#645261',-3,1.44,-3.6,2.8,2.9,1.1);
    b.box(dark,-3,.95,-2.97,1.86,1.85,.31);
    b.box('#ff9847',-3,.83,-2.76,1.51,1.22,.14);
    b.box('#ffc95d',-3,.54,-2.63,.7,.65,.14);
    b.box('#512e26',-3,2.88,-3.47,3.27,.27,1.57);
    glow(g,-3,1,-2.55,'#ff9c3d',4.6);
    b.box(cedar,3.98,.53,1.35,1.24,.4,4.5);
    b.box(dark,4.62,1.14,1.35,.24,1.52,4.48);
    for(const z of [.35,2.35])chair(p,3.92,.45,z,-PI/2,'Descansar en el sofá');
    if(!i){
      b.box('#285b54',1,.82,-2.48,5.3,1.53,1.29);
      b.box('#efb275',1,1.61,-2.48,5.6,.21,1.63);
      for(let k=0;k<3;k++){
        const q=child(g,k+1,1.75,-2.27),m=batch(q);
        cyl(m,['#d45b39','#138d91','#da9549'][k],0,.21,0,.25,.43);
        cyl(m,'#683622',0,.44,0,.222,.02);
        m.add(new T.TorusGeometry(.14,.039,5,12),'#fff4c7',.25,.23,0);
        for(let j=0;j<k;j++)ell(m,'#fff6e7',-.09+.16*j,.49,0,.09);
        m.flush();cups.push(q);
      }
      for(let k=0;k<4;k++)cyl(b,k%2?gold:'#d65936',.45+k,2.45,-3.84,.28,.89);
      b.box(dark,1.95,1.97,-3.84,4.6,.18,.73);
      cyl(b,'#552f32',-.79,2.06,-2.42,.62,.72);
      cyl(b,'#edbb62',-.79,2.48,-2.42,.68,.14);
      steam(p.x-.79,H+2.58,p.z-2.42,.5);
    }else{
      b.box('#ffde9d',1.15,2.33,-4.1,3.3,2,.12);
      b.box('#3c6b82',1.15,2.33,-4,3.06,1.78,.12);
      for(let k=0;k<3;k++)b.add(cone,'#effaff',.25+k*.87,2.05,-3.84,0,0,0,.67,1.08,.12);
      b.box(cedar,-3,.53,1.87,2.49,1,3.83);
      b.box('#fff0d9',-3,1.12,1.87,2.55,.32,3.9);
      b.box(snowWhite,-3,1.45,.64,1.87,.32,.87);
    }
    const schemes=[];
    for(let k=0;k<(i?3:1);k++){
      const cloth=child(g),a=batch(cloth),c=colors[k];
      a.box(['#103d39','#6a1c20','#243362'][k],.13,.127,1,3.21,.05,4.05);
      for(const side of [-1,1]){
        a.box('#ffd492',.13+side*1.44,.16,1,.07,.02,3.97);
        a.box('#ffd492',.13,.16,1+side*1.84,2.96,.02,.08);
        a.box(c,3.93,.83,1.36+side*1.03,1.28,.22,1.91);
      }
      if(i)a.box(c,-3,1.33,2.41,2.6,.16,2.75);
      a.flush();schemes.push(cloth);
    }
    if(i)palettes.push(schemes);
    b.flush();f.flush();
  }
  function steam(x,y,z,size){
    for(let i=0;i<5;i++){
      const puff=glow(root,x-X,y-H,z-Z,'#fffaed',size);
      clouds.push({puff,y:y-H,x:x-X,i,size});
    }
  }
  function hearth(b,p){
    const x=p.x-X,z=p.z-Z;
    for(let n=0;n<12;n++)b.stone('#6b6879',x+1.25*cos(n*PI/6),.21,z+1.25*sin(n*PI/6),.52,.38,.45);
    for(const s of [-1,1]){
      b.box(cedar,x,.46,z,.57,.57,2,0,s*.85);
      b.box(cedar,x+s*2.94,.53,z,1,.55,4.3);
      for(const n of [-1,1])chair(p,2.94*s,.44,1.02*n,-s*PI/2,'Sentarse al fuego');
    }
    const fire=child(root,x,.39,z),a=batch(fire);
    for(let i=0;i<8;i++)a.add(cone,i%2?'#ffdf52':'#ff703a',.34*sin(i),.58,.39*cos(i),.12,i,.22,.49,1.2+rand(),.46);
    a.flush();glow(fire,0,.82,0,'#ff9e3a',6);flames.push(fire);
  }
  function snowman(p){
    const layers=[];
    for(let n=0;n<6;n++){
      const q=child(root,p.x-X,0,p.z-Z),a=batch(q);
      if(n===0)ell(a,'#c8e6f7',0,.15,0,1.25,.46,1.1);
      if(n===1)ell(a,snowWhite,0,.92,0,1.12);
      if(n===2){
        ell(a,'#effaff',0,2.16,0,.86);
        for(let k=0;k<3;k++)ell(a,dark,0,1.77+.32*k,.8,.082);
        for(const s of [-1,1])a.box('#804029',s*1.14,2.38,0,1.31,.12,.12,0,0,.43*s);
      }
      if(n>=3){
        const c=colors[n-3];
        ell(a,snowWhite,0,3.24,0,.74);cyl(a,c,0,2.79,0,.78,.21);
        a.box(c,-.41,2.49,.84,.26,.8,.13,0,0,-.22);
        for(const s of [-1,1])ell(a,dark,s*.24,3.39,.67,.085);
        a.add(cone,'#fd9139',0,3.2,.92,PI/2,0,0,.14,.65,.14);
        cyl(a,c,0,3.87,0,.8,.16);
        if(n===3)cyl(a,c,0,4.18,0,.59,.61);
        if(n===4){ell(a,c,0,3.91,0,.68,.54,.68);ell(a,snowWhite,0,4.45,0,.23)}
        if(n===5)a.add(cone,c,0,4.3,0,0,0,.21,.68,1.14,.68);
      }
      a.flush();layers.push(q);
    }
    figures.push(layers);
  }
  function build(){
    root=group('Villa Canela',X,H,Z);
    const b=batch(root,true);
    houses.forEach(lodge);fires.forEach(p=>hearth(b,p));snow.forEach(snowman);
    for(let j=0;j<32;j++){
      const a=j*PI/16,x=24+7*cos(a),z=4+5.3*sin(a);
      b.stone(j%3?'#63728a':'#87929e',x,.36,z,1.43,.68+rand()*.61,1.14);
      if(j%3===0)b.stone(snowWhite,x,1,z,1,.42,.8);
    }
    water=child(root,24,.79,4);
    const w=batch(water);
    for(let k=0;k<3;k++)w.add(drum,['#bbeadd','#69c7be','#38aaba'][k],0,k*.029,0,0,0,0,7.15-k*.79,.12,5.32-k*.65);
    for(let k=0;k<6;k++){
      const a=k*PI/3;
      chair(spa,3*cos(a),-.24,2.5*sin(a),-PI/2-a,'Entrar en las termas');
      w.add(new T.TorusGeometry(.86,.024,4,22),'#c1faf3',3*cos(a),.14,2.5*sin(a),PI/2,0,0,1,.7,1);
      if(k%2===0)steam(spa.x+4*cos(a),H+1,spa.z+3*sin(a),3.2);
    }
    w.flush();
    for(let k=0;k<5;k++)b.box(k%2?cedar:honey,24,.14+k*.19,11.9-k*.54,4,.32,.57);
    function path(x,z,u,v){
      const n=Math.ceil(hypot(u-x,v-z)/1.26);
      for(let k=0;k<n;k++){
        const a=x+(u-x)*k/n,c=z+(v-z)*k/n,y=ground(X+a,Z+c)-H;
        if(x===u&&x!==0&&abs(c)<1.8)continue;
        b.box(k%3?'#c79977':'#b48166',a,y-.08,c,3.34,.27,1.14,0,Math.atan2(u-x,v-z));
        if(k%8===1){
          const side=k%16===1?1:-1,r=a+side*2.31*(v-z)/n,t=c-side*2.31*(u-x)/n;
          lamp(b,r,y,t);glow(root,r,y+2.29,t,gold,3);
        }
      }
    }
    path(0,69,0,2);path(-23,0,16,0);
    for(const p of houses)path(p.x-X,0,p.x-X,p.z-Z+4.78);
    path(-23,0,-23,9);path(2,17,7,17);path(13,17,24,12);
    for(const s of [-1,1])b.box(cedar,s*3,2.32,24,.52,5,.52);
    b.box(dark,0,4.57,24,7.6,.59,.84);b.box(snowWhite,0,4.97,24,7.9,.25,.94);
    for(let k=-6;k<=6;k++){
      b.box(dark,k*.44,4.01+.008*k*k,24,.039,.78-.016*k*k,.039);
      ell(b,k%2?gold:'#fff5cf',k*.44,3.62+.016*k*k,24,.14);
    }
    for(let k=0;k<54;k++){
      const x=k<18?-36+k*4:(k%2?-1:1)*(33+rand()*5),z=k<18?-29-rand()*3:-26+(k-18)*1.57;
      const h=3+rand()*6;
      b.box(cedar,x,1,z,.53,2.3,.53);
      for(let j=0;j<3;j++){
        const r=h*(.32-j*.052),y=h*(.35+j*.219);
        b.add(cone,j%2?'#1b5958':'#326a61',x,y,z,0,0,0,r,h*.57,r);
        b.add(cone,snowWhite,x,y+h*.084,z,0,0,0,r*.97,h*.47,r*.97);
      }
    }
    b.flush();
    roller=new T.Mesh(ball,new T.MeshBasicMaterial({color:'#e2f6ff'}));root.add(roller);
  }
  function paint(data){
    flames.forEach((f,i)=>f.visible=!!data.fire[i]);
    figures.forEach((a,i)=>a.forEach((g,k)=>{
      const n=data.figure[i];g.visible=k===n||k>0&&k<3&&k<n;
    }));
    palettes.forEach((a,i)=>a.forEach((g,k)=>g.visible=k===data.decor[i]));
    cups.forEach((g,k)=>g.visible=k<data.cocoa[0]);
    theme=data;
  }
  function change(key,i,op43='next'){
    const m={key,i,was:record()[key][i],op43};
    if(remote)send(m);
    else if(online()||state().worlds37?.active&&state().worlds37.active!=='solo')return toast('Espera a que se conecte la sala');
    else if(apply(solo(),m,pl.x,pl.z)){theme=null;save()}
    tone(490,0,.16);
  }
  const inside=p=>abs(pl.x-p.x)<5.13&&abs(pl.z-p.z)<4.34;
  function rest(l){
    return {l,f:()=>{
      const peers=roster(),q=seats.filter(s=>s.l===l&&dist(s)<14&&!peers.some(p=>p.area==='hielo'&&p.act===6&&hypot(p.x-s.x,p.z-s.z)<.74))
        .sort((a,b)=>dist(a)-dist(b))[0];
      if(q)sit(q);else toast('Los asientos están ocupados');
    }};
  }
  function actions(){
    if(!root||!here())return;
    const data=record();
    if(rolling){
      const {i,d}=rolling,ready=d>=4,near=dist(snow[i])<4.7;
      return [{l:!ready?'Rodar · '+Math.ceil(4-d)+' m':near?'Colocar bola':'Volver al montón',f:()=>{
        if(ready&&near&&rolling&&rolling.n===record().figure[i]){rolling=null;change('figure',i,'build')}
        else toast(ready?'Vuelve al montón donde empezaste':'Camina por la nieve para agrandar la bola');
      }},{l:'Soltar bola',f:()=>rolling=null}];
    }
    const i=houses.findIndex(inside);
    if(i>=0){
      const sofa=rest('Descansar en el sofá');
      if(!i){
        if(dist(plaza43.sites.cocoa[0])>5.8)return [sofa,null];
        const n=data.cocoa[0];
        return [{l:['Calentar chocolate','Batir el cacao','Añadir malvaviscos','Servir chocolate'][n],f:()=>{
          change('cocoa',0);if(n===3)toast('¡A disfrutar del chocolate junto a la estufa!');
        }},sofa];
      }
      return [{l:'Tejidos · '+['pino','granate','arándano'][(data.decor[i-1]+1)%3],f:()=>change('decor',i-1)},sofa];
    }
    if(dist(spa)<8.5)return [rest('Entrar en las termas'),null];
    const j=fires.findIndex(p=>dist(p)<5.25);
    if(j>=0)return [{l:data.fire[j]?'Apagar fogata':'Encender fogata',f:()=>change('fire',j)},rest('Sentarse al fuego')];
    const k=snow.findIndex(p=>dist(p)<4.7);
    if(k>=0){
      const n=data.figure[k],confirm=()=>resetAt===k&&performance.now()<resetUntil;
      return [n>=3?{l:'Cambiar gorro',f:()=>change('figure',k,'hat')}:
        {l:'Rodar bola · '+(n+1)+'/3',f:()=>{
          rolling={i:k,n,d:0,x:pl.x,z:pl.z};toast('Camina cuatro metros y vuelve al montón');
        }},n?{l:confirm()?'Confirmar deshacer':'Deshacer muñeco',f:()=>{
          if(confirm()){resetAt=-1;change('figure',k,'reset')}
          else {resetAt=k;resetUntil=performance.now()+4000}
        }}:null];
    }
  }
  function step(active,t){
    if(!active||distTo(X,Z)>154){
      if(root)root.visible=false;
      rolling=null;return;
    }
    if(!root)build();
    root.visible=true;
    const data=record();
    if(theme!==data)paint(data);
    for(const {p,front} of covered)front.visible=!(inside(p)||abs(pl.x-p.x)<1.67&&abs(pl.z-p.z-4.39)<1.25);
    if(rolling){
      const r=rolling,d=distTo(r.x,r.z);
      if(!here()||houses.some(inside)||data.figure[r.i]!==r.n||d>2)rolling=null;
      else{
        r.d+=d;r.x=pl.x;r.z=pl.z;
        const radius=.25+Math.min(1,r.d/4)*.52;
        roller.position.set(pl.x-X+sin(pl.yaw)*1.37,radius,pl.z-Z+cos(pl.yaw)*1.37);
        roller.scale.setScalar(radius);
      }
    }
    roller.visible=!!rolling;
    if(!here()&&distTo(X,Z)>85)return;
    if(still())t=0;
    water.position.y=.79+.045*sin(t*2);
    flames.forEach((f,i)=>f.scale.y=1+.14*sin(9*t+i)+.09*cos(17*t));
    for(const {puff,x,y,i,size} of clouds){
      const u=(t*.31+i*.2)%1;
      puff.position.y=y+u*size;puff.position.x=x+.25*sin(t+i);
      puff.material.opacity=.23*sin(u*PI);
    }
  }
  return {actions,step,indoors:()=>houses.some(inside),record,sync(data){remote=data;if(!data)rolling=null}};
}
