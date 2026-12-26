/**
 * Everyone may read every page, AI tools included, so that they can answer with our lessons and link to them.
 * A page that search engines should skip says so itself, which works only if they may read it.
 * Content-Signal says what a page may be used for: https://contentsignals.org. We name no choice on training AI models.
 */
import type { APIRoute } from 'astro';
import { siteAddress } from '../config/address';

export const GET: APIRoute = () => new Response(`User-agent: *
Content-Signal: search=yes, ai-input=yes
Allow: /
Disallow: /api/

Sitemap: ${siteAddress}/sitemap.xml
`);
