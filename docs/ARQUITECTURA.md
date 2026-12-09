# Arquitectura y mantenimiento

## Sistema visual de elementos interactivos

`dist/interactions.css` centraliza los colores de controles por tema, bordes de 1 px, radios de 7 px, estados hover/focus, objetivos táctiles de 44 px en móvil y la preferencia de movimiento reducido. Se carga después de los estilos existentes en todas las páginas desde `scripts/build.py`.

Las acciones agrupadas usan contornos discretos; `.ui-primary` reserva un fondo suavemente tintado para abrir plataformas. La navegación y los enlaces dentro de párrafos mantienen su propia jerarquía. Los acentos corporativos solo colorean los iconos.

`dist/interactions.js` añade SVG decorativos y flechas externas, sin cambiar destinos ni comportamiento nativo de los enlaces. Sin JavaScript siguen funcionando la navegación y las descargas, con los estilos CSS básicos. Los iconos no se anuncian a lectores de pantalla ni aparecen al imprimir el CV. `site.js` evita transiciones de contraste durante el cambio de tema.

Para añadir otra plataforma, ampliar el mapa de iconos y la clasificación por hostname en `interactions.js`; usar variables de tema en CSS. No añadir colores corporativos al fondo de los botones.

El portafolio es un sitio estático multipágina. Conserva la identidad CSS original y añade una extensión para las nuevas páginas. No se requiere React, base de datos ni backend en GitHub Pages.

## Fuentes y salida

- `content/projects.json`: ocho casos de datos; contenido estructurado, enlaces, hallazgos y límites.
- `content/trayectoria.html`, `plataformas.html`, `publicaciones.html`, `cv.html`, `observaciones.html`: contenido editorial.
- `content/learning.html`: sección heredada de materiales abiertos.
- `content/research.html`: fuente verificada de la ficha matemática; el contenido principal se conserva exactamente.
- `scripts/build.py`: portada, cabecera, pie, composición de páginas, sitemap, robots y favicon.
- `dist/*.html`, `sitemap.xml`, `robots.txt`, `favicon.svg`: salida generada. No editar estos HTML directamente.
- `dist/styles.css`, `research.css`, `site.css`, `site.js`: fuentes estáticas versionadas. El generador no las modifica.
- `dist/assets/`: fotografía, logo, capturas públicas y figuras de los documentos en WebP.
- `dist/docs/`: PDF propios suministrados sin modificaciones y un CV público nuevo. Incluye únicamente los dos trabajos anteriores autorizados. No contiene el documento de la investigación actual ni archivos de datos de esa investigación.
- `scripts/check.py`: rutas/archivos/anclas, metadatos, contenido requerido, integridad de la ficha matemática y actualización del CV.

## Generar y previsualizar

Requisitos mínimos: Python 3.12 y Node.js. La generación no necesita paquetes Python externos.

```powershell
python scripts/build.py
python scripts/check.py
node preview.mjs
```

Abrir http://127.0.0.1:4173. El servidor admite HTML, CSS, JavaScript, imágenes, PDF y BibTeX. Las páginas usan rutas relativas y funcionan tanto desde portada como al recargar una URL secundaria.

## Agregar proyectos

Editar `content/projects.json`, adjuntar la figura y el informe en las carpetas estáticas, y ejecutar el build. El esquema exige contexto, problema, objetivo, fuente, dimensiones, metodología, resultados, limitaciones, competencias y pie de figura. Confirmar autoría, estado y acceso público de los enlaces. Si cambia el número de casos, actualizar la portada y la comprobación de ocho registros en `scripts/check.py`.

Para nuevas plataformas, editar `content/plataformas.html` y el bloque de portada de `scripts/build.py`. No atribuir a una persona aportes del equipo ni copiar métricas del README como evidencia de eficacia educativa.

## Actualizar publicaciones y vídeos

Editar `content/publicaciones.html`. Verificar título y miniatura con YouTube. Para los vídeos aún programados, conservar la referencia temporal o retirarla cuando se hayan publicado. Los datos históricos del canal se mantienen en su caso, separados del estado actual del canal.

La ficha matemática se edita en `content/research.html`, no en el HTML generado. Mantener sincronizadas las referencias visibles y `dist/counting-integers.bib`. El DOI del depósito no se convierte en DOI editorial.

## Actualizar el currículum

Editar `content/cv.html` y, si corresponde, `content/trayectoria.html`. Regenerar HTML y producir el PDF con Chromium:

