#!/usr/bin/env node
// Prerenderizado estático (SSG) tras `vite build`:
//   1. `vite build --ssr src/entry-server.jsx` compila el mismo árbol de React para Node.
//   2. Este script renderiza cada idioma con renderToString y escribe HTML real
//      en dist/index.html (inglés, x-default) y dist/es/index.html (español).
//   3. Genera desde los mismos textos sitemap.xml, llms.txt, index.md y es/index.md.
// El navegador hidrata ese HTML (src/main.jsx). Sin servidor Node permanente:
// el resultado sigue siendo una carpeta estática.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.NODE_ENV = 'production';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, process.env.BUILD_OUT_DIR || 'dist');
const ssrEntry = path.join(root, '.ssr', 'entry-server.js');
const base = process.env.VITE_BASE_PATH || '/';

const server = await import(pathToFileURL(ssrEntry).href);
const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');

for (const marker of ['<!--app-head-->', '<!--app-html-->', '<html lang="en">']) {
	if (!template.includes(marker)) throw new Error(`index.html no contiene ${marker}`);
}

const write = (file, content) => {
	const target = path.join(outDir, file);
	fs.mkdirSync(path.dirname(target), { recursive: true });
	fs.writeFileSync(target, content, 'utf8');
	return target;
};

const report = [];
for (const [lang, info] of Object.entries(server.LANGUAGES)) {
	const url = `${base}${info.path.slice(1)}`;
	const { html, head, htmlAttributes } = server.render(url, base);
	if (!html.includes('<h1')) throw new Error(`El prerenderizado de ${url} no tiene <h1>`);
	const page = template
		.replace('<html lang="en">', `<html ${htmlAttributes || `lang="${info.htmlLang}"`}>`)
		.replace('<!--app-head-->', head.replace(/hrefLang=/g, 'hreflang='))
		.replace('<!--app-html-->', html);
	write(path.join(info.path.slice(1), 'index.html'), page);
	write(info.markdown, server.pageMarkdown(lang));
	report.push(`${url} (${lang}): ${(page.length / 1024).toFixed(1)} kB HTML`);
}

write('sitemap.xml', server.sitemapXml());
write('llms.txt', server.llmsTxt());

// El paquete de servidor solo hace falta durante la compilación.
fs.rmSync(path.join(root, '.ssr'), { recursive: true, force: true });

console.log(`Prerenderizado:\n  ${report.join('\n  ')}\n  sitemap.xml, llms.txt, index.md, es/index.md`);
