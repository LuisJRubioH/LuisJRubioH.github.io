const $=id=>document.getElementById(id),status=$('reader-status');
let number=1, zoom=1, version=0, searchSequence=0, started=false;
const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const registry=await fetch('documents.json').then(r=>{if(!r.ok)throw Error('Catálogo no disponible');return r.json()}).catch(()=>({}));
const key=new URLSearchParams(location.search).get('doc');
const doc=Object.hasOwn(registry,key) ? registry[key] : null;
if(doc){$('document-title').textContent=doc.title+(doc.note?' · '+doc.note:'');$('document-back').href=doc.back;$('reader-load').hidden=false;}
else status.textContent='Selecciona un documento disponible desde su ficha de investigación.';
const textCache=new Map();
async function textFor(n) {
  if (!textCache.has(n)) {
    const response = await fetch(`${doc.folder}/${n}.txt`);
    if (!response.ok) throw Error('Texto no disponible');
    textCache.set(n, await response.text());
  }
  return textCache.get(n);
}
function resize() {
  const width = Math.max(200, $('page-scroll').clientWidth - 22);
  $('pdf-sheet').style.width = Math.round(width * zoom) + 'px';
  $('zoom-out').disabled = zoom <= .5;
  $('zoom-in').disabled = zoom >= 2;
  $('zoom-value').value = Math.round(zoom * 100) + ' %';
}
async function goto(n) {
  const id = ++version;
  number = Math.max(1, Math.min(doc.pages, n || 1));
  status.textContent = 'Cargando página…';
  const image = new Image();
  image.id = 'page-image';
  image.alt = key === 'lms-parcial' ? 'Página original 12' : 'Página ' + number;
  image.draggable = false;
  image.src = `${doc.folder}/${number}.webp`;
  try {
    const [text] = await Promise.all([textFor(number), image.decode()]);
    if (id !== version) return;
    $('pdf-sheet').replaceChildren(image);
    $('page-text').textContent = text;
    $('page-number').value = number;
    $('page-prev').disabled = number === 1;
    $('page-next').disabled = number === doc.pages;
    resize();
    $('page-scroll').scrollTo(0,0);
    status.textContent = `Página ${number} de ${doc.pages}.`;
  } catch {
    if (id !== version) return;
    $('pdf-sheet').replaceChildren();
    $('page-text').textContent = '';
    status.textContent = 'No se pudo cargar la página. Vuelve a intentar la lectura.';
    $('reader-load').hidden = false;
  }
}
$('reader-load').onclick = () => {
  started = true;
  $('reader-load').hidden = true;
  $('reader-controls').hidden = false;
  $('page-count').textContent = 'de ' + doc.pages;
  $('page-number').max = doc.pages;
  $('document-outline').replaceChildren();
  for (const [title,n] of doc.outline) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = title + ' · ' + n;
    b.onclick = () => goto(n);
    $('document-outline').append(b);
  }
  goto(number);
  $('page-number').focus({preventScroll:true});
};
$('page-prev').onclick=()=>goto(number-1);$('page-next').onclick=()=>goto(number+1);$('page-number').onchange=()=>goto(parseInt($('page-number').value,10));
$('zoom-in').onclick=()=>{zoom=Math.min(2,zoom+.25);resize()};$('zoom-out').onclick=()=>{zoom=Math.max(.5,zoom-.25);resize()};
$('reader-search').onsubmit=async e=>{e.preventDefault();const query=normalize($('search-query').value.trim()),token=++searchSequence;if(!query)return;$('search-results').replaceChildren();$('search-status').textContent='Buscando…';let hits=0;try{for(let n=1;n<=doc.pages;n++){if((n-1)%6===0)await Promise.all(Array.from({length:Math.min(6,doc.pages-n+1)},(_,i)=>textFor(n+i)));const t=await textFor(n);if(token!==searchSequence)return;if(normalize(t).includes(query)){hits++;const b=document.createElement('button');b.type='button';b.textContent='Página '+n;b.onclick=()=>goto(n);$('search-results').append(b)}}$('search-status').textContent=hits?`${hits} páginas contienen «${$('search-query').value.trim()}».`:'No se encontraron coincidencias.';}catch{$('search-status').textContent='La búsqueda no pudo completarse.'}};
$('reader-fullscreen').onclick=async()=>{const r=$('reader');try{if(document.fullscreenElement)await document.exitFullscreen();else if(r.requestFullscreen)await r.requestFullscreen();else r.classList.toggle('reader-expanded')}catch{r.classList.toggle('reader-expanded')}updateFullscreen()};
function updateFullscreen(){$('reader-fullscreen').textContent=document.fullscreenElement||$('reader').classList.contains('reader-expanded')?'Salir de pantalla completa':'Pantalla completa';if(started)resize()}
document.addEventListener('fullscreenchange',updateFullscreen);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('reader').classList.contains('reader-expanded')){$('reader').classList.remove('reader-expanded');updateFullscreen()}});
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(started)resize()},150)});

$('search-query').addEventListener('input',()=>{if(!$('search-query').value){searchSequence++;$('search-results').replaceChildren();$('search-status').textContent='';}});
