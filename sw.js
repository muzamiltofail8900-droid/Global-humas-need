"use strict";

/*
 * WORLDHUB resilient PWA service worker.
 * Same-origin app pages can fall back to a previously cached shell while offline.
 * Third-party navigation and API requests are never intercepted or bypassed.
 */
const CACHE_PREFIX = "worldhub-cache-";
const CACHE_NAME = CACHE_PREFIX + "v111";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./health.html",
  "./support.html",
  "./privacy.html",
  "./partners.html",
  "./integrations.html",
  "./operations.html",
  "./workhub.html",
  "./enterprise.html",
  "./payment-sandbox.html"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // A single optional/missing page must never prevent the worker installing.
    await Promise.allSettled(APP_SHELL.map(async path => {
      try {
        const response = await fetch(path, { cache: "reload" });
        if (response.ok && response.type === "basic") {
          await cache.put(path, response);
        }
      } catch (_) {
        // The remaining shell files are still cached independently.
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function fetchWithRetry(request, attempts = 3) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(request.clone(), { signal: controller.signal });
      clearTimeout(timeout);
      return response;
    } catch (error) {
      clearTimeout(timeout);
      lastError = error;
      if (attempt + 1 < attempts) {
        await new Promise(resolve => setTimeout(resolve, 350 * (attempt + 1) + Math.random() * 250));
      }
    }
  }
  throw lastError || new Error("Network request failed");
}

async function storeResponse(request, response) {
  if (!response || !response.ok || response.type !== "basic") return;
  const control = response.headers.get("Cache-Control") || "";
  if (/no-store/i.test(control)) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  } catch (_) {}
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Health probes must reach the origin; never satisfy them from the offline cache.
  if (url.searchParams.has("worldhub_health")) {
    event.respondWith(fetchWithRetry(request).catch(() => new Response("", { status: 503, statusText: "Origin unavailable" })));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetchWithRetry(request);
        await storeResponse(request, response);
        return response;
      } catch (_) {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const shell = await caches.match("./index.html");
        if (shell) return shell;
        return new Response(
          "<!doctype html><meta name='viewport' content='width=device-width'><title>WORLDHUB offline</title><main style='font:16px system-ui;max-width:620px;margin:12vh auto;padding:24px'><h1>WORLDHUB is temporarily offline</h1><p>Your connection was interrupted. The app will reconnect automatically when the network is available.</p><button onclick='location.reload()'>Try again</button></main>",
          { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
        );
      }
    })());
    return;
  }

  // Serve cached same-origin assets immediately, then refresh them in the background.
  const update = fetchWithRetry(request).then(response => {
    storeResponse(request, response);
    return response;
  });
  // Register background work synchronously while the fetch event is active.
  event.waitUntil(update.then(() => {}).catch(() => {}));
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      return await update;
    } catch (_) {
      return new Response("", { status: 503, statusText: "WORLDHUB resource temporarily unavailable" });
    }
  })());
});
