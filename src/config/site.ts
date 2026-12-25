/** Change the product name here and it changes everywhere. */
export const site = {
  name: 'OpenAcademy',
  tagline: 'Free lessons for every Filipino child',
  description:
    'Free lessons for Filipino children, by grade. No account needed. Read them on a phone or print them.',
} as const;

export const siteFil = {
  tagline: 'Libreng aralin para sa bawat batang Pilipino',
  description:
    'Mga libreng aralin para sa mga batang Pilipino, ayon sa grade. Hindi kailangan ng account. Basahin sa telepono o i-print.',
} as const;

export const siteCeb = {
  tagline: 'Libreng mga leksyon para sa matag batang Pilipino',
  description:
    'Libreng mga leksyon para sa mga batang Pilipino, sumala sa grade. Dili kinahanglan og account. Basaha sa telepono o i-print.',
} as const;

/** Where people send reviews and report mistakes. The forms are in .github/ISSUE_TEMPLATE. */
export const repository = 'https://github.com/Exisco/openacademy';

/**
 * Where a teacher writes in private to show that they teach, on /help-review/ and /privacy/.
 * Everyone can read it, so use an address kept for this. While it's null, neither page mentions one.
 */
export const reviewerEmail: string | null = null;

/** The person responsible for teachers' details, shown on /privacy/. Fill this in before teacher accounts open. */
export const dataContact: { name: string; email: string } | null = null;

/** True in the clickable preview, where printing and real accounts are not available. */
export const isDemo = import.meta.env.PUBLIC_DEMO === '1';
