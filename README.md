# Portafolio profesional de Luis Javier Rubio Hernández

Sitio público: https://luisjrubioh.github.io/
Repositorio: https://github.com/LuisJRubioH/LuisJRubioH.github.io

Portafolio estático en español: trayectoria y docencia, PyCode Platform, LevelUp-ELO, investigación LMS, seis casos de datos, investigación matemática, publicaciones, YouTube y currículum público.

## Desarrollo

```powershell
python scripts/build.py
python scripts/check.py
node preview.mjs
```

Abrir http://127.0.0.1:4173. Python genera los HTML desde `content/` y comprueba las rutas antes de publicar. No editar los HTML de `dist` directamente. Los CSS, JavaScript, imágenes y PDF de `dist` son recursos estáticos versionados que el generador conserva.

## Publicación

Cada push a `master` activa GitHub Actions: generación, comprobaciones, artefacto estático y despliegue Pages. No necesita backend. El repositorio ya tiene habilitado Pages con source GitHub Actions y `master` permitido en el entorno de publicación.

## Documentación

- [Arquitectura y mantenimiento](docs/ARQUITECTURA.md): instalación, fuentes, build, QA, despliegue y actualización de proyectos, publicaciones y CV.
- [Auditoría de cumplimiento](docs/AUDITORIA.md): comparación con el documento inicial y las instrucciones adicionales, estados y pendientes.
- [Observaciones metodológicas](content/observaciones.html): notas que acompañan los informes, publicadas en observaciones.html.

## Integridad del contenido

La ficha matemática conserva la autoría de Fabián Arias, Jerson Borja y Luis Rubio, la referencia Journal of Integer Sequences 22 (2019), artículo 19.6.7, y el DOI de arXiv claramente diferenciado. El build protege su contenido principal.

Los informes suministrados se conservan sin modificaciones. El CV es una nueva versión pública actualizada, sin teléfono personal. No se publica la tesis ni resultados inéditos. LevelUp-ELO se identifica como colaborativo. La formación de maestría figura en curso, con dos semestres aprobados de tres y finalización prevista en julio de 2027.

## Verificación opcional con navegador

```powershell
npm ci
node scripts/qa.cjs
node scripts/accessibility.cjs
```

Configurar `PLAYWRIGHT_MODULE` y `CHROMIUM_PATH` si no se usa el runtime local de la entrega. Las pruebas generan capturas e informes en `output/auditoria/`. Para regenerar el CV: `node scripts/qa.cjs --pdf`. La comprobación estática detecta cambios de su fuente sin regenerar el PDF.
