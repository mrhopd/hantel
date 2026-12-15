const C='hantel-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.location.origin))return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const net=fetch(req).then(r=>{if(r.ok)cache.put(req,r.clone());return r});
    net.catch(()=>{});
    try{
      return await Promise.race([net,new Promise((_,j)=>setTimeout(j,3000))]);
    }catch(err){
      return (await cache.match(req))||(await cache.match('./index.html'))||net;
    }
  })());
});
