const fs=require('fs'),assert=require('assert');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
(async()=>{let server;if(!process.env.SITE_URL)server=await(await import('../preview.mjs')).startPreview(0);const base=process.env.SITE_URL||'http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'C:/Users/luisj/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe'});const p=await browser.newPage();const issues=[],results=[];p.on('pageerror',e=>issues.push(e.message));fs.mkdirSync('output/actualizacion',{recursive:true});
for(const width of [1440,1024,768,390,320]){await p.setViewportSize({width,height:960});for(const doc of ['pregrado','maestria']){
const requests=[];p.on('request',r=>requests.push(r.url()));await p.goto(base+'/lector.html?doc='+doc,{waitUntil:'networkidle'});assert(!requests.some(u=>u.endsWith('.pdf')),'PDF loaded before request');await p.locator('#reader-load').click();await p.waitForFunction(()=>document.getElementById('reader-status').textContent.startsWith('Página 1 de'),{},{timeout:60000});
await p.locator('#page-next').click();await p.waitForFunction(()=>document.getElementById('reader-status').textContent.startsWith('Página 2 de'));assert(await p.locator('#pdf-text span').count()>5);
await p.locator('#zoom-in').click();await p.waitForFunction(()=>document.getElementById('zoom-value').value==='125 %');await p.locator('#zoom-out').click();await p.waitForFunction(()=>document.getElementById('zoom-value').value==='100 %');
await p.locator('.reader-outline summary').click();await p.locator('#document-outline button').last().click();await p.waitForFunction(()=>+document.getElementById('page-number').value>50);await p.locator('.reader-outline summary').click();
await p.locator('#search-query').fill(doc==='pregrado'?'variacionales':'asimétricos');await p.locator('#reader-search button').click();await p.waitForFunction(()=>document.getElementById('search-results').children.length>0);await p.waitForFunction(()=>document.getElementById('search-status').textContent.includes('páginas contienen'),{},{timeout:60000});await p.locator('#search-results button').first().click();
await p.locator('#reader-fullscreen').click();assert((await p.locator('#reader-fullscreen').textContent()).includes('Salir'));await p.locator('#reader-fullscreen').click();
assert(await p.locator('a[download]').count()===0);assert(!await p.locator('#reader button').filter({hasText:/descargar|imprimir/i}).count());
const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert(!overflow,'Reader overflow');
await p.locator('#search-query').fill('');await p.locator('#reader').scrollIntoViewIfNeeded();await p.screenshot({path:`output/actualizacion/visor-${doc}-${width}.png`});
await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const a=await p.evaluate(()=>axe.run('#reader',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));if(a.violations.length)issues.push(...a.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.failureSummary)})));
await p.locator('[data-theme-toggle]').click();await p.waitForTimeout(250);const dark=await p.evaluate(()=>axe.run('#reader',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));if(dark.violations.length)issues.push(...dark.violations.map(v=>v.id));await p.locator('[data-theme-toggle]').click();
results.push({doc,width,search:true,zoom:true,pages:true,outline:true,fullscreen:true,overflow,axe:a.violations.length});console.log(results.at(-1));
}}
fs.writeFileSync('output/actualizacion/reader-results.json',JSON.stringify({results,issues},null,2));await browser.close();if(server)server.close();assert.deepEqual(issues,[]);
})().catch(e=>{console.error(e);process.exit(1)});
