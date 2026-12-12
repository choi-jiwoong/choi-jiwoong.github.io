const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();for(const source of ['before','after'])for(const theme of ['light','dark'])for(const width of [1440,390]){
const p=await b.newPage({viewport:{width,height:1000},colorScheme:theme});await p.addInitScript(t=>localStorage.setItem('theme',t),theme);
const base='http://localhost:'+(source==='before'?'4371':'4372');
for(const [name,route,selector] of [['home-top','/',null],['article-top','/posts/solo-game-studio-antigravity-cart/',null],['article-code','/posts/solo-game-studio-antigravity-cart/','.code-block'],['article-end','/posts/solo-game-studio-antigravity-cart/','.post-end']]){
await p.goto(base+route);if(selector)await p.locator(selector).first().evaluate(el=>{document.documentElement.style.scrollBehavior='auto';el.scrollIntoView({block:'center',behavior:'instant'})});await p.mouse.move(0,0);await p.screenshot({path:`_review/polish/screenshots/${source}-${name}-${theme}-${width}.png`});}await p.close();}await b.close()})();
