(() => {
  "use strict";
  if (window.__WORLDHUB_RUNTIME_GUARD__) return;
  window.__WORLDHUB_RUNTIME_GUARD__ = true;

  const STORE = "worldhub_runtime_health_v1";
  const MAX_EVENTS = 60;
  const safeText = value => String(value == null ? "" : value).replace(/[\u0000-\u001f]/g, " ").slice(0, 220);
  const readEvents = () => {
    try { const value = JSON.parse(localStorage.getItem(STORE) || "[]"); return Array.isArray(value) ? value : []; }
    catch (_) { return []; }
  };
  const record = (type, detail) => {
    const events = readEvents();
    events.push({ at: new Date().toISOString(), type: safeText(type), detail: safeText(detail) });
    try { localStorage.setItem(STORE, JSON.stringify(events.slice(-MAX_EVENTS))); } catch (_) {}
  };

  const banner = document.createElement("aside");
  banner.id = "worldhub-connection-recovery";
  banner.setAttribute("role", "status");
  banner.setAttribute("aria-live", "polite");
  banner.hidden = true;
  banner.textContent = "WORLDHUB connection interrupted. Offline app pages may still be available; reconnecting automatically…";
  Object.assign(banner.style, {
    position: "fixed", left: "12px", right: "12px", bottom: "12px", zIndex: "2147483000",
    padding: "13px 16px", borderRadius: "12px", background: "#17243b", color: "#fff",
    boxShadow: "0 8px 28px rgba(0,0,0,.22)", font: "13px/1.5 system-ui,sans-serif"
  });
  const mount = () => { if (!banner.isConnected && document.body) document.body.appendChild(banner); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();

  let checking = false;
  let failures = 0;
  async function probe() {
    if (checking || document.visibilityState === "hidden") return;
    checking = true;
    try {
      if (!navigator.onLine) throw new Error("Browser reports offline");
      let response, lastError;
      for (let attempt = 0; attempt < 3; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 9000);
        try {
          response = await fetch("./health.html?worldhub_health=" + Date.now(), {
            method: "GET", cache: "no-store", credentials: "same-origin", signal: controller.signal
          });
          clearTimeout(timer);
          if (response.ok) break;
          lastError = new Error("Health endpoint returned HTTP " + response.status);
        } catch (error) {
          clearTimeout(timer);
          lastError = error;
        }
        if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
      }
      if (!response || !response.ok) throw lastError || new Error("Health check failed");
      if (failures) record("connection-restored", "Same-origin health endpoint responded successfully");
      failures = 0;
      banner.hidden = true;
      banner.textContent = "WORLDHUB connection restored.";
    } catch (error) {
      failures++;
      record("connection-check-failed", error && error.message ? error.message : "Network request failed");
      banner.hidden = false;
    } finally {
      checking = false;
    }
  }

  window.addEventListener("online", () => { record("browser-online", "Network connection restored"); probe(); });
  window.addEventListener("offline", () => {
    record("browser-offline", "Browser reported that the network is offline");
    banner.hidden = false;
  });
  window.addEventListener("error", event => {
    const target = event.target;
    if (target && target !== window) record("resource-error", (target.tagName || "resource") + " failed to load");
    else record("javascript-error", event.message || "Uncaught JavaScript error");
  }, true);
  window.addEventListener("unhandledrejection", event => {
    record("unhandled-rejection", event.reason && event.reason.message ? event.reason.message : event.reason || "Promise rejected");
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) probe(); });
  probe();
  setInterval(probe, 5 * 60 * 1000);

  // Update the installed app when a new release is published.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.ready.then(registration => {
      if (registration.waiting) registration.waiting.postMessage({ type: "WORLDHUB_UPDATE_READY" });
      registration.update().catch(() => {});
    }).catch(() => {});
  }
})();
