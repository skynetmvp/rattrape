// Réseau d'abord, dernière version connue sinon. Les données ne passent jamais par ici.
const C="rattrape-3",FILES=["./","supabase.js","app.js","manifest.webmanifest","icon-180.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:"no-cache"}))))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("rattrape-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url),lib=u.hostname==="cdn.jsdelivr.net";
  if(e.request.method!=="GET"||(u.origin!==location.origin&&!lib))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
    if(lib&&old)return old;
    const net=fetch(lib?e.request:new Request(e.request.url,{cache:"no-cache"})).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    return old?Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(ok,2500,old))]):net;
  })());
});
