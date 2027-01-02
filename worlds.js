// La partida activa conserva el formato v1. Solo se archivan las parcelas inactivas.
globalThis.lagoWorlds=(()=>{
  const defaults=()=>({home:0,lot:null,mu:null,gar:[],wall:'crema',floor:'roble',deco:{},
    wings:{},wideHome:false,yard:'',irrigation:false,aq:[],tanks:{}});
  const fields=Object.keys(defaults());
  const valid=code=>typeof code==='string'&&/^[a-f0-9]{24}$/.test(code);
  const hashId=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id);
  function compatible(s){
    const w=s?.worlds37;
    if(w===undefined)return true;
    if(!w||!(w.active==='solo'||hashId(w.active))||!Array.isArray(w.rooms)||
      !w.plots||typeof w.plots!=='object'||Array.isArray(w.plots))return false;
    if(!w.rooms.every(r=>r&&hashId(r.id)&&typeof r.nick==='string'&&typeof r.name==='string'&&
      (r.code===undefined||valid(r.code))))return false;
    const furniture=items=>Array.isArray(items)&&items.every(o=>typeof o?.k==='string');
    return Object.entries(w.plots).every(([id,p])=>(id==='solo'||hashId(id))&&id!==w.active&&
      p&&Array.isArray(p.gar)&&(!p.home||p.lot&&furniture(p.mu))&&
      Object.values(p.wings||{}).every(room=>furniture(room?.mu)));
  }
  async function key(code){
    if(!valid(code))throw Error('Código de sala inválido');
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lago/parcela/v1/'+code));
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  }
  // Un mueble se puede usar en cada mundo. En la casa activa solo se puede
  // colocar tantas veces como unidades se hayan conseguido en la partida.
  function count(h,paid){
    const units=new Map();
    for(const room of [h,...Object.values(h.wings||{})]){
      for(const o of room.mu||[])if(paid(o.k))units.set(o.k,(units.get(o.k)||0)+1);
    }
    return units;
  }
  function switchTo(s,id,paid,info){
    const w=s.worlds37??={active:'solo',rooms:[],plots:{}};
    if(id!=='solo'){
      if(!hashId(id)||!valid(info?.code))throw Error('Mundo inválido');
      const prior=w.rooms.find(r=>r.id===id);
      w.rooms=[{...prior,id,code:info.code,nick:info.nick,name:prior?.name||''},...w.rooms.filter(r=>r.id!==id)];
    }
    if(w.active===id)return false;
    const old=Object.fromEntries(fields.map(k=>[k,s[k]]));
    old.bridge=s.farero?.bridge||0;
    // La casa anterior a v37 conserva una copia independiente en su primera sala.
    const legacy=id!=='solo'&&w.legacy&&(!w.legacyCode||w.legacyCode===info?.code);
    const original=w.active==='solo'?old:w.plots.solo;
    const target=w.plots[id]||(legacy?JSON.parse(JSON.stringify(original)):defaults());
    if(legacy){delete w.legacy;delete w.legacyCode;target.bridge=0}
    const inventory={...s.inv};
    for(const [k,n] of count(old,paid))inventory[k]=(inventory[k]||0)+n;
    for(const [k,n] of count(target,paid))inventory[k]=Math.max(0,(inventory[k]||0)-n);
    w.plots[w.active]=old;
    delete w.plots[id];
    for(const k of fields)s[k]=target[k];
    if(s.farero||target.bridge)(s.farero??={done:{},kit:{}}).bridge=target.bridge||0;
    s.inv=inventory;w.active=id;
    return true;
  }
  function boot(s,last,paid){
    if(!s.worlds37){
      s.worlds37={active:'solo',rooms:[],plots:{}};
      if(s.home)Object.assign(s.worlds37,{legacy:true,legacyCode:last?.code});
      return;
    }
    switchTo(s,'solo',paid);
  }
  // Un archivo de progreso no debe revelar accesos a salas privadas.
  function portable(s){
    const w=s.worlds37;
    if(!w)return s;
    const {legacyCode,...safe}=w;
    return {...s,worlds37:{...safe,rooms:w.rooms.map(({code,...r})=>r)}};
  }
  // Las unidades colocadas en otra parcela se pueden decorar de nuevo,
  // pero no vender ni regalar hasta recogerlas allí.
  function transferable(s,k){
    const free=s.inv[k]||0,plots=Object.values(s.worlds37?.plots||{});
    if(!free||!plots.length)return free;
    const placed=h=>count(h,id=>id===k).get(k)||0;
    let reserved=0;
    for(const home of plots)reserved=Math.max(reserved,placed(home));
    return Math.min(free,Math.max(0,free+placed(s)-reserved));
  }
  return {key,boot,switchTo,portable,valid,compatible,transferable};
})();
