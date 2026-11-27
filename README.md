# shadebar-landing

Web de ShadeBar. HTML, CSS y JS puros, sin compilación. Se publica con GitHub Pages.

- `index.html`: portada con la demo de la isla y el panel.
- `privacy.html`: política de privacidad (la pide la Microsoft Store).
- `changelog.html`: novedades de cada versión (shadebar.app/changelog), en inglés y español.
- `version.json`: versión actual publicada, para que la app pueda avisar de que hay una nueva.
- `assets/js/i18n.js`: textos en inglés y español. El idioma sale del navegador y se puede cambiar con ES/EN.
- `assets/js/main.js`: enlaces pendientes (`LINKS.exe`, `LINKS.donate`). Si están vacíos, su botón no se muestra.

Ver en local: abrir `index.html` en el navegador, o `python -m http.server` en esta carpeta.

Dominio: shadebar.app (archivo `CNAME`; configurarlo también en Settings > Pages del repo).

## Al sacar una versión nueva

1. En `version.json`, cambiar `version`, `released`, `changelog` (`#vX.Y.Z`) y `notes`.
2. En `changelog.html`, añadir arriba una `<section class="release">` en cada idioma (ids `vX.Y.Z-en` y `vX.Y.Z-es`) y mover la etiqueta "Latest"/"Última" a la nueva.

## Demo de la cabecera (`demo/`)

Es la interfaz real de ShadeBar dentro de un iframe. `demo/mock.js` hace de backend de Tauri con datos de ejemplo (notificaciones, controles, música) y anima la apertura del panel.

Para actualizarla tras cambiar la app:
1. `npm run build` en `shadebar`.
2. Copiar `dist/assets/index-*.js` a `demo/assets/app.js` y `dist/assets/index-*.css` a `demo/assets/app.css` (y los .png de `dist/assets`).
3. En `app.js`, cambiar `` `/assets/ `` por `` `./assets/ ``.
4. Si la app pide comandos nuevos al arrancar, añadirlos en `handlers` de `mock.js`.

Ojo: el código compilado de la app queda público en la web (ya va dentro del .exe igualmente).
