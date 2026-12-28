/** The banner that offers to install the site as an app. It stays hidden where the browser can't, and once someone closes it. */

/** Chrome, Edge and other Chromium browsers send this when the site can be installed. TypeScript doesn't know it yet. */
interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const memory = 'install-banner';
/** Storage may be blocked. Then the banner stays closed until the next page. */
const wasClosed = () => {
  try {
    return localStorage.getItem(memory) === 'closed';
  } catch {
    return false;
  }
};

/**
 * iPhones and iPads never offer to install, so the banner shows the steps instead. An iPad says that it is a Mac, but has a touch screen.
 * The browsers inside Facebook, Instagram and other apps can't add to the home screen. They leave out "Safari/" or give their own name.
 */
export const needsSteps = (agent: string, touchPoints: number) =>
  (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && touchPoints > 1)) && /Safari\//.test(agent) && !/FBAN|FBAV|Instagram|Line\//.test(agent);

export function startInstall(banner: HTMLElement) {
  const isInstalled = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
  const button = banner.querySelector<HTMLButtonElement>('.install-go')!;
  let offer: InstallEvent | undefined;

  const show = (way: 'button' | 'steps') => {
    banner.dataset.way = way;
    banner.hidden = false;
  };
  const close = () => {
    banner.hidden = true;
    try {
      localStorage.setItem(memory, 'closed');
    } catch {}
  };

  addEventListener('beforeinstallprompt', (event) => {
    // Also stops the browser's own banner, so nobody is asked twice.
    event.preventDefault();
    if (wasClosed()) return;
    offer = event as InstallEvent;
    show('button');
  });
  // Someone may also install from the browser's menu. This isn't remembered, so the banner can come back if they remove the app.
  addEventListener('appinstalled', () => (banner.hidden = true));
  button.addEventListener('click', async () => {
    if (!offer) return;
    // The browser lets each offer be used only once.
    const used = offer;
    offer = undefined;
    const { outcome } = await used.prompt();
    if (outcome === 'dismissed') close();
    else banner.hidden = true;
  });
  banner.querySelector('.install-close')!.addEventListener('click', close);

  if (!isInstalled && !wasClosed() && needsSteps(navigator.userAgent, navigator.maxTouchPoints)) show('steps');
}
