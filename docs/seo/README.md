# SEO, rastreadores y agentes: informe de la fase técnica

Rama `feat/seo-agent-readiness`, creada desde la versión de producción (`main`, commit ce6db3c5). Sin publicar: Hostinger despliega cada push a `main`.
Fecha: 14 de diciembre de 2026. Nivel de certeza entre corchetes: [Cierto], [Probable], [Adivinando].

## 1. Problemas iniciales (línea base del 14-12-2026)

| Punto | Producción (ce6db3c5) |
|---|---|
| HTML inicial sin JavaScript | `<div id="root"></div>` vacío: 0 caracteres de texto en `<body>`, 0 encabezados, 0 enlaces, 0 imágenes. Lo único legible era el `<title>` (los ~72 caracteres que detectó Hostinger). |
| Arquitectura | SPA con renderizado en el cliente (Vite + React 18 + React Router). El idioma se guardaba en `localStorage` y no tenía URL propia. |
| Idiomas | Una sola URL (`/`) para inglés y español; `lang`, título y descripción cambiaban solo con JavaScript. Sin hreflang. |
| Metadatos | Título, descripción, canonical, Open Graph y Twitter Cards correctos pero solo en inglés en el HTML inicial. |
| Datos estructurados | Ninguno. |
| robots.txt | `Allow: /` para todos, sin Content Signals. |
| sitemap.xml | Una URL, sin `lastmod` ni variantes de idioma. |
| llms.txt | Sin H1 ni resumen (Lighthouse: «llms.txt does not follow recommendations»). |
| Markdown / cabeceras Link | No existían. `Accept: text/markdown` devolvía HTML. |
| Accesibilidad | Lighthouse 100, con un aviso: los botones de la galería de proyectos tenían un `aria-label` distinto del texto visible. |
| Rendimiento (Lighthouse en producción, mediana de 3) | Móvil 84 (FCP 2,5 s, LCP 3,9 s, CLS 0). Escritorio 93 (LCP 1,5 s). La foto principal solo se descubría al ejecutar el JS; la hoja de Google Fonts bloqueaba el render (~960 ms estimados). |
| Infraestructura | Hostinger, alojamiento compartido (servidor tipo Apache/LiteSpeed detrás de su CDN `hcdn`), despliegue automático desde GitHub: `main`, carpeta `apps/web`, Node 22, `npm run build`, salida `dist`. Las rutas inexistentes devuelven 404 real (no hay fallback SPA). |

## 2. Cambios realizados

**Prerenderizado estático (SSG) con hidratación.** Sin Next.js, sin dependencias nuevas y sin servidor Node permanente.
- `npm run build` ahora hace tres pasos: compilación normal de Vite, compilación del mismo árbol de React para Node (`vite build --ssr src/entry-server.jsx`) y `tools/prerender.js`, que usa `renderToString` (ya incluido en `react-dom`) para escribir `dist/index.html` y `dist/es/index.html` con todo el contenido. El resultado sigue siendo una carpeta estática.
- `src/main.jsx` hidrata ese HTML (`hydrateRoot`) y registra cualquier error de hidratación en la consola.
- Componentes ajustados para que el servidor y el navegador dibujen lo mismo: el botón de tema espera al montaje para leer el tema guardado; el header arranca en «sobre el hero» (logo crema, como se ve al cargar); el año del pie admite diferencia; el carrusel dibuja una fila simple de fotos hasta medir su ancho (se reemplaza antes de pintar).
- Sin JavaScript: una regla en `<noscript>` deja visible todo lo que Framer Motion ocultaba (opacity 0) y muestra los cuatro servicios uno debajo del otro con su título. La entrada del hero es CSS y termina visible sola.
- Servicios: los cuatro paneles van en el HTML; con JavaScript solo se ve el activo, igual que antes.

