import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { AppRoutes } from './App';

// Prerenderizado en la compilación (tools/prerender.js): mismo árbol de React
// que en el navegador, con la ruta fija. Devuelve el HTML del cuerpo y las
// etiquetas de <head> que declara cada página con Helmet.
export function render(url, basename = '/') {
  const html = renderToString(
    <StaticRouter basename={basename} location={url}>
      <AppRoutes />
    </StaticRouter>,
  );
  const helmet = Helmet.renderStatic();
  return {
    html,
    head: [helmet.title, helmet.meta, helmet.link, helmet.script].map((part) => part.toString()).join('\n'),
    htmlAttributes: helmet.htmlAttributes.toString(),
  };
}

export { pageMarkdown, llmsTxt, sitemapXml } from './seo/agentFiles';
export { LANGUAGES } from './config/site';
