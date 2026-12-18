# Ampliación del portafolio (2026-12-18)

Rama `feat/project-gallery-expansion`, creada desde `main` (bdadf791), que ya incluye el rediseño y la fase de SEO y agentes. Sin push.

## Fuente de las fotos

Carpeta del cliente `Fotos/` (fuera del repositorio). Nombres reales de las carpetas:

| Carpeta | Archivos | Proyecto |
|---|---|---|
| `Carabao` | 28 | Carabao Villa (capturas de Airbnb, 1301 px) |
| `Carabao-Coldwell` | 29 | Carabao Villa (publicación de Coldwell Banker, 2160 px) |
| `Casa Dapezi` | 11 | Casa Dapezi, fotos de obra |
| `Casa Dapezi/Render` | 4 | Casa Dapezi, renders (3 renders y 1 foto real) |
| `Casa Portalon` | 43 | Casa Portalón |
| `Las Olas Dominicalito` | 28 | Las Olas |

Los originales no se modificaron. Las copias web están en `apps/web/public/images/obra/` y las genera `apps/web/tools/photos.py` (WebP, calidad 78, anchos 640/1024/1600/2160 sin superar nunca el ancho original).

## Selección

| Proyecto | Recibidas | En el sitio | Portada |
|---|---|---|---|
| Carabao Villa | 28 + 29 (las mismas tomas) | 10 + portada (sin cambios) | `carabao-piscina-atardecer` |
| Casa Dapezi, avances | 11 | 9 (la formaleta publicada antes se retiró el 2026-12-18) | `dapezi-fachada-andamios` |
| Casa Dapezi, renders | 4 | 3 | (no se usan como portada) |
| Casa Portalón | 43 | 17 | `portalon-piscina-jacuzzi` |
| Las Olas | 28 | 10 | `las-olas-piscina` |

Carabao y Carabao-Coldwell son la misma propiedad: 28 de las 29 fotos de Coldwell coinciden con una de Airbnb (comparación perceptual, distancia 1 a 9 sobre 256; entre fotos distintas es de 90 o más). La 29.ª (`04-Home-12.jpg`) es una toma nueva de la misma piscina al atardecer.

## Descartes y motivos

**Casa Dapezi**
- `10.14.50 (4)`: misma habitación en obra gris que `10.14.50 (3)`.
- `10.14.50 (6)`: casi idéntica a `10.14.50 (5)` (misma escalera y trabajador).
- `Render/19.47.06 (11)`: no es un render. Es una foto real de una glorieta con cúpula, y la misma foto está también en la carpeta de Las Olas. Pendiente de confirmar.

**Casa Portalón**
- Casi duplicadas: `10.07.15 (18)` (= `10.07.14 (4)`), `10.07.15 (4)` (= `10.07.14 (1)`), `10.07.15 (2)` (vista más lejana de `10.07.14 (7)`), `10.07.15 (22)` (similar a `10.07.13 (2)`).
- Series repetitivas, se dejó la mejor de cada una: porcelanato `10.07.14 (9)`, `10.07.15 (11)`, `10.07.15 (5)`; adoquín `10.07.14`, `10.07.15 (20)`, `10.07.15 (9)`; cunetas `10.07.14 (6)`, `10.07.15 (13)`, `10.07.15 (14)`; DensGlass y perfilería `10.07.14 (3)`, `10.07.15 (15)`, `10.07.15 (21)`, `10.07.15 (16)`, `10.07.15 (3)`, `10.07.15 (7)`, `10.07.13 (3)`; interiores en obra `10.07.14 (10)`, `10.07.15 (10)`, `10.07.14 (14)`.
- Poco informativas: `10.07.13 (1)` (pintor en escalera), `10.07.13` (nivel láser), `10.07.15 (8)` (terraza con materiales).

**Las Olas**
- Glorieta con cúpula `10.05.08 (12)`, `10.05.08 (13)`, `10.05.08 (8)`: estilo distinto al resto de la casa y la misma foto aparece en `Casa Dapezi/Render`. Pendiente de confirmar.
- Baja resolución (1280 × 576): `10.05.07 (5)`, `10.05.08 (1)`, `(2)`, `(5)`, `(14)`, `(15)`, `(16)`, `(18)` y `10.05.09`. En el carrusel vertical habría que ampliarlas.
- `10.05.07 (4)` (1280 × 720): alero, repetido por `10.05.08 (3)`.
- Casi duplicadas: `10.05.07 (2)` (mismo baño que `10.05.08 (20)`), `10.05.08 (10)` y `(7)` (mismo lavamanos que `10.05.07 (1)`), `10.05.08 (4)` (misma piscina que `(6)`), `10.05.08 (19)` (mismo deck que `(17)`).

