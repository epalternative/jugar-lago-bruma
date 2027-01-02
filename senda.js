// Senda de las Nieves. El reloj del mundo determina posiciones y horarios.
globalThis.senda46=(()=>{
  const {sin,cos,PI,hypot,abs,min,max}=Math;
  const X=2940,Z=-135;
  const targets={forest:{x:2982,z:Z},falls:{x:X,z:Z-17}};
  function region(x,z,extra=0){
    return abs(x-X)<49+extra&&abs(z-Z)<30+extra;
  }
  function terrain(x,z,y){
    const u=x-X,v=z-Z;
    if(abs(u)>68||abs(v)>48)return y;
    const smooth=n=>{n=max(0,min(1,n));return n*n*(3-2*n)};
    const f=smooth((68-abs(u))/17)*smooth((48-abs(v))/16);
    const h=7+smooth((47-u)/26)*(1.2*sin(u*.1)+.9*sin(v*.15)+.43*cos(u*.31+v*.14)+smooth((-v-21)/12)*9);
    return y+f*(h-y);
  }
  const villagers=[
    {n:'Vera',w:1,v:1.35,q:{sk:'#bd7652',h:'#4c2830',st:'largo',b:[1,1,1]},
      R:{coat:{c:'#a13341',c2:'#ffd09a'},pant:{c:'#23374c'},scarf:{c:'#ffd471'}},hat:{k:'lana',c:'#b7394c',c2:'#ffdfaa'},
      say:['Al oeste de la plaza hay dos hileras de huellas. Las pezuñas te llevan a la cascada.','Al amanecer busco ciervos. Después del almuerzo me gusta ver las liebres junto a los pinos.'],
      day:[[0,3,-19],[6,3,-19],[6.4,3,0],[7,-24,0],[7.5,-40,0],[8.7,-78,-12],[11,-78,-12],[12.2,-40,0],[13,-24,0],[13.3,-16,0],[13.7,-16,-11],[16,-16,-11],[16.4,-16,0],[17,-24,0],[17.3,-23,9],[20,-23,9],[20.4,-24,0],[21.2,3,0],[22,3,-19],[24,3,-19]]},
    {n:'Omar',w:1,v:1.32,q:{sk:'#eca976',h:'#513833',st:'barba',b:[1.04,1.04,1.04]},
      R:{coat:{c:'#24605d',c2:'#fff3d5'},pant:{c:'#483952'},scarf:{c:'#eb693a'}},hat:{k:'lana',c:'#204e65',c2:'#db9046'},
      say:['Los zorros dejan almohadillas redondas. Busca sus huellas al sur del sendero.','Al caer la tarde mira las ramas junto a la cascada. Allí descansa el búho.'],
      day:[[0,22,-15],[7,22,-15],[7.5,22,-6],[8,15,0],[8.9,-16,0],[9.3,-16,-10],[11,-16,-10],[11.5,-16,0],[12,0,0],[12.6,0,17],[13,7,17],[15,7,17],[15.5,0,17],[16,0,0],[17,-40,0],[18,-65,8],[20,-65,8],[21,-40,0],[22,13,0],[22.4,22,-6],[23,22,-15],[24,22,-15]]}
  ];
  for(const p of villagers)p.path=[[3024+p.day[0][1],Z+p.day[0][2]]];
  function locate(p,h){
    const i=p.day.findIndex(row=>row[0]>h);
    const [a,x,z]=p.day[i-1]||p.day[0],[b,u,v]=p.day[i]||p.day[1],k=(h-a)/(b-a);
    p.x=3024+x+(u-x)*k;p.z=Z+z+(v-z)*k;
    p.sp=hypot(u-x,v-z)/((b-a)*22);p.yaw=p.sp?Math.atan2(u-x,v-z):0;
    return true;
  }
  const animals=[
    ['ciervo',-5,-6,6,3,'Las dos marcas alargadas son de sus pezuñas. Las astas vuelven a crecer cada año.'],
    ['liebre',24,-5,4,2,'Las patas traseras dejan las dos huellas largas delante de las pequeñas.'],
    ['zorro',12,10,7,3,'Sus huellas forman una línea estrecha. Usa la cola como manta para dormir.'],
    ['búho',-13,-13,0,0,'Sus plumas amortiguan el sonido del vuelo. De noche vigila la cascada.']
  ];
  function create({T,traces,kit,ground,pl,state,save,say,still}){
    const {group,batch}=kit,herd=[];
    let watch=null;
    let root,seed=4621;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const height=(x,z)=>ground(X+x,Z+z);
    const node=(g,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);g.add(o);return o};
    const egg=new T.SphereGeometry(1,9,7),twig=new T.CylinderGeometry(.64,1,1,6,1,true),cone=new T.ConeGeometry(1,1,9);
    const fleck=new T.SphereGeometry(1,5,3);
    const oval=(b,c,x,y,z,w,h=w,d=w,rx=0,rz=0)=>b.add(w<.11?fleck:egg,c,x,y,z,rx,0,rz,w,h,d);
    const snow='#e4f3fc',coal='#332732',cream='#ffeed3';
    function animal(i){
      const [name,x,z]=animals[i],g=node(root,x,height(x,z),z),b=batch(g,true,true);
      const deer=i===0,hare=i===1,owl=i===3,coat=['#ad6139','#c0d4e1','#d65321','#79503b'][i];
      const head=node(g,0,owl?.67:.77,owl?.03:.54),a=batch(head,false,true),legs=[];
      const tail=node(g,0,.55,-.54),t=batch(tail,false,true);
      g.name=name;g.scale.setScalar([1.42,.72,.95,.94][i]);
      oval(b,coat,0,.54,0,.34,owl?.52:.36,owl?.31:.69);
      oval(b,owl?cream:'#f0d9af',0,.47,owl?.18:.39,.28,.31,owl?.16:.26);
      if(deer){
        b.add(twig,coat,0,.95,.46,.31,0,0,.24,.78,.26);
        head.position.set(0,1.35,.6);
        for(let j=0;j<7;j++)for(const s of [-1,1])oval(b,cream,.29*s,.67+.05*sin(j*4),-.37+.083*j,.038);
      }
      oval(a,coat,0,0,0,owl?.42:.31,owl?.35:.3,.31);
      if(!owl){
        oval(a,hare?snow:cream,0,-.079,.25,.186,.145,.22);
        oval(a,coal,0,-.049,.456,.085,.063,.057);
      }else a.add(cone,'#ffc373',0,-.088,.38,PI/2,0,0,.074,.18,.09);
      for(const s of [-1,1]){
        if(owl){
          oval(a,cream,s*.163,.04,.233,.193,.202,.104);
          oval(a,'#ffad33',s*.154,.057,.331,.11);
          oval(b,coat,s*.31,.57,-.055,.14,.38,.21,.27);
        }else{
          const e=hare?.39:.165;
          oval(a,coat,s*.196,.23+e*.52,-.04,.094,e,.1,-.22,-s*.36);
          oval(a,'#ec9c93',s*.2,.25+e*.56,.022,.059,e*.72,.07,-.22,-s*.36);
        }
        oval(a,coal,s*.154,.055,owl?.416:.26,owl?.074:.047);
        oval(a,'#fffafa',s*.154+.012,.07,owl?.47:.3,.016);
        if(deer)for(const [u,y,h,r] of [[.16,.38,.46,-.34],[.29,.66,.35,-.69],[.19,.68,.29,.13]])
          a.add(twig,'#6b412f',u*s,y,-.11,0,0,r*s,.04,h,.04);
        if(!owl)for(const f of [-1,1]){
          const leg=node(g,s*.174,.47,f*.351),l=batch(leg,false,true);
          l.add(twig,deer?'#86432f':coat,0,-.17,0,0,0,0,.094,.436,.102);
          oval(l,hare?snow:coal,0,-.386,.038,.094,.089,.14);l.flush();legs.push(leg);
        }
      }
      if(i===2){
        oval(t,coat,0,.093,-.36,.17,.17,.46,.19);
        oval(t,cream,0,.187,-.734,.127,.14,.231,.27);
      }else oval(t,cream,0,.047,-.102,.124,.13,.14);
      b.flush();a.flush();t.flush();
      herd.push({g,head,legs,tail,y:head.position.y});
    }
    function build(){
      root=group('Bosque de las Huellas',X,0,Z);
      const b=batch(root,true,true),stone=new T.SphereGeometry(1,6,4);
      const edge=stone.attributes.position;
      for(let i=0;i<edge.count;i++){
        const x=edge.getX(i),y=edge.getY(i),z=edge.getZ(i);
        const f=1+.14*sin(x*6+z*4+y*2)+.05*cos(z*8);
        edge.setXYZ(i,x*f+y*.12,y+sin(x*5+z*3)*.074,z*f);
      }
      stone.computeVertexNormals();
      for(let i=0;i<128;i++){
        const x=rand()*86-40,z=rand()*58-29;
        if(abs(z)<4||abs(z-8)<4&&x>9||abs(x)<22&&z<1||animals.some(([,u,v,r])=>hypot(x-u,z-v)<r+3.5))continue;
        const y=height(x,z),h=3.3+rand()*7.4;
        b.add(twig,'#593b37',x,y+h*.19,z,0,0,0,.26,h*.56,.26);
        if(i%5===1||i%7===3){
          kit.alpine.grove(b,x,y,z,h/6.5,i,i%5===1,X+x,Z+z);
        }else{
          kit.alpine.pine(b,x,y,z,h,i,X+x,Z+z);
        }
        b.add(stone,'#d2e3f1',x,y,z,0,i,0,1.56,.67,1.6);
      }
      // Dos saltos de hielo con estrías verticales, repisas nevadas y carámbanos.

      for(let i=-12;i<=12;i++){
        const x=i*1.57,z=-26+2*cos(i*.4),y=height(x,z),h=9+rand()*4;
        b.add(stone,i%2?'#5a7286':'#778da0',x,y+h*.39,z,0,i,0,3,h*.76,4);
        b.add(stone,snow,x,y+h*1.02,z,0,i,0,3.6,h*.19,4.3);
      }
      function frozen(s){
        const vertices=[],indices=[],tints=[],shade=new T.Color();
        const frost=new T.Color("#daf5fa");
        const top=s===1?13:9.7;
        const at=(u,v)=>{
          const x=s*5.7+u*(4.76+1.09*(1-v)**5)+.27*sin(4*v+u*5);
          const y=height(s*5.7,-20)-1.25+v*(top+1.27+.76*cos(2*u)+.28*sin(12*u));
          const z=-19.4+.68*cos(6*u)+.15*sin(43*u+v)+.084*sin(84*u)+2.48*(1-v)**7-3.47*v**12;
          return [x,y,z];
        };
        const cols=68,rows=12;
        for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
          const u=2*i/cols-1,v=j/rows,n=i*(rows+1)+j;
          vertices.push(...at(u,v));shade.set('#408da7').lerp(frost,.23+.23*v+.16*cos(19*u)+.19*sin(u*59));
          tints.push(shade.r,shade.g,shade.b);
          if(i&&j)indices.push(n-rows-2,n-1,n,n-rows-2,n,n-rows-1);
        }
        const ice=new T.BufferGeometry();
        ice.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
        ice.setAttribute('color',new T.Float32BufferAttribute(tints,3));
        ice.setIndex(indices);ice.computeVertexNormals();
        root.add(new T.Mesh(ice,nevada41.ice(T)));
        for(let i=0;i<=34;i++){
          const u=i/17-1,[x,y,z]=at(u,.96),h=1+rand()**2*top*.54;
          b.add(cone,i%3?'#b2e4f2':'#ecffff',x,y-h*.46,z+1.22,PI+.17,0,.075*sin(i),.09+rand()*.23,h,.3);
          const [a,l,c]=at(u,1);
          b.add(stone,'#e7f4ff',a,l,c+.73,0,i,.28*cos(i),.94,.56+.24*cos(i*2),2.17);
          const [p,q,r]=at(u,.09);
          b.add(stone,i%2?'#acd5e1':snow,p,q-.16,r,0,i,.23*cos(i),1.18,.58+rand()*.72,1.56);
          if(i%3===0)kit.alpine.pool(X+p,Z+r,2,2,false,.4);
        }
      }
      frozen(-1);frozen(1);
      for(let j=-7;j<=7;j++){
        const x=j*2.7,z=-22+cos(j*.53)*1.85,y=height(x,z);
        if(abs(x)<11&&abs(x)>1.8)continue;
        b.add(stone,'#647d93',x,y+1.9,z,0,j,0,2.81,4.16,2.78);
        b.add(stone,snow,x,y+4.89,z,0,j,0,2.51,1.43,2.65);
      }
      // Escaramujos que asoman entre las acumulaciones a los lados del camino.
      for(let j=0;j<12;j++){
        const x=38-j*5.3,z=(j%2?1:-1)*(5.4+sin(j*4)*1.7)-(j%2?0:(42-x)*.25);
        const y=height(x,z);
        b.add(stone,'#d6e7f2',x,y-.09,z,0,j,0,1.24,.49,.81);
        kit.alpine.pool(X+x,Z+z,1.8,1.2);
        for(let k=-1;k<=1;k++){
          const h=.61+.22*cos(j+k);
          b.add(twig,'#865141',x+k*.18,y+.36,z,0,0,-k*.48,.028,h,.026);
          b.add(fleck,k?'#b83636':'#f28048',x+k*(.18+h*.23),y+.36+h*.43,z,0,0,0,.082,.1,.08);
        }
      }
      // Huellas adaptadas a la altura de cada paso.
      const mark=new T.CircleGeometry(1,8);
      function toe(x,z,w,h,r){
        b.add(mark,'#638196',x,height(x,z)+.092,z,-PI/2,0,r,w,h,1);
      }
      for(let i=0;i<43;i++){
        const x=42-i*1.03,z=sin(i*.37)*.93-(42-x)*.25+(i%2?.27:-.27);
        for(const s of [-1,1])toe(x,z+s*.096,.194,.074,.21);
        if(i>23)continue;
        const v=i*.46+sin(i*.49)*.64;
        toe(x,v,.14,.145,0);
        for(const k of [-1,0,1])toe(x-.186,v+k*.117,.065,.053,0);
      }
      for(const x of [42,25,3]){kit.lamp(b,x+2,height(x+2,3),3,2.44);kit.alpine.pool(X+x+2,Z+3,4.5,4.5,true)}
      const y=height(-13,-13);
      b.add(twig,'#784732',-13,y+1.05,-13,0,0,0,.39,2.67,.39);
      b.add(stone,snow,-13,y+2.33,-13,0,0,0,.54,.12,.53);
      b.flush();animals.forEach((_,i)=>animal(i));
    }
    function step(active,hour,t){
      if(!active||hypot(pl.x-X,pl.z-Z)>128){if(root)root.visible=false;return}
      if(!root)build();root.visible=true;
      for(const [i,o] of herd.entries()){
        const [,x,z,w,d]=animals[i],q=hour*PI*(i+2)/3+i,phase=q-.84*sin(q);
        const u=x+sin(phase)*w,v=z+cos(phase)*d,g=o.g;
        g.visible=hypot(pl.x-X-u,pl.z-Z-v)<48;
        if(!g.visible)continue;
        const calm=still(),stride=1-.84*cos(q),walk=calm?0:Math.min(1,stride*.78);
        const beat=calm?0:sin(t*(i===1?7:4)),hop=i===1?max(0,beat)*walk:0;
        const breath=calm?0:sin(t*2.6+i);
        if(i<3)traces.follow(g,X+u,Z+v,i+1);
        if(i<3)kit.alpine.tracks[i].set(X+u,Z+v,[1.36,.32,.65][i]);
        g.position.set(u,height(u,v)+(i===3?2.38:.32*hop+.038*beat*beat*walk),v);
        g.rotation.y=i===3?.38:Math.atan2(w*cos(phase),-d*sin(phase));
        g.rotation.z=.025*walk*beat;
        g.scale.y=g.scale.x*(1+.012*breath-.09*max(0,-beat)*walk*(i===1?1:0));
        o.legs.forEach((l,j)=>{
          const direction=i===1?(j%2?1:-1):(j===0||j===3?1:-1);
          l.rotation.x=direction*beat*(i===1?.64:.42)*walk;
        });
        o.tail.rotation.y=calm?0:sin(t*2+i)*.48;
        o.tail.rotation.x=breath*.12;
        o.head.rotation.y=calm?0:sin(t*.83+i)*(i===3?.85:.26);
        o.head.rotation.z=calm?0:(i===3?.17:.056)*sin(t*1.52+i);
        o.head.rotation.x=i===3&&hour>6&&hour<18?.33:calm?0:max(0,sin(t*.69+i))*.49*(1-walk*.71);
        o.head.position.y=o.y-(i===0?.79:0)*o.head.rotation.x+.018*breath;
      }
    }
    function focus(){
      if(!watch)return;
      if(!root?.visible||performance.now()>watch.until||hypot(pl.x-watch.x,pl.z-watch.z)>.42){watch=null;return}
      const i=watch.i;
      if(i<0)return [X,height(0,-20)+5.3,Z-20,24,.22,0];
      const p=herd[i].g.position;
      const o=herd[i],a=o.g.rotation.y+(i===3?o.head.rotation.y:0);
      const yaw=a+(sin(a)*(pl.z-Z-p.z)>cos(a)*(pl.x-X-p.x)?1:-1)*(i===3?.25:.93);
      return [X+p.x,p.y+[1.13,.34,.47,.54][i],Z+p.z,[5.8,2.93,4.1,3.43][i],.2,yaw];
    }
    function action(){
      if(!root?.visible)return;
      const x=pl.x-X,z=pl.z-Z;
      const i=herd.findIndex(({g})=>g.visible&&hypot(x-g.position.x,z-g.position.z)<5.8);
      if(i<0&&hypot(x,z+17)>5.6)return;
      const key=i<0?'falls':animals[i][0],name=i<0?'Cascadas gemelas':key;
      return {l:'Observar · '+name,f:()=>{
        watch={i,x:pl.x,z:pl.z,until:performance.now()+5400};
        const book=state().fauna46??={},first=!book[key];
        if(first){book[key]=true;state().coins+=20;save()}
        say(name+(first?' · +20 monedas':''),i<0?'Las dos corrientes se congelan sobre la roca. Un búho vigila el bosque a la izquierda.':animals[i][5],6);
      }};
    }
    return {step,action,herd,focus,cancel:()=>watch=null};
  }
  return {create,region,terrain,locate,villagers,targets};
})();
