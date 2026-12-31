/** Reads what a visitor typed into a form. Everything here answers null for something that doesn't fit. */

/** Text of the right length once the spaces around it are gone. */
export const tidy = (value: unknown, longest: number) => (typeof value === 'string' && value.length <= longest && value.trim()) || null;
/** For a name or an email, which go into messages we send. */
export const oneLine = (value: unknown, longest: number) => {
  const text = tidy(value, longest);
  return text && !/\p{Cc}/u.test(text) ? text : null;
};
export const readEmail = (value: unknown) => {
  const email = oneLine(value, 200)?.toLowerCase();
  // No brackets, quotes or commas: "x<ana@example.com>" reaches Ana too, and would count as another address.
  return email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && !/[<>()[\]\\,;:"]/.test(email) ? email : null;
};
