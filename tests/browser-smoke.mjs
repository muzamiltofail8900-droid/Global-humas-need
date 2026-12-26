import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const html = readFileSync("index.html", "utf8");
const serviceWorker = readFileSync("sw.js", "utf8");
for (const route of ["./operations.html", "./workhub.html", "./enterprise.html", "./payment-sandbox.html"]) {
  assert.ok(serviceWorker.includes(`"${route}"`), `Offline app shell includes ${route}`);
}
assert.match(serviceWorker, /CACHE_NAME\s*=\s*CACHE_PREFIX\s*\+\s*"v111"/, "Offline shell cache is versioned after adding core workspaces");
const registry = html.match(/const routes=\{([\s\S]*?)\n \};/)?.[1];
assert.ok(registry, "Workspace route registry exists");
const routes = [...registry.matchAll(/^\s*([A-Za-z0-9_]+):\{section:"([^"]+)"(?:,child:"([^"]+)")?/gm)]
  .map(([, key, section, child]) => ({ key, section, child: child || null }));
assert.ok(routes.length >= 25, `Expected at least 25 workspace routes; found ${routes.length}`);
for (const id of ["cloudListingType","cloudCountry","cloudPrice","cloudCurrency","cloudWebsite","listingSearch","listingTypeFilter","listingDirectoryStatus"]) {
  assert.match(html, new RegExp('id="' + id + '"'), `Marketplace control exists: ${id}`);
}
assert.match(html, /function renderPublicListings\(\)/, "Public marketplace search and type filters are implemented");
assert.match(html, /function contactMarketplaceSeller\(ownerId(?:,\s*listingId)?\)/, "Buyers can open seller messaging from a listing");
assert.match(html, /data-request-quote=/, "Buyers can request a quote from a marketplace listing");
assert.match(html, /id="sellerEnquiryRows"/, "Sellers have a private enquiry inbox");
assert.match(html, /commerce_enquiries/, "Marketplace quote requests use the secured enquiry API");
assert.match(html, /status:"pending_review"/, "Seller submissions enter moderator review rather than going public immediately");
assert.match(html, /id="forgotPasswordBtn"/, "Account users can request a password reset email");
assert.match(html, /id="passwordRecoveryPanel"/, "A dedicated new-password recovery panel is present");
assert.match(html, /resetPasswordForEmail\(/, "Password recovery uses the Supabase reset-email API");
assert.match(html, /event==="PASSWORD_RECOVERY"/, "The app handles the verified password-recovery callback");
assert.match(html, /auth\.updateUser\(\{password\}\)/, "The recovery flow updates the password through Supabase Auth");
assert.match(html, /u\.protocol!=="https:"/, "Seller website links must use HTTPS");


const base = (process.env.WORLDHUB_BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 }, serviceWorkers: "block" });
const page = await context.newPage();
const failures = [];
page.on("pageerror", error => {
  // Chromium reports this browser-policy exception for the intentionally opaque Web Studio iframe.
  // Keep the iframe sandboxed; ignore only this exact expected service-worker restriction.
  if (!error.message.includes("Service worker is disabled because the context is sandboxed and lacks the 'allow-same-origin' flag.")) failures.push(error.message);
});

