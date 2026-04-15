import type { APIRoute } from 'astro';
import { getAllStories } from '../../lib/sitemap-getstories';
import { sitemapXml } from '../../lib/sitemap-xml';

export const GET: APIRoute = async ({ request }) => {
  const origin = new URL(request.url).origin;

  // Fetch all stories then filter to only include Storyblok entries whose
  // component is exactly 'page'. This avoids relying on folder paths.
  // Auto-switch to draft when a preview token is provided. Prefer using a
  // STORYBLOK_PREVIEW_TOKEN env var for local previews.
  const previewToken = process.env.STORYBLOK_PREVIEW_TOKEN;
  const tokenToUse = previewToken || process.env.STORYBLOK_API_TOKEN;
  const version = previewToken ? 'draft' : 'published';

  const allStories = await getAllStories({
    // Ask Storyblok for the appropriate version
    version,
    // Also try CDN-side filtering via Storyblok API
    'filter_query[component][in]': 'page',
    // pass the chosen token directly to the helper
    token: tokenToUse,
  });

  // Helper to read component name whether Storyblok returns it at top-level
  // or nested under `content` (some responses differ):
  const getComponent = (s: any) => s.component ?? s.content?.component;

  // Safety: still filter server-side in case the CDN query doesn't support the param
  const stories = allStories.filter((s: any) => getComponent(s) === 'page');

  // If there's a 'home' page, include the root URL `/` and exclude the
  // explicit `/home` entry to avoid duplicate root/home pages in the sitemap.
  const hasHome = stories.some((s: any) => s.full_slug === 'home' || s.full_slug === '/home');

  // Helper to format dates for sitemap lastmod (ISO8601 without ms)
  const formatLastmod = (d: string | undefined) => {
    if (!d) return undefined;
    try {
      return new Date(d).toISOString().split('.')[0] + 'Z';
    } catch (e) {
      return undefined;
    }
  };

  const urls = stories
    .filter((s: any) => !(hasHome && (s.full_slug === 'home' || s.full_slug === '/home')))
    .map((s: any) => ({
      loc: `${origin}/${s.full_slug.replace(/^\/?/, '').replace(/\/?$/, '/')}`,
      // Prefer updated_at, fallback to published or first_published
      lastmod: formatLastmod(s.updated_at ?? s.published_at ?? s.first_published_at),
    }));

  if (hasHome) {
    // Find the home story (search in allStories to be safe) and use its date as lastmod
    const homeStory = allStories.find((s: any) => s.full_slug === 'home' || s.full_slug === '/home');
    const homeLastmodRaw = homeStory ? homeStory.updated_at ?? homeStory.published_at ?? homeStory.first_published_at : undefined;
    const homeLastmod = formatLastmod(homeLastmodRaw);
    // Prepend the root URL with lastmod from the home story
    urls.unshift({ loc: `${origin}/`, lastmod: homeLastmod });
  }

  // Sort alphabetically by loc, but keep root `/` at the top if present
  urls.sort((a, b) => {
    if (a.loc === `${origin}/`) return -1;
    if (b.loc === `${origin}/`) return 1;
    return a.loc.localeCompare(b.loc);
  });

  const xml = sitemapXml(urls);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=86400',
    },
  });
};