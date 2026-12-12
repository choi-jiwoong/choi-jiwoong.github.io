// Run against the Jekyll build served at localhost:4173. See README.md.
const baseURL = process.env.SEA4_BASE_URL || "http://localhost:4173";
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const output = process.env.SEA4_SCREENSHOTS || "/tmp/sea4-qa/screenshots";
require("node:fs").mkdirSync(output, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const p = await c.newPage();
  const routes = {
    home: "/",
    archive: "/archive/",
    topic: "/topics/cloud/",
    series: "/series/",
    code: "/posts/solo-game-studio-antigravity-cart/",
    prose: "/posts/closed-ai-open-weights-open-source/",
    diagram: "/posts/mf-vs-two-tower-recommendation-system/",
  };
  let count = 0;
  for (const theme of ["light", "dark"])
    for (const width of [1440, 390])
      for (const [name, path] of Object.entries(routes)) {
        await p.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await p.setViewportSize({ width, height: 1000 });
        await p.goto(baseURL + path);
        await p.waitForTimeout(200);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${name} overflow ${width}`,
        );
        await p.screenshot({
          path: `${output}/after-${name}-${theme}-${width}.png`,
          fullPage: name !== "diagram",
        });
        count++;
        if (name === "prose")
          assert.equal(await p.locator(".post-content pre").count(), 0);
        if (name === "code") {
          const pre = p.locator(".code-block pre").first();
          const source = await pre.textContent();
          await p.locator(".code-toolbar button").first().focus();
          await p.keyboard.press("Enter");
          await p.waitForTimeout(100);
          assert.equal(
            await p.evaluate(() => navigator.clipboard.readText()),
            source,
          );
          assert.match(
            await p.locator(".copy-status").first().textContent(),
            /복사했습니다/,
          );
          assert(
            (await p
              .locator(".highlight .nb,.highlight .s,.highlight .k")
              .count()) > 0,
          );
        }
      }
  await p.goto(baseURL + "/");
  await p.locator(".search-open").first().click();
  await p.locator(".search-input").fill("Terraform");
  await p.waitForTimeout(300);
  assert((await p.locator(".search-results a").count()) > 0);
  await p.keyboard.press("Escape");
  assert(await p.locator(".search-overlay").isHidden());
  await p.goto(
    baseURL + "/posts/solo-game-studio-antigravity-cart/",
  );
  const raw = "  first\tvalue\n\n" + "long_line ".repeat(100) + "\n";
  await p.evaluate((raw) => {
    const pre = document.createElement("pre");
    pre.textContent = raw;
    document.querySelector(".post-content").append(pre);
  }, raw);
  await p.addScriptTag({ url: "/assets/js/code.js" });
  const last = p.locator(".code-block").last();
  assert.equal(await last.locator("pre").textContent(), raw);
  await last.locator("button").click();
  await p.waitForTimeout(100);
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), raw);
  assert(
    await last.locator("pre").evaluate((e) => e.scrollWidth > e.clientWidth),
  );
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await last.screenshot({ path: `${output}/after-long-code-mobile.png` });
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
      configurable: true,
    }),
  );
  await last.locator("button").click();
  await p.waitForTimeout(100);
  assert.match(
    await last.locator(".copy-status").textContent(),
    /복사할 수 없습니다/,
  );
  console.log(
    `${count} page/theme/viewport cases, clipboard exact text and keyboard, long raw HTML, failure feedback, search: PASS`,
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
