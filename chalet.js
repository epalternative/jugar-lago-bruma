// Geometría estática integrada en los dos lotes de dibujo de cada casa.
globalThis.chalet52=(()=>{
  const names=['Cabaña de leñador','Chalet alpino','Refugio moderno','Cabaña de aurora'];
  const siding=['#955b40','#d99a63','#eccb96','#397277'];
  const trim=['#573830','#86443b','#604d47','#244457'];
  const snow='#f3faff',cream='#ffe6b6';
  const garden={a:'Estrella de la Aurora',n:'Muñeco de nieve',i:'Pino nevado',g:'Guirnalda',s:'Banco alpino',j:'Baño termal',l:'Fogata de piedra'};
  function draw({P,box,cyl,ball,cone},W,lights){
    const b=(w,h,d,c,...at)=>W.push(P(box(w,h,d),c,...at));
    const disc=(r,h,c,...at)=>W.push(P(cyl(r,r,h,12),c,...at));
    const dot=(r,c,...at)=>W.push(P(ball(r,7),c,...at));
    const glow=(r,...at)=>lights.push(P(ball(r,6),'#fff',...at));
    function facade(i,lift,stars){
      const wood=trim[i],ridge=5.53+lift;
      for(const side of [-1,1]){
        const angle=-side*.641;
        b(4.32,.145,6.1,snow,side*1.69,ridge-1.18,0,0,0,angle);
        b(4.32,.18,.19,wood,side*1.69,ridge-1.32,3.03,0,0,angle);
        b(.24,.23,6.16,snow,side*3.36,ridge-2.45,0);
        b(.22,2.93+lift,5,wood,side*2.76,1.54+lift/2,0);
        for(let k=0;k<5;k++)W.push(P(cone(.07,.17+.09*(k%3),5),'#c6e5f6',side*3.34,ridge-2.66,-2.6+k*1.26,Math.PI));
        if(i===0){
          for(let n=0;n<10;n++)W.push(P(cyl(.15,.15,5.21,8),n%2?wood:'#76482f',side*2.82,.33+n*.275,0,Math.PI/2));
          for(let n=0;n<4;n++)b(.59,.35,.25,n%2?'#907f7a':'#b2a39a',side*(.97+n*.57),.38,2.46);
        }
        if(i===2||i===3){
          const x=side*1.79;
          b(1.91,2.17,.31,wood,x,1.59,2.52);
          lights.push(P(box(1.68,1.92,.05),'#fff',x,1.59,2.69));
          for(const dx of [-.43,.43])b(.055,2,.08,wood,x+dx,1.58,2.75);
          b(1.8,.07,.08,wood,x,2.04,2.75);
          b(2,.12,.42,snow,x,.54,2.66);
        }
        if(i===3){
          for(let n=0;n<3;n++)b(2.41,.08,.84,['#85d8da','#74b6cd','#95e5d1'][n],side*1.55,ridge-.95,n-1,0,0,angle);
          for(let n=0;n<6;n++)glow(.074,side*(.36+n*.48),ridge-.5-n*.354,3.15);
        }
      }
      {
        const y=3.1+Math.max(0,lift-1.85);
        b(5.96,.2,2.25,wood,0,y,3.55);
        b(6,.105,2.28,snow,0,y+.14,3.55);
        for(const s of [-1,1]){
          b(.13,.11,2.14,wood,s*2.81,y+.88,3.59);
          for(let k=0;k<4;k++)b(.11,.76,.12,wood,s*2.81,y+.51,2.8+k*.48);
        }
        for(let n=-8;n<=8;n++)b(.11,.73,.12,n%2?cream:wood,n*.35,y+.51,4.63);
        b(6,.14,.2,wood,0,y+.88,4.63);
        if(stars)for(let j=-2;j<=2;j++){
          for(let n=0;n<3;n++)b(.44,.049,.05,'#70eacb',j*1.05,y+.56,4.74,0,0,n*Math.PI/3);
          glow(.076,j*1.05,y+.56,4.78);
        }
        b(6,.08,.21,snow,0,y+.98,4.63);
        if(i===1)for(const s of [-1,1])b(.18,2.95,.18,wood,s*2.64,1.5,3.28);
        for(const s of [-1,1])b(.15,.16,2.24,wood,s*2.61,y-.16,3.54);
      }
      b(.92,.13,.93,snow,1.51,ridge+.106,-.96);
      disc(.21,.1,'#563f3a',1.51,ridge+.18,-.96);
      b(1.81,.08,.94,snow,0,2.62,2.75,.2);
    }
    function tile(k,x,y,z){
      const wood='#844a34',red='#c64b36';
      if(k==='a'){
        disc(.28,.21,wood,x,y+.11,z);disc(.065,1.12,wood,x,y+.69,z);
        for(let n=0;n<3;n++)b(.78,.079,.072,'#70eacb',x,y+1.25,z,0,0,n*Math.PI/3);
        glow(.142,x,y+1.25,z);
      }else if(k==='n'){
        dot(.41,snow,x,y+.34,z);dot(.29,snow,x,y+.91,z);
        disc(.28,.112,red,x,y+.692,z);disc(.33,.06,wood,x,y+1.14,z);disc(.209,.25,wood,x,y+1.27,z);
        for(const s of [-1,1])dot(.034,'#363340',x+s*.109,y+.96,z+.262);
        W.push(P(cone(.063,.23,6),'#f98c36',x,y+.87,z+.35,Math.PI/2));
      }else if(k==='i'){
        disc(.092,.64,wood,x,y+.32,z);
        for(let n=0;n<3;n++)for(const cap of [0,1]){
          const r=.56-n*.1;
          W.push(P(cone(r*(cap?.82:1),.84-cap*.09,9),cap?snow:'#286258',x,y+.78+n*.405+cap*.127,z));
        }
      }else if(k==='g'){
        for(const s of [-1,1])disc(.04,1.69,wood,x+s*.55,y+.82,z);
        for(let n=-2;n<=2;n++){
          const h=y+1.42+n*n*.037;
          b(.24,.03,.03,wood,x+n*.22,h,z,0,0,n*.29);glow(.067,x+n*.22,h-.07,z);
        }
      }else if(k==='s'){
        for(const s of [-1,1])b(.12,.5,.46,wood,x+s*.43,y+.22,z);
        b(1.18,.12,.52,'#c98350',x,y+.46,z);b(1.18,.33,.09,wood,x,y+.74,z-.22);b(1.2,.065,.13,snow,x,y+.92,z-.22);
      }else if(k==='j'){
        disc(.59,.59,wood,x,y+.28,z);disc(.6,.08,cream,x,y+.569,z);disc(.51,.04,'#65cbd2',x,y+.602,z);
        for(let n=0;n<6;n++)dot(.052,snow,x+.32*Math.sin(n),y+.623,z+.32*Math.cos(n));
      }else if(k==='l'){
        for(let n=0;n<8;n++)dot(.146,'#978888',x+.39*Math.sin(n*Math.PI/4),y+.11,z+.39*Math.cos(n*Math.PI/4));
        for(const s of [-1,1])W.push(P(cone(.165,.57,7),'#f87d33',x+s*.1,y+.36,z,0,0,-s*.24));
        glow(.16,x,y+.29,z+.08);
      }
    }
    function interior(i){
      for(const s of [-1,1]){
        b(.19,3.74,.2,trim[i],s*3.98,1.85,-4.39);
        b(1.1,.14,.17,trim[i],s*3.57,3.19,-4.39,0,0,-s*.78);
      }
      b(11,.17,.15,trim[i],0,3.68,-4.39);
      // Esquís cruzados, colgados del muro izquierdo.
      for(const s of [-1,1]){
        b(.075,2.22,.17,s>0?'#d35139':'#257b84',-5.39+s*.04,1.97,3,s*.32);
        b(.125,.31,.18,cream,-5.36+s*.04,1.71,3-s*.086,s*.32);
      }
      for(const s of [-1,1]){
        b(3.3,.011,.09,trim[i],0,.013,s*.84+1.87);
        for(let k=-6;k<=6;k++)b(.125,.012,.125,cream,k*.245,.013,s*.677+1.87,0,.785);
      }
      b(3.35,.009,1.88,['#ad5443','#42747a','#ba7247','#43608c'][i],0,.006,1.87);
    }
    return {facade,tile,interior};
  }
  return {names,siding,trim,garden,draw};
})();
