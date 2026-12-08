# Seguimiento de actualización académica — 8 de diciembre de 2026

Base: `474a9b8`. Punto de restauración local: `codex/pre-academic-update-2026-12-08`.

## Lista de seguimiento

- [x] 1. Auditoría inicial y punto de restauración.
- [x] 5. Ficha y CV reducidos al alcance general autorizado; fragmento pendiente de autorización.
- [x] 2. Revisión del sistema de interacción existente.
- [x] 3. Trabajos de grado anteriores y visor autorizado.
- [x] 4. Trayectoria investigativa.
- [x] 6. Actividades de RPubs sin duplicar Cali.
- [x] 7. Conservación de contenido existente.
- [x] 8. Accesibilidad, responsive y rendimiento.
- [x] 9. Preparación para compartir en LinkedIn.
- [ ] 10. Pruebas y despliegue público verificado.
- [ ] 11. Informe y evidencias.

## Diagnóstico inicial

Sitio estático con 15 páginas. Fuentes editoriales en `content/`, generador en `scripts/build.py`, CSS/JS y recursos estáticos versionados en `dist/`. Workflow regenera y verifica antes de desplegar. Repositorio limpio, último despliegue exitoso y URL pública HTTP 200. Recorrido público de 15 páginas a 1440 y 390 px: sin errores; 62 expresiones matemáticas y descargas conservadas. 30 enlaces externos HTTP 200; LinkedIn responde 999 a automatización.

El sistema de botones ya implementa bordes finos, iconos, temas y foco; falta explicitar estado activo. El caso de Cali se ampliará dentro de una subsección académica, sin una segunda ficha duplicada. Las fichas actuales de LMS se reducirán al alcance divulgativo ahora autorizado.

## Hallazgo de privacidad y remediación propuesta

Tres commits anteriores (`fa9dfde`, `f05f939`, `05bb0f8`) contienen un enlace histórico a la investigación colaborativa en `dist/index.html`. No se reproduce aquí la dirección. El enlace no existe en la versión actual. El inventario del historial no contiene el PDF de esa investigación.

Se notificó al autor. Una eventual remediación requiere autorización expresa: respaldo privado, revisión de todas las referencias y artefactos, eliminación selectiva de la dirección en el historial con una herramienta de filtrado, publicación coordinada del historial revisado y revisión de cachés/copias con GitHub. No se ha reescrito el historial ni modificado la configuración del repositorio colaborativo. Eliminar el enlace de un commit no garantiza retirar copias externas.

Las capturas anteriores y resultados de la auditoría se conservan localmente en `output/actualizacion/antes/`; los documentos restringidos y análisis temporales permanecen fuera del sitio y del índice Git.


## Implementación y comprobaciones locales

- 21 páginas generadas; ocho casos únicos. Las cinco fichas previas distintas de Cali se mantienen idénticas en sus datos; Cali se amplía como actividad 1 sin duplicarlo.
- Tres actividades de **Modelos Estadísticos para la Toma de Decisiones**, nombre que consta en los informes, en orden 1–3. Las actividades 2 y 3 acreditan a Oriana Giraldo Arcia y Luis Javier Rubio Hernández. Los gráficos proceden de los informes, no de datos simulados nuevos.
- Dos fichas de trabajos de grado con portadas reales, resumen, método, resultados, referencias y visor. El nuevo PDF de Matemáticas suministrado por el autor el 8 de diciembre resuelve el bloqueo por firmas: 75 páginas sin firmas ni anotaciones; las páginas 3–75 coinciden visualmente con la versión anterior. La portada de esta versión fecha el trabajo el 22 de septiembre de 2022. Se publica ese archivo sin alterar sus bytes. Pregrado: original de 58 páginas, también sin cambios.
- PDF.js 6.5.438 local y carga bajo demanda. Navegación, zoom, búsqueda, índice y pantalla completa probados a 320, 390, 768, 1024 y 1440 px. Sin botones de descarga o impresión, sin promesas de impedir la copia.
- El artículo en JIS conserva su elemento principal idéntico al commit anterior. MathJax 3.2.2 se sirve localmente; 62 expresiones del artículo y siete de las nuevas fichas representadas sin errores.
- Navegación y controles sutiles conservados, con estado activo y foco visible. La revisión de interacción comprueba hover, foco, movimiento reducido y acciones móviles de 44 px.
- Revisión automática de 21 páginas × 2 tamaños × 2 temas: cero infracciones detectadas con etiquetas WCAG 2.2 AA. No equivale a una certificación exhaustiva de accesibilidad; el texto extraído de PDF conserva las limitaciones del documento original.
- Pruebas de 21 páginas a 1440 y 390 px sin errores JavaScript, imágenes rotas o desbordamientos; portada adicional a 320 y 768 px. Fuentes, anclas, integridad de PDF, CV y metadatos comprobados.
- Open Graph y tarjetas sociales en las 21 páginas. Imagen real de 1200 × 627, fotografía y capturas de PyCode y LevelUp; captura horizontal del sitio. No se publica en LinkedIn.
- Enlaces externos: 32 respuestas HTTP 200 y LinkedIn HTTP 999 por bloqueo automatizado. Los errores DNS iniciales de otros tres enlaces desaparecieron al reintentarlos. Ambos títulos, miniaturas y nombre de canal verificados con YouTube oEmbed.

## Privacidad actual

Los archivos fuente y artefactos actuales no contienen la dirección histórica restringida. Ninguno de los nueve PDF públicos corresponde al documento completo de la investigación en desarrollo; las huellas de originales restringidos no aparecen en el despliegue. No se han añadido notebooks, scripts, datos ni resultados inéditos de esa investigación. Los scripts públicos de este repositorio son exclusivamente del portafolio y sus pruebas.

La selección propuesta para vista parcial de LMS (página física 12) permanece solo local y pendiente de aprobación del autor y autorización de los participantes. No se ha generado ni publicado un PDF de ese fragmento. La portada y el resumen del documento actual se excluyeron por contener identificadores, contactos o resultados. La entrega de la versión sin firmas corresponde a la tesis anterior de Matemáticas y no autoriza el documento actual de Ciencia de Datos.

La remediación del enlace histórico sigue pendiente de autorización expresa. No se ha reescrito Git ni se ha actuado sobre el repositorio colaborativo original.
