'use strict';
const prefix='sghir-preview-shell-',cacheName=prefix+'1';
const files=['./index.html','./tv.js','./matches.js','./ui-refresh.js','./tv.css','./refresh.css','./web.js','./web.css','./hero.png','./aurora.png','./art.webp','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
const scope=self.registration.scope, urls=new Set(files.map(f=>new URL(f,scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 if(req.mode==='navigate'&&(req.url===scope||req.url===new URL('index.html',scope).href)){
  e.respondWith(fetch(req).catch(()=>caches.open(cacheName).then(c=>c.match('./index.html'))));return;
 }
 if(urls.has(req.url))e.respondWith(caches.open(cacheName).then(c=>c.match(req)).then(hit=>hit||fetch(req)));
});
