import { getContent } from '../lib/content.js';
import { withBase } from '../lib/urls.js';

export async function GET() {
  const { projects } = await getContent();
  const origin = 'https://cdplaya0.github.io';
  const pages = [
    '',
    '/projects/',
    '/career/',
    '/about/',
    '/contact/',
    ...projects.map((project) => `/projects/${encodeURIComponent(project.slug)}/`),
  ];
  const urls = pages.map((page) => {
    const path = withBase(page);
    return `  <url><loc>${origin}${path}</loc></url>`;
  }).join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