**Carabao Villa:** sin cambios. Las 18 fotos de Coldwell que no se usan son interiores y vistas cuyo alcance no está confirmado (la empresa hizo la piscina y los acabados, no la casa).

**Foto retirada:** `las-olas-corredor` (#97 del inventario) ya no se muestra en Las Olas: no está en la carpeta del cliente y su losa metálica se parece más a Casa Portalón. Sus copias pasaron a `public/images/pendientes/` (fuera de git y del build) hasta confirmar.

**Foto retirada (2026-12-18):** `casa-dapezi-formaleta` (#127) ya no se publica: no está en la carpeta Casa Dapezi del cliente. Copias en `public/images/pendientes/` hasta confirmar.

## Dónde se ve

- Galería expandible (`#projects`): cuatro proyectos. «Ver N fotos» abre el lightbox solo con fotografías reales.
- Carabao Villa conserva su sección y su carrusel.
- Nueva sección `#project-galleries` (`ProjectGalleries.jsx`): pestañas Casa Dapezi, Casa Portalón y Las Olas, un carrusel por proyecto (el mismo `Carousel.jsx`, sin cambios). Casa Dapezi tiene dos: «Avances de construcción» y «Visualización arquitectónica». Los renders llevan la etiqueta «Render · diseño previsto» en cada foto, un aviso de que no son fotografías y lo dicen también su texto alternativo y su pie en el lightbox.
- Cada carrusel se monta al acercarse a la pantalla (IntersectionObserver, 600 px de margen). Antes reserva su alto exacto (sin CLS) y no pide fotos. Sin JavaScript se ven todos los paneles con la fila de fotos (`<noscript>`).

## Fuente única

`src/data/photos.js` (`PHOTOS`, `GALLERIES`, `PROJECTS`) y `src/i18n/translations.js` (`projects.list`, `galleries`). De ahí salen la página, el JSON-LD (`ImageGallery` por carrusel), `index.md` y `es/index.md` (lista de fotos con descripción), `llms.txt` y `sitemap.xml` (fotos con la extensión de imágenes; `CONTENT_UPDATED` = 2026-12-18). Un campo vacío en `projects.list` significa «sin confirmar» y no se muestra (Casa Portalón no tiene lugar, alcance ni estado).

## Rendimiento, antes y después

Lighthouse 12 en local (`vite preview`, sin compresión ni CDN), `main` contra esta rama, URL `/`. Mediana de 5 ejecuciones en móvil y de 3 en escritorio.

| | Móvil antes | Móvil después | Escritorio antes | Escritorio después |
|---|---|---|---|---|
| Rendimiento | 83 | 81 | 98 | 98 |
| FCP | 1,50 s | 1,81 s | 0,37 s | 0,43 s |
| LCP | 4,58 s | 4,81 s | 1,09 s | 1,13 s |
| TBT | 29 ms | 35 ms | 0 ms | 0 ms |
| CLS | 0 | 0 | 0 | 0 |
| Peso total de la carga inicial | 2 186 kB | 1 744 kB | 2 345 kB | 1 797 kB |
| Accesibilidad / Buenas prácticas | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |

- La carga inicial pesa menos: las portadas nuevas son más ligeras y las fotos de las galerías no se piden hasta que el visitante llega a ellas. Antes, el navegador descargaba al cargar la página las 10 fotos del carrusel de Carabao; eso sigue igual.
- El HTML sube de 61 kB a 84 kB sin comprimir (de 12 kB a 16 kB con gzip) por los datos estructurados de las galerías y la versión sin JavaScript. En este servidor local sin compresión eso retrasa el FCP en móvil unos 0,3 s; con la compresión de Hostinger la diferencia real son unos 4 kB [Probable]. Hay que medir en producción tras publicar.
- SEO marca 92 en local en las dos versiones por `robots.txt` del servidor de vista previa; en producción era 100.
