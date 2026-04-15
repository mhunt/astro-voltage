// src/pages/sitemap_index.xml.ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site, request }) => {
  const origin = (site ?? new URL(request.url).origin).toString().replace(/\/$/, '');
  return new Response(null, {
    status: 301,
    headers: { Location: `${origin}/sitemap.xml` },
  });
};