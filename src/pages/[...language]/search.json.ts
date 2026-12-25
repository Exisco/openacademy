import type { APIRoute, GetStaticPaths } from 'astro';
import { siteLanguages, type SiteLanguage } from '../../curriculum/levels';
import { searchItems } from '../../search/library';

export const getStaticPaths = (() =>
  siteLanguages.map((language) => ({ params: { language: language === 'en' ? undefined : language }, props: { language } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ language: SiteLanguage }> = async ({ props }) => Response.json(await searchItems(props.language));
