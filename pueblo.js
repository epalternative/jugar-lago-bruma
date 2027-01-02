// Villa Canela. No se construye hasta que el jugador se acerca por la orilla norte.
function makePueblo({T,lookout,kit,ground,pl,state,save,roster,self,online,send,sit,toast,tone,still}){
  const {X,Z,H,houses,fires,snow,spa,region,empty,apply}=plaza43;
  const {batch,group,lamp,glow}=kit,{sin,cos,PI,hypot,abs}=Math;
  const snowWhite='#f3fbff',cedar='#965336',honey='#cc8050',dark='#4d3641',gold='#ffc463';
  const colors=['#176668','#a73f38','#425f9a'];
  const dist=p=>hypot(pl.x-p.x,pl.z-p.z);
  const child=(g,x=0,y=0,z=0)=>{
    const q=new T.Group();q.position.set(x,y,z);g.add(q);return q;
  };
  const ball=new T.SphereGeometry(1,10,7),cone=new T.ConeGeometry(1,1,9);
  const berry=new T.SphereGeometry(1,6,4),bud=new T.SphereGeometry(1,5,3);
  const ell=(b,c,x,y,z,a,d=a,e=a)=>b.add(a<.17?bud:a<.4?berry:ball,c,x,y,z,0,0,0,a,d,e);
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
    seats.push({site:p,x:p.x+x,y:y+H,z:p.z+z,r,l});
  }
  const embers=[],bough=new T.ConeGeometry(1,1,12,1,true);
  const branch=bough.attributes.position;
  for(let i=0;i<branch.count;i++){
    const k=i%13,s=k%2?.71:1;
    if(branch.getY(i)<0)branch.setXYZ(i,branch.getX(i)*s,-.5+(k%2?.12:.054*sin(k*PI/3)),branch.getZ(i)*s);
  }
  bough.computeVertexNormals();
  const pine=(b,x,y,z,h,phase,frost=true)=>{
    b.box(cedar,x,y+h*.17,z,h*.065,h*.39,h*.065);
    if(frost)return kit.alpine.pine(b,x,y,z,h,phase,X+x,Z+z);
    for(let j=0;j<3;j++){
      const r=h*(.316-j*.059),l=y+h*(.344+.224*j);
      b.add(bough,['#164d53','#235f58','#38776b'][j],x,l,z,0,phase+j,0,r,h*.49,r);

    }
  };
  // Cojines y mantas con bordes redondeados, sin materiales adicionales.
  const soft=new T.BoxGeometry(2,2,2,4,4,4),v=new T.Vector3();
  const pos=soft.attributes.position;
  for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j);
    const a=v.clone().clampScalar(-.54,.54);
    v.sub(a).normalize().multiplyScalar(.46).add(a);pos.setXYZ(j,v.x,v.y,v.z);
  }
  soft.computeVertexNormals();
  const pad=(b,c,x,y,z,w,h,d,r=0)=>b.add(soft,c,x,y,z,r,0,0,w*.5,h*.5,d*.5);
  function windowView(b,x,y,z,i){
    b.box('#623632',x,y,z,4.4,2.55,.19);
    b.box(i===1?'#8bbfd0':'#4e7196',x,y,z+.12,4.08,2.26,.11);
    ell(b,'#ffdc97',x+(i===1?1.21:-1.27),y+.54,z+.21,.29,.29,.033);
    for(let k=0;k<5;k++){
      const h=1.1+.52*sin(k*3+i);
      b.add(cone,k%2?'#aecce4':'#dceafa',x-1.48+k*.74,y-1+h*.5,z+.27,0,0,0,.56,h,.042);
    }
    for(let j=0;j<9;j++)b.add(cone,'#225065',x-1.72+j*.43,y-.79,z+.32,0,0,0,.22,.51+.19*sin(j),.045);
    b.box('#693e38',x,y,z+.4,.13,2.28,.12);
    b.box('#693e38',x,y+.26,z+.4,4.14,.11,.12);
    b.box(cedar,x,y-1.22,z+.45,4.76,.19,.54);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)pad(b,j%2?colors[i]:'#f2cd90',x+s*(1.87+j*.2),y,z+.49, .26,2.59,.3);
      b.box(gold,x+s*2.08,y-.21,z+.66,.69,.12,.065);
    }
  }
  function hearthRoom(b,room){
    const coal=child(room,-3,.27,-2.69),a=batch(coal);
    for(let j=0;j<5;j++){
      const h=j%2?.76:1.04;
      a.add(cone,j%2?'#ffdc61':'#f47932',-.54+j*.27,h*.5,.06*(j%2),0,0,.2*sin(j*2),.29,h,.2);
    }
    a.flush();
    const halo=glow(room,-3,1,-2.39,'#ff9538',3.26);
    embers.push({room,coal,halo});
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)pad(b,j%2?'#776474':'#615563',-3+s*1.11,.49+j*.5,-2.93,.53,.47,.46);
      b.box('#613325',-3+s*.29,.39,-2.39,.98,.22,.21,0,0,-s*.26);
      cyl(b,'#eecba4',-3+s*.94,3.25,-3.29,.13,.49);
      ell(b,gold,-3+s*.94,3.59,-3.29,.085,.165,.085);
    }
    for(let j=0;j<7;j++)b.box('#44313c',-3.72+.24*j,.48,-2.2,.051,.59,.061);
    b.box('#44313c',-3,.73,-2.2,1.57,.067,.08);
    cyl(b,'#42404e',-3,3.6,-3.63,.3,1.36);
  }
  function furnish(b,i){
    const walnut='#693825',linen='#ffdda4';
    // Molduras, lámpara de lectura, sombras bajo los muebles.
    for(const s of [-1,1]){
      b.box(walnut,0,2.17+s*1.92,-4.08,10.06,.22,.22);
      b.box(walnut,s*4.95,2.17,-3.99,.22,4.14,.29);
      b.box(walnut,s*4.99,.29,0,.17,.33,8.56);
    }
    pad(b,'#5a3129',3.94,.098,1.34,1.99,.06,4.98);
    cyl(b,walnut,4.38,.2,-1.46,.44,.21);
    cyl(b,'#a46636',4.38,1.29,-1.46,.07,2.12);
    b.add(new T.CylinderGeometry(.35,.61,.72,10),linen,4.38,2.48,-1.46);
    cyl(b,gold,4.38,2.12,-1.46,.63,.08);
    if(i){
      windowView(b,1.39,2.57,-4.06,i);
      // Banco de trabajo junto a la ventana, con dos ovillos y un martillo.
      b.box(cedar,1.23,1.45,-3.53,3.94,.16,1.04);
      for(const s of [-1,1]){
        ell(b,s>0?'#de5642':'#e0aa51',.42+s*.19,1.72,-3.35,.204);
        b.box(walnut,.41+s*.11,1.95,-3.35,.031,.64,.031,0,0,s*.42);
      }
      b.box(cedar,1.73,1.59,-3.31,.79,.1,.094);
      b.box('#535664',2.1,1.63,-3.31,.165,.17,.45);
      b.box(walnut,1.29,.75,-3.76,4.3,1.21,.71);
      b.box('#975239',1.29,.75,-3.38,4.19,.11,.71);
      for(let j=0;j<12;j++){
        const h=.54+.25*sin(j*1.23)**2;
        b.box([colors[i],cedar,'#cc9243','#355466'][j%4],-.54+.222*j,.81+h*.5,-3.43,.2,h,.51);
        b.box(gold,-.54+.222*j,.91,-3.16,.17,.038,.04);
      }
      cyl(b,cedar,2.81,1.02,-3.34,.29,.42);
      pine(b,2.81,1.2,-3.34,1.06,i,false);
    }else{
      for(let j=0;j<5;j++){
        b.box('#173e3f',-1.02+j*1.01,.83,-1.819,.87,1.2,.11);
        b.box('#397065',-1.02+j*1.01,.83,-1.747,.71,1.03,.06);
      }
      for(const y of [.32,1.41])b.box('#db9949',1,y,-1.68,5.21,.088,.11);
      b.box('#523236',.83,3.38,-4.04,3.91,1.32,.18);
      b.box('#214248',.83,3.38,-3.92,3.68,1.13,.11);
      for(let j=0;j<3;j++){
        cyl(b,linen,-.26+j*1.06,3.31,-3.81,.185,.32);
        b.box(linen,-.26+j*1.06,3.09,-3.72,.54,.044,.21);
        for(let k=0;k<2;k++)b.box('#e8e5c3',-.31+j*1.06+k*.115,3.68,-3.8,.033,.21,.051,0,0,.18);
      }
      for(let j=0;j<4;j++){
        cyl(b,walnut,.45+j,2.92,-3.84,.306,.1);
        b.box(linen,.45+j,2.49,-3.565,.32,.24,.05);
      }
      cyl(b,linen,.16,1.756,-2.29,.41,.065);
      for(let j=0;j<3;j++)ell(b,j===2?'#bd6634':'#864029',.16+.15*sin(j*2),1.85+j*.08,-2.29+.15*cos(j*2),.187,.095,.167);
      cyl(b,cedar,-4.18,.37,2.71,.49,.58);pine(b,-4.18,.6,2.71,2.31,1,false);
    }
  }
  function lodge(p,i){
    const g=child(root,p.x-X,0,p.z-Z),front=child(g),room=child(g),shell=batch(g,true,true),b=batch(room,true),f=batch(front,true,true);
    kit.alpine.pool(p.x,p.z,9,7);
    for(const side of [-1,1])kit.alpine.pool(p.x+side*3.2,p.z+4.85,3.65,4.42,true);
    covered.push({p,front,room});
    const color=colors[i],roof=i===0?'#b53631':i===1?'#255774':'#336964';
    b.box('#784734',0,-.02,0,11,.17,9.2);
    for(let k=-6;k<=6;k++)b.box(k%2?'#79412b':'#854e33',k*.805,.065,0,.775,.05,8.72);
    for(let k=0;k<10;k++){
      const c=k%2?cedar:honey,y=k*.43+.22;
      shell.box(c,0,y,-4.42,11.26,.45,.46);
      for(const s of [-1,1]){
        shell.box(c,s*5.3,y,0,.49,.45,9.32);
        f.box(c,s*3.29,y,4.39,4.25,.45,.46);
      }
    }
    for(let k=0;k<9;k++)f.box(k%2?cedar:honey,0,4.45+k*.43,0,10.9-1.22*k,.48,8.93);
    for(const s of [-1,1]){
      f.box(roof,3*s,6.1,0,7.8,.3,11.3,0,0,-s*.62);
      f.box(snowWhite,3*s,6.39,0,8,.45,11.52,0,0,-s*.62);
      // Cornisa de nieve y hielo junto al alero.
      for(let j=0;j<12;j++){
        const z=j*.92-5.05,v=sin(j*4.3+i+s);
        f.add(berry,'#e2f3ff',6.13*s,4.17+.046*v,z,0,0,0,.39,.26+.073*v,.77);
        if(j%3!==1)f.add(cone,'#badceb',6.16*s,3.74,z,PI,0,.08*v,.102,.83+.36*v,.105);
      }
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
    // Carpintería alpina y jardineras bajo los ventanales.
    for(const s of [-1,1]){
      f.box('#512f2d',s*2.98,6.13,5.63,7.79,.17,.19,0,0,-s*.62);
      f.box('#efb871',s*1.18,6.71,4.58,.14,2.13,.14,0,0,s*.64);
      f.box('#69332b',s*3.24,.93,4.97,2.66,.55,.57);
      f.box('#c37743',s*3.24,.93,5.28,2.76,.36,.12);
      for(let j=-2;j<=2;j++){
        const x=3.24*s+j*.48;
        ell(f,j%2?'#265446':'#397363',x,1.24,5.22,.36,.23,.3);
        ell(f,j%2?'#cc4233':'#fda147',x,1.28,5.47,.089);
        ell(f,'#d4e1ee',x,1.42,5.21,.29,.091,.23);
      }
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
    hearthRoom(b,room);
    furnish(b,i);
    b.box('#512e26',-3,2.88,-3.47,3.27,.27,1.57);
    shell.flush();
    b.box(cedar,3.98,.53,1.35,1.24,.4,4.5);
    b.box(dark,4.62,1.14,1.35,.24,1.52,4.48);
    for(const z of [.35,2.35])chair(p,3.92,.45,z,-PI/2,'Descansar en el sofá');
    if(!i){
      b.box('#285b54',1,.82,-2.48,5.3,1.53,1.29);
      b.box('#efb275',1,1.61,-2.48,5.6,.21,1.63);
      for(let k=0;k<3;k++){
        const q=child(room,k+1,1.75,-2.27),m=batch(q);
        cyl(m,['#d45b39','#138d91','#da9549'][k],0,.21,0,.25,.43);
        cyl(m,'#683622',0,.44,0,.222,.02);
        m.add(new T.TorusGeometry(.14,.039,5,12),'#fff4c7',.25,.23,0);
        for(let j=0;j<k;j++)ell(m,'#fff6e7',-.09+.16*j,.49,0,.09);
        m.flush();cyl(b,'#ffe7bc',k+1,1.75,-2.27,.33,.046);cups.push(q);
      }
      for(let k=0;k<4;k++)cyl(b,k%2?gold:'#d65936',.45+k,2.45,-3.84,.28,.89);
      b.box(dark,1.95,1.97,-3.84,4.6,.18,.73);
      cyl(b,'#552f32',-.79,2.06,-2.42,.62,.72);
      cyl(b,'#edbb62',-.79,2.48,-2.42,.68,.14);
      steam(p.x-.79,H+2.58,p.z-2.42,.8,room);
    }else{
      b.box(cedar,-3,.53,1.87,2.49,1,3.83);
      pad(b,'#efe2bf',-3,1.12,1.87,2.55,.35,3.9);
      for(const s of [-1,1])pad(b,'#fff1cb',-3+s*.54,1.45,.49,.99,.42,.82,.13);
    }
    const schemes=[];
    for(let k=0;k<(i?3:1);k++){
      const cloth=child(room),a=batch(cloth,true),c=colors[k];
      a.box(['#103d39','#6a1c20','#243362'][k],.13,.127,1,3.21,.05,4.05);
      for(const side of [-1,1]){
        a.box('#ffd492',.13+side*1.44,.16,1,.07,.02,3.97);
        a.box('#ffd492',.13,.16,1+side*1.84,2.96,.02,.08);
        pad(a,c,3.93,.81,1.36+side*1.03,1.35,.31,2.03);
        pad(a,c,4.46,1.45,1.36+side*1.03,.44,1.28,2.11);
        pad(a,c,3.94,1.01,1.36+side*2.13,1.41,.71,.28);
        pad(a,side===1?'#e6b164':'#fee2ac',4.01,1.33,1.36+side*1.71,.6,.67,.65,side*.13);
        for(let j=0;j<12;j++)a.box('#d3ae75',-1.21+j*.242,.136,1+side*2.12,.064,.02,.21);
      }
      for(let j=-1;j<=1;j++){
        a.box('#dca967',.13,.176,1+j*1.08,.8,.019,.8,0,PI/4);
        a.box(c,.13,.191,1+j*1.08,.56,.019,.56,0,PI/4);
        for(const s of [-1,1])a.box('#fff0c2',.13+s*1.05,.18,1+j*1.08,.24,.02,.24,0,PI/4);
      }
      if(i){
        pad(a,c,-3,1.32,2.41,2.66,.25,2.83);
        pad(a,'#d5ad78',-3,1.45,1.21,2.65,.14,.24);
        for(let j=-2;j<=2;j++)a.box('#ffe0a7',-3+j*.42,1.45,3.11,.24,.02,.24,0,PI/4);
      }
      a.flush();schemes.push(cloth);
    }
    if(i)palettes.push(schemes);
    b.flush();f.flush();
  }
  function steam(x,y,z,size,room){
    for(let i=0;i<5;i++){
      const puff=glow(root,x-X,y-H,z-Z,'#fffaed',size);
      clouds.push({puff,y:y-H,x:x-X,z:z-Z,i,size,room});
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
      const q=child(root,p.x-X,0,p.z-Z),a=batch(q,false,true);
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
    const b=batch(root,true,true);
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
      chair(spa,3*cos(a),.09,2.5*sin(a),-PI/2-a,'Entrar en las termas');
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
        const angle=Math.atan2(u-x,v-z);
        b.box(k%3?'#ae7958':'#996444',a,y-.08,c,3.34+.061*sin(k),.27,1.14,0,angle);
        // Las vigas bajo los tablones cierran los huecos sobre la nieve.
        if(k===0)b.box('#673f36',(x+u)/2-sin(angle)*.63,y-.16,(z+v)/2-cos(angle)*.63,3.11,.21,hypot(u-x,v-z),0,angle);
        for(const s of [-1,1])b.box('#663d32',a+1.44*s*cos(angle),y+.06,c-1.44*s*sin(angle),.079,.019,.079,0,angle);
        if(k%8===1){
          const side=k%16===1?1:-1,r=a+side*2.31*(v-z)/n,t=c-side*2.31*(u-x)/n;
          kit.alpine.pool(X+r,Z+t,4.6,4.6,true);lamp(b,r,y,t);glow(root,r,y+2.29,t,gold,3);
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
      if(x< -31&&abs(z)<4)continue;
      pine(b,x+rand()*1.6-1,-.23,z+rand()*1.8-1,3.6+rand()*6,rand()*PI);
    }
    const drift=new T.SphereGeometry(1,8,4,0,2*PI,0,PI*.5);
    // Mantener libres los cruces entre la plaza, los dos bancos y el jardín.
    for(const [x,z,r] of [[-10,12,.87],[-5,-5,.73],[8,-6,.9],[7,10,.68],[-18,5,.84],[15,4,.76]]){
      const y=ground(X+x,Z+z)-H;
      b.add(drift,'#cadbe5',x,y-.07,z,0,x,0,1.99*r,.46,1.48*r);
      pine(b,x,y,z,3.37*r,x);
      for(let j=0;j<3;j++){
        const u=x+cos(j*2)*r,v=z+sin(j*2)*r;
        b.stone('#65768a',u,y+.22,v,.59,.43,.55);
        b.add(drift,'#deebf3',u,y+.42,v,0,j,0,.51,.23,.47);
      }
    }
    // Ventisqueros en grupos, respetando las puertas y los cruces.
    for(const [x,z,h] of [[-28,3,6],[-26,-8,7],[-8,-13,5.7],[12,-18,7],[29,-9,5],
        [-22,12,4],[-24,24,6],[18,8,3.6],[22,31,6],[32,16,5],[-7,30,4],[7,31,5.6],
        [-6,41,4.4],[6,49,4],[-6,56,3.8]]){
      const y=ground(X+x,Z+z)-H;
      const angle=rand()*PI;
      if(x===-8||x===12||x===-14||x===7||x===-6)kit.alpine.grove(b,x,y,z,h/6,angle,x<0,X+x,Z+z);
      else pine(b,x,y,z,h,angle);
      for(let j=0;j<4;j++){
        const a=j*1.57+rand(),r=1.04+rand()*.85,u=x+cos(a)*1.36,v=z+sin(a)*1.36;
        const base=ground(X+u,Z+v)-H;
        b.add(drift,j%2?'#d4e4f2':'#c3d9ed',u,base-.12,v,0,a,0,r,.45+rand()*.5,r*.76);
        if(j===1)b.stone('#708395',u,base+.25,v,.76,.73,.69);
        if(j===3)pine(b,u,base,v,1.57+rand(),a);
      }
    }
    for(let j=0;j<32;j++){
      const x=(j%2?1:-1)*(2.53+.44*rand()),z=25+j*1.24;
      const y=ground(X+x,Z+z)-H;
      b.add(drift,'#c7d6e1',x,y-.09,z,0,.13*sin(j),0,.72+rand()*.29,.19+rand()*.25,1.95+rand());
      if(j%5===0){
        for(let k=-1;k<=1;k++){
          b.box('#815047',x+.18*k,y+.44,z,.045,.76,.045,0,0,-k*.41);
          ell(b,'#ae3840',x+.32*k,y+.78,z,.089);
        }
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const x=s*(2.81-i*.51),y=4.36-i*.041;
        ell(b,i%2?'#37695c':'#275853',x,y,24.43,.47,.25,.29);
        ell(b,i%2?gold:'#cc493c',x,y-.16,24.6,.104);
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
    cups.forEach((g,k)=>{
      if(!g.visible&&k<data.cocoa[0])g.userData.landed=performance.now();
      g.visible=k<data.cocoa[0];
    });
    theme=data;
  }
  // El chocolate se comparte durante la visita. No ocupa inventario.
  let served=false,previousCup;
  const infusion='Tomar infusión con vistas';
  let terrace,tea,steamCup;
  function buildTerrace(){
    terrace=group('Café del Mirador',lookout.x,87,lookout.z);
    const b=batch(terrace,true,true),spruce='#245653',cream='#ffebbf',wine='#a43c35';
    for(let i=-7;i<=7;i++)
      b.box(i%3?cedar:honey,i*.72,-.064,0,.7,.23,10.45);
    // Barra bajo un tejado a dos aguas, abierta hacia la estación.
    for(let j=0;j<11;j++){
      b.box(j%2?cedar:honey,0,.23+j*.365,5.14,7.97,.38,.34);
      for(const s of [-1,1])b.box(j%2?honey:cedar,s*3.84,.23+j*.365,3.74,.31,.38,3.16);
    }
    for(const s of [-1,1]){
      b.box(spruce,s*2.19,4.49,3.2,4.95,.33,5.59,0,0,-s*.38);
      b.box(snowWhite,s*2.19,4.75,3.2,5.04,.31,5.74,0,0,-s*.38);
      b.box(dark,s*3.68,1.9,1.49,.31,3.78,.31);
      b.box(cream,s*3.68,2.88,1.49,.36,.13,.36);
      b.box('#ffdc8b',s*2.41,2.33,4.88,1.88,2.14,.11);
      b.box(spruce,s*2.41,2.33,4.79,.096,2.23,.08);
      b.box(spruce,s*2.41,2.33,4.79,1.96,.093,.08);
      lamp(b,s*4.65,0,-4.62,2.36);
      kit.alpine.pool(lookout.x+s*4.65,lookout.z-4.62,4,4,true);
      for(let j=0;j<5;j++)b.box(cedar,s*5,.57,j*2.5-5,.18,1.2,.18);
      b.box(cedar,s*5,1.12,0,.22,.16,10.1);
      b.box(snowWhite,s*5,1.24,0,.25,.11,10.2);
    }
    b.box(spruce,0,.68,2.72,7.58,1.34,1.14);
    b.box(honey,0,1.39,2.64,7.79,.17,1.43);
    b.box(dark,0,3.85,1.29,7.64,.29,.29);
    for(let j=-5;j<=5;j++){
      b.box(j%2?wine:cream,j*.65,3.57,1.1,.65,.15,1.37,.2);
      ell(b,gold,j*.65,3.29,.55,.092);
    }
    b.box(spruce,0,4.45,.24,2.46,1.37,.18);
    b.box(cream,0,4.41,.1,.93,.54,.16);
    b.add(new T.TorusGeometry(.19,.052,5,12),cream,.52,4.46,.11);
    b.box(cream,0,4.04,.1,1.4,.084,.15);
    for(let k=-1;k<=1;k++){
      cyl(b,[wine,spruce,gold][k+1],k*.55,1.68,2.34,.2,.4);
      cyl(b,'#792546',k*.55,1.89,2.34,.17,.025);
      b.add(new T.TorusGeometry(.12,.03,4,10),cream,k*.55+.21,1.7,2.34);
    }
    // Banco corrido. Los dos sitios tienen el mismo arbitraje de sala que la villa.
    for(const s of [-1,1]){
      b.box(dark,.3,.33,-2.16+s*1.48,1,.63,.19);
      b.box(wine,.25,.62,-2.16+s*.84,1,.17,1.58);
      seats.push({site:lookout,l:infusion,x:lookout.x+.22,y:87.29,z:lookout.z-2.16+s*.84,r:-PI/2});
    }
    b.box(cedar,.79,.93,-2.16,.2,.81,3.4);
    b.box(honey,.26,.49,-2.16,1.13,.18,3.46);
    for(let j=0;j<5;j++)b.box(honey,-1,.04,-5.6-j*.8,2.82,.13,.74);
    b.flush();
    tea=new T.Group();
    const m=batch(tea);
    cyl(m,wine,0,.21,0,.25,.43);cyl(m,'#7c2440',0,.44,0,.219,.021);
    m.add(new T.TorusGeometry(.14,.039,5,12),cream,.25,.23,0);
    m.flush();
    steamCup=glow(terrace,0,2.14,2.34,cream,.53);
  }
  function sip(rig,at,t,seated){
    const arm=rig.a1;
    let mug=arm.userData.cocoa;
    const atTop=tea&&hypot(at.x-lookout.x,at.z-lookout.z)<5;
    if(!seated||!atTop&&(!served||!cups.length||hypot(at.x-houses[0].x,at.z-houses[0].z)>5.25)){
      if(mug)mug.visible=false;
      return;
    }
    const name=atTop?'Infusión de arándanos':'Chocolate de Canela';
    if(mug?.name!==name){
      if(mug)mug.removeFromParent();
      mug=(atTop?tea:cups[2]).clone();mug.name=name;
      mug.scale.setScalar(.405);arm.add(mug);arm.userData.cocoa=mug;
    }
    const lift=still()?0:Math.max(0,sin(t*1.12+at.z*.32))**4;
    arm.rotation.set(-1.15-.79*lift,-.29-.23*lift,.03);
    rig.joints[2].value=0;
    rig.hd.rotation.x=.04-.14*lift;
    rig.to.rotation.x=.07+.035*lift;
    mug.visible=true;mug.position.set(-.084,-.462,0);
    mug.rotation.set(-arm.rotation.x-.5*lift,0,0);
  }
  function change(key,i,op43='next'){
    const m={key,i,was:record()[key][i],op43};
    if(remote)send(m);
    else if(online()||state().worlds37?.active&&state().worlds37.active!=='solo')return toast('Espera a que se conecte la sala');
    else if(apply(solo(),m,pl.x,pl.z)){theme=null;save()}
    tone(490,0,.16);
  }
  const inside=p=>abs(pl.x-p.x)<5.13&&abs(pl.z-p.z)<4.34;
  const occupies=(s,p)=>p.area==='hielo'&&p.act===6&&hypot(p.x-s.x,p.z-s.z)<.74;
  function available(l,peers,site){
    return seats.filter(s=>s.l===l&&dist(s)<14&&(!site||s.site===site)&&!peers.some(p=>occupies(s,p)))
      .sort((a,b)=>dist(a)-dist(b))[0];
  }
  let nextCheck=0;
  function settle(seat){
    if(!seat?.site||!online()||performance.now()<nextCheck)return;
    nextCheck=performance.now()+220;
    const peers=roster(),id=self();
    // Si ambos eligieron el mismo sitio antes de recibir la posición, solo uno cambia.
    if(id&&peers.some(p=>p.id<id&&occupies(seat,p))){
      const free=available(seat.l,peers,seat.site);
      sit(free||null);
      if(!free)toast('Los asientos están ocupados');
    }
  }
  function rest(l){
    return {l,f:()=>{
      const q=available(l,roster(),houses.find(inside));
      if(q)sit(q);else toast('Los asientos están ocupados');
    }};
  }
  function actions(){
    if(terrace?.visible&&dist(lookout)<4.65)return [rest(infusion),null];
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
          change('cocoa',0);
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
    const nearTop=active&&dist(lookout)<112;
    if(nearTop&&!terrace)buildTerrace();
    if(terrace)terrace.visible=nearTop;
    if(nearTop){
      const u=still()?.38:(t*.63)%1;
      steamCup.position.y=1.96+u*.77;steamCup.position.x=.13*sin(u*3);
      steamCup.material.opacity=.36*sin(u*PI);
    }
    if(!active||distTo(X,Z)>154){
      if(root)root.visible=false;
      rolling=null;served=false;previousCup=undefined;return;
    }
    if(!root)build();
    root.visible=true;
    const data=record();
    if(!inside(houses[0]))served=false;
    else if(previousCup===3&&data.cocoa[0]===0){
      served=true;toast('Chocolate listo · Disfrútalo en el sofá');
    }
    previousCup=data.cocoa[0];
    if(theme!==data)paint(data);
    for(const {p,front,room} of covered){
      front.visible=!(inside(p)||abs(pl.x-p.x)<1.67&&abs(pl.z-p.z-4.39)<1.25);
      room.visible=dist(p)<13;
    }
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
    for(const s of clouds)s.puff.visible=s.room?s.room.visible:distTo(X+s.x,Z+s.z)<48;
    if(!here()&&distTo(X,Z)>85)return;
    if(still())t=0;
    if(covered[0].room.visible)for(const g of cups)if(g.visible){
      const u=still()?1:Math.min(1,(performance.now()-(g.userData.landed||0))/420);
      g.position.y=1.75+.28*sin(u*PI);g.rotation.z=.13*sin(2*PI*u);
    }
    water.position.y=.79+.045*sin(t*2);
    flames.forEach((f,i)=>f.scale.y=1+.14*sin(9*t+i)+.09*cos(17*t));
    for(const {room,coal,halo} of embers)if(room.visible){
      coal.scale.y=1+.14*sin(t*8)+.09*sin(t*13);coal.rotation.z=.06*sin(t*4);
      halo.material.opacity=.41+.1*sin(t*8);
    }
    for(const {puff,x,y,i,size} of clouds){
      if(!puff.visible)continue;
      const u=(t*.31+i*.2)%1;
      puff.position.y=y+u*size;puff.position.x=x+.25*sin(t+i);
      puff.material.opacity=.23*sin(u*PI);
    }
  }
  return {actions,step,sip,settle,indoors:()=>houses.find(inside),record,sync(data){remote=data;if(!data){rolling=null;served=false;previousCup=undefined}}};
}