```powershell
python scripts/build.py
node scripts/qa.cjs --pdf
python scripts/check.py
```

`qa.cjs` usa Playwright y Chromium; permite indicar rutas mediante `PLAYWRIGHT_MODULE` y `CHROMIUM_PATH`. Los valores predeterminados corresponden al entorno local utilizado en la entrega. El script guarda la huella de la fuente en `content/cv-pdf.sha256`; el check falla si se modifica el CV sin regenerar el PDF. Inspeccionar las dos páginas renderizadas antes de publicar. No incorporar teléfono, domicilio, identificación o datos de estudiantes sin una decisión explícita.

## Pruebas visuales y accesibilidad

```powershell
npm ci
node scripts/qa.cjs
node scripts/accessibility.cjs
```

`npm ci` instala axe-core para QA, no para el sitio. Configurar las rutas Playwright/Chromium si se ejecuta en otro equipo. `SITE_URL` cambia la prueba del servidor local a la versión pública. Se generan capturas e informes en `output/auditoria/`, que se conservan como entrega local y no se suben al sitio. La auditoría axe no sustituye pruebas humanas con tecnologías de asistencia.

## Despliegue

El workflow `.github/workflows/pages.yml` se activa al publicar en `master` o `main`; genera las páginas, ejecuta comprobaciones, empaqueta `dist` y despliega con GitHub Pages. En el repositorio actual el entorno `github-pages` permite `master`, la rama efectiva del proyecto. Confirmar éxito de Actions y la URL pública tras cada cambio.

MathJax 3.2.2 se carga únicamente en la ficha matemática desde jsDelivr. El resto de la estructura y el contenido están disponibles sin JavaScript; el script local solo controla el tema. Las miniaturas de YouTube se sirven desde su dominio oficial, sin reproducción automática ni iframes de vídeo.


## Biblioteca académica y privacidad

Las fichas están en `content/trabajo-pregrado.html`, `tesis-matematicas.html` e `investigacion-academica.html`. `content/documents.json` es la lista cerrada de documentos consultables; `lector.html?doc=pregrado` y `lector.html?doc=maestria` son las rutas del visor. El parámetro no acepta URLs arbitrarias.

`dist/reader.mjs` y `reader.css` son fuentes estáticas. PDF.js 6.5.438 se carga al pulsar «Iniciar lectura», nunca desde la portada. Se usa un worker local, canvas, capa de texto y texto extraído complementario. El índice de lectura se transcribe del documento con números de página física; no se alteran los originales. No hay controles de descarga ni impresión, sin prometer impedir recuperar un PDF público.

`content/document-integrity.json` fija las huellas de los dos PDF autorizados; `restricted-hashes.json` impide desplegar los originales restringidos. Antes de añadir otro documento debe revisarse su contenido y autorización: una huella no detecta todas las transformaciones o filtraciones posibles. La investigación colaborativa actual ofrece su ficha general y un fragmento autorizado: la página física 12, almacenada como PDF independiente de una página. Cualquier ampliación requiere una nueva autorización. No usar CSS para esconder páginas.

`dist/vendor/` contiene PDF.js 6.5.438 y MathJax 3.2.2 con sus licencias, correspondientes a las versiones exactas de package-lock.json. Son recursos locales versionados; GitHub Actions no necesita descargarlos. MathJax se solicita solo desde las tres fichas matemáticas. Revisar las versiones y volver a probar los visores al actualizar proveedores.

## Nuevas pruebas y vista social

`node scripts/reader-qa.cjs` comprueba los dos visores a 320, 390, 768, 1024 y 1440 px. `scripts/accessibility.cjs` incluye etiquetas WCAG 2.2 AA; las comprobaciones automáticas no constituyen una certificación completa de accesibilidad.

`node scripts/social-preview.cjs` genera la imagen social de 1200 × 627 con fotografía y capturas reales. Guarda una copia local para LinkedIn y una captura horizontal del sitio. No publica en redes. Open Graph y Twitter Cards se generan desde build.py para todas las páginas, incluida la ficha científica conservada.

Las evidencias de esta actualización se encuentran en `output/actualizacion/` y `output/auditoria/` (ignoradas por Git). Los enlaces de RPubs de las tres actividades se abren en una pestaña nueva con `rel="noopener noreferrer"`; la actividad 1 actualiza el caso Cali existente.

`node scripts/fragment-qa.cjs` verifica el documento `lms-parcial`: una página, navegación limitada físicamente a esa página, búsqueda, zoom, accesibilidad y ausencia de controles de descarga o impresión.
