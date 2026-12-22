// Replaced with the current build's files by scripts/build-pwa.mjs.
const CACHE_NAME = "todofuken-pwa-5dc734cf261e9bce";
const APP_ENTRY = "./docs/index.html";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./docs/index.html",
  "./docs/assets/handwriting-guide-BrHsozLV.woff2",
  "./docs/assets/images/modes/mode_atlas.webp",
  "./docs/assets/images/modes/mode_gallery.webp",
  "./docs/assets/images/modes/mode_journey.webp",
  "./docs/assets/images/modes/mode_production.webp",
  "./docs/assets/images/modes/mode_puzzle.webp",
  "./docs/assets/images/modes/mode_test.webp",
  "./docs/assets/images/modes/sub_agriculture.webp",
  "./docs/assets/images/modes/sub_capital.webp",
  "./docs/assets/images/modes/sub_landmarks.webp",
  "./docs/assets/images/modes/sub_layers.webp",
  "./docs/assets/images/modes/sub_mission.webp",
  "./docs/assets/images/modes/sub_records.webp",
  "./docs/assets/images/modes/sub_song.webp",
  "./docs/assets/images/modes/sub_terrain.webp",
  "./docs/assets/images/modes/sub_themes.webp",
  "./docs/assets/index-BIMpjIoI.js",
  "./docs/assets/index-CrjGOara.css",
  "./docs/atlas-art/treasure-gunma-detail-f643501b0719.webp",
  "./docs/atlas-art/treasure-hokkaido-detail-effee1d54c0b.webp",
  "./docs/icons/apple-touch-icon.png",
  "./docs/icons/favicon-16.png",
  "./docs/icons/favicon-32.png",
  "./docs/icons/icon-192.png",
  "./docs/icons/icon-512.png",
  "./docs/icons/maskable-192.png",
  "./docs/icons/maskable-512.png",
  "./docs/manifest.webmanifest",
  "./docs/play-guide.mp4"
];
const CACHE_PREFIX = "todofuken-pwa-";
const getScopeUrl = (asset) => new URL(asset, self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Installation must finish caching JS/CSS before this worker can take over.
    await cache.addAll(PRECACHE_ASSETS.map(asset => new Request(getScopeUrl(asset), { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigation = request.mode === "navigate";
    if (!isNavigation) {
      const cached = await cache.match(request);
      // Safari requests byte ranges even for a small offline video.
      const range = request.headers.get("Range")?.match(/^bytes=(\d+)-(\d*)$/);
      if (cached && range && url.pathname.endsWith("/play-guide.mp4")) {
        const data = await cached.blob();
        const start = Number(range[1]);
        const end = Math.min(range[2] ? Number(range[2]) : data.size - 1, data.size - 1);
        if (start > end) return new Response(null, {status:416, headers:{"Content-Range":"bytes */"+data.size}});
        return new Response(data.slice(start,end+1), {status:206, headers:{
          "Content-Type":"video/mp4", "Accept-Ranges":"bytes", "Content-Length":String(end-start+1),
          "Content-Range":"bytes "+start+"-"+end+"/"+data.size
        }});
      }
      if (cached) return cached;
    }
    try {
      // Avoid returning old HTTP-cached HTML with the new worker’s assets.
      const response = isNavigation ? await fetch(request, { cache: "no-store" }) : await fetch(request);
      if (response.ok && response.status !== 206) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: isNavigation });
      if (cached) return cached;
      if (isNavigation) {
        const shell = await cache.match(getScopeUrl(APP_ENTRY));
        if (shell) return shell;
      }
      throw error;
    }
  })());
});
