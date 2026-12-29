const prefix = 'qingji:'+self.registration.scope+':'
const cacheName = prefix+'v1'
const files=['./','./index.html','./style.css','./main.js','./icons.js','./data.js','./manifest.webmanifest','./icon.svg','./sky.svg','./icon-180.png','./icon-192.png','./icon-512.png']

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==cacheName)
    await Promise.all(old.map(name=>caches.delete(name)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    const cached=await cache.match(request,{ignoreSearch:true})
    return cached||fetch(request)
  })())
})
