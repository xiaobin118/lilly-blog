import type { APIRoute } from 'astro';
import { getPosts } from '../lib/content';
import { postUrl } from '../lib/urls';

// Only canonical destinations belong here. The other generated pages are redirects or 404s.
export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const posts = await getPosts();
  const paths = [base, base + 'blog/', base + 'projects/', base + 'about/', ...posts.map(({ slug }) => postUrl(slug))];
  const urls = paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
