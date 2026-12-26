/** Change the product name here and it changes everywhere. */
export const site = {
  name: 'Mulat',
  /** Whose project it is. Printed pages say it after the name, in every language. The footer has its own sentence. */
  by: 'by BetterGov',
  tagline: 'Free lessons for every Filipino child',
  description:
    'Free lessons for Filipino children from Kindergarten to Grade 6, with practice exams from Grade 1. No account needed. Read them on a phone or print them.',
} as const;

export const siteFil = {
  tagline: 'Libreng aralin para sa bawat batang Pilipino',
  description:
    'Mga libreng aralin para sa mga batang Pilipino mula Kindergarten hanggang Grade 6, na may mga pagsusulit mula Grade 1. Hindi kailangan ng account. Basahin sa telepono o i-print.',
} as const;

export const siteCeb = {
  tagline: 'Libreng mga leksyon para sa matag batang Pilipino',
  description:
    'Libreng mga leksyon para sa mga batang Pilipino gikan sa Kindergarten hangtod sa Grade 6, nga adunay mga pasulit gikan sa Grade 1. Dili kinahanglan og account. Basaha sa telepono o i-print.',
} as const;

/** Where people send reviews and report mistakes. The forms are in .github/ISSUE_TEMPLATE. */
export const repository = 'https://github.com/Exisco/openacademy';

/** The ids of the YouTube videos for teachers on /help-review/ and /submit-lesson/. While one is empty, our own copy plays, so public/videos/ needs one. */
export const teacherVideos: Record<'invitation' | 'how-to' | 'submit-lesson', string> = {
  'invitation': 'uMNMNtupWKs',
  /** From sending a review on GitHub to approving the fix. */
  'how-to': 'YU1EfY-vIbM',
  /** From choosing a competency to seeing the lesson published. */
  'submit-lesson': '',
};

/** The person responsible for teachers' details, shown on /privacy/. Fill this in before teacher accounts open. */
export const dataContact: { name: string; email: string } | null = null;

/** True in the clickable preview, where printing and real accounts are not available. */
export const isDemo = import.meta.env.PUBLIC_DEMO === '1';
