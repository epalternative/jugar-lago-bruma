// El inventario de prendas es personal. La elección de conjunto se guarda por destino.
globalThis.islandStyle=(()=>{
  const names={lago:'Lago Bruma',hielo:'Nevada',puerto:'Puerto Marea',mar:'Mar Abierto',pirata:'Isla Pirata',feria:'Isla Feria',ecos:'Isla de los Ecos'};
  const patterns={
    lago:['junco','Chaleco del junco','#378175','#faac52','Escamas de río',2,1],
    hielo:['ventisca','Parka de ventisca','#245179','#f5cc76','Escamas de hielo',2,2],
    puerto:['brisa','Camiseta de brisa','#1596a1','#fff2be','Nácar costero',3,0],
    mar:['oceano','Chaqueta de alta mar','#294773','#fe9350','Escamas oceánicas',3,0],
    pirata:['corsario','Casaca corsaria','#923f45','#fbcc72','Escamas de bahía',3,0],
    feria:['verbena','Chaqueta de verbena','#963a74','#ffd964','Escamas tornasol',3,0],
    ecos:['resonancia','Capa de resonancia','#504c97','#96ebe0','Cristal del Lago',2,1]
  };
  const destinations=['lago','hielo','puerto','mar','pirata','feria'];
  const defaults={
    hielo:['blanco','aurora','lanar','lanaa','invierno','azul','blanca','coral',3,0],
    puerto:['arrecife','marino','pajan','paja','paja','jean','nada','nada',2,1],
    mar:['marino','fosa','capitan','gorrar','paja','azul','coral','coral',1,1],
    pirata:['negro','eclipse','tricornio','gorrar','nada','azul','coral','coral',0,0],
    feria:['rosado','desfile','chistera','pajan','paja','jean','menta','nada',1,2],
    ecos:['lila','eclipse','corona','gorrav','nada','azul','morada','coral',2,2]
  };
  function install(ropa){
    ropa.hat.o.invierno={n:'Gorro de viaje',k:'lana',c:'#236874',c2:'#e2f7ea'};
    for(const [world,[id,n,c,c2]] of Object.entries(patterns))
      ropa.coat.o[id]={n,c,c2,g:c2,$:1,pattern:world}
  }
  function remember(s){
    if(!s.wearing51)return;
    (s.looks51??={})[s.wearing51]={fit:{...s.fit},boot:s.boot||0,pack:s.pack||0}
  }
  function wear(s,key){
    if(!Object.hasOwn(names,key))return;
    if(!s.wearing51){s.wearing51='lago';remember(s)}
    if(key===s.wearing51)return;
    remember(s);
    let set=s.looks51[key];
    if(!set){
      const [c,b,h,j,k,p,a,d,boot,pack]=defaults[key]||[];
      const owned=(slot,ids,fallback)=>ids.find(id=>s.own[slot+id])||fallback;
      set={fit:{coat:owned('coat',[patterns[key][0],b,c],key==='puerto'?'crema':'amarillo'),
        hat:owned('hat',[j,h],k||'paja'),pant:p||'azul',scarf:owned('scarf',[a],d||'coral')},boot:boot||0,pack:pack||0}
    }
    s.wearing51=key;s.fit={...set.fit};s.boot=set.boot;s.pack=set.pack;
    remember(s)
  }
  function collect(s,f){
    const key=destinations[f.w||0];if(!key)return '';
    const bag=s.fibres51??={},q=patterns[key];
    if(s.own['coat'+q[0]]||(bag[key]||0)>=q[5])return '';
    bag[key]=(bag[key]||0)+1;
    return q[4]+' · '+bag[key]+'/'+q[5]+' para '+q[1]
  }
  function recipe(s,key,amount,change){
    const [id,n,c,c2,material,count,wool]=patterns[key];
    const have=key==='ecos'?amount('cristal'):s.fibres51?.[key]||0;
    const owned=!!s.own['coat'+id],ready=have>=count&&amount('lana')>=wool;
    if(change){
      if(!ready||owned||key!==s.wearing51)return false;
      if(wool)change('lana',-wool);
      if(key==='ecos')change('cristal',-count);else s.fibres51[key]-=count;
      s.own['coat'+id]=1;s.fit.coat=id;remember(s);return true
    }
    const hint=key==='ecos'?'Busca cristales en la mina del Lago.':'Cada captura de aquí aporta material. Conservas el pez.';
    return '<div class="slot"><p><span><b>'+n+'</b><br>'+(owned?'En tu armario':material+' '+have+'/'+count+(wool?' · Lana '+amount('lana')+'/'+wool:''))+'</span>'+
      (owned?'<button data-w="coat:'+id+'">'+(s.fit.coat===id?'Puesto':'Vestir')+'</button>':'<button data-sew="'+key+'" '+(ready?'':'disabled')+'>Confeccionar</button>')+
      '</p>'+(owned?'':'<small>'+hint+(wool?' La lana se obtiene de las ovejas del Lago.':'')+'</small>')+'</div>'
  }
  const notes={
    puerto:['Habla con Tila en el puesto azul. Meche conoce el camino bajo el agua.','Busca al Marlín azul de día desde un bote en mar abierto.','Desde el muelle entra al agua. Mantén Bucear para bajar y suelta para recuperar aire.','Los barcos compran capturas. Mira sus horarios antes de salir.'],
    mar:['La Brava es tu base. Usa el timón para explorar.','En plena tormenta puedes encontrar al Calamar colosal.','Busca los cristales de las islas para encender el faro.','Usa las nasas y busca los bancos de peces.'],
    pirata:['Invita a otra persona a un duelo de espada.','Busca la Sierpe en las aguas de la isla.','Reúne los cuatro fragmentos del mapa para desenterrar el tesoro.','Explora la bahía y prueba la tirolina y los cañones.'],
    feria:['Invita a una amistad a los carros chocones.','Pesca en el muelle de la feria.','Recorre la rueda y la montaña rusa.','Juega en los puestos y canjea boletos por premios.'],
    ecos:['Reúnete con otra persona de la sala para empezar la campaña.','Alternen los relevos en el bosque y sigan las señales de la cueva.','Tras el umbral vienen el bosque, la cueva, la vagoneta y el guardián.','La sala recuerda el capítulo para que puedan continuar juntos.']
  };
  function pages(key,station){
    const i=['neighbors','events','routes','work'].indexOf(station);
    return [{html:'<h3>'+names[key]+'</h3><p>'+notes[key][i]+'</p>'}]
  }
  return {names,patterns,install,remember,wear,collect,recipe,pages}
})();
