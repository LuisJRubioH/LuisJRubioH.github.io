"""Generate static pages from versioned content; never access private source documents."""
from pathlib import Path
from html import escape as esc
from urllib.parse import urlsplit
import json, re

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
CONTENT = ROOT / 'content'
BASE = 'https://luisjrubioh.github.io/'
projects = json.loads((CONTENT/'projects.json').read_text(encoding='utf-8'))
pages = []

COUNTER = '<script data-goatcounter="https://luisrubio.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
EXTERNAL_EVENTS = {
    'linkedin.com': 'clic-linkedin',
    'github.com': 'clic-github',
    'youtube.com': 'clic-youtube',
    'youtu.be': 'clic-youtube',
}

def track_link(match):
    tag, href = match.group(0), match.group(1)
    url = urlsplit(href)
    event = EXTERNAL_EVENTS.get((url.hostname or '').removeprefix('www.'))
    if url.scheme == 'mailto':
        event = 'clic-correo'
    elif re.search(r'\sdownload(?:\s|=|>)', tag) and url.path.endswith('.pdf'):
        name = Path(url.path).stem
        event = 'descarga-cv' if name == 'cv-luis-rubio' else 'descarga-informe-' + name
    elif href == 'lector.html?doc=maestria':
        event = 'consulta-tesis'
    elif href == 'lector.html?doc=pregrado':
        event = 'consulta-pregrado'
    return tag[:-1] + f' data-goatcounter-click="{event}">' if event else tag

def write_page(name, markup):
    markup = re.sub(r'<a\s[^>]*?\bhref="([^"]+)"[^>]*>', track_link, markup)
    markup = markup.replace('</body>', COUNTER + '</body>')
    (DIST/name).write_text(markup, encoding='utf-8', newline='\n')

def header():
    return '''<a class="skip" href="#contenido">Saltar al contenido</a><header class="header wrap"><a class="brand" href="index.html" aria-label="Luis Javier Rubio Hernández, inicio"><span class="monogram">L<span>R</span></span><span>Luis Javier Rubio H.</span></a><nav aria-label="Navegación principal"><a href="trayectoria.html">Trayectoria</a><a href="plataformas.html">EdTech y LMS</a><a href="datos.html">Casos de datos</a><a href="investigacion-academica.html">Investigación</a><a href="publicaciones.html">Publicaciones y canal</a><a href="index.html#contacto">Contacto</a></nav><button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false">Modo oscuro</button></header>'''

def footer(homepage=False):
    identity = '<span>© 2026 Luis Javier Rubio Hernández</span><span>Matemáticas · Datos · Educación</span>'
    links = '<a href="cv.html">Currículum</a><a href="aprendizaje.html">Aprendizaje en abierto</a><a href="https://github.com/LuisJRubioH">GitHub ↗</a>'
    groups = f'<div>{identity}</div><div>{links}</div>' if homepage else identity + links
    return f'<footer class="wrap footer">{groups}</footer>'

def page(name, title, description, body):
    url = BASE + ('' if name == 'index.html' else name)
    head = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | Luis Javier Rubio Hernández</title><meta name="description" content="{esc(description, quote=True)}"><link rel="canonical" href="{url}"><meta property="og:title" content="{esc(title,quote=True)}"><meta property="og:description" content="{esc(description,quote=True)}"><meta property="og:type" content="website"><meta property="og:locale" content="es_CO"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}assets/portafolio-social.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><meta property="og:image:alt" content="Luis Javier Rubio Hernández"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}assets/portafolio-social.png"><meta name="theme-color" content="#101a29"><link rel="icon" href="favicon.svg" type="image/svg+xml">'''
    homepage = name == 'index.html'
    styles = ['home'] if homepage else ['styles', 'research', 'site']
    head += ''.join(f'<link rel="stylesheet" href="{sheet}.css">' for sheet in styles)
    head += '<script defer src="site.js"></script>'
    if name in ('trabajo-pregrado.html','tesis-matematicas.html'):
        head += r'''<script>window.MathJax={tex:{inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']]},options:{enableMenu:false}};</script><script defer src="vendor/mathjax/tex-chtml.js"></script>'''
    if not homepage:
        head += '<link rel="stylesheet" href="interactions.css"><script defer src="interactions.js"></script>'
    if name == 'cv.html':
        head += '<link rel="stylesheet" href="cv.css">'
    head += '</head><body>'
    write_page(name, head+header()+'<main id="contenido">'+body+'</main>'+footer(homepage)+'</body></html>')
    pages.append(url)

