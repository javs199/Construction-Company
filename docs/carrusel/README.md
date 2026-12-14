# Astro Gecko Infinite Focus Carousel

Nombre provisional del carrusel de fotos del sitio. Es un carrusel a todo el ancho, con la foto activa centrada y ampliada, que gira sin fin en los dos sentidos.

## Ubicación

| Archivo | Qué hace |
|---|---|
| `apps/web/src/components/site/Carousel.jsx` | El componente |
| `apps/web/src/index.css` (`.carousel-viewport`, `.carousel-slide`, `.carousel-progress`, `.is-dragging`) | Cursor, gesto táctil y barra de progreso |
| `apps/web/src/components/site/Lightbox.jsx` | Visor a pantalla completa (`LightboxProvider`, `useLightbox`) |
| `apps/web/src/data/photos.js` | Catálogo de fotos (`PHOTOS`) y `img()`, que arma `src`, `srcSet`, `alt` y la versión grande |
| `apps/web/src/i18n/translations.js` (`carousel.*`, `lightbox.of`) | Textos de los controles en español e inglés |
| `apps/web/src/pages/CarouselLab.jsx` | Banco de pruebas con 1, 2, 3, 4 y 10 fotos. Ruta `/lab/carrusel`, solo con `npm run dev` |

## Dependencias

Ninguna nueva. Usa lo que el proyecto ya tenía:

- `react` 18 (MIT)
- `framer-motion` 11 (MIT): `useMotionValue`, `useTransform`, `animate`
- `lucide-react` (ISC): iconos de flecha
- Tailwind CSS 3 (MIT): clases de utilidad

El código del carrusel es propio. No copia código de las plantillas de MotionSites (Velar, Custom Spaces), que solo sirvieron de referencia visual y cuyos prompts no se redistribuyen.

## Props

| Prop | Tipo | Obligatoria | Qué hace |
|---|---|---|---|
| `keys` | `string[]` | Sí | Claves de `PHOTOS` en el orden de la galería. Son las fotos originales. |
| `labels` | `{ [key]: string }` | No | Etiqueta corta por foto (por ejemplo, la etapa de una obra). Se muestra sobre la foto activa y encabeza su texto en el lightbox. |
| `captions` | `{ [key]: string }` | No | Texto completo del lightbox para una foto. Si falta, se usa `etiqueta. alt` o solo `alt`. |
| `ariaLabel` | `string` | Recomendada | Nombre accesible de la región (por ejemplo, «Fotos: Carabao Villa»). |
| `className` | `string` | No | Clases extra en el contenedor exterior. |

Con `keys` vacío no se dibuja nada. Con una sola clave se muestra una imagen fija, bien encuadrada, que abre el lightbox.

## Ejemplos

```jsx
import Carousel from '@/components/site/Carousel';
import { GALLERIES, visible } from '@/data/photos';

// Galería de un proyecto
<Carousel keys={visible(GALLERIES.carabao)} ariaLabel="Fotos: Carabao Villa" />

// Etapas de una obra, con etiqueta por foto
<Carousel
  keys={['piscina-formaleta', 'piscina-armadura', 'piscina-enchape']}
  labels={{ 'piscina-formaleta': 'Formaleta', 'piscina-armadura': 'Armadura', 'piscina-enchape': 'Enchape' }}
  ariaLabel="Así se hace una piscina"
/>
```

El carrusel debe estar dentro de `LightboxProvider` (en el sitio ya lo está, en `HomePage`). Para añadir una galería nueva: subir las fotos a `public/images/<carpeta>/<clave>-<ancho>.webp`, registrar la clave en `PHOTOS` con sus anchos, medidas y `alt` en los dos idiomas, y pasar las claves al componente.

## Configuración responsive

`layoutFor(ancho)` calcula el ancho de cada foto (`sw`) y el espacio entre fotos (`gap`) a partir del ancho real del carrusel, medido con `ResizeObserver`:

| Ancho del carrusel | Ancho de foto | Espacio |
|---|---|---|
| Menos de 640 px | 64 % del ancho, máximo 300 px | 14 px |
| 640 a 1023 px | 34 % del ancho, entre 260 y 320 px | 20 px |
| 1024 px o más | 19 % del ancho, entre 300 y 460 px | 24 px |

