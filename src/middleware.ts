// src/middleware.ts
import type { MiddlewareHandler } from "astro";

export const onRequest: MiddlewareHandler = async ({ request }, next) => {
  // Pass through and apply caching based on environment
  const response = await next();
  const url = new URL(request.url);
  
  // Preview environment - minimal caching for Storyblok visual editor
  if (process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV !== "production") {
    response.headers.set("Cache-Control", "no-store");
  } 
  // Production environment - optimized caching for performance and freshness
  else if (process.env.VERCEL_ENV === "production") {
    // Cache Astro-generated assets (hashed filenames) for 1 year
    if (url.pathname.startsWith("/_astro/")) {
      response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    // Cache static images and fonts for 1 year
    else if (/\.(png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|eot)$/i.test(url.pathname)) {
      response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    // Cache HTML pages for 60 seconds with short stale-while-revalidate
    // This ensures content updates appear within ~2 minutes max
    else if (url.pathname.endsWith("/") || !url.pathname.includes(".")) {
      response.headers.set("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=59");
    }
  }
  
  return response;
};
