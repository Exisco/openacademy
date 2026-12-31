/** Who answers for the details that people give us. Kept apart from site.ts, because plain Node and the Worker can't load that. */

/** The person responsible for the details of teachers and parents, shown on /privacy/. Fill this in before teacher accounts or the emails to parents open. */
export const dataContact: { name: string; email: string } | null = null;

/** The postal address at the foot of every email to parents. Resend refuses bulk email without a real one: https://resend.com/legal/acceptable-use */
export const postalAddress: string | null = null;

/** Parents can ask for new lessons by email once both are filled in. Until then nothing on the site offers it, and nothing is sent. */
export const lessonEmailsOpen = Boolean(dataContact && postalAddress);
