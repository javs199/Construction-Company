import translations from '@/i18n/translations';
import { CONTACT } from '@/config/contact';
import { CONTENT_UPDATED, LANGUAGES, SITE_URL, absoluteUrl } from '@/config/site';
import { portfolio, portfolioImages } from '@/seo/portfolio';

// Archivos para buscadores y agentes, generados en la compilación desde los
// mismos textos que muestra la página (translations.js y config/). Así no hay
// una segunda versión del contenido que se pueda desactualizar.

const OTHER = { en: 'es', es: 'en' };
const waLink = (lang) => `${CONTACT.whatsappBase}?text=${encodeURIComponent(translations[lang].contact.whatsappMessage)}`;

const LABELS = {
  en: {
    other: 'Versión en español',
    html: 'Web page',
    summary: 'Summary',
    services: 'Services',
    projects: 'Projects',
    photos: 'Photos',
    renderWarning: 'Renders of the planned design, not photographs of the finished house.',
    process: 'How we work',
    owners: 'Owners abroad',
    about: 'About the founder',
    contact: 'Contact',
    phone: 'Phone and WhatsApp',
    email: 'Email',
    whatsapp: 'WhatsApp',
    area: 'Area served',
    note: 'Information published by Anie Construction Company on its website. Address, opening hours, prices and reviews are not published.',
  },
  es: {
    other: 'English version',
    html: 'Página web',
    summary: 'Resumen',
    services: 'Servicios',
    projects: 'Proyectos',
    photos: 'Fotos',
    renderWarning: 'Renders del diseño previsto, no fotografías de la casa terminada.',
    process: 'Cómo trabajamos',
    owners: 'Propietarios en el exterior',
    about: 'Sobre el fundador',
    contact: 'Contacto',
    phone: 'Teléfono y WhatsApp',
    email: 'Correo',
    whatsapp: 'WhatsApp',
    area: 'Zona de servicio',
    note: 'Información publicada por Anie Construction Company en su sitio web. No se publican dirección, horarios, precios ni reseñas.',
  },
};

// Versión Markdown de la página de un idioma (/index.md y /es/index.md).
export function pageMarkdown(lang) {
  const t = translations[lang];
  const L = LABELS[lang];
  const other = OTHER[lang];
  const pageUrl = absoluteUrl(LANGUAGES[lang].path);
  const lines = [];
  // Cada encabezado va seguido de una línea en blanco; cada bloque termina en una.
  const p = (...xs) => { xs.forEach((x) => lines.push(...(x.startsWith('#') ? [x, ''] : [x]))); lines.push(''); };

  p(`# ${t.brand}`, `> ${t.seo.description}`);
  p(`${L.html}: ${pageUrl}`, `${L.other}: ${absoluteUrl(LANGUAGES[other].markdown)}`);
  p(`## ${L.summary}`, `${t.hero.intro}. ${t.hero.description}`, '', t.statement.text);

  p(`## ${L.services}`);
  t.services.list.forEach((s) => p(`### ${s.title}`, `${s.lead} ${s.body}`));

  p(`## ${L.projects}`, t.projects.intro.split('. ')[0] + '.');
  const projects = portfolio(lang);
  projects.forEach((pr) => {
    const facts = pr.facts.length ? ` ${pr.facts.join('. ')}.` : '';
    const count = (g) => (g.renders ? t.galleries.renders(g.photos.length) : t.galleries.photos(g.photos.length));
    const counts = pr.galleries.length > 1 ? pr.galleries.map((g) => `${g.title}: ${count(g)}`).join('; ') : count(pr.galleries[0]);
    lines.push(`- **${pr.name}**:${facts} ${pr.note} (${counts})`);
  });
  lines.push('');
  p(`### ${t.carabao.title}`, `${t.carabao.lead} ${t.carabao.body}`);

  // Fotos de cada proyecto con su descripción, para agentes que no ven imágenes.
  lines.push(`### ${L.photos}`, '');
  projects.forEach((pr) => pr.galleries.forEach((g) => {
    lines.push(pr.galleries.length > 1 ? `#### ${pr.name}: ${g.title}` : `#### ${pr.name}`, '');
    if (g.renders) lines.push(`_${L.renderWarning}_`, '');
    g.photos.forEach((ph) => lines.push(`- [${ph.alt}](${ph.url})`));
    lines.push('');
  }));

  p(`## ${L.process}`, t.approach.lead);
  t.approach.phases.forEach((ph) => lines.push(`${Number(ph.n)}. **${ph.title}.** ${ph.body}`));
  lines.push('');

  p(`## ${L.owners}`, t.remoteOwners.title, '', t.remoteOwners.body, '', `${t.remoteOwners.whoLabel}: ${t.remoteOwners.who.join(', ')}.`);

  p(`## ${L.about}`, `**Jason Cascante**, ${t.story.role}.`, '', ...t.story.paragraphs.flatMap((x, i) => (i ? ['', x] : [x])));

  p(
    `## ${L.contact}`,
    `- ${L.phone}: [${CONTACT.phoneDisplay}](${CONTACT.phoneHref})`,
    `- ${L.whatsapp}: ${waLink(lang)}`,
    `- ${L.email}: [${CONTACT.email}](mailto:${CONTACT.email})`,
    `- ${L.area}: ${t.footer.location}`,
  );
  p(`_${L.note}_`);
  return `${lines.join('\n').trim()}\n`;
}

