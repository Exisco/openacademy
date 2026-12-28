/**
 * What a phone or computer needs to install the site as an app: its name, icon and colours.
 * It opens the English home page, where public/language.js goes on to the language the reader chose.
 */
import type { APIRoute } from 'astro';
import { site } from '../config/site';

const icon = (file: string, size: number, purpose = 'any') => ({ src: `/${file}`, sizes: `${size}x${size}`, type: 'image/png', purpose });

export const GET: APIRoute = () => Response.json({
  id: '/',
  name: `${site.name}: ${site.tagline}`,
  short_name: site.name,
  description: site.description,
  lang: 'en',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  // Beam and pencil from src/styles/global.css: the header's green, and the yellow behind the logo.
  theme_color: '#14524a',
  background_color: '#ffd15c',
  // Android cuts a maskable icon to its own shape, so that one has more room round the face.
  icons: [icon('mulat-192.png', 192), icon('mulat.png', 512), icon('mulat-maskable.png', 512, 'maskable')],
});
