// Nevada · relieve común para el suelo, los hitos y las futuras pistas.
globalThis.nevada41=(()=>{
  const {sin,cos,hypot,abs,PI}=Math,clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const paint=['#27bc96','#388aff','#e45762'];
  const bearing=(i,t)=>sin(PI*t)*((i-1)*.37+[.048,.092,.114][i]*sin(t*PI*(3+i)+i*.38));
  const summitX=3000+66+8*sin(1)+6*sin(2.2)+268;
  const terrace=(x,z)=>abs(x-summitX-3)<8&&z>11&&z<27;
  const line=(onP,i,t)=>onP(bearing(i,t),24+244*t);
  function slope(x,z,d,base){
    if(x<3000||d<=20||d>319)return base;
    const a=Math.atan2(z,x-3000);
    if(abs(a)>.86)return base;
    const t=clamp((d-24)/244),k=smooth((d-20)/15)*smooth((319-d)/38)*smooth((.86-abs(a))/.22);
    const margin=Math.min(...[0,1,2].map(i=>abs(a-bearing(i,t))))*(65+d);
    const relief=smooth((margin-10)/19)*smooth(t*9)*smooth((1-t)*9);
    const h=3+84*(.68*t+.32*smooth(t))+relief*(6+4*cos(z*.13)+2*sin(x*.21));
    const y=base+(h-base)*k;
    const platform=smooth((13-abs(x-summitX-3))/5)*smooth((14-abs(z-20))/6);
    return y+(87-y)*platform;
  }
  function skiArea(x,z,d){
    if(d<30||terrace(x,z))return true;
    if(d>278||x<3000)return false;
    const t=clamp((d-24)/244),a=Math.atan2(z,x-3000);
    return [0,1,2].some(i=>abs(a-bearing(i,t))*(65+d)<(t>.93?24:14));
  }
  // El paso bajo la montaña tiene dos bocas y rodea el manantial.
  const X=3550,Z=-850,deep=(x,z)=>abs(x-X)<160&&abs(z-Z)<180;
  const bend=z=>18*sin(z*.032)+7*sin(z*.066);
  const width=z=>15+29*Math.exp(-((z/45)**2))+9*Math.exp(-(((z-88)/21)**2))+2*sin(z*.17);
  const pool=(x,z)=>hypot(x-bend(z),z*.57)-20+sin(z*.24)*1.4;
  const ground=(x,z)=>12+Math.max(0,-z-42)*.29+Math.max(0,z-51)*.105+
    .55*sin(x*.22+z*.063)+.26*cos(z*.31);
  const height=(x,z)=>ground(x-X,z-Z);
  const walk=(x,z)=>{x-=X;z-=Z;return abs(z)<134&&abs(x-bend(z))<width(z)-2.6&&pool(x,z)>1};
  const at=(z,dx=0)=>({x:X+bend(z)+dx,z:Z+z});
  const gap={x:3000-49,z:-850-19};
  const stops=[at(128),at(78,-6),at(0,27),at(-76,5),at(-128)];
  const names=['Galería de la Aurora','Campanas de hielo','Manantial de luciérnagas','Corazón del glaciar','Cumbre'];
  function create({T,onP,ENTRY,iceH,group,batch,lamp,glow,gem,solids,pl,state,say,save,tone,warp,brush,door,look}){
    const home={x:ENTRY.x-11,z:ENTRY.z-2},base=line(onP,1,0),peak=line(onP,1,1);
    const lookout={x:peak.x+3,z:peak.z+20};
    const tunnel={x:peak.x+1,z:peak.z-12},fox=onP(2.35,6);
    let root,water,lights,seed=2041;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const dist=p=>hypot(pl.x-p.x,pl.z-p.z);
    const under=()=>deep(pl.x,pl.z);
    function outside(b,mountain,alpine){
      const {x,z}=home,y=iceH(x,z);
      // Refugio de troncos, emblema de libro abierto en la fachada.
      const log=new T.CylinderGeometry(.22,.22,7.2,7);
      for(let i=0;i<10;i++){
        b.add(log,i%2?'#aa633c':'#9b5031',x,y+i*.39,z-2.2,0,0,PI/2);
        b.add(log,'#84402e',x,y+i*.39,z-7.8,0,0,PI/2);
        for(const s of [-1,1])b.add(log,'#995732',x+s*3.36,y+i*.39,z-5,PI/2,0,0,1,.88,1);
      }
      for(let i=0;i<6;i++)b.box('#9d5033',x,y+3.82+i*.4,z-5,6.8-i*1.1,.48,5.6);
      for(const s of [-1,1]){
        b.box('#433044',x+2*s,y+4.95,z-5,5.2,.31,7.8,0,0,-s*.6);
        b.box('#edfaff',x+2*s,y+5.24,z-5,5.4,.42,8,0,0,-s*.6);
        b.box('#41283b',x+2.25*s,y+2,z-1.95,1.44,1.56,.17);
        for(const i of [-1,1])for(const k of [-1,1])
          b.box('#ffcf77',x+2.25*s+i*.31,y+2+k*.33,z-1.82,.52,.58,.12);
        b.box('#fef1bd',x+s*.52,y+4.22,z-1.71,.98,1.15,.15,0,0,s*.18);
        lamp(b,x+s*3.17,y,z-.68,1.85);
      }
      for(const s of [-1,1]){
        for(let i=-1;i<=1;i++)b.box('#cc915d',x+s*.53,y+4.22+i*.22,z-1.62,.66,.048,.025,0,0,s*.18);
        b.box('#ffe1a5',x+s*.83,y+1.37,z-1.55,.075,2.85,.06);
      }
      b.box('#215761',x,y+1.43,z-1.77,1.95,3.23,.35);
      b.box('#ffd273',x+.67,y+1.36,z-1.53,.18,.18,.18);
      b.box('#245062',x,y+4.22,z-1.96,2.8,1.81,.31);
      b.box('#834a41',x+2.4,y+5.56,z-6,.93,3,.91);
      b.box('#e5f5ff',x+2.4,y+7.1,z-6,1.21,.29,1.2);
      for(let i=-1;i<=1;i++)solids.push({x:x+i*2.24,z:z-5,r:2.93});
      for(let i=0;i<6;i++){
        const xx=x+2+i*1.35,zz=z-.22*i;
        b.box('#b58d6b',xx,iceH(xx,zz)+.02,zz,1.1,.1,1.42,0,.15);
      }
      b=mountain;
      // Las franjas de descenso quedan libres de vegetación y obstáculos.
      for(let i=0;i<3;i++)for(const n of [4,8,12,16]){
        const t=n/20;
        for(const s of [-1,1]){
          const d=24+244*t,a=bearing(i,t)+s*7/(65+d);
          const p=onP(a,d),h=iceH(p.x,p.z);
          b.box('#74473e',p.x,h+.29,p.z,.16,.92,.16);
          b.box(paint[i],p.x,h+.71,p.z,.19,.32,.19);
          b.box('#fff4cf',p.x,h+.91,p.z,.21,.09,.21);
        }
      }
      for(let i=0;i<270;i++){
        const t=rand()*.97,d=24+244*t,a=(rand()-.5)*1.36;
        if([0,1,2].some(k=>abs(a-bearing(k,t))*(65+d)<13))continue;
        const p=onP(a,d),h=iceH(p.x,p.z),r=1.5+rand()*1.4;
        if(hypot(p.x-lookout.x,p.z-lookout.z)<12)continue;
        b.box('#65444a',p.x,h,p.z,.55,4,.55);
        alpine.pine(b,p.x,h-.42,p.z,r*3.37,i*.85);
      }
      for(const p of [base,peak]){
        const y=iceH(p.x,p.z);
        const x=p.x+(p===peak?13.5:5.25);
        for(const s of [-1,1]){
          lamp(b,x-1,y,p.z+s*4,3.1);alpine.pool(x-1,p.z+s*4,5,5,true);
          b.box('#734537',x,y+1.52,p.z+s*4,.32,4.6,.32);
        }
        b.box('#734537',x,y+4,p.z,.5,.72,9);
        b.box('#effbff',x,y+4.44,p.z,.58,.21,9.2);
        for(let i=-1;i<=1;i++){
          const z=p.z+2*i;
          b.box(paint[i+1],x,y+3.6,z,.53,.64,1.3);
          for(const side of [-1,1])for(let j=0;j<i+2;j++)
            b.box('#fff6d6',x+side*.278,y+3.55,z+(j-(i+1)*.5)*.28,.032,.24,.11,.31);
        }
      }
      for(let i=0;i<=10;i++){
        const a=i*PI/10;
        b.stone('#6e9ec3',tunnel.x+4*cos(a),87+4*sin(a),tunnel.z-2,1.9,2.2,2.8);
      }
      b.add(new T.CircleGeometry(3.47,18),'#263c60',tunnel.x,87,tunnel.z-1.55);
      for(const s of [-1,1])gem(b,tunnel.x+s*3,86.6,tunnel.z,.67,3,'#9cfff4',-s*.19);
    }
    function passage(b){
      for(let i=0;i<13;i++){
        const a=i*PI/12;
        b.stone('#5c85ac',gap.x-2,groundGate()+5*sin(a),gap.z+4*cos(a),2,2,1.86);
      }
      b.add(new T.CircleGeometry(3.7,22),'#163450',gap.x-1,groundGate(),gap.z,0,PI/2);
      for(const s of [-1,1])lamp(b,gap.x,groundGate(),gap.z+s*3,1.65);
    }
    function groundGate(){return globalThis.luzAurora.height(gap.x,gap.z)}

    function build(){
      root=group('Paso de las Luciérnagas',X,0,Z);
      const b=batch(root,true),j=batch(root);
      // Un solo corte continuo de nieve, roca, paredes y techo.
      const pos=[],col=[],uv=[],idx=[],c=new T.Color(),N=68;
      for(let i=0;i<=184;i++){
        const z=138-1.5*i,mid=bend(z),w=width(z);
        for(let k=0;k<=N;k++){
          const roof=k>38,a=(k-38)*PI/30;
          const u=roof?cos(a):k/19-1;
          const rough=sin(z*.16+k*.7)+.6*sin(k*3+z*.43)+rand()*.75;
          const x=mid+w*u+(roof?rough:0);
          const h=ground(x,z),d=pool(x,z);
          const y=roof?h+(20+w*.59)*sin(a)**.72+rough*1.9*sin(a):h+Math.min(0,d)*.48;
          pos.push(x,y,z);
          if(roof)c.set('#172e59').lerp(new T.Color('#5986ad'),.15+.55*(1-sin(a))+.11*rough);
          else c.set('#69d6e2').lerp(new T.Color('#d8edff'),smooth(d/7)).multiplyScalar(.91+.06*rough-.4*abs(u)**8);
          col.push(c.r,c.g,c.b);uv.push((k*.27+x*.045),z*.13);
          if(i&&k){const v=i*(N+1)+k;idx.push(v-N-2,v-1,v,v-N-2,v,v-N-1)}
        }
      }
      const geo=new T.BufferGeometry();
      for(const [key,data,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])
        geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
      geo.setIndex(idx);geo.computeVertexNormals();
      root.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,map:brush,side:T.DoubleSide})));
      for(const s of [-1,1]){
        const x=bend(s*138),z=s*138,y=ground(x,z);
        b.stone('#254c74',x,y+10,z+s*8,31,39,12);
        j.add(new T.CircleGeometry(4.6,24),'#95e5fa',x,y,z-s*4,0,s>0?PI:0);
        for(let k=0;k<13;k++){
          const a=k*PI/12;
          b.stone('#68a3ca',x+5*cos(a),y+5*sin(a),z-s*4,1.85,2,2.3);
        }
      }
      for(let i=0;i<158;i++){
        const z=rand()*262-131,s=i%2?1:-1,w=width(z),x=bend(z)+s*(w-.7),y=ground(x,z);
        b.stone('#42759a',x,y+1,z,2,rand()*5+1,2.74);
        gem(j,x,y,z,rand()*1.4+.48,4+rand()*9,i%3?'#84deff':'#a89aff',s*rand()*.41);
        gem(j,bend(z)+w*(rand()-.5),y+19+w*.54,z,.7+rand()*2,5+rand()*9,'#679fcd',PI+.17*sin(i));
      }
      for(const z of [108,47,-48,-100]){
        for(let k=0;k<=16;k++){
          const a=PI*k/16,x=bend(z)+width(z)*cos(a);
          b.stone('#31577b',x,ground(x,z)+16*sin(a),z,3.9,6,5);
          gem(j,x,ground(x,z)+15*sin(a),z,.58,3+rand()*2,'#91cfe9',PI);
        }
      }
      for(let i=-10;i<=10;i++){
        const z=i*12,x=bend(z);
        for(const s of [-1,1]){
          const u=x+s*(6+Math.max(0,20-abs(z)*.31));
          lamp(j,u,ground(u,z),z,1.24);
        }
      }
      // Bancos de cuarzo, flores polares y cantos de la orilla.
      for(let i=0;i<85;i++){
        const z=rand()*66-33,s=i%2?1:-1;
        const r=20-sin(z*.24)*1.4;
        const x=bend(z)+s*Math.sqrt(Math.max(0,r*r-(z*.57)**2));
        b.stone(i%3?'#497e9b':'#88bcc9',x,11.45,z,.5+rand()*1.6,.35+rand()*.85,.6+rand());
        if(i%4===0){
          for(const k of [-1,0,1])gem(j,x,11.71,z,.22,.55+rand()*1.16,i%3?'#febafb':'#acffea',k*.87);
        }
      }
      for(const [i,p] of stops.entries()){
        if(!i||i===4)continue;
        const x=p.x-X,z=p.z-Z,h=ground(x,z);
        b.stone('#274970',x,h,z,1.55,1.35,1.55);
        gem(j,x,h+.7,z,.8,2.58,['','#ffbaf6','#71ffdd','#ffd697'][i]);
        glow(root,x,h+2.25,z,'#ffda91',5);
      }
      // Manantial encajado en la roca, con agua luminosa y una geoda central.
      const lake=new T.PlaneGeometry(2,78,2,64),p=lake.attributes.position;
      for(let i=0;i<p.count;i++){
        const z=p.getY(i);p.setXYZ(i,bend(z)+p.getX(i)*26,10.94,z);
      }
      water=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0}},
        vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec2 q;uniform float time;void main(){
          float r=length(q*vec2(1.,.7));
          float f=sin(r*2.3-time+sin(q.x*1.4+time)*.89)+sin(q.y*3.4+time*.74+sin(q.x*.69+time*.58)*2.);
          vec3 c=mix(vec3(.01,.07,.23),vec3(.02,.6,.56),.4+.3*cos(.3*r-time*.3)+.12*f);
          gl_FragColor=vec4(c+vec3(.34,.69,.72)*smoothstep(1.65,2.,f),1.);
          #include <colorspace_fragment>
        }`});
      root.add(new T.Mesh(lake,water));
      for(let i=0;i<25;i++){
        const a=i*2.4,r=rand()*5;
        gem(j,r*cos(a),10,r*sin(a),1+rand()*1.5,6+rand()*16,i%2?'#79ffee':'#ad87ff',-cos(a)*.38);
      }
      const dots=[];
      for(let i=0;i<340;i++){
        const z=rand()*144-72;
        dots.push(bend(z)+(rand()-.5)*width(z)*1.75,12+rand()*13,z);
      }
      lights=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),
        new T.PointsMaterial({color:'#ffef9d',size:.19,transparent:true,depthWrite:false}));
      const dot=document.createElement('canvas');dot.width=dot.height=32;
      const ctx=dot.getContext('2d'),flare=ctx.createRadialGradient(16,16,0,16,16,16);
      flare.addColorStop(0,'white');flare.addColorStop(.32,'#ffffffde');flare.addColorStop(1,'#ffffff00');
      ctx.fillStyle=flare;ctx.fillRect(0,0,32,32);
      lights.material.map=new T.CanvasTexture(dot);lights.material.size=.47;
      root.add(lights);b.flush();j.flush();
    }
    function step(active,t){
      if(root)root.visible=active;
      if(!active)return;
      if(!root)build();
      water.uniforms.time.value=t;lights.position.y=sin(t*.64)*.58;
      lights.material.opacity=.8+sin(t*2)*.16;
    }
    function award(id,name,story,coins){
      const s=state(),book=s.nevada41??={},first=!book[id];
      if(first){book[id]=true;s.coins+=coins;save();tone(880,0,.4,.07,'triangle')}
      say(name+(first?' · +'+coins+' monedas':''),story,8);
    }
    function act(isGallery,enter,track){
      if(under()){
        if(dist(stops[0])<5)return {l:'Regresar a la galería',f:()=>warp({x:gap.x+4,z:gap.z},-PI/2)};
        if(dist(stops[4])<5)return {l:'Salir a la cumbre',f:()=>warp({x:tunnel.x,z:tunnel.z+4},PI)};
        const i=stops.findIndex(p=>dist(p)<4);
        if(i>0&&i<4)return {l:['','Tocar las campanas','Escuchar el manantial','Descubrir la geoda'][i],f:()=>{
          award('paso'+i,names[i],['','La vibración se pierde en el túnel. Los antiguos guías tocaban estas agujas para avisar de su regreso.',
            'La luz de los cristales guía a las luciérnagas. Rodea el agua para seguir hasta la otra boca.',
            'Bajo la nieve, el hielo conserva un destello de la primera aurora. La abertura más alta da a la cumbre.'][i],35);
          if(i===1)for(const [k,f] of [660,990,1320].entries())tone(f,.16*k,.7,.05,'triangle');
        }};
        return;
      }
      if(isGallery){
        if(dist(gap)<4.4)return {l:'Entrar al paso de las Luciérnagas',f:()=>warp(at(124),0)};
        return;
      }
      if(dist(home)<3.3)return {l:'Entrar a la casa guía',f:enter};
      if(dist(tunnel)<4.7)return {l:'Bajar al paso de las Luciérnagas',f:()=>warp(at(-124),PI)};
      if(dist(peak)<5)return {l:state().nevada41?.cumbre?'Contemplar el valle':'Registrar la cumbre',f:()=>{look();award('cumbre','Mirador de Nevada','Mira el lago a tus pies. Junto al arco de hielo hay un paso que vuelve a la galería.',80)}};
      if(dist(base)<5)return {l:'Seguir los postes azules',f:()=>track('peak')};
    }
    function notes(id){
      const tag=state().nevada41||{};
      const data={
        neighbors:[['Pueblo nevado','Cruza el lago hacia el norte. El camino de faroles une el hielo con el pueblo.','town'],
          ['Bosque de las Huellas','Al oeste de Villa Canela, busca las pisadas junto al farol. Vera recorre el sendero por la mañana y Omar al atardecer.','forest'],
          ['Café del Mirador','Sube en teleférico y sigue los faroles junto al andén superior. Hay infusión de arándanos y un banco para dos con vistas al valle.','lookout'],
          ['Café Canela','Prepara el chocolate junto a la barra y descansa con tus amigos.','cafe'],
          ['Cabañas alpinas','Entra a pie, elige los textiles de la sala y siéntate junto a la estufa.','lodges']],
        events:[['Festival de la Aurora','De 18 a 6 en Villa Canela. Al este están los puestos y las bolas de nieve. Al oeste talla el zorro y sigue los faroles. Patina al sur, pesca en el hielo o baja en trineo de noche.','town'],['Aguas termales','Sigue el vapor entre las rocas. Hay sitio para compartir el baño.','spring'],
          ['Fogatas','Enciende el fuego y descansa con tus amigos en los bancos de troncos.','bonfire']],
        work:[['Cascadas gemelas','Sigue las pezuñas hacia el norte. Observa al ciervo, la liebre, el zorro y el búho. Cada hallazgo se anota una sola vez. Llevas '+Object.keys(state().fauna46||{}).length+' de 5.','falls'],
          ['Jardín de nieve','Empieza junto a un montón de nieve. Camina para hacer crecer cada bola y vuelve para colocarla. Podéis turnaros.','snowman']]
      };
      const original={
        neighbors:[['Nilo','En la cabaña de la orilla oeste te espera Nilo con el barreno. La campana del barco te ayudará a llegar a Puerto Marea.','fox'],
          ['Ingrid','En la llegada, junto al hielo, te espera una carrera de once aros.','ingrid']],
        events:[['El Lucero','Sube por la escala del lado noreste del barco. Lee el diario de popa y abre el arcón. Al oeste, dos faroles marcan la grieta. Busca el badajo bajo el hielo y regresa a proa.','wreck'],
          ['Pesca al abrigo','Bajo el toldo naranja hay dos asientos. Detente junto a un taburete y lanza. Al este pasa el salmón. Busca truchas al noroeste, el pez linterna en la grieta y el esturión junto al casco de día.','camp'],
          ['La Reina del hielo','De noche, abre un agujero a menos de 21 m del barco atrapado y usa una caña de montaña o superior.','wreck'],
          ['Luz de Aurora','Encuentra dos reflejos y enciende el observatorio. Las luces se avivan al caer la noche.','door']],
        routes:[['Deportes de invierno','Ve a la estación al este del lago. Sube en teleférico para elegir esquí, tabla o trineo. Reúnanse junto al mirador para competir o compartir trineo. Verde para practicar, azul para cruzar la galería y roja para saltar entre túneles.','base'],['Cumbre de Nevada','Cruza el lago al este. Desde el arco de madera, los postes azules te llevan al mirador. También puedes subir por los verdes o los rojos.','peak'],
          ['Galería de la Aurora','Busca el arco de la orilla del prisma azul. La laguna separa el jardín de la cascada.','door'],
          ['Paso de las Luciérnagas','Entra en la galería y sigue la orilla del jardín hasta el arco de faroles junto a la bitácora. El túnel cruza la montaña.','pass']],
        work:[['Cuaderno de cumbre',tag.cumbre?'Ya dejaste tu marca en el mirador.':'Registra tu llegada entre los faroles de la cima para ganar 80 monedas.','peak'],
          ['Los tres ecos','Explora las campanas, el manantial y la geoda. Hallazgos: '+[1,2,3].filter(i=>tag['paso'+i]).length+' de 3. Cada uno da 35 monedas.','pass']]
      };
      return [...(data[id]||[]),...original[id]].map(([title,text,track])=>({html:'<small>Isla Nevada</small><h3>'+title+'</h3><p>'+text+'</p>',label:'Marcar camino',track}));
    }
    const targets={...senda46.targets,...plaza43.targets,home,base,peak,lookout,fox,door,camp:{x:3014,z:-17},pass:door,ingrid:{x:ENTRY.x-5.5,z:ENTRY.z-7},wreck:{x:2996.49,z:-27.31}};
    function mark(id){
      if(senda46.targets[id]){
        if(pl.z>plaza43.Z+32)return plaza43.targets.town;
        if(pl.x>3005)return {x:3001,z:plaza43.Z};
      }
      if(plaza43.targets[id]&&pl.z>plaza43.Z+32)return plaza43.targets.town;
      if(id==='lookout'&&dist(peak)>38)return targets.base;
      if(id==='peak'){
        let t=0,min=Infinity;
        for(let i=0;i<=48;i++){
          const d=dist(line(onP,1,i/48));
          if(d<min){t=i/48;min=d}
        }
        return line(onP,1,Math.min(1,t+.06));
      }
      return targets[id];
    }
    return {home,base,peak,lookout,gap,tunnel,stops,targets,under,act,step,outside,passage,notes,mark};
  }
  // Una sola textura de inclusiones y microfracturas para todos los cristales.
  let crystal;
  function ice(T){
    if(crystal)return crystal;
    const cv=document.createElement('canvas');cv.width=cv.height=512;
    const ctx=cv.getContext('2d');
    let seed=715;
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    ctx.fillStyle='#121212';ctx.fillRect(0,0,512,512);
    for(let i=0;i<124;i++){
      let x=r()*512,y=r()*512;
      const a=r()*PI,step=3+13*r();
      ctx.beginPath();ctx.moveTo(x,y);
      for(let j=0;j<8;j++){
        x+=cos(a)*step+(r()-.5)*7;y+=sin(a)*step+(r()-.5)*7;ctx.lineTo(x,y);
      }
      for(const [w,opacity] of [[9,.052],[1+r(),.34]]){
        ctx.lineWidth=w;ctx.strokeStyle='rgba(255,255,255,'+opacity+')';ctx.stroke();
      }
    }
    for(let i=0;i<2100;i++){
      ctx.fillStyle='rgba(255,255,255,'+(.1+r()*.7)+')';
      ctx.fillRect(r()*512,r()*512,1+r(),1+r());
    }
    const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;
    crystal=new T.MeshBasicMaterial({vertexColors:true});
    crystal.onBeforeCompile=s=>{
      s.uniforms.veins={value:tex};
      const vary='varying vec3 iceN,iceV,iceP;\n';
      s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        iceV=-mvPosition.xyz;iceN=normalMatrix*normal;iceP=position;`);
      s.fragmentShader=vary+'uniform sampler2D veins;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        if(dot(iceV,iceV)<1.44)discard;
        vec3 N=normalize(iceN),V=normalize(iceV);
        float f=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.);
        vec2 u=vec2(iceP.x+.53*iceP.z,iceP.y+.29*iceP.z)*.23;
        float v=texture2D(veins,u).r;
        float inner=texture2D(veins,u*.61+V.xy*.092).r;
        float bands=.5+.5*sin(iceP.y*3.+iceP.x+inner*3.+sin(iceP.z*2.));
        float gleam=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.45,.7,.55)))),16.);
        vec3 tint=mix(vec3(.027,.104,.28),diffuseColor.rgb,.53+.25*bands);
        tint=mix(tint,vec3(.74,1.,1.),clamp(.5*f+.52*v+.26*inner+.73*gleam,0.,1.));
        diffuseColor.rgb=tint;`);
    };
    return crystal;
  }
  const cafeWall=(x,z)=>abs(x-summitX-3)<4.25&&z>22.12&&z<26.9;
  return {deep,walk,height,slope,skiArea,line,create,ice,cafeWall};
})();