def tags(values):
    return '<div class="tags">'+''.join('<span>'+esc(v)+'</span>' for v in values)+'</div>'

def report_preview(project):
    if not project.get('pdf'):
        return ''
    title = esc('Informe: ' + project['title'], quote=True)
    url = esc(project['pdf'], quote=True)
    # Inline the reader shell so opening it does not count as another page visit.
    shell = (CONTENT/'report-reader.html').read_text(encoding='utf-8')
    shell = shell.replace('{{title}}', title).replace('{{pdf}}', url)
    return (f'<div class="report-preview"><iframe title="{title}" loading="lazy" '
            f'srcdoc="{esc(shell, quote=True)}"></iframe>'
            f'<a href="{url}" target="_blank" rel="noopener noreferrer" '
            f'data-goatcounter-click="consulta-informe-{esc(project["id"])}">Abrir el informe</a></div>')

def case_card(p, homepage=False):
    label = 'Leer caso de estudio' if homepage else 'Leer caso de estudio →'
    details = ''
    if p.get('activity'):
        details = '<p class="case-authors">'+esc(p['authors'])+'</p>'+tags(p['techniques'])+'<p>'+esc(' · '.join(p['tech'][:4]))+'</p><p>'+esc(p['findings'][0])+'</p><div class="project-links"><a href="'+p['report']+'" target="_blank" rel="noopener noreferrer">Consultar informe en RPubs <span class="sr-only">(nueva pestaña)</span></a></div>'
    return f'''<article class="tile"><a href="caso-{p['id']}.html" tabindex="-1" aria-hidden="true"><img src="assets/{p['id']}.webp" width="960" height="480" loading="lazy" alt=""></a><div class="tile-body"><p class="eyebrow">{esc(p['category'])}</p><h3><a href="caso-{p['id']}.html">{esc(p['title'])}</a></h3><p>{esc(p['summary'])}</p>{details}</div><div class="card-foot"><a class="text-link" href="caso-{p['id']}.html">{label}</a></div></article>'''

def software_card(slug,title,kind,summary):
    return f'''<article class="tile"><img class="screen" src="assets/{slug}.webp" width="1200" height="794" alt="Captura real de {title}" loading="lazy"><div class="tile-body"><p class="eyebrow">{kind}</p><h3><a href="plataformas.html#{slug}">{title}</a></h3><p>{summary}</p></div><div class="card-foot"><a class="text-link" href="plataformas.html#{slug}">Conocer plataforma y mi rol</a></div></article>'''

