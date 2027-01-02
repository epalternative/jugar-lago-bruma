// Derechos de viaje personales. Nunca se calculan de nuevo a partir de las
// banderas de bienvenida tras la migración: las visitas también las activan.
globalThis.lagoRoutes=(()=>{
  const order=[0,1,2,6,7,8,9];
  const names=['Lago Bruma','Isla Nevada','Puerto Marea','','','','Mar Abierto','Isla Pirata','Isla Feria','Isla de los Ecos'];
  const next=k=>order[order.indexOf(k)+1];
  function init(s,legacy=false){
    if(s.routes39?.open&&typeof s.routes39.open==='object'&&!Array.isArray(s.routes39.open)){
      s.routes39.trial=s.routes39.trial===true;
      return s.routes39;
    }
    const open={};
    if(legacy){
      const areas=['lago','hielo','puerto','casa','','','mar','pirata','feria','ecos'];
      const visited=[true,s.aug||s.tes?.campana||s.tes?.guante||s.tes?.prisma,
        s.pto||s.tes?.ancla||s.tes?.reloj||s.tes?.concha,s.marv||s.marh||s.faro,
        s.pirh||s.pirX,s.ferh||Object.keys(s.fpas||{}).length];
      for(const f of globalThis.lagoSpecies||[])if(s.album?.[f.id]&&f.w)visited[f.w]=true;
      for(const k of order.slice(1))if(visited[order.indexOf(k)]||s.lot?.a===areas[k]||
        Object.values(s.worlds37?.plots||{}).some(h=>h.lot?.a===areas[k]))open[k]=true;
    }
    return s.routes39={trial:legacy,open};
  }
  function owns(s,k){
    return k===0||!!(k===1&&s.farero?.done?.pass)||init(s).open[k]===true;
  }
  function hint(s,k){
    switch(k){
      case 1:return 'En el Lago, sigue las cartas del farero desde la cabaña guía y traza la ruta en el Paso de la Aurora.';
      case 2:return !s.aug?'En Nevada, busca a Nilo en la cabaña.':!s.tes.campana?
        'Recoge la campana junto al barco atrapado, del lado opuesto a la cabaña.':
        'Vuelve al lugar de la campana, junto al barco atrapado, para reparar el bote.';
      case 6:return !s.pto?'Habla con Tila en el puesto azul de Puerto Marea.':!s.tes.ancla?
        'Busca el ancla pequeña entre los contenedores del muelle de Puerto Marea.':
        'Vuelve al puesto azul de Tila y prepara La Brava con el ancla.';
      case 7:return 'En Mar Abierto, reúne los tres cristales y enciende el faro para ver el rumbo pirata.';
      case 8:return 'En Isla Pirata, junta los cuatro pedazos del mapa y desentierra la invitación en la equis roja.';
      case 9:return 'Consigue tres sellos distintos en la Feria para revelar el eco. Llevas '+Math.min(3,Object.keys(s.fpas).length)+' de 3.';
    }
  }
  function clue(s,destination){
    let k=destination;
    while(k&&!owns(s,order[order.indexOf(k)-1]))k=order[order.indexOf(k)-1];
    return hint(s,k);
  }
  function advance(s,k,act=false){
    const target=next(k);
    if(!target||!owns(s,k)||owns(s,target))return;
    const done=k===1?act&&s.aug&&s.tes.campana:k===2?act&&s.pto&&s.tes.ancla:
      k===6?s.faro:k===7?s.pirX:k===8&&Object.keys(s.fpas).length>=3;
    if(!done)return;
    init(s).open[target]=true;
    return target;
  }
  function access(s,k,island,players,host){
    if(owns(s,k))return 'own';
    if(players.some(p=>p.guide&&p.area===island&&p.act!==5&&(!host||host===p.id)))return 'guest';
    return init(s).trial?'trial':'closed';
  }
  return {init,owns,next,advance,hint,clue,access,names,order};
})();
