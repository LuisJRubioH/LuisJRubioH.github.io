const $=id=>document.getElementById(id),status=$('reader-status');
let pdf,lib,doc,number=1,zoom=1,sequence=Promise.resolve(),searchSequence=0;
const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const registry=await fetch('documents.json').then(r=>{if(!r.ok)throw Error('Catálogo no disponible');return r.json()}).catch(()=>({}));
doc=registry[new URLSearchParams(location.search).get('doc')];
if(doc){$('document-title').textContent=doc.title+(doc.note?' · '+doc.note:'');$('document-back').href=doc.back;$('reader-load').hidden=false;}
else status.textContent='Selecciona un documento disponible desde su ficha de investigación.';
const textCache=new Map();
async function textFor(n){if(!textCache.has(n)){const p=await pdf.getPage(n),t=await p.getTextContent();textCache.set(n,t.items.map(i=>i.str).join(' '));}return textCache.get(n);}
function render(){sequence=sequence.catch(()=>{}).then(async()=>{
 const n=number,p=await pdf.getPage(n),base=p.getViewport({scale:1});
 const fit=Math.max(200,$('page-scroll').clientWidth-22)/base.width,v=p.getViewport({scale:fit*zoom}),ratio=Math.min(devicePixelRatio||1,2);
 const c=$('pdf-canvas'),sheet=$('pdf-sheet');c.width=Math.floor(v.width*ratio);c.height=Math.floor(v.height*ratio);c.style.width=v.width+'px';c.style.height=v.height+'px';sheet.style.width=v.width+'px';sheet.style.height=v.height+'px';sheet.style.setProperty('--total-scale-factor',v.scale);sheet.style.setProperty('--scale-factor',v.scale);
 $('pdf-text').replaceChildren();await p.render({canvasContext:c.getContext('2d'),viewport:v,transform:ratio===1?null:[ratio,0,0,ratio,0,0]}).promise;
 const t=await p.getTextContent();await new lib.TextLayer({textContentSource:t,container:$('pdf-text'),viewport:v}).render();
 textCache.set(n,t.items.map(i=>i.str).join(' '));$('page-text').textContent=textCache.get(n);
 $('page-number').value=n;$('page-prev').disabled=n===1;$('page-next').disabled=n===pdf.numPages;$('zoom-out').disabled=zoom<=.5;$('zoom-in').disabled=zoom>=2;
 $('zoom-value').value=Math.round(zoom*100)+' %';status.textContent=`Página ${n} de ${pdf.numPages}.`;
 }).catch(e=>{status.textContent='No se pudo representar la página. Intenta iniciar de nuevo la lectura.';console.error(e)});return sequence;}
function goto(n){number=Math.max(1,Math.min(pdf.numPages,n||1));return render();}
$('reader-load').addEventListener('click',async()=>{
 $('reader-load').disabled=true;status.textContent='Cargando documento…';
 try{
 lib=await import('./vendor/pdfjs/pdf.mjs');lib.GlobalWorkerOptions.workerSrc='vendor/pdfjs/pdf.worker.mjs';
 pdf=await lib.getDocument({url:doc.url,cMapUrl:'vendor/pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'vendor/pdfjs/standard_fonts/',wasmUrl:'vendor/pdfjs/wasm/',isEvalSupported:false}).promise;
 $('page-count').textContent='de '+pdf.numPages;$('page-number').max=pdf.numPages;$('reader-controls').hidden=false;$('reader-load').hidden=true;
 for(const [title,n] of doc.outline){const b=document.createElement('button');b.type='button';b.textContent=title+' · '+n;b.addEventListener('click',()=>goto(n));$('document-outline').append(b)}
 await render();$('page-number').focus({preventScroll:true});
 }catch(e){status.textContent='No se pudo cargar el documento. Comprueba la conexión y vuelve a intentarlo.';$('reader-load').disabled=false;}
});
$('page-prev').onclick=()=>goto(number-1);$('page-next').onclick=()=>goto(number+1);$('page-number').onchange=()=>goto(parseInt($('page-number').value,10));
$('zoom-in').onclick=()=>{zoom=Math.min(2,zoom+.25);render()};$('zoom-out').onclick=()=>{zoom=Math.max(.5,zoom-.25);render()};
$('reader-search').onsubmit=async e=>{e.preventDefault();const query=normalize($('search-query').value.trim()),token=++searchSequence;if(!query)return;$('search-results').replaceChildren();$('search-status').textContent='Buscando…';let hits=0;try{for(let n=1;n<=pdf.numPages;n++){const t=await textFor(n);if(token!==searchSequence)return;if(normalize(t).includes(query)){hits++;const b=document.createElement('button');b.type='button';b.textContent='Página '+n;b.onclick=()=>goto(n);$('search-results').append(b)}}$('search-status').textContent=hits?`${hits} páginas contienen «${$('search-query').value.trim()}».`:'No se encontraron coincidencias.';}catch{$('search-status').textContent='La búsqueda no pudo completarse.'}};
$('reader-fullscreen').onclick=async()=>{const r=$('reader');try{if(document.fullscreenElement)await document.exitFullscreen();else if(r.requestFullscreen)await r.requestFullscreen();else r.classList.toggle('reader-expanded')}catch{r.classList.toggle('reader-expanded')}updateFullscreen()};
function updateFullscreen(){$('reader-fullscreen').textContent=document.fullscreenElement||$('reader').classList.contains('reader-expanded')?'Salir de pantalla completa':'Pantalla completa';if(pdf)render()}
document.addEventListener('fullscreenchange',updateFullscreen);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('reader').classList.contains('reader-expanded')){$('reader').classList.remove('reader-expanded');updateFullscreen()}});
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(pdf)render()},150)});

$('search-query').addEventListener('input',()=>{if(!$('search-query').value){searchSequence++;$('search-results').replaceChildren();$('search-status').textContent='';}});
