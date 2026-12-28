# Portfolio estático ETSAM

El catálogo carga `docs/proyectos_meta.json` y recurre a `docs/INDICE_ARCHIVOS.md` si el manifiesto no está disponible. Las 17 obras con portada se agrupan por disciplina y se abren en una ficha interna con hash, sin mostrar nombres ni rutas de archivo en las tarjetas.

- `index.html` define la estructura del archivo, la ficha interna y la ampliación de imágenes.
- `app.js` agrupa obras por disciplina, resuelve `#obra/<id>` y muestra las imágenes definidas en `galeria`.
- `styles.css` aplica una retícula asimétrica controlada, Montserrat con alternativas sans y planos geométricos en vino desaturado sobre marfil.
- `portfolio/assets/` contiene las portadas estáticas. El renderizador solo actualiza los archivos con un recorte manual configurado; los originales no se modifican.

Para regenerar las portadas:

```powershell
python -m pip install -r scripts/requirements-render.txt
python scripts/render_thumbs.py
```

Para seleccionar un recorte, configura en la entrada del archivo `page` (índice desde 0) y `crop_box` (`[x0, y0, x1, y1]` en puntos PDF); ambos campos son obligatorios. Con los dos en `null`, el script conserva la portada existente. Los recortes se eligen manualmente; el script no analiza ni clasifica el contenido para sugerirlos.

Cada entrada del manifiesto incluye `galeria`, una lista de rutas estáticas dentro de `portfolio/assets/`. Los arrays actuales están vacíos: el portfolio no genera automáticamente viñetas interiores ni analiza páginas de PDF para seleccionarlas. Mientras no haya imágenes editoriales configuradas, la ficha comunica que la galería está pendiente. El PDF original solo se ofrece como enlace secundario.

Sirve el repositorio desde su raíz con un servidor HTTP estático y abre `portfolio/`.
