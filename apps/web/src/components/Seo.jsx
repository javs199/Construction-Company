import React from 'react';
import { Helmet } from 'react-helmet';
import { LANGUAGES, SOCIAL_IMAGE_URL, absoluteUrl } from '@/config/site';
import { jsonLd, structuredData } from '@/seo/structuredData';

// <head> de cada versión lingüística: título y descripción localizados,
// canonical propio, hreflang recíprocos (x-default = portada en inglés),
// Open Graph, Twitter, enlaces a la versión Markdown y a llms.txt, y el grafo
// JSON-LD. Se prerenderiza en la compilación y Helmet lo mantiene al navegar.
const Seo = ({ lang, title, description, imageAlt, siteName, type = 'website' }) => {
    const canonical = absoluteUrl(LANGUAGES[lang].path);
    const other = lang === 'es' ? 'en' : 'es';

    return (
        <Helmet htmlAttributes={{ lang: LANGUAGES[lang].htmlLang }}>
            <title>{title}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={canonical} />
            {Object.entries(LANGUAGES).map(([code, l]) => (
                <link key={code} rel="alternate" hrefLang={code} href={absoluteUrl(l.path)} />
            ))}
            <link rel="alternate" hrefLang="x-default" href={absoluteUrl(LANGUAGES.en.path)} />
            <link rel="alternate" type="text/markdown" href={absoluteUrl(LANGUAGES[lang].markdown)} title={`${siteName} (Markdown)`} />
            <link rel="describedby" type="text/markdown" href={absoluteUrl('llms.txt')} />
            <meta property="og:url" content={canonical} />
            <meta property="og:type" content={type} />
            <meta property="og:locale" content={LANGUAGES[lang].locale} />
            <meta property="og:locale:alternate" content={LANGUAGES[other].locale} />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={SOCIAL_IMAGE_URL} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:type" content="image/jpeg" />
            <meta property="og:image:alt" content={imageAlt} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={SOCIAL_IMAGE_URL} />
            <meta name="twitter:image:alt" content={imageAlt} />
            <script type="application/ld+json">{jsonLd(structuredData(lang))}</script>
        </Helmet>
    );
}

export default Seo;

export { Seo };
