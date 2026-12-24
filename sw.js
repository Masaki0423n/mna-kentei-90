'use strict';
const prefix='ox90-static-';
const cacheName=prefix+'3187c295694ab5';
const scope=new URL('./',self.location.href);
const assets=['index.html','manifest.webmanifest','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png'];
const urls=assets.map(name=>new URL(name,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==cacheName);
  await Promise.all(old.map(name=>caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  url.search='';url.hash='';
  if(url.href===scope.href)url.pathname+='index.html';
  if(!urls.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(url.href);
    if(cached)return cached;
    const res=await fetch(event.request);
    if(res.ok)await cache.put(url.href,res.clone());
    return res;
  })());
});
