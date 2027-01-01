// Funciones de sala que no necesitan conocer el guardado del jugador.
function makeCrew({world:w,peers,me,post,now,toast,ready,dialog,playing,refresh,canOpen}){
  const $=id=>document.getElementById(id);
  const root=$('crewRoom');
  root.innerHTML=`<details id="crewTools"><summary>Tripulación y gestos</summary>
    <div class="gestures"><button type="button" data-pose="saludo">Saludar</button><button type="button" data-pose="abrazo">Abrazo</button><button type="button" data-pose="baile">Bailar</button></div>
    <label for="paintBoat">Color de mi bote</label><select id="paintBoat"></select>
    <p id="boatHint">En el Lago o Puerto, sube a tu bote para que tus amigos de la misma isla puedan sumarse.</p></details>
    <details id="barter"><summary>Regalos e intercambios</summary>
    <div id="exchange"><label>Para<select id="recipient"></select></label>
    <label>Entrego<select id="giveItem"></select></label>
    <label>A cambio de<select id="askItem"></select></label>
    <button type="button" id="sendOffer">Enviar propuesta</button>
    <p>El intercambio se confirma cuando tu amigo acepta. Mantén esta ventana abierta.</p></div>
    <p id="dealText" role="status"></p><div class="roomBar"><button type="button" id="yesDeal" hidden>Aceptar</button>
    <button type="button" id="noDeal" hidden>Cancelar</button></div></details>
    <details id="events"><summary>Agenda del archipiélago</summary><p id="eventInfo"></p><p id="fairInfo"></p></details>`;
  let next=0,grounds='',pending='',deal,deadline,standTime=0,offerTime=0;
  const paint=$('paintBoat');
  ['Coral','Turquesa','Girasol','Lavanda','Verde bosque','Azul marino'].forEach((s,i)=>paint.add(new Option(s,i)));
  paint.onchange=()=>w.paint(+paint.value);
  root.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>{
    if(w.gesture(b.dataset.pose))dialog.close();
    else $('boatHint').textContent='Baja a tierra y termina tu actividad para hacer el gesto.';
  });
  const opts=(el,items)=>{
    const value=el.value;
    el.replaceChildren(...items.map(([n,v])=>new Option(n,v)));
    if(items.some(([,v])=>v===value))el.value=value;
  };
  function update(){
    root.hidden=!playing()||!ready();
    if(root.hidden)return;
    paint.value=w.paint();
    const players=[...peers].map(([id,p])=>[p.data[6],id]);
    opts($('recipient'),players);
    opts($('giveItem'),w.inventory().map(t=>[w.describe(t),JSON.stringify(t)]));
    opts($('askItem'),[['Nada · Es un regalo','null'],...w.catalog().map(t=>[w.describe(t,true),JSON.stringify(t)])]);
    $('sendOffer').disabled=!players.length||!$('giveItem').value;
    $('eventInfo').textContent=w.agenda(now());
  }
  const note=text=>{$('dealText').textContent=text};
  function drawDeal(text){
    clearTimeout(deadline);
    $('barter').open=true;
    $('exchange').hidden=!!deal;
    $('yesDeal').hidden=!deal?.incoming;
    $('noDeal').hidden=!deal;
    note(text);
    if(deal)deadline=setTimeout(()=>reject('La propuesta caducó.'),Math.max(0,deal.until-now()));
  }
  function reject(reason){
    if(!deal)return;
    post({type:deal.incoming?'decline':'cancel',to:deal.id,key:deal.key});
    deal=null;drawDeal(reason);
  }
  dialog.addEventListener('close',()=>{if(!deal?.incoming)reject('Propuesta cancelada.')});
  $('sendOffer').onclick=()=>{
    if(deal||now()-offerTime<1600)return;
    const give=JSON.parse($('giveItem').value),ask=JSON.parse($('askItem').value);
    if(!w.owned(give))return note('Ya no tienes ese objeto.');
    offerTime=now();
    post({type:'offer',to:$('recipient').value,give,ask});
    note('Enviando…');
  };
  $('noDeal').onclick=()=>reject('Propuesta cancelada.');
  $('yesDeal').onclick=()=>{
    if(!deal?.incoming || now()>=deal.until)return reject('Propuesta caducada.');
    const payment=deal.ask?w.owned(deal.ask,true):null;
    if(deal.ask&&!payment)return note('No tienes lo que te piden.');
    deal.payment=payment;
    deal.approved=true;
    $('yesDeal').disabled=true;
    post({type:'accept',to:deal.id,key:deal.key,payment});
  };
  function signal(m){
    const p=peers.get(m.id);
    if(m.type==='offered'){
      if(!dialog.open||deal)return post({type:'cancel',key:m.offer.key});
      deal={...m.offer,id:m.offer.to};
      drawDeal('Esperando respuesta por '+w.describe(deal.give)+'…');
    }else if(m.type==='offer'){
      if(!p||deal||!w.valid(m.offer.give)||(m.offer.ask&&!w.valid(m.offer.ask,true)))
        return post({type:'decline',to:m.id,key:m.offer.key});
      deal={...m.offer,id:m.id,incoming:true};
      const payment=deal.ask&&w.owned(deal.ask,true);
      $('yesDeal').disabled=!!deal.ask&&!payment;
      drawDeal(m.name+' te ofrece '+w.describe(deal.give)+(deal.ask?' por '+(payment?w.describe(payment):w.describe(deal.ask,true)+' (no disponible)'):' de regalo')+'.');
      toast(m.name+' te hizo una propuesta. Abre Amigos.',5);
    }else if(m.type==='settle' && deal?.key===m.key){
      const d=deal;
      deal=null;
      const ok=m.accepted && (!d.incoming||d.approved) && w.transfer(d.incoming?d.payment:d.give,d.incoming?d.give:m.payment);
      const text=ok?'Entrega completada.':'Propuesta cancelada.';
      drawDeal(text);toast(text);update();
    }else if(m.type==='grounds' && p){
      p.garden=m.garden;
      gardens();
      w.updateVisit(m.id,m.home);
    }else if(m.type==='feed')w.feed();
    else if(m.type==='fireworks')w.fireworks(m.now);
    else if(m.type==='stand' && p)p.stand={...m,at:now()};
    else if(m.type==='passage'){
      const id=pending;pending='';
      if(!m.pass||m.pass.id!==id||!canOpen()||!w.embark(m.pass,peers.get(id)?.vessel))
        toast('El bote ya no está disponible.');
    }
  }
  function gardens(){w.syncGardens([...peers].map(([id,p])=>({id,garden:p.garden||[]})))}
  function seat(id,p,li){
    if(!p.vessel||!w.canJoin(p.data[0]))return;
    const b=document.createElement('button');
    b.type='button';b.className='joinBoat';b.textContent='Subir al bote';
    b.onclick=()=>{dialog.addEventListener('close',()=>{pending=id;post({type:'passage',to:id})},{once:true});dialog.close()};
    li.append(b);
  }
  function tick(){
    const t=now();
    if(t>=next){
      next=t+1000;
      const packet=JSON.stringify({type:'grounds',garden:w.myGarden(),home:w.myHome()});
      if(packet!==grounds){post(JSON.parse(packet));grounds=packet}
      if(dialog.open){
        $('eventInfo').textContent=w.agenda(t);
        $('fairInfo').textContent=[...peers.values()].filter(p=>p.stand&&t-p.stand.at<1200)
          .map(p=>p.data[6]+' · '+w.boothNames[p.stand.k]+' · '+p.stand.values[0]+' pts').join(' / ');
      }
    }
    if(t>standTime){
      standTime=t+200;
      const stand=w.stand();
      if(stand)post({type:'stand',...stand});
    }
    w.observe([...peers.values()].filter(p=>p.stand&&t-p.stand.at<700).map(p=>p.stand));
  }
  function gone(id){
    if(deal?.id===id)reject('Tu amigo salió.');
    gardens();
    if(w.pilot()===id)w.disembark();
  }
  function clear(){
    clearTimeout(deadline);deal=null;drawDeal('');$('barter').open=false;
    w.disembark();w.syncGardens([]);w.observe([]);pending=grounds='';
  }
  return {signal,update,tick,gone,clear,seat,dirty:()=>{grounds='';next=now()+850}};
}
