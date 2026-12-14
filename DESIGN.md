# DESIGN: Anie Construction Company

Estado: **en implementación** en la rama `redesign/velar-custom-spaces` (aprobado por JV el 2026-12-13). No publicado.
Historia: la dirección «Obra y entrega» y los prototipos A, B y C quedan como referencia en `historico/` y `prototipos/`.

## Fuentes de autoridad, en orden
1. Lo que pida JV.
2. Identidad cromática del sitio actual (tokens de `apps/web/src/index.css` y `tailwind.config.js`). No es un rebranding.
3. Plantilla **Velar** (MotionSites, `luxury-real-estate`): composición, hero, jerarquía, dirección fotográfica, galería que se expande, alternancia claro y oscuro, ritmo y espacio negativo.
4. Plantilla **Custom Spaces** (MotionSites, `custom-spaces`): tira de fotos arrastrable con máscaras curvas, movimiento horizontal, exploración de fotos.
5. Skills de refinamiento (Impeccable, Unslop, Web Design Guidelines, UI/UX Pro Max). No imponen otra dirección.

Licencia (términos de MotionSites, 22-11-2026): se puede copiar, modificar y publicar sitios comerciales hechos con los prompts; no se puede redistribuir el texto del prompt. Los prompts se guardan solo en local (`plantillas/fuente/`), fuera del repositorio. No se usa ninguna imagen ni video de las plantillas.

## Color (solo tokens existentes)
| Rol | Claro | Oscuro |
|---|---|---|
| Fondo | crema #F7F4EE | #080808 |
| Texto | tinta #171614 | #F3EFE7 |
| Botón primario | negro #0B0B0B | dorado #C8AD78 |
| Superficie | arena clara #EDE6DA | #141414 |
| Acento | dorado #C8AD78, texto dorado #7A6230 | #C8AD78 / #D7C291 |
| Bandas de Velar (`--band-*`) | crema #F7F4EE o arena #EDE6DA, texto #171614, apagado #5C5750 | #141414, #F3EFE7, #8E887E |
| Propietarios en el exterior (`--tp-*`) | arena #E8DECA | #1E1B17 |
| Contacto (`--final-cta-*`) | arena #E8DECA, botón negro, hover dorado | #1E1B17, botón dorado |
| Pie (`--footer-*`) | #0B0B0B | #050505 |

Los colores originales de las plantillas (verde #213138 de Velar, blanco y Geist de Custom Spaces) no se usan.

## Tipografía
Source Serif 4 para titulares y DM Sans para texto, como el sitio actual. De Velar se toma la escala: un titular gigante (13vw en escritorio, 17vw en móvil) con interletrado negativo, y la declaración en peso ligero. No se cargó Syne: la serif ya da la presencia y mantiene la marca.

## Composición (orden de la página)
1. Header fijo de Velar: logo, idioma, tema, WhatsApp y menú de dos líneas a pantalla completa. Cambia a texto crema sobre el hero y el pie de página.
2. Hero de Velar: foto completa (Carabao Villa al anochecer), «Costa Rica» gigante sobre el cielo, sin preloader. Pie de foto aclara que la empresa hizo la piscina y los acabados.
3. Declaración fija de Velar con tres datos del sitio actual (no cifras de la plantilla).
4. Galería que se expande de Velar (proyectos) que sube sobre la declaración; en tablet y móvil, carrusel táctil con snap.
5. Carabao Villa con el carrusel de fotos (`Carousel.jsx`, documentado en `docs/carrusel/README.md`): a todo el ancho, foto activa centrada y 1,10 veces más grande, bucle infinito en ambos sentidos, arrastre, deslizamiento táctil, teclado, botones, contador y barra de progreso. Las copias son solo visuales: contador, lightbox y textos alternativos usan las fotos originales. Con una sola foto se muestra fija. Es el mismo componente para cualquier galería futura.
6. Servicios: selector con pestañas y foto grande.
7. Piscinas: el carrusel con las etapas solo cuando hay más de una foto confirmada (hoy, solo en local). En producción hay una foto, con título y texto que no prometen un proceso.
8. Proceso: seis pasos numerados (es una secuencia real).
9. Propietarios en el exterior.
10. Historia de Jason en banda crema (oscura en modo oscuro), con su retrato corporativo: dos columnas desde tablet (retrato a la izquierda, título y texto a la derecha); en móvil, título, retrato y texto. El retrato es provisional, lo aprobó el cliente aunque fue generado con IA, y no se presenta como prueba de ninguna obra.
11. Contacto: armador de mensajes de WhatsApp de la propuesta C.
12. Pie.

## Movimiento
Entrada única del hero (0,8 s), declaración fija con la galería deslizándose encima (solo CSS), expansión de la galería (0,5 s), inercia y centrado con resorte al soltar el carrusel. Sin autoplay en ningún carrusel. Con `prefers-reduced-motion` todo queda quieto y visible.

## Forma
Radio 0.25rem en fotos, campos y botones. Botones rectos; enlaces subrayados en la sección de Custom Spaces. Sin sombras, sin degradados decorativos (solo velos sobre foto para legibilidad), sin tarjetas apiladas.

## Fotografía
Solo fotos reales del inventario (`fotos-inventario/manifiesto.csv`). Confirmadas: Carabao Villa, Casa Dapezi (una foto), Las Olas (una foto). Las pendientes viven en `public/images/pendientes/`, solo se ven en local y se borran de la compilación (ver `vite.config.js`). Nunca renders como obra terminada ni fotos generadas por IA como obra. Única excepción: el retrato de Jason, aprobado por el cliente solo como retrato.

## Qué evitar
Cifras inventadas, testimonios, la estructura de landing genérica, otra paleta, el preloader de Velar, la animación de la casa recortada de Velar (no hay recorte de una obra real) y el desplazamiento automático de Custom Spaces.

## Modo claro y modo oscuro (ronda 3)
- El modo claro es el predeterminado y se respeta la elección guardada (`cc-theme`).
- En modo claro las secciones alternan crema (#F7F4EE) y arena (#EDE6DA, #E8DECA): declaración, galerías, piscinas, proceso e historia en crema; proyectos y servicios en arena clara; propietarios en el exterior y contacto en arena.
- El hero es oscuro en ambos temas y el pie de página negro. El header usa colores claros solo sobre ellos (`data-on-dark`).
- El modo oscuro conserva sus superficies anteriores.