home = '''<section class="profile-hero wrap" id="inicio"><div><p class="eyebrow">Matemáticas · Datos · Educación</p><h1>Luis Javier<br>Rubio Hernández</h1><p class="identity-line">De las matemáticas a los datos.</p><p class="roles">Matemático · Data Science · AI &amp; EdTech</p><p class="intro">Soy matemático, magíster en Matemáticas y estudiante de Maestría en Ciencia de Datos. Conecto investigación, análisis y desarrollo de tecnología educativa para abordar problemas reales.</p><div class="actions"><a class="button" href="cv.html">Consultar mi currículum</a><a class="secondary" href="docs/cv-luis-rubio.pdf" download>Descargar PDF</a></div></div><figure class="portrait"><div class="portrait-frame"><img src="assets/luis-rubio.webp" width="700" height="700" fetchpriority="high" alt="Fotografía profesional de Luis Javier Rubio Hernández"></div><figcaption>Rigor para investigar.<br>Claridad para enseñar.<br>Curiosidad para construir.</figcaption></figure></section>
<div class="quick-band" id="formacion"><div class="wrap"><span><strong>Maestría en Ciencia de Datos · PUJ Cali</strong></span><span>2 de 3 semestres aprobados</span><span>Finalización prevista: julio de 2027</span><a href="trayectoria.html#formacion">Ver formación</a></div></div>
<section class="section slim wrap" id="proyectos"><div class="section-top"><p class="eyebrow">Proyectos destacados</p><h2>La teoría, puesta en práctica.</h2><p>Plataformas funcionales, investigación en desarrollo y casos de análisis. Cada ficha distingue mi participación, los resultados documentados y sus límites.</p></div><div class="grid-3">'''
home += software_card('pycode','PyCode Platform','Personal · Desarrollo continuo','Creador y desarrollador Full Stack. Una ruta desde fundamentos de programación hasta ciencia de datos e IA, con ejercicios y tutoría socrática.')
home += software_card('levelup','OULAD','Colaborativo · Desarrollo continuo','Desarrollador Full Stack y coordinador académico-pedagógico. Aprendizaje adaptativo y revisión del rigor matemático de los bancos de preguntas.')
home += '''<article class="tile"><div class="learning"><span>Enfoque</span><p>Analítica del aprendizaje · Aprendizaje automático · Educación</p></div><div class="tile-body"><p class="eyebrow">Maestría · Investigación en desarrollo</p><h3><a href="plataformas.html#lms">Abandono estudiantil en entornos LMS</a></h3><p>Una pregunta que nace de la docencia: cómo identificar señales tempranas de riesgo académico a partir de la participación y los datos educativos.</p><p>Proyecto colaborativo. La ficha pública no divulga resultados inéditos.</p></div><div class="card-foot"><a class="text-link" href="plataformas.html#lms">Leer enfoque de investigación</a></div></article>'''
home += '</div><div class="case-list">'
home += ''.join(case_card(p, homepage=True) for p in projects[:3])
home += '''</div><div class="project-links"><a href="datos.html">Ver todos los casos de análisis y ciencia de datos</a><a href="plataformas.html#ia">Cómo utilizo Claude Code y Codex</a></div></section>
<section class="research-overview" id="investigacion"><div class="wrap section slim"><div class="section-top"><p class="eyebrow">Investigación y publicaciones</p><h2>Un recorrido que mantiene el rigor.</h2><p>De la investigación matemática formal a la aplicación de la estadística y la inteligencia artificial, con espacio para comunicar lo aprendido.</p></div><div class="three-lines"><article><h3>Investigación en matemáticas puras</h3><p>Trabajos de grado en métodos variacionales y puntos fijos en espacios asimétricos.</p><p><em>Counting Integers Representable as Images of Polynomials Modulo n.</em></p><p>Fabián Arias, Jerson Borja y Luis Rubio. <cite>Journal of Integer Sequences</cite>, 22 (2019), artículo 19.6.7.</p><a class="text-link" href="investigacion-academica.html#puras">Trabajos de grado y artículo científico</a></article><article><h3>Investigación aplicada en ciencia de datos</h3><p>Predicción temprana del abandono en LMS, con atención al significado del evento, la información disponible y la lectura educativa del riesgo.</p><a class="text-link" href="plataformas.html#lms">Investigación de maestría</a></article><article><h3>Publicaciones técnicas y divulgación científica</h3><p>Fundamentos matemáticos del aprendizaje automático, narrativas de datos y vídeos educativos. Materiales diferenciados de los artículos académicos.</p><a class="text-link" href="publicaciones.html">Publicaciones y canal de YouTube</a></article></div></div></section>
<section class="wrap section slim" id="aprendizaje"><div class="section-top"><p class="eyebrow">Aprendizaje en abierto</p><h2>Comprender. Explicar. Compartir.</h2><p>Comparto recursos digitales, notebooks y el canal Matemáticas para ciencias e ingenierías.</p></div><div class="project-links"><a href="trayectoria.html#competencias">Competencias</a><a href="publicaciones.html#youtube">YouTube y HeyGen</a><a href="aprendizaje.html">Materiales abiertos</a></div></section>
<section class="contact wrap" id="contacto"><div><p class="eyebrow">Contacto profesional</p><h2>Conversemos sobre<br>el próximo problema.</h2><p>Docencia, análisis de datos, investigación aplicada y tecnología educativa.</p><div class="project-links"><a href="mailto:luisjrubioh@gmail.com">luisjrubioh@gmail.com</a><a href="https://github.com/LuisJRubioH">GitHub ↗</a><a href="https://www.youtube.com/channel/UC398W-uRKG3GmPpds7pQdoQ">Canal de YouTube ↗</a><a href="https://www.facebook.com/profile.php?id=61597176757176">Facebook ↗</a><a href="https://www.linkedin.com/in/luis-javier-rubio-h-039a06361">Conectar en LinkedIn ↗</a></div></div></section>'''
page('index.html','Matemáticas, datos y tecnología educativa','Luis Javier Rubio Hernández: matemático, estudiante de Ciencia de Datos y desarrollador de proyectos de IA y EdTech.',home)

