import translations from '@/i18n/translations';
import { CONTACT } from '@/config/contact';
import { LANGUAGES, SITE_URL, SOCIAL_IMAGE_URL, absoluteUrl } from '@/config/site';
import { PHOTOS } from '@/data/photos';
import { portfolio } from '@/seo/portfolio';

// Grafo Schema.org de cada versión lingüística. Solo datos publicados en el
// sitio o confirmados por el cliente: sin dirección, horarios, reseñas,
// precios, cifras ni perfiles sociales (no hay perfiles oficiales verificados).
// Los @id de la empresa, el sitio, el logo y Jason son estables y compartidos;
// la página y sus servicios usan la URL de cada idioma.
export const IDS = {
  organization: `${SITE_URL}#organization`,
  website: `${SITE_URL}#website`,
  logo: `${SITE_URL}#logo`,
  founder: `${SITE_URL}#jason-cascante`,
};

const HERO_IMAGE = { path: 'images/obra/carabao-piscina-anochecer-2160.webp', width: 2160, height: 1436 };
const LOGO_IMAGE = { path: 'branding/anie-logo-tinta.webp', width: 640, height: 236 };

const COSTA_RICA = { '@type': 'Country', name: 'Costa Rica', identifier: 'CR' };

export function structuredData(lang) {
  const t = translations[lang];
  const pageUrl = absoluteUrl(LANGUAGES[lang].path);
  const inLanguage = LANGUAGES[lang].htmlLang;
  const heroAlt = PHOTOS['carabao-piscina-anochecer'].alt[lang];

  const services = t.services.list.map((s) => ({
    '@type': 'Service',
    '@id': `${pageUrl}#service-${s.key}`,
    name: s.title,
    description: s.body,
    serviceType: s.title,
    provider: { '@id': IDS.organization },
    areaServed: COSTA_RICA,
  }));

  // Una ImageGallery por carrusel del portafolio. Los renders se describen como
  // diseño previsto; no se atribuye autoría de las fotos (no está confirmada).
  const renderNote = translations[lang].galleries.renderNote;
  const galleries = portfolio(lang).flatMap((pr) => pr.galleries.map((g) => ({
    '@type': 'ImageGallery',
    '@id': `${pageUrl}#gallery-${g.key}`,
    name: `${pr.name}: ${g.title}`,
    description: g.renders ? renderNote : [pr.facts.join('. '), pr.note].filter(Boolean).join('. '),
    inLanguage,
    isPartOf: { '@id': `${pageUrl}#webpage` },
    image: g.photos.map((ph) => ({
      '@type': 'ImageObject',
      contentUrl: ph.url,
      caption: ph.alt,
    })),
  })));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'GeneralContractor',
        '@id': IDS.organization,
        name: t.brand,
        url: SITE_URL,
        description: t.footer.desc,
        logo: { '@id': IDS.logo },
        image: SOCIAL_IMAGE_URL,
        telephone: CONTACT.phoneDisplay.replace(/\s+/g, ''),
        email: CONTACT.email,
        founder: { '@id': IDS.founder },
        areaServed: COSTA_RICA,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: CONTACT.phoneDisplay.replace(/\s+/g, ''),
          email: CONTACT.email,
          url: CONTACT.whatsappBase,
          availableLanguage: ['es', 'en'],
          areaServed: COSTA_RICA,
        },
        makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': s['@id'] } })),
      },
      {
        '@type': 'ImageObject',
        '@id': IDS.logo,
        url: absoluteUrl(LOGO_IMAGE.path),
        contentUrl: absoluteUrl(LOGO_IMAGE.path),
        width: LOGO_IMAGE.width,
        height: LOGO_IMAGE.height,
        caption: t.brand,
      },
      {
        '@type': 'Person',
        '@id': IDS.founder,
        name: 'Jason Cascante',
        jobTitle: lang === 'es' ? 'Fundador' : 'Founder',
        worksFor: { '@id': IDS.organization },
        description: t.story.paragraphs[0],
      },
      {
        '@type': 'WebSite',
        '@id': IDS.website,
        url: SITE_URL,
        name: t.brand,
        inLanguage: ['en', 'es'],
        publisher: { '@id': IDS.organization },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: t.seo.title,
        description: t.seo.description,
        inLanguage,
        isPartOf: { '@id': IDS.website },
        about: { '@id': IDS.organization },
        primaryImageOfPage: { '@id': `${pageUrl}#primary-image` },
        hasPart: galleries.map((g) => ({ '@id': g['@id'] })),
      },
      {
        '@type': 'ImageObject',
        '@id': `${pageUrl}#primary-image`,
        url: absoluteUrl(HERO_IMAGE.path),
        contentUrl: absoluteUrl(HERO_IMAGE.path),
        width: HERO_IMAGE.width,
        height: HERO_IMAGE.height,
        caption: heroAlt,
        inLanguage,
      },
      ...services,
      ...galleries,
    ],
  };
}

// JSON seguro dentro de <script>: escapa "<" para que ningún texto cierre la etiqueta.
export const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
