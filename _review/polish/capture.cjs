// NODE_PATH=/tmp/sea4-qa/node_modules node _review/restore/capture.cjs BASE_URL LABEL OUTPUT_DIR
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const [baseURL, label, output] = process.argv.slice(2);
if (!baseURL || !label || !output) throw new Error('Expected BASE_URL LABEL OUTPUT_DIR');
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const report = [];
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [1440, 390]) {
        for (const [name, route] of Object.entries({ home: '/', post: '/posts/solo-game-studio-antigravity-cart/', topic: '/topics/cloud/', search: '/' })) {
          const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme: theme });
          await page.addInitScript(t => localStorage.setItem('theme', t), theme);
          const errors = [], css = [];
          page.on('pageerror', e => errors.push(e.message));
          page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
          page.on('response', r => {
            if (r.url().includes('.css')) css.push({ url: r.url(), status: r.status(), mime: r.headers()['content-type'] });
          });
          await page.goto(baseURL + route, { waitUntil: 'networkidle' });
          if (name === 'search') { await page.locator('.search-open').first().click(); await page.locator('.search-input').fill('AI'); await page.waitForTimeout(300); }
          await page.screenshot({ path: path.join(output, `${label}-${name}-${theme}-${width}.png`), fullPage: name !== 'search' });
          report.push({ name, theme, width, css, errors, styles: await page.evaluate(() => ({
            theme: document.documentElement.dataset.theme,
            background: getComputedStyle(document.body).backgroundColor,
            font: getComputedStyle(document.body).fontFamily,
            h1: getComputedStyle(document.querySelector('h1')).fontSize,
            sheets: [...document.styleSheets].map(s => ({ href: s.href, disabled: s.disabled })),
            overflow: document.documentElement.scrollWidth > innerWidth,
            images: [...document.images].map(i => ({ src: i.src, loaded: i.complete && i.naturalWidth > 0 })),
          })) });
          await page.close();
        }
      }
    }
    fs.writeFileSync(path.join(output, `${label}-report.json`), JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
})();
