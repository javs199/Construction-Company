import translations from '@/i18n/translations';
import { absoluteUrl } from '@/config/site';
import { GALLERIES, PHOTOS, PROJECTS, isRender, projectFacts, visible } from '@/data/photos';

// Portafolio para buscadores y agentes, derivado de la misma fuente que la
// página: PROJECTS y GALLERIES (data/photos.js) y los textos de translations.js.
// Solo fotos publicadas (pending: false) y solo datos confirmados.

// URL absoluta de producción de la copia más grande de una foto.
export const photoUrl = (key) => {
  const p = PHOTOS[key];
  return absoluteUrl(`images/${p.folder}/${key}-${p.sizes[p.sizes.length - 1]}.webp`);
};

// Título de una galería: «Fotos», «Avances de construcción» o «Visualización arquitectónica».
function galleryTitle(t, project, galleryKey) {
  if (project.galleries.length < 2) return t.carousel.label;
  return galleryKey === project.galleries[0] ? t.galleries.progress : t.galleries.visualization;
}

export function portfolio(lang) {
  const t = translations[lang];
  return PROJECTS.map((project) => {
    const info = t.projects.list[project.key];
    return {
      key: project.key,
      name: info.name,
      place: info.place,
      facts: projectFacts(info),
      note: info.note,
      cover: project.cover,
      galleries: project.galleries.map((g) => {
        const keys = visible(GALLERIES[g]);
        const renders = keys.length > 0 && keys.every(isRender);
        return {
          key: g,
          title: galleryTitle(t, project, g),
          renders,
          photos: keys.map((k) => ({
            key: k,
            url: photoUrl(k),
            width: PHOTOS[k].w,
            height: PHOTOS[k].h,
            alt: PHOTOS[k].alt[lang] || PHOTOS[k].alt.es,
          })),
        };
      }).filter((g) => g.photos.length > 0),
    };
  });
}

// Todas las fotos publicadas del portafolio, sin repetir (para el sitemap).
export const portfolioImages = () => {
  const seen = new Set();
  return portfolio('en').flatMap((p) => p.galleries.flatMap((g) => g.photos)).filter((ph) => (seen.has(ph.key) ? false : seen.add(ph.key)));
};
