const fs=require('fs'),path=require('path'),crypto=require('crypto');
const bundle=process.env.PLAYWRIGHT_MODULE || 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright';
const {chromium}=require(bundle);
(async()=>{
 let server;
 if(!process.env.SITE_URL) server=await (await import('../preview.mjs')).startPreview(0);
 const base=process.env.SITE_URL || 'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || 'C:/Users/luisj/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe'});
 const page=await browser.newPage();const issues=[],results=[];let current='';
 await page.route('**://gc.zgo.at/count.js', route=>route.fulfill({contentType:'application/javascript',body:''}));
 page.on('pageerror',e=>issues.push({page:current,error:e.message}));
 fs.mkdirSync('output/auditoria',{recursive:true});
 if(process.argv.includes('--pdf')){
  await page.goto(base+'/cv.html',{waitUntil:'networkidle'});await page.emulateMedia({media:'print'});
  await page.evaluate(async()=>{
   await document.fonts.ready;
   const faces=[...document.fonts].filter(face=>face.family.includes('CV '));
   if(faces.length!==4 || faces.some(face=>face.status!=='loaded'))throw Error('CV fonts not loaded');
  });
  await page.pdf({path:'dist/docs/cv-luis-rubio.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
  fs.writeFileSync('content/cv-pdf.sha256',crypto.createHash('sha256').update(fs.readFileSync('content/cv.html','utf8').replace(/\r\n/g,'\n')).digest('hex')+'\n');
  await page.emulateMedia({media:'screen'});console.log('Generated public CV PDF');
 }
 const filenames=fs.readdirSync('dist').filter(x=>x.endsWith('.html'));
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:960});
  for(const file of filenames){
   current=file;const response=await page.goto(base+'/'+file,{waitUntil:'load',timeout:90000});
   const viewer=page.locator('.report-preview iframe');
   if(await viewer.count()){
    await viewer.scrollIntoViewIfNeeded();
    const reader=page.frameLocator('.report-preview iframe');
    await reader.locator('canvas[aria-label^="Página 1 "]').waitFor({timeout:15000});
    await reader.locator('#next').click();
    await reader.locator('canvas[aria-label^="Página 2 "]').waitFor({timeout:15000});
    await reader.locator('#prev').click();
    await reader.locator('canvas[aria-label^="Página 1 "]').waitFor({timeout:15000});
    if(await reader.locator('body').evaluate(el=>el.scrollWidth>innerWidth+1))issues.push({file,width,readerOverflow:true});
    await page.evaluate(()=>window.scrollTo(0,0));
   }
   if(['investigacion.html','tesis-matematicas.html','trabajo-pregrado.html'].includes(file)) {await page.waitForFunction(()=>window.MathJax?.startup?.promise,{timeout:20000});await page.evaluate(()=>MathJax.startup.promise);}
   await page.evaluate(async()=>{for(const im of document.images)im.loading='eager';await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})));});
   const result=await page.evaluate(()=>({title:document.title,width:innerWidth,scroll:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),math:document.querySelectorAll('mjx-container').length,mathErrors:document.querySelectorAll('mjx-merror').length,domMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),bytes:performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)}));
   result.file=file;result.status=response.status();results.push(result);
   if(result.status!==200||result.scroll>width+1||result.brokenImages.length||result.mathErrors)issues.push(result);
   if(file==='investigacion.html'&&result.math!==62)issues.push({file,math:result.math});
   await page.screenshot({path:`output/auditoria/${file.replace('.html','')}-${width}.png`,fullPage:true});
   console.log(JSON.stringify({file,width,status:result.status,overflow:result.scroll>width,brokenImages:result.brokenImages.length,math:result.math}));
  }
 }
 for(const width of [320,768]){await page.setViewportSize({width,height:960});await page.goto(base+'/');const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)issues.push({homeWidth:width,overflow});}
 await page.setViewportSize({width:1440,height:960});await page.goto(base+'/');
 await page.keyboard.press('Tab');if(await page.locator(':focus').textContent()!=='Saltar al contenido')issues.push({keyboard:'Skip link not first'});
 await page.keyboard.press('Enter');if(new URL(page.url()).hash!=='#contenido')issues.push({keyboard:'Skip link target failed'});
 await page.locator('[data-theme-toggle]').click();if(await page.locator('html').getAttribute('data-theme')!=='dark')issues.push({theme:'failed'});
 await page.screenshot({path:'output/auditoria/index-dark.png',fullPage:true});
 await page.goto(base+'/trayectoria.html');if(await page.locator('html').getAttribute('data-theme')!=='dark')issues.push({theme:'not persisted'});
 for(const file of ['docs/cv-luis-rubio.pdf','docs/alcohol.pdf','docs/marketing.pdf','docs/youtube.pdf','docs/covid.pdf','docs/conflicto.pdf','docs/aprendizaje.pdf','counting-integers.bib']){const r=await page.request.get(base+'/'+file);const bytes=await r.body();if(r.status()!==200|| (file.endsWith('.pdf')&&bytes.subarray(0,5).toString()!=='%PDF-'))issues.push({download:file,status:r.status()});}
 fs.writeFileSync('output/auditoria/browser-results.json',JSON.stringify({base,results,issues},null,2));
 console.log('Issues:',JSON.stringify(issues));await browser.close();if(server)server.close();process.exitCode=issues.length?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
