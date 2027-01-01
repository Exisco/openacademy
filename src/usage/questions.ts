/** Takes the questions and their script from /rate-mulat/ into the window over a lesson, the first time someone answers. Neither weighs on a lesson that nobody rates. */
let tries = 0;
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
  const script = new URL(page.querySelector('#rate-thanks ~ script')!.getAttribute('src')!, reply.url);
  // Chrome may remember a script that failed until the page is reloaded, so each new try has its own address.
  if (tries++) script.searchParams.set('try', String(tries));
  body.append(...parts);
  try {
    await import(/* @vite-ignore */ script.href);
  } catch (error) {
    // The next try brings them again.
    for (const part of parts) part.remove();
    throw error;
  }
}
