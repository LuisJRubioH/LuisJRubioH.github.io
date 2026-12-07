# Portafolio de Luis Javier Rubio H.

Sitio estático preparado para GitHub Pages. El contenido está en `dist/index.html`.

## Publicación

1. Autenticar GitHub CLI con `gh auth login -h github.com`.
2. Crear o conectar el repositorio de GitHub y subir estos archivos.
3. En el repositorio, abrir **Settings → Pages → Build and deployment → Source** y seleccionar **GitHub Actions**.
4. Ejecutar el flujo **Publicar en GitHub Pages** desde **Actions**, o subir un cambio a `main` o `master`.

El flujo publica la carpeta `dist` y muestra la URL resultante en el entorno `github-pages`.
Para una página personal en la raíz del dominio, el repositorio debe llamarse `LuisJRubioH.github.io`.

Guía oficial: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Investigación

La portada organiza la investigación en matemáticas puras, ciencia de datos aplicada y publicaciones técnicas/divulgación. La ficha académica está en `dist/investigacion.html`; los estilos específicos, en `dist/research.css`; y las referencias descargables, en `dist/counting-integers.bib`.

El artículo de Fabián Arias, Jerson Borja y Luis Rubio está publicado en *Journal of Integer Sequences* 22 (2019), artículo 19.6.7, pp. 1–19. La ficha resume el PDF adjunto arXiv:1812.11599v2 (2019, 15 páginas), distingue ambas versiones y conserva el abstract del preprint. El DOI 10.48550/arXiv.1812.11599 corresponde al registro arXiv; no se encontró un DOI editorial independiente. Fuentes: https://cs.uwaterloo.ca/journals/JIS/VOL22/Borja/borja3.html y https://arxiv.org/abs/1812.11599.

### Desarrollo y actualización

Ejecutar `node preview.mjs` y abrir http://127.0.0.1:4173. No se necesita compilación: GitHub Pages publica los archivos estáticos de `dist`. MathJax 3.2.2 se carga desde jsDelivr únicamente en la ficha académica; requiere conexión. Sin JavaScript se conserva la notación LaTeX y el acceso a los PDF.

Para actualizar una publicación, editar su HTML, conservar la autoría y contrastar datos con la editorial. Mantener sincronizados el BibTeX visible y el archivo `.bib`. No asignar a una revista el DOI de un depósito. Los PDF originales se enlazan en sus fuentes y no se modifican.

La comprobación de esta actualización abarca la nueva sección, la ficha, sus fórmulas, referencias y rutas. No sustituye una auditoría de todos los proyectos y contenidos anteriores.
