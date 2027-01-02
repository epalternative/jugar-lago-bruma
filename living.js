// Medidas del editor en metros. El servidor aplica la misma huella al refugio.
globalThis.lagoLiving=(()=>{
  const furniture={
    banco:{n:'Banco de jardín',$:55,w:1.9,d:.8,h:1},
    escritorio:{n:'Escritorio de viaje',$:95,w:1.8,d:.9,h:1.35},
    caballete:{n:'Caballete de paisaje',$:80,w:1.1,d:.8,h:1.95},
    helechos:{n:'Jardinera de helechos',$:65,w:1.6,d:.74,h:1.15},
    litera:{n:'Litera marinera',$:185,w:1.6,d:2.7,h:2.3},
    rascador:{n:'Torre de mascotas',$:75,w:1.2,d:1.1,h:1.7},
    merienda:{n:'Mesa de té',$:85,w:1.32,d:1,h:.9},
    globo:{n:'Globo terráqueo',$:90,w:.9,d:.9,h:1.49}
  };
  const sizes={cama:[2.1,3],mesita:[.7,.6],sillon:[2.2,1],butaca:[1.1,1],mesa:[1.7,1.7],silla:[.65,.65],
    libros:[1.9,.5],comoda:[1.6,.6],cocina:[2.6,.8],chimenea:[2.2,.95],lampara:[.65,.65],barril:[.8,.8],
    cofre:[1.1,.7],planta:[.8,.8],cactus:[.6,.6],camita:[1.2,1.2],alfombra:[4.6,3.6],alfombra2:[2.6,1.8]};
  for(const [k,d] of Object.entries(furniture))sizes[k]=[d.w,d.d];
  const wings={
    dormitorio:{name:'Dormitorio',cost:350,wall:'lila',floor:'claro',items:[['litera',-4,-2],['mesita',-2.6,-2.4],['camita',3,-2]]},
    estudio:{name:'Estudio',cost:420,wall:'celeste',floor:'nogal',items:[['escritorio',0,-3],['caballete',3,-2],['silla',0,-1.8],['globo',-3,-2]]},
    invernadero:{name:'Invernadero',cost:460,wall:'menta',floor:'roble',items:[['helechos',-3,-3],['helechos',3,-3],['banco',0,-2],['planta',4,1]]}
  };
  return {furniture,sizes,wings};
})();
