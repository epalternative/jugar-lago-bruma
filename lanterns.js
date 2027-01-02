function makeLanterns({T,scene,ground,areas,post,now,toast,play,travel,calm,alerts,caption}){
  const agenda=document.getElementById('events');
  const card=document.createElement('section');
  card.id='lightEvent';
  card.innerHTML='<b></b><p></p><small></small><button type="button">Viajar al evento</button>';
  agenda.querySelector('summary').after(card);
  const [heading,info,upcoming,go]=card.children;
  const action=document.createElement('button');
  action.id='lightAction';action.type='button';action.hidden=true;
  action.setAttribute('aria-keyshortcuts','L');document.body.append(action);
  const root=new T.Group();scene.add(root);root.visible=false;
  const lamps=[0xffc454,0x65fdec].map((color,i)=>{
    const g=new T.Group();root.add(g);
    const dark=new T.MeshLambertMaterial({color:0x214855});
    const gold=new T.MeshBasicMaterial({color});
    const add=(geo,material,y)=>{
      const mesh=new T.Mesh(geo,material);mesh.position.y=y;g.add(mesh);return mesh;
    };
    add(new T.CylinderGeometry(.24,.35,.26,8),dark,.13);
    add(new T.CylinderGeometry(.07,.12,1.38,8),dark,.88);
    add(new T.CylinderGeometry(.35,.22,.13,6),dark,1.58);
    const flame=add(new T.OctahedronGeometry(.38),gold,1.99);
    add(new T.ConeGeometry(.48,.36,6),dark,2.48);
    const rim=add(new T.TorusGeometry(.81,.046,6,32),gold,.06);rim.rotation.x=Math.PI/2;
    for(let j=0;j<=i;j++)add(new T.CylinderGeometry(.15,.15,.10,8),gold,1.1+j*.2);
    const c=document.createElement('canvas');c.width=c.height=96;
    const ctx=c.getContext('2d');ctx.fillStyle='#143946';ctx.beginPath();ctx.arc(48,48,44,0,7);ctx.fill();
    ctx.fillStyle=i?'#65fdec':'#ffc454';ctx.textAlign='center';ctx.font='bold 64px sans-serif';ctx.fillText(i+1,48,70);
    const sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));
    sign.position.y=3.1;sign.scale.setScalar(.84);g.add(sign);
    return {g,flame,rim,gold,color,sign};
  });
  let event=null,next=0,side=-1,expired=false,visible=false;
  function reset(){
    event=null;next=0;side=-1;visible=false;root.visible=false;action.hidden=true;
    heading.textContent='Buscando evento…';info.textContent=upcoming.textContent='';go.hidden=true;
  }
  reset();
  function receive(m){
    if(m.text)toast(m.text);
    if(event?.slot===m.slot){
      if(!event.done&&m.done){toast('¡Faroles encendidos! +25 puntos para la sala',5);caption('Se encendieron los dos faroles')}
      else if(m.first!==undefined&&event.until!==m.until)toast(m.name+' encendió el farol '+(m.first+1)+'. ¡Falta el otro!',4);
    }else if(alerts()&&play())toast(m.title+' · Evento para dos en '+areas[m.area],4);
    event=m;expired=false;
    lamps.forEach(({g},i)=>{
      const [x,z]=m.goals[i];g.position.set(x,ground(x,z),z);
    });
  }
  function tick(area,pl,free){
    const time=now();
    if(!event||event.end<=time){
      root.visible=false;action.hidden=true;
      if(time>=next){post({type:'lanterns'});next=time+3000}
      return;
    }
    const e=event,left=Math.ceil((e.end-time)/1000),lit=e.until>time?e.first:-1;
    if(e.until&&lit<0&&!expired){expired=true;post({type:'lanterns'})}
    if(agenda.open){
      const text=e.title+' · '+areas[e.area]+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      if(heading.textContent!==text||visible!==free){
        heading.textContent=text;
        info.textContent=e.done?'¡Completado! La sala ganó 25 puntos.':
          'Dos personas, un farol cada una. Están junto a la llegada. Pulsen Encender o L y permanezcan cerca. Tienen 30 s entre uno y otro.';
        upcoming.textContent='Después · '+areas[e.next];
        go.hidden=area===e.area||!play()||e.done;
        go.textContent='Viajar a '+areas[e.area];
        visible=free;
      }
    }
    root.visible=play()&&area===e.area;
    side=-1;
    if(!root.visible){action.hidden=true;return}
    for(const [i,{g,flame,rim,gold,color,sign}] of lamps.entries()){
      const on=e.done||i===lit;
      gold.color.setHex(on?0xfff7bc:color);
      const wave=calm()?0:Math.sin(time*.004+i);
      flame.scale.setScalar(on?1.1:.48+.07*wave);rim.scale.setScalar(1+wave*.06);
      sign.position.y=3.1+wave*.09;
      if(!free||e.done||Math.hypot(pl.x-g.position.x,pl.z-g.position.z)>2.25)continue;
      side=i;
      const label=on?'Espera aquí · '+Math.ceil((e.until-time)/1000)+' s':'Encender farol '+(i+1)+' · L';
      if(action.textContent!==label)action.textContent=label;
      action.disabled=on;
    }
    action.hidden=side<0;
  }
  go.onclick=()=>{if(event)travel(event.area)};
  action.onclick=()=>{if(event&&side>=0&&!action.hidden)post({type:'lanterns',slot:event.slot,side})};
  addEventListener('keydown',e=>{
    if(!e.target.closest?.("input,textarea,[contenteditable]")&&!e.repeat&&e.key.toLowerCase()==='l'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!action.hidden&&
       !document.querySelector('dialog[open]'))action.click();
  });
  return {reset,receive,tick};
}
