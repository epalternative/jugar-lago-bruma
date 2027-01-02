// Luz de Aurora. La galería usa las coordenadas compartidas de Nevada.
globalThis.luzAurora=(()=>{
  const X=3000,Z=-850,pi=Math.PI,tau=2*pi,{sin,cos,hypot}=Math;
  const inside=(x,z)=>nevada41.deep(x,z)||Math.abs(x-X)<185&&Math.abs(z-Z)<185;
  const shore=(x,z)=>hypot(x,z*.91)-29+sin(x*.26)*1.2+sin(z*.44)*.6;
  const radius=a=>74+4*sin(5*a)+3*cos(8*a);
  const floor=(x,z)=>8+Math.max(0,-z-33)*.2+Math.max(0,Math.abs(x)-31)*.14+
    Math.min(1,Math.abs(x)*.12)*(.32*sin(x*.25+z*.13)+.26*sin(z*.36));
  function walk(x,z){
    if(nevada41.deep(x,z))return nevada41.walk(x,z);
    x-=X;z-=Z;
    return hypot(x,z)<radius(Math.atan2(z,x))-4&&(Math.abs(x)<2.23||shore(x,z)>1);
  }
  const sites=[
    [0,61,'Arco de salida'],[-48,6,'Jardín de escarcha'],[49,-7,'Cascada de las voces'],
    [0,-56,'Observatorio'],[-43,-42,'Bitácora perdida'],[41,39,'Nido de estrellas']
  ];
  function create({T,alpine,scene,pl,solids,blocked,state,onP,iceH,ENTRY,save,tone,say,warp,cam,still,brush,look,enterGuide}){
    const door=onP(-1.7,17),post={x:ENTRY.x-5,z:ENTRY.z-3};
    let seed=9123;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const block=(x,z,r)=>solids.push({x:X+x,z:Z+z,r});
    const pose=new T.Object3D();
    let outer,gateLight,room,fish,clock,water,veil,dust,needle,beacon,lit=[],target=null;
    const progress=()=>state().aurora40||{};
    const group=(name,x,y,z)=>{
      const g=new T.Group();g.name=name;g.position.set(x,y,z);scene.add(g);return g;
    };
    // Las piezas estáticas se hornean en una geometría por conjunto.
    function batch(root,texture=false,outdoor=false){
      const frost=[];
      const shards=[],tints=[],positions=[],colors=[],uv=[],v=new T.Vector3(),n=new T.Vector3(),c=new T.Color();
      const m=new T.Matrix4(),q=new T.Quaternion(),normal=new T.Matrix3();
      const dir=new T.Vector3(-.46,.79,.41).normalize();
      function add(g,color,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
        q.setFromEuler(new T.Euler(rx,ry,rz));
        m.compose(v.set(x,y,z),q,n.set(sx,sy,sz));normal.getNormalMatrix(m);
        const a=g.attributes,idx=g.index;c.set(color);
        for(let i=0;i<(idx?idx.count:a.position.count);i++){
          const j=idx?idx.getX(i):i;
          v.fromBufferAttribute(a.position,j).applyMatrix4(m);
          n.fromBufferAttribute(a.normal,j).applyMatrix3(normal);if(outdoor)n.normalize();
          const f=.61+.43*Math.max(-.65,n.dot(dir))+.08*n.y;
          if(g===spike||g===tip){
            shards.push(v.x,v.y,v.z);tints.push(c.r*f,c.g*f,c.b*f);continue;
          }
          if(outdoor)frost.push(g.userData.fir?1:0,color==="#ffdc8b"||color==="#fff1a5"||color==="#ffc463"?1:0);
          positions.push(v.x,v.y,v.z);colors.push(c.r*f,c.g*f,c.b*f);
          if(texture)uv.push((v.x+v.y*.4)*.15,(v.z+v.y)*.15);
        }
      }
      const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0);
      const box=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>add(cube,c,x,y,z,a,b,r,w,h,d);
      const stone=(c,x,y,z,w,h,d)=>add(rock,c,x,y,z,rand()*.4,rand()*tau,0,w,h,d);
      function flush(){
        if(shards.length){
          const ice=new T.BufferGeometry();
          ice.setAttribute('position',new T.Float32BufferAttribute(shards,3));
          ice.setAttribute('color',new T.Float32BufferAttribute(tints,3));
          ice.computeVertexNormals();
          root.add(new T.Mesh(ice,nevada41.ice(T)));
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        if(texture)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        const mat=new T.MeshBasicMaterial({vertexColors:true,map:texture?brush:null,side:T.DoubleSide});
        if(outdoor){
          g.setAttribute('frost',new T.Float32BufferAttribute(frost,2));
          alpine.exterior(mat);
        }
        root.add(new T.Mesh(g,mat));
      }
      return {add,box,stone,flush,outdoor};
    }
    let sprite;
    function glow(root,x,y,z,color,r){
      if(!sprite){
        const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
        const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
        g.addColorStop(0,'white');g.addColorStop(.21,'#ffffff87');g.addColorStop(1,'#ffffff00');
        ctx.fillStyle=g;ctx.fillRect(0,0,64,64);sprite=new T.CanvasTexture(canvas);
      }
      const s=new T.Sprite(new T.SpriteMaterial({map:sprite,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
      s.material.opacity=.47;s.position.set(x,y,z);s.scale.setScalar(r);root.add(s);return s;
    }
    const lampCap=new T.ConeGeometry(1,1,5,1,true);
    function lamp(b,x,y,z,h=2){
      if(b.outdoor){
        b.box('#443442',x,y+.21,z,.29,.52,.29);
        b.box('#d49b50',x,y+.48,z,.26,.062,.26);
        b.box('#ebf6ff',x,y+.07,z,.52,.18,.52);
        for(const j of [-1,1])for(const k of [-1,1])
          b.box('#684032',x+j*.197,y+h+.32,z+k*.197,.034,.58,.034);
        b.add(lampCap,'#e5f3ff',x,y+h+.82,z,0,0,0,.46,.36,.46);
      }
      b.box('#643c41',x,y+h/2,z,.16,h,.16);
      b.box('#cb863e',x,y+h,z,.52,.13,.52);
      b.box('#fff1a5',x,y+h+.31,z,.37,.55,.37);
      b.add(new T.ConeGeometry(.5,.38,5),'#3f4763',x,y+h+.75,z);
    }
    const spike=new T.CylinderGeometry(.73,1,.8,7,1,true),tip=new T.ConeGeometry(.73,.24,7,1,true);
    function gem(b,x,y,z,r,h,color,tilt=0){
      for(const [geo,f] of [[spike,.4],[tip,.92]])
        b.add(geo,color,x-sin(tilt)*h*f,y+cos(tilt)*h*f,z,0,0,tilt,r,h,r);
    }
    const ridge=nevada41.create({T,onP,ENTRY,iceH,group,batch,lamp,glow,gem,solids,pl,state,say,save,tone,warp,brush,door,look});
    function exterior(){
      outer=group('Sendero de la Aurora',0,0,0);
      const b=batch(outer,true,true),{x,z}=door,y=iceH(x,z);
      for(const off of [-5,0,5])solids.push({x:x+off,z:z-2,r:off?2.6:1.94});
      for(let i=0;i<15;i++){
        const a=i*pi/14;
        b.stone(i%2?'#5385ac':'#719aca',x+5*cos(a),y+5*sin(a),z-2,2.8,2.8,3.1);
        b.stone('#e9fbff',x+5*cos(a),y+5*sin(a)+1.65,z-2,2.95,1.35,3.25);
      }
      b.add(new T.CircleGeometry(4.4,32),'#15365d',x,y,z-.49);
      for(let j=-1;j<=1;j+=2){
        for(let i=0;i<6;i++)gem(b,x+j*(4+rand()*3),y-1,z+rand()*3,.5+rand(),2+rand()*5,i%2?'#71ffe8':'#98b9ff',-j*rand()*.4);
        lamp(b,x+j*2.65,y,z+1);glow(outer,x+j*2.65,y+2.3,z+1,'#ffad49',3);
        for(let i=0;i<4;i++){
          const xx=x+j*(3.4+i*.4),zz=z+5+i*4;
          b.stone('#88b4de',xx,iceH(xx,zz),zz,.72,.7,.7);
          gem(b,xx,iceH(xx,zz)+.25,zz,.28,1.32,'#80f9ec');
        }
      }
      gateLight=glow(outer,x,y+1.9,z,'#40d9ff',7);
      const px=post.x,pz=post.z,py=iceH(px,pz);
      lamp(b,px-1,py,pz,2.6);
      b.box('#633d38',px,py+1,pz,.24,2,.24);
      b.box('#165668',px,py+1.66,pz,2.2,1.35,.25);
      b.box('#fafbff',px,py+2.4,pz,2.5,.2,.47);
      b.add(new T.OctahedronGeometry(.49),'#ffe993',px,py+1.7,pz+.17,0,0,0,.72,1,.36);
      glow(outer,px-1,py+2.9,pz,'#ffbd56',4);
      // Hitos de la orilla oeste, por el lado de la cabaña.
      for(let i=0;i<=12;i++){
        const p=onP(1.8+i*.217,2.6),h=iceH(p.x,p.z);
        lamp(b,p.x,h,p.z,1.2);
        gem(b,p.x+.42,h,p.z,.23,1.05,'#80f8e1',-.24);
      }
      const mountain=batch(outer,true,true);ridge.outside(b,mountain,alpine);b.flush();mountain.flush();
    }
    function terrain(){
      const g=new T.PlaneGeometry(172,172,142,142);g.rotateX(-pi/2);
      const p=g.attributes.position,colors=[],c=new T.Color();
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),d=shore(x,z),h=floor(x,z);
        p.setY(i,h+Math.max(-6,Math.min(0,d)*1.25));
        c.set('#67c4df').lerp(new T.Color('#e0f8ff'),Math.min(1,Math.max(0,d/6)));
        c.lerp(new T.Color('#8097c5'),.18+.15*sin(.23*x+.41*z)+rand()*.15);
        colors.push(c.r,c.g,c.b);
        g.attributes.uv.setXY(i,x/8,z/8);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
      room.add(new T.Mesh(g,new T.MeshBasicMaterial({map:brush,vertexColors:true})));
      water=new T.ShaderMaterial({uniforms:{t:{value:0}},
        vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec2 p;uniform float t;
        void main(){
          float w=sin(p.x*.76+t)*.24+sin(p.y*.44+t*.7)*.37;
          float f=sin(p.y*3.+sin(p.x*.9+t)+t*1.8)+sin(p.y*1.9+p.x*.7-t);
          vec3 c=mix(vec3(.018,.18,.34),vec3(.026,.74,.73),smoothstep(9.,30.,length(p*vec2(1.,.91))+w));
          c+=vec3(.31,.54,.52)*smoothstep(1.76,2.,f)+.03*w;
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`});
      const pool=new T.Mesh(new T.PlaneGeometry(78,78),water);
      pool.rotation.x=-pi/2;pool.position.y=6.94;room.add(pool);
    }

    function gallery(){
      room=group('Galería de la Aurora',X,0,Z);
      terrain();
      const b=batch(room,true),j=batch(room);
      const ceiling=new T.SphereGeometry(112,42,18,0,tau,0,pi*.61);
      b.add(ceiling,'#233167',0,0,0,0,0,0,1,.64,1);
      // Pared estratificada y bóveda de estalactitas.
      for(let i=0;i<96;i++){
        const a=i*tau/96,r=radius(a),u=cos(a),v=sin(a);
        b.stone(i%3?'#354c83':'#396591',u*(r+7),23,v*(r+7),10,36+rand()*12,10);
        b.stone(i%2?'#42679d':'#497fa8',u*r,9,v*r,5,5+rand()*16,5);
        b.stone('#263c74',u*r*.71,52,v*r*.71,16,10+rand()*10,16);
        gem(b,u*r*.76,49,v*r*.76,1+rand()*4,7+rand()*18,i%2?'#6694c7':'#3e74a0',pi+(rand()-.5)*.37);
        const x=u*(r-3),z=v*(r-3);
        for(let n=0;n<3;n++)gem(j,x+rand()*2,6,z+rand()*2,.43+rand()*1.65,3+rand()*12,
          ['#64dfe7','#71a7ee','#ae99fb','#96fff1'][(i+n)%4],(rand()-.5)*.97);
      }
      for(let i=0;i<44;i++){
        const a=i*tau/44,x=cos(a)*28,z=sin(a)*31;
        if(Math.abs(x)<5)continue;
        b.stone('#5382ae',x,6.8,z,2+rand(),rand()*1.6,2);
        if(i%3===0)for(let n=0;n<4;n++)gem(j,x+rand(),6.9,z,.3+rand()*.72,2+rand()*6,n%2?'#7effff':'#8a98ff',rand()-.5);
      }
      // Pasarela continua, faroles de latón y dos arcos de hielo.
      for(let i=-40;i<=40;i++){
        const z=i*.91,h=floor(0,z);
        b.box(i%3?'#ac6b50':'#cd855d',0,h-.06,z,4.65,.27,.88);
        if(i%5===0)for(const side of [-1,1]){
          const x=side*2.22;
          b.box('#664153',x,h-.5,z,.27,3.45,.29);
          if(i<40)b.box('#7c5361',x,h+1,z+2.27,.17,.18,4.6);
          if(i%15===0){lamp(j,x,h,z,1.7);glow(room,x,h+2,z,'#ffae45',4)}
        }
      }
      for(const z of [41,-41]){
        for(const x of [-8,8])block(x,z,2.4);
        for(let i=0;i<=16;i++){
          const a=pi*i/16;
          b.stone(i%2?'#5b8fbe':'#6d9dcb',8*cos(a),floor(0,z)+10*sin(a),z,2.7,3.3,3);
          gem(j,8*cos(a),floor(0,z)+10*sin(a)-1,z,.46,1+rand()*2,'#9af4ff',pi);
        }
        for(const x of [-7,7])for(let i=0;i<7;i++)gem(j,x+rand()*3-1.5,floor(x,z),z+rand()*5,.4+rand(),2+rand()*6,'#6ef9e5',rand()-.5);
      }
      // Dos rutas iluminadas alrededor de la laguna.
      for(const side of [-1,1])for(let i=0;i<=12;i++){
        const a=i*pi/12,x=side*sin(a)*46,z=cos(a)*48;
        if(!i||i===12)continue;
        lamp(j,x,floor(x,z),z,1);
        if(i%2)glow(room,x,floor(x,z)+1.3,z,'#ffb752',3);
      }
      // Jardín de flores de cristal, refugio del cuaderno y nido.
      for(let i=0;i<46;i++){
        const a=i*2.4,r=4+rand()*10,x=-48+r*cos(a),z=6+r*sin(a),y=floor(x,z),h=.4+rand()*1.4;
        b.box('#277e93',x,y+h/2,z,.08,h,.08);
        for(let k=-1;k<=1;k++)gem(j,x,y+h,z,.25,.66,i%2?'#fface0':'#c6acff',k*.93);
      }
      for(let i=0;i<8;i++){
        const x=-43+i-4,z=-45;
        b.box('#814954',x,floor(x,z),z,1,1+rand()*2,.31);
      }
      b.box('#6b3841',-43,15,-45,.29,9,.29);
      b.box('#f7b25f',-42,19,-45,2,1.27,.13);
      for(let i=0;i<14;i++)b.box('#91664d',41+2*cos(i*.45),floor(41,39)+.3,39+2*sin(i*.45),.45,.52,1.52,0,-i*.45);
      // Cortina glacial entre columnas; las vetas se desplazan con el agua.
      for(const z of [-17,3])b.stone('#4779a1',61,15,z,8,19,9);
      veil=new T.ShaderMaterial({side:T.DoubleSide,uniforms:water.uniforms,
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec2 v;uniform float t;void main(){
          float u=v.x+sin(v.y*8.+t)*.006;
          float f=.15*sin(77.*u)+.05*sin(152.*u)+.09*sin(21.*v.y+t*4.+sin(76.*u)*4.);
          gl_FragColor=vec4(mix(vec3(.035,.36,.61),vec3(.53,1.,.95),.33+f+.4*pow(1.-v.y,6.)),1.);
          #include <colorspace_fragment>
        }`});
      const falls=new T.Mesh(new T.PlaneGeometry(20,33),veil);
      falls.rotation.y=-pi/2;falls.position.set(58,27,-7);room.add(falls);
      for(let i=0;i<35;i++)b.stone('#b6fbff',56+rand()*2,12,-16+rand()*18,1.4,rand()*2,1.65);
      // El observatorio mira hacia la pasarela.
      const y=floor(0,-56);
      for(let i=0;i<=10;i++){
        const a=pi*i/10,x=cos(a)*10,z=-56-sin(a)*9;
        b.add(new T.CylinderGeometry(.76,1.06,9,8),'#4784ac',x,y+4,z);
        for(const dy of [1,8.25])j.add(new T.CylinderGeometry(1.19,1.19,.48,8),'#ffbd62',x,y+dy,z);
        b.add(new T.ConeGeometry(1.5,3,8),'#91e4fb',x,y+10,z);
      }
      for(const r of [4.8,6])j.add(new T.TorusGeometry(r,.17,6,48),'#ffcb73',0,y+7,-60,0,0,0);
      needle=new T.Mesh(new T.TorusGeometry(4.1,.18,6,44),new T.MeshBasicMaterial({color:'#86fff6'}));
      needle.position.set(0,y+7,-60);room.add(needle);
      beacon=glow(room,0,y+7,-60,'#7afff1',22);
      // Cuatro contrafuertes forman entradas laterales a la gruta.
      for(const side of [-1,1])for(const end of [-1,1]){
        const z=26*end;
        for(const x of [side*28,side*53]){
          b.stone('#405781',x,15,z,5,18,5);
          b.stone('#376e99',x,31,z,6,12,6);
          block(x,z,4.25);
          for(let i=0;i<5;i++)gem(j,x+rand()*4-2,7,z+rand()*5-2,.7+rand(),4+rand()*8,i%2?'#77e5f2':'#a7bbff',rand()-.5);
        }
        b.stone('#446c98',side*40,26,z,18,8,6);
        for(let i=0;i<15;i++)gem(j,side*(31+rand()*18),22,z+rand()*3-1.5,.3+rand(),4+rand()*6,'#89bfe8',pi);
      }
      // El sendero de los abetos separa la bitácora del jardín.
      for(const [x,z] of [[-53,-34],[-35,-39],[-52,-26],[-41,-48],[-34,-44],[32,42],[48,34],[43,46],[35,37],[46,28]]){
        const y=floor(x,z),s=1+rand()*.6;
        b.box('#655063',x,y+1,z,.53,3,.53);block(x,z,.61);
        for(let i=0;i<3;i++){
          const r=s*(2.5-i*.48),h=y+(2.7+i*1.58)*s;
          b.add(new T.ConeGeometry(r,3.6*s,8),'#276480',x,h,z);
          b.add(new T.ConeGeometry(r*.92,3.5*s,8),'#cdeaff',x,h+.48,z);
        }
      }
      // Lentes y ocular del telescopio de latón.
      j.add(new T.CylinderGeometry(.31,.42,3.2,9),'#844c38',0,y+1.6,-57);
      for(const [a,r,len,col] of [[0,.59,3.6,'#244968'],[-1.9,.32,.8,'#f9b963'],[1.65,.71,.52,'#ffbd54'],[1.95,.61,.12,'#9efffc']]){
        j.add(new T.CylinderGeometry(r,r,len,12),col,0,y+3.26+a*.5,-57-a*.866,-pi/3);
      }
      // Ondas de luz en el agua, como una pequeña bandada de peces.
      const shoal=new T.ConeGeometry(.26,1.25,6);
      fish=new T.InstancedMesh(shoal,new T.MeshBasicMaterial({color:'#b8fff5',transparent:true,opacity:.76}),22);
      fish.frustumCulled=false;room.add(fish);
      for(let i=0;i<sites.length;i++){
        const [x,z]=sites[i],h=floor(x,z);
        if(!i){
          j.add(new T.TorusGeometry(3,.59,8,24,pi),'#ffc477',0,h,z+2);
          j.add(new T.CircleGeometry(3,24),'#b2faff',0,h,z+2,0,pi);
          continue;
        }
        block(x,z,.95);
        b.add(new T.CylinderGeometry(.8,1.23,1.5,7),'#366087',x,h+.65,z);
        j.add(new T.CylinderGeometry(.96,.96,.2,7),'#ffbc65',x,h+1.45,z);
        const jewel=new T.Mesh(new T.OctahedronGeometry(.87),new T.MeshBasicMaterial({color:0xffce78}));
        jewel.position.set(x,h+2.64,z);room.add(jewel);
        lit.push({jewel,halo:glow(room,x,h+2.6,z,'#ff9e49',6),h});
      }
      ridge.passage(b);b.flush();j.flush();
      const points=[];
      for(let i=0;i<580;i++)points.push(rand()*130-65,8+rand()*34,rand()*130-65);
      dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),
        new T.PointsMaterial({color:'#ceffff',size:.19,transparent:true,opacity:.78,depthWrite:false}));
      room.add(dust);
      // Bandas boreales ondulantes suspendidas bajo la bóveda.
      clock=new T.ShaderMaterial({uniforms:{...water.uniforms,power:{value:.58}},transparent:true,depthWrite:false,
        side:T.DoubleSide,blending:T.AdditiveBlending,
        vertexShader:`varying vec2 v;uniform float t;void main(){
          v=uv;vec3 q=position;q.z+=8.*sin(q.x*.086+t*.36)+4.*sin(q.x*.26+t*.25);q.y+=3.*sin(q.x*.099+t*.26);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
        fragmentShader:`varying vec2 v;uniform float t,power;void main(){
          float a=.66+.13*sin(v.x*270.+t)+.15*sin(v.x*53.-t)+.06*sin(v.x*592.);
          vec3 c=mix(vec3(.06,.99,.69),vec3(.58,.23,.99),v.y);
          gl_FragColor=vec4(c,power*a*pow(1.-v.y,1.6)*smoothstep(0.,.06,v.y)*sin(3.14159*v.x));
        }`});
      for(const z of [-32,24]){
        const ribbon=new T.Mesh(new T.PlaneGeometry(135,23,136,1),clock);
        ribbon.position.set(0,34,z);ribbon.rotation.y=z*.012;room.add(ribbon);
      }
    }

    const inCave=()=>inside(pl.x,pl.z);
    const coords=i=>i===-1?door:{x:X+sites[i][0],z:Z+sites[i][1]};
    const dist=p=>hypot(p.x-pl.x,p.z-pl.z);
    const next=()=>!inCave()?-1:![1,2,3].every(k=>progress()[k])?[1,2,3].find(k=>!progress()[k]):0;
    function travel(enter){
      if(!enter||target!=='pass')target=null;
      warp(enter?{x:X,z:Z+55}:{x:door.x,z:door.z+5},enter?0:pi);
    }
    function read(i){
      const s=state(),a=s.aurora40??={};
      if(i===3&&!(a[1]&&a[2])){
        target=a[1]?2:1;
        return say('El telescopio','La luz del jardín y la voz de la cascada deben reunirse aquí. Busca el resplandor dorado de cada prisma.',7);
      }
      const lines=['','Una flor encierra un rayo verde. En su recuerdo, Nilo sube al observatorio para encender la luz del puerto.',
        'El agua repite el silbato del barco. La tormenta partió la lente y la capitana eligió el hielo para salvar a la tripulación.',
        'Las luces vuelven a bailar. La bitácora revela que todos llegaron a salvo siguiendo los faroles de Nilo. El observatorio vuelve a guiar a los barcos.',
        '«Dejamos una lámpara en cada curva. Si el hielo borra nuestras huellas, que la luz nos lleve a casa». — La capitana',
        'Entre las ramitas hay fragmentos de estrellas. Al acercar la mano, responden con un tintineo.'];
      const reward=a[i]?0:i===3?150:i>3?25:40;
      if(reward){
        a[i]=true;s.coins+=reward;save();
        tone(523,0,.34,.07,'triangle');tone(i===3?1046:784,.22,.45,.06,'triangle');
      }
      if(target!=='pass')target=i>=3?null:next();
      say(sites[i][2]+(reward?' · +'+reward+' monedas':''),lines[i],9);
    }
    function track(id){target=id;fieldTarget=null}
    function action(){
      const option=ridge.act(inCave(),()=>{target=null;enterGuide()},track);
      if(option||ridge.under())return option;
      if(!inCave()){
        if(dist(door)<5.4)return {l:'Entrar a la Galería de la Aurora',f:()=>travel(true)};
        if(dist(post)<3.5)return {l:'Leer la carta de Nilo',f:()=>{
          target=-1;say('Luz de Aurora','El observatorio se apagó la noche del naufragio. Sigue los faroles hasta el prisma azul, al otro lado del lago. Busca el arco de hielo.',8);
        }};
        return;
      }
      const i=sites.findIndex((_,k)=>dist(coords(k))<3.85);
      if(i<0)return;
      return {l:i===0?'Salir a Nevada':progress()[i]?'Recordar · '+sites[i][2]:
        ['','Despertar las flores','Escuchar la cascada','Alinear el telescopio','Leer la bitácora','Escuchar las estrellas'][i],f:()=>i?read(i):travel(false)};
    }
    const sign=document.createElement('button');
    sign.id='auroraGuide';sign.innerHTML='<i></i><span></span>';sign.hidden=true;
    sign.title='Ocultar pista';sign.onclick=()=>{target=null;sign.hidden=true};
    document.getElementById('hud').append(sign);
    function panel(){
      if(!inCave())return '<section id="auroraCard"><b>Casa guía de Nevada</b><small>Rutas, vecinos y secretos del glaciar</small><button data-aurora="home">Marcar la casa guía</button></section>';
      if(ridge.under())return '<section id="auroraCard"><b>Paso de las Luciérnagas</b><small>Los faroles unen la galería y la cumbre.</small><button data-aurora="exit">Volver a Nevada</button></section>';
      const a=progress(),k=next();
      return '<section id="auroraCard"><b>✧ Luz de Aurora</b><small>'+
        (a[3]?'Observatorio encendido':('Reflejos · '+(+!!a[1]+ +!!a[2])+' de 2'))+
        ' · Recuerdos '+(+!!a[4]+ +!!a[5])+' de 2</small>'+
        '<button data-aurora="'+k+'">'+(k===-1?'Marcar la cueva':sites[k][2])+'</button>'+
        (inCave()?'<button data-aurora="exit">Volver a Nevada</button>':'')+'</section>';
    }
    function select(k){
      if(k==='exit'&&inCave())return travel(false);
      if(k==='home'){if(dist(ridge.home)<3.3)return enterGuide();return track(k)}
      target=+k;
    }
    // Malla de dos metros. Calcular la ruta solo cuando cambia el destino.
    let field,fieldTarget;
    function waypoint(dest){
      const idx=(x,z)=>Math.round((x-X)/2)+42+(Math.round((z-Z)/2)+42)*85;
      const world=i=>({x:X+2*(i%85-42),z:Z+2*(Math.floor(i/85)-42)});
      if(fieldTarget!==target){
        fieldTarget=target;
        field=new Int16Array(85*85);field.fill(-1);
        const start=idx(dest.x,dest.z),queue=[start];
        field[start]=start;
        for(let h=0;h<queue.length;h++){
          const k=queue[h];
          for(const delta of [85,-85,1,-1]){
            const j=k+delta;
            if(field[j]!==-1)continue;
            const {x,z}=world(j);
            field[j]=-2;
            if(!walk(x,z)||blocked(x,z))continue;
            field[j]=k;queue.push(j);
          }
        }
      }
      let i=idx(pl.x,pl.z);
      if(field[i]<0){
        const alt=[1,-1,85,-85,84,-84,86,-86].find(d=>field[i+d]>=0);
        if(!alt)return dest;
        i+=alt;
      }
      for(let j=0;j<4&&field[i]!==i;j++)i=field[i];
      return world(i);
    }
    function step(active,time,show){
      if(outer)outer.visible=active&&!inCave();
      if(room)room.visible=active&&inCave()&&!ridge.under();
      ridge.step(active&&ridge.under(),still()?0:time);
      if(active&&ridge.under()){
        sign.hidden=true;target=null;scene.fog.color.set('#285887');scene.fog.near=28;scene.fog.far=121;return;
      }
      if(!active){if(!sign.hidden)sign.hidden=true;target=null;return}
      if(!outer)exterior();
      const t=still()?0:time;
      if(!inCave()){
        const complete=!!progress()[3];
        gateLight.material.color.set(complete?'#4effbd':'#40d9ff');
        gateLight.scale.setScalar((complete?11:7)+sin(t*1.3)*.55);
      }else{
        if(!room)gallery();
        const a=progress();
        water.uniforms.t.value=t;
        for(let i=0;i<fish.count;i++){
          const a=t*.19+i*.134+Math.floor(i/6)*1.57,r=17+3*sin(i*81+t*.4);
          pose.position.set(cos(a)*r,7+.06*sin(a*5),sin(a)*r);
          pose.rotation.set(pi/2,-a+.17*sin(t*4+i),0,'YXZ');
          pose.updateMatrix();fish.setMatrixAt(i,pose.matrix);
        }
        fish.instanceMatrix.needsUpdate=true;
        dust.position.y=sin(t*.56)*.75;
        clock.uniforms.power.value=a[3]?1.24:.66;
        needle.rotation.y=a[3]?t*.64:.55;
        beacon.visible=!!a[3];
        lit.forEach(({jewel,halo,h},i)=>{
          jewel.rotation.y=t*.83;
          jewel.position.y=h+2.65+.19*sin(t*2+i);
          jewel.material.color.set(a[i+1]?'#7effec':'#ffd77e');
          halo.visible=!a[i+1];
        });
        scene.fog.color.set('#445992');scene.fog.near=26;scene.fog.far=161;
      }
      if(!show||target===null||target==='home'&&(senda46.region(pl.x,pl.z)||plaza43.region(pl.x,pl.z)&&pl.z<plaza43.Z+32)){if(!sign.hidden)sign.hidden=true;return}
      const marked=typeof target==='string';
      const dest=marked?(inCave()?ridge.gap:ridge.targets[target]):coords(target);
      let p=marked&&!inCave()?ridge.mark(target):dest;
      const d=dist(dest);
      if(inCave())p=waypoint(p);
      if(d<(target==='lookout'?4.65:3.5)){
        if(marked&&target!=='pass')target=null;
        sign.hidden=true;return;
      }
      const dx=p.x-pl.x,dz=p.z-pl.z,m=cam.matrixWorld.elements;
      if(sign.hidden)sign.hidden=false;
      const label=(marked?({...plaza43.labels,lookout:'Café del Mirador',forest:'Bosque de las Huellas',falls:'Cascadas gemelas',home:'Casa guía',base:'Teleférico',peak:'Cumbre',pass:inCave()?'Paso oculto':'Galería',door:'Galería',fox:'Nilo',wreck:'Barco',ingrid:'Ingrid'})[target]:target===-1?'Galería':sites[target][2])+' · '+lakeDistance(state(),d);
      if(sign.lastChild.textContent!==label)sign.lastChild.textContent=label;
      sign.firstChild.style.transform='rotate('+Math.atan2(dx*m[0]+dz*m[2],dx*m[2]-dz*m[0])+'rad)';
    }
    return {kit:{alpine,batch,lamp,group,glow},door,post,inCave,action,step,panel,select,coords,ridge,track,
      warpTarget:p=>{if(target!=='pass'||!inside(p.x,p.z))target=null}};
  }
  return {inside,walk,height:(x,z)=>nevada41.deep(x,z)?nevada41.height(x,z):floor(x-X,z-Z),create};
})();
