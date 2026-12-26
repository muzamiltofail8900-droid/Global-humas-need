import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const html = readFileSync("index.html", "utf8");
const registry = html.match(/const routes=\{([\s\S]*?)\n \};/)?.[1];
assert.ok(registry, "Workspace route registry exists");
const routes = [...registry.matchAll(/^\s*([A-Za-z0-9_]+):\{section:"([^"]+)"(?:,child:"([^"]+)")?/gm)]
  .map(([, key, section, child]) => ({ key, section, child: child || null }));
assert.ok(routes.length >= 25, `Expected at least 25 workspace routes; found ${routes.length}`);

const base = (process.env.WORLDHUB_BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
const failures = [];
page.on("pageerror", error => failures.push(error.message));

try {
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#homeDashboard").waitFor({ state: "visible" });
  assert.equal(await page.locator("body").evaluate(el => el.classList.contains("dashboard-mode")), true);

  assert.equal(await page.locator("#whHomeLauncher").isVisible(), true, "Home should show the focused launcher");
  assert.equal(await page.locator("#whHomeShortcuts").count(), 0, "Home quick-access cards must be removed");
  assert.equal(await page.locator("#worldhubOverview").isVisible(), false, "Dashboard overview must not appear on home");
  assert.equal(await page.locator("#globalLaunchCenter").isVisible(), false, "Global launch directory must not appear on home");
  assert.equal(await page.locator("#homeToolGrid").isVisible(), false, "Tool tiles must not appear on home");

  assert.equal(await page.locator(".hero").isVisible(), false, "Home should not show scattered landing sections");
  await page.locator("#whGlobalSearch").fill("competitor");
  assert.ok(await page.locator("#whSearchResults .wh-search-result").count() > 0, "Global search should find available tools");
  await page.locator("#whGlobalSearch").fill("Zoho CRM");
  assert.ok(await page.locator("#whSearchResults .wh-search-result").count() > 0, "Global search should index individual providers from the worldwide directory");
  const providerResult = page.locator("#whSearchResults .wh-search-result").first();
  assert.ok(await providerResult.count() > 0, "Provider search result is available");
  assert.match(html, /function show\(value,push=true\)[\s\S]*?location\.assign\(u\.href\)/, "External providers must use secure top-level same-tab navigation");
  assert.match(html, /const safeUrl=value=>\{try\{const u=new URL\(value,location\.href\);return \/\^https\?:\$\/\.test\(u\.protocol\)\?u:null\}/, "Provider handoff must reject non-HTTP(S) URLs");
  assert.match(html, /document\.addEventListener\("worldhub:open-platform",event=>\{if\(event\.detail&&event\.detail\.url\)show\(event\.detail\.url\)\}\)/, "Provider launch event must use the secure handoff");
  assert.doesNotMatch(html, /window\.open\s*\(/, "Provider launch must not spawn pop-up tabs");
  assert.equal(await page.context().pages().length, 1, "Provider directory should not create extra tabs");
  await page.locator("#whGlobalSearch").fill("");
  assert.deepEqual(failures, [], "Search interactions should not throw browser errors");
  await page.locator('.portal-nav [data-open-tool="globalSoftwareCenter"]').first().evaluate(el => el.click());
  await page.locator("#globalSoftwareCenter").waitFor({ state: "visible" });

  for (const route of routes) {
    await page.goto(base + "/?routecheck=" + encodeURIComponent(route.key) + "#tool=" + encodeURIComponent(route.key), { waitUntil: "domcontentloaded" });
    try {
      await page.waitForFunction(() => document.body.classList.contains("tool-mode"), null, { timeout: 8000 });
    } catch (error) {
      const state = await page.evaluate(() => ({
        hash: location.hash,
        bodyClass: document.body.className,
        dashboard: getComputedStyle(document.getElementById("homeDashboard")).display,
        activePanels: [...document.querySelectorAll("#homeDashboard > section.tool-active")].map(node => node.id),
        routerPresent: [...document.scripts].some(node => node.textContent.includes("const routes="))
      }));
      throw new Error(`Route ${route.key} failed to activate: ${JSON.stringify(state)}; page errors: ${failures.join(" | ")}; ${error.message}`);
    }
    const state = await page.evaluate(({ section, child }) => {
      const dashboard = document.getElementById("homeDashboard");
      const panel = document.getElementById(section);
      const nested = child ? document.getElementById(child) : null;
      const visible = node => !!node && getComputedStyle(node).display !== "none" && node.getClientRects().length > 0;
      return {
        dashboardHidden: !visible(dashboard),
        panelVisible: visible(panel),
        active: panel?.classList.contains("tool-active") || false,
        childVisible: child ? visible(nested) && nested.classList.contains("tool-subactive") : true
      };
    }, route);
    assert.ok(state.dashboardHidden, `${route.key}: dashboard should be hidden while a workspace is open`);
    assert.ok(state.panelVisible && state.active, `${route.key}: workspace panel is not visible/active`);
    assert.ok(state.childVisible, `${route.key}: nested workspace is not visible/active`);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#homeDashboard").waitFor({ state: "visible" });
  await page.goto(base + "/?mobilecheck=1#tool=globalSoftwareCenter", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.classList.contains("tool-mode"));
  assert.equal(await page.locator("#globalSoftwareCenter").isVisible(), true);
  if (failures.length) throw new Error("Browser JavaScript errors: " + failures.join(" | "));
  console.log(`PASS: homepage, mobile layout and all ${routes.length} workspace deep links`);
} finally {
  await browser.close();
}
