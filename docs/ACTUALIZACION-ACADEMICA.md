# Seguimiento de actualización académica — 8 de diciembre de 2026

Base: `474a9b8`. Punto de restauración local: `codex/pre-academic-update-2026-12-08`.

## Lista de seguimiento

- [x] 1. Auditoría inicial y punto de restauración.
- [x] 5. Ficha y CV reducidos al alcance general autorizado; fragmento pendiente de autorización.
- [ ] 2. Revisión del sistema de interacción existente.
- [ ] 3. Trabajos de grado anteriores y visor autorizado.
- [ ] 4. Trayectoria investigativa.
- [ ] 6. Actividades de RPubs sin duplicar Cali.
- [ ] 7. Conservación de contenido existente.
- [ ] 8. Accesibilidad, responsive y rendimiento.
- [ ] 9. Preparación para compartir en LinkedIn.
- [ ] 10. Pruebas y despliegue público verificado.
- [ ] 11. Informe y evidencias.

## Diagnóstico inicial

Sitio estático con 15 páginas. Fuentes editoriales en `content/`, generador en `scripts/build.py`, CSS/JS y recursos estáticos versionados en `dist/`. Workflow regenera y verifica antes de desplegar. Repositorio limpio, último despliegue exitoso y URL pública HTTP 200. Recorrido público de 15 páginas a 1440 y 390 px: sin errores; 62 expresiones matemáticas y descargas conservadas. 30 enlaces externos HTTP 200; LinkedIn responde 999 a automatización.

El sistema de botones ya implementa bordes finos, iconos, temas y foco; falta explicitar estado activo. El caso de Cali se ampliará dentro de una subsección académica, sin una segunda ficha duplicada. Las fichas actuales de LMS se reducirán al alcance divulgativo ahora autorizado.

## Hallazgo de privacidad y remediación propuesta

Tres commits anteriores (`fa9dfde`, `f05f939`, `05bb0f8`) contienen un enlace histórico a la investigación colaborativa en `dist/index.html`. No se reproduce aquí la dirección. El enlace no existe en la versión actual. El inventario del historial no contiene el PDF de esa investigación.

Se notificó al autor. Una eventual remediación requiere autorización expresa: respaldo privado, revisión de todas las referencias y artefactos, eliminación selectiva de la dirección en el historial con una herramienta de filtrado, publicación coordinada del historial revisado y revisión de cachés/copias con GitHub. No se ha reescrito el historial ni modificado la configuración del repositorio colaborativo. Eliminar el enlace de un commit no garantiza retirar copias externas.

Las capturas anteriores y resultados de la auditoría se conservan localmente en `output/actualizacion/antes/`; los documentos restringidos y análisis temporales permanecen fuera del sitio y del índice Git.
