import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { prepareContent } from './content.mjs';

const posts = await prepareContent();
const origin = 'https://domyshev.com';
const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
await build();
await build({ build: { ssr: 'src/entry-server.jsx', outDir: '.prerender', emptyOutDir: true } });
const { render } = await import(pathToFileURL(resolve('.prerender/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
const routes = ['/', '/journal/en/', '/journal/ru/', ...posts.map(post => `/journal/${post.lang}/${post.id}/`)];
for (const path of routes) {
  const post = posts.find(post => path === `/journal/${post.lang}/${post.id}/`);
  const lang = post?.lang ?? (path.includes('/ru/') ? 'ru' : 'en');
  const title = post ? `${post.title} — Ilia Domyshev` : 'Domyshev Ilia — Journal';
  const description = post?.description ?? (lang === 'ru' ? 'Заметки Ильи Домышева о фронтенде, AI и собственных проектах.' : 'Notes on frontend development, AI, and building independent projects by Ilia Domyshev.');
  const canonical = origin + path;
  const metadata = [
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    ...['en','ru'].map(language => `<link rel="alternate" hreflang="${language}" href="${origin}/journal/${language}/${post ? post.id + '/' : ''}" />`),
    `<link rel="alternate" hreflang="x-default" href="${origin}/journal/en/${post ? post.id + '/' : ''}" />`,
    `<meta property="og:type" content="${post ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="Ilia Domyshev" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta name="twitter:card" content="summary" />`,
  ];
  const structured = post ? {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
    description: post.description, datePublished: post.date, inLanguage: lang,
    author: { '@type': 'Person', name: 'Ilia Domyshev', url: origin + '/' }, mainEntityOfPage: canonical,
  } : { '@context': 'https://schema.org', '@type': 'Blog', name: 'Ilia Domyshev — Journal', url: canonical };
  metadata.push(`<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>`);
  let html = template.replace('<html lang="en">', `<html lang="${post ? lang : 'en'}">`)
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace('</head>', metadata.join('\n    ') + '\n  </head>')
    .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`);
  const directory = 'dist' + (path === '/' ? '' : path);
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(path => `<url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile('dist/404.html', '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Not found — Ilia Domyshev</title><body style="background:#0d1117;color:#e6edf3;font:18px system-ui;padding:40px"><h1>Page not found</h1><a style="color:inherit" href="/">Return to the journal</a></body></html>');
await rm('.prerender', { recursive: true, force: true });
console.log(`Generated ${routes.length} static pages with full article HTML, sitemap, and language alternates.`);
