/** Takes the questions from /rate-mulat/ into the window over a lesson, the first time someone answers. Neither they nor this script weigh on a lesson that nobody rates. */
export async function addQuestions(body: HTMLElement, address: string) {
  // An old browser has no time limit to give, and must still ask.
  const reply = await fetch(address, { signal: AbortSignal.timeout?.(20_000) });
  if (!reply.ok) throw new Error(String(reply.status));
  const page = new DOMParser().parseFromString(await reply.text(), 'text/html');
  // In the preview, addresses start from their own page, and not from the lesson.
  for (const one of page.querySelectorAll<HTMLAnchorElement | HTMLLinkElement>('a[href], link[href]')) one.href = new URL(one.getAttribute('href')!, reply.url).href;
  const styles = 'link[rel="stylesheet"], style';
  const nameOf = (sheet: Element) => (sheet instanceof HTMLLinkElement ? sheet.href : sheet.textContent);
  const loaded = new Set([...document.querySelectorAll(styles)].map(nameOf));
  document.head.append(...[...page.querySelectorAll(styles)].filter((sheet) => !loaded.has(nameOf(sheet))));
  page.querySelector<HTMLAnchorElement>('#rate-form a')!.target = '_blank';
  const parts = [page.querySelector('#rate-form')!, page.querySelector('#rate-thanks')!];
  body.append(...parts);
  try {
    await import('./rate');
  } catch (error) {
    // The next try brings them again.
    for (const part of parts) part.remove();
    throw error;
  }
}
