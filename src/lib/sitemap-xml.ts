export function sitemapXml(urls: Array<{ loc: string; lastmod?: string }>) {
  const items = urls.map(
    ({ loc, lastmod }) =>
      `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
    items.join('') +
    `</urlset>`;
}