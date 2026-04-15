// src/pages/sitemap.xml.ts
import type { APIRoute } from "astro";

function indexXml(sitemaps: string[]) {
  const items = sitemaps
    .map((loc) => `<sitemap><loc>${loc}</loc></sitemap>`)
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`;
}

export const GET: APIRoute = async ({ site, request }) => {
  const origin = (site ?? new URL(request.url).origin)
    .toString()
    .replace(/\/$/, "");
  const sitemaps = [
    `${origin}/sitemaps/posts.xml`,
    `${origin}/sitemaps/pages.xml`,
  ];

  return new Response(indexXml(sitemaps), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
    },
  });
};
