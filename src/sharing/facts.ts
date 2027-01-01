/**
 * What pages tell search engines and AI tools about themselves, in the words of schema.org. Readers never see it,
 * so it may say only what the page also says. Leave out ratings, partners and numbers of users: we have none.
 */
import { aiLabel, type Lesson } from '../lessons/library';
import type { Contributor } from '../contributors/credits';
import { siteAddress } from '../config/address';
import { repository, site } from '../config/site';
import { pageAddress } from '../lessons/facebook';
import { channelAddress } from '../lessons/video-upload';
import { getLevel, type Language, type SiteLanguage } from '../curriculum/levels';
import type { PlannedLesson } from '../curriculum/catalogue';

/** What Facebook asks for. src/sharing/card.ts draws it. */
export const cardSize = { width: 1200, height: 630 };

export type Facts = { '@type': string } & Record<string, unknown>;

const whoWeAre = { '@type': 'Organization', '@id': `${siteAddress}/#organization`, name: site.name, url: `${siteAddress}/` };

/** For the home page, which says the most about us. */
export const siteFacts = (language: SiteLanguage, description: string): Facts[] => [
  {
    ...whoWeAre, logo: `${siteAddress}/mulat.png`, description,
    sameAs: [channelAddress, pageAddress, repository],
  },
  { '@type': 'WebSite', '@id': `${siteAddress}/#website`, name: site.name, url: `${siteAddress}/`, inLanguage: language, publisher: whoWeAre },
];

/** The way from the home page to this one. Give each step's name and address. */
export const pathFacts = (steps: [name: string, address: string][]): Facts => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, address], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteAddress + address })),
});

interface Work {
  kind: 'Lesson' | 'Practice exam';
  title: string;
  description: string;
  address: string;
  minutes: number;
  subject: string;
  plans: Pick<PlannedLesson, 'level' | 'language' | 'competency'>[];
  /** When the page has more than one. */
  languages?: Language[];
  facts: Pick<Lesson['facts'], 'aiUse' | 'review'>;
  author: Contributor;
}

export const workFacts = ({ kind, title, description, address, minutes, subject, plans, languages, facts, author }: Work): Facts => {
  const level = getLevel(plans[0].level);
  return {
    '@type': 'LearningResource',
    name: title,
    description,
    url: siteAddress + address,
    learningResourceType: kind,
    inLanguage: languages ?? plans[0].language,
    educationalLevel: level.name,
    typicalAgeRange: level.ages.replace(/^Ages? /, '').replace(' to ', '-'),
    about: subject,
    teaches: plans.map((plan) => plan.competency.text),
    timeRequired: `PT${minutes}M`,
    isAccessibleForFree: true,
    license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    // The AI helper isn't a person, and has the site's name.
    author: author.ai || author.team ? whoWeAre : { '@type': 'Person', name: author.name, url: siteAddress + author.href },
    publisher: whoWeAre,
    creativeWorkStatus: aiLabel({ facts }, author),
  };
};

/** Safe inside a script element, whatever a title holds. */
export const asJson = (facts: Facts[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': facts }).replaceAll('<', '\\u003c');
