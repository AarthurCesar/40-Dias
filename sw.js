// Service worker: deixa o app funcionar offline depois da primeira visita
const CACHE = "uvcp-v4";
const ARQUIVOS = [
  "./",
  "./index.html",
  "./app.js",
  "./days.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  // Só leituras (GET) podem ir para o cache; gravações e as conversas com o
  // banco (Firebase) vão sempre direto para a rede
  if (e.request.method !== "GET" || e.request.url.includes("firebaseio.com")) return;
  e.respondWith(
    fetch(e.request)
      .then((resposta) => {
        const copia = resposta.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia)).catch(() => {});
        return resposta;
      })
      .catch(() => caches.match(e.request))
  );
});
