// 通信できるときは最新版、圏外や低速なら保存済みの版を返す。地図画像は保存しない。
const NAME='soramichi-v1',FILES=['./','manifest.webmanifest','apple-touch-icon.png','icon-192.png','vendor/leaflet.js','vendor/leaflet.css'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('soramichi-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?'./':r;
  const net=fetch(r.url,{cache:'no-cache'}).then(async s=>{if(s.ok)await(await caches.open(NAME)).put(key,s.clone());return s});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key,{cacheName:NAME});if(!old)return net;
    return Promise.race([net.then(s=>s.ok?s:old,()=>old),new Promise(ok=>setTimeout(ok,2500,old))]);
  })());
});