**SEO internacional.**
- `/` sigue siendo la versión en inglés (y la `x-default`), así se conservan la URL principal, sus enlaces y su indexación. El español vive en `/es/`. No se creó `/en/`: sería una copia de `/` [Probable que sea la mejor opción; cambiarlo es una línea en `src/config/site.js`].
- Cada versión tiene su HTML prerenderizado, `lang`, título, descripción, canonical propio, `og:locale`, y hreflang recíprocos `en`, `es` y `x-default`.
- El selector ES/EN ahora son enlaces reales (`<a href="/es/" hreflang="es">`): los rastreadores y quien navega sin JavaScript llegan a la otra versión. Con JavaScript cambia sin recargar y conserva la posición en la página.
- Persistencia: la elección se sigue guardando (`cc-language`). Quien eligió español y vuelve a `/` pasa a `/es/` con un script mínimo. Solo actúa con una elección previa del visitante; los rastreadores no guardan preferencias y no se redirige por `Accept-Language` ni por IP.

**Datos estructurados (JSON-LD).** Un grafo por idioma (`src/seo/structuredData.js`) con `@id` estables:
`GeneralContractor` (#organization, con `ContactPoint`, teléfono, correo, `areaServed: Costa Rica`, fundador y servicios ofrecidos), `ImageObject` del logo, `Person` (Jason Cascante, fundador), `WebSite`, `WebPage` por idioma, `ImageObject` de la foto principal y cuatro `Service`.
No se incluyen dirección, horarios, reseñas, valoraciones, precios, cifras, años de experiencia ni `sameAs` (no hay perfiles oficiales verificados). `BreadcrumbList` no aplica: cada idioma es una sola página. Sin errores de referencias (`@id` sin destino: 0).

**robots.txt.** Todo el sitio rastreable para todos los agentes (no se bloquea Googlebot, Bingbot, OAI-SearchBot ni recursos de render). Content Signals: `search=yes, ai-input=yes`. **`ai-train` queda sin declarar, pendiente de decisión** (ver sección 9).

**sitemap.xml.** Generado en la compilación: `/` y `/es/`, con `xhtml:link` hreflang recíprocos y `lastmod` 2026-12-13 (fecha real de publicación de los textos actuales). La fecha es una constante (`CONTENT_UPDATED` en `src/config/site.js`) que se cambia a mano cuando cambia el contenido; no se actualiza en cada compilación.

**Archivos para agentes** (generados desde `translations.js`, la misma fuente que usa la página):
- `/llms.txt` con el formato vigente (llmstxt.org v2.1): H1, resumen en cita, datos de contacto, aviso de que no se publican dirección, horarios ni precios, y enlaces a las versiones Markdown.
- `/index.md` (inglés) y `/es/index.md` (español): versión Markdown completa de cada página.
- No se generó `llms-full.txt`: con una página por idioma repetiría `index.md` y la propuesta v2.1 ya no lo menciona.
- En cada página: `<link rel="alternate" type="text/markdown">` y `<link rel="describedby">` hacia `llms.txt`.

**Cabeceras HTTP y negociación** (`public/.htaccess` y `public/es/.htaccess`), todo dentro de `<IfModule>` para que un módulo ausente no rompa el sitio:
- `Accept: text/markdown` en `/` o `/es/` devuelve `index.md` o `es/index.md`, con `Vary: Accept`.
- Cabecera `Link` con `alternate` (Markdown), `describedby` (llms.txt) y `sitemap`.
- `Content-Type: text/markdown; charset=utf-8` para `.md`; caché de un año para los JS y CSS con hash y las fuentes.
- [Probable] Hostinger respeta `.htaccess` en este plan (el servidor responde 403 a `/.htaccess`, señal de Apache/LiteSpeed), pero no se puede probar sin publicar. Si algo falla, borrar esos dos archivos deja el sitio como el resto de esta rama, sin perder nada más.

**Rendimiento.**
- Fuentes alojadas en el sitio (`public/fonts`, licencia SIL OFL): mismos archivos y ejes que servía Google Fonts (DM Sans 400–600, Source Serif 4 400–700, latin y latin-ext). Se quitan la hoja externa que bloqueaba el render y dos conexiones a terceros. Se precargan las dos fuentes latinas. La cursiva no se cargaba porque el sitio no la usa.
- La foto principal y el logo están en el HTML inicial con `fetchpriority="high"`.

**Accesibilidad.** Los botones de proyectos usan su texto visible como nombre accesible; los enlaces de idioma empiezan su nombre accesible por el texto visible («ES, cambiar idioma a español»). Lighthouse accesibilidad 100 sin avisos.

## 3. Contenido del HTML inicial, antes y después (solicitud HTTP sin JavaScript)

| | Antes | `/` después | `/es/` después |
|---|---|---|---|
| Texto en `<body>` | 0 caracteres | 5 899 caracteres (~957 palabras) | 6 359 caracteres (~975 palabras) |
| H1 / H2 / H3 | 0 / 0 / 0 | 1 / 10 / 11 | 1 / 10 / 11 |
| Enlaces (incluye `tel:`, `mailto:`, WhatsApp, idioma) | 0 | 42 | 42 |
| Imágenes con `alt` | 0 | 26 | 26 |
| JSON-LD / hreflang | 0 / 0 | 1 grafo (10 nodos) / 3 | 1 grafo / 3 |
| Tamaño del HTML | 3,2 kB | 60 kB (≈12 kB comprimido) | 61 kB |

El HTML contiene empresa, servicios, proyectos (Carabao Villa, Casa Dapezi, Las Olas), proceso, propietarios en el exterior, la historia de Jason, teléfono, correo y WhatsApp. Es el mismo DOM que ve el visitante: no hay contenido distinto para rastreadores.

## 4. Validación

- Compilación de producción y lint: sin errores [Cierto]. Compilación de GitHub Pages (`/Construction-Company/`): rutas, fuentes y el script de idioma usan la base correcta [Cierto].
- Regresión visual con Playwright, página completa, producción contra esta rama: 1440, 768 y 390 px, claro y oscuro, inglés y español (12 combinaciones). Misma altura y diferencia de píxeles de 0 % en 11 y 0,006 % en una (ruido de antialiasing) [Cierto].
- Hidratación: 0 errores o avisos en consola en `/` y `/es/`, en escritorio y móvil [Cierto].
- Interacciones (1440 y 390): carrusel con botones y arrastre, lightbox desde el carrusel y desde la galería de proyectos (flechas y Escape), pestañas de servicios, enlaces de WhatsApp por servicio, armador de WhatsApp (abre wa.me), cambio de tema, cambio de idioma (cambia URL, `lang`, canonical y conserva la posición), persistencia del idioma al volver a `/`, menú móvil [Cierto].
- Sin JavaScript: todo el texto visible, los cuatro servicios, las 10 fotos de Carabao en una fila desplazable y el enlace de idioma funcional [Cierto].
- Datos estructurados: JSON válido, todas las referencias `@id` resuelven [Cierto]. Pendiente pasarlo por la Prueba de resultados enriquecidos de Google y el validador de Schema.org con la URL publicada.

## 5. Lighthouse, antes y después

Misma máquina y mismo servidor estático local (sin compresión ni CDN), `main` contra esta rama, mediana de 3 ejecuciones:

| | Móvil antes | Móvil después | Escritorio antes | Escritorio después |
|---|---|---|---|---|
| Rendimiento | 68 | 97 | 93 | 99 |
| FCP | 3,6 s | 1,2 s | 0,81 s | 0,71 s |
| LCP | 7,5 s | 1,6 s | 1,6 s | 0,73 s |
| TBT | 45 ms | 30 ms | 0 ms | 0 ms |
| CLS | 0 | 0 | 0,002 | 0 |
| Speed Index | 3,6 s | 4,2 s | 0,97 s | 1,20 s |
| Accesibilidad / Buenas prácticas / SEO | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 | 100 / 100 / 100 |

En producción, con la CDN de Hostinger, la línea base era 84 en móvil y 93 en escritorio; hay que medir de nuevo tras publicar. El Speed Index sube un poco porque ahora se pinta antes y la entrada animada del hero (aprobada) ocupa más tiempo dentro de la medición; no se tocó la animación. INP no se puede medir en laboratorio; el TBT bajo indica que no hay trabajo pesado en el hilo principal [Probable]. Las cifras de campo (CrUX) aparecerán en Search Console cuando haya tráfico suficiente.

## 6. Compatibilidad con la infraestructura actual

- Sigue siendo un sitio estático: Hostinger ejecuta el mismo `npm run build` en `apps/web` con Node 22 y publica `dist`. No cambia la configuración de despliegue, el dominio ni el DNS.
- No se añadieron dependencias. El prerenderizado usa `react-dom/server` y `react-router-dom` (`StaticRouter`), ya instalados.
- `deploy-pages.yml` (GitHub Pages) sigue funcionando: las canonical apuntan siempre al dominio de producción, así la copia en Pages no compite con él.

## 7. Recomendaciones de Hostinger y Lighthouse resueltas

- Contenido en el HTML inicial (de ~72 caracteres a ~6 000).
- llms.txt servido y bien formado (la auditoría `llms-txt` de Lighthouse pasa).
- Markdown bajo pedido (`Accept: text/markdown`) y cabeceras `Link` [Probable hasta verificarlo publicado].
- Descubrimiento temprano del LCP, recurso de fuentes que bloqueaba el render y nombre accesible de los botones.

## 8. Descartadas y motivos

- **Next.js u otro framework:** no hace falta; el prerenderizado propio son ~50 líneas y no añade dependencias.
- **Ruta `/en/`:** duplicaría `/`; ver sección 2.
- **Redirección por idioma del navegador:** impediría a los rastreadores ver la portada y podría confundir; se respeta solo la elección guardada.
- **Páginas independientes de servicios, proyectos, empresa y contacto:** hoy no hay contenido propio suficiente para cada una (fotos y datos de los proyectos siguen pendientes de confirmar). Conviene crearlas cuando cada proyecto tenga sus fotos aprobadas, alcance y ubicación confirmados.
- **`llms-full.txt`:** repetiría `index.md`.
- **WebMCP y servidor MCP:** no implementados (ver sección 10).
- **Recompresión de fotos:** Lighthouse estima ~220 kB de ahorro en las fotos de proyectos; no se tocaron las fotos aprobadas. Se puede hacer más adelante junto con las fotos nuevas.
- **CSS y JS sin usar:** los marca Lighthouse, pero dividirlos no cambiaría la experiencia de una sola página y arriesga las animaciones.

## 9. Decisión pendiente: entrenamiento de modelos (`ai-train`)

`robots.txt` permite búsqueda (`search=yes`) y uso en respuestas de asistentes (`ai-input=yes`). Falta decidir el entrenamiento:
- `ai-train=yes`: los modelos futuros pueden aprender el nombre y los servicios de la empresa. Recomendado para una empresa pequeña que busca visibilidad [Probable].
- `ai-train=no`: se pide no usar el contenido para entrenar. Es una señal: muchos rastreadores solo obedecen `Disallow`.
- Sin declarar (estado actual): no se expresa preferencia.
Bloquear con `Disallow` a rastreadores de entrenamiento concretos (GPTBot, ClaudeBot, Google-Extended, CCBot) es posible, pero no se hace sin aprobación.

## 10. WebMCP y MCP Server Card (viabilidad futura)

- **WebMCP** (`navigator.modelContext`): propuesta incubada en el Web Machine Learning Community Group; Chrome la prueba en un origin trial (Chrome 149 a 156). Sigue en discusión y puede cambiar. Encajaría en el futuro exponiendo como herramienta el armador de mensajes de WhatsApp (tipo de trabajo, lugar, si vive fuera). Hoy no conviene: es experimental y el sitio no tiene acciones de servidor.
- **MCP Server Card** (SEP-2127 y propuestas de ruta en `/.well-known/`): describe un servidor MCP existente. El sitio no tiene servidor MCP ni endpoints, así que publicar una tarjeta anunciaría capacidades inexistentes. No se publica.

## 11. Pendientes que requieren información del cliente

1. Decisión sobre `ai-train` (sección 9).
2. Perfiles oficiales verificados (Google Business Profile, Facebook, Instagram, LinkedIn) para añadirlos a `sameAs` y enlazarlos desde el sitio.
3. Google Business Profile: si existe o se crea, usar exactamente «Anie Construction Company», +506 8539 6979, el correo y este dominio. Decidir si se muestra una dirección o si se configura como negocio de zona de servicio (sin dirección pública) y qué zonas atiende. El sitio solo puede declarar «Costa Rica» mientras no se confirmen zonas concretas (no se usa «todo el país»).
4. Zonas de servicio reales (por ejemplo, Pacífico Sur, Uvita, Dominical, Manuel Antonio) si se quieren páginas o datos locales.
5. Horarios de atención, si se quieren publicar.
6. Aviso de privacidad: hoy el sitio no tiene formularios, analítica ni cookies propias (solo guarda tema e idioma en el navegador) y, con las fuentes alojadas aquí, ya no contacta a Google al cargar. No es urgente, pero conviene un aviso breve conforme a la Ley 8968 antes de añadir analítica, formularios o anuncios. El texto legal debe aprobarlo el cliente; no se redactaron condiciones.
7. Correo con el dominio propio (hoy Gmail): mejora la coherencia de los datos públicos.
8. Lo ya listado en `Rediseño/implementacion/PENDIENTES.md` (fotos por proyecto, logo vectorial, favicon, años de experiencia).

## 12. Verificación tras publicar

```
curl -s https://constructioncompanycr.com/ | grep -c "<h2"
curl -s https://constructioncompanycr.com/es/ | grep -o '<html lang="es"'
curl -sI https://constructioncompanycr.com/ | grep -i "^link:"
curl -s -H "Accept: text/markdown" https://constructioncompanycr.com/ | head -3
curl -sI https://constructioncompanycr.com/index.md | grep -i content-type
```
Después: inspección de URL en Google Search Console para `/` y `/es/`, enviar el sitemap, y pasar la Prueba de resultados enriquecidos.

### Resultado en producción (14-12-2026)

- Publicado: merge 83642d69 en main (la versión anterior era ce6db3c5; restaurarla es revertir los merges c2092763, 7c7a5d3a y 83642d69). Hostinger compiló y publicó en unos 49 s, sin errores.
- HTTP: las siete URLs (/, /es/, /index.md, /es/index.md, /llms.txt, /robots.txt, /sitemap.xml) responden 200 con el Content-Type correcto. /es redirige con 301 a /es/.
- Negociación: `Accept: text/markdown` devuelve Markdown. `text/html`, `*/*` y la cabecera de un navegador real devuelven HTML. Probado tres veces por URL: el CDN marca el HTML como DYNAMIC (no lo guarda en caché) y envía `Vary: Accept`, así que no hay riesgo de servir Markdown a un navegador.
- Corregido tras publicar: LiteSpeed enviaba literalmente las comillas escapadas de la cabecera Link. Ahora el valor va entre comillas simples.
- Corregido tras publicar: `inLanguage` no es una propiedad de Service. Validador de Schema.org: 0 errores y 0 avisos en / y /es/. Prueba de resultados enriquecidos de Google: 2 elementos válidos (Empresas locales y Organización), con dos avisos opcionales, address y priceRange, que se dejan sin rellenar a propósito.
- Lighthouse en el dominio público (mediana de 3): móvil 84 → 99 (LCP 3,9 s → 2,1 s); escritorio 93 → 100. Accesibilidad, buenas prácticas y SEO siguen en 100.
- Playwright en producción: todas las interacciones pasan en 1440 y 390 px. Comparación píxel a píxel con el build local: 11 de 12 combinaciones idénticas; en la restante solo cambia el momento de carga de dos imágenes.

## Archivos principales

- `apps/web/src/entry-server.jsx` y `apps/web/tools/prerender.js`: prerenderizado.
- `apps/web/src/config/site.js`: URL, idiomas y fecha de contenido.
- `apps/web/src/seo/structuredData.js` y `apps/web/src/seo/agentFiles.js`: JSON-LD, Markdown, llms.txt y sitemap.
- `apps/web/public/robots.txt`, `apps/web/public/.htaccess`, `apps/web/public/es/.htaccess`.
