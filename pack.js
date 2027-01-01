// Panel local. Las capturas se identifican por objeto, no solo por especie y talla.
function makePack({root, state, byId, price, art, rarity, kept, save, journeys}) {
  const fold = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  let entries, reserved, page, selected, limit;
  const get = selector => root.querySelector(selector);
  const count = () => state().bag.length;
  function mount(equipment) {
    const s = state();
    page = 'gear';
    selected = null;
    entries = s.bag.map((q,i) => ({q,i,f:byId(q.id),value:price(q)}));
    reserved = kept();
    return `<section class="pack">
      <nav aria-label="Secciones de la mochila">
        <button data-pack="gear" aria-pressed="true">Equipo</button>
        <button data-pack="fish" aria-pressed="false">Cesta · ${count()}</button>
        <button data-pack="trips" aria-pressed="false">Viajes</button>
      </nav>
      <div data-pocket="gear">${equipment}</div>
      <div data-pocket="fish" hidden>
        <div class="packTools">
          <input type="search" aria-label="Buscar especie" placeholder="Buscar especie" maxlength="60">
          <select aria-label="Ordenar peces"><option value="recent">Recientes</option><option value="size">Tamaño</option>
            <option value="price">Valor</option><option value="rare">Rareza</option></select>
          <button data-stars aria-pressed="false" aria-label="Solo favoritos">★</button>
        </div>
        <div class="packInfo" aria-live="polite"></div>
        <div class="packBody"><div class="packGrid"></div><aside></aside></div>
        <p>Los favoritos se quedan contigo al vender, entregar encargos o intercambiar. Para regalar un pez disponible, abre Amigos.</p>
      </div>
      <div data-pocket="trips" hidden></div>
    </section>`;
  }
  function detail() {
    const aside = get('.pack aside');
    aside.hidden = !selected;
    if(!selected) {aside.replaceChildren();return;}
    const {f,q,value}=selected;
    aside.innerHTML = `<div class="packArt">${art({...f,id:'detail'},1)}</div>
      <div><small>${rarity[f.r]}${reserved.has(q)?' · Para encargo':''}</small>
      <h3>${f.n}</h3><b>${q.cm} cm · ${value} monedas</b>
      <p>${f.d || ''}</p>
      <button data-favorite aria-pressed="${!!q.star}">${q.star?'★ Quitar de favoritos':'☆ Guardar favorito'}</button></div>`;
  }
  function draw() {
    const term = fold(get('.pack input').value.trim());
    const stars = get('[data-stars]').getAttribute('aria-pressed')==='true';
    const sort = get('.pack select').value;
    const rows = entries.filter(({q,f})=>(!stars||q.star) && fold(f.n).includes(term));
    const key = {size:e=>e.q.cm,price:e=>e.value,rare:e=>e.f.r,recent:e=>e.i}[sort];
    rows.sort((a,b)=>key(b)-key(a)||b.i-a.i);
    const shown = rows.slice(0, limit);
    if(!shown.includes(selected)) selected=shown[0];
    get('.packInfo').textContent = rows.length ?
      `${rows.length} de ${entries.length} · ${rows.reduce((sum,e)=>sum+e.value,0)} monedas en capturas` :
      entries.length?'Ninguna captura coincide con el filtro.':'Tu cesta está vacía. Lanza la caña desde el muelle.';
    get('.packGrid').innerHTML = shown.map(e=>{
      const {i,f,q}=e;
      return `<button class="rar${f.r}" data-catch="${i}" aria-pressed="${e===selected}">
        ${art({...f,id:'pack'+i},1)}<b>${f.n}</b><small>${q.cm} cm${q.star?' ★':''}</small></button>`;
    }).join('')+(rows.length>limit?'<button data-more>Ver más</button>':'');
    detail();
  }
  root.addEventListener('input',e=>{
    if(e.target.matches('.pack input,.pack select')) {limit=24;selected=null;draw();}
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('.pack button');
    if(!b) return;
    const d=b.dataset;
    if(d.pack) {
      page=d.pack;
      root.querySelectorAll('[data-pocket]').forEach(p=>p.hidden=p.dataset.pocket!==page);
      root.querySelectorAll('[data-pack]').forEach(p=>p.setAttribute('aria-pressed',p===b));
      if(page==='trips') get('[data-pocket="trips"]').innerHTML=journeys();
      if(page==='fish'){limit=24;draw();}
    } else if('stars' in d) {
      b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
      limit=24;draw();
    } else if('catch' in d) {
      get('[data-catch][aria-pressed=true]')?.setAttribute('aria-pressed','false');
      selected=entries[+d.catch];
      b.setAttribute('aria-pressed','true');
      detail();
      const card=get('.pack aside');
      if(card.getBoundingClientRect().top < root.getBoundingClientRect().top+55)
        card.scrollIntoView({block:'start',behavior:'instant'});
    } else if('favorite' in d && selected && state().bag.includes(selected.q)) {
      if(selected.q.star) delete selected.q.star;
      else selected.q.star=true;
      reserved=kept();
      save();draw();
      (get('[data-favorite]')||get('[data-stars]')).focus({preventScroll:true});
    } else if('more' in d) {
      const first=limit;
      limit+=24;draw();
      root.querySelectorAll('[data-catch]')[first]?.focus();
    }
  });
  return mount;
}