for name,title,description in [
 ('investigacion-academica','Trayectoria investigativa','Trabajos de grado, artículo científico y continuidad hacia la ciencia de datos.'),
 ('tesis-matematicas','Puntos fijos en espacios asimétricos','Tesis de Matemáticas de Luis Javier Rubio Hernández, Universidad de Córdoba, 2022.'),
 ('trabajo-pregrado','Métodos variacionales y problemas de frontera','Trabajo de Matemáticas de Luis Javier Rubio Hernández, Universidad de Córdoba, 2018.'),
 ('lector','Consulta de documentos académicos','Visor de lectura de los documentos académicos autorizados.'),
 ('trayectoria','Trayectoria y competencias','Formación y competencias de Luis Javier Rubio Hernández.'),
 ('plataformas','PyCode, OULAD e investigación LMS','Proyectos educativos, roles, tecnologías, desarrollo asistido por IA e investigación de maestría en curso.'),
 ('publicaciones','Publicaciones técnicas y canal de YouTube','Fundamentos del aprendizaje automático, divulgación matemática, canal Matemáticas para ciencias e ingenierías y nuevos formatos con HeyGen.'),
 ('cv','Currículum público','Currículum actualizado de Luis Javier Rubio Hernández, con formación, docencia, proyectos y publicaciones.'),
 ('observaciones','Observaciones metodológicas','Alcance y limitaciones de los informes incluidos en el portafolio.')]:
    page(name+'.html',title,description,(CONTENT/(name+'.html')).read_text(encoding='utf-8'))

