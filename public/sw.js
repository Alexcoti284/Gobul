// Shows our own page, instead of the browser's error, when there is no signal.
// Pages and photos are never stored: they are private and phones get lent.
const CACHE = "offline-v1";
const PAGE = "/offline";

async function savePage() {
  const response = await fetch(PAGE, { cache: "no-store" });
  if (!response.ok) throw new Error(`${PAGE} answered ${response.status}`);
  const html = await response.clone().text();
  const assets = html.match(/\/(_next\/static|mascot)\/[^"'\\\s)&]+/g) ?? [];
  const cache = await caches.open(CACHE);
  await cache.addAll([...new Set(assets)]);
  await cache.put(PAGE, response);
}

async function open(event) {
  try {
    return (await event.preloadResponse) ?? (await fetch(event.request));
  } catch {
    return caches.match(PAGE);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(savePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  // Lets a page load start while this worker is still waking up.
  event.waitUntil(self.registration.navigationPreload?.enable());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate") {
    event.respondWith(open(event));
  } else if (
    /^\/(_next\/static|mascot)\//.test(new URL(request.url).pathname)
  ) {
    event.respondWith(
      fetch(request).catch(
        async () => (await caches.match(request)) ?? Response.error(),
      ),
    );
  }
});