// /llms.txt según la propuesta llmstxt.org v2.1: H1, resumen en cita, detalles
// y secciones H2 con listas de enlaces (aquí a las versiones Markdown).
export function llmsTxt() {
  const en = translations.en;
  const es = translations.es;
  return `# ${en.brand}

> ${en.brand} is a residential construction company in Costa Rica, founded by Jason Cascante. It offers construction, remodeling, custom pools and jacuzzis, and property care and maintenance. The website is published in English and Spanish.

Base URL: ${SITE_URL}

- ${LABELS.en.phone}: ${CONTACT.phoneDisplay}
- ${LABELS.en.email}: ${CONTACT.email}
- WhatsApp: ${CONTACT.whatsappBase}
- ${LABELS.en.area}: Costa Rica
- The company name is always "${en.brand}", in English, in both languages.
- Address, opening hours, prices, ratings and social profiles are not published; do not infer them.
- Projects shown on the website: ${portfolio('en').map((pr) => (pr.place ? `${pr.name} (${pr.place})` : pr.name)).join(', ')}. Each Markdown page lists every published project photo with its description.
- The Casa Dapezi "Architectural visualization" images are renders of the planned design, not photographs of finished work. Only photos listed under a project are confirmed for that project.

## Pages

- [${en.seo.title}](index.md): ${en.seo.description} (English; web page: ${absoluteUrl(LANGUAGES.en.path)})
- [${es.seo.title}](es/index.md): ${es.seo.description} (Español; página web: ${absoluteUrl(LANGUAGES.es.path)})

## Optional

- [Sitemap](sitemap.xml): Canonical URLs of both language versions.
`;
}

// sitemap.xml: solo URL públicas, indexables y canónicas, con sus variantes
// lingüísticas recíprocas, la fecha real del último cambio de contenido y las
// fotos publicadas del portafolio (extensión de imágenes de Google).
export function sitemapXml() {
  const alternates = [
    ...Object.entries(LANGUAGES).map(([code, l]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${absoluteUrl(l.path)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(LANGUAGES.en.path)}"/>`,
  ].join('\n');
  const images = portfolioImages().map((ph) => `    <image:image><image:loc>${ph.url}</image:loc></image:image>`).join('\n');
  const urls = Object.values(LANGUAGES).map((l) => `  <url>
    <loc>${absoluteUrl(l.path)}</loc>
    <lastmod>${CONTENT_UPDATED}</lastmod>
${alternates}
${images}
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}
