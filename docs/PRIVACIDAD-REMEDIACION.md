# Fragmento autorizado y saneamiento del historial

El usuario autorizó mostrar exclusivamente la página física 12 de la investigación colaborativa en desarrollo y retirar del historial público del portafolio el enlace antiguo al repositorio de esa investigación.

Se creó un PDF independiente de una página, titulado «Vista parcial de una investigación en desarrollo». Se comprobó que su texto y representación visual coinciden con la página autorizada y que no contiene adjuntos. El documento completo y los resultados inéditos no se incorporan al sitio. La autoría compartida se conserva.

El visor se verificó a 1440 y 390 píxeles, en ambos temas, incluyendo búsqueda, zoom, controles de página y accesibilidad automatizada, sin incidencias detectadas.

Antes de sanear el historial se creó y verificó un respaldo privado en `output/privado/`, excluido de Git. La limpieza se realizó en una copia aislada de la rama pública: 509 objetos alcanzables y 10 versiones de PDF inspeccionados, sin coincidencias con la dirección restringida o el nombre del antiguo repositorio. El árbol de archivos al final del historial saneado coincide con el original anterior a esta actualización.

La publicación sustituye únicamente la rama `master` del portafolio, con protección frente a cambios concurrentes. No modifica el repositorio original de la investigación. Las referencias locales de respaldo no se publican.

La reescritura elimina la referencia del historial alcanzable de la rama publicada; no garantiza la eliminación de copias externas ni de objetos antiguos retenidos por GitHub. Una eventual purga de cachés del proveedor requiere su propio procedimiento.
