const baseURL = process.env.SEA4_BASE_URL || "http://localhost:4173";
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    viewport: { width: 390, height: 900 },
  });
  const p = await c.newPage({ viewport: { width: 390, height: 900 } });
  await p.goto(
    baseURL + "/posts/mf-vs-two-tower-recommendation-system/",
  );
  await p.waitForFunction(() => document.querySelector(".diagram-canvas svg"), {
    timeout: 20000,
  });
  const d = p.locator(".diagram-source").first();
  await d.locator("summary").click();
  const raw = await d.locator("pre").textContent();
  await d.locator("button").click();
  await p.waitForTimeout(100);
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), raw);
  assert(raw.endsWith("\n"));
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.locator(".theme-toggle").click();
  await p.waitForTimeout(1000);
  assert((await p.locator(".diagram-canvas svg").count()) > 0);
  await p.goto(
    baseURL + "/posts/solo-game-studio-antigravity-cart/",
  );
  await p.locator("pre").first().focus();
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(300);
  assert(
    await p
      .locator("pre")
      .first()
      .evaluate((e) => e.scrollLeft > 0),
  );
  console.log(
    "Mermaid rendering, source copy newline, theme change, keyboard horizontal scroll: PASS",
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
