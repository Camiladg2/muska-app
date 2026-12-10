const V = "muska-cache-v1";   // sube el número cuando cambies fotos o modelos
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
    caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n))))
        .then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
    const r = e.request;
    if (r.method !== "GET") return;
    const u = new URL(r.url);
    if (u.origin !== location.origin) return;
    if (!/\.(webp|png|jpg|jpeg|glb|usdz|js|css)$/i.test(u.pathname)) return;
    if (/sw-cache\.js$/.test(u.pathname)) return;
    e.respondWith(
        caches.open(V).then(async c => {
            const hit = await c.match(r);
            const red = fetch(r).then(resp => { if (resp.ok) c.put(r, resp.clone()); return resp; }).catch(() => hit);
            return hit || red;   // sirve lo guardado y actualiza en segundo plano
        })
    );
});