// The parent case supplies a local report path, never a visitor-provided URL.
const $ = id => document.getElementById(id);
const viewport = $('page-scroll');
const fallback = window.frameElement.nextElementSibling;
const root = parent.document.documentElement;
const syncTheme = () => document.documentElement.dataset.theme = root.dataset.theme || 'light';
syncTheme();
const observer = new MutationObserver(syncTheme);
observer.observe(root, {attributes: true, attributeFilter: ['data-theme']});
addEventListener('pagehide', () => observer.disconnect());

let pdf, number = 1, zoom = 1, revision = 0;

function unavailable() {
  fallback.hidden = false;
  viewport.textContent = 'No se pudo mostrar el informe en esta página.';
}

async function showPage(n) {
  const current = ++revision;
  number = Math.min(pdf.numPages, Math.max(1, Math.trunc(n) || 1));
  $('page-number').value = number;
  $('prev').disabled = number === 1;
  $('next').disabled = number === pdf.numPages;
  viewport.setAttribute('aria-busy', 'true');
  try {
    const page = await pdf.getPage(number);
    if (current !== revision) return;
    const canvas = document.createElement('canvas');
    const size = page.getViewport({scale: 2});
    canvas.width = Math.ceil(size.width);
    canvas.height = Math.ceil(size.height);
    canvas.setAttribute('aria-label', 'Página ' + number + ' de ' + pdf.numPages);
    const [text] = await Promise.all([
      page.getTextContent(),
      page.render({canvasContext: canvas.getContext('2d'), viewport: size}).promise
    ]);
    if (current !== revision) return;
    canvas.textContent = text.items.map(item => item.str).join(' ');
    canvas.style.width = zoom * 100 + '%';
    viewport.replaceChildren(canvas);
    viewport.scrollTo(0, 0);
    fallback.hidden = true;
  } catch {
    if (current === revision) unavailable();
  } finally {
    if (current === revision) viewport.removeAttribute('aria-busy');
  }
}

function resize(delta) {
  zoom = Math.max(.5, Math.min(2, zoom + delta));
  $('zoom').value = zoom * 100 + ' %';
  $('in').disabled = zoom === 2;
  $('out').disabled = zoom === .5;
  const canvas = viewport.querySelector('canvas');
  if (canvas) canvas.style.width = zoom * 100 + '%';
}

try {
  const library = new URL('vendor/pdfjs/', import.meta.url);
  const pdfjs = await import(new URL('pdf.mjs', library));
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.mjs', library).href;
  pdf = await pdfjs.getDocument({
    url: new URL(document.body.dataset.pdf, document.baseURI).href,
    cMapUrl: library + 'cmaps/', cMapPacked: true,
    standardFontDataUrl: library + 'standard_fonts/', wasmUrl: library + 'wasm/'
  }).promise;
  $('page-number').max = pdf.numPages;
  $('count').textContent = 'de ' + pdf.numPages;
  $('prev').onclick = () => showPage(number - 1);
  $('next').onclick = () => showPage(number + 1);
  $('page-number').onchange = e => showPage(e.target.valueAsNumber);
  $('in').onclick = () => resize(.25);
  $('out').onclick = () => resize(-.25);
  document.querySelector('.reader-toolbar').hidden = false;
  await showPage(1);
} catch {
  unavailable();
}
