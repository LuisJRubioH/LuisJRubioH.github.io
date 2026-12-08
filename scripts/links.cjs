const fs=require('fs');
const {request}=require(process.env.PLAYWRIGHT_MODULE || 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
(async()=>{
const urls=[...new Set(fs.readdirSync('dist').filter(f=>f.endsWith('.html')).flatMap(f=>[...fs.readFileSync('dist/'+f,'utf8').matchAll(/href="(https?:[^"#]+)[^"]*"/g)].map(m=>m[1].replaceAll('&amp;','&'))))].filter(u=>!u.startsWith('https://luisjrubioh.github.io'));
const api=await request.newContext({ignoreHTTPSErrors:false});const results=[];
for(let i=0;i<urls.length;i+=4)await Promise.all(urls.slice(i,i+4).map(async url=>{let row;try{const r=await api.get(url,{timeout:25000});row={url,status:r.status()};}catch(e){row={url,error:e.message.split('\n')[0]};}results.push(row);console.log(JSON.stringify(row));}));
fs.writeFileSync('output/auditoria/external-links.json',JSON.stringify(results,null,2));await api.dispose();
})();
