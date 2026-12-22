/** Change the product name here and it changes everywhere. */
export const site = {
  name: 'OpenAcademy',
  tagline: 'Free lessons for every Filipino child',
  description:
    'Free lessons for Filipino children, by grade. No account needed. Read them on a phone or print them.',
} as const;

/** True in the clickable preview, where printing and real accounts are not available. */
export const isDemo = import.meta.env.PUBLIC_DEMO === '1';
