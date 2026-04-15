import type { APIRoute } from "astro";

let allow = "Allow: /";

if (process.env.VERCEL_ENV === "preview") {
  allow = "Disallow: /";
}

const getRobotsTxt = (sitemapURL: URL) => `
User-agent: *
${allow}

Sitemap: ${sitemapURL.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap.xml", site);
  return new Response(getRobotsTxt(sitemapURL));
};