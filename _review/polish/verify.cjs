const {chromium}=require('playwright');
const AxeBuilder=require('@axe-core/playwright').default;
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch(); const reports=[];
 for(const theme of ['light','dark']) for(const width of [1440,390,320]) {
 const context=await browser.newContext({viewport:{width,height:1000},colorScheme:theme}); const page=await context.newPage();
 await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
 for(const route of ['/','/topics/cloud/','/posts/solo-game-studio-antigravity-cart/']) {
 await page.goto('http://localhost:4372'+route);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
 reports.push({theme,width,route,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 if(route.includes('/posts/')) {
 await page.locator('.post-toc summary').focus(); await page.keyboard.press('Enter');
 assert(await page.locator('.post-toc').getAttribute('open')!==null);
 const link=page.locator('.post-toc a').first(); const href=await link.getAttribute('href');
 await link.focus(); await page.keyboard.press('Enter');
 assert.equal(decodeURIComponent(new URL(page.url()).hash),decodeURIComponent(href));
 assert(await page.locator('.post-content h2').first().evaluate(el=>el===document.activeElement));
 assert.equal(await page.locator('.post-pagination a').count(),2);
 }
 }
 await page.goto('http://localhost:4372/');
 const opener=page.locator('.search-open').first(); await opener.focus(); await page.keyboard.press('Enter');
 await page.locator('.search-result').first().waitFor();
 assert.equal(await page.locator('.search-result').count(),51);
 await page.locator('.search-input').focus();await page.keyboard.press('Shift+Tab');
 assert(await page.locator('.search-result').last().evaluate(el=>el===document.activeElement));
 await page.keyboard.press('Tab'); assert(await page.locator('.search-input').evaluate(el=>el===document.activeElement));
 await page.locator('.search-input').fill('AI');
 assert(await page.locator('.search-body').evaluate(el=>el.scrollWidth<=el.clientWidth));
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
 reports.push({theme,width,route:'search:AI',violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 await page.locator('.search-input').fill('zzzz_no_matches');assert.equal(await page.locator('.search-result').count(),0);
 await page.keyboard.press('Escape'); assert(await opener.evaluate(el=>el===document.activeElement));
 await context.close();
 }
 fs.writeFileSync('_review/polish/accessibility.json',JSON.stringify(reports,null,2));
 await browser.close(); assert(reports.every(r=>r.violations.length===0),JSON.stringify(reports.filter(r=>r.violations.length))); console.log('PASS: 24 accessibility/contrast audits; 320/390/1440 overflow, TOC keyboard anchors, pagination, all 51 search results, focus trap/return and empty state.');
})();
