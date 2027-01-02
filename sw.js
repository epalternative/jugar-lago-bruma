// No almacenar enlaces privados de sala, datos de voz ni respuestas de otros sitios.
const cacheName='lago-bruma-app-56';
const files=['./','./privacidad.html','./app.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png',
  './style.css?v=hogar52','./crest.svg','./vendor/three.min.js','./village.js?v=barrio38','./worlds.js?v=barrio38','./persistence.js?v=mundos37',
  './cloud.js?v=mundos37','./app.js?v=mundos37','./scenery.js?v=glaciar41','./voice.js?v=mareas23','./micro.js?v=app9','./crew.js?v=rueda17',
  './islands.js?v=bruma34','./online.js?v=invitar20','./journal.js?v=mundos37','./preferences.js?v=mareas23','./lanterns.js?v=mareas23','./bonds.js?v=aurora54','./friends.js?v=aurora54','./pack.js?v=mochila7','./wheel.js?v=pesca36','./echo.js?v=luz47','./species.js?v=aurora54','./living.js?v=hogar27','./world.js?v=armario51','./guide-cabin.js?v=armario51','./lake-sites.js?v=pesca36','./lake-work.js?v=aurora54','./lake-journey.js?v=rutas39','./lake-mine.js?v=bruma34','./routes.js?v=rutas39','./plaza.js?v=villa43','./alpine.js?v=cumbre48','./senda.js?v=cumbre48','./nevada.js?v=aurora54','./aurora.js?v=armario51','./winter.js?v=aurora54','./pueblo.js?v=aurora54','./polar.js?v=lucero50','./wardrobe.js?v=armario51','./chalet.js?v=aurora54','./festival.js?v=aurora54','./game.js?v=aurora54'];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
const build=cacheName.split('-').pop();
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
    const page=await (await cache.match('./')).text();
    if(!page.includes('data-build="'+build+'"'))throw Error('Versión incompleta');
    await self.skipWaiting();
  })());
});
self.addEventListener('message',e=>{
  if(e.data==='lago-build')e.source?.postMessage({type:'lago-build',build});
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('lago-bruma-app-')&&k!==cacheName).map(k=>caches.delete(k)));
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate' && (url.pathname===new URL(self.registration.scope).pathname ||
    url.pathname===new URL('index.html',self.registration.scope).pathname)){
    const cached=async()=> (await (await caches.open(cacheName)).match('./'))||fetch(req);
    event.respondWith(url.searchParams.get('actualizar')===build?cached():fetch(req,{cache:'no-store'}).catch(cached));
  }else if(urls.has(req.url)){
    event.respondWith(caches.open(cacheName).then(async c=>(await c.match(req))||fetch(req)));
  }
});
