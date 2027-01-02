// No almacenar enlaces privados de sala, datos de voz ni respuestas de otros sitios.
const cacheName='lago-bruma-app-20';
const files=['./','./privacidad.html','./app.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png',
  './style.css?v=invitar20','./crest.svg','./vendor/three.min.js','./persistence.js?v=app9',
  './cloud.js?v=ecos19','./app.js?v=acceso14','./scenery.js?v=equipo5','./voice.js?v=app9','./micro.js?v=app9','./crew.js?v=rueda17',
  './islands.js?v=ecos19','./online.js?v=invitar20','./friends.js?v=invitar20','./pack.js?v=mochila7','./wheel.js?v=rueda17','./echo.js?v=ecos19','./game.js?v=ecos19'];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lago-bruma-app-')&&k!==cacheName)
    .map(k=>caches.delete(k)))));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate' && (url.pathname===new URL(self.registration.scope).pathname ||
    url.pathname===new URL('index.html',self.registration.scope).pathname)){
    event.respondWith(fetch(req).catch(()=>caches.open(cacheName).then(c=>c.match('./'))));
  }else if(urls.has(req.url)){
    event.respondWith(caches.open(cacheName).then(async c=>(await c.match(req))||fetch(req)));
  }
});
