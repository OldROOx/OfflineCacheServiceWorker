// Registrar el Service Worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js")
            .then(reg => console.log("✅ SW registrado en:", reg.scope))
            .catch(err => console.error("⚠️ Error al registrar SW:", err));
    });
}