Cada foto es un rectángulo vertical de proporción 3:4 (`RATIO = 4 / 3`, alto entre ancho) con esquinas de 10 px. El carrusel ocupa todo el ancho de la ventana; el título, el contador y los botones quedan dentro del contenedor editorial (`.wrap`). Al cambiar el tamaño o la orientación, todo se recalcula solo.

## Escala de la foto activa

`ACTIVE_SCALE = 1.1`. La foto centrada se ve un 10 % más grande y las vecinas se apartan lo justo para que el espacio entre fotos siga siendo uniforme. La altura del carrusel ya reserva esa ampliación (`alto × 1,1 + 32 px`), así que no hay recortes ni saltos de diseño. Las fotos laterales no llevan desenfoque, desaturación ni transparencia.

## Repetición infinita

- La posición es un número continuo (`pos`), no un índice limitado: avanzar sin fin solo suma o resta.
- En cada momento se dibujan los índices virtuales que cubren media pantalla a cada lado, más la ampliación y un margen: `half = ceil((ancho / 2 + sw × 1,1) / (sw + gap)) + 1`.
- Cada índice virtual `v` muestra la foto original `mod(v, n)`. Por eso nunca hay huecos a los lados, ni con 2 fotos en una pantalla 4K.
- No existe un salto de reinicio: el bucle no «vuelve al principio», así que no hay parpadeos.

## Fotos originales y copias

Las copias son solo visuales:

- El contador («03 / 10»), la barra de progreso y el aviso para lectores de pantalla usan el índice original.
- El lightbox recibe solo las fotos originales: con 4 fotos muestra «1 de 4» a «4 de 4».
- Solo la foto activa es enfocable y tiene nombre accesible; las copias y las laterales llevan `aria-hidden` y no tienen `id`.

## Lightbox

- Un clic o toque en la foto activa abre el lightbox en esa foto original.
- Un clic en una foto lateral la lleva al centro; no abre el lightbox.
- Arrastrar o deslizar nunca abre el lightbox: el clic que sigue a un arrastre se ignora.
- Al cerrar el lightbox, el foco vuelve a la foto activa.

## Interacción

- Ratón: arrastrar, con inercia y centrado automático con resorte al soltar.
- Táctil: deslizar en horizontal; el desplazamiento vertical de la página no se bloquea (`touch-action: pan-y` y bloqueo de eje a los 6 px).
- Trackpad: desplazamiento horizontal.
- Teclado: flechas izquierda y derecha con el foco en el carrusel.
- Botones anterior y siguiente, siempre activos porque no hay extremos.
- Sin reproducción automática.

## Accesibilidad

- Región con `role="region"`, `aria-roledescription="carrusel"` y el `ariaLabel` recibido.
- Botones con nombre en el idioma del visitante y área táctil de 44 px.
- Aviso `aria-live` con la posición actual.
- Con `prefers-reduced-motion: reduce`, los cambios son inmediatos, sin animación.
- Los `alt` salen de `PHOTOS` en el idioma activo.

## Personalización

| Qué | Dónde |
|---|---|
| Escala de la foto activa | `ACTIVE_SCALE` |
| Proporción de las fotos | `RATIO` |
| Anchos y espacios por tamaño | `layoutFor()` |
| Suavidad del movimiento | `animate(pos, destino, { type: 'spring', stiffness: 260, damping: 34, mass: 0.9 })` |
| Radio de las esquinas | clase `rounded-[10px]` de cada foto |
| Colores | heredan `currentColor` y los tokens del tema, así que funcionan en modo claro y oscuro sin cambios |
| Textos | claves `carousel.*` en `translations.js` |

## Reutilizarlo en otro proyecto React

1. Copiar `Carousel.jsx`, `Lightbox.jsx` y las reglas `.carousel-*` e `.is-dragging` de `index.css`.
2. Instalar `framer-motion` y `lucide-react` si el proyecto no los tiene.
3. Sustituir tres dependencias internas:
   - `useLanguage()` y `t()`: pasar los textos de los controles por props o con el sistema de traducción del proyecto.
   - `img(key, lang, sizes)`: cualquier función que devuelva `{ src, srcSet, sizes, width, height, alt, full }`.
   - `cn()`: unir clases (por ejemplo, con `clsx`).
4. Envolver la página en `LightboxProvider`.
5. Probar con 1, 2, 3, 4 y 10 fotos en pantallas pequeñas y anchas, como en `/lab/carrusel`.
