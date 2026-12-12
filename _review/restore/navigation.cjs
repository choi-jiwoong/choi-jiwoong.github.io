const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const root = process.env.SEA4_BASE_URL || 'http://localhost:4173';
(async () => {
  const browser = await chromium.launch();
  try {
    let page = await browser.newPage();
    await page.goto(root);
    const links = await page.locator('a').evaluateAll(anchors =>
      [...new Set(anchors.map(a => a.href).filter(h => h.startsWith(location.origin)))],
    );
    for (const href of links) {
      const url = new URL(href);
      const response = await page.request.get(href);
      assert(response.ok(), href);
      await page.goto(href);
      if (url.hash) assert(await page.locator(url.hash).count(), href);
    }
    for (const width of [320, 768]) {
      for (const route of ['/', '/posts/solo-game-studio-antigravity-cart/']) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(root + route);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + width);
      }
    }
    await page.goto(root);
    await page.locator('.theme-toggle').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('theme')), await page.locator('html').getAttribute('data-theme'));
    const context = await browser.newContext({ javaScriptEnabled: false });
    page = await context.newPage();
    await page.goto(root + '/posts/solo-game-studio-antigravity-cart/');
    assert(await page.locator('.post-content pre').count());
    assert(await page.locator('.post-content').innerText());
    console.log(`PASS: ${links.length} home navigation URLs/anchors, 320/768 overflow, theme persistence, JavaScript-disabled article.`);
  } finally {
    await browser.close();
  }
})();
