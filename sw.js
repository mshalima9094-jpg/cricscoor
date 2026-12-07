var C="sb2",F=["./","index.html","app.js","manifest.json"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}))});
self.addEventListener("fetch",function(e){if(e.request.url.indexOf(location.origin)==0)e.respondWith(fetch(e.request).catch(function(){return caches.match(e.request)}))});