body='''<div class="wrap"><div class="page-intro"><p class="eyebrow">OCHO CASOS DE ESTUDIO</p><h1>Proyectos de análisis<br>y ciencia de datos.</h1><p>Preguntas, decisiones y resultados: gráficos originales, fuentes, metodología y limitaciones. Los trabajos académicos y personales se identifican explícitamente.</p></div><nav class="mini-links" aria-label="Grupos de proyectos"><a href="#analisis">Análisis y narrativas de datos</a><a href="#actividades">Actividades académicas de estadística</a></nav><section id="analisis" class="section slim"><h2>Análisis y narrativas de datos</h2><div class="grid-3">'''+''.join(case_card(p) for p in projects if not p.get('activity'))+'''</div></section><section id="actividades" class="section slim"><h2>Modelos Estadísticos para la Toma de Decisiones</h2><p>Maestría en Ciencia de Datos · Pontificia Universidad Javeriana Cali. Tres actividades en su orden original. Denominación del curso verificada en los encabezados de los informes.</p><div class="grid-3">'''+''.join(case_card(p) for p in sorted([p for p in projects if p.get('activity')],key=lambda p:p['activity']))+'''</div></section><p class="status-note" style="margin:30px 0 55px">Los informes originales se conservan sin cambios. Las fichas incorporan una lectura crítica de su alcance. <a href="observaciones.html">Consultar observaciones metodológicas →</a></p></div>'''
page('datos.html','Proyectos de análisis y ciencia de datos','Ocho casos: cinco análisis de datos y tres actividades académicas de estadística publicadas en RPubs.',body)
for p in projects:
    body=f'''<div class="wrap"><div class="page-intro"><p class="eyebrow">{esc(p['category'])}</p><h1>{esc(p['title'])}</h1><p>{esc(p['summary'])}</p></div><nav class="mini-links" aria-label="En este caso"><a href="datos.html">← Todos los casos</a><a href="#metodo">Metodología</a><a href="#resultados">Resultados</a><a href="#limites">Limitaciones</a><a href="#fuentes">Informe y código</a></nav><div class="reading"><figure><img src="assets/{p['id']}.webp" width="960" height="480" alt="{esc(p['caption'],quote=True)}"><figcaption>{esc(p['caption'])}</figcaption></figure><section><h2>Contexto y motivación</h2><p>{esc(p['context'])}</p><h3>Problema abordado</h3><p>{esc(p['problem'])}</p><h3>Objetivo</h3><p>{esc(p['objective'])}</p></section><section><h2>Fuente y dimensiones de los datos</h2><p>{esc(p['source'])}</p><div class="callout"><p>{esc(p['dimensions'])}</p></div></section><section id="metodo"><h2>Metodología</h2><ol>'''
    if p.get('pdf'):
        body=body.replace('<div class="reading">','<div class="reading">'+report_preview(p),1)
    if p.get('authors'):
        body=body.replace('<h2>Contexto y motivación</h2>','<h2>Contexto y motivación</h2><p><strong>Autoría:</strong> '+esc(p['authors'])+'.<br><strong>Fecha:</strong> '+esc(p['date'])+'.</p>')
    body+=''.join('<li>'+esc(v)+'</li>' for v in p['methods'])+'</ol><h3>Tecnologías y herramientas</h3>'+tags(p['tech'])+'</section><section id="resultados"><h2>Principales hallazgos</h2><ul>'
    body+=''.join('<li>'+esc(v)+'</li>' for v in p['findings'])+f'''</ul></section><section id="limites"><h2>Limitaciones e interpretación</h2><p>{esc(p['limits'])}</p><a href="observaciones.html#{p['id']}">Notas de revisión metodológica →</a><h3>Competencias demostradas</h3><p>{esc(p['skills'])}</p></section><section id="fuentes"><h2>Informe y materiales</h2><div class="project-links">'''
    if p.get('notebook'): body+=f'<a href="https://github.com/LuisJRubioH/Proyectos-Portafolio/blob/main/noteboks/{p["notebook"]}">Notebook complementario ↗</a>'
    if p.get('report'): body+=f'<a href="{p["report"]}" target="_blank" rel="noopener noreferrer">Consultar informe en RPubs <span class="sr-only">(nueva pestaña)</span> ↗</a>'
    body+='</div></section><p><a href="datos.html">← Volver a los casos</a></p></div></div>'
    page('caso-'+p['id']+'.html',p['title'],p['summary'],body)

learning='<div class="wrap page-intro"><p class="eyebrow">RECURSOS Y PRÁCTICA</p><h1>Aprendizaje en abierto.</h1></div>'+(CONTENT/'learning.html').read_text(encoding='utf-8')
page('aprendizaje.html','Aprendizaje en abierto','Notebooks, programación, visualizaciones matemáticas y proyectos en desarrollo.',learning)

# Preserve the complete mathematical research main element from the verified source.
research=(CONTENT/'research.html').read_text(encoding='utf-8')
research=re.sub(r'<header class="header wrap">.*?</header>',header().split('</a>',1)[1],research,count=1,flags=re.S)
research=research.replace('</head>','<link rel="canonical" href="'+BASE+'investigacion.html"><meta property="og:url" content="'+BASE+'investigacion.html"><meta property="og:image" content="'+BASE+'assets/portafolio-social.png"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="site.css"><script defer src="site.js"></script></head>')
research=research.replace('</head>','<meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+BASE+'assets/portafolio-social.png"></head>')
research=research.replace('</head>','<link rel="stylesheet" href="interactions.css"><script defer src="interactions.js"></script></head>')
write_page('investigacion.html', research);pages.append(BASE+'investigacion.html')

(DIST/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in pages)+'</urlset>',encoding='utf-8')
(DIST/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+BASE+'sitemap.xml\n',encoding='utf-8')
(DIST/'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#101a29"/><text x="9" y="45" fill="#81dfc2" font-family="sans-serif" font-size="36" font-weight="bold">LR</text></svg>',encoding='utf-8')
(DIST/'.nojekyll').touch()
print(f'Generated {len(pages)} pages, sitemap and robots.txt.')

(DIST/'documents.json').write_text((CONTENT/'documents.json').read_text(encoding='utf-8'),encoding='utf-8')
