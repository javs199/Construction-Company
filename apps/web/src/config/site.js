// Dirección pública del sitio. Las URL canónicas, el sitemap, los datos
// estructurados y los archivos para agentes siempre apuntan al dominio de
// producción, aunque la compilación se publique en otra ruta (GitHub Pages).
export const SITE_URL = 'https://constructioncompanycr.com/';
export const SOCIAL_IMAGE_URL = new URL('social/og-anie-construction-company.jpg', SITE_URL).href;

// Versiones lingüísticas. La portada (/) es la versión en inglés y la versión
// por defecto (x-default), como antes; el español vive en /es/.
export const LANGUAGES = {
  en: { path: '/', locale: 'en_US', htmlLang: 'en', markdown: 'index.md' },
  es: { path: '/es/', locale: 'es_CR', htmlLang: 'es', markdown: 'es/index.md' },
};
export const DEFAULT_LANGUAGE = 'en';

export const languageFromPath = (pathname = '/') => (/^\/es(\/|$)/.test(pathname) ? 'es' : 'en');

// URL absoluta de producción para una ruta relativa a la raíz del sitio.
export const absoluteUrl = (path = '') => new URL(path.replace(/^\//, ''), SITE_URL).href;

// Fecha real del último cambio significativo de contenido de cada página.
// Se actualiza a mano cuando cambia el contenido (no en cada compilación).
// 2026-12-13: publicación del rediseño con los textos actuales.
// 2026-12-18: ampliación del portafolio (Casa Portalón y galerías por proyecto).
export const CONTENT_UPDATED = '2026-12-18';
