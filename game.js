{
  const $ = (id) => document.getElementById(id),
    T = window.THREE;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, t) => a + (b - a) * t;
  const sm = (t) => {
      t = clamp(t);
      return t * t * (3 - 2 * t);
    },
    TAU = Math.PI * 2,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const adiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  /* ───────── Datos del juego ───────── */
  const BAITS = {
    lombriz: { n: 'Lombriz', m: 'lombriz', cost: 4, boost: 1, speed: 1 },
    camaron: { n: 'Camarón', m: 'camarón', cost: 12, boost: 1.2, speed: 1.2 },
    senuelo: { n: 'Señuelo brillante', m: 'señuelo brillante', cost: 35, boost: 1.5, speed: 1.35 },
    almeja: { n: 'Almeja', m: 'almeja', cost: 16, boost: 1.3, speed: 1.15 },
    maiz: { n: 'Maíz', m: 'maíz', cost: 0, boost: 1.25, speed: 1.2 },
  };
  const MFAV = { sabalo: 1, mojarra: 1, carpa: 1, koi: 1, bagre: 1 },
    favB = (id, b) => FAV[id] === b || (b === 'maiz' && !!MFAV[id]);
  // v: rapidez con que pican · big: preferencia por peces grandes · hk: tensión · sl: segundos de línea floja
  const HOOKS = {
    normal: {
      n: 'Anzuelo sencillo',
      m: 'anzuelo sencillo',
      cost: 0,
      v: 1,
      big: 0,
      hk: 1,
      sl: 1.5,
      d: 'Equilibrado. Sirve para todo.',
    },
    chico: {
      n: 'Anzuelo pequeño',
      m: 'anzuelo pequeño',
      cost: 45,
      v: 1.6,
      big: -1,
      hk: 1,
      sl: 1.5,
      d: 'Pican mucho más seguido, pero sobre todo peces chicos.',
    },
    grande: {
      n: 'Anzuelo grande',
      m: 'anzuelo grande',
      cost: 120,
      v: 0.7,
      big: 1,
      hk: 1,
      sl: 1.5,
      d: 'Pican menos veces, pero más grandes.',
    },
    triple: {
      n: 'Anzuelo triple',
      m: 'anzuelo triple',
      cost: 260,
      v: 0.9,
      big: 0,
      hk: 0.95,
      sl: 2.2,
      d: 'Se sueltan menos y la línea aguanta más.',
    },
  };
  const FAV = {
    payaso: 'lombriz',
    angelf: 'camaron',
    algodon: 'camaron',
    linterna: 'almeja',
    neon: 'senuelo',
    loro: 'lombriz',
    globo: 'camaron',
    barracuda: 'senuelo',
    cofre: 'camaron',
    morena: 'almeja',
    manta: 'camaron',
    sierpe: 'senuelo',
    bonito: 'camaron',
    dorado: 'camaron',
    atun: 'senuelo',
    vela: 'senuelo',
    pulpo: 'almeja',
    martillo: 'almeja',
    tigre: 'almeja',
    calamar: 'senuelo',
    sabalo: 'maiz',
    guapote: 'camaron',
    ciego: 'lombriz',
    cuarzo: 'senuelo',
    mojarra: 'lombriz',
    perca: 'lombriz',
    carpa: 'lombriz',
    sardina: 'camaron',
    bagre: 'lombriz',
    trucha: 'camaron',
    sargento: 'camaron',
    lucio: 'senuelo',
    anguila: 'lombriz',
    koi: 'camaron',
    farol: 'senuelo',
    esturion: 'camaron',
    luna: 'senuelo',
    abuelo: 'senuelo',
    eperlano: 'lombriz',
    artica: 'camaron',
    lota: 'lombriz',
    cristal: 'senuelo',
    aurora: 'senuelo',
    reina: 'senuelo',
    jurel: 'camaron',
    sierra: 'senuelo',
    corvina: 'almeja',
    robalo: 'camaron',
    pargo: 'almeja',
    gallo: 'senuelo',
    mero: 'almeja',
    marlin: 'senuelo',
  };
  const RODS = [
    { n: 'Caña de bambú', cost: 0, k: 1, reel: 2.5, range: 8, d: 'Ligera y sencilla. Buena para peces comunes.' },
    {
      n: 'Caña de fresno',
      cost: 220,
      k: 0.78,
      reel: 3.1,
      range: 12,
      d: 'Carrete de metal: aguanta más tensión y lanza más lejos.',
    },
    {
      n: 'Caña de montaña',
      cost: 850,
      k: 0.7,
      reel: 3.9,
      range: 17,
      d: 'Larga, oscura y con anillos dorados. La única que resiste a las leyendas.',
    },
  ];
  // c: color, c2: borde o base, need: pez que lo desbloquea
  const ROPA = {
    coat: {
      n: 'Abrigo',
      base: 'amarillo',
      o: {
        crema: { n: 'Blusa crema', c: '#fff1d6', c2: '#dcc08a' },
        amarillo: { n: 'Amarillo de lluvia', c: '#f2b632', c2: '#d98f1f' },
        rojo: { n: 'Rojo faro', c: '#e2473a', c2: '#a92e2a', $: 60 },
        azul: { n: 'Azul lago', c: '#2f86c9', c2: '#1f5f96', $: 60 },
        verde: { n: 'Verde pino', c: '#3f9560', c2: '#28694a', $: 60 },
        rosado: { n: 'Rosado cerezo', c: '#f08cb0', c2: '#c95f88', $: 90 },
        lila: { n: 'Lila atardecer', c: '#9a7be0', c2: '#6d52b4', $: 90 },
        blanco: { n: 'Blanco nieve', c: '#f1f6fb', c2: '#b9cde0', $: 140 },
        negro: { n: 'Negro noche', c: '#2b3140', c2: '#ff6a4d', $: 140 },
        dorado: { n: 'Escamas del Abuelo', c: '#f7c948', c2: '#1f5a4e', g: '#2f8f6f', $: 250, need: 'abuelo' },
        aurora: { n: 'Aurora de la Reina', c: '#57f0b4', c2: '#eafaff', g: '#8a5cf0', $: 400, need: 'reina' },
        marino: { n: 'Lomo de Marlín', c: '#1f4f9c', c2: '#ffd166', g: '#8fdcf5', $: 600, need: 'marlin' },
      },
    },
    hat: {
      n: 'Sombrero',
      base: 'paja',
      o: {
        nada: { n: 'Sin sombrero', k: 'nada', c: '#ffffff', c2: '#c9d6d6' },
        paja: { n: 'Sombrero de paja', c: '#f0d48a', c2: '#2f7f8f' },
        pajan: { n: 'Paja con cinta coral', c: '#fff0c4', c2: '#ff6a4d', $: 50 },
        gorrar: { n: 'Gorra roja', k: 'gorra', c: '#e2473a', c2: '#fff6dc', $: 70 },
        gorrav: { n: 'Gorra verde', k: 'gorra', c: '#3f9560', c2: '#ffd166', $: 70 },
        lanaa: { n: 'Gorro de lana azul', k: 'lana', c: '#2f86c9', c2: '#f1f6fb', $: 90 },
        lanar: { n: 'Gorro de lana rosado', k: 'lana', c: '#f08cb0', c2: '#fff6dc', $: 90 },
        capitan: { n: 'Gorra de capitán', k: 'cap', c: '#fbfdff', c2: '#22334f', $: 220 },
        buzo: { n: 'Casco de buzo', k: 'buzo', c: '#c98a3c', c2: '#ffd166', $: 9, need: 'fondo' },
        chistera: { n: 'Sombrero de copa', k: 'copa', c: '#e2473a', c2: '#fff6dc', $: 9, need: 'copa' },
        tricornio: { n: 'Tricornio pirata', k: 'tric', c: '#2b2433', c2: '#ffd166', $: 9, need: 'mapa' },
        corona: { n: 'Corona del buscador', k: 'corona', c: '#ffd166', c2: '#6fe3ff', $: 9, need: 'tes' },
      },
    },
    pant: {
      n: 'Pantalón',
      base: 'azul',
      o: {
        jean: { n: 'Jean claro', c: '#7f9fb8' },
        azul: { n: 'Azul marino', c: '#274b6b' },
        cafe: { n: 'Café', c: '#80573b', $: 40 },
        gris: { n: 'Gris piedra', c: '#7d8896', $: 40 },
        oliva: { n: 'Verde oliva', c: '#6f7a3a', $: 40 },
        crema: { n: 'Crema', c: '#e6d6b0', $: 60 },
        vino: { n: 'Vino', c: '#7c2f45', $: 60 },
      },
    },
    scarf: {
      n: 'Bufanda',
      base: 'coral',
      o: {
        nada: { n: 'Sin bufanda', c: '#ffffff', no: 1 },
        coral: { n: 'Coral', c: '#ff6a4d' },
        celeste: { n: 'Celeste', c: '#62c6e0', $: 30 },
        limon: { n: 'Limón', c: '#ffe066', $: 30 },
        menta: { n: 'Menta', c: '#6fd3a2', $: 30 },
        morada: { n: 'Morada', c: '#8a62d6', $: 45 },
        blanca: { n: 'Blanca', c: '#f7fbff', $: 45 },
      },
    },
  };
  // Personajes: sk piel, h cabello, st peinado, b cuerpo (ancho, alto, fondo)
  const CHARS = {
    nico: { n: 'Nico', sk: '#f2b98c', h: '#6b3f2a', st: 'corto', b: [1, 1, 1] },
    luna: { n: 'Luna', sk: '#cf9166', h: '#2a2230', st: 'largo', b: [0.96, 1.02, 0.96] },
    maya: { n: 'Maya', sk: '#8d5938', h: '#2b1d1a', st: 'afro', b: [1, 1, 1] },
    chepe: { n: 'Don Chepe', sk: '#e8b28c', h: '#eeebe2', st: 'barba', b: [1.1, 1, 1.13] },
    tavo: { n: 'Tavo', sk: '#b67a50', h: '#1f1a1c', st: 'bigote', b: [1.07, 1.07, 1.07] },
    sofi: { n: 'Sofi', sk: '#f7cda9', h: '#d9642c', st: 'colitas', b: [0.93, 0.86, 0.93] },
    abril: {
      n: 'Abril',
      sk: '#f4c9a6',
      h: '#1d1719',
      st: 'lacio',
      b: [0.95, 1.02, 0.95],
      ink: 1,
      fit: { coat: 'crema', hat: 'nada', pant: 'jean', scarf: 'nada' },
    },
  };
  // Mascotas: c cuerpo, p pecho, o orejas o parches, l patas, s tamaño, k forma
  const PETS = {
    drako: {
      n: 'Drako',
      z: 'Schnauzer gris',
      k: 'schnauzer',
      c: '#858b94',
      p: '#dfe3e6',
      o: '#6a7079',
      l: '#c9ced3',
      col: '#e2473a',
      s: 0.98,
      f: 260,
    },
    lua: {
      n: 'Lua',
      z: 'Mestiza negra',
      k: 'mestiza',
      c: '#26272f',
      p: '#3a3c47',
      o: '#1b1c22',
      l: '#26272f',
      col: '#5cb8c4',
      s: 1.14,
      f: 200,
    },
    mia: {
      n: 'Mía',
      z: 'Gatita naranja con negro',
      k: 'gata',
      c: '#ec8d3a',
      p: '#ffd9ad',
      o: '#2b2628',
      l: '#ec8d3a',
      col: '#8a62d6',
      s: 0.86,
      f: 620,
    },
    lola: {
      n: 'Lola',
      z: 'Pug gris con blanco',
      k: 'pug',
      c: '#a3a5ad',
      p: '#f6f4ef',
      o: '#3a3a42',
      l: '#c6c8cd',
      col: '#f08cb0',
      s: 0.82,
      f: 330,
    },
    connor: {
      n: 'Connor',
      z: 'Beagle',
      k: 'beagle',
      c: '#b56f38',
      p: '#fffaf0',
      o: '#2c2726',
      l: '#fffaf0',
      col: '#2f86c9',
      s: 0.98,
      f: 290,
    },
    lanna: {
      n: 'Lanna',
      z: 'Mestiza naranja',
      k: 'mestiza',
      c: '#d98a47',
      p: '#f7ddb8',
      o: '#b56a30',
      l: '#e6a566',
      col: '#ffd166',
      s: 1.22,
      f: 190,
    },
    paky: {
      n: 'Paky',
      z: 'Pekinés naranja',
      k: 'pekines',
      c: '#e08a3c',
      p: '#f8d3a0',
      o: '#b8622a',
      l: '#f0b26c',
      col: '#5cb8c4',
      s: 0.86,
      f: 400,
    },
    tigre: {
      n: 'Tigre',
      z: 'Gatito atigrado',
      k: 'gata',
      tab: 1,
      c: '#93816c',
      p: '#fffaf2',
      o: '#352c27',
      l: '#93816c',
      col: '#62c6e0',
      s: 0.94,
      f: 560,
    },
    pancho: {
      n: 'Pancho',
      z: 'Loro verde',
      k: 'loro',
      c: '#3fae4a',
      p: '#8fdc5a',
      o: '#ffd84d',
      l: '#6b6f78',
      col: '#e2473a',
      s: 1,
      f: 900,
    },
  };
  // Casa: cada objeto tiene su lugar fijo
  const DECO = {
    oso: {
      n: 'Oso de peluche',
      $: 0,
      w: 1.0,
      d: 0.9,
      h: 1.3,
      uno: 1,
      pel: 1,
      si: () => S.fpre.oso,
      no: 'Gánalo en la Isla Feria',
    },
    pato: {
      n: 'Pato de peluche',
      $: 0,
      w: 0.9,
      d: 1.0,
      h: 1.1,
      uno: 1,
      pel: 1,
      si: () => S.fpre.pato,
      no: 'Gánalo en la Isla Feria',
    },
    pulpon: {
      n: 'Pulpo de peluche',
      $: 0,
      w: 1.2,
      d: 1.2,
      h: 1.1,
      uno: 1,
      pel: 1,
      si: () => S.fpre.pulpon,
      no: 'Gánalo en la Isla Feria',
    },
    cerdo: {
      n: 'Cerdito de peluche',
      $: 0,
      w: 0.9,
      d: 1.1,
      h: 0.9,
      uno: 1,
      pel: 1,
      si: () => S.fpre.cerdo,
      no: 'Gánalo en la Isla Feria',
    },
    uni: {
      n: 'Unicornio de peluche',
      $: 0,
      w: 1.0,
      d: 1.4,
      h: 1.7,
      uno: 1,
      pel: 1,
      si: () => S.fpre.uni,
      no: 'Gánalo en la Isla Feria',
    },
    cama: { n: 'Cama', $: 90, w: 2.1, d: 3, h: 1.3 },
    mesita: { n: 'Mesita de noche', $: 30, w: 0.7, d: 0.6, h: 0.75 },
    acuario: { n: 'Acuario', $: 120, w: 2.8, d: 1.3, h: 2.2, uno: 1 },
    grande: { n: 'Acuario grande', $: 350, w: 4.7, d: 1.3, h: 2.7, uno: 1 },
    alfombra: { n: 'Alfombra ovalada', $: 40, w: 4.6, d: 3.6, h: 0.05, f: 1 },
    alfombra2: { n: 'Alfombra azul', $: 40, w: 2.6, d: 1.8, h: 0.05, f: 1 },
    planta: { n: 'Palmita', $: 35, w: 0.8, d: 0.8, h: 1.6 },
    cactus: { n: 'Cactus', $: 25, w: 0.6, d: 0.6, h: 1.2 },
    camita: { n: 'Cama de mascota', $: 60, w: 1.2, d: 1.2, h: 0.3 },
    sillon: { n: 'Sillón', $: 120, w: 2.2, d: 1, h: 1.1 },
    butaca: { n: 'Butaca', $: 70, w: 1.1, d: 1, h: 1.1 },
    mesa: { n: 'Mesa redonda', $: 70, w: 1.7, d: 1.7, h: 1.3 },
    silla: { n: 'Silla', $: 25, w: 0.65, d: 0.65, h: 1.2 },
    libros: { n: 'Estante con libros', $: 100, w: 1.9, d: 0.5, h: 2.3 },
    comoda: { n: 'Cómoda con radio', $: 90, w: 1.6, d: 0.6, h: 1.4 },
    cocina: { n: 'Cocina', $: 180, w: 2.6, d: 0.8, h: 1.5 },
    chimenea: { n: 'Chimenea', $: 220, w: 2.2, d: 0.95, h: 3.7 },
    lampara: { n: 'Lámpara de faro', $: 90, w: 0.65, d: 0.65, h: 2.3 },
    barril: { n: 'Barril', $: 20, w: 0.8, d: 0.8, h: 1 },
    cofre: { n: 'Cofre', $: 55, w: 1.1, d: 0.7, h: 0.8 },
    guirnalda: { n: 'Guirnalda de luces', $: 50, w: 4.4, h: 0.5, p: 1 },
    cuadro: { n: 'Cuadro del lago', $: 45, w: 1.5, h: 1, p: 1 },
    recuerdo: { n: 'Marco de fotos', $: 0, w: 1.8, h: 1.26, p: 1, uno: 1 },
    timon: { n: 'Timón', $: 65, w: 1.1, h: 1.1, p: 1 },
    salvavidas: { n: 'Salvavidas', $: 35, w: 1, h: 1, p: 1 },
    ventana: { n: 'Ventana', $: 60, w: 2, h: 1.6, p: 1 },
    abuelo: {
      n: 'Trofeo del Abuelo',
      $: 0,
      w: 1.9,
      h: 1,
      p: 1,
      uno: 1,
      si: () => S.album.abuelo,
      no: 'Atrapa al Abuelo',
    },
    reina: {
      n: 'Trofeo de la Reina',
      $: 0,
      w: 1.9,
      h: 1,
      p: 1,
      uno: 1,
      si: () => S.album.reina,
      no: 'Atrapa a la Reina',
    },
    marlin: {
      n: 'Trofeo del Marlín',
      $: 0,
      w: 1.9,
      h: 1,
      p: 1,
      uno: 1,
      si: () => S.album.marlin,
      no: 'Atrapa al Marlín',
    },
    retrato: {
      n: 'Retrato de los vecinos',
      $: 0,
      w: 1.9,
      h: 1.25,
      p: 1,
      uno: 1,
      si: () => Object.values(S.hist).filter((v) => v === 2).length >= 6,
      no: 'Cumple las 6 historias',
    },
  };
  const CASAW = ['#ffe2c4', '#cfe9ee', '#f7b8a4', '#d8ecc4', '#e2d3f2', '#fffaf0'],
    CASAR = ['#e8973a', '#e2583e', '#2f7f8f', '#3f9560', '#8a62d6', '#4a4f5e'];
  const WALLS = { crema: '#f7e6c4', celeste: '#a9d9dc', coral: '#f2a68c', menta: '#b9dcb4', lila: '#c9b8e6' },
    FLOORS = { roble: '#c08a58', nogal: '#7d5236', claro: '#dcb98a', gris: '#a4a7ad' };
  const MEDAL = ['Sin medalla', 'Bronce', 'Plata', 'Oro'];
  /* MÚSICA PROPIA: pon aquí los nombres de los archivos MP3 de cada nivel. Con la lista vacía suena la melodía generada. */
  const MUSICA = { lago: [], hielo: [], puerto: [] };
  const FIT0 = () => Object.fromEntries(Object.entries(ROPA).map(([k, v]) => [k, v.base]));
  const RAR = ['', 'Común', 'Poco común', 'Raro', 'Muy raro', 'Legendario'];
  // zona: any | orilla | hondo | isla | cascada · hora: any | dia | noche | ocaso
  const FISH = [
    {
      id: 'mojarra',
      n: 'Mojarra',
      r: 1,
      cm: [10, 24],
      p: 6,
      z: 'orilla',
      t: 'any',
      f: 0.15,
      d: 'Curiosa y tragona. Vive pegada a la orilla.',
      l: [0.62, '#e8a13c', '#ffe3a1', '#b5651d', 'raya'],
    },
    {
      id: 'perca',
      n: 'Perca',
      r: 1,
      cm: [15, 38],
      p: 9,
      z: 'any',
      t: 'dia',
      f: 0.25,
      d: 'Anda en grupo cuando hay sol.',
      l: [0.46, '#6f9a3d', '#f3e9a6', '#2f5130', 'raya'],
    },
    {
      id: 'carpa',
      n: 'Carpa',
      r: 1,
      cm: [25, 70],
      p: 12,
      z: 'any',
      t: 'any',
      f: 0.35,
      d: 'Lenta, pesada y paciente.',
      l: [0.52, '#a87838', '#f1d59a', '#6e4a1e', 'escama'],
    },
    {
      id: 'sardina',
      n: 'Sardina de lago',
      r: 1,
      cm: [7, 15],
      p: 4,
      z: 'any',
      t: 'ocaso',
      f: 0.08,
      d: 'Salta al amanecer y al atardecer.',
      l: [0.3, '#5f8fb8', '#f2f7fa', '#335a80', 'liso'],
    },
    {
      id: 'bagre',
      n: 'Bagre',
      r: 2,
      cm: [30, 95],
      p: 22,
      z: 'any',
      t: 'noche',
      f: 0.5,
      d: 'Busca comida en el fondo cuando oscurece.',
      l: [0.4, '#5b5a63', '#cfc7bd', '#34333b', 'bigote'],
    },
    {
      id: 'trucha',
      n: 'Trucha arcoíris',
      r: 2,
      cm: [22, 60],
      p: 26,
      z: 'cascada',
      t: 'any',
      f: 0.5,
      d: 'Prefiere el agua fría bajo la cascada.',
      l: [0.38, '#6d9b86', '#fbeee2', '#e86a78', 'banda'],
    },
    {
      id: 'sargento',
      n: 'Sargento',
      r: 2,
      cm: [28, 68],
      p: 30,
      z: 'isla',
      t: 'dia',
      f: 0.54,
      d: 'Peleador de tres galones. Ronda las islas.',
      l: [0.48, '#d9b32c', '#fff0b0', '#2d3b24', 'galon'],
    },
    {
      id: 'lucio',
      n: 'Lucio',
      r: 3,
      cm: [50, 120],
      p: 55,
      z: 'hondo',
      t: 'dia',
      f: 0.7,
      d: 'Un cazador largo que arranca sin avisar.',
      l: [0.26, '#557a43', '#e5e6b4', '#d8dd8a', 'mota'],
    },
    {
      id: 'anguila',
      n: 'Anguila de lluvia',
      r: 3,
      cm: [40, 110],
      p: 60,
      z: 'any',
      t: 'any',
      rain: 1,
      f: 0.62,
      d: 'Solo sube cuando llueve.',
      l: [0.17, '#2f5d6b', '#a9dbe0', '#1c3d49', 'liso'],
    },
    {
      id: 'koi',
      n: 'Koi de la isla',
      r: 3,
      cm: [30, 75],
      p: 70,
      z: 'isla',
      t: 'ocaso',
      f: 0.45,
      d: 'Aparece bajo el árbol rosado con luz dorada.',
      l: [0.46, '#fff4ea', '#ffffff', '#f0562f', 'mancha'],
    },
    {
      id: 'farol',
      n: 'Pez farol',
      r: 3,
      cm: [12, 30],
      p: 75,
      z: 'hondo',
      t: 'noche',
      f: 0.4,
      d: 'Su luz se ve desde el muelle.',
      l: [0.56, '#243a7a', '#6fe3ff', '#8ff5ff', 'farol'],
    },
    {
      id: 'sabalo',
      n: 'Sábalo pipón',
      r: 2,
      cm: [25, 60],
      p: 34,
      z: 'rio',
      t: 'any',
      f: 0.48,
      d: 'Nada contra la corriente y come frutas que caen al río.',
      l: [0.42, '#8fa9a0', '#f4f7e8', '#d9603a', 'liso'],
    },
    {
      id: 'guapote',
      n: 'Guapote',
      r: 3,
      cm: [25, 58],
      p: 74,
      z: 'rio',
      t: 'dia',
      f: 0.6,
      d: 'Dueño de la laguna. Se enoja si te acercas a su piedra.',
      l: [0.5, '#4f8f86', '#e9f3c9', '#f0884a', 'mota'],
    },
    {
      id: 'ciego',
      n: 'Pez ciego',
      r: 3,
      cm: [8, 18],
      p: 82,
      z: 'cueva',
      t: 'any',
      f: 0.35,
      d: 'No tiene ojos: te oye llegar.',
      l: [0.4, '#f3d9d6', '#fff4f2', '#e3a9ae', 'liso'],
    },
    {
      id: 'cuarzo',
      n: 'Carpa de cuarzo',
      r: 4,
      cm: [40, 85],
      p: 210,
      z: 'cueva',
      t: 'any',
      f: 0.74,
      d: 'Brilla como la cueva donde nació.',
      l: [0.52, '#8a6ad8', '#e9dcff', '#6fe3ff', 'escama'],
    },
    {
      id: 'esturion',
      n: 'Esturión',
      r: 4,
      cm: [90, 210],
      p: 140,
      z: 'hondo',
      t: 'any',
      f: 0.85,
      d: 'Más viejo que el faro.',
      l: [0.27, '#5c6673', '#dfe3e2', '#39424e', 'placa'],
    },
    {
      id: 'luna',
      n: 'Pez luna de plata',
      r: 4,
      cm: [35, 80],
      p: 180,
      z: 'cascada',
      t: 'noche',
      f: 0.72,
      d: 'Brilla donde la luna toca la cascada.',
      l: [0.72, '#c5d3ee', '#ffffff', '#8399cf', 'escama'],
    },
    {
      id: 'abuelo',
      n: 'Abuelo del lago',
      r: 5,
      cm: [180, 290],
      p: 600,
      z: 'hondo',
      t: 'noche',
      f: 1,
      boss: 0.94,
      rod: 2,
      d: 'Todos en el puerto dicen haberlo visto.',
      l: [0.5, '#1f5a4e', '#ffe08a', '#f2b632', 'escama'],
    },
    {
      id: 'eperlano',
      w: 1,
      n: 'Eperlano',
      r: 1,
      cm: [8, 20],
      p: 14,
      z: 'orilla',
      t: 'any',
      f: 0.2,
      d: 'Plateado y nervioso. Huele a pepino recién cortado.',
      l: [0.3, '#9fc4dc', '#f7fcff', '#5f8fb0', 'banda'],
    },
    {
      id: 'artica',
      w: 1,
      n: 'Trucha ártica',
      r: 1,
      cm: [25, 65],
      p: 22,
      z: 'any',
      t: 'any',
      f: 0.42,
      d: 'Vientre encendido bajo un mundo blanco.',
      l: [0.42, '#4f7f94', '#ff8a5f', '#ffe9d6', 'mota'],
    },
    {
      id: 'lota',
      w: 1,
      n: 'Lota',
      r: 2,
      cm: [35, 100],
      p: 46,
      z: 'any',
      t: 'noche',
      f: 0.55,
      d: 'Sube a comer cuando el frío más aprieta.',
      l: [0.27, '#7a6a4a', '#e8dcb4', '#463a26', 'bigote'],
    },
    {
      id: 'cristal',
      w: 1,
      n: 'Pez cristal',
      r: 3,
      cm: [15, 45],
      p: 120,
      z: 'hondo',
      t: 'any',
      rain: 1,
      f: 0.5,
      d: 'Casi invisible. Solo aparece cuando nieva fuerte.',
      l: [0.6, '#bfeaf7', '#ffffff', '#6fd0ee', 'raya'],
    },
    {
      id: 'aurora',
      w: 1,
      n: 'Pez aurora',
      r: 4,
      cm: [40, 95],
      p: 270,
      z: 'hondo',
      t: 'noche',
      f: 0.72,
      d: 'Lleva en el lomo las luces del cielo.',
      l: [0.48, '#1c3f6e', '#7dffc9', '#b48cff', 'mancha'],
    },
    {
      id: 'reina',
      w: 1,
      n: 'Reina del hielo',
      r: 5,
      cm: [200, 330],
      p: 950,
      z: 'barco',
      t: 'noche',
      f: 1,
      boss: 0.84,
      rod: 2,
      d: 'El barco quedó atrapado persiguiéndola.',
      l: [0.52, '#dff3ff', '#ffffff', '#5aa9e6', 'escama'],
    },
    {
      id: 'jurel',
      w: 2,
      n: 'Jurel',
      r: 1,
      cm: [25, 70],
      p: 18,
      z: 'any',
      t: 'any',
      f: 0.4,
      d: 'Nunca viene solo. Pelea más de lo que pesa.',
      l: [0.46, '#5f94a8', '#f4f8ee', '#f2cf4a', 'banda'],
    },
    {
      id: 'sierra',
      w: 2,
      n: 'Sierra',
      r: 1,
      cm: [35, 90],
      p: 24,
      z: 'any',
      t: 'dia',
      f: 0.5,
      d: 'Rápida y de dientes finos. La reina del ceviche.',
      l: [0.27, '#3f7fa6', '#f3f8fb', '#f0c23a', 'mota'],
    },
    {
      id: 'corvina',
      w: 2,
      n: 'Corvina',
      r: 2,
      cm: [35, 100],
      p: 50,
      z: 'muelle',
      t: 'any',
      td: 'alta',
      f: 0.55,
      d: 'Entra al muelle cuando sube la marea.',
      l: [0.4, '#9aa7ad', '#fbf6ea', '#e2b566', 'liso'],
    },
    {
      id: 'robalo',
      w: 2,
      n: 'Róbalo',
      r: 2,
      cm: [40, 110],
      p: 58,
      z: 'playa',
      t: 'ocaso',
      f: 0.6,
      d: 'Caza en la rompiente con la última luz.',
      l: [0.36, '#8a9a58', '#fbf4d4', '#33402c', 'banda'],
    },
    {
      id: 'pargo',
      w: 2,
      n: 'Pargo rojo',
      r: 3,
      cm: [40, 95],
      p: 135,
      z: 'muelle',
      t: 'noche',
      f: 0.62,
      d: 'De noche ronda los pilotes del muelle.',
      l: [0.52, '#e0513f', '#ffd3c0', '#a82c2c', 'escama'],
    },
    {
      id: 'gallo',
      w: 2,
      n: 'Pez gallo',
      r: 3,
      cm: [60, 150],
      p: 160,
      z: 'playa',
      t: 'dia',
      td: 'alta',
      f: 0.72,
      d: 'Levanta la cresta antes de atacar.',
      l: [0.45, '#7f97a8', '#f7fbff', '#263a4c', 'gallo'],
    },
    {
      id: 'mero',
      w: 2,
      n: 'Mero gigante',
      r: 4,
      cm: [90, 220],
      p: 300,
      z: 'mar',
      t: 'any',
      f: 0.85,
      d: 'Una roca con hambre.',
      l: [0.55, '#7a5f43', '#d9c096', '#4a3524', 'mancha'],
    },
    {
      id: 'bonito',
      w: 3,
      n: 'Bonito',
      r: 1,
      cm: [40, 75],
      p: 42,
      z: 'any',
      t: 'any',
      f: 0.42,
      d: 'Rápido y en grupo. El desayuno de la tripulación.',
      l: [0.4, '#3f6f9c', '#eef4f7', '#22405f', 'raya'],
    },
    {
      id: 'dorado',
      w: 3,
      n: 'Dorado de altura',
      r: 2,
      cm: [70, 140],
      p: 95,
      z: 'calma',
      t: 'dia',
      f: 0.58,
      d: 'Cambia de color cuando sale del agua.',
      l: [0.36, '#3fae72', '#ffe066', '#2f7fd0', 'mota'],
    },
    {
      id: 'atun',
      w: 3,
      n: 'Atún gigante',
      r: 3,
      cm: [130, 270],
      p: 240,
      z: 'any',
      t: 'any',
      rod: 1,
      f: 0.7,
      d: 'Media tonelada de músculo.',
      l: [0.46, '#27466e', '#dfe8ee', '#ffd166', 'liso'],
    },
    {
      id: 'vela',
      w: 3,
      n: 'Pez vela',
      r: 3,
      cm: [170, 310],
      p: 290,
      z: 'calma',
      t: 'dia',
      rod: 1,
      f: 0.78,
      d: 'El más veloz del mar.',
      l: [0.3, '#2b4f9e', '#e6eefc', '#6a4fd0', 'vela'],
    },
    {
      id: 'pulpo',
      w: 3,
      n: 'Pulpo gigante',
      r: 3,
      cm: [120, 320],
      p: 340,
      z: 'any',
      t: 'noche',
      rod: 1,
      f: 0.68,
      d: 'Se pega a todo. Hasta a tu bota.',
      l: [0.5, '#b8483f', '#f2a08a', '#7d2a3a', 'pulpo'],
    },
    {
      id: 'martillo',
      w: 3,
      n: 'Tiburón martillo',
      r: 4,
      cm: [220, 420],
      p: 520,
      z: 'any',
      t: 'any',
      rod: 2,
      f: 0.86,
      d: 'Te mira con un ojo por cada lado.',
      l: [0.3, '#74848f', '#eef2f3', '#54636e', 'martillo'],
    },
    {
      id: 'tigre',
      w: 3,
      n: 'Tiburón tigre',
      r: 4,
      cm: [260, 480],
      p: 600,
      z: 'tormenta',
      t: 'any',
      rod: 2,
      f: 0.89,
      d: 'Sube cuando el mar se pone feo.',
      l: [0.34, '#5f7276', '#f0f2ec', '#36464b', 'tiburon'],
    },
    {
      id: 'calamar',
      w: 3,
      n: 'Calamar colosal',
      r: 5,
      cm: [600, 1300],
      p: 4200,
      z: 'tormenta',
      t: 'any',
      f: 0.93,
      boss: 0.9,
      rod: 2,
      d: 'Los marineros juran que era una isla.',
      l: [0.42, '#a83a52', '#f4b3b0', '#5c1f3c', 'calamar'],
    },
    {
      id: 'loro',
      w: 4,
      n: 'Pez loro',
      r: 1,
      cm: [22, 48],
      p: 38,
      z: 'any',
      t: 'dia',
      f: 0.36,
      d: 'Repite todo lo que oye, pero en burbujas.',
      l: [0.46, '#2fb8a6', '#ffd35c', '#ff6f91', 'mota'],
    },
    {
      id: 'globo',
      w: 4,
      n: 'Pez globo',
      r: 2,
      cm: [18, 40],
      p: 70,
      z: 'any',
      t: 'any',
      f: 0.42,
      d: 'Se infla cuando lo regañan.',
      l: [0.72, '#e8b04a', '#fff6dc', '#8a5a2f', 'mancha'],
    },
    {
      id: 'barracuda',
      w: 4,
      n: 'Barracuda',
      r: 2,
      cm: [60, 130],
      p: 105,
      z: 'bahia',
      t: 'any',
      f: 0.62,
      d: 'Pura mandíbula y mal genio.',
      l: [0.2, '#7f97a6', '#f1f6f7', '#3a4c58', 'raya'],
    },
    {
      id: 'cofre',
      w: 4,
      n: 'Pez cofre',
      r: 3,
      cm: [20, 45],
      p: 210,
      z: 'laguna',
      t: 'any',
      f: 0.55,
      d: 'Cuadrado, dorado y sin llave.',
      l: [0.62, '#ffc93c', '#fff1b8', '#2f7fd0', 'mota'],
    },
    {
      id: 'morena',
      w: 4,
      n: 'Morena de la laguna',
      r: 3,
      cm: [80, 170],
      p: 230,
      z: 'laguna',
      t: 'noche',
      rod: 1,
      f: 0.7,
      d: 'Vive en un cañón hundido. Paga renta.',
      l: [0.18, '#4f7a3a', '#d9e08a', '#2a3f22', 'sierpe'],
    },
    {
      id: 'manta',
      w: 4,
      n: 'Manta raya',
      r: 4,
      cm: [150, 320],
      p: 420,
      z: 'bahia',
      t: 'any',
      rod: 1,
      f: 0.8,
      d: 'Vuela bajo el agua.',
      l: [0.3, '#33415c', '#eef3f8', '#5b7399', 'manta'],
    },
    {
      id: 'sierpe',
      w: 4,
      n: 'La Vieja Sierpe',
      r: 5,
      cm: [700, 1500],
      p: 4600,
      z: 'bahia',
      t: 'noche',
      f: 0.94,
      boss: 0.91,
      rod: 2,
      d: 'Tres barcos la vieron. Un barco volvió.',
      l: [0.18, '#1f8f7a', '#f4e38a', '#e2473a', 'sierpe'],
    },
    {
      id: 'payaso',
      w: 5,
      n: 'Pez payaso',
      r: 1,
      cm: [8, 18],
      p: 34,
      z: 'any',
      t: 'any',
      f: 0.33,
      d: 'Hace chistes malos. Los otros peces se van.',
      l: [0.48, '#ff8a2b', '#fff6ee', '#2b2433', 'raya'],
    },
    {
      id: 'angelf',
      w: 5,
      n: 'Pez ángel',
      r: 2,
      cm: [20, 45],
      p: 82,
      z: 'any',
      t: 'dia',
      f: 0.45,
      d: 'Se porta bien solo cuando lo miran.',
      l: [0.78, '#ffd84d', '#fff6dc', '#3f7fd0', 'gallo'],
    },
    {
      id: 'algodon',
      w: 5,
      n: 'Pez algodón',
      r: 3,
      cm: [25, 55],
      p: 215,
      z: 'any',
      t: 'any',
      rod: 1,
      f: 0.58,
      d: 'Rosado, esponjoso y dulce. No lo lamas.',
      l: [0.7, '#ff9ecb', '#fff0f7', '#9fd9ff', 'mota'],
    },
    {
      id: 'linterna',
      w: 5,
      n: 'Pez linterna',
      r: 3,
      cm: [30, 70],
      p: 250,
      z: 'any',
      t: 'noche',
      rod: 1,
      f: 0.66,
      d: 'Trae su propia luz para la feria.',
      l: [0.6, '#3a3350', '#8a7ab0', '#ffe066', 'mancha'],
    },
    {
      id: 'neon',
      w: 5,
      n: 'El Gran Neón',
      r: 5,
      cm: [260, 620],
      p: 4400,
      z: 'any',
      t: 'noche',
      f: 0.93,
      boss: 0.9,
      rod: 2,
      d: 'Se tragó un letrero luminoso y le quedó bien.',
      l: [0.5, '#57f0e0', '#ff6fd8', '#8a5cf0', 'gallo'],
    },
    {
      id: 'marlin',
      w: 2,
      n: 'Marlín azul',
      r: 5,
      cm: [250, 420],
      p: 1500,
      z: 'mar',
      t: 'dia',
      f: 1,
      boss: 0.93,
      rod: 2,
      d: 'Salta más alto que el mástil de los barcos.',
      l: [0.34, '#1f4f9c', '#e9f4ff', '#4fb6ea', 'marlin'],
    },
  ];
  const TD = { alta: 'con marea alta', baja: 'con marea baja' },
    WN = ['Lago Bruma', 'Lago helado', 'Puerto', 'Mar Abierto', 'Isla Pirata', 'Isla Feria'],
    WE = [
      'en Lago Bruma',
      'en el lago helado',
      'en el puerto',
      'en Mar Abierto',
      'en la Isla Pirata',
      'en la Isla Feria',
    ];
  const zn2 = (f) =>
    f.w === 5
      ? 'desde el muelle de la feria'
      : f.w === 4 && f.z === 'any'
        ? 'en toda la bahía'
        : f.w === 3 && f.z === 'any'
          ? 'desde La Brava'
          : f.w === 2 && f.z === 'any'
            ? 'toda la costa'
            : ZN[f.z];
  const when = (f) => (f.rain ? (f.w ? 'con nevada' : 'con lluvia') : TN[f.t]) + (f.td ? ' y ' + TD[f.td] : '');
  const LEY = {
    neon: 'al Gran Neón',
    sierpe: 'a la Vieja Sierpe',
    calamar: 'al Calamar colosal',
    abuelo: 'al Abuelo',
    reina: 'a la Reina',
    marlin: 'al Marlín',
  };
  const ZN = {
      any: 'todo el lago',
      orilla: 'orilla',
      hondo: 'aguas hondas',
      isla: 'cerca de las islas',
      cascada: 'bajo la cascada',
      rio: 'en el Río Bruma, al oeste',
      cueva: 'en la cueva detrás de la cascada',
      barco: 'junto al barco atrapado',
      playa: 'desde la playa',
      muelle: 'junto al muelle',
      mar: 'mar adentro, en bote',
      calma: 'con mar en calma',
      tormenta: 'en plena tormenta',
      laguna: 'en la laguna del puente',
      bahia: 'en la bahía de los piratas',
    },
    TN = { any: 'a cualquier hora', dia: 'de día', noche: 'de noche', ocaso: 'al amanecer o atardecer' };

  // Pelea propia de las especies raras. b: duración del jalón, g: pausa, h: tensión, p: fuerza, sw: vaivén
  const CALM = {},
    MOV = {
      lucio: { b: [0.35, 0.6], g: [1.4, 2.3], h: 1, p: 0.9, sw: 1.4, say: '¡Arranca! Suelta' },
      anguila: { b: [1, 1.5], g: [1.4, 2.4], h: 0.8, p: 0.7, sw: 3, say: '¡Se retuerce! Suelta' },
      koi: { b: [0.5, 0.8], g: [1.9, 2.7], h: 1.15, two: 1, say: '¡Jala! Puede repetir' },
      farol: { b: [0.7, 1.2], g: [1.4, 2.4], h: 1.15, p: 0.8, dark: 1, say: '¡Se apagó! Suelta' },
      esturion: { b: [1.3, 2], g: [1.9, 2.9], h: 1.25, p: 0.42, say: 'Se hunde: da toques cortos' },
      luna: { b: [0.5, 0.7], g: [1.4, 2.4], h: 1.2, p: 0.6, up: 1, tell: 1, say: '¡Salta! Suelta ya' },
    };
  MOV.lota = { b: [1.1, 1.6], g: [1.8, 2.8], h: 0.95, p: 0.6, say: 'Se enrosca en el fondo: suelta' };
  MOV.cristal = { b: [0.3, 0.5], g: [1, 1.8], h: 1.25, p: 0.8, say: '¡Tirón seco! Suelta' };
  MOV.aurora = { b: [0.6, 1], g: [1.6, 2.4], h: 1.1, p: 0.7, two: 1, dark: 1, say: '¡Las luces te ciegan! Suelta' };
  MOV.atun = { b: [1, 1.6], g: [1.5, 2.4], h: 1.1, p: 0.8, say: '¡Se va al fondo! Suelta' };
  MOV.vela = { b: [0.4, 0.7], g: [1.2, 2.1], h: 1.05, p: 0.8, up: 1, tell: 1, say: '¡Salta! Suelta ya' };
  MOV.pulpo = { b: [0.8, 1.3], g: [1.6, 2.6], h: 1.1, p: 0.45, dark: 1, say: '¡Tinta! Suelta' };
  MOV.martillo = { b: [1.1, 1.7], g: [1.5, 2.4], h: 1.15, p: 0.6, sw: 2, say: '¡Da la vuelta! Suelta' };
  MOV.tigre = { b: [1, 1.7], g: [1.4, 2.3], h: 1.2, p: 0.6, sw: 1.6, say: '¡Muerde y jala! Suelta' };
  MOV.barracuda = { b: [0.4, 0.7], g: [1.2, 2], h: 1, p: 0.9, sw: 1.7, say: '¡Tarascada! Suelta' };
  MOV.morena = { b: [0.9, 1.4], g: [1.6, 2.5], h: 1.1, p: 0.5, sw: 1.4, say: 'Se enrosca: suelta' };
  MOV.manta = { b: [1.2, 1.9], g: [1.6, 2.5], h: 1.15, p: 0.6, say: '¡Aletea! Suelta' };
  MOV.linterna = { b: [0.8, 1.3], g: [1.5, 2.4], h: 1.05, p: 0.6, sw: 1.3, say: '¡Parpadea! Suelta' };
  MOV.algodon = { b: [0.5, 0.9], g: [1.5, 2.4], h: 0.95, p: 0.5, say: '¡Rebota! Suelta' };
  const PHASES = {
    neon: ['linterna', 'algodon', 'linterna'],
    sierpe: ['morena', 'manta', 'barracuda'],
    calamar: ['pulpo', 'martillo', 'tigre'],
    abuelo: ['esturion', 'lucio', 'luna'],
    reina: ['cristal', 'aurora', 'esturion'],
    marlin: ['luna', 'lucio', 'luna'],
  };
  MOV.gallo = { b: [0.4, 0.7], g: [1.1, 1.9], h: 1.05, p: 1, sw: 1.8, say: '¡Levanta la cresta! Suelta' };
  MOV.pargo = { b: [0.9, 1.4], g: [1.6, 2.6], h: 0.95, p: 0.7, say: 'Busca los pilotes: suelta' };
  MOV.mero = { b: [1.4, 2.2], g: [1.8, 2.7], h: 1.35, p: 0.4, say: 'Se clava al fondo: suelta' };
  MOV.guapote = MOV.lucio || CALM;
  MOV.cuarzo = MOV.luna || CALM;
  MOV.sabalo = MOV.trucha || CALM;
  const movOf = (F) => {
    const q = PHASES[F.fish.id];
    if (!q) return MOV[F.fish.id] || CALM;
    const k = F.D / F.D0;
    return MOV[q[k > 0.66 ? 0 : k > 0.33 ? 1 : 2]];
  };
  const rr = (q) => q[0] + Math.random() * (q[1] - q[0]);
  function reelPhys(F, hold, dt, R) {
    const f = F.fish.f,
      M = movOf(F);
    let hit = false;
    F.next -= dt;
    if (F.burst > 0) F.burst -= dt;
    else if (F.next < 0) {
      hit = true;
      F.n2 = !F.n2;
      F.burst = M.b ? rr(M.b) : 0.6 + Math.random() * (0.5 + f * 0.8);
      F.next = F.burst + (M.two && F.n2 ? 0.4 : M.g ? rr(M.g) : 1.5 + Math.random() * 2.4 * (1.3 - f));
    }
    const b = F.burst > 0;
    if (hold) {
      F.ten += dt * (b ? (0.62 + f * 0.85) * (M.h || 1) : 0.26 + f * 0.3) * R.k * (F.fish.boss || 1) * (F.hk || 1);
      F.D -= dt * (b ? 0.2 : R.reel) * (F.fish.boss ? 0.7 : 1);
    } else {
      F.ten -= dt * (b ? 0.3 : 0.62);
      F.D += dt * (b ? (1.3 + f * 1.6) * (M.p || 1) : 0.35);
    }
    F.slack = F.ten <= 0 ? F.slack + dt : 0;
    F.ten = Math.max(0, F.ten);
    return hit;
  }
  const reelEnd = (F) =>
    F.ten >= 1 ? 'rota' : F.slack > (F.sl || 1.5) || F.D > F.D0 + 9 ? 'suelta' : F.D <= 1.6 ? 'win' : '';

  const newGame = () => ({
    pack: 0,
    mood: 0,
    hair: 0,
    cut: 0,
    aug: 0,
    cris: {},
    faro: 0,
    cofn: 0,
    banc: 0,
    ferh: 0,
    bol: 0,
    fpas: {},
    fpre: {},
    frec: {},
    glob: '',
    pza: {},
    pirX: 0,
    pirh: 0,
    ncof: 0,
    pdu: {},
    pcan: 0,
    marv: 0,
    marh: 0,
    mpul: 0,
    ncan: 0,
    nad: 0,
    tanq: 0,
    mar: {},
    fon: {},
    cop: 0,
    pat: 0,
    lug: {},
    ret: {},
    tut: 0,
    gar: [],
    seed: {},
    crop: {},
    jac: 0,
    ssel: '',
    mu: null,
    inv: {},
    lot: null,
    pet: '',
    home: 0,
    deco: {},
    wall: 'crema',
    floor: 'roble',
    aq: [],
    hist: {},
    gift: '',
    nov: 0,
    who: '',
    tes: {},
    mini: {},
    mus: true,
    pto: 0,
    bus: 0,
    dig: { c: -1, g: [] },
    day: null,
    racha: 0,
    ult: '',
    hook: 'normal',
    hooks: {},
    tips: {},
    own: {},
    fit: FIT0(),
    ords: [],
    odone: 0,
    chest: {},
    t: 0,
    v: 1,
    coins: 0,
    rod: 0,
    bait: { lombriz: 12, camaron: 0, senuelo: 0, almeja: 0, maiz: 0 },
    sel: 'lombriz',
    bag: [],
    album: {},
    hour: 8.2,
    oars: false,
    step: 0,
    mute: false,
  });
  let S = newGame();
  const KEY = 'lago-bruma-1';
  const load = (o) => {
    if (o && o.v === 1) S = { ...S, ...o, bait: { ...S.bait, ...o.bait }, fit: { ...S.fit, ...o.fit } };
  };
  const warnings = new Map();
  function warnSave(kind, reason) {
    const messages = {
      conflict: 'Hay cambios en otra pestaña. Cierra la otra partida antes de elegir cuál conservar.',
      read: 'No se pudo leer el guardado. Se conserva el original.',
      write: 'Comprueba el espacio libre y los permisos de almacenamiento.',
    };
    if (reason) warnings.set(kind, kind + ' sin guardar. ' + messages[reason]);
    else warnings.delete(kind);
    const el = $('saveWarning');
    if(!warnings.size && el.hasAttribute('data-cloud')){
      el.hidden=false;
      el.textContent='Nube · Revisar';
      return;
    }
    el.hidden = !warnings.size;
    el.textContent = reason === 'conflict' ? '⚠ Revisar guardado' : '⚠ Sin guardar · Revisar';
  }
  const gameStore = openLagoStore(KEY, (o) => o?.v === 1, (reason) => warnSave('Partida', reason));
  load(gameStore.value);
  let started = false;
  // La hora de una sala nunca debe sustituir al reloj personal en el guardado.
  let personalClock = null;
  const snapshotSave = () => personalClock?.owner === S ? { ...S, hour: personalClock.hour } : S;
  const app = setupLagoApp({
    key:KEY, store:gameStore, warnings, snapshot:snapshotSave, playing:()=>started,
    freeze:()=>{started=false},
    validFish:id=>FISH.some(f=>f.id===id)
  });
  const save = () => {
    if(!started)return false;
    const data=snapshotSave();
    if(gameStore.write(data)){app.changed();return true}
    if(warnings.has('Partida'))app.recover(data);
    return false;
  };
  addEventListener('storage', (event) => {
    if ((event.key === KEY || event.key === null) && !gameStore.current() && started) app.recover(snapshotSave());
  });

  /* ───────── Ruido y terreno ───────── */
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = sm(x - i),
      v = sm(y - j);
    return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
  }
  function fbm(x, y, o = 4) {
    let s = 0,
      a = 0.5;
    for (let i = 0; i < o; i++) {
      s += a * noise(x, y);
      x = x * 2.03 + 17;
      y = y * 2.03 + 9;
      a *= 0.5;
    }
    return s;
  }
  function ridge(x, y) {
    let s = 0,
      a = 0.55;
    for (let i = 0; i < 5; i++) {
      const n = 1 - Math.abs(noise(x, y) * 2 - 1);
      s += a * n * n;
      x = x * 2.07 + 31;
      y = y * 2.07 + 11;
      a *= 0.46;
    }
    return s;
  }
  const shoreR = (a) => 92 + 11 * Math.sin(2 * a + 0.6) + 7 * Math.sin(3 * a + 1.1) + 3.5 * Math.sin(5 * a + 2);
  const PZ = shoreR(Math.PI / 2),
    FALL = -1.22,
    DECK = 1.5;
  const ISL = [
    { x: -30, z: -22, r: 19, h: 3.4 },
    { x: 36, z: -34, r: 11, h: 2.2 },
  ];
  const fallR = shoreR(FALL),
    fallP = { x: Math.cos(FALL) * fallR, z: Math.sin(FALL) * fallR };
  const IX = 3000,
    iceR = (a) => 66 + 8 * Math.sin(2 * a + 1) + 6 * Math.sin(3 * a + 2.2),
    iceD = (x, z) => Math.hypot(x - IX, z) - iceR(Math.atan2(z, x - IX));
  const onP = (a, d) => ({ x: IX + Math.cos(a) * (iceR(a) + d), z: Math.sin(a) * (iceR(a) + d) }),
    ENTRY = onP(Math.PI / 2, 9),
    CABIN = onP(2.35, 10),
    SHIP = { x: IX - 10, z: -24 };
  function iceH(x, z) {
    const d = iceD(x, z);
    if (d < 0) return 0;
    const u = x - IX;
    let y = 0.13 * Math.min(d, 7) + 1.8 * sm(d / 20) + sm((d - 15) / 42) * (fbm(u * 0.026 + 50, z * 0.026) * 13 - 2.5);
    const m = sm((d - 42) / 115);
    if (m > 0) y += m * (12 + 84 * ridge(u * 0.0095 + 21, z * 0.0095 + 8));
    for (const p of [ENTRY, CABIN]) y = lerp(y, 1, sm(1.7 * (1 - Math.hypot(x - p.x, z - p.z) / 19)) * sm(d / 5));
    return y;
  }
  // Puerto: el nivel del agua queda fijo y es la tierra la que sube o baja con la marea
  const PX = -3000,
    QY = 1.9;
  let tide = 0;
  const coast = (u) => 3 * Math.sin(u * 0.07) + 2 * Math.sin(u * 0.13 + 1);
  function portBase(u, z) {
    const d = z + coast(u),
      b =
        d < 0
          ? -9 * Math.pow(clamp(-d / 55), 1.2)
          : 0.11 * Math.min(d, 16) + 1.1 * sm((d - 12) / 14) + 0.35 * (noise(u * 0.15, z * 0.15) - 0.5) * sm(d / 10),
      q = z > -0.6 ? QY : -5.5 - 3.5 * sm(-z / 40);
    let y = lerp(b, q, sm((u + 15) / 6));
    y += sm((z - 46) / 75) * (10 + 46 * fbm(u * 0.018 + 9, z * 0.018));
    const l = sm((-u - 72) / 28) * sm((z + 62) / 45),
      R = sm((u - 64) / 24) * sm((z + 48) / 40);
    if (l > 0) y = lerp(y, 12 + 17 * ridge(u * 0.03, z * 0.03), l);
    if (R > 0) y = lerp(y, 9 + 13 * ridge(u * 0.03 + 4, z * 0.03), R);
    return y;
  }
  const portDeck = (x, z) => {
    const u = x - PX;
    return (Math.abs(u - 4) < 2.2 && z <= 0.6 && z > -38) || (Math.abs(u - 4) < 6.2 && z <= -34 && z > -42);
  };
  const PRA = { x: -54, z: PZ + 35, r: 27 };
  let praOn = 1;
  /* Río Bruma, Laguna Escondida y Cueva de Cristal */
  const LGN = { x: -207, z: -26, r: 26 },
    RIO = [];
  {
    const q = [
        [-66, 6],
        [-78, 8],
        [-96, 11],
        [-114, 1],
        [-133, 14],
        [-153, 12],
        [-172, -6],
        [-190, -20],
        [-206, -26],
      ],
      w = [7, 7, 6.6, 6.4, 5.2, 4.7, 5.6, 6.6, 7];
    for (let i = 1; i < q.length - 2; i++)
      for (let k = 0; k < 9; k++) {
        const t = k / 9,
          c = (j) =>
            0.5 *
            (2 * q[i][j] +
              (q[i + 1][j] - q[i - 1][j]) * t +
              (2 * q[i - 1][j] - 5 * q[i][j] + 4 * q[i + 1][j] - q[i + 2][j]) * t * t +
              (3 * q[i][j] - q[i - 1][j] - 3 * q[i + 1][j] + q[i + 2][j]) * t * t * t);
        RIO.push([c(0), c(1), lerp(w[i], w[i + 1], t), 0, 0]);
      }
    for (let i = 0; i < RIO.length; i++) {
      const a = RIO[Math.max(0, i - 1)],
        b = RIO[Math.min(RIO.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      RIO[i][3] = (b[0] - a[0]) / l;
      RIO[i][4] = (b[1] - a[1]) / l;
    }
  }
  let rioI = 0;
  function rioQ(x, z) {
    if (x > -76 || x < -252 || z < -74 || z > 64) return 99;
    let m = Math.hypot(x - LGN.x, z - LGN.z) - LGN.r;
    rioI = 99;
    for (let i = 0; i < RIO.length; i++) {
      const p = RIO[i],
        d = Math.hypot(x - p[0], z - p[1]) - p[2];
      if (d < m) {
        m = d;
        rioI = i;
      }
    }
    return m;
  }
  const CUU = { x: Math.cos(FALL), z: Math.sin(FALL) },
    cuD = (x, z) => x * CUU.x + z * CUU.z - fallR,
    cuL = (x, z) => -x * CUU.z + z * CUU.x,
    cuP = (d, l) => [(fallR + d) * CUU.x - l * CUU.z, (fallR + d) * CUU.z + l * CUU.x];
  function cueQ(x, z) {
    if (z > -60 || z < -150 || x < 0 || x > 90) return 99;
    const d = cuD(x, z),
      l = cuL(x, z);
    let q = Math.hypot(d - 37, l) - 17;
    if (d > -5 && d < 30) q = Math.min(q, Math.abs(l) - 4.5);
    return q;
  }
  const BRI = (() => {
      const p = RIO[15];
      return { x: p[0], z: p[1], nx: -p[4], nz: p[3], L: p[2] + 5.5 };
    })(),
    puente = (x, z) => {
      if (x > -76 || x < -140) return 0;
      const a = x - BRI.x,
        b = z - BRI.z,
        u = a * BRI.nx + b * BRI.nz,
        t = a * BRI.nz - b * BRI.nx;
      return Math.abs(t) < 1.35 && Math.abs(u) < BRI.L ? 0.95 + 2.5 * Math.cos(((u / BRI.L) * Math.PI) / 2) : 0;
    };
  function height(x, z) {
    if(Math.abs(x-1100)<140 && Math.abs(z)<250)return 1.5;
    if (z < -12000) return ferH(x, z);
    if (z < -7000) return pirH(x, z);
    if (z < -1500) return brv.en && x < -9 ? islaH(brv.en, x - IX0, z - MZ - PV) : -30;
    let h = heightP(x, z);
    if (!praOn || x < -1500 || x > 1500 || z > 1500) return h;
    const q = rioQ(x, z);
    if (q < 40) {
      if (q < 0) {
        const w = rioI < 99 ? RIO[rioI][2] : LGN.r * 0.42;
        h = Math.min(h, -0.12 - (rioI < 99 ? 2.5 : 4.2) * Math.pow(clamp(-q / w), 0.75));
      } else {
        const b = 0.11 * Math.min(q, 9) + 0.7 * sm((q - 2) / 11) + 0.12 * (noise(x * 0.2, z * 0.2) - 0.5) * sm(q / 3);
        h = Math.min(h, lerp(b, h, sm((q - 11) / 27)));
      }
    }
    const c = cueQ(x, z);
    if (c < 1.5) {
      const d = cuD(x, z),
        l = cuL(x, z),
        k = Math.hypot(d - 37, l);
      let f = 9;
      if (k < 17.6) f = k < 10.5 ? -0.3 - 3.3 * Math.pow(1 - k / 10.5, 0.6) : -0.3 + ((k - 10.5) / 6.5) * 1.25;
      if (d < 30 && Math.abs(l) < 5.2) f = Math.min(f, -2.7 + 2.3 * Math.pow(Math.min(1, Math.abs(l) / 4.5), 3));
      if (c > 0) f = Math.max(f, -0.35);
      h = c < 0 ? Math.min(h, f) : Math.min(h, lerp(f, Math.max(h, f), sm(c / 1.5)));
    }
    return h;
  }
  function heightP(x, z) {
    if (praOn && x < 1 && x > -104 && z > 60 && z < 200) {
      const q = 1 - Math.hypot(x - PRA.x, z - PRA.z) / 46;
      if (q > 0) return lerp(height0(x, z), 5.1 + 0.35 * noise(x * 0.09, z * 0.09), sm(q * 2.3));
    }
    return height0(x, z);
  }
  function height0(x, z) {
    if (z > 1500) return 0;
    if (x < -1500) return portBase(x - PX, z) - tide;
    if (x > 1500) return iceH(x, z);
    const r = Math.hypot(x, z),
      a = Math.atan2(z, x),
      R = shoreR(a),
      d = r - R;
    let y;
    if (d < 0) {
      y = -9 * Math.pow(clamp(-d / 30), 1.4);
      for (const i of ISL) {
        const k = 1 - Math.hypot(x - i.x, z - i.z) / i.r;
        if (k > 0) y = lerp(y, i.h * (0.75 + 0.5 * noise(x * 0.2, z * 0.2)), sm(k * 1.7));
      }
      return y;
    }
    y = 0.1 * Math.min(d, 8) + 2.2 * sm(d / 22) + sm((d - 14) / 50) * (fbm(x * 0.022, z * 0.022) * 13 - 2.5);
    const m = sm((d - 66) / 135);
    if (m > 0) y += m * (14 + 118 * ridge(x * 0.0088 + 3, z * 0.0088 + 5));
    const w = sm(1.7 * (1 - Math.hypot(x, z - PZ - 11) / 36)) * sm(d / 3.5);
    y = lerp(y, 1.35, w);
    const lat = Math.abs(adiff(a, FALL)) * R;
    if (lat < 44) {
      const q = noise(x * 0.13 + 3, z * 0.13);
      y +=
        sm(1.35 * (1 - lat / (36 + 8 * q))) *
        (21 + 13 * q) *
        (0.45 * sm((d - 2 - q * 4) / 6) + 0.55 * sm((d - 7 - q * 7) / 9));
      if (d > 1) y -= 2.2 * sm(1 - lat / 6) * sm((d - 1) / 3);
    }
    return y;
  }
  const PTZ = -9000,
    PIX = {
      mt: [-6, -52],
      vil: [-26, 22],
      frt: [60, 12],
      cra: [-58, -12],
      lag: [28, -14],
      equis: [50, -46],
      nav: [10, 74],
    },
    CRA = Math.atan2(34, 32);
  const naH = (q) => (q < 6 ? 4.9 : 4.9 * Math.sqrt(Math.max(0.002, 1 - ((q - 6) / 11.8) ** 2))),
    naD = (q) => (q < -8.6 ? 5.2 : q < -5 ? lerp(5.2, 3, (q + 8.6) / 3.6) : 3);
  function pirH(x, z) {
    const u = x,
      v = z - PTZ,
      R = Math.hypot(u, v),
      a = Math.atan2(v, u),
      t = Math.min(
        93 + 7 * Math.sin(2 * a + 0.5) + 5 * Math.sin(3 * a + 1) + 3 * Math.sin(5 * a) - R,
        Math.hypot(u - 4, v - 84) - 36,
      );
    if (t < 0) return Math.max(-8, t * 0.3);
    let h =
      0.95 * sm(t / 5) + 1.9 * sm((t - 7) / 24) + (fbm(u * 0.035 + 20, v * 0.035 + 3) * 5.4 - 2.3) * sm((t - 14) / 22);
    const m = Math.hypot(u - PIX.mt[0], v - PIX.mt[1]);
    h += 24 * sm((41 - m) / 34);
    for (const [k, r, y] of [
      [PIX.vil, 20, 2.5],
      [PIX.frt, 19, 3],
      [PIX.cra, 20, 2.8],
      [PIX.equis, 10, 3.4],
      [[2, 38], 12, 1.5],
    ])
      h = lerp(h, y, sm(1.8 * (1 - Math.hypot(u - k[0], v - k[1]) / r)) * sm(t / 7));
    const q = Math.hypot(u - PIX.lag[0], v - PIX.lag[1]) / 11;
    if (q < 1.7) h = q < 1 ? -0.1 - 2.6 * (1 - q * q) : lerp(-0.1, h, sm((q - 1) / 0.7));
    return h;
  }
  let pueE = null;
  const pueY = (k) => {
    pueE = pueE || [-1, 1].map((q) => pirH(PIX.lag[0] + q * 15.5, PTZ + PIX.lag[1]) + 0.05);
    return lerp(pueE[0], pueE[1], (k + 1) / 2) - (1 - k * k) * 0.9;
  };
  // pisos hechos por la gente: muelle, barco, puente, fuerte
  function pisoP(x, z) {
    const u = x,
      v = z - PTZ;
    if (Math.abs(u) < 1.7 && v > 43 && v < 74) return 1.5;
    if (v > 72 && v <= 77 && Math.abs(u) < 3.4) return 1.5;
    const nu = u - PIX.nav[0],
      q = v - PIX.nav[1];
    if (Math.abs(v - 68) < 0.95 && u >= 1.2 && u < 4.75) return lerp(1.5, 4, clamp((u - 1.5) / 3));
    if (Math.abs(v - 68) < 0.95 && u >= 4.75 && nu < -3.6) return lerp(4, 3, clamp((u - 5.1) / 1.2));
    if (q > -15 && q < 16.2 && Math.abs(nu) < naH(q) - 0.5) {
      if (q > -8.7 && q < -5 && Math.abs(nu) > 1.3) return q < -7.9 ? null : q > -5.6 ? 3 : null;
      return naD(q);
    }
    if (Math.abs(v - PIX.lag[1]) < 1.05 && Math.abs(u - PIX.lag[0]) < 15.5) {
      const k = (u - PIX.lag[0]) / 15.5;
      return pueY(k);
    }
    const fu = u - PIX.frt[0],
      fv = v - PIX.frt[1];
    if (Math.hypot(fu, fv) < 11.3) return 8;
    if (Math.abs(fv) < 1.8 && fu <= -11 && fu > -20) return lerp(3, 8, (fu + 20) / 9);
    return null;
  }
  const craW = (u, v) => {
      const a = u - PIX.cra[0],
        b = v - PIX.cra[1],
        R = Math.hypot(a, b);
      return R > 10.9 && R < 14.2 && Math.abs(((Math.atan2(b, a) - CRA + TAU * 1.5) % TAU) - Math.PI) > 0.3;
    },
    frtW = (u, v) => {
      const R = Math.hypot(u - PIX.frt[0], v - PIX.frt[1]);
      return R >= 11.3 && R < 12.9 && !(Math.abs(v - PIX.frt[1]) < 1.8 && u < PIX.frt[0]);
    },
    casW = (x, z) => {
      const u = x - PIX.nav[0],
        q = z - PTZ - PIX.nav[1];
      return q > -17 && q < 18.4 && Math.abs(u) < naH(q) + 0.8;
    };
  const FZ = -15000,
    FRE = [],
    FPU = {
      patos: [-12, 46, 1],
      latas: [-12, 34, 1],
      globos: [-12, 22, 1],
      topos: [-12, 10, 1],
      basquet: [12, 46, -1],
      agua: [12, 34, -1],
      premios: [12, 22, -1],
      comida: [12, 10, -1],
      ruleta: [-7.5, -6, 0],
      mazo: [7.5, -6, 0],
    };
  for (const k in FPU) {
    const q = FPU[k];
    FPU[k] = { k, u: q[0], v: q[1], a: (q[2] * Math.PI) / 2 };
    if (k !== 'mazo') FRE.push([q[0], q[1], (q[2] * Math.PI) / 2, k === 'ruleta' ? 2 : 3.5, -3.9, 1.5]);
  }
  FRE.push(
    [-46, 26, 0, 11.4, -8.2, 8.2],
    [-44, -18, 0, 5, -2.6, 2.6],
    [-22, -64, 0, 6.2, -4.6, 4.6],
    [4, -57, 0, 13.4, -3.2, 3.2],
    [27.4, 2, 0, 1.5, -9, 9],
  );
  function ferH(x, z) {
    const u = x,
      v = z - FZ,
      R = Math.hypot(u, v),
      a = Math.atan2(v, u),
      t = 91 + 5 * Math.sin(2 * a) + 4 * Math.sin(3 * a + 1) - R;
    return t < 0
      ? Math.max(-8, t * 0.3)
      : 2.1 * sm(t / 10) +
          (fbm(u * 0.06 + 9, v * 0.06) * 2.4 - 0.9) *
            sm((R - 76) / 6) *
            sm(t / 6) *
            (v > 0 ? sm((Math.abs(u) - 3) / 6) : 1);
  }
  const pisoF = (x, z) => {
      const v = z - FZ;
      return (Math.abs(x) < 1.95 && v > 79 && v < 104) || (Math.abs(x) < 5 && v >= 102 && v < 108) ? 2.2 : null;
    },
    ferW = (u, v) => {
      if (Math.hypot(u, v + 24) < 8.3) return 1;
      for (const q of FRE) {
        const a = u - q[0],
          b = v - q[1],
          c = Math.cos(q[2]),
          n = Math.sin(q[2]),
          x = a * c - b * n,
          z = a * n + b * c;
        if (Math.abs(x) < q[3] + 0.3 && z > q[4] - 0.3 && z < q[5] + 0.3) return 1;
      }
      return 0;
    };
  let brv = { en: 0 };
  const MZ = -4000,
    MD = 3.2,
    anchoB = (z) => (z < 4 ? 4.9 : 4.9 * Math.sqrt(Math.max(0, 1 - ((z - 4) / 14.2) ** 2))),
    PV = 5.5,
    IX0 = -36,
    DEST = [
      null,
      { n: 'El Faro', c: 'El Faro', x: -300, z: 330, g: -14 },
      { n: 'El Naufragio', c: 'El Naufragio', x: 340, z: 260, g: -15 },
      { n: 'La Isla Dormida', c: 'La Isla Dormida', x: 30, z: -430, g: -19 },
    ],
    isS = [[], [], [], []],
    islaH = (e, u, v) => {
      const R = Math.hypot(u, v),
        a = Math.atan2(v, u);
      if (e === 3) {
        const q = ((u - 8) / 10.5) ** 2 + (v / 20) ** 2;
        return q < 1 ? 3.5 * Math.sqrt(1 - q) - 0.3 : -1.5 - Math.min(6, (q - 1) * 4);
      }
      const B =
          e === 1
            ? 26 + 1.8 * Math.sin(a * 3 + 0.6) + 1.2 * Math.sin(a * 5 + 1)
            : 25 + 2.2 * Math.sin(a * 2 + 1) + 1.4 * Math.sin(a * 5),
        t = B - R;
      if (t < 0) return Math.max(-6, t * 0.42);
      if (e === 1) {
        const n = 0.3 * Math.sin(u * 0.5) * Math.cos(v * 0.43) * sm(t / 6) * sm((R - 9) / 3);
        return 1.3 * sm(t / 3.4) + 5.7 * sm((t - 4) / 12) + n;
      }
      return 1.25 * sm(t / 4) + (0.5 + 0.45 * Math.sin(u * 0.31 + 1) * Math.cos(v * 0.37)) * sm((t - 4) / 6);
    },
    torreA = (u, v) => (Math.atan2(v, u) + TAU * 2) % TAU,
    pisa = (x, z) => {
      const q = z - MZ;
      if (q > -17 && q < 18.6 && Math.abs(x) < 5.02) {
        if (x > -3.1 && x < -1.85 && q > -6.35 && q < -2.2) return MD + 3.08 * clamp((-2.2 - q) / 4);
        if (Math.abs(x) < 2.85 && q > -7.75 && q <= -6.25) return MD + 3.08;
        if (brv.en && Math.abs(q - PV) < 0.95 && x < -3.3) return MD + 1.12 * clamp((-3.3 - x) / 1.5);
        return cub0(x, z) ? MD : null;
      }
      const e = brv.en;
      if (!e) return null;
      const g = DEST[e].g,
        u = x - IX0,
        v = q - PV;
      if (Math.abs(v) < 0.95 && x > g && x < -4.9)
        return lerp(MD + 1.12, islaH(e, g - IX0 - 0.3, 0), (-4.9 - x) / (-4.9 - g));
      for (const k of isS[e]) if ((u - k[0]) ** 2 + (v - k[1]) ** 2 < (k[2] + 0.32) ** 2) return null;
      const h = islaH(e, u, v);
      if (e === 1) {
        const R = Math.hypot(u, v);
        if (R < 2.6) return null;
        if (R < 4.15) {
          const a = torreA(u, v);
          return 7 + 7.6 * clamp(a / 4.6);
        }
      }
      if (e === 2 && v < -3 && v > -19.5 && Math.abs(u + 3) < 3.3 * Math.sqrt(clamp((v + 20) / 9))) {
        return Math.max(h, 1.6 + (-3 - v) * 0.31);
      }
      return h > (e === 3 ? 0.75 : 0.12) ? h : null;
    },
    cubierta = (x, z) => pisa(x, z) !== null,
    cub0 = (x, z) => {
      const q = z - MZ;
      return q > -15.4 && q < 15.6 && Math.abs(x) < anchoB(q) - 0.62 && !(Math.abs(x) < 3.2 && q > -12.9 && q < -6.2);
    };
  const onDeck = (x, z) =>
    z < -12000
      ? pisoF(x, z) !== null
      : z < -7000
        ? pisoP(x, z) !== null
        : z < -1500
          ? cubierta(x, z)
          : x < -1500
            ? portDeck(x, z)
            : (Math.abs(x) < 2.1 && z < PZ + 5 && z > PZ - 33) || (Math.abs(x) < 6.1 && z <= PZ - 29 && z > PZ - 37);
  // rampas de nieve: [x, z, rumbo]
  const RAMP = [
    [IX + 38, 2, 2.9],
    [IX - 26, -4, 0.3],
    [IX - 30, 26, 1.9],
  ].map(([x, z, a]) => ({ x, z, a, s: Math.sin(a), c: Math.cos(a) }));
  const rampY = (x, z) => {
    for (const q of RAMP) {
      const a = x - q.x,
        b = z - q.z,
        f = a * q.s + b * q.c,
        l = a * q.c - b * q.s;
      if (Math.abs(l) < 1.7 && f > -2.6 && f < 1.4) return ((f + 2.6) / 4) * 1.15;
    }
    return 0;
  };
  const ground = (x, z) =>
    z < -12000
      ? (pisoF(x, z) ?? ferH(x, z))
      : z < -7000
        ? (pisoP(x, z) ?? pirH(x, z))
        : onDeck(x, z)
          ? z < -1500
            ? pisa(x, z)
            : x < -1500
              ? QY - tide
              : DECK
          : x > 1500
            ? height(x, z) + rampY(x, z)
            : Math.max(height(x, z), puente(x, z) || -99);
  const landD = (x, z) => Math.hypot(x, z) - shoreR(Math.atan2(z, x));
  const START = { x: 44, z: PZ + 58 };
  const pathPts = [];
  {
    const c = [
      [START.x + 8, START.z + 10],
      [START.x, START.z],
      [30, PZ + 46],
      [24, PZ + 36],
      [8, PZ + 27],
      [1, PZ + 16],
      [0, PZ + 4],
    ];
    for (let i = 0; i < c.length - 1; i++)
      for (let k = 0; k < 10; k++)
        pathPts.push([
          lerp(c[i][0], c[i + 1][0], k / 10) + Math.sin((i * 10 + k) * 0.5) * 0.8,
          lerp(c[i][1], c[i + 1][1], k / 10),
        ]);
  }
  const pathD = (x, z) => {
    let m = 1e9;
    for (const p of pathPts) {
      const q = (x - p[0]) ** 2 + (z - p[1]) ** 2;
      if (q < m) m = q;
    }
    return Math.sqrt(m);
  };

  const path2 = [];
  {
    const c = [
      [-2, PZ + 14],
      [-14, PZ + 14.5],
      [-26, PZ + 19],
      [-36, PZ + 27],
      [-46, PZ + 33],
    ];
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 8; k++)
        path2.push([
          lerp(c[i][0], c[i + 1][0], k / 8),
          lerp(c[i][1], c[i + 1][1], k / 8) + Math.sin((i * 8 + k) * 0.6) * 0.5,
        ]);
  }
  const path2D = (x, z) => {
    let m = 1e9;
    for (const p of path2) m = Math.min(m, (x - p[0]) ** 2 + (z - p[1]) ** 2);
    return Math.sqrt(m);
  };

  function boot() {
    /* ───────── Render base ───────── */
    const canvas = $('c'),
      rend = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const phone = matchMedia('(pointer:coarse)').matches;
    const filtering=Math.min(8,rend.capabilities.getMaxAnisotropy());
    let renderScale=1;
    function pixelRatio(){
      const compact=phone && Math.min(innerWidth,innerHeight)<600;
      const native=devicePixelRatio||1;
      // Limitar el total de píxeles en vez de tratar una tableta como un teléfono.
      const budget=Math.sqrt(4200000/Math.max(1,innerWidth*innerHeight));
      const target=compact?Math.min(native,1.4):Math.min(2,Math.max(1.15,native));
      return Math.max(.5,Math.min(budget,target*renderScale));
    }
    rend.setPixelRatio(pixelRatio());
    rend.shadowMap.enabled = true;
    rend.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(52, 1, 0.2, 1400);
    scene.fog = new T.Fog(0xbfe8f2, 70, 560);
    const U = { time: { value: 0 }, rain: { value: 0 }, feet: { value: new T.Vector2(999, 999) } };
    const C = (h) => new T.Color(h),
      V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const grad = (vals, lin) => {
      const t = new T.DataTexture(new Uint8Array(vals.map((v) => v * 255)), vals.length, 1, T.RedFormat);
      t.minFilter = t.magFilter = lin ? T.LinearFilter : T.NearestFilter;
      t.needsUpdate = true;
      return t;
    };
    const G3 = grad([0.3, 0.36, 0.5, 0.68, 0.86, 0.97, 1, 1], 1),
      GL = grad([0.2, 0.3, 0.5, 0.62, 0.86, 0.96, 1, 1], 1);
    const brush = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#ececec';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1500; i++) {
        const v = (205 + rnd() * 50) | 0,
          x = rnd() * 512,
          y = rnd() * 512,
          a = -0.5 + rnd() * 0.7,
          w = 20 + rnd() * 46;
        g.strokeStyle = `rgba(${v},${v},${v},.33)`;
        g.lineWidth = 4 + rnd() * 11;
        g.lineCap = 'round';
        for (const ox of [-512, 0, 512])
          for (const oy of [-512, 0, 512]) {
            if (x + ox < -70 || x + ox > 582 || y + oy < -70 || y + oy > 582) continue;
            g.beginPath();
            g.moveTo(x + ox, y + oy);
            g.quadraticCurveTo(x + ox + w * 0.5, y + oy + w * a - 6, x + ox + w, y + oy + w * a);
            g.stroke();
          }
      }
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = filtering;
      return t;
    })();

    /* Geometría combinada con color por vértice: pocas llamadas de dibujo */
    const E3 = new T.Euler();
    const P = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => ({
      g,
      c: C(c),
      m: new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(E3.set(rx, ry, rz)), V(sx, sy, sz)),
    });
    const at = (parts, x, y, z, ry = 0, s = 1) => {
      const M = P(null, 0, x, y, z, 0, ry, 0, s).m;
      return parts.map((p) => ({ g: p.g, c: p.c, m: M.clone().multiply(p.m) }));
    };
    let MT = 1;
    const hslT = { h: 0, s: 0, l: 0 };
    function kindOf(p) {
      const g = p.g;
      p.c.getHSL(hslT, T.SRGBColorSpace);
      const { h, s, l } = hslT;
      if (g.type === 'ExtrudeGeometry') return l > 0.8 ? 4 : 5;
      if (l > 0.82) return 4;
      if (s < 0.17 && l > 0.36) return 3;
      if (h > 0.02 && h < 0.135 && s > 0.16 && s < 0.72 && l > 0.16 && l < 0.7) return 2;
      return 6;
    }
    function merge(parts) {
      const pos = [],
        nor = [],
        col = [],
        det = MT ? [] : null;
      let sd = 0;
      for (const p of parts) {
        if (det) {
          const g = p.g.index ? p.g.toNonIndexed() : p.g,
            a = g.attributes.position,
            e = p.m.elements,
            sx = Math.hypot(e[0], e[1], e[2]),
            sy = Math.hypot(e[4], e[5], e[6]),
            sz = Math.hypot(e[8], e[9], e[10]),
            k = kindOf(p);
          g.computeBoundingBox();
          const b = g.boundingBox,
            L = [(b.max.x - b.min.x) * sx, (b.max.y - b.min.y) * sy, (b.max.z - b.min.z) * sz],
            m = k === 5 ? 0 : L[0] >= L[1] && L[0] >= L[2] ? 0 : L[1] >= L[2] ? 1 : 2,
            q = (e[12] * 1.7 + e[13] * 3.1 + e[14] * 2.3 + (sd += 0.37)) % 1,
            w = k + Math.abs(q) * 0.9;
          for (let i = 0; i < a.count; i++) {
            const v = [a.getX(i) * sx, a.getY(i) * sy, a.getZ(i) * sz];
            det.push(v[m], v[(m + 1) % 3], v[(m + 2) % 3], w);
          }
        }
        const g = (p.g.index ? p.g.toNonIndexed() : p.g.clone()).applyMatrix4(p.m),
          a = g.attributes.position,
          n = g.attributes.normal;
        for (let i = 0; i < a.count; i++) {
          pos.push(a.getX(i), a.getY(i), a.getZ(i));
          nor.push(n.getX(i), n.getY(i), n.getZ(i));
          col.push(p.c.r, p.c.g, p.c.b);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      if (det) g.setAttribute('dt', new T.Float32BufferAttribute(det, 4));
      return g;
    }
    const box = (w, h, d) => new T.BoxGeometry(w, h, d),
      cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n),
      ball = (r, n = 14) => new T.SphereGeometry(r, n, Math.max(6, (n * 0.7) | 0)),
      cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n),
      lathe = (p, n = 16) =>
        new T.LatheGeometry(
          p.map((q) => new T.Vector2(q[0], q[1])),
          n,
        ),
      prism = (w, h, d) => {
        const s = new T.Shape();
        s.moveTo(-w / 2, 0);
        s.lineTo(w / 2, 0);
        s.lineTo(0, h);
        s.closePath();
        const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
        g.translate(0, 0, -d / 2);
        return g;
      };
    const uDet = { value: 1 },
      VN = `float hD(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nD(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hD(i),hD(i+vec2(1,0)),f.x),mix(hD(i+vec2(0,1)),hD(i+vec2(1,1)),f.x),f.y);}\n`;
    const rico = (mat, uB) => {
      mat.onBeforeCompile = (s) => {
        s.uniforms.uDet = uDet;
        s.uniforms.uB = uB || { value: 0 };
        s.vertexShader =
          'attribute vec4 dt;varying vec4 vD;varying vec3 wN,wP;uniform float uB;\n' +
          s.vertexShader
            .replace(
              '#include <beginnormal_vertex>',
              `#include <beginnormal_vertex>
  ${uB ? 'float bk=uB*(1.-smoothstep(-.27,-.1,position.y));float bc=cos(bk),bs=sin(bk);objectNormal.yz=mat2(bc,bs,-bs,bc)*objectNormal.yz;' : ''}`,
            )
            .replace(
              '#include <begin_vertex>',
              `vec3 transformed=position;${uB ? 'transformed.y+=.18;transformed.yz=mat2(bc,bs,-bs,bc)*transformed.yz;transformed.y-=.18;' : ''}
  vD=dt;vec4 w0=vec4(transformed,1.);vec3 n0=normal;
  #ifdef USE_INSTANCING
  w0=instanceMatrix*w0;n0=mat3(instanceMatrix)*n0;
  #endif
  wP=(modelMatrix*w0).xyz;wN=mat3(modelMatrix)*n0;`,
            );
        s.fragmentShader =
          'varying vec4 vD;varying vec3 wN,wP;uniform float uDet;' +
          VN +
          s.fragmentShader
            .replace(
              '#include <color_fragment>',
              `#include <color_fragment>
  {float ds=distance(cameraPosition,wP),fd=uDet*(1.-smoothstep(22.,64.,ds));if(fd>.01&&vD.w>1.5){float k=floor(vD.w),sd=fract(vD.w)*41.;vec3 c=diffuseColor.rgb,o=c;vec3 n=normalize(wN);
   if(k<2.5){float a=vD.x,b=vD.y+vD.z*1.13;float g=nD(vec2(a*1.1+sd,b*13.+nD(vec2(a*2.2,b*3.+sd))*2.2)),f=nD(vec2(a*4.+sd*3.,b*52.)),t=nD(vec2(a*.45+sd*5.,sd));c*=.72+.42*g+.16*f;c*=.86+.3*t;c*=1.-.42*smoothstep(.2,.06,g);c=mix(c,c*vec3(1.12,1.05,.92),t);float ms=nD(wP.xz*2.7+wP.y)*smoothstep(.75,.98,n.y)*step(-1500.,wP.z)*step(wP.z,1500.)*step(wP.x,1500.);c=mix(c,vec3(.17,.3,.09),smoothstep(.8,.95,ms)*.5);}
   else if(k<3.5){vec3 p=vD.xyz+sd;float g=nD(p.xy*2.3+p.z*1.7),h=nD(p.yz*7.+p.x*5.),q=nD(p.xz*19.+p.y*13.);c*=.68+.34*g+.22*h+.12*q;c*=1.-.35*smoothstep(.07,.0,abs(g-.5));float ms=nD(wP.xz*1.3+3.)*.6+nD(wP.xz*5.)*.4;c=mix(c,vec3(.16,.31,.08)*(.7+.6*h),smoothstep(.5,.9,n.y)*smoothstep(.42,.62,ms)*.85*step(wP.z,1500.)*step(wP.x,1500.));}
   else if(k<4.5){float g=nD(vD.xy*1.6+vD.z*1.9+sd),h=nD(vD.xy*9.+vD.zx*7.);c*=.87+.13*g+.07*h;}
   else if(k<5.5){float rw=vD.y*3.4,ro=floor(rw),fr=fract(rw),cx=vD.z*2.7+mod(ro,2.)*.5+sd,ci=floor(cx),fc=abs(fract(cx)-.5);float t=hD(vec2(ro,ci)+sd);c*=.78+.36*t;c*=1.-.5*smoothstep(.8,1.,fr);c*=1.-.4*smoothstep(.42,.5,fc);c*=.86+.22*(1.-fr);c*=.92+.14*nD(vec2(cx*6.,rw*5.));}
   else{float g=nD(vD.xy*2.4+vD.z*2.1+sd),h=nD(vD.xy*14.+vD.z*11.);c*=.86+.16*g+.09*h;}
   diffuseColor.rgb=mix(o,c,fd);}}`,
            )
            .replace(
              '#include <opaque_fragment>',
              `{vec3 vv=normalize(vViewPosition);float rf=pow(1.-clamp(dot(vv,normalize(normal)),0.,1.),3.);outgoingLight+=outgoingLight*rf*.35;}
  #include <opaque_fragment>`,
            );
      };
      mat.customProgramCacheKey = () => 'rico' + (uB ? 1 : 0) + mat.side;
      return mat;
    };
    const toon = rico(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 })),
      toon2 = rico(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide }));
    const tierraMat = (nieve) => {
      const tm = new T.MeshToonMaterial({ vertexColors: true, map: brush, gradientMap: GL });
      tm.onBeforeCompile = (s) => {
        s.uniforms.uDet = uDet;
        s.uniforms.uT = U.time;
        s.vertexShader =
          'varying vec3 wP;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;',
          );
        s.fragmentShader =
          'varying vec3 wP;uniform float uDet,uT;' +
          VN +
          `vec2 celD(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float h=hD(i+g);vec2 o=g+.5+.4*vec2(sin(h*40.),cos(h*71.))-f;float d=dot(o,o);if(d<a){a=d;id=h;}}return vec2(sqrt(a),id);}\n` +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
  {float ds=distance(cameraPosition,wP),fd=uDet*(1.-smoothstep(26.,85.,ds));vec3 c=diffuseColor.rgb,o=c;vec2 q=wP.xz;q.y+=wP.z<-12000.?15000.:wP.z<-7000.?9000.:wP.z<-1500.?4000.:0.;q.x+=wP.x>1500.?-3000.:wP.x<-1500.?3000.:0.;float gr=smoothstep(1.02,1.35,vColor.g/max(vColor.r,.001));
   if(fd>.01){float a=nD(q*.9),b=nD(q*3.7+7.),e=nD(vec2(q.x*17.+q.y*4.,q.y*17.-q.x*4.));
    if(wP.y>-.02){vec3 pasto=c*(.72+.3*a+.2*b+.2*e);pasto=mix(pasto,pasto*vec3(1.25,1.08,.6),smoothstep(.55,.85,nD(q*.33+20.))*.5);vec2 pc=celD(q*2.6);float pi=smoothstep(.3,.16,pc.x)*step(.7,pc.y);vec3 tierra=c*(.76+.26*b+.24*e);tierra=mix(tierra,vec3(.5,.46,.42)*(.6+.6*pc.y),pi*.42);c=mix(tierra,pasto,gr);}
    else{vec2 pc=celD(q*1.35+nD(q)*.4);float ed=smoothstep(.62,.3,pc.x);vec3 pd=mix(vec3(.42,.4,.33),vec3(.75,.68,.5),pc.y)*(.75+.4*nD(q*11.));c=mix(c*(.8+.3*b),pd,ed*.75);
     vec2 w=q*.85;float t=uT*.5;float k1=nD(w+vec2(t,t*.6)),k2=nD(w*1.3-vec2(t*.8,-t*.5)+9.);float ca=pow(1.-abs(k1-k2),14.);c+=vec3(.55,.62,.42)*ca*smoothstep(-5.5,-.3,wP.y);}}
   diffuseColor.rgb=mix(o,c,fd);}`,
          );
      };
      if (nieve) return new T.MeshToonMaterial({ vertexColors: true, map: brush, gradientMap: GL });
      tm.customProgramCacheKey = () => 'tierra';
      return tm;
    };
    // rodillas y codos: la pieza se dobla en vez de moverse tiesa
    const joint = (g) => {
      const u = { value: 0 };
      g.traverse((o) => {
        if (!o.isMesh) return;
        if (o.material === toon) {
          o.material = rico(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 }), u);
        } else if (o.material.color && o.material.side === T.BackSide) {
          const w = 0.012,
            m = new T.MeshBasicMaterial({ color: 0x2b3a3d, side: T.BackSide });
          m.onBeforeCompile = (s) => {
            s.uniforms.uB = u;
            s.vertexShader =
              'uniform float uB;\n' +
              s.vertexShader.replace(
                '#include <begin_vertex>',
                `float bk=uB*(1.-smoothstep(-.27,-.1,position.y));float bc=cos(bk),bs=sin(bk);vec3 transformed=position+normal*${w};transformed.y+=.18;transformed.yz=mat2(bc,bs,-bs,bc)*transformed.yz;transformed.y-=.18;`,
              );
          };
          m.customProgramCacheKey = () => 'oj';
          o.material = m;
        }
      });
      return u;
    };
    const outMat = (w) => {
      const m = new T.MeshBasicMaterial({ color: 0x2b3a3d, side: T.BackSide });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace(
          '#include <begin_vertex>',
          `vec3 transformed=position+normal*${(w * 0.5).toFixed(4)};`,
        );
      };
      m.customProgramCacheKey = () => 'o' + w;
      return m;
    };
    const OUT = outMat(0.022),
      OUT2 = outMat(0.05);
    const mk = (parts, line, mat = toon) => {
      const g = merge(parts),
        m = new T.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      if (line) m.add(new T.Mesh(g, line));
      return m;
    };
    const sway = (mat, amp, key) => {
      mat.onBeforeCompile = (s) => {
        s.uniforms.uT = U.time;
        s.uniforms.uFeet = U.feet;
        s.uniforms.uWeather = U.rain;
        s.vertexShader =
          'uniform float uT,uWeather; uniform vec2 uFeet;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            `vec3 transformed=position;
  #ifdef USE_INSTANCING
  vec3 ip=instanceMatrix[3].xyz;float rf=(.5+.78*smoothstep(-.2,1.,sin(uT*.42+ip.x*.035+ip.z*.02)))*(1.+.55*uWeather)*${still ? '0.' : '1.'};
  float wv=(sin(uT*1.6+ip.x*.13+ip.z*.17)+.5*sin(uT*3.7+ip.x*.5+ip.z*.3+position.x*2.))*rf;transformed.y+=${key === 'hoja' || key === 'leaf' ? '.035' : '0.'}*sin(uT*3.1+position.x*3.+position.z*2.+ip.x)*rf;transformed.x+=wv*${amp}*position.y;transformed.z+=wv*${amp}*.6*position.y;
  #ifdef USE_COLOR
    float tip=smoothstep(.02,${key === 'grass' ? '.38' : '4.2'},position.y);
    vColor.rgb*=mix(vec3(.72,.82,.88),vec3(1.13,1.055,.93),tip);
    vColor.rgb+=vec3(.047,.031,.008)*tip*max(0.,wv)*(1.-uWeather);
  #endif
  ${key === 'grass' ? `
  vec2 delta=ip.xz-uFeet;
  float push=(1.-smoothstep(.12,.95,length(delta)))*position.y;
  transformed.xz+=vec2(dot(instanceMatrix[0].xz,delta),dot(instanceMatrix[2].xz,delta))*push*1.45;
  transformed.y-=push*.62;` : ''}
  #endif`,
          );
        if (key === 'grass')
          s.fragmentShader = s.fragmentShader.replace(
            '#include <normal_fragment_begin>',
            'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
          );
      };
      mat.customProgramCacheKey = () => key;
      return mat;
    };

    /* ───────── Terreno ───────── */
    {
      const A = 400,
        rings = [];
      for (let i = 0; i <= 34; i++) rings.push(['k', i / 34]);
      for (let d = 1; d < 70; d += 1 + d * 0.022) rings.push(['d', d]);
      for (let d = 72; d < 430; d += 5 + (d - 72) * 0.02) rings.push(['d', d]);
      const n = rings.length,
        pos = new Float32Array(n * (A + 1) * 3),
        col = new Float32Array(n * (A + 1) * 3),
        uv = new Float32Array(n * (A + 1) * 2),
        idx = [];
      const sand = C('#f0d9a0'),
        wet = C('#5f9b8d'),
        g1 = C('#64ad61'),
        g2 = C('#b5d46d'),
        g3 = C('#318675'),
        rock = C('#657e94'),
        rock2 = C('#a59796'),
        snow = C('#f6fbff'),
        dirt = C('#dcb079'),
        t = C(0);
      const tin = (x, z, y) => {
        const d = Math.hypot(x, z) - shoreR(Math.atan2(z, x));
        const e = 1.2,
          sl = Math.hypot(height(x + e, z) - y, height(x, z + e) - y) / e,
          nn = fbm(x * 0.05, z * 0.05);
        t.copy(g1)
          .lerp(g2, sm((nn - 0.36) * 4))
          .lerp(g3, sm((fbm(x * 0.02 + 40, z * 0.02) - 0.48) * 5));
        if (y < 1.6) t.lerp(sand, sm((1.1 + (nn - 0.5) * 0.8 - y) / 0.72));
        if (y < -0.3) t.lerp(wet, sm((-0.3 - y) / 2.4));
        if (d > 0 && d < 90 && z > 20) {
          const pd = Math.min(pathD(x, z), path2D(x, z) + 0.5);
          t.lerp(dirt, sm((2.4 + nn * 1.4 - pd) / 1.1));
          t.lerp(dirt, 0.75 * sm((13 + nn * 7 - Math.hypot(x, z - PZ - 10)) / 4));
        }
        if (d > 2) t.lerp(rock.clone().lerp(rock2, nn), sm((sl - 0.58) * 1.7 + sm((y-14)/35)*0.63));
        if (y > 58) t.lerp(snow, sm((y - 58 - nn * 16) / 9) * (1 - 0.45 * sm(sl - 1.5)));
        if (praOn && cueQ(x, z) < 2.6) t.lerp(y < 0.05 ? C('#5b6a92') : C('#6f688c'), 0.88);
        return t;
      };
      const RP = [-250, -70, -73, 62],
        insR = (x, z) => Math.min(x - RP[0], RP[2] - x, z - RP[1], RP[3] - z);
      for (let i = 0; i < n; i++)
        for (let j = 0; j <= A; j++) {
          const a = (j / A) * TAU,
            R = shoreR(a),
            r = rings[i][0] === 'k' ? R * rings[i][1] : R + rings[i][1],
            x = Math.cos(a) * r,
            z = Math.sin(a) * r,
            y = height(x, z),
            k = i * (A + 1) + j,
            ir = insR(x, z);
          pos.set([x, ir > 0 ? y - 14 * sm(ir / 7) : y, z], k * 3);
          uv.set([x / 17, z / 17], k * 2);
          tin(x, z, y);
          col.set([t.r, t.g, t.b], k * 3);
          if (i < n - 1 && j < A) idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new T.Mesh(g, tierraMat());
      m.receiveShadow = true;
      scene.add(m);
      const malla = (nx, nz, pt, ok, dbl) => {
        const p = [],
          c = [],
          v = [],
          ix = [];
        for (let j = 0; j <= nz; j++)
          for (let i = 0; i <= nx; i++) {
            const [x, y, z] = pt(i / nx, j / nz);
            p.push(x, y, z);
            v.push(x / 17, z / 17);
            tin(x, z, y);
            c.push(t.r, t.g, t.b);
          }
        for (let j = 0; j < nz; j++)
          for (let i = 0; i < nx; i++) {
            const k = j * (nx + 1) + i;
            if (ok && !ok([0, 1, nx + 1, nx + 2].map((q) => [p[(k + q) * 3], p[(k + q) * 3 + 1], p[(k + q) * 3 + 2]])))
              continue;
            ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
          }
        const g = new T.BufferGeometry();
        for (const [n, a, q] of [
          ['position', p, 3],
          ['color', c, 3],
          ['uv', v, 2],
        ])
          g.setAttribute(n, new T.Float32BufferAttribute(a, q));
        g.setIndex(ix);
        g.computeVertexNormals();
        const mt = tierraMat();
        if (dbl) {
          mt.side = T.DoubleSide;
          mt.customProgramCacheKey = () => 'tierra2';
        }
        const m = new T.Mesh(g, mt);
        m.receiveShadow = true;
        m.castShadow = !!dbl;
        scene.add(m);
        return m;
      };
      malla(phone ? 92 : 128, phone ? 74 : 102, (a, b) => {
        const x = lerp(RP[0], RP[2], a),
          z = lerp(RP[1], RP[3], b);
        return [x, height(x, z) + 0.03, z];
      });
      // el cerro sigue entero por encima: solo se abre la boca bajo la cascada
      malla(
        48,
        30,
        (a, b) => {
          const [x, z] = cuP(lerp(-1, 57, a), lerp(19.5, -19.5, b));
          praOn = 0;
          const y = height(x, z) + 0.04;
          praOn = 1;
          return [x, y, z];
        },
        (v) => {
          const x = (v[0][0] + v[3][0]) / 2,
            z = (v[0][2] + v[3][2]) / 2,
            y = Math.max(...v.map((q) => q[1]));
          return cueQ(x, z) < 2.4 && !(cuD(x, z) < 12 && Math.abs(cuL(x, z)) < 4.9 && y < 7.2) && y > 0.6;
        },
        1,
      );
    }

    /* ───────── Cielo ───────── */
    const skyU = {
      top: { value: C(0) },
      hor: { value: C(0) },
      sunC: { value: C(0) },
      sun: { value: V(0, 1, 0) },
      moon: { value: V(0, 1, 0) },
      night: { value: 0 },
      aur: { value: 0 },
      rainbow: { value: 0 },
      starTime: { value: 0 },
      cloud: { value: 0.4 },
      time: U.time,
      lit: { value: C(0) },
    };
    const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.;a*=.5;}return s;}`;
    const sky = new T.Mesh(
      new T.SphereGeometry(1000, 40, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: skyU,
        vertexShader:
          'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sun,moon,lit;uniform float night,cloud,time,aur,rainbow,starTime;${NOISE}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(n,sun),0.);
 c+=sunC*(pow(s,7.)*.16+pow(s,60.)*.3);c=mix(c,vec3(1.,.97,.85),smoothstep(.9988,.9992,s)*(1.-night));
 float m=dot(n,moon);float md=smoothstep(.9985,.9988,m);c=mix(c,vec3(.95,.96,.86)-.12*step(.55,vn(n.xy*90.)),md*night);c+=vec3(.3,.4,.6)*pow(max(m,0.),50.)*.5*night;
 float a=0.;
 if(n.y>0.){
 float lowSun=1.-smoothstep(.02,.48,abs(sun.y));
 float clearSky=1.-smoothstep(.45,1.,cloud);
 float blush=lowSun*clearSky*smoothstep(.0,.1,y)*(1.-smoothstep(.1,.38,y))*(.42+.58*s*s);
 c=mix(c,vec3(1.,.32,.23),blush*.36);
 if(night>.01){
 vec2 sp=n.xz/(n.y+.3)*70.;float st=h2(floor(sp));vec2 f=fract(sp)-.5;c+=night*step(.982,st)*(1.-smoothstep(.03,.2,length(f)))*(.6+.4*sin(time*2.+st*900.))*smoothstep(.02,.2,n.y)*(1.-md);
 }
 vec2 p=n.xz/(n.y+.22)*1.25+vec2(time*.006,time*.002);float q=fb(p*1.5);float th=mix(.66,.3,cloud);
 if(q>th){
 float q2=fb(p*1.5+normalize(sun.xz+.001)*.11);
 a=smoothstep(th,th+.05,q)*smoothstep(.0,.13,n.y);float li=smoothstep(-.03,.05,q-q2);vec3 cc=mix(mix(hor,top,.45)*.92+.06*lit,lit,li*.6+.4*(1.-smoothstep(th,th+.18,q)));
 float rim=(1.-smoothstep(th+.03,th+.09,q))*li*clearSky;
 cc+=sunC*rim*(.12+.55*lowSun+.35*s*s);
 cc=mix(cc,vec3(1.,.49,.32),blush*li*.45);
 c=mix(c,cc,a*.94);
 }
 }
 if(rainbow>.001){
   float band=(dot(n,normalize(vec3(.35,-.18,-1.)))-.705)*17.;
   vec3 arc=.52+.48*cos(6.283*(band*.76+vec3(.0,-.33,-.64)));
   c+=arc*rainbow*(1.-smoothstep(.27,.53,abs(band-.5)))*smoothstep(0.,.18,y)*.38;
 }
 if(night>.12 && starTime>0. && y>.055){
   float u=mod(starTime,11.)*.62;
   if(u<1.){
     float turn=floor(starTime/11.)*2.4;
     vec2 axis=vec2(sin(turn),cos(turn));
     float depth=-dot(n.xz,axis);
     vec2 offset=vec2(dot(n.xz,vec2(axis.y,-axis.x)),n.y)/max(.01,depth)-vec2(-.58+.98*u,.49-.36*u);
     float trail=abs(offset.y+.367*offset.x);
     float tail=(1.-smoothstep(.001,.005,trail))*(1.-smoothstep(0.,.32,abs(offset.x)))*step(offset.x,.0);
     float core=1.-smoothstep(.001,.014,length(offset));
     float halo=1.-smoothstep(.0,.044,length(offset));
     c+=vec3(1.,.9,.7)*night*(1.-a*.94)*(1.-smoothstep(.68,1.,u))*smoothstep(0.,.14,u)*(tail+2.*core+.26*halo);
   }
 }
 if(aur>.01){vec2 k=n.xz/(n.y+.42);for(int i=0;i<3;i++){float fi=float(i);float cv=k.y+.55+fi*.42-.34*sin(k.x*1.5+time*.09+fi*2.1)-.4*vn(k*1.6+vec2(time*.04,fi*7.));
  float b=smoothstep(-.03,.02,cv)*exp(-max(cv,0.)*3.4);b*=.45+.55*vn(vec2(k.x*13.+time*.35,fi*9.));c+=1.25*aur*b*smoothstep(.03,.2,n.y)*mix(vec3(.12,.95,.55),vec3(.55,.3,1.),clamp(cv*2.6+fi*.12,0.,1.))*(1.-.6*a);}}gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);
    const sun = new T.DirectionalLight(0xffffff, 3),
      hemi = new T.HemisphereLight(0xffffff, 0x88aa66, 1.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.06;
    scene.add(sun, sun.target, hemi);

    /* ───────── Agua con reflejo ───────── */
    const HS = phone ? 400 : 512,
      HW = 390,
      HX = -60,
      hd = new Uint16Array(HS * HS);
    for (let j = 0; j < HS; j++)
      for (let i = 0; i < HS; i++)
        hd[j * HS + i] = T.DataUtils.toHalfFloat(
          clamp(-height(((i + 0.5) / HS) * HW - HW / 2 + HX, ((j + 0.5) / HS) * HW - HW / 2), -2, 10),
        );
    const hTex = new T.DataTexture(hd, HS, HS, T.RedFormat, T.HalfFloatType);
    hTex.minFilter = hTex.magFilter = T.LinearFilter;
    hTex.needsUpdate = true;
    let refl = new T.WebGLRenderTarget(phone ? 384 : 768, phone ? 384 : 768, { type: T.HalfFloatType });
    const rcam = new T.PerspectiveCamera(),
      texM = new T.Matrix4();
    const watU = {
      hm: { value: hTex },
      rf: { value: refl.texture },
      tm: { value: texM },
      time: U.time,
      rain: U.rain,
      detail: { value: 1 },
      amb: { value: C('#fff') },
      sunC: skyU.sunC,
      sun: { value: V(0, 1, 0) },
      fogC: { value: scene.fog.color },
      fogN: { value: 70 },
      fogF: { value: 560 },
    };
    const water = new T.Mesh(
      new T.CircleGeometry(262, 96).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        uniforms: watU,
        vertexShader:
          'varying vec3 w;varying vec4 r;uniform mat4 tm;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `varying vec3 w;varying vec4 r;uniform sampler2D hm,rf;uniform float time,rain,fogN,fogF,detail;uniform vec3 amb,sunC,sun,fogC;${NOISE}
 float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float h=h2(i+g);vec2 o=g+.5+.42*vec2(sin(time*.8+h*6.3),cos(time*.7+h*40.))-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){float dep=texture2D(hm,(w.xz-vec2(${HX}.,0.))/${HW}.+.5).r;vec3 v=cameraPosition-w;float dist=length(v);v/=dist;
 vec2 q=w.xz;float n1=vn(q*.55+vec2(time*.5,time*.3)),n2=vn(q*.6-vec2(time*.35,-time*.45)+30.);vec2 dn=vec2(n1-.5,n2-.5);
 vec3 c=mix(vec3(.23,.84,.67),vec3(.025,.39,.48),smoothstep(.2,5.,dep));c=mix(c,vec3(.012,.135,.29),smoothstep(4.,9.,dep));
 float big=vn(q*.06+time*.03);c*=.9+.22*smoothstep(.4,.62,big);c*=amb;
 float near=1.-smoothstep(18.,95.,dist);
 // La distancia entre muestras crece al mirar hacia el horizonte.
 float footprint=length(fwidth(q));
 float fine=1.-smoothstep(.07,.48,footprint);
 vec4 ru=r;ru.xy+=dn*vec2(.028,.061)*r.w*(.34+.66*near)*(.75+.5*rain);
 vec3 re=texture2DProj(rf,ru).rgb;
 re=mix(re,re*vec3(.5,1.08,1.12)+vec3(.0,.05,.06)*amb,.7);
 float fr=pow(1.-max(v.y,0.),2.6);
 c=mix(c,re,clamp(.07+fr*.59,0.,.64));
 float lace=0.;
 if(near*fine>0.){
   // En calidad mínima las dos ondas sustituyen el cálculo de nueve celdas por píxel.
   float ce=detail>.5 ? cell(q*.42+dn*.7) : abs(n1-n2)*.7;
   lace=(1.-smoothstep(.01,.115+.08*footprint,ce))*near*fine;
 }
 c+=amb*lace*(.16*(1.-smoothstep(.6,4.,dep))+.07*smoothstep(.55,.8,n1));
 c+=vec3(.025,.34,.44)*lace*smoothstep(1.,3.,dep)*max(0.,.36-amb.g)*2.;
 vec3 hv=normalize(v+sun);
 float gl=pow(max(dot(normalize(vec3(dn.x*.5,1.,dn.y*.5)),hv),0.),mix(65.,260.,fine));
 c+=sunC*smoothstep(.18,.61,gl)*mix(.13,.9,fine)*(1.-.65*rain);
 float gleam=smoothstep(.88,.998,hv.y)*smoothstep(.43,.79,n1*.72+n2*.28);
 c+=sunC*gleam*(.55-.45*rain);
 c+=amb*vec3(.06,.125,.105)*smoothstep(.72,.93,n1)*near*(1.-rain);
 float fo=vn(q*1.4+time*.25)*.23;
 float edge=dep+.09*sin(time*1.1+q.x*.12)-fo;
 float e=(1.-smoothstep(.03,.27,edge))*(.4+.6*n1);
 float ln=sin(dep*6.+time*1.3+fo*5.);
 e=max(e,smoothstep(.78,.98,ln)*(1.-smoothstep(.32,1.55,dep))*(.18+.68*n2)*fine);
 c=mix(c,vec3(.9,1.,.97)*amb*1.08,e*.93);
 if(rain>.02 && near>0.){vec2 g=floor(q*1.3),f=fract(q*1.3)-.5;float h=h2(g),t=fract(time*1.3+h*7.);float d=length(f);c+=rain*near*.4*amb*(1.-smoothstep(.0,.05,abs(d-t*.45)))*(1.-t);}
 float fg=smoothstep(fogN,fogF,dist);c=mix(c,fogC,fg);float al=mix(.16,.97,smoothstep(.0,4.6,dep));al=max(al,clamp(fr*1.25,0.,.93));gl_FragColor=vec4(c,max(e*.9,al));
 #include <colorspace_fragment>
 }`,
      }),
    );
    water.renderOrder = 2;
    scene.add(water);
    const noRefl = [water];
    // La textura y su matriz se conservan juntas entre actualizaciones.
    const mirrorEye = V(), mirrorRotation = new T.Quaternion(), mirrorVisibility = [];
    const mirrorHz = [30, 20, 15, 10];
    let mirrorArea = '', mirrorTime = -Infinity, mirrorFov = 0;
    function updateMirror(now) {
      if (area === 'casa' || area === 'mar' || area === 'pirata' || area === 'feria' || sumK) {
        mirrorArea = '';
        return;
      }
      const elapsed = now - mirrorTime;
      if (!shoot && area === mirrorArea && cam.fov === mirrorFov &&
          elapsed >= 0 && elapsed + 0.1 < 1000 / mirrorHz[waterLevel] &&
          mirrorEye.distanceToSquared(cam.position) < 0.16 &&
          Math.abs(mirrorRotation.dot(cam.quaternion)) > 0.99965) return;
      reflect();
      mirrorArea = area;
      mirrorTime = now;
      mirrorFov = cam.fov;
      mirrorEye.copy(cam.position);
      mirrorRotation.copy(cam.quaternion);
    }
    function reflect() {
      const p = cam.position,
        q = V(0, 0, -1).applyQuaternion(cam.quaternion),
        u = V(0, 1, 0).applyQuaternion(cam.quaternion);
      rcam.position.set(p.x, -p.y, p.z);
      rcam.up.set(u.x, -u.y, u.z);
      rcam.lookAt(p.x + q.x, -(p.y + q.y), p.z + q.z);
      rcam.updateMatrixWorld();
      rcam.projectionMatrix.copy(cam.projectionMatrix);
      texM
        .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
        .multiply(rcam.projectionMatrix)
        .multiply(rcam.matrixWorldInverse);
      const pl = new T.Plane(V(0, 1, 0), 0.04).applyMatrix4(rcam.matrixWorldInverse),
        cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant),
        e = rcam.projectionMatrix.elements,
        k = new T.Vector4();
      k.x = (Math.sign(cp.x) + e[8]) / e[0];
      k.y = (Math.sign(cp.y) + e[9]) / e[5];
      k.z = -1;
      k.w = (1 + e[10]) / e[14];
      cp.multiplyScalar(2 / cp.dot(k));
      e[2] = cp.x;
      e[6] = cp.y;
      e[10] = cp.z + 1;
      e[14] = cp.w;
      for (let i = 0; i < noRefl.length; i++) {
        mirrorVisibility[i] = noRefl[i].visible;
        noRefl[i].visible = false;
      }
      const au = rend.shadowMap.autoUpdate;
      rend.shadowMap.autoUpdate = false;
      sky.position.copy(rcam.position);
      rend.setRenderTarget(refl);
      rend.clear();
      rend.render(scene, rcam);
      rend.setRenderTarget(null);
      rend.shadowMap.autoUpdate = au;
      for (let i = noRefl.length - 1; i >= 0; i--) noRefl[i].visible = mirrorVisibility[i];
      sky.position.copy(cam.position);
    }

    /* ───────── Vegetación ───────── */
    const thin = [];
    const solids = []; // círculos de colisión
    // Incluir en cada celda también los objetos cuyo borde toca el margen.
    // El filtrado preciso sigue siendo el mismo, incluso entre dos celdas.
    const solidCells = new Map(), noSolids = [];
    let indexedSolids = -1;
    function nearbySolids(x, z, camera = false) {
      if (indexedSolids !== solids.length) {
        solidCells.clear();
        for (const s of solids) {
          for (const pad of [0.32, 16]) {
            if (pad === 16 && s.r < .46) continue;
            const r = s.r + pad;
            for (let i = Math.floor((s.x-r)/16); i <= Math.floor((s.x+r)/16); i++) {
              for (let j = Math.floor((s.z-r)/16); j <= Math.floor((s.z+r)/16); j++) {
                const key = (i * 262144 + j) * 2 + Number(pad === 16);
                if (!solidCells.has(key)) solidCells.set(key, []);
                solidCells.get(key).push(s);
              }
            }
          }
        }
        indexedSolids = solids.length;
      }
      return solidCells.get((Math.floor(x/16) * 262144 + Math.floor(z/16)) * 2 + Number(camera)) || noSolids;
    }
    const M4 = new T.Matrix4(),
      Q4 = new T.Quaternion(),
      UP = V(0, 1, 0);
    function inst(geo, mat, list, shadow = true) {
      // la vegetación se reparte como antes y luego se despeja la pradera
      if (!praOn)
        list = list
          .map((o) => ({ ...o }))
          .filter((o) => {
            if (cueQ(o.x, o.z) < 2 || (Math.abs(cuL(o.x, o.z)) < 5.5 && Math.abs(cuD(o.x, o.z) + 6) < 9 && o.z < -50))
              return 0;
            const rq = rioQ(o.x, o.z);
            if (rq < 40) {
              if (rq < (shadow ? 3.2 : 0.7)) return 0;
              if (heightP(o.x, o.z) < -0.05) return rq > 9;
              praOn = 1;
              const dy = height(o.x, o.z) - heightP(o.x, o.z);
              praOn = 0;
              o.y += dy;
              return 1;
            }
            if (o.x > 1 || o.x < -104 || o.z < 60) return 1;
            const d = Math.hypot(o.x - PRA.x, o.z - PRA.z),
              q = path2D(o.x, o.z);
            if (shadow ? d < PRA.r + 3 || q < 4 : q < 2) return 0;
            if (d < 47) {
              praOn = 1;
              o.y += height(o.x, o.z) - height0(o.x, o.z);
              praOn = 0;
            }
            return 1;
          });
      const m = new T.InstancedMesh(geo, mat, list.length);
      list.forEach((o, i) => {
        m.setMatrixAt(
          i,
          M4.compose(V(o.x, o.y, o.z), Q4.setFromAxisAngle(UP, o.a || 0), V(o.s, o.s * (o.h || 1), o.s)),
        );
        if (o.c) m.setColorAt(i, C(o.c));
      });
      m.castShadow = shadow;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      scene.add(m);
      return m;
    }
    // reparte la vegetación en sectores para no dibujar lo que no se ve
    function instS(geo, mat, list, shadow, n = 10, cx = 0) {
      const b = Array.from({ length: n }, () => []);
      for (const o of list) b[Math.floor((((Math.atan2(o.z, o.x - cx) + TAU) % TAU) / TAU) * n) % n].push(o);
      return b.filter((l) => l.length).map((l) => inst(geo, mat, l, shadow));
    }
    function leafy(list, c1, c2, c3) {
      const parts = [];
      for (const [x, y, z, r] of list) {
        const g = new T.IcosahedronGeometry(r, 2),
          a = g.attributes.position;
        for (let i = 0; i < a.count; i++) {
          const v = V(a.getX(i), a.getY(i), a.getZ(i)),
            k = 1 + 0.16 * (noise(v.x * 3 + v.y * 2 + 9, v.z * 3 + v.y + 9) - 0.5);
          a.setXYZ(i, v.x * k, v.y * k * 0.9, v.z * k);
        }
        // normales esféricas: copa suave y pintada
        const n = g.attributes.normal;
        for (let i = 0; i < a.count; i++) {
          const v = V(a.getX(i) + x * 0.55, a.getY(i) + (y - 3.6) * 0.55, a.getZ(i) + z * 0.55).normalize();
          n.setXYZ(i, v.x, v.y, v.z);
        }
        parts.push(P(g, '#fff', x, y, z));
      }
      const g = merge(parts),
        p = g.attributes.position,
        c = g.attributes.color,
        a = C(c1),
        b = C(c2),
        d = C(c3),
        t = C(0);
      for (let i = 0; i < p.count; i++) {
        const y =
          (p.getY(i) - 2.2) / 4 + (noise(p.getX(i) * 1.6 + 9, p.getY(i) * 1.6 + p.getZ(i) * 1.3 + 9) - 0.5) * 0.5;
        t.copy(a)
          .lerp(b, sm(y))
          .lerp(d, sm((y - 0.75) * 3));
        c.setXYZ(i, t.r, t.g, t.b);
      }
      return g;
    }
    const crown = [
      [0, 4, 0, 1.75],
      [1.35, 3.5, 0.3, 1.25],
      [-1.25, 3.6, 0.5, 1.3],
      [0.2, 3.4, -1.3, 1.25],
      [0.1, 5.2, 0.1, 1.25],
      [-0.4, 3.3, 1.3, 1.1],
    ];
    const leafMat = sway(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 }), '.02', 'leaf');
    const hojaT = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          q = 12 + i * 2.6,
          x = 64 + Math.cos(a) * q,
          y = 64 + Math.sin(a) * q,
          v = (175 + hash(i, 61) * 80) | 0;
        g.save();
        g.translate(x, y);
        g.rotate(a + 0.6);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.beginPath();
        g.moveTo(-17, 0);
        g.quadraticCurveTo(0, -13, 17, 0);
        g.quadraticCurveTo(0, 13, -17, 0);
        g.fill();
        g.strokeStyle = 'rgba(60,60,60,.35)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(-14, 0);
        g.lineTo(14, 0);
        g.stroke();
        g.restore();
      }
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      return t;
    })();
    hojaT.anisotropy=filtering;
    const hojaMat = sway(
      new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, map: hojaT, alphaTest: 0.45, side: T.DoubleSide }),
      '.026',
      'hoja',
    );
    function ramas(list, c1, c2, c3) {
      const pos = [],
        nor = [],
        col = [],
        uv = [],
        a = C(c1),
        b = C(c2),
        d = C(c3),
        t = C(0),
        o = new T.Object3D(),
        N = phone ? 9 : 17;
      list.forEach(([x, y, z, q], j) => {
        for (let i = 0; i < N; i++) {
          const u = 1 - ((i + 0.5) / N) * 1.7,
            w = Math.sqrt(1 - u * u),
            f = i * 2.4 + j,
            n = V(Math.cos(f) * w, u, Math.sin(f) * w),
            p = V(x, y, z).addScaledVector(n, q * 0.93),
            z0 = 0.5 + hash(i, j + 3) * 0.32;
          p.y = y + (p.y - y) * 0.92;
          o.position.copy(p);
          o.up.set(hash(i, j) - 0.5, 1, hash(j, i) - 0.5);
          o.lookAt(
            p
              .clone()
              .add(n)
              .add(V((hash(i, j + 7) - 0.5) * 1.1, (hash(i, j + 8) - 0.3) * 1.1, (hash(i, j + 9) - 0.5) * 1.1)),
          );
          o.updateMatrix();
          const nn = V(p.x * 0.55, (p.y - 3.2) * 0.6, p.z * 0.55).normalize(),
            h = (p.y - 2.2) / 4 + (hash(i, j + 20) - 0.5) * 0.35;
          t.copy(a)
            .lerp(b, sm(h))
            .lerp(d, sm((h - 0.72) * 3))
            .multiplyScalar(1.12);
          for (const [e, g] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            const k = V(e * z0, g * z0, 0).applyMatrix4(o.matrix);
            pos.push(k.x, k.y, k.z);
            nor.push(nn.x, nn.y, nn.z);
            col.push(t.r, t.g, t.b);
            uv.push((e + 1) / 2, (g + 1) / 2);
          }
        }
      });
      const g = new T.BufferGeometry();
      for (const [k, v, n] of [
        ['position', pos, 3],
        ['normal', nor, 3],
        ['color', col, 3],
        ['uv', uv, 2],
      ])
        g.setAttribute(k, new T.Float32BufferAttribute(v, n));
      return g;
    }
    // cono con puntas caídas, como ramas de pino
    const pcone = (q, h, n) => {
      const g = new T.ConeGeometry(q, h, n * 2, 2, true),
        a = g.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const y = a.getY(i) / h + 0.5;
        if (y > 0.98) continue;
        const k = Math.round((Math.atan2(a.getX(i), a.getZ(i)) / TAU + 1) * n * 2) % 2,
          f = 1 - y,
          m = k ? 1.1 : 0.74;
        a.setXYZ(i, a.getX(i) * m, a.getY(i) - (k ? 0.16 * h * f : -0.05 * h), a.getZ(i) * m);
      }
      g.computeVertexNormals();
      return g;
    };
    praOn = 0;
    const trunk = merge([
      P(cyl(0.3, 0.48, 1.72, 7), '#674536', -0.09, 0.72, 0, 0, 0, 0.1),
      P(cyl(0.18, 0.31, 1.95, 7), '#79503f', -0.04, 2.4, 0, -0.05, 0, -0.15),
      ...[0, 1.8, 3.4, 4.9].map((a) => P(cyl(0.07, 0.24, 0.95, 5), '#674536',
        Math.sin(a)*0.45, 0.13, Math.cos(a)*0.45, 0, a, 0)).map((root) => {
          root.m.multiply(new T.Matrix4().makeRotationX(2.18));
          return root;
        }),
      P(cyl(0.09, 0.16, 1.5, 5), '#7a5138', 0.5, 2.7, 0.1, 0, 0, -0.75),
      P(cyl(0.09, 0.16, 1.4, 5), '#7a5138', -0.5, 2.7, 0.2, 0, 0, 0.75),
    ]);
    {
      const lists = [[], [], []],
        pines = [],
        trunks = [];
      for (let i = 0; i < 5200 && (trunks.length < 230 || pines.length < 430); i++) {
        const a = rnd() * TAU,
          d = 7 + rnd() * 145,
          r = shoreR(a) + d,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (
          Math.hypot(x, z - PZ - 10) < 34 ||
          (z > 0 && d < 100 && pathD(x, z) < 6.5) ||
          Math.abs(adiff(a, FALL)) * r < 14
        )
          continue;
        // deja abierta la vista del lago desde el sendero
        if (d < 34 && a > 0.75 && a < 1.35) continue;
        const y = height(x, z),
          sl = Math.hypot(height(x + 1, z) - y, height(x, z + 1) - y);
        if (sl > 1.15 || y > 58 || fbm(x * 0.03 + 70, z * 0.03) < 0.4) continue;
        const s = 0.8 + rnd() * 0.75,
          o = { x, y: y - 0.15, z, a: rnd() * TAU, s };
        if (d > 48 || rnd() < 0.3) {
          if (pines.length < 430) pines.push({ ...o, s: s * 1.15, c: rnd() < 0.5 ? '#ffffff' : '#d8f0e0' });
        } else if (trunks.length < 230) {
          trunks.push(o);
          lists[rnd() < 0.78 ? 0 : rnd() < 0.6 ? 1 : 2].push({ ...o, c: rnd() < 0.5 ? '#fff' : '#e6f5d2' });
        } else continue;
        if (d < 80) solids.push({ x, z, r: 0.55 * s });
      }
      instS(trunk, toon, trunks);
      instS(leafy(crown, '#2c7a4b', '#67b548', '#c6e35e'), leafMat, lists[0]);
      instS(leafy(crown, '#b8452f', '#f08a3c', '#ffd166'), leafMat, lists[1]);
      instS(leafy(crown, '#5a8f2e', '#b9cc3f', '#fbe96b'), leafMat, lists[2]);
      [
        ['#2c7a4b', '#67b548', '#c6e35e'],
        ['#b8452f', '#f08a3c', '#ffd166'],
        ['#5a8f2e', '#b9cc3f', '#fbe96b'],
      ].forEach((q, i) => instS(ramas(crown, ...q), hojaMat, lists[i], false));
      const pn = merge([
        P(cyl(0.16, 0.3, 1.6, 6), '#6d4a37', 0, 0.7, 0),
        P(cone(1.1, 4.6, 8), '#174f42', 0, 3.9, 0),
        P(pcone(1.85, 1.9, 8), '#1f6350', 0, 2.1, 0),
        P(pcone(1.62, 1.8, 8), '#256f54', 0, 3, 0, 0, 0.4),
        P(pcone(1.36, 1.7, 7), '#2b7a58', 0, 3.9, 0, 0, 0.9),
        P(pcone(1.08, 1.6, 7), '#348a5d', 0, 4.8, 0, 0, 0.2),
        P(pcone(0.8, 1.45, 6), '#429a62', 0, 5.65, 0, 0, 0.7),
        P(pcone(0.5, 1.3, 6), '#58ad69', 0, 6.45, 0),
      ]);
      const pm = leafMat.clone();
      pm.side = T.DoubleSide;
      sway(pm, '.016', 'pino');
      instS(pn, pm, pines);
      // árbol rosado de la isla
      const I = ISL[0],
        iy = height(I.x, I.z) - 0.2;
      inst(trunk, toon, [{ x: I.x, y: iy, z: I.z, s: 2.3 }]);
      inst(leafy(crown, '#c94f86', '#f59bb8', '#ffe0e6'), leafMat, [{ x: I.x, y: iy, z: I.z, s: 2.3 }]);
      inst(ramas(crown, '#d9669a', '#f7a9c2', '#ffe6ec'), hojaMat, [{ x: I.x, y: iy, z: I.z, s: 2.3 }], false);
      solids.push({ x: I.x, z: I.z, r: 1.3 });
      // rocas, flores, juncos, nenúfares
      const rk = new T.IcosahedronGeometry(1, 1),
        ra = rk.attributes.position;
      for (let i = 0; i < ra.count; i++) {
        const k = 0.78 + 0.4 * noise(ra.getX(i) * 2 + 5, ra.getY(i) * 2 + ra.getZ(i) * 3 + 5);
        ra.setXYZ(i, ra.getX(i) * k, ra.getY(i) * k * 0.75, ra.getZ(i) * k);
      }
      rk.computeVertexNormals();
      const rocks = [],
        fl = [],
        reeds = [],
        pads = [],
        fc = ['#ff7a6b', '#ffd84d', '#ffffff', '#b78cf2', '#ff9ecb'];
      for (let i = 0; i < 150; i++) {
        const a = rnd() * TAU,
          d = -3 + rnd() * rnd() * 60,
          r = shoreR(a) + d,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (Math.hypot(x, z - PZ - 4) < 30 || (z > 0 && pathD(x, z) < 4)) continue;
        const y0 = height(x, z);
        if (Math.hypot(height(x + 1, z) - y0, height(x, z + 1) - y0) > 1) continue;
        const s = 0.35 + rnd() * rnd() * 2.1;
        rocks.push({ x, y: height(x, z) + s * 0.12, z, a: rnd() * TAU, s });
        if (s > 0.6) solids.push({ x, z, r: s * 0.8 });
      }
      {
        const fo = [];
        for (let i = 0; i < (phone ? 130 : 300); i++) {
          const a = hash(i, 71) * TAU,
            q = shoreR(a) - 0.8 - hash(i, 72) * hash(i, 73) * 13,
            x = Math.cos(a) * q,
            z = Math.sin(a) * q,
            e = 0.16 + hash(i, 74) * hash(i, 75) * 0.8;
          fo.push({ x, y: height(x, z) + e * 0.1, z, a: i, s: e });
        }
        for (let i = 0; i < 60; i++) {
          const x = (hash(i, 76) - 0.5) * 16,
            z = PZ + 2 - hash(i, 77) * 24,
            e = 0.14 + hash(i, 78) * 0.4;
          fo.push({ x, y: height(x, z) + e * 0.1, z, a: i, s: e });
        }
        noRefl.push(inst(merge([P(rk, '#9c9a94')]), toon, fo, false));
      }
      for (let i = 0; i < 9; i++) {
        const x = fallP.x + (rnd() - 0.5) * 13,
          z = fallP.z + 2 + rnd() * 4;
        rocks.push({ x, y: height(x, z) + 0.3, z, a: rnd() * 6, s: 0.8 + rnd() * 1.4 });
      }
      inst(merge([P(rk, '#a3a1b0')]), toon, rocks);
      for (let i = 0; i < 2600; i++) {
        const a = i < 1100 ? 0.7 + rnd() * 1.3 : rnd() * TAU,
          r = shoreR(a) + 5 + rnd() * 62,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (
          noise(x * 0.12, z * 0.12) < 0.5 ||
          pathD(x, z) < 2.6 ||
          Math.hypot(x, z - PZ - 10) < 15 ||
          Math.abs(height(x + 1, z) - height(x, z)) > 0.8
        )
          continue;
        fl.push({
          x,
          y: height(x, z),
          z,
          a: rnd() * 6,
          s: 0.7 + rnd() * 0.6,
          c: fc[(noise(x * 0.05, z * 0.05 + 20) * 5.5) | 0] || fc[1],
        });
      }
      const fm = sway(
        new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide }),
        '.09',
        'grass',
      );
      const pet = [P(cyl(0.015, 0.02, 0.42, 4), '#ffffff', 0, 0.21, 0)];
      for (let i = 0; i < 5; i++)
        pet.push(
          P(
            new T.CircleGeometry(0.095, 6).rotateX(-Math.PI / 2),
            '#ffffff',
            Math.cos(i * 1.257) * 0.1,
            0.44,
            Math.sin(i * 1.257) * 0.1,
            0,
            0,
            0,
            1,
          ),
        );
      const fls = instS(merge(pet), fm, fl, false);
      noRefl.push(...fls);
      thin.push(...fls);
      for (let i = 0; i < 1500; i++) {
        const a = rnd() * TAU,
          r = shoreR(a) - 2.4 + rnd() * 2.4,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (noise(x * 0.09 + 9, z * 0.09) < 0.56 || (Math.abs(x) < 16 && z > 0)) continue;
        reeds.push({ x, y: height(x, z) - 0.05, z, a: rnd() * 6, s: 0.8 + rnd() * 0.6 });
      }
      instS(
        merge([
          P(cone(0.035, 1.7, 4), '#5f9a45', 0, 0.85, 0),
          P(cone(0.03, 1.3, 4), '#7fb24a', 0.12, 0.65, 0.05, 0, 0, -0.15),
          P(cone(0.03, 1.2, 4), '#4f8a45', -0.1, 0.6, 0.08, 0.1, 0, 0.16),
          P(cyl(0.05, 0.05, 0.28, 6), '#7c4a2c', 0, 1.55, 0),
        ]),
        fm,
        reeds,
        false,
      );
      for (let i = 0; i < 700 && pads.length < 90; i++) {
        const a = rnd() * TAU,
          r = shoreR(a) - 4 - rnd() * 7,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (noise(x * 0.08 + 50, z * 0.08) < 0.62 || (Math.abs(x) < 18 && z > 0)) continue;
        pads.push({ x, y: 0.05, z, a: rnd() * 6, s: 0.5 + rnd() * 0.6 });
      }
      inst(
        merge([
          P(new T.CircleGeometry(1, 14, 0.3, 5.7).rotateX(-Math.PI / 2), '#4fa65a'),
          P(cone(0.3, 0.3, 7), '#ff9ecb', 0.2, 0.16, 0.1, Math.PI, 0, 0),
        ]),
        toon2,
        pads,
        false,
      ).renderOrder = 3;
    }
    /* hierba por sectores */
    {
      const parts = [];
      for (let i = 0; i < 4; i++) {
        const g = new T.BufferGeometry(),
          a = i * 1.7,
          w = 0.055,
          h = 0.42 + 0.2 * (i % 2),
          bx = Math.cos(a) * 0.13,
          bz = Math.sin(a) * 0.13,
          dx = Math.cos(a + 1) * w,
          dz = Math.sin(a + 1) * w;
        g.setAttribute(
          'position',
          new T.Float32BufferAttribute([bx - dx, 0, bz - dz, bx + dx, 0, bz + dz, bx * 2.1, h, bz * 2.1], 3),
        );
        g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
        parts.push(P(g, '#fff'));
      }
      const g = merge(parts),
        c = g.attributes.color,
        lo = C('#8fc46a'),
        hi = C('#ffffff');
      for (let i = 0; i < c.count; i++) {
        const t = i % 3 === 2 ? hi : lo;
        c.setXYZ(i, t.r, t.g, t.b);
      }
      const gm = sway(
        new T.MeshToonMaterial({ vertexColors: true, gradientMap: GL, side: T.DoubleSide }),
        '.16',
        'grass',
      );
      gm.customProgramCacheKey = () => 'grass2';
      const N = phone ? 16000 : 52000,
        SE = 20,
        sec = Array.from({ length: SE }, () => []),
        cs = ['#7ecb4f', '#a9dc5b', '#5fb353', '#c4e56a'];
      for (let i = 0; i < N; i++) {
        const a = rnd() < 0.42 ? 0.55 + rnd() * 1.6 : rnd() * TAU,
          r = shoreR(a) + 3.5 + rnd() * rnd() * 68,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if ((z > 20 && pathD(x, z) < 2.5 + rnd()) || Math.hypot(x, z - PZ - 10) < 14 + rnd() * 5) continue;
        const y = height(x, z);
        if (y < 0.9 || y > 16 || Math.hypot(height(x + 0.8, z) - y, height(x, z + 0.8) - y) > 0.8) continue;
        sec[Math.floor((((a + TAU) % TAU) / TAU) * SE)].push({
          x,
          y: y - 0.03,
          z,
          a: rnd() * 6,
          s: 0.75 + rnd() * 0.75,
          c: cs[clamp(fbm(x * 0.05, z * 0.05) * 6 - 1 + rnd() * 1.4, 0, 3) | 0],
        });
      }
      for (const s of sec)
        if (s.length) {
          const m = inst(g, gm, s, false);
          noRefl.push(m);
          thin.push(m);
        }
      const isl = [];
      for (let i = 0; i < 900; i++) {
        const I = ISL[i % 3 ? 0 : 1],
          a = rnd() * TAU,
          r = rnd() * I.r * 0.75,
          x = I.x + Math.cos(a) * r,
          z = I.z + Math.sin(a) * r,
          y = height(x, z);
        if (y > 0.9) isl.push({ x, y, z, a, s: 0.8 + rnd() * 0.6, c: cs[(rnd() * 4) | 0] });
      }
      noRefl.push(inst(g, gm, isl, false));
    }

    praOn = 1;
    for (let i = solids.length; i--;) {
      const o = solids[i];
      if (
        Math.hypot(o.x - PRA.x, o.z - PRA.z) < PRA.r + 3 ||
        path2D(o.x, o.z) < 4 ||
        rioQ(o.x, o.z) < 3.2 ||
        cueQ(o.x, o.z) < 2
      )
        solids.splice(i, 1);
    }
    {
      // borde de flores y arco de entrada
      const L = [],
        fc = ['#ff7a6b', '#ffd84d', '#ffffff', '#b78cf2', '#ff9ecb'],
        pt = [P(cyl(0.015, 0.02, 0.42, 4), '#5f9a45', 0, 0.21, 0)];
      for (let i = 0; i < 5; i++)
        pt.push(
          P(
            new T.CircleGeometry(0.1, 6).rotateX(-Math.PI / 2),
            '#ffffff',
            Math.cos(i * 1.257) * 0.11,
            0.44,
            Math.sin(i * 1.257) * 0.11,
          ),
        );
      for (let i = 0; i < 620; i++) {
        const a = hash(i, 41) * TAU,
          q = PRA.r - 2 + hash(i, 42) * 6,
          x = PRA.x + Math.cos(a) * q,
          z = PRA.z + Math.sin(a) * q;
        if (path2D(x, z) < 2.6) continue;
        L.push({
          x,
          y: height(x, z),
          z,
          a: i,
          s: 0.9 + hash(i, 43) * 0.7,
          c: fc[(noise(x * 0.12 + 9, z * 0.12) * 6) | 0] || fc[2],
        });
      }
      const m = inst(
        merge(pt),
        sway(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide }), '.09', 'grass'),
        L,
        false,
      );
      noRefl.push(m);
      thin.push(m);
      const ax = -31.2,
        az = PZ + 23.1,
        ry = Math.atan2(-10, 8),
        W = [];
      for (const q of [-1, 1]) {
        W.push(
          P(cyl(0.16, 0.2, 3.4, 8), '#8b5c3a', q * 2.3, 1.5, 0),
          P(box(0.7, 0.5, 0.7), '#a39db0', q * 2.3, 0.15, 0),
        );
        solids.push({ x: ax + Math.cos(ry) * q * 2.3, z: az - Math.sin(ry) * q * 2.3, r: 0.4 });
      }
      W.push(P(box(5.4, 0.22, 0.3), '#a8754a', 0, 3.2, 0), P(box(4.6, 0.14, 0.2), '#c98b4e', 0, 2.75, 0));
      for (let i = 0; i < 15; i++)
        W.push(
          P(
            ball(0.2, 7),
            ['#ff7a6b', '#ffd84d', '#f7b8e0', '#6cbf57', '#ffffff'][i % 5],
            -2.5 + i * 0.36,
            3.42 + 0.08 * Math.sin(i * 2),
            0.05 * (i % 3),
          ),
        );
      const g = mk(W, OUT2);
      g.position.set(ax, height(ax, az), az);
      g.rotation.y = ry;
      scene.add(g);
    }

    /* ───────── Cascada ───────── */
    const fallMat = new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      uniforms: { time: U.time, amb: watU.amb },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float time;uniform vec3 amb;${NOISE}void main(){float n=vn(vec2(u.x*11.,u.y*.35+time*2.6)),m=vn(vec2(u.x*26.,u.y*.8+time*3.6));vec3 c=mix(vec3(.38,.78,.88),vec3(.97,1.,1.),smoothstep(.4,.55,n*.65+m*.45));float a=smoothstep(0.,.09,u.x+.08*(n-.5))*smoothstep(1.,.91,u.x+.08*(n-.5));gl_FragColor=vec4(c*amb,a);
#include <colorspace_fragment>
}`,
    });
    praOn = 0;
    {
      const pos = [],
        uv = [],
        ix = [],
        N = 44,
        W = 8;
      let L = 0,
        py = 0;
      for (let i = 0; i <= N; i++) {
        const d = 26 - i * 0.68,
          r = fallR + d;
        let y = 0;
        for (let j = 0; j <= W; j++) {
          const a = FALL + ((j / W - 0.5) * 7) / fallR;
          const x = Math.cos(a) * r,
            z = Math.sin(a) * r;
          y = Math.max(0.06, height(x, z) + 0.75);
          pos.push(x, y, z);
          uv.push(j / W, 0);
        }
        if (i) L += Math.hypot(0.68, y - py);
        py = y;
        for (let j = 0; j <= W; j++) uv[(i * (W + 1) + j) * 2 + 1] = -L;
        if (i < N)
          for (let j = 0; j < W; j++) {
            const k = i * (W + 1) + j;
            ix.push(k, k + 1, k + W + 1, k + 1, k + W + 2, k + W + 1);
          }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      const m = new T.Mesh(g, fallMat);
      m.renderOrder = 3;
      scene.add(m);
    }
    praOn = 1;
    const puffG = ball(1, 10),
      mist = [];
    for (let i = 0; i < 16; i++) {
      const m = new T.Mesh(
        puffG,
        new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }),
      );
      m.renderOrder = 4;
      m.userData = { p: i / 16, x: (hash(i, 1) - 0.5) * 7 };
      scene.add(m);
      mist.push(m);
    }

    /* ───────── Paso tras la cascada y cofres de las islas ───────── */
    const gate = new T.Group();
    {
      const r = fallR + 1;
      gate.add(
        mk(
          [
            P(new T.TorusGeometry(2.9, 0.55, 7, 18, Math.PI), '#8c8aa3'),
            P(ball(0.8, 8), '#a3a1b0', -2.9, 0.1, 0.1),
            P(ball(0.8, 8), '#a3a1b0', 2.9, 0.1, 0.1),
          ],
          OUT2,
        ),
      );
      [
        ['#1b5d86', 2.8, 0.1],
        ['#58b9dc', 2.1, 0.14],
        ['#d3f7ff', 1.3, 0.18],
      ].forEach(([c, s, z]) => {
        const m = new T.Mesh(new T.CircleGeometry(s, 24, 0, Math.PI), new T.MeshBasicMaterial({ color: c }));
        m.position.z = z;
        gate.add(m);
      });
      gate.position.set(Math.cos(FALL) * r, 0, Math.sin(FALL) * r);
      gate.rotation.y = Math.atan2(-Math.cos(FALL), -Math.sin(FALL));
      gate.visible = false;
      scene.add(gate);
    }
    const chests = [
      [ISL[0].x + 3.6, ISL[0].z + 3.4],
      [ISL[1].x, ISL[1].z],
      [LGN.x - 20, LGN.z + 22],
      cuP(51.2, 1.5),
    ].map(([x, z]) => {
      const g = new T.Group(),
        lid = new T.Group();
      g.add(
        mk(
          [
            P(box(1.1, 0.55, 0.7), '#a8754a', 0, 0.28, 0),
            P(box(0.12, 0.57, 0.74), '#ffd166', -0.36, 0.28, 0),
            P(box(0.12, 0.57, 0.74), '#ffd166', 0.36, 0.28, 0),
          ],
          OUT,
        ),
      );
      lid.add(
        mk(
          [
            P(cyl(0.35, 0.35, 1.1, 12), '#8b5c3a', 0, 0, 0.35, 0, 0, Math.PI / 2),
            P(cyl(0.37, 0.37, 0.12, 12), '#ffd166', -0.36, 0, 0.35, 0, 0, Math.PI / 2),
            P(cyl(0.37, 0.37, 0.12, 12), '#ffd166', 0.36, 0, 0.35, 0, 0, Math.PI / 2),
            P(box(0.2, 0.22, 0.1), '#ffd166', 0, -0.02, 0.72),
          ],
          OUT,
        ),
      );
      lid.position.set(0, 0.56, -0.35);
      g.add(lid);
      g.position.set(x, height(x, z) - 0.05, z);
      g.scale.setScalar(1.15);
      scene.add(g);
      solids.push({ x, z, r: 0.65 });
      return { x, z, lid };
    });
    const full = (i) => !(S.chest[i] > S.t);

    /* ───────── Puerto ───────── */
    const glowMat = new T.MeshBasicMaterial({ color: 0xfff0b8 }),
      winMat = new T.MeshBasicMaterial({ color: 0xffd98a }),
      lampAt = [];
    {
      const W = [],
        glow = [],
        win = [],
        wood = '#a8754a',
        wood2 = '#8b5c3a',
        y0 = 1.35;
      for (let z = PZ + 4.6; z > PZ - 33; z -= 0.62)
        W.push(
          P(
            box(4.1 + 0.16 * Math.sin(z * 7), 0.16, 0.56),
            Math.sin(z * 5) > 0 ? '#c08a58' : '#b17c4d',
            0,
            DECK - 0.08,
            z,
          ),
        );
      for (let x = -5.8; x <= 5.9; x += 0.62)
        W.push(P(box(0.56, 0.16, 7.6), Math.sin(x * 9) > 0 ? '#c08a58' : '#b17c4d', x, DECK - 0.07, PZ - 33));
      for (let z = PZ + 1; z > PZ - 31; z -= 5.2)
        for (const s of [-1, 1]) {
          W.push(
            P(cyl(0.19, 0.22, 7.6, 8), wood2, s * 2.05, -1.7, z),
            P(cyl(0.23, 0.23, 0.12, 8), '#e9dcc0', s * 2.05, 2.14, z),
          );
        }
      for (const x of [-5.9, 0, 5.9])
        for (const z of [PZ - 29.5, PZ - 36.6])
          if (x || z < PZ - 33)
            W.push(P(cyl(0.21, 0.24, 12, 8), wood2, x, -3.7, z), P(cyl(0.25, 0.25, 0.12, 8), '#e9dcc0', x, 2.34, z));
      const lamp = (x, z, y) => {
        W.push(
          P(cyl(0.07, 0.09, 2.9, 6), '#2f4a52', x, y + 1.4, z),
          P(box(0.7, 0.07, 0.07), '#2f4a52', x + 0.3, y + 2.8, z),
          P(cone(0.24, 0.2, 6), '#2f4a52', x + 0.6, y + 2.72, z),
        );
        glow.push(P(ball(0.17, 8), '#fff', x + 0.6, y + 2.48, z));
        lampAt.push(V(x + 0.6, y + 2.4, z));
      };
      lamp(-2.05, PZ - 4, DECK);
      lamp(-2.05, PZ - 19, DECK);
      lamp(-5.7, PZ - 36, DECK);
      lamp(3.6, PZ + 13, y0);
      lamp(-6, PZ + 17, y0);
      const house = (x, z, ry, w, h, d, wall, roof) => {
        const p = [
          P(box(w, h, d), wall, 0, h / 2, 0),
          P(box(w + 0.12, 0.7, d + 0.12), '#9a93a0', 0, 0.3, 0),
          P(prism(w + 1.1, w * 0.62, d + 1), roof, 0, h - 0.1, 0),
          P(prism(w + 0.2, w * 0.52, d + 0.12), wall, 0, h - 0.02, 0),
          P(box(1.15, 2, 0.14), '#7a4a2e', 0, 1.35, d / 2 + 0.04),
          P(box(1.45, 0.14, 0.6), '#e9dcc0', 0, 2.5, d / 2 + 0.2),
          P(box(0.65, 1.8, 0.65), '#b9988a', w * 0.28, h + w * 0.42, -d * 0.2),
        ];
        for (const s of [-1, 1]) {
          p.push(
            P(box(0.14, h, 0.14), wood2, (s * w) / 2, h / 2, d / 2),
            P(box(1.1, 0.12, 0.35), '#7a4a2e', s * w * 0.31, 1.42, d / 2 + 0.15),
            P(ball(0.17, 6), '#ff7a6b', s * w * 0.31 - 0.25, 1.6, d / 2 + 0.2),
            P(ball(0.17, 6), '#ffd84d', s * w * 0.31 + 0.2, 1.6, d / 2 + 0.2),
          );
        }
        W.push(...at(p, x, y0, z, ry));
        const g = [];
        // La fachada trasera da al sendero de llegada.
        for (const s of [-1,1]) {
          const x=s*w*.25, z=-d/2;
          g.push(P(box(1,.98,.09),'#fff',x,1.84,z-.035));
          p.push(P(box(.07,1.08,.09),wood2,x,1.84,z-.1),
            P(box(1.16,.08,.09),wood2,x,1.84,z-.105),
            P(box(1.35,.15,.32),wood,x,1.27,z-.15),
            P(box(1.28,.14,.3),'#fff0cd',x,2.39,z-.11),
            P(box(.16,h,.12),wood2,s*w/2,h*.5,z));
          for(let j=-2;j<=2;j++) p.push(P(ball(.15,6),j%2?'#50844c':'#ffb450',x+j*.22,1.43,z-.21));
        }
        for (const s of [-1, 1]) g.push(P(box(0.85, 0.85, 0.1), '#fff', s * w * 0.31, 1.98, d / 2 + 0.03));
        g.push(P(cyl(0.32, 0.32, 0.1, 12), '#fff', 0, h + w * 0.2, d / 2 + 0.1, Math.PI / 2));
        win.push(...at(g, x, y0, z, ry));
        solids.push({ x, z, r: Math.max(w, d) * 0.6 });
      };
      house(14, PZ + 12, -2.1, 5.6, 3.2, 5, '#fff0d2', '#e2583e');
      house(18.5, PZ + 23, -2.5, 5, 3.6, 4.8, '#cfe9ee', '#2f7f8f');
      // tienda
      const st = [
        P(box(4.6, 1.1, 1), wood, 0, 0.55, 1.2),
        P(box(4.9, 0.14, 1.25), '#e9c48f', 0, 1.16, 1.2),
        P(box(4.6, 2.6, 0.2), '#7fb6b0', 0, 1.3, -1.6),
        P(box(0.2, 2.6, 2.8), '#7fb6b0', -2.3, 1.3, -0.2),
        P(box(0.2, 2.6, 2.8), '#7fb6b0', 2.3, 1.3, -0.2),
      ];
      for (let i = 0; i < 8; i++)
        st.push(
          P(box(0.64, 0.1, 4.3), i % 2 ? '#fff6dc' : '#ff6a4d', -2.24 + i * 0.64, 3, 0.2, 0.2, 0, 0),
          P(cyl(0.32, 0.32, 0.12, 10), i % 2 ? '#fff6dc' : '#ff6a4d', -2.24 + i * 0.64, 2.53, 2.34, Math.PI / 2),
        );
      for (const s of [-1, 1]) st.push(P(cyl(0.08, 0.08, 2.7, 6), wood2, s * 2.25, 1.3, 2.15));
      st.push(
        P(box(2.4, 0.7, 0.12), '#0d3b46', 0, 3.75, 0.6),
        P(ball(0.24, 8), '#ffd166', -0.1, 3.75, 0.68, 0, 0, 0, 1.5, 0.75, 0.3),
        P(cone(0.2, 0.3, 4), '#ffd166', 0.42, 3.75, 0.68, 0, 0, Math.PI / 2, 1, 1, 0.3),
        P(cyl(0.36, 0.3, 0.8, 10), wood, 2.9, 0.4, 2.2),
        P(cyl(0.33, 0.33, 0.06, 10), '#6fc4d4', 2.9, 0.8, 2.2),
        P(box(0.8, 0.5, 0.6), '#d29a5e', -3.1, 0.25, 1.9),
        P(ball(0.16, 6), '#8fb7d0', -3.2, 0.55, 1.9, 0, 0, 0, 1.6, 0.7, 0.7),
        P(ball(0.16, 6), '#e8a13c', -2.9, 0.58, 2, 0, 0.7, 0, 1.6, 0.7, 0.7),
      );
      W.push(...at(st, -11.5, y0, PZ + 11, 1.2));
      solids.push({ x: -11.8, z: PZ + 10.9, r: 2.7 });
      // faro
      const la = Math.PI / 2 + 0.42,
        lr = shoreR(la) + 6,
        lx = Math.cos(la) * lr,
        lz = Math.sin(la) * lr,
        ly = height(lx, lz) - 0.3,
        lh = [P(cyl(2.7, 3, 1.2, 16), '#9a93a0', 0, 0.6, 0)];
      for (let i = 0; i < 6; i++)
        lh.push(P(cyl(2.05 - i * 0.17, 2.22 - i * 0.17, 2.3, 16), i % 2 ? '#ff6a4d' : '#fff6dc', 0, 2.3 + i * 2.28, 0));
      lh.push(
        P(cyl(1.7, 1.4, 0.3, 16), '#0d3b46', 0, 15, 0),
        P(cone(1.35, 1.4, 12), '#e2583e', 0, 17.6, 0),
        P(ball(0.18, 6), '#ffd166', 0, 18.4, 0),
        P(box(1.1, 2, 0.3), '#7a4a2e', 0, 2.1, 2.15),
      );
      for (let i = 0; i < 8; i++)
        lh.push(P(cyl(0.05, 0.05, 1.8, 4), '#0d3b46', Math.cos(i * 0.785) * 1.02, 16, Math.sin(i * 0.785) * 1.02));
      W.push(...at(lh, lx, ly, lz, Math.PI * 0.95));
      glow.push(P(cyl(0.75, 0.75, 1.5, 10), '#fff', lx, ly + 16, lz));
      solids.push({ x: lx, z: lz, r: 3.1 });
      // fogata
      for (let i = 0; i < 9; i++)
        W.push(P(ball(0.24, 6), '#8f8b99', 7 + Math.cos(i * 0.7) * 0.85, y0 + 0.08, PZ + 9 + Math.sin(i * 0.7) * 0.85));
      for (let i = 0; i < 4; i++) W.push(P(cyl(0.09, 0.1, 1.2, 6), wood2, 7, y0 + 0.25, PZ + 9, 1.2, i * 0.8, 0));
      W.push(
        P(cyl(0.32, 0.32, 1.9, 9), wood, 7, y0 + 0.25, PZ + 11.4, 0, 0, Math.PI / 2),
        P(cyl(0.32, 0.32, 1.9, 9), wood, 9.4, y0 + 0.25, PZ + 9, Math.PI / 2),
      );
      solids.push({ x: 7, z: PZ + 9, r: 0.95 });
      // barriles, cajas, redes, letrero y banderines
      for (const [x, z] of [
        [3.2, PZ + 3.4],
        [3.9, PZ + 4.1],
        [-4.9, PZ - 34.6],
      ]) {
        const y = z < PZ - 20 ? DECK : y0;
        W.push(
          P(cyl(0.36, 0.36, 0.95, 10), wood, x, y + 0.47, z),
          P(cyl(0.39, 0.39, 0.1, 10), '#2f4a52', x, y + 0.25, z),
          P(cyl(0.39, 0.39, 0.1, 10), '#2f4a52', x, y + 0.7, z),
        );
        solids.push({ x, z, r: 0.45 });
      }
      W.push(
        P(box(0.9, 0.7, 0.7), '#d29a5e', 5, DECK + 0.35, PZ - 34.8, 0, 0.3),
        P(box(0.7, 0.55, 0.6), '#c08a58', 5, DECK + 0.97, PZ - 34.8, 0, 0.8),
      );
      solids.push({ x: 5, z: PZ - 34.8, r: 0.65 });
      const sx = START.x - 7,
        sz = START.z - 5,
        sy = height(sx, sz);
      W.push(
        P(cyl(0.1, 0.12, 2.4, 6), wood2, sx, sy + 1.1, sz),
        ...at(
          [
            P(box(1.9, 0.5, 0.12), '#e9c48f', 0, 0, 0),
            P(cone(0.32, 0.5, 4), '#e9c48f', 1.12, 0, 0, 0, 0, -Math.PI / 2, 1, 1, 0.3),
            P(box(1.2, 0.09, 0.04), '#7a4a2e', -0.1, 0.08, 0.08),
            P(box(0.8, 0.09, 0.04), '#7a4a2e', -0.2, -0.1, 0.08),
          ],
          sx,
          sy + 1.95,
          sz,
          0.6,
        ),
      );
      const fc = ['#ff6a4d', '#ffd166', '#fff6dc', '#5cb8c4'];
      for (const [a, b] of [
        [
          [-9.2, 4.6, PZ + 13.6],
          [3.6, 4.2, PZ + 13],
        ],
        [
          [3.6, 4.2, PZ + 13],
          [11.5, 4.7, PZ + 10.4],
        ],
      ])
        for (let i = 1; i < 14; i++) {
          const t = i / 14,
            y = lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.75;
          W.push(
            P(
              cone(0.16, 0.4, 3),
              fc[i % 4],
              lerp(a[0], b[0], t),
              y + y0 + 0.92,
              lerp(a[2], b[2], t),
              Math.PI,
              0,
              0,
              1,
              1,
              0.25,
            ),
          );
        }
      for (let i = 3; i < 44; i += 2)
        for (const s of [1]) {
          const p = pathPts[i],
            q = pathPts[i + 1],
            dx = q[0] - p[0],
            dz = q[1] - p[1],
            l = Math.hypot(dx, dz),
            x = p[0] + (dz / l) * 3.4 * s,
            z = p[1] - (dx / l) * 3.4 * s;
          if (Math.hypot(x, z - PZ - 10) < 20) continue;
          const y = height(x, z);
          W.push(P(cyl(0.1, 0.12, 1.2, 6), wood, x, y + 0.5, z));
          const n = pathPts[i + 2],
            nx = n[0] + (dz / l) * 3.4 * s,
            nz = n[1] - (dx / l) * 3.4 * s,
            ny = height(nx, nz),
            L = Math.hypot(nx - x, nz - z);
          for (const h of [0.5, 0.85])
            W.push(
              P(
                box(0.07, 0.12, L),
                '#c08a58',
                (x + nx) / 2,
                (y + ny) / 2 + h,
                (z + nz) / 2,
                -Math.atan2(ny - y, L),
                Math.atan2(nx - x, nz - z),
              ),
            );
        }
      scene.add(mk(W, 0));
      scene.add(new T.Mesh(merge(glow), glowMat), new T.Mesh(merge(win), winMat));
    }
    const lights = [lampAt[0], lampAt[2], lampAt[3]].map((p) => {
      const l = new T.PointLight(0xffb45e, 0, 17, 1.6);
      l.position.copy(p);
      scene.add(l);
      return l;
    });
    const FIRE = V(7, 1.35, PZ + 9),
      fire = new T.Group();
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(
        cone(0.3 - 0.03 * i, 0.9, 7),
        new T.MeshBasicMaterial({ color: ['#ff6a3d', '#ff8f3f', '#ffb347', '#ffd166', '#fff0b0'][i] }),
      );
      m.position.set((hash(i, 2) - 0.5) * 0.35, 0.55, (hash(i, 5) - 0.5) * 0.35);
      fire.add(m);
    }
    fire.position.copy(FIRE);
    scene.add(fire);
    const fireL = new T.PointLight(0xff8a3c, 6, 14, 1.6);
    fireL.position.set(7, 2.6, PZ + 9);
    scene.add(fireL);
    // humo y luciérnagas
    const flyN = 90,
      flyG = new T.BufferGeometry(),
      flyP = new Float32Array(flyN * 3),
      flyB = [];
    for (let i = 0; i < flyN; i++) {
      const a = 0.7 + rnd() * 1.7,
        r = shoreR(a) + rnd() * 28 - 3,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      flyB.push([x, Math.max(0, height(x, z)) + 0.6 + rnd() * 1.8, z]);
    }
    flyG.setAttribute('position', new T.BufferAttribute(flyP, 3));
    const fireGlow = document.createElement('canvas');
    fireGlow.width = fireGlow.height = 64;
    const fireCtx = fireGlow.getContext('2d');
    const fireGradient = fireCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [r, alpha] of [[0,1],[.18,1],[.3,.5],[.6,.16],[1,0]])
      fireGradient.addColorStop(r, 'rgba(255,255,255,' + alpha + ')');
    fireCtx.fillStyle = fireGradient;
    fireCtx.fillRect(0,0,64,64);
    const flyLight = new T.BufferAttribute(new Float32Array(flyN*3), 3);
    flyG.setAttribute('color', flyLight);
    const flies = new T.Points(
      flyG,
      new T.PointsMaterial({ map: new T.CanvasTexture(fireGlow), vertexColors: true, blending: T.AdditiveBlending,
        size: 0.52, transparent: true, depthWrite: false }),
    );
    flies.frustumCulled = false;
    scene.add(flies);
    // aves
    const birds = [];
    for (let i = 0; i < 7; i++) {
      const g = new T.Group(),
        w = [-1, 1].map((s) => {
          const q = new T.BufferGeometry();
          q.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.22, 0, 0, -0.22, s * 1.15, 0.1, -0.1], 3));
          const m = new T.Mesh(q, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }));
          g.add(m);
          return m;
        });
      g.userData = { w, a: i * 0.25 + hash(i, 1) * 0.3, r: 38 + i * 4.5, y: 20 + hash(i, 2) * 7 };
      scene.add(g);
      birds.push(g);
    }

    MT = 0;
    /* ───────── Personaje ───────── */
    const skin = '#f2b98c',
      coat = '#f2b632',
      coat2 = '#d98f1f',
      navy = '#274b6b';
    const hero = new T.Group(),
      torso = new T.Group(),
      head = new T.Group();
    const bodyP = () => [
        P(
          lathe([
            [0.0, -0.02],
            [0.32, 0],
            [0.355, 0.045],
            [0.35, 0.13],
            [0.32, 0.24],
            [0.312, 0.26],
            [0.314, 0.29],
            [0.25, 0.5],
            [0.245, 0.55],
            [0.17, 0.68],
            [0, 0.72],
          ]),
          coat,
        ),
        P(new T.TorusGeometry(0.345, 0.03, 6, 20), coat2, 0, 0.05, 0, Math.PI / 2),
        P(new T.TorusGeometry(0.17, 0.075, 8, 16), '#ff6a4d', 0, 0.67, 0, Math.PI / 2),
        P(box(0.13, 0.34, 0.05), '#ff6a4d', -0.14, 0.55, -0.22, -0.35, 0, 0.15),
        P(ball(0.028, 6), '#fff6dc', 0, 0.42, 0.27),
        P(ball(0.028, 6), '#fff6dc', 0, 0.25, 0.325),
        P(ball(0.026, 6), '#fff6dc', 0, 0.105, 0.35),
        ...[-1, 1].flatMap((s) => [
          P(ball(0.1, 8), coat2, s * 0.205, 0.18, 0.263, 0, s * 0.66, s * 0.18, 0.93, 0.23, 0.16),
          P(ball(0.075, 8), coat, s * 0.205, 0.14, 0.271, 0, s * 0.66, s * 0.18, 1, 0.69, 0.21),
        ]),
      ],
      body = mk(bodyP(), OUT);
    const packStyles = [
      ['Senderista', '#785039', '#bd7342', '#e39d5c', '#36888b'],
      ['Marinera', '#143c58', '#22567b', '#398fb2', '#ff6748'],
      ['Flor del bosque', '#2d594d', '#428567', '#8ebd62', '#ffd577'],
      ['Cielo nocturno', '#322756', '#624482', '#8968ae', '#6bcbda'],
    ];
    const moods = ['Natural', 'Alegre', 'Concentrado', 'Asombro'];
    const styleIndex = (i) => Number.isInteger(i) && i >= 0 && i < 4 ? i : 0;
    function equipPack(to, index) {
      const k = styleIndex(index);
      if (to.userData.packIndex === k) return;
      const old = to.userData.packMesh;
      if (old) {
        to.remove(old);
        old.geometry.dispose();
      }
      const [, trim, bag, flap, roll] = packStyles[k];
      const parts = [
        P(ball(0.23, 12), trim, 0, 0.34, -0.307, 0, 0, 0, 1.02, 1.12, 0.64),
        P(ball(0.2, 12), bag, 0, 0.29, -0.36, 0, 0, 0, 1.04, 0.9, 0.59),
        P(ball(0.205, 12), flap, 0, 0.408, -0.397, 0, 0, 0, 1.02, 0.54, 0.47),
        P(cyl(0.091, 0.091, 0.475, 12), roll, 0, 0.569, -0.337, 0, 0, Math.PI / 2),
        ...[-1, 1].flatMap((s) => [
          P(new T.TorusGeometry(0.169, 0.028, 5, 14), trim, s * 0.179, 0.47, -0.031, 0, Math.PI / 2, 0, 1.45, 1.05, 1),
          P(cyl(0.097, 0.097, 0.042, 12), trim, s * 0.14, 0.569, -0.337, 0, 0, Math.PI / 2),
          P(new T.TorusGeometry(0.055, 0.012, 5, 12), '#fff4cf', s * 0.238, 0.569, -0.337, 0, Math.PI / 2),
          P(box(0.032, 0.124, 0.024), trim, s * 0.119, 0.34, -0.46),
          P(box(0.05, 0.033, 0.027), '#ffd375', s * 0.119, 0.331, -0.467),
        ]),
      ];
      if (!k) parts.push(
        P(ball(0.072, 10), '#264e5c', 0, 0.39, -0.495, 0, 0, 0, 1, 1, 0.25),
        P(new T.TorusGeometry(0.072, 0.012, 5, 14), '#ffcd72', 0, 0.39, -0.502),
        P(box(0.018, 0.1, 0.01), '#fff1c4', 0, 0.39, -0.516, 0, 0, -0.45),
      );
      else if (k === 1) {
        parts.push(P(new T.TorusGeometry(0.096, 0.036, 7, 18), roll, 0, 0.369, -0.501));
        for (let i = 0; i < 4; i++)
          parts.push(P(new T.TorusGeometry(0.096, 0.039, 7, 4, 0.57), '#fffaed', 0, 0.369, -0.501, 0, 0, i * TAU / 4 - 0.285));
      } else if (k === 2) {
        for (let i = 0; i < 7; i++) {
          const a = i * TAU / 7;
          parts.push(P(ball(0.042, 7), '#fff5da', Math.cos(a) * 0.072, 0.382 + Math.sin(a) * 0.072, -0.5, 0, 0, a, 1.38, 0.74, 0.43));
        }
        parts.push(P(ball(0.048, 9), '#ffb82d', 0, 0.382, -0.52, 0, 0, 0, 1, 1, 0.6));
      } else {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5;
          parts.push(P(cone(0.063, 0.123, 4), '#ffe089', -Math.sin(a) * 0.066, 0.369 + Math.cos(a) * 0.066, -0.5, 0, 0, a, 1, 1, 0.42));
        }
        parts.push(P(ball(0.06, 8), '#ffe089', 0, 0.369, -0.507, 0, 0, 0, 1, 1, 0.43));
      }
      const mesh = mk(parts, OUT);
      to.userData.packIndex = k;
      to.userData.packMesh = mesh;
      to.add(mesh);
    }
    // Los párpados, las cejas y la boca comparten una malla. Cada cara conserva
    // sus propias expresiones aunque varios vecinos compartan geometría.
    const faceShapes = new Map();
    function faceMesh(q) {
      const beard = q.st === 'barba' || q.st === 'bigote',
        key = q.h + '/' + q.st;
      if (!faceShapes.has(key)) {
        const eyes = [], brows = [], mouth = [],
          lipY = beard ? -0.153 : -0.112,
          lipZ = q.st === 'barba' ? 0.272 : 0.24;
        for (const s of [-1, 1]) {
          eyes.push(
            P(ball(0.042, 9), '#24212a', s * 0.102, 0.017, 0.24, 0, s * 0.29, 0, 1, 1.36, 0.51),
            P(ball(0.026, 7), '#70473b', s * 0.103, 0.001, 0.252, 0, s * 0.29, 0, 1.14, 0.9, 0.39),
            P(ball(0.024, 7), '#1a202a', s * 0.101, 0.021, 0.257, 0, s * 0.29, 0, 1, 1.3, 0.32),
            P(ball(0.012, 6), '#fffef5', s * 0.101 - 0.008, 0.041, 0.266),
            P(ball(0.0055, 5), '#ffe6b0', s * 0.102 + 0.013, -0.005, 0.265),
          );
          brows.push(P(ball(0.052, 8), q.h, s * 0.107, q.st === 'lacio' ? 0.118 : 0.101, 0.228,
            0, s * 0.39, -s * 0.11, 1, beard ? 0.31 : 0.235, 0.23));
        }
        mouth.push(P(ball(0.053, 12), '#793b37', 0, lipY, lipZ, 0, 0, 0, 1, 0.185, 0.16));
        const geo = merge([...eyes, ...brows, ...mouth]),
          base = geo.attributes.position,
          count = (parts) => parts.reduce((n, p) => n + (p.g.index || p.g.attributes.position).count, 0),
          endEyes = count(eyes),
          endBrows = endEyes + count(brows),
          blink = new T.BufferAttribute(new Float32Array(base.count * 3), 3),
          open = blink.clone(),
          mood = blink.clone(),
          wink = blink.clone();
        for (let i = 0; i < base.count; i++) {
          const x = base.getX(i), y = base.getY(i);
          if (i < endEyes) {
            blink.setY(i, (0.017 - y) * 0.9 - 0.005 + 4 * (Math.abs(x) - 0.102) ** 2);
            // Los ojos se redondean al sorprenderse y se entornan al sonreír.
            open.setY(i, (y - 0.017) * 0.19);
            mood.setY(i, (0.017 - y) * 0.26);
            if (x > 0) wink.setY(i, blink.getY(i));
          } else if (i < endBrows) {
            mood.setY(i, 0.009 - (Math.abs(x) - 0.102) * 0.22);
            open.setY(i, 0.016);
            wink.setY(i, x > 0 ? -0.013 : 0.015);
          } else {
            base.setY(i, y + x * x * 3.4);
            open.setXYZ(i, -x * 0.2, (y - lipY) * 1.9 - 0.006, 0);
            mood.setXYZ(i, x * 0.22, x * x * 4.8, 0);
            wink.setY(i, Math.max(0, x) * 0.23);
          }
        }
        geo.morphTargetsRelative = true;
        geo.morphAttributes.position = [blink, open, mood, wink];
        faceShapes.set(key, geo);
      }
      return new T.Mesh(faceShapes.get(key), toon);
    }
    const blinkAt = (time) => {
      const phase = (time + Math.sin(time * 0.77) * 0.42) % 4.65;
      return sm(clamp(1 - Math.abs(phase - 0.15) / 0.115));
    };
    function express(face, time, opening, mood, wink = 0) {
      const weights = face.morphTargetInfluences;
      weights[0] = blinkAt(time) * (1 - wink);
      weights[1] = opening;
      weights[2] = mood;
      weights[3] = wink;
    }
    /* Cabeza según el personaje: piel, peinado y rasgos */
    const hairDyes = [null, '#c4522b', '#f1bd64', '#6c51a0'];
    function headOf(q, hair = 0, cut = 0) {
      const g = new T.Group(),
        H = hairDyes[hair] || q.h,
        sh = C(q.sk).multiplyScalar(0.8).getStyle(),
        ck = C(q.sk).lerp(C('#ff6a5a'), 0.38).getStyle(),
        st = [q.st, 'fleco', 'rodete', 'trenzas'][cut],
        X = [P(ball(0.27, 18), q.sk, 0, 0, 0, 0, 0, 0, 1, 0.95, 0.95), P(ball(0.275, 16), H, 0, 0.04, -0.045)],
        Y = [];
      const lock = C(H).lerp(C('#e5ad7a'), 0.075).getStyle();
      for (const s of [-1, 1]) {
        X.push(P(ball(0.054, 8), q.sk, s * 0.257, -0.033, 0.018, 0, 0, -s * 0.2, 0.72, 1.13, 0.79));
        Y.push(P(ball(0.029, 7), ck, s * 0.274, -0.034, 0.054, 0, 0, 0, 0.63, 1.2, 0.5));
      }
      if (st === 'fleco') {
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 0.081;
          X.push(P(ball(0.083, 10), i === 2 ? lock : H, x, 0.178 + i * 0.009,
            0.184 - x * x * 2.4, 0.35, x * 2, -0.52, 0.79, 1.27, 0.73));
        }
        for (const side of [-1, 1])
          X.push(P(ball(0.12, 9), H, side * 0.221, 0.07, 0, 0, 0, 0, 0.51, 1.14, 1));
      }
      if (st === 'rodete') {
        for (const side of [-1, 1]) {
          X.push(P(ball(0.12, 10), H, side * 0.249, 0.04, -0.17),
            P(new T.TorusGeometry(0.106, 0.023, 6, 14), '#63d5bf', side * 0.275, 0.044, -0.183, 0, -side * 0.82),
            P(ball(0.139, 12), H, side * 0.344, 0.038, -0.245),
            P(ball(0.091, 10), lock, side * 0.369, 0.055, -0.314));
        }
      }
      if (st === 'trenzas') {
        for (const side of [-1, 1]) {
          for (let i = 0; i < 8; i++) {
            const r = 0.099 - i * 0.006, d = i % 2 ? -1 : 1;
            X.push(P(ball(r, 9), i % 2 ? H : lock, side * (0.261 + d * 0.014), 0.056 - i * 0.072,
              -0.027 + i * 0.036, -0.31, 0, side * d * 0.61, 0.85, 1.3, 1));
          }
          X.push(P(ball(0.059, 9), '#f16d58', side * 0.252, -0.505, 0.24, 0, 0, 0, 1, 0.61, 1),
            P(ball(0.056, 9), H, side * 0.249, -0.578, 0.257, -0.13, 0, 0, 1.03, 1.32, 0.91));
        }
      }
      if (st !== 'lacio' && st !== 'afro' && st !== 'fleco') {
        X.push(
          P(ball(0.086, 9), H, -0.078, 0.198, 0.148, 0.18, -0.28, 0.42, 1.68, 0.69, 0.7),
          P(ball(0.078, 9), lock, 0.066, 0.207, 0.146, 0.24, 0.3, -0.44, 1.44, 0.7, 0.83),
          P(ball(0.069, 8), H, 0.171, 0.141, 0.116, 0.16, 0.3, -0.88, 1.4, 0.78, 0.78),
        );
      }
      if (st === 'afro')
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * i / 8;
          X.push(P(ball(0.086 + (i % 3) * 0.009, 9), i % 3 ? H : lock,
            0.286 * Math.cos(a), Math.sin(a) * 0.245 + 0.035, 0.065));
        }
      if (st === 'corto' || st === 'barba' || st === 'bigote') X.push(P(ball(0.1, 8), H, 0, -0.14, -0.25));
      if (st === 'largo') {
        X.push(P(ball(0.25, 14), H, 0, -0.2, -0.15, 0.12, 0, 0, 1.08, 1.35, 0.62));
        for (const k of [-1, 1]) X.push(P(ball(0.09, 8), H, k * 0.24, -0.16, 0.03, 0, 0, k * 0.1, 0.7, 2.1, 0.9));
      }
      if (st === 'afro')
        for (const k of [-1, 1])
          X.push(P(ball(0.18, 12), H, k * 0.3, -0.03, -0.12), P(ball(0.12, 10), H, k * 0.25, -0.2, -0.13));
      if (st === 'colitas')
        for (const k of [-1, 1])
          X.push(
            P(ball(0.075, 8), '#5cb8c4', k * 0.29, -0.05, -0.05),
            P(ball(0.11, 10), H, k * 0.36, -0.17, -0.06, 0, 0, k * 0.35, 0.85, 1.6, 0.85),
          );
      if (st === 'lacio') {
        X.push(
          P(ball(0.285, 18), H, 0, 0.055, -0.03, -0.12, 0, 0, 1.03, 1, 1),
          P(ball(0.26, 14), H, 0, -0.3, -0.17, 0.08, 0, 0, 1.12, 1.75, 0.5),
          P(ball(0.15, 12), H, 0.12, 0.225, 0.08, 0.5, 0, -0.6, 1.45, 0.6, 0.75),
          P(ball(0.1, 10), H, -0.17, 0.19, 0.09, 0.4, 0, 0.75, 1.25, 0.6, 0.75),
        );
        for (const k of [-1, 1])
          X.push(
            P(ball(0.1, 10), H, k * 0.255, -0.12, 0.045, 0, 0, k * 0.05, 0.72, 2.5, 0.95),
            P(ball(0.105, 10), H, k * 0.235, -0.43, 0.13, -0.22, 0, k * -0.1, 0.8, 2.2, 0.72),
            P(ball(0.07, 9), H, k * 0.2, -0.66, 0.2, -0.1, 0, k * -0.25, 0.8, 1.5, 0.7),
          );
      }
      if (q.st === 'lacio') {
        for (const k of [-1, 1]) {
          Y.push(
            P(box(0.15, 0.026, 0.03), '#3b281f', k * 0.105, 0.078, 0.268, 0, k * 0.28, k * 0.05),
            P(box(0.03, 0.03, 0.03), '#3b281f', k * 0.19, 0.068, 0.235, 0, k * 0.6),
            P(
              new T.TorusGeometry(0.066, 0.0085, 6, 18),
              '#dcb564',
              k * 0.105,
              0.018,
              0.27,
              0,
              k * 0.25,
              0,
              1.08,
              0.95,
              1,
            ),
            P(box(0.012, 0.014, 0.2), '#3b281f', k * 0.232, 0.06, 0.13, 0, k * 0.16),
            P(ball(0.02, 7), '#4fb3c4', k * 0.272, -0.13, 0.05),
            P(ball(0.014, 6), '#1d1719', k * 0.272, -0.17, 0.05, 0, 0, 0, 1, 1.8, 1),
          );
        }
        Y.push(
          P(box(0.05, 0.012, 0.014), '#dcb564', 0, 0.045, 0.288),
        );
      }
      if (st === 'mono') X.push(P(ball(0.14, 10), H, 0, 0.02, -0.33), P(ball(0.1, 8), H, 0, -0.14, -0.24));
      if (q.st === 'barba') X.push(P(ball(0.2, 12), H, 0, -0.18, 0.1, 0, 0, 0, 1.18, 0.95, 0.8));
      Y.push(
        P(ball(0.045, 8), sh, 0, -0.03, 0.265),
        P(ball(0.05, 7), ck, -0.17, -0.07, 0.19, 0, 0, 0, 1, 0.6, 0.4),
        P(ball(0.05, 7), ck, 0.17, -0.07, 0.19, 0, 0, 0, 1, 0.6, 0.4),
      );
      if (q.st === 'barba' || q.st === 'bigote')
        for (const k of [-1, 1])
          Y.push(
            P(ball(0.06, 8), H, k * 0.055, -0.095, 0.255, 0, 0, k * -0.3, 1.25, 0.5, 0.5),
          );
      if (q.st === 'largo' || q.st === 'afro')
        for (const k of [-1, 1])
          Y.push(
            P(box(0.06, 0.014, 0.02), '#22333b', k * 0.145, 0.065, 0.225, 0, -k * 0.5, k * 0.5),
            P(ball(0.028, 7), q.st === 'afro' ? '#ff6a4d' : '#ffd166', k * 0.265, -0.12, 0.06),
          );
      if (q.st === 'colitas')
        for (const [x, y] of [
          [-0.15, -0.03],
          [-0.19, -0.05],
          [0.15, -0.03],
          [0.19, -0.05],
          [-0.17, 0],
          [0.17, 0],
        ])
          Y.push(P(ball(0.009, 4), '#c0703f', x, y, 0.225));
      if (st === 'mono')
        for (const k of [-1, 1])
          Y.push(
            P(new T.TorusGeometry(0.066, 0.011, 5, 14), '#22505c', k * 0.1, 0.02, 0.268),
            P(box(0.05, 0.012, 0.012), '#22505c', k * 0.02, 0.03, 0.27),
          );
      Object.assign(g.userData, { base: q, hair, cut, expression: faceMesh({ ...q, h: H }) });
      g.add(mk(X, OUT), mk(Y), g.userData.expression);
      g.userData.locks = [];
      if (st === 'largo' || st === 'colitas') {
        for (const s of [-1, 1]) {
          const mesh = mk([P(ball(.088, 8),H,0,-.12,0,0,0,s*.22,1,1.98,1.05)]);
          mesh.position.set(s*.254,.016,-.13);
          g.add(mesh);
          g.userData.locks.push({mesh,s});
        }
      }
      return g;
    }
    function styleHead(model, hair, cut) {
      const before = model.userData;
      hair = styleIndex(hair);
      cut = styleIndex(cut);
      if (before.hair === hair && before.cut === cut) return before.expression;
      const updated = headOf(before.base, hair, cut);
      // Los ojos y la boca usan el caché de caras compartido.
      for (const mesh of model.children) if (mesh !== before.expression) mesh.geometry.dispose();
      model.clear();
      model.add(...updated.children.slice());
      model.userData = updated.userData;
      return model.userData.expression;
    }
    const heads = {};
    for (const k in CHARS) {
      heads[k] = headOf(CHARS[k]);
      head.add(heads[k]);
    }
    const HATS = {
      buzo: (o) => [
        P(new T.SphereGeometry(0.41, 20, 12, 0, TAU, 0, 1.25), o.c, 0, 0.03, 0),
        P(
          new T.SphereGeometry(0.41, 20, 10, Math.PI * 0.86, Math.PI * 1.28, 1.2, 1),
          o.c,
          0,
          0.03,
          0,
          0,
          (Math.PI / 2) * 0,
        ),
        P(new T.TorusGeometry(0.33, 0.055, 8, 24), o.c2, 0, -0.27, 0, Math.PI / 2),
        P(new T.TorusGeometry(0.25, 0.035, 8, 24), o.c2, 0, 0.02, 0.33),
        P(cyl(0.07, 0.07, 0.1, 10), o.c2, 0, 0.45, 0),
        ...[-1, 1].map((k) => P(new T.TorusGeometry(0.09, 0.025, 7, 16), o.c2, k * 0.4, 0.03, 0, 0, Math.PI / 2)),
        ...Array.from({ length: 8 }, (_, i) =>
          P(ball(0.02, 5), o.c2, Math.cos(i * 0.785) * 0.25, 0.02 + Math.sin(i * 0.785) * 0.25, 0.365),
        ),
      ],
      nada: (o) => [P(ball(0.02, 4), '#ffffff', 0, 0, 0)],
      corona: (o) => [
        P(cyl(0.3, 0.29, 0.13, 18), o.c, 0, 0.27, -0.02, -0.08),
        ...Array.from({ length: 7 }, (_, i) =>
          P(cone(0.075, 0.2, 5), o.c, Math.cos(i * 0.8976) * 0.27, 0.42, Math.sin(i * 0.8976) * 0.27 - 0.03),
        ),
        ...Array.from({ length: 7 }, (_, i) =>
          P(
            ball(0.03, 7),
            i % 2 ? '#ff6a4d' : o.c2,
            Math.cos(i * 0.8976) * 0.3,
            0.28,
            Math.sin(i * 0.8976) * 0.3 - 0.02,
          ),
        ),
      ],
      paja: (o) => [
        P(
          lathe(
            [
              [0.56, 0.0],
              [0.5, 0.045],
              [0.29, 0.09],
              [0.26, 0.27],
              [0.15, 0.36],
              [0, 0.37],
            ],
            20,
          ),
          o.c,
          0,
          0.12,
          0,
          -0.08,
        ),
        P(
          lathe(
            [
              [0, 0.0],
              [0.56, -0.005],
            ],
            20,
          ),
          '#d8b566',
          0,
          0.12,
          0,
          -0.08,
        ),
        P(cyl(0.29, 0.306, 0.08, 20), o.c2, 0, 0.245, -0.01, -0.08),
      ],
      gorra: (o) => [
        P(
          lathe(
            [
              [0.305, 0],
              [0.31, 0.08],
              [0.26, 0.2],
              [0.14, 0.28],
              [0, 0.3],
            ],
            18,
          ),
          o.c,
          0,
          0.09,
          -0.02,
          -0.1,
        ),
        P(cyl(0.25, 0.25, 0.035, 16), o.c, 0, 0.115, 0.25, 0.1, 0, 0, 0.95, 1, 0.85),
        P(ball(0.035, 6), o.c2, 0, 0.39, -0.05),
        P(ball(0.075, 8), o.c2, 0, 0.2, 0.255, 0, 0, 0, 1, 0.9, 0.4),
      ],
      lana: (o) => [
        P(
          lathe(
            [
              [0.3, 0],
              [0.315, 0.1],
              [0.27, 0.25],
              [0.14, 0.36],
              [0, 0.39],
            ],
            18,
          ),
          o.c,
          0,
          0.1,
          -0.02,
          -0.1,
        ),
        P(new T.TorusGeometry(0.295, 0.06, 7, 22), o.c2, 0, 0.12, -0.01, Math.PI / 2 - 0.1),
        P(ball(0.105, 10), o.c2, 0, 0.53, -0.07),
      ],
      copa: (o) => [
        P(cyl(0.5, 0.5, 0.045, 24), o.c, 0, 0.14, -0.02, -0.05),
        P(cyl(0.33, 0.28, 0.46, 20), o.c, 0, 0.38, -0.04, -0.05),
        P(cyl(0.292, 0.29, 0.1, 20), o.c2, 0, 0.21, -0.03, -0.05),
      ],
      tric: (o) => [
        P(
          lathe(
            [
              [0.3, 0],
              [0.31, 0.1],
              [0.25, 0.24],
              [0.12, 0.31],
              [0, 0.32],
            ],
            18,
          ),
          o.c,
          0,
          0.1,
          -0.02,
          -0.06,
        ),
        ...[0, 1, 2].flatMap((i) => {
          const a = i * 2.094 + Math.PI;
          return at(
            [P(box(0.62, 0.2, 0.05), o.c, 0, 0.2, 0.3, 0.34), P(box(0.64, 0.035, 0.06), o.c2, 0, 0.3, 0.335, 0.34)],
            0,
            0,
            -0.02,
            a,
          );
        }),
        P(ball(0.055, 8), '#fff6ee', 0, 0.27, 0.3, 0, 0, 0, 1, 1, 0.5),
        P(box(0.18, 0.03, 0.02), '#fff6ee', 0, 0.2, 0.33, 0.3, 0, 0.6),
        P(box(0.18, 0.03, 0.02), '#fff6ee', 0, 0.2, 0.33, 0.3, 0, -0.6),
      ],
      cap: (o) => [
        P(cyl(0.36, 0.29, 0.17, 18), o.c, 0, 0.26, -0.02, -0.1),
        P(cyl(0.3, 0.3, 0.09, 18), o.c2, 0, 0.145, -0.01, -0.1),
        P(cyl(0.25, 0.25, 0.03, 16), o.c2, 0, 0.11, 0.2, 0.22, 0, 0, 1, 1, 0.75),
        P(ball(0.055, 8), '#ffd166', 0, 0.17, 0.3, 0, 0, 0, 1.3, 1, 0.4),
      ],
    };
    const hatM = {};
    for (const [k, o] of Object.entries(ROPA.hat.o)) {
      hatM[k] = mk(HATS[o.k || 'paja'](o), OUT);
      head.add(hatM[k]);
    }
    head.position.y = 0.95;
    torso.add(body, head);
    const limb = (parts, x, y) => {
      const g = new T.Group();
      g.add(mk(parts, OUT));
      g.position.set(x, y, 0);
      return g;
    };
    const arm = (s) =>
      limb(
        [
          P(new T.CylinderGeometry(0.075, 0.1, 0.36, 12, 7), coat, 0, -0.17, 0),
          P(ball(0.083, 9), coat, 0, -0.022, 0),
          P(cyl(0.093, 0.098, 0.023, 10), coat, 0, -0.25, 0),
          P(cyl(0.105, 0.105, 0.06, 8), coat2, 0, -0.34, 0),
          P(ball(0.085, 8), skin, 0, -0.42, 0),
          P(ball(0.035, 7), skin, -s * 0.043, -0.405, 0.065, 0.4, 0, 0, 1, 1.25, 1),
        ],
        s * 0.27,
        0.57,
      );
    const leg = (s) =>
      limb(
        [
          P(new T.CylinderGeometry(0.1, 0.09, 0.34, 12, 7), navy, 0, -0.14, 0),
          P(cyl(0.105, 0.11, 0.2, 8), '#6e4226', 0, -0.33, 0),
          P(cyl(0.116, 0.114, 0.042, 10), '#a76d41', 0, -0.245, 0),
          P(ball(0.12, 8), '#6e4226', 0, -0.41, 0.05, 0, 0, 0, 0.9, 0.6, 1.35),
          P(ball(0.12, 10), '#493330', 0, -0.454, 0.054, 0, 0, 0, 0.95, 0.2, 1.39),
        ],
        s * 0.13,
        0.48,
      );
    const aL = arm(1),
      aR = arm(-1),
      lL = leg(1),
      lR = leg(-1),
      jL = [lL, lR, aL, aR].map(joint);
    const tinta = [0, 1].map((i) => {
      const g = i ? aR : aL,
        q = i ? -1 : 1,
        W = [];
      const F = (x, y, z, s, c) => {
        for (let j = 0; j < 5; j++)
          W.push(
            P(
              ball(0.021 * s, 6),
              c,
              x,
              y + Math.sin(j * 1.257) * 0.024 * s,
              z + Math.cos(j * 1.257) * 0.024 * s,
              0,
              0,
              0,
              0.35,
              1,
              1,
            ),
          );
        W.push(P(ball(0.013 * s, 5), '#e8b04a', x + q * 0.005, y, z, 0, 0, 0, 0.5, 1, 1));
      };
      F(q * 0.088, -0.1, 0.02, 1.25, '#b8566a');
      F(q * 0.094, -0.17, -0.025, 0.95, '#8a6aa8');
      F(q * 0.092, -0.2, 0.04, 0.8, '#c9705c');
      for (let j = 0; j < 6; j++)
        W.push(
          P(
            ball(0.02, 5),
            '#3f6f5c',
            q * 0.09,
            -0.07 - j * 0.028,
            (j % 2 ? 1 : -1) * 0.045,
            (j % 2 ? 1 : -1) * 0.7,
            0,
            0,
            0.3,
            1.5,
            0.55,
          ),
        );
      const m = mk(W, 0);
      m.material = rico(new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 }), jL[2 + i]);
      m.castShadow = false;
      g.add(m);
      return m;
    });
    torso.add(aL, aR);
    torso.position.y = 0.44;
    hero.add(torso, lL, lR);
    /* Tres cañas por tramos: cada tramo gira un poco y la caña se dobla */
    const rod = new T.Group(),
      RL = outMat(0.009),
      rodM = [
        {
          L: 2.35,
          r0: 0.034,
          c: ['#e3c46f', '#d6b25a'],
          ring: '#8a6428',
          rw: 1.55,
          handle: [
            P(cyl(0.047, 0.05, 0.46, 8), '#8a4f2c', 0, 0, 0),
            ...[-0.16, -0.08, 0, 0.08, 0.16].map((y) => P(cyl(0.053, 0.053, 0.022, 8), '#e9d7a8', 0, y, 0)),
            P(cyl(0.055, 0.055, 0.09, 10), '#a8754a', 0.08, 0.3, 0, 0, 0, Math.PI / 2),
          ],
        },
        {
          L: 2.6,
          r0: 0.036,
          c: ['#b4602f', '#c8743c'],
          ring: '#dfe8ec',
          rw: 1.5,
          handle: [
            P(cyl(0.052, 0.056, 0.5, 10), '#e0b27c', 0, 0, 0),
            P(ball(0.058, 8), '#ff6a4d', 0, -0.26, 0),
            P(cyl(0.095, 0.095, 0.1, 14), '#b9c6cd', 0.1, 0.32, 0, 0, 0, Math.PI / 2),
            P(cyl(0.06, 0.06, 0.115, 12), '#5d6d76', 0.1, 0.32, 0, 0, 0, Math.PI / 2),
            P(cyl(0.013, 0.013, 0.13, 5), '#5d6d76', 0.17, 0.38, 0),
            P(ball(0.033, 7), '#ff6a4d', 0.2, 0.44, 0),
          ],
        },
        {
          L: 2.95,
          r0: 0.041,
          c: ['#1d2b36', '#263a47'],
          ring: '#ffd166',
          rw: 1.65,
          handle: [
            P(cyl(0.056, 0.062, 0.56, 10), '#1f6f73', 0, 0, 0),
            ...[-0.2, -0.07, 0.07, 0.2].map((y) => P(cyl(0.066, 0.066, 0.03, 10), '#ffd166', 0, y, 0)),
            P(new T.OctahedronGeometry(0.075), '#6fe3ff', 0, -0.35, 0),
            P(cyl(0.125, 0.125, 0.11, 16), '#ffd166', 0.12, 0.36, 0, 0, 0, Math.PI / 2),
            P(cyl(0.082, 0.082, 0.13, 14), '#1d2b36', 0.12, 0.36, 0, 0, 0, Math.PI / 2),
            P(cyl(0.016, 0.016, 0.17, 5), '#ffd166', 0.2, 0.43, 0),
            P(ball(0.042, 8), '#6fe3ff', 0.23, 0.52, 0),
          ],
        },
      ].map((o) => {
        const g = new T.Group(),
          N = 6,
          h = o.L / N,
          seg = [];
        g.add(mk(o.handle, RL));
        let p = g;
        for (let i = 0; i < N; i++) {
          const q = new T.Group(),
            a = lerp(o.r0, 0.009, i / N),
            b = lerp(o.r0, 0.009, (i + 1) / N);
          q.position.y = i ? h : 0.1;
          q.add(
            mk(
              [
                P(cyl(b, a, h, 7), o.c[i % 2], 0, h / 2, 0),
                P(cyl(a * o.rw, a * o.rw, 0.036, 8), o.ring, 0, 0.01, 0),
                ...(i > 1
                  ? [P(new T.TorusGeometry(0.026, 0.006, 4, 8), o.ring, 0, h * 0.6, a + 0.024, Math.PI / 2)]
                  : []),
              ],
              RL,
            ),
          );
          p.add(q);
          seg.push(q);
          p = q;
        }
        const tip = new T.Object3D();
        tip.position.y = h;
        p.add(tip);
        p.add(mk([P(ball(0.018, 6), o.ring, 0, h, 0)], 0));
        rod.add(g);
        return { g, seg, tip };
      });
    rodM[0].tip.name='peerTip';
    let bend = 0;
    const rodNow = () => rodM[S.rod] || rodM[0];
    rod.position.set(0, -0.42, 0.03);
    rod.rotation.x = 1.9;
    aR.add(rod);
    /* Viste al pescador: cambia los colores de los vértices */
    const REG = [
      ['coat', 'c', coat],
      ['coat', 'c2', coat2],
      ['pant', 'c', navy],
      ['scarf', 'c', '#ff6a4d'],
      ['skin', 'c', skin],
    ];
    const regs = (geo) => {
      const a = geo.attributes.color,
        g = [];
      for (const [k, f, h] of REG) {
        const q = C(h),
          l = [];
        for (let i = 0; i < a.count; i++)
          if (Math.abs(a.getX(i) - q.r) + Math.abs(a.getY(i) - q.g) + Math.abs(a.getZ(i) - q.b) < 0.003) l.push(i);
        if (l.length) g.push([k, f, l]);
      }
      return g;
    };
    function paint(geo, g, R, arm) {
      const a = geo.attributes.color,
        p = geo.attributes.position,
        t = C(0);
      for (const [k, q, l] of g) {
        const o = R[k],
          c = C(o[q] || o.c),
          e = o.g && q === 'c' ? C(o.g) : null;
        for (const i of l) {
          t.copy(c);
          if (e) t.lerp(e, sm(arm ? -p.getY(i) * 2.6 : 1 - p.getY(i) * 1.7));
          a.setXYZ(i, t.r, t.g, t.b);
        }
      }
      a.needsUpdate = true;
    }
    const dyes = [body, aL.children[0], aR.children[0], lL.children[0], lR.children[0]].map((m) => ({
      m,
      g: regs(m.geometry),
    }));
    function dress(f = S.fit) {
      equipPack(torso, S.pack);
      const it = (k) => ROPA[k].o[f[k]] || ROPA[k].o[ROPA[k].base],
        w = CHARS[S.who] ? S.who : 'nico',
        ink = CHARS[w].ink && f.coat === 'crema',
        sc = it('scarf'),
        R = { coat: it('coat'), pant: it('pant'), scarf: sc.no ? { c: it('coat').c2 } : sc, skin: { c: CHARS[w].sk } };
      dyes.forEach(({ m, g }, i) =>
        paint(
          m.geometry,
          g,
          ink && (i === 1 || i === 2) ? { ...R, coat: { c: CHARS[w].sk, c2: CHARS[w].sk } } : R,
          m !== body,
        ),
      );
      tinta.forEach((m) => (m.visible = !!ink));
      for (const k in hatM) hatM[k].visible = k === (ROPA.hat.o[f.hat] ? f.hat : 'paja');
      for (const k in heads) heads[k].visible = k === w;
      styleHead(heads[w], S.hair, S.cut);
      const b = CHARS[w].b;
      hero.scale.set(1.12 * b[0], 1.12 * b[1], 1.12 * b[2]);
      if (cola[0]) {
        colaM.color.set(sc.c);
        cola.no = !!sc.no;
        cola[0].visible = !sc.no;
      }
    }
    /* Gente del mundo: mismas piezas, otros colores */
    const nBody = merge(bodyP()),
      nBR = regs(nBody);
    function person(q, R, hat) {
      const g = new T.Group(),
        to = new T.Group(),
        hd = new T.Group(),
        R2 = { ...R, skin: { c: q.sk } },
        cl = (m, G, ar) => {
          const k = (m.geometry || m).clone();
          k.setAttribute('color', k.attributes.color.clone());
          paint(k, G, R2, ar);
          const o = new T.Mesh(k, toon);
          o.castShadow = true;
          o.add(new T.Mesh(k, OUT));
          return o;
        };
      hd.add(headOf(q));
      if (hat) hd.add(mk(HATS[hat.k](hat), OUT));
      hd.position.y = 0.95;
      to.add(cl(nBody, nBR, 0), hd);
      to.position.y = 0.44;
      const L = (i, x, y, p) => {
        const h = new T.Group();
        h.add(cl(dyes[i].m, dyes[i].g, i < 3));
        h.position.set(x, y, 0);
        p.add(h);
        h.userData.j = joint(h);
        return h;
      };
      const a1 = L(1, 0.27, 0.57, to),
        a2 = L(2, -0.27, 0.57, to),
        l1 = L(3, 0.13, 0.48, g),
        l2 = L(4, -0.13, 0.48, g);
      g.add(to);
      const b = q.b || [1, 1, 1];
      g.scale.set(1.12 * b[0], 1.12 * b[1], 1.12 * b[2]);
      g.userData = { a1, a2, l1, l2, to, hd, expression: hd.children[0].userData.expression };
      return g;
    }
    // punta de la bufanda: tres tramos que ondean al correr
    const colaM = new T.MeshToonMaterial({ color: 0xff6a4d, gradientMap: G3 }),
      cola = [];
    {
      let p = torso;
      for (let i = 0; i < 4; i++) {
        const g = new T.Group();
        g.position.set(i ? 0 : 0.1, i ? 0 : 0.7, i ? -0.15 : -0.14);
        const m = new T.Mesh(new T.BoxGeometry(0.13 - 0.012 * i, 0.035, 0.17), colaM);
        m.position.z = -0.075;
        m.castShadow = true;
        g.add(m);
        p.add(g);
        cola.push(g);
        p = g;
      }
    }
    dress();
    scene.add(hero);

    /* Nutria tendera */
    const otter = new T.Group();
    otter.add(
      mk(
        [
          P(
            lathe([
              [0, 0],
              [0.42, 0.02],
              [0.45, 0.4],
              [0.33, 0.85],
              [0.0, 1],
            ]),
            '#8d5f42',
          ),
          P(ball(0.33, 12), '#e9cda4', 0, 0.48, 0.18, 0, 0, 0, 0.85, 1.15, 0.8),
          P(
            lathe([
              [0.44, 0.1],
              [0.46, 0.4],
              [0.36, 0.72],
            ]),
            '#2f7f8f',
          ),
          P(new T.TorusGeometry(0.358, 0.027, 5, 18), '#fff0cb', 0, 0.708, 0, Math.PI / 2),
          P(ball(0.055, 7), '#ffc15a', 0, 0.665, 0.39, 0, 0, 0, 1, 1, 0.5),
        ],
        OUT,
      ),
    );
    const oH = mk(
      [
        P(ball(0.36, 16), '#8d5f42', 0, 0, 0, 0, 0, 0, 1.05, 0.88, 1),
        P(ball(0.09, 8), '#754b33', -0.3, 0.2, 0),
        P(ball(0.09, 8), '#754b33', 0.3, 0.2, 0),
        P(cyl(0.3, 0.33, 0.17, 14), '#fff6dc', 0, 0.33, 0),
        P(cyl(0.34, 0.34, 0.05, 14), '#0d3b46', 0, 0.26, 0.02),
        P(ball(0.048, 8), '#ffd166', 0, 0.272, 0.365, 0, 0, 0, 1, 1, 0.42),
      ],
      OUT,
    );
    oH.add(
      mk([
        P(ball(0.2, 10), '#e9cda4', 0, -0.09, 0.26, 0, 0, 0, 1.15, 0.8, 0.8),
        P(ball(0.065, 8), '#3b2a24', 0, 0, 0.42),
        P(new T.TorusGeometry(0.068, 0.011, 5, 14, 2.34), '#603c33', 0, -0.051, 0.42, 0, 0, Math.PI + 0.4),
        ...[-1, 1].flatMap((s) => [
          P(ball(0.055, 7), '#d88f6c', s * 0.243, -0.003, 0.266, 0, s * 0.62, 0, 1, 0.46, 0.32),
          ...[-1, 0, 1].map((i) => P(box(0.185, 0.008, 0.01), '#fff0d0', s * 0.22, -0.083 + i * 0.033, 0.37,
            0, s * 0.4, i * s * 0.21)),
        ]),
      ]),
    );
    const shopEyes = mk([-1, 1].flatMap((s) => [
      P(ball(0.046, 8), '#22333b', s * 0.15, 0, 0.313, 0, 0, 0, 1, 1.23, 0.8),
      P(ball(0.013, 6), '#fffef5', s * 0.15 - 0.008, 0.018, 0.349),
    ]));
    shopEyes.position.y = 0.08;
    oH.add(shopEyes);
    const shopPaws = [-1, 1].map((s) => {
      const paw = mk([
        P(ball(0.102, 9), '#80553e', 0, -0.035, 0.098, 0.22, 0, 0, 1, 1, 1.68),
        P(ball(0.092, 8), '#b77c56', 0, -0.062, 0.216),
      ], OUT);
      paw.position.set(0.368 * s, 0.79, 0.103);
      otter.add(paw);
      return paw;
    });
    oH.position.y = 1.2;
    otter.add(oH);
    otter.position.set(-11.5, 1.75, PZ + 11);
    otter.rotation.y = 1.2;
    scene.add(otter);
    const SHOP = V(-11.5 + Math.sin(1.2) * 2.9, 0, PZ + 11 + Math.cos(1.2) * 2.9);

    MT = 1;
    const mecen = [];
    /* Bote */
    function hull(c1, c2) {
      const g = new T.BufferGeometry(),
        pos = [],
        ix = [],
        N = 14,
        M = 8;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * 2 - 1,
          w = 0.92 * Math.pow(1 - Math.pow(Math.abs(t), 2.6), 0.6) + 0.03,
          yk = 0.32 * t * t;
        for (let j = 0; j <= M; j++) {
          const a = (j / M) * Math.PI;
          pos.push(-Math.cos(a) * w, 0.52 + yk - Math.pow(Math.sin(a), 0.7) * (0.68 + yk * 0.7), t * 2.15);
        }
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
          const k = i * (M + 1) + j;
          ix.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2);
        }
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      const p = [
        P(g, c1),
        P(box(0.13, 0.98, 0.12), c2, 0, 0.42, 2.12),
        P(box(0.13, 0.98, 0.12), c2, 0, 0.42, -2.12),
        P(box(1.5, 0.08, 0.36), '#e9c48f', 0, 0.36, -0.6),
        P(box(1.45, 0.08, 0.36), '#e9c48f', 0, 0.36, 0.75),
        P(new T.PlaneGeometry(1.25, 3).rotateX(-Math.PI / 2), '#8b5c3a', 0, 0.06, 0),
      ];
      for (let i = 0; i < N; i++)
        for (const s of [0, M]) {
          const a = i * (M + 1) + s,
            b = a + M + 1,
            A = V(...pos.slice(a * 3, a * 3 + 3)),
            B = V(...pos.slice(b * 3, b * 3 + 3)),
            d = B.clone().sub(A),
            m = A.clone().add(B).multiplyScalar(0.5);
          p.push(
            P(
              box(0.11, 0.1, d.length() + 0.05),
              c2,
              m.x,
              m.y + 0.02,
              m.z,
              -Math.asin(d.y / d.length()),
              Math.atan2(d.x, d.z),
            ),
          );
        }
      return mk(p, 0, toon2);
    }
    const boat = new T.Group();
    boat.add(hull('#ff6a4d', '#fff6dc'));
    const oars = [-1, 1].map((s) => {
      const g = new T.Group();
      g.add(
        mk(
          [
            P(cyl(0.035, 0.035, 2.3, 6), '#c98b4e', s * 0.65, 0, 0, 0, 0, Math.PI / 2),
            P(box(0.5, 0.05, 0.22), '#fff6dc', s * 1.85, 0, 0),
          ],
          0,
        ),
      );
      g.position.set(s * 0.86, 0.62, 0.1);
      boat.add(g);
      return g;
    });
    const bl = new T.Group();
    bl.add(mk([P(cyl(0.03, 0.03, 0.95, 5), '#2f4a52', 0, 0.45, 0)], 0));
    const bg = new T.Mesh(ball(0.13, 8), glowMat);
    bg.position.y = 0.95;
    bl.add(bg);
    bl.position.set(0, 0.78, 1.8);
    boat.add(bl);
    const DOCK = { x: 5.4, z: PZ - 17 };
    scene.add(boat);
    for (const [x, z, ry, a] of [
      [-3.7, PZ - 10, 0.1, '#5cb8c4'],
      [-3.9, PZ - 24, -0.08, '#ffd166'],
    ]) {
      const b = hull(a, '#fff6dc');
      b.position.set(x, -0.05, z);
      b.rotation.y = ry;
      scene.add(b);
      mecen.push(b);
    }
    const waterY = (x, z) =>
      0.05 * Math.sin(U.time.value * 1.3 + x * 0.3) + 0.04 * Math.sin(U.time.value * 1.7 + z * 0.35);

    MT = 0;
    /* ───────── Peces 3D ───────── */
    function cefalo(f) {
      const [h, c1, c2, c3, pat] = f.l,
        sq = pat === 'calamar',
        W = [];
      if (sq) {
        W.push(
          P(cone(0.21, 0.75, 14), c1, -0.42, 0, 0, 0, 0, Math.PI / 2),
          P(ball(0.21, 14), c1, -0.06, 0, 0, 0, 0, 0, 1.1, 1, 1),
          P(cone(0.32, 0.26, 3), c3, -0.66, 0, 0, 0, 0, Math.PI / 2, 1, 1, 0.18),
        );
      } else W.push(P(ball(0.3, 16), c1, -0.28, 0.08, 0, 0, 0, 0.3, 1.25, 1, 1), P(ball(0.2, 14), c1, 0, 0, 0));
      for (const q of [-1, 1])
        W.push(
          P(ball(0.065, 10), '#fff6dc', 0.06, 0.07, q * 0.17),
          P(ball(0.035, 8), '#17181d', 0.085, 0.075, q * 0.215),
        );
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785,
          b = sq && i % 4 === 0 ? 1.7 : 1;
        let x = 0.04,
          y = Math.cos(a) * 0.1,
          z = Math.sin(a) * 0.1;
        const cv = [];
        for (let j = 0; j < 8; j++) {
          cv.push(new T.Vector3(x, y, z));
          const k = j / 7,
            q = 0.062 * (1 - k * 0.8);
          if (j % 2) W.push(P(ball(q * 0.5, 5), c2, x, y - q * 0.75, z));
          x += 0.1 * b * (1 - k * 0.25);
          y += Math.cos(a) * (0.055 - 0.09 * k) + Math.sin(j * 1.1 + i) * 0.02;
          z += Math.sin(a) * (0.055 - 0.09 * k) + Math.cos(j * 1.1 + i) * 0.02;
        }
        const tg = new T.TubeGeometry(new T.CatmullRomCurve3(cv), 18, 0.062, 7),
          tp = tg.attributes.position,
          ct = new T.CatmullRomCurve3(cv),
          pp = new T.Vector3();
        for (let j = 0; j <= 18; j++) {
          ct.getPointAt(j / 18, pp);
          const f = 1 - (j / 18) * 0.84;
          for (let u = 0; u < 8; u++) {
            const n = j * 8 + u;
            tp.setXYZ(n, lerp(pp.x, tp.getX(n), f), lerp(pp.y, tp.getY(n), f), lerp(pp.z, tp.getZ(n), f));
          }
        }
        W.push(P(tg, i % 2 ? c1 : c3, 0, 0, 0));
      }
      const m = merge(W),
        o = new T.Mesh(m, toon2);
      o.castShadow = true;
      o.add(new T.Mesh(m, outMat(0.012)));
      return o;
    }
    function largo(f) {
      const [h, c1, c2, c3, pat] = f.l,
        W = [];
      if (pat === 'manta') {
        W.push(
          P(ball(0.3, 18), c1, 0, 0, 0, 0, 0, 0, 1.25, 0.3, 1),
          P(ball(0.29, 16), c2, 0, -0.02, 0, 0, 0, 0, 1.2, 0.28, 0.95),
        );
        for (const q of [-1, 1])
          W.push(
            P(cone(0.34, 0.85, 4), c1, -0.06, 0.01, q * 0.5, (q * Math.PI) / 2, 0, 0, 1, 1, 0.16),
            P(ball(0.035, 8), '#17262c', 0.27, 0.05, q * 0.17),
            P(cone(0.05, 0.2, 6), c1, 0.44, -0.01, q * 0.12, 0, 0, -Math.PI / 2),
          );
        W.push(P(cyl(0.012, 0.035, 0.95, 6), c3, -0.8, 0, 0, 0, 0, Math.PI / 2));
        for (let i = 0; i < 7; i++)
          W.push(
            P(ball(0.035, 6), c2, Math.cos(i * 2.4) * 0.16 - 0.05, 0.082, Math.sin(i * 2.4) * 0.2, 0, 0, 0, 1, 0.3, 1),
          );
      } else {
        const L = [];
        for (let i = 0; i <= 10; i++)
          L.push(
            new T.Vector3(
              0.5 - i * 0.13,
              Math.sin(i * 0.95) * 0.1 * (i / 10 + 0.3),
              Math.cos(i * 0.8) * 0.1 * (i / 10),
            ),
          );
        const cv = new T.CatmullRomCurve3(L),
          g = new T.TubeGeometry(cv, 40, 0.1, 10),
          p = g.attributes.position,
          q = new T.Vector3();
        for (let j = 0; j <= 40; j++) {
          cv.getPointAt(j / 40, q);
          const k = j / 40,
            w = k < 0.12 ? 0.8 + k * 1.8 : 1.02 - Math.pow(k, 1.8) * 0.93;
          for (let i = 0; i <= 10; i++) {
            const n = j * 11 + i;
            p.setXYZ(n, lerp(q.x, p.getX(n), w), lerp(q.y, p.getY(n), w), lerp(q.z, p.getZ(n), w));
          }
        }
        g.computeVertexNormals();
        W.push(
          P(g, c1, 0, 0, 0),
          P(ball(0.13, 14), c1, 0.54, 0.01, 0.1, 0, 0, 0, 1.35, 0.85, 0.95),
          P(ball(0.1, 12), c2, 0.56, -0.045, 0.1, 0, 0, 0, 1.3, 0.6, 0.95),
        );
        for (const s of [-1, 1])
          W.push(
            P(ball(0.034, 8), '#fff6dc', 0.6, 0.07, 0.1 + s * 0.085),
            P(ball(0.02, 8), '#17262c', 0.622, 0.075, 0.1 + s * 0.1),
          );
        for (let j = 1; j < 16; j++) {
          cv.getPointAt(j / 17, q);
          W.push(
            P(
              cone(0.05, 0.16 * (1 - j / 20) + 0.04, 4),
              c3,
              q.x,
              q.y + 0.1 * (1.05 - Math.pow(j / 17, 1.8)),
              q.z,
              0,
              0,
              0.5,
              1,
              1,
              0.35,
            ),
          );
          if (j % 2) W.push(P(ball(0.035, 6), c2, q.x, q.y + 0.02, q.z + 0.085 * (1.05 - j / 17)));
        }
        if (f.boss)
          for (const s of [-1, 1])
            W.push(
              P(cone(0.03, 0.26, 6), '#fff1b8', 0.46, 0.16, 0.1 + s * 0.08, s * 0.4, 0, 0.7),
              P(cyl(0.006, 0.012, 0.3, 5), c3, 0.7, -0.06, 0.1 + s * 0.08, s * 0.6, 0, -1.1),
            );
      }
      const m = merge(W),
        o = new T.Mesh(m, toon2);
      o.castShadow = true;
      o.add(new T.Mesh(m, outMat(0.012)));
      return o;
    }
    function fishMesh(f) {
      if (f.l[4] === 'sierpe' || f.l[4] === 'manta') return largo(f);
      if (f.l[4] === 'pulpo' || f.l[4] === 'calamar') return cefalo(f);
      const [h, c1, c2, c3, pat] = f.l,
        g = ball(0.5, 26),
        a = g.attributes.position,
        parts = [],
        eel = h < 0.2;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i),
          k = x < 0 ? 1 - Math.pow(-x * 2, 2) * 0.35 : 1;
        a.setXYZ(i, x, a.getY(i) * h * 1.05 * k, a.getZ(i) * Math.min(h, 0.42) * 0.62 * k);
      }
      g.computeVertexNormals();
      parts.push(P(g, c1));
      const fin = (pts, c, z = 0) => {
        const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
        const q = new T.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false });
        parts.push(P(q, c, 0, 0, z - 0.009));
      };
      const t = eel ? 0.13 : 0.24;
      fin(
        [
          [-0.42, 0],
          [-0.72, t],
          [-0.64, 0],
          [-0.72, -t],
        ],
        pat === 'galon' ? c3 : c1,
      );
      fin(
        [
          [0.12, h * 0.44],
          [-0.08, h * 0.5 + 0.13],
          [-0.3, h * 0.36 + 0.05],
          [-0.28, h * 0.25],
        ],
        c3,
      );
      fin(
        [
          [0.05, -h * 0.45],
          [-0.1, -h * 0.5 - 0.1],
          [-0.18, -h * 0.35],
        ],
        c1,
      );
      for (const s of [-1, 1]) {
        const zz = Math.min(h, 0.42) * 0.27;
        parts.push(
          P(ball(0.034, 8), '#ffffff', 0.335, h * 0.13, s * zz * 0.8),
          P(ball(0.021, 8), '#17262c', 0.35, h * 0.135, s * (zz * 0.8 + 0.02)),
        );
        if (pat === 'bigote') parts.push(P(cyl(0.005, 0.009, 0.3, 4), c3, 0.5, -0.05, s * 0.08, 0, s * 0.5, 1.9));
      }
      if (pat === 'tiburon' || pat === 'martillo') {
        fin(
          [
            [0.12, h * 0.4],
            [-0.06, h * 0.5 + 0.24],
            [-0.16, h * 0.5 + 0.2],
            [-0.14, h * 0.4],
          ],
          c3,
        );
        fin(
          [
            [-0.4, 0],
            [-0.82, 0.34],
            [-0.68, 0.02],
            [-0.74, -0.17],
          ],
          c1,
        );
        for (const q of [-1, 1])
          parts.push(P(cone(0.09, 0.42, 4), c1, 0.06, -h * 0.3, q * 0.2, q * 1.9, 0, 0.5, 1, 1, 0.3));
        if (pat === 'martillo')
          parts.push(
            P(box(0.13, 0.07, 0.62), c1, 0.47, 0.01, 0),
            P(ball(0.035, 8), '#ffffff', 0.5, 0.01, 0.32),
            P(ball(0.035, 8), '#ffffff', 0.5, 0.01, -0.32),
            P(ball(0.02, 6), '#17262c', 0.525, 0.01, 0.33),
            P(ball(0.02, 6), '#17262c', 0.525, 0.01, -0.33),
          );
        else
          for (let i = 0; i < 9; i++)
            parts.push(
              P(cone(0.014, 0.045, 4), '#ffffff', 0.44 - Math.abs(i - 4) * 0.018, -h * 0.2, (i - 4) * 0.026, Math.PI),
            );
      }
      if (pat === 'vela') {
        parts.push(P(cone(0.02, 0.5, 6), c1, 0.7, 0.015, 0, 0, 0, -Math.PI / 2));
        fin(
          [
            [0.26, h * 0.4],
            [0.24, h * 0.5 + 0.36],
            [0.08, h * 0.5 + 0.46],
            [-0.1, h * 0.5 + 0.4],
            [-0.3, h * 0.4 + 0.16],
            [-0.34, h * 0.3],
          ],
          c3,
        );
      }
      if (pat === 'marlin') {
        parts.push(P(cone(0.02, 0.5, 6), c1, 0.7, 0.015, 0, 0, 0, -Math.PI / 2));
        fin(
          [
            [0.3, h * 0.42],
            [0.2, h * 0.5 + 0.3],
            [0.02, h * 0.5 + 0.1],
            [-0.3, h * 0.4 + 0.03],
            [-0.3, h * 0.3],
          ],
          c3,
        );
      }
      if (pat === 'gallo')
        for (let i = 0; i < 6; i++)
          parts.push(
            P(
              cone(0.014, 0.3 - 0.03 * i, 4),
              c3,
              0.16 - i * 0.045,
              h * 0.5 + 0.12 - 0.012 * i,
              0,
              0,
              0,
              0.35 + i * 0.05,
            ),
          );
      if (pat === 'farol')
        parts.push(
          P(cyl(0.008, 0.012, 0.22, 5), c1, 0.36, h * 0.5 + 0.03, 0, 0, 0, -0.6),
          P(ball(0.05, 8), c3, 0.43, h * 0.5 + 0.13, 0),
        );
      const m = merge(parts),
        p = m.attributes.position,
        c = m.attributes.color,
        n0 = g.index ? g.index.count : a.count,
        A = C(c1),
        B = C(c2),
        D = C(c3),
        q = C(0);
      for (let i = 0; i < n0; i++) {
        const x = p.getX(i),
          y = p.getY(i) / h;
        q.copy(A).lerp(B, sm((0.02 - y) * 4));
        let k = 0;
        if (pat === 'raya') k = Math.sin(x * 30) > 0.45 && y > -0.18;
        else if (pat === 'galon') k = [0.12, -0.08, -0.28].some((v) => Math.abs(x - v) < 0.035) && y > -0.1;
        else if (pat === 'marlin') k = 0.55 * (Math.sin(x * 34) > 0.55 && y > -0.1);
        else if (pat === 'gallo') k = [0.1, -0.14].some((v) => Math.abs(x - v + y * 0.25) < 0.04);
        else if (pat === 'banda') k = Math.abs(y) < 0.09;
        else if (pat === 'mota') k = noise(x * 24 + 9, y * 12 + 9) > 0.68;
        else if (pat === 'mancha') k = noise(x * 6 + 3, y * 3 + p.getZ(i) * 3 + 8) > 0.56 && y > -0.2;
        else if (pat === 'escama') k = 0.4 * (Math.sin(x * 46) * Math.sin(y * 22) > 0.25);
        else if (pat === 'placa') k = Math.abs(y - 0.2) < 0.07 && Math.sin(x * 44) > 0;
        if (k) q.lerp(D, +k);
        c.setXYZ(i, q.r, q.g, q.b);
      }
      const o = new T.Mesh(m, toon2);
      o.castShadow = true;
      o.add(new T.Mesh(m, outMat(0.012)));
      return o;
    }
    function fishSVG(f, known) {
      const [h, c1, c2, c3, pat] = f.l,
        H = h * 78,
        D = known ? 0 : 1,
        a = D ? '#a9b7ae' : c1,
        b = D ? '#a9b7ae' : c2,
        c = D ? '#a9b7ae' : c3,
        id = 'k' + f.id;
      let x = '';
      if (!D) {
        if (pat === 'raya')
          for (let i = 0; i < 5; i++) x += `<path d="M${50 + i * 14} 0l-5 45" stroke="${c}" stroke-width="5"/>`;
        if (pat === 'marlin')
          for (let i = 0; i < 7; i++) x += `<path d="M${46 + i * 11} 0v44" stroke="${c}" stroke-width="2.500"/>`;
        if (pat === 'gallo') x += `<path d="M98 0L90 88M72 0L62 88" stroke="${c}" stroke-width="6"/>`;
        if (pat === 'galon')
          for (let i = 0; i < 3; i++) x += `<path d="M${56 + i * 17} 0v48" stroke="${c}" stroke-width="7"/>`;
        if (pat === 'banda') x += `<path d="M20 44H140" stroke="${c}" stroke-width="${H * 0.17}" opacity=".85"/>`;
        if (pat === 'mota' || pat === 'placa')
          for (let i = 0; i < 14; i++)
            x += `<circle cx="${40 + i * 6.5}" cy="${pat === 'placa' ? 38 : 36 + ((i * 7) % 12)}" r="2.3" fill="${c}"/>`;
        if (pat === 'mancha')
          x += `<ellipse cx="62" cy="34" rx="13" ry="11" fill="${c}"/><ellipse cx="98" cy="36" rx="12" ry="9" fill="${c}"/>`;
        if (pat === 'escama')
          for (let i = 0; i < 24; i++)
            x += `<path d="M${46 + (i % 8) * 8} ${32 + ((i / 8) | 0) * 9}q4 5 0 9" stroke="${c}" stroke-width="1.6" fill="none"/>`;
      }
      if (pat === 'sierpe')
        return `<svg viewBox="0 0 150 88" aria-hidden="true"><path d="M10 60Q26 20 46 48T84 50 118 34" stroke="${a}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M22 34l6-13 7 12ZM56 50l8-12 6 15ZM92 40l8-13 7 11Z" fill="${c}"/><ellipse cx="123" cy="33" rx="17" ry="11" fill="${a}"/>${D ? '' : '<circle cx="127" cy="29" r="4" fill="#fff6dc"/><circle cx="128" cy="29" r="2.200" fill="#17262c"/>'}</svg>`;
      if (pat === 'manta')
        return `<svg viewBox="0 0 150 88" aria-hidden="true"><path d="M75 62Q72 78 60 84" stroke="${c}" stroke-width="4" fill="none"/><path d="M66 20Q75 26 84 20 100 30 144 34 108 46 92 62 75 72 58 62 42 46 6 34 50 30 66 20Z" fill="${a}"/>${D ? '' : '<circle cx="62" cy="32" r="3.500" fill="#fff6dc"/><circle cx="88" cy="32" r="3.500" fill="#fff6dc"/>'}</svg>`;
      if (pat === 'pulpo' || pat === 'calamar') {
        const q = pat === 'calamar',
          o = [];
        for (let i = 0; i < 5; i++)
          o.push(
            q
              ? `M92 ${36 + i * 4}Q116 ${22 + i * 11} ${142 - (i % 2) * 8} ${26 + i * 9}`
              : `M${54 + i * 10} 52Q${36 + i * 20} 66 ${30 + i * 22} ${78 - (i % 2) * 7}`,
          );
        return `<svg viewBox="0 0 150 88" aria-hidden="true"><path d="${o.join('')}" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/>${q ? `<path d="M8 44L38 18 34 44 38 70Z" fill="${c}"/><path d="M10 44Q46 20 84 30q18 14 0 28Q46 68 10 44Z" fill="${a}"/>` : `<path d="M44 56Q34 8 75 8t31 48Q75 68 44 56Z" fill="${a}"/>`}${D ? '' : q ? '<circle cx="86" cy="42" r="6" fill="#fff6dc"/><circle cx="87" cy="42" r="3.200" fill="#17262c"/>' : '<circle cx="63" cy="42" r="6" fill="#fff6dc"/><circle cx="87" cy="42" r="6" fill="#fff6dc"/><circle cx="63" cy="42" r="3" fill="#17262c"/><circle cx="87" cy="42" r="3" fill="#17262c"/>'}</svg>`;
      }
      const bd = `M30 44C44 ${44 - H * 0.62} 98 ${44 - H * 0.72} 134 44C98 ${44 + H * 0.68} 44 ${44 + H * 0.5} 30 44Z`,
        th = h < 0.2 ? 12 : 21;
      return `<svg viewBox="0 0 150 88" aria-hidden="true"><path d="M36 44L10 ${44 - th}Q19 44 10 ${44 + th}Z" fill="${pat === 'galon' ? c : a}"/><path d="M60 ${44 - H * 0.45}Q74 ${28 - H * 0.55} 98 ${44 - H * 0.45}Z" fill="${c}"/><path d="M72 ${44 + H * 0.4}l-10 ${9 + H * 0.1} 22 -6Z" fill="${a}"/>${pat === 'martillo' ? `<path d="M126 26q12 0 11 18t-11 18q-7 0-5-18t5-18Z" fill="${a}"/>` : ''}${pat === 'martillo' || pat === 'tiburon' ? `<path d="M64 ${46 - H * 0.45}L74 8Q84 20 96 ${46 - H * 0.5}Z" fill="${c}"/>` : ''}${pat === 'vela' ? `<path d="M128 42L149 41 128 46Z" fill="${a}"/><path d="M108 ${46 - H * 0.45}L104 6Q74 2 48 ${46 - H * 0.35}Z" fill="${c}"/>` : ''}${pat === 'marlin' ? `<path d="M128 42L149 41 128 46Z" fill="${a}"/><path d="M104 ${44 - H * 0.5}L92 ${20 - H * 0.4} 60 ${44 - H * 0.45}Z" fill="${c}"/>` : ''}${pat === 'gallo' ? `<path d="M96 ${46 - H * 0.5}L88 6 90 ${46 - H * 0.5} 80 9 84 ${46 - H * 0.5} 72 14 77 ${46 - H * 0.5}" fill="none" stroke="${c}" stroke-width="2.500" stroke-linejoin="round"/>` : ''}${pat === 'bigote' ? `<path d="M130 47q10 10 4 20M127 48q0 12 -7 18" stroke="${c}" stroke-width="2" fill="none"/>` : ''}${pat === 'farol' ? `<path d="M112 ${46 - H * 0.4}q8 -18 20 -12" stroke="${a}" stroke-width="3" fill="none"/><circle cx="134" cy="${32 - H * 0.32}" r="6" fill="${c}"/>` : ''}<clipPath id="${id}"><path d="${bd}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0H150V88H0Z" fill="${a}"/><path d="M0 ${44 + H * 0.08}Q75 ${44 + H * 0.3} 150 46V88H0Z" fill="${b}"/>${x}</g>${D ? '' : '<circle cx="117" cy="40" r="4.6" fill="#fff"/><circle cx="118.200" cy="40" r="2.6" fill="#17262c"/>'}</svg>`;
    }
    // sombras nadando
    const shGeo = (() => {
      const s = new T.Shape();
      s.moveTo(0, 1);
      s.quadraticCurveTo(0.34, 0.4, 0.07, -0.6);
      s.lineTo(0.3, -1);
      s.lineTo(0, -0.85);
      s.lineTo(-0.3, -1);
      s.lineTo(-0.07, -0.6);
      s.quadraticCurveTo(-0.34, 0.4, 0, 1);
      const g = new T.ShapeGeometry(s, 8);
      g.rotateX(Math.PI / 2);
      return g;
    })();
    const shoal = [];
    for (let i = 0; i < 24; i++) {
      const m = new T.Mesh(
        shGeo,
        new T.MeshBasicMaterial({
          color: 0x06313f,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      m.renderOrder = 3;
      const a = rnd() * TAU,
        r = i < 9 ? 0 : rnd() * 60;
      let x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (i < 9) {
        x = (rnd() - 0.5) * 26;
        z = PZ - 14 - rnd() * 32;
      }
      m.position.set(x, 0.03, z);
      m.userData = { a: rnd() * TAU, v: 0.5 + rnd() * 0.7, s: 0.4 + rnd() * 0.6, w: 0 };
      scene.add(m);
      shoal.push(m);
    }
    noRefl.push(...shoal);

    /* Flotador, línea, ondas, salpicaduras, lluvia */
    const bob = mk(
      [
        P(ball(0.14, 12), '#ff4d3a'),
        P(ball(0.142, 12), '#fff6dc', 0, -0.02, 0, 0, 0, 0, 1, 0.7, 1),
        P(cyl(0.02, 0.02, 0.24, 5), '#17323a', 0, 0.2, 0),
      ],
      outMat(0.014),
    );
    bob.visible = false;
    scene.add(bob);
    const lineG = new T.BufferGeometry();
    lineG.setAttribute('position', new T.BufferAttribute(new Float32Array(48), 3));
    const line = new T.Line(lineG, new T.LineBasicMaterial({ color: 0xfffbe8, transparent: true, opacity: 0.85 }));
    line.frustumCulled = false;
    line.visible = false;
    scene.add(line);
    const rg = new T.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2),
      rings = Array.from({ length: 26 }, () => {
        const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
        m.visible = false;
        m.renderOrder = 4;
        scene.add(m);
        return m;
      });
    let ri = 0;
    const ring = (x, z, s = 1, l = 1.4) => {
      if (x > 1500) s *= 0.42;
      const m = rings[ri++ % 26];
      m.position.set(x, 0.045, z);
      m.userData = { t: 0, s, l };
      m.visible = true;
    };
    const dg = ball(0.07, 6),
      drops = Array.from({ length: 44 }, () => {
        const m = new T.Mesh(dg, new T.MeshBasicMaterial({ color: 0xeafcff }));
        m.visible = false;
        scene.add(m);
        return m;
      });
    let di = 0;
    noRefl.push(...rings, ...drops);
    const splash = (x, z, n = 10, f = 1) => {
      ring(x, z, f * 1.5);
      ring(x, z, f * 0.8, 0.9);
      for (let i = 0; i < n; i++) {
        const m = drops[di++ % 44],
          a = Math.random() * TAU,
          v = 0.5 + Math.random() * 1.4;
        m.position.set(x, 0.1, z);
        m.userData = { v: V(Math.cos(a) * v * f, 2 + Math.random() * 2.6 * f, Math.sin(a) * v * f) };
        m.visible = true;
      }
    };
    const RN = phone ? 500 : 1100,
      rp = new Float32Array(RN * 6),
      rw = new Float32Array(RN * 2);
    for (let i = 0; i < RN; i++) {
      const x = Math.random() * 40,
        y = Math.random() * 24,
        z = Math.random() * 40;
      rp.set([x, y, z, x, y, z], i * 6);
      rw[i * 2 + 1] = 1;
    }
    const rainG = new T.BufferGeometry();
    rainG.setAttribute('position', new T.BufferAttribute(rp, 3));
    rainG.setAttribute('e', new T.BufferAttribute(rw, 1));
    const rain = new T.LineSegments(
      rainG,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: U.time, o: U.rain, c: { value: V() } },
        vertexShader:
          'attribute float e;uniform float time;uniform vec3 c;void main(){vec3 p=position;p.y-=time*21.;p=mod(p-c,vec3(40.,24.,40.))+c-vec3(20.,10.,20.);p.y+=e*.75;p.x+=e*.08;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
        fragmentShader: 'uniform float o;void main(){gl_FragColor=vec4(.82,.93,1.,.42*o);}',
      }),
    );
    rain.frustumCulled = false;
    rain.renderOrder = 6;
    scene.add(rain);
    noRefl.push(rain, line);

    MT = 1;
    /* ───────── Lago helado ───────── */
    let area = 'lago';
    const cryMat = new T.MeshToonMaterial({
      vertexColors: true,
      gradientMap: G3,
      emissive: 0x3fb4e8,
      emissiveIntensity: 0.15,
    });
    const holes = [],
      iceShoal = [],
      IFIRE = V(CABIN.x + 4.6, 0, CABIN.z + 3.2);
    {
      const A = 300,
        rg = [];
      for (let d = -5; d < 46; d += 1.15 + Math.max(0, d) * 0.02) rg.push(d);
      for (let d = 48; d < 330; d += 4.5 + (d - 48) * 0.025) rg.push(d);
      const n = rg.length,
        pos = new Float32Array(n * (A + 1) * 3),
        col = new Float32Array(n * (A + 1) * 3),
        uv = new Float32Array(n * (A + 1) * 2),
        ix = [],
        sn = C('#e6f0fa'),
        s2 = C('#c3d8ee'),
        rk = C('#75809c'),
        r2 = C('#98a0b8'),
        ic = C('#a9d8ea'),
        t = C(0);
      for (let i = 0; i < n; i++)
        for (let j = 0; j <= A; j++) {
          const a = (j / A) * TAU,
            p = onP(a, rg[i]),
            u = p.x - IX,
            z = p.z,
            y = rg[i] < 0 ? rg[i] * 0.12 : iceH(p.x, z),
            k = i * (A + 1) + j,
            sl = rg[i] < 1 ? 0 : Math.hypot(iceH(p.x + 1.2, z) - y, iceH(p.x, z + 1.2) - y) / 1.2,
            nn = fbm(u * 0.05, z * 0.05);
          pos.set([p.x, y, z], k * 3);
          uv.set([u / 17, z / 17], k * 2);
          t.copy(sn).lerp(s2, sm((nn - 0.4) * 4));
          if (rg[i] < 1.5) t.lerp(ic, 0.6 * sm((1.5 - rg[i]) / 2));
          t.lerp(rk.clone().lerp(r2, nn), sm((sl - 1.05) * 2.2));
          col.set([t.r, t.g, t.b], k * 3);
          if (i < n - 1 && j < A) ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const m = new T.Mesh(g, tierraMat(1));
      m.receiveShadow = true;
      scene.add(m);
    }
    const ice = new T.Mesh(
      new T.CircleGeometry(84, 72).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        uniforms: { ...watU, top: skyU.top },
        vertexShader: water.material.vertexShader,
        fragmentShader: `varying vec3 w;varying vec4 r;uniform sampler2D rf;uniform float time,fogN,fogF;uniform vec3 amb,sunC,sun,fogC,top;${NOISE}
 float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float h=h2(i+g);vec2 o=g+.5+.45*vec2(sin(h*6.3),cos(h*40.))-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){vec3 v=cameraPosition-w;float dist=length(v);v/=dist;vec2 q=w.xz-vec2(${IX}.,0.);float an=atan(q.y,q.x),dd=length(q)-(66.+8.*sin(2.*an+1.)+6.*sin(3.*an+2.2));
 float n=fb(q*.09+4.),f=fb(q*.5);vec2 wq=q+2.4*vec2(vn(q*.4),vn(q*.4+9.));vec3 c=mix(vec3(.045,.3,.47),vec3(.3,.7,.82),smoothstep(.3,.7,n));c*=amb;
 vec4 ru=r;ru.xy+=(vec2(vn(q*2.),vn(q*2.+5.))-.5)*.05*r.w;vec3 re=texture2DProj(rf,ru).rgb;float fr=pow(1.-max(v.y,0.),2.4);c=mix(c,re,clamp(.12+fr*.72,0.,.75));
 float nr=smoothstep(80.,12.,dist);float c1=cell(wq*.13),c2=cell(wq*.42+7.);c+=amb*(.42*smoothstep(.035,.0,c1)+.1*smoothstep(.2,.0,c1)+.22*nr*smoothstep(.04,.0,c2)*smoothstep(.45,.6,n));
 vec2 bu=q*1.7;float bh=h2(floor(bu));c+=amb*.22*nr*step(.86,bh)*smoothstep(.2*bh,.05,length(fract(bu)-.5));
 float sn=smoothstep(.53,.6,fb(q*.075+20.)+.16*(f-.5));sn=max(sn,smoothstep(-5.,-.5,dd+3.*(f-.5)));vec3 sc=mix(vec3(.66,.79,.92),vec3(.88,.94,1.),smoothstep(.35,.6,f))*amb*1.02;c=mix(c,sc,sn*.95);
 vec3 hv=normalize(v+sun);c+=sunC*(1.-sn)*smoothstep(.45,.9,pow(max(hv.y,0.),900.)*(.5+vn(q*5.)))*.45;float sp=h2(floor(q*9.));c+=nr*sn*amb*.5*step(.994,sp)*step(.4,fract(sp*91.+time*.3+dot(v,vec3(3.))));
 c=mix(c,fogC,smoothstep(fogN,fogF,dist));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
      }),
    );
    ice.position.set(IX, 0, 0);
    scene.add(ice);
    noRefl.push(ice);
    const blob = new T.Mesh(
      new T.CircleGeometry(0.52, 20).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x0c3350, transparent: true, opacity: 0.36, depthWrite: false }),
    );
    blob.renderOrder = 3;
    blob.visible = false;
    scene.add(blob);
    noRefl.push(blob);
    {
      const L = [],
        W = [],
        gl = [],
        wi = [],
        K = [],
        wood = '#8a6244',
        dark = '#5f412f',
        cy0 = 1;
      // pinos nevados, rocas y cristales
      const pn = [P(cyl(0.16, 0.3, 1.6, 6), '#5a4035', 0, 0.7, 0)];
      [
        [1.75, 2.6, 2.3, 0],
        [1.4, 2.3, 3.7, 0.4],
        [1.02, 2, 5, 0.8],
        [0.6, 1.6, 6.2, 0],
      ].forEach(([q, h, y, a], i) => {
        pn.push(
          P(cone(q, h, 9), ['#23566b', '#2b6478', '#377585', '#4a8894'][i], 0, y, 0, 0, a),
          P(cone(q * 0.74, h * 0.72, 9), '#f3f9ff', 0, y + h * 0.17, 0, 0, a + 0.3),
        );
      });
      const pines = [],
        rocks = [];
      for (let i = 0; i < 2600 && pines.length < 300; i++) {
        const a = rnd() * TAU,
          d = 8 + rnd() * rnd() * 95,
          p = onP(a, d);
        if (
          Math.hypot(p.x - ENTRY.x, p.z - ENTRY.z) < 15 ||
          Math.hypot(p.x - CABIN.x, p.z - CABIN.z) < 14 ||
          fbm(p.x * 0.04, p.z * 0.04) < 0.42
        )
          continue;
        const y = iceH(p.x, p.z);
        if (Math.hypot(iceH(p.x + 1, p.z) - y, iceH(p.x, p.z + 1) - y) > 1.1 || y > 50) continue;
        const s = 0.8 + rnd() * 0.8;
        pines.push({ x: p.x, y: y - 0.15, z: p.z, a: rnd() * 6, s });
        if (d < 40) solids.push({ x: p.x, z: p.z, r: 0.55 * s });
      }
      instS(merge(pn), leafMat, pines, true, 8, IX);
      for (let i = 0; i < 70; i++) {
        const p = onP(rnd() * TAU, 1 + rnd() * 34);
        if (Math.hypot(p.x - ENTRY.x, p.z - ENTRY.z) < 11 || Math.hypot(p.x - CABIN.x, p.z - CABIN.z) < 13) continue;
        const s = 0.4 + rnd() * rnd() * 2;
        rocks.push({ x: p.x, y: iceH(p.x, p.z) + s * 0.1, z: p.z, a: rnd() * 6, s });
        if (s > 0.6) solids.push({ x: p.x, z: p.z, r: s * 0.8 });
      }
      const ro = new T.IcosahedronGeometry(1, 1);
      instS(
        merge([
          P(ro, '#7f89a4', 0, 0, 0, 0, 0, 0, 1, 0.72, 0.9),
          P(ro, '#f3f9ff', 0, 0.3, 0, 0, 0.4, 0, 0.82, 0.52, 0.76),
        ]),
        toon,
        rocks,
        true,
        6,
        IX,
      );
      const oc = (q, h) => {
        const g = new T.CylinderGeometry(q * 0.75, q, h, 6),
          t = new T.ConeGeometry(q * 0.75, h * 0.32, 6);
        return [g, t];
      };
      const spike = (x, y, z, q, h, rx, rz) => {
        const [g, t] = oc(q, h),
          c = ['#8fdcf5', '#b9ecfb', '#6cc4ea'][Math.abs((x * 7) | 0) % 3];
        K.push(
          ...at(
            [P(g, c, 0, h / 2, 0), P(t, '#eafaff', 0, h * 1.16, 0)].map((p) => {
              p.m.premultiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz)));
              return p;
            }),
            x,
            y - 0.4,
            z,
          ),
        );
      };
      const cl = (x, z, k) => {
        const y = iceH(x, z);
        spike(x, y, z, 0.62 * k, 3.6 * k, 0.05, 0.04);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + x;
          spike(
            x + Math.cos(a) * 0.95 * k,
            y,
            z + Math.sin(a) * 0.95 * k,
            (0.28 + 0.1 * (i % 3)) * k,
            (1.4 + 0.55 * (i % 3)) * k,
            Math.sin(a) * 0.42,
            -Math.cos(a) * 0.42,
          );
        }
        solids.push({ x, z, r: 1.45 * k });
      };
      for (const [a, d, k] of [
        [0.35, -9, 1.5],
        [1.05, -4, 1],
        [-0.6, -14, 1.9],
        [-1.7, -3, 2.4],
        [-2.5, -8, 1.3],
        [3.0, -12, 1.1],
        [1.95, -5, 0.8],
      ]) {
        const p = onP(a, d);
        cl(p.x, p.z, k);
      }
      scene.add(mk(K, 0, cryMat));
      // barco atrapado
      const sh = hull('#7a4f3a', '#d9c7a4');
      sh.scale.setScalar(5.2);
      sh.position.set(SHIP.x, -0.5, SHIP.z);
      sh.rotation.set(-0.1, 0.75, 0.2);
      scene.add(sh);
      const mst = new T.Group();
      mst.add(
        mk(
          [
            P(cyl(0.2, 0.3, 11, 8), dark, 0, 5, 0),
            P(cyl(0.11, 0.11, 6.4, 6), dark, 0, 8.2, 0, 0, 0, Math.PI / 2),
            P(cyl(0.09, 0.09, 4.4, 6), dark, 0, 5, 0, 0, 0, Math.PI / 2 + 0.12),
            P(new T.PlaneGeometry(3.4, 3, 1, 1), '#e9e2d0', -1.1, 6.7, 0.06, 0, 0, 0.05),
            P(new T.PlaneGeometry(1.5, 1.9), '#d8cfb8', 1.75, 7.2, 0.06, 0, 0, -0.1),
            P(cone(0.35, 1.3, 5), '#f3f9ff', -2.4, 8.35, 0, 0, 0, 0, 2.4, 0.22, 0.7),
            P(cone(0.35, 1.3, 5), '#f3f9ff', 1.8, 8.35, 0, 0, 0, 0, 2.8, 0.2, 0.7),
          ],
          0,
          toon2,
        ),
      );
      mst.position.copy(sh.position);
      mst.rotation.copy(sh.rotation);
      scene.add(mst);
      for (let i = -4; i <= 4; i++)
        solids.push({
          x: SHIP.x + Math.sin(0.75) * i * 2.2,
          z: SHIP.z + Math.cos(0.75) * i * 2.2,
          r: 4.2 - Math.abs(i) * 0.62,
        });
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU,
          lx = Math.cos(a) * 4.7,
          lz = Math.sin(a) * 11.6,
          x = SHIP.x + lx * Math.cos(0.75) + lz * Math.sin(0.75),
          z = SHIP.z - lx * Math.sin(0.75) + lz * Math.cos(0.75);
        L.push({ x, y: -0.05, z, a: i * 2.3, s: 0.55 + 0.5 * hash(i, 4), h: 0.7 });
      }
      inst(
        merge([
          P(new T.IcosahedronGeometry(1, 0), '#cfeefa', 0, 0, 0, 0.3, 0, 0.2, 1, 0.6, 0.8),
          P(new T.IcosahedronGeometry(0.7, 0), '#f3f9ff', 0.5, 0.2, 0.4),
        ]),
        toon,
        L,
      );
      // cabaña de Nilo
      const ca = [P(box(6, 0.5, 5.2), '#7d879f', 0, 0.1, 0)];
      for (let i = 0; i < 7; i++)
        ca.push(
          P(cyl(0.24, 0.24, 5.9, 8), i % 2 ? wood : '#9a7050', 0, 0.55 + i * 0.43, 2.1, 0, 0, Math.PI / 2),
          P(cyl(0.24, 0.24, 5.9, 8), i % 2 ? wood : '#9a7050', 0, 0.55 + i * 0.43, -2.1, 0, 0, Math.PI / 2),
          P(cyl(0.24, 0.24, 4.7, 8), i % 2 ? '#9a7050' : wood, 2.65, 0.72 + i * 0.43, 0, Math.PI / 2),
          P(cyl(0.24, 0.24, 4.7, 8), i % 2 ? '#9a7050' : wood, -2.65, 0.72 + i * 0.43, 0, Math.PI / 2),
        );
      ca.push(
        P(prism(5.2, 2.5, 4.4), '#9a7050', 0, 3.4, 0, 0, Math.PI / 2),
        P(box(6.9, 0.2, 3.5), dark, 0, 4.55, 1.45, 0.76),
        P(box(6.9, 0.2, 3.5), dark, 0, 4.55, -1.45, -0.76),
        P(box(7.1, 0.34, 3.6), '#f3f9ff', 0, 4.78, 1.5, 0.76),
        P(box(7.1, 0.34, 3.6), '#f3f9ff', 0, 4.78, -1.5, -0.76),
        P(cyl(0.24, 0.24, 7.1, 8), '#f3f9ff', 0, 5.95, 0, 0, 0, Math.PI / 2),
        P(box(0.8, 2.3, 0.8), '#7d879f', 1.6, 5.7, -0.9),
        P(box(0.95, 0.2, 0.95), '#f3f9ff', 1.6, 6.9, -0.9),
        P(box(1.2, 2.1, 0.16), '#b5483a', -1.3, 1.55, 2.38),
        P(ball(0.07, 6), '#ffd166', -0.9, 1.5, 2.5),
        P(box(2.4, 0.16, 1), '#e9c48f', 1.35, 1.25, 2.75),
        P(box(2.2, 1.1, 0.8), wood, 1.35, 0.65, 2.75),
      );
      wi.push(
        P(box(1.5, 0.9, 0.12), '#fff', 1.35, 2.3, 2.36),
        P(box(0.12, 0.9, 1), '#fff', 2.92, 2.1, 0),
        P(box(0.12, 0.9, 1), '#fff', -2.92, 2.1, 0),
      );
      for (let i = 0; i < 9; i++)
        ca.push(P(cone(0.07, 0.35 + 0.25 * (i % 3), 5), '#c9efff', -3 + i * 0.75, 3.2, 2.85, Math.PI));
      const cr = 0.9;
      W.push(...at(ca, CABIN.x, cy0 - 0.1, CABIN.z, cr));
      solids.push({ x: CABIN.x, z: CABIN.z, r: 3.3 });
      scene.add(new T.Mesh(merge(at(wi, CABIN.x, cy0 - 0.1, CABIN.z, cr)), winMat));
      // fogata, troncos, salida del túnel y faroles
      const fy = (IFIRE.y = iceH(IFIRE.x, IFIRE.z));
      for (let i = 0; i < 9; i++)
        W.push(
          P(
            ball(0.24, 6),
            '#7d879f',
            IFIRE.x + Math.cos(i * 0.7) * 0.85,
            fy + 0.08,
            IFIRE.z + Math.sin(i * 0.7) * 0.85,
          ),
        );
      for (let i = 0; i < 4; i++) W.push(P(cyl(0.09, 0.1, 1.2, 6), dark, IFIRE.x, fy + 0.25, IFIRE.z, 1.2, i * 0.8, 0));
      solids.push({ x: IFIRE.x, z: IFIRE.z, r: 0.95 });
      const by = iceH(ENTRY.x, ENTRY.z + 5);
      W.push(
        P(new T.TorusGeometry(2.9, 0.7, 7, 18, Math.PI), '#7f89a4', ENTRY.x, by, ENTRY.z + 5),
        P(new T.TorusGeometry(3, 0.5, 7, 18, Math.PI), '#f3f9ff', ENTRY.x, by + 0.45, ENTRY.z + 5.1),
        P(ball(3.6, 12), '#7f89a4', ENTRY.x, by + 0.6, ENTRY.z + 8.9, 0, 0, 0, 1.5, 1.25, 1),
        P(ball(3.4, 12), '#f3f9ff', ENTRY.x, by + 2.4, ENTRY.z + 9.3, 0, 0, 0, 1.5, 0.95, 1),
      );
      solids.push({ x: ENTRY.x, z: ENTRY.z + 8, r: 3.2 });
      for (const s of [-1, 1]) {
        const x = ENTRY.x + s * 4.2,
          z = ENTRY.z + 3,
          y = iceH(x, z);
        W.push(P(cyl(0.08, 0.1, 2.5, 6), dark, x, y + 1.1, z), P(cone(0.26, 0.22, 6), '#f3f9ff', x, y + 2.75, z));
        gl.push(P(ball(0.19, 8), '#fff', x, y + 2.48, z));
      }
      const lx = CABIN.x - Math.sin(cr + 0.9) * -4.4,
        lz = CABIN.z + Math.cos(cr + 0.9) * 4.4;
      W.push(P(cyl(0.08, 0.1, 2.5, 6), dark, lx, iceH(lx, lz) + 1.1, lz));
      gl.push(P(ball(0.19, 8), '#fff', lx, iceH(lx, lz) + 2.45, lz));
      scene.add(mk(W, 0), new T.Mesh(merge(gl), glowMat));
      const tun = new T.Mesh(new T.CircleGeometry(2.8, 24, 0, Math.PI), new T.MeshBasicMaterial({ color: 0x123a55 }));
      tun.position.set(ENTRY.x, by, ENTRY.z + 5.05);
      tun.rotation.y = Math.PI;
      scene.add(tun);
    }
    const iFire = fire.clone();
    iFire.position.copy(IFIRE);
    scene.add(iFire);
    const iFireL = new T.PointLight(0xff8a3c, 14, 16, 1.6);
    iFireL.position.copy(IFIRE).setY(IFIRE.y + 1.3);
    scene.add(iFireL);
    MT = 0;
    /* Nilo, el zorro ártico */
    const fox = new T.Group();
    fox.add(
      mk(
        [
          P(
            lathe([
              [0, 0],
              [0.4, 0.02],
              [0.43, 0.4],
              [0.3, 0.85],
              [0, 1],
            ]),
            '#eaf2fa',
          ),
          P(
            lathe([
              [0.45, 0.05],
              [0.47, 0.42],
              [0.36, 0.74],
            ]),
            '#b5483a',
          ),
          P(new T.TorusGeometry(0.27, 0.1, 8, 16), '#ffd166', 0, 0.86, 0, Math.PI / 2),
          P(ball(0.085, 7), '#eaf2fa', 0.42, 0.72, 0.24),
          P(ball(0.085, 7), '#eaf2fa', -0.42, 0.72, 0.24),
          P(ball(0.3, 10), '#ffffff', 0.42, 0.35, -0.42, 0.5, 0, -0.4, 0.7, 1.5, 0.7),
        ],
        OUT,
      ),
    );
    const fxH = mk(
      [
        P(ball(0.36, 16), '#f4f9ff', 0, 0, 0, 0, 0, 0, 1.08, 0.86, 0.95),
        P(cone(0.17, 0.5, 8), '#f4f9ff', 0, -0.08, 0.42, Math.PI / 2),
        P(cone(0.15, 0.42, 6), '#f4f9ff', -0.23, 0.36, 0, 0, 0, 0.2),
        P(cone(0.15, 0.42, 6), '#f4f9ff', 0.23, 0.36, 0, 0, 0, -0.2),
      ],
      OUT,
    );
    fxH.add(
      mk([
        P(ball(0.06, 8), '#22333b', 0, -0.08, 0.67),
        P(ball(0.045, 8), '#22333b', -0.15, 0.06, 0.3),
        P(ball(0.045, 8), '#22333b', 0.15, 0.06, 0.3),
        P(cone(0.08, 0.26, 6), '#e8a6a0', -0.225, 0.36, 0.07, 0, 0, 0.2),
        P(cone(0.08, 0.26, 6), '#e8a6a0', 0.225, 0.36, 0.07, 0, 0, -0.2),
      ]),
    );
    fxH.position.y = 1.24;
    fox.add(fxH);
    const FOX = V(
      CABIN.x + Math.sin(0.9) * 4.3 + Math.cos(0.9) * -1.5,
      0,
      CABIN.z + Math.cos(0.9) * 4.3 - Math.sin(0.9) * -1.5,
    );
    FOX.y = iceH(FOX.x, FOX.z);
    fox.position.copy(FOX);
    fox.rotation.y = 0.9;
    scene.add(fox);
    solids.push({ x: FOX.x, z: FOX.z, r: 0.5 });
    /* Agujeros, peces bajo el hielo, nieve y huellas */
    const hoG = merge([
        ...Array.from({ length: 12 }, (_, i) =>
          P(
            new T.IcosahedronGeometry(0.17 + 0.07 * (i % 3), 0),
            i % 2 ? '#f3f9ff' : '#cfe8f6',
            Math.cos(i * 0.5236) * 0.86,
            0.04,
            Math.sin(i * 0.5236) * 0.86,
            i,
            i * 2,
            0,
          ),
        ),
      ]),
      hoC = new T.CircleGeometry(0.84, 24).rotateX(-Math.PI / 2),
      hoM = new T.MeshBasicMaterial({ color: 0x06304a }),
      hoR = new T.RingGeometry(0.7, 0.84, 24).rotateX(-Math.PI / 2),
      hoN = new T.MeshBasicMaterial({ color: 0x9fdcf0 });
    function addHole(x, z, own) {
      const g = new T.Group(),
        c = new T.Mesh(hoC, hoM),
        q = new T.Mesh(hoR, hoN),
        m = new T.Mesh(hoG, toon);
      c.position.y = 0.012;
      q.position.y = 0.018;
      m.receiveShadow = true;
      g.add(c, q, m);
      g.position.set(x, 0, z);
      scene.add(g);
      holes.push({ x, z, own, g });
      const mine = holes.filter((h) => h.own);
      if (mine.length > 5) {
        scene.remove(mine[0].g);
        holes.splice(holes.indexOf(mine[0]), 1);
      }
    }
    for (const [a, d] of [
      [1.35, -9],
      [1.9, -14],
      [2.45, -8],
      [0.9, -20],
    ]) {
      const p = onP(a, d);
      addHole(p.x, p.z);
    }
    addHole(IX + 6, 4);
    for (let i = 0; i < 16; i++) {
      const m = new T.Mesh(
          shGeo,
          new T.MeshBasicMaterial({
            color: 0x04283f,
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        ),
        p = onP(rnd() * TAU, -10 - rnd() * 50);
      m.renderOrder = 3;
      m.position.set(p.x, 0.008, p.z);
      m.userData = { a: rnd() * TAU, v: 0.5 + rnd() * 0.7, s: 0.45 + rnd() * 0.7 };
      scene.add(m);
      iceShoal.push(m);
    }
    noRefl.push(...iceShoal);
    const auger = mk(
      [
        P(cyl(0.035, 0.035, 1.5, 6), '#2f4a52', 0, 0.95, 0),
        P(cyl(0.03, 0.03, 0.5, 6), '#b5483a', 0, 1.7, 0, 0, 0, Math.PI / 2),
        P(cone(0.17, 0.8, 8), '#9fb4c4', 0, 0.35, 0, Math.PI),
      ],
      OUT,
    );
    for (let i = 0; i < 5; i++)
      auger.add(mk([P(new T.TorusGeometry(0.13, 0.03, 5, 10, 5), '#d9e6ef', 0, 0.12 + i * 0.15, 0, 1.4, 0, i)], 0));
    auger.visible = false;
    scene.add(auger);
    const SN = phone ? 700 : 1700,
      snp = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) snp.set([Math.random() * 44, Math.random() * 26, Math.random() * 44], i * 3);
    const snG = new T.BufferGeometry();
    snG.setAttribute('position', new T.BufferAttribute(snp, 3));
    const snow = new T.Points(
      snG,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: U.time, o: { value: 0.3 }, px: { value: 1 }, c: { value: V() }, amb: watU.amb },
        vertexShader:
          'uniform float time,o,px;uniform vec3 c;varying float a;void main(){vec3 p=position;float k=fract(p.x*7.3+p.z*3.1);p.y-=time*(1.3+k*1.2);p.x+=sin(time*.7+k*40.)*.8+time*.8;p=mod(p-c,vec3(44.,26.,44.))+c-vec3(22.,11.,22.);a=step(k,.18+o*.82);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(px*(.05+.06*k)/max(-m.z,.5),14.*px/900.);}',
        fragmentShader:
          'varying float a;uniform vec3 amb;void main(){float d=length(gl_PointCoord-.5);if(a<.5||d>.5)discard;gl_FragColor=vec4(amb*1.1+.12,smoothstep(.5,.2,d)*.9);\n#include <colorspace_fragment>\n}',
      }),
    );
    snow.frustumCulled = false;
    snow.renderOrder = 6;
    snow.visible = false;
    scene.add(snow);
    noRefl.push(snow);
    // Dibujo de la suela en relieve, con talón y tacos independientes.
    const sole = document.createElement('canvas');
    sole.width = 64;
    sole.height = 112;
    const soleCtx = sole.getContext('2d');
    for (const [dy, fill] of [[3, '#ffffff'], [0, '#96adc4']]) {
      soleCtx.fillStyle = fill;
      for (const [y, rx, ry] of [[34,26,32],[87,21,19]]) {
        soleCtx.beginPath();
        soleCtx.ellipse(32,y+dy,rx,ry,0,0,TAU);
        soleCtx.fill();
      }
    }
    soleCtx.globalCompositeOperation = 'destination-out';
    soleCtx.lineWidth = 4;
    for (const y of [18,34,50,80,94]) {
      soleCtx.beginPath();
      soleCtx.moveTo(9,y);
      soleCtx.lineTo(32,y+7);
      soleCtx.lineTo(55,y);
      soleCtx.stroke();
    }
    const soleTexture = new T.CanvasTexture(sole);
    const fpG = new T.PlaneGeometry(.27,.45).rotateX(-Math.PI / 2);
    const prints = Array.from({ length: 46 }, () => {
      const m = new T.Mesh(
        fpG,
        new T.MeshBasicMaterial({ map: soleTexture, transparent: true, opacity: 0, depthWrite: false }),
      );
      m.visible = false;
      scene.add(m);
      return m;
    });
    let fpi = 0;
    noRefl.push(...prints);
    const footprint = (x, z, yaw, s) => {
      const m = prints[fpi++ % 46];
      x += Math.cos(yaw) * .14 * s;
      z -= Math.sin(yaw) * .14 * s;
      m.position.set(x, height(x, z) + 0.034, z);
      const e = 0.18;
      m.rotation.set(-Math.atan2(height(x,z+e)-height(x,z-e),2*e),yaw + Math.PI + .1*s,
        Math.atan2(height(x+e,z)-height(x-e,z),2*e),'ZXY');
      m.material.color.set(area === 'hielo' ? 0xc8e2ff : 0xd8ab71);
      m.material.opacity = 0.84;
      m.visible = true;
    };
    const nearHole = (x, z) =>
      holes.reduce((b, h) => {
        const d = Math.hypot(h.x - x, h.z - z);
        return !b || d < b.d ? { h, d } : b;
      }, null);
    function iceStep(dt) {
      const on = area === 'hielo',
        t = U.time.value;
      blob.visible = on && iceD(pl.x, pl.z) < 0;
      blob.position.set(pl.x, 0.022, pl.z);
      snow.visible = on;
      if (!on) return;
      snow.material.uniforms.c.value.copy(cam.position);
      snow.material.uniforms.o.value = U.rain.value;
      snow.material.uniforms.px.value = rend.domElement.height;
      iFire.children.forEach((m, i) => {
        m.scale.set(1, 0.75 + 0.4 * Math.abs(Math.sin(t * (5 + i) + i * 2)), 1);
        m.rotation.y = t * 2 + i;
      });
      iFireL.intensity = (isNight() ? 26 : 8) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7));
      fox.position.y = FOX.y + Math.sin(t * 2) * 0.012;
      const fd = Math.hypot(pl.x - FOX.x, pl.z - FOX.z);
      fxH.rotation.y =
        fd < 10 ? clamp(adiff(Math.atan2(pl.x - FOX.x, pl.z - FOX.z), 0.9), -1, 1) : Math.sin(t * 0.7) * 0.3;
      for (const m of prints) if (m.visible && (m.material.opacity -= dt * (0.018 + 0.062 * U.rain.value)) <= 0) m.visible = false;
      for (const m of iceShoal) {
        const u = m.userData;
        let v = u.v;
        if (u.hunt) {
          v = u.hv;
          u.hunt = 0;
        } else {
          u.a += Math.sin(t * 0.6 + u.s * 50) * dt * 0.5;
          if (iceD(m.position.x + Math.sin(u.a) * 3, m.position.z + Math.cos(u.a) * 3) > -5) u.a += dt * 2.6;
        }
        const nx = m.position.x + Math.sin(u.a) * v * dt,
          nz = m.position.z + Math.cos(u.a) * v * dt;
        if (iceD(nx, nz) < -1.5) {
          m.position.x = nx;
          m.position.z = nz;
        } else u.a += 1;
        m.rotation.y = u.a + Math.sin(t * 6 + u.s * 9) * 0.09;
        m.scale.set(u.s * 1.3, 1, u.s);
      }
      if (drill) {
        drill.t += dt;
        const k = drill.t / 1.7;
        auger.visible = true;
        auger.position.set(drill.x, 0.25 - k * 0.55, drill.z);
        auger.rotation.y = t * 11;
        drill.s = (drill.s || 0) - dt;
        if (drill.s < 0) {
          drill.s = 0.12;
          tone(150 + Math.random() * 60, 0, 0.1, 0.09, 'sawtooth', 90);
          const m = drops[di++ % 44],
            a = Math.random() * TAU;
          m.position.set(drill.x, 0.1, drill.z);
          m.userData = { v: V(Math.cos(a), 1.6, Math.sin(a)) };
          m.visible = true;
        }
        if (k >= 1) {
          auger.visible = false;
          addHole(drill.x, drill.z, 1);
          splash(drill.x, drill.z, 10, 0.8);
          plop(0.45);
          drill = null;
        }
      }
    }
    let drill = null;

    MT = 1;
    /* ───────── Puerto pesquero ───────── */
    const port = new T.Group();
    port.position.x = PX;
    scene.add(port);
    const PARR = { x: PX - 9, z: 25 },
      PBUS = { x: PX - 17, z: 31 },
      TILA = V(PX - 2, QY, 13.6),
      PFIRE = V(PX - 27, 0, 17),
      PDOCK = { x: PX - 1.7, z: -17, yaw: -Math.PI / 2 - 0.12 },
      pLamps = [];
    const portShoal = [],
      floats = [],
      digs = [],
      gulls = [];
    let dig = null;
    {
      const us = [],
        zs = [];
      for (let u = -260; u < -72; u += 7) us.push(u);
      for (let u = -72; u < 72; u += 1.6) us.push(u);
      for (let u = 72; u <= 262; u += 7) us.push(u);
      for (let z = -76; z < -3; z += 2.2) zs.push(z);
      zs.push(-2.4, -1.3, -0.64, -0.56, 0.4);
      for (let z = 1.4; z < 46; z += 1.6) zs.push(z);
      for (let z = 46; z < 330; z += 3.5 + (z - 46) * 0.03) zs.push(z);
      const n = zs.length,
        w = us.length,
        pos = new Float32Array(n * w * 3),
        col = new Float32Array(n * w * 3),
        uv = new Float32Array(n * w * 2),
        ix = [],
        sa = C('#f4dca4'),
        we = C('#cfab74'),
        be = C('#7fb39f'),
        co = C('#d6ccba'),
        c2 = C('#c4b8a4'),
        g1 = C('#6fbf4b'),
        g2 = C('#9ed35a'),
        rk = C('#9c8b85'),
        t = C(0);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < w; j++) {
          const u = us[j],
            z = zs[i],
            y = portBase(u, z),
            k = i * w + j,
            nn = fbm(u * 0.06 + 3, z * 0.06),
            e = 1.1,
            sl = Math.hypot(portBase(u + e, z) - y, portBase(u, z + e) - y) / e,
            q = sm((u + 15) / 6);
          pos.set([u, y, z], k * 3);
          uv.set([u / 17, z / 17], k * 2);
          t.copy(sa);
          if (y < 1.15) t.lerp(we, sm((1.15 - y) / 0.7));
          if (y < -1.6) t.lerp(be, sm((-1.6 - y) / 2.5));
          if (z > -0.7 && z < 44) t.lerp(co.clone().lerp(c2, sm((nn - 0.4) * 4)), q);
          const gr = Math.max(sm((z - (34 + 8 * nn) - 8 * q) / 5), sm((y - 3.4) / 1.6));
          t.lerp(g1.clone().lerp(g2, sm((nn - 0.36) * 4)), gr);
          if (gr > 0.3) t.lerp(rk, sm((sl - 0.95) * 2.4));
          col.set([t.r, t.g, t.b], k * 3);
          if (i < n - 1 && j < w - 1) ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const m = new T.Mesh(g, tierraMat());
      m.receiveShadow = true;
      port.add(m);
    }
    const pd = new Uint16Array(HS * HS);
    for (let j = 0; j < HS; j++)
      for (let i = 0; i < HS; i++)
        pd[j * HS + i] = T.DataUtils.toHalfFloat(
          clamp(-portBase(((i + 0.5) / HS) * 320 - 160, ((j + 0.5) / HS) * 320 - 220), -3, 10),
        );
    const pTex = new T.DataTexture(pd, HS, HS, T.RedFormat, T.HalfFloatType);
    pTex.minFilter = pTex.magFilter = T.LinearFilter;
    pTex.needsUpdate = true;
    const seaU = { ...watU, hm: { value: pTex }, off: { value: new T.Vector2(PX, 0) }, tide: { value: 0 } },
      sea = new T.Mesh(
        new T.PlaneGeometry(1300, 1100).rotateX(-Math.PI / 2),
        new T.ShaderMaterial({
          transparent: true,
          uniforms: seaU,
          vertexShader: water.material.vertexShader,
          fragmentShader: water.material.fragmentShader
            .replace('uniform sampler2D hm,rf;', 'uniform sampler2D hm,rf;uniform vec2 off;uniform float tide;')
            .replace(
              `texture2D(hm,(w.xz-vec2(${HX}.,0.))/${HW}.+.5).r`,
              '(texture2D(hm,(w.xz-off-vec2(0.,-60.))/320.+.5).r+tide)',
            )
            .replace('vec2 q=w.xz;', 'vec2 q=w.xz-off;')
            .replace('vec3(.025,.39,.48)', 'vec3(.022,.355,.59)'),
        }),
      );
    sea.position.set(PX, 0, -250);
    sea.renderOrder = 2;
    scene.add(sea);
    noRefl.push(sea);
    /* Bus colorido: lleva del lago al puerto */
    function bus() {
      const p = [
        P(box(2.5, 1.9, 6.6), '#e2473a', 0, 1.75, -0.4),
        P(box(2.54, 0.32, 6.64), '#ffd166', 0, 1.35, -0.4),
        P(box(2.54, 0.16, 6.64), '#2f86c9', 0, 1.05, -0.4),
        P(box(2.54, 0.1, 6.64), '#fff6dc', 0, 2.62, -0.4),
        P(box(2.3, 0.95, 1.5), '#ffd166', 0, 1.2, 3.4),
        P(box(2.34, 0.2, 1.52), '#e2473a', 0, 1.12, 3.4),
        P(box(1.6, 0.55, 0.1), '#dfe8ec', 0, 1.15, 4.18),
        P(box(2.6, 0.24, 0.25), '#dfe8ec', 0, 0.68, 4.2),
        P(box(2.2, 0.36, 0.14), '#17323a', 0, 2.92, 2.9),
        P(box(1.7, 0.12, 0.05), '#ffd166', 0, 2.92, 2.99),
        P(box(2.3, 0.16, 6.2), '#fff6dc', 0, 2.78, -0.5),
      ];
      for (const q of [-1, 1]) {
        p.push(
          P(ball(0.17, 8), '#fff6c8', q * 0.85, 1.25, 4.2, 0, 0, 0, 1, 1, 0.5),
          P(cyl(0.07, 0.07, 2.5, 7), '#dfe8ec', q * 1.36, 2.3, -3.2),
          P(cone(0.11, 0.24, 7), '#dfe8ec', q * 1.36, 3.6, -3.2),
          P(box(0.05, 0.5, 0.3), '#17323a', q * 1.45, 2.2, 2.9),
        );
        for (const z of [3.1, -2.4])
          p.push(
            P(cyl(0.52, 0.52, 0.34, 14), '#22303a', q * 1.12, 0.52, z, 0, 0, Math.PI / 2),
            P(cyl(0.24, 0.24, 0.36, 10), '#ffd166', q * 1.13, 0.52, z, 0, 0, Math.PI / 2),
          );
        for (let i = 0; i < 5; i++)
          p.push(P(box(0.06, 0.66, 0.9), i % 2 ? '#9fdcf0' : '#7cc4dd', q * 1.26, 2.1, 1.9 - i * 1.12));
        for (let i = 0; i < 4; i++)
          p.push(
            P(
              ball(0.16, 8),
              ['#8a5cf0', '#57c98a', '#f08cb0', '#fff6dc'][i],
              q * 1.27,
              1.36,
              1.6 - i * 1.35,
              0,
              0,
              0,
              0.3,
              1,
              1,
            ),
          );
      }
      p.push(P(box(2, 0.75, 0.06), '#9fdcf0', 0, 2.15, 2.93));
      return p;
    }
    const LBUS = { x: START.x + 3, z: START.z + 13 };
    {
      const y = Math.max(height(LBUS.x, LBUS.z), height(LBUS.x - 2, LBUS.z), height(LBUS.x + 2, LBUS.z));
      const b = mk(bus(), OUT);
      b.position.set(LBUS.x, y - 0.12, LBUS.z);
      b.rotation.y = Math.PI / 2 + 0.3;
      scene.add(b);
      for (const k of [-2.4, 0, 2.4])
        solids.push({ x: LBUS.x + Math.cos(0.3) * k, z: LBUS.z - Math.sin(0.3) * k, r: 1.4 });
    }
    {
      const W = [],
        gl = [],
        wi = [],
        wd = '#b98a5e',
        w2 = '#8b5c3a',
        so = (u, z, q) => solids.push({ x: PX + u, z, r: q });
      // malecón, defensas y bolardos
      W.push(P(box(82, 9.2, 1.7), '#c9beab', 32, -2.68, 0.22), P(box(82, 0.3, 1.9), '#e6dcc8', 32, 1.86, 0.2));
      for (let i = 0; i < 13; i++) {
        const u = -5 + i * 6;
        if (Math.abs(u - 4) < 3) continue;
        W.push(
          P(new T.TorusGeometry(0.5, 0.2, 6, 12), '#22303a', u, 0.7, -0.75),
          P(cyl(0.2, 0.26, 0.55, 10), '#e2473a', u + 2.6, QY + 0.27, 0.6),
          P(cyl(0.3, 0.3, 0.12, 10), '#fff6dc', u + 2.6, QY + 0.58, 0.6),
        );
      }
      // muelle de madera
      for (let z = 0.3; z > -34; z -= 0.64)
        W.push(
          P(
            box(4.4 + 0.16 * Math.sin(z * 7), 0.18, 0.58),
            Math.sin(z * 5) > 0 ? '#c79a6c' : '#b98a5e',
            4,
            QY - 0.09,
            z,
          ),
        );
      for (let u = -2; u < 10.2; u += 0.64)
        W.push(P(box(0.58, 0.18, 8), Math.sin(u * 9) > 0 ? '#c79a6c' : '#b98a5e', u, QY - 0.08, -38));
      for (let z = -3; z > -34; z -= 5.6)
        for (const q of [-1, 1])
          W.push(
            P(cyl(0.22, 0.26, 13, 8), w2, 4 + q * 2.15, -4, z),
            P(cyl(0.27, 0.27, 0.14, 8), '#e9dcc0', 4 + q * 2.15, 2.55, z),
            P(cyl(0.23, 0.27, 1.3, 8), '#5f7f63', 4 + q * 2.15, -0.75, z),
          );
      for (const u of [-2, 4, 10])
        for (const z of [-34.4, -41.6])
          W.push(
            P(cyl(0.24, 0.28, 13.4, 8), w2, u, -3.8, z),
            P(cyl(0.29, 0.29, 0.14, 8), '#e9dcc0', u, 2.95, z),
            P(cyl(0.25, 0.29, 1.3, 8), '#5f7f63', u, -0.75, z),
          );
      const lamp = (u, z) => {
        W.push(
          P(cyl(0.08, 0.11, 3.6, 6), '#22505c', u, QY + 1.8, z),
          P(cone(0.32, 0.26, 8), '#22505c', u, QY + 3.95, z),
        );
        gl.push(P(ball(0.2, 8), '#fff', u, QY + 3.68, z));
        pLamps.push([u, QY + 3.6, z]);
        so(u, z, 0.2);
      };
      lamp(1.6, -14);
      lamp(-2, 10);
      lamp(18, 5);
      lamp(6.4, -36);
      lamp(33, 5);
      lamp(-7, 20);
      // mercado de pescado con techo de zinc
      const mk2 = [
        P(box(13, 0.2, 4), '#e2583e', 0, 4.35, -1.9, -0.22),
        P(box(13, 0.2, 4), '#e2583e', 0, 4.35, 1.9, 0.22),
        P(box(13.2, 0.2, 0.4), '#fff6dc', 0, 4.82, 0),
      ];
      for (let i = 0; i < 13; i++)
        mk2.push(
          P(box(0.1, 0.24, 4), '#c9462f', -6 + i, 4.38, -1.9, -0.22),
          P(box(0.1, 0.24, 4), '#c9462f', -6 + i, 4.38, 1.9, 0.22),
        );
      for (const u of [-6, 0, 6]) for (const z of [-3.2, 3.2]) mk2.push(P(cyl(0.12, 0.14, 4, 8), '#fff6dc', u, 2, z));
      for (const u of [-3.6, 1.2])
        for (const z of [-1.2, 1.7]) {
          mk2.push(
            P(box(3.4, 0.14, 1.2), '#dfe8ec', u, 1.05, z),
            P(box(3.2, 0.95, 1), '#5cb8c4', u, 0.5, z),
            P(box(3.2, 0.1, 1.02), '#f4fbff', u, 1.14, z),
          );
          for (let i = 0; i < 5; i++)
            mk2.push(
              P(
                ball(0.2, 8),
                ['#e0513f', '#9aa7ad', '#3f7fa6', '#e8a13c', '#8a9a58'][(i + (u > 0 ? 2 : 0)) % 5],
                u - 1.2 + i * 0.6,
                1.26,
                z,
                0,
                0.5,
                0,
                1.7,
                0.55,
                0.75,
              ),
              P(
                cone(0.13, 0.2, 4),
                ['#e0513f', '#9aa7ad', '#3f7fa6', '#e8a13c', '#8a9a58'][(i + (u > 0 ? 2 : 0)) % 5],
                u - 1.52 + i * 0.6,
                1.26,
                z + 0.17,
                0,
                0.5,
                -Math.PI / 2,
                1,
                1,
                0.4,
              ),
            );
        }
      W.push(...at(mk2, 15, QY, 17));
      for (const u of [11.4, 16.2])
        for (const z of [15.8, 18.7]) {
          so(u - 0.9, z, 0.85);
          so(u + 0.9, z, 0.85);
        }
      // puesto de Tila
      const st = [
        P(box(4.4, 1.1, 1), '#2f86c9', 0, 0.55, 1.2),
        P(box(4.7, 0.14, 1.25), '#fff6dc', 0, 1.16, 1.2),
        P(box(4.4, 2.6, 0.2), '#fff0d2', 0, 1.3, -1.5),
      ];
      for (let i = 0; i < 8; i++)
        st.push(
          P(box(0.62, 0.1, 4.1), i % 2 ? '#fff6dc' : '#2f86c9', -2.17 + i * 0.62, 3, 0.2, 0.2),
          P(cyl(0.31, 0.31, 0.12, 10), i % 2 ? '#fff6dc' : '#2f86c9', -2.17 + i * 0.62, 2.55, 2.24, Math.PI / 2),
        );
      for (const q of [-1, 1])
        st.push(
          P(cyl(0.08, 0.08, 2.7, 6), w2, q * 2.15, 1.3, 2.05),
          P(cyl(0.08, 0.08, 2.7, 6), w2, q * 2.15, 1.3, -1.5),
        );
      st.push(
        P(box(4.44, 0.5, 0.06), '#2f86c9', 0, 0.3, -1.62),
        P(ball(0.5, 14), '#ff6a4d', 0.15, 1.55, -1.6, 0, 0, 0, 1.75, 0.8, 0.12),
        P(cone(0.42, 0.6, 4), '#ff6a4d', -0.95, 1.55, -1.6, 0, 0, -Math.PI / 2, 1, 1, 0.12),
        P(ball(0.08, 8), '#fff6dc', 0.7, 1.68, -1.67),
        P(ball(0.09, 8), '#5cb8c4', 1.35, 2.05, -1.62, 0, 0, 0, 1, 1, 0.2),
        P(ball(0.06, 8), '#5cb8c4', 1.6, 2.3, -1.62, 0, 0, 0, 1, 1, 0.2),
        P(box(1.9, 2.2, 0.14), '#22505c', 4.1, 1.6, 0.9),
        P(box(2.1, 0.14, 0.2), '#c79a6c', 4.1, 2.75, 0.9),
        P(cyl(0.07, 0.07, 1.4, 6), w2, 3.3, 0.4, 0.9),
        P(cyl(0.07, 0.07, 1.4, 6), w2, 4.9, 0.4, 0.9),
      );
      for (let i = 0; i < 5; i++)
        st.push(P(box(1.1 - 0.15 * (i % 3), 0.08, 0.02), i ? '#fff6dc' : '#ffd166', 3.95, 2.4 - i * 0.34, 0.98));
      W.push(...at(st, TILA.x - PX, QY, TILA.z + 0.3, Math.PI));
      so(TILA.x - PX, TILA.z + 0.2, 2.2);
      so(TILA.x - PX - 4.1, TILA.z - 0.6, 0.8);
      // contenedores, grúa, cajas y redes
      const cc = ['#e2473a', '#2f86c9', '#3f9560', '#ffd166', '#e8875a', '#fff6dc'];
      for (const [u, y, z, k, a] of [
        [34, 0, 22, 0, 0],
        [34, 0, 25.2, 1, 0],
        [34, 2.5, 22, 3, 0.04],
        [41.5, 0, 22, 2, 0],
        [41.5, 2.5, 22.1, 4, 0],
        [41.5, 0, 25.2, 5, 0],
        [27, 0, 26, 4, 0.5],
      ]) {
        const p = [P(box(6.2, 2.45, 2.6), cc[k], 0, 1.23, 0)];
        for (let i = 0; i < 9; i++)
          p.push(P(box(0.12, 2.2, 2.7), C(cc[k]).multiplyScalar(0.82).getStyle(), -2.8 + i * 0.7, 1.23, 0));
        W.push(...at(p, u, QY + y, z, a));
        if (!y) for (const q of [-2, 0, 2]) so(u + q * Math.cos(a), z - q * Math.sin(a), 1.7);
      }
      for (const q of [-1, 1])
        for (const v of [-1, 1]) W.push(P(box(0.45, 9, 0.45), '#ffb52e', 45 + q * 2.2, QY + 4.5, 4.4 + v * 2.2));
      W.push(
        P(box(5.2, 0.6, 5.2), '#ffb52e', 45, QY + 9, 4.4),
        P(box(2.4, 2, 2.4), '#e8a01f', 45, QY + 10.2, 4.8),
        P(box(2.42, 0.8, 0.5), '#9fdcf0', 45, QY + 10.4, 3.6),
        P(box(0.7, 0.8, 20), '#ffb52e', 45, QY + 12.4, -2, 0.16),
        P(cyl(0.1, 0.1, 6, 6), '#ffb52e', 45, QY + 13, 3, 0.5),
        P(cyl(0.04, 0.04, 6, 4), '#22303a', 45, QY + 10.6, -10.6),
        P(box(0.5, 0.5, 0.5), '#e2473a', 45, QY + 7.5, -10.6),
      );
      for (const q of [-1, 1]) for (const v of [-1, 1]) so(45 + q * 2.2, 4.4 + v * 2.2, 0.5);
      for (const [u, z, k] of [
        [9.5, 7, 0],
        [10.4, 7.7, 1],
        [-5, 6, 1],
        [24, 9.5, 0],
        [25, 10.3, 1],
        [7.8, -39.8, 0],
        [-0.6, -40.3, 1],
      ]) {
        W.push(
          P(box(0.95, 0.6, 0.7), k ? '#5cb8c4' : '#ffd166', u, QY + 0.3, z, 0, u),
          P(box(0.8, 0.12, 0.55), '#f4fbff', u, QY + 0.62, z, 0, u),
          P(ball(0.13, 6), '#9aa7ad', u + 0.1, QY + 0.7, z, 0, 0.6, 0, 1.8, 0.6, 0.8),
        );
        so(u, z, 0.55);
      }
      for (let i = 0; i < 3; i++) {
        const u = -19 - i * 3.4,
          z = 24;
        W.push(P(cyl(0.08, 0.1, 2.6, 6), w2, u, portBase(u, z) + 1.1, z));
      }
      for (let i = 0; i < 2; i++)
        for (let k = 0; k < 9; k++)
          W.push(
            P(cyl(0.018, 0.018, 3.7, 4), '#e9dcc0', -20.7 - i * 3.4, portBase(-20, 24) + 0.9 + k * 0.02, 24, 0, 0, 0.9),
            P(
              cyl(0.018, 0.018, 1.7, 4),
              '#5cb8c4',
              -19.4 - i * 3.4 - k * 0.34,
              portBase(-20, 24) + 1.3,
              24,
              0,
              0,
              k % 2 ? 0.25 : -0.25,
            ),
          );
      // sombrillas, tablas y conchas
      for (const [u, z, a] of [
        [-34, 12, 0],
        [-42, 15, 1],
        [-50, 11, 2],
      ]) {
        const y = portBase(u, z),
          c = ['#ff6a4d', '#2f86c9', '#ffd166'][a];
        W.push(P(cyl(0.05, 0.05, 2.7, 6), '#fff6dc', u, y + 1.2, z, 0.08));
        for (let i = 0; i < 8; i++) {
          const g = new T.ConeGeometry(1.55, 0.6, 2, 1, true, i * 0.7854, 0.7854);
          W.push(P(g, i % 2 ? '#fff6dc' : c, u, y + 2.55, z + 0.2, 0.08));
        }
        W.push(
          P(box(0.9, 0.05, 2), c, u + 1.6, y + 0.12, z + 0.3, 0, 0.2),
          P(box(0.9, 0.055, 0.3), '#fff6dc', u + 1.6, y + 0.12, z + 0.3, 0, 0.2),
        );
        so(u, z, 0.25);
      }
      for (let i = 0; i < 34; i++) {
        const u = -64 + rnd() * 50,
          d = -6 + rnd() * 18,
          z = d - coast(u),
          y = portBase(u, z);
        W.push(
          i % 3
            ? P(ball(0.09, 6), ['#fff6ee', '#f7b8a4', '#e9d2ff'][i % 3], u, y + 0.03, z, 0, i, 0, 1.4, 0.5, 1)
            : P(new T.CylinderGeometry(0.2, 0.2, 0.05, 5), '#ff8f5a', u, y + 0.04, z, 0, i),
        );
      }
      for (const [u, z, q] of [
        [-61, -7, 2.3],
        [-65, -1, 1.7],
        [-58, -13, 1.5],
        [-66, -14, 2.8],
        [-13.5, -7, 1.6],
        [-12, -12, 1.9],
        [-14.5, -2.5, 1],
      ])
        (W.push(
          P(new T.IcosahedronGeometry(q, 1), '#8f7f7a', u, portBase(u, z) + q * 0.25, z, u, z, 0, 1.2, 0.75, 1),
          P(
            new T.IcosahedronGeometry(q * 0.6, 1),
            '#a4938c',
            u + q * 0.8,
            portBase(u, z) + q * 0.2,
            z + q * 0.5,
            z,
            u,
            0,
            1,
            0.8,
            1,
          ),
        ),
          so(u, z, q * 1.1));
      // pangas en la arena
      for (const [u, z, a, c] of [
        [-22, 9, 0.5, '#5cb8c4'],
        [-46, 20, -0.4, '#e2473a'],
      ]) {
        const b = hull(c, '#fff6dc');
        b.position.set(u, portBase(u, z) + 0.2, z);
        b.rotation.set(0, a, 0.16);
        port.add(b);
        so(u, z, 1.6);
      }
      // pueblo de colores
      const hc = ['#f6c667', '#ef8a6b', '#8fcfc4', '#f7efdc', '#e7a3b5', '#7fb2d8', '#c9dc8c'],
        rc = ['#c9523a', '#b8664a', '#2f7f8f'];
      let hi = 0;
      const casa = (u, z, w, h, d, ry) => {
        const y =
            Math.min(
              portBase(u - w / 2, z - d / 2),
              portBase(u + w / 2, z - d / 2),
              portBase(u, z + d / 2),
              portBase(u, z),
            ) - 0.2,
          c = hc[hi % 7],
          p = [
            P(box(w, h, d), c, 0, h / 2, 0),
            P(box(w + 0.1, 0.5, d + 0.1), '#fff6dc', 0, 0.25, 0),
            P(box(w + 0.16, 0.22, d + 0.16), '#fff6dc', 0, h * 0.52, 0),
          ],
          g = [],
          fl = h > 5 ? 2 : 1;
        if (hi % 3 === 1)
          p.push(
            P(box(w + 0.4, 0.4, d + 0.4), '#fff6dc', 0, h + 0.1, 0),
            P(box(w * 0.3, 1, d * 0.3), c, w * 0.2, h + 0.6, 0),
          );
        else p.push(P(prism(w + 0.9, w * 0.36, d + 0.7), rc[hi % 3], 0, h, 0));
        p.push(P(box(1.1, 2, 0.14), ['#2f7f8f', '#7a4a2e', '#e2473a'][hi % 3], -w * 0.22, 1.1, d / 2 + 0.03));
        for (let f = 0; f < fl; f++)
          for (const q of f ? [-1, 0, 1] : [1]) {
            const x = q * w * 0.3,
              yy = 1.5 + f * 3;
            g.push(P(box(0.8, 1.05, 0.1), '#fff', x, yy + 0.2, d / 2 + 0.02));
            p.push(
              P(box(0.3, 1.15, 0.1), '#22505c', x - 0.58, yy + 0.2, d / 2 + 0.04),
              P(box(0.3, 1.15, 0.1), '#22505c', x + 0.58, yy + 0.2, d / 2 + 0.04),
            );
          }
        if (fl > 1)
          p.push(
            P(box(w * 0.92, 0.12, 1), '#fff6dc', 0, 3.05, d / 2 + 0.45),
            P(box(w * 0.92, 0.07, 0.07), '#22505c', 0, 3.95, d / 2 + 0.9),
            ...Array.from({ length: 9 }, (_, i) =>
              P(box(0.05, 0.85, 0.05), '#22505c', (i / 8 - 0.5) * w * 0.9, 3.5, d / 2 + 0.9),
            ),
          );
        W.push(...at(p, u, y, z, ry));
        wi.push(...at(g, u, y, z, ry));
        if (z < 50) for (const q of [-0.3, 0.3]) so(u + q * w, z, d * 0.62);
        hi++;
      };
      for (const [u, z, w, h, d] of [
        [-8, 43, 6, 6.2, 5],
        [-1.3, 43.5, 5.4, 4, 5],
        [4.8, 43, 5.6, 6.6, 5],
        [11, 43.4, 5.6, 4.2, 5],
        [17.4, 43, 6, 6.4, 5],
        [24.4, 43.4, 6.4, 4.2, 5],
        [31.6, 43, 6, 6.4, 5],
        [39, 43.6, 6.6, 4.4, 5],
        [47, 44, 6, 6.2, 5],
        [-22, 46, 6, 4, 5],
        [-32, 48, 6, 4.2, 5],
      ])
        casa(u, z, w, h, d, Math.PI);
      for (let i = 0; i < 34; i++) {
        const u = -56 + rnd() * 112,
          z = 58 + rnd() * 46;
        casa(u, z, 4.6 + rnd() * 2, 3.4 + rnd() * 3.2, 4.6, Math.PI + (rnd() - 0.5) * 0.5);
      }
      {
        const y = portBase(3, 56);
        W.push(
          P(box(5, 12, 5), '#fff6dc', 3, y + 5, 60),
          P(box(5.4, 0.5, 5.4), '#e8973a', 3, y + 11, 60),
          P(box(3.4, 3, 3.4), '#fff6dc', 3, y + 12.6, 60),
          P(cone(2.9, 3.2, 4), '#c9523a', 3, y + 15.6, 60, 0, Math.PI / 4),
          P(ball(0.3, 8), '#ffd166', 3, y + 17.4, 60),
        );
        wi.push(
          P(cyl(0.9, 0.9, 0.1, 16), '#fff', 3, y + 9, 57.45, Math.PI / 2),
          P(box(1, 1.8, 0.1), '#fff', 3, y + 12.6, 58.28),
        );
      }
      // faro del cabo e islas al fondo
      const ly = portBase(82, -14);
      for (let i = 0; i < 5; i++)
        W.push(P(cyl(2 - i * 0.2, 2.2 - i * 0.2, 2.6, 16), i % 2 ? '#2f86c9' : '#fff6dc', 82, ly + 1 + i * 2.58, -14));
      W.push(
        P(cyl(1.7, 1.3, 0.3, 16), '#22505c', 82, ly + 12.8, -14),
        P(cone(1.4, 1.4, 12), '#e2473a', 82, ly + 15.4, -14),
      );
      gl.push(P(cyl(0.8, 0.8, 1.6, 10), '#fff', 82, ly + 13.8, -14));
      W.push(...at(bus(), PBUS.x - PX, portBase(-17, 31) - 0.05, PBUS.z, -Math.PI / 2 + 0.12));
      for (const k of [-2.4, 0, 2.4]) so(PBUS.x - PX + k, PBUS.z, 1.4);
      const fy = (PFIRE.y = portBase(-27, 17));
      for (let i = 0; i < 9; i++)
        W.push(P(ball(0.24, 6), '#8f7f7a', -27 + Math.cos(i * 0.7) * 0.85, fy + 0.08, 17 + Math.sin(i * 0.7) * 0.85));
      for (let i = 0; i < 4; i++) W.push(P(cyl(0.09, 0.1, 1.2, 6), w2, -27, fy + 0.25, 17, 1.2, i * 0.8, 0));
      W.push(
        P(cyl(0.3, 0.3, 1.9, 9), wd, -27, fy + 0.22, 19.3, 0, 0, Math.PI / 2),
        P(cyl(0.3, 0.3, 1.9, 9), wd, -29.3, fy + 0.22, 17, Math.PI / 2),
      );
      so(-27, 17, 0.95);
      port.add(mk(W, 0), new T.Mesh(merge(gl), glowMat), new T.Mesh(merge(wi), winMat));
      // palmeras
      const lf = (() => {
        const q = [],
          n = [],
          N = 6;
        for (let i = 0; i < N; i++) {
          const f = (k) => {
              const a = k / N;
              return [
                a * 2.5,
                0.55 * Math.sin(a * 2.1) - 1.15 * a * a,
                0.34 * Math.sin(Math.min(1, a * 1.15 + 0.08) * Math.PI) + 0.015,
              ];
            },
            A = f(i),
            B = f(i + 1);
          for (const v of [-1, 1]) {
            q.push(
              A[0],
              A[1],
              0,
              B[0],
              B[1],
              0,
              B[0] - 0.12,
              B[1] - 0.14,
              v * B[2] * 1.25,
              A[0],
              A[1],
              0,
              B[0] - 0.12,
              B[1] - 0.14,
              v * B[2] * 1.25,
              A[0] - 0.12,
              A[1] - 0.14,
              v * A[2] * 1.25,
            );
            for (let k = 0; k < 6; k++) n.push((0.25 * A[0]) / 2.5, 1, v * 0.35);
          }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(q, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
        return g;
      })();
      const pp = [];
      for (let i = 0; i < 7; i++)
        pp.push(
          P(
            cyl(0.15 - 0.008 * i, 0.19 - 0.008 * i, 0.86, 7),
            i % 2 ? '#a9805a' : '#98704c',
            0.035 * i * i,
            0.4 + i * 0.8,
            0,
            0,
            0,
            -0.05 * i,
          ),
        );
      for (let i = 0; i < 9; i++)
        pp.push(P(lf, ['#4fa65a', '#6cbf57', '#3f9560'][i % 3], 1.45, 5.75, 0, 0, i * 0.698, i % 2 ? 0.12 : -0.16));
      for (let i = 0; i < 3; i++)
        pp.push(P(ball(0.17, 7), '#8a5a34', 1.4 + Math.cos(i * 2.1) * 0.24, 5.5, Math.sin(i * 2.1) * 0.24));
      const pmat = sway(
        new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide }),
        '.006',
        'grass',
      );
      pmat.customProgramCacheKey = () => 'palm';
      const pl2 = [];
      for (const [u, z] of [
        [-24, 27],
        [-30, 24],
        [-37, 27],
        [-44, 25],
        [-52, 24],
        [-58, 20],
        [-61, 10],
        [-47, 8.5],
        [-13, 29],
        [-19.5, 20.5],
        [-3, 33],
        [8, 33],
        [22, 33],
        [36, 34],
        [48, 33],
        [-13, 14],
        [-62, 28],
        [-40, 33],
        [-55, 34],
      ])
        pl2.push({ x: u, y: portBase(u, z) - 0.15, z, a: rnd() * 6, s: 0.95 + rnd() * 0.45 });
      for (const o of pl2) so(o.x, o.z, 0.35);
      for (let i = 0; i < 46; i++) {
        const u = -70 + rnd() * 140,
          z = 52 + rnd() * 60;
        pl2.push({ x: u, y: portBase(u, z) - 0.2, z, a: rnd() * 6, s: 0.9 + rnd() * 0.6 });
      }
      const pi = inst(merge(pp), pmat, pl2);
      port.add(pi);
      // islotes, barcos en fila en el horizonte
      const far = [];
      for (const [u, z, q] of [
        [-120, -240, 26],
        [-85, -262, 17],
        [150, -300, 34],
        [60, -330, 20],
      ])
        far.push(
          P(new T.IcosahedronGeometry(q, 2), '#5fa35e', u, -q * 0.35, z, u, 0, z, 1.5, 0.75, 1),
          P(new T.IcosahedronGeometry(q * 1.06, 1), '#c9b48e', u, -q * 0.72, z, 0, u, 0, 1.55, 0.7, 1.05),
        );
      for (const [u, z, c] of [
        [-30, -420, '#8a3f3a'],
        [60, -450, '#2b4a6b'],
        [-150, -440, '#3f5f55'],
      ]) {
        far.push(P(box(58, 7, 9), c, u, 2.5, z), P(box(8, 12, 8), '#f4f1e8', u + 22, 11, z));
        for (let i = 0; i < 6; i++)
          far.push(
            P(
              box(6.4, 3 + 3 * (i % 3), 8),
              ['#e8875a', '#5cb8c4', '#ffd166'][i % 3],
              u - 24 + i * 7,
              7.5 + (i % 3) * 1.5,
              z,
            ),
          );
      }
      const fm = mk(far, 0);
      fm.position.x = PX;
      fm.castShadow = false;
      scene.add(fm);
    }
    /* Flotan sobre el agua: botes amarrados y boyas */
    const flo = (m, u, z, a, k = 1) => {
      m.position.set(PX + u, 0, z);
      m.rotation.y = a;
      scene.add(m);
      floats.push({ m, a, k, p: u });
      return m;
    };
    flo(hull('#ffd166', '#2f86c9'), 8.6, -12, 0.06);
    flo(hull('#fff6dc', '#e2473a'), 8.7, -24, -0.05);
    flo(hull('#3f9560', '#fff6dc'), -10, -34, 1.1);
    const buo = () =>
      mk(
        [
          P(cyl(0.5, 0.62, 0.6, 12), '#e2473a', 0, 0.1, 0),
          P(cone(0.42, 1.2, 10), '#fff6dc', 0, 0.95, 0),
          P(cone(0.3, 0.7, 10), '#e2473a', 0, 1.25, 0),
          P(ball(0.13, 8), '#ffd166', 0, 1.7, 0),
        ],
        OUT,
      );
    for (let i = 0; i < 7; i++) flo(buo(), -72 + i * 24, -78 + Math.sin(i * 2) * 3, 0, 1.6);
    /* Barcos con horario */
    const SHIPS = [
      {
        id: 'camaronera',
        n: 'La Camaronera II',
        cap: 'Beto',
        h0: 6,
        h1: 10,
        k: 1.9,
        say: 'Pesca de todos los días, eso llevo a los mercados.',
        pool: (f) => f.r <= 2,
        stock: ['camaron', 10, 70],
      },
      {
        id: 'estrella',
        n: 'Estrella del Istmo',
        cap: 'Lola',
        h0: 11.5,
        h1: 16,
        k: 2.1,
        say: 'Mi bodega es grande. Tráeme peces grandes.',
        pool: (f) => f.cm[1] >= 90 && f.r < 5,
        stock: ['almeja', 5, 65],
      },
      {
        id: 'perla',
        n: 'Perla del Pacífico',
        cap: 'Tomás',
        h0: 17.3,
        h1: 21.5,
        k: 2,
        say: 'A bordo servimos solo rarezas.',
        pool: (f) => f.r >= 3 && f.r < 5,
        stock: ['senuelo', 5, 130],
      },
    ];
    {
      const base = (c1, c2) => {
        const g = new T.Group(),
          h = hull(c1, c2);
        h.scale.set(3.3, 4, 5.2);
        h.position.y = -0.4;
        g.add(h);
        return g;
      };
      const P1 = [],
        P2 = [],
        P3 = [],
        L1 = [],
        L3 = [];
      const dk = (p, c) => p.push(P(box(4.6, 0.2, 14), c, 0, 1.35, 0), P(box(3, 0.2, 18), c, 0, 1.36, 0));
      dk(P1, '#c79a6c');
      dk(P2, '#7d8896');
      dk(P3, '#d9b88a');
      P1.push(
        P(box(3.4, 2.6, 4), '#fff6dc', 0, 2.7, 3.4),
        P(box(3.6, 0.25, 4.4), '#ff8a3d', 0, 4.1, 3.4),
        P(box(3.44, 0.8, 0.1), '#9fdcf0', 0, 3.1, 5.42),
        P(cyl(0.13, 0.17, 8, 8), '#8b5c3a', 0, 5.2, -0.6),
        P(cyl(0.4, 0.4, 0.7, 10), '#22303a', 0, 1.8, -1.6, 0, 0, Math.PI / 2),
      );
      for (const q of [-1, 1]) {
        P1.push(P(cyl(0.08, 0.1, 9, 6), '#8b5c3a', q * 2.8, 5.2, -0.6, 0, 0, -q * 0.72));
        for (let i = 0; i < 6; i++)
          P1.push(
            P(cyl(0.02, 0.02, 3.6, 4), '#57c98a', q * (2.6 + i * 0.45), 4.6 + i * 0.2, -0.6, 0.15 * (i % 2 ? 1 : -1)),
          );
        for (let i = 0; i < 4; i++)
          P1.push(P(new T.TorusGeometry(0.34, 0.13, 6, 10), '#22303a', q * 3.02, 1.1, -4 + i * 2.6, 0, Math.PI / 2));
      }
      P1.push(P(box(1, 0.6, 0.8), '#ffd166', 0.9, 1.75, -4), P(box(1, 0.6, 0.8), '#5cb8c4', -0.7, 1.75, -5));
      P2.push(
        P(box(4, 4.6, 2.6), '#f7efdc', 0, 3.7, -6.2),
        P(box(4.6, 0.3, 3), '#e2473a', 0, 6.1, -6.2),
        P(box(4.04, 0.7, 0.1), '#9fdcf0', 0, 5.2, -4.86),
        P(cyl(0.5, 0.6, 2, 10), '#e2473a', 0, 7, -6.8),
        P(cyl(0.52, 0.52, 0.4, 10), '#ffd166', 0, 7.4, -6.8),
      );
      const cc = ['#e2473a', '#ffd166', '#3f9560', '#5cb8c4', '#e8875a', '#f7efdc'];
      for (let i = 0; i < 4; i++)
        for (let y = 0; y < 2 + (i % 2); y++)
          for (const q of [-1, 1])
            P2.push(
              P(box(2, 1.35, 2.45), cc[(i * 2 + y + (q > 0 ? 3 : 0)) % 6], q * 1.04, 2.15 + y * 1.38, -3 + i * 2.55),
            );
      P3.push(
        P(box(4.2, 2.2, 10), '#ffffff', 0, 2.5, -0.8),
        P(box(3.6, 2, 7), '#ffffff', 0, 4.6, -1.4),
        P(box(4.5, 0.18, 10.4), '#ff6a4d', 0, 3.65, -0.8),
        P(box(4, 0.18, 7.6), '#ff6a4d', 0, 5.7, -1.4),
        P(cyl(0.45, 0.6, 1.7, 12), '#2f86c9', 0, 6.5, -3),
        P(cyl(0.47, 0.47, 0.35, 12), '#ffd166', 0, 6.9, -3),
      );
      for (const q of [-1, 1])
        for (let i = 0; i < 7; i++)
          L3.push(
            P(cyl(0.34, 0.34, 0.08, 12), '#fff', q * 2.12, 2.6, -4.8 + i * 1.35, 0, 0, Math.PI / 2),
            P(box(0.08, 0.7, 0.8), '#fff', q * 1.82, 4.7, -4.3 + i * 1.02),
          );
      L1.push(P(ball(0.2, 8), '#fff', 0, 9.3, -0.6));
      [
        [base('#ff8a3d', '#fff6dc'), P1, L1],
        [base('#22405f', '#e2473a'), P2, [P(ball(0.2, 8), '#fff', 0, 8.3, -6.8)]],
        [base('#fffdf6', '#2f86c9'), P3, L3],
      ].forEach(([g, p, l], i) => {
        g.add(mk(p, 0), new T.Mesh(merge(l), i === 2 ? winMat : glowMat));
        g.visible = false;
        scene.add(g);
        SHIPS[i].g = g;
      });
    }
    const SDK = { x: 28, z: -5.4 },
      bz = (a, b, c, t) => [
        (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
        (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
      ];
    function shipAt(s, h) {
      const D = [SDK.x, SDK.z];
      if (h >= s.h0 && h < s.h1) return { x: D[0], z: D[1], a: -Math.PI / 2, dock: 1 };
      let p, q, e;
      if (h >= s.h0 - 0.9 && h < s.h0) {
        const k = 1 - Math.pow(1 - (h - s.h0 + 0.9) / 0.9, 1.7);
        p = bz([190, -210], [110, SDK.z], D, k);
        q = bz([190, -210], [110, SDK.z], D, Math.min(1, k + 0.02));
        e = k > 0.97 ? 1 : 0;
      } else if (h >= s.h1 && h < s.h1 + 1.1) {
        const k = Math.pow((h - s.h1) / 1.1, 1.6);
        p = bz(D, [24, -90], [-90, -260], k);
        q = bz(D, [24, -90], [-90, -260], k + 0.02);
        e = 1 - sm(k / 0.12);
      } else return null;
      const a = Math.atan2(q[0] - p[0], q[1] - p[1]);
      return { x: p[0], z: p[1], a: a + adiff(-Math.PI / 2, a) * (e || 0) };
    }
    const docked = () => SHIPS.find((s) => S.hour >= s.h0 && S.hour < s.h1);
    const shipHit = (x, z) =>
      (x > -1500 && x < 1500 && Math.abs(x + 8.3) < 2.9 && Math.abs(z - PZ + 33) < 5.4) ||
      (x < -1500 && docked() && Math.abs(x - PX - SDK.x) < 13 && Math.abs(z - SDK.z) < 4.4);
    MT = 0;
    /* Tucanes capitanes y Tila, la pelícana */
    const tucan = (c, hat) => {
      const g = new T.Group();
      g.add(
        mk(
          [
            P(
              lathe([
                [0, 0],
                [0.38, 0.02],
                [0.42, 0.4],
                [0.32, 0.85],
                [0, 1.05],
              ]),
              '#22303a',
            ),
            P(ball(0.31, 12), '#ffd166', 0, 0.72, 0.16, 0, 0, 0, 0.85, 0.8, 0.7),
            P(
              lathe([
                [0.4, 0.06],
                [0.435, 0.3],
                [0.41, 0.44],
              ]),
              c,
            ),
            P(ball(0.1, 7), '#22303a', 0.42, 0.55, 0.08, 0, 0, 0.3, 0.6, 2.2, 1.2),
            P(ball(0.1, 7), '#22303a', -0.42, 0.55, 0.08, 0, 0, -0.3, 0.6, 2.2, 1.2),
            P(ball(0.13, 7), '#5cb8c4', 0.16, 0.03, 0.14, 0, 0, 0, 1, 0.4, 1.5),
            P(ball(0.13, 7), '#5cb8c4', -0.16, 0.03, 0.14, 0, 0, 0, 1, 0.4, 1.5),
          ],
          OUT,
        ),
      );
      const h = mk(
        [P(ball(0.33, 14), '#22303a'), P(ball(0.2, 12), '#ff8a3d', 0, -0.03, 0.5, 0.12, 0, 0, 0.75, 0.85, 2.1), ...hat],
        OUT,
      );
      h.add(
        mk([
          P(ball(0.09, 8), '#ffffff', -0.19, 0.08, 0.23),
          P(ball(0.09, 8), '#ffffff', 0.19, 0.08, 0.23),
          P(ball(0.045, 7), '#17262c', -0.21, 0.09, 0.3),
          P(ball(0.045, 7), '#17262c', 0.21, 0.09, 0.3),
          P(ball(0.1, 8), '#e2473a', 0, -0.09, 0.88, 0, 0, 0, 0.65, 0.7, 0.6),
        ]),
      );
      h.position.y = 1.28;
      g.add(h);
      g.userData.h = h;
      return g;
    };
    [
      tucan('#ff8a3d', [
        P(
          lathe([
            [0.3, 0],
            [0.31, 0.12],
            [0.2, 0.26],
            [0, 0.3],
          ]),
          '#ffd166',
          0,
          0.12,
          -0.02,
        ),
        P(cyl(0.42, 0.44, 0.04, 16), '#ffd166', 0, 0.14, 0),
      ]),
      tucan('#2f86c9', [
        P(cyl(0.36, 0.3, 0.17, 16), '#ffffff', 0, 0.33, 0),
        P(cyl(0.31, 0.31, 0.07, 16), '#22405f', 0, 0.23, 0),
      ]),
      tucan('#ffffff', [
        P(cyl(0.27, 0.24, 0.34, 14), '#ffffff', 0, 0.42, 0),
        P(ball(0.3, 12), '#ffffff', 0, 0.6, 0, 0, 0, 0, 1, 0.5, 1),
      ]),
    ].forEach((g, i) => {
      g.position.set(20.5, QY, 2.9);
      g.rotation.y = 0.2;
      port.add(g);
      SHIPS[i].c = g;
    });
    const CAP = { x: PX + 20.5, z: 2.9 };
    const plank = mk(
      [
        P(box(1.2, 0.12, 3), '#c79a6c', 0, 0, 0),
        ...[-1, -0.5, 0, 0.5, 1].map((z) => P(box(1.2, 0.05, 0.1), '#8b5c3a', 0, 0.08, z)),
      ],
      0,
    );
    plank.position.set(22.8, QY + 0.1, -1.5);
    port.add(plank);
    const tila = new T.Group();
    tila.add(
      mk(
        [
          P(
            lathe([
              [0, 0],
              [0.44, 0.02],
              [0.5, 0.42],
              [0.34, 0.9],
              [0, 1.08],
            ]),
            '#fffaf0',
          ),
          P(
            lathe([
              [0.47, 0.08],
              [0.515, 0.42],
              [0.44, 0.66],
            ]),
            '#ff6a4d',
          ),
          P(ball(0.12, 7), '#e9e2d2', 0.5, 0.62, 0.05, 0, 0, 0.3, 0.6, 2.4, 1.3),
          P(ball(0.12, 7), '#e9e2d2', -0.5, 0.62, 0.05, 0, 0, -0.3, 0.6, 2.4, 1.3),
          P(cyl(0.13, 0.17, 0.5, 10), '#fffaf0', 0, 1.18, 0.03),
        ],
        OUT,
      ),
    );
    const tiH = mk(
      [
        P(ball(0.29, 14), '#fffaf0'),
        P(cone(0.13, 0.95, 8), '#ffb347', 0, -0.02, 0.66, Math.PI / 2 + 0.12),
        P(ball(0.19, 10), '#ff9a55', 0, -0.16, 0.5, 0.2, 0, 0, 0.7, 0.75, 1.8),
        P(cyl(0.62, 0.64, 0.05, 20), '#f0d48a', 0, 0.2, 0),
        P(
          lathe([
            [0.31, 0],
            [0.28, 0.2],
            [0.16, 0.28],
            [0, 0.3],
          ]),
          '#f0d48a',
          0,
          0.2,
          0,
        ),
        P(cyl(0.315, 0.32, 0.08, 18), '#2f86c9', 0, 0.26, 0),
      ],
      OUT,
    );
    tiH.add(mk([P(ball(0.045, 8), '#17262c', -0.17, 0.05, 0.23), P(ball(0.045, 8), '#17262c', 0.17, 0.05, 0.23)]));
    tiH.position.y = 1.58;
    tila.add(tiH);
    tila.position.set(TILA.x - PX, QY + 0.3, TILA.z + 0.2);
    tila.rotation.y = Math.PI;
    port.add(tila);
    const pFire = fire.clone();
    pFire.position.set(-27, PFIRE.y, 17);
    port.add(pFire);
    for (let i = 0; i < 20; i++) {
      const m = new T.Mesh(
        shGeo,
        new T.MeshBasicMaterial({
          color: 0x06313f,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      m.renderOrder = 3;
      m.position.set(PX - 60 + rnd() * 120, 0.03, -14 - rnd() * 90);
      m.userData = { a: rnd() * TAU, v: 0.6 + rnd() * 0.9, s: 0.5 + rnd() * 0.9 };
      scene.add(m);
      portShoal.push(m);
    }
    noRefl.push(...portShoal);
    const dgG = merge([
      P(ball(0.34, 10), '#e2c487', 0, -0.08, 0, 0, 0, 0, 1, 0.45, 1),
      P(cyl(0.05, 0.05, 0.03, 8), '#6b4a2c', -0.08, 0.075, 0.05),
      P(cyl(0.04, 0.04, 0.03, 8), '#6b4a2c', 0.09, 0.07, -0.04),
      P(cyl(0.035, 0.035, 0.03, 8), '#6b4a2c', 0.02, 0.075, 0.13),
    ]);
    for (let i = 0; i < 9; i++) {
      const m = new T.Mesh(dgG, toon),
        b = new T.Mesh(ball(0.05, 6), new T.MeshBasicMaterial({ color: 0xffffff }));
      m.receiveShadow = true;
      b.position.y = 0.12;
      m.add(b);
      m.userData.b = b;
      m.visible = false;
      port.add(m);
      digs.push(m);
    }
    for (let i = 0; i < 6; i++) {
      const g = new T.Group(),
        w = [-1, 1].map((q) => {
          const a = new T.BufferGeometry();
          a.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.2, 0, 0, -0.2, q * 1.05, 0.12, -0.12], 3));
          const m = new T.Mesh(a, new T.MeshBasicMaterial({ color: i % 3 ? 0xffffff : 0x39444d, side: T.DoubleSide }));
          g.add(m);
          return m;
        });
      g.userData = { w, a: i * 1.1, r: 12 + i * 5, y: 9 + i * 1.6 };
      scene.add(g);
      gulls.push(g);
    }
    const lakeL = lights.map((l) => l.position.clone());
    // marea de doce horas: alta a las 4 y a las 16, baja a las 10 y a las 22
    const tideAt = (h) => 1.05 * Math.cos(((h - 4) / 12) * TAU),
      tideTxt = () =>
        tide > 0.62
          ? 'Marea alta'
          : tide < -0.62
            ? 'Marea baja'
            : tideAt(S.hour + 0.2) > tide
              ? 'Marea subiendo'
              : 'Marea bajando';
    const digCyc = () => {
      const hour = personalClock?.owner === S ? personalClock.hour : S.hour;
      return Math.round((S.t - hour + 8.2) / 24) * 2 + (hour >= 16 || hour < 4 ? 1 : 0);
    };
    let digC = -9,
      horn = null;
    function portStep(dt) {
      const on = area === 'puerto',
        t = U.time.value;
      port.visible = sea.visible = on;
      for (const q of SHIPS) {
        const p = on && shipAt(q, S.hour);
        q.g.visible = !!p;
        q.c.visible = !!(p && p.dock);
        if (p) {
          q.g.position.set(PX + p.x, 0.08 * Math.sin(t * 0.8 + q.h0), p.z);
          q.g.rotation.set(Math.sin(t * 0.6) * 0.008, p.a, Math.sin(t * 0.7 + 1) * 0.014);
          q.c.position.y = QY + Math.abs(Math.sin(t * 2.4)) * 0.02;
          q.c.userData.h.rotation.y =
            clamp(adiff(Math.atan2(pl.x - CAP.x, pl.z - CAP.z), 0.2), -1.1, 1.1) *
            (Math.hypot(pl.x - CAP.x, pl.z - CAP.z) < 10 ? 1 : 0);
        }
      }
      for (const f of floats) {
        f.m.visible = on;
        f.m.position.y = 0.05 * Math.sin(t * 1.2 + f.p);
        f.m.rotation.set(Math.sin(t * 1.1 + f.p) * 0.03 * f.k, f.a, Math.sin(t * 1.3 + f.p * 2) * 0.04 * f.k);
      }
      for (const g of gulls) g.visible = on && !isNight() && wx !== 'lluvia';
      for (const m of portShoal) m.visible = on;
      if (!on) return;
      tide = tideAt(S.hour);
      seaU.tide.value = tide;
      port.position.y = -tide;
      const dk = docked();
      plank.visible = !!dk;
      if (horn !== (dk ? dk.id : '')) {
        if (horn !== null && dk) {
          tone(147, 0, 1.6, 0.16, 'sawtooth', 140);
          tone(110, 0.05, 1.6, 0.14, 'sawtooth', 104);
          if (mode === 'play') toast(`Llegó ${dk.n}`);
        }
        horn = dk ? dk.id : '';
      }
      lights.forEach((l, i) => l.position.set(PX + pLamps[i][0], pLamps[i][1] - tide, pLamps[i][2]));
      pFire.children.forEach((m, i) => {
        m.scale.set(1, 0.75 + 0.4 * Math.abs(Math.sin(t * (5 + i) + i * 2)), 1);
        m.rotation.y = t * 2 + i;
      });
      iFireL.position.set(PFIRE.x, PFIRE.y + 1.3 - tide, PFIRE.z);
      iFireL.intensity = (isNight() ? 24 : 5) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7));
      tila.position.y = QY + 0.3 + Math.sin(t * 1.9) * 0.014;
      const td = Math.hypot(pl.x - TILA.x, pl.z - TILA.z);
      tiH.rotation.y =
        td < 9 ? clamp(adiff(Math.atan2(pl.x - TILA.x, pl.z - TILA.z), Math.PI), -1, 1) : Math.sin(t * 0.7) * 0.3;
      for (const g of gulls) {
        const u = g.userData,
          a = u.a + t * 0.16;
        g.position.set(PX + 4 + Math.cos(a) * u.r, u.y + Math.sin(t * 0.6 + u.a) * 1.4, -22 + Math.sin(a) * u.r);
        g.rotation.y = -a;
        const f = Math.sin(t * 4 + u.a * 9) * 0.4 * (Math.sin(t * 0.5 + u.a) > -0.2 ? 1 : 0.15);
        u.w[0].rotation.z = -f;
        u.w[1].rotation.z = f;
      }
      for (const m of prints)
        if (m.visible) {
          m.position.y = height(m.position.x, m.position.z) + 0.03;
          if ((m.material.opacity -= dt * (m.position.y < 0.12 ? 0.2 : 0.022)) <= 0) m.visible = false;
        }
      for (const m of portShoal) {
        const u = m.userData;
        let v = u.v;
        if (u.hunt) {
          v = u.hv;
          u.hunt = 0;
        } else {
          u.a += Math.sin(t * 0.6 + u.s * 50) * dt * 0.5;
          const x = m.position.x + Math.sin(u.a) * 3,
            z = m.position.z + Math.cos(u.a) * 3;
          if (height(x, z) > -1.3 || onDeck(x, z) || z < -150 || Math.abs(x - PX) > 70) u.a += dt * 2.6;
        }
        const nx = m.position.x + Math.sin(u.a) * v * dt,
          nz = m.position.z + Math.cos(u.a) * v * dt;
        if (height(nx, nz) < -0.4) {
          m.position.x = nx;
          m.position.z = nz;
        } else u.a += 1;
        m.rotation.y = u.a + Math.sin(t * 6 + u.s * 9) * 0.09;
        m.scale.set(u.s * 1.3, 1, u.s);
      }
      const c = digCyc();
      if (S.dig.c !== c) S.dig = { c, g: [] };
      if (digC !== c) {
        digC = c;
        digs.forEach((m, i) => {
          const u = -59 + i * 4.7 + hash(i, c) * 3,
            d = -7.6 + hash(c, i + 9) * 5.2,
            z = d - coast(u);
          m.position.set(u, portBase(u, z) + 0.01, z);
          m.rotation.y = i * 2;
        });
      }
      digs.forEach((m, i) => {
        m.visible = !S.dig.g.includes(i) && m.position.y - tide > 0.07;
        const k = (t * 0.8 + i * 0.37) % 1;
        m.userData.b.position.y = 0.1 + k * 0.35;
        m.userData.b.scale.setScalar(0.4 + k);
        m.userData.b.visible = k < 0.8;
      });
      if (dig) {
        dig.t += dt;
        dig.s = (dig.s || 0) - dt;
        if (dig.s < 0) {
          dig.s = 0.16;
          tone(120 + Math.random() * 50, 0, 0.09, 0.09, 'triangle', 70);
          const m = drops[di++ % 44];
          m.position.set(PX + dig.m.position.x, dig.m.position.y - tide + 0.1, dig.m.position.z);
          m.userData = { v: V((Math.random() - 0.5) * 2, 1.8, (Math.random() - 0.5) * 2) };
          m.visible = true;
        }
        if (dig.t > 1) {
          const n = 2 + ((Math.random() * 2) | 0),
            q = Math.random() < 0.22 ? 15 + ((Math.random() * 30) | 0) : 0;
          S.dig.g.push(dig.i);
          S.bait.almeja += n;
          S.coins += q;
          goal();
          save();
          tone(620, 0, 0.15, 0.1, 'triangle');
          tone(830, 0.08, 0.25, 0.1, 'triangle');
          toast(`${n} almejas${q ? ` y ${q} monedas viejas` : ''}`);
          dig = null;
        }
      }
    }

    /* ───────── Gente, animales, tesoros y minijuegos ───────── */
    function critter(k) {
      const g = new T.Group(),
        u = g.userData;
      u.legs = [];
      if (k === 'pinguino') {
        g.add(
          mk(
            [
              P(
                lathe([
                  [0, 0],
                  [0.3, 0.02],
                  [0.36, 0.3],
                  [0.27, 0.66],
                  [0.0, 0.86],
                ]),
                '#2b3a4c',
              ),
              P(ball(0.27, 12), '#ffffff', 0, 0.34, 0.12, 0, 0, 0, 0.95, 1.15, 0.85),
              P(ball(0.24, 14), '#2b3a4c', 0, 0.92, 0),
              P(cone(0.07, 0.2, 8), '#ffb347', 0, 0.9, 0.28, Math.PI / 2),
              P(cyl(0.24, 0.27, 0.09, 14), '#e2473a', 0, 0.72, 0),
              P(box(0.1, 0.24, 0.05), '#e2473a', 0.12, 0.6, 0.27),
              P(ball(0.1, 8), '#ffb347', 0.13, 0.03, 0.12, 0, 0, 0, 1, 0.35, 1.5),
              P(ball(0.1, 8), '#ffb347', -0.13, 0.03, 0.12, 0, 0, 0, 1, 0.35, 1.5),
            ],
            OUT,
          ),
          mk([
            P(ball(0.075, 8), '#ffffff', -0.1, 0.96, 0.17),
            P(ball(0.075, 8), '#ffffff', 0.1, 0.96, 0.17),
            P(ball(0.035, 6), '#17262c', -0.1, 0.965, 0.235),
            P(ball(0.035, 6), '#17262c', 0.1, 0.965, 0.235),
          ]),
        );
        u.w = [-1, 1].map((q) => {
          const w = new T.Group();
          w.add(mk([P(ball(0.1, 8), '#2b3a4c', 0, -0.2, 0, 0, 0, 0, 0.5, 2.2, 1.1)], OUT));
          w.position.set(q * 0.34, 0.64, 0);
          g.add(w);
          return w;
        });
        return g;
      }
      const c =
          k === 'gato'
            ? ['#e8973a', '#fff0d2', '#c9702a']
            : k === 'perro2'
              ? ['#f1ead9', '#8b5c3a', '#8b5c3a']
              : ['#b9793f', '#fff0d2', '#7a4a2e'],
        cat = k === 'gato',
        H = new T.Group();
      g.add(
        mk(
          [
            P(ball(0.2, 12), c[0], 0, 0.36, 0, 0, 0, 0, 0.85, 0.85, 1.65),
            P(ball(0.15, 10), c[1], 0, 0.32, 0.2, 0, 0, 0, 0.85, 0.95, 0.9),
            P(new T.TorusGeometry(0.12, 0.025, 6, 12), '#e2473a', 0, 0.45, 0.27, 1.1),
          ],
          OUT,
        ),
      );
      H.add(
        mk(
          [
            P(ball(0.17, 12), c[0]),
            P(ball(0.09, 9), c[1], 0, -0.05, 0.14, 0, 0, 0, 1.05, 0.8, cat ? 0.8 : 1.35),
            ...(cat
              ? [P(cone(0.06, 0.14, 4), c[0], -0.09, 0.16, 0), P(cone(0.06, 0.14, 4), c[0], 0.09, 0.16, 0)]
              : [
                  P(ball(0.07, 8), c[2], -0.15, 0.02, -0.02, 0, 0, 0.35, 0.55, 1.6, 0.9),
                  P(ball(0.07, 8), c[2], 0.15, 0.02, -0.02, 0, 0, -0.35, 0.55, 1.6, 0.9),
                ]),
          ],
          OUT,
        ),
        mk([
          P(ball(0.032, 7), '#17262c', 0, -0.02, cat ? 0.215 : 0.265),
          P(ball(0.026, 6), '#17262c', -0.07, 0.045, 0.145),
          P(ball(0.026, 6), '#17262c', 0.07, 0.045, 0.145),
        ]),
      );
      H.position.set(0, 0.58, 0.33);
      g.add(H);
      u.h = H;
      for (const [x, z] of [
        [-0.1, 0.2],
        [0.1, 0.2],
        [-0.1, -0.2],
        [0.1, -0.2],
      ]) {
        const l = new T.Group();
        l.add(mk([P(cyl(0.045, 0.04, 0.28, 7), c[0], 0, -0.13, 0), P(ball(0.05, 7), c[1], 0, -0.27, 0.02)], OUT));
        l.position.set(x, 0.3, z);
        g.add(l);
        u.legs.push(l);
      }
      const t = new T.Group();
      t.add(
        mk(
          [
            P(cyl(0.025, 0.04, cat ? 0.42 : 0.28, 6), c[0], 0, cat ? 0.2 : 0.13, 0),
            P(ball(0.035, 6), c[1], 0, cat ? 0.41 : 0.27, 0),
          ],
          OUT,
        ),
      );
      t.position.set(0, 0.42, -0.3);
      g.add(t);
      u.tail = t;
      return g;
    }
    const ip = (a, d) => {
        const p = onP(a, d);
        return [p.x, p.z];
      },
      pp2 = (u, z) => [PX + u, z];
    // path: ruta de ida y vuelta (loop: circular) · v: velocidad · host: ofrece un minijuego
    const GENTE = [
      {
        n: 'Doña Elvira',
        w: 0,
        q: { sk: '#d79a72', h: '#d9d6d0', st: 'mono', b: [1, 0.95, 1.02] },
        R: { coat: { c: '#9a7be0', c2: '#6d52b4' }, pant: { c: '#7c2f45' }, scarf: { c: '#ffe066' } },
        v: 1.05,
        path: pathPts.filter((p, i) => i > 9 && i < 54 && i % 4 === 0),
        say: [
          'Todos los días subo y bajo este sendero. Por eso tengo estas piernas.',
          'Mi difunto esposo perdió una brújula detrás del faro. Ojalá alguien la encuentre.',
          '¿Ya hablaste con Berta? Dice lo que piensa, pero sabe de carnada.',
          'De noche, cerca de la fogata, el lago suena distinto.',
        ],
      },
      {
        n: 'Pipo',
        w: 0,
        q: { sk: '#c98a5e', h: '#2b1d1a', st: 'corto', b: [0.84, 0.76, 0.84] },
        R: { coat: { c: '#5cb8c4', c2: '#ffd166' }, pant: { c: '#e6d6b0' }, scarf: { c: '#e2473a' } },
        hat: { k: 'gorra', c: '#e2473a', c2: '#fff6dc' },
        v: 2.7,
        loop: 1,
        path: [
          [-3, PZ + 9],
          [-4.6, PZ + 13],
          [-3, PZ + 19.5],
          [0, PZ + 21],
          [1.4, PZ + 15],
          [0.6, PZ + 9.5],
        ],
        say: [
          '¡No me alcanzas! ¡Ni Canela me alcanza!',
          'Bajo el árbol rosado de la isla hay una corona de flores. La vi desde el bote.',
          'Cuando sea grande voy a pescar al Abuelo. Con las manos.',
        ],
      },
      { n: 'Canela', w: 0, k: 'perro', v: 3.1, follow: 1, pet: 1 },
      {
        n: 'Chelo',
        w: 0,
        q: { sk: '#8d5938', h: '#2b1d1a', st: 'bigote', b: [1.08, 1.04, 1.08] },
        R: { coat: { c: '#e2473a', c2: '#fff6dc' }, pant: { c: '#274b6b' }, scarf: { c: '#f7fbff' } },
        hat: { k: 'cap', c: '#fbfdff', c2: '#2f86c9' },
        path: [[-4.4, PZ + 6]],
        yaw: 0.6,
        host: 'regata',
      },
      {
        n: 'Bruno',
        w: 1,
        q: { sk: '#f0bd98', h: '#a8542a', st: 'barba', b: [1.1, 1.05, 1.12] },
        R: { coat: { c: '#3f9560', c2: '#fff6dc' }, pant: { c: '#7d8896' }, scarf: { c: '#ffd166' } },
        hat: { k: 'lana', c: '#3f9560', c2: '#fff6dc' },
        v: 1.1,
        path: [ip(1.74, 6), ip(1.86, 5), ip(1.98, 5), ip(2.1, 5)],
        say: [
          'Llevo tres inviernos buscando un guante. Se me cayó en el bosque, detrás de la cabaña.',
          'El barco traía una campana. Con el choque salió volando, pero no muy lejos.',
          'En el hielo no frenes de golpe: gira.',
        ],
      },
      {
        n: 'Pingo',
        w: 1,
        k: 'pinguino',
        v: 1.3,
        loop: 1,
        path: [
          [IX + 12, 30],
          [IX + 26, 16],
          [IX + 24, -6],
          [IX + 15, -6],
          [IX + 13, 14],
        ],
        say: [
          '¡Cuac!',
          '¡Cuac, cuac! (Señala los cristales grandes del fondo.)',
          'Pingo te mira los zapatos con envidia.',
        ],
      },
      {
        n: 'Ingrid',
        w: 1,
        q: { sk: '#f7d2b4', h: '#f0cf7a', st: 'largo', b: [0.98, 1.05, 0.98] },
        R: { coat: { c: '#2f86c9', c2: '#f7fbff' }, pant: { c: '#22334f' }, scarf: { c: '#e2473a' } },
        hat: { k: 'lana', c: '#e2473a', c2: '#fff6dc' },
        path: [[ENTRY.x - 5.5, ENTRY.z - 7]],
        yaw: 2.7,
        host: 'patinaje',
      },
      {
        n: 'Meche',
        w: 2,
        q: { sk: '#a86b45', h: '#2b1d1a', st: 'mono', b: [1.08, 0.97, 1.1] },
        R: { coat: { c: '#ffd166', c2: '#ff6a4d' }, pant: { c: '#ef8a6b' }, scarf: { c: '#6fd3a2' } },
        hat: { k: 'paja', c: '#fff0c4', c2: '#e2473a' },
        v: 1.1,
        path: [pp2(-9, 9), pp2(0, 9.4), pp2(7, 9.8), pp2(13, 10.4), pp2(20, 9)],
        say: [
          '¡Raspao, raspao! De fresa, de piña, con bastante leche.',
          'Cuando el mar se retira, la playa del fondo enseña una concha dorada. Dura poco.',
          'Entre los contenedores hay de todo. Hasta un ancla chiquita vi yo.',
        ],
      },
      {
        n: 'Chago',
        w: 2,
        q: { sk: '#8d5938', h: '#eeebe2', st: 'barba', b: [1.06, 1.02, 1.08] },
        R: { coat: { c: '#274b6b', c2: '#fff6dc' }, pant: { c: '#6f7a3a' }, scarf: { c: '#e2473a' } },
        hat: { k: 'gorra', c: '#274b6b', c2: '#ffd166' },
        v: 1,
        path: [pp2(4, -2), pp2(4, -16), pp2(4, -33), pp2(1, -38)],
        say: [
          'Un capitán dejó su reloj en la punta del muelle. Nunca volvió por él.',
          'Si ves la marea alta, tira para el muelle: ahí anda la corvina.',
          'El Marlín salta pasando las boyas. Ve de día y con buena caña.',
        ],
      },
      {
        n: 'Bigotes',
        w: 2,
        k: 'gato',
        v: 0.9,
        pet: 1,
        path: [pp2(8, 13), pp2(8.6, 20), pp2(13.8, 21.5), pp2(20.5, 21.8)],
      },
      {
        n: 'Capitán Anselmo',
        w: 0,
        cane: 1,
        q: { sk: '#d79a72', h: '#f1ede4', st: 'barba', b: [1.06, 1, 1.1] },
        R: { coat: { c: '#24476b', c2: '#ffd166' }, pant: { c: '#d9cdb0' }, scarf: { c: '#c9523a' } },
        hat: { k: 'cap', c: '#fbfdff', c2: '#17324d' },
        v: 0.75,
        path: [
          [-4.2, PZ - 34],
          [-4.2, PZ - 31.2],
          [-1.6, PZ - 31],
        ],
        say: [
          'Este bastón es de un remo que me partió el Abuelo. Todavía le debo una.',
          'Cuarenta años pescando, y el lago todavía me enseña algo.',
          '¿La Garza? Tiene más parches que mis botas, pero nunca me dejó a medio camino.',
          'De noche y en aguas hondas. Ahí es donde sale el Abuelo.',
          'Si un pez jala, suelta. La línea se rompe; la paciencia no.',
          'Camina tú, que tienes rodillas nuevas. Yo te alcanzo.',
        ],
      },
      {
        n: 'Don Tino',
        w: 5,
        q: { sk: '#f0bd98', h: '#e9e6e0', st: 'bigote', b: [1.08, 1.04, 1.1] },
        R: { coat: { c: '#e2473a', c2: '#ffd166' }, pant: { c: '#fff6ee' }, scarf: { c: '#ffd166' } },
        hat: { k: 'copa', c: '#e2473a', c2: '#fff6dc' },
        path: [[-3.4, FZ + 66]],
        yaw: 0.4,
        say: [
          '¡Pasen, pasen! Trece atracciones, trece sellos. Llena el pasaporte y hay sorpresa.',
          'Los boletos se cambian en Premios. El unicornio es el más caro, y con razón.',
          'En el mazo, pega cuando la barra esté llena. Ni antes ni después.',
          'De noche la feria brilla más. Y hay fuegos artificiales.',
        ],
      },
      {
        n: 'Abuela Nube',
        w: 5,
        q: { sk: '#c98a5e', h: '#f4f1ea', st: 'mono', b: [1.06, 0.92, 1.1] },
        R: { coat: { c: '#ff9ecb', c2: '#fff6ee' }, pant: { c: '#5d4a63' }, scarf: { c: '#9fd9ff' } },
        path: [[9.6, FZ + 7.4]],
        yaw: -1.57,
        say: [
          '¿Algodón de azúcar? Lo hago con nubes. Con permiso de las nubes.',
          'Te compro el pescado. Aquí todo se fríe y se le pone un palito.',
          'No te subas a la montaña rusa recién comido. Lo digo por el de adelante.',
        ],
      },
      {
        n: 'Rufo',
        w: 5,
        q: { sk: '#d79a72', h: '#2a2230', st: 'barba', b: [1.34, 1.16, 1.34] },
        R: { coat: { c: '#2f86c9', c2: '#fff6dc' }, pant: { c: '#33424d' }, scarf: { c: '#e2473a' } },
        path: [[10.6, FZ - 4.4]],
        yaw: -0.6,
        say: [
          'Nadie toca la campana tres veces. Yo la toqué dos y me dolió una semana.',
          'La fuerza no es todo. Bueno, casi todo.',
        ],
      },
      {
        n: 'Pía',
        w: 5,
        q: { sk: '#f2c29a', h: '#c0703f', st: 'colitas', b: [0.94, 0.88, 0.94] },
        R: { coat: { c: '#4f8fd0', c2: '#fff6dc' }, pant: { c: '#7a5a3c' }, scarf: { c: '#e2473a' } },
        hat: { k: 'paja', c: '#f0d48a', c2: '#e2473a' },
        path: [[-10.5, FZ - 52]],
        yaw: 0.6,
        say: [
          'El cerdito rosado se llama Trueno. El azul, Siesta. Tú sabrás.',
          'Anima a tu cerdito y corre más. Se ponen vanidosos.',
          'La vaca se llama Presidenta. No opina de nada.',
        ],
      },
      {
        n: 'Beto',
        w: 5,
        q: { sk: '#b5764c', h: '#2a2230', st: 'corto', b: [1, 0.96, 1] },
        R: { coat: { c: '#ffd23f', c2: '#e2473a' }, pant: { c: '#4a5a66' }, scarf: { c: '#fff6dc' } },
        hat: { k: 'gorra', c: '#e2473a', c2: '#fff6dc' },
        v: 1.1,
        loop: 1,
        path: [
          [3, FZ + 56],
          [4, FZ + 20],
          [2, FZ - 10],
          [-3, FZ + 16],
        ],
        say: [
          'Llevo 200 monedas en el puesto de latas. Ya es personal.',
          'Hice fila una hora. No había fila, solo me paré ahí.',
        ],
      },
      {
        n: 'Mili',
        w: 5,
        q: { sk: '#f0c8a0', h: '#ffb347', st: 'largo', b: [0.8, 0.72, 0.8] },
        R: { coat: { c: '#8a62d6', c2: '#ffd84d' }, pant: { c: '#ff6f91' }, scarf: { c: '#fff6dc' } },
        v: 1.6,
        loop: 1,
        path: [
          [-4, FZ + 50],
          [-5, FZ + 28],
          [4, FZ + 4],
          [5, FZ + 40],
        ],
        say: [
          '¡Quiero el unicornio! ¡Quiero el unicornio!',
          'Mi papá gritó en la montaña rusa. Yo no. Él sí.',
          'El patito dorado vale más. Yo lo vi.',
        ],
      },
      {
        n: 'Oscar',
        w: 5,
        q: { sk: '#8d5938', h: '#2a2230', st: 'afro', b: [1.05, 1.08, 1.05] },
        R: { coat: { c: '#4fa04a', c2: '#fff6dc' }, pant: { c: '#33424d' }, scarf: { c: '#ffd166' } },
        v: 1,
        loop: 1,
        path: [
          [-24, FZ + 4],
          [-30, FZ - 4],
          [-22, FZ - 14],
          [-16, FZ - 2],
        ],
        say: ['Desde arriba de la rueda se ve todo el mar.', 'En los carros chocones no se frena. Es una filosofía.'],
      },
      {
        n: 'Tico',
        w: 4,
        q: { sk: '#c98a5e', h: '#2a2230', st: 'corto', b: [0.86, 0.78, 0.86] },
        R: { coat: { c: '#fff6dc', c2: '#e2473a' }, pant: { c: '#33424d' }, scarf: { c: '#e2473a' } },
        path: [[-2.4, PTZ + 40.5]],
        say: [
          '¿Buscas el tesoro? El mapa se rompió en cuatro. Todos se echan la culpa.',
          'Rita tiene un pedazo, y Pólvora otro. Huesos guarda el suyo en la calavera. El último está en la cofa del barco.',
          'Hay cofres chiquitos enterrados por toda la isla. Si el piso quema, cava.',
          'Desde arriba del cerro puedes bajar volando. Yo ya bajé cuarenta veces.',
        ],
      },
      {
        n: 'Rita Dos Dagas',
        w: 4,
        q: { sk: '#b5764c', h: '#7a1f2e', st: 'largo', b: [1, 1.02, 1] },
        R: { coat: { c: '#2b3140', c2: '#ff6f91' }, pant: { c: '#7c2f45' }, scarf: { c: '#ff6f91' } },
        hat: { k: 'tric', c: '#7c2f45', c2: '#ffd166' },
        path: [[-31, PTZ + 45]],
        yaw: 0.6,
        say: [
          'Me dicen Dos Dagas. Una se me perdió, pero ya mandé hacer las tarjetas.',
          'Bloquea cuando brille la espada. Es el único consejo gratis.',
          'Si me ganas, te doy mi pedazo de mapa. Si no, me das risa.',
        ],
      },
      {
        n: 'Pólvora',
        w: 4,
        q: { sk: '#f2c29a', h: '#ffb347', st: 'colitas', b: [0.98, 0.92, 1] },
        R: { coat: { c: '#ff8a2b', c2: '#2b3140' }, pant: { c: '#4a3a33' }, scarf: { c: '#ffe066' } },
        path: [[64, PTZ + 7]],
        say: [
          '¿QUÉ? ¡Habla más fuerte!',
          'Si haces 120 puntos con el cañón, el pedazo de mapa es tuyo.',
          'La balsa más lejana vale más. Y suena más bonito.',
          'Este cañón se llama Susurro.',
        ],
      },
      {
        n: 'Mamá Coco',
        w: 4,
        q: { sk: '#8a5334', h: '#2a2230', st: 'afro', b: [1.14, 1, 1.2] },
        R: { coat: { c: '#4fa04a', c2: '#ffd35c' }, pant: { c: '#5d4a63' }, scarf: { c: '#ffd35c' } },
        path: [[-24.4, PTZ + 22.2]],
        yaw: 0.4,
        say: [
          'Aquí no se pelea adentro. Afuera sí, y aplaudo.',
          'El jugo de coco cura todo menos la mala puntería.',
          'Te compro el pescado. Y si traes chismes, te doy ñapa.',
        ],
      },
      {
        n: 'Huesos',
        w: 4,
        q: { sk: '#f4f0e2', h: '#f4f0e2', st: 'corto', b: [0.9, 1.04, 0.84] },
        R: { coat: { c: '#3a3350', c2: '#ffd166' }, pant: { c: '#2b2433' }, scarf: { c: '#8a62d6' } },
        hat: { k: 'tric', c: '#2b2433', c2: '#e9e6e0' },
        path: [[PIX.cra[0] - 2.6, PTZ + PIX.cra[1] - 2.8]],
        yaw: 0.8,
        say: [
          'Llevo trescientos años cuidando este oro. No sé de quién es.',
          'No me duele nada. Es la ventaja.',
          'Pelea conmigo. Aquí adentro no pasa nada desde 1720.',
          'Yo amago antes de pegar. Es que me falla la muñeca.',
        ],
      },
      {
        n: 'Capitana Coral',
        w: 4,
        q: { sk: '#d79a72', h: '#ff6f5e', st: 'mono', b: [1.12, 1.14, 1.12] },
        R: { coat: { c: '#1f6f78', c2: '#ffd166' }, pant: { c: '#fff1d6' }, scarf: { c: '#ff6f5e' } },
        hat: { k: 'tric', c: '#1f3f63', c2: '#ff6f5e' },
        path: [[PIX.nav[0], PTZ + PIX.nav[1] - 11.6]],
        yaw: 0,
        say: [
          'Bienvenido a La Carcajada. Se llama así porque la compré riéndome.',
          'Nadie me ha ganado un duelo. Ponte en la fila.',
          'Junta los cuatro pedazos y el tesoro es tuyo. Yo ya tengo demasiado oro y muy poco espacio.',
          'De noche algo enorme da vueltas en la bahía. No le tires pan.',
        ],
      },
      {
        n: 'Timoteo',
        w: 4,
        q: { sk: '#f0bd98', h: '#e9e6e0', st: 'barba', b: [1, 0.96, 1.05] },
        R: { coat: { c: '#e2473a', c2: '#fff6dc' }, pant: { c: '#33424d' }, scarf: { c: '#2b3140' } },
        hat: { k: 'lana', c: '#2b3140', c2: '#e2473a' },
        v: 1,
        loop: 1,
        path: [
          [-18, PTZ + 30],
          [-10, PTZ + 18],
          [-20, PTZ + 8],
          [-34, PTZ + 12],
        ],
        say: [
          'Yo enterré un cofre y olvidé dónde. Por eso hay tantos hoyos.',
          'La morena de la laguna solo sale de noche.',
          'Tengo una pata de palo. En la cocina. Es de una mesa.',
        ],
      },
      {
        n: 'Capitana Mareva',
        w: 3,
        q: { sk: '#a86b45', h: '#3a1f1a', st: 'largo', b: [1.08, 1.1, 1.08] },
        R: { coat: { c: '#8f2230', c2: '#ffd166' }, pant: { c: '#22334f' }, scarf: { c: '#f7fbff' } },
        hat: { k: 'cap', c: '#1f2a3a', c2: '#ffd166' },
        path: [[1, MZ - 5]],
        yaw: 0,
        say: [
          'En este barco nadie se marea dos veces. La segunda, nada a casa.',
          'Si digo “ola”, te agarras. No preguntas, te agarras.',
          'Llevo una cicatriz por cada tormenta. Ya perdí la cuenta.',
          'El calamar sale cuando el cielo ruge. Ten lista la mejor caña.',
        ],
      },
      {
        n: 'Toño',
        w: 3,
        q: { sk: '#d79a72', h: '#7a3b1e', st: 'barba', b: [1.3, 1.2, 1.34] },
        R: { coat: { c: '#ff8a2b', c2: '#ffe066' }, pant: { c: '#33424d' }, scarf: { c: '#2b3140' } },
        hat: { k: 'lana', c: '#2b3140', c2: '#ff8a2b' },
        v: 0.8,
        path: [
          [2.2, MZ + 4.6],
          [3.4, MZ + 7.4],
          [1.6, MZ + 8.6],
        ],
        say: [
          'Las nasas pesan 300 kilos. Yo, un poquito menos.',
          'Una vez me tiró una ola. La ola se disculpó.',
          'Si el pulpo agarra el barco, pégale. Con cariño no entiende.',
          'La carnada huele mal. Yo huelo peor.',
        ],
      },
      {
        n: 'Chispa',
        w: 3,
        q: { sk: '#f2c29a', h: '#ff7a3d', st: 'colitas', b: [0.92, 0.88, 0.92] },
        R: { coat: { c: '#ffd23f', c2: '#2f86c9' }, pant: { c: '#4a5a66' }, scarf: { c: '#5cb8c4' } },
        hat: { k: 'gorra', c: '#2f86c9', c2: '#fff6dc' },
        v: 1.5,
        loop: 1,
        path: [
          [-3.7, MZ - 1],
          [-3.6, MZ + 6],
          [-2.4, MZ + 9.6],
          [-2.2, MZ + 4],
        ],
        say: [
          'El motor suena así de fábrica. Creo.',
          '¡Vi una aleta! Bueno, tres. Bueno, no mires.',
          'Mareva dice que soy la mejor mecánica del barco. Soy la única.',
          'Si se va la luz, no fui yo.',
        ],
      },
      {
        n: 'Don Ulises',
        w: 3,
        en: 1,
        q: { sk: '#e8b48e', h: '#f4f1ea', st: 'barba', b: [1, 0.98, 1.02] },
        R: { coat: { c: '#2f5d73', c2: '#ffd166' }, pant: { c: '#4b4038' }, scarf: { c: '#e2473a' } },
        hat: { k: 'cap', c: '#22334f', c2: '#fff6dc' },
        path: [[IX0 + 6.5, MZ + PV + 5]],
        say: [
          'El faro se quedó ciego hace nueve años. Le faltan los tres cristales del lente.',
          'Un cristal rodó cuesta abajo, por detrás de la isla. Mis rodillas no llegan hasta allá.',
          'Otro iba en la proa del barco que se partió en el arrecife. El tercero, dicen, se lo tragó una isla.',
          'La escalera da la vuelta a la torre. Arriba se ve hasta mañana.',
        ],
      },
      {
        n: 'Fermín',
        w: 3,
        en: 2,
        q: { sk: '#c98a5e', h: '#5a3a24', st: 'barba', b: [0.98, 1, 0.94] },
        R: { coat: { c: '#e9d9b4', c2: '#8fae5a' }, pant: { c: '#7a5a3c' }, scarf: { c: '#5cb8c4' } },
        hat: { k: 'paja', c: '#e6c777', c2: '#4f8f3a' },
        path: [[IX0 + 9, MZ + PV - 6]],
        say: [
          '¿Rescate? No, gracias. Aquí no hay lunes.',
          'Rompe las cajas que quieras, la marea me trae más.',
          'En la punta de la proa brilla algo. Me da vértigo, si no ya sería mío.',
          'Le puse nombre a cada costilla del barco. Esa se llama Marta.',
        ],
      },
      {
        n: 'Nori',
        w: 3,
        q: { sk: '#f0c8a0', h: '#e9e6e0', st: 'mono', b: [1.02, 0.9, 1.06] },
        R: { coat: { c: '#fff6ee', c2: '#5cb8c4' }, pant: { c: '#5d4a63' }, scarf: { c: '#e2473a' } },
        path: [[3.95, MZ - 8.6]],
        yaw: 0.2,
        say: [
          'Comí peor en barcos más grandes.',
          'El secreto de mi sopa es que no hay secreto. Hay ajo.',
          'Tráeme cangrejo y te cuento cómo conocí a Mareva.',
          'Come algo antes de pelear con ese pulpo.',
        ],
      },
      {
        n: 'Lili',
        w: 2,
        q: { sk: '#cf9166', h: '#2a2230', st: 'colitas', b: [0.88, 0.8, 0.88] },
        R: { coat: { c: '#f08cb0', c2: '#fff6dc' }, pant: { c: '#2f86c9' }, scarf: { c: '#ffe066' } },
        hat: { k: 'paja', c: '#f0d48a', c2: '#f08cb0' },
        path: [pp2(-20.5, 14)],
        yaw: -2.2,
        host: 'cangrejos',
      },
    ];
    const WA = ['lago', 'hielo', 'puerto', 'mar', 'pirata', 'feria'];
    for (const [index, p] of GENTE.entries()) {
      p.g = p.k ? critter(p.k) : person(p.q, p.R, p.hat);
      p.rhythm = (index * 3.8197) % 11;
      p.greeting = p.social = 0;
      const a = p.path ? p.path[0] : [-3, PZ + 7];
      p.x = a[0];
      p.z = a[1];
      p.i = 1;
      p.d = 1;
      p.ph = 0;
      p.yaw = p.yaw || 0;
      p.sp = 0;
      p.li = 0;
      p.g.visible = false;
      scene.add(p.g);
      if (p.cane) {
        const c = (p.cn = new T.Group());
        c.add(
          mk(
            [
              P(cyl(0.028, 0.024, 0.78, 8), '#7a4a2e', 0, -0.36, 0),
              P(new T.TorusGeometry(0.075, 0.028, 7, 12, Math.PI), '#7a4a2e', 0, 0.03, -0.075, 0, Math.PI / 2),
              P(cyl(0.036, 0.032, 0.07, 8), '#ffd166', 0, -0.74, 0),
              P(cyl(0.036, 0.036, 0.05, 8), '#ffd166', 0, -0.02, 0),
            ],
            OUT,
          ),
        );
        c.position.set(0, -0.4, 0.05);
        p.g.userData.a1.add(c);
      }
    }
    const CAPI = GENTE.find((p) => p.cane);
    let heart = 0,
      sayT = 0,
      sayP = null;
    const hrt = mk(
      [
        P(ball(0.12, 10), '#ff6a4d', -0.085, 0.06, 0),
        P(ball(0.12, 10), '#ff6a4d', 0.085, 0.06, 0),
        P(cone(0.19, 0.26, 12), '#ff6a4d', 0, -0.1, 0, Math.PI),
      ],
      0,
    );
    hrt.visible = false;
    scene.add(hrt);
    // Rutinas breves en las paradas de cada recorrido, sin cambiar las posiciones
    // de los puestos, la llegada del capitán ni las condiciones de las misiones.
    function neighborPose(p, d, near, dt, stride, walk, clock) {
      const u = p.g.userData,
        t = clock + p.rhythm,
        talking = sayP === p && sayT > 0,
        duel = area === 'pirata' && pir.du?.p === p;
      if (near && !p.greeted) {
        p.greeted = true;
        p.greeting = 1.5;
      } else if (d > 5) p.greeted = false;
      p.greeting = Math.max(0, p.greeting - dt);
      p.social += ((near || talking ? 1 : 0) - p.social) * (1 - Math.exp(-dt * 6));
      const hello = Math.sin(Math.PI * p.greeting / 1.5) ** 2,
        calm = (1 - p.social) * (1 - walk),
        breakTime = calm * sm(clamp((Math.sin(t * 0.74) - 0.43) * 2.1)),
        tired = isNight() ? breakTime : 0,
        shelter = !isNight() && (U.rain.value > 0.3 || (S.hour > 10 && S.hour < 16)) ? breakTime : 0,
        talk = talking ? 0.5 + Math.sin(12 * t) * 0.32 + Math.sin(t * 6) * 0.17 : 0;
      if (d < 18) {
        express(u.expression, t, talk + tired * 0.65, duel ? -1 : p.social);
        if (!duel && tired) {
          const weights = u.expression.morphTargetInfluences;
          weights[0] = Math.max(weights[0], tired * 0.93);
        }
      }
      if (duel) return;
      const gesture = Math.max(hello, shelter, tired),
        angle = hello > 0.01 ? -2.56 : shelter > 0 ? -2.08 : -1.62;
      u.a2.rotation.set(
        lerp(stride * 0.5 - talk * 0.53, angle, gesture),
        (shelter + tired) * 0.55,
        -0.15 + hello * (-0.42 + 0.33 * Math.sin(t * 10)) + tired * 0.19,
      );
      u.a2.userData.j.value = -0.15 - walk * 0.4 - hello * 0.32 - (shelter + tired) * 0.95 - talk * 0.4;
      if (!p.cane) {
        u.to.rotation.set(0.09 * walk + tired * 0.1, -stride * 0.12, stride * 0.055 + calm * 0.035 * Math.sin(t));
        u.a1.rotation.x -= talk * 0.42;
      }
      u.hd.rotation.set(
        0.03 * Math.sin(t * 1.2) + talk * 0.12 - tired * 0.22,
        clamp(adiff(Math.atan2(pl.x - p.x, pl.z - p.z), p.yaw), -0.5, 0.5) * p.social +
          (1 - p.social) * Math.sin(t * 0.6) * (0.2 + 0.26 * shelter),
        0.085 * hello + 0.052 * talk - stride * 0.045,
      );
      if (still || p.cane || p.ctl || d > 24) return;
      // Un estiramiento matinal y una mirada al horizonte al caer la tarde.
      // No abandonar el puesto ni interferir con el saludo o el diálogo.
      const pause = breakTime * (1 - hello) * (1 - Math.max(tired, shelter));
      if (pause > 0 && S.hour <= 10) {
        u.a1.rotation.z += 2.38 * pause;
        u.a2.rotation.z -= 2.38 * pause;
        u.a1.userData.j.value -= 0.52 * pause;
        u.a2.userData.j.value -= 0.52 * pause;
        u.hd.rotation.x -= 0.27 * pause;
        u.to.rotation.z += 0.15 * pause * Math.sin(t * 2);
      } else if (pause > 0 && S.hour >= 16) {
        u.a1.rotation.x -= 1.52 * pause;
        u.a1.userData.j.value -= 1.15 * pause;
        u.to.rotation.y += 0.33 * pause * Math.sin(t * 1.5);
        u.hd.rotation.x -= 0.16 * pause;
      }
    }
    // Los recorridos públicos se evalúan con la hora de sala. El tutorial
    // y las escenas que controlan a un personaje mantienen sus propios pasos.
    function routeAt(p,time){
      if(p.follow){
        const m=GENTE[1];
        p.x=m.x-Math.sin(m.yaw)*1.5;p.z=m.z-Math.cos(m.yaw)*1.5;
        p.yaw=m.yaw;p.sp=m.sp;
        return;
      }
      if(!p.schedule){
        const list=p.loop?[...p.path,p.path[0]]:[...p.path,...p.path.slice(0,-1).reverse()];
        let end=0;
        const legs=[];
        for(let i=1;i<list.length;i++){
          const a=list[i-1],b=list[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
          if(!d)continue;
          const start=end,duration=d/(p.v||1);
          end+=duration+(!p.loop&&(i===p.path.length-1||i===list.length-1)?2.2:.25);
          legs.push({a,b,start,duration,end,yaw:Math.atan2(dx,dz)});
        }
        p.schedule={legs,end};
      }
      const {legs,end}=p.schedule;
      if(!end)return;
      const at=(time+p.rhythm)%end;
      const leg=legs.find(q=>at<q.end)||legs[0],k=clamp((at-leg.start)/leg.duration);
      p.x=lerp(leg.a[0],leg.b[0],k);p.z=lerp(leg.a[1],leg.b[1],k);
      const next=legs[(legs.indexOf(leg)+1)%legs.length];
      const turn=sm(clamp((at-leg.start-leg.duration)/(leg.end-leg.start-leg.duration)));
      p.yaw=leg.yaw+adiff(next.yaw,leg.yaw)*turn;
      p.sp=k<1?(p.v||1):0;
    }
    function folk(dt) {
      const t = sharedNow ? sharedNow()/1000 : U.time.value;
      for (const p of GENTE) {
        const on = WA[p.w] === area && (!p.en || p.en === brv.en);
        p.g.visible = on;
        if (!on) continue;
        const d = Math.hypot(pl.x - p.x, pl.z - p.z);
        p.g.visible = (d < (area === 'feria' ? 44 : 60) && !(area === 'feria' && fer.g && fer.g.pl)) || !!p.sea;
        // En el encuadre del reto, despejar la fila dorada sin cambiar la ruta del capitán.
        if (p === CAPI && task?.echo && !p.sea) p.g.visible = false;
        if (p.sea) {
          const u = p.g.userData;
          p.g.position.set(p.x, p.sea, p.z);
          p.g.rotation.y = p.yaw;
          u.l1.rotation.x = u.l2.rotation.x = 0;
          u.a1.rotation.set(-0.42, 0, 0.2);
          p.cn.rotation.set(0.42, 0, -0.2);
          u.a2.rotation.set(p.talk ? -1.1 + Math.sin(t * 5) * 0.25 : -0.1, 0, -0.2);
          u.to.rotation.x = 0.1;
          u.hd.rotation.y = Math.sin(t * 0.9) * 0.25;
          express(u.expression, t, p.talk ? 0.5 + 0.46 * Math.sin(t * 14) : 0, 0.55);
          continue;
        }
        const near = d < 2.5 && !G && !boatOn;
        let tv = 0,
          ty = p.yaw;
        if (p === sayP && d > 4.5 && sayT > 0) {
          sayT = 0;
          $('say').hidden = true;
        }
        const routed=sharedNow&&!p.ctl&&!p.host&&!p.sea&&(p.path?.length>1||p.follow)&&pir.du?.p!==p;
        if(routed){
          routeAt(p,t);
          tv=p.sp;ty=p.yaw;
        }else if (p.ctl) {
          const dx = p.ctl.x - p.x,
            dz = p.ctl.z - p.z,
            l = Math.hypot(dx, dz);
          if (l > 0.4 && d > 1.5) {
            ty = Math.atan2(dx, dz);
            tv = Math.min(p.ctl.v, l * 2);
          } else ty = Math.atan2(pl.x - p.x, pl.z - p.z);
        } else if (p.host || (p.path && p.path.length < 2)) {
          if (d < 7) ty = Math.atan2(pl.x - p.x, pl.z - p.z);
        } else if (near && !p.follow) ty = Math.atan2(pl.x - p.x, pl.z - p.z);
        else {
          let q;
          if (p.follow) {
            const m = GENTE[1];
            q = [m.x - Math.sin(m.yaw) * 1.5, m.z - Math.cos(m.yaw) * 1.5];
          } else q = p.path[p.i];
          const dx = q[0] - p.x,
            dz = q[1] - p.z,
            l = Math.hypot(dx, dz);
          if (p.wait > 0) p.wait -= dt;
          else if (l < 0.35) {
            if (!p.follow) {
              if (p.loop) p.i = (p.i + 1) % p.path.length;
              else {
                if (p.i + p.d >= p.path.length || p.i + p.d < 0) {
                  p.d *= -1;
                  p.wait = p.k ? 2.5 : isNight() ? 4.5 : 1.8 + p.rhythm * 0.13;
                }
                p.i += p.d;
              }
            }
          } else {
            ty = Math.atan2(dx, dz);
            const pace = p.k ? 1 : 1 + U.rain.value * 0.14 - (isNight() ? 0.15 : 0);
            tv = p.follow ? Math.min(p.v, l * 2.2) : p.v * pace;
          }
        }
        p.sp += (tv - p.sp) * (1 - Math.exp(-dt * 7));
        p.yaw += adiff(ty, p.yaw) * (1 - Math.exp(-dt * 6));
        if(!routed){
          p.x += Math.sin(p.yaw) * p.sp * dt;
          p.z += Math.cos(p.yaw) * p.sp * dt;
        }
        if (routed && !p.ctl) {
          const pace = p.v || 1;
          p.ph = ((t + p.rhythm) * (p.k ? 5 + pace * 4 : 3 + pace * 2.1)) % TAU;
        } else p.ph += dt * (p.k ? 5 + p.sp * 4 : 3 + p.sp * 2.1) * (p.sp > 0.08 ? 1 : 0);
        p.g.position.set(p.x, ground(p.x, p.z), p.z);
        p.g.rotation.y = p.yaw;
        const u = p.g.userData,
          k = clamp(p.sp / 1.1) * 0.55,
          s = Math.sin(p.ph);
        if (u.to) {
          const c = Math.cos(p.ph),
            kk = clamp(p.sp / 1.1);
          u.l1.userData.j.value = 0.06 + Math.max(0, -c) * kk * (0.6 + 0.2 * p.sp);
          u.l2.userData.j.value = 0.06 + Math.max(0, c) * kk * (0.6 + 0.2 * p.sp);
          u.a1.userData.j.value = p.cane ? 0 : -(0.15 + kk * 0.4);
          u.l1.rotation.x = s * k;
          u.l2.rotation.x = -s * k;
          u.a1.rotation.set(-s * k * 0.9, 0, 0.14);
          u.to.position.y = 0.44 + Math.abs(Math.cos(p.ph)) * 0.05 * k + Math.sin(t * 2 + p.x) * 0.006;
          neighborPose(p, d, near, dt, s * kk, kk, t);
          if (p.cane) {
            const w = -0.38 - Math.max(0, s) * k * 1.1;
            u.a1.rotation.set(w, 0, 0.2);
            p.cn.rotation.set(-w + Math.max(0, s) * k * 0.5, 0, -0.2);
            u.to.rotation.set(0.13, 0, s * k * 0.13);
          }
        } else if (u.w) {
          p.g.rotation.z = s * k * 0.3;
          u.w[0].rotation.z = -0.15 - Math.abs(s) * k * 0.6;
          u.w[1].rotation.z = 0.15 + Math.abs(s) * k * 0.6;
        } else {
          u.legs.forEach((l, i) => (l.rotation.x = Math.sin(p.ph + (i % 3 ? Math.PI : 0)) * k));
          u.tail.rotation.set(-0.6, 0, Math.sin(t * (p.k === 'gato' ? 2 : near ? 15 : 8)) * 0.5);
          u.h.rotation.x = near ? -0.25 : 0;
        }
      }
      if (heart > 0) {
        heart -= dt;
        hrt.visible = true;
        hrt.position.y += dt * 0.7;
        hrt.rotation.y = Math.sin(t * 4) * 0.5;
        hrt.scale.setScalar(Math.min(1, heart * 2));
      } else hrt.visible = false;
    }
    /* Tesoros: tres por nivel */
    const spot = (x, z) => {
      for (let r = 0; r < 9; r += 0.5)
        for (let a = 0; a < TAU; a += 0.5) {
          const u = x + Math.cos(a) * r,
            v = z + Math.sin(a) * r;
          if ((onDeck(u, v) || (canStand(u, v) && height(u, v) > (u < -1500 ? -9 : -0.01))) && !blocked(u, v))
            return [u, v];
        }
      return [x, z];
    };
    const TES = [];
    function treasures() {
      const la = Math.PI / 2 + 0.42,
        L = (a, d) => {
          const q = shoreR(a) + d;
          return [Math.cos(a) * q, Math.sin(a) * q];
        };
      const D = [
        [
          'brujula',
          0,
          'Brújula vieja',
          'Detrás del faro del puerto.',
          L(la + 0.03, 11.5),
          [
            P(cyl(0.2, 0.2, 0.07, 18), '#d9a441', 0, 0.07, 0),
            P(cyl(0.16, 0.16, 0.075, 18), '#fff6dc', 0, 0.075, 0),
            P(box(0.03, 0.02, 0.24), '#e2473a', 0, 0.12, 0, 0, 0.6),
            P(new T.TorusGeometry(0.06, 0.02, 6, 10), '#d9a441', 0, 0.07, -0.25, Math.PI / 2),
          ],
        ],
        [
          'corona',
          0,
          'Corona de flores',
          'Bajo el árbol rosado. Hay que ir en bote.',
          [ISL[0].x + 3, ISL[0].z - 3.4],
          [
            P(new T.TorusGeometry(0.2, 0.035, 6, 18), '#4fa65a', 0, 0.07, 0, Math.PI / 2),
            ...Array.from({ length: 8 }, (_, i) =>
              P(
                ball(0.065, 8),
                ['#ff7a6b', '#ffd84d', '#ffffff', '#b78cf2'][i % 4],
                Math.cos(i * 0.785) * 0.2,
                0.11,
                Math.sin(i * 0.785) * 0.2,
              ),
            ),
          ],
        ],
        [
          'botella',
          0,
          'Botella con mensaje',
          'En la orilla opuesta al puerto, pasando la isla grande.',
          L(-2.35, 3.2),
          [
            P(cyl(0.1, 0.1, 0.34, 12), '#57b98a', 0, 0.12, 0, 0, 0.4, Math.PI / 2 - 0.15),
            P(cyl(0.045, 0.08, 0.12, 10), '#57b98a', 0.21, 0.155, -0.09, 0, 0.4, -Math.PI / 2 - 0.15),
            P(cyl(0.045, 0.045, 0.07, 8), '#b9793f', 0.29, 0.17, -0.125, 0, 0.4, Math.PI / 2),
            P(cyl(0.05, 0.05, 0.2, 8), '#fff6dc', 0, 0.13, 0, 0, 0.4, Math.PI / 2 - 0.15),
          ],
        ],
        [
          'campana',
          1,
          'Campana del barco',
          'Cerca del barco atrapado, del lado que no mira a la cabaña.',
          [SHIP.x + 7, SHIP.z - 9],
          [
            P(
              lathe([
                [0.21, 0],
                [0.18, 0.06],
                [0.13, 0.2],
                [0.08, 0.28],
                [0, 0.3],
              ]),
              '#f0b93a',
              0,
              0.02,
              0,
              0,
              0,
              0.3,
            ),
            P(ball(0.05, 8), '#8b5c3a', 0.05, 0.02, 0),
            P(new T.TorusGeometry(0.05, 0.02, 6, 10), '#8b5c3a', -0.09, 0.32, 0),
          ],
        ],
        [
          'prisma',
          1,
          'Prisma azul',
          'Entre los cristales más altos, en la orilla del fondo.',
          ip(-1.7, -0.2),
          [
            P(new T.OctahedronGeometry(0.17), '#4f8dff', 0, 0.22, 0, 0, 0.4, 0, 0.8, 1.4, 0.8),
            P(new T.OctahedronGeometry(0.08), '#bfe4ff', 0.17, 0.1, 0.05),
          ],
        ],
        [
          'guante',
          1,
          'Guante de Bruno',
          'En el bosque, detrás de la cabaña.',
          ip(2.58, 19),
          [
            P(ball(0.13, 10), '#e2473a', 0, 0.1, 0, 0, 0, 0, 1, 0.5, 1.25),
            ...[-0.08, -0.027, 0.027, 0.08].map((x) =>
              P(cyl(0.028, 0.03, 0.16, 7), '#e2473a', x, 0.1, 0.2, Math.PI / 2),
            ),
            P(cyl(0.03, 0.03, 0.12, 7), '#e2473a', 0.15, 0.1, 0.04, Math.PI / 2, 0, -0.8),
            P(cyl(0.11, 0.11, 0.07, 12), '#fff6dc', 0, 0.1, -0.15, Math.PI / 2),
          ],
        ],
        [
          'concha',
          2,
          'Concha dorada',
          'En la playa del fondo, solo con marea baja.',
          [PX - 54, -6.2 - coast(-54)],
          [
            P(ball(0.2, 12), '#ffd166', 0, 0.07, 0, 0.25, 0, 0, 1.1, 0.4, 1),
            ...[-0.5, -0.25, 0, 0.25, 0.5].map((a) =>
              P(cyl(0.012, 0.022, 0.3, 5), '#e8973a', Math.sin(a) * 0.1, 0.13, 0.02, Math.PI / 2 - 0.25, 0, -a),
            ),
          ],
        ],
        [
          'ancla',
          2,
          'Ancla pequeña',
          'Entre los contenedores del muelle.',
          [PX + 37.9, 28.4],
          [
            P(cyl(0.03, 0.03, 0.4, 8), '#5d7a8c', 0, 0.09, 0, Math.PI / 2),
            P(box(0.24, 0.045, 0.045), '#5d7a8c', 0, 0.09, -0.13),
            P(new T.TorusGeometry(0.17, 0.032, 6, 12, Math.PI), '#5d7a8c', 0, 0.09, 0.06, Math.PI / 2),
            P(new T.TorusGeometry(0.05, 0.018, 6, 10), '#ffd166', 0, 0.09, -0.24, Math.PI / 2),
          ],
        ],
        [
          'reloj',
          2,
          'Reloj del capitán',
          'En la punta del muelle, donde nadie mira.',
          [PX + 9.5, -40.9],
          [
            P(cyl(0.15, 0.15, 0.06, 18), '#dfe8ec', 0, 0.06, 0),
            P(cyl(0.12, 0.12, 0.065, 18), '#fffdf6', 0, 0.063, 0),
            P(box(0.018, 0.02, 0.1), '#17262c', 0, 0.1, -0.03),
            P(box(0.07, 0.02, 0.018), '#17262c', 0.03, 0.1, 0),
            P(new T.TorusGeometry(0.04, 0.015, 6, 10), '#ffd166', 0, 0.06, -0.19, Math.PI / 2),
          ],
        ],
      ];
      for (const [id, w, n, c, p, m] of D) {
        const q = spot(p[0], p[1]),
          g = mk(m, OUT),
          st = new T.Mesh(new T.OctahedronGeometry(0.07), new T.MeshBasicMaterial({ color: 0xfffbe0 }));
        st.scale.set(0.5, 1.6, 0.5);
        g.add(st);
        g.position.set(q[0], 0, q[1]);
        g.rotation.y = q[0];
        g.visible = false;
        scene.add(g);
        TES.push({ id, w, n, c, x: q[0], z: q[1], g, st });
      }
    }
    function treasStep() {
      const t = U.time.value;
      for (const q of TES) {
        const y = ground(q.x, q.z);
        q.on = WA[q.w] === area && !S.tes[q.id] && y > (q.w === 1 ? -0.1 : 0.04);
        q.g.visible = q.on;
        if (!q.on) continue;
        q.g.position.y = y + 0.06;
        const k = (t * 0.45 + q.x * 0.1) % 1;
        q.st.visible = k < 0.32;
        q.st.position.y = 0.35 + k * 0.9;
        q.st.rotation.y = t * 5;
      }
    }
    function take(q) {
      S.tes[q.id] = 1;
      const L = TES.filter((o) => o.w === q.w && S.tes[o.id]).length,
        all = Object.keys(S.tes).length;
      let c = 50;
      if (L === 3) c += 250;
      S.coins += c;
      splashDust(q.x, ground(q.x, q.z), q.z);
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, 0.1, 'triangle'));
      goal();
      save();
      say(
        'Tesoro',
        `${q.n}. Tesoros aquí: ${L} de 3. +${c} monedas${L === 3 ? ' por completar el nivel' : ''}${all > 8 ? '. ¡Tienes los nueve! La Corona del buscador ya se vende en las tiendas' : ''}.`,
        8,
      );
    }
    function splashDust(x, y, z) {
      for (let i = 0; i < 12; i++) {
        const m = drops[di++ % 44],
          a = Math.random() * TAU;
        m.position.set(x, Math.max(y, 0.05) + 0.15, z);
        m.userData = { v: V(Math.cos(a) * 1.2, 2 + Math.random() * 1.5, Math.sin(a) * 1.2) };
        m.visible = true;
      }
    }
    /* Minijuegos */
    const MINI = {
      regata: {
        w: 0,
        n: 'Regata de boyas',
        d: 'Rema por todas las boyas en orden, lo más rápido que puedas. Con los remos ligeros la vara sube.',
      },
      patinaje: {
        w: 1,
        n: 'Carrera sobre hielo',
        d: 'Cruza los aros en orden, patinando. Gira con tiempo y no choques.',
      },
      cangrejos: {
        w: 2,
        n: 'Atrapa cangrejos',
        d: 'Tienes 40 segundos. Corre hacia ellos para atraparlos antes de que se escapen.',
      },
    };
    const COURSE = {
      regata: [
        [16, 40],
        [30, 20],
        [48, 2],
        [52, -13],
        [22, -19],
        [13, -44],
        [-1, -60],
        [-3, -34],
        [0, -8],
        [-18, 13],
        [-6, 36],
      ],
      patinaje: [
        [6, 34],
        [22, 28],
        [30, 10],
        [16, 2],
        [28, -14],
        [12, -24],
        [4, -10],
        [-6, 4],
        [-20, 16],
        [-6, 30],
        [2, 42],
      ].map((p) => [IX + p[0], p[1]]),
    };
    let G = null;
    const gateM = [0, 1].map((i) => {
        const m = new T.Mesh(
          new T.TorusGeometry(1.7, 0.16, 8, 30),
          new T.MeshBasicMaterial({ color: i ? 0xfff6dc : 0xff6a4d, transparent: true, opacity: i ? 0.45 : 1 }),
        );
        m.visible = false;
        scene.add(m);
        return m;
      }),
      gArrow = mk(
        [
          P(cone(0.42, 0.62, 4), '#ff6a4d', 0, 0, 0.36, Math.PI / 2, Math.PI / 4, 0, 1, 1, 1),
          P(box(0.26, 0.5, 0.55), '#ff6a4d', 0, 0, -0.18),
        ],
        OUT,
      );
    gArrow.scale.set(0.58, 0.09, 0.58);
    gArrow.visible = false;
    scene.add(gArrow);
    const crabM = mk(
        [
          P(ball(0.17, 12), '#ff5a3d', 0, 0.15, 0, 0, 0, 0, 1.25, 0.65, 0.9),
          ...[-1, 1].flatMap((q) => [
            P(ball(0.075, 8), '#ff7a52', q * 0.27, 0.2, 0.13, 0, 0, 0, 1.2, 0.9, 1),
            P(cone(0.045, 0.12, 6), '#ff7a52', q * 0.29, 0.29, 0.15),
            P(cyl(0.018, 0.018, 0.12, 5), '#ff5a3d', q * 0.07, 0.27, 0.1),
            P(ball(0.038, 7), '#ffffff', q * 0.07, 0.34, 0.1),
            P(ball(0.018, 5), '#17262c', q * 0.07, 0.345, 0.135),
            ...[0, 1, 2].map((i) =>
              P(cyl(0.018, 0.014, 0.2, 5), '#d9432b', q * 0.24, 0.09, -0.1 + i * 0.08, 0, 0, q * 0.9),
            ),
          ]),
        ],
        OUT,
      ),
      crabs = Array.from({ length: 7 }, () => {
        const m = crabM.clone();
        m.visible = false;
        scene.add(m);
        return m;
      });
    const crabHome = (m) => {
      for (let i = 0; i < 60; i++) {
        const u = -56 + Math.random() * 38,
          z = 1 + Math.random() * 21,
          x = PX + u;
        if (height(x, z) > 0.35 && canStand(x, z) && !blocked(x, z) && Math.hypot(x - pl.x, z - pl.z) > 5) {
          m.position.set(x, 0, z);
          break;
        }
      }
      m.userData = { a: Math.random() * TAU, t: 0 };
    };
    const gLen = (k) => {
        const c = COURSE[k];
        let l = 0;
        for (let i = 1; i < c.length; i++) l += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
        return l;
      },
      gGoal = (k) =>
        k === 'cangrejos'
          ? [8, 13, 18]
          : (k === 'regata'
              ? [2.1, 1.6, 1.32].map((f) => (gLen(k) / (S.oars ? 8.5 : 5.4)) * f)
              : [1.75, 1.35, 1.08].map((f) => (gLen(k) / 8.3) * f)
            ).map(Math.round);
    const gtx = (k, v) =>
      k === 'cangrejos' ? v + ' cangrejos' : v.toFixed(k && v % 1 ? 1 : 0).replace('.', ',') + ' s';
    function miniMenu(p) {
      const k = p.host,
        M = MINI[k],
        g = gGoal(k),
        b = S.mini[k];
      open(
        hd2(M.n) +
          `<p>${p.n}: “${M.d}”</p><div class="row"><b>Oro</b><span>${gtx(k, g[2])}</span></div><div class="row"><b>Plata</b><span>${gtx(k, g[1])}</span></div><div class="row"><b>Bronce</b><span>${gtx(k, g[0])}</span></div><p>${b ? `Tu mejor marca: ${gtx(k, b.best)}, ${b.lv ? 'medalla de ' + MEDAL[b.lv].toLowerCase() : 'sin medalla'}.` : 'La primera vez que ganas cada medalla hay premio extra.'}</p><button class="big" data-g="${k}">Jugar</button>`,
      );
    }
    function startG(k, race=null) {
      $('say').hidden = true;
      fade(() => {
        if (race && !friends.activeRace(race.key)) return;
        G = { k, race, t: -3, i: 0, n: 0, c: COURSE[k], bk: { x: pl.x, z: pl.z, b: { x: bt0.x, z: bt0.z, yaw: bt0.yaw } } };
        pl.v = 0;
        if (k === 'regata') {
          boatOn = true;
          Object.assign(bt0, { x: 8, z: 38, yaw: Math.atan2(8, 2), v: 0 });
          pl.x = bt0.x;
          pl.z = bt0.z;
          pl.yaw = bt0.yaw;
        } else if (k === 'patinaje') {
          pl.x = IX + 1;
          pl.z = 43;
          pl.yaw = Math.atan2(5, -9);
        } else {
          pl.x = PX - 28;
          pl.z = 10;
          pl.yaw = -Math.PI / 2;
          crabs.forEach((m) => {
            crabHome(m);
            m.visible = true;
          });
        }
        cy = pl.yaw + Math.PI;
        cp = 0.3;
        dragT = 0;
        snap();
      });
    }
    function endG(q) {
      if (G.race) friends.raceEnd(G.race.key,q);
      const k = G.k,
        b = G.bk,
        v = k === 'cangrejos' ? G.n : G.t,
        g = gGoal(k),
        n = q ? 0 : k === 'cangrejos' ? g.filter((x) => v >= x).length : g.filter((x) => v <= x).length;
      G = null;
      crabs.forEach((m) => (m.visible = false));
      gateM.forEach((m) => (m.visible = false));
      gArrow.visible = false;
      $('game').hidden = true;
      $('menu').hidden = $('goal').hidden = false;
      const back = () => {
        boatOn = false;
        Object.assign(bt0, b.b, { v: 0 });
        pl.x = b.x;
        pl.z = b.z;
        pl.v = 0;
        snap();
      };
      if (q) return fade(back);
      const o = S.mini[k] || { best: null, lv: 0 },
        rec = o.best === null || (k === 'cangrejos' ? v > o.best : v < o.best);
      let c = [5, 20, 35, 60][n];
      for (let i = o.lv + 1; i <= n; i++) c += [0, 40, 60, 100][i];
      S.mini[k] = { best: rec ? v : o.best, lv: Math.max(o.lv, n) };
      S.coins += c;
      goal();
      save();
      (n ? [523, 659, 784, 1047] : [392, 330]).forEach((f, i) => tone(f, i * 0.12, 0.5, 0.1, 'triangle'));
      fade(() => {
        back();
        open(
          hd2(n ? 'Medalla de ' + MEDAL[n].toLowerCase() : 'Buen intento') +
            `<p>${MINI[k].n}: ${gtx(k, v)}${rec && o.best !== null ? ', tu nueva mejor marca' : ''}. Ganas ${c} monedas.</p>${n < 3 ? `<p>Para ${MEDAL[n + 1].toLowerCase()}: ${gtx(k, g[n])}.</p>` : ''}<button class="big" data-g="${k}">Jugar otra vez</button>`,
        );
      });
    }
    function gameStep(dt) {
      const t = U.time.value;
      if (!G) return;
      if (busy || panelOn) return;
      const o = G.t;
      G.t = G.race ? (G.race.now()-G.race.start)/1000 : G.t+dt;
      if (o < 0) {
        if (Math.ceil(o) !== Math.ceil(G.t)) tone(G.t >= 0 ? 880 : 440, 0, 0.2, 0.12, 'square');
      }
      const k = G.k,
        run = G.t >= 0;
      $('game').hidden = false;
      $('menu').hidden = $('goal').hidden = true;
      $('game').innerHTML =
        `<b>${run ? (k === 'cangrejos' ? Math.max(0, 40 - G.t) : G.t).toFixed(1).replace('.', ',') : Math.ceil(-G.t)}</b><span>${k === 'cangrejos' ? G.n + ' cangrejos' : (k === 'regata' ? 'Boya ' : 'Aro ') + Math.min(G.i + 1, G.c.length) + ' de ' + G.c.length}</span>`;
      if (k === 'cangrejos') {
        for (const m of crabs) {
          const u = m.userData,
            dx = m.position.x - pl.x,
            dz = m.position.z - pl.z,
            d = Math.hypot(dx, dz);
          u.t -= dt;
          if (u.t < 0) {
            u.t = 0.5 + Math.random();
            u.a = d < 6 ? Math.atan2(dx, dz) + (Math.random() - 0.5) * 1.7 : Math.random() * TAU;
          }
          const v = run ? (d < 6 ? 3.1 : 1) : 0,
            nx = m.position.x + Math.sin(u.a) * v * dt,
            nz = m.position.z + Math.cos(u.a) * v * dt,
            q = nx - PX;
          if (q > -60 && q < -16 && nz < 24 && height(nx, nz) > 0.12 && !blocked(nx, nz)) {
            m.position.x = nx;
            m.position.z = nz;
          } else {
            u.a += 2;
            u.t = 0.4;
          }
          m.position.y = height(m.position.x, m.position.z) + Math.abs(Math.sin(t * 14 + u.a)) * 0.03;
          m.rotation.y = u.a + Math.PI / 2;
          if (run && d < 1.05) {
            G.n++;
            tone(700 + G.n * 30, 0, 0.12, 0.12, 'square');
            splashDust(m.position.x, m.position.y, m.position.z);
            crabHome(m);
          }
        }
        if (G.t >= 40) endG();
        return;
      }
      const p = boatOn ? bt0 : pl,
        q = G.c[G.i],
        n = G.c[G.i + 1],
        R = k === 'regata' ? 1.6 : 1,
        y = k === 'regata' ? 1.2 : 1.5;
      [q, n].forEach((c, i) => {
        const m = gateM[i];
        m.visible = !!c;
        if (!c) return;
        const a = i ? q : G.i ? G.c[G.i - 1] : [p.x, p.z];
        m.position.set(c[0], y + Math.sin(t * 2) * 0.08, c[1]);
        m.rotation.set(0, Math.atan2(c[0] - a[0], c[1] - a[1]), 0);
        m.scale.setScalar(R);
      });
      gArrow.visible = true;
      gArrow.position.set(p.x, (boatOn ? 2.75 : 2.4) + Math.sin(t * 4) * 0.05, p.z);
      gArrow.rotation.set(-0.85, Math.atan2(q[0] - p.x, q[1] - p.z), 0, 'YXZ');
      if (run && Math.hypot(q[0] - p.x, q[1] - p.z) < (k === 'regata' ? 3.6 : 2.3)) {
        G.i++;
        tone(600 + G.i * 45, 0, 0.18, 0.12, 'triangle');
        if (k === 'regata') ring(q[0], q[1], 3, 1.2);
        if (G.i >= G.c.length) endG();
      }
    }
    /* Mascotas */
    function parrotMesh(q) {
      const g = new T.Group(),
        u = g.userData,
        b = new T.Group(),
        H = new T.Group();
      b.add(
        mk(
          [
            P(ball(0.12, 14), q.c, 0, 0, 0, 0.35, 0, 0, 0.9, 1.45, 0.95),
            P(ball(0.095, 12), q.p, 0, 0.01, 0.045, 0.35, 0, 0, 0.9, 1.35, 0.8),
            P(box(0.07, 0.02, 0.3), '#2f8f3c', 0, -0.19, -0.17, 0.75),
            P(box(0.045, 0.022, 0.24), q.col, 0, -0.17, -0.15, 0.75),
            P(cyl(0.013, 0.013, 0.08, 5), q.l, 0.04, -0.19, 0.03),
            P(cyl(0.013, 0.013, 0.08, 5), q.l, -0.04, -0.19, 0.03),
            P(ball(0.026, 6), q.l, 0.04, -0.225, 0.045, 0, 0, 0, 1, 0.5, 1.6),
            P(ball(0.026, 6), q.l, -0.04, -0.225, 0.045, 0, 0, 0, 1, 0.5, 1.6),
          ],
          outMat(0.012),
        ),
      );
      H.add(
        mk(
          [
            P(ball(0.095, 14), q.c),
            P(ball(0.07, 12), q.o, 0, 0.045, 0.035, 0, 0, 0, 1, 0.75, 0.85),
            P(ball(0.045, 10), '#f3e6c8', 0, -0.005, 0.09, 0.3, 0, 0, 0.75, 1, 1),
            P(cone(0.026, 0.08, 7), '#4a4038', 0, -0.045, 0.12, Math.PI - 0.35),
          ],
          outMat(0.012),
        ),
        mk([
          P(ball(0.026, 8), '#ffffff', -0.07, 0.02, 0.045, 0, 0, 0, 0.6, 1, 1),
          P(ball(0.026, 8), '#ffffff', 0.07, 0.02, 0.045, 0, 0, 0, 0.6, 1, 1),
          P(ball(0.014, 7), '#17181d', -0.083, 0.02, 0.052),
          P(ball(0.014, 7), '#17181d', 0.083, 0.02, 0.052),
        ]),
      );
      H.position.set(0, 0.2, 0.07);
      b.add(H);
      u.w = [-1, 1].map((k) => {
        const w = new T.Group();
        w.add(
          mk(
            [
              P(ball(0.1, 10), q.c, k * 0.13, 0, 0, 0, 0, 0, 1.5, 0.16, 0.95),
              P(ball(0.085, 10), q.col, k * 0.2, -0.004, -0.03, 0, 0, 0, 1, 0.17, 0.95),
              P(ball(0.085, 10), '#2f7fd0', k * 0.29, -0.006, -0.045, 0, 0, 0, 1.25, 0.15, 0.8),
            ],
            outMat(0.01),
          ),
        );
        w.position.set(k * 0.09, 0.07, -0.01);
        b.add(w);
        return w;
      });
      g.add(b);
      Object.assign(u, { b, h: H, bird: 1 });
      g.scale.setScalar(1.25);
      return g;
    }
    function petMesh(id) {
      if (PETS[id].k === 'loro') return parrotMesh(PETS[id]);
      const q = PETS[id],
        g = new T.Group(),
        u = g.userData,
        cat = q.k === 'gata',
        pug = q.k === 'pug',
        sn = q.k === 'schnauzer',
        be = q.k === 'beagle',
        me = q.k === 'mestiza',
        pk = q.k === 'pekines',
        bd = new T.Group(),
        H = new T.Group(),
        ll = pk ? 0.14 : pug ? 0.2 : cat ? 0.25 : me ? 0.31 : 0.27,
        by = ll + 0.1;
      u.legs = [];
      const B = pk
        ? [
            P(ball(0.2, 14), q.c, 0, 0.01, 0, 0, 0, 0, 1.05, 0.92, 1.5),
            P(ball(0.2, 12), q.l, 0, -0.075, -0.02, 0, 0, 0, 1.16, 0.62, 1.5),
            P(ball(0.2, 14), q.p, 0, 0.02, 0.2, 0, 0, 0, 1.2, 1.12, 0.75),
            P(ball(0.17, 12), q.l, 0, 0.05, 0.12, 0, 0, 0, 1.22, 1.15, 0.8),
          ]
        : [
            P(ball(0.2, 14), q.c, 0, 0, 0, 0, 0, 0, pug ? 1.02 : 0.84, pug ? 0.95 : 0.84, pug ? 1.35 : me ? 1.75 : 1.6),
            P(ball(0.165, 12), q.p, 0, -0.03, pug ? 0.15 : 0.2, 0, 0, 0, 0.92, 0.98, 0.85),
            P(new T.TorusGeometry(0.125, 0.027, 7, 14), q.col, 0, 0.09, pug ? 0.23 : 0.28, 1.05),
            P(ball(0.032, 8), '#ffd166', 0, -0.02, pug ? 0.33 : 0.385),
          ];
      if (be)
        B.push(
          P(ball(0.205, 14), q.o, 0, 0.035, -0.04, 0, 0, 0, 0.83, 0.84, 1.2),
          P(ball(0.17, 10), q.p, 0, -0.07, 0, 0, 0, 0, 0.95, 0.8, 1.5),
        );
      if (sn) B.push(P(ball(0.17, 10), q.l, 0, -0.07, 0.02, 0, 0, 0, 1.05, 0.7, 1.6));
      if (q.tab) {
        for (let i = 0; i < 6; i++) {
          const z = -0.25 + i * 0.088,
            k = Math.sqrt(Math.max(0.1, 1 - (z / 0.33) ** 2));
          B.push(
            P(new T.TorusGeometry(0.17 * k, 0.0125, 5, 16, Math.PI * 1.25), q.o, 0, 0.004, z, 0, 0, -Math.PI * 0.125),
          );
        }
        B.push(P(box(0.03, 0.02, 0.44), q.o, 0, 0.165, -0.02));
      }
      if (cat && !q.tab)
        B.push(
          P(ball(0.1, 9), q.o, 0.1, 0.09, -0.1, 0, 0, 0, 0.7, 0.8, 1.3),
          P(ball(0.09, 9), q.o, -0.11, 0.06, 0.08, 0, 0, 0, 0.6, 0.9, 1.1),
          P(ball(0.07, 9), q.o, -0.05, 0.13, -0.2, 0, 0, 0, 1, 0.6, 1),
        );
      if (pug) B.push(P(ball(0.17, 10), q.p, 0, -0.07, 0.02, 0, 0, 0, 1.05, 0.8, 1.25));
      bd.add(mk(B, OUT));
      const h = [],
        f = [],
        eyes = [],
        ey = (x, y, z, k = 1) =>
          eyes.push(
            P(ball(0.031 * k, 8), '#1a1a1f', x, y, z),
            P(ball(0.011 * k, 5), '#ffffff', x + 0.01, y + 0.013, z + 0.025 * k),
          );
      if (cat) {
        h.push(
          P(ball(0.17, 14), q.c, 0, 0, 0, 0, 0, 0, 1.08, 0.94, 0.95),
          P(ball(0.085, 10), q.p, 0, -0.05, 0.115, 0, 0, 0, 1.15, 0.75, 0.8),
          ...(q.tab ? [] : [P(ball(0.1, 10), q.o, -0.09, 0.07, 0.03, 0, 0, 0, 0.8, 0.8, 0.95)]),
          P(cone(0.065, 0.15, 4), q.c, 0.1, 0.17, 0, 0, 0.78, -0.15),
          P(cone(0.065, 0.15, 4), q.tab ? q.c : q.o, -0.1, 0.17, 0, 0, 0.78, 0.15),
        );
        if (q.tab) {
          for (const k of [-0.05, -0.017, 0.017, 0.05])
            h.push(P(box(0.013, 0.075, 0.02), q.o, k, 0.105, 0.125, -0.55, 0, k * 2));
          for (const k of [-1, 1])
            h.push(
              P(box(0.075, 0.011, 0.02), q.o, k * 0.15, 0.005, 0.09, 0, k * 0.9, k * 0.25),
              P(box(0.07, 0.011, 0.02), q.o, k * 0.155, -0.035, 0.075, 0, k * 0.95, k * -0.1),
              P(cone(0.036, 0.09, 4), '#e8b3a2', k * 0.1, 0.165, 0.022, 0, 0.78, k * -0.15),
            );
        }
        for (const k of [-1, 1]) {
          eyes.push(
            P(ball(0.034, 8), '#7bd36b', k * 0.07, 0.02, 0.142, 0, 0, 0, 1, 1, 0.5),
            P(ball(0.017, 7), '#1a1a1f', k * 0.07, 0.02, 0.16, 0, 0, 0, 0.6, 1.3, 0.6),
            P(ball(0.007, 5), '#fffef5', k * 0.07 - 0.004, 0.03, 0.17),
          );
          for (const y of [-0.045, -0.065])
            f.push(P(box(0.13, 0.006, 0.006), '#fff6ee', k * 0.13, y, 0.15, 0, 0, k * (y + 0.055) * 9));
        }
        f.push(P(ball(0.018, 6), '#f08c8c', 0, -0.03, 0.185));
      } else if (pug) {
        h.push(
          P(ball(0.185, 14), q.c, 0, 0, 0, 0, 0, 0, 1.08, 0.98, 0.92),
          P(ball(0.105, 12), q.o, 0, -0.05, 0.12, 0, 0, 0, 1.2, 0.9, 0.75),
          P(ball(0.03, 7), q.o, 0, 0.085, 0.155, 0, 0, 0, 2, 0.45, 0.6),
        );
        for (const k of [-1, 1]) h.push(P(ball(0.07, 9), q.o, k * 0.155, 0.09, 0.02, 0.3, 0, k * -0.5, 0.55, 1.1, 0.9));
        f.push(
          P(ball(0.028, 7), '#101014', 0, -0.02, 0.205, 0, 0, 0, 1.3, 0.8, 0.7),
          P(ball(0.03, 7), '#f08c9c', 0, -0.115, 0.18, 0.3, 0, 0, 0.8, 0.35, 1),
        );
        ey(-0.085, 0.02, 0.155, 1.3);
        ey(0.085, 0.02, 0.155, 1.3);
      } else if (pk) {
        h.push(
          P(ball(0.165, 14), q.c, 0, 0.01, 0, 0, 0, 0, 1.12, 0.95, 0.95),
          P(ball(0.085, 12), '#4a2c22', 0, -0.04, 0.115, 0, 0, 0, 1.25, 0.85, 0.65),
          P(ball(0.05, 8), q.p, -0.055, -0.085, 0.13),
          P(ball(0.05, 8), q.p, 0.055, -0.085, 0.13),
        );
        for (const k of [-1, 1])
          h.push(
            P(ball(0.085, 10), q.o, k * 0.175, -0.045, -0.01, 0, 0, k * 0.18, 0.55, 1.75, 0.95),
            P(cone(0.045, 0.09, 8), q.col, k * 0.045, 0.185, 0.03, 0, 0, k * 1.35),
          );
        h.push(P(ball(0.022, 7), '#ffffff', 0, 0.185, 0.04));
        f.push(P(ball(0.024, 7), '#0f0f12', 0, -0.015, 0.175, 0, 0, 0, 1.3, 0.85, 0.7));
        ey(-0.08, 0.03, 0.135, 1.25);
        ey(0.08, 0.03, 0.135, 1.25);
      } else if (sn) {
        h.push(
          P(ball(0.16, 14), q.c, 0, 0.01, 0, 0, 0, 0, 1, 0.98, 1.05),
          P(box(0.15, 0.15, 0.2), q.p, 0, -0.045, 0.18),
          P(ball(0.1, 10), q.p, 0, -0.12, 0.2, 0, 0, 0, 0.95, 1.1, 1),
          P(ball(0.075, 9), q.p, -0.075, -0.075, 0.2),
          P(ball(0.075, 9), q.p, 0.075, -0.075, 0.2),
        );
        for (const k of [-1, 1])
          h.push(
            P(cone(0.07, 0.15, 4), q.o, k * 0.105, 0.16, -0.01, 0.55, 0.78, k * -0.25),
            P(ball(0.042, 8), q.p, k * 0.068, 0.075, 0.155, -0.3, 0, k * -0.35, 1.35, 0.6, 1),
          );
        f.push(P(ball(0.034, 8), '#15151a', 0, 0.012, 0.29, 0, 0, 0, 1.2, 0.9, 0.8));
        ey(-0.066, 0.035, 0.15);
        ey(0.066, 0.035, 0.15);
      } else if (be) {
        h.push(
          P(ball(0.162, 14), q.c, 0, 0.01, 0, 0, 0, 0, 1, 0.98, 1.05),
          P(ball(0.09, 12), q.p, 0, -0.05, 0.17, 0, 0, 0, 0.95, 0.85, 1.35),
          P(ball(0.05, 8), q.p, 0, 0.075, 0.13, 0.6, 0, 0, 0.6, 1.7, 0.6),
        );
        for (const k of [-1, 1])
          h.push(P(ball(0.085, 10), '#95552a', k * 0.165, -0.055, -0.01, 0, 0, k * 0.16, 0.42, 1.65, 0.95));
        f.push(P(ball(0.034, 8), '#15151a', 0, -0.015, 0.285, 0, 0, 0, 1.2, 0.85, 0.8));
        ey(-0.066, 0.045, 0.143);
        ey(0.066, 0.045, 0.143);
      } else {
        h.push(
          P(ball(0.16, 14), q.c, 0, 0.01, 0, 0, 0, 0, 1, 0.95, 1.1),
          P(ball(0.088, 12), id === 'lua' ? q.p : q.p, 0, -0.045, 0.185, 0, 0, 0, 0.85, 0.8, 1.5),
        );
        for (const k of [-1, 1])
          h.push(
            P(ball(0.055, 10), q.o, k * 0.115, 0.15, -0.03, -0.25, 0, k * -0.55, 0.62, 1.5, 1),
            P(ball(0.05, 10), q.o, k * 0.165, 0.175, 0.045, 1.05, 0, k * -0.5, 0.6, 1.35, 0.8),
          );
        f.push(P(ball(0.034, 8), '#101014', 0, -0.01, 0.305, 0, 0, 0, 1.2, 0.85, 0.8));
        if (id === 'lua')
          for (const k of [-1, 1]) f.push(P(ball(0.04, 8), '#8a6a48', k * 0.066, 0.045, 0.128, 0, 0, 0, 1, 1, 0.6));
        ey(-0.066, 0.045, 0.145);
        ey(0.066, 0.045, 0.145);
      }
      u.eyes = mk(eyes);
      u.eyes.position.y = eyes[0].m.elements[13];
      u.eyes.geometry.translate(0, -u.eyes.position.y, 0);
      H.add(mk(h, OUT), mk(f), u.eyes);
      H.position.set(0, pug ? 0.17 : cat ? 0.18 : 0.22, pug ? 0.25 : 0.34);
      bd.add(H);
      if (pk) H.position.set(0, 0.21, 0.27);
      const t = new T.Group();
      if (pk)
        t.add(
          mk(
            [
              P(ball(0.12, 12), q.p, 0, 0.12, 0.06, 0.5, 0, 0, 0.85, 1.35, 0.8),
              P(ball(0.1, 10), q.l, 0, 0.2, 0.13, 0.9, 0, 0, 0.9, 1.2, 0.8),
            ],
            OUT,
          ),
        );
      else if (pug) t.add(mk([P(new T.TorusGeometry(0.06, 0.032, 7, 12, 5), q.c, 0, 0.06, 0, 0, Math.PI / 2)], OUT));
      else if (sn) t.add(mk([P(cyl(0.03, 0.045, 0.15, 7), q.c, 0, 0.07, 0)], OUT));
      else
        t.add(
          mk(
            [
              P(cyl(cat ? 0.026 : 0.024, cat ? 0.032 : 0.045, cat ? 0.46 : 0.36, 7), q.c, 0, cat ? 0.22 : 0.17, 0),
              P(ball(cat ? 0.034 : 0.036, 7), cat ? q.o : be ? q.p : q.c, 0, cat ? 0.45 : 0.36, 0, 0, 0, 0, 1, 1.6, 1),
            ],
            OUT,
          ),
        );
      if (q.tab)
        t.add(
          mk(
            [0.12, 0.2, 0.28, 0.36].map((y) => P(cyl(0.036, 0.036, 0.03, 8), q.o, 0, y, 0)),
            0,
          ),
        );
      t.position.set(0, 0.08, pug ? -0.25 : -0.31);
      bd.add(t);
      bd.position.y = by;
      g.add(bd);
      for (const [x, z] of [
        [-0.1, 0.2],
        [0.1, 0.2],
        [-0.1, -0.2],
        [0.1, -0.2],
      ]) {
        const l = new T.Group();
        l.add(
          mk(
            [
              P(cyl(sn ? 0.058 : 0.047, sn ? 0.062 : 0.04, ll, 8), q.l, 0, -ll / 2 + 0.02, 0),
              P(ball(sn ? 0.062 : 0.052, 8), be || cat ? q.p : q.l, 0, -ll + 0.03, 0.018, 0, 0, 0, 1, 0.75, 1.25),
            ],
            OUT,
          ),
        );
        if (q.tab)
          l.add(
            mk(
              [0.03, 0.09].map((y) => P(cyl(0.053, 0.051, 0.018, 8), q.o, 0, -y, 0)),
              0,
            ),
          );
        l.position.set(x * (pug ? 1.15 : 1), by - 0.06, z * (pug ? 0.8 : 1));
        g.add(l);
        u.legs.push(l);
      }
      g.scale.setScalar(q.s);
      Object.assign(u, { bd, h: H, t, by, cat, pug });
      return g;
    }
    let pet = null;
    const petG = {},
      trail = [];
    let sniffT = 0,
      barkT = 0;
    function setPet(id) {
      if (pet) pet.g.visible = false;
      S.pet = id;
      if (!id) {
        pet = null;
        return;
      }
      if (!petG[id]) {
        petG[id] = petMesh(id);
        scene.add(petG[id]);
      }
      pet = {
        id,
        g: petG[id],
        x: pl.x - Math.sin(pl.yaw) * 1.4,
        z: pl.z - Math.cos(pl.yaw) * 1.4,
        yaw: pl.yaw,
        sp: 0,
        ph: 0,
        sit: 0,
        idle: 0,
      };
      if (!canStand(pet.x, pet.z) && !onDeck(pet.x, pet.z)) {
        pet.x = pl.x;
        pet.z = pl.z;
      }
      trail.length = 0;
    }
    const petVoice = (n = 2) => {
      const q = PETS[pet.id];
      for (let i = 0; i < n; i++)
        if (q.k === 'loro') {
          tone(q.f, i * 0.2, 0.13, 0.07, 'sawtooth', q.f * 1.7);
          tone(q.f * 1.4, i * 0.2 + 0.07, 0.09, 0.05, 'square', q.f * 0.8);
        } else if (q.k === 'gata') tone(q.f, i * 0.35, 0.32, 0.07, 'triangle', q.f * 0.66);
        else {
          tone(q.f, i * 0.17, 0.1, 0.13, 'square', q.f * 0.6);
          tone(q.f * 1.5, i * 0.17, 0.05, 0.05, 'sawtooth', q.f * 0.8);
        }
    };
    function petStep(dt) {
      if (!pet) return;
      if (nad.on && !pet.g.userData.bird) {
        trail.length = 0;
        return;
      }
      const t = U.time.value,
        g = pet.g,
        u = g.userData,
        q = PETS[pet.id];
      g.visible = mode !== 'title';
      pet.affection = Math.max(0, (pet.affection || 0) - dt);
      sniffT -= dt;
      barkT -= dt;
      if (u.bird) return birdStep(dt, g, u, q);
      if (boatOn) {
        const c = Math.cos(boat.rotation.y),
          n = Math.sin(boat.rotation.y);
        pet.x = bt0.x + n * 1.05;
        pet.z = bt0.z + c * 1.05;
        g.position.set(pet.x, boat.position.y + 0.12, pet.z);
        g.rotation.set(boat.rotation.x, boat.rotation.y + Math.sin(t * 0.4) * 0.25, boat.rotation.z);
        pet.yaw = boat.rotation.y;
        pet.sp = 0;
        pet.sit = 1;
        trail.length = 0;
      } else {
        const L = trail[trail.length - 1];
        if (!L || Math.hypot(L[0] - pl.x, L[1] - pl.z) > 0.35) trail.push([pl.x, pl.z]);
        const d = Math.hypot(pl.x - pet.x, pl.z - pet.z);
        if (d > 13) {
          pet.x = trail[0] ? trail[0][0] : pl.x;
          pet.z = trail[0] ? trail[0][1] : pl.z;
          if (Math.hypot(pl.x - pet.x, pl.z - pet.z) > 13) {
            pet.x = pl.x;
            pet.z = pl.z;
            trail.length = 0;
          }
        }
        let q2 = null,
          stop = 1.55,
          tr = null;
        if (!panelOn && !F && !G)
          for (const o of TES)
            if (o.on) {
              const k = Math.hypot(o.x - pl.x, o.z - pl.z);
              if (k < 13 && (!tr || k < tr.k)) tr = { o, k };
            }
        const bo = area === 'casa' && muHas('camita'),
          bed = bo && pl.v < 0.3 ? [bo.x, HZ + bo.z] : null;
        if (tr && d < 6.5) {
          q2 = [tr.o.x, tr.o.z];
          stop = 0.75;
          if (sniffT < 0) {
            sniffT = 26;
            petVoice(2);
            say(
              q.n,
              q.k === 'gata'
                ? 'Clava la mirada y mueve la cola. Hay algo escondido cerca.'
                : 'Olfatea el suelo y ladra. Hay algo escondido cerca.',
              4,
            );
          }
        } else if (bed) {
          q2 = bed;
          stop = 0.1;
        } else {
          while (trail.length > 1 && Math.hypot(trail[0][0] - pet.x, trail[0][1] - pet.z) < 0.5) trail.shift();
          if (d > stop + 0.25) q2 = trail[0] || [pl.x, pl.z];
        }
        let tv = 0,
          ty = pet.yaw;
        if (q2) {
          const dx = q2[0] - pet.x,
            dz = q2[1] - pet.z,
            l = Math.hypot(dx, dz);
          if (l > (tr && stop < 1 ? stop : 0.12) && (tr || bed || d > stop)) {
            ty = Math.atan2(dx, dz);
            tv = clamp(tr ? 4 : bed ? 1.6 : d * 2.3, 0.8, pat.on ? 12.5 : 8.4);
            if (l < 0.6) tv = Math.min(tv, l * 4 + 0.4);
          } else if (tr) ty = Math.atan2(dx, dz);
        } else if (d < 4) ty = Math.atan2(pl.x - pet.x, pl.z - pet.z);
        pet.sp += (tv - pet.sp) * (1 - Math.exp(-dt * 9));
        pet.yaw += adiff(ty, pet.yaw) * (1 - Math.exp(-dt * 8));
        const nx = pet.x + Math.sin(pet.yaw) * pet.sp * dt,
          nz = pet.z + Math.cos(pet.yaw) * pet.sp * dt;
        if (canStand(nx, nz) || onDeck(nx, nz) || !canStand(pet.x, pet.z)) {
          pet.x = nx;
          pet.z = nz;
        }
        pet.idle = pet.sp < 0.25 ? pet.idle + dt : 0;
        pet.sit += ((pet.idle > 1.6 ? 1 : 0) - pet.sit) * (1 - Math.exp(-dt * 5));
        pet.ph += dt * (4 + pet.sp * 3.6) * (pet.sp > 0.15 ? 1 : 0);
        const hop = pet.sp > 4.5 ? Math.abs(Math.sin(pet.ph)) * 0.07 : 0,
          by = ground(pet.x, pet.z);
        pet.y =
          pet.y === undefined || Math.abs(pet.y - by) > 2.5 ? by : pet.y + (by - pet.y) * (1 - Math.exp(-dt * 15));
        g.position.set(pet.x, pet.y + hop + (bed && pet.idle > 0.1 ? 0.13 : 0), pet.z);
        g.rotation.set(0, pet.yaw, 0);
      }
      pet.sleeping = area === 'casa' && muHas('camita') && pet.idle > 5 ? 1 : 0;
      posePaws(pet, u, t, sniffT > 22, F?.st === 'bite' || mode === 'show');
    }
    function posePaws(pet, u, t, sniff, alert) {
      // La misma rutina en la mascota propia y en las de la sala. Sin mensajes nuevos.
      if (sharedNow) t = sharedNow() / 1000;
      const k = clamp(pet.sp / 3) * 0.75,
        st = pet.sit,
        sl = pet.sleeping,
        happy = Math.sin(pet.affection * Math.PI / 1.6) ** 2,
        rest = still || sl || sniff || alert ? 0 : st * (1 - happy),
        paw = rest * sm(clamp((Math.sin(t * 0.68 + u.by * 23) - 0.76) * 5.5)),
        dream = still ? 0 : sl * sm(clamp((Math.sin(t * 1.03) - 0.84) * 7)),
        breathe = Math.sin(t * (sl ? 1.5 : 3.2)) * 0.01;
      u.eyes.scale.y = 1 - 0.91 * Math.max(sl, blinkAt(t + 1.8), happy);
      u.bd.position.set(0, u.by - 0.09 * st - 0.1 * sl * st + breathe + happy * 0.045, -0.02 * st);
      u.bd.rotation.x = -0.52 * st * (1 - sl) + Math.sin(pet.ph * 2) * 0.03 * k;
      u.legs.forEach((l, i) => {
        l.rotation.x = Math.sin(pet.ph + (i % 3 ? Math.PI : 0)) * k + (i > 1 ? -1.25 * st : sl * st * -1.3);
      });
      u.h.rotation.x = 0.5 * st * (1 - sl) + sl * st * 0.35 - (sniff ? -0.5 + Math.sin(t * 14) * 0.12 : 0);
      u.h.rotation.y = st > 0.5 && !sl ? Math.sin(t * 0.7) * 0.35 : 0;
      u.h.rotation.z = st > 0.5 ? Math.max(0, Math.sin(t * 0.31) - 0.85) * 2 : 0;
      u.h.rotation.x -= happy * 0.41 + (alert ? 0.24 : 0);
      u.h.rotation.z += happy * Math.sin(t * 5.4) * 0.3 + (alert ? 0.24 : 0);
      u.h.rotation.y += happy * Math.sin(t * 4) * 0.21;
      // Los gatos se lavan la cara, los perros ofrecen la pata.
      u.legs[0].rotation.x -= paw * (u.cat ? 1.77 + 0.24 * Math.sin(t * 11) : 1.15)
        + dream * (0.15 + 0.12 * Math.sin(t * 18));
      u.h.rotation.x += paw * (u.cat ? 0.49 : -0.23);
      u.h.rotation.y = lerp(u.h.rotation.y, u.cat ? -0.31 : 0, paw);
      u.h.rotation.z += paw * (u.cat ? 0.18 : -0.27);
      u.eyes.scale.y *= 1 - (u.cat ? paw * 0.75 : 0);
      u.t.rotation.set(
        u.cat ? -0.35 + Math.sin(t * 1.3) * 0.15 : -0.55 + 0.4 * st,
        0,
        Math.sin(t * (u.cat ? 1.7 : pet.sp > 1 || pet.sit > 0.5 ? 11 : 6)) *
          ((u.cat ? 0.35 : 0.5) + 0.42 * happy + 0.28 * paw) * (sl ? 0.08 + 0.35 * dream : 1),
      );
    }
    /* Pancho: vuela mientras caminas y se posa en tu hombro cuando paras */
    function birdStep(dt, g, u, q) {
      const t = U.time.value,
        mv = boatOn ? Math.abs(bt0.v) : pl.v;
      pet.idle = mv < 0.4 ? pet.idle + dt : 0;
      let tr = null;
      if (!panelOn && !F && !G && !boatOn)
        for (const o of TES)
          if (o.on) {
            const k = Math.hypot(o.x - pl.x, o.z - pl.z);
            if (k < 13 && (!tr || k < tr.k)) tr = { o, k };
          }
      torso.updateWorldMatrix(true, false);
      const sh = torso.localToWorld(V(0.43, 0.75, 0.02)),
        hy = hero.rotation.y;
      let to,
        yaw,
        perch = 0;
      if (tr) {
        const a = t * 1.7;
        to = V(
          tr.o.x + Math.cos(a) * 1.1,
          ground(tr.o.x, tr.o.z) + 1.9 + Math.sin(t * 3) * 0.15,
          tr.o.z + Math.sin(a) * 1.1,
        );
        yaw = -a;
        if (sniffT < 0) {
          sniffT = 26;
          petVoice(3);
          say(q.n, 'Vuela en círculos y grita: “¡Aquí, aquí!”. Hay algo escondido cerca.', 4);
        }
      } else if (pet.idle > 1.1 || mode === 'foto' || ward) {
        to = sh;
        yaw = hy + 0.3;
        perch = 1;
      } else {
        const s = Math.sin(hy),
          c = Math.cos(hy);
        to = V(
          hero.position.x + c * 1.05 - s * 0.35,
          hero.position.y + 2.35 + Math.sin(t * 2.3) * 0.14,
          hero.position.z - s * 1.05 - c * 0.35,
        );
        yaw = hy;
      }
      const d = g.position.distanceTo(to);
      if (d > 14 || pet.first === undefined) {
        g.position.copy(to);
        pet.first = 1;
      } else g.position.lerp(to, 1 - Math.exp(-dt * (perch ? (d < 0.25 ? 30 : 4.5) : 5.5)));
      const on = perch && g.position.distanceTo(to) < 0.12 ? 1 : 0;
      pet.pc = (pet.pc || 0) + (on - (pet.pc || 0)) * (1 - Math.exp(-dt * 9));
      const k = 1 - pet.pc;
      pet.fy = (pet.fy ?? yaw) + adiff(yaw, pet.fy ?? yaw) * (1 - Math.exp(-dt * 7));
      pet.x = g.position.x;
      pet.z = g.position.z;
      g.rotation.set(k * 0.5, pet.fy, 0);
      poseWings(pet, u, k, t);
    }
    function poseWings(pet, u, k, t) {
      const f = Math.sin(t * 19);
      u.w[0].rotation.set(0, (1 - k) * 1.25, k * (-f * 0.95) + (1 - k) * 1.2);
      u.w[1].rotation.set(0, -(1 - k) * 1.25, k * (f * 0.95) - (1 - k) * 1.2);
      u.b.position.y = k * -f * 0.03 + (1 - k) * Math.abs(Math.sin(t * 1.6)) * 0.012;
      u.h.rotation.set(
        -k * 0.45 + Math.sin(pet.affection * Math.PI / 1.6) * Math.sin(t * 12) * 0.26,
        (1 - k) * Math.sin(t * 0.9) * 0.7,
        (1 - k) * Math.max(0, Math.sin(t * 0.43) - 0.7) * 1.6,
      );
    }
    const petAvatar = (id, o) => {
      if (o.k === 'loro')
        return `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#cfeae6"/><path d="M10 44q-2-14 3-24Q17 8 26 9q11 2 10 14-1 8-7 11l2 10Z" fill="${o.c}"/><path d="M17 13q5-6 13-2 4 3 4 6-9-4-17-4Z" fill="${o.o}"/><path d="M32 18q8 0 7 8-1 5-5 6 1-5-4-7Z" fill="#f3e6c8"/><path d="M34 32q-1 4-4 3 2-3 0-7Z" fill="#4a4038"/><circle cx="26" cy="20" r="3.800" fill="#fff"/><circle cx="27" cy="20" r="2" fill="#17181d"/><path d="M10 44q0-9 6-12 5 4 5 12Z" fill="${o.col}"/></svg>`;
      if (o.k === 'pekines')
        return `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#cfeae6"/><circle cx="22" cy="27" r="16" fill="${o.p}"/><path d="M9 15q-6 10-2 21 7-1 7-14ZM35 15q6 10 2 21-7-1-7-14Z" fill="${o.o}"/><ellipse cx="22" cy="23" rx="13" ry="11.500" fill="${o.c}"/><ellipse cx="22" cy="27" rx="8" ry="6" fill="#4a2c22"/><path d="M22 11l-7-4v7ZM22 11l7-4v7Z" fill="${o.col}"/><circle cx="16" cy="22" r="2.700" fill="#17181d"/><circle cx="28" cy="22" r="2.700" fill="#17181d"/><circle cx="17" cy="21" r=".8" fill="#fff"/><circle cx="29" cy="21" r=".8" fill="#fff"/><ellipse cx="22" cy="25" rx="2.200" ry="1.500" fill="#0e0e12"/></svg>`;
      const e = o.k,
        c = o.c,
        k = o.o;
      return `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#cfeae6"/>${e === 'gata' ? `<path d="M9 7l3 16 9-9ZM35 7l-3 16-9-9Z" fill="${c}"/><path d="M9 7l3 16 9-9Z" fill="${k}"/>` : e === 'beagle' ? `<path d="M10 13q-6 12-1 21 6-2 6-14ZM34 13q6 12 1 21-6-2-6-14Z" fill="#95552a"/>` : e === 'pug' ? `<path d="M8 12q0 9 5 12l5-10ZM36 12q0 9-5 12l-5-10Z" fill="${k}"/>` : `<path d="M10 6l1 14 9-7ZM34 6l-1 14-9-7Z" fill="${k}"/>`}<ellipse cx="22" cy="24" rx="${e === 'pug' ? 14.5 : 12.5}" ry="13" fill="${c}"/>${e === 'gata' ? `<path d="M10 22q1-10 10-11l-2 10Z" fill="${k}"/>` : ''}${e === 'beagle' ? `<path d="M20.500 11h3l1.500 14h-6Z" fill="${o.p}"/>` : ''}${e === 'schnauzer' ? `<rect x="13" y="25" width="18" height="14" rx="6" fill="${o.p}"/><path d="M12 19l8 1M32 19l-8 1" stroke="${o.p}" stroke-width="3.500" stroke-linecap="round"/>` : `<ellipse cx="22" cy="30" rx="${e === 'pug' ? 9 : 6.5}" ry="${e === 'pug' ? 6.5 : 5.5}" fill="${e === 'pug' ? k : o.p}"/>`}<circle cx="16.500" cy="23" r="2.200" fill="${e === 'gata' ? '#7bd36b' : id === 'lua' ? '#f0e2c8' : '#17181d'}"/><circle cx="27.500" cy="23" r="2.200" fill="${e === 'gata' ? '#7bd36b' : id === 'lua' ? '#f0e2c8' : '#17181d'}"/>${e === 'gata' || id === 'lua' ? '<circle cx="16.500" cy="23" r="1.100" fill="#111"/><circle cx="27.500" cy="23" r="1.100" fill="#111"/>' : ''}<ellipse cx="22" cy="28" rx="2.600" ry="1.900" fill="${e === 'gata' ? '#f08c8c' : '#0e0e12'}"/></svg>`;
    };

    MT = 1;
    /* Casa del jugador */
    const HZ = 3000,
      LOT0 = () => ({ a: 'lago', x: -19, z: PZ + 21, r: 2.4, w: 0, t: 0 }),
      lotDoor = (L = S.lot) => ({ x: L.x + Math.sin(L.r) * 4.25, z: L.z + Math.cos(L.r) * 4.25 }),
      home = new T.Group();
    home.position.z = HZ;
    home.visible = false;
    scene.add(home);
    let hSol = [],
      aqF = [],
      hFire = null;
    const homeHit = (x, z) => hSol.some((q) => x > q[0] - 0.3 && x < q[2] + 0.3 && z > q[1] - 0.3 && z < q[3] + 0.3);
    // Una visita usa datos de dibujo independientes. La partida S nunca recibe
    // muebles, especies ni preferencias del anfitrión.
    let visit = null, pendingVisit = null;
    const visiting = () => (pendingVisit || visit)?.id || '';
    const furnishing = () => visit?.house || S;
    const muHas = (k) => (furnishing().mu || []).find((o) => o.k === k),
      aqCap = () => (muHas('grande') ? 14 : 6);
    function aquariumList(cap) {
      return (S.aq.length ? S.aq : Object.keys(S.album))
        .filter((id) => S.album[id] && FISH.some((f) => f.id === id)).slice(0, cap);
    }
    function myHome() {
      if (!S.home || !S.lot || !S.mu) return null;
      const round = (n) => Math.round(n * 1000) / 1000;
      const mu = S.mu.filter((o) => o.k !== 'recuerdo' && Object.hasOwn(DECO, o.k)).slice(0, 96)
        .map((o) => [o.k, round(o.x), round(o.z), round(adiff(o.r, 0)), round(o.y || 0)]);
      const cap = mu.some(([k]) => k === 'grande') ? 14 : mu.some(([k]) => k === 'acuario') ? 6 : 0;
      return { a: S.lot.a, wall: S.wall, floor: S.floor, mu, aq: cap ? aquariumList(cap) : [] };
    }
    function readVisit(data) {
      if (!data || !canBuild(data.a) || typeof data.wall !== 'string' || typeof data.floor !== 'string' ||
          !Object.hasOwn(WALLS, data.wall) || !Object.hasOwn(FLOORS, data.floor) ||
          !Array.isArray(data.mu) || data.mu.length > 96 || !Array.isArray(data.aq) || data.aq.length > 14 ||
          !data.aq.every((id) => FISH.some((f) => f.id === id))) return null;
      const unique = new Set(), mu = [];
      for (const row of data.mu) {
        if (!Array.isArray(row) || row.length !== 5) return null;
        const [k, x, z, r, y] = row;
        if (typeof k !== 'string' || !Object.hasOwn(DECO, k) || k === 'recuerdo' || unique.has(k) ||
            ![x, z, r, y].every(Number.isFinite) || Math.abs(x) > 5.51 || Math.abs(z) > 4.51 ||
            Math.abs(r) > 3.142 || y < 0 || y > 3.7) return null;
        if (DECO[k].uno) unique.add(k);
        mu.push({ k, x, z, r, y });
      }
      return { a: data.a, wall: data.wall, floor: data.floor, mu, aq: data.aq.slice() };
    }
    function visitHome(id, snapshot) {
      if (typeof id !== 'string' || !id || id.length > 64 || visiting() || !free() ||
          tut || drill || sailing || fer.g || fer.ride || pir.du || pir.can || pir.tir || pir.nido) return false;
      const house = readVisit(snapshot);
      if (!house) return false;
      const atDoor = neighborHouses.some((p) => p.id === id && p.g.visible &&
        Math.hypot(pl.x - p.door.x, pl.z - p.door.z) < 2.4);
      pendingVisit = { id, house, back: area === 'casa' ? 3 : hereK(), atDoor };
      travel(3, null, pendingVisit);
      return true;
    }
    function exitVisit() {
      // Una desconexión puede llegar mientras se está fundiendo la pantalla.
      pendingVisit = null;
      if (!visit || busy || sailing) return;
      if (mode === 'foto') photoOff();
      if (panelOn && !$('panel').hidden) close();
      travel(visit.back, null, null, visit.atDoor ? visit.id : '');
    }
    function updateVisit(id, snapshot, nextId) {
      const guest = pendingVisit || visit;
      if (!guest || id !== guest.id) return false;
      if (snapshot === null) {
        exitVisit();
        return false;
      }
      const next = readVisit(snapshot);
      if (!next) return false;
      if(nextId)guest.id=nextId;
      if (JSON.stringify(next) === JSON.stringify(guest.house)) return true;
      if(guest===visit)seat=null;
      guest.house = next;
      if (guest !== visit || area !== 'casa') return true;
      buildHome();
      // El anfitrión puede haber colocado un mueble justo donde estamos.
      if (homeHit(pl.x, pl.z - HZ)) {
        pl.x = 0;
        pl.z = HZ + 3.9;
        pl.v = 0;
        snap();
      }
      return true;
    }
    // convierte las casas compradas antes de poder acomodar los muebles
    function migrateHome() {
      if (!S.home) return;
      if (!S.lot) S.lot = LOT0();
      if (S.mu) return;
      const D = S.deco || {},
        L = [
          ['cama', -4.25, -2.9, 0],
          ['mesita', -2.75, -4, 0],
          [D.grande ? 'grande' : 'acuario', 2.6, -3.75, 0],
          ['ventana', -5.4, -0.4, Math.PI / 2, 2.1],
        ],
        at = {
          alfombra: [0, 0.7, 0],
          planta: [4.9, -1.7, 0],
          guirnalda: [0, -4.4, 0, 3.2],
          camita: [1.7, -1.6, 0],
          lampara: [-5, 3.5, 0],
          libros: [-5.15, 1.9, Math.PI / 2],
          sillon: [-2.9, 1.9, 2.36],
          chimenea: [-0.95, -3.95, 0],
        };
      for (const k in at) if (D[k]) L.push([k, ...at[k]]);
      if (D.radio) L.push(['comoda', -5.1, 0.05, Math.PI / 2]);
      if (D.mesa) L.push(['mesa', 3.5, 1.6, 0], ['silla', 2.2, 1.6, Math.PI / 2], ['silla', 4.75, 1.6, -Math.PI / 2]);
      ['abuelo', 'reina', 'marlin'].forEach((k, i) => {
        if (S.album[k]) L.push([k, 5.4, -1.9 + i * 2.2, -Math.PI / 2, 2.2]);
      });
      if (DECO.retrato.si()) L.push(['retrato', -0.95, -4.4, 0, 2.9]);
      S.mu = L.map(([k, x, z, r, y]) => (y ? { k, x, z, r, y } : { k, x, z, r }));
    }
    function casaMesh(w, t) {
      MT = 1;
      const r = casaMesh0(w, t);
      MT = 0;
      return r;
    }
    function casaMesh0(w, t) {
      const W = [],
        wi = [],
        a = 5.6,
        h = 3.1,
        d = 4.8,
        c = CASAW[w] || CASAW[0],
        f = CASAR[t] || CASAR[0],
        w2 = '#7a4a2e';
      W.push(
        P(box(a + 0.2, 2.2, d + 0.2), '#9a93a0', 0, -0.85, 0),
        P(box(a, h, d), c, 0, h / 2, 0),
        P(prism(a + 1.1, 2.5, d + 1), f, 0, h - 0.1, 0),
        P(prism(a + 0.2, 2.05, d + 1.04), c, 0, h - 0.02, 0),
        P(box(6.55, 0.19, 0.18), w2, 0, h, 2.94),
        P(cyl(0.12, 0.12, 6.21, 10), w2, 0, h + 2.4, 0, Math.PI / 2),
        P(box(1.2, 2.05, 0.14), w2, 0, 1.2, d / 2 + 0.04),
        P(ball(0.07, 7), '#ffd166', 0.4, 1.2, d / 2 + 0.15),
        P(box(1.7, 0.14, 0.9), f, 0, 2.5, d / 2 + 0.35, 0.2),
        P(box(1.8, 0.22, 1), '#c98b4e', 0, 0.12, d / 2 + 0.55),
        P(box(0.7, 1.9, 0.7), '#b9988a', a * 0.27, h + 1.5, -d * 0.2),
        P(box(0.85, 0.2, 0.85), '#fff6dc', a * 0.27, h + 2.45, -d * 0.2),
        P(box(0.52, 0.04, 0.52), '#473a37', a * 0.27, h + 2.56, -d * 0.2),
        P(new T.TorusGeometry(0.395, 0.076, 6, 22), w2, 0, h + 0.93, 2.97),
        P(new T.TorusGeometry(0.335, 0.032, 6, 22), '#fff0cb', 0, h + 0.93, 3.01),
        P(box(0.045, 0.65, 0.06), w2, 0, h + 0.93, 3.03),
        P(box(0.65, 0.045, 0.06), w2, 0, h + 0.93, 3.03),
        P(box(1.42, 0.125, 0.17), '#ffe8bb', 0, 2.263, 2.5),
        P(new T.TorusGeometry(0.215, 0.048, 6, 16), '#38845b', 0, 1.69, 2.535),
        P(ball(0.05, 7), '#ff7856', -0.11, 1.51, 2.583),
        P(ball(0.041, 7), '#ffb537', -0.023, 1.48, 2.587),
      );
      for (let i = -2; i <= 2; i++)
        W.push(P(box(0.178, 1.91, 0.025), i % 2 ? '#965737' : '#a5663a', i * 0.187, 1.226, 2.514));
      const pitch = Math.atan2(2.5, 3.35);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const u = (i + 0.5) / 9;
          W.push(P(box(0.496, 0.107, 6.04), i % 2 ? C(f).multiplyScalar(0.87) : f,
            3.35 * s * u, 5.52 - 2.5 * u, 0, 0, 0, -s * (pitch - 0.115)));
        }
        const x = s * a * 0.32;
        W.push(
          P(box(4.31, 0.16, 0.132), '#fff0cb', 1.676 * s, 4.252, 3.052, 0, 0, -s * pitch),
          P(box(0.184, 0.2, 6.2), w2, 3.31 * s, h - 0.111, 0),
          P(box(0.13, 2.05, 0.16), '#ffe8bb', s * 0.639, 1.225, 2.488),
          P(box(0.112, 0.112, 0.74), w2, s * 0.711, 2.213, 2.676, -0.79),
          P(box(1.13, 0.096, 0.172), w2, x, 2.397, 2.454),
          P(box(0.056, 0.95, 0.06), '#ffeac1', x, 1.903, 2.513),
          P(box(0.928, 0.06, 0.06), '#ffeac1', x, 1.903, 2.513),
          P(box(0.078, 0.905, 0.055), '#ffeac1', 2.881 * s, 1.8, -0.4),
          P(box(0.078, 0.062, 0.918), '#ffeac1', 2.881 * s, 1.8, -0.4),
          P(box(0.235, 0.097, 1.166), w2, 2.884 * s, 1.317, -0.4),
          P(box(0.235, 0.097, 1.166), w2, 2.884 * s, 2.283, -0.4),
        );
        for (const j of [-1, 1]) {
          W.push(
            P(box(0.078, 0.98, 0.134), w2, x + j * 0.481, 1.903, 2.466),
            P(box(0.24, 0.93, 0.093), f, x + j * 0.644, 1.903, 2.452, 0, j * 0.177),
            P(box(0.128, 0.97, 0.08), w2, 2.854 * s, 1.8, -0.4 + j * 0.48),
          );
          for (let i = 0; i < 4; i++)
            W.push(P(box(0.218, 0.035, 0.055), w2, x + j * 0.644, 1.61 + i * 0.196, 2.513));
        }
        for (let j = -2; j <= 2; j++)
          W.push(
            P(ball(0.11, 7), j % 2 ? '#4b8c53' : '#8aae53', x + j * 0.21, 1.44, 2.711, 0, 0, j * 0.32, 0.75, 1.27, 0.52),
            P(ball(0.064, 6), j % 2 ? '#ffc657' : '#f17775', x + j * 0.205, 1.545, 2.739),
          );
        W.push(
          P(box(0.14, h, 0.14), w2, (s * a) / 2, h / 2, d / 2),
          P(box(0.14, h, 0.14), w2, (s * a) / 2, h / 2, -d / 2),
          P(box(1.15, 0.14, 0.38), w2, s * a * 0.32, 1.3, d / 2 + 0.17),
          P(ball(0.17, 7), '#ff7a6b', s * a * 0.32 - 0.27, 1.48, d / 2 + 0.2),
          P(ball(0.17, 7), '#ffd84d', s * a * 0.32, 1.5, d / 2 + 0.2),
          P(ball(0.17, 7), '#f7b8e0', s * a * 0.32 + 0.27, 1.48, d / 2 + 0.2),
        );
        wi.push(
          P(box(0.9, 0.9, 0.1), '#fff', s * a * 0.32, 1.9, d / 2 + 0.03),
          P(box(0.1, 0.9, 0.9), '#fff', s * (a / 2 + 0.02), 1.8, -0.4),
        );
      }
      wi.push(P(cyl(0.338, 0.338, 0.06, 22), '#fff', 0, h + 0.93, 2.965, Math.PI / 2));
      W.push(P(cyl(0.05, 0.05, 1.1, 6), w2, 2.1, 0.5, d / 2 + 1.3), P(box(0.6, 0.36, 0.3), f, 2.1, 1.15, d / 2 + 1.3));
      W.push(
        P(box(0.39, 0.05, 0.038), '#543931', 2.1, 1.189, 3.859),
        P(box(0.68, 0.065, 0.38), '#ffedbb', 2.1, 1.347, 3.696),
        P(box(0.035, 0.47, 0.035), w2, 2.355, 1.365, 3.716),
        P(box(0.163, 0.132, 0.041), '#f16e48', 2.424, 1.53, 3.721),
      );
      const g = new T.Group();
      g.add(mk(W, 0), new T.Mesh(merge(wi), winMat));
      return g;
    }
    let casaG = null;
    const casaSol = { x: 1e6, z: 1e6, r: 3.35 };
    solids.push(casaSol);
    const lotY = (L) => {
      let y = -1e9;
      for (const [a, b] of [
        [0, 0],
        [2.7, 2.3],
        [-2.7, 2.3],
        [2.7, -2.3],
        [-2.7, -2.3],
        [0, 2.4],
      ])
        y = Math.max(
          y,
          height(L.x + a * Math.cos(L.r) + b * Math.sin(L.r), L.z - a * Math.sin(L.r) + b * Math.cos(L.r)),
        );
      return y + (L.a === 'puerto' ? tide : 0) - 0.12;
    };
    // Parcelas de la sala. Las ubicaciones originales reservan el terreno.
    // La representación de una casa vecina nunca modifica la partida local.
    const neighborHouses = [];
    let sharedParcels = [];
    function myLot() {
      if (!S.home || !S.lot || !canBuild(S.lot.a)) return null;
      const { a, x, z, r, w, t } = S.lot, round = (n) => Math.round(n * 1000) / 1000;
      return [a, round(x), round(z), round(adiff(r, 0)), w ?? 0, t ?? 0];
    }
    function readLot(lot) {
      if (!Array.isArray(lot) || lot.length !== 6) return null;
      const [a, x, z, r, w, t] = lot;
      if (!canBuild(a) || ![x, z, r].every(Number.isFinite) || Math.abs(r) > 3.142 ||
          !Number.isInteger(w) || !CASAW[w] || !Number.isInteger(t) || !CASAR[t]) return null;
      // No aceptar coordenadas de otra zona aunque el nombre de isla sea válido.
      const center = a === 'puerto' ? PX : a === 'hielo' ? IX : 0;
      if (Math.abs(x - center) > 350 || Math.abs(z) > 350) return null;
      return { a, x, z, r, w, t };
    }
    function parcelsOverlap(a, b) {
      if (!a || !b || a.a !== b.a) return false;
      if (Math.hypot(a.x - b.x, a.z - b.z) < 8.7) return true;
      const doorA = lotDoor(a), doorB = lotDoor(b);
      return Math.hypot(doorA.x - doorB.x, doorA.z - doorB.z) < 3.9;
    }
    function lotSign(name, moved) {
      const canvas = document.createElement('canvas');
      canvas.width = 384;
      canvas.height = moved ? 105 : 76;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#163f46';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(3, 3, 378, canvas.height - 6, 21);
      else ctx.rect(3, 3, 378, canvas.height - 6);
      ctx.fill();
      ctx.strokeStyle = '#ffe2a0';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff6dc';
      ctx.font = 'bold 35px system-ui';
      ctx.fillText('Casa de ' + name, 192, 49, 346);
      if (moved) {
        ctx.fillStyle = '#ffda86';
        ctx.font = 'bold 21px system-ui';
        ctx.fillText('Ubicación temporal', 192, 82);
      }
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      const sign = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }));
      sign.scale.set(3.6, 3.6 * canvas.height / canvas.width, 1);
      sign.position.set(0, 3.03, 3.26);
      return sign;
    }
    function syncLots(rows) {
      const next = [];
      for (const row of rows || []) {
        if (!row || typeof row.id !== 'string' || !row.id || next.some((p) => p.id === row.id)) continue;
        const lot = readLot(row.lot);
        if (!lot) continue;
        const name = String(row.name || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 18) || 'Vecino';
        next.push({ id: row.id, name, lot });
        if (next.length === 2) break;
      }
      next.sort((a, b) => a.id.localeCompare(b.id));
      if (JSON.stringify(next) === JSON.stringify(sharedParcels)) return;
      sharedParcels = next;
      rebuildNeighbors();
    }
    function rebuildNeighbors() {
      indexedSolids = -1;
      for (const { g, sign, solid } of neighborHouses) {
        const i = solids.indexOf(solid);
        if (i >= 0) solids.splice(i, 1);
        scene.remove(g);
        sign.material.map.dispose();
        sign.material.dispose();
        g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
      }
      neighborHouses.length = 0;
      for (const { id, name, lot } of sharedParcels) {
        const viable = (L) => {
          if (parcelsOverlap(L, S.lot) || neighborHouses.some((p) => parcelsOverlap(L, p.L))) return false;
          if (S.lot?.a === L.a && S.gar.some((o) => {
            const [x, z] = garAt(o);
            return Math.hypot(L.x - x, L.z - z) < 4;
          })) return false;
          return !lotBad(L, true);
        };
        let L = lot;
        if (!viable(L)) {
          // Dos partidas antiguas pueden haber elegido el mismo solar. Buscar
          // un sitio libre a pocos pasos, sin mover la casa guardada de nadie.
          L = null;
          for (let i = 0; i < 48; i++) {
            const a = (i % 16) * TAU / 16, radius = 9 + 5 * Math.floor(i / 16),
              test = { ...lot, x: lot.x + radius * Math.cos(a), z: lot.z + radius * Math.sin(a) };
            if (sharedParcels.some((p) => p.id !== id && parcelsOverlap(test, p.lot))) continue;
            if (viable(test)) { L = test; break; }
          }
          if (!L) {
            toast('No hay espacio para la casa de ' + name + '. Puedes visitarla desde Amigos.', 5);
            continue;
          }
        }
        const g = casaMesh(L.w, L.t), sign = lotSign(name, L !== lot), solid = { x: L.x, z: L.z, r: 3.35 };
        g.visible = false;
        g.position.set(L.x, lotY(L), L.z);
        g.rotation.y = L.r;
        g.add(sign);
        scene.add(g);
        neighborHouses.push({ id, name, g, sign, L, solid, y: g.position.y, door: lotDoor(L), placed: false });
      }
      updateNeighbors();
    }
    function updateNeighbors() {
      for (const p of neighborHouses) {
        const d = Math.hypot(pl.x - p.L.x, pl.z - p.L.z);
        // Si la casa acaba de llegar justo donde pisamos, dar tiempo a salir.
        if (!p.placed && d > 3.85) {
          solids.push(p.solid);
          p.placed = true;
        }
        p.g.visible = p.placed && area === p.L.a;
        p.g.position.y = p.y - (p.L.a === 'puerto' ? tide : 0);
        p.sign.visible = d < 21;
      }
    }
    function showCasa() {
      indexedSolids = -1;
      if (casaG) {
        scene.remove(casaG);
        casaG.traverse((o) => o.geometry && o.geometry.dispose());
        casaG = null;
      }
      casaSol.x = casaSol.z = 1e6;
      if (sharedParcels.length) rebuildNeighbors();
      if (!S.home || !S.lot) return;
      const L = S.lot;
      casaG = casaMesh(L.w, L.t);
      casaG.userData.y = lotY(L);
      casaG.position.set(L.x, casaG.userData.y, L.z);
      casaG.rotation.y = L.r;
      scene.add(casaG);
      casaSol.x = L.x;
      casaSol.z = L.z;
      indexedSolids = -1;
    }
    /* Obra: la casa camina delante de ti y la dejas donde quieras */
    let obra = null;
    const obDisc = new T.Mesh(
      new T.RingGeometry(3.5, 4, 40).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x5cc48a, transparent: true, opacity: 0.85, depthTest: false }),
    );
    obDisc.renderOrder = 7;
    obDisc.visible = false;
    scene.add(obDisc);
    const canBuild = (a) => ['lago', 'hielo', 'puerto'].includes(a);
    const buildHint = 'Construye en la Isla del Lago, Isla Nevada o Puerto Marea';
    function lotBad(L, checkingNeighbor = false) {
      if (!canBuild(L.a)) return buildHint;
      if (!checkingNeighbor && (sharedParcels.some((p) => parcelsOverlap(L, p.lot)) ||
          neighborHouses.some((p) => parcelsOverlap(L, p.L)))) return 'Deja libre el terreno de tu vecino';
      const D = lotDoor(L),
        un = L.a === 'puerto' ? 1.75 - tide : 0.55;
      let lo = 1e9,
        hi = -1e9;
      for (let i = 0; i < 17; i++) {
        const a = i * 0.785,
          q = i > 8 ? 1.8 : i ? 3.5 : 0,
          x = L.x + Math.cos(a) * q,
          z = L.z + Math.sin(a) * q,
          y = height(x, z);
        if (onDeck(x, z)) return 'Muy cerca del muelle';
        if (y < un || (L.a === 'hielo' && iceD(x, z) < 2)) return 'Muy cerca del agua';
        if (!canStand(x, z)) return 'Fuera del terreno';
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
      }
      if (hi - lo > 1.75) return 'Terreno muy inclinado';
      if (L.a === 'lago' && (pathD(L.x, L.z) < 5.2 || path2D(L.x, L.z) < 4.6 || pathD(D.x, D.z) < 1.5))
        return 'Muy cerca del sendero';
      if (solids.some((o) => o !== casaSol && (o.x - L.x) ** 2 + (o.z - L.z) ** 2 < (o.r + 3.15) ** 2))
        return 'Hay algo en medio';
      if (blocked(D.x, D.z) && !(casaSol.x < 1e5 && Math.hypot(D.x - casaSol.x, D.z - casaSol.z) < 4.5))
        return 'La puerta queda tapada';
      if (
        L.a === 'lago' &&
        (rioQ(L.x, L.z) < 4.6 ||
          cueQ(L.x, L.z) < 4 ||
          Math.hypot(L.x - CAMP.x, L.z - CAMP.z) < 8 ||
          (Math.abs((L.x - BRI.x) * BRI.nz - (L.z - BRI.z) * BRI.nx) < 4.6 &&
            Math.abs((L.x - BRI.x) * BRI.nx + (L.z - BRI.z) * BRI.nz) < BRI.L + 4))
      )
        return 'Deja libre el paso del río';
      const w = WA.indexOf(L.a);
      for (const p of GENTE)
        if (p.w === w && p.path)
          for (let i = 0; i < p.path.length; i++) {
            const a = p.path[i],
              b = p.path[i + 1] || (p.loop ? p.path[0] : a);
            for (let k = 0; k <= 4; k++)
              if (Math.hypot(lerp(a[0], b[0], k / 4) - L.x, lerp(a[1], b[1], k / 4) - L.z) < 4.4)
                return 'Por ahí pasan los vecinos';
          }
      if (TES.some((q) => q.w === w && Math.hypot(q.x - L.x, q.z - L.z) < 4.2))
        return 'Aquí no se puede: hay algo enterrado';
      for (const [a, x, z, q] of [
        ['lago', 0, PZ + 7, 8],
        ['lago', START.x, START.z, 6],
        ['lago', EVP.x, EVP.z, 5.5],
        ['lago', JF.x, JF.z, 6.8],
        ['hielo', ENTRY.x, ENTRY.z - 4, 8],
        ['puerto', PARR.x, PARR.z, 7],
        ['puerto', PX - 20.5, 14, 5],
      ])
        if (a === L.a && Math.hypot(x - L.x, z - L.z) < q) return 'Muy cerca de una entrada';
      return '';
    }
    function startObra() {
      if (visiting()) return toast('Sal de la visita antes de construir');
      const go = () => {
        const o = S.home ? S.lot : { w: 0, t: 0 };
        obra = { w: o.w, t: o.t, r: 0, chk: 0, g: null };
        obraSkin();
        $('menu').hidden = $('goal').hidden = true;
        $('obra').hidden = false;
        if (casaG) casaG.visible = false;
      };
      if (boatOn || nad.on) return toast('Baja a tierra para construir');
      if (!canBuild(area === 'casa' ? S.lot.a : area)) return toast(buildHint);
      if (area === 'casa') travel(5, go);
      else go();
    }
    function obraSkin() {
      if (obra.g) scene.remove(obra.g);
      obra.g = casaMesh(obra.w, obra.t);
      scene.add(obra.g);
    }
    function endObra() {
      if (obra && obra.g) scene.remove(obra.g);
      obra = null;
      obDisc.visible = false;
      $('obra').hidden = true;
      $('menu').hidden = $('goal').hidden = false;
      showCasa();
    }
    function obraStep(dt) {
      updateNeighbors();
      if (casaG) {
        casaG.visible = !obra && S.lot.a === area;
        casaG.position.y = casaG.userData.y - (S.lot.a === 'puerto' ? tide : 0);
      }
      if (!obra) return;
      const tx = pl.x - Math.sin(cy) * 8.2,
        tz = pl.z - Math.cos(cy) * 8.2;
      if (obra.x === undefined) {
        obra.x = tx;
        obra.z = tz;
      }
      const k = 1 - Math.exp(-dt * 7);
      obra.x += (tx - obra.x) * k;
      obra.z += (tz - obra.z) * k;
      const L = { a: area, x: obra.x, z: obra.z, r: Math.round((cy + obra.r) / 0.2618) * 0.2618, w: obra.w, t: obra.t };
      obra.L = L;
      const y = lotY(L) - (area === 'puerto' ? tide : 0);
      obra.y = obra.y === undefined ? y : obra.y + (y - obra.y) * k;
      obra.g.position.set(L.x, obra.y, L.z);
      obra.g.rotation.y += adiff(L.r, obra.g.rotation.y) * (1 - Math.exp(-dt * 10));
      obDisc.visible = true;
      obDisc.position.set(L.x, obra.y + 0.35, L.z);
      if ((obra.chk -= dt) < 0) {
        obra.chk = 0.12;
        $('obra').querySelector('[data-ob=pra]').hidden =
          area !== 'lago' || Math.hypot(pl.x - PRA.x, pl.z - PRA.z) < 34;
        obra.bad = lotBad(L);
        obDisc.material.color.set(obra.bad ? '#ff5a4d' : '#5cc48a');
        $('obTxt').textContent = obra.bad || 'Buen lugar';
        $('obTxt').className = obra.bad ? 'mal' : '';
      }
    }
    function placeCasa() {
      if (!obra || !obra.L) return;
      obra.bad = lotBad(obra.L);
      if (obra.bad) return toast(obra.bad);
      const nu = !S.home;
      if (nu) {
        if (S.coins < 300) return toast('Te faltan ' + (300 - S.coins) + ' monedas');
        S.coins -= 300;
        S.home = 1;
      }
      S.lot = { ...obra.L };
      migrateHome();
      const L = S.lot,
        gn = garMove();
      endObra();
      for (let i = 0; i < 3; i++)
        setTimeout(() => {
          splashDust(L.x + Math.sin(i * 2.1) * 3, height(L.x, L.z), L.z + Math.cos(i * 2.1) * 3);
          tone(180, 0, 0.08, 0.16, 'square', 90);
        }, i * 170);
      [523, 659, 784, 1047].forEach((q, i) => tone(q, 0.5 + i * 0.12, 0.6, 0.1, 'triangle'));
      goal();
      save();
      say(
        nu ? 'Tu casa está lista' : 'Mudanza lista',
        nu
          ? 'Acércate a la puerta para entrar. Desde el Mapa vuelves cuando quieras.'
          : gn
            ? `Todo adentro sigue igual. ${gn} ${gn > 1 ? 'plantas no cabían y volvieron' : 'planta no cabía y volvió'} a ser semilla.`
            : 'Todo adentro sigue como lo dejaste, y el jardín se mudó contigo.',
        7,
      );
    }
    /* La Garza, el barco del capitán, y la llegada */
    const capB = new T.Group(),
      MOOR = { x: -8.3, z: PZ - 33, yaw: 0 },
      FLO = 0.86;
    {
      const h = hull('#2f7f8f', '#fff6dc');
      h.scale.set(1.95, 1.7, 2.05);
      capB.add(h);
      const W = [],
        wd = '#c98b4e',
        w2 = '#7a4a2e';
      for (let i = 0; i < 13; i++)
        W.push(
          P(
            box(i < 2 || i > 10 ? 1.7 : i < 3 || i > 9 ? 2.5 : 3, 0.1, 0.5),
            i % 2 ? wd : '#b97c42',
            0,
            FLO - 0.05,
            -3.15 + i * 0.52,
          ),
        );
      W.push(
        P(box(1.9, 1.7, 1.6), '#fff6dc', 0, FLO + 0.85, -1.7),
        P(box(2.4, 0.16, 2.2), '#e2583e', 0, FLO + 1.78, -1.6),
        P(box(2, 0.3, 1.7), '#ff7a5c', 0, FLO + 1.98, -1.65),
        P(box(0.75, 1.35, 0.08), w2, 0.5, FLO + 0.68, -0.88),
        P(ball(0.05, 6), '#ffd166', 0.24, FLO + 0.7, -0.82),
        P(cyl(0.07, 0.09, 4.6, 8), w2, 0, FLO + 3.2, -2.75),
        P(cyl(0.04, 0.04, 2.6, 6), w2, 0, FLO + 4.1, -2.72, 0, 0, Math.PI / 2),
        P(cyl(0.16, 0.16, 0.8, 10), '#3a4650', 0.62, FLO + 2.4, -2.1),
        P(cyl(0.19, 0.19, 0.12, 10), '#ffd166', 0.62, FLO + 2.8, -2.1),
      );
      for (const q of [-1, 1]) {
        W.push(
          P(new T.TorusGeometry(0.26, 0.08, 8, 18), '#ff5a4d', q * 1, FLO + 0.95, -1.7, 0, Math.PI / 2),
          P(ball(0.23, 8), '#ff8a3c', q * 1.95, 0.75, 0.6),
          P(ball(0.23, 8), '#ff8a3c', q * 1.95, 0.75, -1.2),
        );
      }
      W.push(
        P(box(0.7, 0.5, 0.6), '#a8754a', -0.95, FLO + 0.25, 0.55),
        P(box(0.74, 0.08, 0.64), '#7a4a2e', -0.95, FLO + 0.5, 0.55),
        P(cyl(0.3, 0.27, 0.62, 10), '#a8754a', 1.05, FLO + 0.31, 0.3),
        P(cyl(0.31, 0.31, 0.06, 10), '#2f4a52', 1.05, FLO + 0.42, 0.3),
        P(new T.TorusGeometry(0.24, 0.06, 6, 16), '#e9cf9a', 0.9, FLO + 0.05, 2.5, Math.PI / 2),
        P(new T.TorusGeometry(0.19, 0.06, 6, 16), '#e9cf9a', 0.9, FLO + 0.14, 2.5, Math.PI / 2),
      );
      capB.add(mk(W, OUT2));
      const wi = new T.Mesh(
        merge([
          P(box(0.5, 0.5, 0.06), '#fff', -0.45, FLO + 1.05, -0.88),
          P(box(0.06, 0.5, 0.7), '#fff', -0.96, FLO + 1.2, -1.1),
          P(box(0.06, 0.5, 0.7), '#fff', 0.96, FLO + 1.2, -1.1),
        ]),
        winMat,
      );
      capB.add(wi);
      const fg = new T.PlaneGeometry(1.1, 0.6, 8, 1);
      fg.translate(0.55, 0, 0);
      const fl = new T.Mesh(fg, new T.MeshToonMaterial({ color: 0xffd166, gradientMap: G3, side: T.DoubleSide }));
      fl.position.set(0, FLO + 5.1, -2.75);
      capB.add(fl);
      capB.userData.fl = fl;
      const lb = new T.Mesh(ball(0.15, 8), glowMat);
      lb.position.set(0, 2.05, 3.7);
      capB.add(lb, mk([P(cyl(0.04, 0.05, 0.6, 6), '#2f4a52', 0, 1.65, 3.7)], 0));
      scene.add(capB);
    }
    let viaje = null,
      tut = null,
      capY = 0;
    Object.assign(capB.position, { x: MOOR.x, y: 0, z: MOOR.z });
    const TIEN = V(SHOP.x, 0, SHOP.z),
      tArw = mk(
        [P(cone(0.34, 0.6, 14), '#ffd166', 0, 0, 0, Math.PI), P(cyl(0.12, 0.12, 0.5, 10), '#ffd166', 0, 0.5, 0)],
        OUT,
      );
    tArw.visible = false;
    scene.add(tArw);
    const enB = (x, z, y = 0) => {
      const a = capB.rotation.y,
        c = Math.cos(a),
        n = Math.sin(a);
      return V(capB.position.x + x * c + z * n, capB.position.y + y, capB.position.z - x * n + z * c);
    };
    const LIN = [
        [1, '¡Arriba, dormilón! Ya casi llegamos. Eso que ves es Lago Bruma.'],
        [6.4, 'Cuarenta años pesco aquí. Hay un pez tan viejo como yo: le dicen el Abuelo. Este bastón es culpa suya.'],
        [12.6, 'Mi rodilla ya no me deja perseguirlo. Por eso te traje a ti.'],
      ],
      VT = 18.5;
    function startViaje() {
      viaje = { t: 0, l: 0, go: 0 };
      tut = null;
      mode = 'viaje';
      boatOn = false;
      area = 'lago';
      pl.v = 0;
      $('hud').classList.add('cine');
      $('salta').hidden = false;
      $('salta').textContent = 'Saltar viaje';
      sailPos(0);
      $('menu').hidden = $('goal').hidden = true;
      cy = 0;
      cp = 0.2;
      viajePose();
      if (!S.who) ropa(false);
    }
    function sailPos(k) {
      const q = 1 - k,
        A = [27, -14],
        B = [8, 12],
        C2 = [-8.3, 22],
        D = [MOOR.x, MOOR.z],
        f = (i) => q * q * q * A[i] + 3 * q * q * k * B[i] + 3 * q * k * k * C2[i] + k * k * k * D[i],
        g = (i) => 3 * q * q * (B[i] - A[i]) + 6 * q * k * (C2[i] - B[i]) + 3 * k * k * (D[i] - C2[i]);
      capB.position.x = f(0);
      capB.position.z = f(1);
      capB.rotation.y = k > 0.985 ? 0 : Math.atan2(g(0), g(1));
    }
    function viajePose() {
      const v = viaje,
        t = U.time.value;
      capB.position.y = waterY(capB.position.x, capB.position.z);
      const c = enB(-0.62, 0.95, FLO);
      CAPI.x = c.x;
      CAPI.z = c.z;
      CAPI.sea = c.y;
      CAPI.talk = sayT > 0;
      if (v.jump === undefined) {
        const p = enB(0.45, 2, FLO);
        pl.x = p.x;
        pl.z = p.z;
        pl.y = p.y;
        const h = ward
          ? cy + 0.25 + Math.sin(t * 0.5) * 0.5
          : v.t < 13.5
            ? Math.atan2(c.x - p.x, c.z - p.z) + Math.sin(t * 0.5) * 0.2
            : capB.rotation.y + 0.6;
        pl.yaw = h;
        hero.rotation.y += adiff(h, hero.rotation.y) * 0.12;
        CAPI.yaw = Math.atan2(p.x - c.x, p.z - c.z);
      } else {
        const j = clamp(v.jump / 0.75),
          a = v.from;
        pl.x = lerp(a.x, -4.3, j);
        pl.z = lerp(a.z, PZ - 33, j);
        pl.y = lerp(a.y, DECK, j) + Math.sin(j * Math.PI) * 0.9;
        pl.yaw = Math.PI / 2;
        hero.rotation.y += adiff(pl.yaw, hero.rotation.y) * 0.2;
      }
      hero.position.set(pl.x, pl.y, pl.z);
    }
    function viajeStep(dt) {
      const v = viaje,
        t0 = v.t;
      v.t += dt;
      const k = clamp(v.t / VT),
        e = k < 0.75 ? k * 1.12 : 1 - (1 - 0.84) * Math.pow((1 - k) / 0.25, 1.75);
      sailPos(Math.min(1, e));
      if (v.l < LIN.length && v.t > LIN[v.l][0]) {
        say('Capitán Anselmo', LIN[v.l][1], 5.6);
        tone(196, 0, 0.12, 0.06, 'triangle');
        tone(165, 0.13, 0.14, 0.06, 'triangle');
        v.l++;
      }
      if (v.t < VT - 1.5 && (v.wk = (v.wk || 0) - dt) < 0) {
        v.wk = 0.3;
        const w = enB(0, -3.9);
        ring(w.x, w.z, 2.1, 2.2);
      }
      if (v.t < VT - 1 && (v.mt = (v.mt || 0) - dt) < 0) {
        v.mt = 0.42;
        tone(74, 0, 0.12, 0.045, 'triangle', 62);
      }
      if (t0 < VT && v.t >= VT) {
        tone(110, 0, 0.25, 0.16, 'triangle', 60);
        plop(0.3);
        say('Capitán Anselmo', 'Llegamos. Baja tú primero, que yo voy a mi paso.', 4);
      }
      if (v.t > VT + 1.1 && v.jump === undefined) {
        v.jump = 0;
        v.from = V(pl.x, pl.y, pl.z);
        tone(420, 0, 0.15, 0.08, 'triangle', 640);
      }
      if (v.jump !== undefined && (v.jump += dt) > 0.75) {
        tone(150, 0, 0.1, 0.12, 'triangle', 90);
        landPier();
      }
    }
    function landPier() {
      viaje = null;
      sailPos(1);
      mode = 'play';
      pl.x = -4.3;
      pl.z = PZ - 33;
      pl.y = DECK;
      pl.yaw = 0.5;
      pl.v = 0;
      cy = Math.PI - 0.2;
      cp = 0.3;
      snap();
      Object.assign(CAPI, { sea: 0, talk: 0, x: -2.6, z: PZ - 33.8, yaw: -1.2, sp: 0 });
      if (S.step < 1) S.step = 1;
      if (pet) {
        pet.x = pl.x + 1;
        pet.z = pl.z;
        pet.y = undefined;
        trail.length = 0;
      }
      startTut(1);
    }
    // pasos del tutorial: cada uno se cumple jugando
    const TUT = [
        0,
        {
          h: 'Camina',
          t: () =>
            phone
              ? 'Mueve la palanca de la izquierda. Arrastra en la pantalla para mirar alrededor.'
              : 'Usa W A S D o las flechas. Arrastra con el mouse para mirar alrededor.',
          c: 'Estira las piernas. El muelle aguanta… casi siempre.',
        },
        {
          h: 'Corre',
          t: () =>
            phone
              ? 'Empuja la palanca al fondo, o mantén la dirección un momento.'
              : 'Mantén la dirección un momento y arrancas a correr.',
          c: '¡Así! Yo corría igual, hace como mil años.',
        },
        {
          h: 'Lanza el anzuelo',
          t: () => `Párate mirando al agua. Mantén ${phone ? 'el botón' : 'E'} para cargar y suelta.`,
          c: 'La caña sale sola cuando estás cerca del agua. Vamos, lanza.',
        },
        {
          h: 'Espera la picada',
          t: () => `Cuando salga el signo “!”, ${phone ? 'toca el botón' : 'presiona E'} enseguida.`,
          c: 'Ahora paciencia. Mira el corcho.',
        },
        {
          h: 'Trae el pez',
          t: () => `Mantén ${phone ? 'el botón' : 'E'} para recoger. Si la barra se acerca al rojo, suelta un momento.`,
          c: '¡Picó! Recoge, y si jala duro, suelta.',
        },
        {
          h: 'Vende tu pez',
          t: () => 'Sigue el muelle hasta la tienda de Berta, donde está la flecha, y véndele tu pez.',
          c: '¡Buen pez! Berta, la nutria, lo compra. Ve tú adelante, que yo te alcanzo.',
        },
        {
          h: 'Abre el Mapa',
          t: () =>
            phone
              ? 'Toca el botón rojo Mapa: ahí viajas a otras islas y construyes tu casa.'
              : 'Toca Mapa o la tecla M: ahí viajas a otras islas y construyes tu casa.',
          c: 'Ya eres pescador. Toma 60 monedas para carnada, y este mapa.',
        },
      ],
      TN2 = 7;
    function startTut(k) {
      tut = { k: 0, d: 0, x: pl.x, z: pl.z, sold: 0, t: 0 };
      CAPI.ctl = { x: -2.2, z: PZ - 32.6, v: 1.3 };
      $('hud').classList.remove('cine');
      $('salta').hidden = false;
      $('salta').textContent = 'Saltar tutorial';
      $('menu').hidden = $('goal').hidden = true;
      tutGo(k);
    }
    function tutGo(k, re) {
      const q = TUT[k];
      tut.k = k;
      tut.t = 0;
      S.tut = k;
      $('tut').hidden = false;
      $('tut').innerHTML = `<small>Paso ${k} de ${TN2}</small><b>${q.h}</b><p>${q.t()}</p>`;
      if (k === 5) {
        sayT = 0;
        $('say').hidden = true;
      } else if (re !== 1) say('Capitán Anselmo', re || q.c, 7);
      if (k > 1 && !re) {
        tone(659, 0, 0.18, 0.09, 'triangle');
        tone(880, 0.1, 0.3, 0.09, 'triangle');
      }
      if (k === 6) CAPI.ctl = { x: -3.2, z: PZ + 7.6, v: 2.3 };
      if (k === 7) {
        if (!tut.paid && !S.tpay) {
          S.coins += 60;
          S.tpay = 1;
          tone(988, 0.2, 0.1, 0.1, 'square');
          tone(1319, 0.28, 0.3, 0.1, 'square');
        }
        tut.paid = 1;
        $('menu').hidden = false;
        $('hud').classList.add('solomapa');
      }
      goal();
      save();
    }
    function tutStep(dt) {
      const q = tut;
      tArw.visible = q.k === 6 && !panelOn;
      if (tArw.visible) {
        tArw.position.set(TIEN.x, height(TIEN.x, TIEN.z) + 2.9 + Math.sin(U.time.value * 3.4) * 0.22, TIEN.z);
        tArw.rotation.y = U.time.value * 1.6;
      }
      q.t += dt;
      if (q.k === 1) {
        q.d += pl.v * dt;
        if (q.d > 4 && q.t > 2.6) tutGo(2);
      } else if (q.k === 2) {
        if (pl.v > 6.4) q.run = 1;
        if (q.run && q.t > 1.6) tutGo(3);
      } else if (q.k === 3) {
        if (F && F.st === 'wait') tutGo(4);
      } else if (q.k === 4) {
        if (!F) tutGo(3, 'Tranquilo, eso le pasa a todos. Lanza otra vez y espera el “!”.');
        else if (F.st === 'reel') tutGo(5);
      } else if (q.k === 5) {
        if (mode === 'show') q.got = 1;
        else if (q.got) {
          if (mode === 'play') tutGo(6);
        } else if (!F) tutGo(3, 'Se fue, pero ya sabes cómo jala. Vamos con otro.');
      } else if (q.k === 6) {
        if (q.sold && !panelOn) tutGo(7);
        else if (!S.bag.length && !q.sold && !panelOn) tutGo(3, 1);
      } else if (q.k === 7) {
        if (view === 'mapa' && panelOn) q.map = 1;
        else if (q.map && !panelOn) tutEnd();
      }
    }
    function tutEnd(skip) {
      if (!S.tpay) {
        S.coins += 60;
        S.tpay = 1;
      }
      if (viaje) {
        landPier();
        $('say').hidden = true;
        sayT = 0;
      }
      tut = null;
      S.tut = 9;
      tArw.visible = false;
      CAPI.ctl = null;
      $('tut').hidden = $('salta').hidden = true;
      $('hud').classList.remove('cine', 'solomapa');
      $('menu').hidden = $('goal').hidden = false;
      goal();
      save();
      if (!skip)
        say(
          'Capitán Anselmo',
          'Con 300 monedas te haces una casa donde quieras, y Jacinta te vende semillas en la pradera. Si ves al Abuelo, dile que voy por mi remo.',
          9,
        );
      else {
        sayT = 0;
        $('say').hidden = true;
      }
      if (skip) toast('60 monedas para empezar. Repite el tutorial desde Ayuda cuando quieras', 4);
    }
    $('salta').addEventListener('click', () => {
      if (busy || panelOn) return;
      if (viaje) {
        if (viaje.jump === undefined) {
          viaje.t = VT + 1.1;
          $('say').hidden = true;
          sayT = 0;
        }
        return;
      }
      if (tut) tutEnd(1);
    });
    function repTut() {
      close();
      if (boatOn || area !== 'lago' || F) leaveArea();
      fade(() => {
        F = null;
        area = 'lago';
        startViaje();
      });
    }
    function capStep(dt) {
      const fl = capB.userData.fl,
        p = fl.geometry.attributes.position,
        t = U.time.value;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4 - t * 5) * 0.12 * p.getX(i));
      p.needsUpdate = true;
      capB.visible = area === 'lago';
      if (!viaje) {
        capB.position.set(MOOR.x, waterY(MOOR.x, MOOR.z), MOOR.z);
        capB.rotation.y = 0;
      }
      capB.rotation.z = Math.sin(t * 1.2) * 0.022;
      capB.rotation.x = Math.sin(t * 0.9) * 0.014;
      if (viaje) {
        if (!ward && !panelOn) viajeStep(dt);
        if (viaje) {
          viajePose();
          if (pet) pet.g.visible = false;
        }
      } else if (tut && mode !== 'title') tutStep(dt);
    }
    function viajeCam(dt) {
      const v = viaje,
        pt = innerWidth < innerHeight ? 1.45 : 1,
        t = v.t;
      let a, b;
      if (t < 6.2) {
        a = enB(-4.1 * pt + 0.25 * t, 6.4 * pt, 2.6);
        b = enB(-0.1, 0.6, 1.75);
      } else if (t < 12.4) {
        const q = (t - 6.2) / 6.2;
        a = enB(-4.8 + q * 1.4, -7.4 * pt, 5 + q * 0.7);
        b = enB(0.6, 7, 1.2);
      } else {
        a = V(1.5, DECK + 4.2, PZ - 24.5 + (pt - 1) * 7);
        b = V(lerp(capB.position.x, -6, 0.35), 1.9, lerp(capB.position.z, PZ - 33, 0.35));
      }
      const cut = v.c === undefined || (t >= 12.4 && v.c < 2) || (t >= 6.2 && v.c < 1);
      v.c = t < 6.2 ? 0 : t < 12.4 ? 1 : 2;
      const k = cut ? 1 : 1 - Math.exp(-dt * 5);
      cpos.lerp(a, k);
      v.b = cut || !v.b ? b.clone() : v.b.lerp(b, k);
      cam.position.copy(cpos);
      cam.lookAt(v.b);
    }

    MT = 1;
    const ROC = [
      [24, -2.7],
      [31, 2.6],
      [38, -2.4],
      [45, 2.5],
    ].map(([i, o], j) => {
      const p = RIO[i];
      return [p[0] - p[4] * o, p[1] + p[3] * o, 0.85 + 0.25 * (j % 3)];
    });
    const CAMP = { x: LGN.x + 4, z: LGN.z - 33.5 };
    let cueK = 0;
    const cueva = new T.Group();
    scene.add(cueva);
    {
      const rk = new T.IcosahedronGeometry(1, 1),
        W = [],
        wd = '#b17c4d',
        w2 = '#7a4a2e';
      ROC.forEach(([x, z, q], i) =>
        W.push(
          P(rk, '#98949c', x, 0.05, z, 0.3 * i, i, 0.2, q, q * 0.8, q * 0.95),
          P(rk, '#a9a5ad', x + q * 0.7, -0.15, z + q * 0.4, i, 0, 0, q * 0.5, q * 0.45, q * 0.5),
        ),
      );
      // puente en arco
      const an = Math.atan2(BRI.nx, BRI.nz),
        N = 17;
      for (let i = 0; i < N; i++) {
        const u = lerp(-BRI.L, BRI.L, (i + 0.5) / N),
          x = BRI.x + BRI.nx * u,
          z = BRI.z + BRI.nz * u,
          y = puente(x, z),
          sl = (-2.5 * Math.sin(((u / BRI.L) * Math.PI) / 2) * Math.PI) / 2 / BRI.L;
        W.push(
          ...at(
            [P(box(2.7, 0.12, ((BRI.L * 2) / N) * 1.02), i % 2 ? '#c08a58' : wd, 0, 0, 0, -Math.atan(sl))],
            x,
            y - 0.07,
            z,
            an,
          ),
        );
      }
      for (const q of [-1, 1])
        for (let i = 0; i < 8; i++) {
          const a = lerp(-BRI.L + 0.4, BRI.L - 0.4, i / 7),
            b = lerp(-BRI.L + 0.4, BRI.L - 0.4, (i + 1) / 7),
            f = (u) => [
              BRI.x + BRI.nx * u + BRI.nz * q * 1.25,
              puente(BRI.x + BRI.nx * u, BRI.z + BRI.nz * u),
              BRI.z + BRI.nz * u - BRI.nx * q * 1.25,
            ],
            A = f(a);
          W.push(P(cyl(0.07, 0.08, 1, 7), w2, A[0], A[1] + 0.42, A[2]));
          if (i < 7) {
            const B = f(b),
              l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
            W.push(
              ...at(
                [P(box(0.08, 0.1, l), wd, 0, 0, 0, -Math.asin((B[1] - A[1]) / l))],
                (A[0] + B[0]) / 2,
                (A[1] + B[1]) / 2 + 0.85,
                (A[2] + B[2]) / 2,
                an,
              ),
            );
          }
        }
      // campamento junto a la laguna
      const cy0 = height(CAMP.x, CAMP.z),
        tx = CAMP.x - 3.4,
        tz = CAMP.z - 1.6,
        ty = height(tx, tz) - 0.1;
      const te = prism(3.2, 2.2, 3.4);
      te.type = 'Lona';
      W.push(
        P(te, '#e8973a', tx, ty, tz, 0, 0.9),
        P(box(0.1, 1.5, 0.9), '#7a4a2e', tx + 1.35, ty + 0.75, tz + 1.07, 0, 0.9),
        P(cyl(0.18, 0.18, 1.7, 9), '#8b5c3a', CAMP.x + 1.9, cy0 + 0.2, CAMP.z + 0.3, Math.PI / 2, 0.4),
        P(cyl(0.18, 0.18, 1.5, 9), '#8b5c3a', CAMP.x - 0.4, cy0 + 0.2, CAMP.z + 2, Math.PI / 2, 1.7),
      );
      for (let i = 0; i < 8; i++)
        W.push(
          P(
            rk,
            '#9a96a0',
            CAMP.x + Math.cos(i * 0.785) * 0.62,
            cy0 + 0.05,
            CAMP.z + Math.sin(i * 0.785) * 0.62,
            i,
            0,
            0,
            0.2,
          ),
        );
      for (let i = 0; i < 3; i++)
        W.push(P(cyl(0.07, 0.07, 0.8, 7), w2, CAMP.x, cy0 + 0.14, CAMP.z, Math.PI / 2, i * 1.05));
      solids.push({ x: tx, z: tz, r: 1.6 }, { x: CAMP.x, z: CAMP.z, r: 0.7 });
      const pa = RIO[7],
        px = pa[0] - pa[4] * (pa[2] + 3),
        pz = pa[1] + pa[3] * (pa[2] + 3),
        py = height(px, pz);
      W.push(
        P(cyl(0.09, 0.11, 2, 7), w2, px, py + 0.9, pz),
        P(box(1.7, 0.42, 0.1), '#e9c48f', px, py + 1.6, pz, 0, 0.7),
        P(cone(0.28, 0.4, 4), '#e9c48f', px - 0.75, py + 1.6, pz + 0.63, 0, 0.7, Math.PI / 2, 1, 1, 0.3),
      );
      scene.add(mk(W, OUT));
      const f = fire.clone();
      f.position.set(CAMP.x, cy0 + 0.05, CAMP.z);
      f.scale.setScalar(0.8);
      scene.add(f);
      cueva.userData.f = f;
      // bóveda, estalactitas y cristales
      const g = new T.IcosahedronGeometry(1, 4),
        a = g.attributes.position,
        c0 = cuP(37, 0),
        keep = [];
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i),
          y = a.getY(i),
          z = a.getZ(i),
          k = 1 + 0.13 * (noise(x * 4 + 9, z * 4 + y * 3) - 0.5);
        a.setXYZ(i, c0[0] + x * 18.2 * k, Math.max(-1.2, y * 12.5 * k), c0[1] + z * 18.2 * k);
      }
      for (let i = 0; i < a.count; i += 3) {
        let ok = 0;
        const q = [0, 1, 2].map((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)]),
          mx = (q[0][0] + q[1][0] + q[2][0]) / 3,
          my = (q[0][1] + q[1][1] + q[2][1]) / 3,
          mz = (q[0][2] + q[1][2] + q[2][2]) / 3;
        if (!(cuD(mx, mz) < 26 && Math.abs(cuL(mx, mz)) < 5.2 && my < 8) && my > -1) ok = 1;
        if (ok) for (const v of [q[0], q[2], q[1]]) keep.push(...v);
      }
      const dg = new T.BufferGeometry();
      dg.setAttribute('position', new T.Float32BufferAttribute(keep, 3));
      dg.computeVertexNormals();
      const dc = [],
        dd = [];
      for (let i = 0; i < keep.length / 3; i++) {
        const q = C('#6b6584').lerp(C('#4a5676'), noise(keep[i * 3] * 0.3, keep[i * 3 + 2] * 0.3));
        dc.push(q.r, q.g, q.b);
        dd.push(keep[i * 3], keep[i * 3 + 1], keep[i * 3 + 2], 3.4);
      }
      dg.setAttribute('color', new T.Float32BufferAttribute(dc, 3));
      dg.setAttribute('dt', new T.Float32BufferAttribute(dd, 4));
      cueva.add(new T.Mesh(dg, toon2));
      const E = [];
      for (let i = 0; i < 34; i++) {
        const an = hash(i, 101) * TAU,
          q = 5 + hash(i, 102) * 11,
          [x, z] = cuP(37 + Math.cos(an) * q, Math.sin(an) * q),
          t = 12.1 * Math.sqrt(Math.max(0, 1 - (q / 18.2) ** 2)),
          l = 0.9 + hash(i, 103) * 2.4;
        if (cuD(x, z) < 24) continue;
        E.push(P(cone(0.16 + 0.16 * l, l, 7), i % 2 ? '#6b6584' : '#58607e', x, t - l * 0.45, z, Math.PI));
      }
      cueva.add(mk(E, 0));
      MT = 0;
      const K = [];
      for (let i = 0; i < 30; i++) {
        const an = 0.62 + hash(i, 104) * (TAU - 1.24) + Math.PI,
          q = 12.6 + hash(i, 105) * 3.6,
          [x, z] = cuP(37 + Math.cos(an) * q, Math.sin(an) * q);
        if (Math.hypot(x - chests[3].x, z - chests[3].z) < 2.2) continue;
        const y = height(x, z),
          n = 2 + ((hash(i, 106) * 3) | 0),
          cc = ['#b79bff', '#7fe8ff', '#ff9ee0'][i % 3];
        for (let j = 0; j < n; j++) {
          const e = 0.35 + hash(i, 107 + j) * 0.9;
          K.push(
            P(
              new T.OctahedronGeometry(0.32),
              cc,
              x + (j - 1) * 0.35,
              y + e * 0.55,
              z + (hash(j, i) - 0.5) * 0.7,
              (hash(i, j + 120) - 0.5) * 0.8,
              j,
              (hash(i, j + 130) - 0.5) * 0.8,
              e * 0.75,
              e * 2.4,
              e * 0.75,
            ),
          );
        }
        if (hash(i, 140) > 0.45) solids.push({ x, z, r: 0.7 });
      }
      for (let i = 0; i < 12; i++) {
        const an = hash(i, 151) * TAU,
          q = hash(i, 152) * 13,
          [x, z] = cuP(37 + Math.cos(an) * q, Math.sin(an) * q);
        if (cuD(x, z) < 26) continue;
        const t = 12 * Math.sqrt(1 - (q / 18.2) ** 2);
        K.push(
          P(new T.OctahedronGeometry(0.3), ['#7fe8ff', '#b79bff'][i % 2], x, t - 0.7, z, 0.2, i, 0.2, 0.8, 2.6, 0.8),
        );
      }
      const km = new T.MeshToonMaterial({
          vertexColors: true,
          gradientMap: G3,
          emissive: 0x6a5cff,
          emissiveIntensity: 0.55,
        }),
        kr = mk(K, 0, km);
      kr.castShadow = false;
      cueva.add(kr);
      cueva.userData.km = km;
      // marco de piedra en la boca
      MT = 1;
      const M = [];
      for (let i = 0; i < 13; i++) {
        const an = (i / 12) * Math.PI,
          [x, z] = cuP(2.6 + 0.8 * Math.sin(an), Math.cos(an) * 5.6);
        M.push(P(rk, i % 2 ? '#8c8aa3' : '#a19db4', x, Math.sin(an) * 6.4, z, i, i * 2, 0, 1.25 + 0.4 * hash(i, 160)));
      }
      scene.add(mk(M, OUT2));
      MT = 0;
    }
    const enCueva = () =>
      area === 'lago' && mode !== 'title' ? clamp((cuD(pl.x, pl.z) - 1) / 9) * (cueQ(pl.x, pl.z) < 2.5 ? 1 : 0) : 0;
    let rioT = 0,
      cueL = false;
    function rioStep(dt) {
      const t = U.time.value;
      cueK += (enCueva() - cueK) * (1 - Math.exp(-dt * 2.2));
      if (cueK < 0.003) cueK = 0;
      cueva.visible = area === 'lago' && Math.hypot(pl.x - cuP(20, 0)[0], pl.z - cuP(20, 0)[1]) < 95;
      cueva.userData.f.visible = area === 'lago';
      cueva.userData.f.children.forEach((m, i) =>
        m.scale.set(1 + 0.1 * Math.sin(t * 9 + i), 1 + 0.22 * Math.sin(t * 11 + i * 2), 1),
      );
      cueva.userData.km.emissiveIntensity = 0.38 + 0.24 * Math.sin(t * 1.3) + cueK * 0.3;
      const L = cueK > 0.25;
      if (L !== cueL && area === 'lago') {
        cueL = L;
        const p = L ? [cuP(47, 7), cuP(30, -11), cuP(37, 2)] : 0;
        lights.forEach((l, i) => {
          if (L) l.position.set(p[i][0], i === 2 ? 6.5 : 2.4, p[i][1]);
          else l.position.copy(lakeL[i]);
        });
      }
      if (cueK > 0) {
        sun.intensity *= 1 - 0.95 * cueK;
        hemi.intensity *= 1 - 0.55 * cueK;
        const c = C('#141b3a');
        hemi.color.lerp(C('#8f9be8'), cueK * 0.75);
        hemi.groundColor.lerp(C('#4a3f86'), cueK * 0.7);
        scene.fog.color.lerp(c, cueK);
        scene.fog.near = lerp(scene.fog.near, 14, cueK);
        scene.fog.far = lerp(scene.fog.far, 95, cueK);
        watU.amb.value.lerp(C('#4a62b8'), cueK * 0.8);
        watU.fogN.value = scene.fog.near;
        watU.fogF.value = scene.fog.far;
      }
      lights.forEach((l, i) => {
        if (L) {
          l.color.set(['#9a7bff', '#5fd8ff', '#ff9ee0'][i]);
          l.intensity = 34 * cueK;
          l.distance = 26;
        } else {
          l.color.set(0xffb45e);
          l.distance = 17;
        }
      });
      rain.visible = cueK < 0.3;
      if (area === 'lago' && (rioT -= dt) < 0) {
        rioT = 0.45;
        if (Math.hypot(pl.x - ROC[2][0], pl.z - ROC[2][1]) < 60)
          for (const [x, z, q] of ROC)
            if (Math.random() < 0.6) ring(x + (Math.random() - 0.5) * q, z + (Math.random() - 0.5) * q, q * 1.7, 1.1);
      }
      if (mode === 'play' && area === 'lago' && !viaje) {
        const g =
          cueK > 0.6
            ? 'cueva'
            : rioQ(pl.x, pl.z) < 8 && pl.x < -92
              ? Math.hypot(pl.x - LGN.x, pl.z - LGN.z) < 34
                ? 'laguna'
                : 'rio'
              : '';
        if (g && g !== lugar) {
          const n = { rio: 'Río Bruma', laguna: 'Laguna Escondida', cueva: 'Cueva de Cristal' }[g];
          if (!S.lug[g]) {
            S.lug[g] = 1;
            S.coins += 40;
            goal();
            save();
            toast(`Descubriste: ${n}. Ganas 40 monedas`, 4);
            [523, 659, 784, 1047].forEach((q, i) => tone(q, i * 0.1, 0.45, 0.1, 'triangle'));
          } else toast(n);
        }
        lugar = g;
      }
    }
    let lugar = '';
    // la corriente empuja hacia la laguna, más fuerte en los rápidos
    const corriente = (x, z) => {
      if (rioQ(x, z) > 0 || rioI > 62 || x > -84) return null;
      const p = RIO[rioI],
        k = p[2] < 5.7 ? 2.6 : 0.75;
      return [p[3] * k, p[4] * k];
    };
    /* Patinaje: el personaje lleva velocidad propia y la inercia manda */
    const pat = { on: 0, x: 0, z: 0, ph: 0, jy: 0, jv: 0, sp: 0, giro: 0, dx: 0, dz: 0, lean: 0, tr: 0, frena: 0 },
      cuch = [lL, lR].map(skateBlade);
    function skateBlade(l) {
        const m = mk(
          [
            P(box(0.05, 0.05, 0.36), '#c9d6dd', 0, -0.505, 0.05),
            P(box(0.022, 0.05, 0.42), '#f4fbff', 0, -0.545, 0.06),
            P(box(0.2, 0.05, 0.3), '#f7fbff', 0, -0.462, 0.045),
          ],
          0,
        );
        m.visible = false;
        l.add(m);
        return m;
    }
    const HN = phone ? 160 : 320,
      hue = new T.InstancedMesh(
        new T.PlaneGeometry(0.045, 1).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0xf7fdff, transparent: true, opacity: 0.62, depthWrite: false }),
        HN,
      );
    let hueI = 0;
    hue.frustumCulled = false;
    {
      const m = new T.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < HN; i++) hue.setMatrixAt(i, m);
    }
    scene.add(hue);
    noRefl.push(hue);
    {
      const g = [];
      for (const q of RAMP) {
        const w = new T.BufferGeometry(),
          v = (l, y, f) => [q.x + q.s * f + q.c * l, y, q.z + q.c * f - q.s * l],
          A = v(-1.7, 0.02, -2.6),
          B = v(1.7, 0.02, -2.6),
          D = v(-1.7, 1.17, 1.4),
          E = v(1.7, 1.17, 1.4),
          Fa = v(-1.7, 0, 1.4),
          H = v(1.7, 0, 1.4),
          t = [A, D, B, B, D, E, D, Fa, E, E, Fa, H, A, Fa, D, B, E, H].flat();
        w.setAttribute('position', new T.Float32BufferAttribute(t, 3));
        w.computeVertexNormals();
        g.push(P(w, '#e6f2fb'));
        for (const k of [-1, 1])
          g.push(
            P(cyl(0.05, 0.06, 1.7, 6), '#c9523a', ...v(k * 1.9, 0.8, 1.3)),
            P(ball(0.12, 8), '#ffd166', ...v(k * 1.9, 1.7, 1.3)),
          );
      }
      const m = mk(g, 0, toon2);
      m.visible = true;
      scene.add(m);
    }
    // copos: dieciséis en una ruta, con tiempo
    const COPOS = [],
      coG = new T.Group();
    scene.add(coG);
    let copT = -1,
      copN = 0;
    {
      const L = 16;
      for (let i = 0; i < L; i++) {
        const a = (i / L) * TAU,
          q = 1 + 0.0 * i,
          x = IX + 6 + Math.sin(a) * 31 * q,
          z = 6 + Math.sin(a * 2) * 19;
        COPOS.push({ x, z, on: 1 });
      }
      const g = merge(
          [0, 1, 2].flatMap((i) => [
            P(box(0.07, 0.86, 0.05), '#eafaff', 0, 0, 0, 0, 0, (i * Math.PI) / 3),
            ...[-1, 1].map((k) =>
              P(
                box(0.22, 0.06, 0.05),
                '#9fe3ff',
                Math.sin((i * Math.PI) / 3) * -0.3 * k,
                Math.cos((i * Math.PI) / 3) * 0.3 * k,
                0,
                0,
                0,
                (i * Math.PI) / 3,
              ),
            ),
          ]),
        ),
        m = new T.MeshBasicMaterial({ vertexColors: true });
      for (const c of COPOS) {
        c.m = new T.Mesh(g, m);
        c.m.position.set(c.x, 1.15, c.z);
        coG.add(c.m);
      }
    }
    const limpio = (x, z) =>
      iceD(x, z) < -2.5 &&
      Math.hypot(x - SHIP.x, z - SHIP.z) > 11 &&
      !solids.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1.4) &&
      !holes.some((o) => Math.hypot(o.x - x, o.z - z) < 2.4) &&
      !RAMP.some((o) => Math.hypot(o.x - x, o.z - z) < 4);
    let copOk = 0;
    function copStep(dt) {
      const on = area === 'hielo' && !G && !(S.cop > S.t);
      coG.visible = on;
      if (!on) {
        copT = -1;
        return;
      }
      if (!copOk) {
        copOk = 1;
        for (const c of COPOS) {
          for (let k = 0; k < 60 && !limpio(c.x, c.z); k++) {
            const a = k * 2.4,
              q = k * 0.45;
            const x = c.x + Math.cos(a) * q * 0.3,
              z = c.z + Math.sin(a) * q * 0.3;
            c.x = x;
            c.z = z;
          }
          c.m.position.set(c.x, 1.15, c.z);
          c.no = !limpio(c.x, c.z);
        }
      }
      const t = U.time.value;
      let left = 0;
      for (const c of COPOS) {
        c.m.visible = !!c.on && !c.no;
        if (!c.m.visible) continue;
        left++;
        c.m.rotation.y = t * 2 + c.x;
        c.m.position.y = 1.15 + Math.sin(t * 2.4 + c.z) * 0.12;
        if (pat.on && !panelOn && Math.hypot(c.x - pl.x, c.z - pl.z) < 1.25) {
          c.on = 0;
          left--;
          if (copT < 0) {
            copT = 60;
            copN = 0;
            toast('¡Copos! Atrápalos todos antes de que se acabe el tiempo', 3);
          }
          copN++;
          tone(620 + copN * 48, 0, 0.22, 0.12, 'triangle');
          tone(930 + copN * 72, 0.05, 0.25, 0.07, 'triangle');
          splashDust(c.x, 1, c.z);
        }
      }
      if (copT >= 0) {
        copT -= dt;
        const e = $('copos');
        e.hidden = false;
        e.innerHTML = `<b>${Math.max(0, Math.ceil(copT))}</b><span>Copos: ${copN} de ${copN + left}</span>`;
        if (left === 0) {
          const p = 80;
          S.coins += p;
          S.cop = S.t + 24;
          copT = -1;
          e.hidden = true;
          [659, 784, 988, 1319].forEach((q, i) => tone(q, i * 0.09, 0.4, 0.11, 'triangle'));
          goal();
          save();
          say('¡Todos los copos!', `Ganas ${p} monedas. Mañana habrá más.`, 6);
          COPOS.forEach((c) => (c.on = 1));
        } else if (copT < 0) {
          copT = -1;
          e.hidden = true;
          toast('Se derritieron. Inténtalo otra vez');
          COPOS.forEach((c) => (c.on = 1));
        }
      } else $('copos').hidden = true;
    }
    function saltar() {
      if (pat.jy > 0.02 || !pat.on) return;
      pat.jv = 4.6 + clamp(pat.sp / 11) * 1.3;
      pat.jy = 0.03;
      pat.spin = 0;
      pat.vuelta = 1;
      tone(330, 0, 0.18, 0.1, 'triangle', 620);
    }
    function patina(dt, l, ix, iy) {
      const air = pat.jy > 0.02;
      if (!pat.on) {
        pat.on = 1;
        pat.x = Math.sin(pl.yaw) * pl.v;
        pat.z = Math.cos(pl.yaw) * pl.v;
        if (!S.pat) {
          S.pat = 1;
          save();
          say(
            '¡Patines puestos!',
            phone
              ? 'Empuja la palanca para tomar impulso. Suelta y sigues deslizándote. Para frenar, empuja hacia atrás.'
              : 'Mantén la dirección para tomar impulso. Suelta y sigues deslizándote. Para frenar, ve hacia el lado contrario.',
            8,
          );
        }
      }
      let sp = Math.hypot(pat.x, pat.z);
      pat.frena = 0;
      if (!air) {
        if (l > 0.05) {
          const wx = (-Math.sin(cy) * iy + Math.cos(cy) * ix) / l,
            wz = (-Math.cos(cy) * iy - Math.sin(cy) * ix) / l,
            al = sp > 0.5 ? (pat.x * wx + pat.z * wz) / sp : 1;
          if (al < -0.45 && sp > 1.2) {
            const q = Math.max(0, sp - 13 * dt) / sp;
            pat.x *= q;
            pat.z *= q;
            pat.frena = 1;
          } else {
            const mx = 11.2 * l,
              a = (sp < 4 ? 9 : 5.2) * l;
            if (sp < mx || al < 0.6) {
              pat.x += wx * a * dt;
              pat.z += wz * a * dt;
            }
            const s2 = Math.hypot(pat.x, pat.z) || 1,
              k = 1 - Math.exp(-dt * (2.1 + (1 - clamp(s2 / 11)) * 2.4)),
              t = Math.min(s2, mx + 0.4);
            pat.x += (wx * t - pat.x) * k;
            pat.z += (wz * t - pat.z) * k;
          }
        }
        const q = Math.exp(-dt * (l > 0.05 ? 0.04 : F ? 3 : 0.62));
        pat.x *= q;
        pat.z *= q;
        if (l < 0.05 && sp < 1.1) {
          pat.x *= Math.exp(-dt * 3.5);
          pat.z *= Math.exp(-dt * 3.5);
        }
      }
      sp = Math.hypot(pat.x, pat.z);
      if (F || drill) {
        pat.x *= Math.exp(-dt * 8);
        pat.z *= Math.exp(-dt * 8);
      }
      const y0 = rampY(pl.x, pl.z),
        nx = pl.x + pat.x * dt,
        nz = pl.z + pat.z * dt,
        lib = (x, z) =>
          canStand(x, z) &&
          !(pat.jy > 0.35 ? solids.some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + 0.32) ** 2) : blocked(x, z)) &&
          (iceD(x, z) < 0 || ground(x, z) - ground(pl.x, pl.z) < 0.5) &&
          rampY(x, z) - y0 - pat.jy < 0.32;
      if (sp > 0.01) {
        if (lib(nx, nz)) {
          pl.x = nx;
          pl.z = nz;
        } else {
          const a = lib(nx, pl.z),
            b = lib(pl.x, nz);
          if (a) {
            pl.x = nx;
            pat.z *= -0.25;
          } else if (b) {
            pl.z = nz;
            pat.x *= -0.25;
          } else {
            pat.x *= -0.35;
            pat.z *= -0.35;
          }
          if (sp > 4) {
            tone(120, 0, 0.14, 0.13, 'triangle', 60);
            splashDust(pl.x + Math.sin(pl.yaw) * 0.4, 0.1, pl.z + Math.cos(pl.yaw) * 0.4);
          }
        }
      }
      // rampas y saltos
      const y1 = rampY(pl.x, pl.z);
      if (y0 > 0.55 && y1 === 0 && pat.jy < 0.05 && sp > 3) {
        pat.jy = y0;
        pat.jv = 1.6 + sp * 0.42;
        pat.spin = 0;
        pat.vuelta = sp > 5 ? 2 : 1;
        tone(300, 0, 0.25, 0.11, 'triangle', 760);
      }
      if (pat.jy > 0.001) {
        pat.jv -= 12.5 * dt;
        pat.jy += pat.jv * dt;
        pat.spin += dt;
        if (pat.jy <= y1) {
          pat.jy = 0;
          pat.giro = 0;
          tone(150, 0, 0.09, 0.14, 'triangle', 80);
          splashDust(pl.x, 0.08, pl.z);
          if (pat.spin > 0.75 && !G) {
            const c = pat.vuelta > 1 ? 6 : 2;
            if (!(pat.bo > U.time.value)) {
              pat.bo = U.time.value + 2.5;
              S.coins += c;
              goal();
              toast(pat.vuelta > 1 ? `¡Doble giro! ${c} monedas` : `¡Buen giro! ${c} monedas`, 1.6);
            }
          }
        }
      }
      pat.sp = sp;
      pl.v = sp;
      if (sp > 0.35) {
        const h = Math.atan2(pat.x, pat.z);
        pl.yaw += adiff(h, pl.yaw) * (1 - Math.exp(-dt * 8));
        if (dragT <= 0 && l > 0.05 && !pat.frena) cy += adiff(pl.yaw + Math.PI, cy) * (1 - Math.exp(-dt * 1.25));
      } else if (l > 0.05)
        pl.yaw +=
          adiff(Math.atan2(-Math.sin(cy) * iy + Math.cos(cy) * ix, -Math.cos(cy) * iy - Math.sin(cy) * ix), pl.yaw) *
          (1 - Math.exp(-dt * 6));
      // huellas en el hielo
      const o = pat.ph;
      pat.ph += dt * (l > 0.05 && !air ? 1.5 + sp * 0.32 : 0.0);
      if (Math.floor(o / Math.PI) !== Math.floor(pat.ph / Math.PI) && l > 0.05 && !air)
        raspa(0.05 + 0.05 * clamp(sp / 9));
      pat.tr += sp * dt;
      if (pat.tr > 0.42 && pat.jy < 0.02 && y1 === 0 && sp > 0.6) {
        const L = pat.tr + 0.04;
        pat.tr = 0;
        for (const k of [-1, 1]) {
          const a = pl.yaw,
            x = pl.x + Math.cos(a) * 0.13 * k - (Math.sin(a) * L) / 2,
            z = pl.z - Math.sin(a) * 0.13 * k - (Math.cos(a) * L) / 2;
          hue.setMatrixAt(
            hueI++ % HN,
            M4.compose(V(x, 0.02, z), Q4.setFromAxisAngle(UP, a), V(pat.frena ? 3 : 1, 1, L)),
          );
        }
        hue.instanceMatrix.needsUpdate = true;
      }
      if (pat.frena && (pat.fx = (pat.fx || 0) - dt) < 0) {
        pat.fx = 0.07;
        splashDust(pl.x, 0.05, pl.z);
        raspa(0.09);
      }
    }
    function raspa(v) {
      if (!ac || S.mute || !audio.buf) return;
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        n = ac.currentTime;
      s.buffer = audio.buf;
      f.type = 'highpass';
      f.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, n);
      g.gain.linearRampToValueAtTime(v, n + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0004, n + 0.26);
      s.connect(f).connect(g).connect(master);
      s.start(n, Math.random());
      s.stop(n + 0.3);
    }
    function posePat(dt) {
      const on = pat.on && area === 'hielo' && mode !== 'foto' && !ward;
      cuch.forEach((m) => (m.visible = !!on));
      hue.visible = area === 'hielo';
      if (!on) return;
      const y = rampY(pl.x, pl.z),
        go = clamp(pat.sp / 9),
        air = pat.jy > 0.02;
      hero.position.y += 0.075 + (air ? pat.jy - y : 0);
      const w = adiff(hero.rotation.y, pat.ya || 0) / Math.max(dt, 0.008);
      pat.ya = hero.rotation.y;
      pat.lean += (clamp(w * 0.09, -0.42, 0.42) * go - pat.lean) * (1 - Math.exp(-dt * 6));
      if (F || mode === 'show') {
        hero.rotation.z = 0;
        return;
      }
      if (air) {
        const q = clamp(pat.spin / (pat.vuelta > 1 ? 1.05 : 0.72));
        hero.rotation.y = pl.yaw + sm(q) * TAU * pat.vuelta;
        pat.ya = pl.yaw;
      }
      skateStride(localRig, hero, pat, air, rodHand);
    }
    function skateStride({ to: torso, hd: head, a1: aL, a2: aR, l1: lL, l2: lR, joints: jL }, hero, pat, air, rodHand) {
      const go = clamp(pat.sp / 9), s = Math.sin(pat.ph), e = clamp(pat.sp / 2.5);
      if (air) {
        aL.rotation.set(-0.5, 0, -0.55);
        aR.rotation.set(-0.5, 0, 0.55);
        lL.rotation.set(0.12, 0, -0.04);
        lR.rotation.set(-0.12, 0, 0.04);
        jL[0].value = jL[1].value = 0.35;
        jL[2].value = jL[3].value = -1.5;
        torso.rotation.set(0.04, 0, 0);
        hero.rotation.z = 0;
        return;
      }
      hero.rotation.z = pat.lean;
      if (pat.frena) {
        lL.rotation.set(-0.3, 0.7, 0.12);
        lR.rotation.set(0.25, 0.7, -0.12);
        jL[0].value = 0.45;
        jL[1].value = 0.5;
        torso.rotation.set(-0.12, 0.3, 0);
        aL.rotation.set(-0.4, 0, 1);
        aR.rotation.set(-0.4, 0, -1);
        return;
      }
      // empuje alterno: una pierna se abre atrás mientras la otra se dobla
      const a = Math.max(0, s) * e,
        b = Math.max(0, -s) * e;
      lL.rotation.set(a * 0.75 - 0.12 * e, a * 0.35, a * 0.42);
      lR.rotation.set(b * 0.75 - 0.12 * e, -b * 0.35, -b * 0.42);
      jL[0].value = 0.1 + (1 - a) * 0.5 * e;
      jL[1].value = 0.1 + (1 - b) * 0.5 * e;
      torso.rotation.set((0.12 + 0.24 * go) * e, s * 0.22 * e, -s * 0.1 * e);
      torso.position.y = 0.44 - 0.05 * e + Math.abs(s) * 0.025 * e;
      head.rotation.set(-(0.1 + 0.2 * go) * e, -s * 0.16 * e, 0);
      aL.rotation.set(s * 0.85 * e, 0, 0.2 + 0.28 * e);
      aR.rotation.set(-s * 0.85 * e, 0, -0.2 - 0.28 * e);
      jL[2].value = -0.35 - 0.25 * e;
      jL[3].value = rodHand ? 0 : -0.35 - 0.25 * e;
    }
    /* Nadar y bucear en Puerto Marea */
    const nad = { on: 0, y: 0, vy: 0, ox: 1, ph: 0, sp: 0, pi: 0, t: 0, x: 0, z: 0, av: 0 },
      bajoN = () => nad.on && nad.y < -0.55,
      FONDO = {
        ancla: 'Ancla dorada',
        brujula: 'Brújula de bronce',
        catalejo: 'Catalejo',
        copa: 'Copa de plata',
        medallon: 'Medallón con calavera',
        botella: 'Botella con un mapa',
      };
    const oxMax = () => (S.tanq ? 75 : 32),
      hondura = (x, z) => -height(x, z),
      nadable = (x, z) => {
        const u = x - PX;
        return u > -66 && u < 60 && z > -80 && height(x, z) < -0.3;
      };
    hero.rotation.order = 'YXZ';
    const fon = new T.Group();
    fon.position.x = PX;
    port.add(fon);
    fon.position.x = 0;
    const arrX = [];
    const lejos = (u, z) => Math.abs(u - 4) > 4.2 && Math.hypot(u - SDK.x, z - SDK.z) > 9 && portBase(u, z) < -2.4;
    const pBus = (i, a, b) => {
      for (let k = 0; k < 40; k++) {
        const u = -58 + hash(i * 3 + k, a) * 112,
          z = -12 - hash(i * 5 + k, b) * 56;
        if (lejos(u, z)) return [u, portBase(u, z), z];
      }
      return [-40, portBase(-40, -40), -40];
    };
    {
      MT = 0;
      const W = [],
        CC = ['#ff7a6b', '#ff9ecb', '#b78cf2', '#ffb347', '#5fd6c9', '#ffd84d'];
      for (let i = 0; i < (phone ? 46 : 84); i++) {
        const [u, y, z] = pBus(i, 201, 202),
          c = CC[i % 6],
          s = 0.7 + hash(i, 203) * 0.9,
          k = i % 4;
        if (k === 0)
          for (let j = 0; j < 6; j++) {
            const a = j * 1.05,
              h = (0.5 + hash(i, j + 210) * 0.7) * s;
            W.push(
              P(
                cyl(0.05 * s, 0.09 * s, h, 6),
                c,
                u + Math.cos(a) * 0.18 * s,
                y + h / 2,
                z + Math.sin(a) * 0.18 * s,
                Math.sin(a) * 0.45,
                0,
                -Math.cos(a) * 0.45,
              ),
              P(
                ball(0.075 * s, 6),
                '#fff1dc',
                u + Math.cos(a) * (0.18 * s + h * 0.215),
                y + h * 0.95,
                z + Math.sin(a) * (0.18 * s + h * 0.215),
              ),
            );
          }
        if (k === 1) {
          W.push(P(ball(0.42 * s, 12), c, u, y + 0.22 * s, z, 0, 0, 0, 1, 0.72, 1));
          for (let j = 0; j < 7; j++)
            W.push(
              P(
                new T.TorusGeometry(0.4 * s * Math.sin(0.3 + j * 0.18), 0.02, 4, 14),
                '#ffffff',
                u,
                y + 0.22 * s + 0.29 * s * Math.cos(0.3 + j * 0.18),
                z,
                Math.PI / 2,
              ),
            );
        }
        if (k === 2)
          for (let j = 0; j < 3; j++)
            W.push(
              P(
                cyl(0.5 * s - 0.1 * j, 0.12 * s, 0.12, 12),
                c,
                u + (j - 1) * 0.22 * s,
                y + 0.25 * s + j * 0.3 * s,
                z + (hash(i, j) - 0.5) * 0.3,
                0.12 * j,
                0,
                0.1 * (j - 1),
              ),
              P(cyl(0.06, 0.09, 0.3 * s, 6), c, u + (j - 1) * 0.15 * s, y + 0.1 * s + j * 0.28 * s, z),
            );
        if (k === 3)
          for (let j = 0; j < 5; j++) {
            const h = (0.5 + 0.35 * (j % 3)) * s,
              a = j * 1.25;
            W.push(
              P(cyl(0.1 * s, 0.13 * s, h, 8), c, u + Math.cos(a) * 0.2 * s, y + h / 2, z + Math.sin(a) * 0.2 * s),
              P(
                cyl(0.07 * s, 0.07 * s, 0.03, 8),
                '#5b2f52',
                u + Math.cos(a) * 0.2 * s,
                y + h + 0.005,
                z + Math.sin(a) * 0.2 * s,
              ),
            );
          }
      }
      MT = 1;
      const rk = new T.IcosahedronGeometry(1, 1);
      for (let i = 0; i < (phone ? 26 : 46); i++) {
        const [u, y, z] = pBus(i, 221, 222),
          q = 0.35 + hash(i, 223) * 1.3;
        W.push(P(rk, '#8d93a0', u, y + q * 0.15, z, i, i * 2, 0, q, q * 0.7, q));
      }
      // barquito hundido
      const bu = -34,
        bz0 = -46,
        by = portBase(bu, bz0),
        wd = '#7d5a3e',
        B = [P(box(2.6, 0.16, 8), wd, 0, 0.3, 0)];
      for (const q of [-1, 1])
        for (let i = 0; i < 4; i++)
          B.push(
            P(
              box(0.14, 0.42, 7.6 - i * 0.5),
              i % 2 ? '#8b6547' : wd,
              q * (1.25 + i * 0.14),
              0.55 + i * 0.42,
              i % 2 ? 0.2 : -0.2,
            ),
          );
      for (let i = 0; i < 6; i++) B.push(P(box(3.1, 0.14, 0.18), '#6b4a2c', 0, 0.45 + ((0.05 * i) % 2), -3 + i * 1.2));
      B.push(
        P(cyl(0.12, 0.16, 5, 8), '#6b4a2c', 0, 2.4, 0.6, 0.5),
        P(cyl(0.07, 0.07, 2.6, 6), '#6b4a2c', 0, 3.4, 1.2, 0, 0, Math.PI / 2),
        P(box(2.2, 1.3, 1.7), '#8b6547', 0, 1.2, -2.7),
        P(box(0.7, 0.6, 0.1), '#1f2f38', 0, 1.35, -1.83),
        P(box(2.4, 0.12, 1.9), '#6f4a34', 0.2, 1.9, -2.7, 0, 0, 0.12),
      );
      W.push(...at(B, bu, by - 0.35, bz0, 0.6));
      arrX.push([bu, bz0]);
      // columnas de una ciudad vieja
      for (let i = 0; i < 7; i++) {
        const u = 26 + (i % 4) * 4.2,
          z = -40 - (i > 3 ? 6 : 0),
          y = portBase(u, z),
          h = [2.8, 1.2, 3.4, 0.7, 2.1, 3, 1.5][i];
        W.push(
          P(cyl(0.42, 0.46, h, 12), '#c9c3b4', u, y + h / 2, z),
          P(box(1.15, 0.24, 1.15), '#d8d2c2', u, y + 0.1, z),
        );
        if (h > 2) W.push(P(box(1.2, 0.26, 1.2), '#d8d2c2', u, y + h + 0.1, z));
      }
      W.push(P(cyl(0.42, 0.42, 3, 12), '#c9c3b4', 31, portBase(31, -36) + 0.35, -36, Math.PI / 2, 0.8));
      fon.add(mk(W, 0));
      MT = 0;
    }
    // algas que se mecen
    {
      const L = [];
      for (let i = 0; i < (phone ? 90 : 210); i++) {
        const [u, y, z] = pBus(i, 231, 232);
        L.push([u, y, z, i]);
      }
      const g = new T.PlaneGeometry(0.26, 1.9, 1, 7);
      g.translate(0, 0.95, 0);
      const c = [],
        a = C('#1f7f5e'),
        b = C('#9fdc6a'),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = p.getY(i) / 1.9,
          q = a.clone().lerp(b, k);
        c.push(q.r, q.g, q.b);
        p.setX(i, p.getX(i) * (1 - k * 0.75));
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide });
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.time;
        s.vertexShader =
          'uniform float uT;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            'vec3 transformed=position;vec3 ip=instanceMatrix[3].xyz;float k=position.y*position.y*.16;transformed.x+=sin(uT*1.3+ip.x*.6+position.y*1.7)*k;transformed.z+=cos(uT*1.05+ip.z*.5+position.y*1.4)*k;',
          );
      };
      const im = new T.InstancedMesh(g, m, L.length);
      L.forEach(([u, y, z, i], j) =>
        im.setMatrixAt(j, M4.compose(V(u, y - 0.05, z), Q4.setFromAxisAngle(UP, i), V(1, 0.6 + hash(i, 233) * 1.1, 1))),
      );
      im.frustumCulled = false;
      fon.add(im);
    }
    // cosas para recoger: almejas, ostras con perla y seis objetos únicos
    const REC = [];
    {
      MT = 0;
      const alG = merge([
        P(ball(0.17, 8), '#f0c9a4', 0, 0.06, 0, 0, 0, 0, 1.2, 0.5, 1),
        P(ball(0.17, 8), '#d99f78', 0, 0.12, 0.02, -0.3, 0, 0, 1.2, 0.4, 1),
      ]);
      for (let i = 0; i < 14; i++) {
        const [u, y, z] = pBus(i, 241, 242),
          m = new T.Mesh(alG, toon);
        m.position.set(u, y + 0.05, z);
        m.rotation.y = i;
        fon.add(m);
        REC.push({ k: 'almeja', id: 'a' + i, u, y, z, m });
      }
      for (let i = 0; i < 7; i++) {
        const [u, y, z] = pBus(i, 251, 252),
          g = new T.Group(),
          lo = mk(
            [
              P(ball(0.55, 12), '#7d6fae', 0, 0.12, 0, 0, 0, 0, 1.15, 0.42, 0.95),
              P(ball(0.46, 12), '#f7c9d6', 0, 0.24, 0, 0, 0, 0, 1.1, 0.3, 0.9),
            ],
            0,
          ),
          up = new T.Group(),
          pe = new T.Mesh(
            ball(0.15, 14),
            new T.MeshToonMaterial({ color: 0xffffff, gradientMap: G3, emissive: 0xbfd8ff, emissiveIntensity: 0.45 }),
          );
        up.add(mk([P(ball(0.55, 12), '#8f80c4', 0, 0.05, 0.5, 0, 0, 0, 1.15, 0.42, 0.95)], 0));
        up.position.set(0, 0.24, -0.5);
        pe.position.set(0, 0.42, 0.08);
        g.add(lo, up, pe);
        g.position.set(u, y, z);
        g.rotation.y = i * 1.7;
        fon.add(g);
        REC.push({ k: 'perla', id: 'p' + i, u, y, z, m: g, up, pe });
      }
      const OB = {
          ancla: [
            P(cyl(0.05, 0.05, 0.9, 8), '#ffd166', 0, 0.5, 0),
            P(new T.TorusGeometry(0.1, 0.03, 6, 14), '#ffd166', 0, 1, 0),
            P(box(0.5, 0.07, 0.07), '#ffd166', 0, 0.82, 0),
            P(new T.TorusGeometry(0.3, 0.05, 7, 16, Math.PI), '#ffd166', 0, 0.36, 0, 0, 0, Math.PI),
          ],
          brujula: [
            P(cyl(0.26, 0.26, 0.1, 18), '#c98a3c', 0, 0.3, 0, 0.9),
            P(cyl(0.21, 0.21, 0.11, 18), '#fff6dc', 0, 0.31, 0.01, 0.9),
            P(cone(0.04, 0.2, 4), '#e2473a', 0, 0.38, 0.07, 2.4),
          ],
          catalejo: [
            P(cyl(0.07, 0.07, 0.35, 10), '#c98a3c', 0, 0.3, 0, 0, 0, 1.2),
            P(cyl(0.1, 0.1, 0.35, 10), '#7a4a2e', -0.3, 0.19, 0, 0, 0, 1.2),
          ],
          copa: [
            P(
              lathe([
                [0, 0],
                [0.16, 0.02],
                [0.05, 0.08],
                [0.04, 0.25],
                [0.18, 0.34],
                [0.2, 0.55],
                [0.17, 0.55],
                [0.14, 0.36],
                [0, 0.3],
              ]),
              '#dfe8ec',
              0,
              0.05,
              0,
            ),
          ],
          medallon: [
            P(cyl(0.24, 0.24, 0.06, 20), '#ffd166', 0, 0.32, 0, 1.2),
            P(ball(0.1, 10), '#fff6dc', 0, 0.36, 0.05),
            P(ball(0.025, 5), '#22181a', -0.035, 0.37, 0.14),
            P(ball(0.025, 5), '#22181a', 0.035, 0.37, 0.14),
          ],
          botella: [
            P(cyl(0.12, 0.12, 0.38, 12), '#7fd0b0', 0, 0.25, 0, 0, 0, 1.1),
            P(cyl(0.05, 0.07, 0.18, 8), '#7fd0b0', -0.26, 0.38, 0, 0, 0, 1.1),
            P(cyl(0.07, 0.07, 0.28, 8), '#f7e6c4', 0, 0.25, 0, 0, 0, 1.1),
            P(cyl(0.05, 0.05, 0.08, 8), '#a8754a', -0.35, 0.42, 0, 0, 0, 1.1),
          ],
        },
        SI = {
          ancla: [-32, -49],
          brujula: [31.5, -43.4],
          catalejo: [-52, -30],
          copa: [41, -46],
          medallon: [-12, -63],
          botella: [12, -60],
        };
      for (const k in OB) {
        const [u, z] = SI[k],
          y = portBase(u, z),
          m = mk(OB[k], OUT);
        m.position.set(u, y + 0.15, z);
        fon.add(m);
        REC.push({ k: 'obj', id: k, u, y: y + 0.15, z, m });
      }
    }
    // vida marina: cardúmenes, tortuga y raya
    const card = [];
    {
      MT = 0;
      const L = [
        ['#ffb13b', '#fff6dc', '#e2583e'],
        ['#3f8fe0', '#cfeaff', '#ffd84d'],
        ['#ff7fb0', '#ffe3ee', '#8a4fd0'],
      ];
      for (let c = 0; c < 3; c++) {
        const q = L[c],
          g = merge([
            P(ball(0.16, 10), q[0], 0, 0, 0, 0, 0, 0, 0.45, 0.8, 1.35),
            P(ball(0.1, 8), q[1], 0, -0.03, 0.05, 0, 0, 0, 0.5, 0.7, 1.4),
            P(cone(0.13, 0.16, 4), q[2], 0, 0, -0.26, Math.PI / 2, 0, 0, 0.35, 1, 1),
            P(cone(0.07, 0.12, 4), q[2], 0, 0.14, -0.02, -0.4, 0, 0, 0.4, 1, 1),
            P(ball(0.022, 5), '#22181a', 0.06, 0.03, 0.15),
            P(ball(0.022, 5), '#22181a', -0.06, 0.03, 0.15),
          ]);
        const n = phone ? 9 : 16,
          im = new T.InstancedMesh(g, toon, n);
        im.frustumCulled = false;
        fon.add(im);
        card.push({ im, n, u: [-30, 18, -8][c], z: [-34, -30, -54][c], p: c * 2.1 });
      }
    }
    const tort = new T.Group(),
      raya = new T.Group();
    {
      MT = 0;
      tort.add(
        mk(
          [
            P(ball(0.6, 14), '#4f8f56', 0, 0.08, 0, 0, 0, 0, 1, 0.5, 1.2),
            P(ball(0.56, 12), '#e8d9a0', 0, -0.03, 0, 0, 0, 0, 1, 0.35, 1.18),
            ...[
              [0, 0],
              [0.28, 0.2],
              [-0.28, 0.2],
              [0.28, -0.25],
              [-0.28, -0.25],
              [0, 0.42],
              [0, -0.45],
            ].map(([x, z]) =>
              P(cyl(0.15, 0.17, 0.05, 6), '#7fbf6a', x, 0.36 - Math.abs(x) * 0.25 - Math.abs(z) * 0.13, z),
            ),
            P(ball(0.2, 10), '#7fb86a', 0, 0.06, 0.84, 0, 0, 0, 0.9, 0.85, 1.15),
            P(ball(0.03, 6), '#1a1a1f', 0.12, 0.12, 0.95),
            P(ball(0.03, 6), '#1a1a1f', -0.12, 0.12, 0.95),
          ],
          OUT,
        ),
      );
      const al = [-1, 1].map((q) => {
        const g = new T.Group();
        g.add(mk([P(ball(0.34, 9), '#7fb86a', q * 0.36, 0, 0, 0, q * 0.5, 0, 1.25, 0.16, 0.5)], OUT));
        g.position.set(q * 0.42, 0, 0.42);
        tort.add(g);
        return g;
      });
      tort.userData.al = al;
      const w = [];
      const sh = new T.BufferGeometry(),
        pt = [];
      const f = (x, z) => [x, 0.1 * (1 - Math.abs(x) / 1.3) * (1 - Math.abs(z) / 1.1), z];
      for (const q of [-1, 1])
        for (const [a, b, c] of [
          [
            [0, 0.9],
            [1.35, 0],
            [0, 0],
          ],
          [
            [0, 0],
            [1.35, 0],
            [0, -0.8],
          ],
        ]) {
          const t = [a, b, c].map(([x, z]) => f(x * q, z));
          pt.push(...(q > 0 ? t : t.reverse()).flat());
        }
      sh.setAttribute('position', new T.Float32BufferAttribute(pt, 3));
      sh.computeVertexNormals();
      raya.add(
        mk(
          [
            P(sh, '#5f7f9c'),
            P(ball(0.3, 10), '#6f90ad', 0, 0.05, 0.2, 0, 0, 0, 1, 0.45, 1.8),
            P(cyl(0.025, 0.01, 1.6, 5), '#4f6b85', 0, 0.03, -1.5, Math.PI / 2),
            P(ball(0.035, 6), '#101a24', 0.14, 0.16, 0.6),
            P(ball(0.035, 6), '#101a24', -0.14, 0.16, 0.6),
          ],
          0,
          toon2,
        ),
      );
      fon.add(tort, raya);
    }
    // la superficie vista desde abajo, rayos de luz y burbujas
    const techo = new T.Mesh(
      new T.PlaneGeometry(130, 130).rotateX(Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: U.time, amb: watU.amb },
        vertexShader:
          'varying vec3 w;varying vec2 l;void main(){l=position.xz;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `varying vec3 w;varying vec2 l;uniform float time;uniform vec3 amb;${NOISE}void main(){vec2 q=w.xz*.42;float a=vn(q+vec2(time*.5,time*.3)),b=vn(q*1.35-vec2(time*.4,-time*.35)+9.);float c=pow(1.-abs(a-b),9.);vec3 k=mix(vec3(.2,.66,.72),vec3(.95,1.,.96),c)*amb*1.15;gl_FragColor=vec4(k,(.5+.5*c)*smoothstep(52.,12.,length(l)));
 #include <colorspace_fragment>
 }`,
      }),
    );
    techo.visible = false;
    techo.renderOrder = 5;
    scene.add(techo);
    const rayos = [];
    {
      const g = new T.PlaneGeometry(1.5, 11);
      g.translate(0, -5.5, 0);
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: { o: { value: 0.2 } },
        vertexShader:
          'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float o;void main(){float a=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*pow(u.y,1.4);gl_FragColor=vec4(vec3(.7,.95,1.)*a*o,1.);}',
      });
      for (let i = 0; i < 9; i++) {
        const q = new T.Mesh(g, m);
        q.visible = false;
        q.renderOrder = 6;
        scene.add(q);
        rayos.push(q);
      }
    }
    const burb = Array.from({ length: 34 }, () => {
      const m = new T.Mesh(
        ball(0.05, 7),
        new T.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.75 }),
      );
      m.visible = false;
      scene.add(m);
      return m;
    });
    let buI = 0;
    const soltar = (x, y, z, n = 1, k = 1) => {
      for (let i = 0; i < n; i++) {
        const m = burb[buI++ % 34];
        m.position.set(x + (Math.random() - 0.5) * 0.25 * k, y, z + (Math.random() - 0.5) * 0.25 * k);
        m.scale.setScalar(0.5 + Math.random() * 1.3);
        m.userData.p = Math.random() * 9;
        m.visible = true;
      }
    };
    noRefl.push(fon, techo, ...rayos, ...burb);
    function alAgua(x, z, y = 0.4, vy = 1.6) {
      boatOn = false;
      nad.on = 1;
      nad.sp = nad.pi = nad.ph = nad.depthBlend = 0;
      nad.x = nad.z = 0;
      pl.x = x;
      pl.z = z;
      nad.y = y;
      nad.vy = vy;
      nad.ox = oxMax();
      nad.t = 0;
      nad.cae = y > 0.1;
      trail.length = 0;
      if (!S.nad) {
        S.nad = 1;
        save();
        setTimeout(
          () =>
            nad.on &&
            say(
              '¡Al agua!',
              phone
                ? 'Con la palanca nadas. Mantén el botón Bucear para bajar; al soltarlo subes solo. Vigila el aire.'
                : 'Nadas con las mismas teclas. Mantén E para bajar; al soltarla subes solo. Vigila el aire.',
              9,
            ),
          900,
        );
      }
    }
    const borde = () => {
      if (area !== 'puerto' || !onDeck(pl.x, pl.z)) return null;
      for (let d = 1; d < 3.4; d += 0.4) {
        const x = pl.x + Math.sin(pl.yaw) * d,
          z = pl.z + Math.cos(pl.yaw) * d;
        if (!onDeck(x, z) && height(x, z) < -1.2) return [x + Math.sin(pl.yaw) * 0.8, z + Math.cos(pl.yaw) * 0.8];
      }
      return null;
    };
    const alMuelle = () => {
      let b = null,
        m = 2.6;
      for (let a = 0; a < TAU; a += 0.3)
        for (let d = 0.5; d < 2.7; d += 0.4) {
          const x = pl.x + Math.cos(a) * d,
            z = pl.z + Math.sin(a) * d;
          if (d < m && onDeck(x, z)) {
            m = d;
            b = [x + Math.cos(a) * 0.6, z + Math.sin(a) * 0.6];
          }
        }
      return b && onDeck(b[0], b[1]) ? b : b;
    };
    function salirAgua(x, z, y) {
      nad.on = 0;
      hero.rotation.x = 0;
      hero.rotation.z = 0;
      pl.x = x;
      pl.z = z;
      pl.y = y ?? ground(x, z);
      pl.v = 0;
      $('aire').hidden = true;
      splash(x, z, 8, 0.7);
      plop(0.2);
    }
    function nada(dt, l, ix, iy) {
      if (nad.cae) {
        nad.vy -= 12 * dt;
        nad.y += nad.vy * dt;
        pl.x += Math.sin(pl.yaw) * 1.6 * dt;
        pl.z += Math.cos(pl.yaw) * 1.6 * dt;
        if (nad.y < -0.1) {
          nad.cae = 0;
          nad.vy = -3.2;
          splash(pl.x, pl.z, 18, 1.4);
          plop(0.5);
          soltar(pl.x, -0.6, pl.z, 12, 3);
        }
        return;
      }
      const ba = bajoN(),
        foto = mode === 'foto',
        run = keys.shift || (l > 0.93 && stick.on) || runT > 0.75;
      runT = l > 0.6 ? runT + dt : 0;
      const sp = l * (ba ? 3.7 : run ? 4.7 : 3.3),
        wx = l > 0.05 ? -Math.sin(cy) * iy + Math.cos(cy) * ix : 0,
        wz = l > 0.05 ? -Math.cos(cy) * iy - Math.sin(cy) * ix : 0,
        q = l || 1,
        k = 1 - Math.exp(-dt * 2.6);
      nad.x += ((wx / q) * sp - nad.x) * k;
      nad.z += ((wz / q) * sp - nad.z) * k;
      nad.sp = Math.hypot(nad.x, nad.z);
      const fo = height(pl.x, pl.z) + 0.42,
        quiere = hold && !F && !panelOn && mode === 'play' && nad.ox > 0 && !nad.no;
      let vy = foto ? 0 : quiere ? -2.7 : nad.y < -0.32 ? (nad.ox <= 0 ? 2.6 : 1.05) : 0;
      nad.vy += (vy - nad.vy) * (1 - Math.exp(-dt * 3));
      if (!hold) nad.no = 0;
      const y0 = nad.y;
      nad.y = Math.max(fo, nad.y + nad.vy * dt);
      if (!quiere && nad.y > -0.3) {
        nad.y = -0.3;
        nad.vy = Math.min(0, nad.vy);
      }
      if (fo > -0.3) nad.y = Math.min(nad.y, fo);
      if (y0 < -0.55 && nad.y >= -0.55) {
        splash(pl.x, pl.z, 7, 0.6);
        plop(0.18);
      }
      if (y0 >= -0.55 && nad.y < -0.55) {
        splash(pl.x, pl.z, 12, 1);
        plop(0.35);
        soltar(pl.x, -0.7, pl.z, 8, 2);
      }
      let nx = pl.x + nad.x * dt,
        nz = pl.z + nad.z * dt;
      const u = nx - PX;
      if (u < -64) nx += dt * 6;
      if (u > 57) nx -= dt * 6;
      if (nz < -78) {
        nz += dt * 6;
        if (!(nad.av > U.time.value)) {
          nad.av = U.time.value + 6;
          toast('La corriente te devuelve: más allá es mar abierto');
        }
      }
      const ok = (x, z) =>
        !(shipHit(x, z) && nad.y > -2.2) &&
        !solids.some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + 0.3) ** 2) &&
        height(x, z) + 0.42 < Math.max(nad.y + 0.9, -0.05);
      if (ok(nx, nz)) {
        pl.x = nx;
        pl.z = nz;
      } else if (ok(nx, pl.z)) pl.x = nx;
      else if (ok(pl.x, nz)) pl.z = nz;
      if (nad.sp > 0.25) {
        pl.yaw += adiff(Math.atan2(nad.x, nad.z), pl.yaw) * (1 - Math.exp(-dt * 5));
        if (dragT <= 0 && iy > -0.2 && l > 0.05) cy += adiff(pl.yaw + Math.PI, cy) * (1 - Math.exp(-dt * 0.9));
      }
      pl.v = 0;
      pl.y = nad.y;
      nad.ph += dt * (1.6 + nad.sp * 1.5 + (quiere ? 2 : 0));
      if (!foto) {
        if (nad.y < -0.55) {
          const a = nad.ox;
          nad.ox = Math.max(0, nad.ox - dt);
          if (a > 8 && nad.ox <= 8) {
            toast('Te queda poco aire: suelta y sube');
            tone(330, 0, 0.2, 0.12, 'square');
            tone(262, 0.22, 0.3, 0.12, 'square');
          }
          if (a > 0 && nad.ox <= 0) {
            nad.no = 1;
            toast('Sin aire: subes a la superficie');
          }
        } else nad.ox = Math.min(oxMax(), nad.ox + dt * 22);
      }
      if ((nad.bu = (nad.bu || 0) - dt) < 0) {
        nad.bu = nad.y < -0.55 ? 0.55 + Math.random() * 0.8 : 0.5;
        if (nad.y < -0.55) soltar(pl.x + Math.sin(pl.yaw) * 0.9, nad.y + 0.25, pl.z + Math.cos(pl.yaw) * 0.9, 2);
        else if (nad.sp > 1 && !still && waterLevel===3) ring(pl.x, pl.z, 1, 1.1);
      }
      if (!onDeck(pl.x, pl.z) && height(pl.x, pl.z) > -0.34 && canStand(pl.x, pl.z)) salirAgua(pl.x, pl.z);
      recoger();
    }
    function recoger() {
      for (const o of REC) {
        if (!o.m.visible) continue;
        const d = Math.hypot(PX + o.u - pl.x, o.y - tide + 0.3 - nad.y, o.z - pl.z);
        if (d > 1.5) continue;
        if (o.k === 'perla') {
          if (o.ab < 0.55) {
            if (!(nad.ms > U.time.value)) {
              nad.ms = U.time.value + 3;
              toast('Espera a que la ostra se abra');
            }
            continue;
          }
          S.coins += 45;
          S.mar[o.id] = S.t + 24;
          toast('¡Una perla! Tila te la paga en 45 monedas');
        } else if (o.k === 'almeja') {
          S.bait.almeja++;
          S.mar[o.id] = S.t + 12;
          toast('Almeja para carnada');
        } else {
          S.fon[o.id] = 1;
          S.coins += 60;
          const n = Object.keys(S.fon).length;
          o.m.visible = false;
          goal();
          save();
          say(
            FONDO[o.id],
            n === 6
              ? '¡Encontraste los seis objetos hundidos! Ganas 60 monedas, y el casco de buzo ya está en tu ropa.'
              : o.id === 'botella'
                ? `Adentro hay un mapa con una isla y una calavera. Ganas 60 monedas. Llevas ${n} de 6.`
                : `Lo limpias y brilla otra vez. Ganas 60 monedas. Llevas ${n} de 6.`,
            7,
          );
          if (n === 6) S.own.hatbuzo = 1;
        }
        o.m.visible = false;
        soltar(pl.x, nad.y + 0.3, pl.z, 7, 2);
        [740, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.3, 0.1, 'triangle'));
        goal();
        save();
      }
    }
    const fogA = C('#1d8fa6'),
      fogB = C('#0b3d5c');
    let sumK = 0;
    function marStep(dt) {
      const on = area === 'puerto',
        t = U.time.value;
      if (nad.on && !on) {
        nad.on = 0;
        hero.rotation.x = 0;
        $('aire').hidden = true;
      }
      fon.visible = on;
      const un = on && cam.position.y < -0.05 && mode !== 'title';
      sumK = un ? 1 : 0;
      techo.visible = un;
      sky.visible = !un;
      sea.visible = on && !un;
      scene.background = un ? scene.fog.color : null;
      if (un) {
        const k = clamp(-cam.position.y / 9),
          am = clamp(sun.intensity / 2.6, 0.22, 1),
          c = fogA
            .clone()
            .lerp(fogB, k * 0.8)
            .multiplyScalar(0.3 + 0.7 * am);
        scene.fog.color.copy(c);
        scene.fog.near = 1.5;
        scene.fog.far = lerp(44, 30, k);
        hemi.color.lerp(C('#8fe6f0'), 0.6);
        hemi.groundColor.lerp(C('#2f8f9c'), 0.6);
        hemi.intensity *= 1.15;
        sun.intensity *= 0.72;
        techo.position.set(cam.position.x, -0.03, cam.position.z);
      }
      rayos.forEach((m, i) => {
        m.visible = un && !isNight() && waterLevel < 3;
        if (!m.visible) return;
        const a = i * 2.4,
          q = 4 + i * 1.5;
        m.position.set(Math.round(pl.x / 6) * 6 + Math.cos(a) * q, -0.05, Math.round(pl.z / 6) * 6 + Math.sin(a) * q);
        m.rotation.set(0.22, a + Math.sin(t * 0.2 + i) * 0.3, 0.2);
        m.material.uniforms.o.value = 0.13 + 0.05 * Math.sin(t * 0.7);
      });
      for (const m of burb)
        if (m.visible) {
          m.position.y += dt * (1.3 + m.scale.x * 0.5);
          m.position.x += Math.sin(t * 5 + m.userData.p) * dt * 0.35;
          if (m.position.y > -0.05) m.visible = false;
        }
      if (!on) return;
      const cer = pl.z < 8 || un;
      for (const o of REC) {
        o.m.visible = cer && (o.k === 'obj' ? !S.fon[o.id] : !(S.mar[o.id] > S.t));
        if (!o.m.visible) continue;
        if (o.k === 'perla') {
          const w = Math.sin(t * 0.8 + o.u);
          o.ab = (o.ab || 0) + ((w > 0 ? 1 : 0) - (o.ab || 0)) * (1 - Math.exp(-dt * 3));
          o.up.rotation.x = -o.ab * 1.05;
          o.pe.visible = o.ab > 0.15;
        }
        if (o.k === 'obj') {
          o.m.rotation.y = t * 0.8;
          o.m.position.y = o.y + Math.sin(t * 1.6 + o.u) * 0.08;
        }
      }
      for (const c of card) {
        const cu = c.u + Math.sin(t * 0.13 + c.p) * 12,
          cz = c.z + Math.cos(t * 0.1 + c.p) * 8;
        for (let i = 0; i < c.n; i++) {
          const a = t * 0.55 + c.p + i * 0.42,
            q = 1.2 + (i % 4) * 0.55,
            x = cu + Math.cos(a) * q * 1.8,
            z = cz + Math.sin(a) * q,
            y = Math.max(portBase(x, z) + 1.1, -4.2 - c.p * 0.5) + Math.sin(a * 2 + i) * 0.5 + (i % 3) * 0.35,
            an = Math.atan2(-Math.sin(a) * 1.8, Math.cos(a));
          c.im.setMatrixAt(i, M4.compose(V(x, y, z), Q4.setFromAxisAngle(UP, an), V(1, 1, 1)));
        }
        c.im.instanceMatrix.needsUpdate = true;
      }
      {
        const a = t * 0.11,
          x = -20 + Math.cos(a) * 22,
          z = -40 + Math.sin(a) * 14;
        tort.position.set(x, Math.max(portBase(x, z) + 1.6, -3.4) + Math.sin(t * 0.5) * 0.4, z);
        tort.rotation.set(Math.sin(t * 0.5) * 0.12, Math.atan2(-Math.sin(a) * 22, Math.cos(a) * 14), 0);
        tort.userData.al.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * Math.sin(t * 1.7) * 0.5));
        const b = -t * 0.16 + 2,
          rx = 22 + Math.cos(b) * 20,
          rz = -48 + Math.sin(b) * 13;
        raya.position.set(rx, portBase(rx, rz) + 0.9 + Math.sin(t * 0.7) * 0.25, rz);
        raya.rotation.set(0, Math.atan2(Math.sin(b) * 20, -Math.cos(b) * 13), Math.sin(t * 0.8) * 0.12);
        raya.scale.set(1, 1 + Math.sin(t * 2.2) * 0.9, 1);
      }
      const e = $('aire');
      e.hidden = !(nad.on && (nad.ox < oxMax() - 0.2 || bajoN())) || mode === 'foto';
      if (!e.hidden) {
        e.firstElementChild.style.width = (nad.ox / oxMax()) * 100 + '%';
        e.className = nad.ox < 8 ? 'poco' : '';
      }
    }
    function poseNad(dt) {
      if (!nad.on || ward) return;
      rod.visible = false;
      const t = U.time.value,
        mv = clamp(nad.sp / 2.2),
        ba = bajoN(),
        dv = hold && ba ? 1 : 0,
        to = nad.cae ? 0 : clamp(mv + (ba ? 0.55 : 0));
      nad.pi += ((nad.cae ? -0.25 : to * 1.32 + dv * 0.42) - nad.pi) * (1 - Math.exp(-dt * 4));
      const p = nad.pi;
      hero.rotation.x = p;
      hero.rotation.z = 0;
      const L = 1.05,
        sp = Math.sin(p),
        cp2 = Math.cos(p),
        bob = ba ? 0 : Math.sin(t * 1.7) * 0.05;
      hero.position.set(
        pl.x - Math.sin(hero.rotation.y) * L * sp * 0.8,
        nad.cae ? nad.y : nad.y - cp2 * L * (ba ? 0.85 : 1.02) + (ba ? 0 : 0.12) * sp + bob,
        pl.z - Math.cos(hero.rotation.y) * L * sp * 0.8,
      );
      swimStroke(localRig, nad, ba, dt);
    }
    function swimStroke({ to: torso, hd: head, a1: aL, a2: aR, l1: lL, l2: lR, joints: jL }, nad, ba, dt) {
      const mv=sm(nad.sp/2.2), p=nad.pi, s=Math.sin(nad.ph), c=Math.cos(nad.ph);
      const dive=nad.depthBlend=lerp(nad.depthBlend??0,+ba,still?1:1-Math.exp(-dt*9));
      const kk=Math.sin(nad.ph*2)*(.14+.28*mv);
      const bend=Math.sin(nad.ph*2-.8)*(.12+.32*mv);
      lL.rotation.set(kk, 0, 0.06);
      lR.rotation.set(-kk, 0, -0.06);
      jL[0].value = 0.16 + Math.max(0, bend);
      jL[1].value = 0.16 + Math.max(0, -bend);
      const roll=still?0:mv*(1-dive)*s;
      torso.rotation.set(0, roll*.28, .05*roll);
      head.rotation.set(-p*(.63-.23*dive),-.21*roll,.06*roll);
      if (nad.cae) {
        aL.rotation.set(-2.7, 0, 0.2);
        aR.rotation.set(-2.7, 0, -0.2);
        jL[2].value=jL[3].value=-.08;
        return;
      }
      // Codos altos al recuperar el brazo. Bajo el agua se juntan las manos al deslizar.
      const pull=.5-.5*c;
      for(let i=0;i<2;i++){
        const side=i?-1:1, reach=s*side, recovery=Math.max(0,c*side);
        const pitch=lerp(-.62+.21*reach,-1.39-1.45*reach,mv);
        const spread=lerp(1.1+.21*c*side,.14+.85*recovery,mv);
        (i?aR:aL).rotation.set(lerp(pitch,-2.92+1.86*pull,dive),0,
          side*lerp(spread,.17+.98*pull,dive));
        jL[2+i].value=-lerp(lerp(.42,.13+.88*recovery,mv),.1+.69*pull,dive);
      }
      const stroke=Math.floor((nad.ph+Math.PI/2)/Math.PI);
      if(!still && !ba && waterLevel<3 && mv>.35 && nad.stroke!=null && stroke!==nad.stroke){
        const body=torso.parent, yaw=body.rotation.y, side=stroke%2?1:-1;
        const x=body.position.x+Math.sin(yaw)*1.65+side*Math.cos(yaw)*.36;
        const z=body.position.z+Math.cos(yaw)*1.65-side*Math.sin(yaw)*.36;
        ring(x,z,.34+.28*mv,.82);
      }
      nad.stroke=stroke;
    }
    /* Mar Abierto: La Brava, la tormenta y lo que sale del agua */
    brv = {
      x: 0,
      z: 0,
      h: 0,
      v: 0,
      en: 0,
      tim: 0,
      banco: 0,
      vue: 0,
      tor: 0,
      to: 0,
      t: 40,
      roll: 0,
      pit: 0,
      ola: null,
      olaT: 18,
      tum: 0,
      lx: 0,
      ray: 0,
      rayT: 4,
      nasa: null,
      torno: null,
      pul: null,
      pulT: 70,
      golpe: 0,
      aviso: 0,
      nue() {
        Object.assign(brv, {
          x: 0,
          z: 0,
          h: 0,
          v: 0,
          en: 0,
          tim: 0,
          banco: 0,
          vue: 0,
          tor: 0,
          to: 0,
          t: 38 + Math.random() * 14,
          ola: null,
          olaT: 14,
          tum: 0,
          nasa: null,
          torno: null,
          pulT: 75 + Math.random() * 40,
        });
        if (brv.pul) brv.pul = null;
        S.marv = 1;
        if (!S.marh) {
          S.marh = 1;
          setTimeout(
            () =>
              area === 'mar' &&
              say(
                'Capitana Mareva',
                'Bienvenida a bordo la carne nueva. Arriba está el timón: llévanos adonde quieras. Y cuando grite “ola”, te agarras.',
                10,
              ),
            1500,
          );
        }
        save();
      },
    };
    const mU = {
      time: U.time,
      amp: { value: 0.6 },
      off: { value: 0 },
      nv: { value: new T.Vector4(0, 0, 1, 0) },
      amb: watU.amb,
      sunC: skyU.sunC,
      sun: watU.sun,
      hor: skyU.hor,
      fogC: { value: scene.fog.color },
      fogN: { value: 70 },
      fogF: { value: 560 },
      fl: { value: 0 },
    };
    const olaF = (x, z, t) =>
        0.9 * Math.sin(x * 0.045 + z * 0.06 + t * 0.9) +
        0.6 * Math.sin(-x * 0.07 + z * 0.05 + t * 1.25 + 1) +
        0.32 * Math.sin(x * 0.13 - z * 0.11 + t * 1.9),
      cerca = (x, z) => lerp(0.16, 1, sm((Math.hypot(x, Math.max(Math.abs(z) - 14, 0)) - 6) / 26)),
      marY = (x, z) =>
        mU.amp.value *
          cerca(x, z - MZ) *
          ((q) => olaF(q.x + x * q.z + (z - MZ) * q.w, q.y - x * q.w + (z - MZ) * q.z, U.time.value))(mU.nv.value) +
        x * -Math.sin(brv.roll) +
        (z - MZ) * Math.sin(brv.pit) * -1;
    const alta = new T.Group();
    alta.position.z = MZ;
    scene.add(alta);
    noRefl.push(alta);
    const marG = new T.Group();
    alta.add(marG);
    {
      const N = phone ? 84 : 132,
        M = phone ? 52 : 76,
        p = [],
        ix = [];
      for (let i = 0; i <= M; i++) {
        const q = i ? 2.4 * Math.pow(1.083, i * (76 / M)) : 0;
        for (let j = 0; j <= N; j++) {
          const a = (j / N) * TAU;
          p.push(Math.sin(a) * q, 0, Math.cos(a) * q);
        }
      }
      for (let i = 0; i < M; i++)
        for (let j = 0; j < N; j++) {
          const k = i * (N + 1) + j;
          ix.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      const m = new T.Mesh(
        g,
        new T.ShaderMaterial({
          uniforms: mU,
          side: T.DoubleSide,
          vertexShader: `uniform float time,amp;uniform vec4 nv;varying vec3 w;varying vec3 n;varying float h;varying vec2 l;
 float o(vec2 p){float c=mix(.16,1.,smoothstep(6.,32.,length(vec2(p.x,max(abs(p.y)-14.,0.)))))*(1.-.75*smoothstep(160.,600.,length(p)));p=vec2(nv.x+p.x*nv.z+p.y*nv.w,nv.y-p.x*nv.w+p.y*nv.z);return c*(.9*sin(p.x*.045+p.y*.06+time*.9)+.6*sin(-p.x*.07+p.y*.05+time*1.25+1.)+.32*sin(p.x*.13-p.y*.11+time*1.9));}
 void main(){vec2 p=position.xz;l=p;h=o(p);float e=.9;float a=(o(p+vec2(e,0.))-h)*amp/e,b=(o(p+vec2(0.,e))-h)*amp/e;n=normalize(mat3(modelMatrix)*vec3(-a,1.,-b));vec4 q=modelMatrix*vec4(p.x,h*amp,p.y,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
          fragmentShader: `varying vec3 w;varying vec3 n;varying float h;varying vec2 l;uniform float time,amp,off,fogN,fogF,fl;uniform vec4 nv;uniform vec3 amb,sunC,sun,fogC,hor;${NOISE}
 void main(){vec3 v=cameraPosition-w;float dist=length(v);v/=dist;vec2 q=vec2(nv.x+l.x*nv.z+l.y*nv.w,nv.y-l.x*nv.w+l.y*nv.z)+vec2(0.,off);float n1=vn(q*.45+vec2(time*.4,time*.25)),n2=vn(q*1.3-vec2(time*.5,-time*.35)),n3=vn(q*3.1+time*.6);vec3 k=normalize(n+vec3((n1-.5)*.5+(n2-.5)*.34,0.,(n2-.5)*.5+(n3-.5)*.2)*smoothstep(260.,20.,dist));
 float st=smoothstep(.8,2.4,amp);vec3 deep=mix(vec3(.012,.17,.33),vec3(.03,.09,.13),st),cr=mix(vec3(.05,.52,.6),vec3(.1,.27,.31),st);float hh=h*.5+.5;vec3 c=mix(deep,cr,smoothstep(.55,1.35,hh)*.85+.12*n1)*amb*1.2;
 float fr=pow(1.-max(dot(v,k),0.),4.);c=mix(c,hor*(.75+.25*n1),clamp(.05+fr*.8,0.,.8));float gl=pow(max(dot(k,normalize(v+sun)),0.),160.);c+=sunC*smoothstep(.2,.6,gl)*.8*(1.-st);
 float fo=vn(q*.8+vec2(time*.3,0.))*.6+vn(q*2.6-time*.4)*.4;float cre=smoothstep(.62,1.3,hh+.18*(n2-.5))*smoothstep(.42,.62,fo)*(.35+.65*st);float hu=length(vec2(l.x/5.4,l.y>4.?max(0.,l.y-4.)/14.6*1.:min(0.,l.y+15.)/3.));hu=max(abs(l.x)/5.3,l.y>4.?length(vec2(l.x/5.3,(l.y-4.)/14.8)):(l.y<-16.?1.+(-16.-l.y)*.25:0.));float bo=smoothstep(1.5,1.02,hu+.22*fo);float es=l.y<-15.?smoothstep(7.5,1.5,abs(l.x)+fo*2.5)*smoothstep(-70.,-16.,l.y):0.;float str=smoothstep(.72,.8,vn(vec2(q.x*.5+q.y*.08,q.y*.09+time*.12)))*st*.35;
 c=mix(c,vec3(.93,.98,1.)*amb*1.15,clamp(cre+bo*.8+es*.65*smoothstep(.35,.6,fo)+str,0.,.92));c+=fl*vec3(.35,.4,.55);float fg=smoothstep(fogN,fogF,dist);gl_FragColor=vec4(mix(c,fogC,fg),1.);
 #include <colorspace_fragment>
 }`,
        }),
      );
      m.frustumCulled = false;
      marG.add(m);
    }
    const grua = new T.Group(),
      jaula = new T.Group(),
      cable = new T.Mesh(cyl(0.025, 0.025, 1, 5), new T.MeshBasicMaterial({ color: 0x2a3338 })),
      radar = new T.Group(),
      boyaN = new T.Group();
    {
      MT = 0;
      const W = [],
        H = [],
        wd = '#a8754a',
        w2 = '#6f4a34',
        az = '#1f3f63',
        bl = '#f7f3e6',
        am = '#ffb347',
        me = '#8f9ba3',
        ST = 26,
        LV = [
          [0, -2.6, 0.2],
          [0, -1.9, 0.62],
          [0, 0.1, 0.93],
          [0, 1.2, 0.985],
          [0, MD + 0.02, 1.02],
          [0, MD + 1.02, 1.07],
        ],
        CO = ['#9c3328', '#9c3328', az, '#e2473a', az, az];
      const Zs = Array.from({ length: ST + 1 }, (_, i) => -16.2 + (i / ST) * 34.24),
        ho = (z) => (z < 4 ? 4.95 : 4.95 * Math.sqrt(Math.max(0.00001, 1 - ((z - 4) / 14.05) ** 2))),
        pt = (i, j, s) => {
          const z = Zs[i],
            w = ho(z),
            f = z > 5 ? ((z - 5) / 13) ** 2 : 0;
          return [
            s * Math.max(0.05, w * LV[j][2] * (j < 2 ? 1 - 0.35 * f : 1)),
            LV[j][1] + (j > 3 ? f * 1.5 : 0),
            z + (j > 2 ? f * 1.1 * (j - 2) * 0.28 : 0),
          ];
        },
        pos = [],
        col = [];
      const q3 = (a, b, c, d, k) => {
        const q = C(k);
        for (const v of [a, b, c, b, d, c]) {
          pos.push(...v);
          col.push(q.r, q.g, q.b);
        }
      };
      for (let i = 0; i < ST; i++)
        for (const sd of [-1, 1])
          for (let j = 0; j < 5; j++) {
            const a = pt(i, j, sd),
              b = pt(i + 1, j, sd),
              c = pt(i, j + 1, sd),
              d = pt(i + 1, j + 1, sd);
            sd > 0
              ? q3(a, b, c, d, j === 3 ? '#e2473a' : j < 2 ? '#9c3328' : az)
              : q3(b, a, d, c, j === 3 ? '#e2473a' : j < 2 ? '#9c3328' : az);
          }
      for (let j = 0; j < 5; j++)
        q3(pt(0, j, -1), pt(0, j, 1), pt(0, j + 1, -1), pt(0, j + 1, 1), j === 3 ? '#e2473a' : az);
      const hg = new T.BufferGeometry();
      hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      hg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      hg.computeVertexNormals();
      const hm = new T.Mesh(hg, toon2);
      hm.castShadow = hm.receiveShadow = true;
      alta.add(hm);
      MT = 1;
      for (let i = 0; i < 33; i++) {
        const z = -15.8 + i * 1.0,
          w = ho(z + 0.4) * 0.985;
        if (w > 0.6) W.push(P(box(w * 2, 0.14, 0.96), i % 2 ? '#b1825a' : '#a4764f', 0, MD - 0.07, z + 0.4));
      }
      for (let i = 0; i < ST; i++)
        for (const sd of [-1, 1]) {
          const a = pt(i, 5, sd),
            b = pt(i + 1, 5, sd),
            l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
            an = Math.atan2(b[0] - a[0], b[2] - a[2]);
          W.push(
            ...at(
              [P(box(0.3, 0.13, l + 0.06), wd, 0, 0, 0, -Math.asin((b[1] - a[1]) / l))],
              (a[0] + b[0]) / 2,
              (a[1] + b[1]) / 2 + 0.05,
              (a[2] + b[2]) / 2,
              an,
            ),
          );
          if (i % 3 === 1 && Zs[i] < 11)
            W.push(P(new T.TorusGeometry(0.42, 0.16, 8, 18), '#22282c', a[0] + sd * 0.18, 1.5, a[2], 0, Math.PI / 2));
        }
      W.push(P(box(9.9, 0.13, 0.3), wd, 0, MD + 1.08, -16.2));
      // caseta y puente de mando
      W.push(
        P(box(5.8, 2.9, 6.2), bl, 0, MD + 1.45, -9.55),
        P(box(6.2, 0.2, 6.7), az, 0, MD + 2.98, -9.5),
        P(box(4.6, 2, 3.8), bl, 0, MD + 4.05, -10),
        P(box(5.2, 0.2, 4.6), '#e2473a', 0, MD + 5.15, -9.9),
        P(box(1, 2.05, 0.1), w2, -1.2, MD + 1.05, -6.42),
        P(ball(0.07, 6), '#ffd166', -0.85, MD + 1.05, -6.34),
        P(box(0.1, 1.9, 1.1), w2, 2.92, MD + 1, -8.6),
        P(cyl(0.5, 0.55, 2.6, 14), '#e2473a', 1.6, MD + 5.9, -11.6),
        P(cyl(0.54, 0.54, 0.35, 14), az, 1.6, MD + 7, -11.6),
        P(cyl(0.09, 0.13, 5.4, 8), me, -1.2, MD + 7.6, -10.6),
        P(box(3.2, 0.1, 0.1), me, -1.2, MD + 8.6, -10.6),
        P(new T.TorusGeometry(0.42, 0.13, 8, 20), '#ff5a4d', 1.4, MD + 1.75, -6.38),
        P(new T.TorusGeometry(0.42, 0.13, 8, 20), '#ff5a4d', -3, MD + 1.7, -9, 0, Math.PI / 2),
      );
      for (const q of [-1, 1])
        W.push(
          P(box(0.1, 0.1, 6.6), am, q * 3, MD + 3.75, -9.5),
          ...[0, 1, 2, 3].map((i) => P(cyl(0.04, 0.04, 0.7, 6), am, q * 3, MD + 3.4, -12.6 + i * 2)),
        );
      const wi = [
        P(box(1.1, 0.75, 0.08), '#fff', 0.9, MD + 1.75, -6.43),
        P(box(0.08, 0.7, 1.1), '#fff', -2.93, MD + 1.8, -11),
        P(box(0.08, 0.7, 1.1), '#fff', 2.93, MD + 1.8, -11),
      ];
      for (let i = 0; i < 4; i++) wi.push(P(box(0.95, 0.85, 0.08), '#fff', -1.65 + i * 1.1, MD + 4.3, -8.08));
      for (const q of [-1, 1])
        for (let i = 0; i < 2; i++) wi.push(P(box(0.08, 0.85, 1.2), '#fff', q * 2.33, MD + 4.3, -9 + i * -1.7));
      alta.add(new T.Mesh(merge(wi), winMat));
      // nasas apiladas, cajas, barriles, redes, faroles
      const nas = (x, y, z, a) => {
        const g = [];
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          g.push(P(box(0.09, 0.75, 0.09), '#c9702f', u * 0.8, 0.38, v * 0.8));
        for (const y of [0.04, 0.74])
          for (const q of [-1, 1])
            g.push(
              P(box(1.7, 0.08, 0.08), '#c9702f', 0, y, q * 0.8),
              P(box(0.08, 0.08, 1.7), '#c9702f', q * 0.8, y, 0),
            );
        for (let i = 0; i < 4; i++) {
          const u = -0.6 + i * 0.4;
          for (const q of [-1, 1])
            g.push(
              P(box(0.025, 0.72, 0.025), '#ffb27a', u, 0.38, q * 0.8),
              P(box(0.025, 0.72, 0.025), '#ffb27a', q * 0.8, 0.38, u),
            );
          g.push(P(box(1.6, 0.02, 0.025), '#ffb27a', 0, 0.74, u));
        }
        return at(g, x, y, z, a);
      };
      for (const [x, y, z, a] of [
        [0, MD, 11.4, 0.1],
        [0, MD + 0.8, 11.4, -0.05],
        [0.1, MD + 1.6, 11.3, 0.15],
        [-1.9, MD, 9.8, 0.3],
      ])
        W.push(...nas(x, y, z, a));
      const je = mk(nas(0, -0.8, 0, 0), 0);
      jaula.add(je);
      alta.add(jaula, cable);
      W.push(
        P(box(0.9, 0.6, 1.2), '#2f86c9', 4.1, MD + 0.3, 3.9),
        P(box(0.75, 0.12, 1), '#dff3fb', 4.1, MD + 0.6, 3.9),
        P(cyl(0.36, 0.36, 0.95, 12), '#2f86c9', 3.8, MD + 0.48, -4.6),
        P(cyl(0.36, 0.36, 0.95, 12), '#e2473a', 3.9, MD + 0.48, -3.8),
        P(ball(0.9, 10), '#4f8f86', -3.6, MD + 0.2, 9, 0, 0, 0, 1, 0.5, 1.2),
        P(ball(0.24, 8), '#ff8a3c', -3.3, MD + 0.62, 8.7),
        P(ball(0.24, 8), '#ff8a3c', -3.8, MD + 0.6, 9.4),
        P(cyl(0.5, 0.5, 1, 14), me, 0, MD + 0.5, -13.9, Math.PI / 2),
        P(cyl(0.7, 0.7, 0.12, 14), am, 0, MD + 0.5, -13.4, Math.PI / 2),
        P(cyl(0.7, 0.7, 0.12, 14), am, 0, MD + 0.5, -14.4, Math.PI / 2),
      );
      const lamp = [];
      for (const [x, z] of [
        [-4, 2],
        [4, -1.5],
        [-3.2, 11],
        [3.2, 11],
      ]) {
        W.push(P(cyl(0.06, 0.08, 3.2, 7), me, x, MD + 1.6, z), P(cone(0.24, 0.22, 8), az, x, MD + 3.25, z));
        lamp.push(P(ball(0.17, 8), '#fff', x, MD + 3.05, z));
      }
      lamp.push(P(ball(0.2, 8), '#fff', -1.2, MD + 10.4, -10.6));
      alta.add(new T.Mesh(merge(lamp), glowMat));
      W.push(P(cyl(0.34, 0.42, 1.1, 12), am, 3.7, MD + 0.55, 1.6));
      alta.add(mk(W, OUT2));
      H.push(
        P(cyl(0.2, 0.24, 2.6, 10), am, 0, 1.3, 0),
        P(box(0.3, 0.34, 5), am, 0, 2.6, 1.9),
        P(box(0.2, 0.2, 2.6), am, 0, 1.9, 1, -0.62),
        P(cyl(0.24, 0.24, 0.3, 12), '#2a3338', 0, 2.6, 4.3, 0, 0, Math.PI / 2),
      );
      grua.add(mk(H, OUT2));
      grua.position.set(3.7, MD + 1, 1.6);
      alta.add(grua);
      radar.add(mk([P(box(1.7, 0.24, 0.16), bl, 0, 0, 0)], 0));
      radar.position.set(-1.2, MD + 9.3, -10.6);
      alta.add(radar);
      MT = 0;
      boyaN.add(
        mk(
          [
            P(ball(0.42, 12), '#ff5a3d', 0, 0.1, 0),
            P(cyl(0.05, 0.05, 1.3, 6), bl, 0, 0.9, 0),
            P(cone(0.2, 0.4, 4), '#ffd84d', 0.18, 1.4, 0, 0, 0, -Math.PI / 2),
          ],
          OUT,
        ),
      );
      boyaN.visible = false;
      alta.add(boyaN);
      for (const [x, z, q] of [
        [3.7, 1.6, 0.55],
        [0, 11.4, 1.35],
        [-1.9, 9.8, 1.1],
        [4, 3.9, 0.6],
        [3.85, -4.2, 0.6],
        [-3.6, 9, 0.75],
        [0, -13.9, 0.9],
        [-4, 2, 0.12],
        [4, -1.5, 0.12],
      ])
        solids.push({ x, z: MZ + z, r: q });
    }
    // timón, escalera y barandas del puente
    const rueda = new T.Group();
    {
      MT = 1;
      const W = [],
        wd = '#a8754a',
        am = '#ffb347',
        me = '#8f9ba3',
        Y = MD + 3.08;
      for (let i = 0; i < 11; i++) W.push(P(box(1.2, 0.1, 0.42), wd, -2.47, MD + 0.23 + i * 0.28, -2.45 - i * 0.37));
      for (const q of [-3.1, -1.84])
        W.push(
          ...at([P(box(0.09, 0.2, 5.05), '#1f3f63', 0, 0, 0, 0.655)], q, MD + 1.5, -4.25, 0),
          ...at([P(box(0.07, 0.07, 5.05), am, 0, 0.95, 0, 0.655)], q, MD + 1.5, -4.25, 0),
          ...[0, 1, 2, 3].map((i) => P(cyl(0.035, 0.035, 0.95, 6), am, q, MD + 0.75 + i * 0.86, -2.8 - i * 1.12)),
        );
      W.push(
        P(box(4.6, 0.07, 0.07), am, 0.6, Y + 0.95, -6.2),
        P(box(4.6, 0.05, 0.05), am, 0.6, Y + 0.5, -6.2),
        ...[0, 1, 2, 3, 4].map((i) => P(cyl(0.035, 0.035, 0.95, 6), am, -1.7 + i * 1.12, Y + 0.47, -6.2)),
      );
      for (const q of [-2.9, 2.9])
        W.push(P(box(0.07, 0.07, 1.5), am, q, Y + 0.95, -6.95), P(cyl(0.035, 0.035, 0.95, 6), am, q, Y + 0.47, -6.2));
      W.push(
        P(cyl(0.16, 0.24, 1, 10), '#6f4a34', 0, Y + 0.5, -6.55),
        P(cyl(0.25, 0.25, 0.1, 14), am, 0.75, Y + 1, -6.6),
        P(cyl(0.12, 0.16, 0.95, 10), '#6f4a34', 0.75, Y + 0.5, -6.6),
      );
      alta.add(mk(W, OUT2));
      const R = [P(new T.TorusGeometry(0.42, 0.05, 8, 22), wd, 0, 0, 0), P(ball(0.09, 10), am, 0, 0, 0)];
      for (let i = 0; i < 8; i++)
        R.push(...at([P(cyl(0.028, 0.035, 1.14, 6), wd, 0, 0, 0, 0, 0, i * 0.785)], 0, 0, 0, 0));
      rueda.add(mk(R, OUT));
      rueda.position.set(0, Y + 1.12, -6.72);
      alta.add(rueda);
      MT = 0;
    }
    // los tres lugares
    const isG = [null, new T.Group(), new T.Group(), new T.Group()],
      pasa = new T.Group(),
      cajas = [],
      perce = [],
      crisM = [],
      colaB = new T.Group(),
      luzF = new T.Group(),
      choF = new T.Group(),
      bancos = [
        { x: 60, z: 230 },
        { x: -190, z: -150 },
        { x: 230, z: -90 },
      ];
    const crisMat = new T.MeshToonMaterial({
        color: 0x8ff0ff,
        emissive: 0x39c7e8,
        emissiveIntensity: 0.75,
        gradientMap: toon.gradientMap,
      }),
      CRI = [
        [1, -19.5, -9.5],
        [2, -3, -18.2],
      ];
    {
      marG.add(isG[1], isG[2], isG[3]);
      const hojas = (x, y, z, k = 1, a = 0) => {
        const W = [];
        let px = 0,
          py = 0;
        for (let i = 0; i < 6; i++) {
          W.push(
            P(
              cyl(0.15 - 0.012 * i, 0.18 - 0.012 * i, 0.72, 8),
              i % 2 ? '#9c7247' : '#84603c',
              px,
              py + 0.33,
              0,
              0,
              0,
              -0.1 * i * 0.35,
            ),
          );
          px += 0.05 * i;
          py += 0.66;
        }
        for (let i = 0; i < 8; i++) {
          const q = i * 0.785;
          for (let j = 0; j < 4; j++)
            W.push(
              ...at(
                [
                  P(
                    box(0.62, 0.035, 0.4 * (1 - j * 0.2)),
                    j % 2 ? '#4fa04a' : '#3f8a41',
                    0.35 + j * 0.52,
                    0.12 - j * j * 0.13,
                    0,
                    0,
                    0,
                    -0.16 - j * 0.24,
                  ),
                ],
                px,
                py,
                0,
                q,
              ),
            );
        }
        W.push(
          P(ball(0.15, 8), '#7a5230', px + 0.16, py - 0.12, 0.1),
          P(ball(0.15, 8), '#7a5230', px - 0.1, py - 0.14, -0.14),
        );
        return at(
          W.map((q) => q),
          x,
          y,
          z,
          a,
        ).map((q) => q);
      };
      const terreno = (e, f) => {
        const N = 72,
          M = 30,
          p = [],
          c = [],
          ix = [];
        for (let i = 0; i <= M; i++)
          for (let j = 0; j <= N; j++) {
            const R = (i / M) * (e === 3 ? 0 : 36),
              a = (j / N) * TAU,
              u = Math.cos(a) * R,
              v = Math.sin(a) * R,
              h = islaH(e, u, v),
              q = C(f(u, v, h, R));
            p.push(u, h, v);
            c.push(q.r, q.g, q.b);
          }
        for (let i = 0; i < M; i++)
          for (let j = 0; j < N; j++) {
            const k = i * (N + 1) + j;
            ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        g.setAttribute(
          'uv',
          new T.Float32BufferAttribute(
            p.flatMap((_, i) => (i % 3 ? [] : [p[i] * 0.09, p[i + 2] * 0.09])),
            2,
          ),
        );
        g.setIndex(ix);
        g.computeVertexNormals();
        const m = new T.Mesh(g, tierraMat(0));
        m.receiveShadow = true;
        isG[e].add(m);
      };
      terreno(1, (u, v, h, R) =>
        h < 0.9
          ? '#e9d3a0'
          : h > 6.6 && R < 5
            ? '#b9b0a2'
            : noise(u * 0.3 + 9, v * 0.3 + 4) > 0.6 && h < 5.5
              ? '#a39a8c'
              : noise(u * 0.2 + 3, v * 0.2) > 0.5
                ? '#6fae55'
                : '#83bd5c',
      );
      terreno(2, (u, v, h) => (h < 0.2 ? '#d8c08c' : noise(u * 0.25 + 5, v * 0.25 + 8) > 0.62 ? '#8fb866' : '#efdcac'));
      const roca = (e, L) => {
        MT = 1;
        const W = [];
        for (const [u, v, k] of L) {
          const y = islaH(e, u, v);
          W.push(
            P(ball(k, 7), '#8d8a86', u, y + k * 0.25, v, 0.3, u, 0.2, 1.1, 0.85, 1),
            P(ball(k * 0.6, 6), '#a39f98', u + k * 0.8, y + k * 0.1, v + k * 0.4, 0, v, 0.4),
          );
          isS[e].push([u, v, k]);
        }
        isG[e].add(mk(W, OUT2));
        MT = 0;
      };
      // 1. faro
      roca(1, [
        [-13, 9, 1.6],
        [-15, -14, 1.9],
        [-22, -6.6, 1.4],
        [4, -17, 1.5],
        [13, 12, 1.3],
        [-8, 17, 1.7],
        [16, -8, 1.1],
        [-20, 3, 1.2],
      ]);
      {
        MT = 1;
        const W = [];
        W.push(P(cyl(2.35, 2.6, 8.4, 24), '#fff6ea', 0, 10.6, 0));
        for (let i = 0; i < 3; i++)
          W.push(P(cyl(2.42 + 0.0 - 0.05 * i, 2.56 - 0.05 * i, 1.15, 24), '#e2473a', 0, 8.4 + i * 2.5, 0));
        W.push(
          P(cyl(2.5, 2.5, 0.25, 24), '#22334f', 0, 14.75, 0),
          P(cyl(1.9, 1.9, 0.18, 20), '#22334f', 0, 17.4, 0),
          P(cone(2.2, 1.7, 20), '#e2473a', 0, 18.3, 0),
          P(ball(0.24, 10), '#ffd166', 0, 19.3, 0),
        );
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          W.push(P(cyl(0.06, 0.06, 2.6, 6), '#22334f', Math.cos(a) * 1.75, 16.1, Math.sin(a) * 1.75));
        }
        for (let i = 0; i < 40; i++) {
          const a = ((i + 0.5) / 40) * TAU,
            h = 7 + 7.6 * clamp(a / 4.6);
          W.push(
            ...at(
              [
                P(
                  box(1.62, Math.max(0.3, h - 6.4), 0.62),
                  i % 2 ? '#cfc6b6' : '#c1b7a5',
                  3.35,
                  6.4 + (h - 6.4) / 2 - 0.02,
                  0,
                ),
                P(cyl(0.04, 0.04, 0.95, 5), '#22334f', 4.08, h + 0.45, 0),
                P(box(0.07, 0.07, 0.68), '#ffb347', 4.08, h + 0.93, 0),
              ],
              0,
              0,
              0,
              -a,
            ),
          );
        }
        W.push(
          ...at(
            [
              P(box(4, 2.6, 3.4), '#fff6ea', 0, 1.3, 0),
              P(box(4.5, 0.16, 2.35), '#2f5d73', 0, 3.15, -0.98, 0.62),
              P(box(4.5, 0.16, 2.35), '#2f5d73', 0, 3.15, 0.98, -0.62),
              P(box(0.95, 1.9, 0.1), '#a8754a', -0.9, 0.95, 1.72),
              P(box(1, 0.9, 0.08), '#9fd9e8', 0.9, 1.5, 1.72),
              P(cyl(0.22, 0.22, 1.4, 8), '#b5594a', 1.2, 4, -0.6),
            ],
            3,
            islaH(1, 3, 9) - 0.1,
            9.6,
            Math.PI,
          ),
        );
        isS[1].push([3, 9.6, 2.5]);
        W.push(...hojas(17, islaH(1, 17, 6) - 0.1, 6, 1, 2), ...hojas(-11, islaH(1, -11, -19) - 0.1, -19, 1, 0.6));
        isS[1].push([17, 6, 0.2], [-11, -19, 0.2]);
        isG[1].add(mk(W, OUT2));
        MT = 0;
        const gl = new T.Mesh(
          cyl(1.7, 1.7, 2.4, 20),
          new T.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.22, depthWrite: false }),
        );
        gl.position.y = 16.1;
        isG[1].add(gl);
        luzF.position.y = 16.1;
        luzF.add(new T.Mesh(ball(0.7, 14), new T.MeshBasicMaterial({ color: 0xfff1b8 })));
        for (const q of [0, Math.PI]) {
          const m = new T.Mesh(
            new T.CylinderGeometry(9, 0.6, 120, 18, 1, true),
            new T.MeshBasicMaterial({
              color: 0xffe9a0,
              transparent: true,
              opacity: 0.13,
              depthWrite: false,
              side: T.DoubleSide,
              blending: T.AdditiveBlending,
              fog: false,
            }),
          );
          m.rotation.z = -Math.PI / 2;
          m.position.x = 61;
          const h = new T.Group();
          h.rotation.y = q;
          h.add(m);
          luzF.add(h);
        }
        isG[1].add(luzF);
      }
      // 2. naufragio
      roca(2, [
        [-17, 8, 1.5],
        [-20, -7, 1.8],
        [14, -15, 1.3],
        [6, 20, 1.4],
      ]);
      {
        MT = 1;
        const W = [],
          br = '#7b553a',
          b2 = '#92683f';
        for (let i = 0; i < 17; i++) {
          const v = -3 - i,
            h = 1.6 + (-3 - v) * 0.31,
            w = 3.45 * Math.sqrt(clamp((v + 20.6) / 9));
          if (w < 0.3) continue;
          W.push(P(box(w * 2, 0.16, 1.02), i % 2 ? b2 : br, -3, h - 0.08, v - 0.5, 0.3));
          for (const q of [-1, 1])
            W.push(
              P(box(0.2, h + 2.2, 1.05), i % 2 ? '#5d3f2c' : '#6b4931', -3 + q * w, (h - 2.2) / 2 + 0.35, v - 0.5),
              P(box(0.3, 0.14, 1.08), b2, -3 + q * w, h + 1.02, v - 0.5, 0.3),
              P(cyl(0.05, 0.05, 0.9, 5), b2, -3 + q * w, h + 0.5, v - 0.5),
            );
        }
        W.push(
          P(cyl(0.14, 0.2, 5, 8), br, -3, 8.6, -21.4, -1.05),
          P(cyl(0.24, 0.3, 8.5, 10), br, -3, 6.2, -8, 0.12, 0, 0.14),
          P(box(5, 0.16, 0.16), b2, -3.6, 8.6, -7.6, 0, 0.2, 0.2),
        );
        for (let i = 0; i < 7; i++) {
          const v = 7 + i * 1.7,
            k = 3.3 - 0.12 * i;
          W.push(
            P(
              new T.TorusGeometry(k, 0.2, 7, 16, Math.PI * (i % 3 === 1 ? 0.62 : 0.9)),
              i % 2 ? br : b2,
              -4,
              0.7,
              v,
              0,
              0,
              0.12,
            ),
          );
          isS[2].push([-4 - k, v, 0.22], [-4 + k, v, i % 3 === 1 ? 0 : 0.22]);
        }
        W.push(
          P(cyl(0.22, 0.32, 13, 10), br, 8, 1.75, 7, 0, 0.5, Math.PI / 2),
          P(box(0.18, 0.18, 5), b2, 11, 1.9, 5.4, 0, 0.5),
        );
        for (const [u, v] of [
          [-6.6, 12],
          [-1.4, 16],
        ])
          W.push(P(box(0.18, 2.4, 4.6), '#6b4931', u - (u < -4 ? 0.9 : -0.9), 1.6, v, 0, 0, u < -4 ? 0.2 : -0.2));
        for (let i = 0; i < 5; i++) isS[2].push([4 + i * 2, 9.2 - i * 1.1, 0.4]);
        const y = islaH(2, 10, -9);
        W.push(
          ...at(
            [
              P(box(0.1, 0.1, 3), br, 0, 1.9, 0),
              P(box(1.9, 0.06, 3), '#f3e3bd', -0.72, 1.05, 0, 0, 0, 0.95),
              P(box(1.9, 0.06, 3), '#e2473a', 0.72, 1.05, 0, 0, 0, -0.95),
            ],
            11,
            y,
            -9.5,
            0.5,
          ),
        );
        isS[2].push([11, -9.5, 1.5]);
        for (let i = 0; i < 6; i++)
          W.push(
            P(ball(0.17, 6), '#8d8a86', 7.5 + Math.cos(i) * 0.5, islaH(2, 7.5, -9) + 0.05, -9 + Math.sin(i) * 0.5),
          );
        W.push(P(cone(0.24, 0.6, 7), '#ff8a3c', 7.5, islaH(2, 7.5, -9) + 0.35, -9));
        isS[2].push([7.5, -9, 0.4]);
        for (const [u, v, a] of [
          [15, 8, 1],
          [-12, 14, 0.2],
          [-15, -13, 2.4],
        ]) {
          W.push(...hojas(u, islaH(2, u, v) - 0.1, v, 1, a));
          isS[2].push([u, v, 0.2]);
        }
        isG[2].add(mk(W, OUT2));
        const te = new T.Mesh(
          new T.PlaneGeometry(4.2, 3.4, 8, 6),
          new T.MeshToonMaterial({ color: 0xf0e4c6, side: T.DoubleSide, gradientMap: toon.gradientMap }),
        );
        te.geometry.attributes.position.array.forEach((q, i, a) => {
          if (i % 3 === 2) a[i] = Math.sin(a[i - 2] * 1.4) * 0.35;
        });
        te.position.set(-3.6, 6.8, -7.6);
        te.rotation.set(0, 0.2, 0.2);
        isG[2].add(te);
        for (const [u, v] of [
          [3, -4],
          [-7, 2.5],
          [13, 2],
          [-3.6, 9.5],
          [-12, -4],
          [2, 15],
          [-4.4, -8],
          [17, -3],
        ]) {
          const g = mk(
            [
              P(box(0.95, 0.95, 0.95), '#b98a55', 0, 0.47, 0),
              ...[-1, 1].flatMap((q) => [
                P(box(1.03, 0.14, 0.14), '#8a6038', 0, 0.47 + q * 0.41, 0.45),
                P(box(1.03, 0.14, 0.14), '#8a6038', 0, 0.47 + q * 0.41, -0.45),
              ]),
              P(box(0.14, 1.2, 0.06), '#8a6038', 0, 0.47, 0.49, 0, 0, 0.78),
            ],
            OUT,
          );
          const h = v < -3 && Math.abs(u + 3) < 2.5 ? 1.6 + (-3 - v) * 0.31 : islaH(2, u, v);
          g.position.set(u, h - 0.04, v);
          g.rotation.y = u;
          isG[2].add(g);
          const o = [u, v, 0.5];
          isS[2].push(o);
          cajas.push({ g, u, v, o, on: 1 });
        }
        choF.add(
          mk(
            [
              P(box(1.3, 0.62, 0.85), '#8a4b2d', 0, 0.31, 0),
              P(box(1.36, 0.1, 0.9), '#ffd166', 0, 0.6, 0),
              P(box(0.2, 0.26, 0.08), '#ffd166', 0, 0.5, 0.45),
            ],
            OUT,
          ),
        );
        const lid = mk(
          [
            P(cyl(0.43, 0.43, 1.3, 12), '#a55a35', 0, 0, 0.42, 0, 0, Math.PI / 2),
            P(cyl(0.45, 0.45, 0.12, 12), '#ffd166', -0.4, 0, 0.42, 0, 0, Math.PI / 2),
            P(cyl(0.45, 0.45, 0.12, 12), '#ffd166', 0.4, 0, 0.42, 0, 0, Math.PI / 2),
          ],
          OUT,
        );
        lid.position.set(0, 0.62, -0.42);
        choF.add(lid);
        choF.userData.lid = lid;
        choF.position.set(-4, islaH(2, -4, 18.6) - 0.05, 18.6);
        choF.rotation.y = Math.PI;
        isS[2].push([-4, 18.6, 0.6]);
        isG[2].add(choF);
        MT = 0;
      }
      // 3. la isla que respira
      {
        const N = 44,
          M = 22,
          p = [],
          c = [],
          ix = [];
        for (let i = 0; i <= M; i++)
          for (let j = 0; j <= N; j++) {
            const q = (i / M) * 1.0,
              a = (j / N) * TAU,
              f = q < 0.92 ? q : q,
              ph = f * Math.PI * 0.72,
              s = Math.sin(ph) * 1.001,
              y = 3.5 * Math.cos(ph) - 0.3,
              u = 8 + Math.cos(a) * s * 10.5,
              v = Math.sin(a) * s * 20;
            p.push(u, y, v);
            const k = noise(u * 0.3 + 2, v * 0.3 + 7),
              g = Math.hypot(u - 7, (v + 3) * 0.62) < 4.6 + k * 2.4,
              q2 = C(g ? (k > 0.5 ? '#6fae55' : '#83bd5c') : y < -0.2 ? '#c9d8dd' : k > 0.6 ? '#4d6f84' : '#5b8096');
            c.push(q2.r, q2.g, q2.b);
          }
        for (let i = 0; i < M; i++)
          for (let j = 0; j < N; j++) {
            const k = i * (N + 1) + j;
            ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        g.setIndex(ix);
        g.computeVertexNormals();
        const m = new T.Mesh(g, toon2);
        m.receiveShadow = true;
        isG[3].add(m);
        const W = [
          P(ball(5.6, 20), '#5b8096', 8, -0.9, 19.5, 0, 0, 0, 1.25, 0.62, 1.2),
          P(ball(5.4, 20), '#c9d8dd', 8, -1.9, 19.7, 0, 0, 0, 1.24, 0.6, 1.2),
        ];
        for (const q of [-1, 1])
          W.push(
            P(ball(0.75, 14), '#fffaf0', 8 + q * 6.1, 0.55, 20.6),
            P(ball(0.45, 12), '#17262c', 8 + q * 6.55, 0.6, 20.85),
            P(ball(0.14, 8), '#ffffff', 8 + q * 6.85, 0.8, 21),
            P(ball(2.4, 12), '#4d6f84', 8 + q * 11.4, -0.9, 8, 0, q * 0.5, q * -0.25, 1.5, 0.16, 0.75),
          );
        W.push(P(new T.TorusGeometry(0.62, 0.2, 8, 18), '#3f5d70', 8, 3.05, 9, Math.PI / 2));
        isG[3].add(mk(W, OUT2));
        colaB.add(
          mk(
            [
              P(cyl(0.7, 2.2, 7, 14), '#5b8096', 0, 0, -2.8, -Math.PI / 2 + 0.12),
              ...[-1, 1].map((q) => P(ball(2.6, 14), '#4d6f84', q * 2.5, 0.55, -6.9, 0, q * 0.55, 0, 1.15, 0.13, 0.6)),
            ],
            OUT2,
          ),
        );
        colaB.position.set(8, -0.2, -19);
        isG[3].add(colaB);
        MT = 1;
        const Z = [
          ...hojas(6, islaH(3, 6, -5) - 0.1, -5, 1, 0.4),
          ...hojas(9.5, islaH(3, 9.5, -1) - 0.1, -1, 1, 2.6),
          ...hojas(5, islaH(3, 5, 1) - 0.1, 1, 1, 4.4),
        ];
        isS[3].push([6, -5, 0.2], [9.5, -1, 0.2], [5, 1, 0.2]);
        for (let i = 0; i < 16; i++) {
          const u = 7 + Math.cos(i * 2.4) * (1 + i * 0.22),
            v = -3 + Math.sin(i * 2.4) * (1.4 + i * 0.34);
          Z.push(P(cone(0.11, 0.4, 5), i % 3 ? '#4fa04a' : '#ff9ecb', u, islaH(3, u, v) + 0.16, v));
        }
        isG[3].add(mk(Z, OUT2));
        MT = 0;
        for (const [u, v] of [
          [13, -11],
          [4, -13],
          [8, -16],
          [14.5, 3],
          [2.5, 8],
          [11.5, 13],
          [6, 14.5],
        ]) {
          const y = islaH(3, u, v),
            g = mk(
              [
                P(cone(0.55, 0.75, 8), '#e8dcc4', 0, 0.3, 0),
                P(cyl(0.2, 0.24, 0.12, 8), '#8a5a6a', 0, 0.64, 0),
                P(cone(0.34, 0.5, 8), '#d9c8aa', 0.5, 0.18, 0.2),
                P(cone(0.28, 0.42, 8), '#f2e8d4', -0.42, 0.14, 0.3),
              ],
              OUT,
            );
          g.position.set(u, y, v);
          isG[3].add(g);
          perce.push({ g, u, v, on: 1 });
        }
      }
      const crG = () =>
        mk(
          [
            P(new T.OctahedronGeometry(0.42), '#ffffff', 0, 0, 0, 0, 0, 0, 0.75, 1.35, 0.75),
            P(new T.OctahedronGeometry(0.2), '#ffffff', 0.36, -0.25, 0.1, 0, 0, 0.4, 0.7, 1.3, 0.7),
          ],
          OUT,
          crisMat,
        );
      CRI.forEach(([e, u, v]) => {
        const g = crG(),
          y = e === 2 ? 1.6 + (-3 - v) * 0.31 : islaH(e, u, v);
        g.position.set(u, y + 0.9, v);
        g.userData.y = y + 0.9;
        isG[e].add(g);
        crisM.push(g);
      });
      const c3 = crG();
      c3.position.set(8, 4.5, 9);
      c3.userData.y = 4.6;
      isG[3].add(c3);
      crisM.push(c3);
      pasa.add(
        mk(
          [
            P(box(0.5, 0.42, 1.9), '#a8754a', -3.65, MD + 0.2, PV),
            P(box(0.5, 0.85, 1.9), '#a8754a', -4.15, MD + 0.42, PV),
            P(box(0.4, 1.1, 1.9), '#a8754a', -4.6, MD + 0.55, PV),
          ],
          OUT2,
        ),
      );
      pasa.visible = false;
      alta.add(pasa);
      for (const q of bancos) {
        q.g = new T.Group();
        q.b = [];
        for (let i = 0; i < 6; i++) {
          const g = new T.Group(),
            w = new T.Mesh(
              new T.BufferGeometry().setAttribute(
                'position',
                new T.Float32BufferAttribute(
                  [-1.1, 0.25, -0.1, 0, 0, 0.25, 0, 0, -0.22, 1.1, 0.25, -0.1, 0, 0, -0.22, 0, 0, 0.25],
                  3,
                ),
              ),
              new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }),
            );
          g.add(w);
          q.g.add(g);
          q.b.push(g);
        }
        marG.add(q.g);
      }
    }
    const tabla = new T.Mesh(
      box(1, 0.12, 1.8),
      new T.MeshToonMaterial({ color: 0xb1825a, gradientMap: toon.gradientMap }),
    );
    tabla.castShadow = tabla.receiveShadow = true;
    pasa.add(tabla);
    const chorro = new T.Mesh(
      new T.CylinderGeometry(1.5, 0.45, 6, 14, 1, true),
      new T.MeshBasicMaterial({
        color: 0xe9fbff,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    chorro.position.set(8, 6, 9);
    isG[3].add(chorro);
    const rel = (x, z) => {
      const c = Math.cos(brv.h),
        q = Math.sin(brv.h),
        dx = x - brv.x,
        dz = z - brv.z;
      return [dx * c - dz * q, dx * q + dz * c];
    };
    function tomaT() {
      if (brv.nasa) {
        toast('Primero sube la nasa, o la perdemos');
        return;
      }
      const go = () => {
        brv.tim = 1;
        brv.v = 0;
        brv.banco = 0;
        pl.x = 0;
        pl.z = MZ - 7.25;
        pl.yaw = 0;
        pl.v = 0;
        cy = Math.PI;
        cp = 0.22;
        tone(98, 0, 1.2, 0.16, 'sawtooth', 82);
        if (!S.nav1) {
          S.nav1 = 1;
          toast(phone ? 'Palanca arriba para avanzar, a los lados para girar' : 'W para avanzar, A y D para girar', 4);
        }
      };
      if (brv.en)
        fade(() => {
          brv.en = 0;
          const d = 3;
          brv.z += d;
          go();
        });
      else go();
    }
    function sueltaT() {
      brv.tim = 0;
      cy = Math.PI;
      cp = 0.2;
      $('rumbo').hidden = true;
      const k = bancos.findIndex((q) => Math.hypot(q.x - brv.x, q.z - brv.z) < 55);
      if (k >= 0) {
        brv.banco = k + 1;
        say('Chispa', '¡Estamos encima del cardumen! Aquí pican el doble de rápido y salen los grandes.', 6);
      }
      snap();
    }
    function fondear(k) {
      fade(() => {
        const d = DEST[k];
        brv.tim = 0;
        brv.en = k;
        brv.h = 0;
        brv.v = 0;
        brv.x = d.x - IX0;
        brv.z = d.z - PV;
        $('rumbo').hidden = true;
        brv.to = 0;
        brv.tor = Math.min(brv.tor, 0.2);
        if (!personalClock && brv.tor > 0.1) wx = 'nube';
        for (const q of cajas) {
          q.on = 1;
          q.g.visible = true;
          q.o[2] = 0.5;
        }
        for (const q of perce) {
          q.on = 1;
          q.g.visible = true;
        }
        pl.x = -2.4;
        pl.z = MZ + PV;
        pl.yaw = -Math.PI / 2;
        cy = Math.PI / 2;
        cp = 0.2;
        trail.length = 0;
        snap();
        toast(d.n);
        if (k === 3 && !S.cris[2])
          setTimeout(() => area === 'mar' && say('Capitana Mareva', 'Qué raro. Esa isla no estaba aquí ayer.', 6), 900);
      });
    }
    const nCri = () => Object.keys(S.cris).length;
    function daCri(i, t) {
      S.cris[i] = 1;
      goal();
      save();
      [784, 988, 1319, 1568].forEach((q, j) => tone(q, j * 0.09, 0.5, 0.12, 'triangle'));
      toast(`${t} ${nCri()} de 3`, 3);
    }
    function islaCtx() {
      const e = brv.en,
        u = pl.x - IX0,
        v = pl.z - MZ - PV;
      for (let i = 0; i < 2; i++) {
        const c = CRI[i];
        if (c[0] === e && !S.cris[i] && Math.hypot(u - c[1], v - c[2]) < 1.9) {
          A = { l: 'Tomar el cristal', f: () => daCri(i, 'Cristal del faro:') };
          return 1;
        }
      }
      if (e === 1 && pl.y > 13.6 && Math.hypot(u, v) < 4.3) {
        if (S.faro) return 0;
        A = {
          l: nCri() < 3 ? `Faltan cristales: ${nCri()} de 3` : 'Encender el faro',
          f: () => {
            if (nCri() < 3) {
              toast('El lente necesita sus tres cristales');
              return;
            }
            S.faro = 1;
            S.coins += 900;
            goal();
            save();
            [262, 330, 392, 523, 659, 784, 1047].forEach((q, i) => tone(q, i * 0.13, 1.2, 0.13, 'triangle'));
            say(
              'Don Ulises',
              'Nueve años a oscuras… Mira eso. Se ve hasta el otro lado del mundo. Toma: 900 monedas que guardé para este día.',
              11,
            );
          },
        };
        return 1;
      }
      if (e === 2) {
        if (!S.cofn && Math.hypot(u + 4, v - 18.6) < 2) {
          A = {
            l: 'Abrir el cofre',
            f: () => {
              S.cofn = 1;
              S.coins += 350;
              goal();
              save();
              [523, 659, 784, 1047].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.12, 'triangle'));
              toast('350 monedas del capitán perdido', 3);
            },
          };
          return 1;
        }
        const q = cajas.find((q) => q.on && Math.hypot(u - q.u, v - q.v) < 1.7);
        if (q) {
          A = {
            l: 'Romper la caja',
            f: () => {
              if (brv.golpe > 0) return;
              brv.golpe = 0.42;
              pl.yaw = Math.atan2(q.u - u, q.v - v);
              setTimeout(() => {
                if (!q.on) return;
                q.on = 0;
                q.o[2] = -9;
                q.g.visible = false;
                const w = q.g.position;
                for (let i = 0; i < 2; i++) splashDust(IX0 + q.u, w.y + 0.5, MZ + PV + q.v);
                tone(130, 0, 0.2, 0.2, 'square', 60);
                const m = 8 + Math.floor(Math.random() * 18);
                S.coins += m;
                if (Math.random() < 0.4) {
                  S.bait.senuelo++;
                  toast(`${m} monedas y un señuelo`);
                } else toast(`${m} monedas`);
                tone(988, 0.12, 0.2, 0.1, 'triangle');
                goal();
                save();
              }, 190);
            },
          };
          return 1;
        }
      }
      if (e === 3) {
        const q = perce.find((q) => q.on && Math.hypot(u - q.u, v - q.v) < 1.6);
        if (q) {
          A = {
            l: 'Quitar el percebe',
            f: () => {
              if (brv.golpe > 0) return;
              brv.golpe = 0.42;
              setTimeout(() => {
                if (!q.on) return;
                q.on = 0;
                q.g.visible = false;
                S.coins += 20;
                const n = perce.filter((q) => q.on).length;
                splashDust(IX0 + q.u, q.g.position.y + 0.3, MZ + PV + q.v);
                tone(70 + n * 6, 0.1, 1.6, 0.16, 'sine', 120);
                if (n) toast(n === 6 ? 'La isla se rió. Quedan 6 percebes' : `20 monedas. Quedan ${n}`, 2);
                else if (!S.cris[2]) {
                  daCri(2, '¡Era una ballena! Te devolvió un cristal.');
                  brv.cho = 1.6;
                } else toast('La ballena está feliz', 2);
                goal();
                save();
              }, 190);
            },
          };
          return 1;
        }
      }
      return 0;
    }
    const VIS = [1, 2, 3]
      .map(() => {
        const b = document.createElement('b');
        $('rumbo').append(b);
        return b;
      })
      .concat(
        bancos.map(() => {
          const b = document.createElement('b');
          b.className = 'b';
          $('rumbo').append(b);
          return b;
        }),
      );
    function navega(dt, juega) {
      const B = brv,
        t = U.time.value;
      pasa.visible = !!B.en;
      if (B.en) {
        const g = DEST[B.en].g,
          a = MD + 1.06,
          b = islaH(B.en, g - IX0 - 0.3, 0) - 0.06,
          l = -4.8 - g;
        tabla.scale.x = Math.hypot(l, a - b);
        tabla.position.set((-4.8 + g) / 2, (a + b) / 2, PV);
        tabla.rotation.z = Math.atan2(a - b, l);
      }
      if (B.tim && juega) {
        const ix = clamp((keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, -1, 1),
          iy = clamp((keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y, -1, 1),
          mx = iy > 0 ? iy * 24 * (keys.shift ? 1.25 : 1) : iy * 7;
        B.v += (mx - B.v) * (1 - Math.exp(-dt * (iy ? 0.75 : 0.45)));
        B.gi = (B.gi || 0) + (ix - (B.gi || 0)) * (1 - Math.exp(-dt * 2));
        B.h -= B.gi * dt * (0.16 + 0.3 * Math.min(1, Math.abs(B.v) / 12));
        B.x += Math.sin(B.h) * B.v * dt;
        B.z += Math.cos(B.h) * B.v * dt;
        B.roll += B.gi * 0.05 * Math.min(1, Math.abs(B.v) / 14);
        rueda.rotation.z = -B.gi * 2.6;
        for (let k = 1; k < 4; k++) {
          const d = DEST[k],
            dx = B.x - d.x,
            dz = B.z - d.z,
            l = Math.hypot(dx, dz);
          if (l < 47) {
            B.x = d.x + (dx / l) * 47;
            B.z = d.z + (dz / l) * 47;
            if (Math.abs(B.v) > 6) {
              tone(80, 0, 0.4, 0.18, 'triangle', 45);
              toast('¡Cuidado con las piedras!');
            }
            B.v *= 0.9;
          }
        }
        const R = Math.hypot(B.x, B.z);
        if (R > 760) {
          B.x *= 760 / R;
          B.z *= 760 / R;
          if (!(B.lim > t)) {
            B.lim = t + 9;
            say('Capitana Mareva', 'De aquí para allá el mapa está en blanco. Da la vuelta.', 4);
          }
        }
        if (dragT <= 0) cy += adiff(Math.PI, cy) * (1 - Math.exp(-dt * 1.6));
        B.mo = (B.mo || 0) - dt;
        if (B.mo < 0) {
          B.mo = 0.32;
          tone(46 + Math.abs(B.v) * 1.1, 0, 0.3, 0.05, 'sawtooth');
        }
        B.cer = 0;
        for (let k = 1; k < 4; k++) if (Math.hypot(B.x - DEST[k].x, B.z - DEST[k].z) < 88) B.cer = k;
      }
      mU.nv.value.set(B.x, B.z, Math.cos(B.h), Math.sin(B.h));
      for (let k = 1; k < 4; k++) {
        const [x, z] = rel(DEST[k].x, DEST[k].z),
          g = isG[k];
        g.position.set(x, 0, z);
        g.rotation.y = -B.h;
        g.visible = x * x + z * z < 950 * 950;
      }
      bancos.forEach((q, i) => {
        const [x, z] = rel(q.x, q.z);
        q.g.position.set(x, 0, z);
        q.b.forEach((g, j) => {
          const a = t * (0.7 + j * 0.06) + j * 1.05,
            R = 5 + j * 1.3;
          g.position.set(Math.cos(a) * R, 8 + Math.sin(t * 1.3 + j * 2) * 1.6 + j * 0.5, Math.sin(a) * R);
          g.rotation.y = -a;
          g.scale.set(1.5, 1.5 + Math.sin(t * 9 + j) * 2.4, 1.5);
        });
      });
      // vida de cada lugar
      luzF.visible = !!S.faro;
      luzF.rotation.y = t * 0.55;
      crisM.forEach((g, i) => {
        g.visible = !S.cris[i] && (i < 2 || perce.every((q) => !q.on));
        g.rotation.y = t * 1.2;
        g.position.y = g.userData.y + Math.sin(t * 2 + i) * 0.12;
      });
      choF.userData.lid.rotation.x += ((S.cofn ? -1.9 : 0) - choF.userData.lid.rotation.x) * (1 - Math.exp(-dt * 5));
      colaB.rotation.x = Math.sin(t * 0.7) * 0.16 + 0.06;
      B.sop = (B.sop ?? 6) - dt;
      if (B.sop < 0) {
        B.sop = 8;
        B.cho = 1.5;
        if (B.en === 3) {
          tone(240, 0, 1.1, 0.12, 'sawtooth', 90);
          plop(0.4);
        }
      }
      B.cho = Math.max(0, (B.cho || 0) - dt);
      const c = Math.sin(Math.min(1, B.cho / 1.5) * Math.PI);
      chorro.visible = B.cho > 0;
      chorro.scale.set(0.6 + c * 0.5, Math.max(0.02, c), 0.6 + c * 0.5);
      chorro.position.y = 3.1 + c * 3;
      if (juega && B.en === 3 && B.cho > 0.6 && !B.vue && Math.hypot(pl.x - IX0 - 8, pl.z - MZ - PV - 9) < 1.5) {
        B.vue = 1.9;
        tone(300, 0, 0.7, 0.14, 'triangle', 900);
        if (!B.vu1) {
          B.vu1 = 1;
          S.coins += 30;
          toast('¡La isla te estornudó! 30 monedas', 2.4);
          goal();
        }
      }
      if (B.vue > 0) {
        B.vue -= dt;
        if (B.vue <= 0) {
          B.vue = 0;
          splashDust(pl.x, pl.y, pl.z);
          tone(90, 0, 0.2, 0.16, 'triangle', 50);
        }
      }
      // letreros de rumbo
      $('rumbo').hidden = !B.tim || panelOn;
      if (B.tim) {
        const W = innerWidth,
          H = innerHeight;
        VIS.forEach((b, i) => {
          const d = i < 3 ? DEST[i + 1] : bancos[i - 3],
            [x, z] = rel(d.x, d.z),
            l = Math.hypot(x, z);
          const p = V(x, i < 3 ? 26 : 15, MZ + z).project(cam),
            at = p.z > 1;
          let sx = (at ? -p.x : p.x) * 0.5 + 0.5,
            sy = 0.5 - p.y * 0.5;
          if (at) {
            sx = sx < 0.5 ? 0 : 1;
            sy = 0.4;
          }
          b.textContent = `${i < 3 ? DEST[i + 1].n : 'Cardumen'} ${Math.round(l)} m`;
          const w = b.offsetWidth / 2 + 8,
            fu = sx * W < w || sx * W > W - w;
          if (i > 2 && fu) {
            b.style.opacity = 0;
            return;
          }
          b.style.opacity = 1;
          b.style.transform = `translate(${clamp(sx * W, w, W - w)}px,${clamp(sy * H, H * 0.2 + (fu ? i * 34 : 0), H * 0.6)}px) translate(-50%,-100%)`;
        });
      }
    }
    // sombras, aletas, tentáculos, espuma
    const marSh = Array.from({ length: 8 }, (_, i) => {
      const m = new T.Mesh(
        shGeo,
        new T.MeshBasicMaterial({
          color: 0x04202c,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      m.renderOrder = 3;
      m.position.set((i % 2 ? 1 : -1) * (9 + i * 2), 0.4, MZ - 10 + i * 4);
      m.userData = { a: i, v: 0.8, s: 1, w: 0 };
      m.visible = false;
      scene.add(m);
      noRefl.push(m);
      return m;
    });
    const aletas = Array.from({ length: 5 }, (_, i) => {
      const g = new T.Group(),
        f = new T.Shape(
          [
            [0.55, 0],
            [-0.15, 1.05],
            [-0.42, 1],
            [-0.5, 0],
          ].map((p) => new T.Vector2(...p)),
        ),
        e = new T.ExtrudeGeometry(f, { depth: 0.1, bevelEnabled: false }),
        c = new T.Shape(
          [
            [0.2, 0],
            [-0.25, 0.6],
            [-0.38, 0.55],
            [-0.2, 0],
          ].map((p) => new T.Vector2(...p)),
        ),
        d = new T.ExtrudeGeometry(c, { depth: 0.07, bevelEnabled: false });
      g.add(
        mk(
          [
            P(e, '#54636e', 0, -0.12, -0.05),
            P(d, '#54636e', -2.1, -0.1, -0.03),
            P(ball(0.8, 12), '#3e4d57', -0.6, -0.55, 0, 0, 0, 0, 2.3, 0.45, 0.7),
          ],
          0,
        ),
      );
      g.userData = { r: 13 + i * 4.5, p: i * 1.3, v: (i % 2 ? 1 : -1) * (0.16 + 0.03 * i) };
      alta.add(g);
      return g;
    });
    const tentas = [
      [-1, 3.2],
      [1, 7],
      [-1, -9],
      [1, -6.8],
    ].map(([q, z], i) => {
      const g = new T.Group(),
        seg = [];
      let p = g;
      for (let j = 0; j < 11; j++) {
        const a = new T.Group(),
          k = 1 - j / 12.5,
          w = 0.52 * k,
          h = 0.78;
        a.position.y = j ? h * 0.92 : 0;
        a.add(
          mk(
            [
              P(cyl(w * 0.9, w, h, 12), j % 3 === 1 ? '#8d2f45' : '#a83a52', 0, h / 2, 0),
              P(ball(w * 0.92, 10), '#a83a52', 0, h, 0),
              ...[-1, 1].map((s) =>
                P(ball(w * 0.3, 7), '#f4b3b0', -q * w * 0.82, h * 0.5, s * w * 0.42, 0, 0, 0, 0.5, 1, 1),
              ),
            ],
            OUT2,
          ),
        );
        p.add(a);
        seg.push(a);
        p = a;
      }
      g.position.set(q * (anchoB(z) + 0.75), -11, z);
      g.visible = false;
      alta.add(g);
      return { g, seg, q, z, hp: 0, y: -11, s: 0 };
    });
    const manto = new T.Mesh(
      new T.PlaneGeometry(26, 4.4, 26, 6),
      new T.ShaderMaterial({
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        uniforms: { time: U.time, amb: watU.amb, k: { value: 0 } },
        vertexShader:
          'uniform float time;varying vec2 u;void main(){u=uv;vec3 p=position;float c=(uv.y-.2);p.z+=c*c*2.6+sin(uv.x*22.+time*7.)*.18;p.y+=sin(uv.x*13.+time*5.)*.22*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader: `varying vec2 u;uniform float time,k;uniform vec3 amb;${NOISE}void main(){float n=vn(vec2(u.x*26.,u.y*5.-time*4.))*.6+vn(vec2(u.x*60.,u.y*12.-time*7.))*.4;float f=smoothstep(.45,.95,u.y+n*.45);vec3 c=mix(vec3(.12,.42,.5),vec3(.95,.99,1.),f);float a=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*(1.-smoothstep(.72,1.,u.y+n*.22-.1));gl_FragColor=vec4(c*amb*1.1,a*(.72+.28*f)*k);
 #include <colorspace_fragment>
 }`,
      }),
    );
    manto.visible = false;
    manto.renderOrder = 6;
    alta.add(manto);
    const trueno = () => {
      if (!ac || S.mute || !audio.buf) return;
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        n = ac.currentTime + 0.25 + Math.random() * 0.9;
      s.buffer = audio.buf;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(420, n);
      f.frequency.exponentialRampToValueAtTime(70, n + 2.4);
      g.gain.setValueAtTime(0.0001, n);
      g.gain.linearRampToValueAtTime(0.5, n + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0005, n + 2.6);
      s.connect(f).connect(g).connect(master);
      s.start(n);
      s.stop(n + 2.7);
    };
    const enGrua = () => Math.hypot(pl.x - 2.7, pl.z - MZ - 2.4) < 1.9,
      tentaC = () => {
        if (!brv.pul) return null;
        let b = null,
          m = 3.3;
        for (const q of tentas)
          if (q.hp > 0 && q.y > -2) {
            const d = Math.hypot(pl.x - q.g.position.x, pl.z - MZ - q.z);
            if (d < m) {
              m = d;
              b = q;
            }
          }
        return b;
      };
    function marCtx() {
      if (brv.tum > 0 || brv.vue > 0) return;
      if (brv.tim) {
        const k = brv.cer;
        if (k) A = { l: 'Fondear en ' + DEST[k].c, f: () => fondear(k) };
        else A = { l: 'Soltar el timón', f: sueltaT };
        if (k) B = { l: 'Soltar el timón', f: sueltaT };
        return;
      }
      if (Math.hypot(pl.x, pl.z - MZ + 7) < 1.5 && pl.y > MD + 2) {
        A = { l: 'Tomar el timón', f: tomaT };
        return;
      }
      if (brv.en && pl.x < -6) {
        if (islaCtx()) return;
      }
      if (brv.torno) {
        A = { l: brv.torno.jal > 0 ? '¡Suelta!' : 'Mantén para subir la nasa', h: 1 };
        return;
      }
      if (brv.ola && brv.ola.t < 0) {
        A = { l: '¡Mantén para agarrarte!', h: 1 };
        return;
      }
      const q = tentaC();
      if (q) {
        A = { l: '¡Golpear!', f: () => golpe(q) };
        return;
      }
      if (enGrua() && !brv.pul) {
        const n = brv.nasa;
        if (!n)
          A = {
            l: 'Soltar una nasa',
            f: () => {
              brv.nasa = { t: 0, baja: 0, x: 9.5, z: 2.5 };
              tone(180, 0, 0.5, 0.1, 'sawtooth', 120);
              toast('La nasa va al fondo. Vuelve en un rato para subirla');
            },
          };
        else if (n.t >= 30)
          A = {
            l: 'Subir la nasa',
            f: () => {
              brv.torno = { p: 0, jal: 0, nx: 1.6, d: 0 };
              pl.yaw = Math.PI / 2;
            },
          };
        else A = { l: `Nasa en el fondo: ${Math.ceil(30 - n.t)} s`, f: () => toast('Dale tiempo a los cangrejos') };
        return;
      }
      if (Math.hypot(pl.x - 3.95, pl.z - MZ + 8.6) < 2) {
        A = { l: 'Vender a Nori', f: shop };
        return;
      }
      if (Math.hypot(pl.x - 1, pl.z - MZ + 5) < 2.1) {
        A = { l: 'Pedir volver a tierra', f: mapa };
        return;
      }
      if (castSpot(1) && pl.v < 0.6)
        A = {
          l: 'Mantén para lanzar',
          h: 1,
          f: () => {
            F = { st: 'charge', p: 0, up: 1 };
          },
        };
    }
    function golpe(q) {
      if (brv.golpe > 0) return;
      brv.golpe = 0.42;
      pl.yaw = Math.atan2(q.g.position.x - pl.x, MZ + q.z - pl.z);
      setTimeout(() => {
        if (q.hp <= 0) return;
        q.hp--;
        q.s = 1;
        tone(140, 0, 0.14, 0.2, 'square', 60);
        tone(90, 0.03, 0.2, 0.16, 'triangle', 45);
        splashDust(q.g.position.x - q.q * 0.6, MD + 1.4, MZ + q.z);
        if (q.hp <= 0) {
          tone(420, 0, 0.3, 0.1, 'triangle', 160);
          const n = tentas.filter((t) => t.hp > 0).length;
          if (n) toast(`¡Se suelta! Quedan ${n}`, 1.6);
        }
      }, 170);
    }
    function finPulpo(ok) {
      brv.pul = null;
      $('torno').hidden = true;
      tentas.forEach((q) => (q.hp = 0));
      brv.pulT = 110 + Math.random() * 70;
      if (ok) {
        S.coins += 160;
        S.mpul = (S.mpul || 0) + 1;
        [392, 523, 659, 784].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.12, 'triangle'));
        say('Toño', '¡Así se hace! Se fue con dolor de cabeza. Bueno, de lo que tenga. Toma 160 monedas.', 7);
      } else {
        const c = Math.min(S.coins, 40);
        S.coins -= c;
        say('Chispa', `Se llevó una caja con ${c} monedas de pescado. La próxima le damos más duro.`, 7);
      }
      goal();
      save();
    }
    function subeNasa() {
      const n = brv.nasa,
        k = Math.min(1, (n.t - 30) / 60),
        e = 3 + Math.floor(Math.random() * 4 + k * 3 + brv.tor * 3) - brv.torno.d,
        c = Math.max(1, e),
        re = Math.random() < 0.14 + 0.14 * brv.tor,
        g = c * 16 + (re ? 120 : 0);
      brv.torno = null;
      brv.nasa = null;
      $('torno').hidden = true;
      S.coins += g;
      S.ncan = (S.ncan || 0) + c;
      S.bait.camaron += 2;
      goal();
      save();
      [659, 784, 1047].forEach((q, i) => tone(q, i * 0.08, 0.35, 0.12, 'triangle'));
      say('Toño', `${c} cangrejos${re ? ' y una centolla real' : ''}: ${g} monedas. Y 2 camarones para carnada.`, 7);
    }
    function marMove(dt) {
      if (brv.tim || brv.vue > 0) return 1;
      if (brv.tum > 0) {
        brv.tum -= dt;
        const x = pl.x + brv.lx * dt * Math.max(0, brv.tum - 0.5) * 2.6;
        if (cubierta(x, pl.z) && !blocked(x, pl.z)) pl.x = x;
        return 1;
      }
      if (brv.torno || brv.golpe > 0 || (brv.ola && brv.ola.t < 0 && hold)) return 1;
      return 0;
    }
    function brava(dt) {
      const on = area === 'mar',
        t = U.time.value,
        B = brv;
      alta.visible = on;
      for (const m of marSh) m.visible = on;
      if (!on) {
        if (B.fue) {
          B.fue = 0;
          sky.rotation.set(0, 0, 0);
          $('torno').hidden = true;
          tentas.forEach((q) => (q.g.visible = false));
        }
        return;
      }
      B.fue = 1;
      const juega = mode === 'play' && !panelOn;
      // el tiempo cambia solo: calma, aviso y tormenta
      if (personalClock) {
        // La lluvia de la sala determina la tormenta. Fondear protege solo este barco.
        const storm = wx === 'lluvia' && !B.en ? 1 : 0;
        if (juega && storm !== B.to && !B.en) {
          say('Capitana Mareva', storm ? 'Se viene una fea. ¡Todos con las botas puestas!' : 'Ya pasó. Cuenten los dedos.', 5);
          if (storm) B.olaT = 12;
        }
        B.to = storm;
        B.tor = B.en ? 0 : U.rain.value;
      } else if (juega && B.en) {
        B.to = 0;
        B.t = Math.max(B.t, 25);
      }
      if (!personalClock && juega && !B.en) {
        B.t -= dt;
        if (B.t < 0) {
          B.to = B.to ? 0 : 1;
          B.t = B.to ? 70 + Math.random() * 30 : 55 + Math.random() * 30;
          wx = B.to ? 'lluvia' : 'sol';
          wxT = 200;
          if (B.to) {
            say('Capitana Mareva', 'Se viene una fea. ¡Todos con las botas puestas!', 6);
            B.olaT = 12;
          } else say('Capitana Mareva', 'Ya pasó. Cuenten los dedos.', 5);
        }
      }
      if (!personalClock) {
        B.tor += (B.to - B.tor) * (1 - Math.exp(-dt * 0.22));
        if (!B.to && wx === 'lluvia' && B.tor < 0.6) wx = 'nube';
        wxT = 200;
      }
      mU.amp.value = lerp(0.55, 2.5, B.tor);
      const abr = B.en ? 0.12 : 1;
      mU.off.value += dt * (B.en || B.tim ? 0 : 1.2 + B.tor);
      mU.amp.value *= B.en ? 0.8 : 1;
      const am = lerp(0.022, 0.095, B.tor) * abr;
      B.roll = am * (Math.sin(t * 0.62) + 0.45 * Math.sin(t * 1.07 + 1));
      B.pit = am * 0.55 * (Math.sin(t * 0.8 + 0.6) + 0.4 * Math.sin(t * 1.33));
      marG.rotation.set(B.pit, 0, -B.roll);
      marG.position.y = B.en ? 0 : -0.25 + Math.sin(t * 0.9) * lerp(0.12, 0.55, B.tor);
      sky.rotation.order = 'XZY';
      sky.rotation.set(B.pit, -B.h, -B.roll);
      navega(dt, juega);
      sun.intensity *= 1 - 0.6 * B.tor;
      hemi.intensity *= 1 - 0.22 * B.tor;
      const ni = skyU.night.value;
      scene.fog.color.lerp(C('#4d616b').multiplyScalar(1 - 0.75 * ni), B.tor * 0.7);
      skyU.hor.value.lerp(scene.fog.color, B.tor * 0.8);
      skyU.top.value.lerp(C('#2f3f4a').multiplyScalar(1 - 0.7 * ni), B.tor * 0.75);
      scene.fog.near = lerp(150, 14, B.tor);
      scene.fog.far = lerp(950, 250, B.tor);
      mU.fogN.value = scene.fog.near;
      mU.fogF.value = scene.fog.far;
      B.ray = Math.max(0, B.ray - dt * 3.2);
      if(sharedNow && B.tor>.55){
        const ms=sharedNow(), slot=Math.floor(ms/9800);
        if(B.skySlot!==slot){
          B.skySlot=slot;
          if(ms%9800<500){B.ray=still?0:1;trueno()}
        }
      }else if (B.tor > 0.55 && (B.rayT -= dt) < 0) {
        B.rayT = 5 + Math.random() * 9;
        B.ray = 1;
        trueno();
      }
      const fl = B.ray > 0.75 || (B.ray > 0.3 && B.ray < 0.5) ? B.ray : 0;
      mU.fl.value = fl;
      if (fl) {
        hemi.intensity += 2.6 * fl;
        scene.fog.color.lerp(C('#cfd9ea'), 0.6 * fl);
        skyU.hor.value.lerp(C('#dfe8f7'), 0.7 * fl);
      }
      lights.forEach((l, i) => {
        l.position.set([-4, 4, 0][i], MD + 3, MZ + [2, -1.5, 9][i]);
        l.intensity = 26 * Math.max(ni, B.tor * 0.7);
      });
      radar.rotation.y = t * 1.5;
      for (const g of aletas) {
        const u = g.userData,
          a = t * u.v + u.p,
          r2 = u.r + Math.sin(t * 0.3 + u.p) * 2,
          x = Math.sin(a) * r2,
          z = Math.cos(a) * r2 * 1.5;
        g.position.set(x, marY(x, MZ + z) + 0.1 + Math.sin(t * 0.7 + u.p * 3) * 0.28 - 0.1, z);
        g.rotation.y = a + (u.v > 0 ? 0 : Math.PI) + Math.sin(t * 2 + u.p) * 0.1;
      }
      for (const m of marSh) {
        const u = m.userData;
        if (!u.hunt) {
          u.a += Math.sin(t * 0.5 + u.s * 9 + m.id) * dt * 0.6;
          m.position.x += Math.sin(u.a) * dt * u.v;
          m.position.z += Math.cos(u.a) * dt * u.v;
          const q = Math.hypot(m.position.x, (m.position.z - MZ) * 0.6);
          if (q < 8 || q > 24)
            u.a = Math.atan2((q < 8 ? 1 : -1) * m.position.x, (q < 8 ? 1 : -1) * (m.position.z - MZ));
        } else {
          const dx = F ? F.x - m.position.x : 0,
            dz = F ? F.z - m.position.z : 0;
          if (u.hv) {
            m.position.x += Math.sin(u.a) * dt * u.hv;
            m.position.z += Math.cos(u.a) * dt * u.hv;
          }
          u.hunt = 0;
        }
        m.position.y = marY(m.position.x, m.position.z) + 0.12;
        m.rotation.y = u.a;
        m.scale.setScalar(u.s);
      }
      // nasas
      const N = B.nasa;
      if (N && juega) {
        if (N.baja < 1) N.baja += dt / 3.2;
        N.t += dt;
        if (N.t >= 30 && !N.ok) {
          N.ok = 1;
          toast('La nasa está lista. Súbela con la grúa');
          tone(880, 0, 0.12, 0.1, 'triangle');
          tone(1175, 0.12, 0.2, 0.1, 'triangle');
        }
      }
      {
        const k = N ? Math.min(1, N.baja) : 0,
          sube = B.torno ? B.torno.p : 0,
          gi = N ? lerp(0, Math.PI * 0.5, sm(Math.min(1, k * 2.2))) : 0;
        grua.rotation.y = gi + (B.torno ? Math.sin(t * 9) * 0.012 : 0);
        const px = 3.7 + Math.sin(gi) * 4.3,
          pz = 1.6 + Math.cos(gi) * 4.3,
          tp = MD + 3.4,
          ab = N ? (k < 0.45 ? MD + 1.7 : lerp(MD + 1.7, -3.5, sm((k - 0.45) / 0.55))) : MD + 1.05;
        const y = B.torno ? lerp(-3.5, MD + 1.7, sube) : ab;
        jaula.position.set(px, y, pz);
        jaula.rotation.set(Math.sin(t * 1.3) * 0.06 - B.pit, gi * 0.6, B.roll * 1.6);
        jaula.visible = !N || k < 1 || !!B.torno;
        cable.position.set(px, (y + tp) / 2, pz);
        cable.scale.y = Math.max(0.1, tp - y);
        cable.visible = jaula.visible;
        boyaN.visible = !!N && k >= 1 && !B.torno;
        if (boyaN.visible) {
          boyaN.position.set(9.5, marY(9.5, MZ + 3) + 0.1, 3);
          boyaN.rotation.set(Math.sin(t * 1.1) * 0.2, 0, Math.sin(t * 1.4) * 0.22);
        }
        if (N && k > 0.7 && !N.pl) {
          N.pl = 1;
          splash(px, MZ + pz, 20, 1.6);
          plop(0.5);
        }
      }
      if (B.torno && juega) {
        const Q = B.torno;
        Q.nx -= dt;
        if (Q.jal > 0) {
          Q.jal -= dt;
          if (hold) {
            Q.p = Math.max(0, Q.p - dt * 0.32);
            Q.mal = (Q.mal || 0) + dt;
            if (Q.mal > 0.35 && !Q.c) {
              Q.c = 1;
              Q.d++;
              tone(110, 0, 0.2, 0.16, 'sawtooth', 70);
              toast('¡Se escapan! Suelta cuando jala', 1.4);
            }
          }
          if (Q.jal <= 0) {
            Q.nx = 1.2 + Math.random() * 1.5;
            Q.c = 0;
            Q.mal = 0;
          }
        } else {
          if (hold) Q.p += dt * 0.17;
          else Q.p = Math.max(0, Q.p - dt * 0.03);
          if (Q.nx < 0) {
            Q.jal = 0.75 + Math.random() * 0.5;
            tone(220, 0, 0.16, 0.12, 'square', 330);
          }
        }
        if (hold && (Q.s = (Q.s || 0) - dt) < 0) {
          Q.s = 0.17;
          tone(95 + Q.p * 70, 0, 0.1, 0.07, 'sawtooth');
        }
        const e = $('torno');
        e.hidden = false;
        e.className = Q.jal > 0 ? 'jala' : '';
        e.innerHTML = `<i style="width:${Q.p * 100}%"></i><span>${Q.jal > 0 ? '¡Jala el mar! Suelta' : 'Subiendo la nasa'}</span>`;
        if (Q.p >= 1) subeNasa();
      }
      // En sala, todos reciben el mismo aviso desde el mismo costado.
      const swell=sharedNow?.(),waveSlot=Math.floor(swell/19000);
      if (
        juega &&
        !B.en &&
        !B.tim &&
        B.tor > 0.55 &&
        !B.ola &&
        !F &&
        !B.torno &&
        !B.pul &&
        !busy &&
        (sharedNow ? swell%19000<700 && B.waveSlot!==waveSlot : (B.olaT -= dt)<0)
      ) {
        if(sharedNow)B.waveSlot=waveSlot;
        B.ola = { t:-2.4, s:sharedNow?(waveSlot%2?1:-1):Math.random()<.5?-1:1 };
        toast(`¡Ola por ${B.ola.s > 0 ? 'estribor' : 'babor'}! Agárrate`, 2.2);
        tone(98, 0, 1.6, 0.18, 'sawtooth', 62);
        tone(660, 0, 0.18, 0.12, 'square');
        tone(660, 0.28, 0.18, 0.12, 'square');
      }
      if (B.ola) {
        const o = B.ola,
          t0 = o.t;
        if (juega) o.t += dt;
        const k = clamp((o.t + 0.75) / 1.9);
        manto.visible = o.t > -0.75 && k < 1;
        if (manto.visible) {
          manto.position.set(lerp(o.s * 8.5, -o.s * 8.5, k), MD + 1.5 + Math.sin(k * Math.PI) * 0.9, 1);
          manto.rotation.set(0, (o.s * -Math.PI) / 2, 0);
          manto.material.uniforms.k.value = Math.sin((Math.min(1, k * 1.6) * Math.PI) / 2) * (1 - sm((k - 0.7) / 0.3));
        }
        if (t0 < 0 && o.t >= 0) {
          tone(70, 0, 0.8, 0.24, 'triangle', 38);
          plop(0.6);
          for (let i = 0; i < 5; i++)
            splashDust(pl.x + (Math.random() - 0.5) * 5, MD, pl.z + (Math.random() - 0.5) * 7);
          if (hold) {
            S.coins += 5;
            toast('¡Bien agarrado! 5 monedas de propina', 1.8);
            tone(784, 0.1, 0.25, 0.1, 'triangle');
          } else {
            B.tum = 1.7;
            B.lx = -o.s * 3.1;
            const c = Math.min(S.coins, 8);
            S.coins -= c;
            toast(c ? `¡Al piso! El mar se llevó ${c} monedas` : '¡Al piso!', 2);
          }
          goal();
        }
        if (o.t > 1.3) {
          B.ola = null;
          manto.visible = false;
          B.olaT = 11 + Math.random() * 12;
        }
      } else manto.visible = false;
      if (!B.torno && !B.pul && !$('torno').hidden) $('torno').hidden = true;
      // el pulpo se sube al barco
      if (
        juega &&
        !B.en &&
        !B.tim &&
        !B.pul &&
        !F &&
        !B.torno &&
        !B.ola &&
        !busy &&
        (B.pulT -= dt * (B.tor > 0.5 ? 1.4 : 0.7)) < 0
      ) {
        B.pul = { t: 42 };
        tentas.forEach((q) => {
          q.hp = 3;
          q.s = 0;
        });
        say('Capitana Mareva', '¡PULPO! ¡Péguenle a los tentáculos antes de que nos lleve algo!', 6);
        [110, 104, 98, 92].forEach((q, i) => tone(q, i * 0.22, 0.5, 0.17, 'sawtooth', q * 0.8));
      }
      for (const q of tentas) {
        const v = q.hp > 0 && B.pul ? 0 : -11;
        q.y += (v - q.y) * (1 - Math.exp(-dt * (v ? 1.5 : 1.1)));
        q.s = Math.max(0, q.s - dt * 2.6);
        q.g.visible = q.y > -10.4;
        if (!q.g.visible) continue;
        q.g.position.y = q.y + 0.9;
        q.seg.forEach((a, j) => {
          const k = j / 10,
            u = t * 1.7 + q.z + j * 0.42;
          a.rotation.z =
            q.q * (j < 5 ? -0.02 : 0.12 + 0.26 * k) + Math.sin(u) * 0.07 * (1 + k) + q.s * Math.sin(t * 40) * 0.09;
          a.rotation.x = Math.sin(u * 0.8 + 1) * 0.08 * (1 + k);
        });
        q.g.scale.setScalar(1 + q.s * 0.12);
      }
      if (B.pul && juega) {
        B.pul.t -= dt;
        const n = tentas.reduce((a, q) => a + q.hp, 0),
          e = $('torno');
        e.hidden = false;
        e.className = 'pul';
        e.innerHTML = `<i style="width:${(n / 12) * 100}%"></i><span>Pulpo: ${Math.ceil(B.pul.t)} s</span>`;
        if (!n) finPulpo(1);
        else if (B.pul.t < 0) finPulpo(0);
      }
      if (B.golpe > 0) B.golpe -= dt;
    }
    function poseMar() {
      if (area !== 'mar' || mode !== 'play') return;
      const B = brv;
      if (B.tim) {
        aL.rotation.set(-1.35, 0, 0.12 + (B.gi || 0) * 0.3);
        aR.rotation.set(-1.35, 0, -0.12 + (B.gi || 0) * 0.3);
      }
      if (B.vue > 0) {
        const k = 1 - B.vue / 1.9;
        hero.position.y += 34 * k * (1 - k);
        hero.rotation.y += k * TAU * 2;
        aL.rotation.set(-2.8, 0, 0.5);
        aR.rotation.set(-2.8, 0, -0.5);
        hero.rotation.z = 0;
        return;
      }
      if (!B.tum || B.tum < 0) {
        hero.rotation.x = 0;
        hero.rotation.z = B.roll * -0.5;
      } else {
        const k = sm(Math.min(1, (1.7 - B.tum) * 5)) * sm(Math.min(1, B.tum * 2.6));
        hero.rotation.x = -1.45 * k;
        hero.position.y += 0.12 * k;
        aL.rotation.set(-2.4 * k, 0, 0.9);
        aR.rotation.set(-2.4 * k, 0, -0.9);
      }
      if (B.golpe > 0) {
        const k = 1 - B.golpe / 0.42;
        aR.rotation.set(k < 0.4 ? (-2.9 * k) / 0.4 : -2.9 + (2.6 * (k - 0.4)) / 0.6, 0, -0.1);
        torso.rotation.x = k < 0.4 ? -0.15 : 0.3 * (1 - k);
      }
      if (B.torno) {
        aL.rotation.set(-1.2 + Math.sin(U.time.value * (hold ? 11 : 1)) * 0.35, 0, 0.15);
        aR.rotation.set(-1.2 - Math.sin(U.time.value * (hold ? 11 : 1)) * 0.35, 0, -0.15);
      }
      if (B.ola && B.ola.t < 0.8 && hold) {
        torso.rotation.x = 0.55;
        lL.rotation.x = -0.4;
        lR.rotation.x = 0.4;
        aL.rotation.set(-1.3, 0, -0.3);
        aR.rotation.set(-1.3, 0, 0.3);
      }
    }
    /* ───────── Isla Pirata ───────── */
    const pirG = new T.Group();
    pirG.position.z = PTZ;
    scene.add(pirG);
    noRefl.push(pirG);
    const cofG = new T.Group(),
      equisG = new T.Group(),
      velas = [],
      bandP = [],
      TIRO = [],
      canP = new T.Group(),
      canT = new T.Group(),
      balas = [],
      guiaM = [],
      antor = [];
    const pir = {
      du: null,
      can: null,
      nido: 0,
      tir: null,
      pala: 0,
      hoy: [],
      reT: 0,
      esp: null,
      nue() {
        Object.assign(pir, { du: null, can: null, nido: 0, tir: null, pala: 0, hoy: [], reT: 0 });
        for (let i = 0; i < 3; i++) pir.hoy.push(sitioP());
        if (!S.pirh) {
          S.pirh = 1;
          setTimeout(
            () =>
              area === 'pirata' &&
              say(
                'Tico',
                '¡Un cliente nuevo! Digo, un pirata nuevo. El gran tesoro está en un mapa roto en cuatro pedazos. Ven y te cuento quién los tiene.',
                10,
              ),
            1500,
          );
        }
        goal();
        save();
      },
    };
    const sitioP = () => {
        for (let i = 0; i < 400; i++) {
          const u = Math.random() * 150 - 75,
            v = Math.random() * 120 - 75,
            x = u,
            z = PTZ + v,
            h = pirH(x, z);
          if (
            h > 0.7 &&
            h < 14 &&
            canStand(x, z) &&
            !onDeck(x, z) &&
            !blocked(x, z) &&
            Math.hypot(u - PIX.cra[0], v - PIX.cra[1]) > 16 &&
            Math.hypot(u - PIX.equis[0], v - PIX.equis[1]) > 9 &&
            !pir.hoy.some((q) => Math.hypot(q.u - u, q.v - v) < 22)
          )
            return { u, v };
        }
        return { u: -8, v: 30 };
      },
      nPza = () => Object.keys(S.pza).length;
    const pirMeta = () =>
      S.pirX
        ? S.album.sierpe
          ? 'La Vieja Sierpe es tuya. Los piratas te saludan primero.'
          : S.pdu.coral
            ? 'De noche, con la caña de montaña, busca a la Vieja Sierpe en la bahía.'
            : 'Reta a la Capitana Coral a un duelo en su barco.'
        : nPza() > 3
          ? 'El mapa está completo: cava en la equis roja, al este del cerro.'
          : `Pedazos del mapa: ${nPza()} de 4. Faltan: ${[
              [!S.pza.rita, 'Rita, en la playa'],
              [!S.pza.canon, 'el cañón del fuerte'],
              [!S.pza.hueso, 'Huesos, en la calavera'],
              [!S.pza.cofa, 'la cofa del barco'],
            ]
              .filter((q) => q[0])
              .map((q) => q[1])
              .join('; ')}.`;
    function daPza(k) {
      if (S.pza[k]) return;
      S.pza[k] = 1;
      goal();
      save();
      [523, 659, 784, 1047].forEach((q, i) => tone(q, i * 0.1, 0.5, 0.12, 'triangle'));
      toast(nPza() > 3 ? '¡Mapa completo! Busca la equis roja' : `Pedazo de mapa: ${nPza()} de 4`, 3.4);
    }
    const pU = {
      time: U.time,
      amb: watU.amb,
      sun: watU.sun,
      sunC: skyU.sunC,
      hor: skyU.hor,
      fogC: { value: scene.fog.color },
      fogN: { value: 120 },
      fogF: { value: 800 },
    };
    const pirSh = Array.from({ length: 9 }, (_, i) => {
      const m = new T.Mesh(
        shGeo,
        new T.MeshBasicMaterial({
          color: 0x063f4c,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      m.renderOrder = 3;
      const l = i > 6;
      m.userData = {
        a: i,
        v: 0.7,
        s: 0.8,
        w: 0,
        l,
        cu: l ? PIX.lag[0] : -4 + (i % 3) * 9 - 10 * (i % 2),
        cv: l ? PIX.lag[1] : 62 + i * 7,
        R: l ? 5 : 7,
      };
      m.position.set(m.userData.cu, 0.03, PTZ + m.userData.cv);
      m.visible = false;
      scene.add(m);
      noRefl.push(m);
      return m;
    });
    const palmP = (k = 1) => {
      const W = [];
      let px = 0,
        py = 0;
      for (let i = 0; i < 7; i++) {
        W.push(
          P(
            cyl(0.15 - 0.011 * i, 0.19 - 0.012 * i, 0.78, 7),
            i % 2 ? '#9c7247' : '#84603c',
            px,
            py + 0.36,
            0,
            0,
            0,
            -0.12 * i * 0.34,
          ),
        );
        px += 0.055 * i;
        py += 0.71;
      }
      for (let i = 0; i < 8; i++) {
        const q = i * 0.785;
        for (let j = 0; j < 4; j++)
          W.push(
            ...at(
              [
                P(
                  box(0.66, 0.035, 0.44 * (1 - j * 0.2)),
                  j % 2 ? '#4fa04a' : '#3f8a41',
                  0.36 + j * 0.54,
                  0.12 - j * j * 0.14,
                  0,
                  0,
                  0,
                  -0.16 - j * 0.24,
                ),
              ],
              px,
              py,
              0,
              q,
            ),
          );
      }
      W.push(
        P(ball(0.16, 7), '#7a5230', px + 0.17, py - 0.12, 0.1),
        P(ball(0.16, 7), '#7a5230', px - 0.1, py - 0.14, -0.14),
      );
      return W;
    };
    const marTrop = (G, hf, off) => {
      // mar tropical con orilla
      const sec = phone ? 120 : 180,
        p = [],
        d = [],
        ix = [],
        RR = [0, 3, 6];
      while (RR[RR.length - 1] < 900) {
        const l = RR[RR.length - 1];
        RR.push(l + (l < 126 ? (phone ? 2.6 : 1.9) : l * 0.09));
      }
      const H = (u, v) => hf(u, off + v);
      for (const R of RR)
        for (let j = 0; j <= sec; j++) {
          const a = (j / sec) * TAU,
            u = Math.cos(a) * R,
            v = Math.sin(a) * R;
          p.push(u, 0, v);
          d.push(-H(u, v));
        }
      for (let i = 0; i < RR.length - 1; i++)
        for (let j = 0; j < sec; j++) {
          const k = i * (sec + 1) + j;
          if (d[k] < -2.5 && d[k + 1] < -2.5 && d[k + sec + 1] < -2.5 && d[k + sec + 2] < -2.5) continue;
          ix.push(k, k + 1, k + sec + 1, k + 1, k + sec + 2, k + sec + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('dep', new T.Float32BufferAttribute(d, 1));
      g.setIndex(ix);
      const m = new T.Mesh(
        g,
        new T.ShaderMaterial({
          uniforms: pU,
          transparent: true,
          side: T.DoubleSide,
          vertexShader: `attribute float dep;uniform float time;varying vec3 w;varying float d;void main(){vec3 q=position;d=dep;q.y+=(sin(q.x*.12+time*1.1)*.09+sin(q.z*.16-time*.9)*.08)*smoothstep(.3,3.,dep);w=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
          fragmentShader: `varying vec3 w;varying float d;uniform float time,fogN,fogF;uniform vec3 amb,sun,sunC,hor,fogC;${NOISE}
 void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec2 q=w.xz+vec2(0.,w.z<-12000.?15000.:9000.);float a=vn(q*.35+time*.25),b=vn(q*1.1-vec2(time*.4,-time*.3)),c2=vn(q*2.7+time*.5);vec3 n=normalize(vec3((a-.5)*.4+(b-.5)*.35,1.,(b-.5)*.4+(c2-.5)*.25)*vec3(smoothstep(300.,20.,D),1.,smoothstep(300.,20.,D)));
 vec3 c=mix(vec3(.42,.93,.85),vec3(.06,.66,.74),smoothstep(.0,2.4,d));c=mix(c,vec3(.02,.33,.56),smoothstep(2.,7.6,d));c*=amb*1.12*(.9+.2*a);float ca=pow(1.-abs(vn(q*.9+time*.3)-vn(q*1.2-time*.27+7.)),16.)*smoothstep(4.,.3,d);c+=vec3(.5,.55,.4)*ca*.5*amb;
 float fr=pow(1.-max(dot(v,n),0.),4.);c=mix(c,hor*(.8+.2*b),clamp(.04+fr*.75,0.,.75));c+=sunC*smoothstep(.25,.6,pow(max(dot(n,normalize(v+sun)),0.),140.))*.75;
 float l=sin(d*5.5-time*1.4+a*4.)*.5+.5;float f=smoothstep(.75,.0,d-.14*b)*.75+smoothstep(.82,.97,l)*smoothstep(1.8,.3,d)*.6+smoothstep(.8,.9,vn(vec2(q.x*.25,q.y*.9)+time*.12))*smoothstep(3.,6.,d)*.22;c=mix(c,vec3(.95,1.,1.)*amb*1.12,clamp(f*(.55+.6*c2),0.,.92));
 float al=mix(.55,.97,smoothstep(-.05,1.7,d));al=mix(al,1.,clamp(f,0.,1.));gl_FragColor=vec4(mix(c,fogC,smoothstep(fogN,fogF,D)),al*smoothstep(-.18,.02,d));
 #include <colorspace_fragment>
 }`,
        }),
      );
      m.renderOrder = 2;
      m.frustumCulled = false;
      G.add(m);
    };
    marTrop(pirG, pirH, PTZ);
    {
      // terreno
      const N = phone ? 190 : 260,
        M = phone ? 84 : 120,
        p = [],
        c = [],
        uv = [],
        ix = [];
      for (let i = 0; i <= M; i++)
        for (let j = 0; j <= N; j++) {
          const R = (i / M) * 122,
            a = (j / N) * TAU,
            u = Math.cos(a) * R,
            v = Math.sin(a) * R,
            x = u,
            z = PTZ + v,
            h = pirH(x, z),
            sl = Math.hypot(pirH(x + 0.8, z) - h, pirH(x, z + 0.8) - h) / 0.8,
            n = noise(u * 0.12 + 30, v * 0.12 + 8),
            vi = Math.hypot(u - PIX.vil[0], v - PIX.vil[1]),
            fo = Math.hypot(u - PIX.frt[0], v - PIX.frt[1]),
            cr = Math.hypot(u - PIX.cra[0], v - PIX.cra[1]);
          let k = h < 0.95 + n * 0.5 ? '#f3dba6' : h < 1.5 + n * 0.7 ? '#dcd58c' : n > 0.55 ? '#5fa64c' : '#77b956';
          if (vi < 15 + n * 5 || cr < 14 + n * 4 || fo < 17 + n * 3) k = n > 0.5 ? '#cda97a' : '#c29c6d';
          if (Math.abs(u + 1 + (v - 20) * 0.35 * sm((v - 10) / 30)) < 2.2 && v > 8 && v < 48) k = '#d8b988';
          if (sl > 0.72 && h > 2.5) k = n > 0.5 ? '#8f8178' : '#a3958a';
          if (h > 21) k = '#a89a8e';
          if (h < -0.6) k = '#d9cf9c';
          if (Math.hypot(u - PIX.equis[0], v - PIX.equis[1]) < 7.5) k = '#e9cf98';
          const q = C(k);
          p.push(u, h, v);
          c.push(q.r, q.g, q.b);
          uv.push(u * 0.08, v * 0.08);
        }
      for (let i = 0; i < M; i++)
        for (let j = 0; j < N; j++) {
          const k = i * (N + 1) + j;
          ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const m = new T.Mesh(g, tierraMat(0));
      m.receiveShadow = true;
      pirG.add(m);
    }
    const libreP = (u, v, k = 3) => {
      const h = pirH(u, PTZ + v);
      return (
        h > 0.75 &&
        pisoP(u, PTZ + v) === null &&
        Math.hypot(u - PIX.vil[0], v - PIX.vil[1]) > 16 + k &&
        Math.hypot(u - PIX.frt[0], v - PIX.frt[1]) > 14 + k &&
        Math.hypot(u - PIX.cra[0], v - PIX.cra[1]) > 15 + k &&
        Math.hypot(u - PIX.equis[0], v - PIX.equis[1]) > 8 + k &&
        Math.hypot(u - PIX.lag[0], v - PIX.lag[1]) > 12.5 &&
        Math.hypot(u - PIX.mt[0], v - PIX.mt[1]) > 7 + k &&
        Math.hypot(u + 31, v - 45) > 7 + k &&
        !(Math.abs(u + 4) < 9 && v > 8) &&
        !(Math.abs(v - 12) < 4 && u > 20) &&
        !(Math.abs(v - PIX.lag[1]) < 3 && u > 5 && u < 50)
      );
    };
    {
      // selva
      let sd = 7;
      const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
        pone = (geo, L, sh) => {
          const m = new T.InstancedMesh(geo, toon2, L.length);
          L.forEach((o, i) =>
            m.setMatrixAt(
              i,
              new T.Matrix4().compose(
                V(o.u, pirH(o.u, PTZ + o.v) - 0.12, o.v),
                new T.Quaternion().setFromEuler(new T.Euler(o.t || 0, o.a, 0)),
                V(o.s, o.s * (o.h || 1), o.s),
              ),
            ),
          );
          m.castShadow = sh;
          m.receiveShadow = true;
          m.frustumCulled = false;
          pirG.add(m);
        },
        junta = (n, k, min, f) => {
          const L = [];
          for (let i = 0; i < n * 30 && L.length < n; i++) {
            const u = R() * 200 - 100,
              v = R() * 190 - 100;
            if (!libreP(u, v, k) || !f(pirH(u, PTZ + v)) || L.some((q) => (q.u - u) ** 2 + (q.v - v) ** 2 < min * min))
              continue;
            L.push({ u, v, a: R() * TAU, s: 0.8 + R() * 0.55, t: (R() - 0.5) * 0.14 });
          }
          return L;
        };
      const pal = junta(phone ? 62 : 92, 1, 4.4, (h) => h < 13),
        roc = junta(phone ? 34 : 48, 1, 5, (h) => h > 0.9),
        mat = junta(phone ? 130 : 240, -1, 1.6, (h) => h > 1.4 && h < 20),
        flo = junta(phone ? 90 : 170, -1, 1.2, (h) => h > 1.5 && h < 16);
      pone(merge(palmP()), pal, true);
      for (const q of pal) solids.push({ x: q.u, z: PTZ + q.v, r: 0.2 * q.s });
      pone(
        merge([
          P(new T.DodecahedronGeometry(1, 0), '#94867c', 0, 0.45, 0, 0.3, 0.2, 0, 1.1, 0.8, 1),
          P(new T.DodecahedronGeometry(0.6, 0), '#a89a8e', 0.9, 0.25, 0.4, 0, 0.6, 0.2),
        ]),
        roc,
        true,
      );
      for (const q of roc) solids.push({ x: q.u, z: PTZ + q.v, r: 1.05 * q.s });
      const h = [];
      for (let i = 0; i < 9; i++)
        h.push(
          ...at(
            [P(cone(0.12, 0.95, 4), i % 2 ? '#3f8a41' : '#57a84f', 0.24, 0.4, 0, 0, 0, -0.65, 1, 1, 0.45)],
            0,
            0,
            0,
            i * 0.7,
          ),
        );
      pone(merge(h), mat, false);
      pone(
        merge([
          P(cyl(0.02, 0.02, 0.4, 5), '#4f8f3a', 0, 0.2, 0),
          ...[0, 1, 2, 3, 4].map((i) =>
            P(ball(0.09, 6), '#ff6f91', Math.cos(i * 1.257) * 0.1, 0.42, Math.sin(i * 1.257) * 0.1, 0, 0, 0, 1, 0.6, 1),
          ),
          P(ball(0.06, 6), '#ffe066', 0, 0.45, 0),
        ]),
        flo,
        false,
      );
    }
    const banda = (w, h, c, x, y, z, ry, sk) => {
        const g = new T.PlaneGeometry(w, h, 10, 4);
        g.translate(w / 2, 0, 0);
        const cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 88;
        const q = cv.getContext('2d');
        q.fillStyle = c;
        q.fillRect(0, 0, 128, 88);
        if (sk) {
          q.fillStyle = '#fff6ee';
          q.beginPath();
          q.arc(64, 36, 19, 0, 7);
          q.fill();
          q.fillRect(54, 46, 20, 16);
          q.fillStyle = c;
          for (const s of [-1, 1]) {
            q.beginPath();
            q.arc(64 + s * 8, 36, 5.5, 0, 7);
            q.fill();
          }
          for (const s of [-4, 2]) q.fillRect(64 + s, 54, 2.5, 9);
          q.strokeStyle = '#fff6ee';
          q.lineWidth = 6;
          q.beginPath();
          q.moveTo(28, 68);
          q.lineTo(100, 82);
          q.moveTo(100, 68);
          q.lineTo(28, 82);
          q.stroke();
        }
        const tx = new T.CanvasTexture(cv);
        tx.anisotropy=filtering;
        tx.colorSpace = T.SRGBColorSpace;
        const m = new T.Mesh(g, new T.MeshToonMaterial({ map: tx, side: T.DoubleSide, gradientMap: toon.gradientMap }));
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.userData.b = g.attributes.position.array.slice();
        bandP.push(m);
        pirG.add(m);
        return m;
      },
      antorcha = (x, y, z) => {
        const m = new T.Mesh(cone(0.16, 0.5, 7), glowMat);
        m.position.set(x, y, z);
        antor.push(m);
        pirG.add(m);
      };
    {
      MT = 1;
      const W = [],
        wi = [],
        br = '#8a5a3a',
        b2 = '#a5703f',
        os = '#5f3f2c',
        or = '#ffd166',
        V0 = PIX.vil,
        solP = (u, v, q) => solids.push({ x: u, z: PTZ + v, r: q });
      // muelle
      for (let i = 0; i < 31; i++)
        W.push(P(box(3.6, 0.14, 0.92), i % 2 ? b2 : '#b98350', 0, 1.43, 43.5 + i, 0, ((i % 3) - 1) * 0.015));
      for (let i = 0; i < 5; i++) W.push(P(box(7, 0.14, 0.92), i % 2 ? b2 : '#b98350', 0, 1.45, 72.6 + i));
      for (let i = 0; i < 8; i++)
        for (const q of [-1, 1]) W.push(P(cyl(0.17, 0.2, 5, 8), os, q * 1.65, -0.4, 45 + i * 4));
      for (const [u, v] of [
        [-1.6, 46],
        [-1.6, 58],
        [-3.1, 76],
      ]) {
        W.push(P(cyl(0.07, 0.09, 3, 6), os, u, 2.9, v), P(box(0.7, 0.07, 0.07), os, u + 0.3, 4.3, v));
        antorcha(u + 0.55, 4.05, v);
      }
      W.push(
        P(box(3.6, 0.12, 1.9), b2, 3.05, 2.76, 68, 0, 0, 0.69),
        P(box(1.4, 0.12, 1.8), b2, 5.7, 3.45, 68, 0, 0, -0.69),
      );
      for (const [u, v, k] of [
        [-2.5, 75.5, 1],
        [2.6, 74, 0.9],
      ]) {
        W.push(P(cyl(0.4, 0.4, 1, 12), br, u, 2, v), P(cyl(0.44, 0.44, 0.1, 12), or, u, 2.25, v));
        solP(u, v, 0.5);
      }
      // barco pirata
      const nx = PIX.nav[0],
        nz = PIX.nav[1],
        S0 = 26,
        ho = (q) => (q < 6 ? 5.05 : 5.05 * Math.sqrt(Math.max(0.0002, 1 - ((q - 6) / 12) ** 2))),
        ys = [-2.4, -1.2, 0.6, 2, 3.05, 4.05],
        an = [0.15, 0.6, 0.9, 1, 1.02, 1.04],
        cc = ['#5f3f2c', '#5f3f2c', '#8a4b34', '#b4553f', '#8a4b34'];
      const pos = [],
        col = [],
        pt = (i, j, sd) => {
          const q = -16 + (i / S0) * 33.99,
            f = q > 7 ? ((q - 7) / 11) ** 2 : q < -8 ? ((-8 - q) / 8) * 0.9 : 0,
            al = q < -8 && j > 4 ? 2.2 : q < -8 && j > 3 ? 2.1 : 0;
          return [
            nx + sd * Math.max(0.04, ho(q) * an[j] * (j < 2 ? 1 - 0.3 * Math.max(0, f) : 1)),
            ys[j] + al + (j > 3 ? f * (q > 0 ? 1.2 : 0.3) : 0),
            nz + q + (q > 7 && j > 2 ? f * 0.8 * (j - 2) : 0),
          ];
        },
        q3 = (a, b, c, d, k) => {
          const q = C(k);
          for (const v of [a, b, c, b, d, c]) {
            pos.push(...v);
            col.push(q.r, q.g, q.b);
          }
        };
      for (let i = 0; i < S0; i++)
        for (const sd of [-1, 1])
          for (let j = 0; j < 5; j++) {
            const a = pt(i, j, sd),
              b = pt(i + 1, j, sd),
              c = pt(i, j + 1, sd),
              d = pt(i + 1, j + 1, sd);
            sd > 0 ? q3(a, b, c, d, cc[j]) : q3(b, a, d, c, cc[j]);
          }
      for (let j = 0; j < 5; j++) q3(pt(0, j, -1), pt(0, j, 1), pt(0, j + 1, -1), pt(0, j + 1, 1), cc[j]);
      const hg = new T.BufferGeometry();
      hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      hg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      hg.computeVertexNormals();
      const hm = new T.Mesh(
        hg,
        new T.MeshToonMaterial({ vertexColors: true, side: T.DoubleSide, gradientMap: toon.gradientMap }),
      );
      hm.castShadow = hm.receiveShadow = true;
      pirG.add(hm);
      for (let i = 0; i < S0; i++)
        for (const sd of [-1, 1]) {
          const a = pt(i, 5, sd),
            b = pt(i + 1, 5, sd),
            l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          W.push(
            ...at(
              [P(box(0.32, 0.15, l + 0.06), or, 0, 0, 0, -Math.asin((b[1] - a[1]) / l))],
              (a[0] + b[0]) / 2,
              (a[1] + b[1]) / 2,
              (a[2] + b[2]) / 2,
              Math.atan2(b[0] - a[0], b[2] - a[2]),
            ),
          );
        }
      for (let i = 0; i < 33; i++) {
        const q = -15.6 + i,
          w = ho(q + 0.4) * 0.98;
        if (w < 0.5) continue;
        if (q < -9) W.push(P(box(w * 2, 0.14, 0.97), i % 2 ? b2 : '#b98350', nx, 5.13, nz + q + 0.4));
        else if (q > -5.5) W.push(P(box(w * 2, 0.14, 0.97), i % 2 ? b2 : '#b98350', nx, 2.93, nz + q + 0.4));
      }
      W.push(
        P(box(9.9, 2.1, 0.2), '#8a4b34', nx, 4, nz - 8.75),
        P(box(1.1, 1.8, 0.12), os, nx + 3, 3.9, nz - 8.62),
        P(box(1.1, 1.8, 0.12), os, nx - 3, 3.9, nz - 8.62),
      );
      for (let i = 0; i < 8; i++) W.push(P(box(2.6, 0.12, 0.5), b2, nx, 3.15 + i * 0.275, nz - 5.2 - i * 0.45));
      for (const q of [-1, 1])
        W.push(
          P(box(3.4, 0.1, 0.1), or, nx + q * 3.1, 6.15, nz - 8.75),
          ...[0, 1, 2].map((i) => P(cyl(0.05, 0.05, 0.95, 6), or, nx + q * (1.5 + i * 1.55), 5.65, nz - 8.75)),
        );
      for (const [q, h] of [
        [0, 17],
        [9, 14],
      ]) {
        W.push(P(cyl(0.26, 0.42, h, 10), os, nx, 3 + h / 2, nz + q));
        solP(nx, nz + q, 0.42);
        for (const [y, w] of [
          [h * 0.44, 8.6],
          [h * 0.68, 6.4],
        ])
          W.push(P(cyl(0.12, 0.12, w, 7), b2, nx, 3 + y + 0.0, nz + q + 0.45, 0, 0, Math.PI / 2));
      }
      W.push(
        P(cyl(1.15, 0.85, 1, 14, 1), br, nx, 15.6, nz),
        P(cyl(1.05, 1.05, 0.1, 14), b2, nx, 15.55, nz),
        P(new T.TorusGeometry(1.15, 0.09, 6, 18), or, nx, 16.15, nz, Math.PI / 2),
        P(cyl(0.12, 0.26, 6.5, 8), os, nx, 6.4, nz + 19.4, 1.12),
      );
      for (const sd of [-1, 1])
        for (let i = 0; i < 11; i++)
          W.push(
            P(
              cyl(0.02, 0.02, 0.95 - i * 0.06, 4),
              '#e8d9b4',
              nx + sd * (4.7 - i * 0.33),
              4.1 + i * 1.05,
              nz + 0.2,
              Math.PI / 2,
            ),
            ...(i
              ? []
              : [-1, 1].map((e) =>
                  P(
                    cyl(0.03, 0.03, 12.4, 4),
                    '#e8d9b4',
                    nx + sd * 2.9,
                    9.6,
                    nz + 0.2 + e * 0.35,
                    e * 0.03,
                    0,
                    sd * 0.31,
                  ),
                )),
          );
      W.push(
        P(cyl(0.12, 0.15, 1, 8), os, nx, 5.7, nz - 13.2),
        P(new T.TorusGeometry(0.5, 0.07, 8, 20), b2, nx, 6.4, nz - 13),
        ...[0, 1, 2].map((i) => P(box(0.06, 1.3, 0.06), b2, nx, 6.4, nz - 13, 0, 0, i * 1.047)),
      );
      for (const sd of [-1, 1])
        for (const q of [-3, 3.6])
          (W.push(
            P(cyl(0.2, 0.28, 1.7, 10), '#2b2f38', nx + sd * 3.8, 3.65, nz + q, 0, 0, Math.PI / 2),
            P(box(0.8, 0.4, 0.8), br, nx + sd * 3.4, 3.2, nz + q),
          ),
            solP(nx + sd * 3.7, nz + q, 0.6));
      // taberna El Coco Tuerto
      const casa = (u, v, w, d, a, c1, c2, g = 1) => {
        const y = pirH(u, PTZ + v);
        const H = [P(box(w, 2.8, d), c1, 0, 1.4, 0), P(box(w + 0.12, 0.16, d + 0.12), br, 0, 0.5, 0)];
        for (const q of [-1, 1]) {
          H.push(P(box(w + 1.3, 0.18, d * 0.66), c2, 0, 3.35, q * d * 0.27, q * 0.62));
          for (let i = 0; i < 5; i++)
            H.push(
              P(
                box((w + 1.35) / 5 - 0.12, 0.1, d * 0.7),
                i % 2 ? c2 : '#d8a94f',
                -w / 2 - 0.35 + ((i + 0.5) * (w + 0.7)) / 5,
                3.46,
                q * d * 0.27,
                q * 0.62,
              ),
            );
          for (const e of [-1, 1]) H.push(P(box(0.2, 2.9, 0.2), br, (q * w) / 2, 1.45, (e * d) / 2));
        }
        H.push(
          P(box(1.2, 2, 0.12), br, -w * 0.22, 1, d / 2 + 0.03),
          P(ball(0.07, 6), or, -w * 0.22 + 0.4, 1, d / 2 + 0.12),
        );
        W.push(...at(H, u, y, v, a));
        wi.push(
          ...at(
            [
              P(box(1, 0.9, 0.1), '#fff', w * 0.22, 1.6, d / 2 + 0.02),
              P(box(0.1, 0.9, 1), '#fff', w / 2 + 0.02, 1.6, 0),
            ],
            u,
            y,
            v,
            a,
          ),
        );
        const k = Math.ceil(w / 2);
        for (let i = 0; i < k; i++)
          for (let j = 0; j < Math.ceil(d / 2); j++) {
            const x = -w / 2 + ((i + 0.5) * w) / k,
              z = -d / 2 + ((j + 0.5) * d) / Math.ceil(d / 2);
            solP(u + x * Math.cos(a) + z * Math.sin(a), v - x * Math.sin(a) + z * Math.cos(a), 1.35);
          }
      };
      casa(-27, 17, 10, 6, 0.35, '#c98a55', '#b8863b');
      casa(-40, 20, 5, 4.4, 1.1, '#d9b27a', '#a8763a');
      casa(-36, 31, 4.6, 4.2, 2, '#b9c7a0', '#b8863b');
      casa(-13, 11, 4.8, 4.4, -0.7, '#d79a72', '#a8763a');
      casa(-22, 3, 5, 4.4, 0.2, '#c9b08a', '#b8863b');
      W.push(
        ...at(
          [
            P(box(3, 0.95, 0.7), br, 0, 0.48, 0),
            P(box(3.2, 0.12, 0.95), b2, 0, 1, 0),
            P(cyl(0.16, 0.12, 0.34, 8), '#9c7247', -0.9, 1.22, 0),
            P(cyl(0.16, 0.12, 0.34, 8), '#9c7247', 0.3, 1.22, 0.1),
            P(ball(0.17, 8), '#7a5230', 0.95, 1.2, 0),
            P(ball(0.17, 8), '#7a5230', 1.2, 1.18, 0.15),
          ],
          -24,
          2.5,
          23.6,
          0.35,
        ),
      );
      solP(-25, 24, 0.6);
      solP(-24, 23.6, 0.6);
      solP(-23, 23.3, 0.6);
      W.push(
        ...at(
          [
            P(cyl(0.07, 0.07, 3.6, 6), os, 0, 1.8, 0),
            P(box(1.7, 1, 0.1), b2, 0.95, 3, 0),
            P(ball(0.33, 12), '#7a5230', 0.95, 3.02, 0.08, 0, 0, 0, 1, 1, 0.35),
            P(ball(0.07, 6), '#fff6dc', 0.85, 3.1, 0.2),
            P(box(0.24, 0.2, 0.04), '#2b2433', 1.08, 3.1, 0.21),
            P(box(0.62, 0.04, 0.04), '#2b2433', 0.96, 3.18, 0.2, 0, 0, -0.25),
          ],
          -19.5,
          2.5,
          25,
          0.4,
        ),
      );
      solP(-19.5, 25, 0.15);
      for (const [u, v] of [
        [-29, 26],
        [-19, 20],
        [-33, 24],
      ]) {
        W.push(P(cyl(0.9, 0.9, 0.1, 14), b2, u, 3.35, v), P(cyl(0.14, 0.2, 0.85, 8), os, u, 2.95, v));
        for (let i = 0; i < 3; i++)
          W.push(P(cyl(0.28, 0.24, 0.55, 9), br, u + Math.cos(i * 2.1) * 1.4, 2.78, v + Math.sin(i * 2.1) * 1.4));
        solP(u, v, 1);
      }
      for (const [u, v] of [
        [-31, 20.5],
        [-21.4, 14],
        [-16, 24],
        [-38, 25.5],
        [-8, 14.5],
      ]) {
        W.push(
          P(cyl(0.4, 0.4, 1.05, 12), br, u, 3, v),
          P(cyl(0.44, 0.44, 0.1, 12), '#3a4048', u, 3.25, v),
          P(cyl(0.44, 0.44, 0.1, 12), '#3a4048', u, 2.8, v),
        );
        solP(u, v, 0.5);
      }
      for (const [u, v] of [
        [-17, 28],
        [-33, 35],
        [-9, 23],
        [-28, 9],
      ]) {
        const y = pirH(u, PTZ + v);
        W.push(P(cyl(0.08, 0.1, 3, 6), os, u, y + 1.5, v), P(cyl(0.2, 0.12, 0.2, 8), '#3a4048', u, y + 3, v));
        antorcha(u, y + 3.3, v);
        solP(u, v, 0.15);
      }
      // arena de Rita
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        if (i === 3 || i === 4 || i > 11) continue;
        const u = -31 + Math.cos(a) * 6,
          v = 45 + Math.sin(a) * 6,
          y = pirH(u, PTZ + v);
        W.push(
          P(cyl(0.12, 0.15, 1.1, 7), os, u, y + 0.45, v),
          P(ball(0.17, 7), i % 2 ? '#ff6f91' : '#fff6dc', u, y + 1.05, v),
        );
        solP(u, v, 0.15);
      }
      // fuerte
      const [fu, fv] = PIX.frt;
      W.push(
        P(cyl(12, 12.6, 7, 40, 1), '#b3a48f', fu, 4.45, fv),
        P(cyl(11.6, 11.6, 0.2, 40), '#cbbd a5'.replace(' ', ''), fu, 7.95, fv),
        P(cyl(12.75, 12.85, 0.5, 40), '#8f8171', fu, 3.2, fv),
      );
      for (let i = 0; i < 38; i++) {
        const a = (i / 38) * TAU;
        if (Math.abs(adiff(a, Math.PI)) < 0.22) continue;
        W.push(
          ...at(
            [P(box(0.8, i % 2 ? 1.25 : 0.7, 1.62), i % 2 ? '#a3947f' : '#b3a48f', 11.75, 8 + (i % 2 ? 0.6 : 0.35), 0)],
            fu,
            0,
            fv,
            -a,
          ),
        );
      }
      for (let i = 0; i < 18; i++)
        W.push(
          P(
            box(0.56, 0.35 + i * 0.28, 3.7),
            i % 2 ? '#a3947f' : '#b8a995',
            fu - 19.7 + i * 0.5,
            2.85 + (0.35 + i * 0.28) / 2,
            fv,
          ),
        );
      W.push(
        P(cyl(1.7, 2, 5, 16), '#b3a48f', fu - 1, 10.5, fv - 5),
        P(cyl(2.3, 1.9, 0.8, 16), '#a3947f', fu - 1, 13.2, fv - 5),
        P(cone(2.2, 2, 16), '#b4553f', fu - 1, 14.6, fv - 5),
        P(cyl(0.06, 0.06, 3, 6), os, fu - 1, 16.5, fv - 5),
      );
      solP(fu - 1, fv - 5, 2);
      for (const [u, v] of [
        [2, -8],
        [3.2, -7.4],
        [-6, 6.5],
      ]) {
        W.push(
          P(cyl(0.45, 0.45, 1.1, 12), br, fu + u, 8.55, fv + v),
          P(cyl(0.49, 0.49, 0.1, 12), '#3a4048', fu + u, 8.8, fv + v),
        );
        solP(fu + u, fv + v, 0.5);
      }
      for (let i = 0; i < 10; i++)
        W.push(
          P(
            ball(0.2, 8),
            '#2b2f38',
            fu + 6 + (i % 4) * 0.42 - (i > 6 ? 0.2 : 0),
            8.2 + (i > 6 ? 0.34 : 0),
            fv + 6.4 + (i % 3) * 0.4,
          ),
        );
      antorcha(fu - 11, 9.6, fv + 2.6);
      antorcha(fu - 11, 9.6, fv - 2.6);
      // puente colgante
      {
        const [lu, lv] = PIX.lag;
        for (let i = 0; i < 44; i++) {
          const k = -1 + (i + 0.5) / 22,
            y = pueY(k) - 0.05,
            u = lu + k * 15.5;
          W.push(P(box(0.58, 0.09, 2.1), i % 2 ? b2 : br, u, y, lv, 0, ((i % 5) - 2) * 0.02));
          if (i % 3 === 0)
            for (const q of [-1, 1]) W.push(P(cyl(0.025, 0.025, 1, 4), '#e8d9b4', u, y + 0.5, lv + q * 1.05));
          for (const q of [-1, 1]) W.push(P(box(0.74, 0.05, 0.05), '#e8d9b4', u, y + 1, lv + q * 1.05, 0, 0, k * 0.18));
        }
        for (const e of [-1, 1])
          for (const q of [-1, 1]) W.push(P(cyl(0.16, 0.2, 2.6, 8), os, lu + e * 15.6, pueY(e) + 0.6, lv + q * 1.15));
      }
      // cerro: mirador y tirolina
      const [mu, mv] = PIX.mt,
        my = pirH(mu, PTZ + mv);
      TIRO.push(V(mu + 2, my + 3.3, PTZ + mv + 4), V(-6, 4.6, PTZ + 33));
      W.push(
        P(cyl(0.16, 0.2, 4.2, 8), os, mu + 1, my + 2, mv + 3.2),
        P(cyl(0.16, 0.2, 4.2, 8), os, mu + 3, my + 2, mv + 3.2),
        P(box(2.8, 0.2, 0.2), b2, mu + 2, my + 3.9, mv + 3.2),
        P(cyl(0.18, 0.22, 4.4, 8), os, -6, pirH(-6, PTZ + 32) + 2, 32),
        P(cyl(0.1, 0.13, 6, 8), os, mu - 3, my + 3, mv - 1),
      );
      solP(mu + 1, mv + 3.2, 0.2);
      solP(mu + 3, mv + 3.2, 0.2);
      solP(-6, 32, 0.25);
      solP(mu - 3, mv - 1, 0.15);
      // la calavera
      const [cu, cv] = PIX.cra,
        cy0 = 2.4,
        CS = [],
        CI = [],
        Cc = [],
        hu = '#efe6d2',
        hq = '#d8ccb2',
        NN = 72,
        MM = 26;
      for (let i = 0; i <= MM; i++)
        for (let j = 0; j <= NN; j++) {
          const th = (i / MM) * Math.PI * 0.54,
            a = (j / NN) * TAU,
            da = adiff(a, CRA),
            jaw = 1 - 0.1 * sm((th - 1) / 0.5),
            R = 13 * (1 + 0.03 * Math.sin(a * 5 + th * 7) + 0.05 * Math.cos(da * 2) * Math.sin(th)),
            k =
              Math.exp(-((Math.abs(da) - 0.45) ** 2 / 0.05 + (th - 1.02) ** 2 / 0.035)) * 2.6 +
              Math.exp(-((da * da) / 0.02 + (th - 1.27) ** 2 / 0.012)) * 1.3 -
              Math.exp(-((da * da) / 0.5 + (th - 0.78) ** 2 / 0.02)) * 0.7,
            Q = R * jaw - k;
          CS.push(Math.sin(th) * Math.cos(a) * Q, cy0 + Math.cos(th) * Q * 1.02, Math.sin(th) * Math.sin(a) * Q);
          const q = C(noise(a * 3 + 4, th * 6) > 0.56 ? hq : hu);
          Cc.push(q.r, q.g, q.b);
        }
      for (let i = 0; i < MM; i++)
        for (let j = 0; j < NN; j++) {
          const th = ((i + 0.5) / MM) * Math.PI * 0.54,
            da = Math.abs(adiff(((j + 0.5) / NN) * TAU, CRA));
          if (da < 0.29 && th > 1.3) continue;
          const k = i * (NN + 1) + j;
          CI.push(k, k + 1, k + NN + 1, k + 1, k + NN + 2, k + NN + 1);
        }
      const cg = new T.BufferGeometry();
      cg.setAttribute('position', new T.Float32BufferAttribute(CS, 3));
      cg.setAttribute('color', new T.Float32BufferAttribute(Cc, 3));
      cg.setIndex(CI);
      cg.computeVertexNormals();
      const cm = new T.Mesh(
        cg,
        new T.MeshToonMaterial({ vertexColors: true, side: T.DoubleSide, gradientMap: toon.gradientMap }),
      );
      cm.position.set(cu, 0, cv);
      cm.castShadow = cm.receiveShadow = true;
      pirG.add(cm);
      {
        const ojo = (da, th, Q, w, h, d, c) => {
          const a = CRA + da,
            R = Math.sin(th) * Q;
          return P(
            ball(1, 20),
            c,
            cu + Math.cos(a) * R,
            cy0 + Math.cos(th) * Q * 1.02,
            cv + Math.sin(a) * R,
            0,
            Math.PI / 2 - a,
            0,
            w,
            h,
            d,
          );
        };
        MT = 0;
        pirG.add(
          mk(
            [
              ojo(-0.45, 1.0, 11.3, 2.5, 2.2, 1.5, '#33273a'),
              ojo(0.45, 1.0, 11.3, 2.5, 2.2, 1.5, '#33273a'),
              ojo(0, 1.25, 12.3, 0.95, 1.2, 0.9, '#33273a'),
            ],
            0,
          ),
          new T.Mesh(
            merge([ojo(-0.42, 1.02, 12.7, 0.42, 0.42, 0.3, '#fff'), ojo(0.42, 1.02, 12.7, 0.42, 0.42, 0.3, '#fff')]),
            glowMat,
          ),
        );
        MT = 1;
      }
      for (let i = 0; i < 7; i++) {
        const a = CRA + (i - 3) * 0.095;
        W.push(
          P(
            box(0.98, 1.25 - (i % 2) * 0.25, 0.75),
            '#fff8e6',
            cu + Math.cos(a) * 12.6,
            5.25,
            cv + Math.sin(a) * 12.6,
            0,
            -a + Math.PI / 2,
            (i - 3) * 0.04,
          ),
        );
      }
      W.push(P(cyl(9.4, 9.8, 0.12, 28), '#7c2f45', cu, 2.84, cv));
      {
        const T0 = [
          P(box(2.2, 0.5, 1.6), or, 0, 0.25, 0),
          P(box(2.2, 2.6, 0.35), or, 0, 1.5, -0.7),
          P(box(1.7, 1.9, 0.1), '#7c2f45', 0, 1.5, -0.5),
          P(box(0.35, 0.9, 1.5), or, -1, 0.75, 0),
          P(box(0.35, 0.9, 1.5), or, 1, 0.75, 0),
          P(ball(0.3, 10), '#fff6ee', 0, 2.95, -0.7),
        ];
        W.push(...at(T0, cu - Math.cos(CRA) * 7, 2.85, cv - Math.sin(CRA) * 7, Math.PI / 2 - CRA));
        solP(cu - Math.cos(CRA) * 7, cv - Math.sin(CRA) * 7, 1.3);
      }
      for (const [a, R, k] of [
        [CRA + 1.5, 7.6, 1.5],
        [CRA - 1.6, 7.8, 1.7],
        [CRA + 2.3, 8, 1.2],
        [CRA - 2.4, 8, 1.3],
      ]) {
        const u = cu + Math.cos(a) * R,
          v = cv + Math.sin(a) * R;
        W.push(P(cone(k, k * 0.9, 14), or, u, 2.8 + k * 0.42, v));
        for (let i = 0; i < 16; i++)
          W.push(
            P(
              cyl(0.15, 0.15, 0.05, 9),
              i % 3 ? or : '#ffe59a',
              u + Math.cos(i * 2.4) * k * (0.3 + i * 0.05),
              2.95 + k * 0.8 * Math.max(0, 0.75 - i * 0.05),
              v + Math.sin(i * 2.4) * k * (0.3 + i * 0.05),
              i,
              i * 0.7,
              0.3,
            ),
          );
        W.push(
          P(
            ball(0.18, 6),
            ['#e2473a', '#3fb7c9', '#57c26a', '#8a62d6'][Math.floor(R * 10) % 4],
            u + 0.4,
            3.2 + k * 0.3,
            v + 0.5,
          ),
        );
        solP(u, v, k * 0.85);
      }
      for (const q of [-1, 1])
        for (const e of [0.9, 2.2]) {
          const a = CRA + q * e,
            u = cu + Math.cos(a) * 10.2,
            v = cv + Math.sin(a) * 10.2;
          W.push(P(cyl(0.07, 0.09, 2.4, 6), os, u, 4, v));
          antorcha(u, 5.4, v);
        }
      for (const e of [-1, 1]) {
        const u = cu + Math.cos(CRA + e * 0.36) * 17,
          v = cv + Math.sin(CRA + e * 0.36) * 17,
          y = pirH(u, PTZ + v);
        W.push(
          P(cyl(0.1, 0.12, 3, 6), os, u, y + 1.5, v),
          P(ball(0.33, 10), hu, u, y + 3.2, v),
          P(ball(0.08, 6), '#3a2f3d', u + Math.cos(CRA) * 0.28 - 0.1, y + 3.24, v + Math.sin(CRA) * 0.28 + 0.08),
          P(ball(0.08, 6), '#3a2f3d', u + Math.cos(CRA) * 0.28 + 0.1, y + 3.24, v + Math.sin(CRA) * 0.28 - 0.08),
        );
        solP(u, v, 0.2);
      }
      pirG.add(mk(W, OUT2), new T.Mesh(merge(wi), winMat));
      // velas
      for (const [q, h, w, al] of [
        [0, 5.3, 8.2, 4.4],
        [0, 9.9, 6, 3.3],
        [9, 4.2, 7.6, 3.9],
        [9, 8, 5.6, 3],
      ]) {
        const g = new T.PlaneGeometry(w, al, 10, 8),
          a = g.attributes.position,
          cl = [];
        for (let i = 0; i < a.count; i++) {
          const x = a.getX(i) / w,
            y = a.getY(i) / al;
          a.setZ(i, (1 - 4 * x * x) * (1 - 3.2 * y * y) * 1.2);
          const k = C(Math.floor((x + 0.5) * 5) % 2 ? '#f7ecd2' : '#b8413a');
          cl.push(k.r, k.g, k.b);
        }
        g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
        g.computeVertexNormals();
        const m = new T.Mesh(
          g,
          new T.MeshToonMaterial({ vertexColors: true, side: T.DoubleSide, gradientMap: toon.gradientMap }),
        );
        m.position.set(nx, 3 + h + (al > 5 ? 0.1 : -0.1) - (al > 5 ? 0.0 : 0) + 0, nz + q + 0.55);
        m.castShadow = true;
        velas.push(m);
        pirG.add(m);
      }
      banda(3.4, 2.2, '#1f1b26', nx, 20.4, nz, -Math.PI / 2, 1);
      banda(2.6, 1.7, '#1f1b26', fu - 1, 17.1, fv - 5, 0.5, 1);
      banda(3, 2, '#b8413a', mu - 3, my + 5.2, mv - 1, 0.8, 1);
      // equis, cofre y pala
      const ey = pirH(PIX.equis[0], PTZ + PIX.equis[1]);
      equisG.add(
        mk(
          [P(box(5, 0.1, 0.95), '#e2473a', 0, 0, 0, 0, 0.785), P(box(5, 0.1, 0.95), '#e2473a', 0, 0.01, 0, 0, -0.785)],
          0,
        ),
      );
      equisG.position.set(PIX.equis[0], ey + 0.06, PIX.equis[1]);
      pirG.add(equisG);
      MT = 0;
      cofG.add(
        mk(
          [
            P(box(1.3, 0.62, 0.85), '#8a4b2d', 0, 0.31, 0),
            P(box(1.36, 0.1, 0.9), or, 0, 0.6, 0),
            P(box(0.2, 0.26, 0.08), or, 0, 0.5, 0.45),
            P(ball(0.52, 12), or, 0, 0.55, 0, 0, 0, 0, 1, 0.45, 0.65),
          ],
          OUT,
        ),
      );
      const lid = mk(
        [
          P(cyl(0.43, 0.43, 1.3, 12), '#a55a35', 0, 0, 0.42, 0, 0, Math.PI / 2),
          P(cyl(0.45, 0.45, 0.12, 12), or, -0.4, 0, 0.42, 0, 0, Math.PI / 2),
          P(cyl(0.45, 0.45, 0.12, 12), or, 0.4, 0, 0.42, 0, 0, Math.PI / 2),
        ],
        OUT,
      );
      lid.position.set(0, 0.62, -0.42);
      cofG.add(lid);
      cofG.userData.lid = lid;
      cofG.visible = false;
      pirG.add(cofG);
      // cañón que se maneja y blancos
      const cb = mk(
        [
          P(cyl(0.34, 0.5, 2.7, 14), '#2b2f38', 0, 0, 0.45, Math.PI / 2),
          P(cyl(0.42, 0.42, 0.18, 14), or, 0, 0, 1.75, Math.PI / 2),
          P(cyl(0.53, 0.53, 0.16, 14), or, 0, 0, -0.75, Math.PI / 2),
          P(ball(0.17, 8), '#2b2f38', 0, 0, -1),
        ],
        OUT2,
      );
      canT.add(cb);
      canT.position.y = 0.95;
      canP.add(
        canT,
        mk(
          [
            P(box(1.1, 0.5, 1.9), br, 0, 0.5, 0),
            ...[-1, 1].flatMap((q) => [
              P(cyl(0.42, 0.42, 0.2, 14), os, q * 0.68, 0.42, 0.55, 0, 0, Math.PI / 2),
              P(cyl(0.42, 0.42, 0.2, 14), os, q * 0.68, 0.42, -0.6, 0, 0, Math.PI / 2),
            ]),
          ],
          OUT2,
        ),
      );
      canP.position.set(fu + 9.1, 8, fv);
      canP.rotation.y = Math.PI / 2;
      pirG.add(canP);
      solP(fu + 9.1, fv, 1.05);
      for (let i = 0; i < 4; i++) {
        const m = new T.Mesh(ball(0.3, 10), new T.MeshToonMaterial({ color: 0x2b2f38, gradientMap: toon.gradientMap }));
        m.visible = false;
        pirG.add(m);
        balas.push({ m, on: 0, v: V() });
      }
      for (let i = 0; i < 16; i++) {
        const m = new T.Mesh(
          ball(0.16, 6),
          new T.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.85 - i * 0.04 }),
        );
        m.visible = false;
        pirG.add(m);
        guiaM.push(m);
      }
    }
    const BLA = [
      [118, 8, 10, 0.5],
      [128, -16, 10, -0.6],
      [136, 30, 20, 0.55],
      [150, -34, 20, -0.45],
      [158, 8, 20, 0.7],
      [176, -10, 30, 0.6],
      [186, 34, 30, -0.7],
    ].map(([u, v, p, w], i) => {
      const g = mk(
        [
          P(box(4.6, 0.4, 3.6), '#a5703f', 0, 0.2, 0),
          P(cyl(0.75, 0.75, 1.5, 12), p === 30 ? '#e2473a' : p === 20 ? '#2f86c9' : '#8a5a3a', -0.9, 1.1, 0),
          P(cyl(0.75, 0.75, 1.5, 12), p === 30 ? '#e2473a' : p === 20 ? '#2f86c9' : '#8a5a3a', 0.9, 1.1, 0),
          P(cyl(0.09, 0.09, 4.6, 6), '#5f3f2c', 0, 2.6, 0),
          P(cone(0.9, 1.6, 3), p === 30 ? '#ffd166' : '#fff6dc', 0.55, 4.1, 0, 0, 0, -Math.PI / 2),
        ],
        OUT2,
      );
      pirG.add(g);
      return { g, u, v, p, w, i, x: u, z: v, hit: 0 };
    });
    const cabo = new T.Mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([
          TIRO[0].clone().setZ(TIRO[0].z - PTZ),
          V((TIRO[0].x + TIRO[1].x) / 2, (TIRO[0].y + TIRO[1].y) / 2 - 2.4, (TIRO[0].z + TIRO[1].z) / 2 - PTZ),
          TIRO[1].clone().setZ(TIRO[1].z - PTZ),
        ]),
        30,
        0.045,
        5,
      ),
      new T.MeshBasicMaterial({ color: 0x4a3a2c }),
    );
    pirG.add(cabo);
    const espada = (c) =>
      mk(
        [
          P(box(0.05, 0.78, 0.018), '#eef4f8', 0, -0.92, 0),
          P(cone(0.035, 0.14, 4), '#eef4f8', 0, -1.37, 0, Math.PI),
          P(box(0.24, 0.05, 0.07), c, 0, -0.51, 0),
          P(cyl(0.028, 0.028, 0.16, 7), '#4a3a2c', 0, -0.42, 0),
        ],
        OUT,
      );
    const espM = espada('#ffd166');
    espM.visible = false;
    aR.add(espM);
    const espE = espada('#ff6f91');
    espE.visible = false;
    const palaM = mk(
      [P(cyl(0.03, 0.03, 1.1, 7), '#a5703f', 0, -0.75, 0), P(box(0.3, 0.36, 0.05), '#8f9ba3', 0, -1.42, 0)],
      OUT,
    );
    palaM.visible = false;
    aR.add(palaM);
    const brillo = new T.Mesh(new T.OctahedronGeometry(0.3), new T.MeshBasicMaterial({ color: 0xffe066 }));
    brillo.visible = false;
    scene.add(brillo);
    noRefl.push(brillo);
    const estre = new T.Group();
    for (let i = 0; i < 4; i++) {
      const m = new T.Mesh(new T.OctahedronGeometry(0.09), new T.MeshBasicMaterial({ color: 0xffd84d }));
      m.position.set(Math.cos(i * 1.57) * 0.38, 0, Math.sin(i * 1.57) * 0.38);
      estre.add(m);
    }
    estre.visible = false;
    scene.add(estre);
    noRefl.push(estre);
    /* Duelos: el rival avisa con un brillo, bloqueas a tiempo, queda mareado y atacas */
    const DUE = {
      rita: {
        p: 'Rita Dos Dagas',
        hp: 5,
        av: 0.72,
        des: [0.8, 1.6],
        fin: 0,
        dob: 0,
        c: '#ff6f91',
        u: -31,
        v: 45,
        a: 0.4,
        g: '¡Auch! Ganaste. Toma mi pedazo de mapa, pero no se lo digas a nadie.',
        l: '¡Ja! Vuelve cuando la espada no te pese.',
      },
      hueso: {
        p: 'Huesos',
        hp: 7,
        av: 0.62,
        des: [0.6, 1.3],
        fin: 0.28,
        dob: 0,
        c: '#e9e6e0',
        u: PIX.cra[0] + 1.5,
        v: PIX.cra[1] + 1,
        a: CRA,
        g: 'Me ganaste. Por fin pasa algo aquí. El pedazo de mapa es tuyo.',
        l: 'Descansa en paz. Es broma. Inténtalo otra vez.',
      },
      coral: {
        p: 'Capitana Coral',
        hp: 10,
        av: 0.54,
        des: [0.5, 1.1],
        fin: 0.25,
        dob: 0.35,
        c: '#ff6f5e',
        u: PIX.nav[0],
        v: PIX.nav[1] + 4,
        a: 0,
        g: 'Nadie me había ganado. Toma 600 monedas y mi respeto. El respeto vale más.',
        l: 'Buen intento. La fila empieza atrás.',
      },
    };
    let arenaSession=null;
    function canArena(kind){
      return area===(kind==='duelo'?'pirata':'feria') && !boatOn && !nad.on && !tut && free() &&
        !sailing && !fer.g && !fer.ride && !pir.du && !pir.can && !pir.tir && !pir.nido && !pir.pala;
    }
    function enterArena(m,id,now){
      const index=m.players.findIndex(p=>p.id===id);
      const back={x:pl.x,z:pl.z,yaw:pl.yaw,cy,cp};
      arenaSession={m,id,now,back,index};
      pl.v=0;
      if(m.kind==='duelo'){
        const a=.4+index*Math.PI, s=Math.sin(a), c=Math.cos(a);
        pl.x=-27-s*1.05;
        pl.z=PTZ+46-c*1.05;
        pl.yaw=a;
        pir.du={online:true,k:'online',p:{x:-27+s*1.05,z:PTZ+46+c*1.05},s,c,at:0,bl:0,g:0,sh:0};
        toast('Ataca con E. Al ver el aviso, bloquea con F. Gana quien acierte cinco golpes.',6);
      }else{
        fer.g={k:'chocones',online:true,t:45,ini:10,pt:0};
        cp=.42;
        onlineCars(1);
        cy=pl.yaw+Math.PI;
        toast('Acelera y golpea con impulso. Los choques fuertes valen doble.',5);
      }
      snap();
    }
    function leaveArena(){
      if(!arenaSession)return;
      const {back,m}=arenaSession;
      arenaSession=null;
      if(m.kind==='duelo'){
        pir.du=null;
        espM.visible=brillo.visible=false;
        $('duelo').hidden=true;
      }else{
        fer.g=null;
        cho.forEach(({g},i)=>{
          g.visible=true;
          if(i)g.children.at(-1).visible=true;
        });
        $('torno').hidden=true;
      }
      pl.x=back.x;pl.z=back.z;pl.yaw=back.yaw;pl.v=0;
      cy=back.cy;cp=back.cp;
      snap();
    }
    function arenaInput(){
      if(!arenaSession)return;
      if(arenaSession.m.kind==='duelo')return {};
      return {
        turn:clamp((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,-1,1),
        drive:clamp((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick.y,-1,1),
      };
    }
    function onlineCars(dt){
      const {m,id,now}=arenaSession;
      const index=m.players.findIndex(p=>p.id===id);
      const t=now(), k=1-Math.exp(-dt*16);
      const g=fer.g;
      g.ini=Math.max(0,(m.start-t)/1000);
      g.t=Math.max(0,(m.end-t)/1000);
      cho.forEach((c,i)=>{
        const p=m.players[i];
        c.g.visible=!!p && !p.out;
        if(!c.g.visible)return;
        if(i)c.g.children.at(-1).visible=false;
        c.x+=(p.x-c.x)*k; c.z+=(p.z-c.z)*k;
        c.a+=adiff(p.a,c.a)*k;
        c.g.position.set(CHU+c.x,G0+.1,CHV+c.z);
        c.g.rotation.y=c.a;
        if(p.hit && p.hit!==c.lastHit){
          c.lastHit=p.hit;
          splashDust(CHU+c.x,G0+.8,FZ+CHV+c.z);
          if(i===index){fer.sh=.25;tone(95,0,.2,.25,'square',45)}
        }
      });
      arenaSession.index=index;
      const c=cho[index];
      pl.x=CHU+c.x;pl.z=FZ+CHV+c.z;pl.yaw=c.a;
      if(dragT<=0)cy+=adiff(c.a+Math.PI,cy)*(1-Math.exp(-dt*2.4));
    }
    function onlineDuel(D){
      const {m,id,now}=arenaSession, t=now();
      const a=m.players.find(p=>p.id===id), b=m.players.find(p=>p.id!==id);
      if(!a||!b)return;
      D.at=a.strike ? clamp((a.strike+180-t)/1000,0,.36) : 0;
      D.bl=(a.guard-t)/1000;
      D.g=((a.hurt||0)+350-t)/1000;
      D.sh=D.g;
      const warn=b.strike>t;
      if(warn && D.warn!==b.strike){tone(880,0,.12,.11,'square');D.warn=b.strike}
      if(a.hurt && D.hit!==a.hurt){tone(110,0,.3,.2,'square',55);D.hit=a.hurt}
      const e=$('duelo');
      e.hidden=false;
      const label='Tú '+ '♥'.repeat(Math.max(0,5-b.score))+' · '+(warn?'¡Bloquea!':D.bl>0?'Guardia':a.strike?'Ataque':a.lock>t?'Recuperando':'En guardia')+' · '+b.name+' '+'♥'.repeat(Math.max(0,5-a.score));
      if(e.textContent!==label)e.textContent=label;
    }
    function remotePose(id,avatar){
      if(!arenaSession)return;
      const {m,now}=arenaSession;
      const i=m.players.findIndex(p=>p.id===id&&!p.out);
      if(i<0)return;
      const {a2,l1,l2,a1}=avatar.userData;
      if(m.kind==='choques'){
        const c=cho[i];
        avatar.position.set(CHU+c.x-Math.sin(c.a)*.3,G0+.42,FZ+CHV+c.z-Math.cos(c.a)*.3);
        avatar.rotation.y=c.a;
        l1.rotation.x=l2.rotation.x=-1.4;
        a1.rotation.x=a2.rotation.x=-1.1;
      }else{
        const p=m.players[i],t=now();
        a2.rotation.set(p.guard>t?-1.75:p.strike>t?-2.55:-1.15,0,p.guard>t?.95:0);
        avatar.rotation.x=p.hurt>t-350?-.4:0;
        return true;
      }
    }
    function retar(k) {
      const d = DUE[k],
        p = GENTE.find((q) => q.n === d.p);
      $('say').hidden = true;
      fade(() => {
        const s = Math.sin(d.a),
          c = Math.cos(d.a);
        pir.du = {
          k,
          d,
          p,
          bk: [p.x, p.z, p.yaw],
          hp: d.hp,
          yo: 5,
          st: 'espera',
          t: 1.6,
          at: 0,
          bl: 0,
          g: 0,
          eg: 0,
          sh: 0,
          n: 0,
          s,
          c,
        };
        p.x = d.u + s * 1.05;
        p.z = PTZ + d.v + c * 1.05;
        p.yaw = d.a + Math.PI;
        pl.x = d.u - s * 1.05;
        pl.z = PTZ + d.v - c * 1.05;
        pl.yaw = d.a;
        pl.v = 0;
        pl.y = ground(pl.x, pl.z);
        p.g.userData.a2.add(espE);
        snap();
        toast(
          S.pdu[k]
            ? '¡En guardia!'
            : phone
              ? 'Bloquea cuando brille. Ataca cuando se maree'
              : 'F bloquea cuando brille. E ataca cuando se maree',
          3.4,
        );
      });
    }
    function duAt() {
      if(pir.du?.online)return friends.action('attack');
      const D = pir.du;
      if (!D || D.at > 0 || D.g > 0 || D.end) return;
      D.at = 0.36;
      tone(520, 0, 0.1, 0.07, 'sawtooth', 260);
      if (D.st === 'mareo') {
        D.hp--;
        D.eg = 0.3;
        tone(150, 0.12, 0.16, 0.2, 'square', 70);
        D.sh = 0.2;
        splashDust(D.p.x, D.p.g.position.y + 1.1, D.p.z);
        if (D.hp <= 0) finDu(1);
        else if (++D.n >= 3) {
          D.st = 'espera';
          D.t = 1;
        }
      } else if (D.st === 'espera') {
        tone(1250, 0.1, 0.12, 0.1, 'square', 900);
        D.t = Math.min(D.t, 0.35);
        D.mal = (D.mal || 0) + 1;
        if (D.mal === 3) toast('Está en guardia. Espera su ataque y bloquea', 2);
      }
    }
    function duBl() {
      if(pir.du?.online)return friends.action('block');
      const D = pir.du;
      if (!D || D.end || D.bl > -0.18) return;
      D.bl = 0.42;
      tone(300, 0, 0.08, 0.08, 'triangle', 380);
    }
    function finDu(w) {
      const D = pir.du;
      D.end = w ? 1 : 2;
      D.t = 2.1;
      brillo.visible = false;
      if (w) {
        [392, 523, 659, 784].forEach((q, i) => tone(q, 0.15 + i * 0.11, 0.5, 0.13, 'triangle'));
      } else tone(220, 0.1, 0.8, 0.14, 'triangle', 110);
    }
    function cierraDu() {
      const D = pir.du,
        w = D.end === 1,
        k = D.k,
        d = D.d;
      fade(() => {
        D.p.x = D.bk[0];
        D.p.z = D.bk[1];
        D.p.yaw = D.bk[2];
        D.p.g.userData.a2.remove(espE);
        D.p.g.rotation.x = 0;
        pir.du = null;
        espM.visible = espE.visible = estre.visible = brillo.visible = false;
        $('duelo').hidden = true;
        hero.rotation.x = 0;
        const a = d.a;
        pl.x = D.p.x + (k === 'rita' ? 1.7 : 0);
        pl.z = D.p.z + (k === 'rita' ? 0 : 2);
        if (!canStand(pl.x, pl.z) || blocked(pl.x, pl.z)) {
          pl.x = d.u - D.s;
          pl.z = PTZ + d.v - D.c;
        }
        snap();
        if (w) {
          const pri = !S.pdu[k];
          S.pdu[k] = (S.pdu[k] || 0) + 1;
          if (pri && k === 'coral') S.coins += 600;
          else if (!pri) S.coins += 40;
          say(d.p, pri ? d.g : 'Otra vez me ganaste. Toma 40 monedas y vete.', 7);
          if (pri && k !== 'coral') daPza(k);
          goal();
          save();
        } else say(d.p, d.l, 5);
      });
    }
    function duelo(dt) {
      if(pir.du?.online)return onlineDuel(pir.du);
      const D = pir.du,
        d = D.d,
        u = D.p.g.userData;
      D.at -= dt;
      D.bl -= dt;
      D.g -= dt;
      D.eg -= dt;
      D.sh -= dt;
      D.t -= dt;
      const e = $('duelo');
      e.hidden = false;
      const tx = `<b>Tú <i>${'♥'.repeat(Math.max(0, D.yo))}${'♡'.repeat(5 - Math.max(0, D.yo))}</i></b><b>${d.p} <i>${'♥'.repeat(Math.max(0, D.hp))}</i></b>`;
      if (D.tx !== tx) {
        D.tx = tx;
        e.innerHTML = tx;
      }
      if (D.end) {
        if (D.t < 0 && !busy) cierraDu();
        return;
      }
      if (D.st === 'espera' && D.t < 0) {
        D.st = 'aviso';
        D.n = 0;
        D.fi = Math.random() < d.fin;
        D.av = D.t = d.av * (D.fi ? 1.75 : 1);
        tone(D.fi ? 700 : 880, 0, 0.12, 0.11, 'square');
      } else if (D.st === 'aviso') {
        if (D.fi && D.t < d.av && !D.f2) {
          D.f2 = 1;
          tone(880, 0, 0.12, 0.11, 'square');
        }
        if (D.t < 0) {
          D.st = 'golpe';
          D.t = 0.2;
          D.f2 = 0;
          tone(420, 0, 0.14, 0.12, 'sawtooth', 160);
        }
      } else if (D.st === 'golpe' && D.t < 0) {
        if (D.bl > 0) {
          tone(1600, 0, 0.2, 0.16, 'square', 1100);
          tone(2100, 0.02, 0.15, 0.08, 'triangle');
          D.sh = 0.15;
          splashDust((pl.x + D.p.x) / 2, pl.y + 1.1, (pl.z + D.p.z) / 2);
          if (!D.dob && Math.random() < d.dob) {
            D.dob = 1;
            D.st = 'aviso';
            D.t = D.av = d.av * 0.8;
            D.fi = 0;
            toast('¡Otra!', 0.8);
            tone(990, 0, 0.12, 0.11, 'square');
          } else {
            D.dob = 0;
            D.st = 'mareo';
            D.t = 1.75;
            D.n = 0;
          }
        } else {
          D.yo--;
          D.g = 0.5;
          D.sh = 0.3;
          D.dob = 0;
          tone(110, 0, 0.3, 0.22, 'square', 55);
          if (D.yo <= 0) return finDu(0);
          D.st = 'espera';
          D.t = lerp(...d.des, Math.random()) + 0.3;
        }
      } else if (D.st === 'mareo' && D.t < 0) {
        D.st = 'espera';
        D.t = lerp(...d.des, Math.random());
      }
    }
    /* Cañón */
    function canon() {
      $('say').hidden = true;
      sayT = 0;
      fade(() => {
        $('say').hidden = true;
        pir.can = { t: 50, a: 0, e: 0.2, re: 0, n: 0, pt: 0, ini: 1.2 };
        BLA.forEach((b) => (b.hit = 0));
        pl.x = PIX.frt[0] + 7.2;
        pl.z = PTZ + PIX.frt[1];
        pl.yaw = Math.PI / 2;
        pl.v = 0;
        snap();
        toast(phone ? 'Apunta con la palanca' : 'Apunta con WASD, dispara con E', 3);
      });
    }
    function fuego() {
      const c = pir.can;
      if (!c || c.re > 0 || c.t <= 0) return;
      const b = balas.find((b) => !b.on);
      if (!b) return;
      c.re = 0.75;
      c.ret = 1;
      const V0 = 52,
        y = Math.sin(c.e),
        h = Math.cos(c.e),
        dx = Math.cos(c.a),
        dz = -Math.sin(c.a);
      b.on = 1;
      b.m.visible = true;
      b.m.position.set(PIX.frt[0] + 9.1 + dx * 2.2 * h, 8.95 + y * 2.2, PIX.frt[1] + dz * 2.2 * h);
      b.v.set(dx * h * V0, y * V0, dz * h * V0);
      tone(70, 0, 0.5, 0.3, 'square', 32);
      tone(130, 0, 0.18, 0.2, 'sawtooth', 50);
      splashDust(b.m.position.x, b.m.position.y, PTZ + b.m.position.z);
      splashDust(b.m.position.x, b.m.position.y + 0.4, PTZ + b.m.position.z);
    }
    function finCan() {
      const c = pir.can;
      fade(() => {
        pir.can = null;
        $('torno').hidden = true;
        guiaM.forEach((m) => (m.visible = false));
        pl.x = PIX.frt[0] + 6.6;
        pl.z = PTZ + PIX.frt[1] - 1.6;
        pl.yaw = -Math.PI / 2;
        cy = Math.PI / 2;
        cp = 0.2;
        snap();
        const m = Math.floor(c.pt / 3),
          re = c.pt > S.pcan;
        S.pcan = Math.max(S.pcan, c.pt);
        S.coins += m;
        goal();
        save();
        say(
          'Pólvora',
          c.pt >= 120
            ? `¡${c.pt} puntos! ¡Hasta yo lo oí! Toma ${m} monedas.`
            : `${c.pt} puntos y ${m} monedas. Con 120 te doy el pedazo de mapa.`,
          7,
        );
        if (c.pt >= 120) daPza('canon');
        else if (re && c.pt) toast('Tu mejor marca', 2);
      });
    }
    function canonStep(dt, juega) {
      const c = pir.can,
        t = U.time.value;
      for (const b of BLA) {
        const k = t * 0.3 * b.w + b.i;
        b.x = b.u + Math.sin(k) * 4;
        b.z = b.v + Math.sin(k * 1.4) * 11;
        b.hit -= dt;
        b.g.position.set(
          b.x,
          b.hit > 0 ? Math.max(-7, -7 + Math.max(0, 1 - b.hit) * 7) : Math.sin(t * 1.2 + b.i) * 0.14,
          b.z,
        );
        b.g.rotation.set(b.hit > 0 ? 0.5 : Math.sin(t + b.i) * 0.05, Math.sin(k) * 0.4, Math.sin(t * 1.1 + b.i) * 0.06);
      }
      for (const b of balas)
        if (b.on) {
          b.v.y -= 17 * dt;
          b.m.position.addScaledVector(b.v, dt);
          const p = b.m.position;
          const q = BLA.find((q) => q.hit <= 0 && Math.hypot(p.x - q.x, p.z - q.z) < 3.6 && p.y < 5.2 && p.y > -1.5);
          if (q) {
            q.hit = 5;
            b.on = 0;
            b.m.visible = false;
            for (let i = 0; i < 4; i++) splashDust(q.x + (Math.random() - 0.5) * 3, 1 + Math.random() * 2, PTZ + q.z);
            splash(q.x, PTZ + q.z, 16, 2);
            tone(90, 0, 0.6, 0.26, 'square', 34);
            if (c) {
              c.pt += q.p;
              c.n++;
              toast(`${q.p} puntos`, 1);
              tone(784, 0.08, 0.2, 0.12, 'triangle');
            }
          } else if (p.y < 0) {
            b.on = 0;
            b.m.visible = false;
            splash(p.x, PTZ + p.z, 12, 1.8);
            plop(0.4);
          }
        }
      if (!c) return;
      c.re -= dt;
      c.ret = Math.max(0, (c.ret || 0) - dt * 3);
      if (juega) {
        if (c.ini > 0) c.ini -= dt;
        else c.t -= dt;
        const ix = clamp((keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, -1, 1),
          iy = clamp((keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y, -1, 1);
        c.a = clamp(c.a - ix * dt * 0.62, -0.62, 0.62);
        c.e = clamp(c.e + iy * dt * 0.3, -0.03, 0.62);
      }
      canP.rotation.y = Math.PI / 2 + c.a;
      canT.rotation.x = -c.e;
      canT.position.z = -c.ret * 0.35;
      const V0 = 52;
      guiaM.forEach((m, i) => {
        const k = 0.12 + i * 0.14,
          h = Math.cos(c.e) * V0 * k;
        m.visible = c.t > 0;
        m.position.set(
          PIX.frt[0] + 9.1 + Math.cos(c.a) * (h + 2),
          8.95 + Math.sin(c.e) * (V0 * k + 2.2) - 8.5 * k * k,
          PIX.frt[1] - Math.sin(c.a) * (h + 2),
        );
        if (m.position.y < 0) m.visible = false;
        m.scale.setScalar(1 + i * 0.12);
      });
      const e = $('torno');
      e.hidden = false;
      e.className = '';
      e.innerHTML = `<i style="width:${Math.min(100, c.pt / 1.2)}%"></i><span>${c.pt} puntos, ${Math.max(0, Math.ceil(c.t))} s</span>`;
      if (c.t <= 0 && !busy && !balas.some((b) => b.on)) finCan();
    }
    /* Tesoros enterrados */
    function cava(q, gr) {
      if (pir.pala > 0) return;
      pir.pala = 0.75;
      const n = (q.n = (q.n || 0) + 1);
      setTimeout(() => {
        if (area !== 'pirata') return;
        const a = pl.x + Math.sin(pl.yaw) * 0.8,
          b = pl.z + Math.cos(pl.yaw) * 0.8;
        splashDust(a, pl.y, b);
        splashDust(a, pl.y + 0.2, b);
        tone(120, 0, 0.16, 0.16, 'triangle', 60);
        if (n < (gr ? 5 : 3)) return;
        cofG.position.set(a, pirH(a, b) - 0.05, b - PTZ);
        cofG.rotation.y = pl.yaw + Math.PI;
        cofG.visible = true;
        cofG.userData.lid.rotation.x = 0;
        pir.cof = gr ? 9 : 4;
        [523, 659, 784, 1047, ...(gr ? [1319, 1568] : [])].forEach((q, i) => tone(q, i * 0.1, 0.5, 0.13, 'triangle'));
        if (gr) {
          S.pirX = 1;
          S.coins += 1500;
          goal();
          save();
          setTimeout(
            () =>
              area === 'pirata' &&
              open(
                hd2('El gran tesoro') +
                  '<p>Debajo de la equis había un cofre lleno de oro y un sombrero que huele a aventura.</p><p>Ganaste 1500 monedas. Además, ya puedes comprar el Tricornio pirata en Personaje.</p><button class="big" data-x>Seguir</button>',
              ),
            1900,
          );
        } else {
          const m = 30 + Math.floor(Math.random() * 50);
          S.coins += m;
          S.ncof++;
          S.bait.camaron += 1;
          pir.hoy = pir.hoy.filter((o) => o !== q);
          if (!pir.hoy.length) pir.reT = 75;
          toast(
            `Cofre: ${m} monedas y un camarón. ${pir.hoy.length ? `Quedan ${pir.hoy.length}` : 'Pronto entierran más'}`,
            3,
          );
          goal();
          save();
        }
      }, 380);
    }
    function pirFuera() {
      if(pir.du?.online)friends.quitArena();
      const D = pir.du;
      if (D) {
        D.p.x = D.bk[0];
        D.p.z = D.bk[1];
        D.p.yaw = D.bk[2];
        D.p.g.userData.a2.remove(espE);
      }
      Object.assign(pir, { du: null, can: null, nido: 0, tir: null, pala: 0 });
      espM.visible = palaM.visible = estre.visible = brillo.visible = false;
      guiaM.forEach((m) => (m.visible = false));
      $('duelo').hidden = $('torno').hidden = true;
      hero.rotation.x = 0;
    }
    function pirCtx() {
      if (pir.tir || pir.pala > 0) return;
      const D = pir.du;
      if (D) {
        if (!D.end) {
          A = { l: 'Atacar', f: duAt };
          B = { l: 'Bloquear', f: duBl };
        }
        return;
      }
      if (pir.can) {
        A = { l: '¡Fuego!', f: fuego };
        B = {
          l: 'Terminar',
          f: () => {
            if (!busy) finCan();
          },
        };
        return;
      }
      const u = pl.x,
        v = pl.z - PTZ;
      if (pir.nido) {
        if (!S.pza.cofa) {
          A = { l: 'Tomar el pedazo de mapa', f: () => daPza('cofa') };
          B = { l: 'Lanzarse al agua', f: clavado };
        } else {
          A = { l: 'Lanzarse al agua', f: clavado };
          B = {
            l: 'Bajar',
            f: () => {
              pir.nido = 0;
              snap();
            },
          };
        }
        return;
      }
      const cerca = (a, b, q = 2.1) => Math.hypot(u - a, v - b) < q;
      if (cerca(PIX.nav[0], PIX.nav[1], 1.9)) {
        A = {
          l: 'Trepar a la cofa',
          f: () =>
            fade(() => {
              pir.nido = 1;
              pl.x = PIX.nav[0];
              pl.z = PTZ + PIX.nav[1] + 0.6;
              pl.v = 0;
              cp = 0.3;
              snap();
            }),
        };
        return;
      }
      for (const k in DUE) {
        const p = GENTE.find((q) => q.n === DUE[k].p);
        if (Math.hypot(pl.x - p.x, pl.z - p.z) < 2.5) {
          A = {
            l: 'Retar a duelo',
            f: () => {
              if (k === 'coral' && !S.pirX)
                return say(
                  'Capitana Coral',
                  'Primero encuentra el gran tesoro. Yo solo peleo con piratas de verdad.',
                  6,
                );
              retar(k);
            },
          };
          return;
        }
      }
      if (cerca(PIX.frt[0] + 9.1, PIX.frt[1], 2.6)) {
        A = { l: 'Usar el cañón', f: canon };
        return;
      }
      if (cerca(-24.2, 22.8, 2.6)) {
        A = { l: 'Vender a Mamá Coco', f: shop };
        return;
      }
      if (cerca(PIX.mt[0] + 2, PIX.mt[1] + 3.6, 2.4)) {
        A = {
          l: 'Bajar por la tirolina',
          f: () => {
            pir.tir = { k: 0 };
            tone(300, 0, 0.4, 0.1, 'triangle', 700);
          },
        };
        return;
      }
      if (nPza() > 3 && !S.pirX && cerca(...PIX.equis, 2.2)) {
        A = { l: 'Cavar', f: () => cava((pir.gr = pir.gr || {}), 1) };
        return;
      }
      const q = pir.hoy.find((q) => Math.hypot(u - q.u, v - q.v) < 1.7);
      if (q) {
        A = { l: 'Cavar aquí', f: () => cava(q) };
        return;
      }
      if (castSpot(1) && pl.v < 0.6)
        A = {
          l: 'Mantén para lanzar',
          h: 1,
          f: () => {
            F = { st: 'charge', p: 0, up: 1 };
          },
        };
    }
    function clavado() {
      pir.nido = 0;
      pir.tir = { k: 0, cl: 1 };
      tone(500, 0, 0.9, 0.1, 'triangle', 120);
    }
    function pirCam(o, a) {
      const D = pir.du,
        c = pir.can;
      if (D) {
        const ve = innerWidth < innerHeight,
          W = ve ? 7.8 : 4.6,
          la = ve ? 0.3 : 1.2,
          sd = D.k === 'hueso' ? -1 : 1;
        const mx = (pl.x + D.p.x) / 2,
          mz = (pl.z + D.p.z) / 2,
          q = D.sh > 0 ? 0.09 : 0;
        o.set(mx + D.c * W * sd - D.s * la, pl.y + 1.9, mz - D.s * W * sd - D.c * la);
        ctar.lerp(V(mx + (Math.random() - 0.5) * q, pl.y + 0.95 + (Math.random() - 0.5) * q, mz), 0.2);
        return;
      }
      if (c) {
        const dx = Math.cos(c.a),
          dz = -Math.sin(c.a);
        o.set(PIX.frt[0] + 9.1 - dx * 5.6 - dz * 1.1, 11.7, PTZ + PIX.frt[1] - dz * 5.6 + dx * 1.1);
        ctar.set(PIX.frt[0] + 9.1 + dx * 30, 8.5 + c.e * 18, PTZ + PIX.frt[1] + dz * 30);
        return;
      }
      if (pir.nido) {
        o.add(V(0, 12.9, 0));
        ctar.y = pl.y + 13.9;
        return;
      }
      if (pir.tir) {
        return;
      }
      const u = pl.x - PIX.cra[0],
        v = pl.z - PTZ - PIX.cra[1];
      if (Math.hypot(u, v) < 11.2) {
        const b = o.clone();
        for (let f = 1; f > 0.1; f -= 0.06) {
          o.copy(a).lerp(b, f);
          if (Math.hypot(o.x - PIX.cra[0], (o.y - 2.4) * 0.95, o.z - PTZ - PIX.cra[1]) < 10.4) break;
        }
      }
    }
    function pirStep(dt) {
      const on = area === 'pirata',
        t = U.time.value;
      pirG.visible = on;
      for (const m of pirSh) m.visible = on;
      if (!on) return;
      const juega = mode === 'play' && !panelOn;
      const ni = skyU.night.value;
      scene.fog.near = 120;
      scene.fog.far = 820;
      pU.fogN.value = 120;
      pU.fogF.value = 820;
      const enC = Math.hypot(pl.x - PIX.cra[0], pl.z - PTZ - PIX.cra[1]) < 14,
        LP = enC
          ? [
              [PIX.cra[0] - 3, 6.5, PIX.cra[1] + 3],
              [PIX.cra[0] + 4, 6.5, PIX.cra[1] - 4],
              [PIX.cra[0] + 3, 5.5, PIX.cra[1] + 5],
            ]
          : [
              [-24, 5.4, 25],
              [-1, 4.4, 46],
              [PIX.nav[0], 7, PIX.nav[1] - 3],
            ];
      lights.forEach((l, i) => {
        l.position.set(LP[i][0], LP[i][1], PTZ + LP[i][2]);
        l.intensity = (enC ? 22 : 30 * ni) * (1 + Math.sin(t * 9 + i * 2) * 0.06);
      });
      antor.forEach((m, i) => {
        m.scale.set(1, 1 + Math.sin(t * 11 + i * 1.7) * 0.18, 1);
        m.rotation.z = Math.sin(t * 7 + i) * 0.12;
      });
      velas.forEach((m, i) => {
        m.scale.z = 1 + Math.sin(t * 0.9 + i) * 0.18;
      });
      for (const m of bandP) {
        const a = m.geometry.attributes.position,
          b = m.userData.b;
        for (let i = 0; i < a.count; i++) {
          const x = b[i * 3];
          a.array[i * 3 + 2] = Math.sin(x * 2.2 - t * 5) * 0.13 * x;
        }
        a.needsUpdate = true;
      }
      for (const m of pirSh) {
        const u = m.userData;
        if (u.hunt) {
          if (u.hv) {
            m.position.x += Math.sin(u.a) * dt * u.hv;
            m.position.z += Math.cos(u.a) * dt * u.hv;
          }
          u.hunt = 0;
        } else {
          u.a += Math.sin(t * 0.5 + u.cv) * dt * 0.7;
          const x = m.position.x + Math.sin(u.a) * dt * u.v,
            z = m.position.z + Math.cos(u.a) * dt * u.v;
          if (Math.hypot(x - u.cu, z - PTZ - u.cv) > u.R || !wet(x, z)) u.a = Math.atan2(u.cu - x, PTZ + u.cv - z);
          if (wet(x, z) || !wet(m.position.x, m.position.z)) {
            m.position.x = x;
            m.position.z = z;
          }
        }
        m.rotation.y = u.a;
        m.scale.setScalar(u.s);
      }
      equisG.visible = nPza() > 3 && !S.pirX;
      if (cofG.visible) {
        pir.cof -= dt;
        cofG.userData.lid.rotation.x += (-1.9 - cofG.userData.lid.rotation.x) * (1 - Math.exp(-dt * 4));
        if (pir.cof < 0) cofG.visible = false;
      }
      if (pet && (pir.du || pir.can || pir.nido || pir.tir)) pet.g.visible = false;
      canonStep(dt, juega);
      if (pir.du && juega) duelo(dt);
      if (pir.pala > 0) pir.pala -= dt;
      if (juega && !pir.hoy.length && (pir.reT -= dt) < 0) for (let i = 0; i < 3; i++) pir.hoy.push(sitioP());
      if (!pir.can) {
        const e = $('torno');
        let m = 99;
        if (juega && !pir.du && !pir.nido && !pir.tir && !F && !busy)
          for (const q of pir.hoy) m = Math.min(m, Math.hypot(pl.x - q.u, pl.z - PTZ - q.v));
        const h = m > 17;
        if (e.hidden !== h) e.hidden = h;
        if (!h) {
          const k = clamp(1 - m / 17);
          e.className = m < 4 ? 'jala' : '';
          const x = `<i style="width:${Math.round(k * 20) * 5}%"></i><span>${m < 1.7 ? '¡Quema! Cava aquí' : m < 4 ? 'Caliente' : m < 9 ? 'Tibio' : 'Frío. Hay algo enterrado'}</span>`;
          if (pir.ht !== x) {
            pir.ht = x;
            e.innerHTML = x;
          } else if (!e.innerHTML) e.innerHTML = x;
          if ((pir.bip = (pir.bip || 0) - dt * (0.5 + k * 4)) < 0) {
            pir.bip = 1;
            if (k > 0.45) tone(500 + k * 700, 0, 0.05, 0.04, 'triangle');
          }
        }
      }
      if (pir.tir && juega) {
        const Q = pir.tir;
        Q.k += dt / (Q.cl ? 1.35 : 5.2);
        if (Q.cl) {
          pl.x = lerp(PIX.nav[0], PIX.nav[0] + 11, Math.min(1, Q.k));
          pl.z = PTZ + PIX.nav[1] + 2;
          pl.yaw = Math.PI / 2;
          if (Q.k >= 1) {
            splash(pl.x, pl.z, 24, 2.2);
            plop(0.6);
            pir.tir = null;
            fade(() => {
              pl.x = 0;
              pl.z = PTZ + 71;
              pl.yaw = Math.PI;
              cy = 0;
              cp = 0.2;
              snap();
              toast('¡Tremendo clavado!', 2);
            });
          }
        } else {
          const k = sm(Q.k) * 0.4 + Q.k * 0.6,
            a = TIRO[0],
            b = TIRO[1];
          pl.x = lerp(a.x, b.x, k);
          pl.z = lerp(a.z, b.z, k);
          pl.yaw = Math.atan2(b.x - a.x, b.z - a.z);
          if (dragT <= 0) cy += adiff(pl.yaw + Math.PI, cy) * (1 - Math.exp(-dt * 3));
          if ((Q.s = (Q.s || 0) - dt) < 0) {
            Q.s = 0.12;
            tone(260 + k * 260, 0, 0.1, 0.03, 'sawtooth');
          }
          if (Q.k >= 1) {
            pir.tir = null;
            pl.z += 1.4;
            pl.x += 1.2;
            splashDust(pl.x, ground(pl.x, pl.z), pl.z);
            tone(90, 0, 0.2, 0.18, 'triangle', 50);
            snap();
          }
        }
      }
    }
    function posePir() {
      if (area !== 'pirata') return;
      const D = pir.du,
        t = U.time.value;
      espM.visible = !!D;
      palaM.visible = pir.pala > 0;
      if (D || pir.pala > 0 || pir.tir || pir.nido || pir.can) rod.visible = false;
      else rod.visible = true;
      if (pir.nido) {
        hero.position.y = 15.6;
        pl.y = ground(pl.x, pl.z);
      }
      if (pir.pala > 0) {
        const k = Math.sin((1 - pir.pala / 0.75) * Math.PI);
        torso.rotation.x = 0.15 + 0.4 * k;
        aL.rotation.set(-1 - 0.4 * k, 0, -0.35);
        aR.rotation.set(-1.1 - 0.5 * k, 0, 0.2);
        lL.rotation.x = -0.3;
      }
      if (pir.tir) {
        const Q = pir.tir;
        if (Q.cl) {
          const k = Math.min(1, Q.k);
          hero.position.y = lerp(15.6, 0.2, k * k) + Math.sin(k * Math.PI) * 2.4;
          hero.rotation.x = k * TAU * 1.5;
          aL.rotation.set(-2.9, 0, 0.2);
          aR.rotation.set(-2.9, 0, -0.2);
        } else {
          const k = sm(Q.k) * 0.4 + Q.k * 0.6;
          hero.position.y = lerp(TIRO[0].y, TIRO[1].y, k) - Math.sin(k * Math.PI) * 2.4 - 1.95;
          aL.rotation.set(-3, 0, 0.12);
          aR.rotation.set(-3, 0, -0.12);
          lL.rotation.x = -0.5 + Math.sin(t * 5) * 0.2;
          lR.rotation.x = -0.3 - Math.sin(t * 5) * 0.2;
          torso.rotation.x = -0.1;
        }
        pl.y = hero.position.y;
      } else if (!D) hero.rotation.x = 0;
      if (!D) return;
      const u = D.online?null:D.p.g.userData,
        en = D.end;
      hero.position.y = pl.y + (D.g > 0 ? 0 : Math.abs(Math.sin(t * 3.4)) * 0.03);
      const at = D.at > 0 ? 1 - D.at / 0.36 : -1;
      aL.rotation.set(-0.5, 0, 0.5);
      lL.rotation.x = -0.35;
      lR.rotation.x = 0.3;
      torso.rotation.y = 0;
      if (D.bl > 0) {
        aR.rotation.set(-1.75, 0, 0.95);
        torso.rotation.x = -0.12;
      } else if (at >= 0) {
        aR.rotation.set(at < 0.35 ? (-2.6 * at) / 0.35 : -2.6 + (1.9 * (at - 0.35)) / 0.65, 0, -0.1);
        torso.rotation.x = 0.25 * Math.sin(at * Math.PI);
        hero.position.x = pl.x + D.s * 0.35 * Math.sin(at * Math.PI);
        hero.position.z = pl.z + D.c * 0.35 * Math.sin(at * Math.PI);
      } else aR.rotation.set(-1.15 + Math.sin(t * 3) * 0.06, 0, 0.1);
      if (D.g > 0) torso.rotation.x = -0.45 * Math.min(1, D.g * 3);
      if (en === 2) hero.rotation.x = -1.4 * sm(Math.min(1, (2.1 - D.t) * 2.5));
      else hero.rotation.x = 0;
      if(D.online)return;
      // rival
      espE.visible = true;
      const G = D.p.g,
        y = G.position.y;
      u.a1.rotation.set(-0.5, 0, -0.4);
      u.l1.rotation.x = -0.3;
      u.l2.rotation.x = 0.3;
      u.to.rotation.x = 0;
      let bx = 0;
      if (D.st === 'aviso') {
        const k = 1 - Math.max(0, D.t) / D.av;
        u.a2.rotation.set(-2.7 - k * 0.35 + (D.fi && D.t > d_av(D) ? Math.sin(t * 30) * 0.12 : 0), 0, -0.25);
        u.to.rotation.x = -0.18;
      } else if (D.st === 'golpe') {
        const k = 1 - Math.max(0, D.t) / 0.2;
        u.a2.rotation.set(-3 + 2.3 * k, 0, 0.15);
        u.to.rotation.x = 0.3 * k;
        bx = 0.4 * k;
      } else if (D.st === 'mareo') {
        u.a2.rotation.set(-0.2, 0, -0.5);
        u.to.rotation.x = 0.25 + Math.sin(t * 6) * 0.08;
        u.to.rotation.z = Math.sin(t * 5) * 0.18;
      } else {
        u.a2.rotation.set(-1.5, 0, 0.7);
        u.to.rotation.z = 0;
      }
      if (D.st !== 'mareo') u.to.rotation.z = 0;
      if (D.eg > 0) u.to.rotation.x = -0.5;
      G.position.set(D.p.x - D.s * bx, y, D.p.z - D.c * bx);
      G.rotation.y = D.p.yaw;
      G.rotation.x = en === 1 ? -1.4 * sm(Math.min(1, (2.1 - D.t) * 2.5)) : 0;
      brillo.visible = !en && D.st === 'aviso' && !(D.fi && D.t > D.d.av);
      if (brillo.visible) {
        brillo.position.set(D.p.x - D.s * 0.25, y + 2.35, D.p.z - D.c * 0.25);
        const k = 1 + Math.sin(t * 28) * 0.25;
        brillo.scale.setScalar(k * 0.8);
        brillo.rotation.y = t * 8;
      }
      estre.visible = (!en && D.st === 'mareo') || en === 1;
      if (estre.visible) {
        estre.position.set(D.p.x, y + (en === 1 ? 0.7 : 1.95), D.p.z);
        estre.rotation.y = t * 5;
      }
    }
    const d_av = (D) => D.d.av;

    /* ───────── Isla Feria ───────── */
    const ferG = new T.Group();
    ferG.position.z = FZ;
    scene.add(ferG);
    noRefl.push(ferG);
    marTrop(ferG, ferH, FZ);
    const bA = new T.MeshBasicMaterial({ color: 0xffe9a0 }),
      bB = new T.MeshBasicMaterial({ color: 0xffe9a0 }),
      FOC = [[], []],
      foco = (u, y, v) => FOC[(FOC[0].length + FOC[1].length) % 2].push([u, y, v]),
      G0 = 2.1;
    const FAT = {
      patos: 'los patitos',
      latas: 'las latas',
      globos: 'los globos',
      topos: 'los topos',
      basquet: 'el básquet',
      agua: 'la pistola de agua',
      mazo: 'el mazo',
      ruleta: 'la ruleta',
      cerditos: 'los cerditos',
      chocones: 'los carros chocones',
      montana: 'la montaña rusa',
      rueda: 'la rueda',
      carrusel: 'el carrusel',
    };
    const fer = {
      g: null,
      ride: null,
      duro: 0,
      fue: 0,
      fT: 3,
      pid: null,
      mus: 0,
      nue() {
        Object.assign(fer, { g: null, ride: null, duro: 0 });
        if (!S.ferh) {
          S.ferh = 1;
          S.bol += 10;
          setTimeout(
            () =>
              area === 'feria' &&
              say(
                'Don Tino',
                '¡Bienvenido a la feria! Toma 10 boletos de regalo. Juega en las trece atracciones, llena tu pasaporte y pide tu premio.',
                10,
              ),
            1500,
          );
        }
        goal();
        save();
      },
    };
    const nSel = () => Object.keys(S.fpas).length,
      ferMeta = () => {
        const f = Object.keys(FAT).filter((k) => !S.fpas[k]);
        return (
          `Boletos: ${S.bol}. ` +
          (f.length
            ? `Pasaporte: ${13 - f.length} de 13. Prueba ${f
                .slice(0, 3)
                .map((k) => FAT[k])
                .join(', ')}.`
            : S.album.neon
              ? 'La feria es tuya. El Gran Neón también.'
              : 'Pasaporte lleno. De noche, desde el muelle, busca al Gran Neón.')
        );
      };
    function sello(k) {
      if (S.fpas[k]) return;
      S.fpas[k] = 1;
      if (nSel() > 12) {
        S.coins += 1500;
        fer.fue = 30;
        setTimeout(
          () =>
            area === 'feria' &&
            say(
              'Don Tino',
              '¡Pasaporte lleno! ¡Los trece sellos! 1500 monedas y los fuegos artificiales son para ti.',
              10,
            ),
          1800,
        );
      }
      goal();
      save();
    }
    const ferSh = Array.from({ length: 7 }, (_, i) => {
      const m = new T.Mesh(
        shGeo,
        new T.MeshBasicMaterial({
          color: 0x063f4c,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      m.renderOrder = 3;
      m.userData = { a: i, v: 0.7, s: 0.8, w: 0, cu: (i % 2 ? 1 : -1) * (8 + i), cv: 104 + i * 2 };
      m.position.set(m.userData.cu, 0.03, FZ + m.userData.cv);
      m.visible = false;
      scene.add(m);
      noRefl.push(m);
      return m;
    });
    {
      const N = phone ? 120 : 170,
        M = phone ? 50 : 76,
        p = [],
        c = [],
        uv = [],
        ix = [];
      for (let i = 0; i <= M; i++)
        for (let j = 0; j <= N; j++) {
          const R = (i / M) * 118,
            a = (j / N) * TAU,
            u = Math.cos(a) * R,
            v = Math.sin(a) * R,
            h = ferH(u, FZ + v),
            n = noise(u * 0.13 + 3, v * 0.13 + 5);
          let k = h < 1.1 + n * 0.5 ? '#f3dba6' : n > 0.55 ? '#6cb04e' : '#7fc05b';
          const av = Math.abs(u) < 8 + n * 1.6 && v > -34 && v < 76,
            pl = Math.hypot(u, v + 20) < 17 + n * 3,
            la = Math.abs(v + 4) < 5 + n * 2 && u > -46 && u < 30,
            gr = Math.abs(v + 50) < 4 + n * 2 && u > -24 && u < 18,
            le = u < 0 && u > -34 && Math.abs(v - 26) < 3 + n;
          if (h > 1.4 && (av || pl || la || gr || le)) k = n > 0.5 ? '#d9b98a' : '#cfac79';
          if (h < -0.6) k = '#d9cf9c';
          const q = C(k);
          p.push(u, h, v);
          c.push(q.r, q.g, q.b);
          uv.push(u * 0.08, v * 0.08);
        }
      for (let i = 0; i < M; i++)
        for (let j = 0; j < N; j++) {
          const k = i * (N + 1) + j;
          ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const m = new T.Mesh(g, tierraMat(0));
      m.receiveShadow = true;
      ferG.add(m);
    }
    const letrero = (tx, w, h, fo, co) => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = Math.round((512 * h) / w);
      const q = cv.getContext('2d');
      q.fillStyle = fo;
      q.fillRect(0, 0, 512, cv.height);
      q.strokeStyle = co;
      q.lineWidth = 9;
      q.strokeRect(9, 9, 494, cv.height - 18);
      q.fillStyle = co;
      q.textAlign = 'center';
      q.textBaseline = 'middle';
      let z = cv.height * 0.62;
      do {
        q.font = `900 ${z}px Georgia, serif`;
        z -= 2;
      } while (q.measureText(tx).width > 450);
      q.fillText(tx, 256, cv.height * 0.54);
      const t = new T.CanvasTexture(cv);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = filtering;
      return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
    };
    // vía de la montaña rusa
    const VIA = [
        [30, 3.2, 10],
        [30, 3.2, -6],
        [30, 3.6, -18],
        [31, 9, -32],
        [36, 18, -46],
        [46, 24.5, -55],
        [57, 18, -54],
        [64, 6.5, -42],
        [66, 4.2, -30],
        [66, 13, -16],
        [66, 15.5, -6],
        [66, 6.5, 6],
        [64, 4.4, 18],
        [58, 11, 30],
        [48, 14, 37],
        [38.5, 9.5, 36],
        [37.5, 6, 27],
        [46, 6.4, 18],
        [54, 8.4, 9],
        [54.5, 11.5, -3],
        [50, 8.4, -14],
        [43, 5.4, -17],
        [39, 5, -8],
        [38.5, 4.6, 4],
        [36.5, 3.8, 14],
        [33, 3.3, 18.5],
      ].map((q) => V(...q)),
      viaC = new T.CatmullRomCurve3(VIA, true, 'centripetal'),
      VN0 = 560,
      viaP = viaC.getSpacedPoints(VN0),
      viaL = viaC.getLength();
    let viaTop = 0;
    viaP.forEach((p, i) => {
      if (p.y > viaP[viaTop].y) viaTop = i;
    });
    const viaAt = (s, o) => {
        const k = ((((s / viaL) % 1) + 1) % 1) * VN0,
          i = Math.floor(k),
          f = k - i,
          a = viaP[i],
          b = viaP[(i + 1) % VN0];
        return o.copy(a).lerp(b, f);
      },
      vT = V(),
      vS = V(),
      vU = V(),
      v1 = V(),
      v2 = V(),
      viaM = (s, o) => {
        viaAt(s, o.position);
        viaAt(s + 0.9, v1);
        viaAt(s - 0.9, v2);
        vT.copy(v1).sub(v2).normalize();
        viaAt(s + 5, v1);
        viaAt(s - 5, v2);
        const h1 = Math.atan2(v1.x - o.position.x, v1.z - o.position.z),
          h0 = Math.atan2(o.position.x - v2.x, o.position.z - v2.z),
          bk = clamp(adiff(h1, h0) * 0.9, -0.62, 0.62);
        vS.crossVectors(UP, vT).normalize();
        vU.crossVectors(vT, vS);
        vS.multiplyScalar(Math.cos(bk)).addScaledVector(vU, -Math.sin(bk));
        vU.crossVectors(vT, vS);
        o.quaternion.setFromRotationMatrix(M4.makeBasis(vS, vU, vT));
        return o;
      };
    const vias = (s) => {
        const S0 = 30 / viaL,
          k = ((((s / viaL) % 1) + 1) % 1) * VN0;
        viaAt(s, v1);
        if (k < viaTop) return 6.2;
        const q = (k - viaTop) / (VN0 - viaTop);
        return Math.max(
          3.4,
          Math.sqrt(16 + 2 * 7.6 * Math.max(0, 24.7 - v1.y)) * (1 - 0.24 * q) * (q > 0.95 ? 0.4 : 1),
        );
      },
      vago = [];
    const rueG = new T.Group(),
      cabs = [],
      carG = new T.Group(),
      caba = [],
      pueG = {};
    {
      MT = 1;
      const W = [],
        br = '#8a5a3a',
        b2 = '#a5703f',
        ro = '#e2473a',
        bl = '#fff6ee',
        am = '#ffd166',
        az = '#2f86c9',
        os = '#5f3f2c',
        solF = (u, v, q) => solids.push({ x: u, z: FZ + v, r: q }),
        Y = G0;
      // muelle
      for (let i = 0; i < 24; i++) W.push(P(box(4, 0.14, 0.97), i % 2 ? b2 : '#b98350', 0, 2.13, 79.6 + i));
      for (let i = 0; i < 6; i++) W.push(P(box(10, 0.14, 0.97), i % 2 ? b2 : '#b98350', 0, 2.13, 102.6 + i));
      for (let i = 0; i < 6; i++)
        for (const q of [-1, 1]) W.push(P(cyl(0.17, 0.2, 7, 8), os, q * 1.9, -0.6, 81 + i * 4.4));
      for (const u of [-4.8, 0, 4.8]) W.push(P(cyl(0.17, 0.2, 7, 8), os, u, -0.6, 107.8));
      // arco de entrada
      for (const q of [-1, 1]) {
        W.push(
          P(box(1.1, 6.4, 1.1), bl, q * 7.2, Y + 3.2, 72),
          P(box(1.3, 0.4, 1.3), ro, q * 7.2, Y + 0.2, 72),
          P(box(1.3, 0.4, 1.3), ro, q * 7.2, Y + 6.4, 72),
          P(cone(0.8, 1.5, 4), az, q * 7.2, Y + 7.4, 72, 0, 0.785),
        );
        for (let i = 0; i < 5; i++) W.push(P(box(1.14, 0.5, 1.14), i % 2 ? bl : ro, q * 7.2, Y + 0.9 + i * 1.1, 72));
        solF(q * 7.2, 72, 0.75);
        for (let i = 0; i < 7; i++) for (const s of [-1, 1]) foco(q * 7.2 + s * 0.6, Y + 0.6 + i * 0.9, 72.6);
      }
      W.push(P(box(14, 1.9, 0.5), ro, 0, Y + 6.6, 72));
      for (const s of [1, -1]) {
        const l = letrero('GRAN FERIA', 9.6, 1.6, '#c23a30', '#fff1b8');
        l.position.set(0, Y + 6.6, 72 + s * 0.27);
        l.rotation.y = s > 0 ? 0 : Math.PI;
        ferG.add(l);
      }
      for (let i = 0; i < 24; i++) for (const y of [5.55, 7.65]) foco(-6.6 + i * 0.574, Y + y, 72.34);
      // guirnaldas sobre la avenida
      for (let j = 0; j < 7; j++) {
        const v = 64 - j * 11;
        for (const q of [-1, 1]) {
          W.push(
            P(cyl(0.09, 0.12, 5.4, 8), j % 2 ? ro : bl, q * 7.6, Y + 2.7, v),
            P(ball(0.2, 8), am, q * 7.6, Y + 5.5, v),
          );
          solF(q * 7.6, v, 0.16);
        }
        for (let i = 1; i < 18; i++) {
          const k = (i / 18) * 2 - 1;
          foco(k * 7.6, Y + 5.3 - (1 - k * k) * 1.1, v);
          if (j < 6 && i % 2) {
            foco(-7.6, Y + 5.3 - (1 - k * k) * 0.9, v - (k + 1) * 5.5);
            foco(7.6, Y + 5.3 - (1 - k * k) * 0.9, v - (k + 1) * 5.5);
          }
        }
      }
      // puestos
      const CO = {
        patos: ['#2f86c9', 'PATITOS'],
        latas: ['#e2473a', 'TUMBA LATAS'],
        globos: ['#8a62d6', 'GLOBOS'],
        topos: ['#3f9560', 'TOPOS'],
        basquet: ['#ff8a2b', 'BÁSQUET'],
        agua: ['#1f8fa0', 'PISTOLA DE AGUA'],
        premios: ['#d64f8a', 'PREMIOS'],
        comida: ['#e8a13a', 'ANTOJITOS'],
        ruleta: ['#e2473a', 'RULETA'],
        mazo: ['#2f86c9', 'EL MAZO'],
      };
      for (const k in FPU) {
        const q = FPU[k],
          g = (pueG[k] = new T.Group());
        g.position.set(q.u, Y, q.v);
        g.rotation.y = q.a;
        ferG.add(g);
        q.g = g;
        if (k === 'mazo' || k === 'ruleta') continue;
        const H = [],
          TE = [],
          c = CO[k][0];
        H.push(
          P(box(6.6, 3.5, 0.16), k === 'agua' ? '#cfe9ee' : '#f7e6c4', 0, 1.75, -3.75),
          P(box(6.6, 1, 0.5), c, 0, 0.5, 1.1),
          P(box(6.8, 0.1, 0.75), bl, 0, 1.03, 1.1),
        );
        for (const s of [-1, 1])
          H.push(P(box(0.16, 3.5, 4.9), bl, s * 3.3, 1.75, -1.3), P(cyl(0.08, 0.08, 3.6, 8), am, s * 3.3, 1.8, 1.35));
        for (let i = 0; i < 11; i++)
          TE.push(
            P(box(0.62, 0.1, 5.7), i % 2 ? bl : c, -3.1 + i * 0.62, 3.72, -1.1, 0.09),
            P(cone(0.32, 0.5, 3), i % 2 ? bl : c, -3.1 + i * 0.62, 3.22, 1.76, Math.PI, 0, 0, 1, 1, 0.25),
          );
        for (let i = 0; i < 5; i++) H.push(P(box(0.6, 0.9, 0.06), i % 2 ? bl : '#ffe9a8', -2.6 + i * 1.3, 0.5, 1.37));
        TE.push(P(box(5, 1.15, 0.24), c, 0, 4.35, 1.5));
        const te = mk(TE, OUT2);
        g.add(mk(H, OUT2), te);
        q.te = te;
        const l = letrero(CO[k][1], 4.7, 0.9, c, '#fffbe6');
        l.position.set(0, 4.35, 1.64);
        te.add(l);
        const cs = Math.cos(q.a),
          sn = Math.sin(q.a);
        for (let i = 0; i < 13; i++)
          for (const y of [3.72, 4.98]) {
            const x = -2.5 + i * 0.417,
              z = 1.66;
            foco(q.u + x * cs + z * sn, Y + y, q.v - x * sn + z * cs);
          }
        if (k !== 'comida') {
          const L = ['oso', 'pato', 'pulpon', 'cerdo', 'uni'],
            Q = [];
          if (k === 'premios') {
            L.forEach((o, i) => Q.push(...at(peluP(o), -2.5 + i * 1.25, 1.2, -2.5, 0, 1)));
            for (let i = 0; i < 9; i++) Q.push(...at(peluP(L[(i * 2) % 5]), -2.8 + i * 0.7, 2.55, -3.2, 0, 0.5));
            Q.push(P(box(6.4, 0.12, 1.2), b2, 0, 1.14, -2.6), P(box(6.4, 0.1, 0.8), b2, 0, 2.5, -3.2));
          } else if (k === 'agua' || k === 'basquet')
            for (const s of [-1, 1]) Q.push(...at(peluP(k === 'agua' ? 'cerdo' : 'oso'), s * 2.75, 0.05, -3, 0, 0.9));
          else
            for (let i = 0; i < 6; i++)
              Q.push(...at(peluP(L[(i + k.length) % 5]), -2.75 + i * 1.1, 2.95 + (i % 2) * 0.05, -3.2, 0, 0.42));
          MT = 0;
          g.add(mk(Q, OUT));
          MT = 1;
        } else {
          const Q = [P(box(6.2, 0.12, 1), b2, 0, 1.6, -2.9)];
          for (let i = 0; i < 5; i++)
            Q.push(
              P(cyl(0.03, 0.03, 0.6, 6), bl, -2.4 + i * 0.55, 1.3, 0.95),
              P(ball(0.24, 10), i % 2 ? '#ff9ecb' : '#9fd9ff', -2.4 + i * 0.55, 1.75, 0.95, 0, 0, 0, 1, 1.2, 1),
            );
          for (let i = 0; i < 4; i++)
            Q.push(
              P(cyl(0.025, 0.025, 0.4, 6), bl, 0.9 + i * 0.45, 1.2, 0.95),
              P(new T.CapsuleGeometry(0.09, 0.3, 4, 10), '#c98134', 0.9 + i * 0.45, 1.5, 0.95),
            );
          for (let i = 0; i < 6; i++)
            Q.push(
              P(cyl(0.16, 0.12, 0.4, 10), i % 2 ? ro : bl, -2.4 + i * 0.95, 1.86, -2.9),
              P(ball(0.17, 8), '#fff1b8', -2.4 + i * 0.95, 2.1, -2.9),
            );
          MT = 0;
          g.add(mk(Q, OUT));
          MT = 1;
        }
      }
      // carrusel
      {
        const v = -24;
        W.push(P(cyl(8, 8.2, 0.5, 40), '#d64f8a', 0, Y + 0.2, v), P(cyl(8.05, 8.05, 0.12, 40), am, 0, Y + 0.5, v));
        const R = [];
        R.push(P(cyl(1.5, 1.5, 5, 16), bl, 0, 2.9, 0), P(cyl(1.55, 1.55, 0.3, 16), am, 0, 1, 0));
        for (let i = 0; i < 16; i++)
          R.push(
            P(
              new T.CylinderGeometry(0.25, 8.3, 2.4, 3, 1, false, (i * TAU) / 16, TAU / 16),
              i % 2 ? bl : ro,
              0,
              6.7,
              0,
            ),
          );
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU;
          R.push(P(box(2.16, 0.8, 0.1), i % 2 ? am : '#d64f8a', Math.sin(a) * 8.15, 5.2, Math.cos(a) * 8.15, 0, a));
        }
        R.push(P(ball(0.5, 12), am, 0, 8.1, 0));
        carG.add(mk(R, OUT2));
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU,
            g = new T.Group(),
            c = ['#ffffff', '#ffcf8a', '#c98a5e', '#9fd9ff', '#ff9ecb'][i % 5],
            H = [
              P(ball(0.42, 14), c, 0, 1.05, 0, 0, 0, 0, 0.72, 0.8, 1.5),
              P(cyl(0.16, 0.25, 0.75, 10), c, 0, 1.5, 0.58, 0.5),
              P(ball(0.22, 12), c, 0, 1.86, 0.84, 0.4, 0, 0, 0.8, 0.85, 1.5),
              P(box(0.5, 0.1, 0.62), ro, 0, 1.4, -0.02),
              P(cone(0.18, 0.7, 7), am, 0, 1.05, -0.85, -2.4),
              P(cyl(0.05, 0.05, 4.2, 8), am, 0, 2.1, 0),
            ];
          for (const s of [-1, 1])
            for (const z of [-0.42, 0.42])
              H.push(P(cyl(0.08, 0.07, 0.62, 7), c, s * 0.19, 0.55, z, z > 0 ? -0.6 : 0.5));
          for (let j = 0; j < 4; j++) H.push(P(ball(0.12, 7), am, 0, 2.02 - j * 0.17, 0.68 - j * 0.11));
          MT = 0;
          g.add(mk(H, OUT));
          MT = 1;
          g.position.set(Math.sin(a) * 6.1, 0.5, Math.cos(a) * 6.1);
          g.rotation.y = a + Math.PI / 2;
          carG.add(g);
          caba.push(g);
        }
        carG.position.set(0, Y, v);
        ferG.add(carG);
        const fl = [[], []];
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * TAU;
          fl[i % 2].push(
            P(ball(0.13, 6), '#fff', Math.sin(a) * 8.24, 4.75, Math.cos(a) * 8.24),
            P(ball(0.13, 6), '#fff', Math.sin(a) * 8.24, 5.65, Math.cos(a) * 8.24),
          );
        }
        carG.add(new T.Mesh(merge(fl[0]), bA), new T.Mesh(merge(fl[1]), bB));
      }
      // rueda
      {
        const cu = -44,
          cv = -18,
          R = 16,
          hy = 19;
        for (const s of [-1, 1])
          for (const e of [-1, 1])
            W.push(
              ...at([P(box(0.5, 20.4, 0.5), bl, 0, 0, 0, 0, 0, e * 0.3)], cu + e * 3, Y + hy / 2 - 0.6, cv + s * 2.1),
            );
        W.push(
          P(cyl(0.55, 0.55, 5, 14), am, cu, Y + hy - 1.1 + 0.1, cv, Math.PI / 2),
          P(box(9.4, 0.5, 6), '#8a62d6', cu, Y + 0.25, cv),
        );
        const Q = [];
        for (const s of [-1, 1]) {
          Q.push(
            P(new T.TorusGeometry(R, 0.16, 6, 72), ro, 0, 0, s * 1.2),
            P(new T.TorusGeometry(R * 0.62, 0.1, 6, 56), am, 0, 0, s * 1.2),
          );
          for (let i = 0; i < 12; i++)
            Q.push(
              P(
                cyl(0.08, 0.08, R, 6),
                i % 2 ? bl : am,
                (Math.cos((i * TAU) / 12) * R) / 2,
                (Math.sin((i * TAU) / 12) * R) / 2,
                s * 1.2,
                0,
                0,
                (i * TAU) / 12 - Math.PI / 2,
              ),
            );
        }
        for (let i = 0; i < 12; i++)
          Q.push(
            P(cyl(0.07, 0.07, 2.6, 6), bl, Math.cos((i * TAU) / 12) * R, Math.sin((i * TAU) / 12) * R, 0, Math.PI / 2),
          );
        rueG.add(mk(Q, OUT2));
        const f = [[], []];
        for (let i = 0; i < 72; i++) {
          const a = (i / 72) * TAU;
          for (const s of [-1, 1])
            f[i % 2].push(P(ball(0.16, 6), '#fff', Math.cos(a) * (R + 0.12), Math.sin(a) * (R + 0.12), s * 1.36));
        }
        for (let i = 0; i < 12; i++)
          for (let j = 2; j < 9; j++)
            f[(i + j) % 2].push(
              P(ball(0.13, 6), '#fff', Math.cos((i * TAU) / 12) * j * 1.8, Math.sin((i * TAU) / 12) * j * 1.8, 1.36),
            );
        rueG.add(new T.Mesh(merge(f[0]), bA), new T.Mesh(merge(f[1]), bB));
        rueG.position.set(cu, Y + hy - 1, cv);
        ferG.add(rueG);
        for (let i = 0; i < 12; i++) {
          const c = [ro, az, am, '#3f9560', '#8a62d6', '#ff8a2b'][i % 6],
            g = mk(
              [
                P(cyl(1.05, 0.8, 0.95, 14, 1), c, 0, -1.75, 0),
                P(cyl(1.1, 1.1, 0.1, 14), bl, 0, -1.3, 0),
                P(cone(1.25, 0.7, 14), c, 0, 0.15, 0),
                ...[0, 1, 2, 3].map((j) =>
                  P(
                    cyl(0.04, 0.04, 1.5, 5),
                    bl,
                    Math.cos(j * 1.57 + 0.78) * 0.95,
                    -0.6,
                    Math.sin(j * 1.57 + 0.78) * 0.95,
                  ),
                ),
              ],
              OUT2,
            );
          ferG.add(g);
          cabs.push(g);
        }
      }
      // montaña rusa
      {
        const f1 = new T.Object3D(),
          N = 230,
          tr = [],
          rl = [[], [], []];
        for (let i = 0; i < N; i++) {
          viaM((i / N) * viaL, f1);
          f1.updateMatrix();
          tr.push(f1.matrix.clone());
        }
        const ti = new T.InstancedMesh(merge([P(box(1.9, 0.12, 0.24), b2, 0, -0.16, 0)]), toon2, N);
        tr.forEach((m, i) => ti.setMatrixAt(i, m));
        ti.castShadow = true;
        ti.frustumCulled = false;
        ferG.add(ti);
        for (let i = 0; i <= 360; i++) {
          viaM((i / 360) * viaL, f1);
          f1.updateMatrix();
          [
            [-0.62, 0],
            [0.62, 0],
          ].forEach((q, j) => rl[j].push(V(q[0], q[1], 0).applyMatrix4(f1.matrix)));
        }
        for (let j = 0; j < 2; j++) {
          const m = new T.Mesh(
            new T.TubeGeometry(new T.CatmullRomCurve3(rl[j]), 700, 0.075, 5),
            new T.MeshToonMaterial({ color: 0xe2473a, gradientMap: toon.gradientMap }),
          );
          m.castShadow = true;
          m.frustumCulled = false;
          ferG.add(m);
        }
        const K = Math.floor(viaL / 4.2);
        let ant = null;
        for (let i = 0; i < K; i++) {
          viaM((i / K) * viaL, f1);
          const p = f1.position,
            h = p.y - Y - 0.2;
          if (h < 1.4) {
            ant = null;
            continue;
          }
          const a = [-1, 1].map((q) =>
            V(q * 0.8, -0.2, 0).applyMatrix4(f1.matrixWorld.compose(p, f1.quaternion, V(1, 1, 1))),
          );
          a.forEach((q, j) => {
            W.push(P(box(0.2, q.y - Y + 0.2, 0.2), bl, q.x, (q.y + Y) / 2 - 0.1, q.z));
            solF(q.x, q.z, 0.16);
          });
          for (let y = Y + 2; y < p.y - 1.2; y += 2.6) {
            const l = a[0].distanceTo(a[1]);
            W.push(
              P(
                box(0.1, 0.1, l + 0.2),
                '#e8dcc4',
                (a[0].x + a[1].x) / 2,
                y,
                (a[0].z + a[1].z) / 2,
                0,
                Math.atan2(a[1].x - a[0].x, a[1].z - a[0].z),
              ),
            );
            if (ant && y < ant[0].y - 1) {
              const d = Math.hypot(a[0].x - ant[0].x, a[0].z - ant[0].z);
              W.push(
                P(
                  box(0.09, 0.09, Math.hypot(d, 2.4)),
                  '#e8dcc4',
                  (a[0].x + ant[0].x) / 2,
                  y,
                  (a[0].z + ant[0].z) / 2,
                  -Math.atan2(2.2, d),
                  Math.atan2(a[0].x - ant[0].x, a[0].z - ant[0].z),
                  0,
                ),
              );
            }
          }
          if (i % 2) foco(p.x + 1, p.y + 0.1, p.z);
          ant = a;
        }
        W.push(
          P(box(2.6, 1.1, 17), b2, 27.4, Y + 0.55, 2),
          P(box(5.4, 0.2, 18), ro, 28.6, Y + 5.2, 2),
          ...[-6, 2, 10].flatMap((v) => [P(cyl(0.12, 0.12, 5, 8), bl, 26.4, Y + 2.6, v)]),
        );
        const l = letrero('LA TERCA', 6.4, 1.5, '#22334f', '#ffd166');
        l.position.set(25.8, Y + 6.2, 2);
        l.rotation.y = -Math.PI / 2;
        ferG.add(l);
        for (let i = 0; i < 16; i++) foco(25.7, Y + 5.3, -5.6 + i);
        for (let i = 0; i < 3; i++) {
          const c = [ro, am, az][i],
            g = mk(
              [
                P(box(1.35, 0.55, 2), c, 0, 0.35, 0),
                P(box(1.35, 0.7, 0.16), c, 0, 0.75, -0.9),
                P(ball(0.66, 14), c, 0, 0.35, i ? 0 : 0.95, 0, 0, 0, 1, 0.55, i ? 0.2 : 0.8),
                P(box(1.05, 0.12, 0.6), '#3a2f3d', 0, 0.6, -0.35),
                P(cyl(0.05, 0.05, 1.1, 8), am, 0, 0.98, 0.35, 0, 0, Math.PI / 2),
                ...[-1, 1].flatMap((s) =>
                  [-0.6, 0.6].map((z) => P(cyl(0.18, 0.18, 0.12, 12), '#2b2f38', s * 0.66, 0.06, z, 0, 0, Math.PI / 2)),
                ),
              ],
              OUT,
            );
          ferG.add(g);
          vago.push(g);
        }
      }
      // granja y pista de cerditos
      {
        const u = -22,
          v = -64;
        W.push(
          P(box(11, 4.4, 8), ro, u, Y + 2.2, v),
          P(prism(12.4, 3.4, 9), '#5b4a55', u, Y + 4.3, v),
          P(prism(11, 2.9, 8.1), ro, u, Y + 4.35, v),
          P(box(3.4, 3.2, 0.2), bl, u, Y + 1.6, v + 4.02),
          P(box(3, 2.8, 0.24), '#b83a30', u, Y + 1.5, v + 4.05),
          P(box(0.2, 4, 0.26), bl, u, Y + 1.5, v + 4.08, 0, 0, 0.82),
          P(box(0.2, 4, 0.26), bl, u, Y + 1.5, v + 4.08, 0, 0, -0.82),
          P(cyl(0.7, 0.7, 0.2, 16), bl, u, Y + 5.7, v + 4.1, Math.PI / 2),
        );
        for (let i = 0; i < 16; i++) {
          const x = -36 + i * 1.7;
          if (i === 8) continue;
          W.push(
            P(box(0.14, 1.1, 0.14), bl, x, Y + 0.55, -50.5),
            P(box(1.7, 0.12, 0.08), bl, x + 0.85, Y + 0.85, -50.5),
            P(box(1.7, 0.12, 0.08), bl, x + 0.85, Y + 0.45, -50.5),
          );
          solF(x, -50.5, 0.5);
          solF(x + 0.85, -50.5, 0.5);
        }
        for (const [a, b, c] of [
          [-33, -54, 0],
          [-32, -57, 0.4],
          [-12.4, -54, 1],
          [-34, -61, 0.2],
        ]) {
          W.push(
            P(cyl(0.75, 0.75, 1.1, 14), '#e8c25a', a, Y + 0.72, b, Math.PI / 2, c),
            P(cyl(0.5, 0.5, 1.12, 14), '#d9ad42', a, Y + 0.72, b, Math.PI / 2, c),
          );
          solF(a, b, 0.8);
        }
        // vaca
        W.push(
          ...at(
            [
              P(ball(0.7, 14), bl, 0, 1.3, 0, 0, 0, 0, 0.85, 0.85, 1.5),
              P(ball(0.4, 10), '#4a3a33', 0.42, 1.5, 0.3, 0, 0, 0, 0.6, 0.7, 0.9),
              P(ball(0.35, 10), '#4a3a33', -0.4, 1.3, -0.5, 0, 0, 0, 0.6, 0.7, 0.9),
              P(ball(0.38, 12), bl, 0, 1.75, 1.2, 0, 0, 0, 0.85, 0.9, 1.15),
              P(ball(0.22, 10), '#ffb5c5', 0, 1.6, 1.56, 0, 0, 0, 1.1, 0.75, 0.7),
              P(ball(0.05, 6), '#2b2433', 0.2, 1.88, 1.5),
              P(ball(0.05, 6), '#2b2433', -0.2, 1.88, 1.5),
              ...[-1, 1].flatMap((s) => [
                P(cone(0.07, 0.22, 6), am, s * 0.2, 2.15, 1.15, 0, 0, -s * 0.5),
                ...[-0.6, 0.6].map((z) => P(cyl(0.13, 0.12, 0.9, 8), bl, s * 0.34, 0.45, z)),
              ]),
            ],
            -27,
            Y,
            -55,
            0.5,
          ),
        );
        solF(-27, -55, 1);
        W.push(P(box(27, 0.12, 6), '#d9b98a', 4, Y + 0.02, -57));
        for (let i = 0; i < 14; i++)
          for (const z of [-54, -60.2]) {
            W.push(P(box(0.12, 0.8, 0.12), bl, -9 + i * 2, Y + 0.4, z));
            if (i < 13) W.push(P(box(2, 0.1, 0.08), bl, -8 + i * 2, Y + 0.65, z));
          }
        for (let i = 1; i < 4; i++) W.push(P(box(25, 0.03, 0.08), bl, 4, Y + 0.1, -60 + i * 1.5));
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 2; j++)
            W.push(P(box(0.3, 0.03, 0.5), (i + j) % 2 ? '#2b2433' : bl, 14.5 + j * 0.3, Y + 0.1, -59.8 + i * 0.5));
        W.push(P(cyl(0.1, 0.1, 3.4, 8), bl, 14.8, Y + 1.7, -60.3), P(cyl(0.1, 0.1, 3.4, 8), bl, 14.8, Y + 1.7, -53.9));
        const l = letrero('CARRERA DE CERDITOS', 7, 1.3, '#ff7f9d', '#fffbe6');
        l.position.set(4, Y + 3.2, -60.7);
        ferG.add(l);
        W.push(P(cyl(0.1, 0.1, 3.6, 8), bl, 0.8, Y + 1.8, -60.8), P(cyl(0.1, 0.1, 3.6, 8), bl, 7.2, Y + 1.8, -60.8));
      }
      // arena de carros chocones
      {
        const u = -46,
          v = 26;
        W.push(P(box(22, 0.16, 15.6), '#3a4656', u, Y + 0.04, v), P(box(23.6, 0.4, 17.2), '#ffb347', u, Y + 5.6, v));
        for (let i = 0; i < 12; i++)
          W.push(P(box(1.97, 0.46, 17.3), i % 2 ? bl : '#8a62d6', u - 10.85 + i * 1.97, Y + 5.62, v));
        for (const s of [-1, 1]) {
          W.push(
            P(box(22.8, 0.75, 0.5), s > 0 ? am : am, u, Y + 0.4, v + s * 8),
            P(box(0.5, 0.75, 16), am, u + s * 11.2, Y + 0.4, v),
          );
          for (const e of [-1, 1]) W.push(P(cyl(0.22, 0.22, 5.4, 10), bl, u + s * 11.2, Y + 2.8, v + e * 8));
          for (let i = 0; i < 20; i++) foco(u - 10.6 + i * 1.12, Y + 5.3, v + s * 8.75);
          for (let i = 0; i < 14; i++) foco(u + s * 11.9, Y + 5.3, v - 7.6 + i * 1.17);
        }
        const l = letrero('CHOCONES', 6.4, 1.3, '#8a62d6', '#fff1b8');
        l.position.set(u + 12, Y + 6.6, v);
        l.rotation.y = Math.PI / 2;
        ferG.add(l);
        W.push(P(box(0.3, 1.4, 6.6), '#8a62d6', u + 11.8, Y + 6.6, v));
      }
      // mazo y ruleta
      {
        const g = pueG.mazo,
          H = [
            P(box(1.5, 0.3, 1.5), br, 0, 0.15, -1.2),
            P(box(0.95, 8.2, 0.3), bl, 0, 4.2, -1.5),
            P(box(0.5, 7.4, 0.1), ro, 0, 4.1, -1.32),
            P(cyl(0.45, 0.45, 0.24, 18), am, 0, 8.5, -1.3, Math.PI / 2),
            P(cyl(0.5, 0.56, 0.42, 16), '#2b2f38', 0, 0.42, -0.4),
            P(cyl(0.5, 0.5, 0.08, 16), ro, 0, 0.66, -0.4),
          ];
        for (let i = 0; i < 9; i++) H.push(P(box(0.72, 0.05, 0.06), am, 0, 1 + i * 0.8, -1.25));
        g.add(mk(H, OUT2));
        const l = letrero('EL MAZO', 2.8, 0.8, '#2f86c9', '#fffbe6');
        l.position.set(0, 9.4, -1.3);
        g.add(l);
        solF(7.5, -7.2, 1.1);
        solF(7.5, -6.3, 0.6);
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) foco(7.5 + s * 0.56, Y + 1 + i * 0.86, -7.3);
        const h = pueG.ruleta;
        h.add(
          mk(
            [
              P(box(0.3, 3.6, 0.3), br, -1.7, 1.8, -1.6),
              P(box(0.3, 3.6, 0.3), br, 1.7, 1.8, -1.6),
              P(box(3.9, 0.24, 1.2), br, 0, 0.12, -1.6),
              P(cone(0.18, 0.5, 4), am, 0, 4.55, -1.15, Math.PI),
            ],
            OUT2,
          ),
        );
        const l2 = letrero('RULETA', 3, 0.8, '#c23a30', '#fff1b8');
        l2.position.set(0, 5.3, -1.3);
        h.add(l2);
      }
      for (const [u, v] of [
        [-6.6, 58],
        [6.6, 58],
        [-6.4, 40],
        [6.4, 28],
        [-6.4, 16],
        [14, -14],
        [-16, -30],
        [12, -34],
        [-32, 8],
        [20, 30],
      ]) {
        W.push(
          P(box(1.5, 0.8, 0.9), '#e8c25a', u, Y + 0.4, v, 0, u),
          P(box(1.52, 0.82, 0.1), '#c98a3a', u, Y + 0.4, v, 0, u),
        );
        solF(u, v, 0.85);
      }
      for (const [u, v] of [
        [-20, 40],
        [20, 48],
        [-19, 16],
        [21, 16],
        [-30, 44],
        [16, 62],
        [-16, 62],
      ]) {
        W.push(
          P(cyl(0.9, 0.9, 0.1, 14), i2c(u), u, Y + 0.85, v),
          P(cyl(0.1, 0.2, 0.85, 8), os, u, Y + 0.42, v),
          P(cyl(0.05, 0.05, 2.6, 6), bl, u, Y + 1.9, v),
          P(cone(1.7, 0.8, 8), u < 0 ? ro : az, u, Y + 3.3, v),
        );
        for (let i = 0; i < 3; i++)
          W.push(P(cyl(0.28, 0.24, 0.5, 9), br, u + Math.cos(i * 2.1) * 1.4, Y + 0.25, v + Math.sin(i * 2.1) * 1.4));
        solF(u, v, 1);
      }
      ferG.add(mk(W, OUT2));
      MT = 0;
      // árboles
      let sd = 11;
      const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
        L = [];
      for (let i = 0; i < 2600 && L.length < (phone ? 46 : 74); i++) {
        const u = R() * 180 - 90,
          v = R() * 180 - 90,
          rr = Math.hypot(u, v),
          x = u,
          z = FZ + v;
        if (
          ferH(x, z) < 1.3 ||
          pisoF(x, z) !== null ||
          ferW(u, v) ||
          (Math.abs(u) < 11 && v > -46) ||
          (u > 22 && u < 72 && v > -62 && v < 44) ||
          rr < 30 ||
          Math.hypot(u + 44, v + 18) < 20 ||
          Math.hypot(u + 46, v - 26) < 17 ||
          (v < -46 && u > -40 && u < 20) ||
          L.some((q) => Math.hypot(q[0] - u, q[1] - v) < 5.5) ||
          FRE.some((q) => Math.hypot(q[0] - u, q[1] - v) < 9)
        )
          continue;
        L.push([u, v]);
        solids.push({ x, z, r: 0.35 });
      }
      const arb = new T.InstancedMesh(
        merge([
          P(cyl(0.22, 0.34, 2.4, 8), '#7a5230', 0, 1.2, 0),
          P(ball(1.5, 10), '#4f9a45', 0, 3.2, 0),
          P(ball(1.1, 10), '#5fae50', 0.9, 2.7, 0.3),
          P(ball(1.05, 10), '#458c3e', -0.8, 2.8, -0.3),
          P(ball(0.95, 10), '#6dbb5a', 0.1, 4.2, 0.2),
        ]),
        toon2,
        L.length,
      );
      L.forEach((q, i) =>
        arb.setMatrixAt(
          i,
          new T.Matrix4().compose(
            V(q[0], ferH(q[0], FZ + q[1]) - 0.1, q[1]),
            new T.Quaternion().setFromAxisAngle(UP, i),
            V(1, 1, 1).multiplyScalar(0.85 + R() * 0.5),
          ),
        ),
      );
      arb.castShadow = true;
      arb.frustumCulled = false;
      ferG.add(arb);
      [bA, bB].forEach((m, i) => {
        const I = new T.InstancedMesh(ball(0.105, 6), m, FOC[i].length);
        FOC[i].forEach((q, j) => I.setMatrixAt(j, new T.Matrix4().makeTranslation(...q)));
        I.frustumCulled = false;
        ferG.add(I);
      });
    }
    function i2c(u) {
      return u < 0 ? '#fff6ee' : '#ffe9a8';
    }
    // piezas de cada puesto
    const mira = new T.Group();
    mira.add(
      new T.Mesh(
        new T.TorusGeometry(0.2, 0.03, 8, 24),
        new T.MeshBasicMaterial({ color: 0xff3b30, depthTest: false, transparent: true }),
      ),
      new T.Mesh(ball(0.045, 8), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })),
    );
    mira.children.forEach((m) => (m.renderOrder = 9));
    mira.visible = false;
    const lat = [],
      glo = [],
      pat5 = [],
      top5 = [],
      cer = [],
      cho = [],
      pel = new T.Mesh(ball(0.13, 12), new T.MeshToonMaterial({ color: 0xfff6ee, gradientMap: toon.gradientMap })),
      darG = mk(
        [
          P(cone(0.03, 0.3, 6), '#8f9ba3', 0, 0, -0.2, -Math.PI / 2),
          P(cyl(0.03, 0.03, 0.24, 6), '#e2473a', 0, 0, 0.05, Math.PI / 2),
          P(box(0.14, 0.01, 0.12), '#ffd84d', 0, 0, 0.18),
        ],
        0,
      ),
      canaG = mk(
        [
          P(cyl(0.02, 0.03, 2.4, 6), '#a5703f', 0, 1.2, 0),
          P(new T.TorusGeometry(0.12, 0.025, 6, 14), '#ffd166', 0, 0, 0, Math.PI / 2),
        ],
        0,
      ),
      aroG = new T.Group(),
      balo = mk(
        [
          P(ball(0.24, 16), '#e8772e', 0, 0, 0),
          P(new T.TorusGeometry(0.241, 0.012, 5, 24), '#3a2a22', 0, 0, 0),
          P(new T.TorusGeometry(0.241, 0.012, 5, 24), '#3a2a22', 0, 0, 0, 0, Math.PI / 2),
        ],
        0,
      ),
      jet = new T.Mesh(
        new T.CylinderGeometry(0.05, 0.09, 1, 8),
        new T.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.8 }),
      ),
      blan = new T.Group(),
      dis = mk([P(cyl(0.24, 0.24, 0.16, 14), '#ffd166', 0, 0, 0, Math.PI / 2)], OUT),
      rulG = new T.Group(),
      marro = mk(
        [
          P(cyl(0.035, 0.035, 1.2, 8), '#a5703f', 0, -0.8, 0),
          P(cyl(0.2, 0.2, 0.5, 12), '#5f3f2c', 0, -1.4, 0, Math.PI / 2),
          P(cyl(0.21, 0.21, 0.08, 12), '#ffd166', 0, -1.4, 0.18, Math.PI / 2),
        ],
        OUT,
      ),
      mazT = mk(
        [
          P(cyl(0.03, 0.035, 0.8, 8), '#a5703f', 0, 0.1, 0.45, 1.2),
          P(cyl(0.16, 0.16, 0.36, 12), '#e2473a', 0, 0, 0, Math.PI / 2),
        ],
        OUT,
      );
    {
      const cg = merge([
        P(cyl(0.165, 0.165, 0.36, 14), '#dfe6ea', 0, 0, 0),
        P(cyl(0.168, 0.168, 0.22, 14), '#e2473a', 0, 0, 0),
        P(cyl(0.172, 0.172, 0.05, 14), '#fff6dc', 0, 0.03, 0),
      ]);
      for (const [x] of [[-1.75], [0], [1.75]])
        for (let f = 0; f < 3; f++)
          for (let i = 0; i < 3 - f; i++) {
            const m = new T.Mesh(cg, toon2);
            m.castShadow = true;
            m.userData = { h: V(x + (i - (2 - f) / 2) * 0.38, 1.47 + f * 0.37, -2.6), f, x0: x, v: V(), w: 0, on: 1 };
            m.position.copy(m.userData.h);
            pueG.latas.add(m);
            lat.push(m);
          }
      pueG.latas.add(
        mk(
          [
            P(box(5.8, 0.16, 0.8), '#a5703f', 0, 1.2, -2.6),
            P(box(0.2, 1.2, 0.5), '#8a5a3a', -2.4, 0.6, -2.6),
            P(box(0.2, 1.2, 0.5), '#8a5a3a', 2.4, 0.6, -2.6),
          ],
          OUT2,
        ),
        pel,
      );
      const gg = merge([
          P(ball(0.26, 12), '#ffffff', 0, 0, 0, 0, 0, 0, 1, 1.18, 1),
          P(cone(0.05, 0.09, 6), '#ffffff', 0, -0.33, 0),
        ]),
        GM = ['#e2473a', '#2f86c9', '#3f9560', '#8a62d6', '#ff8a2b', '#ffd23f'].map(
          (c) => new T.MeshToonMaterial({ color: c, gradientMap: toon.gradientMap }),
        );
      for (let f = 0; f < 4; f++)
        for (let i = 0; i < 7; i++) {
          const m = new T.Mesh(gg, GM[(i * 2 + f) % 5]);
          m.userData = { x: -2.4 + i * 0.8, y: 1.35 + f * 0.62, f, on: 1, c: (i * 2 + f) % 5 };
          pueG.globos.add(m);
          glo.push(m);
        }
      glo.GM = GM;
      pueG.globos.add(mk([P(box(6, 2.9, 0.1), '#c98a55', 0, 2.1, -2.85)], 0), darG);
      const du = merge([
          P(ball(0.24, 12), '#ffd23f', 0, 0.1, 0, 0, 0, 0, 1.35, 0.85, 1),
          P(ball(0.15, 10), '#ffd23f', 0.2, 0.36, 0),
          P(ball(0.06, 8), '#ff8a2b', 0.36, 0.34, 0, 0, 0, 0, 1.3, 0.6, 1),
          P(ball(0.025, 6), '#2b2433', 0.28, 0.42, 0.1),
          P(ball(0.025, 6), '#2b2433', 0.28, 0.42, -0.1),
          P(cone(0.09, 0.18, 6), '#ffd23f', -0.33, 0.2, 0, 0, 0, 0.9),
        ]),
        dg = merge([
          P(ball(0.24, 12), '#fff1b0', 0, 0.1, 0, 0, 0, 0, 1.35, 0.85, 1),
          P(ball(0.15, 10), '#ffb300', 0.2, 0.36, 0),
          P(ball(0.06, 8), '#e2473a', 0.36, 0.34, 0, 0, 0, 0, 1.3, 0.6, 1),
          P(cone(0.12, 0.16, 5), '#ffb300', 0.2, 0.55, 0),
        ]);
      for (let i = 0; i < 16; i++) {
        const m = new T.Mesh(i % 8 === 3 ? dg : du, toon2);
        m.userData = { l: i < 8 ? 0 : 1, x: (i % 8) * 0.92 - 3.2, on: 1, p: i % 8 === 3 ? 25 : [4, 6, 8][i % 3] };
        pueG.patos.add(m);
        pat5.push(m);
      }
      const ag = new T.Mesh(
        box(6.2, 0.1, 3.2),
        new T.MeshToonMaterial({ color: 0x3fb7d9, gradientMap: toon.gradientMap }),
      );
      ag.position.set(0, 1, -1.4);
      pueG.patos.add(
        ag,
        canaG,
        mk([P(box(6.3, 0.95, 0.12), '#fff6ee', 0, 0.55, 0.2), P(box(6.2, 0.16, 0.16), '#e2473a', 0, 1.08, -1.4)], 0),
      );
      const mg = () =>
        mk(
          [
            P(ball(0.3, 14), '#8a5f42', 0, 0, 0, 0, 0, 0, 1, 1.3, 1),
            P(ball(0.17, 10), '#d9b08a', 0, 0.12, 0.2),
            P(ball(0.06, 8), '#ff6f91', 0, 0.2, 0.36),
            P(ball(0.035, 6), '#2b2433', -0.11, 0.27, 0.25),
            P(ball(0.035, 6), '#2b2433', 0.11, 0.27, 0.25),
            P(box(0.09, 0.1, 0.04), '#ffffff', 0, 0.03, 0.36),
          ],
          OUT,
        );
      const TB = [P(box(5.4, 1, 3.1), '#4fa04a', 0, 0.5, -1.3), P(box(5.6, 0.14, 3.3), '#6cc05a', 0, 1, -1.3)];
      for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 1.65,
          z = i < 3 ? -2.1 : -0.55,
          m = mg();
        TB.push(
          P(cyl(0.45, 0.45, 0.04, 18), '#3a2a22', x, 1.08, z),
          P(new T.TorusGeometry(0.46, 0.07, 6, 20), '#8a5a3a', x, 1.09, z, Math.PI / 2),
        );
        m.userData = { x, z, t: 0, up: 0 };
        m.position.set(x, 0.4, z);
        pueG.topos.add(m);
        top5.push(m);
      }
      pueG.topos.add(mk(TB, OUT2), mazT);
      aroG.add(
        mk(
          [
            P(box(1.6, 1.1, 0.08), '#fff6ee', 0, 0.5, -0.4),
            P(box(0.6, 0.45, 0.1), '#e2473a', 0, 0.35, -0.38),
            P(box(0.48, 0.33, 0.12), '#fff6ee', 0, 0.35, -0.38),
            P(new T.TorusGeometry(0.36, 0.035, 8, 24), '#ff5a2b', 0, 0, 0.05, Math.PI / 2),
            ...Array.from({ length: 10 }, (_, i) =>
              P(
                cyl(0.01, 0.01, 0.5, 3),
                '#ffffff',
                Math.cos(i * 0.628) * 0.29,
                -0.25,
                0.05 + Math.sin(i * 0.628) * 0.29,
              ),
            ),
          ],
          OUT,
        ),
      );
      pueG.basquet.add(aroG, balo);
      blan.add(
        mk(
          [
            P(cyl(0.36, 0.36, 0.08, 20), '#fff6ee', 0, 0, 0, Math.PI / 2),
            P(cyl(0.25, 0.25, 0.1, 20), '#e2473a', 0, 0, 0, Math.PI / 2),
            P(cyl(0.12, 0.12, 0.12, 16), '#ffd166', 0, 0, 0, Math.PI / 2),
          ],
          OUT,
        ),
      );
      pueG.agua.add(
        blan,
        jet,
        mk(
          [
            P(cyl(0.06, 0.1, 0.6, 8), '#e2473a', 0, 1.3, 0.9, 1.3),
            ...[0, 1, 2, 3].map((i) => P(box(5.6, 0.05, 0.08), '#a5703f', 0, 2.36 + i * 0.32, -3.3)),
          ],
          OUT,
        ),
      );
      const CP = ['#ff9fb5', '#8fc7ff', '#ffd97a', '#b79af0'];
      for (let i = 0; i < 4; i++) {
        const c = CP[i],
          pc = (k) =>
            peluP('cerdo').map((q) => ({
              ...q,
              c:
                q.c.getHexString() === C('#ff9fb5').getHexString() || q.c.getHexString() === C('#ff8faa').getHexString()
                  ? C(c)
                  : q.c,
            }));
        const m = mk(pc(), OUT);
        ferG.add(m);
        cer.push({ m, x: 0, s: 0, c });
        const q = mk(pc(), 0);
        q.scale.setScalar(0.34);
        q.rotation.y = Math.PI / 2;
        pueG.agua.add(q);
        cer[i].a = q;
      }
      for (let i = 0; i < 6; i++) {
        const c = ['#e2473a', '#2f86c9', '#3f9560', '#8a62d6', '#ff8a2b', '#ff6fae'][i],
          g = mk(
            [
              P(cyl(1, 1.08, 0.42, 20), '#2b2f38', 0, 0.3, 0, 0, 0, 0, 0.86, 1, 1.12),
              P(ball(0.92, 18), c, 0, 0.5, 0.1, 0, 0, 0, 0.86, 0.55, 1.1),
              P(box(0.95, 0.5, 0.7), '#3a2f3d', 0, 0.72, -0.3),
              P(box(1, 0.75, 0.16), c, 0, 0.9, -0.78),
              P(new T.TorusGeometry(0.2, 0.035, 6, 16), '#2b2f38', 0, 1.02, 0.22, -0.7),
              P(cyl(0.03, 0.03, 3.9, 6), '#8f9ba3', 0, 2.9, -0.88),
              P(ball(0.1, 8), '#fff1b8', 0.4, 0.62, 1),
              P(ball(0.1, 8), '#fff1b8', -0.4, 0.62, 1),
            ],
            OUT,
          );
        ferG.add(g);
        if (i)
          g.add(
            mk(
              at(
                [
                  P(ball(0.3, 12), ['#b9804e', '#ffd23f', '#9a7be0', '#ff9fb5', '#ffffff'][i - 1], 0, 1.35, -0.3),
                  P(ball(0.32, 12), '#fff6ee', 0, 0.95, -0.32, 0, 0, 0, 1, 0.9, 0.8),
                  P(ball(0.04, 6), '#2b2433', -0.1, 1.4, -0.03),
                  P(ball(0.04, 6), '#2b2433', 0.1, 1.4, -0.03),
                  P(ball(0.1, 8), ['#b9804e', '#ffd23f', '#9a7be0', '#ff9fb5', '#ffffff'][i - 1], -0.2, 1.62, -0.3),
                  P(ball(0.1, 8), ['#b9804e', '#ffd23f', '#9a7be0', '#ff9fb5', '#ffffff'][i - 1], 0.2, 1.62, -0.3),
                ],
                0,
                0,
                0,
              ),
              OUT,
            ),
          );
        cho.push({ g, x: 0, z: 0, a: 0, vx: 0, vz: 0, c: 0, ob: 0 });
      }
      pueG.mazo.add(dis);
      dis.position.set(0, 1, -1.1);
      aR.add(marro);
      marro.visible = false;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 512;
      const q = cv.getContext('2d');
      fer.pr = [5, 0, 12, 3, 25, 0, 8, 3, 15, 0, 60, 5];
      fer.pr.forEach((n, i) => {
        const a = (i * TAU) / 12;
        q.beginPath();
        q.moveTo(256, 256);
        q.arc(256, 256, 250, a, a + TAU / 12);
        q.fillStyle = n === 60 ? '#ffd166' : ['#e2473a', '#fff6ee', '#2f86c9'][i % 3];
        q.fill();
        q.save();
        q.translate(256, 256);
        q.rotate(a + TAU / 24);
        q.fillStyle = n !== 60 && i % 3 !== 1 ? '#fff' : '#2b2433';
        q.font = '900 58px Georgia, serif';
        q.textAlign = 'center';
        q.textBaseline = 'middle';
        q.fillText(n || '—', 185, 4);
        q.restore();
      });
      const tx = new T.CanvasTexture(cv);
      tx.colorSpace = T.SRGBColorSpace;
      rulG.add(
        new T.Mesh(new T.CircleGeometry(1.55, 48), new T.MeshBasicMaterial({ map: tx })),
        mk([P(new T.TorusGeometry(1.58, 0.1, 8, 40), '#ffd166', 0, 0, 0), P(ball(0.2, 12), '#ffd166', 0, 0, 0.05)], 0),
      );
      rulG.position.set(0, 2.75, -1.2);
      pueG.ruleta.add(rulG);
    }
    for (const m of [pel, darG, balo, jet, canaG, mazT]) m.visible = false;
    scene.add(mira);
    noRefl.push(mira);
    /* Motor de los puestos */
    const enP = (k, x, y, z, o = V()) => {
      const q = FPU[k],
        c = Math.cos(q.a),
        n = Math.sin(q.a);
      return o.set(q.u + x * c + z * n, G0 + y, FZ + q.v - x * n + z * c);
    };
    const PUE = {
      patos: {
        n: 'Pesca patitos',
        s: 35,
        pl: ['h', 1.15, -2.9, 2.9, -2.9, -0.1],
        b: '¡Pescar!',
        i: 'Baja el aro justo sobre un patito. El dorado vale 25',
      },
      latas: {
        n: 'Tumba latas',
        s: 60,
        pl: ['v', -2.6, -2.6, 2.6, 1.2, 3],
        b: 'Lanzar',
        i: 'Ocho pelotas. Pega abajo y se cae la torre',
      },
      globos: {
        n: 'Globos',
        s: 45,
        pl: ['v', -2.7, -2.8, 2.8, 1, 3.4],
        b: 'Lanzar dardo',
        i: 'Diez dardos. Los amarillos valen más',
      },
      topos: {
        n: 'Topos',
        s: 30,
        pl: ['h', 1.15, -2.2, 2.2, -2.5, 0],
        b: '¡Pum!',
        i: 'Dale a los topos antes de que se escondan',
      },
      basquet: {
        n: 'Básquet',
        s: 45,
        pl: ['v', -2.4, -2.3, 2.3, 2.8, 2.8],
        b: 'Mantén y suelta',
        i: 'Apunta al aro y suelta con la barra en verde',
      },
      agua: {
        n: 'Pistola de agua',
        s: 40,
        pl: ['v', -2.6, -2.6, 2.6, 1.1, 2.3],
        b: 'Mantén para disparar',
        i: 'Moja el blanco para que corra tu cerdito rosado',
      },
    };
    const cobra = (n) => {
      if (S.coins >= n) S.coins -= n;
      goal();
    };
    function juega5(k) {
      if (fer.g || busy) return;
      $('say').hidden = true;
      sayT = 0;
      const D = PUE[k];
      fade(() => {
        cobra(5);
        const g = (fer.g = {
          k,
          t: D.s,
          ini: 1.6,
          pt: 0,
          pl: D.pl,
          x: 0,
          y: D.pl[0] === 'h' ? -1.4 : (D.pl[4] + D.pl[5]) / 2,
          re: 0,
          n: { latas: 8, globos: 10, basquet: 99 }[k] || 0,
          gol: 0,
        });
        if (k === 'latas')
          lat.forEach((m) => {
            const u = m.userData;
            u.on = 1;
            u.w = 0;
            m.visible = true;
            m.position.copy(u.h);
            m.rotation.set(0, 0, 0);
          });
        if (k === 'globos')
          glo.forEach((m, i) => {
            m.userData.on = 1;
            m.visible = true;
            m.material = glo.GM[m.userData.c];
            m.userData.o = 0;
          });
        if (k === 'globos')
          for (let i = 0; i < 4; i++) {
            const m = glo[Math.floor(Math.random() * 28)];
            m.material = glo.GM[5];
            m.userData.o = 1;
          }
        if (k === 'patos')
          pat5.forEach((m) => {
            m.userData.on = 1;
            m.visible = true;
          });
        if (k === 'topos') top5.forEach((m) => (m.userData.up = 0));
        if (k === 'agua') g.car = [0, 0, 0, 0];
        if (k === 'basquet') g.ho = -1;
        const p = enP(k, 0, 0, 2.4);
        pl.x = p.x;
        pl.z = p.z;
        pl.v = 0;
        toast(D.i, 3.2);
      });
    }
    function ferPunta(e) {
      const g = fer.g,
        D = g.pl,
        q = FPU[g.k];
      const rc = new T.Raycaster();
      rc.setFromCamera(new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam);
      const o = q.g.worldToLocal(rc.ray.origin.clone()),
        d = q.g.worldToLocal(rc.ray.origin.clone().add(rc.ray.direction)).sub(o),
        k = D[0] === 'h' ? (D[1] - o.y) / d.y : (D[1] - o.z) / d.z;
      if (!(k > 0)) return;
      g.x = clamp(o.x + d.x * k, D[2], D[3]);
      g.y = clamp(D[0] === 'h' ? o.z + d.z * k : o.y + d.y * k, D[4], D[5]);
    }
    function tira5() {
      const g = fer.g;
      if (!g || g.ini > 0 || g.re > 0 || g.fin) return;
      const k = g.k;
      if (k === 'latas' || k === 'globos') {
        if (g.n < 1) return;
        g.n--;
        g.re = k === 'latas' ? 0.55 : 0.45;
        g.bo = { t: 0, d: 0.26, x: g.x, y: g.y + (k === 'globos' ? 0 : 0) };
        tone(420, 0, 0.12, 0.09, 'triangle', 700);
      } else if (k === 'patos') {
        g.re = 0.7;
        g.bo = { t: 0, d: 0.32, x: g.x, y: g.y };
        tone(500, 0, 0.14, 0.08, 'triangle', 300);
      } else if (k === 'topos') {
        g.re = 0.24;
        g.bo = { t: 0, d: 0.09, x: g.x, y: g.y };
      } else if (k === 'basquet' && !g.bo) g.ho = 0;
    }
    const boom = (k, x, y, z) => {
        enP(k, x, y, z, v1);
        splashDust(v1.x, v1.y, v1.z);
      },
      punto = (n) => {
        fer.g.pt += n;
        tone(700 + Math.min(900, fer.g.pt * 9), 0, 0.16, 0.12, 'triangle', 1100);
      };
    function pega5() {
      const g = fer.g,
        b = g.bo,
        k = g.k;
      g.bo = null;
      if (k === 'latas') {
        pel.visible = false;
        let h = 0;
        for (const m of lat) {
          const u = m.userData;
          if (u.on && Math.hypot(m.position.x - b.x, (m.position.y - b.y) * 0.9) < 0.32) {
            u.on = 0;
            h++;
            u.v.set(
              (m.position.x - b.x) * 6 + (Math.random() - 0.5) * 2,
              2.5 + Math.random() * 2,
              -3 - Math.random() * 2,
            );
          }
        }
        for (let r = 0; r < 2; r++)
          for (const m of lat) {
            const u = m.userData;
            if (!u.on || !u.f) continue;
            const s = lat.filter(
              (o) =>
                o.userData.on &&
                o.userData.x0 === u.x0 &&
                o.userData.f === u.f - 1 &&
                Math.abs(o.userData.h.x - u.h.x) < 0.25,
            ).length;
            if (s < 2) {
              u.on = 0;
              h++;
              u.v.set((Math.random() - 0.5) * 3, 1 + Math.random(), -1 - Math.random() * 2);
            }
          }
        if (h) {
          punto(h);
          for (let i = 0; i < Math.min(5, h); i++) tone(900 + Math.random() * 900, i * 0.05, 0.09, 0.13, 'square', 500);
          boom(k, b.x, b.y, -2.5);
        } else tone(110, 0, 0.12, 0.14, 'triangle', 70);
        if (lat.every((m) => !m.userData.on)) {
          g.pt += 6;
          toast('¡Todas! 6 puntos extra', 1.6);
          g.n = 0;
        }
      }
      if (k === 'globos') {
        const m = glo
          .filter((m) => m.userData.on)
          .map((m) => [m, Math.hypot(m.position.x - b.x, m.position.y - b.y)])
          .sort((a, b) => a[1] - b[1])[0];
        if (m && m[1] < 0.31) {
          m[0].userData.on = 0;
          m[0].visible = false;
          punto(m[0].userData.o ? 6 : 2);
          tone(1500, 0, 0.05, 0.25, 'square', 200);
          boom(k, m[0].position.x, m[0].position.y, -2.6);
        } else tone(180, 0, 0.08, 0.1, 'square', 120);
      }
      if (k === 'patos') {
        const m = pat5
          .filter((m) => m.userData.on)
          .map((m) => [m, Math.hypot(m.position.x - b.x, m.position.z - b.y)])
          .sort((a, b) => a[1] - b[1])[0];
        boom(k, b.x, 1.2, b.y);
        if (m && m[1] < 0.42) {
          m[0].userData.on = 0;
          g.pe = m[0];
          g.peT = 0.55;
          punto(m[0].userData.p);
          toast(`${m[0].userData.p} puntos`, 0.9);
        } else plop(0.3);
      }
      if (k === 'topos') {
        const m = top5
          .map((m) => [m, Math.hypot(m.userData.x - b.x, m.userData.z - b.y)])
          .sort((a, b) => a[1] - b[1])[0];
        if (m[1] < 0.85 && m[0].userData.up > 0.35 && !m[0].userData.k) {
          m[0].userData.k = 1;
          m[0].userData.t = 0.16;
          punto(1);
          tone(190, 0, 0.16, 0.22, 'square', 90);
          boom(k, m[0].userData.x, 1.6, m[0].userData.z);
        } else tone(120, 0, 0.09, 0.12, 'triangle', 70);
      }
    }
    function fin5() {
      const g = fer.g;
      if (g.fin) return;
      g.fin = 1;
      const k = g.k,
        b =
          k === 'latas'
            ? Math.round(g.pt * 1.3)
            : k === 'globos'
              ? Math.round(g.pt * 0.9)
              : k === 'patos'
                ? Math.round(g.pt * 0.32)
                : k === 'topos'
                  ? Math.round(g.pt * 0.9)
                  : k === 'basquet'
                    ? g.pt * 3
                    : [22, 13, 7, 3][g.pos];
      const re = g.pt > (S.frec[k] || 0) && k !== 'agua';
      friends.booth(k,b);
      if (re) S.frec[k] = g.pt;
      S.bol += b;
      [523, 659, 784].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.12, 'triangle'));
      setTimeout(() => {
        toast(
          (k === 'agua'
            ? `${['¡Primer lugar!', 'Segundo lugar.', 'Tercer lugar.', 'Último, pero mojado.'][g.pos]}`
            : `${g.pt} ${k === 'basquet' ? 'canastas' : 'puntos'}.${re ? ' ¡Tu mejor marca!' : ''}`) +
            ` Ganaste ${b} boletos`,
          3.4,
        );
        sal5();
      }, 900);
    }
    function sal5() {
      const k = fer.g.k;
      fade(() => {
        fer.g = null;
        mira.visible = false;
        for (const m of [pel, darG, balo, jet, canaG, mazT, marro]) m.visible = false;
        $('torno').hidden = true;
        const q = FPU[k];
        if (q) {
          const p = enP(k, 0, 0, 2.6);
          pl.x = p.x;
          pl.z = p.z;
          pl.yaw = q.a + Math.PI;
          cy = q.a;
          cp = 0.2;
        }
        snap();
        sello(k);
        goal();
        save();
      });
    }
    function step5(dt) {
      const g = fer.g,
        k = g.k,
        t = U.time.value,
        D = g.pl,
        q = FPU[k];
      if (g.ini > 0) g.ini -= dt;
      else if (!g.fin) g.t -= dt;
      g.re -= dt;
      const ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x,
        iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y;
      g.x = clamp(g.x + ix * dt * 3.6, D[2], D[3]);
      g.y = clamp(g.y + iy * dt * 3.2 * (D[0] === 'h' ? -1 : 1), D[4], D[5]);
      let mx = g.x,
        my = g.y;
      enP(k, mx, D[0] === 'h' ? D[1] + 0.08 : my, D[0] === 'h' ? my : D[1] + 0.25, mira.position);
      mira.rotation.set(0, q.a, 0);
      if (D[0] === 'h') mira.rotateX(-Math.PI / 2);
      mira.visible = !g.fin && k !== 'topos';
      if (g.bo) {
        const b = g.bo;
        b.t += dt;
        const f = Math.min(1, b.t / b.d);
        if (k === 'latas') {
          pel.visible = true;
          pel.position.set(lerp(0.5, b.x, f), lerp(1.3, b.y, f) + Math.sin(f * Math.PI) * 0.35, lerp(1.6, -2.45, f));
        }
        if (k === 'globos') {
          darG.visible = true;
          darG.position.set(lerp(0.4, b.x, f), lerp(1.4, b.y, f) + Math.sin(f * Math.PI) * 0.12, lerp(1.6, -2.62, f));
        }
        if (f >= 1 && k !== 'basquet') pega5();
      }
      if (k === 'latas')
        for (const m of lat) {
          const u = m.userData;
          if (u.on) continue;
          u.v.y -= 13 * dt;
          m.position.addScaledVector(u.v, dt);
          m.rotation.x += dt * 7;
          m.rotation.z += dt * 5;
          if (m.position.z < -3.5) {
            m.position.z = -3.5;
            u.v.z *= -0.3;
          }
          if (m.position.y < 0.2) {
            m.position.y = 0.2;
            u.v.set(0, 0, 0);
            m.rotation.set(0, 0, 1.57);
          }
        }
      if (k === 'patos') {
        canaG.visible = true;
        const b = g.bo,
          f = b ? Math.min(1, b.t / b.d) : 0;
        canaG.position.set(b ? b.x : g.x, b ? lerp(2.2, 1.2, f) : g.peT > 0 ? 2.2 : 2.2, b ? b.y : g.y);
        if (g.peT > 0) {
          g.peT -= dt;
          const m = g.pe;
          m.position.lerp(V(g.x, 2.05, g.y), 0.25);
          m.rotation.y += dt * 8;
          m.visible = g.peT > 0;
        }
      }
      if (k === 'topos') {
        const pr = 1 - g.t / 30;
        g.sg = (g.sg || 0) - dt;
        if (g.ini <= 0 && !g.fin && g.sg < 0) {
          g.sg = lerp(0.75, 0.36, pr);
          const L = top5.filter((m) => m.userData.up <= 0 && m.userData.t <= 0);
          if (L.length) {
            const m = L[(Math.random() * L.length) | 0];
            m.userData.t = lerp(1.25, 0.72, pr);
            m.userData.k = 0;
            tone(300, 0, 0.05, 0.05, 'triangle', 420);
          }
        }
        for (const m of top5) {
          const u = m.userData;
          u.t -= dt;
          u.up = clamp(u.up + (u.t > 0 ? dt * 7 : -dt * 6));
          m.position.y = 0.45 + u.up * 1.02 - (u.k ? 0.35 : 0);
          m.scale.y = u.k ? 0.6 : 1;
          m.rotation.y = Math.sin(t * 5 + u.x) * 0.15;
        }
        mazT.visible = true;
        const b = g.bo;
        mazT.position.set(g.x, b ? 1.5 : 2, g.y + 0.1);
        mazT.rotation.x = b || g.re > 0.12 ? 1.1 : 0;
      }
      if (k === 'basquet') {
        const hx = Math.sin(t * 0.9) * 1.5;
        aroG.position.set(hx, 2.8, -2.7);
        if (g.ho >= 0 && !g.bo) {
          if (hold) g.ho = (g.ho + dt * 0.85) % 2;
          else {
            const p = g.ho > 1 ? 2 - g.ho : g.ho;
            g.bo = { t: 0, d: 0.85, x: g.x, p };
            g.ho = -1;
            tone(260, 0, 0.2, 0.1, 'triangle', 420);
          }
        }
        balo.visible = true;
        if (g.bo) {
          const b = g.bo,
            f = Math.min(1.35, b.t / b.d),
            z1 = lerp(-0.4, -4.4, clamp((b.p - 0.2) / 0.8 + 0.0)),
            y1 = 2.95;
          balo.position.set(
            lerp(0, b.x, Math.min(f, 1)),
            f < 1 ? lerp(1.4, y1, f) + Math.sin(f * Math.PI) * 1.5 : y1 - (f - 1) * 9,
            lerp(1.7, z1, Math.min(f, 1)),
          );
          balo.rotation.x -= dt * 8;
          if (f >= 1 && !b.h) {
            b.h = 1;
            const ok = Math.abs(b.x - hx) < 0.42 && b.p > 0.56 && b.p < 0.86;
            if (ok) {
              punto(1);
              tone(1200, 0.02, 0.2, 0.1, 'triangle', 1700);
              boom(k, b.x, 2.6, -2.6);
              toast('¡Canasta!', 0.8);
              b.ok = 1;
            } else tone(170, 0, 0.12, 0.16, 'square', 110);
          }
          if (f >= 1 && b.ok) {
            balo.position.x = hx;
            balo.position.z = -2.65;
          }
          if (f >= 1.35) {
            g.bo = null;
          }
        } else balo.position.set(g.x * 0.25, 1.35, 1.7);
      }
      if (k === 'agua') {
        const tx = Math.sin(t * 1.1) * 1.7 + Math.sin(t * 2.3) * 0.5,
          ty = 1.62 + Math.sin(t * 1.7) * 0.32;
        blan.position.set(tx, ty, -2.6);
        const on = hold && g.ini <= 0 && !g.fin;
        jet.visible = on;
        if (on) {
          const a = V(0, 1.4, 0.7),
            b = V(g.x, g.y, -2.5);
          jet.position.copy(a).add(b).multiplyScalar(0.5);
          jet.scale.y = a.distanceTo(b);
          jet.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
          if ((g.so = (g.so || 0) - dt) < 0) {
            g.so = 0.09;
            tone(1800 + Math.random() * 600, 0, 0.07, 0.018, 'sawtooth');
          }
          const h = Math.hypot(g.x - tx, g.y - ty) < 0.44;
          if (h) {
            g.car[0] += dt / 11.5;
            if ((g.sp = (g.sp || 0) - dt) < 0) {
              g.sp = 0.14;
              boom(k, g.x, g.y, -2.4);
            }
          }
        }
        if (g.ini <= 0 && !g.fin)
          for (let i = 1; i < 4; i++) g.car[i] += (dt / (16 + i * 1.6)) * (0.7 + 0.6 * noise(t * 0.8 + i * 9, i));
        cer.forEach((c, i) =>
          c.a.position.set(
            lerp(-2.7, 2.7, Math.min(1, g.car[i])),
            2.4 + i * 0.32 + Math.abs(Math.sin(t * 9 + i)) * 0.05,
            -3.2,
          ),
        );
        if (!g.fin && (g.car.some((c) => c >= 1) || g.t <= 0)) {
          g.pos = g.car.filter((c, i) => i && c > g.car[0]).length;
          fin5();
        }
      }
      const e = $('torno');
      e.hidden = false;
      e.className = '';
      const w =
          k === 'basquet'
            ? g.ho >= 0
              ? (g.ho > 1 ? 2 - g.ho : g.ho) * 100
              : 0
            : k === 'agua'
              ? Math.min(100, g.car[0] * 100)
              : Math.max(0, (g.t / PUE[k].s) * 100),
        tx =
          k === 'agua'
            ? `Tu cerdito, ${Math.max(0, Math.ceil(g.t))} s`
            : k === 'basquet'
              ? `${g.pt} canastas, ${Math.max(0, Math.ceil(g.t))} s`
              : g.k === 'latas' || g.k === 'globos'
                ? `${g.pt} puntos, quedan ${g.n}`
                : `${g.pt} puntos, ${Math.max(0, Math.ceil(g.t))} s`,
        cl = k === 'basquet' && g.ho >= 0 ? (w > 58 && w < 84 ? '' : 'jala') : '';
      if (e.className !== cl) e.className = cl;
      e.innerHTML = `<i style="width:${w}%"></i><span>${tx}</span>`;
      if (!g.fin && !g.bo && k !== 'agua' && (g.t <= 0 || ((k === 'latas' || k === 'globos') && g.n < 1 && g.re < 0)))
        fin5();
    }
    /* Mazo, ruleta, cerditos, chocones */
    function mazo5() {
      fade(() => {
        cobra(5);
        fer.g = { k: 'mazo', t: 9, p: 0, q: 1, n: 3, pt: 0, cam: 0, re: 0.8 };
        const p = enP('mazo', -0.85, 0, 0.45);
        pl.x = p.x;
        pl.z = p.z;
        pl.yaw = 2.2;
        pl.v = 0;
        snap();
        toast('Pega cuando la barra esté llena', 3);
      });
    }
    function pegaM() {
      const g = fer.g;
      if (!g || g.re > 0 || g.go || g.n < 1) return;
      g.go = { t: 0, p: g.p };
      g.n--;
    }
    function stepM(dt) {
      const g = fer.g;
      g.re -= dt;
      if (!g.go && g.re <= 0) {
        g.p += g.q * dt * (1.25 + (3 - g.n) * 0.35);
        if (g.p > 1) {
          g.p = 1;
          g.q = -1;
        }
        if (g.p < 0) {
          g.p = 0;
          g.q = 1;
        }
      }
      if (g.go) {
        const o = g.go;
        o.t += dt;
        if (o.t > 0.32 && !o.h) {
          o.h = 1;
          tone(80, 0, 0.3, 0.3, 'square', 36);
          enP('mazo', 0, 0.7, -0.4, v1);
          splashDust(v1.x, v1.y, v1.z);
        }
        if (o.t > 0.32) {
          const a = o.t - 0.32,
            T1 = 0.55,
            hh = 7.2 * o.p;
          dis.position.y =
            1 + (a < T1 ? hh * Math.sin(((a / T1) * Math.PI) / 2) : hh * Math.max(0, 1 - ((a - T1) / 0.7) ** 2));
          if (a >= T1 && !o.c) {
            o.c = 1;
            const pu = Math.round(o.p * 100);
            g.pt += pu;
            if (o.p > 0.93) {
              g.ca = (g.ca || 0) + 1;
              [1319, 1319, 1568].forEach((q, i) => tone(q, i * 0.12, 0.7, 0.2, 'triangle'));
              toast('¡CAMPANA!', 1.4);
              fer.fue = Math.max(fer.fue, 2.5);
            } else toast(`${pu} de fuerza`, 1.2);
          }
          if (a > 1.5) {
            dis.position.y = 1;
            g.go = null;
            g.re = 0.25;
            if (g.n < 1 && !g.fin) {
              g.fin = 1;
              const b = Math.round(g.pt / 16) + (g.ca || 0) * 7;
              friends.booth('mazo',b);
              if (g.pt > (S.frec.mazo || 0)) S.frec.mazo = g.pt;
              S.bol += b;
              toast(`${g.pt} de fuerza en total. Ganaste ${b} boletos`, 3.2);
              sal5();
            }
          }
        }
      }
      const e = $('torno');
      e.hidden = false;
      e.className = g.p > 0.9 ? '' : 'jala';
      e.innerHTML = `<i style="width:${g.p * 100}%"></i><span>${g.n + (g.go ? 1 : 0)} golpes</span>`;
    }
    function ruleta5() {
      if (fer.rul) return;
      cobra(10);
      fer.rul = { v: 11 + Math.random() * 7 };
      sello('ruleta');
      tone(300, 0, 0.2, 0.1, 'triangle', 500);
    }
    function stepR(dt) {
      const q = fer.rul;
      if (!q) return;
      const a0 = Math.floor(rulG.rotation.z / (TAU / 12));
      rulG.rotation.z += q.v * dt;
      q.v -= dt * (1.6 + q.v * 0.28);
      if (Math.floor(rulG.rotation.z / (TAU / 12)) !== a0) tone(1400, 0, 0.03, 0.07, 'square');
      if (q.v <= 0) {
        fer.rul = null;
        const a = (((Math.PI / 2 - rulG.rotation.z) % TAU) + TAU) % TAU,
          n = fer.pr[(12 - Math.floor(a / (TAU / 12)) - 1 + 12) % 12];
        friends.booth('ruleta',n);
        S.bol += n;
        goal();
        save();
        if (n) {
          [659, 784, 1047].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.13, 'triangle'));
          toast(`¡${n} boletos!`, 2.6);
          if (n === 60) fer.fue = 8;
        } else {
          tone(200, 0, 0.5, 0.12, 'triangle', 110);
          toast('Nada. La ruleta es así', 2.2);
        }
      }
    }
    const elige = () =>
      open(
        hd2('Carrera de cerditos') +
          `<p>Cuesta 5 monedas. Escoge tu cerdito y anímalo para que corra más. El primero gana 20 boletos y el segundo 8.</p>${['Trueno, rosado', 'Siesta, azul', 'Canela, amarillo', 'Lunar, morado'].map((n, i) => `<div class="row"><b>${n}</b><button data-fc="${i}">Este</button></div>`).join('')}`,
      );
    function cerdos(i) {
      close();
      fade(() => {
        cobra(5);
        fer.g = { k: 'cerditos', yo: i, ini: 2.4, t: 0, b: 0 };
        cer.forEach((c, j) => {
          c.x = -8.5;
          c.v = 0;
          c.p = Math.random() * 9;
        });
        pl.x = 4;
        pl.z = FZ - 51.6;
        pl.yaw = Math.PI;
        pl.v = 0;
        snap();
        [523, 523, 523, 1047].forEach((q, j) => tone(q, 0.6 + j * 0.6, 0.25, 0.14, 'square'));
      });
    }
    function stepC(dt) {
      const g = fer.g,
        t = U.time.value;
      if (g.ini > 0) {
        g.ini -= dt;
        return;
      }
      g.t += dt;
      g.b = Math.max(0, g.b - dt * 1.1);
      cer.forEach((c, i) => {
        if (c.x >= 14.6) {
          c.x = Math.min(16.5, c.x + dt * 3);
          return;
        }
        const v = 2.15 + 1.3 * noise(g.t * 0.75 + c.p, i * 7.3) + (i === g.yo ? Math.min(0.62, g.b * 0.2) : 0);
        c.v += (v - c.v) * (1 - Math.exp(-dt * 3));
        c.x += c.v * dt;
        if (c.x >= 14.6) {
          (g.ll = g.ll || []).push(i);
          if (g.ll.length === 1) {
            [784, 988, 1175].forEach((q, j) => tone(q, j * 0.1, 0.35, 0.13, 'triangle'));
          }
          if (i === g.yo || g.ll.length > 3) {
            if (!g.fin) {
              g.fin = 1;
              const p = g.ll.indexOf(g.yo),
                b = [20, 8, 3, 1][p < 0 ? 3 : p];
              friends.booth('cerditos',b);
              S.bol += b;
              toast(
                `${['¡Ganó tu cerdito!', 'Segundo lugar.', 'Tercer lugar.', 'Llegó último, pero feliz.'][p < 0 ? 3 : p]} ${b} boletos`,
                3,
              );
              setTimeout(() => fer.g && fer.g.k === 'cerditos' && sal5(), 1500);
            }
          }
        }
      });
    }
    const anima = () => {
      const g = fer.g;
      if (g.ini > 0) return;
      g.b = Math.min(3.4, g.b + 0.5);
      tone(560 + Math.random() * 180, 0, 0.08, 0.08, 'square', 420);
    };
    const CHU = -46,
      CHV = 26;
    function chocon() {
      fade(() => {
        cobra(5);
        fer.g = { k: 'chocones', t: 45, ini: 1, pt: 0 };
        cho.forEach((c, i) => {
          c.x = ((i % 3) - 1) * 6;
          c.z = i < 3 ? -4 : 4;
          c.a = i < 3 ? 0 : Math.PI;
          c.vx = c.vz = 0;
          c.c = 0;
          c.ob = 0;
        });
        cy = Math.PI;
        cp = 0.42;
        toast(phone ? 'Maneja con la palanca y choca a todos' : 'Maneja con WASD y choca a todos', 3);
      });
    }
    function stepX(dt, ju) {
      if(fer.g?.online)return onlineCars(dt);
      const g = fer.g && fer.g.k === 'chocones' ? fer.g : null;
      if (g && ju) {
        if (g.ini > 0) g.ini -= dt;
        else g.t -= dt;
      }
      cho.forEach((c, i) => {
        c.c -= dt;
        let ac = 0,
          gi = 0;
        if (!i && g) {
          if (ju && g.ini <= 0) {
            gi = clamp((keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, -1, 1);
            ac = clamp((keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y, -1, 1);
          }
        } else if (!i) {
          return;
        } else {
          c.ob -= dt;
          if (c.ob < 0) {
            c.ob = 1.5 + Math.random() * 2.5;
            const h = g && Math.random() < 0.45 ? cho[0] : null;
            c.tx = h ? h : { x: (Math.random() - 0.5) * 18, z: (Math.random() - 0.5) * 12 };
          }
          const d = adiff(Math.atan2(c.tx.x - c.x, c.tx.z - c.z), c.a);
          gi = -clamp(d * 2, -1, 1);
          ac = (g ? 0.82 : 0.5) * (Math.abs(d) > 1.8 ? 0.3 : 1);
        }
        c.a -= gi * dt * 2.5;
        c.vx += Math.sin(c.a) * ac * dt * 13;
        c.vz += Math.cos(c.a) * ac * dt * 13;
        const f = Math.exp(-dt * 1.7);
        c.vx *= f;
        c.vz *= f;
        const s = Math.sin(c.a),
          q = Math.cos(c.a),
          la = c.vx * q - c.vz * s,
          k = la * (1 - Math.exp(-dt * 3));
        c.vx -= q * k;
        c.vz += s * k;
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        if (Math.abs(c.x) > 9.9) {
          c.x = Math.sign(c.x) * 9.9;
          c.vx *= -0.7;
        }
        if (Math.abs(c.z) > 6.8) {
          c.z = Math.sign(c.z) * 6.8;
          c.vz *= -0.7;
        }
      });
      for (let i = 0; i < 6; i++)
        for (let j = i + 1; j < 6; j++) {
          const a = cho[i],
            b = cho[j],
            dx = b.x - a.x,
            dz = b.z - a.z,
            l = Math.hypot(dx, dz) || 0.01;
          if (l < 2.06) {
            const nx = dx / l,
              nz = dz / l,
              o = (2.06 - l) / 2;
            a.x -= nx * o;
            a.z -= nz * o;
            b.x += nx * o;
            b.z += nz * o;
            const r = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
            if (r > 0) {
              const m = r * 0.95 + 0.6;
              a.vx -= nx * m;
              a.vz -= nz * m;
              b.vx += nx * m;
              b.vz += nz * m;
              if (g && !i && r > 2.2 && b.c < 0) {
                b.c = 0.7;
                const pu = r > 6 ? 2 : 1;
                if (!g.fin) {
                  g.pt += pu;
                  toast(pu > 1 ? '¡Choque doble!' : '¡Choque!', 0.7);
                }
                tone(95, 0, 0.2, 0.25, 'square', 45);
                splashDust(CHU + (a.x + b.x) / 2, G0 + 0.8, FZ + CHV + (a.z + b.z) / 2);
                fer.sh = 0.25;
              } else if (r > 3) tone(80, 0, 0.1, 0.05, 'square', 50);
            }
          }
        }
      cho.forEach((c) => {
        c.g.position.set(CHU + c.x, G0 + 0.1, CHV + c.z);
        c.g.rotation.y = c.a;
      });
      if (!g) return;
      const c = cho[0];
      pl.x = CHU + c.x;
      pl.z = FZ + CHV + c.z;
      pl.yaw = c.a;
      if (dragT <= 0) cy += adiff(c.a + Math.PI, cy) * (1 - Math.exp(-dt * 2.4));
      const e = $('torno');
      e.hidden = false;
      e.className = '';
      e.innerHTML = `<i style="width:${Math.max(0, g.t / 0.45)}%"></i><span>${g.pt} choques, ${Math.max(0, Math.ceil(g.t))} s</span>`;
      if (g.t <= 0 && !g.fin) {
        g.fin = 1;
        const b = Math.min(40, Math.round(g.pt * 1.1));
        if (g.pt > (S.frec.chocones || 0)) S.frec.chocones = g.pt;
        S.bol += b;
        toast(`${g.pt} choques. Ganaste ${b} boletos`, 3.2);
        sal5();
      }
    }
    /* Paseos */
    // Una tabla de distancia a 60 Hz permite consultar la vía sin integrar el
    // recorrido por separado en cada navegador. También sirve para espectadores.
    let trainPath;
    function trainAt(seconds){
      if(!trainPath){
        trainPath=[3];
        let s=3,v=0;
        while(s<viaL+3 && trainPath.length<3600){
          v+=(vias(s)-v)*(1-Math.exp(-2.4/60));
          s+=v/60;
          trainPath.push(s);
        }
      }
      const pos=clamp(seconds*60,0,trainPath.length-1);
      const i=Math.floor(pos);
      return lerp(trainPath[i],trainPath[i+1]??trainPath[i],pos-i);
    }
    function seatPeer(g,R){
      const {a1,a2,l1,l2}=g===hero?{a1:aL,a2:aR,l1:lL,l2:lR}:g.userData;
      l1.rotation.x=l2.rotation.x=-1.45;
      if(R.k==='montana'){
        const m=vago[R.i];
        g.position.copy(m.position);
        g.position.z+=FZ;
        g.position.addScaledVector(v1.set(0,1,0).applyQuaternion(m.quaternion),.2);
        g.quaternion.copy(m.quaternion);
        const up=R.up?-2.9:-1.2;
        a1.rotation.set(up,0,.2);
        a2.rotation.set(up,0,-.2);
      }else if(R.k==='rueda'){
        const c=cabs[R.i];
        g.position.set(c.position.x,c.position.y-1.72,FZ-18);
        g.rotation.set(0,0,0);
        a1.rotation.set(-.6,0,.4);
        a2.rotation.set(-2.6+Math.sin(U.time.value*3)*.3,0,-.3);
      }else{
        const c=caba[R.i];
        c.getWorldPosition(g.position);
        g.position.y+=.98;
        g.rotation.set(0,carG.rotation.y+c.rotation.y,0);
        l1.rotation.set(-1,0,.55);
        l2.rotation.set(-1,0,-.55);
        a1.rotation.x=a2.rotation.x=-1.1;
      }
      return true;
    }
    function monta(k,reservation=null) {
      if(fer.ride||fer.g||busy||area!=='feria')return false;
      if(!reservation && sharedNow)return friends.boardRide(k);
      if(reservation && S.coins<5){toast('Necesitas 5 monedas para subir.');return false}
      const clock=sharedNow;
      fade(() => {
        cobra(5);
        fer.ride = { k, t: 0, s: 3, v: 0, g: 0, ...reservation, clock };
        if (k === 'montana') fer.tS = 3;
        cp = 0.18;
        pl.v = 0;
        toast(
          {
            montana: 'Mantén el botón para subir las manos en las bajadas',
            rueda: 'Disfruta la vista',
            carrusel: '¡A cabalgar!',
          }[k],
          3,
        );
      });
      return true;
    }
    function baja() {
      const k = fer.ride.k;
      if (fer.ride.sal) return;
      fer.ride.sal = 1;
      const b = k === 'montana' ? 4 + Math.min(12, Math.round(fer.ride.g * 2)) : 3;
      fade(() => {
        if(fer.ride?.clock)friends.offRide();
        fer.ride = null;
        fer.duro = 0;
        const q = { montana: [24.6, 2, -Math.PI / 2], rueda: [-44, -13.6, 0], carrusel: [0, -14.4, 0] }[k];
        pl.x = q[0];
        pl.z = FZ + q[1];
        pl.yaw = q[2];
        cy = q[2] + Math.PI;
        cp = 0.2;
        hero.rotation.set(0, pl.yaw, 0);
        snap();
        S.bol += b;
        toast(`${b} boletos por valiente`, 2.4);
        sello(k);
        goal();
        save();
      });
    }
    const PRE = [
        ['pato', 'Pato de peluche', 60],
        ['pulpon', 'Pulpo de peluche', 90],
        ['oso', 'Oso de peluche', 120],
        ['cerdo', 'Cerdito de peluche', 150],
        ['copa', 'Sombrero de copa', 200],
        ['uni', 'Unicornio de peluche', 280],
      ],
      GLC = { rojo: '#e2473a', azul: '#2f86c9', amarillo: '#ffd23f', rosado: '#ff6fae' };
    function premios() {
      open(
        hd2('Premios') +
          `<p>Tienes <b>${S.bol} boletos</b>. Los peluches van a tu casa: colócalos en Decorar.</p>` +
          PRE.map(
            ([k, n, c]) =>
              `<div class="row"><div><b>${n}</b><small>${k === 'copa' ? 'Se compra luego en Personaje por 9 monedas.' : 'Para tu casa.'}</small></div>${S.fpre[k] ? '<span>Tuyo</span>' : `<button data-fp="${k}" ${S.bol < c ? 'disabled' : ''}>${c} boletos</button>`}</div>`,
          ).join('') +
          Object.keys(GLC)
            .map(
              (k) =>
                `<div class="row"><div><b>Globo ${k}</b><small>Te sigue por todas las islas.</small></div>${S.glob === k ? '<button data-fp="g-">Soltarlo</button>' : `<button data-fp="g${k}" ${S.bol < 15 ? 'disabled' : ''}>15 boletos</button>`}</div>`,
            )
            .join('') +
          `<div class="row"><b>60 monedas</b><button data-fp="mon" ${S.bol < 40 ? 'disabled' : ''}>40 boletos</button></div>`,
      );
    }
    function premio(k) {
      if (k === 'g-') S.glob = '';
      else if (k[0] === 'g' && GLC[k.slice(1)]) {
        if (S.bol < 15) return;
        S.bol -= 15;
        S.glob = k.slice(1);
      } else if (k === 'mon') {
        if (S.bol < 40) return;
        S.bol -= 40;
        S.coins += 60;
      } else {
        const q = PRE.find((q) => q[0] === k);
        if (!q || S.fpre[k] || S.bol < q[2]) return;
        S.bol -= q[2];
        S.fpre[k] = 1;
      }
      [784, 988, 1319].forEach((q, i) => tone(q, i * 0.08, 0.35, 0.12, 'triangle'));
      goal();
      save();
      premios();
    }
    const globo = new T.Group();
    {
      const m = new T.Mesh(ball(0.34, 16), new T.MeshToonMaterial({ color: 0xe2473a, gradientMap: toon.gradientMap }));
      m.scale.y = 1.18;
      m.castShadow = true;
      globo.add(m);
      const h = new T.Mesh(cyl(0.008, 0.008, 1.5, 4), new T.MeshBasicMaterial({ color: 0xfff6ee }));
      h.position.y = -1.1;
      globo.add(h);
      globo.visible = false;
      scene.add(globo);
      noRefl.push(globo);
    }
    // fuegos artificiales
    const FN = 5 * 70,
      fgP = new Float32Array(FN * 3).fill(-99),
      fgC = new Float32Array(FN * 3),
      fgV = Array.from({ length: FN }, () => V()),
      fgT = new Float32Array(FN),
      fgG = new T.BufferGeometry();
    fgG.setAttribute('position', new T.BufferAttribute(fgP, 3));
    fgG.setAttribute('color', new T.BufferAttribute(fgC, 3));
    const fgM = new T.Points(
      fgG,
      new T.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    fgM.frustumCulled = false;
    ferG.add(fgM);
    let fgI = 0;
    function cohete(seed) {
      const random=seed===undefined?Math.random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const b = fgI++ % 5,
        x = (random() - 0.5) * 110,
        y = 34 + random() * 22,
        z = (random() < 0.5 ? -1 : 1) * (70 + random() * 40),
        c = C(['#ff5a5a', '#ffd84d', '#5fe0ff', '#ff7fe0', '#7fff9a', '#ffb347'][(random() * 6) | 0]);
      for (let i = 0; i < 70; i++) {
        const n = b * 70 + i,
          a = Math.acos(2 * random() - 1),
          p = random() * TAU,
          s = 9 + random() * 4;
        fgP.set([x, y, z], n * 3);
        fgV[n].set(Math.sin(a) * Math.cos(p) * s, Math.cos(a) * s, Math.sin(a) * Math.sin(p) * s);
        fgT[n] = 1.7 + random() * 0.6;
        fgC.set([c.r, c.g, c.b], n * 3);
      }
      if (!fer.g) {
        tone(60, 0, 0.5, 0.07, 'sine', 34);
        tone(900, 0.08, 0.3, 0.02, 'sawtooth', 300);
      }
    }
    const WAL = [
      [67, 0],
      [74, 1],
      [76, 1],
      [72, 0],
      [79, 1],
      [77, 1],
      [74, 0],
      [77, 1],
      [74, 1],
      [67, 0],
      [72, 1],
      [71, 1],
      [69, 0],
      [74, 1],
      [72, 1],
      [67, 0],
      [71, 1],
      [74, 1],
      [71, 0],
      [69, 1],
      [74, 1],
      [72, 0],
      [76, 1],
      [72, 1],
    ];
    function ferFuera() {
      if(fer.ride?.clock)friends.offRide();
      if(fer.g?.online)friends.quitArena();
      Object.assign(fer, { g: null, ride: null, duro: 0, rul: null });
      $('hud').classList.remove('jg');
      mira.visible = false;
      for (const m of [pel, darG, balo, jet, canaG, mazT, marro]) m.visible = false;
      $('torno').hidden = true;
      hero.visible = true;
      hero.rotation.x = hero.rotation.z = 0;
    }
    function ferCtx() {
      const g = fer.g,
        R = fer.ride;
      if (R) {
        if (R.k === 'montana') {
          const wait=R.clock?Math.ceil((R.start-R.clock())/1000):0;
          A={l:wait>0?'Salida en '+wait+' s':'¡Manos arriba!',h:1};
        }
        else A = { l: 'Bajar', f: () => !busy && baja() };
        return;
      }
      if (g) {
        if (g.fin) return;
        const k = g.k;
        if (g.pl) {
          A = { l: PUE[k].b, f: tira5, h: k === 'agua' || k === 'basquet' };
          B = {
            l: 'Terminar',
            f: () => {
              if (k === 'agua') g.pos = 3;
              fin5();
            },
          };
        } else if (k === 'mazo') A = { l: '¡Pegar!', f: pegaM };
        else if (k === 'cerditos') A = { l: '¡Animar!', f: anima };
        else if (k === 'chocones')
          B = {
            l: 'Terminar',
            f: () => {
              if(g.online)return friends.quitArena();
              g.t = 0;
            },
          };
        return;
      }
      const u = pl.x,
        v = pl.z - FZ,
        en = (k, z = 2.5, q = 2.6) => {
          const p = enP(k, 0, 0, z, v1);
          return Math.hypot(pl.x - p.x, pl.z - p.z) < q;
        };
      for (const k in PUE)
        if (en(k)) {
          A = { l: `${PUE[k].n}: 5`, f: () => juega5(k) };
          return;
        }
      if (en('premios')) {
        A = { l: 'Ver premios', f: premios };
        return;
      }
      if (en('comida')) {
        A = { l: 'Vender a Abuela Nube', f: shop };
        return;
      }
      if (en('ruleta', 1.6, 2.6)) {
        if (!fer.rul) A = { l: 'Girar la ruleta: 10', f: ruleta5 };
        return;
      }
      if (en('mazo', 1.4, 2.6)) {
        A = { l: 'El mazo: 5', f: mazo5 };
        return;
      }
      if (Math.hypot(u, v + 24) < 10.6) {
        A = { l: 'Subir al carrusel: 5', f: () => monta('carrusel') };
        return;
      }
      if (Math.hypot(u + 44, v + 14) < 5) {
        A = { l: 'Subir a la rueda: 5', f: () => monta('rueda') };
        return;
      }
      if (u > 22.5 && u < 26.4 && Math.abs(v - 2) < 9) {
        A = { l: 'Montaña rusa: 5', f: () => monta('montana') };
        return;
      }
      if (u > -35.2 && u < -31 && Math.abs(v - 26) < 7) {
        A = { l: 'Carros chocones: 5', f: chocon };
        return;
      }
      if (Math.abs(u - 4) < 13 && v > -54.2 && v < -49.6) {
        A = { l: 'Escoger cerdito: 5', f: elige };
        return;
      }
      if (Math.hypot(u + 27, v + 55) < 2.6) {
        A = {
          l: 'Acariciar a Presidenta',
          f: () => {
            heart = 1.3;
            hrt.position.set(-27, G0 + 2.8, FZ - 55);
            tone(130, 0, 0.9, 0.16, 'sawtooth', 95);
            say('Presidenta', 'Muuu.', 2.5);
          },
        };
        return;
      }
      if (castSpot(1) && pl.v < 0.6)
        A = {
          l: 'Mantén para lanzar',
          h: 1,
          f: () => {
            F = { st: 'charge', p: 0, up: 1 };
          },
        };
    }
    const vA = new T.Object3D();
    function ferCam(o) {
      const g = fer.g,
        R = fer.ride,
        ve = innerWidth < innerHeight;
      fer.duro = 0;
      if (g) {
        if (g.pl) {
          const k = g.k,
            h = g.pl[0] === 'h';
          enP(k, 0, h ? (ve ? 9.4 : 4.9) : 2.4, h ? (ve ? 1 : 1.3) : ve ? 7.6 : 3.7, o);
          enP(k, 0, h ? 1.1 : 2.1, h ? -1.45 : -2.6, ctar);
          if (innerHeight < 500 && !h) enP(k, 0, 2.3, 3.9, o);
          fer.duro = 1;
          return;
        }
        if (g.k === 'mazo') {
          enP('mazo', 2.6, 3.4, ve ? 11 : 7.4, o);
          enP('mazo', -0.3, 3.9, -1, ctar);
          return;
        }
        if (g.k === 'cerditos') {
          const m = cer.reduce((a, c) => Math.max(a, c.x), -9),
            x = clamp((m + cer[g.yo].x) / 2, -5, 12);
          o.set(x + 1, G0 + 4.6, FZ - (ve ? 41 : 46.4));
          ctar.set(x, G0 + 0.7, FZ - 57.4);
          return;
        }
        if (g.k === 'chocones') {
          const c = cho[0],
            q = fer.sh > 0 ? 0.14 : 0;
          o.set(pl.x + Math.sin(cy) * 7.4, G0 + 3.6, pl.z + Math.cos(cy) * 7.4);
          ctar.set(pl.x + (Math.random() - 0.5) * q, G0 + 1.4 + (Math.random() - 0.5) * q, pl.z);
          return;
        }
      }
      if (R) {
        if (R.k === 'montana') {
          viaM(R.s - (R.clock?9:5.2), vA);
          o.copy(vA.position).addScaledVector(V(0, 1, 0).applyQuaternion(vA.quaternion), 2.9);
          if(R.clock)o.addScaledVector(V(1,0,0).applyQuaternion(vA.quaternion),3.4);
          o.z += FZ;
          viaAt(R.s + 4, v1);
          ctar.set(v1.x, v1.y + 1.1, v1.z + FZ);
          fer.duro = 1;
        } else {
          const y = hero.position.y;
          const d = R.k === 'rueda' ? (R.clock?13:6.6) : (R.clock?9:6.2);
          o.set(
            pl.x + Math.sin(cy) * Math.cos(cp) * d,
            y + 1.4 + Math.sin(cp) * d,
            pl.z + Math.cos(cy) * Math.cos(cp) * d,
          );
          ctar.set(pl.x, y + 1.1, pl.z);
          fer.duro = 1;
        }
      }
    }
    function ferStep(dt) {
      const on = area === 'feria',
        t = U.time.value;
      {
        const v =
          !!S.glob &&
          area !== 'casa' &&
          mode !== 'title' &&
          !viaje &&
          !nad.on &&
          hero.visible &&
          !(on && (fer.ride || fer.g)) &&
          !(area === 'pirata' && (pir.tir || pir.nido || pir.du || pir.can));
        globo.visible = v;
        if (v) {
          const c = GLC[S.glob] || '#e2473a';
          if (globo.cl !== c) {
            globo.cl = c;
            globo.children[0].material.color.set(c);
          }
          const tx = pl.x - Math.sin(pl.yaw) * 0.35 + Math.cos(pl.yaw) * 0.45,
            tz = pl.z - Math.cos(pl.yaw) * 0.35 - Math.sin(pl.yaw) * 0.45,
            ty = hero.position.y + 2.95 + Math.sin(t * 1.4) * 0.06;
          if (globo.position.distanceTo(V(tx, ty, tz)) > 9) globo.position.set(tx, ty, tz);
          const k = 1 - Math.exp(-dt * 5);
          globo.position.x += (tx - globo.position.x) * k;
          globo.position.z += (tz - globo.position.z) * k;
          globo.position.y += (ty - globo.position.y) * k;
          globo.rotation.z = clamp((globo.position.x - tx) * -0.5, -0.6, 0.6);
          globo.rotation.x = clamp((globo.position.z - tz) * 0.5, -0.6, 0.6);
        }
      }
      ferG.visible = on;
      for (const m of ferSh) m.visible = on;
      if (!on) return;
      const ju = mode === 'play' && !panelOn,
        ni = skyU.night.value,
        g = fer.g,
        R = fer.ride;
      scene.fog.near = 140;
      scene.fog.far = 860;
      pU.fogN.value = 140;
      pU.fogF.value = 860;
      hemi.intensity *= 1 + 0.45 * ni;
      const nA = 0.5 + 0.5 * Math.sin(t * 4.2),
        br = 0.62 + 0.38 * ni;
      bA.color.setRGB(1, 0.86, 0.5).multiplyScalar(br * (0.55 + 0.55 * nA));
      bB.color.setRGB(1, 0.62, 0.45).multiplyScalar(br * (1.1 - 0.55 * nA));
      const ap = Object.values(FPU)
        .map((q) => [q, Math.hypot(pl.x - q.u, pl.z - FZ - q.v)])
        .sort((a, b) => a[1] - b[1]);
      lights.forEach((l, i) => {
        const q = i < 2 ? [ap[i][0].u * 0.72, 4.6, ap[i][0].v] : [0, 6.5, -15];
        l.position.set(q[0], q[1], FZ + q[2]);
        l.intensity = 34 * ni;
      });
      for (const m of ferSh) {
        const u = m.userData;
        if (u.hunt) {
          if (u.hv) {
            m.position.x += Math.sin(u.a) * dt * u.hv;
            m.position.z += Math.cos(u.a) * dt * u.hv;
          }
          u.hunt = 0;
        } else {
          u.a += Math.sin(t * 0.5 + u.cv) * dt * 0.7;
          m.position.x += Math.sin(u.a) * dt * u.v;
          m.position.z += Math.cos(u.a) * dt * u.v;
          if (Math.hypot(m.position.x - u.cu, m.position.z - FZ - u.cv) > 5)
            u.a = Math.atan2(u.cu - m.position.x, FZ + u.cv - m.position.z);
        }
        m.rotation.y = u.a;
        m.scale.setScalar(u.s);
      }
      // atracciones que se mueven solas
      const roomClock=R?.clock || sharedNow;
      const rideTime=roomClock ? roomClock()/1000 : t;
      const vr = (rideTime * .14)%TAU;
      rueG.rotation.z = vr;
      cabs.forEach((c, i) => {
        const a = vr + (i * TAU) / 12;
        c.position.set(-44 + Math.cos(a) * 16, G0 + 18 + Math.sin(a) * 16, -18);
        c.rotation.z = Math.sin(rideTime * 1.1 + i) * 0.05;
      });
      carG.rotation.y = (rideTime * .42)%TAU;
      caba.forEach((c, i) => (c.position.y = 0.62 + Math.sin(rideTime * 2.2 + i * 1.9) * 0.24));
      if(roomClock && R?.k!=='montana'){
        const start=friends.trainStart();
        fer.tS=start?trainAt((roomClock()-start)/1000):3;
      }else if (ju) {
        let s = fer.tS ?? 3;
        if (R && R.k === 'montana') {
          const vo = vias(s);
          R.v += (vo - R.v) * (1 - Math.exp(-dt * 2.4));
          R.t=R.clock?(R.clock()-R.start)/1000:R.t+dt;
          s=R.clock?trainAt(R.t):s+R.v*dt;
          const cae = (() => {
            viaAt(s + 2, v1);
            viaAt(s, v2);
            return v2.y - v1.y;
          })();
          R.up = hold;
          if (hold && cae > 0.5) R.g += dt;
          if ((R.c = (R.c || 0) - dt) < 0) {
            R.c = (s / viaL) * VN0 < viaTop ? 0.17 : 0.09;
            tone((s / viaL) * VN0 < viaTop ? 210 : 120 + R.v * 9, 0, 0.05, 0.05, 'square', 90);
          }
          if (cae > 0.75 && !R.gr) {
            R.gr = 1;
            tone(700, 0, 1.1, 0.09, 'sawtooth', 1150);
            tone(880, 0.1, 1, 0.07, 'sawtooth', 1300);
          }
          if (cae < 0) R.gr = 0;
          if (s > viaL + 2 && !R.sal) baja();
          R.s = s;
        } else {
          if (fer.esp > 0) fer.esp -= dt;
          else {
            const a = s;
            s += vias(s) * dt * 0.95;
            if (s > viaL + 3) {
              s = 3;
              fer.esp = 7;
            }
          }
        }
        fer.tS = s;
      }
      vago.forEach((m, i) => viaM((fer.tS ?? 3) - i * 2.25, m));
      if (R && ju && R.k !== 'montana') {
        R.t=R.clock?(R.clock()-R.start)/1000:R.t+dt;
        if (R.k === 'rueda') {
          if (R.i === undefined) {
            let b = 9;
            cabs.forEach((c, i) => {
              if (c.position.y < b) {
                b = c.position.y;
                R.i = i;
              }
            });
          }
          const c = cabs[R.i];
          pl.x = c.position.x;
          pl.z = FZ - 18;
          pl.yaw = 0;
        } else {
          const c = caba[R.i??0];
          c.getWorldPosition(v1);
          pl.x = v1.x;
          pl.z = v1.z;
          pl.yaw = carG.rotation.y+c.rotation.y;
          if (dragT <= 0) cy += adiff(pl.yaw + Math.PI * 0.75, cy) * (1 - Math.exp(-dt * 2));
        }
        if (R.t > (R.k === 'rueda' ? 46 : 24) && !R.sal) baja();
      }
      if(R?.clock && ju){
        // Corregir también el asiento local después de mover la atracción este cuadro.
        seatPeer(hero,R);
        pl.x=hero.position.x;pl.y=hero.position.y;pl.z=hero.position.z;
      }
      // puestos en reposo
      if (!g || g.k !== 'patos' || 1)
        pat5.forEach((m) => {
          const u = m.userData;
          if (!u.on && g && g.k === 'patos') return;
          u.on = 1;
          m.visible = true;
          u.x += dt * (u.l ? -0.85 : 0.65) * (g && g.k === 'patos' ? 1.25 : 1);
          if (u.x > 3.6) u.x -= 7.3;
          if (u.x < -3.7) u.x += 7.3;
          m.position.set(clamp(u.x, -2.95, 2.95), 1.06 + Math.sin(t * 3 + u.x * 2) * 0.03, u.l ? -2.15 : -0.65);
          m.rotation.y = u.l ? Math.PI : 0;
          m.visible = Math.abs(u.x) < 3.05;
        });
      glo.forEach((m) => {
        const u = m.userData;
        if (!g || g.k !== 'globos') {
          u.on = 1;
          m.visible = true;
        }
        m.position.set(
          u.x + Math.sin(t * 0.8 + u.f * 1.6) * (u.f % 2 ? 0.3 : -0.3),
          u.y + Math.sin(t * 2 + u.x * 2) * 0.02,
          -2.65,
        );
      });
      if (!g || g.k !== 'latas')
        lat.forEach((m) => {
          const u = m.userData;
          if (!u.on) {
            u.on = 1;
            m.position.copy(u.h);
            m.rotation.set(0, 0, 0);
          }
        });
      if (!g || g.k !== 'topos')
        top5.forEach((m, i) => {
          m.scale.y = 1;
          m.position.y = 0.45 + Math.max(0, Math.sin(t * 1.1 + i * 2.1)) * 0.95;
        });
      if (!g || g.k !== 'basquet') aroG.position.set(Math.sin(t * 0.9) * 1.5, 2.8, -2.7);
      if (!g || g.k !== 'agua') {
        blan.position.set(Math.sin(t * 1.1) * 1.7, 1.62, -2.6);
        cer.forEach((c, i) => c.a.position.set(-2.7, 2.4 + i * 0.32, -3.2));
      }
      const cor = g && g.k === 'cerditos';
      cer.forEach((c, i) => {
        if (!cor) c.x = -8.5;
        const v = cor && g.ini <= 0 && c.x < 16 ? 1 : 0;
        c.m.position.set(
          c.x,
          G0 + 0.12 + Math.abs(Math.sin(t * (v ? 13 : 2) + i * 2)) * (v ? 0.24 : 0.03),
          -55.2 - i * 1.5,
        );
        c.m.rotation.set(v ? Math.sin(t * 13 + i) * 0.12 : 0, Math.PI / 2, 0);
        c.m.scale.setScalar(1.15);
      });
      if (g && g.pl && ju) step5(dt);
      if (g && g.k === 'mazo' && ju) stepM(dt);
      if (cor && ju) stepC(dt);
      if (ju) stepX(dt, ju);
      if (ju) stepR(dt);
      if (fer.sh > 0) fer.sh -= dt;
      if (pet && (g || R)) pet.g.visible = false;
      hero.visible = !(g && g.pl);
      for (const k of ['patos', 'topos']) FPU[k].te.visible = !(g && g.k === k);
      $('hud').classList.toggle('jg', !!(g || R));
      // música de carrusel y cohetes
      if (ju && (fer.mt = (fer.mt || 0) - dt) < 0) {
        fer.mt = 0.21;
        const n = WAL[fer.mus++ % WAL.length],
          d = Math.hypot(pl.x, pl.z - FZ + 24),
          vo = 0.05 * clamp(1.15 - d / 60);
        if (vo > 0.004)
          tone(440 * Math.pow(2, (n[0] - 69) / 12), 0, n[1] ? 0.2 : 0.34, vo * (n[1] ? 0.8 : 1), 'triangle');
      }
      if (fer.fue > 0) fer.fue -= dt;
      if(sharedNow){
        const t=sharedNow(), festival=nextEvent(t)===0;
        if(fer.fue>0 && !fer.sentFire)friends.pulse('fireworks');
        fer.sentFire=fer.fue>0;
        const show=festival||fer.fue>0||fer.sharedFire>t;
        const slot=Math.floor(t/(show?750:4800));
        if((show||ni>.5) && slot!==fer.flare){fer.flare=slot;cohete(slot)}
      }else if ((ni > 0.5 || fer.fue > 0) && (fer.fT -= dt) < 0) {
        fer.fT = fer.fue > 0 ? 0.5 : 3.5 + Math.random() * 4;
        cohete();
      }
      let vi = 0;
      for (let i = 0; i < FN; i++) {
        if (fgT[i] <= 0) continue;
        vi = 1;
        fgT[i] -= dt;
        const v = fgV[i];
        v.y -= 4.2 * dt;
        v.multiplyScalar(Math.exp(-dt * 0.9));
        if (fgT[i] <= 0) {
          fgP[i * 3 + 1] = -99;
          continue;
        }
        fgP[i * 3] += v.x * dt;
        fgP[i * 3 + 1] += v.y * dt;
        fgP[i * 3 + 2] += v.z * dt;
        if (fgT[i] < 0.7) {
          fgC[i * 3] *= 0.95;
          fgC[i * 3 + 1] *= 0.95;
          fgC[i * 3 + 2] *= 0.95;
        }
      }
      fgM.visible = !!vi;
      if (vi) {
        fgG.attributes.position.needsUpdate = true;
        fgG.attributes.color.needsUpdate = true;
      }
    }
    function poseFer() {
      const on = area === 'feria';
      marro.visible = on && !!fer.g && fer.g.k === 'mazo';
      if (!on) return;
      const g = fer.g,
        R = fer.ride,
        t = U.time.value;
      rod.visible = !g && !R;
      if (!R && !(g && g.k === 'chocones')) {
        if (!g || g.k !== 'mazo') hero.rotation.x = 0;
      }
      const sent = () => {
        lL.rotation.x = lR.rotation.x = -1.45;
        torso.rotation.x = 0;
      };
      if (g && g.k === 'mazo') {
        const o = g.go,
          k = o ? Math.min(1, o.t / 0.32) : 0;
        const a = o ? (k < 0.55 ? (-3 * k) / 0.55 : -3 + (2.4 * (k - 0.55)) / 0.45) : -0.5;
        aR.rotation.set(a, 0, -0.2);
        aL.rotation.set(a, 0, 0.35);
        torso.rotation.x = o ? (k < 0.55 ? -0.2 : 0.35) : 0;
        hero.rotation.y = 2.2;
      }
      if (g && g.k === 'chocones') {
        const c = cho[g.online?arenaSession.index:0];
        hero.position.set(pl.x, G0 + 0.42, pl.z);
        hero.position.x -= Math.sin(c.a) * 0.3;
        hero.position.z -= Math.cos(c.a) * 0.3;
        hero.rotation.set(0, c.a, 0);
        sent();
        aL.rotation.set(-1.1, 0, 0.1);
        aR.rotation.set(-1.1, 0, -0.1);
      }
      if (R) {
        sent();
        if (R.k === 'montana') {
          const m = vago[R.i??0];
          hero.position.copy(m.position);
          hero.position.z += FZ;
          hero.position.addScaledVector(V(0, 1, 0).applyQuaternion(m.quaternion), 0.2);
          hero.quaternion.copy(m.quaternion);
          pl.x = hero.position.x;
          pl.z = hero.position.z;
          if (R.up) {
            aL.rotation.set(-2.9 + Math.sin(t * 17) * 0.12, 0, 0.25);
            aR.rotation.set(-2.9 + Math.cos(t * 17) * 0.12, 0, -0.25);
          } else {
            aL.rotation.set(-1.2, 0, 0.1);
            aR.rotation.set(-1.2, 0, -0.1);
          }
        }
        if (R.k === 'rueda' && R.i !== undefined) {
          const c = cabs[R.i];
          hero.position.set(c.position.x, c.position.y - 1.72, FZ - 18);
          hero.rotation.set(0, 0, 0);
          aL.rotation.set(-0.6, 0, 0.4);
          aR.rotation.set(-2.6 + Math.sin(t * 3) * 0.3, 0, -0.3);
        }
        if (R.k === 'carrusel') {
          caba[R.i??0].getWorldPosition(v1);
          hero.position.set(v1.x, v1.y + 0.98, v1.z);
          hero.rotation.set(0, pl.yaw, 0);
          lL.rotation.set(-1, 0, 0.55);
          lR.rotation.set(-1, 0, -0.55);
          aL.rotation.set(-1.1, 0, 0);
          aR.rotation.set(-1.1, 0, 0);
        } else lL.rotation.z = lR.rotation.z = 0;
        pl.y = hero.position.y;
      } else lL.rotation.z = lR.rotation.z = 0;
    }

    /* Vida del lago: mariposas, hojas al viento, peces junto al muelle, saltos y bruma */
    const vida = new T.Group();
    scene.add(vida);
    const marip = [],
      hojas = [],
      peces = [],
      brumas = [];
    {
      const wg = new T.BufferGeometry();
      wg.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            0, 0, 0.13, 0.2, 0.0, 0.17, 0.21, 0, -0.02, 0, 0, 0.13, 0.21, 0, -0.02, 0, 0, -0.03, 0, 0, -0.0, 0.16, 0,
            -0.05, 0.13, 0, -0.19, 0, 0, -0.0, 0.13, 0, -0.19, 0, 0, -0.12,
          ],
          3,
        ),
      );
      for (let i = 0; i < 14; i++) {
        const g = new T.Group(),
          m = new T.MeshBasicMaterial({
            color: ['#ffb03a', '#ff7a6b', '#8ab4ff', '#fff3c4', '#d79bff'][i % 5],
            side: T.DoubleSide,
          }),
          a = new T.Mesh(wg, m),
          b = new T.Mesh(wg, m);
        b.scale.x = -1;
        const w = new T.Group();
        w.add(b);
        g.add(a, w);
        g.userData = {
          a,
          b,
          x: i < 9 ? PRA.x + (hash(i, 81) - 0.5) * 44 : 20 + hash(i, 82) * 24,
          z: i < 9 ? PRA.z + (hash(i, 83) - 0.5) * 44 : PZ + 30 + hash(i, 84) * 28,
          p: hash(i, 85) * 9,
        };
        vida.add(g);
        marip.push(g);
      }
      const leafShape = new T.Shape();
      leafShape.moveTo(-.15,0);
      leafShape.quadraticCurveTo(.02,.16,.16,0);
      leafShape.quadraticCurveTo(.02,-.16,-.15,0);
      const hg = new T.ShapeGeometry(leafShape, 4);
      for (let i = 0; i < (phone ? 9 : 20); i++) {
        const m = new T.Mesh(
          hg,
          new T.MeshBasicMaterial({
            color: ['#e8913a', '#ffd166', '#8fbf4a', '#d9603a', '#f7b8cf'][i % 5],
            side: T.DoubleSide,
          }),
        );
        m.userData = { p: hash(i, 86) * 99, y: -1 };
        vida.add(m);
        hojas.push(m);
      }
      MT = 0;
      for (let i = 0; i < (phone ? 6 : 10); i++) {
        const f = FISH.find((q) => q.id === ['mojarra', 'perca', 'carpa'][i % 3]),
          m = fishMesh(f);
        m.traverse((o) => (o.castShadow = false));
        m.scale.setScalar(0.32 + hash(i, 87) * 0.2);
        m.userData = {
          x: (i % 2 ? 1 : -1) * (3.4 + hash(i, 88) * 4),
          z: PZ - 2 - hash(i, 89) * 24,
          p: hash(i, 90) * 9,
          r: 0.9 + hash(i, 91) * 1.6,
          y: -0.45 - hash(i, 92) * 0.5,
        };
        vida.add(m);
        peces.push(m);
      }
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        q = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      q.addColorStop(0, 'rgba(255,255,255,.9)');
      q.addColorStop(0.5, 'rgba(255,255,255,.35)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = q;
      x.fillRect(0, 0, 64, 64);
      const bt = new T.CanvasTexture(c);
      for (let i = 0; i < (phone ? 7 : 14); i++) {
        const m = new T.Sprite(new T.SpriteMaterial({ map: bt, transparent: true, opacity: 0, depthWrite: false }));
        m.scale.set(34 + hash(i, 93) * 22, 5 + hash(i, 94) * 3, 1);
        m.userData = { a: (i / 14) * TAU + hash(i, 95), r: 18 + hash(i, 96) * 48 };
        m.renderOrder = 4;
        vida.add(m);
        brumas.push(m);
      }
      noRefl.push(vida);
    }
    let saltoT = 4,
      saltoF = null;
    function vidaStep(dt) {
      vida.visible = area === 'lago' && mode !== 'edit';
      const t = sharedNow?sharedNow()/1000:U.time.value;
      mecen.forEach((b, i) => {
        b.position.y = -0.05 + waterY(b.position.x, b.position.z) * 1.3;
        b.rotation.x = Math.sin(t * 1.05 + i * 2) * 0.03;
        b.rotation.z = Math.sin(t * 1.35 + i) * 0.05;
      });
      if (!vida.visible) return;
      const dia = !isNight() && wx !== 'lluvia';
      for (const g of marip) {
        const u = g.userData;
        g.visible = dia;
        if (!dia) continue;
        const a = t * 0.35 + u.p,
          x = u.x + Math.sin(a) * 3.4 + Math.sin(a * 2.7) * 1.1,
          z = u.z + Math.cos(a * 0.8) * 3.4,
          q = Math.sin(t * 15 + u.p * 5) * 0.95;
        g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z);
        g.position.set(x, Math.max(0.6, height(x, z)) + 1 + Math.sin(t * 1.9 + u.p) * 0.45, z);
        u.a.rotation.z = q;
        u.b.parent.rotation.z = -q;
      }
      for (const [index, m] of hojas.entries()) {
        const u = m.userData;
        if (still || lvl === 3 || (lvl === 2 && index >= 6) || cueK > 0.2) {
          m.visible = false;
          u.y = -1;
          continue;
        }
        if (u.y < 0 || Math.hypot(m.position.x - pl.x, m.position.z - pl.z) > 22) {
          const close = index < 5, radius = close ? 5 : 32;
          m.position.set(pl.x + (Math.random() - 0.5) * radius, 0, pl.z + (Math.random() - 0.5) * radius);
          u.y = close ? .15 + Math.random() : 2 + Math.random() * 6;
          u.vx = u.vz = u.spin = 0;
          u.rest = 1.8;
          u.g = Math.max(0, ground(m.position.x, m.position.z));
          m.visible = landD(m.position.x, m.position.z) > 4;
        }
        const dx = m.position.x - pl.x, dz = m.position.z - pl.z;
        if (!boatOn && pl.v > .65 && u.y < 1.35 && u.spin < .15 && dx*dx+dz*dz < 1.9) {
          u.spin = 1;
          u.vx = dx * 2.5 + Math.sin(pl.yaw) * pl.v * .32;
          u.vz = dz * 2.5 + Math.cos(pl.yaw) * pl.v * .32;
          u.rest = 1.2;
        }
        u.spin = Math.max(0, u.spin - dt * 1.35);
        u.y = Math.max(.035, u.y + dt * (u.spin*u.spin*5 - .75));
        if (u.y > .04) {
          m.position.x += dt * (.72 + Math.sin(t * 1.3 + u.p) * .8 + u.vx*u.spin);
          m.position.z += dt * (Math.cos(t * 1.1 + u.p) * .7 + u.vz*u.spin);
        } else if ((u.rest -= dt) < 0) u.y = -1;
        if (u.y < 1.35 && m.visible) u.g = Math.max(0,ground(m.position.x, m.position.z));
        m.position.y = u.g + u.y;
        m.rotation.set(u.y < .04 ? -Math.PI/2 : t * 1.7 + u.p + 5*u.spin, u.y < .04 ? 0 : t * 1.1 + u.p, Math.sin(t * 2 + u.p));
      }
      for (const m of peces) {
        const u = m.userData,
          a = t * 0.42 + u.p;
        m.position.set(u.x + Math.cos(a) * u.r, u.y + Math.sin(t + u.p) * 0.08, u.z + Math.sin(a * 1.3) * u.r * 1.4);
        m.rotation.y =
          Math.atan2(-Math.sin(a) * u.r, Math.cos(a * 1.3) * 1.82 * u.r) - Math.PI / 2 + Math.sin(t * 9 + u.p) * 0.14;
      }
      const br = clamp(1 - Math.abs(S.hour - 6.8) / 3.4) * 0.5 + clamp(wf < 0.7 ? 1 - wf : 0) * 0.25;
      for (const m of brumas) {
        const u = m.userData,
          a = u.a + t * 0.006;
        m.position.set(Math.cos(a) * u.r, 1.6, Math.sin(a) * u.r + 10);
        m.material.opacity = br * 0.62;
        m.visible = br > 0.02 && lvl < 2;
      }
      if ((saltoT -= dt) < 0 && !saltoF) {
        saltoT = 5 + Math.random() * 9;
        const a = Math.random() * TAU,
          q = 8 + Math.random() * 20,
          x = pl.x + Math.cos(a) * q,
          z = pl.z + Math.sin(a) * q;
        if (height(x, z) < -1.6 && !onDeck(x, z) && Math.abs(x) > 3) {
          const m = fishMesh(FISH.find((q) => q.id === 'trucha'));
          m.scale.setScalar(0.7);
          vida.add(m);
          saltoF = { m, x, z, a: Math.random() * TAU, t: 0 };
          splash(x, z, 8, 0.7);
        }
      }
      if (saltoF) {
        const f = saltoF;
        f.t += dt / 0.85;
        f.m.position.set(
          f.x + Math.sin(f.a) * f.t * 2.2,
          Math.sin(f.t * Math.PI) * 1.3 - 0.15,
          f.z + Math.cos(f.a) * f.t * 2.2,
        );
        f.m.rotation.set(0, f.a - Math.PI / 2, Math.cos(f.t * Math.PI) * 0.9);
        if (f.t >= 1) {
          splash(f.m.position.x, f.m.position.z, 10, 0.8);
          ring(f.m.position.x, f.m.position.z, 1.6, 1.6);
          if (Math.hypot(f.x - pl.x, f.z - pl.z) < 20) plop(0.12);
          vida.remove(f.m);
          saltoF = null;
        }
      }
    }

    /* Jardín: las plantas guardan su lugar respecto a la casa y crecen solo mientras se juega */
    // $: semilla, v: lo que paga, m: minutos hasta dar, re: a cuánto vuelve después de cosechar
    const SEM = {
      margarita: { n: 'Margarita', p: 'margaritas', $: 5, v: 4, m: 2, re: 0.45, f: 1 },
      girasol: { n: 'Girasol', p: 'girasoles', $: 10, v: 8, m: 3, re: 0.4, f: 1 },
      tulipan: { n: 'Tulipán', p: 'tulipanes', $: 10, v: 8, m: 3, re: 0.4, f: 1 },
      lavanda: { n: 'Lavanda', p: 'ramos de lavanda', $: 14, v: 10, m: 3.5, re: 0.45, f: 1 },
      rosa: { n: 'Rosal', p: 'rosas', $: 28, v: 18, m: 5, re: 0.45, f: 1 },
      zanahoria: { n: 'Zanahoria', p: 'zanahorias', $: 8, v: 16, m: 2.5 },
      tomate: { n: 'Tomate', p: 'tomates', $: 20, v: 7, k: 2, m: 4, re: 0.5 },
      fresa: { n: 'Fresa', p: 'fresas', $: 22, v: 5, k: 3, m: 4, re: 0.5 },
      maiz: { n: 'Maíz', p: 'mazorcas', $: 14, m: 3.5, cb: 4 },
      calabaza: { n: 'Calabaza', p: 'calabazas', $: 28, v: 62, m: 7 },
    };
    const GMAX = 36,
      gStage = (g) => (g >= 1 ? 2 : g > 0.28 ? 1 : 0),
      gar = new T.Group();
    scene.add(gar);
    noRefl.push(gar);
    let garM = [],
      garT = 0,
      garTide = 0;
    const soilG = merge([
        P(cyl(0.5, 0.56, 0.16, 10), '#ffffff', 0, 0.03, 0),
        P(ball(0.1, 6), '#d8c8b8', 0.24, 0.1, 0.12),
        P(ball(0.08, 6), '#d8c8b8', -0.22, 0.1, -0.2),
      ]),
      soil = new T.InstancedMesh(soilG, toon, GMAX);
    soil.count = 0;
    soil.frustumCulled = false;
    soil.receiveShadow = true;
    soil.setColorAt(0, C('#fff'));
    gar.add(soil);
    const garRing = new T.Mesh(
      new T.RingGeometry(0.5, 0.62, 28).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.9, depthTest: false }),
    );
    garRing.renderOrder = 7;
    garRing.visible = false;
    scene.add(garRing);
    const semG = {};
    function semGeo(k, st) {
      const id = k + st;
      if (semG[id]) return semG[id];
      MT = 0;
      const W = [],
        G = '#4fa65a',
        G1 = '#6cbf57',
        G2 = '#3f8a48',
        Y = (a, b, h, c, x = 0, y = 0, z = 0, ...q) => W.push(P(cyl(a, b, h, 7), c, x, y, z, ...q)),
        O = (q, c, x = 0, y = 0, z = 0, ...e) => W.push(P(ball(q, 8), c, x, y, z, ...e)),
        leaf = (n, q, y, l, c = G, t = -0.5) => {
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + y * 3;
            O(q, i % 2 ? c : G1, Math.cos(a) * l, y, Math.sin(a) * l, 0, -a, t, 1.5, 0.22, 0.6);
          }
        },
        flower = (x, y, z, n, q, c, m, t = 0.5) => {
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU;
            W.push(
              P(
                ball(q * 0.5, 6),
                c,
                x + Math.cos(a) * q * 0.8,
                y + Math.sin(a) * q * 0.8 * Math.cos(t),
                z + Math.sin(a) * -q * 0.8 * Math.sin(t) + 0.02,
                0,
                0,
                a,
                1.2,
                0.7,
                0.35,
              ),
            );
          }
          O(q * 0.5, m, x, y, z + 0.05, 0, 0, 0, 1, 1, 0.6);
        },
        f = st === 2;
      if (st === 0) {
        Y(0.02, 0.03, 0.2, G1, 0, 0.15);
        O(0.1, G1, 0.09, 0.27, 0, 0, 0, 0.5, 1.4, 0.35, 0.8);
        O(0.1, G, -0.09, 0.25, 0, 0, 0, -0.5, 1.4, 0.35, 0.8);
      } else if (k === 'margarita')
        for (const [x, z, h] of [
          [0, 0, 0.62],
          [0.24, 0.14, 0.48],
          [-0.22, 0.18, 0.5],
          [0.1, -0.24, 0.52],
          [-0.2, -0.16, 0.44],
        ]) {
          Y(0.015, 0.02, h, G2, x, h / 2, z);
          leaf(3, 0.09, 0.14, 0.16);
          if (f) flower(x, h + 0.03, z, 8, 0.13, '#ffffff', '#ffd166', 0.9);
          else O(0.06, G1, x, h, z);
        }
      else if (k === 'girasol') {
        Y(0.035, 0.045, 1.5, G2, 0, 0.75);
        leaf(3, 0.18, 0.5, 0.22);
        leaf(3, 0.17, 0.95, 0.2);
        if (f) {
          flower(0, 1.55, 0.08, 12, 0.3, '#ffc93c', '#7a4a2e', 0.25);
          O(0.17, '#5c3521', 0, 1.55, 0.13, 0, 0, 0, 1, 1, 0.35);
        } else O(0.14, G, 0, 1.52, 0.02);
      } else if (k === 'tulipan') {
        const L = ['#ff5a6e', '#ffd84d', '#b78cf2'];
        [
          [0, 0.05],
          [0.23, -0.1],
          [-0.22, -0.06],
        ].forEach(([x, z], i) => {
          Y(0.02, 0.025, 0.56, G2, x, 0.3, z);
          O(0.12, G, x + 0.07, 0.22, z, 0, 0, 1.1, 1.9, 0.25, 0.5);
          O(0.12, G1, x - 0.07, 0.2, z, 0, 0, -1.1, 1.9, 0.25, 0.5);
          if (f) {
            O(0.12, L[i], x, 0.66, z, 0, 0, 0, 0.95, 1.3, 0.95);
            for (let q = 0; q < 3; q++)
              W.push(P(cone(0.06, 0.14, 5), L[i], x + Math.cos(q * 2.1) * 0.07, 0.8, z + Math.sin(q * 2.1) * 0.07));
          } else O(0.06, G1, x, 0.6, z, 0, 0, 0, 0.8, 1.4, 0.8);
        });
      } else if (k === 'lavanda') {
        leaf(7, 0.12, 0.14, 0.2, '#7fae86', 0.3);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            q = 0.05 + 0.03 * i,
            x = Math.cos(a) * q,
            z = Math.sin(a) * q,
            h = 0.62 - q * 0.5;
          Y(0.012, 0.015, h, '#6f9c74', x * 1.2, h / 2, z * 1.2);
          for (let j = 0; j < 4; j++)
            O(
              0.055 - 0.008 * j,
              f ? (j % 2 ? '#9a7be0' : '#b78cf2') : '#8fbf95',
              x * 1.3,
              h - 0.02 + j * 0.075,
              z * 1.3,
            );
        }
      } else if (k === 'rosa') {
        for (const [x, y, z, q] of [
          [0, 0.42, 0, 0.34],
          [0.22, 0.34, 0.12, 0.24],
          [-0.22, 0.36, 0.08, 0.25],
          [0.02, 0.62, -0.06, 0.25],
        ])
          O(q, x > 0 ? G : G2, x, y, z);
        if (f)
          for (const [x, y, z] of [
            [0.02, 0.72, 0.22],
            [0.3, 0.5, 0.26],
            [-0.28, 0.54, 0.24],
            [0.1, 0.42, 0.36],
            [-0.12, 0.86, 0.02],
            [0.22, 0.72, -0.14],
            [-0.3, 0.5, -0.16],
          ]) {
            O(0.1, '#f0405e', x, y, z);
            O(0.06, '#ff8297', x * 1.12, y + 0.04, z * 1.12);
          }
      } else if (k === 'zanahoria') {
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          W.push(
            P(
              cone(0.045, 0.55, 5),
              i % 2 ? G : G1,
              Math.cos(a) * 0.1,
              0.32,
              Math.sin(a) * 0.1,
              Math.sin(a) * 0.45,
              0,
              -Math.cos(a) * 0.45,
            ),
          );
        }
        if (f) O(0.14, '#ff8a3c', 0, 0.11, 0, 0, 0, 0, 1, 0.7, 1);
      } else if (k === 'tomate') {
        Y(0.03, 0.03, 1.25, '#a8754a', 0, 0.62);
        for (const [y, q] of [
          [0.32, 0.26],
          [0.62, 0.28],
          [0.92, 0.22],
        ])
          O(q, y > 0.5 ? G : G2, 0, y, 0, 0, 0, 0, 1, 0.8, 1);
        if (f)
          for (let i = 0; i < 7; i++) {
            const a = i * 2.4,
              y = 0.3 + i * 0.11;
            O(0.1, '#f0452f', Math.cos(a) * 0.27, y, Math.sin(a) * 0.27);
            O(0.035, G1, Math.cos(a) * 0.27, y + 0.09, Math.sin(a) * 0.27);
          }
      } else if (k === 'fresa') {
        leaf(8, 0.15, 0.17, 0.23, G, 0.2);
        leaf(5, 0.13, 0.28, 0.11, G2, 0.4);
        if (f)
          for (let i = 0; i < 6; i++) {
            const a = i * 1.05 + 0.3;
            W.push(P(cone(0.085, 0.17, 8), '#f0344a', Math.cos(a) * 0.38, 0.13, Math.sin(a) * 0.38, Math.PI));
            O(0.05, G1, Math.cos(a) * 0.38, 0.22, Math.sin(a) * 0.38, 0, 0, 0, 1.3, 0.4, 1.3);
          }
      } else if (k === 'maiz')
        for (const [x, z, h] of [
          [0, 0, 1.6],
          [0.24, 0.16, 1.35],
          [-0.22, 0.14, 1.42],
        ]) {
          Y(0.03, 0.045, h, G, x, h / 2, z);
          for (let i = 0; i < 5; i++) {
            const a = i * 2.4;
            O(
              0.2,
              i % 2 ? G : G1,
              x + Math.cos(a) * 0.17,
              0.3 + i * 0.23,
              z + Math.sin(a) * 0.17,
              0,
              -a,
              0.6,
              1.5,
              0.12,
              0.3,
            );
          }
          W.push(P(cone(0.05, 0.25, 5), '#e6c878', x, h + 0.1, z));
          if (f) {
            O(0.085, '#ffd23f', x + 0.09, h * 0.58, z + 0.08, 0, 0, -0.3, 1, 2.1, 1);
            O(0.09, G1, x + 0.08, h * 0.5, z + 0.06, 0, 0, -0.3, 1, 1.4, 1);
          }
        }
      else if (k === 'calabaza') {
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05;
          O(0.2, i % 2 ? G : G2, Math.cos(a) * 0.42, 0.16, Math.sin(a) * 0.42, 0, -a, 0.1, 1.2, 0.3, 1);
        }
        if (f) {
          for (let i = 0; i < 8; i++) {
            const a = i * 0.785;
            O(
              0.24,
              i % 2 ? '#ff8f2e' : '#f57d1f',
              Math.cos(a) * 0.17,
              0.32,
              Math.sin(a) * 0.17,
              0,
              -a,
              0,
              0.85,
              1.15,
              0.7,
            );
          }
          Y(0.04, 0.06, 0.2, G2, 0, 0.66, 0, 0, 0, 0.25);
        } else O(0.09, '#ffd84d', 0.1, 0.26, 0.2);
      }
      return (semG[id] = merge(W));
    }
    const garAt = (o, L = S.lot) => {
      const c = Math.cos(L.r),
        n = Math.sin(L.r);
      return [L.x + o.x * c + o.z * n, L.z - o.x * n + o.z * c];
    };
    function garBad(gx, gz) {
      const L = S.lot,
        [x, z] = garAt({ x: gx, z: gz }),
        y = height(x, z);
      if (Math.hypot(gx, gz) > 14) return 'Muy lejos de tu casa';
      if ((Math.abs(gx) < 3.7 && gz > -3.3 && gz < 3.5) || (Math.abs(gx) < 1 && gz > 0 && gz < 6))
        return 'Deja libre la entrada';
      if (
        onDeck(x, z) ||
        y < (L.a === 'puerto' ? 1.6 - tide : 0.6) ||
        (L.a === 'hielo' && iceD(x, z) < 1.5) ||
        !canStand(x, z)
      )
        return 'Muy cerca del agua';
      if (solids.some((o) => o !== casaSol && (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + 0.45) ** 2) || blocked(x, z))
        return 'Hay algo en medio';
      if (L.a === 'lago' && (pathD(x, z) < 2.2 || path2D(x, z) < 1.9)) return 'Es parte del sendero';
      return '';
    }
    function garShow() {
      for (const q of garM) gar.remove(q.m);
      garM = [];
      garTide = S.lot && S.lot.a === 'puerto' ? 1 : 0;
      if (!S.lot || !S.home) {
        soil.count = 0;
        return;
      }
      for (const o of S.gar) {
        const [x, z] = garAt(o),
          y = height(x, z) + (garTide ? tide : 0),
          st = gStage(o.g),
          m = new T.Mesh(semGeo(o.k, st), toon);
        m.castShadow = true;
        m.position.set(x, y + 0.06, z);
        m.rotation.y = S.lot.r + hash(o.x, o.z) * 0.8 - 0.4;
        gar.add(m);
        garM.push({ o, m, st, x, y, z, pop: 1 });
      }
      soil.count = garM.length;
      garSoil();
    }
    function garSoil() {
      garM.forEach((q, i) => {
        soil.setMatrixAt(i, M4.makeTranslation(q.x, q.y, q.z));
        soil.setColorAt(i, C(q.o.w > 0 ? '#6b4630' : '#b98a62'));
      });
      soil.instanceMatrix.needsUpdate = soil.instanceColor.needsUpdate = true;
    }
    const garScale = (q) => {
      const g = q.o.g;
      return q.st === 0 ? 0.7 + g * 2 : q.st === 1 ? 0.55 + (0.45 * (g - 0.28)) / 0.72 : 1;
    };
    // Coordenadas relativas para conservar el jardín si hubo que desplazar el solar.
    function myGarden() {
      if (!S.home || !S.lot) return [];
      return S.gar.slice(0, GMAX).map(o => [o.k, Math.round(o.x * 100) / 100,
        Math.round(o.z * 100) / 100, Math.floor(clamp(o.g) * 100), o.w > 0 ? 1 : 0]);
    }
    const gardens = new Map();
    function syncGardens(rows) {
      if (!Array.isArray(rows)) return;
      const keep = new Set();
      for (const {id, garden} of rows.slice(0, 2)) {
        if (!id || !Array.isArray(garden) || !garden.length || garden.length > GMAX) continue;
        if (!garden.every(row => Array.isArray(row) && row.length === 5 &&
          typeof row[0] === 'string' && Object.hasOwn(SEM, row[0]) &&
          row.slice(1).every(Number.isFinite) && Math.hypot(row[1], row[2]) <= 14.02 &&
          Number.isInteger(row[3]) && row[3] >= 0 && row[3] <= 100 && (row[4] === 0 || row[4] === 1))) continue;
        keep.add(id);
        let entry = gardens.get(id);
        if (!entry) {
          const group = new T.Group(), beds = new T.InstancedMesh(soilG, toon, GMAX);
          beds.frustumCulled = group.visible = false;
          beds.receiveShadow = true;
          group.name = 'neighborGarden';
          group.add(beds);
          scene.add(group);
          noRefl.push(group);
          entry = {group, beds, plants: []};
          gardens.set(id, entry);
        }
        const key = JSON.stringify(garden);
        if (entry.key !== key) {
          entry.key = key;
          entry.rows = garden;
          entry.parcel = null;
        }
      }
      for (const [id, entry] of gardens) if (!keep.has(id)) {
        scene.remove(entry.group);
        const index = noRefl.indexOf(entry.group);
        if (index >= 0) noRefl.splice(index, 1);
        entry.beds.dispose();
        gardens.delete(id);
      }
    }
    function gardenStep() {
      for (const [id, entry] of gardens) {
        const p = neighborHouses.find(q => q.id === id);
        const {group, beds, plants, rows} = entry;
        group.visible = !!p?.g.visible && Math.hypot(pl.x - p.L.x, pl.z - p.L.z) < 95;
        if (!group.visible) continue;
        group.position.y = p.L.a === 'puerto' ? -tide : 0;
        if (entry.parcel !== p) {
          entry.parcel = p;
          let count = 0;
          for (const [k, dx, dz, growth, wet] of rows) {
            const [x, z] = garAt({ x: dx, z: dz }, p.L);
            const y = height(x, z) - group.position.y;
            if (y < 0 || onDeck(x, z) || (S.lot?.a === area && Math.hypot(S.lot.x - x, S.lot.z - z) < 3.5)) continue;
            const g = growth / 100, st = gStage(g), geometry = semGeo(k, st);
            if (!plants[count]) {
              plants[count] = new T.Mesh(geometry, toon);
              group.add(plants[count]);
            }
            const m = plants[count];
            m.geometry = geometry;
            m.position.set(x, y + 0.06, z);
            m.rotation.y = p.L.r + hash(dx, dz) * 0.8 - 0.4;
            m.scale.setScalar(garScale({o:{g}, st}));
            beds.setMatrixAt(count, M4.makeTranslation(x, y, z));
            beds.setColorAt(count++, C(wet ? '#6b4630' : '#b98a62'));
          }
          while (plants.length > count) group.remove(plants.pop());
          beds.count = count;
          beds.instanceMatrix.needsUpdate = true;
          if (beds.instanceColor) beds.instanceColor.needsUpdate = true;
        }
        if (!still && foliageLevel < 3) for (const m of plants) {
          m.rotation.z = Math.sin(U.time.value * 1.5 + m.position.x) * .035;
          m.rotation.x = Math.sin(U.time.value * 1.2 + m.position.z) * .03;
        }
      }
    }
    let garTick = 0;
    function garStep(dt) {
      gardenStep();
      gar.visible = !!S.lot && area === S.lot.a && !obra;
      garRing.visible = false;
      if (!panelOn && mode !== 'title' && mode !== 'foto') {
        garT += dt;
        if (garT > 0.5) {
          const rain = wx === 'lluvia' && S.lot && S.lot.a !== 'hielo';
          let ch = 0;
          for (const q of garM) {
            const o = q.o,
              wet = o.w > 0;
            if (rain) o.w = Math.max(o.w, 60);
            if (o.g < 1) o.g = Math.min(1, o.g + (garT / (SEM[o.k].m * 60)) * (o.w > 0 ? 1 : 0.35));
            o.w = Math.max(0, o.w - garT);
            if (wet !== o.w > 0) ch = 1;
            const st = gStage(o.g);
            if (st !== q.st) {
              q.st = st;
              q.m.geometry = semGeo(o.k, st);
              q.pop = 0;
            }
          }
          if (ch) garSoil();
          garT = 0;
        }
      }
      if (!gar.visible) return;
      gar.position.y = garTide ? -tide : 0;
      const t = U.time.value;
      for (const q of garM) {
        q.pop = Math.min(1, q.pop + dt * 2.4);
        const k = garScale(q) * (1 + Math.sin(q.pop * Math.PI) * 0.25);
        q.m.scale.setScalar(k);
        q.m.rotation.z = Math.sin(t * 1.5 + q.x) * 0.035;
        q.m.rotation.x = Math.sin(t * 1.2 + q.z) * 0.03;
      }
      if (garC && mode === 'play' && !panelOn && !F) {
        garRing.visible = true;
        const [x, z] = garAt(garC);
        garRing.position.set(x, height(x, z) + 0.12, z);
        garRing.material.color.set(garC.q ? '#ffd166' : '#8ff0b8');
      }
    }
    let garC = null;
    const owned = () => Object.keys(SEM).filter((k) => S.seed[k] > 0);
    function garCtx() {
      garC = null;
      if (!S.home || !S.lot || area !== S.lot.a || boatOn || F || obra || mode !== 'play' || pl.v > 5.5) return;
      const L = S.lot,
        hx = pl.x + Math.sin(pl.yaw) * 1.15 - L.x,
        hz = pl.z + Math.cos(pl.yaw) * 1.15 - L.z;
      if (Math.hypot(hx, hz) > 15.5) return;
      // la planta más cercana a donde miras
      let b = null,
        bd = 1.15;
      for (const q of garM) {
        const d = Math.hypot(q.x - L.x - hx, q.z - L.z - hz);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
      if (b) {
        const o = b.o,
          D = SEM[o.k];
        garC = { x: o.x, z: o.z, q: b };
        if (o.g >= 1)
          A = {
            l: D.f ? `Cortar ${o.k === 'rosa' ? 'rosa' : D.n.toLowerCase()}` : `Cosechar ${D.n.toLowerCase()}`,
            f: () => garPick(b),
          };
        else if (!(o.w > 0)) A = { l: 'Regar', f: () => garWater(b) };
        else
          A = {
            l: `${D.n}: ${Math.floor(o.g * 100)} %`,
            f: () => toast(`Le falta${o.g > 0.5 ? ' poco' : ' un rato'}. Está bien regada`),
          };
        B = { l: 'Sacar planta', f: () => garOut(b) };
        return;
      }
      const O = owned();
      if (!O.length || S.gar.length >= GMAX) return;
      const c = Math.cos(L.r),
        n = Math.sin(L.r),
        gx = Math.round((hx * c - hz * n) / 1.2) * 1.2,
        gz = Math.round((hx * n + hz * c) / 1.2) * 1.2;
      if (S.gar.some((o) => Math.hypot(o.x - gx, o.z - gz) < 0.7) || garBad(gx, gz)) return;
      if (!O.includes(S.ssel)) S.ssel = O[0];
      const k = S.ssel,
        sow = { l: `Sembrar ${SEM[k].n.toLowerCase()} (${S.seed[k]})`, f: () => garSow(k, gx, gz) };
      garC = { x: gx, z: gz };
      if (A && A.h) B = sow;
      else {
        A = sow;
        if (O.length > 1 && !(B && /bote/.test(B.l))) B = { l: 'Cambiar semilla', f: semPick };
      }
    }
    function garSow(k, x, z) {
      if (!(S.seed[k] > 0)) return;
      S.seed[k]--;
      const o = { k, x, z, g: 0, w: 0 };
      S.gar.push(o);
      garShow();
      garM[garM.length - 1].pop = 0;
      const q = garM[garM.length - 1];
      splashDust(q.x, q.y, q.z);
      tone(240, 0, 0.1, 0.12, 'triangle', 150);
      save();
      if (S.gar.length === 1)
        say(
          'Tu primera siembra',
          'Riégala para que crezca rápido. Seca también crece, pero mucho más lento. La lluvia riega todo.',
          7,
        );
    }
    function garWater(b) {
      let n = 0;
      for (const q of garM)
        if (Math.hypot(q.x - b.x, q.z - b.z) < 2.6 && q.o.g < 1 && q.o.w < 60) {
          q.o.w = 200;
          n++;
          splashDust(q.x, q.y + 0.3, q.z);
          q.pop = 0.4;
        }
      garSoil();
      plop(0.25);
      tone(700, 0, 0.12, 0.05, 'sine', 420);
      toast(n > 1 ? `Regaste ${n} plantas` : 'Regada');
      save();
    }
    function garPick(b) {
      const o = b.o,
        D = SEM[o.k];
      if (o.g < 1) return;
      let t;
      if (D.cb) {
        S.bait.maiz = (S.bait.maiz || 0) + D.cb;
        t = `${D.cb} × maíz para carnada`;
      } else {
        const n = D.k || 1;
        S.crop[o.k] = (S.crop[o.k] || 0) + n;
        t = `${n} ${n > 1 ? D.p : D.n === 'Rosal' ? 'rosa' : D.n.toLowerCase()} a tu cesta`;
      }
      if (D.re) o.g = D.re;
      else S.gar = S.gar.filter((q) => q !== o);
      garShow();
      splashDust(b.x, b.y + 0.3, b.z);
      tone(660, 0, 0.12, 0.1, 'triangle');
      tone(880, 0.08, 0.2, 0.1, 'triangle');
      toast(t);
      save();
    }
    function garOut(b) {
      const o = b.o;
      S.gar = S.gar.filter((q) => q !== o);
      S.seed[o.k] = (S.seed[o.k] || 0) + 1;
      S.ssel = o.k;
      garShow();
      splashDust(b.x, b.y, b.z);
      tone(200, 0, 0.12, 0.1, 'triangle');
      toast('Guardaste la semilla para sembrarla en otro lugar');
      save();
    }
    // al mudar la casa, lo que no cabe en el terreno nuevo vuelve como semilla
    function garMove() {
      let n = 0;
      S.gar = S.gar.filter((o) => {
        if (!garBad(o.x, o.z)) return 1;
        S.seed[o.k] = (S.seed[o.k] || 0) + 1;
        n++;
        return 0;
      });
      garShow();
      return n;
    }
    const semCv = {};
    function semIco(k) {
      if (semCv[k]) return semCv[k];
      return (semCv[k] = snap3(
        new T.Mesh(semGeo(k, 2), toon),
        k === 'girasol' || k === 'maiz'
          ? 1.9
          : k === 'tomate'
            ? 1.4
            : k === 'calabaza'
              ? 1.05
              : k === 'zanahoria' || k === 'fresa'
                ? 0.8
                : 1,
        k === 'girasol' || k === 'maiz'
          ? 0.9
          : k === 'tomate'
            ? 0.62
            : k === 'calabaza'
              ? 0.35
              : k === 'zanahoria'
                ? 0.28
                : k === 'fresa'
                  ? 0.2
                  : 0.42,
      ));
    }
    function semPick() {
      view = 'sem';
      open(
        hd2('Tus semillas') +
          owned()
            .map(
              (k) =>
                `<div class="row it"><img class="sm" alt="" src="${semIco(k)}"><div><b>${SEM[k].n}: ${S.seed[k]}</b><small>${semTxt(k)}</small></div>${S.ssel === k ? '<span>En la mano</span>' : `<button data-sem="${k}">Usar</button>`}</div>`,
            )
            .join(''),
      );
    }
    const semTxt = (k) => {
      const D = SEM[k],
        m = String(D.m).replace('.', ' min y ').replace('min y 5', 'minutos y medio') + (D.m % 1 ? '' : ' minutos');
      return `Tarda ${m}. ${D.cb ? `Da ${D.cb} carnadas de maíz.` : D.f ? `Adorna, y si la cortas vale ${D.v}. Vuelve a florecer.` : `Da ${D.k || 1}, a ${D.v} cada ${D.k ? 'una' : 'una'}.${D.re ? ' Vuelve a dar.' : ''}`}`;
    };
    const cropTot = () => Object.entries(S.crop).reduce((a, [k, n]) => a + n * SEM[k].v, 0),
      cropRow = () => {
        const t = cropTot();
        return t
          ? `<div class="row"><div><b>De tu jardín</b><small>${Object.entries(S.crop)
              .filter((q) => q[1])
              .map(([k, n]) => `${n} ${n > 1 ? SEM[k].p : SEM[k].n.toLowerCase()}`)
              .join(', ')}</small></div><button data-crop>Vender: ${t}</button></div>`
          : '';
      };
    function semShop() {
      if (!S.jac) {
        S.jac = 1;
        S.seed.margarita = (S.seed.margarita || 0) + 3;
        S.seed.zanahoria = (S.seed.zanahoria || 0) + 2;
        S.ssel = 'margarita';
        save();
        [523, 659, 880].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.1, 'triangle'));
        view = '';
        return open(
          hd2('Jacinta') +
            `<p>“¡Epa! Soy Jacinta. Yo entierro semillas y después se me olvida dónde, así que mejor las vendo.”</p><p>Siembra alrededor de tu casa: camina por tu patio y verás un aro donde puedes sembrar. Riega, espera un rato y cosecha.</p><p>“Toma, estas van por mi cuenta.”</p><button class="big" data-semshop>Tomar 3 margaritas y 2 zanahorias</button>`,
        );
      }
      const y = view === 'semshop' ? $('sheet').scrollTop : 0;
      view = 'semshop';
      open(
        hd2('Semillas de Jacinta') +
          `<p>${S.home ? '“Con agua crecen rápido. Sin agua también, pero con flojera.”' : '“Primero necesitas tu casa. Escoge el lugar en el Mapa y vuelve por semillas.”'} Tienes <b>${S.coins} monedas</b>.</p>${cropRow()}<h3>Flores</h3>` +
          Object.entries(SEM)
            .map(
              ([k, D]) =>
                (k === 'zanahoria' ? '<h3>Para cosechar</h3>' : '') +
                `<div class="row it"><img class="sm" alt="" src="${semIco(k)}"><div><b>${D.n}${S.seed[k] ? `: tienes ${S.seed[k]}` : ''}</b><small>${semTxt(k)}</small></div><button data-seed="${k}" ${S.coins < D.$ ? 'disabled' : ''}>1 por ${D.$}</button></div>`,
            )
            .join(''),
      );
      $('sheet').scrollTop = y;
    }
    /* Puesto de Jacinta, la ñeque */
    const JAC = { x: PRA.x + 15.4, z: PRA.z - 1.2, r: -2.62 },
      JF = { x: JAC.x + Math.sin(JAC.r) * 2.5, z: JAC.z + Math.cos(JAC.r) * 2.5 };
    let jacM = null;
    {
      const W = [],
        wd = '#a8754a',
        w2 = '#7a4a2e';
      W.push(
        P(box(3.8, 0.95, 0.9), wd, 0, 0.47, 0.7),
        P(box(4.1, 0.12, 1.15), '#e9c48f', 0, 1, 0.7),
        P(box(3.8, 2.4, 0.16), '#8fcf8a', 0, 1.2, -1.1),
      );
      for (const q of [-1, 1])
        W.push(
          P(cyl(0.08, 0.08, 2.7, 6), w2, q * 1.95, 1.35, 1.2),
          P(cyl(0.08, 0.08, 2.7, 6), w2, q * 1.95, 1.35, -1.1),
        );
      for (let i = 0; i < 8; i++)
        W.push(
          P(box(0.54, 0.1, 3.1), i % 2 ? '#fff6dc' : '#5cb86a', -1.89 + i * 0.54, 2.78, 0.15, 0.16),
          P(cyl(0.27, 0.27, 0.1, 10), i % 2 ? '#fff6dc' : '#5cb86a', -1.89 + i * 0.54, 2.4, 1.68, Math.PI / 2),
        );
      // macetas, sacos y cajón de verduras
      [
        ['#ff7a6b', -1.5],
        ['#ffd84d', -1.05],
        ['#b78cf2', 1.55],
      ].forEach(([c, x]) => {
        W.push(P(cyl(0.16, 0.12, 0.26, 8), '#d2643f', x, 1.19, 0.75));
        for (let i = 0; i < 5; i++)
          W.push(
            P(
              ball(0.08, 6),
              i % 2 ? c : '#ffffff',
              x + Math.cos(i * 1.26) * 0.11,
              1.46 + 0.05 * (i % 2),
              0.75 + Math.sin(i * 1.26) * 0.11,
            ),
          );
        W.push(P(ball(0.13, 6), '#4fa65a', x, 1.36, 0.75));
      });
      for (const [x, z, c] of [
        [-2.7, 0.9, '#d9b98a'],
        [-2.45, 1.7, '#cfa874'],
      ])
        W.push(
          P(ball(0.42, 9), c, x, 0.34, z, 0, 0, 0, 1, 0.95, 1),
          P(cyl(0.18, 0.26, 0.2, 8), c, x, 0.76, z),
          P(cyl(0.2, 0.2, 0.05, 8), '#a8754a', x, 0.7, z),
        );
      W.push(P(box(1, 0.45, 0.7), '#d29a5e', 2.8, 0.24, 1.2));
      for (let i = 0; i < 5; i++)
        W.push(P(ball(0.16, 7), ['#ff8f2e', '#f0452f', '#6cbf57'][i % 3], 2.45 + i * 0.17, 0.52, 1.1 + 0.14 * (i % 2)));
      W.push(
        P(box(1.9, 0.62, 0.1), '#0d3b46', 0, 3.4, 0.9),
        P(cyl(0.03, 0.03, 0.34, 5), '#8fcf6a', 0, 3.32, 0.98),
        P(ball(0.13, 7), '#8fcf6a', 0.13, 3.5, 0.98, 0, 0, 0.5, 1.4, 0.5, 0.4),
        P(ball(0.13, 7), '#8fcf6a', -0.13, 3.46, 0.98, 0, 0, -0.5, 1.4, 0.5, 0.4),
      );
      const st = mk(W, OUT);
      st.position.set(JAC.x, height(JAC.x, JAC.z) - 0.05, JAC.z);
      st.rotation.y = JAC.r;
      scene.add(st);
      MT = 0;
      const f = '#a8683c',
        f2 = '#c98a52',
        cr = '#f3dcb8',
        B = [
          P(ball(0.42, 14), f, 0, 0.5, 0, 0, 0, 0, 0.95, 1.15, 0.9),
          P(ball(0.3, 12), cr, 0, 0.48, 0.2, 0, 0, 0, 0.9, 1.15, 0.7),
          P(ball(0.34, 14), f2, 0, 1.18, 0.06, 0, 0, 0, 0.95, 0.9, 1.02),
          P(ball(0.17, 10), cr, 0, 1.08, 0.36, 0, 0, 0, 1.05, 0.8, 0.95),
          P(ball(0.055, 8), '#3a2420', 0, 1.16, 0.52),
          P(box(0.36, 0.42, 0.04), '#5cb86a', 0, 0.5, 0.41),
          P(box(0.2, 0.13, 0.05), '#fff6dc', 0, 0.45, 0.43),
        ];
      for (const q of [-1, 1])
        B.push(
          P(ball(0.055, 8), '#22181a', q * 0.16, 1.27, 0.32),
          P(ball(0.018, 5), '#ffffff', q * 0.15, 1.295, 0.37),
          P(ball(0.12, 8), f, q * 0.25, 1.46, -0.04, 0, 0, q * -0.3, 0.8, 1.1, 0.45),
          P(ball(0.075, 8), '#f0b49a', q * 0.25, 1.46, 0.01, 0, 0, q * -0.3, 0.8, 1.1, 0.4),
          P(ball(0.11, 8), f, q * 0.4, 0.62, 0.18, 0, 0, q * 0.6, 0.8, 1.7, 0.8),
          P(ball(0.14, 8), f, q * 0.2, 0.1, 0.1, 0, 0, 0, 0.9, 0.6, 1.4),
        );
      B.push(
        P(cyl(0.5, 0.54, 0.05, 18), '#f1d27a', 0, 1.5, -0.03, -0.1),
        P(cyl(0.24, 0.29, 0.24, 14), '#f1d27a', 0, 1.62, -0.05, -0.1),
        P(cyl(0.295, 0.295, 0.07, 14), '#ff7a6b', 0, 1.55, -0.045, -0.1),
        P(ball(0.07, 6), '#ffd84d', 0.24, 1.6, 0.16),
      );
      jacM = mk(B, OUT);
      const c = Math.cos(JAC.r),
        n = Math.sin(JAC.r),
        jx = JAC.x - 0.1 * n,
        jz = JAC.z - 0.1 * c;
      jacM.position.set(jx, height(jx, jz) + 0.3, jz);
      jacM.rotation.y = JAC.r;
      scene.add(jacM);
      solids.push({ x: JAC.x, z: JAC.z, r: 2.1 });
    }
    /* Muebles: cada uno se dibuja mirando hacia +z, con el origen en el piso o en la pared */
    function peluP(k) {
      const W = [],
        O = (q, c, x = 0, y = 0, z = 0, ...e) => W.push(P(ball(q, 14), c, x, y, z, ...e)),
        ojos = (x, y, z, q = 0.045) => {
          for (const s of [-1, 1])
            (O(q, '#2b2433', s * x, y, z), O(q * 0.35, '#ffffff', s * x + 0.012, y + 0.015, z + q * 0.85));
        };
      if (k === 'oso') {
        O(0.42, '#b9804e', 0, 0.42, 0, 0, 0, 0, 1, 1, 0.9);
        O(0.3, '#e8c79a', 0, 0.4, 0.17, 0, 0, 0, 1, 1, 0.8);
        O(0.34, '#b9804e', 0, 0.98, 0);
        O(0.15, '#e8c79a', 0, 0.92, 0.27);
        O(0.05, '#3a2a22', 0, 0.96, 0.41);
        ojos(0.13, 1.04, 0.28);
        for (const s of [-1, 1]) {
          O(0.12, '#b9804e', s * 0.25, 1.25, 0);
          O(0.07, '#e8c79a', s * 0.25, 1.25, 0.08);
          O(0.15, '#b9804e', s * 0.43, 0.55, 0.12, 0, 0, s * 0.5, 0.8, 1.4, 0.8);
          O(0.19, '#b9804e', s * 0.25, 0.14, 0.28, 0, 0, 0, 0.9, 0.85, 1.1);
          O(0.1, '#e8c79a', s * 0.25, 0.14, 0.45, 0, 0, 0, 1, 1, 0.5);
        }
        W.push(
          P(cone(0.13, 0.2, 4), '#e2473a', -0.13, 0.72, 0.29, 0, 0, -Math.PI / 2),
          P(cone(0.13, 0.2, 4), '#e2473a', 0.13, 0.72, 0.29, 0, 0, Math.PI / 2),
          P(ball(0.06, 8), '#c23a30', 0, 0.72, 0.31),
        );
      }
      if (k === 'pato') {
        O(0.42, '#ffd23f', 0, 0.4, -0.05, 0, 0, 0, 1, 0.92, 1.15);
        O(0.3, '#ffd23f', 0, 0.88, 0.18);
        W.push(P(ball(0.15, 10), '#ff8a2b', 0, 0.83, 0.46, 0, 0, 0, 1.1, 0.4, 1));
        ojos(0.12, 0.95, 0.41);
        for (const s of [-1, 1])
          (O(0.2, '#f2b92e', s * 0.38, 0.44, -0.05, 0, 0, s * 0.3, 0.4, 0.8, 1.2),
            O(0.13, '#ff8a2b', s * 0.2, 0.07, 0.3, 0, 0, 0, 1, 0.4, 1.4));
        W.push(P(cone(0.14, 0.3, 8), '#ffd23f', 0, 0.58, -0.52, -0.9));
      }
      if (k === 'pulpon') {
        O(0.42, '#9a7be0', 0, 0.68, 0, 0, 0, 0, 1, 1.08, 1);
        ojos(0.15, 0.72, 0.37, 0.06);
        W.push(P(new T.TorusGeometry(0.08, 0.02, 6, 12, Math.PI), '#5a3f9c', 0, 0.6, 0.4, 0, 0, Math.PI));
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          for (let j = 0; j < 4; j++)
            O(
              0.15 - 0.024 * j,
              j % 2 ? '#8a69d6' : '#9a7be0',
              Math.sin(a) * (0.26 + j * 0.11),
              0.24 - j * 0.05 + (j === 3 ? 0.05 : 0),
              Math.cos(a) * (0.26 + j * 0.11),
            );
        }
      }
      if (k === 'cerdo') {
        O(0.38, '#ff9fb5', 0, 0.42, -0.05, 0, 0, 0, 1, 0.95, 1.2);
        O(0.27, '#ff9fb5', 0, 0.55, 0.4);
        W.push(P(cyl(0.12, 0.13, 0.1, 14), '#ff7f9d', 0, 0.5, 0.66, Math.PI / 2));
        for (const s of [-1, 1]) {
          O(0.025, '#a83a5a', s * 0.045, 0.5, 0.72);
          W.push(P(cone(0.1, 0.17, 4), '#ff7f9d', s * 0.17, 0.8, 0.36, 0.3, 0, -s * 0.3));
          for (const z of [-0.28, 0.22]) W.push(P(cyl(0.09, 0.08, 0.2, 8), '#ff8faa', s * 0.2, 0.1, z));
        }
        ojos(0.11, 0.64, 0.6, 0.035);
        W.push(P(new T.TorusGeometry(0.07, 0.022, 6, 12), '#ff7f9d', 0, 0.52, -0.5));
      }
      if (k === 'uni') {
        O(0.38, '#ffffff', 0, 0.62, -0.1, 0, 0, 0, 0.9, 0.9, 1.3);
        O(0.2, '#ffffff', 0, 0.95, 0.3, 0.5, 0, 0, 0.9, 1.5, 0.9);
        O(0.24, '#ffffff', 0, 1.25, 0.42, 0, 0, 0, 0.9, 0.95, 1.2);
        O(0.14, '#ffd9e8', 0, 1.17, 0.66);
        ojos(0.15, 1.3, 0.55, 0.045);
        W.push(P(cone(0.07, 0.4, 9), '#ffd166', 0, 1.6, 0.5, 0.35));
        for (const s of [-1, 1]) {
          W.push(P(cone(0.07, 0.18, 5), '#ffffff', s * 0.14, 1.5, 0.36));
          for (const z of [-0.38, 0.16])
            W.push(
              P(cyl(0.1, 0.09, 0.42, 8), '#ffffff', s * 0.19, 0.24, z),
              P(cyl(0.1, 0.1, 0.09, 8), '#ff9ecb', s * 0.19, 0.05, z),
            );
        }
        ['#ff6f91', '#ffd84d', '#5fd6c9', '#8a62d6', '#ff9ecb'].forEach((c, i) => {
          O(0.12, c, 0, 1.48 - i * 0.15, 0.2 - i * 0.09);
          O(0.11, c, 0, 0.78 - i * 0.1, -0.58 - i * 0.06);
        });
      }
      return W;
    }
    function muParts(k) {
      if (DECO[k].pel) return [peluP(k), []];
      const W = [],
        gl = [],
        wd = '#a8754a',
        w2 = '#7a4a2e',
        B = (w, h, d, c, x = 0, y = 0, z = 0, ...q) => W.push(P(box(w, h, d), c, x, y, z, ...q)),
        Y = (a, b, h, c, x = 0, y = 0, z = 0, ...q) => W.push(P(cyl(a, b, h, 14), c, x, y, z, ...q)),
        O = (q, c, x = 0, y = 0, z = 0, ...e) => W.push(P(ball(q, 12), c, x, y, z, ...e));
      if (k === 'cama') {
        B(2, 0.42, 2.9, wd, 0, 0.25);
        B(1.9, 0.3, 2.75, '#fff6dc', 0, 0.55);
        B(1.96, 0.32, 1.8, '#5cb8c4', 0, 0.58, 0.5);
        B(1.96, 0.34, 0.3, '#ffd166', 0, 0.58, -0.35);
        O(0.4, '#ffffff', 0, 0.78, -1.02, 0, 0, 0, 1.6, 0.4, 0.75);
        B(2.1, 1.2, 0.14, w2, 0, 0.7, -1.43);
        B(2.09, 0.09, 0.145, wd, 0, 1.26, -1.43);
        for (const s of [-1, 1]) {
          O(0.078, '#dda451', s * 0.951, 1.256, -1.425);
          B(0.035, 0.018, 1.508, '#c9f3df', s * 0.836, 0.742, 0.591);
          B(1.948, 0.015, 0.036, '#fff3cd', 0, 0.752, -0.35 + s * 0.108);
        }
        for (let i = -2; i <= 2; i++) {
          B(0.279, 0.02, 0.279, '#2f8694', i * 0.305, 0.739, 0.58, 0, Math.PI / 4);
          B(0.164, 0.024, 0.164, i % 2 ? '#ffcc65' : '#fff6dc', i * 0.305, 0.741, 0.58, 0, Math.PI / 4);
          B(0.053, 0.026, 0.053, '#e1784c', i * 0.305, 0.745, 0.58, 0, Math.PI / 4);
          B(0.14, 0.295, 0.048, '#ae7642', i * 0.33, 1.052, -1.347);
        }
        B(1.958, 0.054, 0.17, '#307a8b', 0, 0.736, 1.27);
        for (let i = -6; i <= 6; i++) B(0.038, 0.147, 0.042, '#ffedc2', i * 0.14, 0.686, 1.396);
      }
      if (k === 'mesita') {
        B(0.7, 0.68, 0.6, wd, 0, 0.34);
        B(0.56, 0.22, 0.04, '#c98b4e', 0, 0.45, 0.31);
        O(0.04, '#ffd166', 0, 0.45, 0.35);
        Y(0.1, 0.13, 0.05, '#fff6dc', 0, 0.71);
        Y(0.03, 0.03, 0.22, w2, 0, 0.82);
        gl.push(P(cyl(0.1, 0.17, 0.2, 12), '#ffe9a8', 0, 1, 0));
      }
      if (k === 'alfombra') {
        const g = new T.CylinderGeometry(1.8, 1.8, 0.04, 28);
        W.push(
          P(g, '#2f7f8f', 0, 0.02, 0, 0, 0, 0, 1.25, 1, 1),
          P(g, '#fff6dc', 0, 0.026, 0, 0, 0, 0, 1.02, 1, 0.82),
          P(g, '#ff6a4d', 0, 0.032, 0, 0, 0, 0, 0.8, 1, 0.64),
          P(g, '#ffd166', 0, 0.038, 0, 0, 0, 0, 0.4, 1, 0.32),
        );
      }
      if (k === 'alfombra2') {
        B(2.6, 0.04, 1.8, '#2f5f9c', 0, 0.02);
        B(2.3, 0.045, 1.5, '#cfe4f5', 0, 0.022);
        B(2, 0.05, 1.2, '#2f86c9', 0, 0.024);
        for (let i = 0; i < 9; i++)
          for (const q of [-1, 1]) B(0.05, 0.03, 0.16, '#fff6dc', -1.2 + i * 0.3, 0.015, q * 0.97);
      }
      if (k === 'planta') {
        Y(0.3, 0.22, 0.5, '#e2583e', 0, 0.25);
        Y(0.05, 0.07, 0.9, '#98704c', 0, 0.9);
        for (let i = 0; i < 7; i++)
          O(
            0.3,
            i % 2 ? '#4fa65a' : '#6cbf57',
            Math.cos(i * 0.9) * 0.38,
            1.42,
            Math.sin(i * 0.9) * 0.38,
            Math.sin(i * 0.9) * 0.5,
            -i * 0.9,
            -0.35,
            1.3,
            0.12,
            0.42,
          );
      }
      if (k === 'cactus') {
        Y(0.24, 0.18, 0.36, '#ffd166', 0, 0.18);
        O(0.2, '#3f9560', 0, 0.7, 0, 0, 0, 0, 1, 2, 1);
        O(0.1, '#4fa65a', 0.24, 0.75, 0, 0, 0, -0.5, 1, 1.9, 1);
        O(0.1, '#4fa65a', -0.23, 0.62, 0, 0, 0, 0.6, 1, 1.7, 1);
        O(0.07, '#f08cb0', 0, 1.12, 0);
      }
      if (k === 'camita') {
        W.push(P(new T.TorusGeometry(0.48, 0.14, 8, 20), '#8a62d6', 0, 0.14, 0, Math.PI / 2));
        Y(0.46, 0.46, 0.1, '#e9d2ff', 0, 0.08);
        O(0.122, '#af85d1', 0, 0.127, 0.043, 0, 0, 0, 1, 0.087, 0.78);
        for (const i of [-1, 0, 1])
          O(0.056, '#af85d1', 0.12 * i, 0.13, -0.126 + Math.abs(i) * 0.041, 0, 0, 0, 0.83, 0.12, 1);
      }
      if (k === 'sillon' || k === 'butaca') {
        const w = k === 'sillon' ? 1.9 : 0.85,
          c = k === 'sillon' ? ['#e8875a', '#d9703f'] : ['#5cb8c4', '#3f9aa8'];
        B(w, 0.42, 0.9, c[0], 0, 0.35);
        B(w, 0.85, 0.28, c[1], 0, 0.78, -0.38);
        for (const q of [-1, 1]) {
          B(0.26, 0.62, 0.95, c[1], q * (w / 2), 0.5);
          O(0.06, w2, q * (w / 2 - 0.05), 0.06, 0.35);
          O(0.127, c[1], q * (w / 2), 0.794, 0, 0, 0, 0, 1, 0.81, 3.72);
        }
        O(0.114, c[0], 0, 0.552, 0.108, 0, 0, 0, w * 4, 0.75, 3.06);
        if (k === 'sillon') {
          for (const s of [-1, 1]) {
            O(0.267, s < 0 ? '#ffd166' : '#5cb8c4', s * 0.53, 0.798, -0.144, -0.31, 0, s * 0.24, 1.13, 0.94, 0.48);
            O(0.044, '#fff6dc', s * 0.53, 0.834, -0.031, 0, 0, 0, 1, 1, 0.45);
          }
        } else B(0.45, 0.36, 0.14, '#fff6dc', 0, 0.74, -0.17, -0.3);
      }
      if (k === 'mesa') {
        Y(0.85, 0.85, 0.1, wd, 0, 0.85);
        Y(0.1, 0.14, 0.8, w2, 0, 0.42);
        Y(0.4, 0.45, 0.08, w2, 0, 0.04);
        Y(0.1, 0.08, 0.16, '#ff6a4d', -0.32, 0.98, 0.05);
        Y(0.1, 0.08, 0.16, '#5cb8c4', 0.32, 0.98, 0.12);
        Y(0.09, 0.12, 0.26, '#fff6dc', 0, 1.03, -0.15);
        O(0.1, '#f08cb0', 0, 1.27, -0.15);
      }
      if (k === 'silla') {
        B(0.58, 0.09, 0.58, '#c98b4e', 0, 0.5);
        B(0.58, 0.72, 0.08, '#c98b4e', 0, 0.9, -0.26);
        for (const a of [-1, 1]) for (const b of [-1, 1]) Y(0.04, 0.04, 0.48, w2, a * 0.23, 0.24, b * 0.23);
      }
      if (k === 'libros') {
        B(1.9, 2.3, 0.42, w2, 0, 1.15);
        for (let y = 0; y < 3; y++)
          for (let i = 0; i < 8; i++)
            B(
              0.16,
              0.42 + 0.1 * ((i * y + i) % 3),
              0.3,
              ['#e2473a', '#2f86c9', '#ffd166', '#3f9560', '#fff6dc', '#8a62d6'][(i + y * 2) % 6],
              -0.75 + i * 0.215,
              0.42 + y * 0.72,
              0.12,
            );
      }
      if (k === 'comoda') {
        B(1.6, 0.95, 0.55, wd, 0, 0.5);
        for (const x of [-0.4, 0.4])
          for (const y of [0.32, 0.68]) {
            B(0.7, 0.3, 0.04, '#c98b4e', x, y, 0.28);
            O(0.04, '#ffd166', x, y, 0.32);
          }
        B(0.6, 0.36, 0.28, '#c9523a', 0.25, 1.16);
        Y(0.1, 0.1, 0.03, '#fff6dc', 0.12, 1.16, 0.15, Math.PI / 2);
        B(0.18, 0.1, 0.03, '#ffd166', 0.4, 1.2, 0.15);
        Y(0.01, 0.01, 0.45, '#dfe8ec', 0.48, 1.55, -0.05, 0, 0, -0.4);
        Y(0.12, 0.08, 0.2, '#5cb8c4', -0.5, 1.08);
        O(0.14, '#6cbf57', -0.5, 1.28);
      }
      if (k === 'cocina') {
        B(2.6, 0.9, 0.75, '#fff0d2', 0, 0.47);
        B(2.66, 0.1, 0.8, '#7d8896', 0, 0.95);
        for (const x of [-0.95, -0.3]) B(0.55, 0.6, 0.04, '#5cb8c4', x, 0.45, 0.38);
        B(0.95, 0.62, 0.05, '#3a4048', 0.75, 0.47, 0.38);
        B(0.7, 0.34, 0.06, '#ff9a4d', 0.75, 0.42, 0.4);
        Y(0.17, 0.17, 0.03, '#22282e', 0.52, 1.02, -0.1);
        Y(0.17, 0.17, 0.03, '#22282e', 0.98, 1.02, -0.1);
        Y(0.17, 0.15, 0.24, '#e2473a', 0.98, 1.15, -0.1);
        B(0.7, 0.04, 0.42, '#c5d0d6', -0.6, 1.01);
        Y(0.025, 0.025, 0.34, '#c5d0d6', -0.6, 1.16, -0.25);
        B(0.04, 0.04, 0.2, '#c5d0d6', -0.6, 1.33, -0.17);
        B(2.6, 0.5, 0.06, '#cfe9ee', 0, 1.27, -0.36);
      }
      if (k === 'chimenea') {
        B(1.9, 1.6, 0.7, '#a39db0', 0, 0.8);
        B(1.1, 0.95, 0.74, '#2a2226', 0, 0.5, 0.01);
        B(2.2, 0.16, 0.95, w2, 0, 1.66, 0.1);
        B(1.2, 2, 0.5, '#b1abbd', 0, 2.7, -0.13);
        Y(0.09, 0.09, 0.8, w2, 0, 0.14, 0.2, 0, 0, Math.PI / 2);
        Y(0.09, 0.09, 0.7, wd, 0, 0.26, 0.15, 0, 0.4, Math.PI / 2);
        for (let j = 0; j < 5; j++)
          for (const s of [-1, 1])
            B(0.345, 0.274, 0.06, j % 2 ? '#c4a691' : '#c9b7ab', s * 0.748, 0.166 + j * 0.305, 0.364);
        for (let j = -2; j <= 2; j++)
          B(0.205, 0.35, 0.098, '#e2c5a6', j * 0.214, 1.212 - 0.022 * j * j, 0.363, 0, 0, -j * 0.184);
        for (const s of [-1, 1]) {
          Y(0.071, 0.078, 0.198, '#fff6dc', s * 0.84, 1.831, 0.22);
          gl.push(P(ball(0.043, 6), '#ffd45d', s * 0.84, 1.978, 0.22, 0, 0, 0, 0.78, 1.52, 0.78));
        }
      }
      if (k === 'lampara') {
        Y(0.26, 0.3, 0.12, '#fff6dc', 0, 0.06);
        for (let i = 0; i < 4; i++)
          Y(0.17 - i * 0.015, 0.185 - i * 0.015, 0.38, i % 2 ? '#ff6a4d' : '#fff6dc', 0, 0.3 + i * 0.38);
        W.push(P(cone(0.24, 0.24, 12), '#0d3b46', 0, 2.12, 0));
        gl.push(P(cyl(0.14, 0.14, 0.26, 12), '#ffe9a8', 0, 1.86, 0));
      }
      if (k === 'barril') {
        Y(0.38, 0.38, 0.95, wd, 0, 0.48);
        Y(0.41, 0.41, 0.1, '#2f4a52', 0, 0.25);
        Y(0.41, 0.41, 0.1, '#2f4a52', 0, 0.72);
        Y(0.33, 0.33, 0.04, '#c98b4e', 0, 0.97);
      }
      if (k === 'cofre') {
        B(1.05, 0.42, 0.65, wd, 0, 0.21);
        W.push(P(cyl(0.33, 0.33, 1.05, 14), '#b17c4d', 0, 0.42, 0, 0, 0, Math.PI / 2));
        for (const x of [-0.35, 0.35]) {
          B(0.1, 0.44, 0.68, '#ffd166', x, 0.22);
          W.push(P(cyl(0.345, 0.345, 0.1, 14), '#ffd166', x, 0.42, 0, 0, 0, Math.PI / 2));
        }
        B(0.16, 0.2, 0.06, '#ffd166', 0, 0.42, 0.34);
      }
      if (k === 'guirnalda') {
        for (let i = 0; i < 15; i++)
          gl.push(
            P(
              ball(0.07, 8),
              ['#ffd166', '#ff8a6b', '#8ff0d0', '#fff6dc'][i % 4],
              -2.1 + i * 0.3,
              0.15 - Math.abs(Math.sin(i * 0.45)) * 0.3,
              0.08,
            ),
          );
        Y(0.012, 0.012, 4.2, w2, 0, 0.12, 0.05, 0, 0, Math.PI / 2);
      }
      if (k === 'cuadro') {
        B(1.5, 1, 0.08, w2, 0, 0, 0.04);
        B(1.32, 0.82, 0.09, '#a9dcea', 0, 0, 0.045);
        B(1.32, 0.3, 0.095, '#3fa9b9', 0, -0.26, 0.046);
        for (const [x, q, c] of [
          [-0.35, 0.26, '#8f97ad'],
          [0.05, 0.34, '#a4abc0'],
          [0.42, 0.24, '#8f97ad'],
        ])
          W.push(P(cone(q, q * 1.3, 4), c, x, -0.02, 0.07, 0, 0.78, 0, 1, 1, 0.12));
        O(0.09, '#ffd166', 0.42, 0.25, 0.08, 0, 0, 0, 1, 1, 0.2);
        O(0.12, '#f59bb8', -0.42, -0.06, 0.1, 0, 0, 0, 1.2, 0.8, 0.2);
      }
      if (k === 'timon') {
        W.push(P(new T.TorusGeometry(0.38, 0.06, 8, 24), wd, 0, 0, 0.08));
        for (let i = 0; i < 4; i++) W.push(P(cyl(0.03, 0.03, 1.08, 7), w2, 0, 0, 0.08, 0, 0, (i * Math.PI) / 4));
        O(0.11, '#ffd166', 0, 0, 0.1, 0, 0, 0, 1, 1, 0.6);
      }
      if (k === 'salvavidas') {
        W.push(P(new T.TorusGeometry(0.33, 0.13, 10, 26), '#fff6dc', 0, 0, 0.13));
        for (let i = 0; i < 4; i++)
          W.push(P(new T.TorusGeometry(0.33, 0.136, 10, 8, 0.5), '#ff5a4d', 0, 0, 0.13, 0, 0, (i * Math.PI) / 2 + 0.5));
      }
      if (k === 'recuerdo') {
        B(1.8,1.26,.12,w2,0,0,.055);
        B(1.71,1.17,.07,'#dca356',0,0,.1);
        B(1.64,1.1,.04,'#fff7e6',0,0,.13);
      }
      if (k === 'ventana') {
        B(1.9, 1.5, 0.1, '#fff6dc', 0, 0, 0.05);
        B(0.057, 1.32, 0.053, '#fff1ca', 0, 0, 0.137);
        B(1.73, 0.054, 0.049, '#fff1ca', 0, -0.09, 0.138);
        B(1.97, 0.091, 0.281, wd, 0, -0.723, 0.134);
        for (const q of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const shade = i === 1 ? '#f19362' : '#d6664e';
            O(0.09, shade, q * (0.674 + i * 0.094), 0.299, 0.166, 0, 0, q * 0.187, 1.16, 6.17, 0.88);
            O(0.09, shade, q * (0.709 + i * 0.087), -0.43, 0.179, 0, 0, -q * 0.17, 1.08, 3.49, 0.81);
          }
          B(0.308, 0.084, 0.12, '#ffce74', q * 0.817, -0.169, 0.201);
        }
        B(2, 0.082, 0.14, w2, 0, 0.768, 0.1);
      }
      if (k === 'abuelo' || k === 'reina' || k === 'marlin') {
        B(1.9, 0.95, 0.1, w2, 0, 0, 0.05);
        B(0.8, 0.16, 0.03, '#ffd166', 0, -0.36, 0.115);
      }
      if (k === 'retrato') {
        B(1.9, 1.25, 0.08, w2, 0, 0, 0.04);
        B(1.7, 1.05, 0.1, '#a9d9ee', 0, 0, 0.045);
        B(1.7, 0.4, 0.11, '#8fcf6a', 0, -0.33, 0.046);
        [
          ['#d79a72', '#9a7be0'],
          ['#c98a5e', '#5cb8c4'],
          ['#f0bd98', '#3f9560'],
          ['#a86b45', '#ffd166'],
          ['#8d5938', '#274b6b'],
        ].forEach(([a, b], i) => {
          O(0.11, a, -0.62 + i * 0.31, 0.07, 0.11, 0, 0, 0, 1, 1, 0.4);
          O(0.14, b, -0.62 + i * 0.31, -0.15, 0.11, 0, 0, 0, 1, 1.1, 0.4);
        });
      }
      return [W, gl];
    }
    const glM = new T.MeshBasicMaterial({ vertexColors: true });
    // Una única ilustración para todas las ventanas. Se redibuja al cambiar la
    // luz, el lugar o el clima, también cuando el jugador adelanta la hora.
    let windowView, windowScene = '';
    function paintWindow() {
      const place = visit?.house.a || S.lot?.a || 'lago',
        night = isNight(),
        dusk = !night && (S.hour > 17 || S.hour < 7),
        snow = place === 'hielo',
        key = [place, night, dusk, wx].join('/');
      if (windowScene === key) return;
      windowScene = key;
      if (!windowView) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 192;
        const texture = new T.CanvasTexture(canvas);
        texture.colorSpace = T.SRGBColorSpace;
        windowView = new T.MeshBasicMaterial({ map: texture });
      }
      const ctx = windowView.map.image.getContext('2d'),
        path = (color, pts) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          pts.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.closePath();
          ctx.fill();
        },
        sky = ctx.createLinearGradient(0, 0, 0, 122);
      sky.addColorStop(0, night ? '#25306b' : dusk ? '#d17577' : wx === 'lluvia' ? '#749db8' : '#67c1eb');
      sky.addColorStop(1, night ? '#6781ac' : dusk ? '#ffcd87' : '#e8f5ee');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = night ? '#fbefdb' : '#fff3bd';
      ctx.beginPath();
      ctx.arc(166, dusk ? 85 : 49, night ? 13 : 19, 0, TAU);
      ctx.fill();
      if (night) for (let i = 0; i < 27; i++) ctx.fillRect((i * 73) % 254, (i * 37) % 78, 2, 2);
      for (const [x, y] of [[18, 32], [85, 64], [215, 45]]) {
        path(night ? '#404d77' : snow ? '#91bcd9' : '#74aaa9', [[x - 82, 122], [x, y], [x + 106, 122]]);
        if (snow) path(night ? '#a5bce1' : '#f0f9ff', [[x - 23, y + 24], [x, y], [x + 27, y + 23], [x, y + 16]]);
      }
      ctx.fillStyle = night ? '#254c70' : dusk ? '#ba8c87' : '#50aabc';
      ctx.fillRect(0, 116, 256, 76);
      ctx.fillStyle = night ? '#7999bf' : '#ffebc0';
      for (let i = 0; i < 19; i++) ctx.fillRect((i * 69) % 240, 121 + (i * 13) % 68, 9 + (i * 3) % 22, 2);
      if (place === 'puerto') {
        path('#724742', [[53, 154], [115, 154], [105, 163], [66, 163]]);
        path('#fff2cb', [[83, 97], [83, 150], [53, 150]]);
        path('#e16a50', [[87, 107], [87, 150], [109, 150]]);
      } else {
        for (const [x, y] of [[38, 76], [79, 122], [225, 69]])
          for (let i = 0; i < 4; i++) {
            const w = 19 + i * 6, top = y + i * 20;
            path(night ? '#1c3554' : snow ? '#468492' : '#31776b', [[x - w, top + 61], [x, top], [x + w, top + 61]]);
          }
      }
      windowView.map.needsUpdate = true;
    }
    function muMesh(k, live) {
      MT = 1;
      const r = muMesh0(k, live);
      MT = 0;
      return r;
    }
    function muMesh0(k, live) {
      const g = new T.Group(),
        [W, gl] = muParts(k);
      if (W.length) g.add(mk(W, 0));
      if (gl.length) g.add(new T.Mesh(merge(gl), glM));
      if (k === 'recuerdo') {
        const print = new T.Mesh(new T.PlaneGeometry(1.52,.98), memoryMaterial());
        print.position.z=.16;
        g.add(print);
      }
      if (k === 'ventana') {
        paintWindow();
        const view = new T.Mesh(new T.PlaneGeometry(1.65, 1.28), windowView);
        view.position.z = 0.11;
        g.add(view);
      }
      if (k === 'acuario' || k === 'grande') tank(g, k === 'grande', live);
      if (k === 'chimenea') {
        const f = fire.clone();
        f.traverse((o) => (o.userData.keep = 1));
        f.position.set(0, 0.12, 0.18);
        f.scale.setScalar(0.85);
        g.add(f);
        if (live) hFire = f;
      }
      if (DECO[k].si && k !== 'retrato' && !DECO[k].pel) {
        MT = 0;
        const m = fishMesh(byId(k));
        m.scale.setScalar(k === 'marlin' ? 1.05 : 1.15);
        m.position.set(0, 0.1, 0.26);
        g.add(m);
      }
      return g;
    }
    function tank(g, big, live) {
      const W = [],
        w2 = '#7a4a2e',
        wd = '#a8754a',
        aw = big ? 4.5 : 2.6,
        ah = big ? 1.7 : 1.25,
        ay = 0.85;
      W.push(
        P(box(aw + 0.1, 0.85, 1.15), w2, 0, 0.42, 0),
        P(box(aw + 0.2, 0.1, 1.25), wd, 0, 0.86, 0),
        P(box(aw, 0.12, 1), '#e9cf9a', 0, ay + 0.1, 0),
        P(box(aw + 0.1, 0.1, 1.12), '#22505c', 0, ay + ah + 0.08, 0),
      );
      for (const a of [-1, 1])
        for (const b of [-1, 1]) W.push(P(box(0.06, ah, 0.06), '#22505c', (a * aw) / 2, ay + ah / 2 + 0.05, b * 0.52));
      for (let i = 0; i < (big ? 9 : 5); i++) {
        const x = -aw / 2 + 0.3 + (i * (aw - 0.6)) / (big ? 8 : 4);
        W.push(
          P(
            cone(0.05, 0.45 + 0.3 * (i % 3), 5),
            i % 2 ? '#4fa65a' : '#7fc65a',
            x,
            ay + 0.36 + 0.15 * (i % 3),
            -0.2 + 0.1 * (i % 2),
          ),
          P(ball(0.09, 8), ['#ff8f6b', '#a7a4b8', '#8a5cf0'][i % 3], x + 0.18, ay + 0.18, 0.15, 0, 0, 0, 1.3, 0.7, 1),
        );
      }
      W.push(
        ...at(
          [P(cyl(0.16, 0.2, 0.3, 8), '#d9c7a4', 0, 0, 0), P(cone(0.2, 0.2, 8), '#ff6a4d', 0, 0.24, 0)],
          aw * 0.28,
          ay + 0.3,
          -0.05,
        ),
      );
      g.add(mk(W, 0));
      const tk = new T.Mesh(
        box(aw, ah, 1.02),
        new T.MeshBasicMaterial({ color: 0x4fc4e0, transparent: true, opacity: 0.24, depthWrite: false }),
      );
      tk.position.set(0, ay + ah / 2 + 0.06, 0);
      tk.renderOrder = 5;
      g.add(tk);
      const back = new T.Mesh(
        new T.PlaneGeometry(aw, ah),
        new T.MeshBasicMaterial({ color: 0x1f7f9c, side: T.DoubleSide }),
      );
      back.position.set(0, ay + ah / 2 + 0.06, -0.51);
      g.add(back);
      if (!live) return;
      const L = visit ? visit.house.aq.slice(0, big ? 14 : 6) : aquariumList(big ? 14 : 6);
      L.forEach((id, i) => {
        const f = byId(id),
          m = fishMesh(f),
          k = clamp(0.2 + f.cm[1] / 520, 0.22, 0.62) * (big ? 1 : 0.85);
        m.scale.setScalar(k);
        g.add(m);
        aqF.push({
          m,
          k,
          w: aw / 2 - 0.12 - k * 0.62,
          y: ay + 0.35 + (ah - 0.55) * ((i * 0.618) % 1),
          z: (((i * 0.37) % 1) - 0.5) * 0.5,
          p: i * 1.7,
          v: 0.25 + hash(i, 3) * 0.28,
        });
      });
      for (let i = 0; i < 7; i++) {
        const b = new T.Mesh(ball(0.025, 6), new T.MeshBasicMaterial({ color: 0xe8fbff }));
        g.add(b);
        aqF.push({ b, x: aw * 0.28, y: ay + 0.5, h: ah - 0.4, p: i / 7 });
      }
    }
    let hItems = [],
      hShell = null;
    const muRect = (o) => {
      const D = DECO[o.k],
        c = Math.abs(Math.cos(o.r)),
        n = Math.abs(Math.sin(o.r)),
        w = (D.w * c + D.d * n) / 2,
        d = (D.w * n + D.d * c) / 2;
      return [o.x - w, o.z - d, o.x + w, o.z + d];
    };
    const reSol = () => {
      hSol = furnishing().mu.filter((o) => !DECO[o.k].p && !DECO[o.k].f && o.k !== 'camita').map(muRect);
    };
    const putMu = (g, o) => {
      g.position.set(o.x, DECO[o.k].p ? o.y : 0, o.z);
      g.rotation.y = o.r;
    };
    const drop = (g) => {
      home.remove(g);
      g.traverse((o) => {
        if (o.geometry && !o.userData.keep) o.geometry.dispose();
      });
    };
    function buildShell() {
      MT = 1;
      buildShell0();
      MT = 0;
    }
    function buildShell0() {
      if (hShell) drop(hShell);
      hShell = new T.Group();
      const W = [],
        fc = FLOORS[furnishing().floor] || FLOORS.roble,
        wc = WALLS[furnishing().wall] || WALLS.crema,
        w2 = '#7a4a2e',
        wl = (w, h, x, y, z, ry) => P(new T.PlaneGeometry(w, h), wc, x, y, z, 0, ry);
      for (let i = 0; i < 16; i++)
        W.push(
          P(
            box(0.68, 0.12, 9),
            C(fc)
              .multiplyScalar(i % 2 ? 1 : 0.93)
              .getStyle(),
            -5.2 + i * 0.69,
            -0.06,
            0,
          ),
        );
      W.push(
        wl(11, 3.7, 0, 1.85, -4.5, 0),
        wl(9, 3.7, -5.5, 1.85, 0, Math.PI / 2),
        wl(9, 3.7, 5.5, 1.85, 0, -Math.PI / 2),
        P(box(11, 0.28, 0.07), '#fff6dc', 0, 0.14, -4.46),
        P(box(0.07, 0.28, 9), '#fff6dc', -5.46, 0.14, 0),
        P(box(0.07, 0.28, 9), '#fff6dc', 5.46, 0.14, 0),
        P(box(11.1, 0.16, 0.16), w2, 0, 3.7, -4.5),
        P(box(0.16, 0.16, 9), w2, -5.5, 3.7, 0),
        P(box(0.16, 0.16, 9), w2, 5.5, 3.7, 0),
        P(box(1.7, 0.05, 0.9), '#e2583e', 0, 0.03, 3.95),
        P(box(1.4, 0.055, 0.6), '#ffd166', 0, 0.032, 3.95),
      );
      // Friso, uniones de las tablas y una guirnalda de luces al fondo.
      const bulbs = [];
      for (let i = 0; i < 16; i++) {
        const x = -5.2 + i * 0.69;
        for (let j = 0; j < 3; j++) {
          const z = -4.3 + (i * 1.69) % 3 + j * 3;
          W.push(P(box(0.672, 0.005, 0.013), w2, x, 0.001, z));
        }
      }
      for (const s of [-1, 1]) {
        W.push(
          P(box(0.11, 0.064, 9), w2, s * 5.446, 0.302, 0),
          P(box(0.139, 3.68, 0.151), w2, s * 5.463, 1.84, -4.455),
          P(box(0.105, 0.096, 9), '#c48a55', s * 5.443, 3.581, 0),
        );
      }
      W.push(P(box(11, 0.064, 0.11), w2, 0, 0.302, -4.446));
      for (let i = 0; i < 22; i++) {
        const x = i * 0.48 - 5.04,
          y = 3.579 - Math.abs(Math.sin(i * Math.PI / 10.5)) * 0.193;
        if (i < 21) {
          const next = 3.579 - Math.abs(Math.sin((i + 1) * Math.PI / 10.5)) * 0.193;
          W.push(P(box(0.49, 0.019, 0.02), w2, x + 0.24, (y + next) / 2, -4.31, 0, 0, Math.atan2(next - y, 0.48)));
        }
        W.push(P(cyl(0.031, 0.035, 0.072, 6), w2, x, y - 0.029, -4.31));
        bulbs.push(P(ball(0.054, 7), ['#ffda91', '#fff1c4', '#ffb782'][i % 3], x, y - 0.101, -4.31, 0, 0, 0, 1, 1.34, 1));
      }
      hShell.add(mk(W, 0), new T.Mesh(merge(bulbs), glM));
      for (const [q, c, y] of [
        [60, 0x17424c, -0.14],
        [8.5, 0x1f5560, -0.13],
      ]) {
        const m = new T.Mesh(new T.CircleGeometry(q, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c }));
        m.position.y = y;
        hShell.add(m);
      }
      home.add(hShell);
    }
    function buildHome() {
      if (!visit) migrateHome();
      buildShell();
      for (const q of hItems) drop(q.g);
      hItems = [];
      aqF = [];
      hFire = null;
      for (const o of furnishing().mu) {
        if (!DECO[o.k]) continue;
        const g = muMesh(o.k, 1);
        putMu(g, o);
        home.add(g);
        hItems.push({ o, g });
      }
      reSol();
    }
    function homeStep() {
      const on = area === 'casa';
      home.visible = on;
      if (!on) return;
      if (windowView) paintWindow();
      const t = U.time.value, nightInside = skyU.night.value;
      hemi.intensity = 1.75 - nightInside * 0.43;
      hemi.color.set('#fff3dc').lerp(C('#d5dcff'), nightInside);
      hemi.groundColor.set('#c99a70');
      sun.intensity = 1.5 - nightInside * 0.64;
      sun.color.set('#fff0d2');
      lightD.set(-0.35, 0.8, 0.5).normalize();
      watU.amb.value.set('#ffffff');
      scene.fog.color.set('#17424c');
      scene.fog.near = 60;
      scene.fog.far = 130;
      skyU.top.value.set('#17424c');
      skyU.hor.value.set('#17424c');
      skyU.cloud.value = -2;
      skyU.sunC.value.set('#000');
      skyU.night.value = 0;
      skyU.aur.value = 0;
      [
        [muHas('grande') || muHas('acuario'), 2.6, 7, 0.9],
        [muHas('lampara') || muHas('mesita'), muHas('lampara') ? 2.2 : 1.31, muHas('lampara') ? 12 : 3 + nightInside * 4, 0],
        [muHas('chimenea'), 1, 13 + Math.sin(t * 13) * 2, 0.8],
      ]
        .map(([o, y, v, f], i) =>
          o ? [o.x + Math.sin(o.r) * f, y, o.z + Math.cos(o.r) * f, v] : i ? [0, 2, 0, 0] : [0, 3, 1, 7],
        )
        .forEach((q, i) => {
          lights[i].position.set(q[0], q[1], HZ + q[2]);
          lights[i].intensity = q[3];
        });
      if (hFire)
        hFire.children.forEach((m, i) => {
          m.scale.set(1, 0.75 + 0.4 * Math.abs(Math.sin(t * (5 + i) + i * 2)), 1);
          m.rotation.y = t * 2 + i;
        });
      for (const q of aqF) {
        if (q.b) {
          const k = (t * 0.25 + q.p) % 1;
          q.b.position.set(q.x + Math.sin(t * 2 + q.p * 9) * 0.05, q.y + k * q.h, 0.05);
          continue;
        }
        const a = t * q.v + q.p,
          x = Math.sin(a),
          v = Math.cos(a);
        q.m.position.set(x * q.w, q.y + Math.sin(t * 0.9 + q.p) * 0.06, q.z);
        const ty = v > 0 ? 0 : Math.PI;
        q.r = (q.r ?? ty) + (ty - (q.r ?? ty)) * 0.08;
        q.m.rotation.set(0, q.r + Math.sin(t * 7 + q.p) * 0.1, 0);
      }
    }
    MT = 0;
    /* Editor de la casa */
    let ed = null;
    const hl = new T.Mesh(
        new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0x5cc48a, transparent: true, opacity: 0.8, depthWrite: false }),
      ),
      rayc = new T.Raycaster();
    hl.renderOrder = 6;
    hl.visible = false;
    home.add(hl);
    const thumbs = {};
    function thumb(k) {
      if (thumbs[k]) return thumbs[k];
      const D = DECO[k],
        m = muMesh(k, 0),
        r = snap3(m, Math.max(D.w, D.h * 1.05, (D.d || 0) * 0.9), D.p ? 0 : D.h / 2, D);
      m.traverse((o) => {
        if (o.geometry && !o.userData.keep) o.geometry.dispose();
      });
      return (thumbs[k] = r);
    }
    function snap3(m, q, cyy, D = {}) {
      const n = 112,
        rt = new T.WebGLRenderTarget(n, n),
        sc = new T.Scene(),
        cm = new T.PerspectiveCamera(30, 1, 0.1, 50);
      sc.add(m, new T.HemisphereLight('#ffffff', '#cdb79a', 2.1));
      const l = new T.DirectionalLight('#fff3dc', 2.4);
      l.position.set(3, 6, 5);
      sc.add(l);
      cm.position.set(q * (D.p ? 0.35 : 1.15), cyy + q * (D.f ? 1.7 : 0.85), q * (D.p ? 2.1 : 1.75));
      cm.lookAt(0, cyy, 0);
      const px = new Uint8Array(n * n * 4),
        cc = new T.Color(),
        ca = rend.getClearAlpha();
      rend.getClearColor(cc);
      rend.setClearColor(0, 0);
      const au = rend.shadowMap.autoUpdate;
      rend.shadowMap.autoUpdate = false;
      rend.setRenderTarget(rt);
      rend.clear();
      rend.render(sc, cm);
      rend.readRenderTargetPixels(rt, 0, 0, n, n, px);
      rend.setRenderTarget(null);
      rend.setClearColor(cc, ca);
      rend.shadowMap.autoUpdate = au;
      rt.dispose();
      const cv = document.createElement('canvas');
      cv.width = cv.height = n;
      const x = cv.getContext('2d'),
        im = x.createImageData(n, n);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const a = (j * n + i) * 4,
            b = ((n - 1 - j) * n + i) * 4;
          for (let c = 0; c < 3; c++) im.data[b + c] = 255 * Math.pow(px[a + c] / 255, 1 / 2.2);
          im.data[b + 3] = px[a + 3];
        }
      x.putImageData(im, 0, 0);
      return cv.toDataURL();
    }
    function decorar() {
      if (visiting()) return;
      mode = 'edit';
      ed = { sel: null, cy: 0, cp: 0.92, z: 1, tab: 'todo' };
      pl.v = 0;
      $('hud').hidden = true;
      $('edit').hidden = false;
      sayT = 0;
      $('say').hidden = true;
      edUI(1);
    }
    function edEnd() {
      cam.clearViewOffset();
      edDrop();
      clearTimeout(t2);
      edPts.clear();
      edD = null;
      ed = null;
      mode = 'play';
      hl.visible = false;
      $('hud').hidden = false;
      $('edit').hidden = true;
      hero.visible = true;
      if (pet && pet.g) pet.g.visible = true;
      reSol();
      if (homeHit(pl.x, pl.z - HZ)) {
        pl.x = 0;
        pl.z = HZ + 2.9;
      }
      for (let i = 0; i < 30 && homeHit(pl.x, pl.z - HZ); i++) {
        pl.x = -4.5 + (i % 10);
        pl.z = HZ + 3.4 - ((i / 10) | 0) * 2;
      }
      snap();
      cy = 0;
      cp = 0.34;
      save();
      goal();
      canvas.focus();
    }
    const muBad = (o) => {
      const original = ed?.sel?.o === o && ed.sel.q ? ed.sel.q.o : o;
      const D = DECO[o.k];
      if (D.p) {
        if (Math.abs(o.r) < 0.1 ? Math.abs(o.x) + D.w / 2 > 5.45 : Math.abs(o.z) + D.w / 2 > 4.45) return 1;
        return S.mu.some(
          (q) =>
            q !== original &&
            DECO[q.k].p &&
            Math.abs(q.r - o.r) < 0.1 &&
            Math.hypot(q.x - o.x, q.z - o.z) < (DECO[q.k].w + D.w) / 2 - 0.05 &&
            Math.abs(q.y - o.y) < (DECO[q.k].h + D.h) / 2 - 0.05,
        );
      }
      const a = muRect(o);
      if (a[0] < -5.5 || a[2] > 5.5 || a[1] < -4.5 || a[3] > 4.5) return 1;
      if (D.f) return 0;
      if (a[3] > 3.35 && a[0] < 1 && a[2] > -1) return 1;
      return S.mu.some((q) => {
        if (q === original || DECO[q.k].p || DECO[q.k].f) return 0;
        const b = muRect(q);
        return a[0] < b[2] - 0.04 && a[2] > b[0] + 0.04 && a[1] < b[3] - 0.04 && a[3] > b[1] + 0.04;
      });
    };
    function edClamp(o) {
      const D = DECO[o.k];
      if (D.p) {
        o.y = clamp(o.y, 0.5 + D.h / 2, 3.6 - D.h / 2);
        if (Math.abs(o.r) < 0.1) {
          o.x = clamp(o.x, -5.45 + D.w / 2, 5.45 - D.w / 2);
          o.z = -4.4;
        } else {
          o.z = clamp(o.z, -4.45 + D.w / 2, 4.45 - D.w / 2);
          o.x = o.r > 0 ? -5.4 : 5.4;
        }
        return;
      }
      const a = muRect({ ...o, x: 0, z: 0 });
      o.x = clamp(o.x, -5.5 - a[0], 5.5 - a[2]);
      o.z = clamp(o.z, -4.5 - a[1], 4.5 - a[3]);
    }
    function edNew(k) {
      edDrop();
      const D = DECO[k];
      if (D.si && !D.si()) return toast2(D.no);
      if (D.uno && muHas(k)) return edPick(hItems.find((q) => q.o.k === k));
      const o = D.p ? { k, x: 0, z: -4.4, r: 0, y: 2.2 } : { k, x: 0, z: 0.5, r: 0 },
        own = S.inv[k] > 0 || D.$ === 0;
      edClamp(o);
      // busca el primer hueco libre
      if (muBad(o))
        out: for (const ro of D.p ? [0, Math.PI / 2, -Math.PI / 2] : [0, Math.PI / 2])
          for (let i = 0; i < 220; i++) {
            const c = { ...o, r: ro };
            if (D.p) {
              if (ro === 0) c.x = -5 + (i % 21) * 0.5;
              else c.z = -4 + (i % 17) * 0.5;
              c.y = 2.2 + (i > 21 ? 0.7 : 0);
            } else {
              c.x = ((i % 20) - 9.5) * 0.5;
              c.z = -3.8 + ((i / 20) | 0) * 0.75;
            }
            edClamp(c);
            if (!muBad(c)) {
              Object.assign(o, c);
              break out;
            }
          }
      const g = muMesh(k, 0);
      putMu(g, o);
      home.add(g);
      ed.sel = { o, g, nuevo: own ? 2 : 1 };
      tone(520, 0, 0.08, 0.06, 'triangle');
      edUI();
    }
    function edPick(q) {
      edDrop();
      if (!q) return edUI();
      ed.sel = { o: { ...q.o }, g: q.g, q };
      tone(440, 0, 0.06, 0.05, 'triangle');
      edUI();
    }
    function edDrop() {
      const e = ed && ed.sel;
      if (!e) return;
      // La comprobación necesita la selección para excluir el propio mueble.
      const valid = !e.nuevo && !muBad(e.o);
      ed.sel = null;
      hl.visible = false;
      if (e.nuevo) {
        drop(e.g);
        return;
      }
      if (valid) Object.assign(e.q.o, e.o);
      putMu(e.g, e.q.o);
      reSol();
      save();
    }
    function edTurn() {
      const e = ed.sel;
      if (!e) return;
      const o = e.o;
      if (DECO[o.k].p) {
        const i = [0, Math.PI / 2, -Math.PI / 2].findIndex((v) => Math.abs(v - o.r) < 0.1);
        o.r = [Math.PI / 2, -Math.PI / 2, 0][i];
        o.z = o.r ? 0 : -4.4;
        o.x = 0;
      } else o.r = (o.r + Math.PI / 4) % TAU;
      edClamp(o);
      putMu(e.g, o);
      tone(600, 0, 0.05, 0.05, 'triangle');
      edUI();
    }
    function edSave() {
      const e = ed.sel;
      if (!e || !e.nuevo) return;
      if (muBad(e.o)) return toast2('Ahí no cabe: muévelo hasta que se vea verde');
      const D = DECO[e.o.k];
      if (e.nuevo === 1) {
        if (S.coins < D.$) return toast2('Te faltan ' + (D.$ - S.coins) + ' monedas');
        S.coins -= D.$;
      } else if (D.$) S.inv[e.o.k]--;
      S.mu.push(e.o);
      drop(e.g);
      ed.sel = null;
      hl.visible = false;
      buildHome();
      save();
      tone(660, 0, 0.2, 0.1, 'triangle');
      tone(880, 0.09, 0.25, 0.1, 'triangle');
      edUI(1);
    }
    function edStore() {
      const e = ed.sel;
      if (!e || e.nuevo) return;
      S.mu = S.mu.filter((o) => o !== e.q.o);
      if (DECO[e.o.k].$) S.inv[e.o.k] = (S.inv[e.o.k] || 0) + 1;
      ed.sel = null;
      hl.visible = false;
      buildHome();
      save();
      tone(300, 0, 0.15, 0.08, 'triangle');
      edUI(1);
    }
    let t2 = 0;
    function toast2(t) {
      $('edMsg').textContent = t;
      clearTimeout(t2);
      t2 = setTimeout(() => edUI(), 2600);
    }
    function edUI(full) {
      const e = ed.sel,
        D = e && DECO[e.o.k];
      $('edCoins').textContent = S.coins + ' monedas';
      $('edMsg').textContent = e
        ? `${D.n}${e.nuevo === 1 ? `, ${D.$} monedas` : ''}. ${D.p ? 'Arrástralo por la pared.' : 'Arrástralo para moverlo.'}`
        : 'Toca un mueble para moverlo, o escoge uno abajo para probarlo.';
      $('edActs').innerHTML = e
        ? `<button data-ed="giro">${D.p ? 'Otra pared' : 'Girar'}</button>${e.nuevo ? `<button data-ed="ok" class="go">${e.nuevo === 1 ? 'Comprar: ' + D.$ : 'Colocar'}</button><button data-ed="no">Cancelar</button>` : '<button data-ed="guardar">Guardar</button><button data-ed="listo" class="go">Dejar aquí</button>'}`
        : `<button data-ed="piso">Piso</button><button data-ed="pared">Pared</button><button data-ed="salir" class="go">Terminar</button>`;
      if (full) {
        const y = $('edCat').scrollLeft;
        $('edCat').innerHTML = Object.entries(DECO)
          .sort((a, b) => (S.inv[b[0]] || 0) - (S.inv[a[0]] || 0))
          .map(([k, o]) => {
            const lk = o.si && !o.si(),
              en = o.uno && muHas(k);
            return `<button data-mu="${k}" class="${lk ? 'lk' : ''}"><img alt="" src="${thumb(k)}"><b>${o.n}</b><span>${lk ? o.no : en ? 'En casa' : S.inv[k] > 0 ? `Guardado: ${S.inv[k]}` : o.$ ? o.$ + ' monedas' : 'Gratis'}</span></button>`;
          })
          .join('');
        $('edCat').scrollLeft = y;
      }
    }
    function edStep() {
      if (ed) {
        hero.visible = false;
        if (pet && pet.g) pet.g.visible = false;
      }
      const e = ed && ed.sel;
      hl.visible = !!e;
      if (!e) return;
      const o = e.o,
        D = DECO[o.k],
        b = muBad(o);
      hl.material.color.set(b ? '#ff5a4d' : '#5cc48a');
      if (D.p) {
        hl.rotation.set(Math.PI / 2, 0, 0);
        hl.scale.set(D.w + 0.55, 1, D.h + 0.55);
        hl.rotation.order = 'YXZ';
        hl.rotation.set(Math.PI / 2, o.r, 0);
        hl.position.set(o.x + Math.sin(o.r) * 0.03, o.y, o.z + Math.cos(o.r) * 0.03);
      } else {
        hl.rotation.order = 'YXZ';
        hl.rotation.set(0, o.r, 0);
        hl.scale.set(D.w + 0.7, 1, D.d + 0.7);
        hl.position.set(o.x, 0.07, o.z);
      }
    }
    const edRay = (e) => {
      const q = canvas.getBoundingClientRect();
      rayc.setFromCamera(
        new T.Vector2(((e.clientX - q.left) / q.width) * 2 - 1, 1 - ((e.clientY - q.top) / q.height) * 2),
        cam,
      );
      return rayc.ray;
    };
    function wallHit(R) {
      let b = null;
      for (const [nx, nz, d, ro] of [
        [0, 1, 4.4, 0],
        [1, 0, 5.4, Math.PI / 2],
        [-1, 0, 5.4, -Math.PI / 2],
      ]) {
        const v = nx * R.direction.x + nz * R.direction.z;
        if (v > -0.01) continue;
        const t = -(nx * R.origin.x + nz * (R.origin.z - HZ) + d) / v;
        if (t < 0) continue;
        const x = R.origin.x + R.direction.x * t,
          y = R.origin.y + R.direction.y * t,
          z = R.origin.z + R.direction.z * t - HZ,
          w = ro ? z : x,
          L = ro ? 4.5 : 5.5,
          out = Math.max(0, Math.abs(w) - L) + Math.max(0, -y, y - 3.7);
        if (!b || out < b.out - 0.001) b = { x, y, z, r: ro, out };
      }
      return b;
    }
    let edD = null;
    const edPts = new Map();
    function edDown(e) {
      edPts.set(e.pointerId, e);
      if (edPts.size > 1) {
        edD = { k: 'zoom', d: edGap(), z: ed.z };
        return;
      }
      const R = edRay(e),
        L = hItems
          .filter((q) => !DECO[q.o.k].f)
          .concat(hItems.filter((q) => DECO[q.o.k].f))
          .map((q) => ({ q, h: rayc.intersectObject(q.g, true)[0] }))
          .filter((q) => q.h);
      if (ed.sel && ed.sel.nuevo) {
        const h = rayc.intersectObject(ed.sel.g, true)[0];
        if (h) L.push({ q: 'n', h: { distance: h.distance - 1 } });
      }
      // la alfombra solo se toma si no hay nada encima
      L.sort(
        (a, b) =>
          a.h.distance +
          (a.q !== 'n' && DECO[a.q.o.k].f ? 0.6 : 0) -
          b.h.distance -
          (b.q !== 'n' && DECO[b.q.o.k].f ? 0.6 : 0),
      );
      const q = L[0] && L[0].q;
      if (q) {
        if (q !== 'n' && ed.sel?.q !== q) {
          if (ed.sel && ed.sel.nuevo) {
            edD = { k: 'cam', x: e.clientX, y: e.clientY };
            return;
          }
          edPick(q);
        }
        const o = ed.sel.o,
          D = DECO[o.k];
        let ox = 0,
          oz = 0,
          oy = 0;
        if (D.p) {
          const h = wallHit(R);
          if (h) {
            ox = o.x - h.x;
            oz = o.z - h.z;
            oy = o.y - h.y;
            if (Math.abs(h.r - o.r) > 0.1) ox = oz = 0;
          }
        } else {
          const t = -R.origin.y / R.direction.y;
          ox = o.x - (R.origin.x + R.direction.x * t);
          oz = o.z - (R.origin.z + R.direction.z * t - HZ);
        }
        edD = { k: 'mu', ox, oy, oz, x: e.clientX, y: e.clientY };
      } else edD = { k: 'cam', x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, tap: 1 };
    }
    const edGap = () => {
      const [a, b] = [...edPts.values()];
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    function edMove(e) {
      if (!edD || !edPts.has(e.pointerId)) return;
      edPts.set(e.pointerId, e);
      if (edD.k === 'zoom') {
        if (edPts.size > 1) ed.z = clamp((edD.z * edD.d) / Math.max(20, edGap()), 0.55, 1.35);
        return;
      }
      if (edD.k === 'cam') {
        ed.cy = clamp(ed.cy - (e.clientX - edD.x) * 0.004, -0.95, 0.95);
        ed.cp = clamp(ed.cp + (e.clientY - edD.y) * 0.004, 0.3, 1.4);
        if (Math.hypot(e.clientX - edD.x0, e.clientY - edD.y0) > 6) edD.tap = 0;
        edD.x = e.clientX;
        edD.y = e.clientY;
        return;
      }
      const s = ed.sel;
      if (!s) return;
      const o = s.o,
        R = edRay(e),
        sn = (v) => Math.round(v * 8) / 8;
      if (DECO[o.k].p) {
        const h = wallHit(R);
        if (!h) return;
        if (Math.abs(h.r - o.r) > 0.1) {
          o.r = h.r;
          edD.ox = edD.oz = edD.oy = 0;
        }
        o.x = sn(h.x + edD.ox);
        o.z = sn(h.z + edD.oz);
        o.y = sn(h.y + edD.oy);
      } else {
        if (R.direction.y > -0.02) return;
        const t = -R.origin.y / R.direction.y;
        o.x = sn(R.origin.x + R.direction.x * t + edD.ox);
        o.z = sn(R.origin.z + R.direction.z * t - HZ + edD.oz);
      }
      edClamp(o);
      putMu(s.g, o);
    }
    function edUp(e) {
      edPts.delete(e.pointerId);
      const d = edD;
      edD = null;
      if (d && d.k === 'cam' && d.tap && ed.sel && !ed.sel.nuevo) {
        edDrop();
        edUI();
      }
      if (d && d.k === 'mu' && ed.sel && muBad(ed.sel.o))
        toast2(
          ed.sel.nuevo ? 'Ahí no cabe: muévelo hasta que se vea verde' : 'Ahí no cabe. Si lo dejas, vuelve a su lugar.',
        );
    }
    for (const [n, f] of [
      ['pointerdown', edDown],
      ['pointermove', edMove],
      ['pointerup', edUp],
      ['pointercancel', edUp],
    ])
      canvas.addEventListener(n, (e) => {
        if (mode !== 'edit') return;
        e.stopImmediatePropagation();
        if (n === 'pointerdown')
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (q) {}
        f(e);
      });
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (mode !== 'edit') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        ed.z = clamp(ed.z * (1 + Math.sign(e.deltaY) * 0.08), 0.55, 1.35);
      },
      { passive: false },
    );
    const nextK = (o, k) => {
      const L = Object.keys(o);
      return L[(L.indexOf(k) + 1) % L.length];
    };
    $('edit').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !ed) return;
      const k = b.dataset.ed;
      if (b.dataset.mu) return edNew(b.dataset.mu);
      if (k === 'giro') edTurn();
      if (k === 'ok') edSave();
      if (k === 'no' || k === 'listo') {
        edDrop();
        edUI();
      }
      if (k === 'guardar') edStore();
      if (k === 'salir') edEnd();
      if (k === 'piso') {
        S.floor = nextK(FLOORS, S.floor);
        buildShell();
        save();
      }
      if (k === 'pared') {
        S.wall = nextK(WALLS, S.wall);
        buildShell();
        save();
      }
    });
    $('obra').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !obra) return;
      const k = b.dataset.ob;
      if (k === 'pra') {
        fade(() => {
          pl.x = PRA.x + 10;
          pl.z = PRA.z - 1;
          pl.yaw = -Math.PI / 2;
          cy = Math.PI / 2;
          cp = 0.3;
          if (obra) obra.x = undefined;
          snap();
        });
        return;
      }
      if (k === 'giro') obra.r += Math.PI / 4;
      if (k === 'w') {
        obra.w = (obra.w + 1) % CASAW.length;
        obraSkin();
      }
      if (k === 't') {
        obra.t = (obra.t + 1) % CASAR.length;
        obraSkin();
      }
      tone(560, 0, 0.05, 0.05, 'triangle');
    });
    function acuario() {
      if (visiting()) return;
      view = 'aq';
      const L = FISH.filter((f) => S.album[f.id]),
        on = (S.aq.length ? S.aq : L.map((f) => f.id).slice(0, aqCap())).filter((id) => S.album[id]),
        y = $('sheet').scrollTop;
      open(
        hd2('Tu acuario') +
          (L.length
            ? `<p>${on.length} de ${aqCap()} peces. Toca uno para meterlo o sacarlo.</p><div class="fish">` +
              L.map(
                (f) =>
                  `<button class="aq ${on.includes(f.id) ? 'on' : ''}" data-aq="${f.id}">${fishSVG(f, 1)}<b>${f.n}</b>${on.includes(f.id) ? 'En el acuario' : 'Guardado'}</button>`,
              ).join('') +
              '</div>'
            : '<p>Todavía está vacío. Cada especie que pesques puede vivir aquí.</p>'),
      );
      $('sheet').scrollTop = y;
    }

    /* Historias de los vecinos: 1 pedida, 2 cumplida */
    const has = (id, n = 1) => S.bag.filter((q) => !q.star && q.id === id).length >= n;
    const QUEST = {
      'Doña Elvira': {
        t: 'La brújula de Elvira',
        w: 'Encuentra la brújula vieja y llévasela.',
        ask: 'Mi esposo Ramón perdió su brújula por el faro, hace años. Si la ves, tráemela. Es lo único que me falta de él.',
        ok: () => S.tes.brujula,
        end: 'Todavía apunta al norte… Ramón decía que con ella siempre volvería a casa. Gracias. Toma, él hubiera querido que fueras a pescar tranquilo.',
        $: 200,
      },
      Pipo: {
        t: 'El pez más grande de Pipo',
        w: 'Pesca una carpa de 45 cm o más y cuéntaselo.',
        ask: 'Dicen que las carpas llegan a medir como yo. ¡Mentira! Pesca una de 45 centímetros y te creo.',
        ok: () => S.album.carpa && S.album.carpa.max >= 45,
        end: '¿¡De verdad!? ¡Es casi como mi pierna! Toma mi alcancía. Bueno, la mitad.',
        $: 120,
      },
      Bruno: {
        t: 'El guante perdido',
        w: 'Encuentra el guante rojo y devuélveselo.',
        ask: 'Se me cayó un guante rojo en el bosque, detrás de la cabaña. Lo tejió mi hija. ¿Me ayudas?',
        ok: () => S.tes.guante,
        end: '¡Mi guante! Tres inviernos con una mano fría. Hoy le escribo a mi hija.',
        $: 200,
      },
      Pingo: {
        t: 'El antojo de Pingo',
        w: 'Llévale un eperlano del lago helado.',
        ask: '¡Cuac! (Abre el pico y señala un agujero en el hielo. Quiere un eperlano.)',
        ok: () => has('eperlano'),
        pay: () =>
          S.bag.splice(
            S.bag.findIndex((q) => !q.star && q.id === 'eperlano'),
            1,
          ),
        end: '¡Cuac, cuac, cuaaac! (Se lo traga entero y baila. Te deja unas monedas que guardaba bajo el ala.)',
        $: 150,
      },
      Meche: {
        t: 'Raspado de almeja',
        w: 'Llévale 4 almejas.',
        ask: 'Se me ocurrió un sabor nuevo: raspao de almeja. No me mires así. ¿Me traes 4?',
        ok: () => S.bait.almeja >= 4,
        pay: () => (S.bait.almeja -= 4),
        end: 'A ver… mmm… No. Horrible. Pero me hiciste reír, así que te lo pago igual.',
        $: 140,
      },
      Chago: {
        t: 'El reloj del capitán',
        w: 'Encuentra el reloj en el muelle y llévaselo.',
        ask: 'El capitán Olmedo dejó su reloj en este muelle la noche que se retiró. Si aparece, yo sé a quién dárselo.',
        ok: () => S.tes.reloj,
        end: 'Sigue marcando las cinco y diez, la hora en que atracó por última vez. El capitán era mi padre. Gracias.',
        $: 220,
      },
    };
    const qMark = new T.OctahedronGeometry(0.13);
    for (const p of GENTE)
      if (QUEST[p.n]) {
        p.m = new T.Mesh(qMark, new T.MeshBasicMaterial({ color: 0xffd166 }));
        p.m.scale.set(0.7, 1.3, 0.7);
        scene.add(p.m);
        p.m.visible = false;
      }
    function questMarks() {
      const t = U.time.value;
      for (const p of GENTE) {
        if (!p.m) continue;
        const q = S.hist[p.n],
          ok = q === 1 && QUEST[p.n].ok();
        p.m.visible = p.g.visible && !G && (!q || ok);
        if (!p.m.visible) continue;
        p.m.material.color.set(ok ? '#ff6a4d' : '#ffd166');
        p.m.position.set(
          p.g.position.x,
          p.g.position.y + (p.k ? 1.55 : p.q.b[1] < 0.9 ? 2.15 : 2.5) + Math.sin(t * 2.5) * 0.07,
          p.g.position.z,
        );
        p.m.rotation.y = t * 2;
      }
    }
    function story(p) {
      const Q = QUEST[p.n];
      if (!Q) return false;
      const v = S.hist[p.n];
      if (v === 2) return false;
      if (!v) {
        S.hist[p.n] = 1;
        save();
        say(p.n, Q.ask, 12);
        return true;
      }
      if (!Q.ok()) {
        if (p.li % 2 === 0) {
          p.li++;
          say(p.n, `${Q.w} (Historia: ${Q.t})`, 7);
          return true;
        }
        return false;
      }
      S.hist[p.n] = 2;
      if (Q.pay) Q.pay();
      S.coins += Q.$;
      const n = Object.keys(QUEST).filter((k) => S.hist[k] === 2).length;
      let ex = '';
      if (n === 6) {
        S.coins += 500;
        ex = ' Ayudaste a todos: +500 monedas y un retrato de los vecinos para tu casa.';
      }
      goal();
      save();
      heart = 1.8;
      hrt.position.set(p.x, ground(p.x, p.z) + 2.2, p.z);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.6, 0.1, 'triangle'));
      say(p.n, `${Q.end} +${Q.$} monedas.${ex}`, 14);
      return true;
    }

    /* Eventos por fecha */
    function easter(y) {
      const a = y % 19,
        b = (y / 100) | 0,
        c = y % 100,
        d = b >> 2,
        e = b % 4,
        f = ((b + 8) / 25) | 0,
        g = ((b - f + 1) / 3) | 0,
        h = (19 * a + b - d - g + 15) % 30,
        i = c >> 2,
        k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7,
        m = ((a + 11 * h + 22 * l) / 451) | 0,
        n = h + l - 7 * m + 114;
      return new Date(y, ((n / 31) | 0) - 1, (n % 31) + 1);
    }
    function eventOf(d = new Date()) {
      const m = d.getMonth() + 1,
        k = d.getDate(),
        e = easter(d.getFullYear()),
        dd = Math.round((new Date(d.getFullYear(), m - 1, k) - e) / 864e5);
      if ((m === 12 && k === 31) || (m === 1 && k === 1)) return 'nuevo';
      if (m === 12 || (m === 1 && k <= 6)) return 'navidad';
      if (dd >= -51 && dd <= -47) return 'carnaval';
      if (m === 11) return 'patria';
      return '';
    }
    const EV = {
      navidad: { n: 'Navidad en el puerto', g: 'un regalo bajo el árbol' },
      nuevo: { n: 'Año Nuevo', g: 'un regalo bajo el árbol. De noche hay fuegos artificiales' },
      carnaval: { n: 'Carnaval', g: 'un premio en la tarima' },
      patria: { n: 'Mes de la patria', g: 'un premio junto a la bandera' },
    };
    let ev = '',
      evG = null,
      evF = null;
    const EVP = { x: -8.2, z: PZ + 24.6 };
    function setEvent(k) {
      if (evG) {
        scene.remove(evG);
        evG = null;
      }
      ev = k;
      if (!k) return;
      const W = [],
        gl = [],
        y = height(EVP.x, EVP.z),
        X = EVP.x,
        Z = EVP.z,
        bulbs = ['#ff5a4d', '#ffd166', '#5cc48a', '#62b6f0', '#fff6dc'];
      if (k === 'navidad' || k === 'nuevo') {
        W.push(
          P(cyl(0.25, 0.35, 1.2, 8), '#7a5138', X, y + 0.5, Z),
          P(cone(2.1, 2.6, 12), '#1f6b4a', X, y + 2, Z),
          P(cone(1.65, 2.3, 12), '#2a7f57', X, y + 3.3, Z, 0, 0.3),
          P(cone(1.15, 2, 12), '#369464', X, y + 4.6, Z, 0, 0.6),
        );
        for (let i = 0; i < 44; i++) {
          const h = i / 44,
            a = i * 1.05,
            q = 2 * (1 - h) * 0.93 + 0.12;
          gl.push(P(ball(0.09, 8), bulbs[i % 5], X + Math.cos(a) * q, y + 0.95 + h * 4.4, Z + Math.sin(a) * q));
        }
        gl.push(P(new T.OctahedronGeometry(0.32), '#ffe27a', X, y + 5.95, Z, 0, 0.4, 0, 0.8, 1.3, 0.8));
        [
          ['#e2473a', '#ffd166', -1.7, 1, 0.7],
          ['#2f86c9', '#fff6dc', -1.1, 1.7, 0.5],
          ['#ffd166', '#e2473a', 1.5, 1.3, 0.62],
          ['#3f9560', '#fff6dc', 2.1, 0.5, 0.45],
        ].forEach(([a, b, x, z, q]) =>
          W.push(
            P(box(q, q * 0.8, q), a, X + x, y + q * 0.4, Z + z, 0, x),
            P(box(q * 1.03, q * 0.82, 0.1), b, X + x, y + q * 0.4, Z + z, 0, x),
            P(box(0.1, q * 0.82, q * 1.03), b, X + x, y + q * 0.4, Z + z, 0, x),
            P(ball(0.1, 8), b, X + x - 0.07, y + q * 0.86, Z + z),
            P(ball(0.1, 8), b, X + x + 0.07, y + q * 0.86, Z + z),
          ),
        );
        for (const [a, b] of [
          [
            [-9.2, 4.7, PZ + 13.6],
            [3.6, 4.3, PZ + 13],
          ],
          [
            [3.6, 4.3, PZ + 13],
            [11.5, 4.8, PZ + 10.4],
          ],
        ])
          for (let i = 0; i <= 22; i++) {
            const t = i / 22;
            gl.push(
              P(
                ball(0.075, 7),
                bulbs[i % 5],
                lerp(a[0], b[0], t),
                lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.75 + 2.4,
                lerp(a[2], b[2], t),
              ),
            );
          }
        for (let i = 0; i < 7; i++)
          for (const q of [-2.05, 2.05])
            gl.push(P(ball(0.1, 8), bulbs[(i + (q > 0 ? 2 : 0)) % 5], q, 2.38, PZ + 1 - i * 5.2));
      }
      if (k === 'carnaval') {
        W.push(P(box(4.2, 0.6, 2.6), '#8a62d6', X, y + 0.3, Z), P(box(4.3, 0.12, 2.7), '#ffd166', X, y + 0.62, Z));
        for (const q of [-1, 1])
          W.push(
            P(cyl(0.09, 0.09, 3.4, 8), '#ff6a4d', X + q * 2, y + 2, Z + 1),
            P(cyl(0.09, 0.09, 3.4, 8), '#ff6a4d', X + q * 2, y + 2, Z - 1),
          );
        for (let i = 0; i < 9; i++)
          W.push(
            P(
              cone(0.24, 0.55, 3),
              ['#ff5fa2', '#ffd166', '#5cc48a', '#62b6f0'][i % 4],
              X - 2 + i * 0.5,
              y + 3.4,
              Z - 1.05,
              Math.PI,
              0,
              0,
              1,
              1,
              0.2,
            ),
          );
        W.push(
          P(ball(0.75, 14), '#ffd166', X, y + 2, Z + 0.7, 0, 0, 0, 1.25, 0.62, 0.25),
          P(ball(0.2, 10), '#22133a', X - 0.36, y + 2.05, Z + 0.86, 0, 0, 0.2, 1.3, 0.7, 0.3),
          P(ball(0.2, 10), '#22133a', X + 0.36, y + 2.05, Z + 0.86, 0, 0, -0.2, 1.3, 0.7, 0.3),
        );
        for (let i = 0; i < 9; i++)
          W.push(
            P(
              ball(0.16, 8),
              ['#ff5fa2', '#5cc48a', '#62b6f0', '#ff8a3d'][i % 4],
              X + Math.sin((i - 4) * 0.24) * 1.35,
              y + 2.35 + Math.cos((i - 4) * 0.24) * 0.75,
              Z + 0.7,
              0,
              0,
              -(i - 4) * 0.24,
              0.8,
              3.2,
              0.3,
            ),
          );
        for (const [u, v] of [
          [-3.4, 0.6],
          [3.4, 0.8],
        ])
          W.push(
            P(cyl(0.4, 0.34, 0.8, 14), '#e2473a', X + u, y + 0.4, Z + v),
            P(cyl(0.42, 0.42, 0.08, 14), '#fff6dc', X + u, y + 0.82, Z + v),
          );
      }
      if (k === 'patria') {
        const fl = (x, yy, z, q, ry) =>
          at(
            [
              P(box(1.2 * q, 0.8 * q, 0.04), '#ffffff', -0.6 * q, 0.4 * q, 0),
              P(box(1.2 * q, 0.8 * q, 0.04), '#d8232f', 0.6 * q, 0.4 * q, 0),
              P(box(1.2 * q, 0.8 * q, 0.04), '#0b4ea2', -0.6 * q, -0.4 * q, 0),
              P(box(1.2 * q, 0.8 * q, 0.04), '#ffffff', 0.6 * q, -0.4 * q, 0),
              ...[
                ['#0b4ea2', -0.6, 0.4],
                ['#d8232f', 0.6, -0.4],
              ].flatMap(([c, u, v]) =>
                [0, 1, 2, 3, 4].map((i) =>
                  P(
                    cone(0.085 * q, 0.24 * q, 3),
                    c,
                    u * q + Math.sin(i * 1.2566) * 0.1 * q,
                    v * q + Math.cos(i * 1.2566) * 0.1 * q,
                    0,
                    0,
                    0,
                    -i * 1.2566,
                    1,
                    1,
                    0.5,
                  ),
                ),
              ),
            ],
            x,
            yy,
            z,
            ry,
          );
        W.push(
          P(cyl(0.07, 0.1, 6.6, 10), '#dfe8ec', X - 1.4, y + 3.3, Z),
          P(ball(0.14, 10), '#ffd166', X - 1.4, y + 6.65, Z),
          P(cyl(0.8, 1, 0.4, 12), '#c9beab', X - 1.4, y + 0.2, Z),
          ...fl(X - 0.1, y + 5.6, Z, 1.05, 0),
          ...fl(-11.5 + Math.sin(1.2) * 2.3, 4.9, PZ + 11 + Math.cos(1.2) * 2.3, 0.5, 1.2),
        );
        for (let i = 0; i < 3; i++) {
          const u = X + 1.6 + i * 0.9;
          W.push(P(cyl(0.05, 0.05, 1.5, 6), '#8b5c3a', u, y + 0.75, Z + 0.6));
          gl.push(P(cyl(0.24, 0.24, 0.42, 10), ['#ff6a5a', '#fff6dc', '#62a6f0'][i], u, y + 1.7, Z + 0.6));
        }
      }
      evG = new T.Group();
      evG.add(mk(W, 0));
      if (gl.length) evG.add(new T.Mesh(merge(gl), new T.MeshBasicMaterial({ vertexColors: true })));
      scene.add(evG);
      solids.push({ x: X, z: Z, r: 1.9 });
    }
    // partículas: fuegos artificiales y confeti
    const FXN = 360,
      fxP = new Float32Array(FXN * 3),
      fxC = new Float32Array(FXN * 3),
      fxV = Array.from({ length: FXN }, () => ({ v: V(), l: 0 })),
      fxG = new T.BufferGeometry();
    fxG.setAttribute('position', new T.BufferAttribute(fxP, 3));
    fxG.setAttribute('color', new T.BufferAttribute(fxC, 3));
    const fx = new T.Points(
      fxG,
      new T.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, depthWrite: false, fog: false }),
    );
    fx.frustumCulled = false;
    fx.visible = false;
    scene.add(fx);
    let fxI = 0,
      fxT = 0;
    function fxStep(dt) {
      const on = area === 'lago' && ((ev === 'nuevo' && isNight()) || (ev === 'carnaval' && !isNight()));
      fx.visible = on;
      if (evG) evG.visible = area === 'lago';
      if (!on) return;
      fx.material.size = ev === 'nuevo' ? 0.75 : 0.2;
      fxT -= dt;
      if (ev === 'nuevo') {
        if (fxT < 0) {
          fxT = 0.55 + Math.random() * 0.7;
          const x = -45 + Math.random() * 90,
            y = 30 + Math.random() * 16,
            z = -5 - Math.random() * 45,
            c = C(['#ff6a4d', '#ffd166', '#7dffc9', '#8ab4ff', '#ff9ee0', '#fff6dc'][(Math.random() * 6) | 0]);
          for (let i = 0; i < 60; i++) {
            const k = fxI++ % FXN,
              a = Math.random() * TAU,
              b = Math.acos(2 * Math.random() - 1),
              q = 8 + Math.random() * 2.5;
            fxV[k].v.set(Math.sin(b) * Math.cos(a) * q, Math.cos(b) * q, Math.sin(b) * Math.sin(a) * q);
            fxV[k].l = 1.9;
            fxV[k].c = c;
            fxP.set([x, y, z], k * 3);
          }
          const d = Math.hypot(pl.x - x, pl.z - z);
          tone(90, d / 300, 0.35, 0.12, 'triangle', 40);
        }
      } else if (fxT < 0) {
        fxT = 0.05;
        for (let j = 0; j < 2; j++) {
          const k = fxI++ % FXN;
          fxV[k].v.set((Math.random() - 0.5) * 1.2, -1.3 - Math.random(), (Math.random() - 0.5) * 1.2);
          fxV[k].l = 5;
          fxV[k].c = C(['#ff5fa2', '#ffd166', '#5cc48a', '#62b6f0', '#8a62d6'][(Math.random() * 5) | 0]);
          fxP.set(
            [pl.x + (Math.random() - 0.5) * 18, pl.y + 7 + Math.random() * 3, pl.z + (Math.random() - 0.5) * 18],
            k * 3,
          );
        }
      }
      for (let i = 0; i < FXN; i++) {
        const q = fxV[i];
        if (q.l <= 0) {
          fxP[i * 3 + 1] = -50;
          continue;
        }
        q.l -= dt;
        if (ev === 'nuevo') {
          q.v.multiplyScalar(1 - dt * 1.1);
          q.v.y -= dt * 2.4;
        }
        fxP[i * 3] += q.v.x * dt;
        fxP[i * 3 + 1] += q.v.y * dt;
        fxP[i * 3 + 2] += q.v.z * dt;
        const f = ev === 'nuevo' ? clamp(q.l / 1.2) : 1;
        fxC[i * 3] = q.c.r * f;
        fxC[i * 3 + 1] = q.c.g * f;
        fxC[i * 3 + 2] = q.c.b * f;
      }
      fxG.attributes.position.needsUpdate = fxG.attributes.color.needsUpdate = true;
    }
    function gift() {
      S.gift = dstr();
      const c = 60 + ((Math.random() * 61) | 0),
        b = ['lombriz', 'camaron', 'senuelo', 'almeja'][(Math.random() * 4) | 0],
        n = b === 'senuelo' ? 2 : 4;
      S.coins += c;
      S.bait[b] += n;
      splashDust(EVP.x, height(EVP.x, EVP.z) + 0.5, EVP.z);
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, 0.1, 'triangle'));
      goal();
      save();
      say(EV[ev].n, `${c} monedas y ${n} × ${BAITS[b].n.toLowerCase()}. Mañana hay otro.`, 6);
    }

    /* Modo foto */
    const FMAX = 30;
    const photoStore = openLagoStore('lago-bruma-fotos', Array.isArray, (reason) => warnSave('Álbum', reason));
    const FOTOS = photoStore.value || [];
    const fSave = () => {
      if(!photoStore.write(FOTOS))return false;
      app.changed();
      return true;
    };
    // La elección se conserva en el álbum. La partida nunca duplica el JPEG.
    let photoMat, memoryURL;
    function memoryMaterial() {
      if (!photoMat) photoMat=new T.MeshBasicMaterial();
      const url=(FOTOS.find(f=>f.framed) || FOTOS.at(-1))?.u || './crest.svg';
      if(url===memoryURL) return photoMat;
      memoryURL=url;
      const image=new Image();
      image.onload=()=>{
        if(memoryURL!==url) return;
        const cv=document.createElement('canvas');
        cv.width=512; cv.height=330;
        const ctx=cv.getContext('2d');
        ctx.fillStyle='#225667';
        ctx.fillRect(0,0,512,330);
        const f=Math.min(512/image.width,330/image.height);
        ctx.drawImage(image,(512-image.width*f)/2,(330-image.height*f)/2,image.width*f,image.height*f);
        photoMat.map?.dispose();
        photoMat.map=new T.CanvasTexture(cv);
        photoMat.map.colorSpace=T.SRGBColorSpace;
        photoMat.needsUpdate=true;
      };
      image.src=url;
      return photoMat;
    }
    const RET = [
      ['cascada', 'La cascada', () => [fallP.x, 9, fallP.z], 130],
      [
        'faro',
        'El faro',
        () => {
          const a = Math.PI / 2 + 0.42,
            q = shoreR(a) + 6;
          return [Math.cos(a) * q, 11, Math.sin(a) * q];
        },
        95,
      ],
      ['rosado', 'El árbol rosado', () => [ISL[0].x, 8, ISL[0].z], 95],
      ['berta', 'Berta en su tienda', () => [-11.5, 2.6, PZ + 11], 16],
      ['jacinta', 'Jacinta y sus semillas', () => [JAC.x, height(JAC.x, JAC.z) + 1.4, JAC.z], 16],
      ['capitan', 'El Capitán Anselmo', () => [CAPI.x, 2.8, CAPI.z], 16],
      [
        'mascota',
        'Tu mascota',
        () => (pet && pet.g.visible ? [pet.g.position.x, pet.g.position.y + 0.4, pet.g.position.z] : null),
        11,
      ],
      [
        'casa',
        'Tu casa',
        () => (S.home && S.lot && S.lot.a === area ? [S.lot.x, height(S.lot.x, S.lot.z) + 2, S.lot.z] : null),
        45,
      ],
    ];
    const enFoto = () =>
      RET.filter(([k, n, f, d]) => {
        if (area !== 'lago' && k !== 'mascota' && k !== 'casa') return 0;
        const q = f();
        if (!q) return 0;
        const v = V(...q);
        if (cam.position.distanceTo(v) > d) return 0;
        v.project(cam);
        return v.z < 1 && Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.85;
      });
    let phV = 1,
      phZ = 1;
    const POSES = ['Saludo', 'Con tu pez', 'Brazos abiertos', 'Sentado', 'Con la caña'];
    let pose1 = 0,
      phF = 0,
      shoot = 0,
      phFish = null;
    const phList = () => FISH.filter((f) => S.album[f.id]);
    function phFishSet() {
      if (phFish) {
        hero.remove(phFish);
        phFish = null;
      }
      const L = phList();
      if (mode !== 'foto' || pose1 !== 1 || !L.length) return;
      const f = L[phF % L.length];
      phFish = fishMesh(f);
      const k = clamp(0.55 + S.album[f.id].max / 90, 0.6, 2.3);
      phFish.scale.setScalar(k);
      phFish.position.set(0, 2.05 + k * f.l[0] * 0.5, 0.12);
      hero.add(phFish);
    }
    let photoDistance = 6.4,photoYaw=0,photoPitch=.22,photoFacing=0;
    function photoOn() {
      photoDistance = cd;
      photoYaw=cy;photoPitch=cp;photoFacing=pl.yaw;
      $('menu').classList.remove('open');
      mode = 'foto';
      pl.v = 0;
      pl.yaw = cy;
      cp = 0.1;
      cd = 4.6;
      dragT = 99;
      if (pet && !boatOn) {
        pet.x = pl.x + Math.cos(cy) * -1.2;
        pet.z = pl.z + Math.sin(cy) * 1.2;
        pet.yaw = cy + 0.35;
        pet.sp = 0;
        trail.length = 0;
      }
      $('hud').hidden = true;
      $('foto').hidden = false;
      sayT = 0;
      $('say').hidden = true;
      phZ = 1;
      if (phV) cp = 0.05;
      photoUI();
    }
    function photoOff() {
      mode = 'play';
      hero.visible = true;
      size();
      cp=photoPitch;
      cy=photoYaw;
      pl.yaw=photoFacing;
      phFishSet();
      dragT = 0;
      cd = photoDistance;
      $('hud').hidden = false;
      $('foto').hidden = true;
      canvas.focus();
    }
    function photoUI() {
      phFishSet();
      const L = phList();
      $('foto').className = phV ? 'vis' : '';
      $('foto').innerHTML =
        `<i class="mira" aria-hidden="true"></i><button data-ph="vista">${phV ? 'Posar yo' : 'Ver por la cámara'}</button>${phV ? '' : `<button data-ph="pose">Pose: ${POSES[pose1].toLowerCase()}</button>`}${!phV && pose1 === 1 ? `<button data-ph="pez" ${L.length ? '' : 'disabled'}>${L.length ? L[phF % L.length].n : 'Aún no pescas nada'}</button>` : ''}<button data-ph="cerca" aria-label="Acercar">+</button><button data-ph="lejos" aria-label="Alejar">−</button><button data-ph="foto" class="shot">Tomar foto</button><button data-ph="album">Fotos: ${FOTOS.length}</button><button data-ph="salir">Salir</button>`;
    }
    function photoDone(u) {
      tone(1800, 0, 0.04, 0.1, 'square');
      tone(1200, 0.06, 0.05, 0.1, 'square');
      const fl = document.createElement('div');
      fl.className = 'flash';
      document.body.append(fl);
      setTimeout(() => fl.remove(), 450);
      const v = enFoto(),
        nu = v.filter((q) => !S.ret[q[0]]),
        h = S.hour | 0,
        lug = ISLAS.find(q=>q.a===area)?.n || (visiting()?'De visita':'Tu casa'),
        cap =
          (v.length
            ? v
                .slice(0, 2)
                .map((q) => (q[0] === 'mascota' && pet ? PETS[pet.id].n : q[1]))
                .join(' y ')
            : lug) + `, ${h}:00`;
      nu.forEach((q) => (S.ret[q[0]] = 1));
      const all = nu.length && RET.every((q) => S.ret[q[0]]),
        pay = nu.length * 20 + (all ? 150 : 0);
      if (pay) {
        S.coins += pay;
        [784, 988, 1319].forEach((q, i) => tone(q, 0.15 + i * 0.08, 0.3, 0.1, 'triangle'));
      }
      goal();
      save();
      const im = new Image();
      im.onload = () => {
        const w = Math.min(960, im.width),
          c = document.createElement('canvas');
        c.width = w;
        c.height = Math.round((w * im.height) / im.width);
        if (c.height > 960) {
          c.width = Math.round((960 * im.width) / im.height);
          c.height = 960;
        }
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        let ok = 0,
          full = FOTOS.length >= FMAX;
        if (!full) {
          FOTOS.push({ u: c.toDataURL('image/jpeg', 0.74), c: cap });
          ok = fSave();
          if (!ok) {
            FOTOS.pop();
            return toast('No se pudo guardar la foto');
          }
          if(photoMat) memoryMaterial();
        }
        if (mode === 'foto') photoUI();
        toast(
          full
            ? 'El álbum está lleno. Borra alguna foto para guardar más'
            : nu.length
              ? `Foto guardada. ${nu.map((q) => q[1]).join(' y ')}: ganas ${pay} monedas`
              : 'Foto guardada en tu álbum',
          3.4,
        );
      };
      im.src = u;
    }
    function fotos(i) {
      view = 'fotos';
      if (mode === 'foto') photoOff();
      if (i !== undefined && FOTOS[i]) {
        const f = FOTOS[i];
        return open(
          hd2(f.c.replace(/[<>&]/g, '')) +
            (friends.count()? `<button class="big" data-sharephoto="${i}">Compartir en mi sala</button>` : '') +
            `<button class="big" data-memory="${i}">${f.framed?'En el marco de casa':'Poner en el marco de casa'}</button>
             <p>En tu casa, abre Decorar y coloca el Marco de fotos gratuito.</p>` +
            `<img class="fg" src="${f.u}" alt="${f.c.replace(/[<>&"]/g, '')}"><p>${phone ? 'Deja el dedo sobre la foto para guardarla en tu equipo.' : 'Clic derecho sobre la foto para guardarla en tu equipo.'}</p><div class="fb"><button data-fot="">Todas las fotos</button><button data-fdel="${i}">Borrar</button></div>`,
        );
      }
      const n = RET.filter((q) => S.ret[q[0]]).length;
      open(
        hd2('Mis fotos', 'photo') +
          (FOTOS.length
            ? `<p>${FOTOS.length} de ${FMAX}</p><div class="fr">${FOTOS.map((f, i) => [f, i])
                .reverse()
                .map(
                  ([f, i]) =>
                    `<button data-fot="${i}"><img src="${f.u}" alt=""><span>${f.c.replace(/[<>&]/g, '')}</span></button>`,
                )
                .join('')}</div>`
            : `<p>Aún no tienes fotos. Abre la cámara con ${phone ? 'Menú y luego Foto' : 'el botón Foto o la tecla P'}.</p>`) +
          `<h3>Retos de foto: ${n} de ${RET.length}</h3><p>Cada uno paga 20 monedas. Si completas los ocho, ganas 150 más.</p>${RET.map((q) => `<div class="row"><div><b>${q[1]}</b></div><span>${S.ret[q[0]] ? 'Lista' : 'Falta'}</span></div>`).join('')}`,
      );
    }
    function photoPose() {
      hero.visible = !phV;
      if (phV) return;
      const t = U.time.value;
      rod.visible = pose1 === 4;
      torso.rotation.set(0, 0, 0);
      lL.rotation.x = lR.rotation.x = 0;
      head.rotation.set(-0.06, 0, Math.sin(t * 1.2) * 0.04);
      if (pose1 === 0) {
        aR.rotation.set(-2.75, 0, -0.35 + Math.sin(t * 7) * 0.25);
        aL.rotation.set(0, 0, 0.2);
      }
      if (pose1 === 1) {
        aL.rotation.set(-2.85, 0, -0.18);
        aR.rotation.set(-2.85, 0, 0.18);
        if (phFish) phFish.rotation.y = Math.sin(t) * 0.2;
      }
      if (pose1 === 2) {
        aL.rotation.set(0, 0, 1.75);
        aR.rotation.set(0, 0, -1.75);
        torso.position.y += Math.abs(Math.sin(t * 4)) * 0.04;
      }
      if (pose1 === 3) {
        hero.position.y -= 0.36;
        lL.rotation.x = lR.rotation.x = -1.45;
        aL.rotation.set(-0.35, 0, 0.3);
        aR.rotation.set(-0.35, 0, -0.3);
      }
      if (pose1 === 4) {
        rod.rotation.set(-0.2, 0, 0.35);
        aL.rotation.set(0, 0, 0.55);
      }
    }

    /* Globo de diálogo */
    // Los retratos usan la misma paleta, pelo y sombrero que el modelo del vecino.
    function portrait(n) {
      const person = GENTE.find((p) => p.n === n);
      if (!person?.q) return '';
      const { q: { st, sk, h }, R, hat } = person;
      const hair = ['largo', 'lacio', 'colitas', 'afro'].includes(st);
      const coat = R?.coat?.c || '#316780';
      return `<svg aria-hidden="true" viewBox="0 0 64 64">
        <path fill="#ffedac" d="M0 20Q16 6 32 16T64 14V0H0Z"/>
        ${hair ? `<rect x="9" y="11" width="46" height="46" rx="20" fill="${h}"/>` : ''}
        <path d="M7 64Q12 49 32 49T57 64Z" fill="${coat}"/>
        <path d="M20 51Q32 57 44 51L32 63Z" fill="${R?.scarf?.c || '#ffdd85'}"/>
        <g fill="${sk}"><circle cx="14" cy="35" r="5"/><circle cx="50" cy="35" r="5"/><rect x="13" y="13" width="38" height="40" rx="18"/></g>
        <path fill="${h}" d="M12 34Q6 7 32 8T52 34L45 19Q35 27 17 23Z"/>
        ${st === 'barba' ? `<path fill="${h}" d="M13 37Q16 57 32 56Q48 57 51 37Q44 45 32 42Q20 45 13 37Z"/>` : ''}
        <g fill="#322932"><circle cx="25" cy="33" r="2.6"/><circle cx="39" cy="33" r="2.6"/></g>
        <g stroke="#a95039" stroke-width="2" fill="none" stroke-linecap="round">
          <path d="M28 44Q32 47 36 44"/><path d="M31 36Q28 40 33 39" opacity=".5"/>
        </g>
        ${['barba','bigote'].includes(st) ? `<path fill="${h}" d="M21 43Q25 38 32 40Q39 38 43 43Q34 44 32 42Q30 44 21 43Z"/>` : ''}
        ${hat ? `<path d="M11 20Q5 3 32 4T53 20Z" fill="${hat.c}"/>
          <path d="M10 17Q32 13 54 17L53 21Q32 27 11 21Z" fill="${hat.c2 || coat}"/>
          <circle cx="32" cy="14" r="3" fill="#ffd769"/>` : ''}
      </svg>`;
    }
    function say(n, t, d = 7) {
      $('say').innerHTML = '<b></b>' + portrait(n) + '<p></p>';
      $('say').firstChild.textContent = n;
      $('say').lastChild.textContent = t;
      $('say').hidden = false;
      sayT = d;
    }
    function chat(p) {
      sayP = p;
      if (story(p)) return;
      if (p.pet) {
        heart = 1.3;
        hrt.position.set(p.x, ground(p.x, p.z) + 1.1, p.z);
        if (p.k === 'gato') {
          tone(620, 0, 0.3, 0.07, 'triangle', 420);
          say(p.n, 'Ronronea y se restriega en tus botas.', 3);
        } else {
          tone(300, 0, 0.09, 0.12, 'square', 190);
          tone(320, 0.14, 0.09, 0.12, 'square', 200);
          say(p.n, 'Mueve la cola tan fuerte que casi se cae.', 3);
        }
        return;
      }
      say(p.n, p.say[p.li++ % p.say.length]);
      if (p.k === 'pinguino') tone(500, 0, 0.14, 0.08, 'sawtooth', 340);
      else
        for (let i = 0; i < 4; i++)
          tone(
            (p.q.b[1] < 0.9 ? 520 : p.q.st === 'barba' || p.q.st === 'bigote' ? 210 : 360) * (1 + Math.random() * 0.25),
            i * 0.075,
            0.06,
            0.045,
            'triangle',
          );
    }

    const localRig = { to: torso, hd: head, a1: aL, a2: aR, l1: lL, l2: lR, joints: jL };
    let socialPose = null;
    function canGesture() {
      return free() && !boatOn && !passage && !nad.on && !pat.on && !drill && !ward && !fer.g && !fer.ride &&
        !pir.du && !pir.can && !pir.tir && !pir.nido && !pir.pala && !brv.tim;
    }
    function gesture(k) {
      const id = typeof k === 'number' ? styleIndex(k) : ['', 'saludo', 'abrazo', 'baile','aplauso','fiesta','gracias'].indexOf(k);
      if (id <= 0 || !canGesture()) return false;
      pl.v = 0;
      socialPose = { id, start: U.time.value, duration: id === 3 ? 3.6 : id===4?2.5:2, progress: 0 };
      return true;
    }
    function personalFace(mesh, t, mood) {
      const i = styleIndex(mood);
      express(mesh, t, i === 1 ? 0.45 : i === 3 ? 1 : 0, i === 1 ? 1 : i === 2 ? -1 : i === 3 ? 0.4 : 0);
    }
    function animateGesture({ to, hd, a1, a2, l1, l2, joints }, face, id, phase) {
      const w = sm(clamp(Math.min(phase, 1 - phase) * 6)),
        t = still ? 0.12 : phase * TAU,
        beat = Math.sin(t * 5),
        swing = Math.cos(t * 5);
      const wink = !still && id === 1 ? sm(clamp(1 - Math.abs(phase - 0.39) / 0.105)) : 0;
      express(face, U.time.value, w * (id === 3 ? 0.62 : 0.28), w, wink);
      if(id===4){
        const clap=still?.9:Math.pow(.5-.5*swing,2);
        a1.rotation.set(-1.42*w,0,(.32-.92*clap)*w);
        a2.rotation.set(-1.42*w,0,-(.32-.92*clap)*w);
        joints[2].value=joints[3].value=-.65*w;
        hd.rotation.x=.09*beat*w;
      }else if(id===5){
        a1.rotation.set(-.35*w,0,(2.55+.19*beat)*w);
        a2.rotation.set(-.35*w,0,-(2.55+.19*beat)*w);
        to.rotation.z=.14*beat*w;
        hd.rotation.x=-.22*w;
        joints[0].value=joints[1].value=.32*Math.abs(beat)*w;
      }else if(id===6){
        const bow=w*(still?.75:Math.sin(phase*Math.PI));
        to.rotation.x=.72*bow;
        hd.rotation.x=.23*bow;
        a1.rotation.set(-.67*w,0,-.76*w);
        a2.rotation.set(.35*w,0,-.13*w);
        joints[2].value=-1.15*w;
      }else if (id === 1) {
        a1.rotation.set(-0.35 * w, -0.4 * w, (2.22 + beat * 0.35) * w);
        joints[2].value = -0.48 * w;
        hd.rotation.z = -0.19 * w;
        to.rotation.y = -0.25 * w;
      } else if (id === 2) {
        const squeeze = sm(clamp((phase - 0.22) * 4)) * sm(clamp((0.92 - phase) * 6));
        for (const side of [1, -1]) {
          const arm = side === 1 ? a1 : a2;
          arm.rotation.set((-1.55 + side * 0.12) * w, side * 0.15 * w, side * (0.93 - squeeze * 1.68) * w);
          joints[side === 1 ? 2 : 3].value = -0.38 * w;
        }
        to.rotation.x = 0.17 * squeeze;
        hd.rotation.z = 0.29 * squeeze;
        face.morphTargetInfluences[0] = squeeze;
      } else {
        const lift = Math.abs(swing) * w;
        a1.rotation.set(-0.6 * w, 0, (1.42 + beat * 0.97) * w);
        a2.rotation.set(-0.6 * w, 0, (-1.42 + beat * 0.97) * w);
        joints[2].value = joints[3].value = -0.85 * w;
        l1.rotation.x = -Math.max(beat, 0) * w * 0.74;
        l2.rotation.x = Math.min(beat, 0) * w * 0.74;
        joints[0].value = -l1.rotation.x;
        joints[1].value = -l2.rotation.x;
        to.position.y = 0.44 - 0.06 * lift;
        to.rotation.set(0.1 * lift, 0.32 * swing * w, beat * w * 0.22);
        hd.rotation.set(0.2 * lift, 0, -beat * w * 0.35);
      }
    }
    // Solo enviamos la pose visual. Las decisiones de movimiento y compañía siguen siendo locales.
    function lookState() {
      const skating = pat.on && area === 'hielo',
        motion = nad.on ? nad.cae ? 5 : bajoN() ? 4 : 0 : skating ? pat.jy > 0.02 ? 2 : pat.frena ? 3 : 1 : 0,
        hasPet = pet?.g.visible && (!nad.on || pet.g.userData.bird),
        sq = (v) => Math.round(clamp(v || 0, 0, 15) * 10),
        look = [hasPet ? pet.id : '', styleIndex(S.pack), styleIndex(S.mood), socialPose?.id || 0,
          Math.round((socialPose?.progress || 0) * 100), motion,
          Math.round(clamp(nad.on ? nad.pi : skating ? pat.lean : 0, -0.5, 2) * 100),
          sq(nad.on ? nad.sp : skating ? pat.sp : pl.v)];
      const hair = styleIndex(S.hair), cut = styleIndex(S.cut);
      if (!hasPet) return look.concat(0, 0, 0, 0, 0, 0, hair, cut);
      const pos = pet.g.position, round = (v) => Math.round(v * 100) / 100;
      return look.concat(round(pos.x), round(pos.y), round(pos.z), round(adiff(pet.g.rotation.y, 0)),
        sq(pet.sp), pet.affection > 0 ? 2 : pet.sleeping ? 3 : pet.sit > 0.5 || pet.pc > 0.5 ? 1 : 0, hair, cut);
    }
    const remoteLooks = new Map();
    function clearFriend(id) {
      const p = remoteLooks.get(id);
      if (p?.animal) {
        const geometries = new Set();
        p.animal.removeFromParent();
        p.animal.traverse((o) => {
          if (!o.isMesh) return;
          geometries.add(o.geometry);
          if (o.material !== toon && o.material !== OUT && o.material !== OUT2 && o.material.side === T.BackSide)
            o.material.dispose();
        });
        geometries.forEach((geo) => geo.dispose());
      }
      remoteLooks.delete(id);
    }
    // El paso y la inercia son visuales. No desplazan el avatar ni modifican su colisión.
    // En remoto reconstruimos la cadencia con la velocidad que ya envía la sala.
    function onFoot(rig, avatar, speed, dt, phase, handBusy = false) {
      const { to, hd, a1, a2, l1, l2, joints } = rig,
        yaw = avatar.rotation.y, t = U.time.value,
        m = rig.gait ??= { speed: 0, phase: 0, yaw, turn: 0, tilt: 0, gaze: 0 },
        ease = 1 - Math.exp(-dt * 12),
        v = clamp(speed, 0, 8.4),
        turn = clamp(adiff(yaw, m.yaw) / Math.max(dt, 0.008), -5, 5);
      m.yaw = yaw;
      m.tilt += (clamp((v - m.speed) * 0.065, -0.17, 0.12) - m.tilt) * (1 - Math.exp(-dt * 7));
      m.speed += (v - m.speed) * ease;
      m.turn += (turn * 0.05 - m.turn) * ease;
      if (phase != null) m.phase = phase;
      else if (m.speed > 0.05) m.phase += dt * (3.2 + m.speed * 1.25);
      const ph = m.phase, run = sm(clamp((m.speed - 4) / 3.4)),
        move = sm(clamp(m.speed / 3)), idle = 1 - move,
        stride = move * (0.52 + 0.45 * clamp(m.speed / 7.4)),
        swing = Math.sin(ph) * stride,
        arms = Math.sin(ph - 0.23) * stride,
        lift = Math.cos(ph) * stride,
        bounce = Math.cos(2 * ph - 0.4) * stride,
        shift = idle * Math.sin(t * 1.12 + m.phase) * 0.038,
        breath = Math.sin(t * 2.1 + m.phase) * idle,
        brake = Math.max(0, -m.tilt),
        elbow = -0.16 - move * 0.36 - run * 0.63,
        knee = 0.72 + run * 0.71;
      l1.rotation.x = swing - brake;
      l2.rotation.x = -swing - brake;
      joints[0].value = 0.07 + 2 * brake + Math.max(0, -lift) * knee;
      joints[1].value = 0.07 + 2 * brake + Math.max(0, lift) * knee;
      a1.rotation.set(-arms * 0.88 + shift, 0, 0.14 + 0.025 * breath + brake);
      joints[2].value = elbow - 0.16 * arms - 0.05 * breath;
      if (!handBusy) {
        a2.rotation.set(arms * 0.88 - shift, 0, -0.14 - 0.025 * breath - brake);
        joints[3].value = elbow + 0.16 * arms - 0.05 * breath;
      }
      to.position.y = 0.44 + 0.027 * (stride + bounce) + 0.009 * breath - brake * 0.22;
      to.rotation.set(0.12 * move + 0.1 * run + m.tilt - 0.025 * breath,
        -0.14 * arms + m.turn * 0.47, 0.052 * swing + shift + m.turn * move);
      hd.rotation.set(-0.13 * move - 0.65 * m.tilt + 0.026 * bounce + 0.026 * breath,
        0.1 * arms + m.turn, -0.7 * to.rotation.z);
      const pack = to.userData.packMesh;
      if (pack) {
        pack.position.y = stride * (0.012 + 0.017 * Math.sin(2 * ph - 0.85));
        pack.rotation.set(-0.32 * m.tilt, 0, 0.045 * lift + 0.18 * m.turn);
      }
    }
    function stopGait(rig) {
      if (!rig.gait) return;
      rig.gait = null;
      const pack = rig.to.userData.packMesh;
      if (pack) {
        pack.position.y = 0;
        pack.rotation.set(0, 0, 0);
      }
    }
    // Mira a un compañero cercano delante del personaje, sin girarse de espaldas al jugador.
    function glanceAt(avatar, other) {
      const dx = other.position.x - avatar.position.x, dz = other.position.z - avatar.position.z,
        dist2 = dx * dx + dz * dz;
      if (dist2 < 0.12 || dist2 > 25) return null;
      const angle = adiff(Math.atan2(dx, dz), avatar.rotation.y);
      return Math.abs(angle) < 1.6 ? clamp(angle * 0.7, -0.68, 0.68) : null;
    }
    function poseFriend(g, id, look, dt, visible, act, mounted) {
      let p = remoteLooks.get(id);
      if (!visible || !Array.isArray(look) || (look.length !== 16 && look.length !== 14) ||
          typeof look[0] !== 'string' || !look.every((v, i) => !i || (Number.isFinite(v) && Math.abs(v) <= 20000))) {
        if (p?.animal) p.animal.visible = false;
        if (p) p.avatar = null;
        stopGait(g.userData);
        return;
      }
      const [petId, pack, mood, action, progress, motion, tilt, speed, x, y, z, yaw, pace, pose] = look,
        u = g.userData, { a1, a2, l1, l2, hd, to } = u, t = U.time.value, ease = 1 - Math.exp(-dt * 10);
      if (p && p.petId !== petId) { clearFriend(id); p = null; }
      if (!p) {
        p = { petId, ph: 0, target: new T.Vector3(), pet: { sit: 0, ph: 0, affection: 0 } };
        remoteLooks.set(id, p);
      }
      equipPack(to, pack);
      p.avatar = g;
      const face = hd.children[0];
      u.expression = styleHead(face, look[14], look[15]);
      for (const { mesh, s } of face.userData.locks) {
        mesh.rotation.x = still ? 0 : Math.sin(t * 2.7 + s) * 0.037 + clamp(speed / 65) * 0.19;
        mesh.rotation.z = still ? 0 : (act === 1 ? l1.rotation.x * 0.14 : 0) + Math.sin(t * 1.7) * 0.04;
      }
      personalFace(u.expression, t + 0.8, mood);
      u.joints ??= [l1, l2, a1, a2].map((limb) => limb.userData.j);
      u.joints.forEach((j) => j.value = 0);
      for (const part of [a1, a2, l1, l2]) part.rotation.set(part.rotation.x, 0, 0);
      to.rotation.set(0, 0, 0);
      hd.rotation.set(0, 0, hd.rotation.z);
      g.rotation.set(g.rotation.x, g.rotation.y, 0, 'YXZ');
      const skating = motion >= 1 && motion <= 3 && area === 'hielo';
      if (skating && !u.skates) u.skates = [l1, l2].map(skateBlade);
      u.skates?.forEach((m) => m.visible = skating);
      p.sp = speed / 10;
      const walking = !still && !mounted && !skating && !action && act <= 1;
      if (!walking) stopGait(u);
      if (act === 4) {
        p.ph += dt * (1.6 + p.sp * 1.5);
        p.pi = g.rotation.x = lerp(p.pi??tilt/100,tilt/100,ease);
        p.cae = motion === 5;
        to.position.y = 0.44;
        swimStroke(u, p, motion === 4, dt);
      } else if (skating && act !== 3) {
        p.ph += dt * (1.5 + p.sp * 0.32);
        p.lean = tilt / 100;
        p.frena = motion === 3;
        skateStride(u, g, p, motion === 2, false);
      } else if (action && act <= 1) {
        const goal = progress / 100;
        p.progress = p.action !== action || p.progress == null || goal < p.progress ? goal : p.progress + (goal - p.progress) * (1 - Math.exp(-dt * 21));
        animateGesture(u, u.expression, action, p.progress);
      } else if (walking) {
        onFoot(u, g, act === 1 ? p.sp : 0, dt);
        const gaze = act === 0 ? glanceAt(g, hero) ?? 0 : 0;
        u.gait.gaze += (gaze - u.gait.gaze) * (1 - Math.exp(-dt * 5));
        hd.rotation.y += u.gait.gaze;
      } else if (act === 1) {
        const stride = l1.rotation.x;
        to.rotation.set(0.15 * clamp(p.sp / 7), stride * 0.2, stride * 0.07);
        u.joints[0].value = Math.max(0, -stride);
        u.joints[1].value = Math.max(0, stride);
        u.joints[2].value = u.joints[3].value = -0.42;
      }
      if(act!==4){p.pi=undefined;p.stroke=null;p.depthBlend=0}
      if(!mounted && (act===6 || (act<=1 && !action && !skating && u.sit)))sitPose(u,act===6,dt);
      else u.sit=0;
      p.action = action;
      if (!petId || !Object.hasOwn(PETS, petId)) return;
      if (!p.animal) {
        p.animal = petMesh(petId);
        p.animal.name = 'roomPet';
        p.animal.visible = false;
        scene.add(p.animal);
      }
      const m = p.animal, body = m.userData, buddy = p.pet;
      p.target.set(x, y, z);
      const follow = !m.visible || m.position.distanceToSquared(p.target) > 25 ? 1 : ease;
      m.visible = true;
      m.position.lerp(p.target, follow);
      m.rotation.y += adiff(yaw, m.rotation.y) * follow;
      buddy.sp = pace / 10;
      buddy.sit += ((pose === 1 || pose === 3 ? 1 : 0) - buddy.sit) * ease;
      buddy.sleeping = pose === 3 ? 1 : 0;
      buddy.affection += ((pose === 2 ? 0.8 : 0) - buddy.affection) * ease;
      if (body.bird) {
        m.rotation.x = (1 - buddy.sit) * 0.5;
        poseWings(buddy, body, 1 - buddy.sit, t);
      } else {
        if (buddy.sp > 0.15) buddy.ph += dt * (4 + buddy.sp * 3.6);
        posePaws(buddy, body, t, false, false);
      }
    }
    const reaction = { gaze: 0, rain: 0, cold: 0, loss: 0, trophy: 0, rarity: 1 };
    function petGreeting() {
      return pet && pet.affection > 0 && mode === 'play' && pl.v < 0.35 && !G && !F && !dig && !boatOn && !ward
        ? Math.sin(pet.affection * Math.PI / 1.6) ** 2
        : 0;
    }
    function heroMood(dt, stride, run) {
      const t = U.time.value,
        face = (heads[S.who] || heads.nico).userData,
        greet = petGreeting(),
        bite = F?.st === 'bite',
        pull = F?.st === 'reel' ? clamp(F.ten) : 0,
        show = mode === 'show',
        free = mode === 'play' && !boatOn && !G && !F && !ward && !dig && !drill && !obra &&
          !pat.on && !nad.on && !pir.du && !pir.can && !pir.tir && !pir.nido && !fer.g && !fer.ride && !brv.tim,
        idle = free && pl.v < 0.25,
        ease = 1 - Math.exp(-dt * 5);
      reaction.loss = Math.max(0, reaction.loss - dt);
      const slump = reaction.loss > 0 ? Math.sin(Math.PI * reaction.loss / 1.25) : 0;
      express(face.expression, t + 0.8,
        bite ? 1 : show ? 0.72 : pull * 0.55 + run * 0.2,
        show || mode === 'foto' || ward ? 1 : greet - pull - slump);
      if (styleIndex(S.mood) && !bite && !show && !pull && !slump && !greet)
        personalFace(face.expression, t + 0.8, S.mood);
      for (const { mesh, s } of face.locks) {
        mesh.rotation.x = still ? 0 : stride * (0.17 + Math.sin(pl.ph * 2 - 0.8) * 0.085) + Math.sin(t * 2.7 + s) * 0.037;
        mesh.rotation.z = still ? 0 : giro * 0.52 + s * stride * (0.21 + 0.13 * Math.cos(pl.ph)) + Math.sin(t * 1.7) * 0.04;
      }
      if (still) return;
      const walking = free && !greet && !seat && !socialPose && !passage && !viaje && !pir.pala && !arenaSession;
      if (walking) onFoot(localRig, hero, pl.v, dt, pl.ph, rodHand || rodSw > 0);
      else stopGait(localRig);
      const exposed = idle && !greet && area !== 'casa';
      reaction.rain += ((exposed && area !== 'hielo' ? U.rain.value : 0) - reaction.rain) * ease;
      reaction.cold += ((exposed && area === 'hielo' ? 1 : 0) - reaction.cold) * ease;
      let gaze = 0;
      if (idle && !greet) {
        let best = 5.8;
        for (const p of GENTE) {
          if (!p.g.visible) continue;
          const dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz);
          if (d >= best) continue;
          const angle = adiff(Math.atan2(dx, dz), hero.rotation.y);
          if (Math.abs(angle) > 1.62) continue;
          best = d;
          gaze = clamp(angle * 0.66, -0.66, 0.66);
        }
        for (const peer of remoteLooks.values()) {
          if (!peer.avatar?.visible) continue;
          const angle = glanceAt(hero, peer.avatar);
          if (angle == null) continue;
          gaze = angle;
          break;
        }
      }
      reaction.gaze += (gaze - reaction.gaze) * ease;
      if (show) {
        reaction.trophy += dt;
        const jump = Math.sin(Math.PI * clamp(reaction.trophy / 0.63)),
          rare = clamp((reaction.rarity - 1) / 4);
        hero.position.y += jump * (0.09 + 0.25 * rare);
        torso.rotation.z += (0.036 + 0.066 * rare) * Math.sin(t * 4.2);
        head.rotation.x -= 0.08 + 0.21 * jump;
        aL.rotation.z -= jump * 0.24;
        aR.rotation.z += jump * 0.24;
      } else if (boatOn) {
        torso.rotation.z += boat.rotation.z * 1.8;
        head.rotation.z -= boat.rotation.z;
      } else if (F) {
        head.rotation.x += bite ? -0.15 : 0.085 + pull * 0.12;
        torso.rotation.z -= pull * 0.12;
      } else if (free) {
        const sway = Math.sin(pl.ph - 0.26) * stride,
          shiver = reaction.cold * (0.32 + 0.68 * Math.max(0, Math.sin(t * 1.65))),
          shield = reaction.rain * (0.44 + 0.56 * sm(clamp(Math.sin(t * 1.2) + 0.4)));
        if (!walking) torso.rotation.y -= sway * 0.14;
        torso.rotation.z += shiver * Math.sin(32 * t) * 0.023;
        head.rotation.y += reaction.gaze + (walking ? 0 : sway * 0.1);
        head.rotation.x += slump * 0.34 + 0.14 * shield + 0.11 * shiver;
        head.rotation.z += slump * Math.sin(t * 11) * 0.09;
        aL.rotation.x -= 2.1 * shield + 0.83 * reaction.cold;
        aL.rotation.y -= 0.47 * shield + 0.67 * reaction.cold;
        jL[2].value -= 0.81 * shield + 0.99 * reaction.cold;
        if (!rodHand && rodSw <= 0) {
          aR.rotation.x = (walking ? aR.rotation.x : sway * 0.87) - 0.82 * reaction.cold;
          aR.rotation.y += 0.73 * reaction.cold;
          jL[3].value -= 1.02 * reaction.cold;
        }
        if (greet && pet.g.userData.bird) {
          head.rotation.y += greet * 0.8;
          head.rotation.z -= greet * 0.2;
        } else if (greet) {
          torso.rotation.x += 0.91 * greet;
          head.rotation.x -= 0.2 * greet;
          torso.position.y -= 0.13 * greet;
          jL[0].value += 0.79 * greet;
          jL[1].value += 0.79 * greet;
          lL.rotation.x -= 0.42 * greet;
          lR.rotation.x -= 0.42 * greet;
          aL.rotation.x -= greet * (1.18 + 0.2 * Math.sin(t * 15));
          aL.rotation.z -= 0.36 * greet;
        }
      }
    }
    function vivo(dt) {
      const t = U.time.value,
        v = boatOn ? 0 : pl.v,
        am = clamp(v / 3) * (0.55 + 0.5 * clamp(v / 7)),
        ph = pl.ph,
        run = clamp((v - 4) / 3.4),
        w = adiff(hero.rotation.y, yawA) / Math.max(dt, 0.008);
      yawA = hero.rotation.y;
      giro += (clamp(w * 0.045, -0.24, 0.24) * clamp(v / 4) - giro) * (1 - Math.exp(-dt * 7));
      const free = mode === 'play' && !F && !dig;
      jL[0].value = free ? 0.07 + Math.max(0, -Math.cos(ph)) * am * (0.75 + 0.8 * run) : 0;
      jL[1].value = free ? 0.07 + Math.max(0, Math.cos(ph)) * am * (0.75 + 0.8 * run) : 0;
      if (boatOn) jL[0].value = jL[1].value = 0.3;
      const el = free ? -(0.16 + am * 0.35 + run * 0.75) : F ? -0.12 : 0;
      jL[2].value = el;
      jL[3].value = rodHand ? 0 : el;
      if (free) {
        torso.rotation.z += giro;
        torso.rotation.y += giro * 0.5;
        head.rotation.z -= giro * 0.7;
        head.rotation.y += v < 0.2 ? Math.sin(t * 0.55) * 0.22 * Math.max(0, Math.sin(t * 0.23)) : 0;
        if (v < 0.2) {
          torso.rotation.z += Math.sin(t * 0.8) * 0.018;
          const b = 1 + Math.sin(t * 2.1) * 0.008;
          torso.scale.set(b, 1 / b, b);
        } else {
          const q = Math.abs(Math.cos(ph)) * am * 0.035;
          torso.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5);
        }
      } else torso.scale.set(1, 1, 1);
      const vi = 0.35 + clamp(v / 6);
      cola.forEach((g, i) => {
        const d = i ? 0 : 1.15 * (1 - clamp(v / 6.5));
        g.rotation.x =
          (i ? 0 : -d) + Math.sin(t * (3 + vi * 7) - i * 1.1) * (0.1 + 0.2 * vi * (i + 1) * 0.4) * (i ? 1 : 0.4);
        g.rotation.y = Math.sin(t * (2.4 + vi * 5) - i * 0.9) * (0.07 + 0.13 * vi) - giro * 0.8;
      });
      cola[0].visible = !cola.no && (mode !== 'foto' || !phV);
      heroMood(dt, am, run);
    }

    /* ───────── Hora y clima ───────── */
    const KF = [
      [0, '#0a1b45', '#2b4d84', '#a9c6ff', 1.1, '#6f92dc', '#26405c', 1.35],
      [4.9, '#13265a', '#3d5a90', '#a9c6ff', 0.9, '#6f92dc', '#26405c', 1.3],
      [5.3, '#2a4285', '#a06f94', '#ffa67a', 0.05, '#8a93cf', '#4a4f6a', 1.3],
      [6.6, '#607fc8', '#ffc3ac', '#ffb47c', 2.4, '#ffdae0', '#8a8a64', 1.4],
      [9, '#1f86dd', '#bfe9f3', '#fff0cf', 3.3, '#dff3ff', '#94b36a', 1.45],
      [15.5, '#1f86dd', '#c8ecf0', '#fff0cf', 3.3, '#dff3ff', '#94b36a', 1.45],
      [17.8, '#565bb4', '#ffac72', '#ff9a55', 2.9, '#ffd0d5', '#957a5c', 1.4],
      [19.1, '#28387e', '#c4718a', '#ff8a5f', 0.05, '#8d86c4', '#4a4560', 1.3],
      [19.7, '#14265c', '#4a568f', '#a9c6ff', 0.7, '#6f92dc', '#26405c', 1.3],
      [24, '#0a1b45', '#2b4d84', '#a9c6ff', 1.1, '#6f92dc', '#26405c', 1.35],
    ].map((k) => k.map((v, i) => (typeof v === 'string' ? C(v) : v)));
    const WX = {
      sol: { n: 'Despejado', c: 0.32, r: 0, f: 1 },
      nube: { n: 'Nublado', c: 0.75, r: 0, f: 0.85 },
      lluvia: { n: 'Lluvia', c: 1.05, r: 1, f: 0.6 },
      niebla: { n: 'Niebla', c: 0.6, r: 0, f: 0.24 },
    };
    let wx = 'sol',
      wxT = 110,
      wc = 0.32,
      wf = 1;
    const lightD = V();
    const isNight = () => S.hour < 5.3 || S.hour > 19.1,
      phase = () => {
        const h = S.hour;
        return (h >= 5 && h < 7.6) || (h >= 17 && h < 19.4)
          ? ['ocaso', h >= 7 || (h < 18 && h > 12) ? 'dia' : 'noche']
          : h >= 7.6 && h < 17
            ? ['dia']
            : ['noche'];
      };
    // Un día dura 528 segundos reales. Todas las salas comparten seis franjas
    // de cuatro horas por día y un ciclo de dos días, sin depender de los FPS.
    let sharedNow = null;
    const forecast = ['nube', 'niebla', 'sol', 'lluvia', 'sol', 'nube', 'sol', 'lluvia', 'nube', 'sol', 'lluvia', 'sol'];
    function skyStep(dt) {
      S.t += dt / 22;
      const now = sharedNow?.();
      if (Number.isFinite(now) && now >= 0) {
        if (personalClock?.owner !== S) {
          const storm = area === 'mar' && !brv.en && brv.to;
          personalClock = { owner: S, hour: S.hour, wx, wxT, storm };
        }
        personalClock.hour = (personalClock.hour + dt / 22) % 24;
        S.hour = (now % 528000) / 22000;
        const period = Math.floor(now / 88000) % forecast.length;
        wx = forecast[period];
        const prev = WX[forecast[(period + forecast.length - 1) % forecast.length]];
        const next = WX[wx], progress = sm((now % 88000) / 9000);
        wc = lerp(prev.c, next.c, progress);
        wf = lerp(prev.f, next.f, progress);
        U.rain.value = lerp(prev.r, next.r, progress);
      } else {
        if (personalClock?.owner === S) {
          S.hour = personalClock.hour;
          wx = personalClock.wx;
          wxT = personalClock.wxT;
          if (area === 'mar') {
            brv.to = !brv.en && personalClock.storm ? 1 : 0;
            brv.tor = brv.to;
            if (brv.to) wx = 'lluvia';
            else if (wx === 'lluvia') wx = 'nube';
          }
        }
        personalClock = null;
        S.hour = (S.hour + dt / 22) % 24;
        wxT -= dt;
      }
      if (!personalClock && wxT < 0) {
        const h = S.hour,
          o =
            wx === 'sol'
              ? ['nube', 'lluvia', 'lluvia', h > 3 && h < 9 ? 'niebla' : 'nube']
              : ['sol', 'sol', wx === 'nube' ? 'lluvia' : 'nube'];
        wx = o[(Math.random() * o.length) | 0];
        wxT = wx === 'lluvia' ? 75 + Math.random() * 45 : 80 + Math.random() * 70;
      }
      if (!personalClock) {
        const w = WX[wx], k = 1 - Math.exp(-dt * 0.45);
        wc += (w.c - wc) * k;
        wf += (w.f - wf) * k;
        U.rain.value += (w.r - U.rain.value) * k;
      }
      let i = 0;
      while (KF[i + 1][0] < S.hour) i++;
      const a = KF[i],
        b = KF[i + 1],
        t = (S.hour - a[0]) / (b[0] - a[0]),
        g = clamp((wc - 0.4) / 0.65),
        mix = (o, n) => o.copy(a[n]).lerp(b[n], t);
      mix(skyU.top.value, 1);
      mix(skyU.hor.value, 2);
      mix(sun.color, 3);
      const night = clamp(
        isNight() ? 1 : S.hour < 6.2 ? (6.2 - S.hour) / 0.9 : S.hour > 18.3 ? (S.hour - 18.3) / 0.8 : 0,
      );
      const grey = C(0)
        .setRGB(0.42, 0.52, 0.58)
        .multiplyScalar(1 - 0.8 * night);
      skyU.top.value.lerp(grey, g * 0.62);
      skyU.hor.value.lerp(grey.clone().multiplyScalar(1.3), g * 0.6);
      sun.intensity = lerp(a[4], b[4], t) * (1 - 0.62 * g);
      mix(hemi.color, 5);
      mix(hemi.groundColor, 6);
      hemi.intensity = lerp(a[7], b[7], t) * (1 - 0.12 * g);
      skyU.night.value = night;
      skyU.cloud.value = wc;
      skyU.sunC.value.copy(sun.color).multiplyScalar(Math.min(1, sun.intensity / 2.4));
      skyU.lit.value
        .copy(sun.color)
        .lerp(C('#fff'), 0.45)
        .multiplyScalar(clamp(sun.intensity / 3.2, 0.16, 1) * (1 - 0.25 * g));
      const sa = ((S.hour - 6) / 12) * Math.PI;
      skyU.sun.value.set(Math.cos(sa) * 0.85, Math.sin(sa), -0.42).normalize();
      skyU.moon.value.set(-0.35, 0.42, -0.84).normalize();
      const day = S.hour > 5.3 && S.hour < 19.1;
      lightD.copy(day ? skyU.sun.value : V(-0.45, 0.72, -0.5));
      if (day) {
        lightD.z = 0.38;
        lightD.y = Math.max(lightD.y, 0.3);
      }
      lightD.normalize();
      watU.sun.value.copy(day ? skyU.sun.value : skyU.moon.value);
      const am = clamp((sun.intensity / 3.3) * 0.62 + hemi.intensity * 0.27, 0.22, 1);
      watU.amb.value
        .copy(sun.color)
        .lerp(hemi.color, 0.6)
        .multiplyScalar(am * lerp(1, 0.62, night));
      skyU.rainbow.value = wx === 'lluvia' || area === 'casa' ? 0 : Math.min(1, U.rain.value*3)*(1-night);
      const ih = area === 'hielo';
      skyU.aur.value = night * clamp(1.25 - wc * 0.95) * (ih ? 1 : S.album.reina ? 0.55 : 0);
      if (ih) {
        const cold = C('#d5e6f5').multiplyScalar(lerp(1, 0.2, night));
        skyU.hor.value.lerp(cold, 0.42);
        hemi.groundColor.lerp(C('#9fc0e4').multiplyScalar(lerp(1, 0.45, night)), 0.75);
        hemi.intensity *= 0.93;
        sun.intensity *= 0.86;
      }
      cryMat.emissiveIntensity = lerp(0.1, 0.62, night);
      scene.fog.color.copy(skyU.hor.value);
      const morningMist = sm(clamp(1 - Math.abs(S.hour - 6.35) / 1.8)) * (1 - g);
      scene.fog.near = watU.fogN.value = lerp(4, 75 - morningMist * 52, wf);
      scene.fog.far = watU.fogF.value = lerp(85, 620 - morningMist * 330, wf);
      const n = clamp(night + g * 0.35);
      glowMat.color.set('#fff0b8').multiplyScalar(lerp(0.75, 1.25, n));
      winMat.color.set('#4d7b88').lerp(C('#ffd070'), clamp(night * 1.3));
      lights.forEach((l) => (l.intensity = 26 * night));
      skyU.starTime.value = still ? 0 : (Number.isFinite(now) ? now / 1000 : U.time.value) % 176;
      flies.material.opacity = night * (1 - U.rain.value);
    }

    /* ───────── Sonido ───────── */
    let ac, master, wind, rainS;
    function audio() {
      if (ac) return;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return;
      }
      master = ac.createGain();
      master.gain.value = S.mute ? 0 : 1.15;
      const lim = ac.createDynamicsCompressor();
      lim.threshold.value = -10;
      lim.ratio.value = 8;
      lim.attack.value = 0.003;
      master.connect(lim).connect(ac.destination);
      const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const nz = (f, q, type, v) => {
        const s = ac.createBufferSource();
        s.buffer = b;
        s.loop = true;
        const l = ac.createBiquadFilter();
        l.type = type;
        l.frequency.value = f;
        l.Q.value = q;
        const g = ac.createGain();
        g.gain.value = v;
        s.connect(l).connect(g).connect(master);
        s.start();
        return g;
      };
      wind = nz(420, 0.6, 'lowpass', 0.09);
      rainS = nz(2600, 0.4, 'bandpass', 0);
      const o = ac.createOscillator(),
        og = ac.createGain();
      o.frequency.value = 0.16;
      og.gain.value = 0.045;
      o.connect(og).connect(wind.gain);
      o.start();
      audio.buf = b;
    }
    function tone(f, t = 0, l = 0.4, v = 0.15, type = 'sine', f2) {
      if (!ac || S.mute) return;
      const n = ac.currentTime + t,
        o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, n);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + l);
      g.gain.setValueAtTime(0, n);
      g.gain.linearRampToValueAtTime(v, n + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, n + l);
      o.connect(g).connect(master);
      o.start(n);
      o.stop(n + l + 0.05);
    }
    function plop(v = 0.4) {
      if (!ac || S.mute) return;
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        n = ac.currentTime;
      s.buffer = audio.buf;
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1500, n);
      f.frequency.exponentialRampToValueAtTime(350, n + 0.3);
      g.gain.setValueAtTime(v, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + 0.35);
      s.connect(f).connect(g).connect(master);
      s.start(n, Math.random());
      s.stop(n + 0.4);
    }
    let mt = 2,
      bt = 3;
    const ICS = [220, 246.9, 261.6, 329.6, 370, 440, 493.9, 523.3],
      SC = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    let mi = 3;
    let bgA = null,
      bgK = '',
      bgI = 0,
      bgBad = 0; // reproduce los MP3 de MUSICA, uno tras otro
    function bgm() {
      const l = MUSICA[area] || [],
        k = S.mus && !S.mute && l.length && !bgBad ? area : '';
      if (k !== bgK) {
        bgK = k;
        bgI = 0;
        if (bgA) bgA.pause();
        if (k) bgPlay();
      }
      return !!k;
    }
    function bgPlay() {
      const l = MUSICA[bgK];
      if (!bgA) {
        bgA = new Audio();
        bgA.volume = 0.38;
        bgA.onended = () => {
          bgI++;
          bgPlay();
        };
        bgA.onerror = () => {
          if (++bgBad > 3) return;
          bgI++;
          bgPlay();
        };
      }
      bgA.src = l[bgI % l.length];
      const p = bgA.play();
      if (p) p.catch(() => {});
    }
    function music(dt) {
      if (!ac) return;
      const own = bgm();
      const ic = area === 'hielo';
      const pu = area === 'puerto';
      rainS.gain.value = ic ? 0.018 : 0.16 * U.rain.value;
      if (area === 'casa') rainS.gain.value *= 0.3;
      wind.gain.value =
        area === 'casa'
          ? 0.025
          : ic
            ? 0.2 + 0.1 * U.rain.value
            : pu
              ? 0.17 + 0.1 * Math.sin(U.time.value * 0.55)
              : 0.09;
      mt -= dt;
      bt -= dt;
      if (own || !S.mus) mt = 1;
      if (mt < 0) {
        mt = [0.42, 0.42, 0.84, 1.26, 2.6][(Math.random() * 5) | 0];
        mi = clamp(mi + ((Math.random() * 5) | 0) - 2, 0, 7);
        const f = pu ? SC[mi] * (isNight() ? 1 : 2) * 0.75 : ic ? ICS[mi] * 2 : SC[mi] * (isNight() ? 0.5 : 1);
        tone(f, 0, ic ? 2.8 : 1.7, ic ? 0.035 : 0.055, ic ? 'sine' : 'triangle');
        if (Math.random() < 0.35) tone(f / 2, 0, 2.6, 0.05);
      }
      if (bt < 0) {
        bt = 2 + Math.random() * 6;
        if (ic);
        else if (pu && !isNight()) {
          for (let i = 0; i < 2 + Math.random() * 2; i++)
            tone(1500 + Math.random() * 200, i * 0.22, 0.17, 0.022, 'triangle', 900);
        } else if (!isNight() && wx !== 'lluvia') {
          const f = 2300 + Math.random() * 1300;
          for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f, i * 0.12, 0.09, 0.022, 'sine', f * 1.25);
        } else if (isNight()) for (let i = 0; i < 4; i++) tone(4100, i * 0.07, 0.05, 0.01);
      }
    }

    /* ───────── Estado y control ───────── */
    const pl = { x: START.x, z: START.z, y: 0, yaw: 0, v: 0, ph: 0 };
    {
      const p = pathPts[24];
      pl.yaw = Math.atan2(p[0] - pl.x, p[1] - pl.z);
    }
    let cy = pl.yaw + Math.PI,
      cp = 0.2,
      cd = 6.4,
      dragT = 0,
      mode = 'title',
      boatOn = false,
      hold = false,
      F = null,
      panelOn = false;
    const bt0 = { x: DOCK.x, z: DOCK.z, yaw: 1.75, v: 0, row: 0 },
      keys = {},
      stick = { x: 0, y: 0 };
    const ctar = V(),
      cpos = V();
    let toastT = 0;
    const toast = (t, s = 2.6) => {
      $('toast').textContent = t;
      $('toast').classList.add('on');
      toastT = s;
    };
    const GOALS = [
      'Ve al muelle del puerto',
      'Lanza el anzuelo desde el muelle',
      'Véndele un pez a Berta, la nutria de la tienda',
      'Sube al bote rojo junto al muelle',
      'Completa el álbum',
    ];
    const goal = () => {
      const n = Object.keys(S.album).length;
      $('goalHint').innerHTML =
        (S.step < 4 && area === 'lago'
          ? GOALS[S.step]
          : (area === 'feria'
              ? ferMeta()
              : area === 'pirata'
                ? pirMeta()
                : area === 'mar'
                  ? !S.faro
                    ? `Enciende el Faro Apagado: ${Object.keys(S.cris).length} de 3 cristales. Toma el timón de La Brava.`
                    : S.album.calamar
                      ? 'El Calamar colosal es tuyo. La Brava es tu casa.'
                      : S.rod < 2
                        ? 'Pesca, sube nasas y ahorra para la caña de montaña: los tiburones la piden.'
                        : 'En plena tormenta sube el Calamar colosal.'
                  : area === 'puerto'
                    ? !S.pto
                      ? 'Habla con Tila, en el puesto azul.'
                      : S.album.marlin
                        ? 'El Marlín es tuyo. Los barcos te saludan.'
                        : S.rod < 2
                          ? 'Vende a los barcos y consigue la caña de montaña para ir por el Marlín.'
                          : 'Busca al Marlín azul mar adentro, de día y en bote.'
                    : area === 'hielo'
                      ? !S.aug
                        ? 'Habla con Nilo en la cabaña.'
                        : S.album.reina
                          ? 'La Reina ya es leyenda. Mira la aurora.'
                          : 'Busca a la Reina del hielo de noche, junto al barco.'
                      : S.album.abuelo
                        ? S.album.reina
                          ? S.album.marlin
                            ? 'Atrapaste a las tres leyendas.'
                            : 'Abre el Mapa y viaja a Puerto Marea.'
                          : 'Abre el Mapa y viaja a la Isla Nevada.'
                        : S.rod < 2
                          ? 'Consigue la caña de montaña para ir por el Abuelo del lago.'
                          : 'Busca al Abuelo del lago de noche, en aguas hondas.'));
      $('goalList').innerHTML =
        `<small>Álbum de peces · ${n} de ${FISH.length}</small>` +
        (ev && area === 'lago' && S.gift !== dstr() ? `<small>${EV[ev].n}: ${EV[ev].g}, en la plaza</small>` : '') +
        (S.step > 1 ? `<small>${dline()}</small>` : '') +
        (S.step > 1
          ? S.ords
              .map(
                (o) =>
                  `<small>Encargo: ${FISH.find((f) => f.id === o.id).n} de ${o.min} cm o más, ${Math.min(o.n, fits(o).length)} de ${o.n}</small>`,
              )
              .join('')
          : '');
      const coins = $('coins');
      if (+coins.textContent < S.coins && coins.textContent && !still)
        coins.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 420);
      coins.textContent = S.coins;
      coins.setAttribute('aria-label', S.coins + ' monedas');
    };
    const adv = (n) => {
      if (n === 2 && tut) tut.sold = 1;
      if (S.step === n) {
        S.step++;
        goal();
        save();
        tone(523, 0, 0.3, 0.1, 'triangle');
        tone(784, 0.12, 0.5, 0.1, 'triangle');
      }
    };

    /* Encargos de Berta */
    const fits = (o) => S.bag.filter((q) => !q.star && q.id === o.id && q.cm >= o.min).sort((a, b) => a.cm - b.cm);
    const kept = () => new Set(S.ords.flatMap((o) => fits(o).slice(0, o.n)));
    function fillOrd() {
      while (S.ords.length < 3) {
        const L = FISH.filter((f) => open2(f) && f.r <= (S.odone < 3 ? 2 : 3) && !S.ords.some((o) => o.id === f.id)),
          f = L[(Math.random() * L.length) | 0],
          n = f.r === 1 ? 2 + ((Math.random() * 2) | 0) : f.r === 2 ? 1 + ((Math.random() * 2) | 0) : 1;
        S.ords.push({
          id: f.id,
          n,
          min: Math.round(lerp(f.cm[0], f.cm[1], 0.1 + Math.random() * 0.2)),
          pay: Math.round(n * f.p * 2.2 + 10),
          b: ['', 'lombriz', 'camaron', 'senuelo'][f.r],
          k: [0, 5, 3, 2][f.r],
        });
      }
    }
    function openChest(i) {
      const first = !(i in S.chest),
        k = first || Math.random() < 0.35 ? 'senuelo' : 'camaron',
        n = first ? 3 : k === 'senuelo' ? 1 : 3,
        c = first ? 80 : 15;
      S.chest[i] = S.t + 24;
      S.coins += c;
      S.bait[k] += n;
      goal();
      save();
      [659, 880, 1175].forEach((q, j) => tone(q, j * 0.09, 0.4, 0.1, 'triangle'));
      toast(`Cofre: ${c} monedas y ${n} × ${BAITS[k].n}. Se llena otra vez en un día`, 4);
    }

    const canStand = (x, z) => {
      if(Math.abs(x-1100)<140 && Math.abs(z)<250)
        return (Math.abs(x-1100)<=2.3 && z>=-84 && z<=28) ||
          [28,0,-28,-56,-84].some(c=>Math.hypot(x-1100,z-c)<12);
      if (z < -12000) return pisoF(x, z) !== null || (ferH(x, z) > -0.4 && !ferW(x, z - FZ));
      if (z < -7000)
        return pisoP(x, z) !== null || (pirH(x, z) > -0.4 && !craW(x, z - PTZ) && !frtW(x, z - PTZ) && !casW(x, z));
      if (z < -1500) return cubierta(x, z);
      if (z > 1500) return Math.abs(x) < 5.05 && z > 2995.95 && z < 3004.3 && !homeHit(x, z - 3000);
      if (x < -1500) {
        const u = x - PX;
        return onDeck(x, z) || (u > -66 && u < 54 && z < 37.5 && height(x, z) > -0.38);
      }
      if (x > 1500) return iceD(x, z) < 30;
      if (onDeck(x, z)) return true;
      const y = height(x, z);
      return (y > -0.38 && ((y < 20 && landD(x, z) < 96) || (y < 16 && rioQ(x, z) < 34))) || puente(x, z) > 0;
    };
    const blocked = (x, z) =>
      (x > 1500 && holes.some((h) => (x - h.x) ** 2 + (z - h.z) ** 2 < 1.1)) ||
      nearbySolids(x, z).some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + 0.32) ** 2);
    const wet = (x, z) =>
      z < -12000
        ? pisoF(x, z) === null && ferH(x, z) < -0.45
        : z < -7000
          ? pisoP(x, z) === null && pirH(x, z) < -0.45 && !casW(x, z)
          : z < -1500
            ? ((q) => q < -17 || q > 18.6 || Math.abs(x) > anchoB(q) + 0.9)(z - MZ) &&
              pisa(x, z) === null &&
              height(x, z) < -0.4
            : x > 1500
              ? holes.some((h) => (x - h.x) ** 2 + (z - h.z) ** 2 < 0.8)
              : !onDeck(x, z) && height(x, z) < -0.45;
    function castSpot(p) {
      if (area === 'hielo') {
        const n = nearHole(pl.x, pl.z);
        return n && n.d < 4.6 && !drill ? { x: n.h.x, z: n.h.z, d: n.d } : null;
      }
      const o = boatOn ? bt0 : pl,
        max = 4 + p * RODS[S.rod].range;
      let best = null;
      for (let d = 2.6; d <= max; d += 0.4) {
        const x = o.x + Math.sin(pl.yaw) * d,
          z = o.z + Math.cos(pl.yaw) * d;
        if (wet(x, z)) best = { x, z, d };
      }
      return best;
    }
    const exitSpot = () => {
      let b = null,
        m = 1e9;
      for (let r = 1.6; r < 6.2; r += 0.7)
        for (let a = 0; a < TAU; a += 0.35) {
          const x = bt0.x + Math.cos(a) * r,
            z = bt0.z + Math.sin(a) * r;
          if ((onDeck(x, z) || height(x, z) > 0.12) && !blocked(x, z) && r < m) {
            m = r;
            b = { x, z };
          }
        }
      return b;
    };
    function zones(x, z) {
      if (z < -12000) return ['any'];
      if (z < -7000) return Math.hypot(x - PIX.lag[0], z - PTZ - PIX.lag[1]) < 13 ? ['laguna'] : ['any', 'bahia'];
      if (z < -1500) return ['any', brv.tor > 0.5 ? 'tormenta' : 'calma'];
      if (x < -1500) {
        const u = x - PX,
          o = ['any'];
        if (z < -78) o.push('mar');
        else if (u < -13) o.push('playa');
        else o.push('muelle');
        return o;
      }
      if (x > 1500) {
        const d = iceD(x, z),
          o = ['any'];
        if (d > -17) o.push('orilla');
        if (d < -26) o.push('hondo');
        if (Math.hypot(x - SHIP.x, z - SHIP.z) < 21) o.push('barco');
        return o;
      }
      const d = -height(x, z),
        o = ['any'];
      if (d < 3) o.push('orilla');
      if (d > 5.2) o.push('hondo');
      if (ISL.some((i) => Math.hypot(x - i.x, z - i.z) < i.r + 13)) o.push('isla');
      if (cueQ(x, z) < 1 && cuD(x, z) > 8) return ['any', 'cueva'];
      if (rioQ(x, z) < 1 && x < -92) return ['any', 'orilla', 'rio'];
      if (Math.hypot(x - fallP.x, z - fallP.z) < 30) o.push('cascada');
      return o;
    }
    const bigK = (f) => {
      const g = HOOKS[S.hook].big,
        c = f.cm[1];
      return g > 0
        ? c < 45
          ? 0.3
          : c > 80
            ? f.r > 3
              ? 1.25
              : 1.7
            : 1
        : g < 0
          ? c < 45
            ? 1.6
            : c > 80
              ? 0.45
              : 1
          : 1;
    };
    function pick(x, z, bait) {
      if(sharedNow && area==='lago' && !tut && [1,4].includes(nextEvent(sharedNow())) && S.rod>=2 &&
          Math.abs(x)<35 && Math.abs(z-PZ)<68 && Math.random()<.17)return byId('abuelo');
      const zs = zones(x, z),
        ph = phase(),
        b = bait ? BAITS[bait].boost : 0.75;
      const L = FISH.filter(
        (f) =>
          (f.w || 0) === (z < -12000 ? 5 : z < -7000 ? 4 : z < -1500 ? 3 : x > 1500 ? 1 : x < -1500 ? 2 : 0) &&
          zs.includes(f.z) &&
          (!f.td || (f.td === 'alta' ? tide > 0.15 : tide < -0.15)) &&
          (f.t === 'any' || ph.includes(f.t)) &&
          (!f.rain || U.rain.value > 0.4) &&
          (f.rod || 0) <= S.rod,
      ).map((f) => [
        f,
        [0, 60, 30, 13, 5, 2][f.r] *
          Math.pow(b, f.r - 1) *
          (bait ? (favB(f.id, bait) ? [0, 2.6, 2.6, 2.2, 1.1, 1.2][f.r] : 0.7) : 0.8) *
          bigK(f) *
          (f.z === 'any' ? 1 : f.z === 'rio' || f.z === 'cueva' ? 3.4 : 1.5) *
          (f.rain ? 2.4 : 1) *
          (f.w === 3 && brv.banco && f.r > 2 && !f.boss ? 1.9 : 1) *
          (S.album[f.id] ? 1 : 1.35),
      ]);
      let s = L.reduce((a, q) => a + q[1], 0) * Math.random();
      for (const q of L) if ((s -= q[1]) <= 0) return q[0];
      return FISH[x > 1500 ? 15 : x < -1500 ? 20 : 2];
    }

    /* Acciones según el contexto */
    let seat = null, seatAnchor=null;
    function sitPose(rig,seated,dt){
      const {to,hd,l1,l2,a1,a2,joints}=rig;
      rig.sit=still?+seated:clamp((rig.sit||0)+dt*(seated?2.45:-3.4));
      const t=sm(rig.sit), lean=Math.sin(Math.PI*t);
      const swing=still?0:Math.sin(U.time.value*2.8)*.075;
      to.rotation.x=lerp(to.rotation.x,.09,t)+lean*.27;
      hd.rotation.x=lerp(hd.rotation.x,-.07,t)-lean*.11;
      l1.rotation.x=lerp(l1.rotation.x,-1.42+swing,t);
      l2.rotation.x=lerp(l2.rotation.x,-1.42-swing,t);
      a1.rotation.x=lerp(a1.rotation.x,-.68,t)-lean*.2;
      a2.rotation.x=lerp(a2.rotation.x,-.68,t)-lean*.2;
      a1.rotation.z=lerp(a1.rotation.z,.13,t);
      a2.rotation.z=lerp(a2.rotation.z,-.13,t);
      joints[0].value=lerp(joints[0].value,1.28-swing,t);
      joints[1].value=lerp(joints[1].value,1.28+swing,t);
      joints[2].value=lerp(joints[2].value,-.55,t);
      joints[3].value=lerp(joints[3].value,-.55,t);
      return t;
    }
    let A = null,
      B = null;
    function context() {
      if(area==='ecos'){
        A=B=null;
        if(!panelOn && mode==='play' && !busy)A=campaign.active()?campaign.action():
          {l:'Campaña para dos',f:()=>friends.openPairs()};
        return;
      }
      if(passage && !panelOn){
        A={l:trawl?'Recoger red':'Lanzar red',f:()=>{
          if(trawl && trawl.meters<10)return toast('Faltan '+(10-trawl.meters)+' m de remolque.');
          friends.net(trawl?.key);
        }};
        B={l:exitSpot()?'Bajar a tierra':'Volver al embarque',f:()=>leavePassenger()};
        return;
      }
      if(trawl && boatOn && !panelOn && !F && !G){
        A=null;B=exitSpot()?{l:'Bajar a tierra',f:leave}:null;
        return;
      }
      if(task && mission && !panelOn && !busy && mode==='play' && !F && !seat && !G && !obra && !dig && !tut && !nad.on && !drill && !fer.g && !fer.ride){
        A=task;B=task.extra || (boatOn && exitSpot()?{l:'Bajar a tierra',f:leave}:null);
        return;
      }
      if(seat && !panelOn) {
        A={l:'Levantarse',f:()=>{seat=null}};
        B=null;
        return;
      }
      context1();
      if(!B && !panelOn && canGesture() && tours.near(area,pl.x,pl.z)){
        B={l:islandGames[area][3]+' en pareja',f:()=>friends.openPairs()};
      }
      if (!G && !panelOn && mode === 'play' && !busy && !(A && !A.h)) garCtx();
      else garC = null;
      if(area==='lago' && !B && !F && !G && !busy && !tut && !panelOn && !boatOn && !obra && !dig && mode==='play') {
        if (Math.abs(pl.x)<3.5 && pl.z<PZ-35 && pl.z>PZ-37 && pl.v<.3) {
          B={l:'Sentarse en el muelle',f:()=>{
            const others=friends.roster().filter(q=>q.area==='lago'&&q.act===6);
            const x=[pl.x,-2.4,-1.2,0,1.2,2.4].find(x=>others.every(q=>Math.abs(q.x-x)>1));
            seat={x:x??pl.x,z:PZ-36.72,y:DECK-.51,r:Math.PI};
            cy=0; cp=.13;
          }};
          return;
        }
        if(Math.abs(pl.x)<2.2 && Math.abs(pl.z-PZ+7)<2.6)
          B={l:'Dar de comer a los patos',f:()=>{
            scenery.feed();friends.pulse('feed');
            pl.yaw=-Math.PI/2;
            toast('¡Mira a la izquierda del muelle!');
          }};
        else if(Math.hypot(pl.x+5.35,pl.z-PZ+32)<2.1)
          B={l:'Leer la botella',f:()=>open(hd2('Carta a la deriva')+
            '<p>Quien encuentre esta carta, sigue la orilla hacia el oeste. Busca el río que se esconde entre los árboles. Al otro lado de los rápidos hay una laguna donde hasta el viento se queda en silencio.</p><p>Con cariño, una pescadora que se perdió a propósito.</p>')};
      }
    }
    function chairAction(){
      if(pl.v>=.3)return null;
      const chair=furnishing().mu.find(o=>['sillon','butaca','silla'].includes(o.k)&&
        Math.hypot(pl.x-o.x-Math.sin(o.r)*.9,pl.z-HZ-o.z-Math.cos(o.r)*.9)<1.05);
      if(!chair)return null;
      const x=chair.x+.13*Math.sin(chair.r),z=HZ+chair.z+.13*Math.cos(chair.r);
      const offsets=chair.k==='sillon'?[-.48,.48]:[0];
      const taken=friends.roster().filter(p=>p.area==='casa'&&p.act===6&&(p.inside||p.id)===(visiting()||friends.self()));
      const spots=offsets.map(d=>({x:x+Math.cos(chair.r)*d,z:z-Math.sin(chair.r)*d}));
      const spot=spots.find(q=>taken.every(p=>Math.hypot(q.x-p.x,q.z-p.z)>.68));
      if(spot)return {l:'Sentarse',f:()=>{seat={...spot,r:chair.r,y:chair.k==='silla'?.02:.13}}};
      return null;
    }
    function context1() {
      if (viaje) {
        A = B = null;
        return;
      }
      if (nad.on && area === 'puerto') {
        A = B = null;
        if (panelOn || busy || mode !== 'play' || nad.cae) return;
        A = { l: bajoN() ? 'Mantén para bajar' : 'Mantén para bucear', h: 1 };
        if (!bajoN()) {
          const m = alMuelle();
          if (m) B = { l: 'Subir al muelle', f: () => salirAgua(m[0], m[1]) };
          else if (Math.hypot(pl.x - bt0.x, pl.z - bt0.z) < 4.4)
            B = {
              l: 'Subir al bote',
              f: () => {
                salirAgua(pl.x, pl.z);
                board();
              },
            };
        }
        return;
      }
      if (obra) {
        A = { l: S.home ? 'Mudar la casa aquí' : 'Construir aquí: 300', f: placeCasa };
        B = { l: 'Cancelar', f: endObra };
        return;
      }
      if (mode === 'foto' || mode === 'edit') {
        A = B = null;
        return;
      }
      if (area === 'casa') {
        A = B = null;
        if (panelOn || busy || mode !== 'play') return;
        if (visit) {
          A = { l: 'Salir de visita', f: exitVisit };
          B=chairAction();
          return;
        }
        if (pl.z > HZ + 3.1) A = { l: 'Salir', f: () => travel(5) };
        else {
          const q = muHas('grande') || muHas('acuario');
          if (q && Math.hypot(pl.x - q.x - Math.sin(q.r) * 1.2, pl.z - HZ - q.z - Math.cos(q.r) * 1.2) < 1.9)
            A = { l: 'Ver acuario', f: acuario };
          else if (S.mu.some((o) => {
            if (o.k !== 'cama') return false;
            const dx = pl.x - o.x, dz = pl.z - HZ - o.z;
            return Math.abs(dx * Math.cos(o.r) - dz * Math.sin(o.r)) < 2.04 &&
              Math.abs(dx * Math.sin(o.r) + dz * Math.cos(o.r)) < 2.45;
          })) A = { l: 'Dormir 6 horas', f: rest };
        }
        if(!A)A=chairAction();
        B = { l: 'Decorar', f: decorar };
        return;
      }
      if (G) {
        A = B = null;
        if (G.k === 'patinaje' && pat.on && pl.v > 2.6) A = { l: 'Saltar', f: saltar };
        if (!panelOn && !busy && mode === 'play') B = { l: 'Rendirse', f: () => endG(1) };
        return;
      }
      context0();
      if (panelOn || mode !== 'play' || F || drill || dig || boatOn || busy) return;
      const q = TES.find((q) => q.on && Math.hypot(pl.x - q.x, pl.z - q.z) < 1.6);
      if (q) {
        A = { l: 'Recoger ' + q.n[0].toLowerCase() + q.n.slice(1), f: () => take(q) };
        return;
      }
      if (S.home && S.lot && area === S.lot.a) {
        const q = lotDoor();
        if (Math.hypot(pl.x - q.x, pl.z - q.z) < 2) {
          A = { l: 'Entrar a tu casa', f: () => travel(3) };
          return;
        }
      }
      if (!tut) for (const p of neighborHouses) {
        if (!p.g.visible || Math.hypot(pl.x - p.door.x, pl.z - p.door.z) >= 2) continue;
        A = { l: 'Visitar a ' + p.name, f: () => friends.visit(p.id) };
        return;
      }
      if (ev && !tut && area === 'lago' && S.gift !== dstr() && Math.hypot(pl.x - EVP.x, pl.z - EVP.z) < 3.5) {
        A = { l: 'Abrir el regalo de hoy', f: gift };
        return;
      }
      if (
        (area === 'mar' && (brv.tim || brv.vue > 0)) ||
        (area === 'pirata' && (pir.du || pir.can || pir.nido || pir.tir)) ||
        (area === 'feria' && (fer.g || fer.ride))
      )
        return;
      let b = null,
        m = 2.5;
      for (const p of GENTE) {
        if (!p.g.visible || (p === CAPI && tut)) continue;
        const d = Math.hypot(pl.x - p.x, pl.z - p.z);
        if (d < (p.host ? 2.05 : m)) {
          b = p;
          m = d;
        }
      }
      if (!b) {
        if (pet && !A && !B && pet.idle > 0.5 && Math.hypot(pet.x - pl.x, pet.z - pl.z) < 2.6)
          B = {
            l: ({ gata: 'Mimar a ', loro: 'Hablar con ' }[PETS[pet.id].k] || 'Acariciar a ') + PETS[pet.id].n,
            f: () => {
              heart = 1.3;
              hrt.position.set(pet.x, pet.g.position.y + 1.15, pet.z);
              pet.affection = 1.6;
              petVoice(1);
              say(
                PETS[pet.id].n,
                PETS[pet.id].k === 'loro'
                  ? [
                      '¡Pancho quiere pescado!',
                      '¡Se fue el grande! ¡Se fue el grande!',
                      '¡Buenas, buenas! ¿Picó o no picó?',
                      '¡Suelta, suelta, que se rompe!',
                      'Lorito real… ¡a pescar!',
                    ][(Math.random() * 5) | 0]
                  : PETS[pet.id].k === 'gata'
                    ? 'Ronronea y cierra los ojos.'
                    : ['Mueve la cola sin parar.', 'Se echa panza arriba.', 'Te lame la mano.'][
                        (Math.random() * 3) | 0
                      ],
                3,
              );
            },
          };
        return;
      }
      if (b.host) A = { l: 'Jugar con ' + b.n, f: () => miniMenu(b) };
      else if (!B) B = { l: (b.pet ? 'Acariciar a ' : 'Hablar con ') + b.n, f: () => chat(b) };
    }
    function context0() {
      A = B = null;
      if (panelOn || mode === 'title') return;
      if (mode === 'show') {
        A = { l: 'Guardar pez', f: endShow };
        return;
      }
      if (F) {
        if (F.st === 'wait') A = { l: 'Recoger la línea', f: () => stopFish('') };
        if (F.st === 'bite') A = { l: '¡Jala ahora!', f: hook };
        if (F.st === 'reel') A = { l: 'Mantén para recoger', h: 1 };
        if (F.st === 'charge') A = { l: 'Suelta para lanzar', h: 1 };
        return;
      }
      if (area === 'mar') return marCtx();
      if (area === 'pirata') return pirCtx();
      if (area === 'feria') return ferCtx();
      if (area === 'hielo') {
        if (drill) return;
        if (Math.hypot(pl.x - FOX.x, pl.z - FOX.z) < 2.9) {
          A = { l: 'Hablar con Nilo', f: nilo };
          return;
        }
        if (Math.hypot(pl.x - IFIRE.x, pl.z - IFIRE.z) < 2.9) {
          A = { l: 'Descansar 6 horas', f: rest };
          return;
        }
        if (Math.hypot(pl.x - ENTRY.x, pl.z - ENTRY.z - 4) < 3.6) {
          A = { l: 'Abrir el mapa', f: mapa };
          return;
        }
        const n = nearHole(pl.x, pl.z);
        if (pl.v < 0.6 && n.d < 4.6)
          A = {
            l: 'Mantén para lanzar',
            h: 1,
            f: () => {
              pl.yaw = Math.atan2(n.h.x - pl.x, n.h.z - pl.z);
              F = { st: 'charge', p: 0, up: 1 };
            },
          };
        const hx = pl.x + Math.sin(pl.yaw) * 1.8,
          hz = pl.z + Math.cos(pl.yaw) * 1.8;
        if (S.aug && pl.v < 0.6 && nearHole(hx, hz).d > 3.2 && iceD(hx, hz) < -4 && !blocked(hx, hz))
          B = {
            l: 'Abrir un agujero',
            f: () => {
              drill = { x: hx, z: hz, t: 0 };
            },
          };
        if (pat.on && pl.v > 2.6) {
          A = null;
          B = { l: 'Saltar', f: saltar };
        }
        return;
      }
      if (area === 'puerto') {
        if (dig) return;
        if (!boatOn) {
          if (Math.hypot(pl.x - TILA.x, pl.z - TILA.z + 3) < 2.6) {
            A = { l: 'Hablar con Tila', f: tilaTalk };
            return;
          }
          const s = docked();
          if (s && Math.hypot(pl.x - CAP.x, pl.z - CAP.z) < 2.8) {
            A = { l: 'Hablar con ' + s.cap, f: () => ship(s) };
            return;
          }
          if (Math.hypot(pl.x - PFIRE.x, pl.z - PFIRE.z) < 2.9) {
            A = { l: 'Descansar 6 horas', f: rest };
            return;
          }
          if (Math.hypot(pl.x - PBUS.x, pl.z - PBUS.z) < 5.4) {
            A = { l: 'Abrir el mapa', f: mapa };
            return;
          }
          const i = digs.findIndex((m) => m.visible && Math.hypot(pl.x - PX - m.position.x, pl.z - m.position.z) < 1.5);
          if (i >= 0) {
            A = {
              l: 'Excavar',
              f: () => {
                dig = { i, m: digs[i], t: 0 };
                pl.v = 0;
                pl.yaw = Math.atan2(digs[i].position.x + PX - pl.x, digs[i].position.z - pl.z);
              },
            };
            return;
          }
        }
      } else if (!boatOn && Math.hypot(pl.x - LBUS.x, pl.z - LBUS.z) < 4.6) {
        A = { l: 'Abrir el mapa', f: mapa };
        return;
      }
      if (gate.visible && Math.hypot(pl.x - fallP.x, pl.z - fallP.z) < 10) A = { l: 'Abrir el mapa', f: mapa };
      if (!boatOn) {
        const ci = chests.findIndex((c, i) => full(i) && Math.hypot(pl.x - c.x, pl.z - c.z) < 2.4);
        if (ci >= 0) A = { l: 'Abrir el cofre', f: () => openChest(ci) };
        if (area === 'lago' && Math.hypot(pl.x - JF.x, pl.z - JF.z) < 2.3) {
          A = { l: 'Hablar con Jacinta', f: semShop };
          return;
        }
        if (Math.hypot(pl.x - SHOP.x, pl.z - SHOP.z) < 2.8) {
          A = { l: 'Hablar con Berta', f: talk };
          return;
        }
        if (Math.hypot(pl.x - CAMP.x, pl.z - CAMP.z) < 2.6) {
          A = { l: 'Acampar 6 horas', f: rest };
          return;
        }
        if (Math.hypot(pl.x - FIRE.x, pl.z - FIRE.z) < 2.9) {
          A = { l: 'Descansar 6 horas', f: rest };
          return;
        }
        if (Math.hypot(pl.x - bt0.x, pl.z - bt0.z) < 4.4) B = { l: 'Subir al bote', f: board };
      } else if (exitSpot()) B = { l: 'Bajar a tierra', f: leave };
      else if (
        area === 'puerto' &&
        Math.abs(bt0.v) < 1.5 &&
        nadable(bt0.x + Math.cos(bt0.yaw) * 2, bt0.z - Math.sin(bt0.yaw) * 2)
      )
        B = {
          l: 'Tirarse al agua',
          f: () => {
            bt0.v = 0;
            pl.yaw = bt0.yaw + Math.PI / 2;
            alAgua(bt0.x + Math.cos(bt0.yaw) * 1.4, bt0.z - Math.sin(bt0.yaw) * 1.4, 0.5, 3);
          },
        };
      if (!boatOn && !B) {
        const q = borde();
        if (q)
          B = {
            l: 'Saltar al agua',
            f: () => {
              alAgua(pl.x + Math.sin(pl.yaw) * 0.8, pl.z + Math.cos(pl.yaw) * 0.8, QY - tide + 0.1, 4.2);
              tone(380, 0, 0.2, 0.08, 'triangle', 620);
            },
          };
      }
      if (!A && castSpot(1) && pl.v < 0.6 && Math.abs(bt0.v) < 1.2)
        A = {
          l: 'Mantén para lanzar',
          h: 1,
          f: () => {
            F = { st: 'charge', p: 0, up: 1 };
          },
        };
    }
    let actKey = '';
    function drawActs() {
      const L = [A && ['E', A.l], B && ['F', B.l]].filter(Boolean),
        k = JSON.stringify(L);
      if (k === actKey) return;
      actKey = k;
      $('acts').innerHTML = L.map((q) => `<button data-k="${q[0]}"><kbd>${q[0]}</kbd>${q[1]}</button>`).join('');
    }
    let hp = null;
    const press = () => {
        if (hold || busy) return;
        hold = true;
        context();
        if (A && A.f) A.f();
      },
      release = () => {
        hold = false;
        if (F && F.st === 'charge') throwLine();
      };
    $('acts').addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      e.preventDefault();
      if (b.dataset.k === 'E') {
        hp = e.pointerId;
        press();
      } else if (B) B.f();
    });
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(n, (e) => {
        if (e.pointerId === hp) {
          hp = null;
          release();
        }
      });
    $('acts').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const b = e.target.closest('button');
        if (b) b.dataset.k === 'E' ? press() : B && B.f();
      }
    });
    $('acts').addEventListener('keyup', (e) => {
      if (e.key === 'Enter') release();
    });

    function board() {
      boatOn = true;
      pl.v = 0;
      bt0.v = 0;
      plop(0.2);
      adv(3);
      toast(phone ? 'Rema y gira con la palanca' : 'W y S reman, A y D giran');
    }
    function leave() {
      const p = exitSpot();
      if (!p) return;
      boatOn = false;
      bt0.v = 0;
      pl.yaw = Math.atan2(p.x - bt0.x, p.z - bt0.z);
      pl.x = p.x;
      pl.z = p.z;
      save();
    }
    function fade(fn) {
      const f = document.createElement('div');
      f.style.cssText =
        'position:fixed;inset:0;background:#06202a;opacity:0;transition:opacity .5s;pointer-events:none';
      document.body.append(f);
      busy = true;
      requestAnimationFrame(() => (f.style.opacity = 1));
      setTimeout(() => {
        fn();
        save();
        f.style.opacity = 0;
        busy = false;
      }, 600);
      setTimeout(() => f.remove(), 1300);
    }
    let busy = false,
      wasBoat = false;
    function rest() {
      if (tut) return toast('Primero termina con el capitán');
      if (sharedNow) return toast('En una sala, todos comparten la hora. Vuelve a jugar a solas para adelantarla.', 5);
      fade(() => {
        if (sharedNow) return;
        S.hour = (S.hour + 6) % 24;
        S.t += 6;
        wxT = 0;
        skyStep(0.01);
        skyStep(8);
        toast(area === 'casa' ? 'Dormiste 6 horas en tu cama' : 'Descansaste junto al fuego');
      });
    }
    /* Viajes: 0 lago, 1 hielo, 2 puerto, 3 casa, 4 puerta de la cabaña, 5 salir de la casa */
    let lakeB = null;
    function leaveArea() {
      if(passage)leavePassenger(true);
      visit = null;
      seat=null;
      seatAnchor=null;
      localRig.sit=0;
      if (area === 'feria') ferFuera();
      if (area === 'pirata') pirFuera();
      if (area === 'mar') {
        hero.rotation.x = hero.rotation.z = 0;
        brv.tim = 0;
        brv.en = 0;
        $('rumbo').hidden = true;
        brv.pul = null;
        brv.ola = null;
        brv.torno = null;
        manto.visible = false;
      }
      if (nad.on) {
        nad.on = 0;
        hero.rotation.x = 0;
        $('aire').hidden = true;
      }
      if (area === 'puerto' && lakeB) lakeB = null;
      Object.assign(bt0, { x: DOCK.x, z: DOCK.z, yaw: 1.75, v: 0 });
      lights.forEach((l, i) => l.position.copy(lakeL[i]));
      boatOn = false;
      pl.v = 0;
      trail.length = 0;
      drill = dig = null;
      auger.visible = false;
    }
    let arrival = 0;
    function travel(k, onArrival, guest, returnDoor) {
      if (busy) return;
      if (k === 5 && visit) return exitVisit();
      fade(() => {
        if (guest && pendingVisit !== guest) return;
        leaveArea();
        pendingVisit = null;
        visit = guest || null;
        const kk = k === 5 ? homeIsland().k : k;
        cp = 0.2;
        const at = (a, x, z, y, c = y + Math.PI) => {
          area = a;
          pl.x = x;
          pl.z = z;
          pl.yaw = y;
          cy = c;
        };
        if (kk === 9) at('ecos',1100,34,Math.PI);
        else if (kk === 1) {
          at('hielo', ENTRY.x, ENTRY.z - 6, Math.PI);
          iFireL.position.copy(IFIRE).setY(IFIRE.y + 1.3);
        } else if (kk === 2) {
          at('puerto', PARR.x, PARR.z, Math.PI);
          Object.assign(bt0, PDOCK, { v: 0 });
          lakeB = 1;
          horn = null;
          tide = tideAt(S.hour);
        } else if (kk === 8) {
          at('feria', 0, FZ + 97, Math.PI);
          fer.nue();
        } else if (kk === 7) {
          at('pirata', 0, PTZ + 66, Math.PI);
          pir.nue();
        } else if (kk === 6) {
          at('mar', -3.6, MZ - 0.8, 0.35);
          brv.nue();
        } else if (kk === 3) {
          at('casa', 0, HZ + 2.7, Math.PI);
          buildHome();
          if (visit && homeHit(0, 2.7)) pl.z = HZ + 3.9;
          cp = 0.34;
        } else at('lago', 0, PZ + 7, Math.PI);
        const neighbor = returnDoor && neighborHouses.find((p) => p.id === returnDoor && p.L.a === area &&
          canStand(p.door.x, p.door.z) && !blocked(p.door.x, p.door.z));
        if (k === 5 || neighbor) {
          const q = neighbor ? neighbor.door : lotDoor();
          pl.x = q.x;
          pl.z = q.z;
          pl.yaw = neighbor ? neighbor.L.r : S.lot.r;
          cy = pl.yaw + 0.45;
          cp = 0.26;
        }
        if (pet) {
          pet.x = pl.x + 0.8;
          pet.z = pl.z + (k === 3 ? -0.6 : 0.4);
          pet.y = undefined;
          pet.first = undefined;
        }
        tip = null;
        skyStep(0.01);
        snap();
        goal();
        const n = [
          'Isla del Lago',
          'Isla Nevada',
          'Puerto Marea',
          visit ? 'De visita · Solo puedes mirar' : 'Tu casa',
          'Cabaña en venta',
          '',
          'Mar Abierto, a bordo de La Brava',
          'Isla Pirata',
          'Isla Feria',
          'Isla de los Ecos · Busca un compañero',
        ][k];
        if (n) toast(n, 3);
        arrival = still || k === 3 || k === 5 || onArrival ? 0 : 1;
        onArrival?.();
      });
    }
    /* Mapa del archipiélago */
    const ISLAS = [
        {
          k: 0,
          n: 'Isla del Lago',
          x: 185,
          y: 165,
          a: 'lago',
          d: 'Lago, tienda, semillas, el Río Bruma al oeste y una cueva detrás de la cascada.',
        },
        {
          k: 1,
          n: 'Isla Nevada',
          x: 465,
          y: 125,
          a: 'hielo',
          d: 'Pesca en agujeros en el hielo. De noche hay aurora.',
        },
        { k: 2, n: 'Puerto Marea', x: 725, y: 205, a: 'puerto', d: 'Playa, marea y barcos que pagan el doble.' },
        {
          k: 8,
          w: 5,
          n: 'Isla Feria',
          x: 190,
          y: 425,
          a: 'feria',
          d: 'Montaña rusa, rueda, carros chocones y puestos de juegos. Junta boletos y cámbialos por peluches.',
        },
        {
          k: 7,
          w: 4,
          n: 'Isla Pirata',
          x: 465,
          y: 405,
          a: 'pirata',
          d: 'Duelos de espada, cañones, una tirolina y un mapa roto en cuatro pedazos.',
        },
        {
          k: 6,
          w: 3,
          n: 'Mar Abierto',
          x: 735,
          y: 440,
          a: 'mar',
          d: 'Pesca peligrosa en La Brava: tormentas, tiburones, nasas y algo enorme.',
        },
        {k:9,a:'ecos',w:6,x:450,y:602,n:'Isla de los Ecos',d:'Cinco capítulos para dos. El avance se guarda en la sala.'},
      ],
      ISLA = (k) => ISLAS.find((q) => q.k === k),
      homeIsland = () => ISLAS.find((q) => q.a === S.lot?.a) || ISLA(0);
    const isleArt = [
      `<ellipse cx="0" cy="34" rx="128" ry="50" fill="#1b6f86"/><path d="M-122 20Q-112-26-50-30 0-52 58-32 122-24 120 20 104 60 20 62-100 66-122 20Z" fill="#f4dca4"/><path d="M-108 16Q-98-20-46-24 0-44 54-26 106-18 106 14 90 48 18 50-90 54-108 16Z" fill="#7cc652"/><path d="M-84-8L-50-74-22-22 0-88 34-18 52-52 80-6Z" fill="#8f97ad"/><path d="M-60-54l10-20 9 17-9-4ZM-11-60L0-88l13 26-12-6Z" fill="#fff"/><ellipse cx="4" cy="16" rx="60" ry="20" fill="#3fb7c9"/><path d="M-6-22h8v22h-8Z" fill="#dff6ff"/><path d="M4 34h8v16h-8Z" fill="#a8754a"/><path d="M-84 34v-14l12-10 12 10v14Z" fill="#fff0d2"/><path d="M-88 21l16-14 16 14Z" fill="#e8973a"/><path d="M76 34v-34h10v34Z" fill="#fff6dc"/><path d="M76 8h10v9h-10ZM74 0l7-9 7 9Z" fill="#e2473a"/><circle cx="-34" cy="38" r="9" fill="#3f9a55"/><circle cx="46" cy="40" r="10" fill="#f08a3c"/><circle cx="62" cy="35" r="8" fill="#3f9a55"/>`,
      `<ellipse cx="0" cy="34" rx="112" ry="44" fill="#1b6f86"/><path d="M-106 18Q-96-28-40-30 20-46 64-26 110-16 104 18 86 54 6 56-90 58-106 18Z" fill="#e6f1fb"/><path d="M-76-2L-44-70-16-18 12-84 50-6Z" fill="#8b9bbd"/><path d="M-60-36l16-34 15 28-14-6ZM-2-50l14-34 17 35-15-8Z" fill="#fff"/><ellipse cx="8" cy="22" rx="58" ry="18" fill="#9adcf0"/><path d="M-30 20l30 6 26-9M4 26l6 12" stroke="#fff" stroke-width="2.500" fill="none"/><path d="M20 22l26-3-5 10H25Z" fill="#7a4f3a"/><path d="M32 19V-6l12 16Z" fill="#e9e2d0" stroke="#7a4f3a" stroke-width="2.500"/><path d="M-84 34l10-26 10 26ZM-66 40l9-22 9 22ZM72 26l9-24 9 24Z" fill="#2f7180"/><path d="M-78 20l4-12 4 12ZM77 14l4-12 4 12Z" fill="#fff"/><path d="M-90-78q50-34 92-10t92-12" stroke="#7dffc9" stroke-width="7" fill="none" opacity=".75" stroke-linecap="round"/><path d="M-70-92q40-22 76-4t74-14" stroke="#b48cff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`,
      `<ellipse cx="0" cy="36" rx="122" ry="48" fill="#1b6f86"/><path d="M-116 22Q-104-20-46-26 10-44 66-26 116-16 112 22 92 58 4 60-98 62-116 22Z" fill="#f4dca4"/><path d="M-64-2Q-54-30 0-36 60-34 88-4 70 14 0 14-52 14-64-2Z" fill="#7cc652"/>${[
        ['#f6c667', -40, -8],
        ['#ef8a6b', -18, -14],
        ['#8fcfc4', 4, -10],
        ['#e7a3b5', 26, -14],
        ['#7fb2d8', 48, -8],
      ]
        .map(
          ([c, x, y]) =>
            `<path d="M${x} ${y + 22}v-20h19v20Z" fill="${c}"/><path d="M${x - 3} ${y + 3}l12.500-11 12.500 11Z" fill="#c9523a"/>`,
        )
        .join(
          '',
        )}<path d="M-6 30h62v10H-6Z" fill="#d6ccba"/><path d="M14 40h7v22h-7Z" fill="#a8754a"/><path d="M58 44h54l-9 16H66Z" fill="#22405f"/><path d="M68 34h12v10H68ZM82 30h12v14H82Z" fill="#ffd166"/><path d="M96 26h8v18h-8Z" fill="#fff"/><path d="M-84 34q4-20 0-38" stroke="#98704c" stroke-width="5" fill="none"/><path d="M-84-4q-20-10-28 6 14-8 28-6 4-16 24-12-14 2-24 12 18-2 22 14-8-12-22-14Z" fill="#3f9a55"/><path d="M-62 44q9-16 24 0Z" fill="#ff6a4d"/>`,
      `<ellipse cx="0" cy="32" rx="121" ry="39" fill="#155c70"/>
      <ellipse cx="0" cy="21" rx="116" ry="39" fill="#ffd797"/>
      <ellipse cx="0" cy="13" rx="103" ry="34" fill="#84c76b"/>
      <g transform="translate(-39 -27)">
        <path d="M-23 58 0 0 24 58" fill="none" stroke="#194b61" stroke-width="9"/>
        <circle r="44" fill="none" stroke="#fee396" stroke-width="6"/>
        ${Array.from({ length: 8 }, (_, i) => {
          const x = Math.round(Math.cos(i * Math.PI / 4) * 44);
          const y = Math.round(Math.sin(i * Math.PI / 4) * 44);
          return `<path d="M0 0L${x} ${y}" stroke="#fff4c6" stroke-width="3"/>
            <rect x="${x - 7}" y="${y - 5}" width="14" height="12" rx="4" fill="${['#d84845', '#feb339', '#4485cd', '#a34690'][i % 4]}" stroke="#fff7d2" stroke-width="2"/>`;
        }).join('')}
        <circle r="8" fill="#e45249" stroke="#fff3c8" stroke-width="3"/>
      </g>
      <path fill="#fff1ce" d="M16 28V-8h72v36Z"/>
      <path fill="#ed5252" d="M9-6 52-44 95-6ZM16-7h13v35H16Zm59 0h13v35H75Z"/>
      <path fill="#ffeac0" d="M37-6 52-44 67-6Z"/>
      <path fill="#994132" d="M41 28V12a11 11 0 1 1 22 0v16Z"/>
      <path fill="#ffce4f" d="M50-44v-24l28 7-24 8v9Z"/>`,
      `<ellipse cx="0" cy="36" rx="122" ry="39" fill="#156276"/>
      <path d="M-109 20Q-93-25-28-17 45-39 99-6 114 38 42 60-105 69-109 20Z" fill="#ffd28d"/>
      <ellipse cx="5" cy="12" rx="97" ry="29" fill="#6dba58"/>
      <path d="M-78 17Q-31 32 28 15L12 44H-61Z" fill="#944d39" stroke="#562924" stroke-width="4"/>
      <path d="M-73 25H19M-37 20V-76" stroke="#f6bd56" stroke-width="5"/>
      <path d="M-33-71Q-7-80 30-67L24-24Q-7-34-33-29Z" fill="#1a2338"/>
      <circle cx="-6" cy="-55" r="10" fill="#fff5db"/>
      <path d="M-11-55h3m4 0h3" stroke="#152139" stroke-width="4"/>
      <path d="M-19-45 6-37M-19-37 6-45" stroke="#fff4d9" stroke-width="3"/>
      <path d="M66 20Q70-14 48-42" stroke="#85482d" stroke-width="8" fill="none"/>
      <path d="M48-42Q0-64 13-13Q25-36 48-42Q67-83 96-56Q73-59 48-42Q95-53 95-12Q83-32 48-42Q51-68 27-75Q36-59 48-42Z" fill="#acea63" stroke="#276854" stroke-width="2"/>
      <path d="M32 22 48 38M32 38 48 22" stroke="#e44c36" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M-86 10h120l24-18-16 40H-66Z" fill="#1f3f63"/><path d="M-84 11h118l5-5h-126Z" fill="#e2473a"/><path d="M-50 8v-26h34v26ZM0 8v-60M0-46l40 42M0-46l-44 30" stroke="#ffb347" stroke-width="5" fill="#fff6dc"/><path d="M-44-12h22v9h-22Z" fill="#1f3f63"/><path d="M58 40q10-28 26-30-6 14 2 30Z" fill="#4a5a66"/><path d="M-96-50l16 0-9 16h12l-22 26 6-19h-11Z" fill="#ffd84d"/><path d="M-110 38q14-12 28 0t28 0 28 0 28 0 28 0 28 0 28 0" stroke="#bfe3e8" stroke-width="5" fill="none"/>`,
      `<ellipse rx="80" ry="34" fill="#f9d18d"/><ellipse cy="-7" rx="73" ry="30" fill="#4ea787"/>
        <path d="M-42 8v-41Q0-81 42-33V8H21v-31Q0-46-21-23V8Z" fill="#39506b"/>
        <path d="M0-31 12-10 0 12-12-10Z" fill="#9cfff7" stroke="#fffcd5" stroke-width="4"/>`,
    ];
    const hereK = () =>
      ({ lago: 0, hielo: 1, puerto: 2, mar: 6, pirata: 7, feria: 8, ecos: 9 })[
        area === 'casa' ? (visit?.house.a || S.lot?.a || 'lago') : area
      ];
    let sailing = false;
    // El plano usa el mismo norte (-Z) en todas las islas. Los puntos son solo
    // indicadores visuales, nunca modifican el movimiento del jugador.
    const islandBounds = {
      ecos:[1100,-28,36,84],
      lago: [0, 0, 243, 212], hielo: [IX, 0, 142, 142], puerto: [PX, -48, 158, 172],
      mar: [0, MZ, 60, 67], pirata: [0, PTZ, 120, 105], feria: [0, FZ, 130, 130],
    };
    const friendGuide = document.createElement('button');
    friendGuide.type = 'button';
    friendGuide.id = 'friendGuide';
    friendGuide.title = 'Dejar de seguir';
    friendGuide.hidden = true;
    friendGuide.innerHTML = '<i aria-hidden="true"></i><span></span><b aria-hidden="true">×</b>';
    $('hud').append(friendGuide);
    let following = '', guideAt = 0, chartKey = '';
    const chartRows = new Map();
    friendGuide.onclick = () => {
      following = '';
      friendGuide.hidden = true;
      canvas.focus();
    };
    const chartColors = ['#fdcc51', '#ff829e'];
    function samePlace(p) {
      return p.act !== 5 && p.area === area &&
        (area !== 'casa' || (p.inside || p.id) === (visiting() || friends.self()));
    }
    function chartPosition(p) {
      if (p.act === 5) return null;
      if (p.area !== 'casa') return p;
      const owner = p.inside || p.id;
      const L = owner === friends.self() ? S.lot : neighborHouses.find(q => q.id === owner)?.L;
      return L && { area: L.a, x: L.x, z: L.z };
    }
    function chartLabel(p) {
      if (p.act === 5) return 'Llegando…';
      const name = ISLAS.find(I => I.a === chartPosition(p)?.area)?.n;
      return p.area === 'casa' ? 'En casa' + (name ? ' · ' + name : '') : name || 'En camino';
    }
    function chartMark(p, index) {
      const point = chartPosition(p);
      const island = ISLAS.find(I => I.a === point?.area);
      if (!island) return;
      const [cx, cz, w, h] = islandBounds[point.area];
      const x = island.x + clamp((point.x - cx) / w, -1, 1) * 96;
      const y = island.y + clamp((point.z - cz) / h, -1, 1) * 49;
      const item = chartRows.get(p.id);
      const other = index && [...chartRows.values()][0];
      const shift = other && Math.hypot(other.x - x, other.y - y) < 34 ? 30 : 0;
      item.x = x;
      item.y = y;
      item.pin.setAttribute('transform', 'translate(' + (x + shift).toFixed(2) + ' ' + y.toFixed(2) + ')');
      item.pin.firstChild.setAttribute('d', 'M0-16L' + (-shift) + ' 0');
      item.pin.removeAttribute('display');
    }
    function friendChart(rows) {
      const list = $('chartList'), pins = $('chartPins');
      if (!list || !pins) return;
      const key = JSON.stringify(rows.map(p => p.id));
      if (chartKey !== key) {
        chartRows.clear();
        list.replaceChildren();
        pins.replaceChildren();
        list.hidden = !rows.length;
        rows.forEach((p, index) => {
          const row = document.createElement('div'), pin = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          const color = chartColors[index];
          row.className = 'chartRow';
          row.innerHTML = '<span></span><div><b></b><small></small></div><button type="button"></button>';
          row.firstChild.style.backgroundColor = color;
          row.firstChild.textContent = index + 1;
          row.lastChild.dataset.follow = p.id;
          list.append(row);
          pin.innerHTML = `<path d="M0-16V0" stroke="#16383d" stroke-width="6" stroke-linecap="round"/><circle cy="-22" r="17" fill="${color}" stroke="#16383d" stroke-width="4"/><text y="-14">${index + 1}</text>`;
          pins.append(pin);
          chartRows.set(p.id, { row, pin });
        });
        chartKey = key;
      }
      rows.forEach((p, i) => {
        const { row, pin } = chartRows.get(p.id);
        const here = samePlace(p), tracked = following === p.id;
        const b = row.lastChild;
        const label = p.name, detail = chartLabel(p) + (here ? ' · ' + Math.round(Math.hypot(p.x-pl.x, p.z-pl.z)) + ' m' : '');
        const action = tracked ? 'Dejar de seguir' : here ? 'Seguir' : p.area === 'casa' ? 'Seguir' : 'Ir y seguir';
        const name = row.querySelector('b'), line = row.querySelector('small');
        if (name.textContent !== label) name.textContent = label;
        if (line.textContent !== detail) line.textContent = detail;
        if (b.textContent !== action) b.textContent = action;
        b.disabled = !tracked && p.act === 5;
        pin.setAttribute('display','none');
        chartMark(p, i);
      });
    }
    function followFriend(id) {
      const p = friends.roster().find(p => p.id === id);
      if (!p || id === following) {
        following = '';
        friendGuide.hidden = true;
        friendChart(friends.roster());
        return;
      }
      following = id;
      const target = ISLAS.find(I => I.a === p.area);
      if (samePlace(p) || p.act === 5) close();
      else if (target) sail(target.k);
      else if (p.area === 'casa') {
        const owner = p.inside || p.id;
        if (owner === friends.self() && S.home) sail(3);
        else {
          close();
          if (!visiting()) friends.visit(owner);
          else toast('Sal de esta casa para visitar otra.');
        }
      } else close();
    }
    function guideStep() {
      const chart = panelOn && view === 'mapa' && !$('panel').hidden;
      if (!following && !chart) return;
      const now = performance.now();
      if (now < guideAt) return;
      guideAt = now + (chart ? 160 : 65);
      const rows = friends.roster?.() || [];
      if (chart && !sailing) friendChart(rows);
      const p = rows.find(q => q.id === following);
      friendGuide.hidden = !p || panelOn || mode !== 'play' || !!G || !!F || busy || !!tut;
      if (!p) { following = ''; return; }
      if (friendGuide.hidden) return;
      const here = samePlace(p), dx = p.x - pl.x, dz = p.z - pl.z;
      const distance = Math.round(Math.hypot(dx, dz));
      const label = p.name + ' · ' + (here ? distance + ' m' : chartLabel(p));
      if (friendGuide.children[1].textContent !== label) friendGuide.children[1].textContent = label;
      const arrow = friendGuide.firstChild;
      arrow.hidden = !here || distance < 2;
      if (!arrow.hidden) {
        const m = cam.matrixWorld.elements;
        const angle = Math.atan2(dx * m[0] + dz * m[2], dx * m[2] - dz * m[0]);
        arrow.style.transform = 'rotate(' + angle + 'rad)';
      }
    }
    function mapa() {
      if (sailing) return;
      const h = hereK(),
        c = ISLA(h),
        cs = area === 'casa' && !visit;
      view = 'mapa';
      const duo={
        lago:'Red en bote · Regata · Ecos del Lago',
        puerto:'Red en bote · Guardián del Puerto',
        hielo:'Tres gemas · Pesca en el hielo',
        feria:'Copa de la Feria · Chocones · Atracciones',
        pirata:'Duelo pirata · Torneo de pesca',
        mar:'Torneo de pesca en alta mar'
      };
      const row = (I) => {
        if(I.a==='ecos')return `<article class="portCard ${h===9?'current':''}" data-port="9">
          <div><b>Isla de los Ecos</b><small data-info="islands">${I.d}</small>
          <small data-info="duo" hidden>Viajen juntos y abran Amigos para iniciar la campaña.</small>
          <small data-info="fish" hidden>Zona de aventura sin pesca</small></div>
          <div class="portCatch">${campaign.progress()} / 5 capítulos</div>
          ${h===9?'<strong>Estás aquí</strong>':'<button data-go="9" aria-label="Viajar a Isla de los Ecos">Viajar</button>'}</article>`;
        const F = FISH.filter((f) => (f.w || 0) === (I.w ?? I.k)),
          got = F.filter((f) => S.album[f.id]).length,
          t = TES.filter((q) => q.w === I.k && S.tes[q.id]).length,
          me = I.k === h && !cs;
        return `<article class="portCard ${me?'current':''}" data-port="${I.k}">
          <div><b>${I.n}</b><small data-info="islands">${I.d}${I.w?'':' Tesoros '+t+' de 3.'}</small>
          <small data-info="duo" hidden><b>${islandGames[I.a][0]}</b>${duo[I.a]} · Invita desde 📻</small>
          <small data-info="fish" hidden>${F.filter(f=>!S.album[f.id]).length?'Por descubrir: '+(F.length-got):'Álbum completo'} · ${F.filter(f=>S.album[f.id]).map(f=>f.n).join(', ')||'Prueba tu primera captura'}</small></div>
          <div class="portCatch"><progress aria-label="Especies de ${I.n}" value="${got}" max="${F.length}"></progress> ${got}/${F.length} peces</div>
          ${me?'<strong>Estás aquí</strong>':`<button data-go="${I.k}" aria-label="Viajar a ${I.n}">Viajar</button>`}</article>`;
      };
      open(
        hd2('Mapa', 'map') +
          '<section id="chartList" aria-label="Amigos en el mapa" hidden></section>' +
          `<div class="row hm"><div><b>${S.home ? 'Tu casa' : 'Construye tu casa'}</b><small>${S.home ? `Está en ${homeIsland().n}. Entra directo, estés donde estés.` : 'Por 300 monedas puedes construir en Isla del Lago, Isla Nevada o Puerto Marea.'}</small></div><div>${S.home ? `${cs ? '' : '<button data-go="3">Ir a mi casa</button> '}<button data-obra class="sec">Mudarla</button>` : '<button data-obra>Escoger lugar</button>'}</div></div>` +
          `<svg id="map" viewBox="0 0 900 710" role="group" aria-label="Mapa de las islas">
            <defs>
              <linearGradient id="chart-water" x2="0" y2="1">
                <stop stop-color="#17958d"/><stop offset="1" stop-color="#236681"/>
              </linearGradient>
              <pattern id="chart-grid" width="76" height="76" patternUnits="userSpaceOnUse">
                <path d="M0 76V0H76" stroke="#b8eff1" stroke-width="2" opacity=".24" fill="none"/>
              </pattern>
            </defs>
            <path d="M0 0H900V560H0Z" fill="url(#chart-water)"/>
            <path d="M0 0H900V560H0Z" fill="url(#chart-grid)"/>
            <g transform="translate(826 70)" fill="#fff5ca" stroke="#fff5ca">
              <circle r="32" fill="none" stroke-width="3"/>
              <circle r="38" fill="none" stroke-width="4" stroke-dasharray="2 8"/>
              <path d="M-47 0-9-9 0-48 9-9 47 0 9 9 0 48-9 9Z"/>
              <path d="M0 0V-48L9-9H0ZM0 0V48L-9 9H0Z" fill="#dc6245"/>
              <circle r="4" fill="#234454"/>
            </g>
            <path d="M190 440Q-18 337 148 200M195 429Q330 315 468 415T713 430Q858 400 762 235" stroke="#b2efdf" stroke-dasharray="4 13" stroke-width="4" stroke-linecap="round" fill="none"/>
            ${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 173) % 880} ${22 + ((i * 97) % 530)}q9-8 18 0t18 0" stroke="#5bb9cc" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}<path d="M${ISLAS[0].x} ${ISLAS[0].y + 80}Q325 290 ${ISLAS[1].x} ${ISLAS[1].y + 75}T${ISLAS[2].x} ${ISLAS[2].y + 80}" stroke="#fff6dc" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round" fill="none"/>` +
          ISLAS.map(
            (I, i) =>
              `<g transform="translate(${I.x} ${I.y})" ${I.k === undefined ? 'opacity=".62"' : `data-go="${I.k}" class="isla" role="button" tabindex="0" aria-label="Viajar a ${I.n}"`}>${isleArt[i]}<text y="${i < 3 ? 92 : 82}">${I.n}</text>${I.k === undefined ? '<text class="pr" y="' + (i < 3 ? 122 : 112) + '">Próximamente</text>' : ''}</g>`,
          ).join('') +
          (S.home
            ? ((I) =>
                `<g transform="translate(${I.x + 62} ${I.y + 12})"><path d="M-17 22V0h34v22Z" fill="${CASAW[S.lot.w]}" stroke="#fff" stroke-width="4"/><path d="M-25 2L0-20 25 2Z" fill="${CASAR[S.lot.t]}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M0 18q-11-8-6-13 4-3 6 2 2-5 6-2 5 5-6 13Z" fill="#e2473a"/></g>`)(
                homeIsland(),
              )
            : '') +
          `<g id="mboat" transform="translate(${c.x - 118} ${c.y + 58})"><path d="M-24 0h48l-9 16h-30Z" fill="#ff6a4d" stroke="#fff6dc" stroke-width="4"/><path d="M0-2V-34l22 28Z" fill="#fff6dc"/><circle cx="-9" cy="-9" r="7" fill="#f2b98c"/><path d="M-20-13h22l-6-8h-10Z" fill="#f0d48a"/></g></svg>` +
          `<nav id="chartModes" aria-label="Información del mapa">
            <button data-chart="islands" aria-pressed="true">Islas</button><button data-chart="duo" aria-pressed="false">En pareja</button><button data-chart="fish" aria-pressed="false">Pesca</button>
          </nav><div id="portCards">`+ISLAS.filter((I) => I.k !== undefined)
            .map(row)
            .join('')+'</div>',
      );
      $('map').after($('sheet').querySelector('.hm'));
      $('sheet').querySelector('.hm').before($('chartModes'),$('portCards'));
      $('chartModes').onclick=e=>{
        const tab=e.target.closest('[data-chart]');
        if(!tab)return;
        for(const b of $('chartModes').children)b.setAttribute('aria-pressed',String(tab===b));
        for(const line of $('portCards').querySelectorAll('[data-info]'))line.hidden=line.dataset.info!==tab.dataset.chart;
      };
      const current=$('map').querySelector('[data-go="'+h+'"]');
      current?.insertAdjacentHTML('afterbegin','<ellipse class="hereHalo" rx="112" ry="68"/>');
      const pins = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      pins.id = 'chartPins';
      $('map').append(pins);
      chartKey = '';
      friendChart(friends.roster?.() || []);
    }
    function sail(k) {
      if (sailing) return;
      const h = hereK(),
        t = k === 3 ? homeIsland().k : k;
      if (k === h && area !== 'casa') return toast('Ya estás aquí');
      const a = ISLA(h),
        b = ISLA(t),
        m = $('mboat');
      if (still || !m || t === h) {
        close();
        return travel(k);
      }
      sailing = true;
      $('sheet').scrollTop = 0;
      tone(196, 0, 0.7, 0.1, 'triangle', 185);
      const t0 = performance.now(),
        x0 = a.x - 118,
        y0 = a.y + 58,
        x1 = b.x - 118,
        y1 = b.y + 58;
      (function go() {
        if (!sailing) return;
        const q = Math.min(1, (performance.now() - t0) / 1500),
          e = sm(q);
        if (m.isConnected)
          m.setAttribute(
            'transform',
            `translate(${lerp(x0, x1, e)} ${lerp(y0, y1, e) + Math.sin(q * Math.PI) * 46 + Math.sin(q * 22) * 3}) scale(${x1 < x0 ? -1 : 1} 1)`,
          );
        if (q < 1) requestAnimationFrame(go);
        else {
          sailing = false;
          close();
          travel(k);
        }
      })();
    }
    function tilaTalk() {
      if (!S.pto) {
        S.pto = 1;
        S.bait.almeja += 5;
        fillOrd();
        goal();
        save();
        [523, 659, 880].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.1, 'triangle'));
        open(
          hd2('Tila, la pelícana') +
            `<p>“¡Cara nueva en el muelle! Aquí manda la marea, mi amor.”</p><p>Con marea baja verás hoyitos en la arena: excava y saca almejas, que es lo que más le gusta a la corvina y al pargo. Con marea alta entran los grandes.</p><p>“Tres barcos pasan cada día y pagan el doble por lo que buscan. En mi pizarra anoto qué quiere cada uno.”</p><button class="big" data-x>Tomar 5 almejas</button>`,
        );
      } else talk();
    }
    /* Barcos: tres pedidos por visita, distintos cada día del juego */
    const open2 = (f) =>
        !f.w ||
        (f.w === 1 && S.aug) ||
        (f.w === 2 && S.pto) ||
        (f.w === 3 && S.marv) ||
        (f.w === 4 && S.pirh) ||
        (f.w === 5 && S.ferh),
      gday = () => Math.round((S.t - (personalClock?.owner === S ? personalClock.hour : S.hour) + 8.2) / 24);
    function wants(s, d = gday()) {
      const L = FISH.filter((f) => open2(f) && s.pool(f))
        .map((f) => [f, hash(d * 3.7 + f.n.length * 5.1 + f.p, s.h0 * 7.3 + f.cm[1])])
        .sort((a, b) => a[1] - b[1]);
      return L.slice(0, 3).map((q) => q[0]);
    }
    const sprice = (s, q) => Math.round(price(q) * s.k);
    function board2() {
      return (
        '<h3>Barcos de hoy</h3>' +
        SHIPS.map(
          (s) =>
            `<div class="row"><div><b>${s.n}, de ${Math.floor(s.h0)}:${s.h0 % 1 ? '30' : '00'} a ${Math.floor(s.h1)}:${s.h1 % 1 ? '30' : '00'}</b><small>${cap(s.cap)} busca ${wants(
              s,
            )
              .map((f) => f.n.toLowerCase())
              .join(
                ', ',
              )}. Paga ${String(s.k).replace('.', ',')} veces el precio.</small></div><span>${docked() === s ? 'En el muelle' : S.hour < s.h0 ? 'Por llegar' : 'Ya zarpó'}</span></div>`,
        ).join('')
      );
    }
    function ship(s) {
      view = 'ship';
      const W = wants(s),
        [b, n, c] = s.stock;
      open(
        hd2(s.n) +
          `<p>“${s.say}” Tienes <b>${S.coins} monedas</b>.</p><h3>${s.cap} busca hoy</h3>` +
          W.map((f) => {
            const l = S.bag.filter((q) => !q.star && q.id === f.id),
              t = l.reduce((a, q) => a + sprice(s, q), 0);
            return `<div class="row"><div><b>${f.n}</b><small>${
              l.length
                ? `Llevas ${l.length}: ${l
                    .map((q) => q.cm + ' cm')
                    .slice(0, 5)
                    .join(', ')}`
                : `No llevas. Sale ${WE[f.w || 0]}, ${when(f)}`
            }</small></div><button data-v="${f.id}" ${l.length ? '' : 'disabled'}>${l.length ? 'Vender: ' + t : 'Sin pescado'}</button></div>`;
          }).join('') +
          `<h3>En la bodega</h3><div class="row it">${ico(b)}<div><b>${n} × ${BAITS[b].n}</b><small>Más barato que en tierra.</small></div><button data-k ${S.coins < c ? 'disabled' : ''}>Comprar: ${c}</button></div>`,
      );
    }
    /* Pez del día: el mismo para todos según la fecha */
    const DP = [0, 60, 150, 320],
      DM = ['', 'bronce', 'plata', 'oro'],
      dstr = (o = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + o);
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      };
    function daily() {
      const k = dstr();
      if (!S.day || S.day.d !== k) {
        const n = k.split('-').map(Number),
          L = FISH.filter((f) => !f.w && f.r <= 2);
        S.day = {
          d: k,
          id: L[Math.floor(hash((n[0] % 100) + n[1] * 13.7, n[2] * 7.31) * L.length)].id,
          best: 0,
          lv: 0,
        };
      }
      return S.day;
    }
    const dcm = (l) => {
      const f = byId(daily().id);
      return Math.round(lerp(f.cm[0], f.cm[1], [0, 0.35, 0.58, 0.8][l]));
    };
    const dline = () => {
      const D = daily(),
        f = byId(D.id);
      return `Pez del día: ${f.n}. ${D.lv === 3 ? `Medalla de oro, ${D.best} cm` : `${cap(DM[D.lv + 1])} desde ${dcm(D.lv + 1)} cm${D.best ? `, llevas ${D.best}` : ''}`}`;
    };
    const dbox = () => {
      const D = daily(),
        f = byId(D.id),
        r = S.ult === dstr() || S.ult === dstr(-1) ? S.racha : 0;
      return `<div class="tip"><p><b>Pez del día: ${f.n}</b><br>Bronce ${dcm(1)} cm, plata ${dcm(2)} cm, oro ${dcm(3)} cm. Premios: ${DP.slice(1).join(', ')} monedas.<br>${D.best ? `Hoy llevas ${D.best} cm${D.lv ? `, medalla de ${DM[D.lv]}` : ''}.` : `Sale ${when(f)}, ${ZN[f.z]}.`}${r ? ` Racha: ${r} ${r === 1 ? 'día' : 'días'}.` : ''}</p>${fishSVG({ ...f, id: 'dia' }, 1).replace('<svg', '<svg width="120"')}</div>`;
    };
    function dayCatch(f, cm) {
      const D = daily();
      if (f.id !== D.id || cm <= D.best) return '';
      D.best = cm;
      let l = 0;
      while (l < 3 && cm >= dcm(l + 1)) l++;
      if (l <= D.lv) return '';
      let g = DP[l] - DP[D.lv];
      if (!D.lv) {
        S.racha = S.ult === dstr(-1) ? S.racha + 1 : 1;
        S.ult = dstr();
        g += 20 * Math.min(S.racha - 1, 7);
      }
      D.lv = l;
      S.coins += g;
      return `<p class="new">Pez del día: medalla de ${DM[l]}, +${g} monedas</p>`;
    }
    function nilo() {
      if (!S.aug) {
        S.aug = 1;
        fillOrd();
        goal();
        save();
        [523, 659, 880].forEach((q, i) => tone(q, i * 0.1, 0.4, 0.1, 'triangle'));
        open(
          hd2('Nilo, el zorro') +
            `<p>“${S.album.abuelo ? '¿Venciste al Abuelo? Aquí abajo nada alguien peor.' : '¡Visita! Hacía meses que no llegaba un bote. Aquí abajo nada alguien enorme.'}”</p><p>Nilo te entrega su barreno: úsalo sobre el hielo para abrir agujeros donde quieras. Cerca de la orilla pican unos peces, y en el centro otros.</p><p>“La Reina solo sale de noche, junto al barco. Lleva buena carnada.”</p><button class="big" data-x>Tomar el barreno</button>`,
        );
      } else talk();
    }

    function throwLine() {
      const s = castSpot(F.p);
      if (!s) {
        F = null;
        toast('Necesitas agua más honda');
        return;
      }
      const o = V();
      rodNow().tip.getWorldPosition(o);
      F = { st: 'fly', t: 0, o, x: s.x, z: s.z };
      tone(700, 0, 0.25, 0.05, 'sawtooth', 220);
    }
    function land() {
      splash(F.x, F.z, 7, 0.7);
      plop(0.3);
      const b = S.bait[S.sel] > 0 ? S.sel : Object.keys(S.bait).find((k) => S.bait[k] > 0) || null;
      if (!b) toast('Sin carnada: picarán menos');
      if (b) S.sel = b;
      F.bait = b;
      F.fish = pick(F.x, F.z, b);
      F.st = 'wait';
      F.t =
        (2.4 + Math.random() * 4.5) /
        (b ? BAITS[b].speed * (favB(F.fish.id, b) ? 1.25 : 0.9) : 0.6) /
        HOOKS[S.hook].v /
        (U.rain.value > 0.5 ? 1.25 : 1);
      if (area === 'mar' && brv.banco) F.t *= 0.5;
      F.nib = F.t * 0.55;
      if (tut && tut.k < 6) {
        F.fish = byId('mojarra');
        F.t = 2.6;
        F.nib = 1.4;
      }
      let m = null,
        q = 1e9;
      for (const s of F.z < -12000
        ? ferSh
        : F.z < -7000
          ? pirSh
          : F.z < -1500
            ? marSh
            : F.x > 1500
              ? iceShoal
              : F.x < -1500
                ? portShoal
                : shoal) {
        const d = Math.hypot(s.position.x - F.x, s.position.z - F.z);
        if (d < q) {
          q = d;
          m = s;
        }
      }
      if (q > 14) {
        m.position.x = F.x + (Math.random() < 0.5 ? -8 : 8);
        m.position.z = F.z - 5;
      }
      F.sh = m;
      m.userData.s = lerp(0.35, 1.5, clamp(F.fish.cm[1] / 210));
      F.t = Math.max(F.t, Math.min(q, 10) / 2.4);
    }
    function hook() {
      const H = HOOKS[S.hook],
        k =
          H.big > 0
            ? Math.max(Math.random(), Math.random())
            : H.big < 0
              ? Math.min(Math.random(), Math.random())
              : Math.random();
      F.hk = H.hk;
      F.sl = H.sl;
      F.cm = Math.round(lerp(F.fish.cm[0], F.fish.cm[1], k * k * 0.75 + Math.random() * 0.25));
      F.st = 'reel';
      F.ten = 0.42;
      F.slack = 0;
      const o = boatOn ? bt0 : pl;
      F.D = area === 'hielo' ? 7 + 5 * clamp(-iceD(F.x, F.z) / 45) : Math.max(6, Math.hypot(F.x - o.x, F.z - o.z));
      F.D0 = F.D;
      F.burst = 0;
      F.next = 1.4;
      F.dx = F.x;
      F.dz = F.z;
      splash(F.x, F.z, 12, 1);
      plop(0.45);
      if (F.bait) S.bait[F.bait]--;
    }
    function stopFish(msg) {
      if (msg && F?.st === 'reel') reaction.loss = 1.25;
      if (msg) toast(msg);
      F = null;
      bob.visible = line.visible = false;
    }
    let caught = null,
      fin = false;
    const ending5 = () => {
      [147, 196, 247, 294, 392, 494, 587].forEach((q, i) => tone(q, i * 0.15, 1.1, 0.12, 'triangle'));
      open(
        hd2('Sacaste a la Vieja Sierpe') +
          `<p>La Capitana Coral suelta el catalejo. Huesos aplaude y se le cae una mano. Nadie en la isla vuelve a decir que la Sierpe es un cuento.</p><p>Los piratas te dan 5000 monedas y prometen no robártelas.</p><button class="big" data-x>Seguir pescando</button>`,
      );
    };
    const ending4 = () => {
      [196, 262, 330, 392, 523, 784].forEach((q, i) => tone(q, i * 0.15, 1.1, 0.12, 'triangle'));
      open(
        hd2('Sacaste al Calamar colosal') +
          `<p>Toño dejó caer el café. Chispa grita. La capitana Mareva se quita la gorra y no dice nada por primera vez en su vida.</p><p>La tripulación te da 5000 monedas y graba tu nombre en el timón de La Brava.</p><button class="big" data-x>Seguir pescando</button>`,
      );
    };
    function win() {
      const wb = F.bait,
        wh = S.hook,
        f = F.fish,
        cm = F.cm,
        a = S.album[f.id],
        neu = !a,
        rec = a && cm > a.max;
      S.album[f.id] = {
        n: (a ? a.n : 0) + 1,
        max: Math.max(cm, a ? a.max : 0),
        ...(!a || cm >= a.max || !a.h ? { b: wb, h: wh } : { b: a.b, h: a.h }),
      };
      failT = '';
      S.bag.push({ id: f.id, cm });
      friends.catchFish(cm);
      splash(F.x, F.z, 16, 1.3);
      plop(0.5);
      stopFish();
      mode = 'show';
      reaction.rarity = f.r;
      reaction.trophy = 0;
      if (neu && f.id === 'abuelo') {
        fin = 'abuelo';
        S.coins += 500;
      }
      if (neu && f.id === 'reina') {
        fin = 'reina';
        S.coins += 1500;
      }
      const dc = dayCatch(f, cm);
      if (neu && f.id === 'neon') {
        S.coins += 5000;
        setTimeout(() => toast('Leyenda de la feria: 5000 monedas', 4), 900);
        if (fer) fer.fue = 25;
      }
      if (neu && f.id === 'sierpe') {
        fin = 'sierpe';
        S.coins += 5000;
      }
      if (neu && f.id === 'calamar') {
        fin = 'calamar';
        S.coins += 5000;
      }
      if (neu && f.id === 'marlin') {
        fin = 'marlin';
        S.coins += 3000;
      }
      adv(1);
      goal();
      save();
      [523, 659, 784, 1047].forEach((q, i) => tone(q, i * 0.11, 0.6, 0.12, 'triangle'));
      caught = fishMesh(f);
      caught.userData.species=f.id;
      const s = clamp(0.55 + cm / 90, 0.6, area === 'mar' || area === 'pirata' || area === 'feria' ? 4.2 : 2.3);
      caught.scale.setScalar(s);
      hero.add(caught);
      caught.position.set(0, 2.05 + s * f.l[0] * 0.5, 0.12);
      $('card').innerHTML =
        `<h2>${f.n}</h2><p>${cm} cm, ${RAR[f.r].toLowerCase()}. ${f.d}</p>${neu ? '<p class="new">Nueva especie en tu álbum</p>' : rec ? '<p class="new">Récord personal</p>' : ''}${dc}${neu ? `<p>Su carnada favorita: ${BAITS[FAV[f.id]].m}</p>` : ''}${S.ords.some((o) => o.id === f.id && cm >= o.min) ? '<p>Sirve para un encargo de Berta</p>' : ''}`;
      $('card').hidden = false;
    }
    function endShow() {
      mode = 'play';
      $('card').hidden = true;
      if (caught) {
        hero.remove(caught);
        caught = null;
      }
      if (fin) {
        const q = fin;
        fin = false;
        setTimeout({ reina: ending2, marlin: ending3, calamar: ending4, sierpe: ending5 }[q] || ending, 350);
      }
    }

    function fishStep(dt) {
      if (!F) return;
      const t = U.time.value;
      if (F.st === 'charge') {
        F.p += dt * F.up * 0.95;
        if (F.p > 1) {
          F.p = 1;
          F.up = -1;
        }
        if (F.p < 0) {
          F.p = 0;
          F.up = 1;
        }
        return;
      }
      bob.visible = line.visible = true;
      if (F.st === 'fly') {
        F.t += dt * 1.7;
        const k = Math.min(F.t, 1);
        bob.position.set(lerp(F.o.x, F.x, k), lerp(F.o.y, 0, k) + Math.sin(k * Math.PI) * 2.4, lerp(F.o.z, F.z, k));
        if (k >= 1) land();
      } else if (F.st === 'wait') {
        F.t -= dt;
        let y = waterY(F.x, F.z) + 0.03;
        if (F.t < F.nib) {
          F.nib -= 1.1 + Math.random();
          F.dip = 0.35;
          ring(F.x, F.z, 0.6, 0.9);
          tone(320, 0, 0.08, 0.05);
        }
        if (F.dip > 0) {
          F.dip -= dt;
          y -= 0.09;
        }
        bob.position.set(F.x, y, F.z);
        const s = F.sh,
          d = Math.hypot(F.x - s.position.x, F.z - s.position.z);
        s.userData.hunt = 1;
        s.userData.a = Math.atan2(F.x - s.position.x, F.z - s.position.z);
        s.userData.hv = d > 1.1 ? Math.max(1.2, d / Math.max(F.t, 0.5)) : 0.1;
        if (F.t <= 0) {
          F.st = 'bite';
          F.t = tut ? 2.4 : 1.15;
          if (pet && barkT < 0) {
            barkT = 2;
            petVoice(2);
          }
          splash(F.x, F.z, 8, 0.8);
          plop(0.4);
          tone(880, 0, 0.15, 0.14, 'square');
          tone(1175, 0.09, 0.2, 0.12, 'square');
        }
      } else if (F.st === 'bite') {
        F.t -= dt;
        bob.position.set(F.x + Math.sin(t * 40) * 0.05, -0.13, F.z);
        if (F.t <= 0) {
          if (F.bait) S.bait[F.bait]--;
          stopFish('Se llevó la carnada');
        }
      } else if (F.st === 'reel') {
        const R = RODS[S.rod],
          M = movOf(F);
        if (M !== F.M) {
          if (F.M) toast(({ reina: 'La Reina', marlin: 'El Marlín' }[F.fish.id] || 'El Abuelo') + ' cambia de táctica');
          F.M = M;
        }
        if (reelPhys(F, hold, dt, R)) {
          splash(F.x, F.z, 9, 1);
          plop(0.25);
        }
        const b = F.burst > 0;
        if (hold) {
          F.clk = (F.clk || 0) - dt;
          if (F.clk < 0) {
            F.clk = 0.085;
            tone(1500 + F.ten * 900, 0, 0.02, 0.025, 'square');
          }
        }
        const o = boatOn ? bt0 : pl,
          ax = F.dx - o.x,
          az = F.dz - o.z,
          l = Math.hypot(ax, az),
          sw = Math.sin(t * (b ? 2.6 : 1.1)) * (b ? 0.24 : 0.12) * (M.sw || 1),
          k = Math.max(0.8, F.D - 1.2) / l,
          co = Math.cos(sw),
          si = Math.sin(sw);
        F.x = o.x + (ax * co - az * si) * k;
        F.z = o.z + (ax * si + az * co) * k;
        if (area === 'hielo') {
          F.x = F.dx + Math.sin(t * (b ? 9 : 2)) * 0.24;
          F.z = F.dz + Math.cos(t * (b ? 7 : 1.7)) * 0.24;
        }
        bob.position.set(F.x, (wet(F.x, F.z) ? -0.05 : 0.1) + (b && M.up ? 0.7 : 0), F.z);
        F.r = (F.r || 0) - dt;
        if (F.r < 0) {
          F.r = b ? 0.13 : 0.4;
          ring(F.x, F.z, b ? 1.2 : 0.6, 0.8);
        }
        const s = F.sh;
        s.userData.hunt = 1;
        s.userData.hv = 0;
        s.position.x = F.x;
        s.position.z = F.z;
        s.userData.a = Math.atan2(ax, az) + sw * 3;
        const en = reelEnd(F);
        if (en) failT = en === 'win' ? '' : en;
        if (en === 'rota') {
          tone(220, 0, 0.4, 0.2, 'sawtooth', 70);
          stopFish('¡Se rompió la línea! Suelta cuando el pez jale fuerte');
        } else if (en === 'suelta') stopFish('Se soltó: no dejes floja la línea');
        else if (en) win();
      }
      if (F) {
        const a = V();
        rodNow().tip.getWorldPosition(a);
        const p = lineG.attributes.position,
          sag = F.st === 'reel' ? 0.1 : F.st === 'fly' ? 0.3 : 0.9;
        for (let i = 0; i < 16; i++) {
          const k = i / 15;
          p.setXYZ(
            i,
            lerp(a.x, bob.position.x, k),
            Math.max(0.05, lerp(a.y, bob.position.y + 0.25, k) - Math.sin(k * Math.PI) * sag),
            lerp(a.z, bob.position.z, k),
          );
        }
        p.needsUpdate = true;
      }
    }

    /* Movimiento */
    let runT = 0;
    function move(dt) {
      if(campaign.riding())return;
      if(passage)return;
      const lock =
          (area === 'mar' && marMove(dt)) ||
          (area === 'feria' && (fer.g || fer.ride)) ||
          (area === 'pirata' && (pir.du || pir.can || pir.nido || pir.tir || pir.pala > 0)) ||
          mode !== 'play' ||
          F ||
          panelOn ||
          drill ||
          dig ||
          busy ||
          (G && G.t < 0),
        onIce = area === 'hielo' && iceD(pl.x, pl.z) < 0;
      let ix = 0,
        iy = 0;
      if (!lock) {
        ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x;
        iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y;
      }
      let l = Math.hypot(ix, iy);
      if (l > 1) {
        ix /= l;
        iy /= l;
        l = 1;
      }
      if (boatOn) {
        const sp = S.oars ? 8.5 : 5.4;
        bt0.v += (iy * sp * (iy < 0 ? 0.45 : 1) - bt0.v) * (1 - Math.exp(-dt * 1.1));
        bt0.yaw -= ix * dt * 1.15 * (0.55 + 0.45 * Math.min(1, Math.abs(bt0.v) / 3));
        let nx = bt0.x + Math.sin(bt0.yaw) * bt0.v * dt,
          nz = bt0.z + Math.cos(bt0.yaw) * bt0.v * dt,
          s = Math.sign(bt0.v) || 1,
          fx = nx + Math.sin(bt0.yaw) * 2 * s,
          fz = nz + Math.cos(bt0.yaw) * 2 * s,
          nearDeck = (x, z) =>
            onDeck(x, z) || onDeck(x + 0.8, z) || onDeck(x - 0.8, z) || onDeck(x, z + 0.8) || onDeck(x, z - 0.8);
        const co = !F && area === 'lago' && corriente(bt0.x, bt0.z);
        if (co) {
          const x = bt0.x + co[0] * dt,
            z = bt0.z + co[1] * dt;
          if (height(x, z) < -0.5 && !ROC.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + 1.1)) {
            bt0.x = x;
            bt0.z = z;
          }
        }
        const bad = (x, z) =>
          height(x, z) > -0.4 ||
          (area === 'lago' && ROC.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.75)) ||
          nearDeck(x, z) ||
          shipHit(x, z) ||
          (x < -1500 && (z < -190 || Math.abs(x - PX) > 140));
        if (!(bad(nx, nz) || bad(fx, fz)) || (bad(bt0.x, bt0.z) && !bad(fx, fz))) {
          bt0.x = nx;
          bt0.z = nz;
        } else {
          if (Math.abs(bt0.v) > 1.5) tone(120, 0, 0.15, 0.15, 'triangle', 60);
          bt0.v *= -0.25;
        }
        if (l > 0.1) {
          bt0.row += dt * (S.oars ? 3.6 : 2.7);
        }
        if (Math.abs(bt0.v) > 1.2) {
          bt0.wk = (bt0.wk || 0) - dt;
          if (bt0.wk < 0) {
            bt0.wk = 0.28;
            ring(bt0.x - Math.sin(bt0.yaw) * 1.8, bt0.z - Math.cos(bt0.yaw) * 1.8, 1.5, 1.7);
          }
        }
        if (!F) pl.yaw = bt0.yaw;
        pl.x = bt0.x;
        pl.z = bt0.z;
        pl.v = 0;
        if (l > 0.1 && dragT <= 0) cy += adiff(bt0.yaw + Math.PI, cy) * (1 - Math.exp(-dt * 1.8));
      } else if (nad.on) nada(dt, l, ix, iy);
      else if (onIce) patina(dt, l, ix, iy);
      else {
        if (pat.on) {
          pat.on = 0;
          pat.jy = 0;
          hero.rotation.z = 0;
          pl.v = Math.min(pat.sp, 7.4);
        }
        if (area === 'puerto' && !F && !onDeck(pl.x, pl.z) && height(pl.x, pl.z) < -0.38) {
          alAgua(pl.x, pl.z, -0.3, 0);
          return;
        }
        runT = l > 0.6 ? runT + dt : 0;
        const run = keys.shift || (l > 0.93 && stick.on) || (runT > 0.75 && area !== 'casa'),
          sp = l * (run ? 7.4 : 4.3);
        pl.v += (sp * (onIce ? 1.12 : 1) - pl.v) * (1 - Math.exp(-dt * (onIce ? 2.4 : 11)));
        if (l > 0.05) {
          const wx = -Math.sin(cy) * iy + Math.cos(cy) * ix,
            wz = -Math.cos(cy) * iy - Math.sin(cy) * ix;
          pl.yaw += adiff(Math.atan2(wx, wz), pl.yaw) * (1 - Math.exp(-dt * (onIce ? 4.2 : 12)));
          if (dragT <= 0 && iy > -0.2) cy += adiff(pl.yaw + Math.PI, cy) * (1 - Math.exp(-dt * (iy > 0.3 ? 1.1 : 1.7)));
        }
        if (pl.v > 0.05) {
          const sx = Math.sin(pl.yaw) * pl.v * dt,
            sz = Math.cos(pl.yaw) * pl.v * dt,
            g0 = ground(pl.x, pl.z),
            hondo = !canStand(pl.x, pl.z),
            ok = (x, z) =>
              (canStand(x, z) ||
                (area === 'puerto' && !onDeck(pl.x, pl.z) && nadable(x, z)) ||
                (hondo && height(x, z) >= height(pl.x, pl.z) - 0.0005)) &&
              !blocked(x, z) &&
              ground(x, z) - g0 < Math.max(0.32, pl.v * dt * 1.4) &&
              !((area === 'mar' || area === 'pirata') && g0 - ground(x, z) > 1.3) &&
              !(onDeck(pl.x, pl.z) && !onDeck(x, z) && height(x, z) < 0.7);
          if (ok(pl.x + sx, pl.z + sz)) {
            pl.x += sx;
            pl.z += sz;
          } else if (ok(pl.x + sx, pl.z)) pl.x += sx;
          else if (ok(pl.x, pl.z + sz)) pl.z += sz;
          else pl.v *= 0.5;
          const o = pl.ph;
          pl.ph += dt * (3.2 + pl.v * 1.25);
          if (Math.floor(o / Math.PI) !== Math.floor(pl.ph / Math.PI)) {
            const d = onDeck(pl.x, pl.z);
            tone(d ? 190 : 95, 0, 0.07, d ? 0.07 : 0.05, 'triangle', d ? 110 : 55);
            if (area !== 'lago') {
              if (!onIce && !d && (area === 'hielo' || (area==='puerto' && pl.x - PX < -14 && height(pl.x, pl.z) > 0.03)
                || (['lago','pirata','feria'].includes(area) && pl.y>.05 && pl.y<1.3)))
                footprint(pl.x, pl.z, pl.yaw, Math.floor(pl.ph / Math.PI) % 2 ? 1 : -1);
            } else if (!d && height(pl.x, pl.z) < 0.05) ring(pl.x, pl.z, 0.7, 0.8);
          }
        }
      }
      if (S.step === 0 && Math.hypot(pl.x, pl.z - PZ - 8) < 12) adv(0);
    }

    let giro = 0,
      yawA = 0;
    function pose(dt) {
      pose0(dt);
      vivo(dt);
      posePat(dt);
      poseNad(dt);
      poseMar();
      posePir();
      poseFer();
      if (viaje) viajePose();
      if (mode === 'foto') photoPose();
      if (socialPose) {
        const p = socialPose;
        p.progress = p.partner ? clamp(((sharedNow?.()??0)-p.at)/(1000*p.duration)) : clamp((U.time.value - p.start) / p.duration);
        if (p.progress >= 1 || !canGesture() || pl.v > 0.5) socialPose = null;
        else {
          rod.visible = false;
          animateGesture(localRig, (heads[S.who] || heads.nico).userData.expression, p.id, p.progress);
        }
      }
      if(mode!=='play' || panelOn || G || F || busy || nad.on || boatOn || viaje || passage){
        seat=seatAnchor=null;
        localRig.sit=0;
      }else{
        if(pl.v>.1)seat=null;
        if(seat)seatAnchor=seat;
        if(seatAnchor){
          const t=sitPose(localRig,!!seat,dt);
          hero.position.lerp(seatAnchor,t);
          hero.rotation.y+=adiff(seatAnchor.r,hero.rotation.y)*t;
          rod.visible=false;
          if(!t && !seat)seatAnchor=null;
        }
      }
    }
    let rodHand = false,
      rodWant = false,
      rodSw = 0,
      rodOff = 0,
      rodChk = 0;
    function pose0(dt) {
      const t = U.time.value,
        g = ground(pl.x, pl.z),
        by = waterY(bt0.x, bt0.z);
      boat.position.set(bt0.x, by - 0.02, bt0.z);
      boat.rotation.set(Math.sin(t * 1.1) * 0.025 - bt0.v * 0.008, bt0.yaw, Math.sin(t * 1.4) * 0.035);
      oars.forEach((o, i) => {
        const s = i ? 1 : -1,
          a = boatOn && !F ? bt0.row * 2 : 0,
          on = boatOn && !F;
        o.rotation.set(0, (on ? Math.cos(a) * 0.5 : 0.95) * -s * -1, s * (on ? -0.22 + Math.sin(a) * 0.17 : 0.02));
      });
      pl.y = boatOn ? by - 0.02 : pl.y + (g - pl.y) * (1 - Math.exp(-dt * 16));
      hero.position.set(pl.x, pl.y + (boatOn ? -0.02 : 0), pl.z);
      let yaw = pl.yaw;
      if (!still && petGreeting() && !pet.g.userData.bird)
        yaw += adiff(Math.atan2(pet.x - pl.x, pet.z - pl.z), yaw) * sm(clamp(petGreeting() * 3));
      if (mode === 'show') yaw = cy;
      if (ward) {
        yaw = cy + (ward.backUntil > t ? Math.PI : 0.25) + Math.sin(t * 0.5) * 0.5;
        if (ward.hairUntil) {
          if (t < ward.hairUntil) {
            for (const k in hatM) hatM[k].visible = false;
          } else {
            ward.hairUntil = 0;
            dress(ward.fit);
          }
        }
      }
      hero.rotation.y += adiff(yaw, hero.rotation.y) * (1 - Math.exp(-dt * 14));
      const v = boatOn ? 0 : clamp(pl.v / 7),
        s = Math.sin(pl.ph),
        am = clamp(pl.v / 3) * (0.55 + 0.5 * v),
        br = Math.sin(t * 2.1) * 0.02;
      lL.rotation.x = s * am;
      lR.rotation.x = -s * am;
      aL.rotation.set(-s * am * 0.9, 0, 0.14 + br);
      if (dig) torso.rotation.x = 0;
      aR.rotation.set(s * am * 0.5, 0, -0.14 - br);
      torso.rotation.set(v * 0.22, 0, s * am * 0.05);
      torso.position.y = 0.44 + Math.abs(Math.cos(pl.ph)) * 0.05 * am + br * 0.3;
      head.rotation.set(-v * 0.15, 0, 0);
      head.position.y = 0.95;
      rod.visible = mode !== 'show' && !ward;
      rodM.forEach((m, i) => (m.g.visible = i === S.rod));
      rodChk -= dt;
      if (rodChk < 0) {
        rodChk = 0.2;
        rodWant =
          !nad.on &&
          (!!F ||
            (mode === 'foto' && pose1 === 4) ||
            (mode === 'play' && !G && !boatOn && pl.v < (pat.on ? 1.4 : 5.2) && !!castSpot(0.6)));
      }
      if (rodWant || F ? !rodHand : rodHand && !F && (rodOff += dt) > 0.45) {
        rodHand = !!(rodWant || F);
        rodSw = 0.34;
        tone(rodHand ? 520 : 390, 0, 0.09, 0.05, 'triangle', rodHand ? 760 : 260);
      }
      if (rodWant) rodOff = 0;
      if (rodSw > 0) {
        rodSw -= dt;
        if (!F) aR.rotation.set(-2.7 * Math.sin(clamp(rodSw / 0.34) * Math.PI), 0, 0.25);
      }
      const hand = rodHand ? rodSw < 0.17 : rodSw > 0.17;
      if (hand !== (rod.parent === aR)) {
        (hand ? aR : torso).add(rod);
        if (hand) rod.position.set(0, -0.42, 0.03);
        else rod.position.set(0.17, 0.06, -0.5);
      }
      if (!hand) rod.rotation.set(-0.05, 0, 0.4);
      else if (F) rod.rotation.set(1.05, 0, 0);
      else rod.rotation.set(-0.3 - am * s * 0.12, 0, 0.5);
      {
        const q = !F
          ? 0.05 + am * 0.06 * Math.sin(pl.ph * 2)
          : F.st === 'charge'
            ? -0.55 * F.p
            : F.st === 'fly'
              ? 0.5 * Math.max(0, 1 - F.t * 2)
              : F.st === 'bite'
                ? 0.75
                : F.st === 'reel'
                  ? 0.25 + F.ten * 1.25 + (F.burst > 0 ? 0.45 + Math.sin(t * 30) * 0.07 : 0)
                  : 0.1;
        bend += (q - bend) * (1 - Math.exp(-dt * 12));
        const R = rodNow(),
          st = [1, 0.95, 0.8][S.rod] || 1;
        R.seg.forEach((g, i) => (g.rotation.x = (bend * st * (0.35 + i * 0.26)) / 6));
      }
      if (boatOn) {
        const sit = !F && mode !== 'show';
        if (sit) {
          hero.position.y += -0.02;
          hero.translateZ(-0.55);
          lL.rotation.x = lR.rotation.x = -1.35;
          torso.rotation.x = 0.12 + Math.sin(bt0.row * 2) * 0.12 * (Math.abs(bt0.v) > 0.4 ? 1 : 0);
          aL.rotation.x = aR.rotation.x = -1.05 + Math.sin(bt0.row * 2) * 0.25;
          rod.visible = false;
        } else hero.position.y += 0.06;
      }
      if (dig) {
        hero.position.y -= 0.16;
        torso.rotation.x = 0.75;
        lL.rotation.x = -0.7;
        lR.rotation.x = 0.5;
        const q = Math.sin(t * 16) * 0.35;
        aL.rotation.set(-0.9 + q, 0, -0.1);
        aR.rotation.set(-0.9 - q, 0, 0.1);
        rod.visible = false;
      }
      if (F) {
        const st = F.st;
        let a = -1.05;
        if (st === 'charge') a = -1.05 - F.p * 1.35;
        if (st === 'fly') a = -2.4 + Math.min(F.t * 5, 1) * 1.5;
        if (st === 'bite') a = -1.3 + Math.sin(t * 40) * 0.05;
        if (st === 'reel') {
          a = -1.35 - (hold ? 0.28 : 0) + Math.sin(t * (F.burst > 0 ? 34 : 9)) * 0.05;
          torso.rotation.x = hold ? -0.2 : -0.05;
          aL.rotation.set(-1.15 + Math.sin(t * 14) * (hold ? 0.16 : 0), 0, -0.35);
        }
        aR.rotation.set(a, 0, -0.05);
      }
      if (mode === 'show') {
        aL.rotation.set(-2.85, 0, -0.18);
        aR.rotation.set(-2.85, 0, 0.18);
        if (caught) {
          caught.rotation.y = Math.sin(t * 1.3) * 0.35;
          caught.rotation.z = Math.sin(t * 6) * 0.05;
        }
      }
      otter.position.y = 1.7 + Math.sin(t * 2) * 0.015;
      oH.rotation.y = Math.sin(t * 0.7) * 0.25;
      const od = Math.hypot(pl.x - otter.position.x, pl.z - otter.position.z);
      shopEyes.scale.y = 1 - blinkAt(t + 2.1) * 0.91;
      const welcome = od < 5 && !panelOn,
        busyShop = !welcome && !isNight(),
        wave = welcome ? sm(clamp(Math.sin(t * 1.75) + 0.1)) : 0;
      oH.rotation.x = busyShop ? 0.19 + Math.sin(t * 2.7) * 0.1 : Math.sin(t * 1.4) * 0.044;
      oH.rotation.z = wave * 0.13;
      shopPaws[0].rotation.x = -0.31 - (busyShop ? Math.sin(t * 3.2) * 0.44 : 0);
      shopPaws[1].rotation.x = -0.31 - wave * 1.53 + (busyShop ? Math.sin(t * 3.2) * 0.44 : 0);
      shopPaws[1].rotation.z = wave * (Math.sin(t * 10) * 0.38 - 0.43);
      if (od < 9)
        oH.rotation.y = clamp(adiff(Math.atan2(pl.x - otter.position.x, pl.z - otter.position.z), 1.2), -0.9, 0.9);
    }

    let viewScale = 1, centerTime = 0, centerYaw = 0, duoDelay = 0, companion = null;
    function centerView() {
      if (panelOn || (!canGesture() && !(boatOn && free()))) return;
      centerTime = .55;
      centerYaw = (boatOn?bt0.yaw:pl.yaw) + Math.PI;
      cd = 6.4;
      dragT = 1;
    }
    // Usar la instantánea de red unas pocas veces por segundo. La cámara interpola el resto.
    function nearbyCompanion(dt) {
      if (!S.duoCam || dragT > 0 || !canGesture() || panelOn || cueK > .1 ||
          area === 'casa' || friends.count() < 2) {
        companion = null;
        duoDelay = 0;
        return;
      }
      duoDelay -= dt;
      if (duoDelay <= 0) {
        duoDelay = .125;
        let next = null, best = 7;
        for (const p of friends.roster()) {
          if (p.area !== area || p.act > 1 || Math.abs(p.y - pl.y) > 1.5) continue;
          const distance = Math.hypot(p.x - pl.x, p.z - pl.z);
          const score = distance - (p.id === companion?.id ? .7 : 0);
          if (score < best) {
            next = p;
            best = score;
          }
        }
        companion = next;
      }
      return companion;
    }
    // Al entrar un obstáculo, acortar de inmediato. Al salir, recuperar la distancia sin saltos.
    function clearView(target, eye, dt) {
      const dx=eye.x-target.x, dz=eye.z-target.z, length=Math.hypot(dx,dz);
      if (length<1.5) {
        viewScale = 1;
        return;
      }
      let limit=length;
      for(const s of length <= 16 ? nearbySolids(target.x, target.z, true) : solids) {
        if (s.r<.46 || Math.abs(s.x-target.x)>length+s.r || Math.abs(s.z-target.z)>length+s.r) continue;
        const x=s.x-target.x, z=s.z-target.z;
        const along=(dx*x+dz*z)/length, side=(dx*z-dz*x)/length;
        const r=s.r+.22;
        if (along<1 || along>length+r || Math.abs(side)>r) continue;
        const hit=along-Math.sqrt(r*r-side*side);
        if (hit>=limit || hit<.45) continue;
        const top=height(s.x,s.z)+(s.r>1.8?5.8:s.r*5.8);
        if (target.y+(eye.y-target.y)*hit/length<top) limit=hit;
      }
      const safe = limit < length ? Math.max(1.5, limit - .23) / length : 1;
      viewScale = Math.min(safe, lerp(viewScale, 1, 1 - Math.exp(-dt * 5.5)));
      if (viewScale < .999) {
        const f = viewScale;
        eye.x=target.x+dx*f;
        eye.z=target.z+dz*f;
        eye.y=Math.max(ground(eye.x,eye.z)+.55,lerp(target.y,eye.y,f)+.45*(1-f));
      }
    }
    function camera(dt) {
      dragT -= dt;
      if (centerTime > 0) {
        if ((canGesture() || (boatOn && free())) && !panelOn) {
          const blend = 1 - Math.exp(-dt * 12);
          cy += adiff(centerYaw, cy) * blend;
          cp = lerp(cp, .22, blend);
          centerTime -= dt;
        } else centerTime = 0;
      }
      const t = U.time.value;
      if (mode !== 'foto' || !phV) {
        const wide = !still && mode==='play' && !ward && !panelOn && !F;
        const fov = (innerWidth < innerHeight ? 64 : 52) +
          (wide ? (boatOn ? 5 : brv.tim ? 6 : clamp((pl.v-4)/5)*3.5) : 0);
        if (Math.abs(cam.fov-fov)>.04) {
          cam.fov=lerp(cam.fov,fov,1-Math.exp(-dt*4));
          cam.updateProjectionMatrix();
        }
      }
      if (mode === 'edit') {
        const W = innerWidth,
          H = innerHeight,
          lo = H <= 500,
          ph = lo ? 0 : $('edLow').offsetHeight - 20,
          fw = lo ? W - 256 : W,
          fh = H - ph - (lo ? 0 : 46),
          d = Math.max((11 * H) / (fh * 0.975), (12.6 * H) / (fw * 0.975)) * ed.z,
          o = V(Math.sin(ed.cy) * Math.cos(ed.cp), Math.sin(ed.cp), Math.cos(ed.cy) * Math.cos(ed.cp)).multiplyScalar(
            d,
          );
        cam.setViewOffset(W, H, (W - fw) / 2, lo ? 0 : (ph - 46) / 2, W, H);
        cam.position.set(o.x, o.y + 0.6, HZ + o.z + 0.2);
        cam.lookAt(0, 0.6, HZ + 0.2);
        return;
      }
      if (viaje && !ward && mode === 'viaje') return viajeCam(dt);
      if (mode === 'foto' && phV) {
        const f = (innerWidth < innerHeight ? 64 : 52) / phZ;
        if (Math.abs(cam.fov - f) > 0.05) {
          cam.fov += (f - cam.fov) * (1 - Math.exp(-dt * 9));
          cam.updateProjectionMatrix();
        }
        const x = pl.x - Math.sin(cy) * 0.35,
          z = pl.z - Math.cos(cy) * 0.35,
          y = nad.on ? pl.y + (bajoN() ? 0.3 : 0.75) : pl.y + 1.72;
        cam.position.set(x, y, z);
        cam.lookAt(x - Math.sin(cy) * Math.cos(cp), y - Math.sin(cp), z - Math.cos(cy) * Math.cos(cp));
        cpos.copy(cam.position);
        return;
      }
      if (mode === 'title') {
        const a = still ? 0 : Math.sin(t * 0.07) * 3;
        cam.position.set(5 + a, 8.2, PZ + 31);
        cam.lookAt(-1 + a * 0.3, 5, -20);
        return;
      }
      let tx = pl.x,
        ty = pl.y + (boatOn ? 1.75 : 1.65),
        tz = pl.z,
        d = cd + (boatOn ? 2.6 : 0),
        p = cp,
        y = cy;
      const buddy = nearbyCompanion(dt);
      if (buddy && !arrival && !tut && sayT <= 0) {
        const dx = buddy.x - pl.x, dz = buddy.z - pl.z;
        const gap = Math.hypot(dx, dz);
        const weight = sm(clamp((7 - gap) / 2.5));
        tx += dx * .43 * weight;
        tz += dz * .43 * weight;
        // Reservar más margen al jugar en vertical sin modificar el zoom elegido.
        const margin = innerWidth < innerHeight ? 1.7 : .85;
        d += Math.max(0, 4 + gap * margin - d) * weight;
      }
      if(boatOn && !F && !G && mode==='play' && dragT<=0 && !still){
        const lead=trawl?-1.55:clamp(bt0.v*.24,-.7,1.8);
        tx+=Math.sin(bt0.yaw)*lead;
        tz+=Math.cos(bt0.yaw)*lead;
        if(trawl){p=Math.max(p,.52);d+=innerWidth<innerHeight?2.1:1}
      }
      if (F && F.st !== 'charge') {
        const portrait=innerWidth<innerHeight, span=Math.hypot(F.x-pl.x,F.z-pl.z);
        const focus=dragT>0?.28:portrait?.47:.39;
        tx = lerp(tx, F.x, focus);
        tz = lerp(tz, F.z, focus);
        ty -= 0.25;
        d += 1.2;
        if (dragT <= 0 && !still) {
          d+=sm((span-4)/12)*(portrait?3.1:1.45);
          cy += adiff(pl.yaw + Math.PI + (portrait?.15:.38), cy) * (1 - Math.exp(-dt * 2.2));
          y = cy;
        }
        p = Math.max(p, 0.24);
      }
      if (ward) {
        const w = innerWidth > 700 || innerWidth > innerHeight,
          q = w ? 1.05 : 0;
        d = w ? 4.7 : 6.4;
        p = 0.1;
        tx += Math.cos(y) * q;
        tz -= Math.sin(y) * q;
        ty -= w ? 0.55 : 1.75;
      }
      if (mode === 'show') {
        d = (boatOn ? 6.6 : 6) + (caught && caught.scale.x > 2.3 ? (caught.scale.x - 2.3) * 2.1 : 0);
        p = 0.07;
        ty -= 0.1;
        if (!still) {
          const reveal = Math.exp(-reaction.trophy*1.7);
          d += reveal*(reaction.rarity>=4?2.3:.8);
          y += reveal*.32;
          p += reveal*.12;
        }
      }
      if (arrival>0) {
        if (dragT>0 || pl.v>.5 || F || mode!=='play' || ward) arrival=0;
        else {
          arrival=Math.max(0,arrival-dt*.62);
          d+=sm(arrival)*3.6;
          y+=sm(arrival)*.27;
          p+=sm(arrival)*.23;
        }
      }
      if(seat) {
        tx=seat.x; tz=seat.z; ty=seat.y+1.5;
        d=area==='casa'?5:5.8;
      } else if(!still && !ward && mode==='play' && !F && !tut && sayT>0 &&
        sayP && sayP.g.visible && $('say').firstChild?.textContent===sayP.n &&
        Math.hypot(sayP.x-pl.x,sayP.z-pl.z)<3.4 && pl.v<.25) {
        tx=lerp(tx,sayP.x,.42);
        tz=lerp(tz,sayP.z,.42);
        d*=.85;
      }
      if(area==='casa' && mode==='play' && !ward && !seat && dragT<=0){
        // Mirar por encima de los muebles sin anular el zoom manual.
        p=Math.max(p,.35);
        ty-=.22;
        d*=.88;
      }
      if (area === 'mar' && brv.tim) {
        tx = 0;
        ty = MD + 5;
        tz = MZ + 6;
      }
      if(task?.echo && mode==='play' && !F && !boatOn && !nad.on && !ward && !panelOn && dragT<=0){
        const weight=sm(clamp((6-Math.hypot(pl.x-task.echo,pl.z-PZ+33.2))/2));
        tx=lerp(tx,cam.aspect<1?task.echo:0,weight);
        tz=lerp(tz,PZ-33.2,weight);
        ty=lerp(ty,DECK+.5,weight);
        p=lerp(p,1.05,weight);
        d=lerp(d,10,weight);
      }
      const k = 1 - Math.exp(-dt * (brv.tim ? 3 : 9));
      ctar.lerp(V(tx, ty, tz), k);
      const o = V(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p))
        .multiplyScalar(d)
        .add(V(tx, ty, tz));
      if (nad.on && !nad.cae) {
        ty = nad.y + (bajoN() ? 0.35 : 1);
        o.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p))
          .multiplyScalar(d * (bajoN() ? 0.82 : 1))
          .add(V(tx, ty, tz));
        const g = height(o.x, o.z) + 0.45;
        if (bajoN()) o.y = Math.min(Math.max(o.y, g), -0.3);
        else o.y = Math.max(o.y, 0.75, g);
        ctar.y += (ty - ctar.y) * k;
      } else if (cueK > 0.35) {
        const a = V(tx, ty, tz),
          b = o.clone();
        for (let f = 1; f > 0.12; f -= 0.08) {
          o.copy(a).lerp(b, f);
          if (cueQ(o.x, o.z) < -0.7) break;
        }
        o.y = clamp(o.y, 0.7, Math.hypot(cuD(o.x, o.z) - 37, cuL(o.x, o.z)) < 12 ? 7.5 : 4.6);
      } else o.y = Math.max(o.y, Math.max(ground(o.x, o.z), 0) + 0.55);
      if (area === 'mar' && brv.tim) {
        const D = innerWidth < innerHeight ? 52 : 40,
          e = clamp(cp + 0.12, 0.2, 1.1);
        o.set(Math.sin(y) * Math.cos(e) * D, MD + 3 + Math.sin(e) * D, MZ + Math.cos(y) * Math.cos(e) * D);
      } else if (area === 'mar') {
        const enI = pl.x < -13;
        o.y = Math.max(o.y, enI ? Math.max(islaH(brv.en, o.x - IX0, o.z - MZ - PV), 0) + 0.6 : MD + 0.7);
        const a = V(tx, ty, tz),
          b = o.clone();
        let f = 0.1;
        for (let e = p; ; e += 0.12) {
          if (e > p)
            b.set(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e))
              .multiplyScalar(d)
              .add(a);
          f = 0.1;
          for (; f < 1; f += 0.05) {
            o.copy(a).lerp(b, f);
            const z = o.z - MZ,
              h = o.y - MD;
            if (
              (brv.en === 1 && Math.hypot(o.x - IX0, z - PV) < 2.75 && o.y < 22) ||
              (Math.abs(o.x) < 3.5 && z > -13.4 && z < -5.95 && h < 3.4) ||
              (Math.abs(o.x) < 2.9 && z > -12.5 && z < -7.4 && h < 5.6)
            )
              break;
          }
          if (f >= 1 || e > 1.25) break;
        }
        o.copy(a).lerp(b, f >= 1 ? 1 : Math.max(0.1, f - 0.06));
      }
      if (area === 'pirata') pirCam(o, V(tx, ty, tz));
      if (area === 'feria') ferCam(o);
      cpos.lerp(o, area === 'feria' && fer.duro ? 1 : area === 'pirata' && pir.can ? 1 - Math.exp(-dt * 14) : k);
      cam.position.copy(cpos);
      if (mode==='play' && !ward && !boatOn && !nad.on && !F && !obra && cueK<.1 &&
          (area==='lago' || area==='puerto' || area==='hielo')) clearView(ctar,cam.position,dt);
      else viewScale = 1;
      cam.lookAt(ctar);
      if (area === 'mar') {
        cam.rotation.z += brv.roll * 0.45;
        if (brv.ola && brv.ola.t > 0 && brv.ola.t < 0.6) {
          const q = (0.6 - brv.ola.t) * 0.25;
          cam.position.x += (Math.random() - 0.5) * q;
          cam.position.y += (Math.random() - 0.5) * q;
        }
      }
    }
    function snap() {
      centerTime = duoDelay = 0;
      viewScale = 1;
      ctar.set(pl.x, ground(pl.x, pl.z) + 1.65, pl.z);
      cpos.set(pl.x + Math.sin(cy) * 9, ground(pl.x, pl.z) + 4, pl.z + Math.cos(cy) * 9);
      pl.y = ground(pl.x, pl.z);
      hero.rotation.y = pl.yaw;
    }

    function ambient(dt) {
      const t = U.time.value;
      iceStep(dt);
      portStep(dt);
      folk(dt);
      questMarks();
      treasStep();
      petStep(dt);
      homeStep();
      obraStep(dt);
      garStep(dt);
      capStep(dt);
      vidaStep(dt);
      rioStep(dt);
      copStep(dt);
      marStep(dt);
      brava(dt);
      pirStep(dt);
      ferStep(dt);
      jacM.scale.y = 1 + Math.sin(U.time.value * 2.3) * 0.02;
      jacM.rotation.y = JAC.r + Math.sin(U.time.value * 0.7) * 0.14;
      if (ed) edStep();
      fxStep(dt);
      gameStep(dt);
      if (sayT > 0 && (sayT -= dt) <= 0) $('say').hidden = true;
      gate.visible = false;
      chests.forEach(
        (c, i) => (c.lid.rotation.x += ((full(i) ? 0 : -1.25) - c.lid.rotation.x) * (1 - Math.exp(-dt * 6))),
      );
      mist.forEach((m) => {
        const u = m.userData;
        u.p = (u.p + dt * 0.28) % 1;
        const s = 0.6 + u.p * 2.1;
        m.position.set(
          fallP.x - Math.sin(FALL) * u.x + u.p * -1.2,
          0.1 + u.p * 1.7,
          fallP.z + Math.cos(FALL) * u.x + 1 + u.p * 2.4,
        );
        m.scale.set(s, s * 0.7, s);
        m.material.opacity = 0.5 * (1 - u.p);
        m.material.color.copy(watU.amb.value);
      });
      fire.children.forEach((m, i) => {
        m.scale.set(1, 0.75 + 0.4 * Math.abs(Math.sin(t * (5 + i) + i * 2)), 1);
        m.rotation.y = t * 2 + i;
      });
      fireL.intensity = (isNight() ? 22 : 5) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7));
      birds.forEach((g) => {
        const u = g.userData,
          a = u.a + t * 0.09;
        g.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 0.5 + u.a) * 2, Math.sin(a) * u.r + 10);
        g.rotation.y = -a;
        const f = Math.sin(t * 5 + u.a * 9) * 0.55;
        u.w[0].rotation.z = -f;
        u.w[1].rotation.z = f;
        g.visible = !isNight() && wx !== 'lluvia';
      });
      flies.visible = area === 'lago' && flies.material.opacity > 0.01;
      if (flies.visible) {
        const fireTime = still ? 0 : (sharedNow ? sharedNow()/1000 : t);
        for (let i = 0; i < flyN; i++) {
          const b = flyB[i];
          const pulse = .24 + .96 * Math.pow(.5 + .5 * Math.sin(fireTime * (1.8 + (i%5)*.16) + i*2.4), 3);
          flyLight.setXYZ(i,pulse,pulse*.94,pulse*.29);
          flyP[i * 3] = b[0] + Math.sin(fireTime * 0.6 + i) * 1.4;
          flyP[i * 3 + 1] = b[1] + Math.sin(fireTime * 0.9 + i * 2) * 0.5;
          flyP[i * 3 + 2] = b[2] + Math.cos(fireTime * 0.5 + i * 3) * 1.4;
        }
        flyLight.needsUpdate = true;
        flyG.attributes.position.needsUpdate = true;
      }
      for (const m of shoal) {
        const u = m.userData;
        let v = u.v;
        if (u.hunt) {
          v = u.hv;
          u.hunt = 0;
        } else {
          u.a += Math.sin(t * 0.6 + u.s * 50) * dt * 0.5;
          const x = m.position.x + Math.sin(u.a) * 3,
            z = m.position.z + Math.cos(u.a) * 3;
          if (height(x, z) > -1.3 || onDeck(x, z)) u.a += dt * 2.6;
        }
        const nx = m.position.x + Math.sin(u.a) * v * dt,
          nz = m.position.z + Math.cos(u.a) * v * dt;
        if (height(nx, nz) < -0.4) {
          m.position.x = nx;
          m.position.z = nz;
        } else u.a += 1;
        m.rotation.y = u.a + Math.sin(t * 6 + u.s * 9) * 0.09;
        m.scale.set(u.s * 1.3, 1, u.s);
      }
      for (const m of rings)
        if (m.visible) {
          const u = m.userData;
          u.t += dt / u.l;
          if (u.t >= 1) m.visible = false;
          const s = 0.15 + u.t * u.s * 1.5;
          m.scale.set(s, 1, s);
          m.material.opacity = 0.75 * (1 - u.t) * watU.amb.value.g;
        }
      for (const m of drops)
        if (m.visible) {
          m.userData.v.y -= dt * 10;
          m.position.addScaledVector(m.userData.v, dt);
          if (m.position.y < 0) m.visible = false;
        }
      rain.visible = U.rain.value > 0.03 && area !== 'hielo' && area !== 'casa';
      rain.material.uniforms.c.value.copy(cam.position);
      const p = mode === 'title' ? V(4, 0, PZ - 4) : V(pl.x, pl.y, pl.z),
        q = 84 / sun.shadow.mapSize.x;
      p.x = Math.round(p.x / q) * q;
      p.z = Math.round(p.z / q) * q;
      sun.target.position.copy(p);
      sun.position.copy(p).addScaledVector(lightD, 120);
    }

    /* ───────── HUD ───────── */
    let hudT = 0;
    function hud(dt) {
      $('bWheel').hidden=!free()||!!(panelOn||drill||fer.g||fer.ride||pir.du);
      if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
      const r = F && F.st === 'reel',
        c = F && F.st === 'charge',
        bi = F && F.st === 'bite';
      $('meter').hidden = !r;
      $('power').hidden = !c;
      $('bang').hidden = !bi;
      if (c) $('power').firstElementChild.style.width = F.p * 100 + '%';
      if (r) {
        $('mPin').style.left = clamp(F.ten, 0.01, 0.99) * 100 + '%';
        $('mProg').style.width = clamp(1 - (F.D - 1.6) / (F.D0 - 1.6)) * 100 + '%';
        const M = F.M || CALM;
        $('mPin').style.opacity = F.burst > 0 && M.dark ? 0 : 1;
        $('mTxt').textContent =
          F.burst > 0
            ? M.say || '¡Jala fuerte! Suelta'
            : M.tell && F.next < 0.45
              ? 'Atento: va a saltar'
              : F.ten < 0.14
                ? 'Línea floja: recoge'
                : 'Tensión';
        $('mDist').textContent = Math.max(0, F.D - 1.6).toFixed(1) + ' m';
      }
      if (bi) {
        const v = V(F.x, 0.8, F.z).project(cam);
        $('bang').style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px';
        $('bang').style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px';
      }
      context();
      drawActs();
      if ((hudT -= dt) < 0) {
        hudT = 0.4;
        const h = Math.floor(S.hour),
          m = Math.floor((S.hour % 1) * 6) * 10;
        $('clock').textContent = `${h}:${String(m).padStart(2, '0')}`;
        const b = S.bait[S.sel];
        $('wx').textContent =
          `${area === 'puerto' ? tideTxt() : wx === 'lluvia' && area === 'hielo' ? 'Nevada' : WX[wx].n}. ${BAITS[S.sel].n}: ${b}`;
        const a = ((S.hour - 12) / 24) * TAU,
          n = isNight();
        $('dial').innerHTML =
          `<circle cx="23" cy="23" r="22" fill="${n ? '#1b2f66' : '#6fc4e0'}"/><path d="M1 25a22 22 0 0 0 44 0l-9 -7-7 6-8-10-9 9Z" fill="${n ? '#0f3a44' : '#3f9a6a'}"/><g transform="rotate(${a * 57.3} 23 23)"><circle cx="23" cy="8" r="5" fill="#ffd166"/><circle cx="23" cy="38" r="4" fill="#fff6dc"/></g><circle cx="23" cy="23" r="21" fill="none" stroke="#fff6dc" stroke-width="2.5"/>`;
      }
    }

    /* Paneles */
    const byId = (id) => FISH.find((f) => f.id === id),
      price = (q) => {
        const f = byId(q.id),
          k = (q.cm - f.cm[0]) / (f.cm[1] - f.cm[0]);
        return Math.round(f.p * (0.75 + 0.9 * k));
      };
    function open(html) {
      seat=null;
      $('menu').classList.remove('open');
      $('bMenu').setAttribute('aria-expanded', 'false');
      $('goal').open = false;
      sayT = 0;
      $('say').hidden = true;
      $('toast').classList.remove('on');
      for (const k in keys) keys[k] = 0;
      stick.x = stick.y = 0;
      hold = false;
      panelOn = true;
      $('sheet').innerHTML = html;
      $('sheet').scrollTop = 0;
      $('panel').hidden = false;
      $('sheet').querySelector('[data-x]').focus();
    }
    function close() {
      $('panel').classList.remove('side');
      if (ward) {
        ward_ = { ...ward.fit };
        const sin = Object.keys(ROPA).filter((k) => ward.fit[k] !== S.fit[k]);
        if (sin.length)
          setTimeout(
            () =>
              toast(
                'No compraste ' +
                  (sin.length > 1 ? 'lo que te probaste' : ROPA[sin[0]].o[ward_[sin[0]]].n.toLowerCase()) +
                  ': vuelves a tu ropa',
                3.6,
              ),
            60,
          );
        ward = null;
        if (!S.who) S.who = 'nico';
        dress();
        $('panel').classList.remove('side');
      }
      panelOn = false;
      $('panel').hidden = true;
      canvas.focus();
      save();
    }
    const hd2 = (t, icon = 'book') =>
      `<header><svg aria-hidden="true"><use href="#i-${icon}"/></svg><h2 id="sheet-title">${t}</h2><button data-x>Cerrar</button></header>`;
    function album() {
      const n = Object.keys(S.album).length;
      open(
        hd2('Álbum de peces') +
          `<div class="collection"><span>${n} de ${FISH.length} especies</span><progress aria-label="Peces descubiertos" value="${n}" max="${FISH.length}"></progress></div>
          <button class="big" data-fot="">Mis fotos (${FOTOS.length})</button><p>Cada silueta te indica dónde y cuándo pescar. Pregunta en las tiendas por la carnada favorita de cada especie.</p>${dbox()}<details class="tes"><summary>Historias: ${Object.keys(QUEST).filter((k) => S.hist[k] === 2).length} de 6</summary>${Object.entries(
            QUEST,
          )
            .map(([k, q]) => {
              const v = S.hist[k];
              return `<div class="row"><div><b>${v ? q.t : 'Alguien necesita ayuda'}</b><small>${v === 2 ? k + ' ya está feliz.' : v ? q.w : `Habla con quien tenga una marca amarilla, ${WE[GENTE.find((p) => p.n === k).w]}.`}</small></div><span>${v === 2 ? 'Cumplida' : v && q.ok() ? 'Lista' : v ? 'En curso' : ''}</span></div>`;
            })
            .join(
              '',
            )}</details><details class="tes"><summary>Tesoros ocultos: ${Object.keys(S.tes).length} de 9</summary>${WN.map(
            (w, i) =>
              `<h3>${w}</h3>` +
              TES.filter((q) => q.w === i)
                .map(
                  (q) =>
                    `<div class="row"><div><b>${S.tes[q.id] ? q.n : 'Sin encontrar'}</b><small>${q.c}</small></div><span>${S.tes[q.id] ? 'Encontrado' : ''}</span></div>`,
                )
                .join(''),
          ).join('')}</details><div class="fish">` +
          FISH.map((f) => {
            const a = S.album[f.id];
            return `<div class="${a ? '' : 'no'}">${fishSVG(f, a)}<b>${a ? f.n : 'Sin descubrir'}</b>${RAR[f.r]}. ${a ? `Récord ${a.max} cm${a.h ? `, con ${a.b ? BAITS[a.b].m : 'el anzuelo sin carnada'} y ${HOOKS[a.h].m}` : ''}. Llevas ${a.n}.<br>` : ''}${f.w ? WN[f.w] + ': ' + zn2(f) : ZN[f.z][0].toUpperCase() + ZN[f.z].slice(1)}, ${when(f)}${f.rod ? ', con caña de montaña' : ''}. ${a || S.tips[f.id] ? `Prefiere ${BAITS[FAV[f.id]].m}.` : ''}</div>`;
          }).join('') +
          '</div>',
      );
    }
    function ending() {
      [392, 523, 659, 784, 1047, 1319].forEach((q, i) => tone(q, i * 0.16, 1.1, 0.11, 'triangle'));
      open(
        hd2('Atrapaste al Abuelo del lago') +
          `<p>En el puerto nadie habla de otra cosa. Berta te entrega 500 monedas que tenía apostadas en tu contra.</p><div class="row"><b>Especies en tu álbum</b><span>${Object.keys(S.album).length} de ${FISH.length}</span></div><div class="row"><b>Encargos cumplidos</b><span>${S.odone}</span></div><div class="row"><b>Monedas</b><span>${S.coins}</span></div><p>Al norte, en la Isla Nevada, espera otra leyenda. Puedes viajar allá desde el Mapa.</p><button class="big" data-x>Seguir jugando</button>`,
      );
    }
    function ending3() {
      [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((q, i) => tone(q, i * 0.15, 1.4, 0.1, 'triangle'));
      open(
        hd2('El Marlín azul') +
          `<p>Entras al puerto con el marlín cruzado en el bote y los tres barcos hacen sonar la sirena. Tila llora, pero dice que es la sal. Te pagan 3000 monedas.</p><div class="row"><b>Especies en tu álbum</b><span>${Object.keys(S.album).length} de ${FISH.length}</span></div><div class="row"><b>Encargos cumplidos</b><span>${S.odone}</span></div><p>${S.album.abuelo && S.album.reina ? 'Las tres leyendas son tuyas. Queda completar el álbum y mejorar tus récords.' : 'Todavía quedan leyendas por atrapar en los otros lagos.'}</p><button class="big" data-x>Seguir jugando</button>`,
      );
    }
    function ending2() {
      [330, 440, 523, 659, 880, 1047, 1319].forEach((q, i) => tone(q, i * 0.18, 1.6, 0.1, 'sine'));
      open(
        hd2('La Reina del hielo') +
          `<p>La sostienes un momento bajo la aurora. Nilo no dice nada; solo se quita el sombrero que no tiene y te paga 1500 monedas.</p><div class="row"><b>Especies en tu álbum</b><span>${Object.keys(S.album).length} de ${FISH.length}</span></div><div class="row"><b>Encargos cumplidos</b><span>${S.odone}</span></div><p>Desde hoy, la aurora también se verá de noche sobre Lago Bruma. Ahora te espera Puerto Marea: búscalo en el Mapa.</p><button class="big" data-x>Seguir jugando</button>`,
      );
    }
    function orders() {
      return (
        '<h3>Encargos</h3>' +
        S.ords
          .map((o, i) => {
            const f = byId(o.id),
              k = fits(o).length;
            return `<div class="row"><div><b>${f.n} × ${o.n}, de ${o.min} cm o más</b><small>Llevas ${Math.min(k, o.n)} de ${o.n}. Está ${WE[f.w || 0]}: ${zn2(f)}, ${when(f)}. ${S.album[f.id] || S.tips[f.id] ? `Prefiere ${BAITS[FAV[f.id]].m}. ` : ''}Paga ${o.pay} monedas y ${o.k} × ${BAITS[o.b].n}.</small></div><button data-o="${i}" ${k < o.n ? 'disabled' : ''}>Entregar</button></div>`;
          })
          .join('')
      );
    }
    let failT = '',
      tip = null;
    const cap = (q) => q[0].toUpperCase() + q.slice(1);
    const ICO = {
      lombriz:
        '<path d="M10 34q6-14 13-6t13-4 8-12" fill="none" stroke="#d9736a" stroke-width="7" stroke-linecap="round"/><path d="M21 26l4 5M30 27l4-4" stroke="#f3a79c" stroke-width="2.5"/>',
      camaron:
        '<path d="M38 12q6 18-10 24-12 3-16-3 14 1 15-9 0-9 11-12Z" fill="#ff8f6b"/><path d="M35 19l-7-2M34 25l-8-1M29 31l-5-4" stroke="#fff0dc" stroke-width="2"/><path d="M13 33l-7-4 1 8Z" fill="#e2583e"/><path d="M38 12q-9-7-18-3M38 12Q32 4 25 4" fill="none" stroke="#e2583e" stroke-width="1.8"/><circle cx="36" cy="16" r="1.900" fill="#17262c"/>',
      senuelo:
        '<path d="M9 24Q22 9 37 22q-14 15-28 2Z" fill="#62c6e0"/><path d="M11 25q13 5 25-2-12 13-25 2Z" fill="#ffd166"/><circle cx="31" cy="20" r="2.600" fill="#fff"/><circle cx="31.500" cy="20" r="1.400" fill="#17262c"/><path d="M20 30v6q0 5 5 4M9 24l-5-6v12Z" fill="none" stroke="#5d6d76" stroke-width="2.200"/>',
    };
    const hk = (x, k, w) =>
      `<path d="M${x} ${9}v${17 * k}q0 ${9 * k} ${-7 * k} ${8 * k}t${-6 * k} ${-9 * k}l${4 * k} ${3 * k}" fill="none" stroke="#5d6d76" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="7" r="2.600" fill="none" stroke="#5d6d76" stroke-width="2"/>`;
    ICO.almeja =
      '<path d="M23 9C9 12 6 26 12 34q11 6 22 0C40 26 37 12 23 9Z" fill="#f0c9a4"/><path d="M23 11v23M17 13l-4 20M29 13l4 20" stroke="#b9805a" stroke-width="2"/><path d="M12 34q11 6 22 0l-3 4H15Z" fill="#b9805a"/>';
    ICO.maiz =
      '<path d="M23 5q9 3 9 17 0 13-9 17-9-4-9-17Q14 8 23 5Z" fill="#ffd23f"/><path d="M18 13h10M16 19h14M16 25h14M18 31h10M23 6v32" stroke="#d99a1f" stroke-width="1.600"/><path d="M23 41Q9 37 10 20q8 6 13 21ZM23 41q14-4 13-21-8 6-13 21Z" fill="#5cb35c"/>';
    Object.assign(ICO, {
      normal: hk(29, 0.95, 3),
      chico: hk(27, 0.62, 2.4),
      grande: hk(32, 1.2, 4.2),
      triple:
        hk(24, 0.95, 2.8) +
        '<path d="M24 26q0 8 7 8t6-9l-4 3M24 24v15" fill="none" stroke="#5d6d76" stroke-width="2.800" stroke-linecap="round"/>',
    });
    const ico = (k) => `<svg class="ic" viewBox="0 0 46 46" aria-hidden="true">${ICO[k]}</svg>`;
    const rodIco = (i) => {
      const c = [
          ['#d9b85f', '#8a6428', '#8a4f2c'],
          ['#b4602f', '#b9c6cd', '#e0b27c'],
          ['#1d2b36', '#ffd166', '#1f6f73'],
        ][i],
        q = [0, 1, 2, 3, 4]
          .map((j) => `<circle cx="${30 + j * 17}" cy="${31 - j * 5.3}" r="${2.6 - j * 0.3}" fill="${c[1]}"/>`)
          .join('');
      return `<svg class="ic rd" viewBox="0 0 112 46" aria-hidden="true"><path d="M8 38L108 7" stroke="${c[0]}" stroke-width="${3.4 + i * 0.5}" stroke-linecap="round"/><path d="M5 39L24 33" stroke="${c[2]}" stroke-width="7" stroke-linecap="round"/>${q}${i ? `<circle cx="29" cy="38" r="${4.5 + i * 1.2}" fill="${c[1]}"/><circle cx="29" cy="38" r="2" fill="${c[0]}"/>` : ''}</svg>`;
    };
    // lista los peces ya descubiertos que prefieren esta carnada
    const favTxt = (k) => {
      if (k === 'maiz') return 'A la mojarra, la carpa, el bagre y el koi les encanta. Lo cosechas en tu jardín.';
      const l = FISH.filter((f) => FAV[f.id] === k && open2(f)),
        y = l.filter((f) => S.album[f.id] || S.tips[f.id]),
        m = l.length - y.length;
      return (
        (y.length
          ? 'La prefieren: ' + y.map((f) => f.n.toLowerCase()).join(', ')
          : 'Aún no sabes qué peces la prefieren') +
        (m ? `${y.length ? ' y' : '. Quedan'} ${m} por descubrir` : '') +
        '.'
      );
    };
    const hookFor = (f) => (f.f >= 0.7 ? 'triple' : f.cm[1] < 45 ? 'chico' : f.cm[1] >= 95 ? 'grande' : 'normal');
    function newTip() {
      if (failT === 'rota') {
        failT = '';
        tip = {
          t: `Se te rompió la línea, ¿no? Suelta apenas veas que jala, y vuelve a recoger cuando se calme.${S.hooks.triple ? ' Ponte el anzuelo triple para los bravos.' : ' El anzuelo triple ayuda con los bravos.'}`,
        };
        return;
      }
      if (failT === 'suelta') {
        failT = '';
        tip = { t: 'Se te fue por dejar la línea floja. Da toques cortos para que la aguja nunca llegue a cero.' };
        return;
      }
      const ice = area === 'hielo',
        zn = ice ? 1 : area === 'puerto' ? 2 : area === 'mar' ? 3 : area === 'pirata' ? 4 : area === 'feria' ? 5 : 0,
        L = FISH.filter((f) => (f.w || 0) === zn && !S.album[f.id] && (f.rod || 0) <= S.rod);
      if (!L.length) {
        const g =
          zn === 2
            ? S.album.marlin
              ? 'Ya conoces todo el puerto. Fíjate en mi pizarra: los barcos pagan bien.'
              : 'Para el Marlín necesitas la caña de montaña.'
            : !ice && !S.album.abuelo
              ? 'Del Abuelo ni hablemos hasta que tengas la caña de montaña.'
              : ice && !S.album.reina
                ? 'Para la Reina necesitas la caña de montaña.'
                : 'Ya conoces todos los peces de aquí. Con anzuelo grande puedes ir por los récords.';
        tip = { t: g };
        return;
      }
      const ph = phase(),
        now = L.filter((f) => f.t === 'any' || ph.includes(f.t)),
        pool = (now.length && Math.random() < 0.7 ? now : L).filter((f) => !tip || f.id !== tip.id),
        Q = (pool.length ? pool : L).sort((a, b) => a.r - b.r).slice(0, 4),
        f = Q[(Math.random() * Q.length) | 0],
        h = hookFor(f);
      S.tips[f.id] = 1;
      tip = {
        id: f.id,
        t: `${cap(f.n)}: sale ${f.rain ? (ice ? 'cuando nieva' : 'cuando llueve') : f.t === 'any' ? 'a cualquier hora' : TN[f.t]}${f.td ? ' y ' + TD[f.td] : ''}, en ${{ any: 'cualquier parte', orilla: 'la orilla', hondo: 'aguas hondas', isla: 'las aguas cerca de las islas', cascada: 'el agua bajo la cascada', calma: 'mar en calma', tormenta: 'plena tormenta', laguna: 'la laguna del puente', bahia: 'la bahía', rio: 'el Río Bruma, al oeste del lago', cueva: 'la cueva detrás de la cascada', barco: 'el hielo junto al barco', playa: 'la playa', muelle: 'el agua del muelle', mar: 'alta mar, pasando las boyas' }[f.z]}. Usa ${BAITS[FAV[f.id]].m}${h === 'normal' ? '' : ` y ${HOOKS[h].m}`}.`,
      };
    }
    const tipBox = () =>
      `<div class="tip"><p><b>Consejo de ${{ hielo: 'Nilo', puerto: 'Tila', mar: 'Nori', pirata: 'Mamá Coco', feria: 'Abuela Nube' }[area] || 'Berta'}</b><br>“${tip.t}”</p><button data-tip>Otro consejo</button></div>`;
    const baitRows = (buy) =>
      Object.entries(BAITS)
        .filter(([k]) => (k === 'maiz' ? S.bait.maiz : k !== 'almeja' || S.pto || S.bait.almeja))
        .map(
          ([k, b]) =>
            `<div class="row it">${ico(k)}<div><b>${b.n}: ${S.bait[k]}</b><small>${favTxt(k)}</small></div><div>${S.sel === k ? '<span>En uso</span> ' : `<button data-u="${k}" ${S.bait[k] ? '' : 'disabled'}>Usar</button> `}${buy && b.cost ? `<button data-b="b-${k}" ${S.coins < b.cost * 5 ? 'disabled' : ''}>5 por ${b.cost * 5}</button>` : ''}</div></div>`,
        )
        .join('');
    const hookRows = (buy) =>
      Object.entries(HOOKS)
        .filter(([k, h]) => buy || !h.cost || S.hooks[k])
        .map(
          ([k, h]) =>
            `<div class="row it">${ico(k)}<div><b>${h.n}</b><small>${h.d}</small></div><div>${S.hook === k ? '<span>En uso</span>' : !h.cost || S.hooks[k] ? `<button data-h="${k}">Usar</button>` : `<button data-h="${k}" ${S.coins < h.cost ? 'disabled' : ''}>Comprar: ${h.cost}</button>`}</div></div>`,
        )
        .join('');
    let view = '';
    const packPanel = makePack({
      root: $('sheet'), state: () => S, byId, price, art: fishSVG, rarity: RAR, kept, save,
      journeys: () => '<h3>Encargos de pesca</h3>' + S.ords.map(o =>
        '<div class="row it">' + fishSVG({...byId(o.id),id:'job'+o.id},1) +
        '<div><b>' + byId(o.id).n + ' · ' + Math.min(o.n,fits(o).length) + '/' + o.n +
        '</b><small>Desde ' + o.min + ' cm · Entrega en tienda por ' + o.pay + ' monedas</small></div></div>'
      ).join('') + '<h3>Tesoros del archipiélago</h3>' + WN.map((name,i) => {
        const list = TES.filter(t=>t.w===i), found = list.filter(t=>S.tes[t.id]);
        if(!list.length) return '';
        return '<div class="row"><div><b>'+name+' · '+found.length+'/'+list.length+'</b><small>'+
          list.map(t=>S.tes[t.id]?'✓ '+t.n:t.c).join(' · ')+'</small></div></div>';
      }).join('')
    });
    function equipo() {
      view = 'eq';
      open(
        hd2('Mi mochila', 'pack') + packPanel(
          `<div class="row it">${rodIco(S.rod)}<div><b>${RODS[S.rod].n}</b><small>${RODS[S.rod].d}</small></div></div><h3>Carnada</h3>${baitRows(0)}<h3>Anzuelo</h3>${hookRows(0)}${Object.keys(S.hooks).length < 3 ? '<p>Los tenderos venden más anzuelos y carnada.</p>' : ''}`),
      );
    }
    function talk() {
      newTip();
      save();
      shop();
    }
    function shop() {
      view = 'shop';
      if (!tip) newTip();
      const rs = kept(),
        available = S.bag.filter(q=>!q.star),
        tot = available.filter((q) => !rs.has(q)).reduce((a, q) => a + price(q), 0),
        g = {};
      available.forEach((q) => {
        (g[q.id] = g[q.id] || []).push(q);
      });
      const btn = (k, c, t = 'Comprar') => `<button data-b="${k}" ${S.coins < c ? 'disabled' : ''}>${t}: ${c}</button>`;
      open(
        hd2(
          {
            hielo: 'Cabaña de Nilo',
            puerto: 'Puesto de Tila',
            mar: 'Cocina de Nori',
            pirata: 'El Coco Tuerto',
            feria: 'Antojitos Nube',
          }[area] || 'Tienda de Berta',
          'shop',
        ) +
          `<p>${area === 'feria' ? '“Lo rebozo, le pongo un palito y se vende solo.”' : area === 'pirata' ? '“Pago en monedas de verdad. Las de chocolate me las como.”' : area === 'mar' ? '“Si cabe en la olla, lo compro. Si no cabe, busco otra olla.”' : area === 'puerto' ? '“Lo que no quieran los barcos, me lo llevo yo.”' : area === 'hielo' ? '“Todo lo que salga del hielo tiene precio.”' : '“Si nadó en este lago, te lo compro.”'} Tienes <b>${S.coins} monedas</b>.</p>${tipBox()}<button class="big" data-ropa>Ver ropa</button>${area === 'puerto' ? board2() : ''}${orders()}<h3>Vender</h3>${cropRow()}` +
          (available.length !== S.bag.length ? '<p>★ Tus favoritos están protegidos. Puedes cambiarlos en Equipo → Cesta.</p>' : '') +
          (available.length
            ? Object.entries(g)
                .map(
                  ([id, l]) =>
                    `<div class="row"><div><b>${byId(id).n} × ${l.length}</b><small>${l
                      .map((q) => q.cm + ' cm')
                      .slice(0, 6)
                      .join(
                        ', ',
                      )}${l.some((q) => rs.has(q)) ? '. Lo pide un encargo' : ''}</small></div><button data-s="${id}">Vender: ${l.reduce((a, q) => a + price(q), 0)}</button></div>`,
                )
                .join('') +
              (tot
                ? `<button class="big" data-s="*">${rs.size ? 'Vender lo que no es de encargos' : 'Vender todo'} por ${tot} monedas</button>`
                : '')
            : S.bag.length ? '' : '<p>Tu cesta está vacía. Vuelve cuando pesques algo.</p>') +
          (area === 'puerto'
            ? `<h3>Buceo</h3><div class="row"><div><b>Tanque de buceo</b><small>Pasas de 32 a 75 segundos bajo el agua.</small></div>${S.tanq ? '<span>Lo tienes</span>' : btn('tanq', 220)}</div>`
            : '') +
          '<h3>Cañas y bote</h3>' +
          RODS.slice(1)
            .map(
              (r, i) =>
                `<div class="row it">${rodIco(i + 1)}<div><b>${r.n}</b><small>${r.d}</small></div>${S.rod > i ? '<span>La tienes</span>' : S.rod === i ? btn('rod', r.cost) : '<span>Primero la de fresno</span>'}</div>`,
            )
            .join('') +
          `<div class="row"><div><b>Remos ligeros</b><small>El bote avanza un 55 % más rápido.</small></div>${S.oars ? '<span>Los tienes</span>' : btn('oars', 180)}</div>` +
          '<h3>Carnada</h3>' +
          baitRows(1) +
          '<h3>Anzuelos</h3>' +
          hookRows(1),
      );
    }
    let ward = null,
      ward_ = {}; // en el guardarropa: lo que te pruebas y si puedes comprar aquí
    const avatar = (k, o) =>
      `<button data-ch="${k}" class="${(S.who || 'nico') === k ? 'on' : ''}" aria-label="${o.n}" title="${o.n}"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#cfeae6"/>${o.st === 'largo' || o.st === 'lacio' ? `<path d="M8 20q0 20 5 21h18q5-1 5-21Z" fill="${o.h}"/>` : o.st === 'afro' ? `<circle cx="8" cy="22" r="7" fill="${o.h}"/><circle cx="36" cy="22" r="7" fill="${o.h}"/>` : o.st === 'colitas' ? `<path d="M9 20q-7 6-3 15 6-3 6-11M35 20q7 6 3 15-6-3-6-11" fill="${o.h}"/>` : ''}<circle cx="22" cy="24" r="13" fill="${o.sk}"/><path d="M8.500 22Q9 7 22 7t13.500 15Q28 14 22 15T8.500 22Z" fill="${o.h}"/>${o.st === 'barba' ? `<path d="M10 27q2 13 12 13t12-13q-6 4-12 3-6 1-12-3Z" fill="${o.h}"/>` : ''}${o.st === 'lacio' ? `<path d="M8 20q-3 14 2 23h5q-4-10-2-20ZM36 20q3 14-2 23h-5q4-10 2-20Z" fill="${o.h}"/>` : ''}<circle cx="17" cy="24" r="1.900" fill="#22333b"/><circle cx="27" cy="24" r="1.900" fill="#22333b"/>${o.st === 'lacio' ? '<path d="M12.500 21.500h8M23.500 21.500h8M20.500 22h3" stroke="#3b281f" stroke-width="2"/><path d="M12.500 22q0 6 4 6t4-6M23.500 22q0 6 4 6t4-6" stroke="#dcb564" stroke-width="1.200" fill="none"/>' : ''}${o.st === 'bigote' ? `<path d="M15 31q4-4 7-1 3-3 7 1-4 1-7 0-3 1-7 0Z" fill="${o.h}"/>` : o.st === 'barba' ? '' : '<path d="M19 31q3 2 6 0" stroke="#a94f3b" stroke-width="1.600" fill="none"/>'}</svg></button>`;
    const tengo = (n) =>
      n === 'copa'
        ? S.fpre.copa
        : n === 'mapa'
          ? S.pirX
          : n === 'tes'
            ? Object.keys(S.tes).length > 8
            : n === 'fondo'
              ? Object.keys(S.fon).length > 5
              : S.album[n];
    function wardrobeOptions() {
      function row(key, title, names, icon) {
        const index = styleIndex(S[key]);
        return `<div class="slot"><p><span><b>${title}</b><br>${names[index]}</span></p><div class="sw av">${names.map((name, i) =>
          `<button data-trim="${key}:${i}" class="${i === index ? 'on' : ''}" aria-label="${name}" aria-pressed="${i === index}" title="${name}"><svg viewBox="0 0 44 44" aria-hidden="true">${icon(i)}</svg></button>`).join('')}</div></div>`;
      }
      const baseHair = (CHARS[S.who] || CHARS.nico).h;
      return row('cut', 'Peinado', ['Original', 'Flequillo', 'Dos moños', 'Trenzas'], (i) => {
        const hair = hairDyes[styleIndex(S.hair)] || baseHair;
        const styles = [
          '<path d="M8 22Q4 3 22 4Q39 3 36 23L26 12Q22 18 8 22"/>',
          '<path d="M8 24Q4 3 22 4Q39 3 36 24L28 16L29 22L20 15L21 21L13 16Z"/>',
          '<circle cx="8" cy="13" r="7"/><circle cx="36" cy="13" r="7"/><path d="M8 22Q4 3 22 4Q39 3 36 23L22 12Z"/>',
          '<path d="M8 22Q4 3 22 4Q39 3 36 23L22 12Z"/><path d="M9 19v17M35 19v17" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 5"/><path d="M6 35h6M32 35h6" stroke="#ee6b55" stroke-width="3"/>',
        ];
        return `<circle cx="22" cy="22" r="22" fill="#d2eddf"/><circle cx="22" cy="23" r="14" fill="#ffcc94"/><g fill="${hair}" color="${hair}">${styles[i]}</g><g fill="#33292a"><circle cx="16" cy="24" r="2"/><circle cx="28" cy="24" r="2"/></g>`;
      }) + row('hair', 'Color de pelo', ['Original', 'Cobre', 'Miel', 'Violeta'], (i) =>
        `<circle cx="22" cy="22" r="22" fill="${hairDyes[i] || baseHair}"/><path d="M5 21Q9 8 21 6M8 26Q12 13 28 8" fill="none" stroke="#fff" stroke-opacity=".36" stroke-width="3" stroke-linecap="round"/>`
      ) + row('pack', 'Mochila', packStyles.map((style) => style[0]), (i) => {
        const [, edge, bag, flap, roll] = packStyles[i];
        return `<circle cx="22" cy="22" r="22" fill="#e4f1e2"/><g stroke="${edge}" stroke-width="2"><rect x="10" y="12" width="24" height="25" rx="7" fill="${bag}"/><rect x="10" y="12" width="24" height="13" rx="6" fill="${flap}"/><rect x="8" y="6" width="28" height="8" rx="4" fill="${roll}"/><path d="M15 6v8M29 6v8M15 23v7M29 23v7"/></g><circle cx="22" cy="24" r="4" fill="#fff3b3" stroke="${edge}"/>`;
      }) + row('mood', 'Expresión', moods, (i) => {
        const mouths = ['M17 28q5 4 10 0','M15 27q7 13 14 0Z','M18 29h8','M19 30a3 4 0 1 0 6 0a3 4 0 1 0-6 0'];
        return `<circle cx="22" cy="22" r="22" fill="#ffdc8b"/><g fill="#573c38"><circle cx="15" cy="20" r="2.5"/><circle cx="29" cy="20" r="2.5"/><g stroke="#573c38" stroke-linecap="round" stroke-width="2.3"><path d="${mouths[i]}"/>${i === 2 ? '<path d="M11 13l8 3M33 13l-8 3"/>' : ''}</g></g><path d="M8 25h4M32 25h4" stroke="#f89b79" stroke-width="3" stroke-linecap="round"/>`;
      });
    }
    function ropa(buy) {
      if (boatOn || nad.on) return toast('Sal del agua para cambiarte');
      const y = ward ? $('sheet').scrollTop : 0;
      if (!ward) ward = { buy: 1, fit: { ...S.fit } };
      const nue = Object.keys(ROPA).filter((k) => {
          const o = ROPA[k].o[ward.fit[k]];
          return o.$ && !S.own[k + ward.fit[k]] && !(o.need && !tengo(o.need));
        }),
        sum = nue.reduce((a, k) => a + ROPA[k].o[ward.fit[k]].$, 0);
      $('panel').classList.add('side');
      dragT = 0;
      open(
        hd2(S.who ? 'Personaje' : 'Elige tu personaje', 'cap') +
          `<div class="slot" style="border:0;padding-top:0"><p><span><b>${CHARS[S.who || 'nico'].n}</b></span></p><div class="sw av">${Object.entries(
            CHARS,
          )
            .map(([k, o]) => avatar(k, o))
            .join(
              '',
            )}</div></div><div class="slot"><p><span><b>Mascota</b><br>${S.pet ? `${PETS[S.pet].n}, ${PETS[S.pet].z.toLowerCase()}` : 'Ninguna'}</span>${S.pet ? '<button data-pet="">Dejar en casa</button>' : ''}</p><div class="sw av" style="flex-wrap:wrap">${Object.entries(
            PETS,
          )
            .map(
              ([k, o]) =>
                `<button data-pet="${k}" class="${S.pet === k ? 'on' : ''}" aria-label="${o.n}" title="${o.n}">${petAvatar(k, o)}</button>`,
            )
            .join(
              '',
            )}</div></div>${wardrobeOptions()}<p>Toca un color para probártelo. Lo tuyo se guarda solo; lo nuevo, al comprarlo. Tienes <b>${S.coins} monedas</b>.</p>${nue.length ? `<button class="big" data-call ${S.coins < sum ? 'disabled' : ''}>${S.coins < sum ? `Te faltan ${sum - S.coins} monedas` : `Comprar lo que me probé: ${sum}`}</button>` : ''}` +
          Object.entries(ROPA)
            .map(([k, v]) => {
              const id = ward.fit[k],
                o = v.o[id],
                own = !o.$ || S.own[k + id],
                lock = o.need && !tengo(o.need);
              return (
                `<div class="slot"><p><span><b>${v.n}</b><br>${o.n}</span>${own ? '<span>Puesto</span>' : lock ? `<span>${o.need === 'copa' ? 'Cámbialo por boletos en la feria' : o.need === 'mapa' ? 'Desentierra el gran tesoro' : o.need === 'tes' ? 'Halla los 9 tesoros' : o.need === 'fondo' ? 'Halla los 6 objetos hundidos' : 'Atrapa ' + LEY[o.need]}</span>` : `<button data-c="${k}" ${S.coins < o.$ ? 'disabled' : ''}>Comprar: ${o.$}</button>`}</p><div class="sw">` +
                Object.entries(v.o)
                  .map(
                    ([i, q]) =>
                      `<button data-w="${k}:${i}" aria-label="${v.n}: ${q.n}" title="${q.n}" class="${i === id ? 'on' : ''}${q.$ && !S.own[k + i] ? ' lk' : ''}" style="background:${q.g ? `linear-gradient(${q.c},${q.g})` : k === 'hat' ? `linear-gradient(${q.c} 62%,${q.c2} 62%)` : q.c}"></button>`,
                  )
                  .join('') +
                '</div></div>'
              );
            })
            .join('') +
          '<p>El punto dorado marca lo que aún no tienes.</p>',
      );
      $('sheet').scrollTop = y;
    }
    function help() {
      open(
        hd2('Cómo se juega', 'help') +
          `<div class="row"><div><b>Cámara</b><small>Arrastra para girar. Usa la rueda o separa dos dedos para acercar. Al caminar, pulsa V o toca dos veces el paisaje para volver detrás de tu personaje.</small></div></div>
          <div class="row"><div><b>Encuadrar a dos</b><small>Al explorar a pie, incluye al compañero más cercano. Se pausa cuando mueves la cámara.</small></div><button data-duo-cam aria-pressed="${!!S.duoCam}">${S.duoCam ? 'Activado' : 'Desactivado'}</button></div>` +
          `<div class="row"><div><b>Llegada y tutorial</b><small>El capitán te lo explica otra vez. No pierdes nada.</small></div><button data-tuto>Repetir</button></div><div class="row"><div><b>Moverte</b><small>${phone ? 'Palanca para caminar. Empújala al fondo o mantén la dirección y corres. Arrastra en la pantalla para mirar.' : 'WASD o flechas. Mantén la dirección y empiezas a correr; con Shift corres de una vez. Arrastra para mirar y usa la rueda para acercar.'}</small></div></div><div class="row"><div><b>Lanzar</b><small>Al acercarte al agua sacas la caña solo. Mantén ${phone ? 'el botón' : 'E o el botón en pantalla'} para cargar y suelta.</small></div></div><div class="row"><div><b>Cuando pica</b><small>Al ver el signo de exclamación, presiona ${phone ? 'el botón' : 'E'} enseguida.</small></div></div><div class="row"><div><b>Recoger</b><small>Mantén ${phone ? 'el botón' : 'E'} para acercar el pez. Si jala fuerte, suelta antes del rojo. No dejes la línea floja. Cada pez raro pelea a su manera: lee el aviso sobre la barra.</small></div></div><div class="row"><div><b>Carnada y anzuelo</b><small>Cada pez tiene su carnada favorita. Cámbiala en Equipo${phone ? '' : ' o con la tecla C'}, sin ir a la tienda. Los tenderos te dan consejos.</small></div></div><div class="row"><div><b>Encargos</b><small>Berta pide peces concretos y paga más del doble, con carnada de regalo. Entrégalos en la tienda.</small></div></div><div class="row"><div><b>Río y cueva</b><small>En bote, sigue la orilla oeste: el Río Bruma baja por unos rápidos hasta la Laguna Escondida. Y si cruzas la cascada por el centro, hay una cueva. Cada lugar tiene sus propios peces.</small></div></div><div class="row"><div><b>Islas</b><small>Cada isla esconde un cofre. Se llena otra vez al pasar un día del juego.</small></div></div><div class="row"><div><b>Mapa</b><small>Viaja entre islas o vuelve a tu casa desde cualquier lugar${phone ? '' : ', también con la tecla M'}.</small></div></div><div class="row"><div><b>Isla Nevada</b><small>Al pisar el hielo te pones los patines: toma impulso, deslízate y salta con ${phone ? 'el botón' : 'F'}. Hay rampas y copos con tiempo. Nilo te da un barreno para abrir agujeros y pescar.</small></div></div><div class="row"><div><b>Puerto Marea</b><small>La marea sube y baja cada 6 horas: con marea baja, excava almejas en la playa. Los barcos pagan cerca del doble por lo que buscan.</small></div></div><div class="row"><div><b>Nadar y bucear</b><small>En Puerto Marea entra al agua desde la playa, el muelle o el bote. ${phone ? 'Mantén el botón' : 'Mantén E'} para bajar y suelta para subir. Hay perlas en las ostras cuando se abren, almejas y seis objetos hundidos. Tila vende un tanque.</small></div></div><div class="row"><div><b>Isla Feria</b><small>Cada juego cuesta 5 monedas y da boletos; cámbialos por peluches en Premios. En los puestos apunta con ${phone ? 'la palanca, o toca directo donde quieres tirar' : 'el mouse o WASD y tira con clic o E'}. Juega todo para llenar el pasaporte de 13 sellos.</small></div></div><div class="row"><div><b>Isla Pirata</b><small>Junta los cuatro pedazos del mapa. En los duelos, bloquea cuando la espada brille y ataca cuando el rival quede mareado. En el fuerte, apunta el cañón con ${phone ? 'la palanca' : 'WASD'}. Hay cofres enterrados: camina y sigue el aviso de frío o caliente.</small></div></div><div class="row"><div><b>Mar Abierto</b><small>Sube a La Brava desde el Mapa. El timón está arriba de la escalera: navega al faro, al naufragio y a la isla, y fondea para bajarte. Las gaviotas marcan bancos de peces. Pesca desde la borda, baja y sube nasas con la grúa, y suelta cuando el mar jala. En tormenta, mantén ${phone ? 'el botón' : 'E'} para agarrarte de las olas. Si sube el pulpo, golpea sus tentáculos. Nori compra lo que pesques.</small></div></div><div class="row"><div><b>Pez del día</b><small>Cambia con la fecha y es el mismo para todos. Pesca uno grande y gana una medalla. Los días seguidos suman monedas.</small></div></div><div class="row"><div><b>Bote</b><small>${phone ? 'Usa el botón para subir y bajar, y la palanca para remar y girar.' : 'F para subir y bajar. W y S reman, A y D giran.'} Puedes pescar desde el bote.</small></div></div><div class="row"><div><b>Pasar el tiempo</b><small>Descansa en la fogata del puerto para saltar 6 horas. En una sala, la hora y el clima se comparten y el reloj no se puede adelantar.</small></div></div><div class="row"><div><b>Cámara</b><small>Abre Foto${phone ? '' : ', o la tecla P'}. Puedes mirar por la cámara o posar tú. Las fotos quedan en tu Álbum, y hay ocho retos que pagan monedas.</small></div></div><div class="row"><div><b>Mascota</b><small>Elígela en Personaje. Te sigue, sube al bote, avisa cuando pica y olfatea los tesoros cercanos.</small></div></div><div class="row"><div><b>Tu casa</b><small>Cuesta 300 monedas y se construye desde el Mapa, en el lugar que escojas. Adentro, Decorar te deja probar y arrastrar los muebles antes de comprarlos. Mudarla es gratis.</small></div></div><div class="row"><div><b>Jardín</b><small>Compra semillas donde Jacinta, en la pradera de la Isla del Lago. Siembra caminando alrededor de tu casa, riega y cosecha. Las plantas crecen mientras juegas; la lluvia las riega. Lo que cosechas se vende en cualquier tienda, y el maíz sirve de carnada.</small></div></div><div class="row"><div><b>Historias</b><small>Habla con quien tenga una marca amarilla encima. Roja quiere decir que ya puedes cumplirle.</small></div></div><div class="row"><div><b>Tesoros y minijuegos</b><small>Cada nivel esconde 3 tesoros; las pistas están en el Álbum y las cuenta la gente. Chelo, Ingrid y Lili ofrecen un minijuego por monedas.</small></div></div><div class="row"><div><b>Música</b><small>Apágala y deja solo los efectos.</small></div><button data-mus>${S.mus ? 'Apagar' : 'Encender'}</button></div><div class="row"><div><b>Sonido</b><small>${phone ? 'Música y efectos.' : 'También con la tecla N.'}</small></div><button data-snd>${S.mute ? 'Activar' : 'Silenciar'}</button></div><div class="row"><div><b>Gráficos: ${S.q === 'auto' ? 'automáticos, ahora en ' + QN[lvl].toLowerCase() : QN[lvl].toLowerCase()}</b><small><span id="renderStats">${renderStats()}</span>. En automático, el juego ajusta la calidad según la fluidez.</small></div><div>${[
            'auto',
            0,
            1,
            2,
            3,
          ]
            .filter((q) => q !== S.q)
            .map((q) => `<button data-q="${q}">${q === 'auto' ? 'Automático' : QN[q]}</button>`)
            .join(
              ' ',
            )}</div></div>${graphicsPanel()}<div class="row"><div><b>Tu progreso</b><small>El guardado es local y se sincroniza si vinculaste tu partida.</small></div><button data-r>Empezar de cero</button></div>`,
      );
    }
    $('sheet').addEventListener('keydown', (e) => {
      const b = e.target.closest('.isla');
      if (b && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        sail(+b.dataset.go);
      }
    });
    $('sheet').addEventListener('click', (e) => {
      const b = e.target.closest('button,[data-go]');
      if (!b || sailing) return;
      const d = b.dataset;
      if ('duoCam' in d) {
        S.duoCam = !S.duoCam;
        b.setAttribute('aria-pressed', String(S.duoCam));
        b.textContent = S.duoCam ? 'Activado' : 'Desactivado';
        save();
        return;
      }
      if (d.follow) return followFriend(d.follow);
      if (d.go) return sail(+d.go);
      if ('x' in d) return close();
      if (d.fp) return premio(d.fp);
      if (d.fc) return cerdos(+d.fc);
      if (d.o) {
        const o = S.ords[+d.o],
          l = fits(o).slice(0, o.n);
        if (l.length < o.n) return;
        S.bag = S.bag.filter((q) => !l.includes(q));
        S.coins += o.pay;
        S.bait[o.b] += o.k;
        S.odone++;
        S.ords.splice(+d.o, 1);
        fillOrd();
        [784, 988, 1319].forEach((q, i) => tone(q, i * 0.08, 0.3, 0.11, 'triangle'));
        adv(2);
      }
      if (d.s) {
        const rs = kept(),
          l = S.bag.filter((q) => !q.star && (d.s === '*' ? !rs.has(q) : q.id === d.s));
        S.coins += l.reduce((a, q) => a + price(q), 0);
        S.bag = S.bag.filter((q) => !l.includes(q));
        tone(988, 0, 0.1, 0.12, 'square');
        tone(1319, 0.08, 0.3, 0.12, 'square');
        adv(2);
      }
      if (d.v || 'k' in d) {
        const s = docked();
        if (!s) {
          close();
          toast('El barco ya zarpó');
          return;
        }
        if (d.v) {
          if (!wants(s).some((f) => f.id === d.v)) return;
          const l = S.bag.filter((q) => !q.star && q.id === d.v);
          S.coins += l.reduce((a, q) => a + sprice(s, q), 0);
          S.bag = S.bag.filter((q) => q.star || q.id !== d.v);
          tone(988, 0, 0.1, 0.12, 'square');
          tone(1319, 0.08, 0.3, 0.12, 'square');
          adv(2);
        } else {
          const [b, n, c] = s.stock;
          if (S.coins < c) return;
          S.coins -= c;
          S.bait[b] += n;
          tone(660, 0, 0.25, 0.1, 'triangle');
        }
        goal();
        save();
        ship(s);
        return;
      }
      if ('tip' in d) {
        newTip();
        save();
        shop();
        return;
      }
      if ('snd' in d) {
        snd();
        const y = $('sheet').scrollTop;
        help();
        $('sheet').scrollTop = y;
        return;
      }
      if (d.h) {
        const h = HOOKS[d.h];
        if (h.cost && !S.hooks[d.h]) {
          if (S.coins < h.cost) return;
          S.coins -= h.cost;
          S.hooks[d.h] = 1;
        }
        S.hook = d.h;
        tone(740, 0, 0.15, 0.08, 'triangle');
      }
      if (d.u) S.sel = d.u;
      if (d.b === 'rod') {
        S.coins -= RODS[S.rod + 1].cost;
        S.rod++;
      }
      if (d.b === 'tanq') {
        if (S.tanq || S.coins < 220) return;
        S.coins -= 220;
        S.tanq = 1;
      }
      if (d.b === 'oars') {
        S.coins -= 180;
        S.oars = true;
      }
      if (d.b && d.b[1] === '-') {
        const k = d.b.slice(2);
        S.coins -= BAITS[k].cost * 5;
        S.bait[k] += 5;
        S.sel = k;
      }
      if (d.b) tone(660, 0, 0.25, 0.1, 'triangle');
      if ('ropa' in d) {
        close();
        ropa(true);
        return;
      }
      if ('pet' in d) {
        setPet(d.pet);
        if (pet) {
          pet.x = pl.x + Math.cos(cy) * -1.3 + Math.sin(cy) * 0.25;
          pet.z = pl.z + Math.sin(cy) * 1.3 + Math.cos(cy) * 0.25;
          pet.yaw = cy + 0.3;
          pet.idle = 0;
          petVoice(1);
        }
        save();
        ropa();
        return;
      }
      if ('crop' in d) {
        S.coins += cropTot();
        S.crop = {};
        tone(988, 0, 0.1, 0.12, 'square');
        tone(1319, 0.08, 0.3, 0.12, 'square');
        goal();
        save();
        if (view === 'semshop') semShop();
        else shop();
        return;
      }
      if (d.seed) {
        const D = SEM[d.seed];
        if (S.coins < D.$) return;
        S.coins -= D.$;
        S.seed[d.seed] = (S.seed[d.seed] || 0) + 1;
        S.ssel = d.seed;
        tone(660, 0, 0.2, 0.1, 'triangle');
        goal();
        save();
        semShop();
        return;
      }
      if (d.sem) {
        S.ssel = d.sem;
        tone(520, 0, 0.08, 0.06, 'triangle');
        save();
        close();
        return;
      }
      if ('fot' in d) {
        fotos(d.fot === '' ? undefined : +d.fot);
        return;
      }
      if ('sharephoto' in d) return friends.sharePhoto(FOTOS[+d.sharephoto]);
      if ('memory' in d) {
        const before=FOTOS.find(f=>f.framed);
        const selected=FOTOS[+d.memory];
        if(!selected) return;
        if(before) delete before.framed;
        selected.framed=true;
        if(!fSave()) {
          delete selected.framed;
          if(before) before.framed=true;
          return;
        }
        memoryMaterial();
        fotos(+d.memory);
        return;
      }
      if ('fdel' in d) {
        if (!d.ok) {
          d.ok = '1';
          b.textContent = 'Toca otra vez para borrar';
          return;
        }
        const index = +d.fdel;
        const removed = FOTOS.splice(index, 1);
        if (!fSave()) FOTOS.splice(index, 0, ...removed);
        if(photoMat) memoryMaterial();
        fotos();
        return;
      }
      if ('tuto' in d) {
        if (area === 'casa' || area !== 'lago') {
          toast('Vuelve a la Isla del Lago para repetirlo');
          close();
          return;
        }
        repTut();
        return;
      }
      if ('semshop' in d) {
        semShop();
        return;
      }
      if ('obra' in d) {
        close();
        startObra();
        return;
      }
      if (d.aq) {
        const L = (S.aq.length ? S.aq : Object.keys(S.album).slice(0, aqCap())).slice(),
          i = L.indexOf(d.aq);
        if (i >= 0) {
          if (L.length > 1) L.splice(i, 1);
        } else {
          if (L.length >= aqCap()) L.shift();
          L.push(d.aq);
        }
        S.aq = L;
        buildHome();
        save();
        acuario();
        return;
      }
      if (d.trim && ward) {
        const [key, v] = d.trim.split(':');
        if (!['pack', 'mood', 'hair', 'cut'].includes(key)) return;
        S[key] = styleIndex(+v);
        ward.backUntil = key === 'pack' ? U.time.value + 2.4 : 0;
        ward.hairUntil = key === 'hair' || key === 'cut' ? U.time.value + 3 : 0;
        dress(ward.fit);
        save();
        ropa();
        $('sheet').querySelector(`[data-trim="${key}:${S[key]}"]`)?.focus({ preventScroll: true });
        return;
      }
      if (d.ch) {
        S.who = d.ch;
        const cf = CHARS[d.ch].fit;
        if (cf && !S.own['fit' + d.ch]) {
          S.own['fit' + d.ch] = 1;
          S.fit = { ...cf };
          ward.fit = { ...cf };
        }
        save();
        dress(ward.fit);
        tone(520, 0, 0.08, 0.06, 'triangle');
        ropa();
        const f = $('sheet').querySelector(`[data-ch="${d.ch}"]`);
        f && f.focus({ preventScroll: true });
        return;
      }
      if (d.w) {
        const [k, i] = d.w.split(':'),
          o = ROPA[k].o[i];
        ward.hairUntil = ward.backUntil = 0;
        ward.fit[k] = i;
        if (!o.$ || S.own[k + i]) {
          S.fit[k] = i;
          save();
        }
        dress(ward.fit);
        tone(520, 0, 0.08, 0.06, 'triangle');
        ropa();
        const f = $('sheet').querySelector(`[data-w="${d.w}"]`);
        f && f.focus({ preventScroll: true });
        return;
      }
      if ('call' in d) {
        const L = Object.keys(ROPA).filter((k) => {
            const o = ROPA[k].o[ward.fit[k]];
            return o.$ && !S.own[k + ward.fit[k]] && !(o.need && !tengo(o.need));
          }),
          t = L.reduce((a, k) => a + ROPA[k].o[ward.fit[k]].$, 0);
        if (!L.length || S.coins < t) return;
        S.coins -= t;
        L.forEach((k) => {
          S.own[k + ward.fit[k]] = 1;
          S.fit[k] = ward.fit[k];
        });
        goal();
        save();
        [659, 784, 1047].forEach((q, j) => tone(q, j * 0.07, 0.3, 0.1, 'triangle'));
        ropa();
        return;
      }
      if (d.c) {
        const k = d.c,
          i = ward.fit[k],
          o = ROPA[k].o[i];
        if (S.coins < o.$ || S.own[k + i]) return;
        S.coins -= o.$;
        S.own[k + i] = 1;
        S.fit[k] = i;
        goal();
        save();
        [659, 784, 1047].forEach((q, j) => tone(q, j * 0.07, 0.3, 0.1, 'triangle'));
        ropa();
        return;
      }
      if (d.g) {
        close();
        startG(d.g);
        return;
      }
      if ('mus' in d) {
        S.mus = !S.mus;
        save();
        const y = $('sheet').scrollTop;
        help();
        $('sheet').scrollTop = y;
        return;
      }
      if (d.q) {
        setQ(d.q === 'auto' ? 'auto' : +d.q);
        save();
        const y = $('sheet').scrollTop;
        help();
        $('sheet').scrollTop = y;
        return;
      }
      if ('r' in d) {
        if (!d.r) {
          d.r = '1';
          b.textContent = 'Toca otra vez para borrar';
          return;
        }
        // Mantener el personaje, las preferencias y las recompensas diarias.
        S = {
          ...newGame(),
          pack: S.pack,
          mood: S.mood,
          hair: S.hair,
          cut: S.cut,
          pet: S.pet,
          gift: S.gift,
          nov: 11,
          who: S.who,
          mus: S.mus,
          day: S.day,
          racha: S.racha,
          ult: S.ult,
          mute: S.mute,
          q: S.q,
          duoCam: !!S.duoCam,
        };
        leaveArea();
        area = 'lago';
        G = null;
        $('game').hidden = true;
        $('menu').hidden = $('goal').hidden = false;
        gateM.forEach((m) => (m.visible = false));
        gArrow.visible = false;
        crabs.forEach((m) => (m.visible = false));
        Object.assign(pl, { x: START.x, z: START.z });
        fillOrd();
        dress();
        showCasa();
        garShow();
        goal();
        close();
        snap();
        if (pet) pet.g.visible = false;
        startViaje();
        return;
      }
      goal();
      save();
      if (d.s || d.b || d.u || d.o || d.h) {
        const y = $('sheet').scrollTop;
        view === 'eq' ? equipo() : shop();
        $('sheet').scrollTop = y;
      }
    });
    $('panel').addEventListener('pointerdown', (e) => {
      if (e.target.id === 'panel' && !sailing) close();
    });
    const free = () => !campaign.active() && !seat && !viaje && (!tut || tut.k === 7) && mode === 'play' && !F && !dig && !G && !busy && !obra;
    $('bAlbum').onclick = () => free() && album();
    $('bHelp').onclick = () => free() && help();
    $('bApp').onclick = app.show;
    $('bMap').onclick = () => free() && !drill && mapa();
    $('bMenu').onclick = () => {
      const o = $('menu').classList.toggle('open');
      $('bMenu').setAttribute('aria-expanded', o);
    };
    canvas.addEventListener('pointerdown', () => {
      $('menu').classList.remove('open');
      $('bMenu').setAttribute('aria-expanded', 'false');
      $('goal').open = false;
    });
    $('foto').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const k = b.dataset.ph;
      if (k === 'vista') {
        phV = phV ? 0 : 1;
        phZ = 1;
        size();
        cp = phV ? 0.05 : 0.1;
        if (!phV) cd = 4.6;
      }
      if (k === 'album') return fotos();
      if (k === 'pose') pose1 = (pose1 + 1) % 5;
      if (phV && (k === 'cerca' || k === 'lejos')) phZ = clamp(phZ * (k === 'cerca' ? 1.3 : 0.77), 0.8, 4);
      if (k === 'pez') phF++;
      if (k === 'cerca') cd = clamp(cd * 0.85, 2.6, 13);
      if (k === 'lejos') cd = clamp(cd * 1.18, 2.6, 13);
      if (k === 'foto') {
        shoot = 1;
        return;
      }
      if (k === 'salir') return photoOff();
      photoUI();
    });
    $('bFoto').onclick = () =>
      (free() && !drill && !boatOn && photoOn()) || (boatOn && free() && toast('Baja a tierra para la foto'));
    $('bRopa').onclick = () => free() && !drill && !busy && ropa(false);
    const snd = () => {
      S.mute = !S.mute;
      if (master) master.gain.value = S.mute ? 0 : 1.15;
      save();
    };
    $('bEq').onclick = () => free() && !drill && !busy && equipo();
    const showWheel=makeActionWheel({
      available:()=>free()&&!panelOn&&!drill&&!fer.g&&!fer.ride&&!pir.du,
      canPose:canGesture,
      netLabel:()=>passage?(trawl?'Recoger':'Lanzar red'):'',
      reset(){
        for(const k in keys)keys[k]=0;
        stick.x=stick.y=0;hold=false;
        $('menu').classList.remove('open');
        $('bMenu').setAttribute('aria-expanded','false');
      },
      perform(key,pose){
        if(key==='net'){if(passage)friends.net(trawl?.key)}
        else if(pose)gesture(key);
        else if(key==='center')centerView();
        else $(key).click();
      }
    });

    /* Entrada */
    addEventListener('contextmenu', (e) => {
      if (!panelOn) e.preventDefault();
    });
    addEventListener('keydown', (e) => {
      if ($('appPanel').open) return;
      const k = e.key.toLowerCase();
      if (panelOn) {
        if ((k === 'escape' || (k === 'm' && view === 'mapa')) && !sailing) close();
        return;
      }
      if (mode === 'title') return;
      if (mode === 'foto') {
        if (k === 'escape') photoOff();
        return;
      }
      if (mode === 'edit') {
        if (k === 'r') edTurn();
        if (k === 'escape') {
          if (ed.sel) {
            edDrop();
            edUI();
          } else edEnd();
        }
        if (k === 'enter' && ed.sel && ed.sel.nuevo) edSave();
        if ((k === 'delete' || k === 'backspace') && ed.sel && !ed.sel.nuevo) edStore();
        return;
      }
      if (obra) {
        if (k === 'escape') return endObra();
        if (k === 'r') obra.r += Math.PI / 4;
      }
      if (e.target.closest && e.target.closest('button, summary') && (k === 'enter' || k === ' ')) return;
      if (k.startsWith('arrow') || k === ' ') e.preventDefault();
      keys[k] = 1;
      if (e.repeat) return;
      if(k==='g'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)showWheel();
      if (k === 'e' || k === ' ') press();
      if (k === 'f' && B) B.f();
      if (k === 'm' && free() && !drill) mapa();
      if (k === 'n') snd();
      if (k === 'p' && free()) $('bFoto').click();
      if (k === 'q' && free()) album();
      if (k === 'v' && !e.ctrlKey && !e.metaKey && !e.altKey) centerView();
      if (k === 'c' && free() && !drill && !busy) equipo();
    });
    addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      keys[k] = 0;
      if (k === 'e' || k === ' ') release();
    });
    addEventListener('blur', () => {
      for (const k in keys) keys[k] = 0;
      hold = false;
      cameraPointers.clear();
      lastTap = null;
    });
    const cameraPointers = new Map();
    let lastTap = null;
    function manualView() {
      centerTime = 0;
      dragT = 2.2;
    }
    function pinchAllowed() {
      return !panelOn && (mode === 'foto' || (free() && !fer.ride && !fer.g && !pir.du && !brv.tim));
    }
    canvas.addEventListener('pointerdown', (e) => {
      canvas.focus();
      if (mode === 'title' || mode === 'edit' || cameraPointers.size >= 2) return;
      const touch = e.pointerType === 'touch';
      if (cameraPointers.size) {
        if (!touch || !pinchAllowed()) return;
        for (const pointer of cameraPointers.values()) pointer.tap = false;
        lastTap = null;
      }
      cameraPointers.set(e.pointerId, { x: e.clientX, y: e.clientY, start: e.timeStamp,
        travel: 0, tap: touch && !cameraPointers.size && canGesture() });
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (area === 'feria' && fer.g && !panelOn && fer.g.pl) {
        fer.pid = e.pointerId;
        ferPunta(e);
        press();
      }
    });
    for (const n of ['pointerup', 'pointercancel'])
      canvas.addEventListener(n, (e) => {
        if (e.pointerId === fer.pid) {
          fer.pid = null;
          release();
        }
      });
    canvas.addEventListener('pointermove', (e) => {
      if (area === 'feria' && fer.g && fer.g.pl) {
        ferPunta(e);
        return;
      }
      const dr = cameraPointers.get(e.pointerId);
      if (!dr || mode === 'edit') return;
      dr.travel += Math.hypot(e.clientX - dr.x, e.clientY - dr.y);
      if (cameraPointers.size === 2) {
        for (const other of cameraPointers.values()) {
          if (other === dr || !pinchAllowed()) continue;
          const before = Math.max(18, Math.hypot(dr.x - other.x, dr.y - other.y));
          const after = Math.max(18, Math.hypot(e.clientX - other.x, e.clientY - other.y));
          if (mode === 'foto' && phV) phZ = clamp(phZ * after / before, .8, 4);
          else cd = clamp(cd * before / after, mode === 'foto' ? 2.6 : 3.2, 13);
          manualView();
        }
        dr.x = e.clientX;
        dr.y = e.clientY;
        return;
      }
      cy -= (e.clientX - dr.x) * 0.0055;
      {
        const zo = mode === 'foto' && phV ? 1 / phZ : 1;
        cy += (e.clientX - dr.x) * 0.0055 * (1 - zo);
        cp = clamp(cp + (e.clientY - dr.y) * 0.004 * zo, mode === 'foto' && phV ? -1.1 : -0.12, 1.15);
      }
      dr.x = e.clientX;
      dr.y = e.clientY;
      manualView();
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, (e) => {
      const dr = cameraPointers.get(e.pointerId);
      if (!dr) return;
      cameraPointers.delete(e.pointerId);
      if (n !== 'pointerup' || !dr.tap || dr.travel > 10 || e.timeStamp - dr.start > 280) {
        lastTap = null;
        return;
      }
      if (lastTap && dr.start - lastTap.start < 340 && Math.hypot(dr.x-lastTap.x, dr.y-lastTap.y) < 35) {
        centerView();
        lastTap = null;
      } else lastTap = dr;
    });
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (mode === 'foto' && phV) {
          phZ = clamp(phZ * (1 - Math.sign(e.deltaY) * 0.1), 0.8, 4);
          return;
        }
        cd = clamp(cd * (1 + Math.sign(e.deltaY) * 0.09), 3.2, 13);
        if (canGesture()) manualView();
      },
      { passive: false },
    );
    {
      const s = $('stick'),
        k = s.firstElementChild;
      const mv = (e) => {
          const r = s.getBoundingClientRect();
          let x = (e.clientX - r.left - r.width / 2) / 48,
            y = (e.clientY - r.top - r.height / 2) / 48;
          const l = Math.hypot(x, y);
          if (l > 1) {
            x /= l;
            y /= l;
          }
          stick.x = x;
          stick.y = y;
          stick.on = 1;
          k.style.transform = `translate(${x * 40}px,${y * 40}px)`;
        },
        up = () => {
          stick.x = stick.y = 0;
          stick.on = 0;
          k.style.transform = '';
        };
      let id = null;
      s.addEventListener('pointerdown', (e) => {
        id = e.pointerId;
        s.setPointerCapture(id);
        mv(e);
      });
      s.addEventListener('pointermove', (e) => {
        if (e.pointerId === id) mv(e);
      });
      for (const n of ['pointerup', 'pointercancel'])
        s.addEventListener(n, () => {
          id = null;
          up();
        });
    }

    const scenery = makeScenery({T,scene,P,mk,box,cyl,height,hash,PZ,IX,PX,PTZ,FZ,MZ,HZ,
      CABIN,ENTRY,lampAt,shoreR,still,ring,phone,marY});
    // Las fichas de la expedición se pueden volver a buscar incluso con el álbum completo.
    let mission=null, task=null, monster=null, crystal=null, rivalHit=0;
    const boothNames={patos:'Patitos',latas:'Latas',globos:'Globos',topos:'Topos',basquet:'Básquet',agua:'Agua',mazo:'Mazo',ruleta:'Ruleta',cerditos:'Cerditos'};
    const nextEvent=t=>Math.floor(t/88000)%6;
    function agenda(t){
      const n=nextEvent(t), sec=Math.ceil((88000-t%88000)/1000);
      return ['Festival de luces en la Feria','Cardumen legendario en el Lago','Bruma sobre las islas','Temporal en alta mar','Cardumen legendario en el Lago','Calma en el archipiélago'][n]+' · '+sec+' s. Los cardúmenes atraen al Abuelo al muelle. Necesitas caña de nivel 3.';
    }
    function encounter(){
      const g=new T.Group();
      const eye=x=>[
        P(ball(.47,14),'#fff4cd',x,1.9,.95),
        P(ball(.26,12),'#143552',x,1.86,1.26),
        P(ball(.08,8),'#fffaf4',x-.05,1.97,1.49),
      ];
      g.add(mk([P(ball(1.6,24),'#4c4985',0,1.62,0,0,0,0,1,1.16,.87),
        P(ball(1.3,18),'#62c7cb',0,.67,.12,0,0,0,1,.52,.94),
        ...eye(-.65),...eye(.65),
        ...[-1,0,1].map(i=>P(cone(.32,.86,6),'#ffcf6f',i*.54,3.5-Math.abs(i)*.15,0,0,0,-i*.36))
      ],OUT));
      for(let i=0;i<8;i++){
        const arm=new T.Group();
        arm.rotation.y=TAU*i/8;
        let joint=arm;arm.userData.segments=[];
        for(let j=0;j<5;j++){
          const seg=new T.Group(),r=.43-j*.066;
          seg.position.z=j?.64:.84;
          seg.add(mk([P(cyl(r*.85,r,.76,8),'#625495',0,0,.32,Math.PI/2),
            P(ball(r,9),'#625495',0,0,0),P(ball(r*.52,7),'#ffb9ac',0,-r,.25)],0));
          joint.add(seg);arm.userData.segments.push(seg);joint=seg;
        }
        g.add(arm);
      }
      const mesh=new T.Mesh(new T.SphereGeometry(2.32,14,10,0,TAU,Math.PI*.36,Math.PI*.64),
        new T.MeshBasicMaterial({color:0xffe493,transparent:true,opacity:.56,wireframe:true}));
      mesh.position.y=1.35;
      g.add(mesh);g.userData.net=mesh;
      scene.add(g);g.name='Guardián de Marea';return g;
    }
    // Dos constelaciones sobre el muelle. El servidor comprueba las posiciones
    // recibidas y mantiene los seis segundos de luz de cada activación.
    const glyphNames=['Círculo','Triángulo','Rombo'];
    let echoDeck, echoFeedback='';
    function buildEchoDeck(){
      const deck=new T.Group();
      deck.name='Ecos del Lago';
      const disk=new T.CircleGeometry(.98,32);
      const halo=new T.RingGeometry(.85,.94,32);
      for(let i=0;i<6;i++){
        const k=i%3, tile=new T.Group();
        tile.position.set(i<3?-3:3,DECK+.045,PZ-31-2.2*k);
        const base=new T.Mesh(disk,new T.MeshBasicMaterial({color:0x173747}));
        const border=new T.Mesh(halo,new T.MeshBasicMaterial({color:i<3?0xffbe42:0x87dfff}));
        const glyph=new T.Mesh(new T.RingGeometry(.29,.54,[28,3,4][k],1,Math.PI/2),
          new T.MeshBasicMaterial({color:[0xff9055,0x7eefd1,0xd6acff][k]}));
        for(const mesh of [base,border,glyph])mesh.rotation.x=-Math.PI/2;
        border.position.y=.015;
        glyph.position.y=.03;
        tile.add(base,border,glyph);
        deck.add(tile);
      }
      scene.add(deck);
      return deck;
    }
    function echoStep(m,id,t,live){
      if(area!=='lago')return 'Vuelve al Lago';
      echoDeck ||= buildEchoDeck();
      echoDeck.visible=true;
      const side=m.players.findIndex(p=>p.id===id&&!p.out);
      const hint=side>=0 && m.hints[side];
      const symbol=m.lights[side];
      for(let i=0;i<6;i++){
        const row=i<3?0:1, k=i%3;
        const [base,border,glyph]=echoDeck.children[i].children;
        const lit=m.lit[row]>t && m.lights[row]===k;
        const marked=lit || (hint && side===row && symbol===k);
        base.material.color.setHex(lit?0x11836c:marked?0x365876:0x173747);
        border.material.color.setHex(marked?0xffffff:row?0x87dfff:0xffbe42);
        glyph.position.y=marked?.12+(still?0:.065*Math.sin(t*.006)):.03;
        glyph.scale.setScalar(marked?1.38:1);
      }
      if(side<0)return '';
      const row=side?'Azul':'Dorada', x=side?3:-3;
      const distance=Math.hypot(pl.x-x,pl.z-PZ+33.2);
      if(distance>6 || boatOn || nad.on)return 'Ve a pie al final del muelle · '+Math.ceil(distance)+' m';
      const other=1-side, clue=glyphNames[m.lights[other]];
      if(!live)return 'Tu fila es la '+row.toLowerCase();
      const feedback=m.key+':'+m.round+':'+m.lit[side];
      if(feedback!==echoFeedback){
        echoFeedback=feedback;
        if(m.lit[side]>t)tone(660,0,.23,.09,'triangle');
        else if(m.round){tone(740,0,.17,.09,'triangle');tone(990,.13,.25,.09,'triangle')}
      }
      const lit=m.lit[side]>t;
      const here=glyphNames.findIndex((_,k)=>Math.hypot(pl.x-x,pl.z-PZ+31+2.2*k)<1.06);
      task={
        echo:x,
        l:lit?'Encendida · '+Math.ceil((m.lit[side]-t)/1000)+' s':here<0?'Busca tu runa':'Activar '+glyphNames[here],
        f:()=>{
          if(lit||t<m.since)return;
          if(here!==symbol)return toast(here<0?'Pisa un símbolo de la fila '+row.toLowerCase():'Prueba otro símbolo',1.4);
          friends.echo(m.round,false);
        },
        extra:m.hints[other]||t<m.since?null:{l:'Enviar '+clue,f:()=>friends.echo(m.round,true)}
      };
      return row+' · '+(hint?'Tu runa es '+glyphNames[symbol]:'Pide tu pista')+' · Para tu pareja: '+clue;
    }
    function adventure(m,id,t){
      mission=m;task=null;
      if(echoDeck)echoDeck.visible=false;
      if(monster)monster.visible=false;
      if(crystal)crystal.visible=false;
      if(!m||!m.start)return '';
      const me=m.players.find(p=>p.id===id&&!p.out),live=me&&t>=m.start&&t<m.end;
      if(m.kind==='ecos')return echoStep(m,id,t,live);
      if(m.kind==='ruta'){
        const spots={lago:'brujula',hielo:'guante',puerto:'ancla'};
        const remaining=Object.keys(spots).filter(a=>!m.found.includes(a));
        if(!remaining.includes(area))return 'Faltan '+remaining.map(a=>({lago:'Lago',hielo:'Nevada',puerto:'Puerto'})[a]).join(' y ');
        const q=TES.find(o=>o.id===spots[area]);
        if(!q)return '';
        const d=Math.hypot(q.x-pl.x,q.z-pl.z);
        if(!crystal){
          crystal=mk([P(new T.OctahedronGeometry(.5),'#ffcc53',0,0,0,0,0,0,1,1.7,1),
            P(new T.TorusGeometry(.78,.055,6,32),'#7effea',0,0,0)],OUT);
          scene.add(crystal);
        }
        crystal.visible=true;
        crystal.position.set(q.x,ground(q.x,q.z)+1.6+Math.sin(t*.003)*.18,q.z);
        crystal.rotation.y=t*.002;
        if(m.found.length===2 && me?.score===2 && !m.players.some(p=>p.id!==id&&!p.out&&p.score))
          return 'Otro compañero debe recoger la última gema';
        if(live && d<3.2)task={l:'Recoger gema',f:()=>friends.objective('checkpoint')};
        return q.c+' · '+Math.ceil(d)+' m';
      }
      if(m.kind==='bestia'){
        if(area!=='puerto')return 'Viaja al Puerto y acércate al bote';
        monster ||= encounter();
        monster.visible=true;
        const phase=(t-m.start)%2800,hit=phase>=970&&phase<2100&&t-(m.struck||0)>1600;
        const d=Math.hypot(pl.x-PDOCK.x,pl.z-PDOCK.z);
        monster.position.set(PX-7,.5+Math.sin(t*.003)*.33-(12-m.hp)*.073,-25);
        monster.rotation.y=.5+Math.sin(t*.001)*.35;
        monster.children.forEach((arm,i)=>{
          if(!i||!arm.userData.segments)return;
          for(const [j,seg] of arm.userData.segments.entries()){
            seg.rotation.x=.42*Math.sin(t*.004+i-j*.74)-(hit?.13:0);
            seg.rotation.y=.23*Math.cos(t*.002+i+j);
          }
        });
        monster.userData.net.scale.setScalar(.8+m.hp*.025+.04*Math.sin(t*.006));
        monster.userData.net.material.opacity=hit?.8:.32;
        if(rivalHit!==m.hp){
          rivalHit=m.hp;splash(PX-7,-23,16,2);tone(340,0,.16,.09,'triangle',690);
        }
        if(d>15)return 'Acércate al bote del Puerto · '+Math.ceil(d)+' m';
        if(live){
          const wait=m.last===id;
          task={l:wait?'Turno de tu compañero':hit?'¡Tirar de la red!':'Prepara la red',
            f:()=>{if(hit&&!wait)friends.objective('strike')}};
        }
        return m.last===id?'Turno de tu compañero':hit?'¡Tira ahora!':'Espera la ola';
      }
      return '';
    }
    function modelsAt(k){
      switch(k){
        case 'patos':return pat5;
        case 'latas':return lat;
        case 'globos':return glo;
        case 'topos':return top5;
        case 'basquet':return [aroG,balo];
        case 'agua':return [blan,...cer.map(c=>c.a)];
        case 'mazo':return [dis];
        case 'ruleta':return [rulG];
        case 'cerditos':return cer.map(c=>c.m);
        default:return [];
      }
    }
    function standSnapshot(){
      if(area!=='feria')return;
      const k=fer.g?.k||(fer.rul?'ruleta':null);
      if(!Object.hasOwn(boothNames,k))return;
      const values=[fer.g?.pt||0];
      for(const m of modelsAt(k)){
        values.push(m.visible?1:0,...[m.position.x,m.position.y,m.position.z,m.rotation.z,m.rotation.y].map(n=>Math.round(n*100)/100));
      }
      return {k,values};
    }
    const viewed=new Set();
    function observeStands(rows){
      if(area!=='feria')rows=[];
      const used=new Set();
      for(const {k,values} of rows){
        if(used.has(k)||k===fer.g?.k||(k==='ruleta'&&fer.rul))continue;
        const models=modelsAt(k);
        if(values.length!==1+models.length*6)continue;
        used.add(k);
        models.forEach((m,i)=>{
          const j=1+i*6;
          m.visible=!!values[j];
          m.position.set(values[j+1],values[j+2],values[j+3]);
          m.rotation.z=values[j+4];m.rotation.y=values[j+5];
        });
      }
      for(const k of viewed){
        if(used.has(k)||fer.g?.k===k)continue;
        if(k==='latas')lat.forEach(m=>{m.userData.on=0;m.visible=true});
        if(k==='basquet')balo.visible=false;
        if(k==='mazo')dis.position.y=1;
      }
      viewed.clear();for(const k of used)viewed.add(k);
    }
    // El pasajero conserva el lugar y el bote con los que llegó.
    let passage=null,trawl=null;
    const netHud=document.createElement('aside');
    netHud.id='netHud';
    netHud.hidden=true;
    netHud.innerHTML='<b></b><progress max="10" aria-label="Metros recorridos"></progress><span></span>';
    $('hud').append(netHud);
    // Una sola malla de líneas para las cuerdas y los rombos de la red.
    const netModel=new T.Group(),cords=[];
    function knot(u,v){return [(u-.5)*(3-2.6*v),.08-.22*v,-2.6-1.9*v]}
    for(let i=0;i<11;i++)for(let j=0;j<6;j++){
      const a=knot(i/10,j/6),b=knot((i+1)/10,(j+1)/6);
      if(i<10)cords.push(...a,...b,...knot((i+1)/10,j/6),...knot(i/10,(j+1)/6));
    }
    for(const side of [-1,1])cords.push(side*.54,.48,-1,side*1.5,.08,-2.6);
    const lines=new T.BufferGeometry();
    lines.setAttribute('position',new T.Float32BufferAttribute(cords,3));
    netModel.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:0xffe9a9})));
    const cork=new T.Mesh(new T.SphereGeometry(.115,8,6),new T.MeshBasicMaterial({color:0xff742f}));
    for(let i=-2;i<=2;i++){
      const buoy=cork.clone();buoy.position.set(i*.75,.13,-2.6);netModel.add(buoy);
    }
    scene.add(netModel);
    netModel.visible=false;
    function stopNet(id){
      if(id && trawl?.other!==id)return;
      trawl=null;
      netHud.hidden=true;
      netModel.visible=false;
    }
    function netUpdate(m){
      if(m.phase==='stop'){
        if(trawl?.key===m.key){stopNet();toast('Se soltó la red. Pueden volver a lanzarla.')}
        return;
      }
      if(m.phase==='catch'){
        if(trawl?.key!==m.key)return;
        stopNet();
        const choices=m.area==='lago'?['mojarra','perca']:['jurel','sierra'];
        const f=byId(choices[m.seed<.5?0:1]),cm=Math.round(lerp(f.cm[0],f.cm[1],(m.seed*2)%1));
        const a=S.album[f.id];
        S.album[f.id]={...(a && cm<=a.max?a:{}),n:(a?.n||0)+1,max:Math.max(cm,a?.max||0)};
        S.bag.push({id:f.id,cm});
        save();goal();
        splash(bt0.x,bt0.z,12,1);plop(.45);
        toast('¡Pesca en equipo! Cada uno recibe '+f.n+' de '+cm+' cm.',6);
        return;
      }
      if(!boatOn || area!==m.area || (m.role==='hand' && passage?.id!==m.other))return;
      trawl=m;
    }
    function drawNet(){
      if(!trawl)return;
      const left=Math.ceil((trawl.until-friends.now())/1000);
      if(!boatOn || area!==trawl.area || left<=0){
        stopNet();
        if(left<=0)toast('Se acabó el tiempo. Vuelvan a lanzar la red.');
        return;
      }
      const pilot=trawl.role==='pilot', ready=trawl.meters===10, slow=Math.abs(bt0.v)<=1.8;
      const label=ready?(slow?(pilot?'Espera a que recojan':'¡Recoge la red!'):(pilot?'Deja de remar':'Espera a que frene')):
        (pilot?'Rema con la red':'Espera al piloto');
      netHud.hidden=false;
      const title=(pilot?'Piloto':'Red')+' · '+label, stats=trawl.meters+'/10 m · '+left+' s';
      if(netHud.firstChild.textContent!==title)netHud.firstChild.textContent=title;
      if(netHud.lastChild.textContent!==stats)netHud.lastChild.textContent=stats;
      if(netHud.children[1].value!==trawl.meters)netHud.children[1].value=trawl.meters;
      netModel.visible=true;
      netModel.position.set(bt0.x,waterY(bt0.x,bt0.z),bt0.z);
      netModel.rotation.y=bt0.yaw;
    }
    const finishes=['#ff6a4d','#16afa9','#f5b731','#b692db','#348466','#345582'];
    const hulls=[boat.children[0]];
    function paintHull(model,index){
      if(!Number.isInteger(index)||!finishes[index])index=0;
      if(model.userData.finish===index)return;
      hulls[index] ||= hull(finishes[index],'#fff6dc');
      const old=model.children[0],part=hulls[index].clone();
      model.remove(old);
      model.add(part);
      model.children.pop();
      model.children.unshift(part);
      model.userData.finish=index;
    }
    function deckSpot(g,index,x,y,z,yaw){
      const dz=index===1?.68:-1.43;
      g.position.set(x+Math.sin(yaw)*dz,y+.04,z+Math.cos(yaw)*dz);
      g.rotation.set(0,yaw,0);
      const {l1,l2,a1,a2}=g===hero?{l1:lL,l2:lR,a1:aL,a2:aR}:g.userData;
      l1.rotation.x=l2.rotation.x=-1.42;
      a1.rotation.x=a2.rotation.x=-.55;
    }
    function leavePassenger(returning=false){
      if(!passage)return;
      const {back,local}=passage;
      const point=returning?null:exitSpot();
      passage=null;
      boatOn=false;
      boat.visible=true;
      Object.assign(bt0,local);
      Object.assign(pl,point||back,{v:0});
      snap();
      if(!returning)toast(point?'Ya estás en tierra.':'De vuelta al punto de embarque.');
    }
    function followPilot(state,dt){
      if(!passage)return;
      if(!state || area!==passage.area){leavePassenger();return}
      const [x,z,yaw,v,row]=state,k=1-Math.exp(-dt*12);
      bt0.x=lerp(bt0.x,x,k);bt0.z=lerp(bt0.z,z,k);
      bt0.yaw+=adiff(yaw,bt0.yaw)*k;bt0.v=v;bt0.row=row;
      pl.x=bt0.x;pl.z=bt0.z;pl.yaw=bt0.yaw;pl.v=0;
      if(dragT<=0)cy+=adiff(bt0.yaw+Math.PI,cy)*(1-Math.exp(-dt*1.6));
    }
    function wake(x,z,yaw,speed,owner,t){
      if(Math.abs(speed)<1.4 || (owner.wakeAt||0)>t)return;
      owner.wakeAt=t+.19;
      const s=Math.sin(yaw),c=Math.cos(yaw);
      for(const side of [-1,1])ring(x-s*1.65+c*side*.62,z-c*1.65-s*side*.62,.86,1.05);
    }
    let omen=null,eventSlot=-1;
    function eventStep(time){
      const slot=Math.floor(time/88000),n=nextEvent(time);
      if(eventSlot!==slot&&mode==='play'&&!tut){
        eventSlot=slot;
        if([0,1,3,4].includes(n))toast(agenda(time).split(' · ')[0]+' · Mira la agenda en Amigos',4);
      }
      const visible=area==='lago' && (n===1||n===4) && mode!=='title' && !tut;
      if(!visible){if(omen)omen.visible=false;return}
      if(!omen){
        omen=fishMesh(byId('abuelo'));
        omen.scale.setScalar(2.9);
        scene.add(omen);
      }
      omen.visible=true;
      const a=time*.00065;
      omen.position.set(11+Math.cos(a)*4,-.16+Math.max(0,Math.sin(2*a))**10*1.25,PZ-30+Math.sin(a)*4);
      omen.rotation.y=-a;
      omen.rotation.z=.28*Math.cos(2*a);
      if(omen.position.y>.35)wake(omen.position.x,omen.position.z,-a,3,omen.userData,U.time.value);
    }
    const tours=makeIslandGames({T,scene,ground,still,toast,now:()=>friends.now(),
      spots:{lago:[-3.5,PZ+3],hielo:[ENTRY.x+3.6,ENTRY.z-8],puerto:[PARR.x+3.6,PARR.z-2],
        pirata:[3.5,PTZ+63],feria:[-3.5,FZ+94],mar:[-2.4,MZ+3]},
      post:m=>friends.pairSend(m),
      pause:on=>{
        panelOn=on;
        for(const k in keys)keys[k]=0;
        stick.x=stick.y=0;hold=false;
        $('menu').classList.remove('open');
        $('bMenu').setAttribute('aria-expanded','false');
      },
      award:()=>{S.coins+=40;goal();save();toast('¡Equipo ganador! 40 monedas para cada uno.',6)}
    });
    const campaign=makeEchoIsland({T,scene,pl,still,snap,toast,now:()=>friends.now(),
      post:m=>friends.pairSend(m),PZ,IX,PX,FZ,PTZ,MZ,
      award:()=>{S.coins+=200;goal();save()}});
    const crewWorld={
      campaign,
      tours,roomIdentity:app.roomIdentity,photos:()=>FOTOS,
      myGarden,syncGardens,updateVisit,myHome,gesture,poseFriend,clearFriend,lookState,stopNet,netUpdate,
      canGesture,
      dance(partner,at,x,z){
        if(!sharedNow || !gesture('baile'))return false;
        if(Math.hypot(x-pl.x,z-pl.z)>.1)pl.yaw=Math.atan2(x-pl.x,z-pl.z);
        Object.assign(socialPose,{partner,at,duration:7.2});
        return true;
      },
      endDance(id){if(socialPose?.partner && (!id || socialPose.partner===id))socialPose=null},
      feed:()=>scenery.feed(),
      fireworks:time=>{if(area==='feria')fer.sharedFire=time+6500},
      paint(index){
        if(Number.isInteger(index)&&finishes[index]){
          S.paint=index;paintHull(boat,index);save();
        }
        return Number.isInteger(S.paint)&&finishes[S.paint]?S.paint:0;
      },
      vessel(){
        if(!boatOn||passage||G||!['lago','puerto'].includes(area))return null;
        return [bt0.x,bt0.z,bt0.yaw,bt0.v,bt0.row%TAU,this.paint()].map(n=>Math.round(n*100)/100);
      },
      pilot:()=>passage?.id||'',
      canJoin:a=>a===area&&!boatOn&&!tut&&!nad.on&&!sailing&&!seat,
      embark(pass,state){
        if(!this.canJoin(pass.area)||!state||!free())return false;
        passage={...pass,back:{x:pl.x,z:pl.z,yaw:pl.yaw},local:{...bt0}};
        boatOn=true;boat.visible=false;
        followPilot(state,2);
        snap();toast('Lanza la red y pide al piloto que reme 10 m. Recógela al frenar.',5);
        return true;
      },
      followPilot,disembark:leavePassenger,
      vesselPose(model,state,dt){
        const [x,z,yaw,speed,row,paint]=state,k=1-Math.exp(-dt*12);
        paintHull(model,paint);
        if(Math.hypot(x-model.position.x,z-model.position.z)>9){
          model.position.set(x,0,z);model.rotation.y=yaw;
        }
        model.position.x=lerp(model.position.x,x,k);
        model.position.z=lerp(model.position.z,z,k);
        model.position.y=waterY(model.position.x,model.position.z)-.02;
        model.rotation.y+=adiff(yaw,model.rotation.y)*k;
        model.rotation.x=-speed*.008;
        for(const i of [1,2]){
          const sign=i===1?-1:1;
          model.children[i].rotation.set(0,Math.cos(row*2)*.5*sign,sign*(-.22+Math.sin(row*2)*.17));
        }
        wake(x,z,yaw,speed,model.userData,U.time.value);
      },
      passengerPose(g,pass,target){
        if(!target)return;
        deckSpot(g,pass.seat,target.position.x,target.position.y,target.position.z,target.rotation.y);
      },
      localBoat:()=>boat,
      inventory(){
        return [...S.bag.filter(q=>!q.star).map(q=>['fish',q.id,q.cm]),...Object.keys(BAITS).filter(k=>S.bait[k]>0).map(k=>['bait',k,1])];
      },
      catalog:()=>[...FISH.map(f=>['fish',f.id,1]),...Object.keys(BAITS).map(k=>['bait',k,1])],
      valid(t,any=false){
        if(!t)return false;
        if(t[0]==='bait')return Object.hasOwn(BAITS,t[1])&&t[2]===1;
        const f=byId(t[1]);
        return !!f && (any || t[2]>=f.cm[0]&&t[2]<=f.cm[1]);
      },
      owned(t,any=false){
        return this.inventory().find(v=>t[0]===v[0]&&t[1]===v[1]&&(any||v[2]===t[2]));
      },
      describe(t,any=false){
        return t[0]==='fish'?byId(t[1]).n+(any?'':' · '+t[2]+' cm'):BAITS[t[1]].n;
      },
      transfer(out,incoming){
        if((out&&!this.owned(out))||(incoming&&!this.valid(incoming)))return false;
        if(out?.[0]==='fish')S.bag.splice(S.bag.findIndex(v=>!v.star&&v.id===out[1]&&v.cm===out[2]),1);
        else if(out)S.bait[out[1]]--;
        if(incoming?.[0]==='fish')S.bag.push({id:incoming[1],cm:incoming[2]});
        else if(incoming)S.bait[incoming[1]]=(S.bait[incoming[1]]||0)+1;
        goal();save();return true;
      },
      agenda,boothNames,stand:standSnapshot,observe:observeStands,
      adventure,prize(k){
        const n=k==='ruta'?180:120;
        S.coins+=n;goal();save();
        toast('¡Misión completada! +'+n+' monedas para cada participante.',6);
      }
    };
    paintHull(boat,crewWorld.paint());
    const friends = makeFriends({
      world:crewWorld,
      T,scene,cam,boat,person,characters:CHARS,clothes:ROPA,toast,
      seatPeer,takeSeat:r=>monta(r.k,r),handsUp:()=>!!fer.ride?.up,
      myLot,syncLots,canArena,enterArena,leaveArena,arenaInput,remotePose,
      updateArena:m=>{if(arenaSession?.m.key===m.key)arenaSession.m=m},
      loc:()=>hero.position,
      fishing(){
        if(mode==='show' && caught)return ['show',0,0,0,caught.scale.x,caught.userData.species];
        if(!F)return null;
        const q=n=>Math.round(n*100)/100;
        const {x,y,z}=bob.position;
        return [F.st,q(x),q(y),q(z),q(aR.rotation.x),'rod'];
      },
      toolsForPeer(){
        const pole=rodM[0].g.clone(), tip=pole.getObjectByName('peerTip');
        pole.position.set(0,-.42,.03);
        pole.rotation.x=1.05;
        const float=bob.clone(), string=line.clone();
        string.geometry=line.geometry.clone();
        string.name='roomLine';
        return {pole,tip,float,string,sword:espE.clone()};
      },
      trophy:id=>{const f=byId(id);return f?fishMesh(f):null},
      myHome,visitHome,visiting,exitVisit,hasHome:()=>!!S.home,
      radioBeep:()=>tone(920,0,.14,.08,'sine',560),
      rendezvous(id,destination){
        if(sailing || !free() || panelOn)return;
        $('menu').classList.remove('open');
        $('bMenu').setAttribute('aria-expanded','false');
        mapa();
        if(id){
          following='';
          followFriend(id);
        }else sail(ISLAS.find(i=>i.a===destination).k);
      },
      setClock:clock=>{sharedNow=clock},
      canRace:()=>area==='lago' && !boatOn && !nad.on && !tut && free() && !drill && !sailing,
      race:info=>startG('regata',info),
      stopRace:key=>{if(G?.race?.key===key && !busy) endG(true)},
      canOpen:()=>free() && !drill && !panelOn && !fer.g && !fer.ride && !pir.du,
      pause(on) {
        if (on) {
          for(const key in keys) keys[key]=0;
          stick.x=stick.y=0;
          hold=false;
        }
        panelOn=on;
      },
      snapshot() {
        const q = n => Math.round(n*100)/100;
        const action = mode==='title' || viaje ? 5 : seat ? 6 : nad.on ? 4 : boatOn ? 2 : F ? 3 : pl.v>.25 ? 1 : 0;
        const {x,y,z}=hero.position;
        return [area,q(x),q(y),q(z),q(adiff(hero.rotation.y,0)),action,'',S.who||'nico',
          S.fit.coat,S.fit.pant,S.fit.hat,S.fit.scarf];
      },
    });
    /* Bucle */
    function size() {
      mirrorArea = '';
      const ratio=pixelRatio();
      if(canvas.width!==Math.floor(innerWidth*ratio) || canvas.height!==Math.floor(innerHeight*ratio) ||
        rend.getPixelRatio()!==ratio)rend.setDrawingBufferSize(innerWidth,innerHeight,ratio);
      cam.aspect = innerWidth / innerHeight;
      cam.fov = innerWidth < innerHeight ? 64 : 52;
      cam.updateProjectionMatrix();
    }
    addEventListener('resize', size);
    // Cambiar de monitor puede variar la densidad sin cambiar el tamaño de la ventana.
    function watchDensity(){
      const density=matchMedia('(resolution: '+devicePixelRatio+'dppx)');
      density.addEventListener('change',()=>{size();watchDensity()},{once:true});
    }
    watchDensity();
    size();
    function tick(dt) {
      friends.follow(dt);
      U.time.value += dt;
      tours.landmark(area,U.time.value);
      campaign.update(area,U.time.value,cy);
      if (!panelOn) {
        if (mode !== 'title') skyStep(mode === 'show' || mode === 'foto' || mode === 'edit' ? 0 : dt);
        else skyStep(0);
        move(dt);
        fishStep(dt);
        pose(dt);
      } else {
        skyStep(0);
        if (ward) {
          pl.v = 0;
          pose(dt);
        }
      }
      if(passage){
        deckSpot(hero,passage.seat,bt0.x,boat.position.y,bt0.z,bt0.yaw);
        rod.visible=false;
      }
      ambient(dt);
      drawNet();
      camera(dt);
      U.feet.value.set(pl.x,pl.z);
      scenery.step({sharedTime:sharedNow?.()/1000,area,pl,time:U.time.value,dt,night:skyU.night.value,rain:U.rain.value,
        quality:lvl,house:casaG,mode,hero,boat:boatOn,swimming:nad.on||!!seat,rarity:reaction.rarity,tide,storm:brv.tor});
      if(sharedNow)eventStep(sharedNow());
      else if(omen)omen.visible=false;
      friends.step(dt,area,mode);
      guideStep();
      if (mode !== 'title' && mode !== 'foto' && mode !== 'edit') hud(dt);
      music(dt);
    }
    function draw() {
      if(tours.draw(rend))return;
      sky.position.copy(cam.position);
      cam.updateMatrixWorld();
      rend.render(scene, cam);
    }
    // alta, media, baja, mínima: resolución, reflejo, sombra, hierba
    const QL = [
        [1, 768, 2048, 1],
        [0.82, 512, 1536, 0.65],
        [0.66, 320, 1024, 0.4],
        [0.52, 224, 0, 0.22],
      ],
      QN = ['Alta', 'Media', 'Baja', 'Mínima'];
    thin.forEach((m) => (m.userData.n = m.count));
    let last = 0,
      ema = 16,
      chk = -3,
      stable = 0,
      retry = 0,
      sampleTime = 0,
      samples = 0,
      lvl = 0,
      ms = 0;
    const renderStats = () =>
      (ms ? Math.round(1000 / ms) + ' FPS · ' + ms.toFixed(1) + ' ms' : 'Midiendo FPS') +
      ' · ' + canvas.width + ' × ' + canvas.height + ' px';
    // Los ajustes avanzados pertenecen a esta pantalla, nunca a la partida.
    const displayKey='lago-bruma-display-1', display={};
    const effects={water:'Agua y reflejos',shadows:'Sombras',foliage:'Vegetación'};
    try {
      const saved=JSON.parse(localStorage.getItem(displayKey));
      for(const k of Object.keys(effects))if([0,1,2,3].includes(saved?.[k]))display[k]=saved[k];
    } catch {}
    let waterLevel=0, foliageLevel=0;
    function graphicsPanel(){
      return `<fieldset id="graphicsPanel"><legend>Detalle en este dispositivo</legend>
        <small>Elige «Según calidad» para seguir el ajuste general. Para ganar fluidez, prueba primero a bajar las sombras.</small>
        ${Object.entries(effects).map(([k,label])=>`<label>${label}<select data-effect="${k}">
          <option value="">Según calidad</option>${QN.map((name,i)=>`<option value="${i}" ${display[k]===i?'selected':''}>${k==='shadows' && i===3?'Sin sombras':name}</option>`).join('')}
        </select></label>`).join('')}
        <button type="button" data-default-effects>Usar calidad general</button>
        <small role="status"></small></fieldset>`;
    }
    function applyEffects(){
      quality(lvl);
      const message=$('graphicsPanel').querySelector('[role=status]');
      try{
        localStorage.setItem(displayKey,JSON.stringify(display));
        message.textContent='Guardado en este dispositivo.';
      }catch{message.textContent='Aplicado solo durante esta sesión.'}
    }
    $('sheet').addEventListener('change',e=>{
      const k=e.target.dataset.effect;
      if(!Object.hasOwn(effects,k))return;
      if(e.target.value==='')delete display[k];
      else display[k]=Number(e.target.value);
      applyEffects();
    });
    $('sheet').addEventListener('click',e=>{
      if(!e.target.closest('[data-default-effects]'))return;
      for(const select of $('graphicsPanel').querySelectorAll('select')){
        select.value='';
        delete display[select.dataset.effect];
      }
      applyEffects();
    });
    function quality(l) {
      lvl = l;
      uDet.value = l < 3 ? 1 : 0;
      waterLevel=display.water??l;
      foliageLevel=display.foliage??l;
      watU.detail.value=waterLevel<3?1:0;
      const q=QL[l][0], rf=QL[waterLevel][1], sh=QL[display.shadows??l][2], g=QL[foliageLevel][3];
      // En automático reducir reflejos, sombras y hierba antes de perder nitidez.
      renderScale = S.q === 'auto' ? [1,1,.86,.72][l] : q;
      refl.setSize(rf, rf);
      sun.castShadow = sh > 0;
      if (!sh || sun.shadow.mapSize.x !== sh) {
        if(sh)sun.shadow.mapSize.set(sh, sh);
        if (sun.shadow.map) {
          sun.shadow.map.dispose();
          sun.shadow.map = null;
        }
      }
      thin.forEach((m) => (m.count = Math.ceil(m.userData.n * g)));
      size();
    }
    const setQ = (q) => {
      S.q = q;
      ema = 16;
      chk = -2;
      retry = stable = 0;
      quality(q === 'auto' ? (phone ? 1 : 0) : q);
    };
    setQ(S.q ?? 'auto');
    function monitorPerformance(raw) {
      if (raw <= 0 || raw > 1500 || document.hidden) {
        stable = sampleTime = samples = 0;
        return;
      }
      sampleTime += raw;
      samples++;
      if (sampleTime >= 1000) {
        ms = sampleTime / samples;
        sampleTime = samples = 0;
        const status = panelOn && $('renderStats');
        if (status) status.textContent = renderStats();
      }
      if (S.q !== 'auto' || panelOn) return;
      // Descenso ágil y recuperación gradual. No ascender al medir un menú o una pausa.
      const dt = raw / 1000;
      ema += (Math.min(raw, 120) - ema) * (1 - Math.exp(-dt));
      retry = Math.max(0, retry - dt);
      stable = ema <= 18 && mode === 'play' && !busy ? stable + dt : 0;
      if ((chk += dt) < 3) return;
      chk = 0;
      if (ema > 22 && lvl < 3) {
        quality(lvl + 1);
        retry = 40;
      } else if (lvl > 0 && stable >= 15 && !retry) {
        quality(lvl - 1);
      } else return;
      ema = 16;
      stable = 0;
      chk = -1;
    }
    function frame(n) {
      requestAnimationFrame(frame);
      const raw = n - last;
      last = n;
      const dt = clamp(raw / 1000, 0, 0.05);
      tick(dt);
      if(area!=='ecos' && !tours.active())updateMirror(n);
      draw();
      if (shoot) {
        shoot = 0;
        try {
          photoDone(rend.domElement.toDataURL('image/jpeg', 0.9));
        } catch (e) {
          toast('No se pudo tomar la foto');
        }
      }
      monitorPerformance(raw);
    }
    migrateHome();
    if (
      S.lot &&
      S.lot.a === 'lago' &&
      (Math.hypot(S.lot.x - JAC.x, S.lot.z - JAC.z) < 8.5 || rioQ(S.lot.x, S.lot.z) < 4.6 || cueQ(S.lot.x, S.lot.z) < 4)
    ) {
      S.lot.x = PRA.x - 3;
      S.lot.z = PRA.z + 2;
    }
    skyStep(8);
    treasures();
    showCasa();
    garShow();
    setEvent(eventOf());
    if (S.pet && PETS[S.pet]) setPet(S.pet);
    fillOrd();
    goal();
    $('go').disabled = false;
    $('go').textContent = Object.keys(S.album).length || S.step ? 'Continuar' : 'Jugar';
    if (phone) $('keys').textContent = 'Mueve la palanca para caminar y arrastra para mirar';
    $('go').onclick = () => {
      started = true;
      gameStore.current();
      audio();
      if (ac && ac.state === 'suspended') ac.resume();
      $('title').hidden = true;
      $('hud').hidden = false;
      if (S.step > 0 && !S.tut) S.tut = 9;
      if (!S.tut && !Object.keys(S.album).length) {
        S.nov = 11;
        canvas.focus();
        if (pet) setPet(S.pet);
        startViaje();
        return;
      }
      mode = 'play';
      const rt = S.tut > 0 && S.tut < 9 ? S.tut : 0;
      if (rt) {
        pl.x = 0;
        pl.z = PZ - 20;
        pl.yaw = 0;
        cy = Math.PI;
        snap();
        canvas.focus();
        if (pet) setPet(S.pet);
        if (!S.who) S.who = 'nico';
        dress();
        startTut(rt === 7 ? 7 : S.bag.length ? 6 : rt > 5 ? 6 : Math.min(rt, 3));
        if (rt === 6) tut.sold = S.bag.length ? 0 : 1;
        return;
      }
      if (S.step > 0) {
        pl.x = 0;
        pl.z = PZ + 7;
        pl.yaw = Math.PI;
        cy = 0;
      }
      snap();
      canvas.focus();
      toast(S.step ? 'De vuelta en el puerto' : 'El puerto está al final del sendero', 3.5);
      if (pet) setPet(S.pet);
      if (S.step && (S.nov | 0) < 11)
        setTimeout(() => {
          if (mode === 'play' && !panelOn)
            say(
              'Novedades',
              '¡Llegó la feria! Búscala en el Mapa: montaña rusa, rueda, carros chocones, carrera de cerditos y muchos juegos con premios.',
              10,
            );
        }, 1800);
      S.nov = 11;
      if (!S.who) {
        if (S.step) S.who = 'nico';
        else {
          $('toast').classList.remove('on');
          ropa(false);
        }
      }
    };
    app.updates({
      save,
      pause(on){
        panelOn=on;
        if(on){
          for(const key in keys)keys[key]=0;
          stick.x=stick.y=0;hold=false;
        }
      },
      point(){
        const room=friends.updateRoom();
        if(room===null||panelOn||busy||sailing||visiting()||tut||trawl||socialPose||
          !canGesture()||tours.active()||$('menu').classList.contains('open'))return null;
        return {room,k:area==='casa'?3:hereK(),x:pl.x,z:pl.z,yaw:pl.yaw,cy};
      },
      resume(point){
        if(started||$('go').disabled||!$('title').isConnected)return;
        $('go').click();
        if(!started||mode!=='play'||tut)return;
        const restore=()=>{
          if([point.x,point.z,point.cy,point.yaw].every(Number.isFinite)&&
            Math.hypot(point.x-pl.x,point.z-pl.z)<680 && canStand(point.x,point.z)&&!blocked(point.x,point.z)){
            Object.assign(pl,{x:point.x,z:point.z,yaw:point.yaw,v:0});
            cy=point.cy;snap();
          }
          toast('Juego actualizado · Partida guardada',4);
        };
        if(point.k===0)restore();
        else if(ISLA(point.k)||point.k===3&&S.home)travel(point.k,restore);
        friends.rejoin(point.room);
      }
    });
    setInterval(save, 8000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
    });
    addEventListener('pagehide', save);
    window.claude?.hot?.snapshot(() => S);
    requestAnimationFrame((n) => {
      last = n;
      frame(n);
    });
    window.lago = {
      friends: friends.count,
      passenger:()=>passage?.seat, weather:()=>wx, visiting, neighborHouses, vago, caba, cabs,
      hero,
      cam3: cam,
      lat,
      glo,
      pat5,
      top5,
      aroG,
      blan,
      cho,
      cer,
      fer,
      FPU,
      FZ,
      ferJuega: (k) => juega5(k),
      pir,
      BLA,
      pirH,
      pisoP,
      PTZ,
      PIX,
      TIRO,
      islaH,
      pisa,
      DEST,
      tomaT,
      fondear,
      cajas,
      perce,
      rel,
      marG,
      isG,
      stick,
      keys,
      brv,
      win: () => win(),
      tentas,
      marY,
      cubierta,
      MZ,
      MD,
      brava,
      nad,
      REC,
      borde,
      alAgua,
      alMuelle,
      salirAgua,
      nadable,
      marStep,
      hold: (v) => (hold = v),
      portBase,
      sumK: () => sumK,
      tide: () => tide,
      pat,
      RAMP,
      COPOS,
      saltar,
      limpio,
      rampY,
      copT: () => copT,
      rioQ,
      cueQ,
      cuP,
      RIO,
      LGN,
      BRI,
      CAMP,
      ROC,
      corriente,
      cueK: () => cueK,
      zones,
      exitSpot,
      boat: (v) => (boatOn = v),
      puente,
      fotos,
      FOTOS: () => FOTOS,
      uDet,
      rend,
      enFoto,
      photoOff,
      viaje: () => viaje,
      tut: () => tut,
      CAPI,
      capB,
      cam9: cam,
      SEM,
      JAC,
      JF,
      garBad,
      garAt,
      garSow,
      garM: () => garM,
      semShop,
      ctx: () => [A && A.l, B && B.l],
      semPick,
      shop,
      PRA,
      path2,
      mapa,
      sail,
      PETS,
      setPet,
      petNow: () => pet,
      lotDoor,
      startObra,
      obraNow: () => obra,
      placeCasa,
      lotBad,
      decorar,
      ed: () => ed,
      muBad,
      cam3: cam,
      setEvent,
      eventOf,
      EVP,
      DECO,
      QUEST,
      photoOn,
      HZ,
      buildHome,
      mode2: () => mode,
      GENTE,
      TES,
      CHARS,
      COURSE,
      startG,
      G: () => G,
      gGoal,
      blocked,
      canStand,
      ground,
      height,
      onDeck,
      crabs,
      PX,
      SHIPS,
      digs,
      ship,
      wants,
      daily,
      dcm,
      tideAt,
      LBUS,
      TILA,
      CAP,
      PDOCK,
      FAV,
      HOOKS,
      equipo,
      ropa,
      ROPA,
      area: () => area,
      travel,
      IX,
      iceD,
      ENTRY,
      CABIN,
      SHIP,
      FOX,
      holes,
      pick,
      cy: () => cy,
      FISH,
      RODS,
      reelPhys,
      reelEnd,
      movOf,
      quality,
      lvl: () => lvl,
      chests,
      path: pathPts,
      S: () => S,
      pl,
      bt0,
      tick,
      F: () => F,
      mode: () => mode,
      wx: (w) => {
        wx = w;
        wxT = 999;
        skyStep(20);
      },
      cam: (a, b, c) => {
        cy = a;
        cp = b;
        cd = c || cd;
        dragT = 99;
      },
      PZ,
      snap,
      info: () => rend.info.render,
      board,
    };
  }
  const fail = (t) => {
    $('go').textContent = t;
  };
  const start = (d) => {
    load(d);
    if (!T) return fail('No se pudo cargar el motor 3D');
    setTimeout(() => {
      try {
        boot();
      } catch (e) {
        console.error(e);
        fail('Tu navegador no pudo iniciar el 3D');
      }
    }, 60);
  };
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
}
