// Rueda de gestos y atajos. Cada sector es también un control de teclado.
function makeActionWheel({available,canPose,netLabel,perform,reset}){
  const $=id=>document.getElementById(id);
  const trigger=$('bWheel'), modal=document.createElement('dialog');
  modal.id='actionWheel';
  modal.setAttribute('aria-label','Gestos y accesos rápidos');
  modal.innerHTML='<svg viewBox="-240 -240 480 480" role="group" aria-label="Acciones"></svg><button type="button"><strong>Acciones</strong><small>Volver</small></button>';
  document.body.append(modal);
  const svg=modal.firstChild, center=modal.lastChild;
  const rings=[
    [['saludo','Saludar','M5 12V6a1.5 1.5 0 0 1 3 0v5-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v8l2-3q3-2 3 1l-4 8q-6 6-12-1l-4-6q0-3 3-1Z'],
    ['abrazo','Abrazo','M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z M4 13l6 1m10-1-6 1'],
    ['baile','Bailar','M9 17V5l11-3v13M9 8l11-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'],
    ['aplauso','Aplaudir','M2 11l3 3-1-8q1-2 2 0l4 9 2-4q2-1 2 1l-1 7-5 3-6-8Zm8-6 4 3 1-4 5 7 1 6-4 2M8 2l1 1m10 1 1-2m1 5h2'],
    ['fiesta','Celebrar','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'],
    ['gracias','Gracias','M3 20h18M6 17l3-9 7 3m-7-3 3 7 5 2m4-10a3 3 0 1 1-6 0 3 3 0 1 1 6 0']],
    [['bMap','Mapa','#i-map'],['bFriends','Amigos','#i-friends'],['bFoto','Foto','#i-photo'],
     ['center','Centrar','M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
     ['bEq','Equipo','#i-pack'],['bAlbum','Álbum','#i-book'],['bRopa','Personaje','#i-cap'],['bHelp','Ayuda','#i-help']]
  ];
  const point=(r,a)=>[Math.sin(a)*r,-Math.cos(a)*r];
  const arc=(r,R,a,h)=>'M'+point(R,a-h)+'A'+[R,R,0,0,1, ...point(R,a+h)]+'L'+point(r,a+h)+'A'+[r,r,0,0,0,...point(r,a-h)]+'Z';
  svg.innerHTML=rings.map((list,j)=>list.map(([key,label,icon],i)=>{
    const a=i*2*Math.PI/list.length,[x,y]=point(j?194:108,a);
    const shape=icon.startsWith('#')?'<use href="'+icon+'" width="24" height="24"/>':'<path d="'+icon+'"/>';
    return '<g data-do="'+key+'" role="button" aria-label="'+label+'" tabindex="0" class="ring'+j+'"><path class="sector" d="'+arc(j?151:68,j?235:147,a,Math.PI/list.length-.009)+'"/><g transform="translate('+x+' '+y+')"><g class="sign" transform="translate(-14 -22) scale(1.16)">'+shape+'</g><text y="23">'+label+'</text></g></g>';
  }).join('')).join('');
  const items=[...svg.children];
  const first=items[0],hand=first.querySelector('.sign').innerHTML;
  let selected;
  function mark(node){
    if(selected===node)return;
    selected?.classList.remove('chosen');
    selected=node;
    selected?.classList.add('chosen');
    center.firstChild.textContent=node?.getAttribute('aria-label')||'Acciones';
    center.lastChild.textContent=node?.getAttribute('aria-disabled')==='true'?'Solo a pie':'Volver';
  }
  function choose(node){
    if(!node || node.getAttribute('aria-disabled')==='true')return;
    modal.close();
    reset();
    perform(node.dataset.do,node.classList.contains('ring0'));
  }
  function show(){
    if(!available() || modal.open)return;
    reset();
    mark(null);
    const net=netLabel();
    first.dataset.do=net?'net':'saludo';
    first.querySelector('.sign').innerHTML=net?'<path d="M1 4h22L16 20H8ZM6 4l6 16 6-16M4 10h16M6 15h12"/>':hand;
    first.querySelector('text').textContent=net||'Saludar';
    first.setAttribute('aria-label',net||'Saludar');
    for(const node of items)node.setAttribute('aria-disabled',String(node.dataset.do!=='net'&&node.classList.contains('ring0')&&!canPose()));
    modal.showModal();
    center.focus();
  }
  trigger.onclick=show;
  center.onclick=()=>modal.close();
  modal.addEventListener('close',()=>{reset();mark(null)});
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  svg.addEventListener('focusin',e=>mark(e.target.closest('[data-do]')));
  svg.addEventListener('pointermove',e=>mark(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-do]')));
  // La rueda se cierra en pointerup. Evita que el clic táctil posterior
  // active también una isla del mapa recién abierto bajo el dedo.
  svg.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  svg.addEventListener('pointerdown',e=>{
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    mark(e.target.closest('[data-do]'));
  });
  svg.addEventListener('pointerup',e=>{
    if(svg.hasPointerCapture(e.pointerId))choose(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-do]'));
  });
  svg.addEventListener('click',e=>{if(e.detail===0)choose(e.target.closest('[data-do]'))});
  modal.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape')return;
    const node=e.target.closest('[data-do]');
    if(e.key.toLowerCase()==='g'){modal.close();return}
    if(node && ['Enter',' '].includes(e.key)){e.preventDefault();choose(node)}
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      const i=items.indexOf(node);
      items[(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus();
    }
  };
  return show;
}

// Equipo de pesca. La selección se confirma antes de cambiar la partida.
function makeFishingWheel({available,reset,items,equip}){
  const modal=document.createElement('dialog');
  modal.id='fishWheel';
  modal.setAttribute('aria-label','Equipo de pesca');
  modal.innerHTML='<section><nav></nav><div class="fishRing"></div><article aria-live="polite"><strong></strong><p></p><button></button></article></section>';
  document.body.append(modal);
  const el=s=>modal.querySelector(s),ring=el('.fishRing'),apply=el('article button');
  let tab=0,pick,rows;
  ['Cañas','Anzuelos','Carnada'].forEach((name,i)=>{
    const b=document.createElement('button');
    b.textContent=name;b.onclick=()=>draw(i);el('nav').append(b);
  });
  function preview(i){
    pick=i;
    const q=rows[i];
    ring.querySelectorAll('[data-slot]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    el('strong').textContent=q.name;
    el('p').textContent=q.detail;
    apply.disabled=!q.ok||q.on;
    apply.textContent=!q.ok?q.lock:q.on?'En uso':'Equipar';
  }
  function draw(i){
    tab=i;rows=items(i);
    [...el('nav').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    ring.innerHTML='<button class="hub" aria-label="Cerrar equipo">×<small>Volver</small></button>';
    el('.hub').onclick=()=>modal.close();
    rows.forEach((q,j)=>{
      const a=2*Math.PI*j/rows.length,b=document.createElement('button');
      b.dataset.slot=j;
      b.style.left=(50+37*Math.sin(a))+'%';
      b.style.top=(50-37*Math.cos(a))+'%';
      b.setAttribute('aria-label',q.name+(q.on?', en uso':''));
      b.innerHTML=q.icon+'<small>'+(q.on&&q.ok?'✓ ':'')+q.short+'</small>';
      b.onclick=()=>preview(j);
      ring.append(b);
    });
    preview(Math.max(0,rows.findIndex(q=>q.on&&q.ok)));
  }
  apply.onclick=()=>{
    const q=items(tab)[pick];
    if(!available()){modal.close();return}
    if(!q.ok)return draw(tab);
    equip(tab,q);modal.close();
  };
  modal.onkeydown=e=>{
    e.stopPropagation();
    if(e.key.toLowerCase()==='r'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)modal.close();
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      preview((pick+rows.length+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))%rows.length);
      ring.children[pick+1].focus();
    }
  };
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  modal.onclose=reset;
  return document.getElementById('bFishWheel').onclick=()=>{
    if(!available()||document.querySelector('dialog[open]'))return;
    reset();draw(0);modal.showModal();el('.hub').focus();
  };
}