try {
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#homeDashboard").waitFor({ state: "visible" });
  assert.equal(await page.locator("body").evaluate(el => el.classList.contains("dashboard-mode")), true);

  assert.equal(await page.locator("#whHomeLauncher").isVisible(), true, "Home should show the focused launcher");
  await page.locator("#whGlobalSearch").fill("competitor");
  assert.ok(await page.locator("#whSearchResults .wh-search-result").count() > 0, "Global search should find available tools");
  await page.locator("#whGlobalSearch").fill("Zoho CRM");
  await page.waitForFunction(() => document.querySelectorAll("#whSearchResults .wh-search-result").length > 0);
  const providerResult = page.locator("#whSearchResults .wh-search-result").first();
  assert.ok(await providerResult.count() > 0, "Provider search result is available");
  assert.match(html, /function show\(value,push=true\)[\s\S]*?location\.assign\(u\.href\)/, "External providers must use secure top-level same-tab navigation");
  assert.match(html, /const safeUrl=value=>\{try\{const u=new URL\(value,location\.href\);return \/\^https\?:\$\/\.test\(u\.protocol\)\?u:null\}/, "Provider handoff must reject non-HTTP(S) URLs");
  assert.match(html, /document\.addEventListener\("worldhub:open-platform",event=>\{if\(event\.detail&&event\.detail\.url\)show\(event\.detail\.url\)\}\)/, "Provider launch event must use the secure handoff");
  assert.doesNotMatch(html, /window\.open\s*\(/, "Provider launch must not spawn pop-up tabs");
  assert.equal(await page.context().pages().length, 1, "Provider directory should not create extra tabs");
  await page.locator("#whGlobalSearch").fill("");
  assert.match(html, /id="worldhub-workspace-data-design-v1"/, "Tool workspaces include the unified data presentation system");
  assert.match(html, /\.tool-active \.table-wrap[\s\S]*?overflow:auto/, "Workspace tables remain usable on compact screens");
  assert.match(html, /\.workspace-back strong/, "Workspace title bar receives the upgraded layout");

  await page.evaluate(() => {
    let host = document.getElementById("worldwideToolsMenuCategories");
    if (!host) {
      host = document.createElement("div");
      host.id = "worldwideToolsMenuCategories";
      document.body.append(host);
    }
    for (const value of ["اردو تعلیم", "中文学习"]) {
      const item = document.createElement("a");
      item.href = "#";
      item.dataset.openTool = "globalSoftwareCenter";
      item.dataset.worldwideCategory = value;
      item.textContent = value;
      host.append(item);
    }
  });
  await page.locator("#whGlobalSearch").fill("اردو");
  assert.ok(await page.locator("#whSearchResults .wh-search-result").count() > 0, "Global search must preserve and match Urdu script");
  await page.locator("#whGlobalSearch").fill("中文");
  assert.ok(await page.locator("#whSearchResults .wh-search-result").count() > 0, "Global search must preserve and match Chinese script");

  assert.equal(await page.locator("#whHomeShortcuts").count(), 0, "Home quick-access cards must be removed");
  assert.equal(await page.locator("#worldhubOverview").isVisible(), false, "Dashboard overview must not appear on home");
  assert.equal(await page.locator("#globalLaunchCenter").isVisible(), false, "Global launch directory must not appear on home");
  assert.equal(await page.locator("#homeToolGrid").isVisible(), false, "Tool tiles must not appear on home");

  assert.equal(await page.locator(".hero").isVisible(), false, "Home should not show scattered landing sections");
  assert.deepEqual(failures, [], "Search interactions should not throw browser errors");
  const navToolKeys = await page.locator(".portal-nav [data-open-tool]").evaluateAll(nodes => nodes.map(node => node.dataset.openTool));
  assert.equal(await page.locator('.portal-nav details.menu-group').filter({ hasText: "Business & Productivity" }).count(), 0, "Business & Productivity menu is removed from the homepage navigation");
  assert.equal(await page.locator('.portal-nav details.menu-group').filter({ hasText: "Community & Workspace" }).count(), 0, "Community & Workspace menu is removed from the homepage navigation");
  for (const key of navToolKeys) assert.ok(routes.some(route => route.key === key), `Navigation item ${key} has no workspace route`);
  const menuRouteKeys = new Set(navToolKeys);
  const releaseOne = page.locator('.portal-nav details.menu-group').filter({ hasText: "New & Updated · Release 01" });
  assert.equal(await releaseOne.locator('.menu-panel [data-open-tool]').count(), 10, "Release 01 contains exactly ten menu workspaces");
  assert.ok(await page.getByText("Official Websites Directory · 213", { exact: true }).count() > 0, "Official website directory is clearly listed in the menu");
  await page.locator('.portal-nav [data-open-tool="globalSoftwareCenter"]').first().evaluate(el => el.click());
  await page.locator("#globalSoftwareCenter").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.getElementById("enterpriseTotalCount")?.textContent.trim() === "223");
  const providerLinks = page.locator("#enterpriseAppDirectory a[href^='https://']");
  assert.equal(await providerLinks.count(), 213, "All 213 official provider websites are rendered separately from ten WORLDHUB workspaces");
  assert.equal(await providerLinks.evaluateAll(nodes => nodes.every(node => node.rel.includes("noopener") && node.rel.includes("noreferrer"))), true, "External provider links use safe rel attributes");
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
      const main = document.querySelector("main");
      const mainBox = main?.getBoundingClientRect();
      const panelBox = panel?.getBoundingClientRect();
      return {
        dashboardHidden: !visible(dashboard),
        panelVisible: visible(panel),
        active: panel?.classList.contains("tool-active") || false,
        childVisible: child ? visible(nested) && nested.classList.contains("tool-subactive") : true,
        mainMountedOnBody: main?.parentElement === document.body,
        mainLeft: mainBox?.left,
        mainWidth: mainBox?.width,
        viewportWidth: document.documentElement.clientWidth,
        panelLeft: panelBox?.left,
        panelRight: panelBox?.right
      };
    }, route);
    assert.ok(state.dashboardHidden, `${route.key}: dashboard should be hidden while a workspace is open`);
    assert.ok(state.panelVisible && state.active, `${route.key}: workspace panel is not visible/active`);
    assert.equal(state.mainMountedOnBody, true, `${route.key}: workspace main must be detached from the dashboard wrapper`);
    assert.ok(Math.abs(state.mainLeft) <= 1 && state.mainWidth >= state.viewportWidth - 1, `${route.key}: workspace main must fill the viewport from the left edge`);
    assert.ok(state.panelLeft >= -1 && state.panelRight <= state.viewportWidth + 1, `${route.key}: workspace panel must remain inside the viewport`);
    assert.equal(await page.locator("#" + route.section + " > .workspace-back").count(), 1, `${route.key}: workspace has a consistent title and dashboard return bar`);

    assert.ok(state.childVisible, `${route.key}: nested workspace is not visible/active`);
  }

  await page.goto(base + "/?marketplacecheck=1#tool=publicListings", { waitUntil: "domcontentloaded" });
  await page.locator("#publicListings").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#listingDirectoryStatus")?.textContent.includes("total"));
  assert.equal(await page.locator("#listingSearch").isVisible(), true, "Marketplace search is visible");
  assert.equal(await page.locator("#listingTypeFilter").isVisible(), true, "Marketplace category filter is visible");
  await page.locator("#listingSearch").fill("worldhub-no-match-check");
  await page.waitForFunction(() => document.querySelector("#listingDirectoryStatus")?.textContent.includes("shown"));
  assert.match(await page.locator("#listingDirectoryStatus").textContent(), /^0 approved listings shown/, "Marketplace search filters the public directory");
  await page.goto(base + "/?sellerformcheck=1#tool=cloud", { waitUntil: "domcontentloaded" });
  await page.locator("#cloud").waitFor({ state: "visible" });
  for (const id of ["cloudTitle","cloudCategory","cloudListingType","cloudCity","cloudCountry","cloudPrice","cloudCurrency","cloudWebsite","cloudDescription"]) {
    assert.equal(await page.locator("#" + id).count(), 1, `Seller form includes ${id}`);
  }

  await page.goto(base + "/?toolcheck=tradingCenter#tool=tradingCenter", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.classList.contains("tool-mode"));
  await page.locator("#worldhub-trading-center").waitFor({ state: "visible" });
  await page.locator('#whRoomToolGrid [data-room-tool="percentage"]').click();
  await page.locator("#whA").fill("100");
  await page.locator("#whB").fill("125");
  await page.locator("#whCalc").click();
  await page.waitForFunction(() => document.querySelector("#whRoomResult")?.textContent.includes("25.0000%"));
  await page.locator("#whRoomBack").click();
  await page.locator('#whRoomToolGrid [data-room-tool="series-analysis"]').click();
  await page.locator("#whSeriesExample").click();
  await page.locator("#whSeriesCheck").click();
  await page.waitForFunction(() => document.querySelector("#whSeriesResult")?.textContent.includes("Intervals analyzed: 4") && document.querySelector("#whSeriesResult")?.textContent.includes("Issues found: 0"));
  await page.locator("#whSeriesCsv").fill("Date,Value\n2026-01-01,100\n2026-01-01,105\n2026-01-03,-4");
  await page.locator("#whSeriesCheck").click();
  await page.waitForFunction(() => document.querySelector("#whSeriesResult")?.textContent.includes("duplicate date") && document.querySelector("#whSeriesResult")?.textContent.includes("positive number"));
  await page.locator("#whSeriesCsv").fill("Date,Value\n2026-02-31,100\n2026-03-01,105");
  await page.locator("#whSeriesCheck").click();
  await page.waitForFunction(() => document.querySelector("#whSeriesResult")?.textContent.includes("invalid ISO date"));
  await page.locator("#whRoomBack").click();
  await page.locator('#whRoomToolGrid [data-room-tool="ohlc-quality"]').click();
  await page.locator("#whOhlcExample").click();
  await page.locator("#whOhlcCheck").click();
  await page.waitForFunction(() => document.querySelector("#whOhlcResult")?.textContent.includes("Issues found: 0"));
  await page.locator("#whOhlcCsv").fill("Date,Open,High,Low,Close\n2026-01-01,100,95,98,105\n2026-01-01,105,110,103,107");
  await page.locator("#whOhlcCheck").click();
  await page.waitForFunction(() => document.querySelector("#whOhlcResult")?.textContent.includes("duplicate date") && document.querySelector("#whOhlcResult")?.textContent.includes("High is below"));
  await page.locator("#whRoomBack").click();
  await page.locator('#whRoomToolGrid [data-room-tool="csv-to-json"]').click();
  await page.locator("#whCsv").fill("name,value\nalpha,12\nbeta,18");
  await page.locator("#whCalc").click();
  await page.waitForFunction(() => document.querySelector("#whRoomResult")?.textContent.includes('"alpha"'));
  await page.locator("#whRoomBack").click();
  await page.locator('#whRoomToolGrid [data-room-tool="csv-to-json"]').click();
  await page.locator("#whCsv").fill('name,description,value\nalpha,"hello, world",12\nbeta,"two ""quoted"" lines\ncontinued",18');
  await page.locator("#whCalc").click();
  await page.waitForFunction(() => document.querySelector("#whRoomResult")?.textContent.includes("hello, world"));
  assert.ok((await page.locator("#whRoomResult").textContent()).includes('two \\"quoted\\" lines\\ncontinued'), "CSV converter preserves escaped quotes and newlines in quoted cells");
  await page.locator("#whCsv").fill("name,value\nalpha");
  await page.locator("#whCalc").click();
  await page.waitForFunction(() => document.querySelector("#whRoomResult")?.textContent.includes("Row 2 has 1 fields"));
  await page.locator("#whRoomBack").click();
  await page.locator('#whRoomToolGrid [data-room-tool="web-studio"]').click();
  await page.locator("#whWebRun").click();
  await page.frameLocator("#whWebPreview").getByText("Hello, WORLDHUB!").waitFor();
  await page.frameLocator("#whWebPreview").getByRole("button", { name: "Test button" }).click();
  await page.frameLocator("#whWebPreview").getByText("Your app is running!").waitFor();
  await page.locator("#whWebSave").click();
  assert.ok(await page.evaluate(() => localStorage.getItem("wh-room-web-studio")), "Web app project saves locally");
  assert.deepEqual(failures, [], "Trading room tools and the sandboxed web app builder should not throw browser errors");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#homeDashboard").waitFor({ state: "visible" });
  assert.equal(await page.locator("#whHomeLauncher").isVisible(), true, "Mobile home launcher is visible");
  for (const route of routes) {
    await page.goto(base + "/?mobilecheck=" + encodeURIComponent(route.key) + "#tool=" + encodeURIComponent(route.key), { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.body.classList.contains("tool-mode"), null, { timeout: 8000 });
    const mobileLayout = await page.locator("#" + route.section).evaluate(node => {
      const main = document.querySelector("main");
      const mainBox = main.getBoundingClientRect();
      const panelBox = node.getBoundingClientRect();
      return {
        visible: getComputedStyle(node).display !== "none" && node.getClientRects().length > 0 && node.classList.contains("tool-active"),
        mainMountedOnBody: main.parentElement === document.body,
        mainLeft: mainBox.left,
        mainWidth: mainBox.width,
        viewportWidth: document.documentElement.clientWidth,
        panelLeft: panelBox.left,
        panelRight: panelBox.right
      };
    });
    assert.equal(mobileLayout.visible, true, `Mobile route ${route.key} is visible`);
    assert.equal(mobileLayout.mainMountedOnBody, true, `Mobile route ${route.key} main is detached from the dashboard wrapper`);
    assert.ok(Math.abs(mobileLayout.mainLeft) <= 1 && mobileLayout.mainWidth >= mobileLayout.viewportWidth - 1, `Mobile route ${route.key} main fills the viewport`);
    assert.ok(mobileLayout.panelLeft >= -1 && mobileLayout.panelRight <= mobileLayout.viewportWidth + 1, `Mobile route ${route.key} panel is centered within the viewport`);
    if (route.child) {
      const childVisible = await page.locator("#" + route.child).evaluate(node => getComputedStyle(node).display !== "none" && node.getClientRects().length > 0 && node.classList.contains("tool-subactive"));
      assert.equal(childVisible, true, `Mobile nested route ${route.key} is visible`);
    }
  }
  await page.locator("#" + routes.at(-1).section + " > .workspace-back [data-dashboard-back]").click();
  await page.waitForFunction(() => document.body.classList.contains("dashboard-mode"));
  assert.equal(await page.locator("main").evaluate(node => node.parentElement.classList.contains("wrap")), true, "Dashboard return restores main to its original position");
  if (failures.length) throw new Error("Browser JavaScript errors: " + failures.join(" | "));
  console.log("PASS: homepage, provider links, all workspace routes, full-width stage and dashboard restoration on desktop and mobile");
} finally {
  await browser.close();
}
