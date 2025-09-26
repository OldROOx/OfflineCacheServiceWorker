const CACHE_NAME = "galeria-cache-v3";
const STATIC_ASSETS = [
    "/",
    "/index.html",
    "/styles.css",
    "/app.js",
    "/assets/foto1.png",
    "/assets/foto2.png",
    "/assets/foto3.png"
];

// Instalación
self.addEventListener("install", event => {
    console.log("📥 [SW] Instalando...");
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log("📦 [SW] Archivos cacheados:", STATIC_ASSETS);
            return cache.addAll(STATIC_ASSETS);
        })
    );
});

// Activación
self.addEventListener("activate", event => {
    console.log("♻️ [SW] Activando nuevo SW...");
    event.waitUntil(
        caches.keys().then(keys => {
            console.log("🔍 [SW] Cachés actuales:", keys);
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => {
                    console.log("🗑 [SW] Eliminando caché antigua:", key);
                    return caches.delete(key);
                })
            );
        })
    );
});

// Estrategia: cache-first para estáticos, network-first para imágenes
self.addEventListener("fetch", event => {
    console.log(`🌐 [SW] Petición interceptada: ${event.request.url}`);

    if (event.request.destination === "image") {
        console.log("🖼️ [SW] Estrategia: Network First para imágenes");
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    console.log("✅ [SW] Imagen obtenida de la red:", event.request.url);
                    const resClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, resClone);
                        console.log("💾 [SW] Imagen guardada en caché:", event.request.url);
                    });
                    return response;
                })
                .catch(() => {
                    console.warn("⚠️ [SW] Imagen no disponible en red, usando caché:", event.request.url);
                    return caches.match(event.request);
                })
        );
    } else {
        console.log("📑 [SW] Estrategia: Cache First para recurso:", event.request.url);
        event.respondWith(
            caches.match(event.request).then(response => {
                if (response) {
                    console.log("📂 [SW] Recurso servido desde caché:", event.request.url);
                    return response;
                }
                console.log("🌍 [SW] Recurso obtenido de la red:", event.request.url);
                return fetch(event.request);
            })
        );
    }
});
